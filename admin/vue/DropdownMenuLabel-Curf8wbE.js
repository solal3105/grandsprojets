import { d as v, b, o as n, f as u, g as l, r as i, V as M, m, j as a, B as x, W, t as A, X as V, e as q, k, Y as L, y as U, Z as Y, Q as X, $ as G, C as j, E as D, a0 as Z, a1 as z, a2 as Q, w as I, a3 as J, a4 as ee, a5 as te, a as $, a6 as ae, a7 as re, a8 as E, a9 as oe, aa as se, ab as ne, U as le, ac as ie, ad as de, H as R, I as N, ae as ue, af as pe, l as fe } from "./DropdownMenuTrigger-DyWMn9cQ.js";
const ce = {
  key: 0,
  d: "M0 0L6 6L12 0"
}, ve = {
  key: 1,
  d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
};
var ye = /* @__PURE__ */ v({
  __name: "Arrow",
  props: {
    width: {
      type: Number,
      required: !1,
      default: 10
    },
    height: {
      type: Number,
      required: !1,
      default: 5
    },
    rounded: {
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
      required: !1,
      default: "svg"
    }
  },
  setup(t) {
    const r = t;
    return b(), (e, s) => (n(), u(a(x), m(r, {
      width: t.width,
      height: t.height,
      viewBox: t.asChild ? void 0 : "0 0 12 6",
      preserveAspectRatio: t.asChild ? void 0 : "none"
    }), {
      default: l(() => [i(e.$slots, "default", {}, () => [t.rounded ? (n(), M("path", ve)) : (n(), M("path", ce))])]),
      _: 3
    }, 16, [
      "width",
      "height",
      "viewBox",
      "preserveAspectRatio"
    ]));
  }
}), ge = ye;
const _e = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right"
};
var be = /* @__PURE__ */ v({
  inheritAttrs: !1,
  __name: "PopperArrow",
  props: {
    width: {
      type: Number,
      required: !1
    },
    height: {
      type: Number,
      required: !1
    },
    rounded: {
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
      required: !1,
      default: "svg"
    }
  },
  setup(t) {
    const { forwardRef: r } = b(), e = W(), s = q(() => _e[e.placedSide.value]);
    return (o, d) => {
      var p, f, y, g;
      return n(), M("span", {
        ref: (c) => {
          a(e).onArrowChange(c ?? void 0);
        },
        style: V({
          position: "absolute",
          left: (p = a(e).arrowX) != null && p.value ? `${(f = a(e).arrowX) == null ? void 0 : f.value}px` : void 0,
          top: (y = a(e).arrowY) != null && y.value ? `${(g = a(e).arrowY) == null ? void 0 : g.value}px` : void 0,
          [s.value]: 0,
          transformOrigin: {
            top: "",
            right: "0 0",
            bottom: "center 0",
            left: "100% 0"
          }[a(e).placedSide.value],
          transform: {
            top: "translateY(100%)",
            right: "translateY(50%) rotate(90deg) translateX(-50%)",
            bottom: "rotate(180deg)",
            left: "translateY(50%) rotate(-90deg) translateX(50%)"
          }[a(e).placedSide.value],
          visibility: a(e).shouldHideArrow.value ? "hidden" : void 0
        })
      }, [A(ge, m(o.$attrs, {
        ref: a(r),
        style: { display: "block" },
        as: t.as,
        "as-child": t.asChild,
        rounded: t.rounded,
        width: t.width,
        height: t.height
      }), {
        default: l(() => [i(o.$slots, "default")]),
        _: 3
      }, 16, [
        "as",
        "as-child",
        "rounded",
        "width",
        "height"
      ])], 4);
    };
  }
}), me = be;
const [he, Ce] = /* @__PURE__ */ L("AvatarRoot");
var qe = /* @__PURE__ */ v({
  __name: "AvatarRoot",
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
      required: !1,
      default: "span"
    }
  },
  setup(t) {
    return b(), Ce({ imageLoadingStatus: k("idle") }), (r, e) => (n(), u(a(x), {
      "as-child": t.asChild,
      as: t.as
    }, {
      default: l(() => [i(r.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"]));
  }
}), ke = qe, Te = /* @__PURE__ */ v({
  __name: "AvatarFallback",
  props: {
    delayMs: {
      type: Number,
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
      required: !1,
      default: "span"
    }
  },
  setup(t) {
    const r = t, e = he();
    b();
    const s = k(r.delayMs === void 0);
    return U((o) => {
      if (r.delayMs && Y) {
        const d = window.setTimeout(() => {
          s.value = !0;
        }, r.delayMs);
        o(() => {
          window.clearTimeout(d);
        });
      }
    }), (o, d) => s.value && a(e).imageLoadingStatus.value !== "loaded" ? (n(), u(a(x), {
      key: 0,
      "as-child": t.asChild,
      as: t.as
    }, {
      default: l(() => [i(o.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"])) : X("v-if", !0);
  }
}), we = Te;
const [Be, Xe] = /* @__PURE__ */ L("MenuGroup");
var xe = /* @__PURE__ */ v({
  __name: "MenuLabel",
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
      required: !1,
      default: "div"
    }
  },
  setup(t) {
    const r = t, e = Be({ id: "" });
    return G(e, "id"), (s, o) => (n(), u(a(x), m(r, { id: a(e).id || void 0 }), {
      default: l(() => [i(s.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), Oe = xe, Pe = /* @__PURE__ */ v({
  __name: "DropdownMenuLabel",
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
  setup(t) {
    const r = t;
    return b(), (e, s) => (n(), u(a(Oe), j(D(r)), {
      default: l(() => [i(e.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Se = Pe, Ae = /* @__PURE__ */ v({
  __name: "TooltipArrow",
  props: {
    width: {
      type: Number,
      required: !1,
      default: 10
    },
    height: {
      type: Number,
      required: !1,
      default: 5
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
      required: !1,
      default: "svg"
    }
  },
  setup(t) {
    const r = t;
    return b(), (e, s) => (n(), u(a(me), j(D(r)), {
      default: l(() => [i(e.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Le = Ae;
const [H, je] = /* @__PURE__ */ L("TooltipProvider");
var De = /* @__PURE__ */ v({
  inheritAttrs: !1,
  __name: "TooltipProvider",
  props: {
    delayDuration: {
      type: Number,
      required: !1,
      default: 700
    },
    skipDelayDuration: {
      type: Number,
      required: !1,
      default: 300
    },
    disableHoverableContent: {
      type: Boolean,
      required: !1,
      default: !1
    },
    disableClosingTrigger: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    ignoreNonKeyboardFocus: {
      type: Boolean,
      required: !1,
      default: !1
    },
    content: {
      type: Object,
      required: !1
    }
  },
  setup(t) {
    const r = t, { delayDuration: e, skipDelayDuration: s, disableHoverableContent: o, disableClosingTrigger: d, ignoreNonKeyboardFocus: p, disabled: f, content: y } = Z(r);
    b();
    const g = k(!0), c = k(!1), { start: C, stop: T } = z(() => {
      g.value = !0;
    }, s, { immediate: !1 });
    return je({
      isOpenDelayed: g,
      delayDuration: e,
      onOpen() {
        T(), g.value = !1;
      },
      onClose() {
        C();
      },
      isPointerInTransitRef: c,
      disableHoverableContent: o,
      disableClosingTrigger: d,
      disabled: f,
      ignoreNonKeyboardFocus: p,
      content: y
    }), (B, O) => i(B.$slots, "default");
  }
}), Ge = De;
const Ne = "tooltip.open", [K, Fe] = /* @__PURE__ */ L("TooltipRoot");
var Me = /* @__PURE__ */ v({
  __name: "TooltipRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    delayDuration: {
      type: Number,
      required: !1,
      default: void 0
    },
    disableHoverableContent: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    disableClosingTrigger: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    ignoreNonKeyboardFocus: {
      type: Boolean,
      required: !1,
      default: void 0
    }
  },
  emits: ["update:open"],
  setup(t, { emit: r }) {
    const e = t, s = r;
    b();
    const o = H(), d = q(() => e.disableHoverableContent ?? o.disableHoverableContent.value), p = q(() => e.disableClosingTrigger ?? o.disableClosingTrigger.value), f = q(() => e.disabled ?? o.disabled.value), y = q(() => e.delayDuration ?? o.delayDuration.value), g = q(() => e.ignoreNonKeyboardFocus ?? o.ignoreNonKeyboardFocus.value), c = Q(e, "open", s, {
      defaultValue: e.defaultOpen,
      passive: e.open === void 0
    });
    I(c, (h) => {
      o.onClose && (h ? (o.onOpen(), document.dispatchEvent(new CustomEvent(Ne))) : o.onClose());
    });
    const C = k(!1), T = k(), B = q(() => c.value ? C.value ? "delayed-open" : "instant-open" : "closed"), { start: O, stop: w } = z(() => {
      C.value = !0, c.value = !0;
    }, y, { immediate: !1 });
    function P() {
      w(), C.value = !1, c.value = !0;
    }
    function S() {
      w(), c.value = !1;
    }
    function _() {
      O();
    }
    return J(w), Fe(ee({
      contentId: "",
      open: c,
      stateAttribute: B,
      trigger: T,
      onTriggerChange(h) {
        T.value = h;
      },
      onTriggerEnter() {
        o.isOpenDelayed.value ? _() : P();
      },
      onTriggerLeave() {
        d.value ? S() : w();
      },
      onOpen: P,
      onClose: S,
      disableHoverableContent: d,
      disableClosingTrigger: p,
      disabled: f,
      ignoreNonKeyboardFocus: g
    }, ["contentId"])), (h, F) => (n(), u(a(te), { scope: "tooltip" }, {
      default: l(() => [i(h.$slots, "default", { open: a(c) })]),
      _: 3
    }));
  }
}), $e = Me;
const Re = E({
  loader: () => import("./TooltipContentImpl-bw-nePfa.js").then((t) => t.default),
  suspensible: !1
}), ze = E({
  loader: () => import("./TooltipContentHoverable-DBO1-nlk.js").then((t) => t.default),
  suspensible: !1
});
var Ie = /* @__PURE__ */ v({
  __name: "TooltipContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    ariaLabel: {
      type: String,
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
    },
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
      required: !1
    },
    fallbackAxisSideDirection: {
      type: String,
      required: !1
    },
    align: {
      type: null,
      required: !1
    },
    alignOffset: {
      type: Number,
      required: !1
    },
    avoidCollisions: {
      type: Boolean,
      required: !1
    },
    collisionBoundary: {
      type: null,
      required: !1
    },
    collisionPadding: {
      type: [Number, Object],
      required: !1
    },
    arrowPadding: {
      type: Number,
      required: !1
    },
    sticky: {
      type: String,
      required: !1
    },
    hideWhenDetached: {
      type: Boolean,
      required: !1
    },
    positionStrategy: {
      type: String,
      required: !1
    },
    updatePositionStrategy: {
      type: String,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside"],
  setup(t, { emit: r }) {
    const e = t, s = r, o = K(), d = $(e, s), { forwardRef: p } = b();
    return (f, y) => (n(), u(a(re), { present: t.forceMount || a(o).open.value }, {
      default: l(() => [(n(), u(ae(a(o).disableHoverableContent.value ? a(Re) : a(ze)), m({ ref: a(p) }, a(d)), {
        default: l(() => [i(f.$slots, "default")]),
        _: 3
      }, 16))]),
      _: 3
    }, 8, ["present"]));
  }
}), Ee = Ie, He = /* @__PURE__ */ v({
  __name: "TooltipPortal",
  props: {
    to: {
      type: null,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    defer: {
      type: Boolean,
      required: !1
    },
    forceMount: {
      type: Boolean,
      required: !1
    }
  },
  setup(t) {
    const r = t;
    return (e, s) => (n(), u(a(oe), j(D(r)), {
      default: l(() => [i(e.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ke = He, We = /* @__PURE__ */ v({
  __name: "TooltipTrigger",
  props: {
    reference: {
      type: null,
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
      required: !1,
      default: "button"
    }
  },
  setup(t) {
    const r = t, e = K(), s = H();
    e.contentId || (e.contentId = se(void 0, "reka-tooltip-content"));
    const o = ne(e), { forwardRef: d, currentElement: p } = b(), f = k(!1), y = k(!1), g = q(() => e.disabled.value ? {} : {
      click: S,
      focus: w,
      pointermove: B,
      pointerleave: O,
      pointerdown: T,
      blur: P
    });
    I(p, (_) => {
      e.onTriggerChange(_);
    }, { immediate: !0 });
    let c;
    function C() {
      c = setTimeout(() => {
        f.value = !1;
      }, 1);
    }
    le(() => {
      document.removeEventListener("pointerup", C), clearTimeout(c);
    });
    function T() {
      e.open.value && !e.disableClosingTrigger.value && e.onClose(), f.value = !0, document.addEventListener("pointerup", C, { once: !0 });
    }
    function B(_) {
      _.pointerType !== "touch" && !y.value && !s.isPointerInTransitRef.value && (e.onTriggerEnter(), y.value = !0);
    }
    function O() {
      e.onTriggerLeave(), y.value = !1;
    }
    function w(_) {
      var h, F;
      f.value || e.ignoreNonKeyboardFocus.value && !((F = (h = _.target).matches) != null && F.call(h, ":focus-visible")) || e.onOpen();
    }
    function P() {
      e.onClose();
    }
    function S() {
      e.disableClosingTrigger.value || e.onClose();
    }
    return (_, h) => (n(), u(a(de), {
      scope: "tooltip",
      "as-child": "",
      reference: t.reference ?? a(p)
    }, {
      default: l(() => [A(a(x), m({
        ref: a(d),
        "aria-describedby": a(e).open.value ? a(o) : void 0,
        "data-state": a(e).stateAttribute.value,
        as: t.as,
        "as-child": r.asChild,
        type: _.$attrs.type ?? (!r.asChild && t.as === "button" ? "button" : void 0),
        "data-grace-area-trigger": ""
      }, ie(g.value)), {
        default: l(() => [i(_.$slots, "default")]),
        _: 3
      }, 16, [
        "aria-describedby",
        "data-state",
        "as",
        "as-child",
        "type"
      ])]),
      _: 3
    }, 8, ["reference"]));
  }
}), Ve = We;
const Ze = [
  ["path", { d: "M18.4995 20.5C18.2663 17.5685 15.8417 15.2477 12.808 15.0521L11.9995 15C11.7107 15.0076 11.4416 15.0178 11.1877 15.0298C8.18075 15.1723 5.7304 17.5974 5.49951 20.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15.2495 9.25C15.2495 11.0449 13.7944 12.5 11.9995 12.5C10.2046 12.5 8.74952 11.0449 8.74952 9.25C8.74952 7.45507 10.2046 6 11.9995 6C13.7944 6 15.2495 7.45507 15.2495 9.25Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M5.50249 8.5C5.17908 7.99485 4.99158 7.39432 4.99158 6.75C4.99158 4.95507 6.44665 3.5 8.24157 3.5C8.68752 3.5 9.1125 3.58982 9.49939 3.75235", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M18.4963 8.5C18.8197 7.99485 19.0072 7.39432 19.0072 6.75C19.0072 4.95507 17.5521 3.5 15.7572 3.5C15.3113 3.5 14.8863 3.58982 14.4994 3.75235", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }],
  ["path", { d: "M22.0007 17.9996C21.8208 15.7374 19.9995 13.5 17.9995 13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "4" }],
  ["path", { d: "M1.99927 17.9996C2.17923 15.7374 4.00049 13.5 6.00049 13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "5" }]
], Qe = {
  __name: "Tooltip",
  props: {
    defaultOpen: { type: Boolean, required: !1 },
    open: { type: Boolean, required: !1 },
    delayDuration: { type: Number, required: !1 },
    disableHoverableContent: { type: Boolean, required: !1 },
    disableClosingTrigger: { type: Boolean, required: !1 },
    disabled: { type: Boolean, required: !1 },
    ignoreNonKeyboardFocus: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(t, { emit: r }) {
    const o = $(t, r);
    return (d, p) => (n(), u(a($e), m({ "data-slot": "tooltip" }, a(o)), {
      default: l((f) => [
        i(d.$slots, "default", j(D(f)))
      ]),
      _: 3
    }, 16));
  }
}, Je = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "TooltipContent",
  props: {
    forceMount: { type: Boolean, required: !1 },
    ariaLabel: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    side: { type: null, required: !1 },
    sideOffset: { type: Number, required: !1, default: 0 },
    fallbackAxisSideDirection: { type: String, required: !1 },
    align: { type: null, required: !1 },
    alignOffset: { type: Number, required: !1 },
    avoidCollisions: { type: Boolean, required: !1 },
    collisionBoundary: { type: null, required: !1 },
    collisionPadding: { type: [Number, Object], required: !1 },
    arrowPadding: { type: Number, required: !1 },
    sticky: { type: String, required: !1 },
    hideWhenDetached: { type: Boolean, required: !1 },
    positionStrategy: { type: String, required: !1 },
    updatePositionStrategy: { type: String, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside"],
  setup(t, { emit: r }) {
    const e = t, s = r, o = R(e, "class"), d = $(o, s);
    return (p, f) => (n(), u(a(Ke), null, {
      default: l(() => [
        A(a(Ee), m({ "data-slot": "tooltip-content" }, { ...a(d), ...p.$attrs }, {
          class: a(N)(
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-lg bg-foreground text-background z-50 w-fit max-w-xs origin-(--reka-tooltip-content-transform-origin)",
            e.class
          )
        }), {
          default: l(() => [
            i(p.$slots, "default"),
            A(a(Le), { class: "size-2.5 rotate-45 rounded-xs data-[side=left]:translate-x-[-1.5px] data-[side=right]:translate-x-[1.5px] bg-foreground fill-foreground z-50 translate-y-[calc(-50%_-_2px)]" })
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), et = {
  __name: "TooltipTrigger",
  props: {
    reference: { type: null, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 }
  },
  setup(t) {
    const r = t;
    return (e, s) => (n(), u(a(Ve), m({ "data-slot": "tooltip-trigger" }, r), {
      default: l(() => [
        i(e.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
}, tt = {
  __name: "Avatar",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    size: { type: null, required: !1 }
  },
  setup(t) {
    const r = t;
    return (e, s) => (n(), u(a(ke), {
      "data-slot": "avatar",
      "data-size": t.size ?? "default",
      class: ue(a(N)(a(Ue)({ size: t.size }), r.class))
    }, {
      default: l(() => [
        i(e.$slots, "default")
      ]),
      _: 3
    }, 8, ["data-size", "class"]));
  }
}, at = {
  __name: "AvatarFallback",
  props: {
    delayMs: { type: Number, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, e = R(r, "class");
    return (s, o) => (n(), u(a(we), m({ "data-slot": "avatar-fallback" }, a(e), {
      class: a(N)(
        "bg-muted text-muted-foreground rounded-full flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs",
        r.class
      )
    }), {
      default: l(() => [
        i(s.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Ue = pe(
  "size-8 rounded-full after:rounded-full data-[size=lg]:size-10 data-[size=sm]:size-6 group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
  {
    variants: { size: { sm: "", default: "", lg: "" } },
    defaultVariants: { size: "default" }
  }
), rt = {
  __name: "DropdownMenuLabel",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    inset: { type: Boolean, required: !1 }
  },
  setup(t) {
    const r = t, e = R(r, "class", "inset"), s = fe(e);
    return (o, d) => (n(), u(a(Se), m({
      "data-slot": "dropdown-menu-label",
      "data-inset": t.inset ? "" : void 0
    }, a(s), {
      class: a(N)(
        "text-muted-foreground px-3 py-2.5 text-xs data-inset:pl-9.5",
        r.class
      )
    }), {
      default: l(() => [
        i(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["data-inset", "class"]));
  }
};
export {
  Ge as T,
  Ze as U,
  at as _,
  H as a,
  tt as b,
  et as c,
  Je as d,
  Qe as e,
  rt as f,
  Ne as g,
  K as i
};
