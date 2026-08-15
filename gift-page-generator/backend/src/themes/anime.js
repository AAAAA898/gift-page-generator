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

export default function anime({ recipientName, senderName, message, photos, songUrl }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>For ${esc(recipientName)} ✦</title><style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:system-ui,sans-serif;color:#513f69;background:linear-gradient(135deg,#ffd8eb,#cbd5ff,#d8f5f1);overflow-x:hidden}
  body:before,body:after{content:"✿ ✧ ❀ ✦ ✿";position:fixed;inset:0;pointer-events:none;font-size:45px;line-height:2;letter-spacing:20px;color:#fff9;animation:fall 16s linear infinite}
  body:after{animation-delay:-8s;transform:translateY(-100%)}@keyframes fall{to{transform:translateY(100%)}}
  .wrap{max-width:900px;margin:auto;padding:70px 20px;text-align:center;position:relative}.glass{background:#ffffff55;border:1px solid #fff9;backdrop-filter:blur(18px);border-radius:36px;padding:45px 25px;box-shadow:0 25px 80px #7567a122}
  .spark{font-size:55px;animation:float 3s ease-in-out infinite}@keyframes float{50%{transform:translateY(-8px) rotate(8deg)}}
  h1{font-size:clamp(48px,10vw,90px);margin:5px 0 18px;letter-spacing:-.07em;background:linear-gradient(90deg,#ef79a9,#756de0);-webkit-background-clip:text;color:transparent}
  .message{font-size:20px;line-height:1.7;max-width:650px;margin:auto}.from{margin-top:20px;color:#8270a4}.photos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:30px}.photos img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px;box-shadow:0 10px 25px #6d609222}.song{display:inline-block;margin-top:30px;color:#5d4a78;background:#fff8;padding:12px 18px;border-radius:99px;text-decoration:none}
  @media(max-width:650px){.photos{grid-template-columns:repeat(2,1fr)}}
  
  .wrap>*{animation:cascade .7s cubic-bezier(.22,1,.36,1) both}.wrap>*:nth-child(2){animation-delay:.08s}.wrap>*:nth-child(3){animation-delay:.16s}.wrap>*:nth-child(4){animation-delay:.24s}.photos img{transition:transform .35s ease,filter .35s ease;animation:cascade .7s both}.photos img:hover{transform:translateY(-6px) scale(1.025)!important;filter:saturate(1.08);z-index:3}.song{transition:transform .25s,box-shadow .25s}.song:hover{transform:translateY(-2px);box-shadow:0 10px 30px #0003}@keyframes cascade{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
.music-player{width:min(560px,100%);margin:28px auto 0;padding:10px;border:1px solid #ffffff22;background:#ffffff10;border-radius:15px;backdrop-filter:blur(12px)}.music-title{font:700 10px Arial;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:4px 0 8px}.music-player iframe{border:0;border-radius:9px;display:block}</style></head><body><main class="wrap"><section class="glass"><div class="spark">✦</div><div>For someone wonderful</div><h1>${esc(recipientName)}</h1><p class="message">${esc(message)}</p><div class="from">— ${esc(senderName)} —</div><div class="photos">${photoMarkup(photos)}</div>${songMarkup(songUrl)}</section></main></body></html>`;
}
