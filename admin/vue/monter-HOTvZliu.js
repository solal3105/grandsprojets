import { D as p, a2 as h } from "./Segments-KR5VQu0L.js";
const f = new URL("./style.css", import.meta.url.replace(/[^/]*$/, "")).href, E = /maplibre-gl|toastui-editor|font-awesome/;
function b(i, u, c) {
  const t = document.createElement("div");
  t.className = "op-vue-hote", u.appendChild(t);
  const o = t.attachShadow({ mode: "open" });
  for (const l of document.head.querySelectorAll('link[rel="stylesheet"]'))
    E.test(l.href) && o.appendChild(l.cloneNode());
  const e = document.createElement("link");
  e.rel = "stylesheet", e.href = f, o.appendChild(e);
  const n = document.createElement("div");
  n.className = "op-racine", o.appendChild(n);
  const s = () => {
    n.dataset.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };
  s();
  const d = new MutationObserver(s);
  d.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  const r = p({ render: () => h(i, { contexte: c }) });
  r.provide("contexte", c);
  let a = !1;
  const m = () => {
    a || (a = !0, r.mount(n));
  };
  return e.addEventListener("load", m, { once: !0 }), e.addEventListener("error", m, { once: !0 }), () => {
    d.disconnect(), a && r.unmount(), t.remove();
  };
}
export {
  b as m
};
