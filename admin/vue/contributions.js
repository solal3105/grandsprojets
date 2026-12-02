import { aJ as xa, aK as _a, r as A, c as z, x as Ie, d as re, u as de, s as ka, e as Wt, O as mt, w as le, aL as Gt, o as me, a7 as Ve, U as $t, q as d, at as V, h as B, j as c, k as Q, l as e, m as ue, a1 as Sa, v as xe, aM as Yt, ae as Oe, P as ce, V as Zt, W as X, av as ae, i as wt, Y as Vt, a0 as n, aa as Jt, J as tt, aN as Be, N as Ca, L as Me, aO as ml, a3 as $a, aP as gl, ab as yl, aQ as ut, aw as pe, ac as hl, an as x, aR as bl, aS as Va, aT as wl, aU as xl, aV as _l, aW as kl, aX as Sl, aY as Cl, M as qa, aZ as qt, a_ as $l, a$ as Vl, b0 as ql, b1 as jl, b2 as Pl, b3 as ia, b4 as Il, b5 as Ml, n as Le, C as Al, y as Lt, z as Rt, b6 as El, ao as E, a4 as Tl, a9 as ua, R as ja, b7 as Bl, T as Dl, f as zl, ai as Ll, ap as H, aj as ne, b8 as ge, ax as Pe, ak as J, al as se, b9 as fe, aq as te, am as dt, aG as Rl, aH as Ol, E as Fl, as as qe, ba as Pa, aD as Ia, az as Ma, aB as Aa, aC as Xe, ay as da, ad as jt, bb as Ea, ar as Ul, bc as Nl, aE as Ot, bd as Hl, aI as Kl } from "./DropdownMenuItem-CDOjY0TN.js";
import { i as ze, a as Qe, u as Ta, C as Ba, _ as we, b as Re, c as yt, d as Da, e as $e, f as za, g as Wl, h as kt, j as La, k as Gl } from "./dates-Da-I8cF1.js";
import { a as Yl, u as Ra, r as Xt, s as Qt, _ as Oa, A as ct } from "./theme-CetfHFZa.js";
function gt(t, l = Number.NEGATIVE_INFINITY, a = Number.POSITIVE_INFINITY) {
  return Math.min(a, Math.max(l, t));
}
function ca(t) {
  var u;
  const [l, a = "0"] = String(t).split("e"), r = ((u = l.split(".")[1]) == null ? void 0 : u.length) ?? 0;
  return Math.max(0, r - Number(a));
}
function Zl() {
  var t;
  return ((t = _a(null)) == null ? void 0 : t.translate) ?? xa;
}
function Jl(t) {
  const l = _a({ nonce: A() });
  return z(() => {
    var a;
    return (t == null ? void 0 : t.value) || ((a = l.nonce) == null ? void 0 : a.value);
  });
}
const [Xl, ru] = /* @__PURE__ */ Ie("CheckboxGroupRoot"), [ea, nu] = /* @__PURE__ */ Ie("FieldRoot");
function ta(t) {
  return t === "indeterminate";
}
function Fa(t) {
  return ta(t) ? "indeterminate" : t ? "checked" : "unchecked";
}
function Ua(t, l) {
  let a = 0;
  for (const r of t) ze(l, r) && a++;
  return a === 0 ? !1 : a === t.length ? !0 : "indeterminate";
}
function Ql(t, l, a, r) {
  const u = t.filter((s) => !a(s)), v = l.filter((s) => !ze(u, s));
  if (Ua(t, l) !== !0) {
    const s = [...l];
    for (const f of u) {
      if (!Qe(r) && s.length >= r) break;
      ze(s, f) || s.push(f);
    }
    if (s.length !== l.length) return s;
  }
  return v;
}
const [er, tr] = /* @__PURE__ */ Ie("CheckboxRoot");
let ar = 0;
var lr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { forwardRef: u, currentElement: v } = de(), s = Xl(null), f = z(() => !!(s && a.parent)), o = () => !!(s != null && s.allValues.value && !a.parent), m = ka(o() ? Wt(void 0, "reka-checkbox") : void 0), p = ea(null), g = mt(a, "modelValue", r, {
      defaultValue: a.defaultValue ?? a.falseValue,
      passive: a.modelValue === void 0
    }), _ = z(() => {
      const i = s == null ? void 0 : s.max.value;
      if (Qe(i) || f.value) return !1;
      const M = s.modelValue.value ?? [];
      return !ze(M, a.value) && M.length >= i;
    }), y = z(() => !!(s != null && s.disabled.value || a.disabled || p != null && p.disabled.value)), w = z(() => y.value || _.value), $ = { value: !!p && !s }, D = z(() => a.id ?? ($.value ? p == null ? void 0 : p.fieldId.value : m.value)), T = z(() => a.name ?? (p == null ? void 0 : p.name.value)), q = z(() => p ? a.required || p.required.value : a.required), h = z(() => wt(g.value, a.trueValue)), C = z(() => Qe(s == null ? void 0 : s.modelValue.value) ? g.value === "indeterminate" ? "indeterminate" : h.value : f.value ? Ua(s.allValues.value ?? [], s.modelValue.value) : ze(s.modelValue.value, a.value));
    function W(i) {
      if (w.value) return;
      const M = typeof i == "boolean" ? i : void 0;
      if (M !== void 0 && C.value === M) return;
      const O = M ?? C.value !== !0;
      if (Qe(s == null ? void 0 : s.modelValue.value))
        g.value === "indeterminate" ? g.value = M === !1 ? a.falseValue : a.trueValue : g.value = h.value ? a.falseValue : a.trueValue;
      else {
        let U = [...s.modelValue.value || []];
        if (f.value) {
          const ee = j().filter((ye) => ye.disabled()), oe = (ye) => ee.some((Ke) => wt(Ke.value(), ye)), be = s.allValues.value ?? [], _e = Ql(be, U, oe, s.max.value);
          if (M === !0 && _e.length <= U.length) return;
          U = M === !1 && C.value !== !0 ? U.filter((ye) => oe(ye) || !ze(be, ye)) : _e;
        } else if (ze(U, a.value)) {
          const ee = U.findIndex((oe) => wt(oe, a.value));
          U.splice(ee, 1);
        } else U.push(a.value);
        s.modelValue.value = U;
      }
      $.value && (p == null || p.handleControlInput({ value: O }));
    }
    $.value && le(C, (i) => {
      p == null || p.reportControlState({ filled: i === !0 });
    });
    const G = Vt(v), Z = Ta(), L = Gt(), K = z(() => {
      var i;
      if (!L["aria-label"])
        return D.value && v.value ? (i = document.querySelector(`[for="${D.value}"]`)) == null ? void 0 : i.innerText : void 0;
    });
    function F() {
      const i = (M, O) => [M, O].filter(Boolean).join(" ") || void 0;
      return {
        "aria-labelledby": i(L["aria-labelledby"], $.value ? p == null ? void 0 : p.labelId.value : void 0),
        "aria-describedby": i(L["aria-describedby"], p == null ? void 0 : p.describedBy.value),
        "aria-invalid": L["aria-invalid"] ?? ((p == null ? void 0 : p.invalid.value) || void 0)
      };
    }
    function N() {
      p == null || p.handleControlFocus();
    }
    function P() {
      $.value ? p == null || p.handleControlBlur() : p == null || p.reportControlState({
        focused: !1,
        touched: !0
      });
    }
    let k;
    me(() => {
      $.value && (k = p == null ? void 0 : p.registerControl({
        id: () => D.value,
        element: () => v.value,
        getValue: () => C.value,
        required: () => a.required,
        isFilled: (i) => i === !0
      }));
    }), Ve(() => k == null ? void 0 : k());
    function j() {
      const i = s.allValues.value ?? [];
      return [...s.items].filter((M) => ze(i, M.value()));
    }
    const S = z(() => f.value && j().map((i) => i.id()).filter(Boolean).join(" ") || void 0);
    if (s) {
      const i = s.items, M = {
        value: () => a.value,
        disabled: () => y.value,
        id: () => D.value
      };
      let O = m.value;
      me(() => {
        o() && i.add(M);
      }), le(o, (U) => {
        U ? (O ?? (O = `reka-checkbox-late-${++ar}`), m.value = O, i.add(M)) : (m.value = void 0, i.delete(M));
      }), Ve(() => i.delete(M));
    }
    const b = tr({
      disabled: y,
      state: C
    });
    return $t("checkbox", b, a, v, W), (i, M) => {
      var O, U, ee;
      return d(), V(ae, null, [(d(), B(Oe((O = e(s)) != null && O.rovingFocus.value ? e(s).RovingFocusItem : e(ce)), ue({
        ...(U = e(p)) == null ? void 0 : U.dataAttributes.value,
        "aria-controls": S.value,
        ...i.$attrs,
        ...e(Z),
        ...F()
      }, {
        id: D.value,
        ref: e(u),
        role: "checkbox",
        "as-child": t.asChild,
        as: t.as,
        type: t.as === "button" ? "button" : void 0,
        "aria-checked": e(ta)(C.value) ? "mixed" : C.value,
        "aria-required": q.value,
        "aria-label": i.$attrs["aria-label"] || K.value,
        "data-state": e(Fa)(C.value),
        "aria-disabled": w.value ? "true" : void 0,
        "data-disabled": y.value ? "" : void 0,
        disabled: e(Yt)(y.value, a.as, a.asChild),
        focusable: (ee = e(s)) != null && ee.rovingFocus.value ? !y.value : void 0,
        onKeydown: Sa(xe(() => {
        }, ["prevent"]), ["enter"]),
        onClick: W,
        onFocus: N,
        onBlur: P
      }), {
        default: c(() => [Q(i.$slots, "default", {
          modelValue: e(g),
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
      ])), !e(s) && T.value && e(G) ? (d(), B(e(Zt), ue({
        key: 0,
        type: "checkbox",
        checked: !!C.value,
        name: T.value,
        value: t.value,
        disabled: y.value,
        required: q.value
      }, e(Z)), null, 16, [
        "checked",
        "name",
        "value",
        "disabled",
        "required"
      ])) : X("v-if", !0)], 64);
    };
  }
}), rr = lr, nr = /* @__PURE__ */ re({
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
    const { forwardRef: l } = de(), a = er();
    return (r, u) => (d(), B(e(Jt), { present: t.forceMount || e(ta)(e(a).state.value) || e(a).state.value === !0 }, {
      default: c(() => [n(e(ce), ue({
        ref: e(l),
        "data-state": e(Fa)(e(a).state.value),
        "data-disabled": e(a).disabled.value ? "" : void 0,
        style: { pointerEvents: "none" },
        "as-child": t.asChild,
        as: t.as
      }, r.$attrs), {
        default: c(() => [Q(r.$slots, "default")]),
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
}), or = nr;
function sr(t = [], l, a) {
  const r = [...t];
  return r[a] = l, r.sort((u, v) => u - v);
}
function Na(t, l, a) {
  const v = 100 / (a - l) * (t - l);
  return gt(v, 0, 100);
}
function ir(t, l, a = xa) {
  return l > 2 ? a("sliderValue", {
    index: t + 1,
    total: l
  }) : l === 2 ? [a("sliderMinimum"), a("sliderMaximum")][t] : void 0;
}
function ur(t, l) {
  if (t.length === 1) return 0;
  const a = t.map((u) => Math.abs(u - l)), r = Math.min(...a);
  return a.indexOf(r);
}
function dr(t, l, a) {
  const r = t / 2, v = aa([0, 50], [0, r]);
  return (r - v(l) * a) * a;
}
function cr(t) {
  return t.slice(0, -1).map((l, a) => t[a + 1] - l);
}
function pr(t, l) {
  if (l > 0) {
    const a = cr(t);
    return Math.min(...a) >= l;
  }
  return !0;
}
function aa(t, l) {
  return (a) => {
    if (t[0] === t[1] || l[0] === l[1]) return l[0];
    const r = (l[1] - l[0]) / (t[1] - t[0]);
    return l[0] + r * (a - t[0]);
  };
}
function fr(t, l) {
  const a = 10 ** l, r = t * a;
  return Number.isFinite(r) ? Math.round(r) / a : t;
}
const Ha = ["PageUp", "PageDown"], Ka = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight"
], Wa = {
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
}, [Ga, Ya] = /* @__PURE__ */ Ie(["SliderVertical", "SliderHorizontal"]);
var vr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { max: u, min: v, dir: s, inverted: f } = tt(a), { forwardRef: o } = de(), m = at(), p = A(), g = A(), _ = z(() => (s == null ? void 0 : s.value) !== "rtl" && !f.value || (s == null ? void 0 : s.value) !== "ltr" && f.value);
    function y(T, q) {
      const h = g.value || T.currentTarget.getBoundingClientRect(), C = [...m.thumbElements.value][m.valueIndexToChangeRef.value], W = m.thumbAlignment.value === "contain" ? C.clientWidth : 0;
      !p.value && !q && m.thumbAlignment.value === "contain" && (p.value = T.clientX - C.getBoundingClientRect().left);
      const G = [0, h.width - W], Z = _.value ? [v.value, u.value] : [u.value, v.value], L = aa(G, Z);
      g.value = h;
      const K = q ? T.clientX - h.left - W / 2 : T.clientX - h.left - (p.value ?? 0);
      return L(K);
    }
    const w = z(() => _.value ? "left" : "right"), $ = z(() => _.value ? "right" : "left"), D = z(() => _.value ? 1 : -1);
    return Ya({
      startEdge: w,
      endEdge: $,
      direction: D,
      size: "width"
    }), (T, q) => (d(), B(Za, {
      ref: e(o),
      dir: e(s),
      "data-orientation": "horizontal",
      style: Be({ "--reka-slider-thumb-transform": !_.value && e(m).thumbAlignment.value === "overflow" ? "translateX(50%)" : "translateX(-50%)" }),
      onSlideStart: q[0] || (q[0] = (h) => {
        const C = y(h, !0);
        r("slideStart", C);
      }),
      onSlideMove: q[1] || (q[1] = (h) => {
        const C = y(h);
        r("slideMove", C);
      }),
      onSlideEnd: q[2] || (q[2] = () => {
        g.value = void 0, p.value = void 0, r("slideEnd");
      }),
      onStepKeyDown: q[3] || (q[3] = (h) => {
        const C = _.value ? "from-left" : "from-right", W = e(Wa)[C].includes(h.key);
        r("stepKeyDown", h, W ? -1 : 1);
      }),
      onEndKeyDown: q[4] || (q[4] = (h) => r("endKeyDown", h)),
      onHomeKeyDown: q[5] || (q[5] = (h) => r("homeKeyDown", h))
    }, {
      default: c(() => [Q(T.$slots, "default")]),
      _: 3
    }, 8, ["dir", "style"]));
  }
}), mr = vr, gr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { max: u, min: v, inverted: s } = tt(a), f = at(), { forwardRef: o } = de(), m = A(), p = A(), g = z(() => !s.value);
    function _(D, T) {
      const q = p.value || D.currentTarget.getBoundingClientRect(), h = [...f.thumbElements.value][f.valueIndexToChangeRef.value], C = f.thumbAlignment.value === "contain" ? h.clientHeight : 0;
      !m.value && !T && f.thumbAlignment.value === "contain" && (m.value = D.clientY - h.getBoundingClientRect().top);
      const W = [0, q.height - C], G = g.value ? [u.value, v.value] : [v.value, u.value], Z = aa(W, G), L = T ? D.clientY - q.top - C / 2 : D.clientY - q.top - (m.value ?? 0);
      return p.value = q, Z(L);
    }
    const y = z(() => g.value ? "bottom" : "top"), w = z(() => g.value ? "top" : "bottom"), $ = z(() => g.value ? 1 : -1);
    return Ya({
      startEdge: y,
      endEdge: w,
      direction: $,
      size: "height"
    }), (D, T) => (d(), B(Za, {
      ref: e(o),
      "data-orientation": "vertical",
      style: Be({ "--reka-slider-thumb-transform": !g.value && e(f).thumbAlignment.value === "overflow" ? "translateY(-50%)" : "translateY(50%)" }),
      onSlideStart: T[0] || (T[0] = (q) => {
        const h = _(q, !0);
        r("slideStart", h);
      }),
      onSlideMove: T[1] || (T[1] = (q) => {
        const h = _(q);
        r("slideMove", h);
      }),
      onSlideEnd: T[2] || (T[2] = () => {
        p.value = void 0, m.value = void 0, r("slideEnd");
      }),
      onStepKeyDown: T[3] || (T[3] = (q) => {
        const h = g.value ? "from-bottom" : "from-top", C = e(Wa)[h].includes(q.key);
        r("stepKeyDown", q, C ? -1 : 1);
      }),
      onEndKeyDown: T[4] || (T[4] = (q) => r("endKeyDown", q)),
      onHomeKeyDown: T[5] || (T[5] = (q) => r("homeKeyDown", q))
    }, {
      default: c(() => [Q(D.$slots, "default")]),
      _: 3
    }, 8, ["style"]));
  }
}), yr = gr;
const [at, hr] = /* @__PURE__ */ Ie("SliderRoot");
var br = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { min: u, max: v, step: s, minStepsBetweenThumbs: f, orientation: o, disabled: m, thumbAlignment: p, dir: g } = tt(a), _ = Ca(g), { forwardRef: y, currentElement: w } = de(), $ = Vt(w), { CollectionSlot: D } = Me({ isProvider: !0 }), T = mt(a, "modelValue", r, {
      defaultValue: a.defaultValue,
      passive: a.modelValue === void 0
    }), q = z(() => Array.isArray(T.value) ? [...T.value] : []), h = A(0), C = A(q.value);
    function W(N) {
      const P = ur(q.value, N);
      L(N, P);
    }
    function G(N) {
      L(N, h.value);
    }
    function Z() {
      const N = C.value[h.value];
      q.value[h.value] !== N && r("valueCommit", q.value.map((j) => gt(j, u.value, v.value)));
    }
    function L(N, P, { commit: k } = { commit: !1 }) {
      var M;
      const j = Math.max(ca(u.value), ca(s.value)), S = fr(Math.round((N - u.value) / s.value) * s.value + u.value, j), b = gt(S, u.value, v.value), i = sr(q.value, b, P);
      if (pr(i, f.value * s.value)) {
        h.value = i.indexOf(b);
        const O = String(i) !== String(T.value);
        O && k && r("valueCommit", i), O && ((M = K.value[h.value]) == null || M.focus(), T.value = i);
      }
    }
    const K = A([]), F = hr({
      modelValue: T,
      currentModelValue: q,
      valueIndexToChangeRef: h,
      thumbElements: K,
      orientation: o,
      min: u,
      max: v,
      disabled: m,
      thumbAlignment: p
    });
    return $t("slider", F, a, w, L), (N, P) => (d(), B(e(D), null, {
      default: c(() => [(d(), B(Oe(e(o) === "horizontal" ? mr : yr), ue(N.$attrs, {
        ref: e(y),
        "as-child": t.asChild,
        as: t.as,
        min: e(u),
        max: e(v),
        dir: e(_),
        inverted: t.inverted,
        "aria-disabled": e(m),
        "data-disabled": e(m) ? "" : void 0,
        onPointerdown: P[0] || (P[0] = () => {
          e(m) || (C.value = q.value);
        }),
        onSlideStart: P[1] || (P[1] = (k) => !e(m) && W(k)),
        onSlideMove: P[2] || (P[2] = (k) => !e(m) && G(k)),
        onSlideEnd: P[3] || (P[3] = (k) => !e(m) && Z()),
        onHomeKeyDown: P[4] || (P[4] = (k) => !e(m) && L(e(u), 0, { commit: !0 })),
        onEndKeyDown: P[5] || (P[5] = (k) => !e(m) && L(e(v), q.value.length - 1, { commit: !0 })),
        onStepKeyDown: P[6] || (P[6] = (k, j) => {
          if (!e(m)) {
            const i = e(Ha).includes(k.key) || k.shiftKey && e(Ka).includes(k.key) ? 10 : 1, M = h.value, O = q.value[M], U = e(s) * i * j;
            L(O + U, M, { commit: !0 });
          }
        })
      }), {
        default: c(() => [Q(N.$slots, "default", { modelValue: e(T) }), e($) && t.name ? (d(), B(e(Zt), {
          key: 0,
          type: "number",
          value: e(T),
          name: t.name,
          required: t.required,
          disabled: e(m),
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
}), wr = br, xr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, u = at(), v = /* @__PURE__ */ new Set();
    function s(f) {
      v.delete(f.pointerId) && r("slideEnd", f);
    }
    return (f, o) => (d(), B(e(ce), ue({ "data-slider-impl": "" }, a, {
      onKeydown: o[0] || (o[0] = (m) => {
        m.key === "Home" ? (r("homeKeyDown", m), m.preventDefault()) : m.key === "End" ? (r("endKeyDown", m), m.preventDefault()) : e(Ha).concat(e(Ka)).includes(m.key) && (r("stepKeyDown", m), m.preventDefault());
      }),
      onPointerdown: o[1] || (o[1] = (m) => {
        const p = m.target;
        p.setPointerCapture(m.pointerId), e(v).add(m.pointerId), m.preventDefault(), e(u).thumbElements.value.includes(p) ? p.focus() : r("slideStart", m);
      }),
      onPointermove: o[2] || (o[2] = (m) => {
        m.target.hasPointerCapture(m.pointerId) && r("slideMove", m);
      }),
      onPointerup: o[3] || (o[3] = (m) => {
        const p = m.target;
        p.hasPointerCapture(m.pointerId) && p.releasePointerCapture(m.pointerId), s(m);
      }),
      onLostpointercapture: s
    }), {
      default: c(() => [Q(f.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Za = xr, _r = /* @__PURE__ */ re({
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
    const l = at(), a = Ga();
    de();
    const r = z(() => l.currentModelValue.value.map((s) => Na(s, l.min.value, l.max.value))), u = z(() => l.currentModelValue.value.length > 1 ? Math.min(...r.value) : 0), v = z(() => 100 - Math.max(...r.value, 0));
    return (s, f) => (d(), B(e(ce), {
      "data-disabled": e(l).disabled.value ? "" : void 0,
      "data-orientation": e(l).orientation.value,
      "as-child": t.asChild,
      as: t.as,
      style: Be({
        [e(a).startEdge.value]: `${u.value}%`,
        [e(a).endEdge.value]: `${v.value}%`
      })
    }, {
      default: c(() => [Q(s.$slots, "default")]),
      _: 3
    }, 8, [
      "data-disabled",
      "data-orientation",
      "as-child",
      "as",
      "style"
    ]));
  }
}), kr = _r, Sr = /* @__PURE__ */ re({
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
    const l = t, a = Zl(), r = at(), u = Ga(), { forwardRef: v, currentElement: s } = de(), { CollectionItem: f } = Me(), o = z(() => {
      var D, T;
      return (T = (D = r.modelValue) == null ? void 0 : D.value) == null ? void 0 : T[l.index];
    }), m = z(() => o.value === void 0 ? 0 : Na(o.value, r.min.value ?? 0, r.max.value ?? 100)), p = z(() => {
      var D, T;
      return ir(l.index, ((T = (D = r.modelValue) == null ? void 0 : D.value) == null ? void 0 : T.length) ?? 0, a);
    }), g = ml(s), _ = z(() => g[u.size].value), y = z(() => r.thumbAlignment.value === "overflow" || !_.value ? 0 : dr(_.value, m.value, u.direction.value)), w = gl();
    let $;
    return me(() => {
      if (!(s.value instanceof Element)) return;
      $ = s.value;
      const D = r.thumbElements.value, T = r.valueIndexToChangeRef, q = D[T.value], h = D.findIndex((C) => $.compareDocumentPosition(C) & Node.DOCUMENT_POSITION_FOLLOWING);
      D.splice(h === -1 ? D.length : h, 0, $), q && (T.value = D.indexOf(q));
    }), $a(() => {
      if (!$) return;
      const D = r.thumbElements.value, T = D.indexOf($);
      if ($ = void 0, T === -1) return;
      D.splice(T, 1);
      const q = r.valueIndexToChangeRef;
      T < q.value && q.value--, q.value = Math.min(q.value, Math.max(D.length - 1, 0));
    }), (D, T) => (d(), B(e(f), null, {
      default: c(() => [n(e(ce), ue(D.$attrs, {
        ref: e(v),
        role: "slider",
        tabindex: e(r).disabled.value ? void 0 : 0,
        "aria-label": D.$attrs["aria-label"] || p.value,
        "aria-disabled": e(r).disabled.value || void 0,
        "data-disabled": e(r).disabled.value ? "" : void 0,
        "data-orientation": e(r).orientation.value,
        "aria-valuenow": o.value,
        "aria-valuemin": e(r).min.value,
        "aria-valuemax": e(r).max.value,
        "aria-orientation": e(r).orientation.value,
        "as-child": t.asChild,
        as: t.as,
        style: {
          transform: "var(--reka-slider-thumb-transform)",
          position: "absolute",
          [e(u).startEdge.value]: `calc(${m.value}% + ${y.value}px)`,
          display: !e(w) && o.value === void 0 ? "none" : void 0
        },
        onFocus: T[0] || (T[0] = () => {
          e(r).valueIndexToChangeRef.value = t.index;
        })
      }), {
        default: c(() => [Q(D.$slots, "default")]),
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
}), Cr = Sr, $r = /* @__PURE__ */ re({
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
    const l = t, { getItems: a } = Me(), { forwardRef: r, currentElement: u } = de(), v = z(() => u.value ? a(!0).findIndex((s) => s.ref === u.value) : -1);
    return (s, f) => (d(), B(Cr, ue({ ref: e(r) }, l, { index: v.value }), {
      default: c(() => [Q(s.$slots, "default")]),
      _: 3
    }, 16, ["index"]));
  }
}), Vr = $r, qr = /* @__PURE__ */ re({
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
    const l = at();
    return de(), (a, r) => (d(), B(e(ce), {
      "as-child": t.asChild,
      as: t.as,
      "data-disabled": e(l).disabled.value ? "" : void 0,
      "data-orientation": e(l).orientation.value
    }, {
      default: c(() => [Q(a.$slots, "default")]),
      _: 3
    }, 8, [
      "as-child",
      "as",
      "data-disabled",
      "data-orientation"
    ]));
  }
}), jr = qr;
const Pr = [
  " ",
  "Enter",
  "ArrowUp",
  "ArrowDown"
], pa = [" ", "Enter"], Ce = 10;
function Ne(t, l, a) {
  return t === void 0 ? !1 : Array.isArray(t) ? t.some((r) => Ft(r, l, a)) : Ft(t, l, a);
}
function Ft(t, l, a) {
  return t === void 0 || l === void 0 ? !1 : typeof t == "string" ? t === l : typeof a == "function" ? a(t, l) : typeof a == "string" ? (t == null ? void 0 : t[a]) === (l == null ? void 0 : l[a]) : wt(t, l);
}
function Ir(t) {
  return t == null || t === "" || Array.isArray(t) && t.length === 0;
}
const Mr = ["value"], Ar = ["selected"], [Fe, Ja] = /* @__PURE__ */ Ie("SelectRoot");
var Er = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { multiple: u, dir: v } = tt(a), s = ea(null), f = z(() => a.name ?? (s == null ? void 0 : s.name.value)), o = z(() => s ? a.required || s.required.value : a.required), m = z(() => !!(a.disabled || s != null && s.disabled.value)), p = mt(a, "modelValue", r, {
      defaultValue: a.defaultValue ?? (u.value ? [] : void 0),
      passive: a.modelValue === void 0,
      deep: !0
    }), g = mt(a, "open", r, {
      defaultValue: a.defaultOpen,
      passive: a.open === void 0
    }), _ = A(), y = A(), w = A({
      x: 0,
      y: 0
    }), $ = z(() => {
      var P;
      return u.value && Array.isArray(p.value) ? ((P = p.value) == null ? void 0 : P.length) === 0 : Qe(p.value);
    });
    le(p, () => {
      s == null || s.reportControlState({ filled: !$.value });
    }), Me({ isProvider: !0 });
    const D = Ca(v), T = Vt(_), q = A(/* @__PURE__ */ new Set()), h = A(), C = z(() => `${u.value ? "multiple" : "single"}:${Array.from(q.value).map((P) => P.value).join(";")}`);
    le([u, p], ([P, k], [j, S]) => {
      var b, i;
      P !== j && k !== S && ((i = (b = h.value) == null ? void 0 : b.selectElement) == null || i.dispatchEvent(new Event("change", { bubbles: !0 })));
    }, { flush: "post" });
    function W(P) {
      let k;
      if (u.value) {
        const j = Array.isArray(p.value) ? [...p.value] : [], S = j.findIndex((b) => Ft(b, P, a.by));
        S === -1 ? j.push(P) : j.splice(S, 1), k = [...j];
      } else k = P;
      p.value = k, s == null || s.handleControlInput({ value: k });
    }
    const G = /* @__PURE__ */ new Map();
    function Z(P) {
      return P === null || typeof P == "string" || typeof P == "number" || typeof P == "boolean" || typeof P == "bigint";
    }
    function L(P) {
      return typeof P == "string" || a.by === void 0 && Z(P);
    }
    function K(P) {
      if (P !== void 0) {
        if (L(P)) {
          const k = G.get(P);
          return k && ut(q.value).has(k) ? k : void 0;
        }
        for (const k of q.value) if (Ne(P, k.value, a.by)) return k;
      }
    }
    function F(P) {
      const k = ut(P);
      q.value.delete(k), G.get(k.value) === k && G.delete(k.value);
    }
    const N = Ja(yl({
      triggerElement: _,
      onTriggerChange: (P) => {
        _.value = P;
      },
      valueElement: y,
      onValueElementChange: (P) => {
        y.value = P;
      },
      contentId: "",
      modelValue: p,
      onValueChange: W,
      by: a.by,
      open: g,
      multiple: u,
      required: o,
      onOpenChange: (P) => {
        g.value = P;
      },
      dir: D,
      triggerPointerDownPosRef: w,
      disabled: m,
      isEmptyModelValue: $,
      optionsSet: q,
      onOptionAdd: (P) => {
        const k = K(P.value);
        k && F(k), q.value.add(P), Z(P.value) && G.set(P.value, ut(P));
      },
      onOptionRemove: (P) => {
        const k = K(P.value);
        k && F(k);
      }
    }, ["contentId"]));
    return $t("select", N, a), (P, k) => (d(), B(e(hl), { scope: "select" }, {
      default: c(() => [Q(P.$slots, "default", {
        modelValue: e(p),
        open: e(g)
      }), e(T) && f.value ? (d(), B(Dr, {
        key: C.value,
        ref_key: "bubbleSelect",
        ref: h,
        "aria-hidden": "true",
        tabindex: "-1",
        multiple: e(u),
        required: o.value,
        name: f.value,
        autocomplete: t.autocomplete,
        disabled: m.value,
        value: e(p)
      }, {
        default: c(() => [e(Qe)(e(p)) ? (d(), V("option", {
          key: 0,
          value: t.nullableValue,
          selected: ""
        }, null, 8, Mr)) : X("v-if", !0), (d(!0), V(ae, null, pe(Array.from(q.value), (j) => (d(), V("option", ue({ key: j.value ?? "" }, { ref_for: !0 }, j, { selected: e(u) ? e(Ne)(e(p), j.value, t.by) : void 0 }), null, 16, Ar))), 128))]),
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
}), Tr = Er, Br = /* @__PURE__ */ re({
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
  setup(t, { expose: l }) {
    const a = t, r = A(), u = Fe(), v = z(() => {
      if (!a.multiple) return a;
      const { value: f, ...o } = a;
      return o;
    });
    le(() => a.value, (f, o) => {
      const m = window.HTMLSelectElement.prototype, g = Object.getOwnPropertyDescriptor(m, "value").set;
      if (f !== o && g && r.value) {
        const _ = new Event("change", { bubbles: !0 });
        a.multiple || g.call(r.value, f), r.value.dispatchEvent(_);
      }
    }, { flush: a.multiple ? "post" : "pre" }), l({ selectElement: r });
    function s(f) {
      u.onValueChange(f.target.value);
    }
    return (f, o) => (d(), B(e(bl), {
      "as-child": "",
      "aria-label": t.name || void 0
    }, {
      default: c(() => [x("select", ue({
        ref_key: "selectElement",
        ref: r
      }, v.value, { onInput: s }), [Q(f.$slots, "default")], 16)]),
      _: 3
    }, 8, ["aria-label"]));
  }
}), Dr = Br, zr = /* @__PURE__ */ re({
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
      default: Ce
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
    const a = Va(t);
    return (r, u) => (d(), B(e(wl), ue({ scope: "select" }, e(a), { style: {
      boxSizing: "border-box",
      "--reka-select-content-transform-origin": "var(--reka-popper-transform-origin)",
      "--reka-select-content-available-width": "var(--reka-popper-available-width)",
      "--reka-select-content-available-height": "var(--reka-popper-available-height)",
      "--reka-select-trigger-width": "var(--reka-popper-anchor-width)",
      "--reka-select-trigger-height": "var(--reka-popper-anchor-height)"
    } }), {
      default: c(() => [Q(r.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Lr = zr;
const Rr = {
  onViewportChange: () => {
  },
  itemTextRefCallback: () => {
  },
  itemRefCallback: () => {
  }
}, [He, Xa] = /* @__PURE__ */ Ie("SelectContent");
var Or = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, u = Fe();
    xl(), _l(a.bodyLock);
    const { CollectionSlot: v, getItems: s } = Me(), f = A(), { forwardRef: o } = de();
    kl(f), Sl(u, f), Cl(u, f);
    const { search: m, handleTypeaheadSearch: p } = qa(), g = A(), _ = A(), y = A(), w = A(!1), $ = A(!1), D = A(!1);
    function T() {
      _.value && f.value && ia([_.value, f.value]);
    }
    le(w, () => {
      T();
    });
    const { onOpenChange: q, triggerPointerDownPosRef: h } = u;
    qt((L) => {
      if (!f.value) return;
      let K = {
        x: 0,
        y: 0
      };
      const F = (P) => {
        var k, j;
        K = {
          x: Math.abs(Math.round(P.pageX) - (((k = h.value) == null ? void 0 : k.x) ?? 0)),
          y: Math.abs(Math.round(P.pageY) - (((j = h.value) == null ? void 0 : j.y) ?? 0))
        };
      }, N = (P) => {
        var k;
        P.pointerType !== "touch" && (K.x <= 10 && K.y <= 10 ? P.preventDefault() : (k = f.value) != null && k.contains(P.target) || q(!1), document.removeEventListener("pointermove", F), h.value = null);
      };
      h.value !== null && (document.addEventListener("pointermove", F), document.addEventListener("pointerup", N, {
        capture: !0,
        once: !0
      })), L(() => {
        document.removeEventListener("pointermove", F), document.removeEventListener("pointerup", N, { capture: !0 });
      });
    });
    function C(L) {
      const K = L.ctrlKey || L.altKey || L.metaKey;
      if (L.key === "Tab" && L.preventDefault(), L.code === "Space") {
        if (m.value === "") return;
        L.preventDefault();
      }
      if (!K && L.key.length === 1 && p(L.key, s()), [
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End"
      ].includes(L.key)) {
        let N = [...s().map((P) => P.ref)];
        if (["ArrowUp", "End"].includes(L.key) && (N = N.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(L.key)) {
          const P = L.target, k = N.indexOf(P);
          N = a.loop ? Il(N, k + 1) : N.slice(k + 1);
        }
        setTimeout(() => ia(N)), L.preventDefault();
      }
    }
    const W = $l(a, "loop"), G = z(() => a.position === "popper" ? W : {}), Z = Va(G.value);
    return Xa({
      content: f,
      viewport: g,
      onViewportChange: (L) => {
        g.value = L;
      },
      itemRefCallback: (L, K, F) => {
        const N = !$.value && !F, P = Ne(u.modelValue.value, K, u.by);
        if (u.multiple.value) {
          if (D.value) return;
          (P || N) && (_.value = L, P && (D.value = !0));
        } else (P || N) && (_.value = L);
        N && ($.value = !0);
      },
      selectedItem: _,
      selectedItemText: y,
      onItemLeave: () => {
        var L;
        (L = f.value) == null || L.focus();
      },
      itemTextRefCallback: (L, K, F) => {
        const N = !$.value && !F;
        (Ne(u.modelValue.value, K, u.by) || N) && (y.value = L);
      },
      focusSelectedItem: T,
      position: a.position,
      isPositioned: w,
      searchRef: m
    }), (L, K) => (d(), B(e(v), null, {
      default: c(() => [n(e(Vl), {
        "as-child": "",
        onMountAutoFocus: K[6] || (K[6] = xe(() => {
        }, ["prevent"])),
        onUnmountAutoFocus: K[7] || (K[7] = (F) => {
          var N;
          r("closeAutoFocus", F), !F.defaultPrevented && (e(ql)(F.target) || (N = e(u).triggerElement.value) == null || N.focus({ preventScroll: !0 }), F.preventDefault());
        })
      }, {
        default: c(() => [n(e(jl), {
          "as-child": "",
          "disable-outside-pointer-events": t.disableOutsidePointerEvents,
          onFocusOutside: K[2] || (K[2] = xe(() => {
          }, ["prevent"])),
          onDismiss: K[3] || (K[3] = (F) => e(u).onOpenChange(!1)),
          onEscapeKeyDown: K[4] || (K[4] = (F) => r("escapeKeyDown", F)),
          onPointerDownOutside: K[5] || (K[5] = (F) => r("pointerDownOutside", F))
        }, {
          default: c(() => [(d(), B(Oe(t.position === "popper" ? Lr : Hr), ue({
            ...L.$attrs,
            ...e(Z)
          }, {
            id: e(u).contentId,
            ref: (F) => {
              if (e(o)(F), !F) return;
              const N = e(Pl)(F);
              N != null && N.hasAttribute("data-reka-popper-content-wrapper") ? f.value = N.firstElementChild : f.value = N;
            },
            role: "listbox",
            "data-state": e(u).open.value ? "open" : "closed",
            dir: e(u).dir.value,
            style: {
              display: "flex",
              flexDirection: "column",
              outline: "none"
            },
            onContextmenu: K[0] || (K[0] = xe(() => {
            }, ["prevent"])),
            onPlaced: K[1] || (K[1] = (F) => w.value = !0),
            onKeydown: C
          }), {
            default: c(() => [Q(L.$slots, "default")]),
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
}), Fr = Or;
const [la, Ur] = /* @__PURE__ */ Ie("SelectItemAlignedPosition");
var Nr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { getItems: u } = Me(), v = Fe(), s = He(), f = A(!1), o = A(!0), m = A(), { forwardRef: p, currentElement: g } = de(), { viewport: _, selectedItem: y, selectedItemText: w, focusSelectedItem: $ } = s;
    function D() {
      if (v.triggerElement.value && v.valueElement.value && m.value && g.value && (_ != null && _.value) && (y != null && y.value) && (w != null && w.value)) {
        const h = v.triggerElement.value.getBoundingClientRect(), C = g.value.getBoundingClientRect(), W = v.valueElement.value.getBoundingClientRect(), G = w.value.getBoundingClientRect();
        if (v.dir.value !== "rtl") {
          const ve = G.left - C.left, ie = W.left - ve, ke = h.left - ie, Ae = h.width + ke, We = Math.max(Ae, C.width), lt = window.innerWidth - Ce, rt = gt(ie, Ce, Math.max(Ce, lt - We));
          m.value.style.minWidth = `${Ae}px`, m.value.style.left = `${rt}px`;
        } else {
          const ve = C.right - G.right, ie = window.innerWidth - W.right - ve, ke = window.innerWidth - h.right - ie, Ae = h.width + ke, We = Math.max(Ae, C.width), lt = window.innerWidth - Ce, rt = gt(ie, Ce, Math.max(Ce, lt - We));
          m.value.style.minWidth = `${Ae}px`, m.value.style.right = `${rt}px`;
        }
        const Z = u().map((ve) => ve.ref), L = window.innerHeight - Ce * 2, K = _.value.scrollHeight, F = window.getComputedStyle(g.value), N = Number.parseInt(F.borderTopWidth, 10), P = Number.parseInt(F.paddingTop, 10), k = Number.parseInt(F.borderBottomWidth, 10), j = Number.parseInt(F.paddingBottom, 10), S = N + P + K + j + k, b = Math.min(y.value.offsetHeight * 5, S), i = window.getComputedStyle(_.value), M = Number.parseInt(i.paddingTop, 10), O = Number.parseInt(i.paddingBottom, 10), U = h.top + h.height / 2 - Ce, ee = L - U, oe = y.value.offsetHeight / 2, be = y.value.offsetTop + oe, _e = N + P + be, ye = S - _e;
        if (_e <= U) {
          const ve = y.value === Z.at(-1);
          m.value.style.bottom = "0px";
          const ie = g.value.clientHeight - _.value.offsetTop - _.value.offsetHeight, ke = Math.max(ee, oe + (ve ? O : 0) + ie + k), Ae = _e + ke;
          m.value.style.height = `${Ae}px`;
        } else {
          const ve = y.value === Z[0];
          m.value.style.top = "0px";
          const ke = Math.max(U, N + _.value.offsetTop + (ve ? M : 0) + oe) + ye;
          m.value.style.height = `${ke}px`, _.value.scrollTop = _e - U + _.value.offsetTop;
        }
        m.value.style.margin = `${Ce}px 0`, m.value.style.minHeight = `${b}px`, m.value.style.maxHeight = `${L}px`, r("placed"), requestAnimationFrame(() => f.value = !0);
      }
    }
    const T = A("");
    me(async () => {
      await Le(), D(), g.value && (T.value = window.getComputedStyle(g.value).zIndex);
    });
    function q(h) {
      h && o.value === !0 && (D(), $ == null || $(), o.value = !1);
    }
    return Ml(v.triggerElement, () => {
      D();
    }), Ur({
      contentWrapper: m,
      shouldExpandOnScrollRef: f,
      onScrollButtonChange: q
    }), (h, C) => (d(), V("div", {
      ref_key: "contentWrapperElement",
      ref: m,
      style: Be({
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        zIndex: T.value
      })
    }, [n(e(ce), ue({
      ref: e(p),
      style: {
        boxSizing: "border-box",
        maxHeight: "100%"
      }
    }, {
      ...h.$attrs,
      ...a
    }), {
      default: c(() => [Q(h.$slots, "default")]),
      _: 3
    }, 16)], 4));
  }
}), Hr = Nr, Kr = /* @__PURE__ */ re({
  inheritAttrs: !1,
  __name: "SelectProvider",
  props: { context: {
    type: Object,
    required: !0
  } },
  setup(t) {
    return Ja(t.context), Xa(Rr), (a, r) => Q(a.$slots, "default");
  }
}), Wr = Kr;
const Gr = { key: 1 };
var Yr = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, u = Al(a, l), v = Fe(), { CollectionSlot: s } = Me(), f = A();
    me(() => {
      f.value = new DocumentFragment();
    });
    const o = A(), m = z(() => a.forceMount || v.open.value), p = A(m.value);
    le([m, () => {
      var y;
      return (y = o.value) == null ? void 0 : y.present;
    }], ([y, w]) => {
      p.value = y || !!w;
    }, { flush: "post" });
    const g = Gt(), _ = () => Object.fromEntries(Object.entries(g).filter(([y]) => y.startsWith("data-agent-")));
    return (y, w) => m.value || p.value ? (d(), B(e(Jt), {
      key: 0,
      ref_key: "presenceRef",
      ref: o,
      present: m.value
    }, {
      default: c(() => [n(Fr, Lt(Rt({
        ...e(u),
        ...y.$attrs
      })), {
        default: c(() => [Q(y.$slots, "default")]),
        _: 3
      }, 16)]),
      _: 3
    }, 8, ["present"])) : f.value ? (d(), V("div", Gr, [(d(), B(El, { to: f.value }, [n(Wr, { context: e(v) }, {
      default: c(() => [n(e(s), null, {
        default: c(() => [x("div", Lt(Rt(_())), [Q(y.$slots, "default")], 16)]),
        _: 3
      })]),
      _: 3
    }, 8, ["context"])], 8, ["to"]))])) : X("v-if", !0);
  }
}), Zr = Yr, Jr = /* @__PURE__ */ re({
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
    return (l, a) => (d(), B(e(ce), {
      "aria-hidden": "true",
      as: t.as,
      "as-child": t.asChild
    }, {
      default: c(() => [Q(l.$slots, "default", {}, () => [a[0] || (a[0] = E("▼", -1))])]),
      _: 3
    }, 8, ["as", "as-child"]));
  }
}), Xr = Jr;
const [Qa, Qr] = /* @__PURE__ */ Ie("SelectItem");
var en = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, u = Fe(), v = z(() => {
      var S;
      return !!(a.disabled || (S = u.disabled) != null && S.value);
    }), s = He(), { forwardRef: f, currentElement: o } = de();
    Tl(u, a, o);
    const { CollectionItem: m } = Me(), p = z(() => {
      var S;
      return Ne((S = u.modelValue) == null ? void 0 : S.value, a.value, u.by);
    }), g = A(!1);
    let _ = a.textValue ?? "";
    const y = "select.select";
    async function w(S) {
      if (S.defaultPrevented || v.value) return;
      const b = {
        originalEvent: S,
        value: a.value
      };
      ua(y, $, b);
    }
    async function $(S) {
      await Le(), r("select", S), !S.defaultPrevented && (v.value || (u.onValueChange(a.value), u.multiple.value || u.onOpenChange(!1)));
    }
    function D(S) {
      v.value || ua(y, (b) => {
        r("select", b), b.defaultPrevented || u.onValueChange(a.value);
      }, {
        originalEvent: S,
        value: a.value
      });
    }
    function T(S) {
      return S.pointerType === "touch";
    }
    let q = !1, h, C = !1;
    function W(S) {
      q = T(S), h = void 0, q || S.currentTarget.focus({ preventScroll: !0 });
    }
    function G(S) {
      T(S) ? q && (h = S) : w(S);
    }
    function Z(S) {
      const b = q, i = h;
      if (q = !1, h = void 0, S.defaultPrevented) return;
      const M = S.detail === 0 && !C;
      (b || M) && w(i ?? S);
    }
    function L() {
      setTimeout(() => {
        C = !1;
      });
    }
    function K() {
      g.value = !1, C = !1;
    }
    async function F(S) {
      var b, i;
      await Le(), !S.defaultPrevented && (v.value ? (b = s.onItemLeave) == null || b.call(s) : T(S) || (i = S.currentTarget) == null || i.focus({ preventScroll: !0 }));
    }
    async function N(S) {
      var b;
      await Le(), !S.defaultPrevented && S.currentTarget === ja() && ((b = s.onItemLeave) == null || b.call(s));
    }
    async function P(S) {
      var i;
      pa.includes(S.key) && (C = !0), await Le(), !(S.defaultPrevented || ((i = s.searchRef) == null ? void 0 : i.value) !== "" && S.key === " ") && (pa.includes(S.key) && w(S), S.key === " " && S.preventDefault());
    }
    if (a.value === "") throw new Error("A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.");
    const k = {
      get textValue() {
        return _;
      },
      get value() {
        return a.value;
      },
      typeaheadSelect: D
    };
    me(() => {
      o.value && s.itemRefCallback(o.value, a.value, a.disabled);
    });
    const j = Qr({
      value: a.value,
      disabled: z(() => !!a.disabled),
      textId: Wt(void 0, "reka-select-item-text"),
      isSelected: p,
      onItemTextChange: (S) => {
        _ = ((_ || (S == null ? void 0 : S.textContent)) ?? "").trim();
      }
    });
    return (S, b) => (d(), B(e(m), { value: k }, {
      default: c(() => [n(e(ce), {
        ref: e(f),
        role: "option",
        "aria-labelledby": e(j).textId,
        "data-highlighted": g.value ? "" : void 0,
        "aria-selected": p.value,
        "data-state": p.value ? "checked" : "unchecked",
        "aria-disabled": v.value || void 0,
        "data-disabled": v.value ? "" : void 0,
        tabindex: v.value ? void 0 : -1,
        as: t.as,
        "as-child": t.asChild,
        onFocus: b[0] || (b[0] = (i) => g.value = !0),
        onBlur: K,
        onClick: Z,
        onPointerup: G,
        onPointerdown: W,
        onPointermove: F,
        onPointerleave: N,
        onKeydown: P,
        onKeyup: L
      }, {
        default: c(() => [Q(S.$slots, "default", { selected: p.value })]),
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
}), tn = en, an = /* @__PURE__ */ re({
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
    const { forwardRef: l } = de(), a = Qa(), r = A();
    return (u, v) => {
      var s;
      return t.forceMount || e(a).isSelected.value || (s = r.value) != null && s.present ? (d(), B(e(Jt), {
        key: 0,
        ref_key: "presenceRef",
        ref: r,
        present: t.forceMount || e(a).isSelected.value
      }, {
        default: c(() => [n(e(ce), {
          ref: e(l),
          "aria-hidden": "true",
          "data-state": e(a).isSelected.value ? "checked" : "unchecked",
          as: t.as,
          "as-child": t.asChild
        }, {
          default: c(() => [Q(u.$slots, "default")]),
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
}), ln = an, rn = /* @__PURE__ */ re({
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
    const l = t, a = Fe(), r = He(), u = Qa();
    Bl(u, "textId");
    const { forwardRef: v, currentElement: s } = de(), f = z(() => {
      var o, m;
      return {
        value: u.value,
        disabled: u.disabled.value,
        textContent: ((o = s.value) == null ? void 0 : o.textContent) ?? ((m = u.value) == null ? void 0 : m.toString()) ?? ""
      };
    });
    return me(() => {
      s.value && (u.onItemTextChange(s.value), r.itemTextRefCallback(s.value, u.value, u.disabled.value), a.onOptionAdd(f.value));
    }), $a(() => {
      a.onOptionRemove(f.value);
    }), (o, m) => (d(), B(e(ce), ue({
      id: e(u).textId,
      ref: e(v)
    }, {
      ...l,
      ...o.$attrs
    }), {
      default: c(() => [Q(o.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), nn = rn, on = /* @__PURE__ */ re({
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
    const l = t;
    return (a, r) => (d(), B(e(Dl), Lt(Rt(l)), {
      default: c(() => [Q(a.$slots, "default")]),
      _: 3
    }, 16));
  }
}), sn = on, un = /* @__PURE__ */ re({
  __name: "SelectScrollButtonImpl",
  emits: ["autoScroll"],
  setup(t, { emit: l }) {
    const a = l, { getItems: r } = Me(), u = He(), v = A(null);
    function s() {
      v.value !== null && (window.clearInterval(v.value), v.value = null);
    }
    qt(() => {
      const m = r().map((p) => p.ref).find((p) => p === ja());
      m == null || m.scrollIntoView({ block: "nearest" });
    });
    function f() {
      v.value === null && (v.value = window.setInterval(() => {
        a("autoScroll");
      }, 50));
    }
    function o() {
      var m;
      (m = u.onItemLeave) == null || m.call(u), v.value === null && (v.value = window.setInterval(() => {
        a("autoScroll");
      }, 50));
    }
    return Ve(() => s()), (m, p) => {
      var g;
      return d(), B(e(ce), ue({
        "aria-hidden": "true",
        style: { flexShrink: 0 }
      }, (g = m.$parent) == null ? void 0 : g.$props, {
        onPointerdown: f,
        onPointermove: o,
        onPointerleave: p[0] || (p[0] = () => {
          s();
        })
      }), {
        default: c(() => [Q(m.$slots, "default")]),
        _: 3
      }, 16);
    };
  }
}), el = un, dn = /* @__PURE__ */ re({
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
    const l = He(), a = l.position === "item-aligned" ? la() : void 0, { forwardRef: r, currentElement: u } = de(), v = A(!1);
    return qt((s) => {
      var f, o;
      if ((f = l.viewport) != null && f.value && ((o = l.isPositioned) != null && o.value)) {
        let p = function() {
          const g = m.scrollHeight - m.clientHeight;
          v.value = Math.ceil(m.scrollTop) < g;
        };
        const m = l.viewport.value;
        p(), m.addEventListener("scroll", p), s(() => m.removeEventListener("scroll", p));
      }
    }), le(u, () => {
      u.value && (a == null || a.onScrollButtonChange(u.value));
    }), (s, f) => v.value ? (d(), B(el, {
      key: 0,
      ref: e(r),
      onAutoScroll: f[0] || (f[0] = () => {
        const { viewport: o, selectedItem: m } = e(l);
        o != null && o.value && (m != null && m.value) && (o.value.scrollTop = o.value.scrollTop + m.value.offsetHeight);
      })
    }, {
      default: c(() => [Q(s.$slots, "default")]),
      _: 3
    }, 512)) : X("v-if", !0);
  }
}), cn = dn, pn = /* @__PURE__ */ re({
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
    const l = He(), a = l.position === "item-aligned" ? la() : void 0, { forwardRef: r, currentElement: u } = de(), v = A(!1);
    return qt((s) => {
      var f, o;
      if ((f = l.viewport) != null && f.value && ((o = l.isPositioned) != null && o.value)) {
        let p = function() {
          v.value = m.scrollTop > 0;
        };
        const m = l.viewport.value;
        p(), m.addEventListener("scroll", p), s(() => m.removeEventListener("scroll", p));
      }
    }), le(u, () => {
      u.value && (a == null || a.onScrollButtonChange(u.value));
    }), (s, f) => v.value ? (d(), B(el, {
      key: 0,
      ref: e(r),
      onAutoScroll: f[0] || (f[0] = () => {
        const { viewport: o, selectedItem: m } = e(l);
        o != null && o.value && (m != null && m.value) && (o.value.scrollTop = o.value.scrollTop - m.value.offsetHeight);
      })
    }, {
      default: c(() => [Q(s.$slots, "default")]),
      _: 3
    }, 512)) : X("v-if", !0);
  }
}), fn = pn, vn = /* @__PURE__ */ re({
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
    const l = t, a = Fe(), { forwardRef: r, currentElement: u } = de(), v = z(() => {
      var k;
      return ((k = a.disabled) == null ? void 0 : k.value) || l.disabled;
    });
    a.contentId || (a.contentId = Wt(void 0, "reka-select-content"));
    const s = zl(a);
    me(() => {
      a.onTriggerChange(u.value);
    });
    const f = ea(null), o = Gt();
    function m() {
      return o.id ?? (f == null ? void 0 : f.fieldId.value);
    }
    function p() {
      const k = (j, S) => [j, S].filter(Boolean).join(" ") || void 0;
      return {
        ...f == null ? void 0 : f.dataAttributes.value,
        id: m(),
        "aria-labelledby": k(o["aria-labelledby"], f == null ? void 0 : f.labelId.value),
        "aria-describedby": k(o["aria-describedby"], f == null ? void 0 : f.describedBy.value),
        "aria-invalid": o["aria-invalid"] ?? ((f == null ? void 0 : f.invalid.value) || void 0)
      };
    }
    function g() {
      f == null || f.handleControlFocus();
    }
    function _() {
      f == null || f.handleControlBlur();
    }
    let y;
    me(() => {
      y = f == null ? void 0 : f.registerControl({
        id: m,
        element: () => u.value,
        getValue: () => a.modelValue.value,
        required: () => {
          var k;
          return !!((k = a.required) != null && k.value);
        }
      });
    }), Ve(() => y == null ? void 0 : y());
    const { getItems: w } = Me(), { search: $, handleTypeaheadSearch: D, findTypeaheadMatch: T, resetTypeahead: q } = qa();
    function h(k) {
      const j = w(), S = j.find((i) => Ne(a.modelValue.value, ut(i.value).value, a.by)), b = T(k.key, j, S);
      b && !v.value && !a.multiple.value && ut(b.value).typeaheadSelect(k);
    }
    function C() {
      v.value || (a.onOpenChange(!0), q());
    }
    function W(k) {
      C(), a.triggerPointerDownPosRef.value = {
        x: Math.round(k.pageX),
        y: Math.round(k.pageY)
      };
    }
    function G(k) {
      return k.button === 0 && k.ctrlKey === !1;
    }
    let Z = !1;
    function L(k) {
      if (k.defaultPrevented) return;
      if (k.pointerType === "touch") return k.preventDefault();
      const j = k.target;
      j.hasPointerCapture(k.pointerId) && j.releasePointerCapture(k.pointerId), G(k) && (W(k), Z = !0);
    }
    function K(k) {
      k.defaultPrevented || G(k) && k.preventDefault();
    }
    function F(k) {
      var j;
      if (k.defaultPrevented) {
        Z = !1;
        return;
      }
      Z || (j = k.currentTarget) == null || j.focus(), Z = !1;
    }
    function N(k) {
      k.defaultPrevented || (k.preventDefault(), k.pointerType === "touch" && W(k));
    }
    function P(k) {
      if (k.defaultPrevented) return;
      const j = $.value !== "";
      !(k.ctrlKey || k.altKey || k.metaKey) && k.key.length === 1 && (a.open.value ? D(k.key, w()) : h(k)), !(j && k.key === " ") && Pr.includes(k.key) && (C(), k.preventDefault());
    }
    return (k, j) => (d(), B(e(Ll), {
      scope: "select",
      "as-child": "",
      reference: t.reference
    }, {
      default: c(() => {
        var S, b, i, M;
        return [n(e(ce), ue(p(), {
          ref: e(r),
          role: "combobox",
          type: t.as === "button" ? "button" : void 0,
          "aria-controls": e(a).open.value ? e(s) : void 0,
          "aria-expanded": e(a).open.value || !1,
          "aria-required": (S = e(a).required) == null ? void 0 : S.value,
          "aria-autocomplete": "none",
          disabled: e(Yt)(v.value, l.as, l.asChild),
          dir: (b = e(a)) == null ? void 0 : b.dir.value,
          "data-state": (i = e(a)) != null && i.open.value ? "open" : "closed",
          "data-disabled": v.value ? "" : void 0,
          "data-placeholder": e(Ir)((M = e(a).modelValue) == null ? void 0 : M.value) ? "" : void 0,
          "as-child": t.asChild,
          as: t.as,
          onClick: F,
          onPointerdown: L,
          onMousedown: K,
          onFocus: g,
          onBlur: _,
          onPointerup: N,
          onKeydown: P
        }), {
          default: c(() => [Q(k.$slots, "default")]),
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
}), mn = vn, gn = /* @__PURE__ */ re({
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
    const l = t, { forwardRef: a, currentElement: r } = de(), u = Fe();
    me(() => {
      u.valueElement = r;
    });
    const v = z(() => {
      var p;
      let f = [];
      const o = Array.from(u.optionsSet.value), m = (g) => o.find((_) => Ne(g, _.value, u.by));
      return Array.isArray(u.modelValue.value) ? f = u.modelValue.value.map((g) => {
        var _;
        return ((_ = m(g)) == null ? void 0 : _.textContent) ?? "";
      }) : f = [((p = m(u.modelValue.value)) == null ? void 0 : p.textContent) ?? ""], f.filter(Boolean);
    }), s = z(() => v.value.length ? v.value.join(", ") : l.placeholder);
    return (f, o) => (d(), B(e(ce), {
      ref: e(a),
      as: t.as,
      "as-child": t.asChild,
      style: { pointerEvents: "none" },
      "data-placeholder": v.value.length ? void 0 : l.placeholder
    }, {
      default: c(() => [Q(f.$slots, "default", {
        selectedLabel: v.value,
        modelValue: e(u).modelValue.value
      }, () => [E(H(s.value), 1)])]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "data-placeholder"
    ]));
  }
}), fa = gn, yn = /* @__PURE__ */ re({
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
    const l = t, { nonce: a } = tt(l), r = Jl(a), u = He(), v = u.position === "item-aligned" ? la() : void 0, { forwardRef: s, currentElement: f } = de();
    me(() => {
      u == null || u.onViewportChange(f.value);
    });
    const o = A(0);
    function m(p) {
      const g = p.currentTarget, { shouldExpandOnScrollRef: _, contentWrapper: y } = v ?? {};
      if (_ != null && _.value && (y != null && y.value)) {
        const w = Math.abs(o.value - g.scrollTop);
        if (w > 0) {
          const $ = window.innerHeight - Ce * 2, D = Number.parseFloat(y.value.style.minHeight), T = Number.parseFloat(y.value.style.height), q = Math.max(D, T);
          if (q < $) {
            const h = q + w, C = Math.min($, h), W = h - C;
            y.value.style.height = `${C}px`, y.value.style.bottom === "0px" && (g.scrollTop = W > 0 ? W : 0, y.value.style.justifyContent = "flex-end");
          }
        }
      }
      o.value = g.scrollTop;
    }
    return (p, g) => (d(), V(ae, null, [n(e(ce), ue({
      ref: e(s),
      "data-reka-select-viewport": "",
      role: "presentation"
    }, {
      ...p.$attrs,
      ...l
    }, {
      style: {
        position: "relative",
        flex: 1,
        overflow: "hidden auto"
      },
      onScroll: m
    }), {
      default: c(() => [Q(p.$slots, "default")]),
      _: 3
    }, 16), n(e(ce), {
      as: "style",
      nonce: e(r)
    }, {
      default: c(() => [...g[0] || (g[0] = [E(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-select-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-select-viewport]::-webkit-scrollbar { display: none; } ", -1)])]),
      _: 1
    }, 8, ["nonce"])], 64));
  }
}), hn = yn;
const [bn, wn] = /* @__PURE__ */ Ie("SwitchRoot");
var xn = /* @__PURE__ */ re({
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
  setup(t, { emit: l }) {
    const a = t, r = l, { disabled: u } = tt(a), v = mt(a, "modelValue", r, {
      defaultValue: a.defaultValue ?? a.falseValue,
      passive: a.modelValue === void 0
    }), s = z(() => v.value === a.trueValue);
    function f() {
      u.value || (v.value = s.value ? a.falseValue : a.trueValue);
    }
    const { forwardRef: o, currentElement: m } = de(), p = Vt(m), g = Ta(), _ = z(() => {
      var w;
      return a.id && m.value ? (w = document.querySelector(`[for="${a.id}"]`)) == null ? void 0 : w.innerText : void 0;
    }), y = wn({
      checked: s,
      toggleCheck: f,
      disabled: u
    });
    return $t("switch", y, a, m), (w, $) => (d(), V(ae, null, [n(e(ce), ue({
      id: t.id,
      ref: e(o),
      role: "switch",
      type: t.as === "button" ? "button" : void 0,
      value: t.value,
      "aria-label": w.$attrs["aria-label"] || _.value,
      "aria-checked": s.value,
      "aria-required": t.required,
      "data-state": s.value ? "checked" : "unchecked",
      "data-disabled": e(u) ? "" : void 0,
      "as-child": t.asChild,
      as: t.as,
      disabled: e(Yt)(e(u), a.as, a.asChild)
    }, {
      ...e(g),
      ...w.$attrs
    }, {
      onClick: f,
      onKeydown: Sa(xe(f, ["prevent"]), ["enter"])
    }), {
      default: c(() => [Q(w.$slots, "default", {
        modelValue: e(v),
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
    ]), e(p) && t.name ? (d(), B(e(Zt), ue({
      key: 0,
      type: "checkbox",
      name: t.name,
      disabled: e(u),
      required: t.required,
      value: t.value,
      checked: s.value
    }, e(g)), null, 16, [
      "name",
      "disabled",
      "required",
      "value",
      "checked"
    ])) : X("v-if", !0)], 64));
  }
}), _n = xn, kn = /* @__PURE__ */ re({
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
    const l = bn();
    return de(), (a, r) => (d(), B(e(ce), {
      "data-state": e(l).checked.value ? "checked" : "unchecked",
      "data-disabled": e(l).disabled.value ? "" : void 0,
      "as-child": t.asChild,
      as: t.as
    }, {
      default: c(() => [Q(a.$slots, "default")]),
      _: 3
    }, 8, [
      "data-state",
      "data-disabled",
      "as-child",
      "as"
    ]));
  }
}), Sn = kn;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const tl = ne("ArrowLeftIcon", [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Cn = ne("ChevronLeftIcon", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $n = ne("ChevronRightIcon", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vn = ne("ChevronUpIcon", [
  ["path", { d: "m18 15-6-6-6 6", key: "153udz" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const xt = ne("ClockIcon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["polyline", { points: "12 6 12 12 16 14", key: "68esgv" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qn = ne("CopyIcon", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const al = ne("EyeOffIcon", [
  ["path", { d: "M9.88 9.88a3 3 0 1 0 4.24 4.24", key: "1jxqfv" }],
  [
    "path",
    {
      d: "M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68",
      key: "9wicm4"
    }
  ],
  [
    "path",
    { d: "M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61", key: "1jreej" }
  ],
  ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const jn = ne("EyeIcon", [
  ["path", { d: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z", key: "rwhkz3" }],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ut = ne("FileTextIcon", [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const va = ne("FileUpIcon", [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M12 12v6", key: "3ahymv" }],
  ["path", { d: "m15 15-3-3-3 3", key: "15xj92" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ll = ne("FolderOpenIcon", [
  [
    "path",
    {
      d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
      key: "usdka0"
    }
  ]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Pn = ne("GlobeIcon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }],
  ["path", { d: "M2 12h20", key: "9i4pu4" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const In = ne("GripVerticalIcon", [
  ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
  ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
  ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
  ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
  ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
  ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Mn = ne("ImageOffIcon", [
  ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }],
  ["path", { d: "M10.41 10.41a2 2 0 1 1-2.83-2.83", key: "1bzlo9" }],
  ["line", { x1: "13.5", x2: "6", y1: "13.5", y2: "21", key: "1q0aeu" }],
  ["line", { x1: "18", x2: "21", y1: "12", y2: "15", key: "5mozeu" }],
  [
    "path",
    {
      d: "M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",
      key: "mmje98"
    }
  ],
  ["path", { d: "M21 15V5a2 2 0 0 0-2-2H9", key: "43el77" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const An = ne("ImagePlusIcon", [
  ["path", { d: "M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7", key: "31hg93" }],
  ["line", { x1: "16", x2: "22", y1: "5", y2: "5", key: "ez7e4s" }],
  ["line", { x1: "19", x2: "19", y1: "2", y2: "8", key: "1gkr8c" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const En = ne("Link2Icon", [
  ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
  ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
  ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tn = ne("MapPinIcon", [
  ["path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", key: "2oe9fu" }],
  ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const rl = ne("MoreHorizontalIcon", [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bn = ne("MousePointerClickIcon", [
  ["path", { d: "m9 9 5 12 1.8-5.2L21 14Z", key: "1b76lo" }],
  ["path", { d: "M7.2 2.2 8 5.1", key: "1cfko1" }],
  ["path", { d: "m5.1 8-2.9-.8", key: "1go3kf" }],
  ["path", { d: "M14 4.1 12 6", key: "ita8i4" }],
  ["path", { d: "m6 12-1.9 2", key: "mnht97" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ra = ne("PencilIcon", [
  ["path", { d: "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z", key: "5qss01" }],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Nt = ne("PlusIcon", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nl = ne("RotateCcwIcon", [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Dn = ne("RouteIcon", [
  ["circle", { cx: "6", cy: "19", r: "3", key: "1kj8tv" }],
  ["path", { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15", key: "1d8sl" }],
  ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const zn = ne("ShapesIcon", [
  [
    "path",
    {
      d: "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z",
      key: "1bo67w"
    }
  ],
  ["rect", { x: "3", y: "14", width: "7", height: "7", rx: "1", key: "1bkyp8" }],
  ["circle", { cx: "17.5", cy: "17.5", r: "3.5", key: "w3z12y" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _t = ne("SparklesIcon", [
  [
    "path",
    {
      d: "m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z",
      key: "17u4zn"
    }
  ],
  ["path", { d: "M5 3v4", key: "bklmnn" }],
  ["path", { d: "M19 17v4", key: "iiml17" }],
  ["path", { d: "M3 5h4", key: "nem4j1" }],
  ["path", { d: "M17 19h4", key: "lbex7p" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ln = ne("SquareIcon", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ol = ne("TagsIcon", [
  ["path", { d: "m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19", key: "1cbfv1" }],
  [
    "path",
    {
      d: "M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z",
      key: "135mg7"
    }
  ],
  ["circle", { cx: "6.5", cy: "9.5", r: ".5", fill: "currentColor", key: "5pm5xn" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Pt = ne("Trash2Icon", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ma = ne("Undo2Icon", [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11", key: "llx8ln" }]
]), Rn = {
  __name: "Checkbox",
  props: /* @__PURE__ */ fe({ class: { type: null, default: void 0 } }, {
    modelValue: { type: [Boolean, String], default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t;
    return (r, u) => (d(), B(e(rr), {
      modelValue: l.value,
      "onUpdate:modelValue": u[0] || (u[0] = (v) => l.value = v),
      class: J(e(se)("peer size-4 shrink-0 rounded-[4px] border border-input shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", a.class))
    }, {
      default: c(() => [
        n(e(or), { class: "flex items-center justify-center text-current" }, {
          default: c(() => [
            n(e(Pe), { class: "size-3.5" })
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["modelValue", "class"]));
  }
}, ga = {
  __name: "Select",
  setup(t) {
    return (l, a) => (d(), B(e(Tr), null, {
      default: c(() => [
        Q(l.$slots, "default")
      ]),
      _: 3
    }));
  }
}, ya = {
  __name: "SelectTrigger",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), B(e(mn), {
      class: J(e(se)("flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background data-[placeholder]:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:truncate", l.class))
    }, {
      default: c(() => [
        Q(a.$slots, "default"),
        n(e(Xr), { "as-child": "" }, {
          default: c(() => [
            n(e(Ba), { class: "h-4 w-4 shrink-0 opacity-50" })
          ]),
          _: 1
        })
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, ha = {
  __name: "SelectContent",
  props: {
    position: { type: String, default: "popper" },
    align: { type: String, default: "start" },
    sideOffset: { type: Number, default: 4 },
    class: { type: null, default: void 0 }
  },
  setup(t) {
    const l = t;
    return (a, r) => (d(), B(e(sn), null, {
      default: c(() => [
        n(e(Zr), {
          position: t.position,
          align: t.align,
          "side-offset": t.position === "popper" ? t.sideOffset : void 0,
          class: J(e(se)("relative z-[280] max-h-96 min-w-32 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2", l.class))
        }, {
          default: c(() => [
            n(e(fn), { class: "flex cursor-default items-center justify-center py-1" }, {
              default: c(() => [
                n(e(Vn), { class: "h-4 w-4" })
              ]),
              _: 1
            }),
            n(e(hn), {
              class: J(e(se)("p-1", t.position === "popper" && "h-[--reka-select-trigger-height] w-full min-w-[--reka-select-trigger-width]"))
            }, {
              default: c(() => [
                Q(a.$slots, "default")
              ]),
              _: 3
            }, 8, ["class"]),
            n(e(cn), { class: "flex cursor-default items-center justify-center py-1" }, {
              default: c(() => [
                n(e(Ba), { class: "h-4 w-4" })
              ]),
              _: 1
            })
          ]),
          _: 3
        }, 8, ["position", "align", "side-offset", "class"])
      ]),
      _: 3
    }));
  }
}, On = { class: "absolute right-2 flex h-3.5 w-3.5 items-center justify-center" }, nt = {
  __name: "SelectItem",
  props: {
    value: { type: [String, Number], required: !0 },
    disabled: { type: Boolean, default: !1 },
    class: { type: null, default: void 0 }
  },
  setup(t) {
    const l = t;
    return (a, r) => (d(), B(e(tn), {
      value: t.value,
      disabled: t.disabled,
      class: J(e(se)("relative flex w-full cursor-default select-none items-center gap-2 rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", l.class))
    }, {
      default: c(() => [
        x("span", On, [
          n(e(ln), null, {
            default: c(() => [
              n(e(Pe), { class: "h-4 w-4" })
            ]),
            _: 1
          })
        ]),
        n(e(nn), null, {
          default: c(() => [
            Q(a.$slots, "default")
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["value", "disabled", "class"]));
  }
}, Fn = { class: "relative w-full overflow-x-auto" }, Un = {
  __name: "Table",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("div", Fn, [
      x("table", {
        class: J(e(se)("w-full caption-bottom text-sm", l.class))
      }, [
        Q(a.$slots, "default")
      ], 2)
    ]));
  }
}, Nn = {
  __name: "TableHeader",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("thead", {
      class: J(e(se)("[&_tr]:border-b", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, Hn = {
  __name: "TableBody",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("tbody", {
      class: J(e(se)("[&_tr:last-child]:border-0", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, It = {
  __name: "TableRow",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("tr", {
      class: J(e(se)("border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, ot = {
  __name: "TableHead",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("th", {
      class: J(e(se)("h-10 whitespace-nowrap px-2 text-left align-middle font-medium text-muted-foreground", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, je = {
  __name: "TableCell",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("td", {
      class: J(e(se)("p-2 align-middle", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, Kn = {
  key: 0,
  class: "flex items-center justify-between gap-4",
  "aria-label": "Pages de la liste"
}, Wn = { class: "text-sm tabular-nums text-muted-foreground" }, Gn = { class: "flex items-center gap-2" }, Yn = { class: "hidden text-sm font-medium tabular-nums sm:inline" }, Zn = {
  __name: "PaginationListe",
  props: /* @__PURE__ */ fe({
    total: { type: Number, required: !0 },
    parPage: { type: Number, required: !0 }
  }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t, r = z(() => Math.max(1, Math.ceil(a.total / a.parPage))), u = z(() => Math.min((l.value - 1) * a.parPage + 1, a.total)), v = z(() => Math.min(l.value * a.parPage, a.total));
    return (s, f) => r.value > 1 ? (d(), V("nav", Kn, [
      x("p", Wn, H(u.value) + " à " + H(v.value) + " sur " + H(t.total), 1),
      x("div", Gn, [
        x("span", Yn, "Page " + H(l.value) + " sur " + H(r.value), 1),
        n(e(te), {
          variant: "outline",
          size: "icon-sm",
          disabled: l.value <= 1,
          "aria-label": "Page précédente",
          onClick: f[0] || (f[0] = (o) => l.value--)
        }, {
          default: c(() => [
            n(e(Cn))
          ]),
          _: 1
        }, 8, ["disabled"]),
        n(e(te), {
          variant: "outline",
          size: "icon-sm",
          disabled: l.value >= r.value,
          "aria-label": "Page suivante",
          onClick: f[1] || (f[1] = (o) => l.value++)
        }, {
          default: c(() => [
            n(e($n))
          ]),
          _: 1
        }, 8, ["disabled"])
      ])
    ])) : X("", !0);
  }
};
function he(t) {
  const l = String((t == null ? void 0 : t.label) || (t == null ? void 0 : t.category) || t || "");
  return l.charAt(0).toUpperCase() + l.slice(1);
}
function et(t) {
  const l = t == null ? void 0 : t.category_styles;
  if (!l) return {};
  try {
    return typeof l == "string" ? JSON.parse(l) : l;
  } catch {
    return {};
  }
}
function Te(t, l = "") {
  var a, r;
  return ((r = (a = window.SecurityUtils) == null ? void 0 : a.safeColor) == null ? void 0 : r.call(a, et(t).color, l)) || l;
}
function St(t, l = "fa-solid fa-folder") {
  return window.normalizeIconClass ? window.normalizeIconClass(t == null ? void 0 : t.icon_class, l) : l;
}
const Mt = /* @__PURE__ */ new Map(), Jn = { pending: "attente", approved: "publies" };
function Xn(t) {
  Mt.has(t) || Mt.set(t, dt({ statut: "tous", recherche: "", categorie: "", tri: "created_at:desc", miens: !1, page: 1 }));
  const l = Mt.get(t), a = Jn[new URLSearchParams(location.search).get("status")];
  return a && (l.statut = a, l.page = 1), l;
}
const At = 20, st = (t) => (t == null ? void 0 : t.message) || (typeof t == "string" ? t : "erreur inconnue");
function sl({ api: t, toast: l, confirm: a }) {
  return {
    async publier(r, u) {
      try {
        const v = await t.approveContribution(r.id, u);
        if (v != null && v.error) throw new Error(st(v.error));
        return l(u ? "Projet publié sur la carte" : "Projet retiré de la carte", u ? "success" : "warning"), !0;
      } catch (v) {
        return l(u ? `Le projet n'a pas pu être publié : ${st(v)}` : `Le projet n'a pas pu être retiré de la carte : ${st(v)}`, "error"), !1;
      }
    },
    async supprimer(r) {
      if (!await a({
        title: "Supprimer ce projet ?",
        message: `« ${r.project_name || "Sans nom"} » sera supprimé définitivement, avec son image, son tracé, son article et ses documents.`,
        confirmLabel: "Supprimer",
        danger: !0
      })) return !1;
      try {
        const v = await t.deleteContribution(r.id);
        if ((v == null ? void 0 : v.success) === !1) throw new Error(st(v.error));
        return l("Projet supprimé", "success"), !0;
      } catch (v) {
        return l(`Le projet n'a pas pu être supprimé : ${st(v)}`, "error"), !1;
      }
    }
  };
}
function Ct(t, l) {
  var a;
  return t.isAdmin || !!(l != null && l.created_by) && l.created_by === ((a = t.user) == null ? void 0 : a.id);
}
function Qn(t) {
  return !(t != null && t.ville) || !t.category_slug || !t.slug ? null : `/fiche/${encodeURIComponent(t.ville)}/${encodeURIComponent(t.category_slug)}/${encodeURIComponent(t.slug)}`;
}
const Et = /* @__PURE__ */ new Map();
function il(t, l) {
  return Et.has(l) || Et.set(l, Promise.all([
    t.getBranding().catch(() => null),
    t.getBasemaps().catch(() => [])
  ]).then(([a, r]) => ({ marque: a, fonds: r }))), Et.get(l);
}
function ul(t) {
  return {
    centre: [parseFloat(t == null ? void 0 : t.center_lng) || 4.835, parseFloat(t == null ? void 0 : t.center_lat) || 45.764],
    zoom: parseFloat(t == null ? void 0 : t.zoom) || 12
  };
}
const eo = { class: "border-b px-5 py-4 pr-12 sm:px-6" }, to = { class: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6" }, ao = {
  key: 0,
  class: "flex flex-wrap items-center gap-2 border-t px-5 py-3 sm:px-6"
}, na = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "PanneauLateral",
  props: /* @__PURE__ */ fe({
    titre: { type: String, required: !0 },
    sousTitre: { type: String, default: "" },
    large: { type: Boolean, default: !1 }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t;
    return (r, u) => (d(), B(e(Fl), {
      open: l.value,
      "onUpdate:open": u[0] || (u[0] = (v) => l.value = v)
    }, {
      default: c(() => [
        n(e(Yl), ue(r.$attrs, {
          side: "right",
          "aria-describedby": a.sousTitre ? void 0 : null,
          class: e(se)("w-full gap-0 p-0", a.large ? "sm:max-w-[640px]" : "sm:max-w-[520px]")
        }), {
          default: c(() => [
            x("div", eo, [
              n(e(Rl), { class: "text-balance leading-tight" }, {
                default: c(() => [
                  E(H(a.titre), 1)
                ]),
                _: 1
              }),
              a.sousTitre ? (d(), B(e(Ol), {
                key: 0,
                class: "mt-1"
              }, {
                default: c(() => [
                  E(H(a.sousTitre), 1)
                ]),
                _: 1
              })) : X("", !0)
            ]),
            x("div", to, [
              Q(r.$slots, "default")
            ]),
            r.$slots.pied ? (d(), V("div", ao, [
              Q(r.$slots, "pied")
            ])) : X("", !0)
          ]),
          _: 3
        }, 16, ["aria-describedby", "class"])
      ]),
      _: 3
    }, 8, ["open"]));
  }
});
function pt(t) {
  var l, a;
  return ((a = (l = window.SecurityUtils) == null ? void 0 : l.sanitizeUrl) == null ? void 0 : a.call(l, t)) || "";
}
function dl(t) {
  try {
    return /^https?:$/.test(new URL(String(t).trim()).protocol);
  } catch {
    return !1;
  }
}
const lo = {
  key: 0,
  class: "space-y-4",
  "aria-busy": "true"
}, ro = {
  key: 1,
  class: "space-y-6"
}, no = ["src"], oo = { class: "sp-badges flex flex-wrap items-center gap-2" }, so = {
  key: 1,
  class: "sp-description whitespace-pre-line text-pretty text-sm leading-relaxed text-muted-foreground"
}, io = ["href"], uo = { class: "min-w-0" }, co = { class: "block truncate font-medium" }, po = { key: 3 }, fo = { key: 4 }, vo = ["innerHTML"], mo = { key: 5 }, go = { class: "text-sm font-medium" }, yo = { class: "mt-2 space-y-2" }, ho = ["href"], bo = { class: "min-w-0 truncate" }, wo = {
  key: 1,
  class: "mr-auto"
}, xo = {
  __name: "FicheProjet",
  props: /* @__PURE__ */ fe({ categories: { type: Array, default: () => [] } }, {
    modelValue: { type: Number, default: null },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ fe(["modifie"], ["update:modelValue"]),
  setup(t, { emit: l }) {
    const a = ge(t, "modelValue"), r = t, u = l, v = qe("contexte"), { store: s, api: f, router: o, toast: m, formatDate: p, carte: g } = v, _ = sl(v), y = Ra(), w = z({ get: () => a.value != null, set: (b) => {
      b || (a.value = null);
    } }), $ = A(null), D = A([]), T = A(""), q = A(!1), h = A(null);
    let C = null, W = [], G = null;
    const Z = z(() => r.categories.find((b) => {
      var i;
      return b.category === ((i = $.value) == null ? void 0 : i.category);
    }) || null), L = z(() => Qn($.value)), K = z(() => {
      var i;
      const b = (i = $.value) == null ? void 0 : i.tags;
      return (Array.isArray(b) ? b.filter(Boolean).join(", ") : String(b ?? "")).trim();
    }), F = z(() => Ct(s, $.value));
    le(a, async (b) => {
      if (k(), $.value = null, D.value = [], T.value = "", Xt(b != null ? `/admin/contributions/${b}/` : "/admin/contributions/", o), b == null) return;
      const i = await f.getContribution(b);
      if (a.value !== b) return;
      if (!i) {
        m("Ce projet est introuvable : il a peut-être été supprimé.", "error"), a.value = null;
        return;
      }
      $.value = i;
      const [M, O] = await Promise.all([
        f.getConsultationDossiers(i.project_name).catch(() => []),
        i.markdown_url ? fetch(i.markdown_url).then((U) => U.ok ? U.text() : "").catch(() => "") : ""
      ]);
      a.value === b && (D.value = M || [], T.value = await N(O), await Le(), P(i));
    }, { immediate: !0 });
    async function N(b) {
      if (!b) return "";
      try {
        return await window.MarkdownUtils.loadDeps(), window.MarkdownUtils.renderMarkdown(b).html;
      } catch (i) {
        console.warn("[admin/vue/contributions] rendu de l'article", i);
        const M = document.createElement("p");
        return M.textContent = b, M.outerHTML;
      }
    }
    async function P(b) {
      var i;
      if (!(!b.geojson_url || !h.value || !window.maplibregl))
        try {
          const [{ marque: M, fonds: O }, U] = await Promise.all([
            il(f, s.city),
            fetch(b.geojson_url).then((oe) => {
              if (!oe.ok) throw new Error(`tracé illisible (${oe.status})`);
              return oe.json();
            })
          ]);
          if (((i = $.value) == null ? void 0 : i.id) !== b.id || !h.value) return;
          W = O, G = (M == null ? void 0 : M.default_basemap) || null;
          const { centre: ee } = ul(M);
          C = await g.createMiniMap({
            container: h.value,
            center: ee,
            basemap: g.pickBasemap(W, { preferred: G, theme: y.value }),
            geojson: U,
            trackStyles: et(Z.value),
            fallbackColor: Te(Z.value, "#0B0B0C"),
            theme: y.value
          }), C.fitTo(U);
        } catch (M) {
          console.warn("[admin/vue/contributions] carte de la fiche", M);
        }
    }
    function k() {
      C == null || C.destroy(), C = null;
    }
    le(y, (b) => C == null ? void 0 : C.setTheme(b, G ? null : g.pickBasemap(W, { theme: b }))), Ve(k);
    async function j() {
      q.value = !0;
      const b = !$.value.approved;
      await _.publier($.value, b) && ($.value = { ...$.value, approved: b }, u("modifie")), q.value = !1;
    }
    async function S() {
      q.value = !0, await _.supprimer($.value) && (a.value = null, u("modifie")), q.value = !1;
    }
    return (b, i) => {
      var M;
      return d(), B(na, {
        id: "contrib-detail",
        modelValue: w.value,
        "onUpdate:modelValue": i[2] || (i[2] = (O) => w.value = O),
        titre: ((M = $.value) == null ? void 0 : M.project_name) || "Projet",
        "sous-titre": $.value ? `Proposé le ${e(p)($.value.created_at)}` : "",
        large: ""
      }, Pa({
        default: c(() => [
          $.value ? (d(), V("div", ro, [
            $.value.cover_url && b.couvertureLisible ? (d(), V("img", {
              key: 0,
              src: $.value.cover_url,
              alt: "",
              class: "sp-cover h-52 w-full rounded-lg border object-cover",
              onError: i[0] || (i[0] = (O) => b.couvertureLisible = !1)
            }, null, 40, no)) : X("", !0),
            x("div", oo, [
              $.value.approved ? (d(), B(e(Re), {
                key: 0,
                variant: "success",
                class: "adm-badge adm-badge--success"
              }, {
                default: c(() => [
                  n(e(Pe), { "aria-hidden": "true" }),
                  i[3] || (i[3] = E(" Publié sur la carte", -1))
                ]),
                _: 1
              })) : (d(), B(e(Re), {
                key: 1,
                variant: "warning",
                class: "adm-badge adm-badge--warning"
              }, {
                default: c(() => [
                  n(e(xt), { "aria-hidden": "true" }),
                  i[4] || (i[4] = E(" À valider", -1))
                ]),
                _: 1
              })),
              n(e(Re), {
                variant: "outline",
                class: "adm-badge adm-badge--info"
              }, {
                default: c(() => [
                  x("span", {
                    class: "size-2 rounded-full bg-muted-foreground",
                    style: Be(e(Te)(Z.value) ? { background: e(Te)(Z.value) } : null)
                  }, null, 4),
                  E(" " + H(e(he)(Z.value || $.value.category)), 1)
                ]),
                _: 1
              }),
              K.value ? (d(), B(e(Re), {
                key: 2,
                variant: "secondary",
                class: "adm-badge adm-badge--neutral"
              }, {
                default: c(() => [
                  E(H(K.value), 1)
                ]),
                _: 1
              })) : X("", !0)
            ]),
            $.value.description ? (d(), V("p", so, H($.value.description), 1)) : X("", !0),
            e(pt)($.value.official_url) ? (d(), V("a", {
              key: 2,
              href: e(pt)($.value.official_url),
              target: "_blank",
              rel: "noopener",
              class: "sp-meta-item flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors hover:bg-muted/50"
            }, [
              n(e(En), {
                class: "size-4 shrink-0 text-muted-foreground",
                "aria-hidden": "true"
              }),
              x("span", uo, [
                i[5] || (i[5] = x("span", { class: "block text-xs text-muted-foreground" }, "Site officiel du projet", -1)),
                x("span", co, H($.value.official_url), 1)
              ])
            ], 8, io)) : X("", !0),
            $.value.geojson_url ? (d(), V("section", po, [
              i[6] || (i[6] = x("h3", { class: "text-sm font-medium" }, "Emplacement", -1)),
              x("div", {
                ref_key: "conteneurCarte",
                ref: h,
                class: "mt-2 h-72 overflow-hidden rounded-lg border bg-muted"
              }, null, 512)
            ])) : X("", !0),
            T.value ? (d(), V("section", fo, [
              i[7] || (i[7] = x("h3", { class: "text-sm font-medium" }, "Article", -1)),
              x("div", {
                class: "article-projet mt-2 rounded-lg border px-5 py-4",
                innerHTML: T.value
              }, null, 8, vo)
            ])) : X("", !0),
            D.value.length ? (d(), V("section", mo, [
              x("h3", go, "Documents (" + H(D.value.length) + ")", 1),
              x("ul", yo, [
                (d(!0), V(ae, null, pe(D.value, (O) => (d(), V("li", {
                  key: O.id
                }, [
                  x("a", {
                    href: e(pt)(O.pdf_url),
                    target: "_blank",
                    rel: "noopener",
                    class: "flex items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted/50"
                  }, [
                    n(e(Ut), {
                      class: "size-4 shrink-0 text-muted-foreground",
                      "aria-hidden": "true"
                    }),
                    x("span", bo, H(O.title || "Document"), 1)
                  ], 8, ho)
                ]))), 128))
              ])
            ])) : X("", !0)
          ])) : (d(), V("div", lo, [
            n(e(we), { class: "h-48 w-full rounded-lg" }),
            n(e(we), { class: "h-4 w-2/3" }),
            n(e(we), { class: "h-4 w-1/2" })
          ]))
        ]),
        _: 2
      }, [
        $.value ? {
          name: "pied",
          fn: c(() => [
            F.value ? (d(), B(e(te), {
              key: 0,
              id: "sp-delete",
              variant: "ghost",
              size: "sm",
              class: "-ml-2 mr-auto text-destructive hover:bg-destructive/10 hover:text-destructive",
              disabled: q.value,
              onClick: S
            }, {
              default: c(() => [
                n(e(Pt)),
                i[8] || (i[8] = E(" Supprimer ", -1))
              ]),
              _: 1
            }, 8, ["disabled"])) : (d(), V("span", wo)),
            L.value && $.value.approved ? (d(), B(e(te), {
              key: 2,
              variant: "ghost",
              size: "sm",
              as: "a",
              href: L.value,
              target: "_blank",
              rel: "noopener"
            }, {
              default: c(() => [...i[9] || (i[9] = [
                E("Fiche publique", -1)
              ])]),
              _: 1
            }, 8, ["href"])) : X("", !0),
            F.value ? (d(), B(e(te), {
              key: 3,
              id: "sp-edit",
              variant: "outline",
              size: "sm",
              as: "a",
              href: `/admin/contributions/modifier/${$.value.id}/`,
              onClick: i[1] || (i[1] = (O) => e(Qt)(O, `/admin/contributions/modifier/${$.value.id}/`, e(o)))
            }, {
              default: c(() => [
                n(e(ra)),
                i[10] || (i[10] = E(" Modifier ", -1))
              ]),
              _: 1
            }, 8, ["href"])) : X("", !0),
            e(s).isAdmin ? (d(), B(e(te), {
              key: 4,
              id: "sp-toggle-approve",
              variant: $.value.approved ? "outline" : "default",
              size: "sm",
              disabled: q.value,
              onClick: j
            }, {
              default: c(() => [
                $.value.approved ? (d(), V(ae, { key: 0 }, [
                  n(e(al)),
                  i[11] || (i[11] = E(" Retirer de la carte", -1))
                ], 64)) : (d(), V(ae, { key: 1 }, [
                  n(e(Pe)),
                  i[12] || (i[12] = E(" Publier", -1))
                ], 64))
              ]),
              _: 1
            }, 8, ["variant", "disabled"])) : X("", !0)
          ]),
          key: "0"
        } : void 0
      ]), 1032, ["modelValue", "titre", "sous-titre"]);
    };
  }
}, _o = { class: "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between" }, ko = {
  id: "contrib-tabs",
  class: "max-w-full"
}, So = { class: "flex flex-col gap-2 sm:flex-row sm:items-center" }, Co = { class: "flex gap-2" }, $o = {
  key: 0,
  class: "mt-3 flex items-center gap-2"
}, Vo = ["aria-busy"], qo = { class: "flex items-center gap-3" }, jo = { class: "flex items-center gap-3" }, Po = ["src", "onError"], Io = {
  key: 1,
  class: "flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground",
  title: "Pas d'image de couverture"
}, Mo = { class: "min-w-0" }, Ao = ["onClick"], Eo = { class: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground sm:hidden" }, To = { class: "inline-flex items-center gap-2 whitespace-nowrap" }, Bo = { class: "flex items-center justify-end gap-1" }, Tt = "toutes", Do = {
  __name: "ListeProjets",
  props: { ficheInitiale: { type: Number, default: null } },
  setup(t) {
    const l = t, a = qe("contexte"), { store: r, api: u, router: v, toast: s, formatDate: f } = a, o = Xn(r.city), m = A([]), p = A(0), g = A({ attente: 0, publies: 0 }), _ = A(!0), y = A([]), w = A(/* @__PURE__ */ new Set()), $ = A(l.ficheInitiale), D = A(/* @__PURE__ */ new Set()), T = z(() => Object.fromEntries(y.value.map((S) => [S.category, S]))), q = z(() => [
      { valeur: "tous", libelle: "Tous", compte: g.value.attente + g.value.publies, attrs: { "data-status": "", class: "adm-tab" } },
      { valeur: "attente", libelle: "À valider", icone: xt, compte: g.value.attente, attrs: { "data-status": "pending", class: "adm-tab" } },
      { valeur: "publies", libelle: "Publiés", icone: Pe, compte: g.value.publies, attrs: { "data-status": "approved", class: "adm-tab" } }
    ]), h = z({
      get: () => o.categorie || Tt,
      set: (S) => {
        o.categorie = S === Tt ? "" : S;
      }
    });
    let C = 0;
    async function W() {
      const S = ++C;
      _.value = !0;
      const [b, i] = o.tri.split(":"), M = { search: o.recherche, category: o.categorie, mineOnly: o.miens, sortBy: b, sortDir: i }, O = { attente: !1, publies: !0 }[o.statut], [U, ee, oe] = await Promise.all([
        u.listContributions({ ...M, page: o.page, pageSize: At, approved: O }),
        u.listContributions({ ...M, page: 1, pageSize: 1, approved: !1 }),
        u.listContributions({ ...M, page: 1, pageSize: 1, approved: !0 })
      ]).catch((be) => (s(`La liste n'a pas pu se charger : ${be.message}`, "error"), [{ items: [], count: 0 }, { count: 0 }, { count: 0 }]));
      if (S === C) {
        if (!U.items.length && o.page > 1 && U.count > 0) {
          o.page = Math.ceil(U.count / At);
          return;
        }
        m.value = U.items, p.value = U.count, g.value = { attente: ee.count, publies: oe.count }, _.value = !1;
      }
    }
    let G;
    le(() => o.recherche, () => {
      clearTimeout(G), G = setTimeout(() => {
        o.page = 1, W();
      }, 350);
    }), le(() => [o.statut, o.categorie, o.tri, o.miens], () => {
      o.page = 1, W();
    }), le(() => o.page, W), me(() => {
      W(), u.getCategories().then((S) => {
        y.value = S || [];
      }).catch(() => {
      });
    });
    const Z = sl(a);
    async function L(S, b) {
      w.value = new Set(w.value).add(S);
      try {
        await b();
      } finally {
        const i = new Set(w.value);
        i.delete(S), w.value = i;
      }
    }
    const K = (S, b) => L(S.id, async () => {
      await Z.publier(S, b) && await W();
    }), F = (S) => L(S.id, async () => {
      await Z.supprimer(S) && await W();
    }), N = (S) => v.navigate(`/admin/contributions/modifier/${S.id}/`), P = (S) => S.project_name || "Sans nom", k = (S) => `${S.approved ? "Ajouté" : "Proposé"} ${Wl(S.created_at, f)}`, j = z(() => o.recherche || o.categorie ? { titre: "Aucun projet ne correspond", texte: "Changez la recherche ou la catégorie pour élargir la liste." } : o.statut === "attente" ? { titre: "Aucun projet à valider", texte: "Les projets proposés par les contributeurs apparaîtront ici avant leur publication." } : o.statut === "publies" ? { titre: "Aucun projet publié", texte: "Un projet publié apparaît sur la carte de l'espace." } : { titre: "Aucun projet pour l'instant", texte: "Créez le premier projet de l'espace avec le bouton Nouveau projet." });
    return (S, b) => (d(), V("div", null, [
      x("div", _o, [
        x("div", ko, [
          n(yt, {
            modelValue: e(o).statut,
            "onUpdate:modelValue": b[0] || (b[0] = (i) => e(o).statut = i),
            options: q.value,
            etiquette: "Filtrer les projets par état"
          }, null, 8, ["modelValue", "options"])
        ]),
        x("div", So, [
          n(Da, {
            id: "contrib-search",
            modelValue: e(o).recherche,
            "onUpdate:modelValue": b[1] || (b[1] = (i) => e(o).recherche = i),
            etiquette: "Rechercher un projet par son nom ou sa description",
            indication: "Rechercher un projet",
            class: "sm:w-64"
          }, null, 8, ["modelValue"]),
          x("div", Co, [
            n(e(ga), {
              modelValue: h.value,
              "onUpdate:modelValue": b[2] || (b[2] = (i) => h.value = i)
            }, {
              default: c(() => [
                n(e(ya), {
                  id: "contrib-filter-cat",
                  "aria-label": "Filtrer par catégorie",
                  class: "min-w-0 flex-1 sm:w-48 sm:flex-none"
                }, {
                  default: c(() => [
                    n(e(fa))
                  ]),
                  _: 1
                }),
                n(e(ha), null, {
                  default: c(() => [
                    n(e(nt), { value: Tt }, {
                      default: c(() => [...b[8] || (b[8] = [
                        E("Toutes les catégories", -1)
                      ])]),
                      _: 1
                    }),
                    (d(!0), V(ae, null, pe(y.value, (i) => (d(), B(e(nt), {
                      key: i.category,
                      value: i.category
                    }, {
                      default: c(() => [
                        E(H(e(he)(i)), 1)
                      ]),
                      _: 2
                    }, 1032, ["value"]))), 128))
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }, 8, ["modelValue"]),
            n(e(ga), {
              modelValue: e(o).tri,
              "onUpdate:modelValue": b[3] || (b[3] = (i) => e(o).tri = i)
            }, {
              default: c(() => [
                n(e(ya), {
                  id: "contrib-sort",
                  "aria-label": "Trier les projets",
                  class: "w-36 shrink-0"
                }, {
                  default: c(() => [
                    n(e(fa))
                  ]),
                  _: 1
                }),
                n(e(ha), { align: "end" }, {
                  default: c(() => [
                    n(e(nt), { value: "created_at:desc" }, {
                      default: c(() => [...b[9] || (b[9] = [
                        E("Plus récents", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(nt), { value: "created_at:asc" }, {
                      default: c(() => [...b[10] || (b[10] = [
                        E("Plus anciens", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(nt), { value: "project_name:asc" }, {
                      default: c(() => [...b[11] || (b[11] = [
                        E("Nom de A à Z", -1)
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
      e(r).isAdmin ? X("", !0) : (d(), V("div", $o, [
        n(e(Rn), {
          id: "contrib-mine-only",
          modelValue: e(o).miens,
          "onUpdate:modelValue": b[4] || (b[4] = (i) => e(o).miens = i)
        }, null, 8, ["modelValue"]),
        n(e($e), {
          for: "contrib-mine-only",
          class: "font-normal"
        }, {
          default: c(() => [...b[12] || (b[12] = [
            E("Seulement mes projets", -1)
          ])]),
          _: 1
        })
      ])),
      x("div", {
        id: "contrib-list-body",
        class: "mt-4 overflow-hidden rounded-lg border",
        "aria-busy": _.value
      }, [
        !_.value && !m.value.length ? (d(), B(za, {
          key: 0,
          icone: e(ll),
          titre: j.value.titre,
          texte: j.value.texte
        }, null, 8, ["icone", "titre", "texte"])) : (d(), B(e(Un), {
          key: 1,
          class: J(_.value && m.value.length ? "opacity-60 transition-opacity" : "transition-opacity")
        }, {
          default: c(() => [
            n(e(Nn), { class: "hidden sm:table-header-group" }, {
              default: c(() => [
                n(e(It), { class: "hover:bg-transparent" }, {
                  default: c(() => [
                    n(e(ot), { class: "pl-4" }, {
                      default: c(() => [...b[13] || (b[13] = [
                        E("Projet", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(ot), { class: "hidden md:table-cell" }, {
                      default: c(() => [...b[14] || (b[14] = [
                        E("Catégorie", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(ot), { class: "hidden sm:table-cell" }, {
                      default: c(() => [...b[15] || (b[15] = [
                        E("État", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(ot), { class: "hidden lg:table-cell" }, {
                      default: c(() => [...b[16] || (b[16] = [
                        E("Date", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(ot), { class: "w-px pr-4" }, {
                      default: c(() => [...b[17] || (b[17] = [
                        x("span", { class: "sr-only" }, "Actions", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            n(e(Hn), null, {
              default: c(() => [
                _.value && !m.value.length ? (d(), V(ae, { key: 0 }, pe(6, (i) => n(e(It), {
                  key: i,
                  class: "adm-skeleton"
                }, {
                  default: c(() => [
                    n(e(je), { class: "py-3 pl-4" }, {
                      default: c(() => [
                        x("div", qo, [
                          n(e(we), { class: "size-10 shrink-0" }),
                          n(e(we), { class: "h-4 w-48" })
                        ])
                      ]),
                      _: 1
                    }),
                    n(e(je), { class: "hidden md:table-cell" }, {
                      default: c(() => [
                        n(e(we), { class: "h-4 w-24" })
                      ]),
                      _: 1
                    }),
                    n(e(je), { class: "hidden sm:table-cell" }, {
                      default: c(() => [
                        n(e(we), { class: "h-5 w-16" })
                      ]),
                      _: 1
                    }),
                    n(e(je), { class: "hidden lg:table-cell" }, {
                      default: c(() => [
                        n(e(we), { class: "h-4 w-28" })
                      ]),
                      _: 1
                    }),
                    n(e(je), { class: "pr-4" })
                  ]),
                  _: 1
                })), 64)) : (d(!0), V(ae, { key: 1 }, pe(m.value, (i) => (d(), B(e(It), {
                  key: i.id,
                  "data-id": i.id,
                  class: J(["adm-list-item cursor-pointer", i.approved ? "" : "adm-list-item--pending"]),
                  onClick: (M) => $.value = i.id
                }, {
                  default: c(() => [
                    n(e(je), { class: "py-3 pl-4" }, {
                      default: c(() => [
                        x("div", jo, [
                          i.cover_url && !D.value.has(i.id) ? (d(), V("img", {
                            key: 0,
                            src: i.cover_url,
                            alt: "",
                            loading: "lazy",
                            class: "size-10 shrink-0 rounded-md border object-cover",
                            onError: (M) => D.value = new Set(D.value).add(i.id)
                          }, null, 40, Po)) : (d(), V("div", Io, [
                            n(e(Mn), {
                              class: "size-4",
                              "aria-hidden": "true"
                            })
                          ])),
                          x("div", Mo, [
                            x("button", {
                              type: "button",
                              class: "adm-list-item__name line-clamp-2 text-left font-medium outline-none hover:underline focus-visible:underline",
                              onClick: xe((M) => $.value = i.id, ["stop"])
                            }, H(P(i)), 9, Ao),
                            x("div", Eo, [
                              i.approved ? (d(), B(e(Re), {
                                key: 0,
                                variant: "success"
                              }, {
                                default: c(() => [
                                  n(e(Pe), { "aria-hidden": "true" }),
                                  b[18] || (b[18] = E(" Publié", -1))
                                ]),
                                _: 1
                              })) : (d(), B(e(Re), {
                                key: 1,
                                variant: "warning"
                              }, {
                                default: c(() => [
                                  n(e(xt), { "aria-hidden": "true" }),
                                  b[19] || (b[19] = E(" À valider", -1))
                                ]),
                                _: 1
                              })),
                              x("span", null, H(e(he)(T.value[i.category] || i.category)), 1)
                            ])
                          ])
                        ])
                      ]),
                      _: 2
                    }, 1024),
                    n(e(je), { class: "hidden md:table-cell" }, {
                      default: c(() => [
                        x("span", To, [
                          x("span", {
                            class: "size-2 shrink-0 rounded-full bg-muted-foreground",
                            style: Be(e(Te)(T.value[i.category]) ? { background: e(Te)(T.value[i.category]) } : null)
                          }, null, 4),
                          E(" " + H(e(he)(T.value[i.category] || i.category)), 1)
                        ])
                      ]),
                      _: 2
                    }, 1024),
                    n(e(je), { class: "hidden sm:table-cell" }, {
                      default: c(() => [
                        i.approved ? (d(), B(e(Re), {
                          key: 0,
                          variant: "success",
                          class: "adm-badge adm-badge--success"
                        }, {
                          default: c(() => [
                            n(e(Pe), { "aria-hidden": "true" }),
                            b[20] || (b[20] = E(" Publié", -1))
                          ]),
                          _: 1
                        })) : (d(), B(e(Re), {
                          key: 1,
                          variant: "warning",
                          class: "adm-badge adm-badge--warning"
                        }, {
                          default: c(() => [
                            n(e(xt), { "aria-hidden": "true" }),
                            b[21] || (b[21] = E(" À valider", -1))
                          ]),
                          _: 1
                        }))
                      ]),
                      _: 2
                    }, 1024),
                    n(e(je), { class: "hidden whitespace-nowrap text-muted-foreground lg:table-cell" }, {
                      default: c(() => [
                        E(H(k(i)), 1)
                      ]),
                      _: 2
                    }, 1024),
                    n(e(je), {
                      class: "pr-4",
                      onClick: b[5] || (b[5] = xe(() => {
                      }, ["stop"]))
                    }, {
                      default: c(() => [
                        x("div", Bo, [
                          e(r).isAdmin && !i.approved ? (d(), B(e(te), {
                            key: 0,
                            variant: "outline",
                            size: "sm",
                            "data-action": "approve",
                            "data-id": i.id,
                            disabled: w.value.has(i.id),
                            onClick: (M) => K(i, !0)
                          }, {
                            default: c(() => [
                              n(e(Pe)),
                              b[22] || (b[22] = E(" Publier ", -1))
                            ]),
                            _: 1
                          }, 8, ["data-id", "disabled", "onClick"])) : X("", !0),
                          n(e(Ia), null, {
                            default: c(() => [
                              n(e(Ma), { "as-child": "" }, {
                                default: c(() => [
                                  n(e(te), {
                                    variant: "ghost",
                                    size: "icon-sm",
                                    disabled: w.value.has(i.id),
                                    "aria-label": `Actions du projet ${P(i)}`
                                  }, {
                                    default: c(() => [
                                      n(e(rl))
                                    ]),
                                    _: 1
                                  }, 8, ["disabled", "aria-label"])
                                ]),
                                _: 2
                              }, 1024),
                              n(e(Aa), {
                                align: "end",
                                class: "w-48"
                              }, {
                                default: c(() => [
                                  n(e(Xe), {
                                    "data-action": "detail",
                                    "data-id": i.id,
                                    onSelect: (M) => $.value = i.id
                                  }, {
                                    default: c(() => [
                                      n(e(jn)),
                                      b[23] || (b[23] = E(" Voir la fiche", -1))
                                    ]),
                                    _: 1
                                  }, 8, ["data-id", "onSelect"]),
                                  e(Ct)(e(r), i) ? (d(), B(e(Xe), {
                                    key: 0,
                                    "data-action": "edit",
                                    "data-id": i.id,
                                    onSelect: (M) => N(i)
                                  }, {
                                    default: c(() => [
                                      n(e(ra)),
                                      b[24] || (b[24] = E(" Modifier", -1))
                                    ]),
                                    _: 1
                                  }, 8, ["data-id", "onSelect"])) : X("", !0),
                                  e(r).isAdmin && i.approved ? (d(), B(e(Xe), {
                                    key: 1,
                                    "data-action": "unapprove",
                                    "data-id": i.id,
                                    onSelect: (M) => K(i, !1)
                                  }, {
                                    default: c(() => [
                                      n(e(al)),
                                      b[25] || (b[25] = E(" Retirer de la carte", -1))
                                    ]),
                                    _: 1
                                  }, 8, ["data-id", "onSelect"])) : X("", !0),
                                  e(Ct)(e(r), i) ? (d(), V(ae, { key: 2 }, [
                                    n(e(Oa)),
                                    n(e(Xe), {
                                      variant: "destructive",
                                      "data-action": "delete",
                                      "data-id": i.id,
                                      onSelect: (M) => F(i)
                                    }, {
                                      default: c(() => [
                                        n(e(Pt)),
                                        b[26] || (b[26] = E(" Supprimer", -1))
                                      ]),
                                      _: 1
                                    }, 8, ["data-id", "onSelect"])
                                  ], 64)) : X("", !0)
                                ]),
                                _: 2
                              }, 1024)
                            ]),
                            _: 2
                          }, 1024)
                        ])
                      ]),
                      _: 2
                    }, 1024)
                  ]),
                  _: 2
                }, 1032, ["data-id", "class", "onClick"]))), 128))
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["class"]))
      ], 8, Vo),
      n(Zn, {
        id: "contrib-pagination",
        modelValue: e(o).page,
        "onUpdate:modelValue": b[6] || (b[6] = (i) => e(o).page = i),
        total: p.value,
        "par-page": e(At),
        class: "mt-4"
      }, null, 8, ["modelValue", "total", "par-page"]),
      n(xo, {
        modelValue: $.value,
        "onUpdate:modelValue": b[7] || (b[7] = (i) => $.value = i),
        categories: y.value,
        onModifie: W
      }, null, 8, ["modelValue", "categories"])
    ]));
  }
}, Bt = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "Slider",
  props: /* @__PURE__ */ fe({
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    class: { type: null, default: void 0 }
  }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t, r = z({ get: () => [l.value], set: (u) => {
      l.value = u[0];
    } });
    return (u, v) => (d(), B(e(wr), {
      modelValue: r.value,
      "onUpdate:modelValue": v[0] || (v[0] = (s) => r.value = s),
      min: t.min,
      max: t.max,
      step: t.step,
      class: J(e(se)("relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50", a.class))
    }, {
      default: c(() => [
        n(e(jr), { class: "relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20" }, {
          default: c(() => [
            n(e(kr), { class: "absolute h-full bg-primary" })
          ]),
          _: 1
        }),
        n(e(Vr), ue(u.$attrs, { class: "block size-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" }), null, 16)
      ]),
      _: 1
    }, 8, ["modelValue", "min", "max", "step", "class"]));
  }
}), zo = {
  __name: "Switch",
  props: /* @__PURE__ */ fe({ class: { type: null, default: void 0 } }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t;
    return (r, u) => (d(), B(e(_n), {
      modelValue: l.value,
      "onUpdate:modelValue": u[0] || (u[0] = (v) => l.value = v),
      class: J(e(se)("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", a.class))
    }, {
      default: c(() => [
        n(e(Sn), { class: "pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0" })
      ]),
      _: 1
    }, 8, ["modelValue", "class"]));
  }
}, Lo = { class: "flex items-start justify-between gap-4" }, Ro = { class: "min-w-0 space-y-1" }, Oo = ["id"], oa = {
  __name: "ChampInterrupteur",
  props: /* @__PURE__ */ fe({
    id: { type: String, required: !0 },
    libelle: { type: String, required: !0 },
    aide: { type: String, default: "" }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue");
    return (a, r) => (d(), V("div", Lo, [
      x("div", Ro, [
        n(e($e), {
          for: t.id,
          class: "cursor-pointer"
        }, {
          default: c(() => [
            E(H(t.libelle), 1)
          ]),
          _: 1
        }, 8, ["for"]),
        t.aide ? (d(), V("p", {
          key: 0,
          id: `${t.id}-aide`,
          class: "text-[0.8rem] leading-snug text-muted-foreground"
        }, H(t.aide), 9, Oo)) : X("", !0)
      ]),
      n(e(zo), {
        id: t.id,
        modelValue: l.value,
        "onUpdate:modelValue": r[0] || (r[0] = (u) => l.value = u),
        "aria-describedby": t.aide ? `${t.id}-aide` : void 0,
        class: "mt-0.5"
      }, null, 8, ["id", "modelValue", "aria-describedby"])
    ]));
  }
}, Ue = "mt-2 text-[0.8rem] leading-snug text-muted-foreground", it = "mt-2 text-[0.8rem] font-medium text-destructive", Fo = { class: "space-y-3" }, Uo = {
  key: 1,
  class: "grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1.5",
  role: "group",
  "aria-label": "Icônes"
}, No = ["aria-pressed", "aria-label", "title", "onClick"], Ho = {
  key: 2,
  class: "text-sm text-muted-foreground"
}, Ko = {
  __name: "ChoixIcone",
  props: {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    var f;
    const l = ge(t, "modelValue"), { icones: a } = qe("contexte"), r = A(""), u = A(((f = a.catalogue.find((o) => o.cls === l.value)) == null ? void 0 : f.cat) || a.groupes[0].id), v = a.groupes.map((o) => ({ valeur: o.id, libelle: o.label })), s = z(() => {
      const o = da(r.value.trim());
      return o ? a.catalogue.filter((m) => da([m.label, ...m.kw || []].join(" ")).includes(o)) : a.catalogue.filter((m) => m.cat === u.value);
    });
    return (o, m) => (d(), V("div", Fo, [
      n(Da, {
        modelValue: r.value,
        "onUpdate:modelValue": m[0] || (m[0] = (p) => r.value = p),
        etiquette: "Chercher une icône",
        indication: "Chercher : vélo, arbre, école…"
      }, null, 8, ["modelValue"]),
      r.value.trim() ? X("", !0) : (d(), B(yt, {
        key: 0,
        modelValue: u.value,
        "onUpdate:modelValue": m[1] || (m[1] = (p) => u.value = p),
        options: e(v),
        etiquette: "Familles d'icônes",
        "a-la-ligne": ""
      }, null, 8, ["modelValue", "options"])),
      s.value.length ? (d(), V("div", Uo, [
        (d(!0), V(ae, null, pe(s.value, (p) => (d(), V("button", {
          key: p.cls,
          type: "button",
          "aria-pressed": l.value === p.cls,
          "aria-label": p.label,
          title: p.label,
          class: J([
            "flex h-10 items-center justify-center rounded-md text-base transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            l.value === p.cls ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          ]),
          onClick: (g) => l.value = p.cls
        }, [
          x("i", {
            class: J(p.cls),
            "aria-hidden": "true"
          }, null, 2)
        ], 10, No))), 128))
      ])) : (d(), V("p", Ho, "Aucune icône pour « " + H(r.value.trim()) + " ». Essayez un mot plus courant : vélo, arbre, école, travaux.", 1))
    ]));
  }
}, Wo = { class: "space-y-8" }, Go = { class: "flex items-start gap-4" }, Yo = { class: "min-w-0 flex-1" }, Zo = { class: "mt-2 flex items-center gap-3" }, Jo = { class: "font-mono text-xs uppercase text-muted-foreground" }, Xo = { class: "space-y-5" }, Qo = {
  class: "grid grid-cols-2 gap-3",
  "aria-hidden": "true"
}, es = { class: "rounded-lg border bg-muted/40 p-3" }, ts = {
  viewBox: "0 0 170 70",
  class: "h-14 w-full"
}, as = ["stroke", "stroke-width", "stroke-opacity", "stroke-dasharray"], ls = { class: "rounded-lg border bg-muted/40 p-3" }, rs = {
  viewBox: "0 0 140 90",
  class: "h-14 w-full"
}, ns = ["stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "fill", "fill-opacity"], os = { class: "flex justify-between" }, ss = {
  id: "cat-weight-val",
  class: "text-xs tabular-nums text-muted-foreground"
}, is = { class: "flex justify-between" }, us = {
  id: "cat-opacity-val",
  class: "text-xs tabular-nums text-muted-foreground"
}, ds = {
  key: 0,
  id: "cat-fill-options",
  class: "space-y-5 border-l-2 pl-4"
}, cs = { class: "mt-2 flex items-center gap-3" }, ps = ["value"], fs = { class: "font-mono text-xs uppercase text-muted-foreground" }, vs = { class: "flex justify-between" }, ms = {
  id: "cat-fill-opacity-val",
  class: "text-xs tabular-nums text-muted-foreground"
}, gs = {
  key: 0,
  id: "cat-layers",
  class: "mt-3 flex flex-wrap gap-2"
}, ys = ["aria-pressed", "data-layer", "onClick"], hs = {
  key: 1,
  class: "mt-2 text-sm text-muted-foreground"
}, ba = "#6366f1", bs = {
  __name: "FormulaireCategorie",
  props: /* @__PURE__ */ fe({
    categorie: { type: Object, default: null },
    // null : nouvelle catégorie
    categories: { type: Array, default: () => [] },
    couches: { type: Array, default: () => [] }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ fe(["enregistre"], ["update:modelValue"]),
  setup(t, { emit: l }) {
    const a = ge(t, "modelValue"), r = t, u = l, { api: v, toast: s } = qe("contexte"), f = [
      { valeur: "plein", libelle: "Plein", attrs: { class: "cat-dash-btn", "data-dash": "" } },
      { valeur: "8,4", libelle: "Tirets", attrs: { class: "cat-dash-btn", "data-dash": "8,4" } },
      { valeur: "2,5", libelle: "Points", attrs: { class: "cat-dash-btn", "data-dash": "2,5" } }
    ], o = A({}), m = A(""), p = A(!1);
    le(a, (q) => {
      var C, W, G, Z, L;
      if (!q) return;
      const h = et(r.categorie);
      o.value = {
        nom: r.categorie ? he(r.categorie) : "",
        icone: r.categorie ? St(r.categorie) : "fa-solid fa-folder",
        couleur: ((W = (C = window.SecurityUtils) == null ? void 0 : C.safeColor) == null ? void 0 : W.call(C, h.color, ba)) || ba,
        epaisseur: Number(h.weight) || 3,
        trait: h.dashArray || "plein",
        opacite: h.opacity ?? 0.8,
        remplir: !!h.fill,
        fond: ((Z = (G = window.SecurityUtils) == null ? void 0 : G.safeColor) == null ? void 0 : Z.call(G, h.fillColor, "")) || "",
        opaciteFond: h.fillOpacity ?? 0.3,
        couches: Array.isArray((L = r.categorie) == null ? void 0 : L.layers_to_display) ? [...r.categorie.layers_to_display] : []
      }, m.value = "";
    }, { immediate: !0 });
    const g = z(() => !!r.categorie), _ = z(() => (o.value.nom || "").trim().toLowerCase()), y = z(() => o.value.fond || o.value.couleur), w = (q) => `${Math.round(q * 100)} %`, $ = z(() => o.value.trait === "plein" ? void 0 : o.value.trait);
    le(() => o.value.nom, () => {
      m.value = "";
    });
    function D(q) {
      o.value.couches = o.value.couches.includes(q) ? o.value.couches.filter((h) => h !== q) : [...o.value.couches, q];
    }
    async function T() {
      if (!_.value) {
        m.value = "Donnez un nom à la catégorie.";
        return;
      }
      if (r.categories.some((C) => {
        var W;
        return C.category === _.value && C.category !== ((W = r.categorie) == null ? void 0 : W.category);
      })) {
        m.value = "Une autre catégorie de l'espace porte déjà ce nom : choisissez-en un autre.";
        return;
      }
      const q = { ...et(r.categorie), color: o.value.couleur, weight: o.value.epaisseur, opacity: o.value.opacite };
      o.value.trait !== "plein" ? q.dashArray = o.value.trait : delete q.dashArray, o.value.remplir ? Object.assign(q, { fill: !0, fillColor: y.value, fillOpacity: o.value.opaciteFond }) : (delete q.fill, delete q.fillColor, delete q.fillOpacity);
      const h = { category: _.value, icon_class: o.value.icone, layers_to_display: o.value.couches.length ? o.value.couches : null, category_styles: q };
      p.value = !0;
      try {
        let C;
        if (g.value)
          C = await v.updateCategory(r.categorie.category, h);
        else {
          const G = Math.max(0, ...r.categories.map((Z) => Z.display_order ?? 0));
          C = await v.createCategory({ ...h, display_order: G + 10 });
        }
        if (!(C != null && C.success)) throw new Error((C == null ? void 0 : C.error) || "la base a refusé l'enregistrement");
        const W = C.updatedContributions;
        s(g.value ? W ? `Catégorie renommée : ${W} projet${W > 1 ? "s la suivent" : " la suit"}` : "Catégorie enregistrée" : "Catégorie créée", "success"), a.value = !1, u("enregistre");
      } catch (C) {
        s(`La catégorie n'a pas pu être enregistrée : ${C.message}`, "error");
      } finally {
        p.value = !1;
      }
    }
    return (q, h) => (d(), B(na, {
      id: "cat-form-card",
      modelValue: a.value,
      "onUpdate:modelValue": h[10] || (h[10] = (C) => a.value = C),
      titre: g.value ? "Modifier la catégorie" : "Nouvelle catégorie",
      "sous-titre": g.value ? e(he)(t.categorie) : "Elle range les projets sur la carte."
    }, {
      pied: c(() => [
        n(e(te), {
          variant: "ghost",
          size: "sm",
          class: "-ml-2 mr-auto",
          disabled: p.value,
          onClick: h[9] || (h[9] = (C) => a.value = !1)
        }, {
          default: c(() => [...h[23] || (h[23] = [
            E("Annuler", -1)
          ])]),
          _: 1
        }, 8, ["disabled"]),
        n(e(te), {
          id: "cat-form-submit",
          size: "sm",
          disabled: p.value,
          onClick: T
        }, {
          default: c(() => [
            E(H(p.value ? "Enregistrement…" : g.value ? "Enregistrer" : "Créer la catégorie"), 1)
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      default: c(() => [
        x("div", Wo, [
          x("div", Go, [
            x("span", {
              class: "mt-6 flex size-10 shrink-0 items-center justify-center rounded-md text-base text-white shadow-sm",
              style: Be({ background: o.value.couleur }),
              "aria-hidden": "true"
            }, [
              x("i", {
                class: J(o.value.icone)
              }, null, 2)
            ], 4),
            x("div", Yo, [
              n(e($e), { for: "cat-name" }, {
                default: c(() => [...h[11] || (h[11] = [
                  E("Nom", -1)
                ])]),
                _: 1
              }),
              n(e(kt), {
                id: "cat-name",
                modelValue: o.value.nom,
                "onUpdate:modelValue": h[0] || (h[0] = (C) => o.value.nom = C),
                type: "text",
                maxlength: "60",
                autocomplete: "off",
                "aria-invalid": !!m.value,
                class: "mt-2",
                placeholder: "Ex. : Mobilité"
              }, null, 8, ["modelValue", "aria-invalid"]),
              m.value ? (d(), V("p", {
                key: 0,
                class: J(e(it))
              }, H(m.value), 3)) : (d(), V("p", {
                key: 1,
                class: J(e(Ue))
              }, H(g.value ? "Ses projets suivent un changement de nom." : "Affiché avec une majuscule, comme sur la carte."), 3))
            ])
          ]),
          x("section", null, [
            h[12] || (h[12] = x("h3", { class: "text-sm font-medium leading-none" }, "Icône", -1)),
            n(Ko, {
              modelValue: o.value.icone,
              "onUpdate:modelValue": h[1] || (h[1] = (C) => o.value.icone = C),
              class: "mt-3"
            }, null, 8, ["modelValue"])
          ]),
          x("section", null, [
            n(e($e), { for: "cat-color" }, {
              default: c(() => [...h[13] || (h[13] = [
                E("Couleur", -1)
              ])]),
              _: 1
            }),
            x("div", Zo, [
              jt(x("input", {
                id: "cat-color",
                "onUpdate:modelValue": h[2] || (h[2] = (C) => o.value.couleur = C),
                type: "color",
                class: "h-9 w-14 cursor-pointer rounded-md border border-input bg-transparent p-1 shadow-sm"
              }, null, 512), [
                [Ea, o.value.couleur]
              ]),
              x("span", Jo, H(o.value.couleur), 1)
            ]),
            x("p", {
              class: J(e(Ue))
            }, "Celle du repère, des tracés et du bouton de la catégorie sur la carte.", 2)
          ]),
          x("section", Xo, [
            h[21] || (h[21] = x("h3", { class: "text-sm font-medium leading-none" }, "Tracés sur la carte", -1)),
            x("div", Qo, [
              x("div", es, [
                (d(), V("svg", ts, [
                  x("path", {
                    id: "cat-prev-line",
                    d: "M 12,50 C 35,20 55,65 80,38 S 130,18 158,42",
                    fill: "none",
                    "stroke-linecap": "round",
                    stroke: o.value.couleur,
                    "stroke-width": o.value.epaisseur,
                    "stroke-opacity": o.value.opacite,
                    "stroke-dasharray": $.value
                  }, null, 8, as)
                ])),
                h[14] || (h[14] = x("p", { class: "text-center text-xs text-muted-foreground" }, "Ligne", -1))
              ]),
              x("div", ls, [
                (d(), V("svg", rs, [
                  x("path", {
                    id: "cat-prev-polygon",
                    d: "M 70,8 L 120,40 L 105,82 L 35,82 L 20,40 Z",
                    "stroke-linejoin": "round",
                    stroke: o.value.couleur,
                    "stroke-width": o.value.epaisseur,
                    "stroke-opacity": o.value.opacite,
                    "stroke-dasharray": $.value,
                    fill: o.value.remplir ? y.value : "none",
                    "fill-opacity": o.value.remplir ? o.value.opaciteFond : 0
                  }, null, 8, ns)
                ])),
                h[15] || (h[15] = x("p", { class: "text-center text-xs text-muted-foreground" }, "Zone", -1))
              ])
            ]),
            x("div", null, [
              x("div", os, [
                n(e($e), { for: "cat-weight" }, {
                  default: c(() => [...h[16] || (h[16] = [
                    E("Épaisseur", -1)
                  ])]),
                  _: 1
                }),
                x("span", ss, H(o.value.epaisseur) + " px", 1)
              ]),
              n(e(Bt), {
                id: "cat-weight",
                modelValue: o.value.epaisseur,
                "onUpdate:modelValue": h[3] || (h[3] = (C) => o.value.epaisseur = C),
                min: 1,
                max: 12,
                step: 1,
                "aria-label": "Épaisseur du trait",
                class: "mt-3"
              }, null, 8, ["modelValue"])
            ]),
            x("div", null, [
              h[17] || (h[17] = x("p", { class: "text-sm font-medium leading-none" }, "Trait", -1)),
              n(yt, {
                modelValue: o.value.trait,
                "onUpdate:modelValue": h[4] || (h[4] = (C) => o.value.trait = C),
                options: f,
                etiquette: "Trait des lignes et des contours",
                class: "mt-2"
              }, null, 8, ["modelValue"])
            ]),
            x("div", null, [
              x("div", is, [
                n(e($e), { for: "cat-opacity" }, {
                  default: c(() => [...h[18] || (h[18] = [
                    E("Opacité du trait", -1)
                  ])]),
                  _: 1
                }),
                x("span", us, H(w(o.value.opacite)), 1)
              ]),
              n(e(Bt), {
                id: "cat-opacity",
                modelValue: o.value.opacite,
                "onUpdate:modelValue": h[5] || (h[5] = (C) => o.value.opacite = C),
                min: 0.1,
                max: 1,
                step: 0.05,
                "aria-label": "Opacité du trait",
                class: "mt-3"
              }, null, 8, ["modelValue"])
            ]),
            n(oa, {
              id: "cat-fill",
              modelValue: o.value.remplir,
              "onUpdate:modelValue": h[6] || (h[6] = (C) => o.value.remplir = C),
              libelle: "Remplir les zones",
              aide: "Une couleur de fond à l'intérieur des zones du projet."
            }, null, 8, ["modelValue"]),
            o.value.remplir ? (d(), V("div", ds, [
              x("div", null, [
                n(e($e), { for: "cat-fill-color" }, {
                  default: c(() => [...h[19] || (h[19] = [
                    E("Couleur du fond", -1)
                  ])]),
                  _: 1
                }),
                x("div", cs, [
                  x("input", {
                    id: "cat-fill-color",
                    value: y.value,
                    type: "color",
                    class: "h-9 w-14 cursor-pointer rounded-md border border-input bg-transparent p-1 shadow-sm",
                    onInput: h[7] || (h[7] = (C) => o.value.fond = C.target.value)
                  }, null, 40, ps),
                  x("span", fs, H(y.value), 1)
                ])
              ]),
              x("div", null, [
                x("div", vs, [
                  n(e($e), { for: "cat-fill-opacity" }, {
                    default: c(() => [...h[20] || (h[20] = [
                      E("Opacité du fond", -1)
                    ])]),
                    _: 1
                  }),
                  x("span", ms, H(w(o.value.opaciteFond)), 1)
                ]),
                n(e(Bt), {
                  id: "cat-fill-opacity",
                  modelValue: o.value.opaciteFond,
                  "onUpdate:modelValue": h[8] || (h[8] = (C) => o.value.opaciteFond = C),
                  min: 0.05,
                  max: 1,
                  step: 0.05,
                  "aria-label": "Opacité du fond",
                  class: "mt-3"
                }, null, 8, ["modelValue"])
              ])
            ])) : X("", !0)
          ]),
          x("section", null, [
            h[22] || (h[22] = x("h3", { class: "text-sm font-medium leading-none" }, "Couches affichées avec la catégorie", -1)),
            x("p", {
              class: J(e(Ue))
            }, "Quand on ouvre la catégorie sur la carte, ces couches s'affichent avec ses projets.", 2),
            t.couches.length ? (d(), V("div", gs, [
              (d(!0), V(ae, null, pe(t.couches, (C) => (d(), V("button", {
                key: C.name,
                type: "button",
                "aria-pressed": o.value.couches.includes(C.name),
                "data-layer": C.name,
                class: J([
                  "adm-toggle-item inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  o.value.couches.includes(C.name) ? "active border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                ]),
                onClick: (W) => D(C.name)
              }, [
                x("i", {
                  class: J([e(St)({ icon_class: C.icon }, "fa-solid fa-layer-group"), "text-xs"]),
                  "aria-hidden": "true"
                }, null, 2),
                E(" " + H(C.name), 1)
              ], 10, ys))), 128))
            ])) : (d(), V("p", hs, "L'espace n'a encore aucune couche."))
          ])
        ])
      ]),
      _: 1
    }, 8, ["modelValue", "titre", "sous-titre"]));
  }
}, ws = ["aria-busy"], xs = {
  key: 0,
  class: "divide-y"
}, _s = ["data-category"], ks = ["onClick"], Ss = { class: "adm-cat-card__name block truncate text-sm font-medium" }, Cs = { class: "mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground" }, $s = { key: 0 }, Vs = {
  key: 1,
  class: "truncate"
}, qs = {
  viewBox: "0 0 56 12",
  class: "hidden h-3 w-14 shrink-0 sm:block",
  "aria-hidden": "true"
}, js = ["stroke", "stroke-width", "stroke-dasharray"], Ps = {
  class: "sr-only",
  "aria-live": "polite"
}, ht = 72, Is = {
  __name: "CategoriesProjets",
  setup(t, { expose: l }) {
    const { api: a, toast: r, confirm: u } = qe("contexte"), v = A([]), s = A([]), f = A({}), o = A(!0), m = A(null), p = dt({ ouvert: !1, categorie: null }), g = A(""), _ = A(null);
    async function y() {
      const [i, M] = await Promise.all([
        a.getCategories().catch(() => []),
        a.getLayers().catch(() => [])
      ]);
      v.value = i || [], s.value = M || [], o.value = !1;
      const O = await Promise.all(v.value.map((U) => a.listContributions({ category: U.category, page: 1, pageSize: 1 }).then((ee) => ee.count).catch(() => null)));
      f.value = Object.fromEntries(v.value.map((U, ee) => [U.category, O[ee]]));
    }
    me(y);
    function w() {
      p.categorie = null, p.ouvert = !0;
    }
    function $(i) {
      p.categorie = i, p.ouvert = !0;
    }
    l({ nouvelle: w });
    const D = (i) => i == null ? "" : i === 0 ? "Aucun projet" : `${i} projet${i > 1 ? "s" : ""}`, T = (i) => Array.isArray(i.layers_to_display) ? i.layers_to_display.join(", ") : "", q = z(() => v.value.length);
    function h(i, M) {
      if (M < 0 || M >= v.value.length || i === M) return !1;
      const O = [...v.value], [U] = O.splice(i, 1);
      return O.splice(M, 0, U), v.value = O, g.value = `${he(U)} : ${M + 1}e sur ${q.value}`, !0;
    }
    async function C() {
      const i = v.value.map((U, ee) => ({ c: U, ordre: (ee + 1) * 10 })).filter(({ c: U, ordre: ee }) => U.display_order !== ee);
      if (!i.length) return;
      const O = (await Promise.all(i.map(({ c: U, ordre: ee }) => a.updateCategory(U.category, { display_order: ee }).catch((oe) => ({ success: !1, error: oe.message }))))).find((U) => !(U != null && U.success));
      if (O) {
        r(`L'ordre n'a pas pu être enregistré : ${O.error || "la base l'a refusé"}. La liste reprend l'ordre en place : réessayez.`, "error"), await y();
        return;
      }
      i.forEach(({ c: U, ordre: ee }) => {
        U.display_order = ee;
      }), r("Ordre enregistré", "success");
    }
    let W = null, G = 0, Z = 0;
    function L() {
      const i = [...m.value.querySelectorAll("[data-category]")], M = i.findIndex((U) => {
        const ee = U.getBoundingClientRect();
        return G >= ee.top && G < ee.bottom;
      }), O = M !== -1 ? M : G < i[0].getBoundingClientRect().top ? 0 : i.length - 1;
      h(v.value.findIndex((U) => U.category === _.value), O);
    }
    function K() {
      const i = G < ht ? -(ht - G) / 6 : G > innerHeight - ht ? (G - innerHeight + ht) / 6 : 0;
      i && (scrollBy(0, i), L()), Z = requestAnimationFrame(K);
    }
    function F(i) {
      i.pointerId === W && (G = i.clientY, L());
    }
    function N() {
      cancelAnimationFrame(Z), removeEventListener("pointermove", F), removeEventListener("pointerup", P), removeEventListener("pointercancel", P);
    }
    function P(i) {
      i.pointerId === W && (N(), _.value = null, C());
    }
    function k(i, M) {
      _.value || (i.preventDefault(), _.value = M.category, W = i.pointerId, G = i.clientY, addEventListener("pointermove", F), addEventListener("pointerup", P), addEventListener("pointercancel", P), Z = requestAnimationFrame(K));
    }
    Ve(N);
    let j;
    function S(i, M) {
      const O = i.key === "ArrowUp" ? M - 1 : i.key === "ArrowDown" ? M + 1 : null;
      O != null && (i.preventDefault(), h(M, O) && (clearTimeout(j), j = setTimeout(C, 700)));
    }
    async function b(i) {
      const M = f.value[i.category];
      if (!await u({
        title: "Supprimer cette catégorie ?",
        message: M ? `« ${he(i)} » sera supprimée. Ses ${D(M).toLowerCase()} restent enregistrés, mais la carte ne les range plus dans aucune catégorie : déplacez-les d'abord vers une autre catégorie pour qu'ils restent visibles.` : `« ${he(i)} » sera supprimée. Aucun projet ne la porte.`,
        confirmLabel: "Supprimer",
        danger: !0
      })) return;
      const U = await a.deleteCategory(i.category).catch((ee) => ({ success: !1, error: ee.message }));
      if (!(U != null && U.success)) {
        r(`La catégorie n'a pas pu être supprimée : ${(U == null ? void 0 : U.error) || "la base l'a refusé"}`, "error");
        return;
      }
      r("Catégorie supprimée", "success"), await y();
    }
    return (i, M) => (d(), V("div", null, [
      M[3] || (M[3] = x("p", { class: "text-sm text-muted-foreground" }, " Leur ordre est celui de la carte publique. Glissez une catégorie par sa poignée pour le changer. ", -1)),
      x("div", {
        class: "mt-4 rounded-lg border",
        "aria-busy": o.value
      }, [
        o.value ? (d(), V("div", xs, [
          (d(), V(ae, null, pe(4, (O) => x("div", {
            key: O,
            class: "flex items-center gap-4 px-4 py-3"
          }, [
            n(e(we), { class: "size-9 rounded-md" }),
            n(e(we), { class: "h-4 w-1/3" })
          ])), 64))
        ])) : v.value.length ? (d(), V("ul", {
          key: 2,
          id: "cat-list",
          ref_key: "liste",
          ref: m,
          class: "divide-y"
        }, [
          (d(!0), V(ae, null, pe(v.value, (O, U) => (d(), V("li", {
            key: O.category,
            "data-category": O.category,
            class: J(["adm-cat-card group flex items-center gap-3 px-2 py-2.5 transition-colors sm:px-3", _.value === O.category ? "relative z-[1] bg-muted shadow-md" : "hover:bg-muted/50"])
          }, [
            n(e(te), {
              variant: "ghost",
              size: "icon-sm",
              class: J(["adm-cat-card__drag touch-none text-muted-foreground", _.value === O.category ? "cursor-grabbing" : "cursor-grab"]),
              "aria-label": `Déplacer ${e(he)(O)}, ${U + 1}e sur ${q.value}. Flèches haut et bas pour changer sa place.`,
              title: "Glisser pour changer l'ordre",
              onPointerdown: (ee) => k(ee, O),
              onKeydown: (ee) => S(ee, U)
            }, {
              default: c(() => [
                n(e(In))
              ]),
              _: 1
            }, 8, ["class", "aria-label", "onPointerdown", "onKeydown"]),
            x("span", {
              class: "adm-cat-card__icon flex size-9 shrink-0 items-center justify-center rounded-md text-sm text-white",
              style: Be({ background: e(Te)(O, "#6B7280") }),
              "aria-hidden": "true"
            }, [
              x("i", {
                class: J(e(St)(O))
              }, null, 2)
            ], 4),
            x("button", {
              type: "button",
              class: "min-w-0 flex-1 text-left outline-none focus-visible:underline",
              onClick: (ee) => $(O)
            }, [
              x("span", Ss, H(e(he)(O)), 1),
              x("span", Cs, [
                f.value[O.category] != null ? (d(), V("span", $s, H(D(f.value[O.category])), 1)) : X("", !0),
                T(O) ? (d(), V("span", Vs, "Couches : " + H(T(O)), 1)) : X("", !0)
              ])
            ], 8, ks),
            (d(), V("svg", qs, [
              x("line", {
                x1: "2",
                y1: "6",
                x2: "54",
                y2: "6",
                "stroke-linecap": "round",
                stroke: e(Te)(O, "#6B7280"),
                "stroke-width": Math.min(Number(e(et)(O).weight) || 3, 6),
                "stroke-dasharray": e(et)(O).dashArray || void 0
              }, null, 8, js)
            ])),
            n(e(Ia), null, {
              default: c(() => [
                n(e(Ma), { "as-child": "" }, {
                  default: c(() => [
                    n(e(te), {
                      variant: "ghost",
                      size: "icon-sm",
                      "aria-label": `Actions de la catégorie ${e(he)(O)}`
                    }, {
                      default: c(() => [
                        n(e(rl))
                      ]),
                      _: 1
                    }, 8, ["aria-label"])
                  ]),
                  _: 2
                }, 1024),
                n(e(Aa), {
                  align: "end",
                  class: "w-44"
                }, {
                  default: c(() => [
                    n(e(Xe), {
                      "data-action": "edit",
                      onSelect: (ee) => $(O)
                    }, {
                      default: c(() => [
                        n(e(ra)),
                        M[1] || (M[1] = E(" Modifier", -1))
                      ]),
                      _: 1
                    }, 8, ["onSelect"]),
                    n(e(Oa)),
                    n(e(Xe), {
                      variant: "destructive",
                      "data-action": "delete",
                      onSelect: (ee) => b(O)
                    }, {
                      default: c(() => [
                        n(e(Pt)),
                        M[2] || (M[2] = E(" Supprimer", -1))
                      ]),
                      _: 1
                    }, 8, ["onSelect"])
                  ]),
                  _: 2
                }, 1024)
              ]),
              _: 2
            }, 1024)
          ], 10, _s))), 128))
        ], 512)) : (d(), B(za, {
          key: 1,
          icone: e(ol),
          titre: "Aucune catégorie",
          texte: "Créez la première catégorie : elle donne aux projets leur icône et leur couleur sur la carte, et les range dans son panneau."
        }, null, 8, ["icone"]))
      ], 8, ws),
      x("p", Ps, H(g.value), 1),
      n(bs, {
        modelValue: p.ouvert,
        "onUpdate:modelValue": M[0] || (M[0] = (O) => p.ouvert = O),
        categorie: p.categorie,
        categories: v.value,
        couches: s.value,
        onEnregistre: y
      }, null, 8, ["modelValue", "categorie", "categories", "couches"])
    ]));
  }
}, ft = {
  __name: "Alert",
  props: {
    variant: { type: String, default: void 0 },
    class: { type: null, default: void 0 }
  },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("div", {
      role: "alert",
      class: J(e(se)(e(Ms)({ variant: t.variant }), l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, vt = {
  __name: "AlertDescription",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("div", {
      class: J(e(se)("col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, Ms = Ul(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(theme(spacing.4))_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive: "bg-card text-destructive [&>div]:text-destructive/90",
        // Hors shadcn : ce qui demande l'attention sans être une erreur
        warning: "border-warning/30 bg-warning/5 text-warning [&>div]:text-foreground"
      }
    },
    defaultVariants: { variant: "default" }
  }
), Ge = {
  __name: "Card",
  props: {
    as: { type: String, default: "div" },
    class: { type: null, default: void 0 }
  },
  setup(t) {
    const l = t;
    return (a, r) => (d(), B(Oe(t.as), {
      class: J(e(se)("rounded-xl border bg-card text-card-foreground shadow-sm", l.class))
    }, {
      default: c(() => [
        Q(a.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, Ye = {
  __name: "CardHeader",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("div", {
      class: J(e(se)("flex flex-col gap-y-1.5 p-6", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, Ze = {
  __name: "CardTitle",
  props: {
    as: { type: String, default: "h3" },
    class: { type: null, default: void 0 }
  },
  setup(t) {
    const l = t;
    return (a, r) => (d(), B(Oe(t.as), {
      class: J(e(se)("font-semibold leading-none tracking-tight", l.class))
    }, {
      default: c(() => [
        Q(a.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, Dt = {
  __name: "CardDescription",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("p", {
      class: J(e(se)("text-sm text-muted-foreground", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, Je = {
  __name: "CardContent",
  props: { class: { type: null, default: void 0 } },
  setup(t) {
    const l = t;
    return (a, r) => (d(), V("div", {
      class: J(e(se)("p-6 pt-0", l.class))
    }, [
      Q(a.$slots, "default")
    ], 2));
  }
}, cl = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "Textarea",
  props: /* @__PURE__ */ fe({ class: { type: null, default: void 0 } }, {
    modelValue: { type: String, default: void 0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t;
    return (r, u) => jt((d(), V("textarea", ue({
      "onUpdate:modelValue": u[0] || (u[0] = (v) => l.value = v)
    }, r.$attrs, {
      class: e(se)("flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", a.class)
    }), null, 16)), [
      [Ea, l.value]
    ]);
  }
});
function pl(t) {
  return !t || typeof t != "object" ? [] : t.type === "FeatureCollection" ? (t.features || []).filter((l) => l == null ? void 0 : l.geometry) : t.type === "Feature" ? t.geometry ? [t] : [] : t.type && t.coordinates ? [{ type: "Feature", geometry: t, properties: {} }] : t.type === "GeometryCollection" ? (t.geometries || []).map((l) => ({ type: "Feature", geometry: l, properties: {} })) : [];
}
const Ht = (t) => ({ type: "FeatureCollection", features: t });
function fl(t, l) {
  if (!t) return;
  const a = t.coordinates, r = (u) => {
    for (const v of u) l.push(v);
  };
  switch (t.type) {
    case "Point":
      l.push(a);
      break;
    case "MultiPoint":
    case "LineString":
      r(a);
      break;
    case "MultiLineString":
    case "Polygon":
      a.forEach(r);
      break;
    case "MultiPolygon":
      a.forEach((u) => u.forEach(r));
      break;
    case "GeometryCollection":
      (t.geometries || []).forEach((u) => fl(u, l));
      break;
  }
}
function wa(t) {
  const l = [];
  if (t.forEach((s) => fl(s.geometry, l)), !l.length) return null;
  let [a, r, u, v] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
  for (const [s, f] of l)
    s < a && (a = s), s > u && (u = s), f < r && (r = f), f > v && (v = f);
  return [[a, r], [u, v]];
}
const As = [
  { types: ["Point", "MultiPoint"], un: "point", plusieurs: "points" },
  { types: ["LineString", "MultiLineString"], un: "ligne", plusieurs: "lignes" },
  { types: ["Polygon", "MultiPolygon"], un: "zone", plusieurs: "zones" }
];
function Es(t) {
  const l = As.map((a) => [a, t.filter((r) => {
    var u;
    return a.types.includes((u = r.geometry) == null ? void 0 : u.type);
  }).length]).filter(([, a]) => a > 0).map(([a, r]) => `${r} ${r > 1 ? a.plusieurs : a.un}`);
  return l.length <= 1 ? l[0] || "" : `${l.slice(0, -1).join(", ")} et ${l.at(-1)}`;
}
const Ts = (t) => (t == null ? void 0 : t.message) || (typeof t == "string" ? t : "erreur inconnue");
async function Ee(t, l) {
  try {
    const a = await l();
    if (a != null && a.error) throw a.error;
    return a;
  } catch (a) {
    throw new Error(`${t} : ${Ts(a)}`);
  }
}
const Bs = (t) => {
  var l, a;
  return ((a = (l = window.SecurityUtils) == null ? void 0 : l.slugify) == null ? void 0 : a.call(l, t || "projet")) || "projet";
};
async function Ds({ api: t, store: l }, a, r, u) {
  const { nom: v, categorie: s } = a, f = { description: a.description.trim() || null, official_url: a.lien.trim() || null };
  let o = r.id;
  o ? (await Ee("Les informations du projet n'ont pas pu être enregistrées", () => t.updateContribution(o, { project_name: v, category: s, ...f })), r.nom && r.nom !== v && await Ee("Les documents n'ont pas suivi le nouveau nom du projet", () => t.renameConsultationDossiers(o, v)), u("ligne", o)) : (o = await Ee("Le projet n'a pas pu être créé", async () => {
    const p = await t.createContributionRow(v, s, null, f.description, f.official_url, []);
    if (!p) throw new Error("la base n'a pas rendu le projet créé");
    return p;
  }), u("ligne", o)), a.traceChange && (await Ee("Le tracé n'a pas pu être enregistré", async () => {
    const p = JSON.stringify(Ht(a.entites)), g = new File([p], `${Bs(v)}.geojson`, { type: "application/geo+json" }), _ = await t.uploadGeoJSON(g, s, v, o);
    return t.updateContribution(o, { geojson_url: _ });
  }), u("trace"));
  const { couverture: m } = a;
  if (m.fichier || m.retiree) {
    const p = await Ee("L'image n'a pas pu être enregistrée", async () => {
      const g = m.fichier ? await t.uploadCover(m.fichier, s, v, o) : null, _ = await t.updateContribution(o, { cover_url: g });
      if (_ != null && _.error) throw _.error;
      return g;
    });
    u("couverture", p);
  }
  if (a.articleChange) {
    const p = a.article.trim(), g = await Ee("L'article n'a pas pu être enregistré", async () => {
      const _ = p ? await t.uploadMarkdown(new Blob([p], { type: "text/markdown" }), s, v, o) : null, y = await t.updateContribution(o, { markdown_url: _ });
      if (y != null && y.error) throw y.error;
      return _;
    });
    u("article", g);
  }
  for (const p of a.documents.retires)
    await Ee(`Le document « ${p.title || "Document"} » n'a pas pu être retiré`, async () => {
      if (!await t.deleteConsultationDossier(p.id)) throw new Error("la base l'a refusé");
    }), u("retire", p.id);
  for (const p of a.documents.nouveaux) {
    const g = p.titre.trim() || p.fichier.name.replace(/\.pdf$/i, "");
    await Ee(`Le document « ${g} » n'a pas pu être ajouté`, async () => {
      const _ = await t.uploadConsultationPdf(p.fichier, s, v, o);
      return t.insertConsultationDossiers(v, s, [{ title: g, pdf_url: _ }], o);
    }), u("document", p.cle);
  }
  return l.isAdmin && a.publier !== r.approuve && (await Ee(
    a.publier ? "Le projet est enregistré mais n'a pas pu être publié" : "Le projet est enregistré mais n'a pas pu être retiré de la carte",
    () => t.approveContribution(o, a.publier)
  ), u("publication", a.publier)), o;
}
const zs = { class: "space-y-6" }, Ls = { class: "text-sm leading-relaxed text-muted-foreground" }, Rs = {
  key: 3,
  class: "flex items-center gap-3"
}, Os = {
  class: "flex-1 text-sm text-muted-foreground",
  "aria-live": "polite"
}, Fs = {
  key: 5,
  "aria-label": "Proposition de l'assistant",
  class: "rounded-lg border px-5 py-4"
}, Us = ["innerHTML"], Ns = {
  key: 1,
  class: "whitespace-pre-wrap text-pretty text-sm leading-relaxed"
}, Hs = { key: 6 }, Ks = { class: "flex items-center gap-1.5 text-sm font-medium" }, Ws = { class: "mt-2 space-y-1" }, Gs = ["href"], Ys = {
  __name: "AssistantRedaction",
  props: /* @__PURE__ */ fe({
    projet: { type: Object, required: !0 }
    // { nom, categorie, description, lien, article }
  }, {
    ouvert: { type: Boolean, default: !1 },
    ouvertModifiers: {},
    cible: { type: String, default: "description" },
    cibleModifiers: {}
  }),
  emits: /* @__PURE__ */ fe(["inserer"], ["update:ouvert", "update:cible"]),
  setup(t, { emit: l }) {
    const a = ge(t, "ouvert"), r = ge(t, "cible"), u = t, v = l, { store: s, toast: f, confirm: o } = qe("contexte"), m = A(!0), p = A("repos"), g = A(""), _ = A([]), y = A(""), w = A("");
    let $ = null;
    const D = [
      { valeur: "description", libelle: "Description" },
      { valeur: "article", libelle: "Article" }
    ], T = z(() => !!u.projet.nom.trim() && !!u.projet.categorie), q = z(() => dl(u.projet.lien) ? u.projet.lien.trim() : ""), h = z(() => p.value === "recherche" || p.value === "redaction"), C = z(() => {
      const k = ["le nom", "la catégorie"];
      return q.value && k.push("le lien officiel"), r.value === "article" && u.projet.description.trim() && k.push("la description"), `${k.slice(0, -1).join(", ")} et ${k.at(-1)}`;
    }), W = z(() => g.value && p.value === "fini" ? "Proposer une autre version" : r.value === "description" ? "Proposer une description" : "Rédiger l'article");
    le(r, () => {
      h.value || G();
    });
    function G() {
      g.value = "", w.value = "", _.value = [], y.value = "", p.value = "repos";
    }
    function Z(k) {
      return k.replace(/^[ \t]*(?!!)\[[^\]\n]+\]\(https?:\/\/[^)\n]+\)[ \t]*\n*/gm, "").replace(/\s*\(\[[^\]]*\]\(https?:\/\/[^)]+\)\)/g, "").replace(/\s*\[\d+\]/g, "").replace(/^\n+/, "").trim();
    }
    async function L() {
      if (r.value !== "article" || !g.value) {
        w.value = "";
        return;
      }
      try {
        await window.MarkdownUtils.loadDeps(), w.value = window.MarkdownUtils.renderMarkdown(g.value).html;
      } catch {
        w.value = "";
      }
    }
    async function K() {
      var S, b;
      if (h.value || !T.value) return;
      G(), p.value = m.value ? "recherche" : "redaction", $ = new AbortController();
      let k = "", j = "";
      try {
        const i = { "Content-Type": "application/json" }, M = (S = s.session) == null ? void 0 : S.access_token;
        M && (i.Authorization = `Bearer ${M}`);
        const O = await fetch("/api/ai-generate", {
          method: "POST",
          headers: i,
          signal: $.signal,
          body: JSON.stringify({
            project_name: u.projet.nom.trim(),
            category: u.projet.categorie,
            description: u.projet.description.trim(),
            official_url: q.value,
            city: s.city,
            target: r.value,
            web_search: m.value
          })
        });
        if (!O.ok) {
          const be = await O.json().catch(() => ({}));
          throw new Error(be.error || `le service a répondu ${O.status}`);
        }
        const U = O.body.getReader(), ee = new TextDecoder();
        let oe = "";
        for (; ; ) {
          const { done: be, value: _e } = await U.read();
          if (be) break;
          oe += ee.decode(_e, { stream: !0 });
          const ye = oe.split(`
`);
          oe = ye.pop() || "";
          for (const Ke of ye) {
            const ve = Ke.trim();
            if (!ve.startsWith("data: ") || ve === "data: [DONE]") continue;
            let ie;
            try {
              ie = JSON.parse(ve.slice(6));
            } catch {
              continue;
            }
            ie.status === "searching" && (p.value = "recherche"), ie.content && (p.value = "redaction", k += ie.content, g.value = Z(k)), (b = ie.sources) != null && b.length && (_.value = ie.sources), ie.error && (j = ie.error);
          }
        }
        if (j && !k) throw new Error(j);
        p.value = "fini";
      } catch (i) {
        i.name === "AbortError" ? p.value = g.value ? "fini" : "repos" : (y.value = i.message || "erreur inconnue", p.value = "erreur");
      } finally {
        $ = null, L();
      }
    }
    function F() {
      $ == null || $.abort();
    }
    Ve(F);
    async function N() {
      try {
        await navigator.clipboard.writeText(g.value), f("Texte copié", "success");
      } catch {
        f("Le texte n'a pas pu être copié.", "error");
      }
    }
    async function P() {
      (r.value === "description" ? u.projet.description : u.projet.article).trim() && !await o({
        title: r.value === "description" ? "Remplacer la description ?" : "Remplacer l'article ?",
        message: r.value === "description" ? "La description actuelle du formulaire sera remplacée par celle de l'assistant." : "L'article actuel du formulaire sera remplacé par celui de l'assistant.",
        confirmLabel: "Remplacer"
      }) || (v("inserer", r.value, g.value), a.value = !1);
    }
    return (k, j) => (d(), B(na, {
      modelValue: a.value,
      "onUpdate:modelValue": j[2] || (j[2] = (S) => a.value = S),
      titre: "Assistant de rédaction",
      "sous-titre": "Il propose, vous relisez avant d'insérer."
    }, Pa({
      default: c(() => [
        x("div", zs, [
          n(yt, {
            modelValue: r.value,
            "onUpdate:modelValue": j[0] || (j[0] = (S) => r.value = S),
            options: D,
            etiquette: "Texte à rédiger"
          }, null, 8, ["modelValue"]),
          T.value ? (d(), V(ae, { key: 1 }, [
            x("p", Ls, [
              E(" L'assistant s'appuie sur " + H(C.value) + " du projet. ", 1),
              t.projet.lien.trim() && !q.value ? (d(), V(ae, { key: 0 }, [
                E(" Le lien officiel saisi n'est pas une adresse complète (https://…) : il n'est pas transmis.")
              ], 64)) : q.value ? X("", !0) : (d(), V(ae, { key: 1 }, [
                E(" Ajoutez le lien officiel du projet pour un texte plus précis.")
              ], 64))
            ]),
            n(oa, {
              id: "cp-web",
              modelValue: m.value,
              "onUpdate:modelValue": j[1] || (j[1] = (S) => m.value = S),
              libelle: "Chercher sur le web",
              aide: "Il lit des pages publiques sur le projet avant d'écrire : plus lent, plus précis."
            }, null, 8, ["modelValue"])
          ], 64)) : (d(), B(e(ft), {
            key: 0,
            variant: "warning"
          }, {
            default: c(() => [
              n(e(ct)),
              n(e(vt), null, {
                default: c(() => [...j[3] || (j[3] = [
                  x("p", null, "Donnez d'abord un nom et une catégorie au projet : l'assistant s'appuie dessus.", -1)
                ])]),
                _: 1
              })
            ]),
            _: 1
          })),
          h.value ? (d(), V("div", Rs, [
            j[5] || (j[5] = x("span", {
              class: "size-2 animate-pulse rounded-full bg-foreground",
              "aria-hidden": "true"
            }, null, -1)),
            x("p", Os, H(p.value === "recherche" ? "Recherche sur le web…" : "Rédaction en cours…"), 1),
            n(e(te), {
              variant: "outline",
              size: "sm",
              onClick: F
            }, {
              default: c(() => [
                n(e(Ln)),
                j[4] || (j[4] = E(" Arrêter", -1))
              ]),
              _: 1
            })
          ])) : (d(), B(e(te), {
            key: 2,
            variant: g.value ? "outline" : "default",
            class: "cp-generate w-full",
            disabled: !T.value,
            onClick: K
          }, {
            default: c(() => [
              n(e(_t)),
              E(" " + H(W.value), 1)
            ]),
            _: 1
          }, 8, ["variant", "disabled"])),
          p.value === "erreur" ? (d(), B(e(ft), {
            key: 4,
            variant: "destructive"
          }, {
            default: c(() => [
              n(e(ct)),
              n(e(vt), null, {
                default: c(() => [
                  x("p", null, "La rédaction n'a pas abouti : " + H(y.value), 1)
                ]),
                _: 1
              })
            ]),
            _: 1
          })) : X("", !0),
          g.value ? (d(), V("section", Fs, [
            w.value ? (d(), V("div", {
              key: 0,
              class: "article-projet",
              innerHTML: w.value
            }, null, 8, Us)) : (d(), V("p", Ns, H(g.value), 1))
          ])) : X("", !0),
          _.value.length && !h.value ? (d(), V("div", Hs, [
            x("h3", Ks, [
              n(e(Pn), {
                class: "size-4",
                "aria-hidden": "true"
              }),
              j[6] || (j[6] = E(" Pages consultées", -1))
            ]),
            x("ul", Ws, [
              (d(!0), V(ae, null, pe(_.value, (S) => (d(), V("li", {
                key: S.url
              }, [
                x("a", {
                  href: e(pt)(S.url),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  class: "block truncate text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                }, H(S.title || S.url), 9, Gs)
              ]))), 128))
            ])
          ])) : X("", !0)
        ])
      ]),
      _: 2
    }, [
      g.value && !h.value ? {
        name: "pied",
        fn: c(() => [
          n(e(te), {
            variant: "ghost",
            size: "sm",
            class: "-ml-2 mr-auto",
            onClick: N
          }, {
            default: c(() => [
              n(e(qn)),
              j[7] || (j[7] = E(" Copier", -1))
            ]),
            _: 1
          }),
          n(e(te), {
            size: "sm",
            class: "cp-insert",
            onClick: P
          }, {
            default: c(() => [
              E(H(r.value === "description" ? "Insérer la description" : "Insérer l'article"), 1)
            ]),
            _: 1
          })
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["modelValue"]));
  }
}, Zs = { class: "text-sm font-medium" }, Js = {
  key: 0,
  class: "max-w-md text-pretty text-[0.8rem] text-muted-foreground"
}, vl = {
  __name: "ZoneDepot",
  props: {
    icone: { type: [Object, Function], required: !0 },
    titre: { type: String, required: !0 },
    texte: { type: String, default: "" }
  },
  emits: ["choisir", "deposer"],
  setup(t, { emit: l }) {
    const a = l, r = A(!1);
    function u(v) {
      var f, o;
      r.value = !1;
      const s = (o = (f = v.dataTransfer) == null ? void 0 : f.files) == null ? void 0 : o[0];
      s && a("deposer", s);
    }
    return (v, s) => (d(), V("button", {
      type: "button",
      class: J([
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        r.value ? "border-foreground/50 bg-muted" : "border-input hover:bg-muted/50"
      ]),
      onClick: s[0] || (s[0] = (f) => a("choisir")),
      onDragover: s[1] || (s[1] = xe((f) => r.value = !0, ["prevent"])),
      onDragleave: s[2] || (s[2] = (f) => r.value = !1),
      onDrop: xe(u, ["prevent"])
    }, [
      (d(), B(Oe(t.icone), {
        class: "mb-1 size-5 text-muted-foreground",
        "aria-hidden": "true"
      })),
      x("span", Zs, H(t.titre), 1),
      t.texte ? (d(), V("span", Js, H(t.texte), 1)) : X("", !0)
    ], 34));
  }
}, Xs = {
  id: "cw-loc-file",
  class: "mt-4"
}, Qs = {
  key: 0,
  id: "cw-geojson-result",
  class: "flex items-center gap-3 rounded-lg border bg-muted/40 px-4 py-3"
}, ei = { class: "min-w-0 flex-1" }, ti = {
  id: "cw-geojson-name",
  class: "truncate text-sm font-medium"
}, ai = {
  id: "cw-geojson-meta",
  class: "text-[0.8rem] text-muted-foreground"
}, li = {
  id: "cw-loc-draw",
  class: "mt-4"
}, ri = {
  key: 0,
  class: "pointer-events-none absolute left-1/2 top-4 z-[1] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-md border bg-background/95 px-3 py-1.5 text-sm font-medium shadow-sm"
}, ni = {
  key: 0,
  id: "cw-draw-toolbar",
  class: "mt-3 flex min-h-[44px] flex-wrap items-center gap-2"
}, oi = {
  class: "flex gap-1.5",
  role: "group",
  "aria-label": "Outils de dessin"
}, si = {
  key: 0,
  class: "ml-auto flex items-center gap-1"
}, ii = { class: "mr-1 text-sm text-muted-foreground" }, ui = {
  class: "flex-1 text-sm text-muted-foreground",
  "aria-live": "polite"
}, di = { class: "font-semibold text-foreground" }, ci = {
  __name: "CarteTrace",
  props: /* @__PURE__ */ fe({
    centre: { type: Array, required: !0 },
    zoom: { type: Number, default: 13 },
    couleur: { type: String, default: "#0B0B0C" },
    invalide: { type: Boolean, default: !1 }
  }, {
    modelValue: { type: Array, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t, { toast: r } = qe("contexte"), u = {
      marker: { libelle: "Point", icone: Tn, consigne: "Cliquez sur la carte pour poser le point." },
      line: { libelle: "Ligne", icone: Dn, minimum: 2 },
      polygon: { libelle: "Zone", icone: zn, minimum: 3 }
    }, v = A("draw"), s = A(null), f = A([]), o = A(null), m = A(null), p = A(null);
    let g = null;
    const _ = [
      { valeur: "draw", libelle: "Dessiner sur la carte", attrs: { "data-mode": "draw", class: "cw-loc-toggle__btn" } },
      { valeur: "file", libelle: "Importer un fichier", attrs: { "data-mode": "file", class: "cw-loc-toggle__btn" } }
    ], y = z(() => Es(l.value)), w = z(() => s.value && s.value !== "marker" && f.value.length >= u[s.value].minimum), $ = z(() => {
      if (!s.value) return "";
      if (s.value === "marker") return u.marker.consigne;
      const j = u[s.value].minimum;
      return f.value.length ? f.value.length < j ? `${f.value.length} point${f.value.length > 1 ? "s" : ""} posé${f.value.length > 1 ? "s" : ""}, il en faut au moins ${j}.` : `${f.value.length} points posés. Double-cliquez sur le dernier, ou cliquez sur Terminer.` : "Cliquez sur la carte pour poser le premier point.";
    }), D = {
      "CooperativeGesturesHandler.WindowsHelpText": "Ctrl et la molette pour zoomer",
      "CooperativeGesturesHandler.MacHelpText": "⌘ et la molette pour zoomer",
      "CooperativeGesturesHandler.MobileHelpText": "Deux doigts pour déplacer la carte",
      "NavigationControl.ZoomIn": "Zoomer",
      "NavigationControl.ZoomOut": "Dézoomer",
      "AttributionControl.ToggleAttribution": "Sources de la carte"
    }, T = { type: "FeatureCollection", features: [] };
    function q() {
      if (!(g != null && g.getSource("trace"))) return;
      g.getSource("trace").setData(Ht(l.value));
      const j = f.value, S = j.map((b) => ({ type: "Feature", geometry: { type: "Point", coordinates: b }, properties: {} }));
      j.length >= 2 && S.push({ type: "Feature", geometry: { type: "LineString", coordinates: s.value === "polygon" && j.length >= 3 ? [...j, j[0]] : j }, properties: {} }), g.getSource("encours").setData(Ht(S));
    }
    function h(j = l.value, S = !0) {
      const b = wa(j);
      b && g && g.fitBounds(b, { padding: 56, maxZoom: 17, duration: S ? 600 : 0 });
    }
    function C() {
      g != null && g.getLayer("trace-ligne") && (g.setPaintProperty("trace-surface", "fill-color", a.couleur), g.setPaintProperty("trace-ligne", "line-color", a.couleur), g.setPaintProperty("trace-point", "circle-color", a.couleur), g.setPaintProperty("encours-ligne", "line-color", a.couleur), g.setPaintProperty("encours-point", "circle-stroke-color", a.couleur));
    }
    me(() => {
      if (!window.maplibregl) {
        r("La carte n'a pas pu se charger : rechargez la page, ou importez un fichier.", "error"), v.value = "file";
        return;
      }
      g = new window.maplibregl.Map({
        container: m.value,
        style: {
          version: 8,
          sources: { osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, maxzoom: 19, attribution: "© les contributeurs d'OpenStreetMap" } },
          layers: [{ id: "osm", type: "raster", source: "osm" }]
        },
        center: a.centre,
        zoom: a.zoom,
        attributionControl: !1,
        cooperativeGestures: !0,
        doubleClickZoom: !1,
        locale: D
      }), g.addControl(new window.maplibregl.NavigationControl({ showCompass: !1 }), "bottom-right"), g.addControl(new window.maplibregl.AttributionControl({ compact: !0 }), "bottom-left"), g.on("load", () => {
        g.addSource("trace", { type: "geojson", data: T }), g.addSource("encours", { type: "geojson", data: T }), g.addLayer({ id: "trace-surface", type: "fill", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["Polygon", "MultiPolygon"]]], paint: { "fill-color": a.couleur, "fill-opacity": 0.18 } }), g.addLayer({ id: "trace-ligne", type: "line", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["LineString", "MultiLineString", "Polygon", "MultiPolygon"]]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": a.couleur, "line-width": 3.5 } }), g.addLayer({ id: "trace-point", type: "circle", source: "trace", filter: ["in", ["geometry-type"], ["literal", ["Point", "MultiPoint"]]], paint: { "circle-radius": 7, "circle-color": a.couleur, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2.5 } }), g.addLayer({ id: "encours-ligne", type: "line", source: "encours", filter: ["==", ["geometry-type"], "LineString"], paint: { "line-color": a.couleur, "line-width": 2.5, "line-dasharray": [2, 1.5] } }), g.addLayer({ id: "encours-point", type: "circle", source: "encours", filter: ["==", ["geometry-type"], "Point"], paint: { "circle-radius": 5, "circle-color": "#ffffff", "circle-stroke-color": a.couleur, "circle-stroke-width": 2.5 } }), q(), h(l.value, !1);
      }), g.on("click", (j) => {
        if (!s.value) return;
        const S = [j.lngLat.lng, j.lngLat.lat];
        if (s.value === "marker") {
          l.value = [...l.value, { type: "Feature", geometry: { type: "Point", coordinates: S }, properties: {} }], s.value = null;
          return;
        }
        f.value = [...f.value, S];
      }), g.on("dblclick", () => {
        s.value !== "line" && s.value !== "polygon" || (f.value = f.value.slice(0, -1), w.value && G());
      });
    }), Ve(() => {
      g == null || g.remove(), g = null;
    }), le([l, f], q), le(() => a.couleur, C), le(s, (j) => {
      g && (g.getCanvas().style.cursor = j ? "crosshair" : "");
    });
    function W(j) {
      f.value.length && G(), s.value = j;
    }
    function G() {
      const j = f.value;
      s.value === "line" && j.length >= 2 ? l.value = [...l.value, { type: "Feature", geometry: { type: "LineString", coordinates: j }, properties: {} }] : s.value === "polygon" && j.length >= 3 && (l.value = [...l.value, { type: "Feature", geometry: { type: "Polygon", coordinates: [[...j, j[0]]] }, properties: {} }]), f.value = [], s.value = null;
    }
    function Z() {
      f.value = [], s.value = null;
    }
    function L() {
      f.value = f.value.slice(0, -1);
    }
    function K() {
      l.value = l.value.slice(0, -1);
    }
    function F() {
      l.value = [], o.value = null, Z();
    }
    function N(j) {
      s.value && (j.key === "Escape" && (j.stopPropagation(), Z()), j.key === "Enter" && w.value && (j.preventDefault(), G()));
    }
    function P(j) {
      if (!j) return;
      if (!/\.(geo)?json$/i.test(j.name)) {
        r("Le fichier doit être un GeoJSON (.geojson ou .json).", "error");
        return;
      }
      const S = new FileReader();
      S.onload = () => {
        let b = [];
        try {
          b = pl(JSON.parse(S.result));
        } catch {
          r("Ce fichier n'est pas un GeoJSON lisible.", "error");
          return;
        }
        if (!b.length) {
          r("Ce fichier ne contient aucun tracé.", "error");
          return;
        }
        const i = wa(b);
        if (!i || i.flat().some((M, O) => Math.abs(M) > (O % 2 ? 90 : 180))) {
          r("Les coordonnées de ce fichier ne sont pas en degrés. Exportez-le en GeoJSON WGS 84 (EPSG:4326) depuis votre logiciel de cartographie.", "error");
          return;
        }
        Z(), l.value = b, o.value = { nom: j.name }, h(b);
      }, S.readAsText(j);
    }
    function k() {
      o.value = null, l.value = [];
    }
    return (j, S) => (d(), V("div", { onKeydown: N }, [
      n(yt, {
        modelValue: v.value,
        "onUpdate:modelValue": S[0] || (S[0] = (b) => v.value = b),
        options: _,
        etiquette: "Façon de donner l'emplacement",
        class: "cw-loc-toggle"
      }, null, 8, ["modelValue"]),
      jt(x("div", Xs, [
        o.value ? (d(), V("div", Qs, [
          n(e(va), {
            class: "size-5 shrink-0 text-muted-foreground",
            "aria-hidden": "true"
          }),
          x("div", ei, [
            x("p", ti, H(o.value.nom), 1),
            x("p", ai, H(y.value) + ", visible sur la carte ci-dessous", 1)
          ]),
          n(e(te), {
            id: "cw-geojson-remove",
            variant: "ghost",
            size: "icon-sm",
            "aria-label": "Retirer le fichier et son tracé",
            title: "Retirer le fichier",
            onClick: k
          }, {
            default: c(() => [
              n(e(Ot))
            ]),
            _: 1
          })
        ])) : (d(), B(vl, {
          key: 1,
          id: "cw-geojson-drop",
          icone: e(va),
          titre: "Déposez un fichier GeoJSON, ou cliquez pour le choisir",
          texte: "Fichier .geojson ou .json, coordonnées en degrés (WGS 84). Il remplace le tracé actuel.",
          onChoisir: S[1] || (S[1] = (b) => {
            var i;
            return (i = p.value) == null ? void 0 : i.click();
          }),
          onDeposer: P
        }, null, 8, ["icone"])),
        x("input", {
          id: "cw-geojson-file",
          ref_key: "entreeFichier",
          ref: p,
          type: "file",
          accept: ".geojson,.json,application/geo+json,application/json",
          class: "hidden",
          onChange: S[2] || (S[2] = (b) => {
            var i;
            P((i = b.target.files) == null ? void 0 : i[0]), b.target.value = "";
          })
        }, null, 544)
      ], 512), [
        [Nl, v.value === "file"]
      ]),
      x("div", li, [
        x("div", {
          class: J(["relative h-[360px] overflow-hidden rounded-lg border sm:h-[420px]", t.invalide ? "border-destructive" : ""])
        }, [
          x("div", {
            id: "cw-map",
            ref_key: "conteneur",
            ref: m,
            class: "absolute inset-0 bg-muted"
          }, null, 512),
          v.value === "draw" && !s.value && !l.value.length ? (d(), V("p", ri, [
            n(e(Bn), {
              class: "size-4",
              "aria-hidden": "true"
            }),
            S[3] || (S[3] = E(" Choisissez Point, Ligne ou Zone sous la carte ", -1))
          ])) : X("", !0)
        ], 2),
        v.value === "draw" ? (d(), V("div", ni, [
          s.value ? (d(), V(ae, { key: 1 }, [
            n(e(te), {
              id: "cw-draw-cancel-tool",
              variant: "ghost",
              size: "icon-sm",
              "aria-label": "Abandonner ce dessin",
              title: "Abandonner (Échap)",
              onClick: Z
            }, {
              default: c(() => [
                n(e(tl))
              ]),
              _: 1
            }),
            x("p", ui, [
              x("strong", di, H(u[s.value].libelle) + ".", 1),
              E(" " + H($.value), 1)
            ]),
            f.value.length ? (d(), B(e(te), {
              key: 0,
              id: "cw-draw-undo-pt",
              variant: "ghost",
              size: "sm",
              onClick: L
            }, {
              default: c(() => [
                n(e(ma)),
                S[4] || (S[4] = E(" Retirer le dernier point ", -1))
              ]),
              _: 1
            })) : X("", !0),
            w.value ? (d(), B(e(te), {
              key: 1,
              id: "cw-draw-finish-btn",
              size: "sm",
              onClick: G
            }, {
              default: c(() => [
                n(e(Pe)),
                S[5] || (S[5] = E(" Terminer ", -1))
              ]),
              _: 1
            })) : X("", !0)
          ], 64)) : (d(), V(ae, { key: 0 }, [
            x("div", oi, [
              (d(), V(ae, null, pe(u, (b, i) => n(e(te), {
                key: i,
                variant: "outline",
                size: "sm",
                class: "cw-dtb__tool",
                "data-tool": i,
                onClick: (M) => W(i)
              }, {
                default: c(() => [
                  (d(), B(Oe(b.icone), { "aria-hidden": "true" })),
                  E(" " + H(b.libelle), 1)
                ]),
                _: 2
              }, 1032, ["data-tool", "onClick"])), 64))
            ]),
            l.value.length ? (d(), V("div", si, [
              x("p", ii, H(y.value), 1),
              n(e(te), {
                id: "cw-draw-undo-feat",
                variant: "ghost",
                size: "icon-sm",
                "aria-label": "Retirer le dernier élément dessiné",
                title: "Retirer le dernier élément",
                onClick: K
              }, {
                default: c(() => [
                  n(e(ma))
                ]),
                _: 1
              }),
              n(e(te), {
                id: "cw-draw-clear-all",
                variant: "ghost",
                size: "icon-sm",
                class: "hover:bg-destructive/10 hover:text-destructive",
                "aria-label": "Effacer tout le tracé",
                title: "Tout effacer",
                onClick: F
              }, {
                default: c(() => [
                  n(e(Pt))
                ]),
                _: 1
              })
            ])) : X("", !0)
          ], 64))
        ])) : X("", !0)
      ])
    ], 32));
  }
};
function Kt(t) {
  return t < 1024 * 1024 ? `${Math.max(1, Math.round(t / 1024))} Ko` : `${(t / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
const pi = {
  key: 0,
  id: "cw-docs-list",
  class: "space-y-2"
}, fi = { class: "min-w-0 flex-1" }, vi = ["href"], mi = {
  key: 0,
  class: "text-xs text-muted-foreground"
}, gi = { class: "min-w-0 flex-1" }, yi = { class: "mt-1 truncate text-xs text-muted-foreground" }, hi = {
  key: 1,
  class: "cw-docs-empty text-sm text-muted-foreground"
}, bi = {
  __name: "DocumentsProjet",
  props: /* @__PURE__ */ fe({ existants: { type: Array, default: () => [] } }, {
    modelValue: { type: Object, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), { toast: a } = qe("contexte"), r = A(null), u = A(!1);
    let v = 0;
    const s = (_) => l.value.retires.some((y) => y.id === _.id);
    function f(_) {
      const y = [..._ || []].filter(($) => $.type === "application/pdf" || /\.pdf$/i.test($.name)), w = ((_ == null ? void 0 : _.length) || 0) - y.length;
      w && a(w > 1 ? `${w} fichiers ne sont pas des PDF : ils n'ont pas été ajoutés.` : "Ce fichier n'est pas un PDF : il n'a pas été ajouté.", "error"), y.length && (l.value = {
        ...l.value,
        nouveaux: [...l.value.nouveaux, ...y.map(($) => ({ cle: ++v, fichier: $, titre: $.name.replace(/\.pdf$/i, "") }))]
      });
    }
    function o(_, y) {
      l.value = { ...l.value, nouveaux: l.value.nouveaux.map((w) => w.cle === _ ? { ...w, titre: y } : w) };
    }
    function m(_) {
      l.value = { ...l.value, nouveaux: l.value.nouveaux.filter((y) => y.cle !== _) };
    }
    function p(_) {
      const y = s(_) ? l.value.retires.filter((w) => w.id !== _.id) : [...l.value.retires, { id: _.id, title: _.title }];
      l.value = { ...l.value, retires: y };
    }
    function g(_) {
      var y;
      u.value = !1, f((y = _.dataTransfer) == null ? void 0 : y.files);
    }
    return (_, y) => (d(), V("div", {
      class: J(["rounded-lg transition-colors", u.value ? "bg-muted ring-2 ring-inset ring-ring/40" : ""]),
      onDragover: y[2] || (y[2] = xe((w) => u.value = !0, ["prevent"])),
      onDragleave: y[3] || (y[3] = xe((w) => u.value = !1, ["self"])),
      onDrop: xe(g, ["prevent"])
    }, [
      t.existants.length || l.value.nouveaux.length ? (d(), V("ul", pi, [
        (d(!0), V(ae, null, pe(t.existants, (w) => (d(), V("li", {
          key: `e${w.id}`,
          class: "flex items-center gap-3 rounded-md border px-3 py-2"
        }, [
          n(e(Ut), {
            class: "size-4 shrink-0 text-muted-foreground",
            "aria-hidden": "true"
          }),
          x("div", fi, [
            x("a", {
              href: e(pt)(w.pdf_url),
              target: "_blank",
              rel: "noopener",
              class: J(["block truncate text-sm font-medium underline-offset-4 hover:underline", s(w) ? "text-muted-foreground line-through" : ""])
            }, H(w.title || "Document"), 11, vi),
            s(w) ? (d(), V("p", mi, "Sera retiré à l'enregistrement")) : X("", !0)
          ]),
          s(w) ? (d(), B(e(te), {
            key: 0,
            variant: "ghost",
            size: "sm",
            onClick: ($) => p(w)
          }, {
            default: c(() => [
              n(e(nl)),
              y[4] || (y[4] = E(" Garder", -1))
            ]),
            _: 1
          }, 8, ["onClick"])) : (d(), B(e(te), {
            key: 1,
            variant: "ghost",
            size: "icon-sm",
            class: "hover:bg-destructive/10 hover:text-destructive",
            "aria-label": `Retirer le document ${w.title || ""}`,
            title: "Retirer le document",
            onClick: ($) => p(w)
          }, {
            default: c(() => [
              n(e(Ot))
            ]),
            _: 1
          }, 8, ["aria-label", "onClick"]))
        ]))), 128)),
        (d(!0), V(ae, null, pe(l.value.nouveaux, (w) => (d(), V("li", {
          key: `n${w.cle}`,
          class: "cw-doc-item flex items-center gap-3 rounded-md border border-dashed px-3 py-2"
        }, [
          n(e(Ut), {
            class: "size-4 shrink-0 text-muted-foreground",
            "aria-hidden": "true"
          }),
          x("div", gi, [
            n(e(kt), {
              "model-value": w.titre,
              type: "text",
              maxlength: "200",
              "aria-label": `Titre affiché du document ${w.fichier.name}`,
              class: "cw-doc-title h-8",
              placeholder: "Titre affiché sur la fiche",
              "onUpdate:modelValue": ($) => o(w.cle, $)
            }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"]),
            x("p", yi, H(w.fichier.name) + ", " + H(e(Kt)(w.fichier.size)) + ". Envoyé à l'enregistrement.", 1)
          ]),
          n(e(te), {
            variant: "ghost",
            size: "icon-sm",
            "data-remove-doc": w.cle,
            "aria-label": `Ne pas ajouter ${w.fichier.name}`,
            title: "Ne pas ajouter ce document",
            onClick: ($) => m(w.cle)
          }, {
            default: c(() => [
              n(e(Ot))
            ]),
            _: 1
          }, 8, ["data-remove-doc", "aria-label", "onClick"])
        ]))), 128))
      ])) : (d(), V("p", hi, " Aucun document. Les PDF ajoutés ici sont proposés au téléchargement sur la fiche publique. ")),
      n(e(te), {
        id: "cw-add-doc",
        variant: "outline",
        size: "sm",
        class: "mt-3",
        onClick: y[0] || (y[0] = (w) => {
          var $;
          return ($ = r.value) == null ? void 0 : $.click();
        })
      }, {
        default: c(() => [
          n(e(Nt)),
          y[5] || (y[5] = E(" Ajouter des PDF ", -1))
        ]),
        _: 1
      }),
      x("input", {
        id: "cw-doc-file",
        ref_key: "entree",
        ref: r,
        type: "file",
        accept: "application/pdf,.pdf",
        multiple: "",
        class: "hidden",
        onChange: y[1] || (y[1] = (w) => {
          f(w.target.files), w.target.value = "";
        })
      }, null, 544)
    ], 34));
  }
}, wi = {
  id: "cw-md-body",
  "data-op-noreplay": "",
  class: "editeur-article"
}, xi = {
  __name: "EditeurArticle",
  props: /* @__PURE__ */ fe({
    categorie: { type: String, default: "" },
    nom: { type: String, default: "" }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t, { api: r, toast: u } = qe("contexte"), v = Ra(), s = A(null), f = A(!1);
    let o = null, m = l.value;
    const p = [
      ["heading", "bold", "italic", "strike"],
      ["hr", "quote"],
      ["ul", "ol"],
      ["table", "image", "link"],
      ["code", "codeblock"]
    ];
    async function g(_, y) {
      try {
        const w = await r.uploadArticleImage(_, a.categorie || "general", a.nom || "article");
        y(w, _.name || "image");
      } catch (w) {
        console.warn("[admin/vue/contributions] image de l'article", w), u(`L'image n'a pas pu être ajoutée à l'article : ${(w == null ? void 0 : w.message) || "erreur inconnue"}`, "error");
      }
    }
    return me(() => {
      var y;
      const _ = (y = window.toastui) == null ? void 0 : y.Editor;
      if (!_) {
        f.value = !0;
        return;
      }
      o = new _({
        el: s.value,
        height: "420px",
        theme: v.value === "dark" ? "dark" : "light",
        initialEditType: "wysiwyg",
        initialValue: l.value,
        previewStyle: "vertical",
        language: "fr-FR",
        usageStatistics: !1,
        placeholder: "Contexte, calendrier, chiffres clés, images : ce que la fiche publique raconte du projet.",
        toolbarItems: p,
        hooks: { addImageBlobHook: g },
        events: { change: () => {
          m = o.getMarkdown(), l.value = m;
        } }
      });
    }), le(l, (_) => {
      o && _ !== m && (m = _, o.setMarkdown(_));
    }), le(v, (_) => {
      var y, w;
      return (w = (y = s.value) == null ? void 0 : y.querySelector(".toastui-editor-defaultUI")) == null ? void 0 : w.classList.toggle("toastui-editor-dark", _ === "dark");
    }), Ve(() => {
      o == null || o.destroy(), o = null;
    }), (_, y) => (d(), V("div", wi, [
      f.value ? (d(), B(e(cl), {
        key: 0,
        id: "cw-markdown",
        modelValue: l.value,
        "onUpdate:modelValue": y[0] || (y[0] = (w) => l.value = w),
        rows: "14",
        "aria-label": "Article du projet, en Markdown",
        class: "min-h-[300px] font-mono leading-relaxed",
        placeholder: "Rédigez l'article en Markdown : # pour un titre, **gras**, - pour une liste."
      }, null, 8, ["modelValue"])) : (d(), V("div", {
        key: 1,
        id: "cw-editor",
        ref_key: "hote",
        ref: s
      }, null, 512))
    ]));
  }
}, _i = { id: "cw-cover" }, ki = {
  key: 0,
  class: "overflow-hidden rounded-lg border"
}, Si = ["src"], Ci = { class: "flex flex-wrap items-center gap-2 border-t px-4 py-2.5" }, $i = { class: "min-w-0 basis-full text-[0.8rem] text-muted-foreground sm:flex-1 sm:basis-auto sm:truncate" }, Vi = {
  key: 0,
  class: "mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted-foreground"
}, qi = ["accept"], zt = 10, ji = {
  __name: "ImageCouverture",
  props: /* @__PURE__ */ fe({ actuelle: { type: String, default: "" } }, {
    modelValue: { type: Object, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const l = ge(t, "modelValue"), a = t, { toast: r } = qe("contexte"), u = ["image/jpeg", "image/png", "image/webp"], v = A(null), s = A("");
    le(() => l.value.fichier, (g) => {
      s.value && URL.revokeObjectURL(s.value), s.value = g ? URL.createObjectURL(g) : "";
    }, { immediate: !0 }), Ve(() => {
      s.value && URL.revokeObjectURL(s.value);
    });
    const f = z(() => s.value || (l.value.retiree ? "" : a.actuelle));
    function o(g) {
      if (g) {
        if (!u.includes(g.type)) {
          r("L'image doit être un fichier JPG, PNG ou WebP.", "error");
          return;
        }
        if (g.size > zt * 1024 * 1024) {
          r(`Cette image pèse ${Kt(g.size)} : la limite est de ${zt} Mo.`, "error");
          return;
        }
        l.value = { fichier: g, retiree: !1 };
      }
    }
    function m() {
      l.value = { fichier: null, retiree: !!a.actuelle };
    }
    function p() {
      l.value = { fichier: null, retiree: !1 };
    }
    return (g, _) => (d(), V("div", _i, [
      f.value ? (d(), V("figure", ki, [
        x("img", {
          id: "cw-cover-img",
          src: f.value,
          alt: "Image de couverture du projet",
          class: "h-56 w-full object-cover"
        }, null, 8, Si),
        x("figcaption", Ci, [
          x("span", $i, [
            l.value.fichier ? (d(), V(ae, { key: 0 }, [
              E(H(l.value.fichier.name) + ", " + H(e(Kt)(l.value.fichier.size)) + ". Elle sera envoyée à l'enregistrement.", 1)
            ], 64)) : (d(), V(ae, { key: 1 }, [
              E("Image actuelle du projet")
            ], 64))
          ]),
          n(e(te), {
            id: "cw-cover-change-btn",
            variant: "outline",
            size: "sm",
            onClick: _[0] || (_[0] = (y) => {
              var w;
              return (w = v.value) == null ? void 0 : w.click();
            })
          }, {
            default: c(() => [..._[3] || (_[3] = [
              E("Remplacer", -1)
            ])]),
            _: 1
          }),
          n(e(te), {
            variant: "ghost",
            size: "sm",
            class: "text-destructive hover:bg-destructive/10 hover:text-destructive",
            onClick: m
          }, {
            default: c(() => [..._[4] || (_[4] = [
              E("Retirer", -1)
            ])]),
            _: 1
          })
        ])
      ])) : (d(), V(ae, { key: 1 }, [
        n(vl, {
          id: "cw-cover-drop",
          icone: e(An),
          titre: "Déposez une image, ou cliquez pour la choisir",
          texte: `JPG, PNG ou WebP, ${zt} Mo au plus. Elle illustre le projet dans la liste et sur sa fiche.`,
          onChoisir: _[1] || (_[1] = (y) => {
            var w;
            return (w = v.value) == null ? void 0 : w.click();
          }),
          onDeposer: o
        }, null, 8, ["icone", "texte"]),
        l.value.retiree ? (d(), V("p", Vi, [
          _[6] || (_[6] = E(" L'image actuelle sera retirée à l'enregistrement. ", -1)),
          n(e(te), {
            variant: "link",
            size: "sm",
            class: "h-auto p-0",
            onClick: p
          }, {
            default: c(() => [
              n(e(nl)),
              _[5] || (_[5] = E(" La garder", -1))
            ]),
            _: 1
          })
        ])) : X("", !0)
      ], 64)),
      x("input", {
        id: "cw-cover-file",
        ref_key: "entree",
        ref: v,
        type: "file",
        accept: u.join(","),
        class: "hidden",
        onChange: _[2] || (_[2] = (y) => {
          var w;
          o((w = y.target.files) == null ? void 0 : w[0]), y.target.value = "";
        })
      }, null, 40, qi)
    ]));
  }
}, Pi = ["href"], Ii = {
  key: 0,
  class: "mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]",
  "aria-busy": "true"
}, Mi = { class: "space-y-6" }, Ai = {
  key: 1,
  class: "mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start"
}, Ei = { class: "min-w-0 space-y-6" }, Ti = {
  key: 0,
  id: "cw-cat-pills",
  class: "mt-3 flex flex-wrap gap-2"
}, Bi = ["data-cat"], Di = ["value"], zi = {
  key: 0,
  class: "font-normal opacity-70"
}, Li = ["value"], Ri = { class: "flex flex-wrap items-end justify-between gap-x-3 gap-y-1" }, Oi = { class: "space-y-1.5" }, Fi = {
  key: 1,
  class: "flex flex-wrap gap-2"
}, Ui = {
  key: 1,
  class: "cw-notice--info text-sm leading-snug text-muted-foreground"
}, Ni = {
  class: "mt-5 space-y-0.5 border-t pt-4",
  "aria-label": "Contenu de la fiche"
}, Hi = ["onClick"], Ki = {
  key: 2,
  class: "ml-auto text-xs font-medium text-warning"
}, Wi = { class: "sr-only" }, Gi = { class: "mt-5 hidden flex-col gap-2 lg:flex" }, Yi = { class: "fixed inset-x-0 bottom-0 z-[150] border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden" }, bt = 500, Zi = {
  __name: "FormulaireProjet",
  props: { id: { type: Number, default: null } },
  setup(t) {
    const l = t, a = qe("contexte"), { store: r, api: u, router: v, toast: s, confirm: f } = a, o = A(!0), m = A([]), p = A(null), g = dt({ id: l.id, nom: "", approuve: !1, trace: !1, couverture: "", article: !1 }), _ = A(!1), y = A(""), w = A(""), $ = A(""), D = A(""), T = ka([]), q = A(!1), h = A({ fichier: null, retiree: !1 }), C = A(""), W = A(!1), G = A(!1), Z = A([]), L = A({ retires: [], nouveaux: [] }), K = A(r.isAdmin), F = dt({ nom: "", categorie: "", trace: "", lien: "" }), N = A(!1), P = A(""), k = A(!1), j = dt({ ouvert: !1, cible: "description" }), S = A(null), b = (Y) => {
      var I, R;
      return (R = (I = S.value) == null ? void 0 : I.getRootNode()) == null ? void 0 : R.getElementById(Y);
    }, i = z(() => g.id != null), M = z(() => m.value.find((Y) => Y.category === w.value) || null), O = z(() => Te(M.value, "#0B0B0C")), U = z(() => {
      const Y = [...m.value];
      return w.value && !M.value && Y.push({ category: w.value, absente: !0 }), Y;
    }), ee = z(() => T.value.length > 0 || g.trace && !q.value), oe = z(() => [
      { cle: "nom", libelle: "Nom du projet", ok: !!y.value.trim(), section: "cw-sect-identity", requis: !0 },
      { cle: "categorie", libelle: "Catégorie", ok: !!w.value, section: "cw-sect-identity", requis: !0 },
      { cle: "trace", libelle: "Emplacement", ok: ee.value, section: "cw-sect-location", requis: !0 },
      { cle: "description", libelle: "Description", ok: !!$.value.trim(), section: "cw-sect-identity" },
      { cle: "lien", libelle: "Lien officiel", ok: !!D.value.trim(), section: "cw-sect-identity" },
      { cle: "image", libelle: "Image de couverture", ok: !!h.value.fichier || !!g.couverture && !h.value.retiree, section: "cw-sect-visual" },
      { cle: "article", libelle: "Article", ok: !!C.value.trim(), section: "cw-sect-article" },
      { cle: "documents", libelle: "Documents", ok: Z.value.length - L.value.retires.length + L.value.nouveaux.length > 0, section: "cw-sect-docs" }
    ]), be = z(() => r.isAdmin ? i.value ? K.value === g.approuve ? "Enregistrer les modifications" : K.value ? "Enregistrer et publier" : "Enregistrer et retirer de la carte" : K.value ? "Publier le projet" : "Enregistrer sans publier" : i.value ? "Enregistrer les modifications" : "Proposer le projet"), _e = z(() => K.value ? i.value && g.approuve ? "Le projet est sur la carte publique. Vos modifications y paraissent dès l'enregistrement." : "Le projet paraîtra sur la carte publique dès l'enregistrement." : "Le projet reste à valider : il n'apparaît pas sur la carte publique."), ye = z(() => i.value ? `/admin/contributions/${g.id}/` : "/admin/contributions/");
    me(async () => {
      const [Y, { marque: I }, R] = await Promise.all([
        u.getCategories().catch(() => []),
        il(u, r.city),
        l.id != null ? u.getContribution(l.id).catch(() => null) : null
      ]);
      if (m.value = Y || [], p.value = ul(I), l.id != null) {
        if (!R) {
          s("Ce projet est introuvable : il a peut-être été supprimé.", "error"), v.navigate("/admin/contributions/", { replace: !0 });
          return;
        }
        if (!Ct(r, R)) {
          s("Vous ne pouvez modifier que les projets que vous avez proposés.", "error"), v.navigate(`/admin/contributions/${R.id}/`, { replace: !0 });
          return;
        }
        await Ke(R);
      } else m.value.length === 1 && (w.value = m.value[0].category);
      o.value = !1, await Le(), q.value = !1, W.value = !1, k.value = !1;
    });
    async function Ke(Y) {
      Object.assign(g, { nom: Y.project_name || "", approuve: !!Y.approved, trace: !!Y.geojson_url, couverture: Y.cover_url || "", article: !!Y.markdown_url }), y.value = Y.project_name || "", w.value = Y.category || "", $.value = Y.description || "", D.value = Y.official_url || "", K.value = !!Y.approved;
      const [I, R, De] = await Promise.all([
        Y.geojson_url ? fetch(Y.geojson_url).then((Se) => Se.ok ? Se.json() : null).catch(() => null) : null,
        Y.markdown_url ? fetch(Y.markdown_url).then((Se) => Se.ok ? Se.text() : null).catch(() => null) : "",
        u.getConsultationDossiers(Y.project_name).catch(() => [])
      ]);
      T.value = pl(I), _.value = !!Y.geojson_url && !T.value.length, R === null && s("L'article actuel n'a pas pu être lu. Il reste en place tant que vous ne l'écrivez pas à nouveau.", "warning"), C.value = R || "", G.value = !!C.value, Z.value = De || [];
    }
    le([y, w, $, D, h, L, K], () => {
      k.value = !0;
    }, { deep: !0 }), le(T, () => {
      q.value = !0, k.value = !0;
    }), le(C, () => {
      W.value = !0, k.value = !0;
    }), le(y, (Y) => {
      Y.trim() && (F.nom = "");
    }), le(w, (Y) => {
      Y && (F.categorie = "");
    }), le(ee, (Y) => {
      Y && (F.trace = "");
    }), le(D, () => {
      F.lien = "";
    });
    function ve(Y) {
      k.value && !N.value && (Y.preventDefault(), Y.returnValue = "");
    }
    window.addEventListener("beforeunload", ve), Ve(() => window.removeEventListener("beforeunload", ve));
    function ie(Y) {
      var I;
      (I = b(Y)) == null || I.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function ke(Y) {
      j.cible = Y, j.ouvert = !0;
    }
    function Ae(Y, I) {
      Y === "description" ? ($.value = I.slice(0, bt), s("Description insérée : relisez-la avant d'enregistrer.", "success"), ie("cw-sect-identity")) : (C.value = I, G.value = !0, s("Article inséré : relisez-le avant d'enregistrer.", "success"), Le(() => ie("cw-sect-article")));
    }
    async function We(Y) {
      Y == null || Y.preventDefault(), !(k.value && !await f({ title: "Quitter sans enregistrer ?", message: "Les changements faits sur ce projet seront perdus.", confirmLabel: "Quitter", danger: !0 })) && (k.value = !1, v.navigate(ye.value));
    }
    function lt() {
      F.nom = y.value.trim() ? "" : "Donnez un nom au projet.", F.categorie = w.value ? "" : "Choisissez la catégorie du projet.", F.trace = ee.value ? "" : "Dessinez l'emplacement du projet sur la carte, ou importez un fichier.", F.lien = !D.value.trim() || dl(D.value) ? "" : "Le lien doit être une adresse web complète, qui commence par https://";
      const Y = [["nom", "cw-name"], ["categorie", "cw-cat-pills"], ["lien", "cw-official-url"], ["trace", "cw-sect-location"]].find(([Se]) => F[Se]);
      if (!Y) return !0;
      const I = [["nom", "le nom"], ["categorie", "la catégorie"], ["trace", "l'emplacement"]].filter(([Se]) => F[Se]).map(([, Se]) => Se);
      s(I.length > 1 ? `Il manque ${I.slice(0, -1).join(", ")} et ${I.at(-1)} du projet.` : F[Y[0]], "error");
      const R = b(Y[1]);
      R == null || R.scrollIntoView({ behavior: "smooth", block: "center" });
      const De = (R == null ? void 0 : R.tagName) === "INPUT" ? R : R == null ? void 0 : R.querySelector('input:not([type="hidden"]):not([type="file"])');
      return De == null || De.focus({ preventScroll: !0 }), !1;
    }
    function rt(Y, I) {
      Y === "ligne" && (g.id == null && Xt(`/admin/contributions/modifier/${I}/`, v), Object.assign(g, { id: I, nom: y.value.trim() })), Y === "trace" && (q.value = !1, g.trace = !0), Y === "couverture" && (g.couverture = I || "", h.value = { fichier: null, retiree: !1 }), Y === "article" && (W.value = !1, g.article = !!I), Y === "retire" && (Z.value = Z.value.filter((R) => R.id !== I), L.value = { ...L.value, retires: L.value.retires.filter((R) => R.id !== I) }), Y === "document" && (L.value = { ...L.value, nouveaux: L.value.nouveaux.filter((R) => R.cle !== I) }), Y === "publication" && (g.approuve = I);
    }
    async function sa() {
      if (N.value || !lt()) return;
      N.value = !0, P.value = "";
      const Y = g.id == null, I = r.isAdmin && K.value !== g.approuve;
      try {
        const R = await Ds({ api: u, store: r }, {
          nom: y.value.trim(),
          categorie: w.value,
          description: $.value,
          lien: D.value,
          entites: T.value,
          traceChange: q.value,
          couverture: h.value,
          article: C.value,
          articleChange: W.value,
          documents: L.value,
          publier: K.value
        }, g, rt);
        s(Y ? r.isAdmin ? K.value ? "Projet publié sur la carte" : "Projet enregistré, pas encore sur la carte" : "Projet proposé : un administrateur de l'espace va le relire." : I ? K.value ? "Modifications enregistrées, projet publié sur la carte" : "Modifications enregistrées, projet retiré de la carte" : "Modifications enregistrées", "success"), k.value = !1, v.navigate(`/admin/contributions/${R}/`);
      } catch (R) {
        console.warn("[admin/vue/contributions] enregistrement", R), P.value = R.message, s(R.message, "error"), g.id != null && (Z.value = await u.getConsultationDossiers(g.nom).catch(() => Z.value));
      } finally {
        N.value = !1;
      }
    }
    return (Y, I) => (d(), V("div", {
      ref_key: "racine",
      ref: S,
      class: "mx-auto max-w-6xl pb-24 lg:pb-0"
    }, [
      x("a", {
        href: ye.value,
        class: "cw-back-link inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
        onClick: We
      }, [
        n(e(tl), {
          class: "size-4",
          "aria-hidden": "true"
        }),
        E(" " + H(i.value ? "Retour au projet" : "Contributions"), 1)
      ], 8, Pi),
      n(La, {
        class: "mt-3",
        titre: i.value ? `Modifier ${g.nom || "le projet"}` : "Nouveau projet",
        texte: i.value ? "" : e(r).isAdmin ? "Le nom, la catégorie et l'emplacement suffisent. Le reste enrichit la fiche publique du projet." : "Le nom, la catégorie et l'emplacement suffisent. Un administrateur de l'espace relira le projet avant de le publier sur la carte."
      }, null, 8, ["titre", "texte"]),
      o.value ? (d(), V("div", Ii, [
        x("div", Mi, [
          (d(), V(ae, null, pe(3, (R) => n(e(we), {
            key: R,
            class: "h-56 w-full rounded-xl"
          })), 64))
        ]),
        n(e(we), { class: "hidden h-80 w-full rounded-xl lg:block" })
      ])) : (d(), V("div", Ai, [
        x("div", Ei, [
          n(e(Ge), {
            id: "cw-sect-identity",
            as: "section",
            class: "scroll-mt-6",
            "aria-labelledby": "cw-t-identity"
          }, {
            default: c(() => [
              n(e(Ye), null, {
                default: c(() => [
                  n(e(Ze), {
                    as: "h2",
                    id: "cw-t-identity"
                  }, {
                    default: c(() => [...I[16] || (I[16] = [
                      E("Le projet", -1)
                    ])]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              n(e(Je), { class: "space-y-6" }, {
                default: c(() => [
                  x("div", null, [
                    n(e($e), { for: "cw-name" }, {
                      default: c(() => [...I[17] || (I[17] = [
                        E("Nom du projet", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(kt), {
                      id: "cw-name",
                      modelValue: y.value,
                      "onUpdate:modelValue": I[0] || (I[0] = (R) => y.value = R),
                      type: "text",
                      maxlength: "120",
                      autocomplete: "off",
                      "aria-invalid": !!F.nom,
                      "aria-describedby": "cw-name-aide",
                      class: "mt-2 font-medium",
                      placeholder: "Ex. : Rénovation du parc central"
                    }, null, 8, ["modelValue", "aria-invalid"]),
                    F.nom ? (d(), V("p", {
                      key: 0,
                      class: J(e(it))
                    }, H(F.nom), 3)) : (d(), V("p", {
                      key: 1,
                      id: "cw-name-aide",
                      class: J(e(Ue))
                    }, "Affiché sur la carte et en titre de la fiche publique.", 2))
                  ]),
                  x("fieldset", null, [
                    I[21] || (I[21] = x("legend", { class: "text-sm font-medium leading-none" }, "Catégorie", -1)),
                    U.value.length ? (d(), V("div", Ti, [
                      (d(!0), V(ae, null, pe(U.value, (R) => (d(), V("label", {
                        key: R.category,
                        "data-cat": R.category,
                        class: J([
                          "cw-cat-pill inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium shadow-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          w.value === R.category ? "cw-cat-pill--selected border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                        ])
                      }, [
                        jt(x("input", {
                          "onUpdate:modelValue": I[1] || (I[1] = (De) => w.value = De),
                          type: "radio",
                          name: "cw-categorie",
                          value: R.category,
                          class: "sr-only"
                        }, null, 8, Di), [
                          [Hl, w.value]
                        ]),
                        x("i", {
                          class: J([e(St)(R), "text-xs"]),
                          style: Be(w.value === R.category ? null : { color: e(Te)(R) || void 0 }),
                          "aria-hidden": "true"
                        }, null, 6),
                        E(" " + H(e(he)(R)), 1),
                        R.absente ? (d(), V("span", zi, "(supprimée)")) : X("", !0)
                      ], 10, Bi))), 128))
                    ])) : (d(), B(e(ft), {
                      key: 1,
                      variant: "warning",
                      class: "mt-3"
                    }, {
                      default: c(() => [
                        n(e(ct)),
                        n(e(vt), null, {
                          default: c(() => [
                            x("p", null, [
                              I[20] || (I[20] = E(" L'espace n'a encore aucune catégorie de projets. ", -1)),
                              e(r).isAdmin ? (d(), V(ae, { key: 0 }, [
                                I[18] || (I[18] = E(" Créez-en une dans ", -1)),
                                x("a", {
                                  href: "/admin/contributions/categories/",
                                  class: "font-medium underline underline-offset-4",
                                  onClick: I[2] || (I[2] = (R) => e(Qt)(R, "/admin/contributions/categories/", e(v)))
                                }, "l'onglet Catégories"),
                                I[19] || (I[19] = E(", puis revenez à ce projet. ", -1))
                              ], 64)) : (d(), V(ae, { key: 1 }, [
                                E("Demandez à un administrateur de l'espace d'en créer une.")
                              ], 64))
                            ])
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    })),
                    x("input", {
                      id: "cw-category",
                      type: "hidden",
                      value: w.value
                    }, null, 8, Li),
                    F.categorie ? (d(), V("p", {
                      key: 2,
                      class: J(e(it))
                    }, H(F.categorie), 3)) : U.value.length ? (d(), V("p", {
                      key: 3,
                      class: J(e(Ue))
                    }, "Elle donne au projet son icône et sa couleur sur la carte.", 2)) : X("", !0)
                  ]),
                  x("div", null, [
                    x("div", Ri, [
                      n(e($e), { for: "cw-description" }, {
                        default: c(() => [...I[22] || (I[22] = [
                          E("Description ", -1),
                          x("span", { class: "font-normal text-muted-foreground" }, "(facultatif)", -1)
                        ])]),
                        _: 1
                      }),
                      n(e(te), {
                        variant: "link",
                        size: "sm",
                        class: "cp-trigger h-auto p-0 text-muted-foreground hover:text-foreground",
                        onClick: I[3] || (I[3] = (R) => ke("description"))
                      }, {
                        default: c(() => [
                          n(e(_t)),
                          I[23] || (I[23] = E(" Rédiger avec l'assistant ", -1))
                        ]),
                        _: 1
                      })
                    ]),
                    n(e(cl), {
                      id: "cw-description",
                      modelValue: $.value,
                      "onUpdate:modelValue": I[4] || (I[4] = (R) => $.value = R),
                      rows: "4",
                      maxlength: bt,
                      "aria-describedby": "cw-desc-aide",
                      class: "mt-2 resize-y leading-relaxed",
                      placeholder: "En deux ou trois phrases : ce que fait le projet, où, et pour qui."
                    }, null, 8, ["modelValue"]),
                    x("div", {
                      id: "cw-desc-aide",
                      class: J([e(Ue), "flex justify-between gap-3"])
                    }, [
                      I[24] || (I[24] = x("span", null, "Montrée en tête de la fiche et dans les résultats de recherche.", -1)),
                      x("span", {
                        id: "cw-desc-count",
                        class: J(["shrink-0 tabular-nums", $.value.length > bt - 50 ? "font-medium text-warning" : ""])
                      }, H($.value.length) + " / " + H(bt), 3)
                    ], 2)
                  ]),
                  x("div", null, [
                    n(e($e), { for: "cw-official-url" }, {
                      default: c(() => [...I[25] || (I[25] = [
                        E("Lien officiel ", -1),
                        x("span", { class: "font-normal text-muted-foreground" }, "(facultatif)", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(kt), {
                      id: "cw-official-url",
                      modelValue: D.value,
                      "onUpdate:modelValue": I[5] || (I[5] = (R) => D.value = R),
                      type: "url",
                      inputmode: "url",
                      autocomplete: "url",
                      "aria-invalid": !!F.lien,
                      class: "mt-2",
                      placeholder: "https://www.ville.fr/projets/parc-central"
                    }, null, 8, ["modelValue", "aria-invalid"]),
                    F.lien ? (d(), V("p", {
                      key: 0,
                      class: J(e(it))
                    }, H(F.lien), 3)) : (d(), V("p", {
                      key: 1,
                      class: J(e(Ue))
                    }, "La page de référence du projet : site de la collectivité, délibération, concertation.", 2))
                  ])
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          n(e(Ge), {
            id: "cw-sect-location",
            as: "section",
            class: "scroll-mt-6",
            "aria-labelledby": "cw-t-location"
          }, {
            default: c(() => [
              n(e(Ye), null, {
                default: c(() => [
                  n(e(Ze), {
                    as: "h2",
                    id: "cw-t-location"
                  }, {
                    default: c(() => [...I[26] || (I[26] = [
                      E("Emplacement", -1)
                    ])]),
                    _: 1
                  }),
                  n(e(Dt), null, {
                    default: c(() => [...I[27] || (I[27] = [
                      E("Le tracé du projet sur la carte publique : un ou plusieurs points, lignes ou zones.", -1)
                    ])]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              n(e(Je), null, {
                default: c(() => [
                  _.value && !q.value ? (d(), B(e(ft), {
                    key: 0,
                    variant: "warning",
                    class: "mb-4"
                  }, {
                    default: c(() => [
                      n(e(ct)),
                      n(e(vt), null, {
                        default: c(() => [...I[28] || (I[28] = [
                          x("p", null, "Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.", -1)
                        ])]),
                        _: 1
                      })
                    ]),
                    _: 1
                  })) : X("", !0),
                  n(ci, {
                    modelValue: T.value,
                    "onUpdate:modelValue": I[6] || (I[6] = (R) => T.value = R),
                    centre: p.value.centre,
                    zoom: p.value.zoom,
                    couleur: O.value,
                    invalide: !!F.trace
                  }, null, 8, ["modelValue", "centre", "zoom", "couleur", "invalide"]),
                  F.trace ? (d(), V("p", {
                    key: 1,
                    class: J(e(it))
                  }, H(F.trace), 3)) : X("", !0)
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          n(e(Ge), {
            id: "cw-sect-visual",
            as: "section",
            class: "scroll-mt-6",
            "aria-labelledby": "cw-t-visual"
          }, {
            default: c(() => [
              n(e(Ye), null, {
                default: c(() => [
                  n(e(Ze), {
                    as: "h2",
                    id: "cw-t-visual"
                  }, {
                    default: c(() => [...I[29] || (I[29] = [
                      E("Image de couverture ", -1),
                      x("span", { class: "text-sm font-normal text-muted-foreground" }, "(facultatif)", -1)
                    ])]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              n(e(Je), null, {
                default: c(() => [
                  n(ji, {
                    modelValue: h.value,
                    "onUpdate:modelValue": I[7] || (I[7] = (R) => h.value = R),
                    actuelle: g.couverture
                  }, null, 8, ["modelValue", "actuelle"])
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          n(e(Ge), {
            id: "cw-sect-article",
            as: "section",
            class: "scroll-mt-6",
            "aria-labelledby": "cw-t-article"
          }, {
            default: c(() => [
              n(e(Ye), { class: "flex-row flex-wrap items-start justify-between gap-3" }, {
                default: c(() => [
                  x("div", Oi, [
                    n(e(Ze), {
                      as: "h2",
                      id: "cw-t-article"
                    }, {
                      default: c(() => [...I[30] || (I[30] = [
                        E("Article ", -1),
                        x("span", { class: "text-sm font-normal text-muted-foreground" }, "(facultatif)", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(Dt), null, {
                      default: c(() => [...I[31] || (I[31] = [
                        E("Le texte long de la fiche publique : contexte, calendrier, chiffres clés, images.", -1)
                      ])]),
                      _: 1
                    })
                  ]),
                  G.value ? (d(), B(e(te), {
                    key: 0,
                    variant: "link",
                    size: "sm",
                    class: "cp-trigger h-auto p-0 text-muted-foreground hover:text-foreground",
                    onClick: I[8] || (I[8] = (R) => ke("article"))
                  }, {
                    default: c(() => [
                      n(e(_t)),
                      I[32] || (I[32] = E(" Rédiger avec l'assistant ", -1))
                    ]),
                    _: 1
                  })) : X("", !0)
                ]),
                _: 1
              }),
              n(e(Je), null, {
                default: c(() => [
                  G.value ? (d(), B(xi, {
                    key: 0,
                    modelValue: C.value,
                    "onUpdate:modelValue": I[9] || (I[9] = (R) => C.value = R),
                    categorie: w.value,
                    nom: y.value
                  }, null, 8, ["modelValue", "categorie", "nom"])) : (d(), V("div", Fi, [
                    n(e(te), {
                      id: "cw-md-toggle",
                      variant: "outline",
                      size: "sm",
                      onClick: I[10] || (I[10] = (R) => G.value = !0)
                    }, {
                      default: c(() => [...I[33] || (I[33] = [
                        E("Écrire l'article", -1)
                      ])]),
                      _: 1
                    }),
                    n(e(te), {
                      variant: "ghost",
                      size: "sm",
                      class: "cp-trigger",
                      onClick: I[11] || (I[11] = (R) => ke("article"))
                    }, {
                      default: c(() => [
                        n(e(_t)),
                        I[34] || (I[34] = E(" Le rédiger avec l'assistant ", -1))
                      ]),
                      _: 1
                    })
                  ]))
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          n(e(Ge), {
            id: "cw-sect-docs",
            as: "section",
            class: "scroll-mt-6",
            "aria-labelledby": "cw-t-docs"
          }, {
            default: c(() => [
              n(e(Ye), null, {
                default: c(() => [
                  n(e(Ze), {
                    as: "h2",
                    id: "cw-t-docs"
                  }, {
                    default: c(() => [...I[35] || (I[35] = [
                      E("Documents ", -1),
                      x("span", { class: "text-sm font-normal text-muted-foreground" }, "(facultatif)", -1)
                    ])]),
                    _: 1
                  }),
                  n(e(Dt), null, {
                    default: c(() => [...I[36] || (I[36] = [
                      E("Plans, délibérations, dossiers de concertation, en PDF.", -1)
                    ])]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              n(e(Je), null, {
                default: c(() => [
                  n(bi, {
                    modelValue: L.value,
                    "onUpdate:modelValue": I[12] || (I[12] = (R) => L.value = R),
                    existants: Z.value
                  }, null, 8, ["modelValue", "existants"])
                ]),
                _: 1
              })
            ]),
            _: 1
          })
        ]),
        n(e(Ge), {
          id: "cw-sect-publish",
          as: "aside",
          class: "lg:sticky lg:top-6",
          "aria-labelledby": "cw-t-publish"
        }, {
          default: c(() => [
            n(e(Ye), { class: "pb-4" }, {
              default: c(() => [
                n(e(Ze), {
                  as: "h2",
                  id: "cw-t-publish"
                }, {
                  default: c(() => [...I[37] || (I[37] = [
                    E("Publication", -1)
                  ])]),
                  _: 1
                })
              ]),
              _: 1
            }),
            n(e(Je), null, {
              default: c(() => [
                e(r).isAdmin ? (d(), B(oa, {
                  key: 0,
                  id: "cw-publish",
                  modelValue: K.value,
                  "onUpdate:modelValue": I[13] || (I[13] = (R) => K.value = R),
                  libelle: "Publier sur la carte",
                  aide: _e.value
                }, null, 8, ["modelValue", "aide"])) : (d(), V("p", Ui, H(i.value && g.approuve ? "Ce projet est sur la carte publique : vos modifications y paraissent dès l'enregistrement." : "Un administrateur de l'espace relira le projet avant de le publier sur la carte."), 1)),
                x("ul", Ni, [
                  (d(!0), V(ae, null, pe(oe.value, (R) => (d(), V("li", {
                    key: R.cle
                  }, [
                    x("button", {
                      type: "button",
                      class: "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      onClick: (De) => ie(R.section)
                    }, [
                      R.ok ? (d(), B(e(Pe), {
                        key: 0,
                        class: "size-4 shrink-0 text-success",
                        "aria-hidden": "true"
                      })) : (d(), B(e(Gl), {
                        key: 1,
                        class: J(["size-4 shrink-0", R.requis ? "text-warning" : "text-muted-foreground/50"]),
                        "aria-hidden": "true"
                      }, null, 8, ["class"])),
                      x("span", {
                        class: J(R.ok ? "" : "text-muted-foreground")
                      }, H(R.libelle), 3),
                      R.requis && !R.ok ? (d(), V("span", Ki, "À remplir")) : X("", !0),
                      x("span", Wi, H(R.ok ? ", rempli" : R.requis ? ", obligatoire" : ", facultatif"), 1)
                    ], 8, Hi)
                  ]))), 128))
                ]),
                P.value ? (d(), B(e(ft), {
                  key: 2,
                  variant: "destructive",
                  class: "mt-4"
                }, {
                  default: c(() => [
                    n(e(ct)),
                    n(e(vt), null, {
                      default: c(() => [
                        x("p", null, H(P.value) + ". Ce qui a déjà été enregistré est gardé : réessayez, seul le reste sera envoyé.", 1)
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                })) : X("", !0),
                x("div", Gi, [
                  n(e(te), {
                    id: "cw-submit",
                    class: "w-full",
                    disabled: N.value,
                    onClick: sa
                  }, {
                    default: c(() => [
                      E(H(N.value ? "Enregistrement…" : be.value), 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"]),
                  n(e(te), {
                    variant: "ghost",
                    class: "w-full",
                    disabled: N.value,
                    onClick: We
                  }, {
                    default: c(() => [...I[38] || (I[38] = [
                      E("Annuler", -1)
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
        x("div", Yi, [
          n(e(te), {
            class: "w-full",
            disabled: N.value,
            onClick: sa
          }, {
            default: c(() => [
              E(H(N.value ? "Enregistrement…" : be.value), 1)
            ]),
            _: 1
          }, 8, ["disabled"])
        ])
      ])),
      n(Ys, {
        ouvert: j.ouvert,
        "onUpdate:ouvert": I[14] || (I[14] = (R) => j.ouvert = R),
        cible: j.cible,
        "onUpdate:cible": I[15] || (I[15] = (R) => j.cible = R),
        projet: { nom: y.value, categorie: M.value ? e(he)(M.value) : w.value, description: $.value, lien: D.value, article: C.value },
        onInserer: Ae
      }, null, 8, ["ouvert", "cible", "projet"])
    ], 512));
  }
}, Ji = {
  key: 1,
  class: "mx-auto max-w-6xl"
}, Xi = {
  key: 0,
  "aria-label": "Pages de la section Contributions",
  class: "mt-6 flex gap-6 border-b"
}, Qi = ["href", "data-tab", "aria-current", "onClick"], eu = {
  __name: "ContributionsEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(t) {
    const l = t, { store: a, parametres: r, router: u } = l.contexte, v = r.id === "nouveau" ? { id: null } : r.id === "modifier" && /^\d+$/.test(r.sub || "") ? { id: Number(r.sub) } : null, s = /^\d+$/.test(r.id || "") ? Number(r.id) : null, f = A(r.id === "categories" && a.isAdmin ? "categories" : "projets"), o = { projets: "/admin/contributions/", categories: "/admin/contributions/categories/" };
    !v && !s && Xt(o[f.value], u), le(f, (y) => u.navigate(o[y], { skipRender: !0 }));
    function m(y, w) {
      y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || y.altKey || (y.preventDefault(), f.value = w);
    }
    const p = [
      { valeur: "projets", libelle: "Projets", icone: ll },
      { valeur: "categories", libelle: "Catégories", icone: ol }
    ], g = z(() => f.value === "categories" ? "Les catégories rangent les projets sur la carte : chacune a son icône, sa couleur et le style de ses tracés." : a.isAdmin ? "Les contributeurs proposent des projets, un administrateur les relit puis les publie sur la carte." : "Proposez un projet : un administrateur de l'espace le relira avant de le publier sur la carte."), _ = A(null);
    return (y, w) => e(v) ? (d(), B(Zi, {
      key: 0,
      id: e(v).id
    }, null, 8, ["id"])) : (d(), V("div", Ji, [
      n(La, {
        titre: "Contributions",
        texte: g.value
      }, {
        default: c(() => [
          f.value === "projets" ? (d(), B(e(te), {
            key: 0,
            id: "contrib-new",
            as: "a",
            href: "/admin/contributions/nouveau/",
            onClick: w[0] || (w[0] = ($) => e(Qt)($, "/admin/contributions/nouveau/", e(u)))
          }, {
            default: c(() => [
              n(e(Nt)),
              w[2] || (w[2] = E(" Nouveau projet ", -1))
            ]),
            _: 1
          })) : (d(), B(e(te), {
            key: 1,
            id: "cat-add-btn",
            onClick: w[1] || (w[1] = ($) => {
              var D;
              return (D = _.value) == null ? void 0 : D.nouvelle();
            })
          }, {
            default: c(() => [
              n(e(Nt)),
              w[3] || (w[3] = E(" Nouvelle catégorie ", -1))
            ]),
            _: 1
          }))
        ]),
        _: 1
      }, 8, ["texte"]),
      e(a).isAdmin ? (d(), V("nav", Xi, [
        (d(), V(ae, null, pe(p, ($) => x("a", {
          key: $.valeur,
          href: o[$.valeur],
          "data-tab": $.valeur,
          "aria-current": f.value === $.valeur ? "page" : void 0,
          class: J([
            "-mb-px inline-flex h-10 items-center gap-2 border-b-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
            f.value === $.valeur ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
          ]),
          onClick: (D) => m(D, $.valeur)
        }, [
          (d(), B(Oe($.icone), { "aria-hidden": "true" })),
          E(" " + H($.libelle), 1)
        ], 10, Qi)), 64))
      ])) : X("", !0),
      f.value === "projets" ? (d(), B(Do, {
        key: 1,
        "fiche-initiale": e(s),
        class: "mt-6"
      }, null, 8, ["fiche-initiale"])) : (d(), B(Is, {
        key: 2,
        ref_key: "categories",
        ref: _,
        class: "mt-6"
      }, null, 512))
    ]));
  }
};
function ou(t, l) {
  return Kl(eu, t, l);
}
export {
  ou as monter
};
