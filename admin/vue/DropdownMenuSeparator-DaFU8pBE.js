import { d as k, o as n, f as i, g as s, r as l, m as u, j as a, B as b, b as S, C as g, E as C, e as y, a as v, G as q, H as p, I as f, J as B, t as m, K as O, L, _ as M, M as w, N as j, O as x, Q as F, R as $, S as D, T as A, k as P, U as W } from "./DropdownMenuTrigger-DyWMn9cQ.js";
var z = /* @__PURE__ */ k({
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
    return (r, o) => (n(), i(a(b), u(t, {
      role: "separator",
      "aria-orientation": "horizontal"
    }), {
      default: s(() => [l(r.$slots, "default")]),
      _: 3
    }, 16));
  }
}), I = z, V = /* @__PURE__ */ k({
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
    return S(), (r, o) => (n(), i(a(I), g(C(t)), {
      default: s(() => [l(r.$slots, "default")]),
      _: 3
    }, 16));
  }
}), E = V, H = /* @__PURE__ */ k({
  __name: "BaseSeparator",
  props: {
    orientation: {
      type: String,
      required: !1,
      default: "horizontal"
    },
    decorative: {
      type: Boolean,
      required: !1
    },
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
    const t = e, r = ["horizontal", "vertical"];
    function o(c) {
      return r.includes(c);
    }
    const d = y(() => o(t.orientation) ? t.orientation : "horizontal"), h = y(() => d.value === "vertical" ? t.orientation : void 0), _ = y(() => t.decorative ? { role: "none" } : {
      "aria-orientation": h.value,
      role: "separator"
    });
    return (c, U) => (n(), i(a(b), u({
      as: e.as,
      "as-child": e.asChild,
      "data-orientation": d.value
    }, _.value), {
      default: s(() => [l(c.$slots, "default")]),
      _: 3
    }, 16, [
      "as",
      "as-child",
      "data-orientation"
    ]));
  }
}), K = H, N = /* @__PURE__ */ k({
  __name: "Separator",
  props: {
    orientation: {
      type: String,
      required: !1,
      default: "horizontal"
    },
    decorative: {
      type: Boolean,
      required: !1
    },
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
    return (r, o) => (n(), i(K, g(C(t)), {
      default: s(() => [l(r.$slots, "default")]),
      _: 3
    }, 16));
  }
}), R = N;
const G = {
  __name: "Sheet",
  props: {
    open: { type: Boolean, required: !1 },
    defaultOpen: { type: Boolean, required: !1 },
    modal: { type: Boolean, required: !1 },
    unmountOnHide: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const d = v(e, t);
    return (h, _) => (n(), i(a(q), u({ "data-slot": "sheet" }, a(d)), {
      default: s((c) => [
        l(h.$slots, "default", g(C(c)))
      ]),
      _: 3
    }, 16));
  }
}, J = [
  ["path", { d: "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M12 9V13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Q = [
  ["path", { d: "M9 6.65032C9 6.65032 15.9383 6.10759 16.9154 7.08463C17.8924 8.06167 17.3496 15 17.3496 15M16.5 7.5L6.5 17.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], X = [
  ["path", { d: "M13.6656 6.49446H16C18.8284 6.49446 20.2426 6.49446 21.1213 7.37314C22 8.25182 22 9.66603 22 12.4945V14.5C22 17.3284 22 18.7426 21.1213 19.6213C20.2426 20.5 18.8284 20.5 16 20.5H8C5.17157 20.5 3.75736 20.5 2.87868 19.6213C2 18.7426 2 17.3284 2 14.5V8.99183C2 6.65409 2 5.48521 2.61604 4.67881C2.7778 4.46706 2.96706 4.2778 3.17881 4.11604C3.98521 3.5 5.15409 3.5 7.49183 3.5C8.16633 3.5 8.50358 3.5 8.81392 3.60442C8.8976 3.63257 8.97932 3.66623 9.05854 3.70518C9.35239 3.84965 9.59179 4.08719 10.0706 4.56227L10.8483 5.33389C11.4254 5.9066 11.714 6.19295 12.08 6.3437C12.446 6.49446 12.8525 6.49446 13.6656 6.49446Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Y = [
  ["path", { d: "M12 3V6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M12 18V21", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M21 12L18 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M6 12L3 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "3" }],
  ["path", { d: "M18.3635 5.63672L16.2422 7.75804", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "4" }],
  ["path", { d: "M7.75804 16.2422L5.63672 18.3635", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "5" }],
  ["path", { d: "M18.3635 18.3635L16.2422 16.2422", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "6" }],
  ["path", { d: "M7.75804 7.75804L5.63672 5.63672", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "7" }]
], T = {
  __name: "SheetOverlay",
  props: {
    forceMount: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, r = p(t, "class");
    return (o, d) => (n(), i(a(B), u({
      "data-slot": "sheet-overlay",
      class: a(f)(
        "bg-black/30 supports-backdrop-filter:backdrop-blur-sm fixed inset-0 z-50 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        t.class
      )
    }, a(r)), {
      default: s(() => [
        l(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, ee = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "SheetContent",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    side: { type: String, required: !1, default: "right" },
    showCloseButton: { type: Boolean, required: !1, default: !0 },
    forceMount: { type: Boolean, required: !1 },
    disableOutsidePointerEvents: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 }
  },
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const r = e, o = t, d = p(r, "class", "side", "showCloseButton"), h = v(d, o);
    return (_, c) => (n(), i(a($), null, {
      default: s(() => [
        m(T),
        m(a(O), u({
          "data-slot": "sheet-content",
          "data-side": e.side,
          class: a(f)(
            "bg-popover text-popover-foreground fixed z-50 flex flex-col bg-clip-padding text-sm shadow-xl transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10",
            r.class
          )
        }, { ..._.$attrs, ...a(h) }), {
          default: s(() => [
            l(_.$slots, "default"),
            e.showCloseButton ? (n(), i(a(L), {
              key: 0,
              "data-slot": "sheet-close",
              "as-child": ""
            }, {
              default: s(() => [
                m(a(M), {
                  variant: "ghost",
                  class: "absolute top-4 right-4 bg-secondary",
                  size: "icon-sm"
                }, {
                  default: s(() => [
                    m(a(w), {
                      icon: a(j),
                      "stroke-width": 2
                    }, null, 8, ["icon"]),
                    c[0] || (c[0] = x("span", { class: "sr-only" }, "Fermer", -1))
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : F("", !0)
          ]),
          _: 3
        }, 16, ["data-side", "class"])
      ]),
      _: 3
    }));
  }
}), te = {
  __name: "SheetDescription",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, r = p(t, "class");
    return (o, d) => (n(), i(a(D), u({
      "data-slot": "sheet-description",
      class: a(f)("text-muted-foreground text-sm", t.class)
    }, a(r)), {
      default: s(() => [
        l(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, ae = {
  __name: "SheetTitle",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, r = p(t, "class");
    return (o, d) => (n(), i(a(A), u({
      "data-slot": "sheet-title",
      class: a(f)("text-foreground text-base font-medium font-heading", t.class)
    }, a(r)), {
      default: s(() => [
        l(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, re = {
  __name: "Separator",
  props: {
    orientation: { type: String, required: !1, default: "horizontal" },
    decorative: { type: Boolean, required: !1, default: !0 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, r = p(t, "class");
    return (o, d) => (n(), i(a(R), u({ "data-slot": "separator" }, a(r), {
      class: a(f)(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        t.class
      )
    }), null, 16, ["class"]));
  }
};
function oe() {
  const e = () => document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", t = P(e()), r = new MutationObserver(() => {
    t.value = e();
  });
  return r.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), W(() => r.disconnect()), t;
}
function se(e, t, r) {
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.preventDefault(), r.navigate(t));
}
function ne(e, t) {
  location.pathname !== e && t.navigate(e + location.search, { replace: !0, skipRender: !0 });
}
const ie = {
  __name: "DropdownMenuSeparator",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, r = p(t, "class");
    return (o, d) => (n(), i(a(E), u({ "data-slot": "dropdown-menu-separator" }, a(r), {
      class: a(f)("bg-border/50 -mx-1.5 my-1.5 h-px", t.class)
    }), null, 16, ["class"]));
  }
};
export {
  J as A,
  X as F,
  Y as L,
  ee as _,
  ae as a,
  te as b,
  G as c,
  ie as d,
  Q as e,
  re as f,
  ne as r,
  se as s,
  oe as u
};
