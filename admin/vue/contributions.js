import { bf as tr, bg as ar, k as B, e as M, Y as Se, d as ne, b as ue, aJ as rr, aa as ha, a2 as lt, w as ie, b8 as Wt, aG as ge, U as je, al as Ut, o as u, V as _, f as $, g as c, r as G, j as e, m as re, aq as lr, i as Ie, bh as vt, a6 as Kt, B as ce, ah as ba, Q as X, ai as te, ar as Et, aj as Zt, t as i, a7 as ka, a0 as it, X as Ae, ak as nr, aR as Ee, bi as Xr, aY as Ca, bj as Qr, bk as el, as as j, ap as De, C as Re, E as Fe, aw as N, y as Lt, bl as tl, a4 as al, bm as xt, ax as fe, a5 as rl, O as k, bn as ll, l as Je, P as nl, s as ol, u as il, c as sl, p as ul, q as dl, aS as or, n as cl, F as pl, h as fl, D as vl, bo as ml, bp as Oa, bq as gl, br as yl, a as st, bs as hl, ao as bl, ag as Ta, aU as ir, $ as kl, a9 as Cl, ab as xl, ad as _l, b6 as wl, b0 as Gt, bt as sr, ae as oe, I as se, bu as Sl, bv as ql, bw as $l, H as Ce, at as Le, ay as Pe, au as he, aH as Da, _ as le, av as Q, aB as xa, aC as _a, aD as Te, aF as wa, b9 as _t, af as jl, bx as Ll, aA as Pl, M as Ne, by as ur, bz as Vl, N as ca, aE as we, bA as Ml, bB as Sa, bC as Bl, aI as Il } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { n as Ue, o as Ze, u as dr, p as Al, q as El, r as zl, s as cr, k as pr, j as Pt, _ as Me, a as Be, b as Dt, e as rt, c as zt, d as Ot, l as ye, m as fr, f as Ke, g as qa, A as vr, M as $a, i as ja, h as aa } from "./dates-Dj1RCaKb.js";
import { f as Ol, _ as Tl, a as Dl, b as Rl, c as Fl, d as mr, L as Nl, A as wt, u as La, s as nt, r as Hl, F as gr, e as Ra } from "./DropdownMenuSeparator-DaFU8pBE.js";
function Ge(t, r = Number.NEGATIVE_INFINITY, a = Number.POSITIVE_INFINITY) {
  return Math.min(a, Math.max(r, t));
}
function Fa(t) {
  var n;
  const [r, a = "0"] = String(t).split("e"), l = ((n = r.split(".")[1]) == null ? void 0 : n.length) ?? 0;
  return Math.max(0, l - Number(a));
}
function Vt() {
  var t;
  return ((t = ar(null)) == null ? void 0 : t.translate) ?? tr;
}
function Wl(t) {
  const r = ar({ nonce: B() });
  return M(() => {
    var a;
    return (t == null ? void 0 : t.value) || ((a = r.nonce) == null ? void 0 : a.value);
  });
}
const [Ul, mc] = /* @__PURE__ */ Se("CheckboxGroupRoot"), [Pa, gc] = /* @__PURE__ */ Se("FieldRoot");
function Va(t) {
  return t === "indeterminate";
}
function yr(t) {
  return Va(t) ? "indeterminate" : t ? "checked" : "unchecked";
}
function hr(t, r) {
  let a = 0;
  for (const l of t) Ue(r, l) && a++;
  return a === 0 ? !1 : a === t.length ? !0 : "indeterminate";
}
function Kl(t, r, a, l) {
  const n = t.filter((s) => !a(s)), o = r.filter((s) => !Ue(n, s));
  if (hr(t, r) !== !0) {
    const s = [...r];
    for (const g of n) {
      if (!Ze(l) && s.length >= l) break;
      Ue(s, g) || s.push(g);
    }
    if (s.length !== r.length) return s;
  }
  return o;
}
const [Zl, Gl] = /* @__PURE__ */ Se("CheckboxRoot");
let Yl = 0;
var Jl = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "CheckboxRoot",
  props: {
    defaultValue: {
      type: null,
      required: !1
    },
    modelValue: {
      type: null,
      required: !1,
      default: void 0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    parent: {
      type: Boolean,
      required: !1
    },
    value: {
      type: null,
      required: !1,
      default: "on"
    },
    id: {
      type: String,
      required: !1
    },
    trueValue: {
      type: null,
      required: !1,
      default: () => !0
    },
    falseValue: {
      type: null,
      required: !1,
      default: () => !1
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
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: r }) {
    const a = t, l = r, { forwardRef: n, currentElement: o } = ue(), s = Ul(null), g = M(() => !!(s && a.parent)), d = () => !!(s != null && s.allValues.value && !a.parent), f = rr(d() ? ha(void 0, "reka-checkbox") : void 0), p = Pa(null), v = lt(a, "modelValue", l, {
      defaultValue: a.defaultValue ?? a.falseValue,
      passive: a.modelValue === void 0
    }), y = M(() => {
      const b = s == null ? void 0 : s.max.value;
      if (Ze(b) || g.value) return !1;
      const P = s.modelValue.value ?? [];
      return !Ue(P, a.value) && P.length >= b;
    }), h = M(() => !!(s != null && s.disabled.value || a.disabled || p != null && p.disabled.value)), x = M(() => h.value || y.value), z = { value: !!p && !s }, D = M(() => a.id ?? (z.value ? p == null ? void 0 : p.fieldId.value : f.value)), E = M(() => a.name ?? (p == null ? void 0 : p.name.value)), L = M(() => p ? a.required || p.required.value : a.required), m = M(() => Et(v.value, a.trueValue)), C = M(() => Ze(s == null ? void 0 : s.modelValue.value) ? v.value === "indeterminate" ? "indeterminate" : m.value : g.value ? hr(s.allValues.value ?? [], s.modelValue.value) : Ue(s.modelValue.value, a.value));
    function O(b) {
      if (x.value) return;
      const P = typeof b == "boolean" ? b : void 0;
      if (P !== void 0 && C.value === P) return;
      const F = P ?? C.value !== !0;
      if (Ze(s == null ? void 0 : s.modelValue.value))
        v.value === "indeterminate" ? v.value = P === !1 ? a.falseValue : a.trueValue : v.value = m.value ? a.falseValue : a.trueValue;
      else {
        let I = [...s.modelValue.value || []];
        if (g.value) {
          const U = H().filter((ve) => ve.disabled()), ae = (ve) => U.some((He) => Et(He.value(), ve)), pe = s.allValues.value ?? [], be = Kl(pe, I, ae, s.max.value);
          if (P === !0 && be.length <= I.length) return;
          I = P === !1 && C.value !== !0 ? I.filter((ve) => ae(ve) || !Ue(pe, ve)) : be;
        } else if (Ue(I, a.value)) {
          const U = I.findIndex((ae) => Et(ae, a.value));
          I.splice(U, 1);
        } else I.push(a.value);
        s.modelValue.value = I;
      }
      z.value && (p == null || p.handleControlInput({ value: F }));
    }
    z.value && ie(C, (b) => {
      p == null || p.reportControlState({ filled: b === !0 });
    });
    const K = Zt(o), Y = dr(), R = Wt(), Z = M(() => {
      var b;
      if (!R["aria-label"])
        return D.value && o.value ? (b = document.querySelector(`[for="${D.value}"]`)) == null ? void 0 : b.innerText : void 0;
    });
    function J() {
      const b = (P, F) => [P, F].filter(Boolean).join(" ") || void 0;
      return {
        "aria-labelledby": b(R["aria-labelledby"], z.value ? p == null ? void 0 : p.labelId.value : void 0),
        "aria-describedby": b(R["aria-describedby"], p == null ? void 0 : p.describedBy.value),
        "aria-invalid": R["aria-invalid"] ?? ((p == null ? void 0 : p.invalid.value) || void 0)
      };
    }
    function T() {
      p == null || p.handleControlFocus();
    }
    function V() {
      z.value ? p == null || p.handleControlBlur() : p == null || p.reportControlState({
        focused: !1,
        touched: !0
      });
    }
    let w;
    ge(() => {
      z.value && (w = p == null ? void 0 : p.registerControl({
        id: () => D.value,
        element: () => o.value,
        getValue: () => C.value,
        required: () => a.required,
        isFilled: (b) => b === !0
      }));
    }), je(() => w == null ? void 0 : w());
    function H() {
      const b = s.allValues.value ?? [];
      return [...s.items].filter((P) => Ue(b, P.value()));
    }
    const q = M(() => g.value && H().map((b) => b.id()).filter(Boolean).join(" ") || void 0);
    if (s) {
      const b = s.items, P = {
        value: () => a.value,
        disabled: () => h.value,
        id: () => D.value
      };
      let F = f.value;
      ge(() => {
        d() && b.add(P);
      }), ie(d, (I) => {
        I ? (F ?? (F = `reka-checkbox-late-${++Yl}`), f.value = F, b.add(P)) : (f.value = void 0, b.delete(P));
      }), je(() => b.delete(P));
    }
    const S = Gl({
      disabled: h,
      state: C
    });
    return Ut("checkbox", S, a, o, O), (b, P) => {
      var F, I, U;
      return u(), _(te, null, [(u(), $(Kt((F = e(s)) != null && F.rovingFocus.value ? e(s).RovingFocusItem : e(ce)), re({
        ...(I = e(p)) == null ? void 0 : I.dataAttributes.value,
        "aria-controls": q.value,
        ...b.$attrs,
        ...e(Y),
        ...J()
      }, {
        id: D.value,
        ref: e(n),
        role: "checkbox",
        "as-child": t.asChild,
        as: t.as,
        type: t.as === "button" ? "button" : void 0,
        "aria-checked": e(Va)(C.value) ? "mixed" : C.value,
        "aria-required": L.value,
        "aria-label": b.$attrs["aria-label"] || Z.value,
        "data-state": e(yr)(C.value),
        "aria-disabled": x.value ? "true" : void 0,
        "data-disabled": h.value ? "" : void 0,
        disabled: e(vt)(h.value, a.as, a.asChild),
        focusable: (U = e(s)) != null && U.rovingFocus.value ? !h.value : void 0,
        onKeydown: lr(Ie(() => {
        }, ["prevent"]), ["enter"]),
        onClick: O,
        onFocus: T,
        onBlur: V
      }), {
        default: c(() => [G(b.$slots, "default", {
          modelValue: e(v),
          state: C.value
        })]),
        _: 3
      }, 16, [
        "id",
        "as-child",
        "as",
        "type",
        "aria-checked",
        "aria-required",
        "aria-label",
        "data-state",
        "aria-disabled",
        "data-disabled",
        "disabled",
        "focusable",
        "onKeydown"
      ])), !e(s) && E.value && e(K) ? (u(), $(e(ba), re({
        key: 0,
        type: "checkbox",
        checked: !!C.value,
        name: E.value,
        value: t.value,
        disabled: h.value,
        required: L.value
      }, e(Y)), null, 16, [
        "checked",
        "name",
        "value",
        "disabled",
        "required"
      ])) : X("v-if", !0)], 64);
    };
  }
}), Xl = Jl, Ql = /* @__PURE__ */ ne({
  __name: "CheckboxIndicator",
  props: {
    forceMount: {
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
      default: "span"
    }
  },
  setup(t) {
    const { forwardRef: r } = ue(), a = Zl();
    return (l, n) => (u(), $(e(ka), { present: t.forceMount || e(Va)(e(a).state.value) || e(a).state.value === !0 }, {
      default: c(() => [i(e(ce), re({
        ref: e(r),
        "data-state": e(yr)(e(a).state.value),
        "data-disabled": e(a).disabled.value ? "" : void 0,
        style: { pointerEvents: "none" },
        "as-child": t.asChild,
        as: t.as
      }, l.$attrs), {
        default: c(() => [G(l.$slots, "default")]),
        _: 3
      }, 16, [
        "data-state",
        "data-disabled",
        "as-child",
        "as"
      ])]),
      _: 3
    }, 8, ["present"]));
  }
}), en = Ql;
function tn(t = [], r, a) {
  const l = [...t];
  return l[a] = r, l.sort((n, o) => n - o);
}
function br(t, r, a) {
  const o = 100 / (a - r) * (t - r);
  return Ge(o, 0, 100);
}
function an(t, r, a = tr) {
  return r > 2 ? a("sliderValue", {
    index: t + 1,
    total: r
  }) : r === 2 ? [a("sliderMinimum"), a("sliderMaximum")][t] : void 0;
}
function rn(t, r) {
  if (t.length === 1) return 0;
  const a = t.map((n) => Math.abs(n - r)), l = Math.min(...a);
  return a.indexOf(l);
}
function ln(t, r, a) {
  const l = t / 2, o = Ma([0, 50], [0, l]);
  return (l - o(r) * a) * a;
}
function nn(t) {
  return t.slice(0, -1).map((r, a) => t[a + 1] - r);
}
function on(t, r) {
  if (r > 0) {
    const a = nn(t);
    return Math.min(...a) >= r;
  }
  return !0;
}
function Ma(t, r) {
  return (a) => {
    if (t[0] === t[1] || r[0] === r[1]) return r[0];
    const l = (r[1] - r[0]) / (t[1] - t[0]);
    return r[0] + l * (a - t[0]);
  };
}
function sn(t, r) {
  const a = 10 ** r, l = t * a;
  return Number.isFinite(l) ? Math.round(l) / a : t;
}
const kr = ["PageUp", "PageDown"], Cr = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight"
], xr = {
  "from-left": [
    "Home",
    "PageDown",
    "ArrowDown",
    "ArrowLeft"
  ],
  "from-right": [
    "Home",
    "PageDown",
    "ArrowDown",
    "ArrowRight"
  ],
  "from-bottom": [
    "Home",
    "PageDown",
    "ArrowDown",
    "ArrowLeft"
  ],
  "from-top": [
    "Home",
    "PageUp",
    "ArrowUp",
    "ArrowLeft"
  ]
}, [_r, wr] = /* @__PURE__ */ Se(["SliderVertical", "SliderHorizontal"]);
var un = /* @__PURE__ */ ne({
  __name: "SliderHorizontal",
  props: {
    dir: {
      type: String,
      required: !1
    },
    min: {
      type: Number,
      required: !0
    },
    max: {
      type: Number,
      required: !0
    },
    inverted: {
      type: Boolean,
      required: !0
    }
  },
  emits: [
    "slideEnd",
    "slideStart",
    "slideMove",
    "homeKeyDown",
    "endKeyDown",
    "stepKeyDown"
  ],
  setup(t, { emit: r }) {
    const a = t, l = r, { max: n, min: o, dir: s, inverted: g } = it(a), { forwardRef: d } = ue(), f = mt(), p = B(), v = B(), y = M(() => (s == null ? void 0 : s.value) !== "rtl" && !g.value || (s == null ? void 0 : s.value) !== "ltr" && g.value);
    function h(E, L) {
      const m = v.value || E.currentTarget.getBoundingClientRect(), C = [...f.thumbElements.value][f.valueIndexToChangeRef.value], O = f.thumbAlignment.value === "contain" ? C.clientWidth : 0;
      !p.value && !L && f.thumbAlignment.value === "contain" && (p.value = E.clientX - C.getBoundingClientRect().left);
      const K = [0, m.width - O], Y = y.value ? [o.value, n.value] : [n.value, o.value], R = Ma(K, Y);
      v.value = m;
      const Z = L ? E.clientX - m.left - O / 2 : E.clientX - m.left - (p.value ?? 0);
      return R(Z);
    }
    const x = M(() => y.value ? "left" : "right"), z = M(() => y.value ? "right" : "left"), D = M(() => y.value ? 1 : -1);
    return wr({
      startEdge: x,
      endEdge: z,
      direction: D,
      size: "width"
    }), (E, L) => (u(), $(Sr, {
      ref: e(d),
      dir: e(s),
      "data-orientation": "horizontal",
      style: Ae({ "--reka-slider-thumb-transform": !y.value && e(f).thumbAlignment.value === "overflow" ? "translateX(50%)" : "translateX(-50%)" }),
      onSlideStart: L[0] || (L[0] = (m) => {
        const C = h(m, !0);
        l("slideStart", C);
      }),
      onSlideMove: L[1] || (L[1] = (m) => {
        const C = h(m);
        l("slideMove", C);
      }),
      onSlideEnd: L[2] || (L[2] = () => {
        v.value = void 0, p.value = void 0, l("slideEnd");
      }),
      onStepKeyDown: L[3] || (L[3] = (m) => {
        const C = y.value ? "from-left" : "from-right", O = e(xr)[C].includes(m.key);
        l("stepKeyDown", m, O ? -1 : 1);
      }),
      onEndKeyDown: L[4] || (L[4] = (m) => l("endKeyDown", m)),
      onHomeKeyDown: L[5] || (L[5] = (m) => l("homeKeyDown", m))
    }, {
      default: c(() => [G(E.$slots, "default")]),
      _: 3
    }, 8, ["dir", "style"]));
  }
}), dn = un, cn = /* @__PURE__ */ ne({
  __name: "SliderVertical",
  props: {
    min: {
      type: Number,
      required: !0
    },
    max: {
      type: Number,
      required: !0
    },
    inverted: {
      type: Boolean,
      required: !0
    }
  },
  emits: [
    "slideEnd",
    "slideStart",
    "slideMove",
    "homeKeyDown",
    "endKeyDown",
    "stepKeyDown"
  ],
  setup(t, { emit: r }) {
    const a = t, l = r, { max: n, min: o, inverted: s } = it(a), g = mt(), { forwardRef: d } = ue(), f = B(), p = B(), v = M(() => !s.value);
    function y(D, E) {
      const L = p.value || D.currentTarget.getBoundingClientRect(), m = [...g.thumbElements.value][g.valueIndexToChangeRef.value], C = g.thumbAlignment.value === "contain" ? m.clientHeight : 0;
      !f.value && !E && g.thumbAlignment.value === "contain" && (f.value = D.clientY - m.getBoundingClientRect().top);
      const O = [0, L.height - C], K = v.value ? [n.value, o.value] : [o.value, n.value], Y = Ma(O, K), R = E ? D.clientY - L.top - C / 2 : D.clientY - L.top - (f.value ?? 0);
      return p.value = L, Y(R);
    }
    const h = M(() => v.value ? "bottom" : "top"), x = M(() => v.value ? "top" : "bottom"), z = M(() => v.value ? 1 : -1);
    return wr({
      startEdge: h,
      endEdge: x,
      direction: z,
      size: "height"
    }), (D, E) => (u(), $(Sr, {
      ref: e(d),
      "data-orientation": "vertical",
      style: Ae({ "--reka-slider-thumb-transform": !v.value && e(g).thumbAlignment.value === "overflow" ? "translateY(-50%)" : "translateY(50%)" }),
      onSlideStart: E[0] || (E[0] = (L) => {
        const m = y(L, !0);
        l("slideStart", m);
      }),
      onSlideMove: E[1] || (E[1] = (L) => {
        const m = y(L);
        l("slideMove", m);
      }),
      onSlideEnd: E[2] || (E[2] = () => {
        p.value = void 0, f.value = void 0, l("slideEnd");
      }),
      onStepKeyDown: E[3] || (E[3] = (L) => {
        const m = v.value ? "from-bottom" : "from-top", C = e(xr)[m].includes(L.key);
        l("stepKeyDown", L, C ? -1 : 1);
      }),
      onEndKeyDown: E[4] || (E[4] = (L) => l("endKeyDown", L)),
      onHomeKeyDown: E[5] || (E[5] = (L) => l("homeKeyDown", L))
    }, {
      default: c(() => [G(D.$slots, "default")]),
      _: 3
    }, 8, ["style"]));
  }
}), pn = cn;
const [mt, fn] = /* @__PURE__ */ Se("SliderRoot");
var vn = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SliderRoot",
  props: {
    defaultValue: {
      type: Array,
      required: !1,
      default: () => [0]
    },
    modelValue: {
      type: [Array, null],
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: !1
    },
    orientation: {
      type: String,
      required: !1,
      default: "horizontal"
    },
    dir: {
      type: String,
      required: !1
    },
    inverted: {
      type: Boolean,
      required: !1,
      default: !1
    },
    min: {
      type: Number,
      required: !1,
      default: 0
    },
    max: {
      type: Number,
      required: !1,
      default: 100
    },
    step: {
      type: Number,
      required: !1,
      default: 1
    },
    minStepsBetweenThumbs: {
      type: Number,
      required: !1,
      default: 0
    },
    thumbAlignment: {
      type: String,
      required: !1,
      default: "contain"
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
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue", "valueCommit"],
  setup(t, { emit: r }) {
    const a = t, l = r, { min: n, max: o, step: s, minStepsBetweenThumbs: g, orientation: d, disabled: f, thumbAlignment: p, dir: v } = it(a), y = nr(v), { forwardRef: h, currentElement: x } = ue(), z = Zt(x), { CollectionSlot: D } = Ee({ isProvider: !0 }), E = lt(a, "modelValue", l, {
      defaultValue: a.defaultValue,
      passive: a.modelValue === void 0
    }), L = M(() => Array.isArray(E.value) ? [...E.value] : []), m = B(0), C = B(L.value);
    function O(T) {
      const V = rn(L.value, T);
      R(T, V);
    }
    function K(T) {
      R(T, m.value);
    }
    function Y() {
      const T = C.value[m.value];
      L.value[m.value] !== T && l("valueCommit", L.value.map((H) => Ge(H, n.value, o.value)));
    }
    function R(T, V, { commit: w } = { commit: !1 }) {
      var P;
      const H = Math.max(Fa(n.value), Fa(s.value)), q = sn(Math.round((T - n.value) / s.value) * s.value + n.value, H), S = Ge(q, n.value, o.value), b = tn(L.value, S, V);
      if (on(b, g.value * s.value)) {
        m.value = b.indexOf(S);
        const F = String(b) !== String(E.value);
        F && w && l("valueCommit", b), F && ((P = Z.value[m.value]) == null || P.focus(), E.value = b);
      }
    }
    const Z = B([]), J = fn({
      modelValue: E,
      currentModelValue: L,
      valueIndexToChangeRef: m,
      thumbElements: Z,
      orientation: d,
      min: n,
      max: o,
      disabled: f,
      thumbAlignment: p
    });
    return Ut("slider", J, a, x, R), (T, V) => (u(), $(e(D), null, {
      default: c(() => [(u(), $(Kt(e(d) === "horizontal" ? dn : pn), re(T.$attrs, {
        ref: e(h),
        "as-child": t.asChild,
        as: t.as,
        min: e(n),
        max: e(o),
        dir: e(y),
        inverted: t.inverted,
        "aria-disabled": e(f),
        "data-disabled": e(f) ? "" : void 0,
        onPointerdown: V[0] || (V[0] = () => {
          e(f) || (C.value = L.value);
        }),
        onSlideStart: V[1] || (V[1] = (w) => !e(f) && O(w)),
        onSlideMove: V[2] || (V[2] = (w) => !e(f) && K(w)),
        onSlideEnd: V[3] || (V[3] = (w) => !e(f) && Y()),
        onHomeKeyDown: V[4] || (V[4] = (w) => !e(f) && R(e(n), 0, { commit: !0 })),
        onEndKeyDown: V[5] || (V[5] = (w) => !e(f) && R(e(o), L.value.length - 1, { commit: !0 })),
        onStepKeyDown: V[6] || (V[6] = (w, H) => {
          if (!e(f)) {
            const b = e(kr).includes(w.key) || w.shiftKey && e(Cr).includes(w.key) ? 10 : 1, P = m.value, F = L.value[P], I = e(s) * b * H;
            R(F + I, P, { commit: !0 });
          }
        })
      }), {
        default: c(() => [G(T.$slots, "default", { modelValue: e(E) }), e(z) && t.name ? (u(), $(e(ba), {
          key: 0,
          type: "number",
          value: e(E),
          name: t.name,
          required: t.required,
          disabled: e(f),
          step: e(s)
        }, null, 8, [
          "value",
          "name",
          "required",
          "disabled",
          "step"
        ])) : X("v-if", !0)]),
        _: 3
      }, 16, [
        "as-child",
        "as",
        "min",
        "max",
        "dir",
        "inverted",
        "aria-disabled",
        "data-disabled"
      ]))]),
      _: 3
    }));
  }
}), mn = vn, gn = /* @__PURE__ */ ne({
  __name: "SliderImpl",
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
  emits: [
    "slideStart",
    "slideMove",
    "slideEnd",
    "homeKeyDown",
    "endKeyDown",
    "stepKeyDown"
  ],
  setup(t, { emit: r }) {
    const a = t, l = r, n = mt(), o = /* @__PURE__ */ new Set();
    function s(g) {
      o.delete(g.pointerId) && l("slideEnd", g);
    }
    return (g, d) => (u(), $(e(ce), re({ "data-slider-impl": "" }, a, {
      onKeydown: d[0] || (d[0] = (f) => {
        f.key === "Home" ? (l("homeKeyDown", f), f.preventDefault()) : f.key === "End" ? (l("endKeyDown", f), f.preventDefault()) : e(kr).concat(e(Cr)).includes(f.key) && (l("stepKeyDown", f), f.preventDefault());
      }),
      onPointerdown: d[1] || (d[1] = (f) => {
        const p = f.target;
        p.setPointerCapture(f.pointerId), e(o).add(f.pointerId), f.preventDefault(), e(n).thumbElements.value.includes(p) ? p.focus() : l("slideStart", f);
      }),
      onPointermove: d[2] || (d[2] = (f) => {
        f.target.hasPointerCapture(f.pointerId) && l("slideMove", f);
      }),
      onPointerup: d[3] || (d[3] = (f) => {
        const p = f.target;
        p.hasPointerCapture(f.pointerId) && p.releasePointerCapture(f.pointerId), s(f);
      }),
      onLostpointercapture: s
    }), {
      default: c(() => [G(g.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Sr = gn, yn = /* @__PURE__ */ ne({
  __name: "SliderRange",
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
    const r = mt(), a = _r();
    ue();
    const l = M(() => r.currentModelValue.value.map((s) => br(s, r.min.value, r.max.value))), n = M(() => r.currentModelValue.value.length > 1 ? Math.min(...l.value) : 0), o = M(() => 100 - Math.max(...l.value, 0));
    return (s, g) => (u(), $(e(ce), {
      "data-disabled": e(r).disabled.value ? "" : void 0,
      "data-orientation": e(r).orientation.value,
      "as-child": t.asChild,
      as: t.as,
      style: Ae({
        [e(a).startEdge.value]: `${n.value}%`,
        [e(a).endEdge.value]: `${o.value}%`
      })
    }, {
      default: c(() => [G(s.$slots, "default")]),
      _: 3
    }, 8, [
      "data-disabled",
      "data-orientation",
      "as-child",
      "as",
      "style"
    ]));
  }
}), hn = yn, bn = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SliderThumbImpl",
  props: {
    index: {
      type: Number,
      required: !0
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
  setup(t) {
    const r = t, a = Vt(), l = mt(), n = _r(), { forwardRef: o, currentElement: s } = ue(), { CollectionItem: g } = Ee(), d = M(() => {
      var D, E;
      return (E = (D = l.modelValue) == null ? void 0 : D.value) == null ? void 0 : E[r.index];
    }), f = M(() => d.value === void 0 ? 0 : br(d.value, l.min.value ?? 0, l.max.value ?? 100)), p = M(() => {
      var D, E;
      return an(r.index, ((E = (D = l.modelValue) == null ? void 0 : D.value) == null ? void 0 : E.length) ?? 0, a);
    }), v = Xr(s), y = M(() => v[n.size].value), h = M(() => l.thumbAlignment.value === "overflow" || !y.value ? 0 : ln(y.value, f.value, n.direction.value)), x = Qr();
    let z;
    return ge(() => {
      if (!(s.value instanceof Element)) return;
      z = s.value;
      const D = l.thumbElements.value, E = l.valueIndexToChangeRef, L = D[E.value], m = D.findIndex((C) => z.compareDocumentPosition(C) & Node.DOCUMENT_POSITION_FOLLOWING);
      D.splice(m === -1 ? D.length : m, 0, z), L && (E.value = D.indexOf(L));
    }), Ca(() => {
      if (!z) return;
      const D = l.thumbElements.value, E = D.indexOf(z);
      if (z = void 0, E === -1) return;
      D.splice(E, 1);
      const L = l.valueIndexToChangeRef;
      E < L.value && L.value--, L.value = Math.min(L.value, Math.max(D.length - 1, 0));
    }), (D, E) => (u(), $(e(g), null, {
      default: c(() => [i(e(ce), re(D.$attrs, {
        ref: e(o),
        role: "slider",
        tabindex: e(l).disabled.value ? void 0 : 0,
        "aria-label": D.$attrs["aria-label"] || p.value,
        "aria-disabled": e(l).disabled.value || void 0,
        "data-disabled": e(l).disabled.value ? "" : void 0,
        "data-orientation": e(l).orientation.value,
        "aria-valuenow": d.value,
        "aria-valuemin": e(l).min.value,
        "aria-valuemax": e(l).max.value,
        "aria-orientation": e(l).orientation.value,
        "as-child": t.asChild,
        as: t.as,
        style: {
          transform: "var(--reka-slider-thumb-transform)",
          position: "absolute",
          [e(n).startEdge.value]: `calc(${f.value}% + ${h.value}px)`,
          display: !e(x) && d.value === void 0 ? "none" : void 0
        },
        onFocus: E[0] || (E[0] = () => {
          e(l).valueIndexToChangeRef.value = t.index;
        })
      }), {
        default: c(() => [G(D.$slots, "default")]),
        _: 3
      }, 16, [
        "tabindex",
        "aria-label",
        "aria-disabled",
        "data-disabled",
        "data-orientation",
        "aria-valuenow",
        "aria-valuemin",
        "aria-valuemax",
        "aria-orientation",
        "as-child",
        "as",
        "style"
      ])]),
      _: 3
    }));
  }
}), kn = bn, Cn = /* @__PURE__ */ ne({
  __name: "SliderThumb",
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
    const r = t, { getItems: a } = Ee(), { forwardRef: l, currentElement: n } = ue(), o = M(() => n.value ? a(!0).findIndex((s) => s.ref === n.value) : -1);
    return (s, g) => (u(), $(kn, re({ ref: e(l) }, r, { index: o.value }), {
      default: c(() => [G(s.$slots, "default")]),
      _: 3
    }, 16, ["index"]));
  }
}), xn = Cn, _n = /* @__PURE__ */ ne({
  __name: "SliderTrack",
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
    const r = mt();
    return ue(), (a, l) => (u(), $(e(ce), {
      "as-child": t.asChild,
      as: t.as,
      "data-disabled": e(r).disabled.value ? "" : void 0,
      "data-orientation": e(r).orientation.value
    }, {
      default: c(() => [G(a.$slots, "default")]),
      _: 3
    }, 8, [
      "as-child",
      "as",
      "data-disabled",
      "data-orientation"
    ]));
  }
}), wn = _n, Sn = /* @__PURE__ */ ne({
  __name: "PaginationEllipsis",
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
    const r = t, { forwardRef: a, currentElement: l } = ue(), n = B(!1), o = 'img[alt]:not([alt=""]), [aria-label], [aria-labelledby], [title]', s = "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]";
    function g() {
      var y;
      const d = l.value;
      if (!d || typeof d.matches != "function") {
        n.value = !1;
        return;
      }
      const f = ((y = d.textContent) == null ? void 0 : y.trim()) ?? "", p = d.matches(s) || !!d.querySelector(s), v = d.matches(o) || !!d.querySelector(o);
      n.value = !p && !v && (f === "" || f === "…" || f === "...");
    }
    return ge(g), el(l, g, {
      childList: !0,
      subtree: !0,
      characterData: !0,
      attributeFilter: [
        "href",
        "tabindex",
        "contenteditable",
        "alt",
        "aria-label",
        "aria-labelledby",
        "title"
      ]
    }), (d, f) => (u(), $(e(ce), re(r, {
      ref: e(a),
      "data-type": "ellipsis",
      "aria-hidden": n.value ? !0 : void 0
    }), {
      default: c(() => [G(d.$slots, "default", {}, () => [f[0] || (f[0] = j("…", -1))])]),
      _: 3
    }, 16, ["aria-hidden"]));
  }
}), qn = Sn;
const [Yt, $n] = /* @__PURE__ */ Se("PaginationRoot");
var jn = /* @__PURE__ */ ne({
  __name: "PaginationRoot",
  props: {
    page: {
      type: Number,
      required: !1
    },
    defaultPage: {
      type: Number,
      required: !1,
      default: 1
    },
    itemsPerPage: {
      type: Number,
      required: !0
    },
    total: {
      type: Number,
      required: !1,
      default: 0
    },
    siblingCount: {
      type: Number,
      required: !1,
      default: 2
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    showEdges: {
      type: Boolean,
      required: !1,
      default: !1
    },
    clampPage: {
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
      default: "nav"
    }
  },
  emits: ["update:page"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Vt(), o = Wt(), s = M(() => a.as === "nav" && !a.asChild && !o["aria-labelledby"] ? n("paginationLabel") : void 0), { siblingCount: g, disabled: d, showEdges: f } = it(a);
    ue();
    let p;
    const v = lt(a, "page", l, {
      defaultValue: a.defaultPage,
      passive: a.page === void 0,
      shouldEmit: (x) => x !== p
    }), y = M(() => Math.max(1, Math.ceil(a.total / (a.itemsPerPage || 1)))), h = M({
      get: () => a.clampPage ? Ge(v.value, 1, y.value) : v.value,
      set(x) {
        v.value = Ge(x, 1, y.value);
      }
    });
    return ie([
      () => a.clampPage,
      v,
      y
    ], ([x, z, D]) => {
      const E = Ge(z, 1, D);
      !x || z === E || (p = E, l("update:page", E), v.value = E, De(() => p = void 0));
    }, { immediate: !0 }), $n({
      page: h,
      onPageChange(x) {
        h.value = x;
      },
      pageCount: y,
      siblingCount: g,
      disabled: d,
      showEdges: f
    }), (x, z) => (u(), $(e(ce), {
      as: t.as,
      "as-child": t.asChild,
      "aria-label": s.value
    }, {
      default: c(() => [G(x.$slots, "default", {
        page: h.value,
        pageCount: y.value
      })]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "aria-label"
    ]));
  }
}), Ln = jn;
function We(t, r) {
  const a = r - t + 1;
  return Array.from({ length: a }, (l, n) => n + t);
}
function Pn(t) {
  return t.map((r) => typeof r == "number" ? {
    type: "page",
    value: r
  } : { type: "ellipsis" });
}
const Bt = "ellipsis";
function Vn(t, r, a, l) {
  const o = r, s = Math.max(t - a, 1), g = Math.min(t + a, o);
  if (l) {
    const f = Math.min(2 * a + 5, r) - 2, p = s > 3 && Math.abs(o - f - 1 + 1) > 2 && Math.abs(s - 1) > 2, v = g < o - 2 && Math.abs(o - f) > 2 && Math.abs(o - g) > 2;
    if (!p && v)
      return [
        ...We(1, f),
        Bt,
        o
      ];
    if (p && !v) {
      const h = We(o - f + 1, o);
      return [
        1,
        Bt,
        ...h
      ];
    }
    if (p && v) {
      const h = We(s, g);
      return [
        1,
        Bt,
        ...h,
        Bt,
        o
      ];
    }
    return We(1, o);
  } else {
    const d = a * 2 + 1;
    return r < d ? We(1, o) : t <= a + 1 ? We(1, d) : r - t <= a ? We(r - d + 1, o) : We(s, g);
  }
}
var Mn = /* @__PURE__ */ ne({
  __name: "PaginationList",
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
    ue();
    const a = Yt(), l = M(() => Pn(Vn(a.page.value, a.pageCount.value, a.siblingCount.value, a.showEdges.value)));
    return (n, o) => (u(), $(e(ce), Re(Fe(r)), {
      default: c(() => [G(n.$slots, "default", { items: l.value })]),
      _: 3
    }, 16));
  }
}), Bn = Mn, In = /* @__PURE__ */ ne({
  __name: "PaginationListItem",
  props: {
    value: {
      type: Number,
      required: !0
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
    const r = t, a = Vt();
    ue();
    const l = Yt(), n = M(() => l.page.value === r.value), o = M(() => l.disabled.value);
    return (s, g) => (u(), $(e(ce), re(r, {
      "data-type": "page",
      "aria-label": e(a)("paginationPage", { page: t.value }),
      "aria-current": n.value ? "page" : void 0,
      "data-selected": n.value ? "true" : void 0,
      disabled: e(vt)(o.value, r.as, r.asChild),
      type: t.as === "button" ? "button" : void 0,
      onClick: g[0] || (g[0] = (d) => !o.value && e(l).onPageChange(t.value))
    }), {
      default: c(() => [G(s.$slots, "default", {}, () => [j(N(t.value), 1)])]),
      _: 3
    }, 16, [
      "aria-label",
      "aria-current",
      "data-selected",
      "disabled",
      "type"
    ]));
  }
}), An = In, En = /* @__PURE__ */ ne({
  __name: "PaginationNext",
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
      default: "button"
    }
  },
  setup(t) {
    const r = t, a = Vt();
    ue();
    const l = Yt(), n = M(() => l.page.value >= l.pageCount.value || l.disabled.value);
    return (o, s) => (u(), $(e(ce), re(r, {
      "aria-label": e(a)("paginationNext"),
      type: t.as === "button" ? "button" : void 0,
      disabled: e(vt)(n.value, r.as, r.asChild),
      onClick: s[0] || (s[0] = (g) => !n.value && e(l).onPageChange(e(l).page.value + 1))
    }), {
      default: c(() => [G(o.$slots, "default", {}, () => [s[1] || (s[1] = j("Next page", -1))])]),
      _: 3
    }, 16, [
      "aria-label",
      "type",
      "disabled"
    ]));
  }
}), zn = En, On = /* @__PURE__ */ ne({
  __name: "PaginationPrev",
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
      default: "button"
    }
  },
  setup(t) {
    const r = t, a = Vt();
    ue();
    const l = Yt(), n = M(() => l.page.value <= 1 || l.disabled.value);
    return (o, s) => (u(), $(e(ce), re(r, {
      "aria-label": e(a)("paginationPrev"),
      type: t.as === "button" ? "button" : void 0,
      disabled: e(vt)(n.value, r.as, r.asChild),
      onClick: s[0] || (s[0] = (g) => !n.value && e(l).onPageChange(e(l).page.value - 1))
    }), {
      default: c(() => [G(o.$slots, "default", {}, () => [s[1] || (s[1] = j("Prev page", -1))])]),
      _: 3
    }, 16, [
      "aria-label",
      "type",
      "disabled"
    ]));
  }
}), Tn = On;
const $t = 100, [Dn, Rn] = /* @__PURE__ */ Se("ProgressRoot"), Rt = (t) => typeof t == "number";
function Fn(t, r) {
  return Ze(t) || Rt(t) && !Number.isNaN(t) && t <= r && t >= 0 ? t : (console.error(`Invalid prop \`value\` of value \`${t}\` supplied to \`ProgressRoot\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${$t} if no \`max\` prop is set)
  - \`null\`  or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`), null);
}
function Nn(t) {
  return Rt(t) && !Number.isNaN(t) && t > 0 ? t : (console.error(`Invalid prop \`max\` of value \`${t}\` supplied to \`ProgressRoot\`. Only numbers greater than 0 are valid max values. Defaulting to \`${$t}\`.`), $t);
}
var Hn = /* @__PURE__ */ ne({
  __name: "ProgressRoot",
  props: {
    modelValue: {
      type: [Number, null],
      required: !1
    },
    max: {
      type: Number,
      required: !1,
      default: $t
    },
    getValueLabel: {
      type: Function,
      required: !1,
      default: (t, r) => Rt(t) ? `${Math.round(t / r * $t)}%` : void 0
    },
    getValueText: {
      type: Function,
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
  emits: ["update:modelValue", "update:max"],
  setup(t, { emit: r }) {
    const a = t, l = r;
    ue();
    const n = lt(a, "modelValue", l), o = M(() => Nn(a.max)), s = M(() => Fn(n.value, o.value));
    Lt(() => {
      o.value !== a.max && l("update:max", o.value);
    }), tl(() => {
      s.value !== n.value && (n.value = s.value);
    });
    const g = M(() => Ze(s.value) ? "indeterminate" : s.value === o.value ? "complete" : "loading");
    return Rn({
      modelValue: s,
      max: o,
      progressState: g
    }), (d, f) => {
      var p;
      return u(), $(e(ce), {
        "as-child": t.asChild,
        as: t.as,
        "aria-valuemax": o.value,
        "aria-valuemin": 0,
        "aria-valuenow": Rt(s.value) ? s.value : void 0,
        "aria-valuetext": (p = t.getValueText) == null ? void 0 : p.call(t, s.value, o.value),
        "aria-label": t.getValueLabel(s.value, o.value),
        role: "progressbar",
        "data-state": g.value,
        "data-value": s.value ?? void 0,
        "data-max": o.value
      }, {
        default: c(() => [G(d.$slots, "default", { modelValue: s.value })]),
        _: 3
      }, 8, [
        "as-child",
        "as",
        "aria-valuemax",
        "aria-valuenow",
        "aria-valuetext",
        "aria-label",
        "data-state",
        "data-value",
        "data-max"
      ]);
    };
  }
}), Wn = Hn, Un = /* @__PURE__ */ ne({
  __name: "ProgressIndicator",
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
    const r = t, a = Dn();
    return ue(), (l, n) => {
      var o;
      return u(), $(e(ce), re(r, {
        "data-state": e(a).progressState.value,
        "data-value": ((o = e(a).modelValue) == null ? void 0 : o.value) ?? void 0,
        "data-max": e(a).max.value
      }), {
        default: c(() => [G(l.$slots, "default")]),
        _: 3
      }, 16, [
        "data-state",
        "data-value",
        "data-max"
      ]);
    };
  }
}), Kn = Un;
const Zn = [
  " ",
  "Enter",
  "ArrowUp",
  "ArrowDown"
], Na = [" ", "Enter"], $e = 10;
function ot(t, r, a) {
  return t === void 0 ? !1 : Array.isArray(t) ? t.some((l) => pa(l, r, a)) : pa(t, r, a);
}
function pa(t, r, a) {
  return t === void 0 || r === void 0 ? !1 : typeof t == "string" ? t === r : typeof a == "function" ? a(t, r) : typeof a == "string" ? (t == null ? void 0 : t[a]) === (r == null ? void 0 : r[a]) : Et(t, r);
}
function Gn(t) {
  return t == null || t === "" || Array.isArray(t) && t.length === 0;
}
const Yn = ["value"], Jn = ["selected"], [Xe, qr] = /* @__PURE__ */ Se("SelectRoot");
var Xn = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SelectRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    defaultValue: {
      type: null,
      required: !1
    },
    modelValue: {
      type: null,
      required: !1,
      default: void 0
    },
    nullableValue: {
      type: String,
      required: !1,
      default: ""
    },
    by: {
      type: [String, Function],
      required: !1
    },
    dir: {
      type: String,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    autocomplete: {
      type: String,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue", "update:open"],
  setup(t, { emit: r }) {
    const a = t, l = r, { multiple: n, dir: o } = it(a), s = Pa(null), g = M(() => a.name ?? (s == null ? void 0 : s.name.value)), d = M(() => s ? a.required || s.required.value : a.required), f = M(() => !!(a.disabled || s != null && s.disabled.value)), p = lt(a, "modelValue", l, {
      defaultValue: a.defaultValue ?? (n.value ? [] : void 0),
      passive: a.modelValue === void 0,
      deep: !0
    }), v = lt(a, "open", l, {
      defaultValue: a.defaultOpen,
      passive: a.open === void 0
    }), y = B(), h = B(), x = B({
      x: 0,
      y: 0
    }), z = M(() => {
      var V;
      return n.value && Array.isArray(p.value) ? ((V = p.value) == null ? void 0 : V.length) === 0 : Ze(p.value);
    });
    ie(p, () => {
      s == null || s.reportControlState({ filled: !z.value });
    }), Ee({ isProvider: !0 });
    const D = nr(o), E = Zt(y), L = B(/* @__PURE__ */ new Set()), m = B(), C = M(() => `${n.value ? "multiple" : "single"}:${Array.from(L.value).map((V) => V.value).join(";")}`);
    ie([n, p], ([V, w], [H, q]) => {
      var S, b;
      V !== H && w !== q && ((b = (S = m.value) == null ? void 0 : S.selectElement) == null || b.dispatchEvent(new Event("change", { bubbles: !0 })));
    }, { flush: "post" });
    function O(V) {
      let w;
      if (n.value) {
        const H = Array.isArray(p.value) ? [...p.value] : [], q = H.findIndex((S) => pa(S, V, a.by));
        q === -1 ? H.push(V) : H.splice(q, 1), w = [...H];
      } else w = V;
      p.value = w, s == null || s.handleControlInput({ value: w });
    }
    const K = /* @__PURE__ */ new Map();
    function Y(V) {
      return V === null || typeof V == "string" || typeof V == "number" || typeof V == "boolean" || typeof V == "bigint";
    }
    function R(V) {
      return typeof V == "string" || a.by === void 0 && Y(V);
    }
    function Z(V) {
      if (V !== void 0) {
        if (R(V)) {
          const w = K.get(V);
          return w && xt(L.value).has(w) ? w : void 0;
        }
        for (const w of L.value) if (ot(V, w.value, a.by)) return w;
      }
    }
    function J(V) {
      const w = xt(V);
      L.value.delete(w), K.get(w.value) === w && K.delete(w.value);
    }
    const T = qr(al({
      triggerElement: y,
      onTriggerChange: (V) => {
        y.value = V;
      },
      valueElement: h,
      onValueElementChange: (V) => {
        h.value = V;
      },
      contentId: "",
      modelValue: p,
      onValueChange: O,
      by: a.by,
      open: v,
      multiple: n,
      required: d,
      onOpenChange: (V) => {
        v.value = V;
      },
      dir: D,
      triggerPointerDownPosRef: x,
      disabled: f,
      isEmptyModelValue: z,
      optionsSet: L,
      onOptionAdd: (V) => {
        const w = Z(V.value);
        w && J(w), L.value.add(V), Y(V.value) && K.set(V.value, xt(V));
      },
      onOptionRemove: (V) => {
        const w = Z(V.value);
        w && J(w);
      }
    }, ["contentId"]));
    return Ut("select", T, a), (V, w) => (u(), $(e(rl), { scope: "select" }, {
      default: c(() => [G(V.$slots, "default", {
        modelValue: e(p),
        open: e(v)
      }), e(E) && g.value ? (u(), $(to, {
        key: C.value,
        ref_key: "bubbleSelect",
        ref: m,
        "aria-hidden": "true",
        tabindex: "-1",
        multiple: e(n),
        required: d.value,
        name: g.value,
        autocomplete: t.autocomplete,
        disabled: f.value,
        value: e(p)
      }, {
        default: c(() => [e(Ze)(e(p)) ? (u(), _("option", {
          key: 0,
          value: t.nullableValue,
          selected: ""
        }, null, 8, Yn)) : X("v-if", !0), (u(!0), _(te, null, fe(Array.from(L.value), (H) => (u(), _("option", re({ key: H.value ?? "" }, { ref_for: !0 }, H, { selected: e(n) ? e(ot)(e(p), H.value, t.by) : void 0 }), null, 16, Jn))), 128))]),
        _: 1
      }, 8, [
        "multiple",
        "required",
        "name",
        "autocomplete",
        "disabled",
        "value"
      ])) : X("v-if", !0)]),
      _: 3
    }));
  }
}), Qn = Xn, eo = /* @__PURE__ */ ne({
  __name: "BubbleSelect",
  props: {
    autocomplete: {
      type: String,
      required: !1
    },
    autofocus: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    form: {
      type: String,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    },
    size: {
      type: Number,
      required: !1
    },
    value: {
      type: null,
      required: !1
    }
  },
  setup(t, { expose: r }) {
    const a = t, l = B(), n = Xe(), o = M(() => {
      if (!a.multiple) return a;
      const { value: g, ...d } = a;
      return d;
    });
    ie(() => a.value, (g, d) => {
      const f = window.HTMLSelectElement.prototype, v = Object.getOwnPropertyDescriptor(f, "value").set;
      if (g !== d && v && l.value) {
        const y = new Event("change", { bubbles: !0 });
        a.multiple || v.call(l.value, g), l.value.dispatchEvent(y);
      }
    }, { flush: a.multiple ? "post" : "pre" }), r({ selectElement: l });
    function s(g) {
      n.onValueChange(g.target.value);
    }
    return (g, d) => (u(), $(e(ll), {
      "as-child": "",
      "aria-label": t.name || void 0
    }, {
      default: c(() => [k("select", re({
        ref_key: "selectElement",
        ref: l
      }, o.value, { onInput: s }), [G(g.$slots, "default")], 16)]),
      _: 3
    }, 8, ["aria-label"]));
  }
}), to = eo, ao = /* @__PURE__ */ ne({
  __name: "SelectPopperPosition",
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
      required: !1,
      default: "start"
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
      required: !1,
      default: $e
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
    }
  },
  setup(t) {
    const a = Je(t);
    return (l, n) => (u(), $(e(nl), re({ scope: "select" }, e(a), { style: {
      boxSizing: "border-box",
      "--reka-select-content-transform-origin": "var(--reka-popper-transform-origin)",
      "--reka-select-content-available-width": "var(--reka-popper-available-width)",
      "--reka-select-content-available-height": "var(--reka-popper-available-height)",
      "--reka-select-trigger-width": "var(--reka-popper-anchor-width)",
      "--reka-select-trigger-height": "var(--reka-popper-anchor-height)"
    } }), {
      default: c(() => [G(l.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ro = ao;
const lo = {
  onViewportChange: () => {
  },
  itemTextRefCallback: () => {
  },
  itemRefCallback: () => {
  }
}, [ut, $r] = /* @__PURE__ */ Se("SelectContent");
var no = /* @__PURE__ */ ne({
  __name: "SelectContentImpl",
  props: {
    position: {
      type: String,
      required: !1,
      default: "item-aligned"
    },
    bodyLock: {
      type: Boolean,
      required: !1,
      default: !0
    },
    loop: {
      type: Boolean,
      required: !1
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
      required: !1,
      default: "start"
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
      required: !1,
      default: !0
    }
  },
  emits: [
    "closeAutoFocus",
    "escapeKeyDown",
    "pointerDownOutside"
  ],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Xe();
    ol(), il(a.bodyLock);
    const { CollectionSlot: o, getItems: s } = Ee(), g = B(), { forwardRef: d } = ue();
    sl(g), ul(n, g), dl(n, g);
    const { search: f, handleTypeaheadSearch: p } = or(), v = B(), y = B(), h = B(), x = B(!1), z = B(!1), D = B(!1);
    function E() {
      y.value && g.value && Oa([y.value, g.value]);
    }
    ie(x, () => {
      E();
    });
    const { onOpenChange: L, triggerPointerDownPosRef: m } = n;
    Lt((R) => {
      if (!g.value) return;
      let Z = {
        x: 0,
        y: 0
      };
      const J = (V) => {
        var w, H;
        Z = {
          x: Math.abs(Math.round(V.pageX) - (((w = m.value) == null ? void 0 : w.x) ?? 0)),
          y: Math.abs(Math.round(V.pageY) - (((H = m.value) == null ? void 0 : H.y) ?? 0))
        };
      }, T = (V) => {
        var w;
        V.pointerType !== "touch" && (Z.x <= 10 && Z.y <= 10 ? V.preventDefault() : (w = g.value) != null && w.contains(V.target) || L(!1), document.removeEventListener("pointermove", J), m.value = null);
      };
      m.value !== null && (document.addEventListener("pointermove", J), document.addEventListener("pointerup", T, {
        capture: !0,
        once: !0
      })), R(() => {
        document.removeEventListener("pointermove", J), document.removeEventListener("pointerup", T, { capture: !0 });
      });
    });
    function C(R) {
      const Z = R.ctrlKey || R.altKey || R.metaKey;
      if (R.key === "Tab" && R.preventDefault(), R.code === "Space") {
        if (f.value === "") return;
        R.preventDefault();
      }
      if (!Z && R.key.length === 1 && p(R.key, s()), [
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End"
      ].includes(R.key)) {
        let T = [...s().map((V) => V.ref)];
        if (["ArrowUp", "End"].includes(R.key) && (T = T.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(R.key)) {
          const V = R.target, w = T.indexOf(V);
          T = a.loop ? gl(T, w + 1) : T.slice(w + 1);
        }
        setTimeout(() => Oa(T)), R.preventDefault();
      }
    }
    const O = cl(a, "loop"), K = M(() => a.position === "popper" ? O : {}), Y = Je(K.value);
    return $r({
      content: g,
      viewport: v,
      onViewportChange: (R) => {
        v.value = R;
      },
      itemRefCallback: (R, Z, J) => {
        const T = !z.value && !J, V = ot(n.modelValue.value, Z, n.by);
        if (n.multiple.value) {
          if (D.value) return;
          (V || T) && (y.value = R, V && (D.value = !0));
        } else (V || T) && (y.value = R);
        T && (z.value = !0);
      },
      selectedItem: y,
      selectedItemText: h,
      onItemLeave: () => {
        var R;
        (R = g.value) == null || R.focus();
      },
      itemTextRefCallback: (R, Z, J) => {
        const T = !z.value && !J;
        (ot(n.modelValue.value, Z, n.by) || T) && (h.value = R);
      },
      focusSelectedItem: E,
      position: a.position,
      isPositioned: x,
      searchRef: f
    }), (R, Z) => (u(), $(e(o), null, {
      default: c(() => [i(e(pl), {
        "as-child": "",
        onMountAutoFocus: Z[6] || (Z[6] = Ie(() => {
        }, ["prevent"])),
        onUnmountAutoFocus: Z[7] || (Z[7] = (J) => {
          var T;
          l("closeAutoFocus", J), !J.defaultPrevented && (e(fl)(J.target) || (T = e(n).triggerElement.value) == null || T.focus({ preventScroll: !0 }), J.preventDefault());
        })
      }, {
        default: c(() => [i(e(vl), {
          "as-child": "",
          "disable-outside-pointer-events": t.disableOutsidePointerEvents,
          onFocusOutside: Z[2] || (Z[2] = Ie(() => {
          }, ["prevent"])),
          onDismiss: Z[3] || (Z[3] = (J) => e(n).onOpenChange(!1)),
          onEscapeKeyDown: Z[4] || (Z[4] = (J) => l("escapeKeyDown", J)),
          onPointerDownOutside: Z[5] || (Z[5] = (J) => l("pointerDownOutside", J))
        }, {
          default: c(() => [(u(), $(Kt(t.position === "popper" ? ro : uo), re({
            ...R.$attrs,
            ...e(Y)
          }, {
            id: e(n).contentId,
            ref: (J) => {
              if (e(d)(J), !J) return;
              const T = e(ml)(J);
              T != null && T.hasAttribute("data-reka-popper-content-wrapper") ? g.value = T.firstElementChild : g.value = T;
            },
            role: "listbox",
            "data-state": e(n).open.value ? "open" : "closed",
            dir: e(n).dir.value,
            style: {
              display: "flex",
              flexDirection: "column",
              outline: "none"
            },
            onContextmenu: Z[0] || (Z[0] = Ie(() => {
            }, ["prevent"])),
            onPlaced: Z[1] || (Z[1] = (J) => x.value = !0),
            onKeydown: C
          }), {
            default: c(() => [G(R.$slots, "default")]),
            _: 3
          }, 16, [
            "id",
            "data-state",
            "dir",
            "onKeydown"
          ]))]),
          _: 3
        }, 8, ["disable-outside-pointer-events"])]),
        _: 3
      })]),
      _: 3
    }));
  }
}), oo = no;
const [Ba, io] = /* @__PURE__ */ Se("SelectItemAlignedPosition");
var so = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SelectItemAlignedPosition",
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
  emits: ["placed"],
  setup(t, { emit: r }) {
    const a = t, l = r, { getItems: n } = Ee(), o = Xe(), s = ut(), g = B(!1), d = B(!0), f = B(), { forwardRef: p, currentElement: v } = ue(), { viewport: y, selectedItem: h, selectedItemText: x, focusSelectedItem: z } = s;
    function D() {
      if (o.triggerElement.value && o.valueElement.value && f.value && v.value && (y != null && y.value) && (h != null && h.value) && (x != null && x.value)) {
        const m = o.triggerElement.value.getBoundingClientRect(), C = v.value.getBoundingClientRect(), O = o.valueElement.value.getBoundingClientRect(), K = x.value.getBoundingClientRect();
        if (o.dir.value !== "rtl") {
          const ke = K.left - C.left, me = O.left - ke, Ve = m.left - me, ze = m.width + Ve, gt = Math.max(ze, C.width), dt = window.innerWidth - $e, Qe = Ge(me, $e, Math.max($e, dt - gt));
          f.value.style.minWidth = `${ze}px`, f.value.style.left = `${Qe}px`;
        } else {
          const ke = C.right - K.right, me = window.innerWidth - O.right - ke, Ve = window.innerWidth - m.right - me, ze = m.width + Ve, gt = Math.max(ze, C.width), dt = window.innerWidth - $e, Qe = Ge(me, $e, Math.max($e, dt - gt));
          f.value.style.minWidth = `${ze}px`, f.value.style.right = `${Qe}px`;
        }
        const Y = n().map((ke) => ke.ref), R = window.innerHeight - $e * 2, Z = y.value.scrollHeight, J = window.getComputedStyle(v.value), T = Number.parseInt(J.borderTopWidth, 10), V = Number.parseInt(J.paddingTop, 10), w = Number.parseInt(J.borderBottomWidth, 10), H = Number.parseInt(J.paddingBottom, 10), q = T + V + Z + H + w, S = Math.min(h.value.offsetHeight * 5, q), b = window.getComputedStyle(y.value), P = Number.parseInt(b.paddingTop, 10), F = Number.parseInt(b.paddingBottom, 10), I = m.top + m.height / 2 - $e, U = R - I, ae = h.value.offsetHeight / 2, pe = h.value.offsetTop + ae, be = T + V + pe, ve = q - be;
        if (be <= I) {
          const ke = h.value === Y.at(-1);
          f.value.style.bottom = "0px";
          const me = v.value.clientHeight - y.value.offsetTop - y.value.offsetHeight, Ve = Math.max(U, ae + (ke ? F : 0) + me + w), ze = be + Ve;
          f.value.style.height = `${ze}px`;
        } else {
          const ke = h.value === Y[0];
          f.value.style.top = "0px";
          const Ve = Math.max(I, T + y.value.offsetTop + (ke ? P : 0) + ae) + ve;
          f.value.style.height = `${Ve}px`, y.value.scrollTop = be - I + y.value.offsetTop;
        }
        f.value.style.margin = `${$e}px 0`, f.value.style.minHeight = `${S}px`, f.value.style.maxHeight = `${R}px`, l("placed"), requestAnimationFrame(() => g.value = !0);
      }
    }
    const E = B("");
    ge(async () => {
      await De(), D(), v.value && (E.value = window.getComputedStyle(v.value).zIndex);
    });
    function L(m) {
      m && d.value === !0 && (D(), z == null || z(), d.value = !1);
    }
    return yl(o.triggerElement, () => {
      D();
    }), io({
      contentWrapper: f,
      shouldExpandOnScrollRef: g,
      onScrollButtonChange: L
    }), (m, C) => (u(), _("div", {
      ref_key: "contentWrapperElement",
      ref: f,
      style: Ae({
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        zIndex: E.value
      })
    }, [i(e(ce), re({
      ref: e(p),
      style: {
        boxSizing: "border-box",
        maxHeight: "100%"
      }
    }, {
      ...m.$attrs,
      ...a
    }), {
      default: c(() => [G(m.$slots, "default")]),
      _: 3
    }, 16)], 4));
  }
}), uo = so, co = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SelectProvider",
  props: { context: {
    type: Object,
    required: !0
  } },
  setup(t) {
    return qr(t.context), $r(lo), (a, l) => G(a.$slots, "default");
  }
}), po = co;
const fo = { key: 1 };
var vo = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SelectContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    position: {
      type: String,
      required: !1
    },
    bodyLock: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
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
    "closeAutoFocus",
    "escapeKeyDown",
    "pointerDownOutside"
  ],
  setup(t, { emit: r }) {
    const a = t, n = st(a, r), o = Xe(), { CollectionSlot: s } = Ee(), g = B();
    ge(() => {
      g.value = new DocumentFragment();
    });
    const d = B(), f = M(() => a.forceMount || o.open.value), p = B(f.value);
    ie([f, () => {
      var h;
      return (h = d.value) == null ? void 0 : h.present;
    }], ([h, x]) => {
      p.value = h || !!x;
    }, { flush: "post" });
    const v = Wt(), y = () => Object.fromEntries(Object.entries(v).filter(([h]) => h.startsWith("data-agent-")));
    return (h, x) => f.value || p.value ? (u(), $(e(ka), {
      key: 0,
      ref_key: "presenceRef",
      ref: d,
      present: f.value
    }, {
      default: c(() => [i(oo, Re(Fe({
        ...e(n),
        ...h.$attrs
      })), {
        default: c(() => [G(h.$slots, "default")]),
        _: 3
      }, 16)]),
      _: 3
    }, 8, ["present"])) : g.value ? (u(), _("div", fo, [(u(), $(hl, { to: g.value }, [i(po, { context: e(o) }, {
      default: c(() => [i(e(s), null, {
        default: c(() => [k("div", Re(Fe(y())), [G(h.$slots, "default")], 16)]),
        _: 3
      })]),
      _: 3
    }, 8, ["context"])], 8, ["to"]))])) : X("v-if", !0);
  }
}), mo = vo, go = /* @__PURE__ */ ne({
  __name: "SelectIcon",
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
    return (r, a) => (u(), $(e(ce), {
      "aria-hidden": "true",
      as: t.as,
      "as-child": t.asChild
    }, {
      default: c(() => [G(r.$slots, "default", {}, () => [a[0] || (a[0] = j("▼", -1))])]),
      _: 3
    }, 8, ["as", "as-child"]));
  }
}), yo = go;
const [jr, ho] = /* @__PURE__ */ Se("SelectItem");
var bo = /* @__PURE__ */ ne({
  __name: "SelectItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
    }
  },
  emits: ["select"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Xe(), o = M(() => {
      var q;
      return !!(a.disabled || (q = n.disabled) != null && q.value);
    }), s = ut(), { forwardRef: g, currentElement: d } = ue();
    bl(n, a, d);
    const { CollectionItem: f } = Ee(), p = M(() => {
      var q;
      return ot((q = n.modelValue) == null ? void 0 : q.value, a.value, n.by);
    }), v = B(!1);
    let y = a.textValue ?? "";
    const h = "select.select";
    async function x(q) {
      if (q.defaultPrevented || o.value) return;
      const S = {
        originalEvent: q,
        value: a.value
      };
      Ta(h, z, S);
    }
    async function z(q) {
      await De(), l("select", q), !q.defaultPrevented && (o.value || (n.onValueChange(a.value), n.multiple.value || n.onOpenChange(!1)));
    }
    function D(q) {
      o.value || Ta(h, (S) => {
        l("select", S), S.defaultPrevented || n.onValueChange(a.value);
      }, {
        originalEvent: q,
        value: a.value
      });
    }
    function E(q) {
      return q.pointerType === "touch";
    }
    let L = !1, m, C = !1;
    function O(q) {
      L = E(q), m = void 0, L || q.currentTarget.focus({ preventScroll: !0 });
    }
    function K(q) {
      E(q) ? L && (m = q) : x(q);
    }
    function Y(q) {
      const S = L, b = m;
      if (L = !1, m = void 0, q.defaultPrevented) return;
      const P = q.detail === 0 && !C;
      (S || P) && x(b ?? q);
    }
    function R() {
      setTimeout(() => {
        C = !1;
      });
    }
    function Z() {
      v.value = !1, C = !1;
    }
    async function J(q) {
      var S, b;
      await De(), !q.defaultPrevented && (o.value ? (S = s.onItemLeave) == null || S.call(s) : E(q) || (b = q.currentTarget) == null || b.focus({ preventScroll: !0 }));
    }
    async function T(q) {
      var S;
      await De(), !q.defaultPrevented && q.currentTarget === ir() && ((S = s.onItemLeave) == null || S.call(s));
    }
    async function V(q) {
      var b;
      Na.includes(q.key) && (C = !0), await De(), !(q.defaultPrevented || ((b = s.searchRef) == null ? void 0 : b.value) !== "" && q.key === " ") && (Na.includes(q.key) && x(q), q.key === " " && q.preventDefault());
    }
    if (a.value === "") throw new Error("A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.");
    const w = {
      get textValue() {
        return y;
      },
      get value() {
        return a.value;
      },
      typeaheadSelect: D
    };
    ge(() => {
      d.value && s.itemRefCallback(d.value, a.value, a.disabled);
    });
    const H = ho({
      value: a.value,
      disabled: M(() => !!a.disabled),
      textId: ha(void 0, "reka-select-item-text"),
      isSelected: p,
      onItemTextChange: (q) => {
        y = ((y || (q == null ? void 0 : q.textContent)) ?? "").trim();
      }
    });
    return (q, S) => (u(), $(e(f), { value: w }, {
      default: c(() => [i(e(ce), {
        ref: e(g),
        role: "option",
        "aria-labelledby": e(H).textId,
        "data-highlighted": v.value ? "" : void 0,
        "aria-selected": p.value,
        "data-state": p.value ? "checked" : "unchecked",
        "aria-disabled": o.value || void 0,
        "data-disabled": o.value ? "" : void 0,
        tabindex: o.value ? void 0 : -1,
        as: t.as,
        "as-child": t.asChild,
        onFocus: S[0] || (S[0] = (b) => v.value = !0),
        onBlur: Z,
        onClick: Y,
        onPointerup: K,
        onPointerdown: O,
        onPointermove: J,
        onPointerleave: T,
        onKeydown: V,
        onKeyup: R
      }, {
        default: c(() => [G(q.$slots, "default", { selected: p.value })]),
        _: 3
      }, 8, [
        "aria-labelledby",
        "data-highlighted",
        "aria-selected",
        "data-state",
        "aria-disabled",
        "data-disabled",
        "tabindex",
        "as",
        "as-child"
      ])]),
      _: 3
    }));
  }
}), ko = bo, Co = /* @__PURE__ */ ne({
  __name: "SelectItemIndicator",
  props: {
    forceMount: {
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
      default: "span"
    }
  },
  setup(t) {
    const { forwardRef: r } = ue(), a = jr(), l = B();
    return (n, o) => {
      var s;
      return t.forceMount || e(a).isSelected.value || (s = l.value) != null && s.present ? (u(), $(e(ka), {
        key: 0,
        ref_key: "presenceRef",
        ref: l,
        present: t.forceMount || e(a).isSelected.value
      }, {
        default: c(() => [i(e(ce), {
          ref: e(r),
          "aria-hidden": "true",
          "data-state": e(a).isSelected.value ? "checked" : "unchecked",
          as: t.as,
          "as-child": t.asChild
        }, {
          default: c(() => [G(n.$slots, "default")]),
          _: 3
        }, 8, [
          "data-state",
          "as",
          "as-child"
        ])]),
        _: 3
      }, 8, ["present"])) : X("v-if", !0);
    };
  }
}), xo = Co, _o = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SelectItemText",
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
    const r = t, a = Xe(), l = ut(), n = jr();
    kl(n, "textId");
    const { forwardRef: o, currentElement: s } = ue(), g = M(() => {
      var d, f;
      return {
        value: n.value,
        disabled: n.disabled.value,
        textContent: ((d = s.value) == null ? void 0 : d.textContent) ?? ((f = n.value) == null ? void 0 : f.toString()) ?? ""
      };
    });
    return ge(() => {
      s.value && (n.onItemTextChange(s.value), l.itemTextRefCallback(s.value, n.value, n.disabled.value), a.onOptionAdd(g.value));
    }), Ca(() => {
      a.onOptionRemove(g.value);
    }), (d, f) => (u(), $(e(ce), re({
      id: e(n).textId,
      ref: e(o)
    }, {
      ...r,
      ...d.$attrs
    }), {
      default: c(() => [G(d.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), wo = _o, So = /* @__PURE__ */ ne({
  __name: "SelectPortal",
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
    return (a, l) => (u(), $(e(Cl), Re(Fe(r)), {
      default: c(() => [G(a.$slots, "default")]),
      _: 3
    }, 16));
  }
}), qo = So, $o = /* @__PURE__ */ ne({
  __name: "SelectScrollButtonImpl",
  emits: ["autoScroll"],
  setup(t, { emit: r }) {
    const a = r, { getItems: l } = Ee(), n = ut(), o = B(null);
    function s() {
      o.value !== null && (window.clearInterval(o.value), o.value = null);
    }
    Lt(() => {
      const f = l().map((p) => p.ref).find((p) => p === ir());
      f == null || f.scrollIntoView({ block: "nearest" });
    });
    function g() {
      o.value === null && (o.value = window.setInterval(() => {
        a("autoScroll");
      }, 50));
    }
    function d() {
      var f;
      (f = n.onItemLeave) == null || f.call(n), o.value === null && (o.value = window.setInterval(() => {
        a("autoScroll");
      }, 50));
    }
    return je(() => s()), (f, p) => {
      var v;
      return u(), $(e(ce), re({
        "aria-hidden": "true",
        style: { flexShrink: 0 }
      }, (v = f.$parent) == null ? void 0 : v.$props, {
        onPointerdown: g,
        onPointermove: d,
        onPointerleave: p[0] || (p[0] = () => {
          s();
        })
      }), {
        default: c(() => [G(f.$slots, "default")]),
        _: 3
      }, 16);
    };
  }
}), Lr = $o, jo = /* @__PURE__ */ ne({
  __name: "SelectScrollDownButton",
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
    const r = ut(), a = r.position === "item-aligned" ? Ba() : void 0, { forwardRef: l, currentElement: n } = ue(), o = B(!1);
    return Lt((s) => {
      var g, d;
      if ((g = r.viewport) != null && g.value && ((d = r.isPositioned) != null && d.value)) {
        let p = function() {
          const v = f.scrollHeight - f.clientHeight;
          o.value = Math.ceil(f.scrollTop) < v;
        };
        const f = r.viewport.value;
        p(), f.addEventListener("scroll", p), s(() => f.removeEventListener("scroll", p));
      }
    }), ie(n, () => {
      n.value && (a == null || a.onScrollButtonChange(n.value));
    }), (s, g) => o.value ? (u(), $(Lr, {
      key: 0,
      ref: e(l),
      onAutoScroll: g[0] || (g[0] = () => {
        const { viewport: d, selectedItem: f } = e(r);
        d != null && d.value && (f != null && f.value) && (d.value.scrollTop = d.value.scrollTop + f.value.offsetHeight);
      })
    }, {
      default: c(() => [G(s.$slots, "default")]),
      _: 3
    }, 512)) : X("v-if", !0);
  }
}), Lo = jo, Po = /* @__PURE__ */ ne({
  __name: "SelectScrollUpButton",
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
    const r = ut(), a = r.position === "item-aligned" ? Ba() : void 0, { forwardRef: l, currentElement: n } = ue(), o = B(!1);
    return Lt((s) => {
      var g, d;
      if ((g = r.viewport) != null && g.value && ((d = r.isPositioned) != null && d.value)) {
        let p = function() {
          o.value = f.scrollTop > 0;
        };
        const f = r.viewport.value;
        p(), f.addEventListener("scroll", p), s(() => f.removeEventListener("scroll", p));
      }
    }), ie(n, () => {
      n.value && (a == null || a.onScrollButtonChange(n.value));
    }), (s, g) => o.value ? (u(), $(Lr, {
      key: 0,
      ref: e(l),
      onAutoScroll: g[0] || (g[0] = () => {
        const { viewport: d, selectedItem: f } = e(r);
        d != null && d.value && (f != null && f.value) && (d.value.scrollTop = d.value.scrollTop - f.value.offsetHeight);
      })
    }, {
      default: c(() => [G(s.$slots, "default")]),
      _: 3
    }, 512)) : X("v-if", !0);
  }
}), Vo = Po, Mo = /* @__PURE__ */ ne({
  __name: "SelectTrigger",
  props: {
    disabled: {
      type: Boolean,
      required: !1
    },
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
    const r = t, a = Xe(), { forwardRef: l, currentElement: n } = ue(), o = M(() => {
      var w;
      return ((w = a.disabled) == null ? void 0 : w.value) || r.disabled;
    });
    a.contentId || (a.contentId = ha(void 0, "reka-select-content"));
    const s = xl(a);
    ge(() => {
      a.onTriggerChange(n.value);
    });
    const g = Pa(null), d = Wt();
    function f() {
      return d.id ?? (g == null ? void 0 : g.fieldId.value);
    }
    function p() {
      const w = (H, q) => [H, q].filter(Boolean).join(" ") || void 0;
      return {
        ...g == null ? void 0 : g.dataAttributes.value,
        id: f(),
        "aria-labelledby": w(d["aria-labelledby"], g == null ? void 0 : g.labelId.value),
        "aria-describedby": w(d["aria-describedby"], g == null ? void 0 : g.describedBy.value),
        "aria-invalid": d["aria-invalid"] ?? ((g == null ? void 0 : g.invalid.value) || void 0)
      };
    }
    function v() {
      g == null || g.handleControlFocus();
    }
    function y() {
      g == null || g.handleControlBlur();
    }
    let h;
    ge(() => {
      h = g == null ? void 0 : g.registerControl({
        id: f,
        element: () => n.value,
        getValue: () => a.modelValue.value,
        required: () => {
          var w;
          return !!((w = a.required) != null && w.value);
        }
      });
    }), je(() => h == null ? void 0 : h());
    const { getItems: x } = Ee(), { search: z, handleTypeaheadSearch: D, findTypeaheadMatch: E, resetTypeahead: L } = or();
    function m(w) {
      const H = x(), q = H.find((b) => ot(a.modelValue.value, xt(b.value).value, a.by)), S = E(w.key, H, q);
      S && !o.value && !a.multiple.value && xt(S.value).typeaheadSelect(w);
    }
    function C() {
      o.value || (a.onOpenChange(!0), L());
    }
    function O(w) {
      C(), a.triggerPointerDownPosRef.value = {
        x: Math.round(w.pageX),
        y: Math.round(w.pageY)
      };
    }
    function K(w) {
      return w.button === 0 && w.ctrlKey === !1;
    }
    let Y = !1;
    function R(w) {
      if (w.defaultPrevented) return;
      if (w.pointerType === "touch") return w.preventDefault();
      const H = w.target;
      H.hasPointerCapture(w.pointerId) && H.releasePointerCapture(w.pointerId), K(w) && (O(w), Y = !0);
    }
    function Z(w) {
      w.defaultPrevented || K(w) && w.preventDefault();
    }
    function J(w) {
      var H;
      if (w.defaultPrevented) {
        Y = !1;
        return;
      }
      Y || (H = w.currentTarget) == null || H.focus(), Y = !1;
    }
    function T(w) {
      w.defaultPrevented || (w.preventDefault(), w.pointerType === "touch" && O(w));
    }
    function V(w) {
      if (w.defaultPrevented) return;
      const H = z.value !== "";
      !(w.ctrlKey || w.altKey || w.metaKey) && w.key.length === 1 && (a.open.value ? D(w.key, x()) : m(w)), !(H && w.key === " ") && Zn.includes(w.key) && (C(), w.preventDefault());
    }
    return (w, H) => (u(), $(e(_l), {
      scope: "select",
      "as-child": "",
      reference: t.reference
    }, {
      default: c(() => {
        var q, S, b, P;
        return [i(e(ce), re(p(), {
          ref: e(l),
          role: "combobox",
          type: t.as === "button" ? "button" : void 0,
          "aria-controls": e(a).open.value ? e(s) : void 0,
          "aria-expanded": e(a).open.value || !1,
          "aria-required": (q = e(a).required) == null ? void 0 : q.value,
          "aria-autocomplete": "none",
          disabled: e(vt)(o.value, r.as, r.asChild),
          dir: (S = e(a)) == null ? void 0 : S.dir.value,
          "data-state": (b = e(a)) != null && b.open.value ? "open" : "closed",
          "data-disabled": o.value ? "" : void 0,
          "data-placeholder": e(Gn)((P = e(a).modelValue) == null ? void 0 : P.value) ? "" : void 0,
          "as-child": t.asChild,
          as: t.as,
          onClick: J,
          onPointerdown: R,
          onMousedown: Z,
          onFocus: v,
          onBlur: y,
          onPointerup: T,
          onKeydown: V
        }), {
          default: c(() => [G(w.$slots, "default")]),
          _: 3
        }, 16, [
          "type",
          "aria-controls",
          "aria-expanded",
          "aria-required",
          "disabled",
          "dir",
          "data-state",
          "data-disabled",
          "data-placeholder",
          "as-child",
          "as"
        ])];
      }),
      _: 3
    }, 8, ["reference"]));
  }
}), Bo = Mo, Io = /* @__PURE__ */ ne({
  __name: "SelectValue",
  props: {
    placeholder: {
      type: String,
      required: !1,
      default: ""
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
    const r = t, { forwardRef: a, currentElement: l } = ue(), n = Xe();
    ge(() => {
      n.valueElement = l;
    });
    const o = M(() => {
      var p;
      let g = [];
      const d = Array.from(n.optionsSet.value), f = (v) => d.find((y) => ot(v, y.value, n.by));
      return Array.isArray(n.modelValue.value) ? g = n.modelValue.value.map((v) => {
        var y;
        return ((y = f(v)) == null ? void 0 : y.textContent) ?? "";
      }) : g = [((p = f(n.modelValue.value)) == null ? void 0 : p.textContent) ?? ""], g.filter(Boolean);
    }), s = M(() => o.value.length ? o.value.join(", ") : r.placeholder);
    return (g, d) => (u(), $(e(ce), {
      ref: e(a),
      as: t.as,
      "as-child": t.asChild,
      style: { pointerEvents: "none" },
      "data-placeholder": o.value.length ? void 0 : r.placeholder
    }, {
      default: c(() => [G(g.$slots, "default", {
        selectedLabel: o.value,
        modelValue: e(n).modelValue.value
      }, () => [j(N(s.value), 1)])]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "data-placeholder"
    ]));
  }
}), Ao = Io, Eo = /* @__PURE__ */ ne({
  __name: "SelectViewport",
  props: {
    nonce: {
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
    }
  },
  setup(t) {
    const r = t, { nonce: a } = it(r), l = Wl(a), n = ut(), o = n.position === "item-aligned" ? Ba() : void 0, { forwardRef: s, currentElement: g } = ue();
    ge(() => {
      n == null || n.onViewportChange(g.value);
    });
    const d = B(0);
    function f(p) {
      const v = p.currentTarget, { shouldExpandOnScrollRef: y, contentWrapper: h } = o ?? {};
      if (y != null && y.value && (h != null && h.value)) {
        const x = Math.abs(d.value - v.scrollTop);
        if (x > 0) {
          const z = window.innerHeight - $e * 2, D = Number.parseFloat(h.value.style.minHeight), E = Number.parseFloat(h.value.style.height), L = Math.max(D, E);
          if (L < z) {
            const m = L + x, C = Math.min(z, m), O = m - C;
            h.value.style.height = `${C}px`, h.value.style.bottom === "0px" && (v.scrollTop = O > 0 ? O : 0, h.value.style.justifyContent = "flex-end");
          }
        }
      }
      d.value = v.scrollTop;
    }
    return (p, v) => (u(), _(te, null, [i(e(ce), re({
      ref: e(s),
      "data-reka-select-viewport": "",
      role: "presentation"
    }, {
      ...p.$attrs,
      ...r
    }, {
      style: {
        position: "relative",
        flex: 1,
        overflow: "hidden auto"
      },
      onScroll: f
    }), {
      default: c(() => [G(p.$slots, "default")]),
      _: 3
    }, 16), i(e(ce), {
      as: "style",
      nonce: e(l)
    }, {
      default: c(() => [...v[0] || (v[0] = [j(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-select-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-select-viewport]::-webkit-scrollbar { display: none; } ", -1)])]),
      _: 1
    }, 8, ["nonce"])], 64));
  }
}), zo = Eo;
const [Oo, To] = /* @__PURE__ */ Se("SwitchRoot");
var Do = /* @__PURE__ */ ne({
  inheritAttrs: !1,
  __name: "SwitchRoot",
  props: {
    defaultValue: {
      type: null,
      required: !1
    },
    modelValue: {
      type: null,
      required: !1,
      default: void 0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    id: {
      type: String,
      required: !1
    },
    value: {
      type: String,
      required: !1,
      default: "on"
    },
    trueValue: {
      type: null,
      required: !1,
      default: () => !0
    },
    falseValue: {
      type: null,
      required: !1,
      default: () => !1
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
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: r }) {
    const a = t, l = r, { disabled: n } = it(a), o = lt(a, "modelValue", l, {
      defaultValue: a.defaultValue ?? a.falseValue,
      passive: a.modelValue === void 0
    }), s = M(() => o.value === a.trueValue);
    function g() {
      n.value || (o.value = s.value ? a.falseValue : a.trueValue);
    }
    const { forwardRef: d, currentElement: f } = ue(), p = Zt(f), v = dr(), y = M(() => {
      var x;
      return a.id && f.value ? (x = document.querySelector(`[for="${a.id}"]`)) == null ? void 0 : x.innerText : void 0;
    }), h = To({
      checked: s,
      toggleCheck: g,
      disabled: n
    });
    return Ut("switch", h, a, f), (x, z) => (u(), _(te, null, [i(e(ce), re({
      id: t.id,
      ref: e(d),
      role: "switch",
      type: t.as === "button" ? "button" : void 0,
      value: t.value,
      "aria-label": x.$attrs["aria-label"] || y.value,
      "aria-checked": s.value,
      "aria-required": t.required,
      "data-state": s.value ? "checked" : "unchecked",
      "data-disabled": e(n) ? "" : void 0,
      "as-child": t.asChild,
      as: t.as,
      disabled: e(vt)(e(n), a.as, a.asChild)
    }, {
      ...e(v),
      ...x.$attrs
    }, {
      onClick: g,
      onKeydown: lr(Ie(g, ["prevent"]), ["enter"])
    }), {
      default: c(() => [G(x.$slots, "default", {
        modelValue: e(o),
        checked: s.value
      })]),
      _: 3
    }, 16, [
      "id",
      "type",
      "value",
      "aria-label",
      "aria-checked",
      "aria-required",
      "data-state",
      "data-disabled",
      "as-child",
      "as",
      "disabled",
      "onKeydown"
    ]), e(p) && t.name ? (u(), $(e(ba), re({
      key: 0,
      type: "checkbox",
      name: t.name,
      disabled: e(n),
      required: t.required,
      value: t.value,
      checked: s.value
    }, e(v)), null, 16, [
      "name",
      "disabled",
      "required",
      "value",
      "checked"
    ])) : X("v-if", !0)], 64));
  }
}), Ro = Do, Fo = /* @__PURE__ */ ne({
  __name: "SwitchThumb",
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
    const r = Oo();
    return ue(), (a, l) => (u(), $(e(ce), {
      "data-state": e(r).checked.value ? "checked" : "unchecked",
      "data-disabled": e(r).disabled.value ? "" : void 0,
      "as-child": t.asChild,
      as: t.as
    }, {
      default: c(() => [G(a.$slots, "default")]),
      _: 3
    }, 8, [
      "data-state",
      "data-disabled",
      "as-child",
      "as"
    ]));
  }
}), No = Fo;
const fa = [
  ["path", { d: "M12.001 4.00101V20.001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M20.001 12.001L4.00098 12.001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Jt = [
  ["path", { d: "M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Pr = [
  ["path", { d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Vr = [
  ["path", { d: "M11 6H15.5C17.9853 6 20 8.01472 20 10.5C20 12.9853 17.9853 15 15.5 15H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M6.99998 12C6.99998 12 4.00001 14.2095 4 15C3.99999 15.7906 7 18 7 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Ho = [
  ["path", { d: "M17.9998 15C17.9998 15 13.5809 9.00001 11.9998 9C10.4187 8.99999 5.99985 15 5.99985 15", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Wo = [
  ["path", { d: "M9.5 8V14.5C9.5 15.8807 10.6193 17 12 17C13.3807 17 14.5 15.8807 14.5 14.5V6.5C14.5 4.01472 12.4853 2 10 2C7.51472 2 5.5 4.01472 5.5 6.5V15.5C5.5 19.0899 8.41015 22 12 22C15.5899 22 18.5 19.0899 18.5 15.5V6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Uo = [
  ["path", { d: "M16 2V6M8 2V6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M3 10H21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }]
], Ko = [
  ["path", { d: "M18.9905 19H19M18.9905 19C18.3678 19.6175 17.2393 19.4637 16.4479 19.4637C15.4765 19.4637 15.0087 19.6537 14.3154 20.347C13.7251 20.9374 12.9337 22 12 22C11.0663 22 10.2749 20.9374 9.68457 20.347C8.99128 19.6537 8.52349 19.4637 7.55206 19.4637C6.76068 19.4637 5.63218 19.6175 5.00949 19C4.38181 18.3776 4.53628 17.2444 4.53628 16.4479C4.53628 15.4414 4.31616 14.9786 3.59938 14.2618C2.53314 13.1956 2.00002 12.6624 2 12C2.00001 11.3375 2.53312 10.8044 3.59935 9.73817C4.2392 9.09832 4.53628 8.46428 4.53628 7.55206C4.53628 6.76065 4.38249 5.63214 5 5.00944C5.62243 4.38178 6.7556 4.53626 7.55208 4.53626C8.46427 4.53626 9.09832 4.2392 9.73815 3.59937C10.8044 2.53312 11.3375 2 12 2C12.6625 2 13.1956 2.53312 14.2618 3.59937C14.9015 4.23907 15.5355 4.53626 16.4479 4.53626C17.2393 4.53626 18.3679 4.38247 18.9906 5C19.6182 5.62243 19.4637 6.75559 19.4637 7.55206C19.4637 8.55858 19.6839 9.02137 20.4006 9.73817C21.4669 10.8044 22 11.3375 22 12C22 12.6624 21.4669 13.1956 20.4006 14.2618C19.6838 14.9786 19.4637 15.4414 19.4637 16.4479C19.4637 17.2444 19.6182 18.3776 18.9905 19Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M9 12.8929C9 12.8929 10.2 13.5447 10.8 14.5C10.8 14.5 12.6 10.75 15 9.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Ft = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M12 8V12L14 14", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Zo = [
  ["path", { d: "M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Go = [
  ["path", { d: "M12.0033 19.4056L9.88486 13.3197L9.88485 13.3197C9.08816 11.031 8.68981 9.88664 9.28857 9.28834C9.88733 8.69005 11.0326 9.08809 13.3231 9.88417L19.401 11.9966C20.6716 12.4382 21.3069 12.659 21.4441 13.0867C21.4819 13.2045 21.4949 13.329 21.4824 13.4521C21.4369 13.8989 20.8612 14.2464 19.7097 14.9415C18.9714 15.3872 18.6023 15.61 18.5039 15.9462C18.476 16.0414 18.4641 16.1405 18.4686 16.2396C18.4845 16.5896 18.7902 16.8935 19.4018 17.5012L21.4116 19.4988L21.4117 19.4988C21.7125 19.7979 21.863 19.9474 21.932 20.1147C22.0223 20.3335 22.0227 20.5792 21.9329 20.7983C21.8644 20.9657 21.7143 21.1157 21.4142 21.4155L21.4142 21.4156C21.1148 21.7147 20.9652 21.8642 20.7979 21.9328C20.5791 22.0224 20.3337 22.0224 20.1149 21.9328C19.9476 21.8642 19.7979 21.7147 19.4986 21.4156L19.4986 21.4155L17.4812 19.3998L17.4812 19.3998C16.8797 18.7987 16.5789 18.4982 16.2338 18.4802C16.1293 18.4747 16.0247 18.4875 15.9246 18.5179C15.594 18.6185 15.3745 18.9825 14.9355 19.7106L14.9355 19.7106C14.2491 20.8492 13.9059 21.4185 13.4653 21.4686C13.3353 21.4833 13.2037 21.4696 13.0796 21.4284C12.6588 21.2887 12.4403 20.661 12.0033 19.4056Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M10.8576 7.08329C11.0714 7.43808 11.5323 7.55239 11.8871 7.33861C12.2419 7.12483 12.3562 6.66392 12.1424 6.30913L10.8576 7.08329ZM6.30914 12.1424C6.66392 12.3562 7.12483 12.2419 7.33861 11.8871C7.55239 11.5323 7.43808 11.0714 7.08329 10.8576L6.30914 12.1424ZM5.75 8.5C5.75 6.98122 6.98123 5.75 8.5 5.75V4.25C6.15281 4.25 4.25 6.15279 4.25 8.5H5.75ZM8.5 5.75C9.49944 5.75 10.3752 6.28272 10.8576 7.08329L12.1424 6.30913C11.3999 5.07687 10.0469 4.25 8.5 4.25V5.75ZM7.08329 10.8576C6.28272 10.3752 5.75 9.49945 5.75 8.5H4.25C4.25 10.0469 5.07688 11.3999 6.30914 12.1424L7.08329 10.8576Z", fill: "currentColor", key: "1" }],
  ["path", { d: "M14.2515 8.13498C14.2778 8.54836 14.6342 8.86216 15.0476 8.83587C15.461 8.80958 15.7748 8.45316 15.7485 8.03979L14.2515 8.13498ZM8.04118 15.7485C8.45457 15.7747 8.81093 15.4608 8.83714 15.0475C8.86335 14.6341 8.54948 14.2777 8.1361 14.2515L8.04118 15.7485ZM2.75 8.50661C2.75 5.32733 5.32736 2.75 8.50664 2.75V1.25C4.49895 1.25 1.25 4.49889 1.25 8.50661H2.75ZM8.50664 2.75C11.561 2.75 14.0604 5.12926 14.2515 8.13498L15.7485 8.03979C15.5074 4.24925 12.3576 1.25 8.50664 1.25V2.75ZM8.1361 14.2515C5.12986 14.0609 2.75 11.5614 2.75 8.50661H1.25C1.25 12.358 4.25002 15.5081 8.04118 15.7485L8.1361 14.2515Z", fill: "currentColor", key: "2" }]
], Mt = [
  ["path", { d: "M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M9.5 11V17M14.5 11V17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Yo = [
  ["path", { d: "M16 6C16 6.55228 15.5523 7 15 7C14.4477 7 14 6.55228 14 6C14 5.44772 14.4477 5 15 5C15.5523 5 16 5.44772 16 6Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M10 6C10 6.55228 9.55228 7 9 7C8.44772 7 8 6.55228 8 6C8 5.44772 8.44772 5 9 5C9.55228 5 10 5.44772 10 6Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M16 18C16 18.5523 15.5523 19 15 19C14.4477 19 14 18.5523 14 18C14 17.4477 14.4477 17 15 17C15.5523 17 16 17.4477 16 18Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M16 12C16 12.5523 15.5523 13 15 13C14.4477 13 14 12.5523 14 12C14 11.4477 14.4477 11 15 11C15.5523 11 16 11.4477 16 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }],
  ["path", { d: "M10 18C10 18.5523 9.55228 19 9 19C8.44772 19 8 18.5523 8 18C8 17.4477 8.44772 17 9 17C9.55228 17 10 17.4477 10 18Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "4" }],
  ["path", { d: "M10 12C10 12.5523 9.55228 13 9 13C8.44772 13 8 12.5523 8 12C8 11.4477 8.44772 11 9 11C9.55228 11 10 11.4477 10 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "5" }]
], Jo = [
  ["path", { d: "M8 7L16 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M8 11L12 11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], ra = [
  ["path", { d: "M4 12L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M10 5C9.41016 4.39316 7.84027 2 7 2C6.15973 2 4.58984 4.39316 4 5M7 3L7 10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], va = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M21 15H3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M21 9H3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }]
], Xo = [
  ["path", { d: "M3 16L7.46967 11.5303C7.80923 11.1908 8.26978 11 8.75 11C9.23022 11 9.69077 11.1908 10.0303 11.5303L14 15.5M15.5 17L14 15.5M21 16L18.5303 13.5303C18.1908 13.1908 17.7302 13 17.25 13C16.7698 13 16.3092 13.1908 15.9697 13.5303L14 15.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15.5 8C15.7761 8 16 7.77614 16 7.5C16 7.22386 15.7761 7 15.5 7M15.5 8C15.2239 8 15 7.77614 15 7.5C15 7.22386 15.2239 7 15.5 7M15.5 8V7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M3.69797 19.7472C2.5 18.3446 2.5 16.2297 2.5 12C2.5 7.77027 2.5 5.6554 3.69797 4.25276C3.86808 4.05358 4.05358 3.86808 4.25276 3.69797C5.6554 2.5 7.77027 2.5 12 2.5C16.2297 2.5 18.3446 2.5 19.7472 3.69797C19.9464 3.86808 20.1319 4.05358 20.302 4.25276C21.5 5.6554 21.5 7.77027 21.5 12C21.5 16.2297 21.5 18.3446 20.302 19.7472C20.1319 19.9464 19.9464 20.1319 19.7472 20.302C18.3446 21.5 16.2297 21.5 12 21.5C7.77027 21.5 5.6554 21.5 4.25276 20.302C4.05358 20.1319 3.86808 19.9464 3.69797 19.7472Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Qo = [
  ["path", { d: "M11.5085 2.9903C7.02567 2.9903 4.78428 2.9903 3.39164 4.38238C1.99902 5.77447 1.99902 8.015 1.99902 12.4961C1.99902 16.9771 1.99902 19.2176 3.39164 20.6098C4.78428 22.0018 7.02567 22.0018 11.5085 22.0018C15.9912 22.0018 18.2326 22.0018 19.6253 20.6098C21.0179 19.2176 21.0179 16.9771 21.0179 12.4961V11.9958", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M4.99902 20.9898C9.209 16.2385 13.9402 9.93727 20.999 14.6632", stroke: "currentColor", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M17.9958 1.99829V10.0064M22.0014 5.97728L13.9902 5.99217", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], ei = [
  ["path", { d: "M5 21C9.20998 16.2487 13.9412 9.9475 21 14.6734", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M17 4.50012C17.4915 3.99442 18.7998 2.00012 19.5 2.00012M22 4.50012C21.5085 3.99442 20.2002 2.00012 19.5 2.00012M19.5 2.00012V10.0001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M20.9999 13C20.998 17.147 20.9472 19.2703 19.6088 20.6088C18.2175 22 15.9783 22 11.5 22C7.02166 22 4.78249 22 3.39124 20.6088C2 19.2175 2 16.9783 2 12.5C2 8.02166 2 5.78249 3.39124 4.39124C4.78249 3 7.02166 3 11.5 3C11.6699 3 14 3.00008 14 3.00008", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "2" }]
], ti = [
  ["path", { d: "M9.14339 10.691L9.35031 10.4841C11.329 8.50532 14.5372 8.50532 16.5159 10.4841C18.4947 12.4628 18.4947 15.671 16.5159 17.6497L13.6497 20.5159C11.671 22.4947 8.46279 22.4947 6.48405 20.5159C4.50532 18.5372 4.50532 15.329 6.48405 13.3503L6.9484 12.886", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M17.0516 11.114L17.5159 10.6497C19.4947 8.67095 19.4947 5.46279 17.5159 3.48405C15.5372 1.50532 12.329 1.50532 10.3503 3.48405L7.48405 6.35031C5.50532 8.32904 5.50532 11.5372 7.48405 13.5159C9.46279 15.4947 12.671 15.4947 14.6497 13.5159L14.8566 13.309", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "1" }]
], Mr = [
  ["path", { d: "M13.6177 21.367C13.1841 21.773 12.6044 22 12.0011 22C11.3978 22 10.8182 21.773 10.3845 21.367C6.41302 17.626 1.09076 13.4469 3.68627 7.37966C5.08963 4.09916 8.45834 2 12.0011 2C15.5439 2 18.9126 4.09916 20.316 7.37966C22.9082 13.4393 17.599 17.6389 13.6177 21.367Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15.5 11C15.5 12.933 13.933 14.5 12 14.5C10.067 14.5 8.5 12.933 8.5 11C8.5 9.067 10.067 7.5 12 7.5C13.933 7.5 15.5 9.067 15.5 11Z", stroke: "currentColor", strokeWidth: "1.5", key: "1" }]
], ai = [
  ["path", { d: "M21 12C21 11.1716 20.3284 10.5 19.5 10.5C18.6716 10.5 18 11.1716 18 12C18 12.8284 18.6716 13.5 19.5 13.5C20.3284 13.5 21 12.8284 21 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M13.5 12C13.5 11.1716 12.8284 10.5 12 10.5C11.1716 10.5 10.5 11.1716 10.5 12C10.5 12.8284 11.1716 13.5 12 13.5C12.8284 13.5 13.5 12.8284 13.5 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M6 12C6 11.1716 5.32843 10.5 4.5 10.5C3.67157 10.5 3 11.1716 3 12C3 12.8284 3.67157 13.5 4.5 13.5C5.32843 13.5 6 12.8284 6 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "2" }]
], Ia = [
  ["path", { d: "M6.00449 12.5V12M18.0045 12.5V12M12.0045 12.5V12M7.00449 12.5C7.00449 11.9477 6.55677 11.5 6.00449 11.5C5.4522 11.5 5.00449 11.9477 5.00449 12.5C5.00449 13.0523 5.4522 13.5 6.00449 13.5C6.55677 13.5 7.00449 13.0523 7.00449 12.5ZM19.0045 12.5C19.0045 11.9477 18.5568 11.5 18.0045 11.5C17.4522 11.5 17.0045 11.9477 17.0045 12.5C17.0045 13.0523 17.4522 13.5 18.0045 13.5C18.5568 13.5 19.0045 13.0523 19.0045 12.5ZM13.0045 12.5C13.0045 11.9477 12.5568 11.5 12.0045 11.5C11.4522 11.5 11.0045 11.9477 11.0045 12.5C11.0045 13.0523 11.4522 13.5 12.0045 13.5C12.5568 13.5 13.0045 13.0523 13.0045 12.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], ri = [
  ["path", { d: "M10.5 8H18.5M10.5 12H13M18.5 12H16M10.5 16H13M18.5 16H16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M7 7.5H6C4.11438 7.5 3.17157 7.5 2.58579 8.08579C2 8.67157 2 9.61438 2 11.5V18C2 19.3807 3.11929 20.5 4.5 20.5C5.88071 20.5 7 19.3807 7 18V7.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M16 3.5H11C10.07 3.5 9.60504 3.5 9.22354 3.60222C8.18827 3.87962 7.37962 4.68827 7.10222 5.72354C7 6.10504 7 6.57003 7 7.5V18C7 19.3807 5.88071 20.5 4.5 20.5H16C18.8284 20.5 20.2426 20.5 21.1213 19.6213C22 18.7426 22 17.3284 22 14.5V9.5C22 6.67157 22 5.25736 21.1213 4.37868C20.2426 3.5 18.8284 3.5 16 3.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], li = [
  ["path", { d: "M16.5 2V5M7.5 2V5M12 2V5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M13 3.5H11C7.70017 3.5 6.05025 3.5 5.02513 4.52513C4 5.55025 4 7.20017 4 10.5V15C4 18.2998 4 19.9497 5.02513 20.9749C6.05025 22 7.70017 22 11 22H13C16.2998 22 17.9497 22 18.9749 20.9749C20 19.9497 20 18.2998 20 15V10.5C20 7.20017 20 5.55025 18.9749 4.52512C17.9497 3.5 16.2998 3.5 13 3.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M8 15H12M8 11H16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Ha = [
  ["path", { d: "M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M19.75 16H17.25C16.6977 16 16.25 16.4477 16.25 17V19M16.25 19V22M16.25 19H19.25M4.25 22V19.5M4.25 19.5V16H6C6.9665 16 7.75 16.7835 7.75 17.75C7.75 18.7165 6.9665 19.5 6 19.5H4.25ZM10.25 16H11.75C12.8546 16 13.75 16.8954 13.75 18V20C13.75 21.1046 12.8546 22 11.75 22H10.25V16Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Xt = [
  ["path", { d: "M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], ni = [
  ["path", { d: "M2 14.0147V9.98528C2 8.75903 2 8.1459 2.22836 7.59459C2.45672 7.04328 2.89027 6.60973 3.75736 5.74264L5.74264 3.75736C6.60973 2.89027 7.04328 2.45672 7.59459 2.22836C8.1459 2 8.75903 2 9.98528 2H14.0147C15.241 2 15.8541 2 16.4054 2.22836C16.9567 2.45672 17.3903 2.89027 18.2574 3.75736L20.2426 5.74264C21.1097 6.60973 21.5433 7.04328 21.7716 7.59459C22 8.1459 22 8.75903 22 9.98528V14.0147C22 15.241 22 15.8541 21.7716 16.4054C21.5433 16.9567 21.1097 17.3903 20.2426 18.2574L18.2574 20.2426C17.3903 21.1097 16.9567 21.5433 16.4054 21.7716C15.8541 22 15.241 22 14.0147 22H9.98528C8.75903 22 8.1459 22 7.59459 21.7716C7.04328 21.5433 6.60973 21.1097 5.74264 20.2426L3.75736 18.2574C2.89027 17.3903 2.45672 16.9567 2.22836 16.4054C2 15.8541 2 15.241 2 14.0147Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "0" }]
], oi = [
  ["circle", { cx: "18", cy: "5", r: "3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["circle", { cx: "6", cy: "19", r: "3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M12 5H8.5C6.567 5 5 6.567 5 8.5C5 10.433 6.567 12 8.5 12H15.5C17.433 12 19 13.567 19 15.5C19 17.433 17.433 19 15.5 19H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Tt = [
  ["path", { d: "M15 2L15.5387 4.39157C15.9957 6.42015 17.5798 8.00431 19.6084 8.46127L22 9L19.6084 9.53873C17.5798 9.99569 15.9957 11.5798 15.5387 13.6084L15 16L14.4613 13.6084C14.0043 11.5798 12.4202 9.99569 10.3916 9.53873L8 9L10.3916 8.46127C12.4201 8.00431 14.0043 6.42015 14.4613 4.39158L15 2Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M7 12L7.38481 13.7083C7.71121 15.1572 8.84275 16.2888 10.2917 16.6152L12 17L10.2917 17.3848C8.84275 17.7112 7.71121 18.8427 7.38481 20.2917L7 22L6.61519 20.2917C6.28879 18.8427 5.15725 17.7112 3.70827 17.3848L2 17L3.70827 16.6152C5.15725 16.2888 6.28879 15.1573 6.61519 13.7083L7 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], ii = [
  ["path", { d: "M4 12C4 8.72077 4 7.08116 4.81382 5.91891C5.1149 5.48891 5.48891 5.1149 5.91891 4.81382C7.08116 4 8.72077 4 12 4C15.2792 4 16.9188 4 18.0811 4.81382C18.5111 5.1149 18.8851 5.48891 19.1862 5.91891C20 7.08116 20 8.72077 20 12C20 15.2792 20 16.9188 19.1862 18.0811C18.8851 18.5111 18.5111 18.8851 18.0811 19.1862C16.9188 20 15.2792 20 12 20C8.72077 20 7.08116 20 5.91891 19.1862C5.48891 18.8851 5.1149 18.5111 4.81382 18.0811C4 16.9188 4 15.2792 4 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }]
], Br = [
  ["path", { d: "M8 2H9.01472C10.241 2 10.8541 2 11.4054 2.22836C11.9567 2.45672 12.3903 2.89027 13.2574 3.75736L21.1262 11.6263C21.6841 12.1867 21.9982 12.9449 22 13.7357L22 13.75L22 13.7643C21.9982 14.5551 21.6841 15.3133 21.1262 15.8737L15.8737 21.1262C15.3133 21.6841 14.5551 21.9982 13.7643 22L13.75 22L13.7357 22C12.9449 21.9982 12.1867 21.6841 11.6263 21.1262L3.75736 13.2574C2.89027 12.3903 2.45672 11.9567 2.22836 11.4054C2 10.8541 2 10.241 2 9.01472V8C2 5.17157 2 3.75736 2.87868 2.87868C3.75736 2 5.17157 2 8 2Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M7.5 7.25V7.5M8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Wa = [
  ["path", { d: "M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C8.66873 3 5.76018 4.80989 4.20404 7.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M3 3V4.27816C3 6.47004 3 7.56599 3.70725 8.16512C4.4145 8.76425 5.49553 8.58408 7.6576 8.22373L9 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Ir = [
  ["path", { d: "M19.439 15.439C20.3636 14.5212 21.0775 13.6091 21.544 12.955C21.848 12.5287 22 12.3155 22 12C22 11.6845 21.848 11.4713 21.544 11.045C20.1779 9.12944 16.6892 5 12 5C11.0922 5 10.2294 5.15476 9.41827 5.41827M6.74742 6.74742C4.73118 8.1072 3.24215 9.94266 2.45604 11.045C2.15201 11.4713 2 11.6845 2 12C2 12.3155 2.15201 12.5287 2.45604 12.955C3.8221 14.8706 7.31078 19 12 19C13.9908 19 15.7651 18.2557 17.2526 17.2526", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M9.85786 10C9.32783 10.53 9 11.2623 9 12.0711C9 13.6887 10.3113 15 11.9289 15C12.7377 15 13.47 14.6722 14 14.1421", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M3 3L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Ar = [
  ["path", { d: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "1" }]
], Er = {
  __name: "Textarea",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    defaultValue: { type: [String, Number], required: !1 },
    modelValue: { type: [String, Number], required: !1 }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: r }) {
    const a = t, n = wl(a, "modelValue", r, {
      passive: !0,
      defaultValue: a.defaultValue
    });
    return (o, s) => Gt((u(), _("textarea", {
      "onUpdate:modelValue": s[0] || (s[0] = (g) => Sl(n) ? n.value = g : null),
      "data-slot": "textarea",
      class: oe(
        e(se)(
          "bg-input/50 border-transparent focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 resize-none rounded-2xl border px-3 py-3 text-base transition-[color,box-shadow,background-color] focus-visible:ring-3 aria-invalid:ring-3 md:text-sm flex field-sizing-content min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          a.class
        )
      )
    }, null, 2)), [
      [sr, e(n)]
    ]);
  }
};
var si = 0;
function Ua(t) {
  const r = /* @__PURE__ */ new Set();
  return {
    add: (a) => {
      r.add(a);
    },
    remove: (a) => {
      r.delete(a);
    },
    find(a) {
      const l = [];
      for (const n of r) {
        const o = t(n);
        o && (o === a || a.contains(o)) && l.push(n);
      }
      return l;
    },
    clear: () => {
      r.clear();
    }
  };
}
function ui(t) {
  const r = Ua((m) => m.element), a = Ua((m) => m.element()), l = /* @__PURE__ */ new WeakSet(), n = /* @__PURE__ */ new Map();
  let o = !1, s = !1;
  function g(m) {
    if (t.props.mode !== "popLayout") return;
    const C = m.el, O = C.offsetParent, K = O instanceof HTMLElement && O.offsetWidth || 0, Y = {
      height: C.offsetHeight || 0,
      width: C.offsetWidth || 0,
      top: C.offsetTop,
      left: C.offsetLeft,
      right: 0
    };
    Y.right = K - Y.width - Y.left;
    const R = t.props.anchorX === "left" ? `left: ${Y.left}px` : `right: ${Y.right}px`, Z = `pop-${si++}`;
    C.dataset.motionPopId = Z;
    const J = C.ownerDocument, T = J.createElement("style"), V = t.getNonce();
    V && (T.nonce = V), m.popStyle = T, J.head.appendChild(T), T.sheet && T.sheet.insertRule(`
    [data-motion-pop-id="${Z}"] {
      position: absolute !important;
      width: ${Y.width}px !important;
      height: ${Y.height}px !important;
      top: ${Y.top}px !important;
      ${R} !important;
      }
      `);
  }
  function d(m) {
    const C = m.popStyle;
    C && (m.popStyle = void 0, Al.render(() => {
      var O;
      (O = C.parentNode) == null || O.removeChild(C);
    }));
  }
  function f(m, C) {
    var K;
    let O = n.get(m);
    O ? O.done = C : (n.size === 0 && (o = !0, s = !1), O = {
      el: m,
      states: /* @__PURE__ */ new Set(),
      handlers: /* @__PURE__ */ new Set(),
      done: C,
      pending: 0,
      active: !0
    }, n.set(m, O), g(O));
    for (const Y of r.find(m))
      O.states.has(Y) || (O.states.add(Y), O.pending++, (((K = Y.getFeature("exit")) == null ? void 0 : K.exit()) ?? Promise.resolve()).then(() => p(O)));
    for (const Y of a.find(m))
      O.handlers.has(Y) || (O.handlers.add(Y), O.pending++, Promise.resolve(Y.onExit()).then(() => p(O)));
    O.pending === 0 && queueMicrotask(() => v(O));
  }
  function p(m) {
    m.active && (m.pending--, v(m));
  }
  function v(m) {
    m.active && m.pending === 0 && y(m);
  }
  function y(m) {
    m.active = !1, n.get(m.el) === m && n.delete(m.el), s = !0, d(m), m.states.forEach((C) => {
      C.getSnapshot(!1);
    }), m.done(), m.el.isConnected || m.states.forEach((C) => {
      C.unmount();
    }), E();
  }
  function h(m) {
    const C = n.get(m);
    C && x(C, !0);
  }
  function x(m, C) {
    m.active && (m.active = !1, n.get(m.el) === m && n.delete(m.el), d(m), C && m.handlers.forEach((O) => {
      var K;
      return (K = O.onEnter) == null ? void 0 : K.call(O);
    }), E());
  }
  function z(m, C) {
    l.add(m), h(m), r.find(m).forEach((O) => {
      var K;
      (K = O.getFeature("exit")) == null || K.reenter();
    }), C();
  }
  function D(m, C) {
    f(m, C);
  }
  function E() {
    if (!o || n.size > 0) return;
    const m = s;
    o = !1, s = !1, m && t.onAllComplete();
  }
  function L() {
    o = !1, s = !1;
    for (const m of Array.from(n.values()))
      x(m, !1), m.states.forEach((C) => {
        C.unmount();
      });
    n.clear(), r.clear(), a.clear();
  }
  return {
    register: r.add,
    unregister: r.remove,
    registerHandler: a.add,
    unregisterHandler: a.remove,
    isChild: (m) => l.has(m),
    enter: z,
    exit: D,
    dispose: L
  };
}
function di(t) {
  const r = El(), a = ui({
    props: t,
    getNonce: () => r.value.nonce,
    onAllComplete: () => {
      var o;
      return (o = t.onExitComplete) == null ? void 0 : o.call(t);
    }
  });
  let l = !1;
  const n = {
    get initial() {
      return l ? void 0 : t.initial;
    },
    get custom() {
      return t.custom;
    },
    register: a.register,
    unregister: a.unregister,
    registerHandler: a.registerHandler,
    unregisterHandler: a.unregisterHandler,
    isChild: a.isChild
  };
  return zl(n), ge(() => {
    l = !0;
  }), Ca(() => {
    a.dispose();
  }), {
    enter: a.enter,
    exit: a.exit
  };
}
var ci = /* @__PURE__ */ ne({
  name: "AnimatePresence",
  inheritAttrs: !0,
  __name: "AnimatePresence",
  props: {
    mode: { default: "sync" },
    initial: {
      type: Boolean,
      default: !0
    },
    as: {},
    custom: {},
    onExitComplete: {},
    anchorX: { default: "left" }
  },
  setup(t) {
    const r = t, { enter: a, exit: l } = di(r), n = M(() => r.mode !== "wait" ? { tag: r.as } : { mode: r.mode === "wait" ? "out-in" : void 0 });
    return (o, s) => (u(), $(Kt(t.mode === "wait" ? ql : $l), re(n.value, {
      appear: "",
      css: !1,
      onLeave: e(l),
      onEnter: e(a)
    }), {
      default: c(() => [G(o.$slots, "default")]),
      _: 3
    }, 16, ["onLeave", "onEnter"]));
  }
}), zr = ci;
const yt = "/admin/contributions/", de = {
  liste: yt,
  categories: `${yt}categories/`,
  nouveau: `${yt}nouveau/`,
  projet: (t) => `${yt}${t}/`,
  modifier: (t) => `${yt}modifier/${t}/`
};
function Ka(t) {
  const [r, a] = t.replace(/^\/admin\/contributions\/?/, "").split("/").filter(Boolean);
  return r === "categories" ? { page: "categories" } : r === "nouveau" ? { page: "formulaire", id: null } : r === "modifier" && /^\d+$/.test(a || "") ? { page: "formulaire", id: Number(a) } : /^\d+$/.test(r || "") ? { page: "projet", id: Number(r) } : { page: "liste" };
}
function _e(t) {
  const r = String((t == null ? void 0 : t.label) || (t == null ? void 0 : t.category) || t || "");
  return r.charAt(0).toUpperCase() + r.slice(1);
}
function ft(t) {
  const r = t == null ? void 0 : t.category_styles;
  if (!r) return {};
  try {
    return typeof r == "string" ? JSON.parse(r) : r;
  } catch {
    return {};
  }
}
function Ye(t, r = "") {
  var a, l;
  return ((l = (a = window.SecurityUtils) == null ? void 0 : a.safeColor) == null ? void 0 : l.call(a, ft(t).color, r)) || r;
}
function jt(t, r = "fa-solid fa-folder") {
  return window.normalizeIconClass ? window.normalizeIconClass(t == null ? void 0 : t.icon_class, r) : r;
}
const pi = {
  key: 2,
  class: "ml-4 flex list-disc flex-col gap-1"
}, Ct = {
  __name: "FieldError",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    errors: { type: Array, required: !1 }
  },
  setup(t) {
    const r = t, a = M(() => {
      if (!r.errors || r.errors.length === 0) return null;
      const l = [
        ...new Map(
          r.errors.filter(Boolean).map((n) => [typeof n == "string" ? n : n == null ? void 0 : n.message, n])
        ).values()
      ];
      return l.length === 1 && l[0] ? typeof l[0] == "string" ? l[0] : l[0].message : l.map(
        (n) => typeof n == "string" ? n : n == null ? void 0 : n.message
      );
    });
    return (l, n) => l.$slots.default || a.value ? (u(), _("div", {
      key: 0,
      role: "alert",
      "data-slot": "field-error",
      class: oe(e(se)("text-destructive text-sm font-normal", r.class))
    }, [
      l.$slots.default ? G(l.$slots, "default", {}, void 0, void 0, 0) : typeof a.value == "string" ? (u(), _(te, { key: 1 }, [
        j(N(a.value), 1)
      ], 64)) : Array.isArray(a.value) ? (u(), _("ul", pi, [
        (u(!0), _(te, null, fe(a.value, (o, s) => (u(), _("li", { key: s }, N(o), 1))), 128))
      ])) : X("", !0)
    ], 2)) : X("", !0);
  }
}, Or = {
  __name: "FieldGroup",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "field-group",
      class: oe(
        e(se)(
          "gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4 group/field-group @container/field-group flex w-full flex-col",
          r.class
        )
      )
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, fi = ["data-content"], vi = {
  key: 0,
  class: "text-muted-foreground px-2 relative mx-auto block w-fit bg-background",
  "data-slot": "field-separator-content"
}, Za = {
  __name: "FieldSeparator",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "field-separator",
      "data-content": !!a.$slots.default,
      class: oe(
        e(se)(
          "-my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2 relative",
          r.class
        )
      )
    }, [
      i(e(Ol), { class: "absolute inset-0 top-1/2" }),
      a.$slots.default ? (u(), _("span", vi, [
        G(a.$slots, "default")
      ])) : X("", !0)
    ], 10, fi));
  }
}, la = {
  __name: "Slider",
  props: {
    defaultValue: { type: Array, required: !1 },
    modelValue: { type: [Array, null], required: !1 },
    disabled: { type: Boolean, required: !1 },
    orientation: { type: String, required: !1 },
    dir: { type: String, required: !1 },
    inverted: { type: Boolean, required: !1 },
    min: { type: Number, required: !1 },
    max: { type: Number, required: !1 },
    step: { type: Number, required: !1 },
    minStepsBetweenThumbs: { type: Number, required: !1 },
    thumbAlignment: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    name: { type: String, required: !1 },
    required: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["update:modelValue", "valueCommit"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Ce(a, "class"), o = st(n, l);
    return (s, g) => (u(), $(e(mn), re({
      "data-slot": "slider",
      "data-vertical": a.orientation === "vertical" ? "" : void 0,
      class: e(se)(
        "data-vertical:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col",
        a.class
      )
    }, e(o)), {
      default: c(({ modelValue: d }) => [
        i(e(wn), {
          "data-slot": "slider-track",
          "data-horizontal": a.orientation !== "vertical" ? "" : void 0,
          "data-vertical": a.orientation === "vertical" ? "" : void 0,
          class: "bg-input/90 rounded-full data-horizontal:h-2 data-vertical:w-2 relative grow overflow-hidden data-horizontal:w-full data-vertical:h-full"
        }, {
          default: c(() => [
            i(e(hn), {
              "data-slot": "slider-range",
              "data-horizontal": a.orientation !== "vertical" ? "" : void 0,
              "data-vertical": a.orientation === "vertical" ? "" : void 0,
              class: "bg-primary absolute select-none data-horizontal:h-full data-vertical:w-full"
            }, null, 8, ["data-horizontal", "data-vertical"])
          ]),
          _: 1
        }, 8, ["data-horizontal", "data-vertical"]),
        (u(!0), _(te, null, fe(d, (f, p) => (u(), $(e(xn), {
          key: p,
          "data-slot": "slider-thumb",
          "data-vertical": a.orientation === "vertical" ? "" : void 0,
          class: "ring-black/10 not-dark:bg-clip-padding ring-1 h-4 w-6 rounded-full bg-white shadow-md transition-[color,box-shadow,background-color] hover:ring-4 hover:ring-ring/30 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-hidden data-vertical:h-6 data-vertical:w-4 block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50"
        }, null, 8, ["data-vertical"]))), 128))
      ]),
      _: 1
    }, 16, ["data-vertical", "class"]));
  }
}, mi = {
  __name: "Switch",
  props: {
    defaultValue: { type: null, required: !1 },
    modelValue: { type: null, required: !1 },
    disabled: { type: Boolean, required: !1 },
    id: { type: String, required: !1 },
    value: { type: String, required: !1 },
    trueValue: { type: Boolean, required: !1 },
    falseValue: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    name: { type: String, required: !1 },
    required: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    size: { type: String, required: !1, default: "default" }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Ce(a, "class", "size"), o = st(n, l);
    return (s, g) => (u(), $(e(Ro), re({
      "data-slot": "switch",
      "data-size": t.size
    }, e(o), {
      class: e(se)(
        "data-checked:bg-primary data-unchecked:bg-input/90 data-checked:border-primary border-2 data-unchecked:border-transparent focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 shrink-0 rounded-full focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-5 data-[size=default]:w-11 data-[size=sm]:h-4 data-[size=sm]:w-7 peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        a.class
      )
    }), {
      default: c((d) => [
        i(e(No), {
          "data-slot": "switch-thumb",
          class: "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full shadow-sm group-data-[size=default]/switch:h-4 group-data-[size=default]/switch:w-6 group-data-[size=sm]/switch:h-3 group-data-[size=sm]/switch:w-4 data-checked:translate-x-[calc(100%-8px)] data-unchecked:translate-x-0 not-dark:bg-clip-padding pointer-events-none block ring-0 transition-transform"
        }, {
          default: c(() => [
            G(s.$slots, "thumb", Re(Fe(d)))
          ]),
          _: 2
        }, 1024)
      ]),
      _: 3
    }, 16, ["data-size", "class"]));
  }
}, gi = { class: "flex items-start justify-between gap-4" }, yi = { class: "min-w-0 space-y-1" }, hi = ["id"], Aa = {
  __name: "ChampInterrupteur",
  props: /* @__PURE__ */ Pe({
    id: { type: String, required: !0 },
    libelle: { type: String, required: !0 },
    aide: { type: String, default: "" }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue");
    return (a, l) => (u(), _("div", gi, [
      k("div", yi, [
        i(e(cr), {
          for: t.id,
          class: "cursor-pointer"
        }, {
          default: c(() => [
            j(N(t.libelle), 1)
          ]),
          _: 1
        }, 8, ["for"]),
        t.aide ? (u(), _("p", {
          key: 0,
          id: `${t.id}-aide`,
          class: "text-xs leading-snug text-pretty text-muted-foreground"
        }, N(t.aide), 9, hi)) : X("", !0)
      ]),
      i(e(mi), {
        id: t.id,
        modelValue: r.value,
        "onUpdate:modelValue": l[0] || (l[0] = (n) => r.value = n),
        "aria-describedby": t.aide ? `${t.id}-aide` : void 0,
        class: "mt-0.5"
      }, null, 8, ["id", "modelValue", "aria-describedby"])
    ]));
  }
}, bi = { class: "px-6 pt-6 pb-4 pr-14" }, ki = { class: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6" }, Ci = {
  key: 0,
  class: "flex flex-wrap items-center gap-2 border-t px-6 py-4"
}, Tr = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "PanneauLateral",
  props: /* @__PURE__ */ Pe({
    titre: { type: String, required: !0 },
    sousTitre: { type: String, default: "" },
    large: { type: Boolean, default: !1 }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), a = t;
    return (l, n) => (u(), $(e(Fl), {
      open: r.value,
      "onUpdate:open": n[0] || (n[0] = (o) => r.value = o)
    }, {
      default: c(() => [
        i(e(Tl), re(l.$attrs, {
          side: "right",
          "aria-describedby": a.sousTitre ? void 0 : null,
          class: e(se)("w-full gap-0 p-0", a.large ? "sm:max-w-[640px]" : "sm:max-w-[520px]")
        }), {
          default: c(() => [
            k("div", bi, [
              i(e(Dl), { class: "font-heading text-xl leading-tight font-semibold tracking-tight text-balance" }, {
                default: c(() => [
                  j(N(a.titre), 1)
                ]),
                _: 1
              }),
              a.sousTitre ? (u(), $(e(Rl), {
                key: 0,
                class: "mt-1.5 text-pretty"
              }, {
                default: c(() => [
                  j(N(a.sousTitre), 1)
                ]),
                _: 1
              })) : X("", !0)
            ]),
            k("div", ki, [
              G(l.$slots, "default")
            ]),
            l.$slots.pied ? (u(), _("div", Ci, [
              G(l.$slots, "pied")
            ])) : X("", !0)
          ]),
          _: 3
        }, 16, ["aria-describedby", "class"])
      ]),
      _: 3
    }, 8, ["open"]));
  }
}), xi = { class: "space-y-3" }, _i = {
  key: 1,
  class: "grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1",
  role: "group",
  "aria-label": "Icônes"
}, wi = ["aria-pressed", "aria-label", "title", "onClick"], Si = {
  key: 2,
  class: "text-sm text-muted-foreground"
}, qi = {
  __name: "ChoixIcone",
  props: {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    var g;
    const r = Le(t, "modelValue"), { icones: a } = he("contexte"), l = B(""), n = B(((g = a.catalogue.find((d) => d.cls === r.value)) == null ? void 0 : g.cat) || a.groupes[0].id), o = a.groupes.map((d) => ({ valeur: d.id, libelle: d.label })), s = M(() => {
      const d = Da(l.value.trim());
      return d ? a.catalogue.filter((f) => Da([f.label, ...f.kw || []].join(" ")).includes(d)) : a.catalogue.filter((f) => f.cat === n.value);
    });
    return (d, f) => (u(), _("div", xi, [
      i(pr, {
        modelValue: l.value,
        "onUpdate:modelValue": f[0] || (f[0] = (p) => l.value = p),
        etiquette: "Chercher une icône",
        indication: "Chercher : vélo, arbre, école…"
      }, null, 8, ["modelValue"]),
      l.value.trim() ? X("", !0) : (u(), $(Pt, {
        key: 0,
        modelValue: n.value,
        "onUpdate:modelValue": f[1] || (f[1] = (p) => n.value = p),
        options: e(o),
        etiquette: "Familles d'icônes",
        "a-la-ligne": ""
      }, null, 8, ["modelValue", "options"])),
      s.value.length ? (u(), _("div", _i, [
        (u(!0), _(te, null, fe(s.value, (p) => (u(), _("button", {
          key: p.cls,
          type: "button",
          "aria-pressed": r.value === p.cls,
          "aria-label": p.label,
          title: p.label,
          class: oe([
            "flex h-11 items-center justify-center rounded-2xl text-base transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/30 active:translate-y-px",
            r.value === p.cls ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
          ]),
          onClick: (v) => r.value = p.cls
        }, [
          k("i", {
            class: oe(p.cls),
            "aria-hidden": "true"
          }, null, 2)
        ], 10, wi))), 128))
      ])) : (u(), _("p", Si, "Aucune icône pour « " + N(l.value.trim()) + " ». Essayez un mot plus courant : vélo, arbre, école, travaux.", 1))
    ]));
  }
}, $i = { class: "flex items-start gap-4" }, ji = { class: "inline-flex h-10 w-fit cursor-pointer items-center gap-3 rounded-3xl bg-input/50 pr-4 pl-1.5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30" }, Li = { class: "font-mono text-xs text-muted-foreground uppercase" }, Pi = {
  class: "grid grid-cols-2 gap-3",
  "aria-hidden": "true"
}, Vi = { class: "rounded-3xl bg-muted/50 p-3" }, Mi = {
  viewBox: "0 0 170 70",
  class: "h-14 w-full"
}, Bi = ["stroke", "stroke-width", "stroke-opacity", "stroke-dasharray"], Ii = { class: "rounded-3xl bg-muted/50 p-3" }, Ai = {
  viewBox: "0 0 140 90",
  class: "h-14 w-full"
}, Ei = ["stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "fill", "fill-opacity"], zi = { class: "flex justify-between" }, Oi = {
  id: "cat-weight-val",
  class: "text-xs text-muted-foreground tabular-nums"
}, Ti = { class: "flex justify-between" }, Di = {
  id: "cat-opacity-val",
  class: "text-xs text-muted-foreground tabular-nums"
}, Ri = {
  key: 0,
  id: "cat-fill-options",
  class: "space-y-6 rounded-3xl bg-muted/50 p-4"
}, Fi = { class: "inline-flex h-10 w-fit cursor-pointer items-center gap-3 rounded-3xl bg-background pr-4 pl-1.5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30" }, Ni = ["value"], Hi = { class: "font-mono text-xs text-muted-foreground uppercase" }, Wi = { class: "flex justify-between" }, Ui = {
  id: "cat-fill-opacity-val",
  class: "text-xs text-muted-foreground tabular-nums"
}, Ki = {
  key: 0,
  id: "cat-layers",
  class: "flex flex-wrap gap-2"
}, Zi = ["aria-pressed", "data-layer", "onClick"], Gi = {
  key: 1,
  class: "text-sm text-muted-foreground"
}, Ga = "#6366f1", Yi = {
  __name: "FormulaireCategorie",
  props: /* @__PURE__ */ Pe({
    categorie: { type: Object, default: null },
    // null : nouvelle catégorie
    categories: { type: Array, default: () => [] },
    couches: { type: Array, default: () => [] }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ Pe(["enregistre"], ["update:modelValue"]),
  setup(t, { emit: r }) {
    const a = Le(t, "modelValue"), l = t, n = r, { api: o, toast: s } = he("contexte"), g = [
      { valeur: "plein", libelle: "Plein", attrs: { class: "cat-dash-btn", "data-dash": "" } },
      { valeur: "8,4", libelle: "Tirets", attrs: { class: "cat-dash-btn", "data-dash": "8,4" } },
      { valeur: "2,5", libelle: "Points", attrs: { class: "cat-dash-btn", "data-dash": "2,5" } }
    ], d = B({}), f = B(""), p = B(!1);
    ie(a, (L) => {
      var C, O, K, Y, R;
      if (!L) return;
      const m = ft(l.categorie);
      d.value = {
        nom: l.categorie ? _e(l.categorie) : "",
        icone: l.categorie ? jt(l.categorie) : "fa-solid fa-folder",
        couleur: ((O = (C = window.SecurityUtils) == null ? void 0 : C.safeColor) == null ? void 0 : O.call(C, m.color, Ga)) || Ga,
        epaisseur: Number(m.weight) || 3,
        trait: m.dashArray || "plein",
        opacite: m.opacity ?? 0.8,
        remplir: !!m.fill,
        fond: ((Y = (K = window.SecurityUtils) == null ? void 0 : K.safeColor) == null ? void 0 : Y.call(K, m.fillColor, "")) || "",
        opaciteFond: m.fillOpacity ?? 0.3,
        couches: Array.isArray((R = l.categorie) == null ? void 0 : R.layers_to_display) ? [...l.categorie.layers_to_display] : []
      }, f.value = "";
    }, { immediate: !0 });
    const v = M(() => !!l.categorie), y = M(() => (d.value.nom || "").trim().toLowerCase()), h = M(() => d.value.fond || d.value.couleur), x = (L) => `${Math.round(L * 100)} %`, z = M(() => d.value.trait === "plein" ? void 0 : d.value.trait);
    ie(() => d.value.nom, () => {
      f.value = "";
    });
    function D(L) {
      d.value.couches = d.value.couches.includes(L) ? d.value.couches.filter((m) => m !== L) : [...d.value.couches, L];
    }
    async function E() {
      if (!y.value) {
        f.value = "Donnez un nom à la catégorie.";
        return;
      }
      if (l.categories.some((C) => {
        var O;
        return C.category === y.value && C.category !== ((O = l.categorie) == null ? void 0 : O.category);
      })) {
        f.value = "Une autre catégorie de l'espace porte déjà ce nom : choisissez-en un autre.";
        return;
      }
      const L = { ...ft(l.categorie), color: d.value.couleur, weight: d.value.epaisseur, opacity: d.value.opacite };
      d.value.trait !== "plein" ? L.dashArray = d.value.trait : delete L.dashArray, d.value.remplir ? Object.assign(L, { fill: !0, fillColor: h.value, fillOpacity: d.value.opaciteFond }) : (delete L.fill, delete L.fillColor, delete L.fillOpacity);
      const m = { category: y.value, icon_class: d.value.icone, layers_to_display: d.value.couches.length ? d.value.couches : null, category_styles: L };
      p.value = !0;
      try {
        let C;
        if (v.value)
          C = await o.updateCategory(l.categorie.category, m);
        else {
          const K = Math.max(0, ...l.categories.map((Y) => Y.display_order ?? 0));
          C = await o.createCategory({ ...m, display_order: K + 10 });
        }
        if (!(C != null && C.success)) throw new Error((C == null ? void 0 : C.error) || "la base a refusé l'enregistrement");
        const O = C.updatedContributions;
        s(v.value ? O ? `Catégorie renommée : ${O} projet${O > 1 ? "s la suivent" : " la suit"}` : "Catégorie enregistrée" : "Catégorie créée", "success"), a.value = !1, n("enregistre");
      } catch (C) {
        s(`La catégorie n'a pas pu être enregistrée : ${C.message}`, "error");
      } finally {
        p.value = !1;
      }
    }
    return (L, m) => (u(), $(Tr, {
      id: "cat-form-card",
      modelValue: a.value,
      "onUpdate:modelValue": m[10] || (m[10] = (C) => a.value = C),
      titre: v.value ? "Modifier la catégorie" : "Nouvelle catégorie",
      "sous-titre": v.value ? e(_e)(t.categorie) : "Elle range les projets sur la carte."
    }, {
      pied: c(() => [
        i(e(le), {
          variant: "ghost",
          class: "-ml-2 mr-auto",
          disabled: p.value,
          onClick: m[9] || (m[9] = (C) => a.value = !1)
        }, {
          default: c(() => [...m[25] || (m[25] = [
            j("Annuler", -1)
          ])]),
          _: 1
        }, 8, ["disabled"]),
        i(e(le), {
          id: "cat-form-submit",
          disabled: p.value,
          onClick: E
        }, {
          default: c(() => [
            j(N(p.value ? "Enregistrement…" : v.value ? "Enregistrer" : "Créer la catégorie"), 1)
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      default: c(() => [
        i(e(Or), null, {
          default: c(() => [
            k("div", $i, [
              k("span", {
                class: "mt-7 flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg text-white shadow-md",
                style: Ae({ background: d.value.couleur }),
                "aria-hidden": "true"
              }, [
                k("i", {
                  class: oe(d.value.icone)
                }, null, 2)
              ], 4),
              i(e(Me), {
                "data-invalid": f.value ? !0 : void 0,
                class: "min-w-0 flex-1"
              }, {
                default: c(() => [
                  i(e(Be), { for: "cat-name" }, {
                    default: c(() => [...m[11] || (m[11] = [
                      j("Nom", -1)
                    ])]),
                    _: 1
                  }),
                  i(e(Dt), {
                    id: "cat-name",
                    modelValue: d.value.nom,
                    "onUpdate:modelValue": m[0] || (m[0] = (C) => d.value.nom = C),
                    type: "text",
                    maxlength: "60",
                    autocomplete: "off",
                    "aria-invalid": !!f.value,
                    placeholder: "Ex. : Mobilité"
                  }, null, 8, ["modelValue", "aria-invalid"]),
                  f.value ? (u(), $(e(Ct), { key: 0 }, {
                    default: c(() => [
                      j(N(f.value), 1)
                    ]),
                    _: 1
                  })) : (u(), $(e(rt), { key: 1 }, {
                    default: c(() => [
                      j(N(v.value ? "Ses projets suivent un changement de nom." : "Affiché avec une majuscule, comme sur la carte."), 1)
                    ]),
                    _: 1
                  }))
                ]),
                _: 1
              }, 8, ["data-invalid"])
            ]),
            i(e(zt), { class: "gap-3" }, {
              default: c(() => [
                i(e(Ot), {
                  variant: "label",
                  class: "mb-0"
                }, {
                  default: c(() => [...m[12] || (m[12] = [
                    j("Icône", -1)
                  ])]),
                  _: 1
                }),
                i(qi, {
                  modelValue: d.value.icone,
                  "onUpdate:modelValue": m[1] || (m[1] = (C) => d.value.icone = C)
                }, null, 8, ["modelValue"])
              ]),
              _: 1
            }),
            i(e(Me), null, {
              default: c(() => [
                i(e(Be), { for: "cat-color" }, {
                  default: c(() => [...m[13] || (m[13] = [
                    j("Couleur", -1)
                  ])]),
                  _: 1
                }),
                k("label", ji, [
                  Gt(k("input", {
                    id: "cat-color",
                    "onUpdate:modelValue": m[2] || (m[2] = (C) => d.value.couleur = C),
                    type: "color",
                    class: "pastille-couleur"
                  }, null, 512), [
                    [sr, d.value.couleur]
                  ]),
                  k("span", Li, N(d.value.couleur), 1)
                ]),
                i(e(rt), null, {
                  default: c(() => [...m[14] || (m[14] = [
                    j("Celle du repère, des tracés et du bouton de la catégorie sur la carte.", -1)
                  ])]),
                  _: 1
                })
              ]),
              _: 1
            }),
            i(e(Za)),
            i(e(zt), null, {
              default: c(() => [
                i(e(Ot), null, {
                  default: c(() => [...m[15] || (m[15] = [
                    j("Tracés sur la carte", -1)
                  ])]),
                  _: 1
                }),
                k("div", Pi, [
                  k("div", Vi, [
                    (u(), _("svg", Mi, [
                      k("path", {
                        id: "cat-prev-line",
                        d: "M 12,50 C 35,20 55,65 80,38 S 130,18 158,42",
                        fill: "none",
                        "stroke-linecap": "round",
                        stroke: d.value.couleur,
                        "stroke-width": d.value.epaisseur,
                        "stroke-opacity": d.value.opacite,
                        "stroke-dasharray": z.value
                      }, null, 8, Bi)
                    ])),
                    m[16] || (m[16] = k("p", { class: "text-center text-xs text-muted-foreground" }, "Ligne", -1))
                  ]),
                  k("div", Ii, [
                    (u(), _("svg", Ai, [
                      k("path", {
                        id: "cat-prev-polygon",
                        d: "M 70,8 L 120,40 L 105,82 L 35,82 L 20,40 Z",
                        "stroke-linejoin": "round",
                        stroke: d.value.couleur,
                        "stroke-width": d.value.epaisseur,
                        "stroke-opacity": d.value.opacite,
                        "stroke-dasharray": z.value,
                        fill: d.value.remplir ? h.value : "none",
                        "fill-opacity": d.value.remplir ? d.value.opaciteFond : 0
                      }, null, 8, Ei)
                    ])),
                    m[17] || (m[17] = k("p", { class: "text-center text-xs text-muted-foreground" }, "Zone", -1))
                  ])
                ]),
                i(e(Me), null, {
                  default: c(() => [
                    k("div", zi, [
                      i(e(Be), { for: "cat-weight" }, {
                        default: c(() => [...m[18] || (m[18] = [
                          j("Épaisseur", -1)
                        ])]),
                        _: 1
                      }),
                      k("span", Oi, N(d.value.epaisseur) + " px", 1)
                    ]),
                    i(e(la), {
                      id: "cat-weight",
                      "model-value": [d.value.epaisseur],
                      min: 1,
                      max: 12,
                      step: 1,
                      "aria-label": "Épaisseur du trait",
                      "onUpdate:modelValue": m[3] || (m[3] = (C) => d.value.epaisseur = C[0])
                    }, null, 8, ["model-value"])
                  ]),
                  _: 1
                }),
                i(e(Me), null, {
                  default: c(() => [
                    i(e(Be), { as: "p" }, {
                      default: c(() => [...m[19] || (m[19] = [
                        j("Trait", -1)
                      ])]),
                      _: 1
                    }),
                    i(Pt, {
                      modelValue: d.value.trait,
                      "onUpdate:modelValue": m[4] || (m[4] = (C) => d.value.trait = C),
                      options: g,
                      etiquette: "Trait des lignes et des contours"
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                }),
                i(e(Me), null, {
                  default: c(() => [
                    k("div", Ti, [
                      i(e(Be), { for: "cat-opacity" }, {
                        default: c(() => [...m[20] || (m[20] = [
                          j("Opacité du trait", -1)
                        ])]),
                        _: 1
                      }),
                      k("span", Di, N(x(d.value.opacite)), 1)
                    ]),
                    i(e(la), {
                      id: "cat-opacity",
                      "model-value": [d.value.opacite],
                      min: 0.1,
                      max: 1,
                      step: 0.05,
                      "aria-label": "Opacité du trait",
                      "onUpdate:modelValue": m[5] || (m[5] = (C) => d.value.opacite = C[0])
                    }, null, 8, ["model-value"])
                  ]),
                  _: 1
                }),
                i(Aa, {
                  id: "cat-fill",
                  modelValue: d.value.remplir,
                  "onUpdate:modelValue": m[6] || (m[6] = (C) => d.value.remplir = C),
                  libelle: "Remplir les zones",
                  aide: "Une couleur de fond à l'intérieur des zones du projet."
                }, null, 8, ["modelValue"]),
                d.value.remplir ? (u(), _("div", Ri, [
                  i(e(Me), null, {
                    default: c(() => [
                      i(e(Be), { for: "cat-fill-color" }, {
                        default: c(() => [...m[21] || (m[21] = [
                          j("Couleur du fond", -1)
                        ])]),
                        _: 1
                      }),
                      k("label", Fi, [
                        k("input", {
                          id: "cat-fill-color",
                          value: h.value,
                          type: "color",
                          class: "pastille-couleur",
                          onInput: m[7] || (m[7] = (C) => d.value.fond = C.target.value)
                        }, null, 40, Ni),
                        k("span", Hi, N(h.value), 1)
                      ])
                    ]),
                    _: 1
                  }),
                  i(e(Me), null, {
                    default: c(() => [
                      k("div", Wi, [
                        i(e(Be), { for: "cat-fill-opacity" }, {
                          default: c(() => [...m[22] || (m[22] = [
                            j("Opacité du fond", -1)
                          ])]),
                          _: 1
                        }),
                        k("span", Ui, N(x(d.value.opaciteFond)), 1)
                      ]),
                      i(e(la), {
                        id: "cat-fill-opacity",
                        "model-value": [d.value.opaciteFond],
                        min: 0.05,
                        max: 1,
                        step: 0.05,
                        "aria-label": "Opacité du fond",
                        "onUpdate:modelValue": m[8] || (m[8] = (C) => d.value.opaciteFond = C[0])
                      }, null, 8, ["model-value"])
                    ]),
                    _: 1
                  })
                ])) : X("", !0)
              ]),
              _: 1
            }),
            i(e(Za)),
            i(e(zt), { class: "gap-3" }, {
              default: c(() => [
                i(e(Ot), { class: "mb-0" }, {
                  default: c(() => [...m[23] || (m[23] = [
                    j("Couches affichées avec la catégorie", -1)
                  ])]),
                  _: 1
                }),
                i(e(rt), null, {
                  default: c(() => [...m[24] || (m[24] = [
                    j("Quand on ouvre la catégorie sur la carte, ces couches s'affichent avec ses projets.", -1)
                  ])]),
                  _: 1
                }),
                t.couches.length ? (u(), _("div", Ki, [
                  (u(!0), _(te, null, fe(t.couches, (C) => (u(), _("button", {
                    key: C.name,
                    type: "button",
                    "aria-pressed": d.value.couches.includes(C.name),
                    "data-layer": C.name,
                    class: oe([
                      "adm-toggle-item inline-flex h-9 items-center gap-2 rounded-4xl px-3.5 text-sm font-medium transition-all outline-none select-none active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/30",
                      d.value.couches.includes(C.name) ? "active bg-primary text-primary-foreground shadow-sm" : "bg-input/50 hover:bg-input"
                    ]),
                    onClick: (O) => D(C.name)
                  }, [
                    k("i", {
                      class: oe([e(jt)({ icon_class: C.icon }, "fa-solid fa-layer-group"), "text-xs"]),
                      "aria-hidden": "true"
                    }, null, 2),
                    j(" " + N(C.name), 1)
                  ], 10, Zi))), 128))
                ])) : (u(), _("p", Gi, "L'espace n'a encore aucune couche."))
              ]),
              _: 1
            })
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["modelValue", "titre", "sous-titre"]));
  }
}, Ji = ["aria-busy"], Xi = {
  key: 0,
  class: "divide-y",
  "aria-hidden": "true"
}, Qi = { class: "flex-1 space-y-2" }, es = ["data-category"], ts = ["onClick"], as = { class: "adm-cat-card__name block truncate font-medium" }, rs = { class: "mt-0.5 flex flex-wrap items-center gap-x-3 text-[0.8rem] text-muted-foreground" }, ls = { key: 0 }, ns = {
  key: 1,
  class: "truncate"
}, os = {
  viewBox: "0 0 56 12",
  class: "hidden h-3 w-14 shrink-0 sm:block",
  "aria-hidden": "true"
}, is = ["stroke", "stroke-width", "stroke-dasharray"], ss = {
  class: "sr-only",
  "aria-live": "polite"
}, It = 72, us = {
  __name: "CategoriesProjets",
  setup(t, { expose: r }) {
    const { api: a, toast: l, confirm: n } = he("contexte"), o = B([]), s = B([]), g = B({}), d = B(!0), f = B(null), p = _t({ ouvert: !1, categorie: null }), v = B(""), y = B(null);
    async function h() {
      const [b, P] = await Promise.all([
        a.getCategories().catch(() => []),
        a.getLayers().catch(() => [])
      ]);
      o.value = b || [], s.value = P || [], d.value = !1;
      const F = await Promise.all(o.value.map((I) => a.listContributions({ category: I.category, page: 1, pageSize: 1 }).then((U) => U.count).catch(() => null)));
      g.value = Object.fromEntries(o.value.map((I, U) => [I.category, F[U]]));
    }
    ge(h);
    function x() {
      p.categorie = null, p.ouvert = !0;
    }
    function z(b) {
      p.categorie = b, p.ouvert = !0;
    }
    r({ nouvelle: x });
    const D = (b) => b == null ? "" : b === 0 ? "Aucun projet" : `${b} projet${b > 1 ? "s" : ""}`, E = (b) => Array.isArray(b.layers_to_display) ? b.layers_to_display.join(", ") : "", L = M(() => o.value.length);
    function m(b, P) {
      if (P < 0 || P >= o.value.length || b === P) return !1;
      const F = [...o.value], [I] = F.splice(b, 1);
      return F.splice(P, 0, I), o.value = F, v.value = `${_e(I)} : ${P + 1}e sur ${L.value}`, !0;
    }
    async function C() {
      const b = o.value.map((I, U) => ({ c: I, ordre: (U + 1) * 10 })).filter(({ c: I, ordre: U }) => I.display_order !== U);
      if (!b.length) return;
      const F = (await Promise.all(b.map(({ c: I, ordre: U }) => a.updateCategory(I.category, { display_order: U }).catch((ae) => ({ success: !1, error: ae.message }))))).find((I) => !(I != null && I.success));
      if (F) {
        l(`L'ordre n'a pas pu être enregistré : ${F.error || "la base l'a refusé"}. La liste reprend l'ordre en place : réessayez.`, "error"), await h();
        return;
      }
      b.forEach(({ c: I, ordre: U }) => {
        I.display_order = U;
      }), l("Ordre enregistré", "success");
    }
    let O = null, K = 0, Y = 0;
    function R() {
      const b = [...f.value.querySelectorAll("[data-category]")], P = b.findIndex((I) => {
        const U = I.getBoundingClientRect();
        return K >= U.top && K < U.bottom;
      }), F = P !== -1 ? P : K < b[0].getBoundingClientRect().top ? 0 : b.length - 1;
      m(o.value.findIndex((I) => I.category === y.value), F);
    }
    function Z() {
      const b = K < It ? -(It - K) / 6 : K > innerHeight - It ? (K - innerHeight + It) / 6 : 0;
      b && (scrollBy(0, b), R()), Y = requestAnimationFrame(Z);
    }
    function J(b) {
      b.pointerId === O && (K = b.clientY, R());
    }
    function T() {
      cancelAnimationFrame(Y), removeEventListener("pointermove", J), removeEventListener("pointerup", V), removeEventListener("pointercancel", V);
    }
    function V(b) {
      b.pointerId === O && (T(), y.value = null, C());
    }
    function w(b, P) {
      y.value || (b.preventDefault(), y.value = P.category, O = b.pointerId, K = b.clientY, addEventListener("pointermove", J), addEventListener("pointerup", V), addEventListener("pointercancel", V), Y = requestAnimationFrame(Z));
    }
    je(T);
    let H;
    function q(b, P) {
      const F = b.key === "ArrowUp" ? P - 1 : b.key === "ArrowDown" ? P + 1 : null;
      F != null && (b.preventDefault(), m(P, F) && (clearTimeout(H), H = setTimeout(C, 700)));
    }
    async function S(b) {
      const P = g.value[b.category];
      if (!await n({
        title: "Supprimer cette catégorie ?",
        message: P ? `« ${_e(b)} » sera supprimée. Ses ${D(P).toLowerCase()} restent enregistrés, mais la carte ne les range plus dans aucune catégorie : déplacez-les d'abord vers une autre catégorie pour qu'ils restent visibles.` : `« ${_e(b)} » sera supprimée. Aucun projet ne la porte.`,
        confirmLabel: "Supprimer",
        danger: !0
      })) return;
      const I = await a.deleteCategory(b.category).catch((U) => ({ success: !1, error: U.message }));
      if (!(I != null && I.success)) {
        l(`La catégorie n'a pas pu être supprimée : ${(I == null ? void 0 : I.error) || "la base l'a refusé"}`, "error");
        return;
      }
      l("Catégorie supprimée", "success"), await h();
    }
    return (b, P) => (u(), _("div", null, [
      P[3] || (P[3] = k("p", { class: "text-sm text-pretty text-muted-foreground" }, " Leur ordre est celui de la carte publique. Glissez une catégorie par sa poignée pour le changer. ", -1)),
      k("div", {
        class: "mt-5 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10",
        "aria-busy": d.value
      }, [
        d.value ? (u(), _("ul", Xi, [
          (u(), _(te, null, fe(4, (F) => k("li", {
            key: F,
            class: "flex items-center gap-4 px-4 py-4 sm:px-5"
          }, [
            i(e(ye), { class: "size-11 rounded-2xl" }),
            k("div", Qi, [
              i(e(ye), { class: "h-4 w-1/3" }),
              i(e(ye), { class: "h-3 w-1/5" })
            ])
          ])), 64))
        ])) : o.value.length ? (u(), _("ul", {
          key: 2,
          id: "cat-list",
          ref_key: "liste",
          ref: f,
          class: "divide-y"
        }, [
          (u(!0), _(te, null, fe(o.value, (F, I) => (u(), _("li", {
            key: F.category,
            "data-category": F.category,
            class: oe(["adm-cat-card group flex items-center gap-3 py-3 pr-3 pl-2 transition-colors sm:gap-4 sm:pr-5 sm:pl-3", y.value === F.category ? "relative z-[1] bg-muted shadow-lg" : "hover:bg-muted/40"])
          }, [
            i(e(le), {
              variant: "ghost",
              size: "icon-sm",
              class: oe(["adm-cat-card__drag touch-none text-muted-foreground", y.value === F.category ? "cursor-grabbing" : "cursor-grab"]),
              "aria-label": `Déplacer ${e(_e)(F)}, ${I + 1}e sur ${L.value}. Flèches haut et bas pour changer sa place.`,
              title: "Glisser pour changer l'ordre",
              onPointerdown: (U) => w(U, F),
              onKeydown: (U) => q(U, I)
            }, {
              default: c(() => [
                i(Q, { icone: e(Yo) }, null, 8, ["icone"])
              ]),
              _: 1
            }, 8, ["class", "aria-label", "onPointerdown", "onKeydown"]),
            k("span", {
              class: "adm-cat-card__icon flex size-11 shrink-0 items-center justify-center rounded-2xl text-base text-white shadow-sm",
              style: Ae({ background: e(Ye)(F, "#6B7280") }),
              "aria-hidden": "true"
            }, [
              k("i", {
                class: oe(e(jt)(F))
              }, null, 2)
            ], 4),
            k("button", {
              type: "button",
              class: "min-w-0 flex-1 text-left outline-none focus-visible:underline",
              onClick: (U) => z(F)
            }, [
              k("span", as, N(e(_e)(F)), 1),
              k("span", rs, [
                g.value[F.category] != null ? (u(), _("span", ls, N(D(g.value[F.category])), 1)) : X("", !0),
                E(F) ? (u(), _("span", ns, "Couches : " + N(E(F)), 1)) : X("", !0)
              ])
            ], 8, ts),
            (u(), _("svg", os, [
              k("line", {
                x1: "2",
                y1: "6",
                x2: "54",
                y2: "6",
                "stroke-linecap": "round",
                stroke: e(Ye)(F, "#6B7280"),
                "stroke-width": Math.min(Number(e(ft)(F).weight) || 3, 6),
                "stroke-dasharray": e(ft)(F).dashArray || void 0
              }, null, 8, is)
            ])),
            i(e(wa), null, {
              default: c(() => [
                i(e(xa), { "as-child": "" }, {
                  default: c(() => [
                    i(e(le), {
                      variant: "ghost",
                      size: "icon-sm",
                      "aria-label": `Actions de la catégorie ${e(_e)(F)}`
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Ia) }, null, 8, ["icone"])
                      ]),
                      _: 1
                    }, 8, ["aria-label"])
                  ]),
                  _: 2
                }, 1024),
                i(e(_a), {
                  align: "end",
                  class: "w-48"
                }, {
                  default: c(() => [
                    i(e(Te), {
                      "data-action": "edit",
                      onSelect: (U) => z(F)
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Xt) }, null, 8, ["icone"]),
                        P[1] || (P[1] = j(" Modifier", -1))
                      ]),
                      _: 1
                    }, 8, ["onSelect"]),
                    i(e(mr)),
                    i(e(Te), {
                      variant: "destructive",
                      "data-action": "delete",
                      onSelect: (U) => S(F)
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Mt) }, null, 8, ["icone"]),
                        P[2] || (P[2] = j(" Supprimer", -1))
                      ]),
                      _: 1
                    }, 8, ["onSelect"])
                  ]),
                  _: 2
                }, 1024)
              ]),
              _: 2
            }, 1024)
          ], 10, es))), 128))
        ], 512)) : (u(), $(fr, {
          key: 1,
          icone: e(Br),
          titre: "Aucune catégorie",
          texte: "Créez la première catégorie : elle donne aux projets leur icône et leur couleur sur la carte, et les range dans son panneau."
        }, null, 8, ["icone"]))
      ], 8, Ji),
      k("p", ss, N(v.value), 1),
      i(Yi, {
        modelValue: p.ouvert,
        "onUpdate:modelValue": P[0] || (P[0] = (F) => p.ouvert = F),
        categorie: p.categorie,
        categories: o.value,
        couches: s.value,
        onEnregistre: h
      }, null, 8, ["modelValue", "categorie", "categories", "couches"])
    ]));
  }
}, St = {
  __name: "Alert",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    variant: { type: null, required: !1 }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "alert",
      class: oe(e(se)(e(ds)({ variant: t.variant }), r.class)),
      role: "alert"
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, qt = {
  __name: "AlertDescription",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "alert-description",
      class: oe(
        e(se)(
          "text-muted-foreground text-sm text-balance md:text-pretty [&_p:not(:last-child)]:mb-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
          r.class
        )
      )
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, ds = jl(
  "grid gap-0.5 rounded-2xl border px-4 py-3 text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2.5 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*=size-])]:size-4 group/alert relative w-full",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive: "text-destructive bg-card *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current",
        // Open Projets : ce qui mérite l'attention sans être une erreur
        warning: "border-warning/25 bg-warning/5 text-warning *:data-[slot=alert-description]:text-foreground/80 *:[svg]:text-current"
      }
    },
    defaultVariants: { variant: "default" }
  }
), cs = ["data-size"], et = {
  __name: "Card",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    size: { type: String, required: !1, default: "default" }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "card",
      "data-size": t.size,
      class: oe(
        e(se)(
          "bg-card text-card-foreground ring-foreground/5 dark:ring-foreground/10 gap-6 overflow-hidden rounded-4xl py-6 text-sm shadow-md ring-1 has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4 *:[img:first-child]:rounded-t-4xl *:[img:last-child]:rounded-b-4xl group/card flex flex-col",
          r.class
        )
      )
    }, [
      G(a.$slots, "default")
    ], 10, cs));
  }
}, ct = {
  __name: "CardContent",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "card-content",
      class: oe(e(se)("px-6 group-data-[size=sm]/card:px-4", r.class))
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, ma = {
  __name: "CardDescription",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "card-description",
      class: oe(e(se)("text-muted-foreground text-sm", r.class))
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, tt = {
  __name: "CardHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), _("div", {
      "data-slot": "card-header",
      class: oe(
        e(se)(
          "gap-1.5 rounded-t-4xl px-6 group-data-[size=sm]/card:px-4 [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4 group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
          r.class
        )
      )
    }, [
      G(a.$slots, "default")
    ], 2));
  }
}, at = {
  __name: "CardTitle",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    as: { type: [String, Object], required: !1, default: "div" }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), $(e(ce), {
      as: t.as,
      "data-slot": "card-title",
      class: oe(e(se)("text-base font-medium font-heading", r.class))
    }, {
      default: c(() => [
        G(a.$slots, "default")
      ]),
      _: 3
    }, 8, ["as", "class"]));
  }
}, ps = {
  __name: "Progress",
  props: {
    modelValue: { type: [Number, null], required: !1, default: 0 },
    max: { type: Number, required: !1 },
    getValueLabel: { type: Function, required: !1 },
    getValueText: { type: Function, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class");
    return (l, n) => (u(), $(e(Wn), re({ "data-slot": "progress" }, e(a), {
      class: e(se)(
        "bg-muted h-3 rounded-full relative flex w-full items-center overflow-x-hidden",
        r.class
      )
    }), {
      default: c(() => [
        i(e(Kn), {
          "data-slot": "progress-indicator",
          class: "bg-primary size-full flex-1 transition-all",
          style: Ae(`transform: translateX(-${100 - (r.modelValue ?? 0)}%);`)
        }, null, 8, ["style"])
      ]),
      _: 1
    }, 16, ["class"]));
  }
};
function ga(t) {
  return t < 1024 * 1024 ? `${Math.max(1, Math.round(t / 1024))} Ko` : `${(t / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
function fs(t) {
  const r = B(""), a = () => {
    r.value && URL.revokeObjectURL(r.value);
  };
  return ie(() => Ll(t), (l) => {
    a(), r.value = l ? URL.createObjectURL(l) : "";
  }, { immediate: !0 }), je(a), r;
}
function Dr(t) {
  return !t || typeof t != "object" ? [] : t.type === "FeatureCollection" ? (t.features || []).filter((r) => r == null ? void 0 : r.geometry) : t.type === "Feature" ? t.geometry ? [t] : [] : t.type && t.coordinates ? [{ type: "Feature", geometry: t, properties: {} }] : t.type === "GeometryCollection" ? (t.geometries || []).map((r) => ({ type: "Feature", geometry: r, properties: {} })) : [];
}
const ya = (t) => ({ type: "FeatureCollection", features: t });
function Rr(t, r) {
  if (!t) return;
  const a = t.coordinates, l = (n) => {
    for (const o of n) r.push(o);
  };
  switch (t.type) {
    case "Point":
      r.push(a);
      break;
    case "MultiPoint":
    case "LineString":
      l(a);
      break;
    case "MultiLineString":
    case "Polygon":
      a.forEach(l);
      break;
    case "MultiPolygon":
      a.forEach((n) => n.forEach(l));
      break;
    case "GeometryCollection":
      (t.geometries || []).forEach((n) => Rr(n, r));
      break;
  }
}
function Ya(t) {
  const r = [];
  if (t.forEach((s) => Rr(s.geometry, r)), !r.length) return null;
  let [a, l, n, o] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
  for (const [s, g] of r)
    s < a && (a = s), s > n && (n = s), g < l && (l = g), g > o && (o = g);
  return [[a, l], [n, o]];
}
const vs = [
  { types: ["Point", "MultiPoint"], un: "point", plusieurs: "points" },
  { types: ["LineString", "MultiLineString"], un: "ligne", plusieurs: "lignes" },
  { types: ["Polygon", "MultiPolygon"], un: "zone", plusieurs: "zones" }
];
function ms(t) {
  const r = vs.map((a) => [a, t.filter((l) => {
    var n;
    return a.types.includes((n = l.geometry) == null ? void 0 : n.type);
  }).length]).filter(([, a]) => a > 0).map(([a, l]) => `${l} ${l > 1 ? a.plusieurs : a.un}`);
  return r.length <= 1 ? r[0] || "" : `${r.slice(0, -1).join(", ")} et ${r.at(-1)}`;
}
function pt(t) {
  var r, a;
  return ((a = (r = window.SecurityUtils) == null ? void 0 : r.sanitizeUrl) == null ? void 0 : a.call(r, t)) || "";
}
function Fr(t) {
  try {
    return /^https?:$/.test(new URL(String(t).trim()).protocol);
  } catch {
    return !1;
  }
}
const ht = (t) => (t == null ? void 0 : t.message) || (typeof t == "string" ? t : "erreur inconnue");
function Nr({ api: t, toast: r, confirm: a }) {
  return {
    async publier(l, n) {
      try {
        const o = await t.approveContribution(l.id, n);
        if (o != null && o.error) throw new Error(ht(o.error));
        return r(n ? "Projet publié sur la carte" : "Projet retiré de la carte", n ? "success" : "warning"), !0;
      } catch (o) {
        return r(n ? `Le projet n'a pas pu être publié : ${ht(o)}` : `Le projet n'a pas pu être retiré de la carte : ${ht(o)}`, "error"), !1;
      }
    },
    async supprimer(l) {
      if (!await a({
        title: "Supprimer ce projet ?",
        message: `« ${l.project_name || "Sans nom"} » sera supprimé définitivement, avec son image, son tracé, son article et ses documents.`,
        confirmLabel: "Supprimer",
        danger: !0
      })) return !1;
      try {
        const o = await t.deleteContribution(l.id);
        if ((o == null ? void 0 : o.success) === !1) throw new Error(ht(o.error));
        return r("Projet supprimé", "success"), !0;
      } catch (o) {
        return r(`Le projet n'a pas pu être supprimé : ${ht(o)}`, "error"), !1;
      }
    }
  };
}
const na = /* @__PURE__ */ new Map();
function Hr(t, r) {
  return r.isAdmin ? (na.has(r.city) || na.set(r.city, t.getUsers().then((a) => new Map(a.map((l) => [l.id, l.email]))).catch(() => /* @__PURE__ */ new Map())), na.get(r.city)) : Promise.resolve(/* @__PURE__ */ new Map());
}
function Nt(t, r, a) {
  var l;
  return t != null && t.created_by ? t.created_by === ((l = r.user) == null ? void 0 : l.id) ? "vous" : Pl(a == null ? void 0 : a.get(t.created_by)) : "";
}
function Ht(t, r) {
  var a;
  return t.isAdmin || !!(r != null && r.created_by) && r.created_by === ((a = t.user) == null ? void 0 : a.id);
}
function gs(t) {
  return !(t != null && t.ville) || !t.category_slug || !t.slug ? null : `/fiche/${encodeURIComponent(t.ville)}/${encodeURIComponent(t.category_slug)}/${encodeURIComponent(t.slug)}`;
}
const oa = /* @__PURE__ */ new Map();
function Wr(t, r) {
  return oa.has(r) || oa.set(r, Promise.all([
    t.getBranding().catch(() => null),
    t.getBasemaps().catch(() => [])
  ]).then(([a, l]) => ({ marque: a, fonds: l }))), oa.get(r);
}
function Ur(t) {
  return {
    centre: [parseFloat(t == null ? void 0 : t.center_lng) || 4.835, parseFloat(t == null ? void 0 : t.center_lat) || 45.764],
    zoom: parseFloat(t == null ? void 0 : t.zoom) || 12
  };
}
const ys = (t) => (t == null ? void 0 : t.message) || (typeof t == "string" ? t : "erreur inconnue");
async function Oe(t, r) {
  try {
    const a = await r();
    if (a != null && a.error) throw a.error;
    return a;
  } catch (a) {
    throw new Error(`${t} : ${ys(a)}`);
  }
}
const hs = (t) => {
  var r, a;
  return ((a = (r = window.SecurityUtils) == null ? void 0 : r.slugify) == null ? void 0 : a.call(r, t || "projet")) || "projet";
};
async function bs({ api: t, store: r }, a, l, n) {
  const { nom: o, categorie: s } = a, g = { description: a.description.trim() || null, official_url: a.lien.trim() || null };
  let d = l.id;
  d ? (await Oe("Les informations du projet n'ont pas pu être enregistrées", () => t.updateContribution(d, { project_name: o, category: s, ...g })), l.nom && l.nom !== o && await Oe("Les documents n'ont pas suivi le nouveau nom du projet", () => t.renameConsultationDossiers(d, o)), n("ligne", d)) : (d = await Oe("Le projet n'a pas pu être créé", async () => {
    const p = await t.createContributionRow(o, s, null, g.description, g.official_url, []);
    if (!p) throw new Error("la base n'a pas rendu le projet créé");
    return p;
  }), n("ligne", d)), a.traceChange && (await Oe("Le tracé n'a pas pu être enregistré", async () => {
    const p = JSON.stringify(ya(a.entites)), v = new File([p], `${hs(o)}.geojson`, { type: "application/geo+json" }), y = await t.uploadGeoJSON(v, s, o, d);
    return t.updateContribution(d, { geojson_url: y });
  }), n("trace"));
  const { couverture: f } = a;
  if (f.fichier || f.retiree) {
    const p = await Oe("L'image n'a pas pu être enregistrée", async () => {
      const v = f.fichier ? await t.uploadCover(f.fichier, s, o, d) : null, y = await t.updateContribution(d, { cover_url: v });
      if (y != null && y.error) throw y.error;
      return v;
    });
    n("couverture", p);
  }
  if (a.articleChange) {
    const p = a.article.trim(), v = await Oe("L'article n'a pas pu être enregistré", async () => {
      const y = p ? await t.uploadMarkdown(new Blob([p], { type: "text/markdown" }), s, o, d) : null, h = await t.updateContribution(d, { markdown_url: y });
      if (h != null && h.error) throw h.error;
      return y;
    });
    n("article", v);
  }
  for (const p of a.documents.retires)
    await Oe(`Le document « ${p.title || "Document"} » n'a pas pu être retiré`, async () => {
      if (!await t.deleteConsultationDossier(p.id)) throw new Error("la base l'a refusé");
    }), n("retire", p.id);
  for (const p of a.documents.nouveaux) {
    const v = p.titre.trim() || p.fichier.name.replace(/\.pdf$/i, "");
    await Oe(`Le document « ${v} » n'a pas pu être ajouté`, async () => {
      const y = await t.uploadConsultationPdf(p.fichier, s, o, d);
      return t.insertConsultationDossiers(o, s, [{ title: v, pdf_url: y }], d);
    }), n("document", p.cle);
  }
  return r.isAdmin && a.publier !== l.approuve && (await Oe(
    a.publier ? "Le projet est enregistré mais n'a pas pu être publié" : "Le projet est enregistré mais n'a pas pu être retiré de la carte",
    () => t.approveContribution(d, a.publier)
  ), n("publication", a.publier)), d;
}
const ks = { class: "inline-flex items-center gap-1.5" }, Qt = {
  __name: "RepereCategorie",
  props: {
    categorie: { type: Object, default: null },
    nom: { type: String, default: "" }
  },
  setup(t) {
    return (r, a) => (u(), _("span", ks, [
      k("span", {
        class: "size-2 shrink-0 rounded-full bg-muted-foreground",
        style: Ae(e(Ye)(t.categorie) ? { background: e(Ye)(t.categorie) } : null)
      }, null, 4),
      j(" " + N(e(_e)(t.categorie || t.nom)), 1)
    ]));
  }
}, Cs = ["src"], ea = {
  __name: "VignetteProjet",
  props: {
    image: { type: String, default: "" },
    categorie: { type: Object, default: null },
    class: { type: null, default: void 0 },
    grande: { type: Boolean, default: !1 }
  },
  setup(t) {
    const r = t, a = B(!0);
    ie(() => r.image, () => {
      a.value = !0;
    });
    const l = M(() => Ye(r.categorie, ""));
    return (n, o) => (u(), _("div", {
      class: oe(e(se)("relative shrink-0 overflow-hidden bg-muted", r.class))
    }, [
      t.image && a.value ? (u(), _("img", {
        key: 0,
        src: t.image,
        alt: "",
        loading: "lazy",
        class: "size-full object-cover",
        onError: o[0] || (o[0] = (s) => a.value = !1)
      }, null, 40, Cs)) : (u(), _("div", {
        key: 1,
        class: "flex size-full items-center justify-center text-muted-foreground",
        style: Ae(l.value ? { color: l.value, background: `color-mix(in oklab, ${l.value} 12%, transparent)` } : null),
        title: "Pas d'image de couverture"
      }, [
        k("i", {
          class: oe([e(jt)(t.categorie), t.grande ? "text-3xl" : "text-base"]),
          "aria-hidden": "true"
        }, null, 2)
      ], 4))
    ], 2));
  }
}, xs = { class: "overflow-hidden rounded-3xl bg-card shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10" }, _s = { class: "p-4" }, ws = {
  key: 1,
  class: "text-xs text-muted-foreground"
}, Ss = {
  key: 2,
  class: "mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground"
}, Kr = {
  __name: "ApercuCarte",
  props: {
    image: { type: String, default: "" },
    categorie: { type: Object, default: null },
    nomCategorie: { type: String, default: "" },
    nom: { type: String, default: "" },
    description: { type: String, default: "" }
  },
  setup(t) {
    return (r, a) => (u(), _("div", xs, [
      i(ea, {
        image: t.image,
        categorie: t.categorie,
        grande: "",
        class: "aspect-[16/9] w-full"
      }, null, 8, ["image", "categorie"]),
      k("div", _s, [
        t.categorie || t.nomCategorie ? (u(), $(Qt, {
          key: 0,
          categorie: t.categorie,
          nom: t.nomCategorie,
          class: "text-xs font-medium text-muted-foreground"
        }, null, 8, ["categorie", "nom"])) : (u(), _("p", ws, "Sans catégorie")),
        k("p", {
          class: oe(["mt-1.5 line-clamp-2 font-medium", t.nom.trim() ? "" : "text-muted-foreground"])
        }, N(t.nom.trim() || "Sans nom"), 3),
        t.description.trim() ? (u(), _("p", Ss, N(t.description), 1)) : X("", !0)
      ])
    ]));
  }
}, qs = {
  __name: "Spinner",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), $(e(Ne), {
      icon: e(Nl),
      "stroke-width": 2,
      role: "status",
      "aria-label": "Chargement",
      class: oe(e(se)("size-4 animate-spin", r.class))
    }, null, 8, ["icon", "class"]));
  }
}, $s = { class: "space-y-6" }, js = { class: "text-sm leading-relaxed text-pretty text-muted-foreground" }, Ls = { class: "rounded-3xl bg-muted/50 p-4" }, Ps = {
  key: 3,
  class: "flex items-center gap-3 rounded-3xl bg-muted/50 py-2 pr-2 pl-4"
}, Vs = {
  class: "flex-1 text-sm text-muted-foreground",
  "aria-live": "polite"
}, Ms = {
  key: 5,
  "aria-label": "Proposition de l'assistant",
  class: "rounded-3xl px-5 py-4 ring-1 ring-foreground/10"
}, Bs = ["innerHTML"], Is = {
  key: 1,
  class: "text-sm leading-relaxed text-pretty whitespace-pre-wrap"
}, As = { key: 6 }, Es = { class: "flex items-center gap-1.5 text-sm font-medium [&_svg]:size-4" }, zs = { class: "mt-2 space-y-1" }, Os = ["href"], Ts = {
  __name: "AssistantRedaction",
  props: /* @__PURE__ */ Pe({
    projet: { type: Object, required: !0 }
    // { nom, categorie, description, lien, article }
  }, {
    ouvert: { type: Boolean, default: !1 },
    ouvertModifiers: {},
    cible: { type: String, default: "description" },
    cibleModifiers: {}
  }),
  emits: /* @__PURE__ */ Pe(["inserer"], ["update:ouvert", "update:cible"]),
  setup(t, { emit: r }) {
    const a = Le(t, "ouvert"), l = Le(t, "cible"), n = t, o = r, { store: s, toast: g, confirm: d } = he("contexte"), f = B(!0), p = B("repos"), v = B(""), y = B([]), h = B(""), x = B("");
    let z = null;
    const D = [
      { valeur: "description", libelle: "Description" },
      { valeur: "article", libelle: "Article" }
    ], E = M(() => !!n.projet.nom.trim() && !!n.projet.categorie), L = M(() => Fr(n.projet.lien) ? n.projet.lien.trim() : ""), m = M(() => p.value === "recherche" || p.value === "redaction"), C = M(() => {
      const w = ["le nom", "la catégorie"];
      return L.value && w.push("le lien officiel"), l.value === "article" && n.projet.description.trim() && w.push("la description"), `${w.slice(0, -1).join(", ")} et ${w.at(-1)}`;
    }), O = M(() => v.value && p.value === "fini" ? "Proposer une autre version" : l.value === "description" ? "Proposer une description" : "Rédiger l'article");
    ie(l, () => {
      m.value || K();
    });
    function K() {
      v.value = "", x.value = "", y.value = [], h.value = "", p.value = "repos";
    }
    function Y(w) {
      return w.replace(/^[ \t]*(?!!)\[[^\]\n]+\]\(https?:\/\/[^)\n]+\)[ \t]*\n*/gm, "").replace(/\s*\(\[[^\]]*\]\(https?:\/\/[^)]+\)\)/g, "").replace(/\s*\[\d+\]/g, "").replace(/^\n+/, "").trim();
    }
    async function R() {
      if (l.value !== "article" || !v.value) {
        x.value = "";
        return;
      }
      try {
        await window.MarkdownUtils.loadDeps(), x.value = window.MarkdownUtils.renderMarkdown(v.value).html;
      } catch {
        x.value = "";
      }
    }
    async function Z() {
      var q, S;
      if (m.value || !E.value) return;
      K(), p.value = f.value ? "recherche" : "redaction", z = new AbortController();
      let w = "", H = "";
      try {
        const b = { "Content-Type": "application/json" }, P = (q = s.session) == null ? void 0 : q.access_token;
        P && (b.Authorization = `Bearer ${P}`);
        const F = await fetch("/api/ai-generate", {
          method: "POST",
          headers: b,
          signal: z.signal,
          body: JSON.stringify({
            project_name: n.projet.nom.trim(),
            category: n.projet.categorie,
            description: n.projet.description.trim(),
            official_url: L.value,
            city: s.city,
            target: l.value,
            web_search: f.value
          })
        });
        if (!F.ok) {
          const pe = await F.json().catch(() => ({}));
          throw new Error(pe.error || `le service a répondu ${F.status}`);
        }
        const I = F.body.getReader(), U = new TextDecoder();
        let ae = "";
        for (; ; ) {
          const { done: pe, value: be } = await I.read();
          if (pe) break;
          ae += U.decode(be, { stream: !0 });
          const ve = ae.split(`
`);
          ae = ve.pop() || "";
          for (const He of ve) {
            const ke = He.trim();
            if (!ke.startsWith("data: ") || ke === "data: [DONE]") continue;
            let me;
            try {
              me = JSON.parse(ke.slice(6));
            } catch {
              continue;
            }
            me.status === "searching" && (p.value = "recherche"), me.content && (p.value = "redaction", w += me.content, v.value = Y(w)), (S = me.sources) != null && S.length && (y.value = me.sources), me.error && (H = me.error);
          }
        }
        if (H && !w) throw new Error(H);
        p.value = "fini";
      } catch (b) {
        b.name === "AbortError" ? p.value = v.value ? "fini" : "repos" : (h.value = b.message || "erreur inconnue", p.value = "erreur");
      } finally {
        z = null, R();
      }
    }
    function J() {
      z == null || z.abort();
    }
    je(J);
    async function T() {
      try {
        await navigator.clipboard.writeText(v.value), g("Texte copié", "success");
      } catch {
        g("Le texte n'a pas pu être copié.", "error");
      }
    }
    async function V() {
      (l.value === "description" ? n.projet.description : n.projet.article).trim() && !await d({
        title: l.value === "description" ? "Remplacer la description ?" : "Remplacer l'article ?",
        message: l.value === "description" ? "La description actuelle du formulaire sera remplacée par celle de l'assistant." : "L'article actuel du formulaire sera remplacé par celui de l'assistant.",
        confirmLabel: "Remplacer"
      }) || (o("inserer", l.value, v.value), a.value = !1);
    }
    return (w, H) => (u(), $(Tr, {
      modelValue: a.value,
      "onUpdate:modelValue": H[2] || (H[2] = (q) => a.value = q),
      titre: "Assistant de rédaction",
      "sous-titre": "Il propose, vous relisez avant d'insérer."
    }, ur({
      default: c(() => [
        k("div", $s, [
          i(Pt, {
            modelValue: l.value,
            "onUpdate:modelValue": H[0] || (H[0] = (q) => l.value = q),
            options: D,
            etiquette: "Texte à rédiger"
          }, null, 8, ["modelValue"]),
          E.value ? (u(), _(te, { key: 1 }, [
            k("p", js, [
              j(" L'assistant s'appuie sur " + N(C.value) + " du projet. ", 1),
              t.projet.lien.trim() && !L.value ? (u(), _(te, { key: 0 }, [
                j(" Le lien officiel saisi n'est pas une adresse complète (https://…) : il n'est pas transmis.")
              ], 64)) : L.value ? X("", !0) : (u(), _(te, { key: 1 }, [
                j(" Ajoutez le lien officiel du projet pour un texte plus précis.")
              ], 64))
            ]),
            k("div", Ls, [
              i(Aa, {
                id: "cp-web",
                modelValue: f.value,
                "onUpdate:modelValue": H[1] || (H[1] = (q) => f.value = q),
                libelle: "Chercher sur le web",
                aide: "Il lit des pages publiques sur le projet avant d'écrire : plus lent, plus précis."
              }, null, 8, ["modelValue"])
            ])
          ], 64)) : (u(), $(e(St), {
            key: 0,
            variant: "warning"
          }, {
            default: c(() => [
              i(Q, { icone: e(wt) }, null, 8, ["icone"]),
              i(e(qt), null, {
                default: c(() => [...H[3] || (H[3] = [
                  k("p", null, "Donnez d'abord un nom et une catégorie au projet : l'assistant s'appuie dessus.", -1)
                ])]),
                _: 1
              })
            ]),
            _: 1
          })),
          m.value ? (u(), _("div", Ps, [
            i(e(qs), { class: "text-muted-foreground" }),
            k("p", Vs, N(p.value === "recherche" ? "Recherche sur le web…" : "Rédaction en cours…"), 1),
            i(e(le), {
              variant: "outline",
              size: "sm",
              onClick: J
            }, {
              default: c(() => [
                i(Q, { icone: e(ii) }, null, 8, ["icone"]),
                H[4] || (H[4] = j(" Arrêter", -1))
              ]),
              _: 1
            })
          ])) : (u(), $(e(le), {
            key: 2,
            size: "lg",
            variant: v.value ? "outline" : "default",
            class: "cp-generate w-full",
            disabled: !E.value,
            onClick: Z
          }, {
            default: c(() => [
              i(Q, { icone: e(Tt) }, null, 8, ["icone"]),
              j(" " + N(O.value), 1)
            ]),
            _: 1
          }, 8, ["variant", "disabled"])),
          p.value === "erreur" ? (u(), $(e(St), {
            key: 4,
            variant: "destructive"
          }, {
            default: c(() => [
              i(Q, { icone: e(wt) }, null, 8, ["icone"]),
              i(e(qt), null, {
                default: c(() => [
                  k("p", null, "La rédaction n'a pas abouti : " + N(h.value), 1)
                ]),
                _: 1
              })
            ]),
            _: 1
          })) : X("", !0),
          v.value ? (u(), _("section", Ms, [
            x.value ? (u(), _("div", {
              key: 0,
              class: "article-projet",
              innerHTML: x.value
            }, null, 8, Bs)) : (u(), _("p", Is, N(v.value), 1))
          ])) : X("", !0),
          y.value.length && !m.value ? (u(), _("div", As, [
            k("h3", Es, [
              i(Q, { icone: e(va) }, null, 8, ["icone"]),
              H[5] || (H[5] = j(" Pages consultées", -1))
            ]),
            k("ul", zs, [
              (u(!0), _(te, null, fe(y.value, (q) => (u(), _("li", {
                key: q.url
              }, [
                k("a", {
                  href: e(pt)(q.url),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  class: "block truncate text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                }, N(q.title || q.url), 9, Os)
              ]))), 128))
            ])
          ])) : X("", !0)
        ])
      ]),
      _: 2
    }, [
      v.value && !m.value ? {
        name: "pied",
        fn: c(() => [
          i(e(le), {
            variant: "ghost",
            class: "-ml-2 mr-auto",
            onClick: T
          }, {
            default: c(() => [
              i(Q, { icone: e(Zo) }, null, 8, ["icone"]),
              H[6] || (H[6] = j(" Copier", -1))
            ]),
            _: 1
          }),
          i(e(le), {
            class: "cp-insert",
            onClick: V
          }, {
            default: c(() => [
              j(N(l.value === "description" ? "Insérer la description" : "Insérer l'article"), 1)
            ]),
            _: 1
          })
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["modelValue"]));
  }
}, Ds = { class: "mb-1.5 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground [&_svg]:size-5" }, Rs = { class: "text-sm font-medium" }, Fs = {
  key: 0,
  class: "max-w-md text-xs text-pretty text-muted-foreground"
}, Zr = {
  __name: "ZoneDepot",
  props: {
    icone: { type: [Array, Object], required: !0 },
    titre: { type: String, required: !0 },
    texte: { type: String, default: "" }
  },
  emits: ["choisir", "deposer"],
  setup(t, { emit: r }) {
    const a = r, l = B(!1);
    function n(o) {
      var g, d;
      l.value = !1;
      const s = (d = (g = o.dataTransfer) == null ? void 0 : g.files) == null ? void 0 : d[0];
      s && a("deposer", s);
    }
    return (o, s) => (u(), _("button", {
      type: "button",
      class: oe([
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-3xl border-2 border-dashed px-6 py-9 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        l.value ? "border-primary/60 bg-primary/5" : "border-border hover:border-foreground/20 hover:bg-muted/50"
      ]),
      onClick: s[0] || (s[0] = (g) => a("choisir")),
      onDragover: s[1] || (s[1] = Ie((g) => l.value = !0, ["prevent"])),
      onDragleave: s[2] || (s[2] = (g) => l.value = !1),
      onDrop: Ie(n, ["prevent"])
    }, [
      k("span", Ds, [
        i(Q, { icone: t.icone }, null, 8, ["icone"])
      ]),
      k("span", Rs, N(t.titre), 1),
      t.texte ? (u(), _("span", Fs, N(t.texte), 1)) : X("", !0)
    ], 34));
  }
}, Ns = {
  id: "cw-loc-file",
  class: "mt-4"
}, Hs = {
  key: 0,
  id: "cw-geojson-result",
  class: "flex items-center gap-3 rounded-2xl bg-muted/50 py-2 pr-2 pl-2.5"
}, Ws = { class: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg]:size-4" }, Us = { class: "min-w-0 flex-1" }, Ks = {
  id: "cw-geojson-name",
  class: "truncate text-sm font-medium"
}, Zs = {
  id: "cw-geojson-meta",
  class: "text-[0.8rem] text-muted-foreground"
}, Gs = {
  id: "cw-loc-draw",
  class: "mt-4"
}, Ys = {
  key: 0,
  class: "pointer-events-none absolute top-4 left-1/2 z-[1] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-background/95 px-3.5 py-1.5 text-sm font-medium shadow-md ring-1 ring-foreground/5 [&_svg]:size-4 [&_svg]:shrink-0"
}, Js = {
  key: 0,
  id: "cw-draw-toolbar",
  class: "mt-3 flex min-h-10 flex-wrap items-center gap-2"
}, Xs = {
  class: "flex gap-1.5",
  role: "group",
  "aria-label": "Outils de dessin"
}, Qs = {
  key: 0,
  class: "ml-auto flex items-center gap-1"
}, eu = { class: "mr-1 text-sm text-muted-foreground" }, tu = {
  class: "flex-1 text-sm text-muted-foreground",
  "aria-live": "polite"
}, au = { class: "font-semibold text-foreground" }, ru = {
  __name: "CarteTrace",
  props: /* @__PURE__ */ Pe({
    espace: { type: Object, required: !0 },
    // { centre, zoom, fonds, fondVille }
    couleur: { type: String, default: "#0B0B0C" },
    invalide: { type: Boolean, default: !1 }
  }, {
    modelValue: { type: Array, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), a = t, { toast: l, carte: n } = he("contexte"), o = La(), s = {
      marker: { libelle: "Point", icone: Mr, consigne: "Cliquez sur la carte pour poser le point." },
      line: { libelle: "Ligne", icone: oi, minimum: 2 },
      polygon: { libelle: "Zone", icone: ni, minimum: 3 }
    }, g = B("draw"), d = B(null), f = B([]), p = B(null), v = B(null), y = B(null);
    let h = null;
    const x = [
      { valeur: "draw", libelle: "Dessiner", icone: Xt, attrs: { "data-mode": "draw", class: "cw-loc-toggle__btn" } },
      { valeur: "file", libelle: "Importer un fichier", icone: ra, attrs: { "data-mode": "file", class: "cw-loc-toggle__btn" } }
    ], z = M(() => ms(r.value)), D = M(() => d.value && d.value !== "marker" && f.value.length >= s[d.value].minimum), E = M(() => {
      if (!d.value) return "";
      if (d.value === "marker") return s.marker.consigne;
      const I = s[d.value].minimum;
      return f.value.length ? f.value.length < I ? `${f.value.length} point${f.value.length > 1 ? "s" : ""} posé${f.value.length > 1 ? "s" : ""}, il en faut au moins ${I}.` : `${f.value.length} points posés. Double-cliquez sur le dernier, ou cliquez sur Terminer.` : "Cliquez sur la carte pour poser le premier point.";
    }), L = {
      "CooperativeGesturesHandler.WindowsHelpText": "Ctrl et la molette pour zoomer",
      "CooperativeGesturesHandler.MacHelpText": "⌘ et la molette pour zoomer",
      "CooperativeGesturesHandler.MobileHelpText": "Deux doigts pour déplacer la carte",
      "NavigationControl.ZoomIn": "Zoomer",
      "NavigationControl.ZoomOut": "Dézoomer",
      "AttributionControl.ToggleAttribution": "Sources de la carte"
    }, m = { type: "FeatureCollection", features: [] };
    function C() {
      if (!(h != null && h.getSource("trace"))) return;
      h.getSource("trace").setData(ya(r.value));
      const I = f.value, U = I.map((ae) => ({ type: "Feature", geometry: { type: "Point", coordinates: ae }, properties: {} }));
      I.length >= 2 && U.push({ type: "Feature", geometry: { type: "LineString", coordinates: d.value === "polygon" && I.length >= 3 ? [...I, I[0]] : I }, properties: {} }), h.getSource("encours").setData(ya(U));
    }
    function O(I = r.value, U = !0) {
      const ae = Ya(I);
      ae && h && h.fitBounds(ae, { padding: 56, maxZoom: 17, duration: U ? 600 : 0 });
    }
    function K() {
      h != null && h.getLayer("trace-ligne") && (h.setPaintProperty("trace-surface", "fill-color", a.couleur), h.setPaintProperty("trace-ligne", "line-color", a.couleur), h.setPaintProperty("trace-point", "circle-color", a.couleur), h.setPaintProperty("encours-ligne", "line-color", a.couleur), h.setPaintProperty("encours-point", "circle-stroke-color", a.couleur));
    }
    let Y = null;
    function R(I) {
      return Y = n.pickBasemap(a.espace.fonds, { preferred: a.espace.fondVille, theme: I }), n.styleForBasemap(Y);
    }
    let Z = !0;
    function J() {
      h.getSource("trace") || (h.addSource("trace", { type: "geojson", data: m }), h.addSource("encours", { type: "geojson", data: m }), h.addLayer({ id: "trace-surface", type: "fill", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["Polygon", "MultiPolygon"]]], paint: { "fill-color": a.couleur, "fill-opacity": 0.18 } }), h.addLayer({ id: "trace-ligne", type: "line", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["LineString", "MultiLineString", "Polygon", "MultiPolygon"]]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": a.couleur, "line-width": 3.5 } }), h.addLayer({ id: "trace-point", type: "circle", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["Point", "MultiPoint"]]], paint: { "circle-radius": 7, "circle-color": a.couleur, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2.5 } }), h.addLayer({ id: "encours-ligne", type: "line", source: "encours", filter: ["==", ["geometry-type"], "LineString"], paint: { "line-color": a.couleur, "line-width": 2.5, "line-dasharray": [2, 1.5] } }), h.addLayer({ id: "encours-point", type: "circle", source: "encours", filter: ["==", ["geometry-type"], "Point"], paint: { "circle-radius": 5, "circle-color": "#ffffff", "circle-stroke-color": a.couleur, "circle-stroke-width": 2.5 } }), C(), Z && (Z = !1, O(r.value, !1)));
    }
    ge(() => {
      if (!window.maplibregl) {
        l("La carte n'a pas pu se charger : rechargez la page, ou importez un fichier.", "error"), g.value = "file";
        return;
      }
      h = new window.maplibregl.Map({
        container: v.value,
        style: R(o.value),
        center: a.espace.centre,
        zoom: a.espace.zoom,
        attributionControl: !1,
        cooperativeGestures: !0,
        doubleClickZoom: !1,
        locale: L
      }), h.addControl(new window.maplibregl.NavigationControl({ showCompass: !1 }), "bottom-right"), h.addControl(new window.maplibregl.AttributionControl({ compact: !0 }), "bottom-left"), h.on("style.load", J), h.on("click", (I) => {
        if (!d.value) return;
        const U = [I.lngLat.lng, I.lngLat.lat];
        if (d.value === "marker") {
          r.value = [...r.value, { type: "Feature", geometry: { type: "Point", coordinates: U }, properties: {} }], d.value = null;
          return;
        }
        f.value = [...f.value, U];
      }), h.on("dblclick", () => {
        d.value !== "line" && d.value !== "polygon" || (f.value = f.value.slice(0, -1), D.value && V());
      });
    }), je(() => {
      h == null || h.remove(), h = null;
    }), ie([r, f], C), ie(() => a.couleur, K), ie(d, (I) => {
      h && (h.getCanvas().style.cursor = I ? "crosshair" : "");
    }), ie(o, (I) => {
      const U = Y, ae = R(I);
      h && Y !== U && h.setStyle(ae);
    });
    function T(I) {
      f.value.length && V(), d.value = I;
    }
    function V() {
      const I = f.value;
      d.value === "line" && I.length >= 2 ? r.value = [...r.value, { type: "Feature", geometry: { type: "LineString", coordinates: I }, properties: {} }] : d.value === "polygon" && I.length >= 3 && (r.value = [...r.value, { type: "Feature", geometry: { type: "Polygon", coordinates: [[...I, I[0]]] }, properties: {} }]), f.value = [], d.value = null;
    }
    function w() {
      f.value = [], d.value = null;
    }
    function H() {
      f.value = f.value.slice(0, -1);
    }
    function q() {
      r.value = r.value.slice(0, -1);
    }
    function S() {
      r.value = [], p.value = null, w();
    }
    function b(I) {
      d.value && (I.key === "Escape" && (I.stopPropagation(), w()), I.key === "Enter" && D.value && (I.preventDefault(), V()));
    }
    function P(I) {
      if (!I) return;
      if (!/\.(geo)?json$/i.test(I.name)) {
        l("Le fichier doit être un GeoJSON (.geojson ou .json).", "error");
        return;
      }
      const U = new FileReader();
      U.onload = () => {
        let ae = [];
        try {
          ae = Dr(JSON.parse(U.result));
        } catch {
          l("Ce fichier n'est pas un GeoJSON lisible.", "error");
          return;
        }
        if (!ae.length) {
          l("Ce fichier ne contient aucun tracé.", "error");
          return;
        }
        const pe = Ya(ae);
        if (!pe || pe.flat().some((be, ve) => Math.abs(be) > (ve % 2 ? 90 : 180))) {
          l("Les coordonnées de ce fichier ne sont pas en degrés. Exportez-le en GeoJSON WGS 84 (EPSG:4326) depuis votre logiciel de cartographie.", "error");
          return;
        }
        w(), r.value = ae, p.value = { nom: I.name }, O(ae);
      }, U.readAsText(I);
    }
    function F() {
      p.value = null, r.value = [];
    }
    return (I, U) => (u(), _("div", { onKeydown: b }, [
      i(Pt, {
        modelValue: g.value,
        "onUpdate:modelValue": U[0] || (U[0] = (ae) => g.value = ae),
        options: x,
        etiquette: "Façon de donner l'emplacement",
        class: "cw-loc-toggle"
      }, null, 8, ["modelValue"]),
      Gt(k("div", Ns, [
        p.value ? (u(), _("div", Hs, [
          k("span", Ws, [
            i(Q, { icone: e(ra) }, null, 8, ["icone"])
          ]),
          k("div", Us, [
            k("p", Ks, N(p.value.nom), 1),
            k("p", Zs, N(z.value) + ", visible sur la carte ci-dessous", 1)
          ]),
          i(e(le), {
            id: "cw-geojson-remove",
            variant: "ghost",
            size: "icon-sm",
            "aria-label": "Retirer le fichier et son tracé",
            title: "Retirer le fichier",
            onClick: F
          }, {
            default: c(() => [
              i(Q, { icone: e(ca) }, null, 8, ["icone"])
            ]),
            _: 1
          })
        ])) : (u(), $(Zr, {
          key: 1,
          id: "cw-geojson-drop",
          icone: e(ra),
          titre: "Déposez un fichier GeoJSON, ou cliquez pour le choisir",
          texte: "Fichier .geojson ou .json, coordonnées en degrés (WGS 84). Il remplace le tracé actuel.",
          onChoisir: U[1] || (U[1] = (ae) => {
            var pe;
            return (pe = y.value) == null ? void 0 : pe.click();
          }),
          onDeposer: P
        }, null, 8, ["icone"])),
        k("input", {
          id: "cw-geojson-file",
          ref_key: "entreeFichier",
          ref: y,
          type: "file",
          accept: ".geojson,.json,application/geo+json,application/json",
          class: "hidden",
          onChange: U[2] || (U[2] = (ae) => {
            var pe;
            P((pe = ae.target.files) == null ? void 0 : pe[0]), ae.target.value = "";
          })
        }, null, 544)
      ], 512), [
        [Vl, g.value === "file"]
      ]),
      k("div", Gs, [
        k("div", {
          class: oe(["relative h-[360px] overflow-hidden rounded-3xl ring-1 sm:h-[420px]", t.invalide ? "ring-2 ring-destructive" : "ring-foreground/5 dark:ring-foreground/10"])
        }, [
          k("div", {
            id: "cw-map",
            ref_key: "conteneur",
            ref: v,
            class: "size-full bg-muted"
          }, null, 512),
          g.value === "draw" && !d.value && !r.value.length ? (u(), _("p", Ys, [
            i(Q, { icone: e(Go) }, null, 8, ["icone"]),
            U[3] || (U[3] = j(" Choisissez Point, Ligne ou Zone sous la carte ", -1))
          ])) : X("", !0)
        ], 2),
        g.value === "draw" ? (u(), _("div", Js, [
          d.value ? (u(), _(te, { key: 1 }, [
            i(e(le), {
              id: "cw-draw-cancel-tool",
              variant: "ghost",
              size: "icon-sm",
              "aria-label": "Abandonner ce dessin",
              title: "Abandonner (Échap)",
              onClick: w
            }, {
              default: c(() => [
                i(Q, { icone: e(Jt) }, null, 8, ["icone"])
              ]),
              _: 1
            }),
            k("p", tu, [
              k("strong", au, N(s[d.value].libelle) + ".", 1),
              j(" " + N(E.value), 1)
            ]),
            f.value.length ? (u(), $(e(le), {
              key: 0,
              id: "cw-draw-undo-pt",
              variant: "ghost",
              size: "sm",
              onClick: H
            }, {
              default: c(() => [
                i(Q, { icone: e(Wa) }, null, 8, ["icone"]),
                U[4] || (U[4] = j(" Retirer le dernier point ", -1))
              ]),
              _: 1
            })) : X("", !0),
            D.value ? (u(), $(e(le), {
              key: 1,
              id: "cw-draw-finish-btn",
              size: "sm",
              onClick: V
            }, {
              default: c(() => [
                i(Q, { icone: e(we) }, null, 8, ["icone"]),
                U[5] || (U[5] = j(" Terminer ", -1))
              ]),
              _: 1
            })) : X("", !0)
          ], 64)) : (u(), _(te, { key: 0 }, [
            k("div", Xs, [
              (u(), _(te, null, fe(s, (ae, pe) => i(e(le), {
                key: pe,
                variant: "outline",
                class: "cw-dtb__tool",
                "data-tool": pe,
                onClick: (be) => T(pe)
              }, {
                default: c(() => [
                  i(Q, {
                    icone: ae.icone
                  }, null, 8, ["icone"]),
                  j(" " + N(ae.libelle), 1)
                ]),
                _: 2
              }, 1032, ["data-tool", "onClick"])), 64))
            ]),
            r.value.length ? (u(), _("div", Qs, [
              k("p", eu, N(z.value), 1),
              i(e(le), {
                id: "cw-draw-undo-feat",
                variant: "ghost",
                size: "icon-sm",
                "aria-label": "Retirer le dernier élément dessiné",
                title: "Retirer le dernier élément",
                onClick: q
              }, {
                default: c(() => [
                  i(Q, { icone: e(Wa) }, null, 8, ["icone"])
                ]),
                _: 1
              }),
              i(e(le), {
                id: "cw-draw-clear-all",
                variant: "ghost",
                size: "icon-sm",
                class: "hover:bg-destructive/10 hover:text-destructive",
                "aria-label": "Effacer tout le tracé",
                title: "Tout effacer",
                onClick: S
              }, {
                default: c(() => [
                  i(Q, { icone: e(Mt) }, null, 8, ["icone"])
                ]),
                _: 1
              })
            ])) : X("", !0)
          ], 64))
        ])) : X("", !0)
      ])
    ], 32));
  }
}, lu = {
  key: 0,
  id: "cw-docs-list",
  class: "space-y-2"
}, nu = { class: "min-w-0 flex-1" }, ou = ["href"], iu = {
  key: 0,
  class: "text-xs text-muted-foreground"
}, su = { class: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive [&_svg]:size-4" }, uu = { class: "min-w-0 flex-1" }, du = { class: "mt-1 truncate px-3 text-xs text-muted-foreground" }, cu = {
  key: 1,
  class: "cw-docs-empty text-sm text-pretty text-muted-foreground"
}, pu = {
  __name: "DocumentsProjet",
  props: /* @__PURE__ */ Pe({ existants: { type: Array, default: () => [] } }, {
    modelValue: { type: Object, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), { toast: a } = he("contexte"), l = B(null), n = B(!1);
    let o = 0;
    const s = (y) => r.value.retires.some((h) => h.id === y.id);
    function g(y) {
      const h = [...y || []].filter((z) => z.type === "application/pdf" || /\.pdf$/i.test(z.name)), x = ((y == null ? void 0 : y.length) || 0) - h.length;
      x && a(x > 1 ? `${x} fichiers ne sont pas des PDF : ils n'ont pas été ajoutés.` : "Ce fichier n'est pas un PDF : il n'a pas été ajouté.", "error"), h.length && (r.value = {
        ...r.value,
        nouveaux: [...r.value.nouveaux, ...h.map((z) => ({ cle: ++o, fichier: z, titre: z.name.replace(/\.pdf$/i, "") }))]
      });
    }
    function d(y, h) {
      r.value = { ...r.value, nouveaux: r.value.nouveaux.map((x) => x.cle === y ? { ...x, titre: h } : x) };
    }
    function f(y) {
      r.value = { ...r.value, nouveaux: r.value.nouveaux.filter((h) => h.cle !== y) };
    }
    function p(y) {
      const h = s(y) ? r.value.retires.filter((x) => x.id !== y.id) : [...r.value.retires, { id: y.id, title: y.title }];
      r.value = { ...r.value, retires: h };
    }
    function v(y) {
      var h;
      n.value = !1, g((h = y.dataTransfer) == null ? void 0 : h.files);
    }
    return (y, h) => (u(), _("div", {
      class: oe(["-m-2 rounded-3xl p-2 transition-colors", n.value ? "bg-primary/5 ring-2 ring-primary/40 ring-inset" : ""]),
      onDragover: h[2] || (h[2] = Ie((x) => n.value = !0, ["prevent"])),
      onDragleave: h[3] || (h[3] = Ie((x) => n.value = !1, ["self"])),
      onDrop: Ie(v, ["prevent"])
    }, [
      t.existants.length || r.value.nouveaux.length ? (u(), _("ul", lu, [
        (u(!0), _(te, null, fe(t.existants, (x) => (u(), _("li", {
          key: `e${x.id}`,
          class: "flex items-center gap-3 rounded-2xl bg-muted/50 py-2 pr-2 pl-2.5"
        }, [
          k("span", {
            class: oe(["flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4", s(x) ? "bg-muted text-muted-foreground" : "bg-destructive/10 text-destructive"])
          }, [
            i(Q, { icone: e(Ha) }, null, 8, ["icone"])
          ], 2),
          k("div", nu, [
            k("a", {
              href: e(pt)(x.pdf_url),
              target: "_blank",
              rel: "noopener",
              class: oe(["block truncate text-sm font-medium underline-offset-4 hover:underline", s(x) ? "text-muted-foreground line-through" : ""])
            }, N(x.title || "Document"), 11, ou),
            s(x) ? (u(), _("p", iu, "Sera retiré à l'enregistrement")) : X("", !0)
          ]),
          s(x) ? (u(), $(e(le), {
            key: 0,
            variant: "ghost",
            size: "sm",
            onClick: (z) => p(x)
          }, {
            default: c(() => [
              i(Q, { icone: e(Vr) }, null, 8, ["icone"]),
              h[4] || (h[4] = j(" Garder", -1))
            ]),
            _: 1
          }, 8, ["onClick"])) : (u(), $(e(le), {
            key: 1,
            variant: "ghost",
            size: "icon-sm",
            class: "hover:bg-destructive/10 hover:text-destructive",
            "aria-label": `Retirer le document ${x.title || ""}`,
            title: "Retirer le document",
            onClick: (z) => p(x)
          }, {
            default: c(() => [
              i(Q, { icone: e(ca) }, null, 8, ["icone"])
            ]),
            _: 1
          }, 8, ["aria-label", "onClick"]))
        ]))), 128)),
        (u(!0), _(te, null, fe(r.value.nouveaux, (x) => (u(), _("li", {
          key: `n${x.cle}`,
          class: "cw-doc-item flex items-center gap-3 rounded-2xl border border-dashed py-2 pr-2 pl-2.5"
        }, [
          k("span", su, [
            i(Q, { icone: e(Ha) }, null, 8, ["icone"])
          ]),
          k("div", uu, [
            i(e(Dt), {
              "model-value": x.titre,
              type: "text",
              maxlength: "200",
              "aria-label": `Titre affiché du document ${x.fichier.name}`,
              class: "cw-doc-title h-8",
              placeholder: "Titre affiché sur la fiche",
              "onUpdate:modelValue": (z) => d(x.cle, z)
            }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"]),
            k("p", du, N(x.fichier.name) + ", " + N(e(ga)(x.fichier.size)) + ". Envoyé à l'enregistrement.", 1)
          ]),
          i(e(le), {
            variant: "ghost",
            size: "icon-sm",
            "data-remove-doc": x.cle,
            "aria-label": `Ne pas ajouter ${x.fichier.name}`,
            title: "Ne pas ajouter ce document",
            onClick: (z) => f(x.cle)
          }, {
            default: c(() => [
              i(Q, { icone: e(ca) }, null, 8, ["icone"])
            ]),
            _: 1
          }, 8, ["data-remove-doc", "aria-label", "onClick"])
        ]))), 128))
      ])) : (u(), _("p", cu, " Aucun document pour l'instant. Choisissez des PDF, ou déposez-les ici. ")),
      i(e(le), {
        id: "cw-add-doc",
        variant: "outline",
        class: "mt-4",
        onClick: h[0] || (h[0] = (x) => {
          var z;
          return (z = l.value) == null ? void 0 : z.click();
        })
      }, {
        default: c(() => [
          i(Q, { icone: e(fa) }, null, 8, ["icone"]),
          h[5] || (h[5] = j(" Ajouter des PDF ", -1))
        ]),
        _: 1
      }),
      k("input", {
        id: "cw-doc-file",
        ref_key: "entree",
        ref: l,
        type: "file",
        accept: "application/pdf,.pdf",
        multiple: "",
        class: "hidden",
        onChange: h[1] || (h[1] = (x) => {
          g(x.target.files), x.target.value = "";
        })
      }, null, 544)
    ], 34));
  }
}, fu = {
  id: "cw-md-body",
  "data-op-noreplay": "",
  class: "editeur-article"
}, vu = {
  __name: "EditeurArticle",
  props: /* @__PURE__ */ Pe({
    categorie: { type: String, default: "" },
    nom: { type: String, default: "" }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), a = t, { api: l, toast: n } = he("contexte"), o = La(), s = B(null), g = B(!1);
    let d = null, f = r.value;
    const p = [
      ["heading", "bold", "italic", "strike"],
      ["hr", "quote"],
      ["ul", "ol"],
      ["table", "image", "link"],
      ["code", "codeblock"]
    ];
    async function v(y, h) {
      try {
        const x = await l.uploadArticleImage(y, a.categorie || "general", a.nom || "article");
        h(x, y.name || "image");
      } catch (x) {
        console.warn("[admin/vue/contributions] image de l'article", x), n(`L'image n'a pas pu être ajoutée à l'article : ${(x == null ? void 0 : x.message) || "erreur inconnue"}`, "error");
      }
    }
    return ge(() => {
      var h;
      const y = (h = window.toastui) == null ? void 0 : h.Editor;
      if (!y) {
        g.value = !0;
        return;
      }
      d = new y({
        el: s.value,
        height: "420px",
        theme: o.value === "dark" ? "dark" : "light",
        initialEditType: "wysiwyg",
        initialValue: r.value,
        previewStyle: "vertical",
        language: "fr-FR",
        usageStatistics: !1,
        placeholder: "Contexte, calendrier, chiffres clés, images : ce que la fiche publique raconte du projet.",
        toolbarItems: p,
        hooks: { addImageBlobHook: v },
        events: { change: () => {
          f = d.getMarkdown(), r.value = f;
        } }
      });
    }), ie(r, (y) => {
      d && y !== f && (f = y, d.setMarkdown(y));
    }), ie(o, (y) => {
      var h, x;
      return (x = (h = s.value) == null ? void 0 : h.querySelector(".toastui-editor-defaultUI")) == null ? void 0 : x.classList.toggle("toastui-editor-dark", y === "dark");
    }), je(() => {
      d == null || d.destroy(), d = null;
    }), (y, h) => (u(), _("div", fu, [
      g.value ? (u(), $(e(Er), {
        key: 0,
        id: "cw-markdown",
        modelValue: r.value,
        "onUpdate:modelValue": h[0] || (h[0] = (x) => r.value = x),
        rows: "14",
        "aria-label": "Article du projet, en Markdown",
        class: "min-h-[300px] font-mono leading-relaxed",
        placeholder: "Rédigez l'article en Markdown : # pour un titre, **gras**, - pour une liste."
      }, null, 8, ["modelValue"])) : (u(), _("div", {
        key: 1,
        id: "cw-editor",
        ref_key: "hote",
        ref: s
      }, null, 512))
    ]));
  }
}, mu = { id: "cw-cover" }, gu = {
  key: 0,
  class: "overflow-hidden rounded-3xl ring-1 ring-foreground/5 dark:ring-foreground/10"
}, yu = ["src"], hu = { class: "flex flex-wrap items-center gap-2 bg-muted/50 px-4 py-3" }, bu = { class: "min-w-0 basis-full text-[0.8rem] text-muted-foreground sm:flex-1 sm:basis-auto sm:truncate" }, ku = {
  key: 0,
  class: "mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted-foreground"
}, Cu = ["accept"], ia = 10, xu = {
  __name: "ImageCouverture",
  props: /* @__PURE__ */ Pe({
    actuelle: { type: String, default: "" },
    apercu: { type: String, default: "" }
  }, {
    modelValue: { type: Object, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), a = t, { toast: l } = he("contexte"), n = ["image/jpeg", "image/png", "image/webp"], o = B(null);
    function s(f) {
      if (f) {
        if (!n.includes(f.type)) {
          l("L'image doit être un fichier JPG, PNG ou WebP.", "error");
          return;
        }
        if (f.size > ia * 1024 * 1024) {
          l(`Cette image pèse ${ga(f.size)} : la limite est de ${ia} Mo.`, "error");
          return;
        }
        r.value = { fichier: f, retiree: !1 };
      }
    }
    function g() {
      r.value = { fichier: null, retiree: !!a.actuelle };
    }
    function d() {
      r.value = { fichier: null, retiree: !1 };
    }
    return (f, p) => (u(), _("div", mu, [
      t.apercu ? (u(), _("figure", gu, [
        k("img", {
          id: "cw-cover-img",
          src: t.apercu,
          alt: "Image de couverture du projet",
          class: "aspect-[16/9] w-full bg-muted object-cover"
        }, null, 8, yu),
        k("figcaption", hu, [
          k("span", bu, [
            r.value.fichier ? (u(), _(te, { key: 0 }, [
              j(N(r.value.fichier.name) + ", " + N(e(ga)(r.value.fichier.size)) + ". Elle sera envoyée à l'enregistrement.", 1)
            ], 64)) : (u(), _(te, { key: 1 }, [
              j("Image actuelle du projet")
            ], 64))
          ]),
          i(e(le), {
            id: "cw-cover-change-btn",
            variant: "outline",
            size: "sm",
            onClick: p[0] || (p[0] = (v) => {
              var y;
              return (y = o.value) == null ? void 0 : y.click();
            })
          }, {
            default: c(() => [
              i(Q, { icone: e(ei) }, null, 8, ["icone"]),
              p[3] || (p[3] = j(" Remplacer", -1))
            ]),
            _: 1
          }),
          i(e(le), {
            variant: "ghost",
            size: "sm",
            class: "text-destructive hover:bg-destructive/10 hover:text-destructive",
            onClick: g
          }, {
            default: c(() => [
              i(Q, { icone: e(Mt) }, null, 8, ["icone"]),
              p[4] || (p[4] = j(" Retirer", -1))
            ]),
            _: 1
          })
        ])
      ])) : (u(), _(te, { key: 1 }, [
        i(Zr, {
          id: "cw-cover-drop",
          icone: e(Qo),
          titre: "Déposez une image, ou cliquez pour la choisir",
          texte: `JPG, PNG ou WebP, ${ia} Mo au plus. Une photo en largeur rend le mieux.`,
          onChoisir: p[1] || (p[1] = (v) => {
            var y;
            return (y = o.value) == null ? void 0 : y.click();
          }),
          onDeposer: s
        }, null, 8, ["icone", "texte"]),
        r.value.retiree ? (u(), _("p", ku, [
          p[6] || (p[6] = j(" L'image actuelle sera retirée à l'enregistrement. ", -1)),
          i(e(le), {
            variant: "link",
            size: "sm",
            class: "h-auto p-0",
            onClick: d
          }, {
            default: c(() => [
              i(Q, { icone: e(Vr) }, null, 8, ["icone"]),
              p[5] || (p[5] = j(" La garder", -1))
            ]),
            _: 1
          })
        ])) : X("", !0)
      ], 64)),
      k("input", {
        id: "cw-cover-file",
        ref_key: "entree",
        ref: o,
        type: "file",
        accept: n.join(","),
        class: "hidden",
        onChange: p[2] || (p[2] = (v) => {
          var y;
          s((y = v.target.files) == null ? void 0 : y[0]), v.target.value = "";
        })
      }, null, 40, Cu)
    ]));
  }
}, _u = ["id", "aria-labelledby"], wu = { class: "flex flex-wrap items-start gap-3.5" }, Su = { class: "flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground/70 [&_svg]:size-5" }, qu = { class: "min-w-0 flex-1 space-y-1" }, $u = {
  key: 0,
  class: "w-full pl-[3.375rem] sm:w-auto sm:shrink-0 sm:pl-0"
}, bt = {
  __name: "SectionProjet",
  props: {
    id: { type: String, required: !0 },
    icone: { type: [Array, Object], required: !0 },
    titre: { type: String, required: !0 },
    description: { type: String, default: "" },
    facultatif: { type: Boolean, default: !1 }
  },
  setup(t) {
    return (r, a) => (u(), _("section", {
      id: t.id,
      "aria-labelledby": `${t.id}-titre`,
      class: "scroll-mt-24"
    }, [
      i(e(et), null, {
        default: c(() => [
          i(e(tt), null, {
            default: c(() => [
              k("div", wu, [
                k("span", Su, [
                  i(Q, { icone: t.icone }, null, 8, ["icone"])
                ]),
                k("div", qu, [
                  i(e(at), {
                    id: `${t.id}-titre`,
                    as: "h2",
                    class: "flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5"
                  }, {
                    default: c(() => [
                      j(N(t.titre) + " ", 1),
                      t.facultatif ? (u(), $(e(Ke), {
                        key: 0,
                        variant: "outline",
                        class: "font-normal text-muted-foreground"
                      }, {
                        default: c(() => [...a[0] || (a[0] = [
                          j("Facultatif", -1)
                        ])]),
                        _: 1
                      })) : X("", !0)
                    ]),
                    _: 1
                  }, 8, ["id"]),
                  t.description ? (u(), $(e(ma), {
                    key: 0,
                    class: "text-pretty"
                  }, {
                    default: c(() => [
                      j(N(t.description), 1)
                    ]),
                    _: 1
                  })) : X("", !0)
                ]),
                r.$slots.action ? (u(), _("div", $u, [
                  G(r.$slots, "action")
                ])) : X("", !0)
              ])
            ]),
            _: 3
          }),
          i(e(ct), null, {
            default: c(() => [
              G(r.$slots, "default")
            ]),
            _: 3
          })
        ]),
        _: 3
      })
    ], 8, _u));
  }
}, ju = {
  key: 0,
  "aria-busy": "true"
}, Lu = { class: "mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" }, Pu = { class: "space-y-6" }, Vu = ["href"], Mu = { class: "mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start" }, Bu = { class: "min-w-0 space-y-6" }, Iu = {
  key: 0,
  id: "cw-cat-pills",
  class: "flex flex-wrap gap-2"
}, Au = ["data-cat"], Eu = ["value"], zu = {
  key: 0,
  class: "font-normal opacity-70"
}, Ou = ["href"], Tu = ["value"], Du = { class: "flex flex-wrap items-center justify-between gap-x-3 gap-y-2" }, Ru = {
  key: 1,
  class: "flex flex-wrap gap-2"
}, Fu = {
  class: "space-y-6 lg:sticky lg:top-8 lg:-m-2 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:p-2",
  "aria-label": "Publication du projet"
}, Nu = {
  key: 1,
  class: "cw-notice--info text-sm leading-snug text-pretty text-muted-foreground"
}, Hu = { class: "mt-6 border-t pt-5" }, Wu = { class: "flex items-baseline justify-between gap-3" }, Uu = { class: "text-xs text-muted-foreground tabular-nums" }, Ku = {
  class: "-mx-2 mt-3 space-y-0.5",
  "aria-label": "Contenu de la fiche"
}, Zu = ["onClick"], Gu = {
  key: 0,
  class: "ml-auto text-xs font-medium text-warning"
}, Yu = { class: "sr-only" }, Ju = { class: "mt-6 hidden flex-col gap-2 lg:flex" }, Xu = { class: "sticky bottom-4 z-30 mt-8 lg:hidden" }, At = 500, Qu = {
  __name: "FormulaireProjet",
  props: { id: { type: Number, default: null } },
  setup(t) {
    const r = t, a = he("contexte"), l = he("naviguer"), { store: n, api: o, router: s, toast: g, confirm: d } = a, f = B(!0), p = B([]), v = B(null), y = _t({ id: r.id, nom: "", approuve: !1, trace: !1, couverture: "", article: !1 }), h = B(!1), x = B(""), z = B(""), D = B(""), E = B(""), L = rr([]), m = B(!1), C = B({ fichier: null, retiree: !1 }), O = B(""), K = B(!1), Y = B(!1), R = B([]), Z = B({ retires: [], nouveaux: [] }), J = B(n.isAdmin), T = _t({ nom: "", categorie: "", trace: "", lien: "" }), V = B(!1), w = B(""), H = B(!1), q = _t({ ouvert: !1, cible: "description" }), S = B(null), b = (ee) => {
      var A, W;
      return (W = (A = S.value) == null ? void 0 : A.getRootNode()) == null ? void 0 : W.getElementById(ee);
    }, P = M(() => y.id != null), F = M(() => p.value.find((ee) => ee.category === z.value) || null), I = M(() => Ye(F.value, "#0B0B0C")), U = M(() => {
      const ee = [...p.value];
      return z.value && !F.value && ee.push({ category: z.value, absente: !0 }), ee;
    }), ae = M(() => L.value.length > 0 || y.trace && !m.value), pe = fs(() => C.value.fichier), be = M(() => pe.value || (C.value.retiree ? "" : y.couverture)), ve = M(() => [
      { cle: "nom", libelle: "Nom du projet", ok: !!x.value.trim(), section: "cw-sect-identity", requis: !0 },
      { cle: "categorie", libelle: "Catégorie", ok: !!z.value, section: "cw-sect-identity", requis: !0 },
      { cle: "trace", libelle: "Emplacement", ok: ae.value, section: "cw-sect-location", requis: !0 },
      { cle: "description", libelle: "Description", ok: !!D.value.trim(), section: "cw-sect-identity" },
      { cle: "lien", libelle: "Lien officiel", ok: !!E.value.trim(), section: "cw-sect-identity" },
      { cle: "image", libelle: "Image de couverture", ok: !!be.value, section: "cw-sect-visual" },
      { cle: "article", libelle: "Article", ok: !!O.value.trim(), section: "cw-sect-article" },
      { cle: "documents", libelle: "Documents", ok: R.value.length - Z.value.retires.length + Z.value.nouveaux.length > 0, section: "cw-sect-docs" }
    ]), He = M(() => ve.value.filter((ee) => ee.ok).length), ke = M(() => n.isAdmin ? P.value ? J.value === y.approuve ? "Enregistrer les modifications" : J.value ? "Enregistrer et publier" : "Enregistrer et retirer de la carte" : J.value ? "Publier le projet" : "Enregistrer sans publier" : P.value ? "Enregistrer les modifications" : "Proposer le projet"), me = M(() => J.value ? P.value && y.approuve ? "Le projet est sur la carte publique. Vos modifications y paraissent dès l'enregistrement." : "Le projet paraîtra sur la carte publique dès l'enregistrement." : "Le projet reste à valider : il n'apparaît pas sur la carte publique."), Ve = M(() => P.value ? de.projet(y.id) : de.liste), ze = M(() => P.value ? "" : n.isAdmin ? "Le nom, la catégorie et l'emplacement suffisent. Le reste enrichit la fiche publique du projet." : "Le nom, la catégorie et l'emplacement suffisent. Un administrateur de l'espace relira le projet avant de le publier sur la carte.");
    ge(async () => {
      const [ee, { marque: A, fonds: W }, xe] = await Promise.all([
        o.getCategories().catch(() => []),
        Wr(o, n.city),
        r.id != null ? o.getContribution(r.id).catch(() => null) : null
      ]);
      if (p.value = ee || [], v.value = { ...Ur(A), fonds: W, fondVille: (A == null ? void 0 : A.default_basemap) || null }, r.id != null) {
        if (!xe) {
          g("Ce projet est introuvable : il a peut-être été supprimé.", "error"), l(de.liste, { remplacer: !0 });
          return;
        }
        if (!Ht(n, xe)) {
          g("Vous ne pouvez modifier que les projets que vous avez proposés.", "error"), l(de.projet(xe.id), { remplacer: !0 });
          return;
        }
        await gt(xe);
      } else p.value.length === 1 && (z.value = p.value[0].category);
      f.value = !1, await De(), m.value = !1, K.value = !1, H.value = !1;
    });
    async function gt(ee) {
      Object.assign(y, { nom: ee.project_name || "", approuve: !!ee.approved, trace: !!ee.geojson_url, couverture: ee.cover_url || "", article: !!ee.markdown_url }), x.value = ee.project_name || "", z.value = ee.category || "", D.value = ee.description || "", E.value = ee.official_url || "", J.value = !!ee.approved;
      const [A, W, xe] = await Promise.all([
        ee.geojson_url ? fetch(ee.geojson_url).then((qe) => qe.ok ? qe.json() : null).catch(() => null) : null,
        ee.markdown_url ? fetch(ee.markdown_url).then((qe) => qe.ok ? qe.text() : null).catch(() => null) : "",
        o.getConsultationDossiers(ee.project_name).catch(() => [])
      ]);
      L.value = Dr(A), h.value = !!ee.geojson_url && !L.value.length, W === null && g("L'article actuel n'a pas pu être lu. Il reste en place tant que vous ne l'écrivez pas à nouveau.", "warning"), O.value = W || "", Y.value = !!O.value, R.value = xe || [];
    }
    ie([x, z, D, E, C, Z, J], () => {
      H.value = !0;
    }, { deep: !0 }), ie(L, () => {
      m.value = !0, H.value = !0;
    }), ie(O, () => {
      K.value = !0, H.value = !0;
    }), ie(x, (ee) => {
      ee.trim() && (T.nom = "");
    }), ie(z, (ee) => {
      ee && (T.categorie = "");
    }), ie(ae, (ee) => {
      ee && (T.trace = "");
    }), ie(E, () => {
      T.lien = "";
    });
    function dt(ee) {
      H.value && !V.value && (ee.preventDefault(), ee.returnValue = "");
    }
    window.addEventListener("beforeunload", dt), je(() => window.removeEventListener("beforeunload", dt));
    function Qe(ee) {
      var A;
      (A = b(ee)) == null || A.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function ta(ee) {
      q.cible = ee, q.ouvert = !0;
    }
    function Gr(ee, A) {
      ee === "description" ? (D.value = A.slice(0, At), g("Description insérée : relisez-la avant d'enregistrer.", "success"), Qe("cw-sect-identity")) : (O.value = A, Y.value = !0, g("Article inséré : relisez-le avant d'enregistrer.", "success"), De(() => Qe("cw-sect-article")));
    }
    async function Ea(ee) {
      ee && (ee.button !== 0 || ee.metaKey || ee.ctrlKey || ee.shiftKey || ee.altKey) || (ee == null || ee.preventDefault(), !(H.value && !await d({ title: "Quitter sans enregistrer ?", message: "Les changements faits sur ce projet seront perdus.", confirmLabel: "Quitter", danger: !0 })) && (H.value = !1, l(Ve.value)));
    }
    function Yr() {
      T.nom = x.value.trim() ? "" : "Donnez un nom au projet.", T.categorie = z.value ? "" : "Choisissez la catégorie du projet.", T.trace = ae.value ? "" : "Dessinez l'emplacement du projet sur la carte, ou importez un fichier.", T.lien = !E.value.trim() || Fr(E.value) ? "" : "Le lien doit être une adresse web complète, qui commence par https://";
      const ee = [["nom", "cw-name"], ["categorie", "cw-cat-pills"], ["lien", "cw-official-url"], ["trace", "cw-sect-location"]].find(([qe]) => T[qe]);
      if (!ee) return !0;
      const A = [["nom", "le nom"], ["categorie", "la catégorie"], ["trace", "l'emplacement"]].filter(([qe]) => T[qe]).map(([, qe]) => qe);
      g(A.length > 1 ? `Il manque ${A.slice(0, -1).join(", ")} et ${A.at(-1)} du projet.` : T[ee[0]], "error");
      const W = b(ee[1]);
      W == null || W.scrollIntoView({ behavior: "smooth", block: "center" });
      const xe = (W == null ? void 0 : W.tagName) === "INPUT" ? W : W == null ? void 0 : W.querySelector('input:not([type="hidden"]):not([type="file"])');
      return xe == null || xe.focus({ preventScroll: !0 }), !1;
    }
    function Jr(ee, A) {
      ee === "ligne" && (y.id == null && Hl(de.modifier(A), s), Object.assign(y, { id: A, nom: x.value.trim() })), ee === "trace" && (m.value = !1, y.trace = !0), ee === "couverture" && (y.couverture = A || "", C.value = { fichier: null, retiree: !1 }), ee === "article" && (K.value = !1, y.article = !!A), ee === "retire" && (R.value = R.value.filter((W) => W.id !== A), Z.value = { ...Z.value, retires: Z.value.retires.filter((W) => W.id !== A) }), ee === "document" && (Z.value = { ...Z.value, nouveaux: Z.value.nouveaux.filter((W) => W.cle !== A) }), ee === "publication" && (y.approuve = A);
    }
    async function za() {
      if (V.value || !Yr()) return;
      V.value = !0, w.value = "";
      const ee = y.id == null, A = n.isAdmin && J.value !== y.approuve;
      try {
        const W = await bs({ api: o, store: n }, {
          nom: x.value.trim(),
          categorie: z.value,
          description: D.value,
          lien: E.value,
          entites: L.value,
          traceChange: m.value,
          couverture: C.value,
          article: O.value,
          articleChange: K.value,
          documents: Z.value,
          publier: J.value
        }, y, Jr);
        g(ee ? n.isAdmin ? J.value ? "Projet publié sur la carte" : "Projet enregistré, pas encore sur la carte" : "Projet proposé : un administrateur de l'espace va le relire." : A ? J.value ? "Modifications enregistrées, projet publié sur la carte" : "Modifications enregistrées, projet retiré de la carte" : "Modifications enregistrées", "success"), H.value = !1, l(de.projet(W));
      } catch (W) {
        console.warn("[administration] enregistrement du projet", W), w.value = String(W.message || "erreur inconnue").replace(/\.$/, ""), g(W.message, "error"), y.id != null && (R.value = await o.getConsultationDossiers(y.nom).catch(() => R.value));
      } finally {
        V.value = !1;
      }
    }
    return (ee, A) => (u(), _("div", {
      ref_key: "racine",
      ref: S,
      class: "mx-auto max-w-6xl"
    }, [
      f.value ? (u(), _("div", ju, [
        i(e(ye), { class: "h-4 w-28" }),
        i(e(ye), { class: "mt-8 h-12 w-2/3 rounded-2xl" }),
        i(e(ye), { class: "mt-4 h-4 w-1/2" }),
        k("div", Lu, [
          k("div", Pu, [
            (u(), _(te, null, fe(3, (W) => i(e(ye), {
              key: W,
              class: "h-64 w-full rounded-4xl"
            })), 64))
          ]),
          i(e(ye), { class: "hidden h-96 w-full rounded-4xl lg:block" })
        ])
      ])) : (u(), _(te, { key: 1 }, [
        i(qa, {
          surtitre: P.value ? "Modification du projet" : "",
          titre: P.value ? y.nom || "Sans nom" : "Nouveau projet.",
          suite: P.value ? "" : "Ce que les habitants verront sur la carte.",
          texte: ze.value
        }, {
          avant: c(() => [
            k("a", {
              href: Ve.value,
              class: "cw-back-link mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4",
              onClick: Ea
            }, [
              i(Q, { icone: e(Jt) }, null, 8, ["icone"]),
              j(" " + N(P.value ? "Retour au projet" : "Contributions"), 1)
            ], 8, Vu)
          ]),
          _: 1
        }, 8, ["surtitre", "titre", "suite", "texte"]),
        k("div", Mu, [
          k("div", Bu, [
            i(bt, {
              id: "cw-sect-identity",
              icone: e(li),
              titre: "Le projet",
              description: "Ce que la carte et la fiche publique disent du projet."
            }, {
              default: c(() => [
                i(e(Or), null, {
                  default: c(() => [
                    i(e(Me), {
                      "data-invalid": T.nom ? !0 : void 0
                    }, {
                      default: c(() => [
                        i(e(Be), { for: "cw-name" }, {
                          default: c(() => [...A[16] || (A[16] = [
                            j("Nom du projet", -1)
                          ])]),
                          _: 1
                        }),
                        i(e(Dt), {
                          id: "cw-name",
                          modelValue: x.value,
                          "onUpdate:modelValue": A[0] || (A[0] = (W) => x.value = W),
                          type: "text",
                          maxlength: "120",
                          autocomplete: "off",
                          "aria-invalid": !!T.nom,
                          "aria-describedby": "cw-name-aide",
                          class: "h-11 text-base font-medium md:text-base",
                          placeholder: "Ex. : Rénovation du parc central"
                        }, null, 8, ["modelValue", "aria-invalid"]),
                        T.nom ? (u(), $(e(Ct), { key: 0 }, {
                          default: c(() => [
                            j(N(T.nom), 1)
                          ]),
                          _: 1
                        })) : (u(), $(e(rt), {
                          key: 1,
                          id: "cw-name-aide"
                        }, {
                          default: c(() => [...A[17] || (A[17] = [
                            j("Affiché sur la carte et en titre de la fiche publique.", -1)
                          ])]),
                          _: 1
                        }))
                      ]),
                      _: 1
                    }, 8, ["data-invalid"]),
                    i(e(zt), {
                      "data-invalid": T.categorie ? !0 : void 0,
                      class: "gap-3"
                    }, {
                      default: c(() => [
                        i(e(Ot), {
                          variant: "label",
                          class: "mb-0"
                        }, {
                          default: c(() => [...A[18] || (A[18] = [
                            j("Catégorie", -1)
                          ])]),
                          _: 1
                        }),
                        U.value.length ? (u(), _("div", Iu, [
                          (u(!0), _(te, null, fe(U.value, (W) => (u(), _("label", {
                            key: W.category,
                            "data-cat": W.category,
                            class: oe([
                              "cw-cat-pill inline-flex h-9 cursor-pointer items-center gap-2 rounded-4xl px-3.5 text-sm font-medium transition-all select-none active:translate-y-px has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30 [&_i]:text-[0.8rem]",
                              z.value === W.category ? "cw-cat-pill--selected bg-primary text-primary-foreground shadow-sm" : "bg-input/50 hover:bg-input"
                            ])
                          }, [
                            Gt(k("input", {
                              "onUpdate:modelValue": A[1] || (A[1] = (xe) => z.value = xe),
                              type: "radio",
                              name: "cw-categorie",
                              value: W.category,
                              class: "sr-only"
                            }, null, 8, Eu), [
                              [Ml, z.value]
                            ]),
                            k("i", {
                              class: oe(e(jt)(W)),
                              style: Ae(z.value === W.category ? null : { color: e(Ye)(W) || void 0 }),
                              "aria-hidden": "true"
                            }, null, 6),
                            j(" " + N(e(_e)(W)), 1),
                            W.absente ? (u(), _("span", zu, "(supprimée)")) : X("", !0)
                          ], 10, Au))), 128))
                        ])) : (u(), $(e(St), {
                          key: 1,
                          variant: "warning"
                        }, {
                          default: c(() => [
                            i(Q, { icone: e(wt) }, null, 8, ["icone"]),
                            i(e(qt), null, {
                              default: c(() => [
                                k("p", null, [
                                  A[21] || (A[21] = j(" L'espace n'a encore aucune catégorie de projets. ", -1)),
                                  e(n).isAdmin ? (u(), _(te, { key: 0 }, [
                                    A[19] || (A[19] = j(" Créez-en une dans ", -1)),
                                    k("a", {
                                      href: e(de).categories,
                                      onClick: A[2] || (A[2] = (W) => e(nt)(W, e(de).categories, { navigate: e(l) }))
                                    }, "l'onglet Catégories", 8, Ou),
                                    A[20] || (A[20] = j(", puis revenez à ce projet. ", -1))
                                  ], 64)) : (u(), _(te, { key: 1 }, [
                                    j("Demandez à un administrateur de l'espace d'en créer une.")
                                  ], 64))
                                ])
                              ]),
                              _: 1
                            })
                          ]),
                          _: 1
                        })),
                        k("input", {
                          id: "cw-category",
                          type: "hidden",
                          value: z.value
                        }, null, 8, Tu),
                        T.categorie ? (u(), $(e(Ct), { key: 2 }, {
                          default: c(() => [
                            j(N(T.categorie), 1)
                          ]),
                          _: 1
                        })) : U.value.length ? (u(), $(e(rt), { key: 3 }, {
                          default: c(() => [...A[22] || (A[22] = [
                            j("Elle donne au projet son icône et sa couleur sur la carte.", -1)
                          ])]),
                          _: 1
                        })) : X("", !0)
                      ]),
                      _: 1
                    }, 8, ["data-invalid"]),
                    i(e(Me), null, {
                      default: c(() => [
                        k("div", Du, [
                          i(e(Be), { for: "cw-description" }, {
                            default: c(() => [...A[23] || (A[23] = [
                              j("Description ", -1),
                              k("span", { class: "font-normal text-muted-foreground" }, "(facultatif)", -1)
                            ])]),
                            _: 1
                          }),
                          i(e(le), {
                            variant: "secondary",
                            size: "xs",
                            class: "cp-trigger",
                            onClick: A[3] || (A[3] = (W) => ta("description"))
                          }, {
                            default: c(() => [
                              i(Q, {
                                icone: e(Tt),
                                class: "text-primary"
                              }, null, 8, ["icone"]),
                              A[24] || (A[24] = j(" Rédiger avec l'assistant ", -1))
                            ]),
                            _: 1
                          })
                        ]),
                        i(e(Er), {
                          id: "cw-description",
                          modelValue: D.value,
                          "onUpdate:modelValue": A[4] || (A[4] = (W) => D.value = W),
                          maxlength: At,
                          "aria-describedby": "cw-desc-aide",
                          class: "min-h-28 leading-relaxed",
                          placeholder: "En deux ou trois phrases : ce que fait le projet, où, et pour qui."
                        }, null, 8, ["modelValue"]),
                        i(e(rt), {
                          id: "cw-desc-aide",
                          class: "flex justify-between gap-3"
                        }, {
                          default: c(() => [
                            A[25] || (A[25] = k("span", null, "Montrée en tête de la fiche et dans les résultats de recherche.", -1)),
                            k("span", {
                              id: "cw-desc-count",
                              class: oe(["shrink-0 tabular-nums", D.value.length > At - 50 ? "font-medium text-warning" : ""])
                            }, N(D.value.length) + " / " + N(At), 3)
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    }),
                    i(e(Me), {
                      "data-invalid": T.lien ? !0 : void 0
                    }, {
                      default: c(() => [
                        i(e(Be), { for: "cw-official-url" }, {
                          default: c(() => [...A[26] || (A[26] = [
                            j("Lien officiel ", -1),
                            k("span", { class: "font-normal text-muted-foreground" }, "(facultatif)", -1)
                          ])]),
                          _: 1
                        }),
                        i(e(Dt), {
                          id: "cw-official-url",
                          modelValue: E.value,
                          "onUpdate:modelValue": A[5] || (A[5] = (W) => E.value = W),
                          type: "url",
                          inputmode: "url",
                          autocomplete: "url",
                          "aria-invalid": !!T.lien,
                          placeholder: "https://www.ville.fr/projets/parc-central"
                        }, null, 8, ["modelValue", "aria-invalid"]),
                        T.lien ? (u(), $(e(Ct), { key: 0 }, {
                          default: c(() => [
                            j(N(T.lien), 1)
                          ]),
                          _: 1
                        })) : (u(), $(e(rt), { key: 1 }, {
                          default: c(() => [...A[27] || (A[27] = [
                            j("La page de référence du projet : site de la collectivité, délibération, concertation.", -1)
                          ])]),
                          _: 1
                        }))
                      ]),
                      _: 1
                    }, 8, ["data-invalid"])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }, 8, ["icone"]),
            i(bt, {
              id: "cw-sect-location",
              icone: e(Mr),
              titre: "Emplacement",
              description: "Le tracé du projet sur la carte publique : un ou plusieurs points, lignes ou zones."
            }, {
              default: c(() => [
                h.value && !m.value ? (u(), $(e(St), {
                  key: 0,
                  variant: "warning",
                  class: "mb-4"
                }, {
                  default: c(() => [
                    i(Q, { icone: e(wt) }, null, 8, ["icone"]),
                    i(e(qt), null, {
                      default: c(() => [...A[28] || (A[28] = [
                        k("p", null, "Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                })) : X("", !0),
                i(ru, {
                  modelValue: L.value,
                  "onUpdate:modelValue": A[6] || (A[6] = (W) => L.value = W),
                  espace: v.value,
                  couleur: I.value,
                  invalide: !!T.trace
                }, null, 8, ["modelValue", "espace", "couleur", "invalide"]),
                T.trace ? (u(), $(e(Ct), {
                  key: 1,
                  class: "mt-3"
                }, {
                  default: c(() => [
                    j(N(T.trace), 1)
                  ]),
                  _: 1
                })) : X("", !0)
              ]),
              _: 1
            }, 8, ["icone"]),
            i(bt, {
              id: "cw-sect-visual",
              icone: e(Xo),
              titre: "Image de couverture",
              description: "Elle illustre le projet dans la liste, sur la carte et en tête de sa fiche.",
              facultatif: ""
            }, {
              default: c(() => [
                i(xu, {
                  modelValue: C.value,
                  "onUpdate:modelValue": A[7] || (A[7] = (W) => C.value = W),
                  actuelle: y.couverture,
                  apercu: be.value
                }, null, 8, ["modelValue", "actuelle", "apercu"])
              ]),
              _: 1
            }, 8, ["icone"]),
            i(bt, {
              id: "cw-sect-article",
              icone: e(ri),
              titre: "Article",
              description: "Le texte long de la fiche publique : contexte, calendrier, chiffres clés, images.",
              facultatif: ""
            }, ur({
              default: c(() => [
                Y.value ? (u(), $(vu, {
                  key: 0,
                  modelValue: O.value,
                  "onUpdate:modelValue": A[9] || (A[9] = (W) => O.value = W),
                  categorie: z.value,
                  nom: x.value
                }, null, 8, ["modelValue", "categorie", "nom"])) : (u(), _("div", Ru, [
                  i(e(le), {
                    id: "cw-md-toggle",
                    variant: "outline",
                    onClick: A[10] || (A[10] = (W) => Y.value = !0)
                  }, {
                    default: c(() => [...A[30] || (A[30] = [
                      j("Écrire l'article", -1)
                    ])]),
                    _: 1
                  }),
                  i(e(le), {
                    variant: "secondary",
                    class: "cp-trigger",
                    onClick: A[11] || (A[11] = (W) => ta("article"))
                  }, {
                    default: c(() => [
                      i(Q, {
                        icone: e(Tt),
                        class: "text-primary"
                      }, null, 8, ["icone"]),
                      A[31] || (A[31] = j(" Le rédiger avec l'assistant ", -1))
                    ]),
                    _: 1
                  })
                ]))
              ]),
              _: 2
            }, [
              Y.value ? {
                name: "action",
                fn: c(() => [
                  i(e(le), {
                    variant: "secondary",
                    size: "xs",
                    class: "cp-trigger",
                    onClick: A[8] || (A[8] = (W) => ta("article"))
                  }, {
                    default: c(() => [
                      i(Q, {
                        icone: e(Tt),
                        class: "text-primary"
                      }, null, 8, ["icone"]),
                      A[29] || (A[29] = j(" Rédiger avec l'assistant ", -1))
                    ]),
                    _: 1
                  })
                ]),
                key: "0"
              } : void 0
            ]), 1032, ["icone"]),
            i(bt, {
              id: "cw-sect-docs",
              icone: e(Wo),
              titre: "Documents",
              description: "Plans, délibérations, dossiers de concertation, en PDF, proposés au téléchargement sur la fiche.",
              facultatif: ""
            }, {
              default: c(() => [
                i(pu, {
                  modelValue: Z.value,
                  "onUpdate:modelValue": A[12] || (A[12] = (W) => Z.value = W),
                  existants: R.value
                }, null, 8, ["modelValue", "existants"])
              ]),
              _: 1
            }, 8, ["icone"])
          ]),
          k("aside", Fu, [
            i(e(et), { id: "cw-sect-publish" }, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...A[32] || (A[32] = [
                        j("Publication", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(ct), null, {
                  default: c(() => [
                    e(n).isAdmin ? (u(), $(Aa, {
                      key: 0,
                      id: "cw-publish",
                      modelValue: J.value,
                      "onUpdate:modelValue": A[13] || (A[13] = (W) => J.value = W),
                      libelle: "Publier sur la carte",
                      aide: me.value
                    }, null, 8, ["modelValue", "aide"])) : (u(), _("p", Nu, N(P.value && y.approuve ? "Ce projet est sur la carte publique : vos modifications y paraissent dès l'enregistrement." : "Un administrateur de l'espace relira le projet avant de le publier sur la carte."), 1)),
                    k("div", Hu, [
                      k("div", Wu, [
                        A[33] || (A[33] = k("h3", { class: "text-sm font-medium" }, "La fiche du projet", -1)),
                        k("span", Uu, N(He.value) + " sur " + N(ve.value.length), 1)
                      ]),
                      i(e(ps), {
                        "model-value": He.value / ve.value.length * 100,
                        class: "mt-2.5 h-1.5",
                        "aria-label": `${He.value} éléments remplis sur ${ve.value.length}`
                      }, null, 8, ["model-value", "aria-label"]),
                      k("ul", Ku, [
                        (u(!0), _(te, null, fe(ve.value, (W) => (u(), _("li", {
                          key: W.cle
                        }, [
                          k("button", {
                            type: "button",
                            class: "flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30",
                            onClick: (xe) => Qe(W.section)
                          }, [
                            k("span", {
                              class: oe([
                                "flex size-[1.125rem] shrink-0 items-center justify-center rounded-full transition-colors",
                                W.ok ? "bg-success text-background" : W.requis ? "border-[1.5px] border-dashed border-warning" : "border-[1.5px] border-dashed border-muted-foreground/40"
                              ]),
                              "aria-hidden": "true"
                            }, [
                              W.ok ? (u(), $(Q, {
                                key: 0,
                                icone: e(we),
                                class: "size-3"
                              }, null, 8, ["icone"])) : X("", !0)
                            ], 2),
                            k("span", {
                              class: oe(W.ok ? "" : "text-muted-foreground")
                            }, N(W.libelle), 3),
                            W.requis && !W.ok ? (u(), _("span", Gu, "À remplir")) : X("", !0),
                            k("span", Yu, N(W.ok ? ", rempli" : W.requis ? ", obligatoire" : ", facultatif"), 1)
                          ], 8, Zu)
                        ]))), 128))
                      ])
                    ]),
                    w.value ? (u(), $(e(St), {
                      key: 2,
                      variant: "destructive",
                      class: "mt-5"
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(wt) }, null, 8, ["icone"]),
                        i(e(qt), null, {
                          default: c(() => [
                            k("p", null, N(w.value) + ". Ce qui a déjà été enregistré est gardé : réessayez, seul le reste sera envoyé.", 1)
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    })) : X("", !0),
                    k("div", Ju, [
                      i(e(le), {
                        id: "cw-submit",
                        size: "lg",
                        class: "w-full",
                        disabled: V.value,
                        onClick: za
                      }, {
                        default: c(() => [
                          j(N(V.value ? "Enregistrement…" : ke.value), 1)
                        ]),
                        _: 1
                      }, 8, ["disabled"]),
                      i(e(le), {
                        variant: "ghost",
                        class: "w-full",
                        disabled: V.value,
                        onClick: Ea
                      }, {
                        default: c(() => [...A[34] || (A[34] = [
                          j("Annuler", -1)
                        ])]),
                        _: 1
                      }, 8, ["disabled"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            k("div", null, [
              A[35] || (A[35] = k("h2", { class: "px-1 text-sm font-medium" }, "Sur la carte", -1)),
              i(Kr, {
                class: "mt-3",
                image: be.value,
                categorie: F.value,
                "nom-categorie": z.value,
                nom: x.value,
                description: D.value
              }, null, 8, ["image", "categorie", "nom-categorie", "nom", "description"])
            ])
          ])
        ]),
        k("div", Xu, [
          i(e(le), {
            size: "lg",
            class: "w-full shadow-lg",
            disabled: V.value,
            onClick: za
          }, {
            default: c(() => [
              j(N(V.value ? "Enregistrement…" : ke.value), 1)
            ]),
            _: 1
          }, 8, ["disabled"])
        ])
      ], 64)),
      i(Ts, {
        ouvert: q.ouvert,
        "onUpdate:ouvert": A[14] || (A[14] = (W) => q.ouvert = W),
        cible: q.cible,
        "onUpdate:cible": A[15] || (A[15] = (W) => q.cible = W),
        projet: { nom: x.value, categorie: F.value ? e(_e)(F.value) : z.value, description: D.value, lien: E.value, article: O.value },
        onInserer: Gr
      }, null, 8, ["ouvert", "cible", "projet"])
    ], 512));
  }
}, ed = {
  __name: "Checkbox",
  props: {
    defaultValue: { type: null, required: !1 },
    modelValue: { type: null, required: !1 },
    disabled: { type: Boolean, required: !1 },
    parent: { type: Boolean, required: !1 },
    value: { type: null, required: !1 },
    id: { type: String, required: !1 },
    trueValue: { type: Boolean, required: !1 },
    falseValue: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    name: { type: String, required: !1 },
    required: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Ce(a, "class"), o = st(n, l);
    return (s, g) => (u(), $(e(Xl), re({ "data-slot": "checkbox" }, e(o), {
      class: e(se)(
        "bg-input/90 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-checked:border-primary border-transparent aria-invalid:aria-checked:border-primary aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 flex size-4 items-center justify-center rounded-[5px] border transition-shadow group-has-disabled/field:opacity-50 focus-visible:ring-3 aria-invalid:ring-3 peer relative shrink-0 outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
        a.class
      )
    }), {
      default: c((d) => [
        i(e(en), {
          "data-slot": "checkbox-indicator",
          class: "[&>svg]:size-3.5 grid place-content-center text-current transition-none"
        }, {
          default: c(() => [
            G(s.$slots, "default", Re(Fe(d)), () => [
              i(e(Ne), {
                icon: e(we),
                "stroke-width": 2
              }, null, 8, ["icon"])
            ])
          ]),
          _: 2
        }, 1024)
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Ja = {
  __name: "Select",
  props: {
    open: { type: Boolean, required: !1 },
    defaultOpen: { type: Boolean, required: !1 },
    defaultValue: { type: null, required: !1 },
    modelValue: { type: null, required: !1 },
    nullableValue: { type: String, required: !1 },
    by: { type: [String, Function], required: !1 },
    dir: { type: String, required: !1 },
    multiple: { type: Boolean, required: !1 },
    autocomplete: { type: String, required: !1 },
    disabled: { type: Boolean, required: !1 },
    name: { type: String, required: !1 },
    required: { type: Boolean, required: !1 }
  },
  emits: ["update:modelValue", "update:open"],
  setup(t, { emit: r }) {
    const n = st(t, r);
    return (o, s) => (u(), $(e(Qn), re({ "data-slot": "select" }, e(n)), {
      default: c((g) => [
        G(o.$slots, "default", Re(Fe(g)))
      ]),
      _: 3
    }, 16));
  }
}, Xa = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "SelectContent",
  props: {
    forceMount: { type: Boolean, required: !1 },
    position: { type: String, required: !1, default: "item-aligned" },
    bodyLock: { type: Boolean, required: !1 },
    loop: { type: Boolean, required: !1 },
    memoDependencies: { type: Array, required: !1 },
    side: { type: null, required: !1 },
    sideOffset: { type: Number, required: !1 },
    sideFlip: { type: Boolean, required: !1 },
    fallbackAxisSideDirection: { type: String, required: !1 },
    align: { type: null, required: !1, default: "center" },
    alignOffset: { type: Number, required: !1 },
    alignFlip: { type: Boolean, required: !1 },
    avoidCollisions: { type: Boolean, required: !1 },
    collisionBoundary: { type: null, required: !1 },
    collisionPadding: { type: [Number, Object], required: !1 },
    arrowPadding: { type: Number, required: !1 },
    hideShiftedArrow: { type: Boolean, required: !1 },
    sticky: { type: String, required: !1 },
    hideWhenDetached: { type: Boolean, required: !1 },
    positionStrategy: { type: String, required: !1 },
    updatePositionStrategy: { type: String, required: !1 },
    disableUpdateOnLayoutShift: { type: Boolean, required: !1 },
    prioritizePosition: { type: Boolean, required: !1 },
    reference: { type: null, required: !1 },
    dir: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    disableOutsidePointerEvents: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: [
    "closeAutoFocus",
    "escapeKeyDown",
    "pointerDownOutside"
  ],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Ce(a, "class"), o = st(n, l);
    return (s, g) => (u(), $(e(qo), null, {
      default: c(() => [
        i(e(mo), re({
          "data-slot": "select-content",
          "data-align-trigger": t.position === "item-aligned"
        }, { ...s.$attrs, ...e(o) }, {
          class: e(se)(
            "dark text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/5 dark:ring-foreground/10 min-w-36 rounded-3xl shadow-lg ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 relative z-50 max-h-(--reka-select-content-available-height) origin-(--reka-select-content-transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!",
            t.position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
            a.class
          )
        }), {
          default: c(() => [
            i(e(rd)),
            i(e(zo), {
              "data-position": t.position,
              class: oe(
                e(se)(
                  "data-[position=popper]:h-(--reka-select-trigger-height) data-[position=popper]:w-full data-[position=popper]:min-w-(--reka-select-trigger-width)"
                )
              )
            }, {
              default: c(() => [
                G(s.$slots, "default")
              ]),
              _: 3
            }, 8, ["data-position", "class"]),
            i(e(ad))
          ]),
          _: 3
        }, 16, ["data-align-trigger", "class"])
      ]),
      _: 3
    }));
  }
}), td = { class: "pointer-events-none absolute right-2 flex size-4 items-center justify-center" }, kt = {
  __name: "SelectItem",
  props: {
    value: { type: null, required: !0 },
    disabled: { type: Boolean, required: !1 },
    textValue: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class"), l = Je(a);
    return (n, o) => (u(), $(e(ko), re({ "data-slot": "select-item" }, e(l), {
      class: e(se)(
        "focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2.5 rounded-2xl py-2 pr-8 pl-3 text-sm font-medium [&_svg:not([class*=size-])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        r.class
      )
    }), {
      default: c(() => [
        k("span", td, [
          i(e(xo), null, {
            default: c(() => [
              G(n.$slots, "indicator-icon", {}, () => [
                i(e(Ne), {
                  icon: e(we),
                  "stroke-width": 2,
                  class: "pointer-events-none"
                }, null, 8, ["icon"])
              ])
            ]),
            _: 3
          })
        ]),
        i(e(wo), null, {
          default: c(() => [
            G(n.$slots, "default")
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, ad = {
  __name: "SelectScrollDownButton",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class"), l = Je(a);
    return (n, o) => (u(), $(e(Lo), re({ "data-slot": "select-scroll-down-button" }, e(l), {
      class: e(se)(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*=size-])]:size-4",
        r.class
      )
    }), {
      default: c(() => [
        G(n.$slots, "default", {}, () => [
          i(e(Ne), {
            icon: e(vr),
            "stroke-width": 2
          }, null, 8, ["icon"])
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, rd = {
  __name: "SelectScrollUpButton",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class"), l = Je(a);
    return (n, o) => (u(), $(e(Vo), re({ "data-slot": "select-scroll-up-button" }, e(l), {
      class: e(se)(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*=size-])]:size-4",
        r.class
      )
    }), {
      default: c(() => [
        G(n.$slots, "default", {}, () => [
          i(e(Ne), {
            icon: e(Ho),
            "stroke-width": 2
          }, null, 8, ["icon"])
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Qa = {
  __name: "SelectTrigger",
  props: {
    disabled: { type: Boolean, required: !1 },
    reference: { type: null, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    size: { type: String, required: !1, default: "default" }
  },
  setup(t) {
    const r = t, a = Ce(r, "class", "size"), l = Je(a);
    return (n, o) => (u(), $(e(Bo), re({
      "data-slot": "select-trigger",
      "data-size": t.size
    }, e(l), {
      class: e(se)(
        "bg-input/50 border-transparent data-placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-3xl border py-2 px-3 text-sm transition-[color,box-shadow,background-color] focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*=size-])]:size-4 flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        r.class
      )
    }), {
      default: c(() => [
        G(n.$slots, "default"),
        i(e(yo), { "as-child": "" }, {
          default: c(() => [
            i(e(Ne), {
              icon: e(vr),
              "stroke-width": 2,
              class: "text-muted-foreground size-4 pointer-events-none"
            }, null, 8, ["icon"])
          ]),
          _: 1
        })
      ]),
      _: 3
    }, 16, ["data-size", "class"]));
  }
}, er = {
  __name: "SelectValue",
  props: {
    placeholder: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 }
  },
  setup(t) {
    const r = t;
    return (a, l) => (u(), $(e(Ao), re({ "data-slot": "select-value" }, r), {
      default: c(() => [
        G(a.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
}, ld = {
  __name: "Pagination",
  props: {
    page: { type: Number, required: !1 },
    defaultPage: { type: Number, required: !1 },
    itemsPerPage: { type: Number, required: !0 },
    total: { type: Number, required: !1 },
    siblingCount: { type: Number, required: !1 },
    disabled: { type: Boolean, required: !1 },
    showEdges: { type: Boolean, required: !1 },
    clampPage: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["update:page"],
  setup(t, { emit: r }) {
    const a = t, l = r, n = Ce(a, "class"), o = st(n, l);
    return (s, g) => (u(), $(e(Ln), re({ "data-slot": "pagination" }, e(o), {
      class: e(se)("mx-auto flex w-full justify-center", a.class)
    }), {
      default: c((d) => [
        G(s.$slots, "default", Re(Fe(d)))
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, nd = {
  __name: "PaginationContent",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class");
    return (l, n) => (u(), $(e(Bn), re({ "data-slot": "pagination-content" }, e(a), {
      class: e(se)("gap-1 flex items-center", r.class)
    }), {
      default: c((o) => [
        G(l.$slots, "default", Re(Fe(o)))
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, od = {
  __name: "PaginationEllipsis",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class");
    return (l, n) => (u(), $(e(qn), re({ "data-slot": "pagination-ellipsis" }, e(a), {
      class: e(se)(
        "size-9 [&_svg:not([class*=size-])]:size-4 flex items-center justify-center",
        r.class
      )
    }), {
      default: c(() => [
        G(l.$slots, "default", {}, () => [
          i(e(Ne), {
            icon: e(ai),
            "stroke-width": 2
          }, null, 8, ["icon"]),
          n[0] || (n[0] = k("span", { class: "sr-only" }, "Autres pages", -1))
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, id = {
  __name: "PaginationItem",
  props: {
    value: { type: Number, required: !0 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    size: { type: null, required: !1, default: "icon" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    isActive: { type: Boolean, required: !1 }
  },
  setup(t) {
    const r = t, a = Ce(r, "class", "size", "isActive");
    return (l, n) => (u(), $(e(An), re({ "data-slot": "pagination-item" }, e(a), {
      class: e(se)(
        e(Sa)({ variant: t.isActive ? "outline" : "ghost", size: t.size }),
        r.class
      )
    }), {
      default: c(() => [
        G(l.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, sd = {
  __name: "PaginationNext",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    size: { type: null, required: !1, default: "default" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class", "size"), l = Je(a);
    return (n, o) => (u(), $(e(zn), re({
      "data-slot": "pagination-next",
      class: e(se)(e(Sa)({ variant: "ghost", size: t.size }), "pr-2!", r.class)
    }, e(l)), {
      default: c(() => [
        G(n.$slots, "default", {}, () => [
          o[0] || (o[0] = k("span", { class: "hidden sm:block" }, "Suivante", -1)),
          i(e(Ne), {
            icon: e(Pr),
            "stroke-width": 2,
            "data-icon": "inline-end"
          }, null, 8, ["icon"])
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, ud = {
  __name: "PaginationPrevious",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    size: { type: null, required: !1, default: "default" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const r = t, a = Ce(r, "class", "size"), l = Je(a);
    return (n, o) => (u(), $(e(Tn), re({
      "data-slot": "pagination-previous",
      class: e(se)(e(Sa)({ variant: "ghost", size: t.size }), "pl-2!", r.class)
    }, e(l)), {
      default: c(() => [
        G(n.$slots, "default", {}, () => [
          i(e(Ne), {
            icon: e(Jt),
            "stroke-width": 2,
            "data-icon": "inline-start"
          }, null, 8, ["icon"]),
          o[0] || (o[0] = k("span", { class: "hidden sm:block" }, "Précédente", -1))
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, dd = {
  key: 0,
  class: "flex flex-col items-center justify-between gap-3 sm:flex-row"
}, cd = { class: "text-sm text-muted-foreground tabular-nums" }, pd = {
  __name: "PaginationListe",
  props: /* @__PURE__ */ Pe({
    total: { type: Number, required: !0 },
    parPage: { type: Number, required: !0 }
  }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const r = Le(t, "modelValue"), a = t, l = M(() => Math.max(1, Math.ceil(a.total / a.parPage))), n = M(() => Math.min((r.value - 1) * a.parPage + 1, a.total)), o = M(() => Math.min(r.value * a.parPage, a.total));
    return (s, g) => l.value > 1 ? (u(), _("div", dd, [
      k("p", cd, N(n.value) + " à " + N(o.value) + " sur " + N(t.total), 1),
      i(e(ld), {
        page: r.value,
        "onUpdate:page": g[0] || (g[0] = (d) => r.value = d),
        total: t.total,
        "items-per-page": t.parPage,
        "sibling-count": 1,
        class: "mx-0 w-auto"
      }, {
        default: c(({ page: d }) => [
          i(e(nd), null, {
            default: c(({ items: f }) => [
              i(e(ud)),
              (u(!0), _(te, null, fe(f, (p, v) => (u(), _(te, { key: v }, [
                p.type === "page" ? (u(), $(e(id), {
                  key: 0,
                  value: p.value,
                  "is-active": p.value === d
                }, {
                  default: c(() => [
                    j(N(p.value), 1)
                  ]),
                  _: 2
                }, 1032, ["value", "is-active"])) : (u(), $(e(od), {
                  key: 1,
                  index: v
                }, null, 8, ["index"]))
              ], 64))), 128)),
              i(e(sd))
            ]),
            _: 2
          }, 1024)
        ]),
        _: 1
      }, 8, ["page", "total", "items-per-page"])
    ])) : X("", !0);
  }
}, sa = /* @__PURE__ */ new Map(), fd = { pending: "attente", approved: "publies" };
function vd(t) {
  sa.has(t) || sa.set(t, _t({ statut: "tous", recherche: "", categorie: "", tri: "created_at:desc", miens: !1, page: 1 }));
  const r = sa.get(t), a = fd[new URLSearchParams(location.search).get("status")];
  return a && (r.statut = a, r.page = 1), r;
}
const ua = 20, md = {
  "aria-labelledby": "file-titre",
  class: "mt-12"
}, gd = { class: "flex flex-wrap items-end justify-between gap-3" }, yd = { class: "mt-1.5 text-sm text-pretty text-muted-foreground" }, hd = { class: "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" }, bd = ["href", "onClick"], kd = { class: "flex flex-1 flex-col p-5" }, Cd = { class: "mt-2 line-clamp-2 font-medium text-balance" }, xd = { class: "mt-1 text-[0.8rem] text-muted-foreground" }, _d = { class: "mt-auto flex items-center gap-1 pt-5" }, wd = {
  __name: "FileAValider",
  props: {
    projets: { type: Array, required: !0 },
    total: { type: Number, required: !0 },
    parCategorie: { type: Object, required: !0 },
    equipe: { type: Map, default: null },
    enCours: { type: Set, required: !0 }
  },
  emits: ["publier", "tout-voir"],
  setup(t, { emit: r }) {
    const a = t, l = r, { store: n, formatDate: o } = he("contexte"), s = he("naviguer"), g = () => {
      const d = a.total;
      return `${d === 1 ? "Un projet attend" : `${d} projets attendent`} votre relecture. ${d === 1 ? "Il n'est" : "Ils ne sont"} pas encore visible${d === 1 ? "" : "s"} sur la carte.`;
    };
    return (d, f) => (u(), _("section", md, [
      k("div", gd, [
        k("div", null, [
          f[1] || (f[1] = k("h2", {
            id: "file-titre",
            class: "flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight"
          }, [
            k("span", {
              class: "size-2.5 rounded-full bg-warning",
              "aria-hidden": "true"
            }),
            j(" À valider avant publication ")
          ], -1)),
          k("p", yd, N(g()), 1)
        ]),
        t.total > t.projets.length ? (u(), $(e(le), {
          key: 0,
          variant: "outline",
          onClick: f[0] || (f[0] = (p) => l("tout-voir"))
        }, {
          default: c(() => [
            j(" Voir les " + N(t.total) + " projets ", 1),
            i(Q, {
              icone: e(Pr),
              "data-icon": "inline-end"
            }, null, 8, ["icone"])
          ]),
          _: 1
        })) : X("", !0)
      ]),
      k("ul", hd, [
        i(e(zr), { initial: !1 }, {
          default: c(() => [
            (u(!0), _(te, null, fe(t.projets, (p, v) => (u(), $(e($a), {
              key: p.id,
              as: "li",
              layout: "",
              initial: { opacity: 0, y: 12 },
              animate: { opacity: 1, y: 0, transition: { delay: 0.12 + v * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
              exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
              "data-id": p.id,
              class: "group/carte flex flex-col overflow-hidden rounded-4xl bg-card text-card-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10"
            }, {
              default: c(() => [
                k("a", {
                  href: e(de).projet(p.id),
                  class: "block overflow-hidden outline-none",
                  tabindex: "-1",
                  "aria-hidden": "true",
                  onClick: (y) => e(nt)(y, e(de).projet(p.id), { navigate: e(s) })
                }, [
                  i(ea, {
                    image: p.cover_url,
                    categorie: t.parCategorie[p.category],
                    grande: "",
                    class: "aspect-[16/9] w-full transition-transform duration-500 group-hover/carte:scale-[1.03]"
                  }, null, 8, ["image", "categorie"])
                ], 8, bd),
                k("div", kd, [
                  i(Qt, {
                    categorie: t.parCategorie[p.category],
                    nom: p.category,
                    class: "text-xs font-medium text-muted-foreground"
                  }, null, 8, ["categorie", "nom"]),
                  k("h3", Cd, N(p.project_name || "Sans nom"), 1),
                  k("p", xd, [
                    j(" Proposé " + N(e(ja)(p.created_at, e(o))), 1),
                    e(Nt)(p, e(n), t.equipe) ? (u(), _(te, { key: 0 }, [
                      j(", par " + N(e(Nt)(p, e(n), t.equipe)), 1)
                    ], 64)) : X("", !0)
                  ]),
                  k("div", _d, [
                    i(e(le), {
                      "data-action": "approve",
                      "data-id": p.id,
                      disabled: t.enCours.has(p.id),
                      onClick: (y) => l("publier", p)
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(we) }, null, 8, ["icone"]),
                        f[2] || (f[2] = j(" Publier ", -1))
                      ]),
                      _: 1
                    }, 8, ["data-id", "disabled", "onClick"]),
                    i(e(le), {
                      variant: "ghost",
                      as: "a",
                      href: e(de).projet(p.id),
                      onClick: (y) => e(nt)(y, e(de).projet(p.id), { navigate: e(s) })
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Ar) }, null, 8, ["icone"]),
                        f[3] || (f[3] = j(" Relire ", -1))
                      ]),
                      _: 1
                    }, 8, ["href", "onClick"])
                  ])
                ])
              ]),
              _: 2
            }, 1032, ["animate", "data-id"]))), 128))
          ]),
          _: 1
        })
      ])
    ]));
  }
}, Sd = ["data-id"], qd = { class: "min-w-0 flex-1" }, $d = ["href"], jd = { class: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] text-muted-foreground" }, Ld = { class: "relative z-10 flex shrink-0 items-center gap-1" }, Pd = {
  __name: "LigneProjet",
  props: {
    projet: { type: Object, required: !0 },
    categorie: { type: Object, default: null },
    equipe: { type: Map, default: null },
    occupe: { type: Boolean, default: !1 }
  },
  emits: ["publier", "supprimer"],
  setup(t, { emit: r }) {
    const a = t, l = r, { store: n, formatDate: o } = he("contexte"), s = he("naviguer"), g = M(() => a.projet.project_name || "Sans nom"), d = M(() => `${a.projet.approved ? "Ajouté" : "Proposé"} ${ja(a.projet.created_at, o)}`), f = M(() => Nt(a.projet, n, a.equipe));
    return (p, v) => (u(), _("li", {
      "data-id": t.projet.id,
      class: oe(["adm-list-item group/ligne relative flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted/40 sm:px-6", t.projet.approved ? "" : "adm-list-item--pending"])
    }, [
      i(ea, {
        image: t.projet.cover_url,
        categorie: t.categorie,
        class: "size-14 rounded-2xl ring-1 ring-foreground/5 sm:h-14 sm:w-20"
      }, null, 8, ["image", "categorie"]),
      k("div", qd, [
        k("a", {
          href: e(de).projet(t.projet.id),
          class: "adm-list-item__name line-clamp-2 font-medium outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline",
          onClick: v[0] || (v[0] = (y) => e(nt)(y, e(de).projet(t.projet.id), { navigate: e(s) }))
        }, N(g.value), 9, $d),
        k("p", jd, [
          i(Qt, {
            categorie: t.categorie,
            nom: t.projet.category
          }, null, 8, ["categorie", "nom"]),
          v[9] || (v[9] = k("span", { "aria-hidden": "true" }, "·", -1)),
          k("span", null, [
            j(N(d.value), 1),
            f.value ? (u(), _(te, { key: 0 }, [
              j(", par " + N(f.value), 1)
            ], 64)) : X("", !0)
          ]),
          t.projet.approved ? (u(), $(e(Ke), {
            key: 0,
            variant: "success",
            class: "adm-badge adm-badge--success sm:hidden"
          }, {
            default: c(() => [
              i(Q, { icone: e(we) }, null, 8, ["icone"]),
              v[7] || (v[7] = j(" Publié", -1))
            ]),
            _: 1
          })) : (u(), $(e(Ke), {
            key: 1,
            variant: "warning",
            class: "adm-badge adm-badge--warning sm:hidden"
          }, {
            default: c(() => [
              i(Q, { icone: e(Ft) }, null, 8, ["icone"]),
              v[8] || (v[8] = j(" À valider", -1))
            ]),
            _: 1
          }))
        ])
      ]),
      t.projet.approved ? (u(), $(e(Ke), {
        key: 0,
        variant: "success",
        class: "adm-badge adm-badge--success hidden sm:inline-flex"
      }, {
        default: c(() => [
          i(Q, { icone: e(we) }, null, 8, ["icone"]),
          v[10] || (v[10] = j(" Publié", -1))
        ]),
        _: 1
      })) : (u(), $(e(Ke), {
        key: 1,
        variant: "warning",
        class: "adm-badge adm-badge--warning hidden sm:inline-flex"
      }, {
        default: c(() => [
          i(Q, { icone: e(Ft) }, null, 8, ["icone"]),
          v[11] || (v[11] = j(" À valider", -1))
        ]),
        _: 1
      })),
      k("div", Ld, [
        e(n).isAdmin && !t.projet.approved ? (u(), $(e(le), {
          key: 0,
          variant: "outline",
          size: "sm",
          class: "hidden md:inline-flex",
          "data-action": "approve",
          "data-id": t.projet.id,
          disabled: t.occupe,
          onClick: v[1] || (v[1] = (y) => l("publier", !0))
        }, {
          default: c(() => [
            i(Q, { icone: e(we) }, null, 8, ["icone"]),
            v[12] || (v[12] = j(" Publier ", -1))
          ]),
          _: 1
        }, 8, ["data-id", "disabled"])) : X("", !0),
        i(e(wa), null, {
          default: c(() => [
            i(e(xa), { "as-child": "" }, {
              default: c(() => [
                i(e(le), {
                  variant: "ghost",
                  size: "icon-sm",
                  disabled: t.occupe,
                  "aria-label": `Actions du projet ${g.value}`
                }, {
                  default: c(() => [
                    i(Q, { icone: e(Ia) }, null, 8, ["icone"])
                  ]),
                  _: 1
                }, 8, ["disabled", "aria-label"])
              ]),
              _: 1
            }),
            i(e(_a), {
              align: "end",
              class: "w-52"
            }, {
              default: c(() => [
                i(e(Te), {
                  "data-action": "detail",
                  "data-id": t.projet.id,
                  onSelect: v[2] || (v[2] = (y) => e(s)(e(de).projet(t.projet.id)))
                }, {
                  default: c(() => [
                    i(Q, { icone: e(Ar) }, null, 8, ["icone"]),
                    v[13] || (v[13] = j(" Ouvrir la page du projet", -1))
                  ]),
                  _: 1
                }, 8, ["data-id"]),
                e(Ht)(e(n), t.projet) ? (u(), $(e(Te), {
                  key: 0,
                  "data-action": "edit",
                  "data-id": t.projet.id,
                  onSelect: v[3] || (v[3] = (y) => e(s)(e(de).modifier(t.projet.id)))
                }, {
                  default: c(() => [
                    i(Q, { icone: e(Xt) }, null, 8, ["icone"]),
                    v[14] || (v[14] = j(" Modifier", -1))
                  ]),
                  _: 1
                }, 8, ["data-id"])) : X("", !0),
                e(n).isAdmin && !t.projet.approved ? (u(), $(e(Te), {
                  key: 1,
                  class: "md:hidden",
                  onSelect: v[4] || (v[4] = (y) => l("publier", !0))
                }, {
                  default: c(() => [
                    i(Q, { icone: e(we) }, null, 8, ["icone"]),
                    v[15] || (v[15] = j(" Publier sur la carte", -1))
                  ]),
                  _: 1
                })) : X("", !0),
                e(n).isAdmin && t.projet.approved ? (u(), $(e(Te), {
                  key: 2,
                  "data-action": "unapprove",
                  "data-id": t.projet.id,
                  onSelect: v[5] || (v[5] = (y) => l("publier", !1))
                }, {
                  default: c(() => [
                    i(Q, { icone: e(Ir) }, null, 8, ["icone"]),
                    v[16] || (v[16] = j(" Retirer de la carte", -1))
                  ]),
                  _: 1
                }, 8, ["data-id"])) : X("", !0),
                e(Ht)(e(n), t.projet) ? (u(), _(te, { key: 3 }, [
                  i(e(mr)),
                  i(e(Te), {
                    variant: "destructive",
                    "data-action": "delete",
                    "data-id": t.projet.id,
                    onSelect: v[6] || (v[6] = (y) => l("supprimer"))
                  }, {
                    default: c(() => [
                      i(Q, { icone: e(Mt) }, null, 8, ["icone"]),
                      v[17] || (v[17] = j(" Supprimer", -1))
                    ]),
                    _: 1
                  }, 8, ["data-id"])
                ], 64)) : X("", !0)
              ]),
              _: 1
            })
          ]),
          _: 1
        })
      ])
    ], 10, Sd));
  }
}, Vd = { class: "grid grid-cols-3 gap-3 sm:gap-4" }, Md = { class: "mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between" }, Bd = {
  id: "contrib-tabs",
  class: "max-w-full"
}, Id = { class: "flex flex-col gap-2 sm:flex-row sm:items-center" }, Ad = { class: "flex gap-2" }, Ed = {
  key: 0,
  class: "mt-3 flex items-center gap-2"
}, zd = ["aria-busy"], Od = {
  key: 1,
  class: "divide-y",
  "aria-hidden": "true"
}, Td = { class: "flex-1 space-y-2" }, da = "toutes", Dd = {
  __name: "ListeProjets",
  setup(t) {
    const r = he("contexte"), { store: a, api: l, toast: n } = r, o = vd(a.city), s = B([]), g = B(0), d = B(!0), f = B([]), p = B(null), v = B(/* @__PURE__ */ new Set()), y = B({ attente: null, publies: null, mois: null, file: [] }), h = B(null), x = M(() => Object.fromEntries(f.value.map((S) => [S.category, S]))), z = M(() => !!(o.recherche || o.categorie || o.miens)), D = M(() => h.value || { attente: y.value.attente ?? 0, publies: y.value.publies ?? 0 }), E = M(() => [
      { valeur: "tous", libelle: "Tous", compte: D.value.attente + D.value.publies, attrs: { "data-status": "", class: "adm-tab" } },
      { valeur: "attente", libelle: "À valider", icone: Ft, compte: D.value.attente, attrs: { "data-status": "pending", class: "adm-tab" } },
      { valeur: "publies", libelle: "Publiés", icone: we, compte: D.value.publies, attrs: { "data-status": "approved", class: "adm-tab" } }
    ]), L = M({
      get: () => o.categorie || da,
      set: (S) => {
        o.categorie = S === da ? "" : S;
      }
    }), m = () => {
      const S = /* @__PURE__ */ new Date();
      return new Date(S.getFullYear(), S.getMonth(), 1).toISOString();
    };
    async function C() {
      try {
        const [S, b, P] = await Promise.all([
          l.listContributions({ page: 1, pageSize: 3, approved: !1 }),
          l.listContributions({ page: 1, pageSize: 1, approved: !0 }),
          l.listContributions({ page: 1, pageSize: 1, createdAfter: m() })
        ]);
        y.value = { attente: S.count, publies: b.count, mois: P.count, file: S.items };
      } catch (S) {
        console.warn("[administration] chiffres des projets", S);
      }
    }
    let O = 0;
    async function K() {
      const S = ++O;
      d.value = !0;
      const [b, P] = o.tri.split(":"), F = { search: o.recherche, category: o.categorie, mineOnly: o.miens, sortBy: b, sortDir: P }, I = { attente: !1, publies: !0 }[o.statut];
      try {
        const [U, ae, pe] = await Promise.all([
          l.listContributions({ ...F, page: o.page, pageSize: ua, approved: I }),
          z.value ? l.listContributions({ ...F, page: 1, pageSize: 1, approved: !1 }) : null,
          z.value ? l.listContributions({ ...F, page: 1, pageSize: 1, approved: !0 }) : null
        ]);
        if (S !== O) return;
        if (!U.items.length && o.page > 1 && U.count > 0) {
          o.page = Math.ceil(U.count / ua);
          return;
        }
        s.value = U.items, g.value = U.count, h.value = z.value ? { attente: ae.count, publies: pe.count } : null;
      } catch (U) {
        if (S !== O) return;
        n(`La liste n'a pas pu se charger : ${U.message}`, "error"), s.value = [], g.value = 0;
      }
      d.value = !1;
    }
    let Y;
    ie(() => o.recherche, () => {
      clearTimeout(Y), Y = setTimeout(() => {
        o.page = 1, K();
      }, 350);
    }), ie(() => [o.statut, o.categorie, o.tri, o.miens], () => {
      o.page = 1, K();
    }), ie(() => o.page, K), ge(() => {
      K(), C(), l.getCategories().then((S) => {
        f.value = S || [];
      }).catch(() => {
      }), Hr(l, a).then((S) => {
        p.value = S;
      });
    });
    const R = Nr(r);
    async function Z(S, b) {
      v.value = new Set(v.value).add(S);
      try {
        await b();
      } finally {
        const P = new Set(v.value);
        P.delete(S), v.value = P;
      }
    }
    const J = () => Promise.all([K(), C()]), T = (S, b) => Z(S.id, async () => {
      await R.publier(S, b) && await J();
    }), V = (S) => Z(S.id, async () => {
      await R.supprimer(S) && await J();
    }), w = B(null);
    function H() {
      var S;
      o.statut = "attente", (S = w.value) == null || S.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    const q = M(() => o.recherche || o.categorie ? { titre: "Aucun projet ne correspond", texte: "Changez la recherche ou la catégorie pour élargir la liste." } : o.statut === "attente" ? { titre: "Aucun projet à valider", texte: "Les projets proposés par l'équipe apparaîtront ici avant leur publication." } : o.statut === "publies" ? { titre: "Aucun projet publié", texte: "Un projet publié apparaît sur la carte de l'espace." } : { titre: "Aucun projet pour l'instant", texte: "Créez le premier projet de l'espace avec le bouton Nouveau projet." });
    return (S, b) => (u(), _("div", null, [
      k("div", Vd, [
        i(aa, {
          icone: e(Ft),
          valeur: y.value.attente,
          libelle: e(a).isAdmin ? y.value.attente === 1 ? "projet à valider" : "projets à valider" : "en attente de relecture",
          ton: y.value.attente ? "attention" : "neutre",
          cliquable: "",
          actif: e(o).statut === "attente",
          rang: 0,
          onChoisir: H
        }, null, 8, ["icone", "valeur", "libelle", "ton", "actif"]),
        i(aa, {
          icone: e(Ko),
          valeur: y.value.publies,
          libelle: y.value.publies === 1 ? "projet publié" : "projets publiés",
          ton: "succes",
          rang: 1
        }, null, 8, ["icone", "valeur", "libelle"]),
        i(aa, {
          icone: e(Uo),
          valeur: y.value.mois,
          libelle: y.value.mois === 1 ? "proposé ce mois-ci" : "proposés ce mois-ci",
          rang: 2
        }, null, 8, ["icone", "valeur", "libelle"])
      ]),
      e(a).isAdmin && y.value.file.length ? (u(), $(wd, {
        key: 0,
        projets: y.value.file,
        total: y.value.attente,
        "par-categorie": x.value,
        equipe: p.value,
        "en-cours": v.value,
        onPublier: b[0] || (b[0] = (P) => T(P, !0)),
        onToutVoir: H
      }, null, 8, ["projets", "total", "par-categorie", "equipe", "en-cours"])) : X("", !0),
      k("section", {
        ref_key: "liste",
        ref: w,
        "aria-label": "Tous les projets",
        class: "mt-12 scroll-mt-6"
      }, [
        b[12] || (b[12] = k("h2", { class: "font-heading text-xl font-semibold tracking-tight" }, "Tous les projets", -1)),
        k("div", Md, [
          k("div", Bd, [
            i(Pt, {
              modelValue: e(o).statut,
              "onUpdate:modelValue": b[1] || (b[1] = (P) => e(o).statut = P),
              options: E.value,
              etiquette: "Filtrer les projets par état"
            }, null, 8, ["modelValue", "options"])
          ]),
          k("div", Id, [
            i(pr, {
              id: "contrib-search",
              modelValue: e(o).recherche,
              "onUpdate:modelValue": b[2] || (b[2] = (P) => e(o).recherche = P),
              etiquette: "Rechercher un projet par son nom ou sa description",
              indication: "Rechercher un projet",
              class: "sm:w-64"
            }, null, 8, ["modelValue"]),
            k("div", Ad, [
              i(e(Ja), {
                modelValue: L.value,
                "onUpdate:modelValue": b[3] || (b[3] = (P) => L.value = P)
              }, {
                default: c(() => [
                  i(e(Qa), {
                    id: "contrib-filter-cat",
                    "aria-label": "Filtrer par catégorie",
                    class: "h-10! min-w-0 flex-1 sm:w-48 sm:flex-none"
                  }, {
                    default: c(() => [
                      i(e(er))
                    ]),
                    _: 1
                  }),
                  i(e(Xa), null, {
                    default: c(() => [
                      i(e(kt), { value: da }, {
                        default: c(() => [...b[7] || (b[7] = [
                          j("Toutes les catégories", -1)
                        ])]),
                        _: 1
                      }),
                      (u(!0), _(te, null, fe(f.value, (P) => (u(), $(e(kt), {
                        key: P.category,
                        value: P.category
                      }, {
                        default: c(() => [
                          j(N(e(_e)(P)), 1)
                        ]),
                        _: 2
                      }, 1032, ["value"]))), 128))
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }, 8, ["modelValue"]),
              i(e(Ja), {
                modelValue: e(o).tri,
                "onUpdate:modelValue": b[4] || (b[4] = (P) => e(o).tri = P)
              }, {
                default: c(() => [
                  i(e(Qa), {
                    id: "contrib-sort",
                    "aria-label": "Trier les projets",
                    class: "h-10! w-40 shrink-0"
                  }, {
                    default: c(() => [
                      i(e(er))
                    ]),
                    _: 1
                  }),
                  i(e(Xa), { align: "end" }, {
                    default: c(() => [
                      i(e(kt), { value: "created_at:desc" }, {
                        default: c(() => [...b[8] || (b[8] = [
                          j("Plus récents", -1)
                        ])]),
                        _: 1
                      }),
                      i(e(kt), { value: "created_at:asc" }, {
                        default: c(() => [...b[9] || (b[9] = [
                          j("Plus anciens", -1)
                        ])]),
                        _: 1
                      }),
                      i(e(kt), { value: "project_name:asc" }, {
                        default: c(() => [...b[10] || (b[10] = [
                          j("Nom de A à Z", -1)
                        ])]),
                        _: 1
                      })
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }, 8, ["modelValue"])
            ])
          ])
        ]),
        e(a).isAdmin ? X("", !0) : (u(), _("div", Ed, [
          i(e(ed), {
            id: "contrib-mine-only",
            modelValue: e(o).miens,
            "onUpdate:modelValue": b[5] || (b[5] = (P) => e(o).miens = P)
          }, null, 8, ["modelValue"]),
          i(e(cr), {
            for: "contrib-mine-only",
            class: "font-normal"
          }, {
            default: c(() => [...b[11] || (b[11] = [
              j("Seulement mes projets", -1)
            ])]),
            _: 1
          })
        ])),
        k("div", {
          id: "contrib-list-body",
          class: "mt-5 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10",
          "aria-busy": d.value
        }, [
          !d.value && !s.value.length ? (u(), $(fr, {
            key: 0,
            icone: e(gr),
            titre: q.value.titre,
            texte: q.value.texte
          }, null, 8, ["icone", "titre", "texte"])) : d.value && !s.value.length ? (u(), _("ul", Od, [
            (u(), _(te, null, fe(6, (P) => k("li", {
              key: P,
              class: "adm-skeleton flex items-center gap-4 px-4 py-4 sm:px-6"
            }, [
              i(e(ye), { class: "size-14 shrink-0 rounded-2xl sm:w-20" }),
              k("div", Td, [
                i(e(ye), { class: "h-4 w-2/5" }),
                i(e(ye), { class: "h-3 w-1/4" })
              ]),
              i(e(ye), { class: "hidden h-5 w-20 rounded-full sm:block" })
            ])), 64))
          ])) : (u(), _("ul", {
            key: 2,
            class: oe(["divide-y transition-opacity", d.value ? "opacity-60" : ""])
          }, [
            (u(!0), _(te, null, fe(s.value, (P) => (u(), $(Pd, {
              key: P.id,
              projet: P,
              categorie: x.value[P.category] || null,
              equipe: p.value,
              occupe: v.value.has(P.id),
              onPublier: (F) => T(P, F),
              onSupprimer: (F) => V(P)
            }, null, 8, ["projet", "categorie", "equipe", "occupe", "onPublier", "onSupprimer"]))), 128))
          ], 2))
        ], 8, zd),
        i(pd, {
          id: "contrib-pagination",
          modelValue: e(o).page,
          "onUpdate:modelValue": b[6] || (b[6] = (P) => e(o).page = P),
          total: g.value,
          "par-page": e(ua),
          class: "mt-5"
        }, null, 8, ["modelValue", "total", "par-page"])
      ], 512)
    ]));
  }
}, Rd = {
  id: "contrib-detail",
  class: "mx-auto max-w-6xl"
}, Fd = {
  key: 0,
  "aria-busy": "true"
}, Nd = { class: "mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" }, Hd = ["href"], Wd = { class: "mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start" }, Ud = { class: "min-w-0 space-y-6" }, Kd = {
  key: 0,
  class: "sp-description text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty"
}, Zd = {
  key: 1,
  class: "flex flex-wrap gap-1.5"
}, Gd = ["href"], Yd = { class: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg]:size-4" }, Jd = { class: "min-w-0 flex-1" }, Xd = { class: "block truncate font-medium" }, Qd = ["innerHTML"], ec = { class: "divide-y" }, tc = ["href"], ac = { class: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive [&_svg]:size-4" }, rc = { class: "min-w-0 flex-1 truncate font-medium group-hover/doc:underline" }, lc = {
  class: "order-first space-y-6 lg:sticky lg:top-8 lg:order-none",
  "aria-label": "Publication du projet"
}, nc = { class: "mt-3 text-sm text-pretty text-muted-foreground" }, oc = ["href"], ic = {
  __name: "PageProjet",
  props: { id: { type: Number, required: !0 } },
  setup(t) {
    const r = t, a = he("contexte"), l = he("naviguer"), { store: n, api: o, toast: s, formatDate: g, carte: d } = a, f = Nr(a), p = La(), v = B(null), y = B([]), h = B(null), x = B([]), z = B(""), D = B(!1), E = B(null);
    let L = null, m = [], C = null;
    const O = M(() => y.value.find((q) => {
      var S;
      return q.category === ((S = v.value) == null ? void 0 : S.category);
    }) || null), K = M(() => {
      var q;
      return (q = v.value) != null && q.approved ? gs(v.value) : null;
    }), Y = M(() => Ht(n, v.value)), R = M(() => {
      var S;
      const q = (S = v.value) == null ? void 0 : S.tags;
      return (Array.isArray(q) ? q : String(q ?? "").split(",")).map((b) => String(b).trim()).filter(Boolean);
    }), Z = M(() => {
      const q = v.value;
      if (!q) return "";
      const S = Nt(q, n, h.value);
      return `${`${q.approved ? "Ajouté" : "Proposé"} ${ja(q.created_at, g)}${S ? ` par ${S}` : ""}.`} ${q.approved ? "Visible sur la carte de l'espace." : "Pas encore visible sur la carte."}`;
    });
    ge(async () => {
      const [q, S, b] = await Promise.all([
        o.getContribution(r.id).catch(() => null),
        o.getCategories().catch(() => []),
        Hr(o, n)
      ]);
      if (!q) {
        s("Ce projet est introuvable : il a peut-être été supprimé.", "error"), l(de.liste, { remplacer: !0 });
        return;
      }
      y.value = S || [], h.value = b, v.value = q;
      const [P, F] = await Promise.all([
        o.getConsultationDossiers(q.project_name).catch(() => []),
        q.markdown_url ? fetch(q.markdown_url).then((I) => I.ok ? I.text() : "").catch(() => "") : ""
      ]);
      x.value = P || [], z.value = await J(F), await De(), T(q);
    });
    async function J(q) {
      if (!q) return "";
      try {
        return await window.MarkdownUtils.loadDeps(), window.MarkdownUtils.renderMarkdown(q).html;
      } catch (S) {
        console.warn("[administration] rendu de l'article", S);
        const b = document.createElement("p");
        return b.textContent = q, b.outerHTML;
      }
    }
    async function T(q) {
      if (!(!q.geojson_url || !E.value || !window.maplibregl))
        try {
          const [{ marque: S, fonds: b }, P] = await Promise.all([
            Wr(o, n.city),
            fetch(q.geojson_url).then((F) => {
              if (!F.ok) throw new Error(`tracé illisible (${F.status})`);
              return F.json();
            })
          ]);
          if (!E.value) return;
          m = b, C = (S == null ? void 0 : S.default_basemap) || null, L = await d.createMiniMap({
            container: E.value,
            center: Ur(S).centre,
            basemap: d.pickBasemap(m, { preferred: C, theme: p.value }),
            geojson: P,
            trackStyles: ft(O.value),
            fallbackColor: Ye(O.value, "#0B0B0C"),
            theme: p.value
          }), L.fitTo(P);
        } catch (S) {
          console.warn("[administration] carte du projet", S);
        }
    }
    ie(p, (q) => L == null ? void 0 : L.setTheme(q, C ? null : d.pickBasemap(m, { theme: q }))), je(() => {
      L == null || L.destroy(), L = null;
    });
    async function V() {
      D.value = !0;
      const q = !v.value.approved;
      await f.publier(v.value, q) && (v.value = { ...v.value, approved: q }), D.value = !1;
    }
    async function w() {
      D.value = !0, await f.supprimer(v.value) && l(de.liste, { remplacer: !0 }), D.value = !1;
    }
    const H = (q, S) => nt(q, S, { navigate: l });
    return (q, S) => (u(), _("div", Rd, [
      v.value ? (u(), _(te, { key: 1 }, [
        i(qa, {
          titre: v.value.project_name || "Sans nom",
          texte: Z.value
        }, {
          avant: c(() => [
            k("a", {
              href: e(de).liste,
              class: "mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4",
              onClick: S[0] || (S[0] = (b) => H(b, e(de).liste))
            }, [
              i(Q, { icone: e(Jt) }, null, 8, ["icone"]),
              S[2] || (S[2] = j(" Contributions ", -1))
            ], 8, Hd),
            i(Qt, {
              categorie: O.value,
              nom: v.value.category,
              class: "text-sm font-medium text-muted-foreground"
            }, null, 8, ["categorie", "nom"])
          ]),
          default: c(() => [
            Y.value ? (u(), $(e(le), {
              key: 0,
              id: "sp-edit",
              variant: "outline",
              size: "lg",
              as: "a",
              href: e(de).modifier(v.value.id),
              onClick: S[1] || (S[1] = (b) => H(b, e(de).modifier(v.value.id)))
            }, {
              default: c(() => [
                i(Q, { icone: e(Xt) }, null, 8, ["icone"]),
                S[3] || (S[3] = j(" Modifier ", -1))
              ]),
              _: 1
            }, 8, ["href"])) : X("", !0),
            Y.value || K.value ? (u(), $(e(wa), { key: 1 }, {
              default: c(() => [
                i(e(xa), { "as-child": "" }, {
                  default: c(() => [
                    i(e(le), {
                      variant: "outline",
                      size: "icon-lg",
                      "aria-label": "Autres actions"
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Ia) }, null, 8, ["icone"])
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(_a), {
                  align: "end",
                  class: "w-56"
                }, {
                  default: c(() => [
                    K.value ? (u(), $(e(Te), {
                      key: 0,
                      as: "a",
                      href: K.value,
                      target: "_blank",
                      rel: "noopener"
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(va) }, null, 8, ["icone"]),
                        S[4] || (S[4] = j(" Voir la fiche publique ", -1))
                      ]),
                      _: 1
                    }, 8, ["href"])) : X("", !0),
                    Y.value ? (u(), $(e(Te), {
                      key: 1,
                      id: "sp-delete",
                      variant: "destructive",
                      disabled: D.value,
                      onSelect: w
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(Mt) }, null, 8, ["icone"]),
                        S[5] || (S[5] = j(" Supprimer le projet ", -1))
                      ]),
                      _: 1
                    }, 8, ["disabled"])) : X("", !0)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : X("", !0)
          ]),
          _: 1
        }, 8, ["titre", "texte"]),
        k("div", Wd, [
          k("div", Ud, [
            v.value.cover_url ? (u(), $(e($a), {
              key: 0,
              initial: { opacity: 0, scale: 0.985 },
              animate: { opacity: 1, scale: 1 },
              transition: { duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }
            }, {
              default: c(() => [
                i(ea, {
                  image: v.value.cover_url,
                  categorie: O.value,
                  grande: "",
                  class: "sp-cover aspect-[16/9] w-full rounded-4xl ring-1 ring-foreground/5"
                }, null, 8, ["image", "categorie"])
              ]),
              _: 1
            })) : X("", !0),
            v.value.description || e(pt)(v.value.official_url) || R.value.length ? (u(), $(e(et), { key: 1 }, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...S[6] || (S[6] = [
                        j("Le projet", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(ct), { class: "space-y-5" }, {
                  default: c(() => [
                    v.value.description ? (u(), _("p", Kd, N(v.value.description), 1)) : X("", !0),
                    R.value.length ? (u(), _("div", Zd, [
                      (u(!0), _(te, null, fe(R.value, (b) => (u(), $(e(Ke), {
                        key: b,
                        variant: "secondary"
                      }, {
                        default: c(() => [
                          j(N(b), 1)
                        ]),
                        _: 2
                      }, 1024))), 128))
                    ])) : X("", !0),
                    e(pt)(v.value.official_url) ? (u(), _("a", {
                      key: 2,
                      href: e(pt)(v.value.official_url),
                      target: "_blank",
                      rel: "noopener",
                      class: "sp-meta-item group/lien flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm transition-colors hover:bg-muted"
                    }, [
                      k("span", Yd, [
                        i(Q, { icone: e(ti) }, null, 8, ["icone"])
                      ]),
                      k("span", Jd, [
                        S[7] || (S[7] = k("span", { class: "block text-xs text-muted-foreground" }, "Site officiel du projet", -1)),
                        k("span", Xd, N(v.value.official_url), 1)
                      ]),
                      i(Q, {
                        icone: e(Ra),
                        class: "size-4 text-muted-foreground transition-transform group-hover/lien:translate-x-0.5 group-hover/lien:-translate-y-0.5"
                      }, null, 8, ["icone"])
                    ], 8, Gd)) : X("", !0)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : X("", !0),
            v.value.geojson_url ? (u(), $(e(et), {
              key: 2,
              class: "pb-0"
            }, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...S[8] || (S[8] = [
                        j("Emplacement", -1)
                      ])]),
                      _: 1
                    }),
                    i(e(ma), null, {
                      default: c(() => [...S[9] || (S[9] = [
                        j("Le tracé du projet, dans le style de sa catégorie sur la carte publique.", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                k("div", {
                  ref_key: "conteneurCarte",
                  ref: E,
                  class: "h-80 bg-muted sm:h-96"
                }, null, 512)
              ]),
              _: 1
            })) : X("", !0),
            z.value ? (u(), $(e(et), { key: 3 }, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...S[10] || (S[10] = [
                        j("Article", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(ct), null, {
                  default: c(() => [
                    k("div", {
                      class: "article-projet",
                      innerHTML: z.value
                    }, null, 8, Qd)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : X("", !0),
            x.value.length ? (u(), $(e(et), { key: 4 }, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...S[11] || (S[11] = [
                        j("Documents", -1)
                      ])]),
                      _: 1
                    }),
                    i(e(ma), null, {
                      default: c(() => [
                        j(N(x.value.length === 1 ? "Un document joint" : `${x.value.length} documents joints`) + " à la fiche publique.", 1)
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(ct), null, {
                  default: c(() => [
                    k("ul", ec, [
                      (u(!0), _(te, null, fe(x.value, (b) => (u(), _("li", {
                        key: b.id
                      }, [
                        k("a", {
                          href: e(pt)(b.pdf_url),
                          target: "_blank",
                          rel: "noopener",
                          class: "group/doc flex items-center gap-3 py-3 text-sm"
                        }, [
                          k("span", ac, [
                            i(Q, { icone: e(Jo) }, null, 8, ["icone"])
                          ]),
                          k("span", rc, N(b.title || "Document"), 1),
                          i(Q, {
                            icone: e(Ra),
                            class: "size-4 text-muted-foreground"
                          }, null, 8, ["icone"])
                        ], 8, tc)
                      ]))), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : X("", !0)
          ]),
          k("aside", lc, [
            i(e(et), null, {
              default: c(() => [
                i(e(tt), null, {
                  default: c(() => [
                    i(e(at), { as: "h2" }, {
                      default: c(() => [...S[12] || (S[12] = [
                        j("Publication", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                i(e(ct), null, {
                  default: c(() => [
                    v.value.approved ? (u(), $(e(Ke), {
                      key: 0,
                      variant: "success",
                      class: "adm-badge adm-badge--success h-6 px-2.5"
                    }, {
                      default: c(() => [
                        i(Q, { icone: e(we) }, null, 8, ["icone"]),
                        S[13] || (S[13] = j(" Publié sur la carte", -1))
                      ]),
                      _: 1
                    })) : (u(), $(e(Ke), {
                      key: 1,
                      variant: "warning",
                      class: "adm-badge adm-badge--warning h-6 px-2.5"
                    }, {
                      default: c(() => [...S[14] || (S[14] = [
                        j("À valider", -1)
                      ])]),
                      _: 1
                    })),
                    k("p", nc, [
                      v.value.approved ? (u(), _(te, { key: 0 }, [
                        j("Les habitants le voient sur la carte et dans les résultats de recherche.")
                      ], 64)) : e(n).isAdmin ? (u(), _(te, { key: 1 }, [
                        j("Une fois publié, le projet apparaît sur la carte et dans les résultats de recherche.")
                      ], 64)) : (u(), _(te, { key: 2 }, [
                        j("Un administrateur de l'espace le relira avant de le publier sur la carte.")
                      ], 64))
                    ]),
                    e(n).isAdmin ? (u(), $(e(le), {
                      key: 2,
                      id: "sp-toggle-approve",
                      class: "mt-5 w-full",
                      size: "lg",
                      variant: v.value.approved ? "outline" : "default",
                      disabled: D.value,
                      onClick: V
                    }, {
                      default: c(() => [
                        v.value.approved ? (u(), _(te, { key: 0 }, [
                          i(Q, { icone: e(Ir) }, null, 8, ["icone"]),
                          S[15] || (S[15] = j(" Retirer de la carte", -1))
                        ], 64)) : (u(), _(te, { key: 1 }, [
                          i(Q, { icone: e(we) }, null, 8, ["icone"]),
                          S[16] || (S[16] = j(" Publier sur la carte", -1))
                        ], 64))
                      ]),
                      _: 1
                    }, 8, ["variant", "disabled"])) : X("", !0)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            k("div", null, [
              S[18] || (S[18] = k("h2", { class: "px-1 text-sm font-medium" }, "Sur la carte", -1)),
              i(Kr, {
                class: "mt-3",
                image: v.value.cover_url,
                categorie: O.value,
                "nom-categorie": v.value.category,
                nom: v.value.project_name || "",
                description: v.value.description || ""
              }, null, 8, ["image", "categorie", "nom-categorie", "nom", "description"]),
              K.value ? (u(), _("a", {
                key: 0,
                href: K.value,
                target: "_blank",
                rel: "noopener",
                class: "mt-3 inline-flex items-center gap-1.5 px-1 text-sm font-medium underline-offset-4 hover:underline [&_svg]:size-4"
              }, [
                i(Q, { icone: e(va) }, null, 8, ["icone"]),
                S[17] || (S[17] = j(" Voir la fiche publique ", -1))
              ], 8, oc)) : X("", !0)
            ])
          ])
        ])
      ], 64)) : (u(), _("div", Fd, [
        i(e(ye), { class: "h-4 w-28" }),
        i(e(ye), { class: "mt-8 h-12 w-3/4 rounded-2xl" }),
        i(e(ye), { class: "mt-4 h-4 w-1/2" }),
        k("div", Nd, [
          i(e(ye), { class: "aspect-[16/9] w-full rounded-4xl" }),
          i(e(ye), { class: "hidden h-72 rounded-4xl lg:block" })
        ])
      ]))
    ]));
  }
}, sc = {
  key: 2,
  class: "mx-auto max-w-6xl"
}, uc = {
  key: 0,
  "aria-label": "Pages de la section Contributions",
  class: "mt-10 flex gap-6 border-b"
}, dc = ["href", "data-tab", "aria-current", "onClick"], cc = {
  __name: "ContributionsEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(t) {
    const r = t, { store: a, router: l } = r.contexte, n = B(Ka(location.pathname));
    n.value.page === "categories" && !a.isAdmin && (n.value = { page: "liste" }), n.value.page === "liste" && location.pathname !== de.liste && l.navigate(de.liste + location.search, { replace: !0, skipRender: !0 });
    function o(v, { remplacer: y = !1 } = {}) {
      l.navigate(v, { replace: y, skipRender: !0 }), n.value = Ka(v), window.scrollTo({ top: 0 });
    }
    Bl("naviguer", o);
    const s = M(() => n.value.page === "categories" ? "liste" : `${n.value.page}-${n.value.id ?? ""}`), g = [
      { page: "liste", adresse: de.liste, libelle: "Projets", icone: gr },
      { page: "categories", adresse: de.categories, libelle: "Catégories", icone: Br }
    ], d = M(() => n.value.page === "categories" ? "Les catégories rangent les projets sur la carte : chacune a son icône, sa couleur et le style de ses tracés." : a.isAdmin ? "Les projets proposés par l'équipe. Un administrateur les relit, puis les publie sur la carte de l'espace." : "Proposez un projet : un administrateur de l'espace le relira avant de le publier sur la carte."), f = B(null);
    function p(v, y) {
      nt(v, y.adresse, { navigate: (h) => o(h, { remplacer: !0 }) });
    }
    return (v, y) => (u(), $(e(zr), {
      mode: "wait",
      initial: !1
    }, {
      default: c(() => [
        (u(), $(e($a), {
          key: s.value,
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -4 },
          transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
        }, {
          default: c(() => [
            n.value.page === "formulaire" ? (u(), $(Qu, {
              key: 0,
              id: n.value.id
            }, null, 8, ["id"])) : n.value.page === "projet" ? (u(), $(ic, {
              key: 1,
              id: n.value.id
            }, null, 8, ["id"])) : (u(), _("div", sc, [
              i(qa, {
                surtitre: "Carte des projets",
                titre: "Contributions.",
                suite: "Ce que la carte montre aux habitants.",
                texte: d.value
              }, {
                default: c(() => [
                  n.value.page === "liste" ? (u(), $(e(le), {
                    key: 0,
                    id: "contrib-new",
                    size: "lg",
                    as: "a",
                    href: e(de).nouveau,
                    onClick: y[0] || (y[0] = (h) => e(nt)(h, e(de).nouveau, { navigate: o }))
                  }, {
                    default: c(() => [
                      i(Q, { icone: e(fa) }, null, 8, ["icone"]),
                      y[2] || (y[2] = j(" Nouveau projet ", -1))
                    ]),
                    _: 1
                  }, 8, ["href"])) : (u(), $(e(le), {
                    key: 1,
                    id: "cat-add-btn",
                    size: "lg",
                    onClick: y[1] || (y[1] = (h) => {
                      var x;
                      return (x = f.value) == null ? void 0 : x.nouvelle();
                    })
                  }, {
                    default: c(() => [
                      i(Q, { icone: e(fa) }, null, 8, ["icone"]),
                      y[3] || (y[3] = j(" Nouvelle catégorie ", -1))
                    ]),
                    _: 1
                  }))
                ]),
                _: 1
              }, 8, ["texte"]),
              e(a).isAdmin ? (u(), _("nav", uc, [
                (u(), _(te, null, fe(g, (h) => k("a", {
                  key: h.page,
                  href: h.adresse,
                  "data-tab": h.page === "liste" ? "projets" : "categories",
                  "aria-current": n.value.page === h.page ? "page" : void 0,
                  class: oe([
                    "-mb-px inline-flex h-11 items-center gap-2 border-b-2 text-sm font-medium transition-colors outline-none focus-visible:text-foreground [&_svg]:size-4",
                    n.value.page === h.page ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                  ]),
                  onClick: (x) => p(x, h)
                }, [
                  i(Q, {
                    icone: h.icone
                  }, null, 8, ["icone"]),
                  j(" " + N(h.libelle), 1)
                ], 10, dc)), 64))
              ])) : X("", !0),
              n.value.page === "liste" ? (u(), $(Dd, {
                key: 1,
                class: oe(e(a).isAdmin ? "mt-8" : "mt-10")
              }, null, 8, ["class"])) : (u(), $(us, {
                key: 2,
                ref_key: "categories",
                ref: f,
                class: "mt-8"
              }, null, 512))
            ]))
          ]),
          _: 1
        }))
      ]),
      _: 1
    }));
  }
};
function yc(t, r) {
  return Il(cc, t, r);
}
export {
  yc as monter
};
