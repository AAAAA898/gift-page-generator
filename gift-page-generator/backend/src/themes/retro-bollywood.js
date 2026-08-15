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

export default function retroBollywood({ recipientName, senderName, message, photos, songUrl }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Picture abhi baaki hai — ${esc(recipientName)}</title><style>
  *{box-sizing:border-box}body{margin:0;background:#8f402d;color:#fff0c9;font-family:Georgia,serif;overflow-x:hidden}
  .wrap{max-width:950px;margin:auto;padding:45px 20px 90px;text-align:center;background:radial-gradient(circle at 50% 10%,#d78f45,#8f402d 55%);min-height:100vh}
  .film{border:4px double #fff0c9;padding:10px 20px;display:inline-block;font:700 11px Arial;letter-spacing:.2em}.reel{font-size:60px;margin:25px;animation:spin 10s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
  h1{font-size:clamp(48px,11vw,110px);line-height:.85;margin:0;text-transform:uppercase;letter-spacing:-.06em;text-shadow:4px 4px #5d281f}
  .tag{font:700 12px Arial;letter-spacing:.25em;margin:25px 0}.message{max-width:700px;margin:30px auto;font-size:22px;line-height:1.6;background:#5e281f99;padding:25px;border:1px solid #f0c879}
  .photos{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:35px 0}.photos img{width:100%;aspect-ratio:1;object-fit:cover;border:4px solid #fff0c9;filter:sepia(.25)}.from{font-style:italic}.song{display:inline-block;color:#8f402d;background:#fff0c9;padding:12px 18px;text-decoration:none;font-weight:bold}
  @media(max-width:650px){.photos{grid-template-columns:repeat(2,1fr)}}
  
  .wrap>*{animation:cascade .7s cubic-bezier(.22,1,.36,1) both}.wrap>*:nth-child(2){animation-delay:.08s}.wrap>*:nth-child(3){animation-delay:.16s}.wrap>*:nth-child(4){animation-delay:.24s}.photos img{transition:transform .35s ease,filter .35s ease;animation:cascade .7s both}.photos img:hover{transform:translateY(-6px) scale(1.025)!important;filter:saturate(1.08);z-index:3}.song{transition:transform .25s,box-shadow .25s}.song:hover{transform:translateY(-2px);box-shadow:0 10px 30px #0003}@keyframes cascade{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
.music-player{width:min(560px,100%);margin:28px auto 0;padding:10px;border:1px solid #ffffff22;background:#ffffff10;border-radius:15px;backdrop-filter:blur(12px)}.music-title{font:700 10px Arial;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:4px 0 8px}.music-player iframe{border:0;border-radius:9px;display:block}</style></head><body><main class="wrap"><div class="film">A GIFT PRESENTATION</div><div class="reel">◎</div><div class="tag">STARRING</div><h1>${esc(recipientName)}</h1><div class="tag">IN A STORY CALLED LIFE</div><div class="message">${esc(message)}</div><div class="from">Directed with love by ${esc(senderName)}</div><div class="photos">${photoMarkup(photos)}</div>${songMarkup(songUrl)}</main></body></html>`;
}
