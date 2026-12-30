// Runs Olink's own screens (the files next to this folder, unchanged) on its web page, with a pretend phone.
// In the app, main.js talks to Olink's Rust side through window.__TAURI__. Here, this file stands in for that side.
// Nothing leaves the browser: files dropped here aren't opened or sent, only their names are shown.
import { APPS, QR, h, iconOf, pkgOf } from "./draw.js";
import { makePhone } from "./phone.js";
import { openWindow, popUp } from "./windows.js";

const root = document.documentElement;
const inPage = parent !== window;
const tell = (msg) => { if (inPage) parent.postMessage({ olink: msg }, location.origin); };

let listener = () => {};
const emit = (event) => listener({ payload: event });
const later = (ms) => new Promise((done) => setTimeout(done, ms));

// ---- Saved phones and settings ----
let devices = [
  { device_id: "0A1B2C3D4E5F", name: "Find X9 Ultra", model: "", peer_ip: "192.168.1.20", primary: true },
  { device_id: "0A1B2C3D4E60", name: "OnePlus Nord", model: "", peer_ip: "192.168.1.31", primary: false },
];
const NEW = [...devices, { device_id: "0A1B2C3D4E61", name: "realme GT", model: "", peer_ip: "192.168.1.42", primary: false }].map((d) => ({ ...d }));
const saved = () => emit({ kind: "paired_devices", devices: devices.map((d) => ({ ...d })) });

function siteLook() {
  try { return localStorage.getItem("look") || "system"; } catch (_) { return "system"; }
}
let settings = {
  cast_quality: "balanced", scroll_mode: "swipe", desktop_notifications: true, share_clipboard: true, copy_screenshots: true,
  copy_received_pictures: true, start_on_login: true, theme: siteLook(), backdrop: "glass", pc_name: "", language: "en",
  setup_done: true, computer_name: "my-computer",
};
// Every visit starts with the phone as it was.
try { for (const d of NEW) localStorage.removeItem(`olink.picture.${d.device_id}`); } catch (_) {}

// ---- The phone ----
let connected = devices[0];
const phone = makePhone({
  casting: (on) => { emit({ kind: "casting", on }); tell(on ? "control" : document.body.dataset.page); },
  battery: (b) => emit({ kind: "battery", ...b }),
  notify,
  picture: (name) => receive(name),
  wifiOff() {
    phone.close();
    connected = null;
    for (const t of running.values()) t.stop();
    emit({ kind: "disconnected" });
    tell("off");
  },
});
const apps = () => ({ kind: "apps", apps: APPS.map(([name, recent, icon]) => ({ pkg: pkgOf(name), name, icon, recent })) });

function notify(n) {
  if (!connected) return;
  emit({ kind: "notification", ...n });
  if (settings.desktop_notifications) popUp({ icon: iconOf(n.app), title: n.title, text: n.text });
}

async function connect(device) {
  await later(900);
  connected = device;
  emit({ kind: "connected", peer: device.peer_ip });
  tell(document.body.dataset.page);
  await later(800);
  if (connected === device) emit({ kind: "battery", ...phone.battery });
  await later(500);
  if (connected === device) emit(apps());
}

// ---- Files ----
let count = 2;
const running = new Map();
const got = ["IMG_2041.jpg", "IMG_2042.jpg", "IMG_2043.jpg"];

// Moves a transfer along to the end; stop() ends it early.
function run(t, state, ms) {
  const from = t.done, began = performance.now();
  return new Promise((end) => {
    const timer = setInterval(() => {
      const part = Math.min(1, (performance.now() - began) / ms);
      t.done = Math.round(from + (t.bytes - from) * part);
      if (part < 1) return emit({ kind: "transfer", ...t, state });
      finish("done");
    }, 160);
    const finish = (how) => {
      clearInterval(timer);
      running.delete(t.id);
      emit({ kind: "transfer", ...t, state: how });
      end(how === "done");
    };
    running.set(t.id, { stop: () => finish("failed") });
  });
}

