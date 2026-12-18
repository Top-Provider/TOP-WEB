const { test } = require("node:test");
const assert = require("node:assert/strict");
const { linkSoftwareMedia } = require("../src/lib/software-media.ts");
const { listPublicSoftware } = require("../src/lib/public-catalog.ts");

test("linkSoftwareMedia replaces base64 media with API links and keeps other values", () => {
  const out = linkSoftwareMedia({
    id: 5,
    name: "HIS",
    video_url: "data:video/mp4;base64,AAAA",
    cover_image_url: "data:image/png;base64,abc",
    feature_1_image: "/images/f1.png",
    architecture_image: "data:image/webp;base64,xyz",
  });
  assert.equal(out.video_url, "/api/software-video/5");
  assert.equal(out.cover_image_url, "/api/software-image/5");
  assert.equal(out.feature_1_image, "/images/f1.png");
  assert.equal(out.architecture_image, "/api/software-image/5?field=architecture_image");
  assert.equal(out.name, "HIS");

  const youtube = linkSoftwareMedia({ id: 6, video_url: "https://www.youtube.com/embed/abc" });
  assert.equal(youtube.video_url, "https://www.youtube.com/embed/abc");

  const noId = { video_url: "data:video/mp4;base64,AAAA" };
  assert.equal(linkSoftwareMedia(noId), noId);
});

test("listPublicSoftware never selects raw base64 video or architecture image", async () => {
  const calls = [];
  globalThis.topDbPool = {
    query: async (sql, values) => {
      calls.push({ sql, values });
      return { rows: [] };
    },
  };
  await listPublicSoftware(10);
  const sql = calls[0].sql;
  assert.ok(sql.includes("'/api/software-video/' || id ELSE video_url END AS video_url"));
  assert.ok(sql.includes("?field=architecture_image' ELSE architecture_image END AS architecture_image"));
  assert.ok(!/,\s*video_url,/.test(sql), "raw video_url column must not be selected");
});
