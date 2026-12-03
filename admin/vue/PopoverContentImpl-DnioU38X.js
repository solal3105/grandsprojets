import { d as v, l as c, n as g, b as m, p as q, q as b, s as O, o as F, f as w, g as i, t as p, j as r, D as P, P as k, m as B, r as C, F as S } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { i as h } from "./cadre-Dt5mtroH.js";
var D = /* @__PURE__ */ v({
  __name: "PopoverContentImpl",
  props: {
    trapFocus: {
      type: Boolean,
      required: !1
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    },
    memoDependencies: {
      type: Array,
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
    sideFlip: {
      type: Boolean,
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
    alignFlip: {
      type: Boolean,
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
    hideShiftedArrow: {
      type: Boolean,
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
    },
    disableUpdateOnLayoutShift: {
      type: Boolean,
      required: !1
    },
    prioritizePosition: {
      type: Boolean,
      required: !1
    },
    reference: {
      type: null,
      required: !1
    },
    dir: {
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
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1
    }
  },
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(a, { emit: d }) {
    const n = a, s = d, u = c(g(n, "trapFocus", "disableOutsidePointerEvents", "present")), { forwardRef: f, currentElement: l } = m(), o = h();
    return q(o, l), b(o, l), O(() => n.present), (y, e) => (F(), w(r(S), {
      "as-child": "",
      loop: "",
      trapped: a.trapFocus,
      present: a.present,
      onMountAutoFocus: e[5] || (e[5] = (t) => s("openAutoFocus", t)),
      onUnmountAutoFocus: e[6] || (e[6] = (t) => s("closeAutoFocus", t))
    }, {
      default: i(() => [p(r(P), {
        "as-child": "",
        present: r(o).open.value && a.present,
        "disable-outside-pointer-events": a.disableOutsidePointerEvents,
        onPointerDownOutside: e[0] || (e[0] = (t) => s("pointerDownOutside", t)),
        onInteractOutside: e[1] || (e[1] = (t) => s("interactOutside", t)),
        onEscapeKeyDown: e[2] || (e[2] = (t) => s("escapeKeyDown", t)),
        onFocusOutside: e[3] || (e[3] = (t) => s("focusOutside", t)),
        onDismiss: e[4] || (e[4] = (t) => r(o).onOpenChange(!1))
      }, {
        default: i(() => [p(r(k), B(r(u), {
          id: r(o).contentId,
          ref: r(f),
          scope: "popover",
          present: a.present,
          "data-state": r(o).open.value ? "open" : "closed",
          "aria-labelledby": r(o).triggerId,
          style: {
            "--reka-popover-content-transform-origin": "var(--reka-popper-transform-origin)",
            "--reka-popover-content-available-width": "var(--reka-popper-available-width)",
            "--reka-popover-content-available-height": "var(--reka-popper-available-height)",
            "--reka-popover-trigger-width": "var(--reka-popper-anchor-width)",
            "--reka-popover-trigger-height": "var(--reka-popper-anchor-height)"
          },
          role: "dialog"
        }), {
          default: i(() => [C(y.$slots, "default")]),
          _: 3
        }, 16, [
          "id",
          "present",
          "data-state",
          "aria-labelledby"
        ])]),
        _: 3
      }, 8, ["present", "disable-outside-pointer-events"])]),
      _: 3
    }, 8, ["trapped", "present"]));
  }
}), x = D;
export {
  x as P
};
