var sf = Object.defineProperty;
var Gi = (e) => {
  throw TypeError(e);
};
var lf = (e, t, n) => t in e ? sf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var yt = (e, t, n) => lf(e, typeof t != "symbol" ? t + "" : t, n), af = (e, t, n) => t.has(e) || Gi("Cannot " + n);
var lr = (e, t, n) => (af(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Yi = (e, t, n) => t.has(e) ? Gi("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function ai(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ge = {}, Rn = [], Et = () => {
}, ba = () => !1, Mo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ro = (e) => e.startsWith("onUpdate:"), Oe = Object.assign, ui = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, uf = Object.prototype.hasOwnProperty, me = (e, t) => uf.call(e, t), H = Array.isArray, fn = (e) => nr(e) === "[object Map]", Gt = (e) => nr(e) === "[object Set]", Xi = (e) => nr(e) === "[object Date]", Z = (e) => typeof e == "function", Ae = (e) => typeof e == "string", nt = (e) => typeof e == "symbol", ye = (e) => e !== null && typeof e == "object", wa = (e) => (ye(e) || Z(e)) && Z(e.then) && Z(e.catch), _a = Object.prototype.toString, nr = (e) => _a.call(e), cf = (e) => nr(e).slice(8, -1), xa = (e) => nr(e) === "[object Object]", Io = (e) => Ae(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, yr = /* @__PURE__ */ ai(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), ff = 1e4, Do = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return (r) => {
    const o = t[r];
    return o !== void 0 ? o : (++n > ff && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r));
  };
}, df = /-\w/g, Be = /* @__PURE__ */ Do((e) => e.replace(df, (t) => t.slice(1).toUpperCase())), pf = /\B([A-Z])/g, Qt = /* @__PURE__ */ Do(
  (e) => e.replace(pf, "-$1").toLowerCase()
), Fo = /* @__PURE__ */ Do((e) => e.charAt(0).toUpperCase() + e.slice(1)), io = /* @__PURE__ */ Do((e) => e ? `on${Fo(e)}` : ""), Ne = (e, t) => !Object.is(e, t), lo = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Ca = (e, t, n, r = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: r,
    value: n
  });
}, Ir = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, hf = (e) => {
  const t = Ae(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let Ji;
const qo = () => Ji || (Ji = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function rr(e) {
  if (H(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const r = e[n], o = Ae(r) ? yf(r) : rr(r);
      if (o)
        for (const s in o)
          t[s] = o[s];
    }
    return t;
  } else if (Ae(e) || ye(e))
    return e;
}
const mf = /;(?![^(]*\))/g, gf = /:([^]+)/, vf = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function yf(e) {
  const t = {};
  return e.replace(vf, (n) => n.startsWith("/*") ? "" : n).split(mf).forEach((n) => {
    if (n) {
      const r = n.split(gf);
      r.length > 1 && (t[r[0].trim()] = r[1].trim());
    }
  }), t;
}
function en(e) {
  let t = "";
  if (Ae(e))
    t = e;
  else if (H(e))
    for (let n = 0; n < e.length; n++) {
      const r = en(e[n]);
      r && (t += r + " ");
    }
  else if (ye(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
function Lo(e) {
  if (!e) return null;
  let { class: t, style: n } = e;
  return t && !Ae(t) && (e.class = en(t)), n && (e.style = rr(n)), e;
}
const bf = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", wf = /* @__PURE__ */ ai(bf);
function Sa(e) {
  return !!e || e === "";
}
function _f(e, t, n) {
  if (e.length !== t.length) return !1;
  let r = !0;
  for (let o = 0; r && o < e.length; o++)
    r = ht(e[o], t[o], n);
  return r;
}
function Zi(e, t, n) {
  if (e.size !== t.size) return !1;
  const r = Array.from(t), o = new Uint8Array(r.length);
  for (const s of e) {
    let i = -1;
    for (let l = 0; l < r.length; l++)
      if (!o[l] && ht(s, r[l], n)) {
        i = l;
        break;
      }
    if (i < 0) return !1;
    o[i] = 1;
  }
  return !0;
}
function xf(e, t, n) {
  let r = fn(e), o = fn(t);
  if (r || o || (r = Gt(e), o = Gt(t), r || o))
    return r && o ? Zi(e, t, n) : !1;
  const s = Object.keys(e).length, i = Object.keys(t).length;
  if (s !== i)
    return !1;
  for (const l in e) {
    const a = me(e, l), u = me(t, l);
    if (a && !u || !a && u || !ht(e[l], t[l], n))
      return !1;
  }
  return el(e) === el(t);
}
function Qi(e, t, n, r) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [o, s] = n;
  if (o.has(e) || s.has(t))
    return o.get(e) === t && s.get(t) === e;
  o.set(e, t), s.set(t, e);
  const i = r(e, t, n);
  return o.delete(e), s.delete(t), i;
}
function ht(e, t, n) {
  if (e === t) return !0;
  let r = Xi(e), o = Xi(t);
  return r || o ? r && o ? e.getTime() === t.getTime() : !1 : (r = nt(e), o = nt(t), r || o ? e === t : (r = H(e), o = H(t), r || o ? r && o ? Qi(e, t, n, _f) : !1 : (r = ye(e), o = ye(t), r || o ? !r || !o ? !1 : Qi(e, t, n, xf) : String(e) === String(t))));
}
function ci(e, t) {
  return e.findIndex((n) => ht(n, t));
}
function el(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? nr(e) : String(e);
}
const Aa = (e) => !!(e && e.__v_isRef === !0), Cf = (e) => Ae(e) ? e : e == null ? "" : H(e) || ye(e) && (e.toString === _a || !Z(e.toString)) ? Aa(e) ? Cf(e.value) : JSON.stringify(e, Ea, 2) : String(e), Ea = (e, t) => Aa(t) ? Ea(e, t.value) : fn(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [r, o], s) => (n[ls(r, s) + " =>"] = o, n),
    {}
  )
} : Gt(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => ls(n))
} : nt(t) ? ls(t) : ye(t) && !H(t) && !xa(t) ? String(t) : t, ls = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    nt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let De;
class Oa {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && De && (De.active ? (this.parent = De, this.index = (De.scopes || (De.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes) {
        const r = this.scopes.slice();
        for (t = 0, n = r.length; t < n; t++)
          r[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const o = this.scopes.slice();
        for (t = 0, n = o.length; t < n; t++)
          o[t].resume();
      }
      const r = this.effects.slice();
      for (t = 0, n = r.length; t < n; t++)
        r[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = De;
      try {
        return De = this, t();
      } finally {
        De = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = De, De = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (De === this)
        De = this.prevScope;
      else {
        let t = De;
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
      let n, r;
      for (n = 0, r = this.effects.length; n < r; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, r = this.cleanups.length; n < r; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const o = this.scopes.slice();
        for (n = 0, r = o.length; n < r; n++)
          o[n].stop(!0);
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
function Ta(e) {
  return new Oa(e);
}
function Dr() {
  return De;
}
function Fr(e, t = !1) {
  De && (De.active ? De.cleanups.push(e) : e());
}
let Ce;
const as = /* @__PURE__ */ new WeakSet();
class Pa {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, De && (De.active ? De.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, as.has(this) && (as.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ma(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, tl(this), Ra(this);
    const t = Ce, n = pt;
    Ce = this, pt = !0;
    try {
      return this.fn();
    } finally {
      Ia(this), Ce = t, pt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        pi(t);
      this.deps = this.depsTail = void 0, tl(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? as.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ks(this) && this.run();
  }
  get dirty() {
    return ks(this);
  }
}
let ka = 0, br, wr;
function Ma(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = wr, wr = e;
    return;
  }
  e.next = br, br = e;
}
function fi() {
  ka++;
}
function di() {
  if (--ka > 0)
    return;
  if (wr) {
    let t = wr;
    for (wr = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; br; ) {
    let t = br;
    for (br = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (r) {
          e || (e = r);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function Ra(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ia(e) {
  let t, n = e.depsTail, r = n;
  for (; r; ) {
    const o = r.prevDep;
    r.version === -1 ? (r === n && (n = o), pi(r), Sf(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = o;
  }
  e.deps = t, e.depsTail = n;
}
function ks(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Da(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Da(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Sr) || (e.globalVersion = Sr, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ks(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Ce, r = pt;
  Ce = e, pt = !0;
  try {
    Ra(e);
    const o = e.fn(e._value);
    (t.version === 0 || Ne(o, e._value)) && (e.flags |= 128, e._value = o, t.version++);
  } catch (o) {
    throw t.version++, o;
  } finally {
    Ce = n, pt = r, Ia(e), e.flags &= -3;
  }
}
function pi(e, t = !1) {
  const { dep: n, prevSub: r, nextSub: o } = e;
  if (r && (r.nextSub = o, e.prevSub = void 0), o && (o.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
    n.computed.flags &= -5;
    for (let s = n.computed.deps; s; s = s.nextDep)
      pi(s, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Sf(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let pt = !0;
const Fa = [];
function Ot() {
  Fa.push(pt), pt = !1;
}
function Tt() {
  const e = Fa.pop();
  pt = e === void 0 ? !0 : e;
}
function tl(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Ce;
    Ce = void 0;
    try {
      t();
    } finally {
      Ce = n;
    }
  }
}
let Sr = 0;
class Af {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class No {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Ce || !pt || Ce === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ce)
      n = this.activeLink = new Af(Ce, this), Ce.deps ? (n.prevDep = Ce.depsTail, Ce.depsTail.nextDep = n, Ce.depsTail = n) : Ce.deps = Ce.depsTail = n, qa(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const r = n.nextDep;
      r.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = r), n.prevDep = Ce.depsTail, n.nextDep = void 0, Ce.depsTail.nextDep = n, Ce.depsTail = n, Ce.deps === n && (Ce.deps = r);
    }
    return n;
  }
  trigger(t) {
    this.version++, Sr++, this.notify(t);
  }
  notify(t) {
    fi();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      di();
    }
  }
}
function qa(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let r = t.deps; r; r = r.nextDep)
        qa(r);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const co = /* @__PURE__ */ new WeakMap(), In = /* @__PURE__ */ Symbol(
  ""
), Ms = /* @__PURE__ */ Symbol(
  ""
), Ar = /* @__PURE__ */ Symbol(
  ""
);
function We(e, t, n) {
  if (pt && Ce) {
    let r = co.get(e);
    r || co.set(e, r = /* @__PURE__ */ new Map());
    let o = r.get(n);
    o || (r.set(n, o = new No()), o.map = r, o.key = n), o.track();
  }
}
function $t(e, t, n, r, o, s) {
  const i = co.get(e);
  if (!i) {
    Sr++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (fi(), t === "clear")
    i.forEach(l);
  else {
    const a = H(e), u = a && Io(n);
    if (a && n === "length") {
      const c = Number(r);
      i.forEach((f, d) => {
        (d === "length" || d === Ar || !nt(d) && d >= c) && l(f);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && l(i.get(n)), u && l(i.get(Ar)), t) {
        case "add":
          a ? u && l(i.get("length")) : (l(i.get(In)), fn(e) && l(i.get(Ms)));
          break;
        case "delete":
          a || (l(i.get(In)), fn(e) && l(i.get(Ms)));
          break;
        case "set":
          fn(e) && l(i.get(In));
          break;
      }
  }
  di();
}
function Ef(e, t) {
  const n = co.get(e);
  return n && n.get(t);
}
function $n(e) {
  const t = /* @__PURE__ */ pe(e);
  return t === e || (We(t, "iterate", Ar), /* @__PURE__ */ tt(e)) ? t : /* @__PURE__ */ Pt(e) ? /* @__PURE__ */ dn(e) ? t.map((n) => mn(st(n))) : t.map(mn) : t.map(st);
}
function Bo(e) {
  return We(e = /* @__PURE__ */ pe(e), "iterate", Ar), e;
}
function xt(e, t) {
  return /* @__PURE__ */ Pt(e) ? mn(/* @__PURE__ */ dn(e) ? st(t) : t) : st(t);
}
const Of = {
  __proto__: null,
  [Symbol.iterator]() {
    return us(this, Symbol.iterator, (e) => xt(this, e));
  },
  concat(...e) {
    return $n(this).concat(
      ...e.map((t) => H(t) ? $n(t) : t)
    );
  },
  entries() {
    return us(this, "entries", (e) => (e[1] = xt(this, e[1]), e));
  },
  every(e, t) {
    return Ft(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Ft(
      this,
      "filter",
      e,
      t,
      (n) => n.map((r) => xt(this, r)),
      arguments
    );
  },
  find(e, t) {
    return Ft(
      this,
      "find",
      e,
      t,
      (n) => xt(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return Ft(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Ft(
      this,
      "findLast",
      e,
      t,
      (n) => xt(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Ft(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Ft(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return cs(this, "includes", e);
  },
  indexOf(...e) {
    return cs(this, "indexOf", e);
  },
  join(e) {
    return $n(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return cs(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Ft(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return ar(this, "pop");
  },
  push(...e) {
    return ar(this, "push", e);
  },
  reduce(e, ...t) {
    return rl(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return rl(this, "reduceRight", e, t);
  },
  shift() {
    return ar(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Ft(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return ar(this, "splice", e);
  },
  toReversed() {
    return $n(this).toReversed();
  },
  toSorted(e) {
    return $n(this).toSorted(e);
  },
  toSpliced(...e) {
    return $n(this).toSpliced(...e);
  },
  unshift(...e) {
    return ar(this, "unshift", e);
  },
  values() {
    return us(this, "values", (e) => xt(this, e));
  }
};
function us(e, t, n) {
  const r = Bo(e), o = r[t], s = o.call(r);
  if (r !== e && !/* @__PURE__ */ tt(e)) {
    if (s[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(s));
      return i.next = () => nl(s.next(), n), o !== La[t] && Object.defineProperties(i, {
        return: {
          get() {
            const l = s.return;
            return typeof l == "function" ? l.bind(s) : l;
          }
        },
        throw: {
          get() {
            const l = s.throw;
            return typeof l == "function" ? l.bind(s) : l;
          }
        }
      }), i;
    }
    s._next = s.next, s.next = () => nl(s._next(), n);
  }
  return s;
}
function nl(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const La = Array.prototype;
function Ft(e, t, n, r, o, s) {
  const i = Bo(e), l = i !== e && !/* @__PURE__ */ tt(e), a = i[t];
  if (a !== La[t]) {
    const f = a.apply(e, s);
    return l ? st(f) : f;
  }
  let u = n;
  i !== e && (l ? u = function(f, d) {
    return n.call(this, xt(e, f), d, e);
  } : n.length > 2 && (u = function(f, d) {
    return n.call(this, f, d, e);
  }));
  const c = a.call(i, u, r);
  return l && o ? o(c) : c;
}
function rl(e, t, n, r) {
  const o = Bo(e), s = o !== e && !/* @__PURE__ */ tt(e);
  let i = n, l = !1;
  o !== e && (s ? (l = r.length === 0, i = function(u, c, f) {
    return l && (l = !1, u = xt(e, u)), n.call(this, u, xt(e, c), f, e);
  }) : n.length > 3 && (i = function(u, c, f) {
    return n.call(this, u, c, f, e);
  }));
  const a = o[t](i, ...r);
  return l ? xt(e, a) : a;
}
function cs(e, t, n) {
  const r = /* @__PURE__ */ pe(e);
  We(r, "iterate", Ar);
  const o = r[t](...n);
  return (o === -1 || o === !1) && /* @__PURE__ */ Vo(n[0]) ? (n[0] = /* @__PURE__ */ pe(n[0]), r[t](...n)) : o;
}
function ar(e, t, n = []) {
  Ot(), fi();
  const r = (/* @__PURE__ */ pe(e))[t].apply(e, n);
  return di(), Tt(), r;
}
const Tf = /* @__PURE__ */ ai("__proto__,__v_isRef,__isVue"), Na = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(nt)
);
function Pf(e) {
  nt(e) || (e = String(e));
  const t = /* @__PURE__ */ pe(this);
  return We(t, "has", e), t.hasOwnProperty(e);
}
class Ba {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, r) {
    if (n === "__v_skip") return t.__v_skip;
    const o = this._isReadonly, s = this._isShallow;
    if (n === "__v_isReactive")
      return !o;
    if (n === "__v_isReadonly")
      return o;
    if (n === "__v_isShallow")
      return s;
    if (n === "__v_raw")
      return r === (o ? s ? Ua : Ha : s ? za : Va).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(r) ? t : void 0;
    const i = H(t);
    if (!o) {
      let a;
      if (i && (a = Of[n]))
        return a;
      if (n === "hasOwnProperty")
        return Pf;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ke(t) ? t : r
    );
    if ((nt(n) ? Na.has(n) : Tf(n)) || (o || We(t, "get", n), s))
      return l;
    if (/* @__PURE__ */ ke(l)) {
      const a = i && Io(n) ? l : l.value;
      return o && ye(a) ? /* @__PURE__ */ Is(a) : a;
    }
    return ye(l) ? o ? /* @__PURE__ */ Is(l) : /* @__PURE__ */ hn(l) : l;
  }
}
class $a extends Ba {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, r, o) {
    let s = t[n];
    const i = H(t) && Io(n);
    if (!this._isShallow) {
      const u = /* @__PURE__ */ Pt(s);
      if (!/* @__PURE__ */ tt(r) && !/* @__PURE__ */ Pt(r) && (s = /* @__PURE__ */ pe(s), r = /* @__PURE__ */ pe(r)), !i && /* @__PURE__ */ ke(s) && !/* @__PURE__ */ ke(r))
        return u || (s.value = r), !0;
    }
    const l = i ? Number(n) < t.length : me(t, n), a = Reflect.set(
      t,
      n,
      r,
      /* @__PURE__ */ ke(t) ? t : o
    );
    return t === /* @__PURE__ */ pe(o) && a && (l ? Ne(r, s) && $t(t, "set", n, r) : $t(t, "add", n, r)), a;
  }
  deleteProperty(t, n) {
    const r = me(t, n);
    t[n];
    const o = Reflect.deleteProperty(t, n);
    return o && r && $t(t, "delete", n, void 0), o;
  }
  has(t, n) {
    const r = Reflect.has(t, n);
    return (!nt(n) || !Na.has(n)) && We(t, "has", n), r;
  }
  ownKeys(t) {
    return We(
      t,
      "iterate",
      H(t) ? "length" : In
    ), Reflect.ownKeys(t);
  }
}
class ja extends Ba {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const kf = /* @__PURE__ */ new $a(), Mf = /* @__PURE__ */ new ja(), Rf = /* @__PURE__ */ new $a(!0), If = /* @__PURE__ */ new ja(!0), Rs = (e) => e, Hr = (e) => Reflect.getPrototypeOf(e);
function Df(e, t, n) {
  return function(...r) {
    const o = this.__v_raw, s = /* @__PURE__ */ pe(o), i = fn(s), l = e === "entries" || e === Symbol.iterator && i, a = e === "keys" && i, u = o[e](...r), c = n ? Rs : t ? mn : st;
    return !t && We(
      s,
      "iterate",
      a ? Ms : In
    ), Oe(
      // inheriting all iterator properties
      Object.create(u),
      {
        // iterator protocol
        next() {
          const { value: f, done: d } = u.next();
          return d ? { value: f, done: d } : {
            value: l ? [c(f[0]), c(f[1])] : c(f),
            done: d
          };
        }
      }
    );
  };
}
function Ur(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Ff(e, t) {
  const n = {
    get(o) {
      const s = this.__v_raw, i = /* @__PURE__ */ pe(s), l = /* @__PURE__ */ pe(o);
      e || (Ne(o, l) && We(i, "get", o), We(i, "get", l));
      const { has: a } = Hr(i), u = t ? Rs : e ? mn : st;
      if (a.call(i, o))
        return u(s.get(o));
      if (a.call(i, l))
        return u(s.get(l));
      s !== i && s.get(o);
    },
    get size() {
      const o = this.__v_raw;
      return !e && We(/* @__PURE__ */ pe(o), "iterate", In), o.size;
    },
    has(o) {
      const s = this.__v_raw, i = /* @__PURE__ */ pe(s), l = /* @__PURE__ */ pe(o);
      return e || (Ne(o, l) && We(i, "has", o), We(i, "has", l)), o === l ? s.has(o) : s.has(o) || s.has(l);
    },
    forEach(o, s) {
      const i = this, l = i.__v_raw, a = /* @__PURE__ */ pe(l), u = t ? Rs : e ? mn : st;
      return !e && We(a, "iterate", In), l.forEach((c, f) => o.call(s, u(c), u(f), i));
    }
  };
  return Oe(
    n,
    e ? {
      add: Ur("add"),
      set: Ur("set"),
      delete: Ur("delete"),
      clear: Ur("clear")
    } : {
      add(o) {
        const s = /* @__PURE__ */ pe(this), i = Hr(s), l = /* @__PURE__ */ pe(o), a = !t && !/* @__PURE__ */ tt(o) && !/* @__PURE__ */ Pt(o) ? l : o;
        return i.has.call(s, a) || Ne(o, a) && i.has.call(s, o) || Ne(l, a) && i.has.call(s, l) || (s.add(a), $t(s, "add", a, a)), this;
      },
      set(o, s) {
        !t && !/* @__PURE__ */ tt(s) && !/* @__PURE__ */ Pt(s) && (s = /* @__PURE__ */ pe(s));
        const i = /* @__PURE__ */ pe(this), { has: l, get: a } = Hr(i);
        let u = l.call(i, o);
        u || (o = /* @__PURE__ */ pe(o), u = l.call(i, o));
        const c = a.call(i, o);
        return i.set(o, s), u ? Ne(s, c) && $t(i, "set", o, s) : $t(i, "add", o, s), this;
      },
      delete(o) {
        const s = /* @__PURE__ */ pe(this), { has: i, get: l } = Hr(s);
        let a = i.call(s, o);
        a || (o = /* @__PURE__ */ pe(o), a = i.call(s, o)), l && l.call(s, o);
        const u = s.delete(o);
        return a && $t(s, "delete", o, void 0), u;
      },
      clear() {
        const o = /* @__PURE__ */ pe(this), s = o.size !== 0, i = o.clear();
        return s && $t(
          o,
          "clear",
          void 0,
          void 0
        ), i;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((o) => {
    n[o] = Df(o, e, t);
  }), n;
}
function $o(e, t) {
  const n = Ff(e, t);
  return (r, o, s) => o === "__v_isReactive" ? !e : o === "__v_isReadonly" ? e : o === "__v_isShallow" ? t : o === "__v_raw" ? r : Reflect.get(
    me(n, o) && o in r ? n : r,
    o,
    s
  );
}
const qf = {
  get: /* @__PURE__ */ $o(!1, !1)
}, Lf = {
  get: /* @__PURE__ */ $o(!1, !0)
}, Nf = {
  get: /* @__PURE__ */ $o(!0, !1)
}, Bf = {
  get: /* @__PURE__ */ $o(!0, !0)
}, Va = /* @__PURE__ */ new WeakMap(), za = /* @__PURE__ */ new WeakMap(), Ha = /* @__PURE__ */ new WeakMap(), Ua = /* @__PURE__ */ new WeakMap();
function $f(e) {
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
function hn(e) {
  return /* @__PURE__ */ Pt(e) ? e : jo(
    e,
    !1,
    kf,
    qf,
    Va
  );
}
// @__NO_SIDE_EFFECTS__
function jf(e) {
  return jo(
    e,
    !1,
    Rf,
    Lf,
    za
  );
}
// @__NO_SIDE_EFFECTS__
function Is(e) {
  return jo(
    e,
    !0,
    Mf,
    Nf,
    Ha
  );
}
// @__NO_SIDE_EFFECTS__
function jn(e) {
  return jo(
    e,
    !0,
    If,
    Bf,
    Ua
  );
}
function jo(e, t, n, r, o) {
  if (!ye(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const s = o.get(e);
  if (s)
    return s;
  const i = $f(cf(e));
  if (i === 0)
    return e;
  const l = new Proxy(
    e,
    i === 2 ? r : n
  );
  return o.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function dn(e) {
  return /* @__PURE__ */ Pt(e) ? /* @__PURE__ */ dn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function tt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Vo(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function pe(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ pe(t) : e;
}
function Ds(e) {
  return !me(e, "__v_skip") && Object.isExtensible(e) && Ca(e, "__v_skip", !0), e;
}
const st = (e) => ye(e) ? /* @__PURE__ */ hn(e) : e, mn = (e) => ye(e) ? /* @__PURE__ */ Is(e) : e;
// @__NO_SIDE_EFFECTS__
function ke(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function U(e) {
  return Wa(e, !1);
}
// @__NO_SIDE_EFFECTS__
function zt(e) {
  return Wa(e, !0);
}
function Wa(e, t) {
  return /* @__PURE__ */ ke(e) ? e : new Vf(e, t);
}
class Vf {
  constructor(t, n) {
    this.dep = new No(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ pe(t), this._value = n ? t : st(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, r = this.__v_isShallow || /* @__PURE__ */ tt(t) || /* @__PURE__ */ Pt(t);
    t = r ? t : /* @__PURE__ */ pe(t), Ne(t, n) && (this._rawValue = t, this._value = r ? t : st(t), this.dep.trigger());
  }
}
function zf(e) {
  e.dep && e.dep.trigger();
}
function S(e) {
  return /* @__PURE__ */ ke(e) ? e.value : e;
}
function Pe(e) {
  return Z(e) ? e() : S(e);
}
const Hf = {
  get: (e, t, n) => t === "__v_raw" ? e : S(Reflect.get(e, t, n)),
  set: (e, t, n, r) => {
    const o = e[t];
    return /* @__PURE__ */ ke(o) && !/* @__PURE__ */ ke(n) ? (o.value = n, !0) : Reflect.set(e, t, n, r);
  }
};
function Ka(e) {
  return /* @__PURE__ */ dn(e) ? e : new Proxy(e, Hf);
}
class Uf {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new No(), { get: r, set: o } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = r, this._set = o;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function Ga(e) {
  return new Uf(e);
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
  const t = H(e) ? new Array(e.length) : {};
  for (const n in e)
    t[n] = Ya(e, n);
  return t;
}
class Wf {
  constructor(t, n, r) {
    this._object = t, this._defaultValue = r, this.__v_isRef = !0, this._value = void 0, this._key = nt(n) ? n : String(n), this._raw = /* @__PURE__ */ pe(t);
    let o = !0, s = t;
    if (!H(t) || nt(this._key) || !Io(this._key))
      do
        o = !/* @__PURE__ */ Vo(s) || /* @__PURE__ */ tt(s);
      while (o && (s = s.__v_raw));
    this._shallow = o;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = S(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ ke(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ ke(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return Ef(this._raw, this._key);
  }
}
class Kf {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function Gf(e, t, n) {
  return /* @__PURE__ */ ke(e) ? e : Z(e) ? new Kf(e) : ye(e) && arguments.length > 1 ? Ya(e, t, n) : /* @__PURE__ */ U(e);
}
function Ya(e, t, n) {
  return new Wf(e, t, n);
}
class Yf {
  constructor(t, n, r) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new No(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Sr - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = r;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Ce !== this)
      return Ma(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Da(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Xf(e, t, n = !1) {
  let r, o;
  return Z(e) ? r = e : (r = e.get, o = e.set), new Yf(r, o, n);
}
const Wr = {}, fo = /* @__PURE__ */ new WeakMap();
let Pn;
function Jf(e, t = !1, n = Pn) {
  if (n) {
    let r = fo.get(n);
    r || fo.set(n, r = []), r.push(e);
  }
}
function Zf(e, t, n = ge) {
  const { immediate: r, deep: o, once: s, scheduler: i, augmentJob: l, call: a } = n, u = (x) => o ? x : /* @__PURE__ */ tt(x) || o === !1 || o === 0 ? jt(x, 1) : jt(x);
  let c, f, d, p, h = !1, m = !1;
  if (/* @__PURE__ */ ke(e) ? (f = () => e.value, h = /* @__PURE__ */ tt(e)) : /* @__PURE__ */ dn(e) ? (f = () => u(e), h = !0) : H(e) ? (m = !0, h = e.some((x) => /* @__PURE__ */ dn(x) || /* @__PURE__ */ tt(x)), f = () => e.map((x) => {
    if (/* @__PURE__ */ ke(x))
      return x.value;
    if (/* @__PURE__ */ dn(x))
      return u(x);
    if (Z(x))
      return a ? a(x, 2) : x();
  })) : Z(e) ? t ? f = a ? () => a(e, 2) : e : f = () => {
    if (d) {
      Ot();
      try {
        d();
      } finally {
        Tt();
      }
    }
    const x = Pn;
    Pn = c;
    try {
      return a ? a(e, 3, [p]) : e(p);
    } finally {
      Pn = x;
    }
  } : f = Et, t && o) {
    const x = f, O = o === !0 ? 1 / 0 : o;
    f = () => jt(x(), O);
  }
  const v = Dr(), _ = () => {
    c.stop(), v && v.active && ui(v.effects, c);
  };
  if (s && t) {
    const x = t;
    t = (...O) => {
      try {
        return x(...O);
      } finally {
        _();
      }
    };
  }
  let b = m ? new Array(e.length).fill(Wr) : Wr;
  const w = (x) => {
    if (!(!(c.flags & 1) || !c.dirty && !x))
      if (t) {
        const O = c.run();
        if (x || o || h || (m ? O.some((D, E) => Ne(D, b[E])) : Ne(O, b))) {
          const D = Pn;
          Ot();
          try {
            d && d(), Pn = c;
            const E = [
              O,
              // pass undefined as the old value when it's changed for the first time
              b === Wr ? void 0 : m && b[0] === Wr ? [] : b,
              p
            ];
            b = O, a ? a(t, 3, E) : (
              // @ts-expect-error
              t(...E)
            );
          } finally {
            Pn = D, Tt();
          }
        }
      } else
        c.run();
  };
  return l && l(w), c = new Pa(f), c.scheduler = i ? () => i(w, !1) : w, p = (x) => Jf(x, !1, c), d = c.onStop = () => {
    const x = fo.get(c);
    if (x) {
      if (a)
        a(x, 4);
      else
        for (const O of x) O();
      fo.delete(c);
    }
  }, t ? r ? w(!0) : b = c.run() : i ? i(w.bind(null, !0), !0) : c.run(), _.pause = c.pause.bind(c), _.resume = c.resume.bind(c), _.stop = _, _;
}
function jt(e, t = 1 / 0, n) {
  if (t <= 0 || !ye(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ ke(e))
    jt(e.value, t, n);
  else if (H(e))
    for (let r = 0; r < e.length; r++)
      jt(e[r], t, n);
  else if (Gt(e) || fn(e))
    e.forEach((r) => {
      jt(r, t, n);
    });
  else if (xa(e)) {
    for (const r in e)
      jt(e[r], t, n);
    for (const r of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, r) && jt(e[r], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function qr(e, t, n, r) {
  try {
    return r ? e(...r) : e();
  } catch (o) {
    Lr(o, t, n);
  }
}
function it(e, t, n, r) {
  if (Z(e)) {
    const o = qr(e, t, n, r);
    return o && wa(o) && o.catch((s) => {
      Lr(s, t, n, void 0, !0);
    }), o;
  }
  if (H(e)) {
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(it(e[s], t, n, r));
    return o;
  }
}
function Lr(e, t, n, r = !0, o = !1) {
  const s = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: l } = t && t.appContext.config || ge;
  if (t) {
    let a = t.parent;
    const u = t.proxy, c = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; a; ) {
      const f = a.ec;
      if (f && !a.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!o || a.scope.active)) {
        for (let d = 0; d < f.length; d++)
          if (f[d](e, u, c) === !1)
            return;
      }
      a = a.parent;
    }
    if (i) {
      Ot(), qr(i, null, 10, [
        e,
        u,
        c
      ]), Tt();
      return;
    }
  }
  Qf(e, n, s, r, l);
}
function Qf(e, t, n, r = !0, o = !1) {
  if (o)
    throw e;
  console.error(e);
}
const Ge = [];
let ft = -1;
const Ct = [];
let cn = null, Un = 0;
const Xa = /* @__PURE__ */ Promise.resolve();
let po = null;
function $e(e) {
  const t = po || Xa;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function ed(e) {
  let t = ft + 1, n = Ge.length;
  for (; t < n; ) {
    const r = t + n >>> 1, o = Ge[r], s = Er(o);
    s < e || s === e && o.flags & 2 ? t = r + 1 : n = r;
  }
  return t;
}
function hi(e) {
  if (!(e.flags & 1)) {
    const t = Er(e), n = Ge[Ge.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Er(n) ? Ge.push(e) : Ge.splice(ed(t), 0, e), e.flags |= 1, Ja();
  }
}
function Ja() {
  po || (po = Xa.then(eu));
}
function td(e) {
  if (!H(e))
    cn && e.id === -1 ? cn.splice(Un + 1, 0, e) : e.flags & 1 || (Ct.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Ct.push(e[t]);
  Ja();
}
function Za(e, t, n, r = ft + 1) {
  for (; r < Ge.length; r++) {
    const o = Ge[r];
    if (o && o.flags & 2) {
      if (e && o.id !== e.uid || t !== void 0 && !(o.id >= t))
        continue;
      Ge.splice(r, 1), r = e ? r - 1 : ft, o.flags & 4 && (o.flags &= -2), o(), o.flags & 4 || (o.flags &= -2);
    }
  }
}
function Qa(e, t, n = 0) {
  if (Ct.length) {
    let r = Ct, o = 0;
    if (t) {
      r = [];
      for (let i = 0; i < Ct.length; i++) {
        const l = Ct[i];
        (l.i !== void 0 ? !l.i || l.i.uid < n : t.has(l)) ? Ct[o++] = l : r.push(l);
      }
    }
    const s = [...new Set(r)].sort((i, l) => Er(i) - Er(l));
    if (Ct.length = o, cn) {
      for (let i = 0; i < s.length; i++)
        cn.push(s[i]);
      return;
    }
    for (cn = s, Un = 0; Un < cn.length; Un++) {
      const i = cn[Un];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    cn = null, Un = 0;
  }
}
let fs = !1;
function nd(e, t) {
  if (fs) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Ct);
  e(), fs = !0;
  try {
    Za(void 0, t), Qa(void 0, n, t);
  } finally {
    fs = !1;
  }
}
const Er = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function eu(e) {
  try {
    for (ft = 0; ft < Ge.length; ft++) {
      const t = Ge[ft];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), qr(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ft < Ge.length; ft++) {
      const t = Ge[ft];
      t && (t.flags &= -2);
    }
    ft = -1, Ge.length = 0, Qa(), po = null, (Ge.length || Ct.length) && eu();
  }
}
let ze = null, tu = null;
function ho(e) {
  const t = ze;
  return ze = e, tu = e && e.type.__scopeId || null, t;
}
function te(e, t = ze, n) {
  if (!t || e._n)
    return e;
  const r = (...o) => {
    r._d && yo(-1);
    const s = ho(t), i = Ht.length;
    let l;
    try {
      l = e(...o);
    } finally {
      for (let a = Ht.length; a > i; a--) Ci();
      ho(s), r._d && yo(1);
    }
    return l;
  };
  return r._n = !0, r._c = !0, r._d = !0, r;
}
function mi(e, t) {
  if (ze === null)
    return e;
  const n = Go(ze), r = e.dirs || (e.dirs = []);
  for (let o = 0; o < t.length; o++) {
    let [s, i, l, a = ge] = t[o];
    s && (Z(s) && (s = {
      mounted: s,
      updated: s
    }), s.deep && jt(i), r.push({
      dir: s,
      instance: n,
      value: i,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return e;
}
function Sn(e, t, n, r) {
  let o = e;
  if (r === "beforeMount")
    e._mount = e;
  else if (r === "beforeUpdate") {
    const l = t && t._mount;
    l && (l._latest = e, e._mount = l);
  } else if (r === "mounted") {
    const l = e._latest;
    e._mount = e._latest = void 0, l && (o = l, l._mount = void 0);
  }
  const s = o.dirs, i = t && t.dirs;
  for (let l = 0; l < s.length; l++) {
    let a = s[l];
    i ? a.oldValue = i[l].value : r === "mounted" && a.oldValue !== void 0 && (a = Oe({}, a, { oldValue: void 0 }));
    let u = a.dir[r];
    u && (Ot(), it(u, n, 8, [
      e.el,
      a,
      o,
      t
    ]), Tt());
  }
}
function or(e, t) {
  if (Ve) {
    let n = Ve.provides;
    const r = Ve.parent && Ve.parent.provides;
    r === n && (n = Ve.provides = Object.create(r)), n[e] = t;
  }
}
function pn(e, t, n = !1) {
  const r = He();
  if (r || Gn) {
    let o = Gn ? Gn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
    if (o && e in o)
      return o[e];
    if (arguments.length > 1)
      return n && Z(t) ? t.call(r && r.proxy) : t;
  }
}
const rd = /* @__PURE__ */ Symbol.for("v-scx"), od = () => pn(rd);
function gn(e, t) {
  return Nr(e, null, t);
}
function nu(e, t) {
  return Nr(
    e,
    null,
    { flush: "post" }
  );
}
function sd(e, t) {
  return Nr(
    e,
    null,
    { flush: "sync" }
  );
}
function de(e, t, n) {
  return Nr(e, t, n);
}
function Nr(e, t, n = ge) {
  const { immediate: r, deep: o, flush: s, once: i } = n, l = Oe({}, n), a = t && r || !t && s !== "post";
  let u;
  if (Zn) {
    if (s === "sync") {
      const p = od();
      u = p.__watcherHandles || (p.__watcherHandles = []);
    } else if (!a) {
      const p = () => {
      };
      return p.stop = Et, p.resume = Et, p.pause = Et, p;
    }
  }
  const c = Ve;
  l.call = (p, h, m) => it(p, c, h, m);
  let f = !1;
  s === "post" ? l.scheduler = (p) => {
    p.i = c, Ue(p, c && c.suspense);
  } : s !== "sync" && (f = !0, l.scheduler = (p, h) => {
    h ? p() : hi(p);
  }), l.augmentJob = (p) => {
    t && (p.flags |= 4), f && (p.flags |= 2, c && (p.id = c.uid, p.i = c));
  };
  const d = Zf(e, t, l);
  return Zn && (u ? u.push(d) : a && d()), d;
}
function id(e, t, n) {
  const r = this.proxy, o = Ae(e) ? e.includes(".") ? ru(r, e) : () => r[e] : e.bind(r, r);
  let s;
  Z(t) ? s = t : (s = t.handler, n = t);
  const i = $r(this), l = Nr(o, s.bind(r), n);
  return i(), l;
}
function ru(e, t) {
  const n = t.split(".");
  return () => {
    let r = e;
    for (let o = 0; o < n.length && r; o++)
      r = r[n[o]];
    return r;
  };
}
const ln = /* @__PURE__ */ new WeakMap(), ou = /* @__PURE__ */ Symbol("_vte"), zo = (e) => e.__isTeleport, Mn = (e) => e && (e.disabled || e.disabled === ""), ld = (e) => e && (e.defer || e.defer === ""), ol = (e) => typeof SVGElement < "u" && e instanceof SVGElement, sl = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Fs = (e, t) => {
  const n = e && e.to;
  return Ae(n) ? t ? t(n) : null : n;
}, ad = {
  name: "Teleport",
  __isTeleport: !0,
  process(e, t, n, r, o, s, i, l, a, u) {
    const {
      mc: c,
      pc: f,
      pbc: d,
      o: { insert: p, querySelector: h, createText: m, createComment: v, parentNode: _ }
    } = u, b = Mn(t.props);
    let { dynamicChildren: w } = t;
    const x = (E, C, q) => {
      E.shapeFlag & 16 && c(
        E.children,
        C,
        q,
        o,
        s,
        i,
        l,
        a
      );
    }, O = (E = t) => {
      const C = Mn(E.props), q = E.target = Fs(E.props, h), W = qs(q, E, m, p);
      q && (i !== "svg" && ol(q) ? i = "svg" : i !== "mathml" && sl(q) && (i = "mathml"), o && o.isCE && (o.ce._teleportTargets || (o.ce._teleportTargets = /* @__PURE__ */ new Set())).add(q), C || (x(E, q, W), pr(E, !1)));
    }, D = (E) => {
      const C = () => {
        if (ln.get(E) === C) {
          if (ln.delete(E), Mn(E.props)) {
            const q = _(E.el) || n;
            x(E, q, E.anchor), pr(E, !0);
          }
          O(E);
        }
      };
      ln.set(E, C), Ue(C, s);
    };
    if (e == null) {
      const E = t.el = m(""), C = t.anchor = m("");
      if (p(E, n, r), p(C, n, r), ld(t.props) || s && s.pendingBranch) {
        D(t);
        return;
      }
      b && (x(t, n, C), pr(t, !0)), O();
    } else {
      t.el = e.el;
      const E = t.anchor = e.anchor, C = ln.get(e);
      if (C) {
        C.flags |= 8, ln.delete(e), D(t);
        return;
      }
      t.targetStart = e.targetStart;
      const q = t.target = e.target, W = t.targetAnchor = e.targetAnchor, X = Mn(e.props), I = X ? n : q, ne = X ? E : W;
      if (i === "svg" || ol(q) ? i = "svg" : (i === "mathml" || sl(q)) && (i = "mathml"), w ? (d(
        e.dynamicChildren,
        w,
        I,
        o,
        s,
        i,
        l
      ), xi(e, t, !0)) : a || f(
        e,
        t,
        I,
        ne,
        o,
        s,
        i,
        l,
        !1
      ), b)
        X ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : Kr(
          t,
          n,
          E,
          u,
          1
        );
      else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
        const ie = Fs(t.props, h);
        ie && (t.target = ie, Kr(
          t,
          ie,
          null,
          u,
          0
        ));
      } else X && Kr(
        t,
        q,
        W,
        u,
        1
      );
      pr(t, b);
    }
  },
  remove(e, t, n, { um: r, o: { remove: o } }, s) {
    const {
      shapeFlag: i,
      children: l,
      anchor: a,
      targetStart: u,
      targetAnchor: c,
      target: f,
      props: d
    } = e, p = Mn(d), h = s || !p, m = ln.get(e);
    if (m && (m.flags |= 8, ln.delete(e)), f && (o(u), o(c)), s && o(a), !m && (p || f) && i & 16)
      for (let v = 0; v < l.length; v++) {
        const _ = l[v];
        r(
          _,
          t,
          n,
          h,
          !!_.dynamicChildren
        );
      }
  },
  move: Kr,
  hydrate: ud
};
function Kr(e, t, n, { o: { insert: r }, m: o }, s = 2) {
  s === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
  const { el: i, anchor: l, shapeFlag: a, children: u, props: c } = e, f = s === 2;
  if (f && r(i, t, n), !ln.has(e) && (!f || Mn(c)) && a & 16)
    for (let d = 0; d < u.length; d++)
      o(
        u[d],
        t,
        n,
        2
      );
  f && r(l, t, n);
}
function ud(e, t, n, r, o, s, {
  o: { nextSibling: i, parentNode: l, querySelector: a, insert: u, createText: c }
}, f) {
  function d(v, _) {
    let b = _;
    for (; b; ) {
      if (b && b.nodeType === 8) {
        if (b.data === "teleport start anchor")
          t.targetStart = b;
        else if (b.data === "teleport anchor") {
          t.targetAnchor = b, v._lpa = t.targetAnchor && i(t.targetAnchor);
          break;
        }
      }
      b = i(b);
    }
  }
  function p(v, _) {
    _.anchor = f(
      i(v),
      _,
      l(v),
      n,
      r,
      o,
      s
    );
  }
  const h = t.target = Fs(
    t.props,
    a
  ), m = Mn(t.props);
  if (h) {
    const v = h._lpa || h.firstChild;
    t.shapeFlag & 16 && (m ? (d(h, v), p(e, t), t.targetAnchor || qs(
      h,
      t,
      c,
      u,
      // if target is the same as the main view, insert anchors before current node
      // to avoid hydrating mismatch
      l(e) === h ? e : null
    )) : (t.anchor = i(e), d(h, v), t.targetAnchor || qs(h, t, c, u), f(
      v && i(v),
      t,
      h,
      n,
      r,
      o,
      s
    ))), pr(t, m);
  } else m && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = i(e));
  return t.anchor && i(t.anchor);
}
const cd = ad;
function pr(e, t) {
  const n = e.ctx;
  n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function qs(e, t, n, r, o = null) {
  const s = t.targetStart = n(""), i = t.targetAnchor = n("");
  return s[ou] = i, e && (r(s, e, o), r(i, e, o)), i;
}
const dt = /* @__PURE__ */ Symbol("_leaveCb"), ur = /* @__PURE__ */ Symbol("_enterCb");
function fd() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return at(() => {
    e.isMounted = !0;
  }), lt(() => {
    e.isUnmounting = !0;
  }), e;
}
const ot = [Function, Array], dd = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: ot,
  onEnter: ot,
  onAfterEnter: ot,
  onEnterCancelled: ot,
  // leave
  onBeforeLeave: ot,
  onLeave: ot,
  onAfterLeave: ot,
  onLeaveCancelled: ot,
  // appear
  onBeforeAppear: ot,
  onAppear: ot,
  onAfterAppear: ot,
  onAppearCancelled: ot
};
function pd(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Je) {
        t = n;
        break;
      }
  }
  return t;
}
function hd(e, t) {
  const { leavingVNodes: n } = e;
  let r = n.get(t.type);
  return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function Ls(e, t, n, r) {
  const {
    appear: o,
    mode: s,
    persisted: i = !1,
    onBeforeEnter: l,
    onEnter: a,
    onAfterEnter: u,
    onEnterCancelled: c,
    onBeforeLeave: f,
    onLeave: d,
    onAfterLeave: p,
    onLeaveCancelled: h,
    onBeforeAppear: m,
    onAppear: v,
    onAfterAppear: _,
    onAppearCancelled: b
  } = t, w = String(e.key), x = hd(n, e), O = (C, q) => {
    C && it(
      C,
      r,
      9,
      q
    );
  }, D = (C, q) => {
    const W = q[1];
    O(C, q), H(C) ? C.every((X) => X.length <= 1) && W() : C.length <= 1 && W();
  }, E = {
    mode: s,
    persisted: i,
    beforeEnter(C) {
      let q = l;
      if (!n.isMounted)
        if (o)
          q = m || l;
        else
          return;
      C[dt] && C[dt](
        !0
        /* cancelled */
      );
      const W = x[w];
      if (W && Wn(e, W)) {
        let X = W.el[dt];
        if (!X) {
          const I = mo(W);
          X = I && I.el[dt];
        }
        X && X();
      }
      O(q, [C]);
    },
    enter(C) {
      if (C[dt]) {
        E.delayedLeave && E.delayedLeave();
        return;
      }
      let q = a, W = u, X = c;
      if (!n.isMounted)
        if (o)
          q = v || a, W = _ || u, X = b || c;
        else
          return;
      let I = !1;
      C[ur] = (ie) => {
        I || (I = !0, ie ? O(X, [C]) : O(W, [C]), E.delayedLeave && E.delayedLeave(), C[ur] = void 0);
      };
      const ne = C[ur].bind(null, !1);
      q ? D(q, [C, ne]) : ne();
    },
    leave(C, q) {
      const W = String(e.key);
      if (C[ur] && C[ur](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return q();
      O(f, [C]);
      let X = !1;
      C[dt] = (ne) => {
        X || (X = !0, q(), ne ? O(h, [C]) : O(p, [C]), C[dt] = void 0, x[W] === e && delete x[W]);
      };
      const I = C[dt].bind(null, !1);
      x[W] = e, d ? D(d, [C, I]) : I();
    },
    clone(C) {
      const q = Ls(C, t, n, r);
      return q.afterLeave = () => {
        E.afterLeave && E.afterLeave();
      }, q.delayLeave = (W, X, I) => {
        E.delayLeave ? E.delayLeave(W, X, I) : I();
      }, q.delayedLeave = () => {
        E.delayedLeave && E.delayedLeave();
      }, q;
    }
  };
  return E;
}
function su(e) {
  if (!Ho(e))
    return zo(e.type) && e.children ? pd(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Z(n.default))
      return n.default();
  }
}
function Dn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Dn(
      zo(n.type) && su(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const r = n.isHydrating ? n.pendingBranch : n.activeBranch;
      r && Dn(r, t.clone(r));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === Le && H(e.children)) {
    const n = yu(e.children, !1);
    n && Dn(n, t);
  }
}
function iu(e, t = !1, n) {
  let r = [], o = 0;
  for (let s = 0; s < e.length; s++) {
    let i = e[s];
    const l = n == null ? i.key : String(n) + String(i.key != null ? i.key : s);
    i.type === Le ? (i.patchFlag & 128 && o++, r = r.concat(
      iu(i.children, t, l)
    )) : (t || i.type !== Je) && r.push(l != null ? vn(i, { key: l }) : i);
  }
  if (o > 1)
    for (let s = 0; s < r.length; s++)
      r[s].patchFlag = -2;
  return r;
}
function mo(e) {
  if (e.component)
    return mo(e.component.subTree);
  if (e.type === Le) {
    const t = H(e.children) && yu(e.children, !1);
    return t ? mo(t) : void 0;
  }
  if (e.type !== Je)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ae(e, t) {
  return Z(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Oe({ name: e.name }, t, { setup: e })
  ) : e;
}
function md() {
  const e = He();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function gi(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function il(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const go = /* @__PURE__ */ new WeakMap();
function _r(e, t, n, r, o = !1) {
  if (H(e)) {
    e.forEach(
      (m, v) => _r(
        m,
        t && (H(t) ? t[v] : t),
        n,
        r,
        o
      )
    );
    return;
  }
  if (Kn(r) && !o) {
    r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && _r(e, t, n, r.component.subTree);
    return;
  }
  const s = r.shapeFlag & 4 ? Go(r.component) : r.el, i = o ? null : s, { i: l, r: a } = e, u = t && t.r, c = l.refs === ge ? l.refs = {} : l.refs, f = l.setupState, d = /* @__PURE__ */ pe(f), p = f === ge ? ba : (m) => il(c, m) ? !1 : me(d, m), h = (m, v) => !(v && il(c, v));
  if (u != null && u !== a) {
    if (ll(t), Ae(u))
      c[u] = null, p(u) && (f[u] = null);
    else if (/* @__PURE__ */ ke(u)) {
      const m = t;
      h(u, m.k) && (u.value = null), m.k && (c[m.k] = null);
    }
  }
  if (Z(a))
    qr(a, l, 12, [i, c]);
  else {
    const m = Ae(a), v = /* @__PURE__ */ ke(a);
    if (m || v) {
      const _ = () => {
        if (e.f) {
          const b = m ? p(a) ? f[a] : c[a] : h() || !e.k ? a.value : c[e.k];
          if (o)
            H(b) && ui(b, s);
          else if (H(b))
            b.includes(s) || b.push(s);
          else if (m)
            c[a] = [s], p(a) && (f[a] = c[a]);
          else {
            const w = [s];
            h(a, e.k) && (a.value = w), e.k && (c[e.k] = w);
          }
        } else m ? (c[a] = i, p(a) && (f[a] = i)) : v && (h(a, e.k) && (a.value = i), e.k && (c[e.k] = i));
      };
      if (i) {
        const b = () => {
          _(), go.delete(e);
        };
        b.id = -1, go.set(e, b), Ue(b, n);
      } else
        ll(e), _();
    }
  }
}
function ll(e) {
  const t = go.get(e);
  t && (t.flags |= 8, go.delete(e));
}
const al = (e) => e.nodeType === 8;
qo().requestIdleCallback;
qo().cancelIdleCallback;
function gd(e, t) {
  if (al(e) && e.data === "[") {
    let n = 1, r = e.nextSibling;
    for (; r; ) {
      if (r.nodeType === 1) {
        if (t(r) === !1)
          break;
      } else if (al(r))
        if (r.data === "]") {
          if (--n === 0) break;
        } else r.data === "[" && n++;
      r = r.nextSibling;
    }
  } else
    t(e);
}
const Kn = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function pb(e) {
  Z(e) && (e = { loader: e });
  const {
    loader: t,
    loadingComponent: n,
    errorComponent: r,
    delay: o = 200,
    hydrate: s,
    timeout: i,
    // undefined = never times out
    suspensible: l = !0,
    onError: a
  } = e;
  let u = null, c, f = 0;
  const d = () => (f++, u = null, p()), p = () => {
    let h;
    return u || (h = u = t().catch((m) => {
      if (m = m instanceof Error ? m : new Error(String(m)), a)
        return new Promise((v, _) => {
          a(m, () => v(d()), () => _(m), f + 1);
        });
      throw m;
    }).then((m) => h !== u && u ? u : (m && (m.__esModule || m[Symbol.toStringTag] === "Module") && (m = m.default), c = m, m)));
  };
  return /* @__PURE__ */ ae({
    name: "AsyncComponentWrapper",
    __asyncLoader: p,
    __asyncHydrate(h, m, v) {
      const _ = h.isConnected;
      let b = !1;
      (m.bu || (m.bu = [])).push(() => b = !0);
      const w = () => {
        b || !h.parentNode || _ && !h.isConnected || v();
      }, x = s ? () => {
        const O = s(
          w,
          (D) => gd(h, D)
        );
        O && (m.bum || (m.bum = [])).push(O);
      } : w;
      c ? x() : p().then(() => !m.isUnmounted && x());
    },
    get __asyncResolved() {
      return c;
    },
    setup() {
      const h = Ve;
      if (gi(h), c)
        return () => Gr(c, h);
      const m = (O) => {
        u = null, Lr(
          O,
          h,
          13,
          !r,
          !0
        );
      };
      if (l && h.suspense || Zn)
        return p().then((O) => () => Gr(O, h)).catch((O) => (m(O), () => r ? Se(r, {
          error: O
        }) : null));
      const v = /* @__PURE__ */ U(!1), _ = /* @__PURE__ */ U(), b = /* @__PURE__ */ U(!!o);
      let w, x;
      return Fr(() => {
        w != null && clearTimeout(w), x != null && clearTimeout(x);
      }), o && (x = setTimeout(() => {
        h.isUnmounted || (b.value = !1);
      }, o)), i != null && (w = setTimeout(() => {
        if (!h.isUnmounted && !v.value && !_.value) {
          const O = new Error(
            `Async component timed out after ${i}ms.`
          );
          m(O), _.value = O;
        }
      }, i)), p().then(() => {
        h.isUnmounted || (v.value = !0, h.parent && Ho(h.parent.vnode) && h.parent.update());
      }).catch((O) => {
        if (h.isUnmounted) {
          u = null;
          return;
        }
        m(O), _.value = O;
      }), () => {
        if (v.value && c)
          return Gr(c, h);
        if (_.value && r)
          return Se(r, {
            error: _.value
          });
        if (n && !b.value)
          return Gr(
            n,
            h
          );
      };
    }
  });
}
function Gr(e, t) {
  const { ref: n, props: r, children: o, ce: s } = t.vnode, i = Se(e, r, o);
  return i.ref = n, i.ce = s, delete t.vnode.ce, i;
}
const Ho = (e) => e.type.__isKeepAlive;
function vi(e, t) {
  lu(e, "a", t);
}
function yi(e, t) {
  lu(e, "da", t);
}
function lu(e, t, n = Ve) {
  const r = e.__wdc || (e.__wdc = () => {
    let o = n;
    for (; o; ) {
      if (o.isDeactivated)
        return;
      o = o.parent;
    }
    return e();
  });
  if (Or(t, r, n), n) {
    let o = n.parent;
    for (; o && o.parent; )
      Ho(o.parent.vnode) && vd(r, t, n, o), o = o.parent;
  }
}
function vd(e, t, n, r) {
  const o = Or(
    t,
    e,
    r,
    !0
    /* prepend */
  ), s = Or(
    "um",
    () => ui(r[t], o),
    n
  );
  s.flags = 16;
}
function Or(e, t, n = Ve, r = !1) {
  if (n) {
    const o = n[e] || (n[e] = []), s = t.__weh || (t.__weh = (...i) => {
      Ot();
      const l = $r(n), a = it(t, n, e, i);
      return l(), Tt(), a;
    });
    return r ? o.unshift(s) : o.push(s), s;
  }
}
const tn = (e) => (t, n = Ve) => {
  (!Zn || e === "sp") && Or(e, (...r) => t(...r), n);
}, au = tn("bm"), at = tn("m"), bi = tn(
  "bu"
), Ln = tn("u"), lt = tn(
  "bum"
), Uo = tn("um"), yd = tn(
  "sp"
), bd = tn("rtg"), wd = tn("rtc");
function _d(e, t = Ve) {
  Or("ec", e, t);
}
const xd = "components", uu = /* @__PURE__ */ Symbol.for("v-ndc");
function cu(e) {
  return Ae(e) ? Cd(xd, e, !1) || e : e || uu;
}
function Cd(e, t, n = !0, r = !1) {
  const o = ze || Ve;
  if (o) {
    const s = o.type;
    {
      const l = lp(
        s,
        !1
      );
      if (l && (l === t || l === Be(t) || l === Fo(Be(t))))
        return s;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      ul(o[e] || s[e], t) || // global registration
      ul(o.appContext[e], t)
    );
    return !i && r ? s : i;
  }
}
function ul(e, t) {
  return e && (e[t] || e[Be(t)] || e[Fo(Be(t))]);
}
function Sd(e, t, n, r) {
  let o;
  const s = n, i = H(e);
  if (i || Ae(e)) {
    const l = i && /* @__PURE__ */ dn(e);
    let a = !1, u = !1;
    l && (a = !/* @__PURE__ */ tt(e), u = /* @__PURE__ */ Pt(e), e = Bo(e)), o = new Array(e.length);
    for (let c = 0, f = e.length; c < f; c++)
      o[c] = t(
        a ? u ? mn(st(e[c])) : st(e[c]) : e[c],
        c,
        void 0,
        s
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      o = [];
    else {
      o = new Array(e);
      for (let l = 0; l < e; l++)
        o[l] = t(l + 1, l, void 0, s);
    }
  else if (ye(e))
    if (e[Symbol.iterator])
      o = Array.from(
        e,
        (l, a) => t(l, a, void 0, s)
      );
    else {
      const l = Object.keys(e);
      o = new Array(l.length);
      for (let a = 0, u = l.length; a < u; a++) {
        const c = l[a];
        o[a] = t(e[c], c, a, s);
      }
    }
  else
    o = [];
  return o;
}
function hb(e, t) {
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (H(r))
      for (let o = 0; o < r.length; o++)
        e[r[o].name] = r[o].fn;
    else r && (e[r.name] = r.key ? (...o) => {
      const s = r.fn(...o);
      return s && (s.key = r.key), s;
    } : r.fn);
  }
  return e;
}
function ce(e, t, n, r, o, s) {
  if (n == null && (n = {}), ze.ce || ze.parent && Kn(ze.parent) && ze.parent.ce) {
    const u = n, c = Object.keys(u).length > 0;
    return t !== "default" && (u.name = t), Q(), se(
      Le,
      null,
      [Se("slot", u, r && r())],
      c ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const l = Ht.length;
  Q();
  let a;
  try {
    const u = i && fu(i(n)), c = n.key || s || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    u && u.key;
    a = se(
      Le,
      {
        key: (c && !nt(c) ? c : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!u && r ? "_fb" : "")
      },
      u || (r ? r() : []),
      u && e._ === 1 ? 64 : -2
    );
  } catch (u) {
    for (let c = Ht.length; c > l; c--) Ci();
    throw u;
  } finally {
    i && i._c && (i._d = !0);
  }
  return a.scopeId && (a.slotScopeIds = [a.scopeId + "-s"]), a;
}
function fu(e) {
  return e.some((t) => Jn(t) ? !(t.type === Je || t.type === Le && !fu(t.children)) : !0) ? e : null;
}
const Ns = (e) => e ? Du(e) ? Go(e) : Ns(e.parent) : null, xr = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Oe(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Ns(e.parent),
    $root: (e) => Ns(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => hu(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      hi(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = $e.bind(e.proxy)),
    $watch: (e) => id.bind(e)
  })
), ds = (e, t) => e !== ge && !e.__isScriptSetup && me(e, t), Ad = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: r, data: o, props: s, accessCache: i, type: l, appContext: a } = e;
    if (t[0] !== "$") {
      const d = i[t];
      if (d !== void 0)
        switch (d) {
          case 1:
            return r[t];
          case 2:
            return o[t];
          case 4:
            return n[t];
          case 3:
            return s[t];
        }
      else {
        if (ds(r, t))
          return i[t] = 1, r[t];
        if (o !== ge && me(o, t))
          return i[t] = 2, o[t];
        if (me(s, t))
          return i[t] = 3, s[t];
        if (n !== ge && me(n, t))
          return i[t] = 4, n[t];
        Bs && (i[t] = 0);
      }
    }
    const u = xr[t];
    let c, f;
    if (u)
      return t === "$attrs" && We(e.attrs, "get", ""), u(e);
    if (
      // css module (injected by vue-loader)
      (c = l.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== ge && me(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      f = a.config.globalProperties, me(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: r, setupState: o, ctx: s } = e;
    return ds(o, t) ? (o[t] = n, !0) : r !== ge && me(r, t) ? (r[t] = n, !0) : me(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (s[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: o, props: s, type: i }
  }, l) {
    let a;
    return !!(n[l] || e !== ge && l[0] !== "$" && me(e, l) || ds(t, l) || me(s, l) || me(r, l) || me(xr, l) || me(o.config.globalProperties, l) || (a = i.__cssModules) && a[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : me(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Ed() {
  return Od().attrs;
}
function Od(e) {
  const t = He();
  return t.setupContext || (t.setupContext = Lu(t));
}
function Tr(e) {
  return H(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function du(e, t) {
  const n = Tr(e);
  for (const r in t) {
    if (r.startsWith("__skip")) continue;
    let o = n[r];
    o ? H(o) || Z(o) ? o = n[r] = { type: o, default: t[r] } : o.default = t[r] : o === null && (o = n[r] = { default: t[r] }), o && t[`__skip_${r}`] && (o.skipFactory = !0);
  }
  return n;
}
function mb(e, t) {
  return !e || !t ? e || t : H(e) && H(t) ? e.concat(t) : Oe({}, Tr(e), Tr(t));
}
let Bs = !0;
function Td(e) {
  const t = hu(e), n = e.proxy, r = e.ctx;
  Bs = !1, t.beforeCreate && cl(t.beforeCreate, e, "bc");
  const {
    // state
    data: o,
    computed: s,
    methods: i,
    watch: l,
    provide: a,
    inject: u,
    // lifecycle
    created: c,
    beforeMount: f,
    mounted: d,
    beforeUpdate: p,
    updated: h,
    activated: m,
    deactivated: v,
    beforeDestroy: _,
    beforeUnmount: b,
    destroyed: w,
    unmounted: x,
    render: O,
    renderTracked: D,
    renderTriggered: E,
    errorCaptured: C,
    serverPrefetch: q,
    // public API
    expose: W,
    inheritAttrs: X,
    // assets
    components: I,
    directives: ne,
    filters: ie
  } = t;
  if (u && Pd(u, r, null), i)
    for (const le in i) {
      const re = i[le];
      Z(re) && (r[le] = re.bind(n));
    }
  if (o) {
    const le = o.call(n, n);
    ye(le) && (e.data = /* @__PURE__ */ hn(le));
  }
  if (Bs = !0, s)
    for (const le in s) {
      const re = s[le], Ee = Z(re) ? re.bind(n, n) : Z(re.get) ? re.get.bind(n, n) : Et, F = !Z(re) && Z(re.set) ? re.set.bind(n) : Et, Te = j({
        get: Ee,
        set: F
      });
      Object.defineProperty(r, le, {
        enumerable: !0,
        configurable: !0,
        get: () => Te.value,
        set: (R) => Te.value = R
      });
    }
  if (l)
    for (const le in l)
      pu(l[le], r, n, le);
  if (a) {
    const le = Z(a) ? a.call(n) : a;
    Reflect.ownKeys(le).forEach((re) => {
      or(re, le[re]);
    });
  }
  c && cl(c, e, "c");
  function J(le, re) {
    H(re) ? re.forEach((Ee) => le(Ee.bind(n))) : re && le(re.bind(n));
  }
  if (J(au, f), J(at, d), J(bi, p), J(Ln, h), J(vi, m), J(yi, v), J(_d, C), J(wd, D), J(bd, E), J(lt, b), J(Uo, x), J(yd, q), H(W))
    if (W.length) {
      const le = e.exposed || (e.exposed = {});
      W.forEach((re) => {
        Object.defineProperty(le, re, {
          get: () => n[re],
          set: (Ee) => n[re] = Ee,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  O && e.render === Et && (e.render = O), X != null && (e.inheritAttrs = X), I && (e.components = I), ne && (e.directives = ne), q && gi(e);
}
function Pd(e, t, n = Et) {
  H(e) && (e = $s(e));
  for (const r in e) {
    const o = e[r];
    let s;
    ye(o) ? "default" in o ? s = pn(
      o.from || r,
      o.default,
      !0
    ) : s = pn(o.from || r) : s = pn(o), /* @__PURE__ */ ke(s) ? Object.defineProperty(t, r, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (i) => s.value = i
    }) : t[r] = s;
  }
}
function cl(e, t, n) {
  it(
    H(e) ? e.map((r) => r.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function pu(e, t, n, r) {
  let o = r.includes(".") ? ru(n, r) : () => n[r];
  if (Ae(e)) {
    const s = t[e];
    Z(s) && de(o, s);
  } else if (Z(e))
    de(o, e.bind(n));
  else if (ye(e))
    if (H(e))
      e.forEach((s) => pu(s, t, n, r));
    else {
      const s = Z(e.handler) ? e.handler.bind(n) : t[e.handler];
      Z(s) && de(o, s, e);
    }
}
function hu(e) {
  const t = e.type, { mixins: n, extends: r } = t, {
    mixins: o,
    optionsCache: s,
    config: { optionMergeStrategies: i }
  } = e.appContext, l = s.get(t);
  let a;
  return l ? a = l : !o.length && !n && !r ? a = t : (a = {}, o.length && o.forEach(
    (u) => vo(a, u, i, !0)
  ), vo(a, t, i)), ye(t) && s.set(t, a), a;
}
function vo(e, t, n, r = !1) {
  const { mixins: o, extends: s } = t;
  s && vo(e, s, n, !0), o && o.forEach(
    (i) => vo(e, i, n, !0)
  );
  for (const i in t)
    if (!(r && i === "expose")) {
      const l = kd[i] || n && n[i];
      e[i] = l ? l(e[i], t[i]) : t[i];
    }
  return e;
}
const kd = {
  data: fl,
  props: dl,
  emits: dl,
  // objects
  methods: hr,
  computed: hr,
  // lifecycle
  beforeCreate: Ke,
  created: Ke,
  beforeMount: Ke,
  mounted: Ke,
  beforeUpdate: Ke,
  updated: Ke,
  beforeDestroy: Ke,
  beforeUnmount: Ke,
  destroyed: Ke,
  unmounted: Ke,
  activated: Ke,
  deactivated: Ke,
  errorCaptured: Ke,
  serverPrefetch: Ke,
  // assets
  components: hr,
  directives: hr,
  // watch
  watch: Rd,
  // provide / inject
  provide: fl,
  inject: Md
};
function fl(e, t) {
  return t ? e ? function() {
    return Oe(
      Z(e) ? e.call(this, this) : e,
      Z(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Md(e, t) {
  return hr($s(e), $s(t));
}
function $s(e) {
  if (H(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Ke(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function hr(e, t) {
  return e ? Oe(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function dl(e, t) {
  return e ? H(e) && H(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Oe(
    /* @__PURE__ */ Object.create(null),
    Tr(e),
    Tr(t ?? {})
  ) : t;
}
function Rd(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Oe(/* @__PURE__ */ Object.create(null), e);
  for (const r in t)
    n[r] = Ke(e[r], t[r]);
  return n;
}
function mu() {
  return {
    app: null,
    config: {
      isNativeTag: ba,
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
let Id = 0;
function Dd(e, t) {
  return function(r, o = null) {
    Z(r) || (r = Oe({}, r)), o != null && !ye(o) && (o = null);
    const s = mu(), i = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const u = s.app = {
      _uid: Id++,
      _component: r,
      _props: o,
      _container: null,
      _context: s,
      _instance: null,
      version: fp,
      get config() {
        return s.config;
      },
      set config(c) {
      },
      use(c, ...f) {
        return i.has(c) || (c && Z(c.install) ? (i.add(c), c.install(u, ...f)) : Z(c) && (i.add(c), c(u, ...f))), u;
      },
      mixin(c) {
        return s.mixins.includes(c) || s.mixins.push(c), u;
      },
      component(c, f) {
        return f ? (s.components[c] = f, u) : s.components[c];
      },
      directive(c, f) {
        return f ? (s.directives[c] = f, u) : s.directives[c];
      },
      mount(c, f, d) {
        if (!a) {
          const p = u._ceVNode || Se(r, o);
          return p.appContext = s, d === !0 ? d = "svg" : d === !1 && (d = void 0), e(p, c, d), a = !0, u._container = c, c.__vue_app__ = u, Go(p.component);
        }
      },
      onUnmount(c) {
        l.push(c);
      },
      unmount() {
        a && (it(
          l,
          u._instance,
          16
        ), e(null, u._container), delete u._container.__vue_app__);
      },
      provide(c, f) {
        return s.provides[c] = f, u;
      },
      runWithContext(c) {
        const f = Gn;
        Gn = u;
        try {
          return c();
        } finally {
          Gn = f;
        }
      }
    };
    return u;
  };
}
let Gn = null;
function gb(e, t, n = ge) {
  const r = He(), o = Be(t), s = Qt(t), i = gu(e, o), l = Ga((a, u) => {
    let c, f = ge, d;
    return sd(() => {
      const p = e[o];
      Ne(c, p) && (c = p, u());
    }), {
      get() {
        return a(), n.get ? n.get(c) : c;
      },
      set(p) {
        const h = n.set ? n.set(p) : p;
        if (!Ne(h, c) && !(f !== ge && Ne(p, f)))
          return;
        const m = r.vnode.props, v = !!(m && // check if parent has passed v-model
        (t in m || o in m || s in m) && (`onUpdate:${t}` in m || `onUpdate:${o}` in m || `onUpdate:${s}` in m));
        v || (c = p, u()), r.emit(`update:${t}`, h), Ne(p, f) && (Ne(p, h) && !Ne(h, d) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        v && f !== ge && !Ne(h, c)) && u(), f = p, d = h;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let a = 0;
    return {
      next() {
        return a < 2 ? { value: a++ ? i || ge : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const gu = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Be(t)}Modifiers`] || e[`${Qt(t)}Modifiers`];
function Fd(e, t, ...n) {
  if (e.isUnmounted) return;
  const r = e.vnode.props || ge;
  let o = n;
  const s = t.startsWith("update:"), i = s && gu(r, t.slice(7));
  i && (i.trim && (o = n.map((c) => Ae(c) ? c.trim() : c)), i.number && (o = o.map(Ir)));
  let l, a = r[l = io(t)] || // also try camelCase event handler (#2249)
  r[l = io(Be(t))];
  !a && s && (a = r[l = io(Qt(t))]), a && it(
    a,
    e,
    6,
    o
  );
  const u = r[l + "Once"];
  if (u) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, it(
      u,
      e,
      6,
      o
    );
  }
}
const qd = /* @__PURE__ */ new WeakMap();
function vu(e, t, n = !1) {
  const r = n ? qd : t.emitsCache, o = r.get(e);
  if (o !== void 0)
    return o;
  const s = e.emits;
  let i = {}, l = !1;
  if (!Z(e)) {
    const a = (u) => {
      const c = vu(u, t, !0);
      c && (l = !0, Oe(i, c));
    };
    !n && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !s && !l ? (ye(e) && r.set(e, null), null) : (H(s) ? s.forEach((a) => i[a] = null) : Oe(i, s), ye(e) && r.set(e, i), i);
}
function Wo(e, t) {
  return !e || !Mo(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), me(e, t[0].toLowerCase() + t.slice(1)) || me(e, Qt(t)) || me(e, t));
}
function pl(e) {
  const {
    type: t,
    vnode: n,
    proxy: r,
    withProxy: o,
    propsOptions: [s],
    slots: i,
    attrs: l,
    emit: a,
    render: u,
    renderCache: c,
    props: f,
    data: d,
    setupState: p,
    ctx: h,
    inheritAttrs: m
  } = e, v = ho(e);
  let _, b;
  try {
    if (n.shapeFlag & 4) {
      const x = o || r, O = x;
      _ = St(
        u.call(
          O,
          x,
          c,
          f,
          p,
          d,
          h
        )
      ), b = l;
    } else {
      const x = t;
      _ = St(
        x.length > 1 ? x(
          f,
          { attrs: l, slots: i, emit: a }
        ) : x(
          f,
          null
        )
      ), b = t.props ? l : Ld(l);
    }
  } catch (x) {
    Ht.length = 0, Lr(x, e, 1), _ = Se(Je);
  }
  let w = _;
  if (b && m !== !1) {
    const x = Object.keys(b), { shapeFlag: O } = w;
    x.length && O & 7 && (s && x.some(Ro) && (b = Nd(
      b,
      s
    )), w = vn(w, b, !1, !0));
  }
  if (n.dirs && (w = vn(w, null, !1, !0), w.dirs = w.dirs ? w.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const x = zo(w.type) && su(w) || w;
    Dn(x, n.transition);
  }
  return _ = w, ho(v), _;
}
function yu(e, t = !0) {
  let n;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    if (Jn(o)) {
      if (o.type !== Je || o.children === "v-if") {
        if (n)
          return;
        n = o;
      }
    } else
      return;
  }
  return n;
}
const Ld = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Mo(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Nd = (e, t) => {
  const n = {};
  for (const r in e)
    (!Ro(r) || !(r.slice(9) in t)) && (n[r] = e[r]);
  return n;
};
function Bd(e, t, n) {
  const { props: r, children: o, component: s } = e, { props: i, children: l, patchFlag: a } = t, u = s.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return r ? hl(r, i, u) : !!i;
    if (a & 8) {
      const c = t.dynamicProps;
      for (let f = 0; f < c.length; f++) {
        const d = c[f];
        if (bu(i, r, d) && !Wo(u, d))
          return !0;
      }
    }
  } else
    return (o || l) && (!l || !l.$stable) ? !0 : r === i ? !1 : r ? i ? hl(r, i, u) : !0 : !!i;
  return !1;
}
function hl(e, t, n) {
  const r = Object.keys(t);
  if (r.length !== Object.keys(e).length)
    return !0;
  for (let o = 0; o < r.length; o++) {
    const s = r[o];
    if (!me(e, s) || bu(t, e, s) && !Wo(n, s))
      return !0;
  }
  return !1;
}
function bu(e, t, n) {
  const r = e[n], o = t[n];
  return n === "style" && ye(r) && ye(o) ? !ht(r, o) : r !== o;
}
function $d({ vnode: e, parent: t, suspense: n }, r) {
  for (; t; ) {
    const o = t.subTree;
    if (o.suspense && o.suspense.activeBranch === e && (o.suspense.vnode.el = o.el = r, e = o), o === e)
      (e = t.vnode).el = r, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = r);
}
const wu = {}, _u = () => Object.create(wu), xu = (e) => Object.getPrototypeOf(e) === wu;
function jd(e, t, n, r = !1) {
  const o = {}, s = _u();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Cu(e, t, o, s);
  for (const i in e.propsOptions[0])
    i in o || (o[i] = void 0);
  n ? e.props = r ? o : /* @__PURE__ */ jf(o) : e.type.props ? e.props = o : e.props = s, e.attrs = s;
}
function Vd(e, t, n, r) {
  const {
    props: o,
    attrs: s,
    vnode: { patchFlag: i }
  } = e, l = /* @__PURE__ */ pe(o), [a] = e.propsOptions;
  let u = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (r || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const c = e.vnode.dynamicProps;
      for (let f = 0; f < c.length; f++) {
        let d = c[f];
        if (Wo(e.emitsOptions, d))
          continue;
        const p = t[d];
        if (a)
          if (me(s, d))
            p !== s[d] && (s[d] = p, u = !0);
          else {
            const h = Be(d);
            o[h] = js(
              a,
              l,
              h,
              p,
              e,
              !1
            );
          }
        else
          p !== s[d] && (s[d] = p, u = !0);
      }
    }
  } else {
    Cu(e, t, o, s) && (u = !0);
    let c;
    for (const f in l)
      (!t || // for camelCase
      !me(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = Qt(f)) === f || !me(t, c))) && (a ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[c] !== void 0) && (o[f] = js(
        a,
        l,
        f,
        void 0,
        e,
        !0
      )) : delete o[f]);
    if (s !== l)
      for (const f in s)
        (!t || !me(t, f)) && (delete s[f], u = !0);
  }
  u && $t(e.attrs, "set", "");
}
function Cu(e, t, n, r) {
  const [o, s] = e.propsOptions;
  let i = !1, l;
  if (t)
    for (let a in t) {
      if (yr(a))
        continue;
      const u = t[a];
      let c;
      o && me(o, c = Be(a)) ? !s || !s.includes(c) ? n[c] = u : (l || (l = {}))[c] = u : Wo(e.emitsOptions, a) || (!(a in r) || u !== r[a]) && (r[a] = u, i = !0);
    }
  if (s) {
    const a = /* @__PURE__ */ pe(n), u = l || ge;
    for (let c = 0; c < s.length; c++) {
      const f = s[c];
      n[f] = js(
        o,
        a,
        f,
        u[f],
        e,
        !me(u, f)
      );
    }
  }
  return i;
}
function js(e, t, n, r, o, s) {
  const i = e[n];
  if (i != null) {
    const l = me(i, "default");
    if (l && r === void 0) {
      const a = i.default;
      if (i.type !== Function && !i.skipFactory && Z(a)) {
        const { propsDefaults: u } = o;
        if (n in u)
          r = u[n];
        else {
          const c = $r(o);
          r = u[n] = a.call(
            null,
            t
          ), c();
        }
      } else
        r = a;
      o.ce && o.ce._setProp(n, r);
    }
    i[
      0
      /* shouldCast */
    ] && (s && !l ? r = !1 : i[
      1
      /* shouldCastTrue */
    ] && (r === "" || r === Qt(n)) && (r = !0));
  }
  return r;
}
const zd = /* @__PURE__ */ new WeakMap();
function Su(e, t, n = !1) {
  const r = n ? zd : t.propsCache, o = r.get(e);
  if (o)
    return o;
  const s = e.props, i = {}, l = [];
  let a = !1;
  if (!Z(e)) {
    const c = (f) => {
      a = !0;
      const [d, p] = Su(f, t, !0);
      Oe(i, d), p && l.push(...p);
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!s && !a)
    return ye(e) && r.set(e, Rn), Rn;
  if (H(s))
    for (let c = 0; c < s.length; c++) {
      const f = Be(s[c]);
      ml(f) && (i[f] = ge);
    }
  else if (s)
    for (const c in s) {
      const f = Be(c);
      if (ml(f)) {
        const d = s[c], p = i[f] = H(d) || Z(d) ? { type: d } : Oe({}, d), h = p.type;
        let m = !1, v = !0;
        if (H(h))
          for (let _ = 0; _ < h.length; ++_) {
            const b = h[_], w = Z(b) && b.name;
            if (w === "Boolean") {
              m = !0;
              break;
            } else w === "String" && (v = !1);
          }
        else
          m = Z(h) && h.name === "Boolean";
        p[
          0
          /* shouldCast */
        ] = m, p[
          1
          /* shouldCastTrue */
        ] = v, (m || me(p, "default")) && l.push(f);
      }
    }
  const u = [i, l];
  return ye(e) && r.set(e, u), u;
}
function ml(e) {
  return e[0] !== "$" && !yr(e);
}
const wi = (e) => e === "_" || e === "_ctx" || e === "$stable", _i = (e) => H(e) ? e.map(St) : [St(e)], Hd = (e, t, n) => {
  if (t._n)
    return t;
  const r = te((...o) => _i(t(...o)), n);
  return r._c = !1, r;
}, Au = (e, t, n) => {
  const r = e._ctx;
  for (const o in e) {
    if (wi(o)) continue;
    const s = e[o];
    if (Z(s))
      t[o] = Hd(o, s, r);
    else if (s != null) {
      const i = _i(s);
      t[o] = () => i;
    }
  }
}, Eu = (e, t) => {
  const n = _i(t);
  e.slots.default = () => n;
}, Ou = (e, t, n) => {
  for (const r in t)
    (n || !wi(r)) && (e[r] = t[r]);
}, Ud = (e, t, n) => {
  const r = e.slots = _u();
  if (e.vnode.shapeFlag & 32) {
    const o = t._;
    o ? (Ou(r, t, n), n && Ca(r, "_", o, !0)) : Au(t, r);
  } else t && Eu(e, t);
}, Wd = (e, t, n) => {
  const { vnode: r, slots: o } = e;
  let s = !0, i = ge;
  if (r.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? s = !1 : Ou(o, t, n) : (s = !t.$stable, Au(t, o)), i = t;
  } else t && (Eu(e, t), i = { default: 1 });
  if (s)
    for (const l in o)
      !wi(l) && i[l] == null && delete o[l];
}, Ue = Zd;
function Kd(e) {
  return Gd(e);
}
function Gd(e, t) {
  const n = qo();
  n.__VUE__ = !0;
  const {
    insert: r,
    remove: o,
    patchProp: s,
    createElement: i,
    createText: l,
    createComment: a,
    setText: u,
    setElementText: c,
    parentNode: f,
    nextSibling: d,
    setScopeId: p = Et,
    insertStaticContent: h
  } = e, m = (g, y, A, M = null, T = null, k = null, B = void 0, N = null, L = !!y.dynamicChildren) => {
    if (g === y)
      return;
    g && !Wn(g, y) && (M = ut(g), R(g, T, k, !0), g = null), y.patchFlag === -2 && (L = !1, y.dynamicChildren = null), y.dynamicChildren && g && g.dynamicChildren && g.dynamicChildren.hasOnce && (y.dynamicChildren === Rn && (y.dynamicChildren = []), y.dynamicChildren.hasOnce = !0);
    const { type: P, ref: G, shapeFlag: $ } = y;
    switch (P) {
      case Ko:
        v(g, y, A, M);
        break;
      case Je:
        _(g, y, A, M);
        break;
      case hs:
        g == null && b(y, A, M, B);
        break;
      case Le:
        I(
          g,
          y,
          A,
          M,
          T,
          k,
          B,
          N,
          L
        );
        break;
      default:
        $ & 1 ? O(
          g,
          y,
          A,
          M,
          T,
          k,
          B,
          N,
          L
        ) : $ & 6 ? ne(
          g,
          y,
          A,
          M,
          T,
          k,
          B,
          N,
          L
        ) : ($ & 64 || $ & 128) && P.process(
          g,
          y,
          A,
          M,
          T,
          k,
          B,
          N,
          L,
          we
        );
    }
    G != null && T ? _r(G, g && g.ref, k, y || g, !y) : G == null && g && g.ref != null && _r(g.ref, null, k, g, !0);
  }, v = (g, y, A, M) => {
    if (g == null)
      r(
        y.el = l(y.children),
        A,
        M
      );
    else {
      const T = y.el = g.el;
      y.children !== g.children && u(T, y.children);
    }
  }, _ = (g, y, A, M) => {
    g == null ? r(
      y.el = a(y.children || ""),
      A,
      M
    ) : y.el = g.el;
  }, b = (g, y, A, M) => {
    [g.el, g.anchor] = h(
      g.children,
      y,
      A,
      M,
      g.el,
      g.anchor
    );
  }, w = ({ el: g, anchor: y }, A, M) => {
    let T;
    for (; g && g !== y; )
      T = d(g), r(g, A, M), g = T;
    r(y, A, M);
  }, x = ({ el: g, anchor: y }) => {
    let A;
    for (; g && g !== y; )
      A = d(g), o(g), g = A;
    o(y);
  }, O = (g, y, A, M, T, k, B, N, L) => {
    if (y.type === "svg" ? B = "svg" : y.type === "math" && (B = "mathml"), g == null)
      D(
        y,
        A,
        M,
        T,
        k,
        B,
        N,
        L
      );
    else {
      const P = g.el && g.el._isVueCE ? g.el : null;
      try {
        P && P._beginPatch(), q(
          g,
          y,
          T,
          k,
          B,
          N,
          L
        );
      } finally {
        P && P._endPatch();
      }
    }
  }, D = (g, y, A, M, T, k, B, N) => {
    let L, P;
    const { props: G, shapeFlag: $, transition: Y, dirs: oe } = g;
    if (L = g.el = i(
      g.type,
      k,
      G && G.is,
      G
    ), $ & 8 ? c(L, g.children) : $ & 16 && C(
      g.children,
      L,
      null,
      M,
      T,
      ps(g, k),
      B,
      N
    ), oe && Sn(g, null, M, "created"), E(L, g, g.scopeId, B, M), G) {
      for (const xe in G)
        xe !== "value" && !yr(xe) && s(L, xe, null, G[xe], k, M);
      "value" in G && s(L, "value", null, G.value, k), (P = G.onVnodeBeforeMount) && bt(P, M, g);
    }
    oe && Sn(g, null, M, "beforeMount");
    const he = Yd(T, Y);
    he ? Y.beforeEnter(L) : Y && !Y.persisted && (L[Jd] = !0), r(L, y, A), ((P = G && G.onVnodeMounted) || he || oe) && Ue(() => {
      try {
        P && bt(P, M, g), he && Y.enter(L), oe && Sn(g, null, M, "mounted");
      } finally {
      }
    }, T);
  }, E = (g, y, A, M, T) => {
    if (A && p(g, A), M)
      for (let k = 0; k < M.length; k++)
        p(g, M[k]);
    if (T) {
      let k = T.subTree;
      if (y === k || Pu(k.type) && (k.ssContent === y || k.ssFallback === y)) {
        const B = T.vnode;
        E(
          g,
          B,
          B.scopeId,
          B.slotScopeIds,
          T.parent
        );
      }
    }
  }, C = (g, y, A, M, T, k, B, N, L = 0) => {
    for (let P = L; P < g.length; P++) {
      const G = g[P] = N ? Bt(g[P]) : St(g[P]);
      m(
        null,
        G,
        y,
        A,
        M,
        T,
        k,
        B,
        N
      );
    }
  }, q = (g, y, A, M, T, k, B) => {
    const N = y.el = g.el;
    let { patchFlag: L, dynamicChildren: P, dirs: G } = y;
    L |= g.patchFlag & 16;
    const $ = g.props || ge, Y = y.props || ge;
    let oe;
    if (A && An(A, !1), (oe = Y.onVnodeBeforeUpdate) && bt(oe, A, y, g), G && Sn(y, g, A, "beforeUpdate"), A && An(A, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    P && (!g.dynamicChildren || g.dynamicChildren.length !== P.length) && (L = 0, B = !1, P = null), ($.innerHTML && Y.innerHTML == null || $.textContent && Y.textContent == null) && c(N, ""), P ? W(
      g.dynamicChildren,
      P,
      N,
      A,
      M,
      ps(y, T),
      k
    ) : B || re(
      g,
      y,
      N,
      null,
      A,
      M,
      ps(y, T),
      k,
      !1
    ), L > 0) {
      if (L & 16)
        X(N, $, Y, A, T);
      else if (L & 2 && $.class !== Y.class && s(N, "class", null, Y.class, T), L & 4 && s(N, "style", $.style, Y.style, T), L & 8) {
        const he = y.dynamicProps;
        for (let xe = 0; xe < he.length; xe++) {
          const _e = he[xe], Ie = $[_e], je = Y[_e];
          (je !== Ie || _e === "value") && s(N, _e, Ie, je, T, A);
        }
      }
      L & 1 && g.children !== y.children && c(N, y.children);
    } else !B && P == null && X(N, $, Y, A, T);
    ((oe = Y.onVnodeUpdated) || G) && Ue(() => {
      oe && bt(oe, A, y, g), G && Sn(y, g, A, "updated");
    }, M);
  }, W = (g, y, A, M, T, k, B) => {
    for (let N = 0; N < y.length; N++) {
      const L = g[N], P = y[N], G = L.el || Cr(L), $ = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        G && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (L.type === Le || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Wn(L, P) || // - In the case of a component, it could contain anything.
        L.shapeFlag & 198) ? f(G) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          A
        )
      );
      m(
        L,
        P,
        $,
        null,
        M,
        T,
        k,
        B,
        !0
      );
    }
  }, X = (g, y, A, M, T) => {
    if (y !== A) {
      if (y !== ge)
        for (const k in y)
          !yr(k) && !(k in A) && s(
            g,
            k,
            y[k],
            null,
            T,
            M
          );
      for (const k in A) {
        if (yr(k)) continue;
        const B = A[k], N = y[k];
        B !== N && k !== "value" && s(g, k, N, B, T, M);
      }
      "value" in A && s(g, "value", y.value, A.value, T);
    }
  }, I = (g, y, A, M, T, k, B, N, L) => {
    const P = y.el = g ? g.el : l(""), G = y.anchor = g ? g.anchor : l("");
    let { patchFlag: $, dynamicChildren: Y, slotScopeIds: oe } = y;
    oe && (N = N ? N.concat(oe) : oe), g == null ? (r(P, A, M), r(G, A, M), C(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      y.children || [],
      A,
      G,
      T,
      k,
      B,
      N,
      L
    )) : $ > 0 && $ & 64 && Y && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    g.dynamicChildren && g.dynamicChildren.length === Y.length ? (W(
      g.dynamicChildren,
      Y,
      A,
      T,
      k,
      B,
      N
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (y.key != null || T && y === T.subTree) && xi(
      g,
      y,
      !0
      /* shallow */
    )) : re(
      g,
      y,
      A,
      G,
      T,
      k,
      B,
      N,
      L
    );
  }, ne = (g, y, A, M, T, k, B, N, L) => {
    y.slotScopeIds = N, g == null ? y.shapeFlag & 512 ? T.ctx.activate(
      y,
      A,
      M,
      B,
      L
    ) : ie(
      y,
      A,
      M,
      T,
      k,
      B,
      L
    ) : ve(g, y, L);
  }, ie = (g, y, A, M, T, k, B) => {
    const N = g.component = rp(
      g,
      M,
      T
    );
    if (Ho(g) && (N.ctx.renderer = we), op(N, !1, B), N.asyncDep) {
      if (T && T.registerDep(
        N,
        J,
        B,
        k
      ), !g.el) {
        const L = N.subTree = Se(Je);
        _(null, L, y, A), g.placeholder = L.el;
      }
    } else
      J(
        N,
        g,
        y,
        A,
        T,
        k,
        B
      );
  }, ve = (g, y, A) => {
    const M = y.component = g.component;
    if (Bd(g, y, A))
      if (M.asyncDep && !M.asyncResolved) {
        y.el = g.el, y.placeholder = g.placeholder, le(M, y, A);
        return;
      } else
        M.next = y, M.update();
    else
      y.el = g.el, y.placeholder = g.placeholder, M.vnode = y;
  }, J = (g, y, A, M, T, k, B) => {
    const N = () => {
      if (g.isMounted) {
        let { next: $, bu: Y, u: oe, parent: he, vnode: xe } = g;
        {
          const gt = Tu(g);
          if (gt) {
            $ && ($.el = xe.el, le(g, $, B)), gt.asyncDep.then(() => {
              const Dt = () => {
                g.job.flags & 8 || (T && T.pendingBranch ? Ue(Dt, T) : P());
              };
              Dt.flags = 48, Ue(Dt, T);
            });
            return;
          }
        }
        let _e = $, Ie;
        An(g, !1), $ ? ($.el = xe.el, le(g, $, B)) : $ = xe, Y && lo(Y), (Ie = $.props && $.props.onVnodeBeforeUpdate) && bt(Ie, he, $, xe), An(g, !0);
        const je = pl(g), ct = g.subTree;
        g.subTree = je, m(
          ct,
          je,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            ct.el || Cr(ct)
          ),
          // anchor may have changed if it's in a fragment
          ut(ct),
          g,
          T,
          k
        ), $.el = je.el, _e === null && $d(g, je.el), oe && Ue(oe, T), (Ie = $.props && $.props.onVnodeUpdated) && Ue(
          () => bt(Ie, he, $, xe),
          T
        );
      } else {
        let $;
        const { el: Y, props: oe } = y, { bm: he, m: xe, parent: _e, root: Ie, type: je } = g, ct = Kn(y);
        An(g, !1), he && lo(he), !ct && ($ = oe && oe.onVnodeBeforeMount) && bt($, _e, y), An(g, !0);
        {
          Ie.ce && Ie.ce._hasShadowRoot() && Ie.ce._injectChildStyle(
            je,
            g.parent ? g.parent.type : void 0
          );
          const gt = g.subTree = pl(g);
          m(
            null,
            gt,
            A,
            M,
            g,
            T,
            k
          ), y.el = gt.el;
        }
        if (xe && Ue(xe, T), !ct && ($ = oe && oe.onVnodeMounted)) {
          const gt = y;
          Ue(
            () => bt($, _e, gt),
            T
          );
        }
        (y.shapeFlag & 256 || _e && Kn(_e.vnode) && _e.vnode.shapeFlag & 256) && g.a && Ue(g.a, T), g.isMounted = !0, y = A = M = null;
      }
    };
    g.scope.on();
    const L = g.effect = new Pa(N);
    g.scope.off();
    const P = g.update = L.run.bind(L), G = g.job = L.runIfDirty.bind(L);
    G.i = g, G.id = g.uid, L.scheduler = () => hi(G), An(g, !0), P();
  }, le = (g, y, A) => {
    y.component = g;
    const M = g.vnode.props;
    g.vnode = y, g.next = null, Vd(g, y.props, M, A), Wd(g, y.children, A), Ot(), Za(g), Tt();
  }, re = (g, y, A, M, T, k, B, N, L = !1) => {
    const P = g && g.children, G = g ? g.shapeFlag : 0, $ = y.children, { patchFlag: Y, shapeFlag: oe } = y;
    if (Y > 0) {
      if (Y & 128) {
        F(
          P,
          $,
          A,
          M,
          T,
          k,
          B,
          N,
          L
        );
        return;
      } else if (Y & 256) {
        Ee(
          P,
          $,
          A,
          M,
          T,
          k,
          B,
          N,
          L
        );
        return;
      }
    }
    oe & 8 ? (G & 16 && be(P, T, k), $ !== P && c(A, $)) : G & 16 ? oe & 16 ? F(
      P,
      $,
      A,
      M,
      T,
      k,
      B,
      N,
      L
    ) : be(P, T, k, !0) : (G & 8 && c(A, ""), oe & 16 && C(
      $,
      A,
      M,
      T,
      k,
      B,
      N,
      L
    ));
  }, Ee = (g, y, A, M, T, k, B, N, L) => {
    g = g || Rn, y = y || Rn;
    const P = g.length, G = y.length, $ = Math.min(P, G);
    let Y;
    for (Y = 0; Y < $; Y++) {
      const oe = y[Y] = L ? Bt(y[Y]) : St(y[Y]);
      m(
        g[Y],
        oe,
        A,
        null,
        T,
        k,
        B,
        N,
        L
      );
    }
    P > G ? be(
      g,
      T,
      k,
      !0,
      !1,
      $
    ) : C(
      y,
      A,
      M,
      T,
      k,
      B,
      N,
      L,
      $
    );
  }, F = (g, y, A, M, T, k, B, N, L) => {
    let P = 0;
    const G = y.length;
    let $ = g.length - 1, Y = G - 1;
    for (; P <= $ && P <= Y; ) {
      const oe = g[P], he = y[P] = L ? Bt(y[P]) : St(y[P]);
      if (Wn(oe, he))
        m(
          oe,
          he,
          A,
          null,
          T,
          k,
          B,
          N,
          L
        );
      else
        break;
      P++;
    }
    for (; P <= $ && P <= Y; ) {
      const oe = g[$], he = y[Y] = L ? Bt(y[Y]) : St(y[Y]);
      if (Wn(oe, he))
        m(
          oe,
          he,
          A,
          null,
          T,
          k,
          B,
          N,
          L
        );
      else
        break;
      $--, Y--;
    }
    if (P > $) {
      if (P <= Y) {
        const oe = Y + 1, he = oe < G ? y[oe].el : M;
        for (; P <= Y; )
          m(
            null,
            y[P] = L ? Bt(y[P]) : St(y[P]),
            A,
            he,
            T,
            k,
            B,
            N,
            L
          ), P++;
      }
    } else if (P > Y)
      for (; P <= $; )
        R(g[P], T, k, !0), P++;
    else {
      const oe = P, he = P, xe = /* @__PURE__ */ new Map();
      for (P = he; P <= Y; P++) {
        const Qe = y[P] = L ? Bt(y[P]) : St(y[P]);
        Qe.key != null && xe.set(Qe.key, P);
      }
      let _e, Ie = 0;
      const je = Y - he + 1;
      let ct = !1, gt = 0;
      const Dt = new Array(je);
      for (P = 0; P < je; P++) Dt[P] = 0;
      for (P = oe; P <= $; P++) {
        const Qe = g[P];
        if (Ie >= je) {
          R(Qe, T, k, !0);
          continue;
        }
        let vt;
        if (Qe.key != null)
          vt = xe.get(Qe.key);
        else
          for (_e = he; _e <= Y; _e++)
            if (Dt[_e - he] === 0 && Wn(Qe, y[_e])) {
              vt = _e;
              break;
            }
        vt === void 0 ? R(Qe, T, k, !0) : (Dt[vt - he] = P + 1, vt >= gt ? gt = vt : ct = !0, m(
          Qe,
          y[vt],
          A,
          null,
          T,
          k,
          B,
          N,
          L
        ), Ie++);
      }
      const Ui = ct ? Xd(Dt) : Rn;
      for (_e = Ui.length - 1, P = je - 1; P >= 0; P--) {
        const Qe = he + P, vt = y[Qe], Wi = y[Qe + 1], Ki = Qe + 1 < G ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Wi.el || Cr(Wi)
        ) : M;
        Dt[P] === 0 ? m(
          null,
          vt,
          A,
          Ki,
          T,
          k,
          B,
          N,
          L
        ) : ct && (_e < 0 || P !== Ui[_e] ? Te(vt, A, Ki, 2) : _e--);
      }
    }
  }, Te = (g, y, A, M, T = null) => {
    const { el: k, type: B, transition: N, children: L, shapeFlag: P } = g;
    if (P & 6) {
      Te(g.component.subTree, y, A, M);
      return;
    }
    if (P & 128) {
      g.suspense.move(y, A, M);
      return;
    }
    if (P & 64) {
      B.move(g, y, A, we);
      return;
    }
    if (B === Le) {
      r(k, y, A);
      for (let $ = 0; $ < L.length; $++)
        Te(L[$], y, A, M);
      r(g.anchor, y, A);
      return;
    }
    if (B === hs) {
      w(g, y, A);
      return;
    }
    if (M !== 2 && P & 1 && N)
      if (M === 0)
        N.persisted && !k[dt] ? r(k, y, A) : (N.beforeEnter(k), r(k, y, A), Ue(() => N.enter(k), T));
      else {
        const { leave: $, delayLeave: Y, afterLeave: oe } = N, he = () => {
          g.ctx.isUnmounted ? o(k) : r(k, y, A);
        }, xe = () => {
          const _e = k._isLeaving || !!k[dt];
          k._isLeaving && k[dt](
            !0
            /* cancelled */
          ), N.persisted && !_e ? he() : $(k, () => {
            he(), oe && oe();
          });
        };
        Y ? Y(k, he, xe) : xe();
      }
    else
      r(k, y, A);
  }, R = (g, y, A, M = !1, T = !1) => {
    const {
      type: k,
      props: B,
      ref: N,
      children: L,
      dynamicChildren: P,
      shapeFlag: G,
      patchFlag: $,
      dirs: Y,
      cacheIndex: oe,
      memo: he
    } = g;
    if (($ === -2 || P && P.hasOnce) && (T = !1), N != null && (Ot(), _r(N, null, A, g, !0), Tt()), oe != null && (!g.ctx || g.ctx === y) && (y.renderCache[oe] = void 0), G & 256 && y.ctx.deactivate(g))
      return;
    const xe = G & 1 && Y, _e = !Kn(g);
    let Ie;
    if (_e && (Ie = B && B.onVnodeBeforeUnmount) && bt(Ie, y, g), G & 6)
      fe(g.component, A, M);
    else {
      if (G & 128) {
        g.suspense.unmount(A, M);
        return;
      }
      xe && Sn(g, null, y, "beforeUnmount"), G & 64 ? g.type.remove(
        g,
        y,
        A,
        we,
        M
      ) : P && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !P.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (k !== Le || $ > 0 && $ & 64) ? be(
        P,
        y,
        A,
        !1,
        !0
      ) : (k === Le && $ & 384 || !T && G & 16) && be(L, y, A), M && K(g);
    }
    const je = he != null && oe == null;
    (_e && (Ie = B && B.onVnodeUnmounted) || xe || je) && Ue(() => {
      Ie && bt(Ie, y, g), xe && Sn(g, null, y, "unmounted"), je && (g.el = null);
    }, A);
  }, K = (g) => {
    const { type: y, el: A, anchor: M, transition: T } = g, k = y === Le;
    if (k && !T) {
      ee(A, M);
      return;
    }
    if (y === hs) {
      x(g), T && !T.persisted && T.afterLeave && T.afterLeave();
      return;
    }
    const B = k ? mo(g) : g, N = () => {
      k ? f(A) && ee(A, M) : o(A), T && !T.persisted && T.afterLeave && T.afterLeave();
    };
    if (B && B.shapeFlag & 1 && T && !T.persisted) {
      const { leave: L, delayLeave: P } = T, G = B.el, $ = () => L(G, N);
      P ? P(G, N, $) : $();
    } else
      N();
  }, ee = (g, y) => {
    let A;
    for (; g !== y; )
      A = d(g), o(g), g = A;
    o(y);
  }, fe = (g, y, A) => {
    const { bum: M, scope: T, job: k, subTree: B, um: N, m: L, a: P } = g;
    gl(L), gl(P), M && lo(M), T.stop(), k ? (k.flags |= 8, R(B, g, y, A)) : B && (B.transition = g.vnode.transition, R(B, g, y, A)), N && Ue(N, y);
    const G = () => {
      g.isUnmounted = !0;
    };
    G.flags = 16, Ue(G, y);
  }, be = (g, y, A, M = !1, T = !1, k = 0) => {
    for (let B = k; B < g.length; B++)
      R(g[B], y, A, M, T);
  }, ut = (g) => {
    if (g.shapeFlag & 6)
      return ut(g.component.subTree);
    if (g.shapeFlag & 128)
      return g.suspense.next();
    const y = d(g.anchor || g.el), A = y && y[ou];
    return A ? d(A) : y;
  }, mt = (g, y, A) => {
    const M = g && y._vnode ? void 0 : g && g.component ? g.component.uid : np();
    nd(() => {
      g == null ? y._vnode && R(y._vnode, null, null, !0) : m(
        y._vnode || null,
        g,
        y,
        null,
        null,
        null,
        A
      ), y._vnode = g;
    }, M);
  }, we = {
    p: m,
    um: R,
    m: Te,
    r: K,
    mt: ie,
    mc: C,
    pc: re,
    pbc: W,
    n: ut,
    o: e
  };
  return {
    render: mt,
    hydrate: void 0,
    createApp: Dd(mt)
  };
}
function ps({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function An({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Yd(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function xi(e, t, n = !1) {
  const r = e.children, o = t.children;
  if (H(r) && H(o))
    for (let s = 0; s < r.length; s++) {
      const i = r[s];
      let l = o[s];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = o[s] = Bt(o[s]), l.el = i.el), !n && l.patchFlag !== -2 && xi(i, l)), l.type === Ko && (l.patchFlag === -1 && (l = o[s] = Bt(l)), l.el = i.el), l.type === Je && !l.el && (l.el = i.el);
    }
}
function Xd(e) {
  const t = e.slice(), n = [0];
  let r, o, s, i, l;
  const a = e.length;
  for (r = 0; r < a; r++) {
    const u = e[r];
    if (u !== 0) {
      if (o = n[n.length - 1], e[o] < u) {
        t[r] = o, n.push(r);
        continue;
      }
      for (s = 0, i = n.length - 1; s < i; )
        l = s + i >> 1, e[n[l]] < u ? s = l + 1 : i = l;
      u < e[n[s]] && (s > 0 && (t[r] = n[s - 1]), n[s] = r);
    }
  }
  for (s = n.length, i = n[s - 1]; s-- > 0; )
    n[s] = i, i = t[i];
  return n;
}
function Tu(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Tu(t);
}
function gl(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Cr(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Cr(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Cr(n.activeBranch) : null;
}
const Pu = (e) => e.__isSuspense, Jd = /* @__PURE__ */ Symbol("_deferredEnter");
function Zd(e, t) {
  t && t.pendingBranch ? H(e) ? t.effects.push(...e) : t.effects.push(e) : td(e);
}
const Le = /* @__PURE__ */ Symbol.for("v-fgt"), Ko = /* @__PURE__ */ Symbol.for("v-txt"), Je = /* @__PURE__ */ Symbol.for("v-cmt"), hs = /* @__PURE__ */ Symbol.for("v-stc"), Ht = [];
let Ye = null;
function Q(e = !1) {
  Ht.push(Ye = e ? null : []);
}
function Ci() {
  Ht.pop(), Ye = Ht[Ht.length - 1] || null;
}
let Xn = 1;
function yo(e, t = !1) {
  Xn += e, e < 0 && Ye && t && (Ye.hasOnce = !0);
}
function ku(e) {
  return e.dynamicChildren = Xn > 0 ? Ye || Rn : null, Ci(), Xn > 0 && Ye && Ye.push(e), e;
}
function Vs(e, t, n, r, o, s) {
  return ku(
    Ru(
      e,
      t,
      n,
      r,
      o,
      s,
      !0
    )
  );
}
function se(e, t, n, r, o) {
  return ku(
    Se(
      e,
      t,
      n,
      r,
      o,
      !0
    )
  );
}
function Jn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Wn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Mu = ({ key: e }) => e ?? null, ao = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Ae(e) || /* @__PURE__ */ ke(e) || Z(e) ? { i: ze, r: e, k: t, f: !!n } : e : null);
function Ru(e, t = null, n = null, r = 0, o = null, s = e === Le ? 0 : 1, i = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Mu(t),
    ref: t && ao(t),
    scopeId: tu,
    slotScopeIds: null,
    children: n,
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
    shapeFlag: s,
    patchFlag: r,
    dynamicProps: o,
    dynamicChildren: null,
    appContext: null,
    ctx: ze
  };
  return l ? (bo(a, n), s & 128 && e.normalize(a)) : n && (a.shapeFlag |= Ae(n) ? 8 : 16), Xn > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ye && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && Ye.push(a), a;
}
const Se = Qd;
function Qd(e, t = null, n = null, r = 0, o = null, s = !1) {
  if ((!e || e === uu) && (e = Je), Jn(e)) {
    const l = vn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && bo(l, n), Xn > 0 && !s && Ye && (l.shapeFlag & 6 ? Ye[Ye.indexOf(e)] = l : Ye.push(l)), l.patchFlag = -2, l;
  }
  if (ap(e) && (e = e.__vccOpts), t) {
    t = Br(t);
    let { class: l, style: a } = t;
    l && !Ae(l) && (t.class = en(l)), ye(a) && (/* @__PURE__ */ Vo(a) && !H(a) && (a = Oe({}, a)), t.style = rr(a));
  }
  const i = Ae(e) ? 1 : Pu(e) ? 128 : zo(e) ? 64 : ye(e) ? 4 : Z(e) ? 2 : 0;
  return Ru(
    e,
    t,
    n,
    r,
    o,
    i,
    s,
    !0
  );
}
function Br(e) {
  return e ? /* @__PURE__ */ Vo(e) ? Oe({}, e) : xu(e) ? Oe({}, e[qu] || e) : e : null;
}
function vn(e, t, n = !1, r = !1) {
  const { props: o, ref: s, patchFlag: i, children: l, transition: a } = e, u = t ? Me(o || {}, t) : o, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: u,
    key: u && Mu(u),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && s ? H(s) ? s.concat(ao(t)) : [s, ao(t)] : ao(t)
    ) : s,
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
    patchFlag: t && e.type !== Le ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && vn(e.ssContent),
    ssFallback: e.ssFallback && vn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return a && r && Dn(
    c,
    a.clone(c)
  ), c;
}
function ep(e = " ", t = 0) {
  return Se(Ko, null, e, t);
}
function Si(e = "", t = !1) {
  return t ? (Q(), se(Je, null, e)) : Se(Je, null, e);
}
function St(e) {
  return e == null || typeof e == "boolean" ? Se(Je) : H(e) ? Se(
    Le,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Jn(e) ? Bt(e) : Se(Ko, null, String(e));
}
function Bt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : vn(e);
}
function bo(e, t) {
  let n = 0;
  const { shapeFlag: r } = e;
  if (t == null)
    t = null;
  else if (H(t))
    n = 16;
  else if (typeof t == "object")
    if (r & 65) {
      const o = t.default;
      o && (o._c && (o._d = !1), bo(e, o()), o._c && (o._d = !0));
      return;
    } else {
      n = 32;
      const o = t._;
      !o && !xu(t) ? t._ctx = ze : o === 3 && ze && (ze.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Z(t)) {
    if (r & 65) {
      bo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: ze }, n = 32;
  } else
    t = String(t), r & 64 ? (n = 16, t = [ep(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Me(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    for (const o in r)
      if (o === "class")
        t.class !== r.class && (t.class = en([t.class, r.class]));
      else if (o === "style")
        t.style = rr([t.style, r.style]);
      else if (Mo(o)) {
        const s = t[o], i = r[o];
        i && s !== i && !(H(s) && s.includes(i)) ? t[o] = s ? [].concat(s, i) : i : i == null && s == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ro(o) && (t[o] = i);
      } else o !== "" && (t[o] = r[o]);
  }
  return t;
}
function bt(e, t, n, r = null) {
  it(e, t, 7, [
    n,
    r
  ]);
}
const tp = /* @__PURE__ */ mu();
let Iu = 0;
function np() {
  return Iu;
}
function rp(e, t, n) {
  const r = e.type, o = (t ? t.appContext : e.appContext) || tp, s = {
    uid: Iu++,
    vnode: e,
    type: r,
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
    scope: new Oa(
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
    propsOptions: Su(r, o),
    emitsOptions: vu(r, o),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ge,
    // inheritAttrs
    inheritAttrs: r.inheritAttrs,
    // state
    ctx: ge,
    data: ge,
    props: ge,
    attrs: ge,
    slots: ge,
    refs: ge,
    setupState: ge,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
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
  return s.ctx = { _: s }, s.root = t ? t.root : s, s.emit = Fd.bind(null, s), e.ce && e.ce(s), s;
}
let Ve = null;
const He = () => Ve || ze;
let wo, Pr;
{
  const e = qo(), t = (n, r) => {
    let o;
    return (o = e[n]) || (o = e[n] = []), o.push(r), (s) => {
      o.length > 1 ? o.forEach((i) => i(s)) : o[0](s);
    };
  };
  wo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ve = n
  ), Pr = t(
    "__VUE_SSR_SETTERS__",
    (n) => Zn = n
  );
}
const $r = (e) => {
  const t = Ve;
  return wo(e), e.scope.on(), () => {
    e.scope.off(), wo(t);
  };
}, vl = () => {
  Ve && Ve.scope.off(), wo(null);
};
function Du(e) {
  return e.vnode.shapeFlag & 4;
}
let Zn = !1;
function op(e, t = !1, n = !1) {
  t && Pr(t);
  const { props: r, children: o } = e.vnode, s = Du(e);
  jd(e, r, s, t), Ud(e, o, n || t);
  const i = s ? sp(e, t) : void 0;
  return t && Pr(!1), i;
}
function sp(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ad);
  const { setup: r } = n;
  if (r) {
    Ot();
    const o = e.setupContext = r.length > 1 ? Lu(e) : null, s = $r(e), i = qr(
      r,
      e,
      0,
      [
        e.props,
        o
      ]
    ), l = wa(i);
    if (Tt(), s(), (l || e.sp) && !Kn(e) && gi(e), l) {
      if (i.then(vl, vl), t)
        return i.then((a) => {
          Pr(!0);
          try {
            yl(e, a, t);
          } finally {
            Pr(!1);
          }
        }).catch((a) => {
          Lr(a, e, 0, void 0, !0), e.ssrRender = (u, c) => c("<!---->");
        });
      e.asyncDep = i;
    } else
      yl(e, i);
  } else
    Fu(e);
}
function yl(e, t, n) {
  Z(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ye(t) && (e.setupState = Ka(t)), Fu(e);
}
function Fu(e, t, n) {
  const r = e.type;
  e.render || (e.render = r.render || Et);
  {
    const o = $r(e);
    Ot();
    try {
      Td(e);
    } finally {
      Tt(), o();
    }
  }
}
const qu = /* @__PURE__ */ Symbol(), ip = {
  get(e, t) {
    return We(e, "get", ""), t === qu ? e : e[t];
  }
};
function Lu(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, ip),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Go(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ka(Ds(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in xr)
        return xr[n](e);
    },
    has(t, n) {
      return n in t || n in xr;
    }
  })) : e.proxy;
}
function lp(e, t = !0) {
  return Z(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function ap(e) {
  return Z(e) && "__vccOpts" in e;
}
const j = (e, t) => /* @__PURE__ */ Xf(e, t, Zn);
function Xt(e, t, n) {
  try {
    yo(-1);
    const r = arguments.length;
    return r === 2 ? ye(t) && !H(t) ? Jn(t) ? Se(e, null, [t]) : Se(e, t) : Se(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Jn(n) && (n = [n]), Se(e, t, n));
  } finally {
    yo(1);
  }
}
function up(e, t, n, r) {
  const o = n[r];
  if (o && cp(o, e))
    return o;
  const s = t();
  return s.memo = e.slice(), s.cacheIndex = r, n[r] = s;
}
function cp(e, t) {
  const n = e.memo;
  if (n.length != t.length)
    return !1;
  for (let r = 0; r < n.length; r++)
    if (Ne(n[r], t[r]))
      return !1;
  return Xn > 0 && Ye && Ye.push(e), !0;
}
const fp = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let zs;
const bl = typeof window < "u" && window.trustedTypes;
if (bl)
  try {
    zs = /* @__PURE__ */ bl.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Nu = zs ? (e) => zs.createHTML(e) : (e) => e, dp = "http://www.w3.org/2000/svg", pp = "http://www.w3.org/1998/Math/MathML", Nt = typeof document < "u" ? document : null, wl = Nt && /* @__PURE__ */ Nt.createElement("template"), hp = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, r) => {
    const o = t === "svg" ? Nt.createElementNS(dp, e) : t === "mathml" ? Nt.createElementNS(pp, e) : n ? Nt.createElement(e, { is: n }) : Nt.createElement(e);
    return e === "select" && r && r.multiple != null && o.setAttribute("multiple", r.multiple), o;
  },
  createText: (e) => Nt.createTextNode(e),
  createComment: (e) => Nt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Nt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, r, o, s) {
    const i = n ? n.previousSibling : t.lastChild;
    if (o && (o === s || o.nextSibling))
      for (; t.insertBefore(o.cloneNode(!0), n), !(o === s || !(o = o.nextSibling)); )
        ;
    else {
      wl.innerHTML = Nu(
        r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e
      );
      const l = wl.content;
      if (r === "svg" || r === "mathml") {
        const a = l.firstChild;
        for (; a.firstChild; )
          l.appendChild(a.firstChild);
        l.removeChild(a);
      }
      t.insertBefore(l, n);
    }
    return [
      // first
      i ? i.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, on = "transition", cr = "animation", Qn = /* @__PURE__ */ Symbol("_vtc"), Bu = {
  name: String,
  type: String,
  css: {
    type: Boolean,
    default: !0
  },
  duration: [String, Number, Object],
  enterFromClass: String,
  enterActiveClass: String,
  enterToClass: String,
  appearFromClass: String,
  appearActiveClass: String,
  appearToClass: String,
  leaveFromClass: String,
  leaveActiveClass: String,
  leaveToClass: String
}, mp = /* @__PURE__ */ Oe(
  {},
  dd,
  Bu
), En = (e, t = []) => {
  H(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, _l = (e) => e ? H(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function gp(e) {
  const t = {};
  for (const I in e)
    I in Bu || (t[I] = e[I]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: r,
    duration: o,
    enterFromClass: s = `${n}-enter-from`,
    enterActiveClass: i = `${n}-enter-active`,
    enterToClass: l = `${n}-enter-to`,
    appearFromClass: a = s,
    appearActiveClass: u = i,
    appearToClass: c = l,
    leaveFromClass: f = `${n}-leave-from`,
    leaveActiveClass: d = `${n}-leave-active`,
    leaveToClass: p = `${n}-leave-to`
  } = e, h = vp(o), m = h && h[0], v = h && h[1], {
    onBeforeEnter: _,
    onEnter: b,
    onEnterCancelled: w,
    onLeave: x,
    onLeaveCancelled: O,
    onBeforeAppear: D = _,
    onAppear: E = b,
    onAppearCancelled: C = w
  } = t, q = (I, ne, ie, ve) => {
    I._enterResolve = void 0, I._enterCancelled = ve, an(I, ne ? c : l), an(I, ne ? u : i), ie && ie();
  }, W = (I, ne) => {
    I._leaveResolve = void 0, I._isLeaving = !1, an(I, f), an(I, p), an(I, d), ne && ne();
  }, X = (I) => (ne, ie) => {
    const ve = I ? E : b, J = () => {
      ne._enterResolve === J && q(ne, I, ie);
    };
    ne._enterResolve = J, En(ve, [ne, J]), xl(() => {
      an(ne, I ? a : s), ne._enterResolve === J && (_t(ne, I ? c : l), _l(ve) || Cl(ne, r, m, J));
    });
  };
  return Oe(t, {
    onBeforeEnter(I) {
      En(_, [I]), _t(I, s), _t(I, i);
    },
    onBeforeAppear(I) {
      En(D, [I]), _t(I, a), _t(I, u);
    },
    onEnter: X(!1),
    onAppear: X(!0),
    onLeave(I, ne) {
      I._isLeaving = !0;
      const ie = () => {
        I._leaveResolve === ie && W(I, ne);
      };
      I._leaveResolve = ie, _t(I, f), I._enterCancelled ? (_t(I, d), Hs(I)) : (Hs(I), _t(I, d)), xl(() => {
        I._leaveResolve === ie && (an(I, f), _t(I, p), _l(x) || Cl(I, r, v, ie));
      }), En(x, [I, ie]);
    },
    onEnterCancelled(I) {
      q(I, !1, void 0, !0), En(w, [I]);
    },
    onAppearCancelled(I) {
      q(I, !0, void 0, !0), En(C, [I]);
    },
    onLeaveCancelled(I) {
      W(I), En(O, [I]);
    }
  });
}
function vp(e) {
  if (e == null)
    return null;
  if (ye(e))
    return [ms(e.enter), ms(e.leave)];
  {
    const t = ms(e);
    return [t, t];
  }
}
function ms(e) {
  return hf(e);
}
function _t(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[Qn] || (e[Qn] = /* @__PURE__ */ new Set())).add(t);
}
function an(e, t) {
  t.split(/\s+/).forEach((r) => r && e.classList.remove(r));
  const n = e[Qn];
  n && (n.delete(t), n.size || (e[Qn] = void 0));
}
function xl(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let yp = 0;
function Cl(e, t, n, r) {
  const o = e._endId = ++yp, s = () => {
    o === e._endId && r();
  };
  if (n != null)
    return setTimeout(s, n);
  const { type: i, timeout: l, propCount: a } = $u(e, t);
  if (!i)
    return r();
  const u = i + "end";
  let c = 0;
  const f = () => {
    e.removeEventListener(u, d), s();
  }, d = (p) => {
    p.target === e && ++c >= a && f();
  };
  setTimeout(() => {
    c < a && f();
  }, l + 1), e.addEventListener(u, d);
}
function $u(e, t) {
  const n = window.getComputedStyle(e), r = (h) => (n[h] || "").split(", "), o = r(`${on}Delay`), s = r(`${on}Duration`), i = Sl(o, s), l = r(`${cr}Delay`), a = r(`${cr}Duration`), u = Sl(l, a);
  let c = null, f = 0, d = 0;
  t === on ? i > 0 && (c = on, f = i, d = s.length) : t === cr ? u > 0 && (c = cr, f = u, d = a.length) : (f = Math.max(i, u), c = f > 0 ? i > u ? on : cr : null, d = c ? c === on ? s.length : a.length : 0);
  const p = c === on && /\b(?:transform|all)(?:,|$)/.test(
    r(`${on}Property`).toString()
  );
  return {
    type: c,
    timeout: f,
    propCount: d,
    hasTransform: p
  };
}
function Sl(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, r) => Al(n) + Al(e[r])));
}
function Al(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function Hs(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function bp(e, t, n) {
  const r = e[Qn];
  r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const _o = /* @__PURE__ */ Symbol("_vod"), Ai = /* @__PURE__ */ Symbol("_vsh"), kn = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[_o] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : fr(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: r }) {
    !t != !n && (r ? t ? (r.beforeEnter(e), fr(e, !0), r.enter(e)) : r.leave(e, () => {
      fr(e, !1);
    }) : fr(e, t));
  },
  beforeUnmount(e, { value: t }) {
    fr(e, t);
  }
};
function fr(e, t) {
  e.style.display = t ? e[_o] : "none", e[Ai] = !t;
}
const wp = /* @__PURE__ */ Symbol(""), _p = /(?:^|;)\s*display\s*:/;
function xp(e, t, n) {
  const r = e.style, o = Ae(n);
  let s = !1;
  if (n && !o) {
    if (t)
      if (Ae(t))
        for (const i of t.split(";")) {
          const l = i.slice(0, i.indexOf(":")).trim();
          n[l] == null && mr(r, l, "");
        }
      else
        for (const i in t)
          n[i] == null && mr(r, i, "");
    for (const i in n) {
      i === "display" && (s = !0);
      const l = n[i];
      l != null ? Sp(
        e,
        i,
        !Ae(t) && t ? t[i] : void 0,
        l
      ) || mr(r, i, l) : mr(r, i, "");
    }
  } else if (o) {
    if (t !== n) {
      const i = r[wp];
      i && (n += ";" + i), r.cssText = n, s = _p.test(n);
    }
  } else t && e.removeAttribute("style");
  _o in e && ((!o || t !== n) && (e[_o] = s ? r.display : ""), e[Ai] && (r.display = "none"));
}
const Yr = /\s*!important$/;
function mr(e, t, n) {
  if (H(n))
    n.forEach((r) => mr(e, t, r));
  else if (n == null && (n = ""), t.startsWith("--"))
    Yr.test(n) ? e.setProperty(t, n.replace(Yr, ""), "important") : e.setProperty(t, n);
  else {
    const r = Cp(e, t);
    Yr.test(n) ? e.setProperty(
      Qt(r),
      n.replace(Yr, ""),
      "important"
    ) : e[r] = n;
  }
}
const El = ["Webkit", "Moz", "ms"], gs = {};
function Cp(e, t) {
  const n = gs[t];
  if (n)
    return n;
  let r = Be(t);
  if (r !== "filter" && r in e)
    return gs[t] = r;
  r = Fo(r);
  for (let o = 0; o < El.length; o++) {
    const s = El[o] + r;
    if (s in e)
      return gs[t] = s;
  }
  return t;
}
function Sp(e, t, n, r) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Ae(r) && n === r;
}
const Ol = "http://www.w3.org/1999/xlink";
function Tl(e, t, n, r, o, s = wf(t)) {
  r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Ol, t.slice(6, t.length)) : e.setAttributeNS(Ol, t, n) : n == null || s && !Sa(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    s ? "" : nt(n) ? String(n) : n
  );
}
function Pl(e, t, n, r, o) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Nu(n) : n);
    return;
  }
  const s = e.tagName;
  if (t === "value" && s !== "PROGRESS" && // custom elements may use _value internally
  !s.includes("-")) {
    const l = s === "OPTION" ? e.getAttribute("value") || "" : e.value, a = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (l !== a || !("_value" in e)) && (e.value = a), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const l = typeof e[t];
    l === "boolean" ? n = Sa(n) : n == null && l === "string" ? (n = "", i = !0) : l === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(o || t);
}
function Vt(e, t, n, r) {
  e.addEventListener(t, n, r);
}
function Ap(e, t, n, r) {
  e.removeEventListener(t, n, r);
}
const kl = /* @__PURE__ */ Symbol("_vei");
function Ep(e, t, n, r, o = null) {
  const s = e[kl] || (e[kl] = {}), i = s[t];
  if (r && i)
    i.value = r;
  else {
    const [l, a] = Pp(t);
    if (r) {
      const u = s[t] = Rp(
        r,
        o
      );
      Vt(e, l, u, a);
    } else i && (Ap(e, l, i, a), s[t] = void 0);
  }
}
const Op = /(Once|Passive|Capture)$/, Tp = /^on:?(?:Once|Passive|Capture)$/;
function Pp(e) {
  let t, n;
  for (; (n = e.match(Op)) && !Tp.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Qt(e.slice(2)), t];
}
let vs = 0;
const kp = /* @__PURE__ */ Promise.resolve(), Mp = () => vs || (kp.then(() => vs = 0), vs = Date.now());
function Rp(e, t) {
  const n = (r) => {
    if (!r._vts)
      r._vts = Date.now();
    else if (r._vts <= n.attached)
      return;
    const o = n.value;
    if (H(o)) {
      const s = r.stopImmediatePropagation;
      r.stopImmediatePropagation = () => {
        s.call(r), r._stopped = !0;
      };
      const i = o.slice(), l = [r];
      for (let a = 0; a < i.length && !r._stopped; a++) {
        const u = i[a];
        u && it(
          u,
          t,
          5,
          l
        );
      }
    } else
      it(
        o,
        t,
        5,
        [r]
      );
  };
  return n.value = e, n.attached = Mp(), n;
}
const Ml = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Ip = (e, t, n, r, o, s) => {
  const i = o === "svg";
  t === "class" ? bp(e, r, i) : t === "style" ? xp(e, n, r) : Mo(t) ? Ro(t) || Ep(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Dp(e, t, r, i)) ? (Pl(e, t, r), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Tl(e, t, r, i, s, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Fp(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Ae(r))) ? Pl(e, Be(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Tl(e, t, r, i));
};
function Dp(e, t, n, r) {
  if (r)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Ml(t) && Z(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const o = e.tagName;
    if (o === "IMG" || o === "VIDEO" || o === "CANVAS" || o === "SOURCE")
      return !1;
  }
  return Ml(t) && Ae(n) ? !1 : t in e;
}
function Fp(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const r = Be(t);
  return Array.isArray(n) ? n.some((o) => Be(o) === r) : Object.keys(n).some((o) => Be(o) === r);
}
const ju = /* @__PURE__ */ new WeakMap(), Vu = /* @__PURE__ */ new WeakMap(), xo = /* @__PURE__ */ Symbol("_moveCb"), Rl = /* @__PURE__ */ Symbol("_enterCb"), Us = /* @__PURE__ */ new WeakMap(), qp = (e) => (delete e.props.mode, e), Lp = /* @__PURE__ */ qp({
  name: "TransitionGroup",
  props: /* @__PURE__ */ Oe({}, mp, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = He(), r = fd();
    let o, s, i, l;
    const a = () => (l === void 0 && (l = o.length > 0 && Hp(
      o[0].el,
      n.vnode.el,
      Il(e)
    )), l);
    return Ln(() => {
      if (Us.delete(n), !a()) {
        o = [], i = void 0;
        return;
      }
      const u = Il(e);
      o.forEach(Np);
      const c = i && zp(i, n.vnode.el);
      i = void 0, o.forEach((d) => Bp(d, c));
      const f = o.filter($p);
      Hs(n.vnode.el), f.forEach((d) => {
        const p = d.el, h = p.style;
        _t(p, u), h.transform = h.webkitTransform = h.transitionDuration = "";
        const m = p[xo] = (v) => {
          v && v.target !== p || (!v || v.propertyName.endsWith("transform")) && (p.removeEventListener("transitionend", m), p[xo] = null, an(p, u));
        };
        p.addEventListener("transitionend", m);
      }), o = [];
    }), () => {
      const u = /* @__PURE__ */ pe(e), c = gp(u);
      let f = u.tag || Le;
      if (o = [], l = void 0, s)
        for (let d = 0; d < s.length; d++) {
          const p = s[d];
          p.el && p.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !p.el[Ai] && (o.push(p), Dn(
            p,
            Ls(
              p,
              c,
              r,
              n
            )
          ), ju.set(p, Yo(p.el)));
        }
      s = t.default ? iu(t.default()) : [];
      for (let d = 0; d < s.length; d++) {
        const p = s[d];
        p.key != null && Dn(
          p,
          Ls(p, c, r, n)
        );
      }
      return o.length && (i = jp(n), Us.set(n, a)), Se(f, null, s);
    };
  }
}), vb = Lp;
function Np(e) {
  const t = e.el;
  t[xo] && t[xo](), t[Rl] && t[Rl]();
}
function Il(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function Bp(e, t) {
  Vu.set(e, Yo(e.el, t));
}
function $p(e) {
  const t = ju.get(e), n = Vu.get(e), r = t.left - n.left, o = t.top - n.top;
  if (r || o) {
    const s = e.el, i = s.style, l = s.getBoundingClientRect();
    let a = 1, u = 1;
    return s.offsetWidth && (a = l.width / s.offsetWidth), s.offsetHeight && (u = l.height / s.offsetHeight), (!Number.isFinite(a) || a === 0) && (a = 1), (!Number.isFinite(u) || u === 0) && (u = 1), Math.abs(a - 1) < 0.01 && (a = 1), Math.abs(u - 1) < 0.01 && (u = 1), i.transform = i.webkitTransform = `translate(${r / a}px,${o / u}px)`, i.transitionDuration = "0s", e;
  }
}
function Yo(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function jp(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const r = Us.get(n);
    if (r) {
      const o = Vp(n.vnode.el, e.vnode.el);
      o && (t || (t = [])).push(
        Oe(Yo(o), { item: o, willMove: r })
      );
    }
  }
  return t;
}
function Vp(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function zp(e, t) {
  const n = e.find((r) => r.willMove() && r.item.contains(t));
  return n && Yo(n.item, n);
}
function Hp(e, t, n) {
  const r = e.cloneNode(), o = e[Qn];
  o && o.forEach((l) => {
    l.split(/\s+/).forEach((a) => a && r.classList.remove(a));
  }), n.split(/\s+/).forEach((l) => l && r.classList.add(l)), r.style.display = "none";
  const s = t.nodeType === 1 ? t : t.parentNode;
  s.appendChild(r);
  const { hasTransform: i } = $u(r);
  return s.removeChild(r), i;
}
const yn = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return H(t) ? (n) => lo(t, n) : t;
};
function Up(e) {
  e.target.composing = !0;
}
function Dl(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const et = /* @__PURE__ */ Symbol("_assign"), Xr = /* @__PURE__ */ Symbol("_initialValue");
function ys(e, t, n) {
  return t && (e = e.trim()), n && (e = Ir(e)), e;
}
const Fl = {
  created(e, { modifiers: { lazy: t, trim: n, number: r } }, o) {
    e.parentNode && (e.type === "text" ? e[Xr] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Xr] = e.defaultValue.replace(/\r\n?/g, `
`))), e[et] = yn(o);
    const s = r || o.props && o.props.type === "number";
    Vt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[et](ys(e.value, n, s));
    }), (n || s) && Vt(e, "change", () => {
      e.value = ys(e.value, n, s);
    }), t || (Vt(e, "compositionstart", Up), Vt(e, "compositionend", Dl), Vt(e, "change", Dl));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
    const o = t ?? "", s = e[Xr];
    delete e[Xr], s !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== s ? e[et](ys(e.value, n, r)) : e.value = o;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: o, number: s } }, i) {
    if (e[et] = yn(i), e.composing) return;
    const l = (s || e.type === "number") && !/^0\d/.test(e.value) ? Ir(e.value) : e.value, a = t ?? "";
    if (l === a)
      return;
    const u = e.getRootNode();
    (u instanceof Document || u instanceof ShadowRoot) && u.activeElement === e && e.type !== "range" && (r && t === n || o && e.value.trim() === a) || (e.value = a);
  }
}, Wp = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[et] = yn(n), Vt(e, "change", () => {
      const r = e._modelValue, o = er(e), s = e.checked, i = e[et];
      if (H(r)) {
        const l = ci(r, o), a = l !== -1;
        if (s && !a)
          i(r.concat(o));
        else if (!s && a) {
          const u = [...r];
          u.splice(l, 1), i(u);
        }
      } else if (Gt(r)) {
        const l = new Set(r);
        s ? l.add(o) : l.delete(o), i(l);
      } else
        i(zu(e, s));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: ql,
  beforeUpdate(e, t, n) {
    e[et] = yn(n), ql(e, t, n);
  }
};
function ql(e, { value: t, oldValue: n }, r) {
  e._modelValue = t;
  let o;
  if (H(t))
    o = ci(t, r.props.value) > -1;
  else if (Gt(t))
    o = t.has(r.props.value);
  else {
    if (t === n) return;
    o = ht(t, zu(e, !0));
  }
  e.checked !== o && (e.checked = o);
}
const Kp = {
  created(e, { value: t }, n) {
    e.checked = ht(t, n.props.value), e[et] = yn(n), Vt(e, "change", () => {
      e[et](er(e));
    });
  },
  beforeUpdate(e, { value: t, oldValue: n }, r) {
    e[et] = yn(r), t !== n && (e.checked = ht(t, r.props.value));
  }
}, Gp = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, r) {
    e._modelValue = t, Vt(e, "change", () => {
      const o = Array.prototype.filter.call(e.options, (a) => a.selected).map(
        (a) => n ? Ir(er(a)) : er(a)
      ), s = e.multiple, i = s ? Gt(e._modelValue) ? new Set(o) : o : o[0], l = e._pendingValue = [
        s,
        s ? H(i) ? o.slice() : o : i
      ];
      try {
        e[et](i);
      } finally {
        $e(() => {
          e._pendingValue === l && (e._pendingValue = void 0);
        });
      }
    }), e[et] = yn(r);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    Ll(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[et] = yn(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const r = e._pendingValue;
    e._pendingValue = void 0, (!r || r[0] !== e.multiple || !Yp(t, r[1], r[0])) && Ll(e, t, n);
  }
};
function Yp(e, t, n) {
  if (!n || H(e)) return ht(e, t);
  if (Gt(e)) {
    if (e.size !== t.length) return !1;
    for (const r of t)
      if (!e.has(r)) return !1;
    return !0;
  }
  return !1;
}
function Ll(e, t, n = !1) {
  const r = e.multiple, o = H(t);
  if (!(r && !o && !Gt(t))) {
    for (let s = 0, i = e.options.length; s < i; s++) {
      const l = e.options[s], a = er(l);
      if (r)
        if (o) {
          const u = typeof a;
          u === "string" || u === "number" ? l.selected = t.some((c) => String(c) === String(a)) : l.selected = ci(t, a) > -1;
        } else
          l.selected = t.has(a) || n && typeof a == "string" && t.has(Ir(a));
      else if (ht(er(l), t)) {
        e.selectedIndex !== s && (e.selectedIndex = s);
        return;
      }
    }
    !r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function er(e) {
  return "_value" in e ? e._value : e.value;
}
function zu(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const yb = {
  created(e, t, n) {
    Jr(e, t, n, null, "created");
  },
  mounted(e, t, n) {
    Jr(e, t, n, null, "mounted");
  },
  beforeUpdate(e, t, n, r) {
    Jr(e, t, n, r, "beforeUpdate");
  },
  updated(e, t, n, r) {
    Jr(e, t, n, r, "updated");
  }
};
function Xp(e, t) {
  switch (e) {
    case "SELECT":
      return Gp;
    case "TEXTAREA":
      return Fl;
    default:
      switch (t) {
        case "checkbox":
          return Wp;
        case "radio":
          return Kp;
        default:
          return Fl;
      }
  }
}
function Jr(e, t, n, r, o) {
  const i = Xp(
    e.tagName,
    n.props && n.props.type
  )[o];
  i && i(e, t, n, r);
}
const Jp = ["ctrl", "shift", "alt", "meta"], Zp = {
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
  exact: (e, t) => Jp.some((n) => e[`${n}Key`] && !t.includes(n))
}, Hu = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), r = t.join(".");
  return n[r] || (n[r] = (o, ...s) => {
    for (let i = 0; i < t.length; i++) {
      const l = Zp[t[i]];
      if (l && l(o, t)) return;
    }
    return e(o, ...s);
  });
}, Qp = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, eh = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), r = t.join(".");
  return n[r] || (n[r] = (o) => {
    if (!("key" in o))
      return;
    const s = Qt(o.key);
    if (t.some(
      (i) => i === s || Qp[i] === s
    ))
      return e(o);
  });
}, th = /* @__PURE__ */ Oe({ patchProp: Ip }, hp);
let Nl;
function nh() {
  return Nl || (Nl = Kd(th));
}
const rh = (...e) => {
  const t = nh().createApp(...e), { mount: n } = t;
  return t.mount = (r) => {
    const o = sh(r);
    if (!o) return;
    const s = t._component;
    !Z(s) && !s.render && !s.template && (s.template = o.innerHTML), o.nodeType === 1 && (o.textContent = "");
    const i = n(o, !1, oh(o));
    return o instanceof Element && (o.removeAttribute("v-cloak"), o.setAttribute("data-v-app", "")), i;
  }, t;
};
function oh(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function sh(e) {
  return Ae(e) ? document.querySelector(e) : e;
}
function Bl(e) {
  return typeof e == "string" ? `'${e}'` : new lh().serialize(e);
}
const ih = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Zr = /* @__PURE__ */ function() {
  const e = /* @__PURE__ */ new Uint8Array(128);
  for (let t = 0; t < 69; t++) e[ih.charCodeAt(t)] = t + 1;
  for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
  return e;
}();
function bs(e, t) {
  if (e === t) return 0;
  const n = Math.min(e.length, t.length);
  let r = 0;
  for (let o = 0; o < n; o++) {
    const s = e.charCodeAt(o), i = t.charCodeAt(o);
    if (s === i) continue;
    const l = s < 128 && Zr[s] ? Zr[s] : s + 128, a = i < 128 && Zr[i] ? Zr[i] : i + 128;
    if (l !== a) return l < a ? -1 : 1;
    r === 0 && (r = s > i ? -1 : 1);
  }
  return e.length !== t.length ? e.length < t.length ? -1 : 1 : r;
}
const lh = /* @__PURE__ */ function() {
  var t;
  class e {
    constructor() {
      Yi(this, t, /* @__PURE__ */ new Map());
    }
    compare(r, o) {
      const s = typeof r, i = typeof o;
      return s === "string" && i === "string" ? bs(r, o) : s === "number" && i === "number" ? r - o : bs(this.serialize(r, !0), this.serialize(o, !0));
    }
    serialize(r, o) {
      if (r === null) return "null";
      switch (typeof r) {
        case "string":
          return o ? r : `'${r}'`;
        case "bigint":
          return `${r}n`;
        case "object":
          return this.$object(r);
        case "function":
          return this.$function(r);
      }
      return String(r);
    }
    serializeObject(r) {
      const o = Object.prototype.toString.call(r);
      if (o !== "[object Object]") return this.serializeBuiltInType(o.length < 10 ? `unknown:${o}` : o.slice(8, -1), r);
      const s = r.constructor, i = s === Object || s === void 0 ? "" : s.name;
      if (i !== "" && globalThis[i] === s) return this.serializeBuiltInType(i, r);
      if ("toJSON" in r && typeof r.toJSON == "function") {
        const u = r.toJSON();
        return i + (u !== null && typeof u == "object" ? this.$object(u) : `(${this.serialize(u)})`);
      }
      const l = Object.keys(r).sort(bs);
      let a = `${i}{`;
      for (let u = 0; u < l.length; u++) {
        const c = l[u];
        a += `${c}:${this.serialize(r[c])}`, u < l.length - 1 && (a += ",");
      }
      return a + "}";
    }
    serializeBuiltInType(r, o) {
      const s = this["$" + r];
      if (s) return s.call(this, o);
      if (typeof o.entries == "function") return this.serializeObjectEntries(r, o.entries());
      throw new Error(`Cannot serialize ${r}`);
    }
    serializeObjectEntries(r, o) {
      const s = Array.from(o).sort((l, a) => this.compare(l[0], a[0]));
      let i = `${r}{`;
      for (let l = 0; l < s.length; l++) {
        const [a, u] = s[l];
        i += `${this.serialize(a, !0)}:${this.serialize(u)}`, l < s.length - 1 && (i += ",");
      }
      return i + "}";
    }
    $object(r) {
      let o = lr(this, t).get(r);
      return o === void 0 && (lr(this, t).set(r, `#${lr(this, t).size}`), o = this.serializeObject(r), lr(this, t).set(r, o)), o;
    }
    $function(r) {
      const o = Function.prototype.toString.call(r);
      return o.slice(-15) === "[native code] }" ? `${r.name || ""}()[native]` : `${r.name}(${r.length})${o.replace(/\s*\n\s*/g, "")}`;
    }
    $Array(r) {
      let o = "[";
      for (let s = 0; s < r.length; s++)
        o += this.serialize(r[s]), s < r.length - 1 && (o += ",");
      return o + "]";
    }
    $Date(r) {
      try {
        return `Date(${r.toISOString()})`;
      } catch {
        return "Date(null)";
      }
    }
    $ArrayBuffer(r) {
      return `ArrayBuffer[${new Uint8Array(r).join(",")}]`;
    }
    $Set(r) {
      return `Set${this.$Array(Array.from(r).sort((o, s) => this.compare(o, s)))}`;
    }
    $Map(r) {
      return this.serializeObjectEntries("Map", r.entries());
    }
  }
  t = new WeakMap();
  for (const n of [
    "Error",
    "RegExp",
    "URL"
  ]) e.prototype["$" + n] = function(r) {
    return `${n}(${r})`;
  };
  for (const n of [
    "Int8Array",
    "Uint8Array",
    "Uint8ClampedArray",
    "Int16Array",
    "Uint16Array",
    "Int32Array",
    "Uint32Array",
    "Float32Array",
    "Float64Array"
  ]) e.prototype["$" + n] = function(r) {
    return `${n}[${r.join(",")}]`;
  };
  for (const n of ["BigInt64Array", "BigUint64Array"]) e.prototype["$" + n] = function(r) {
    return `${n}[${r.join("n,")}${r.length > 0 ? "n" : ""}]`;
  };
  return e;
}();
function bb(e, t) {
  return e === t || Bl(e) === Bl(t);
}
const ah = "2.12.0";
function uh(e, t) {
  return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function ch(e, t) {
  return [(o) => {
    const s = pn(t, o);
    if (s || s === null) return s;
    throw new Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
  }, (o) => (or(t, o), o)];
}
function fh(e, t, n) {
  const r = Symbol.for(`reka-ui@${e}:${uh(t, n)}`);
  return ch(t, r);
}
function Rt(e, t) {
  return fh(ah, e, t);
}
function Ei(e) {
  return typeof e == "string" && !e.includes("-");
}
function dh(e, t, n) {
  return !n && t !== "template" && Ei(t) ? e || void 0 : e;
}
const ph = [
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "option",
  "optgroup"
];
function Uu(e, t) {
  const n = t.disabled;
  return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && Ei(e) && e !== "template" && !ph.includes(e) ? "true" : void 0;
}
function Fe() {
  let e = document.activeElement;
  if (e == null) return null;
  for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null; ) e = e.shadowRoot.activeElement;
  return e;
}
function Wu(e, t, n) {
  const r = n.originalEvent.target, o = new CustomEvent(e, {
    bubbles: !1,
    cancelable: !0,
    detail: n
  });
  t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(o);
}
function Xo(e, t) {
  return Dr() ? (Fr(e, t), !0) : !1;
}
// @__NO_SIDE_EFFECTS__
function hh() {
  const e = /* @__PURE__ */ new Set(), t = (s) => {
    e.delete(s);
  };
  return {
    on: (s) => {
      e.add(s);
      const i = () => t(s);
      return Xo(i), { off: i };
    },
    off: t,
    trigger: (...s) => Promise.all(Array.from(e).map((i) => i(...s))),
    clear: () => {
      e.clear();
    }
  };
}
// @__NO_SIDE_EFFECTS__
function mh(e) {
  let t = !1, n;
  const r = Ta(!0);
  return (...o) => (t || (n = r.run(() => e(...o)), t = !0), n);
}
const rt = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const gh = (e) => typeof e < "u", vh = Object.prototype.toString, yh = (e) => vh.call(e) === "[object Object]", $l = /* @__PURE__ */ bh();
function bh() {
  var e, t, n;
  return rt && !!(!((e = window) === null || e === void 0 || (e = e.navigator) === null || e === void 0) && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) === null || t === void 0 || (t = t.navigator) === null || t === void 0 ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test((n = window) === null || n === void 0 ? void 0 : n.navigator.userAgent));
}
function ws(e) {
  return Array.isArray(e) ? e : [e];
}
function wh(e) {
  return He();
}
// @__NO_SIDE_EFFECTS__
function Ku(e) {
  if (!rt) return e;
  let t = 0, n, r;
  const o = () => {
    t -= 1, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
  };
  return (...s) => (t += 1, r || (r = Ta(!0), n = r.run(() => e(...s))), Xo(o), n);
}
function _h(e) {
  return /* @__PURE__ */ hn(/* @__PURE__ */ ke(e) ? new Proxy({}, {
    get(t, n, r) {
      return S(Reflect.get(e.value, n, r));
    },
    set(t, n, r) {
      return /* @__PURE__ */ ke(e.value[n]) && !/* @__PURE__ */ ke(r) ? e.value[n].value = r : e.value[n] = r, !0;
    },
    deleteProperty(t, n) {
      return Reflect.deleteProperty(e.value, n);
    },
    has(t, n) {
      return Reflect.has(e.value, n);
    },
    ownKeys() {
      return Object.keys(e.value);
    },
    getOwnPropertyDescriptor() {
      return {
        enumerable: !0,
        configurable: !0
      };
    }
  }) : e);
}
function xh(e) {
  return _h(j(e));
}
function wb(e, ...t) {
  const n = t.flat(), r = n[0];
  return xh(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ Yt(e)).filter(([o, s]) => !r(Pe(s), o)) : Object.entries(/* @__PURE__ */ Yt(e)).filter((o) => !n.includes(o[0]))));
}
function Ch(e, t = 1e4) {
  return Ga((n, r) => {
    let o = Pe(e), s;
    const i = () => setTimeout(() => {
      o = Pe(e), r();
    }, Pe(t));
    return Xo(() => {
      clearTimeout(s);
    }), {
      get() {
        return n(), o;
      },
      set(l) {
        o = l, r(), clearTimeout(s), s = i();
      }
    };
  });
}
function Sh(e, t) {
  wh() && lt(e, t);
}
function Ah(e, t, n) {
  return de(e, t, {
    ...n,
    immediate: !0
  });
}
const Jo = rt ? window : void 0;
function Jt(e) {
  var t;
  const n = Pe(e);
  return (t = n == null ? void 0 : n.$el) !== null && t !== void 0 ? t : n;
}
function kr(...e) {
  const t = (r, o, s, i) => (r.addEventListener(o, s, i), () => r.removeEventListener(o, s, i)), n = j(() => {
    const r = ws(Pe(e[0])).filter((o) => o != null);
    return r.every((o) => typeof o != "string") ? r : void 0;
  });
  return Ah(() => {
    var r, o;
    return [
      (r = (o = n.value) === null || o === void 0 ? void 0 : o.map((s) => Jt(s))) !== null && r !== void 0 ? r : [Jo].filter((s) => s != null),
      ws(Pe(n.value ? e[1] : e[0])),
      ws(S(n.value ? e[2] : e[1])),
      Pe(n.value ? e[3] : e[2])
    ];
  }, ([r, o, s, i], l, a) => {
    if (!(r != null && r.length) || !(o != null && o.length) || !(s != null && s.length)) return;
    const u = yh(i) ? { ...i } : i, c = r.flatMap((f) => o.flatMap((d) => s.map((p) => t(f, d, p, u))));
    a(() => {
      c.forEach((f) => f());
    });
  }, { flush: "post" });
}
// @__NO_SIDE_EFFECTS__
function Gu() {
  const e = /* @__PURE__ */ zt(!1), t = He();
  return t && at(() => {
    e.value = !0;
  }, t), e;
}
// @__NO_SIDE_EFFECTS__
function Eh(e) {
  const t = /* @__PURE__ */ Gu();
  return j(() => (t.value, !!e()));
}
function Oh(e) {
  return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function Th(...e) {
  let t, n, r = {};
  e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
  const { target: o = Jo, eventName: s = "keydown", passive: i = !1, dedupe: l = !1 } = r, a = Oh(t);
  return kr(o, s, (c) => {
    c.repeat && Pe(l) || a(c) && n(c);
  }, i);
}
function Ph(e) {
  return JSON.parse(JSON.stringify(e));
}
function _b(e, t, n = {}) {
  const { window: r = Jo, ...o } = n;
  let s;
  const i = /* @__PURE__ */ Eh(() => r && "ResizeObserver" in r), l = () => {
    s && (s.disconnect(), s = void 0);
  }, a = de(j(() => {
    const c = Pe(e);
    return Array.isArray(c) ? c.map((f) => Jt(f)) : [Jt(c)];
  }), (c) => {
    if (l(), i.value && r) {
      s = new ResizeObserver(t);
      for (const f of c) f && s.observe(f, o);
    }
  }, {
    immediate: !0,
    flush: "post"
  }), u = () => {
    l(), a();
  };
  return Xo(u), {
    isSupported: i,
    stop: u
  };
}
// @__NO_SIDE_EFFECTS__
function Zo(e, t, n, r = {}) {
  var o, s;
  const { clone: i = !1, passive: l = !1, eventName: a, deep: u = !1, defaultValue: c, shouldEmit: f } = r, d = He(), p = n || (d == null ? void 0 : d.emit) || (d == null || (o = d.$emit) === null || o === void 0 ? void 0 : o.bind(d)) || (d == null || (s = d.proxy) === null || s === void 0 || (s = s.$emit) === null || s === void 0 ? void 0 : s.bind(d == null ? void 0 : d.proxy));
  let h = a;
  t || (t = "modelValue"), h = h || `update:${t.toString()}`;
  const m = (b) => i ? typeof i == "function" ? i(b) : Ph(b) : b, v = () => gh(e[t]) ? m(e[t]) : c, _ = (b) => {
    f ? f(b) && p(h, b) : p(h, b);
  };
  if (l) {
    const b = /* @__PURE__ */ U(v());
    let w = !1;
    return de(() => e[t], (x) => {
      w || (w = !0, b.value = m(x), $e(() => w = !1));
    }), de(b, (x) => {
      !w && (x !== e[t] || u) && _(x);
    }, { deep: u }), b;
  } else return j({
    get() {
      return v();
    },
    set(b) {
      _(b);
    }
  });
}
function Oi(e) {
  return e ? e.flatMap((t) => t.type === Le ? Oi(t.children) : [t]) : [];
}
const kh = /* @__PURE__ */ Object.freeze({
  calendarLabel: "Event Date",
  calendarPrev: "Previous page",
  calendarNext: "Next page",
  carouselRoleDescription: "carousel",
  carouselSlideRoleDescription: "slide",
  carouselSlideLabel: "{index} of {total}",
  carouselPrev: "Previous slide",
  carouselNext: "Next slide",
  carouselIndicatorGroup: "Choose slide to display",
  carouselIndicator: "Go to slide {index}",
  carouselIndicatorTab: "Slide {index}",
  carouselStopRotation: "Stop slide rotation",
  carouselStartRotation: "Start slide rotation",
  colorAreaRoleDescription: "Color picker",
  colorAreaThumbRoleDescription: "Color thumb",
  colorChannelRed: "Red",
  colorChannelGreen: "Green",
  colorChannelBlue: "Blue",
  colorChannelHue: "Hue",
  colorChannelSaturation: "Saturation",
  colorChannelLightness: "Lightness",
  colorChannelBrightness: "Brightness",
  colorChannelAlpha: "Alpha",
  colorSwatchRoleDescription: "color swatch",
  colorSwatchTransparent: "transparent",
  comboboxTrigger: "Show popup",
  dateFieldDay: "day,",
  dateFieldMonth: "month, ",
  dateFieldYear: "year, ",
  dateFieldHour: "hour, ",
  dateFieldMinute: "minute, ",
  dateFieldSecond: "second, ",
  dateFieldDayPeriod: "AM/PM",
  dateFieldTimeZoneName: "timezone, ",
  dateFieldEra: "era",
  dateFieldEmpty: "Empty",
  editableInput: "editable input",
  editableEdit: "edit",
  editableSubmit: "submit",
  editableCancel: "cancel",
  monthPickerLabel: "Month Picker",
  monthPickerPrev: "Previous year",
  monthPickerNext: "Next year",
  numberFieldRoleDescription: "Number field",
  numberFieldIncrement: "Increase",
  numberFieldDecrement: "Decrease",
  paginationLabel: "pagination",
  paginationFirst: "First Page",
  paginationPrev: "Previous Page",
  paginationNext: "Next Page",
  paginationLast: "Last Page",
  paginationPage: "Page {page}",
  pinInputLabel: "pin input",
  pinInputLabelIndexed: "pin input {index} of {total}",
  sliderMinimum: "Minimum",
  sliderMaximum: "Maximum",
  sliderValue: "Value {index} of {total}",
  sliderAreaRoleDescription: "2D slider",
  stepperLabel: "progress",
  stepperAnnouncement: "Step {step} of {total}",
  tagGroupRemove: "Remove",
  toastLabel: "Notification",
  toastViewportLabel: "Notifications ({hotkey})",
  yearPickerLabel: "Year Picker",
  yearPickerPrev: "Previous page",
  yearPickerNext: "Next page"
}), Mh = /\{(\w+)\}/g;
function Yu(e, t, n = {}) {
  return typeof t == "function" ? t(n) : t.replace(Mh, (r, o) => o in n ? String(n[o]) : r);
}
const Rh = (e, ...t) => Yu(e, kh[e], t[0]);
function Ih(e, t = Rh) {
  return (n, ...r) => {
    var s;
    const o = (s = e()) == null ? void 0 : s[n];
    return o == null ? t(n, ...r) : Yu(n, o, r[0]);
  };
}
const Dh = ["INPUT", "TEXTAREA"];
function jl(e, t, n, r = {}) {
  if (!t || r.enableIgnoredElement && Dh.includes(t.nodeName)) return null;
  const { arrowKeyOptions: o = "both", attributeName: s = "[data-reka-collection-item]", itemsArray: i = [], loop: l = !0, dir: a = "ltr", preventScroll: u = !0, focus: c = !1 } = r, [f, d, p, h, m, v] = [
    e.key === "ArrowRight",
    e.key === "ArrowLeft",
    e.key === "ArrowUp",
    e.key === "ArrowDown",
    e.key === "Home",
    e.key === "End"
  ], _ = p || h, b = f || d;
  if (!m && !v && (!_ && !b || o === "vertical" && b || o === "horizontal" && _)) return null;
  const w = i;
  if (!w.length) return null;
  u && e.preventDefault();
  let x = null;
  return b || _ ? x = Xu(w, t, {
    goForward: _ ? h : a === "ltr" ? f : d,
    loop: l
  }) : m ? x = w.at(0) || null : v && (x = w.at(-1) || null), c && (x == null || x.focus()), x;
}
function Xu(e, t, n, r = e.includes(t) ? e.length : e.length + 1) {
  if (--r === 0) return null;
  const o = e.indexOf(t);
  let s;
  if (o === -1 ? s = n.goForward ? 0 : e.length - 1 : s = n.goForward ? o + 1 : o - 1, !n.loop && (s < 0 || s >= e.length)) return null;
  const i = (s + e.length) % e.length, l = e[i];
  return l ? l.hasAttribute("disabled") && l.getAttribute("disabled") !== "false" ? Xu(e, l, n, r) : l : null;
}
const [jr, Fh] = /* @__PURE__ */ Rt("ConfigProvider");
var qh = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "ConfigProvider",
  props: {
    dir: {
      type: String,
      required: !1,
      default: "ltr"
    },
    locale: {
      type: String,
      required: !1,
      default: "en"
    },
    scrollBody: {
      type: [Boolean, Object],
      required: !1,
      default: !0
    },
    nonce: {
      type: String,
      required: !1,
      default: void 0
    },
    teleportTo: {
      type: null,
      required: !1,
      default: void 0
    },
    useId: {
      type: Function,
      required: !1,
      default: void 0
    },
    translations: {
      type: Object,
      required: !1
    }
  },
  setup(e) {
    var a;
    const t = e, { dir: n, locale: r, scrollBody: o, nonce: s, teleportTo: i } = /* @__PURE__ */ Yt(t), l = Ih(() => t.translations, (a = jr(null)) == null ? void 0 : a.translate);
    return Fh({
      dir: n,
      locale: r,
      scrollBody: o,
      nonce: s,
      teleportTo: i,
      useId: t.useId,
      translate: l
    }), (u, c) => ce(u.$slots, "default");
  }
}), Lh = qh;
const Co = /* @__PURE__ */ new WeakMap();
function Ju(e, t) {
  let n = Co.get(e);
  n || (n = {
    owners: /* @__PURE__ */ new Set(),
    original: e.body.style.pointerEvents
  }, Co.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function Zu(e, t) {
  const n = Co.get(e);
  n != null && n.owners.delete(t) && n.owners.size === 0 && (Co.delete(e), e.body.style.pointerEvents = n.original);
}
const Vl = Symbol("useBodyScrollLock"), Nh = /* @__PURE__ */ Ku(() => {
  const e = /* @__PURE__ */ U(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ U();
  let n;
  const r = j(() => {
    for (const l of e.value.values()) if (l) return !0;
    return !1;
  }), o = jr({ scrollBody: /* @__PURE__ */ U(!0) });
  let s = null;
  const i = () => {
    n && (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, n = void 0), Zu(document, Vl), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", $l && (s == null || s()), t.value = void 0;
  };
  return de(r, (l, a) => {
    var c;
    if (!rt) return;
    if (!l) {
      a && i();
      return;
    }
    t.value === void 0 && (t.value = document.body.style.overflow);
    const u = window.innerWidth - document.documentElement.clientWidth;
    if (u > 0) {
      const { style: f } = document.body;
      n ?? (n = {
        paddingRight: f.paddingRight,
        marginRight: f.marginRight
      });
      const d = (c = o.scrollBody) == null ? void 0 : c.value;
      if (d) {
        const p = typeof d == "object" ? d : {}, { padding: h = p.margin !== !0, margin: m = !1 } = p, v = getComputedStyle(document.body), _ = (x, O) => x === !0 ? `${(Number.parseFloat(O) || 0) + u}px` : typeof x == "number" ? `${x}px` : String(x), b = h === !1 ? void 0 : _(h, v.paddingRight), w = m === !1 ? void 0 : _(m, v.marginRight);
        b !== void 0 && (f.paddingRight = b), w !== void 0 && (f.marginRight = w);
      }
      document.documentElement.style.setProperty("--scrollbar-width", `${u}px`), document.body.style.overflow = "hidden";
    }
    if ($l) {
      let f;
      const d = kr(document, [
        "touchstart",
        "touchend",
        "touchcancel"
      ], (h) => {
        const m = h.touches[0];
        f = h.type === "touchstart" && h.touches.length === 1 ? {
          identifier: m.identifier,
          x: m.clientX,
          y: m.clientY
        } : void 0;
      }, { passive: !0 }), p = kr(document, "touchmove", (h) => {
        const m = h.touches[0];
        f && h.touches.length === 1 && m.identifier === f.identifier && Math.hypot(m.clientX - f.x, m.clientY - f.y) <= 0.01 || (f = void 0, Bh(h));
      }, { passive: !1 });
      s = () => {
        d(), p();
      };
    }
    $e(() => {
      r.value && (Ju(document, Vl), document.body.style.overflow = "hidden");
    });
  }, {
    immediate: !0,
    flush: "sync"
  }), e;
});
function Ti(e) {
  const t = Math.random().toString(36).substring(2, 7), n = Nh();
  n.value.set(t, e ?? !1);
  const r = j({
    get: () => n.value.get(t) ?? !1,
    set: (o) => n.value.set(t, o)
  });
  return Sh(() => {
    n.value.delete(t);
  }), r;
}
function Qu(e) {
  const t = window.getComputedStyle(e);
  if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
  {
    const n = e.parentNode;
    return !(n instanceof Element) || n.tagName === "BODY" ? !1 : Qu(n);
  }
}
function Bh(e) {
  const t = e || window.event, n = t.target;
  return n instanceof Element && Qu(n) ? !1 : t.touches.length > 1 ? !0 : (t.preventDefault && t.cancelable && t.preventDefault(), !1);
}
function Qo(e) {
  const t = jr({ dir: /* @__PURE__ */ U("ltr") });
  return j(() => {
    var n;
    return (e == null ? void 0 : e.value) || ((n = t.dir) == null ? void 0 : n.value) || "ltr";
  });
}
function Vr(e) {
  const t = He(), n = t == null ? void 0 : t.type.emits, r = {};
  return n != null && n.length || console.warn(`No emitted event found. Please check component: ${t == null ? void 0 : t.type.__name}`), n == null || n.forEach((o) => {
    r[io(Be(o))] = (...s) => e(o, ...s);
  }), r;
}
let _s = 0;
function $h(e = !0) {
  gn((t) => {
    if (!rt || !Pe(e)) return;
    const n = document.querySelectorAll("[data-reka-focus-guard]");
    document.body.insertAdjacentElement("afterbegin", n[0] ?? zl()), document.body.insertAdjacentElement("beforeend", n[1] ?? zl()), _s++, t(() => {
      _s === 1 && document.querySelectorAll("[data-reka-focus-guard]").forEach((r) => r.remove()), _s--;
    });
  });
}
function zl() {
  const e = document.createElement("span");
  return e.setAttribute("data-reka-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
function xb(e) {
  return j(() => {
    var t;
    return Pe(e) ? !!((t = Jt(e)) != null && t.closest("form")) : !0;
  });
}
function ec(e) {
  var t;
  if (e && "$el" in e && ["#text", "#comment"].includes((t = e.$el) == null ? void 0 : t.nodeName)) {
    let n = e.$.subTree;
    for (; n.component; ) n = n.component.subTree;
    const r = e.$el.nextElementSibling;
    return n.anchor && r && r.compareDocumentPosition(n.anchor) & 4 ? r : void 0;
  }
  return Jt(e);
}
function Re() {
  const e = He(), t = /* @__PURE__ */ U(), n = j(() => r());
  Ln(() => {
    n.value !== r() && zf(t);
  });
  function r() {
    return ec(t.value);
  }
  if (!rt) return {
    forwardRef: (f) => {
      t.value = f;
    },
    currentRef: t,
    currentElement: n
  };
  const o = Object.assign({}, e.exposed), s = {};
  for (const f in e.props) Object.defineProperty(s, f, {
    enumerable: !0,
    configurable: !0,
    get: () => e.props[f]
  });
  if (Object.keys(o).length > 0) for (const f in o) Object.defineProperty(s, f, {
    enumerable: !0,
    configurable: !0,
    get: () => o[f]
  });
  Object.defineProperty(s, "$el", {
    enumerable: !0,
    configurable: !0,
    get: () => {
      const f = t.value;
      return f ? f instanceof Element ? f : f.$el : e.vnode.el;
    }
  }), e.exposed = s;
  let i, l, a = [];
  function u(f) {
    let d = 0;
    for (const p in f) if (a[d++] !== p) return !1;
    return d === a.length;
  }
  function c(f) {
    if (!(f && f === i && f === t.value && f.$.exposed === l && f.$el && u(l))) {
      if (t.value = f && "$el" in f && !f.$el ? null : f, i = void 0, l = void 0, a = [], !f || !t.value) {
        e.exposed = s, n.value;
        return;
      }
      if (!(f instanceof Element) && !Object.hasOwn(f, "$el")) {
        const d = f.$.exposed;
        let p = s;
        for (const h in d) {
          a.push(h), p === s && (p = Object.defineProperties({}, Object.getOwnPropertyDescriptors(s)));
          const m = Object.getOwnPropertyDescriptor(s, h);
          Object.defineProperty(p, h, {
            enumerable: !0,
            configurable: !0,
            get: () => {
              var b, w;
              const v = t.value, _ = v instanceof Element || (b = v == null ? void 0 : v.$) == null ? void 0 : b.exposed;
              return _ && h in _ ? _[h] : (w = m == null ? void 0 : m.get) == null ? void 0 : w.call(m);
            }
          });
        }
        e.exposed = p, i = f, l = d;
      }
    }
  }
  return {
    forwardRef: c,
    currentRef: t,
    currentElement: n
  };
}
function jh(e) {
  const t = He(), n = Object.keys((t == null ? void 0 : t.type.props) ?? {}).reduce((o, s) => {
    const i = (t == null ? void 0 : t.type.props[s]).default;
    return i !== void 0 && (o[s] = i), o;
  }, {}), r = /* @__PURE__ */ Gf(e);
  return j(() => {
    const o = {}, s = (t == null ? void 0 : t.vnode.props) ?? {};
    return Object.keys(s).forEach((i) => {
      o[Be(i)] = s[i];
    }), Object.keys({
      ...n,
      ...o
    }).reduce((i, l) => (r.value[l] !== void 0 && (i[l] = r.value[l]), i), {});
  });
}
function es(e, t) {
  const n = jh(e), r = t ? Vr(t) : {};
  return j(() => ({
    ...n.value,
    ...r
  }));
}
const xs = Symbol.for("reka-ui:agent"), Ut = globalThis[xs] || (globalThis[xs] = {});
function Pi(e, t, n, r, o) {
  var s;
  (s = Ut.root) == null || s.call(Ut, e, t, n, r, o);
}
function Cb(e, t, n, r) {
  var o;
  (o = Ut.item) == null || o.call(Ut, e, t, n, r);
}
var Vh = function(e) {
  if (typeof document > "u")
    return null;
  var t = Array.isArray(e) ? e[0] : e;
  return t.ownerDocument.body;
}, Vn = /* @__PURE__ */ new WeakMap(), Qr = /* @__PURE__ */ new WeakMap(), eo = {}, Cs = 0, tc = function(e) {
  return e && (e.host || tc(e.parentNode));
}, zh = function(e, t) {
  return t.map(function(n) {
    if (e.contains(n))
      return n;
    var r = tc(n);
    return r && e.contains(r) ? r : (console.error("aria-hidden", n, "in not contained inside", e, ". Doing nothing"), null);
  }).filter(function(n) {
    return !!n;
  });
}, Hh = function(e, t, n, r) {
  var o = zh(t, Array.isArray(e) ? e : [e]);
  eo[n] || (eo[n] = /* @__PURE__ */ new WeakMap());
  var s = eo[n], i = [], l = /* @__PURE__ */ new Set(), a = new Set(o), u = function(f) {
    !f || l.has(f) || (l.add(f), u(f.parentNode));
  };
  o.forEach(u);
  var c = function(f) {
    !f || a.has(f) || Array.prototype.forEach.call(f.children, function(d) {
      if (l.has(d))
        c(d);
      else
        try {
          var p = d.getAttribute(r), h = p !== null && p !== "false", m = (Vn.get(d) || 0) + 1, v = (s.get(d) || 0) + 1;
          Vn.set(d, m), s.set(d, v), i.push(d), m === 1 && h && Qr.set(d, !0), v === 1 && d.setAttribute(n, "true"), h || d.setAttribute(r, "true");
        } catch (_) {
          console.error("aria-hidden: cannot operate on ", d, _);
        }
    });
  };
  return c(t), l.clear(), Cs++, function() {
    i.forEach(function(f) {
      var d = Vn.get(f) - 1, p = s.get(f) - 1;
      Vn.set(f, d), s.set(f, p), d || (Qr.has(f) || f.removeAttribute(r), Qr.delete(f)), p || f.removeAttribute(n);
    }), Cs--, Cs || (Vn = /* @__PURE__ */ new WeakMap(), Vn = /* @__PURE__ */ new WeakMap(), Qr = /* @__PURE__ */ new WeakMap(), eo = {});
  };
}, Uh = function(e, t, n) {
  n === void 0 && (n = "data-aria-hidden");
  var r = Array.from(Array.isArray(e) ? e : [e]), o = Vh(e);
  return o ? (r.push.apply(r, Array.from(o.querySelectorAll("[aria-live], script"))), Hh(r, o, n, "aria-hidden")) : function() {
    return null;
  };
};
function nc(e) {
  let t;
  function n() {
    t == null || t(), t = void 0;
  }
  de(() => Jt(e), async (r, o, s) => {
    var a;
    if (n(), !r) return;
    let i = !1;
    if (s(() => {
      i = !0;
    }), await $e(), await $e(), i) return;
    let l = !1;
    try {
      l = !!(r != null && r.closest("[popover]:not(:popover-open)"));
    } catch {
    }
    l || ((a = Ut.hiding) == null || a.call(Ut), t = Uh(r));
  }, { flush: "sync" }), lt(n);
}
function So(e, t = "reka") {
  const n = jr({ useId: void 0 }), r = n.useId ? n.useId() : md();
  return t ? `${t}-${r}` : r;
}
const Ws = /* @__PURE__ */ new WeakMap();
function Wh(e, t, n) {
  let r = Ws.get(e);
  r || Ws.set(e, r = {});
  let o = r[t];
  if (o) return o;
  if (o = r[t] = {
    claims: /* @__PURE__ */ new Map(),
    types: /* @__PURE__ */ new Set(),
    id: /* @__PURE__ */ zt()
  }, n) {
    const s = Object.getOwnPropertyDescriptor(e, t);
    let i = s == null ? void 0 : s.value;
    const l = s != null && s.get ? () => s.get.call(e) : () => i, { types: a, id: u } = o;
    Object.defineProperty(e, t, {
      configurable: !0,
      enumerable: !0,
      get() {
        const c = He(), f = l();
        return c && a.has(c.type) ? f : u.value || f;
      },
      set: s != null && s.set ? (c) => {
        s.set.call(e, c);
      } : (c) => {
        i = c;
      }
    });
  }
  return o;
}
function Hl(e) {
  const t = e.claims.values().next().value;
  e.id.value !== t && (e.id.value = t);
}
function rc(e) {
  const t = e.attrs.id;
  return typeof t == "string" && t ? t : void 0;
}
function Ul(e) {
  return e.provides;
}
function Kh(e, t) {
  for (let n = e.parent; n; n = n.parent) {
    const r = Ul(n);
    if (!(n.parent && r === Ul(n.parent)) && Object.getOwnPropertySymbols(r).some((o) => r[o] === t))
      return n;
  }
}
function gr(e, t) {
  if (e) {
    if (e.component)
      t(e.component), gr(e.component.subTree, t);
    else if (e.suspense)
      gr(e.suspense.activeBranch, t), gr(e.suspense.pendingBranch, t);
    else if (Array.isArray(e.children)) for (const n of e.children) gr(n, t);
  }
}
function Gh(e, t) {
  var r;
  const n = Kh(e, t);
  !n || !n.update || ((r = n.proxy) == null || r.$forceUpdate(), gr(n.subTree, (o) => {
    var s;
    o !== e && !o.isUnmounted && o.update && ((s = o.proxy) == null || s.$forceUpdate());
  }));
}
function oc(e) {
  var r, o;
  const t = (r = e.subTree) == null ? void 0 : r.el, n = t == null ? void 0 : t.id;
  return n && n !== ((o = e.subTree.props) == null ? void 0 : o.id) ? n : void 0;
}
function Wl(e, t, n, r, o, s) {
  var f;
  const i = !((f = Ws.get(t)) != null && f[n]), l = Wh(t, n, r);
  l.types.add(e.type);
  const a = () => {
    const d = o && oc(e) || rc(e);
    d ? l.claims.set(e, d) : l.claims.delete(e), Hl(l);
  };
  a(), i && r && Gh(e, t);
  let u, c;
  if (o) {
    const d = () => {
      var h;
      a();
      const p = (h = e.subTree) == null ? void 0 : h.el;
      p === c || typeof MutationObserver > "u" || (c = p ?? void 0, u ?? (u = new MutationObserver(a)), u.disconnect(), p instanceof Element && u.observe(p, {
        attributes: !0,
        attributeFilter: ["id"]
      }));
    };
    s ? at(d, e) : d(), Ln(d, e);
  } else bi(a, e);
  lt(() => {
    u == null || u.disconnect(), l.claims.delete(e), Hl(l);
  }, e);
}
function sc(e, t, n = !0) {
  const r = He();
  if (!r) return;
  const o = !!r.props.asChild;
  rc(r) ? Wl(r, e, t, n, o, !0) : o && at(() => {
    oc(r) && Wl(r, e, t, n, !0, !1);
  });
}
function Yh(e) {
  const t = /* @__PURE__ */ U(), n = j(() => {
    var s;
    return ((s = t.value) == null ? void 0 : s.width) ?? 0;
  }), r = j(() => {
    var s;
    return ((s = t.value) == null ? void 0 : s.height) ?? 0;
  });
  let o;
  return at(() => {
    const s = Jt(e);
    s ? (t.value = {
      width: s.offsetWidth,
      height: s.offsetHeight
    }, o = new ResizeObserver((i) => {
      if (!Array.isArray(i) || !i.length) return;
      const l = i[0];
      let a, u;
      if ("borderBoxSize" in l) {
        const c = l.borderBoxSize, f = Array.isArray(c) ? c[0] : c;
        a = f.inlineSize, u = f.blockSize;
      } else
        a = s.offsetWidth, u = s.offsetHeight;
      t.value = {
        width: a,
        height: u
      };
    }), o.observe(s, { box: "border-box" })) : t.value = void 0;
  }), Uo(() => {
    o == null || o.disconnect(), o = void 0;
  }), {
    width: n,
    height: r
  };
}
function Xh(e, t) {
  const n = /* @__PURE__ */ U(e);
  function r(s) {
    return t[n.value][s] ?? n.value;
  }
  return {
    state: n,
    dispatch: (s) => {
      n.value = r(s);
    }
  };
}
const Kl = /* @__PURE__ */ new WeakMap();
function ic(e) {
  let t = Kl.get(e);
  return t || (t = /* @__PURE__ */ U(0), Kl.set(e, t)), t;
}
function lc(e, t) {
  for (const n of t) {
    const r = /* @__PURE__ */ U(e[n]);
    Object.defineProperty(e, n, {
      enumerable: !0,
      get: () => r.value,
      set: (o) => {
        r.value = o;
      }
    });
  }
  return e;
}
function ac(e, t, n) {
  const r = Ed();
  let o = r.id;
  typeof o == "string" && o ? e.triggerId = o : !e.triggerId && n && (e.triggerId = n()), bi(() => {
    r.id !== o && (o = r.id, typeof o == "string" && o && (e.triggerId = o));
  });
  const s = () => {
    var l;
    const i = (l = t.value) == null ? void 0 : l.id;
    i && i !== e.triggerId && (e.triggerId = i);
  };
  at(s), Ln(s);
}
function uc(e, t) {
  ac({
    get triggerId() {
      return e.contentId;
    },
    set triggerId(n) {
      e.contentId = n;
    }
  }, t), Jh(e, t);
}
function Jh(e, t) {
  de(t, (n) => {
    n != null && n.id && n.id !== e.contentId && (e.contentId = n.id);
  }, { flush: "post" });
}
function cc(e, t) {
  const n = ic(e), r = He();
  let o = !1;
  const s = (d) => {
    d !== o && (o = d, n.value += d ? 1 : -1);
  };
  let i = !1;
  const l = () => {
    const d = t.value;
    return !!d && (i ? d.isConnected : !!d.parentNode);
  };
  let a, u;
  const c = () => {
    var p;
    if (a ?? (a = new MutationObserver(() => {
      var h;
      l() ? !i && t.value.parentNode !== u && c() : (s(!1), i ? a.disconnect() : (h = r.proxy) == null || h.$forceUpdate());
    })), a.disconnect(), i) {
      o && a.observe(t.value.getRootNode(), {
        childList: !0,
        subtree: !0
      });
      return;
    }
    u = (p = t.value) == null ? void 0 : p.parentNode;
    const d = r.vnode.el;
    for (const h of u ? [u] : [d, d == null ? void 0 : d.parentNode]) h && a.observe(h, { childList: !0 });
  }, f = () => {
    s(l()), c();
  };
  au(() => {
    for (let d = r.parent; d && !i; d = d.parent) i = !!d.isDeactivated;
    s(!i);
  }), at(f), de(t, f, { flush: "post" }), vi(() => {
    i = !1, f();
  }), yi(() => {
    i = !0, f();
  }), lt(() => {
    a == null || a.disconnect(), s(!1);
  });
}
function Zh(e, t = e) {
  const n = ic(t);
  return j(() => n.value > 0 && e.contentId || void 0);
}
function Qh(e) {
  var t, n;
  return ((t = e.value) == null ? void 0 : t.textValue) || ((n = e.ref.textContent) == null ? void 0 : n.trim()) || "";
}
function em(e) {
  const t = Ch("", 1e3), n = (s, i, l) => (t.value = t.value + s, nm(i, t.value, l, Qh));
  return {
    search: t,
    handleTypeaheadSearch: (s, i) => {
      const l = n(s, i, i.find((a) => a.ref === Fe()));
      return l && l.ref.focus(), l == null ? void 0 : l.ref;
    },
    findTypeaheadMatch: n,
    resetTypeahead: () => {
      t.value = "";
    }
  };
}
function tm(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
function nm(e, t, n, r = String) {
  const s = t.length > 1 && Array.from(t).every((c) => c === t[0]) ? t[0] : t, i = n ? e.indexOf(n) : -1;
  let l = tm(e, Math.max(i, 0));
  s.length === 1 && (l = l.filter((c) => c !== n));
  const u = l.find((c) => r(c).toLowerCase().startsWith(s.toLowerCase()));
  return u !== n ? u : void 0;
}
function rm(e, t) {
  var b;
  const n = /* @__PURE__ */ U(), r = /* @__PURE__ */ U("none"), o = /* @__PURE__ */ U(e), s = e.value ? "mounted" : "unmounted";
  let i;
  const l = ((b = t.value) == null ? void 0 : b.ownerDocument.defaultView) ?? Jo, { state: a, dispatch: u } = Xh(s, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: { MOUNT: "mounted" }
  }), c = (w) => {
    var x;
    if (rt) {
      const O = new CustomEvent(w, {
        bubbles: !1,
        cancelable: !1
      });
      (x = t.value) == null || x.dispatchEvent(O);
    }
  };
  let f = !1;
  const d = () => {
    c("enter"), dr(t.value) === "none" && c("after-enter");
  };
  de(e, async (w, x) => {
    var D;
    const O = x !== w;
    if (await $e(), O) {
      f = !1;
      const E = r.value, C = dr(t.value);
      w ? (u("MOUNT"), t.value ? d() : f = !0) : C === "none" || C === "undefined" || ((D = n.value) == null ? void 0 : D.display) === "none" ? (u("UNMOUNT"), c("leave"), c("after-leave")) : x && E !== C ? (u("ANIMATION_OUT"), c("leave")) : (u("UNMOUNT"), c("after-leave"));
    }
  }, { immediate: !0 });
  const p = (w) => {
    if (w.target !== t.value) return;
    const x = dr(t.value), O = x.includes(CSS.escape(w.animationName)), D = a.value === "mounted" ? "enter" : "leave";
    if (O && (c(`after-${D}`), u("ANIMATION_END"), !o.value)) {
      const E = t.value.style.animationFillMode;
      t.value.style.animationFillMode = "forwards", i = l == null ? void 0 : l.setTimeout(() => {
        var C;
        ((C = t.value) == null ? void 0 : C.style.animationFillMode) === "forwards" && (t.value.style.animationFillMode = E);
      });
    }
    x === "none" && u("ANIMATION_END");
  }, h = (w) => {
    w.target === t.value && (r.value = dr(t.value));
  }, m = de(t, (w, x, O) => {
    w ? (n.value = getComputedStyle(w), w.addEventListener("animationstart", h), w.addEventListener("animationcancel", p), w.addEventListener("animationend", p), O(() => {
      n.value = void 0, i !== void 0 && (l == null || l.clearTimeout(i)), w.removeEventListener("animationstart", h), w.removeEventListener("animationcancel", p), w.removeEventListener("animationend", p);
    }), f && (f = !1, d())) : u("ANIMATION_END");
  }, { immediate: !0 }), v = de(a, (w) => {
    r.value = w === "mounted" ? dr(t.value) : "none";
  });
  return Uo(() => {
    m(), v(), i !== void 0 && (l == null || l.clearTimeout(i));
  }), { isPresent: j(() => ["mounted", "unmountSuspended"].includes(a.value)) };
}
function dr(e) {
  return e && getComputedStyle(e).animationName || "none";
}
var ki = /* @__PURE__ */ ae({
  name: "Presence",
  props: {
    present: {
      type: Boolean,
      required: !0
    },
    forceMount: { type: Boolean }
  },
  slots: {},
  setup(e, { slots: t, expose: n }) {
    var u;
    const { present: r, forceMount: o } = /* @__PURE__ */ Yt(e), s = /* @__PURE__ */ U(), { isPresent: i } = rm(r, s);
    n({ present: i });
    let l = t.default({ present: i.value });
    l = Oi(l || []);
    const a = He();
    if (l && (l == null ? void 0 : l.length) > 1) {
      const c = (u = a == null ? void 0 : a.parent) != null && u.type.name ? `<${a.parent.type.name} />` : "component";
      throw new Error([
        `Detected an invalid children for \`${c}\` for  \`Presence\` component.`,
        "",
        "Note: Presence works similarly to `v-if` directly, but it waits for animation/transition to finished before unmounting. So it expect only one direct child of valid VNode type.",
        "You can apply a few solutions:",
        ["Provide a single child element so that `presence` directive attach correctly.", "Ensure the first child is an actual element instead of a raw text node or comment node."].map((f) => `  - ${f}`).join(`
`)
      ].join(`
`));
    }
    return () => o.value || r.value || i.value ? Xt(t.default({ present: i.value })[0], { ref: (c) => {
      const f = Jt(c);
      return f ? (typeof (f == null ? void 0 : f.hasAttribute) > "u" || (f != null && f.hasAttribute("data-reka-popper-content-wrapper") ? s.value = f.firstElementChild : s.value = f), f) : (s.value = void 0, f);
    } }) : null;
  }
});
function fc(e, t) {
  if (!t.default) return null;
  const n = Oi(t.default()), r = n.findIndex((a) => a.type !== Je);
  if (r === -1) return n;
  const o = n[r], s = o.props ? Me(e, o.props) : e;
  s !== e && delete s.ref;
  const i = vn({
    ...o,
    props: {}
  }, s);
  i.props.disabled === !1 && Ei(i.type) && (i.props.disabled = void 0);
  const l = Uu(i.type, i.props);
  return l && (i.props["aria-disabled"] = l), n.length === 1 ? i : (n[r] = i, n);
}
const Gl = /* @__PURE__ */ ae({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup() {
    const { attrs: e, slots: t } = He();
    return () => fc(e, t);
  }
}), om = [
  "area",
  "img",
  "input"
];
function Ks(e) {
  return !!e && typeof e == "object" && (!!e.template || Ks(e.extends) || Array.isArray(e.mixins) && e.mixins.some(Ks));
}
function sm(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((n) => typeof n == "function") ? !0 : Ks(t);
}
const im = /^[a-z][\w.-]*$/i, lm = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, am = /[_.]/;
function um(e) {
  return !im.test(e) || lm.test(e) ? !1 : e.includes("-") || !am.test(e);
}
function cm(e) {
  return typeof e == "string" ? !um(e) : sm(e);
}
const Ze = /* @__PURE__ */ ae({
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
    const { attrs: t, slots: n } = He(), r = /* @__PURE__ */ pe(e), o = r.asChild ? "template" : r.as;
    return typeof o == "string" && om.includes(o) ? () => Xt(o, t) : o !== "template" ? () => {
      const i = cm(r.as) ? "div" : r.as, l = Uu(i, t);
      return Xt(i, l ? {
        ...t,
        "aria-disabled": l
      } : t, { default: n.default });
    } : () => fc(t, n);
  }
});
function Gs() {
  const e = /* @__PURE__ */ U(), t = j(() => ec(e.value));
  return {
    primitiveElement: e,
    currentElement: t
  };
}
const [It, fm] = /* @__PURE__ */ Rt("DialogRoot");
var dm = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "DialogRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !0
    },
    unmountOnHide: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const n = e, o = /* @__PURE__ */ Zo(n, "open", t, {
      defaultValue: n.defaultOpen,
      passive: n.open === void 0
    }), s = /* @__PURE__ */ U(), i = /* @__PURE__ */ U(), l = /* @__PURE__ */ U(!1), { modal: a, unmountOnHide: u } = /* @__PURE__ */ Yt(n), c = It(null), f = /* @__PURE__ */ U(0);
    let d;
    if (c) {
      const h = Symbol("nestedDialog");
      de([o, f], ([m, v]) => c.onNestedOpenChange(h, v + (m ? 1 : 0)), { immediate: !0 }), lt(() => c.onNestedOpenChange(h, 0));
    }
    const p = fm(lc({
      open: o,
      modal: a,
      unmountOnHide: u,
      openModal: () => {
        o.value = !0;
      },
      onOpenChange: (h) => {
        o.value = h;
      },
      onOpenToggle: () => {
        o.value = !o.value;
      },
      contentId: "",
      titleId: "",
      descriptionId: "",
      triggerElement: s,
      contentElement: i,
      overlayPresent: l,
      nestedOpenDialogCount: f,
      onNestedOpenChange: (h, m) => {
        d ?? (d = /* @__PURE__ */ new Map()), m > 0 ? d.set(h, m) : d.delete(h);
        let v = 0;
        for (const _ of d.values()) v += _;
        f.value = v;
      }
    }, ["contentId"]));
    return Pi("dialog", p, n), (h, m) => ce(h.$slots, "default", {
      open: S(o),
      close: () => o.value = !1
    });
  }
}), Sb = dm, pm = /* @__PURE__ */ ae({
  __name: "DialogClose",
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
    const t = e;
    Re();
    const n = It();
    return (r, o) => (Q(), se(S(Ze), Me(t, {
      type: e.as === "button" ? "button" : void 0,
      onClick: o[0] || (o[0] = (s) => S(n).onOpenChange(!1))
    }), {
      default: te(() => [ce(r.$slots, "default")]),
      _: 3
    }, 16, ["type"]));
  }
}), Ab = pm;
const hm = "kept", zn = (e) => e.arg === hm, dc = (e) => ({
  ...e,
  transition: null
}), Yl = (e) => {
  var t;
  return (t = e.transition) != null && t.persisted ? e : dc(e);
}, Mi = {
  name: "show",
  beforeMount(e, t, n, r) {
    zn(t) && kn.beforeMount(e, t, Yl(n), r);
  },
  mounted(e, t, n, r) {
    zn(t) && kn.mounted(e, t, Yl(n), r);
  },
  updated(e, t, n, r) {
    var s;
    const o = ((s = r.dirs) == null ? void 0 : s.some((i) => i.dir === Mi && zn(i))) ?? !1;
    zn(t) ? o ? kn.updated(e, t, n, r) : kn.beforeMount(e, t, dc(n), null) : o && kn.updated(e, {
      ...t,
      value: !0
    }, n, r);
  },
  beforeUnmount(e, t, n, r) {
    zn(t) && kn.beforeUnmount(e, t, n, r);
  },
  getSSRProps(e) {
    return zn(e) && !e.value ? { style: { display: "none" } } : {};
  }
}, Ss = "focusScope.autoFocusOnMount", As = "focusScope.autoFocusOnUnmount", Xl = {
  bubbles: !1,
  cancelable: !0
}, Ys = /* @__PURE__ */ new WeakMap();
function bn(e) {
  var o;
  const t = e == null ? void 0 : e.ownerDocument;
  if (!t) return !1;
  const n = Ys.get(e);
  for (let s = n == null ? void 0 : n.parent; s; s = s.parent) if (s.focusLeftAtUnmount !== void 0) return s.focusLeftAtUnmount;
  let r = t.activeElement;
  for (; (o = r == null ? void 0 : r.shadowRoot) != null && o.activeElement; ) r = r.shadowRoot.activeElement;
  if (!r || r === t.body || r === t.documentElement) return !1;
  for (let s = r; s; s = s.parentElement ?? s.getRootNode().host ?? null) {
    if (s === e) return !1;
    for (let i = Ys.get(s); i; i = i.parent) if (i === n) return !1;
  }
  return !0;
}
function Xs(e, t) {
  let n = t;
  for (; n; ) {
    if (e.contains(n)) return !0;
    n = n.getRootNode().host ?? null;
  }
  return !1;
}
function mm(e, { select: t = !1 } = {}) {
  const n = Fe();
  for (const r of e)
    if (un(r, { select: t }), Fe() !== n) return !0;
}
function gm(e, t = Js(e)) {
  const n = Qs(t, e), r = Qs([...t].reverse(), e);
  return [n, r];
}
function Js(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (r) => {
    const o = r.tagName === "INPUT" && r.type === "hidden";
    return vm(r) || r.hidden || o ? NodeFilter.FILTER_SKIP : r.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  } });
  for (; n.nextNode(); ) t.push(n.currentNode);
  return ym(t, e).sort((r, o) => r.tabIndex === o.tabIndex ? 0 : r.tabIndex === 0 ? 1 : o.tabIndex === 0 ? -1 : r.tabIndex - o.tabIndex);
}
function vm(e) {
  return !!e.disabled || e.matches(":disabled");
}
function tr(e) {
  return (e == null ? void 0 : e.tagName) === "INPUT" && e.type === "radio";
}
function Zs(e, t) {
  return tr(e) && tr(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function ym(e, t) {
  const n = e.filter((o) => tr(o) && o.checked && o.name !== "" && !Ri(o, { upTo: t }));
  if (!n.length) return e;
  const r = Fe();
  return e.filter((o) => !tr(o) || o === r || n.includes(o) || !n.some((s) => Zs(s, o)));
}
function bm(e, t) {
  let n = e.indexOf(t);
  n === -1 && (n = e.findIndex((o) => Zs(o, t)));
  const r = tr(t) ? [t] : [];
  return e.filter((o, s) => !tr(o) || o.name === "" ? s > n : Ri(o, {}) || !o.checked && r.some((i) => Zs(i, o)) ? !1 : (r.push(o), s > n));
}
function Qs(e, t) {
  for (const n of e) if (!Ri(n, { upTo: t })) return n;
}
function Ri(e, { upTo: t }) {
  if (getComputedStyle(e).visibility === "hidden") return !0;
  for (; e; ) {
    if (t !== void 0 && e === t) return !1;
    if (getComputedStyle(e).display === "none") return !0;
    e = e.parentElement;
  }
  return !1;
}
function wm(e) {
  return e instanceof HTMLInputElement && "select" in e;
}
function un(e, { select: t = !1 } = {}) {
  if (e && e.focus) {
    const n = Fe();
    e.focus({ preventScroll: !0 }), e !== n && wm(e) && t && e.select();
  }
}
const Lt = /* @__PURE__ */ hn({
  layersRoot: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set()
}), _m = "dismissableLayer.pointerDownOutside", xm = "dismissableLayer.focusOutside";
function Cm(e) {
  var n;
  if (typeof e != "object" || e === null) return !1;
  const t = (n = e.ownerDocument) == null ? void 0 : n.defaultView;
  return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function pc(e, t) {
  if (!Cm(t)) return !1;
  if (e.contains(t)) return !0;
  const n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
  if (r != null && r.hasAttribute("data-editable-root") && (n != null && n.hasAttribute("data-editable-root")) && ![...Lt.layersRoot].some((i) => i.contains(t) && !i.contains(e)))
    return !1;
  const o = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
  return !!(n && (r === n || o.indexOf(r) < o.indexOf(n)));
}
function Sm(e, t, n = !0, r = () => !0) {
  const o = /* @__PURE__ */ U(!1), s = /* @__PURE__ */ U(() => {
  }), i = /* @__PURE__ */ new WeakMap();
  let l = !1, a = [], u = () => {
  };
  function c() {
    l = !1, u();
    const d = a;
    a = [], d.forEach((p) => p());
  }
  function f(d) {
    l ? a.push(d) : d();
  }
  return gn((d) => {
    var b;
    if (!rt || !Pe(n)) return;
    const p = ((b = t == null ? void 0 : t.value) == null ? void 0 : b.ownerDocument) ?? globalThis.document, h = () => c(), m = (w) => {
      l && c(), i.set(w, r());
    }, v = async (w) => {
      const x = w.target;
      if (!(!(t != null && t.value) || !x)) {
        if (!(i.get(w) ?? r())) {
          p.removeEventListener("click", s.value), o.value = !1;
          return;
        }
        if (pc(t.value, x)) {
          p.removeEventListener("click", s.value), o.value = !1;
          return;
        }
        if (w.target && !o.value) {
          let D = function() {
            Wu(_m, e, O);
          };
          const O = { originalEvent: w };
          if (w.pointerType === "touch") {
            p.removeEventListener("click", s.value), s.value = () => {
              D(), c();
            }, p.addEventListener("click", s.value, { once: !0 }), l = !0, u();
            let E;
            const C = () => {
              window.clearTimeout(E), E = window.setTimeout(c);
            };
            p.addEventListener("click", C, !0), u = () => {
              window.clearTimeout(E), p.removeEventListener("click", C, !0), u = () => {
              };
            };
          } else D();
        } else p.removeEventListener("click", s.value);
        o.value = !1;
      }
    }, _ = window.setTimeout(() => {
      p.addEventListener("pointerdown", m, !0), p.addEventListener("pointerdown", v), p.addEventListener("pointercancel", h, !0);
    }, 0);
    d(() => {
      window.clearTimeout(_), p.removeEventListener("pointerdown", m, !0), p.removeEventListener("pointerdown", v), p.removeEventListener("pointercancel", h, !0), p.removeEventListener("click", s.value), l = !1, a = [], u();
    });
  }), {
    onPointerDownCapture: () => {
      Pe(n) && (o.value = !0);
    },
    runAfterTouchPress: f
  };
}
function Am(e, t, n = !0) {
  const r = /* @__PURE__ */ U(!1);
  return gn((o) => {
    var l;
    if (!rt || !Pe(n)) return;
    const s = ((l = t == null ? void 0 : t.value) == null ? void 0 : l.ownerDocument) ?? globalThis.document, i = async (a) => {
      if (!(t != null && t.value)) return;
      await $e(), await $e();
      const u = a.target;
      !t.value || !u || pc(t.value, u) || a.target && !r.value && Wu(xm, e, { originalEvent: a });
    };
    s.addEventListener("focusin", i), o(() => s.removeEventListener("focusin", i));
  }), {
    onFocusCapture: () => {
      Pe(n) && (r.value = !0);
    },
    onBlurCapture: () => {
      Pe(n) && (r.value = !1);
    }
  };
}
let uo, Es = () => {
};
function Em(e) {
  Es();
  const t = e.currentTarget;
  if (!rt || !t || e.button !== 0) return;
  const n = t.ownerDocument;
  let r;
  function o() {
    s(), r = window.setTimeout(i);
  }
  function s() {
    n.removeEventListener("click", o, !0), n.removeEventListener("pointercancel", o, !0), n.removeEventListener("pointerdown", i, !0);
  }
  function i() {
    window.clearTimeout(r), s(), uo === t && (uo = void 0), Es = () => {
    };
  }
  n.addEventListener("click", o, !0), n.addEventListener("pointercancel", o, !0), n.addEventListener("pointerdown", i, !0), uo = t, Es = i;
}
function Om(e) {
  return !!e && uo === e;
}
var Tm = /* @__PURE__ */ ae({
  __name: "DismissableLayer",
  props: {
    disableOutsidePointerEvents: {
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
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    },
    exiting: {
      type: Boolean,
      required: !1,
      default: !1
    }
  },
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "dismiss"
  ],
  setup(e, { emit: t }) {
    const n = e, r = t, o = j(() => n.present && !n.exiting), { forwardRef: s, currentElement: i } = Re(), l = j(() => {
      var h;
      return ((h = i.value) == null ? void 0 : h.ownerDocument) ?? globalThis.document;
    }), a = j(() => Lt.layersRoot), u = j(() => i.value ? Array.from(a.value).indexOf(i.value) : -1), c = j(() => Lt.layersWithOutsidePointerEventsDisabled.size > 0), f = j(() => {
      const h = Array.from(a.value), [m] = h.filter((_) => Lt.layersWithOutsidePointerEventsDisabled.has(_)).slice(-1), v = h.indexOf(m);
      return u.value >= v;
    }), d = Sm(async (h) => {
      const m = [...Lt.branches].some((v) => v == null ? void 0 : v.contains(h.target));
      !o.value || m || (r("pointerDownOutside", h), r("interactOutside", h), await $e(), h.defaultPrevented || r("dismiss"));
    }, i, () => o.value, () => f.value), p = Am((h) => d.runAfterTouchPress(() => {
      const m = [...Lt.branches].some((v) => v == null ? void 0 : v.contains(h.target));
      !o.value || m || (r("focusOutside", h), r("interactOutside", h), h.defaultPrevented || r("dismiss"));
    }), i);
    return Th("Escape", (h) => {
      !o.value || !(u.value === a.value.size - 1) || (r("escapeKeyDown", h), h.defaultPrevented || r("dismiss"));
    }, { target: () => {
      var h;
      return ((h = l.value) == null ? void 0 : h.defaultView) ?? globalThis.window;
    } }), de([
      i,
      () => n.disableOutsidePointerEvents,
      () => n.present
    ], ([h, m, v], _, b) => {
      if (!(!h || !v) && m) {
        const w = h.ownerDocument;
        Ju(w, h), Lt.layersWithOutsidePointerEventsDisabled.add(h), b(() => {
          Lt.layersWithOutsidePointerEventsDisabled.delete(h), Zu(w, h);
        });
      }
    }, { immediate: !0 }), de([i, o], ([h, m], v, _) => {
      !h || !m || (a.value.add(h), _(() => {
        a.value.delete(h);
      }));
    }, { immediate: !0 }), gn((h) => {
      h(() => {
        i.value && (a.value.delete(i.value), Lt.layersWithOutsidePointerEventsDisabled.delete(i.value));
      });
    }), (h, m) => (Q(), se(S(Ze), {
      ref: S(s),
      "as-child": e.asChild,
      as: e.as,
      "data-dismissable-layer": "",
      style: rr({ pointerEvents: c.value ? f.value ? "auto" : "none" : void 0 }),
      onFocusCapture: S(p).onFocusCapture,
      onBlurCapture: S(p).onBlurCapture,
      onPointerdownCapture: S(d).onPointerDownCapture
    }, {
      default: te(() => [ce(h.$slots, "default")]),
      _: 3
    }, 8, [
      "as-child",
      "as",
      "style",
      "onFocusCapture",
      "onBlurCapture",
      "onPointerdownCapture"
    ]));
  }
}), hc = Tm;
const Pm = /* @__PURE__ */ mh(() => /* @__PURE__ */ U([]));
function km() {
  const e = Pm();
  return {
    add(t) {
      const n = e.value[0];
      t !== n && (n == null || n.pause()), e.value = Jl(e.value, t), e.value.unshift(t), t.resume();
    },
    remove(t) {
      var n;
      e.value = Jl(e.value, t), (n = e.value[0]) == null || n.resume();
    }
  };
}
function Jl(e, t) {
  const n = [...e], r = n.indexOf(t);
  return r !== -1 && n.splice(r, 1), n;
}
const Zl = Symbol("FocusScopeNode");
var Mm = /* @__PURE__ */ ae({
  __name: "FocusScope",
  props: {
    loop: {
      type: Boolean,
      required: !1,
      default: !1
    },
    trapped: {
      type: Boolean,
      required: !1,
      default: !1
    },
    present: {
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
    }
  },
  emits: ["mountAutoFocus", "unmountAutoFocus"],
  setup(e, { emit: t }) {
    const n = e, r = t, { currentRef: o, currentElement: s } = Re(), i = /* @__PURE__ */ U(null), l = km(), a = { parent: pn(Zl, void 0) };
    or(Zl, a), de(s, (p) => {
      p && Ys.set(p, a);
    }, { immediate: !0 });
    const u = /* @__PURE__ */ hn({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1, c();
      }
    });
    function c() {
      const p = s.value, h = i.value;
      if (!n.trapped || u.paused || !p || h === null) return;
      const m = Fe();
      if (m && Xs(p, m)) {
        i.value = m;
        return;
      }
      p.contains(h) || un(p);
    }
    gn((p) => {
      if (!rt) return;
      const h = s.value;
      if (!n.trapped) return;
      const m = (h == null ? void 0 : h.ownerDocument) ?? document, v = h ? h.getRootNode() : m;
      function _(D) {
        if (u.paused || !h) return;
        const E = D.target;
        h.contains(E) ? i.value = E : un(i.value, { select: !0 });
      }
      function b(D) {
        if (u.paused || !h) return;
        const E = D.relatedTarget;
        E !== null && (h.contains(E) || un(i.value, { select: !0 }));
      }
      function w(D) {
        D.some((E) => E.removedNodes.length > 0) && c();
      }
      function x(D) {
        if (u.paused || !h) return;
        const E = D.composedPath()[0];
        Xs(h, E) || un(i.value, { select: !0 });
      }
      v.addEventListener("focusin", _), v.addEventListener("focusout", b), v !== m && m.addEventListener("focusin", x);
      const O = new MutationObserver(w);
      h && O.observe(h, {
        childList: !0,
        subtree: !0
      }), p(() => {
        v.removeEventListener("focusin", _), v.removeEventListener("focusout", b), v !== m && m.removeEventListener("focusin", x), O.disconnect();
      });
    });
    function f(p, h) {
      const m = new CustomEvent(Ss, Xl), v = (_) => r("mountAutoFocus", _);
      p.addEventListener(Ss, v), p.dispatchEvent(m), p.removeEventListener(Ss, v), m.defaultPrevented || (mm(Js(p), { select: !0 }), Fe() === h && un(p));
    }
    gn(async (p) => {
      const h = s.value;
      let m = !1;
      if (p(() => {
        m = !0;
      }), await $e(), !h || m) return;
      n.present !== !1 && l.add(u);
      const v = Fe();
      !h.contains(v) && n.present !== !1 && f(h, v), p(() => {
        const b = new CustomEvent(As, Xl), w = (x) => {
          r("unmountAutoFocus", x);
        };
        h.addEventListener(As, w), a.focusLeftAtUnmount = bn(h), h.dispatchEvent(b), h.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
          !b.defaultPrevented && !bn(h) && un(v ?? document.body, { select: !0 }), h.removeEventListener(As, w), l.remove(u), h.removeAttribute("data-focus-scope-unmounting"), a.focusLeftAtUnmount = void 0;
        }, 0);
      });
    }), de(() => n.present, async (p, h) => {
      if (!rt) return;
      if (p === !1 && h === !0) {
        l.remove(u);
        return;
      }
      if (p !== !0 || h !== !1) return;
      l.add(u), await $e();
      const m = s.value;
      if (!m) return;
      const v = Fe();
      m.contains(v) || f(m, v);
    });
    function d(p) {
      if (!n.loop && !n.trapped || u.paused) return;
      const h = p.key === "Tab" && !p.altKey && !p.ctrlKey && !p.metaKey, m = Fe();
      if (h && m) {
        const v = p.currentTarget, _ = Js(v), [b, w] = gm(v, _);
        if (!(b && w))
          m === v && p.preventDefault();
        else {
          const O = p.shiftKey ? [..._].reverse() : _;
          Qs(bm(O, m), v) || (p.preventDefault(), n.loop && un(p.shiftKey ? w : b, { select: !0 }));
        }
      }
    }
    return (p, h) => (Q(), se(S(Ze), {
      ref_key: "currentRef",
      ref: o,
      tabindex: "-1",
      "as-child": e.asChild,
      as: e.as,
      onKeydown: d
    }, {
      default: te(() => [ce(p.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"]));
  }
}), mc = Mm;
const Rm = "menu.itemSelect", ei = ["Enter", " "], Im = [
  "ArrowDown",
  "PageUp",
  "Home"
], gc = [
  "ArrowUp",
  "PageDown",
  "End"
], Dm = [...Im, ...gc], Fm = [
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End"
];
[...ei], [...ei];
function vc(e) {
  return e ? "open" : "closed";
}
function qm(e) {
  const { onEntryFocus: t, onEntryFocusOnce: n, ...r } = e;
  return r;
}
function Lm(e) {
  const t = Fe();
  for (const n of e)
    if (n === t || (n.focus(), Fe() !== t)) return;
}
function Nm(e, t) {
  const { x: n, y: r } = e;
  let o = !1;
  for (let s = 0, i = t.length - 1; s < t.length; i = s++) {
    const l = t[s].x, a = t[s].y, u = t[i].x, c = t[i].y;
    a > r != c > r && n < (u - l) * (r - a) / (c - a) + l && (o = !o);
  }
  return o;
}
function Bm(e, t) {
  if (!t) return !1;
  const n = {
    x: e.clientX,
    y: e.clientY
  };
  return Nm(n, t);
}
function Ao(e) {
  return e.pointerType === "mouse";
}
const Ii = /* @__PURE__ */ new WeakMap(), ti = /* @__PURE__ */ new WeakSet();
function Eb(e, t) {
  Ii.set(e, t), ti.add(e), setTimeout(() => ti.delete(e));
}
function $m(e, t) {
  if (ti.delete(e)) return;
  const n = Fe();
  n && t && Xs(t, n) || Ii.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function yc(e) {
  return Ii.get(e) ?? void 0;
}
function Eo(e) {
  return [yc(e), e.triggerElement.value].find((t) => t == null ? void 0 : t.isConnected);
}
var jm = /* @__PURE__ */ ae({
  __name: "DialogContentImpl",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
    present: {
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
    const n = e, r = t, o = It(), { forwardRef: s, currentElement: i } = Re();
    return uc(o, i), cc(o, i), o.titleId || (o.titleId = So(void 0, "reka-dialog-title")), o.descriptionId || (o.descriptionId = So(void 0, "reka-dialog-description")), at(() => {
      o.contentElement = i;
    }), de(o.open, (l) => {
      l && rt && $m(o, i.value);
    }, {
      immediate: !0,
      flush: "sync"
    }), Uo(() => {
      o.contentElement === i && (o.contentElement = /* @__PURE__ */ zt());
    }), (l, a) => (Q(), se(S(mc), {
      "as-child": "",
      loop: "",
      trapped: n.trapFocus,
      present: n.present,
      onMountAutoFocus: a[5] || (a[5] = (u) => r("openAutoFocus", u)),
      onUnmountAutoFocus: a[6] || (a[6] = (u) => r("closeAutoFocus", u))
    }, {
      default: te(() => [Se(S(hc), Me({
        id: S(o).contentId,
        ref: S(s),
        as: e.as,
        "as-child": e.asChild,
        present: S(o).open.value && n.present,
        "disable-outside-pointer-events": e.disableOutsidePointerEvents,
        role: "dialog",
        "aria-describedby": S(o).descriptionId,
        "aria-labelledby": S(o).titleId,
        "data-state": S(vc)(S(o).open.value),
        "data-nested-dialog-open": S(o).nestedOpenDialogCount.value > 0 ? "" : void 0,
        style: { "--nested-dialogs": S(o).nestedOpenDialogCount.value }
      }, l.$attrs, {
        onDismiss: a[0] || (a[0] = (u) => S(o).onOpenChange(!1)),
        onEscapeKeyDown: a[1] || (a[1] = (u) => r("escapeKeyDown", u)),
        onFocusOutside: a[2] || (a[2] = (u) => r("focusOutside", u)),
        onInteractOutside: a[3] || (a[3] = (u) => r("interactOutside", u)),
        onPointerDownOutside: a[4] || (a[4] = (u) => r("pointerDownOutside", u))
      }), {
        default: te(() => [ce(l.$slots, "default")]),
        _: 3
      }, 16, [
        "id",
        "as",
        "as-child",
        "present",
        "disable-outside-pointer-events",
        "aria-describedby",
        "aria-labelledby",
        "data-state",
        "data-nested-dialog-open",
        "style"
      ])]),
      _: 3
    }, 8, ["trapped", "present"]));
  }
}), bc = jm, Vm = /* @__PURE__ */ ae({
  __name: "DialogContentModal",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
    present: {
      type: Boolean,
      required: !0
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
    const n = e, r = t, o = It(), s = Ti(!1);
    de([
      () => n.present,
      o.overlayPresent,
      o.open
    ], ([f, d, p]) => {
      f ? d ? s.value = !0 : p && (s.value = !1) : s.value = !1;
    }, {
      immediate: !0,
      flush: "post"
    });
    const i = Vr(r), { forwardRef: l, currentElement: a } = Re(), u = j(() => o.open.value && n.present ? a.value : void 0);
    nc(u);
    const c = j(() => {
      const { present: f, ...d } = n;
      return d;
    });
    return de(() => n.present, (f, d) => {
      var p;
      !f && d && !bn(o.contentElement.value ?? null) && ((p = Eo(o)) == null || p.focus());
    }), (f, d) => (Q(), se(bc, Me({
      ...c.value,
      ...S(i)
    }, {
      ref: S(l),
      present: e.present,
      "trap-focus": S(o).open.value,
      "disable-outside-pointer-events": n.disableOutsidePointerEvents,
      onCloseAutoFocus: d[0] || (d[0] = (p) => {
        var h;
        p.defaultPrevented || (p.preventDefault(), S(bn)(p.target) || (h = S(Eo)(S(o))) == null || h.focus());
      }),
      onPointerDownOutside: d[1] || (d[1] = (p) => {
        const h = p.detail.originalEvent, m = h.button === 0 && h.ctrlKey === !0;
        (h.button === 2 || m) && p.preventDefault();
      }),
      onFocusOutside: d[2] || (d[2] = (p) => {
        p.preventDefault();
      })
    }), {
      default: te(() => [ce(f.$slots, "default")]),
      _: 3
    }, 16, [
      "present",
      "trap-focus",
      "disable-outside-pointer-events"
    ]));
  }
}), zm = Vm, Hm = /* @__PURE__ */ ae({
  __name: "DialogContentNonModal",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
    present: {
      type: Boolean,
      required: !0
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
    const n = e, o = Vr(t);
    Re();
    const s = It(), i = /* @__PURE__ */ U(!1), l = /* @__PURE__ */ U(!1), a = j(() => {
      const { present: u, ...c } = n;
      return c;
    });
    return de(() => n.present, (u, c) => {
      var f;
      !u && c && (!i.value && !bn(s.contentElement.value ?? null) && ((f = Eo(s)) == null || f.focus()), i.value = !1, l.value = !1);
    }), (u, c) => (Q(), se(bc, Me({
      ...a.value,
      ...S(o)
    }, {
      present: e.present,
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      onCloseAutoFocus: c[0] || (c[0] = (f) => {
        var d;
        f.defaultPrevented || (!i.value && !S(bn)(f.target) && ((d = S(Eo)(S(s))) == null || d.focus()), f.preventDefault()), i.value = !1, l.value = !1;
      }),
      onInteractOutside: c[1] || (c[1] = (f) => {
        f.defaultPrevented || (i.value = !0, f.detail.originalEvent.type === "pointerdown" && (l.value = !0));
        const d = f.target;
        [S(s).triggerElement.value, S(yc)(S(s))].some((h) => h == null ? void 0 : h.contains(d)) && f.preventDefault(), f.detail.originalEvent.type === "focusin" && l.value && f.preventDefault();
      })
    }), {
      default: te(() => [ce(u.$slots, "default")]),
      _: 3
    }, 16, ["present"]));
  }
}), Um = Hm, Wm = /* @__PURE__ */ ae({
  __name: "DialogContent",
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
    const n = e, r = t, o = It(), s = Vr(r), { forwardRef: i } = Re(), l = j(() => n.forceMount || !o.unmountOnHide.value), a = j(() => !n.forceMount && !o.unmountOnHide.value), u = j(() => a.value ? "kept" : null), c = j(() => o.modal.value ? zm : Um);
    return (f, d) => (Q(), se(S(ki), {
      present: S(o).open.value,
      "force-mount": l.value
    }, {
      default: te(({ present: p }) => [mi((Q(), se(cu(c.value), Me({
        ref: S(i),
        present: l.value ? p : !0
      }, {
        ...n,
        ...S(s),
        ...f.$attrs
      }), {
        default: te(() => [ce(f.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[
        S(Mi),
        a.value ? p : !0,
        u.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), Ob = Wm, Km = /* @__PURE__ */ ae({
  __name: "DialogDescription",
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
    Re();
    const n = It();
    return sc(n, "descriptionId"), (r, o) => (Q(), se(S(Ze), Me(t, { id: S(n).descriptionId }), {
      default: te(() => [ce(r.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), Gm = Km, Ym = /* @__PURE__ */ ae({
  __name: "DialogOverlayImpl",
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
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  setup(e) {
    const t = e, n = It(), r = Ti(t.present);
    return de(() => t.present, (o) => r.value = o), de(() => t.present || n.open.value, (o) => n.overlayPresent.value = o, { immediate: !0 }), lt(() => n.overlayPresent.value = !1), Re(), (o, s) => (Q(), se(S(Ze), {
      as: e.as,
      "as-child": e.asChild,
      "data-state": S(n).open.value ? "open" : "closed",
      style: { "pointer-events": "auto" },
      onPointerdown: s[0] || (s[0] = Hu(() => {
      }, [
        "left",
        "self",
        "prevent"
      ]))
    }, {
      default: te(() => [ce(o.$slots, "default")]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "data-state"
    ]));
  }
}), Xm = Ym, Jm = /* @__PURE__ */ ae({
  __name: "DialogOverlay",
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
    const t = e, n = It(), { forwardRef: r } = Re(), o = j(() => t.forceMount || !n.unmountOnHide.value);
    return (s, i) => {
      var l;
      return (l = S(n)) != null && l.modal.value ? (Q(), se(S(ki), {
        key: 0,
        present: S(n).open.value,
        "force-mount": o.value
      }, {
        default: te(({ present: a }) => [mi(Se(Xm, Me(s.$attrs, {
          ref: S(r),
          as: e.as,
          "as-child": e.asChild,
          present: o.value ? a : !0
        }), {
          default: te(() => [ce(s.$slots, "default")]),
          _: 3
        }, 16, [
          "as",
          "as-child",
          "present"
        ]), [[kn, e.forceMount || S(n).unmountOnHide.value || a]])]),
        _: 3
      }, 8, ["present", "force-mount"])) : Si("v-if", !0);
    };
  }
}), Tb = Jm, Zm = /* @__PURE__ */ ae({
  __name: "Teleport",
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
    const t = e, n = jr({}), r = j(() => {
      var s;
      return t.to ?? ((s = n.teleportTo) == null ? void 0 : s.value) ?? "body";
    }), o = /* @__PURE__ */ Gu();
    return Pi("portal", t, t), (s, i) => S(o) || e.forceMount ? (Q(), se(cd, {
      key: 0,
      to: r.value,
      disabled: e.disabled,
      defer: e.defer
    }, [ce(s.$slots, "default")], 8, [
      "to",
      "disabled",
      "defer"
    ])) : Si("v-if", !0);
  }
}), wc = Zm, Qm = /* @__PURE__ */ ae({
  __name: "DialogPortal",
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
    return (n, r) => (Q(), se(S(wc), Lo(Br(t)), {
      default: te(() => [ce(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Pb = Qm, eg = /* @__PURE__ */ ae({
  __name: "DialogTitle",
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
    const t = e, n = It();
    return sc(n, "titleId"), Re(), (r, o) => (Q(), se(S(Ze), Me(t, { id: S(n).titleId }), {
      default: te(() => [ce(r.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), tg = eg;
const ts = "data-reka-collection-item", _c = `[${ts}]`, ni = "data-disabled";
function ng(e) {
  return e.getAttribute(ni) !== "";
}
function rg(e) {
  for (let t = 0; t < e.length; t++) {
    const n = e[t];
    if (n.nodeType === 1 && (n.hasAttribute(ts) || n.querySelector(_c))) return !0;
  }
  return !1;
}
function og(e) {
  for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
  return !1;
}
let Ql, to = !1;
function sg(e) {
  const t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
  if (t !== Ql && (Ql = t, to = !1, t))
    try {
      const n = e.ownerDocument, r = n.createElement("div"), o = new t(() => {
      });
      o.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
      const s = o.takeRecords();
      o.disconnect(), to = s.length === 1 && s[0].addedNodes.length === 1;
    } catch {
      to = !1;
    }
  return to ? t : void 0;
}
function ig(e, t) {
  let n = null, r = [], o = null, s = !1, i = null, l, a = null;
  function u() {
    n = null, o = null, r = [];
  }
  function c() {
    if (u(), a) {
      try {
        i.disconnect();
      } catch {
      }
      a = null;
    }
  }
  function f(m) {
    for (let v = 0; v < m.length; v++) {
      const _ = m[v];
      if (_.type === "attributes") {
        if (_.attributeName === ni) {
          o = null;
          continue;
        }
      } else if (!rg(_.addedNodes) && !og(_.removedNodes)) continue;
      u();
      return;
    }
  }
  function d(m) {
    const v = /* @__PURE__ */ pe(e.value), _ = m.querySelectorAll(_c), b = [];
    for (let w = 0; w < _.length; w++) v.has(_[w]) && b.push(_[w]);
    if (s = b.length === v.size, s) r = b;
    else {
      const w = new Set(b);
      r = [];
      for (const x of v.keys()) w.has(x) || r.push(x);
      for (let x = 0; x < b.length; x++) r.push(b[x]);
    }
    n = r.map((w) => /* @__PURE__ */ hn(v.get(w))), o = null;
  }
  function p() {
    const m = [];
    for (let v = 0; v < r.length; v++) ng(r[v]) && m.push(n[v]);
    return m;
  }
  function h(m = !1) {
    const v = t.value;
    if (!v)
      return a && c(), [];
    const _ = e.value.size, b = sg(v);
    if (!b) {
      a && c(), d(v);
      const w = m ? n : p();
      return u(), w;
    }
    if (a !== v || l !== b)
      c(), l !== b && (i = new b(f), l = b), i.observe(v, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [ts, ni]
      }), a = v;
    else {
      const w = i.takeRecords();
      w.length && f(w);
    }
    return (!n || n.length !== _) && d(v), m ? n.slice() : s ? (o ?? (o = p())).slice() : p();
  }
  return {
    getItems: h,
    invalidate: u,
    reset: c
  };
}
function xc() {
  const e = /* @__PURE__ */ U(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ U(), n = ig(e, t), r = (u, c = !1) => {
    if (!t.value) return;
    const f = e.value.get(u);
    return f && (c || f.ref.dataset.disabled !== "") ? f : void 0;
  }, o = /* @__PURE__ */ ae({
    name: "CollectionSlot",
    inheritAttrs: !1,
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: d, currentElement: p } = Gs();
      return de(p, () => {
        t.value = p.value, n.reset();
      }), lt(() => {
        t.value === p.value && (t.value = void 0, n.reset());
      }), () => Xt(Gl, {
        ref: d,
        ...f
      }, c);
    }
  });
  function s(u, c) {
    let f;
    function d() {
      f && (e.value.delete(f), n.invalidate(), f = void 0);
    }
    function p() {
      const h = u.value ?? void 0;
      h !== f && (d(), h && (f = Ds(h), e.value.set(f, {
        ref: h,
        get value() {
          return c();
        }
      }), n.invalidate()));
    }
    at(p), Ln(p), lt(d);
  }
  const i = /* @__PURE__ */ ae({
    name: "CollectionItem",
    inheritAttrs: !1,
    props: { value: { validator: () => !0 } },
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: d, currentElement: p } = Gs();
      return gn((h) => {
        if (p.value) {
          const m = Ds(p.value);
          e.value.set(m, {
            ref: p.value,
            value: u.value
          }), n.invalidate(), h(() => {
            e.value.delete(m), n.invalidate();
          });
        }
      }), () => Xt(Gl, {
        ...f,
        [ts]: "",
        ref: d
      }, c);
    }
  }), l = j(() => Array.from(e.value.values())), a = j(() => e.value.size);
  return {
    collectionRef: t,
    itemMap: e,
    order: n,
    registerItem: s,
    api: {
      getItems: n.getItems,
      getItem: r,
      reactiveItems: l,
      itemMapSize: a,
      CollectionSlot: o,
      CollectionItem: i
    }
  };
}
function Cc(e) {
  return pn(`${e}CollectionProvider`) ?? xc();
}
function lg(e, t = () => {
}, n = {}) {
  Cc(n.key ?? "").registerItem(e, t);
}
function ag(e = {}) {
  const { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`;
  let o;
  if (n) {
    o = xc(), or(r, o);
    const { order: f } = o;
    Fr(f.reset);
  } else o = Cc(t);
  const { getItems: s, getItem: i, reactiveItems: l, itemMapSize: a, CollectionSlot: u, CollectionItem: c } = o.api;
  return {
    getItems: s,
    getItem: i,
    reactiveItems: l,
    itemMapSize: a,
    CollectionSlot: u,
    CollectionItem: c
  };
}
const ea = /* @__PURE__ */ new Set();
var ug = class {
  constructor(e, t) {
    yt(this, "strong");
    yt(this, "weak");
    /** The raw current key (single) or key set (multiple). */
    yt(this, "current");
    /** Tracked by readers that hold no cell. */
    yt(this, "currentRef");
    yt(this, "activeRef");
    /** Watches the source on first use (see `createKeyedSelector`). */
    yt(this, "pending");
    /** `true` while `update` runs, and the source a call made meanwhile asked for. */
    yt(this, "updating", !1);
    yt(this, "queued");
    this.multiple = e, arguments.length > 1 && this.start(t);
  }
  start(e) {
    this.current = e, this.currentRef = /* @__PURE__ */ zt(e), this.activeRef = /* @__PURE__ */ zt(this.isActive(e));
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
    var t, n;
    return typeof e == "object" || typeof e == "function" ? (t = this.weak) == null ? void 0 : t.get(e) : (n = this.strong) == null ? void 0 : n.get(e);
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
    const n = {
      ref: /* @__PURE__ */ zt(this.matches(this.current, e)),
      holders: 1
    };
    typeof e == "object" || typeof e == "function" ? (this.weak ?? (this.weak = /* @__PURE__ */ new WeakMap())).set(e, n) : (this.strong ?? (this.strong = /* @__PURE__ */ new Map())).set(e, n);
  }
  release(e) {
    const t = this.cell(e);
    !t || --t.holders > 0 || (typeof e == "object" || typeof e == "function" ? this.weak.delete(e) : this.strong.delete(e));
  }
  flip(e, t) {
    if (e == null) return;
    const n = this.cell(e);
    n && (n.ref.value = t);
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
      const n = t ?? ea, r = e ?? ea;
      for (const o of n) r.has(o) || this.flip(o, !1);
      for (const o of r) n.has(o) || this.flip(o, !0);
    } else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
    this.currentRef.value = e, this.activeRef.value = this.isActive(e);
  }
};
function cg(e) {
  return fg(new ug(!1), e);
}
function fg(e, t, n) {
  const r = Dr();
  return e.pending = () => {
    let o = !1;
    const s = () => de(t, (i) => {
      if (!o) {
        o = !0, e.start(i);
        return;
      }
      e.update(i), n == null || n(e.current);
    }, {
      flush: "sync",
      immediate: !0
    });
    r ? r.run(s) : s();
  }, e;
}
var dg = class {
  constructor(e) {
    yt(this, "key");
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
};
function kb(e, t) {
  const n = new dg(e);
  return Dr() && Fr(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
var pg = /* @__PURE__ */ ae({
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
    function n(r) {
      const { name: o } = r;
      return (t.feature === "fully-hidden" || String(r["aria-hidden"]) === "true") && typeof o == "string" && o ? o : void 0;
    }
    return (r, o) => (Q(), se(S(Ze), {
      as: e.as,
      "as-child": e.asChild,
      "aria-label": n(r.$attrs),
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
      default: te(() => [ce(r.$slots, "default")]),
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
}), hg = pg, mg = /* @__PURE__ */ ae({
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
    const t = e, { primitiveElement: n, currentElement: r } = Gs(), o = j(() => t.checked ?? t.value);
    return de(o, (s, i) => {
      if (!r.value) return;
      const l = r.value, a = window.HTMLInputElement.prototype, u = t.checked === void 0 ? "value" : "checked", f = Object.getOwnPropertyDescriptor(a, u).set;
      if (f && s !== i) {
        const d = new Event("input", { bubbles: !0 }), p = new Event("change", { bubbles: !0 });
        f.call(l, s ?? ""), l.dispatchEvent(d), l.dispatchEvent(p);
      }
    }, { flush: "post" }), (s, i) => (Q(), se(hg, Me({
      ref_key: "primitiveElement",
      ref: n
    }, {
      ...t,
      ...s.$attrs
    }, { as: "input" }), null, 16));
  }
}), ta = mg, gg = /* @__PURE__ */ ae({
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
    const t = e, n = j(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = j(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
      name: t.name,
      value: t.value
    }] : typeof t.value == "object" && Array.isArray(t.value) ? t.value.flatMap((o, s) => o !== null && typeof o == "object" ? Object.entries(o).map(([i, l]) => ({
      name: `${t.name}[${s}][${i}]`,
      value: l
    })) : {
      name: `${t.name}[${s}]`,
      value: o
    }) : t.value !== null && typeof t.value == "object" && !Array.isArray(t.value) ? Object.entries(t.value).map(([o, s]) => ({
      name: `${t.name}[${o}]`,
      value: s
    })) : []);
    return (o, s) => (Q(), Vs(Le, null, [Si(" We render single input if it's required "), n.value ? (Q(), se(ta, Me({ key: e.name }, {
      ...t,
      ...o.$attrs
    }, {
      name: e.name,
      value: e.value
    }), null, 16, ["name", "value"])) : (Q(!0), Vs(Le, { key: 1 }, Sd(r.value, (i) => (Q(), se(ta, Me({ key: i.name }, { ref_for: !0 }, {
      ...t,
      ...o.$attrs
    }, {
      name: i.name,
      value: i.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
}), Mb = gg;
const vg = "rovingFocusGroup.onEntryFocus", yg = {
  bubbles: !1,
  cancelable: !0
}, bg = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function wg(e, t) {
  return t !== "rtl" ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
function Rb(e, t, n) {
  const r = wg(e.key, n);
  if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r)))
    return bg[r];
}
function _g(e, t = !1) {
  const n = Fe();
  for (const r of e)
    if (r === n || (r.focus({ preventScroll: t }), Fe() !== n)) return;
}
function Ib(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
const Sc = /* @__PURE__ */ Rt("PopperRoot"), na = /* @__PURE__ */ new Map();
function Ac(e) {
  let t = na.get(e);
  return t || (t = /* @__PURE__ */ Rt(`PopperRoot (${e})`), na.set(e, t)), t;
}
function Ec(e) {
  return (e ? Ac(e) : Sc)[0]();
}
function xg(e, t) {
  Sc[1](e), t && Ac(t)[1](e);
}
var Cg = /* @__PURE__ */ ae({
  __name: "PopperAnchor",
  props: {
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
      required: !1
    },
    scope: {
      type: String,
      required: !1
    }
  },
  setup(e) {
    const t = e, { forwardRef: n, currentElement: r } = Re(), o = Ec(t.scope);
    return nu(() => {
      o.onAnchorChange(t.reference ?? r.value);
    }), (s, i) => (Q(), se(S(Ze), {
      ref: S(n),
      as: e.as,
      "as-child": e.asChild
    }, {
      default: te(() => [ce(s.$slots, "default")]),
      _: 3
    }, 8, ["as", "as-child"]));
  }
}), Sg = Cg;
const [Db, Ag] = /* @__PURE__ */ Rt("PopperContent");
function Eg(e) {
  return e !== null;
}
function Og(e) {
  return {
    name: "transformOrigin",
    options: e,
    fn(t) {
      var _, b, w;
      const { placement: n, rects: r, middlewareData: o } = t, i = ((_ = o.arrow) == null ? void 0 : _.centerOffset) !== 0, l = i ? 0 : e.arrowWidth, a = i ? 0 : e.arrowHeight, [u, c] = ri(n), f = {
        start: e.dir === "rtl" ? "100%" : "0%",
        center: "50%",
        end: e.dir === "rtl" ? "0%" : "100%"
      }[c], d = {
        start: "0%",
        center: "50%",
        end: "100%"
      }[c], p = (((b = o.arrow) == null ? void 0 : b.x) ?? 0) + l / 2, h = (((w = o.arrow) == null ? void 0 : w.y) ?? 0) + a / 2;
      let m = "", v = "";
      return u === "bottom" ? (m = i ? f : `${p}px`, v = `${-a}px`) : u === "top" ? (m = i ? f : `${p}px`, v = `${r.floating.height + a}px`) : u === "right" ? (m = `${-a}px`, v = i ? d : `${h}px`) : u === "left" && (m = `${r.floating.width + a}px`, v = i ? d : `${h}px`), { data: {
        x: m,
        y: v
      } };
    }
  };
}
function ri(e) {
  const [t, n = "center"] = e.split("-");
  return [t, n];
}
const Tg = ["top", "right", "bottom", "left"], wn = Math.min, Wt = Math.max, Oo = Math.round, no = Math.floor, Kt = (e) => ({
  x: e,
  y: e
}), Pg = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function Oc(e, t, n) {
  return Wt(e, wn(t, n));
}
function Zt(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function _n(e) {
  return e.split("-")[0];
}
function sr(e) {
  return e.split("-")[1];
}
function Di(e) {
  return e === "x" ? "y" : "x";
}
function Fi(e) {
  return e === "y" ? "height" : "width";
}
function At(e) {
  const t = e[0];
  return t === "t" || t === "b" ? "y" : "x";
}
function qi(e) {
  return Di(At(e));
}
function kg(e, t, n) {
  n === void 0 && (n = !1);
  const r = sr(e), o = qi(e), s = Fi(o);
  let i = o === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
  return t.reference[s] > t.floating[s] && (i = To(i)), [i, To(i)];
}
function Mg(e) {
  const t = To(e);
  return [oi(e), t, oi(t)];
}
function oi(e) {
  return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
const ra = ["left", "right"], oa = ["right", "left"], Rg = ["top", "bottom"], Ig = ["bottom", "top"];
function Dg(e, t, n) {
  switch (e) {
    case "top":
    case "bottom":
      return n ? t ? oa : ra : t ? ra : oa;
    case "left":
    case "right":
      return t ? Rg : Ig;
    default:
      return [];
  }
}
function Fg(e, t, n, r) {
  const o = sr(e);
  let s = Dg(_n(e), n === "start", r);
  return o && (s = s.map((i) => i + "-" + o), t && (s = s.concat(s.map(oi)))), s;
}
function To(e) {
  const t = _n(e);
  return Pg[t] + e.slice(t.length);
}
function qg(e) {
  var t, n, r, o;
  return {
    top: (t = e.top) != null ? t : 0,
    right: (n = e.right) != null ? n : 0,
    bottom: (r = e.bottom) != null ? r : 0,
    left: (o = e.left) != null ? o : 0
  };
}
function Tc(e) {
  return typeof e != "number" ? qg(e) : {
    top: e,
    right: e,
    bottom: e,
    left: e
  };
}
function Po(e) {
  const {
    x: t,
    y: n,
    width: r,
    height: o
  } = e;
  return {
    width: r,
    height: o,
    top: n,
    left: t,
    right: t + r,
    bottom: n + o,
    x: t,
    y: n
  };
}
function sa(e, t, n) {
  let {
    reference: r,
    floating: o
  } = e;
  const s = At(t), i = qi(t), l = Fi(i), a = _n(t), u = s === "y", c = r.x + r.width / 2 - o.width / 2, f = r.y + r.height / 2 - o.height / 2, d = r[l] / 2 - o[l] / 2;
  let p;
  switch (a) {
    case "top":
      p = {
        x: c,
        y: r.y - o.height
      };
      break;
    case "bottom":
      p = {
        x: c,
        y: r.y + r.height
      };
      break;
    case "right":
      p = {
        x: r.x + r.width,
        y: f
      };
      break;
    case "left":
      p = {
        x: r.x - o.width,
        y: f
      };
      break;
    default:
      p = {
        x: r.x,
        y: r.y
      };
  }
  const h = sr(t);
  return h && (p[i] += d * (h === "end" ? 1 : -1) * (n && u ? -1 : 1)), p;
}
async function Lg(e, t) {
  var n;
  t === void 0 && (t = {});
  const {
    x: r,
    y: o,
    platform: s,
    rects: i,
    elements: l,
    strategy: a
  } = e, {
    boundary: u = "clippingAncestors",
    rootBoundary: c = "viewport",
    elementContext: f = "floating",
    altBoundary: d = !1,
    padding: p = 0
  } = Zt(t, e), h = Tc(p), v = l[d ? f === "floating" ? "reference" : "floating" : f], _ = Po(await s.getClippingRect({
    element: (n = await (s.isElement == null ? void 0 : s.isElement(v))) == null || n ? v : v.contextElement || await (s.getDocumentElement == null ? void 0 : s.getDocumentElement(l.floating)),
    boundary: u,
    rootBoundary: c,
    strategy: a
  })), b = f === "floating" ? {
    x: r,
    y: o,
    width: i.floating.width,
    height: i.floating.height
  } : i.reference, w = await (s.getOffsetParent == null ? void 0 : s.getOffsetParent(l.floating)), x = await (s.isElement == null ? void 0 : s.isElement(w)) && await (s.getScale == null ? void 0 : s.getScale(w)) || {
    x: 1,
    y: 1
  }, O = Po(s.convertOffsetParentRelativeRectToViewportRelativeRect ? await s.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: l,
    rect: b,
    offsetParent: w,
    strategy: a
  }) : b);
  return {
    top: (_.top - O.top + h.top) / x.y,
    bottom: (O.bottom - _.bottom + h.bottom) / x.y,
    left: (_.left - O.left + h.left) / x.x,
    right: (O.right - _.right + h.right) / x.x
  };
}
const Ng = 50, Bg = async (e, t, n) => {
  const {
    placement: r = "bottom",
    strategy: o = "absolute",
    middleware: s = [],
    platform: i
  } = n, l = i.detectOverflow ? i : {
    ...i,
    detectOverflow: Lg
  }, a = await (i.isRTL == null ? void 0 : i.isRTL(t));
  let u = await i.getElementRects({
    reference: e,
    floating: t,
    strategy: o
  }), {
    x: c,
    y: f
  } = sa(u, r, a), d = r, p = 0;
  const h = {};
  for (let m = 0; m < s.length; m++) {
    const v = s[m];
    if (!v)
      continue;
    const {
      name: _,
      fn: b
    } = v, {
      x: w,
      y: x,
      data: O,
      reset: D
    } = await b({
      x: c,
      y: f,
      initialPlacement: r,
      placement: d,
      strategy: o,
      middlewareData: h,
      rects: u,
      platform: l,
      elements: {
        reference: e,
        floating: t
      }
    });
    c = w ?? c, f = x ?? f, h[_] = {
      ...h[_],
      ...O
    }, D && p < Ng && (p++, typeof D == "object" && (D.placement && (d = D.placement), D.rects && (u = D.rects === !0 ? await i.getElementRects({
      reference: e,
      floating: t,
      strategy: o
    }) : D.rects), {
      x: c,
      y: f
    } = sa(u, d, a)), m = -1);
  }
  return {
    x: c,
    y: f,
    placement: d,
    strategy: o,
    middlewareData: h
  };
}, $g = (e) => ({
  name: "arrow",
  options: e,
  async fn(t) {
    const {
      x: n,
      y: r,
      placement: o,
      rects: s,
      platform: i,
      elements: l,
      middlewareData: a
    } = t, {
      element: u,
      padding: c = 0
    } = Zt(e, t) || {};
    if (u == null)
      return {};
    const f = Tc(c), d = {
      x: n,
      y: r
    }, p = qi(o), h = Fi(p), m = await i.getDimensions(u), v = p === "y", _ = v ? "top" : "left", b = v ? "bottom" : "right", w = v ? "clientHeight" : "clientWidth", x = s.reference[h] + s.reference[p] - d[p] - s.floating[h], O = d[p] - s.reference[p], D = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(u));
    let E = D ? D[w] : 0;
    (!E || !await (i.isElement == null ? void 0 : i.isElement(D))) && (E = l.floating[w] || s.floating[h]);
    const C = x / 2 - O / 2, q = E / 2 - m[h] / 2 - 1, W = wn(f[_], q), X = wn(f[b], q), I = E - m[h] - X, ne = E / 2 - m[h] / 2 + C, ie = Oc(W, ne, I), ve = !a.arrow && sr(o) != null && ne !== ie && s.reference[h] / 2 - (ne < W ? W : X) - m[h] / 2 < 0, J = ve ? ne < W ? ne - W : ne - I : 0;
    return {
      [p]: d[p] + J,
      data: {
        [p]: ie,
        centerOffset: ne - ie - J,
        ...ve && {
          alignmentOffset: J
        }
      },
      reset: ve
    };
  }
}), jg = function(e) {
  return e === void 0 && (e = {}), {
    name: "flip",
    options: e,
    async fn(t) {
      var n, r;
      const {
        placement: o,
        middlewareData: s,
        rects: i,
        initialPlacement: l,
        platform: a,
        elements: u
      } = t, {
        mainAxis: c = !0,
        crossAxis: f = !0,
        fallbackPlacements: d,
        fallbackStrategy: p = "bestFit",
        fallbackAxisSideDirection: h = "none",
        flipAlignment: m = !0,
        ...v
      } = Zt(e, t);
      if ((n = s.arrow) != null && n.alignmentOffset)
        return {};
      const _ = _n(o), b = At(l), w = _n(l) === l, x = await (a.isRTL == null ? void 0 : a.isRTL(u.floating)), O = d || (w || !m ? [To(l)] : Mg(l)), D = h !== "none";
      !d && D && O.push(...Fg(l, m, h, x));
      const E = [l, ...O], C = await a.detectOverflow(t, v), q = [];
      let W = ((r = s.flip) == null ? void 0 : r.overflows) || [];
      if (c && q.push(C[_]), f) {
        const ie = kg(o, i, x);
        q.push(C[ie[0]], C[ie[1]]);
      }
      if (W = [...W, {
        placement: o,
        overflows: q
      }], !q.every((ie) => ie <= 0)) {
        var X, I;
        const ie = (((X = s.flip) == null ? void 0 : X.index) || 0) + 1, ve = E[ie];
        if (ve && (!(f === "alignment" ? b !== At(ve) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        W.every((re) => At(re.placement) === b ? re.overflows[0] > 0 : !0)))
          return {
            data: {
              index: ie,
              overflows: W
            },
            reset: {
              placement: ve
            }
          };
        let J = (I = W.filter((le) => le.overflows[0] <= 0).sort((le, re) => le.overflows[1] - re.overflows[1])[0]) == null ? void 0 : I.placement;
        if (!J)
          switch (p) {
            case "bestFit": {
              var ne;
              const le = (ne = W.filter((re) => {
                if (D) {
                  const Ee = At(re.placement);
                  return Ee === b || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  Ee === "y";
                }
                return !0;
              }).map((re) => [re.placement, re.overflows.filter((Ee) => Ee > 0).reduce((Ee, F) => Ee + F, 0)]).sort((re, Ee) => re[1] - Ee[1])[0]) == null ? void 0 : ne[0];
              le && (J = le);
              break;
            }
            case "initialPlacement":
              J = l;
              break;
          }
        if (o !== J)
          return {
            reset: {
              placement: J
            }
          };
      }
      return {};
    }
  };
};
function ia(e, t) {
  return {
    top: e.top - t.height,
    right: e.right - t.width,
    bottom: e.bottom - t.height,
    left: e.left - t.width
  };
}
function la(e) {
  return Tg.some((t) => e[t] >= 0);
}
const Vg = function(e) {
  return e === void 0 && (e = {}), {
    name: "hide",
    options: e,
    async fn(t) {
      const {
        rects: n,
        platform: r
      } = t, {
        strategy: o = "referenceHidden",
        ...s
      } = Zt(e, t);
      switch (o) {
        case "referenceHidden": {
          const i = await r.detectOverflow(t, {
            ...s,
            elementContext: "reference"
          }), l = ia(i, n.reference);
          return {
            data: {
              referenceHiddenOffsets: l,
              referenceHidden: la(l)
            }
          };
        }
        case "escaped": {
          const i = await r.detectOverflow(t, {
            ...s,
            altBoundary: !0
          }), l = ia(i, n.floating);
          return {
            data: {
              escapedOffsets: l,
              escaped: la(l)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, Pc = /* @__PURE__ */ new Set(["left", "top"]);
async function zg(e, t) {
  const {
    placement: n,
    platform: r,
    elements: o
  } = e, s = await (r.isRTL == null ? void 0 : r.isRTL(o.floating)), i = _n(n), l = sr(n), a = At(n) === "y", u = Pc.has(i) ? -1 : 1, c = s && a ? -1 : 1, f = Zt(t, e);
  let {
    mainAxis: d,
    crossAxis: p,
    alignmentAxis: h
  } = typeof f == "number" ? {
    mainAxis: f,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: f.mainAxis || 0,
    crossAxis: f.crossAxis || 0,
    alignmentAxis: f.alignmentAxis
  };
  return l && typeof h == "number" && (p = l === "end" ? h * -1 : h), a ? {
    x: p * c,
    y: d * u
  } : {
    x: d * u,
    y: p * c
  };
}
const Hg = function(e) {
  return e === void 0 && (e = 0), {
    name: "offset",
    options: e,
    async fn(t) {
      var n, r;
      const {
        x: o,
        y: s,
        placement: i,
        middlewareData: l
      } = t, a = await zg(t, e);
      return i === ((n = l.offset) == null ? void 0 : n.placement) && (r = l.arrow) != null && r.alignmentOffset ? {} : {
        x: o + a.x,
        y: s + a.y,
        data: {
          ...a,
          placement: i
        }
      };
    }
  };
}, Ug = function(e) {
  return e === void 0 && (e = {}), {
    name: "shift",
    options: e,
    async fn(t) {
      const {
        x: n,
        y: r,
        placement: o,
        platform: s
      } = t, {
        mainAxis: i = !0,
        crossAxis: l = !1,
        limiter: a = {
          fn: (b) => {
            let {
              x: w,
              y: x
            } = b;
            return {
              x: w,
              y: x
            };
          }
        },
        ...u
      } = Zt(e, t), c = {
        x: n,
        y: r
      }, f = await s.detectOverflow(t, u), d = At(o), p = Di(d);
      let h = c[p], m = c[d];
      const v = (b, w) => Oc(w + f[b === "y" ? "top" : "left"], w, w - f[b === "y" ? "bottom" : "right"]);
      i && (h = v(p, h)), l && (m = v(d, m));
      const _ = a.fn({
        ...t,
        [p]: h,
        [d]: m
      });
      return {
        ..._,
        data: {
          x: _.x - n,
          y: _.y - r,
          enabled: {
            [p]: i,
            [d]: l
          }
        }
      };
    }
  };
}, Wg = function(e) {
  return e === void 0 && (e = {}), {
    options: e,
    fn(t) {
      var n, r;
      const {
        x: o,
        y: s,
        placement: i,
        rects: l,
        middlewareData: a
      } = t, {
        offset: u = 0,
        mainAxis: c = !0,
        crossAxis: f = !0
      } = Zt(e, t), d = {
        x: o,
        y: s
      }, p = At(i), h = Di(p);
      let m = d[h], v = d[p];
      const _ = Zt(u, t), b = typeof _ == "number" ? {
        mainAxis: _,
        crossAxis: 0
      } : {
        mainAxis: (n = _.mainAxis) != null ? n : 0,
        crossAxis: (r = _.crossAxis) != null ? r : 0
      };
      if (c) {
        const O = h === "y" ? "height" : "width", D = l.reference[h] - l.floating[O] + b.mainAxis, E = l.reference[h] + l.reference[O] - b.mainAxis;
        m < D ? m = D : m > E && (m = E);
      }
      if (f) {
        var w, x;
        const O = h === "y" ? "width" : "height", D = Pc.has(_n(i)), E = l.reference[p] - l.floating[O] + (D && ((w = a.offset) == null ? void 0 : w[p]) || 0) + (D ? 0 : b.crossAxis), C = l.reference[p] + l.reference[O] + (D ? 0 : ((x = a.offset) == null ? void 0 : x[p]) || 0) - (D ? b.crossAxis : 0);
        v < E ? v = E : v > C && (v = C);
      }
      return {
        [h]: m,
        [p]: v
      };
    }
  };
}, Kg = function(e) {
  return e === void 0 && (e = {}), {
    name: "size",
    options: e,
    async fn(t) {
      const {
        placement: n,
        rects: r,
        platform: o,
        elements: s
      } = t, {
        apply: i = () => {
        },
        ...l
      } = Zt(e, t), a = await o.detectOverflow(t, l), u = _n(n), c = sr(n), f = At(n) === "y", {
        width: d,
        height: p
      } = r.floating;
      let h, m;
      u === "top" || u === "bottom" ? (h = u, m = c === (await (o.isRTL == null ? void 0 : o.isRTL(s.floating)) ? "start" : "end") ? "left" : "right") : (m = u, h = c === "end" ? "top" : "bottom");
      const v = p - a.top - a.bottom, _ = d - a.left - a.right, b = wn(p - a[h], v), w = wn(d - a[m], _), x = t.middlewareData.shift, O = !x;
      let D = b, E = w;
      x != null && x.enabled.x && (E = _), x != null && x.enabled.y && (D = v), O && !c && (f ? E = d - 2 * Wt(a.left, a.right) : D = p - 2 * Wt(a.top, a.bottom)), await i({
        ...t,
        availableWidth: E,
        availableHeight: D
      });
      const C = await o.getDimensions(s.floating);
      return d !== C.width || p !== C.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function ns() {
  return typeof window < "u";
}
function Nn(e) {
  return Li(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Xe(e) {
  var t;
  return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function nn(e) {
  var t;
  return (t = (Li(e) ? e.ownerDocument : e.document) || window.document) == null ? void 0 : t.documentElement;
}
function Li(e) {
  return ns() ? e instanceof Node || e instanceof Xe(e).Node : !1;
}
function kt(e) {
  return ns() ? e instanceof Element || e instanceof Xe(e).Element : !1;
}
function xn(e) {
  return ns() ? e instanceof HTMLElement || e instanceof Xe(e).HTMLElement : !1;
}
function aa(e) {
  return !ns() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Xe(e).ShadowRoot;
}
function rs(e) {
  const {
    overflow: t,
    overflowX: n,
    overflowY: r,
    display: o
  } = Mt(e);
  return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && o !== "inline" && o !== "contents";
}
function Gg(e) {
  return /^(table|td|th)$/.test(Nn(e));
}
function os(e) {
  try {
    if (e.matches(":popover-open"))
      return !0;
  } catch {
  }
  try {
    return e.matches(":modal");
  } catch {
    return !1;
  }
}
const Yg = /transform|translate|scale|rotate|perspective|filter/, Xg = /paint|layout|strict|content/, On = (e) => !!e && e !== "none";
let Os;
function Ni(e) {
  const t = kt(e) ? Mt(e) : e;
  return On(t.transform) || On(t.translate) || On(t.scale) || On(t.rotate) || On(t.perspective) || !Bi() && (On(t.backdropFilter) || On(t.filter)) || Yg.test(t.willChange || "") || Xg.test(t.contain || "");
}
function Jg(e) {
  let t = Fn(e);
  for (; xn(t) && !Mr(t); ) {
    if (Ni(t))
      return t;
    if (os(t))
      return null;
    t = Fn(t);
  }
  return null;
}
function Bi() {
  return Os == null && (Os = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Os;
}
function Mr(e) {
  return /^(html|body|#document)$/.test(Nn(e));
}
function Mt(e) {
  return Xe(e).getComputedStyle(e);
}
function ss(e) {
  return kt(e) ? {
    scrollLeft: e.scrollLeft,
    scrollTop: e.scrollTop
  } : {
    scrollLeft: e.scrollX,
    scrollTop: e.scrollY
  };
}
function Fn(e) {
  if (Nn(e) === "html")
    return e;
  const t = (
    // Step into the shadow DOM of the parent of a slotted node.
    e.assignedSlot || // DOM Element detected.
    e.parentNode || // ShadowRoot detected.
    aa(e) && e.host || // Fallback.
    nn(e)
  );
  return aa(t) ? t.host : t;
}
function kc(e) {
  const t = Fn(e);
  return Mr(t) ? (e.ownerDocument || e).body : xn(t) && rs(t) ? t : kc(t);
}
function Rr(e, t, n) {
  var r;
  t === void 0 && (t = []), n === void 0 && (n = !0);
  const o = kc(e), s = o === ((r = e.ownerDocument) == null ? void 0 : r.body), i = Xe(o);
  if (s) {
    const l = si(i);
    return t.concat(i, i.visualViewport || [], rs(o) ? o : [], l && n ? Rr(l) : []);
  } else
    return t.concat(o, Rr(o, [], n));
}
function si(e) {
  return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
function Mc(e) {
  const t = Mt(e);
  let n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0;
  const o = xn(e), s = o ? e.offsetWidth : n, i = o ? e.offsetHeight : r, l = Oo(n) !== s || Oo(r) !== i;
  return l && (n = s, r = i), {
    width: n,
    height: r,
    $: l
  };
}
function $i(e) {
  return kt(e) ? e : e.contextElement;
}
function Yn(e) {
  const t = $i(e);
  if (!xn(t))
    return Kt(1);
  const n = t.getBoundingClientRect(), {
    width: r,
    height: o,
    $: s
  } = Mc(t);
  let i = (s ? Oo(n.width) : n.width) / r, l = (s ? Oo(n.height) : n.height) / o;
  return (!i || !Number.isFinite(i)) && (i = 1), (!l || !Number.isFinite(l)) && (l = 1), {
    x: i,
    y: l
  };
}
const Zg = /* @__PURE__ */ Kt(0);
function Rc(e) {
  const t = Xe(e);
  return !Bi() || !t.visualViewport ? Zg : {
    x: t.visualViewport.offsetLeft,
    y: t.visualViewport.offsetTop
  };
}
function Qg(e, t, n) {
  return t === void 0 && (t = !1), !!n && t && n === Xe(e);
}
function qn(e, t, n, r) {
  t === void 0 && (t = !1), n === void 0 && (n = !1);
  const o = e.getBoundingClientRect(), s = $i(e);
  let i = Kt(1);
  t && (r ? kt(r) && (i = Yn(r)) : i = Yn(e));
  const l = Qg(s, n, r) ? Rc(s) : Kt(0);
  let a = (o.left + l.x) / i.x, u = (o.top + l.y) / i.y, c = o.width / i.x, f = o.height / i.y;
  if (s && r) {
    const d = Xe(s), p = kt(r) ? Xe(r) : r;
    let h = d, m = si(h);
    for (; m && p !== h; ) {
      const v = Yn(m), _ = m.getBoundingClientRect(), b = Mt(m), w = _.left + (m.clientLeft + parseFloat(b.paddingLeft)) * v.x, x = _.top + (m.clientTop + parseFloat(b.paddingTop)) * v.y;
      a *= v.x, u *= v.y, c *= v.x, f *= v.y, a += w, u += x, h = Xe(m), m = si(h);
    }
  }
  return Po({
    width: c,
    height: f,
    x: a,
    y: u
  });
}
function is(e, t) {
  const n = ss(e).scrollLeft;
  return t ? t.left + n : qn(nn(e)).left + n;
}
function Ic(e, t) {
  const n = e.getBoundingClientRect(), r = n.left + t.scrollLeft - is(e, n), o = n.top + t.scrollTop;
  return {
    x: r,
    y: o
  };
}
function ev(e) {
  let {
    elements: t,
    rect: n,
    offsetParent: r,
    strategy: o
  } = e;
  const s = o === "fixed", i = nn(r), l = t ? os(t.floating) : !1;
  if (r === i || l && s)
    return n;
  let a = {
    scrollLeft: 0,
    scrollTop: 0
  }, u = Kt(1);
  const c = Kt(0), f = xn(r);
  if ((f || !s) && ((Nn(r) !== "body" || rs(i)) && (a = ss(r)), f)) {
    const p = qn(r);
    u = Yn(r), c.x = p.x + r.clientLeft, c.y = p.y + r.clientTop;
  }
  const d = i && !f && !s ? Ic(i, a) : Kt(0);
  return {
    width: n.width * u.x,
    height: n.height * u.y,
    x: n.x * u.x - a.scrollLeft * u.x + c.x + d.x,
    y: n.y * u.y - a.scrollTop * u.y + c.y + d.y
  };
}
function tv(e) {
  return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function nv(e) {
  const t = ss(e), n = e.ownerDocument.body, r = Wt(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), o = Wt(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight);
  let s = -t.scrollLeft + is(e);
  const i = -t.scrollTop;
  return Mt(n).direction === "rtl" && (s += Wt(e.clientWidth, n.clientWidth) - r), {
    width: r,
    height: o,
    x: s,
    y: i
  };
}
const rv = 25;
function ov(e, t, n) {
  n === void 0 && (n = "viewport");
  const r = n === "layoutViewport", o = Xe(e), s = nn(e), i = o.visualViewport;
  let l = s.clientWidth, a = s.clientHeight, u = 0, c = 0;
  if (i) {
    const d = !Bi() || t === "fixed";
    r ? d || (u = -i.offsetLeft, c = -i.offsetTop) : (l = i.width, a = i.height, d && (u = i.offsetLeft, c = i.offsetTop));
  }
  if (is(s) <= 0) {
    const d = s.ownerDocument, p = d.body, h = getComputedStyle(p), m = d.compatMode === "CSS1Compat" && parseFloat(h.marginLeft) + parseFloat(h.marginRight) || 0, v = Math.abs(s.clientWidth - p.clientWidth - m), _ = getComputedStyle(s).scrollbarGutter === "stable both-edges" ? v / 2 : v;
    _ <= rv && (l -= _);
  }
  return {
    width: l,
    height: a,
    x: u,
    y: c
  };
}
function sv(e, t) {
  const n = qn(e, !0, t === "fixed"), r = n.top + e.clientTop, o = n.left + e.clientLeft, s = Yn(e), i = e.clientWidth * s.x, l = e.clientHeight * s.y, a = o * s.x, u = r * s.y;
  return {
    width: i,
    height: l,
    x: a,
    y: u
  };
}
function ua(e, t, n) {
  let r;
  if (t === "viewport" || t === "layoutViewport")
    r = ov(e, n, t);
  else if (t === "document")
    r = nv(nn(e));
  else if (kt(t))
    r = sv(t, n);
  else {
    const o = Rc(e);
    r = {
      x: t.x - o.x,
      y: t.y - o.y,
      width: t.width,
      height: t.height
    };
  }
  return Po(r);
}
function iv(e, t) {
  const n = t.get(e);
  if (n)
    return n;
  let r = Rr(e, [], !1).filter((l) => kt(l) && Nn(l) !== "body"), o = null;
  const s = Mt(e).position === "fixed";
  let i = s ? Fn(e) : e;
  for (; kt(i) && !Mr(i); ) {
    const l = Mt(i), a = Ni(i), u = o ? o.position : s ? "fixed" : "";
    !a && (u === "fixed" || u === "absolute" && l.position === "static") ? r = r.filter((f) => f !== i) : o = l, i = Fn(i);
  }
  return t.set(e, r), r;
}
function lv(e) {
  let {
    element: t,
    boundary: n,
    rootBoundary: r,
    strategy: o
  } = e;
  const i = [...n === "clippingAncestors" ? os(t) ? [] : iv(t, this._c) : [].concat(n), r], l = ua(t, i[0], o);
  let a = l.top, u = l.right, c = l.bottom, f = l.left;
  for (let d = 1; d < i.length; d++) {
    const p = ua(t, i[d], o);
    a = Wt(p.top, a), u = wn(p.right, u), c = wn(p.bottom, c), f = Wt(p.left, f);
  }
  return {
    width: u - f,
    height: c - a,
    x: f,
    y: a
  };
}
function av(e) {
  const {
    width: t,
    height: n
  } = Mc(e);
  return {
    width: t,
    height: n
  };
}
function uv(e, t, n) {
  const r = xn(t), o = nn(t), s = n === "fixed", i = qn(e, !0, s, t);
  let l = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const a = Kt(0);
  if ((r || !s) && ((Nn(t) !== "body" || rs(o)) && (l = ss(t)), r)) {
    const d = qn(t, !0, s, t);
    a.x = d.x + t.clientLeft, a.y = d.y + t.clientTop;
  }
  !r && o && (a.x = is(o));
  const u = o && !r && !s ? Ic(o, l) : Kt(0), c = i.left + l.scrollLeft - a.x - u.x, f = i.top + l.scrollTop - a.y - u.y;
  return {
    x: c,
    y: f,
    width: i.width,
    height: i.height
  };
}
function Ts(e) {
  return Mt(e).position === "static";
}
function ca(e, t) {
  if (!xn(e) || Mt(e).position === "fixed")
    return null;
  if (t)
    return t(e);
  let n = e.offsetParent;
  return nn(e) === n && (n = n.ownerDocument.body), n;
}
function Dc(e, t) {
  const n = Xe(e);
  if (os(e))
    return n;
  if (!xn(e)) {
    let o = Fn(e);
    for (; o && !Mr(o); ) {
      if (kt(o) && !Ts(o))
        return o;
      o = Fn(o);
    }
    return n;
  }
  let r = ca(e, t);
  for (; r && Gg(r) && Ts(r); )
    r = ca(r, t);
  return r && Mr(r) && Ts(r) && !Ni(r) ? n : r || Jg(e) || n;
}
const cv = async function(e) {
  const t = this.getOffsetParent || Dc, n = this.getDimensions, r = await n(e.floating);
  return {
    reference: uv(e.reference, await t(e.floating), e.strategy),
    floating: {
      x: 0,
      y: 0,
      width: r.width,
      height: r.height
    }
  };
};
function fv(e) {
  return Mt(e).direction === "rtl";
}
const dv = {
  convertOffsetParentRelativeRectToViewportRelativeRect: ev,
  getDocumentElement: nn,
  getClippingRect: lv,
  getOffsetParent: Dc,
  getElementRects: cv,
  getClientRects: tv,
  getDimensions: av,
  getScale: Yn,
  isElement: kt,
  isRTL: fv
};
function Fc(e, t) {
  return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function pv(e, t, n) {
  let r = null, o;
  const s = nn(e);
  function i() {
    var c;
    clearTimeout(o), (c = r) == null || c.disconnect(), r = null;
  }
  function l(c, f) {
    c === void 0 && (c = !1), f === void 0 && (f = 1), i();
    const d = e.getBoundingClientRect(), {
      left: p,
      top: h,
      width: m,
      height: v
    } = d;
    if (c || t(), !m || !v)
      return;
    const _ = no(h), b = no(s.clientWidth - (p + m)), w = no(s.clientHeight - (h + v)), x = no(p), D = {
      rootMargin: -_ + "px " + -b + "px " + -w + "px " + -x + "px",
      threshold: Wt(0, wn(1, f)) || 1
    };
    let E = !0;
    function C(q) {
      const W = q[0].intersectionRatio;
      if (!Fc(d, e.getBoundingClientRect()))
        return l();
      if (W !== f) {
        if (!E)
          return l();
        W ? l(!1, W) : o = setTimeout(() => {
          l(!1, 1e-7);
        }, 1e3);
      }
      E = !1;
    }
    try {
      r = new IntersectionObserver(C, {
        ...D,
        // Handle <iframe>s
        root: s.ownerDocument
      });
    } catch {
      r = new IntersectionObserver(C, D);
    }
    r.observe(e);
  }
  const a = Xe(e), u = () => l(n);
  return a.addEventListener("resize", u), l(!0), () => {
    a.removeEventListener("resize", u), i();
  };
}
function hv(e, t, n, r) {
  r === void 0 && (r = {});
  const {
    ancestorScroll: o = !0,
    ancestorResize: s = !0,
    elementResize: i = typeof ResizeObserver == "function",
    layoutShift: l = typeof IntersectionObserver == "function",
    animationFrame: a = !1
  } = r, u = $i(e), c = o || s ? [...u ? Rr(u) : [], ...t ? Rr(t) : []] : [];
  c.forEach((_) => {
    o && _.addEventListener("scroll", n), s && _.addEventListener("resize", n);
  });
  const f = u && l ? pv(u, n, s) : null;
  let d = -1, p = null;
  i && (p = new ResizeObserver((_) => {
    let [b] = _;
    b && b.target === u && p && t && (p.unobserve(t), cancelAnimationFrame(d), d = requestAnimationFrame(() => {
      var w;
      (w = p) == null || w.observe(t);
    })), n();
  }), u && !a && p.observe(u), t && p.observe(t));
  let h, m = a ? qn(e) : null;
  a && v();
  function v() {
    const _ = qn(e);
    m && !Fc(m, _) && n(), m = _, h = requestAnimationFrame(v);
  }
  return n(), () => {
    var _;
    c.forEach((b) => {
      o && b.removeEventListener("scroll", n), s && b.removeEventListener("resize", n);
    }), f == null || f(), (_ = p) == null || _.disconnect(), p = null, a && cancelAnimationFrame(h);
  };
}
const mv = Hg, gv = Ug, fa = jg, vv = Kg, yv = Vg, bv = $g, wv = Wg, _v = (e, t, n) => {
  const r = /* @__PURE__ */ new Map(), o = n ?? {}, s = {
    ...dv,
    ...o.platform,
    _c: r
  };
  return Bg(e, t, {
    ...o,
    platform: s
  });
};
function xv(e) {
  return e != null && typeof e == "object" && "$el" in e;
}
function ii(e) {
  if (xv(e)) {
    const t = e.$el;
    return Li(t) && Nn(t) === "#comment" ? null : t;
  }
  return e;
}
function Cv(e) {
  return {
    name: "arrow",
    options: e,
    fn(t) {
      const n = ii(Pe(e.element));
      return n == null ? {} : bv({
        element: n,
        padding: e.padding
      }).fn(t);
    }
  };
}
function qc(e) {
  return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function da(e, t) {
  const n = qc(e);
  return Math.round(t * n) / n;
}
function Sv(e, t, n) {
  n === void 0 && (n = {});
  const r = n.whileElementsMounted, o = j(() => {
    var E;
    return (E = Pe(n.open)) != null ? E : !0;
  }), s = j(() => Pe(n.middleware)), i = j(() => {
    var E;
    return (E = Pe(n.placement)) != null ? E : "bottom";
  }), l = j(() => {
    var E;
    return (E = Pe(n.strategy)) != null ? E : "absolute";
  }), a = j(() => {
    var E;
    return (E = Pe(n.transform)) != null ? E : !0;
  }), u = j(() => ii(e.value)), c = j(() => ii(t.value)), f = /* @__PURE__ */ U(0), d = /* @__PURE__ */ U(0), p = /* @__PURE__ */ U(l.value), h = /* @__PURE__ */ U(i.value), m = /* @__PURE__ */ zt({}), v = /* @__PURE__ */ U(!1), _ = j(() => {
    const E = {
      position: p.value,
      left: "0",
      top: "0"
    };
    if (!c.value)
      return E;
    const C = da(c.value, f.value), q = da(c.value, d.value);
    return a.value ? {
      ...E,
      transform: "translate(" + C + "px, " + q + "px)",
      ...qc(c.value) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: p.value,
      left: C + "px",
      top: q + "px"
    };
  });
  let b;
  function w() {
    if (u.value == null || c.value == null)
      return;
    const E = o.value;
    _v(u.value, c.value, {
      middleware: s.value,
      placement: i.value,
      strategy: l.value
    }).then((C) => {
      f.value = C.x, d.value = C.y, p.value = C.strategy, h.value = C.placement, m.value = C.middlewareData, v.value = E !== !1;
    });
  }
  function x() {
    typeof b == "function" && (b(), b = void 0);
  }
  function O() {
    if (x(), r === void 0) {
      w();
      return;
    }
    if (u.value != null && c.value != null) {
      b = r(u.value, c.value, w);
      return;
    }
  }
  function D() {
    o.value || (v.value = !1);
  }
  return de([s, i, l, o], w, {
    flush: "sync"
  }), de([u, c], O, {
    flush: "sync"
  }), de(o, D, {
    flush: "sync"
  }), Dr() && Fr(x), {
    x: /* @__PURE__ */ jn(f),
    y: /* @__PURE__ */ jn(d),
    strategy: /* @__PURE__ */ jn(p),
    placement: /* @__PURE__ */ jn(h),
    middlewareData: /* @__PURE__ */ jn(m),
    isPositioned: /* @__PURE__ */ jn(v),
    floatingStyles: _,
    update: w
  };
}
const Av = ["dir"], Lc = {
  side: "bottom",
  sideOffset: 0,
  sideFlip: !0,
  fallbackAxisSideDirection: "none",
  align: "center",
  alignOffset: 0,
  alignFlip: !0,
  arrowPadding: 0,
  hideShiftedArrow: !0,
  avoidCollisions: !0,
  collisionBoundary: () => [],
  collisionPadding: 0,
  sticky: "partial",
  hideWhenDetached: !1,
  positionStrategy: "fixed",
  updatePositionStrategy: "optimized",
  prioritizePosition: !1
};
var Ev = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "PopperContent",
  props: /* @__PURE__ */ du({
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
    scope: {
      type: String,
      required: !1
    },
    present: {
      type: Boolean,
      required: !1
    }
  }, {
    present: !0,
    ...Lc
  }),
  emits: ["placed"],
  setup(e, { emit: t }) {
    const n = e, r = t, o = Ec(n.scope), { forwardRef: s, currentElement: i } = Re(), l = Qo(j(() => n.dir)), a = /* @__PURE__ */ U(), u = /* @__PURE__ */ U(), { width: c, height: f } = Yh(u), d = j(() => n.side + (n.align !== "center" ? `-${n.align}` : "")), p = j(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      ...n.collisionPadding
    }), h = j(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), m = j(() => ({
      padding: p.value,
      boundary: h.value.filter(Eg),
      altBoundary: h.value.length > 0
    })), v = j(() => ({
      mainAxis: n.sideFlip,
      crossAxis: n.alignFlip,
      fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
    })), _ = j(() => [
      mv({
        mainAxis: n.sideOffset + f.value,
        alignmentAxis: n.alignOffset
      }),
      n.prioritizePosition && n.avoidCollisions && fa({
        ...m.value,
        ...v.value
      }),
      n.avoidCollisions && gv({
        mainAxis: !0,
        crossAxis: !!n.prioritizePosition,
        limiter: n.sticky === "partial" ? wv() : void 0,
        ...m.value
      }),
      !n.prioritizePosition && n.avoidCollisions && fa({
        ...m.value,
        ...v.value
      }),
      vv({
        ...m.value,
        apply: ({ elements: F, rects: Te, availableWidth: R, availableHeight: K }) => {
          const { width: ee, height: fe } = Te.reference, be = F.floating.style;
          be.setProperty("--reka-popper-available-width", `${R}px`), be.setProperty("--reka-popper-available-height", `${K}px`), be.setProperty("--reka-popper-anchor-width", `${ee}px`), be.setProperty("--reka-popper-anchor-height", `${fe}px`);
        }
      }),
      u.value && Cv({
        element: u.value,
        padding: n.arrowPadding
      }),
      Og({
        arrowWidth: c.value,
        arrowHeight: f.value,
        dir: l.value
      }),
      n.hideWhenDetached && yv({
        strategy: "referenceHidden",
        ...m.value
      })
    ]), b = /* @__PURE__ */ U(!1);
    yi(() => b.value = !0), vi(() => b.value = !1);
    const w = j(() => n.present && !b.value ? n.reference ?? o.anchor.value : void 0), { floatingStyles: x, placement: O, isPositioned: D, middlewareData: E } = Sv(w, a, {
      strategy: n.positionStrategy,
      placement: d,
      whileElementsMounted: (...F) => hv(...F, {
        layoutShift: !n.disableUpdateOnLayoutShift,
        animationFrame: n.updatePositionStrategy === "always"
      }),
      middleware: _
    }), C = j(() => ri(O.value)[0]), q = j(() => ri(O.value)[1]);
    nu(() => {
      D.value && r("placed");
    });
    const W = j(() => {
      var Te;
      const F = ((Te = E.value.arrow) == null ? void 0 : Te.centerOffset) !== 0;
      return n.hideShiftedArrow && F;
    });
    gn(() => {
      i.value && a.value && (a.value.style.zIndex = window.getComputedStyle(i.value).zIndex);
    });
    const X = j(() => x.value.position), I = j(() => x.value.left), ne = j(() => x.value.top), ie = j(() => D.value ? x.value.transform : "translate(0, -200%)"), ve = j(() => x.value.willChange), J = j(() => {
      var F, Te;
      return [(F = E.value.transformOrigin) == null ? void 0 : F.x, (Te = E.value.transformOrigin) == null ? void 0 : Te.y].join(" ");
    }), le = j(() => {
      var F;
      return !!((F = E.value.hide) != null && F.referenceHidden);
    }), re = j(() => {
      var F;
      return ((F = E.value.arrow) == null ? void 0 : F.x) ?? 0;
    }), Ee = j(() => {
      var F;
      return ((F = E.value.arrow) == null ? void 0 : F.y) ?? 0;
    });
    return Ag({
      placedSide: C,
      onArrowChange: (F) => u.value = F,
      arrowX: re,
      arrowY: Ee,
      shouldHideArrow: W
    }), (F, Te) => (Q(), Vs("div", {
      ref_key: "floatingRef",
      ref: a,
      "data-reka-popper-content-wrapper": "",
      dir: S(l),
      style: rr({
        position: X.value,
        left: I.value,
        top: ne.value,
        transform: ie.value,
        ...ve.value && { willChange: ve.value },
        minWidth: "max-content",
        "--reka-popper-transform-origin": J.value,
        ...le.value && {
          visibility: "hidden",
          pointerEvents: "none"
        }
      })
    }, [n.memoDependencies ? up([
      n.asChild,
      n.as,
      C.value,
      q.value,
      S(l),
      S(D),
      ...Object.values(F.$attrs),
      ...n.memoDependencies
    ], () => (Q(), se(S(Ze), Me({
      key: 0,
      ref: S(s)
    }, F.$attrs, {
      "as-child": n.asChild,
      as: n.as,
      "data-side": C.value,
      "data-align": q.value,
      dir: S(l),
      style: { animation: S(D) ? void 0 : "none" }
    }), {
      default: te(() => [ce(F.$slots, "default")]),
      _: 3
    }, 16, [
      "as-child",
      "as",
      "data-side",
      "data-align",
      "dir",
      "style"
    ])), Te, 0) : (Q(), se(S(Ze), Me({
      key: 1,
      ref: S(s)
    }, F.$attrs, {
      "as-child": n.asChild,
      as: n.as,
      "data-side": C.value,
      "data-align": q.value,
      dir: S(l),
      style: { animation: S(D) ? void 0 : "none" }
    }), {
      default: te(() => [ce(F.$slots, "default")]),
      _: 3
    }, 16, [
      "as-child",
      "as",
      "data-side",
      "data-align",
      "dir",
      "style"
    ]))], 12, Av));
  }
}), Ov = Ev, Tv = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "PopperRoot",
  props: { scope: {
    type: String,
    required: !1
  } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ U();
    return xg({
      anchor: n,
      onAnchorChange: (r) => n.value = r
    }, t.scope), (r, o) => ce(r.$slots, "default");
  }
}), Pv = Tv;
function kv() {
  const e = /* @__PURE__ */ U(!1);
  return kr("keydown", () => {
    e.value = !0;
  }, {
    capture: !0,
    passive: !0
  }), kr(["pointerdown", "pointermove"], () => {
    e.value = !1;
  }, {
    capture: !0,
    passive: !0
  }), e;
}
const Mv = /* @__PURE__ */ Ku(kv), [Fb, Rv] = /* @__PURE__ */ Rt("RovingFocusGroup"), li = Symbol("RovingFocusGroupNoActiveItem");
function qb(e) {
  or(li, e);
}
var Iv = /* @__PURE__ */ ae({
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
  setup(e, { expose: t, emit: n }) {
    const r = e, o = n, { loop: s, orientation: i, dir: l } = /* @__PURE__ */ Yt(r), a = Qo(l), u = /* @__PURE__ */ Zo(r, "currentTabStopId", o, {
      defaultValue: r.defaultCurrentTabStopId,
      passive: r.currentTabStopId === void 0
    }), c = /* @__PURE__ */ U(!1), f = /* @__PURE__ */ U(!1), d = /* @__PURE__ */ U(0), { getItems: p, CollectionSlot: h } = ag({ isProvider: !0 });
    function m(w) {
      const x = !f.value;
      if (w.currentTarget && w.target === w.currentTarget && x && !c.value) {
        const O = new CustomEvent(vg, yg);
        if (w.currentTarget.dispatchEvent(O), o("entryFocus", O), !O.defaultPrevented) {
          const D = p().map((X) => X.ref).filter((X) => X.dataset.disabled !== ""), E = D.find((X) => X.getAttribute("data-active") === ""), C = D.find((X) => X.getAttribute("data-highlighted") === ""), q = D.find((X) => X.id === u.value), W = [
            E,
            C,
            q,
            ...D
          ].filter(Boolean);
          _g(W, r.preventScrollOnEntryFocus);
        }
      }
      f.value = !1;
    }
    function v() {
      setTimeout(() => {
        f.value = !1;
      }, 1);
    }
    t({ getItems: p });
    const _ = pn(li, void 0);
    or(li, void 0);
    let b;
    return Rv({
      loop: s,
      dir: a,
      orientation: i,
      currentTabStopId: u,
      tabStop: cg(() => u.value),
      getItems: p,
      onItemFocus: (w) => {
        u.value = w;
      },
      onItemShiftTab: () => {
        c.value = !0;
      },
      onFocusableItemAdd: () => {
        d.value++;
      },
      onFocusableItemRemove: () => {
        d.value--;
      },
      claimPreMountTabStop: (w, x) => !x && !(_ != null && _()) ? !1 : (b ?? (b = w), b === w)
    }), (w, x) => (Q(), se(S(h), null, {
      default: te(() => [Se(S(Ze), {
        tabindex: c.value || d.value === 0 ? -1 : 0,
        "data-orientation": S(i),
        as: e.as,
        "as-child": e.asChild,
        dir: S(a),
        style: { outline: "none" },
        onMousedown: x[0] || (x[0] = (O) => f.value = !0),
        onMouseup: v,
        onFocus: m,
        onBlur: x[1] || (x[1] = (O) => c.value = !1)
      }, {
        default: te(() => [ce(w.$slots, "default")]),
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
}), Dv = Iv, Fv = /* @__PURE__ */ ae({
  __name: "MenuAnchor",
  props: {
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
      required: !1
    }
  },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(Sg), Me(t, { scope: "menu" }), {
      default: te(() => [ce(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), qv = Fv;
const [ir, Lv] = /* @__PURE__ */ Rt(["MenuRoot", "MenuSub"], "MenuContext"), [ji, Nv] = /* @__PURE__ */ Rt("MenuRoot");
var Bv = /* @__PURE__ */ ae({
  __name: "MenuRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: !1
    },
    dir: {
      type: String,
      required: !1
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !0
    },
    unmountOnHide: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const n = e, r = t, { modal: o, dir: s, unmountOnHide: i } = /* @__PURE__ */ Yt(n), l = Qo(s), a = /* @__PURE__ */ Zo(n, "open", r), u = /* @__PURE__ */ U(), c = Mv(), f = /* @__PURE__ */ hh();
    return Lv({
      open: a,
      onOpenChange: (d) => {
        a.value = d;
      },
      content: u,
      onContentChange: (d) => {
        u.value = d;
      },
      onContentHide: f.on,
      contentHidden: f.trigger
    }), Nv({
      onClose: () => {
        a.value = !1;
      },
      isUsingKeyboardRef: c,
      dir: l,
      modal: o,
      unmountOnHide: i
    }), (d, p) => (Q(), se(S(Pv), { scope: "menu" }, {
      default: te(() => [ce(d.$slots, "default")]),
      _: 3
    }));
  }
}), $v = Bv;
const [Nc, jv] = /* @__PURE__ */ Rt("MenuContent");
var Vv = /* @__PURE__ */ ae({
  __name: "MenuContentImpl",
  props: /* @__PURE__ */ du({
    loop: {
      type: Boolean,
      required: !1
    },
    spaceExtendsTypeahead: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1
    },
    disableOutsideScroll: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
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
    present: {
      type: Boolean,
      required: !1
    },
    layerPresent: {
      type: Boolean,
      required: !1
    }
  }, {
    ...Lc,
    present: !0,
    layerPresent: void 0
  }),
  emits: [
    "escapeKeyDown",
    "pointerDownOutside",
    "focusOutside",
    "interactOutside",
    "entryFocus",
    "openAutoFocus",
    "closeAutoFocus",
    "dismiss"
  ],
  setup(e, { emit: t }) {
    const n = e, r = t, o = ir(), s = ji(), { trapFocus: i, disableOutsidePointerEvents: l, loop: a } = /* @__PURE__ */ Yt(n);
    $h(() => n.present);
    const u = Ti(n.present && l.value), c = /* @__PURE__ */ U(""), f = /* @__PURE__ */ U(0), d = /* @__PURE__ */ U(0), p = /* @__PURE__ */ U(null), h = /* @__PURE__ */ U("right"), m = /* @__PURE__ */ U(0), v = /* @__PURE__ */ U(null), _ = /* @__PURE__ */ U(), b = /* @__PURE__ */ U(), { forwardRef: w, currentElement: x } = Re();
    cc(o, x);
    const { search: O, handleTypeaheadSearch: D, resetTypeahead: E } = em(), C = /* @__PURE__ */ U(), q = /* @__PURE__ */ new Map();
    de(C, (R, K) => {
      const ee = K && q.get(K);
      ee && (ee.value = !1);
      const fe = R && q.get(R);
      fe && (fe.value = !0);
    }, { flush: "sync" });
    let W = null;
    de(() => n.present, (R, K) => {
      R ? (K || (W = Fe()), u.value = l.value) : K && (u.value = !1, v.value = null, C.value = void 0, c.value = "", E(), o.contentHidden({
        container: Jt(b),
        focusedBeforeShow: W
      }), W = null);
    }, { immediate: !0 });
    function X(R) {
      if (!Fm.includes(R.key)) return [];
      const K = x.value;
      if (!K) return [];
      const ee = K.querySelectorAll("[data-reka-collection-item]:not([data-disabled])");
      return Array.from(ee).filter((fe) => fe.closest("[data-reka-menu-content]") === K);
    }
    function I(R) {
      const K = jl(R, C.value || Fe(), void 0, {
        itemsArray: X(R),
        loop: a.value,
        arrowKeyOptions: "vertical",
        dir: s == null ? void 0 : s.dir.value,
        focus: !1
      });
      K && (C.value = K, K.scrollIntoView({ block: "nearest" }));
    }
    function ne() {
      C.value && C.value.click();
    }
    const ie = /* @__PURE__ */ U(), ve = /* @__PURE__ */ zt();
    de(C, (R) => {
      if (ve.value && (R === void 0 || R !== ve.value.trigger.value)) {
        if (R === void 0) return;
        ve.value.onOpenChange(!1), ve.value = void 0;
      }
    }), de(x, (R) => {
      o.onContentChange(R);
    }), lt(() => {
      o.content.value === x.value && o.onContentChange(void 0), window.clearTimeout(f.value);
    });
    function J(R) {
      var ee, fe;
      return h.value === ((ee = p.value) == null ? void 0 : ee.side) && Bm(R, (fe = p.value) == null ? void 0 : fe.area);
    }
    async function le(R) {
      var K;
      r("openAutoFocus", R), !R.defaultPrevented && (R.preventDefault(), (K = x.value) == null || K.focus({ preventScroll: !0 }));
    }
    function re(R) {
      var g;
      if (R.defaultPrevented) return;
      const K = R.target, ee = K.closest("[data-reka-menu-content]") === R.currentTarget, fe = ["input", "textarea"].includes(K.tagName.toLowerCase()), be = R.ctrlKey || R.altKey || R.metaKey, ut = R.key.length === 1, mt = jl(R, Fe(), void 0, {
        itemsArray: X(R),
        loop: a.value,
        arrowKeyOptions: "vertical",
        dir: s == null ? void 0 : s.dir.value,
        focus: !0
      });
      if (mt) return mt == null ? void 0 : mt.focus();
      const we = ((g = _.value) == null ? void 0 : g.getItems()) ?? [];
      if (n.spaceExtendsTypeahead) {
        if (R.key === " " || R.code === "Space") {
          const y = K === R.currentTarget || we.some((A) => A.ref === K);
          if (O.value === "" || !ee || !y) return;
          R.preventDefault();
        }
      } else if (R.code === "Space") return;
      if (ee && (R.key === "Tab" && s.modal.value && R.preventDefault(), !be && ut && !fe && D(R.key, we)), R.target !== x.value || !Dm.includes(R.key)) return;
      R.preventDefault();
      const Bn = [...we.map((y) => y.ref)];
      gc.includes(R.key) && Bn.reverse(), Lm(Bn);
    }
    function Ee(R) {
      var K, ee;
      (ee = (K = R == null ? void 0 : R.currentTarget) == null ? void 0 : K.contains) != null && ee.call(K, R.target) || (window.clearTimeout(f.value), c.value = "");
    }
    function F(R) {
      var fe;
      if (!Ao(R)) return;
      const K = R.target, ee = m.value !== R.clientX;
      if ((fe = R == null ? void 0 : R.currentTarget) != null && fe.contains(K) && ee) {
        const be = R.clientX > m.value ? "right" : "left";
        h.value = be, m.value = R.clientX;
      }
    }
    function Te(R) {
      Ao(R) && ie.value && ie.value.focus();
    }
    return jv({
      onItemEnter: (R) => !!J(R),
      onItemLeave: (R) => {
        var ee, fe;
        return J(R) ? !0 : (["INPUT", "TEXTAREA"].includes(((ee = Fe()) == null ? void 0 : ee.tagName) || "") || (fe = x.value) == null || fe.focus(), v.value = null, !1);
      },
      onTriggerLeave: (R) => !!J(R),
      searchRef: j({
        get: () => n.spaceExtendsTypeahead && O.value || c.value,
        set: (R) => {
          c.value = R;
        }
      }),
      highlightedElement: C,
      onItemElementChange: (R, K, ee) => {
        ee && q.get(ee) === R && q.delete(ee), K && q.set(K, R), R.value = !!K && C.value === K;
      },
      onKeydownNavigation: I,
      onKeydownEnter: ne,
      filterElement: ie,
      onFilterElementChange: (R) => {
        ie.value = R;
      },
      activeSubmenuContext: ve,
      pointerGraceTimerRef: d,
      onPointerGraceIntentChange: (R) => {
        p.value = R;
      }
    }), (R, K) => (Q(), se(S(mc), {
      ref_key: "focusScopeRef",
      ref: b,
      "as-child": "",
      trapped: S(i),
      present: e.present,
      onMountAutoFocus: le,
      onUnmountAutoFocus: K[7] || (K[7] = (ee) => r("closeAutoFocus", ee))
    }, {
      default: te(() => [Se(S(hc), {
        "as-child": "",
        "disable-outside-pointer-events": S(l),
        present: e.layerPresent ?? e.present,
        onEscapeKeyDown: K[2] || (K[2] = (ee) => r("escapeKeyDown", ee)),
        onPointerDownOutside: K[3] || (K[3] = (ee) => r("pointerDownOutside", ee)),
        onFocusOutside: K[4] || (K[4] = (ee) => r("focusOutside", ee)),
        onInteractOutside: K[5] || (K[5] = (ee) => r("interactOutside", ee)),
        onDismiss: K[6] || (K[6] = (ee) => r("dismiss"))
      }, {
        default: te(() => [Se(S(Dv), {
          ref_key: "rovingFocusGroupRef",
          ref: _,
          "current-tab-stop-id": v.value,
          "onUpdate:currentTabStopId": K[0] || (K[0] = (ee) => v.value = ee),
          "as-child": "",
          orientation: "vertical",
          dir: S(s).dir.value,
          loop: S(a),
          onEntryFocus: K[1] || (K[1] = (ee) => {
            r("entryFocus", ee), S(s).isUsingKeyboardRef.value || ee.preventDefault();
          })
        }, {
          default: te(() => [Se(S(Ov), {
            ref: S(w),
            scope: "menu",
            present: e.present,
            role: "menu",
            as: e.as,
            "as-child": e.asChild,
            "aria-orientation": "vertical",
            "data-reka-menu-content": "",
            "data-state": S(vc)(S(o).open.value),
            dir: S(s).dir.value,
            "memo-dependencies": e.memoDependencies,
            side: e.side,
            "side-offset": e.sideOffset,
            "side-flip": e.sideFlip,
            "fallback-axis-side-direction": e.fallbackAxisSideDirection,
            align: e.align,
            "align-offset": e.alignOffset,
            "align-flip": e.alignFlip,
            "avoid-collisions": e.avoidCollisions,
            "collision-boundary": e.collisionBoundary,
            "collision-padding": e.collisionPadding,
            "arrow-padding": e.arrowPadding,
            "hide-shifted-arrow": e.hideShiftedArrow,
            "prioritize-position": e.prioritizePosition,
            "position-strategy": e.positionStrategy,
            "update-position-strategy": e.updatePositionStrategy,
            "disable-update-on-layout-shift": e.disableUpdateOnLayoutShift,
            sticky: e.sticky,
            "hide-when-detached": e.hideWhenDetached,
            reference: e.reference,
            onKeydown: re,
            onBlur: Ee,
            onPointermove: F,
            onPointerenter: Te
          }, {
            default: te(() => [ce(R.$slots, "default")]),
            _: 3
          }, 8, [
            "present",
            "as",
            "as-child",
            "data-state",
            "dir",
            "memo-dependencies",
            "side",
            "side-offset",
            "side-flip",
            "fallback-axis-side-direction",
            "align",
            "align-offset",
            "align-flip",
            "avoid-collisions",
            "collision-boundary",
            "collision-padding",
            "arrow-padding",
            "hide-shifted-arrow",
            "prioritize-position",
            "position-strategy",
            "update-position-strategy",
            "disable-update-on-layout-shift",
            "sticky",
            "hide-when-detached",
            "reference"
          ])]),
          _: 3
        }, 8, [
          "current-tab-stop-id",
          "dir",
          "loop"
        ])]),
        _: 3
      }, 8, ["disable-outside-pointer-events", "present"])]),
      _: 3
    }, 8, ["trapped", "present"]));
  }
}), Bc = Vv, zv = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "MenuItemImpl",
  props: {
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
  setup(e) {
    const t = e, n = Nc(), { forwardRef: r, currentElement: o } = Re();
    lg(o, () => ({ textValue: t.textValue }));
    const s = /* @__PURE__ */ U(!1), i = /* @__PURE__ */ zt(!1);
    let l;
    function a(d) {
      d !== l && (n.onItemElementChange(i, d, l), l = d);
    }
    at(() => a(o.value)), Ln(() => a(o.value)), lt(() => a(void 0));
    const u = j(() => s.value || i.value);
    async function c(d) {
      var p;
      if (!(d.defaultPrevented || !Ao(d))) {
        if (t.disabled) n.onItemLeave(d);
        else if (!n.onItemEnter(d)) {
          const m = d.currentTarget;
          n.highlightedElement.value = m, ["INPUT", "TEXTAREA"].includes(((p = Fe()) == null ? void 0 : p.tagName) || "") || m.focus({ preventScroll: !0 });
        }
      }
    }
    async function f(d) {
      if (await $e(), d.defaultPrevented || !Ao(d) || n.highlightedElement.value !== o.value) return;
      !n.onItemLeave(d) && n.highlightedElement.value === o.value && (n.highlightedElement.value = void 0);
    }
    return (d, p) => (Q(), se(S(Ze), Me({
      ref: S(r),
      "data-reka-collection-item": "",
      role: "menuitem",
      tabindex: "-1"
    }, d.$attrs, {
      as: e.as,
      "as-child": e.asChild,
      "aria-disabled": e.disabled || void 0,
      "data-disabled": e.disabled ? "" : void 0,
      "data-highlighted": u.value ? "" : void 0,
      onPointermove: c,
      onPointerleave: f,
      onFocus: p[0] || (p[0] = async (h) => {
        const m = h.currentTarget;
        await $e(), !(h.defaultPrevented || e.disabled) && (s.value = !0, S(n).highlightedElement.value = m);
      }),
      onBlur: p[1] || (p[1] = async (h) => {
        await $e(), !h.defaultPrevented && (s.value = !1);
      })
    }), {
      default: te(() => [ce(d.$slots, "default")]),
      _: 3
    }, 16, [
      "as",
      "as-child",
      "aria-disabled",
      "data-disabled",
      "data-highlighted"
    ]));
  }
}), Hv = zv, Uv = /* @__PURE__ */ ae({
  __name: "MenuItem",
  props: {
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
  setup(e, { emit: t }) {
    const n = e, r = t, { forwardRef: o, currentElement: s } = Re(), i = ji(), l = Nc(), a = /* @__PURE__ */ U(!1);
    async function u() {
      const c = s.value;
      if (!n.disabled && c) {
        const f = new CustomEvent(Rm, {
          bubbles: !0,
          cancelable: !0
        });
        r("select", f), await $e(), f.defaultPrevented ? a.value = !1 : i.onClose();
      }
    }
    return (c, f) => (Q(), se(Hv, Me(n, {
      ref: S(o),
      onClick: u,
      onPointerdown: f[0] || (f[0] = () => {
        a.value = !0;
      }),
      onPointerup: f[1] || (f[1] = async (d) => {
        var p;
        await $e(), !d.defaultPrevented && (a.value || (p = d.currentTarget) == null || p.click());
      }),
      onKeydown: f[2] || (f[2] = async (d) => {
        var h;
        const p = S(l).searchRef.value !== "";
        e.disabled || p && d.key === " " || S(ei).includes(d.key) && ((h = d.currentTarget) == null || h.click(), d.preventDefault());
      })
    }), {
      default: te(() => [ce(c.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Wv = Uv, Kv = /* @__PURE__ */ ae({
  __name: "MenuRootContentModal",
  props: {
    present: {
      type: Boolean,
      required: !1,
      default: !0
    },
    layerPresent: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    loop: {
      type: Boolean,
      required: !1
    },
    spaceExtendsTypeahead: {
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
    "entryFocus",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const n = e, o = es(n, t), s = ir(), { forwardRef: i, currentElement: l } = Re();
    return nc(j(() => n.layerPresent ?? n.present ? l.value : void 0)), (a, u) => (Q(), se(Bc, Me(S(o), {
      ref: S(i),
      "trap-focus": S(s).open.value,
      "disable-outside-pointer-events": S(s).open.value,
      "disable-outside-scroll": !0,
      onDismiss: u[0] || (u[0] = (c) => S(s).onOpenChange(!1)),
      onFocusOutside: u[1] || (u[1] = Hu(() => {
      }, ["prevent"]))
    }), {
      default: te(() => [ce(a.$slots, "default")]),
      _: 3
    }, 16, ["trap-focus", "disable-outside-pointer-events"]));
  }
}), Gv = Kv, Yv = /* @__PURE__ */ ae({
  __name: "MenuRootContentNonModal",
  props: {
    present: {
      type: Boolean,
      required: !1,
      default: !0
    },
    layerPresent: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    loop: {
      type: Boolean,
      required: !1
    },
    spaceExtendsTypeahead: {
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
    "entryFocus",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const o = es(e, t), s = ir();
    return (i, l) => (Q(), se(Bc, Me(S(o), {
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      "disable-outside-scroll": !1,
      onDismiss: l[0] || (l[0] = (a) => S(s).onOpenChange(!1))
    }), {
      default: te(() => [ce(i.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Xv = Yv, Jv = /* @__PURE__ */ ae({
  __name: "MenuContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
    },
    spaceExtendsTypeahead: {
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
    "entryFocus",
    "openAutoFocus",
    "closeAutoFocus"
  ],
  setup(e, { emit: t }) {
    const n = e, o = es(n, t), s = ir(), i = ji(), l = j(() => !i.unmountOnHide.value), a = j(() => l.value && !n.forceMount), u = j(() => a.value ? "kept" : null), c = j(() => s.open.value || !!n.forceMount), f = j(() => i.modal.value ? Gv : Xv);
    return (d, p) => (Q(), se(S(ki), {
      present: l.value ? S(s).open.value : e.forceMount || S(s).open.value,
      "force-mount": l.value
    }, {
      default: te(({ present: h }) => [mi((Q(), se(cu(f.value), Me({
        ...d.$attrs,
        ...S(o)
      }, {
        present: l.value ? h : !0,
        "layer-present": (l.value ? h : !0) && c.value
      }), {
        default: te(() => [ce(d.$slots, "default")]),
        _: 3
      }, 16, ["present", "layer-present"])), [[
        S(Mi),
        a.value ? h : !0,
        u.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), Zv = Jv, Qv = /* @__PURE__ */ ae({
  __name: "MenuPortal",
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
    return (n, r) => (Q(), se(S(wc), Lo(Br(t)), {
      default: te(() => [ce(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ey = Qv;
const [$c, ty] = /* @__PURE__ */ Rt("DropdownMenuRoot");
var ny = /* @__PURE__ */ ae({
  __name: "DropdownMenuRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    dir: {
      type: String,
      required: !1
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !0
    },
    unmountOnHide: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const n = e, r = t;
    Re();
    const o = /* @__PURE__ */ Zo(n, "open", r, {
      defaultValue: n.defaultOpen,
      passive: n.open === void 0
    }), s = /* @__PURE__ */ U(), { modal: i, dir: l } = /* @__PURE__ */ Yt(n), a = Qo(l), u = ty(lc({
      open: o,
      onOpenChange: (c) => {
        o.value = c;
      },
      onOpenToggle: () => {
        o.value = !o.value;
      },
      triggerId: "",
      triggerElement: s,
      contentId: "",
      modal: i,
      dir: a
    }, ["triggerId", "contentId"]));
    return Pi("menu", u, n), (c, f) => (Q(), se(S($v), {
      open: S(o),
      "onUpdate:open": f[0] || (f[0] = (d) => /* @__PURE__ */ ke(o) ? o.value = d : null),
      dir: S(a),
      modal: S(i),
      "unmount-on-hide": e.unmountOnHide
    }, {
      default: te(() => [ce(c.$slots, "default", { open: S(o) })]),
      _: 3
    }, 8, [
      "open",
      "dir",
      "modal",
      "unmount-on-hide"
    ]));
  }
}), Lb = ny, ry = /* @__PURE__ */ ae({
  inheritAttrs: !1,
  __name: "DropdownMenuContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
    },
    spaceExtendsTypeahead: {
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
    const o = es(e, t);
    Re();
    const s = $c(), i = /* @__PURE__ */ U(!1);
    function l(c) {
      const f = c.target, d = s.triggerElement.value, p = c.detail.originalEvent;
      if (c.defaultPrevented) return;
      const h = p, m = h.button === 0 && h.ctrlKey === !0, v = h.button === 2 || m;
      (!s.modal.value || v) && (i.value = !0), (d != null && d.contains(f) || p.type === "focusin" && d && Om(d) && f.contains(d)) && c.preventDefault();
    }
    function a(c) {
      if (!c.defaultPrevented) {
        if (!i.value) {
          const f = c.target;
          setTimeout(() => {
            var d;
            bn(f) || (d = s.triggerElement.value) == null || d.focus();
          }, 0);
        }
        i.value = !1, c.preventDefault();
      }
    }
    const u = ir();
    return u.onContentHide(({ container: c }) => {
      var f;
      !i.value && !bn(c ?? null) && ((f = s.triggerElement.value) == null || f.focus()), i.value = !1;
    }), s.contentId || (s.contentId = So(void 0, "reka-dropdown-menu-content")), uc(s, u.content), (c, f) => {
      var d;
      return Q(), se(S(Zv), Me({
        id: S(s).contentId,
        "aria-labelledby": (d = S(s)) == null ? void 0 : d.triggerId,
        style: {
          "--reka-dropdown-menu-content-transform-origin": "var(--reka-popper-transform-origin)",
          "--reka-dropdown-menu-content-available-width": "var(--reka-popper-available-width)",
          "--reka-dropdown-menu-content-available-height": "var(--reka-popper-available-height)",
          "--reka-dropdown-menu-trigger-width": "var(--reka-popper-anchor-width)",
          "--reka-dropdown-menu-trigger-height": "var(--reka-popper-anchor-height)"
        }
      }, {
        ...S(o),
        ...S(qm)(c.$attrs)
      }, {
        onCloseAutoFocus: a,
        onInteractOutside: l
      }), {
        default: te(() => [ce(c.$slots, "default")]),
        _: 3
      }, 16, ["id", "aria-labelledby"]);
    };
  }
}), oy = ry, sy = /* @__PURE__ */ ae({
  __name: "DropdownMenuItem",
  props: {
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
  setup(e, { emit: t }) {
    const n = e, o = Vr(t);
    return Re(), (s, i) => (Q(), se(S(Wv), Lo(Br({
      ...n,
      ...S(o)
    })), {
      default: te(() => [ce(s.$slots, "default")]),
      _: 3
    }, 16));
  }
}), iy = sy, ly = /* @__PURE__ */ ae({
  __name: "DropdownMenuPortal",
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
    return (n, r) => (Q(), se(S(ey), Lo(Br(t)), {
      default: te(() => [ce(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ay = ly, uy = /* @__PURE__ */ ae({
  __name: "DropdownMenuTrigger",
  props: {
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
    const t = e, n = $c(), { forwardRef: r, currentElement: o } = Re();
    at(() => {
      n.triggerElement = o;
    }), ac(n, o, () => So(void 0, "reka-dropdown-menu-trigger"));
    const s = Zh(n, ir());
    return (i, l) => (Q(), se(S(qv), { "as-child": "" }, {
      default: te(() => [Se(S(Ze), {
        id: S(n).triggerId,
        ref: S(r),
        type: e.as === "button" ? "button" : void 0,
        "as-child": t.asChild,
        as: e.as,
        "aria-haspopup": "menu",
        "aria-expanded": S(n).open.value,
        "aria-controls": S(n).open.value ? S(s) : void 0,
        "data-disabled": e.disabled ? "" : void 0,
        disabled: S(dh)(e.disabled, t.as, t.asChild),
        "data-state": S(n).open.value ? "open" : "closed",
        onPointerdown: S(Em),
        onClick: l[0] || (l[0] = async (a) => {
          var u;
          a.defaultPrevented || !e.disabled && a.button === 0 && a.ctrlKey === !1 && ((u = S(n)) == null || u.onOpenToggle(), await $e(), S(n).open.value && a.preventDefault());
        }),
        onKeydown: l[1] || (l[1] = eh((a) => {
          e.disabled || a.defaultPrevented || (["Enter", " "].includes(a.key) && S(n).onOpenToggle(), a.key === "ArrowDown" && S(n).onOpenChange(!0), [
            "Enter",
            " ",
            "ArrowDown"
          ].includes(a.key) && a.preventDefault());
        }, [
          "enter",
          "space",
          "arrow-down"
        ]))
      }, {
        default: te(() => [ce(i.$slots, "default")]),
        _: 3
      }, 8, [
        "id",
        "type",
        "as-child",
        "as",
        "aria-expanded",
        "aria-controls",
        "data-disabled",
        "disabled",
        "data-state",
        "onPointerdown"
      ])]),
      _: 3
    }));
  }
}), Nb = uy;
const cy = new URL("./style.css", import.meta.url.replace(/[^/]*$/, "")).href, fy = /maplibre-gl|toastui-editor|font-awesome/;
function Bb(e, t, n) {
  const r = document.createElement("div");
  r.className = "op-vue-hote", t.appendChild(r);
  const o = r.attachShadow({ mode: "open" });
  for (const h of document.head.querySelectorAll('link[rel="stylesheet"]'))
    fy.test(h.href) && o.appendChild(h.cloneNode());
  const s = document.createElement("link");
  s.rel = "stylesheet", s.href = cy, o.appendChild(s);
  const i = document.createElement("div");
  i.className = "op-racine";
  const l = document.createElement("div"), a = document.createElement("div");
  i.append(l, a), o.appendChild(i);
  const u = () => {
    i.dataset.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };
  u();
  const c = new MutationObserver(u);
  c.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  const f = rh({
    render: () => Xt(Lh, { teleportTo: a, locale: "fr" }, () => Xt(e, { contexte: n }))
  });
  f.provide("contexte", n);
  let d = !1;
  const p = () => {
    d || (d = !0, f.mount(l));
  };
  return s.addEventListener("load", p, { once: !0 }), s.addEventListener("error", p, { once: !0 }), () => {
    c.disconnect(), d && f.unmount(), r.remove();
  };
}
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var ro = {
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
const dy = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Vi = (e, t) => ({ size: n, strokeWidth: r = 2, absoluteStrokeWidth: o, color: s, class: i, ...l }, { attrs: a, slots: u }) => Xt(
  "svg",
  {
    ...ro,
    width: n || ro.width,
    height: n || ro.height,
    stroke: s || ro.stroke,
    "stroke-width": o ? Number(r) * 24 / Number(n) : r,
    ...a,
    class: ["lucide", `lucide-${dy(e)}`],
    ...l
  },
  [...t.map((c) => Xt(...c)), ...u.default ? [u.default()] : []]
);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $b = Vi("CheckIcon", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const jb = Vi("SearchIcon", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vb = Vi("XIcon", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function jc(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (n = jc(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function Vc() {
  for (var e, t, n = 0, r = "", o = arguments.length; n < o; n++) (e = arguments[n]) && (t = jc(e)) && (r && (r += " "), r += t);
  return r;
}
const pa = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, ha = Vc, py = (e, t) => (n) => {
  var r;
  if ((t == null ? void 0 : t.variants) == null) return ha(e, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
  const { variants: o, defaultVariants: s } = t, i = Object.keys(o).map((u) => {
    const c = n == null ? void 0 : n[u], f = s == null ? void 0 : s[u];
    if (c === null) return null;
    const d = pa(c) || pa(f);
    return o[u][d];
  }), l = n && Object.entries(n).reduce((u, c) => {
    let [f, d] = c;
    return d === void 0 || (u[f] = d), u;
  }, {}), a = t == null || (r = t.compoundVariants) === null || r === void 0 ? void 0 : r.reduce((u, c) => {
    let { class: f, className: d, ...p } = c;
    return Object.entries(p).every((h) => {
      let [m, v] = h;
      return Array.isArray(v) ? v.includes({
        ...s,
        ...l
      }[m]) : {
        ...s,
        ...l
      }[m] === v;
    }) ? [
      ...u,
      f,
      d
    ] : u;
  }, []);
  return ha(e, i, a, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
}, hy = (e, t) => {
  const n = new Array(e.length + t.length);
  for (let r = 0; r < e.length; r++)
    n[r] = e[r];
  for (let r = 0; r < t.length; r++)
    n[e.length + r] = t[r];
  return n;
}, my = (e, t) => ({
  classGroupId: e,
  validator: t
}), zc = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
  nextPart: e,
  validators: t,
  classGroupId: n
}), ko = "-", ma = [], gy = "arbitrary..", vy = (e) => {
  const t = by(e), {
    conflictingClassGroups: n,
    conflictingClassGroupModifiers: r
  } = e;
  return {
    getClassGroupId: (i) => {
      if (i.startsWith("[") && i.endsWith("]"))
        return yy(i);
      const l = i.split(ko), a = l[0] === "" && l.length > 1 ? 1 : 0;
      return Hc(l, a, t);
    },
    getConflictingClassGroupIds: (i, l) => {
      if (l) {
        const a = r[i], u = n[i];
        return a ? u ? hy(u, a) : a : u || ma;
      }
      return n[i] || ma;
    }
  };
}, Hc = (e, t, n) => {
  if (e.length - t === 0)
    return n.classGroupId;
  const o = e[t], s = n.nextPart.get(o);
  if (s) {
    const u = Hc(e, t + 1, s);
    if (u) return u;
  }
  const i = n.validators;
  if (i === null)
    return;
  const l = t === 0 ? e.join(ko) : e.slice(t).join(ko), a = i.length;
  for (let u = 0; u < a; u++) {
    const c = i[u];
    if (c.validator(l))
      return c.classGroupId;
  }
}, yy = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
  return r ? gy + r : void 0;
})(), by = (e) => {
  const {
    theme: t,
    classGroups: n
  } = e;
  return wy(n, t);
}, wy = (e, t) => {
  const n = zc();
  for (const r in e) {
    const o = e[r];
    zi(o, n, r, t);
  }
  return n;
}, zi = (e, t, n, r) => {
  const o = e.length;
  for (let s = 0; s < o; s++) {
    const i = e[s];
    _y(i, t, n, r);
  }
}, _y = (e, t, n, r) => {
  if (typeof e == "string") {
    xy(e, t, n);
    return;
  }
  if (typeof e == "function") {
    Cy(e, t, n, r);
    return;
  }
  Sy(e, t, n, r);
}, xy = (e, t, n) => {
  const r = e === "" ? t : Uc(t, e);
  r.classGroupId = n;
}, Cy = (e, t, n, r) => {
  if (Ay(e)) {
    zi(e(r), t, n, r);
    return;
  }
  t.validators === null && (t.validators = []), t.validators.push(my(n, e));
}, Sy = (e, t, n, r) => {
  const o = Object.entries(e), s = o.length;
  for (let i = 0; i < s; i++) {
    const [l, a] = o[i];
    zi(a, Uc(t, l), n, r);
  }
}, Uc = (e, t) => {
  let n = e;
  const r = t.split(ko), o = r.length;
  for (let s = 0; s < o; s++) {
    const i = r[s];
    let l = n.nextPart.get(i);
    l || (l = zc(), n.nextPart.set(i, l)), n = l;
  }
  return n;
}, Ay = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Ey = (e) => {
  if (e < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let t = 0, n = /* @__PURE__ */ Object.create(null), r = /* @__PURE__ */ Object.create(null);
  const o = (s, i) => {
    n[s] = i, t++, t > e && (t = 0, r = n, n = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(s) {
      let i = n[s];
      if (i !== void 0)
        return i;
      if ((i = r[s]) !== void 0)
        return o(s, i), i;
    },
    set(s, i) {
      s in n ? n[s] = i : o(s, i);
    }
  };
}, vr = "!", ga = ":", Oy = [], va = (e, t, n, r, o) => ({
  modifiers: e,
  hasImportantModifier: t,
  baseClassName: n,
  maybePostfixModifierPosition: r,
  isExternal: o
}), Ty = (e) => {
  const {
    prefix: t,
    experimentalParseClassName: n
  } = e;
  let r = (o) => {
    const s = [];
    let i = 0, l = 0, a = 0, u;
    const c = o.length;
    for (let v = 0; v < c; v++) {
      const _ = o[v];
      if (i === 0 && l === 0) {
        if (_ === ga) {
          s.push(o.slice(a, v)), a = v + 1;
          continue;
        }
        if (_ === "/") {
          u = v;
          continue;
        }
      }
      if (_ === "[") i++;
      else if (_ === "]") i--;
      else if (_ === "(") l++;
      else if (_ === ")") l--;
      else if (_ === "\\") v++;
      else if (_ === '"' || _ === "'")
        for (; ++v < c; ) {
          const b = o[v];
          if (b === "\\") v++;
          else if (b === _) break;
        }
    }
    const f = s.length === 0 ? o : o.slice(a);
    let d = f, p = !1;
    f.endsWith(vr) ? (d = f.slice(0, -1), p = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      f.startsWith(vr) && (d = f.slice(1), p = !0)
    );
    const h = p && f.startsWith(vr) ? vr.length : 0, m = u && u > a ? u - a - h : void 0;
    return va(s, p, d, m);
  };
  if (t) {
    const o = t + ga, s = r;
    r = (i) => i.startsWith(o) ? s(i.slice(o.length)) : va(Oy, !1, i, void 0, !0);
  }
  if (n) {
    const o = r;
    r = (s) => n({
      className: s,
      parseClassName: o
    });
  }
  return r;
}, Py = (e) => {
  const t = /* @__PURE__ */ new Map();
  return e.orderSensitiveModifiers.forEach((n, r) => {
    t.set(n, 1e6 + r);
  }), (n) => {
    const r = [];
    let o = [];
    for (let s = 0; s < n.length; s++) {
      const i = n[s], l = i[0] === "[", a = t.has(i);
      l || a ? (o.length > 0 && (o.sort(), r.push(...o), o = []), r.push(i)) : o.push(i);
    }
    return o.length > 0 && (o.sort(), r.push(...o)), r;
  };
}, ky = (e) => ({
  cache: Ey(e.cacheSize),
  parseClassName: Ty(e),
  sortModifiers: Py(e),
  postfixLookupClassGroupIds: My(e),
  ...vy(e)
}), My = (e) => {
  const t = /* @__PURE__ */ Object.create(null), n = e.postfixLookupClassGroups;
  if (n)
    for (let r = 0; r < n.length; r++)
      t[n[r]] = !0;
  return t;
}, Ry = /\s+/, Iy = (e, t) => {
  const {
    parseClassName: n,
    getClassGroupId: r,
    getConflictingClassGroupIds: o,
    sortModifiers: s,
    postfixLookupClassGroupIds: i
  } = t, l = [], a = e.trim().split(Ry);
  let u = "";
  for (let c = a.length - 1; c >= 0; c -= 1) {
    const f = a[c], {
      isExternal: d,
      modifiers: p,
      hasImportantModifier: h,
      baseClassName: m,
      maybePostfixModifierPosition: v
    } = n(f);
    if (d) {
      u = f + (u.length > 0 ? " " + u : u);
      continue;
    }
    let _ = !!v, b;
    if (_) {
      const E = m.substring(0, v);
      b = r(E);
      const C = b && i[b] ? r(m) : void 0;
      C && C !== b && (b = C, _ = !1);
    } else
      b = r(m);
    if (!b) {
      if (!_) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      if (b = r(m), !b) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      _ = !1;
    }
    const w = p.length === 0 ? "" : p.length === 1 ? p[0] : s(p).join(":"), x = h ? w + vr : w, O = x + b;
    if (l.indexOf(O) > -1)
      continue;
    l.push(O);
    const D = o(b, _);
    for (let E = 0; E < D.length; ++E) {
      const C = D[E];
      l.push(x + C);
    }
    u = f + (u.length > 0 ? " " + u : u);
  }
  return u;
}, Dy = (...e) => {
  let t = 0, n, r, o = "";
  for (; t < e.length; )
    (n = e[t++]) && (r = Wc(n)) && (o && (o += " "), o += r);
  return o;
}, Wc = (e) => {
  if (typeof e == "string")
    return e;
  let t, n = "";
  for (let r = 0; r < e.length; r++)
    e[r] && (t = Wc(e[r])) && (n && (n += " "), n += t);
  return n;
}, Fy = (e, ...t) => {
  let n, r, o, s;
  const i = (a) => {
    const u = t.reduce((c, f) => f(c), e());
    return n = ky(u), r = n.cache.get, o = n.cache.set, s = l, l(a);
  }, l = (a) => {
    const u = r(a);
    if (u)
      return u;
    const c = Iy(a, n);
    return o(a, c), c;
  };
  return s = i, (...a) => s(Dy(...a));
}, qy = [], qe = (e) => {
  const t = (n) => n[e] || qy;
  return t.isThemeGetter = !0, t.themeKey = e, t;
}, Kc = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Gc = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Ly = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Ny = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, By = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, $y = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Yc = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, jy = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Vy = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, zy = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, sn = (e) => Ly.test(e), ue = (e) => !!e && !Number.isNaN(Number(e)), wt = (e) => !!e && Number.isInteger(Number(e)), Ps = (e) => e.endsWith("%") && ue(e.slice(0, -1)), qt = (e) => Ny.test(e), Xc = () => !0, Hy = (e) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (By.test(e) || $y.test(e)) && !Yc.test(e)
), Uy = (e) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  jy.test(e) && !Yc.test(e)
), Hi = () => !1, Wy = (e) => Vy.test(e), Ky = (e) => zy.test(e), Gy = (e) => !V(e) && !z(e), Yy = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), Xy = (e) => rn(e, Qc, Hi), V = (e) => Kc.test(e), Tn = (e) => rn(e, ef, Hy), Jy = (e) => rn(e, tf, Uy), Zy = (e) => rn(e, ab, ue), Qy = (e) => rn(e, rf, Xc), eb = (e) => rn(e, nf, Hi), tb = (e) => rn(e, Jc, Hi), nb = (e) => rn(e, Zc, Ky), oo = (e) => rn(e, of, Wy), z = (e) => Gc.test(e), Hn = (e) => Cn(e, ef), rb = (e) => Cn(e, tf, !0), ob = (e) => Cn(e, nf), ya = (e) => Cn(e, Jc), sb = (e) => Cn(e, Qc), ib = (e) => Cn(e, Zc), so = (e) => Cn(e, of, !0), lb = (e) => Cn(e, rf, !0), rn = (e, t, n) => {
  const r = Kc.exec(e);
  return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, Cn = (e, t, n = !1) => {
  const r = Gc.exec(e);
  return r ? r[1] ? t(r[1]) : n : !1;
}, Jc = (e) => e === "position" || e === "percentage", Zc = (e) => e === "image" || e === "url", Qc = (e) => e === "length" || e === "size" || e === "bg-size", ef = (e) => e === "length", tf = (e) => e !== "color", ab = (e) => e === "number", nf = (e) => e === "family-name", rf = (e) => e === "number" || e === "weight", of = (e) => e === "shadow", ub = () => {
  const e = qe("color"), t = qe("font"), n = qe("text"), r = qe("font-weight"), o = qe("tracking"), s = qe("leading"), i = qe("breakpoint"), l = qe("container"), a = qe("spacing"), u = qe("radius"), c = qe("shadow"), f = qe("inset-shadow"), d = qe("text-shadow"), p = qe("drop-shadow"), h = qe("blur"), m = qe("perspective"), v = qe("aspect"), _ = qe("ease"), b = qe("animate"), w = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], x = () => [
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
  ], O = () => [...x(), z, V], D = () => ["auto", "hidden", "clip", "visible", "scroll"], E = () => ["auto", "contain", "none"], C = () => [z, V, a], q = () => [sn, "full", "auto", ...C()], W = () => [wt, "none", "subgrid", z, V], X = () => ["auto", {
    span: ["full", wt, z, V]
  }, wt, z, V], I = () => [wt, "auto", z, V], ne = () => ["auto", "min", "max", "fr", ue, z, V], ie = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], ve = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], J = () => ["auto", ...C()], le = () => [sn, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...C()], re = () => [l, sn, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...C()], Ee = () => [sn, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...C()], F = () => [e, z, V], Te = () => [...x(), ya, tb, {
    position: [z, V]
  }], R = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], K = () => ["auto", "cover", "contain", sb, Xy, {
    size: [z, V]
  }], ee = () => [Ps, Hn, Tn], fe = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    u,
    z,
    V
  ], be = () => ["", ue, Hn, Tn], ut = () => ["solid", "dashed", "dotted", "double"], mt = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], we = () => [ue, Ps, rb, Jy], Bn = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    h,
    z,
    V
  ], g = () => ["none", ue, z, V], y = () => ["none", ue, z, V], A = () => [ue, z, V], M = () => [sn, "full", ...C()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [qt],
      breakpoint: [qt],
      color: [Xc],
      container: [qt],
      "drop-shadow": [qt],
      ease: ["in", "out", "in-out"],
      font: [Gy],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [qt],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [qt],
      shadow: [qt],
      spacing: ["px", ue],
      text: [qt],
      "text-shadow": [qt],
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
        aspect: ["auto", "square", sn, V, z, v]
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
        "@container": ["", "normal", "size", z, V]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [Yy],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [ue, "auto", V, z, l]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": w()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": w()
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
        contain: ["none", "content", "strict", z, V]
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
        object: O()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: D()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": D()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": D()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: E()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": E()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": E()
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
        inset: q()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": q()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": q()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": q(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: q()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": q(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: q()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": q()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": q()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: q()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: q()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: q()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: q()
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
        z: [wt, "auto", z, V]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [sn, "full", "auto", l, ...C()]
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
        flex: [ue, sn, "auto", "initial", "none", z, V]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", ue, z, V]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", ue, z, V]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [wt, "first", "last", "none", z, V]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": W()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: X()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": I()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": I()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": W()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: X()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": I()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": I()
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
        "auto-cols": ne()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": ne()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: C()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": C()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": C()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...ie(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...ve(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...ve()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...ie()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...ve(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...ve(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": ie()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...ve(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...ve()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: C()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: C()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: C()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: C()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: C()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: C()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: C()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: C()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: C()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: C()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: C()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: J()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: J()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: J()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: J()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: J()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: J()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: J()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: J()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: J()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: J()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: J()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": C()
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
        "space-y": C()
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
        size: le()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...re()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...re()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...re()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...Ee()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...Ee()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...Ee()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [l, "screen", ...le()]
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
          ...le()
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
            screen: [i]
          },
          ...le()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...le()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...le()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...le()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", n, Hn, Tn]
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
        font: [r, lb, Qy]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", Ps, z, V]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [ob, eb, t]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [z, V]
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
        tracking: [o, z, V]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [ue, "none", z, V]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: [
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          s,
          ...C()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", z, V]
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
        list: ["disc", "decimal", "none", z, V]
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
        placeholder: F()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: F()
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
        decoration: [...ut(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [ue, "from-font", "auto", Hn, ya, Tn]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: F()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [ue, "auto", z, V]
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
        indent: C()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [wt, z, V]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", z, V]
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
        content: ["none", z, V]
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
        bg: Te()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: R()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: K()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, wt, z, V],
          radial: ["", z, V],
          conic: ["", wt, z, V]
        }, ib, nb]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: F()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: ee()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: ee()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: ee()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: F()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: F()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: F()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: fe()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": fe()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": fe()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": fe()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": fe()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": fe()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": fe()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": fe()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": fe()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": fe()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": fe()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": fe()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": fe()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": fe()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": fe()
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: be()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": be()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": be()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": be()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": be()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": be()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": be()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": be()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": be()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": be()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": be()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": be()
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
        "divide-y": be()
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
        border: [...ut(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...ut(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: F()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": F()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": F()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": F()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": F()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": F()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": F()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": F()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": F()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": F()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": F()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: F()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...ut(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [ue, z, V]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", ue, Hn, Tn]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: F()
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
          c,
          so,
          oo
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: F()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", f, so, oo]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": F()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: be()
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
        ring: F()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [ue, Tn]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": F()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": be()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": F()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", d, so, oo]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": F()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [ue, z, V]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...mt(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": mt()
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
        "mask-linear": [ue, z, V]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": we()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": we()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": F()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": F()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": we()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": we()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": F()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": F()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": we()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": we()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": F()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": F()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": we()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": we()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": F()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": F()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": we()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": we()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": F()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": F()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": we()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": we()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": F()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": F()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": we()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": we()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": F()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": F()
      }],
      "mask-image-radial": [{
        "mask-radial": [z, V]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": we()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": we()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": F()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": F()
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
        "mask-radial-at": O()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [ue, z, V]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": we()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": we()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": F()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": F()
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
        mask: Te()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: R()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: K()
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
        mask: ["none", z, V]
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
          z,
          V
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: Bn()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [ue, z, V]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [ue, z, V]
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
          p,
          so,
          oo
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": F()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", ue, z, V]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [ue, z, V]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", ue, z, V]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [ue, z, V]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", ue, z, V]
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
          z,
          V
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": Bn()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [ue, z, V]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [ue, z, V]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", ue, z, V]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [ue, z, V]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", ue, z, V]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [ue, z, V]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [ue, z, V]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", ue, z, V]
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
        "border-spacing": C()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": C()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": C()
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
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", z, V]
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
        duration: [ue, "initial", z, V]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", _, z, V]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [ue, z, V]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", b, z, V]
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
        perspective: [m, z, V]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": O()
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: g()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": g()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": g()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": g()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: y()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": y()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": y()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": y()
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
        skew: A()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": A()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": A()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [z, V, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: O()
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
        translate: M()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": M()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": M()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": M()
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
        zoom: [wt, z, V]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: F()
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
        caret: F()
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
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", z, V]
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
        "scrollbar-thumb": F()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": F()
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
        "scroll-m": C()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": C()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": C()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": C()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": C()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": C()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": C()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": C()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": C()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": C()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": C()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": C()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": C()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": C()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": C()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": C()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": C()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": C()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": C()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": C()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": C()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": C()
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
        "will-change": ["auto", "scroll", "contents", "transform", z, V]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...F()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [ue, Hn, Tn, Zy]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...F()]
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
}, cb = /* @__PURE__ */ Fy(ub);
function zr(...e) {
  return cb(Vc(e));
}
const zb = {
  __name: "Button",
  props: {
    variant: { type: String, default: void 0 },
    size: { type: String, default: void 0 },
    as: { type: [String, Object], default: "button" },
    asChild: { type: Boolean, default: !1 },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(Ze), {
      as: e.as,
      "as-child": e.asChild,
      type: e.as === "button" && !e.asChild ? n.$attrs.type || "button" : void 0,
      class: en(S(zr)(S(fb)({ variant: e.variant, size: e.size }), t.class))
    }, {
      default: te(() => [
        ce(n.$slots, "default")
      ]),
      _: 3
    }, 8, ["as", "as-child", "type", "class"]));
  }
}, fb = py(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
        "icon-sm": "h-8 w-8"
      }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
), Hb = {
  __name: "SheetTitle",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(tg), {
      class: en(S(zr)("text-lg font-semibold text-foreground", t.class))
    }, {
      default: te(() => [
        ce(n.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, Ub = {
  __name: "SheetDescription",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(Gm), {
      class: en(S(zr)("text-sm text-muted-foreground", t.class))
    }, {
      default: te(() => [
        ce(n.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, Wb = (e) => String(e ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function Kb(e) {
  var r, o;
  const n = String(e || "?").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean);
  return ((((r = n[0]) == null ? void 0 : r[0]) || "?") + (((o = n[1]) == null ? void 0 : o[0]) || "")).toUpperCase();
}
const Gb = {
  __name: "DropdownMenuContent",
  props: {
    align: { type: String, default: "center" },
    side: { type: String, default: "bottom" },
    sideOffset: { type: Number, default: 4 },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(ay), null, {
      default: te(() => [
        Se(S(oy), {
          align: e.align,
          side: e.side,
          "side-offset": e.sideOffset,
          class: en(S(zr)("z-[280] min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", t.class))
        }, {
          default: te(() => [
            ce(n.$slots, "default")
          ]),
          _: 3
        }, 8, ["align", "side", "side-offset", "class"])
      ]),
      _: 3
    }));
  }
}, Yb = {
  __name: "DropdownMenuItem",
  props: {
    inset: { type: Boolean, default: !1 },
    variant: { type: String, default: "default" },
    class: { type: null, default: void 0 }
  },
  setup(e) {
    const t = e;
    return (n, r) => (Q(), se(S(iy), {
      class: en(S(zr)("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0", e.inset && "pl-8", e.variant === "destructive" && "text-destructive focus:bg-destructive/10 focus:text-destructive", t.class))
    }, {
      default: te(() => [
        ce(n.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
};
export {
  Ch as $,
  Gm as A,
  Tb as B,
  es as C,
  Ob as D,
  Sb as E,
  tg as F,
  fg as G,
  dn as H,
  Bl as I,
  Yt as J,
  ug as K,
  ag as L,
  em as M,
  Qo as N,
  Zo as O,
  Ze as P,
  cg as Q,
  Fe as R,
  dg as S,
  wc as T,
  Pi as U,
  Mb as V,
  Si as W,
  Gs as X,
  xb as Y,
  hh as Z,
  Rb as _,
  rt as a,
  mc as a$,
  Se as a0,
  eh as a1,
  sd as a2,
  Uo as a3,
  Cb as a4,
  kb as a5,
  Fr as a6,
  lt as a7,
  up as a8,
  Wu as a9,
  Kb as aA,
  Gb as aB,
  Yb as aC,
  Lb as aD,
  Vb as aE,
  vb as aF,
  Hb as aG,
  Ub as aH,
  Bb as aI,
  Rh as aJ,
  jr as aK,
  Ed as aL,
  dh as aM,
  rr as aN,
  Yh as aO,
  Gu as aP,
  pe as aQ,
  hg as aR,
  jh as aS,
  Ov as aT,
  $h as aU,
  Ti as aV,
  nc as aW,
  uc as aX,
  cc as aY,
  gn as aZ,
  wb as a_,
  ki as aa,
  lc as ab,
  Pv as ac,
  mi as ad,
  cu as ae,
  Mi as af,
  pb as ag,
  ac as ah,
  Sg as ai,
  Vi as aj,
  en as ak,
  zr as al,
  hn as am,
  Ru as an,
  ep as ao,
  Cf as ap,
  zb as aq,
  py as ar,
  pn as as,
  Vs as at,
  jb as au,
  Le as av,
  Sd as aw,
  $b as ax,
  Wb as ay,
  Nb as az,
  It as b,
  bn as b0,
  hc as b1,
  Jt as b2,
  Lm as b3,
  tm as b4,
  _b as b5,
  cd as b6,
  sc as b7,
  gb as b8,
  mb as b9,
  hb as ba,
  Fl as bb,
  kn as bc,
  Kp as bd,
  Ab as be,
  Pb as bf,
  Dv as bg,
  qb as bh,
  kr as bi,
  He as bj,
  Fb as bk,
  Ln as bl,
  lg as bm,
  ts as bn,
  Ib as bo,
  _g as bp,
  yb as bq,
  j as c,
  ae as d,
  So as e,
  Zh as f,
  Dr as g,
  se as h,
  bb as i,
  te as j,
  ce as k,
  S as l,
  Me as m,
  $e as n,
  at as o,
  Eb as p,
  Q as q,
  U as r,
  zt as s,
  Vr as t,
  Re as u,
  Hu as v,
  de as w,
  Rt as x,
  Lo as y,
  Br as z
};
