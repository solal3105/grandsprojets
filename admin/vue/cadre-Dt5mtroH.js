var po = Object.defineProperty;
var fo = (e, t, o) => t in e ? po(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o;
var Y = (e, t, o) => fo(e, typeof t != "symbol" ? t + "" : t, o);
import { ar as xt, ap as Oe, e as L, k as S, j as s, aJ as Nt, Z as Bt, aK as mo, w as rt, d as J, aL as go, b as Ve, o as p, f as _, g as c, r as C, m as T, i as vt, K as vo, Y as Qe, C as ce, E as $e, S as ho, J as yo, a9 as Kt, a as We, G as bo, T as Co, aM as ko, aN as _o, aO as wo, aP as Ut, aQ as xo, a0 as Gt, aR as Ot, aS as So, ak as qo, a2 as $t, aT as Bo, aU as st, al as Zt, ah as Oo, Q as le, B as ke, aV as Xt, aj as $o, z as wt, aW as Ao, v as Lo, t as m, aq as it, aX as Eo, aG as ze, aY as At, aa as Ge, $ as Mo, ao as Io, aZ as jo, a_ as Do, U as Ct, a$ as Po, ag as To, a4 as Fo, a5 as Ho, b0 as Ro, a6 as He, b1 as zo, a7 as Vo, a8 as Yt, b2 as Wo, ab as No, ad as Ko, V as E, ae as z, I as H, b3 as Lt, X as nt, as as oe, O as I, H as ye, ai as ue, aw as U, b4 as Uo, b5 as Go, b6 as Zo, M as Ee, _ as St, af as Xo, b7 as at, b8 as Yo, y as Me, ax as Ye, N as Qo, b9 as Qt, av as Ie, l as Jt, ba as Jo, bb as es, bc as ts, bd as os, aE as eo, au as kt, be as Mt, aF as ss, aB as as, az as It, aC as ns, aD as jt, aI as is } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { c as rs, d as ls, e as us, T as ds, U as cs, b as Dt, _ as Pt, f as ps } from "./DropdownMenuLabel-Curf8wbE.js";
import { _ as fs, a as ms, b as gs, c as vs, L as hs, A as to, F as ys, u as oo, d as Tt, e as bs, s as Cs, f as ks } from "./DropdownMenuSeparator-DaFU8pBE.js";
function _s(e, t, o) {
  const a = e.findIndex((n) => xt(n, t)), r = e.findIndex((n) => xt(n, o));
  if (a === -1 || r === -1) return [];
  const [l, i] = [a, r].sort((n, d) => n - d);
  return e.slice(l, i + 1);
}
const ws = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, xs = /android/i;
function Ss() {
  return typeof navigator < "u" && xs.test(navigator.userAgent);
}
function qs(e) {
  const t = S(!1), o = S(!0), a = S(!1), r = L(() => t.value && o.value);
  function l() {
    t.value = !0, o.value = !0, a.value = !1;
  }
  function i(d) {
    d.data && (ws.test(d.data) ? (o.value = !0, a.value = !0) : Ss() && !a.value && (o.value = !1));
  }
  function n(d) {
    Oe(() => {
      t.value = !1, e == null || e(d);
    });
  }
  return {
    isComposing: t,
    shouldDeferInput: r,
    handleCompositionStart: l,
    handleCompositionUpdate: i,
    handleCompositionEnd: n
  };
}
function Bs(e) {
  const t = L(() => s(e)), o = L(() => new Intl.Collator("en", {
    usage: "search",
    ...t.value
  }));
  return {
    startsWith: (i, n) => n.length === 0 ? !0 : (i = i.normalize("NFC"), n = n.normalize("NFC"), o.value.compare(i.slice(0, n.length), n) === 0),
    endsWith: (i, n) => n.length === 0 ? !0 : (i = i.normalize("NFC"), n = n.normalize("NFC"), o.value.compare(i.slice(-n.length), n) === 0),
    contains: (i, n) => {
      if (n.length === 0) return !0;
      if (i = i.normalize("NFC"), n = n.normalize("NFC"), n.length > i.length) return !1;
      const d = o.value.compare;
      if (i.includes(n)) return !0;
      const g = n.length;
      for (let y = 0; y + g <= i.length; y++) if (d(n, i.slice(y, y + g)) === 0) return !0;
      return !1;
    }
  };
}
function Os() {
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
function $s(e) {
  const t = Object.keys(e), o = mo(), a = Nt(0);
  let r = !1;
  function l() {
    if (r = !0, !Bt || o && !o.active) return;
    const i = () => rt(t.map((n) => e[n]), () => {
      a.value++;
    }, {
      flush: "sync",
      once: !0
    });
    o ? o.run(i) : i();
  }
  return () => {
    const i = {};
    if (r) {
      for (const n of t) i[n] = e[n]();
      return i;
    }
    a.value;
    for (const n of t) {
      let d = !1, g;
      Object.defineProperty(i, n, {
        enumerable: !0,
        configurable: !0,
        get() {
          return d || (d = !0, g = e[n](), r || l()), g;
        }
      });
    }
    return i;
  };
}
const [Zi, As] = /* @__PURE__ */ Qe("AlertDialogContent");
var Ls = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const o = e, r = go(t);
    Ve();
    const l = S();
    return As({ onCancelElementChange: (i) => {
      var n;
      !i && ((n = l.value) != null && n.isConnected) || (l.value = i);
    } }), (i, n) => (p(), _(s(vo), T({
      ...o,
      ...s(r)
    }, {
      role: "alertdialog",
      onPointerDownOutside: n[0] || (n[0] = vt(() => {
      }, ["prevent"])),
      onInteractOutside: n[1] || (n[1] = vt(() => {
      }, ["prevent"])),
      onOpenAutoFocus: n[2] || (n[2] = () => {
        Oe(() => {
          var d;
          (d = l.value) == null || d.focus({ preventScroll: !0 });
        });
      })
    }), {
      default: c(() => [C(i.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Es = Ls, Ms = /* @__PURE__ */ J({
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
    const t = e;
    return Ve(), (o, a) => (p(), _(s(ho), ce($e(t)), {
      default: c(() => [C(o.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Is = Ms, js = /* @__PURE__ */ J({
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
    const t = e;
    return Ve(), (o, a) => (p(), _(s(yo), ce($e(t)), {
      default: c(() => [C(o.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ds = js, Ps = /* @__PURE__ */ J({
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
    const t = e;
    return (o, a) => (p(), _(s(Kt), ce($e(t)), {
      default: c(() => [C(o.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ts = Ps, Fs = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const r = We(e, t);
    return Ve(), (l, i) => (p(), _(s(bo), T(s(r), { modal: !0 }), {
      default: c((n) => [C(l.$slots, "default", ce($e(n)))]),
      _: 3
    }, 16));
  }
}), Hs = Fs, Rs = /* @__PURE__ */ J({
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
    const t = e;
    return Ve(), (o, a) => (p(), _(s(Co), ce($e(t)), {
      default: c(() => [C(o.$slots, "default")]),
      _: 3
    }, 16));
  }
}), zs = Rs;
function mt(e, t, o) {
  return e === void 0 ? !1 : Array.isArray(e) ? e.some((a) => Xe(a, t, o)) : Xe(e, t, o);
}
function Xe(e, t, o) {
  return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof o == "function" ? o(e, t) : typeof o == "string" ? (e == null ? void 0 : e[o]) === (t == null ? void 0 : t[o]) : xt(e, t);
}
const Vs = /* @__PURE__ */ new Set([
  "[object Object]",
  "[object Array]",
  "[object Map]",
  "[object Set]"
]);
function gt(e, t, o) {
  if (e === null || typeof e != "object" || t.has(e)) return !0;
  const a = Object.prototype.toString.call(e);
  if (!Vs.has(a) || o && !Ut(e)) return !1;
  if (t.add(e), a === "[object Map]") {
    for (const [l, i] of e) if (!gt(l, t, o) || !gt(i, t, o)) return !1;
    return !0;
  }
  const r = a === "[object Object]" ? Object.values(e) : e;
  for (const l of r) if (!gt(l, t, o)) return !1;
  return !0;
}
function Ft(e, t, o) {
  if (e === void 0) return null;
  if (typeof t != "function") {
    if (typeof t == "string") {
      if (typeof e == "string") return o ? `s:${e}` : void 0;
      if (o && e !== null && typeof e == "object" && !Ut(e)) return;
      const a = e == null ? void 0 : e[t];
      switch (typeof a) {
        case "undefined":
          return "k:u";
        case "string":
          return `k:s:${a}`;
        case "boolean":
          return `k:b:${a}`;
        case "bigint":
          return `k:i:${a}`;
        case "number":
          return Number.isNaN(a) ? void 0 : `k:d:${a}`;
        default:
          return a === null ? "k:n" : void 0;
      }
    }
    if (typeof e == "string") return `s:${e}`;
    try {
      return gt(e, /* @__PURE__ */ new Set(), o) ? `h:${xo(e)}` : void 0;
    } catch {
      return;
    }
  }
}
var Ws = class {
  constructor(e, t) {
    Y(this, "selector");
    /** `false` while the model holds a value without an exact key. */
    Y(this, "keyed");
    if (this.model = e, this.by = t, typeof t == "function" || !Bt) return;
    const o = this.selector = new ko(!0);
    _o(o, () => this.modelKeys(), (r) => {
      this.keyed.value = r !== null;
    });
    const a = o.pending;
    o.pending = () => {
      a(), this.keyed = Nt(o.current !== null);
    };
  }
  /** The model's keys, or `null` when one of its values has no exact key. */
  modelKeys() {
    const e = this.model(), t = /* @__PURE__ */ new Set();
    for (const o of Array.isArray(e) ? e : [e]) {
      const a = Ft(o, this.by, !0);
      if (a === void 0) return null;
      a !== null && t.add(a);
    }
    return t;
  }
  /** A reader's hold for `isSelected`; `release()` it when the reader unmounts. */
  createHold() {
    return this.selector && new wo(this.selector);
  }
  /** Tracked: whether `value` is (part of) the selection, matched with `by`. */
  isSelected(e, t) {
    const o = this.selector;
    if (!o) return mt(this.model(), e, this.by);
    if (o.init(), !this.keyed.value)
      return t == null || t.release(), mt(this.model(), e, this.by);
    if ((t == null ? void 0 : t.key) == null && !o.active) return !1;
    const a = Ft(e, this.by, !1);
    return a === null ? (t == null || t.release(), !1) : a === void 0 ? (t == null || t.release(), mt(this.model(), e, this.by)) : t ? t.read(a) : o.is(a);
  }
};
const [Et, Ns] = /* @__PURE__ */ Qe("ListboxRoot"), [Ks, Us] = /* @__PURE__ */ Qe("ListboxHighlightScroll");
var Gs = /* @__PURE__ */ J({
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
  setup(e, { expose: t, emit: o }) {
    const a = e, r = o, { multiple: l, max: i, highlightOnHover: n, loop: d, orientation: g, disabled: y, selectionBehavior: B, dir: q } = Gt(a), { getItems: h, getItem: O } = Ot({ isProvider: !0 }), { handleTypeaheadSearch: w } = So(), { primitiveElement: M, currentElement: V } = Xt(), G = Os(), F = qo(q), pe = Ks(null);
    Us({
      suppressHighlightScroll: S(!1),
      onHighlightScrollRequest: () => {
      }
    });
    const Je = $o(V), Ae = S(), _e = S(!1), fe = S(!0), X = $t(a, "modelValue", r, {
      defaultValue: a.defaultValue ?? (l.value ? [] : void 0),
      passive: a.modelValue === void 0,
      deep: !0
    }), f = new Ws(() => X.value, a.by), $ = $s({ modelValue: () => X.value });
    function x(v) {
      return !l.value || !i.value || v.length <= i.value ? !1 : (r("invalid", v[i.value]), !0);
    }
    function R(v) {
      if (a.multiple) {
        const b = Array.isArray(X.value) ? [...X.value] : [], k = b.findIndex((A) => Xe(A, v, a.by));
        if (a.selectionBehavior === "toggle" && k === -1 && x([...b, v])) return !1;
        _e.value = !0, a.selectionBehavior === "toggle" ? (k === -1 ? b.push(v) : b.splice(k, 1), X.value = b) : (X.value = [v], Ae.value = v);
      } else
        _e.value = !0, a.selectionBehavior === "toggle" && Xe(X.value, v, a.by) ? X.value = void 0 : X.value = v;
      return setTimeout(() => {
        _e.value = !1;
      }, 1), !0;
    }
    const j = S(null), Le = Bo(() => j.value), ee = S(null), ie = S(!1), je = S(!1);
    let me = 0, de;
    const ge = wt(), we = wt(), Ne = wt();
    function De() {
      return h().map((v) => v.ref);
    }
    function te(v, b = !0, k) {
      if (!v) return;
      j.value = v;
      const A = (pe == null ? void 0 : pe.suppressHighlightScroll.value) ?? !1;
      (k ?? fe.value) && (A ? j.value.focus({ preventScroll: !0 }) : j.value.focus()), A ? pe == null || pe.onHighlightScrollRequest(b ? () => {
        const K = j.value;
        K != null && K.isConnected && K.scrollIntoView({ block: "nearest" });
      } : void 0) : b && j.value.scrollIntoView({ block: "nearest" });
      const D = O(v);
      r("highlight", D);
    }
    function Ke() {
      me++, de = void 0;
    }
    function u(v) {
      var Te;
      if (me !== v) return;
      const b = de;
      if (!b || b.token !== v) return;
      de = void 0;
      const k = V.value, A = st(), D = !A || A === document.body || A === document.documentElement, K = !!b.activeElement && b.selectedElement.contains(b.activeElement);
      if (ie.value || y.value || !fe.value || !(k != null && k.isConnected) || !D || !K || b.selectedElement.isConnected || j.value && j.value !== b.selectedElement) return;
      const ne = h(), se = b.candidates.findIndex((Ce) => Ce.ref === b.selectedElement);
      if (se === -1) return;
      (ee.value === b.selectedElement || !((Te = ee.value) != null && Te.isConnected)) && (ee.value = null);
      const he = (Ce) => {
        const Ue = ne.find((co) => Xe(co.value, Ce.value, a.by));
        return Ue != null && Ue.ref.isConnected ? Ue : void 0;
      }, Be = [...b.candidates.slice(se + 1), ...b.candidates.slice(0, se).reverse()];
      let Pe;
      for (const Ce of Be) {
        const Ue = he(Ce);
        if (Ue) {
          Pe = Ue;
          break;
        }
      }
      Pe && te(Pe.ref);
    }
    function W(v, b) {
      const k = ++me;
      de = void 0;
      const A = st(), D = !!A && v.contains(A), K = D && !ie.value && !y.value && fe.value && (v != null && v.isConnected) ? h(!0) : [], ne = D && K.some((he) => he.ref === v) ? {
        token: k,
        selectedElement: v,
        candidates: K.map((he) => ({
          ref: he.ref,
          value: he.value
        })),
        activeElement: A
      } : void 0;
      if (!b()) {
        me === k && (de = void 0, te(v));
        return;
      }
      if (me !== k) return;
      const se = st() !== A;
      se || te(v), ne && !se && me === k && (de = ne, Oe(() => u(k)));
    }
    function P(v, b = {}) {
      const k = b.focus === !1 ? !1 : void 0;
      if (ie.value) Ne.trigger({
        value: v,
        focus: k
      });
      else {
        const A = h().find((D) => Xe(D.value, v, a.by));
        A && te(A.ref, !0, k);
      }
    }
    function N(v) {
      if (j.value && j.value.isConnected) {
        if (v.ctrlKey || v.metaKey || v.altKey) return;
        v.preventDefault(), v.stopPropagation(), je.value || j.value.click();
      }
    }
    function Z(v) {
      if (fe.value) {
        if (_e.value = !0, ie.value) we.trigger(v);
        else {
          const b = v.altKey || v.ctrlKey || v.metaKey;
          if (b && v.key === "a" && l.value) {
            const k = h(), A = k.map((K) => K.value);
            v.preventDefault(), x(A) || (X.value = [...A]);
            const D = k.at(-1);
            D && te(D.ref);
          } else if (!b && v.key.length === 1) {
            const k = w(v.key, h());
            k && te(k);
          }
        }
        setTimeout(() => {
          _e.value = !1;
        }, 1);
      }
    }
    function Q() {
      je.value = !0;
    }
    function xe() {
      Oe(() => {
        je.value = !1;
      });
    }
    function be() {
      Oe(() => {
        const v = new KeyboardEvent("keydown", { key: "PageUp" });
        Ze(v);
      });
    }
    function ve(v) {
      Ke();
      const b = j.value;
      b != null && b.isConnected && (ee.value = b), j.value = null, r("leave", v);
    }
    async function Se(v) {
      const b = v.relatedTarget || v.target;
      await Oe();
      const k = V.value;
      j.value && k && !k.contains(b) && !k.contains(st()) && ve(v);
    }
    function qe(v) {
      var k, A;
      Ke();
      const b = new CustomEvent("listbox.entryFocus", {
        bubbles: !1,
        cancelable: !0
      });
      if ((k = v.currentTarget) == null || k.dispatchEvent(b), r("entryFocus", b), !b.defaultPrevented)
        if (ee.value) te(ee.value);
        else {
          const D = (A = De()) == null ? void 0 : A[0];
          te(D);
        }
    }
    function ae(v) {
      const b = h(!0).map((K) => K.ref), k = v === "next" ? b.at(-1) : b[0];
      if (!k) return !1;
      const A = Number(k.getAttribute("aria-posinset")), D = Number(k.getAttribute("aria-setsize"));
      return v === "next" ? A === D : A === 1;
    }
    function Ze(v) {
      const b = Ao(v, g.value, F.value);
      if (!b) return;
      let k = De();
      if (j.value) {
        if (b === "last") k.reverse();
        else if (b === "prev" || b === "next") {
          b === "prev" && k.reverse();
          const A = k.indexOf(j.value), D = d.value && A === k.length - 1;
          if (D && ie.value) {
            if (ae(b)) {
              const K = b === "next" ? G.HOME : G.END;
              return we.trigger(new KeyboardEvent("keydown", {
                key: K,
                shiftKey: v.shiftKey
              }));
            }
            k = [];
          } else k = D ? k.slice(0, 1) : k.slice(A + 1);
        }
        dt(v, k[0]);
      }
      if (k.length) {
        const A = !j.value && b === "prev" ? k.length - 1 : 0;
        te(k[A]);
      }
      if (ie.value) return we.trigger(v);
    }
    function dt(v, b) {
      var A, D, K;
      if (!(ie.value || a.selectionBehavior !== "replace" || !l.value || !Array.isArray(X.value) || (v.altKey || v.ctrlKey || v.metaKey) && !v.shiftKey) && v.shiftKey) {
        const ne = h().filter((Be) => Be.ref.dataset.disabled !== "");
        let se = (A = ne.find((Be) => Be.ref === b)) == null ? void 0 : A.value;
        if (v.key === G.END ? se = (D = ne.at(-1)) == null ? void 0 : D.value : v.key === G.HOME && (se = (K = ne[0]) == null ? void 0 : K.value), !se || !Ae.value) return;
        const he = _s(ne.map((Be) => Be.value), Ae.value, se);
        x(he) || (X.value = he);
      }
    }
    function ct(v, b = !0) {
      return et(v, b, !1);
    }
    async function et(v, b, k, A) {
      if (Bt && (await Oe(), !(A != null && A())))
        if (ie.value) ge.trigger({
          event: v,
          scroll: b,
          keepFocus: k,
          isStale: A
        });
        else {
          const D = De(), K = D.find((se) => se.dataset.state === "checked"), ne = b ? void 0 : !1;
          K ? te(K, b, ne) : D.length && te(D[0], b, ne);
        }
    }
    let tt = !1, ot = 0;
    rt(X, () => {
      var v;
      if (!_e.value) {
        const b = tt;
        tt = !0;
        const k = b && !!a.keepFocusOnValueChange && !((v = V.value) != null && v.contains(st())), A = a.keepFocusOnValueChange ? ++ot : void 0, D = A === void 0 ? void 0 : () => A !== ot;
        Oe(() => {
          D != null && D() || et(void 0, b && !k, k, D);
        });
      }
    }, {
      immediate: !0,
      deep: !0
    }), t({
      highlightedElement: j,
      highlightItem: P,
      highlightFirstItem: be,
      highlightSelected: ct,
      getItems: h
    });
    const pt = Ns({
      modelValue: X,
      onValueChange: R,
      onSelection: W,
      multiple: l,
      max: i,
      exceedsMax: x,
      orientation: g,
      dir: F,
      disabled: y,
      highlightOnHover: n,
      loop: d,
      highlightedElement: j,
      highlight: Le,
      selection: f,
      isVirtual: ie,
      virtualFocusHook: ge,
      virtualKeydownHook: we,
      virtualHighlightHook: Ne,
      by: a.by,
      firstValue: Ae,
      selectionBehavior: B,
      focusable: fe,
      onLeave: ve,
      onEnter: qe,
      changeHighlight: te,
      onKeydownEnter: N,
      onKeydownNavigation: Ze,
      onKeydownTypeAhead: Z,
      onCompositionStart: Q,
      onCompositionEnd: xe,
      highlightFirstItem: be
    });
    return Zt("listbox", pt, a, V), (v, b) => (p(), _(s(ke), {
      ref_key: "primitiveElement",
      ref: M,
      as: e.as,
      "as-child": e.asChild,
      dir: s(F),
      "data-disabled": s(y) ? "" : void 0,
      onPointerleave: ve,
      onFocusout: Se
    }, {
      default: c(() => [C(v.$slots, "default", ce($e(s($)()))), s(Je) && e.name ? (p(), _(s(Oo), {
        key: 0,
        name: e.name,
        value: s(X),
        disabled: s(y),
        required: e.required
      }, null, 8, [
        "name",
        "value",
        "disabled",
        "required"
      ])) : le("v-if", !0)]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "dir",
      "data-disabled"
    ]));
  }
}), Zs = Gs, Xs = /* @__PURE__ */ J({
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
    const { CollectionSlot: t } = Ot(), o = Et(), a = Lo(!1, 10), r = L(() => o.focusable.value && !o.highlightedElement.value ? "0" : "-1");
    return (l, i) => (p(), _(s(t), null, {
      default: c(() => [m(s(ke), {
        role: "listbox",
        as: e.as,
        "as-child": e.asChild,
        tabindex: r.value,
        "aria-orientation": s(o).orientation.value,
        "aria-multiselectable": !!s(o).multiple.value,
        "data-orientation": s(o).orientation.value,
        onMousedown: i[0] || (i[0] = vt((n) => a.value = !0, ["left"])),
        onFocus: i[1] || (i[1] = (n) => {
          s(a) || s(o).onEnter(n);
        }),
        onKeydown: [
          i[2] || (i[2] = it((n) => {
            s(o).orientation.value === "vertical" && (n.key === "ArrowLeft" || n.key === "ArrowRight") || s(o).orientation.value === "horizontal" && (n.key === "ArrowUp" || n.key === "ArrowDown") || (n.preventDefault(), s(o).focusable.value && s(o).onKeydownNavigation(n));
          }, [
            "down",
            "up",
            "left",
            "right",
            "home",
            "end"
          ])),
          it(s(o).onKeydownEnter, ["enter"]),
          s(o).onKeydownTypeAhead
        ]
      }, {
        default: c(() => [C(l.$slots, "default")]),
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
}), Ys = Xs, Qs = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const o = e, r = $t(o, "modelValue", t, {
      defaultValue: "",
      passive: o.modelValue === void 0
    }), l = Et(), { primitiveElement: i, currentElement: n } = Xt(), d = L(() => o.disabled || l.disabled.value || !1), g = S();
    Eo(() => {
      var F;
      return g.value = (F = l.highlightedElement.value) == null ? void 0 : F.id;
    }), ze(() => {
      l.focusable.value = !1, setTimeout(() => {
        var F;
        o.autoFocus && ((F = n.value) == null || F.focus());
      }, 1);
    }), At(() => {
      l.focusable.value = !0;
    });
    const { isComposing: y, shouldDeferInput: B, handleCompositionStart: q, handleCompositionUpdate: h, handleCompositionEnd: O } = qs((F) => {
      r.value = F.target.value, l.onCompositionEnd(), l.highlightFirstItem();
    });
    function w() {
      l.onCompositionStart(), q();
    }
    function M(F) {
      B.value || (r.value = F.target.value, l.highlightFirstItem());
    }
    function V(F) {
      y.value || (F.preventDefault(), l.onKeydownNavigation(F));
    }
    function G(F) {
      y.value || l.onKeydownEnter(F);
    }
    return (F, pe) => (p(), _(s(ke), {
      ref_key: "primitiveElement",
      ref: i,
      as: e.as,
      "as-child": e.asChild,
      value: s(r),
      disabled: d.value ? "" : void 0,
      "data-disabled": d.value ? "" : void 0,
      "aria-disabled": d.value ?? void 0,
      "aria-activedescendant": g.value,
      type: "text",
      onKeydown: [it(V, [
        "down",
        "up",
        "home",
        "end"
      ]), it(G, ["enter"])],
      onInput: M,
      onCompositionstart: w,
      onCompositionupdate: s(h),
      onCompositionend: s(O)
    }, {
      default: c(() => [C(F.$slots, "default", { modelValue: s(r) })]),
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
}), Js = Qs;
const [ea, ta] = /* @__PURE__ */ Qe("ListboxGroup");
var oa = /* @__PURE__ */ J({
  __name: "ListboxGroup",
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
    const t = e, o = ta({ id: Ge(void 0, "reka-listbox-group") });
    return (a, r) => (p(), _(s(ke), T({ role: "group" }, t, { "aria-labelledby": s(o).id }), {
      default: c(() => [C(a.$slots, "default")]),
      _: 3
    }, 16, ["aria-labelledby"]));
  }
}), sa = oa, aa = /* @__PURE__ */ J({
  __name: "ListboxGroupLabel",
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
      default: "div"
    }
  },
  setup(e) {
    const t = e, o = ea({ id: "" });
    return Mo(o, "id"), (a, r) => (p(), _(s(ke), T(t, { id: s(o).id }), {
      default: c(() => [C(a.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), na = aa;
const ia = "listbox.select", [Xi, ra] = /* @__PURE__ */ Qe("ListboxItem");
var la = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const o = e, a = t, r = Ge(void 0, "reka-listbox-item"), { CollectionItem: l } = Ot(), { forwardRef: i, currentElement: n } = Ve(), d = Et();
    Io(d, o, n);
    const g = L(d.highlight ? jo(d.highlight, () => n.value) : () => n.value != null && n.value === d.highlightedElement.value), y = d.selection, B = y == null ? void 0 : y.createHold();
    B && Do(() => B.release());
    const q = L(() => y ? y.isSelected(o.value, B) : mt(d.modelValue.value, o.value, d.by)), h = L(() => d.disabled.value || o.disabled);
    Ct(() => {
      !d.isVirtual.value && d.highlightedElement.value === n.value && (d.highlightedElement.value = null);
    });
    async function O(M) {
      a("select", M), !(M != null && M.defaultPrevented) && !h.value && M && d.onSelection(n.value, () => d.onValueChange(o.value));
    }
    function w(M) {
      const V = {
        originalEvent: M,
        value: o.value
      };
      To(ia, O, V);
    }
    return ra({ isSelected: q }), (M, V) => (p(), _(s(l), { value: e.value }, {
      default: c(() => [Po([
        g.value,
        q.value,
        h.value,
        s(d).focusable.value,
        ...Object.entries(M.$attrs).flat()
      ], () => m(s(ke), T({ id: s(r) }, M.$attrs, {
        ref: s(i),
        role: "option",
        tabindex: s(d).focusable.value ? g.value ? "0" : "-1" : -1,
        "aria-selected": q.value,
        "aria-disabled": h.value || void 0,
        as: e.as,
        "as-child": e.asChild,
        disabled: h.value ? "" : void 0,
        "data-disabled": h.value ? "" : void 0,
        "data-highlighted": g.value ? "" : void 0,
        "data-state": q.value ? "checked" : "unchecked",
        onClick: w,
        onKeydown: it(vt(w, ["prevent"]), ["space"]),
        onPointermove: V[0] || (V[0] = () => {
          s(d).highlightedElement.value !== s(n) && s(d).highlightOnHover.value && s(d).changeHighlight(s(n), !1, !1);
        })
      }), {
        default: c(() => [C(M.$slots, "default", { selected: q.value })]),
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
      ]), V, 1)]),
      _: 3
    }, 8, ["value"]));
  }
}), ua = la;
const [so, da] = /* @__PURE__ */ Qe("PopoverRoot");
var ca = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const o = e, a = t, { modal: r, unmountOnHide: l } = Gt(o), i = $t(o, "open", a, {
      defaultValue: o.defaultOpen,
      passive: o.open === void 0
    }), n = S(), d = S(!1), g = da(Fo({
      contentId: "",
      triggerId: "",
      modal: r,
      open: i,
      unmountOnHide: l,
      onOpenChange: (y) => {
        i.value = y;
      },
      onOpenToggle: () => {
        i.value = !i.value;
      },
      triggerElement: n,
      hasCustomAnchor: d
    }, ["triggerId", "contentId"]));
    return Zt("popover", g, o), (y, B) => (p(), _(s(Ho), { scope: "popover" }, {
      default: c(() => [C(y.$slots, "default", {
        open: s(i),
        close: () => i.value = !1
      })]),
      _: 3
    }));
  }
}), pa = ca;
const fa = Yt({
  loader: () => import("./PopoverContentModal-BOJ_Wqzf.js").then((e) => e.default),
  suspensible: !1
}), ma = Yt({
  loader: () => import("./PopoverContentNonModal-DF2j0f5w.js").then((e) => e.default),
  suspensible: !1
});
var ga = /* @__PURE__ */ J({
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
  setup(e, { emit: t }) {
    const o = e, a = t, r = so(), l = We(o, a), { forwardRef: i } = Ve();
    r.contentId || (r.contentId = Ge(void 0, "reka-popover-content"));
    const n = L(() => o.forceMount || !r.unmountOnHide.value), d = L(() => !o.forceMount && !r.unmountOnHide.value), g = L(() => d.value ? "kept" : null), y = L(() => r.modal.value ? fa : ma);
    return (B, q) => (p(), _(s(Vo), {
      present: s(r).open.value,
      "force-mount": n.value
    }, {
      default: c(({ present: h }) => [Ro((p(), _(He(y.value), T(s(l), {
        ref: s(i),
        present: n.value ? h : !0
      }), {
        default: c(() => [C(B.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[
        s(zo),
        d.value ? h : !0,
        g.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), va = ga, ha = /* @__PURE__ */ J({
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
    const t = e;
    return (o, a) => (p(), _(s(Kt), ce($e(t)), {
      default: c(() => [C(o.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ya = ha, ba = /* @__PURE__ */ J({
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
    const t = e, o = so(), { forwardRef: a, currentElement: r } = Ve();
    Wo(o, r, () => Ge(void 0, "reka-popover-trigger")), o.contentId || (o.contentId = Ge(void 0, "reka-popover-content"));
    const l = No(o);
    return ze(() => {
      o.triggerElement.value = r.value;
    }), (i, n) => (p(), _(He(s(o).hasCustomAnchor.value ? s(ke) : s(Ko)), {
      scope: s(o).hasCustomAnchor.value ? void 0 : "popover",
      "as-child": ""
    }, {
      default: c(() => [m(s(ke), {
        id: s(o).triggerId,
        ref: s(a),
        type: e.as === "button" ? "button" : void 0,
        "aria-haspopup": "dialog",
        "aria-expanded": s(o).open.value,
        "aria-controls": s(o).open.value ? s(l) : void 0,
        "data-state": s(o).open.value ? "open" : "closed",
        as: e.as,
        "as-child": t.asChild,
        onClick: s(o).onOpenToggle
      }, {
        default: c(() => [C(i.$slots, "default")]),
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
}), Ca = ba;
const ka = [
  ["path", { d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M14.9994 15L12 12.0003M12 12.0003L9 9M12 12.0003L9.00064 15M12 12.0003L15 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], _a = [
  ["path", { d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M8 12.75C8 12.75 9.6 13.6625 10.4 15C10.4 15 12.8 9.75 16 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], wa = [
  ["path", { d: "M13 16.7033C13 15.7854 13 15.3265 13.2034 14.9292C13.4067 14.5319 13.7859 14.2501 14.5442 13.6866L15.0442 13.315C16.2239 12.4383 16.8138 12 17.5 12C18.1862 12 18.7761 12.4383 19.9558 13.315L20.4558 13.6866C21.2141 14.2501 21.5933 14.5319 21.7966 14.9292C22 15.3265 22 15.7854 22 16.7033V18.1782C22 19.9798 22 20.8806 21.4142 21.4403C20.8284 22 19.8856 22 18 22H13V16.7033Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M18 12.0002V5C18 2.518 17.482 2 15 2H11C8.518 2 8 2.518 8 5V22", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["ellipse", { cx: "3.5", cy: "14", rx: "1.5", ry: "2", stroke: "currentColor", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M3.5 16V22", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "3" }],
  ["path", { d: "M2 22H20", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "4" }],
  ["path", { d: "M12 6H14M12 9H14", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "5" }],
  ["path", { d: "M17.5 22L17.5 20", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "6" }]
], xa = [
  ["path", { d: "M19.5 16H4.5C3.11929 16 2 17.1193 2 18.5C2 19.3284 2.67157 20 3.5 20H20.5C21.3284 20 22 19.3284 22 18.5C22 17.1193 20.8807 16 19.5 16Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15.25 16L14.4369 6.24223C14.3689 5.42642 14.3349 5.01852 14.1471 4.71354C14.002 4.47782 13.7944 4.28687 13.5475 4.16181C13.228 4 12.8186 4 12 4C11.1814 4 10.772 4 10.4525 4.16181C10.2056 4.28687 9.99804 4.47782 9.85291 4.71354C9.66512 5.01852 9.63113 5.42642 9.56315 6.24223L8.75 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M15 6.0957C18.1368 6.69199 21 10.0038 21 14V16.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M9 6.0957C5.86324 6.69199 3 10.0038 3 14V16.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }]
], Sa = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M9.5 9.5C9.5 8.11929 10.6193 7 12 7C13.3807 7 14.5 8.11929 14.5 9.5C14.5 10.3569 14.0689 11.1131 13.4117 11.5636C12.7283 12.0319 12 12.6716 12 13.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], qa = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M12 16V12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Ba = [
  ["path", { d: "M20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28248 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M9 21.5L9 2.5", stroke: "currentColor", strokeWidth: "1.5", key: "1" }]
], Oa = [
  ["path", { d: "M15.5 18.5C15.5 18.9644 15.5 19.1966 15.4743 19.3916C15.2971 20.7378 14.2378 21.7971 12.8916 21.9743C12.6966 22 12.4644 22 12 22H8.5C5.67157 22 4.25736 22 3.37868 21.1213C2.5 20.2426 2.5 18.8284 2.5 16V8C2.5 5.17157 2.5 3.75736 3.37868 2.87868C4.25736 2 5.67157 2 8.5 2H12C12.4644 2 12.6966 2 12.8916 2.02567C14.2378 2.2029 15.2971 3.26222 15.4743 4.60842C15.5 4.80337 15.5 5.03558 15.5 5.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M3.5 3L7.28886 4.89443L7.28886 4.89443C8.12141 5.43234 8.53769 5.7013 8.76885 6.18461C9 6.66791 9 7.26932 9 8.47214V14.8593C9 15.9072 9 16.4312 8.81686 16.8733C8.63372 17.3155 8.29634 17.6062 7.62158 18.1875L3.5 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M21.2131 12H13.4987M18.6316 9C19.6036 9.76 21.5 11.3289 21.5 12.0008C21.5 12.6728 19.6036 14.2417 18.6316 15.0017", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], $a = [
  ["path", { d: "M5.25345 4.19584L4.02558 4.90813C3.03739 5.48137 2.54329 5.768 2.27164 6.24483C2 6.72165 2 7.30233 2 8.46368V16.6283C2 18.1542 2 18.9172 2.34226 19.3418C2.57001 19.6244 2.88916 19.8143 3.242 19.8773C3.77226 19.9719 4.42148 19.5953 5.71987 18.8421C6.60156 18.3306 7.45011 17.7994 8.50487 17.9435C8.98466 18.009 9.44231 18.2366 10.3576 18.6917L14.1715 20.588C14.9964 20.9982 15.004 21 15.9214 21H18C19.8856 21 20.8284 21 21.4142 20.4013C22 19.8026 22 18.8389 22 16.9117V10.1715C22 8.24423 22 7.2806 21.4142 6.68188C20.8284 6.08316 19.8856 6.08316 18 6.08316H15.9214C15.004 6.08316 14.9964 6.08139 14.1715 5.6712L10.8399 4.01463C9.44884 3.32297 8.75332 2.97714 8.01238 3.00117C7.27143 3.02521 6.59877 3.41542 5.25345 4.19584Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M8 3L8 17.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }],
  ["path", { d: "M15 6.5L15 20.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "2" }]
], Aa = [
  ["path", { d: "M9.5 7.4985C8.24589 7.57361 6.99532 7.60697 5.61646 7.70197C3.52015 7.84641 2 9.53816 2 11.5C2 13.4618 3.52015 15.1536 5.61646 15.298C6.99532 15.393 8.24589 15.4264 9.5 15.5015C13.4538 15.7383 16.7165 18.1633 19.5999 20.2162C19.8594 20.401 20.1767 20.5001 20.5031 20.5C21.3299 20.4998 22 19.8742 22 19.1025V3.8975C22 3.12584 21.3299 2.50023 20.5031 2.5C20.1767 2.49991 19.8594 2.59903 19.5999 2.7838C16.7165 4.83668 13.4538 7.26169 9.5 7.4985Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M6 15.5L6.84493 20.5696C6.93441 21.1065 7.39895 21.5 7.94326 21.5C8.29374 21.5 8.62376 21.335 8.83404 21.0546L9.35777 20.3563C9.7731 19.8025 9.98415 19.1222 9.95514 18.4306L9.51757 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], La = [
  ["path", { d: "M21.5 14.0784C20.3003 14.7189 18.9301 15.0821 17.4751 15.0821C12.7491 15.0821 8.91792 11.2509 8.91792 6.52485C8.91792 5.06986 9.28105 3.69968 9.92163 2.5C5.66765 3.49698 2.5 7.31513 2.5 11.8731C2.5 17.1899 6.8101 21.5 12.1269 21.5C16.6849 21.5 20.503 18.3324 21.5 14.0784Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Ea = [
  ["path", { d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C12.8417 22 14 22.1163 14 21C14 20.391 13.6832 19.9212 13.3686 19.4544C12.9082 18.7715 12.4523 18.0953 13 17C13.6667 15.6667 14.7778 15.6667 16.4815 15.6667C17.3334 15.6667 18.3334 15.6667 19.5 15.5C21.601 15.1999 22 13.9084 22 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["circle", { cx: "9.5", cy: "8.5", r: "1.5", stroke: "currentColor", strokeWidth: "1.5", key: "1" }],
  ["circle", { cx: "16.5", cy: "9.5", r: "1.5", stroke: "currentColor", strokeWidth: "1.5", key: "2" }],
  ["path", { d: "M7.125 15H7M7.25 15C7.25 15.1381 7.13807 15.25 7 15.25C6.86193 15.25 6.75 15.1381 6.75 15C6.75 14.8619 6.86193 14.75 7 14.75C7.13807 14.75 7.25 14.8619 7.25 15Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "3" }]
], Ma = [
  ["path", { d: "M12.828 6.00096C12.9388 5.68791 12.999 5.35099 12.999 5C12.999 3.34315 11.6559 2 9.99904 2C8.34219 2 6.99904 3.34315 6.99904 5C6.99904 5.35099 7.05932 5.68791 7.17008 6.00096C4.88532 6.0093 3.66601 6.09039 2.87772 6.87868C2.08951 7.66689 2.00836 8.88603 2 11.1704C2.31251 11.06 2.64876 11 2.99904 11C4.6559 11 5.99904 12.3431 5.99904 14C5.99904 15.6569 4.6559 17 2.99904 17C2.64876 17 2.31251 16.94 2 16.8296C2.00836 19.114 2.08951 20.3331 2.87772 21.1213C3.66593 21.9095 4.88508 21.9907 7.16941 21.999C7.05908 21.6865 6.99904 21.3503 6.99904 21C6.99904 19.3431 8.34219 18 9.99904 18C11.6559 18 12.999 19.3431 12.999 21C12.999 21.3503 12.939 21.6865 12.8287 21.999C15.113 21.9907 16.3322 21.9095 17.1204 21.1213C17.9086 20.333 17.9897 19.1137 17.9981 16.829C18.3111 16.9397 18.648 17 18.999 17C20.6559 17 21.999 15.6569 21.999 14C21.999 12.3431 20.6559 11 18.999 11C18.648 11 18.3111 11.0603 17.9981 11.171C17.9897 8.88627 17.9086 7.66697 17.1204 6.87868C16.3321 6.09039 15.1128 6.0093 12.828 6.00096Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
], Ia = [
  ["path", { d: "M6 12H18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M8 21C7.07069 21 6.60603 21 6.21964 20.9231C4.63288 20.6075 3.39249 19.3671 3.07686 17.7804C3 17.394 3 16.9293 3 16M16 21C16.9293 21 17.394 21 17.7804 20.9231C19.3671 20.6075 20.6075 19.3671 20.9231 17.7804C21 17.394 21 16.9293 21 16M8 3C7.07069 3 6.60603 3 6.21964 3.07686C4.63288 3.39249 3.39249 4.63288 3.07686 6.21964C3 6.60603 3 7.07069 3 8M16 3C16.9293 3 17.394 3 17.7804 3.07686C19.3671 3.39249 20.6075 4.63288 20.9231 6.21964C21 6.60603 21 7.07069 21 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], ja = [
  ["path", { d: "M15.5 15.0001L17.5 17.0001M16.5 11.5001C16.5 9.01483 14.4853 7.00011 12 7.00011C9.51472 7.00011 7.5 9.01483 7.5 11.5001C7.5 13.9854 9.51472 16.0001 12 16.0001C14.4853 16.0001 16.5 13.9854 16.5 11.5001Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M15 21.5001C16.8623 21.5001 17.7935 21.5001 18.5391 21.2287C19.789 20.7738 20.7737 19.7891 21.2286 18.5392C21.5 17.7936 21.5 16.8624 21.5 15.0001M9 21.5001C7.13769 21.5001 6.20653 21.5001 5.46091 21.2287C4.21096 20.7738 3.22633 19.7891 2.77138 18.5392C2.5 17.7936 2.5 16.8624 2.5 15.0001M9 2.50011C7.13769 2.50011 6.20653 2.50011 5.46091 2.77149C4.21096 3.22643 3.22633 4.21107 2.77138 5.46102C2.5 6.20664 2.5 7.13779 2.5 9.00011M15 2.50011C16.8623 2.50011 17.7935 2.50011 18.5391 2.77149C19.789 3.22643 20.7737 4.21107 21.2286 5.46102C21.5 6.20664 21.5 7.13779 21.5 9.00011", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Da = [
  ["path", { d: "M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z", stroke: "currentColor", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M12 2V3.5M12 20.5V22M19.0708 19.0713L18.0101 18.0106M5.98926 5.98926L4.9286 4.9286M22 12H20.5M3.5 12H2M19.0713 4.92871L18.0106 5.98937M5.98975 18.0107L4.92909 19.0714", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", key: "1" }]
], ao = [
  ["path", { d: "M18 14C18 14 13.5811 19 12 19C10.4188 19 6 14 6 14", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M18 9.99996C18 9.99996 13.5811 5.00001 12 5C10.4188 4.99999 6 10 6 10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Pa = {
  __name: "SheetHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sheet-header",
      class: z(s(H)("gap-1.5 p-6 flex flex-col", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Ht = "sidebar_state", Ta = 3600 * 24 * 7, Fa = "16rem", Ha = "18rem", Ra = "3rem", za = 768, [lt, Va] = Lt("Sidebar"), Wa = { class: "flex h-full w-full flex-col" }, Na = ["data-state", "data-collapsible", "data-variant", "data-side"], Ka = ["data-side"], Ua = {
  "data-sidebar": "sidebar",
  "data-slot": "sidebar-inner",
  class: "bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-2xl group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col"
}, Ga = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "Sidebar",
  props: {
    side: { type: String, required: !1, default: "left" },
    variant: { type: String, required: !1, default: "sidebar" },
    collapsible: { type: String, required: !1, default: "offcanvas" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, { isMobile: o, state: a, openMobile: r, setOpenMobile: l } = lt();
    return (i, n) => e.collapsible === "none" ? (p(), E("div", T({
      key: 0,
      "data-slot": "sidebar",
      class: s(H)(
        "bg-sidebar text-sidebar-foreground flex w-(--sidebar-width) flex-col",
        t.class
      )
    }, i.$attrs), [
      C(i.$slots, "default")
    ], 16)) : s(o) ? (p(), _(s(vs), T({
      key: 1,
      open: s(r)
    }, i.$attrs, { "onUpdate:open": s(l) }), {
      default: c(() => [
        m(s(fs), {
          "data-sidebar": "sidebar",
          "data-slot": "sidebar",
          "data-mobile": "true",
          side: e.side,
          class: "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden",
          style: nt({ "--sidebar-width": s(Ha) })
        }, {
          default: c(() => [
            m(Pa, { class: "sr-only" }, {
              default: c(() => [
                m(ms, null, {
                  default: c(() => [...n[0] || (n[0] = [
                    oe("Menu de l'administration", -1)
                  ])]),
                  _: 1
                }),
                m(gs, null, {
                  default: c(() => [...n[1] || (n[1] = [
                    oe("Les pages de l'administration, l'espace et le compte.", -1)
                  ])]),
                  _: 1
                })
              ]),
              _: 1
            }),
            I("div", Wa, [
              C(i.$slots, "default")
            ])
          ]),
          _: 3
        }, 8, ["side", "style"])
      ]),
      _: 3
    }, 16, ["open", "onUpdate:open"])) : (p(), E("div", {
      key: 2,
      class: "group peer text-sidebar-foreground hidden md:block",
      "data-slot": "sidebar",
      "data-state": s(a),
      "data-collapsible": s(a) === "collapsed" ? e.collapsible : "",
      "data-variant": e.variant,
      "data-side": e.side
    }, [
      I("div", {
        "data-slot": "sidebar-gap",
        class: z(
          s(H)(
            "transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent",
            "group-data-[collapsible=offcanvas]:w-0",
            "group-data-[side=right]:rotate-180",
            e.variant === "floating" || e.variant === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
          )
        )
      }, null, 2),
      I("div", T({
        "data-slot": "sidebar-container",
        "data-side": e.side,
        class: s(H)(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
          e.side === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          // Adjust the padding for floating and inset variants.
          e.variant === "floating" || e.variant === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          t.class
        )
      }, i.$attrs), [
        I("div", Ua, [
          C(i.$slots, "default")
        ])
      ], 16, Ka)
    ], 8, Na));
  }
}), Za = {
  __name: "SidebarContent",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sidebar-content",
      "data-sidebar": "content",
      class: z(
        s(H)(
          "no-scrollbar gap-2 [--radius:var(--radius-xl)] flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden",
          t.class
        )
      )
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Xa = {
  __name: "SidebarFooter",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sidebar-footer",
      "data-sidebar": "footer",
      class: z(s(H)("gap-2 p-2 flex flex-col", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Ya = {
  __name: "SidebarGroup",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sidebar-group",
      "data-sidebar": "group",
      class: z(s(H)("p-2 relative flex w-full min-w-0 flex-col", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Qa = {
  __name: "SidebarGroupContent",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sidebar-group-content",
      "data-sidebar": "group-content",
      class: z(s(H)("text-sm w-full", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Ja = {
  __name: "SidebarGroupLabel",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), _(s(ke), {
      "data-slot": "sidebar-group-label",
      "data-sidebar": "group-label",
      as: e.as,
      "as-child": e.asChild,
      class: z(
        s(H)(
          "text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-xl px-3 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:select-none group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0",
          t.class
        )
      )
    }, {
      default: c(() => [
        C(o.$slots, "default")
      ]),
      _: 3
    }, 8, ["as", "as-child", "class"]));
  }
}, en = {
  __name: "SidebarHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "sidebar-header",
      "data-sidebar": "header",
      class: z(
        s(H)("gap-2 p-2 [--radius:var(--radius-xl)] flex flex-col", t.class)
      )
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, ht = {
  __name: "SidebarMenu",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("ul", {
      "data-slot": "sidebar-menu",
      "data-sidebar": "menu",
      class: z(s(H)("gap-0.5 flex w-full min-w-0 flex-col", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, Rt = {
  __name: "SidebarMenuButtonChild",
  props: {
    variant: { type: null, required: !1, default: "default" },
    size: { type: null, required: !1, default: "default" },
    isActive: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1, default: "button" }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), _(s(ke), T({
      "data-slot": "sidebar-menu-button",
      "data-sidebar": "menu-button",
      "data-size": e.size,
      "data-active": e.isActive || void 0,
      class: s(H)(s(sn)({ variant: e.variant, size: e.size }), t.class),
      as: e.as,
      "as-child": e.asChild
    }, o.$attrs), {
      default: c(() => [
        C(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["data-size", "data-active", "class", "as", "as-child"]));
  }
}, yt = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "SidebarMenuButton",
  props: {
    variant: { type: null, required: !1, default: "default" },
    size: { type: null, required: !1, default: "default" },
    isActive: { type: Boolean, required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1, default: "button" },
    tooltip: { type: [String, Object, Function], required: !1 }
  },
  setup(e) {
    const t = e, { isMobile: o, state: a } = lt(), r = ye(t, "tooltip");
    return (l, i) => e.tooltip ? (p(), _(s(us), { key: 1 }, {
      default: c(() => [
        m(s(rs), { "as-child": "" }, {
          default: c(() => [
            m(Rt, ce($e({ ...s(r), ...l.$attrs })), {
              default: c(() => [
                C(l.$slots, "default")
              ]),
              _: 3
            }, 16)
          ]),
          _: 3
        }),
        m(s(ls), {
          side: "right",
          align: "center",
          hidden: s(a) !== "collapsed" || s(o)
        }, {
          default: c(() => [
            typeof e.tooltip == "string" ? (p(), E(ue, { key: 0 }, [
              oe(U(e.tooltip), 1)
            ], 64)) : (p(), _(He(e.tooltip), { key: 1 }))
          ]),
          _: 1
        }, 8, ["hidden"])
      ]),
      _: 3
    })) : (p(), _(Rt, ce(T({ key: 0 }, { ...s(r), ...l.$attrs })), {
      default: c(() => [
        C(l.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
}), bt = {
  __name: "SidebarMenuItem",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("li", {
      "data-slot": "sidebar-menu-item",
      "data-sidebar": "menu-item",
      class: z(s(H)("group/menu-item relative", t.class))
    }, [
      C(o.$slots, "default")
    ], 2));
  }
};
var Wt;
const tn = {
  __name: "SidebarProvider",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !((Wt = Uo) != null && Wt.cookie.includes(`${Ht}=false`))
    },
    open: { type: Boolean, required: !1, default: void 0 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const o = e, a = t, r = Go(
      `(max-width: ${za - 1}px)`
    ), l = S(!1), i = Zo(o, "open", a, {
      defaultValue: o.defaultOpen ?? !1,
      passive: o.open === void 0
    });
    function n(B) {
      i.value = B, document.cookie = `${Ht}=${i.value}; path=/; max-age=${Ta}`;
    }
    function d(B) {
      l.value = B;
    }
    function g() {
      return r.value ? d(!l.value) : n(!i.value);
    }
    const y = L(() => i.value ? "expanded" : "collapsed");
    return Va({
      state: y,
      open: i,
      setOpen: n,
      isMobile: r,
      openMobile: l,
      setOpenMobile: d,
      toggleSidebar: g
    }), (B, q) => (p(), _(s(ds), { "delay-duration": 0 }, {
      default: c(() => [
        I("div", T({
          "data-slot": "sidebar-wrapper",
          style: {
            "--sidebar-width": s(Fa),
            "--sidebar-width-icon": s(Ra)
          },
          class: s(H)(
            "group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full",
            o.class
          )
        }, B.$attrs), [
          C(B.$slots, "default")
        ], 16)
      ]),
      _: 3
    }));
  }
}, on = {
  __name: "SidebarTrigger",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, { toggleSidebar: o } = lt();
    return (a, r) => (p(), _(s(St), {
      "data-sidebar": "trigger",
      "data-slot": "sidebar-trigger",
      variant: "ghost",
      size: "icon-sm",
      class: z(s(H)("", t.class)),
      onClick: s(o)
    }, {
      default: c(() => [
        m(s(Ee), {
          icon: s(Ba),
          "stroke-width": 2
        }, null, 8, ["icon"]),
        r[0] || (r[0] = I("span", { class: "sr-only" }, "Ouvrir ou fermer le menu", -1))
      ]),
      _: 1
    }, 8, ["class", "onClick"]));
  }
}, sn = Xo(
  "ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-xl px-3 py-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline: "bg-background hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]"
      },
      size: {
        default: "h-9 text-sm",
        sm: "h-8 text-xs",
        lg: "h-14 px-3 text-sm group-data-[collapsible=icon]:p-0!"
      }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
);
let qt = 1;
var an = class {
  constructor() {
    Y(this, "subscribers");
    Y(this, "toasts");
    Y(this, "dismissedToasts");
    Y(this, "subscribe", (e) => (this.subscribers.push(e), () => {
      const t = this.subscribers.indexOf(e);
      this.subscribers.splice(t, 1);
    }));
    Y(this, "publish", (e) => {
      this.subscribers.forEach((t) => t(e));
    });
    Y(this, "addToast", (e) => {
      this.publish(e), this.toasts = [...this.toasts, e];
    });
    Y(this, "create", (e) => {
      var i;
      const { message: t, ...o } = e, a = typeof e.id == "number" || e.id && ((i = e.id) == null ? void 0 : i.length) > 0 ? e.id : qt++, r = this.toasts.find((n) => n.id === a), l = e.dismissible === void 0 ? !0 : e.dismissible;
      return this.dismissedToasts.has(a) && this.dismissedToasts.delete(a), r ? this.toasts = this.toasts.map((n) => n.id === a ? (this.publish({
        ...n,
        ...e,
        id: a,
        title: t
      }), {
        ...n,
        ...e,
        id: a,
        dismissible: l,
        title: t
      }) : n) : this.addToast({
        title: t,
        ...o,
        dismissible: l,
        id: a
      }), a;
    });
    Y(this, "dismiss", (e) => (e ? (this.dismissedToasts.add(e), requestAnimationFrame(() => this.subscribers.forEach((t) => t({
      id: e,
      dismiss: !0
    })))) : this.toasts.forEach((t) => {
      this.subscribers.forEach((o) => o({
        id: t.id,
        dismiss: !0
      }));
    }), e));
    Y(this, "message", (e, t) => this.create({
      ...t,
      message: e,
      type: "default"
    }));
    Y(this, "error", (e, t) => this.create({
      ...t,
      type: "error",
      message: e
    }));
    Y(this, "success", (e, t) => this.create({
      ...t,
      type: "success",
      message: e
    }));
    Y(this, "info", (e, t) => this.create({
      ...t,
      type: "info",
      message: e
    }));
    Y(this, "warning", (e, t) => this.create({
      ...t,
      type: "warning",
      message: e
    }));
    Y(this, "loading", (e, t) => this.create({
      ...t,
      type: "loading",
      message: e
    }));
    Y(this, "promise", (e, t) => {
      if (!t) return;
      let o;
      t.loading !== void 0 && (o = this.create({
        ...t,
        promise: e,
        type: "loading",
        message: t.loading,
        description: typeof t.description != "function" ? t.description : void 0
      }));
      const a = Promise.resolve(e instanceof Function ? e() : e);
      let r = o !== void 0, l;
      const i = a.then(async (d) => {
        if (l = ["resolve", d], at(d))
          r = !1, this.create({
            id: o,
            type: "default",
            message: d
          });
        else if (rn(d) && !d.ok) {
          r = !1;
          const y = typeof t.error == "function" ? await t.error(`HTTP error! status: ${d.status}`) : t.error, B = typeof t.description == "function" ? await t.description(`HTTP error! status: ${d.status}`) : t.description, h = typeof y == "object" && !at(y) ? y : {
            message: y || "",
            id: o || ""
          };
          this.create({
            id: o,
            type: "error",
            description: B,
            ...h
          });
        } else if (d instanceof Error) {
          r = !1;
          const y = typeof t.error == "function" ? await t.error(d) : t.error, B = typeof t.description == "function" ? await t.description(d) : t.description, h = typeof y == "object" && !at(y) ? y : {
            message: y || "",
            id: o || ""
          };
          this.create({
            id: o,
            type: "error",
            description: B,
            ...h
          });
        } else if (t.success !== void 0) {
          r = !1;
          const y = typeof t.success == "function" ? await t.success(d) : t.success, B = typeof t.description == "function" ? await t.description(d) : t.description, h = typeof y == "object" && !at(y) ? y : {
            message: y || "",
            id: o || ""
          };
          this.create({
            id: o,
            type: "success",
            description: B,
            ...h
          });
        }
      }).catch(async (d) => {
        if (l = ["reject", d], t.error !== void 0) {
          r = !1;
          const g = typeof t.error == "function" ? await t.error(d) : t.error, y = typeof t.description == "function" ? await t.description(d) : t.description, q = typeof g == "object" && !at(g) ? g : {
            message: g || "",
            id: o || ""
          };
          this.create({
            id: o,
            type: "error",
            description: y,
            ...q
          });
        }
      }).finally(() => {
        var d;
        r && (this.dismiss(o), o = void 0), (d = t.finally) == null || d.call(t);
      }), n = () => new Promise((d, g) => i.then(() => l[0] === "reject" ? g(l[1]) : d(l[1])).catch(g));
      return typeof o != "string" && typeof o != "number" ? { unwrap: n } : Object.assign(o, { unwrap: n });
    });
    Y(this, "custom", (e, t) => {
      const o = (t == null ? void 0 : t.id) || qt++, a = this.toasts.find((l) => l.id === o), r = (t == null ? void 0 : t.dismissible) === void 0 ? !0 : t.dismissible;
      return this.dismissedToasts.has(o) && this.dismissedToasts.delete(o), a ? this.toasts = this.toasts.map((l) => l.id === o ? (this.publish({
        ...l,
        component: e,
        dismissible: r,
        id: o,
        ...t
      }), {
        ...l,
        component: e,
        dismissible: r,
        id: o,
        ...t
      }) : l) : this.addToast({
        component: e,
        dismissible: r,
        id: o,
        ...t
      }), o;
    });
    Y(this, "getActiveToasts", () => this.toasts.filter((e) => !this.dismissedToasts.has(e.id)));
    this.subscribers = [], this.toasts = [], this.dismissedToasts = /* @__PURE__ */ new Set();
  }
};
const re = new an();
function nn(e, t) {
  const o = (t == null ? void 0 : t.id) || qt++;
  return re.create({
    message: e,
    id: o,
    type: "default",
    ...t
  }), o;
}
const rn = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", ln = nn, un = () => re.toasts, dn = () => re.getActiveToasts(), zt = Object.assign(ln, {
  success: re.success,
  info: re.info,
  warning: re.warning,
  error: re.error,
  custom: re.custom,
  message: re.message,
  promise: re.promise,
  dismiss: re.dismiss,
  loading: re.loading
}, {
  getHistory: un,
  getToasts: dn
});
function ft(e) {
  return e.label !== void 0;
}
const cn = 3, no = "24px", io = "16px", Vt = 4e3, pn = 356, fn = 14, mn = 45, ro = 200;
function gn() {
  const e = S(!1);
  return Me(() => {
    const t = () => {
      e.value = document.hidden;
    };
    return document.addEventListener("visibilitychange", t), () => window.removeEventListener("visibilitychange", t);
  }), { isDocumentHidden: e };
}
function Fe(...e) {
  return e.filter(Boolean).join(" ");
}
function vn(e) {
  const [t, o] = e.split("-"), a = [];
  return t && a.push(t), o && a.push(o), a;
}
function hn(e, t) {
  const o = {};
  return [e, t].forEach((a, r) => {
    const l = r === 1, i = l ? "--mobile-offset" : "--offset", n = l ? io : no;
    function d(g) {
      [
        "top",
        "right",
        "bottom",
        "left"
      ].forEach((y) => {
        o[`${i}-${y}`] = typeof g == "number" ? `${g}px` : g;
      });
    }
    typeof a == "number" || typeof a == "string" ? d(a) : typeof a == "object" ? [
      "top",
      "right",
      "bottom",
      "left"
    ].forEach((g) => {
      a[g] === void 0 ? o[`${i}-${g}`] = n : o[`${i}-${g}`] = typeof a[g] == "number" ? `${a[g]}px` : a[g];
    }) : d(n);
  }), o;
}
const yn = [
  "data-rich-colors",
  "data-styled",
  "data-mounted",
  "data-promise",
  "data-swiped",
  "data-removed",
  "data-visible",
  "data-y-position",
  "data-x-position",
  "data-index",
  "data-front",
  "data-swiping",
  "data-dismissible",
  "data-type",
  "data-invert",
  "data-swipe-out",
  "data-swipe-direction",
  "data-expanded",
  "data-testid"
], bn = [
  "aria-label",
  "data-disabled",
  "data-close-button-position"
];
var Cn = /* @__PURE__ */ J({
  __name: "Toast",
  props: {
    toast: {},
    toasts: {},
    index: {},
    swipeDirections: {},
    expanded: { type: Boolean },
    invert: { type: Boolean },
    heights: {},
    gap: {},
    position: {},
    closeButtonPosition: {},
    visibleToasts: {},
    expandByDefault: { type: Boolean },
    closeButton: { type: Boolean },
    interacting: { type: Boolean },
    style: {},
    cancelButtonStyle: {},
    actionButtonStyle: {},
    duration: {},
    class: {},
    unstyled: { type: Boolean },
    descriptionClass: {},
    loadingIcon: {},
    classes: {},
    icons: {},
    closeButtonAriaLabel: {},
    defaultRichColors: { type: Boolean }
  },
  emits: [
    "update:heights",
    "update:height",
    "removeToast"
  ],
  setup(e, { emit: t }) {
    const o = e, a = t, r = S(null), l = S(null), i = S(!1), n = S(!1), d = S(!1), g = S(!1), y = S(!1), B = S(0), q = S(0), h = S(o.toast.duration || o.duration || Vt), O = S(null), w = S(null), M = L(() => o.index === 0), V = L(() => o.index + 1 <= o.visibleToasts), G = L(() => o.toast.type), F = L(() => o.toast.dismissible !== !1), pe = L(() => o.toast.class || ""), Je = L(() => o.descriptionClass || ""), Ae = L(() => {
      const u = o.toast.position || o.position, P = o.heights.filter((N) => N.position === u).findIndex((N) => N.toastId === o.toast.id);
      return P >= 0 ? P : 0;
    }), _e = L(() => {
      const u = o.toast.position || o.position;
      return o.heights.filter((P) => P.position === u).reduce((P, N, Z) => Z >= Ae.value ? P : P + N.height, 0);
    }), fe = L(() => Ae.value * o.gap + _e.value || 0), X = L(() => o.toast.closeButton ?? o.closeButton), f = L(() => o.toast.duration || o.duration || Vt), $ = S(0), x = S(0), R = S(null), j = L(() => o.position.split("-")), Le = L(() => j.value[0]), ee = L(() => j.value[1]), ie = L(() => typeof o.toast.title != "string"), je = L(() => typeof o.toast.description != "string"), { isDocumentHidden: me } = gn(), de = L(() => G.value && G.value === "loading");
    ze(() => {
      i.value = !0, h.value = f.value;
    }), Me(async () => {
      if (!i.value || !w.value) return;
      await Oe();
      const u = w.value, W = u.style.height;
      u.style.height = "auto";
      const P = u.getBoundingClientRect().height;
      u.style.height = W, q.value = P, a("update:height", {
        toastId: o.toast.id,
        height: P,
        position: o.toast.position || o.position
      });
    });
    function ge() {
      n.value = !0, B.value = fe.value, setTimeout(() => {
        a("removeToast", o.toast);
      }, ro);
    }
    function we() {
      var u, W;
      if (de.value || !F.value) return {};
      ge(), (W = (u = o.toast).onDismiss) == null || W.call(u, o.toast);
    }
    function Ne(u) {
      u.button !== 2 && (de.value || !F.value || (O.value = /* @__PURE__ */ new Date(), B.value = fe.value, u.target.setPointerCapture(u.pointerId), u.target.tagName !== "BUTTON" && (d.value = !0, R.value = {
        x: u.clientX,
        y: u.clientY
      })));
    }
    function De() {
      var Q, xe, be, ve, Se, qe, ae;
      if (g.value || !F.value) return;
      R.value = null;
      const u = Number(((Q = w.value) == null ? void 0 : Q.style.getPropertyValue("--swipe-amount-x").replace("px", "")) || 0), W = Number(((xe = w.value) == null ? void 0 : xe.style.getPropertyValue("--swipe-amount-y").replace("px", "")) || 0), P = (/* @__PURE__ */ new Date()).getTime() - (((be = O.value) == null ? void 0 : be.getTime()) || 0), N = r.value === "x" ? u : W, Z = Math.abs(N) / P;
      if (Math.abs(N) >= mn || Z > 0.11) {
        B.value = fe.value, (Se = (ve = o.toast).onDismiss) == null || Se.call(ve, o.toast), r.value === "x" ? l.value = u > 0 ? "right" : "left" : l.value = W > 0 ? "down" : "up", ge(), g.value = !0;
        return;
      } else
        (qe = w.value) == null || qe.style.setProperty("--swipe-amount-x", "0px"), (ae = w.value) == null || ae.style.setProperty("--swipe-amount-y", "0px");
      y.value = !1, d.value = !1, r.value = null;
    }
    function te(u) {
      var be, ve, Se, qe;
      if (!R.value || !F.value || (((ve = (be = window == null ? void 0 : window.getSelection()) == null ? void 0 : be.toString()) == null ? void 0 : ve.length) ?? !1)) return;
      const P = u.clientY - R.value.y, N = u.clientX - R.value.x, Z = o.swipeDirections ?? vn(o.position);
      !r.value && (Math.abs(N) > 1 || Math.abs(P) > 1) && (r.value = Math.abs(N) > Math.abs(P) ? "x" : "y");
      let Q = {
        x: 0,
        y: 0
      };
      const xe = (ae) => 1 / (1.5 + Math.abs(ae) / 20);
      if (r.value === "y") {
        if (Z.includes("top") || Z.includes("bottom")) if (Z.includes("top") && P < 0 || Z.includes("bottom") && P > 0) Q.y = P;
        else {
          const ae = P * xe(P);
          Q.y = Math.abs(ae) < Math.abs(P) ? ae : P;
        }
      } else if (r.value === "x" && (Z.includes("left") || Z.includes("right")))
        if (Z.includes("left") && N < 0 || Z.includes("right") && N > 0) Q.x = N;
        else {
          const ae = N * xe(N);
          Q.x = Math.abs(ae) < Math.abs(N) ? ae : N;
        }
      (Math.abs(Q.x) > 0 || Math.abs(Q.y) > 0) && (y.value = !0), (Se = w.value) == null || Se.style.setProperty("--swipe-amount-x", `${Q.x}px`), (qe = w.value) == null || qe.style.setProperty("--swipe-amount-y", `${Q.y}px`);
    }
    ze(() => {
      if (i.value = !0, !w.value) return;
      const u = w.value.getBoundingClientRect().height;
      q.value = u;
      const W = [{
        toastId: o.toast.id,
        height: u,
        position: o.toast.position
      }, ...o.heights];
      a("update:heights", W);
    }), Ct(() => {
      w.value && a("removeToast", o.toast);
    }), Me((u) => {
      if (o.toast.promise && G.value === "loading" || o.toast.duration === 1 / 0 || o.toast.type === "loading") return;
      let W;
      const P = () => {
        if (x.value < $.value) {
          const Z = (/* @__PURE__ */ new Date()).getTime() - $.value;
          h.value = h.value - Z;
        }
        x.value = (/* @__PURE__ */ new Date()).getTime();
      }, N = () => {
        h.value !== 1 / 0 && ($.value = (/* @__PURE__ */ new Date()).getTime(), W = setTimeout(() => {
          var Z, Q;
          (Q = (Z = o.toast).onAutoClose) == null || Q.call(Z, o.toast), ge();
        }, h.value));
      };
      o.expanded || o.interacting || me.value ? P() : N(), u(() => {
        clearTimeout(W);
      });
    }), rt(() => o.toast.delete, (u) => {
      var W, P;
      u !== void 0 && u && (ge(), (P = (W = o.toast).onDismiss) == null || P.call(W, o.toast));
    }, { deep: !0 });
    function Ke() {
      d.value = !1, r.value = null, R.value = null;
    }
    return (u, W) => {
      var P, N, Z, Q, xe, be, ve, Se, qe, ae, Ze, dt, ct, et, tt, ot, pt, v, b, k, A, D, K, ne, se, he, Be;
      return p(), E("li", {
        tabindex: "0",
        ref_key: "toastRef",
        ref: w,
        class: z(s(Fe)(o.class, pe.value, (P = u.classes) == null ? void 0 : P.toast, (N = u.toast.classes) == null ? void 0 : N.toast, (Z = u.classes) == null ? void 0 : Z[G.value], (xe = (Q = u.toast) == null ? void 0 : Q.classes) == null ? void 0 : xe[G.value])),
        "data-sonner-toast": "",
        "data-rich-colors": u.toast.richColors ?? u.defaultRichColors,
        "data-styled": !(u.toast.component || (be = u.toast) != null && be.unstyled || u.unstyled),
        "data-mounted": i.value,
        "data-promise": !!u.toast.promise,
        "data-swiped": y.value,
        "data-removed": n.value,
        "data-visible": V.value,
        "data-y-position": Le.value,
        "data-x-position": ee.value,
        "data-index": u.index,
        "data-front": M.value,
        "data-swiping": d.value,
        "data-dismissible": F.value,
        "data-type": G.value,
        "data-invert": u.toast.invert || u.invert,
        "data-swipe-out": g.value,
        "data-swipe-direction": l.value,
        "data-expanded": !!(u.expanded || u.expandByDefault && i.value),
        "data-testid": u.toast.testId,
        style: nt({
          "--index": u.index,
          "--toasts-before": u.index,
          "--z-index": u.toasts.length - u.index,
          "--offset": `${n.value ? B.value : fe.value}px`,
          "--initial-height": u.expandByDefault ? "auto" : `${q.value}px`,
          ...u.style,
          ...o.toast.style
        }),
        onDragend: Ke,
        onPointerdown: Ne,
        onPointerup: De,
        onPointermove: te
      }, [X.value && !u.toast.component && G.value !== "loading" ? (p(), E("button", {
        key: 0,
        "aria-label": u.closeButtonAriaLabel || "Close toast",
        "data-disabled": de.value,
        "data-close-button": "true",
        "data-close-button-position": u.closeButtonPosition,
        class: z(s(Fe)((ve = u.classes) == null ? void 0 : ve.closeButton, (qe = (Se = u.toast) == null ? void 0 : Se.classes) == null ? void 0 : qe.closeButton)),
        onClick: we
      }, [(ae = u.icons) != null && ae.close ? (p(), _(He((Ze = u.icons) == null ? void 0 : Ze.close), { key: 0 })) : C(u.$slots, "close-icon", { key: 1 })], 10, bn)) : le("v-if", !0), u.toast.component ? (p(), _(He(u.toast.component), T({ key: 1 }, u.toast.componentProps, {
        onCloseToast: we,
        isPaused: u.$props.expanded || u.$props.interacting || s(me)
      }), null, 16, ["isPaused"])) : (p(), E(ue, { key: 2 }, [
        G.value !== "default" || u.toast.icon || u.toast.promise ? (p(), E("div", {
          key: 0,
          "data-icon": "",
          class: z(s(Fe)((dt = u.classes) == null ? void 0 : dt.icon, (et = (ct = u.toast) == null ? void 0 : ct.classes) == null ? void 0 : et.icon))
        }, [u.toast.icon ? (p(), _(He(u.toast.icon), { key: 0 })) : (p(), E(ue, { key: 1 }, [G.value === "loading" ? C(u.$slots, "loading-icon", { key: 0 }) : G.value === "success" ? C(u.$slots, "success-icon", { key: 1 }) : G.value === "error" ? C(u.$slots, "error-icon", { key: 2 }) : G.value === "warning" ? C(u.$slots, "warning-icon", { key: 3 }) : G.value === "info" ? C(u.$slots, "info-icon", { key: 4 }) : le("v-if", !0)], 64))], 2)) : le("v-if", !0),
        I("div", {
          "data-content": "",
          class: z(s(Fe)((tt = u.classes) == null ? void 0 : tt.content, (pt = (ot = u.toast) == null ? void 0 : ot.classes) == null ? void 0 : pt.content))
        }, [I("div", {
          "data-title": "",
          class: z(s(Fe)((v = u.classes) == null ? void 0 : v.title, (b = u.toast.classes) == null ? void 0 : b.title))
        }, [ie.value ? (p(), _(He(u.toast.title), ce(T({ key: 0 }, u.toast.componentProps)), null, 16)) : (p(), E(ue, { key: 1 }, [oe(U(u.toast.title), 1)], 64))], 2), u.toast.description ? (p(), E("div", {
          key: 0,
          "data-description": "",
          class: z(s(Fe)(u.descriptionClass, Je.value, (k = u.classes) == null ? void 0 : k.description, (A = u.toast.classes) == null ? void 0 : A.description))
        }, [je.value ? (p(), _(He(u.toast.description), ce(T({ key: 0 }, u.toast.componentProps)), null, 16)) : (p(), E(ue, { key: 1 }, [oe(U(u.toast.description), 1)], 64))], 2)) : le("v-if", !0)], 2),
        u.toast.cancel ? (p(), E("button", {
          key: 1,
          style: nt(u.toast.cancelButtonStyle || u.cancelButtonStyle),
          class: z(s(Fe)((D = u.classes) == null ? void 0 : D.cancelButton, (K = u.toast.classes) == null ? void 0 : K.cancelButton)),
          "data-button": "",
          "data-cancel": "",
          onClick: W[0] || (W[0] = (Pe) => {
            var Te, Ce;
            s(ft)(u.toast.cancel) && F.value && ((Ce = (Te = u.toast.cancel).onClick) == null || Ce.call(Te, Pe), ge());
          })
        }, U(s(ft)(u.toast.cancel) ? (ne = u.toast.cancel) == null ? void 0 : ne.label : u.toast.cancel), 7)) : le("v-if", !0),
        u.toast.action ? (p(), E("button", {
          key: 2,
          style: nt(u.toast.actionButtonStyle || u.actionButtonStyle),
          class: z(s(Fe)((se = u.classes) == null ? void 0 : se.actionButton, (he = u.toast.classes) == null ? void 0 : he.actionButton)),
          "data-button": "",
          "data-action": "",
          onClick: W[1] || (W[1] = (Pe) => {
            var Te, Ce;
            s(ft)(u.toast.action) && ((Ce = (Te = u.toast.action).onClick) == null || Ce.call(Te, Pe), !Pe.defaultPrevented && ge());
          })
        }, U(s(ft)(u.toast.action) ? (Be = u.toast.action) == null ? void 0 : Be.label : u.toast.action), 7)) : le("v-if", !0)
      ], 64))], 46, yn);
    };
  }
}), kn = Cn, ut = (e, t) => {
  const o = e.__vccOpts || e;
  for (const [a, r] of t) o[a] = r;
  return o;
};
const _n = {}, wn = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "12",
  height: "12",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stoke-width": "1.5",
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
function xn(e, t) {
  return p(), E("svg", wn, t[0] || (t[0] = [I("line", {
    x1: "18",
    y1: "6",
    x2: "6",
    y2: "18"
  }, null, -1), I("line", {
    x1: "6",
    y1: "6",
    x2: "18",
    y2: "18"
  }, null, -1)]));
}
var Sn = /* @__PURE__ */ ut(_n, [["render", xn]]);
const qn = ["data-visible"], Bn = { class: "sonner-spinner" };
var On = /* @__PURE__ */ J({
  __name: "Loader",
  props: { visible: { type: Boolean } },
  setup(e) {
    const t = Array(12).fill(0);
    return (o, a) => (p(), E("div", {
      class: "sonner-loading-wrapper",
      "data-visible": o.visible
    }, [I("div", Bn, [(p(!0), E(ue, null, Ye(s(t), (r) => (p(), E("div", {
      key: `spinner-bar-${r}`,
      class: "sonner-loading-bar"
    }))), 128))])], 8, qn));
  }
}), $n = On;
const An = {}, Ln = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 20 20",
  fill: "currentColor",
  height: "20",
  width: "20"
};
function En(e, t) {
  return p(), E("svg", Ln, t[0] || (t[0] = [I("path", {
    "fill-rule": "evenodd",
    d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
    "clip-rule": "evenodd"
  }, null, -1)]));
}
var Mn = /* @__PURE__ */ ut(An, [["render", En]]);
const In = {}, jn = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 20 20",
  fill: "currentColor",
  height: "20",
  width: "20"
};
function Dn(e, t) {
  return p(), E("svg", jn, t[0] || (t[0] = [I("path", {
    "fill-rule": "evenodd",
    d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
    "clip-rule": "evenodd"
  }, null, -1)]));
}
var Pn = /* @__PURE__ */ ut(In, [["render", Dn]]);
const Tn = {}, Fn = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "currentColor",
  height: "20",
  width: "20"
};
function Hn(e, t) {
  return p(), E("svg", Fn, t[0] || (t[0] = [I("path", {
    "fill-rule": "evenodd",
    d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
    "clip-rule": "evenodd"
  }, null, -1)]));
}
var Rn = /* @__PURE__ */ ut(Tn, [["render", Hn]]);
const zn = {}, Vn = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 20 20",
  fill: "currentColor",
  height: "20",
  width: "20"
};
function Wn(e, t) {
  return p(), E("svg", Vn, t[0] || (t[0] = [I("path", {
    "fill-rule": "evenodd",
    d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
    "clip-rule": "evenodd"
  }, null, -1)]));
}
var Nn = /* @__PURE__ */ ut(zn, [["render", Wn]]);
const Kn = ["aria-label"], Un = [
  "data-sonner-theme",
  "dir",
  "data-theme",
  "data-rich-colors",
  "data-y-position",
  "data-x-position"
], Gn = typeof window < "u" && typeof document < "u";
function Zn() {
  if (typeof window > "u" || typeof document > "u") return "ltr";
  const e = document.documentElement.getAttribute("dir");
  return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var Xn = /* @__PURE__ */ J({
  name: "Toaster",
  inheritAttrs: !1,
  __name: "Toaster",
  props: {
    id: {},
    invert: {
      type: Boolean,
      default: !1
    },
    theme: { default: "light" },
    position: { default: "bottom-right" },
    closeButtonPosition: { default: "top-left" },
    hotkey: { default: () => ["altKey", "KeyT"] },
    richColors: {
      type: Boolean,
      default: !1
    },
    expand: {
      type: Boolean,
      default: !1
    },
    duration: {},
    gap: { default: fn },
    visibleToasts: { default: cn },
    closeButton: {
      type: Boolean,
      default: !1
    },
    toastOptions: { default: () => ({}) },
    class: { default: "" },
    style: {},
    offset: { default: no },
    mobileOffset: { default: io },
    dir: { default: "auto" },
    swipeDirections: {},
    icons: {},
    containerAriaLabel: { default: "Notifications" }
  },
  setup(e) {
    const t = e, o = Yo(), a = S([]), r = L(() => t.id ? a.value.filter((f) => f.toasterId === t.id) : a.value.filter((f) => !f.toasterId));
    function l(f, $) {
      return r.value.filter((x) => !x.position && $ === 0 || x.position === f);
    }
    const i = L(() => {
      const f = r.value.filter(($) => $.position).map(($) => $.position);
      return f.length > 0 ? Array.from(new Set([t.position].concat(f))) : [t.position];
    }), n = L(() => {
      const f = {};
      return i.value.forEach(($) => {
        f[$] = a.value.filter((x) => x.position === $);
      }), f;
    }), d = S([]), g = S({}), y = S(!1);
    Me(() => {
      i.value.forEach((f) => {
        f in g.value || (g.value[f] = !1);
      });
    });
    const B = S(t.theme !== "system" ? t.theme : typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), q = S(null), h = S(null), O = S(!1), w = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
    function M(f) {
      var $;
      ($ = a.value.find((x) => x.id === f.id)) != null && $.delete || re.dismiss(f.id), a.value = a.value.filter(({ id: x }) => x !== f.id), setTimeout(() => {
        a.value.find((x) => x.id === f.id) || (d.value = d.value.filter((x) => x.toastId !== f.id));
      }, ro + 50);
    }
    function V(f) {
      var $, x;
      O.value && !((x = ($ = f.currentTarget) == null ? void 0 : $.contains) != null && x.call($, f.relatedTarget)) && (O.value = !1, h.value && (h.value.focus({ preventScroll: !0 }), h.value = null));
    }
    function G(f) {
      f.target instanceof HTMLElement && f.target.dataset.dismissible === "false" || O.value || (O.value = !0, h.value = f.relatedTarget);
    }
    function F(f) {
      f.target && f.target instanceof HTMLElement && f.target.dataset.dismissible === "false" || (y.value = !0);
    }
    Me((f) => {
      const $ = re.subscribe((x) => {
        if (x.dismiss) {
          requestAnimationFrame(() => {
            a.value = a.value.map((R) => R.id === x.id ? {
              ...R,
              delete: !0
            } : R);
          });
          return;
        }
        Oe(() => {
          const R = a.value.findIndex((j) => j.id === x.id);
          R !== -1 ? a.value = [
            ...a.value.slice(0, R),
            {
              ...a.value[R],
              ...x
            },
            ...a.value.slice(R + 1)
          ] : a.value = [x, ...a.value];
        });
      });
      f($);
    }), Me((f) => {
      if (typeof window > "u") return;
      if (t.theme !== "system") {
        B.value = t.theme;
        return;
      }
      const $ = window.matchMedia("(prefers-color-scheme: dark)"), x = (j) => {
        B.value = j ? "dark" : "light";
      };
      x($.matches);
      const R = (j) => {
        x(j.matches);
      };
      try {
        $.addEventListener("change", R);
      } catch {
        $.addListener(R);
      }
      f(() => {
        try {
          $.removeEventListener("change", R);
        } catch {
          $.removeListener(R);
        }
      });
    }), Me(() => {
      q.value && h.value && (h.value.focus({ preventScroll: !0 }), h.value = null, O.value = !1);
    }), Me(() => {
      a.value.length <= 1 && Object.keys(g.value).forEach((f) => {
        g.value[f] = !1;
      });
    }), Me((f) => {
      function $(x) {
        const R = t.hotkey.every((ee) => x[ee] || x.code === ee), j = Array.isArray(q.value) ? q.value[0] : q.value;
        R && (i.value.forEach((ee) => {
          g.value[ee] = !0;
        }), j == null || j.focus());
        const Le = document.activeElement === q.value || (j == null ? void 0 : j.contains(document.activeElement));
        x.code === "Escape" && Le && i.value.forEach((ee) => {
          g.value[ee] = !1;
        });
      }
      Gn && (document.addEventListener("keydown", $), f(() => {
        document.removeEventListener("keydown", $);
      }));
    });
    function pe(f) {
      const $ = f.currentTarget, x = $.getAttribute("data-y-position") + "-" + $.getAttribute("data-x-position");
      g.value[x] = !0;
    }
    function Je(f) {
      if (!y.value) {
        const $ = f.currentTarget, x = $.getAttribute("data-y-position") + "-" + $.getAttribute("data-x-position");
        g.value[x] = !1;
      }
    }
    function Ae() {
      Object.keys(g.value).forEach((f) => {
        g.value[f] = !1;
      });
    }
    function _e() {
      y.value = !1;
    }
    function fe(f) {
      d.value = f;
    }
    function X(f) {
      const $ = d.value.findIndex((x) => x.toastId === f.toastId);
      if ($ !== -1) d.value[$] = f;
      else {
        const x = d.value.findIndex((R) => R.position === f.position);
        x !== -1 ? d.value.splice(x, 0, f) : d.value.unshift(f);
      }
    }
    return (f, $) => (p(), E(ue, null, [le(" Remove item from normal navigation flow, only available via hotkey "), I("section", {
      "aria-label": `${f.containerAriaLabel} ${s(w)}`,
      tabIndex: -1,
      "aria-live": "polite",
      "aria-relevant": "additions text",
      "aria-atomic": "false"
    }, [(p(!0), E(ue, null, Ye(i.value, (x, R) => {
      var j;
      return p(), E("ol", T({
        key: x,
        ref_for: !0,
        ref_key: "listRef",
        ref: q,
        "data-sonner-toaster": "",
        "data-sonner-theme": B.value,
        class: t.class,
        dir: f.dir === "auto" ? Zn() : f.dir,
        tabIndex: -1,
        "data-theme": f.theme,
        "data-rich-colors": f.richColors,
        "data-y-position": x.split("-")[0],
        "data-x-position": x.split("-")[1],
        style: {
          "--front-toast-height": `${((j = d.value[0]) == null ? void 0 : j.height) || 0}px`,
          "--width": `${s(pn)}px`,
          "--gap": `${f.gap}px`,
          ...f.style,
          ...s(o).style,
          ...s(hn)(f.offset, f.mobileOffset)
        }
      }, { ref_for: !0 }, f.$attrs, {
        onBlur: V,
        onFocus: G,
        onMouseenter: pe,
        onMousemove: pe,
        onMouseleave: Je,
        onDragend: Ae,
        onPointerdown: F,
        onPointerup: _e
      }), [(p(!0), E(ue, null, Ye(l(x, R), (Le, ee) => {
        var ie, je, me, de, ge, we, Ne, De, te, Ke, u;
        return p(), _(kn, {
          key: Le.id,
          heights: d.value,
          icons: f.icons,
          index: ee,
          toast: Le,
          defaultRichColors: f.richColors,
          duration: ((ie = f.toastOptions) == null ? void 0 : ie.duration) ?? f.duration,
          class: z(((je = f.toastOptions) == null ? void 0 : je.class) ?? ""),
          descriptionClass: (me = f.toastOptions) == null ? void 0 : me.descriptionClass,
          invert: f.invert,
          visibleToasts: f.visibleToasts,
          closeButton: ((de = f.toastOptions) == null ? void 0 : de.closeButton) ?? f.closeButton,
          interacting: y.value,
          position: x,
          closeButtonPosition: ((ge = f.toastOptions) == null ? void 0 : ge.closeButtonPosition) ?? f.closeButtonPosition,
          style: nt((we = f.toastOptions) == null ? void 0 : we.style),
          unstyled: (Ne = f.toastOptions) == null ? void 0 : Ne.unstyled,
          classes: (De = f.toastOptions) == null ? void 0 : De.classes,
          cancelButtonStyle: (te = f.toastOptions) == null ? void 0 : te.cancelButtonStyle,
          actionButtonStyle: (Ke = f.toastOptions) == null ? void 0 : Ke.actionButtonStyle,
          "close-button-aria-label": (u = f.toastOptions) == null ? void 0 : u.closeButtonAriaLabel,
          toasts: n.value[x],
          expandByDefault: f.expand,
          gap: f.gap,
          expanded: g.value[x] || !1,
          swipeDirections: t.swipeDirections,
          "onUpdate:heights": fe,
          "onUpdate:height": X,
          onRemoveToast: M
        }, {
          "close-icon": c(() => [C(f.$slots, "close-icon", {}, () => [m(Sn)])]),
          "loading-icon": c(() => [C(f.$slots, "loading-icon", {}, () => [m($n, { visible: Le.type === "loading" }, null, 8, ["visible"])])]),
          "success-icon": c(() => [C(f.$slots, "success-icon", {}, () => [m(Mn)])]),
          "error-icon": c(() => [C(f.$slots, "error-icon", {}, () => [m(Nn)])]),
          "warning-icon": c(() => [C(f.$slots, "warning-icon", {}, () => [m(Rn)])]),
          "info-icon": c(() => [C(f.$slots, "info-icon", {}, () => [m(Pn)])]),
          _: 2
        }, 1032, [
          "heights",
          "icons",
          "index",
          "toast",
          "defaultRichColors",
          "duration",
          "class",
          "descriptionClass",
          "invert",
          "visibleToasts",
          "closeButton",
          "interacting",
          "position",
          "closeButtonPosition",
          "style",
          "unstyled",
          "classes",
          "cancelButtonStyle",
          "actionButtonStyle",
          "close-button-aria-label",
          "toasts",
          "expandByDefault",
          "gap",
          "expanded",
          "swipeDirections"
        ]);
      }), 128))], 16, Un);
    }), 128))], 8, Kn)], 2112));
  }
}), Yn = Xn;
const Qn = {
  __name: "Sonner",
  props: {
    id: { type: String, required: !1 },
    invert: { type: Boolean, required: !1 },
    theme: { type: String, required: !1 },
    position: { type: String, required: !1 },
    closeButtonPosition: { type: String, required: !1 },
    hotkey: { type: Array, required: !1 },
    richColors: { type: Boolean, required: !1 },
    expand: { type: Boolean, required: !1 },
    duration: { type: Number, required: !1 },
    gap: { type: Number, required: !1 },
    visibleToasts: { type: Number, required: !1 },
    closeButton: { type: Boolean, required: !1 },
    toastOptions: { type: Object, required: !1 },
    class: { type: String, required: !1 },
    style: { type: Object, required: !1 },
    offset: { type: [Object, String, Number], required: !1 },
    mobileOffset: { type: [Object, String, Number], required: !1 },
    dir: { type: String, required: !1 },
    swipeDirections: { type: Array, required: !1 },
    icons: { type: Object, required: !1 },
    containerAriaLabel: { type: String, required: !1 }
  },
  setup(e) {
    const t = e, o = ye(t, "class", "toastOptions");
    return (a, r) => (p(), _(s(Yn), T({
      class: s(H)("toaster group", t.class),
      style: {
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius)",
        "--gray2": "hsl(var(--popover) / 0.9)",
        "--gray3": "var(--border)",
        "--gray4": "var(--border)",
        "--gray5": "var(--border)",
        "--gray12": "var(--popover-foreground)"
      },
      "toast-options": t.toastOptions ?? { classes: { toast: "rounded-2xl" } }
    }, s(o)), {
      "success-icon": c(() => [
        m(s(Ee), {
          icon: s(_a),
          "stroke-width": 2,
          class: "size-4"
        }, null, 8, ["icon"])
      ]),
      "info-icon": c(() => [
        m(s(Ee), {
          icon: s(qa),
          "stroke-width": 2,
          class: "size-4"
        }, null, 8, ["icon"])
      ]),
      "warning-icon": c(() => [
        m(s(Ee), {
          icon: s(to),
          "stroke-width": 2,
          class: "size-4"
        }, null, 8, ["icon"])
      ]),
      "error-icon": c(() => [
        m(s(Ee), {
          icon: s(ka),
          "stroke-width": 2,
          class: "size-4"
        }, null, 8, ["icon"])
      ]),
      "loading-icon": c(() => [
        I("div", null, [
          m(s(Ee), {
            icon: s(hs),
            "stroke-width": 2,
            class: "size-4 animate-spin"
          }, null, 8, ["icon"])
        ])
      ]),
      "close-icon": c(() => [
        m(s(Ee), {
          icon: s(Qo),
          "stroke-width": 2,
          class: "size-4"
        }, null, 8, ["icon"])
      ]),
      _: 1
    }, 16, ["class", "toast-options"]));
  }
}, Jn = {
  __name: "AlertDialog",
  props: {
    open: { type: Boolean, required: !1 },
    defaultOpen: { type: Boolean, required: !1 },
    unmountOnHide: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const r = We(e, t);
    return (l, i) => (p(), _(s(Hs), T({ "data-slot": "alert-dialog" }, s(r)), {
      default: c((n) => [
        C(l.$slots, "default", ce($e(n)))
      ]),
      _: 3
    }, 16));
  }
}, ei = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "AlertDialogContent",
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
    size: { type: String, required: !1, default: "default" }
  },
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const o = e, a = t, r = ye(o, "class", "size"), l = We(r, a);
    return (i, n) => (p(), _(s(Ts), null, {
      default: c(() => [
        m(s(Ds), {
          "data-slot": "alert-dialog-overlay",
          class: "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/30 duration-100 supports-backdrop-filter:backdrop-blur-sm fixed inset-0 z-50"
        }),
        m(s(Es), T({
          "data-slot": "alert-dialog-content",
          "data-size": e.size
        }, { ...i.$attrs, ...s(l) }, {
          class: s(H)(
            "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/5 dark:ring-foreground/10 gap-6 rounded-4xl p-6 shadow-xl ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-md group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none",
            o.class
          )
        }), {
          default: c(() => [
            C(i.$slots, "default")
          ]),
          _: 3
        }, 16, ["data-size", "class"])
      ]),
      _: 3
    }));
  }
}), ti = {
  __name: "AlertDialogDescription",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, o = ye(t, "class");
    return (a, r) => (p(), _(s(Is), T({ "data-slot": "alert-dialog-description" }, s(o), {
      class: s(H)(
        "text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3",
        t.class
      )
    }), {
      default: c(() => [
        C(a.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, oi = {
  __name: "AlertDialogFooter",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "alert-dialog-footer",
      class: z(
        s(H)(
          "flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
          t.class
        )
      )
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, si = {
  __name: "AlertDialogHeader",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "alert-dialog-header",
      class: z(
        s(H)(
          "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]",
          t.class
        )
      )
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, ai = {
  __name: "AlertDialogMedia",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), E("div", {
      "data-slot": "alert-dialog-media",
      class: z(
        s(H)(
          "bg-muted mb-2 inline-flex size-16 items-center justify-center rounded-full sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*=size-])]:size-8",
          t.class
        )
      )
    }, [
      C(o.$slots, "default")
    ], 2));
  }
}, ni = {
  __name: "AlertDialogTitle",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, o = ye(t, "class");
    return (a, r) => (p(), _(s(zs), T({ "data-slot": "alert-dialog-title" }, s(o), {
      class: s(H)(
        "text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 font-heading",
        t.class
      )
    }), {
      default: c(() => [
        C(a.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Re = Qt({ demande: null }), ii = { error: 8e3, warning: 6e3 };
function Yi(e, t = "info") {
  (zt[t] || zt.info)(String(e ?? ""), { duration: ii[t] || 5e3 });
}
function Qi({ title: e, message: t = "", confirmLabel: o = "Confirmer", danger: a = !1 }) {
  var r;
  return (r = Re.demande) == null || r.repondre(!1), new Promise((l) => {
    let i = !1;
    Re.demande = {
      titre: e,
      texte: t,
      bouton: o,
      danger: a,
      repondre(n) {
        i || (i = !0, Re.demande = null, l(n));
      }
    };
  });
}
const ri = {
  __name: "Confirmation",
  setup(e) {
    const t = S(null);
    rt(() => Re.demande, (a) => {
      a && (t.value = a);
    });
    const o = (a) => {
      var r;
      a || (r = Re.demande) == null || r.repondre(!1);
    };
    return (a, r) => (p(), _(s(Jn), {
      open: !!s(Re).demande,
      "onUpdate:open": o
    }, {
      default: c(() => [
        m(s(ei), { id: "adm-confirmation" }, {
          default: c(() => [
            m(s(si), null, {
              default: c(() => {
                var l, i;
                return [
                  m(s(ai), {
                    class: z((l = t.value) != null && l.danger ? "bg-destructive/10 text-destructive" : "")
                  }, {
                    default: c(() => {
                      var n;
                      return [
                        m(Ie, {
                          icone: (n = t.value) != null && n.danger ? s(to) : s(Sa)
                        }, null, 8, ["icone"])
                      ];
                    }),
                    _: 1
                  }, 8, ["class"]),
                  m(s(ni), null, {
                    default: c(() => {
                      var n;
                      return [
                        oe(U((n = t.value) == null ? void 0 : n.titre), 1)
                      ];
                    }),
                    _: 1
                  }),
                  m(s(ti), {
                    class: z((i = t.value) != null && i.texte ? "text-pretty" : "sr-only")
                  }, {
                    default: c(() => {
                      var n, d;
                      return [
                        oe(U(((n = t.value) == null ? void 0 : n.texte) || ((d = t.value) == null ? void 0 : d.titre)), 1)
                      ];
                    }),
                    _: 1
                  }, 8, ["class"])
                ];
              }),
              _: 1
            }),
            m(s(oi), null, {
              default: c(() => {
                var l;
                return [
                  m(s(St), {
                    variant: "outline",
                    "data-reponse": "non",
                    onClick: r[0] || (r[0] = (i) => {
                      var n;
                      return (n = s(Re).demande) == null ? void 0 : n.repondre(!1);
                    })
                  }, {
                    default: c(() => [...r[2] || (r[2] = [
                      oe("Annuler", -1)
                    ])]),
                    _: 1
                  }),
                  m(s(St), {
                    variant: (l = t.value) != null && l.danger ? "destructive" : "default",
                    "data-reponse": "oui",
                    onClick: r[1] || (r[1] = (i) => {
                      var n;
                      return (n = s(Re).demande) == null ? void 0 : n.repondre(!0);
                    })
                  }, {
                    default: c(() => {
                      var i;
                      return [
                        oe(U((i = t.value) == null ? void 0 : i.bouton), 1)
                      ];
                    }),
                    _: 1
                  }, 8, ["variant"])
                ];
              }),
              _: 1
            })
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["open"]));
  }
}, li = {
  __name: "Command",
  props: {
    modelValue: { type: null, required: !1, default: "" },
    defaultValue: { type: null, required: !1 },
    multiple: { type: Boolean, required: !1 },
    max: { type: Number, required: !1 },
    orientation: { type: String, required: !1 },
    dir: { type: String, required: !1 },
    disabled: { type: Boolean, required: !1 },
    selectionBehavior: { type: String, required: !1 },
    highlightOnHover: { type: Boolean, required: !1, default: !0 },
    loop: { type: Boolean, required: !1 },
    by: { type: [String, Function], required: !1 },
    keepFocusOnValueChange: { type: Boolean, required: !1 },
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
  emits: [
    "update:modelValue",
    "highlight",
    "entryFocus",
    "leave",
    "invalid"
  ],
  setup(e, { emit: t }) {
    const o = e, a = t, r = ye(o, "class"), l = We(r, a), i = S(/* @__PURE__ */ new Map()), n = S(/* @__PURE__ */ new Map()), { contains: d } = Bs({ sensitivity: "base" }), g = Qt({
      search: "",
      filtered: {
        /** The count of all visible items. */
        count: 0,
        /** Map from visible item id to its search score. */
        items: /* @__PURE__ */ new Map(),
        /** Set of groups with at least one visible item. */
        groups: /* @__PURE__ */ new Set()
      }
    });
    function y() {
      if (!g.search) {
        g.filtered.count = i.value.size;
        return;
      }
      g.filtered.groups = /* @__PURE__ */ new Set();
      let B = 0;
      for (const [q, h] of i.value) {
        const O = d(h, g.search);
        g.filtered.items.set(q, O ? 1 : 0), O && B++;
      }
      for (const [q, h] of n.value)
        for (const O of h)
          if (g.filtered.items.get(O) > 0) {
            g.filtered.groups.add(q);
            break;
          }
      g.filtered.count = B;
    }
    return rt(
      () => g.search,
      () => {
        y();
      }
    ), vi({ allItems: i, allGroups: n, filterState: g }), (B, q) => (p(), _(s(Zs), T({ "data-slot": "command" }, s(l), {
      class: s(H)(
        "bg-popover text-popover-foreground rounded-4xl p-1 flex size-full flex-col overflow-hidden",
        o.class
      )
    }), {
      default: c(() => [
        C(B.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, ui = {
  __name: "CommandEmpty",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, o = ye(t, "class"), { filterState: a } = _t(), r = L(
      () => !!a.search && a.filtered.count === 0
    );
    return (l, i) => r.value ? (p(), _(s(ke), T({
      key: 0,
      "data-slot": "command-empty"
    }, s(o), {
      class: s(H)("py-6 text-center text-sm", t.class)
    }), {
      default: c(() => [
        C(l.$slots, "default")
      ]),
      _: 3
    }, 16, ["class"])) : le("", !0);
  }
}, di = {
  __name: "CommandGroup",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    heading: { type: String, required: !1 }
  },
  setup(e) {
    const t = e, o = ye(t, "class"), { allGroups: a, filterState: r } = _t(), l = Ge(), i = L(
      () => r.search ? r.filtered.groups.has(l) : !0
    );
    return yi({ id: l }), ze(() => {
      a.value.has(l) || a.value.set(l, /* @__PURE__ */ new Set());
    }), At(() => {
      a.value.delete(l);
    }), (n, d) => (p(), _(s(sa), T(s(o), {
      id: s(l),
      "data-slot": "command-group",
      class: s(H)(
        "text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1.5 **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium",
        t.class
      ),
      hidden: i.value ? void 0 : !0
    }), {
      default: c(() => [
        e.heading ? (p(), _(s(na), {
          key: 0,
          "data-slot": "command-group-heading"
        }, {
          default: c(() => [
            oe(U(e.heading), 1)
          ]),
          _: 1
        })) : le("", !0),
        C(n.$slots, "default")
      ]),
      _: 3
    }, 16, ["id", "class", "hidden"]));
  }
}, ci = {
  "data-slot": "command-input-wrapper",
  class: "p-1 pb-0"
}, pi = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "CommandInput",
  props: {
    modelValue: { type: String, required: !1 },
    autoFocus: { type: Boolean, required: !1 },
    disabled: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, o = ye(t, "class"), a = Jt(o), { filterState: r } = _t();
    return (l, i) => (p(), E("div", ci, [
      m(s(ts), { class: "bg-input/50 h-9" }, {
        default: c(() => [
          m(s(Js), T({ ...s(a), ...l.$attrs }, {
            modelValue: s(r).search,
            "onUpdate:modelValue": i[0] || (i[0] = (n) => s(r).search = n),
            "data-slot": "command-input",
            "auto-focus": "",
            class: s(H)(
              "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
              t.class
            )
          }), null, 16, ["modelValue", "class"]),
          m(s(Jo), null, {
            default: c(() => [
              m(s(Ee), {
                icon: s(es),
                "stroke-width": 2,
                class: "size-4 shrink-0 opacity-50"
              }, null, 8, ["icon"])
            ]),
            _: 1
          })
        ]),
        _: 1
      })
    ]));
  }
}), fi = {
  __name: "CommandItem",
  props: {
    value: { type: null, required: !0 },
    disabled: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  emits: ["select"],
  setup(e, { emit: t }) {
    const o = e, a = t, r = ye(o, "class"), l = We(r, a), i = Ge(), { filterState: n, allItems: d, allGroups: g } = _t(), y = hi(), B = L(() => {
      if (n.search) {
        const O = n.filtered.items.get(i);
        return O === void 0 ? !0 : O > 0;
      } else
        return !0;
    }), q = S(), h = os(q);
    return ze(() => {
      var w, M;
      if (!(h.value instanceof HTMLElement)) return;
      d.value.set(
        i,
        h.value.textContent ?? ((w = o.value) == null ? void 0 : w.toString()) ?? ""
      );
      const O = y == null ? void 0 : y.id;
      O && (g.value.has(O) ? (M = g.value.get(O)) == null || M.add(i) : g.value.set(O, /* @__PURE__ */ new Set([i])));
    }), At(() => {
      d.value.delete(i);
    }), (O, w) => B.value ? (p(), _(s(ua), T({ key: 0 }, s(l), {
      id: s(i),
      ref_key: "itemRef",
      ref: q,
      "data-slot": "command-item",
      class: s(H)(
        "data-highlighted:bg-muted data-highlighted:text-foreground data-highlighted:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium outline-hidden select-none in-data-[slot=dialog-content]:rounded-3xl [&_svg:not([class*=size-])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        o.class
      ),
      onSelect: w[0] || (w[0] = () => {
        s(n).search = "";
      })
    }), {
      default: c(() => [
        C(O.$slots, "default"),
        m(s(Ee), {
          icon: s(eo),
          "stroke-width": 2,
          class: "ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100"
        }, null, 8, ["icon"])
      ]),
      _: 3
    }, 16, ["id", "class"])) : le("", !0);
  }
}, mi = { role: "presentation" }, gi = {
  __name: "CommandList",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e, o = ye(t, "class"), a = Jt(o);
    return (r, l) => (p(), _(s(Ys), T({ "data-slot": "command-list" }, s(a), {
      class: s(H)(
        "no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto",
        t.class
      )
    }), {
      default: c(() => [
        I("div", mi, [
          C(r.$slots, "default")
        ])
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, [_t, vi] = Lt("Command"), [hi, yi] = Lt("CommandGroup"), bi = {
  __name: "Popover",
  props: {
    defaultOpen: { type: Boolean, required: !1 },
    open: { type: Boolean, required: !1 },
    modal: { type: Boolean, required: !1 },
    unmountOnHide: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const r = We(e, t);
    return (l, i) => (p(), _(s(pa), T({ "data-slot": "popover" }, s(r)), {
      default: c((n) => [
        C(l.$slots, "default", ce($e(n)))
      ]),
      _: 3
    }, 16));
  }
}, Ci = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "PopoverContent",
  props: {
    forceMount: { type: Boolean, required: !1 },
    memoDependencies: { type: Array, required: !1 },
    side: { type: null, required: !1 },
    sideOffset: { type: Number, required: !1, default: 4 },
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
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const o = e, a = t, r = ye(o, "class"), l = We(r, a);
    return (i, n) => (p(), _(s(ya), null, {
      default: c(() => [
        m(s(va), T({ "data-slot": "popover-content" }, { ...i.$attrs, ...s(l) }, {
          class: s(H)(
            "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/5 dark:ring-foreground/10 flex flex-col gap-4 rounded-3xl p-4 text-sm shadow-lg ring-1 duration-100 z-50 w-72 max-w-(--reka-popover-content-available-width) origin-(--reka-popover-content-transform-origin) outline-hidden",
            o.class
          )
        }), {
          default: c(() => [
            C(i.$slots, "default")
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), ki = {
  __name: "PopoverTrigger",
  props: {
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 }
  },
  setup(e) {
    const t = e;
    return (o, a) => (p(), _(s(Ca), T({ "data-slot": "popover-trigger" }, t), {
      default: c(() => [
        C(o.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
}, _i = ["src"], wi = { class: "grid min-w-0 flex-1 leading-tight" }, xi = { class: "truncate font-medium" }, Si = { class: "flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-[0.65rem] font-semibold text-muted-foreground" }, qi = { class: "truncate" }, Bi = {
  __name: "ChoixEspace",
  props: {
    nom: { type: String, default: "" },
    logo: { type: String, default: "" }
  },
  emits: ["change"],
  setup(e, { emit: t }) {
    const o = e, a = t, { store: r, api: l } = kt("contexte"), i = S([]), n = S(!1), d = S(r.city), g = S(!0), y = L(() => {
      var w;
      return o.nom || ((w = i.value.find((M) => M.value === d.value)) == null ? void 0 : w.label) || d.value || "Aucun espace";
    }), B = L(() => i.value.length > 1);
    async function q() {
      let w = [];
      try {
        w = await l.getAvailableCities();
      } catch (M) {
        console.warn("[administration] espaces", M);
      }
      w.length || (w = r.villes.filter((M) => M !== "global").map((M) => ({ value: M, label: M }))), i.value = w;
    }
    function h(w) {
      n.value = !1, w && w !== r.city && a("change", w);
    }
    let O = null;
    return ze(() => {
      q(), O = r.subscribe(() => {
        d.value = r.city, g.value = !0;
      });
    }), Ct(() => O == null ? void 0 : O()), (w, M) => (p(), _(s(ht), null, {
      default: c(() => [
        m(s(bt), null, {
          default: c(() => [
            m(s(bi), {
              open: n.value,
              "onUpdate:open": M[1] || (M[1] = (V) => n.value = V)
            }, {
              default: c(() => [
                m(s(ki), {
                  "as-child": "",
                  disabled: !B.value
                }, {
                  default: c(() => [
                    m(s(yt), {
                      size: "lg",
                      variant: "outline",
                      class: "h-14 gap-3 px-2.5 data-[state=open]:bg-sidebar-accent disabled:opacity-100",
                      "aria-label": B.value ? `Espace ${y.value}. Changer d'espace` : `Espace ${y.value}`
                    }, {
                      default: c(() => [
                        I("span", {
                          class: z(["flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-semibold", e.logo && g.value ? "bg-white p-1 ring-1 ring-foreground/10" : "bg-sidebar-primary text-sidebar-primary-foreground"])
                        }, [
                          e.logo && g.value ? (p(), E("img", {
                            key: 0,
                            src: e.logo,
                            alt: "",
                            class: "size-full object-contain",
                            onError: M[0] || (M[0] = (V) => g.value = !1)
                          }, null, 40, _i)) : (p(), E(ue, { key: 1 }, [
                            oe(U(s(Mt)(y.value)), 1)
                          ], 64))
                        ], 2),
                        I("span", wi, [
                          M[2] || (M[2] = I("span", { class: "text-xs text-sidebar-foreground/60" }, "Espace", -1)),
                          I("span", xi, U(y.value), 1)
                        ]),
                        B.value ? (p(), _(Ie, {
                          key: 0,
                          icone: s(ao),
                          class: "ml-auto text-sidebar-foreground/60"
                        }, null, 8, ["icone"])) : le("", !0)
                      ]),
                      _: 1
                    }, 8, ["aria-label"])
                  ]),
                  _: 1
                }, 8, ["disabled"]),
                m(s(Ci), {
                  align: "start",
                  "side-offset": 6,
                  class: "w-(--reka-popover-trigger-width) min-w-64 p-0"
                }, {
                  default: c(() => [
                    m(s(li), {
                      "model-value": d.value,
                      "onUpdate:modelValue": h
                    }, {
                      default: c(() => [
                        i.value.length > 6 ? (p(), _(s(pi), {
                          key: 0,
                          placeholder: "Chercher un espace",
                          "aria-label": "Chercher un espace"
                        })) : le("", !0),
                        m(s(gi), null, {
                          default: c(() => [
                            m(s(ui), null, {
                              default: c(() => [...M[3] || (M[3] = [
                                oe("Aucun espace ne porte ce nom.", -1)
                              ])]),
                              _: 1
                            }),
                            m(s(di), { heading: "Vos espaces" }, {
                              default: c(() => [
                                (p(!0), E(ue, null, Ye(i.value, (V) => (p(), _(s(fi), {
                                  key: V.value,
                                  value: V.value,
                                  class: "[&>svg:last-child]:hidden"
                                }, {
                                  default: c(() => [
                                    I("span", Si, U(s(Mt)(V.label)), 1),
                                    I("span", qi, U(V.label), 1),
                                    V.value === d.value ? (p(), _(Ie, {
                                      key: 0,
                                      icone: s(eo),
                                      class: "ml-auto"
                                    }, null, 8, ["icone"])) : le("", !0)
                                  ]),
                                  _: 2
                                }, 1032, ["value"]))), 128))
                              ]),
                              _: 1
                            })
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
            }, 8, ["open"])
          ]),
          _: 1
        })
      ]),
      _: 1
    }));
  }
}, lo = [
  {
    titre: "Modules",
    pages: [
      { section: "contributions", libelle: "Contributions", icone: ys, module: "carte" },
      { section: "participer", libelle: "Signalement", icone: Aa, module: "participer" },
      { section: "travaux", libelle: "Travaux", icone: xa, module: "travaux", role: "admin" },
      { section: "diagnostic", libelle: "Diagnostic terrain", icone: Ia, module: "diagnostic", role: "admin" }
    ]
  },
  {
    titre: "Espace",
    pages: [
      { section: "utilisateurs", libelle: "Utilisateurs", icone: cs, role: "admin" },
      { section: "structure", libelle: "Structure", icone: Ea, role: "admin" }
    ]
  },
  {
    titre: "Toutes les villes",
    pages: [
      { section: "villes", libelle: "Villes", icone: wa, role: "global" },
      { section: "modules", libelle: "Modules", icone: Ma, role: "global" },
      { section: "referencement", libelle: "Référencement", icone: ja, role: "global" }
    ]
  }
], Oi = {
  carte: "bg-module-carte/10 text-module-carte",
  participer: "bg-module-participer/10 text-module-participer",
  travaux: "bg-module-travaux/10 text-module-travaux",
  diagnostic: "bg-module-diagnostic/10 text-module-diagnostic"
};
function $i(e) {
  const t = (o) => !o.role || (o.role === "admin" ? e.isAdmin : e.isGlobalAdmin);
  return lo.map((o) => ({ ...o, pages: o.pages.filter(t) })).filter((o) => o.pages.length);
}
function uo(e) {
  const t = e === "categories" ? "contributions" : e;
  return lo.flatMap((o) => o.pages).find((o) => o.section === t) || null;
}
function Ai(e) {
  return e.isGlobalAdmin ? "Super administrateur" : e.isAdmin ? "Administrateur" : "Contributeur";
}
const Li = { class: "grid min-w-0 flex-1 leading-tight" }, Ei = { class: "truncate font-medium" }, Mi = { class: "truncate text-xs text-sidebar-foreground/60" }, Ii = { class: "grid min-w-0 leading-tight" }, ji = { class: "truncate text-sm font-medium text-foreground" }, Di = { class: "truncate text-xs" }, Pi = {
  __name: "MenuCompte",
  setup(e) {
    const { store: t, compte: o } = kt("contexte"), { isMobile: a } = lt(), r = oo(), l = L(() => {
      var n;
      return ((n = t.user) == null ? void 0 : n.email) || "";
    }), i = L(() => Ai(t));
    return (n, d) => (p(), _(s(ht), null, {
      default: c(() => [
        m(s(bt), null, {
          default: c(() => [
            m(s(ss), null, {
              default: c(() => [
                m(s(as), { "as-child": "" }, {
                  default: c(() => [
                    m(s(yt), {
                      size: "lg",
                      class: "h-14 gap-3 px-2.5 data-[state=open]:bg-sidebar-accent",
                      "aria-label": "Mon compte"
                    }, {
                      default: c(() => [
                        m(s(Dt), { class: "size-9 rounded-xl" }, {
                          default: c(() => [
                            m(s(Pt), { class: "rounded-xl text-xs" }, {
                              default: c(() => [
                                oe(U(s(It)(l.value)), 1)
                              ]),
                              _: 1
                            })
                          ]),
                          _: 1
                        }),
                        I("span", Li, [
                          I("span", Ei, U(l.value), 1),
                          I("span", Mi, U(i.value), 1)
                        ]),
                        m(Ie, {
                          icone: s(ao),
                          class: "ml-auto text-sidebar-foreground/60"
                        }, null, 8, ["icone"])
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }),
                m(s(ns), {
                  side: s(a) ? "top" : "right",
                  align: "end",
                  "side-offset": 8,
                  class: "w-64"
                }, {
                  default: c(() => [
                    m(s(ps), { class: "flex items-center gap-3 py-2" }, {
                      default: c(() => [
                        m(s(Dt), { class: "size-9 rounded-xl" }, {
                          default: c(() => [
                            m(s(Pt), { class: "rounded-xl text-xs" }, {
                              default: c(() => [
                                oe(U(s(It)(l.value)), 1)
                              ]),
                              _: 1
                            })
                          ]),
                          _: 1
                        }),
                        I("span", Ii, [
                          I("span", ji, U(l.value), 1),
                          I("span", Di, U(i.value), 1)
                        ])
                      ]),
                      _: 1
                    }),
                    m(s(Tt)),
                    m(s(jt), {
                      onSelect: d[0] || (d[0] = (g) => s(o).basculerTheme())
                    }, {
                      default: c(() => [
                        m(Ie, {
                          icone: s(r) === "dark" ? s(Da) : s(La)
                        }, null, 8, ["icone"]),
                        oe(" " + U(s(r) === "dark" ? "Passer en mode clair" : "Passer en mode sombre"), 1)
                      ]),
                      _: 1
                    }),
                    m(s(Tt)),
                    m(s(jt), {
                      onSelect: d[1] || (d[1] = (g) => s(o).deconnecter())
                    }, {
                      default: c(() => [
                        m(Ie, { icone: s(Oa) }, null, 8, ["icone"]),
                        d[2] || (d[2] = oe(" Se déconnecter ", -1))
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }, 8, ["side"])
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
}, Ti = { "aria-label": "Pages de l'administration" }, Fi = "/img/logos/square_color.png", Hi = "/img/logos/square_white-4.png", Ri = {
  __name: "MenuLateral",
  props: {
    section: { type: String, default: "" },
    marque: { type: Object, default: () => ({}) },
    // Change à chaque changement de compte ou d'espace, pour relire les droits
    version: { type: Number, default: 0 }
  },
  emits: ["espace"],
  setup(e, { emit: t }) {
    const o = e, a = t, { store: r, router: l } = kt("contexte"), { setOpenMobile: i } = lt(), n = L(() => (o.version, $i(r))), d = L(() => {
      var q;
      return (q = uo(o.section)) == null ? void 0 : q.section;
    }), g = L(() => r.city ? `/ville/${encodeURIComponent(r.city)}/carte` : "/");
    function y(q, h) {
      Cs(q, `/admin/${h}/`, l), i(!1);
    }
    function B(q) {
      i(!1), a("espace", q);
    }
    return (q, h) => (p(), _(s(Ga), { collapsible: "offcanvas" }, {
      default: c(() => [
        m(s(en), { class: "gap-3 p-3" }, {
          default: c(() => [
            I("a", {
              href: "/",
              class: "flex items-center gap-2.5 rounded-xl px-2 py-1.5 outline-none ring-sidebar-ring focus-visible:ring-2",
              "aria-label": "Open Projets, retour au site"
            }, [
              I("img", {
                src: Fi,
                alt: "",
                class: "size-8 shrink-0 object-contain dark:hidden"
              }),
              I("img", {
                src: Hi,
                alt: "",
                class: "hidden size-8 shrink-0 object-contain dark:block"
              }),
              h[0] || (h[0] = I("span", { class: "grid leading-tight" }, [
                I("span", { class: "font-heading text-[0.95rem] font-semibold tracking-tight" }, "Open Projets"),
                I("span", { class: "text-xs text-sidebar-foreground/60" }, "Administration")
              ], -1))
            ]),
            m(Bi, {
              nom: e.marque.nom,
              logo: e.marque.logo,
              onChange: B
            }, null, 8, ["nom", "logo"])
          ]),
          _: 1
        }),
        m(s(Za), null, {
          default: c(() => [
            I("nav", Ti, [
              (p(!0), E(ue, null, Ye(n.value, (O) => (p(), _(s(Ya), {
                key: O.titre
              }, {
                default: c(() => [
                  m(s(Ja), null, {
                    default: c(() => [
                      oe(U(O.titre), 1)
                    ]),
                    _: 2
                  }, 1024),
                  m(s(Qa), null, {
                    default: c(() => [
                      m(s(ht), { class: "gap-0.5" }, {
                        default: c(() => [
                          (p(!0), E(ue, null, Ye(O.pages, (w) => (p(), _(s(bt), {
                            key: w.section
                          }, {
                            default: c(() => [
                              m(s(yt), {
                                as: "a",
                                href: `/admin/${w.section}/`,
                                "is-active": d.value === w.section,
                                "aria-current": d.value === w.section ? "page" : void 0,
                                "data-section": w.section,
                                class: "h-10 gap-3",
                                onClick: (M) => y(M, w.section)
                              }, {
                                default: c(() => [
                                  I("span", {
                                    class: z(["flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4", w.module ? s(Oi)[w.module] : "bg-sidebar-accent text-sidebar-foreground/80"])
                                  }, [
                                    m(Ie, {
                                      icone: w.icone
                                    }, null, 8, ["icone"])
                                  ], 2),
                                  I("span", null, U(w.libelle), 1)
                                ]),
                                _: 2
                              }, 1032, ["href", "is-active", "aria-current", "data-section", "onClick"])
                            ]),
                            _: 2
                          }, 1024))), 128))
                        ]),
                        _: 2
                      }, 1024)
                    ]),
                    _: 2
                  }, 1024)
                ]),
                _: 2
              }, 1024))), 128))
            ])
          ]),
          _: 1
        }),
        m(s(Xa), { class: "gap-2 p-3" }, {
          default: c(() => [
            m(s(ht), null, {
              default: c(() => [
                m(s(bt), null, {
                  default: c(() => [
                    m(s(yt), {
                      as: "a",
                      href: g.value,
                      target: "_blank",
                      rel: "noopener",
                      variant: "outline",
                      class: "h-10 gap-3"
                    }, {
                      default: c(() => [
                        m(Ie, { icone: s($a) }, null, 8, ["icone"]),
                        h[1] || (h[1] = I("span", { class: "flex-1" }, "Voir la carte publique", -1)),
                        m(Ie, {
                          icone: s(bs),
                          class: "text-sidebar-foreground/50"
                        }, null, 8, ["icone"])
                      ]),
                      _: 1
                    }, 8, ["href"])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            m(Pi)
          ]),
          _: 1
        })
      ]),
      _: 1
    }));
  }
}, zi = { class: "fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-xl backdrop-saturate-150 md:hidden" }, Vi = { class: "truncate text-sm font-medium" }, Wi = {
  __name: "CadreAdministration",
  setup(e) {
    const { store: t, api: o, router: a } = kt("contexte"), r = oo(), l = S(a.currentSection || "contributions"), i = S(0), n = S({ nom: "", logo: "" }), d = L(() => uo(l.value));
    async function g() {
      try {
        const h = await o.getBranding();
        n.value = { nom: (h == null ? void 0 : h.brand_name) || "", logo: r.value === "dark" && (h == null ? void 0 : h.dark_logo_url) || (h == null ? void 0 : h.logo_url) || "" };
      } catch (h) {
        console.warn("[administration] marque de l'espace", h), n.value = { nom: "", logo: "" };
      }
    }
    function y(h) {
      var O;
      (O = document.getElementById("adm-content")) == null || O.classList.add("adm-content--refreshing"), t.setCity(h);
    }
    const B = (h) => {
      var O;
      l.value = ((O = h.detail) == null ? void 0 : O.section) || l.value;
    };
    let q = null;
    return ze(() => {
      g(), document.addEventListener("adm:navigation", B), document.addEventListener("adm:themechange", g), q = t.subscribe(() => {
        i.value++, g();
      });
    }), Ct(() => {
      document.removeEventListener("adm:navigation", B), document.removeEventListener("adm:themechange", g), q == null || q();
    }), (h, O) => (p(), E(ue, null, [
      m(s(tn), {
        open: !0,
        class: "contents"
      }, {
        default: c(() => {
          var w;
          return [
            m(Ri, {
              section: l.value,
              marque: n.value,
              version: i.value,
              onEspace: y
            }, null, 8, ["section", "marque", "version"]),
            I("header", zi, [
              m(s(on), { class: "size-9" }),
              m(s(ks), {
                orientation: "vertical",
                class: "mx-1 h-4! data-[orientation=vertical]:self-center"
              }),
              I("span", Vi, U(((w = d.value) == null ? void 0 : w.libelle) || "Administration"), 1)
            ])
          ];
        }),
        _: 1
      }),
      m(s(Qn), {
        theme: s(r),
        position: "bottom-right",
        "close-button": ""
      }, null, 8, ["theme"]),
      m(ri)
    ], 64));
  }
};
function Ji(e, t) {
  return is(Wi, e, t);
}
export {
  Qi as c,
  so as i,
  Ji as m,
  Yi as t
};
