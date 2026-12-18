import { codeOnlyLoginEnabled } from "@/lib/admin-auth";
import AdminLoginForm from "./login-form";

// Read the server setting on every request, so changing deploy.env needs only a container restart.
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return <AdminLoginForm codeOnlyEnabled={codeOnlyLoginEnabled()} />;
}
