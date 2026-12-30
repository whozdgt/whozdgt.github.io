// Small helpers and the made-up pictures: app icons and photos, all drawn here.

// h("div", "a class", …) or h("button", { class: "…", onclick: … }, …). Text is always added as text, never as HTML.
export function h(tag, props, ...kids) {
  const node = document.createElement(tag);
  if (typeof props === "string") node.className = props;
  else for (const [k, v] of Object.entries(props || {})) {
    if (k === "class") node.className = v;
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return node;
}

const svg = (box, inner) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}">${inner}</svg>`);

const FILL = 'fill="#fff"';
const LINE = 'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const icon = (a, b, glyph) => svg("96 96", `<defs><linearGradient id="g" x2=".6" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="96" height="96" rx="26" fill="url(#g)"/>${glyph}`);

// [name, opened lately, icon]. The same made-up apps as Olink's own preview.
export const APPS = [
  ["Chats", true, icon("#2fd18b", "#0a8f6a", `<path ${FILL} d="M26 30h44a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H48L34 77V66h-8a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8Z"/>`)],
  ["Tunes", true, icon("#ff7a59", "#e0265e", `<path ${LINE} d="M30 40v16M42 28v40M54 36v24M66 44v8"/>`)],
  ["Browser", false, icon("#58b4ff", "#2459e6", `<g ${LINE}><circle cx="48" cy="48" r="23"/><path d="M25 48h46M48 25c13 14 13 32 0 46M48 25c-13 14-13 32 0 46"/></g>`)],
  ["Camera", false, icon("#8d99ae", "#3b4458", `<g ${LINE}><circle cx="48" cy="51" r="13"/><path d="M24 36h11l5-8h16l5 8h11v34H24Z"/></g>`)],
  ["Clock", false, icon("#3a3f4c", "#12141a", `<g ${LINE}><circle cx="48" cy="48" r="23"/><path d="M48 34v14l10 7"/></g>`)],
  ["Diary", false, icon("#ff9d5c", "#ef5a3c", `<g ${LINE}><path d="M27 31h42v40H27ZM27 44h42M38 25v10M58 25v10"/></g>`)],
  ["Mail", false, icon("#7aa2ff", "#4a4fe0", `<g ${LINE}><path d="M24 33h48v32H24ZM25 35l23 18 23-18"/></g>`)],
  ["Maps", false, icon("#5fd6a0", "#1f9fb8", `<path ${FILL} fill-rule="evenodd" d="M48 22a19 19 0 0 1 19 19c0 14-19 33-19 33S29 55 29 41a19 19 0 0 1 19-19Zm0 12a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z"/>`)],
  ["Notes", false, icon("#ffd45c", "#f2a516", `<path ${LINE} d="M30 34h36M30 48h36M30 62h20"/>`)],
  ["Photos", false, icon("#c58bff", "#7a3fe0", `<path ${FILL} d="M22 68l18-24 12 15 8-9 14 18Z"/><circle ${FILL} cx="62" cy="34" r="6"/>`)],
  ["Settings", false, icon("#59616f", "#1b1f28", `<g ${LINE}><path d="M26 38h24M64 38h6M26 60h6M46 60h24"/><circle cx="57" cy="38" r="7"/><circle cx="39" cy="60" r="7"/></g>`)],
  ["Weather", false, icon("#7fd0ff", "#3f8df0", `<circle cx="60" cy="37" r="11" fill="#ffe08a"/><path ${FILL} d="M34 68a12 12 0 0 1-1-24 16 16 0 0 1 30 4 10 10 0 0 1 0 20Z"/>`)],
];
export const iconOf = (name) => APPS.find((a) => a[0] === name)?.[2];
export const pkgOf = (name) => `com.example.${name.toLowerCase()}`;

// A view out of a window somewhere: sky, sun or moon, three rows of hills.
const PLACES = [
  ["#ff9e6d", "#ffd9a0", "#fff1c9", 68, 52, "#c4617a", "#7d3f6b", "#3f2350"],
  ["#0d1b3e", "#27407a", "#f4f0d8", 24, 24, "#1d2f5e", "#142247", "#0a1330"],
  ["#8fd3ff", "#e4f6ff", "#fff6cf", 74, 26, "#79bd8f", "#4a9870", "#2a6b52"],
  ["#c9b6ff", "#ffd3ea", "#ffffff", 34, 40, "#9a86d6", "#6d5cb0", "#443a80"],
  ["#5cc6c0", "#d6f5e3", "#fff3b8", 60, 30, "#2f9b96", "#1d7378", "#124d57"],
  ["#ffb36b", "#ff7d7d", "#ffe9b0", 46, 58, "#a8415f", "#6c2b52", "#331a3a"],
];
export function scene(n) {
  const [sky, low, sun, x, y, far, mid, near] = PLACES[((n % PLACES.length) + PLACES.length) % PLACES.length];
  const s = (n * 7) % 13;
  return svg("100 100", `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect width="100" height="100" fill="url(#s)"/><circle cx="${x}" cy="${y}" r="9" fill="${sun}"/><path fill="${far}" d="M0 ${66 - s / 2}Q20 ${50 + s} 42 64T100 ${56 + s / 2}V100H0Z"/><path fill="${mid}" d="M0 ${78 - s / 3}Q28 ${62 + s / 2} 56 77T100 72V100H0Z"/><path fill="${near}" d="M0 90Q34 ${76 + s / 2} 64 88T100 86V100H0Z"/>`);
}