async function send(files, bytes) {
  if (!connected) throw new Error("Connect your phone first.");
  const t = { id: String(++count), outgoing: true, files, bytes, done: 0 };
  let stopped = false;
  running.set(t.id, { stop() { stopped = true; phone.stopAsking(); running.delete(t.id); emit({ kind: "transfer", ...t, state: "failed" }); } });
  emit({ kind: "transfer", ...t, state: "waiting" });
  const yes = await phone.offer(files.length > 1 ? `${files[0]} + ${files.length - 1} more` : files[0]);
  if (stopped) return;
  if (!yes) return running.get(t.id)?.stop();
  await run(t, "sending", Math.min(6000, 1600 + bytes / 60000));
}

async function receive(name) {
  const t = { id: String(++count), outgoing: false, files: [name], bytes: 3145728, done: 0 };
  if (!(await run(t, "receiving", 1300))) return;
  if (!got.includes(name)) got.push(name);
  if (settings.share_clipboard && settings.copy_received_pictures) popUp({ icon: iconOf("Photos"), title: "Picture copied", text: "Sent from your phone, ready to paste. Also saved in Downloads/Olink." });
  else popUp({ icon: iconOf("Photos"), title: "Received from your phone", text: `${name}, saved in Downloads/Olink` });
}

const FILES = [["ticket.pdf", 412000], ["birthday.mp4", 188743680], ["essay-final-2.odt", 96000], ["cat.jpg", 2831155]];
const FOLDERS = [["Holiday photos (24 files)", 88080384], ["Music (112 files)", 734003200], ["Homework (9 files)", 5242880]];
let shelf = null;
function files(title, list, pick) {
  shelf?.close();
  const row = ([name, bytes]) => {
    const inside = [h("span", { class: "file__kind", "aria-hidden": "true" }, / files\)$/.test(name) ? "▸" : name.split(".").pop()), name];
    return h("li", "", pick ? h("button", { class: "file", type: "button", onclick: () => { shelf.close(); pick(name, bytes); } }, ...inside) : h("div", "file", ...inside));
  };
  shelf = openWindow({ title, kind: "win--files", x: 0.5, y: 0.45, body: h("ul", "files", list.map(row)), onclose: () => (shelf = null) });
}

// ---- What Olink asks for ----
const commands = {
  get_settings: () => ({ ...settings }),
  set_settings({ settings: next }) {
    if (next.theme !== settings.theme) {
      // Midnight or Classic: the page around the window changes too.
      try { localStorage.setItem("look", next.theme); } catch (_) {}
      tell({ look: next.theme });
    }
    settings = { ...settings, ...next };
  },
  phone_state: () => [
    { kind: "qr", svg: QR, addr: "192.168.1.10" },
    { kind: "paired_devices", devices: devices.map((d) => ({ ...d })) },
    { kind: "connected", peer: connected.peer_ip },
    { kind: "battery", ...phone.battery },
    apps(),
    { kind: "transfer", ...video, state: "sending" },
    { kind: "transfer", id: "2", outgoing: false, state: "done", files: [...got], bytes: 9437184, done: 9437184 },
    { kind: "notification", app: "Chats", title: "Sam", text: "Are you still coming tonight?" },
    { kind: "notification", app: "Diary", title: "Dentist", text: "Tomorrow at 09:30" },
  ],
  start_cast({ app }) {
    if (!connected) throw new Error("Connect your phone first.");
    const name = app && APPS.find((a) => pkgOf(a[0]) === app)?.[0];
    setTimeout(() => { if (connected && !phone.isOpen) phone.open(name); }, 800);
  },
  pick_files_to_send: ({ folders }) => files("Send to phone", folders ? FOLDERS : FILES, (name, bytes) => send([name], bytes)),
  open_received_folder: () => files("Downloads/Olink", got.map((n) => [n])),
  cancel_transfer: ({ id }) => running.get(id)?.stop(),
  connect_device: ({ deviceId }) => connect(devices.find((d) => d.device_id === deviceId)),
  set_primary_device({ deviceId }) { devices = devices.map((d) => ({ ...d, primary: d.device_id === deviceId })); saved(); },
  forget_device({ deviceId }) {
    devices = devices.filter((d) => d.device_id !== deviceId);
    if (devices.length && !devices.some((d) => d.primary)) devices[0].primary = true;
    saved();
  },
  answer_pairing: ({ id, allow }) => answer(id, allow),
};

