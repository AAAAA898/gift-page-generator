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

export default function pianoHeart({ recipientName, senderName, message, photos, songUrl }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>For ${esc(recipientName)} ♥</title>
  <style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:Georgia,serif;color:#5c3150;background:linear-gradient(145deg,#ffe8f0,#d9d4ff);overflow-x:hidden}
  .wrap{max-width:900px;margin:auto;padding:55px 20px 80px;text-align:center}.heart{font-size:72px;animation:beat 1.8s infinite}
  h1{font-size:clamp(42px,9vw,82px);margin:10px 0;background:linear-gradient(90deg,#8e3f66,#63549d);-webkit-background-clip:text;color:transparent}
  .from{letter-spacing:.16em;text-transform:uppercase;font:700 11px Arial;color:#93627d}.note{max-width:650px;margin:35px auto;font-size:clamp(18px,3vw,27px);line-height:1.6}
  .photos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:35px auto;max-width:720px}.photos img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px}
  .song{display:inline-block;color:#633b57;text-decoration:none;border:1px solid #b38da4;padding:12px 18px;border-radius:99px;background:#ffffff55}.piano{margin:45px auto 0;max-width:650px;height:90px;display:flex;justify-content:center;overflow:hidden}.key{width:48px;background:#fff;border:1px solid #aaa;height:90px}.key:nth-child(3n){background:#333;height:55px;width:28px;margin:0 -14px;z-index:2;border:0}
  @keyframes beat{50%{transform:scale(1.12)}}@media(max-width:600px){.photos{grid-template-columns:repeat(2,1fr)}}
  
  .wrap>*{animation:cascade .7s cubic-bezier(.22,1,.36,1) both}.wrap>*:nth-child(2){animation-delay:.08s}.wrap>*:nth-child(3){animation-delay:.16s}.wrap>*:nth-child(4){animation-delay:.24s}.photos img{transition:transform .35s ease,filter .35s ease;animation:cascade .7s both}.photos img:hover{transform:translateY(-6px) scale(1.025)!important;filter:saturate(1.08);z-index:3}.song{transition:transform .25s,box-shadow .25s}.song:hover{transform:translateY(-2px);box-shadow:0 10px 30px #0003}@keyframes cascade{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
.music-player{width:min(560px,100%);margin:28px auto 0;padding:10px;border:1px solid #ffffff22;background:#ffffff10;border-radius:15px;backdrop-filter:blur(12px)}.music-title{font:700 10px Arial;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:4px 0 8px}.music-player iframe{border:0;border-radius:9px;display:block}</style></head><body><main class="wrap"><div class="heart">♥</div><div class="from">A little page for</div><h1>${esc(recipientName)}</h1><p class="note">${esc(message)}</p><div class="from">With love, ${esc(senderName)}</div><div class="photos">${photoMarkup(photos)}</div>${songMarkup(songUrl)}<div class="piano">${Array.from({length:12},()=>'<span class="key"></span>').join("")}</div></main></body></html>`;
}