// Streets for the Maps app: blocks, a river, a park and where you are.
export const MAP = svg("600 700", `<rect width="600" height="700" fill="#e9ece4"/><path fill="#bfe3c4" d="M40 60h170v150H40ZM380 430h180v170H380Z"/><path fill="none" stroke="#a9d3ee" stroke-width="58" d="M-20 380C140 300 220 470 360 360S560 250 640 290"/><g stroke="#ffffff" stroke-width="16" fill="none"><path d="M0 250h600M0 620h600M250 0v700M480 0v700M0 40h600M90 250v450M0 500l600-120M360 0v360"/></g><g stroke="#ffd98a" stroke-width="20" fill="none"><path d="M-10 130 610 210M160-10l80 720"/></g><g fill="#d5d9d0"><path d="M275 70h60v70h-60ZM390 70h70v60h-70ZM505 60h70v90h-70ZM110 530h60v60h-60ZM275 520h70v70h-70ZM505 280h70v60h-70Z"/></g>`);

// Leads to Olink's page, so scanning it for real does something sensible.
export const QR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29" class="segno"><path class="qrline" stroke="#000" d="M0 0.5h7m2 0h3m2 0h1m2 0h2m3 0h7m-29 1h1m5 0h1m5 0h2m2 0h2m1 0h1m2 0h1m5 0h1m-29 1h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m2 0h4m1 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m2 0h1m2 0h1m1 0h1m3 0h2m2 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m1 0h3m1 0h3m2 0h1m4 0h1m1 0h3m1 0h1m-29 1h1m5 0h1m1 0h1m4 0h4m2 0h2m1 0h1m5 0h1m-29 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-19 1h4m2 0h2m-17 1h1m2 0h1m1 0h1m1 0h1m1 0h3m4 0h1m2 0h2m1 0h2m1 0h1m-27 1h1m1 0h4m1 0h2m3 0h3m2 0h2m3 0h1m1 0h2m1 0h2m-27 1h6m2 0h1m1 0h2m1 0h1m4 0h2m1 0h3m2 0h1m-29 1h1m1 0h2m1 0h1m2 0h4m1 0h2m1 0h2m1 0h3m1 0h1m1 0h1m1 0h2m-28 1h3m1 0h4m1 0h2m1 0h1m2 0h2m2 0h1m2 0h1m4 0h1m-29 1h1m3 0h1m2 0h3m1 0h1m1 0h2m2 0h2m3 0h1m1 0h1m1 0h1m1 0h1m-29 1h2m1 0h1m1 0h5m4 0h1m1 0h2m2 0h1m3 0h1m3 0h1m-28 1h1m3 0h1m1 0h2m1 0h3m1 0h1m1 0h6m1 0h1m1 0h1m-24 1h1m3 0h2m1 0h1m7 0h1m1 0h3m5 0h1m-28 1h1m2 0h2m5 0h1m2 0h2m3 0h1m1 0h1m1 0h3m1 0h1m1 0h1m-27 1h1m1 0h1m1 0h5m1 0h4m1 0h2m1 0h1m7 0h1m-26 1h3m3 0h1m1 0h2m4 0h1m1 0h2m4 0h1m1 0h2m-29 1h3m1 0h4m1 0h3m1 0h1m1 0h1m1 0h1m2 0h6m-18 1h1m1 0h6m1 0h2m1 0h1m3 0h1m1 0h1m1 0h1m-29 1h7m5 0h1m1 0h3m1 0h3m1 0h1m1 0h1m3 0h1m-29 1h1m5 0h1m2 0h1m2 0h1m2 0h1m1 0h1m1 0h2m3 0h2m1 0h1m-28 1h1m1 0h3m1 0h1m1 0h2m2 0h2m3 0h1m1 0h6m2 0h2m-29 1h1m1 0h3m1 0h1m2 0h1m5 0h1m2 0h1m4 0h1m1 0h1m2 0h1m-29 1h1m1 0h3m1 0h1m2 0h5m1 0h1m2 0h4m5 0h2m-29 1h1m5 0h1m1 0h1m1 0h1m3 0h1m1 0h3m1 0h2m1 0h1m1 0h1m1 0h2m-29 1h7m2 0h1m2 0h2m1 0h3m2 0h2m2 0h1m2 0h1"/></svg>';
