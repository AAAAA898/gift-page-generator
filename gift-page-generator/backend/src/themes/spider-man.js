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

export default function spiderMan({ recipientName, senderName, message, photos, songUrl }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Hey ${esc(recipientName)}!</title><style>
  *{box-sizing:border-box}body{margin:0;background:#0b0e17;color:#fff;font-family:Arial,sans-serif;overflow-x:hidden}
  body:before{content:"";position:fixed;inset:-50%;background:repeating-linear-gradient(120deg,transparent 0 32px,#ffffff12 33px 35px);transform:rotate(8deg);pointer-events:none}
  .wrap{max-width:1000px;margin:auto;padding:45px 20px 80px;position:relative}.badge{display:inline-block;background:#e41e2b;padding:8px 12px;font-weight:900;transform:skew(-8deg);box-shadow:5px 5px 0 #fff}
  h1{font-size:clamp(52px,12vw,120px);line-height:.82;margin:30px 0;text-transform:uppercase;font-weight:1000;text-shadow:8px 8px 0 #e41e2b;letter-spacing:-.08em}
  .message{max-width:700px;background:#fff;color:#111;padding:25px;clip-path:polygon(2% 0,98% 5%,100% 92%,5% 100%);font-size:21px;line-height:1.45;transform:rotate(-1deg)}
  .photos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:35px 0}.photos img{width:100%;aspect-ratio:1;object-fit:cover;border:4px solid #fff;transform:rotate(var(--r));}.photos img:nth-child(even){transform:rotate(2deg)}.photos img:nth-child(odd){transform:rotate(-2deg)}
  .from{font-weight:900;text-transform:uppercase;color:#ff3340;margin-top:25px}.song{display:inline-block;color:#fff;background:#e41e2b;padding:12px 18px;text-decoration:none;font-weight:900;transform:skew(-8deg)}
  .pow{position:absolute;right:5%;top:15%;font-size:clamp(40px,9vw,100px);font-weight:1000;color:#ffe600;transform:rotate(12deg);text-shadow:6px 6px #e41e2b}
  @media(max-width:650px){.photos{grid-template-columns:repeat(2,1fr)}}
  
  .wrap>*{animation:cascade .7s cubic-bezier(.22,1,.36,1) both}.wrap>*:nth-child(2){animation-delay:.08s}.wrap>*:nth-child(3){animation-delay:.16s}.wrap>*:nth-child(4){animation-delay:.24s}.photos img{transition:transform .35s ease,filter .35s ease;animation:cascade .7s both}.photos img:hover{transform:translateY(-6px) scale(1.025)!important;filter:saturate(1.08);z-index:3}.song{transition:transform .25s,box-shadow .25s}.song:hover{transform:translateY(-2px);box-shadow:0 10px 30px #0003}@keyframes cascade{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
.music-player{width:min(560px,100%);margin:28px auto 0;padding:10px;border:1px solid #ffffff22;background:#ffffff10;border-radius:15px;backdrop-filter:blur(12px)}.music-title{font:700 10px Arial;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:4px 0 8px}.music-player iframe{border:0;border-radius:9px;display:block}</style></head><body><main class="wrap"><div class="pow">POW!</div><span class="badge">SPECIAL DELIVERY</span><h1>${esc(recipientName)}</h1><div class="message">${esc(message)}</div><div class="from">From ${esc(senderName)}</div><div class="photos">${photoMarkup(photos)}</div>${songMarkup(songUrl)}</main></body></html>`;
}
