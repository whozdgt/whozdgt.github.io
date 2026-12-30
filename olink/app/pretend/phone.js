// The pretend phone: a home screen and a handful of small apps that do what they look like they do.
// `pc` is what it can tell the computer (see computer.js).
import { APPS, MAP, h, iconOf, scene } from "./draw.js";
import { openWindow } from "./windows.js";

const DOCK = ["Chats", "Tunes", "Browser", "Camera"];
const time = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function makePhone(pc) {
  let win = null, screen = null, alone = false;   // alone: one app in a window, not the whole phone
  let view = "home", used = ["Chats", "Tunes"];
  let tidy = [];                                  // what to stop when the picture changes
  const battery = { level: 82, charging: true };

  // ---- What the apps remember ----
  const chat = [{ text: "Are you still coming tonight?" }];
  let answered = 0;
  const photos = [0, 1, 2, 3, 4, 5].map((n) => ({ n, name: `IMG_20${41 + n}.jpg` })).reverse();
  let note = "Shopping\n\nMilk\nBread\nCat food\n";
  const tune = { at: 0, playing: false, done: 38 };
  const watch = { ran: 0, since: 0 };

  // ---- Drawing ----
  const app = (name, ...body) => h("div", "ph", h("h2", "ph__title", name), h("div", "ph__body", ...body));
  const row = (name, hint, end) => h("div", "ph__row", h("div", "", h("strong", "", name), hint && h("span", "", hint)), end);
  const toggle = (label, on, change) => h("input", { class: "ph__switch", type: "checkbox", role: "switch", checked: on, "aria-label": label, onchange: (e) => change(e.target.checked) });
  const each = (ms, fn) => { fn(); const t = setInterval(fn, ms); tidy.push(() => clearInterval(t)); };

  const screens = {
    home() {
      const tile = (name) => h("button", { class: "ph__app", type: "button", onclick: () => go(name) }, h("img", { src: iconOf(name), alt: "" }), h("span", "", name));
      const now = h("strong"), day = h("span");
      each(5000, () => { now.textContent = time(); day.textContent = new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" }); });
      return h("div", "ph ph--home", h("div", "ph__clock", now, day),
        h("div", "ph__grid", APPS.map((a) => a[0]).filter((n) => !DOCK.includes(n)).map(tile)),
        h("div", "ph__grid ph__dock", DOCK.map(tile)));
    },

    recents() {
      return app("Recent apps", used.map((name) => h("button", { class: "ph__card", type: "button", onclick: () => go(name) }, h("img", { src: iconOf(name), alt: "" }), name)));
    },

    Chats() {
      const list = h("div", { class: "chat", "aria-live": "polite" });
      const add = (m) => { list.append(h("p", m.me ? "chat__me" : "", m.text)); list.scrollTop = list.scrollHeight; };
      chat.forEach(add);
      onHear = add;
      tidy.push(() => (onHear = null));
      const box = h("input", { type: "text", placeholder: "Message", maxLength: 160, autocomplete: "off", "aria-label": "Message to Sam" });
      const quick = h("div", "chat__quick", ["On my way!", "Running late", "Can’t, sorry"].map((text) => h("button", { type: "button", onclick: () => say(text) }, text)));
      const say = (text) => { quick.remove(); chat.push({ me: true, text }); add(chat.at(-1)); reply(text); };
      const form = h("form", { class: "chat__write", onsubmit: (e) => { e.preventDefault(); if (box.value.trim()) { say(box.value.trim()); box.value = ""; } } }, box, h("button", { type: "submit", "aria-label": "Send" }, "↑"));
      requestAnimationFrame(() => (list.scrollTop = list.scrollHeight));
      return h("div", "ph ph--chat", h("h2", "ph__title", "Sam"), list, answered ? null : quick, form);
    },

    Tunes() {
      const songs = [["Blue Hour", "The Night Buses"], ["Paper Lamps", "Oda Vane"], ["Tide Table", "Low Harbour"]];
      const art = h("img", { class: "tune__art", alt: "" }), name = h("strong"), by = h("span"), fill = h("i"), play = h("button", { class: "tune__play", type: "button" });
      const show = () => {
        if (art.dataset.at !== String(tune.at)) { art.dataset.at = tune.at; art.src = scene(tune.at + 3); }
        [name.textContent, by.textContent] = songs[tune.at];
        fill.style.width = `${tune.done}%`;
        play.textContent = tune.playing ? "❚❚" : "▶";
        play.setAttribute("aria-label", tune.playing ? "Pause" : "Play");
        art.classList.toggle("is-playing", tune.playing);
      };
      const skip = (step) => { tune.at = (tune.at + step + songs.length) % songs.length; tune.done = 0; show(); };
      play.onclick = () => { tune.playing = !tune.playing; show(); };
      each(500, () => { if (tune.playing && (tune.done += 0.6) >= 100) skip(1); show(); });
      return h("div", "ph ph--tune", art, h("div", "tune__name", name, by), h("div", "tune__line", fill),
        h("div", "tune__keys", h("button", { type: "button", "aria-label": "Previous", onclick: () => skip(-1) }, "‹"), play, h("button", { type: "button", "aria-label": "Next", onclick: () => skip(1) }, "›")));
    },

    Browser() {
      return h("div", "ph ph--web", h("div", "web__bar", "whozdgt.github.io/olink"), h("div", "ph__body", h("h2", "", "Your phone, on Linux."), h("p", "", "You’re on this page already. The phone’s just having a look too."), h("img", { src: "/assets/olink/olink.svg", alt: "" })));
    },

    Camera() {
      let n = photos.length + 2;
      const see = h("img", { class: "cam__see", src: scene(n), alt: "What the camera sees" });
      const last = h("button", { class: "cam__last", type: "button", "aria-label": "Open Photos", onclick: () => go("Photos") }, h("img", { src: scene(photos[0].n), alt: "" }));
      const snap = () => {
        photos.unshift({ n, name: `IMG_20${41 + photos.length}.jpg` });
        last.firstChild.src = scene(n);
        see.animate?.([{ opacity: 0.1 }, { opacity: 1 }], 260);
        see.src = scene(++n);
      };
      return h("div", "ph ph--cam", see, h("div", "cam__keys", last, h("button", { class: "cam__snap", type: "button", "aria-label": "Take a photo", onclick: snap }), h("span")));
    },

    Clock() {
      const face = h("strong", "watch"), start = h("button", { class: "ph__btn", type: "button" });
      const total = () => watch.ran + (watch.since ? Date.now() - watch.since : 0);
      const show = () => {
        const t = total();
        face.textContent = `${String(Math.floor(t / 60000)).padStart(2, "0")}:${String(Math.floor(t / 1000) % 60).padStart(2, "0")}.${Math.floor(t / 100) % 10}`;
        start.textContent = watch.since ? "Stop" : "Start";
      };
      start.onclick = () => { watch.ran = total(); watch.since = watch.since ? 0 : Date.now(); show(); };
      each(100, show);
      return app("Stopwatch", face, h("div", "ph__btns", start, h("button", { class: "ph__btn", type: "button", onclick: () => { watch.ran = watch.since = 0; show(); } }, "Reset")));
    },

    Diary: () => app("Diary", row("Sam’s", "Tonight at 20:00"), row("Dentist", "Tomorrow at 09:30"), row("Return library books", "Friday"), row("Football", "Saturday at 11:00")),

    Mail: () => app("Mail", [
      ["Library", "Two books are due on Friday", "Hello! Two of your books are due back on Friday. You can renew them online if nobody else is waiting."],
      ["Aunt Jo", "Photos from the beach", "Finally sorted through these. The one with the seagull is my favourite. Come and visit soon!"],
      ["Bike shop", "Your bike is ready", "All done: new brake pads and a tune-up. We’re open until six."],
    ].map(([from, about, words]) => h("details", "mail", h("summary", "", h("strong", "", from), h("span", "", about)), h("p", "", words)))),

    Maps() {
      const map = h("div", { class: "map", "data-drag": "" }, h("div", "map__land", h("img", { src: MAP, alt: "A made-up town", draggable: false }), h("i", "map__here")));
      requestAnimationFrame(() => map.scrollTo(170, 130));
      return h("div", "ph ph--map", map, h("p", "map__tip", "Drag to look around"));
    },

    Notes: () => h("div", "ph", h("h2", "ph__title", "Notes"), h("textarea", { class: "note", value: note, spellcheck: false, "aria-label": "Note", oninput: (e) => (note = e.target.value) })),

    Photos() {
      const body = h("div", "ph__body");
      const all = () => body.replaceChildren(h("div", "pics", photos.map((p) => h("button", { type: "button", "aria-label": p.name, onclick: () => one(p) }, h("img", { src: scene(p.n), alt: "" })))));
      const one = (p) => {
        const send = h("button", { class: "ph__btn", type: "button", onclick: () => { send.disabled = true; send.textContent = "Sent"; pc.picture(p.name); } }, "Send to computer");
        body.replaceChildren(h("img", { class: "pic", src: scene(p.n), alt: p.name }), h("div", "ph__btns", send, h("button", { class: "ph__btn", type: "button", onclick: all }, "All photos")));
        backTo = () => { backTo = null; all(); };
      };
      all();
      return h("div", "ph", h("h2", "ph__title", "Photos"), body);
    },

    Settings() {
      const hint = h("span", "", `${battery.level}%`);
      const level = h("input", { type: "range", min: 1, max: 100, value: battery.level, "aria-label": "Battery level", oninput: (e) => { battery.level = Number(e.target.value); hint.textContent = `${battery.level}%`; changed(); } });
      const changed = () => { status(); pc.battery({ ...battery }); };
      return app("Settings",
        row("Wi‑Fi", "Turn it off and see what Olink does", toggle("Wi-Fi", true, () => setTimeout(pc.wifiOff, 350))),
        h("div", "ph__row ph__row--tall", h("div", "", h("strong", "", "Battery"), hint), level),
        row("Charging", "", toggle("Charging", battery.charging, (on) => { battery.charging = on; changed(); })));
    },

    Weather: () => app("Weather", h("strong", "watch", "18°"), h("p", "", "Sunny, with a light breeze"),
      row("Tomorrow", "", "16°"), row("Friday", "Some rain", "13°"), row("Saturday", "", "17°"), row("Sunday", "", "19°")),
  };

  // ---- Sam ----
  let onHear = null;
  function hear(text) {
    chat.push({ text });
    if (onHear) onHear(chat.at(-1));
    else pc.notify({ app: "Chats", title: "Sam", text });
  }
  function reply(text) {
    const known = { "On my way!": "Yesss. See you soon", "Running late": "No rush, we’ll wait for you", "Can’t, sorry": "Aw, next time then" };
    const lines = [known[text] || "Ha, okay!", "Oh, and did you find my blue scarf?", "Never mind, I was wearing it"];
    if (answered < lines.length) setTimeout(hear, 1500, lines[answered]);
    if (++answered === 1) setTimeout(() => { if (answered === 1) { answered = 2; hear(lines[1]); } }, 9000);
  }

  // ---- Moving around ----
  let backTo = null;
  const clockText = h("span"), powerText = h("span");
  function status() {
    clockText.textContent = time();
    powerText.textContent = `${battery.charging ? "⚡" : ""}${battery.level}%`;
  }
  function draw() {
    tidy.forEach((stop) => stop());
    tidy = []; backTo = null;
    status();
    screen.replaceChildren(screens[view]());
    screen.parentElement.dataset.view = view;
  }
  function go(name) {
    view = name;
    if (iconOf(name)) used = [name, ...used.filter((n) => n !== name)].slice(0, 5);
    draw();
  }
  const back = () => { if (backTo) backTo(); else if (alone) win.close(); else if (view !== "home") go("home"); };
  const home = () => (alone ? win.close() : go("home"));

  function open(name) {
    alone = !!name;
    screen = h("div", "phone__screen");
    const glass = h("div", "phone__glass", h("div", "phone__status", clockText, powerText), screen);
    const key = (label, says, fn) => h("button", { type: "button", title: says, "aria-label": says, onclick: fn }, label);
    const body = h("div", "phone", glass, h("div", "phone__keys", key("‹", "Back", back), key("○", "Home", home), key("▢", "Recent apps", () => { if (!alone) go("recents"); })));
    win = openWindow({ title: "Phone", body, kind: "win--phone", x: 0.88, onclose: () => { tidy.forEach((stop) => stop()); tidy = []; ask?.(true); win = null; pc.casting(false); } });
    // As in Olink: the mouse is a finger, right-click and Escape go back.
    glass.addEventListener("contextmenu", (e) => { e.preventDefault(); back(); });
    win.el.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } });
    glass.addEventListener("pointerdown", dragToScroll);
    go(name || "home");
    pc.casting(true);
  }

  function dragToScroll(e) {
    if (e.pointerType !== "mouse" || e.button || e.target.closest("input, textarea")) return;
    const box = e.target.closest("[data-drag], .ph__body, .chat");
    if (!box) return;
    let { clientX: x, clientY: y } = e, moved = 0;
    const move = (ev) => {
      box.scrollBy(x - ev.clientX, y - ev.clientY);
      moved += Math.abs(x - ev.clientX) + Math.abs(y - ev.clientY);
      x = ev.clientX; y = ev.clientY;
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", () => {
      removeEventListener("pointermove", move);
      if (moved > 6) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => removeEventListener("click", stop, true)); }
    }, { once: true });
  }

  // Files from the computer: if the phone's screen is open, it asks there; otherwise somebody taps Accept for you.
  let ask = null;
  function offer(what) {
    ask?.(false);
    return new Promise((answer) => {
      let sheet = null;
      const done = ask = (yes) => { if (ask === done) ask = null; sheet?.remove(); answer(yes); };
      if (!win || alone) return void setTimeout(done, 1500, true);
      sheet = h("div", { class: "phone__ask", role: "alertdialog", "aria-label": "Accept files?" }, h("strong", "", "my-computer wants to send you"), h("span", "", what),
        h("div", "ph__btns", h("button", { class: "ph__btn", type: "button", onclick: () => done(false) }, "Decline"), h("button", { class: "ph__btn ph__btn--main", type: "button", onclick: () => done(true) }, "Accept")));
      screen.parentElement.append(sheet);
    });
  }

  return { open, offer, battery, hear, stopAsking: () => ask?.(false), close: () => win?.close(), get isOpen() { return !!win; } };
}
