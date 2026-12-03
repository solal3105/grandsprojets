import { d as P, u as B, w as u, a as C, b as S, c as b, e as w, h as d, o as O, f as h, g as k, r as F, m as E, i as _, j as i, k as D } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { i as x } from "./cadre-Dt5mtroH.js";
import { P as A } from "./PopoverContentImpl-DnioU38X.js";
var L = /* @__PURE__ */ P({
  __name: "PopoverContentModal",
  props: {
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
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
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
  setup(p, { emit: f }) {
    const o = p, c = f, a = x(), l = D(!1), y = B(o.present);
    u(() => o.present, (s) => {
      y.value = s;
    });
    const v = C(o, c), { forwardRef: g, currentElement: n } = S();
    return b(w(() => a.open.value && o.present ? n.value : void 0)), u(() => o.present, (s, e) => {
      var t;
      !s && e && (!l.value && !d(n.value ?? null) && ((t = a.triggerElement.value) == null || t.focus()), l.value = !1);
    }), (s, e) => (O(), h(A, E(i(v), {
      ref: i(g),
      "trap-focus": i(a).open.value,
      "disable-outside-pointer-events": "",
      onCloseAutoFocus: e[0] || (e[0] = (t) => {
        var r;
        t.defaultPrevented || (t.preventDefault(), !l.value && !i(d)(t.target) && ((r = i(a).triggerElement.value) == null || r.focus()));
      }),
      onPointerDownOutside: e[1] || (e[1] = (t) => {
        const r = t.detail.originalEvent, m = r.button === 0 && r.ctrlKey === !0, q = r.button === 2 || m;
        l.value = q;
      }),
      onFocusOutside: e[2] || (e[2] = _(() => {
      }, ["prevent"]))
    }), {
      default: k(() => [F(s.$slots, "default")]),
      _: 3
    }, 16, ["trap-focus"]));
  }
}), N = L;
export {
  N as default
};
