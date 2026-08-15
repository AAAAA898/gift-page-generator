const OCCASIONS = new Set(["Birthday", "Anniversary", "Friendship Day", "Congratulations"]);
const THEMES = new Set(["piano-heart", "spider-man", "anime", "minimal-elegant", "retro-bollywood", "ultimate"]);

export function cleanText(value, max) {
  if (typeof value !== "string") throw new Error("Invalid text field.");
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!cleaned || cleaned.length > max) throw new Error(`Text must be 1-${max} characters.`);
  return cleaned;
}

export function validateGiftInput(body) {
  const theme = String(body.theme || "");
  if (!THEMES.has(theme)) throw new Error("Invalid theme.");

  const occasion = String(body.occasion || "");
  if (!OCCASIONS.has(occasion)) throw new Error("Invalid occasion.");

  const recipientName = cleanText(body.recipientName, 80);
  const senderName = cleanText(body.senderName, 80);
  const message = cleanText(body.message, 200);

  const songUrl = body.songUrl ? String(body.songUrl).trim() : "";
  if (songUrl) {
    let url;
    try { url = new URL(songUrl); } catch { throw new Error("Invalid YouTube URL."); }
    if (!["youtube.com", "www.youtube.com", "youtu.be", "www.youtu.be"].includes(url.hostname.toLowerCase())) {
      throw new Error("Song URL must be a YouTube URL.");
    }
  }

  const photos = Array.isArray(body.photos) ? body.photos.slice(0, 4) : [];
  const modules = typeof body.modules === "object" && body.modules ? Object.fromEntries(Object.entries(body.modules).filter(([k]) => /^[a-zA-Z]+$/.test(k)).map(([k,v]) => [k, Boolean(v)])) : {};
  for (const photo of photos) {
    if (!photo || typeof photo.dataUrl !== "string") throw new Error("Invalid photo.");
    if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(photo.dataUrl)) throw new Error("Unsupported photo format.");
    if (photo.dataUrl.length > 420000) throw new Error("Photo is too large. Please upload a smaller image.");
  }

  return { recipientName, senderName, message, occasion, theme, photos, songUrl, modules };
}
