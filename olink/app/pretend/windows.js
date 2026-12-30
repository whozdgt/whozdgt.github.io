// The rest of the pretend desktop: windows that open over Olink, and pop-ups.
import { h } from "./draw.js";

const still = matchMedia("(prefers-reduced-motion: reduce)");
let top = 20;

export function openWindow({ title, body, kind = "", x = 0.5, y = 0.5, onclose }) {
  const close = h("button", { class: "win__close", type: "button", title: "Close", "aria-label": `Close ${title}` }, "×");
  const bar = h("header", "win__bar", h("span", "win__title", title), close);
  const el = h("section", { class: `win ${kind}`, role: "dialog", "aria-label": title, tabIndex: -1 }, bar, body);
  document.body.append(el);
  const place = (left, up) => {
    el.style.left = `${Math.max(6, Math.min(innerWidth - el.offsetWidth - 6, left))}px`;
    el.style.top = `${Math.max(6, Math.min(innerHeight - el.offsetHeight - 6, up))}px`;
  };
  const front = () => (el.style.zIndex = ++top);
  place((innerWidth - el.offsetWidth) * x, (innerHeight - el.offsetHeight) * y);
  front();
  el.focus({ preventScroll: true });
  el.addEventListener("pointerdown", front);

  bar.addEventListener("pointerdown", (e) => {
    if (e.target === close || e.button) return;
    const dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop;
    const move = (ev) => place(ev.clientX - dx, ev.clientY - dy);
    bar.setPointerCapture(e.pointerId);
    bar.addEventListener("pointermove", move);
    const stop = () => bar.removeEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop, { once: true });
    bar.addEventListener("pointercancel", stop, { once: true });
  });
  const keepIn = () => place(el.offsetLeft, el.offsetTop);
  addEventListener("resize", keepIn);

  let open = true;
  const api = {
    el,
    close() {
      if (!open) return;
      open = false;
      removeEventListener("resize", keepIn);
      el.classList.add("is-going");
      setTimeout(() => el.remove(), still.matches ? 0 : 180);
      onclose?.();
    },
  };
  close.addEventListener("click", api.close);
  return api;
}

// A desktop notification, top right.
const stack = h("div", { class: "pops", role: "status" });
document.body.append(stack);
export function popUp({ icon, title, text }) {
  const pop = h("div", "pop", h("img", { class: "pop__icon", src: icon, alt: "" }), h("div", "pop__text", h("strong", "", title), h("span", "", text)));
  stack.append(pop);
  while (stack.children.length > 2) stack.firstChild.remove();
  const go = () => { pop.classList.add("is-going"); setTimeout(() => pop.remove(), still.matches ? 0 : 200); };
  pop.addEventListener("click", go);
  setTimeout(go, 5500);
}
