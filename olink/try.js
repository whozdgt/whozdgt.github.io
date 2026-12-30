// Olink's page: puts the real Olink (app/) in place of its picture, and says what's on show.
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const place = document.getElementById("try");
    if (!place) return;
    const frame = document.createElement("iframe");
    frame.title = "Olink, to try out";
    frame.loading = "lazy";
    frame.src = "/olink/app/";
    place.append(frame);

    // The site's bar steps aside while you're at the window: Olink has a bar of its own right there.
    // (80: the words under the window)
    const bar = document.querySelector(".bar");
    let asked = false;
    function stepAside() {
      asked = false;
      const box = place.getBoundingClientRect(), line = innerHeight - bar.offsetHeight - 24;
      const inView = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      bar.classList.toggle("is-away", box.top < line && box.bottom + 80 > line && inView > box.height / 2);
    }
    const ask = () => { if (!asked) { asked = true; requestAnimationFrame(stepAside); } };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    ask();

    const words = [...document.querySelectorAll(".parts [data-show]")];
    addEventListener("message", (e) => {
      if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data) return;
      const says = e.data.olink;
      if (says === "ready") place.classList.add("is-live");
      else if (says && says.look) {
        // Midnight or Classic picked in Olink's settings: this page wears it too.
        if (says.look === "system") delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = says.look;
      } else if (words.some((n) => n.dataset.show === says)) {
        for (const n of words) n.classList.toggle("is-on", n.dataset.show === says);
      }
    });
  });
})();
