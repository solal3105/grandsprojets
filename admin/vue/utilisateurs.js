import { a9 as ze, d as W, O as ke, J as we, u as J, q as o, at as R, a0 as l, j as r, k as z, l as e, m as F, v as te, P as se, h as b, V as qe, W as A, av as M, Y as $e, c as D, N as Ee, U as Be, bg as Ue, x as Re, bh as Fe, a4 as Pe, bi as ce, n as Ge, a1 as Me, r as $, i as Le, aa as Oe, aj as L, ak as le, al as Y, B as Ne, D as Te, be as He, aE as Ke, an as d, bf as We, o as Je, w as fe, aq as G, ao as k, aw as T, ap as q, aA as Ye, ae, az as Xe, aB as Ze, aC as Qe, ax as ea, aD as aa, aG as ta, aH as sa, E as la, ay as me, aI as ia } from "./DropdownMenuItem-CDOjY0TN.js";
import { U as pe, a as na, _ as ra, b as oa } from "./DropdownMenuLabel-D2Kv7-s7.js";
import { u as Ce, R as da, k as ua, j as ca, c as fa, d as ma, _ as H, f as ve, b as ge, C as pa, e as ye, h as va, g as ga } from "./dates-Da-I8cF1.js";
const ya = "radio.select";
function _a(n, c, i) {
  ze(ya, i, {
    originalEvent: n,
    value: c
  });
}
var ba = /* @__PURE__ */ W({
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
  setup(n, { emit: c }) {
    const i = n, u = c, v = ke(i, "checked", u, { passive: i.checked === void 0 }), { value: V } = we(i), { forwardRef: y, currentElement: m } = J(), C = $e(m), _ = Ce(), p = D(() => {
      var h;
      return i.id && m.value ? (h = document.querySelector(`[for="${i.id}"]`)) == null ? void 0 : h.innerText : void 0;
    });
    function j(h) {
      i.disabled || _a(h, i.value, (g) => {
        u("select", g), !(g != null && g.defaultPrevented) && (v.value = !0, C.value && g.stopPropagation());
      });
    }
    return (h, g) => (o(), R(M, null, [l(e(se), F({
      id: n.id,
      ref: e(y),
      role: "radio",
      type: n.as === "button" ? "button" : void 0,
      as: n.as,
      "aria-checked": e(v) ?? !1,
      "aria-label": p.value,
      "as-child": n.asChild,
      disabled: n.disabled ? "" : void 0,
      "data-state": e(v) ? "checked" : "unchecked",
      "data-disabled": n.disabled ? "" : void 0,
      value: e(V),
      required: n.required ? "" : void 0,
      name: n.name
    }, {
      ...e(_),
      ...h.$attrs
    }, { onClick: te(j, ["stop"]) }), {
      default: r(() => [z(h.$slots, "default", { checked: e(v) })]),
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
    ]), e(C) && n.name ? (o(), b(e(qe), F({
      key: 0,
      type: "radio",
      tabindex: "-1",
      value: e(V),
      checked: !!e(v),
      name: n.name,
      disabled: n.disabled,
      required: n.required
    }, e(_)), null, 16, [
      "value",
      "checked",
      "name",
      "disabled",
      "required"
    ])) : A("v-if", !0)], 64));
  }
}), ha = ba;
const [xa, ka] = /* @__PURE__ */ Re("RadioGroupRoot");
var wa = /* @__PURE__ */ W({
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
  setup(n, { emit: c }) {
    const i = n, u = c, { forwardRef: v, currentElement: V } = J(), y = ke(i, "modelValue", u, {
      defaultValue: i.defaultValue,
      passive: i.modelValue === void 0
    }), { disabled: m, loop: C, orientation: _, name: p, required: j, dir: h } = we(i), g = Ee(h), x = $e(V), f = ka({
      modelValue: y,
      changeModelValue: (w) => {
        y.value = w;
      },
      disabled: m,
      loop: C,
      orientation: _,
      name: p == null ? void 0 : p.value,
      required: j
    });
    return Be("radio-group", f, i, V), Fe(() => y.value == null), (w, E) => (o(), b(e(Ue), {
      "as-child": "",
      orientation: e(_),
      dir: e(g),
      loop: e(C)
    }, {
      default: r(() => [l(e(se), {
        ref: e(v),
        role: "radiogroup",
        "data-disabled": e(m) ? "" : void 0,
        "as-child": n.asChild,
        as: n.as,
        "aria-orientation": e(_),
        "aria-required": e(j),
        dir: e(g)
      }, {
        default: r(() => [z(w.$slots, "default", { modelValue: e(y) }), e(x) && e(p) ? (o(), b(e(qe), {
          key: 0,
          required: e(j),
          disabled: e(m),
          value: e(y),
          name: e(p)
        }, null, 8, [
          "required",
          "disabled",
          "value",
          "name"
        ])) : A("v-if", !0)]),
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
}), qa = wa;
const [$a, Ra] = /* @__PURE__ */ Re("RadioGroupItem");
var Ca = /* @__PURE__ */ W({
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
  setup(n, { emit: c }) {
    const i = n, u = c, { forwardRef: v, currentElement: V } = J(), y = xa();
    Pe(y, i, V);
    const m = D(() => y.disabled.value || i.disabled), C = D(() => y.required.value || i.required), _ = D(() => {
      var x;
      return Le((x = y.modelValue) == null ? void 0 : x.value, i.value);
    });
    Ra({
      disabled: m,
      checked: _
    });
    const p = $(!1), j = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight"
    ];
    ce("keydown", (x) => {
      j.includes(x.key) && (p.value = !0);
    }, { capture: !0 }), ce("keyup", () => {
      Ge(() => {
        p.value = !1;
      });
    });
    function h() {
      const x = p.value;
      setTimeout(() => {
        const f = V.value;
        if (!x || !(f != null && f.isConnected) || m.value) return;
        f.getRootNode().activeElement === f && f.click();
      }, 0);
    }
    const g = Ce();
    return (x, f) => (o(), b(e(da), {
      checked: _.value,
      disabled: m.value,
      "as-child": "",
      focusable: !m.value,
      active: _.value
    }, {
      default: r(() => [l(ha, F({
        ...e(g),
        ...x.$attrs,
        ...i
      }, {
        ref: e(v),
        checked: _.value,
        required: C.value,
        disabled: m.value,
        "onUpdate:checked": f[0] || (f[0] = (w) => e(y).changeModelValue(n.value)),
        onSelect: f[1] || (f[1] = (w) => u("select", w)),
        onKeydown: f[2] || (f[2] = Me(te(() => {
        }, ["prevent"]), ["enter"])),
        onFocus: h
      }), {
        default: r(() => [z(x.$slots, "default", {
          checked: _.value,
          required: C.value,
          disabled: m.value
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
}), ja = Ca, Sa = /* @__PURE__ */ W({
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
  setup(n) {
    const { forwardRef: c } = J(), i = $a();
    return (u, v) => (o(), b(e(Oe), { present: n.forceMount || e(i).checked.value }, {
      default: r(() => [l(e(se), F({
        ref: e(c),
        "data-state": e(i).checked.value ? "checked" : "unchecked",
        "data-disabled": e(i).disabled.value ? "" : void 0,
        "as-child": n.asChild,
        as: n.as
      }, u.$attrs), {
        default: r(() => [z(u.$slots, "default")]),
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
}), Va = Sa;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _e = L("MailWarningIcon", [
  ["path", { d: "M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5", key: "e61zoh" }],
  ["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7", key: "1ocrg3" }],
  ["path", { d: "M20 14v4", key: "1hm744" }],
  ["path", { d: "M20 22v.01", key: "12bgn6" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const be = L("SendIcon", [
  ["path", { d: "m22 2-7 20-4-9-9-4Z", key: "1q3vgg" }],
  ["path", { d: "M22 2 11 13", key: "nzbqef" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const he = L("ShieldCheckIcon", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ia = L("UserPlusIcon", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
  ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const K = L("UserIcon", [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]
]), Aa = {
  __name: "SheetHeader",
  props: { class: { type: null, default: void 0 } },
  setup(n) {
    const c = n;
    return (i, u) => (o(), R("div", {
      class: le(e(Y)("flex flex-col gap-y-1.5 text-left", c.class))
    }, [
      z(i.$slots, "default")
    ], 2));
  }
}, Da = {
  __name: "SheetFooter",
  props: { class: { type: null, default: void 0 } },
  setup(n) {
    const c = n;
    return (i, u) => (o(), R("div", {
      class: le(e(Y)("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", c.class))
    }, [
      z(i.$slots, "default")
    ], 2));
  }
}, za = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "DialogContent",
  props: { class: { type: null, default: void 0 } },
  setup(n) {
    const c = n;
    return (i, u) => (o(), b(e(We), null, {
      default: r(() => [
        l(e(Ne), { class: "fixed inset-0 z-[270] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" }),
        l(e(Te), F(i.$attrs, {
          class: e(Y)("fixed left-1/2 top-1/2 z-[271] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-lg border bg-background p-6 shadow-lg duration-200 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", c.class)
        }), {
          default: r(() => [
            z(i.$slots, "default"),
            l(e(He), { class: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none" }, {
              default: r(() => [
                l(e(Ke), { class: "h-4 w-4" }),
                u[0] || (u[0] = d("span", { class: "sr-only" }, "Fermer", -1))
              ]),
              _: 1
            })
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), Ea = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "RadioGroupItem",
  props: {
    value: { type: String, required: !0 },
    class: { type: null, default: void 0 }
  },
  setup(n) {
    const c = n;
    return (i, u) => (o(), b(e(ja), F(i.$attrs, {
      value: c.value,
      class: e(Y)("aspect-square size-4 shrink-0 rounded-full border border-primary text-primary shadow focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", c.class)
    }), {
      default: r(() => [
        l(e(Va), { class: "flex items-center justify-center" }, {
          default: r(() => [
            l(e(ua), { class: "size-2.5 fill-primary" })
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 16, ["value", "class"]));
  }
}), Ba = { class: "mx-auto max-w-[980px]" }, Ua = { class: "mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" }, Fa = {
  id: "users-role-filter",
  class: "max-w-full"
}, Pa = ["aria-busy"], Ga = { class: "flex-1 space-y-2" }, Ma = {
  key: 3,
  class: "divide-y"
}, La = ["data-user-id"], Oa = { class: "flex min-w-0 flex-1 items-center gap-3" }, Na = { class: "min-w-0" }, Ta = { class: "flex items-center gap-2" }, Ha = { class: "adm-user-row__email truncate text-sm font-medium" }, Ka = { class: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground" }, Wa = {
  key: 1,
  class: "truncate"
}, Ja = { class: "flex flex-wrap items-center gap-2 pl-12 sm:shrink-0 sm:pl-0" }, Ya = ["title"], Xa = { class: "sr-only" }, Za = { class: "inline-flex items-center gap-2" }, Qa = { class: "grid flex-1 gap-0.5" }, et = { class: "font-medium" }, at = { class: "text-xs text-muted-foreground" }, tt = { class: "grid gap-2" }, st = { class: "grid gap-3" }, lt = { class: "grid gap-1" }, it = { class: "text-sm font-medium leading-none" }, nt = { class: "text-xs leading-snug text-muted-foreground" }, rt = ["value"], xe = " ", ot = {
  __name: "UtilisateursEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(n) {
    var ue;
    const c = n, { store: i, api: u, toast: v, confirm: V, formatDate: y } = c.contexte, m = {
      invited: { libelle: "Contributeur", icone: K, texte: "Propose des projets, publiés après validation par un administrateur." },
      admin: { libelle: "Administrateur", icone: he, texte: "Publie les projets et gère aussi les travaux, le diagnostic terrain, l'équipe et la structure de l'espace." }
    }, C = i.city, _ = $(C);
    (ue = u.getBranding) == null || ue.call(u).then((a) => {
      a != null && a.brand_name && (_.value = a.brand_name);
    }).catch(() => {
    });
    const p = $([]), j = $(!0), h = $(""), g = $("all"), x = $(""), f = $(/* @__PURE__ */ new Set());
    async function w() {
      try {
        p.value = await u.getUsers(), h.value = "";
      } catch (a) {
        console.error("[admin/vue/utilisateurs]", a), h.value = a.message;
      } finally {
        j.value = !1;
      }
    }
    Je(w);
    const E = (a) => a.last_sign_in_at === null, X = (a) => Array.isArray(a.ville) ? a.ville : [], je = (a) => a.role === "admin" && X(a).includes("global"), ie = (a) => X(a).filter((t) => t !== "global" && t !== C), ne = (a) => {
      var t;
      return a.id === ((t = i.user) == null ? void 0 : t.id);
    }, B = D(() => ({
      all: p.value.length,
      admin: p.value.filter((a) => a.role === "admin").length,
      invited: p.value.filter((a) => a.role === "invited").length,
      jamais: p.value.filter(E).length
    })), Se = D(() => [
      { valeur: "all", libelle: "Tous", compte: B.value.all, attrs: { "data-role": "all", class: "adm-tab" } },
      { valeur: "admin", libelle: "Administrateurs", icone: he, compte: B.value.admin, attrs: { "data-role": "admin", class: "adm-tab" } },
      { valeur: "invited", libelle: "Contributeurs", icone: K, compte: B.value.invited, attrs: { "data-role": "invited", class: "adm-tab" } },
      // Le filtre des invitations restées sans suite n'apparaît que s'il en reste
      ...B.value.jamais ? [{ valeur: "jamais", libelle: "Jamais connectés", icone: _e, compte: B.value.jamais, attrs: { "data-role": "never" } }] : []
    ]);
    fe(() => B.value.jamais, (a) => {
      !a && g.value === "jamais" && (g.value = "all");
    });
    const re = D(() => {
      const a = me(x.value.trim());
      return p.value.filter((t) => (g.value === "all" || (g.value === "jamais" ? E(t) : t.role === g.value)) && (!a || me(t.email).includes(a)));
    });
    function Z(a) {
      var t;
      return je(a) ? "Super administrateur" : ((t = m[a.role]) == null ? void 0 : t.libelle) || a.role;
    }
    function Ve(a) {
      return E(a) ? `Invité le ${y(a.created_at)}` : a.last_sign_in_at ? `Dernière connexion ${ga(a.last_sign_in_at, y)}` : `Invité le ${y(a.created_at)}`;
    }
    function Q(a) {
      return ne(a) ? "Personne ne change son propre rôle. Demandez-le à un autre administrateur." : i.isGlobalAdmin ? "" : X(a).some((t) => !i.villes.includes(t)) ? "Ce compte a aussi accès à d'autres espaces que les vôtres. Seul un super administrateur peut changer son rôle." : "";
    }
    const U = $(!1), O = $(""), P = $("invited"), ee = $(!1);
    fe(U, (a) => {
      a || (O.value = "", P.value = "invited");
    });
    function oe(a) {
      var s;
      const t = a.email;
      a.statut === "invite" ? v(`Invitation envoyée à ${t}.`, "success") : a.statut === "relance" ? (v(`Nouvelle invitation envoyée à ${t}${xe}: son premier lien n'avait jamais été ouvert.`, "success"), a.roleDemande && a.roleDemande !== a.role && v(`${t} garde son rôle de ${(s = m[a.role]) == null ? void 0 : s.libelle.toLowerCase()}. Pour le changer, utilisez le bouton de rôle de sa ligne.`, "info")) : a.statut === "ajoute" ? v(`${t} a maintenant accès à l'espace ${_.value}.`, "success") : v(`${t} a déjà accès à cet espace.`, "info");
    }
    async function Ie() {
      ee.value = !0;
      try {
        oe(await u.inviteUser(O.value.trim(), P.value)), U.value = !1, await w();
      } catch (a) {
        v(a.message, "error");
      } finally {
        ee.value = !1;
      }
    }
    async function de(a, t) {
      f.value = new Set(f.value).add(a);
      try {
        await t();
      } catch (S) {
        v(S.message, "error");
      }
      const s = new Set(f.value);
      s.delete(a), f.value = s;
    }
    function Ae(a) {
      return de(a.id, async () => {
        oe(await u.inviteUser(a.email, a.role)), await w();
      });
    }
    async function De(a, t) {
      if (t === a.role) return;
      const s = t === "admin", S = s ? "Passer en administrateur" : "Passer en contributeur";
      await V({
        title: S,
        message: s ? `${a.email} pourra publier les projets et gérer les travaux, le diagnostic terrain, l'équipe et la structure de l'espace.` : `${a.email} pourra toujours proposer des projets, mais plus les publier ni gérer l'espace. Ses projets restent en place.`,
        confirmLabel: S,
        danger: !s
      }) && await de(a.id, async () => {
        await u.updateUserRole(a.id, t), v(`${a.email} est maintenant ${m[t].libelle.toLowerCase()}.`, "success"), await w();
      });
    }
    return (a, t) => (o(), R("div", Ba, [
      l(ca, {
        titre: "Utilisateurs",
        texte: `L'équipe de l'espace ${_.value}. Les contributeurs proposent des projets, les administrateurs les publient et gèrent le reste de l'espace.`
      }, {
        default: r(() => [
          l(e(G), {
            id: "users-invite-btn",
            onClick: t[0] || (t[0] = (s) => U.value = !0)
          }, {
            default: r(() => [
              l(e(Ia)),
              t[7] || (t[7] = k(" Inviter une personne ", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["texte"]),
      d("div", Ua, [
        d("div", Fa, [
          l(fa, {
            modelValue: g.value,
            "onUpdate:modelValue": t[1] || (t[1] = (s) => g.value = s),
            options: Se.value,
            etiquette: "Filtrer l'équipe par rôle",
            "a-la-ligne": ""
          }, null, 8, ["modelValue", "options"])
        ]),
        l(ma, {
          id: "users-search",
          modelValue: x.value,
          "onUpdate:modelValue": t[2] || (t[2] = (s) => x.value = s),
          etiquette: "Rechercher une personne par son adresse",
          indication: "Rechercher une adresse",
          class: "sm:w-64"
        }, null, 8, ["modelValue"])
      ]),
      d("div", {
        id: "users-list-body",
        class: "mt-4 overflow-hidden rounded-lg border",
        "aria-busy": j.value
      }, [
        j.value ? (o(), R(M, { key: 0 }, T(4, (s) => d("div", {
          key: s,
          class: "adm-skeleton flex items-center gap-3 border-b px-4 py-3 last:border-0"
        }, [
          l(e(H), { class: "size-9 shrink-0 rounded-full" }),
          d("div", Ga, [
            l(e(H), { class: "h-4 w-1/3" }),
            l(e(H), { class: "h-3 w-1/4" })
          ]),
          l(e(H), { class: "h-8 w-32" })
        ])), 64)) : h.value ? (o(), b(ve, {
          key: 1,
          icone: e(pe),
          titre: "La liste ne s'est pas chargée",
          texte: `${h.value}. Rechargez la page pour réessayer.`
        }, null, 8, ["icone", "texte"])) : re.value.length === 0 ? (o(), b(ve, {
          key: 2,
          icone: e(pe),
          titre: p.value.length ? "Personne ne correspond" : "Personne dans l'équipe",
          texte: p.value.length ? "Changez de filtre ou effacez la recherche pour revoir toute l'équipe." : "Invitez une première personne avec le bouton Inviter une personne."
        }, null, 8, ["icone", "titre", "texte"])) : (o(), R("ul", Ma, [
          (o(!0), R(M, null, T(re.value, (s) => {
            var S;
            return o(), R("li", {
              key: s.id,
              "data-user-id": s.id,
              class: "adm-user-row flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
            }, [
              d("div", Oa, [
                l(e(ra), { class: "adm-user-row__avatar size-9" }, {
                  default: r(() => [
                    l(e(na), {
                      class: le(s.role === "admin" ? "bg-primary text-primary-foreground" : "")
                    }, {
                      default: r(() => [
                        k(q(e(Ye)(s.email)), 1)
                      ]),
                      _: 2
                    }, 1032, ["class"])
                  ]),
                  _: 2
                }, 1024),
                d("div", Na, [
                  d("p", Ta, [
                    d("span", Ha, q(s.email), 1),
                    ne(s) ? (o(), b(e(ge), {
                      key: 0,
                      variant: "outline",
                      class: "shrink-0"
                    }, {
                      default: r(() => [...t[8] || (t[8] = [
                        k("Vous", -1)
                      ])]),
                      _: 1
                    })) : A("", !0)
                  ]),
                  d("div", Ka, [
                    E(s) ? (o(), b(e(ge), {
                      key: 0,
                      variant: "warning",
                      class: "adm-badge adm-badge--warning",
                      title: "Cette personne n'a jamais ouvert le lien de son invitation"
                    }, {
                      default: r(() => [
                        l(e(_e), { "aria-hidden": "true" }),
                        t[9] || (t[9] = k(" Jamais connecté ", -1))
                      ]),
                      _: 1
                    })) : A("", !0),
                    d("span", null, q(Ve(s)), 1),
                    ie(s).length ? (o(), R("span", Wa, "Aussi dans " + q(ie(s).join(", ")), 1)) : A("", !0)
                  ])
                ])
              ]),
              d("div", Ja, [
                E(s) ? (o(), b(e(G), {
                  key: 0,
                  variant: "outline",
                  size: "sm",
                  "data-action": "resend-invite",
                  "data-user-id": s.id,
                  disabled: f.value.has(s.id),
                  "aria-label": `Renvoyer l'invitation à ${s.email}`,
                  onClick: (I) => Ae(s)
                }, {
                  default: r(() => [
                    l(e(be)),
                    t[10] || (t[10] = k()),
                    t[11] || (t[11] = d("span", null, [
                      k("Renvoyer"),
                      d("span", { class: "hidden sm:inline" }, " l'invitation")
                    ], -1))
                  ]),
                  _: 1
                }, 8, ["data-user-id", "disabled", "aria-label", "onClick"])) : A("", !0),
                Q(s) ? (o(), R("span", {
                  key: 1,
                  class: "inline-flex h-8 items-center gap-2 px-3 text-xs font-medium text-muted-foreground sm:w-44",
                  title: Q(s)
                }, [
                  (o(), b(ae(((S = m[s.role]) == null ? void 0 : S.icone) || e(K)), {
                    class: "size-4",
                    "aria-hidden": "true"
                  })),
                  k(" " + q(Z(s)) + " ", 1),
                  d("span", Xa, ". " + q(Q(s)), 1)
                ], 8, Ya)) : (o(), b(e(aa), { key: 2 }, {
                  default: r(() => [
                    l(e(Xe), { "as-child": "" }, {
                      default: r(() => [
                        l(e(G), {
                          variant: "outline",
                          size: "sm",
                          class: "justify-between gap-3 sm:w-44",
                          disabled: f.value.has(s.id),
                          "aria-label": `Rôle de ${s.email}${xe}: ${Z(s)}. Changer le rôle`
                        }, {
                          default: r(() => {
                            var I;
                            return [
                              d("span", Za, [
                                (o(), b(ae(((I = m[s.role]) == null ? void 0 : I.icone) || e(K)), { "aria-hidden": "true" })),
                                k(" " + q(Z(s)), 1)
                              ]),
                              l(e(pa), {
                                class: "text-muted-foreground",
                                "aria-hidden": "true"
                              })
                            ];
                          }),
                          _: 2
                        }, 1032, ["disabled", "aria-label"])
                      ]),
                      _: 2
                    }, 1024),
                    l(e(Ze), {
                      align: "end",
                      class: "w-72"
                    }, {
                      default: r(() => [
                        l(e(oa), null, {
                          default: r(() => [...t[12] || (t[12] = [
                            k("Rôle dans l'espace", -1)
                          ])]),
                          _: 1
                        }),
                        (o(), R(M, null, T(m, (I, N) => l(e(Qe), {
                          key: N,
                          class: "items-start py-2",
                          "data-action": N === s.role ? void 0 : "toggle-role",
                          "data-user-id": s.id,
                          onSelect: (dt) => De(s, N)
                        }, {
                          default: r(() => [
                            (o(), b(ae(I.icone), {
                              class: "mt-0.5",
                              "aria-hidden": "true"
                            })),
                            d("span", Qa, [
                              d("span", et, q(I.libelle), 1),
                              d("span", at, q(I.texte), 1)
                            ]),
                            N === s.role ? (o(), b(e(ea), {
                              key: 0,
                              class: "mt-0.5",
                              "aria-label": "Rôle actuel"
                            })) : A("", !0)
                          ]),
                          _: 2
                        }, 1032, ["data-action", "data-user-id", "onSelect"])), 64))
                      ]),
                      _: 2
                    }, 1024)
                  ]),
                  _: 2
                }, 1024))
              ])
            ], 8, La);
          }), 128))
        ]))
      ], 8, Pa),
      l(e(la), {
        open: U.value,
        "onUpdate:open": t[6] || (t[6] = (s) => U.value = s)
      }, {
        default: r(() => [
          l(e(za), {
            id: "users-invite-card",
            class: "sm:max-w-md"
          }, {
            default: r(() => [
              d("form", {
                id: "invite-form",
                class: "grid gap-6",
                onSubmit: te(Ie, ["prevent"])
              }, [
                l(e(Aa), null, {
                  default: r(() => [
                    l(e(ta), null, {
                      default: r(() => [...t[13] || (t[13] = [
                        k("Inviter une personne", -1)
                      ])]),
                      _: 1
                    }),
                    l(e(sa), null, {
                      default: r(() => [
                        k("Elle recevra par courriel un lien pour se connecter à l'espace " + q(_.value) + ".", 1)
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                d("div", tt, [
                  l(e(ye), { for: "invite-email" }, {
                    default: r(() => [...t[14] || (t[14] = [
                      k("Adresse courriel", -1)
                    ])]),
                    _: 1
                  }),
                  l(e(va), {
                    id: "invite-email",
                    modelValue: O.value,
                    "onUpdate:modelValue": t[3] || (t[3] = (s) => O.value = s),
                    type: "email",
                    required: "",
                    autocomplete: "off",
                    placeholder: "prenom.nom@mairie.fr"
                  }, null, 8, ["modelValue"])
                ]),
                d("fieldset", st, [
                  t[15] || (t[15] = d("legend", { class: "mb-3 text-sm font-medium" }, "Rôle", -1)),
                  l(e(qa), {
                    modelValue: P.value,
                    "onUpdate:modelValue": t[4] || (t[4] = (s) => P.value = s),
                    class: "grid gap-2"
                  }, {
                    default: r(() => [
                      (o(), R(M, null, T(m, (s, S) => l(e(ye), {
                        key: S,
                        "data-invite-role": S,
                        class: "flex cursor-pointer items-start gap-3 rounded-md border p-3 font-normal transition-colors hover:bg-accent/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent/50"
                      }, {
                        default: r(() => [
                          l(e(Ea), {
                            value: S,
                            class: "mt-0.5"
                          }, null, 8, ["value"]),
                          d("span", lt, [
                            d("span", it, q(s.libelle), 1),
                            d("span", nt, q(s.texte), 1)
                          ])
                        ]),
                        _: 2
                      }, 1032, ["data-invite-role"])), 64))
                    ]),
                    _: 1
                  }, 8, ["modelValue"]),
                  d("input", {
                    id: "invite-role-value",
                    type: "hidden",
                    value: P.value
                  }, null, 8, rt)
                ]),
                l(e(Da), null, {
                  default: r(() => [
                    l(e(G), {
                      id: "invite-cancel",
                      type: "button",
                      variant: "outline",
                      onClick: t[5] || (t[5] = (s) => U.value = !1)
                    }, {
                      default: r(() => [...t[16] || (t[16] = [
                        k("Annuler", -1)
                      ])]),
                      _: 1
                    }),
                    l(e(G), {
                      id: "invite-submit",
                      type: "submit",
                      disabled: ee.value
                    }, {
                      default: r(() => [
                        l(e(be)),
                        t[17] || (t[17] = k(" Envoyer l'invitation ", -1))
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
      }, 8, ["open"])
    ]));
  }
};
function mt(n, c) {
  return ia(ot, n, c);
}
export {
  mt as monter
};
