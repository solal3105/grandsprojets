import { c as b, Z as ve, $ as pe, a0 as fe, a1 as he, w as xe, o as n, a as o, t as v, q as r, b as $, g as k, n as B, k as ie, l as H, e as i, f as l, P as ke, j as s, v as _, h as m, s as f, _ as be, F as R, i as S, R as ge, X as we, H as ye, S as _e, x as ee, y as Ce, z as P, K as je } from "./Segments-KR5VQu0L.js";
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $e = b("ArrowDownIcon", [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qe = b("ArrowUpIcon", [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ie = b("MailWarningIcon", [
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
const te = b("SendIcon", [
  ["path", { d: "m22 2-7 20-4-9-9-4Z", key: "1q3vgg" }],
  ["path", { d: "M22 2 11 13", key: "nzbqef" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const z = b("ShieldCheckIcon", [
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
const Ue = b("UserPlusIcon", [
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
const T = b("UserIcon", [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ae = b("UsersIcon", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
  ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75", key: "1da9ce" }]
]), Ve = {
  __name: "NumberTicker",
  props: {
    value: { type: Number, required: !0 },
    decimalPlaces: { type: Number, default: 0 },
    duration: { type: Number, default: 1400 }
  },
  setup(d) {
    const h = d, C = r(null), p = ve(C), u = pe(), q = r(0), D = fe(q, { duration: h.duration, transition: he.easeOutCubic });
    xe(p, (w) => {
      w && (q.value = h.value);
    }, { immediate: !0 });
    const I = $(() => new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: h.decimalPlaces,
      maximumFractionDigits: h.decimalPlaces
    }).format(u.value ? D.value : h.value));
    return (w, x) => (n(), o("span", {
      ref_key: "el",
      ref: C,
      class: "tabular-nums"
    }, v(I.value), 513));
  }
}, Me = { class: "rounded-2xl border border-line bg-white p-3.5 dark:border-white/10 dark:bg-nuit-carte sm:p-5" }, Ae = { class: "mt-1.5 text-[12px] leading-snug text-ink-muted dark:text-white/60 sm:text-[13px]" }, Re = {
  __name: "Chiffre",
  props: {
    valeur: { type: Number, required: !0 },
    libelle: { type: String, required: !0 },
    icone: { type: [Object, Function], default: null },
    ton: { type: String, default: "text-ink dark:text-white" }
  },
  setup(d) {
    return (h, C) => (n(), o("div", Me, [
      d.icone ? (n(), k(ie(d.icone), {
        key: 0,
        class: B(["h-4 w-4", d.ton]),
        "aria-hidden": "true"
      }, null, 8, ["class"])) : H("", !0),
      i("p", {
        class: B(["mt-3 font-heading text-[28px] font-semibold leading-none tracking-titre sm:text-[34px]", d.ton])
      }, [
        l(Ve, {
          value: d.valeur,
          duration: 900
        }, null, 8, ["value"])
      ], 2),
      i("p", Ae, v(d.libelle), 1)
    ]));
  }
}, Se = { class: "relative mx-auto max-w-[980px]" }, Pe = { class: "relative mt-8 grid grid-cols-3 gap-2 sm:gap-3" }, ze = ["hidden"], De = { class: "flex items-start justify-between gap-4" }, Le = { class: "mt-1 text-[14px] text-ink-soft dark:text-white/65" }, Ne = { class: "mt-6 grid gap-6 sm:grid-cols-[1fr_auto]" }, Fe = { class: "mt-2" }, Ee = ["value"], Te = { class: "mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 dark:border-white/[0.08] sm:flex-row sm:justify-end" }, Be = { class: "relative mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" }, He = { id: "users-role-filter" }, Oe = {
  id: "users-list-body",
  class: "relative mt-4 rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte"
}, We = {
  key: 1,
  class: "px-5 py-6 text-[14px] text-mod-carte dark:text-red-300"
}, Ze = {
  key: 2,
  class: "adm-empty flex flex-col items-center px-6 py-16 text-center"
}, Je = { class: "flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-muted dark:bg-white/[0.06] dark:text-white/60" }, Ke = { class: "mt-1 max-w-xs text-[14px] text-ink-soft dark:text-white/60" }, Xe = {
  key: 3,
  class: "divide-y divide-line dark:divide-white/[0.06]"
}, Ge = { class: "flex min-w-0 flex-1 items-center gap-4" }, Qe = { class: "min-w-0" }, Ye = { class: "adm-user-row__email truncate text-[15px] font-medium text-ink dark:text-white" }, et = { class: "mt-1.5 flex flex-wrap items-center gap-1.5" }, tt = { class: "text-[12px] text-ink-muted dark:text-white/60" }, at = { class: "flex flex-wrap gap-2 pl-14 sm:pl-0" }, nt = {
  __name: "UtilisateursEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(d) {
    var Q;
    const h = d, { store: C, api: p, toast: u, confirm: q, formatDate: D } = h.contexte, I = C.city, w = r(I);
    (Q = p.getBranding) == null || Q.call(p).then((t) => {
      t != null && t.brand_name && (w.value = t.brand_name);
    }).catch(() => {
    });
    const x = r([]), O = r(!0), U = r(""), V = r("all"), L = r(""), N = r(!1), M = r(""), j = r("invited"), F = r(!1), W = r(null), Z = r(null), y = r(/* @__PURE__ */ new Set());
    async function A() {
      try {
        x.value = await p.getUsers(), U.value = "";
      } catch (t) {
        console.error("[admin/vue/utilisateurs]", t), U.value = t.message;
      } finally {
        O.value = !1;
      }
    }
    ke(A);
    const g = $(() => ({
      all: x.value.length,
      admin: x.value.filter((t) => t.role === "admin").length,
      invited: x.value.filter((t) => t.role === "invited").length,
      jamais: x.value.filter((t) => t.last_sign_in_at === null).length
    })), ne = $(() => [
      { cle: "all", valeur: g.value.all, libelle: g.value.all > 1 ? "personnes dans l'équipe" : "personne dans l'équipe", icone: ae, ton: "text-ink dark:text-white" },
      { cle: "admin", valeur: g.value.admin, libelle: g.value.admin > 1 ? "admins" : "admin", icone: z, ton: "text-ink dark:text-white" },
      { cle: "jamais", valeur: g.value.jamais, libelle: g.value.jamais > 1 ? "invitations jamais ouvertes" : "invitation jamais ouverte", icone: Ie, ton: g.value.jamais ? "text-amber-ink dark:text-amber-200" : "text-ink dark:text-white" }
    ]), le = $(() => [
      { valeur: "all", libelle: "Tous", attrs: { "data-role": "all", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admins", icone: z, attrs: { "data-role": "admin", class: "adm-tab" } },
      { valeur: "invited", libelle: "Contributeurs", icone: T, attrs: { "data-role": "invited", class: "adm-tab" } }
    ]), re = [
      { valeur: "invited", libelle: "Contributeur", icone: T, attrs: { "data-invite-role": "invited", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admin", icone: z, attrs: { "data-invite-role": "admin", class: "adm-tab" } }
    ], J = $(() => {
      const t = L.value.trim().toLowerCase();
      return x.value.filter((e) => (V.value === "all" || e.role === V.value) && (!t || (e.email || "").toLowerCase().includes(t)));
    });
    function se(t) {
      var c, Y;
      const a = (t || "?").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean);
      return ((((c = a[0]) == null ? void 0 : c[0]) || "?") + (((Y = a[1]) == null ? void 0 : Y[0]) || "")).toUpperCase();
    }
    const oe = (t) => Array.isArray(t.ville) ? t.ville.filter((e) => e !== "global") : [], K = (t) => t.last_sign_in_at === null;
    async function de() {
      var t, e;
      N.value = !0, await je(), (t = Z.value) == null || t.scrollIntoView({ behavior: "smooth", block: "nearest" }), (e = W.value) == null || e.focus();
    }
    function E() {
      N.value = !1, M.value = "", j.value = "invited";
    }
    function X(t) {
      const e = t.email;
      if (t.statut === "invite")
        u(`Invitation envoyée à ${e}`, "success");
      else if (t.statut === "relance") {
        if (u(`${e} n'avait jamais ouvert son accès : une nouvelle invitation vient de partir`, "success"), t.roleDemande && t.roleDemande !== t.role) {
          const a = t.role === "admin" ? "Admin" : "Contributeur";
          u(`${e} garde son rôle ${a}. Pour le changer, utilisez le bouton Promouvoir ou Rétrograder de sa ligne.`, "info");
        }
      } else t.statut === "ajoute" ? u(`${e} a maintenant accès à la structure ${I}`, "success") : u(`${e} a déjà accès à cette structure`, "info");
    }
    async function ue() {
      F.value = !0;
      try {
        X(await p.inviteUser(M.value.trim(), j.value)), E(), await A();
      } catch (t) {
        u(t.message, "error");
      } finally {
        F.value = !1;
      }
    }
    async function G(t, e) {
      y.value = new Set(y.value).add(t);
      try {
        await e();
      } catch (c) {
        u(c.message, "error");
      }
      const a = new Set(y.value);
      a.delete(t), y.value = a;
    }
    function ce(t) {
      return G(t.id, async () => {
        X(await p.inviteUser(t.email, t.role)), await A();
      });
    }
    async function me(t) {
      const e = t.role === "admin" ? "invited" : "admin", a = e === "admin" ? "Promouvoir en Admin" : "Rétrograder en Contributeur";
      await q({
        title: a,
        message: `Changer le rôle de ${t.email} en "${e}" ?`,
        confirmLabel: a,
        danger: e === "invited"
      }) && await G(t.id, async () => {
        await p.updateUserRole(t.id, e), u(`Rôle mis à jour : ${e}`, "success"), await A();
      });
    }
    return (t, e) => (n(), o("div", Se, [
      l(be, {
        chapeau: `Équipe de l'espace ${w.value}`,
        titre: "Utilisateurs.",
        suite: "L'équipe et ses droits.",
        texte: "Les contributeurs proposent des projets. Les admins gèrent aussi l'équipe, la structure et le diagnostic terrain."
      }, {
        default: s(() => [
          l(_, {
            id: "users-invite-btn",
            onClick: de
          }, {
            default: s(() => [
              l(m(Ue), {
                class: "h-4 w-4",
                "aria-hidden": "true"
              }),
              e[4] || (e[4] = f(" Inviter une personne ", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["chapeau"]),
      i("div", Pe, [
        (n(!0), o(R, null, S(ne.value, (a) => (n(), k(Re, {
          key: a.cle,
          valeur: a.valeur,
          libelle: a.libelle,
          icone: a.icone,
          ton: a.ton
        }, null, 8, ["valeur", "libelle", "icone", "ton"]))), 128))
      ]),
      i("section", {
        id: "users-invite-card",
        ref_key: "carteInvitation",
        ref: Z,
        hidden: !N.value,
        class: "relative mt-6 rounded-[20px] border border-line bg-white p-5 shadow-flottant dark:border-white/10 dark:bg-nuit-carte dark:shadow-none sm:p-7"
      }, [
        i("form", {
          id: "invite-form",
          onSubmit: ge(ue, ["prevent"])
        }, [
          i("div", De, [
            i("div", null, [
              e[5] || (e[5] = i("h2", { class: "font-heading text-[22px] font-semibold tracking-titre text-ink dark:text-white" }, "Inviter une personne", -1)),
              i("p", Le, "Elle recevra par courriel un lien pour se connecter à l'espace " + v(w.value) + ".", 1)
            ]),
            l(_, {
              id: "invite-cancel",
              variante: "fantome",
              taille: "xs",
              class: "-mr-2 px-2.5",
              "aria-label": "Fermer l'invitation",
              onClick: E
            }, {
              default: s(() => [
                l(m(we), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                })
              ]),
              _: 1
            })
          ]),
          i("div", Ne, [
            i("div", null, [
              e[6] || (e[6] = i("label", {
                for: "invite-email",
                class: "text-[13px] font-medium text-ink dark:text-white"
              }, "Adresse courriel", -1)),
              ye(i("input", {
                id: "invite-email",
                ref_key: "champEmail",
                ref: W,
                "onUpdate:modelValue": e[0] || (e[0] = (a) => M.value = a),
                type: "email",
                required: "",
                autocomplete: "off",
                placeholder: "prenom.nom@mairie.fr",
                class: "mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
              }, null, 512), [
                [_e, M.value]
              ])
            ]),
            i("div", null, [
              e[7] || (e[7] = i("span", { class: "text-[13px] font-medium text-ink dark:text-white" }, "Rôle", -1)),
              i("div", Fe, [
                l(ee, {
                  modelValue: j.value,
                  "onUpdate:modelValue": e[1] || (e[1] = (a) => j.value = a),
                  options: re,
                  etiquette: "Rôle de la personne invitée"
                }, null, 8, ["modelValue"])
              ]),
              i("input", {
                id: "invite-role-value",
                type: "hidden",
                value: j.value
              }, null, 8, Ee)
            ])
          ]),
          i("div", Te, [
            l(_, {
              id: "invite-cancel-2",
              variante: "fantome",
              onClick: E
            }, {
              default: s(() => [...e[8] || (e[8] = [
                f("Annuler", -1)
              ])]),
              _: 1
            }),
            l(_, {
              id: "invite-submit",
              type: "submit",
              disabled: F.value
            }, {
              default: s(() => [
                l(m(te), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                }),
                e[9] || (e[9] = f(" Envoyer l'invitation ", -1))
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ], 32)
      ], 8, ze),
      i("div", Be, [
        i("div", He, [
          l(ee, {
            modelValue: V.value,
            "onUpdate:modelValue": e[2] || (e[2] = (a) => V.value = a),
            options: le.value,
            etiquette: "Filtrer par rôle"
          }, null, 8, ["modelValue", "options"])
        ]),
        l(Ce, {
          id: "users-search",
          modelValue: L.value,
          "onUpdate:modelValue": e[3] || (e[3] = (a) => L.value = a),
          etiquette: "Rechercher une personne par son courriel",
          indication: "Rechercher par courriel"
        }, null, 8, ["modelValue"])
      ]),
      i("div", Oe, [
        O.value ? (n(), o(R, { key: 0 }, S(4, (a) => i("div", {
          key: a,
          class: "adm-skeleton flex items-center gap-4 border-b border-line px-5 py-4 last:border-0 dark:border-white/[0.06]"
        }, [...e[10] || (e[10] = [
          i("div", { class: "h-10 w-10 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }, null, -1),
          i("div", { class: "flex-1 space-y-2" }, [
            i("div", { class: "h-3.5 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }),
            i("div", { class: "h-3 w-1/4 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.06]" })
          ], -1)
        ])])), 64)) : U.value ? (n(), o("p", We, " La liste n'a pas pu se charger : " + v(U.value) + ". Rechargez la page pour réessayer. ", 1)) : J.value.length === 0 ? (n(), o("div", Ze, [
          i("div", Je, [
            l(m(ae), {
              class: "h-5 w-5",
              "aria-hidden": "true"
            })
          ]),
          e[11] || (e[11] = i("p", { class: "adm-empty__title mt-4 font-heading text-[18px] font-semibold text-ink dark:text-white" }, "Aucun utilisateur", -1)),
          i("p", Ke, v(x.value.length ? "Personne ne correspond à cette recherche. Changez de filtre ou effacez le texte." : "Invitez une première personne pour commencer."), 1)
        ])) : (n(), o("ul", Xe, [
          (n(!0), o(R, null, S(J.value, (a) => (n(), o("li", {
            key: a.id,
            class: "adm-user-row flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
          }, [
            i("div", Ge, [
              i("div", {
                class: B(["adm-user-row__avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-[14px] font-semibold", a.role === "admin" ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-paper text-ink-soft ring-1 ring-inset ring-black/[0.06] dark:bg-white/[0.06] dark:text-white/80 dark:ring-white/10"]),
                "aria-hidden": "true"
              }, v(se(a.email)), 3),
              i("div", Qe, [
                i("p", Ye, v(a.email), 1),
                i("div", et, [
                  a.role === "admin" ? (n(), k(P, {
                    key: 0,
                    ton: "encre",
                    class: "adm-badge adm-badge--info"
                  }, {
                    default: s(() => [
                      l(m(z), {
                        class: "h-3 w-3",
                        "aria-hidden": "true"
                      }),
                      e[12] || (e[12] = f(" Admin ", -1))
                    ]),
                    _: 1
                  })) : (n(), k(P, {
                    key: 1,
                    class: "adm-badge adm-badge--neutral"
                  }, {
                    default: s(() => [
                      l(m(T), {
                        class: "h-3 w-3",
                        "aria-hidden": "true"
                      }),
                      e[13] || (e[13] = f(" Contributeur ", -1))
                    ]),
                    _: 1
                  })),
                  (n(!0), o(R, null, S(oe(a), (c) => (n(), k(P, {
                    key: c,
                    class: "adm-badge adm-badge--neutral"
                  }, {
                    default: s(() => [
                      f(v(c), 1)
                    ]),
                    _: 2
                  }, 1024))), 128)),
                  K(a) ? (n(), k(P, {
                    key: 2,
                    ton: "alerte",
                    class: "adm-badge adm-badge--warning",
                    title: "Cette personne n'a jamais ouvert le lien de son invitation"
                  }, {
                    default: s(() => [...e[14] || (e[14] = [
                      f(" Jamais connecté ", -1)
                    ])]),
                    _: 1
                  })) : H("", !0),
                  i("span", tt, "Invité le " + v(m(D)(a.created_at)), 1)
                ])
              ])
            ]),
            i("div", at, [
              K(a) ? (n(), k(_, {
                key: 0,
                variante: "contour",
                taille: "xs",
                "data-action": "resend-invite",
                "data-user-id": a.id,
                disabled: y.value.has(a.id),
                onClick: (c) => ce(a)
              }, {
                default: s(() => [
                  l(m(te), {
                    class: "h-3.5 w-3.5",
                    "aria-hidden": "true"
                  }),
                  e[15] || (e[15] = f(" Renvoyer l'invitation ", -1))
                ]),
                _: 1
              }, 8, ["data-user-id", "disabled", "onClick"])) : H("", !0),
              l(_, {
                variante: "contour",
                taille: "xs",
                "data-action": "toggle-role",
                "data-user-id": a.id,
                disabled: y.value.has(a.id),
                onClick: (c) => me(a)
              }, {
                default: s(() => [
                  (n(), k(ie(a.role === "admin" ? m($e) : m(qe)), {
                    class: "h-3.5 w-3.5",
                    "aria-hidden": "true"
                  })),
                  f(" " + v(a.role === "admin" ? "Rétrograder" : "Promouvoir"), 1)
                ]),
                _: 2
              }, 1032, ["data-user-id", "disabled", "onClick"])
            ])
          ]))), 128))
        ]))
      ])
    ]));
  }
};
export {
  te as S,
  ae as U,
  Re as _,
  nt as a
};
