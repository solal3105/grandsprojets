import { H as l, I as p, D as h } from "./UtilisateursEcran-DWEgjTsa.js";
const E = new URL("./style.css", import.meta.url.replace(/[^/]*$/, "")).href;
function f(r, o, u) {
  const t = document.createElement("div");
  t.className = "op-vue-hote", o.appendChild(t);
  const c = t.attachShadow({ mode: "open" }), e = document.createElement("link");
  e.rel = "stylesheet", e.href = E, c.appendChild(e);
  const n = document.createElement("div");
  n.className = "op-racine", c.appendChild(n);
  const m = () => {
    n.dataset.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };
  m();
  const s = new MutationObserver(m);
  s.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  const d = l({ render: () => p(r, { contexte: u }) });
  let a = !1;
  const i = () => {
    a || (a = !0, d.mount(n));
  };
  return e.addEventListener("load", i, { once: !0 }), e.addEventListener("error", i, { once: !0 }), () => {
    s.disconnect(), a && d.unmount(), t.remove();
  };
}
function b(r, o) {
  return f(h, r, o);
}
export {
  b as monter
};
