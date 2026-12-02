var Lt = Object.defineProperty;
var jt = (e, n, t) => n in e ? Lt(e, n, { enumerable: !0, configurable: !0, writable: !0, value: t }) : e[n] = t;
var Fe = (e, n, t) => jt(e, typeof n != "symbol" ? n + "" : n, t);
import { i as Me, n as J, c as I, r as E, s as st, a as Re, g as Kt, w as ze, d as M, b as Ht, u as U, e as fe, f as it, o as ge, h as x, j as f, k as F, m as Y, l as a, P as Z, p as Vt, q as g, t as Nt, v as Ce, D as Ut, x as he, y as Q, z as ee, A as Wt, B as Gt, T as rt, C as lt, E as ut, F as Xt, K as Zt, G as Jt, S as Yt, H as dt, I as Qt, J as ct, L as Te, M as ea, N as ta, O as Le, Q as aa, R as ce, U as ft, V as na, W as Be, X as pt, Y as oa, Z as $e, _ as sa, $ as ia, a0 as v, a1 as pe, a2 as ra, a3 as la, a4 as ua, a5 as da, a6 as ca, a7 as je, a8 as fa, a9 as pa, aa as vt, ab as va, ac as ma, ad as ga, ae as Se, af as ha, ag as mt, ah as ya, ai as _a, aj as B, ak as V, al as Ke, am as ba, an as b, ao as X, ap as D, aq as Pe, ar as xa, as as qe, at as R, au as gt, av as ve, aw as we, ax as ka, ay as Qe, az as Ca, aA as wa, aB as Sa, aC as et, aD as qa, aE as Ea, aF as Aa, aG as Oa, aH as Ia, aI as Fa } from "./DropdownMenuItem-CDOjY0TN.js";
import { u as $a, _ as tt, s as Ma, A as Ba, a as Pa } from "./theme-CetfHFZa.js";
import { U as Da, _ as Ra, a as za, b as Ta } from "./DropdownMenuLabel-D2Kv7-s7.js";
function La(e, n, t) {
  const o = e.findIndex((s) => Me(s, n)), i = e.findIndex((s) => Me(s, t));
  if (o === -1 || i === -1) return [];
  const [u, l] = [o, i].sort((s, d) => s - d);
  return e.slice(u, l + 1);
}
const ja = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, Ka = /android/i;
function Ha() {
  return typeof navigator < "u" && Ka.test(navigator.userAgent);
}
function Va(e) {
  const n = E(!1), t = E(!0), o = E(!1), i = I(() => n.value && t.value);
  function u() {
    n.value = !0, t.value = !0, o.value = !1;
  }
  function l(d) {
    d.data && (ja.test(d.data) ? (t.value = !0, o.value = !0) : Ha() && !o.value && (t.value = !1));
  }
  function s(d) {
    J(() => {
      n.value = !1, e == null || e(d);
    });
  }
  return {
    isComposing: n,
    shouldDeferInput: i,
    handleCompositionStart: u,
    handleCompositionUpdate: l,
    handleCompositionEnd: s
  };
}
function Na() {
  return {
    ALT: "Alt",
    ARROW_DOWN: "ArrowDown",
    ARROW_LEFT: "ArrowLeft",
    ARROW_RIGHT: "ArrowRight",
    ARROW_UP: "ArrowUp",
    BACKSPACE: "Backspace",
    CAPS_LOCK: "CapsLock",
    CONTROL: "Control",
    DELETE: "Delete",
    END: "End",
    ENTER: "Enter",
    ESCAPE: "Escape",
    F1: "F1",
    F10: "F10",
    F11: "F11",
    F12: "F12",
    F2: "F2",
    F3: "F3",
    F4: "F4",
    F5: "F5",
    F6: "F6",
    F7: "F7",
    F8: "F8",
    F9: "F9",
    HOME: "Home",
    META: "Meta",
    PAGE_DOWN: "PageDown",
    PAGE_UP: "PageUp",
    SHIFT: "Shift",
    SPACE: " ",
    TAB: "Tab",
    CTRL: "Control",
    ASTERISK: "*",
    SPACE_CODE: "Space"
  };
}
function Ua(e) {
  const n = Object.keys(e), t = Kt(), o = st(0);
  let i = !1;
  function u() {
    if (i = !0, !Re || t && !t.active) return;
    const l = () => ze(n.map((s) => e[s]), () => {
      o.value++;
    }, {
      flush: "sync",
      once: !0
    });
    t ? t.run(l) : l();
  }
  return () => {
    const l = {};
    if (i) {
      for (const s of n) l[s] = e[s]();
      return l;
    }
    o.value;
    for (const s of n) {
      let d = !1, S;
      Object.defineProperty(l, s, {
        enumerable: !0,
        configurable: !0,
        get() {
          return d || (d = !0, S = e[s](), i || u()), S;
        }
      });
    }
    return l;
  };
}
var Wa = /* @__PURE__ */ M({
  __name: "DialogTrigger",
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
  setup(e) {
    const n = e, t = Ht(), { forwardRef: o, currentElement: i } = U();
    t.contentId || (t.contentId = fe(void 0, "reka-dialog-content"));
    const u = it(t);
    ge(() => {
      t.triggerElement.value = i.value;
    });
    function l(s) {
      t.open.value || Vt(t, s.currentTarget), t.onOpenToggle();
    }
    return (s, d) => (g(), x(a(Z), Y(n, {
      ref: a(o),
      type: e.as === "button" ? "button" : void 0,
      "aria-haspopup": "dialog",
      "aria-expanded": a(t).open.value || !1,
      "aria-controls": a(t).open.value ? a(u) : void 0,
      "data-state": a(t).open.value ? "open" : "closed",
      onClick: l
    }), {
      default: f(() => [F(s.$slots, "default")]),
      _: 3
    }, 16, [
      "type",
      "aria-expanded",
      "aria-controls",
      "data-state"
    ]));
  }
}), Ga = Wa;
const [Qo, Xa] = /* @__PURE__ */ he("AlertDialogContent");
var Za = /* @__PURE__ */ M({
  __name: "AlertDialogContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
  setup(e, { emit: n }) {
    const t = e, i = Nt(n);
    U();
    const u = E();
    return Xa({ onCancelElementChange: (l) => {
      var s;
      !l && ((s = u.value) != null && s.isConnected) || (u.value = l);
    } }), (l, s) => (g(), x(a(Ut), Y({
      ...t,
      ...a(i)
    }, {
      role: "alertdialog",
      onPointerDownOutside: s[0] || (s[0] = Ce(() => {
      }, ["prevent"])),
      onInteractOutside: s[1] || (s[1] = Ce(() => {
      }, ["prevent"])),
      onOpenAutoFocus: s[2] || (s[2] = () => {
        J(() => {
          var d;
          (d = u.value) == null || d.focus({ preventScroll: !0 });
        });
      })
    }), {
      default: f(() => [F(l.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ja = Za, Ya = /* @__PURE__ */ M({
  __name: "AlertDialogDescription",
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
      default: "p"
    }
  },
  setup(e) {
    const n = e;
    return U(), (t, o) => (g(), x(a(Wt), Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Qa = Ya, en = /* @__PURE__ */ M({
  __name: "AlertDialogOverlay",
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
      required: !1
    }
  },
  setup(e) {
    const n = e;
    return U(), (t, o) => (g(), x(a(Gt), Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), tn = en, an = /* @__PURE__ */ M({
  __name: "AlertDialogPortal",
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
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(a(rt), Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), nn = an, on = /* @__PURE__ */ M({
  __name: "AlertDialogRoot",
  props: {
    open: {
      type: Boolean,
      required: !1
    },
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    unmountOnHide: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:open"],
  setup(e, { emit: n }) {
    const i = lt(e, n);
    return U(), (u, l) => (g(), x(a(ut), Y(a(i), { modal: !0 }), {
      default: f((s) => [F(u.$slots, "default", Q(ee(s)))]),
      _: 3
    }, 16));
  }
}), sn = on, rn = /* @__PURE__ */ M({
  __name: "AlertDialogTitle",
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
      default: "h2"
    }
  },
  setup(e) {
    const n = e;
    return U(), (t, o) => (g(), x(a(Xt), Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ln = rn;
function xe(e, n, t) {
  return e === void 0 ? !1 : Array.isArray(e) ? e.some((o) => le(o, n, t)) : le(e, n, t);
}
function le(e, n, t) {
  return e === void 0 || n === void 0 ? !1 : typeof e == "string" ? e === n : typeof t == "function" ? t(e, n) : typeof t == "string" ? (e == null ? void 0 : e[t]) === (n == null ? void 0 : n[t]) : Me(e, n);
}
const un = /* @__PURE__ */ new Set([
  "[object Object]",
  "[object Array]",
  "[object Map]",
  "[object Set]"
]);
function ke(e, n, t) {
  if (e === null || typeof e != "object" || n.has(e)) return !0;
  const o = Object.prototype.toString.call(e);
  if (!un.has(o) || t && !dt(e)) return !1;
  if (n.add(e), o === "[object Map]") {
    for (const [u, l] of e) if (!ke(u, n, t) || !ke(l, n, t)) return !1;
    return !0;
  }
  const i = o === "[object Object]" ? Object.values(e) : e;
  for (const u of i) if (!ke(u, n, t)) return !1;
  return !0;
}
function at(e, n, t) {
  if (e === void 0) return null;
  if (typeof n != "function") {
    if (typeof n == "string") {
      if (typeof e == "string") return t ? `s:${e}` : void 0;
      if (t && e !== null && typeof e == "object" && !dt(e)) return;
      const o = e == null ? void 0 : e[n];
      switch (typeof o) {
        case "undefined":
          return "k:u";
        case "string":
          return `k:s:${o}`;
        case "boolean":
          return `k:b:${o}`;
        case "bigint":
          return `k:i:${o}`;
        case "number":
          return Number.isNaN(o) ? void 0 : `k:d:${o}`;
        default:
          return o === null ? "k:n" : void 0;
      }
    }
    if (typeof e == "string") return `s:${e}`;
    try {
      return ke(e, /* @__PURE__ */ new Set(), t) ? `h:${Qt(e)}` : void 0;
    } catch {
      return;
    }
  }
}
var dn = class {
  constructor(e, n) {
    Fe(this, "selector");
    /** `false` while the model holds a value without an exact key. */
    Fe(this, "keyed");
    if (this.model = e, this.by = n, typeof n == "function" || !Re) return;
    const t = this.selector = new Zt(!0);
    Jt(t, () => this.modelKeys(), (i) => {
      this.keyed.value = i !== null;
    });
    const o = t.pending;
    t.pending = () => {
      o(), this.keyed = st(t.current !== null);
    };
  }
  /** The model's keys, or `null` when one of its values has no exact key. */
  modelKeys() {
    const e = this.model(), n = /* @__PURE__ */ new Set();
    for (const t of Array.isArray(e) ? e : [e]) {
      const o = at(t, this.by, !0);
      if (o === void 0) return null;
      o !== null && n.add(o);
    }
    return n;
  }
  /** A reader's hold for `isSelected`; `release()` it when the reader unmounts. */
  createHold() {
    return this.selector && new Yt(this.selector);
  }
  /** Tracked: whether `value` is (part of) the selection, matched with `by`. */
  isSelected(e, n) {
    const t = this.selector;
    if (!t) return xe(this.model(), e, this.by);
    if (t.init(), !this.keyed.value)
      return n == null || n.release(), xe(this.model(), e, this.by);
    if ((n == null ? void 0 : n.key) == null && !t.active) return !1;
    const o = at(e, this.by, !1);
    return o === null ? (n == null || n.release(), !1) : o === void 0 ? (n == null || n.release(), xe(this.model(), e, this.by)) : n ? n.read(o) : t.is(o);
  }
};
const [He, cn] = /* @__PURE__ */ he("ListboxRoot"), [fn, pn] = /* @__PURE__ */ he("ListboxHighlightScroll");
var vn = /* @__PURE__ */ M({
  __name: "ListboxRoot",
  props: {
    modelValue: {
      type: null,
      required: !1
    },
    defaultValue: {
      type: null,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    max: {
      type: Number,
      required: !1,
      default: 0
    },
    orientation: {
      type: String,
      required: !1,
      default: "vertical"
    },
    dir: {
      type: String,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    selectionBehavior: {
      type: String,
      required: !1,
      default: "toggle"
    },
    highlightOnHover: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
    },
    by: {
      type: [String, Function],
      required: !1
    },
    keepFocusOnValueChange: {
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
  emits: [
    "update:modelValue",
    "highlight",
    "entryFocus",
    "leave",
    "invalid"
  ],
  setup(e, { expose: n, emit: t }) {
    const o = e, i = t, { multiple: u, max: l, highlightOnHover: s, loop: d, orientation: S, disabled: k, selectionBehavior: q, dir: y } = ct(o), { getItems: m, getItem: j } = Te({ isProvider: !0 }), { handleTypeaheadSearch: N } = ea(), { primitiveElement: C, currentElement: _ } = pt(), z = Na(), O = ta(y), te = fn(null);
    pn({
      suppressHighlightScroll: E(!1),
      onHighlightScrollRequest: () => {
      }
    });
    const xt = oa(_), ye = E(), oe = E(!1), ue = E(!0), P = Le(o, "modelValue", i, {
      defaultValue: o.defaultValue ?? (u.value ? [] : void 0),
      passive: o.modelValue === void 0,
      deep: !0
    }), kt = new dn(() => P.value, o.by), Ct = Ua({ modelValue: () => P.value });
    function _e(r) {
      return !u.value || !l.value || r.length <= l.value ? !1 : (i("invalid", r[l.value]), !0);
    }
    function wt(r) {
      if (o.multiple) {
        const c = Array.isArray(P.value) ? [...P.value] : [], p = c.findIndex((h) => le(h, r, o.by));
        if (o.selectionBehavior === "toggle" && p === -1 && _e([...c, r])) return !1;
        oe.value = !0, o.selectionBehavior === "toggle" ? (p === -1 ? c.push(r) : c.splice(p, 1), P.value = c) : (P.value = [r], ye.value = r);
      } else
        oe.value = !0, o.selectionBehavior === "toggle" && le(P.value, r, o.by) ? P.value = void 0 : P.value = r;
      return setTimeout(() => {
        oe.value = !1;
      }, 1), !0;
    }
    const $ = E(null), St = aa(() => $.value), se = E(null), W = E(!1), Ee = E(!1);
    let ie = 0, re;
    const Ve = $e(), be = $e(), Ne = $e();
    function Ae() {
      return m().map((r) => r.ref);
    }
    function K(r, c = !0, p) {
      if (!r) return;
      $.value = r;
      const h = (te == null ? void 0 : te.suppressHighlightScroll.value) ?? !1;
      (p ?? ue.value) && (h ? $.value.focus({ preventScroll: !0 }) : $.value.focus()), h ? te == null || te.onHighlightScrollRequest(c ? () => {
        const A = $.value;
        A != null && A.isConnected && A.scrollIntoView({ block: "nearest" });
      } : void 0) : c && $.value.scrollIntoView({ block: "nearest" });
      const w = j(r);
      i("highlight", w);
    }
    function Ue() {
      ie++, re = void 0;
    }
    function qt(r) {
      var Ye;
      if (ie !== r) return;
      const c = re;
      if (!c || c.token !== r) return;
      re = void 0;
      const p = _.value, h = ce(), w = !h || h === document.body || h === document.documentElement, A = !!c.activeElement && c.selectedElement.contains(c.activeElement);
      if (W.value || k.value || !ue.value || !(p != null && p.isConnected) || !w || !A || c.selectedElement.isConnected || $.value && $.value !== c.selectedElement) return;
      const H = m(), L = c.candidates.findIndex((de) => de.ref === c.selectedElement);
      if (L === -1) return;
      (se.value === c.selectedElement || !((Ye = se.value) != null && Ye.isConnected)) && (se.value = null);
      const G = (de) => {
        const ne = H.find((Tt) => le(Tt.value, de.value, o.by));
        return ne != null && ne.ref.isConnected ? ne : void 0;
      }, ae = [...c.candidates.slice(L + 1), ...c.candidates.slice(0, L).reverse()];
      let Ie;
      for (const de of ae) {
        const ne = G(de);
        if (ne) {
          Ie = ne;
          break;
        }
      }
      Ie && K(Ie.ref);
    }
    function Et(r, c) {
      const p = ++ie;
      re = void 0;
      const h = ce(), w = !!h && r.contains(h), A = w && !W.value && !k.value && ue.value && (r != null && r.isConnected) ? m(!0) : [], H = w && A.some((G) => G.ref === r) ? {
        token: p,
        selectedElement: r,
        candidates: A.map((G) => ({
          ref: G.ref,
          value: G.value
        })),
        activeElement: h
      } : void 0;
      if (!c()) {
        ie === p && (re = void 0, K(r));
        return;
      }
      if (ie !== p) return;
      const L = ce() !== h;
      L || K(r), H && !L && ie === p && (re = H, J(() => qt(p)));
    }
    function At(r, c = {}) {
      const p = c.focus === !1 ? !1 : void 0;
      if (W.value) Ne.trigger({
        value: r,
        focus: p
      });
      else {
        const h = m().find((w) => le(w.value, r, o.by));
        h && K(h.ref, !0, p);
      }
    }
    function Ot(r) {
      if ($.value && $.value.isConnected) {
        if (r.ctrlKey || r.metaKey || r.altKey) return;
        r.preventDefault(), r.stopPropagation(), Ee.value || $.value.click();
      }
    }
    function It(r) {
      if (ue.value) {
        if (oe.value = !0, W.value) be.trigger(r);
        else {
          const c = r.altKey || r.ctrlKey || r.metaKey;
          if (c && r.key === "a" && u.value) {
            const p = m(), h = p.map((A) => A.value);
            r.preventDefault(), _e(h) || (P.value = [...h]);
            const w = p.at(-1);
            w && K(w.ref);
          } else if (!c && r.key.length === 1) {
            const p = N(r.key, m());
            p && K(p);
          }
        }
        setTimeout(() => {
          oe.value = !1;
        }, 1);
      }
    }
    function Ft() {
      Ee.value = !0;
    }
    function $t() {
      J(() => {
        Ee.value = !1;
      });
    }
    function We() {
      J(() => {
        const r = new KeyboardEvent("keydown", { key: "PageUp" });
        Ge(r);
      });
    }
    function Oe(r) {
      Ue();
      const c = $.value;
      c != null && c.isConnected && (se.value = c), $.value = null, i("leave", r);
    }
    async function Mt(r) {
      const c = r.relatedTarget || r.target;
      await J();
      const p = _.value;
      $.value && p && !p.contains(c) && !p.contains(ce()) && Oe(r);
    }
    function Bt(r) {
      var p, h;
      Ue();
      const c = new CustomEvent("listbox.entryFocus", {
        bubbles: !1,
        cancelable: !0
      });
      if ((p = r.currentTarget) == null || p.dispatchEvent(c), i("entryFocus", c), !c.defaultPrevented)
        if (se.value) K(se.value);
        else {
          const w = (h = Ae()) == null ? void 0 : h[0];
          K(w);
        }
    }
    function Pt(r) {
      const c = m(!0).map((A) => A.ref), p = r === "next" ? c.at(-1) : c[0];
      if (!p) return !1;
      const h = Number(p.getAttribute("aria-posinset")), w = Number(p.getAttribute("aria-setsize"));
      return r === "next" ? h === w : h === 1;
    }
    function Ge(r) {
      const c = sa(r, S.value, O.value);
      if (!c) return;
      let p = Ae();
      if ($.value) {
        if (c === "last") p.reverse();
        else if (c === "prev" || c === "next") {
          c === "prev" && p.reverse();
          const h = p.indexOf($.value), w = d.value && h === p.length - 1;
          if (w && W.value) {
            if (Pt(c)) {
              const A = c === "next" ? z.HOME : z.END;
              return be.trigger(new KeyboardEvent("keydown", {
                key: A,
                shiftKey: r.shiftKey
              }));
            }
            p = [];
          } else p = w ? p.slice(0, 1) : p.slice(h + 1);
        }
        Dt(r, p[0]);
      }
      if (p.length) {
        const h = !$.value && c === "prev" ? p.length - 1 : 0;
        K(p[h]);
      }
      if (W.value) return be.trigger(r);
    }
    function Dt(r, c) {
      var h, w, A;
      if (!(W.value || o.selectionBehavior !== "replace" || !u.value || !Array.isArray(P.value) || (r.altKey || r.ctrlKey || r.metaKey) && !r.shiftKey) && r.shiftKey) {
        const H = m().filter((ae) => ae.ref.dataset.disabled !== "");
        let L = (h = H.find((ae) => ae.ref === c)) == null ? void 0 : h.value;
        if (r.key === z.END ? L = (w = H.at(-1)) == null ? void 0 : w.value : r.key === z.HOME && (L = (A = H[0]) == null ? void 0 : A.value), !L || !ye.value) return;
        const G = La(H.map((ae) => ae.value), ye.value, L);
        _e(G) || (P.value = G);
      }
    }
    function Rt(r, c = !0) {
      return Xe(r, c, !1);
    }
    async function Xe(r, c, p, h) {
      if (Re && (await J(), !(h != null && h())))
        if (W.value) Ve.trigger({
          event: r,
          scroll: c,
          keepFocus: p,
          isStale: h
        });
        else {
          const w = Ae(), A = w.find((L) => L.dataset.state === "checked"), H = c ? void 0 : !1;
          A ? K(A, c, H) : w.length && K(w[0], c, H);
        }
    }
    let Ze = !1, Je = 0;
    ze(P, () => {
      var r;
      if (!oe.value) {
        const c = Ze;
        Ze = !0;
        const p = c && !!o.keepFocusOnValueChange && !((r = _.value) != null && r.contains(ce())), h = o.keepFocusOnValueChange ? ++Je : void 0, w = h === void 0 ? void 0 : () => h !== Je;
        J(() => {
          w != null && w() || Xe(void 0, c && !p, p, w);
        });
      }
    }, {
      immediate: !0,
      deep: !0
    }), n({
      highlightedElement: $,
      highlightItem: At,
      highlightFirstItem: We,
      highlightSelected: Rt,
      getItems: m
    });
    const zt = cn({
      modelValue: P,
      onValueChange: wt,
      onSelection: Et,
      multiple: u,
      max: l,
      exceedsMax: _e,
      orientation: S,
      dir: O,
      disabled: k,
      highlightOnHover: s,
      loop: d,
      highlightedElement: $,
      highlight: St,
      selection: kt,
      isVirtual: W,
      virtualFocusHook: Ve,
      virtualKeydownHook: be,
      virtualHighlightHook: Ne,
      by: o.by,
      firstValue: ye,
      selectionBehavior: q,
      focusable: ue,
      onLeave: Oe,
      onEnter: Bt,
      changeHighlight: K,
      onKeydownEnter: Ot,
      onKeydownNavigation: Ge,
      onKeydownTypeAhead: It,
      onCompositionStart: Ft,
      onCompositionEnd: $t,
      highlightFirstItem: We
    });
    return ft("listbox", zt, o, _), (r, c) => (g(), x(a(Z), {
      ref_key: "primitiveElement",
      ref: C,
      as: e.as,
      "as-child": e.asChild,
      dir: a(O),
      "data-disabled": a(k) ? "" : void 0,
      onPointerleave: Oe,
      onFocusout: Mt
    }, {
      default: f(() => [F(r.$slots, "default", Q(ee(a(Ct)()))), a(xt) && e.name ? (g(), x(a(na), {
        key: 0,
        name: e.name,
        value: a(P),
        disabled: a(k),
        required: e.required
      }, null, 8, [
        "name",
        "value",
        "disabled",
        "required"
      ])) : Be("v-if", !0)]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "dir",
      "data-disabled"
    ]));
  }
}), mn = vn, gn = /* @__PURE__ */ M({
  __name: "ListboxContent",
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
  setup(e) {
    const { CollectionSlot: n } = Te(), t = He(), o = ia(!1, 10), i = I(() => t.focusable.value && !t.highlightedElement.value ? "0" : "-1");
    return (u, l) => (g(), x(a(n), null, {
      default: f(() => [v(a(Z), {
        role: "listbox",
        as: e.as,
        "as-child": e.asChild,
        tabindex: i.value,
        "aria-orientation": a(t).orientation.value,
        "aria-multiselectable": !!a(t).multiple.value,
        "data-orientation": a(t).orientation.value,
        onMousedown: l[0] || (l[0] = Ce((s) => o.value = !0, ["left"])),
        onFocus: l[1] || (l[1] = (s) => {
          a(o) || a(t).onEnter(s);
        }),
        onKeydown: [
          l[2] || (l[2] = pe((s) => {
            a(t).orientation.value === "vertical" && (s.key === "ArrowLeft" || s.key === "ArrowRight") || a(t).orientation.value === "horizontal" && (s.key === "ArrowUp" || s.key === "ArrowDown") || (s.preventDefault(), a(t).focusable.value && a(t).onKeydownNavigation(s));
          }, [
            "down",
            "up",
            "left",
            "right",
            "home",
            "end"
          ])),
          pe(a(t).onKeydownEnter, ["enter"]),
          a(t).onKeydownTypeAhead
        ]
      }, {
        default: f(() => [F(u.$slots, "default")]),
        _: 3
      }, 8, [
        "as",
        "as-child",
        "tabindex",
        "aria-orientation",
        "aria-multiselectable",
        "data-orientation",
        "onKeydown"
      ])]),
      _: 3
    }));
  }
}), hn = gn, yn = /* @__PURE__ */ M({
  __name: "ListboxFilter",
  props: {
    modelValue: {
      type: String,
      required: !1
    },
    autoFocus: {
      type: Boolean,
      required: !1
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
      default: "input"
    }
  },
  emits: ["update:modelValue"],
  setup(e, { emit: n }) {
    const t = e, i = Le(t, "modelValue", n, {
      defaultValue: "",
      passive: t.modelValue === void 0
    }), u = He(), { primitiveElement: l, currentElement: s } = pt(), d = I(() => t.disabled || u.disabled.value || !1), S = E();
    ra(() => {
      var O;
      return S.value = (O = u.highlightedElement.value) == null ? void 0 : O.id;
    }), ge(() => {
      u.focusable.value = !1, setTimeout(() => {
        var O;
        t.autoFocus && ((O = s.value) == null || O.focus());
      }, 1);
    }), la(() => {
      u.focusable.value = !0;
    });
    const { isComposing: k, shouldDeferInput: q, handleCompositionStart: y, handleCompositionUpdate: m, handleCompositionEnd: j } = Va((O) => {
      i.value = O.target.value, u.onCompositionEnd(), u.highlightFirstItem();
    });
    function N() {
      u.onCompositionStart(), y();
    }
    function C(O) {
      q.value || (i.value = O.target.value, u.highlightFirstItem());
    }
    function _(O) {
      k.value || (O.preventDefault(), u.onKeydownNavigation(O));
    }
    function z(O) {
      k.value || u.onKeydownEnter(O);
    }
    return (O, te) => (g(), x(a(Z), {
      ref_key: "primitiveElement",
      ref: l,
      as: e.as,
      "as-child": e.asChild,
      value: a(i),
      disabled: d.value ? "" : void 0,
      "data-disabled": d.value ? "" : void 0,
      "aria-disabled": d.value ?? void 0,
      "aria-activedescendant": S.value,
      type: "text",
      onKeydown: [pe(_, [
        "down",
        "up",
        "home",
        "end"
      ]), pe(z, ["enter"])],
      onInput: C,
      onCompositionstart: N,
      onCompositionupdate: a(m),
      onCompositionend: a(j)
    }, {
      default: f(() => [F(O.$slots, "default", { modelValue: a(i) })]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "value",
      "disabled",
      "data-disabled",
      "aria-disabled",
      "aria-activedescendant",
      "onCompositionupdate",
      "onCompositionend"
    ]));
  }
}), _n = yn;
const bn = "listbox.select", [xn, kn] = /* @__PURE__ */ he("ListboxItem");
var Cn = /* @__PURE__ */ M({
  __name: "ListboxItem",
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
      default: "div"
    }
  },
  emits: ["select"],
  setup(e, { emit: n }) {
    const t = e, o = n, i = fe(void 0, "reka-listbox-item"), { CollectionItem: u } = Te(), { forwardRef: l, currentElement: s } = U(), d = He();
    ua(d, t, s);
    const S = I(d.highlight ? da(d.highlight, () => s.value) : () => s.value != null && s.value === d.highlightedElement.value), k = d.selection, q = k == null ? void 0 : k.createHold();
    q && ca(() => q.release());
    const y = I(() => k ? k.isSelected(t.value, q) : xe(d.modelValue.value, t.value, d.by)), m = I(() => d.disabled.value || t.disabled);
    je(() => {
      !d.isVirtual.value && d.highlightedElement.value === s.value && (d.highlightedElement.value = null);
    });
    async function j(C) {
      o("select", C), !(C != null && C.defaultPrevented) && !m.value && C && d.onSelection(s.value, () => d.onValueChange(t.value));
    }
    function N(C) {
      const _ = {
        originalEvent: C,
        value: t.value
      };
      pa(bn, j, _);
    }
    return kn({ isSelected: y }), (C, _) => (g(), x(a(u), { value: e.value }, {
      default: f(() => [fa([
        S.value,
        y.value,
        m.value,
        a(d).focusable.value,
        ...Object.entries(C.$attrs).flat()
      ], () => v(a(Z), Y({ id: a(i) }, C.$attrs, {
        ref: a(l),
        role: "option",
        tabindex: a(d).focusable.value ? S.value ? "0" : "-1" : -1,
        "aria-selected": y.value,
        "aria-disabled": m.value || void 0,
        as: e.as,
        "as-child": e.asChild,
        disabled: m.value ? "" : void 0,
        "data-disabled": m.value ? "" : void 0,
        "data-highlighted": S.value ? "" : void 0,
        "data-state": y.value ? "checked" : "unchecked",
        onClick: N,
        onKeydown: pe(Ce(N, ["prevent"]), ["space"]),
        onPointermove: _[0] || (_[0] = () => {
          a(d).highlightedElement.value !== a(s) && a(d).highlightOnHover.value && a(d).changeHighlight(a(s), !1, !1);
        })
      }), {
        default: f(() => [F(C.$slots, "default", { selected: y.value })]),
        _: 3
      }, 16, [
        "id",
        "tabindex",
        "aria-selected",
        "aria-disabled",
        "as",
        "as-child",
        "disabled",
        "data-disabled",
        "data-highlighted",
        "data-state",
        "onKeydown"
      ]), _, 1)]),
      _: 3
    }, 8, ["value"]));
  }
}), wn = Cn, Sn = /* @__PURE__ */ M({
  __name: "ListboxItemIndicator",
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
  setup(e) {
    const { forwardRef: n } = U(), t = xn();
    return (o, i) => (g(), x(a(vt), { present: e.forceMount || a(t).isSelected.value }, {
      default: f(() => [v(a(Z), {
        ref: a(n),
        "aria-hidden": "true",
        "data-state": a(t).isSelected.value ? "checked" : "unchecked",
        as: e.as,
        "as-child": e.asChild
      }, {
        default: f(() => [F(o.$slots, "default")]),
        _: 3
      }, 8, [
        "data-state",
        "as",
        "as-child"
      ])]),
      _: 3
    }, 8, ["present"]));
  }
}), qn = Sn;
const [ht, En] = /* @__PURE__ */ he("PopoverRoot");
var An = /* @__PURE__ */ M({
  __name: "PopoverRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !1
    },
    unmountOnHide: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["update:open"],
  setup(e, { emit: n }) {
    const t = e, o = n, { modal: i, unmountOnHide: u } = ct(t), l = Le(t, "open", o, {
      defaultValue: t.defaultOpen,
      passive: t.open === void 0
    }), s = E(), d = E(!1), S = En(va({
      contentId: "",
      triggerId: "",
      modal: i,
      open: l,
      unmountOnHide: u,
      onOpenChange: (k) => {
        l.value = k;
      },
      onOpenToggle: () => {
        l.value = !l.value;
      },
      triggerElement: s,
      hasCustomAnchor: d
    }, ["triggerId", "contentId"]));
    return ft("popover", S, t), (k, q) => (g(), x(a(ma), { scope: "popover" }, {
      default: f(() => [F(k.$slots, "default", {
        open: a(l),
        close: () => l.value = !1
      })]),
      _: 3
    }));
  }
}), On = An;
const In = mt({
  loader: () => import("./PopoverContentModal--YatMVbM.js").then((e) => e.default),
  suspensible: !1
}), Fn = mt({
  loader: () => import("./PopoverContentNonModal-D96pxPZj.js").then((e) => e.default),
  suspensible: !1
});
var $n = /* @__PURE__ */ M({
  __name: "PopoverContent",
  props: {
    forceMount: {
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
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: n }) {
    const t = e, o = n, i = ht(), u = lt(t, o), { forwardRef: l } = U();
    i.contentId || (i.contentId = fe(void 0, "reka-popover-content"));
    const s = I(() => t.forceMount || !i.unmountOnHide.value), d = I(() => !t.forceMount && !i.unmountOnHide.value), S = I(() => d.value ? "kept" : null), k = I(() => i.modal.value ? In : Fn);
    return (q, y) => (g(), x(a(vt), {
      present: a(i).open.value,
      "force-mount": s.value
    }, {
      default: f(({ present: m }) => [ga((g(), x(Se(k.value), Y(a(u), {
        ref: a(l),
        present: s.value ? m : !0
      }), {
        default: f(() => [F(q.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[
        a(ha),
        d.value ? m : !0,
        S.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), Mn = $n, Bn = /* @__PURE__ */ M({
  __name: "PopoverPortal",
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
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(a(rt), Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Pn = Bn, Dn = /* @__PURE__ */ M({
  __name: "PopoverTrigger",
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
  setup(e) {
    const n = e, t = ht(), { forwardRef: o, currentElement: i } = U();
    ya(t, i, () => fe(void 0, "reka-popover-trigger")), t.contentId || (t.contentId = fe(void 0, "reka-popover-content"));
    const u = it(t);
    return ge(() => {
      t.triggerElement.value = i.value;
    }), (l, s) => (g(), x(Se(a(t).hasCustomAnchor.value ? a(Z) : a(_a)), {
      scope: a(t).hasCustomAnchor.value ? void 0 : "popover",
      "as-child": ""
    }, {
      default: f(() => [v(a(Z), {
        id: a(t).triggerId,
        ref: a(o),
        type: e.as === "button" ? "button" : void 0,
        "aria-haspopup": "dialog",
        "aria-expanded": a(t).open.value,
        "aria-controls": a(t).open.value ? a(u) : void 0,
        "data-state": a(t).open.value ? "open" : "closed",
        as: e.as,
        "as-child": n.asChild,
        onClick: a(t).onOpenToggle
      }, {
        default: f(() => [F(l.$slots, "default")]),
        _: 3
      }, 8, [
        "id",
        "type",
        "aria-expanded",
        "aria-controls",
        "data-state",
        "as",
        "as-child",
        "onClick"
      ])]),
      _: 3
    }, 8, ["scope"]));
  }
}), Rn = Dn, zn = /* @__PURE__ */ M({
  __name: "BaseSeparator",
  props: {
    orientation: {
      type: String,
      required: !1,
      default: "horizontal"
    },
    decorative: {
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
      required: !1
    }
  },
  setup(e) {
    const n = e, t = ["horizontal", "vertical"];
    function o(s) {
      return t.includes(s);
    }
    const i = I(() => o(n.orientation) ? n.orientation : "horizontal"), u = I(() => i.value === "vertical" ? n.orientation : void 0), l = I(() => n.decorative ? { role: "none" } : {
      "aria-orientation": u.value,
      role: "separator"
    });
    return (s, d) => (g(), x(a(Z), Y({
      as: e.as,
      "as-child": e.asChild,
      "data-orientation": i.value
    }, l.value), {
      default: f(() => [F(s.$slots, "default")]),
      _: 3
    }, 16, [
      "as",
      "as-child",
      "data-orientation"
    ]));
  }
}), Tn = zn, Ln = /* @__PURE__ */ M({
  __name: "Separator",
  props: {
    orientation: {
      type: String,
      required: !1,
      default: "horizontal"
    },
    decorative: {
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
      required: !1
    }
  },
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(Tn, Q(ee(n)), {
      default: f(() => [F(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), jn = Ln;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Kn = B("ArrowUpRightIcon", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const De = B("Building2Icon", [
  ["path", { d: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z", key: "1b4qmf" }],
  ["path", { d: "M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2", key: "i71pzd" }],
  ["path", { d: "M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2", key: "10jefs" }],
  ["path", { d: "M10 6h4", key: "1itunk" }],
  ["path", { d: "M10 10h4", key: "tcdvrf" }],
  ["path", { d: "M10 14h4", key: "kelpxr" }],
  ["path", { d: "M10 18h4", key: "1ulq68" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Hn = B("CheckCircle2Icon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const yt = B("ChevronsUpDownIcon", [
  ["path", { d: "m7 15 5 5 5-5", key: "1hf1tw" }],
  ["path", { d: "m7 9 5-5 5 5", key: "sgt6xg" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vn = B("FolderKanbanIcon", [
  [
    "path",
    {
      d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z",
      key: "1fr9dc"
    }
  ],
  ["path", { d: "M8 10v4", key: "tgpxqk" }],
  ["path", { d: "M12 10v2", key: "hh53o1" }],
  ["path", { d: "M16 10v6", key: "1d6xys" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Nn = B("HardHatIcon", [
  [
    "path",
    {
      d: "M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z",
      key: "1dej2m"
    }
  ],
  ["path", { d: "M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5", key: "1p9q5i" }],
  ["path", { d: "M4 15v-3a6 6 0 0 1 6-6h0", key: "1uc279" }],
  ["path", { d: "M14 6h0a6 6 0 0 1 6 6v3", key: "1j9mnm" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nt = B("InfoIcon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Un = B("LogOutIcon", [
  ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }],
  ["polyline", { points: "16 17 21 12 16 7", key: "1gabdz" }],
  ["line", { x1: "21", x2: "9", y1: "12", y2: "12", key: "1uyos4" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Wn = B("MapPinnedIcon", [
  ["path", { d: "M18 8c0 4.5-6 9-6 9s-6-4.5-6-9a6 6 0 0 1 12 0", key: "yrbn30" }],
  ["circle", { cx: "12", cy: "8", r: "2", key: "1822b1" }],
  [
    "path",
    {
      d: "M8.835 14H5a1 1 0 0 0-.9.7l-2 6c-.1.1-.1.2-.1.3 0 .6.4 1 1 1h18c.6 0 1-.4 1-1 0-.1 0-.2-.1-.3l-2-6a1 1 0 0 0-.9-.7h-3.835",
      key: "112zkj"
    }
  ]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Gn = B("MapIcon", [
  ["polygon", { points: "3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21", key: "ok2ie8" }],
  ["line", { x1: "9", x2: "9", y1: "3", y2: "18", key: "w34qz5" }],
  ["line", { x1: "15", x2: "15", y1: "6", y2: "21", key: "volv9a" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Xn = B("MegaphoneIcon", [
  ["path", { d: "m3 11 18-5v12L3 14v-3z", key: "n962bs" }],
  ["path", { d: "M11.6 16.8a3 3 0 1 1-5.8-1.6", key: "1yl0tm" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Zn = B("MenuIcon", [
  ["line", { x1: "4", x2: "20", y1: "12", y2: "12", key: "1e0a9i" }],
  ["line", { x1: "4", x2: "20", y1: "6", y2: "6", key: "1owob3" }],
  ["line", { x1: "4", x2: "20", y1: "18", y2: "18", key: "yk5zj1" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Jn = B("MoonIcon", [
  ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Yn = B("PaletteIcon", [
  ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
  ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
  ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }],
  ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
  [
    "path",
    {
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
      key: "12rzf8"
    }
  ]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Qn = B("PuzzleIcon", [
  [
    "path",
    {
      d: "M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z",
      key: "i0oyt7"
    }
  ]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const eo = B("SunIcon", [
  ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const to = B("XCircleIcon", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m15 9-6 6", key: "1uzhvr" }],
  ["path", { d: "m9 9 6 6", key: "z0biqf" }]
]), ao = {
  __name: "Separator",
  props: {
    orientation: { type: String, default: "horizontal" },
    decorative: { type: Boolean, default: !0 },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(a(jn), {
      orientation: e.orientation,
      decorative: e.decorative,
      class: V(a(Ke)("shrink-0 bg-border", e.orientation === "horizontal" ? "h-px w-full" : "h-full w-px", n.class))
    }, null, 8, ["orientation", "decorative", "class"]));
  }
}, no = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "AlertDialogContent",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(a(nn), null, {
      default: f(() => [
        v(a(tn), { class: "fixed inset-0 z-[290] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" }),
        v(a(Ja), Y(t.$attrs, {
          class: a(Ke)("fixed left-1/2 top-1/2 z-[291] grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", n.class)
        }), {
          default: f(() => [
            F(t.$slots, "default")
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), T = ba({ messages: [], demande: null }), oo = { error: 8e3, warning: 6e3 }, so = 4;
let io = 0;
function es(e, n = "info") {
  const t = ++io;
  T.messages.push({ id: t, texte: String(e ?? ""), type: n }), T.messages.length > so && T.messages.shift(), setTimeout(() => _t(t), oo[n] || 5e3);
}
function _t(e) {
  const n = T.messages.findIndex((t) => t.id === e);
  n >= 0 && T.messages.splice(n, 1);
}
function ts({ title: e, message: n = "", confirmLabel: t = "Confirmer", danger: o = !1 }) {
  var i;
  return (i = T.demande) == null || i.repondre(!1), new Promise((u) => {
    let l = !1;
    T.demande = {
      titre: e,
      texte: n,
      bouton: t,
      danger: o,
      repondre(s) {
        l || (l = !0, T.demande = null, u(s));
      }
    };
  });
}
const ro = { class: "grid gap-2" }, lo = { class: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end" }, uo = {
  __name: "Confirmation",
  setup(e) {
    const n = E(null);
    ze(() => T.demande, (o) => {
      o && (n.value = o);
    });
    const t = (o) => {
      var i;
      o || (i = T.demande) == null || i.repondre(!1);
    };
    return (o, i) => (g(), x(a(sn), {
      open: !!a(T).demande,
      "onUpdate:open": t
    }, {
      default: f(() => [
        v(a(no), { id: "adm-confirmation" }, {
          default: f(() => {
            var u, l;
            return [
              b("div", ro, [
                v(a(ln), { class: "text-lg font-semibold" }, {
                  default: f(() => {
                    var s;
                    return [
                      X(D((s = n.value) == null ? void 0 : s.titre), 1)
                    ];
                  }),
                  _: 1
                }),
                v(a(Qa), {
                  class: V((u = n.value) != null && u.texte ? "text-pretty text-sm text-muted-foreground" : "sr-only")
                }, {
                  default: f(() => {
                    var s, d;
                    return [
                      X(D(((s = n.value) == null ? void 0 : s.texte) || ((d = n.value) == null ? void 0 : d.titre)), 1)
                    ];
                  }),
                  _: 1
                }, 8, ["class"])
              ]),
              b("div", lo, [
                v(a(Pe), {
                  variant: "outline",
                  "data-reponse": "non",
                  onClick: i[0] || (i[0] = (s) => {
                    var d;
                    return (d = a(T).demande) == null ? void 0 : d.repondre(!1);
                  })
                }, {
                  default: f(() => [...i[2] || (i[2] = [
                    X("Annuler", -1)
                  ])]),
                  _: 1
                }),
                v(a(Pe), {
                  variant: (l = n.value) != null && l.danger ? "destructive" : "default",
                  "data-reponse": "oui",
                  onClick: i[1] || (i[1] = (s) => {
                    var d;
                    return (d = a(T).demande) == null ? void 0 : d.repondre(!0);
                  })
                }, {
                  default: f(() => {
                    var s;
                    return [
                      X(D((s = n.value) == null ? void 0 : s.bouton), 1)
                    ];
                  }),
                  _: 1
                }, 8, ["variant"])
              ])
            ];
          }),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["open"]));
  }
}, co = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "PopoverContent",
  props: {
    align: { type: String, default: "center" },
    side: { type: String, default: "bottom" },
    sideOffset: { type: Number, default: 4 },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const n = e;
    return (t, o) => (g(), x(a(Pn), null, {
      default: f(() => [
        v(a(Mn), Y(t.$attrs, {
          align: e.align,
          side: e.side,
          "side-offset": e.sideOffset,
          class: a(Ke)("z-[280] w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", n.class)
        }), {
          default: f(() => [
            F(t.$slots, "default")
          ]),
          _: 3
        }, 16, ["align", "side", "side-offset", "class"])
      ]),
      _: 3
    }));
  }
}), me = xa(
  "flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      taille: { default: "h-8", lg: "h-12" }
    },
    defaultVariants: { taille: "default" }
  }
), fo = ["src"], po = { class: "grid min-w-0 flex-1 text-left leading-tight" }, vo = { class: "truncate font-semibold" }, mo = {
  key: 0,
  class: "flex items-center gap-2 border-b px-3"
}, go = { class: "truncate" }, ho = {
  key: 0,
  class: "px-2 py-6 text-center text-sm text-muted-foreground"
}, yo = ["src"], _o = { class: "grid min-w-0 flex-1 text-left leading-tight" }, bo = { class: "truncate font-semibold" }, xo = {
  __name: "ChoixEspace",
  props: {
    nom: { type: String, default: "" },
    logo: { type: String, default: "" }
  },
  emits: ["change"],
  setup(e, { emit: n }) {
    const t = e, o = n, { store: i, api: u } = qe("contexte"), l = E([]), s = E(!1), d = E(""), S = E(i.city), k = I(() => {
      var C;
      return t.nom || ((C = l.value.find((_) => _.value === S.value)) == null ? void 0 : C.label) || S.value || "Aucun espace";
    }), q = I(() => l.value.length > 1), y = I(() => {
      const C = Qe(d.value.trim());
      return C ? l.value.filter((_) => Qe(`${_.label} ${_.value}`).includes(C)) : l.value;
    });
    async function m() {
      let C = [];
      try {
        C = await u.getAvailableCities();
      } catch (_) {
        console.warn("[administration] espaces", _);
      }
      C.length || (C = i.villes.filter((_) => _ !== "global").map((_) => ({ value: _, label: _ }))), l.value = C;
    }
    function j(C) {
      s.value = !1, d.value = "", !(!C || C === i.city) && o("change", C);
    }
    let N = null;
    return ge(() => {
      m(), N = i.subscribe(() => {
        S.value = i.city;
      });
    }), je(() => N == null ? void 0 : N()), (C, _) => q.value ? (g(), x(a(On), {
      key: 0,
      open: s.value,
      "onUpdate:open": _[1] || (_[1] = (z) => s.value = z)
    }, {
      default: f(() => [
        v(a(Rn), {
          class: V(a(me)({ taille: "lg" })),
          "aria-label": "Changer d'espace"
        }, {
          default: f(() => [
            b("div", {
              class: V(["flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg", e.logo ? "border bg-white p-0.5" : "bg-sidebar-primary text-sidebar-primary-foreground"])
            }, [
              e.logo ? (g(), R("img", {
                key: 0,
                src: e.logo,
                alt: "",
                class: "size-full object-contain"
              }, null, 8, fo)) : (g(), x(a(De), {
                key: 1,
                class: "size-4"
              }))
            ], 2),
            b("div", po, [
              b("span", vo, D(k.value), 1),
              _[2] || (_[2] = b("span", { class: "truncate text-xs text-sidebar-foreground/70" }, "Changer d'espace", -1))
            ]),
            v(a(yt), { class: "ml-auto" })
          ]),
          _: 1
        }, 8, ["class"]),
        v(a(co), {
          align: "start",
          "side-offset": 6,
          class: "w-[--reka-popover-trigger-width] min-w-60 p-0"
        }, {
          default: f(() => [
            v(a(mn), {
              "model-value": S.value,
              "highlight-on-hover": "",
              "onUpdate:modelValue": j
            }, {
              default: f(() => [
                l.value.length > 6 ? (g(), R("div", mo, [
                  v(a(gt), { class: "size-4 shrink-0 opacity-50" }),
                  v(a(_n), {
                    modelValue: d.value,
                    "onUpdate:modelValue": _[0] || (_[0] = (z) => d.value = z),
                    "auto-focus": "",
                    placeholder: "Chercher un espace",
                    "aria-label": "Chercher un espace",
                    class: "flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                  }, null, 8, ["modelValue"])
                ])) : Be("", !0),
                _[3] || (_[3] = b("p", { class: "px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground" }, "Espaces", -1)),
                v(a(hn), { class: "max-h-72 overflow-y-auto p-1" }, {
                  default: f(() => [
                    (g(!0), R(ve, null, we(y.value, (z) => (g(), x(a(wn), {
                      key: z.value,
                      value: z.value,
                      class: "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                    }, {
                      default: f(() => [
                        b("span", go, D(z.label), 1),
                        v(a(qn), { class: "ml-auto" }, {
                          default: f(() => [
                            v(a(ka), { class: "size-4" })
                          ]),
                          _: 1
                        })
                      ]),
                      _: 2
                    }, 1032, ["value"]))), 128)),
                    y.value.length ? Be("", !0) : (g(), R("p", ho, "Aucun espace ne porte ce nom."))
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }, 8, ["model-value"])
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["open"])) : (g(), R("div", {
      key: 1,
      class: V([a(me)({ taille: "lg" }), "hover:bg-transparent"])
    }, [
      b("div", {
        class: V(["flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg", e.logo ? "border bg-white p-0.5" : "bg-sidebar-primary text-sidebar-primary-foreground"])
      }, [
        e.logo ? (g(), R("img", {
          key: 0,
          src: e.logo,
          alt: "",
          class: "size-full object-contain"
        }, null, 8, yo)) : (g(), x(a(De), {
          key: 1,
          class: "size-4"
        }))
      ], 2),
      b("div", _o, [
        b("span", bo, D(k.value), 1),
        _[4] || (_[4] = b("span", { class: "truncate text-xs text-sidebar-foreground/70" }, "Espace", -1))
      ])
    ], 2));
  }
}, bt = [
  {
    titre: "Modules",
    pages: [
      { section: "contributions", libelle: "Contributions", icone: Vn, teinte: "text-module-carte" },
      { section: "participer", libelle: "Signalement", icone: Xn, teinte: "text-module-participer" },
      { section: "travaux", libelle: "Travaux", icone: Nn, teinte: "text-module-travaux", role: "admin" },
      { section: "diagnostic", libelle: "Diagnostic terrain", icone: Wn, teinte: "text-module-diagnostic", role: "admin" }
    ]
  },
  {
    titre: "Espace",
    pages: [
      { section: "utilisateurs", libelle: "Utilisateurs", icone: Da, role: "admin" },
      { section: "structure", libelle: "Structure", icone: Yn, role: "admin" }
    ]
  },
  {
    titre: "Toutes les villes",
    pages: [
      { section: "villes", libelle: "Villes", icone: De, role: "global" },
      { section: "modules", libelle: "Modules", icone: Qn, role: "global" },
      { section: "referencement", libelle: "Référencement", icone: gt, role: "global" }
    ]
  }
];
function ko(e) {
  const n = (t) => !t.role || (t.role === "admin" ? e.isAdmin : e.isGlobalAdmin);
  return bt.map((t) => ({ ...t, pages: t.pages.filter(n) })).filter((t) => t.pages.length);
}
function Co(e) {
  if (e === "categories") return "Contributions";
  for (const n of bt) {
    const t = n.pages.find((o) => o.section === e);
    if (t) return t.libelle;
  }
  return "Administration";
}
function wo(e) {
  return e.isGlobalAdmin ? "Super administrateur" : e.isAdmin ? "Administrateur" : "Contributeur";
}
const So = { class: "grid min-w-0 flex-1 text-left leading-tight" }, qo = { class: "truncate font-medium" }, Eo = { class: "truncate text-xs text-sidebar-foreground/70" }, Ao = { class: "block truncate text-sm font-medium" }, Oo = { class: "block text-xs text-muted-foreground" }, Io = {
  __name: "MenuCompte",
  setup(e) {
    const { store: n, compte: t } = qe("contexte"), o = $a(), i = I(() => {
      var l;
      return ((l = n.user) == null ? void 0 : l.email) || "";
    }), u = I(() => wo(n));
    return (l, s) => (g(), x(a(qa), null, {
      default: f(() => [
        v(a(Ca), {
          class: V(a(me)({ taille: "lg" })),
          "aria-label": "Mon compte"
        }, {
          default: f(() => [
            v(a(Ra), { class: "size-8 rounded-lg" }, {
              default: f(() => [
                v(a(za), { class: "rounded-lg" }, {
                  default: f(() => [
                    X(D(a(wa)(i.value)), 1)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            b("div", So, [
              b("span", qo, D(i.value), 1),
              b("span", Eo, D(u.value), 1)
            ]),
            v(a(yt), { class: "ml-auto" })
          ]),
          _: 1
        }, 8, ["class"]),
        v(a(Sa), {
          side: "top",
          align: "start",
          "side-offset": 6,
          class: "w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
        }, {
          default: f(() => [
            v(a(Ta), { class: "font-normal" }, {
              default: f(() => [
                b("span", Ao, D(i.value), 1),
                b("span", Oo, D(u.value), 1)
              ]),
              _: 1
            }),
            v(a(tt)),
            v(a(et), {
              onSelect: s[0] || (s[0] = (d) => a(t).basculerTheme())
            }, {
              default: f(() => [
                a(o) === "dark" ? (g(), x(a(eo), { key: 0 })) : (g(), x(a(Jn), { key: 1 })),
                X(" " + D(a(o) === "dark" ? "Passer en mode clair" : "Passer en mode sombre"), 1)
              ]),
              _: 1
            }),
            v(a(tt)),
            v(a(et), {
              onSelect: s[1] || (s[1] = (d) => a(t).deconnecter())
            }, {
              default: f(() => [
                v(a(Un)),
                s[2] || (s[2] = X(" Se déconnecter ", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })
      ]),
      _: 1
    }));
  }
}, Fo = { class: "flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground" }, $o = { class: "flex flex-col gap-2 p-2" }, Mo = {
  class: "min-h-0 flex-1 overflow-y-auto",
  "aria-label": "Pages de l'administration"
}, Bo = { class: "flex h-8 shrink-0 items-center px-2 text-xs font-medium text-sidebar-foreground/70" }, Po = { class: "flex w-full min-w-0 flex-col gap-1" }, Do = ["href", "data-active", "aria-current", "data-section", "onClick"], Ro = { class: "flex flex-col gap-1 border-t border-sidebar-border p-2" }, zo = ["href"], To = "/img/logos/icon-192.png", ot = {
  __name: "MenuLateral",
  props: {
    section: { type: String, default: "" },
    marque: { type: Object, default: () => ({}) },
    // Change à chaque changement de compte ou d'espace, pour relire les droits
    version: { type: Number, default: 0 }
  },
  emits: ["naviguer", "espace"],
  setup(e, { emit: n }) {
    const t = e, o = n, { store: i, router: u } = qe("contexte"), l = I(() => (t.version, ko(i))), s = (k) => t.section === k || k === "contributions" && t.section === "categories", d = I(() => i.city ? `/ville/${encodeURIComponent(i.city)}/carte` : "/");
    function S(k, q) {
      Ma(k, `/admin/${q}/`, u), o("naviguer");
    }
    return (k, q) => (g(), R("div", Fo, [
      b("div", $o, [
        b("a", {
          href: "/",
          class: "flex items-center gap-2 rounded-md px-2 py-1.5 outline-none ring-sidebar-ring focus-visible:ring-2",
          "aria-label": "Open Projets, retour au site"
        }, [
          b("img", {
            src: To,
            alt: "",
            class: "size-7 shrink-0"
          }),
          q[1] || (q[1] = b("span", { class: "grid leading-tight" }, [
            b("span", { class: "text-sm font-semibold tracking-tight" }, "Open Projets"),
            b("span", { class: "text-xs text-sidebar-foreground/70" }, "Administration")
          ], -1))
        ]),
        v(xo, {
          nom: e.marque.nom,
          logo: e.marque.logo,
          onChange: q[0] || (q[0] = (y) => o("espace", y))
        }, null, 8, ["nom", "logo"])
      ]),
      b("nav", Mo, [
        (g(!0), R(ve, null, we(l.value, (y) => (g(), R("div", {
          key: y.titre,
          class: "flex w-full min-w-0 flex-col p-2"
        }, [
          b("p", Bo, D(y.titre), 1),
          b("ul", Po, [
            (g(!0), R(ve, null, we(y.pages, (m) => (g(), R("li", {
              key: m.section
            }, [
              b("a", {
                href: `/admin/${m.section}/`,
                class: V(a(me)()),
                "data-active": s(m.section),
                "aria-current": s(m.section) ? "page" : void 0,
                "data-section": m.section,
                onClick: (j) => S(j, m.section)
              }, [
                (g(), x(Se(m.icone), {
                  class: V(m.teinte)
                }, null, 8, ["class"])),
                b("span", null, D(m.libelle), 1)
              ], 10, Do)
            ]))), 128))
          ])
        ]))), 128))
      ]),
      b("div", Ro, [
        b("a", {
          href: d.value,
          target: "_blank",
          rel: "noopener",
          class: V(a(me)())
        }, [
          v(a(Gn)),
          q[2] || (q[2] = b("span", { class: "flex-1" }, "Voir la carte publique", -1)),
          v(a(Kn), { class: "text-sidebar-foreground/60" })
        ], 10, zo),
        v(Io)
      ])
    ]));
  }
}, Lo = {
  "aria-label": "Messages",
  class: "pointer-events-none fixed inset-x-0 top-0 z-[300] flex flex-col items-center gap-2 p-4 min-[769px]:pl-[calc(16rem+1rem)]"
}, jo = ["data-message", "role"], Ko = { class: "flex-1 text-pretty" }, Ho = ["onClick"], Vo = {
  __name: "Messages",
  setup(e) {
    const n = { success: Hn, error: to, warning: Ba, info: nt }, t = { success: "text-success", error: "text-destructive", warning: "text-warning", info: "text-muted-foreground" };
    return (o, i) => (g(), R("section", Lo, [
      v(Aa, {
        "enter-active-class": "transition duration-200 ease-out",
        "enter-from-class": "-translate-y-2 opacity-0",
        "leave-active-class": "transition duration-150 ease-in",
        "leave-to-class": "opacity-0"
      }, {
        default: f(() => [
          (g(!0), R(ve, null, we(a(T).messages, (u) => (g(), R("div", {
            key: u.id,
            "data-message": u.id,
            role: u.type === "error" ? "alert" : "status",
            class: V(["adm-toast", `adm-toast--${u.type}`, "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border bg-background p-4 text-sm shadow-lg"])
          }, [
            (g(), x(Se(n[u.type] || a(nt)), {
              class: V(["mt-0.5 size-4 shrink-0", t[u.type]]),
              "aria-hidden": "true"
            }, null, 8, ["class"])),
            b("p", Ko, D(u.texte), 1),
            b("button", {
              type: "button",
              class: "-m-1 rounded-sm p-1 text-muted-foreground opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "aria-label": "Fermer le message",
              onClick: (l) => a(_t)(u.id)
            }, [
              v(a(Ea), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ], 8, Ho)
          ], 10, jo))), 128))
        ]),
        _: 1
      })
    ]));
  }
}, No = { class: "fixed inset-y-0 left-0 z-[100] hidden w-64 border-r border-sidebar-border min-[769px]:block" }, Uo = { class: "fixed inset-x-0 top-0 z-[100] flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur min-[769px]:hidden" }, Wo = { class: "truncate text-sm font-medium" }, Go = {
  __name: "CadreAdministration",
  setup(e) {
    const { store: n, api: t, router: o } = qe("contexte"), i = E(o.currentSection || "contributions"), u = E(0), l = E({ nom: "", logo: "" }), s = E(!1);
    async function d() {
      try {
        const y = await t.getBranding(), m = document.documentElement.getAttribute("data-theme") === "dark";
        l.value = { nom: (y == null ? void 0 : y.brand_name) || "", logo: m && (y == null ? void 0 : y.dark_logo_url) || (y == null ? void 0 : y.logo_url) || "" };
      } catch (y) {
        console.warn("[administration] marque de l'espace", y), l.value = { nom: "", logo: "" };
      }
    }
    function S(y) {
      var m;
      s.value = !1, (m = document.getElementById("adm-content")) == null || m.classList.add("adm-content--refreshing"), n.setCity(y);
    }
    const k = (y) => {
      var m;
      i.value = ((m = y.detail) == null ? void 0 : m.section) || i.value;
    };
    let q = null;
    return ge(() => {
      d(), document.addEventListener("adm:navigation", k), document.addEventListener("adm:themechange", d), q = n.subscribe(() => {
        u.value++, d();
      });
    }), je(() => {
      document.removeEventListener("adm:navigation", k), document.removeEventListener("adm:themechange", d), q == null || q();
    }), (y, m) => (g(), R(ve, null, [
      b("aside", No, [
        v(ot, {
          section: i.value,
          marque: l.value,
          version: u.value,
          onEspace: S
        }, null, 8, ["section", "marque", "version"])
      ]),
      b("header", Uo, [
        v(a(ut), {
          open: s.value,
          "onUpdate:open": m[1] || (m[1] = (j) => s.value = j)
        }, {
          default: f(() => [
            v(a(Ga), { "as-child": "" }, {
              default: f(() => [
                v(a(Pe), {
                  variant: "ghost",
                  size: "icon",
                  "aria-label": "Ouvrir le menu"
                }, {
                  default: f(() => [
                    v(a(Zn), { class: "size-5" })
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            v(a(Pa), {
              side: "left",
              class: "w-72 gap-0 border-sidebar-border bg-sidebar p-0 sm:max-w-72",
              fermeture: !1
            }, {
              default: f(() => [
                v(a(Oa), { class: "sr-only" }, {
                  default: f(() => [...m[2] || (m[2] = [
                    X("Menu de l'administration", -1)
                  ])]),
                  _: 1
                }),
                v(a(Ia), { class: "sr-only" }, {
                  default: f(() => [...m[3] || (m[3] = [
                    X("Les pages de l'administration, l'espace et le compte.", -1)
                  ])]),
                  _: 1
                }),
                v(ot, {
                  section: i.value,
                  marque: l.value,
                  version: u.value,
                  onNaviguer: m[0] || (m[0] = (j) => s.value = !1),
                  onEspace: S
                }, null, 8, ["section", "marque", "version"])
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["open"]),
        v(a(ao), {
          orientation: "vertical",
          class: "!h-4"
        }),
        b("span", Wo, D(a(Co)(i.value)), 1)
      ]),
      v(Vo),
      v(uo)
    ], 64));
  }
};
function as(e, n) {
  return Fa(Go, e, n);
}
export {
  ts as c,
  ht as i,
  as as m,
  es as t
};
