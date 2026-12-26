/** What can be attached in a session. Shared by the browser and the server. */
export type FileInfo = { name: string; type: string; size: number };
export const MAX_FILE = 5 * 1024 * 1024;
export const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
export const TOO_BIG = "That file is over 5 MB. Try a smaller one.";
export const WRONG_TYPE = "We can send photos (JPG, PNG, WebP) and PDFs.";

/** Reads the type from the file's first bytes. The name and the browser's claim prove nothing. */
export function sniff(b: Uint8Array): string | null {
  const at = (i: number, text: string) => [...text].every((c, n) => b[i + n] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && at(1, "PNG\r\n")) return "image/png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "image/webp";
  return at(0, "%PDF-") ? "application/pdf" : null;
}

export const sizeText = (n: number) => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

/** Browser only. Redraws a photo, which makes it smaller and drops hidden details such as where it was taken. */
export async function prepare(file: File): Promise<File> {
  if (file.type === "application/pdf") { if (file.size > MAX_FILE) throw new Error(TOO_BIG); return file; }
  const picture = await createImageBitmap(file).catch(() => { throw new Error(WRONG_TYPE); });
  const scale = Math.min(1, 2400 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d")!;
  canvas.width = Math.round(picture.width * scale); canvas.height = Math.round(picture.height * scale);
  pen.fillStyle = "#fff"; pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height); picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error(WRONG_TYPE);
  if (blob.size > MAX_FILE) throw new Error(TOO_BIG);
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
}
