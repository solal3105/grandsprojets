import { i as j, bj as te, O as U, c as $, bk as ae, e as re, S as se, a6 as le, o as z, w as ne, a3 as ue, a7 as oe, bl as ie, bm as de, bn as ce, s as fe, _ as me, bo as pe, n as ge, bp as ve, d as F, aL as ye, u as T, q as i, h as v, j as b, k as x, m as h, l as r, P as V, J as be, N as he, U as H, a0 as k, V as Y, W as _, ae as D, bg as xe, Y as J, x as _e, bh as qe, at as m, aM as Se, av as W, a4 as we, y as Ve, z as Ie, aj as Q, an as C, ap as S, ak as A, al as B, ar as $e, b8 as G, ad as ke, bq as Ce, b9 as K, au as Fe, aw as Te, ao as Ae } from "./DropdownMenuItem-CDOjY0TN.js";
function Be(e) {
  return e == null;
}
function X(e, t) {
  return Be(e) ? !1 : Array.isArray(e) ? e.some((a) => j(a, t)) : j(e, t);
}
function Z() {
  var t, a;
  const e = (a = (t = te()) == null ? void 0 : t.vnode) == null ? void 0 : a.scopeId;
  return e ? { [e]: "" } : {};
}
function Re({ type: e, defaultValue: t, modelValue: a }) {
  const s = a || t;
  return a !== void 0 || t !== void 0 ? Array.isArray(s) ? "multiple" : "single" : e ?? "single";
}
function Me({ type: e, defaultValue: t, modelValue: a }) {
  return e || Re({
    type: e,
    defaultValue: t,
    modelValue: a
  });
}
function je({ type: e, defaultValue: t }) {
  return t !== void 0 ? t : e === "single" ? void 0 : [];
}
function De(e, t) {
  const a = $(() => Me(e)), s = U(e, "modelValue", t, {
    defaultValue: je(e),
    passive: e.modelValue === void 0,
    deep: !0
  });
  function n(u) {
    if (a.value === "single") s.value = j(u, s.value) ? void 0 : u;
    else {
      const c = Array.isArray(s.value) ? [...s.value || []] : [s.value].filter(Boolean);
      if (X(c, u)) {
        const d = c.findIndex((f) => j(f, u));
        c.splice(d, 1);
      } else c.push(u);
      s.value = c;
    }
  }
  const o = $(() => a.value === "single");
  return {
    modelValue: s,
    changeModelValue: n,
    isSingle: o
  };
}
function Ee(e) {
  var O;
  const t = ae(), a = re(), s = () => {
    var l;
    return ((l = e.tabStopId) == null ? void 0 : l.call(e)) || a;
  }, n = () => {
    var l;
    return ((l = e.focusable) == null ? void 0 : l.call(e)) ?? !0;
  }, o = fe(!1), u = n() && t.claimPreMountTabStop(s(), !!((O = e.active) != null && O.call(e))), c = new se(t.tabStop);
  le(() => c.release());
  const d = () => c.read(s()) || u && !t.tabStop.active && !o.value;
  let f = !1;
  const p = (l) => {
    l !== f && (f = l, l ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
  };
  z(() => {
    o.value = !0, p(n());
  }), ne(n, (l) => {
    o.value && p(l);
  }), ue(() => p(!1));
  function g(l) {
    var P;
    if (l.defaultPrevented) return;
    if (l.key === "Tab" && l.shiftKey) {
      t.onItemShiftTab();
      return;
    }
    if (l.target !== l.currentTarget) return;
    const I = me(l, t.orientation.value, t.dir.value);
    if (I !== void 0) {
      if (l.metaKey || l.ctrlKey || l.altKey || !((P = e.allowShiftKey) != null && P.call(e)) && l.shiftKey) return;
      l.preventDefault();
      let q = t.getItems().map((M) => M.ref);
      if (I === "last") q.reverse();
      else if (I === "prev" || I === "next") {
        I === "prev" && q.reverse();
        const M = q.indexOf(l.currentTarget);
        q = t.loop.value ? pe(q, M + 1) : q.slice(M + 1);
      }
      ge(() => ve(q));
    }
  }
  let y;
  const w = (l) => {
    l !== y && (y == null || y.removeEventListener("keydown", g), y = l, l == null || l.addEventListener("keydown", g));
  };
  oe(() => w(void 0));
  const R = () => w(e.element.value ?? void 0);
  z(R), ie(R), de(e.element, () => {
    var l;
    return (l = e.value) == null ? void 0 : l.call(e);
  });
  function E(l) {
    n() ? t.onItemFocus(s()) : l.preventDefault();
  }
  function L() {
    t.onItemFocus(s());
  }
  function N(l) {
    w(l.currentTarget);
  }
  return { attrs: () => {
    var l;
    return {
      [ce]: "",
      tabindex: d() ? 0 : -1,
      "data-orientation": t.orientation.value,
      "data-active": (l = e.active) != null && l.call(e) ? "" : void 0,
      "data-disabled": n() ? void 0 : "",
      onMousedown: E,
      onFocus: L,
      onFocusin: N
    };
  } };
}
var Le = /* @__PURE__ */ F({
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
  setup(e) {
    const t = e, a = ye(), { forwardRef: s, currentElement: n } = T(), o = Ee({
      element: n,
      tabStopId: () => t.tabStopId,
      focusable: () => t.focusable,
      active: () => t.active,
      allowShiftKey: () => t.allowShiftKey,
      value: () => a.value
    });
    function u() {
      let c = a;
      if ("value" in c) {
        const { value: d, ...f } = c;
        c = f;
      }
      return h(c, o.attrs());
    }
    return (c, d) => (i(), v(r(V), h(u(), {
      ref: r(s),
      as: e.as,
      "as-child": e.asChild
    }), {
      default: b(() => [x(c.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child"]));
  }
}), Ge = Le, Ke = /* @__PURE__ */ F({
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
  setup(e) {
    const t = e;
    return T(), (a, s) => (i(), v(r(V), h(t, { onMousedown: s[0] || (s[0] = (n) => {
      !n.defaultPrevented && n.detail > 1 && n.preventDefault();
    }) }), {
      default: b(() => [x(a.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ne = Ke;
const [ee, Oe] = /* @__PURE__ */ _e("ToggleGroupRoot");
var Pe = /* @__PURE__ */ F({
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
  setup(e, { emit: t }) {
    const a = e, s = t, { loop: n, rovingFocus: o, disabled: u, dir: c } = be(a), d = he(c), { forwardRef: f, currentElement: p } = T(), { modelValue: g, changeModelValue: y, isSingle: w } = De(a, s), R = J(p), E = Oe({
      isSingle: w,
      modelValue: g,
      changeModelValue: y,
      dir: d,
      orientation: a.orientation,
      loop: n,
      rovingFocus: o,
      disabled: u
    });
    return H("toggle-group", E, a, p), qe(() => o.value && (g.value == null || Array.isArray(g.value) && g.value.length === 0)), (L, N) => (i(), v(D(r(o) ? r(xe) : r(V)), {
      "as-child": "",
      orientation: r(o) ? e.orientation : void 0,
      dir: r(d),
      loop: r(o) ? r(n) : void 0
    }, {
      default: b(() => [k(r(V), {
        ref: r(f),
        role: "group",
        "as-child": e.asChild,
        as: e.as
      }, {
        default: b(() => [x(L.$slots, "default", { modelValue: r(g) }), r(R) && e.name ? (i(), v(Y, {
          key: 0,
          name: e.name,
          required: e.required,
          disabled: r(u),
          value: r(g)
        }, null, 8, [
          "name",
          "required",
          "disabled",
          "value"
        ])) : _("v-if", !0)]),
        _: 3
      }, 8, ["as-child", "as"])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), ze = Pe, Ue = /* @__PURE__ */ F({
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
  setup(e, { emit: t }) {
    const a = e, s = t, { forwardRef: n, currentElement: o } = T(), u = Z(), c = ee(null), d = U(a, "modelValue", s, {
      defaultValue: a.defaultValue,
      passive: a.modelValue === void 0
    });
    function f() {
      d.value = !d.value;
    }
    c || H("toggle", d, a, o);
    const p = $(() => d.value ? "on" : "off"), g = J(o);
    return (y, w) => (i(), m(W, null, [k(r(V), h({
      ref: r(n),
      type: e.as === "button" ? "button" : void 0,
      "as-child": a.asChild,
      as: e.as,
      "aria-pressed": r(d),
      "data-state": p.value,
      "data-disabled": e.disabled ? "" : void 0,
      disabled: r(Se)(e.disabled, a.as, a.asChild)
    }, {
      ...r(u),
      ...y.$attrs
    }, { onClick: f }), {
      default: b(() => [x(y.$slots, "default", {
        modelValue: r(d),
        disabled: e.disabled,
        pressed: r(d),
        state: p.value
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
    ]), r(g) && e.name && !r(c) ? (i(), v(Y, h({
      key: 0,
      type: "checkbox",
      name: e.name,
      value: r(d),
      checked: !!r(d),
      disabled: e.disabled,
      required: e.required
    }, r(u)), null, 16, [
      "name",
      "value",
      "checked",
      "disabled",
      "required"
    ])) : _("v-if", !0)], 64));
  }
}), He = Ue, Ye = /* @__PURE__ */ F({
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
  setup(e) {
    const t = e, a = ee(), s = $(() => {
      var d;
      return ((d = a.disabled) == null ? void 0 : d.value) || t.disabled;
    }), n = $(() => X(a.modelValue.value, t.value)), { forwardRef: o, currentElement: u } = T();
    we(a, t, u);
    const c = Z();
    return (d, f) => (i(), v(D(r(a).rovingFocus.value ? r(Ge) : r(V)), h({ "as-child": "" }, r(a).rovingFocus.value ? {
      focusable: !s.value,
      active: n.value
    } : {}), {
      default: b(() => [k(r(He), h({
        ...r(c),
        ...t
      }, {
        ref: r(o),
        disabled: s.value,
        "model-value": n.value,
        "onUpdate:modelValue": f[0] || (f[0] = (p) => r(a).changeModelValue(e.value))
      }), {
        default: b((p) => [x(d.$slots, "default", Ve(Ie(p)))]),
        _: 3
      }, 16, ["disabled", "model-value"])]),
      _: 3
    }, 16));
  }
}), Je = Ye;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ct = Q("ChevronDownIcon", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ft = Q("CircleIcon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
]), We = { class: "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" }, Qe = { class: "min-w-0" }, Xe = { class: "adm-page-title text-2xl font-semibold tracking-tight" }, Ze = {
  key: 0,
  class: "mt-1 max-w-2xl text-pretty text-sm text-muted-foreground"
}, et = {
  key: 0,
  class: "flex shrink-0 flex-wrap gap-2"
}, mt = {
  __name: "EnTetePage",
  props: {
    titre: { type: String, required: !0 },
    texte: { type: String, default: "" }
  },
  setup(e) {
    return (t, a) => (i(), m("header", We, [
      C("div", Qe, [
        C("h1", Xe, S(e.titre), 1),
        e.texte ? (i(), m("p", Ze, S(e.texte), 1)) : _("", !0)
      ]),
      t.$slots.default ? (i(), m("div", et, [
        x(t.$slots, "default")
      ])) : _("", !0)
    ]));
  }
}, pt = {
  __name: "Badge",
  props: {
    variant: { type: String, default: void 0 },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const t = e;
    return (a, s) => (i(), m("span", {
      class: A(r(B)(r(tt)({ variant: e.variant }), t.class))
    }, [
      x(a.$slots, "default")
    ], 2));
  }
}, tt = $e(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground shadow",
        outline: "text-foreground",
        // Hors shadcn : les deux états d'un projet ou d'une invitation
        warning: "border-transparent bg-warning/10 text-warning",
        success: "border-transparent bg-success/10 text-success"
      }
    },
    defaultVariants: { variant: "default" }
  }
), gt = {
  __name: "Label",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const t = e;
    return (a, s) => (i(), v(r(Ne), {
      class: A(r(B)("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", t.class))
    }, {
      default: b(() => [
        x(a.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, vt = {
  __name: "Skeleton",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const t = e;
    return (a, s) => (i(), m("div", {
      class: A(r(B)("animate-pulse rounded-md bg-primary/10", t.class))
    }, null, 2));
  }
}, at = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "Input",
  props: /* @__PURE__ */ K({ class: { type: null, default: void 0 } }, {
    modelValue: { type: [String, Number], default: void 0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = G(e, "modelValue"), a = e;
    return (s, n) => ke((i(), m("input", h({
      "onUpdate:modelValue": n[0] || (n[0] = (o) => t.value = o)
    }, s.$attrs, {
      class: r(B)("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 md:text-sm", a.class)
    }), null, 16)), [
      [Ce, t.value]
    ]);
  }
}), rt = { class: "sr-only" }, yt = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "ChampRecherche",
  props: /* @__PURE__ */ K({
    etiquette: { type: String, required: !0 },
    indication: { type: String, required: !0 },
    class: { type: null, default: void 0 }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = G(e, "modelValue");
    return (a, s) => (i(), m("label", {
      class: A(["relative block", a.$props.class])
    }, [
      C("span", rt, S(e.etiquette), 1),
      k(r(Fe), {
        class: "pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
        "aria-hidden": "true"
      }),
      k(r(at), h({
        modelValue: t.value,
        "onUpdate:modelValue": s[0] || (s[0] = (n) => t.value = n)
      }, a.$attrs, {
        type: "search",
        placeholder: e.indication,
        class: "pl-8"
      }), null, 16, ["modelValue", "placeholder"])
    ], 2));
  }
}), st = {
  key: 1,
  class: "tabular-nums text-muted-foreground"
}, bt = {
  __name: "ChoixSegments",
  props: /* @__PURE__ */ K({
    options: { type: Array, required: !0 },
    etiquette: { type: String, required: !0 },
    aLaLigne: { type: Boolean, default: !1 },
    class: { type: null, default: void 0 }
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = G(e, "modelValue"), a = e;
    function s(n) {
      n && (t.value = n);
    }
    return (n, o) => (i(), v(r(ze), {
      type: "single",
      "model-value": t.value,
      "aria-label": e.etiquette,
      class: A(r(B)("max-w-full gap-1 rounded-lg bg-muted p-1 text-muted-foreground", e.aLaLigne ? "flex flex-wrap" : "inline-flex h-9 items-center overflow-x-auto", a.class)),
      "onUpdate:modelValue": s
    }, {
      default: b(() => [
        (i(!0), m(W, null, Te(e.options, (u) => (i(), v(r(Je), h({
          key: u.valeur,
          value: u.valeur
        }, { ref_for: !0 }, u.attrs, {
          type: "button",
          class: "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-all hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow [&_svg]:size-4 [&_svg]:shrink-0"
        }), {
          default: b(() => [
            u.icone ? (i(), v(D(u.icone), {
              key: 0,
              "aria-hidden": "true"
            })) : _("", !0),
            Ae(" " + S(u.libelle) + " ", 1),
            u.compte != null ? (i(), m("span", st, S(u.compte), 1)) : _("", !0)
          ]),
          _: 2
        }, 1040, ["value"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "aria-label", "class"]));
  }
}, lt = { class: "adm-empty flex flex-col items-center gap-2 px-6 py-12 text-center" }, nt = { class: "mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-foreground" }, ut = { class: "adm-empty__title text-lg font-medium tracking-tight" }, ot = {
  key: 0,
  class: "max-w-sm text-pretty text-sm text-muted-foreground"
}, it = {
  key: 1,
  class: "mt-3"
}, ht = {
  __name: "EtatVide",
  props: {
    icone: { type: [Object, Function], required: !0 },
    titre: { type: String, required: !0 },
    texte: { type: String, default: "" }
  },
  setup(e) {
    return (t, a) => (i(), m("div", lt, [
      C("div", nt, [
        (i(), v(D(e.icone), {
          class: "size-5",
          "aria-hidden": "true"
        }))
      ]),
      C("p", ut, S(e.titre), 1),
      e.texte ? (i(), m("p", ot, S(e.texte), 1)) : _("", !0),
      t.$slots.default ? (i(), m("div", it, [
        x(t.$slots, "default")
      ])) : _("", !0)
    ]));
  }
};
function xt(e, t) {
  const a = new Date(e);
  if (Number.isNaN(a.getTime())) return "";
  const s = Math.floor((Date.now() - a.getTime()) / 6e4);
  if (s < 1) return "à l'instant";
  if (s < 60) return `il y a ${s} minute${s > 1 ? "s" : ""}`;
  const n = Math.floor(s / 60);
  if (n < 24) return `il y a ${n} heure${n > 1 ? "s" : ""}`;
  const o = Math.floor(n / 24);
  return o === 1 ? "hier" : o < 7 ? `il y a ${o} jours` : `le ${t(e)}`;
}
export {
  ct as C,
  Ge as R,
  vt as _,
  Be as a,
  pt as b,
  bt as c,
  yt as d,
  gt as e,
  ht as f,
  xt as g,
  at as h,
  X as i,
  mt as j,
  ft as k,
  Z as u
};
