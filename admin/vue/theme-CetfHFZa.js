import { d as c, q as n, h as l, j as r, k as u, m as p, l as s, P as m, u as _, y as g, z as h, aj as b, a0 as i, B as y, D as v, al as f, be as k, aE as w, an as x, W as S, bf as C, ak as D, r as M, a7 as B } from "./DropdownMenuItem-CDOjY0TN.js";
var z = /* @__PURE__ */ c({
  __name: "MenuSeparator",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: [
        String,
        Object,
        Function
      ],
      required: !1
    }
  },
  setup(e) {
    const t = e;
    return (a, o) => (n(), l(s(m), p(t, {
      role: "separator",
      "aria-orientation": "horizontal"
    }), {
      default: r(() => [u(a.$slots, "default")]),
      _: 3
    }, 16));
  }
}), A = z, j = /* @__PURE__ */ c({
  __name: "DropdownMenuSeparator",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: [
        String,
        Object,
        Function
      ],
      required: !1
    }
  },
  setup(e) {
    const t = e;
    return _(), (a, o) => (n(), l(s(A), g(h(t)), {
      default: r(() => [u(a.$slots, "default")]),
      _: 3
    }, 16));
  }
}), O = j;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const q = b("AlertTriangleIcon", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z",
      key: "c3ski4"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]), E = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "SheetContent",
  props: {
    side: { type: String, default: "right" },
    class: { type: null, default: void 0 },
    fermeture: { type: Boolean, default: !0 }
  },
  setup(e) {
    const t = e, a = {
      top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
      bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
      left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
      right: "inset-y-0 right-0 h-full w-full border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-lg"
    };
    return (o, d) => (n(), l(s(C), null, {
      default: r(() => [
        i(s(y), { class: "fixed inset-0 z-[270] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" }),
        i(s(v), p(o.$attrs, {
          class: s(f)("fixed z-[271] flex flex-col gap-4 bg-background shadow-lg transition ease-in-out focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500", a[e.side], t.class)
        }), {
          default: r(() => [
            u(o.$slots, "default"),
            e.fermeture ? (n(), l(s(k), {
              key: 0,
              class: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none"
            }, {
              default: r(() => [
                i(s(w), { class: "h-4 w-4" }),
                d[0] || (d[0] = x("span", { class: "sr-only" }, "Fermer", -1))
              ]),
              _: 1
            })) : S("", !0)
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
});
function F(e, t, a) {
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.preventDefault(), a.navigate(t));
}
function $(e, t) {
  location.pathname !== e && t.navigate(e + location.search, { replace: !0, skipRender: !0 });
}
const K = {
  __name: "DropdownMenuSeparator",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const t = e;
    return (a, o) => (n(), l(s(O), {
      class: D(s(f)("-mx-1 my-1 h-px bg-muted", t.class))
    }, null, 8, ["class"]));
  }
};
function T() {
  const e = () => document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", t = M(e()), a = new MutationObserver(() => {
    t.value = e();
  });
  return a.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), B(() => a.disconnect()), t;
}
export {
  q as A,
  K as _,
  E as a,
  $ as r,
  F as s,
  T as u
};
