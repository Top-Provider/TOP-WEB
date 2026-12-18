/**
 * Name the attachment from the type we verified, never from the client's extension. Truncating the original name
 * after validation could cut ".pdf" off "AAAA….html.pdf" and hand HR an .html file. Dots, control characters and
 * Unicode direction overrides (U+202E "fdp.exe" tricks) are removed from the stem.
 */
export function attachmentFilename(original: string, contentType: string, index: number): string {
  const ext = contentType === "application/pdf" ? ".pdf" : ".jpg";
  const base = original.split(/[/\\]/).pop() || "";
  const stem = base
    .replace(/\.[^.]*$/, "")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>:"|?*.]/g, "_")
    .trim()
    .slice(0, 80);
  return `${stem || `attachment-${index + 1}`}${ext}`;
}
