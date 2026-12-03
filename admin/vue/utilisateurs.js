import { ag as Ae, d as W, a2 as ge, a0 as ye, b as N, o as u, V as S, t as l, g as i, r as B, j as e, m as V, i as Z, B as Q, f as g, ah as _e, Q as I, ai as P, aj as be, e as L, ak as Ie, al as De, am as Oe, Y as he, an as Pe, ao as Fe, A as ue, ap as Ee, aq as ze, k as R, ar as Me, a7 as Ge, C as X, E as ee, a as ae, G as Ue, H as z, I as D, J as Te, K as We, L as ke, _ as E, M as qe, N as Ne, O as v, R as Ke, l as te, S as He, as as w, ae as se, T as Je, at as Ye, au as xe, w as Ce, av as A, aw as j, ax as G, ay as de, az as Ze, aA as Qe, aB as Xe, aC as ea, aD as aa, aE as ta, aF as sa, aG as la, aH as ce, aI as ra } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { u as $e, R as ia, _ as na, a as pe, b as oa, c as ua, d as da, e as ca, f as fe, A as pa, i as fa, g as ma, h as K, j as va, k as ga, l as M, m as me } from "./dates-Dj1RCaKb.js";
import { T as ya, _ as _a, b as ba, c as ha, d as ka, e as qa, f as xa, U as H } from "./DropdownMenuLabel-Curf8wbE.js";
const Ca = "radio.select";
function $a(a, s, t) {
  Ae(Ca, t, {
    originalEvent: a,
    value: s
  });
}
var wa = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "Radio",
  props: {
    id: {
      type: String,
      required: !1
    },
    value: {
      type: null,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: !1
    },
    checked: {
      type: Boolean,
      required: !1,
      default: void 0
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
  emits: ["update:checked", "select"],
  setup(a, { emit: s }) {
    const t = a, n = s, p = ge(t, "checked", n, { passive: t.checked === void 0 }), { value: b } = ye(t), { forwardRef: r, currentElement: d } = N(), y = be(d), h = $e(), _ = L(() => {
      var o;
      return t.id && d.value ? (o = document.querySelector(`[for="${t.id}"]`)) == null ? void 0 : o.innerText : void 0;
    });
    function m(o) {
      t.disabled || $a(o, t.value, (c) => {
        n("select", c), !(c != null && c.defaultPrevented) && (p.value = !0, y.value && c.stopPropagation());
      });
    }
    return (o, c) => (u(), S(P, null, [l(e(Q), V({
      id: a.id,
      ref: e(r),
      role: "radio",
      type: a.as === "button" ? "button" : void 0,
      as: a.as,
      "aria-checked": e(p) ?? !1,
      "aria-label": _.value,
      "as-child": a.asChild,
      disabled: a.disabled ? "" : void 0,
      "data-state": e(p) ? "checked" : "unchecked",
      "data-disabled": a.disabled ? "" : void 0,
      value: e(b),
      required: a.required ? "" : void 0,
      name: a.name
    }, {
      ...e(h),
      ...o.$attrs
    }, { onClick: Z(m, ["stop"]) }), {
      default: i(() => [B(o.$slots, "default", { checked: e(p) })]),
      _: 3
    }, 16, [
      "id",
      "type",
      "as",
      "aria-checked",
      "aria-label",
      "as-child",
      "disabled",
      "data-state",
      "data-disabled",
      "value",
      "required",
      "name"
    ]), e(y) && a.name ? (u(), g(e(_e), V({
      key: 0,
      type: "radio",
      tabindex: "-1",
      value: e(b),
      checked: !!e(p),
      name: a.name,
      disabled: a.disabled,
      required: a.required
    }, e(h)), null, 16, [
      "value",
      "checked",
      "name",
      "disabled",
      "required"
    ])) : I("v-if", !0)], 64));
  }
}), ja = wa;
const [Ba, Ra] = /* @__PURE__ */ he("RadioGroupRoot");
var Sa = /* @__PURE__ */ W({
  __name: "RadioGroupRoot",
  props: {
    modelValue: {
      type: null,
      required: !1
    },
    defaultValue: {
      type: null,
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
      default: void 0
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
      required: !1,
      default: !1
    }
  },
  emits: ["update:modelValue"],
  setup(a, { emit: s }) {
    const t = a, n = s, { forwardRef: p, currentElement: b } = N(), r = ge(t, "modelValue", n, {
      defaultValue: t.defaultValue,
      passive: t.modelValue === void 0
    }), { disabled: d, loop: y, orientation: h, name: _, required: m, dir: o } = ye(t), c = Ie(o), k = be(b), C = Ra({
      modelValue: r,
      changeModelValue: (x) => {
        r.value = x;
      },
      disabled: d,
      loop: y,
      orientation: h,
      name: _ == null ? void 0 : _.value,
      required: m
    });
    return De("radio-group", C, t, b), Pe(() => r.value == null), (x, re) => (u(), g(e(Oe), {
      "as-child": "",
      orientation: e(h),
      dir: e(c),
      loop: e(y)
    }, {
      default: i(() => [l(e(Q), {
        ref: e(p),
        role: "radiogroup",
        "data-disabled": e(d) ? "" : void 0,
        "as-child": a.asChild,
        as: a.as,
        "aria-orientation": e(h),
        "aria-required": e(m),
        dir: e(c)
      }, {
        default: i(() => [B(x.$slots, "default", { modelValue: e(r) }), e(k) && e(_) ? (u(), g(e(_e), {
          key: 0,
          required: e(m),
          disabled: e(d),
          value: e(r),
          name: e(_)
        }, null, 8, [
          "required",
          "disabled",
          "value",
          "name"
        ])) : I("v-if", !0)]),
        _: 3
      }, 8, [
        "data-disabled",
        "as-child",
        "as",
        "aria-orientation",
        "aria-required",
        "dir"
      ])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), La = Sa;
const [Va, Aa] = /* @__PURE__ */ he("RadioGroupItem");
var Ia = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "RadioGroupItem",
  props: {
    id: {
      type: String,
      required: !1
    },
    value: {
      type: null,
      required: !1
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
  emits: ["select"],
  setup(a, { emit: s }) {
    const t = a, n = s, { forwardRef: p, currentElement: b } = N(), r = Ba();
    Fe(r, t, b);
    const d = L(() => r.disabled.value || t.disabled), y = L(() => r.required.value || t.required), h = L(() => {
      var k;
      return Me((k = r.modelValue) == null ? void 0 : k.value, t.value);
    });
    Aa({
      disabled: d,
      checked: h
    });
    const _ = R(!1), m = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight"
    ];
    ue("keydown", (k) => {
      m.includes(k.key) && (_.value = !0);
    }, { capture: !0 }), ue("keyup", () => {
      Ee(() => {
        _.value = !1;
      });
    });
    function o() {
      const k = _.value;
      setTimeout(() => {
        const C = b.value;
        if (!k || !(C != null && C.isConnected) || d.value) return;
        C.getRootNode().activeElement === C && C.click();
      }, 0);
    }
    const c = $e();
    return (k, C) => (u(), g(e(ia), {
      checked: h.value,
      disabled: d.value,
      "as-child": "",
      focusable: !d.value,
      active: h.value
    }, {
      default: i(() => [l(ja, V({
        ...e(c),
        ...k.$attrs,
        ...t
      }, {
        ref: e(p),
        checked: h.value,
        required: y.value,
        disabled: d.value,
        "onUpdate:checked": C[0] || (C[0] = (x) => e(r).changeModelValue(a.value)),
        onSelect: C[1] || (C[1] = (x) => n("select", x)),
        onKeydown: C[2] || (C[2] = ze(Z(() => {
        }, ["prevent"]), ["enter"])),
        onFocus: o
      }), {
        default: i(() => [B(k.$slots, "default", {
          checked: h.value,
          required: y.value,
          disabled: d.value
        })]),
        _: 3
      }, 16, [
        "checked",
        "required",
        "disabled"
      ])]),
      _: 3
    }, 8, [
      "checked",
      "disabled",
      "focusable",
      "active"
    ]));
  }
}), Da = Ia, Oa = /* @__PURE__ */ W({
  __name: "RadioGroupIndicator",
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
  setup(a) {
    const { forwardRef: s } = N(), t = Va();
    return (n, p) => (u(), g(e(Ge), { present: a.forceMount || e(t).checked.value }, {
      default: i(() => [l(e(Q), V({
        ref: e(s),
        "data-state": e(t).checked.value ? "checked" : "unchecked",
        "data-disabled": e(t).disabled.value ? "" : void 0,
        "as-child": a.asChild,
        as: a.as
      }, n.$attrs), {
        default: i(() => [B(n.$slots, "default")]),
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
}), Pa = Oa;
const Fa = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], ve = [
  ["path", { d: "M2 6L8.91302 9.91697C11.4616 11.361 12.5384 11.361 15.087 9.91697L22 6", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M2.01577 13.4756C2.08114 16.5412 2.11383 18.0739 3.24496 19.2094C4.37608 20.3448 5.95033 20.3843 9.09883 20.4634C11.0393 20.5122 12.9607 20.5122 14.9012 20.4634C18.0497 20.3843 19.6239 20.3448 20.7551 19.2094C21.8862 18.0739 21.9189 16.5412 21.9842 13.4756C22.0053 12.4899 22.0053 11.5101 21.9842 10.5244C21.9189 7.45886 21.8862 5.92609 20.7551 4.79066C19.6239 3.65523 18.0497 3.61568 14.9012 3.53657C12.9607 3.48781 11.0393 3.48781 9.09882 3.53656C5.95033 3.61566 4.37608 3.65521 3.24495 4.79065C2.11382 5.92608 2.08114 7.45885 2.01576 10.5244C1.99474 11.5101 1.99475 12.4899 2.01577 13.4756Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], we = [
  ["path", { d: "M21.0477 3.05293C18.8697 0.707363 2.48648 6.4532 2.50001 8.551C2.51535 10.9299 8.89809 11.6617 10.6672 12.1581C11.7311 12.4565 12.016 12.7625 12.2613 13.8781C13.3723 18.9305 13.9301 21.4435 15.2014 21.4996C17.2278 21.5892 23.1733 5.342 21.0477 3.05293Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M11.4999 12.5L14.9999 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], je = [
  ["path", { d: "M3 20.5002C3.28417 16.8058 6.3 13.7193 10.0008 13.5379C10.3134 13.5226 10.6446 13.5097 11 13.5L11.995 13.5663C12.6939 13.6129 13.3665 13.7543 14 13.9777", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M18 15.5V21.5M21 18.5L15 18.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["circle", { cx: "11", cy: "6.5", r: "4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Y = [
  ["path", { d: "M11.995 13.5663L11 13.5C10.6446 13.5097 10.3134 13.5226 10.0008 13.5379C6.3 13.7193 3.28417 16.8058 3 20.5002", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["circle", { cx: "11", cy: "6.5", r: "4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M21 17.4697V16.24C21 15.668 20.5482 15.2123 20.0057 15.1055C19.4321 14.9926 18.9467 14.8018 18.5972 14.6341C18.2246 14.4553 17.7754 14.4553 17.4028 14.6341C17.0533 14.8018 16.5679 14.9926 15.9943 15.1055C15.4518 15.2123 15 15.668 15 16.24V17.4697C15 20.0501 16.986 21.1308 17.7262 21.444C17.9026 21.5187 18.0974 21.5187 18.2738 21.444C19.014 21.1308 21 20.0501 21 17.4697Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], U = [
  ["path", { d: "M20 21.0001C19.713 17.269 16.7289 14.3151 12.995 14.0662L12 13.9999C11.6446 14.0096 11.3134 14.0225 11.0008 14.0378C7.3 14.2192 4.28417 17.3057 4 21.0001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["circle", { cx: "12", cy: "6.99988", r: "4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Ea = {
  __name: "TooltipProvider",
  props: {
    delayDuration: { type: Number, required: !1, default: 0 },
    skipDelayDuration: { type: Number, required: !1 },
    disableHoverableContent: { type: Boolean, required: !1 },
    disableClosingTrigger: { type: Boolean, required: !1 },
    disabled: { type: Boolean, required: !1 },
    ignoreNonKeyboardFocus: { type: Boolean, required: !1 },
    content: { type: Object, required: !1 }
  },
  setup(a) {
    const s = a;
    return (t, n) => (u(), g(e(ya), X(ee(s)), {
      default: i(() => [
        B(t.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
}, za = {
  __name: "Dialog",
  props: {
    open: { type: Boolean, required: !1 },
    defaultOpen: { type: Boolean, required: !1 },
    modal: { type: Boolean, required: !1 },
    unmountOnHide: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(a, { emit: s }) {
    const p = ae(a, s);
    return (b, r) => (u(), g(e(Ue), V({ "data-slot": "dialog" }, e(p)), {
      default: i((d) => [
        B(b.$slots, "default", X(ee(d)))
      ]),
      _: 3
    }, 16));
  }
}, Ma = {
  __name: "DialogOverlay",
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
  setup(a) {
    const s = a, t = z(s, "class");
    return (n, p) => (u(), g(e(Te), V({ "data-slot": "dialog-overlay" }, e(t), {
      class: e(D)(
        "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/30 duration-100 supports-backdrop-filter:backdrop-blur-sm fixed inset-0 isolate z-50",
        s.class
      )
    }), {
      default: i(() => [
        B(n.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Ga = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "DialogContent",
  props: {
    forceMount: { type: Boolean, required: !1 },
    disableOutsidePointerEvents: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    showCloseButton: { type: Boolean, required: !1, default: !0 }
  },
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(a, { emit: s }) {
    const t = a, n = s, p = z(t, "class"), b = ae(p, n);
    return (r, d) => (u(), g(e(Ke), null, {
      default: i(() => [
        l(Ma),
        l(e(We), V({ "data-slot": "dialog-content" }, { ...r.$attrs, ...e(b) }, {
          class: e(D)(
            "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/5 dark:ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-6 rounded-4xl p-6 text-sm shadow-xl ring-1 duration-100 sm:max-w-md fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none",
            t.class
          )
        }), {
          default: i(() => [
            B(r.$slots, "default"),
            a.showCloseButton ? (u(), g(e(ke), {
              key: 0,
              "data-slot": "dialog-close",
              "as-child": ""
            }, {
              default: i(() => [
                l(e(E), {
                  variant: "ghost",
                  class: "absolute top-4 right-4 bg-secondary",
                  size: "icon-sm"
                }, {
                  default: i(() => [
                    l(e(qe), {
                      icon: e(Ne),
                      "stroke-width": 2
                    }, null, 8, ["icon"]),
                    d[0] || (d[0] = v("span", { class: "sr-only" }, "Fermer", -1))
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : I("", !0)
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), Ua = {
  __name: "DialogDescription",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(a) {
    const s = a, t = z(s, "class"), n = te(t);
    return (p, b) => (u(), g(e(He), V({ "data-slot": "dialog-description" }, e(n), {
      class: e(D)(
        "text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3",
        s.class
      )
    }), {
      default: i(() => [
        B(p.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Ta = {
  __name: "DialogFooter",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    showCloseButton: { type: Boolean, required: !1, default: !1 }
  },
  setup(a) {
    const s = a;
    return (t, n) => (u(), S("div", {
      "data-slot": "dialog-footer",
      class: se(
        e(D)("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", s.class)
      )
    }, [
      B(t.$slots, "default"),
      a.showCloseButton ? (u(), g(e(ke), {
        key: 0,
        "as-child": ""
      }, {
        default: i(() => [
          l(e(E), { variant: "outline" }, {
            default: i(() => [...n[0] || (n[0] = [
              w("Fermer", -1)
            ])]),
            _: 1
          })
        ]),
        _: 1
      })) : I("", !0)
    ], 2));
  }
}, Wa = {
  __name: "DialogHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(a) {
    const s = a;
    return (t, n) => (u(), S("div", {
      "data-slot": "dialog-header",
      class: se(e(D)("gap-1.5 flex flex-col", s.class))
    }, [
      B(t.$slots, "default")
    ], 2));
  }
}, Na = {
  __name: "DialogTitle",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(a) {
    const s = a, t = z(s, "class"), n = te(t);
    return (p, b) => (u(), g(e(Je), V({ "data-slot": "dialog-title" }, e(n), {
      class: e(D)("text-base leading-none font-medium font-heading", s.class)
    }), {
      default: i(() => [
        B(p.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Be = " ", F = {
  invited: { libelle: "Contributeur", icone: U, texte: "Propose des projets, publiés après validation par un administrateur." },
  admin: { libelle: "Administrateur", icone: Y, texte: "Publie les projets et gère aussi les travaux, le diagnostic terrain, l'équipe et la structure de l'espace." }
}, T = (a) => a.last_sign_in_at === null, le = (a) => Array.isArray(a.ville) ? a.ville : [], Ka = (a) => a.role === "admin" && le(a).includes("global"), Ha = (a, s) => le(a).filter((t) => t !== "global" && t !== s);
function J(a) {
  var s;
  return Ka(a) ? "Super administrateur" : ((s = F[a.role]) == null ? void 0 : s.libelle) || a.role;
}
function Ja(a, s) {
  var t;
  return a.id === ((t = s.user) == null ? void 0 : t.id) ? "Personne ne change son propre rôle. Demandez-le à un autre administrateur." : s.isGlobalAdmin ? "" : le(a).some((n) => !s.villes.includes(n)) ? "Ce compte a aussi accès à d'autres espaces que les vôtres. Seul un super administrateur peut changer son rôle." : "";
}
function Re(a, { toast: s, nomEspace: t }) {
  var p;
  const n = a.email;
  a.statut === "invite" ? s(`Invitation envoyée à ${n}.`, "success") : a.statut === "relance" ? (s(`Nouvelle invitation envoyée à ${n}${Be}: son premier lien n'avait jamais été ouvert.`, "success"), a.roleDemande && a.roleDemande !== a.role && s(`${n} garde son rôle de ${(p = F[a.role]) == null ? void 0 : p.libelle.toLowerCase()}. Pour le changer, utilisez le bouton de rôle de sa ligne.`, "info")) : a.statut === "ajoute" ? s(`${n} a maintenant accès à l'espace ${t}.`, "success") : s(`${n} a déjà accès à cet espace.`, "info");
}
const Ya = {
  __name: "RadioGroup",
  props: {
    modelValue: { type: null, required: !1 },
    defaultValue: { type: null, required: !1 },
    disabled: { type: Boolean, required: !1 },
    orientation: { type: String, required: !1 },
    dir: { type: String, required: !1 },
    loop: { type: Boolean, required: !1 },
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
  setup(a, { emit: s }) {
    const t = a, n = s, p = z(t, "class"), b = ae(p, n);
    return (r, d) => (u(), g(e(La), V({
      "data-slot": "radio-group",
      class: e(D)("grid gap-3 w-full", t.class)
    }, e(b)), {
      default: i((y) => [
        B(r.$slots, "default", X(ee(y)))
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Za = {
  __name: "RadioGroupItem",
  props: {
    id: { type: String, required: !1 },
    value: { type: null, required: !1 },
    disabled: { type: Boolean, required: !1 },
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
  setup(a) {
    const s = a, t = z(s, "class"), n = te(t);
    return (p, b) => (u(), g(e(Da), V({ "data-slot": "radio-group-item" }, e(n), {
      class: e(D)(
        "bg-input/90 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary border-transparent aria-invalid:border-destructive focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:aria-invalid:border-destructive/50 flex size-4 rounded-full focus-visible:ring-3 aria-invalid:ring-3 group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
        s.class
      )
    }), {
      default: i(() => [
        l(e(Pa), {
          "data-slot": "radio-group-indicator",
          class: "flex size-4 items-center justify-center"
        }, {
          default: i(() => [
            B(p.$slots, "default", {}, () => [
              l(e(qe), {
                icon: e(Fa),
                "stroke-width": 2,
                class: "bg-primary-foreground absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full dark:size-2.5"
              }, null, 8, ["icon"])
            ])
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Qa = {
  class: "flex size-11 items-center justify-center rounded-2xl bg-muted [&_svg]:size-5",
  "aria-hidden": "true"
}, Xa = { class: "grid gap-1" }, et = { class: "flex items-center gap-1.5 text-sm font-medium [&_svg]:size-4" }, at = { class: "text-xs leading-snug text-pretty text-muted-foreground" }, tt = ["value"], st = {
  __name: "InviterPersonne",
  props: /* @__PURE__ */ de({ nomEspace: { type: String, required: !0 } }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ de(["invitee"], ["update:modelValue"]),
  setup(a, { emit: s }) {
    const t = Ye(a, "modelValue"), n = a, p = s, { api: b, toast: r } = xe("contexte"), d = R(""), y = R("invited"), h = R(!1);
    Ce(t, (m) => {
      m || (d.value = "", y.value = "invited");
    });
    async function _() {
      h.value = !0;
      try {
        Re(await b.inviteUser(d.value.trim(), y.value), { toast: r, nomEspace: n.nomEspace }), t.value = !1, p("invitee");
      } catch (m) {
        r(m.message, "error");
      } finally {
        h.value = !1;
      }
    }
    return (m, o) => (u(), g(e(za), {
      open: t.value,
      "onUpdate:open": o[3] || (o[3] = (c) => t.value = c)
    }, {
      default: i(() => [
        l(e(Ga), {
          id: "users-invite-card",
          class: "sm:max-w-lg"
        }, {
          default: i(() => [
            v("form", {
              id: "invite-form",
              class: "grid gap-6",
              onSubmit: Z(_, ["prevent"])
            }, [
              l(e(Wa), { class: "gap-3" }, {
                default: i(() => [
                  v("span", Qa, [
                    l(A, { icone: e(je) }, null, 8, ["icone"])
                  ]),
                  l(e(Na), { class: "font-heading text-xl font-semibold tracking-tight" }, {
                    default: i(() => [...o[4] || (o[4] = [
                      w("Inviter une personne", -1)
                    ])]),
                    _: 1
                  }),
                  l(e(Ua), { class: "text-pretty" }, {
                    default: i(() => [
                      w("Elle recevra par courriel un lien pour se connecter à l'espace " + j(a.nomEspace) + ".", 1)
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              l(e(na), null, {
                default: i(() => [
                  l(e(pe), { for: "invite-email" }, {
                    default: i(() => [...o[5] || (o[5] = [
                      w("Adresse courriel", -1)
                    ])]),
                    _: 1
                  }),
                  l(e(oa), {
                    id: "invite-email",
                    modelValue: d.value,
                    "onUpdate:modelValue": o[0] || (o[0] = (c) => d.value = c),
                    type: "email",
                    required: "",
                    autocomplete: "off",
                    class: "h-10",
                    placeholder: "prenom.nom@mairie.fr"
                  }, null, 8, ["modelValue"])
                ]),
                _: 1
              }),
              l(e(ua), { class: "gap-3" }, {
                default: i(() => [
                  l(e(da), {
                    variant: "label",
                    class: "mb-0"
                  }, {
                    default: i(() => [...o[6] || (o[6] = [
                      w("Rôle", -1)
                    ])]),
                    _: 1
                  }),
                  l(e(Ya), {
                    modelValue: y.value,
                    "onUpdate:modelValue": o[1] || (o[1] = (c) => y.value = c),
                    class: "grid gap-2"
                  }, {
                    default: i(() => [
                      (u(!0), S(P, null, G(e(F), (c, k) => (u(), g(e(pe), {
                        key: k,
                        "data-invite-role": k,
                        class: "w-full cursor-pointer items-start gap-3 rounded-3xl bg-input/40 p-4 font-normal ring-1 ring-transparent transition-all hover:bg-input/60 has-data-checked:bg-primary/5 has-data-checked:ring-primary/40"
                      }, {
                        default: i(() => [
                          l(e(Za), {
                            value: k,
                            class: "mt-0.5"
                          }, null, 8, ["value"]),
                          v("span", Xa, [
                            v("span", et, [
                              l(A, {
                                icone: c.icone
                              }, null, 8, ["icone"]),
                              w(" " + j(c.libelle), 1)
                            ]),
                            v("span", at, j(c.texte), 1)
                          ])
                        ]),
                        _: 2
                      }, 1032, ["data-invite-role"]))), 128))
                    ]),
                    _: 1
                  }, 8, ["modelValue"]),
                  l(e(ca), null, {
                    default: i(() => [...o[7] || (o[7] = [
                      w("Son rôle se change ensuite depuis la liste de l'équipe.", -1)
                    ])]),
                    _: 1
                  }),
                  v("input", {
                    id: "invite-role-value",
                    type: "hidden",
                    value: y.value
                  }, null, 8, tt)
                ]),
                _: 1
              }),
              l(e(Ta), null, {
                default: i(() => [
                  l(e(E), {
                    id: "invite-cancel",
                    type: "button",
                    variant: "ghost",
                    onClick: o[2] || (o[2] = (c) => t.value = !1)
                  }, {
                    default: i(() => [...o[8] || (o[8] = [
                      w("Annuler", -1)
                    ])]),
                    _: 1
                  }),
                  l(e(E), {
                    id: "invite-submit",
                    type: "submit",
                    disabled: h.value
                  }, {
                    default: i(() => [
                      l(A, { icone: e(we) }, null, 8, ["icone"]),
                      w(" " + j(h.value ? "Envoi…" : "Envoyer l'invitation"), 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"])
                ]),
                _: 1
              })
            ], 32)
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["open"]));
  }
}, lt = ["data-user-id"], rt = { class: "flex min-w-0 flex-1 items-center gap-3.5" }, it = { class: "min-w-0" }, nt = { class: "flex flex-wrap items-center gap-x-2 gap-y-1" }, ot = { class: "truncate font-medium" }, ut = { class: "adm-user-row__email mt-0.5 truncate text-sm text-muted-foreground" }, dt = { class: "mt-1 text-xs text-muted-foreground" }, ct = { class: "flex flex-wrap items-center gap-2 pl-[3.625rem] sm:shrink-0 sm:pl-0" }, pt = {
  tabindex: "0",
  class: "inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30 sm:w-48 [&_svg]:size-4"
}, ft = { class: "sr-only" }, mt = { class: "inline-flex items-center gap-2" }, vt = { class: "grid flex-1 gap-0.5" }, gt = { class: "font-medium" }, yt = { class: "text-xs text-pretty opacity-70" }, _t = {
  __name: "LigneUtilisateur",
  props: {
    utilisateur: { type: Object, required: !0 },
    occupe: { type: Boolean, default: !1 }
  },
  emits: ["renvoyer", "role"],
  setup(a, { emit: s }) {
    const t = a, n = s, { store: p, formatDate: b } = xe("contexte"), r = L(() => t.utilisateur), d = L(() => Ja(r.value, p)), y = L(() => Ha(r.value, p.city)), h = L(() => r.value.last_sign_in_at ? `Dernière connexion ${fa(r.value.last_sign_in_at, b)}` : `Invité le ${b(r.value.created_at)}`);
    return (_, m) => {
      var o;
      return u(), S("li", {
        "data-user-id": r.value.id,
        class: "adm-user-row flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
      }, [
        v("div", rt, [
          l(e(ba), { class: "adm-user-row__avatar size-11" }, {
            default: i(() => [
              l(e(_a), {
                class: se(["font-medium", r.value.role === "admin" ? "bg-foreground text-background" : ""])
              }, {
                default: i(() => [
                  w(j(e(Ze)(r.value.email)), 1)
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 1
          }),
          v("div", it, [
            v("p", nt, [
              v("span", ot, j(e(Qe)(r.value.email) || r.value.email), 1),
              r.value.id === ((o = e(p).user) == null ? void 0 : o.id) ? (u(), g(e(fe), {
                key: 0,
                variant: "secondary"
              }, {
                default: i(() => [...m[1] || (m[1] = [
                  w("Vous", -1)
                ])]),
                _: 1
              })) : I("", !0),
              e(T)(r.value) ? (u(), g(e(fe), {
                key: 1,
                variant: "warning",
                class: "adm-badge adm-badge--warning",
                title: "Cette personne n'a jamais ouvert le lien de son invitation"
              }, {
                default: i(() => [...m[2] || (m[2] = [
                  w("Jamais connecté", -1)
                ])]),
                _: 1
              })) : I("", !0)
            ]),
            v("p", ut, j(r.value.email), 1),
            v("p", dt, [
              w(j(h.value), 1),
              y.value.length ? (u(), S(P, { key: 0 }, [
                w(". Aussi dans " + j(y.value.join(", ")), 1)
              ], 64)) : I("", !0)
            ])
          ])
        ]),
        v("div", ct, [
          e(T)(r.value) ? (u(), g(e(E), {
            key: 0,
            variant: "outline",
            size: "sm",
            "data-action": "resend-invite",
            "data-user-id": r.value.id,
            disabled: a.occupe,
            "aria-label": `Renvoyer l'invitation à ${r.value.email}`,
            onClick: m[0] || (m[0] = (c) => n("renvoyer"))
          }, {
            default: i(() => [
              l(A, { icone: e(we) }, null, 8, ["icone"]),
              m[3] || (m[3] = w(" Renvoyer", -1)),
              m[4] || (m[4] = v("span", { class: "hidden lg:inline" }, " l'invitation", -1))
            ]),
            _: 1
          }, 8, ["data-user-id", "disabled", "aria-label"])) : I("", !0),
          d.value ? (u(), g(e(qa), { key: 1 }, {
            default: i(() => [
              l(e(ha), { "as-child": "" }, {
                default: i(() => {
                  var c;
                  return [
                    v("span", pt, [
                      l(A, {
                        icone: ((c = e(F)[r.value.role]) == null ? void 0 : c.icone) || e(U)
                      }, null, 8, ["icone"]),
                      w(" " + j(e(J)(r.value)) + " ", 1),
                      v("span", ft, ". " + j(d.value), 1)
                    ])
                  ];
                }),
                _: 1
              }),
              l(e(ka), {
                side: "top",
                class: "text-pretty"
              }, {
                default: i(() => [
                  w(j(d.value), 1)
                ]),
                _: 1
              })
            ]),
            _: 1
          })) : (u(), g(e(sa), { key: 2 }, {
            default: i(() => [
              l(e(Xe), { "as-child": "" }, {
                default: i(() => [
                  l(e(E), {
                    variant: "outline",
                    size: "sm",
                    class: "justify-between gap-3 sm:w-48",
                    disabled: a.occupe,
                    "aria-label": `Rôle de ${r.value.email}${e(Be)}: ${e(J)(r.value)}. Changer le rôle`
                  }, {
                    default: i(() => {
                      var c;
                      return [
                        v("span", mt, [
                          l(A, {
                            icone: ((c = e(F)[r.value.role]) == null ? void 0 : c.icone) || e(U)
                          }, null, 8, ["icone"]),
                          w(" " + j(e(J)(r.value)), 1)
                        ]),
                        l(A, {
                          icone: e(pa),
                          class: "text-muted-foreground"
                        }, null, 8, ["icone"])
                      ];
                    }),
                    _: 1
                  }, 8, ["disabled", "aria-label"])
                ]),
                _: 1
              }),
              l(e(ea), {
                align: "end",
                class: "w-80"
              }, {
                default: i(() => [
                  l(e(xa), null, {
                    default: i(() => [...m[5] || (m[5] = [
                      w("Rôle dans l'espace", -1)
                    ])]),
                    _: 1
                  }),
                  (u(!0), S(P, null, G(e(F), (c, k) => (u(), g(e(aa), {
                    key: k,
                    class: "items-start py-2.5",
                    "data-action": k === r.value.role ? void 0 : "toggle-role",
                    "data-user-id": r.value.id,
                    onSelect: (C) => n("role", k)
                  }, {
                    default: i(() => [
                      l(A, {
                        icone: c.icone,
                        class: "mt-0.5"
                      }, null, 8, ["icone"]),
                      v("span", vt, [
                        v("span", gt, j(c.libelle), 1),
                        v("span", yt, j(c.texte), 1)
                      ]),
                      k === r.value.role ? (u(), S(P, { key: 0 }, [
                        l(A, {
                          icone: e(ta),
                          class: "mt-0.5"
                        }, null, 8, ["icone"]),
                        m[6] || (m[6] = v("span", { class: "sr-only" }, ", rôle actuel", -1))
                      ], 64)) : I("", !0)
                    ]),
                    _: 2
                  }, 1032, ["data-action", "data-user-id", "onSelect"]))), 128))
                ]),
                _: 1
              })
            ]),
            _: 1
          }))
        ])
      ], 8, lt);
    };
  }
}, bt = { class: "mx-auto max-w-6xl" }, ht = { class: "mt-10 grid grid-cols-3 gap-3 sm:gap-4" }, kt = { class: "mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between" }, qt = {
  id: "users-role-filter",
  class: "max-w-full"
}, xt = ["aria-busy"], Ct = {
  key: 0,
  class: "divide-y",
  "aria-hidden": "true"
}, $t = { class: "flex-1 space-y-2" }, wt = { class: "divide-y" }, jt = {
  __name: "UtilisateursEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(a) {
    var oe;
    const s = a, { store: t, api: n, toast: p, confirm: b } = s.contexte, r = R(t.city);
    (oe = n.getBranding) == null || oe.call(n).then((f) => {
      f != null && f.brand_name && (r.value = f.brand_name);
    }).catch(() => {
    });
    const d = R([]), y = R(!0), h = R(""), _ = R("all"), m = R(""), o = R(/* @__PURE__ */ new Set()), c = R(!1), k = R(null);
    async function C() {
      try {
        d.value = await n.getUsers(), h.value = "";
      } catch (f) {
        console.error("[administration] équipe", f), h.value = f.message;
      } finally {
        y.value = !1;
      }
    }
    la(C);
    const x = L(() => ({
      all: d.value.length,
      admin: d.value.filter((f) => f.role === "admin").length,
      invited: d.value.filter((f) => f.role === "invited").length,
      jamais: d.value.filter(T).length
    })), re = L(() => [
      { valeur: "all", libelle: "Tous", compte: x.value.all, attrs: { "data-role": "all", class: "adm-tab" } },
      { valeur: "admin", libelle: "Administrateurs", icone: Y, compte: x.value.admin, attrs: { "data-role": "admin", class: "adm-tab" } },
      { valeur: "invited", libelle: "Contributeurs", icone: U, compte: x.value.invited, attrs: { "data-role": "invited", class: "adm-tab" } },
      // Le filtre des invitations restées sans suite n'apparaît que s'il en reste
      ...x.value.jamais ? [{ valeur: "jamais", libelle: "Jamais connectés", icone: ve, compte: x.value.jamais, attrs: { "data-role": "never" } }] : []
    ]);
    Ce(() => x.value.jamais, (f) => {
      !f && _.value === "jamais" && (_.value = "all");
    });
    const ie = L(() => {
      const f = ce(m.value.trim());
      return d.value.filter((q) => (_.value === "all" || (_.value === "jamais" ? T(q) : q.role === _.value)) && (!f || ce(q.email).includes(f)));
    });
    function Se() {
      var f;
      _.value = _.value === "jamais" ? "all" : "jamais", (f = k.value) == null || f.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    async function ne(f, q) {
      o.value = new Set(o.value).add(f);
      try {
        await q();
      } catch (O) {
        p(O.message, "error");
      }
      const $ = new Set(o.value);
      $.delete(f), o.value = $;
    }
    function Le(f) {
      return ne(f.id, async () => {
        Re(await n.inviteUser(f.email, f.role), { toast: p, nomEspace: r.value }), await C();
      });
    }
    async function Ve(f, q) {
      if (q === f.role) return;
      const $ = q === "admin", O = $ ? "Passer en administrateur" : "Passer en contributeur";
      await b({
        title: O,
        message: $ ? `${f.email} pourra publier les projets et gérer les travaux, le diagnostic terrain, l'équipe et la structure de l'espace.` : `${f.email} pourra toujours proposer des projets, mais plus les publier ni gérer l'espace. Ses projets restent en place.`,
        confirmLabel: O,
        danger: !$
      }) && await ne(f.id, async () => {
        await n.updateUserRole(f.id, q), p(`${f.email} est maintenant ${F[q].libelle.toLowerCase()}.`, "success"), await C();
      });
    }
    return (f, q) => (u(), S("div", bt, [
      l(ma, {
        surtitre: `Équipe de l'espace ${r.value}`,
        titre: "Utilisateurs.",
        suite: "L'équipe et ses droits.",
        texte: "Les contributeurs proposent des projets. Les administrateurs les publient et gèrent aussi les travaux, le diagnostic terrain, l'équipe et la structure de l'espace."
      }, {
        default: i(() => [
          l(e(E), {
            id: "users-invite-btn",
            size: "lg",
            onClick: q[0] || (q[0] = ($) => c.value = !0)
          }, {
            default: i(() => [
              l(A, { icone: e(je) }, null, 8, ["icone"]),
              q[4] || (q[4] = w(" Inviter une personne ", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["surtitre"]),
      v("div", ht, [
        l(K, {
          icone: e(H),
          valeur: y.value ? null : x.value.all,
          libelle: x.value.all === 1 ? "personne dans l'équipe" : "personnes dans l'équipe",
          rang: 0
        }, null, 8, ["icone", "valeur", "libelle"]),
        l(K, {
          icone: e(Y),
          valeur: y.value ? null : x.value.admin,
          libelle: x.value.admin === 1 ? "administrateur" : "administrateurs",
          ton: "succes",
          rang: 1
        }, null, 8, ["icone", "valeur", "libelle"]),
        l(K, {
          icone: e(ve),
          valeur: y.value ? null : x.value.jamais,
          libelle: x.value.jamais === 1 ? "invitation jamais ouverte" : "invitations jamais ouvertes",
          ton: x.value.jamais ? "attention" : "neutre",
          cliquable: x.value.jamais > 0,
          actif: _.value === "jamais",
          rang: 2,
          onChoisir: Se
        }, null, 8, ["icone", "valeur", "libelle", "ton", "cliquable", "actif"])
      ]),
      v("section", {
        ref_key: "liste",
        ref: k,
        "aria-label": "L'équipe",
        class: "mt-12 scroll-mt-6"
      }, [
        q[5] || (q[5] = v("h2", { class: "font-heading text-xl font-semibold tracking-tight" }, "L'équipe", -1)),
        v("div", kt, [
          v("div", qt, [
            l(va, {
              modelValue: _.value,
              "onUpdate:modelValue": q[1] || (q[1] = ($) => _.value = $),
              options: re.value,
              etiquette: "Filtrer l'équipe par rôle"
            }, null, 8, ["modelValue", "options"])
          ]),
          l(ga, {
            id: "users-search",
            modelValue: m.value,
            "onUpdate:modelValue": q[2] || (q[2] = ($) => m.value = $),
            etiquette: "Rechercher une personne par son adresse",
            indication: "Rechercher une adresse",
            class: "md:w-64"
          }, null, 8, ["modelValue"])
        ]),
        v("div", {
          id: "users-list-body",
          class: "mt-5 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10",
          "aria-busy": y.value
        }, [
          y.value ? (u(), S("ul", Ct, [
            (u(), S(P, null, G(4, ($) => v("li", {
              key: $,
              class: "adm-skeleton flex items-center gap-4 px-4 py-4 sm:px-6"
            }, [
              l(e(M), { class: "size-11 shrink-0 rounded-full" }),
              v("div", $t, [
                l(e(M), { class: "h-4 w-1/3" }),
                l(e(M), { class: "h-3 w-1/4" })
              ]),
              l(e(M), { class: "hidden h-9 w-44 rounded-full sm:block" })
            ])), 64))
          ])) : h.value ? (u(), g(me, {
            key: 1,
            icone: e(H),
            titre: "La liste ne s'est pas chargée",
            texte: `${h.value}. Rechargez la page pour réessayer.`
          }, null, 8, ["icone", "texte"])) : ie.value.length === 0 ? (u(), g(me, {
            key: 2,
            icone: e(H),
            titre: d.value.length ? "Personne ne correspond" : "Personne dans l'équipe",
            texte: d.value.length ? "Changez de filtre ou effacez la recherche pour revoir toute l'équipe." : "Invitez une première personne avec le bouton Inviter une personne."
          }, null, 8, ["icone", "titre", "texte"])) : (u(), g(e(Ea), {
            key: 3,
            "delay-duration": 200
          }, {
            default: i(() => [
              v("ul", wt, [
                (u(!0), S(P, null, G(ie.value, ($) => (u(), g(_t, {
                  key: $.id,
                  utilisateur: $,
                  occupe: o.value.has($.id),
                  onRenvoyer: (O) => Le($),
                  onRole: (O) => Ve($, O)
                }, null, 8, ["utilisateur", "occupe", "onRenvoyer", "onRole"]))), 128))
              ])
            ]),
            _: 1
          }))
        ], 8, xt)
      ], 512),
      l(st, {
        modelValue: c.value,
        "onUpdate:modelValue": q[3] || (q[3] = ($) => c.value = $),
        "nom-espace": r.value,
        onInvitee: C
      }, null, 8, ["modelValue", "nom-espace"])
    ]));
  }
};
function Vt(a, s) {
  return ra(jt, a, s);
}
export {
  Vt as monter
};
