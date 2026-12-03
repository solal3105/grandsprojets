import { d as h, b as q, bT as P, q as _, aG as S, A as m, o as D, f as j, g as p, t as C, j as l, P as T, m as x, r as E, bn as A, as as B, aw as L, i as N, D as I, e as f, k as M, bU as $ } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { i as F, a as K, g as V } from "./DropdownMenuLabel-Curf8wbE.js";
function c(t) {
  if (t === null || typeof t != "object")
    return !1;
  const i = Object.getPrototypeOf(t);
  return i !== null && i !== Object.prototype && Object.getPrototypeOf(i) !== null || Symbol.iterator in t ? !1 : Symbol.toStringTag in t ? Object.prototype.toString.call(t) === "[object Module]" : !0;
}
function y(t, i, a = ".", s) {
  if (!c(i))
    return y(t, {}, a, s);
  const e = { ...i };
  for (const o of Object.keys(t)) {
    if (o === "__proto__" || o === "constructor")
      continue;
    const n = t[o];
    n != null && (s && s(e, o, n, a) || (Array.isArray(n) && Array.isArray(e[o]) ? e[o] = [...n, ...e[o]] : c(n) && c(e[o]) ? e[o] = y(
      n,
      e[o],
      (a ? `${a}.` : "") + o.toString(),
      s
    ) : e[o] = n));
  }
  return e;
}
function R(t) {
  return (...i) => (
    // eslint-disable-next-line unicorn/no-array-reduce
    i.reduce((a, s) => y(a, s, "", t), {})
  );
}
const W = R();
var G = /* @__PURE__ */ h({
  __name: "TooltipContentImpl",
  props: {
    ariaLabel: {
      type: String,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1,
      default: void 0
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
      required: !1,
      default: void 0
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
      required: !1,
      default: void 0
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
  setup(t, { emit: i }) {
    const a = t, s = i, e = F(), o = K(), { forwardRef: n, currentElement: k } = q(), w = f(() => {
      var u;
      return a.ariaLabel || ((u = k.value) == null ? void 0 : u.textContent);
    }), g = M(), b = f(() => $(g.value));
    P(e, b), _(e, b);
    const O = f(() => {
      const { ariaLabel: u, ...r } = a;
      return W(r, o.content.value ?? {}, {
        side: "top",
        sideOffset: 0,
        align: "center",
        avoidCollisions: !0,
        collisionBoundary: [],
        collisionPadding: 0,
        arrowPadding: 0,
        sticky: "partial",
        hideWhenDetached: !1
      });
    });
    return S(() => {
      m(window, "scroll", (u) => {
        const r = u.target;
        r != null && r.contains(e.trigger.value) && e.onClose();
      }, { capture: !0 }), m(document, V, e.onClose);
    }), (u, r) => (D(), j(l(I), {
      "as-child": "",
      "disable-outside-pointer-events": !1,
      onEscapeKeyDown: r[0] || (r[0] = (d) => s("escapeKeyDown", d)),
      onPointerDownOutside: r[1] || (r[1] = (d) => {
        var v;
        l(e).disableClosingTrigger.value && ((v = l(e).trigger.value) != null && v.contains(d.target)) && d.preventDefault(), s("pointerDownOutside", d);
      }),
      onFocusOutside: r[2] || (r[2] = N(() => {
      }, ["prevent"])),
      onDismiss: r[3] || (r[3] = (d) => l(e).onClose())
    }, {
      default: p(() => [C(l(T), x({
        ref: l(n),
        scope: "tooltip",
        "data-state": l(e).stateAttribute.value
      }, {
        ...u.$attrs,
        ...O.value
      }, { style: {
        "--reka-tooltip-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-tooltip-content-available-width": "var(--reka-popper-available-width)",
        "--reka-tooltip-content-available-height": "var(--reka-popper-available-height)",
        "--reka-tooltip-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-tooltip-trigger-height": "var(--reka-popper-anchor-height)"
      } }), {
        default: p(() => [E(u.$slots, "default"), C(l(A), {
          id: l(e).contentId,
          ref_key: "description",
          ref: g,
          role: "tooltip"
        }, {
          default: p(() => [B(L(w.value), 1)]),
          _: 1
        }, 8, ["id"])]),
        _: 3
      }, 16, ["data-state"])]),
      _: 3
    }));
  }
}), z = G;
export {
  z as default
};