// ---- Pairing: pressing the code stands in for scanning it ----
let asking = null;
function scan() {
  if (asking || connected) return;
  const d = NEW.find((n) => !devices.some((x) => x.device_id === n.device_id));
  if (!d) return emit({ kind: "error", msg: "All the pretend phones are saved already." });
  asking = { id: String(++count), d, timer: setTimeout(() => answer(asking.id, false), 20000) };
  emit({ kind: "pair_request", id: asking.id, name: d.name, model: d.model, addr: d.peer_ip });
}
function answer(id, allowed) {
  if (!asking || asking.id !== id) return;
  const { d, timer } = asking;
  clearTimeout(timer);
  asking = null;
  emit({ kind: "pair_request_done", id, allowed });
  if (!allowed) return;
  devices = [...devices, { ...d, primary: !devices.length }];
  saved();
  connect(d);
}

// ---- Dropping real files on the window ----
let dropped = () => {}, over = 0;
const drag = (type) => dropped({ payload: { type } });
addEventListener("dragenter", (e) => { e.preventDefault(); if (!over++) drag("enter"); });
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("dragleave", () => { if (over && !--over) drag("leave"); });
addEventListener("drop", (e) => {
  e.preventDefault();
  over = 0;
  drag("drop");
  wake();
  const list = [...(e.dataTransfer?.files || [])];
  const big = list.find((f) => f.size >= 2 ** 32);
  if (!list.length || !connected) return;
  if (big) return emit({ kind: "error", msg: `${big.name} is 4 GB or larger, which can't be sent yet.` });
  send(list.map((f) => f.name), list.reduce((n, f) => n + f.size, 0) || 1);
});

window.__TAURI__ = {
  core: { invoke: async (cmd, args = {}) => (await commands[cmd]?.(args)) ?? null },
  event: { listen: async (_, fn) => { listener = fn; } },
  webview: { getCurrentWebview: () => ({ onDragDropEvent: (fn) => { dropped = fn; } }) },
};

// ---- Asleep until somebody uses it ----
// Until the first press, nothing moves and the wheel scrolls the page, not the window. Pressing outside puts it back.
const video = { id: "1", outgoing: true, files: ["holiday-video.mp4"], bytes: 734003200, done: 301989888 };
let begun = false;
running.set("1", { stop() { running.delete("1"); begun = true; emit({ kind: "transfer", ...video, state: "failed" }); } });
function wake() {
  root.classList.remove("asleep");
  if (root.classList.contains("quiet")) {
    document.getElementById("toast").hidden = true;   // what it said while nobody was looking
    root.classList.remove("quiet");
  }
  if (begun) return;
  begun = true;
  setTimeout(() => { if (running.has("1")) run(video, "sending", 16000); }, 700);
  setTimeout(() => phone.hear("I’ve saved you a seat"), 14000);
}
root.classList.add("quiet");
if (inPage) {
  root.classList.add("asleep");
  addEventListener("blur", () => root.classList.add("asleep"));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) root.classList.add("asleep"); }).observe(root);
}
// A finger that only scrolls past doesn't count as a press.
addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") wake(); }, true);
addEventListener("click", wake, true);
addEventListener("keydown", wake, true);

const code = document.getElementById("qr");
code.tabIndex = 0;
code.removeAttribute("data-i18n-aria-label");
code.setAttribute("role", "button");
code.setAttribute("aria-label", "Pretend to scan this code");
code.addEventListener("click", scan);
code.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scan(); } });

new MutationObserver(() => tell(connected ? document.body.dataset.page : "off")).observe(document.body, { attributeFilter: ["data-page"] });
addEventListener("load", () => tell("ready"));
