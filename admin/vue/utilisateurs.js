var Sl = Object.defineProperty;
var Ro = (e) => {
  throw TypeError(e);
};
var Cl = (e, t, r) => t in e ? Sl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var rt = (e, t, r) => Cl(e, typeof t != "symbol" ? t + "" : t, r), Al = (e, t, r) => t.has(e) || Ro("Cannot " + r);
var ir = (e, t, r) => (Al(e, t, "read from private field"), r ? r.call(e) : t.get(e)), Mo = (e, t, r) => t.has(e) ? Ro("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function co(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const r of e.split(",")) t[r] = 1;
  return (r) => r in t;
}
const ee = {}, Nt = [], at = () => {
}, Ei = () => !1, ln = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), an = (e) => e.startsWith("onUpdate:"), ye = Object.assign, uo = (e, t) => {
  const r = e.indexOf(t);
  r > -1 && e.splice(r, 1);
}, El = Object.prototype.hasOwnProperty, Z = (e, t) => El.call(e, t), D = Array.isArray, Tt = (e) => nr(e) === "[object Map]", Kr = (e) => nr(e) === "[object Set]", Po = (e) => nr(e) === "[object Date]", B = (e) => typeof e == "function", ue = (e) => typeof e == "string", Ne = (e) => typeof e == "symbol", oe = (e) => e !== null && typeof e == "object", Ii = (e) => (oe(e) || B(e)) && B(e.then) && B(e.catch), Ti = Object.prototype.toString, nr = (e) => Ti.call(e), Il = (e) => nr(e).slice(8, -1), Oi = (e) => nr(e) === "[object Object]", cn = (e) => ue(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, fr = /* @__PURE__ */ co(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Tl = 1e4, un = (e) => {
  let t = /* @__PURE__ */ Object.create(null), r = 0;
  return (n) => {
    const o = t[n];
    return o !== void 0 ? o : (++r > Tl && (t = /* @__PURE__ */ Object.create(null), r = 1), t[n] = e(n));
  };
}, Ol = /-\w/g, Oe = /* @__PURE__ */ un((e) => e.replace(Ol, (t) => t.slice(1).toUpperCase())), Rl = /\B([A-Z])/g, Mt = /* @__PURE__ */ un(
  (e) => e.replace(Rl, "-$1").toLowerCase()
), fn = /* @__PURE__ */ un((e) => e.charAt(0).toUpperCase() + e.slice(1)), On = /* @__PURE__ */ un((e) => e ? `on${fn(e)}` : ""), Ae = (e, t) => !Object.is(e, t), Br = (e, ...t) => {
  for (let r = 0; r < e.length; r++)
    e[r](...t);
}, Ri = (e, t, r, n = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: n,
    value: r
  });
}, fo = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let $o;
const dn = () => $o || ($o = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function pn(e) {
  if (D(e)) {
    const t = {};
    for (let r = 0; r < e.length; r++) {
      const n = e[r], o = ue(n) ? jl(n) : pn(n);
      if (o)
        for (const i in o)
          t[i] = o[i];
    }
    return t;
  } else if (ue(e) || oe(e))
    return e;
}
const Ml = /;(?![^(]*\))/g, Pl = /:([^]+)/, $l = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function jl(e) {
  const t = {};
  return e.replace($l, (r) => r.startsWith("/*") ? "" : r).split(Ml).forEach((r) => {
    if (r) {
      const n = r.split(Pl);
      n.length > 1 && (t[n[0].trim()] = n[1].trim());
    }
  }), t;
}
function Kt(e) {
  let t = "";
  if (ue(e))
    t = e;
  else if (D(e))
    for (let r = 0; r < e.length; r++) {
      const n = Kt(e[r]);
      n && (t += n + " ");
    }
  else if (oe(e))
    for (const r in e)
      e[r] && (t += r + " ");
  return t.trim();
}
function Fl(e) {
  if (!e) return null;
  let { class: t, style: r } = e;
  return t && !ue(t) && (e.class = Kt(t)), r && (e.style = pn(r)), e;
}
const zl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Vl = /* @__PURE__ */ co(zl);
function Mi(e) {
  return !!e || e === "";
}
function Nl(e, t, r) {
  if (e.length !== t.length) return !1;
  let n = !0;
  for (let o = 0; n && o < e.length; o++)
    n = hn(e[o], t[o], r);
  return n;
}
function jo(e, t, r) {
  if (e.size !== t.size) return !1;
  const n = Array.from(t), o = new Uint8Array(n.length);
  for (const i of e) {
    let s = -1;
    for (let l = 0; l < n.length; l++)
      if (!o[l] && hn(i, n[l], r)) {
        s = l;
        break;
      }
    if (s < 0) return !1;
    o[s] = 1;
  }
  return !0;
}
function Dl(e, t, r) {
  let n = Tt(e), o = Tt(t);
  if (n || o || (n = Kr(e), o = Kr(t), n || o))
    return n && o ? jo(e, t, r) : !1;
  const i = Object.keys(e).length, s = Object.keys(t).length;
  if (i !== s)
    return !1;
  for (const l in e) {
    const a = Z(e, l), c = Z(t, l);
    if (a && !c || !a && c || !hn(e[l], t[l], r))
      return !1;
  }
  return zo(e) === zo(t);
}
function Fo(e, t, r, n) {
  r || (r = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [o, i] = r;
  if (o.has(e) || i.has(t))
    return o.get(e) === t && i.get(t) === e;
  o.set(e, t), i.set(t, e);
  const s = n(e, t, r);
  return o.delete(e), i.delete(t), s;
}
function hn(e, t, r) {
  if (e === t) return !0;
  let n = Po(e), o = Po(t);
  return n || o ? n && o ? e.getTime() === t.getTime() : !1 : (n = Ne(e), o = Ne(t), n || o ? e === t : (n = D(e), o = D(t), n || o ? n && o ? Fo(e, t, r, Nl) : !1 : (n = oe(e), o = oe(t), n || o ? !n || !o ? !1 : Fo(e, t, r, Dl) : String(e) === String(t))));
}
function zo(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? nr(e) : String(e);
}
const Pi = (e) => !!(e && e.__v_isRef === !0), Le = (e) => ue(e) ? e : e == null ? "" : D(e) || oe(e) && (e.toString === Ti || !B(e.toString)) ? Pi(e) ? Le(e.value) : JSON.stringify(e, $i, 2) : String(e), $i = (e, t) => Pi(t) ? $i(e, t.value) : Tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (r, [n, o], i) => (r[Rn(n, i) + " =>"] = o, r),
    {}
  )
} : Kr(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((r) => Rn(r))
} : Ne(t) ? Rn(t) : oe(t) && !D(t) && !Oi(t) ? String(t) : t, Rn = (e, t = "") => {
  var r;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ne(e) ? `Symbol(${(r = e.description) != null ? r : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let we;
class Ll {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && we && (we.active ? (this.parent = we, this.index = (we.scopes || (we.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, r;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, r = n.length; t < r; t++)
          n[t].pause();
      }
      for (t = 0, r = this.effects.length; t < r; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, r;
      if (this.scopes) {
        const o = this.scopes.slice();
        for (t = 0, r = o.length; t < r; t++)
          o[t].resume();
      }
      const n = this.effects.slice();
      for (t = 0, r = n.length; t < r; t++)
        n[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const r = we;
      try {
        return we = this, t();
      } finally {
        we = r;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = we, we = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (we === this)
        we = this.prevScope;
      else {
        let t = we;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let r, n;
      for (r = 0, n = this.effects.length; r < n; r++)
        this.effects[r].stop();
      for (this.effects.length = 0, r = 0, n = this.cleanups.length; r < n; r++)
        this.cleanups[r]();
      if (this.cleanups.length = 0, this.scopes) {
        const o = this.scopes.slice();
        for (r = 0, n = o.length; r < n; r++)
          o[r].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const o = this.parent.scopes.pop();
        o && o !== this && (this.parent.scopes[this.index] = o, o.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function ji() {
  return we;
}
function Fi(e, t = !1) {
  we && (we.active ? we.cleanups.push(e) : e());
}
let le;
const Mn = /* @__PURE__ */ new WeakSet();
class zi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, we && (we.active ? we.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Mn.has(this) && (Mn.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ni(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Vo(this), Di(this);
    const t = le, r = Xe;
    le = this, Xe = !0;
    try {
      return this.fn();
    } finally {
      Li(this), le = t, Xe = r, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        mo(t);
      this.deps = this.depsTail = void 0, Vo(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Mn.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Wn(this) && this.run();
  }
  get dirty() {
    return Wn(this);
  }
}
let Vi = 0, dr, pr;
function Ni(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = pr, pr = e;
    return;
  }
  e.next = dr, dr = e;
}
function po() {
  Vi++;
}
function ho() {
  if (--Vi > 0)
    return;
  if (pr) {
    let t = pr;
    for (pr = void 0; t; ) {
      const r = t.next;
      t.next = void 0, t.flags &= -9, t = r;
    }
  }
  let e;
  for (; dr; ) {
    let t = dr;
    for (dr = void 0; t; ) {
      const r = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (n) {
          e || (e = n);
        }
      t = r;
    }
  }
  if (e) throw e;
}
function Di(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Li(e) {
  let t, r = e.depsTail, n = r;
  for (; n; ) {
    const o = n.prevDep;
    n.version === -1 ? (n === r && (r = o), mo(n), ql(n)) : t = n, n.dep.activeLink = n.prevActiveLink, n.prevActiveLink = void 0, n = o;
  }
  e.deps = t, e.depsTail = r;
}
function Wn(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (qi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function qi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === wr) || (e.globalVersion = wr, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Wn(e))))
    return;
  e.flags |= 2;
  const t = e.dep, r = le, n = Xe;
  le = e, Xe = !0;
  try {
    Di(e);
    const o = e.fn(e._value);
    (t.version === 0 || Ae(o, e._value)) && (e.flags |= 128, e._value = o, t.version++);
  } catch (o) {
    throw t.version++, o;
  } finally {
    le = r, Xe = n, Li(e), e.flags &= -3;
  }
}
function mo(e, t = !1) {
  const { dep: r, prevSub: n, nextSub: o } = e;
  if (n && (n.nextSub = o, e.prevSub = void 0), o && (o.prevSub = n, e.nextSub = void 0), r.subs === e && (r.subs = n, !n && r.computed)) {
    r.computed.flags &= -5;
    for (let i = r.computed.deps; i; i = i.nextDep)
      mo(i, !0);
  }
  !t && !--r.sc && r.map && r.map.delete(r.key);
}
function ql(e) {
  const { prevDep: t, nextDep: r } = e;
  t && (t.nextDep = r, e.prevDep = void 0), r && (r.prevDep = t, e.nextDep = void 0);
}
let Xe = !0;
const Bi = [];
function ct() {
  Bi.push(Xe), Xe = !1;
}
function ut() {
  const e = Bi.pop();
  Xe = e === void 0 ? !0 : e;
}
function Vo(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const r = le;
    le = void 0;
    try {
      t();
    } finally {
      le = r;
    }
  }
}
let wr = 0;
class Bl {
  constructor(t, r) {
    this.sub = t, this.dep = r, this.version = r.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class mn {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!le || !Xe || le === this.computed)
      return;
    let r = this.activeLink;
    if (r === void 0 || r.sub !== le)
      r = this.activeLink = new Bl(le, this), le.deps ? (r.prevDep = le.depsTail, le.depsTail.nextDep = r, le.depsTail = r) : le.deps = le.depsTail = r, Ui(r);
    else if (r.version === -1 && (r.version = this.version, r.nextDep)) {
      const n = r.nextDep;
      n.prevDep = r.prevDep, r.prevDep && (r.prevDep.nextDep = n), r.prevDep = le.depsTail, r.nextDep = void 0, le.depsTail.nextDep = r, le.depsTail = r, le.deps === r && (le.deps = n);
    }
    return r;
  }
  trigger(t) {
    this.version++, wr++, this.notify(t);
  }
  notify(t) {
    po();
    try {
      for (let r = this.subs; r; r = r.prevSub)
        r.sub.notify() && r.sub.dep.notify();
    } finally {
      ho();
    }
  }
}
function Ui(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let n = t.deps; n; n = n.nextDep)
        Ui(n);
    }
    const r = e.dep.subs;
    r !== e && (e.prevSub = r, r && (r.nextSub = e)), e.dep.subs = e;
  }
}
const Gr = /* @__PURE__ */ new WeakMap(), Dt = /* @__PURE__ */ Symbol(
  ""
), Yn = /* @__PURE__ */ Symbol(
  ""
), yr = /* @__PURE__ */ Symbol(
  ""
);
function Ie(e, t, r) {
  if (Xe && le) {
    let n = Gr.get(e);
    n || Gr.set(e, n = /* @__PURE__ */ new Map());
    let o = n.get(r);
    o || (n.set(r, o = new mn()), o.map = n, o.key = r), o.track();
  }
}
function vt(e, t, r, n, o, i) {
  const s = Gr.get(e);
  if (!s) {
    wr++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (po(), t === "clear")
    s.forEach(l);
  else {
    const a = D(e), c = a && cn(r);
    if (a && r === "length") {
      const u = Number(n);
      s.forEach((d, h) => {
        (h === "length" || h === yr || !Ne(h) && h >= u) && l(d);
      });
    } else
      switch ((r !== void 0 || s.has(void 0)) && l(s.get(r)), c && l(s.get(yr)), t) {
        case "add":
          a ? c && l(s.get("length")) : (l(s.get(Dt)), Tt(e) && l(s.get(Yn)));
          break;
        case "delete":
          a || (l(s.get(Dt)), Tt(e) && l(s.get(Yn)));
          break;
        case "set":
          Tt(e) && l(s.get(Dt));
          break;
      }
  }
  ho();
}
function Ul(e, t) {
  const r = Gr.get(e);
  return r && r.get(t);
}
function Wt(e) {
  const t = /* @__PURE__ */ X(e);
  return t === e || (Ie(t, "iterate", yr), /* @__PURE__ */ Ve(e)) ? t : /* @__PURE__ */ ft(e) ? /* @__PURE__ */ Ot(e) ? t.map((r) => Rt(qe(r))) : t.map(Rt) : t.map(qe);
}
function gn(e) {
  return Ie(e = /* @__PURE__ */ X(e), "iterate", yr), e;
}
function it(e, t) {
  return /* @__PURE__ */ ft(e) ? Rt(/* @__PURE__ */ Ot(e) ? qe(t) : t) : qe(t);
}
const Hl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Pn(this, Symbol.iterator, (e) => it(this, e));
  },
  concat(...e) {
    return Wt(this).concat(
      ...e.map((t) => D(t) ? Wt(t) : t)
    );
  },
  entries() {
    return Pn(this, "entries", (e) => (e[1] = it(this, e[1]), e));
  },
  every(e, t) {
    return ht(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return ht(
      this,
      "filter",
      e,
      t,
      (r) => r.map((n) => it(this, n)),
      arguments
    );
  },
  find(e, t) {
    return ht(
      this,
      "find",
      e,
      t,
      (r) => it(this, r),
      arguments
    );
  },
  findIndex(e, t) {
    return ht(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return ht(
      this,
      "findLast",
      e,
      t,
      (r) => it(this, r),
      arguments
    );
  },
  findLastIndex(e, t) {
    return ht(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return ht(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return $n(this, "includes", e);
  },
  indexOf(...e) {
    return $n(this, "indexOf", e);
  },
  join(e) {
    return Wt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return $n(this, "lastIndexOf", e);
  },
  map(e, t) {
    return ht(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return sr(this, "pop");
  },
  push(...e) {
    return sr(this, "push", e);
  },
  reduce(e, ...t) {
    return Do(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Do(this, "reduceRight", e, t);
  },
  shift() {
    return sr(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return ht(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return sr(this, "splice", e);
  },
  toReversed() {
    return Wt(this).toReversed();
  },
  toSorted(e) {
    return Wt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Wt(this).toSpliced(...e);
  },
  unshift(...e) {
    return sr(this, "unshift", e);
  },
  values() {
    return Pn(this, "values", (e) => it(this, e));
  }
};
function Pn(e, t, r) {
  const n = gn(e), o = n[t], i = o.call(n);
  if (n !== e && !/* @__PURE__ */ Ve(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(i));
      return s.next = () => No(i.next(), r), o !== Hi[t] && Object.defineProperties(s, {
        return: {
          get() {
            const l = i.return;
            return typeof l == "function" ? l.bind(i) : l;
          }
        },
        throw: {
          get() {
            const l = i.throw;
            return typeof l == "function" ? l.bind(i) : l;
          }
        }
      }), s;
    }
    i._next = i.next, i.next = () => No(i._next(), r);
  }
  return i;
}
function No(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Hi = Array.prototype;
function ht(e, t, r, n, o, i) {
  const s = gn(e), l = s !== e && !/* @__PURE__ */ Ve(e), a = s[t];
  if (a !== Hi[t]) {
    const d = a.apply(e, i);
    return l ? qe(d) : d;
  }
  let c = r;
  s !== e && (l ? c = function(d, h) {
    return r.call(this, it(e, d), h, e);
  } : r.length > 2 && (c = function(d, h) {
    return r.call(this, d, h, e);
  }));
  const u = a.call(s, c, n);
  return l && o ? o(u) : u;
}
function Do(e, t, r, n) {
  const o = gn(e), i = o !== e && !/* @__PURE__ */ Ve(e);
  let s = r, l = !1;
  o !== e && (i ? (l = n.length === 0, s = function(c, u, d) {
    return l && (l = !1, c = it(e, c)), r.call(this, c, it(e, u), d, e);
  }) : r.length > 3 && (s = function(c, u, d) {
    return r.call(this, c, u, d, e);
  }));
  const a = o[t](s, ...n);
  return l ? it(e, a) : a;
}
function $n(e, t, r) {
  const n = /* @__PURE__ */ X(e);
  Ie(n, "iterate", yr);
  const o = n[t](...r);
  return (o === -1 || o === !1) && /* @__PURE__ */ vn(r[0]) ? (r[0] = /* @__PURE__ */ X(r[0]), n[t](...r)) : o;
}
function sr(e, t, r = []) {
  ct(), po();
  const n = (/* @__PURE__ */ X(e))[t].apply(e, r);
  return ho(), ut(), n;
}
const Kl = /* @__PURE__ */ co("__proto__,__v_isRef,__isVue"), Ki = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ne)
);
function Gl(e) {
  Ne(e) || (e = String(e));
  const t = /* @__PURE__ */ X(this);
  return Ie(t, "has", e), t.hasOwnProperty(e);
}
class Gi {
  constructor(t = !1, r = !1) {
    this._isReadonly = t, this._isShallow = r;
  }
  get(t, r, n) {
    if (r === "__v_skip") return t.__v_skip;
    const o = this._isReadonly, i = this._isShallow;
    if (r === "__v_isReactive")
      return !o;
    if (r === "__v_isReadonly")
      return o;
    if (r === "__v_isShallow")
      return i;
    if (r === "__v_raw")
      return n === (o ? i ? na : Xi : i ? Ji : Yi).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(n) ? t : void 0;
    const s = D(t);
    if (!o) {
      let a;
      if (s && (a = Hl[r]))
        return a;
      if (r === "hasOwnProperty")
        return Gl;
    }
    const l = Reflect.get(
      t,
      r,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ _e(t) ? t : n
    );
    if ((Ne(r) ? Ki.has(r) : Kl(r)) || (o || Ie(t, "get", r), i))
      return l;
    if (/* @__PURE__ */ _e(l)) {
      const a = s && cn(r) ? l : l.value;
      return o && oe(a) ? /* @__PURE__ */ Xn(a) : a;
    }
    return oe(l) ? o ? /* @__PURE__ */ Xn(l) : /* @__PURE__ */ bn(l) : l;
  }
}
class Wi extends Gi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, r, n, o) {
    let i = t[r];
    const s = D(t) && cn(r);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ ft(i);
      if (!/* @__PURE__ */ Ve(n) && !/* @__PURE__ */ ft(n) && (i = /* @__PURE__ */ X(i), n = /* @__PURE__ */ X(n)), !s && /* @__PURE__ */ _e(i) && !/* @__PURE__ */ _e(n))
        return c || (i.value = n), !0;
    }
    const l = s ? Number(r) < t.length : Z(t, r), a = Reflect.set(
      t,
      r,
      n,
      /* @__PURE__ */ _e(t) ? t : o
    );
    return t === /* @__PURE__ */ X(o) && a && (l ? Ae(n, i) && vt(t, "set", r, n) : vt(t, "add", r, n)), a;
  }
  deleteProperty(t, r) {
    const n = Z(t, r);
    t[r];
    const o = Reflect.deleteProperty(t, r);
    return o && n && vt(t, "delete", r, void 0), o;
  }
  has(t, r) {
    const n = Reflect.has(t, r);
    return (!Ne(r) || !Ki.has(r)) && Ie(t, "has", r), n;
  }
  ownKeys(t) {
    return Ie(
      t,
      "iterate",
      D(t) ? "length" : Dt
    ), Reflect.ownKeys(t);
  }
}
class Wl extends Gi {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, r) {
    return !0;
  }
  deleteProperty(t, r) {
    return !0;
  }
}
const Yl = /* @__PURE__ */ new Wi(), Jl = /* @__PURE__ */ new Wl(), Xl = /* @__PURE__ */ new Wi(!0);
const Jn = (e) => e, Rr = (e) => Reflect.getPrototypeOf(e);
function Zl(e, t, r) {
  return function(...n) {
    const o = this.__v_raw, i = /* @__PURE__ */ X(o), s = Tt(i), l = e === "entries" || e === Symbol.iterator && s, a = e === "keys" && s, c = o[e](...n), u = r ? Jn : t ? Rt : qe;
    return !t && Ie(
      i,
      "iterate",
      a ? Yn : Dt
    ), ye(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: d, done: h } = c.next();
          return h ? { value: d, done: h } : {
            value: l ? [u(d[0]), u(d[1])] : u(d),
            done: h
          };
        }
      }
    );
  };
}
function Mr(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Ql(e, t) {
  const r = {
    get(o) {
      const i = this.__v_raw, s = /* @__PURE__ */ X(i), l = /* @__PURE__ */ X(o);
      e || (Ae(o, l) && Ie(s, "get", o), Ie(s, "get", l));
      const { has: a } = Rr(s), c = t ? Jn : e ? Rt : qe;
      if (a.call(s, o))
        return c(i.get(o));
      if (a.call(s, l))
        return c(i.get(l));
      i !== s && i.get(o);
    },
    get size() {
      const o = this.__v_raw;
      return !e && Ie(/* @__PURE__ */ X(o), "iterate", Dt), o.size;
    },
    has(o) {
      const i = this.__v_raw, s = /* @__PURE__ */ X(i), l = /* @__PURE__ */ X(o);
      return e || (Ae(o, l) && Ie(s, "has", o), Ie(s, "has", l)), o === l ? i.has(o) : i.has(o) || i.has(l);
    },
    forEach(o, i) {
      const s = this, l = s.__v_raw, a = /* @__PURE__ */ X(l), c = t ? Jn : e ? Rt : qe;
      return !e && Ie(a, "iterate", Dt), l.forEach((u, d) => o.call(i, c(u), c(d), s));
    }
  };
  return ye(
    r,
    e ? {
      add: Mr("add"),
      set: Mr("set"),
      delete: Mr("delete"),
      clear: Mr("clear")
    } : {
      add(o) {
        const i = /* @__PURE__ */ X(this), s = Rr(i), l = /* @__PURE__ */ X(o), a = !t && !/* @__PURE__ */ Ve(o) && !/* @__PURE__ */ ft(o) ? l : o;
        return s.has.call(i, a) || Ae(o, a) && s.has.call(i, o) || Ae(l, a) && s.has.call(i, l) || (i.add(a), vt(i, "add", a, a)), this;
      },
      set(o, i) {
        !t && !/* @__PURE__ */ Ve(i) && !/* @__PURE__ */ ft(i) && (i = /* @__PURE__ */ X(i));
        const s = /* @__PURE__ */ X(this), { has: l, get: a } = Rr(s);
        let c = l.call(s, o);
        c || (o = /* @__PURE__ */ X(o), c = l.call(s, o));
        const u = a.call(s, o);
        return s.set(o, i), c ? Ae(i, u) && vt(s, "set", o, i) : vt(s, "add", o, i), this;
      },
      delete(o) {
        const i = /* @__PURE__ */ X(this), { has: s, get: l } = Rr(i);
        let a = s.call(i, o);
        a || (o = /* @__PURE__ */ X(o), a = s.call(i, o)), l && l.call(i, o);
        const c = i.delete(o);
        return a && vt(i, "delete", o, void 0), c;
      },
      clear() {
        const o = /* @__PURE__ */ X(this), i = o.size !== 0, s = o.clear();
        return i && vt(
          o,
          "clear",
          void 0,
          void 0
        ), s;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((o) => {
    r[o] = Zl(o, e, t);
  }), r;
}
function go(e, t) {
  const r = Ql(e, t);
  return (n, o, i) => o === "__v_isReactive" ? !e : o === "__v_isReadonly" ? e : o === "__v_isShallow" ? t : o === "__v_raw" ? n : Reflect.get(
    Z(r, o) && o in n ? r : n,
    o,
    i
  );
}
const ea = {
  get: /* @__PURE__ */ go(!1, !1)
}, ta = {
  get: /* @__PURE__ */ go(!1, !0)
}, ra = {
  get: /* @__PURE__ */ go(!0, !1)
};
const Yi = /* @__PURE__ */ new WeakMap(), Ji = /* @__PURE__ */ new WeakMap(), Xi = /* @__PURE__ */ new WeakMap(), na = /* @__PURE__ */ new WeakMap();
function oa(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function bn(e) {
  return /* @__PURE__ */ ft(e) ? e : bo(
    e,
    !1,
    Yl,
    ea,
    Yi
  );
}
// @__NO_SIDE_EFFECTS__
function ia(e) {
  return bo(
    e,
    !1,
    Xl,
    ta,
    Ji
  );
}
// @__NO_SIDE_EFFECTS__
function Xn(e) {
  return bo(
    e,
    !0,
    Jl,
    ra,
    Xi
  );
}
function bo(e, t, r, n, o) {
  if (!oe(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = o.get(e);
  if (i)
    return i;
  const s = oa(Il(e));
  if (s === 0)
    return e;
  const l = new Proxy(
    e,
    s === 2 ? n : r
  );
  return o.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function Ot(e) {
  return /* @__PURE__ */ ft(e) ? /* @__PURE__ */ Ot(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function ft(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ve(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function vn(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function X(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ X(t) : e;
}
function Zn(e) {
  return !Z(e, "__v_skip") && Object.isExtensible(e) && Ri(e, "__v_skip", !0), e;
}
const qe = (e) => oe(e) ? /* @__PURE__ */ bn(e) : e, Rt = (e) => oe(e) ? /* @__PURE__ */ Xn(e) : e;
// @__NO_SIDE_EFFECTS__
function _e(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function be(e) {
  return Zi(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Ur(e) {
  return Zi(e, !0);
}
function Zi(e, t) {
  return /* @__PURE__ */ _e(e) ? e : new sa(e, t);
}
class sa {
  constructor(t, r) {
    this.dep = new mn(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = r ? t : /* @__PURE__ */ X(t), this._value = r ? t : qe(t), this.__v_isShallow = r;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const r = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Ve(t) || /* @__PURE__ */ ft(t);
    t = n ? t : /* @__PURE__ */ X(t), Ae(t, r) && (this._rawValue = t, this._value = n ? t : qe(t), this.dep.trigger());
  }
}
function la(e) {
  e.dep && e.dep.trigger();
}
function F(e) {
  return /* @__PURE__ */ _e(e) ? e.value : e;
}
function Qi(e) {
  return B(e) ? e() : F(e);
}
const aa = {
  get: (e, t, r) => t === "__v_raw" ? e : F(Reflect.get(e, t, r)),
  set: (e, t, r, n) => {
    const o = e[t];
    return /* @__PURE__ */ _e(o) && !/* @__PURE__ */ _e(r) ? (o.value = r, !0) : Reflect.set(e, t, r, n);
  }
};
function es(e) {
  return /* @__PURE__ */ Ot(e) ? e : new Proxy(e, aa);
}
class ca {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const r = this.dep = new mn(), { get: n, set: o } = t(r.track.bind(r), r.trigger.bind(r));
    this._get = n, this._set = o;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function ua(e) {
  return new ca(e);
}
// @__NO_SIDE_EFFECTS__
function ts(e) {
  const t = D(e) ? new Array(e.length) : {};
  for (const r in e)
    t[r] = da(e, r);
  return t;
}
class fa {
  constructor(t, r, n) {
    this._object = t, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = Ne(r) ? r : String(r), this._raw = /* @__PURE__ */ X(t);
    let o = !0, i = t;
    if (!D(t) || Ne(this._key) || !cn(this._key))
      do
        o = !/* @__PURE__ */ vn(i) || /* @__PURE__ */ Ve(i);
      while (o && (i = i.__v_raw));
    this._shallow = o;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = F(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ _e(this._raw[this._key])) {
      const r = this._object[this._key];
      if (/* @__PURE__ */ _e(r)) {
        r.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return Ul(this._raw, this._key);
  }
}
function da(e, t, r) {
  return new fa(e, t, r);
}
class pa {
  constructor(t, r, n) {
    this.fn = t, this.setter = r, this._value = void 0, this.dep = new mn(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = wr - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !r, this.isSSR = n;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    le !== this)
      return Ni(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return qi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function ha(e, t, r = !1) {
  let n, o;
  return B(e) ? n = e : (n = e.get, o = e.set), new pa(n, o, r);
}
const Pr = {}, Wr = /* @__PURE__ */ new WeakMap();
let Vt;
function ma(e, t = !1, r = Vt) {
  if (r) {
    let n = Wr.get(r);
    n || Wr.set(r, n = []), n.push(e);
  }
}
function ga(e, t, r = ee) {
  const { immediate: n, deep: o, once: i, scheduler: s, augmentJob: l, call: a } = r, c = (C) => o ? C : /* @__PURE__ */ Ve(C) || o === !1 || o === 0 ? wt(C, 1) : wt(C);
  let u, d, h, g, O = !1, _ = !1;
  if (/* @__PURE__ */ _e(e) ? (d = () => e.value, O = /* @__PURE__ */ Ve(e)) : /* @__PURE__ */ Ot(e) ? (d = () => c(e), O = !0) : D(e) ? (_ = !0, O = e.some((C) => /* @__PURE__ */ Ot(C) || /* @__PURE__ */ Ve(C)), d = () => e.map((C) => {
    if (/* @__PURE__ */ _e(C))
      return C.value;
    if (/* @__PURE__ */ Ot(C))
      return c(C);
    if (B(C))
      return a ? a(C, 2) : C();
  })) : B(e) ? t ? d = a ? () => a(e, 2) : e : d = () => {
    if (h) {
      ct();
      try {
        h();
      } finally {
        ut();
      }
    }
    const C = Vt;
    Vt = u;
    try {
      return a ? a(e, 3, [g]) : e(g);
    } finally {
      Vt = C;
    }
  } : d = at, t && o) {
    const C = d, H = o === !0 ? 1 / 0 : o;
    d = () => wt(C(), H);
  }
  const A = ji(), M = () => {
    u.stop(), A && A.active && uo(A.effects, u);
  };
  if (i && t) {
    const C = t;
    t = (...H) => {
      try {
        return C(...H);
      } finally {
        M();
      }
    };
  }
  let S = _ ? new Array(e.length).fill(Pr) : Pr;
  const v = (C) => {
    if (!(!(u.flags & 1) || !u.dirty && !C))
      if (t) {
        const H = u.run();
        if (C || o || O || (_ ? H.some((te, ne) => Ae(te, S[ne])) : Ae(H, S))) {
          const te = Vt;
          ct();
          try {
            h && h(), Vt = u;
            const ne = [
              H,
              // pass undefined as the old value when it's changed for the first time
              S === Pr ? void 0 : _ && S[0] === Pr ? [] : S,
              g
            ];
            S = H, a ? a(t, 3, ne) : (
              // @ts-expect-error
              t(...ne)
            );
          } finally {
            Vt = te, ut();
          }
        }
      } else
        u.run();
  };
  return l && l(v), u = new zi(d), u.scheduler = s ? () => s(v, !1) : v, g = (C) => ma(C, !1, u), h = u.onStop = () => {
    const C = Wr.get(u);
    if (C) {
      if (a)
        a(C, 4);
      else
        for (const H of C) H();
      Wr.delete(u);
    }
  }, t ? n ? v(!0) : S = u.run() : s ? s(v.bind(null, !0), !0) : u.run(), M.pause = u.pause.bind(u), M.resume = u.resume.bind(u), M.stop = M, M;
}
function wt(e, t = 1 / 0, r) {
  if (t <= 0 || !oe(e) || e.__v_skip || (r = r || /* @__PURE__ */ new Map(), (r.get(e) || 0) >= t))
    return e;
  if (r.set(e, t), t--, /* @__PURE__ */ _e(e))
    wt(e.value, t, r);
  else if (D(e))
    for (let n = 0; n < e.length; n++)
      wt(e[n], t, r);
  else if (Kr(e) || Tt(e))
    e.forEach((n) => {
      wt(n, t, r);
    });
  else if (Oi(e)) {
    for (const n in e)
      wt(e[n], t, r);
    for (const n of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, n) && wt(e[n], t, r);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Er(e, t, r, n) {
  try {
    return n ? e(...n) : e();
  } catch (o) {
    wn(o, t, r);
  }
}
function Ze(e, t, r, n) {
  if (B(e)) {
    const o = Er(e, t, r, n);
    return o && Ii(o) && o.catch((i) => {
      wn(i, t, r, void 0, !0);
    }), o;
  }
  if (D(e)) {
    const o = [];
    for (let i = 0; i < e.length; i++)
      o.push(Ze(e[i], t, r, n));
    return o;
  }
}
function wn(e, t, r, n = !0, o = !1) {
  const i = t ? t.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: l } = t && t.appContext.config || ee;
  if (t) {
    let a = t.parent;
    const c = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${r}`;
    for (; a; ) {
      const d = a.ec;
      if (d && !a.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!o || a.scope.active)) {
        for (let h = 0; h < d.length; h++)
          if (d[h](e, c, u) === !1)
            return;
      }
      a = a.parent;
    }
    if (s) {
      ct(), Er(s, null, 10, [
        e,
        c,
        u
      ]), ut();
      return;
    }
  }
  ba(e, r, i, n, l);
}
function ba(e, t, r, n = !0, o = !1) {
  if (o)
    throw e;
  console.error(e);
}
const $e = [];
let Je = -1;
const st = [];
let It = null, Xt = 0;
const rs = /* @__PURE__ */ Promise.resolve();
let Yr = null;
function yn(e) {
  const t = Yr || rs;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function va(e) {
  let t = Je + 1, r = $e.length;
  for (; t < r; ) {
    const n = t + r >>> 1, o = $e[n], i = xr(o);
    i < e || i === e && o.flags & 2 ? t = n + 1 : r = n;
  }
  return t;
}
function vo(e) {
  if (!(e.flags & 1)) {
    const t = xr(e), r = $e[$e.length - 1];
    !r || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= xr(r) ? $e.push(e) : $e.splice(va(t), 0, e), e.flags |= 1, ns();
  }
}
function ns() {
  Yr || (Yr = rs.then(ss));
}
function wa(e) {
  if (!D(e))
    It && e.id === -1 ? It.splice(Xt + 1, 0, e) : e.flags & 1 || (st.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      st.push(e[t]);
  ns();
}
function os(e, t, r, n = Je + 1) {
  for (; n < $e.length; n++) {
    const o = $e[n];
    if (o && o.flags & 2) {
      if (e && o.id !== e.uid || t !== void 0 && !(o.id >= t))
        continue;
      $e.splice(n, 1), n = e ? n - 1 : Je, o.flags & 4 && (o.flags &= -2), o(), o.flags & 4 || (o.flags &= -2);
    }
  }
}
function is(e, t, r = 0) {
  if (st.length) {
    let n = st, o = 0;
    if (t) {
      n = [];
      for (let s = 0; s < st.length; s++) {
        const l = st[s];
        (l.i !== void 0 ? !l.i || l.i.uid < r : t.has(l)) ? st[o++] = l : n.push(l);
      }
    }
    const i = [...new Set(n)].sort((s, l) => xr(s) - xr(l));
    if (st.length = o, It) {
      for (let s = 0; s < i.length; s++)
        It.push(i[s]);
      return;
    }
    for (It = i, Xt = 0; Xt < It.length; Xt++) {
      const s = It[Xt];
      s.flags & 4 && (s.flags &= -2), s.flags & 8 || s(), s.flags &= -2;
    }
    It = null, Xt = 0;
  }
}
let jn = !1;
function ya(e, t) {
  if (jn) {
    e();
    return;
  }
  const r = t === void 0 ? void 0 : new Set(st);
  e(), jn = !0;
  try {
    os(void 0, t), is(void 0, r, t);
  } finally {
    jn = !1;
  }
}
const xr = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ss(e) {
  try {
    for (Je = 0; Je < $e.length; Je++) {
      const t = $e[Je];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Er(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Je < $e.length; Je++) {
      const t = $e[Je];
      t && (t.flags &= -2);
    }
    Je = -1, $e.length = 0, is(), Yr = null, ($e.length || st.length) && ss();
  }
}
let Ee = null, ls = null;
function Jr(e) {
  const t = Ee;
  return Ee = e, ls = e && e.type.__scopeId || null, t;
}
function de(e, t = Ee, r) {
  if (!t || e._n)
    return e;
  const n = (...o) => {
    n._d && tn(-1);
    const i = Jr(t), s = xt.length;
    let l;
    try {
      l = e(...o);
    } finally {
      for (let a = xt.length; a > s; a--) ko();
      Jr(i), n._d && tn(1);
    }
    return l;
  };
  return n._n = !0, n._c = !0, n._d = !0, n;
}
function Lo(e, t) {
  if (Ee === null)
    return e;
  const r = En(Ee), n = e.dirs || (e.dirs = []);
  for (let o = 0; o < t.length; o++) {
    let [i, s, l, a = ee] = t[o];
    i && (B(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && wt(s), n.push({
      dir: i,
      instance: r,
      value: s,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return e;
}
function jt(e, t, r, n) {
  let o = e;
  if (n === "beforeMount")
    e._mount = e;
  else if (n === "beforeUpdate") {
    const l = t && t._mount;
    l && (l._latest = e, e._mount = l);
  } else if (n === "mounted") {
    const l = e._latest;
    e._mount = e._latest = void 0, l && (o = l, l._mount = void 0);
  }
  const i = o.dirs, s = t && t.dirs;
  for (let l = 0; l < i.length; l++) {
    let a = i[l];
    s ? a.oldValue = s[l].value : n === "mounted" && a.oldValue !== void 0 && (a = ye({}, a, { oldValue: void 0 }));
    let c = a.dir[n];
    c && (ct(), Ze(c, r, 8, [
      e.el,
      a,
      o,
      t
    ]), ut());
  }
}
function Ir(e, t) {
  if (Te) {
    let r = Te.provides;
    const n = Te.parent && Te.parent.provides;
    n === r && (r = Te.provides = Object.create(n)), r[e] = t;
  }
}
function Lt(e, t, r = !1) {
  const n = _t();
  if (n || er) {
    let o = er ? er._context.provides : n ? n.parent == null || n.ce ? n.vnode.appContext && n.vnode.appContext.provides : n.parent.provides : void 0;
    if (o && e in o)
      return o[e];
    if (arguments.length > 1)
      return r && B(t) ? t.call(n && n.proxy) : t;
  }
}
const xa = /* @__PURE__ */ Symbol.for("v-scx"), ka = () => Lt(xa);
function _a(e, t) {
  return xn(e, null, t);
}
function Sa(e, t) {
  return xn(
    e,
    null,
    { flush: "sync" }
  );
}
function yt(e, t, r) {
  return xn(e, t, r);
}
function xn(e, t, r = ee) {
  const { immediate: n, deep: o, flush: i, once: s } = r, l = ye({}, r), a = t && n || !t && i !== "post";
  let c;
  if (Ar) {
    if (i === "sync") {
      const g = ka();
      c = g.__watcherHandles || (g.__watcherHandles = []);
    } else if (!a) {
      const g = () => {
      };
      return g.stop = at, g.resume = at, g.pause = at, g;
    }
  }
  const u = Te;
  l.call = (g, O, _) => Ze(g, u, O, _);
  let d = !1;
  i === "post" ? l.scheduler = (g) => {
    g.i = u, Me(g, u && u.suspense);
  } : i !== "sync" && (d = !0, l.scheduler = (g, O) => {
    O ? g() : vo(g);
  }), l.augmentJob = (g) => {
    t && (g.flags |= 4), d && (g.flags |= 2, u && (g.id = u.uid, g.i = u));
  };
  const h = ga(e, t, l);
  return Ar && (c ? c.push(h) : a && h()), h;
}
function Ca(e, t, r) {
  const n = this.proxy, o = ue(e) ? e.includes(".") ? as(n, e) : () => n[e] : e.bind(n, n);
  let i;
  B(t) ? i = t : (i = t.handler, r = t);
  const s = Tr(this), l = xn(o, i.bind(n), r);
  return s(), l;
}
function as(e, t) {
  const r = t.split(".");
  return () => {
    let n = e;
    for (let o = 0; o < r.length && n; o++)
      n = n[r[o]];
    return n;
  };
}
const Aa = /* @__PURE__ */ Symbol("_vte"), kn = (e) => e.__isTeleport, Fn = /* @__PURE__ */ Symbol("_leaveCb");
function Ea(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const r of e)
      if (r.type !== De) {
        t = r;
        break;
      }
  }
  return t;
}
function cs(e) {
  if (!wo(e))
    return kn(e.type) && e.children ? Ea(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: r } = e;
  if (r) {
    if (t & 16)
      return r[0];
    if (t & 32 && B(r.default))
      return r.default();
  }
}
function hr(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const r = e.component.subTree;
    hr(
      kn(r.type) && cs(r) || r,
      t
    );
  } else if (e.shapeFlag & 128) {
    const r = e.suspense;
    if (r) {
      const n = r.isHydrating ? r.pendingBranch : r.activeBranch;
      n && hr(n, t.clone(n));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === pe && D(e.children)) {
    const r = ys(e.children, !1);
    r && hr(r, t);
  }
}
function Qn(e) {
  if (e.component)
    return Qn(e.component.subTree);
  if (e.type === pe) {
    const t = D(e.children) && ys(e.children, !1);
    return t ? Qn(t) : void 0;
  }
  if (e.type !== De)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Be(e, t) {
  return B(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ye({ name: e.name }, t, { setup: e })
  ) : e;
}
function Ia() {
  const e = _t();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function us(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function qo(e, t) {
  let r;
  return !!((r = Object.getOwnPropertyDescriptor(e, t)) && !r.configurable);
}
const Xr = /* @__PURE__ */ new WeakMap();
function mr(e, t, r, n, o = !1) {
  if (D(e)) {
    e.forEach(
      (_, A) => mr(
        _,
        t && (D(t) ? t[A] : t),
        r,
        n,
        o
      )
    );
    return;
  }
  if (Qt(n) && !o) {
    n.shapeFlag & 512 && n.type.__asyncResolved && n.component.subTree.component && mr(e, t, r, n.component.subTree);
    return;
  }
  const i = n.shapeFlag & 4 ? En(n.component) : n.el, s = o ? null : i, { i: l, r: a } = e, c = t && t.r, u = l.refs === ee ? l.refs = {} : l.refs, d = l.setupState, h = /* @__PURE__ */ X(d), g = d === ee ? Ei : (_) => qo(u, _) ? !1 : Z(h, _), O = (_, A) => !(A && qo(u, A));
  if (c != null && c !== a) {
    if (Bo(t), ue(c))
      u[c] = null, g(c) && (d[c] = null);
    else if (/* @__PURE__ */ _e(c)) {
      const _ = t;
      O(c, _.k) && (c.value = null), _.k && (u[_.k] = null);
    }
  }
  if (B(a))
    Er(a, l, 12, [s, u]);
  else {
    const _ = ue(a), A = /* @__PURE__ */ _e(a);
    if (_ || A) {
      const M = () => {
        if (e.f) {
          const S = _ ? g(a) ? d[a] : u[a] : O() || !e.k ? a.value : u[e.k];
          if (o)
            D(S) && uo(S, i);
          else if (D(S))
            S.includes(i) || S.push(i);
          else if (_)
            u[a] = [i], g(a) && (d[a] = u[a]);
          else {
            const v = [i];
            O(a, e.k) && (a.value = v), e.k && (u[e.k] = v);
          }
        } else _ ? (u[a] = s, g(a) && (d[a] = s)) : A && (O(a, e.k) && (a.value = s), e.k && (u[e.k] = s));
      };
      if (s) {
        const S = () => {
          M(), Xr.delete(e);
        };
        S.id = -1, Xr.set(e, S), Me(S, r);
      } else
        Bo(e), M();
    }
  }
}
function Bo(e) {
  const t = Xr.get(e);
  t && (t.flags |= 8, Xr.delete(e));
}
dn().requestIdleCallback;
dn().cancelIdleCallback;
const Qt = (e) => !!e.type.__asyncLoader, wo = (e) => e.type.__isKeepAlive;
function Ta(e, t) {
  fs(e, "a", t);
}
function Oa(e, t) {
  fs(e, "da", t);
}
function fs(e, t, r = Te) {
  const n = e.__wdc || (e.__wdc = () => {
    let o = r;
    for (; o; ) {
      if (o.isDeactivated)
        return;
      o = o.parent;
    }
    return e();
  });
  if (kr(t, n, r), r) {
    let o = r.parent;
    for (; o && o.parent; )
      wo(o.parent.vnode) && Ra(n, t, r, o), o = o.parent;
  }
}
function Ra(e, t, r, n) {
  const o = kr(
    t,
    e,
    n,
    !0
    /* prepend */
  ), i = kr(
    "um",
    () => uo(n[t], o),
    r
  );
  i.flags = 16;
}
function kr(e, t, r = Te, n = !1) {
  if (r) {
    const o = r[e] || (r[e] = []), i = t.__weh || (t.__weh = (...s) => {
      ct();
      const l = Tr(r), a = Ze(t, r, e, s);
      return l(), ut(), a;
    });
    return n ? o.unshift(i) : o.push(i), i;
  }
}
const kt = (e) => (t, r = Te) => {
  (!Ar || e === "sp") && kr(e, (...n) => t(...n), r);
}, Ma = kt("bm"), _r = kt("m"), Pa = kt(
  "bu"
), _n = kt("u"), Zr = kt(
  "bum"
), ds = kt("um"), $a = kt(
  "sp"
), ja = kt("rtg"), Fa = kt("rtc");
function za(e, t = Te) {
  kr("ec", e, t);
}
const Va = "components", ps = /* @__PURE__ */ Symbol.for("v-ndc");
function Sn(e) {
  return ue(e) ? Na(Va, e, !1) || e : e || ps;
}
function Na(e, t, r = !0, n = !1) {
  const o = Ee || Te;
  if (o) {
    const i = o.type;
    {
      const l = _c(
        i,
        !1
      );
      if (l && (l === t || l === Oe(t) || l === fn(Oe(t))))
        return i;
    }
    const s = (
      // local registration
      // check instance[type] first which is resolved for options API
      Uo(o[e] || i[e], t) || // global registration
      Uo(o.appContext[e], t)
    );
    return !s && n ? i : s;
  }
}
function Uo(e, t) {
  return e && (e[t] || e[Oe(t)] || e[fn(Oe(t))]);
}
function gr(e, t, r, n) {
  let o;
  const i = r, s = D(e);
  if (s || ue(e)) {
    const l = s && /* @__PURE__ */ Ot(e);
    let a = !1, c = !1;
    l && (a = !/* @__PURE__ */ Ve(e), c = /* @__PURE__ */ ft(e), e = gn(e)), o = new Array(e.length);
    for (let u = 0, d = e.length; u < d; u++)
      o[u] = t(
        a ? c ? Rt(qe(e[u])) : qe(e[u]) : e[u],
        u,
        void 0,
        i
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      o = [];
    else {
      o = new Array(e);
      for (let l = 0; l < e; l++)
        o[l] = t(l + 1, l, void 0, i);
    }
  else if (oe(e))
    if (e[Symbol.iterator])
      o = Array.from(
        e,
        (l, a) => t(l, a, void 0, i)
      );
    else {
      const l = Object.keys(e);
      o = new Array(l.length);
      for (let a = 0, c = l.length; a < c; a++) {
        const u = l[a];
        o[a] = t(e[u], u, a, i);
      }
    }
  else
    o = [];
  return o;
}
function Pt(e, t, r, n, o, i) {
  if (r == null && (r = {}), Ee.ce || Ee.parent && Qt(Ee.parent) && Ee.parent.ce) {
    const c = r, u = Object.keys(c).length > 0;
    return G(), he(
      pe,
      null,
      [J("slot", c, n)],
      u ? -2 : 64
    );
  }
  let s = e[t];
  s && s._c && (s._d = !1);
  const l = xt.length;
  G();
  let a;
  try {
    const c = s && hs(s(r)), u = r.key || i || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    c && c.key;
    a = he(
      pe,
      {
        key: (u && !Ne(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!c && n ? "_fb" : "")
      },
      c || (n ? n() : []),
      c && e._ === 1 ? 64 : -2
    );
  } catch (c) {
    for (let u = xt.length; u > l; u--) ko();
    throw c;
  } finally {
    s && s._c && (s._d = !0);
  }
  return a.scopeId && (a.slotScopeIds = [a.scopeId + "-s"]), a;
}
function hs(e) {
  return e.some((t) => rr(t) ? !(t.type === De || t.type === pe && !hs(t.children)) : !0) ? e : null;
}
const eo = (e) => e ? zs(e) ? En(e) : eo(e.parent) : null, br = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ye(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => eo(e.parent),
    $root: (e) => eo(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => gs(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      vo(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = yn.bind(e.proxy)),
    $watch: (e) => Ca.bind(e)
  })
), zn = (e, t) => e !== ee && !e.__isScriptSetup && Z(e, t), Da = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: r, setupState: n, data: o, props: i, accessCache: s, type: l, appContext: a } = e;
    if (t[0] !== "$") {
      const h = s[t];
      if (h !== void 0)
        switch (h) {
          case 1:
            return n[t];
          case 2:
            return o[t];
          case 4:
            return r[t];
          case 3:
            return i[t];
        }
      else {
        if (zn(n, t))
          return s[t] = 1, n[t];
        if (o !== ee && Z(o, t))
          return s[t] = 2, o[t];
        if (Z(i, t))
          return s[t] = 3, i[t];
        if (r !== ee && Z(r, t))
          return s[t] = 4, r[t];
        to && (s[t] = 0);
      }
    }
    const c = br[t];
    let u, d;
    if (c)
      return t === "$attrs" && Ie(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (u = l.__cssModules) && (u = u[t])
    )
      return u;
    if (r !== ee && Z(r, t))
      return s[t] = 4, r[t];
    if (
      // global properties
      d = a.config.globalProperties, Z(d, t)
    )
      return d[t];
  },
  set({ _: e }, t, r) {
    const { data: n, setupState: o, ctx: i } = e;
    return zn(o, t) ? (o[t] = r, !0) : n !== ee && Z(n, t) ? (n[t] = r, !0) : Z(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (i[t] = r, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: r, ctx: n, appContext: o, props: i, type: s }
  }, l) {
    let a;
    return !!(r[l] || e !== ee && l[0] !== "$" && Z(e, l) || zn(t, l) || Z(i, l) || Z(n, l) || Z(br, l) || Z(o.config.globalProperties, l) || (a = s.__cssModules) && a[l]);
  },
  defineProperty(e, t, r) {
    return r.get != null ? e._.accessCache[t] = 0 : Z(r, "value") && this.set(e, t, r.value, null), Reflect.defineProperty(e, t, r);
  }
};
function La() {
  return qa().attrs;
}
function qa(e) {
  const t = _t();
  return t.setupContext || (t.setupContext = Ds(t));
}
function Qr(e) {
  return D(e) ? e.reduce(
    (t, r) => (t[r] = null, t),
    {}
  ) : e;
}
function Ba(e, t) {
  return !e || !t ? e || t : D(e) && D(t) ? e.concat(t) : ye({}, Qr(e), Qr(t));
}
let to = !0;
function Ua(e) {
  const t = gs(e), r = e.proxy, n = e.ctx;
  to = !1, t.beforeCreate && Ho(t.beforeCreate, e, "bc");
  const {
    // state
    data: o,
    computed: i,
    methods: s,
    watch: l,
    provide: a,
    inject: c,
    // lifecycle
    created: u,
    beforeMount: d,
    mounted: h,
    beforeUpdate: g,
    updated: O,
    activated: _,
    deactivated: A,
    beforeDestroy: M,
    beforeUnmount: S,
    destroyed: v,
    unmounted: C,
    render: H,
    renderTracked: te,
    renderTriggered: ne,
    errorCaptured: j,
    serverPrefetch: fe,
    // public API
    expose: je,
    inheritAttrs: me,
    // assets
    components: He,
    directives: Ke,
    filters: Qe
  } = t;
  if (c && Ha(c, n, null), s)
    for (const W in s) {
      const Q = s[W];
      B(Q) && (n[W] = Q.bind(r));
    }
  if (o) {
    const W = o.call(r, r);
    oe(W) && (e.data = /* @__PURE__ */ bn(W));
  }
  if (to = !0, i)
    for (const W in i) {
      const Q = i[W], V = B(Q) ? Q.bind(r, r) : B(Q.get) ? Q.get.bind(r, r) : at, b = !B(Q) && B(Q.set) ? Q.set.bind(r) : at, L = ke({
        get: V,
        set: b
      });
      Object.defineProperty(n, W, {
        enumerable: !0,
        configurable: !0,
        get: () => L.value,
        set: (ae) => L.value = ae
      });
    }
  if (l)
    for (const W in l)
      ms(l[W], n, r, W);
  if (a) {
    const W = B(a) ? a.call(r) : a;
    Reflect.ownKeys(W).forEach((Q) => {
      Ir(Q, W[Q]);
    });
  }
  u && Ho(u, e, "c");
  function re(W, Q) {
    D(Q) ? Q.forEach((V) => W(V.bind(r))) : Q && W(Q.bind(r));
  }
  if (re(Ma, d), re(_r, h), re(Pa, g), re(_n, O), re(Ta, _), re(Oa, A), re(za, j), re(Fa, te), re(ja, ne), re(Zr, S), re(ds, C), re($a, fe), D(je))
    if (je.length) {
      const W = e.exposed || (e.exposed = {});
      je.forEach((Q) => {
        Object.defineProperty(W, Q, {
          get: () => r[Q],
          set: (V) => r[Q] = V,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  H && e.render === at && (e.render = H), me != null && (e.inheritAttrs = me), He && (e.components = He), Ke && (e.directives = Ke), fe && us(e);
}
function Ha(e, t, r = at) {
  D(e) && (e = ro(e));
  for (const n in e) {
    const o = e[n];
    let i;
    oe(o) ? "default" in o ? i = Lt(
      o.from || n,
      o.default,
      !0
    ) : i = Lt(o.from || n) : i = Lt(o), /* @__PURE__ */ _e(i) ? Object.defineProperty(t, n, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (s) => i.value = s
    }) : t[n] = i;
  }
}
function Ho(e, t, r) {
  Ze(
    D(e) ? e.map((n) => n.bind(t.proxy)) : e.bind(t.proxy),
    t,
    r
  );
}
function ms(e, t, r, n) {
  let o = n.includes(".") ? as(r, n) : () => r[n];
  if (ue(e)) {
    const i = t[e];
    B(i) && yt(o, i);
  } else if (B(e))
    yt(o, e.bind(r));
  else if (oe(e))
    if (D(e))
      e.forEach((i) => ms(i, t, r, n));
    else {
      const i = B(e.handler) ? e.handler.bind(r) : t[e.handler];
      B(i) && yt(o, i, e);
    }
}
function gs(e) {
  const t = e.type, { mixins: r, extends: n } = t, {
    mixins: o,
    optionsCache: i,
    config: { optionMergeStrategies: s }
  } = e.appContext, l = i.get(t);
  let a;
  return l ? a = l : !o.length && !r && !n ? a = t : (a = {}, o.length && o.forEach(
    (c) => en(a, c, s, !0)
  ), en(a, t, s)), oe(t) && i.set(t, a), a;
}
function en(e, t, r, n = !1) {
  const { mixins: o, extends: i } = t;
  i && en(e, i, r, !0), o && o.forEach(
    (s) => en(e, s, r, !0)
  );
  for (const s in t)
    if (!(n && s === "expose")) {
      const l = Ka[s] || r && r[s];
      e[s] = l ? l(e[s], t[s]) : t[s];
    }
  return e;
}
const Ka = {
  data: Ko,
  props: Go,
  emits: Go,
  // objects
  methods: ar,
  computed: ar,
  // lifecycle
  beforeCreate: Re,
  created: Re,
  beforeMount: Re,
  mounted: Re,
  beforeUpdate: Re,
  updated: Re,
  beforeDestroy: Re,
  beforeUnmount: Re,
  destroyed: Re,
  unmounted: Re,
  activated: Re,
  deactivated: Re,
  errorCaptured: Re,
  serverPrefetch: Re,
  // assets
  components: ar,
  directives: ar,
  // watch
  watch: Wa,
  // provide / inject
  provide: Ko,
  inject: Ga
};
function Ko(e, t) {
  return t ? e ? function() {
    return ye(
      B(e) ? e.call(this, this) : e,
      B(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Ga(e, t) {
  return ar(ro(e), ro(t));
}
function ro(e) {
  if (D(e)) {
    const t = {};
    for (let r = 0; r < e.length; r++)
      t[e[r]] = e[r];
    return t;
  }
  return e;
}
function Re(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function ar(e, t) {
  return e ? ye(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Go(e, t) {
  return e ? D(e) && D(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ye(
    /* @__PURE__ */ Object.create(null),
    Qr(e),
    Qr(t ?? {})
  ) : t;
}
function Wa(e, t) {
  if (!e) return t;
  if (!t) return e;
  const r = ye(/* @__PURE__ */ Object.create(null), e);
  for (const n in t)
    r[n] = Re(e[n], t[n]);
  return r;
}
function bs() {
  return {
    app: null,
    config: {
      isNativeTag: Ei,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Ya = 0;
function Ja(e, t) {
  return function(n, o = null) {
    B(n) || (n = ye({}, n)), o != null && !oe(o) && (o = null);
    const i = bs(), s = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const c = i.app = {
      _uid: Ya++,
      _component: n,
      _props: o,
      _container: null,
      _context: i,
      _instance: null,
      version: Cc,
      get config() {
        return i.config;
      },
      set config(u) {
      },
      use(u, ...d) {
        return s.has(u) || (u && B(u.install) ? (s.add(u), u.install(c, ...d)) : B(u) && (s.add(u), u(c, ...d))), c;
      },
      mixin(u) {
        return i.mixins.includes(u) || i.mixins.push(u), c;
      },
      component(u, d) {
        return d ? (i.components[u] = d, c) : i.components[u];
      },
      directive(u, d) {
        return d ? (i.directives[u] = d, c) : i.directives[u];
      },
      mount(u, d, h) {
        if (!a) {
          const g = c._ceVNode || J(n, o);
          return g.appContext = i, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(g, u, h), a = !0, c._container = u, u.__vue_app__ = c, En(g.component);
        }
      },
      onUnmount(u) {
        l.push(u);
      },
      unmount() {
        a && (Ze(
          l,
          c._instance,
          16
        ), e(null, c._container), delete c._container.__vue_app__);
      },
      provide(u, d) {
        return i.provides[u] = d, c;
      },
      runWithContext(u) {
        const d = er;
        er = c;
        try {
          return u();
        } finally {
          er = d;
        }
      }
    };
    return c;
  };
}
let er = null;
function Xa(e, t, r = ee) {
  const n = _t(), o = Oe(t), i = Mt(t), s = vs(e, o), l = ua((a, c) => {
    let u, d = ee, h;
    return Sa(() => {
      const g = e[o];
      Ae(u, g) && (u = g, c());
    }), {
      get() {
        return a(), r.get ? r.get(u) : u;
      },
      set(g) {
        const O = r.set ? r.set(g) : g;
        if (!Ae(O, u) && !(d !== ee && Ae(g, d)))
          return;
        const _ = n.vnode.props, A = !!(_ && // check if parent has passed v-model
        (t in _ || o in _ || i in _) && (`onUpdate:${t}` in _ || `onUpdate:${o}` in _ || `onUpdate:${i}` in _));
        A || (u = g, c()), n.emit(`update:${t}`, O), Ae(g, d) && (Ae(g, O) && !Ae(O, h) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        A && d !== ee && !Ae(O, u)) && c(), d = g, h = O;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let a = 0;
    return {
      next() {
        return a < 2 ? { value: a++ ? s || ee : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const vs = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Oe(t)}Modifiers`] || e[`${Mt(t)}Modifiers`];
function Za(e, t, ...r) {
  if (e.isUnmounted) return;
  const n = e.vnode.props || ee;
  let o = r;
  const i = t.startsWith("update:"), s = i && vs(n, t.slice(7));
  s && (s.trim && (o = r.map((u) => ue(u) ? u.trim() : u)), s.number && (o = o.map(fo)));
  let l, a = n[l = On(t)] || // also try camelCase event handler (#2249)
  n[l = On(Oe(t))];
  !a && i && (a = n[l = On(Mt(t))]), a && Ze(
    a,
    e,
    6,
    o
  );
  const c = n[l + "Once"];
  if (c) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, Ze(
      c,
      e,
      6,
      o
    );
  }
}
const Qa = /* @__PURE__ */ new WeakMap();
function ws(e, t, r = !1) {
  const n = r ? Qa : t.emitsCache, o = n.get(e);
  if (o !== void 0)
    return o;
  const i = e.emits;
  let s = {}, l = !1;
  if (!B(e)) {
    const a = (c) => {
      const u = ws(c, t, !0);
      u && (l = !0, ye(s, u));
    };
    !r && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !i && !l ? (oe(e) && n.set(e, null), null) : (D(i) ? i.forEach((a) => s[a] = null) : ye(s, i), oe(e) && n.set(e, s), s);
}
function Cn(e, t) {
  return !e || !ln(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Z(e, t[0].toLowerCase() + t.slice(1)) || Z(e, Mt(t)) || Z(e, t));
}
function Wo(e) {
  const {
    type: t,
    vnode: r,
    proxy: n,
    withProxy: o,
    propsOptions: [i],
    slots: s,
    attrs: l,
    emit: a,
    render: c,
    renderCache: u,
    props: d,
    data: h,
    setupState: g,
    ctx: O,
    inheritAttrs: _
  } = e, A = Jr(e);
  let M, S;
  try {
    if (r.shapeFlag & 4) {
      const C = o || n, H = C;
      M = lt(
        c.call(
          H,
          C,
          u,
          d,
          g,
          h,
          O
        )
      ), S = l;
    } else {
      const C = t;
      M = lt(
        C.length > 1 ? C(
          d,
          { attrs: l, slots: s, emit: a }
        ) : C(
          d,
          null
        )
      ), S = t.props ? l : ec(l);
    }
  } catch (C) {
    xt.length = 0, wn(C, e, 1), M = J(De);
  }
  let v = M;
  if (S && _ !== !1) {
    const C = Object.keys(S), { shapeFlag: H } = v;
    C.length && H & 7 && (i && C.some(an) && (S = tc(
      S,
      i
    )), v = qt(v, S, !1, !0));
  }
  if (r.dirs && (v = qt(v, null, !1, !0), v.dirs = v.dirs ? v.dirs.concat(r.dirs) : r.dirs), r.transition) {
    const C = kn(v.type) && cs(v) || v;
    hr(C, r.transition);
  }
  return M = v, Jr(A), M;
}
function ys(e, t = !0) {
  let r;
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (rr(o)) {
      if (o.type !== De || o.children === "v-if") {
        if (r)
          return;
        r = o;
      }
    } else
      return;
  }
  return r;
}
const ec = (e) => {
  let t;
  for (const r in e)
    (r === "class" || r === "style" || ln(r)) && ((t || (t = {}))[r] = e[r]);
  return t;
}, tc = (e, t) => {
  const r = {};
  for (const n in e)
    (!an(n) || !(n.slice(9) in t)) && (r[n] = e[n]);
  return r;
};
function rc(e, t, r) {
  const { props: n, children: o, component: i } = e, { props: s, children: l, patchFlag: a } = t, c = i.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (r && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return n ? Yo(n, s, c) : !!s;
    if (a & 8) {
      const u = t.dynamicProps;
      for (let d = 0; d < u.length; d++) {
        const h = u[d];
        if (xs(s, n, h) && !Cn(c, h))
          return !0;
      }
    }
  } else
    return (o || l) && (!l || !l.$stable) ? !0 : n === s ? !1 : n ? s ? Yo(n, s, c) : !0 : !!s;
  return !1;
}
function Yo(e, t, r) {
  const n = Object.keys(t);
  if (n.length !== Object.keys(e).length)
    return !0;
  for (let o = 0; o < n.length; o++) {
    const i = n[o];
    if (!Z(e, i) || xs(t, e, i) && !Cn(r, i))
      return !0;
  }
  return !1;
}
function xs(e, t, r) {
  const n = e[r], o = t[r];
  return r === "style" && oe(n) && oe(o) ? !hn(n, o) : n !== o;
}
function nc({ vnode: e, parent: t, suspense: r }, n) {
  for (; t; ) {
    const o = t.subTree;
    if (o.suspense && o.suspense.activeBranch === e && (o.suspense.vnode.el = o.el = n, e = o), o === e)
      (e = t.vnode).el = n, t = t.parent;
    else
      break;
  }
  r && r.activeBranch === e && (r.vnode.el = n);
}
const ks = {}, _s = () => Object.create(ks), Ss = (e) => Object.getPrototypeOf(e) === ks;
function oc(e, t, r, n = !1) {
  const o = {}, i = _s();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Cs(e, t, o, i);
  for (const s in e.propsOptions[0])
    s in o || (o[s] = void 0);
  r ? e.props = n ? o : /* @__PURE__ */ ia(o) : e.type.props ? e.props = o : e.props = i, e.attrs = i;
}
function ic(e, t, r, n) {
  const {
    props: o,
    attrs: i,
    vnode: { patchFlag: s }
  } = e, l = /* @__PURE__ */ X(o), [a] = e.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (n || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const u = e.vnode.dynamicProps;
      for (let d = 0; d < u.length; d++) {
        let h = u[d];
        if (Cn(e.emitsOptions, h))
          continue;
        const g = t[h];
        if (a)
          if (Z(i, h))
            g !== i[h] && (i[h] = g, c = !0);
          else {
            const O = Oe(h);
            o[O] = no(
              a,
              l,
              O,
              g,
              e,
              !1
            );
          }
        else
          g !== i[h] && (i[h] = g, c = !0);
      }
    }
  } else {
    Cs(e, t, o, i) && (c = !0);
    let u;
    for (const d in l)
      (!t || // for camelCase
      !Z(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = Mt(d)) === d || !Z(t, u))) && (a ? r && // for camelCase
      (r[d] !== void 0 || // for kebab-case
      r[u] !== void 0) && (o[d] = no(
        a,
        l,
        d,
        void 0,
        e,
        !0
      )) : delete o[d]);
    if (i !== l)
      for (const d in i)
        (!t || !Z(t, d)) && (delete i[d], c = !0);
  }
  c && vt(e.attrs, "set", "");
}
function Cs(e, t, r, n) {
  const [o, i] = e.propsOptions;
  let s = !1, l;
  if (t)
    for (let a in t) {
      if (fr(a))
        continue;
      const c = t[a];
      let u;
      o && Z(o, u = Oe(a)) ? !i || !i.includes(u) ? r[u] = c : (l || (l = {}))[u] = c : Cn(e.emitsOptions, a) || (!(a in n) || c !== n[a]) && (n[a] = c, s = !0);
    }
  if (i) {
    const a = /* @__PURE__ */ X(r), c = l || ee;
    for (let u = 0; u < i.length; u++) {
      const d = i[u];
      r[d] = no(
        o,
        a,
        d,
        c[d],
        e,
        !Z(c, d)
      );
    }
  }
  return s;
}
function no(e, t, r, n, o, i) {
  const s = e[r];
  if (s != null) {
    const l = Z(s, "default");
    if (l && n === void 0) {
      const a = s.default;
      if (s.type !== Function && !s.skipFactory && B(a)) {
        const { propsDefaults: c } = o;
        if (r in c)
          n = c[r];
        else {
          const u = Tr(o);
          n = c[r] = a.call(
            null,
            t
          ), u();
        }
      } else
        n = a;
      o.ce && o.ce._setProp(r, n);
    }
    s[
      0
      /* shouldCast */
    ] && (i && !l ? n = !1 : s[
      1
      /* shouldCastTrue */
    ] && (n === "" || n === Mt(r)) && (n = !0));
  }
  return n;
}
const sc = /* @__PURE__ */ new WeakMap();
function As(e, t, r = !1) {
  const n = r ? sc : t.propsCache, o = n.get(e);
  if (o)
    return o;
  const i = e.props, s = {}, l = [];
  let a = !1;
  if (!B(e)) {
    const u = (d) => {
      a = !0;
      const [h, g] = As(d, t, !0);
      ye(s, h), g && l.push(...g);
    };
    !r && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!i && !a)
    return oe(e) && n.set(e, Nt), Nt;
  if (D(i))
    for (let u = 0; u < i.length; u++) {
      const d = Oe(i[u]);
      Jo(d) && (s[d] = ee);
    }
  else if (i)
    for (const u in i) {
      const d = Oe(u);
      if (Jo(d)) {
        const h = i[u], g = s[d] = D(h) || B(h) ? { type: h } : ye({}, h), O = g.type;
        let _ = !1, A = !0;
        if (D(O))
          for (let M = 0; M < O.length; ++M) {
            const S = O[M], v = B(S) && S.name;
            if (v === "Boolean") {
              _ = !0;
              break;
            } else v === "String" && (A = !1);
          }
        else
          _ = B(O) && O.name === "Boolean";
        g[
          0
          /* shouldCast */
        ] = _, g[
          1
          /* shouldCastTrue */
        ] = A, (_ || Z(g, "default")) && l.push(d);
      }
    }
  const c = [s, l];
  return oe(e) && n.set(e, c), c;
}
function Jo(e) {
  return e[0] !== "$" && !fr(e);
}
const yo = (e) => e === "_" || e === "_ctx" || e === "$stable", xo = (e) => D(e) ? e.map(lt) : [lt(e)], lc = (e, t, r) => {
  if (t._n)
    return t;
  const n = de((...o) => xo(t(...o)), r);
  return n._c = !1, n;
}, Es = (e, t, r) => {
  const n = e._ctx;
  for (const o in e) {
    if (yo(o)) continue;
    const i = e[o];
    if (B(i))
      t[o] = lc(o, i, n);
    else if (i != null) {
      const s = xo(i);
      t[o] = () => s;
    }
  }
}, Is = (e, t) => {
  const r = xo(t);
  e.slots.default = () => r;
}, Ts = (e, t, r) => {
  for (const n in t)
    (r || !yo(n)) && (e[n] = t[n]);
}, ac = (e, t, r) => {
  const n = e.slots = _s();
  if (e.vnode.shapeFlag & 32) {
    const o = t._;
    o ? (Ts(n, t, r), r && Ri(n, "_", o, !0)) : Es(t, n);
  } else t && Is(e, t);
}, cc = (e, t, r) => {
  const { vnode: n, slots: o } = e;
  let i = !0, s = ee;
  if (n.shapeFlag & 32) {
    const l = t._;
    l ? r && l === 1 ? i = !1 : Ts(o, t, r) : (i = !t.$stable, Es(t, o)), s = t;
  } else t && (Is(e, t), s = { default: 1 });
  if (i)
    for (const l in o)
      !yo(l) && s[l] == null && delete o[l];
}, Me = mc;
function uc(e) {
  return fc(e);
}
function fc(e, t) {
  const r = dn();
  r.__VUE__ = !0;
  const {
    insert: n,
    remove: o,
    patchProp: i,
    createElement: s,
    createText: l,
    createComment: a,
    setText: c,
    setElementText: u,
    parentNode: d,
    nextSibling: h,
    setScopeId: g = at,
    insertStaticContent: O
  } = e, _ = (f, p, m, k = null, w = null, x = null, T = void 0, I = null, E = !!p.dynamicChildren) => {
    if (f === p)
      return;
    f && !lr(f, p) && (k = dt(f), ae(f, w, x, !0), f = null), p.patchFlag === -2 && (E = !1, p.dynamicChildren = null), p.dynamicChildren && f && f.dynamicChildren && f.dynamicChildren.hasOnce && (p.dynamicChildren === Nt && (p.dynamicChildren = []), p.dynamicChildren.hasOnce = !0);
    const { type: y, ref: z, shapeFlag: R } = p;
    switch (y) {
      case An:
        A(f, p, m, k);
        break;
      case De:
        M(f, p, m, k);
        break;
      case Nn:
        f == null && S(p, m, k, T);
        break;
      case pe:
        He(
          f,
          p,
          m,
          k,
          w,
          x,
          T,
          I,
          E
        );
        break;
      default:
        R & 1 ? H(
          f,
          p,
          m,
          k,
          w,
          x,
          T,
          I,
          E
        ) : R & 6 ? Ke(
          f,
          p,
          m,
          k,
          w,
          x,
          T,
          I,
          E
        ) : (R & 64 || R & 128) && y.process(
          f,
          p,
          m,
          k,
          w,
          x,
          T,
          I,
          E,
          ce
        );
    }
    z != null && w ? mr(z, f && f.ref, x, p || f, !p) : z == null && f && f.ref != null && mr(f.ref, null, x, f, !0);
  }, A = (f, p, m, k) => {
    if (f == null)
      n(
        p.el = l(p.children),
        m,
        k
      );
    else {
      const w = p.el = f.el;
      p.children !== f.children && c(w, p.children);
    }
  }, M = (f, p, m, k) => {
    f == null ? n(
      p.el = a(p.children || ""),
      m,
      k
    ) : p.el = f.el;
  }, S = (f, p, m, k) => {
    [f.el, f.anchor] = O(
      f.children,
      p,
      m,
      k,
      f.el,
      f.anchor
    );
  }, v = ({ el: f, anchor: p }, m, k) => {
    let w;
    for (; f && f !== p; )
      w = h(f), n(f, m, k), f = w;
    n(p, m, k);
  }, C = ({ el: f, anchor: p }) => {
    let m;
    for (; f && f !== p; )
      m = h(f), o(f), f = m;
    o(p);
  }, H = (f, p, m, k, w, x, T, I, E) => {
    if (p.type === "svg" ? T = "svg" : p.type === "math" && (T = "mathml"), f == null)
      te(
        p,
        m,
        k,
        w,
        x,
        T,
        I,
        E
      );
    else {
      const y = f.el && f.el._isVueCE ? f.el : null;
      try {
        y && y._beginPatch(), fe(
          f,
          p,
          w,
          x,
          T,
          I,
          E
        );
      } finally {
        y && y._endPatch();
      }
    }
  }, te = (f, p, m, k, w, x, T, I) => {
    let E, y;
    const { props: z, shapeFlag: R, transition: N, dirs: q } = f;
    if (E = f.el = s(
      f.type,
      x,
      z && z.is,
      z
    ), R & 8 ? u(E, f.children) : R & 16 && j(
      f.children,
      E,
      null,
      k,
      w,
      Vn(f, x),
      T,
      I
    ), q && jt(f, null, k, "created"), ne(E, f, f.scopeId, T, k), z) {
      for (const se in z)
        se !== "value" && !fr(se) && i(E, se, null, z[se], x, k);
      "value" in z && i(E, "value", null, z.value, x), (y = z.onVnodeBeforeMount) && nt(y, k, f);
    }
    q && jt(f, null, k, "beforeMount");
    const Y = dc(w, N);
    Y ? N.beforeEnter(E) : N && !N.persisted && (E[hc] = !0), n(E, p, m), ((y = z && z.onVnodeMounted) || Y || q) && Me(() => {
      try {
        y && nt(y, k, f), Y && N.enter(E), q && jt(f, null, k, "mounted");
      } finally {
      }
    }, w);
  }, ne = (f, p, m, k, w) => {
    if (m && g(f, m), k)
      for (let x = 0; x < k.length; x++)
        g(f, k[x]);
    if (w) {
      let x = w.subTree;
      if (p === x || Ms(x.type) && (x.ssContent === p || x.ssFallback === p)) {
        const T = w.vnode;
        ne(
          f,
          T,
          T.scopeId,
          T.slotScopeIds,
          w.parent
        );
      }
    }
  }, j = (f, p, m, k, w, x, T, I, E = 0) => {
    for (let y = E; y < f.length; y++) {
      const z = f[y] = I ? bt(f[y]) : lt(f[y]);
      _(
        null,
        z,
        p,
        m,
        k,
        w,
        x,
        T,
        I
      );
    }
  }, fe = (f, p, m, k, w, x, T) => {
    const I = p.el = f.el;
    let { patchFlag: E, dynamicChildren: y, dirs: z } = p;
    E |= f.patchFlag & 16;
    const R = f.props || ee, N = p.props || ee;
    let q;
    if (m && Ft(m, !1), (q = N.onVnodeBeforeUpdate) && nt(q, m, p, f), z && jt(p, f, m, "beforeUpdate"), m && Ft(m, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    y && (!f.dynamicChildren || f.dynamicChildren.length !== y.length) && (E = 0, T = !1, y = null), (R.innerHTML && N.innerHTML == null || R.textContent && N.textContent == null) && u(I, ""), y ? je(
      f.dynamicChildren,
      y,
      I,
      m,
      k,
      Vn(p, w),
      x
    ) : T || Q(
      f,
      p,
      I,
      null,
      m,
      k,
      Vn(p, w),
      x,
      !1
    ), E > 0) {
      if (E & 16)
        me(I, R, N, m, w);
      else if (E & 2 && R.class !== N.class && i(I, "class", null, N.class, w), E & 4 && i(I, "style", R.style, N.style, w), E & 8) {
        const Y = p.dynamicProps;
        for (let se = 0; se < Y.length; se++) {
          const ie = Y[se], ve = R[ie], Ce = N[ie];
          (Ce !== ve || ie === "value") && i(I, ie, ve, Ce, w, m);
        }
      }
      E & 1 && f.children !== p.children && u(I, p.children);
    } else !T && y == null && me(I, R, N, m, w);
    ((q = N.onVnodeUpdated) || z) && Me(() => {
      q && nt(q, m, p, f), z && jt(p, f, m, "updated");
    }, k);
  }, je = (f, p, m, k, w, x, T) => {
    for (let I = 0; I < p.length; I++) {
      const E = f[I], y = p[I], z = E.el || vr(E), R = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        z && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (E.type === pe || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !lr(E, y) || // - In the case of a component, it could contain anything.
        E.shapeFlag & 198) ? d(z) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          m
        )
      );
      _(
        E,
        y,
        R,
        null,
        k,
        w,
        x,
        T,
        !0
      );
    }
  }, me = (f, p, m, k, w) => {
    if (p !== m) {
      if (p !== ee)
        for (const x in p)
          !fr(x) && !(x in m) && i(
            f,
            x,
            p[x],
            null,
            w,
            k
          );
      for (const x in m) {
        if (fr(x)) continue;
        const T = m[x], I = p[x];
        T !== I && x !== "value" && i(f, x, I, T, w, k);
      }
      "value" in m && i(f, "value", p.value, m.value, w);
    }
  }, He = (f, p, m, k, w, x, T, I, E) => {
    const y = p.el = f ? f.el : l(""), z = p.anchor = f ? f.anchor : l("");
    let { patchFlag: R, dynamicChildren: N, slotScopeIds: q } = p;
    q && (I = I ? I.concat(q) : q), f == null ? (n(y, m, k), n(z, m, k), j(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      p.children || [],
      m,
      z,
      w,
      x,
      T,
      I,
      E
    )) : R > 0 && R & 64 && N && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    f.dynamicChildren && f.dynamicChildren.length === N.length ? (je(
      f.dynamicChildren,
      N,
      m,
      w,
      x,
      T,
      I
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (p.key != null || w && p === w.subTree) && Os(
      f,
      p,
      !0
      /* shallow */
    )) : Q(
      f,
      p,
      m,
      z,
      w,
      x,
      T,
      I,
      E
    );
  }, Ke = (f, p, m, k, w, x, T, I, E) => {
    p.slotScopeIds = I, f == null ? p.shapeFlag & 512 ? w.ctx.activate(
      p,
      m,
      k,
      T,
      E
    ) : Qe(
      p,
      m,
      k,
      w,
      x,
      T,
      E
    ) : Ge(f, p, E);
  }, Qe = (f, p, m, k, w, x, T) => {
    const I = f.component = wc(
      f,
      k,
      w
    );
    if (wo(f) && (I.ctx.renderer = ce), yc(I, !1, T), I.asyncDep) {
      if (w && w.registerDep(
        I,
        re,
        T,
        x
      ), !f.el) {
        const E = I.subTree = J(De);
        M(null, E, p, m), f.placeholder = E.el;
      }
    } else
      re(
        I,
        f,
        p,
        m,
        w,
        x,
        T
      );
  }, Ge = (f, p, m) => {
    const k = p.component = f.component;
    if (rc(f, p, m))
      if (k.asyncDep && !k.asyncResolved) {
        p.el = f.el, p.placeholder = f.placeholder, W(k, p, m);
        return;
      } else
        k.next = p, k.update();
    else
      p.el = f.el, p.placeholder = f.placeholder, k.vnode = p;
  }, re = (f, p, m, k, w, x, T) => {
    const I = () => {
      if (f.isMounted) {
        let { next: R, bu: N, u: q, parent: Y, vnode: se } = f;
        {
          const et = Rs(f);
          if (et) {
            R && (R.el = se.el, W(f, R, T)), et.asyncDep.then(() => {
              const pt = () => {
                f.job.flags & 8 || (w && w.pendingBranch ? Me(pt, w) : y());
              };
              pt.flags = 48, Me(pt, w);
            });
            return;
          }
        }
        let ie = R, ve;
        Ft(f, !1), R ? (R.el = se.el, W(f, R, T)) : R = se, N && Br(N), (ve = R.props && R.props.onVnodeBeforeUpdate) && nt(ve, Y, R, se), Ft(f, !0);
        const Ce = Wo(f), We = f.subTree;
        f.subTree = Ce, _(
          We,
          Ce,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            We.el || vr(We)
          ),
          // anchor may have changed if it's in a fragment
          dt(We),
          f,
          w,
          x
        ), R.el = Ce.el, ie === null && nc(f, Ce.el), q && Me(q, w), (ve = R.props && R.props.onVnodeUpdated) && Me(
          () => nt(ve, Y, R, se),
          w
        );
      } else {
        let R;
        const { el: N, props: q } = p, { bm: Y, m: se, parent: ie, root: ve, type: Ce } = f, We = Qt(p);
        Ft(f, !1), Y && Br(Y), !We && (R = q && q.onVnodeBeforeMount) && nt(R, ie, p), Ft(f, !0);
        {
          ve.ce && ve.ce._hasShadowRoot() && ve.ce._injectChildStyle(
            Ce,
            f.parent ? f.parent.type : void 0
          );
          const et = f.subTree = Wo(f);
          _(
            null,
            et,
            m,
            k,
            f,
            w,
            x
          ), p.el = et.el;
        }
        if (se && Me(se, w), !We && (R = q && q.onVnodeMounted)) {
          const et = p;
          Me(
            () => nt(R, ie, et),
            w
          );
        }
        (p.shapeFlag & 256 || ie && Qt(ie.vnode) && ie.vnode.shapeFlag & 256) && f.a && Me(f.a, w), f.isMounted = !0, p = m = k = null;
      }
    };
    f.scope.on();
    const E = f.effect = new zi(I);
    f.scope.off();
    const y = f.update = E.run.bind(E), z = f.job = E.runIfDirty.bind(E);
    z.i = f, z.id = f.uid, E.scheduler = () => vo(z), Ft(f, !0), y();
  }, W = (f, p, m) => {
    p.component = f;
    const k = f.vnode.props;
    f.vnode = p, f.next = null, ic(f, p.props, k, m), cc(f, p.children, m), ct(), os(f), ut();
  }, Q = (f, p, m, k, w, x, T, I, E = !1) => {
    const y = f && f.children, z = f ? f.shapeFlag : 0, R = p.children, { patchFlag: N, shapeFlag: q } = p;
    if (N > 0) {
      if (N & 128) {
        b(
          y,
          R,
          m,
          k,
          w,
          x,
          T,
          I,
          E
        );
        return;
      } else if (N & 256) {
        V(
          y,
          R,
          m,
          k,
          w,
          x,
          T,
          I,
          E
        );
        return;
      }
    }
    q & 8 ? (z & 16 && ge(y, w, x), R !== y && u(m, R)) : z & 16 ? q & 16 ? b(
      y,
      R,
      m,
      k,
      w,
      x,
      T,
      I,
      E
    ) : ge(y, w, x, !0) : (z & 8 && u(m, ""), q & 16 && j(
      R,
      m,
      k,
      w,
      x,
      T,
      I,
      E
    ));
  }, V = (f, p, m, k, w, x, T, I, E) => {
    f = f || Nt, p = p || Nt;
    const y = f.length, z = p.length, R = Math.min(y, z);
    let N;
    for (N = 0; N < R; N++) {
      const q = p[N] = E ? bt(p[N]) : lt(p[N]);
      _(
        f[N],
        q,
        m,
        null,
        w,
        x,
        T,
        I,
        E
      );
    }
    y > z ? ge(
      f,
      w,
      x,
      !0,
      !1,
      R
    ) : j(
      p,
      m,
      k,
      w,
      x,
      T,
      I,
      E,
      R
    );
  }, b = (f, p, m, k, w, x, T, I, E) => {
    let y = 0;
    const z = p.length;
    let R = f.length - 1, N = z - 1;
    for (; y <= R && y <= N; ) {
      const q = f[y], Y = p[y] = E ? bt(p[y]) : lt(p[y]);
      if (lr(q, Y))
        _(
          q,
          Y,
          m,
          null,
          w,
          x,
          T,
          I,
          E
        );
      else
        break;
      y++;
    }
    for (; y <= R && y <= N; ) {
      const q = f[R], Y = p[N] = E ? bt(p[N]) : lt(p[N]);
      if (lr(q, Y))
        _(
          q,
          Y,
          m,
          null,
          w,
          x,
          T,
          I,
          E
        );
      else
        break;
      R--, N--;
    }
    if (y > R) {
      if (y <= N) {
        const q = N + 1, Y = q < z ? p[q].el : k;
        for (; y <= N; )
          _(
            null,
            p[y] = E ? bt(p[y]) : lt(p[y]),
            m,
            Y,
            w,
            x,
            T,
            I,
            E
          ), y++;
      }
    } else if (y > N)
      for (; y <= R; )
        ae(f[y], w, x, !0), y++;
    else {
      const q = y, Y = y, se = /* @__PURE__ */ new Map();
      for (y = Y; y <= N; y++) {
        const Fe = p[y] = E ? bt(p[y]) : lt(p[y]);
        Fe.key != null && se.set(Fe.key, y);
      }
      let ie, ve = 0;
      const Ce = N - Y + 1;
      let We = !1, et = 0;
      const pt = new Array(Ce);
      for (y = 0; y < Ce; y++) pt[y] = 0;
      for (y = q; y <= R; y++) {
        const Fe = f[y];
        if (ve >= Ce) {
          ae(Fe, w, x, !0);
          continue;
        }
        let tt;
        if (Fe.key != null)
          tt = se.get(Fe.key);
        else
          for (ie = Y; ie <= N; ie++)
            if (pt[ie - Y] === 0 && lr(Fe, p[ie])) {
              tt = ie;
              break;
            }
        tt === void 0 ? ae(Fe, w, x, !0) : (pt[tt - Y] = y + 1, tt >= et ? et = tt : We = !0, _(
          Fe,
          p[tt],
          m,
          null,
          w,
          x,
          T,
          I,
          E
        ), ve++);
      }
      const Io = We ? pc(pt) : Nt;
      for (ie = Io.length - 1, y = Ce - 1; y >= 0; y--) {
        const Fe = Y + y, tt = p[Fe], To = p[Fe + 1], Oo = Fe + 1 < z ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          To.el || vr(To)
        ) : k;
        pt[y] === 0 ? _(
          null,
          tt,
          m,
          Oo,
          w,
          x,
          T,
          I,
          E
        ) : We && (ie < 0 || y !== Io[ie] ? L(tt, m, Oo, 2) : ie--);
      }
    }
  }, L = (f, p, m, k, w = null) => {
    const { el: x, type: T, transition: I, children: E, shapeFlag: y } = f;
    if (y & 6) {
      L(f.component.subTree, p, m, k);
      return;
    }
    if (y & 128) {
      f.suspense.move(p, m, k);
      return;
    }
    if (y & 64) {
      T.move(f, p, m, ce);
      return;
    }
    if (T === pe) {
      n(x, p, m);
      for (let R = 0; R < E.length; R++)
        L(E[R], p, m, k);
      n(f.anchor, p, m);
      return;
    }
    if (T === Nn) {
      v(f, p, m);
      return;
    }
    if (k !== 2 && y & 1 && I)
      if (k === 0)
        I.persisted && !x[Fn] ? n(x, p, m) : (I.beforeEnter(x), n(x, p, m), Me(() => I.enter(x), w));
      else {
        const { leave: R, delayLeave: N, afterLeave: q } = I, Y = () => {
          f.ctx.isUnmounted ? o(x) : n(x, p, m);
        }, se = () => {
          const ie = x._isLeaving || !!x[Fn];
          x._isLeaving && x[Fn](
            !0
            /* cancelled */
          ), I.persisted && !ie ? Y() : R(x, () => {
            Y(), q && q();
          });
        };
        N ? N(x, Y, se) : se();
      }
    else
      n(x, p, m);
  }, ae = (f, p, m, k = !1, w = !1) => {
    const {
      type: x,
      props: T,
      ref: I,
      children: E,
      dynamicChildren: y,
      shapeFlag: z,
      patchFlag: R,
      dirs: N,
      cacheIndex: q,
      memo: Y
    } = f;
    if ((R === -2 || y && y.hasOnce) && (w = !1), I != null && (ct(), mr(I, null, m, f, !0), ut()), q != null && (!f.ctx || f.ctx === p) && (p.renderCache[q] = void 0), z & 256 && p.ctx.deactivate(f))
      return;
    const se = z & 1 && N, ie = !Qt(f);
    let ve;
    if (ie && (ve = T && T.onVnodeBeforeUnmount) && nt(ve, p, f), z & 6)
      Se(f.component, m, k);
    else {
      if (z & 128) {
        f.suspense.unmount(m, k);
        return;
      }
      se && jt(f, null, p, "beforeUnmount"), z & 64 ? f.type.remove(
        f,
        p,
        m,
        ce,
        k
      ) : y && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !y.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (x !== pe || R > 0 && R & 64) ? ge(
        y,
        p,
        m,
        !1,
        !0
      ) : (x === pe && R & 384 || !w && z & 16) && ge(E, p, m), k && At(f);
    }
    const Ce = Y != null && q == null;
    (ie && (ve = T && T.onVnodeUnmounted) || se || Ce) && Me(() => {
      ve && nt(ve, p, f), se && jt(f, null, p, "unmounted"), Ce && (f.el = null);
    }, m);
  }, At = (f) => {
    const { type: p, el: m, anchor: k, transition: w } = f, x = p === pe;
    if (x && !w) {
      Gt(m, k);
      return;
    }
    if (p === Nn) {
      C(f), w && !w.persisted && w.afterLeave && w.afterLeave();
      return;
    }
    const T = x ? Qn(f) : f, I = () => {
      x ? d(m) && Gt(m, k) : o(m), w && !w.persisted && w.afterLeave && w.afterLeave();
    };
    if (T && T.shapeFlag & 1 && w && !w.persisted) {
      const { leave: E, delayLeave: y } = w, z = T.el, R = () => E(z, I);
      y ? y(z, I, R) : R();
    } else
      I();
  }, Gt = (f, p) => {
    let m;
    for (; f !== p; )
      m = h(f), o(f), f = m;
    o(p);
  }, Se = (f, p, m) => {
    const { bum: k, scope: w, job: x, subTree: T, um: I, m: E, a: y } = f;
    Xo(E), Xo(y), k && Br(k), w.stop(), x ? (x.flags |= 8, ae(T, f, p, m)) : T && (T.transition = f.vnode.transition, ae(T, f, p, m)), I && Me(I, p);
    const z = () => {
      f.isUnmounted = !0;
    };
    z.flags = 16, Me(z, p);
  }, ge = (f, p, m, k = !1, w = !1, x = 0) => {
    for (let T = x; T < f.length; T++)
      ae(f[T], p, m, k, w);
  }, dt = (f) => {
    if (f.shapeFlag & 6)
      return dt(f.component.subTree);
    if (f.shapeFlag & 128)
      return f.suspense.next();
    const p = h(f.anchor || f.el), m = p && p[Aa];
    return m ? h(m) : p;
  }, or = (f, p, m) => {
    const k = f && p._vnode ? void 0 : f && f.component ? f.component.uid : vc();
    ya(() => {
      f == null ? p._vnode && ae(p._vnode, null, null, !0) : _(
        p._vnode || null,
        f,
        p,
        null,
        null,
        null,
        m
      ), p._vnode = f;
    }, k);
  }, ce = {
    p: _,
    um: ae,
    m: L,
    r: At,
    mt: Qe,
    mc: j,
    pc: Q,
    pbc: je,
    n: dt,
    o: e
  };
  return {
    render: or,
    hydrate: void 0,
    createApp: Ja(or)
  };
}
function Vn({ type: e, props: t }, r) {
  return r === "svg" && e === "foreignObject" || r === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : r;
}
function Ft({ effect: e, job: t }, r) {
  r ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function dc(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Os(e, t, r = !1) {
  const n = e.children, o = t.children;
  if (D(n) && D(o))
    for (let i = 0; i < n.length; i++) {
      const s = n[i];
      let l = o[i];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = o[i] = bt(o[i]), l.el = s.el), !r && l.patchFlag !== -2 && Os(s, l)), l.type === An && (l.patchFlag === -1 && (l = o[i] = bt(l)), l.el = s.el), l.type === De && !l.el && (l.el = s.el);
    }
}
function pc(e) {
  const t = e.slice(), r = [0];
  let n, o, i, s, l;
  const a = e.length;
  for (n = 0; n < a; n++) {
    const c = e[n];
    if (c !== 0) {
      if (o = r[r.length - 1], e[o] < c) {
        t[n] = o, r.push(n);
        continue;
      }
      for (i = 0, s = r.length - 1; i < s; )
        l = i + s >> 1, e[r[l]] < c ? i = l + 1 : s = l;
      c < e[r[i]] && (i > 0 && (t[n] = r[i - 1]), r[i] = n);
    }
  }
  for (i = r.length, s = r[i - 1]; i-- > 0; )
    r[i] = s, s = t[s];
  return r;
}
function Rs(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Rs(t);
}
function Xo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function vr(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return vr(t.subTree);
  const r = e.suspense;
  return r && r.activeBranch ? vr(r.activeBranch) : null;
}
const Ms = (e) => e.__isSuspense, hc = /* @__PURE__ */ Symbol("_deferredEnter");
function mc(e, t) {
  t && t.pendingBranch ? D(e) ? t.effects.push(...e) : t.effects.push(e) : wa(e);
}
const pe = /* @__PURE__ */ Symbol.for("v-fgt"), An = /* @__PURE__ */ Symbol.for("v-txt"), De = /* @__PURE__ */ Symbol.for("v-cmt"), Nn = /* @__PURE__ */ Symbol.for("v-stc"), xt = [];
let ze = null;
function G(e = !1) {
  xt.push(ze = e ? null : []);
}
function ko() {
  xt.pop(), ze = xt[xt.length - 1] || null;
}
let Sr = 1;
function tn(e, t = !1) {
  Sr += e, e < 0 && ze && t && (ze.hasOnce = !0);
}
function Ps(e) {
  return e.dynamicChildren = Sr > 0 ? ze || Nt : null, ko(), Sr > 0 && ze && ze.push(e), e;
}
function Pe(e, t, r, n, o, i) {
  return Ps(
    U(
      e,
      t,
      r,
      n,
      o,
      i,
      !0
    )
  );
}
function he(e, t, r, n, o) {
  return Ps(
    J(
      e,
      t,
      r,
      n,
      o,
      !0
    )
  );
}
function rr(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function lr(e, t) {
  return e.type === t.type && e.key === t.key;
}
const $s = ({ key: e }) => e ?? null, Hr = ({
  ref: e,
  ref_key: t,
  ref_for: r
}) => (typeof e == "number" && (e = "" + e), e != null ? ue(e) || /* @__PURE__ */ _e(e) || B(e) ? { i: Ee, r: e, k: t, f: !!r } : e : null);
function U(e, t = null, r = null, n = 0, o = null, i = e === pe ? 0 : 1, s = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && $s(t),
    ref: t && Hr(t),
    scopeId: ls,
    slotScopeIds: null,
    children: r,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: i,
    patchFlag: n,
    dynamicProps: o,
    dynamicChildren: null,
    appContext: null,
    ctx: Ee
  };
  return l ? (rn(a, r), i & 128 && e.normalize(a)) : r && (a.shapeFlag |= ue(r) ? 8 : 16), Sr > 0 && // avoid a block node from tracking itself
  !s && // has current parent block
  ze && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && ze.push(a), a;
}
const J = gc;
function gc(e, t = null, r = null, n = 0, o = null, i = !1) {
  if ((!e || e === ps) && (e = De), rr(e)) {
    const l = qt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return r && rn(l, r), Sr > 0 && !i && ze && (l.shapeFlag & 6 ? ze[ze.indexOf(e)] = l : ze.push(l)), l.patchFlag = -2, l;
  }
  if (Sc(e) && (e = e.__vccOpts), t) {
    t = js(t);
    let { class: l, style: a } = t;
    l && !ue(l) && (t.class = Kt(l)), oe(a) && (/* @__PURE__ */ vn(a) && !D(a) && (a = ye({}, a)), t.style = pn(a));
  }
  const s = ue(e) ? 1 : Ms(e) ? 128 : kn(e) ? 64 : oe(e) ? 4 : B(e) ? 2 : 0;
  return U(
    e,
    t,
    r,
    n,
    o,
    s,
    i,
    !0
  );
}
function js(e) {
  return e ? /* @__PURE__ */ vn(e) ? ye({}, e) : Ss(e) ? ye({}, e[Ns] || e) : e : null;
}
function qt(e, t, r = !1, n = !1) {
  const { props: o, ref: i, patchFlag: s, children: l, transition: a } = e, c = t ? Ue(o || {}, t) : o, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && $s(c),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      r && i ? D(i) ? i.concat(Hr(t)) : [i, Hr(t)] : Hr(t)
    ) : i,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: l,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== pe ? s === -1 ? 16 : s | 16 : s,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: a,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && qt(e.ssContent),
    ssFallback: e.ssFallback && qt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return a && n && hr(
    u,
    a.clone(u)
  ), u;
}
function Ye(e = " ", t = 0) {
  return J(An, null, e, t);
}
function Bt(e = "", t = !1) {
  return t ? (G(), he(De, null, e)) : J(De, null, e);
}
function lt(e) {
  return e == null || typeof e == "boolean" ? J(De) : D(e) ? J(
    pe,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : rr(e) ? bt(e) : J(An, null, String(e));
}
function bt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : qt(e);
}
function rn(e, t) {
  let r = 0;
  const { shapeFlag: n } = e;
  if (t == null)
    t = null;
  else if (D(t))
    r = 16;
  else if (typeof t == "object")
    if (n & 65) {
      const o = t.default;
      o && (o._c && (o._d = !1), rn(e, o()), o._c && (o._d = !0));
      return;
    } else {
      r = 32;
      const o = t._;
      !o && !Ss(t) ? t._ctx = Ee : o === 3 && Ee && (Ee.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (B(t)) {
    if (n & 65) {
      rn(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Ee }, r = 32;
  } else
    t = String(t), n & 64 ? (r = 16, t = [Ye(t)]) : r = 8;
  e.children = t, e.shapeFlag |= r;
}
function Ue(...e) {
  const t = {};
  for (let r = 0; r < e.length; r++) {
    const n = e[r];
    for (const o in n)
      if (o === "class")
        t.class !== n.class && (t.class = Kt([t.class, n.class]));
      else if (o === "style")
        t.style = pn([t.style, n.style]);
      else if (ln(o)) {
        const i = t[o], s = n[o];
        s && i !== s && !(D(i) && i.includes(s)) ? t[o] = i ? [].concat(i, s) : s : s == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !an(o) && (t[o] = s);
      } else o !== "" && (t[o] = n[o]);
  }
  return t;
}
function nt(e, t, r, n = null) {
  Ze(e, t, 7, [
    r,
    n
  ]);
}
const bc = /* @__PURE__ */ bs();
let Fs = 0;
function vc() {
  return Fs;
}
function wc(e, t, r) {
  const n = e.type, o = (t ? t.appContext : e.appContext) || bc, i = {
    uid: Fs++,
    vnode: e,
    type: n,
    parent: t,
    appContext: o,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Ll(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(o.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: As(n, o),
    emitsOptions: ws(n, o),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ee,
    // inheritAttrs
    inheritAttrs: n.inheritAttrs,
    // state
    ctx: ee,
    data: ee,
    props: ee,
    attrs: ee,
    slots: ee,
    refs: ee,
    setupState: ee,
    setupContext: null,
    // suspense related
    suspense: r,
    suspenseId: r ? r.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return i.ctx = { _: i }, i.root = t ? t.root : i, i.emit = Za.bind(null, i), e.ce && e.ce(i), i;
}
let Te = null;
const _t = () => Te || Ee;
let nn, Cr;
{
  const e = dn(), t = (r, n) => {
    let o;
    return (o = e[r]) || (o = e[r] = []), o.push(n), (i) => {
      o.length > 1 ? o.forEach((s) => s(i)) : o[0](i);
    };
  };
  nn = t(
    "__VUE_INSTANCE_SETTERS__",
    (r) => Te = r
  ), Cr = t(
    "__VUE_SSR_SETTERS__",
    (r) => Ar = r
  );
}
const Tr = (e) => {
  const t = Te;
  return nn(e), e.scope.on(), () => {
    e.scope.off(), nn(t);
  };
}, Zo = () => {
  Te && Te.scope.off(), nn(null);
};
function zs(e) {
  return e.vnode.shapeFlag & 4;
}
let Ar = !1;
function yc(e, t = !1, r = !1) {
  t && Cr(t);
  const { props: n, children: o } = e.vnode, i = zs(e);
  oc(e, n, i, t), ac(e, o, r || t);
  const s = i ? xc(e, t) : void 0;
  return t && Cr(!1), s;
}
function xc(e, t) {
  const r = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Da);
  const { setup: n } = r;
  if (n) {
    ct();
    const o = e.setupContext = n.length > 1 ? Ds(e) : null, i = Tr(e), s = Er(
      n,
      e,
      0,
      [
        e.props,
        o
      ]
    ), l = Ii(s);
    if (ut(), i(), (l || e.sp) && !Qt(e) && us(e), l) {
      if (s.then(Zo, Zo), t)
        return s.then((a) => {
          Cr(!0);
          try {
            Qo(e, a, t);
          } finally {
            Cr(!1);
          }
        }).catch((a) => {
          wn(a, e, 0, void 0, !0), e.ssrRender = (c, u) => u("<!---->");
        });
      e.asyncDep = s;
    } else
      Qo(e, s);
  } else
    Vs(e);
}
function Qo(e, t, r) {
  B(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : oe(t) && (e.setupState = es(t)), Vs(e);
}
function Vs(e, t, r) {
  const n = e.type;
  e.render || (e.render = n.render || at);
  {
    const o = Tr(e);
    ct();
    try {
      Ua(e);
    } finally {
      ut(), o();
    }
  }
}
const Ns = /* @__PURE__ */ Symbol(), kc = {
  get(e, t) {
    return Ie(e, "get", ""), t === Ns ? e : e[t];
  }
};
function Ds(e) {
  const t = (r) => {
    e.exposed = r || {};
  };
  return {
    attrs: new Proxy(e.attrs, kc),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function En(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(es(Zn(e.exposed)), {
    get(t, r) {
      if (r in t)
        return t[r];
      if (r in br)
        return br[r](e);
    },
    has(t, r) {
      return r in t || r in br;
    }
  })) : e.proxy;
}
function _c(e, t = !0) {
  return B(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Sc(e) {
  return B(e) && "__vccOpts" in e;
}
const ke = (e, t) => /* @__PURE__ */ ha(e, t, Ar);
function Ut(e, t, r) {
  try {
    tn(-1);
    const n = arguments.length;
    return n === 2 ? oe(t) && !D(t) ? rr(t) ? J(e, null, [t]) : J(e, t) : J(e, null, t) : (n > 3 ? r = Array.prototype.slice.call(arguments, 2) : n === 3 && rr(r) && (r = [r]), J(e, t, r));
  } finally {
    tn(1);
  }
}
const Cc = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let oo;
const ei = typeof window < "u" && window.trustedTypes;
if (ei)
  try {
    oo = /* @__PURE__ */ ei.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ls = oo ? (e) => oo.createHTML(e) : (e) => e, Ac = "http://www.w3.org/2000/svg", Ec = "http://www.w3.org/1998/Math/MathML", gt = typeof document < "u" ? document : null, ti = gt && /* @__PURE__ */ gt.createElement("template"), Ic = {
  insert: (e, t, r) => {
    t.insertBefore(e, r || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, r, n) => {
    const o = t === "svg" ? gt.createElementNS(Ac, e) : t === "mathml" ? gt.createElementNS(Ec, e) : r ? gt.createElement(e, { is: r }) : gt.createElement(e);
    return e === "select" && n && n.multiple != null && o.setAttribute("multiple", n.multiple), o;
  },
  createText: (e) => gt.createTextNode(e),
  createComment: (e) => gt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => gt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, r, n, o, i) {
    const s = r ? r.previousSibling : t.lastChild;
    if (o && (o === i || o.nextSibling))
      for (; t.insertBefore(o.cloneNode(!0), r), !(o === i || !(o = o.nextSibling)); )
        ;
    else {
      ti.innerHTML = Ls(
        n === "svg" ? `<svg>${e}</svg>` : n === "mathml" ? `<math>${e}</math>` : e
      );
      const l = ti.content;
      if (n === "svg" || n === "mathml") {
        const a = l.firstChild;
        for (; a.firstChild; )
          l.appendChild(a.firstChild);
        l.removeChild(a);
      }
      t.insertBefore(l, r);
    }
    return [
      // first
      s ? s.nextSibling : t.firstChild,
      // last
      r ? r.previousSibling : t.lastChild
    ];
  }
}, Tc = /* @__PURE__ */ Symbol("_vtc");
function Oc(e, t, r) {
  const n = e[Tc];
  n && (t = (t ? [t, ...n] : [...n]).join(" ")), t == null ? e.removeAttribute("class") : r ? e.setAttribute("class", t) : e.className = t;
}
const ri = /* @__PURE__ */ Symbol("_vod"), Rc = /* @__PURE__ */ Symbol("_vsh"), Mc = /* @__PURE__ */ Symbol(""), Pc = /(?:^|;)\s*display\s*:/;
function $c(e, t, r) {
  const n = e.style, o = ue(r);
  let i = !1;
  if (r && !o) {
    if (t)
      if (ue(t))
        for (const s of t.split(";")) {
          const l = s.slice(0, s.indexOf(":")).trim();
          r[l] == null && cr(n, l, "");
        }
      else
        for (const s in t)
          r[s] == null && cr(n, s, "");
    for (const s in r) {
      s === "display" && (i = !0);
      const l = r[s];
      l != null ? Fc(
        e,
        s,
        !ue(t) && t ? t[s] : void 0,
        l
      ) || cr(n, s, l) : cr(n, s, "");
    }
  } else if (o) {
    if (t !== r) {
      const s = n[Mc];
      s && (r += ";" + s), n.cssText = r, i = Pc.test(r);
    }
  } else t && e.removeAttribute("style");
  ri in e && ((!o || t !== r) && (e[ri] = i ? n.display : ""), e[Rc] && (n.display = "none"));
}
const $r = /\s*!important$/;
function cr(e, t, r) {
  if (D(r))
    r.forEach((n) => cr(e, t, n));
  else if (r == null && (r = ""), t.startsWith("--"))
    $r.test(r) ? e.setProperty(t, r.replace($r, ""), "important") : e.setProperty(t, r);
  else {
    const n = jc(e, t);
    $r.test(r) ? e.setProperty(
      Mt(n),
      r.replace($r, ""),
      "important"
    ) : e[n] = r;
  }
}
const ni = ["Webkit", "Moz", "ms"], Dn = {};
function jc(e, t) {
  const r = Dn[t];
  if (r)
    return r;
  let n = Oe(t);
  if (n !== "filter" && n in e)
    return Dn[t] = n;
  n = fn(n);
  for (let o = 0; o < ni.length; o++) {
    const i = ni[o] + n;
    if (i in e)
      return Dn[t] = i;
  }
  return t;
}
function Fc(e, t, r, n) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ue(n) && r === n;
}
const oi = "http://www.w3.org/1999/xlink";
function ii(e, t, r, n, o, i = Vl(t)) {
  n && t.startsWith("xlink:") ? r == null ? e.removeAttributeNS(oi, t.slice(6, t.length)) : e.setAttributeNS(oi, t, r) : r == null || i && !Mi(r) ? e.removeAttribute(t) : e.setAttribute(
    t,
    i ? "" : Ne(r) ? String(r) : r
  );
}
function si(e, t, r, n, o) {
  if (t === "innerHTML" || t === "textContent") {
    r != null && (e[t] = t === "innerHTML" ? Ls(r) : r);
    return;
  }
  const i = e.tagName;
  if (t === "value" && i !== "PROGRESS" && // custom elements may use _value internally
  !i.includes("-")) {
    const l = i === "OPTION" ? e.getAttribute("value") || "" : e.value, a = r == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(r);
    (l !== a || !("_value" in e)) && (e.value = a), r == null && e.removeAttribute(t), e._value = r;
    return;
  }
  let s = !1;
  if (r === "" || r == null) {
    const l = typeof e[t];
    l === "boolean" ? r = Mi(r) : r == null && l === "string" ? (r = "", s = !0) : l === "number" && (r = 0, s = !0);
  }
  try {
    e[t] = r;
  } catch {
  }
  s && e.removeAttribute(o || t);
}
function Zt(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function zc(e, t, r, n) {
  e.removeEventListener(t, r, n);
}
const li = /* @__PURE__ */ Symbol("_vei");
function Vc(e, t, r, n, o = null) {
  const i = e[li] || (e[li] = {}), s = i[t];
  if (n && s)
    s.value = n;
  else {
    const [l, a] = Lc(t);
    if (n) {
      const c = i[t] = Uc(
        n,
        o
      );
      Zt(e, l, c, a);
    } else s && (zc(e, l, s, a), i[t] = void 0);
  }
}
const Nc = /(Once|Passive|Capture)$/, Dc = /^on:?(?:Once|Passive|Capture)$/;
function Lc(e) {
  let t, r;
  for (; (r = e.match(Nc)) && !Dc.test(e); )
    t || (t = {}), e = e.slice(0, e.length - r[1].length), t[r[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Mt(e.slice(2)), t];
}
let Ln = 0;
const qc = /* @__PURE__ */ Promise.resolve(), Bc = () => Ln || (qc.then(() => Ln = 0), Ln = Date.now());
function Uc(e, t) {
  const r = (n) => {
    if (!n._vts)
      n._vts = Date.now();
    else if (n._vts <= r.attached)
      return;
    const o = r.value;
    if (D(o)) {
      const i = n.stopImmediatePropagation;
      n.stopImmediatePropagation = () => {
        i.call(n), n._stopped = !0;
      };
      const s = o.slice(), l = [n];
      for (let a = 0; a < s.length && !n._stopped; a++) {
        const c = s[a];
        c && Ze(
          c,
          t,
          5,
          l
        );
      }
    } else
      Ze(
        o,
        t,
        5,
        [n]
      );
  };
  return r.value = e, r.attached = Bc(), r;
}
const ai = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Hc = (e, t, r, n, o, i) => {
  const s = o === "svg";
  t === "class" ? Oc(e, n, s) : t === "style" ? $c(e, r, n) : ln(t) ? an(t) || Vc(e, t, r, n, i) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Kc(e, t, n, s)) ? (si(e, t, n), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && ii(e, t, n, s, i, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Gc(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ue(n))) ? si(e, Oe(t), n, i, t) : (t === "true-value" ? e._trueValue = n : t === "false-value" && (e._falseValue = n), ii(e, t, n, s));
};
function Kc(e, t, r, n) {
  if (n)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ai(t) && B(r));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const o = e.tagName;
    if (o === "IMG" || o === "VIDEO" || o === "CANVAS" || o === "SOURCE")
      return !1;
  }
  return ai(t) && ue(r) ? !1 : t in e;
}
function Gc(e, t) {
  const r = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!r)
    return !1;
  const n = Oe(t);
  return Array.isArray(r) ? r.some((o) => Oe(o) === n) : Object.keys(r).some((o) => Oe(o) === n);
}
const ci = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return D(t) ? (r) => Br(t, r) : t;
};
function Wc(e) {
  e.target.composing = !0;
}
function ui(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const jr = /* @__PURE__ */ Symbol("_assign"), Fr = /* @__PURE__ */ Symbol("_initialValue");
function qn(e, t, r) {
  return t && (e = e.trim()), r && (e = fo(e)), e;
}
const fi = {
  created(e, { modifiers: { lazy: t, trim: r, number: n } }, o) {
    e.parentNode && (e.type === "text" ? e[Fr] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Fr] = e.defaultValue.replace(/\r\n?/g, `
`))), e[jr] = ci(o);
    const i = n || o.props && o.props.type === "number";
    Zt(e, t ? "change" : "input", (s) => {
      s.target.composing || e[jr](qn(e.value, r, i));
    }), (r || i) && Zt(e, "change", () => {
      e.value = qn(e.value, r, i);
    }), t || (Zt(e, "compositionstart", Wc), Zt(e, "compositionend", ui), Zt(e, "change", ui));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: r, number: n } }) {
    const o = t ?? "", i = e[Fr];
    delete e[Fr], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[jr](qn(e.value, r, n)) : e.value = o;
  },
  beforeUpdate(e, { value: t, oldValue: r, modifiers: { lazy: n, trim: o, number: i } }, s) {
    if (e[jr] = ci(s), e.composing) return;
    const l = (i || e.type === "number") && !/^0\d/.test(e.value) ? fo(e.value) : e.value, a = t ?? "";
    if (l === a)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (n && t === r || o && e.value.trim() === a) || (e.value = a);
  }
}, Yc = ["ctrl", "shift", "alt", "meta"], Jc = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => Yc.some((r) => e[`${r}Key`] && !t.includes(r))
}, Xc = (e, t) => {
  if (!e) return e;
  const r = e._withMods || (e._withMods = {}), n = t.join(".");
  return r[n] || (r[n] = (o, ...i) => {
    for (let s = 0; s < t.length; s++) {
      const l = Jc[t[s]];
      if (l && l(o, t)) return;
    }
    return e(o, ...i);
  });
}, Zc = /* @__PURE__ */ ye({ patchProp: Hc }, Ic);
let di;
function Qc() {
  return di || (di = uc(Zc));
}
const eu = (...e) => {
  const t = Qc().createApp(...e), { mount: r } = t;
  return t.mount = (n) => {
    const o = ru(n);
    if (!o) return;
    const i = t._component;
    !B(i) && !i.render && !i.template && (i.template = o.innerHTML), o.nodeType === 1 && (o.textContent = "");
    const s = r(o, !1, tu(o));
    return o instanceof Element && (o.removeAttribute("v-cloak"), o.setAttribute("data-v-app", "")), s;
  }, t;
};
function tu(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function ru(e) {
  return ue(e) ? document.querySelector(e) : e;
}
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var zr = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nu = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), St = (e, t) => ({ size: r, strokeWidth: n = 2, absoluteStrokeWidth: o, color: i, class: s, ...l }, { attrs: a, slots: c }) => Ut(
  "svg",
  {
    ...zr,
    width: r || zr.width,
    height: r || zr.height,
    stroke: i || zr.stroke,
    "stroke-width": o ? Number(n) * 24 / Number(r) : n,
    ...a,
    class: ["lucide", `lucide-${nu(e)}`],
    ...l
  },
  [...t.map((u) => Ut(...u)), ...c.default ? [c.default()] : []]
);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ou = St("ArrowDownIcon", [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const iu = St("ArrowUpIcon", [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const su = St("SearchIcon", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const pi = St("SendIcon", [
  ["path", { d: "m22 2-7 20-4-9-9-4Z", key: "1q3vgg" }],
  ["path", { d: "M22 2 11 13", key: "nzbqef" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bn = St("ShieldCheckIcon", [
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
const lu = St("UserPlusIcon", [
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
const Un = St("UserIcon", [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const au = St("UsersIcon", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
  ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75", key: "1da9ce" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const cu = St("XIcon", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function qs(e) {
  var t, r, n = "";
  if (typeof e == "string" || typeof e == "number") n += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (r = qs(e[t])) && (n && (n += " "), n += r);
  } else for (r in e) e[r] && (n && (n += " "), n += r);
  return n;
}
function Bs() {
  for (var e, t, r = 0, n = "", o = arguments.length; r < o; r++) (e = arguments[r]) && (t = qs(e)) && (n && (n += " "), n += t);
  return n;
}
const hi = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, mi = Bs, uu = (e, t) => (r) => {
  var n;
  if ((t == null ? void 0 : t.variants) == null) return mi(e, r == null ? void 0 : r.class, r == null ? void 0 : r.className);
  const { variants: o, defaultVariants: i } = t, s = Object.keys(o).map((c) => {
    const u = r == null ? void 0 : r[c], d = i == null ? void 0 : i[c];
    if (u === null) return null;
    const h = hi(u) || hi(d);
    return o[c][h];
  }), l = r && Object.entries(r).reduce((c, u) => {
    let [d, h] = u;
    return h === void 0 || (c[d] = h), c;
  }, {}), a = t == null || (n = t.compoundVariants) === null || n === void 0 ? void 0 : n.reduce((c, u) => {
    let { class: d, className: h, ...g } = u;
    return Object.entries(g).every((O) => {
      let [_, A] = O;
      return Array.isArray(A) ? A.includes({
        ...i,
        ...l
      }[_]) : {
        ...i,
        ...l
      }[_] === A;
    }) ? [
      ...c,
      d,
      h
    ] : c;
  }, []);
  return mi(e, s, a, r == null ? void 0 : r.class, r == null ? void 0 : r.className);
}, fu = uu(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 dark:focus-visible:ring-white/40 dark:focus-visible:ring-offset-nuit disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variante: {
        plein: "bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-ink-hover dark:bg-white dark:text-ink dark:hover:bg-white/90",
        contour: "border border-black/10 bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-black/20 hover:bg-paper dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]",
        fantome: "text-ink/70 hover:bg-black/[0.04] hover:text-ink dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white"
      },
      taille: {
        sm: "h-8 rounded-full px-3.5 text-[13px]",
        md: "h-10 rounded-full px-5 text-[14px]"
      }
    },
    defaultVariants: { variante: "plein", taille: "md" }
  }
), du = (e, t) => {
  const r = new Array(e.length + t.length);
  for (let n = 0; n < e.length; n++)
    r[n] = e[n];
  for (let n = 0; n < t.length; n++)
    r[e.length + n] = t[n];
  return r;
}, pu = (e, t) => ({
  classGroupId: e,
  validator: t
}), Us = (e = /* @__PURE__ */ new Map(), t = null, r) => ({
  nextPart: e,
  validators: t,
  classGroupId: r
}), on = "-", gi = [], hu = "arbitrary..", mu = (e) => {
  const t = bu(e), {
    conflictingClassGroups: r,
    conflictingClassGroupModifiers: n
  } = e;
  return {
    getClassGroupId: (s) => {
      if (s.startsWith("[") && s.endsWith("]"))
        return gu(s);
      const l = s.split(on), a = l[0] === "" && l.length > 1 ? 1 : 0;
      return Hs(l, a, t);
    },
    getConflictingClassGroupIds: (s, l) => {
      if (l) {
        const a = n[s], c = r[s];
        return a ? c ? du(c, a) : a : c || gi;
      }
      return r[s] || gi;
    }
  };
}, Hs = (e, t, r) => {
  if (e.length - t === 0)
    return r.classGroupId;
  const o = e[t], i = r.nextPart.get(o);
  if (i) {
    const c = Hs(e, t + 1, i);
    if (c) return c;
  }
  const s = r.validators;
  if (s === null)
    return;
  const l = t === 0 ? e.join(on) : e.slice(t).join(on), a = s.length;
  for (let c = 0; c < a; c++) {
    const u = s[c];
    if (u.validator(l))
      return u.classGroupId;
  }
}, gu = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const t = e.slice(1, -1), r = t.indexOf(":"), n = t.slice(0, r);
  return n ? hu + n : void 0;
})(), bu = (e) => {
  const {
    theme: t,
    classGroups: r
  } = e;
  return vu(r, t);
}, vu = (e, t) => {
  const r = Us();
  for (const n in e) {
    const o = e[n];
    _o(o, r, n, t);
  }
  return r;
}, _o = (e, t, r, n) => {
  const o = e.length;
  for (let i = 0; i < o; i++) {
    const s = e[i];
    wu(s, t, r, n);
  }
}, wu = (e, t, r, n) => {
  if (typeof e == "string") {
    yu(e, t, r);
    return;
  }
  if (typeof e == "function") {
    xu(e, t, r, n);
    return;
  }
  ku(e, t, r, n);
}, yu = (e, t, r) => {
  const n = e === "" ? t : Ks(t, e);
  n.classGroupId = r;
}, xu = (e, t, r, n) => {
  if (_u(e)) {
    _o(e(n), t, r, n);
    return;
  }
  t.validators === null && (t.validators = []), t.validators.push(pu(r, e));
}, ku = (e, t, r, n) => {
  const o = Object.entries(e), i = o.length;
  for (let s = 0; s < i; s++) {
    const [l, a] = o[s];
    _o(a, Ks(t, l), r, n);
  }
}, Ks = (e, t) => {
  let r = e;
  const n = t.split(on), o = n.length;
  for (let i = 0; i < o; i++) {
    const s = n[i];
    let l = r.nextPart.get(s);
    l || (l = Us(), r.nextPart.set(s, l)), r = l;
  }
  return r;
}, _u = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Su = (e) => {
  if (e < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let t = 0, r = /* @__PURE__ */ Object.create(null), n = /* @__PURE__ */ Object.create(null);
  const o = (i, s) => {
    r[i] = s, t++, t > e && (t = 0, n = r, r = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(i) {
      let s = r[i];
      if (s !== void 0)
        return s;
      if ((s = n[i]) !== void 0)
        return o(i, s), s;
    },
    set(i, s) {
      i in r ? r[i] = s : o(i, s);
    }
  };
}, ur = "!", bi = ":", Cu = [], vi = (e, t, r, n, o) => ({
  modifiers: e,
  hasImportantModifier: t,
  baseClassName: r,
  maybePostfixModifierPosition: n,
  isExternal: o
}), Au = (e) => {
  const {
    prefix: t,
    experimentalParseClassName: r
  } = e;
  let n = (o) => {
    const i = [];
    let s = 0, l = 0, a = 0, c;
    const u = o.length;
    for (let A = 0; A < u; A++) {
      const M = o[A];
      if (s === 0 && l === 0) {
        if (M === bi) {
          i.push(o.slice(a, A)), a = A + 1;
          continue;
        }
        if (M === "/") {
          c = A;
          continue;
        }
      }
      if (M === "[") s++;
      else if (M === "]") s--;
      else if (M === "(") l++;
      else if (M === ")") l--;
      else if (M === "\\") A++;
      else if (M === '"' || M === "'")
        for (; ++A < u; ) {
          const S = o[A];
          if (S === "\\") A++;
          else if (S === M) break;
        }
    }
    const d = i.length === 0 ? o : o.slice(a);
    let h = d, g = !1;
    d.endsWith(ur) ? (h = d.slice(0, -1), g = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      d.startsWith(ur) && (h = d.slice(1), g = !0)
    );
    const O = g && d.startsWith(ur) ? ur.length : 0, _ = c && c > a ? c - a - O : void 0;
    return vi(i, g, h, _);
  };
  if (t) {
    const o = t + bi, i = n;
    n = (s) => s.startsWith(o) ? i(s.slice(o.length)) : vi(Cu, !1, s, void 0, !0);
  }
  if (r) {
    const o = n;
    n = (i) => r({
      className: i,
      parseClassName: o
    });
  }
  return n;
}, Eu = (e) => {
  const t = /* @__PURE__ */ new Map();
  return e.orderSensitiveModifiers.forEach((r, n) => {
    t.set(r, 1e6 + n);
  }), (r) => {
    const n = [];
    let o = [];
    for (let i = 0; i < r.length; i++) {
      const s = r[i], l = s[0] === "[", a = t.has(s);
      l || a ? (o.length > 0 && (o.sort(), n.push(...o), o = []), n.push(s)) : o.push(s);
    }
    return o.length > 0 && (o.sort(), n.push(...o)), n;
  };
}, Iu = (e) => ({
  cache: Su(e.cacheSize),
  parseClassName: Au(e),
  sortModifiers: Eu(e),
  postfixLookupClassGroupIds: Tu(e),
  ...mu(e)
}), Tu = (e) => {
  const t = /* @__PURE__ */ Object.create(null), r = e.postfixLookupClassGroups;
  if (r)
    for (let n = 0; n < r.length; n++)
      t[r[n]] = !0;
  return t;
}, Ou = /\s+/, Ru = (e, t) => {
  const {
    parseClassName: r,
    getClassGroupId: n,
    getConflictingClassGroupIds: o,
    sortModifiers: i,
    postfixLookupClassGroupIds: s
  } = t, l = [], a = e.trim().split(Ou);
  let c = "";
  for (let u = a.length - 1; u >= 0; u -= 1) {
    const d = a[u], {
      isExternal: h,
      modifiers: g,
      hasImportantModifier: O,
      baseClassName: _,
      maybePostfixModifierPosition: A
    } = r(d);
    if (h) {
      c = d + (c.length > 0 ? " " + c : c);
      continue;
    }
    let M = !!A, S;
    if (M) {
      const ne = _.substring(0, A);
      S = n(ne);
      const j = S && s[S] ? n(_) : void 0;
      j && j !== S && (S = j, M = !1);
    } else
      S = n(_);
    if (!S) {
      if (!M) {
        c = d + (c.length > 0 ? " " + c : c);
        continue;
      }
      if (S = n(_), !S) {
        c = d + (c.length > 0 ? " " + c : c);
        continue;
      }
      M = !1;
    }
    const v = g.length === 0 ? "" : g.length === 1 ? g[0] : i(g).join(":"), C = O ? v + ur : v, H = C + S;
    if (l.indexOf(H) > -1)
      continue;
    l.push(H);
    const te = o(S, M);
    for (let ne = 0; ne < te.length; ++ne) {
      const j = te[ne];
      l.push(C + j);
    }
    c = d + (c.length > 0 ? " " + c : c);
  }
  return c;
}, Mu = (...e) => {
  let t = 0, r, n, o = "";
  for (; t < e.length; )
    (r = e[t++]) && (n = Gs(r)) && (o && (o += " "), o += n);
  return o;
}, Gs = (e) => {
  if (typeof e == "string")
    return e;
  let t, r = "";
  for (let n = 0; n < e.length; n++)
    e[n] && (t = Gs(e[n])) && (r && (r += " "), r += t);
  return r;
}, Pu = (e, ...t) => {
  let r, n, o, i;
  const s = (a) => {
    const c = t.reduce((u, d) => d(u), e());
    return r = Iu(c), n = r.cache.get, o = r.cache.set, i = l, l(a);
  }, l = (a) => {
    const c = n(a);
    if (c)
      return c;
    const u = Ru(a, r);
    return o(a, u), u;
  };
  return i = s, (...a) => i(Mu(...a));
}, $u = [], xe = (e) => {
  const t = (r) => r[e] || $u;
  return t.isThemeGetter = !0, t.themeKey = e, t;
}, Ws = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Ys = /^\((?:(\w[\w-]*):)?(.+)\)$/i, ju = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Fu = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, zu = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Vu = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Js = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Nu = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Du = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Lu = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Et = (e) => ju.test(e), K = (e) => !!e && !Number.isNaN(Number(e)), ot = (e) => !!e && Number.isInteger(Number(e)), Hn = (e) => e.endsWith("%") && K(e.slice(0, -1)), mt = (e) => Fu.test(e), Xs = () => !0, qu = (e) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (zu.test(e) || Vu.test(e)) && !Js.test(e)
), Bu = (e) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  Nu.test(e) && !Js.test(e)
), So = () => !1, Uu = (e) => Du.test(e), Hu = (e) => Lu.test(e), Ku = (e) => !P(e) && !$(e), Gu = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), Wu = (e) => Ct(e, el, So), P = (e) => Ws.test(e), zt = (e) => Ct(e, tl, qu), Yu = (e) => Ct(e, rl, Bu), Ju = (e) => Ct(e, lf, K), Xu = (e) => Ct(e, ol, Xs), Zu = (e) => Ct(e, nl, So), Qu = (e) => Ct(e, Zs, So), ef = (e) => Ct(e, Qs, Hu), Vr = (e) => Ct(e, il, Uu), $ = (e) => Ys.test(e), Yt = (e) => $t(e, tl), tf = (e) => $t(e, rl, !0), rf = (e) => $t(e, nl), wi = (e) => $t(e, Zs), nf = (e) => $t(e, el), of = (e) => $t(e, Qs), Nr = (e) => $t(e, il, !0), sf = (e) => $t(e, ol, !0), Ct = (e, t, r) => {
  const n = Ws.exec(e);
  return n ? n[1] ? t(n[1]) : r(n[2]) : !1;
}, $t = (e, t, r = !1) => {
  const n = Ys.exec(e);
  return n ? n[1] ? t(n[1]) : r : !1;
}, Zs = (e) => e === "position" || e === "percentage", Qs = (e) => e === "image" || e === "url", el = (e) => e === "length" || e === "size" || e === "bg-size", tl = (e) => e === "length", rl = (e) => e !== "color", lf = (e) => e === "number", nl = (e) => e === "family-name", ol = (e) => e === "number" || e === "weight", il = (e) => e === "shadow", af = () => {
  const e = xe("color"), t = xe("font"), r = xe("text"), n = xe("font-weight"), o = xe("tracking"), i = xe("leading"), s = xe("breakpoint"), l = xe("container"), a = xe("spacing"), c = xe("radius"), u = xe("shadow"), d = xe("inset-shadow"), h = xe("text-shadow"), g = xe("drop-shadow"), O = xe("blur"), _ = xe("perspective"), A = xe("aspect"), M = xe("ease"), S = xe("animate"), v = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], C = () => [
    "center",
    "top",
    "bottom",
    "left",
    "right",
    "top-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-top",
    "top-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-top",
    "bottom-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-bottom",
    "bottom-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-bottom"
  ], H = () => [...C(), $, P], te = () => ["auto", "hidden", "clip", "visible", "scroll"], ne = () => ["auto", "contain", "none"], j = () => [$, P, a], fe = () => [Et, "full", "auto", ...j()], je = () => [ot, "none", "subgrid", $, P], me = () => ["auto", {
    span: ["full", ot, $, P]
  }, ot, $, P], He = () => [ot, "auto", $, P], Ke = () => ["auto", "min", "max", "fr", K, $, P], Qe = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], Ge = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], re = () => ["auto", ...j()], W = () => [Et, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...j()], Q = () => [l, Et, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...j()], V = () => [Et, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...j()], b = () => [e, $, P], L = () => [...C(), wi, Qu, {
    position: [$, P]
  }], ae = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], At = () => ["auto", "cover", "contain", nf, Wu, {
    size: [$, P]
  }], Gt = () => [Hn, Yt, zt], Se = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    c,
    $,
    P
  ], ge = () => ["", K, Yt, zt], dt = () => ["solid", "dashed", "dotted", "double"], or = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], ce = () => [K, Hn, tf, Yu], Tn = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    O,
    $,
    P
  ], f = () => ["none", K, $, P], p = () => ["none", K, $, P], m = () => [K, $, P], k = () => [Et, "full", ...j()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [mt],
      breakpoint: [mt],
      color: [Xs],
      container: [mt],
      "drop-shadow": [mt],
      ease: ["in", "out", "in-out"],
      font: [Ku],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [mt],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [mt],
      shadow: [mt],
      spacing: ["px", K],
      text: [mt],
      "text-shadow": [mt],
      tracking: ["tighter", "tight", "normal", "wide", "wider", "widest"]
    },
    classGroups: {
      // --------------
      // --- Layout ---
      // --------------
      /**
       * Aspect Ratio
       * @see https://tailwindcss.com/docs/aspect-ratio
       */
      aspect: [{
        aspect: ["auto", "square", Et, P, $, A]
      }],
      /**
       * Container
       * @see https://tailwindcss.com/docs/container
       * @deprecated since Tailwind CSS v4.0.0
       */
      container: ["container"],
      /**
       * Container Type
       * @see https://tailwindcss.com/docs/responsive-design#container-queries
       */
      "container-type": [{
        "@container": ["", "normal", "size", $, P]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [Gu],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [K, "auto", P, $, l]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": v()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": v()
      }],
      /**
       * Break Inside
       * @see https://tailwindcss.com/docs/break-inside
       */
      "break-inside": [{
        "break-inside": ["auto", "avoid", "avoid-page", "avoid-column"]
      }],
      /**
       * Box Decoration Break
       * @see https://tailwindcss.com/docs/box-decoration-break
       */
      "box-decoration": [{
        "box-decoration": ["slice", "clone"]
      }],
      /**
       * Box Sizing
       * @see https://tailwindcss.com/docs/box-sizing
       */
      box: [{
        box: ["border", "content"]
      }],
      /**
       * Display
       * @see https://tailwindcss.com/docs/display
       */
      display: ["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"],
      /**
       * Screen Reader Only
       * @see https://tailwindcss.com/docs/display#screen-reader-only
       */
      sr: ["sr-only"],
      /**
       * Not Screen Reader Only
       * @see https://tailwindcss.com/docs/display#screen-reader-only
       */
      "not-sr": ["not-sr-only"],
      /**
       * Floats
       * @see https://tailwindcss.com/docs/float
       */
      float: [{
        float: ["right", "left", "none", "start", "end"]
      }],
      /**
       * Clear
       * @see https://tailwindcss.com/docs/clear
       */
      clear: [{
        clear: ["left", "right", "both", "none", "start", "end"]
      }],
      /**
       * Isolation
       * @see https://tailwindcss.com/docs/isolation
       */
      isolation: ["isolate", "isolation-auto"],
      /**
       * Contain
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      contain: [{
        contain: ["none", "content", "strict", $, P]
      }],
      /**
       * Contain Size
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-size": [{
        contain: ["size", "inline-size"]
      }],
      /**
       * Contain Layout
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-layout": ["contain-layout"],
      /**
       * Contain Paint
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-paint": ["contain-paint"],
      /**
       * Contain Style
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-style": ["contain-style"],
      /**
       * Object Fit
       * @see https://tailwindcss.com/docs/object-fit
       */
      "object-fit": [{
        object: ["contain", "cover", "fill", "none", "scale-down"]
      }],
      /**
       * Object Position
       * @see https://tailwindcss.com/docs/object-position
       */
      "object-position": [{
        object: H()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: te()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": te()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": te()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: ne()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": ne()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": ne()
      }],
      /**
       * Position
       * @see https://tailwindcss.com/docs/position
       */
      position: ["static", "fixed", "absolute", "relative", "sticky"],
      /**
       * Inset
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      inset: [{
        inset: fe()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": fe()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": fe()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": fe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: fe()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": fe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: fe()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": fe()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": fe()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: fe()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: fe()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: fe()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: fe()
      }],
      /**
       * Visibility
       * @see https://tailwindcss.com/docs/visibility
       */
      visibility: ["visible", "invisible", "collapse"],
      /**
       * Z-Index
       * @see https://tailwindcss.com/docs/z-index
       */
      z: [{
        z: [ot, "auto", $, P]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [Et, "full", "auto", l, ...j()]
      }],
      /**
       * Flex Direction
       * @see https://tailwindcss.com/docs/flex-direction
       */
      "flex-direction": [{
        flex: ["row", "row-reverse", "col", "col-reverse"]
      }],
      /**
       * Flex Wrap
       * @see https://tailwindcss.com/docs/flex-wrap
       */
      "flex-wrap": [{
        flex: ["nowrap", "wrap", "wrap-reverse"]
      }],
      /**
       * Flex
       * @see https://tailwindcss.com/docs/flex
       */
      flex: [{
        flex: [K, Et, "auto", "initial", "none", $, P]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", K, $, P]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", K, $, P]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [ot, "first", "last", "none", $, P]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": je()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: me()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": He()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": He()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": je()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: me()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": He()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": He()
      }],
      /**
       * Grid Auto Flow
       * @see https://tailwindcss.com/docs/grid-auto-flow
       */
      "grid-flow": [{
        "grid-flow": ["row", "col", "dense", "row-dense", "col-dense"]
      }],
      /**
       * Grid Auto Columns
       * @see https://tailwindcss.com/docs/grid-auto-columns
       */
      "auto-cols": [{
        "auto-cols": Ke()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": Ke()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: j()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": j()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": j()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...Qe(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...Ge(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...Ge()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...Qe()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...Ge(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...Ge(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": Qe()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...Ge(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...Ge()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: j()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: j()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: j()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: j()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: j()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: j()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: j()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: j()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: j()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: j()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: j()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: re()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: re()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: re()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: re()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: re()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: re()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: re()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: re()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: re()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: re()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: re()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": j()
      }],
      /**
       * Space Between X Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x-reverse": ["space-x-reverse"],
      /**
       * Space Between Y
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y": [{
        "space-y": j()
      }],
      /**
       * Space Between Y Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y-reverse": ["space-y-reverse"],
      // --------------
      // --- Sizing ---
      // --------------
      /**
       * Size
       * @see https://tailwindcss.com/docs/width#setting-both-width-and-height
       */
      size: [{
        size: W()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...Q()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...Q()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...Q()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...V()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...V()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...V()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [l, "screen", ...W()]
      }],
      /**
       * Min-Width
       * @see https://tailwindcss.com/docs/min-width
       */
      "min-w": [{
        "min-w": [
          l,
          "screen",
          /** Deprecated. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "none",
          ...W()
        ]
      }],
      /**
       * Max-Width
       * @see https://tailwindcss.com/docs/max-width
       */
      "max-w": [{
        "max-w": [
          l,
          "screen",
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "prose",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          {
            screen: [s]
          },
          ...W()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...W()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...W()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...W()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", r, Yt, zt]
      }],
      /**
       * Font Smoothing
       * @see https://tailwindcss.com/docs/font-smoothing
       */
      "font-smoothing": ["antialiased", "subpixel-antialiased"],
      /**
       * Font Style
       * @see https://tailwindcss.com/docs/font-style
       */
      "font-style": ["italic", "not-italic"],
      /**
       * Font Weight
       * @see https://tailwindcss.com/docs/font-weight
       */
      "font-weight": [{
        font: [n, sf, Xu]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", Hn, $, P]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [rf, Zu, t]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [$, P]
      }],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-normal": ["normal-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-ordinal": ["ordinal"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-slashed-zero": ["slashed-zero"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-figure": ["lining-nums", "oldstyle-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-spacing": ["proportional-nums", "tabular-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
      /**
       * Letter Spacing
       * @see https://tailwindcss.com/docs/letter-spacing
       */
      tracking: [{
        tracking: [o, $, P]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [K, "none", $, P]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: [
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          i,
          ...j()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", $, P]
      }],
      /**
       * List Style Position
       * @see https://tailwindcss.com/docs/list-style-position
       */
      "list-style-position": [{
        list: ["inside", "outside"]
      }],
      /**
       * List Style Type
       * @see https://tailwindcss.com/docs/list-style-type
       */
      "list-style-type": [{
        list: ["disc", "decimal", "none", $, P]
      }],
      /**
       * Text Alignment
       * @see https://tailwindcss.com/docs/text-align
       */
      "text-alignment": [{
        text: ["left", "center", "right", "justify", "start", "end"]
      }],
      /**
       * Placeholder Color
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://v3.tailwindcss.com/docs/placeholder-color
       */
      "placeholder-color": [{
        placeholder: b()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: b()
      }],
      /**
       * Text Decoration
       * @see https://tailwindcss.com/docs/text-decoration
       */
      "text-decoration": ["underline", "overline", "line-through", "no-underline"],
      /**
       * Text Decoration Style
       * @see https://tailwindcss.com/docs/text-decoration-style
       */
      "text-decoration-style": [{
        decoration: [...dt(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [K, "from-font", "auto", Yt, wi, zt]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: b()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [K, "auto", $, P]
      }],
      /**
       * Text Transform
       * @see https://tailwindcss.com/docs/text-transform
       */
      "text-transform": ["uppercase", "lowercase", "capitalize", "normal-case"],
      /**
       * Text Overflow
       * @see https://tailwindcss.com/docs/text-overflow
       */
      "text-overflow": ["text-ellipsis", "text-clip"],
      /**
       * Truncate
       * @see https://tailwindcss.com/docs/text-overflow
       */
      truncate: ["truncate"],
      /**
       * Text Wrap
       * @see https://tailwindcss.com/docs/text-wrap
       */
      "text-wrap": [{
        text: ["wrap", "nowrap", "balance", "pretty"]
      }],
      /**
       * Text Indent
       * @see https://tailwindcss.com/docs/text-indent
       */
      indent: [{
        indent: j()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [ot, $, P]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", $, P]
      }],
      /**
       * Whitespace
       * @see https://tailwindcss.com/docs/whitespace
       */
      whitespace: [{
        whitespace: ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"]
      }],
      /**
       * Word Break
       * @see https://tailwindcss.com/docs/word-break
       */
      break: [{
        break: ["normal", "words", "all", "keep"]
      }],
      /**
       * Overflow Wrap
       * @see https://tailwindcss.com/docs/overflow-wrap
       */
      wrap: [{
        wrap: ["break-word", "anywhere", "normal"]
      }],
      /**
       * Hyphens
       * @see https://tailwindcss.com/docs/hyphens
       */
      hyphens: [{
        hyphens: ["none", "manual", "auto"]
      }],
      /**
       * Content
       * @see https://tailwindcss.com/docs/content
       */
      content: [{
        content: ["none", $, P]
      }],
      // -------------------
      // --- Backgrounds ---
      // -------------------
      /**
       * Background Attachment
       * @see https://tailwindcss.com/docs/background-attachment
       */
      "bg-attachment": [{
        bg: ["fixed", "local", "scroll"]
      }],
      /**
       * Background Clip
       * @see https://tailwindcss.com/docs/background-clip
       */
      "bg-clip": [{
        "bg-clip": ["border", "padding", "content", "text"]
      }],
      /**
       * Background Origin
       * @see https://tailwindcss.com/docs/background-origin
       */
      "bg-origin": [{
        "bg-origin": ["border", "padding", "content"]
      }],
      /**
       * Background Position
       * @see https://tailwindcss.com/docs/background-position
       */
      "bg-position": [{
        bg: L()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: ae()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: At()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, ot, $, P],
          radial: ["", $, P],
          conic: ["", ot, $, P]
        }, of, ef]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: b()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: Gt()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: Gt()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: Gt()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: b()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: b()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: b()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: Se()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": Se()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": Se()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": Se()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": Se()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": Se()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": Se()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": Se()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": Se()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": Se()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": Se()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": Se()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": Se()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": Se()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": Se()
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: ge()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": ge()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": ge()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": ge()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": ge()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": ge()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": ge()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": ge()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": ge()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": ge()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": ge()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": ge()
      }],
      /**
       * Divide Width X Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x-reverse": ["divide-x-reverse"],
      /**
       * Divide Width Y
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y": [{
        "divide-y": ge()
      }],
      /**
       * Divide Width Y Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y-reverse": ["divide-y-reverse"],
      /**
       * Border Style
       * @see https://tailwindcss.com/docs/border-style
       */
      "border-style": [{
        border: [...dt(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...dt(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: b()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": b()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": b()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": b()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": b()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": b()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": b()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": b()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": b()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": b()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": b()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: b()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...dt(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [K, $, P]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", K, Yt, zt]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: b()
      }],
      // ---------------
      // --- Effects ---
      // ---------------
      /**
       * Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow
       */
      shadow: [{
        shadow: [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          // Deprecated since Tailwind CSS v4.0.0
          "inner",
          "none",
          u,
          Nr,
          Vr
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: b()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", d, Nr, Vr]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": b()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: ge()
      }],
      /**
       * Ring Width Inset
       * @see https://v3.tailwindcss.com/docs/ring-width#inset-rings
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-w-inset": ["ring-inset"],
      /**
       * Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-ring-color
       */
      "ring-color": [{
        ring: b()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [K, zt]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": b()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": ge()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": b()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", h, Nr, Vr]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": b()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [K, $, P]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...or(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": or()
      }],
      /**
       * Mask Clip
       * @see https://tailwindcss.com/docs/mask-clip
       */
      "mask-clip": [{
        "mask-clip": ["border", "padding", "content", "fill", "stroke", "view"]
      }, "mask-no-clip"],
      /**
       * Mask Composite
       * @see https://tailwindcss.com/docs/mask-composite
       */
      "mask-composite": [{
        mask: ["add", "subtract", "intersect", "exclude"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image-linear-pos": [{
        "mask-linear": [K, $, P]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": ce()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": ce()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": b()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": b()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": ce()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": ce()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": b()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": b()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": ce()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": ce()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": b()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": b()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": ce()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": ce()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": b()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": b()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": ce()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": ce()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": b()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": b()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": ce()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": ce()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": b()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": b()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": ce()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": ce()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": b()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": b()
      }],
      "mask-image-radial": [{
        "mask-radial": [$, P]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": ce()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": ce()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": b()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": b()
      }],
      "mask-image-radial-shape": [{
        mask: ["circle", "ellipse"]
      }],
      "mask-image-radial-size": [{
        "mask-radial": [{
          closest: ["side", "corner"],
          farthest: ["side", "corner"]
        }]
      }],
      "mask-image-radial-pos": [{
        "mask-radial-at": H()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [K, $, P]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": ce()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": ce()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": b()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": b()
      }],
      /**
       * Mask Mode
       * @see https://tailwindcss.com/docs/mask-mode
       */
      "mask-mode": [{
        mask: ["alpha", "luminance", "match"]
      }],
      /**
       * Mask Origin
       * @see https://tailwindcss.com/docs/mask-origin
       */
      "mask-origin": [{
        "mask-origin": ["border", "padding", "content", "fill", "stroke", "view"]
      }],
      /**
       * Mask Position
       * @see https://tailwindcss.com/docs/mask-position
       */
      "mask-position": [{
        mask: L()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: ae()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: At()
      }],
      /**
       * Mask Type
       * @see https://tailwindcss.com/docs/mask-type
       */
      "mask-type": [{
        "mask-type": ["alpha", "luminance"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image": [{
        mask: ["none", $, P]
      }],
      // ---------------
      // --- Filters ---
      // ---------------
      /**
       * Filter
       * @see https://tailwindcss.com/docs/filter
       */
      filter: [{
        filter: [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          $,
          P
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: Tn()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [K, $, P]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [K, $, P]
      }],
      /**
       * Drop Shadow
       * @see https://tailwindcss.com/docs/drop-shadow
       */
      "drop-shadow": [{
        "drop-shadow": [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          "none",
          g,
          Nr,
          Vr
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": b()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", K, $, P]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [K, $, P]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", K, $, P]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [K, $, P]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", K, $, P]
      }],
      /**
       * Backdrop Filter
       * @see https://tailwindcss.com/docs/backdrop-filter
       */
      "backdrop-filter": [{
        "backdrop-filter": [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          $,
          P
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": Tn()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [K, $, P]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [K, $, P]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", K, $, P]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [K, $, P]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", K, $, P]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [K, $, P]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [K, $, P]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", K, $, P]
      }],
      // --------------
      // --- Tables ---
      // --------------
      /**
       * Border Collapse
       * @see https://tailwindcss.com/docs/border-collapse
       */
      "border-collapse": [{
        border: ["collapse", "separate"]
      }],
      /**
       * Border Spacing
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing": [{
        "border-spacing": j()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": j()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": j()
      }],
      /**
       * Table Layout
       * @see https://tailwindcss.com/docs/table-layout
       */
      "table-layout": [{
        table: ["auto", "fixed"]
      }],
      /**
       * Caption Side
       * @see https://tailwindcss.com/docs/caption-side
       */
      caption: [{
        caption: ["top", "bottom"]
      }],
      // ---------------------------------
      // --- Transitions and Animation ---
      // ---------------------------------
      /**
       * Transition Property
       * @see https://tailwindcss.com/docs/transition-property
       */
      transition: [{
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", $, P]
      }],
      /**
       * Transition Behavior
       * @see https://tailwindcss.com/docs/transition-behavior
       */
      "transition-behavior": [{
        transition: ["normal", "discrete"]
      }],
      /**
       * Transition Duration
       * @see https://tailwindcss.com/docs/transition-duration
       */
      duration: [{
        duration: [K, "initial", $, P]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", M, $, P]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [K, $, P]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", S, $, P]
      }],
      // ------------------
      // --- Transforms ---
      // ------------------
      /**
       * Backface Visibility
       * @see https://tailwindcss.com/docs/backface-visibility
       */
      backface: [{
        backface: ["hidden", "visible"]
      }],
      /**
       * Perspective
       * @see https://tailwindcss.com/docs/perspective
       */
      perspective: [{
        perspective: [_, $, P]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": H()
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: f()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": f()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": f()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": f()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: p()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": p()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": p()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": p()
      }],
      /**
       * Scale 3D
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-3d": ["scale-3d"],
      /**
       * Skew
       * @see https://tailwindcss.com/docs/skew
       */
      skew: [{
        skew: m()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": m()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": m()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [$, P, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: H()
      }],
      /**
       * Transform Style
       * @see https://tailwindcss.com/docs/transform-style
       */
      "transform-style": [{
        transform: ["3d", "flat"]
      }],
      /**
       * Transform Box
       * @see https://github.com/tailwindlabs/tailwindcss/pull/13248
       */
      "transform-box": [{
        transform: ["content", "border", "fill", "stroke", "view"]
      }],
      /**
       * Translate
       * @see https://tailwindcss.com/docs/translate
       */
      translate: [{
        translate: k()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": k()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": k()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": k()
      }],
      /**
       * Translate None
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-none": ["translate-none"],
      /**
       * Translate 3D
       * @see https://github.com/tailwindlabs/tailwindcss/pull/13248
       */
      "translate-3d": ["translate-3d"],
      /**
       * Zoom
       * @see https://tailwindcss.com/docs/zoom
       */
      zoom: [{
        zoom: [ot, $, P]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: b()
      }],
      /**
       * Appearance
       * @see https://tailwindcss.com/docs/appearance
       */
      appearance: [{
        appearance: ["none", "auto"]
      }],
      /**
       * Caret Color
       * @see https://tailwindcss.com/docs/just-in-time-mode#caret-color-utilities
       */
      "caret-color": [{
        caret: b()
      }],
      /**
       * Color Scheme
       * @see https://tailwindcss.com/docs/color-scheme
       */
      "color-scheme": [{
        scheme: ["normal", "dark", "light", "light-dark", "only-dark", "only-light"]
      }],
      /**
       * Cursor
       * @see https://tailwindcss.com/docs/cursor
       */
      cursor: [{
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", $, P]
      }],
      /**
       * Field Sizing
       * @see https://tailwindcss.com/docs/field-sizing
       */
      "field-sizing": [{
        "field-sizing": ["fixed", "content"]
      }],
      /**
       * Pointer Events
       * @see https://tailwindcss.com/docs/pointer-events
       */
      "pointer-events": [{
        "pointer-events": ["auto", "none"]
      }],
      /**
       * Resize
       * @see https://tailwindcss.com/docs/resize
       */
      resize: [{
        resize: ["none", "", "y", "x"]
      }],
      /**
       * Scroll Behavior
       * @see https://tailwindcss.com/docs/scroll-behavior
       */
      "scroll-behavior": [{
        scroll: ["auto", "smooth"]
      }],
      /**
       * Scrollbar Thumb Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-thumb-color": [{
        "scrollbar-thumb": b()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": b()
      }],
      /**
       * Scrollbar Gutter
       * @see https://tailwindcss.com/docs/scrollbar-gutter
       */
      "scrollbar-gutter": [{
        "scrollbar-gutter": ["auto", "stable", "both"]
      }],
      /**
       * Scrollbar Width
       * @see https://tailwindcss.com/docs/scrollbar-width
       */
      "scrollbar-w": [{
        scrollbar: ["auto", "thin", "none"]
      }],
      /**
       * Scroll Margin
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-m": [{
        "scroll-m": j()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": j()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": j()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": j()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": j()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": j()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": j()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": j()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": j()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": j()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": j()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": j()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": j()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": j()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": j()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": j()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": j()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": j()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": j()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": j()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": j()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": j()
      }],
      /**
       * Scroll Snap Align
       * @see https://tailwindcss.com/docs/scroll-snap-align
       */
      "snap-align": [{
        snap: ["start", "end", "center", "align-none"]
      }],
      /**
       * Scroll Snap Stop
       * @see https://tailwindcss.com/docs/scroll-snap-stop
       */
      "snap-stop": [{
        snap: ["normal", "always"]
      }],
      /**
       * Scroll Snap Type
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-type": [{
        snap: ["none", "x", "y", "both"]
      }],
      /**
       * Scroll Snap Type Strictness
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-strictness": [{
        snap: ["mandatory", "proximity"]
      }],
      /**
       * Touch Action
       * @see https://tailwindcss.com/docs/touch-action
       */
      touch: [{
        touch: ["auto", "none", "manipulation"]
      }],
      /**
       * Touch Action X
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-x": [{
        "touch-pan": ["x", "left", "right"]
      }],
      /**
       * Touch Action Y
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-y": [{
        "touch-pan": ["y", "up", "down"]
      }],
      /**
       * Touch Action Pinch Zoom
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-pz": ["touch-pinch-zoom"],
      /**
       * User Select
       * @see https://tailwindcss.com/docs/user-select
       */
      select: [{
        select: ["none", "text", "all", "auto"]
      }],
      /**
       * Will Change
       * @see https://tailwindcss.com/docs/will-change
       */
      "will-change": [{
        "will-change": ["auto", "scroll", "contents", "transform", $, P]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...b()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [K, Yt, zt, Ju]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...b()]
      }],
      // ---------------------
      // --- Accessibility ---
      // ---------------------
      /**
       * Forced Color Adjust
       * @see https://tailwindcss.com/docs/forced-color-adjust
       */
      "forced-color-adjust": [{
        "forced-color-adjust": ["auto", "none"]
      }]
    },
    conflictingClassGroups: {
      "container-named": ["container-type"],
      overflow: ["overflow-x", "overflow-y"],
      overscroll: ["overscroll-x", "overscroll-y"],
      inset: ["inset-x", "inset-y", "inset-bs", "inset-be", "start", "end", "top", "right", "bottom", "left"],
      "inset-x": ["start", "end", "right", "left"],
      "inset-y": ["inset-bs", "inset-be", "top", "bottom"],
      flex: ["basis", "grow", "shrink"],
      gap: ["gap-x", "gap-y"],
      "place-content": ["align-content", "justify-content"],
      "place-items": ["align-items", "justify-items"],
      "place-self": ["align-self", "justify-self"],
      p: ["px", "py", "ps", "pe", "pbs", "pbe", "pt", "pr", "pb", "pl"],
      px: ["ps", "pe", "pr", "pl"],
      py: ["pbs", "pbe", "pt", "pb"],
      m: ["mx", "my", "ms", "me", "mbs", "mbe", "mt", "mr", "mb", "ml"],
      mx: ["ms", "me", "mr", "ml"],
      my: ["mbs", "mbe", "mt", "mb"],
      size: ["w", "h"],
      // Kept for compatibility although Tailwind CSS v4 doesn't need it: font sizes without a line-height modifier don't override an earlier `leading-*` class (see `conflictingClassGroupModifiers` below). Removing it in v3.7.1 changed merge results that projects relied on, so it was restored and stays until the next major version. Overriding it with an empty array opts into the Tailwind CSS v4 behavior, see the configuration docs.
      "font-size": ["leading"],
      "fvn-normal": ["fvn-ordinal", "fvn-slashed-zero", "fvn-figure", "fvn-spacing", "fvn-fraction"],
      "fvn-ordinal": ["fvn-normal"],
      "fvn-slashed-zero": ["fvn-normal"],
      "fvn-figure": ["fvn-normal"],
      "fvn-spacing": ["fvn-normal"],
      "fvn-fraction": ["fvn-normal"],
      "line-clamp": ["display", "overflow"],
      // Tailwind emits `truncate` before the `overflow`, `text-overflow` and `whitespace` utilities, so keeping an earlier `overflow-x-auto` or `whitespace-normal` undoes part of it. A later one is meant to override just its own property.
      truncate: ["text-overflow", "overflow", "overflow-x", "overflow-y", "whitespace"],
      // Tailwind emits these utilities after `sr-only`, so keeping an earlier `relative` or `p-4` undoes the hide. Removing them is safe because `not-sr-only` resets the same properties when the element is revealed.
      // Border width and min/max sizes stay independent because `not-sr-only` doesn't reset them, so they still apply once the element is revealed. While hidden they don't undo the hide: the element is absolutely positioned and clipped away.
      // `not-sr-only` only conflicts with `sr-only`: Tailwind emits these utilities after it too, so an earlier `relative` or `p-4` is meant to apply once the element is visible.
      sr: ["not-sr", "position", "size", "w", "h", "p", "px", "py", "ps", "pe", "pbs", "pbe", "pt", "pr", "pb", "pl", "m", "mx", "my", "ms", "me", "mbs", "mbe", "mt", "mr", "mb", "ml", "overflow", "overflow-x", "overflow-y", "whitespace"],
      "not-sr": ["sr"],
      rounded: ["rounded-s", "rounded-e", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-ss", "rounded-se", "rounded-ee", "rounded-es", "rounded-tl", "rounded-tr", "rounded-br", "rounded-bl"],
      "rounded-s": ["rounded-ss", "rounded-es"],
      "rounded-e": ["rounded-se", "rounded-ee"],
      "rounded-t": ["rounded-tl", "rounded-tr"],
      "rounded-r": ["rounded-tr", "rounded-br"],
      "rounded-b": ["rounded-br", "rounded-bl"],
      "rounded-l": ["rounded-tl", "rounded-bl"],
      "border-spacing": ["border-spacing-x", "border-spacing-y"],
      "border-w": ["border-w-x", "border-w-y", "border-w-s", "border-w-e", "border-w-bs", "border-w-be", "border-w-t", "border-w-r", "border-w-b", "border-w-l"],
      "border-w-x": ["border-w-s", "border-w-e", "border-w-r", "border-w-l"],
      "border-w-y": ["border-w-bs", "border-w-be", "border-w-t", "border-w-b"],
      "border-color": ["border-color-x", "border-color-y", "border-color-s", "border-color-e", "border-color-bs", "border-color-be", "border-color-t", "border-color-r", "border-color-b", "border-color-l"],
      "border-color-x": ["border-color-s", "border-color-e", "border-color-r", "border-color-l"],
      "border-color-y": ["border-color-bs", "border-color-be", "border-color-t", "border-color-b"],
      "mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
      "mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
      "mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
      "mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
      "mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
      "mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
      "mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
      "mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
      translate: ["translate-x", "translate-y", "translate-none"],
      "translate-none": ["translate", "translate-x", "translate-y", "translate-z", "translate-3d"],
      "translate-x": ["translate-none"],
      "translate-y": ["translate-none"],
      "translate-z": ["translate-none"],
      // `translate-3d` only switches the `translate` property to all three axis variables, so it composes with the axis utilities like `scale-3d` does with the scale ones. Only `translate-none` sets the property to something else.
      "translate-3d": ["translate-none"],
      "scroll-m": ["scroll-mx", "scroll-my", "scroll-ms", "scroll-me", "scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"],
      "scroll-mx": ["scroll-ms", "scroll-me", "scroll-mr", "scroll-ml"],
      "scroll-my": ["scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mb"],
      "scroll-p": ["scroll-px", "scroll-py", "scroll-ps", "scroll-pe", "scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"],
      "scroll-px": ["scroll-ps", "scroll-pe", "scroll-pr", "scroll-pl"],
      "scroll-py": ["scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pb"],
      contain: ["contain-size", "contain-layout", "contain-paint", "contain-style"],
      "contain-size": ["contain"],
      "contain-layout": ["contain"],
      "contain-paint": ["contain"],
      "contain-style": ["contain"],
      touch: ["touch-x", "touch-y", "touch-pz"],
      "touch-x": ["touch"],
      "touch-y": ["touch"],
      "touch-pz": ["touch"]
    },
    conflictingClassGroupModifiers: {
      // Only a font size with a line-height modifier like `text-lg/7` sets `line-height` directly. Without a modifier, font sizes don't conflict with `leading-*` in Tailwind CSS v4: arbitrary ones only set `font-size`, and the theme ones set `line-height: var(--tw-leading, …)`, so an earlier `leading-*` keeps applying. This entry is what's left when the `font-size` conflict in `conflictingClassGroups` is removed.
      "font-size": ["leading"]
    },
    postfixLookupClassGroups: ["container-type"],
    orderSensitiveModifiers: ["*", "**", "after", "backdrop", "before", "details-content", "file", "first-letter", "first-line", "marker", "placeholder", "selection"]
  };
}, cf = /* @__PURE__ */ Pu(af);
function sl(...e) {
  return cf(Bs(e));
}
const uf = ["type"], Jt = {
  __name: "Bouton",
  props: {
    variante: { type: String, default: "plein" },
    taille: { type: String, default: "md" },
    type: { type: String, default: "button" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e;
    return (r, n) => (G(), Pe("button", {
      type: e.type,
      class: Kt(F(sl)(F(fu)({ variante: e.variante, taille: e.taille }), t.class))
    }, [
      Pt(r.$slots, "default")
    ], 10, uf));
  }
}, Dr = {
  __name: "Pastille",
  props: {
    ton: { type: String, default: "neutre" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e, r = {
      neutre: "border-black/[0.08] bg-paper text-ink-soft dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70",
      encre: "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink",
      alerte: "border-amber-ink/20 bg-amber-soft text-amber-ink dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200"
    };
    return (n, o) => (G(), Pe("span", {
      class: Kt(F(sl)("inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium", r[e.ton], t.class))
    }, [
      Pt(n.$slots, "default")
    ], 2));
  }
};
function yi(e) {
  return typeof e == "string" ? `'${e}'` : new df().serialize(e);
}
const ff = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Lr = /* @__PURE__ */ function() {
  const e = /* @__PURE__ */ new Uint8Array(128);
  for (let t = 0; t < 69; t++) e[ff.charCodeAt(t)] = t + 1;
  for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
  return e;
}();
function Kn(e, t) {
  if (e === t) return 0;
  const r = Math.min(e.length, t.length);
  let n = 0;
  for (let o = 0; o < r; o++) {
    const i = e.charCodeAt(o), s = t.charCodeAt(o);
    if (i === s) continue;
    const l = i < 128 && Lr[i] ? Lr[i] : i + 128, a = s < 128 && Lr[s] ? Lr[s] : s + 128;
    if (l !== a) return l < a ? -1 : 1;
    n === 0 && (n = i > s ? -1 : 1);
  }
  return e.length !== t.length ? e.length < t.length ? -1 : 1 : n;
}
const df = /* @__PURE__ */ function() {
  var t;
  class e {
    constructor() {
      Mo(this, t, /* @__PURE__ */ new Map());
    }
    compare(n, o) {
      const i = typeof n, s = typeof o;
      return i === "string" && s === "string" ? Kn(n, o) : i === "number" && s === "number" ? n - o : Kn(this.serialize(n, !0), this.serialize(o, !0));
    }
    serialize(n, o) {
      if (n === null) return "null";
      switch (typeof n) {
        case "string":
          return o ? n : `'${n}'`;
        case "bigint":
          return `${n}n`;
        case "object":
          return this.$object(n);
        case "function":
          return this.$function(n);
      }
      return String(n);
    }
    serializeObject(n) {
      const o = Object.prototype.toString.call(n);
      if (o !== "[object Object]") return this.serializeBuiltInType(o.length < 10 ? `unknown:${o}` : o.slice(8, -1), n);
      const i = n.constructor, s = i === Object || i === void 0 ? "" : i.name;
      if (s !== "" && globalThis[s] === i) return this.serializeBuiltInType(s, n);
      if ("toJSON" in n && typeof n.toJSON == "function") {
        const c = n.toJSON();
        return s + (c !== null && typeof c == "object" ? this.$object(c) : `(${this.serialize(c)})`);
      }
      const l = Object.keys(n).sort(Kn);
      let a = `${s}{`;
      for (let c = 0; c < l.length; c++) {
        const u = l[c];
        a += `${u}:${this.serialize(n[u])}`, c < l.length - 1 && (a += ",");
      }
      return a + "}";
    }
    serializeBuiltInType(n, o) {
      const i = this["$" + n];
      if (i) return i.call(this, o);
      if (typeof o.entries == "function") return this.serializeObjectEntries(n, o.entries());
      throw new Error(`Cannot serialize ${n}`);
    }
    serializeObjectEntries(n, o) {
      const i = Array.from(o).sort((l, a) => this.compare(l[0], a[0]));
      let s = `${n}{`;
      for (let l = 0; l < i.length; l++) {
        const [a, c] = i[l];
        s += `${this.serialize(a, !0)}:${this.serialize(c)}`, l < i.length - 1 && (s += ",");
      }
      return s + "}";
    }
    $object(n) {
      let o = ir(this, t).get(n);
      return o === void 0 && (ir(this, t).set(n, `#${ir(this, t).size}`), o = this.serializeObject(n), ir(this, t).set(n, o)), o;
    }
    $function(n) {
      const o = Function.prototype.toString.call(n);
      return o.slice(-15) === "[native code] }" ? `${n.name || ""}()[native]` : `${n.name}(${n.length})${o.replace(/\s*\n\s*/g, "")}`;
    }
    $Array(n) {
      let o = "[";
      for (let i = 0; i < n.length; i++)
        o += this.serialize(n[i]), i < n.length - 1 && (o += ",");
      return o + "]";
    }
    $Date(n) {
      try {
        return `Date(${n.toISOString()})`;
      } catch {
        return "Date(null)";
      }
    }
    $ArrayBuffer(n) {
      return `ArrayBuffer[${new Uint8Array(n).join(",")}]`;
    }
    $Set(n) {
      return `Set${this.$Array(Array.from(n).sort((o, i) => this.compare(o, i)))}`;
    }
    $Map(n) {
      return this.serializeObjectEntries("Map", n.entries());
    }
  }
  t = new WeakMap();
  for (const r of [
    "Error",
    "RegExp",
    "URL"
  ]) e.prototype["$" + r] = function(n) {
    return `${r}(${n})`;
  };
  for (const r of [
    "Int8Array",
    "Uint8Array",
    "Uint8ClampedArray",
    "Int16Array",
    "Uint16Array",
    "Int32Array",
    "Uint32Array",
    "Float32Array",
    "Float64Array"
  ]) e.prototype["$" + r] = function(n) {
    return `${r}[${n.join(",")}]`;
  };
  for (const r of ["BigInt64Array", "BigUint64Array"]) e.prototype["$" + r] = function(n) {
    return `${r}[${n.join("n,")}${n.length > 0 ? "n" : ""}]`;
  };
  return e;
}();
function sn(e, t) {
  return e === t || yi(e) === yi(t);
}
const pf = "2.12.0";
function hf(e, t) {
  return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function mf(e, t) {
  return [(o) => {
    const i = Lt(t, o);
    if (i || i === null) return i;
    throw new Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
  }, (o) => (Ir(t, o), o)];
}
function gf(e, t, r) {
  const n = Symbol.for(`reka-ui@${e}:${hf(t, r)}`);
  return mf(t, n);
}
function Co(e, t) {
  return gf(pf, e, t);
}
function Ao(e) {
  return typeof e == "string" && !e.includes("-");
}
function bf(e, t, r) {
  return !r && t !== "template" && Ao(t) ? e || void 0 : e;
}
const vf = [
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "option",
  "optgroup"
];
function ll(e, t) {
  const r = t.disabled;
  return r != null && r !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && Ao(e) && e !== "template" && !vf.includes(e) ? "true" : void 0;
}
function xi() {
  let e = document.activeElement;
  if (e == null) return null;
  for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null; ) e = e.shadowRoot.activeElement;
  return e;
}
function wf(e) {
  return e == null;
}
function al(e, t) {
  return wf(e) ? !1 : Array.isArray(e) ? e.some((r) => sn(r, t)) : sn(e, t);
}
const yf = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const xf = (e) => typeof e < "u";
function cl(e) {
  var t;
  const r = Qi(e);
  return (t = r == null ? void 0 : r.$el) !== null && t !== void 0 ? t : r;
}
function kf(e) {
  return JSON.parse(JSON.stringify(e));
}
// @__NO_SIDE_EFFECTS__
function Eo(e, t, r, n = {}) {
  var o, i;
  const { clone: s = !1, passive: l = !1, eventName: a, deep: c = !1, defaultValue: u, shouldEmit: d } = n, h = _t(), g = r || (h == null ? void 0 : h.emit) || (h == null || (o = h.$emit) === null || o === void 0 ? void 0 : o.bind(h)) || (h == null || (i = h.proxy) === null || i === void 0 || (i = i.$emit) === null || i === void 0 ? void 0 : i.bind(h == null ? void 0 : h.proxy));
  let O = a;
  t || (t = "modelValue"), O = O || `update:${t.toString()}`;
  const _ = (S) => s ? typeof s == "function" ? s(S) : kf(S) : S, A = () => xf(e[t]) ? _(e[t]) : u, M = (S) => {
    d ? d(S) && g(O, S) : g(O, S);
  };
  if (l) {
    const S = /* @__PURE__ */ be(A());
    let v = !1;
    return yt(() => e[t], (C) => {
      v || (v = !0, S.value = _(C), yn(() => v = !1));
    }), yt(S, (C) => {
      !v && (C !== e[t] || c) && M(C);
    }, { deep: c }), S;
  } else return ke({
    get() {
      return A();
    },
    set(S) {
      M(S);
    }
  });
}
function ul(e) {
  return e ? e.flatMap((t) => t.type === pe ? ul(t.children) : [t]) : [];
}
const [fl] = /* @__PURE__ */ Co("ConfigProvider");
function dl(e) {
  const t = fl({ dir: /* @__PURE__ */ be("ltr") });
  return ke(() => {
    var r;
    return (e == null ? void 0 : e.value) || ((r = t.dir) == null ? void 0 : r.value) || "ltr";
  });
}
function pl(e) {
  return ke(() => {
    var t;
    return Qi(e) ? !!((t = cl(e)) != null && t.closest("form")) : !0;
  });
}
function hl(e) {
  var t;
  if (e && "$el" in e && ["#text", "#comment"].includes((t = e.$el) == null ? void 0 : t.nodeName)) {
    let r = e.$.subTree;
    for (; r.component; ) r = r.component.subTree;
    const n = e.$el.nextElementSibling;
    return r.anchor && n && n.compareDocumentPosition(r.anchor) & 4 ? n : void 0;
  }
  return cl(e);
}
function In() {
  const e = _t(), t = /* @__PURE__ */ be(), r = ke(() => n());
  _n(() => {
    r.value !== n() && la(t);
  });
  function n() {
    return hl(t.value);
  }
  if (!yf) return {
    forwardRef: (d) => {
      t.value = d;
    },
    currentRef: t,
    currentElement: r
  };
  const o = Object.assign({}, e.exposed), i = {};
  for (const d in e.props) Object.defineProperty(i, d, {
    enumerable: !0,
    configurable: !0,
    get: () => e.props[d]
  });
  if (Object.keys(o).length > 0) for (const d in o) Object.defineProperty(i, d, {
    enumerable: !0,
    configurable: !0,
    get: () => o[d]
  });
  Object.defineProperty(i, "$el", {
    enumerable: !0,
    configurable: !0,
    get: () => {
      const d = t.value;
      return d ? d instanceof Element ? d : d.$el : e.vnode.el;
    }
  }), e.exposed = i;
  let s, l, a = [];
  function c(d) {
    let h = 0;
    for (const g in d) if (a[h++] !== g) return !1;
    return h === a.length;
  }
  function u(d) {
    if (!(d && d === s && d === t.value && d.$.exposed === l && d.$el && c(l))) {
      if (t.value = d && "$el" in d && !d.$el ? null : d, s = void 0, l = void 0, a = [], !d || !t.value) {
        e.exposed = i, r.value;
        return;
      }
      if (!(d instanceof Element) && !Object.hasOwn(d, "$el")) {
        const h = d.$.exposed;
        let g = i;
        for (const O in h) {
          a.push(O), g === i && (g = Object.defineProperties({}, Object.getOwnPropertyDescriptors(i)));
          const _ = Object.getOwnPropertyDescriptor(i, O);
          Object.defineProperty(g, O, {
            enumerable: !0,
            configurable: !0,
            get: () => {
              var S, v;
              const A = t.value, M = A instanceof Element || (S = A == null ? void 0 : A.$) == null ? void 0 : S.exposed;
              return M && O in M ? M[O] : (v = _ == null ? void 0 : _.get) == null ? void 0 : v.call(_);
            }
          });
        }
        e.exposed = g, s = d, l = h;
      }
    }
  }
  return {
    forwardRef: u,
    currentRef: t,
    currentElement: r
  };
}
function ml() {
  var t, r;
  const e = (r = (t = _t()) == null ? void 0 : t.vnode) == null ? void 0 : r.scopeId;
  return e ? { [e]: "" } : {};
}
const Gn = Symbol.for("reka-ui:agent"), tr = globalThis[Gn] || (globalThis[Gn] = {});
function gl(e, t, r, n, o) {
  var i;
  (i = tr.root) == null || i.call(tr, e, t, r, n, o);
}
function _f(e, t, r, n) {
  var o;
  (o = tr.item) == null || o.call(tr, e, t, r, n);
}
function Sf(e, t = "reka") {
  const r = fl({ useId: void 0 }), n = r.useId ? r.useId() : Ia();
  return t ? `${t}-${n}` : n;
}
function bl(e, t) {
  if (!t.default) return null;
  const r = ul(t.default()), n = r.findIndex((a) => a.type !== De);
  if (n === -1) return r;
  const o = r[n], i = o.props ? Ue(e, o.props) : e;
  i !== e && delete i.ref;
  const s = qt({
    ...o,
    props: {}
  }, i);
  s.props.disabled === !1 && Ao(s.type) && (s.props.disabled = void 0);
  const l = ll(s.type, s.props);
  return l && (s.props["aria-disabled"] = l), r.length === 1 ? s : (r[n] = s, r);
}
const ki = /* @__PURE__ */ Be({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup() {
    const { attrs: e, slots: t } = _t();
    return () => bl(e, t);
  }
}), Cf = [
  "area",
  "img",
  "input"
];
function io(e) {
  return !!e && typeof e == "object" && (!!e.template || io(e.extends) || Array.isArray(e.mixins) && e.mixins.some(io));
}
function Af(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((r) => typeof r == "function") ? !0 : io(t);
}
const Ef = /^[a-z][\w.-]*$/i, If = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, Tf = /[_.]/;
function Of(e) {
  return !Ef.test(e) || If.test(e) ? !1 : e.includes("-") || !Tf.test(e);
}
function Rf(e) {
  return typeof e == "string" ? !Of(e) : Af(e);
}
const Ht = /* @__PURE__ */ Be({
  name: "Primitive",
  inheritAttrs: !1,
  props: {
    asChild: {
      type: Boolean,
      default: !1
    },
    as: {
      type: [String, Object],
      default: "div"
    }
  },
  setup(e) {
    const { attrs: t, slots: r } = _t(), n = /* @__PURE__ */ X(e), o = n.asChild ? "template" : n.as;
    return typeof o == "string" && Cf.includes(o) ? () => Ut(o, t) : o !== "template" ? () => {
      const s = Rf(n.as) ? "div" : n.as, l = ll(s, t);
      return Ut(s, l ? {
        ...t,
        "aria-disabled": l
      } : t, { default: r.default });
    } : () => bl(t, r);
  }
});
function so() {
  const e = /* @__PURE__ */ be(), t = ke(() => hl(e.value));
  return {
    primitiveElement: e,
    currentElement: t
  };
}
function Mf({ type: e, defaultValue: t, modelValue: r }) {
  const n = r || t;
  return r !== void 0 || t !== void 0 ? Array.isArray(n) ? "multiple" : "single" : e ?? "single";
}
function Pf({ type: e, defaultValue: t, modelValue: r }) {
  return e || Mf({
    type: e,
    defaultValue: t,
    modelValue: r
  });
}
function $f({ type: e, defaultValue: t }) {
  return t !== void 0 ? t : e === "single" ? void 0 : [];
}
function jf(e, t) {
  const r = ke(() => Pf(e)), n = /* @__PURE__ */ Eo(e, "modelValue", t, {
    defaultValue: $f(e),
    passive: e.modelValue === void 0,
    deep: !0
  });
  function o(s) {
    if (r.value === "single") n.value = sn(s, n.value) ? void 0 : s;
    else {
      const l = Array.isArray(n.value) ? [...n.value || []] : [n.value].filter(Boolean);
      if (al(l, s)) {
        const a = l.findIndex((c) => sn(c, s));
        l.splice(a, 1);
      } else l.push(s);
      n.value = l;
    }
  }
  const i = ke(() => r.value === "single");
  return {
    modelValue: n,
    changeModelValue: o,
    isSingle: i
  };
}
const Or = "data-reka-collection-item", vl = `[${Or}]`, lo = "data-disabled";
function Ff(e) {
  return e.getAttribute(lo) !== "";
}
function zf(e) {
  for (let t = 0; t < e.length; t++) {
    const r = e[t];
    if (r.nodeType === 1 && (r.hasAttribute(Or) || r.querySelector(vl))) return !0;
  }
  return !1;
}
function Vf(e) {
  for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
  return !1;
}
let _i, qr = !1;
function Nf(e) {
  const t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
  if (t !== _i && (_i = t, qr = !1, t))
    try {
      const r = e.ownerDocument, n = r.createElement("div"), o = new t(() => {
      });
      o.observe(n, { childList: !0 }), n.appendChild(r.createElement("div"));
      const i = o.takeRecords();
      o.disconnect(), qr = i.length === 1 && i[0].addedNodes.length === 1;
    } catch {
      qr = !1;
    }
  return qr ? t : void 0;
}
function Df(e, t) {
  let r = null, n = [], o = null, i = !1, s = null, l, a = null;
  function c() {
    r = null, o = null, n = [];
  }
  function u() {
    if (c(), a) {
      try {
        s.disconnect();
      } catch {
      }
      a = null;
    }
  }
  function d(_) {
    for (let A = 0; A < _.length; A++) {
      const M = _[A];
      if (M.type === "attributes") {
        if (M.attributeName === lo) {
          o = null;
          continue;
        }
      } else if (!zf(M.addedNodes) && !Vf(M.removedNodes)) continue;
      c();
      return;
    }
  }
  function h(_) {
    const A = /* @__PURE__ */ X(e.value), M = _.querySelectorAll(vl), S = [];
    for (let v = 0; v < M.length; v++) A.has(M[v]) && S.push(M[v]);
    if (i = S.length === A.size, i) n = S;
    else {
      const v = new Set(S);
      n = [];
      for (const C of A.keys()) v.has(C) || n.push(C);
      for (let C = 0; C < S.length; C++) n.push(S[C]);
    }
    r = n.map((v) => /* @__PURE__ */ bn(A.get(v))), o = null;
  }
  function g() {
    const _ = [];
    for (let A = 0; A < n.length; A++) Ff(n[A]) && _.push(r[A]);
    return _;
  }
  function O(_ = !1) {
    const A = t.value;
    if (!A)
      return a && u(), [];
    const M = e.value.size, S = Nf(A);
    if (!S) {
      a && u(), h(A);
      const v = _ ? r : g();
      return c(), v;
    }
    if (a !== A || l !== S)
      u(), l !== S && (s = new S(d), l = S), s.observe(A, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [Or, lo]
      }), a = A;
    else {
      const v = s.takeRecords();
      v.length && d(v);
    }
    return (!r || r.length !== M) && h(A), _ ? r.slice() : i ? (o ?? (o = g())).slice() : g();
  }
  return {
    getItems: O,
    invalidate: c,
    reset: u
  };
}
function wl() {
  const e = /* @__PURE__ */ be(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ be(), r = Df(e, t), n = (c, u = !1) => {
    if (!t.value) return;
    const d = e.value.get(c);
    return d && (u || d.ref.dataset.disabled !== "") ? d : void 0;
  }, o = /* @__PURE__ */ Be({
    name: "CollectionSlot",
    inheritAttrs: !1,
    setup(c, { slots: u, attrs: d }) {
      const { primitiveElement: h, currentElement: g } = so();
      return yt(g, () => {
        t.value = g.value, r.reset();
      }), Zr(() => {
        t.value === g.value && (t.value = void 0, r.reset());
      }), () => Ut(ki, {
        ref: h,
        ...d
      }, u);
    }
  });
  function i(c, u) {
    let d;
    function h() {
      d && (e.value.delete(d), r.invalidate(), d = void 0);
    }
    function g() {
      const O = c.value ?? void 0;
      O !== d && (h(), O && (d = Zn(O), e.value.set(d, {
        ref: O,
        get value() {
          return u();
        }
      }), r.invalidate()));
    }
    _r(g), _n(g), Zr(h);
  }
  const s = /* @__PURE__ */ Be({
    name: "CollectionItem",
    inheritAttrs: !1,
    props: { value: { validator: () => !0 } },
    setup(c, { slots: u, attrs: d }) {
      const { primitiveElement: h, currentElement: g } = so();
      return _a((O) => {
        if (g.value) {
          const _ = Zn(g.value);
          e.value.set(_, {
            ref: g.value,
            value: c.value
          }), r.invalidate(), O(() => {
            e.value.delete(_), r.invalidate();
          });
        }
      }), () => Ut(ki, {
        ...d,
        [Or]: "",
        ref: h
      }, u);
    }
  }), l = ke(() => Array.from(e.value.values())), a = ke(() => e.value.size);
  return {
    collectionRef: t,
    itemMap: e,
    order: r,
    registerItem: i,
    api: {
      getItems: r.getItems,
      getItem: n,
      reactiveItems: l,
      itemMapSize: a,
      CollectionSlot: o,
      CollectionItem: s
    }
  };
}
function yl(e) {
  return Lt(`${e}CollectionProvider`) ?? wl();
}
function Lf(e, t = () => {
}, r = {}) {
  yl(r.key ?? "").registerItem(e, t);
}
function qf(e = {}) {
  const { key: t = "", isProvider: r = !1 } = e, n = `${t}CollectionProvider`;
  let o;
  if (r) {
    o = wl(), Ir(n, o);
    const { order: d } = o;
    Fi(d.reset);
  } else o = yl(t);
  const { getItems: i, getItem: s, reactiveItems: l, itemMapSize: a, CollectionSlot: c, CollectionItem: u } = o.api;
  return {
    getItems: i,
    getItem: s,
    reactiveItems: l,
    itemMapSize: a,
    CollectionSlot: c,
    CollectionItem: u
  };
}
const Si = /* @__PURE__ */ new Set();
var Bf = class {
  constructor(e, t) {
    rt(this, "strong");
    rt(this, "weak");
    /** The raw current key (single) or key set (multiple). */
    rt(this, "current");
    /** Tracked by readers that hold no cell. */
    rt(this, "currentRef");
    rt(this, "activeRef");
    /** Watches the source on first use (see `createKeyedSelector`). */
    rt(this, "pending");
    /** `true` while `update` runs, and the source a call made meanwhile asked for. */
    rt(this, "updating", !1);
    rt(this, "queued");
    this.multiple = e, arguments.length > 1 && this.start(t);
  }
  start(e) {
    this.current = e, this.currentRef = /* @__PURE__ */ Ur(e), this.activeRef = /* @__PURE__ */ Ur(this.isActive(e));
  }
  /** Starts a lazy selector: its first reader pays for the watcher and refs. */
  init() {
    const e = this.pending;
    e && (this.pending = void 0, e());
  }
  isActive(e) {
    return this.multiple ? !!e && e.size > 0 : e != null;
  }
  matches(e, t) {
    return e == null ? !1 : this.multiple ? e.has(t) : e === t;
  }
  cell(e) {
    var t, r;
    return typeof e == "object" || typeof e == "function" ? (t = this.weak) == null ? void 0 : t.get(e) : (r = this.strong) == null ? void 0 : r.get(e);
  }
  get active() {
    return this.init(), this.activeRef.value;
  }
  is(e) {
    if (e == null) return !1;
    this.init();
    const t = this.cell(e);
    return t ? t.ref.value : this.matches(this.currentRef.value, e);
  }
  hold(e) {
    this.init();
    const t = this.cell(e);
    if (t) {
      t.holders++;
      return;
    }
    const r = {
      ref: /* @__PURE__ */ Ur(this.matches(this.current, e)),
      holders: 1
    };
    typeof e == "object" || typeof e == "function" ? (this.weak ?? (this.weak = /* @__PURE__ */ new WeakMap())).set(e, r) : (this.strong ?? (this.strong = /* @__PURE__ */ new Map())).set(e, r);
  }
  release(e) {
    const t = this.cell(e);
    !t || --t.holders > 0 || (typeof e == "object" || typeof e == "function" ? this.weak.delete(e) : this.strong.delete(e));
  }
  flip(e, t) {
    if (e == null) return;
    const r = this.cell(e);
    r && (r.ref.value = t);
  }
  /**
  * Moves the cells and refs from the current source to `next`.
  *
  * A reader that runs synchronously on a flip may change the source again, which calls this
  * again before the first call is done. That call only records its source: the running one
  * applies it once its own flips are out, so cells and refs always end on the latest source,
  * never on the one an interrupted call started with.
  */
  update(e) {
    if (this.queued = { next: e }, !this.updating) {
      this.updating = !0;
      try {
        let t;
        for (; t = this.queued; )
          this.queued = void 0, this.apply(t.next);
      } finally {
        this.updating = !1, this.queued = void 0;
      }
    }
  }
  apply(e) {
    const t = this.current;
    if (this.current = e, this.multiple) {
      const r = t ?? Si, n = e ?? Si;
      for (const o of r) n.has(o) || this.flip(o, !1);
      for (const o of n) r.has(o) || this.flip(o, !0);
    } else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
    this.currentRef.value = e, this.activeRef.value = this.isActive(e);
  }
};
function Uf(e) {
  return Hf(new Bf(!1), e);
}
function Hf(e, t, r) {
  const n = ji();
  return e.pending = () => {
    let o = !1;
    const i = () => yt(t, (s) => {
      if (!o) {
        o = !0, e.start(s);
        return;
      }
      e.update(s);
    }, {
      flush: "sync",
      immediate: !0
    });
    n ? n.run(i) : i();
  }, e;
}
var Kf = class {
  constructor(e) {
    rt(this, "key");
    this.selector = e;
  }
  read(e) {
    return this.set(e), this.selector.is(e);
  }
  set(e) {
    const t = this.key;
    e !== t && (e != null && this.selector.hold(e), t != null && this.selector.release(t), this.key = e);
  }
  release() {
    this.set(void 0);
  }
}, Gf = /* @__PURE__ */ Be({
  __name: "VisuallyHidden",
  props: {
    feature: {
      type: String,
      required: !1,
      default: "focusable"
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
    const t = e;
    function r(n) {
      const { name: o } = n;
      return (t.feature === "fully-hidden" || String(n["aria-hidden"]) === "true") && typeof o == "string" && o ? o : void 0;
    }
    return (n, o) => (G(), he(F(Ht), {
      as: e.as,
      "as-child": e.asChild,
      "aria-label": r(n.$attrs),
      "aria-hidden": e.feature === "fully-hidden" ? "true" : void 0,
      "data-hidden": e.feature === "fully-hidden" ? "" : void 0,
      tabindex: e.feature === "fully-hidden" ? "-1" : void 0,
      style: {
        position: "absolute",
        border: 0,
        width: "1px",
        height: "1px",
        padding: 0,
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0, 0, 0, 0)",
        clipPath: "inset(50%)",
        whiteSpace: "nowrap",
        wordWrap: "normal",
        top: "-1px",
        left: "-1px"
      }
    }, {
      default: de(() => [Pt(n.$slots, "default")]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "aria-label",
      "aria-hidden",
      "data-hidden",
      "tabindex"
    ]));
  }
}), Wf = Gf, Yf = /* @__PURE__ */ Be({
  inheritAttrs: !1,
  __name: "VisuallyHiddenInputBubble",
  props: {
    name: {
      type: String,
      required: !0
    },
    value: {
      type: null,
      required: !0
    },
    checked: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    required: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    feature: {
      type: String,
      required: !1,
      default: "fully-hidden"
    }
  },
  setup(e) {
    const t = e, { primitiveElement: r, currentElement: n } = so(), o = ke(() => t.checked ?? t.value);
    return yt(o, (i, s) => {
      if (!n.value) return;
      const l = n.value, a = window.HTMLInputElement.prototype, c = t.checked === void 0 ? "value" : "checked", d = Object.getOwnPropertyDescriptor(a, c).set;
      if (d && i !== s) {
        const h = new Event("input", { bubbles: !0 }), g = new Event("change", { bubbles: !0 });
        d.call(l, i ?? ""), l.dispatchEvent(h), l.dispatchEvent(g);
      }
    }, { flush: "post" }), (i, s) => (G(), he(Wf, Ue({
      ref_key: "primitiveElement",
      ref: r
    }, {
      ...t,
      ...i.$attrs
    }, { as: "input" }), null, 16));
  }
}), Ci = Yf, Jf = /* @__PURE__ */ Be({
  inheritAttrs: !1,
  __name: "VisuallyHiddenInput",
  props: {
    name: {
      type: String,
      required: !0
    },
    value: {
      type: null,
      required: !0
    },
    checked: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    required: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    feature: {
      type: String,
      required: !1,
      default: "fully-hidden"
    }
  },
  setup(e) {
    const t = e, r = ke(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), n = ke(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
      name: t.name,
      value: t.value
    }] : typeof t.value == "object" && Array.isArray(t.value) ? t.value.flatMap((o, i) => o !== null && typeof o == "object" ? Object.entries(o).map(([s, l]) => ({
      name: `${t.name}[${i}][${s}]`,
      value: l
    })) : {
      name: `${t.name}[${i}]`,
      value: o
    }) : t.value !== null && typeof t.value == "object" && !Array.isArray(t.value) ? Object.entries(t.value).map(([o, i]) => ({
      name: `${t.name}[${o}]`,
      value: i
    })) : []);
    return (o, i) => (G(), Pe(pe, null, [Bt(" We render single input if it's required "), r.value ? (G(), he(Ci, Ue({ key: e.name }, {
      ...t,
      ...o.$attrs
    }, {
      name: e.name,
      value: e.value
    }), null, 16, ["name", "value"])) : (G(!0), Pe(pe, { key: 1 }, gr(n.value, (s) => (G(), he(Ci, Ue({ key: s.name }, { ref_for: !0 }, {
      ...t,
      ...o.$attrs
    }, {
      name: s.name,
      value: s.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
}), xl = Jf;
const Xf = "rovingFocusGroup.onEntryFocus", Zf = {
  bubbles: !1,
  cancelable: !0
}, Qf = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function ed(e, t) {
  return t !== "rtl" ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
function td(e, t, r) {
  const n = ed(e.key, r);
  if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(n)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(n)))
    return Qf[n];
}
function kl(e, t = !1) {
  const r = xi();
  for (const n of e)
    if (n === r || (n.focus({ preventScroll: t }), xi() !== r)) return;
}
function rd(e, t) {
  return e.map((r, n) => e[(t + n) % e.length]);
}
const [nd, od] = /* @__PURE__ */ Co("RovingFocusGroup"), ao = Symbol("RovingFocusGroupNoActiveItem");
function id(e) {
  Ir(ao, e);
}
var sd = /* @__PURE__ */ Be({
  __name: "RovingFocusGroup",
  props: {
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
      default: !1
    },
    currentTabStopId: {
      type: [String, null],
      required: !1
    },
    defaultCurrentTabStopId: {
      type: String,
      required: !1
    },
    preventScrollOnEntryFocus: {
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
      required: !1
    }
  },
  emits: ["entryFocus", "update:currentTabStopId"],
  setup(e, { expose: t, emit: r }) {
    const n = e, o = r, { loop: i, orientation: s, dir: l } = /* @__PURE__ */ ts(n), a = dl(l), c = /* @__PURE__ */ Eo(n, "currentTabStopId", o, {
      defaultValue: n.defaultCurrentTabStopId,
      passive: n.currentTabStopId === void 0
    }), u = /* @__PURE__ */ be(!1), d = /* @__PURE__ */ be(!1), h = /* @__PURE__ */ be(0), { getItems: g, CollectionSlot: O } = qf({ isProvider: !0 });
    function _(v) {
      const C = !d.value;
      if (v.currentTarget && v.target === v.currentTarget && C && !u.value) {
        const H = new CustomEvent(Xf, Zf);
        if (v.currentTarget.dispatchEvent(H), o("entryFocus", H), !H.defaultPrevented) {
          const te = g().map((me) => me.ref).filter((me) => me.dataset.disabled !== ""), ne = te.find((me) => me.getAttribute("data-active") === ""), j = te.find((me) => me.getAttribute("data-highlighted") === ""), fe = te.find((me) => me.id === c.value), je = [
            ne,
            j,
            fe,
            ...te
          ].filter(Boolean);
          kl(je, n.preventScrollOnEntryFocus);
        }
      }
      d.value = !1;
    }
    function A() {
      setTimeout(() => {
        d.value = !1;
      }, 1);
    }
    t({ getItems: g });
    const M = Lt(ao, void 0);
    Ir(ao, void 0);
    let S;
    return od({
      loop: i,
      dir: a,
      orientation: s,
      currentTabStopId: c,
      tabStop: Uf(() => c.value),
      getItems: g,
      onItemFocus: (v) => {
        c.value = v;
      },
      onItemShiftTab: () => {
        u.value = !0;
      },
      onFocusableItemAdd: () => {
        h.value++;
      },
      onFocusableItemRemove: () => {
        h.value--;
      },
      claimPreMountTabStop: (v, C) => !C && !(M != null && M()) ? !1 : (S ?? (S = v), S === v)
    }), (v, C) => (G(), he(F(O), null, {
      default: de(() => [J(F(Ht), {
        tabindex: u.value || h.value === 0 ? -1 : 0,
        "data-orientation": F(s),
        as: e.as,
        "as-child": e.asChild,
        dir: F(a),
        style: { outline: "none" },
        onMousedown: C[0] || (C[0] = (H) => d.value = !0),
        onMouseup: A,
        onFocus: _,
        onBlur: C[1] || (C[1] = (H) => u.value = !1)
      }, {
        default: de(() => [Pt(v.$slots, "default")]),
        _: 3
      }, 8, [
        "tabindex",
        "data-orientation",
        "as",
        "as-child",
        "dir"
      ])]),
      _: 3
    }));
  }
}), ld = sd;
function ad(e) {
  var S;
  const t = nd(), r = Sf(), n = () => {
    var v;
    return ((v = e.tabStopId) == null ? void 0 : v.call(e)) || r;
  }, o = () => {
    var v;
    return ((v = e.focusable) == null ? void 0 : v.call(e)) ?? !0;
  }, i = /* @__PURE__ */ Ur(!1), s = o() && t.claimPreMountTabStop(n(), !!((S = e.active) != null && S.call(e))), l = new Kf(t.tabStop);
  Fi(() => l.release());
  const a = () => l.read(n()) || s && !t.tabStop.active && !i.value;
  let c = !1;
  const u = (v) => {
    v !== c && (c = v, v ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
  };
  _r(() => {
    i.value = !0, u(o());
  }), yt(o, (v) => {
    i.value && u(v);
  }), ds(() => u(!1));
  function d(v) {
    var H;
    if (v.defaultPrevented) return;
    if (v.key === "Tab" && v.shiftKey) {
      t.onItemShiftTab();
      return;
    }
    if (v.target !== v.currentTarget) return;
    const C = td(v, t.orientation.value, t.dir.value);
    if (C !== void 0) {
      if (v.metaKey || v.ctrlKey || v.altKey || !((H = e.allowShiftKey) != null && H.call(e)) && v.shiftKey) return;
      v.preventDefault();
      let te = t.getItems().map((ne) => ne.ref);
      if (C === "last") te.reverse();
      else if (C === "prev" || C === "next") {
        C === "prev" && te.reverse();
        const ne = te.indexOf(v.currentTarget);
        te = t.loop.value ? rd(te, ne + 1) : te.slice(ne + 1);
      }
      yn(() => kl(te));
    }
  }
  let h;
  const g = (v) => {
    v !== h && (h == null || h.removeEventListener("keydown", d), h = v, v == null || v.addEventListener("keydown", d));
  };
  Zr(() => g(void 0));
  const O = () => g(e.element.value ?? void 0);
  _r(O), _n(O), Lf(e.element, () => {
    var v;
    return (v = e.value) == null ? void 0 : v.call(e);
  });
  function _(v) {
    o() ? t.onItemFocus(n()) : v.preventDefault();
  }
  function A() {
    t.onItemFocus(n());
  }
  function M(v) {
    g(v.currentTarget);
  }
  return { attrs: () => {
    var v;
    return {
      [Or]: "",
      tabindex: a() ? 0 : -1,
      "data-orientation": t.orientation.value,
      "data-active": (v = e.active) != null && v.call(e) ? "" : void 0,
      "data-disabled": o() ? void 0 : "",
      onMousedown: _,
      onFocus: A,
      onFocusin: M
    };
  } };
}
var cd = /* @__PURE__ */ Be({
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
    const t = e, r = La(), { forwardRef: n, currentElement: o } = In(), i = ad({
      element: o,
      tabStopId: () => t.tabStopId,
      focusable: () => t.focusable,
      active: () => t.active,
      allowShiftKey: () => t.allowShiftKey,
      value: () => r.value
    });
    function s() {
      let l = r;
      if ("value" in l) {
        const { value: a, ...c } = l;
        l = c;
      }
      return Ue(l, i.attrs());
    }
    return (l, a) => (G(), he(F(Ht), Ue(s(), {
      ref: F(n),
      as: e.as,
      "as-child": e.asChild
    }), {
      default: de(() => [Pt(l.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child"]));
  }
}), ud = cd;
const [_l, fd] = /* @__PURE__ */ Co("ToggleGroupRoot");
var dd = /* @__PURE__ */ Be({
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
    const r = e, n = t, { loop: o, rovingFocus: i, disabled: s, dir: l } = /* @__PURE__ */ ts(r), a = dl(l), { forwardRef: c, currentElement: u } = In(), { modelValue: d, changeModelValue: h, isSingle: g } = jf(r, n), O = pl(u), _ = fd({
      isSingle: g,
      modelValue: d,
      changeModelValue: h,
      dir: a,
      orientation: r.orientation,
      loop: o,
      rovingFocus: i,
      disabled: s
    });
    return gl("toggle-group", _, r, u), id(() => i.value && (d.value == null || Array.isArray(d.value) && d.value.length === 0)), (A, M) => (G(), he(Sn(F(i) ? F(ld) : F(Ht)), {
      "as-child": "",
      orientation: F(i) ? e.orientation : void 0,
      dir: F(a),
      loop: F(i) ? F(o) : void 0
    }, {
      default: de(() => [J(F(Ht), {
        ref: F(c),
        role: "group",
        "as-child": e.asChild,
        as: e.as
      }, {
        default: de(() => [Pt(A.$slots, "default", { modelValue: F(d) }), F(O) && e.name ? (G(), he(xl, {
          key: 0,
          name: e.name,
          required: e.required,
          disabled: F(s),
          value: F(d)
        }, null, 8, [
          "name",
          "required",
          "disabled",
          "value"
        ])) : Bt("v-if", !0)]),
        _: 3
      }, 8, ["as-child", "as"])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), pd = dd, hd = /* @__PURE__ */ Be({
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
    const r = e, n = t, { forwardRef: o, currentElement: i } = In(), s = ml(), l = _l(null), a = /* @__PURE__ */ Eo(r, "modelValue", n, {
      defaultValue: r.defaultValue,
      passive: r.modelValue === void 0
    });
    function c() {
      a.value = !a.value;
    }
    l || gl("toggle", a, r, i);
    const u = ke(() => a.value ? "on" : "off"), d = pl(i);
    return (h, g) => (G(), Pe(pe, null, [J(F(Ht), Ue({
      ref: F(o),
      type: e.as === "button" ? "button" : void 0,
      "as-child": r.asChild,
      as: e.as,
      "aria-pressed": F(a),
      "data-state": u.value,
      "data-disabled": e.disabled ? "" : void 0,
      disabled: F(bf)(e.disabled, r.as, r.asChild)
    }, {
      ...F(s),
      ...h.$attrs
    }, { onClick: c }), {
      default: de(() => [Pt(h.$slots, "default", {
        modelValue: F(a),
        disabled: e.disabled,
        pressed: F(a),
        state: u.value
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
    ]), F(d) && e.name && !F(l) ? (G(), he(xl, Ue({
      key: 0,
      type: "checkbox",
      name: e.name,
      value: F(a),
      checked: !!F(a),
      disabled: e.disabled,
      required: e.required
    }, F(s)), null, 16, [
      "name",
      "value",
      "checked",
      "disabled",
      "required"
    ])) : Bt("v-if", !0)], 64));
  }
}), md = hd, gd = /* @__PURE__ */ Be({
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
    const t = e, r = _l(), n = ke(() => {
      var a;
      return ((a = r.disabled) == null ? void 0 : a.value) || t.disabled;
    }), o = ke(() => al(r.modelValue.value, t.value)), { forwardRef: i, currentElement: s } = In();
    _f(r, t, s);
    const l = ml();
    return (a, c) => (G(), he(Sn(F(r).rovingFocus.value ? F(ud) : F(Ht)), Ue({ "as-child": "" }, F(r).rovingFocus.value ? {
      focusable: !n.value,
      active: o.value
    } : {}), {
      default: de(() => [J(F(md), Ue({
        ...F(l),
        ...t
      }, {
        ref: F(i),
        disabled: n.value,
        "model-value": o.value,
        "onUpdate:modelValue": c[0] || (c[0] = (u) => F(r).changeModelValue(e.value))
      }), {
        default: de((u) => [Pt(a.$slots, "default", Fl(js(u)))]),
        _: 3
      }, 16, ["disabled", "model-value"])]),
      _: 3
    }, 16));
  }
}), bd = gd;
const vd = {
  key: 1,
  class: "tabular-nums text-ink-muted dark:text-white/60"
}, Ai = {
  __name: "Segments",
  props: /* @__PURE__ */ Ba({
    options: { type: Array, required: !0 },
    etiquette: { type: String, required: !0 }
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = Xa(e, "modelValue");
    function r(n) {
      n && (t.value = n);
    }
    return (n, o) => (G(), he(F(pd), {
      type: "single",
      "model-value": t.value,
      "aria-label": e.etiquette,
      class: "inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-black/[0.07] bg-paper p-1 dark:border-white/10 dark:bg-white/[0.04]",
      "onUpdate:modelValue": r
    }, {
      default: de(() => [
        (G(!0), Pe(pe, null, gr(e.options, (i) => (G(), he(F(bd), Ue({
          key: i.valeur,
          value: i.valeur
        }, { ref_for: !0 }, i.attrs, {
          type: "button",
          class: [
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 dark:focus-visible:ring-white/40",
            t.value === i.valeur ? "active bg-white text-ink shadow-pill dark:bg-white/[0.12] dark:text-white dark:shadow-none" : "text-ink-muted hover:text-ink dark:text-white/60 dark:hover:text-white"
          ]
        }), {
          default: de(() => [
            i.icone ? (G(), he(Sn(i.icone), {
              key: 0,
              class: "h-3.5 w-3.5",
              "aria-hidden": "true"
            })) : Bt("", !0),
            Ye(" " + Le(i.libelle) + " ", 1),
            i.compte != null ? (G(), Pe("span", vd, Le(i.compte), 1)) : Bt("", !0)
          ]),
          _: 2
        }, 1040, ["value", "class"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "aria-label"]));
  }
}, wd = { class: "mx-auto max-w-[960px]" }, yd = { class: "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between" }, xd = { class: "text-[13px] font-medium text-ink-muted dark:text-white/60" }, kd = ["hidden"], _d = { class: "flex items-start justify-between gap-4" }, Sd = { class: "mt-1 text-[14px] text-ink-soft dark:text-white/65" }, Cd = { class: "mt-6 grid gap-6 sm:grid-cols-[1fr_auto]" }, Ad = { class: "mt-2" }, Ed = ["value"], Id = { class: "mt-6 flex flex-col-reverse gap-2 border-t border-black/[0.06] pt-5 dark:border-white/[0.08] sm:flex-row sm:justify-end" }, Td = { class: "mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" }, Od = { id: "users-role-filter" }, Rd = { class: "relative block sm:w-72" }, Md = {
  id: "users-list-body",
  class: "mt-4 overflow-hidden rounded-[20px] border border-black/[0.07] bg-white dark:border-white/10 dark:bg-nuit-carte"
}, Pd = {
  key: 1,
  class: "px-5 py-6 text-[14px] text-mod-carte dark:text-red-300"
}, $d = {
  key: 2,
  class: "adm-empty flex flex-col items-center px-6 py-16 text-center"
}, jd = { class: "flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-muted dark:bg-white/[0.06] dark:text-white/60" }, Fd = { class: "mt-1 max-w-xs text-[14px] text-ink-soft dark:text-white/60" }, zd = {
  key: 3,
  class: "divide-y divide-black/[0.05] dark:divide-white/[0.06]"
}, Vd = { class: "flex min-w-0 flex-1 items-center gap-4" }, Nd = { class: "min-w-0" }, Dd = { class: "adm-user-row__email truncate text-[15px] font-medium text-ink dark:text-white" }, Ld = { class: "mt-1.5 flex flex-wrap items-center gap-1.5" }, qd = { class: "text-[12px] text-ink-muted dark:text-white/60" }, Bd = { class: "flex flex-wrap gap-2 pl-14 sm:pl-0" }, Ud = {
  __name: "UtilisateursEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(e) {
    const t = e, { store: r, api: n, toast: o, confirm: i, formatDate: s } = t.contexte, l = r.city, a = /* @__PURE__ */ be([]), c = /* @__PURE__ */ be(!0), u = /* @__PURE__ */ be(""), d = /* @__PURE__ */ be("all"), h = /* @__PURE__ */ be(""), g = /* @__PURE__ */ be(!1), O = /* @__PURE__ */ be(""), _ = /* @__PURE__ */ be("invited"), A = /* @__PURE__ */ be(!1), M = /* @__PURE__ */ be(null), S = /* @__PURE__ */ be(null), v = /* @__PURE__ */ be(/* @__PURE__ */ new Set());
    async function C() {
      try {
        a.value = await n.getUsers(), u.value = "";
      } catch (V) {
        console.error("[admin/vue/utilisateurs]", V), u.value = V.message;
      } finally {
        c.value = !1;
      }
    }
    _r(C);
    const H = ke(() => ({
      all: a.value.length,
      admin: a.value.filter((V) => V.role === "admin").length,
      invited: a.value.filter((V) => V.role === "invited").length
    })), te = ke(() => [
      { valeur: "all", libelle: "Tous", compte: H.value.all, attrs: { "data-role": "all", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admins", icone: Bn, compte: H.value.admin, attrs: { "data-role": "admin", class: "adm-tab" } },
      { valeur: "invited", libelle: "Contributeurs", icone: Un, compte: H.value.invited, attrs: { "data-role": "invited", class: "adm-tab" } }
    ]), ne = [
      { valeur: "invited", libelle: "Contributeur", icone: Un, attrs: { "data-invite-role": "invited", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admin", icone: Bn, attrs: { "data-invite-role": "admin", class: "adm-tab" } }
    ], j = ke(() => {
      const V = h.value.trim().toLowerCase();
      return a.value.filter((b) => (d.value === "all" || b.role === d.value) && (!V || (b.email || "").toLowerCase().includes(V)));
    });
    function fe(V) {
      var ae, At;
      const L = (V || "?").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean);
      return ((((ae = L[0]) == null ? void 0 : ae[0]) || "?") + (((At = L[1]) == null ? void 0 : At[0]) || "")).toUpperCase();
    }
    const je = (V) => Array.isArray(V.ville) ? V.ville.filter((b) => b !== "global") : [], me = (V) => V.last_sign_in_at === null;
    async function He() {
      var V, b;
      g.value = !0, await yn(), (V = S.value) == null || V.scrollIntoView({ behavior: "smooth", block: "nearest" }), (b = M.value) == null || b.focus();
    }
    function Ke() {
      g.value = !1, O.value = "", _.value = "invited";
    }
    function Qe(V) {
      const b = V.email;
      if (V.statut === "invite")
        o(`Invitation envoyée à ${b}`, "success");
      else if (V.statut === "relance") {
        if (o(`${b} n'avait jamais ouvert son accès : une nouvelle invitation vient de partir`, "success"), V.roleDemande && V.roleDemande !== V.role) {
          const L = V.role === "admin" ? "Admin" : "Contributeur";
          o(`${b} garde son rôle ${L}. Pour le changer, utilisez le bouton Promouvoir ou Rétrograder de sa ligne.`, "info");
        }
      } else V.statut === "ajoute" ? o(`${b} a maintenant accès à la structure ${l}`, "success") : o(`${b} a déjà accès à cette structure`, "info");
    }
    async function Ge() {
      A.value = !0;
      try {
        Qe(await n.inviteUser(O.value.trim(), _.value)), Ke(), await C();
      } catch (V) {
        o(V.message, "error");
      } finally {
        A.value = !1;
      }
    }
    async function re(V, b) {
      v.value = new Set(v.value).add(V);
      try {
        await b();
      } catch (ae) {
        o(ae.message, "error");
      }
      const L = new Set(v.value);
      L.delete(V), v.value = L;
    }
    function W(V) {
      return re(V.id, async () => {
        Qe(await n.inviteUser(V.email, V.role)), await C();
      });
    }
    async function Q(V) {
      const b = V.role === "admin" ? "invited" : "admin", L = b === "admin" ? "Promouvoir en Admin" : "Rétrograder en Contributeur";
      await i({
        title: L,
        message: `Changer le rôle de ${V.email} en "${b}" ?`,
        confirmLabel: L,
        danger: b === "invited"
      }) && await re(V.id, async () => {
        await n.updateUserRole(V.id, b), o(`Rôle mis à jour : ${b}`, "success"), await C();
      });
    }
    return (V, b) => (G(), Pe("div", wd, [
      U("header", yd, [
        U("div", null, [
          U("p", xd, "Équipe de l'espace " + Le(F(l)), 1),
          b[4] || (b[4] = U("h1", { class: "adm-page-title mt-1.5 font-heading text-[34px] font-semibold leading-[1.05] tracking-display text-ink dark:text-white sm:text-[40px]" }, " Utilisateurs ", -1)),
          b[5] || (b[5] = U("p", { class: "mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft dark:text-white/65" }, " Les personnes qui publient des projets ou administrent l'espace. Un admin gère aussi l'équipe, la structure et le diagnostic terrain. ", -1))
        ]),
        J(Jt, {
          id: "users-invite-btn",
          class: "self-start sm:self-auto",
          onClick: He
        }, {
          default: de(() => [
            J(F(lu), {
              class: "h-4 w-4",
              "aria-hidden": "true"
            }),
            b[6] || (b[6] = Ye(" Inviter une personne ", -1))
          ]),
          _: 1
        })
      ]),
      U("section", {
        id: "users-invite-card",
        ref_key: "carteInvitation",
        ref: S,
        hidden: !g.value,
        class: "mt-8 rounded-[20px] border border-black/[0.07] bg-white p-5 shadow-flottant dark:border-white/10 dark:bg-nuit-carte dark:shadow-none sm:p-7"
      }, [
        U("form", {
          id: "invite-form",
          onSubmit: Xc(Ge, ["prevent"])
        }, [
          U("div", _d, [
            U("div", null, [
              b[7] || (b[7] = U("h2", { class: "font-heading text-[22px] font-semibold tracking-titre text-ink dark:text-white" }, "Inviter une personne", -1)),
              U("p", Sd, "Elle recevra par courriel un lien pour se connecter à l'espace " + Le(F(l)) + ".", 1)
            ]),
            J(Jt, {
              id: "invite-cancel",
              variante: "fantome",
              taille: "sm",
              class: "-mr-2 px-2.5",
              "aria-label": "Fermer l'invitation",
              onClick: Ke
            }, {
              default: de(() => [
                J(F(cu), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                })
              ]),
              _: 1
            })
          ]),
          U("div", Cd, [
            U("div", null, [
              b[8] || (b[8] = U("label", {
                for: "invite-email",
                class: "text-[13px] font-medium text-ink dark:text-white"
              }, "Adresse courriel", -1)),
              Lo(U("input", {
                id: "invite-email",
                ref_key: "champEmail",
                ref: M,
                "onUpdate:modelValue": b[0] || (b[0] = (L) => O.value = L),
                type: "email",
                required: "",
                autocomplete: "off",
                placeholder: "prenom.nom@mairie.fr",
                class: "mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
              }, null, 512), [
                [fi, O.value]
              ])
            ]),
            U("div", null, [
              b[9] || (b[9] = U("span", {
                id: "invite-role-label",
                class: "text-[13px] font-medium text-ink dark:text-white"
              }, "Rôle", -1)),
              U("div", Ad, [
                J(Ai, {
                  modelValue: _.value,
                  "onUpdate:modelValue": b[1] || (b[1] = (L) => _.value = L),
                  options: ne,
                  etiquette: "Rôle de la personne invitée"
                }, null, 8, ["modelValue"])
              ]),
              U("input", {
                id: "invite-role-value",
                type: "hidden",
                value: _.value
              }, null, 8, Ed)
            ])
          ]),
          b[12] || (b[12] = U("p", { class: "mt-4 text-[13px] leading-relaxed text-ink-muted dark:text-white/60" }, " Un contributeur propose des projets. Un admin gère aussi l'équipe, la structure et le diagnostic terrain. ", -1)),
          U("div", Id, [
            J(Jt, {
              id: "invite-cancel-2",
              variante: "fantome",
              onClick: Ke
            }, {
              default: de(() => [...b[10] || (b[10] = [
                Ye("Annuler", -1)
              ])]),
              _: 1
            }),
            J(Jt, {
              id: "invite-submit",
              type: "submit",
              disabled: A.value
            }, {
              default: de(() => [
                J(F(pi), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                }),
                b[11] || (b[11] = Ye(" Envoyer l'invitation ", -1))
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ], 32)
      ], 8, kd),
      U("div", Td, [
        U("div", Od, [
          J(Ai, {
            modelValue: d.value,
            "onUpdate:modelValue": b[2] || (b[2] = (L) => d.value = L),
            options: te.value,
            etiquette: "Filtrer par rôle"
          }, null, 8, ["modelValue", "options"])
        ]),
        U("label", Rd, [
          b[13] || (b[13] = U("span", { class: "sr-only" }, "Rechercher une personne par son courriel", -1)),
          J(F(su), {
            class: "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60",
            "aria-hidden": "true"
          }),
          Lo(U("input", {
            id: "users-search",
            "onUpdate:modelValue": b[3] || (b[3] = (L) => h.value = L),
            type: "search",
            placeholder: "Rechercher par courriel",
            class: "h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
          }, null, 512), [
            [fi, h.value]
          ])
        ])
      ]),
      U("div", Md, [
        c.value ? (G(), Pe(pe, { key: 0 }, gr(4, (L) => U("div", {
          key: L,
          class: "adm-skeleton flex items-center gap-4 border-b border-black/[0.05] px-5 py-4 last:border-0 dark:border-white/[0.06]"
        }, [...b[14] || (b[14] = [
          U("div", { class: "h-10 w-10 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }, null, -1),
          U("div", { class: "flex-1 space-y-2" }, [
            U("div", { class: "h-3.5 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }),
            U("div", { class: "h-3 w-1/4 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.06]" })
          ], -1)
        ])])), 64)) : u.value ? (G(), Pe("p", Pd, " La liste n'a pas pu se charger : " + Le(u.value) + ". Rechargez la page pour réessayer. ", 1)) : j.value.length === 0 ? (G(), Pe("div", $d, [
          U("div", jd, [
            J(F(au), {
              class: "h-5 w-5",
              "aria-hidden": "true"
            })
          ]),
          b[15] || (b[15] = U("p", { class: "adm-empty__title mt-4 font-heading text-[18px] font-semibold text-ink dark:text-white" }, "Aucun utilisateur", -1)),
          U("p", Fd, Le(a.value.length ? "Personne ne correspond à cette recherche. Changez de filtre ou effacez le texte." : "Invitez une première personne pour commencer."), 1)
        ])) : (G(), Pe("ul", zd, [
          (G(!0), Pe(pe, null, gr(j.value, (L) => (G(), Pe("li", {
            key: L.id,
            class: "adm-user-row flex flex-col gap-3 px-5 py-4 transition-colors duration-200 hover:bg-paper/70 dark:hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-4"
          }, [
            U("div", Vd, [
              U("div", {
                class: Kt(["adm-user-row__avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-[14px] font-semibold", L.role === "admin" ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-paper text-ink-soft ring-1 ring-inset ring-black/[0.06] dark:bg-white/[0.06] dark:text-white/80 dark:ring-white/10"]),
                "aria-hidden": "true"
              }, Le(fe(L.email)), 3),
              U("div", Nd, [
                U("p", Dd, Le(L.email), 1),
                U("div", Ld, [
                  L.role === "admin" ? (G(), he(Dr, {
                    key: 0,
                    ton: "encre",
                    class: "adm-badge adm-badge--info"
                  }, {
                    default: de(() => [
                      J(F(Bn), {
                        class: "h-3 w-3",
                        "aria-hidden": "true"
                      }),
                      b[16] || (b[16] = Ye(" Admin ", -1))
                    ]),
                    _: 1
                  })) : (G(), he(Dr, {
                    key: 1,
                    class: "adm-badge adm-badge--neutral"
                  }, {
                    default: de(() => [
                      J(F(Un), {
                        class: "h-3 w-3",
                        "aria-hidden": "true"
                      }),
                      b[17] || (b[17] = Ye(" Contributeur ", -1))
                    ]),
                    _: 1
                  })),
                  (G(!0), Pe(pe, null, gr(je(L), (ae) => (G(), he(Dr, {
                    key: ae,
                    class: "adm-badge adm-badge--neutral"
                  }, {
                    default: de(() => [
                      Ye(Le(ae), 1)
                    ]),
                    _: 2
                  }, 1024))), 128)),
                  me(L) ? (G(), he(Dr, {
                    key: 2,
                    ton: "alerte",
                    class: "adm-badge adm-badge--warning",
                    title: "Cette personne n'a jamais ouvert le lien de son invitation"
                  }, {
                    default: de(() => [...b[18] || (b[18] = [
                      Ye(" Jamais connecté ", -1)
                    ])]),
                    _: 1
                  })) : Bt("", !0),
                  U("span", qd, "Invité le " + Le(F(s)(L.created_at)), 1)
                ])
              ])
            ]),
            U("div", Bd, [
              me(L) ? (G(), he(Jt, {
                key: 0,
                variante: "contour",
                taille: "sm",
                "data-action": "resend-invite",
                "data-user-id": L.id,
                disabled: v.value.has(L.id),
                onClick: (ae) => W(L)
              }, {
                default: de(() => [
                  J(F(pi), {
                    class: "h-3.5 w-3.5",
                    "aria-hidden": "true"
                  }),
                  b[19] || (b[19] = Ye(" Renvoyer l'invitation ", -1))
                ]),
                _: 1
              }, 8, ["data-user-id", "disabled", "onClick"])) : Bt("", !0),
              J(Jt, {
                variante: "contour",
                taille: "sm",
                "data-action": "toggle-role",
                "data-user-id": L.id,
                disabled: v.value.has(L.id),
                onClick: (ae) => Q(L)
              }, {
                default: de(() => [
                  (G(), he(Sn(L.role === "admin" ? F(ou) : F(iu)), {
                    class: "h-3.5 w-3.5",
                    "aria-hidden": "true"
                  })),
                  Ye(" " + Le(L.role === "admin" ? "Rétrograder" : "Promouvoir"), 1)
                ]),
                _: 2
              }, 1032, ["data-user-id", "disabled", "onClick"])
            ])
          ]))), 128))
        ]))
      ])
    ]));
  }
}, Hd = '*,:before,:after{--tw-border-spacing-x: 0;--tw-border-spacing-y: 0;--tw-translate-x: 0;--tw-translate-y: 0;--tw-rotate: 0;--tw-skew-x: 0;--tw-skew-y: 0;--tw-scale-x: 1;--tw-scale-y: 1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness: proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width: 0px;--tw-ring-offset-color: #fff;--tw-ring-color: rgb(59 130 246 / .5);--tw-ring-offset-shadow: 0 0 #0000;--tw-ring-shadow: 0 0 #0000;--tw-shadow: 0 0 #0000;--tw-shadow-colored: 0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x: 0;--tw-border-spacing-y: 0;--tw-translate-x: 0;--tw-translate-y: 0;--tw-rotate: 0;--tw-skew-x: 0;--tw-skew-y: 0;--tw-scale-x: 1;--tw-scale-y: 1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness: proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width: 0px;--tw-ring-offset-color: #fff;--tw-ring-color: rgb(59 130 246 / .5);--tw-ring-offset-shadow: 0 0 #0000;--tw-ring-shadow: 0 0 #0000;--tw-shadow: 0 0 #0000;--tw-shadow-colored: 0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }*,:before,:after{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}:before,:after{--tw-content: ""}html,:host{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji",Segoe UI Symbol,"Noto Color Emoji";font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dl,dd,h1,h2,h3,h4,h5,h6,hr,figure,p,pre{margin:0}fieldset{margin:0;padding:0}legend{padding:0}ol,ul,menu{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}button,[role=button]{cursor:pointer}:disabled{cursor:default}img,svg,video,canvas,audio,iframe,embed,object{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}:host{display:block}.op-racine{font-family:Inter,sans-serif;--tw-text-opacity: 1;color:rgb(11 11 12 / var(--tw-text-opacity, 1));-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;font-feature-settings:"cv11","ss01"}.op-racine:is([data-theme=dark] *),.op-racine[data-theme=dark]{--tw-text-opacity: 1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}.pointer-events-none{pointer-events:none}.absolute{position:absolute}.relative{position:relative}.left-3\\.5{left:.875rem}.top-1\\/2{top:50%}.mx-auto{margin-left:auto;margin-right:auto}.-mr-2{margin-right:-.5rem}.mt-1{margin-top:.25rem}.mt-1\\.5{margin-top:.375rem}.mt-10{margin-top:2.5rem}.mt-2{margin-top:.5rem}.mt-4{margin-top:1rem}.mt-6{margin-top:1.5rem}.mt-8{margin-top:2rem}.block{display:block}.inline{display:inline}.flex{display:flex}.inline-flex{display:inline-flex}.grid{display:grid}.hidden{display:none}.h-10{height:2.5rem}.h-11{height:2.75rem}.h-12{height:3rem}.h-3{height:.75rem}.h-3\\.5{height:.875rem}.h-4{height:1rem}.h-5{height:1.25rem}.h-6{height:1.5rem}.h-8{height:2rem}.w-1\\/3{width:33.333333%}.w-1\\/4{width:25%}.w-10{width:2.5rem}.w-12{width:3rem}.w-3{width:.75rem}.w-3\\.5{width:.875rem}.w-4{width:1rem}.w-5{width:1.25rem}.w-full{width:100%}.min-w-0{min-width:0px}.max-w-\\[960px\\]{max-width:960px}.max-w-full{max-width:100%}.max-w-md{max-width:28rem}.max-w-xs{max-width:20rem}.flex-1{flex:1 1 0%}.shrink-0{flex-shrink:0}.-translate-y-1\\/2{--tw-translate-y: -50%;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skew(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@keyframes pulse{50%{opacity:.5}}.animate-pulse{animation:pulse 2s cubic-bezier(.4,0,.6,1) infinite}.flex-col{flex-direction:column}.flex-col-reverse{flex-direction:column-reverse}.flex-wrap{flex-wrap:wrap}.items-start{align-items:flex-start}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-1{gap:.25rem}.gap-1\\.5{gap:.375rem}.gap-2{gap:.5rem}.gap-3{gap:.75rem}.gap-4{gap:1rem}.gap-5{gap:1.25rem}.gap-6{gap:1.5rem}.space-y-2>:not([hidden])~:not([hidden]){--tw-space-y-reverse: 0;margin-top:calc(.5rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.5rem * var(--tw-space-y-reverse))}.divide-y>:not([hidden])~:not([hidden]){--tw-divide-y-reverse: 0;border-top-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(1px * var(--tw-divide-y-reverse))}.divide-black\\/\\[0\\.05\\]>:not([hidden])~:not([hidden]){border-color:#0000000d}.self-start{align-self:flex-start}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.whitespace-nowrap{white-space:nowrap}.rounded-\\[20px\\]{border-radius:20px}.rounded-full{border-radius:9999px}.rounded-xl{border-radius:.75rem}.border{border-width:1px}.border-b{border-bottom-width:1px}.border-t{border-top-width:1px}.border-amber-ink\\/20{border-color:#8a5d0033}.border-black\\/10{border-color:#0000001a}.border-black\\/\\[0\\.05\\]{border-color:#0000000d}.border-black\\/\\[0\\.06\\]{border-color:#0000000f}.border-black\\/\\[0\\.07\\]{border-color:#00000012}.border-black\\/\\[0\\.08\\]{border-color:#00000014}.border-ink{--tw-border-opacity: 1;border-color:rgb(11 11 12 / var(--tw-border-opacity, 1))}.bg-amber-soft{--tw-bg-opacity: 1;background-color:rgb(251 243 224 / var(--tw-bg-opacity, 1))}.bg-black\\/\\[0\\.04\\]{background-color:#0000000a}.bg-black\\/\\[0\\.06\\]{background-color:#0000000f}.bg-ink{--tw-bg-opacity: 1;background-color:rgb(11 11 12 / var(--tw-bg-opacity, 1))}.bg-paper{--tw-bg-opacity: 1;background-color:rgb(250 250 248 / var(--tw-bg-opacity, 1))}.bg-white{--tw-bg-opacity: 1;background-color:rgb(255 255 255 / var(--tw-bg-opacity, 1))}.p-1{padding:.25rem}.p-5{padding:1.25rem}.px-2\\.5{padding-left:.625rem;padding-right:.625rem}.px-3\\.5{padding-left:.875rem;padding-right:.875rem}.px-4{padding-left:1rem;padding-right:1rem}.px-5{padding-left:1.25rem;padding-right:1.25rem}.px-6{padding-left:1.5rem;padding-right:1.5rem}.py-16{padding-top:4rem;padding-bottom:4rem}.py-4{padding-top:1rem;padding-bottom:1rem}.py-6{padding-top:1.5rem;padding-bottom:1.5rem}.pl-10{padding-left:2.5rem}.pl-14{padding-left:3.5rem}.pr-4{padding-right:1rem}.pt-5{padding-top:1.25rem}.text-center{text-align:center}.font-heading{font-family:Space Grotesk,sans-serif}.text-\\[12px\\]{font-size:12px}.text-\\[13px\\]{font-size:13px}.text-\\[14px\\]{font-size:14px}.text-\\[15px\\]{font-size:15px}.text-\\[18px\\]{font-size:18px}.text-\\[22px\\]{font-size:22px}.text-\\[34px\\]{font-size:34px}.font-medium{font-weight:500}.font-semibold{font-weight:600}.tabular-nums{--tw-numeric-spacing: tabular-nums;font-variant-numeric:var(--tw-ordinal) var(--tw-slashed-zero) var(--tw-numeric-figure) var(--tw-numeric-spacing) var(--tw-numeric-fraction)}.leading-\\[1\\.05\\]{line-height:1.05}.leading-relaxed{line-height:1.625}.tracking-display{letter-spacing:-.035em}.tracking-titre{letter-spacing:-.025em}.text-amber-ink{--tw-text-opacity: 1;color:rgb(138 93 0 / var(--tw-text-opacity, 1))}.text-ink{--tw-text-opacity: 1;color:rgb(11 11 12 / var(--tw-text-opacity, 1))}.text-ink-muted{--tw-text-opacity: 1;color:rgb(107 107 112 / var(--tw-text-opacity, 1))}.text-ink-soft{--tw-text-opacity: 1;color:rgb(75 75 80 / var(--tw-text-opacity, 1))}.text-ink\\/70{color:#0b0b0cb3}.text-mod-carte{--tw-text-opacity: 1;color:rgb(196 0 42 / var(--tw-text-opacity, 1))}.text-white{--tw-text-opacity: 1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.shadow-\\[0_1px_0_rgba\\(255\\,255\\,255\\,0\\.12\\)_inset\\,0_1px_2px_rgba\\(0\\,0\\,0\\,0\\.2\\)\\]{--tw-shadow: 0 1px 0 rgba(255,255,255,.12) inset,0 1px 2px rgba(0,0,0,.2);--tw-shadow-colored: inset 0 1px 0 var(--tw-shadow-color), 0 1px 2px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}.shadow-\\[0_1px_2px_rgba\\(0\\,0\\,0\\,0\\.04\\)\\]{--tw-shadow: 0 1px 2px rgba(0,0,0,.04);--tw-shadow-colored: 0 1px 2px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}.shadow-flottant{--tw-shadow: 0 24px 64px -16px rgba(0, 0, 0, .18), 0 2px 6px rgba(0, 0, 0, .04);--tw-shadow-colored: 0 24px 64px -16px var(--tw-shadow-color), 0 2px 6px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}.shadow-pill{--tw-shadow: 0 1px 2px rgba(0, 0, 0, .04), 0 4px 12px rgba(0, 0, 0, .05);--tw-shadow-colored: 0 1px 2px var(--tw-shadow-color), 0 4px 12px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}.outline-none{outline:2px solid transparent;outline-offset:2px}.ring-1{--tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow, 0 0 #0000)}.ring-inset{--tw-ring-inset: inset}.ring-black\\/\\[0\\.06\\]{--tw-ring-color: rgb(0 0 0 / .06)}.filter{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.transition-\\[background-color\\,border-color\\,color\\,box-shadow\\,transform\\]{transition-property:background-color,border-color,color,box-shadow,transform;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-\\[border-color\\,box-shadow\\]{transition-property:border-color,box-shadow;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.duration-200{transition-duration:.2s}.ease-out{transition-timing-function:cubic-bezier(0,0,.2,1)}.placeholder\\:text-ink-muted::-moz-placeholder{--tw-text-opacity: 1;color:rgb(107 107 112 / var(--tw-text-opacity, 1))}.placeholder\\:text-ink-muted::placeholder{--tw-text-opacity: 1;color:rgb(107 107 112 / var(--tw-text-opacity, 1))}.last\\:border-0:last-child{border-width:0px}.hover\\:border-black\\/20:hover{border-color:#0003}.hover\\:bg-black\\/\\[0\\.04\\]:hover{background-color:#0000000a}.hover\\:bg-ink-hover:hover{--tw-bg-opacity: 1;background-color:rgb(42 42 45 / var(--tw-bg-opacity, 1))}.hover\\:bg-paper:hover{--tw-bg-opacity: 1;background-color:rgb(250 250 248 / var(--tw-bg-opacity, 1))}.hover\\:bg-paper\\/70:hover{background-color:#fafaf8b3}.hover\\:text-ink:hover{--tw-text-opacity: 1;color:rgb(11 11 12 / var(--tw-text-opacity, 1))}.focus\\:border-ink\\/40:focus{border-color:#0b0b0c66}.focus\\:ring-4:focus{--tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(4px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow, 0 0 #0000)}.focus\\:ring-ink\\/\\[0\\.06\\]:focus{--tw-ring-color: rgb(11 11 12 / .06)}.focus-visible\\:outline-none:focus-visible{outline:2px solid transparent;outline-offset:2px}.focus-visible\\:ring-2:focus-visible{--tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow, 0 0 #0000)}.focus-visible\\:ring-ink\\/30:focus-visible{--tw-ring-color: rgb(11 11 12 / .3)}.focus-visible\\:ring-offset-2:focus-visible{--tw-ring-offset-width: 2px}.active\\:scale-\\[0\\.98\\]:active{--tw-scale-x: .98;--tw-scale-y: .98;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skew(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.disabled\\:pointer-events-none:disabled{pointer-events:none}.disabled\\:opacity-50:disabled{opacity:.5}@media (min-width: 640px){.sm\\:w-72{width:18rem}.sm\\:grid-cols-\\[1fr_auto\\]{grid-template-columns:1fr auto}.sm\\:flex-row{flex-direction:row}.sm\\:items-end{align-items:flex-end}.sm\\:items-center{align-items:center}.sm\\:justify-end{justify-content:flex-end}.sm\\:justify-between{justify-content:space-between}.sm\\:gap-4{gap:1rem}.sm\\:self-auto{align-self:auto}.sm\\:p-7{padding:1.75rem}.sm\\:pl-0{padding-left:0}.sm\\:text-\\[40px\\]{font-size:40px}}.dark\\:divide-white\\/\\[0\\.06\\]:is([data-theme=dark] *)>:not([hidden])~:not([hidden]){border-color:#ffffff0f}.dark\\:border-amber-300\\/25:is([data-theme=dark] *){border-color:#fcd34d40}.dark\\:border-white:is([data-theme=dark] *){--tw-border-opacity: 1;border-color:rgb(255 255 255 / var(--tw-border-opacity, 1))}.dark\\:border-white\\/10:is([data-theme=dark] *){border-color:#ffffff1a}.dark\\:border-white\\/15:is([data-theme=dark] *){border-color:#ffffff26}.dark\\:border-white\\/\\[0\\.06\\]:is([data-theme=dark] *){border-color:#ffffff0f}.dark\\:border-white\\/\\[0\\.08\\]:is([data-theme=dark] *){border-color:#ffffff14}.dark\\:bg-amber-300\\/10:is([data-theme=dark] *){background-color:#fcd34d1a}.dark\\:bg-nuit-carte:is([data-theme=dark] *){--tw-bg-opacity: 1;background-color:rgb(24 24 27 / var(--tw-bg-opacity, 1))}.dark\\:bg-white:is([data-theme=dark] *){--tw-bg-opacity: 1;background-color:rgb(255 255 255 / var(--tw-bg-opacity, 1))}.dark\\:bg-white\\/10:is([data-theme=dark] *){background-color:#ffffff1a}.dark\\:bg-white\\/\\[0\\.04\\]:is([data-theme=dark] *){background-color:#ffffff0a}.dark\\:bg-white\\/\\[0\\.06\\]:is([data-theme=dark] *){background-color:#ffffff0f}.dark\\:bg-white\\/\\[0\\.12\\]:is([data-theme=dark] *){background-color:#ffffff1f}.dark\\:text-amber-200:is([data-theme=dark] *){--tw-text-opacity: 1;color:rgb(253 230 138 / var(--tw-text-opacity, 1))}.dark\\:text-ink:is([data-theme=dark] *){--tw-text-opacity: 1;color:rgb(11 11 12 / var(--tw-text-opacity, 1))}.dark\\:text-red-300:is([data-theme=dark] *){--tw-text-opacity: 1;color:rgb(252 165 165 / var(--tw-text-opacity, 1))}.dark\\:text-white:is([data-theme=dark] *){--tw-text-opacity: 1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.dark\\:text-white\\/60:is([data-theme=dark] *){color:#fff9}.dark\\:text-white\\/65:is([data-theme=dark] *){color:#ffffffa6}.dark\\:text-white\\/70:is([data-theme=dark] *){color:#ffffffb3}.dark\\:text-white\\/80:is([data-theme=dark] *){color:#fffc}.dark\\:shadow-none:is([data-theme=dark] *){--tw-shadow: 0 0 #0000;--tw-shadow-colored: 0 0 #0000;box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}.dark\\:ring-white\\/10:is([data-theme=dark] *){--tw-ring-color: rgb(255 255 255 / .1)}.dark\\:placeholder\\:text-white\\/55:is([data-theme=dark] *)::-moz-placeholder{color:#ffffff8c}.dark\\:placeholder\\:text-white\\/55:is([data-theme=dark] *)::placeholder{color:#ffffff8c}.dark\\:hover\\:bg-white\\/90:hover:is([data-theme=dark] *){background-color:#ffffffe6}.dark\\:hover\\:bg-white\\/\\[0\\.02\\]:hover:is([data-theme=dark] *){background-color:#ffffff05}.dark\\:hover\\:bg-white\\/\\[0\\.06\\]:hover:is([data-theme=dark] *){background-color:#ffffff0f}.dark\\:hover\\:bg-white\\/\\[0\\.08\\]:hover:is([data-theme=dark] *){background-color:#ffffff14}.dark\\:hover\\:text-white:hover:is([data-theme=dark] *){--tw-text-opacity: 1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.dark\\:focus\\:border-white\\/40:focus:is([data-theme=dark] *){border-color:#fff6}.dark\\:focus\\:ring-white\\/10:focus:is([data-theme=dark] *){--tw-ring-color: rgb(255 255 255 / .1)}.dark\\:focus-visible\\:ring-white\\/40:focus-visible:is([data-theme=dark] *){--tw-ring-color: rgb(255 255 255 / .4)}.dark\\:focus-visible\\:ring-offset-nuit:focus-visible:is([data-theme=dark] *){--tw-ring-offset-color: #111113}', Kd = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap";
function Gd() {
  if (document.querySelector("link[data-op-vue-polices]")) return;
  const e = document.createElement("link");
  e.rel = "stylesheet", e.href = Kd, e.dataset.opVuePolices = "", document.head.appendChild(e);
}
function Wd(e, t, r) {
  Gd();
  const n = document.createElement("div");
  n.className = "op-vue-hote", t.appendChild(n);
  const o = n.attachShadow({ mode: "open" }), i = document.createElement("style");
  i.textContent = Hd, o.appendChild(i);
  const s = document.createElement("div");
  s.className = "op-racine", o.appendChild(s);
  const l = () => {
    s.dataset.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };
  l();
  const a = new MutationObserver(l);
  a.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  const c = eu({ render: () => Ut(e, { contexte: r }) });
  return c.mount(s), () => {
    a.disconnect(), c.unmount(), n.remove();
  };
}
function Jd(e, t) {
  return Wd(Ud, e, t);
}
export {
  Jd as monter
};
