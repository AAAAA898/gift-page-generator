const esc = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const safeUrl = (value = "") => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? esc(url.toString()) : "";
  } catch { return ""; }
};

const photoMarkup = (photos = []) => photos.slice(0, 4).map(
  (src) => `<img src="${esc(src.dataUrl || src)}" alt="" loading="lazy">`
).join("");

const youtubeId = (value = "") => {
  try {
    const u = new URL(value);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0];
    if (u.hostname.includes("youtube.com")) return u.searchParams.get("v") || "";
    return "";
  } catch { return ""; }
};
const songMarkup = (songUrl) => {
  const url = safeUrl(songUrl);
  if (!url) return "";
  const id = youtubeId(songUrl);
  if (!id) return `<a class="song" href="${url}" target="_blank" rel="noopener">♫ Find your music on YouTube</a>`;
  return `<div class="music-player"><div class="music-title">♫ Your soundtrack</div><iframe width="100%" height="70" src="https://www.youtube.com/embed/${id}" title="Gift soundtrack" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
};

export default function minimalElegant({ recipientName, senderName, message, photos, songUrl }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(recipientName)} — a note</title><style>
  *{box-sizing:border-box}body{margin:0;background:#f2eee7;color:#302c27;font-family:Georgia,serif}.wrap{max-width:820px;margin:auto;padding:90px 24px;text-align:center}
  .line{width:55px;height:1px;background:#777;margin:25px auto}.occasion{font:700 10px Arial;letter-spacing:.2em;text-transform:uppercase;color:#8a8176}
  h1{font-size:clamp(45px,9vw,90px);font-weight:500;letter-spacing:-.055em;margin:20px 0}.message{font-size:clamp(18px,3vw,25px);line-height:1.75;max-width:650px;margin:30px auto}
  .from{font-style:italic;color:#766d63}.photos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:45px auto;max-width:700px}.photos img{width:100%;aspect-ratio:1;object-fit:cover;filter:saturate(.75);border-radius:2px}
  .song{color:#302c27;text-decoration:none;border-bottom:1px solid #302c27;padding-bottom:3px;font:12px Arial}@media(max-width:650px){.photos{grid-template-columns:repeat(2,1fr)}}
  
  .wrap>*{animation:cascade .7s cubic-bezier(.22,1,.36,1) both}.wrap>*:nth-child(2){animation-delay:.08s}.wrap>*:nth-child(3){animation-delay:.16s}.wrap>*:nth-child(4){animation-delay:.24s}.photos img{transition:transform .35s ease,filter .35s ease;animation:cascade .7s both}.photos img:hover{transform:translateY(-6px) scale(1.025)!important;filter:saturate(1.08);z-index:3}.song{transition:transform .25s,box-shadow .25s}.song:hover{transform:translateY(-2px);box-shadow:0 10px 30px #0003}@keyframes cascade{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
.music-player{width:min(560px,100%);margin:28px auto 0;padding:10px;border:1px solid #ffffff22;background:#ffffff10;border-radius:15px;backdrop-filter:blur(12px)}.music-title{font:700 10px Arial;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:4px 0 8px}.music-player iframe{border:0;border-radius:9px;display:block}</style></head><body><main class="wrap"><div class="occasion">A small note for</div><h1>${esc(recipientName)}</h1><div class="line"></div><p class="message">${esc(message)}</p><div class="from">With warm wishes, ${esc(senderName)}</div><div class="photos">${photoMarkup(photos)}</div>${songMarkup(songUrl)}</main></body></html>`;
}
