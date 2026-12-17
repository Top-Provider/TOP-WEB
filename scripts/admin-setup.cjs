require('./register-ts.cjs');
const { loadEnvConfig } = require('@next/env');
loadEnvConfig(process.cwd());
const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');
const { createInterface } = require('node:readline/promises');
const { getDbPool } = require('../src/lib/db.ts');
const { hashPassword } = require('../src/lib/password.ts');
const { generateSetupCode, hashCode, SETUP_CODE_MINUTES } = require('../src/lib/mfa.ts');

function secret(prompt) {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal to enter the password securely.');
  process.stdout.write(prompt);
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true); process.stdin.resume();
  return new Promise((resolve, reject) => {
    let value = '';
    const finish = () => { process.stdin.removeListener('keypress', listener); process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write('\n'); };
    function listener(text, key = {}) {
      if (key.ctrl && key.name === 'c') { finish(); reject(new Error('Cancelled')); }
      else if (key.name === 'return' || key.name === 'enter') { finish(); resolve(value); }
      else if (key.name === 'backspace') value = value.slice(0, -1);
      else if (text && !key.ctrl && !key.meta) value += text;
    }
    process.stdin.on('keypress', listener);
  });
}
async function main() {
  const pool = getDbPool();
  try {
    if (process.argv.includes('--migrate')) {
      const sql = await fs.readFile(path.join(__dirname, '../supabase/migrations/20261113_admin_auth.sql'), 'utf8');
      await pool.query(sql);
      const hrSql = await fs.readFile(path.join(__dirname, '../supabase/migrations/20261217_admin_hr_role.sql'), 'utf8');
      await pool.query(hrSql);
      const mfaSql = await fs.readFile(path.join(__dirname, '../supabase/migrations/20261218_admin_mfa.sql'), 'utf8');
      await pool.query(mfaSql);
      const auditSql = await fs.readFile(path.join(__dirname, '../supabase/migrations/20261219_admin_audit_log.sql'), 'utf8');
      await pool.query(auditSql);
      await pool.query(await fs.readFile(path.join(__dirname, '../supabase/migrations/20261220_seo_pages.sql'), 'utf8'));
      await pool.query(await fs.readFile(path.join(__dirname, '../supabase/migrations/20261221_seo_custom_pages.sql'), 'utf8'));
      console.log('Admin authentication tables are ready.'); return;
    }
    if (process.argv.includes('--deactivate')) {
      // Offboarding: disables the account and wipes its sessions, authenticator, recovery and setup codes.
      // Usage: --deactivate (prompts for a username) or --deactivate --all
      let ids;
      if (process.argv.includes('--all')) ids = (await pool.query('SELECT id, username FROM admin_accounts WHERE is_active')).rows;
      else {
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        const username = (await rl.question('Account username to deactivate: ')).trim().toLowerCase(); rl.close();
        ids = (await pool.query('SELECT id, username FROM admin_accounts WHERE username = $1', [username])).rows;
        if (!ids.length) throw new Error('Account not found.');
      }
      for (const { id, username } of ids) {
        await pool.query('UPDATE admin_accounts SET is_active = false WHERE id = $1', [id]);
        for (const table of ['admin_sessions', 'admin_totp', 'admin_recovery_codes', 'admin_mfa_setup_codes', 'admin_mfa_challenges']) {
          await pool.query(`DELETE FROM ${table} WHERE account_id = $1`, [id]);
        }
        console.log(`Deactivated: ${username}`);
      }
      return;
    }
    if (process.argv.includes('--mfa-invite')) {
      // Issues a one-time code that lets the account enroll its FIRST authenticator. --mfa-reset also wipes
      // the existing authenticator/recovery codes and sessions (lost-device recovery).
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      const username = (await rl.question('Account username to issue a 2FA setup code for: ')).trim().toLowerCase(); rl.close();
      const found = await pool.query('SELECT id, role FROM admin_accounts WHERE username = $1', [username]);
      if (!found.rowCount) throw new Error('Account not found.');
      if (!['admin', 'hr'].includes(found.rows[0].role)) throw new Error('Only admin/hr accounts use the back-office.');
      const accountId = found.rows[0].id;
      if (process.argv.includes('--mfa-reset')) {
        await pool.query('DELETE FROM admin_totp WHERE account_id = $1', [accountId]);
        await pool.query('DELETE FROM admin_recovery_codes WHERE account_id = $1', [accountId]);
        await pool.query('DELETE FROM admin_sessions WHERE account_id = $1', [accountId]);
      } else {
        const has = await pool.query('SELECT 1 FROM admin_totp WHERE account_id = $1 LIMIT 1', [accountId]);
        if (has.rowCount) throw new Error('Account already has 2FA. Use --mfa-reset only if the user lost their authenticator (and recovery codes).');
      }
      const code = generateSetupCode();
      await pool.query('DELETE FROM admin_mfa_setup_codes WHERE account_id = $1', [accountId]);
      await pool.query("INSERT INTO admin_mfa_setup_codes (code_hash, account_id, expires_at) VALUES ($1, $2, now() + ($3 || ' minutes')::interval)", [hashCode('setup', code), accountId, String(SETUP_CODE_MINUTES)]);
      console.log(`Setup code (single use, valid ${SETUP_CODE_MINUTES} min — hand it over in person, never by chat/email):\n\n  ${code}\n`);
      return;
    }
    const role = process.argv.includes('--hr')
      ? 'hr'
      : process.argv.includes('--viewer')
        ? 'viewer'
        : 'admin';
    const accountLabel = role === 'hr' ? 'HR' : role === 'viewer' ? 'Helpdesk user' : 'Admin';
    if (role === 'hr') {
      const hrSql = await fs.readFile(path.join(__dirname, '../supabase/migrations/20261217_admin_hr_role.sql'), 'utf8');
      await pool.query(hrSql);
    }
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const username = (await rl.question(`${accountLabel} username or email: `)).trim().toLowerCase(); rl.close();
    if (!/^[a-z0-9][a-z0-9@._+-]{2,253}$/.test(username)) throw new Error('Use 3–254 characters: letters, numbers, @ . _ + -');
    const password = await secret('Password (hidden, at least 12 characters): ');
    if (password.length < 12 || password.length > 256) throw new Error('Password must be 12–256 characters.');
    if (password !== await secret('Confirm password (hidden): ')) throw new Error('Passwords do not match.');
    const hash = await hashPassword(password);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query('SELECT id, role FROM admin_accounts WHERE username = $1 FOR UPDATE', [username]);
      if (existing.rowCount && !process.argv.includes('--reset')) throw new Error('Account exists. Use --reset explicitly to reset its password.');
      if (existing.rowCount && existing.rows[0].role !== role) throw new Error(`Account already exists with role ${existing.rows[0].role}.`);
      if (existing.rowCount) {
        await client.query('UPDATE admin_accounts SET password_hash = $1 WHERE id = $2', [hash, existing.rows[0].id]);
        await client.query('DELETE FROM admin_sessions WHERE account_id = $1', [existing.rows[0].id]);
      } else await client.query('INSERT INTO admin_accounts (username, password_hash, role) VALUES ($1,$2,$3)', [username, hash, role]);
      await client.query('COMMIT'); console.log(`${accountLabel} account saved.`);
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  } finally { await pool.end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
