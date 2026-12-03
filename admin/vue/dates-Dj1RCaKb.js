import { ar as Ze, bD as br, a2 as Sr, e as Kt, bE as va, aa as xa, aO as ba, a_ as Sa, aG as Ls, w as Je, aY as Tr, U as wr, bF as Ar, bG as Ta, bH as wa, aJ as Aa, aW as Pa, bI as Va, ap as Ca, bJ as Ma, d as ye, b8 as Pr, b as Fe, o as O, f as Z, g as Y, r as st, m as yt, j as w, B as Wt, a0 as Ea, ak as Da, al as Vr, t as ht, ah as Cr, Q as At, a6 as ln, am as ka, aj as Mr, Y as Ra, an as Fa, V as rt, bh as La, ai as Er, ao as Ba, C as Ia, E as Oa, b6 as ja, b0 as _a, bt as $a, ae as nt, I as it, bu as Na, bK as qa, _ as Ua, au as Ga, bC as Ka, k as Ue, a3 as Wa, bL as za, bM as Ha, bN as Dr, bO as Ya, bP as Xa, O as Qe, aw as Et, as as ts, af as un, av as we, H as kr, at as Rr, ax as Za, ay as Fr, ba as qn, bb as Ja, N as Qa, bc as tl, bQ as el, bR as sl, bS as nl } from "./DropdownMenuTrigger-DyWMn9cQ.js";
function il(t) {
  return t == null;
}
function Lr(t, e) {
  return il(t) ? !1 : Array.isArray(t) ? t.some((s) => Ze(s, e)) : Ze(t, e);
}
function Br() {
  var e, s;
  const t = (s = (e = br()) == null ? void 0 : e.vnode) == null ? void 0 : s.scopeId;
  return t ? { [t]: "" } : {};
}
function rl({ type: t, defaultValue: e, modelValue: s }) {
  const n = s || e;
  return s !== void 0 || e !== void 0 ? Array.isArray(n) ? "multiple" : "single" : t ?? "single";
}
function ol({ type: t, defaultValue: e, modelValue: s }) {
  return t || rl({
    type: t,
    defaultValue: e,
    modelValue: s
  });
}
function al({ type: t, defaultValue: e }) {
  return e !== void 0 ? e : t === "single" ? void 0 : [];
}
function ll(t, e) {
  const s = Kt(() => ol(t)), n = Sr(t, "modelValue", e, {
    defaultValue: al(t),
    passive: t.modelValue === void 0,
    deep: !0
  });
  function i(r) {
    if (s.value === "single") n.value = Ze(r, n.value) ? void 0 : r;
    else {
      const a = Array.isArray(n.value) ? [...n.value || []] : [n.value].filter(Boolean);
      if (Lr(a, r)) {
        const l = a.findIndex((u) => Ze(u, r));
        a.splice(l, 1);
      } else a.push(r);
      n.value = a;
    }
  }
  const o = Kt(() => s.value === "single");
  return {
    modelValue: n,
    changeModelValue: i,
    isSingle: o
  };
}
function ul(t) {
  var C;
  const e = va(), s = xa(), n = () => {
    var m;
    return ((m = t.tabStopId) == null ? void 0 : m.call(t)) || s;
  }, i = () => {
    var m;
    return ((m = t.focusable) == null ? void 0 : m.call(t)) ?? !0;
  }, o = Aa(!1), r = i() && e.claimPreMountTabStop(n(), !!((C = t.active) != null && C.call(t))), a = new ba(e.tabStop);
  Sa(() => a.release());
  const l = () => a.read(n()) || r && !e.tabStop.active && !o.value;
  let u = !1;
  const c = (m) => {
    m !== u && (u = m, m ? e.onFocusableItemAdd() : e.onFocusableItemRemove());
  };
  Ls(() => {
    o.value = !0, c(i());
  }), Je(i, (m) => {
    o.value && c(m);
  }), Tr(() => c(!1));
  function d(m) {
    var R;
    if (m.defaultPrevented) return;
    if (m.key === "Tab" && m.shiftKey) {
      e.onItemShiftTab();
      return;
    }
    if (m.target !== m.currentTarget) return;
    const M = Pa(m, e.orientation.value, e.dir.value);
    if (M !== void 0) {
      if (m.metaKey || m.ctrlKey || m.altKey || !((R = t.allowShiftKey) != null && R.call(t)) && m.shiftKey) return;
      m.preventDefault();
      let D = e.getItems().map((v) => v.ref);
      if (M === "last") D.reverse();
      else if (M === "prev" || M === "next") {
        M === "prev" && D.reverse();
        const v = D.indexOf(m.currentTarget);
        D = e.loop.value ? Va(D, v + 1) : D.slice(v + 1);
      }
      Ca(() => Ma(D));
    }
  }
  let h;
  const f = (m) => {
    m !== h && (h == null || h.removeEventListener("keydown", d), h = m, m == null || m.addEventListener("keydown", d));
  };
  wr(() => f(void 0));
  const y = () => f(t.element.value ?? void 0);
  Ls(y), Ar(y), Ta(t.element, () => {
    var m;
    return (m = t.value) == null ? void 0 : m.call(t);
  });
  function g(m) {
    i() ? e.onItemFocus(n()) : m.preventDefault();
  }
  function p() {
    e.onItemFocus(n());
  }
  function x(m) {
    f(m.currentTarget);
  }
  return { attrs: () => {
    var m;
    return {
      [wa]: "",
      tabindex: l() ? 0 : -1,
      "data-orientation": e.orientation.value,
      "data-active": (m = t.active) != null && m.call(t) ? "" : void 0,
      "data-disabled": i() ? void 0 : "",
      onMousedown: g,
      onFocus: p,
      onFocusin: x
    };
  } };
}
var cl = /* @__PURE__ */ ye({
  inheritAttrs: !1,
  __name: "RovingFocusItem",
  props: {
    tabStopId: {
      type: String,
      required: !1
    },
    focusable: {
      type: Boolean,
      required: !1,
      default: !0
    },
    active: {
      type: Boolean,
      required: !1
    },
    allowShiftKey: {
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
    const e = t, s = Pr(), { forwardRef: n, currentElement: i } = Fe(), o = ul({
      element: i,
      tabStopId: () => e.tabStopId,
      focusable: () => e.focusable,
      active: () => e.active,
      allowShiftKey: () => e.allowShiftKey,
      value: () => s.value
    });
    function r() {
      let a = s;
      if ("value" in a) {
        const { value: l, ...u } = a;
        a = u;
      }
      return yt(a, o.attrs());
    }
    return (a, l) => (O(), Z(w(Wt), yt(r(), {
      ref: w(n),
      as: t.as,
      "as-child": t.asChild
    }), {
      default: Y(() => [st(a.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child"]));
  }
}), dl = cl, hl = /* @__PURE__ */ ye({
  __name: "Label",
  props: {
    for: {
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
      required: !1,
      default: "label"
    }
  },
  setup(t) {
    const e = t;
    return Fe(), (s, n) => (O(), Z(w(Wt), yt(e, { onMousedown: n[0] || (n[0] = (i) => {
      !i.defaultPrevented && i.detail > 1 && i.preventDefault();
    }) }), {
      default: Y(() => [st(s.$slots, "default")]),
      _: 3
    }, 16));
  }
}), fl = hl;
const [Ir, pl] = /* @__PURE__ */ Ra("ToggleGroupRoot");
var ml = /* @__PURE__ */ ye({
  __name: "ToggleGroupRoot",
  props: {
    rovingFocus: {
      type: Boolean,
      required: !1,
      default: !0
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: !1
    },
    orientation: {
      type: String,
      required: !1
    },
    dir: {
      type: String,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1,
      default: !0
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
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    },
    type: {
      type: String,
      required: !1
    },
    modelValue: {
      type: null,
      required: !1
    },
    defaultValue: {
      type: null,
      required: !1
    }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: e }) {
    const s = t, n = e, { loop: i, rovingFocus: o, disabled: r, dir: a } = Ea(s), l = Da(a), { forwardRef: u, currentElement: c } = Fe(), { modelValue: d, changeModelValue: h, isSingle: f } = ll(s, n), y = Mr(c), g = pl({
      isSingle: f,
      modelValue: d,
      changeModelValue: h,
      dir: l,
      orientation: s.orientation,
      loop: i,
      rovingFocus: o,
      disabled: r
    });
    return Vr("toggle-group", g, s, c), Fa(() => o.value && (d.value == null || Array.isArray(d.value) && d.value.length === 0)), (p, x) => (O(), Z(ln(w(o) ? w(ka) : w(Wt)), {
      "as-child": "",
      orientation: w(o) ? t.orientation : void 0,
      dir: w(l),
      loop: w(o) ? w(i) : void 0
    }, {
      default: Y(() => [ht(w(Wt), {
        ref: w(u),
        role: "group",
        "as-child": t.asChild,
        as: t.as
      }, {
        default: Y(() => [st(p.$slots, "default", { modelValue: w(d) }), w(y) && t.name ? (O(), Z(Cr, {
          key: 0,
          name: t.name,
          required: t.required,
          disabled: w(r),
          value: w(d)
        }, null, 8, [
          "name",
          "required",
          "disabled",
          "value"
        ])) : At("v-if", !0)]),
        _: 3
      }, 8, ["as-child", "as"])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), gl = ml, yl = /* @__PURE__ */ ye({
  inheritAttrs: !1,
  __name: "Toggle",
  props: {
    defaultValue: {
      type: Boolean,
      required: !1
    },
    modelValue: {
      type: [Boolean, null],
      required: !1,
      default: void 0
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: !1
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
  setup(t, { emit: e }) {
    const s = t, n = e, { forwardRef: i, currentElement: o } = Fe(), r = Br(), a = Ir(null), l = Sr(s, "modelValue", n, {
      defaultValue: s.defaultValue,
      passive: s.modelValue === void 0
    });
    function u() {
      l.value = !l.value;
    }
    a || Vr("toggle", l, s, o);
    const c = Kt(() => l.value ? "on" : "off"), d = Mr(o);
    return (h, f) => (O(), rt(Er, null, [ht(w(Wt), yt({
      ref: w(i),
      type: t.as === "button" ? "button" : void 0,
      "as-child": s.asChild,
      as: t.as,
      "aria-pressed": w(l),
      "data-state": c.value,
      "data-disabled": t.disabled ? "" : void 0,
      disabled: w(La)(t.disabled, s.as, s.asChild)
    }, {
      ...w(r),
      ...h.$attrs
    }, { onClick: u }), {
      default: Y(() => [st(h.$slots, "default", {
        modelValue: w(l),
        disabled: t.disabled,
        pressed: w(l),
        state: c.value
      })]),
      _: 3
    }, 16, [
      "type",
      "as-child",
      "as",
      "aria-pressed",
      "data-state",
      "data-disabled",
      "disabled"
    ]), w(d) && t.name && !w(a) ? (O(), Z(Cr, yt({
      key: 0,
      type: "checkbox",
      name: t.name,
      value: w(l),
      checked: !!w(l),
      disabled: t.disabled,
      required: t.required
    }, w(r)), null, 16, [
      "name",
      "value",
      "checked",
      "disabled",
      "required"
    ])) : At("v-if", !0)], 64));
  }
}), vl = yl, xl = /* @__PURE__ */ ye({
  __name: "ToggleGroupItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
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
      default: "button"
    }
  },
  setup(t) {
    const e = t, s = Ir(), n = Kt(() => {
      var l;
      return ((l = s.disabled) == null ? void 0 : l.value) || e.disabled;
    }), i = Kt(() => Lr(s.modelValue.value, e.value)), { forwardRef: o, currentElement: r } = Fe();
    Ba(s, e, r);
    const a = Br();
    return (l, u) => (O(), Z(ln(w(s).rovingFocus.value ? w(dl) : w(Wt)), yt({ "as-child": "" }, w(s).rovingFocus.value ? {
      focusable: !n.value,
      active: i.value
    } : {}), {
      default: Y(() => [ht(w(vl), yt({
        ...w(a),
        ...e
      }, {
        ref: w(o),
        disabled: n.value,
        "model-value": i.value,
        "onUpdate:modelValue": u[0] || (u[0] = (c) => w(s).changeModelValue(t.value))
      }), {
        default: Y((c) => [st(l.$slots, "default", Ia(Oa(c)))]),
        _: 3
      }, 16, ["disabled", "model-value"])]),
      _: 3
    }, 16));
  }
}), bl = xl;
const up = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Sl = {
  __name: "Input",
  props: {
    defaultValue: { type: [String, Number], required: !1 },
    modelValue: { type: [String, Number], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["update:modelValue"],
  setup(t, { emit: e }) {
    const s = t, i = ja(s, "modelValue", e, {
      passive: !0,
      defaultValue: s.defaultValue
    });
    return (o, r) => _a((O(), rt("input", {
      "onUpdate:modelValue": r[0] || (r[0] = (a) => Na(i) ? i.value = a : null),
      "data-slot": "input",
      class: nt(
        w(it)(
          "bg-input/50 border-transparent focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-9 rounded-3xl border px-3 py-1 text-base transition-[color,box-shadow,background-color] file:h-7 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          s.class
        )
      )
    }, null, 2)), [
      [$a, w(i)]
    ]);
  }
}, Tl = {
  __name: "Skeleton",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "skeleton",
      class: nt(w(it)("bg-muted rounded-2xl animate-pulse", e.class))
    }, null, 2));
  }
}, wl = {
  __name: "InputGroupButton",
  props: {
    variant: { type: null, required: !1, default: "ghost" },
    size: { type: null, required: !1, default: "xs" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), Z(w(Ua), {
      type: "button",
      "data-size": e.size,
      variant: e.variant,
      class: nt(w(it)(w(qa)({ size: e.size }), e.class))
    }, {
      default: Y(() => [
        st(s.$slots, "default")
      ]),
      _: 3
    }, 8, ["data-size", "variant", "class"]));
  }
}, Al = {
  __name: "InputGroupInput",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), Z(w(Sl), {
      "data-slot": "input-group-control",
      class: nt(
        w(it)(
          "rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent flex-1",
          e.class
        )
      )
    }, null, 8, ["class"]));
  }
};
function Le(t, e) {
  const s = typeof t == "string" && !e ? `${t}Context` : e, n = Symbol(s);
  return [
    (r) => {
      const a = Ga(n, r);
      if (a === void 0) throw new Error(`Injection \`${n.toString()}\` not found. Component must be used within ${Array.isArray(t) ? `one of the following components: ${t.join(", ")}` : `\`${t}\``}`);
      return a;
    },
    (r) => (Ka(n, r), r),
    n
  ];
}
function Pl(t, e) {
  const { layoutGroup: s, presenceContext: n, config: i } = e, o = s.id && t.layoutId ? `${s.id}-${t.layoutId}` : t.layoutId || void 0;
  return {
    ...t,
    layoutId: o,
    transition: t.transition ?? i.transition,
    layoutGroup: s,
    motionConfig: i,
    inViewOptions: t.inViewOptions ?? i.inViewOptions,
    presenceContext: n,
    initial: n.initial === !1 ? n.initial : t.initial === !0 ? void 0 : t.initial
  };
}
function cn(t, e) {
  t.indexOf(e) === -1 && t.push(e);
}
function es(t, e) {
  const s = t.indexOf(e);
  s > -1 && t.splice(s, 1);
}
const kt = (t, e, s) => s > e ? e : s < t ? t : s, Pt = {}, dn = (t) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t), Or = (t) => typeof t == "object" && t !== null, hn = (t) => /^0[^.\s]+$/u.test(t);
// @__NO_SIDE_EFFECTS__
function Vl(t) {
  let e;
  return () => (e === void 0 && (e = t()), e);
}
const mt = /* @__NO_SIDE_EFFECTS__ */ (t) => t, Be = (...t) => t.reduce((e, s) => (n) => s(e(n))), zt = /* @__NO_SIDE_EFFECTS__ */ (t, e, s) => {
  const n = e - t;
  return n ? (s - t) / n : 1;
};
class ss {
  constructor() {
    this.subscriptions = [];
  }
  add(e) {
    return cn(this.subscriptions, e), () => this.remove(e);
  }
  remove(e) {
    es(this.subscriptions, e);
  }
  notify(e, s, n) {
    const i = this.subscriptions.length;
    if (i)
      if (i === 1)
        this.subscriptions[0](e, s, n);
      else
        for (let o = 0; o < i; o++) {
          const r = this.subscriptions[o];
          r && r(e, s, n);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const ct = /* @__NO_SIDE_EFFECTS__ */ (t) => t * 1e3, pt = /* @__NO_SIDE_EFFECTS__ */ (t) => t / 1e3, jr = /* @__NO_SIDE_EFFECTS__ */ (t, e) => e ? t * (1e3 / e) : 0, ys = (t, e, s) => t * (3 * (1 - t) * ((1 - t) * e + t * s) + t * t);
// @__NO_SIDE_EFFECTS__
function Ie(t, e, s, n) {
  return t === e && s === n ? mt : (i) => {
    let o = 0, r = 1, a = i;
    for (let l = 0; ; l++) {
      a >= o && a <= r || (a = (o + r) / 2);
      const u = ys(a, t, s) - i;
      if (u * u < 1e-28 || l === 40)
        break;
      u > 0 ? r = a : o = a, a -= u * 1e-7 / (ys(a + 1e-7, t, s) - i - u);
    }
    return ys(a, e, n);
  };
}
const _r = /* @__NO_SIDE_EFFECTS__ */ (t) => (e) => e <= 0.5 ? t(2 * e) / 2 : (2 - t(2 * (1 - e))) / 2, $r = /* @__NO_SIDE_EFFECTS__ */ (t) => (e) => 1 - t(1 - e), Nr = /* @__PURE__ */ Ie(0.33, 1.53, 0.69, 0.99), fn = /* @__PURE__ */ $r(Nr), qr = /* @__PURE__ */ _r(fn), Ur = (t) => t >= 1 ? 1 : (t *= 2) < 1 ? 0.5 * fn(t) : 0.5 * (2 - Math.pow(2, -10 * (t - 1))), pn = (t) => 1 - Math.sin(Math.acos(t)), Gr = /* @__PURE__ */ $r(pn), Kr = /* @__PURE__ */ _r(pn), Cl = /* @__PURE__ */ Ie(0.42, 0, 1, 1), Ml = /* @__PURE__ */ Ie(0, 0, 0.58, 1), mn = /* @__PURE__ */ Ie(0.42, 0, 0.58, 1), Wr = /* @__NO_SIDE_EFFECTS__ */ (t) => Array.isArray(t) && typeof t[0] != "number", gn = /* @__NO_SIDE_EFFECTS__ */ (t) => Array.isArray(t) && typeof t[0] == "number", El = {
  linear: mt,
  easeIn: Cl,
  easeInOut: mn,
  easeOut: Ml,
  circIn: pn,
  circInOut: Kr,
  circOut: Gr,
  backIn: fn,
  backInOut: qr,
  backOut: Nr,
  anticipate: Ur
}, Dl = (t) => typeof t == "string", Bs = (t) => {
  if (/* @__PURE__ */ gn(t)) {
    const [e, s, n, i] = t;
    return /* @__PURE__ */ Ie(e, s, n, i);
  } else if (Dl(t))
    return El[t];
  return t;
}, et = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
};
let Ge;
function kl() {
  Ge = void 0;
}
const z = {
  now: () => (Ge === void 0 && z.set(et.isProcessing || Pt.useManualTiming ? et.timestamp : performance.now()), Ge),
  set: (t) => {
    Ge = t, queueMicrotask(kl);
  }
}, te = (t) => Math.round(t * 1e5) / 1e5, zr = (t) => (e) => typeof e == "string" && e.startsWith(t), yn = /* @__PURE__ */ zr("--"), Rl = /* @__PURE__ */ zr("var(--"), fs = (t) => Rl(t) ? Fl.test(t.split("/*")[0].trim()) : !1, Fl = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function vs(t) {
  return typeof t != "string" ? !1 : t.split("/*")[0].includes("var(--");
}
const ve = {
  test: (t) => typeof t == "number",
  parse: parseFloat,
  transform: (t) => t
}, Ae = {
  ...ve,
  transform: (t) => kt(0, 1, t)
}, _e = {
  ...ve,
  default: 1
}, vn = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Ll(t) {
  return t == null;
}
const Bl = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, xn = (t, e) => (s) => !!(typeof s == "string" && Bl.test(s) && s.startsWith(t) || e && !Ll(s) && Object.prototype.hasOwnProperty.call(s, e)), Hr = (t, e, s) => (n) => {
  if (typeof n != "string")
    return n;
  const [i, o, r, a] = n.match(vn);
  return {
    [t]: parseFloat(i),
    [e]: parseFloat(o),
    [s]: parseFloat(r),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Il = (t) => kt(0, 255, t), xs = {
  ...ve,
  transform: (t) => Math.round(Il(t))
}, Nt = {
  test: /* @__PURE__ */ xn("rgb", "red"),
  parse: /* @__PURE__ */ Hr("red", "green", "blue"),
  transform: ({ red: t, green: e, blue: s, alpha: n = 1 }) => "rgba(" + xs.transform(t) + ", " + xs.transform(e) + ", " + xs.transform(s) + ", " + te(Ae.transform(n)) + ")"
}, $e = (t, e, s) => {
  const n = t.substring(1 + e * s, 1 + (e + 1) * s);
  return s > 1 ? n : n + n;
};
function Ol(t) {
  const e = t.length > 5 ? 2 : 1, s = $e(t, 3, e);
  return {
    red: parseInt($e(t, 0, e), 16),
    green: parseInt($e(t, 1, e), 16),
    blue: parseInt($e(t, 2, e), 16),
    alpha: s ? parseInt(s, 16) / 255 : 1
  };
}
const Is = {
  test: /* @__PURE__ */ xn("#"),
  parse: Ol,
  transform: Nt.transform
}, Oe = /* @__NO_SIDE_EFFECTS__ */ (t) => ({
  test: (e) => typeof e == "string" && e.endsWith(t) && e.split(" ").length === 1,
  parse: parseFloat,
  transform: (e) => `${e}${t}`
}), Lt = /* @__PURE__ */ Oe("deg"), Dt = /* @__PURE__ */ Oe("%"), E = /* @__PURE__ */ Oe("px"), jl = /* @__PURE__ */ Oe("vh"), _l = /* @__PURE__ */ Oe("vw"), Un = {
  ...Dt,
  parse: (t) => Dt.parse(t) / 100,
  transform: (t) => Dt.transform(t * 100)
}, Yt = {
  test: /* @__PURE__ */ xn("hsl", "hue"),
  parse: /* @__PURE__ */ Hr("hue", "saturation", "lightness"),
  transform: ({ hue: t, saturation: e, lightness: s, alpha: n = 1 }) => "hsla(" + Math.round(t) + ", " + Dt.transform(te(e)) + ", " + Dt.transform(te(s)) + ", " + te(Ae.transform(n)) + ")"
}, at = {
  test: (t) => Nt.test(t) || Is.test(t) || Yt.test(t),
  parse: (t) => Nt.test(t) ? Nt.parse(t) : Yt.test(t) ? Yt.parse(t) : Is.parse(t),
  transform: (t) => typeof t == "string" ? t : t.hasOwnProperty("red") ? Nt.transform(t) : Yt.transform(t),
  getAnimatableNone: (t) => {
    const e = at.parse(t);
    return e.alpha = 0, at.transform(e);
  }
}, $l = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Yr = /* @__PURE__ */ new RegExp(vn.source), Xr = /* @__PURE__ */ new RegExp($l.source, "i");
function Nl(t) {
  return isNaN(t) && typeof t == "string" && (Yr.test(t) || Xr.test(t));
}
const Zr = "number", Jr = "color", ql = "var", Ul = "var(", Gn = "${}", Gl = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?![a-z]*\()/giu;
function Kl(t) {
  const e = t.toString();
  return Yr.test(e) || Xr.test(e);
}
function Pe(t) {
  const e = t.toString(), s = [], n = {
    color: [],
    number: [],
    var: []
  }, i = [];
  let o = 0;
  const a = e.replace(Gl, (l) => (at.test(l) ? (n.color.push(o), i.push(Jr), s.push(at.parse(l))) : l.startsWith(Ul) ? (n.var.push(o), i.push(ql), s.push(l)) : (n.number.push(o), i.push(Zr), s.push(parseFloat(l))), ++o, Gn)).split(Gn);
  return { values: s, split: a, indexes: n, types: i };
}
function Wl(t) {
  return Pe(t).values;
}
function bn({ split: t, types: e }) {
  const s = t.length;
  return (n) => {
    let i = "";
    for (let o = 0; o < s; o++)
      if (i += t[o], n[o] !== void 0) {
        const r = e[o];
        r === Zr ? i += te(n[o]) : r === Jr ? i += at.transform(n[o]) : i += n[o];
      }
    return i;
  };
}
function zl(t) {
  return bn(Pe(t));
}
const Hl = (t) => typeof t == "number" ? 0 : at.test(t) ? at.getAnimatableNone(t) : t, Yl = (t, e) => typeof t == "number" ? e != null && e.trim().endsWith("/") ? t : 0 : Hl(t);
function Xl(t) {
  const e = Pe(t);
  return bn(e)(e.values.map((n, i) => Yl(n, e.split[i])));
}
const gt = {
  test: Nl,
  parse: Wl,
  createTransformer: zl,
  getAnimatableNone: Xl
};
function bs(t, e, s) {
  return s < 0 && (s += 1), s > 1 && (s -= 1), s < 1 / 6 ? t + (e - t) * 6 * s : s < 1 / 2 ? e : s < 2 / 3 ? t + (e - t) * (2 / 3 - s) * 6 : t;
}
function Zl({ hue: t, saturation: e, lightness: s, alpha: n }) {
  t /= 360, e /= 100, s /= 100;
  let i = 0, o = 0, r = 0;
  if (!e)
    i = o = r = s;
  else {
    const a = s < 0.5 ? s * (1 + e) : s + e - s * e, l = 2 * s - a;
    i = bs(l, a, t + 1 / 3), o = bs(l, a, t), r = bs(l, a, t - 1 / 3);
  }
  return {
    red: Math.round(i * 255),
    green: Math.round(o * 255),
    blue: Math.round(r * 255),
    alpha: n
  };
}
function ns(t, e) {
  return (s) => s > 0 ? e : t;
}
const H = (t, e, s) => t + (e - t) * s, Ss = (t, e, s) => {
  const n = t * t, i = s * (e * e - n) + n;
  return i < 0 ? 0 : Math.sqrt(i);
}, Jl = [Is, Nt, Yt], Ql = (t) => Jl.find((e) => e.test(t));
function Kn(t) {
  const e = Ql(t);
  if (!e)
    return !1;
  let s = e.parse(t);
  return e === Yt && (s = Zl(s)), s;
}
const Wn = (t, e) => {
  const s = Kn(t), n = Kn(e);
  if (!s || !n)
    return ns(t, e);
  const i = { ...s };
  return (o) => (i.red = Ss(s.red, n.red, o), i.green = Ss(s.green, n.green, o), i.blue = Ss(s.blue, n.blue, o), i.alpha = H(s.alpha, n.alpha, o), Nt.transform(i));
}, Os = /* @__PURE__ */ new Set(["none", "hidden"]);
function tu(t, e) {
  return Os.has(t) ? (s) => s <= 0 ? t : e : (s) => s >= 1 ? e : t;
}
function eu(t, e) {
  return (s) => H(t, e, s);
}
function Sn(t) {
  return typeof t == "number" ? eu : typeof t == "string" ? fs(t) ? ns : at.test(t) ? Wn : iu : Array.isArray(t) ? Qr : typeof t == "object" ? at.test(t) ? Wn : su : ns;
}
function Qr(t, e) {
  const s = [...t], n = s.length, i = t.map((o, r) => Sn(o)(o, e[r]));
  return (o) => {
    for (let r = 0; r < n; r++)
      s[r] = i[r](o);
    return s;
  };
}
function su(t, e) {
  const s = { ...t, ...e }, n = {};
  for (const i in s)
    t[i] !== void 0 && e[i] !== void 0 && (n[i] = Sn(t[i])(t[i], e[i]));
  return (i) => {
    for (const o in n)
      s[o] = n[o](i);
    return s;
  };
}
function nu(t, e) {
  const s = [], n = { color: 0, var: 0, number: 0 };
  for (let i = 0; i < e.values.length; i++) {
    const o = e.types[i], r = t.indexes[o][n[o]], a = t.values[r] ?? 0;
    s[i] = a, n[o]++;
  }
  return s;
}
const iu = (t, e) => {
  const s = Pe(t), n = Pe(e);
  return s.indexes.var.length === n.indexes.var.length && s.indexes.color.length === n.indexes.color.length && s.indexes.number.length >= n.indexes.number.length ? Os.has(t) && !n.values.length || Os.has(e) && !s.values.length ? tu(t, e) : Be(Qr(nu(s, n), n.values), bn(n)) : ns(t, e);
}, zn = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function ru(t, e) {
  const s = zn.exec(t);
  if (!s)
    return;
  const n = zn.exec(e);
  if (!n || s[2] !== n[2])
    return;
  const i = s[2], o = parseFloat(s[1]), r = parseFloat(n[1]);
  return (a) => te(H(o, r, a)) + i;
}
function Tn(t, e, s) {
  if (typeof t == "number" && typeof e == "number" && typeof s == "number")
    return H(t, e, s);
  if (typeof t == "string" && typeof e == "string") {
    const i = ru(t, e);
    if (i)
      return i;
  }
  return Sn(t)(t, e);
}
const Ne = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
function ou(t) {
  let e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), n = !1, i = !1, o;
  const r = /* @__PURE__ */ new Set();
  let a = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function l(c) {
    r.has(c) && (s.add(c), t()), (o = c)(a);
  }
  const u = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (c, d = !1, h = !1) => {
      const f = h && n, y = f ? e : s;
      return d && r.add(c), f && c !== o && y.delete(c), y.add(c), c;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (c) => {
      s.delete(c), r.delete(c);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (c) => {
      if (a = c, n) {
        i = !0;
        return;
      }
      n = !0;
      const d = e;
      e = s, s = d, e.forEach(l), e.clear(), o = void 0, n = !1, i && (i = !1, u.process(c));
    }
  };
  return u;
}
const au = 40;
function to(t, e, s = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
}) {
  let n = !1, i = !0;
  const o = () => n = !0, r = Ne.reduce((m, M) => (m[M] = ou(o), m), {}), { setup: a, read: l, resolveKeyframes: u, preUpdate: c, update: d, preRender: h, render: f, postRender: y } = r, g = () => {
    const m = Pt.useManualTiming, M = m ? s.timestamp : performance.now();
    n = !1, m || (s.delta = i ? 1e3 / 60 : Math.max(Math.min(M - s.timestamp, au), 1)), s.timestamp = M, s.isProcessing = !0, a.process(s), l.process(s), u.process(s), c.process(s), d.process(s), h.process(s), f.process(s), y.process(s), s.isProcessing = !1, n && e && (i = !1, t(g));
  }, p = () => {
    n = !0, i = !0, s.isProcessing || t(g);
  };
  return { schedule: Ne.reduce((m, M) => {
    const R = r[M];
    return m[M] = (D, v = !1, T = !1) => (n || p(), R.schedule(D, v, T)), m;
  }, {}), cancel: (m) => {
    for (let M = 0; M < Ne.length; M++)
      r[Ne[M]].cancel(m);
  }, state: s, steps: r };
}
const { schedule: K, cancel: ft, steps: Ts } = /* @__PURE__ */ to(typeof requestAnimationFrame < "u" ? requestAnimationFrame : mt, !0, et), wn = (t) => {
  const e = ({ timestamp: s }) => t(s);
  return {
    start: (s = !0) => K.update(e, s),
    stop: () => ft(e),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => et.isProcessing ? et.timestamp : z.now()
  };
}, eo = (t, e, s = 10) => {
  let n = "";
  const i = Math.max(Math.round(e / s), 2);
  for (let o = 0; o < i; o++)
    n += Math.round(t(o / (i - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${n.substring(0, n.length - 2)})`;
}, An = 2e4;
function ps(t, e = 50, s = An, n) {
  let i = 0, o = t.next(i);
  for (; !o.done && i < s; )
    i += e, o = t.next(i);
  return i >= s ? 1 / 0 : i;
}
function lu(t, e = 100, s) {
  const { keyframes: n, velocity: i } = t, o = n && n[n.length - 1] - n[0], r = s({
    ...t,
    velocity: i && o ? i * e / o : i,
    keyframes: [0, e]
  }), a = Math.min(ps(r), An);
  return {
    type: "keyframes",
    ease: (l) => r.next(a * l).value / e,
    duration: /* @__PURE__ */ pt(a)
  };
}
const Hn = 100, Yn = 10, uu = 1, cu = 800, so = 0.3, du = 0.3, hu = 0.01, fu = 2, pu = 5e-3, mu = 0.5, gu = 0.01, yu = 10, Xn = 0.05, no = (t) => t < 0 ? 1 / Math.max(1 + t, Xn) : Math.max(1 - t, Xn);
function io(t, e) {
  if (!(t > 1))
    return 1;
  const s = Math.sqrt(t * t - 1), n = t - s, i = t + s, o = 2 * s * Math.exp(-e) * (1 + e);
  return ro((r) => i * Math.exp(-n * r) - n * Math.exp(-i * r) - o, (r) => Math.exp(-i * r) - Math.exp(-n * r), e) / e;
}
function js(t, e) {
  return t * Math.sqrt(1 - e * e);
}
const vu = 12;
function ro(t, e, s) {
  let n = s;
  for (let i = 1; i < vu; i++)
    n = n - t(n) / e(n);
  return n;
}
const ws = 1e-3;
function xu({ duration: t = cu, bounce: e = so }) {
  let s, n;
  const i = no(e);
  t = kt(gu, yu, /* @__PURE__ */ pt(t)), i < 1 ? (s = (u) => {
    const c = u * i, d = c * t, h = js(u, i), f = Math.exp(-d);
    return ws - c / h * f;
  }, n = (u) => {
    const d = u * i * t, h = i * i * u * u * t, f = Math.exp(-d), y = js(u * u, i);
    return (-s(u) + ws > 0 ? -1 : 1) * -h * f / y;
  }) : (s = (u) => {
    const c = Math.exp(-u * t), d = u * t + 1;
    return -ws + c * d;
  }, n = (u) => {
    const c = Math.exp(-u * t), d = -u * (t * t);
    return c * d;
  });
  const o = 5 / t, r = ro(s, n, o), a = r * io(i, r * t), l = a * a;
  return {
    stiffness: l,
    damping: i * 2 * Math.sqrt(l),
    duration: /* @__PURE__ */ ct(t)
  };
}
const _s = (t, e) => (e ? t >= 0 : t > 0) && t < 1 / 0;
function As(t, e) {
  if (_s(t, e))
    return t;
}
function oo(t) {
  const e = As(t.stiffness), s = As(t.damping, !0), n = As(t.mass), i = {
    ...t,
    stiffness: e ?? Hn,
    damping: s ?? Yn,
    mass: n ?? uu,
    isResolvedFromDuration: !1,
    // stiffness/damping/mass overrides duration/bounce
    isTimeDefined: (e ?? s ?? n) === void 0 && (t.duration !== void 0 || t.bounce !== void 0)
  };
  if (i.isTimeDefined) {
    if (t.visualDuration) {
      const o = no(t.bounce || 0), r = 2 * Math.PI / (t.visualDuration * 1.2) * io(o, 2 * Math.PI / 1.2);
      i.stiffness = r * r, i.damping = 2 * o * Math.sqrt(i.stiffness);
    } else
      Object.assign(i, xu(i)), i.isResolvedFromDuration = !0;
    (!_s(i.stiffness) || !_s(i.damping, !0)) && (i.stiffness = Hn, i.damping = Yn);
  }
  return i;
}
function Zn(t = du, e = so) {
  const s = typeof t != "object" ? {
    visualDuration: t,
    keyframes: [0, 1],
    bounce: e
  } : t, n = s.keyframes[0], i = s.keyframes[s.keyframes.length - 1], o = { done: !1, value: n }, { stiffness: r, damping: a, mass: l, duration: u, isResolvedFromDuration: c, isTimeDefined: d } = oo({ ...s }), h = (v) => c ? 0 : -/* @__PURE__ */ pt(v), f = a / (2 * Math.sqrt(r * l)), y = /* @__PURE__ */ pt(Math.sqrt(r / l)), g = f * y, p = {
    target: i,
    delta: i - n,
    velocity: h(s.velocity) || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const v = Math.abs(p.delta) < 5;
    p.restSpeed = s.restSpeed || (v ? hu : fu), p.restDelta = s.restDelta || (v ? pu : mu);
  };
  x();
  let C, m, M;
  if (f < 1) {
    const v = js(y, f), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    M = () => {
      T.A = (p.velocity + g * p.delta) / v, T.sinC = g * T.A + p.delta * v, T.cosC = g * p.delta - T.A * v;
    };
    const L = (B) => {
      B !== T.t && (T.t = B, T.env = Math.exp(-g * B), T.sin = Math.sin(v * B), T.cos = Math.cos(v * B));
    };
    C = (B) => (L(B), p.target - T.env * (T.A * T.sin + p.delta * T.cos)), m = (B) => (L(B), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (f === 1) {
    C = (T) => p.target - Math.exp(-y * T) * (p.delta + (p.velocity + y * p.delta) * T);
    const v = { C: 0 };
    M = () => {
      v.C = p.velocity + y * p.delta;
    }, m = (T) => Math.exp(-y * T) * (y * v.C * T - p.velocity);
  } else {
    const v = y * Math.sqrt(f * f - 1), T = g - v, L = g + v, B = v < 1 || d ? 1 / 0 : 300 / v, $ = (_, Q) => Math.exp(Q > B ? (g - _) * B - g * Q : -_ * Q), U = { S: 0, F: 0 };
    M = () => {
      const _ = (p.velocity + g * p.delta) / v;
      U.S = (p.delta + _) / 2, U.F = (p.delta - _) / 2;
    }, C = (_) => p.target - U.S * $(T, _) - U.F * $(L, _), m = (_) => T * U.S * $(T, _) + L * U.F * $(L, _);
  }
  M();
  const R = c && u || null, D = {
    calculatedDuration: R,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (v, T) => {
      p.target = v[v.length - 1], p.delta = p.target - v[0], p.velocity = h(T), s.restSpeed && s.restDelta || x(), D.calculatedDuration = R, o.done = !1, M();
    },
    velocity: (v) => /* @__PURE__ */ ct(m(v)),
    next: (v) => {
      const T = C(v);
      if (c)
        o.done = v >= u;
      else {
        const L = /* @__PURE__ */ ct(m(v));
        o.done = Math.abs(L) <= p.restSpeed && Math.abs(p.target - T) <= p.restDelta;
      }
      return o.value = o.done ? p.target : T, o;
    },
    toString: () => {
      const v = Math.min(ps(D), An), T = eo((L) => D.next(v * L).value, v, 30);
      return v + "ms " + T;
    }
  };
  return D;
}
const is = /* @__PURE__ */ Object.assign(Zn, {
  applyToOptions: (t) => {
    const e = lu(t, 100, Zn);
    return t.ease = e.ease, t.duration = /* @__PURE__ */ ct(e.duration), t.type = "keyframes", t;
  }
});
function rs({ keyframes: t, velocity: e = 0, power: s = 0.8, timeConstant: n = 325, bounceDamping: i = 10, bounceStiffness: o = 500, modifyTarget: r, min: a, max: l, restDelta: u = 0.5, restSpeed: c }) {
  const d = t[0], h = {
    done: !1,
    value: d
  }, f = (v) => v < a || v > l, y = (v) => a === void 0 ? l : l === void 0 || Math.abs(a - v) < Math.abs(l - v) ? a : l;
  let g = s * e;
  const p = d + g, x = r ? r(p) : p;
  x !== p && (g = x - d);
  const C = (v) => -g * Math.exp(-v / n), m = (v) => {
    const T = C(v);
    h.done = Math.abs(T) <= u, h.value = h.done ? x : v ? x + T : d;
  };
  let M, R;
  const D = (v) => {
    f(h.value) && (M = v, R = is({
      keyframes: [h.value, y(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -C(v) / n * 1e3,
      damping: i,
      stiffness: o,
      restDelta: u,
      restSpeed: c
    }));
  };
  return D(0), {
    calculatedDuration: null,
    next: (v) => {
      let T = !1;
      return !R && M === void 0 && (T = !0, m(v), D(v)), M !== void 0 && v >= M ? R.next(v - M) : (!T && m(v), h);
    }
  };
}
function bu(t, e, s) {
  const n = [], i = Pt.mix || Tn, o = t.length - 1;
  for (let r = 0; r < o; r++) {
    let a = (s == null ? void 0 : s(t[r], t[r + 1])) || i(t[r], t[r + 1]);
    if (e) {
      const l = Array.isArray(e) ? e[r] || mt : e;
      a = Be(l, a);
    }
    n.push(a);
  }
  return n;
}
function Su(t, e, { clamp: s = !0, ease: n, mixer: i } = {}) {
  const o = t.length;
  if (o === 1)
    return () => e[0];
  if (o === 2 && e[0] === e[1])
    return () => e[1];
  const r = t[0] === t[1];
  t[0] > t[o - 1] && (t = [...t].reverse(), e = [...e].reverse());
  const a = bu(e, n, i), l = a.length, u = (c) => {
    if (r && c < t[0])
      return e[0];
    let d = 0;
    if (l > 1)
      for (; d < t.length - 2 && !(c < t[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ zt(t[d], t[d + 1], c);
    return a[d](h);
  };
  return s ? (c) => u(kt(t[0], t[o - 1], c)) : u;
}
function Tu(t, e) {
  const s = t[t.length - 1];
  for (let n = 1; n <= e; n++) {
    const i = /* @__PURE__ */ zt(0, e, n);
    t.push(H(s, 1, i));
  }
}
function Ve(t) {
  const e = [0];
  return Tu(e, t.length - 1), e;
}
function wu(t, e) {
  return t.map((s) => s * e);
}
function Au(t, e) {
  return t.map(() => e || mn).splice(0, t.length - 1);
}
function Ot({ duration: t = 300, keyframes: e, times: s, ease: n = "easeInOut", mixer: i }) {
  const o = typeof e[0] == "number" ? void 0 : i, r = /* @__PURE__ */ Wr(n) ? n.map(Bs) : Bs(n) || mn, a = {
    done: !1,
    value: e[0]
  };
  let l = -1;
  if (!o) {
    for (let d = 1; d < e.length; d++)
      if (e[d] !== e[d - 1]) {
        if (l >= 0) {
          l = -2;
          break;
        }
        l = d - 1;
      }
  }
  if (l >= 0) {
    const d = s && s.length === e.length ? s : Ve(e), h = d[l] * t, f = d[l + 1] * t, y = e[l], g = e[l + 1], p = Array.isArray(r) ? r[l] : r, x = (Pt.mix || Tn)(y, g), C = e.length - 2;
    return {
      calculatedDuration: t,
      next: (m) => (a.value = l && m < h ? x(0) : l < C && (m >= f || !t) ? typeof g == "number" ? g : x(1) : x(p(m >= f || !t ? 1 : m <= h ? 0 : (m - h) / (f - h))), a.done = m >= t, a)
    };
  }
  const u = wu(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    s && s.length === e.length ? s : Ve(e),
    t
  ), c = Su(u, e, {
    ease: Array.isArray(r) ? r : Au(e, r),
    mixer: o
  });
  return {
    calculatedDuration: t,
    next: (d) => (a.value = c(d), a.done = d >= t, a)
  };
}
const Pu = 5;
function Vu(t, e, s) {
  const n = Math.max(e - Pu, 0);
  return /* @__PURE__ */ jr(s - t(n), e - n);
}
function Cu(t, e, s = 0) {
  return e <= 0 ? s : t.velocity ? t.velocity(e) : Vu((n) => t.next(n).value, e, t.next(e).value);
}
function Ce(t, { repeat: e, repeatType: s = "loop" }, n, i = 1) {
  let o, r, a = 0;
  for (let c = 0; c < t.length; c++) {
    const d = t[c];
    d !== null && (a++ || (o = d), r = d);
  }
  const u = i < 0 || e && s !== "loop" && e % 2 === 1 ? 0 : a - 1;
  return !u || n === void 0 ? u ? r : o : n;
}
const Mu = {
  decay: rs,
  inertia: rs,
  tween: Ot,
  keyframes: Ot,
  spring: is
};
function ao(t) {
  typeof t.type == "string" && (t.type = Mu[t.type]);
}
const Eu = 40, lo = (t, e) => e - t > Eu && !Pt.useManualTiming ? e : t;
function uo(t, e) {
  return {
    kind: t,
    animation: e,
    timestamp: z.now(),
    frameTimestamp: et.timestamp,
    frameIsProcessing: et.isProcessing
  };
}
function co(t, e, s) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...uo("animation-start", t),
        options: s ? { ...e, ...s } : e
      });
    } catch {
    }
}
function Du(t, e) {
  const s = globalThis.__MOTION_INSPECT__;
  if (s)
    try {
      s({
        ...uo("layout-animation-start", t),
        node: e
      });
    } catch {
    }
}
class Pn {
  constructor() {
    this.isResolved = !1;
  }
  get finished() {
    return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((e) => {
      this._resolve = e;
    })), this._finished;
  }
  updateFinished() {
    this._finished = this._resolve = void 0, this.isResolved = !1;
  }
  notifyFinished() {
    var e;
    this.isResolved = !0, (e = this._resolve) == null || e.call(this);
  }
  /**
   * Allows the animation to be awaited.
   *
   * @deprecated Use `finished` instead.
   */
  then(e, s) {
    return this.finished.then(e, s);
  }
}
const ku = (t) => t / 100, Me = (t) => Math.round(t * 1e4) / 1e4;
class he extends Pn {
  constructor(e) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      var i, o;
      const { motionValue: s } = this.options, n = z.now();
      s && s.updatedAt !== n && this.tick(s.updatedAt = n), this.isStopped = !0, this.state !== "idle" && (this.teardown(), (o = (i = this.options).onStop) == null || o.call(i));
    }, this.options = e, this.initAnimation(), this.play(), e.autoplay === !1 && this.pause(), co(this, this.options);
  }
  initAnimation() {
    var d;
    const { options: e } = this;
    ao(e);
    const { type: s = Ot, repeat: n = 0, repeatDelay: i = 0, repeatType: o, velocity: r = 0 } = e;
    let { keyframes: a } = e;
    const l = s || Ot;
    this.mixKeyframes = void 0, l !== Ot && typeof a[0] != "number" && (this.mixKeyframes = Be(ku, ((d = e.mixer) == null ? void 0 : d.call(e, a[0], a[1])) || Tn(a[0], a[1])), a = [0, 100]);
    const u = l(a === e.keyframes ? e : { ...e, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...e,
      keyframes: [...a].reverse(),
      velocity: -r
    })), u.calculatedDuration === null && (u.calculatedDuration = ps(u));
    const { calculatedDuration: c } = u;
    this.calculatedDuration = c, this.resolvedDuration = c + i, this.totalDuration = this.resolvedDuration * (n + 1) - i, this.generator = u;
  }
  updateTime(e) {
    this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
  }
  tick(e, s = !1) {
    const { generator: n, totalDuration: i, calculatedDuration: o } = this;
    if (this.startTime === null)
      return n.next(0);
    const { delay: r = 0, keyframes: a, type: l, onUpdate: u, finalKeyframe: c } = this.options;
    this.startTime === this.pendingStartTime && (this.startTime = lo(this.startTime, e)), this.pendingStartTime = void 0, this.speed > 0 ? this.startTime = Math.min(this.startTime, e) : this.speed < 0 && (this.startTime = Math.min(e - i / this.speed, this.startTime)), s ? this.currentTime = e : this.updateTime(e);
    const d = this.currentTime - r * (this.playbackSpeed >= 0 ? 1 : -1), h = this.playbackSpeed >= 0 ? d < 0 : d > i;
    this.currentTime = Math.max(d, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = i);
    const f = this.generate(this.currentTime, h);
    let { done: y } = f;
    h || (y = this.playbackSpeed >= 0 ? o < 1 / 0 ? this.currentTime >= i : y : this.currentTime <= 0);
    const g = this.holdTime === null && (this.state === "finished" || this.state === "running" && y);
    return g && l !== rs && (f.value = Ce(a, this.options, c, this.speed)), u && u(f.value), g && this.finish(), f;
  }
  /**
   * This animation's time, including delay, at a timestamp.
   */
  at(e) {
    return this.holdTime ?? Me((e - this.startTime) * this.playbackSpeed);
  }
  /**
   * The value at a timestamp, without changing this animation's state.
   * If resolved, it ends at the last resolved keyframe, which is in the
   * same unit as the others, rather than at finalKeyframe.
   */
  sampleAt(e, s) {
    const { options: n, totalDuration: i } = this, o = this.at(e) - (n.delay || 0);
    return o >= i && n.type !== rs ? Ce(n.keyframes, n, s ? void 0 : n.finalKeyframe) : this.generate(Math.max(o, 0), o < 0).value;
  }
  /**
   * The generator's state `currentTime` ms after the delay, without
   * changing the animation's own state.
   */
  generate(e, s) {
    const { generator: n, totalDuration: i, mixKeyframes: o, mirroredGenerator: r, resolvedDuration: a } = this, { keyframes: l, repeat: u, repeatType: c, repeatDelay: d } = this.options;
    let h = e, f = n;
    if (u) {
      const g = Math.min(e, i) / a;
      let p = Math.floor(g), x = g % 1;
      !x && g >= 1 && (x = 1), x === 1 && p--, p = Math.min(p, u + 1), !!(p % 2) && (c === "reverse" ? (x = 1 - x, d && (x -= d / a)) : c === "mirror" && (f = r)), h = kt(0, 1, x) * a;
    }
    let y;
    return s ? (this.delayState.value = l[0], y = this.delayState) : y = f.next(h), o && !s && (y.value = o(y.value)), y;
  }
  get duration() {
    return /* @__PURE__ */ pt(this.calculatedDuration);
  }
  get iterationDuration() {
    return this.duration + /* @__PURE__ */ pt(this.options.delay ?? 0);
  }
  get time() {
    return /* @__PURE__ */ pt(this.currentTime);
  }
  set time(e) {
    this.state === "finished" && this.updateFinished(), e = /* @__PURE__ */ ct(e), this.currentTime = e, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = e : this.driver && (this.startTime = this.driver.now() - e / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = e, this.tick(e));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Cu(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(e) {
    const s = this.playbackSpeed !== e;
    s && this.driver && this.updateTime(z.now()), this.playbackSpeed = e, s && this.driver && (this.time = /* @__PURE__ */ pt(this.currentTime));
  }
  play() {
    var i, o;
    if (this.isStopped)
      return;
    const { driver: e = wn, startTime: s } = this.options;
    this.driver || (this.driver = e((r) => this.tick(r))), (o = (i = this.options).onPlay) == null || o.call(i);
    const n = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = n) : this.holdTime !== null ? this.startTime = n - this.holdTime / (this.playbackSpeed || 1) : this.startTime || (this.startTime = s ?? (this.pendingStartTime = n)), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(z.now()), this.holdTime = this.currentTime;
  }
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null;
  }
  finish() {
    var e, s;
    this.notifyFinished(), this.teardown(), this.state = "finished", (s = (e = this.options).onComplete) == null || s.call(e);
  }
  cancel() {
    var e, s;
    this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), (s = (e = this.options).onCancel) == null || s.call(e);
  }
  teardown() {
    var e;
    this.state = "idle", (e = this.driver) == null || e.stop(), this.driver = void 0, this.startTime = this.holdTime = null;
  }
  sample(e) {
    return this.startTime = 0, this.tick(e, !0);
  }
  attachTimeline(e) {
    var s;
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), (s = this.driver) == null || s.stop(), e.observe(this);
  }
}
const Ru = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Fu(t) {
  const [e, s] = t.slice(0, -1).split("(");
  if (e === "drop-shadow")
    return t;
  const [n] = s.match(vn) || [];
  if (!n)
    return t;
  const i = s.replace(n, "");
  let o = Ru.has(e) ? 1 : 0;
  return n !== s && (o *= 100), e + "(" + o + i + ")";
}
const Lu = /\b([a-z-]*)\(.*?\)/gu, $s = {
  ...gt,
  getAnimatableNone: (t) => {
    const e = t.match(Lu);
    return e ? e.map(Fu).join(" ") : t;
  }
}, Ns = {
  ...gt,
  getAnimatableNone: (t) => {
    const e = gt.parse(t);
    return gt.createTransformer(t)(e.map((n) => typeof n == "number" ? 0 : typeof n == "object" ? { ...n, alpha: 1 } : n));
  }
}, Jn = {
  ...ve,
  transform: Math.round
}, ho = {
  rotate: Lt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Lt,
  rotateX: Lt,
  rotateY: Lt,
  rotateZ: Lt,
  scale: _e,
  scaleX: _e,
  scaleY: _e,
  scaleZ: _e,
  skew: Lt,
  skewX: Lt,
  skewY: Lt,
  distance: E,
  translateX: E,
  translateY: E,
  translateZ: E,
  x: E,
  y: E,
  z: E,
  perspective: E,
  transformPerspective: E,
  opacity: Ae,
  originX: Un,
  originY: Un,
  originZ: E
}, Vn = {
  // Border props
  borderWidth: E,
  borderTopWidth: E,
  borderRightWidth: E,
  borderBottomWidth: E,
  borderLeftWidth: E,
  borderRadius: E,
  borderTopLeftRadius: E,
  borderTopRightRadius: E,
  borderBottomRightRadius: E,
  borderBottomLeftRadius: E,
  // Positioning props
  width: E,
  maxWidth: E,
  height: E,
  maxHeight: E,
  top: E,
  right: E,
  bottom: E,
  left: E,
  inset: E,
  insetBlock: E,
  insetBlockStart: E,
  insetBlockEnd: E,
  insetInline: E,
  insetInlineStart: E,
  insetInlineEnd: E,
  // Spacing props
  padding: E,
  paddingTop: E,
  paddingRight: E,
  paddingBottom: E,
  paddingLeft: E,
  paddingBlock: E,
  paddingBlockStart: E,
  paddingBlockEnd: E,
  paddingInline: E,
  paddingInlineStart: E,
  paddingInlineEnd: E,
  margin: E,
  marginTop: E,
  marginRight: E,
  marginBottom: E,
  marginLeft: E,
  marginBlock: E,
  marginBlockStart: E,
  marginBlockEnd: E,
  marginInline: E,
  marginInlineStart: E,
  marginInlineEnd: E,
  // Typography
  fontSize: E,
  // Misc
  backgroundPositionX: E,
  backgroundPositionY: E,
  ...ho,
  zIndex: Jn,
  // SVG
  fillOpacity: Ae,
  strokeOpacity: Ae,
  numOctaves: Jn
}, Bu = {
  ...Vn,
  // Color props
  color: at,
  backgroundColor: at,
  outlineColor: at,
  fill: at,
  stroke: at,
  // Border props
  borderColor: at,
  borderTopColor: at,
  borderRightColor: at,
  borderBottomColor: at,
  borderLeftColor: at,
  filter: $s,
  WebkitFilter: $s,
  mask: Ns,
  WebkitMask: Ns
}, fo = (t) => Bu[t], Iu = /* @__PURE__ */ new Set([$s, Ns]);
let Qn, ti, Ps;
function Cn(t, e) {
  if (t === Qn && e === ti)
    return Ps;
  let s = fo(t);
  return Iu.has(s) || (s = gt), Ps = s.getAnimatableNone ? s.getAnimatableNone(e) : void 0, Qn = t, ti = e, Ps;
}
function Ou(t) {
  for (let e = 1; e < t.length; e++)
    t[e] ?? (t[e] = t[e - 1]);
}
const qt = (t) => t * 180 / Math.PI, qs = (t) => {
  const e = qt(Math.atan2(t[1], t[0]));
  return Us(e);
}, ju = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scaleZ: () => 1,
  scale: (t) => (Math.abs(t[0]) + Math.abs(t[3])) / 2,
  rotate: qs,
  rotateZ: qs,
  skewX: (t) => qt(Math.atan(t[1])),
  skewY: (t) => qt(Math.atan(t[2])),
  skew: (t) => (Math.abs(t[1]) + Math.abs(t[2])) / 2
}, Us = (t) => (t = t % 360, t < 0 && (t += 360), t), ei = qs, si = (t) => Math.hypot(t[0], t[1]), ni = (t) => Math.hypot(t[4], t[5]), _u = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: si,
  scaleY: ni,
  scaleZ: (t) => Math.hypot(t[8], t[9], t[10]),
  scale: (t) => (si(t) + ni(t)) / 2,
  rotateX: (t) => Us(qt(Math.atan2(t[6], t[5]))),
  rotateY: (t) => Us(qt(Math.atan2(-t[2], t[0]))),
  rotateZ: ei,
  rotate: ei,
  skewX: (t) => qt(Math.atan(t[4])),
  skewY: (t) => qt(Math.atan(t[1])),
  skew: (t) => (Math.abs(t[1]) + Math.abs(t[4])) / 2
};
function Ee(t) {
  return t.includes("scale") ? 1 : 0;
}
function Mn(t, e) {
  if (!t || t === "none")
    return Ee(e);
  const s = t.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
  if (!s)
    return Ee(e);
  const n = (s[1] ? _u : ju)[e], i = s[2].split(",").map((o) => parseFloat(o));
  return typeof n == "function" ? n(i) : i[n];
}
const $u = (t, e) => {
  const { transform: s = "none" } = getComputedStyle(t);
  return Mn(s, e);
}, Bt = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "scaleZ",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], jt = /* @__PURE__ */ new Set([...Bt, "pathRotation"]), ii = (t) => t === ve || t === E, Nu = /* @__PURE__ */ new Set(["x", "y", "z"]), qu = /* @__PURE__ */ Bt.filter((t) => !Nu.has(t));
function Uu(t) {
  const e = [];
  return qu.forEach((s) => {
    const n = t.getValue(s);
    if (n !== void 0) {
      const i = n.get(), o = s.startsWith("scale") ? 1 : 0;
      if (i === o)
        return;
      e.push([s, i]), n.set(o);
    }
  }), e;
}
const Gu = /* @__PURE__ */ new Set(["bottom", "right"]);
function ri(t, e, s, n, i, o) {
  const r = parseFloat(t);
  if (!isNaN(r))
    return r;
  const { min: a, max: l } = e()[s], u = l - a;
  return o === "border-box" ? u : u - parseFloat(n) - parseFloat(i);
}
const oi = ({ transform: t }) => Mn(t, "x"), ai = ({ transform: t }) => Mn(t, "y"), Vs = {
  // Dimensions
  width: ({ width: t, paddingLeft: e = "0", paddingRight: s = "0", boxSizing: n }, i) => ri(t, i, "x", e, s, n),
  height: ({ height: t, paddingTop: e = "0", paddingBottom: s = "0", boxSizing: n }, i) => ri(t, i, "y", e, s, n),
  top: ({ top: t }) => parseFloat(t),
  left: ({ left: t }) => parseFloat(t),
  bottom: ({ top: t }, e) => {
    const { y: s } = e();
    return parseFloat(t) + (s.max - s.min);
  },
  right: ({ left: t }, e) => {
    const { x: s } = e();
    return parseFloat(t) + (s.max - s.min);
  },
  // Transform, including translate longform names
  x: oi,
  y: ai,
  translateX: oi,
  translateY: ai
}, Gt = /* @__PURE__ */ new Set();
let Gs = !1, Ks = !1, Ws = !1;
function po() {
  if (Ks) {
    const t = [], e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
    Gt.forEach((i) => {
      i.needsMeasurement && (t.push(i), e.add(i.element), Gu.has(i.name) && s.add(i.element));
    });
    const n = /* @__PURE__ */ new Map();
    s.forEach((i) => {
      const o = Uu(i);
      o.length && (n.set(i, o), i.render());
    }), t.forEach((i) => i.measureInitialState()), e.forEach((i) => {
      i.render();
      const o = n.get(i);
      o && o.forEach(([r, a]) => {
        var l;
        (l = i.getValue(r)) == null || l.set(a);
      });
    }), t.forEach((i) => i.measureEndState()), t.forEach((i) => {
      i.suspendedScrollY !== void 0 && window.scrollTo(0, i.suspendedScrollY);
    });
  }
  Ks = !1, Gs = !1, Gt.forEach((t) => t.complete(Ws)), Gt.clear();
}
function mo() {
  Gt.forEach((t) => {
    t.readKeyframes(), t.needsMeasurement && (Ks = !0);
  });
}
function Ku() {
  Ws = !0, mo(), po(), Ws = !1;
}
function Wu(t, e, s) {
  if (typeof t == "string") {
    if (dn(t) || hn(t))
      return parseFloat(t);
    if (!gt.test(t) && gt.test(s))
      return Cn(e, s);
  }
  return t ?? void 0;
}
class En {
  constructor(e, s, n, i, o, r = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = s, this.name = n, this.motionValue = i, this.element = o, this.isAsync = r;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Gt.add(this), Gs || (Gs = !0, K.read(mo), K.resolveKeyframes(po))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: e, name: s, element: n, motionValue: i } = this;
    if (e[0] === null) {
      const o = i == null ? void 0 : i.get(), r = e[e.length - 1];
      if (o !== void 0)
        e[0] = o;
      else if (n && s) {
        const a = Wu(n.readValue(s, r), s, r);
        a !== void 0 && (e[0] = a);
      }
      e[0] === void 0 && (e[0] = r), i && o === void 0 && i.set(e[0]);
    }
    Ou(e);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(e = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), Gt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Gt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const zu = (t) => t.startsWith("--");
function go(t, e, s) {
  zu(e) ? t.style.setProperty(e, s) : t.style[e] = s;
}
const Hu = {};
function yo(t, e) {
  const s = /* @__PURE__ */ Vl(t);
  return () => Hu[e] ?? s();
}
const Yu = /* @__PURE__ */ yo(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Dn = /* @__PURE__ */ yo(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Xt = ([t, e, s, n]) => `cubic-bezier(${t}, ${e}, ${s}, ${n})`, zs = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Xt([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Xt([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Xt([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Xt([0.33, 1.53, 0.69, 0.99])
};
function vo(t, e) {
  if (t)
    return typeof t == "function" ? Dn() ? eo(t, e) : "ease-out" : /* @__PURE__ */ gn(t) ? Xt(t) : Array.isArray(t) ? t.map((s) => vo(s, e) || zs.easeOut) : zs[t];
}
function Xu(t, e, s, { delay: n = 0, duration: i = 300, repeat: o = 0, repeatType: r = "loop", ease: a = "easeOut", times: l } = {}, u = void 0) {
  const c = {
    [e]: s
  };
  l && (c.offset = l);
  const d = vo(a, i);
  Array.isArray(d) && (c.easing = d);
  const h = {
    delay: n,
    duration: i,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: o + 1,
    direction: r === "reverse" ? "alternate" : "normal"
  };
  return u && (h.pseudoElement = u), t.animate(c, h);
}
function xo(t) {
  return typeof t == "function" && "applyToOptions" in t;
}
function Zu({ type: t, ...e }) {
  return xo(t) && Dn() ? t.applyToOptions(e) : (e.duration ?? (e.duration = 300), e.ease ?? (e.ease = "easeOut"), e);
}
class bo extends Pn {
  constructor(e) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !e)
      return;
    const { element: s, name: n, keyframes: i, pseudoElement: o, allowFlatten: r = !1, finalKeyframe: a, onComplete: l } = e;
    this.isPseudoElement = !!o, this.allowFlatten = r, this.options = e;
    const u = Zu(e);
    this.animation = Xu(s, n, i, u, o), u.autoplay === !1 && this.animation.pause(), this.animation.onfinish = this.onFinish = () => {
      var c;
      if (this.animation.onfinish = null, this.finishedTime = this.time, !o) {
        const d = Ce(i, this.options, a, this.speed);
        (c = this.updateMotionValue) == null || c.call(this, d), go(s, n, d), this.animation.cancel();
      }
      l == null || l(), this.notifyFinished();
    }, co(this, e, u);
  }
  play() {
    this.isStopped || (this.manualStartTime = null, this.animation.onfinish = this.onFinish, this.animation.play(), this.state === "finished" && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    var e, s;
    this.isStopped || (this.animation.onfinish = this.onFinish), (s = (e = this.animation).finish) == null || s.call(e);
  }
  cancel() {
    this.animation.onfinish = null;
    try {
      this.animation.cancel();
    } catch {
    }
  }
  stop() {
    this.isStopped || (this.isStopped = !0, !(this.state === "idle" || this.finishedTime !== null) && (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel()));
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * In this method, we commit styles back to the DOM before cancelling
   * the animation.
   *
   * This is designed to be overridden by NativeAnimationExtended, which
   * will create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to also correctly calculate velocity for any subsequent animation
   * while deferring the commit until the next animation frame.
   */
  commitStyles() {
    var s, n, i;
    const e = (s = this.options) == null ? void 0 : s.element;
    !this.isPseudoElement && (e != null && e.isConnected) && ((i = (n = this.animation).commitStyles) == null || i.call(n));
  }
  get duration() {
    var s, n;
    const e = ((n = (s = this.animation.effect) == null ? void 0 : s.getComputedTiming) == null ? void 0 : n.call(s).duration) || 0;
    return /* @__PURE__ */ pt(Number(e));
  }
  get iterationDuration() {
    const { delay: e = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ pt(e);
  }
  get time() {
    return /* @__PURE__ */ pt(Number(this.animation.currentTime) || 0);
  }
  set time(e) {
    const s = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ ct(e), s && (this.animation.pause(), this.updateFinished());
  }
  /**
   * The playback speed of the animation.
   * 1 = normal speed, 2 = double speed, 0.5 = half speed.
   */
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(e) {
    e < 0 && (this.finishedTime = null), this.animation.playbackRate = e;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(e) {
    this.manualStartTime = this.animation.startTime = e;
  }
  /**
   * Attaches a timeline to the animation, for instance the `ScrollTimeline`.
   */
  attachTimeline({ timeline: e, onAttach: s, observe: n }) {
    var i;
    return this.allowFlatten && ((i = this.animation.effect) == null || i.updateTiming({ easing: "linear" })), this.animation.onfinish = this.onFinish = null, e && Yu() ? (this.animation.timeline = e, s == null || s(this.animation), mt) : n(this);
  }
}
const So = {
  anticipate: Ur,
  backInOut: qr,
  circInOut: Kr
};
function Ju(t) {
  return t in So;
}
function Qu(t) {
  typeof t.ease == "string" && Ju(t.ease) && (t.ease = So[t.ease]);
}
const os = 10;
class tc extends bo {
  constructor(e) {
    Qu(e), ao(e), super(e), e.startTime !== void 0 && e.autoplay !== !1 && (this.startTime = e.startTime), this.options = e;
  }
  /**
   * The animation's time now, in ms. Wall-clock rather than WAAPI's
   * currentTime while running, as under CPU load currentTime may not
   * reflect the actual elapsed time, causing incorrect sampling and
   * visual jumps.
   */
  elapsed() {
    return this.state === "running" ? (z.now() - this.startTime) * this.speed : this.time * 1e3;
  }
  /**
   * The value at a time, from a renderless JS animation.
   */
  sample(e) {
    if (!this.sampler) {
      const { motionValue: s, onUpdate: n, onComplete: i, onPlay: o, onStop: r, element: a, ...l } = this.options;
      this.sampler = new he({ ...l, autoplay: !1 }), this.sampler.stop();
    }
    return this.sampler.sample(Math.max(0, e)).value;
  }
  /**
   * The value now, as WAAPI doesn't set the motion value while it runs.
   */
  liveValue() {
    const { state: e } = this;
    if (e === "running" || e === "paused")
      return this.sample(this.elapsed());
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * Rather than read committed styles back out of the DOM, we can
   * sample a renderless JS animation twice to calculate its current
   * value, "previous" value, and therefore allow Motion to calculate
   * velocity for any subsequent animation.
   */
  updateMotionValue(e) {
    const { motionValue: s, element: n, name: i } = this.options;
    if (!s)
      return;
    if (e !== void 0) {
      s.set(e);
      return;
    }
    const { speed: o } = this, r = this.elapsed(), a = this.state === "running" && o ? kt(0, os, r) : 0, l = this.sample(r);
    n && i && go(n, i, l), s.setWithVelocity(this.sample(r - a * Math.sign(o)), l, a / Math.abs(o || 1));
  }
}
const li = (t, e) => e === "zIndex" ? !1 : !!(typeof t == "number" || Array.isArray(t) || typeof t == "string" && // It's animatable if we have a string
(gt.test(t) || t === "0") && // And it contains numbers and/or colors
!t.startsWith("url("));
function ec(t) {
  const e = t[0];
  if (t.length === 1)
    return !0;
  for (let s = 0; s < t.length; s++)
    if (t[s] !== e)
      return !0;
}
function sc(t, e, s, n) {
  const i = t[0];
  if (i === null)
    return !1;
  if (e === "display" || e === "visibility")
    return !0;
  const o = t[t.length - 1], r = li(i, e), a = li(o, e);
  return !r || !a ? !1 : ec(t) || (s === "spring" || xo(s)) && n;
}
function Hs(t) {
  t.duration = 0, t.type = "keyframes";
}
const Ys = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
]), nc = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function ic(t) {
  for (let e = 0; e < t.length; e++)
    if (typeof t[e] == "string" && nc.test(t[e]))
      return !0;
  return !1;
}
const To = ({ mixer: t, keyframes: e }) => t && typeof e[0] != "number" && e.some((s, n) => n && t(e[n - 1], s)), ui = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), wo = () => !Pt.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function rc(t) {
  var d;
  const { motionValue: e, name: s, repeatDelay: n, repeatType: i, damping: o, type: r, keyframes: a } = t;
  if (!s || !(Ys.has(s) || ui.has(s)))
    return !1;
  const l = (d = e == null ? void 0 : e.owner) == null ? void 0 : d.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: u, transformTemplate: c } = e.owner.getProps();
  return wo() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Ys.has(s) || ui.has(s) && ic(a)) && (s !== "transform" || !c) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !u && !n && i !== "mirror" && o !== 0 && r !== "inertia" && !To(t);
}
const kn = (t, e) => e && typeof t == "number" ? e.transform(t) : t, oc = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ac = Bt.length, ci = {}, Xs = (t, e, s = kn(e, ho[t])) => (ci[t] || (ci[t] = (oc[t] || t) + "(")) + s + ")", Zs = (t, e) => (typeof e == "number" ? e : parseFloat(e)) === (t.startsWith("scale") ? 1 : 0);
function lc(t, e, s) {
  let n = "";
  for (let o = 0; o < ac; o++) {
    const r = Bt[o], a = t[r];
    if (a === void 0)
      continue;
    const l = s && (e[r] = kn(a, Vn[r]));
    Zs(r, a) || (n += Xs(r, a, l || void 0) + " ");
  }
  const i = t.pathRotation;
  return i && (n += Xs("rotate", i)), n = n.trim(), s ? s(e, n) : n || "none";
}
const fe = /* @__PURE__ */ new WeakMap(), uc = 200, Ao = 1e-3, cc = 0.1, dc = 1e-3, hc = 100, di = 100, fc = /* @__PURE__ */ new Set(["linear", "easeIn", "easeOut", "easeInOut"]), pc = (t) => fc.has(t), hi = /* @__PURE__ */ new WeakMap(), mc = (t, e) => {
  let s = hi.get(t);
  return (s == null ? void 0 : s[0]) !== e && (s = [
    e,
    "linear(" + Ve(Array(e + 1)).map((n) => Me(t(n)) + " " + Me(n * 100) + "%") + ")"
  ], hi.set(t, s)), s[1];
}, fi = (t, e) => Math.min(uc, Math.max(2, Math.ceil((e - t) / os))), Se = (t, e) => Math.abs(t - e) <= Ao, Cs = (t, e) => t - e, pi = (t, e, s) => Ve(Array(s + 1)).map((n) => H(t, e, n)), Ke = (t) => t.motionValue.owner, as = (t) => fe.get(t), mi = ({ state: t }) => t === "idle" || t === "finished", Zt = (t, e) => {
  var s;
  return t.latestValues ? t.latestValues[e] : (s = t.getValue(e)) == null ? void 0 : s.get();
}, gc = ({ name: t, motionValue: e }) => {
  var s;
  return t && Bt.includes(t) && ((s = e == null ? void 0 : e.owner) == null ? void 0 : s.current) instanceof HTMLElement && wo() && Dn();
};
function yc(t) {
  var i;
  const e = Ke(t), { onUpdate: s, transformTemplate: n } = e.getProps();
  return (
    /**
     * A handoff from an optimised appear animation is already running
     * on its own WAAPI animation. onUpdate needs every value, every
     * frame.
     */
    !t.isHandoff && !s && !t.hasOnUpdate && /**
     * transformTemplate could output anything.
     */
    !n && t.type !== "inertia" && /**
     * A literal transform, or pathRotation, replaces or adds to the
     * transform we'd build. styleEffect builds its own as "none".
     */
    (Zt(e, "transform") || "none") === "none" && !Zt(e, "pathRotation") && /**
     * Layout animations write transform every frame.
     */
    !((i = e.projection) != null && i.isProjecting()) && /**
     * A mixer that blends these values makes them every frame. It's
     * asked last, as it's user code.
     */
    !To(t)
  );
}
class vc {
  constructor(e, s, n, i) {
    this.element = e, this.update = s, this.makeDriver = n, this.animation = i;
  }
  get js() {
    return this.driver || (this.driver = this.makeDriver(this.update));
  }
  now() {
    return this.driver || this.makeDriver !== wn ? this.js.now() : et.isProcessing ? et.timestamp : z.now();
  }
  /**
   * keepAlive is false when seeking. Seeking the WAAPI animation is
   * free, but if a seek needs a rebuild and keeps happening, the group
   * moves to the main thread.
   */
  start(e = !0) {
    const s = as(this.element);
    !s || s.isJS ? this.js.start(e) : s.schedule(!1, !e);
  }
  stopJS() {
    var e;
    (e = this.driver) == null || e.stop();
  }
  stop() {
    this.stopJS();
    const e = as(this.element);
    e && !e.isFinishing && e.release(this.animation);
  }
}
let gi;
class xc extends he {
  constructor(e) {
    const s = Ke(e).current, { driver: n = wn } = e;
    let i;
    const o = yc(e);
    e.driver = (l) => new vc(s, l, n, i), super(e), i = this;
    const r = this.driver;
    r && (r.animation = this), this.canAccelerate = o;
    const { stop: a } = this;
    this.stop = () => {
      this.isAccelerated() && this.sync(), a();
    };
  }
  /**
   * Each keyframe's offset, made once for the keyframes rather than on
   * every build.
   */
  offsets() {
    const { keyframes: e, times: s } = this.options;
    return s || (this.offsetsOf !== e && (this.offsetsOf = e, this.cachedOffsets = Ve(e)), this.cachedOffsets);
  }
  get group() {
    return as(Ke(this.options).current);
  }
  get js() {
    var e;
    return (e = this.driver) == null ? void 0 : e.js;
  }
  stopJS() {
    var e;
    (e = this.driver) == null || e.stopJS();
  }
  get name() {
    return this.options.name;
  }
  /**
   * When this stops moving, or, if it repeats forever, when it starts
   * repeating, and how long each repeat takes. Held (paused, or at
   * speed 0) animations never stop moving.
   */
  timing() {
    const { startTime: e, speed: s, totalDuration: n } = this, { delay: i = 0, repeatType: o } = this.options;
    return this.holdTime !== null ? [1 / 0, 0] : n === 1 / 0 ? [
      e + i / s,
      this.resolvedDuration * (o === "loop" ? 1 : 2) / s || 1
    ] : [e + (i + n) / s, 0];
  }
  /**
   * Whether this is running, or paused, on the compositor.
   */
  isAccelerated() {
    const { group: e, state: s } = this;
    return (e == null ? void 0 : e.tracks.has(this)) && !e.isJS && this.canAccelerate && (s === "running" || s === "paused");
  }
  /**
   * The value now, while this runs on the compositor and so doesn't
   * set its motion value every frame.
   */
  liveValue() {
    return this.isAccelerated() ? this.sampleAt(z.now()) : void 0;
  }
  /**
   * If this moves between two keyframes only, holding still either side
   * of them, as each value of a sequence segment does, when it starts
   * and stops moving, and its easing: as a string if WAAPI runs it
   * exactly, otherwise its function, to trace.
   */
  tween() {
    const { keyframes: e, type: s, repeat: n, delay: i = 0 } = this.options;
    let o = -1;
    if (n || s !== Ot || this.holdTime !== null)
      return;
    for (let u = 1; u < e.length; u++)
      if (e[u] !== e[u - 1]) {
        if (o >= 0)
          return;
        o = u - 1;
      }
    let { ease: r } = this.options;
    /* @__PURE__ */ Wr(r) && (r = r[o]);
    const a = this.offsets(), l = (u) => this.startTime + (i + a[u] * this.totalDuration) / this.speed;
    if (o >= 0) {
      const u = /* @__PURE__ */ gn(r) ? Xt(r) : pc(r) ? zs[r] : Bs(r);
      return [
        l(o),
        l(o + 1),
        typeof u == "string" || Se(u(0), 0) && Se(u(1), 1) ? u : void 0
      ];
    }
  }
  /**
   * The timestamps between two timestamps where this reaches a
   * keyframe or starts a repeat, where it can turn or jump.
   */
  boundaries(e, s) {
    const { startTime: n, speed: i, resolvedDuration: o, options: r } = this, { delay: a = 0, repeat: l = 0, repeatDelay: u = 0, repeatType: c, type: d } = r, h = (d || Ot) === Ot ? this.offsets() : [0, 1], f = n + a / i, y = [];
    if (this.holdTime !== null || !(o > 0))
      return y;
    for (let g = Math.max(0, Math.floor((e - f) * i / o)); g <= l; g++) {
      const p = f + g * o / i;
      if (p > s)
        break;
      for (const x of h) {
        const C = p + (g % 2 && c && c !== "loop" ? 1 - x : x) * (o - u) / i;
        C > e && C < s && y.push(C);
      }
    }
    return y;
  }
  /**
   * The value at a timestamp, as a number.
   */
  numberAt(e) {
    return parseFloat(this.sampleAt(e, !0));
  }
  /**
   * Write the current value, and velocity, to the motion value.
   */
  sync() {
    const e = z.now(), s = this.sampleAt(e, !0);
    this.options.motionValue.setWithVelocity(this.holdTime === null ? this.sampleAt(e - os, !0) : s, s, os);
  }
  play() {
    this.isStopped || ((this.group || Sc(Ke(this.options))).tracks.add(this), super.play());
  }
  pause() {
    super.pause(), this.isAccelerated() && this.group.schedule(!1);
  }
  /**
   * JSAnimation finishes on its next tick, which only happens once the
   * group is on the main thread, so finish now. That includes an
   * animation that can't be accelerated but reached its end before the
   * group could move there.
   */
  complete() {
    super.complete();
    const { group: e } = this;
    e && !e.isJS && this.tick(z.now());
  }
  /**
   * Without a tick to rebase it, a held time still includes the delay,
   * so take it off here, as a JS animation does on its next tick.
   */
  get time() {
    return this.isAccelerated() ? /* @__PURE__ */ pt(kt(0, this.totalDuration, this.at(z.now()) - (this.options.delay || 0))) : super.time;
  }
  /**
   * Calls JSAnimation's setter directly, as `super.time =` is a slow
   * path in V8 and this runs for every animation of a seeked sequence.
   */
  set time(e) {
    (gi ?? (gi = Object.getOwnPropertyDescriptor(he.prototype, "time").set)).call(this, e);
  }
  /**
   * Scroll timelines set time every frame, so run these on the main
   * thread.
   */
  attachTimeline(e) {
    var s;
    return this.canAccelerate = !1, (s = this.group) == null || s.demote(!0), super.attachTimeline(e);
  }
}
let xe;
const bc = (t) => {
  xe || queueMicrotask(() => {
    const e = xe;
    xe = void 0, e.forEach((s) => s());
  }), (xe || (xe = [])).push(t);
};
function Sc(t) {
  const e = t.current, s = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map();
  let i = {}, o = [], r = /* @__PURE__ */ new Map(), a = [], l = !1, u = !1, c = !1, d = !1, h = -1 / 0, f, y = 1 / 0, g;
  const p = (S) => {
    for (const b of s)
      if (b.name === S)
        return !0;
  }, x = (S, b) => {
    const P = {};
    for (const A of S === void 0 ? Bt : o) {
      const V = n.get(A), F = S === void 0 ? Zt(t, A) : V ? V.sampleAt(b > S && !V.timing()[1] ? b : S) : i[A];
      F !== void 0 && (P[A] = F);
    }
    return P;
  }, C = (S, b) => {
    let P = "";
    for (const A in S) {
      const V = S[A];
      (!b || !Zs(A, V)) && (P += Xs(A, V) + " ");
    }
    return (b ? P.trim() : P) || "none";
  }, m = (S, b) => C(x(S, b)), M = (S = x()) => {
    e.style.transform = C(S, !0);
  }, R = (S) => {
    S.onfinish = S.oncancel = null, S.cancel();
  }, D = (S = !0) => {
    clearTimeout(f), y = 1 / 0, g = void 0, S && M(), a.forEach(({ animation: b }) => R(b)), a = [];
  }, v = (S, b) => new Animation(new KeyframeEffect(e, S, b)), T = (S, b, P = 1 / 0) => {
    const A = { animation: S, offset: b, end: P };
    S.startTime = z.now() + b, P < 1 / 0 && (S.onfinish = () => {
      A.isDone = !0, a.some((V) => V.end === 1 / 0) && (R(S), a = a.filter((V) => V !== A)), k.schedule(!1);
    }), S.oncancel = () => a.includes(A) && k.demote(), a.push(A);
  }, L = (S, b, P) => {
    const A = (F, N) => Math.abs(S(N) - S(F)), V = A(b, P);
    for (; P - b > 0.01; ) {
      const F = (b + P) / 2;
      A(b, F) > A(F, P) ? P = F : b = F;
    }
    return A(b, P) > V / 2 ? [b, P] : [];
  }, B = (S, b, P, A) => {
    const V = fi(b, P);
    if (A.length * 4 > V)
      return;
    let F;
    for (const I of S) {
      const W = I.numberAt(b), tt = (I.numberAt((b + P) / 2) - W) / (I.numberAt(P) - W);
      if (tt === tt) {
        if (F === void 0)
          F = tt;
        else if (!Se(tt, F))
          return;
      }
    }
    const N = pi(b, P, V).concat(A).sort(Cs), G = (I) => /* @__PURE__ */ zt(b, P, I);
    let j, q;
    for (const I of S) {
      const W = I.numberAt(b), tt = N.map((Ct) => I.numberAt(Ct) - W), Ht = tt[tt.length - 1], Ft = tt.some((Ct) => Math.abs(Ct) * Ao > Math.abs(Ht)) ? 0 : Ht, je = tt.map((Ct) => Ft ? Ct / Ft : Ct);
      if (Ft && !j)
        j = je, q = (Ct) => (I.numberAt(Ct) - W) / Ft;
      else if (je.some((Ct, ya) => !Se(Ct, Ft && j[ya])))
        return;
    }
    if (!j || j.every((I, W) => Se(I, G(N[W]))))
      return "linear";
    const J = [], X = (I, W = q(I)) => J.push(Me(W) + " " + Me(G(I) * 100) + "%");
    return j.forEach((I, W) => {
      W && Math.abs(I - j[W - 1]) > 0.2 && L(q, N[W - 1], N[W]).forEach((tt) => X(tt)), X(N[W], I);
    }), "linear(" + J + ")";
  }, $ = (S, b, P, A) => {
    const V = [b], F = [];
    let N = P, G = b;
    for (const I of S) {
      const W = I.tween();
      if ((W == null ? void 0 : W[2]) !== "linear") {
        const [tt, Ht] = I.timing(), [Ft, je] = W || [b, Ht ? P : tt];
        N = Math.min(N, Ft), G = Math.max(G, je), F.push(I);
      }
    }
    N = Math.max(b, N), G = Math.min(P, G);
    const j = (I, W) => F.every((tt) => !(Math.abs(tt.numberAt((I + W) / 2) - (tt.numberAt(I) + tt.numberAt(W)) / 2) > (tt.name.startsWith("scale") ? dc : cc))), q = (I, W, tt) => {
      if (W - I < 1 || j(I, W))
        V.push(W);
      else if (tt < 4)
        q(I, (I + W) / 2, tt + 1), q((I + W) / 2, W, tt + 1);
      else {
        for (const Ht of S)
          V.push(...L((Ft) => Ht.numberAt(Ft), I, W));
        V.push(W);
      }
    }, J = G > N ? pi(N, G, Math.ceil((G - N) / 100)) : [];
    J.push(P);
    for (const I of A)
      J.push(I, Math.min(I + 0.01, P));
    let X = b;
    for (const I of J.sort(Cs))
      I > X && q(X, I, 0), X = I;
    return V.sort(Cs);
  }, U = (S) => {
    let b;
    for (const P of S) {
      const A = P.tween();
      if (!A || b && (Math.abs(A[0] - b[0]) > 1 || Math.abs(A[1] - b[1]) > 1))
        return;
      b = [
        A[0],
        A[1],
        !b || A[2] === b[2] ? A[2] : void 0
      ];
    }
    return b;
  }, _ = (S, b, P, A, V = { fill: "both" }, F) => {
    const N = A ? [] : S.flatMap((X) => X.boundaries(b, P)), G = A || B(S, b, P, N), j = G ? [b, P] : $(S, b, P, N), q = j.map((X) => m(X, F));
    let J = { transform: q };
    return G || (J.offset = j.map((X) => /* @__PURE__ */ zt(b, P, X))), q.every((X) => X === q[0]) && (M(x(b, F)), J = null), v(J, {
      ...V,
      duration: P - b,
      easing: G || "linear"
    });
  }, Q = (S) => {
    const b = z.now() + S;
    b < y && (clearTimeout(f), y = b, f = setTimeout(() => {
      y = 1 / 0, k.schedule(!1);
    }, S));
  }, lt = (S) => {
    let b = S, P = 0, A = 0;
    const V = [], F = [], N = /* @__PURE__ */ new Set();
    n.clear(), r = /* @__PURE__ */ new Map();
    for (const j of s) {
      n.set(j.name, j);
      const [q, J] = j.timing(), X = q === 1 / 0;
      if (r.set(j, [j.at(S), j.speed, X]), !X) {
        if (j.speed < 0)
          return;
        if (J) {
          if (P) {
            const I = (q - A) / J;
            if (Math.abs(J - P) > 1 || Math.abs(I - Math.round(I)) * P > 1)
              return;
          } else
            P = J, A = q;
          F.push(j);
        } else
          N.add(q);
        V.push(j), b = Math.max(b, q);
      }
    }
    i = {}, o = Bt.filter((j) => {
      if (n.has(j))
        return !0;
      const q = i[j] = Zt(t, j);
      return q !== void 0 && !Zs(j, q);
    }), D(!1);
    const G = !P && U(V);
    try {
      if (b > S) {
        let j;
        if (G && G[1] > S) {
          const [q, J, X] = G;
          if (q - S > di)
            return V.forEach((I) => I.sync()), Q(g = q - S - di), !0;
          j = typeof X == "string" ? X : X ? mc(X, fi(q, J)) : B(V, q, J, []), j && T(_(V, q, J, j, {
            fill: "both",
            endDelay: b - J
          }), q - S, b - q);
        }
        j || T(_(V, S, b), 0, b - S), N.forEach((q) => q < b - 1 && T(v(null, { duration: q - S }), 0, q - S));
      }
      if (P) {
        const j = A + Math.floor((b - A) / P) * P;
        T(_(F, j, j + P, void 0, {
          iterations: 1 / 0,
          iterationStart: (b - j) / P,
          /**
           * It must not fill backwards over the finite part
           * that runs before it.
           */
          fill: "forwards"
        }, b), b - S);
      }
    } catch {
      return;
    }
    return a.length || D(), !0;
  }, vt = (S, b) => {
    let P, A = 0;
    for (const V of s) {
      const F = r.get(V);
      if (!F)
        return !1;
      const [N, G, j] = F, q = V.at(S), J = V.timing()[0] === 1 / 0;
      if (j) {
        if (J && (q === N || !a.length))
          continue;
        return !1;
      }
      const X = (q - N) / G, I = J ? 0 : V.speed / G;
      if (P === void 0)
        P = X, A = I;
      else if (Math.abs(X - P) > 1 || I !== A)
        return !1;
    }
    if (P === void 0)
      return !0;
    if (!a.length) {
      if (g === void 0 || b && A)
        return !1;
      if (A) {
        const V = (g - P) / A;
        if (V < 1)
          return !1;
        Q(V);
      }
      return !0;
    }
    for (const { offset: V, end: F, isDone: N } of a) {
      const G = P - V;
      if (F < 1 / 0 && (N ? G < F - 1 : G < 0 && (b || V <= 0) || G >= F))
        return !1;
    }
    for (const { animation: V, offset: F, isDone: N } of a) {
      if (N)
        continue;
      const G = P - F;
      A && V.updatePlaybackRate && V.playState === "running" && Math.abs(Number(V.currentTime) - G) < 20 ? V.playbackRate !== A && V.updatePlaybackRate(A) : A ? (V.playbackRate !== A && (V.playbackRate = A), V.startTime = S - G / A) : (V.startTime = null, V.currentTime = G);
    }
    return !0;
  }, Vt = () => s.size ? !1 : (c = !0, as(e) === k && fe.delete(e), k.isJS || D(), !0), xt = () => {
    const S = z.now();
    if (k.isJS || (k.isFinishing = !0, s.forEach((A) => {
      const [V, F] = A.timing();
      A.state === "running" && A.speed > 0 && !F && V <= S + 1 && (A.complete(), i[A.name] = Zt(t, A.name), r.has(A) || (l = !0));
    }), k.isFinishing = !1), u = !1, c || (s.forEach((A) => mi(A) && s.delete(A)), Vt()))
      return;
    for (const A of s)
      if (!A.canAccelerate)
        return k.demote(!0);
    k.isJS && (k.isJS = !1, l = !0, s.forEach((A) => A.stopJS()));
    const b = l, P = d;
    if (l = d = !1, b || !vt(S, P)) {
      if (P) {
        if (S - h < hc)
          return k.demote();
        h = S;
      }
      if (!lt(S))
        return k.demote();
    } else if (g !== void 0 && !P)
      return;
    s.forEach((A) => A.timing()[0] === 1 / 0 && A.sync());
  }, k = {
    tracks: s,
    isJS: !1,
    isFinishing: !1,
    schedule(S, b) {
      c || (l || (l = S), d || (d = !!b), u || (u = !0, et.isProcessing ? K.render(xt, !1, !0) : bc(xt)));
    },
    /**
     * End the group now, rather than when it next builds, so the
     * element's transform is the caller's again as soon as its last
     * animation is stopped.
     */
    release(S) {
      mi(S) && s.delete(S), Vt() || k.schedule(!0);
    },
    /**
     * An outside write. Rebuild once, but if it keeps happening, move
     * to the main thread.
     */
    check() {
      if (!k.isJS) {
        for (const S in i)
          if (Zt(t, S) !== i[S] && !p(S))
            return k.schedule(!0, !0);
      }
    },
    demote(S) {
      if (!(k.isJS || c))
        return s.forEach((b) => {
          b.isAccelerated() && b.sync(), S || (b.canAccelerate = !1);
        }), k.isJS = !0, r = /* @__PURE__ */ new Map(), D(), s.forEach((b) => {
          var P;
          return b.state === "running" && ((P = b.js) == null ? void 0 : P.start());
        }), !0;
    }
  };
  return fe.set(e, k), k;
}
class Tc extends Pn {
  constructor(e) {
    var l;
    super(), this.stop = () => {
      var u, c;
      this._animation && (this._animation.stop(), (u = this.stopTimeline) == null || u.call(this)), (c = this.keyframeResolver) == null || c.cancel();
    }, this.createdAt = z.now();
    const { keyframes: s, name: n, motionValue: i, element: o } = e, r = e;
    r.autoplay ?? (r.autoplay = !0), r.delay ?? (r.delay = 0), r.type ?? (r.type = "keyframes"), r.repeat ?? (r.repeat = 0), r.repeatDelay ?? (r.repeatDelay = 0), r.repeatType ?? (r.repeatType = "loop");
    const a = (o == null ? void 0 : o.KeyframeResolver) || En;
    this.keyframeResolver = new a(s, (u, c, d) => this.onKeyframesResolved(u, c, r, !d), n, i, o), (l = this.keyframeResolver) == null || l.scheduleResolve();
  }
  onKeyframesResolved(e, s, n, i) {
    var p, x;
    this.keyframeResolver = void 0;
    const { name: o, type: r, velocity: a, delay: l, isHandoff: u, onUpdate: c } = n;
    this.resolvedAt = z.now();
    const d = sc(e, o, r, a);
    d || ((Pt.instantAnimations || !l) && (c == null || c(Ce(e, n, s))), e[0] = e[e.length - 1], Hs(n), n.repeat = 0);
    const { onComplete: h } = n;
    n.finalKeyframe = s, n.keyframes = e, n.onComplete = () => {
      h == null || h(), this.notifyFinished();
    };
    const f = d && !u && rc(n), y = !f && gc(n);
    i && (f || y || this.resolvedAt !== this.createdAt) && (n.startTime ?? (n.startTime = lo(this.createdAt, this.resolvedAt)));
    let g;
    if (f) {
      n.element = (x = (p = n.motionValue) == null ? void 0 : p.owner) == null ? void 0 : x.current;
      try {
        g = new tc(n);
      } catch {
        g = new he(n);
      }
    } else y ? g = new xc(n) : g = new he(n);
    this.pendingTimeline && (this.stopTimeline = g.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = g;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(e, s) {
    return this.finished.finally(e).then(() => {
    });
  }
  /**
   * The value now, if the animation runs on the compositor.
   */
  liveValue() {
    var e, s;
    return (s = (e = this._animation) == null ? void 0 : e.liveValue) == null ? void 0 : s.call(e);
  }
  get animation() {
    var e;
    return this._animation || ((e = this.keyframeResolver) == null || e.resume(), Ku()), this._animation;
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(e) {
    this.animation.time = e;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(e) {
    this.animation.speed = e;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(e) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(e) : this.pendingTimeline = e, () => this.stop();
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    var e, s;
    (e = this._animation) == null || e.cancel(), (s = this.keyframeResolver) == null || s.cancel();
  }
}
function Po(t, e, s, n = 0, i = 1) {
  const o = Array.from(t).sort((u, c) => u.sortNodePosition(c)).indexOf(e), r = t.size, a = (r - 1) * n;
  return typeof s == "function" ? s(o, r) : i === 1 ? o * n : a - o * n;
}
const yi = 30, wc = (t) => !isNaN(parseFloat(t));
class Ac {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(e, s = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (n) => {
      const i = z.now();
      if (this.updatedAt !== i && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(n), this.current !== this.prev && (this.dirty(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(e), this.owner = s.owner;
  }
  setCurrent(e) {
    this.current = e, this.updatedAt = z.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = wc(this.current));
  }
  setPrevFrameValue(e = this.current) {
    this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(e) {
    return this.on("change", e);
  }
  on(e, s) {
    var n;
    return e === "change" ? this.onChangeSubscribe(s) : ((n = this.events)[e] || (n[e] = new ss())).add(s);
  }
  onChangeSubscribe(e) {
    const { events: s } = this;
    return !s.change && !this.changeSubscriber ? this.changeSubscriber = e : (s.change || (s.change = new ss(), s.change.add(this.changeSubscriber), this.changeSubscriber = void 0), s.change.add(e)), () => {
      var n;
      this.changeSubscriber === e ? this.changeSubscriber = void 0 : (n = s.change) == null || n.remove(e), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    K.read(() => {
      var e;
      !this.changeSubscriber && !((e = this.events.change) != null && e.getSize()) && this.stop();
    });
  }
  clearListeners() {
    this.changeSubscriber = void 0;
    for (const e in this.events)
      this.events[e].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(e, s) {
    this.passiveEffect = e, this.stopPassiveEffect = s;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(e) {
    this.passiveEffect ? this.passiveEffect(e, this.updateAndNotify) : this.updateAndNotify(e);
  }
  setWithVelocity(e, s, n) {
    this.set(s), this.prev = void 0, this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt - n;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(e, s = !0) {
    var n;
    s && (this.updatedAt = z.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, (n = this.stopPassiveEffect) == null || n.call(this);
  }
  dirty() {
    var n;
    const { current: e, changeSubscriber: s } = this;
    s ? s(e) : (n = this.events.change) == null || n.notify(e);
  }
  addDependent(e) {
    (this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(e);
  }
  removeDependent(e) {
    var s;
    (s = this.dependents) == null || s.delete(e);
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    var s, n;
    const e = (n = (s = this.animation) == null ? void 0 : s.liveValue) == null ? void 0 : n.call(s);
    return e === void 0 ? this.current : e;
  }
  /**
   * The value as last set. Unlike get(), this doesn't read an animation
   * running on the compositor, which renders the value itself.
   */
  getCurrent() {
    return this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const e = z.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > yi)
      return 0;
    const s = Math.min(this.updatedAt - this.prevUpdatedAt, yi);
    return /* @__PURE__ */ jr(parseFloat(this.current) - parseFloat(this.prevFrameValue), s);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   */
  start(e) {
    return new Promise((s) => this.run(e, s));
  }
  /**
   * As start(), without making a promise, for animations started
   * internally, which complete through their own controls.
   */
  run(e, s) {
    var o;
    this.stop(), this.hasAnimated = !0;
    let n = !1, i;
    i = e(() => {
      var r;
      n = !0, (r = this.events.animationComplete) == null || r.notify(), this.animation === i && (this.animation = void 0), s == null || s();
    }), n || (this.animation = i), (o = this.events.animationStart) == null || o.notify();
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    var e;
    this.animation && (this.animation.stop(), (e = this.events.animationCancel) == null || e.notify()), this.animation = void 0;
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    var e, s, n;
    (e = this.dependents) == null || e.clear(), (s = this.events.destroy) == null || s.notify(), this.clearListeners(), this.stop(), (n = this.stopPassiveEffect) == null || n.call(this);
  }
}
function pe(t, e) {
  return new Ac(t, e);
}
function Vo(t, e) {
  if (t != null && t.inherit && e) {
    const { inherit: s, ...n } = t;
    return { ...e, ...n };
  }
  return t;
}
function Rn(t, e) {
  const s = (t == null ? void 0 : t[e]) ?? (t == null ? void 0 : t.default) ?? t;
  return s !== t ? Vo(s, t) : s;
}
const Pc = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Vc = (t) => ({
  type: "spring",
  stiffness: 550,
  damping: t === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Cc = {
  type: "keyframes",
  duration: 0.8
}, Mc = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Ec = (t, { keyframes: e }) => e.length > 2 ? Cc : jt.has(t) ? t.startsWith("scale") ? Vc(e[1]) : Pc : Mc, Dc = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed",
  "out",
  "mixer"
]);
function kc(t) {
  for (const e in t)
    if (!Dc.has(e))
      return !0;
  return !1;
}
const Fn = (t, e, s, n = {}, i, o) => (r) => {
  const a = Rn(n, t) || {}, l = a.delay || n.delay || 0;
  let { elapsed: u = 0 } = n;
  u = u - /* @__PURE__ */ ct(l);
  const c = {
    keyframes: Array.isArray(s) ? s : [null, s],
    ease: "easeOut",
    velocity: e.getVelocity(),
    ...a,
    delay: -u,
    onUpdate: (h) => {
      e.set(h), a.onUpdate && a.onUpdate(h);
    },
    onComplete: () => {
      r(), a.onComplete && a.onComplete();
    },
    name: t,
    motionValue: e,
    element: o ? void 0 : i,
    hasOnUpdate: !!a.onUpdate
  };
  kc(a) || Object.assign(c, Ec(t, c)), c.duration && (c.duration = /* @__PURE__ */ ct(c.duration)), c.repeatDelay && (c.repeatDelay = /* @__PURE__ */ ct(c.repeatDelay)), c.from !== void 0 && (c.keyframes[0] = c.from);
  let d = !1;
  if ((c.type === !1 || c.duration === 0 && !c.repeatDelay) && (Hs(c), c.delay === 0 && (d = !0)), (Pt.instantAnimations || Pt.skipAnimations || i != null && i.shouldSkipAnimations || a.skipAnimations) && (d = !0, Hs(c), c.delay = 0), c.allowFlatten = !a.type && !a.ease, d && !o && e.get() !== void 0) {
    const h = Ce(c.keyframes, a);
    if (h !== void 0) {
      K.update(() => {
        c.onUpdate(h), c.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new he(c) : new Tc(c);
}, Rc = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Fc(t) {
  const e = Rc.exec(t);
  if (!e)
    return [,];
  const [, s, n, i] = e;
  return [`--${s ?? n}`, i];
}
function Ln(t, e, s = 1) {
  const [n, i] = Fc(t);
  if (!n)
    return;
  const o = window.getComputedStyle(e).getPropertyValue(n);
  if (o) {
    const r = o.trim();
    return dn(r) ? parseFloat(r) : r;
  }
  return fs(i) ? Ln(i, e, s + 1) : i;
}
function Lc(t) {
  const e = [{}, {}];
  return t == null || t.values.forEach((s, n) => {
    e[0][n] = s.get(), e[1][n] = s.getVelocity();
  }), e;
}
function Bc(t, e, s, n) {
  const i = (o) => typeof o == "function" ? o(s !== void 0 ? s : t.custom, ...Lc(n)) : o;
  return e = i(e), typeof e == "string" && (e = t.variants && t.variants[e]), i(e);
}
function ee(t, e, s) {
  return Bc(t.getProps(), e, s, t);
}
const Co = (t, e) => {
  var s;
  return e === "exit" ? (s = t.presenceContext) == null ? void 0 : s.custom : void 0;
}, Mo = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Bt
]), Ic = (t) => Array.isArray(t);
function Oc(t, e, s) {
  t.hasValue(e) ? t.getValue(e).set(s) : t.addValue(e, pe(s));
}
function jc(t) {
  return Ic(t) ? t[t.length - 1] || 0 : t;
}
function _c(t, e) {
  const s = ee(t, e);
  let { transitionEnd: n = {}, transition: i = {}, ...o } = s || {};
  o = { ...o, ...n };
  for (const r in o) {
    const a = jc(o[r]);
    Oc(t, r, a);
  }
}
const dt = (t) => !!(t && t.getVelocity);
function $c(t) {
  return !!(dt(t) && t.add);
}
function Js(t, e) {
  const s = t.getValue("willChange");
  if ($c(s))
    return s.add(e);
  if (!s && Pt.WillChange) {
    const n = new Pt.WillChange("auto");
    t.addValue("willChange", n), n.add(e);
  }
}
const Nc = "data-framer-appear-id";
function Eo(t) {
  return t.props[Nc];
}
const qc = typeof window < "u";
function Uc({ protectedKeys: t, needsAnimating: e }, s) {
  const n = s in t && !e[s];
  return e[s] = !1, n;
}
function Do(t, e, { delay: s = 0, transitionOverride: n, type: i } = {}) {
  var y, g;
  let { transition: o, transitionEnd: r, ...a } = e;
  const l = t.getDefaultTransition();
  o = o ? Vo(o, l) : l;
  const u = o == null ? void 0 : o.reduceMotion, c = o == null ? void 0 : o.skipAnimations;
  n && (o = n);
  const d = [], h = i && ((y = t.animationState) == null ? void 0 : y.getState()[i]), f = o == null ? void 0 : o.path;
  f && (f.animateValues ? f.animateValues((p) => t.getValue(p, t.latestValues[p] ?? 0), a, o, s, d) : (g = f.animateVisualElement) == null || g.call(f, t, a, o, s, d));
  for (const p in a) {
    const x = t.getValue(p, t.latestValues[p] ?? null), C = a[p];
    if (C === void 0 || h && Uc(h, p))
      continue;
    const m = {
      delay: s,
      ...Rn((h == null ? void 0 : h.out[p]) || o || {}, p)
    };
    c && (m.skipAnimations = !0);
    const M = x.get();
    if (M !== void 0 && !x.isAnimating() && !Array.isArray(C) && C === M && !m.velocity) {
      K.update(() => x.set(C));
      continue;
    }
    let R = !1;
    if (qc && window.MotionHandoffAnimation) {
      const T = Eo(t);
      if (T) {
        const L = window.MotionHandoffAnimation(T, p, K);
        L !== null && (m.startTime = L, R = !0);
      }
    }
    Js(t, p);
    const D = u ?? t.shouldReduceMotion;
    x.run(Fn(p, x, C, D && Mo.has(p) ? { type: !1 } : m, t, R));
    const v = x.animation;
    v && d.push(v);
  }
  if (r) {
    const p = () => K.update(() => {
      r && _c(t, r);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function Qs(t, e, s = {}) {
  const n = ee(t, e, Co(t, s.type)), i = s.transitionOverride || ((n == null ? void 0 : n.transition) ?? (t.getDefaultTransition() || {})), o = () => Promise.all(n ? Do(t, n, s) : []), r = (l = 0) => {
    const { variantChildren: u } = t, { delayChildren: c = 0, staggerChildren: d, staggerDirection: h } = i, f = [];
    return u == null || u.forEach((y) => {
      y.notify("AnimationStart", e), f.push(Qs(y, e, {
        ...s,
        delay: l + (typeof c == "function" ? 0 : c) + Po(u, y, c, d, h)
      }).then(() => y.notify("AnimationComplete", e)));
    }), Promise.all(f);
  }, { when: a } = i;
  return a ? a === "beforeChildren" ? o().then(() => r()) : r().then(o) : Promise.all([o(), r(s.delay)]);
}
function Gc(t, e, s = {}) {
  return t.notify("AnimationStart", e), (Array.isArray(e) ? Promise.all(e.map((i) => Qs(t, i, s))) : typeof e == "string" ? Qs(t, e, s) : Promise.all(Do(t, ee(t, e, s.custom), s))).then(() => {
    t.notify("AnimationComplete", e);
  });
}
const Kc = {
  test: (t) => t === "auto",
  parse: (t) => t
}, Wc = (t) => (e) => e.test(t), zc = [ve, E, Dt, Lt, _l, jl, Kc], vi = (t) => zc.find(Wc(t));
function Hc(t) {
  return typeof t == "number" ? t === 0 : t !== null ? t === "none" || t === "0" || hn(t) : !0;
}
const Yc = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Xc(t, e, s) {
  let n = 0, i;
  for (; n < t.length && !i; ) {
    const o = t[n];
    typeof o == "string" && !Yc.has(o) && Kl(o) && (i = t[n]), n++;
  }
  if (i && s)
    for (const o of e)
      t[o] !== i && (t[o] = Cn(s, i));
}
class Zc extends En {
  /**
   * Passes isAsync to the base constructor rather than setting it as a
   * class field, which would compile to a constructor that spreads
   * `arguments` into super(). That spread is slow in the interpreter,
   * and animate() constructs one resolver per value.
   */
  constructor(e, s, n, i, o) {
    super(e, s, n, i, o, !0);
  }
  /**
   * Keyframes that don't need reading from the DOM, or measuring,
   * resolve straight away rather than in the frame loop's batched read.
   */
  scheduleResolve() {
    if (this.canReadNow() && (this.readKeyframes(), !this.needsMeasurement))
      return this.complete();
    super.scheduleResolve();
  }
  canReadNow() {
    const { unresolvedKeyframes: e, element: s, motionValue: n } = this, i = e[0] ?? (n == null ? void 0 : n.get());
    if (!(s != null && s.current) || i === void 0)
      return !1;
    for (let o = 0; o < e.length; o++)
      if (vs(o ? e[o] : i))
        return !1;
    return !0;
  }
  readKeyframes() {
    const { unresolvedKeyframes: e, element: s, name: n } = this;
    if (!(s != null && s.current))
      return;
    super.readKeyframes();
    for (let c = 0; c < e.length; c++) {
      let d = e[c];
      if (typeof d == "string" && (d = d.trim(), fs(d))) {
        const h = Ln(d, s.current);
        h !== void 0 && (e[c] = h), c === e.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Mo.has(n) || e.length !== 2)
      return;
    const [i, o] = e;
    if (typeof i == "number" && typeof o == "number")
      return;
    const r = vi(i), a = vi(o), l = vs(i), u = vs(o);
    if (l !== u && Vs[n]) {
      this.needsMeasurement = !0;
      return;
    }
    if (r !== a)
      if (ii(r) && ii(a))
        for (let c = 0; c < e.length; c++) {
          const d = e[c];
          typeof d == "string" && (e[c] = parseFloat(d));
        }
      else Vs[n] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: e, name: s } = this, n = [];
    for (let i = 0; i < e.length; i++)
      (e[i] === null || Hc(e[i])) && n.push(i);
    n.length && Xc(e, n, s);
  }
  measure() {
    const { element: e, name: s } = this;
    return Vs[s](window.getComputedStyle(e.current), () => e.measureViewportBox());
  }
  measureInitialState() {
    var o;
    const { element: e, unresolvedKeyframes: s, name: n } = this;
    if (!(e != null && e.current))
      return;
    n === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), s[0] = this.measuredOrigin;
    const i = s[s.length - 1];
    i !== void 0 && ((o = this.motionValue) == null || o.jump(i, !1));
  }
  measureEndState() {
    var o;
    const { element: e, unresolvedKeyframes: s } = this;
    if (!(e != null && e.current))
      return;
    (o = this.motionValue) == null || o.jump(this.measuredOrigin, !1);
    const n = s.length - 1, i = s[n];
    s[n] = this.measure(), i !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = i), this.resolveNoneKeyframes();
  }
}
const Bn = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
];
function $t(t) {
  return Or(t) && "offsetHeight" in t && !("ownerSVGElement" in t);
}
function In(t) {
  return Or(t) && "ownerSVGElement" in t;
}
const ls = {};
function ms(t) {
  var e;
  return (e = ls.current) == null || e.add(t), t;
}
const gs = (t) => ls.current ? ls.current.bind(t) : t;
function On(t, e, s) {
  var n;
  if (t == null)
    return [];
  if (t instanceof EventTarget)
    return [t];
  if (typeof t == "string") {
    const i = e ? e.current : ((n = ls.current) == null ? void 0 : n.root) || document, o = (s == null ? void 0 : s[t]) ?? i.querySelectorAll(t);
    return o ? Array.from(o) : [];
  }
  return Array.from(t).filter((i) => i != null);
}
function ko(t) {
  return t.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
function jn(t, e, s) {
  const { style: n, vars: i, transformOrigin: o } = t;
  let r = !1, a = !1;
  for (const l in e) {
    const u = e[l];
    if (jt.has(l)) {
      r = !0;
      continue;
    } else if (yn(l)) {
      i[l] = u;
      continue;
    } else {
      const c = kn(u, Vn[l]);
      l.startsWith("origin") ? (a = !0, o[l] = c) : n[l] = c;
    }
  }
  if (e.transform || (r || s ? n.transform = lc(e, t.transform, s) : n.transform && (n.transform = "none")), a) {
    const { originX: l = "50%", originY: u = "50%", originZ: c = 0 } = o;
    n.transformOrigin = `${l} ${u} ${c}`;
  }
}
const Jc = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Qc = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function td(t, e, s = 1, n = 0, i = !0) {
  t.pathLength = 1;
  const o = i ? Jc : Qc;
  t[o.offset] = `${-n}`, t[o.array] = `${e} ${s}`;
}
const Ro = [
  "transform",
  "opacity",
  "clipPath",
  "filter",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Fo(t, {
  attrX: e,
  attrY: s,
  attrScale: n,
  pathLength: i,
  pathSpacing: o = 1,
  pathOffset: r = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, u, c) {
  if (jn(t, a, u), l) {
    t.style.viewBox && (t.attrs.viewBox = t.style.viewBox);
    return;
  }
  t.attrs = t.style, t.style = {};
  const { attrs: d, style: h } = t;
  for (const f of Ro)
    d[f] !== void 0 && (h[f] = d[f], delete d[f]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = (c == null ? void 0 : c.transformBox) ?? "fill-box", delete d.transformBox), e !== void 0 && (d.x = e), s !== void 0 && (d.y = s), n !== void 0 && (d.scale = n), i !== void 0 && td(d, i, o, r, !1);
}
function Lo({ top: t, left: e, right: s, bottom: n }) {
  return {
    x: { min: e, max: s },
    y: { min: t, max: n }
  };
}
function ed({ x: t, y: e }) {
  return { top: e.min, right: t.max, bottom: e.max, left: t.min };
}
function sd(t, e) {
  if (!e)
    return t;
  const s = e({ x: t.left, y: t.top }), n = e({ x: t.right, y: t.bottom });
  return {
    top: s.y,
    left: s.x,
    bottom: n.y,
    right: n.x
  };
}
function Ms(t) {
  return t === void 0 || t === 1;
}
function tn({ scale: t, scaleX: e, scaleY: s }) {
  return !Ms(t) || !Ms(e) || !Ms(s);
}
const me = [
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skewX",
  "skewY"
];
function _t(t) {
  return tn(t) || Io(t) || Bo(t);
}
function Bo(t) {
  return t.z || t.rotate || t.rotateX || t.rotateY || t.rotateZ || t.skewX || t.skewY;
}
function Io(t) {
  return xi(t.x) || xi(t.y);
}
function xi(t) {
  return t && t !== "0%";
}
function us(t, e, s) {
  const n = t - s, i = e * n;
  return s + i;
}
function bi(t, e, s, n, i) {
  return i !== void 0 && (t = us(t, i, n)), us(t, s, n) + e;
}
function en(t, e = 0, s = 1, n, i) {
  t.min = bi(t.min, e, s, n, i), t.max = bi(t.max, e, s, n, i);
}
function Oo(t, { x: e, y: s }) {
  en(t.x, e.translate, e.scale, e.originPoint), en(t.y, s.translate, s.scale, s.originPoint);
}
const Si = 0.999999999999, Ti = 1.0000000000001;
function nd(t, e, s, n = !1) {
  var a, l, u, c;
  const i = s.length;
  if (!i)
    return;
  e.x = e.y = 1;
  let o, r;
  for (let d = 0; d < i; d++)
    o = s[d], r = o.projectionDelta, ((l = (a = o.options.visualElement) == null ? void 0 : a.props.style) == null ? void 0 : l.display) !== "contents" && (n === !0 && o.options.layoutScroll && o.scroll && o !== o.root && (wt(t.x, -o.scroll.offset.x), wt(t.y, -o.scroll.offset.y)), r && (e.x *= r.x.scale, e.y *= r.y.scale, Oo(t, r)), n && (((u = n.path) == null ? void 0 : u[d]) || n) !== o && _t(o.latestValues) && We(t, o.latestValues, (c = o.layout) == null ? void 0 : c.layoutBox));
  e.x < Ti && e.x > Si && (e.x = 1), e.y < Ti && e.y > Si && (e.y = 1);
}
function wt(t, e) {
  t.min += e, t.max += e;
}
function wi(t, e, s, n, i = 0.5) {
  const o = H(t.min, t.max, i);
  en(t, e, s, o, n);
}
function Ai(t, e) {
  return typeof t == "string" ? parseFloat(t) / 100 * (e.max - e.min) : t;
}
function We(t, e, s) {
  const n = s ?? t;
  wi(t.x, Ai(e.x, n.x), e.scaleX, e.scale, e.originX), wi(t.y, Ai(e.y, n.y), e.scaleY, e.scale, e.originY);
}
function jo(t, e) {
  return Lo(sd(t.getBoundingClientRect(), e));
}
function id(t, e, s) {
  const n = jo(t, s), { scroll: i } = e;
  return i && (wt(n.x, i.offset.x), wt(n.y, i.offset.y)), n;
}
const rd = () => {
  var t, e;
  return {
    x: document.documentElement.scrollLeft || ((t = document.body) == null ? void 0 : t.scrollLeft) || 0,
    y: document.documentElement.scrollTop || ((e = document.body) == null ? void 0 : e.scrollTop) || 0
  };
}, { schedule: _o } = /* @__PURE__ */ to(queueMicrotask, !1);
function od(t, e, s) {
  const n = dt(t) ? t : pe(t);
  return n.run(Fn("", n, e, s)), n.animation;
}
const Ut = {};
function $o(t) {
  for (const e in t)
    Ut[e] = t[e], yn(e) && (Ut[e].isCSSVariable = !0);
}
function ad(t, e) {
  const s = z.now();
  t = gs(t);
  const n = ({ timestamp: i }) => {
    const o = i - s;
    o >= e && (ft(n), t(o - e));
  };
  return K.setup(n, !0), ms(() => ft(n));
}
function ld(t) {
  return t && typeof t == "object" && Object.prototype.hasOwnProperty.call(t, "current");
}
function ud(t) {
  return In(t) && t.tagName === "svg";
}
function Es(t) {
  return dt(t) ? t.get() : t;
}
const Pi = (t) => typeof t == "number" ? t : parseFloat(t), cd = Bn.length, Vi = (t) => typeof t == "number" || E.test(t);
function dd(t, e, s, n, i, o) {
  i ? (t.opacity = H(0, s.opacity ?? 1, hd(n)), t.opacityExit = H(e.opacity ?? 1, 0, fd(n))) : o && (t.opacity = H(e.opacity ?? 1, s.opacity ?? 1, n));
  for (let r = 0; r < cd; r++) {
    const a = Bn[r];
    let l = Ci(e, a), u = Ci(s, a);
    if (l === void 0 && u === void 0)
      continue;
    l || (l = 0), u || (u = 0), l === 0 || u === 0 || Vi(l) === Vi(u) ? (t[a] = Math.max(H(Pi(l), Pi(u), n), 0), (Dt.test(u) || Dt.test(l)) && (t[a] += "%")) : t[a] = u;
  }
  for (let r = 0; r < me.length; r++) {
    const a = me[r];
    (e[a] || s[a]) && (t[a] = H(e[a] || 0, s[a] || 0, n));
  }
}
function Ci(t, e) {
  return t[e] !== void 0 ? t[e] : t.borderRadius;
}
const hd = /* @__PURE__ */ No(0, 0.5, Gr), fd = /* @__PURE__ */ No(0.5, 0.95, mt);
function No(t, e, s) {
  return (n) => n < t ? 0 : n > e ? 1 : s(/* @__PURE__ */ zt(t, e, n));
}
const pd = (t, e, { x: s, y: n }) => {
  const i = t * t + e * e;
  return i < 1 ? 0 : -1e3 * (s * t + n * e) / i;
}, md = (t, e = 300) => {
  const s = kt(0.25, 2, e / 300), { stiffness: n, damping: i } = oo({
    ...t,
    duration: t.duration && /* @__PURE__ */ ct(t.duration)
  });
  return { ...t, stiffness: n, damping: i * Math.sqrt(s), mass: s };
};
function sn(t, e) {
  t.min = e.min, t.max = e.max;
}
function bt(t, e) {
  sn(t.x, e.x), sn(t.y, e.y);
}
function Mi(t, e) {
  t.translate = e.translate, t.scale = e.scale, t.originPoint = e.originPoint, t.origin = e.origin;
}
const qo = 1e-4, gd = 1 - qo, yd = 1 + qo, Uo = 0.01, vd = 0 - Uo, xd = 0 + Uo;
function ut(t) {
  return t.max - t.min;
}
function bd(t, e, s) {
  return Math.abs(t - e) <= s;
}
function Ei(t, e, s, n = 0.5) {
  t.origin = n, t.originPoint = H(e.min, e.max, t.origin), t.scale = ut(s) / ut(e), t.translate = H(s.min, s.max, t.origin) - t.originPoint, (t.scale >= gd && t.scale <= yd || isNaN(t.scale)) && (t.scale = 1), (t.translate >= vd && t.translate <= xd || isNaN(t.translate)) && (t.translate = 0);
}
function cs(t, e, s, n) {
  Ei(t.x, e.x, s.x, n == null ? void 0 : n.originX), Ei(t.y, e.y, s.y, n == null ? void 0 : n.originY);
}
function Di(t, e, s, n = 0) {
  const i = n ? H(s.min, s.max, n) : s.min;
  t.min = i + e.min, t.max = t.min + ut(e);
}
function Sd(t, e, s, n) {
  Di(t.x, e.x, s.x, n == null ? void 0 : n.x), Di(t.y, e.y, s.y, n == null ? void 0 : n.y);
}
function ki(t, e, s, n = 0) {
  const i = n ? H(s.min, s.max, n) : s.min;
  t.min = e.min - i, t.max = t.min + ut(e);
}
function ds(t, e, s, n) {
  ki(t.x, e.x, s.x, n == null ? void 0 : n.x), ki(t.y, e.y, s.y, n == null ? void 0 : n.y);
}
function Ri(t, e, s, n, i) {
  return t -= e, t = us(t, 1 / s, n), i !== void 0 && (t = us(t, 1 / i, n)), t;
}
function Td(t, e = 0, s = 1, n = 0.5, i, o = t, r = t) {
  if (Dt.test(e) && (e = parseFloat(e), e = H(r.min, r.max, e / 100) - r.min), typeof e != "number")
    return;
  let a = H(o.min, o.max, n);
  t === o && (a -= e), t.min = Ri(t.min, e, s, a, i), t.max = Ri(t.max, e, s, a, i);
}
function Fi(t, e, [s, n, i], o, r) {
  Td(t, e[s], e[n], e[i], e.scale, o, r);
}
const wd = ["x", "scaleX", "originX"], Ad = ["y", "scaleY", "originY"];
function Li(t, e, s, n) {
  Fi(t.x, e, wd, s == null ? void 0 : s.x, n == null ? void 0 : n.x), Fi(t.y, e, Ad, s == null ? void 0 : s.y, n == null ? void 0 : n.y);
}
const Bi = (t) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(t), Ii = Bi("applewebkit/") && !Bi("chrome/") ? Math.round : mt;
function Oi(t) {
  t.min = Ii(t.min), t.max = Ii(t.max);
}
function Pd(t) {
  Oi(t.x), Oi(t.y);
}
const ji = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Jt = () => ({
  x: ji(),
  y: ji()
}), _i = () => ({ min: 0, max: 0 }), ot = () => ({
  x: _i(),
  y: _i()
});
function $i(t) {
  return t.translate === 0 && t.scale === 1;
}
function Go(t) {
  return $i(t.x) && $i(t.y);
}
function Ni(t, e) {
  return t.min === e.min && t.max === e.max;
}
function Vd(t, e) {
  return Ni(t.x, e.x) && Ni(t.y, e.y);
}
function qi(t, e) {
  return Math.round(t.min) === Math.round(e.min) && Math.round(t.max) === Math.round(e.max);
}
function Ko(t, e) {
  return qi(t.x, e.x) && qi(t.y, e.y);
}
function Ui(t) {
  return ut(t.x) / ut(t.y);
}
function Gi(t, e) {
  return t.translate === e.translate && t.scale === e.scale && t.originPoint === e.originPoint;
}
class Cd {
  constructor() {
    this.members = [];
  }
  add(e) {
    cn(this.members, e);
    for (let s = this.members.length - 1; s >= 0; s--) {
      const n = this.members[s];
      if (n === e || n === this.lead || n === this.prevLead)
        continue;
      const i = n.instance;
      (!i || i.isConnected === !1) && !n.snapshot && (es(this.members, n), n.unmount());
    }
    e.scheduleRender();
  }
  remove(e) {
    if (es(this.members, e), e === this.prevLead && (this.prevLead = void 0), e === this.lead) {
      const s = this.members[this.members.length - 1];
      s && this.promote(s);
    }
  }
  relegate(e) {
    var s;
    for (let n = this.members.indexOf(e) - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i.isPresent !== !1 && ((s = i.instance) == null ? void 0 : s.isConnected) !== !1)
        return this.promote(i), !0;
    }
    return !1;
  }
  promote(e, s) {
    var i;
    const n = this.lead;
    if (e !== n && (this.prevLead = n, this.lead = e, e.show(), n)) {
      n.updateSnapshot(), e.scheduleRender();
      const { layoutDependency: o } = n.options, { layoutDependency: r } = e.options;
      (o === void 0 || o !== r) && (e.resumeFrom = n, s && (n.preserveOpacity = !0), n.snapshot && (e.snapshot = n.snapshot, e.snapshot.latestValues = n.animationValues || n.latestValues), (i = e.root) != null && i.isUpdating && (e.isLayoutDirty = !0)), e.options.crossfade === !1 && n.hide();
    }
  }
  exitAnimationComplete() {
    this.members.forEach((e) => {
      var s, n, i, o, r;
      (n = (s = e.options).onExitComplete) == null || n.call(s), (r = (i = e.resumingFrom) == null ? void 0 : (o = i.options).onExitComplete) == null || r.call(o);
    });
  }
  scheduleRender() {
    this.members.forEach((e) => e.instance && e.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    var e;
    (e = this.lead) != null && e.snapshot && (this.lead.snapshot = void 0);
  }
}
function Ki(t, e) {
  return e.max === e.min ? 0 : t / (e.max - e.min) * 100;
}
const Mt = {
  correct: (t, e) => {
    if (!e.target)
      return t;
    if (typeof t == "string")
      if (E.test(t))
        t = parseFloat(t);
      else
        return t;
    const s = Ki(t, e.target.x), n = Ki(t, e.target.y);
    return `${s}% ${n}%`;
  }
}, Wo = {
  correct: (t, { treeScale: e, projectionDelta: s }) => {
    const n = t, i = gt.parse(t);
    if (i.length > 5)
      return n;
    const o = gt.createTransformer(t), r = typeof i[0] != "number" ? 1 : 0, a = s.x.scale * e.x, l = s.y.scale * e.y;
    i[0 + r] /= a, i[1 + r] /= l;
    const u = H(a, l, 0.5);
    return typeof i[2 + r] == "number" && (i[2 + r] /= u), typeof i[3 + r] == "number" && (i[3 + r] /= u), o(i);
  }
}, Md = {
  borderRadius: /* @__PURE__ */ Object.assign({}, Mt, {
    applyTo: /* @__PURE__ */ Bn.slice()
  }),
  borderTopLeftRadius: Mt,
  borderTopRightRadius: Mt,
  borderBottomLeftRadius: Mt,
  borderBottomRightRadius: Mt,
  boxShadow: Wo
};
function Ed(t, e, s) {
  let n = "";
  const i = t.x.translate / e.x, o = t.y.translate / e.y, r = (s == null ? void 0 : s.z) || 0;
  (i || o || r) && (n = `translate3d(${i}px, ${o}px, ${r}px) `);
  let a = "";
  if (s) {
    const { transformPerspective: l } = s;
    l && (n = `perspective(${l}px) ${n}`);
    for (let u = 0; u < me.length; u++) {
      const c = me[u], d = s[c];
      d && (a += `${c}(${d}deg) `), !u && s.pathRotation && (a += `rotate(${s.pathRotation}deg) `);
    }
  }
  if (a) {
    (e.x !== 1 || e.y !== 1) && (n += `scale(${1 / e.x}, ${1 / e.y}) `), n += a;
    const l = t.x.scale * e.x, u = t.y.scale * e.y;
    (l !== 1 || u !== 1) && (n += `scale(${l}, ${u})`);
  } else t.x.scale !== 1 || t.y.scale !== 1 ? n += `scale(${t.x.scale}, ${t.y.scale})` : !n && (e.x !== 1 || e.y !== 1) && (n = "scale(1, 1)");
  return n || "none";
}
function Tt(t) {
  return [t("x"), t("y")];
}
const Dd = (t, e) => t.depth - e.depth;
class kd {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(e) {
    cn(this.children, e), this.isDirty = !0;
  }
  remove(e) {
    es(this.children, e), this.isDirty = !0;
  }
  forEach(e) {
    this.isDirty && this.children.sort(Dd), this.isDirty = !1, this.children.forEach(e);
  }
}
const ze = {
  /**
   * Global flag as to whether the tree has animated since the last time
   * we resized the window
   */
  hasAnimatedSinceResize: !0,
  /**
   * We set this to true once, on the first update. Any nodes added to the tree beyond that
   * update will be given a `data-projection-id` attribute.
   */
  hasEverUpdated: !1
}, Wi = ["z", "skew", "skewZ"], Rd = 1e3;
let Fd = 0;
function zi(t, e, s, n) {
  const { latestValues: i } = e;
  i[t] && (s[t] = i[t], e.setStaticValue(t, 0), n && (n[t] = 0));
}
const Ds = (t) => {
  var e;
  return t.instance && ((e = fe.get(t.instance)) == null ? void 0 : e.demote()) && t.resetSkewAndRotation();
};
function zo(t) {
  if (t.hasCheckedOptimisedAppear = !0, t.root === t)
    return;
  const { visualElement: e } = t.options;
  if (!e)
    return;
  const s = Eo(e);
  if (window.MotionHasOptimisedAnimation(s, "transform")) {
    const { layout: i, layoutId: o } = t.options;
    window.MotionCancelOptimisedAnimation(s, "transform", K, !(i || o));
  }
  const { parent: n } = t;
  n && !n.hasCheckedOptimisedAppear && zo(n);
}
function Ho(t) {
  if (t)
    return t.options.allowProjection !== !1 ? t.projection : Ho(t.parent);
}
function Yo({ attachResizeListener: t, defaultParent: e, measureScroll: s, checkIsScrollRoot: n, resetTransform: i }) {
  return Object.assign(Ut, {
    ...Md,
    ...Ut
  }), class {
    /**
     * Create the projection node of a `motion` component's VisualElement,
     * from its props. This runs while the component renders, before its
     * children. It's here rather than in the component so React
     * bundles only include it with the features that supply a
     * ProjectionNode. Vanilla bundles that use the projection node
     * (drag(), animateLayout()) include it too, as a class static
     * can't be tree-shaken.
     */
    static create(r, a, l) {
      var m;
      const { layoutId: u, layout: c, drag: d, dragConstraints: h, layoutScroll: f, layoutRoot: y, layoutAnchor: g, layoutCrossfade: p } = a, x = r.projection = new this(r.latestValues, a["data-framer-portal-id"] ? void 0 : Ho(r.parent));
      x.setOptions({
        layoutId: u,
        layout: c,
        alwaysMeasureLayout: !!d || h && ld(h),
        visualElement: r,
        /**
         * TODO: Update options in an effect. This could be tricky as it'll be too late
         * to update by the time layout animations run.
         * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
         * ensuring it gets called if there's no potential layout animations.
         *
         */
        animationType: typeof c == "string" ? c : "both",
        initialPromotionConfig: l,
        crossfade: p,
        layoutScroll: f,
        layoutRoot: y,
        layoutAnchor: g
      });
      const C = (m = x.getStack()) == null ? void 0 : m.lead;
      C && !x.root.isUpdateBlocked() && (C.willUpdate(), C.scheduleCheckAfterUnmount());
    }
    constructor(r = {}, a = e == null ? void 0 : e()) {
      this.id = Fd++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Id), this.nodes.forEach(Gd), this.nodes.forEach(Kd), this.nodes.forEach(Od);
      }, this.resolvedRelativeTargetAt = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = r, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new kd());
    }
    addEventListener(r, a) {
      return this.eventHandlers.has(r) || this.eventHandlers.set(r, new ss()), this.eventHandlers.get(r).add(a);
    }
    notifyListeners(r, ...a) {
      var l;
      (l = this.eventHandlers.get(r)) == null || l.notify(...a);
    }
    hasListeners(r) {
      return this.eventHandlers.has(r);
    }
    /**
     * Lifecycles
     */
    mount(r) {
      var c;
      if (this.instance)
        return;
      this.isSVG = In(r) && !ud(r), this.instance = r;
      const { layoutId: a, layout: l, visualElement: u } = this.options;
      if (u && !u.current && u.mount(r), this.root.nodes.add(this), (c = this.parent) == null || c.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), t) {
        let d, h = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        K.read(() => {
          h = window.innerWidth;
        }), t(r, () => {
          const y = window.innerWidth;
          y !== h && (h = y, this.root.updateBlockedByResize = !0, d == null || d(), d = ad(f, 250), ze.hasAnimatedSinceResize && (ze.hasAnimatedSinceResize = !1, this.nodes.forEach(Xi)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.addLayoutListener();
    }
    /**
     * Only register the layout animation handler if this node requires
     * layout animation. This is called on mount, and again whenever options
     * change, as `layout` or `layoutId` may be enabled after mount.
     */
    addLayoutListener() {
      const { layoutId: r, layout: a, visualElement: l, animate: u } = this.options;
      !this.instance || this.hasLayoutListener || u === !1 || !l || !(r || a) || (this.hasLayoutListener = !0, this.addEventListener("didUpdate", ({ delta: c, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: f }) => {
        var m, M;
        if (this.isAnimationBlocked) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const y = this.options.transition || l.getDefaultTransition() || Zd, { onLayoutAnimationStart: g, onLayoutAnimationComplete: p } = l.getProps(), x = !this.targetLayout || !Ko(this.targetLayout, f), C = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || C || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const R = {
            ...Rn(y, "layout"),
            onPlay: g,
            onComplete: p
          };
          (l.shouldReduceMotion || this.options.layoutRoot) && (R.delay = 0, R.type = !1), this.startAnimation(R), this.setAnimationOrigin(c, C, R.path);
        } else
          d || Xi(this), this.isLead() && ((M = (m = this.options).onExitComplete) == null || M.call(m));
        this.targetLayout = f;
      }));
    }
    unmount() {
      var r, a;
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this), (r = this.getStack()) == null || r.remove(this), (a = this.parent) == null || a.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), this.hasLayoutListener = !1, ft(this.updateProjection);
    }
    // only on the root
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    // Note: currently only running on root node
    startUpdate() {
      var r;
      this.isUpdateBlocked() || (this.isUpdating = !0, (r = this.nodes) == null || r.forEach(Wd), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: r } = this.options;
      return r && r.getProps().transformTemplate;
    }
    willUpdate(r = !0) {
      var c, d;
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        (d = (c = this.options).onExitComplete) == null || d.call(c);
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && zo(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      Ds(this), this.isLayoutDirty = !0;
      for (let h = 0; h < this.path.length; h++) {
        const f = this.path[h];
        f.shouldResetTransform = !0, Ds(f), (typeof f.latestValues.x == "string" || typeof f.latestValues.y == "string") && (f.isLayoutDirty = !0), f.updateScroll("snapshot"), f.options.layoutRoot && f.willUpdate(!1), f.isAnimationBlocked && (f.dragSnapshot || (f.dragSnapshot = f.measure()), this.dragAncestor = f);
      }
      const { layoutId: a, layout: l } = this.options;
      if (a === void 0 && !l)
        return;
      const u = this.getTransformTemplate();
      this.prevTransformTemplateValue = u ? u(this.latestValues, "") : void 0, this.updateSnapshot(), r && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(_d), this.nodes.forEach(Hi);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Yi);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Nd), this.nodes.forEach(qd), this.nodes.forEach(Ud), this.nodes.forEach(Ld), this.nodes.forEach(Bd)) : this.nodes.forEach(Yi), this.clearAllSnapshots();
      const a = z.now();
      et.delta = kt(0, 1e3 / 60, a - et.timestamp), et.timestamp = a, et.isProcessing = !0, Ts.update.process(et), Ts.preRender.process(et), Ts.render.process(et), et.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, _o.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(jd), this.sharedNodes.forEach((r, a) => r.members.length ? r.removeLeadSnapshot() : this.sharedNodes.delete(a));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, K.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      K.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      var r, a, l;
      if (!(this.snapshot || !this.instance) && (this.snapshot = this.measure(), this.snapshot && !ut(this.snapshot.measuredBox.x) && !ut(this.snapshot.measuredBox.y) && (this.snapshot = void 0), this.snapshot)) {
        const { visualElement: u } = this.options, c = ((r = this.currentAnimation) == null ? void 0 : r.state) === "running", d = c && this.animationEdges;
        c && this.relativeTarget && (this.snapshot.relativeVelocity = ((a = this.relativeVelocity) == null ? void 0 : a.slice()) || []);
        const h = d && ((l = this.motionValue) == null ? void 0 : l.getVelocity()) || 0, f = [0, 1, 2, 3, 4, 5].map((y) => {
          var g;
          return (y < 4 ? d && (this.edgeValues ? this.edgeVelocity(y) : -d[y] * h / 1e3) : (g = u == null ? void 0 : u.getValue(y < 5 ? "x" : "y")) == null ? void 0 : g.getVelocity()) || 0;
        });
        f.some(Boolean) && (this.snapshot.velocity = f);
      }
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const r = this.layout;
      this.layout = this.measure(!1), this.layoutCorrected || (this.layoutCorrected = ot()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: a } = this.options;
      a == null || a.notify("LayoutMeasure", this.layout.layoutBox, r == null ? void 0 : r.layoutBox);
    }
    updateScroll(r = "measure") {
      const { scroll: a, instance: l } = this, { animationId: u } = this.root;
      if (this.options.layoutScroll && l && !(a && a.animationId === u && a.phase === r)) {
        const c = n(l);
        this.scroll = {
          animationId: u,
          phase: r,
          isRoot: c,
          offset: s(l),
          wasRoot: a ? a.isRoot : c
        };
      }
    }
    resetTransform() {
      if (!i)
        return;
      const r = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout;
      r && Ds(this);
      const a = this.projectionDelta && !Go(this.projectionDelta), l = this.getTransformTemplate(), u = l ? l(this.latestValues, "") : void 0, c = u !== this.prevTransformTemplateValue;
      r && this.instance && (a || _t(this.latestValues) || c) && (i(this.instance, u), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(r = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return r && (l = this.removeTransform(l)), Pd(l), {
        animationId: this.root.animationId,
        measuredBox: a,
        layoutBox: l,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      var u;
      const { visualElement: r } = this.options;
      if (!r)
        return ot();
      const a = r.measureViewportBox();
      if (!(((u = this.scroll) == null ? void 0 : u.wasRoot) || this.path.some(Jd))) {
        const { scroll: c } = this.root;
        c && (wt(a.x, c.offset.x), wt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(r) {
      var l;
      const a = ot();
      if (bt(a, r), (l = this.scroll) != null && l.wasRoot)
        return a;
      for (let u = 0; u < this.path.length; u++) {
        const c = this.path[u], { scroll: d, options: h } = c;
        c !== this.root && d && h.layoutScroll && (d.wasRoot && bt(a, r), wt(a.x, d.offset.x), wt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(r, a = !1, l, u, c = 0) {
      var h, f;
      const d = l || ot();
      bt(d, r);
      for (let y = c; y < this.path.length; y++) {
        const g = this.path[y];
        !a && g.options.layoutScroll && g.scroll && g !== g.root && (wt(d.x, -g.scroll.offset.x), wt(d.y, -g.scroll.offset.y)), _t(g.latestValues) && We(d, g.latestValues, (h = g.layout) == null ? void 0 : h.layoutBox);
      }
      return !u && _t(this.latestValues) && We(d, this.latestValues, (f = this.layout) == null ? void 0 : f.layoutBox), d;
    }
    removeTransform(r) {
      var l;
      const a = ot();
      bt(a, r);
      for (let u = 0; u < this.path.length; u++) {
        const c = this.path[u];
        if (!_t(c.latestValues))
          continue;
        let d;
        c.instance && (tn(c.latestValues) && c.updateSnapshot(), d = ot(), bt(d, c.measurePageBox())), Li(a, c.latestValues, (l = c.snapshot) == null ? void 0 : l.layoutBox, d);
      }
      return _t(this.latestValues) && Li(a, this.latestValues), a;
    }
    setTargetDelta(r) {
      this.targetDelta = r, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(r) {
      this.options = {
        ...this.options,
        ...r,
        crossfade: r.crossfade !== void 0 ? r.crossfade : !0
      }, this.addLayoutListener();
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== et.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(r = !1) {
      var f;
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(r || l && this.isSharedProjectionDirty || this.isProjectionDirty || (f = this.parent) != null && f.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: c, layoutId: d } = this.options;
      if (!this.layout || !(c || d))
        return;
      this.resolvedRelativeTargetAt = et.timestamp;
      const h = this.getClosestProjectingParent();
      !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ot(), this.targetWithTransforms = ot()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Sd(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target, !0) : bt(this.target, this.layout.layoutBox), Oo(this.target, this.targetDelta)) : bt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && (!h.resumingFrom == !this.resumingFrom || /**
       * Shared layout animations within a layoutRoot
       * animate relative to it.
       */
      h.options.layoutRoot && !h.resumingFrom) && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || tn(this.parent.latestValues) || Io(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(r, a, l) {
      this.relativeParent = r, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ot(), this.relativeTargetOrigin = ot(), ds(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), bt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var y, g;
      const r = this.getLead(), a = !!this.resumingFrom || this !== r;
      let l = !0;
      if ((this.isProjectionDirty || (y = this.parent) != null && y.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === et.timestamp && (l = !1), l)
        return;
      const { layout: u, layoutId: c } = this.options;
      if (this.isTreeAnimating = !!((g = this.parent) != null && g.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(u || c))
        return;
      bt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      nd(this.layoutCorrected, this.treeScale, this.path, a && (r.relativeTarget && !r.relativeParent.resumingFrom ? r.relativeParent : !0)), r.layout && !r.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (r.target = r.layout.layoutBox, r.targetWithTransforms = ot());
      const { target: f } = r;
      if (!f) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Mi(this.prevProjectionDelta.x, this.projectionDelta.x), Mi(this.prevProjectionDelta.y, this.projectionDelta.y)), cs(this.projectionDelta, this.layoutCorrected, f, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !Gi(this.projectionDelta.x, this.prevProjectionDelta.x) || !Gi(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", f));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(r = !0) {
      var a, l;
      (a = this.options.visualElement) == null || a.scheduleRender(), r && ((l = this.getStack()) == null || l.scheduleRender()), this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = Jt(), this.projectionDelta = Jt(), this.projectionDeltaWithTransform = Jt();
    }
    setAnimationOrigin(r, a = !1, l) {
      var T, L;
      const u = this.snapshot, c = u ? u.latestValues : {}, d = { ...this.latestValues }, h = Jt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const f = ot(), y = (u == null ? void 0 : u.source) !== ((T = this.layout) == null ? void 0 : T.source), g = this.getStack(), p = !g || g.members.length <= 1, x = !!(y && !p && this.options.crossfade === !0 && !this.path.some(Xd));
      this.animationProgress = 0;
      let C;
      const m = l == null ? void 0 : l.interpolateProjection(r), M = (L = this.layout) == null ? void 0 : L.layoutBox;
      let R = M && [M.x.min, M.x.max, M.y.min, M.y.max].map((B, $) => {
        const { translate: U, scale: _, originPoint: Q } = r[$ < 2 ? "x" : "y"];
        return (B - Q) * (_ - 1) + U;
      });
      R != null && R.every(isFinite) || (R = void 0), this.animationEdges = R, this.edgeValues = this.startVelocity = this.impulse = this.relativeVelocity = this.relativeStart = void 0;
      const D = u == null ? void 0 : u.velocity, v = (u == null ? void 0 : u.relativeVelocity) || D;
      if (v != null && v.slice(0, 4).some(Boolean) && this.getClosestProjectingParent() && (this.relativeStart = v), D && R) {
        const B = D.slice(0, 4).map(($, U) => $ + (y ? D[4 + (U >> 1)] : 0));
        B.some(Boolean) && (this.startVelocity = m ? pd(r.x.translate, r.y.translate, { x: (B[0] + B[1]) / 2, y: (B[2] + B[3]) / 2 }) : B);
      }
      this.mixTargetDelta = (B) => {
        const $ = B / 1e3, U = m == null ? void 0 : m($), _ = this.edgeValues;
        for (let Q = 0; Q < 2; Q++) {
          const lt = Q ? "y" : "x";
          _ ? zd(h[lt], r[lt], this.layout.layoutBox[lt], _[Q * 2], _[Q * 2 + 1]) : Hd(h[lt], r[lt], $);
        }
        if (U && (h.x.translate = U.x, h.y.translate = U.y), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout) {
          ds(f, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0);
          const Q = this.relativeTargetOrigin, lt = f;
          if (Yd(this.relativeTarget, Q, lt, $), this.isSpringLayout) {
            const vt = this.relativeTarget, Vt = this.impulse || 0, xt = this.relativeStart, k = z.now(), S = (k - this.relativeTime) / 1e3;
            this.relativeTime = k;
            const b = this.relativeVelocity || (this.relativeVelocity = [0, 0, 0, 0]);
            for (let P = 0; P < 4; P++) {
              const A = P < 2 ? "x" : "y", V = P & 1 ? "max" : "min";
              xt && (vt[A][V] += xt[P] * Vt), C && S > 0 && (b[P] = (vt[A][V] - C[A][V]) / S);
            }
          }
          C && Vd(this.relativeTarget, C) && (this.isProjectionDirty = !1), C || (C = ot()), bt(C, this.relativeTarget);
        }
        y && (this.animationValues = d, dd(d, c, this.latestValues, $, x, p)), (U == null ? void 0 : U.rotate) !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = U.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = $;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(r) {
      var l, u, c;
      this.notifyListeners("animationStart");
      const a = this.isSpringLayout = r.type === "spring";
      (l = this.currentAnimation) == null || l.stop(), (c = (u = this.resumingFrom) == null ? void 0 : u.currentAnimation) == null || c.stop(), this.resumingFrom && (this.resumingFrom.edgeValues = void 0), this.pendingAnimation && (ft(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = K.update(() => {
        var g;
        ze.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = pe(0)), this.motionValue.jump(0, !1);
        const d = this.startVelocity;
        this.startVelocity = void 0;
        let h = r, f = 0;
        if (a) {
          if (r.mass === "auto") {
            const x = (g = this.layout) == null ? void 0 : g.layoutBox;
            h = md(r, x && Math.sqrt(ut(x.x) * ut(x.y)));
          }
          const p = this.relativeStart;
          if ((d || p) && !r.repeat)
            if (typeof d == "number")
              f = d;
            else {
              const x = d && this.animationEdges;
              h = {
                ...h,
                type: (C) => {
                  const m = [
                    C.velocity,
                    ...d || []
                  ].map((T, L) => is({
                    ...C,
                    keyframes: L ? [x[L - 1], 0] : C.keyframes,
                    velocity: T
                  })), M = m.length;
                  p && m.push(is({
                    ...C,
                    keyframes: [0, 0],
                    velocity: 1e3,
                    restDelta: 0.5,
                    restSpeed: 5
                  }));
                  let R = 0;
                  const D = [], v = {
                    calculatedDuration: null,
                    next: (T) => {
                      R = T;
                      const L = m[0].next(T);
                      let B = L.done;
                      for (let $ = 1; $ < m.length; $++) {
                        const { value: U, done: _ } = m[$].next(T);
                        $ < M ? D[$ - 1] = U : this.impulse = U / 1e3, B = B && _;
                      }
                      return x && (this.edgeValues = D), L.done = B, L;
                    }
                  };
                  return v.calculatedDuration = ps(v), v.next(0), this.edgeVelocity = (T) => m[T + 1].velocity(R), v;
                }
              };
            }
        }
        const y = od(this.motionValue, [0, 1e3], {
          ...h,
          velocity: f,
          isSync: !0,
          onUpdate: (p) => {
            this.mixTargetDelta(p), r.onUpdate && r.onUpdate(p);
          },
          onComplete: () => {
            r.onComplete && r.onComplete(), this.completeAnimation();
          }
        });
        this.currentAnimation = y, Du(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const r = this.getStack();
      r && r.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = this.edgeValues = this.edgeVelocity = this.impulse = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      var r;
      this.currentAnimation && (this.edgeValues = this.impulse = void 0, (r = this.mixTargetDelta) == null || r.call(this, Rd), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const r = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: u } = r;
      let { target: c } = r;
      if (!(!a || !c || !l)) {
        if (this !== r && this.layout && l && Xo(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          const { layoutBox: d } = this.layout, h = c;
          c = this.target || ot(), Ji(c.x, h.x, d.x), Ji(c.y, h.y, d.y);
        }
        bt(a, c), We(a, u), cs(this.projectionDeltaWithTransform, this.layoutCorrected, a, u);
      }
    }
    registerSharedNode(r, a) {
      this.sharedNodes.has(r) || this.sharedNodes.set(r, new Cd()), this.sharedNodes.get(r).add(a);
      const u = a.options.initialPromotionConfig;
      a.promote({
        transition: u == null ? void 0 : u.transition,
        preserveFollowOpacity: u != null && u.shouldPreserveFollowOpacity ? u.shouldPreserveFollowOpacity(a) : void 0
      });
    }
    isLead() {
      const r = this.getStack();
      return r ? r.lead === this : !0;
    }
    getLead() {
      var a;
      const { layoutId: r } = this.options;
      return r ? ((a = this.getStack()) == null ? void 0 : a.lead) || this : this;
    }
    getPrevLead() {
      var a;
      const { layoutId: r } = this.options;
      return r ? (a = this.getStack()) == null ? void 0 : a.prevLead : void 0;
    }
    getStack() {
      const { layoutId: r } = this.options;
      if (r)
        return this.root.sharedNodes.get(r);
    }
    promote({ needsReset: r, transition: a, preserveFollowOpacity: l } = {}) {
      var u;
      (u = this.getStack()) == null || u.promote(this, l), r && (this.projectionDelta = void 0, this.needsReset = !0), a && this.setOptions({ transition: a });
    }
    relegate() {
      var r;
      return ((r = this.getStack()) == null ? void 0 : r.relegate(this)) || !1;
    }
    resetSkewAndRotation() {
      const { visualElement: r } = this.options;
      if (!r)
        return;
      const { latestValues: a } = r;
      if (!Bo(a))
        return;
      const l = {};
      for (let u = 0; u < Wi.length; u++)
        zi(Wi[u], r, l, this.animationValues);
      for (let u = 0; u < me.length; u++)
        zi(me[u], r, l, this.animationValues);
      r.render();
      for (const u in l)
        r.setStaticValue(u, l[u]), this.animationValues && (this.animationValues[u] = l[u]);
      r.scheduleRender();
    }
    applyProjectionStyles(r, a) {
      if (!this.instance || this.isSVG)
        return;
      const l = this.getLead();
      if (!this.isVisible && l !== this) {
        r.visibility = "hidden";
        return;
      }
      const u = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, r.visibility = "", r.opacity = "", r.pointerEvents = Es(a == null ? void 0 : a.pointerEvents) || "", r.transform = u ? u(this.latestValues, "") : "none";
        return;
      }
      if (!this.projectionDelta || !this.layout || !l.target) {
        (this.options.layoutId || this.needsShow) && (this.needsShow = !1, r.visibility = "", r.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, r.pointerEvents = Es(a == null ? void 0 : a.pointerEvents) || ""), this.hasProjected && !_t(this.latestValues) && (r.transform = u ? u({}, "") : "none", this.hasProjected = !1);
        return;
      }
      r.visibility = "";
      const c = l.animationValues || l.latestValues;
      this.applyTransformsToTarget();
      let d = Ed(this.projectionDeltaWithTransform, this.treeScale, c);
      u && (d = u(c, d)), r.transform = d;
      const { x: h, y: f } = this.projectionDelta;
      r.transformOrigin = `${h.origin * 100}% ${f.origin * 100}% 0`, l.animationValues ? r.opacity = l === this ? c.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : c.opacityExit : r.opacity = l === this ? c.opacity !== void 0 ? c.opacity : "" : c.opacityExit !== void 0 ? c.opacityExit : 0;
      for (const y in Ut) {
        if (c[y] === void 0)
          continue;
        const { correct: g, applyTo: p, isCSSVariable: x } = Ut[y], C = d === "none" ? c[y] : g(c[y], l);
        if (p) {
          const m = p.length;
          for (let M = 0; M < m; M++)
            r[p[M]] = C;
        } else
          x ? this.options.visualElement.renderState.vars[y] = C : r[y] = C;
      }
      this.options.layoutId && (r.pointerEvents = l === this ? Es(a == null ? void 0 : a.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = this.dragSnapshot = this.dragAncestor = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((r) => {
        var a;
        return (a = r.currentAnimation) == null ? void 0 : a.stop();
      }), this.root.nodes.forEach(Hi), this.root.sharedNodes.clear();
    }
  };
}
function Ld(t) {
  t.updateLayout(), $d(t);
}
function Bd(t) {
  var s, n, i, o;
  const e = ((s = t.resumeFrom) == null ? void 0 : s.snapshot) || t.snapshot;
  if (t.isLead() && t.layout && e && t.hasListeners("didUpdate")) {
    const { layoutBox: r, measuredBox: a } = t.layout, { animationType: l } = t.options, u = e.source !== t.layout.source, c = (x, C) => {
      if (l === "size")
        Tt((m) => {
          const M = ut(x[m]);
          x[m].min = C[m].min, x[m].max = x[m].min + M;
        });
      else if (l === "x" || l === "y") {
        const m = l === "x" ? "y" : "x";
        sn(x[m], C[m]);
      } else Xo(l, e.layoutBox, r) && Tt((m) => {
        const M = ut(C[m]);
        x[m].max = x[m].min + M, t.relativeTarget && !t.currentAnimation && (t.isProjectionDirty = !0, t.relativeTarget[m].max = t.relativeTarget[m].min + M);
      });
    }, d = u ? e.measuredBox : e.layoutBox;
    c(d, r);
    const h = Jt();
    cs(h, r, e.layoutBox);
    const f = Jt();
    cs(f, u ? t.applyTransform(a, !0) : r, d);
    const y = !Go(h);
    let g = !1;
    const p = t.getClosestProjectingParent();
    if ((!u || p != null && p.options.layoutRoot && ((n = t.resumeFrom) != null && n.path.includes(p))) && p && !p.resumeFrom) {
      const { snapshot: x, layout: C } = p;
      if (x && C) {
        const m = t.options.layoutAnchor || void 0, M = ot();
        ds(M, u ? t.resumeFrom.applyTransform(e.layoutBox, !0, void 0, !0, p.depth + 1) : e.layoutBox, x.layoutBox, m);
        const R = ot();
        ds(R, r, C.layoutBox, m), u && c(M, R), Ko(M, R) || (g = !0), p.options.layoutRoot && (t.relativeTarget = R, t.relativeTargetOrigin = M, t.relativeParent = p);
      }
    }
    t.notifyListeners("didUpdate", {
      layout: r,
      snapshot: e,
      delta: f,
      layoutDelta: h,
      hasLayoutChanged: y,
      hasRelativeLayoutChanged: g
    });
  } else t.isLead() && ((o = (i = t.options).onExitComplete) == null || o.call(i));
  t.options.transition = void 0;
}
function Id(t) {
  t.parent && (t.isProjecting() || (t.isProjectionDirty = t.parent.isProjectionDirty), t.isSharedProjectionDirty || (t.isSharedProjectionDirty = !!(t.isProjectionDirty || t.parent.isProjectionDirty || t.parent.isSharedProjectionDirty)), t.isTransformDirty || (t.isTransformDirty = t.parent.isTransformDirty));
}
function Od(t) {
  t.isProjectionDirty = t.isSharedProjectionDirty = t.isTransformDirty = !1;
}
function jd(t) {
  t.clearSnapshot();
}
function Hi(t) {
  t.clearMeasurements();
}
function _d(t) {
  t.isLayoutDirty = !0, t.updateLayout();
}
function Yi(t) {
  t.isLayoutDirty = !1;
}
function $d(t) {
  const { snapshot: e, dragAncestor: s } = t, n = (s == null ? void 0 : s.isAnimationBlocked) && s.layout;
  if (!e || !n || t.resumeFrom || t.isAnimationBlocked)
    return;
  const i = s.dragSnapshot;
  Tt((o) => wt(e.layoutBox[o], n.layoutBox[o].min - i.layoutBox[o].min));
}
function Nd(t) {
  t.isAnimationBlocked && t.layout && !t.isLayoutDirty && (t.snapshot = t.dragSnapshot || t.layout, t.isLayoutDirty = !0);
}
function qd(t) {
  var e;
  t.relativeTarget && ((e = t.relativeParent) != null && e.isLayoutDirty) && (t.currentAnimation ? t.isLayoutDirty = !0 : (t.targetDelta = void 0, t.removeRelativeTarget()));
}
function Ud(t) {
  const { visualElement: e } = t.options;
  e != null && e.getProps().onBeforeLayoutMeasure && e.notify("BeforeLayoutMeasure"), t.resetTransform();
}
function Xi(t) {
  t.finishAnimation(), t.targetDelta = t.relativeTarget = t.target = void 0, t.isProjectionDirty = !0;
}
function Gd(t) {
  t.resolveTargetDelta();
}
function Kd(t) {
  t.calcProjection();
}
function Wd(t) {
  t.resetSkewAndRotation();
}
function zd(t, e, s, n, i) {
  const o = s.max - s.min, r = o ? Math.max(0, (o + i - n) / o) : 1, a = t.originPoint = e.originPoint;
  t.origin = e.origin, t.scale = r, t.translate = s.min + n - (a + (s.min - a) * r);
}
function Hd(t, e, s) {
  t.translate = H(e.translate, 0, s), t.scale = H(e.scale, 1, s), t.origin = e.origin, t.originPoint = e.originPoint;
}
function Zi(t, e, s, n) {
  t.min = H(e.min, s.min, n), t.max = H(e.max, s.max, n);
}
function Yd(t, e, s, n) {
  Zi(t.x, e.x, s.x, n), Zi(t.y, e.y, s.y, n);
}
function Xd(t) {
  var e;
  return ((e = t.animationValues) == null ? void 0 : e.opacityExit) !== void 0;
}
const Zd = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
};
function Ji(t, e, s) {
  t.max = ut(s) + (t.min = e.min);
}
function Xo(t, e, s) {
  return t === "position" || t === "preserve-aspect" && !bd(Ui(e), Ui(s), 0.2);
}
function Jd(t) {
  var e;
  return t !== t.root && ((e = t.scroll) == null ? void 0 : e.wasRoot);
}
function De(t, e, s, n = { passive: !0 }) {
  return t.addEventListener(e, s, n), () => t.removeEventListener(e, s, n);
}
const Qd = /* @__PURE__ */ Yo({
  attachResizeListener: (t, e) => De(t, "resize", e),
  measureScroll: rd,
  checkIsScrollRoot: () => !0
}), He = {
  current: void 0
}, th = /* @__PURE__ */ Yo({
  measureScroll: (t) => ({
    x: t.scrollLeft,
    y: t.scrollTop
  }),
  defaultParent: () => {
    if (!He.current) {
      const t = new Qd({});
      t.mount(window), t.setOptions({ layoutScroll: !0 }), He.current = t;
    }
    return He.current;
  },
  resetTransform: (t, e) => {
    t.style.transform = e !== void 0 ? e : "none";
  },
  checkIsScrollRoot: (t) => window.getComputedStyle(t).position === "fixed"
}), eh = /* @__PURE__ */ new WeakMap();
function _n(t) {
  return t !== null && typeof t == "object" && typeof t.start == "function";
}
function ke(t) {
  return typeof t == "string" || Array.isArray(t);
}
const $n = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "whilePinch",
  "exit"
], Qi = /* @__PURE__ */ ["initial"].concat($n);
function Zo(t) {
  if (_n(t.animate))
    return !0;
  for (let e = 0; e < Qi.length; e++)
    if (ke(t[Qi[e]]))
      return !0;
  return !1;
}
function sh(t) {
  return !!(Zo(t) || t.variants);
}
function nh(t, e, s) {
  for (const n in e) {
    const i = e[n], o = s[n];
    if (dt(i))
      t.addValue(n, i);
    else if (dt(o))
      t.addValue(n, pe(i, { owner: t }));
    else if (o !== i)
      if (t.hasValue(n)) {
        const r = t.getValue(n);
        r.liveStyle === !0 ? r.jump(i) : r.hasAnimated || r.set(i);
      } else {
        const r = t.getStaticValue(n);
        t.addValue(n, pe(r !== void 0 ? r : i, { owner: t }));
      }
  }
  for (const n in s)
    e[n] === void 0 && t.removeValue(n);
  return e;
}
const nn = { current: null }, Jo = { current: !1 }, ih = typeof window < "u";
function rh() {
  if (Jo.current = !0, !!ih)
    if (window.matchMedia) {
      const t = window.matchMedia("(prefers-reduced-motion)"), e = () => nn.current = t.matches;
      t.addEventListener("change", e), e();
    } else
      nn.current = !1;
}
const tr = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let er = {};
class oh {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(e, s, n) {
    return {};
  }
  constructor({ parent: e, props: s, presenceContext: n, reducedMotionConfig: i, skipAnimations: o, blockInitialAnimation: r, visualState: a }, l = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = En, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const f = z.now();
      this.renderScheduledAt < f && (this.renderScheduledAt = f, K.render(this.render, !1, !0));
    };
    const { latestValues: u, renderState: c } = a;
    this.latestValues = u, this.baseTarget = { ...u }, this.initialValues = s.initial ? { ...u } : {}, this.renderState = c, this.parent = e, this.props = s, this.presenceContext = n, this.depth = e ? e.depth + 1 : 0, this.reducedMotionConfig = i, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!r, this.isControllingVariants = Zo(s), this.isVariantNode = sh(s), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(e && e.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(s, {}, this);
    for (const f in h) {
      const y = h[f];
      u[f] !== void 0 && dt(y) && y.set(u[f]);
    }
  }
  mount(e) {
    var n, i, o, r;
    const s = this.presenceContext;
    if (this.hasBeenMounted && (s == null ? void 0 : s.isPresent) !== !1 && !(s != null && s.keepValuesOnRemount))
      for (const a in this.initialValues)
        (n = this.values.get(a)) == null || n.jump(this.initialValues[a]), this.latestValues[a] = this.initialValues[a];
    if (this.current = e, eh.set(e, this), (i = this.projection) != null && i.instance || ((o = this.projection) == null || o.mount(e)), this.isVariantNode && !this.isControllingVariants) {
      let a = this;
      do
        a = a.props.inherit !== !1 && a.parent;
      while (a && !a.isVariantNode);
      if (a) {
        const { variantChildren: l } = a;
        l.add(this), this.removeFromVariantTree = () => l.delete(this);
      }
    }
    this.values.forEach((a, l) => this.bindToMotionValue(l, a)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Jo.current || rh(), this.shouldReduceMotion = nn.current), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, (r = this.parent) == null || r.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    var e, s, n;
    (e = this.projection) == null || e.unmount(), ft(this.notifyUpdate), ft(this.render), this.valueSubscriptions.forEach((i) => i()), this.valueSubscriptions.clear(), (s = this.removeFromVariantTree) == null || s.call(this), (n = this.parent) == null || n.removeChild(this);
    for (const i in this.events)
      this.events[i].clear();
    for (const i in this.features) {
      const o = this.features[i];
      o && (o.unmount(), o.isMounted = !1);
    }
    this.current = null;
  }
  addChild(e) {
    this.children.add(e), (this.enteringChildren || (this.enteringChildren = /* @__PURE__ */ new Set())).add(e);
  }
  removeChild(e) {
    var s;
    this.children.delete(e), (s = this.enteringChildren) == null || s.delete(e);
  }
  bindToMotionValue(e, s) {
    var r;
    if ((r = this.valueSubscriptions.get(e)) == null || r(), s.accelerate && Ys.has(e) && this.current instanceof HTMLElement) {
      const { factory: a, keyframes: l, times: u, ease: c, duration: d } = s.accelerate, h = new bo({
        element: this.current,
        name: e,
        keyframes: l,
        times: u,
        ease: c,
        duration: /* @__PURE__ */ ct(d)
      }), f = a(h);
      this.valueSubscriptions.set(e, () => {
        f(), h.cancel();
      });
      return;
    }
    const n = jt.has(e);
    n && this.onBindTransform && this.onBindTransform();
    const i = s.on("change", (a) => {
      var l;
      this.latestValues[e] = a, this.props.onUpdate && K.preRender(this.notifyUpdate), n && (this.projection && (this.projection.isTransformDirty = !0), (l = fe.get(this.current)) == null || l.check()), this.scheduleRender();
    });
    let o;
    typeof window < "u" && window.MotionCheckAppearSync && (o = window.MotionCheckAppearSync(this, e, s)), this.valueSubscriptions.set(e, () => {
      i(), o == null || o();
    });
  }
  sortNodePosition(e) {
    return !this.current || !e.current || !this.sortInstanceNodePosition || this.type !== e.type ? 0 : this.sortInstanceNodePosition(this.current, e.current);
  }
  updateFeatures() {
    let e = "animation";
    for (e in er) {
      const s = er[e];
      if (!s)
        continue;
      const { isEnabled: n, Feature: i } = s;
      if (!this.features[e] && i && n(this.props) && (this.features[e] = new i(this)), this.features[e]) {
        const o = this.features[e];
        o.isMounted ? o.update() : (o.mount(), o.isMounted = !0);
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  /**
   * Measure the current viewport box with or without transforms.
   * Only measures axis-aligned boxes, rotate and skew must be manually
   * removed with a re-render to work.
   */
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ot();
  }
  getStaticValue(e) {
    return this.latestValues[e];
  }
  setStaticValue(e, s) {
    this.latestValues[e] = s;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(e, s) {
    var o, r, a, l;
    const { transformTemplate: n, onUpdate: i } = this.props;
    (e.transformTemplate || n) && this.scheduleRender(), (e.transformTemplate && !n || e.onUpdate && !i) && ((o = fe.get(this.current)) == null || o.demote()), this.prevProps = this.props, this.props = e, this.prevPresenceContext = this.presenceContext, this.presenceContext = s;
    for (let u = 0; u < tr.length; u++) {
      const c = tr[u];
      (a = (r = this.propEventSubscriptions)[c]) == null || a.call(r), delete this.propEventSubscriptions[c];
      const d = "on" + c, h = e[d];
      h && (this.propEventSubscriptions[c] = this.on(c, h));
    }
    this.prevMotionValues = nh(this, this.scrapeMotionValuesFromProps(e, this.prevProps || {}, this), this.prevMotionValues), (l = this.handleChildMotionValue) == null || l.call(this);
  }
  getProps() {
    return this.props;
  }
  /**
   * Returns the variant definition with a given name.
   */
  getVariant(e) {
    var s;
    return (s = this.props.variants) == null ? void 0 : s[e];
  }
  /**
   * Returns the defined default transition on this component.
   */
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(e, s) {
    const n = this.values.get(e);
    if (s !== n) {
      n && this.removeValue(e), this.bindToMotionValue(e, s), this.values.set(e, s);
      const i = s.get();
      i !== void 0 && (this.latestValues[e] = i);
    }
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(e) {
    var s;
    this.values.delete(e), (s = this.valueSubscriptions.get(e)) == null || s(), this.valueSubscriptions.delete(e), delete this.latestValues[e], this.removeValueFromRenderState(e, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(e) {
    return this.values.has(e);
  }
  getValue(e, s) {
    var i, o;
    let n = (i = this.props.values) == null ? void 0 : i[e];
    return n || (n = this.values.get(e), n === void 0 && s !== void 0 && (n = pe(s ?? ((o = this.getDefaultValue) == null ? void 0 : o.call(this, e)), {
      owner: this
    }), this.addValue(e, n)), n);
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(e, s) {
    let n = this.latestValues[e] !== void 0 || !this.current ? this.latestValues[e] : this.getBaseTargetFromProps(this.props, e) ?? this.readValueFromInstance(this.current, e, this.options);
    return n != null && (typeof n == "string" && (dn(n) || hn(n)) ? n = parseFloat(n) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof n != "number" && !gt.test(n) && gt.test(s) && (n = Cn(e, s))
    ), this.setBaseTarget(e, dt(n) ? n.get() : n)), dt(n) ? n.get() : n;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(e, s) {
    this.baseTarget[e] = s;
  }
  on(e, s) {
    return (this.events[e] || (this.events[e] = new ss())).add(s);
  }
  notify(e, ...s) {
    var n;
    (n = this.events[e]) == null || n.notify(...s);
  }
  scheduleRenderMicrotask() {
    _o.render(this.render);
  }
}
class Qo extends oh {
  constructor() {
    super(...arguments), this.KeyframeResolver = Zc;
  }
  sortInstanceNodePosition(e, s) {
    return e.compareDocumentPosition(s) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(e, s) {
    const n = e.style;
    return n ? n[s] : void 0;
  }
  removeValueFromRenderState(e, { vars: s, style: n }) {
    delete s[e], delete n[e];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: e } = this.props;
    dt(e) && (this.childSubscription = e.on("change", (s) => {
      this.current && (this.current.textContent = `${s}`);
    }));
  }
}
function ta(t, { style: e, vars: s }, n, i) {
  const o = t.style;
  let r;
  for (r in e)
    o[r] = e[r];
  i == null || i.applyProjectionStyles(o, n);
  for (r in s)
    o.setProperty(r, s[r]);
}
function ah(t, { layout: e, layoutId: s }) {
  return jt.has(t) || t.startsWith("origin") || (e || s !== void 0) && (!!Ut[t] || t === "opacity");
}
function ea(t, e, s) {
  var r;
  const n = t.style, i = e == null ? void 0 : e.style, o = {};
  if (!n)
    return o;
  for (const a in n)
    (dt(n[a]) || i && dt(i[a]) || ah(a, t) || ((r = s == null ? void 0 : s.getValue(a)) == null ? void 0 : r.liveStyle) !== void 0) && (o[a] = n[a]);
  return o;
}
function lh(t) {
  return window.getComputedStyle(t);
}
class uh extends Qo {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = ta;
  }
  mount(e) {
    super.mount(e);
  }
  readValueFromInstance(e, s) {
    var n;
    if (jt.has(s))
      return (n = this.projection) != null && n.isProjecting ? Ee(s) : $u(e, s);
    {
      const i = lh(e), o = (yn(s) ? i.getPropertyValue(s) : i[s]) || 0;
      return typeof o == "string" ? o.trim() : o;
    }
  }
  measureInstanceViewportBox(e, { transformPagePoint: s }) {
    return jo(e, s);
  }
  build(e, s, n) {
    jn(e, s, n.transformTemplate);
  }
  scrapeMotionValuesFromProps(e, s, n) {
    return ea(e, s, n);
  }
}
const Re = (t) => t.pointerType === "mouse" ? typeof t.button != "number" || t.button <= 0 : t.isPrimary !== !1, Ye = /* @__PURE__ */ new WeakMap();
let It;
const sa = (t, e, s) => (n, i) => i && i[0] ? i[0][t + "Size"] : In(n) && "getBBox" in n ? n.getBBox()[e] : n[s], ch = /* @__PURE__ */ sa("inline", "width", "offsetWidth"), dh = /* @__PURE__ */ sa("block", "height", "offsetHeight");
function hh({ target: t, borderBoxSize: e }) {
  var s;
  (s = Ye.get(t)) == null || s.forEach((n) => {
    n(t, {
      get width() {
        return ch(t, e);
      },
      get height() {
        return dh(t, e);
      }
    });
  });
}
function fh(t) {
  t.forEach(hh);
}
function ph() {
  typeof ResizeObserver > "u" || (It = new ResizeObserver(fh));
}
function mh(t, e) {
  It || ph();
  const s = On(t);
  return s.forEach((n) => {
    let i = Ye.get(n);
    i || (i = /* @__PURE__ */ new Set(), Ye.set(n, i)), i.add(e), It == null || It.observe(n);
  }), () => {
    s.forEach((n) => {
      const i = Ye.get(n);
      i == null || i.delete(e), i != null && i.size || It == null || It.unobserve(n);
    });
  };
}
const Xe = /* @__PURE__ */ new Set();
let Qt;
function gh() {
  Qt = () => {
    const t = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Xe.forEach((e) => e(t));
  }, window.addEventListener("resize", Qt);
}
function yh(t) {
  return Xe.add(t), Qt || gh(), () => {
    Xe.delete(t), !Xe.size && typeof Qt == "function" && (window.removeEventListener("resize", Qt), Qt = void 0);
  };
}
function sr(t, e) {
  return ms(typeof t == "function" ? yh(t) : mh(t, e));
}
const nr = (t, e) => Math.abs(t - e);
function vh(t, e) {
  const s = nr(t.x, e.x), n = nr(t.y, e.y);
  return Math.sqrt(s ** 2 + n ** 2);
}
const xh = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function bh(t) {
  return xh.has(t.tagName) || t.isContentEditable === !0;
}
const Sh = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Th(t) {
  return Sh.has(t.tagName) || t.isContentEditable === !0;
}
const St = {
  x: !1,
  y: !1
};
function hs() {
  return St.x || St.y;
}
function wh(t) {
  return t === "x" || t === "y" ? St[t] ? null : (St[t] = !0, () => {
    St[t] = !1;
  }) : St.x || St.y ? null : (St.x = St.y = !0, () => {
    St.x = St.y = !1;
  });
}
function na(t, e) {
  const s = On(t), n = new AbortController(), i = {
    passive: !0,
    ...e,
    signal: n.signal
  }, o = ms(() => n.abort());
  return [s, i, o];
}
function Ah(t) {
  return !(t.pointerType === "touch" || hs());
}
function Ph(t, e, s = {}) {
  e = gs(e);
  const [n, i, o] = na(t, s);
  return n.forEach((r) => {
    let a = !1, l = !1, u;
    const c = () => {
      r.removeEventListener("pointerleave", y);
    }, d = (p) => {
      u && (u(p), u = void 0), c();
    }, h = (p) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(p));
    }, f = () => {
      a = !0, window.addEventListener("pointerup", h, i), window.addEventListener("pointercancel", h, i);
    }, y = (p) => {
      if (p.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(p);
      }
    }, g = (p) => {
      if (!Ah(p))
        return;
      l = !1;
      const x = e(r, p);
      typeof x == "function" && (u = x, r.addEventListener("pointerleave", y, i));
    };
    r.addEventListener("pointerenter", g, i), r.addEventListener("pointerdown", f, i);
  }), o;
}
const ia = (t, e) => e ? t === e ? !0 : ia(t, e.parentElement) : !1, rn = /* @__PURE__ */ new WeakSet();
function ir(t) {
  return (e) => {
    e.key === "Enter" && t(e);
  };
}
function ks(t, e) {
  t.dispatchEvent(new PointerEvent("pointer" + e, { isPrimary: !0, bubbles: !0 }));
}
const Vh = (t, e) => {
  let s = !1;
  const n = ir(() => {
    s || rn.has(t) || (s = !0, ks(t, "down"));
  }), i = ir(() => {
    s && (s = !1, ks(t, "up"));
  });
  t.addEventListener("keydown", n, e), t.addEventListener("keyup", i, e), t.addEventListener("blur", () => {
    t.removeEventListener("keydown", n), t.removeEventListener("keyup", i), s && ks(t, "cancel");
  }, { ...e, once: !0 });
};
function Ch(t) {
  return Re(t) && !hs();
}
const rr = /* @__PURE__ */ new WeakSet(), Mh = 100, Eh = 8, or = (t, e, s) => Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) > s, ar = (t) => t.preventDefault();
function Dh(t, e, s = {}) {
  e = gs(e);
  const [n, i, o] = na(t, s), r = /* @__PURE__ */ new WeakMap(), a = (l) => {
    var xt;
    const u = l.currentTarget;
    if (!Ch(l) || rr.has(l))
      return;
    s.stopPropagation && rr.add(l);
    const { count: c = 1, countTimeout: d = 0.3, hold: h = 0, repeat: f } = s, y = z.now(), g = /* @__PURE__ */ ct(h), p = /* @__PURE__ */ ct(d);
    let x = r.get(u);
    x != null && x.expire(or(x.event, l, Mh)) ? x = void 0 : x && (ft(x.expire), r.delete(u));
    const C = x ? x.count + 1 : 1, m = C >= c, M = m && (h || f);
    let R = !h, D = 0, v;
    if (rn.add(u), x)
      v = x.handlers;
    else {
      const k = e(u, l);
      v = typeof k == "function" ? { onComplete: k } : k || {};
    }
    m && R && ((xt = v.onActive) == null || xt.call(v));
    const T = /* @__PURE__ */ ct(f);
    let L = g || T, B = y + L, $ = !0;
    const U = () => {
      var S, b, P;
      if (i.signal.aborted)
        return ft(U);
      let k = Math.min(1 - (B - z.now()) / L, 1);
      $ && k < 1 && (k = 0), $ = !1, (S = v.onHold) == null || S.call(v, k), !(k < 1) && (R ? (b = v.onRepeat) == null || b.call(v, ++D) : (R = !0, (P = v.onActive) == null || P.call(v)), f ? ($ = !0, B += L = T) : ft(U));
    }, _ = { ...i, capture: !0 }, Q = (k, S) => {
      var b;
      if (Re(k))
        if (window.removeEventListener("pointerup", lt, _), window.removeEventListener("pointercancel", vt, _), window.removeEventListener("pointermove", Vt, _), u.removeEventListener("contextmenu", ar), ft(U), rn.delete(u), hs() && (S = !1), S && !m) {
          const P = z.now(), A = (V) => {
            var N;
            const F = i.signal.aborted;
            if (F || V === !0 || z.now() - P > p)
              return ft(A), r.delete(u), F || ((N = v.onComplete) == null || N.call(v, k, { success: !1 })), !0;
          };
          r.set(u, {
            count: C,
            event: l,
            handlers: v,
            expire: A
          }), K.update(A, !0);
        } else
          (b = v.onComplete) == null || b.call(v, k, {
            success: S && R
          });
    }, lt = (k) => {
      Q(k, u === window || u === document || s.useGlobalTarget || ia(u, k.target));
    }, vt = (k) => {
      Q(k, !1);
    }, Vt = (k) => {
      Re(k) && ((f || !R) && or(l, k, Eh) || c > 1 && hs()) && vt(k);
    };
    window.addEventListener("pointerup", lt, _), window.addEventListener("pointercancel", vt, _), (M || c > 1) && window.addEventListener("pointermove", Vt, _), M && (K.update(U, !0), u.addEventListener("contextmenu", ar, {
      ...i,
      passive: !1
    }));
  };
  return n.forEach((l) => {
    (s.useGlobalTarget ? window : l).addEventListener("pointerdown", a, i), $t(l) && (l.addEventListener("focus", () => Vh(l, i), i), !bh(l) && !l.hasAttribute("tabindex") && (l.tabIndex = 0));
  }), o;
}
const Nn = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]), ra = (t) => typeof t == "string" && t.toLowerCase() === "svg";
function kh(t, e, s, n) {
  ta(t, e, void 0, n);
  for (const i in e.attrs)
    t.setAttribute(Nn.has(i) ? i : ko(i), e.attrs[i]);
}
function Rh(t, e, s) {
  const n = ea(t, e, s);
  for (const i in t)
    if (i !== "children" && (dt(t[i]) || dt(e[i]))) {
      const o = Bt.indexOf(i) !== -1 ? "attr" + i.charAt(0).toUpperCase() + i.substring(1) : i;
      n[o] = t[i];
    }
  return n;
}
class Fh extends Qo {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ot;
  }
  getBaseTargetFromProps(e, s) {
    return jt.has(s) ? super.getBaseTargetFromProps(e, s) ?? Ee(s) : e[s];
  }
  /**
   * An independent transform's origin is never read from the DOM, so it
   * starts from its latest or default value and renders on mount.
   */
  getDefaultValue(e) {
    return jt.has(e) ? this.latestValues[e] ?? Ee(e) : void 0;
  }
  readValueFromInstance(e, s) {
    if (jt.has(s)) {
      const n = fo(s);
      return n && n.default || 0;
    }
    if (Ro.includes(s)) {
      const i = getComputedStyle(e)[s];
      if (typeof i == "string" && i)
        return i.trim();
    }
    return s = Nn.has(s) ? s : ko(s), e.getAttribute(s);
  }
  scrapeMotionValuesFromProps(e, s, n) {
    return Rh(e, s, n);
  }
  build(e, s, n) {
    Fo(e, s, this.isSVGTag, n.transformTemplate, n.style);
  }
  renderInstance(e, s, n, i) {
    kh(e, s, n, i);
  }
  mount(e) {
    this.isSVGTag = ra(e.tagName), super.mount(e);
  }
}
function oa(t, e) {
  if (!Array.isArray(e))
    return !1;
  const s = e.length;
  if (s !== t.length)
    return !1;
  for (let n = 0; n < s; n++)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
const Lh = [...$n].reverse(), lr = (t) => (t == null ? void 0 : t.out) === !0 ? t : t == null ? void 0 : t.out;
function Bh(t) {
  let e = (a) => Promise.all(a.map(({ animation: l, options: u }) => Gc(t, l, u))), s = ur(), n = !0, i = !1;
  function o(a) {
    var R;
    const { props: l, parent: u, manuallyAnimateOnMount: c } = t, { initial: d } = l, h = n || i, f = [], y = (D = d) => {
      var v;
      return typeof D != "boolean" && ee(t, Array.isArray(D) ? D[0] : D, (v = t.presenceContext) == null ? void 0 : v.custom) || void 0;
    }, g = /* @__PURE__ */ new Map();
    let p = {}, x = 1 / 0, C = t;
    do
      C = C.props.inherit !== !1 && C.parent;
    while (C && !C.isControllingVariants);
    const m = h && lr((R = y(d ?? (C && C.props.initial))) == null ? void 0 : R.transition);
    if (Lh.forEach((D, v) => {
      var P, A;
      const T = s[D], L = l[D], B = C && C.props[D], $ = L !== void 0 ? L : ke(B) || B === !1 ? B : void 0, U = ke($), _ = D === a ? T.isActive : null, Q = U && L === void 0 && !(h && c);
      if (T.protectedKeys = { ...p }, !T.isActive && _ === null || !$ && !T.prevProp || _n($) || typeof $ == "boolean")
        return;
      if (_ === !1 && (x = v), D === "exit" && T.isActive && _ !== !0) {
        p = {
          ...p,
          ...T.prevResolvedValues
        };
        return;
      }
      const lt = Ih(T.prevProp, $);
      let vt = lt || U && (_ && !Q || v > x), Vt = !1;
      const xt = Array.isArray($) ? $ : [$];
      let k = {}, S;
      if (_ !== !1)
        for (const V of xt) {
          const { transition: F, transitionEnd: N, ...G } = ee(t, V, Co(t, D)) || {};
          k = {
            ...k,
            ...G,
            ...N
          }, S = lr(F) || S;
        }
      const { prevResolvedValues: b } = T;
      for (const V in { ...b, ...k }) {
        if (V in p)
          continue;
        const F = k[V], N = b[V], G = Array.isArray(F) && Array.isArray(N) ? !oa(F, N) || lt : F !== N;
        let j;
        if (G && F == null)
          g.has(V) || g.set(V, T.prevOut);
        else if (G || F !== void 0 && g.has(V)) {
          vt = !0, j = g.get(V) || m, g.delete(V) && (Vt = !0), T.needsAnimating[V] = !0;
          const q = t.getValue(V);
          q && (q.liveStyle = !1);
        } else
          T.protectedKeys[V] = !0;
        T.out[V] = j;
      }
      if (T.prevProp = $, T.prevResolvedValues = k, T.prevOut = S, T.isActive && (p = { ...p, ...k }), vt && (!(Q && lt) || Vt))
        for (const V of xt) {
          const F = { type: D };
          if (typeof V == "string" && h && c && (u != null && u.enteringChildren)) {
            const N = (A = (P = ee(u, V)) == null ? void 0 : P.transition) == null ? void 0 : A.delayChildren;
            F.delay = Po(u.enteringChildren, t, N);
          }
          f.push({ animation: V, options: F });
        }
    }), g.size) {
      const D = {}, v = y();
      let T = v == null ? void 0 : v.transition;
      g.forEach((L, B) => {
        L && (T = {
          ...T || t.getDefaultTransition(),
          [B]: L
        });
        const $ = t.getValue(B);
        $ && ($.liveStyle = !0);
        const U = v && !Array.isArray(d) ? v[B] : void 0, _ = t.getBaseTargetFromProps(l, B);
        D[B] = (U !== void 0 ? U : _ !== void 0 && !dt(_) ? _ : t.initialValues[B] === void 0 ? t.baseTarget[B] : void 0) ?? null;
      }), T && (D.transition = T), f.push({ animation: D });
    }
    const M = h && t.blockInitialAnimation || n && !c && (l.initial === !1 || l.initial === l.animate);
    return n = i = !1, !M && f.length ? e(f) : Promise.resolve();
  }
  function r(a, l) {
    var c;
    if (s[a].isActive === l)
      return Promise.resolve();
    (c = t.variantChildren) == null || c.forEach((d) => {
      var h;
      return (h = d.animationState) == null ? void 0 : h.setActive(a, l);
    }), s[a].isActive = l;
    const u = o(a);
    for (const d in s)
      s[d].protectedKeys = {};
    return u;
  }
  return {
    animateChanges: o,
    setActive: r,
    /**
     * Allows tests to inject a mocked animate function.
     * @internal
     */
    setAnimateFunction: (a) => {
      e = a(t);
    },
    getState: () => s,
    reset: () => {
      s = ur(), i = !0;
    }
  };
}
function Ih(t, e) {
  return typeof e == "string" ? e !== t : Array.isArray(e) ? !oa(e, t) : !1;
}
function ur() {
  const t = {};
  for (const e of $n)
    t[e] = {
      isActive: e === "animate",
      protectedKeys: {},
      needsAnimating: {},
      prevResolvedValues: {},
      out: {}
    };
  return t;
}
const Oh = {
  some: 0,
  all: 1
};
function jh(t, e, { root: s, margin: n, amount: i = "some" } = {}) {
  const o = On(t);
  e = gs(e);
  const r = /* @__PURE__ */ new WeakMap(), a = (u) => {
    u.forEach((c) => {
      const d = r.get(c.target);
      if (c.isIntersecting !== !!d)
        if (c.isIntersecting) {
          const h = e(c.target, c);
          typeof h == "function" ? r.set(c.target, h) : l.unobserve(c.target);
        } else typeof d == "function" && (d(c), r.delete(c.target));
    });
  }, l = new IntersectionObserver(a, {
    root: s,
    rootMargin: n,
    threshold: typeof i == "number" ? i : Oh[i]
  });
  return o.forEach((u) => l.observe(u)), ms(() => l.disconnect());
}
function aa({ current: t }) {
  return t ? t.ownerDocument.defaultView : null;
}
function on(t) {
  if (t)
    return t.nodeType === 3 || t.nodeType === 8 ? on(t.nextSibling) : t;
}
var [_h, $h] = Le("Motion"), [Nh] = Le("LayoutGroup"), qh = {
  reducedMotion: "never",
  transition: void 0,
  nonce: void 0
}, [Uh] = Le("MotionConfig");
function Gh() {
  return Uh(Kt(() => qh));
}
function la(t, e, s) {
  if (Array.isArray(t)) return t.reduce((n, i) => {
    const o = la(i, e, s);
    return o ? {
      ...n,
      ...o
    } : n;
  }, {});
  if (typeof t == "object") return t;
  if (t && e) {
    const n = e[t];
    return typeof n == "function" ? n(s) : n;
  }
}
function Kh(t, e, s) {
  const n = la(t, e, s);
  if (!n) return;
  const { transition: i, transitionEnd: o, ...r } = n;
  return {
    ...r,
    ...o
  };
}
function Wh(t, e) {
  var i, o;
  const s = (t.initial === void 0 && t.variants ? e == null ? void 0 : e.initial : t.initial) === !1 || (i = t.motionConfig) != null && i.skipAnimations ? ["initial", "animate"] : ["initial"], n = t.custom ?? ((o = t.presenceContext) == null ? void 0 : o.custom);
  return s.reduce((r, a) => ({
    ...r,
    ...Kh(t[a] || (e == null ? void 0 : e[a]), t.variants, n)
  }), {});
}
var zh = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "svg",
  "switch",
  "symbol",
  "text",
  "tspan",
  "use",
  "view",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "linearGradient",
  "radialGradient",
  "textPath"
], Hh = new Set(zh);
function ua(t) {
  return Hh.has(t);
}
var cr = /* @__PURE__ */ new WeakMap(), Yh = class {
  /** Derived from ExitFeature, which owns the only exit-in-flight flag. */
  get isExiting() {
    var t;
    return ((t = this.getFeature("exit")) == null ? void 0 : t.isExiting) ?? !1;
  }
  constructor(t, e, s = {}) {
    var n;
    this.element = null, this.children = /* @__PURE__ */ new Set(), this.features = /* @__PURE__ */ new Map(), this.featureCtors = [], this._context = null, this.options = t, this.parent = e, (n = e == null ? void 0 : e.children) == null || n.add(this), this.latestValues = Wh(t, this.context), this.type = ua(this.options.as) ? "svg" : "html", this.setBundle(s);
  }
  get context() {
    if (!this._context) {
      const t = { get: (e, s) => {
        var i;
        const n = this.options[s];
        return ke(n) || s === "initial" && n === !1 ? n : (i = this.parent) == null ? void 0 : i.context[s];
      } };
      this._context = new Proxy({}, t);
    }
    return this._context;
  }
  /**
  * Declare (or asynchronously resolve, e.g. LazyMotion) the render + feature
  * bundle for this state, then sync — the visual element and feature
  * instances are created lazily inside updateFeatures().
  */
  setBundle(t) {
    var e;
    t.renderer && this.initVisualElement(t.renderer), (e = t.features) != null && e.length && (this.featureCtors = t.features), this.updateFeatures();
  }
  /**
  * Instantiate any missing features, then mount unmounted ones and update
  * the rest. Feature constructors dereference the visual element, so this
  * no-ops until setBundle() has created one. Feature mount is isMount-guarded,
  * so this is safe to call repeatedly and from any lifecycle stage.
  */
  updateFeatures() {
    if (this.visualElement)
      for (const t of this.featureCtors) {
        let e = this.features.get(t.key);
        e || (e = new t(this), this.features.set(t.key, e)), this.isMounted() && (e.isMount ? e.update() : (e.mount(), e.isMount = !0));
      }
  }
  updateOptions(t) {
    var e;
    this.options = t, (e = this.visualElement) == null || e.update({
      ...this.options,
      whileTap: this.options.whilePress
    }, this.options.presenceContext ?? null);
  }
  mount(t) {
    var e, s;
    cr.set(t, this), this.element = t, (e = this.features.get("layout")) == null || e.refreshRootScroll(), (s = this.visualElement) == null || s.mount(t), this.updateFeatures();
  }
  beforeUnmount() {
    this.getSnapshot(!1);
  }
  unmount() {
    var t, e, s;
    (e = (t = this.parent) == null ? void 0 : t.children) == null || e.delete(this), this.element && cr.delete(this.element), this.features.forEach((n) => {
      n.unmount(), n.isMount = !1;
    }), (s = this.visualElement) == null || s.unmount(), this.element = null;
  }
  beforeUpdate() {
    this.getSnapshot(!this.isExiting);
  }
  update() {
    this.updateFeatures(), this.didUpdate();
  }
  /** Access an installed feature by key, e.g. getFeature<ExitFeature>('exit') */
  getFeature(t) {
    return this.features.get(t);
  }
  setActive(t, e) {
    var n, i;
    const s = t === "whilePress" ? "whileTap" : t;
    (i = (n = this.visualElement) == null ? void 0 : n.animationState) == null || i.setActive(s, e);
  }
  isMounted() {
    return !!this.element;
  }
  /**
  * Create and attach the visual element using the given renderer.
  * Called by setBundle(); no-ops once created.
  */
  initVisualElement(t) {
    var e, s, n;
    this.visualElement || (this.visualElement = t(this.options.as, {
      presenceContext: this.options.presenceContext ?? null,
      parent: (e = this.parent) == null ? void 0 : e.visualElement,
      props: {
        ...this.options,
        whileTap: this.options.whilePress
      },
      visualState: {
        renderState: {
          transform: {},
          transformOrigin: {},
          style: {},
          vars: {},
          attrs: {}
        },
        latestValues: { ...this.latestValues }
      },
      reducedMotionConfig: (s = this.options.motionConfig) == null ? void 0 : s.reducedMotion,
      skipAnimations: (n = this.options.motionConfig) == null ? void 0 : n.skipAnimations
    }), this.isMounted() && this.visualElement.mount(this.element));
  }
  getSnapshot(t) {
    var e;
    (e = this.features.get("layout")) == null || e.getSnapshot(t);
  }
  didUpdate() {
  }
}, Rt = class {
  constructor(t) {
    this.isMount = !1, this.state = t;
  }
  mount() {
  }
  beforeUnmount() {
  }
  unmount() {
  }
  update() {
  }
  getSnapshot(t) {
  }
};
function Xh(t, e) {
  var s, n;
  for (let i = t; i; i = i.parentElement) if (((s = i.style) == null ? void 0 : s.display) === "none") return !!((n = e == null ? void 0 : e.isChild) != null && n.call(e, i));
  return !1;
}
function Zh(t) {
  return t.style.display === "none" || t.offsetParent === null && window.getComputedStyle(t).position !== "fixed";
}
var se, Jh = (se = class extends Rt {
  constructor(e) {
    super(e);
    const s = e.visualElement;
    s.animationState || (s.animationState = Bh(s));
  }
  updateAnimationControlsSubscription() {
    const { animate: e } = this.state.options;
    _n(e) && (this.unmountControls = e.subscribe(this.state.visualElement));
  }
  /**
  * A child that mounts after a gesture state on its controlling ancestor has
  * already activated never receives that setActive() propagation: it only
  * reaches the variant children registered at the time it fires. Adopt the
  * ancestor's active states so this child resolves the variant an existing
  * child would have. A label the child declares itself belongs to its own
  * gesture and is left alone.
  */
  adoptInheritedActiveStates() {
    var r, a;
    const e = this.state.visualElement;
    let s = e;
    do
      s = s.props.inherit !== !1 ? s.parent : void 0;
    while (s && !s.isControllingVariants);
    const n = (r = s == null ? void 0 : s.animationState) == null ? void 0 : r.getState();
    if (!n) return;
    const i = e.props, o = s.props;
    for (const l in n)
      l === "exit" || !n[l].isActive || i[l] !== void 0 || ke(o[l]) && ((a = e.animationState) == null || a.setActive(l, !0));
  }
  /**
  * Subscribe any provided AnimationControls to the component's VisualElement
  */
  mount() {
    var e;
    Xh(this.state.element, this.state.options.presenceContext) ? this.state.setActive("exit", !0) : (this.adoptInheritedActiveStates(), (e = this.state.visualElement.animationState) == null || e.animateChanges()), this.updateAnimationControlsSubscription();
  }
  update() {
    var n;
    (n = this.state.visualElement.animationState) == null || n.animateChanges();
    const { animate: e } = this.state.visualElement.getProps(), { animate: s } = this.state.visualElement.prevProps || {};
    e !== s && this.updateAnimationControlsSubscription();
  }
  unmount() {
    var e;
    this.state.visualElement.animationState.reset(), (e = this.unmountControls) == null || e.call(this);
  }
}, se.key = "animation", se), ne, Qh = (ne = class extends Rt {
  constructor(...e) {
    super(...e), this.exitGeneration = 0, this.activeExit = !1;
  }
  get isExiting() {
    return this.activeExit;
  }
  /**
  * Run the full exit sequence for AnimatePresence and resolve when this
  * state's exit completes, including the layoutId projection handoff,
  * which is signalled back via completeExitFromProjection().
  */
  exit() {
    var r, a;
    if (this.pendingExit) return this.pendingExit.promise;
    const e = ++this.exitGeneration, s = this.state;
    this.activeExit = !0;
    let n;
    const i = new Promise((l) => {
      n = l;
    });
    this.pendingExit = {
      promise: i,
      resolve: n
    };
    const o = (a = (r = s.visualElement) == null ? void 0 : r.animationState) == null ? void 0 : a.setActive("exit", !0);
    return o ? o.then(() => {
      var l;
      e === this.exitGeneration && (this.activeExit = !1, (l = s.options) != null && l.layoutId ? K.postRender(() => this.tryCompleteExit(e)) : this.tryCompleteExit(e));
    }) : (this.activeExit = !1, this.tryCompleteExit(e)), s.getSnapshot(!1), i;
  }
  /** Re-enter while an exit is in flight; the stale exit resolves silently. */
  reenter() {
    this.exitGeneration++, this.activeExit = !1, this.settleExit(), this.state.setActive("exit", !1), this.state.getSnapshot(!0);
  }
  /** ProjectionFeature notifies here when a layoutId exit handoff completes. */
  completeExitFromProjection() {
    this.tryCompleteExit(this.exitGeneration);
  }
  tryCompleteExit(e) {
    var s, n, i;
    e !== this.exitGeneration || this.activeExit || (s = this.state.options) != null && s.layoutId && ((i = (n = this.state.visualElement.projection) == null ? void 0 : n.currentAnimation) == null ? void 0 : i.state) === "running" || this.settleExit();
  }
  settleExit() {
    const e = this.pendingExit;
    this.pendingExit = void 0, e == null || e.resolve();
  }
  /**
  * Register with the nearest AnimatePresence for exit discovery. Only
  * states carrying the exit feature are discoverable, and mount/unmount
  * pairing keeps the registry exact (KeepAlive remounts re-register).
  */
  mount() {
    var e, s;
    (s = (e = this.state.options.presenceContext) == null ? void 0 : e.register) == null || s.call(e, this.state);
  }
  unmount() {
    var e, s;
    this.exitGeneration++, this.activeExit = !1, this.settleExit(), (s = (e = this.state.options.presenceContext) == null ? void 0 : e.unregister) == null || s.call(e, this.state);
  }
}, ne.key = "exit", ne);
function tf(t, e) {
  return ua(t) ? new Fh(e) : new uh(e);
}
function ge(t, e = "page") {
  return { point: {
    x: t[`${e}X`],
    y: t[`${e}Y`]
  } };
}
function ef(t) {
  return (e) => Re(e) && t(e, ge(e));
}
var ie, sf = (ie = class extends Rt {
  constructor(e) {
    super(e);
  }
  isActive() {
    const { whilePress: e, onPress: s, onPressCancel: n, onPressStart: i } = this.state.options;
    return !!(e || s || n || i);
  }
  register() {
    var s;
    const e = this.state.element;
    !e || !this.isActive() || ((s = this.removePress) == null || s.call(this), this.removePress = Dh(e, (n, i) => {
      const o = this.state.options;
      return this.state.setActive("whilePress", !0), o.onPressStart && K.postRender(() => o.onPressStart(i, ge(i))), (r, { success: a }) => {
        this.state.setActive("whilePress", !1);
        const l = a ? "onPress" : "onPressCancel", u = this.state.options[l];
        u && K.postRender(() => u(r, ge(r)));
      };
    }, { useGlobalTarget: this.state.options.globalPressTarget }));
  }
  mount() {
    this.register();
  }
  update() {
    const e = this.state.visualElement.prevProps;
    !(e != null && e.whilePress || e != null && e.whileTap || e != null && e.onPress || e != null && e.onPressCancel || e != null && e.onPressStart) && this.isActive() && this.register();
  }
  unmount() {
    var e;
    (e = this.removePress) == null || e.call(this), this.removePress = void 0;
  }
}, ie.key = "press", ie), re, nf = (re = class extends Rt {
  constructor(e) {
    super(e);
  }
  isActive() {
    const { whileHover: e, onHoverStart: s, onHoverEnd: n } = this.state.options;
    return !!(e || s || n);
  }
  register() {
    var s;
    const e = this.state.element;
    !e || !this.isActive() || ((s = this.removeHover) == null || s.call(this), this.removeHover = Ph(e, (n, i) => {
      const o = this.state.options;
      return this.state.setActive("whileHover", !0), o.onHoverStart && K.postRender(() => o.onHoverStart(i, ge(i))), (r) => {
        this.state.setActive("whileHover", !1);
        const a = this.state.options.onHoverEnd;
        a && K.postRender(() => a(r, ge(r)));
      };
    }));
  }
  mount() {
    this.register();
  }
  update() {
    const e = this.state.visualElement.prevProps;
    !(e != null && e.whileHover || e != null && e.onHoverStart || e != null && e.onHoverEnd) && this.isActive() && this.register();
  }
  unmount() {
    var e;
    (e = this.removeHover) == null || e.call(this), this.removeHover = void 0;
  }
}, re.key = "hover", re), oe, rf = (oe = class extends Rt {
  constructor(e) {
    super(e);
  }
  isActive() {
    const { whileInView: e, onViewportEnter: s, onViewportLeave: n } = this.state.options;
    return !!(e || s || n);
  }
  startObserver() {
    var i;
    const e = this.state.element;
    if (!e || !this.isActive()) return;
    (i = this.removeObserver) == null || i.call(this);
    const { once: s, ...n } = this.state.options.inViewOptions || {};
    this.removeObserver = jh(e, (o, r) => {
      const a = this.state.options;
      if (this.state.setActive("whileInView", !0), a.onViewportEnter && K.postRender(() => a.onViewportEnter(r)), !s) return () => {
        this.state.setActive("whileInView", !1);
        const l = this.state.options.onViewportLeave;
        l && K.postRender(() => l(r));
      };
    }, n);
  }
  mount() {
    this.startObserver();
  }
  update() {
    const { props: e, prevProps: s } = this.state.visualElement;
    [
      "amount",
      "margin",
      "root"
    ].some((n) => {
      var i, o;
      return ((i = e.inViewOptions) == null ? void 0 : i[n]) !== ((o = s == null ? void 0 : s.inViewOptions) == null ? void 0 : o[n]);
    }) && this.startObserver();
  }
  unmount() {
    var e;
    (e = this.removeObserver) == null || e.call(this), this.removeObserver = void 0;
  }
}, oe.key = "inView", oe), ae, of = (ae = class extends Rt {
  constructor(e) {
    super(e), this.isFocused = !1;
  }
  onFocus() {
    let e = !1;
    try {
      e = this.state.element.matches(":focus-visible");
    } catch {
      e = !0;
    }
    e && (this.state.setActive("whileFocus", !0), this.isFocused = !0);
  }
  onBlur() {
    this.isFocused && (this.state.setActive("whileFocus", !1), this.isFocused = !1);
  }
  mount() {
    const e = this.state.element;
    this.removeFocus = Be(De(e, "focus", () => this.onFocus()), De(e, "blur", () => this.onBlur()));
  }
  unmount() {
    var e;
    (e = this.removeFocus) == null || e.call(this), this.removeFocus = void 0;
  }
}, ae.key = "focus", ae);
function ca(t) {
  if (t)
    return t.options.allowProjection !== !1 ? t.projection : ca(t.parent);
}
var da = {
  borderRadius: {
    ...Mt,
    applyTo: [
      "borderTopLeftRadius",
      "borderTopRightRadius",
      "borderBottomLeftRadius",
      "borderBottomRightRadius"
    ]
  },
  borderTopLeftRadius: Mt,
  borderTopRightRadius: Mt,
  borderBottomLeftRadius: Mt,
  borderBottomRightRadius: Mt,
  boxShadow: Wo
}, af = typeof window > "u", le, lf = (le = class extends Rt {
  constructor(e) {
    super(e), $o(da), af || this.initProjection();
  }
  initProjection() {
    var n;
    const e = this.state.options;
    this.state.visualElement.projection = new th(this.state.visualElement.latestValues, e["data-framer-portal-id"] ? void 0 : ca(this.state.visualElement.parent)), this.projection = this.state.visualElement.projection, this.projection.isPresent = !0, this.setOptions();
    const s = (n = this.projection.getStack()) == null ? void 0 : n.lead;
    s && !this.projection.root.isUpdateBlocked() && (s.willUpdate(), s.scheduleCheckAfterUnmount());
  }
  setOptions() {
    var r;
    const e = this.state.options, { layoutId: s, layout: n, drag: i = !1, dragConstraints: o = !1 } = e;
    (r = this.projection) == null || r.setOptions({
      layout: n,
      layoutId: s,
      alwaysMeasureLayout: !!s || !!i || o && $t(o),
      visualElement: this.state.visualElement,
      animationType: typeof e.layout == "string" ? e.layout : "both",
      layoutRoot: e.layoutRoot,
      layoutScroll: e.layoutScroll,
      layoutAnchor: e.layoutAnchor,
      crossfade: e.crossfade,
      onExitComplete: () => {
        var a;
        !((a = this.projection) != null && a.isPresent) && this.state.options.layoutId && !this.state.isExiting && queueMicrotask(() => {
          var l;
          (l = this.state.getFeature("exit")) == null || l.completeExitFromProjection();
        });
      }
    });
  }
  update() {
    this.setOptions();
  }
  mount() {
    var e;
    (e = this.projection) == null || e.mount(this.state.element);
  }
}, le.key = "projection", le);
function Te(t, e, s, n) {
  return De(t, e, ef(s), n);
}
var dr = /* @__PURE__ */ new Set(["auto", "scroll"]), ha = class {
  constructor(t, e, { transformPagePoint: s, contextWindow: n, dragSnapToOrigin: i = !1, distanceThreshold: o = 3, element: r } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.onElementScroll = (h) => {
      this.handleScroll(h.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      this.hasPendingMove = !1, this.lastRawMoveEventInfo && (this.lastMoveEventInfo = qe(this.lastRawMoveEventInfo, this.transformPagePoint));
      const h = Rs(this.lastMoveEventInfo, this.history), f = this.startEvent !== null, y = vh(h.offset, {
        x: 0,
        y: 0
      }) >= this.distanceThreshold;
      if (!f && !y) return;
      const { point: g } = h;
      this.history.push({
        ...g,
        timestamp: z.now()
      });
      const { onStart: p, onMove: x } = this.handlers;
      f || (p && p(this.lastMoveEvent, h), this.startEvent = this.lastMoveEvent), x && x(this.lastMoveEvent, h);
    }, this.handlePointerMove = (h, f) => {
      this.handleScroll(window), this.lastMoveEvent = h, this.lastRawMoveEventInfo = f, this.lastMoveEventInfo = qe(f, this.transformPagePoint), this.hasPendingMove = !0, K.update(this.updatePoint, !0);
    }, this.handlePointerUp = (h, f) => {
      this.hasPendingMove && this.updatePoint(), this.end();
      const { onEnd: y, onSessionEnd: g, resumeAnimation: p } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && p && p(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      const x = Rs(h.type === "pointercancel" ? this.lastMoveEventInfo : qe(f, this.transformPagePoint), this.history);
      this.startEvent && y && y(h, x), g && g(h, x);
    }, !Re(t)) return;
    this.dragSnapToOrigin = i, this.handlers = e, this.transformPagePoint = s, this.distanceThreshold = o, this.contextWindow = n || window;
    const a = qe(ge(t), this.transformPagePoint), { point: l } = a, { timestamp: u } = et;
    this.history = [{
      ...l,
      timestamp: u
    }];
    const { onSessionStart: c } = e;
    c && c(t, Rs(a, this.history));
    const d = {
      passive: !0,
      capture: !0
    };
    this.removeListeners = Be(Te(this.contextWindow, "pointermove", this.handlePointerMove, d), Te(this.contextWindow, "pointerup", this.handlePointerUp, d), Te(this.contextWindow, "pointercancel", this.handlePointerUp, d)), r && this.startScrollTracking(r);
  }
  /**
  * Start tracking scroll on ancestors and window.
  */
  startScrollTracking(t) {
    let e = t.parentElement;
    for (; e; ) {
      const s = getComputedStyle(e);
      (dr.has(s.overflowX) || dr.has(s.overflowY)) && this.scrollPositions.set(e, {
        x: e.scrollLeft,
        y: e.scrollTop
      }), e = e.parentElement;
    }
    this.scrollPositions.set(window, {
      x: window.scrollX,
      y: window.scrollY
    }), window.addEventListener("scroll", this.onElementScroll, {
      capture: !0,
      passive: !0
    }), window.addEventListener("scroll", this.onWindowScroll, { passive: !0 }), this.removeScrollListeners = () => {
      window.removeEventListener("scroll", this.onElementScroll, { capture: !0 }), window.removeEventListener("scroll", this.onWindowScroll);
    };
  }
  /**
  * Handle scroll compensation during drag.
  *
  * For element scroll: adjusts history origin since pageX/pageY doesn't change.
  * For window scroll: adjusts lastMoveEventInfo since pageX/pageY would change.
  */
  handleScroll(t) {
    const e = this.scrollPositions.get(t);
    if (!e) return;
    const s = t === window, n = s ? {
      x: window.scrollX,
      y: window.scrollY
    } : {
      x: t.scrollLeft,
      y: t.scrollTop
    }, i = {
      x: n.x - e.x,
      y: n.y - e.y
    };
    i.x === 0 && i.y === 0 || (s ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += i.x, this.lastMoveEventInfo.point.y += i.y) : this.history.length > 0 && (this.history[0].x -= i.x, this.history[0].y -= i.y), this.scrollPositions.set(t, n), K.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    var t;
    this.removeListeners && this.removeListeners(), (t = this.removeScrollListeners) == null || t.call(this), this.scrollPositions.clear(), ft(this.updatePoint);
  }
};
function qe(t, e) {
  return e ? { point: e(t.point) } : t;
}
function hr(t, e) {
  return {
    x: t.x - e.x,
    y: t.y - e.y
  };
}
function Rs({ point: t }, e) {
  return {
    point: t,
    delta: hr(t, fa(e)),
    offset: hr(t, uf(e)),
    velocity: cf(e, 0.1)
  };
}
function uf(t) {
  return t[0];
}
function fa(t) {
  return t[t.length - 1];
}
function cf(t, e) {
  if (t.length < 2) return {
    x: 0,
    y: 0
  };
  let s = t.length - 1, n = null;
  const i = fa(t);
  for (; s >= 0 && (n = t[s], !(i.timestamp - n.timestamp > /* @__PURE__ */ ct(e))); )
    s--;
  if (!n) return {
    x: 0,
    y: 0
  };
  n === t[0] && t.length > 2 && i.timestamp - n.timestamp > /* @__PURE__ */ ct(e) * 2 && (n = t[1]);
  const o = /* @__PURE__ */ pt(i.timestamp - n.timestamp);
  if (o === 0) return {
    x: 0,
    y: 0
  };
  const r = {
    x: (i.x - n.x) / o,
    y: (i.y - n.y) / o
  };
  return r.x === 1 / 0 && (r.x = 0), r.y === 1 / 0 && (r.y = 0), r;
}
function Fs(t) {
  return (e, s) => {
    t && K.update(() => t(e, s), !1, !0);
  };
}
var ue, df = (ue = class extends Rt {
  constructor(...e) {
    super(...e), this.removePointerDownListener = mt;
  }
  onPointerDown(e) {
    this.session = new ha(e, this.createPanHandlers(), {
      transformPagePoint: this.state.visualElement.getTransformPagePoint(),
      contextWindow: aa(this.state.visualElement)
    });
  }
  createPanHandlers() {
    return {
      onSessionStart: Fs((e, s) => {
        const { onPanSessionStart: n } = this.state.options;
        n && n(e, s);
      }),
      onStart: Fs((e, s) => {
        const { onPanStart: n } = this.state.options;
        n && n(e, s);
      }),
      onMove: Fs((e, s) => {
        const { onPan: n } = this.state.options;
        n && n(e, s);
      }),
      onEnd: (e, s) => {
        const { onPanEnd: n } = this.state.options;
        delete this.session, n && K.postRender(() => n(e, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Te(this.state.element, "pointerdown", this.onPointerDown.bind(this));
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}, ue.key = "pan", ue);
function hf(t, { min: e, max: s }, n) {
  return e !== void 0 && t < e ? t = n ? H(e, t, n.min) : Math.max(t, e) : s !== void 0 && t > s && (t = n ? H(s, t, n.max) : Math.min(t, s)), t;
}
var an = 0.35;
function ff(t, { top: e, left: s, bottom: n, right: i }) {
  return {
    x: fr(t.x, s, i),
    y: fr(t.y, e, n)
  };
}
function fr(t, e, s) {
  return {
    min: e !== void 0 ? t.min + e : void 0,
    max: s !== void 0 ? t.max + s - (t.max - t.min) : void 0
  };
}
function pf(t = an) {
  return t === !1 ? t = 0 : t === !0 && (t = an), {
    x: pr(t, "left", "right"),
    y: pr(t, "top", "bottom")
  };
}
function pr(t, e, s) {
  return {
    min: mr(t, e),
    max: mr(t, s)
  };
}
function mr(t, e) {
  return typeof t == "number" ? t : t[e] || 0;
}
function mf(t, e) {
  const s = {};
  return e.min !== void 0 && (s.min = e.min - t.min), e.max !== void 0 && (s.max = e.max - t.min), s;
}
function gf(t, e) {
  return {
    x: gr(t.x, e.x),
    y: gr(t.y, e.y)
  };
}
function gr(t, e) {
  let s = e.min - t.min, n = e.max - t.max;
  return e.max - e.min < t.max - t.min && ([s, n] = [n, s]), {
    min: s,
    max: n
  };
}
function yf(t, e) {
  let s = 0.5;
  const n = ut(t), i = ut(e);
  return i > n ? s = /* @__PURE__ */ zt(e.min, e.max - n, t.min) : n > i && (s = /* @__PURE__ */ zt(t.min, t.max - i, e.min)), kt(0, 1, s);
}
var vf = /* @__PURE__ */ new WeakMap();
function yr(t) {
  let e = "";
  for (const s of t.path) {
    s.scroll = void 0, s.updateScroll();
    const { scroll: n } = s;
    s !== t.root && n && (e += `${n.offset.x},${n.offset.y},`);
  }
  return e;
}
var xf = class {
  constructor(t) {
    this.openGlobalLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
      x: 0,
      y: 0
    }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ot(), this.latestPointerEvent = null, this.latestPanInfo = null, this.state = t;
  }
  get visualElement() {
    return this.state.visualElement;
  }
  start(t, { snapToCursor: e = !1, distanceThreshold: s } = {}) {
    if (this.state.isExiting) return;
    const n = (u) => {
      e && this.snapToCursor(u), this.stopAnimation();
    }, i = (u, c) => {
      this.stopAnimation();
      const { drag: d, dragPropagation: h, onDragStart: f } = this.getProps();
      d && !h && (this.openGlobalLock && this.openGlobalLock(), this.openGlobalLock = wh(d), !this.openGlobalLock) || (this.latestPointerEvent = u, this.latestPanInfo = c, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Tt((y) => {
        let g = this.getAxisMotionValue(y).get() || 0;
        if (fs(g) && (g = Ln(g, this.visualElement.current) || 0), E.test(g)) g = parseFloat(g);
        else if (Dt.test(g)) {
          const { projection: p } = this.visualElement;
          if (p && p.layout) {
            const x = p.layout.layoutBox[y];
            x && (g = ut(x) * (parseFloat(g) / 100));
          }
        }
        this.originPoint[y] = g;
      }), f && K.update(() => f(u, c), !1, !0), Js(this.visualElement, "transform"), this.state.setActive("whileDrag", !0));
    }, o = (u, c) => {
      this.latestPointerEvent = u, this.latestPanInfo = c;
      const { dragPropagation: d, dragDirectionLock: h, onDirectionLock: f, onDrag: y } = this.getProps();
      if (!d && !this.openGlobalLock) return;
      const { offset: g } = c;
      if (h && this.currentDirection === null) {
        if (this.currentDirection = Sf(g), this.currentDirection === null) return;
        f && f(this.currentDirection);
      }
      this.updateAxis("x", g), this.updateAxis("y", g), this.visualElement.render(), y && K.update(() => y(u, c), !1, !0);
    }, r = (u, c) => {
      this.latestPointerEvent = u, this.latestPanInfo = c, this.stop(u, c), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, a = () => {
      const { dragSnapToOrigin: u } = this.getProps();
      (u || this.constraints) && this.startAnimation({
        x: 0,
        y: 0
      });
    }, { dragSnapToOrigin: l } = this.getProps();
    this.panSession = new ha(t, {
      onSessionStart: n,
      onStart: i,
      onMove: o,
      onSessionEnd: r,
      resumeAnimation: a
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: l,
      distanceThreshold: s,
      contextWindow: aa(this.visualElement),
      element: this.state.element
    });
  }
  /**
  * @internal
  */
  stop(t, e, s) {
    const n = t || this.latestPointerEvent, i = e || this.latestPanInfo, o = this.isDragging;
    if (this.cancel(), !o || !i || !n) return;
    const { velocity: r } = i;
    this.startAnimation(r, s);
    const { onDragEnd: a } = this.getProps();
    a && K.postRender(() => a(n, i));
  }
  /**
  * @internal
  */
  cancel() {
    this.isDragging = !1;
    const { projection: t } = this.visualElement;
    t && (t.isAnimationBlocked = !1), this.endPanSession();
    const { dragPropagation: e } = this.getProps();
    !e && this.openGlobalLock && (this.openGlobalLock(), this.openGlobalLock = null), this.state.setActive("whileDrag", !1);
  }
  /**
  * Clean up the pan session without modifying other drag state.
  * Used during unmount to remove event listeners without affecting
  * projection animations or drag locks.
  * @internal
  */
  endPanSession() {
    this.panSession && this.panSession.end(), this.panSession = void 0;
  }
  updateAxis(t, e) {
    const { drag: s } = this.getProps();
    if (!e || !be(t, s, this.currentDirection)) return;
    const n = this.getAxisMotionValue(t);
    let i = this.originPoint[t] + e[t];
    this.constraints && this.constraints[t] && (i = hf(i, this.constraints[t], this.elastic[t])), n.set(i);
  }
  resolveConstraints() {
    var i;
    const { dragConstraints: t, dragElastic: e } = this.getProps(), s = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : (i = this.visualElement.projection) == null ? void 0 : i.layout, n = this.constraints;
    if (t && $t(t)) {
      const { projection: o } = this.visualElement;
      (!this.constraints || !o || this.scroll !== yr(o)) && (this.constraints = this.resolveRefConstraints());
    } else t && s ? this.constraints = ff(s.layoutBox, t) : this.constraints = !1;
    this.elastic = pf(e), n !== this.constraints && !$t(t) && s && this.constraints && !this.hasMutatedConstraints && Tt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = mf(s.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: e } = this.getProps();
    if (!t || !$t(t)) return !1;
    const s = t, { projection: n } = this.visualElement;
    if (!n || !n.layout) return !1;
    this.scroll = yr(n);
    const i = id(s, n.root, this.visualElement.getTransformPagePoint());
    let o = gf(n.layout.layoutBox, n.removeElementScroll(i));
    if (e) {
      const r = e(ed(o));
      this.hasMutatedConstraints = !!r, r && (o = Lo(r));
    }
    return o;
  }
  startAnimation(t, e) {
    const { drag: s, dragMomentum: n, dragElastic: i, dragTransition: o, dragSnapToOrigin: r, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, u = Tt((c) => {
      if (!be(c, e || s, this.currentDirection)) return;
      let d = l && l[c] || {};
      (r === !0 || r === c) && (d = {
        min: 0,
        max: 0
      });
      const h = i ? 200 : 1e6, f = i ? 40 : 1e7, y = {
        type: "inertia",
        velocity: n ? t[c] : 0,
        bounceStiffness: h,
        bounceDamping: f,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...d
      };
      return this.startAxisValueAnimation(c, y);
    });
    return Promise.all(u).then(a);
  }
  startAxisValueAnimation(t, e) {
    const s = this.getAxisMotionValue(t);
    return Js(this.visualElement, t), s.start(Fn(t, s, 0, e, this.visualElement, !1));
  }
  stopAnimation() {
    var t;
    (t = this.visualElement.projection) != null && t.isPresent && Tt((e) => this.getAxisMotionValue(e).stop());
  }
  /**
  * Drag works differently depending on which props are provided.
  *
  * - If _dragX and _dragY are provided, we output the gesture delta directly to those motion values.
  * - Otherwise, we apply the delta to the x/y motion values.
  */
  getAxisMotionValue(t) {
    const e = `_drag${t.toUpperCase()}`;
    return this.visualElement.getProps()[e] || this.visualElement.getValue(t, this.visualElement.latestValues[t] ?? 0);
  }
  /**
  * Measure the live box - projection.layout may or may not include the
  * drag transform, depending on when it was measured.
  */
  snapToCursor({ clientX: t, clientY: e }) {
    var r;
    const { drag: s } = this.getProps(), n = {
      x: t,
      y: e
    }, i = ((r = this.visualElement.getTransformPagePoint()) == null ? void 0 : r(n)) || n, o = this.visualElement.measureViewportBox();
    Tt((a) => {
      if (!be(a, s, this.currentDirection)) return;
      const l = this.getAxisMotionValue(a), { min: u, max: c } = o[a];
      l.set((l.get() || 0) + i[a] - H(u, c, 0.5));
    });
  }
  /**
  * When the viewport resizes we want to check if the measured constraints
  * have changed and, if so, reposition the element within those new constraints
  * relative to where it was before the resize.
  */
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: t, dragConstraints: e } = this.getProps(), { projection: s } = this.visualElement;
    if (!$t(e) || !s || !this.constraints) return;
    this.stopAnimation();
    const n = {
      x: 0,
      y: 0
    };
    Tt((o) => {
      const r = this.getAxisMotionValue(o);
      if (r && this.constraints !== !1) {
        const a = r.get();
        n[o] = yf({
          min: a,
          max: a
        }, this.constraints[o]);
      }
    });
    const { transformTemplate: i } = this.visualElement.getProps();
    this.state.element.style.transform = i ? i({}, "") : "none", s.root && s.root.updateScroll(), s.updateLayout(), this.constraints = !1, this.resolveConstraints(), Tt((o) => {
      const r = this.getAxisMotionValue(o);
      if (!be(o, t, null) || !r.get()) return;
      const { min: a, max: l } = this.constraints[o];
      r.set(H(a, l, n[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.state.element) return;
    vf.set(this.visualElement, this);
    const t = this.state.element, e = Te(t, "pointerdown", (l) => {
      const { drag: u, dragListener: c = !0 } = this.getProps(), d = l.target, h = d !== t && Th(d);
      u && c && !h && this.start(l);
    });
    let s;
    const n = () => {
      const { dragConstraints: l } = this.getProps();
      $t(l) && (this.constraints = this.resolveRefConstraints(), s || (s = bf(t, l, () => this.scalePositionWithinConstraints())));
    }, { projection: i } = this.visualElement, o = i.addEventListener("measure", n);
    i && !i.layout && (i.root && i.root.updateScroll(), i.updateLayout()), K.read(n);
    const r = De(window, "resize", () => this.scalePositionWithinConstraints()), a = i.addEventListener("didUpdate", (({ delta: l, hasLayoutChanged: u }) => {
      this.isDragging && u && (Tt((c) => {
        if (!be(c, this.getProps().drag, this.currentDirection)) return;
        const d = this.getAxisMotionValue(c);
        d && (this.originPoint[c] += l[c].translate, d.set(d.get() + l[c].translate));
      }), this.visualElement.render());
    }));
    return () => {
      r(), e(), o(), a && a(), s && s();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: e = !1, dragDirectionLock: s = !1, dragPropagation: n = !1, dragConstraints: i = !1, dragElastic: o = an, dragMomentum: r = !0 } = t;
    return {
      ...t,
      drag: e,
      dragDirectionLock: s,
      dragPropagation: n,
      dragConstraints: i,
      dragElastic: o,
      dragMomentum: r
    };
  }
};
function vr(t) {
  let e = !0;
  return () => {
    if (e) {
      e = !1;
      return;
    }
    t();
  };
}
function bf(t, e, s) {
  const n = sr(t, vr(s)), i = sr(e, vr(s));
  return () => {
    n(), i();
  };
}
function be(t, e, s) {
  return (e === !0 || e === t) && (s === null || s === t);
}
function Sf(t, e = 10) {
  let s = null;
  return Math.abs(t.y) > e ? s = "y" : Math.abs(t.x) > e && (s = "x"), s;
}
var ce, Tf = (ce = class extends Rt {
  constructor(e) {
    super(e), this.removeGroupControls = mt, this.removeListeners = mt, this.controls = new xf(e);
  }
  mount() {
    const { dragControls: e, drag: s } = this.state.options;
    e && (this.removeGroupControls = e.subscribe(this.controls)), this.prevDragControls = e, this.prevDrag = s, this.removeListeners = this.controls.addListeners() || mt;
  }
  update() {
    const { dragControls: e, drag: s } = this.state.options;
    e !== this.prevDragControls && (this.removeGroupControls(), this.removeGroupControls = e ? e.subscribe(this.controls) : mt, this.prevDragControls = e), this.prevDrag && !s && this.controls.stop(void 0, void 0, this.prevDrag), this.prevDrag = s;
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}, ce.key = "drag", ce), de, wf = (de = class extends Rt {
  constructor(e) {
    super(e), $o(da);
  }
  updatePrevLead(e) {
    const s = this.state.visualElement.projection;
    s.isPresent !== e && (s.isPresent = e, e ? !s.isLead() && (s == null || s.promote()) : s.isLead() && (s == null || s.relegate()));
  }
  updateLayoutGroup() {
    var r, a;
    const { layout: e, layoutId: s, layoutGroup: n } = this.state.options;
    (e || s) && (ze.hasEverUpdated = !0);
    const i = e || s ? n == null ? void 0 : n.group : void 0;
    if (i === this.registeredGroup) return;
    const o = this.state.visualElement.projection;
    o && ((r = this.registeredGroup) == null || r.remove(o)), this.registeredGroup = i, o && ((a = this.registeredGroup) == null || a.add(o));
  }
  didUpdate() {
    var e, s;
    (this.state.options.layout || this.state.options.layoutId || this.state.options.drag) && ((s = (e = this.state.visualElement.projection) == null ? void 0 : e.root) == null || s.didUpdate());
  }
  mount() {
    const e = this.state.options;
    if (e.layout || e.layoutId) {
      const s = this.state.visualElement.projection;
      if (e.layoutId) {
        const n = !Zh(this.state.element);
        s.isPresent = n, n ? s == null || s.promote() : s == null || s.relegate();
      }
    }
    this.updateLayoutGroup(), this.didUpdate();
  }
  update() {
    this.updateLayoutGroup();
  }
  unmount() {
    var s;
    const e = this.state.visualElement.projection;
    e && ((s = this.registeredGroup) == null || s.remove(e)), this.registeredGroup = void 0;
  }
  /**
  * Capture a layout snapshot. Options are always refreshed by the caller
  * before this runs (updateOptions → lifecycle hook), so the only remaining
  * signal is presence: an exiting element is treated as not present.
  */
  getSnapshot(e) {
    const s = this.state.visualElement.projection;
    this.updateLayoutGroup();
    const { layout: n, layoutId: i, drag: o, layoutDependency: r } = this.state.visualElement.props, a = this.state.visualElement.prevProps;
    !s || !n && !i && !o || ((o || a.layoutDependency !== r || r === void 0 || e !== s.isPresent) && s.willUpdate(), i && this.updatePrevLead(e), this.didUpdate());
  }
  refreshRootScroll() {
    var s, n, i;
    const e = (n = (s = this.state.visualElement) == null ? void 0 : s.projection) == null ? void 0 : n.root;
    e && this.state.options.layoutId && (e.scroll = void 0, (i = e.updateScroll) == null || i.call(e));
  }
}, de.key = "layout", de), Af = {
  renderer: tf,
  features: [
    Jh,
    Qh,
    sf,
    nf,
    rf,
    of,
    lf,
    df,
    Tf,
    wf
  ]
}, [Pf] = Le("LazyMotionContext"), [Vf, dp] = Le("AnimatePresenceContext");
function Cf(t) {
  return t.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
function pa() {
  return {
    transform: {},
    transformOrigin: {},
    style: {},
    vars: {}
  };
}
function Mf() {
  return {
    ...pa(),
    attrs: {}
  };
}
function Ef(t, e) {
  const s = pa();
  jn(s, t, e);
  const n = { ...s.style };
  n.transform === "" && delete n.transform;
  for (const i in s.vars) n[i] = s.vars[i];
  return Object.keys(n).length === 0 ? null : n;
}
function Df(t, e, s) {
  const n = Mf();
  Fo(n, t, ra(e), void 0, s);
  const i = {};
  for (const o in n.attrs) {
    const r = Nn.has(o) ? o : Cf(o);
    i[r] = n.attrs[o];
  }
  return {
    attrs: i,
    style: {
      ...n.style,
      ...n.vars
    }
  };
}
function kf(t, e = {}) {
  var p, x, C;
  const s = _h(null), n = Nh({}), i = Gh(), o = Vf({}), r = Pf({
    features: Ue({}),
    strict: !1
  }), a = Pr();
  function l() {
    return Pl(t, {
      layoutGroup: n,
      presenceContext: o,
      config: i.value
    });
  }
  function u() {
    return {
      ...a,
      ...l()
    };
  }
  const c = u();
  t.initial && c.layoutId && ((x = (p = He.current) == null ? void 0 : p.sharedNodes.get(c.layoutId)) != null && x.lead) && (c.initial = !1);
  const d = new Yh(c, s, e);
  $h(d), Je(r.features, (m) => {
    d.setBundle(m);
  }, {
    immediate: !0,
    flush: "pre"
  });
  function h() {
    var T;
    const m = d.type === "svg", M = { ...a };
    Object.keys(a).forEach((L) => {
      dt(a[L]) && (M[L] = a[L].get());
    });
    const R = ((T = d.visualElement) == null ? void 0 : T.latestValues) || d.latestValues;
    let D = {
      ...t.style,
      ...m ? {} : R
    };
    for (const L in D) dt(D[L]) && (D[L] = D[L].get());
    if (m) {
      const { attrs: L, style: B } = Df({
        ...R,
        ...D
      }, d.options.as, t.style);
      Object.assign(M, L), D = B;
    }
    t.drag && t.dragListener !== !1 && Object.assign(D, {
      userSelect: "none",
      WebkitUserSelect: "none",
      WebkitTouchCallout: "none",
      touchAction: t.drag === !0 ? "none" : `pan-${t.drag === "x" ? "y" : "x"}`
    });
    const v = Ef(D, t.transformTemplate);
    return v && (M.style = v), M;
  }
  const f = (C = br()) == null ? void 0 : C.proxy;
  function y() {
    const m = on(f == null ? void 0 : f.$el);
    d.mount(m);
  }
  wr(() => {
    d.updateOptions(u()), d.beforeUnmount();
  }), Ls(y);
  function g() {
    var m;
    (m = on(f == null ? void 0 : f.$el)) != null && m.isConnected || d.unmount();
  }
  return Tr(g), Wa(g), za(() => {
    d.isMounted() || y();
  }), Ha(() => {
    d.updateOptions(u()), d.beforeUpdate();
  }), Ar(() => {
    d.update();
  }), {
    getProps: l,
    getAttrs: h,
    layoutGroup: n,
    state: d
  };
}
var Rf = {
  fx: {
    type: Boolean,
    default: void 0
  },
  ignoreStrict: { type: Boolean },
  forwardMotionProps: {
    type: Boolean,
    default: !1
  },
  asChild: {
    type: Boolean,
    default: !1
  },
  whileDrag: { type: [
    String,
    Array,
    Object
  ] },
  whileHover: { type: [
    String,
    Array,
    Object
  ] },
  whilePress: { type: [
    String,
    Array,
    Object
  ] },
  whileInView: { type: [
    String,
    Array,
    Object
  ] },
  whileFocus: { type: [
    String,
    Array,
    Object
  ] },
  custom: { type: [
    String,
    Number,
    Object,
    Array
  ] },
  initial: {
    type: [
      String,
      Array,
      Object,
      Boolean
    ],
    default: void 0
  },
  animate: {
    type: [
      String,
      Array,
      Object
    ],
    default: void 0
  },
  exit: { type: [
    String,
    Array,
    Object
  ] },
  variants: { type: Object },
  inherit: {
    type: Boolean,
    default: void 0
  },
  style: { type: Object },
  transformTemplate: { type: Function },
  transition: { type: Object },
  onAnimationComplete: { type: Function },
  onUpdate: { type: Function },
  layout: {
    type: [Boolean, String],
    default: !1
  },
  layoutId: {
    type: String,
    default: void 0
  },
  layoutScroll: {
    type: Boolean,
    default: !1
  },
  layoutRoot: {
    type: Boolean,
    default: !1
  },
  layoutAnchor: {
    type: [Object, Boolean],
    default: void 0
  },
  "data-framer-portal-id": { type: String },
  crossfade: {
    type: Boolean,
    default: !0
  },
  layoutDependency: {
    type: null,
    default: void 0
  },
  onBeforeLayoutMeasure: { type: Function },
  onLayoutMeasure: { type: Function },
  onLayoutAnimationStart: { type: Function },
  onLayoutAnimationComplete: { type: Function },
  globalPressTarget: { type: Boolean },
  onPressStart: { type: Function },
  onPress: { type: Function },
  onPressCancel: { type: Function },
  onHoverStart: { type: Function },
  onHoverEnd: { type: Function },
  inViewOptions: { type: Object },
  onViewportEnter: { type: Function },
  onViewportLeave: { type: Function },
  drag: { type: [Boolean, String] },
  dragSnapToOrigin: { type: [Boolean, String] },
  dragDirectionLock: { type: Boolean },
  dragPropagation: { type: Boolean },
  dragConstraints: { type: [Boolean, Object] },
  dragElastic: {
    type: [
      Boolean,
      Number,
      Object
    ],
    default: 0.5
  },
  dragMomentum: {
    type: Boolean,
    default: !0
  },
  dragTransition: { type: Object },
  dragListener: {
    type: Boolean,
    default: !0
  },
  dragControls: { type: Object },
  onDragStart: { type: Function },
  onDragEnd: { type: Function },
  onDrag: { type: Function },
  onDirectionLock: { type: Function },
  onDragTransitionEnd: { type: Function },
  onMeasureDragConstraints: { type: Function },
  onPanSessionStart: { type: Function },
  onPanStart: { type: Function },
  onPan: { type: Function },
  onPanEnd: { type: Function }
}, Ff = /* @__PURE__ */ new Map(), Lf = /* @__PURE__ */ new Map();
function Bf(t) {
  if (!Array.isArray(t)) return [t];
  const e = [];
  for (const s of t) Array.isArray(s) ? e.push(...s) : e.push(s);
  return e;
}
function ma(t) {
  return t === !0 || t === "" ? "" : void 0;
}
var If = [
  "area",
  "img",
  "input"
];
function Of(t, e, s) {
  var n, i;
  if (typeof t == "string" && If.includes(t)) return Dr(t, e);
  if (t === "template") {
    if (!s.default) return null;
    const o = Bf(s.default()), r = o.findIndex((c) => c.type !== Ya);
    if (r === -1) return o;
    const a = o[r];
    (n = a.props) == null || delete n.ref;
    const l = a.props ? yt(e, a.props) : e;
    l.fx = ma(l.fx), e.class && ((i = a.props) != null && i.class) && delete a.props.class;
    const u = Xa(a, l);
    for (const c in l) c.startsWith("on") && (u.props || (u.props = {}), u.props[c] = l[c]);
    return o.length === 1 ? u : (o[r] = u, o);
  }
  return null;
}
function xr(t, e = {}) {
  const s = typeof t == "string", n = s ? t : t.name || "", i = e.renderer ? Ff : Lf;
  if (s && i.has(t)) return i.get(t);
  const o = ye({
    inheritAttrs: !1,
    props: {
      ...Rf,
      as: {
        type: [String, Object],
        default: t || "div"
      }
    },
    name: n ? `motion.${n}` : "Motion",
    setup(r, { slots: a }) {
      const { getProps: l, getAttrs: u, state: c } = kf(r, e);
      function d() {
        const h = c.element;
        if ((typeof r.as != "object" || r.asChild) && h) {
          const { style: f } = u();
          if (f) for (const [y, g] of Object.entries(f)) h.style[y] = g;
        }
      }
      return () => {
        const h = l(), f = u(), y = r.asChild ? "template" : r.as, g = {
          ...r.forwardMotionProps ? h : {},
          ...f,
          fx: ma(r.fx),
          onVnodeUpdated: d
        }, p = Of(y, g, a);
        return p !== null ? p : Dr(y, { ...g }, a);
      };
    }
  });
  return s && i.set(t, o), o;
}
function jf(t) {
  return new Proxy({}, { get(e, s) {
    return s === "create" ? (n, i) => xr(n, {
      ...i,
      ...t
    }) : xr(s, { ...t });
  } });
}
var _f = jf(Af), ga = _f.create("div");
const $f = { class: "min-w-0 max-w-3xl" }, Nf = {
  key: 0,
  class: "text-sm font-medium text-muted-foreground"
}, qf = { class: "mt-2 font-heading text-[2rem] leading-[1.08] font-semibold tracking-tight text-balance sm:text-[2.5rem] xl:text-5xl" }, Uf = {
  key: 0,
  class: "text-muted-foreground/80"
}, Gf = {
  key: 1,
  class: "mt-4 max-w-2xl text-base text-pretty text-muted-foreground"
}, Kf = {
  key: 0,
  class: "flex shrink-0 flex-wrap gap-2"
}, hp = {
  __name: "EnTete",
  props: {
    surtitre: { type: String, default: "" },
    titre: { type: String, required: !0 },
    suite: { type: String, default: "" },
    texte: { type: String, default: "" }
  },
  setup(t) {
    return (e, s) => (O(), Z(w(ga), {
      as: "header",
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
      class: "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
    }, {
      default: Y(() => [
        Qe("div", $f, [
          st(e.$slots, "avant"),
          t.surtitre ? (O(), rt("p", Nf, Et(t.surtitre), 1)) : At("", !0),
          Qe("h1", qf, [
            ts(Et(t.titre) + " ", 1),
            t.suite ? (O(), rt("span", Uf, Et(t.suite), 1)) : At("", !0)
          ]),
          t.texte ? (O(), rt("p", Gf, Et(t.texte), 1)) : At("", !0)
        ]),
        e.$slots.default ? (O(), rt("div", Kf, [
          st(e.$slots, "default")
        ])) : At("", !0)
      ]),
      _: 3
    }));
  }
}, Wf = {
  __name: "Empty",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "empty",
      class: nt(
        w(it)(
          "gap-4 rounded-2xl border-dashed p-12 flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, zf = {
  __name: "EmptyContent",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "empty-content",
      class: nt(
        w(it)(
          "gap-4 text-sm flex w-full max-w-sm min-w-0 flex-col items-center text-balance",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, Hf = {
  __name: "EmptyDescription",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("p", {
      "data-slot": "empty-description",
      class: nt(
        w(it)(
          "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, Yf = {
  __name: "EmptyHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "empty-header",
      class: nt(w(it)("gap-2 flex max-w-sm flex-col items-center", e.class))
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, Xf = ["data-variant"], Zf = {
  __name: "EmptyMedia",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    variant: { type: null, required: !1, default: "default" }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "empty-icon",
      "data-variant": t.variant,
      class: nt(w(it)(w(Qf)({ variant: t.variant }), e.class))
    }, [
      st(s.$slots, "default")
    ], 10, Xf));
  }
}, Jf = {
  __name: "EmptyTitle",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      "data-slot": "empty-title",
      class: nt(
        w(it)("text-lg font-medium tracking-tight font-heading", e.class)
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, Qf = un(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg:not([class*=size-])]:size-5"
      }
    },
    defaultVariants: { variant: "default" }
  }
), fp = {
  __name: "EtatVide",
  props: {
    icone: { type: [Array, Object], required: !0 },
    titre: { type: String, required: !0 },
    texte: { type: String, default: "" }
  },
  setup(t) {
    return (e, s) => (O(), Z(w(Wf), { class: "border-0" }, {
      default: Y(() => [
        ht(w(Yf), null, {
          default: Y(() => [
            ht(w(Zf), { variant: "icon" }, {
              default: Y(() => [
                ht(we, { icone: t.icone }, null, 8, ["icone"])
              ]),
              _: 1
            }),
            ht(w(Jf), null, {
              default: Y(() => [
                ts(Et(t.titre), 1)
              ]),
              _: 1
            }),
            t.texte ? (O(), Z(w(Hf), { key: 0 }, {
              default: Y(() => [
                ts(Et(t.texte), 1)
              ]),
              _: 1
            })) : At("", !0)
          ]),
          _: 1
        }),
        e.$slots.default ? (O(), Z(w(zf), { key: 0 }, {
          default: Y(() => [
            st(e.$slots, "default")
          ]),
          _: 3
        })) : At("", !0)
      ]),
      _: 3
    }));
  }
}, tp = ["data-orientation"], pp = {
  __name: "Field",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    orientation: { type: null, required: !1, default: "vertical" }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("div", {
      role: "group",
      "data-slot": "field",
      "data-orientation": t.orientation,
      class: nt(w(it)(w(np)({ orientation: t.orientation }), e.class))
    }, [
      st(s.$slots, "default")
    ], 10, tp));
  }
}, mp = {
  __name: "FieldDescription",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("p", {
      "data-slot": "field-description",
      class: nt(
        w(it)(
          "text-muted-foreground text-left text-sm [[data-variant=legend]+&]:-mt-1.5 leading-normal font-normal group-has-data-horizontal/field:text-balance",
          "last:mt-0 nth-last-2:-mt-1",
          "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, ep = {
  __name: "Label",
  props: {
    for: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t, s = kr(e, "class");
    return (n, i) => (O(), Z(w(fl), yt({ "data-slot": "label" }, w(s), {
      class: w(it)(
        "gap-2 text-sm leading-none font-medium group-data-[disabled=true]:opacity-50 peer-disabled:opacity-50 flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed",
        e.class
      )
    }), {
      default: Y(() => [
        st(n.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, gp = {
  __name: "FieldLabel",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), Z(w(ep), {
      "data-slot": "field-label",
      class: nt(
        w(it)(
          "has-data-checked:bg-input/30 gap-2 group-data-[disabled=true]/field:opacity-50 has-[>[data-slot=field]]:rounded-2xl has-[>[data-slot=field]]:border *:data-[slot=field]:p-4 group/field-label peer/field-label flex w-fit leading-snug",
          "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
          e.class
        )
      )
    }, {
      default: Y(() => [
        st(s.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, sp = ["data-variant"], yp = {
  __name: "FieldLegend",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    variant: { type: String, required: !1, default: "legend" }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("legend", {
      "data-slot": "field-legend",
      "data-variant": t.variant,
      class: nt(
        w(it)(
          "mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 10, sp));
  }
}, vp = {
  __name: "FieldSet",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t;
    return (s, n) => (O(), rt("fieldset", {
      "data-slot": "field-set",
      class: nt(
        w(it)(
          "gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3 flex flex-col",
          e.class
        )
      )
    }, [
      st(s.$slots, "default")
    ], 2));
  }
}, np = un(
  "data-[invalid=true]:text-destructive gap-3 group/field flex w-full",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal: "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        responsive: "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px"
      }
    },
    defaultVariants: { orientation: "vertical" }
  }
), ip = {
  key: 1,
  class: "tabular-nums text-muted-foreground"
}, xp = {
  __name: "ChoixSegments",
  props: /* @__PURE__ */ Fr({
    options: { type: Array, required: !0 },
    etiquette: { type: String, required: !0 },
    aLaLigne: { type: Boolean, default: !1 },
    class: { type: null, default: void 0 }
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const e = Rr(t, "modelValue"), s = t;
    function n(i) {
      i && (e.value = i);
    }
    return (i, o) => (O(), Z(w(gl), {
      type: "single",
      "model-value": e.value,
      "aria-label": t.etiquette,
      class: nt(w(it)("max-w-full gap-0.5 rounded-3xl bg-muted p-1 text-muted-foreground", t.aLaLigne ? "flex flex-wrap" : "no-scrollbar inline-flex h-10 items-center overflow-x-auto rounded-full", s.class)),
      "onUpdate:modelValue": n
    }, {
      default: Y(() => [
        (O(!0), rt(Er, null, Za(t.options, (r) => (O(), Z(w(bl), yt({
          key: r.valeur,
          value: r.valeur
        }, { ref_for: !0 }, r.attrs, {
          type: "button",
          class: "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:text-muted-foreground dark:data-[state=on]:bg-input/40 dark:data-[state=on]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
        }), {
          default: Y(() => [
            r.icone ? (O(), Z(we, {
              key: 0,
              icone: r.icone
            }, null, 8, ["icone"])) : At("", !0),
            ts(" " + Et(r.libelle) + " ", 1),
            r.compte != null ? (O(), rt("span", ip, Et(r.compte), 1)) : At("", !0)
          ]),
          _: 2
        }, 1040, ["value"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "aria-label", "class"]));
  }
}, bp = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "ChampRecherche",
  props: /* @__PURE__ */ Fr({
    etiquette: { type: String, required: !0 },
    indication: { type: String, required: !0 },
    class: { type: null, default: void 0 }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const e = Rr(t, "modelValue");
    return (s, n) => (O(), Z(w(tl), {
      class: nt(["h-10", s.$props.class])
    }, {
      default: Y(() => [
        ht(w(qn), null, {
          default: Y(() => [
            ht(we, { icone: w(Ja) }, null, 8, ["icone"])
          ]),
          _: 1
        }),
        ht(w(Al), yt({
          modelValue: e.value,
          "onUpdate:modelValue": n[0] || (n[0] = (i) => e.value = i)
        }, s.$attrs, {
          type: "search",
          placeholder: t.indication,
          "aria-label": t.etiquette,
          class: "[&::-webkit-search-cancel-button]:hidden"
        }), null, 16, ["modelValue", "placeholder", "aria-label"]),
        e.value ? (O(), Z(w(qn), {
          key: 0,
          align: "inline-end"
        }, {
          default: Y(() => [
            ht(w(wl), {
              size: "icon-xs",
              "aria-label": "Effacer la recherche",
              onClick: n[1] || (n[1] = (i) => e.value = "")
            }, {
              default: Y(() => [
                ht(we, { icone: w(Qa) }, null, 8, ["icone"])
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : At("", !0)
      ]),
      _: 1
    }, 8, ["class"]));
  }
}), Sp = {
  __name: "Badge",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    variant: { type: null, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(t) {
    const e = t, s = kr(e, "class");
    return (n, i) => (O(), Z(w(Wt), yt({
      "data-slot": "badge",
      "data-variant": t.variant,
      class: w(it)(w(rp)({ variant: t.variant }), e.class)
    }, w(s)), {
      default: Y(() => [
        st(n.$slots, "default")
      ]),
      _: 3
    }, 16, ["data-variant", "class"]));
  }
}, rp = un(
  "h-5 gap-1 rounded-3xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive: "bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20",
        // Open Projets : les deux états d'un contenu, publié ou à valider
        success: "bg-success/10 text-success dark:bg-success/15",
        warning: "bg-warning/10 text-warning dark:bg-warning/15",
        outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline"
      }
    },
    defaultVariants: { variant: "default" }
  }
), op = {
  __name: "NumberTicker",
  props: {
    value: { type: Number, required: !1, default: 0 },
    direction: { type: String, required: !1, default: "up" },
    duration: { type: Number, required: !1, default: 1e3 },
    delay: { type: Number, required: !1, default: 0 },
    decimalPlaces: { type: Number, required: !1, default: 0 },
    class: { type: String, required: !1 },
    transition: { type: null, required: !1, default: "easeOutCubic" }
  },
  setup(t) {
    const e = t, s = Ue(), n = Ue(e.direction === "down" ? e.value : 0), i = el(n, {
      delay: e.delay,
      duration: e.duration,
      transition: sl[e.transition]
    }), o = Kt(() => new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: e.decimalPlaces,
      maximumFractionDigits: e.decimalPlaces
    }).format(Number(i.value.toFixed(e.decimalPlaces)))), r = nl(s, { threshold: 0 }), a = Ue(!1), l = Je(
      r,
      (u) => {
        u && !a.value && (a.value = !0, n.value = e.direction === "down" ? 0 : e.value, l());
      },
      { immediate: !0 }
    );
    return Je(
      () => e.value,
      (u) => {
        a.value && (n.value = e.direction === "down" ? 0 : u);
      }
    ), (u, c) => (O(), rt("span", {
      ref_key: "spanRef",
      ref: s,
      class: nt(w(it)("inline-block tabular-nums", e.class))
    }, Et(o.value), 3));
  }
}, ap = { class: "mt-1 text-xs leading-snug text-pretty text-muted-foreground sm:text-sm" }, Tp = {
  __name: "ChiffreCle",
  props: {
    icone: { type: [Array, Object], required: !0 },
    valeur: { type: Number, default: null },
    libelle: { type: String, required: !0 },
    ton: { type: String, default: "neutre" },
    rang: { type: Number, default: 0 },
    cliquable: { type: Boolean, default: !1 },
    actif: { type: Boolean, default: !1 }
  },
  emits: ["choisir"],
  setup(t, { emit: e }) {
    const s = t, n = e, i = {
      neutre: { icone: "bg-muted text-foreground", chiffre: "" },
      attention: { icone: "bg-warning/10 text-warning", chiffre: "text-warning" },
      succes: { icone: "bg-success/10 text-success", chiffre: "" }
    };
    return (o, r) => (O(), Z(w(ga), {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, delay: 0.08 + s.rang * 0.07, ease: [0.16, 1, 0.3, 1] },
      class: "min-w-0"
    }, {
      default: Y(() => [
        (O(), Z(ln(t.cliquable ? "button" : "div"), {
          type: t.cliquable ? "button" : void 0,
          "aria-pressed": t.cliquable ? t.actif : void 0,
          class: nt(w(it)(
            "flex h-full w-full flex-col items-start rounded-3xl bg-card p-4 text-left text-card-foreground shadow-sm ring-1 ring-foreground/5 sm:p-5 dark:ring-foreground/10",
            t.cliquable && "cursor-pointer transition-[box-shadow,transform] outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50",
            t.actif && "ring-2 ring-foreground/20 dark:ring-foreground/30"
          )),
          onClick: r[0] || (r[0] = (a) => t.cliquable && n("choisir"))
        }, {
          default: Y(() => [
            Qe("span", {
              class: nt(["flex size-9 items-center justify-center rounded-xl [&_svg]:size-[1.1rem]", i[t.ton].icone])
            }, [
              ht(we, { icone: t.icone }, null, 8, ["icone"])
            ], 2),
            t.valeur == null ? (O(), Z(w(Tl), {
              key: 0,
              class: "mt-4 h-9 w-12 rounded-xl"
            })) : (O(), Z(w(op), {
              key: 1,
              value: t.valeur,
              class: nt(w(it)("mt-3 font-heading text-3xl font-semibold tracking-tight sm:mt-4 sm:text-4xl", i[t.ton].chiffre))
            }, null, 8, ["value", "class"])),
            Qe("span", ap, Et(t.libelle), 1)
          ]),
          _: 1
        }, 8, ["type", "aria-pressed", "class"]))
      ]),
      _: 1
    }, 8, ["transition"]));
  }
};
function wp(t, e) {
  const s = new Date(t);
  if (Number.isNaN(s.getTime())) return "";
  const n = Math.floor((Date.now() - s.getTime()) / 6e4);
  if (n < 1) return "à l'instant";
  if (n < 60) return `il y a ${n} minute${n > 1 ? "s" : ""}`;
  const i = Math.floor(n / 60);
  if (i < 24) return `il y a ${i} heure${i > 1 ? "s" : ""}`;
  const o = Math.floor(i / 24);
  return o === 1 ? "hier" : o < 7 ? `il y a ${o} jours` : `le ${e(t)}`;
}
export {
  up as A,
  ga as M,
  dl as R,
  pp as _,
  gp as a,
  Sl as b,
  vp as c,
  yp as d,
  mp as e,
  Sp as f,
  hp as g,
  Tp as h,
  wp as i,
  xp as j,
  bp as k,
  Tl as l,
  fp as m,
  Lr as n,
  il as o,
  K as p,
  Gh as q,
  dp as r,
  ep as s,
  Br as u
};
