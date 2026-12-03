var Wd = Object.defineProperty;
var Ia = (e) => {
  throw TypeError(e);
};
var Kd = (e, t, n) => t in e ? Wd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Lt = (e, t, n) => Kd(e, typeof t != "symbol" ? t + "" : t, n), Gd = (e, t, n) => t.has(e) || Ia("Cannot " + n);
var io = (e, t, n) => (Gd(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ma = (e, t, n) => t.has(e) ? Ia("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Fl(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Ce = {}, cr = [], Wt = () => {
}, ec = () => !1, ji = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Hi = (e) => e.startsWith("onUpdate:"), Fe = Object.assign, ql = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Xd = Object.prototype.hasOwnProperty, _e = (e, t) => Xd.call(e, t), J = Array.isArray, Ln = (e) => $r(e) === "[object Map]", bi = (e) => $r(e) === "[object Set]", Da = (e) => $r(e) === "[object Date]", re = (e) => typeof e == "function", ke = (e) => typeof e == "string", yt = (e) => typeof e == "symbol", Se = (e) => e !== null && typeof e == "object", tc = (e) => (Se(e) || re(e)) && re(e.then) && re(e.catch), nc = Object.prototype.toString, $r = (e) => nc.call(e), Yd = (e) => $r(e).slice(8, -1), rc = (e) => $r(e) === "[object Object]", Vi = (e) => ke(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, mo = /* @__PURE__ */ Fl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Jd = 1e4, zi = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((r) => {
    const o = t[r];
    return o !== void 0 ? o : (++n > Jd && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r));
  });
}, Qd = /-\w/g, Qe = /* @__PURE__ */ zi((e) => e.replace(Qd, (t) => t.slice(1).toUpperCase())), Zd = /\B([A-Z])/g, An = /* @__PURE__ */ zi(
  (e) => e.replace(Zd, "-$1").toLowerCase()
), Ui = /* @__PURE__ */ zi((e) => e.charAt(0).toUpperCase() + e.slice(1)), vo = /* @__PURE__ */ zi((e) => e ? `on${Ui(e)}` : ""), Ye = (e, t) => !Object.is(e, t), pi = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, oc = (e, t, n, r = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: r,
    value: n
  });
}, Bl = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, ep = (e) => {
  const t = ke(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let Ra;
const Wi = () => Ra || (Ra = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function jr(e) {
  if (J(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const r = e[n], o = ke(r) ? op(r) : jr(r);
      if (o)
        for (const i in o)
          t[i] = o[i];
    }
    return t;
  } else if (ke(e) || Se(e))
    return e;
}
const tp = /;(?![^(]*\))/g, np = /:([^]+)/, rp = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function op(e) {
  const t = {};
  return e.replace(rp, (n) => n.startsWith("/*") ? "" : n).split(tp).forEach((n) => {
    if (n) {
      const r = n.split(np);
      r.length > 1 && (t[r[0].trim()] = r[1].trim());
    }
  }), t;
}
function vr(e) {
  let t = "";
  if (ke(e))
    t = e;
  else if (J(e))
    for (let n = 0; n < e.length; n++) {
      const r = vr(e[n]);
      r && (t += r + " ");
    }
  else if (Se(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
function ko(e) {
  if (!e) return null;
  let { class: t, style: n } = e;
  return t && !ke(t) && (e.class = vr(t)), n && (e.style = jr(n)), e;
}
const ip = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", sp = /* @__PURE__ */ Fl(ip);
function ic(e) {
  return !!e || e === "";
}
function lp(e, t, n) {
  if (e.length !== t.length) return !1;
  let r = !0;
  for (let o = 0; r && o < e.length; o++)
    r = kr(e[o], t[o], n);
  return r;
}
function ka(e, t, n) {
  if (e.size !== t.size) return !1;
  const r = Array.from(t), o = new Uint8Array(r.length);
  for (const i of e) {
    let s = -1;
    for (let l = 0; l < r.length; l++)
      if (!o[l] && kr(i, r[l], n)) {
        s = l;
        break;
      }
    if (s < 0) return !1;
    o[s] = 1;
  }
  return !0;
}
function ap(e, t, n) {
  let r = Ln(e), o = Ln(t);
  if (r || o || (r = bi(e), o = bi(t), r || o))
    return r && o ? ka(e, t, n) : !1;
  const i = Object.keys(e).length, s = Object.keys(t).length;
  if (i !== s)
    return !1;
  for (const l in e) {
    const a = _e(e, l), c = _e(t, l);
    if (a && !c || !a && c || !kr(e[l], t[l], n))
      return !1;
  }
  return qa(e) === qa(t);
}
function Fa(e, t, n, r) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [o, i] = n;
  if (o.has(e) || i.has(t))
    return o.get(e) === t && i.get(t) === e;
  o.set(e, t), i.set(t, e);
  const s = r(e, t, n);
  return o.delete(e), i.delete(t), s;
}
function kr(e, t, n) {
  if (e === t) return !0;
  let r = Da(e), o = Da(t);
  return r || o ? r && o ? e.getTime() === t.getTime() : !1 : (r = yt(e), o = yt(t), r || o ? e === t : (r = J(e), o = J(t), r || o ? r && o ? Fa(e, t, n, lp) : !1 : (r = Se(e), o = Se(t), r || o ? !r || !o ? !1 : Fa(e, t, n, ap) : String(e) === String(t))));
}
function qa(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? $r(e) : String(e);
}
const sc = (e) => !!(e && e.__v_isRef === !0), up = (e) => ke(e) ? e : e == null ? "" : J(e) || Se(e) && (e.toString === nc || !re(e.toString)) ? sc(e) ? up(e.value) : JSON.stringify(e, lc, 2) : String(e), lc = (e, t) => sc(t) ? lc(e, t.value) : Ln(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [r, o], i) => (n[Ms(r, i) + " =>"] = o, n),
    {}
  )
} : bi(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Ms(n))
} : yt(t) ? Ms(t) : Se(t) && !J(t) && !rc(t) ? String(t) : t, Ms = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    yt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ve;
class ac {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Ve && (Ve.active ? (this.parent = Ve, this.index = (Ve.scopes || (Ve.scopes = [])).push(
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
      const n = Ve;
      try {
        return Ve = this, t();
      } finally {
        Ve = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Ve, Ve = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Ve === this)
        Ve = this.prevScope;
      else {
        let t = Ve;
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
function uc(e) {
  return new ac(e);
}
function yr() {
  return Ve;
}
function Hr(e, t = !1) {
  Ve && (Ve.active ? Ve.cleanups.push(e) : e());
}
let De;
const Ds = /* @__PURE__ */ new WeakSet();
class cc {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ve && (Ve.active ? Ve.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Ds.has(this) && (Ds.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || dc(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Ba(this), pc(this);
    const t = De, n = Rt;
    De = this, Rt = !0;
    try {
      return this.fn();
    } finally {
      hc(this), De = t, Rt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        $l(t);
      this.deps = this.depsTail = void 0, Ba(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Ds.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    rl(this) && this.run();
  }
  get dirty() {
    return rl(this);
  }
}
let fc = 0, yo, bo;
function dc(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = bo, bo = e;
    return;
  }
  e.next = yo, yo = e;
}
function Ll() {
  fc++;
}
function Nl() {
  if (--fc > 0)
    return;
  if (bo) {
    let t = bo;
    for (bo = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; yo; ) {
    let t = yo;
    for (yo = void 0; t; ) {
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
function pc(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function hc(e) {
  let t, n = e.depsTail, r = n;
  for (; r; ) {
    const o = r.prevDep;
    r.version === -1 ? (r === n && (n = o), $l(r), cp(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = o;
  }
  e.deps = t, e.depsTail = n;
}
function rl(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (gc(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function gc(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ao) || (e.globalVersion = Ao, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !rl(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = De, r = Rt;
  De = e, Rt = !0;
  try {
    pc(e);
    const o = e.fn(e._value);
    (t.version === 0 || Ye(o, e._value)) && (e.flags |= 128, e._value = o, t.version++);
  } catch (o) {
    throw t.version++, o;
  } finally {
    De = n, Rt = r, hc(e), e.flags &= -3;
  }
}
function $l(e, t = !1) {
  const { dep: n, prevSub: r, nextSub: o } = e;
  if (r && (r.nextSub = o, e.prevSub = void 0), o && (o.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
    n.computed.flags &= -5;
    for (let i = n.computed.deps; i; i = i.nextDep)
      $l(i, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function cp(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Rt = !0;
const mc = [];
function Kt() {
  mc.push(Rt), Rt = !1;
}
function Gt() {
  const e = mc.pop();
  Rt = e === void 0 ? !0 : e;
}
function Ba(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = De;
    De = void 0;
    try {
      t();
    } finally {
      De = n;
    }
  }
}
let Ao = 0;
class fp {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ki {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!De || !Rt || De === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== De)
      n = this.activeLink = new fp(De, this), De.deps ? (n.prevDep = De.depsTail, De.depsTail.nextDep = n, De.depsTail = n) : De.deps = De.depsTail = n, vc(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const r = n.nextDep;
      r.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = r), n.prevDep = De.depsTail, n.nextDep = void 0, De.depsTail.nextDep = n, De.depsTail = n, De.deps === n && (De.deps = r);
    }
    return n;
  }
  trigger(t) {
    this.version++, Ao++, this.notify(t);
  }
  notify(t) {
    Ll();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Nl();
    }
  }
}
function vc(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let r = t.deps; r; r = r.nextDep)
        vc(r);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const wi = /* @__PURE__ */ new WeakMap(), dr = /* @__PURE__ */ Symbol(
  ""
), ol = /* @__PURE__ */ Symbol(
  ""
), So = /* @__PURE__ */ Symbol(
  ""
);
function st(e, t, n) {
  if (Rt && De) {
    let r = wi.get(e);
    r || wi.set(e, r = /* @__PURE__ */ new Map());
    let o = r.get(n);
    o || (r.set(n, o = new Ki()), o.map = r, o.key = n), o.track();
  }
}
function pn(e, t, n, r, o, i) {
  const s = wi.get(e);
  if (!s) {
    Ao++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (Ll(), t === "clear")
    s.forEach(l);
  else {
    const a = J(e), c = a && Vi(n);
    if (a && n === "length") {
      const u = Number(r);
      s.forEach((f, d) => {
        (d === "length" || d === So || !yt(d) && d >= u) && l(f);
      });
    } else
      switch ((n !== void 0 || s.has(void 0)) && l(s.get(n)), c && l(s.get(So)), t) {
        case "add":
          a ? c && l(s.get("length")) : (l(s.get(dr)), Ln(e) && l(s.get(ol)));
          break;
        case "delete":
          a || (l(s.get(dr)), Ln(e) && l(s.get(ol)));
          break;
        case "set":
          Ln(e) && l(s.get(dr));
          break;
      }
  }
  Nl();
}
function dp(e, t) {
  const n = wi.get(e);
  return n && n.get(t);
}
function Tr(e) {
  const t = /* @__PURE__ */ be(e);
  return t === e || (st(t, "iterate", So), /* @__PURE__ */ vt(e)) ? t : /* @__PURE__ */ kt(e) ? /* @__PURE__ */ Nn(e) ? t.map((n) => $n(St(n))) : t.map($n) : t.map(St);
}
function Gi(e) {
  return st(e = /* @__PURE__ */ be(e), "iterate", So), e;
}
function Ht(e, t) {
  return /* @__PURE__ */ kt(e) ? $n(/* @__PURE__ */ Nn(e) ? St(t) : t) : St(t);
}
const pp = {
  __proto__: null,
  [Symbol.iterator]() {
    return Rs(this, Symbol.iterator, (e) => Ht(this, e));
  },
  concat(...e) {
    return Tr(this).concat(
      ...e.map((t) => J(t) ? Tr(t) : t)
    );
  },
  entries() {
    return Rs(this, "entries", (e) => (e[1] = Ht(this, e[1]), e));
  },
  every(e, t) {
    return un(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return un(
      this,
      "filter",
      e,
      t,
      (n) => n.map((r) => Ht(this, r)),
      arguments
    );
  },
  find(e, t) {
    return un(
      this,
      "find",
      e,
      t,
      (n) => Ht(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return un(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return un(
      this,
      "findLast",
      e,
      t,
      (n) => Ht(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return un(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return un(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return ks(this, "includes", e);
  },
  indexOf(...e) {
    return ks(this, "indexOf", e);
  },
  join(e) {
    return Tr(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return ks(this, "lastIndexOf", e);
  },
  map(e, t) {
    return un(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return so(this, "pop");
  },
  push(...e) {
    return so(this, "push", e);
  },
  reduce(e, ...t) {
    return Na(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Na(this, "reduceRight", e, t);
  },
  shift() {
    return so(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return un(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return so(this, "splice", e);
  },
  toReversed() {
    return Tr(this).toReversed();
  },
  toSorted(e) {
    return Tr(this).toSorted(e);
  },
  toSpliced(...e) {
    return Tr(this).toSpliced(...e);
  },
  unshift(...e) {
    return so(this, "unshift", e);
  },
  values() {
    return Rs(this, "values", (e) => Ht(this, e));
  }
};
function Rs(e, t, n) {
  const r = Gi(e), o = r[t], i = o.call(r);
  if (r !== e && !/* @__PURE__ */ vt(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(i));
      return s.next = () => La(i.next(), n), o !== yc[t] && Object.defineProperties(s, {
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
    i._next = i.next, i.next = () => La(i._next(), n);
  }
  return i;
}
function La(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const yc = Array.prototype;
function un(e, t, n, r, o, i) {
  const s = Gi(e), l = s !== e && !/* @__PURE__ */ vt(e), a = s[t];
  if (a !== yc[t]) {
    const f = a.apply(e, i);
    return l ? St(f) : f;
  }
  let c = n;
  s !== e && (l ? c = function(f, d) {
    return n.call(this, Ht(e, f), d, e);
  } : n.length > 2 && (c = function(f, d) {
    return n.call(this, f, d, e);
  }));
  const u = a.call(s, c, r);
  return l && o ? o(u) : u;
}
function Na(e, t, n, r) {
  const o = Gi(e), i = o !== e && !/* @__PURE__ */ vt(e);
  let s = n, l = !1;
  o !== e && (i ? (l = r.length === 0, s = function(c, u, f) {
    return l && (l = !1, c = Ht(e, c)), n.call(this, c, Ht(e, u), f, e);
  }) : n.length > 3 && (s = function(c, u, f) {
    return n.call(this, c, u, f, e);
  }));
  const a = o[t](s, ...r);
  return l ? Ht(e, a) : a;
}
function ks(e, t, n) {
  const r = /* @__PURE__ */ be(e);
  st(r, "iterate", So);
  const o = r[t](...n);
  return (o === -1 || o === !1) && /* @__PURE__ */ Ji(n[0]) ? (n[0] = /* @__PURE__ */ be(n[0]), r[t](...n)) : o;
}
function so(e, t, n = []) {
  Kt(), Ll();
  const r = (/* @__PURE__ */ be(e))[t].apply(e, n);
  return Nl(), Gt(), r;
}
const hp = /* @__PURE__ */ Fl("__proto__,__v_isRef,__isVue"), bc = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(yt)
);
function gp(e) {
  yt(e) || (e = String(e));
  const t = /* @__PURE__ */ be(this);
  return st(t, "has", e), t.hasOwnProperty(e);
}
class wc {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, r) {
    if (n === "__v_skip") return t.__v_skip;
    const o = this._isReadonly, i = this._isShallow;
    if (n === "__v_isReactive")
      return !o;
    if (n === "__v_isReadonly")
      return o;
    if (n === "__v_isShallow")
      return i;
    if (n === "__v_raw")
      return r === (o ? i ? Ec : Sc : i ? Ac : Cc).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(r) ? t : void 0;
    const s = J(t);
    if (!o) {
      let a;
      if (s && (a = pp[n]))
        return a;
      if (n === "hasOwnProperty")
        return gp;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Te(t) ? t : r
    );
    if ((yt(n) ? bc.has(n) : hp(n)) || (o || st(t, "get", n), i))
      return l;
    if (/* @__PURE__ */ Te(l)) {
      const a = s && Vi(n) ? l : l.value;
      return o && Se(a) ? /* @__PURE__ */ sl(a) : a;
    }
    return Se(l) ? o ? /* @__PURE__ */ sl(l) : /* @__PURE__ */ Xt(l) : l;
  }
}
class _c extends wc {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, r, o) {
    let i = t[n];
    const s = J(t) && Vi(n);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ kt(i);
      if (!/* @__PURE__ */ vt(r) && !/* @__PURE__ */ kt(r) && (i = /* @__PURE__ */ be(i), r = /* @__PURE__ */ be(r)), !s && /* @__PURE__ */ Te(i) && !/* @__PURE__ */ Te(r))
        return c || (i.value = r), !0;
    }
    const l = s ? Number(n) < t.length : _e(t, n), a = Reflect.set(
      t,
      n,
      r,
      /* @__PURE__ */ Te(t) ? t : o
    );
    return t === /* @__PURE__ */ be(o) && a && (l ? Ye(r, i) && pn(t, "set", n, r) : pn(t, "add", n, r)), a;
  }
  deleteProperty(t, n) {
    const r = _e(t, n);
    t[n];
    const o = Reflect.deleteProperty(t, n);
    return o && r && pn(t, "delete", n, void 0), o;
  }
  has(t, n) {
    const r = Reflect.has(t, n);
    return (!yt(n) || !bc.has(n)) && st(t, "has", n), r;
  }
  ownKeys(t) {
    return st(
      t,
      "iterate",
      J(t) ? "length" : dr
    ), Reflect.ownKeys(t);
  }
}
class xc extends wc {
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
const mp = /* @__PURE__ */ new _c(), vp = /* @__PURE__ */ new xc(), yp = /* @__PURE__ */ new _c(!0), bp = /* @__PURE__ */ new xc(!0), il = (e) => e, ti = (e) => Reflect.getPrototypeOf(e);
function wp(e, t, n) {
  return function(...r) {
    const o = this.__v_raw, i = /* @__PURE__ */ be(o), s = Ln(i), l = e === "entries" || e === Symbol.iterator && s, a = e === "keys" && s, c = o[e](...r), u = n ? il : t ? $n : St;
    return !t && st(
      i,
      "iterate",
      a ? ol : dr
    ), Fe(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: f, done: d } = c.next();
          return d ? { value: f, done: d } : {
            value: l ? [u(f[0]), u(f[1])] : u(f),
            done: d
          };
        }
      }
    );
  };
}
function ni(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function _p(e, t) {
  const n = {
    get(o) {
      const i = this.__v_raw, s = /* @__PURE__ */ be(i), l = /* @__PURE__ */ be(o);
      e || (Ye(o, l) && st(s, "get", o), st(s, "get", l));
      const { has: a } = ti(s), c = t ? il : e ? $n : St;
      if (a.call(s, o))
        return c(i.get(o));
      if (a.call(s, l))
        return c(i.get(l));
      i !== s && i.get(o);
    },
    get size() {
      const o = this.__v_raw;
      return !e && st(/* @__PURE__ */ be(o), "iterate", dr), o.size;
    },
    has(o) {
      const i = this.__v_raw, s = /* @__PURE__ */ be(i), l = /* @__PURE__ */ be(o);
      return e || (Ye(o, l) && st(s, "has", o), st(s, "has", l)), o === l ? i.has(o) : i.has(o) || i.has(l);
    },
    forEach(o, i) {
      const s = this, l = s.__v_raw, a = /* @__PURE__ */ be(l), c = t ? il : e ? $n : St;
      return !e && st(a, "iterate", dr), l.forEach((u, f) => o.call(i, c(u), c(f), s));
    }
  };
  return Fe(
    n,
    e ? {
      add: ni("add"),
      set: ni("set"),
      delete: ni("delete"),
      clear: ni("clear")
    } : {
      add(o) {
        const i = /* @__PURE__ */ be(this), s = ti(i), l = /* @__PURE__ */ be(o), a = !t && !/* @__PURE__ */ vt(o) && !/* @__PURE__ */ kt(o) ? l : o;
        return s.has.call(i, a) || Ye(o, a) && s.has.call(i, o) || Ye(l, a) && s.has.call(i, l) || (i.add(a), pn(i, "add", a, a)), this;
      },
      set(o, i) {
        !t && !/* @__PURE__ */ vt(i) && !/* @__PURE__ */ kt(i) && (i = /* @__PURE__ */ be(i));
        const s = /* @__PURE__ */ be(this), { has: l, get: a } = ti(s);
        let c = l.call(s, o);
        c || (o = /* @__PURE__ */ be(o), c = l.call(s, o));
        const u = a.call(s, o);
        return s.set(o, i), c ? Ye(i, u) && pn(s, "set", o, i) : pn(s, "add", o, i), this;
      },
      delete(o) {
        const i = /* @__PURE__ */ be(this), { has: s, get: l } = ti(i);
        let a = s.call(i, o);
        a || (o = /* @__PURE__ */ be(o), a = s.call(i, o)), l && l.call(i, o);
        const c = i.delete(o);
        return a && pn(i, "delete", o, void 0), c;
      },
      clear() {
        const o = /* @__PURE__ */ be(this), i = o.size !== 0, s = o.clear();
        return i && pn(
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
    n[o] = wp(o, e, t);
  }), n;
}
function Xi(e, t) {
  const n = _p(e, t);
  return (r, o, i) => o === "__v_isReactive" ? !e : o === "__v_isReadonly" ? e : o === "__v_isShallow" ? t : o === "__v_raw" ? r : Reflect.get(
    _e(n, o) && o in r ? n : r,
    o,
    i
  );
}
const xp = {
  get: /* @__PURE__ */ Xi(!1, !1)
}, Cp = {
  get: /* @__PURE__ */ Xi(!1, !0)
}, Ap = {
  get: /* @__PURE__ */ Xi(!0, !1)
}, Sp = {
  get: /* @__PURE__ */ Xi(!0, !0)
}, Cc = /* @__PURE__ */ new WeakMap(), Ac = /* @__PURE__ */ new WeakMap(), Sc = /* @__PURE__ */ new WeakMap(), Ec = /* @__PURE__ */ new WeakMap();
function Ep(e) {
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
function Xt(e) {
  return /* @__PURE__ */ kt(e) ? e : Yi(
    e,
    !1,
    mp,
    xp,
    Cc
  );
}
// @__NO_SIDE_EFFECTS__
function Op(e) {
  return Yi(
    e,
    !1,
    yp,
    Cp,
    Ac
  );
}
// @__NO_SIDE_EFFECTS__
function sl(e) {
  return Yi(
    e,
    !0,
    vp,
    Ap,
    Sc
  );
}
// @__NO_SIDE_EFFECTS__
function rr(e) {
  return Yi(
    e,
    !0,
    bp,
    Sp,
    Ec
  );
}
function Yi(e, t, n, r, o) {
  if (!Se(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = o.get(e);
  if (i)
    return i;
  const s = Ep(Yd(e));
  if (s === 0)
    return e;
  const l = new Proxy(
    e,
    s === 2 ? r : n
  );
  return o.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function Nn(e) {
  return /* @__PURE__ */ kt(e) ? /* @__PURE__ */ Nn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function kt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function vt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ji(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function be(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ be(t) : e;
}
function ll(e) {
  return !_e(e, "__v_skip") && Object.isExtensible(e) && oc(e, "__v_skip", !0), e;
}
const St = (e) => Se(e) ? /* @__PURE__ */ Xt(e) : e, $n = (e) => Se(e) ? /* @__PURE__ */ sl(e) : e;
// @__NO_SIDE_EFFECTS__
function Te(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function K(e) {
  return Oc(e, !1);
}
// @__NO_SIDE_EFFECTS__
function nt(e) {
  return Oc(e, !0);
}
function Oc(e, t) {
  return /* @__PURE__ */ Te(e) ? e : new Tp(e, t);
}
class Tp {
  constructor(t, n) {
    this.dep = new Ki(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ be(t), this._value = n ? t : St(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, r = this.__v_isShallow || /* @__PURE__ */ vt(t) || /* @__PURE__ */ kt(t);
    t = r ? t : /* @__PURE__ */ be(t), Ye(t, n) && (this._rawValue = t, this._value = r ? t : St(t), this.dep.trigger());
  }
}
function Pp(e) {
  e.dep && e.dep.trigger();
}
function C(e) {
  return /* @__PURE__ */ Te(e) ? e.value : e;
}
function oe(e) {
  return re(e) ? e() : C(e);
}
const Ip = {
  get: (e, t, n) => t === "__v_raw" ? e : C(Reflect.get(e, t, n)),
  set: (e, t, n, r) => {
    const o = e[t];
    return /* @__PURE__ */ Te(o) && !/* @__PURE__ */ Te(n) ? (o.value = n, !0) : Reflect.set(e, t, n, r);
  }
};
function Tc(e) {
  return /* @__PURE__ */ Nn(e) ? e : new Proxy(e, Ip);
}
class Mp {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Ki(), { get: r, set: o } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = r, this._set = o;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function jl(e) {
  return new Mp(e);
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
  const t = J(e) ? new Array(e.length) : {};
  for (const n in e)
    t[n] = Pc(e, n);
  return t;
}
class Dp {
  constructor(t, n, r) {
    this._object = t, this._defaultValue = r, this.__v_isRef = !0, this._value = void 0, this._key = yt(n) ? n : String(n), this._raw = /* @__PURE__ */ be(t);
    let o = !0, i = t;
    if (!J(t) || yt(this._key) || !Vi(this._key))
      do
        o = !/* @__PURE__ */ Ji(i) || /* @__PURE__ */ vt(i);
      while (o && (i = i.__v_raw));
    this._shallow = o;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = C(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ Te(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ Te(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return dp(this._raw, this._key);
  }
}
class Rp {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function kp(e, t, n) {
  return /* @__PURE__ */ Te(e) ? e : re(e) ? new Rp(e) : Se(e) && arguments.length > 1 ? Pc(e, t, n) : /* @__PURE__ */ K(e);
}
function Pc(e, t, n) {
  return new Dp(e, t, n);
}
class Fp {
  constructor(t, n, r) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ki(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ao - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = r;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    De !== this)
      return dc(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return gc(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function qp(e, t, n = !1) {
  let r, o;
  return re(e) ? r = e : (r = e.get, o = e.set), new Fp(r, o, n);
}
const ri = {}, _i = /* @__PURE__ */ new WeakMap();
let or;
function Bp(e, t = !1, n = or) {
  if (n) {
    let r = _i.get(n);
    r || _i.set(n, r = []), r.push(e);
  }
}
function Lp(e, t, n = Ce) {
  const { immediate: r, deep: o, once: i, scheduler: s, augmentJob: l, call: a } = n, c = (b) => o ? b : /* @__PURE__ */ vt(b) || o === !1 || o === 0 ? hn(b, 1) : hn(b);
  let u, f, d, p, h = !1, g = !1;
  if (/* @__PURE__ */ Te(e) ? (f = () => e.value, h = /* @__PURE__ */ vt(e)) : /* @__PURE__ */ Nn(e) ? (f = () => c(e), h = !0) : J(e) ? (g = !0, h = e.some((b) => /* @__PURE__ */ Nn(b) || /* @__PURE__ */ vt(b)), f = () => e.map((b) => {
    if (/* @__PURE__ */ Te(b))
      return b.value;
    if (/* @__PURE__ */ Nn(b))
      return c(b);
    if (re(b))
      return a ? a(b, 2) : b();
  })) : re(e) ? t ? f = a ? () => a(e, 2) : e : f = () => {
    if (d) {
      Kt();
      try {
        d();
      } finally {
        Gt();
      }
    }
    const b = or;
    or = u;
    try {
      return a ? a(e, 3, [p]) : e(p);
    } finally {
      or = b;
    }
  } : f = Wt, t && o) {
    const b = f, E = o === !0 ? 1 / 0 : o;
    f = () => hn(b(), E);
  }
  const v = yr(), y = () => {
    u.stop(), v && v.active && ql(v.effects, u);
  };
  if (i && t) {
    const b = t;
    t = (...E) => {
      try {
        return b(...E);
      } finally {
        y();
      }
    };
  }
  let w = g ? new Array(e.length).fill(ri) : ri;
  const x = (b) => {
    if (!(!(u.flags & 1) || !u.dirty && !b))
      if (t) {
        const E = u.run();
        if (b || o || h || (g ? E.some((F, S) => Ye(F, w[S])) : Ye(E, w))) {
          const F = or;
          Kt();
          try {
            d && d(), or = u;
            const S = [
              E,
              // pass undefined as the old value when it's changed for the first time
              w === ri ? void 0 : g && w[0] === ri ? [] : w,
              p
            ];
            w = E, a ? a(t, 3, S) : (
              // @ts-expect-error
              t(...S)
            );
          } finally {
            or = F, Gt();
          }
        }
      } else
        u.run();
  };
  return l && l(x), u = new cc(f), u.scheduler = s ? () => s(x, !1) : x, p = (b) => Bp(b, !1, u), d = u.onStop = () => {
    const b = _i.get(u);
    if (b) {
      if (a)
        a(b, 4);
      else
        for (const E of b) E();
      _i.delete(u);
    }
  }, t ? r ? x(!0) : w = u.run() : s ? s(x.bind(null, !0), !0) : u.run(), y.pause = u.pause.bind(u), y.resume = u.resume.bind(u), y.stop = y, y;
}
function hn(e, t = 1 / 0, n) {
  if (t <= 0 || !Se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Te(e))
    hn(e.value, t, n);
  else if (J(e))
    for (let r = 0; r < e.length; r++)
      hn(e[r], t, n);
  else if (bi(e) || Ln(e))
    e.forEach((r) => {
      hn(r, t, n);
    });
  else if (rc(e)) {
    for (const r in e)
      hn(e[r], t, n);
    for (const r of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, r) && hn(e[r], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Fo(e, t, n, r) {
  try {
    return r ? e(...r) : e();
  } catch (o) {
    qo(o, t, n);
  }
}
function Et(e, t, n, r) {
  if (re(e)) {
    const o = Fo(e, t, n, r);
    return o && tc(o) && o.catch((i) => {
      qo(i, t, n, void 0, !0);
    }), o;
  }
  if (J(e)) {
    const o = [];
    for (let i = 0; i < e.length; i++)
      o.push(Et(e[i], t, n, r));
    return o;
  }
}
function qo(e, t, n, r = !0, o = !1) {
  const i = t ? t.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: l } = t && t.appContext.config || Ce;
  if (t) {
    let a = t.parent;
    const c = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; a; ) {
      const f = a.ec;
      if (f && !a.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!o || a.scope.active)) {
        for (let d = 0; d < f.length; d++)
          if (f[d](e, c, u) === !1)
            return;
      }
      a = a.parent;
    }
    if (s) {
      Kt(), Fo(s, null, 10, [
        e,
        c,
        u
      ]), Gt();
      return;
    }
  }
  Np(e, n, i, r, l);
}
function Np(e, t, n, r = !0, o = !1) {
  if (o)
    throw e;
  console.error(e);
}
const at = [];
let Dt = -1;
const Vt = [];
let Bn = null, Mr = 0;
const Ic = /* @__PURE__ */ Promise.resolve();
let xi = null;
function Ze(e) {
  const t = xi || Ic;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function $p(e) {
  let t = Dt + 1, n = at.length;
  for (; t < n; ) {
    const r = t + n >>> 1, o = at[r], i = Eo(o);
    i < e || i === e && o.flags & 2 ? t = r + 1 : n = r;
  }
  return t;
}
function Qi(e) {
  if (!(e.flags & 1)) {
    const t = Eo(e), n = at[at.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Eo(n) ? at.push(e) : at.splice($p(t), 0, e), e.flags |= 1, Mc();
  }
}
function Mc() {
  xi || (xi = Ic.then(kc));
}
function jp(e) {
  if (!J(e))
    Bn && e.id === -1 ? Bn.splice(Mr + 1, 0, e) : e.flags & 1 || (Vt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Vt.push(e[t]);
  Mc();
}
function Dc(e, t, n, r = Dt + 1) {
  for (; r < at.length; r++) {
    const o = at[r];
    if (o && o.flags & 2) {
      if (e && o.id !== e.uid || t !== void 0 && !(o.id >= t))
        continue;
      at.splice(r, 1), r = e ? r - 1 : Dt, o.flags & 4 && (o.flags &= -2), o(), o.flags & 4 || (o.flags &= -2);
    }
  }
}
function Rc(e, t, n = 0) {
  if (Vt.length) {
    let r = Vt, o = 0;
    if (t) {
      r = [];
      for (let s = 0; s < Vt.length; s++) {
        const l = Vt[s];
        (l.i !== void 0 ? !l.i || l.i.uid < n : t.has(l)) ? Vt[o++] = l : r.push(l);
      }
    }
    const i = [...new Set(r)].sort((s, l) => Eo(s) - Eo(l));
    if (Vt.length = o, Bn) {
      for (let s = 0; s < i.length; s++)
        Bn.push(i[s]);
      return;
    }
    for (Bn = i, Mr = 0; Mr < Bn.length; Mr++) {
      const s = Bn[Mr];
      s.flags & 4 && (s.flags &= -2), s.flags & 8 || s(), s.flags &= -2;
    }
    Bn = null, Mr = 0;
  }
}
let Fs = !1;
function Hp(e, t) {
  if (Fs) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Vt);
  e(), Fs = !0;
  try {
    Dc(void 0, t), Rc(void 0, n, t);
  } finally {
    Fs = !1;
  }
}
const Eo = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function kc(e) {
  try {
    for (Dt = 0; Dt < at.length; Dt++) {
      const t = at[Dt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Fo(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Dt < at.length; Dt++) {
      const t = at[Dt];
      t && (t.flags &= -2);
    }
    Dt = -1, at.length = 0, Rc(), xi = null, (at.length || Vt.length) && kc();
  }
}
let tt = null, Fc = null;
function Ci(e) {
  const t = tt;
  return tt = e, Fc = e && e.type.__scopeId || null, t;
}
function ie(e, t = tt, n) {
  if (!t || e._n)
    return e;
  const r = (...o) => {
    r._d && Oi(-1);
    const i = Ci(t), s = vn.length;
    let l;
    try {
      l = e(...o);
    } finally {
      for (let a = vn.length; a > s; a--) Ql();
      Ci(i), r._d && Oi(1);
    }
    return l;
  };
  return r._n = !0, r._c = !0, r._d = !0, r;
}
function Hl(e, t) {
  if (tt === null)
    return e;
  const n = os(tt), r = e.dirs || (e.dirs = []);
  for (let o = 0; o < t.length; o++) {
    let [i, s, l, a = Ce] = t[o];
    i && (re(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && hn(s), r.push({
      dir: i,
      instance: n,
      value: s,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return e;
}
function Qn(e, t, n, r) {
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
  const i = o.dirs, s = t && t.dirs;
  for (let l = 0; l < i.length; l++) {
    let a = i[l];
    s ? a.oldValue = s[l].value : r === "mounted" && a.oldValue !== void 0 && (a = Fe({}, a, { oldValue: void 0 }));
    let c = a.dir[r];
    c && (Kt(), Et(c, n, 8, [
      e.el,
      a,
      o,
      t
    ]), Gt());
  }
}
function Vr(e, t) {
  if (et) {
    let n = et.provides;
    const r = et.parent && et.parent.provides;
    r === n && (n = et.provides = Object.create(r)), n[e] = t;
  }
}
function gn(e, t, n = !1) {
  const r = Le();
  if (r || pr) {
    let o = pr ? pr._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
    if (o && e in o)
      return o[e];
    if (arguments.length > 1)
      return n && re(t) ? t.call(r && r.proxy) : t;
  }
}
function qc() {
  return !!(Le() || pr);
}
const Vp = /* @__PURE__ */ Symbol.for("v-scx"), zp = () => gn(Vp);
function _n(e, t) {
  return Bo(e, null, t);
}
function Bc(e, t) {
  return Bo(
    e,
    null,
    { flush: "post" }
  );
}
function Up(e, t) {
  return Bo(
    e,
    null,
    { flush: "sync" }
  );
}
function ce(e, t, n) {
  return Bo(e, t, n);
}
function Bo(e, t, n = Ce) {
  const { immediate: r, deep: o, flush: i, once: s } = n, l = Fe({}, n), a = t && r || !t && i !== "post";
  let c;
  if (Br) {
    if (i === "sync") {
      const p = zp();
      c = p.__watcherHandles || (p.__watcherHandles = []);
    } else if (!a) {
      const p = () => {
      };
      return p.stop = Wt, p.resume = Wt, p.pause = Wt, p;
    }
  }
  const u = et;
  l.call = (p, h, g) => Et(p, u, h, g);
  let f = !1;
  i === "post" ? l.scheduler = (p) => {
    p.i = u, it(p, u && u.suspense);
  } : i !== "sync" && (f = !0, l.scheduler = (p, h) => {
    h ? p() : Qi(p);
  }), l.augmentJob = (p) => {
    t && (p.flags |= 4), f && (p.flags |= 2, u && (p.id = u.uid, p.i = u));
  };
  const d = Lp(e, t, l);
  return Br && (c ? c.push(d) : a && d()), d;
}
function Wp(e, t, n) {
  const r = this.proxy, o = ke(e) ? e.includes(".") ? Lc(r, e) : () => r[e] : e.bind(r, r);
  let i;
  re(t) ? i = t : (i = t.handler, n = t);
  const s = No(this), l = Bo(o, i.bind(r), n);
  return s(), l;
}
function Lc(e, t) {
  const n = t.split(".");
  return () => {
    let r = e;
    for (let o = 0; o < n.length && r; o++)
      r = r[n[o]];
    return r;
  };
}
const kn = /* @__PURE__ */ new WeakMap(), Nc = /* @__PURE__ */ Symbol("_vte"), Zi = (e) => e.__isTeleport, lr = (e) => e && (e.disabled || e.disabled === ""), Kp = (e) => e && (e.defer || e.defer === ""), $a = (e) => typeof SVGElement < "u" && e instanceof SVGElement, ja = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, al = (e, t) => {
  const n = e && e.to;
  return ke(n) ? t ? t(n) : null : n;
}, Gp = {
  name: "Teleport",
  __isTeleport: !0,
  process(e, t, n, r, o, i, s, l, a, c) {
    const {
      mc: u,
      pc: f,
      pbc: d,
      o: { insert: p, querySelector: h, createText: g, createComment: v, parentNode: y }
    } = c, w = lr(t.props);
    let { dynamicChildren: x } = t;
    const b = (S, T, R) => {
      S.shapeFlag & 16 && u(
        S.children,
        T,
        R,
        o,
        i,
        s,
        l,
        a
      );
    }, E = (S = t) => {
      const T = lr(S.props), R = S.target = al(S.props, h), V = ul(R, S, g, p);
      R && (s !== "svg" && $a(R) ? s = "svg" : s !== "mathml" && ja(R) && (s = "mathml"), o && o.isCE && (o.ce._teleportTargets || (o.ce._teleportTargets = /* @__PURE__ */ new Set())).add(R), T || (b(S, R, V), fo(S, !1)));
    }, F = (S) => {
      const T = () => {
        if (kn.get(S) === T) {
          if (kn.delete(S), lr(S.props)) {
            const R = y(S.el) || n;
            b(S, R, S.anchor), fo(S, !0);
          }
          E(S);
        }
      };
      kn.set(S, T), it(T, i);
    };
    if (e == null) {
      const S = t.el = g(""), T = t.anchor = g("");
      if (p(S, n, r), p(T, n, r), Kp(t.props) || i && i.pendingBranch) {
        F(t);
        return;
      }
      w && (b(t, n, T), fo(t, !0)), E();
    } else {
      t.el = e.el;
      const S = t.anchor = e.anchor, T = kn.get(e);
      if (T) {
        T.flags |= 8, kn.delete(e), F(t);
        return;
      }
      t.targetStart = e.targetStart;
      const R = t.target = e.target, V = t.targetAnchor = e.targetAnchor, U = lr(e.props), I = U ? n : R, G = U ? S : V;
      if (s === "svg" || $a(R) ? s = "svg" : (s === "mathml" || ja(R)) && (s = "mathml"), x ? (d(
        e.dynamicChildren,
        x,
        I,
        o,
        i,
        s,
        l
      ), Jl(e, t, !0)) : a || f(
        e,
        t,
        I,
        G,
        o,
        i,
        s,
        l,
        !1
      ), w)
        U ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : oi(
          t,
          n,
          S,
          c,
          1
        );
      else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
        const ee = al(t.props, h);
        ee && (t.target = ee, oi(
          t,
          ee,
          null,
          c,
          0
        ));
      } else U && oi(
        t,
        R,
        V,
        c,
        1
      );
      fo(t, w);
    }
  },
  remove(e, t, n, { um: r, o: { remove: o } }, i) {
    const {
      shapeFlag: s,
      children: l,
      anchor: a,
      targetStart: c,
      targetAnchor: u,
      target: f,
      props: d
    } = e, p = lr(d), h = i || !p, g = kn.get(e);
    if (g && (g.flags |= 8, kn.delete(e)), f && (o(c), o(u)), i && o(a), !g && (p || f) && s & 16)
      for (let v = 0; v < l.length; v++) {
        const y = l[v];
        r(
          y,
          t,
          n,
          h,
          !!y.dynamicChildren
        );
      }
  },
  move: oi,
  hydrate: Xp
};
function oi(e, t, n, { o: { insert: r }, m: o }, i = 2) {
  i === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
  const { el: s, anchor: l, shapeFlag: a, children: c, props: u } = e, f = i === 2;
  if (f && r(s, t, n), !kn.has(e) && (!f || lr(u)) && a & 16)
    for (let d = 0; d < c.length; d++)
      o(
        c[d],
        t,
        n,
        2
      );
  f && r(l, t, n);
}
function Xp(e, t, n, r, o, i, {
  o: { nextSibling: s, parentNode: l, querySelector: a, insert: c, createText: u }
}, f) {
  function d(v, y) {
    let w = y;
    for (; w; ) {
      if (w && w.nodeType === 8) {
        if (w.data === "teleport start anchor")
          t.targetStart = w;
        else if (w.data === "teleport anchor") {
          t.targetAnchor = w, v._lpa = t.targetAnchor && s(t.targetAnchor);
          break;
        }
      }
      w = s(w);
    }
  }
  function p(v, y) {
    y.anchor = f(
      s(v),
      y,
      l(v),
      n,
      r,
      o,
      i
    );
  }
  const h = t.target = al(
    t.props,
    a
  ), g = lr(t.props);
  if (h) {
    const v = h._lpa || h.firstChild;
    t.shapeFlag & 16 && (g ? (d(h, v), p(e, t), t.targetAnchor || ul(
      h,
      t,
      u,
      c,
      // if target is the same as the main view, insert anchors before current node
      // to avoid hydrating mismatch
      l(e) === h ? e : null
    )) : (t.anchor = s(e), d(h, v), t.targetAnchor || ul(h, t, u, c), f(
      v && s(v),
      t,
      h,
      n,
      r,
      o,
      i
    ))), fo(t, g);
  } else g && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = s(e));
  return t.anchor && s(t.anchor);
}
const Yp = Gp;
function fo(e, t) {
  const n = e.ctx;
  n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function ul(e, t, n, r, o = null) {
  const i = t.targetStart = n(""), s = t.targetAnchor = n("");
  return i[Nc] = s, e && (r(i, e, o), r(s, e, o)), s;
}
const mt = /* @__PURE__ */ Symbol("_leaveCb"), lo = /* @__PURE__ */ Symbol("_enterCb");
function $c() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return ht(() => {
    e.isMounted = !0;
  }), Ot(() => {
    e.isUnmounting = !0;
  }), e;
}
const At = [Function, Array], jc = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: At,
  onEnter: At,
  onAfterEnter: At,
  onEnterCancelled: At,
  // leave
  onBeforeLeave: At,
  onLeave: At,
  onAfterLeave: At,
  onLeaveCancelled: At,
  // appear
  onBeforeAppear: At,
  onAppear: At,
  onAfterAppear: At,
  onAppearCancelled: At
}, Jp = {
  name: "BaseTransition",
  props: jc,
  setup(e, { slots: t }) {
    const n = Le(), r = $c();
    return () => {
      const o = t.default && Vl(t.default(), !0), i = o && o.length ? Hc(o) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? rs() : void 0
      );
      if (!i)
        return;
      const s = /* @__PURE__ */ be(e), { mode: l } = s;
      if (r.isLeaving)
        return qs(i);
      const a = Ai(i);
      if (!a)
        return qs(i);
      const c = Oo(
        a,
        s,
        r,
        n
      );
      a.type !== Je && mn(a, c);
      let u = n.subTree && Ai(n.subTree);
      if (u && u.type !== Je && !ar(u, a) && To(n.subTree)) {
        let f = Oo(
          u,
          s,
          r,
          n
        );
        if (mn(u, f), l === "out-in" && a.type !== Je)
          return r.isLeaving = !0, f.afterLeave = () => {
            if (r.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const d = () => {
                  n.job.flags & 8 || n.update();
                };
                d.i = n, Qi(d);
              } else
                n.update();
            delete f.afterLeave, u = void 0;
          }, qs(i);
        l === "in-out" && a.type !== Je ? f.delayLeave = (d, p, h) => {
          const g = Vc(
            r,
            u
          );
          g[String(u.key)] = u, d[mt] = () => {
            p(), d[mt] = void 0, delete c.delayedLeave, u = void 0;
          }, c.delayedLeave = () => {
            h(), delete c.delayedLeave, u = void 0;
          };
        } : u = void 0;
      } else u && (u = void 0);
      return i;
    };
  }
};
function Hc(e) {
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
const Qp = Jp;
function Vc(e, t) {
  const { leavingVNodes: n } = e;
  let r = n.get(t.type);
  return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function Oo(e, t, n, r) {
  const {
    appear: o,
    mode: i,
    persisted: s = !1,
    onBeforeEnter: l,
    onEnter: a,
    onAfterEnter: c,
    onEnterCancelled: u,
    onBeforeLeave: f,
    onLeave: d,
    onAfterLeave: p,
    onLeaveCancelled: h,
    onBeforeAppear: g,
    onAppear: v,
    onAfterAppear: y,
    onAppearCancelled: w
  } = t, x = String(e.key), b = Vc(n, e), E = (T, R) => {
    T && Et(
      T,
      r,
      9,
      R
    );
  }, F = (T, R) => {
    const V = R[1];
    E(T, R), J(T) ? T.every((U) => U.length <= 1) && V() : T.length <= 1 && V();
  }, S = {
    mode: i,
    persisted: s,
    beforeEnter(T) {
      let R = l;
      if (!n.isMounted)
        if (o)
          R = g || l;
        else
          return;
      T[mt] && T[mt](
        !0
        /* cancelled */
      );
      const V = b[x];
      if (V && ar(e, V)) {
        let U = V.el[mt];
        if (!U) {
          const I = To(V);
          U = I && I.el[mt];
        }
        U && U();
      }
      E(R, [T]);
    },
    enter(T) {
      if (T[mt]) {
        S.delayedLeave && S.delayedLeave();
        return;
      }
      let R = a, V = c, U = u;
      if (!n.isMounted)
        if (o)
          R = v || a, V = y || c, U = w || u;
        else
          return;
      let I = !1;
      T[lo] = (ee) => {
        I || (I = !0, ee ? E(U, [T]) : E(V, [T]), S.delayedLeave && S.delayedLeave(), T[lo] = void 0);
      };
      const G = T[lo].bind(null, !1);
      R ? F(R, [T, G]) : G();
    },
    leave(T, R) {
      const V = String(e.key);
      if (T[lo] && T[lo](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return R();
      E(f, [T]);
      let U = !1;
      T[mt] = (G) => {
        U || (U = !0, R(), G ? E(h, [T]) : E(p, [T]), T[mt] = void 0, b[V] === e && delete b[V]);
      };
      const I = T[mt].bind(null, !1);
      b[V] = e, d ? F(d, [T, I]) : I();
    },
    clone(T) {
      const R = Oo(T, t, n, r);
      return R.afterLeave = () => {
        S.afterLeave && S.afterLeave();
      }, R.delayLeave = (V, U, I) => {
        S.delayLeave ? S.delayLeave(V, U, I) : I();
      }, R.delayedLeave = () => {
        S.delayedLeave && S.delayedLeave();
      }, R;
    }
  };
  return S;
}
function qs(e) {
  if (Lo(e))
    return e = xn(e), e.children = null, e;
}
function Ai(e) {
  if (!Lo(e))
    return Zi(e.type) && e.children ? Hc(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && re(n.default))
      return n.default();
  }
}
function mn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    mn(
      Zi(n.type) && Ai(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const r = n.isHydrating ? n.pendingBranch : n.activeBranch;
      r && mn(r, t.clone(r));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ze && J(e.children)) {
    const n = tf(e.children, !1);
    n && mn(n, t);
  }
}
function Vl(e, t = !1, n) {
  let r = [], o = 0;
  for (let i = 0; i < e.length; i++) {
    let s = e[i];
    const l = n == null ? s.key : String(n) + String(s.key != null ? s.key : i);
    s.type === ze ? (s.patchFlag & 128 && o++, r = r.concat(
      Vl(s.children, t, l)
    )) : (t || s.type !== Je) && r.push(l != null ? xn(s, { key: l }) : s);
  }
  if (o > 1)
    for (let i = 0; i < r.length; i++)
      r[i].patchFlag = -2;
  return r;
}
function To(e) {
  if (e.component)
    return To(e.component.subTree);
  if (e.type === ze) {
    const t = J(e.children) && tf(e.children, !1);
    return t ? To(t) : void 0;
  }
  if (e.type !== Je)
    return e;
}
// @__NO_SIDE_EFFECTS__
function pe(e, t) {
  return re(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Fe({ name: e.name }, t, { setup: e })
  ) : e;
}
function Zp() {
  const e = Le();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function zl(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Ha(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Si = /* @__PURE__ */ new WeakMap();
function wo(e, t, n, r, o = !1) {
  if (J(e)) {
    e.forEach(
      (g, v) => wo(
        g,
        t && (J(t) ? t[v] : t),
        n,
        r,
        o
      )
    );
    return;
  }
  if (Dr(r) && !o) {
    r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && wo(e, t, n, r.component.subTree);
    return;
  }
  const i = r.shapeFlag & 4 ? os(r.component) : r.el, s = o ? null : i, { i: l, r: a } = e, c = t && t.r, u = l.refs === Ce ? l.refs = {} : l.refs, f = l.setupState, d = /* @__PURE__ */ be(f), p = f === Ce ? ec : (g) => Ha(u, g) ? !1 : _e(d, g), h = (g, v) => !(v && Ha(u, v));
  if (c != null && c !== a) {
    if (Va(t), ke(c))
      u[c] = null, p(c) && (f[c] = null);
    else if (/* @__PURE__ */ Te(c)) {
      const g = t;
      h(c, g.k) && (c.value = null), g.k && (u[g.k] = null);
    }
  }
  if (re(a))
    Fo(a, l, 12, [s, u]);
  else {
    const g = ke(a), v = /* @__PURE__ */ Te(a);
    if (g || v) {
      const y = () => {
        if (e.f) {
          const w = g ? p(a) ? f[a] : u[a] : h() || !e.k ? a.value : u[e.k];
          if (o)
            J(w) && ql(w, i);
          else if (J(w))
            w.includes(i) || w.push(i);
          else if (g)
            u[a] = [i], p(a) && (f[a] = u[a]);
          else {
            const x = [i];
            h(a, e.k) && (a.value = x), e.k && (u[e.k] = x);
          }
        } else g ? (u[a] = s, p(a) && (f[a] = s)) : v && (h(a, e.k) && (a.value = s), e.k && (u[e.k] = s));
      };
      if (s) {
        const w = () => {
          y(), Si.delete(e);
        };
        w.id = -1, Si.set(e, w), it(w, n);
      } else
        Va(e), y();
    }
  }
}
function Va(e) {
  const t = Si.get(e);
  t && (t.flags |= 8, Si.delete(e));
}
const za = (e) => e.nodeType === 8;
Wi().requestIdleCallback;
Wi().cancelIdleCallback;
function eh(e, t) {
  if (za(e) && e.data === "[") {
    let n = 1, r = e.nextSibling;
    for (; r; ) {
      if (r.nodeType === 1) {
        if (t(r) === !1)
          break;
      } else if (za(r))
        if (r.data === "]") {
          if (--n === 0) break;
        } else r.data === "[" && n++;
      r = r.nextSibling;
    }
  } else
    t(e);
}
const Dr = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function K2(e) {
  re(e) && (e = { loader: e });
  const {
    loader: t,
    loadingComponent: n,
    errorComponent: r,
    delay: o = 200,
    hydrate: i,
    timeout: s,
    // undefined = never times out
    suspensible: l = !0,
    onError: a
  } = e;
  let c = null, u, f = 0;
  const d = () => (f++, c = null, p()), p = () => {
    let h;
    return c || (h = c = t().catch((g) => {
      if (g = g instanceof Error ? g : new Error(String(g)), a)
        return new Promise((v, y) => {
          a(g, () => v(d()), () => y(g), f + 1);
        });
      throw g;
    }).then((g) => h !== c && c ? c : (g && (g.__esModule || g[Symbol.toStringTag] === "Module") && (g = g.default), u = g, g)));
  };
  return /* @__PURE__ */ pe({
    name: "AsyncComponentWrapper",
    __asyncLoader: p,
    __asyncHydrate(h, g, v) {
      const y = h.isConnected;
      let w = !1;
      (g.bu || (g.bu = [])).push(() => w = !0);
      const x = () => {
        w || !h.parentNode || y && !h.isConnected || v();
      }, b = i ? () => {
        const E = i(
          x,
          (F) => eh(h, F)
        );
        E && (g.bum || (g.bum = [])).push(E);
      } : x;
      u ? b() : p().then(() => !g.isUnmounted && b());
    },
    get __asyncResolved() {
      return u;
    },
    setup() {
      const h = et;
      if (zl(h), u)
        return () => ii(u, h);
      const g = (E) => {
        c = null, qo(
          E,
          h,
          13,
          !r,
          !0
        );
      };
      if (l && h.suspense || Br)
        return p().then((E) => () => ii(E, h)).catch((E) => (g(E), () => r ? Re(r, {
          error: E
        }) : null));
      const v = /* @__PURE__ */ K(!1), y = /* @__PURE__ */ K(), w = /* @__PURE__ */ K(!!o);
      let x, b;
      return Hr(() => {
        x != null && clearTimeout(x), b != null && clearTimeout(b);
      }), o && (b = setTimeout(() => {
        h.isUnmounted || (w.value = !1);
      }, o)), s != null && (x = setTimeout(() => {
        if (!h.isUnmounted && !v.value && !y.value) {
          const E = new Error(
            `Async component timed out after ${s}ms.`
          );
          g(E), y.value = E;
        }
      }, s)), p().then(() => {
        h.isUnmounted || (v.value = !0, h.parent && Lo(h.parent.vnode) && h.parent.update());
      }).catch((E) => {
        if (h.isUnmounted) {
          c = null;
          return;
        }
        g(E), y.value = E;
      }), () => {
        if (v.value && u)
          return ii(u, h);
        if (y.value && r)
          return Re(r, {
            error: y.value
          });
        if (n && !w.value)
          return ii(
            n,
            h
          );
      };
    }
  });
}
function ii(e, t) {
  const { ref: n, props: r, children: o, ce: i } = t.vnode, s = Re(e, r, o);
  return s.ref = n, s.ce = i, delete t.vnode.ce, s;
}
const Lo = (e) => e.type.__isKeepAlive;
function Ul(e, t) {
  zc(e, "a", t);
}
function Wl(e, t) {
  zc(e, "da", t);
}
function zc(e, t, n = et) {
  const r = e.__wdc || (e.__wdc = () => {
    let o = n;
    for (; o; ) {
      if (o.isDeactivated)
        return;
      o = o.parent;
    }
    return e();
  });
  if (Po(t, r, n), n) {
    let o = n.parent;
    for (; o && o.parent; )
      Lo(o.parent.vnode) && th(r, t, n, o), o = o.parent;
  }
}
function th(e, t, n, r) {
  const o = Po(
    t,
    e,
    r,
    !0
    /* prepend */
  ), i = Po(
    "um",
    () => ql(r[t], o),
    n
  );
  i.flags = 16;
}
function Po(e, t, n = et, r = !1) {
  if (n) {
    const o = n[e] || (n[e] = []), i = t.__weh || (t.__weh = (...s) => {
      Kt();
      const l = No(n), a = Et(t, n, e, s);
      return l(), Gt(), a;
    });
    return r ? o.unshift(i) : o.push(i), i;
  }
}
const Sn = (e) => (t, n = et) => {
  (!Br || e === "sp") && Po(e, (...r) => t(...r), n);
}, Uc = Sn("bm"), ht = Sn("m"), Kl = Sn(
  "bu"
), Wn = Sn("u"), Ot = Sn(
  "bum"
), es = Sn("um"), nh = Sn(
  "sp"
), rh = Sn("rtg"), oh = Sn("rtc");
function ih(e, t = et) {
  Po("ec", e, t);
}
const sh = "components", Wc = /* @__PURE__ */ Symbol.for("v-ndc");
function Gl(e) {
  return ke(e) ? lh(sh, e, !1) || e : e || Wc;
}
function lh(e, t, n = !0, r = !1) {
  const o = tt || et;
  if (o) {
    const i = o.type;
    {
      const l = zh(
        i,
        !1
      );
      if (l && (l === t || l === Qe(t) || l === Ui(Qe(t))))
        return i;
    }
    const s = (
      // local registration
      // check instance[type] first which is resolved for options API
      Ua(o[e] || i[e], t) || // global registration
      Ua(o.appContext[e], t)
    );
    return !s && r ? i : s;
  }
}
function Ua(e, t) {
  return e && (e[t] || e[Qe(t)] || e[Ui(Qe(t))]);
}
function Kc(e, t, n, r) {
  let o;
  const i = n, s = J(e);
  if (s || ke(e)) {
    const l = s && /* @__PURE__ */ Nn(e);
    let a = !1, c = !1;
    l && (a = !/* @__PURE__ */ vt(e), c = /* @__PURE__ */ kt(e), e = Gi(e)), o = new Array(e.length);
    for (let u = 0, f = e.length; u < f; u++)
      o[u] = t(
        a ? c ? $n(St(e[u])) : St(e[u]) : e[u],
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
  else if (Se(e))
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
function G2(e, t) {
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (J(r))
      for (let o = 0; o < r.length; o++)
        e[r[o].name] = r[o].fn;
    else r && (e[r.name] = r.key ? (...o) => {
      const i = r.fn(...o);
      return i && (i.key = r.key), i;
    } : r.fn);
  }
  return e;
}
function ge(e, t, n, r, o, i) {
  if (n == null && (n = {}), tt.ce || tt.parent && Dr(tt.parent) && tt.parent.ce) {
    const c = i != null && n.key == null ? Fe({}, n, { key: i }) : n, u = Object.keys(c).length > 0;
    return t !== "default" && (c.name = t), Z(), se(
      ze,
      null,
      [Re("slot", c, r && r())],
      u ? -2 : 64
    );
  }
  let s = e[t];
  s && s._c && (s._d = !1);
  const l = vn.length;
  Z();
  let a;
  try {
    const c = s && Gc(s(n)), u = n.key || i || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    c && c.key;
    a = se(
      ze,
      {
        key: (u && !yt(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!c && r ? "_fb" : "")
      },
      c || (r ? r() : []),
      c && e._ === 1 ? 64 : -2
    );
  } catch (c) {
    for (let u = vn.length; u > l; u--) Ql();
    throw c;
  } finally {
    s && s._c && (s._d = !0);
  }
  return a.scopeId && (a.slotScopeIds = [a.scopeId + "-s"]), a;
}
function Gc(e) {
  return e.some((t) => qr(t) ? !(t.type === Je || t.type === ze && !Gc(t.children)) : !0) ? e : null;
}
function X2(e, t) {
  const n = {};
  for (const r in e)
    n[vo(r)] = e[r];
  return n;
}
const cl = (e) => e ? yf(e) ? os(e) : cl(e.parent) : null, _o = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Fe(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => cl(e.parent),
    $root: (e) => cl(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Jc(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Qi(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Ze.bind(e.proxy)),
    $watch: (e) => Wp.bind(e)
  })
), Bs = (e, t) => e !== Ce && !e.__isScriptSetup && _e(e, t), ah = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: r, data: o, props: i, accessCache: s, type: l, appContext: a } = e;
    if (t[0] !== "$") {
      const d = s[t];
      if (d !== void 0)
        switch (d) {
          case 1:
            return r[t];
          case 2:
            return o[t];
          case 4:
            return n[t];
          case 3:
            return i[t];
        }
      else {
        if (Bs(r, t))
          return s[t] = 1, r[t];
        if (o !== Ce && _e(o, t))
          return s[t] = 2, o[t];
        if (_e(i, t))
          return s[t] = 3, i[t];
        if (n !== Ce && _e(n, t))
          return s[t] = 4, n[t];
        fl && (s[t] = 0);
      }
    }
    const c = _o[t];
    let u, f;
    if (c)
      return t === "$attrs" && st(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (u = l.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== Ce && _e(n, t))
      return s[t] = 4, n[t];
    if (
      // global properties
      f = a.config.globalProperties, _e(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: r, setupState: o, ctx: i } = e;
    return Bs(o, t) ? (o[t] = n, !0) : r !== Ce && _e(r, t) ? (r[t] = n, !0) : _e(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (i[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: o, props: i, type: s }
  }, l) {
    let a;
    return !!(n[l] || e !== Ce && l[0] !== "$" && _e(e, l) || Bs(t, l) || _e(i, l) || _e(r, l) || _e(_o, l) || _e(o.config.globalProperties, l) || (a = s.__cssModules) && a[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : _e(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function uh() {
  return ch().attrs;
}
function ch(e) {
  const t = Le();
  return t.setupContext || (t.setupContext = _f(t));
}
function Io(e) {
  return J(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function Xc(e, t) {
  const n = Io(e);
  for (const r in t) {
    if (r.startsWith("__skip")) continue;
    let o = n[r];
    o ? J(o) || re(o) ? o = n[r] = { type: o, default: t[r] } : o.default = t[r] : o === null && (o = n[r] = { default: t[r] }), o && t[`__skip_${r}`] && (o.skipFactory = !0);
  }
  return n;
}
function Y2(e, t) {
  return !e || !t ? e || t : J(e) && J(t) ? e.concat(t) : Fe({}, Io(e), Io(t));
}
let fl = !0;
function fh(e) {
  const t = Jc(e), n = e.proxy, r = e.ctx;
  fl = !1, t.beforeCreate && Wa(t.beforeCreate, e, "bc");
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
    beforeMount: f,
    mounted: d,
    beforeUpdate: p,
    updated: h,
    activated: g,
    deactivated: v,
    beforeDestroy: y,
    beforeUnmount: w,
    destroyed: x,
    unmounted: b,
    render: E,
    renderTracked: F,
    renderTriggered: S,
    errorCaptured: T,
    serverPrefetch: R,
    // public API
    expose: V,
    inheritAttrs: U,
    // assets
    components: I,
    directives: G,
    filters: ee
  } = t;
  if (c && dh(c, r, null), s)
    for (const de in s) {
      const le = s[de];
      re(le) && (r[de] = le.bind(n));
    }
  if (o) {
    const de = o.call(n, n);
    Se(de) && (e.data = /* @__PURE__ */ Xt(de));
  }
  if (fl = !0, i)
    for (const de in i) {
      const le = i[de], Be = re(le) ? le.bind(n, n) : re(le.get) ? le.get.bind(n, n) : Wt, he = !re(le) && re(le.set) ? le.set.bind(n) : Wt, qe = N({
        get: Be,
        set: he
      });
      Object.defineProperty(r, de, {
        enumerable: !0,
        configurable: !0,
        get: () => qe.value,
        set: (B) => qe.value = B
      });
    }
  if (l)
    for (const de in l)
      Yc(l[de], r, n, de);
  if (a) {
    const de = re(a) ? a.call(n) : a;
    Reflect.ownKeys(de).forEach((le) => {
      Vr(le, de[le]);
    });
  }
  u && Wa(u, e, "c");
  function fe(de, le) {
    J(le) ? le.forEach((Be) => de(Be.bind(n))) : le && de(le.bind(n));
  }
  if (fe(Uc, f), fe(ht, d), fe(Kl, p), fe(Wn, h), fe(Ul, g), fe(Wl, v), fe(ih, T), fe(oh, F), fe(rh, S), fe(Ot, w), fe(es, b), fe(nh, R), J(V))
    if (V.length) {
      const de = e.exposed || (e.exposed = {});
      V.forEach((le) => {
        Object.defineProperty(de, le, {
          get: () => n[le],
          set: (Be) => n[le] = Be,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  E && e.render === Wt && (e.render = E), U != null && (e.inheritAttrs = U), I && (e.components = I), G && (e.directives = G), R && zl(e);
}
function dh(e, t, n = Wt) {
  J(e) && (e = dl(e));
  for (const r in e) {
    const o = e[r];
    let i;
    Se(o) ? "default" in o ? i = gn(
      o.from || r,
      o.default,
      !0
    ) : i = gn(o.from || r) : i = gn(o), /* @__PURE__ */ Te(i) ? Object.defineProperty(t, r, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (s) => i.value = s
    }) : t[r] = i;
  }
}
function Wa(e, t, n) {
  Et(
    J(e) ? e.map((r) => r.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Yc(e, t, n, r) {
  let o = r.includes(".") ? Lc(n, r) : () => n[r];
  if (ke(e)) {
    const i = t[e];
    re(i) && ce(o, i);
  } else if (re(e))
    ce(o, e.bind(n));
  else if (Se(e))
    if (J(e))
      e.forEach((i) => Yc(i, t, n, r));
    else {
      const i = re(e.handler) ? e.handler.bind(n) : t[e.handler];
      re(i) && ce(o, i, e);
    }
}
function Jc(e) {
  const t = e.type, { mixins: n, extends: r } = t, {
    mixins: o,
    optionsCache: i,
    config: { optionMergeStrategies: s }
  } = e.appContext, l = i.get(t);
  let a;
  return l ? a = l : !o.length && !n && !r ? a = t : (a = {}, o.length && o.forEach(
    (c) => Ei(a, c, s, !0)
  ), Ei(a, t, s)), Se(t) && i.set(t, a), a;
}
function Ei(e, t, n, r = !1) {
  const { mixins: o, extends: i } = t;
  i && Ei(e, i, n, !0), o && o.forEach(
    (s) => Ei(e, s, n, !0)
  );
  for (const s in t)
    if (!(r && s === "expose")) {
      const l = ph[s] || n && n[s];
      e[s] = l ? l(e[s], t[s]) : t[s];
    }
  return e;
}
const ph = {
  data: Ka,
  props: Ga,
  emits: Ga,
  // objects
  methods: po,
  computed: po,
  // lifecycle
  beforeCreate: lt,
  created: lt,
  beforeMount: lt,
  mounted: lt,
  beforeUpdate: lt,
  updated: lt,
  beforeDestroy: lt,
  beforeUnmount: lt,
  destroyed: lt,
  unmounted: lt,
  activated: lt,
  deactivated: lt,
  errorCaptured: lt,
  serverPrefetch: lt,
  // assets
  components: po,
  directives: po,
  // watch
  watch: gh,
  // provide / inject
  provide: Ka,
  inject: hh
};
function Ka(e, t) {
  return t ? e ? function() {
    return Fe(
      re(e) ? e.call(this, this) : e,
      re(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function hh(e, t) {
  return po(dl(e), dl(t));
}
function dl(e) {
  if (J(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function lt(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function po(e, t) {
  return e ? Fe(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ga(e, t) {
  return e ? J(e) && J(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Fe(
    /* @__PURE__ */ Object.create(null),
    Io(e),
    Io(t ?? {})
  ) : t;
}
function gh(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Fe(/* @__PURE__ */ Object.create(null), e);
  for (const r in t)
    n[r] = lt(e[r], t[r]);
  return n;
}
function Qc() {
  return {
    app: null,
    config: {
      isNativeTag: ec,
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
let mh = 0;
function vh(e, t) {
  return function(r, o = null) {
    re(r) || (r = Fe({}, r)), o != null && !Se(o) && (o = null);
    const i = Qc(), s = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const c = i.app = {
      _uid: mh++,
      _component: r,
      _props: o,
      _container: null,
      _context: i,
      _instance: null,
      version: Gh,
      get config() {
        return i.config;
      },
      set config(u) {
      },
      use(u, ...f) {
        return s.has(u) || (u && re(u.install) ? (s.add(u), u.install(c, ...f)) : re(u) && (s.add(u), u(c, ...f))), c;
      },
      mixin(u) {
        return i.mixins.includes(u) || i.mixins.push(u), c;
      },
      component(u, f) {
        return f ? (i.components[u] = f, c) : i.components[u];
      },
      directive(u, f) {
        return f ? (i.directives[u] = f, c) : i.directives[u];
      },
      mount(u, f, d) {
        if (!a) {
          const p = c._ceVNode || Re(r, o);
          return p.appContext = i, d === !0 ? d = "svg" : d === !1 && (d = void 0), e(p, u, d), a = !0, c._container = u, u.__vue_app__ = c, os(p.component);
        }
      },
      onUnmount(u) {
        l.push(u);
      },
      unmount() {
        a && (Et(
          l,
          c._instance,
          16
        ), e(null, c._container), delete c._container.__vue_app__);
      },
      provide(u, f) {
        return i.provides[u] = f, c;
      },
      runWithContext(u) {
        const f = pr;
        pr = c;
        try {
          return u();
        } finally {
          pr = f;
        }
      }
    };
    return c;
  };
}
let pr = null;
function J2(e, t, n = Ce) {
  const r = Le(), o = Qe(t), i = An(t), s = Zc(e, o), l = jl((a, c) => {
    let u, f = Ce, d;
    return Up(() => {
      const p = e[o];
      Ye(u, p) && (u = p, c());
    }), {
      get() {
        return a(), n.get ? n.get(u) : u;
      },
      set(p) {
        const h = n.set ? n.set(p) : p;
        if (!Ye(h, u) && !(f !== Ce && Ye(p, f)))
          return;
        const g = r.vnode.props, v = !!(g && // check if parent has passed v-model
        (t in g || o in g || i in g) && (`onUpdate:${t}` in g || `onUpdate:${o}` in g || `onUpdate:${i}` in g));
        v || (u = p, c()), r.emit(`update:${t}`, h), Ye(p, f) && (Ye(p, h) && !Ye(h, d) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        v && f !== Ce && !Ye(h, u)) && c(), f = p, d = h;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let a = 0;
    return {
      next() {
        return a < 2 ? { value: a++ ? s || Ce : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const Zc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Qe(t)}Modifiers`] || e[`${An(t)}Modifiers`];
function yh(e, t, ...n) {
  if (e.isUnmounted) return;
  const r = e.vnode.props || Ce;
  let o = n;
  const i = t.startsWith("update:"), s = i && Zc(r, t.slice(7));
  s && (s.trim && (o = n.map((u) => ke(u) ? u.trim() : u)), s.number && (o = o.map(Bl)));
  let l, a = r[l = vo(t)] || // also try camelCase event handler (#2249)
  r[l = vo(Qe(t))];
  !a && i && (a = r[l = vo(An(t))]), a && Et(
    a,
    e,
    6,
    o
  );
  const c = r[l + "Once"];
  if (c) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, Et(
      c,
      e,
      6,
      o
    );
  }
}
const bh = /* @__PURE__ */ new WeakMap();
function ef(e, t, n = !1) {
  const r = n ? bh : t.emitsCache, o = r.get(e);
  if (o !== void 0)
    return o;
  const i = e.emits;
  let s = {}, l = !1;
  if (!re(e)) {
    const a = (c) => {
      const u = ef(c, t, !0);
      u && (l = !0, Fe(s, u));
    };
    !n && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !i && !l ? (Se(e) && r.set(e, null), null) : (J(i) ? i.forEach((a) => s[a] = null) : Fe(s, i), Se(e) && r.set(e, s), s);
}
function ts(e, t) {
  return !e || !ji(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), _e(e, t[0].toLowerCase() + t.slice(1)) || _e(e, An(t)) || _e(e, t));
}
function Xa(e) {
  const {
    type: t,
    vnode: n,
    proxy: r,
    withProxy: o,
    propsOptions: [i],
    slots: s,
    attrs: l,
    emit: a,
    render: c,
    renderCache: u,
    props: f,
    data: d,
    setupState: p,
    ctx: h,
    inheritAttrs: g
  } = e, v = Ci(e);
  let y, w;
  try {
    if (n.shapeFlag & 4) {
      const b = o || r, E = b;
      y = zt(
        c.call(
          E,
          b,
          u,
          f,
          p,
          d,
          h
        )
      ), w = l;
    } else {
      const b = t;
      y = zt(
        b.length > 1 ? b(
          f,
          { attrs: l, slots: s, emit: a }
        ) : b(
          f,
          null
        )
      ), w = t.props ? l : wh(l);
    }
  } catch (b) {
    vn.length = 0, qo(b, e, 1), y = Re(Je);
  }
  let x = y;
  if (w && g !== !1) {
    const b = Object.keys(w), { shapeFlag: E } = x;
    b.length && E & 7 && (i && b.some(Hi) && (w = _h(
      w,
      i
    )), x = xn(x, w, !1, !0));
  }
  if (n.dirs && (x = xn(x, null, !1, !0), x.dirs = x.dirs ? x.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const b = Zi(x.type) && Ai(x) || x;
    mn(b, n.transition);
  }
  return y = x, Ci(v), y;
}
function tf(e, t = !0) {
  let n;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    if (qr(o)) {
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
const wh = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || ji(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, _h = (e, t) => {
  const n = {};
  for (const r in e)
    (!Hi(r) || !(r.slice(9) in t)) && (n[r] = e[r]);
  return n;
};
function xh(e, t, n) {
  const { props: r, children: o, component: i } = e, { props: s, children: l, patchFlag: a } = t, c = i.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return r ? Ya(r, s, c) : !!s;
    if (a & 8) {
      const u = t.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        const d = u[f];
        if (nf(s, r, d) && !ts(c, d))
          return !0;
      }
    }
  } else
    return (o || l) && (!l || !l.$stable) ? !0 : r === s ? !1 : r ? s ? Ya(r, s, c) : !0 : !!s;
  return !1;
}
function Ya(e, t, n) {
  const r = Object.keys(t);
  if (r.length !== Object.keys(e).length)
    return !0;
  for (let o = 0; o < r.length; o++) {
    const i = r[o];
    if (!_e(e, i) || nf(t, e, i) && !ts(n, i))
      return !0;
  }
  return !1;
}
function nf(e, t, n) {
  const r = e[n], o = t[n];
  return n === "style" && Se(r) && Se(o) ? !kr(r, o) : r !== o;
}
function Ch({ vnode: e, parent: t, suspense: n }, r) {
  for (; t; ) {
    const o = t.subTree;
    if (o.suspense && o.suspense.activeBranch === e && (o.suspense.vnode.el = o.el = r, e = o), o === e)
      (e = t.vnode).el = r, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = r);
}
const rf = {}, of = () => Object.create(rf), sf = (e) => Object.getPrototypeOf(e) === rf;
function Ah(e, t, n, r = !1) {
  const o = {}, i = of();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), lf(e, t, o, i);
  for (const s in e.propsOptions[0])
    s in o || (o[s] = void 0);
  n ? e.props = r ? o : /* @__PURE__ */ Op(o) : e.type.props ? e.props = o : e.props = i, e.attrs = i;
}
function Sh(e, t, n, r) {
  const {
    props: o,
    attrs: i,
    vnode: { patchFlag: s }
  } = e, l = /* @__PURE__ */ be(o), [a] = e.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (r || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const u = e.vnode.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        let d = u[f];
        if (ts(e.emitsOptions, d))
          continue;
        const p = t[d];
        if (a)
          if (_e(i, d))
            p !== i[d] && (i[d] = p, c = !0);
          else {
            const h = Qe(d);
            o[h] = pl(
              a,
              l,
              h,
              p,
              e,
              !1
            );
          }
        else
          p !== i[d] && (i[d] = p, c = !0);
      }
    }
  } else {
    lf(e, t, o, i) && (c = !0);
    let u;
    for (const f in l)
      (!t || // for camelCase
      !_e(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = An(f)) === f || !_e(t, u))) && (a ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[u] !== void 0) && (o[f] = pl(
        a,
        l,
        f,
        void 0,
        e,
        !0
      )) : delete o[f]);
    if (i !== l)
      for (const f in i)
        (!t || !_e(t, f)) && (delete i[f], c = !0);
  }
  c && pn(e.attrs, "set", "");
}
function lf(e, t, n, r) {
  const [o, i] = e.propsOptions;
  let s = !1, l;
  if (t)
    for (let a in t) {
      if (mo(a))
        continue;
      const c = t[a];
      let u;
      o && _e(o, u = Qe(a)) ? !i || !i.includes(u) ? n[u] = c : (l || (l = {}))[u] = c : ts(e.emitsOptions, a) || (!(a in r) || c !== r[a]) && (r[a] = c, s = !0);
    }
  if (i) {
    const a = /* @__PURE__ */ be(n), c = l || Ce;
    for (let u = 0; u < i.length; u++) {
      const f = i[u];
      n[f] = pl(
        o,
        a,
        f,
        c[f],
        e,
        !_e(c, f)
      );
    }
  }
  return s;
}
function pl(e, t, n, r, o, i) {
  const s = e[n];
  if (s != null) {
    const l = _e(s, "default");
    if (l && r === void 0) {
      const a = s.default;
      if (s.type !== Function && !s.skipFactory && re(a)) {
        const { propsDefaults: c } = o;
        if (n in c)
          r = c[n];
        else {
          const u = No(o);
          r = c[n] = a.call(
            null,
            t
          ), u();
        }
      } else
        r = a;
      o.ce && o.ce._setProp(n, r);
    }
    s[
      0
      /* shouldCast */
    ] && (i && !l ? r = !1 : s[
      1
      /* shouldCastTrue */
    ] && (r === "" || r === An(n)) && (r = !0));
  }
  return r;
}
const Eh = /* @__PURE__ */ new WeakMap();
function af(e, t, n = !1) {
  const r = n ? Eh : t.propsCache, o = r.get(e);
  if (o)
    return o;
  const i = e.props, s = {}, l = [];
  let a = !1;
  if (!re(e)) {
    const u = (f) => {
      a = !0;
      const [d, p] = af(f, t, !0);
      Fe(s, d), p && l.push(...p);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!i && !a)
    return Se(e) && r.set(e, cr), cr;
  if (J(i))
    for (let u = 0; u < i.length; u++) {
      const f = Qe(i[u]);
      Ja(f) && (s[f] = Ce);
    }
  else if (i)
    for (const u in i) {
      const f = Qe(u);
      if (Ja(f)) {
        const d = i[u], p = s[f] = J(d) || re(d) ? { type: d } : Fe({}, d), h = p.type;
        let g = !1, v = !0;
        if (J(h))
          for (let y = 0; y < h.length; ++y) {
            const w = h[y], x = re(w) && w.name;
            if (x === "Boolean") {
              g = !0;
              break;
            } else x === "String" && (v = !1);
          }
        else
          g = re(h) && h.name === "Boolean";
        p[
          0
          /* shouldCast */
        ] = g, p[
          1
          /* shouldCastTrue */
        ] = v, (g || _e(p, "default")) && l.push(f);
      }
    }
  const c = [s, l];
  return Se(e) && r.set(e, c), c;
}
function Ja(e) {
  return e[0] !== "$" && !mo(e);
}
const Xl = (e) => e === "_" || e === "_ctx" || e === "$stable", Yl = (e) => J(e) ? e.map(zt) : [zt(e)], Oh = (e, t, n) => {
  if (t._n)
    return t;
  const r = ie((...o) => Yl(t(...o)), n);
  return r._c = !1, r;
}, uf = (e, t, n) => {
  const r = e._ctx;
  for (const o in e) {
    if (Xl(o)) continue;
    const i = e[o];
    if (re(i))
      t[o] = Oh(o, i, r);
    else if (i != null) {
      const s = Yl(i);
      t[o] = () => s;
    }
  }
}, cf = (e, t) => {
  const n = Yl(t);
  e.slots.default = () => n;
}, ff = (e, t, n) => {
  for (const r in t)
    (n || !Xl(r)) && (e[r] = t[r]);
}, Th = (e, t, n) => {
  const r = e.slots = of();
  if (e.vnode.shapeFlag & 32) {
    const o = t._;
    o ? (ff(r, t, n), n && oc(r, "_", o, !0)) : uf(t, r);
  } else t && cf(e, t);
}, Ph = (e, t, n) => {
  const { vnode: r, slots: o } = e;
  let i = !0, s = Ce;
  if (r.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? i = !1 : ff(o, t, n) : (i = !t.$stable, uf(t, o)), s = t;
  } else t && (cf(e, t), s = { default: 1 });
  if (i)
    for (const l in o)
      !Xl(l) && s[l] == null && delete o[l];
}, it = Fh;
function Ih(e) {
  return Mh(e);
}
function Mh(e, t) {
  const n = Wi();
  n.__VUE__ = !0;
  const {
    insert: r,
    remove: o,
    patchProp: i,
    createElement: s,
    createText: l,
    createComment: a,
    setText: c,
    setElementText: u,
    parentNode: f,
    nextSibling: d,
    setScopeId: p = Wt,
    insertStaticContent: h
  } = e, g = (m, _, O, q = null, P = null, D = null, H = void 0, j = null, $ = !!_.dynamicChildren) => {
    if (m === _)
      return;
    m && !ar(m, _) && (q = On(m), B(m, P, D, !0), m = null), _.patchFlag === -2 && ($ = !1, _.dynamicChildren = null), _.dynamicChildren && m && m.dynamicChildren && m.dynamicChildren.hasOnce && (_.dynamicChildren === cr && (_.dynamicChildren = []), _.dynamicChildren.hasOnce = !0);
    const { type: M, ref: X, shapeFlag: z } = _;
    switch (M) {
      case ns:
        v(m, _, O, q);
        break;
      case Je:
        y(m, _, O, q);
        break;
      case Ns:
        m == null && w(_, O, q, H);
        break;
      case ze:
        I(
          m,
          _,
          O,
          q,
          P,
          D,
          H,
          j,
          $
        );
        break;
      default:
        z & 1 ? E(
          m,
          _,
          O,
          q,
          P,
          D,
          H,
          j,
          $
        ) : z & 6 ? G(
          m,
          _,
          O,
          q,
          P,
          D,
          H,
          j,
          $
        ) : (z & 64 || z & 128) && M.process(
          m,
          _,
          O,
          q,
          P,
          D,
          H,
          j,
          $,
          Tt
        );
    }
    X != null && P ? wo(X, m && m.ref, D, _ || m, !_) : X == null && m && m.ref != null && wo(m.ref, null, D, m, !0);
  }, v = (m, _, O, q) => {
    if (m == null)
      r(
        _.el = l(_.children),
        O,
        q
      );
    else {
      const P = _.el = m.el;
      _.children !== m.children && c(P, _.children);
    }
  }, y = (m, _, O, q) => {
    m == null ? r(
      _.el = a(_.children || ""),
      O,
      q
    ) : _.el = m.el;
  }, w = (m, _, O, q) => {
    [m.el, m.anchor] = h(
      m.children,
      _,
      O,
      q,
      m.el,
      m.anchor
    );
  }, x = ({ el: m, anchor: _ }, O, q) => {
    let P;
    for (; m && m !== _; )
      P = d(m), r(m, O, q), m = P;
    r(_, O, q);
  }, b = ({ el: m, anchor: _ }) => {
    let O;
    for (; m && m !== _; )
      O = d(m), o(m), m = O;
    o(_);
  }, E = (m, _, O, q, P, D, H, j, $) => {
    if (_.type === "svg" ? H = "svg" : _.type === "math" && (H = "mathml"), m == null)
      F(
        _,
        O,
        q,
        P,
        D,
        H,
        j,
        $
      );
    else {
      const M = m.el && m.el._isVueCE ? m.el : null;
      try {
        M && M._beginPatch(), R(
          m,
          _,
          P,
          D,
          H,
          j,
          $
        );
      } finally {
        M && M._endPatch();
      }
    }
  }, F = (m, _, O, q, P, D, H, j) => {
    let $, M;
    const { props: X, shapeFlag: z, transition: Y, dirs: te } = m;
    if ($ = m.el = s(
      m.type,
      D,
      X && X.is,
      X
    ), z & 8 ? u($, m.children) : z & 16 && T(
      m.children,
      $,
      null,
      q,
      P,
      Ls(m, D),
      H,
      j
    ), te && Qn(m, null, q, "created"), S($, m, m.scopeId, H, q), X) {
      for (const Oe in X)
        Oe !== "value" && !mo(Oe) && i($, Oe, null, X[Oe], D, q);
      "value" in X && i($, "value", null, X.value, D), (M = X.onVnodeBeforeMount) && Nt(M, q, m);
    }
    te && Qn(m, null, q, "beforeMount");
    const ye = Dh(P, Y);
    ye ? Y.beforeEnter($) : Y && !Y.persisted && ($[kh] = !0), r($, _, O), ((M = X && X.onVnodeMounted) || ye || te) && it(() => {
      try {
        M && Nt(M, q, m), ye && Y.enter($), te && Qn(m, null, q, "mounted");
      } finally {
      }
    }, P);
  }, S = (m, _, O, q, P) => {
    if (O && p(m, O), q)
      for (let D = 0; D < q.length; D++)
        p(m, q[D]);
    if (P) {
      let D = P.subTree;
      if (_ === D || pf(D.type) && (D.ssContent === _ || D.ssFallback === _)) {
        const H = P.vnode;
        S(
          m,
          H,
          H.scopeId,
          H.slotScopeIds,
          P.parent
        );
      }
    }
  }, T = (m, _, O, q, P, D, H, j, $ = 0) => {
    for (let M = $; M < m.length; M++) {
      const X = m[M] = j ? dn(m[M]) : zt(m[M]);
      g(
        null,
        X,
        _,
        O,
        q,
        P,
        D,
        H,
        j
      );
    }
  }, R = (m, _, O, q, P, D, H) => {
    const j = _.el = m.el;
    let { patchFlag: $, dynamicChildren: M, dirs: X } = _;
    $ |= m.patchFlag & 16;
    const z = m.props || Ce, Y = _.props || Ce;
    let te;
    if (O && Zn(O, !1), (te = Y.onVnodeBeforeUpdate) && Nt(te, O, _, m), X && Qn(_, m, O, "beforeUpdate"), O && Zn(O, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    M && (!m.dynamicChildren || m.dynamicChildren.length !== M.length) && ($ = 0, H = !1, M = null), (z.innerHTML && Y.innerHTML == null || z.textContent && Y.textContent == null) && u(j, ""), M ? V(
      m.dynamicChildren,
      M,
      j,
      O,
      q,
      Ls(_, P),
      D
    ) : H || le(
      m,
      _,
      j,
      null,
      O,
      q,
      Ls(_, P),
      D,
      !1
    ), $ > 0) {
      if ($ & 16)
        U(j, z, Y, O, P);
      else if ($ & 2 && z.class !== Y.class && i(j, "class", null, Y.class, P), $ & 4 && i(j, "style", z.style, Y.style, P), $ & 8) {
        const ye = _.dynamicProps;
        for (let Oe = 0; Oe < ye.length; Oe++) {
          const Ee = ye[Oe], $e = z[Ee], We = Y[Ee];
          (We !== $e || Ee === "value") && i(j, Ee, $e, We, P, O);
        }
      }
      $ & 1 && m.children !== _.children && u(j, _.children);
    } else !H && M == null && U(j, z, Y, O, P);
    ((te = Y.onVnodeUpdated) || X) && it(() => {
      te && Nt(te, O, _, m), X && Qn(_, m, O, "updated");
    }, q);
  }, V = (m, _, O, q, P, D, H) => {
    for (let j = 0; j < _.length; j++) {
      const $ = m[j], M = _[j], X = $.el || xo($), z = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        X && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        ($.type === ze || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !ar($, M) || // - In the case of a component, it could contain anything.
        $.shapeFlag & 198) ? f(X) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          O
        )
      );
      g(
        $,
        M,
        z,
        null,
        q,
        P,
        D,
        H,
        !0
      );
    }
  }, U = (m, _, O, q, P) => {
    if (_ !== O) {
      if (_ !== Ce)
        for (const D in _)
          !mo(D) && !(D in O) && i(
            m,
            D,
            _[D],
            null,
            P,
            q
          );
      for (const D in O) {
        if (mo(D)) continue;
        const H = O[D], j = _[D];
        H !== j && D !== "value" && i(m, D, j, H, P, q);
      }
      "value" in O && i(m, "value", _.value, O.value, P);
    }
  }, I = (m, _, O, q, P, D, H, j, $) => {
    const M = _.el = m ? m.el : l(""), X = _.anchor = m ? m.anchor : l("");
    let { patchFlag: z, dynamicChildren: Y, slotScopeIds: te } = _;
    te && (j = j ? j.concat(te) : te), m == null ? (r(M, O, q), r(X, O, q), T(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      _.children || [],
      O,
      X,
      P,
      D,
      H,
      j,
      $
    )) : z > 0 && z & 64 && Y && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    m.dynamicChildren && m.dynamicChildren.length === Y.length ? (V(
      m.dynamicChildren,
      Y,
      O,
      P,
      D,
      H,
      j
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (_.key != null || P && _ === P.subTree) && Jl(
      m,
      _,
      !0
      /* shallow */
    )) : le(
      m,
      _,
      O,
      X,
      P,
      D,
      H,
      j,
      $
    );
  }, G = (m, _, O, q, P, D, H, j, $) => {
    _.slotScopeIds = j, m == null ? _.shapeFlag & 512 ? P.ctx.activate(
      _,
      O,
      q,
      H,
      $
    ) : ee(
      _,
      O,
      q,
      P,
      D,
      H,
      $
    ) : we(m, _, $);
  }, ee = (m, _, O, q, P, D, H) => {
    const j = m.component = $h(
      m,
      q,
      P
    );
    if (Lo(m) && (j.ctx.renderer = Tt), jh(j, !1, H), j.asyncDep) {
      if (P && P.registerDep(
        j,
        fe,
        H,
        D
      ), !m.el) {
        const $ = j.subTree = Re(Je);
        y(null, $, _, O), m.placeholder = $.el;
      }
    } else
      fe(
        j,
        m,
        _,
        O,
        P,
        D,
        H
      );
  }, we = (m, _, O) => {
    const q = _.component = m.component;
    if (xh(m, _, O))
      if (q.asyncDep && !q.asyncResolved) {
        _.el = m.el, _.placeholder = m.placeholder, de(q, _, O);
        return;
      } else
        q.next = _, q.update();
    else
      _.el = m.el, _.placeholder = m.placeholder, q.vnode = _;
  }, fe = (m, _, O, q, P, D, H) => {
    const j = () => {
      if (m.isMounted) {
        let { next: z, bu: Y, u: te, parent: ye, vnode: Oe } = m;
        {
          const ft = df(m);
          if (ft) {
            z && (z.el = Oe.el, de(m, z, H)), ft.asyncDep.then(() => {
              const gt = () => {
                m.job.flags & 8 || (P && P.pendingBranch ? it(gt, P) : M());
              };
              gt.flags = 48, it(gt, P);
            });
            return;
          }
        }
        let Ee = z, $e;
        Zn(m, !1), z ? (z.el = Oe.el, de(m, z, H)) : z = Oe, Y && pi(Y), ($e = z.props && z.props.onVnodeBeforeUpdate) && Nt($e, ye, z, Oe), Zn(m, !0);
        const We = Xa(m), ct = m.subTree;
        m.subTree = We, g(
          ct,
          We,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            ct.el || xo(ct)
          ),
          // anchor may have changed if it's in a fragment
          On(ct),
          m,
          P,
          D
        ), z.el = We.el, Ee === null && Ch(m, We.el), te && it(te, P), ($e = z.props && z.props.onVnodeUpdated) && it(
          () => Nt($e, ye, z, Oe),
          P
        );
      } else {
        let z;
        const { el: Y, props: te } = _, { bm: ye, m: Oe, parent: Ee, root: $e, type: We } = m, ct = Dr(_);
        Zn(m, !1), ye && pi(ye), !ct && (z = te && te.onVnodeBeforeMount) && Nt(z, Ee, _), Zn(m, !0);
        {
          $e.ce && $e.ce._hasShadowRoot() && $e.ce._injectChildStyle(
            We,
            m.parent ? m.parent.type : void 0
          );
          const ft = m.subTree = Xa(m);
          g(
            null,
            ft,
            O,
            q,
            m,
            P,
            D
          ), _.el = ft.el;
        }
        if (Oe && it(Oe, P), !ct && (z = te && te.onVnodeMounted)) {
          const ft = _;
          it(
            () => Nt(z, Ee, ft),
            P
          );
        }
        (_.shapeFlag & 256 || Ee && Dr(Ee.vnode) && Ee.vnode.shapeFlag & 256) && m.a && it(m.a, P), m.isMounted = !0, _ = O = q = null;
      }
    };
    m.scope.on();
    const $ = m.effect = new cc(j);
    m.scope.off();
    const M = m.update = $.run.bind($), X = m.job = $.runIfDirty.bind($);
    X.i = m, X.id = m.uid, $.scheduler = () => Qi(X), Zn(m, !0), M();
  }, de = (m, _, O) => {
    _.component = m;
    const q = m.vnode.props;
    m.vnode = _, m.next = null, Sh(m, _.props, q, O), Ph(m, _.children, O), Kt(), Dc(m), Gt();
  }, le = (m, _, O, q, P, D, H, j, $ = !1) => {
    const M = m && m.children, X = m ? m.shapeFlag : 0, z = _.children, { patchFlag: Y, shapeFlag: te } = _;
    if (Y > 0) {
      if (Y & 128) {
        he(
          M,
          z,
          O,
          q,
          P,
          D,
          H,
          j,
          $
        );
        return;
      } else if (Y & 256) {
        Be(
          M,
          z,
          O,
          q,
          P,
          D,
          H,
          j,
          $
        );
        return;
      }
    }
    te & 8 ? (X & 16 && Ge(M, P, D), z !== M && u(O, z)) : X & 16 ? te & 16 ? he(
      M,
      z,
      O,
      q,
      P,
      D,
      H,
      j,
      $
    ) : Ge(M, P, D, !0) : (X & 8 && u(O, ""), te & 16 && T(
      z,
      O,
      q,
      P,
      D,
      H,
      j,
      $
    ));
  }, Be = (m, _, O, q, P, D, H, j, $) => {
    m = m || cr, _ = _ || cr;
    const M = m.length, X = _.length, z = Math.min(M, X);
    let Y;
    for (Y = 0; Y < z; Y++) {
      const te = _[Y] = $ ? dn(_[Y]) : zt(_[Y]);
      g(
        m[Y],
        te,
        O,
        null,
        P,
        D,
        H,
        j,
        $
      );
    }
    M > X ? Ge(
      m,
      P,
      D,
      !0,
      !1,
      z
    ) : T(
      _,
      O,
      q,
      P,
      D,
      H,
      j,
      $,
      z
    );
  }, he = (m, _, O, q, P, D, H, j, $) => {
    let M = 0;
    const X = _.length;
    let z = m.length - 1, Y = X - 1;
    for (; M <= z && M <= Y; ) {
      const te = m[M], ye = _[M] = $ ? dn(_[M]) : zt(_[M]);
      if (ar(te, ye))
        g(
          te,
          ye,
          O,
          null,
          P,
          D,
          H,
          j,
          $
        );
      else
        break;
      M++;
    }
    for (; M <= z && M <= Y; ) {
      const te = m[z], ye = _[Y] = $ ? dn(_[Y]) : zt(_[Y]);
      if (ar(te, ye))
        g(
          te,
          ye,
          O,
          null,
          P,
          D,
          H,
          j,
          $
        );
      else
        break;
      z--, Y--;
    }
    if (M > z) {
      if (M <= Y) {
        const te = Y + 1, ye = te < X ? _[te].el : q;
        for (; M <= Y; )
          g(
            null,
            _[M] = $ ? dn(_[M]) : zt(_[M]),
            O,
            ye,
            P,
            D,
            H,
            j,
            $
          ), M++;
      }
    } else if (M > Y)
      for (; M <= z; )
        B(m[M], P, D, !0), M++;
    else {
      const te = M, ye = M, Oe = /* @__PURE__ */ new Map();
      for (M = ye; M <= Y; M++) {
        const rt = _[M] = $ ? dn(_[M]) : zt(_[M]);
        rt.key != null && Oe.set(rt.key, M);
      }
      let Ee, $e = 0;
      const We = Y - ye + 1;
      let ct = !1, ft = 0;
      const gt = new Array(We);
      for (M = 0; M < We; M++) gt[M] = 0;
      for (M = te; M <= z; M++) {
        const rt = m[M];
        if ($e >= We) {
          B(rt, P, D, !0);
          continue;
        }
        let wt;
        if (rt.key != null)
          wt = Oe.get(rt.key);
        else
          for (Ee = ye; Ee <= Y; Ee++)
            if (gt[Ee - ye] === 0 && ar(rt, _[Ee])) {
              wt = Ee;
              break;
            }
        wt === void 0 ? B(rt, P, D, !0) : (gt[wt - ye] = M + 1, wt >= ft ? ft = wt : ct = !0, g(
          rt,
          _[wt],
          O,
          null,
          P,
          D,
          H,
          j,
          $
        ), $e++);
      }
      const Gn = ct ? Rh(gt) : cr;
      for (Ee = Gn.length - 1, M = We - 1; M >= 0; M--) {
        const rt = ye + M, wt = _[rt], Yr = _[rt + 1], Xn = rt + 1 < X ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Yr.el || xo(Yr)
        ) : q;
        gt[M] === 0 ? g(
          null,
          wt,
          O,
          Xn,
          P,
          D,
          H,
          j,
          $
        ) : ct && (Ee < 0 || M !== Gn[Ee] ? qe(wt, O, Xn, 2) : Ee--);
      }
    }
  }, qe = (m, _, O, q, P = null) => {
    const { el: D, type: H, transition: j, children: $, shapeFlag: M } = m;
    if (M & 6) {
      qe(m.component.subTree, _, O, q);
      return;
    }
    if (M & 128) {
      m.suspense.move(_, O, q);
      return;
    }
    if (M & 64) {
      H.move(m, _, O, Tt);
      return;
    }
    if (H === ze) {
      r(D, _, O);
      for (let z = 0; z < $.length; z++)
        qe($[z], _, O, q);
      r(m.anchor, _, O);
      return;
    }
    if (H === Ns) {
      x(m, _, O);
      return;
    }
    if (q !== 2 && M & 1 && j)
      if (q === 0)
        j.persisted && !D[mt] ? r(D, _, O) : (j.beforeEnter(D), r(D, _, O), it(() => j.enter(D), P));
      else {
        const { leave: z, delayLeave: Y, afterLeave: te } = j, ye = () => {
          m.ctx.isUnmounted ? o(D) : r(D, _, O);
        }, Oe = () => {
          const Ee = D._isLeaving || !!D[mt];
          D._isLeaving && D[mt](
            !0
            /* cancelled */
          ), j.persisted && !Ee ? ye() : z(D, () => {
            ye(), te && te();
          });
        };
        Y ? Y(D, ye, Oe) : Oe();
      }
    else
      r(D, _, O);
  }, B = (m, _, O, q = !1, P = !1) => {
    const {
      type: D,
      props: H,
      ref: j,
      children: $,
      dynamicChildren: M,
      shapeFlag: X,
      patchFlag: z,
      dirs: Y,
      cacheIndex: te,
      memo: ye
    } = m;
    if ((z === -2 || M && M.hasOnce) && (P = !1), j != null && (Kt(), wo(j, null, O, m, !0), Gt()), te != null && (!m.ctx || m.ctx === _) && (_.renderCache[te] = void 0), X & 256 && _.ctx.deactivate(m))
      return;
    const Oe = X & 1 && Y, Ee = !Dr(m);
    let $e;
    if (Ee && ($e = H && H.onVnodeBeforeUnmount) && Nt($e, _, m), X & 6)
      Ne(m.component, O, q);
    else {
      if (X & 128) {
        m.suspense.unmount(O, q);
        return;
      }
      Oe && Qn(m, null, _, "beforeUnmount"), X & 64 ? m.type.remove(
        m,
        _,
        O,
        Tt,
        q
      ) : M && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !M.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (D !== ze || z > 0 && z & 64) ? Ge(
        M,
        _,
        O,
        !1,
        !0
      ) : (D === ze && z & 384 || !P && X & 16) && Ge($, _, O), q && W(m);
    }
    const We = ye != null && te == null;
    (Ee && ($e = H && H.onVnodeUnmounted) || Oe || We) && it(() => {
      $e && Nt($e, _, m), Oe && Qn(m, null, _, "unmounted"), We && (m.el = null);
    }, O);
  }, W = (m) => {
    const { type: _, el: O, anchor: q, transition: P } = m, D = _ === ze;
    if (D && !P) {
      ae(O, q);
      return;
    }
    if (_ === Ns) {
      b(m), P && !P.persisted && P.afterLeave && P.afterLeave();
      return;
    }
    const H = D ? To(m) : m, j = () => {
      D ? f(O) && ae(O, q) : o(O), P && !P.persisted && P.afterLeave && P.afterLeave();
    };
    if (H && H.shapeFlag & 1 && P && !P.persisted) {
      const { leave: $, delayLeave: M } = P, X = H.el, z = () => $(X, j);
      M ? M(X, j, z) : z();
    } else
      j();
  }, ae = (m, _) => {
    let O;
    for (; m !== _; )
      O = d(m), o(m), m = O;
    o(_);
  }, Ne = (m, _, O) => {
    const { bum: q, scope: P, job: D, subTree: H, um: j, m: $, a: M } = m;
    Qa($), Qa(M), q && pi(q), P.stop(), D ? (D.flags |= 8, B(H, m, _, O)) : H && (H.transition = m.vnode.transition, B(H, m, _, O)), j && it(j, _);
    const X = () => {
      m.isUnmounted = !0;
    };
    X.flags = 16, it(X, _);
  }, Ge = (m, _, O, q = !1, P = !1, D = 0) => {
    for (let H = D; H < m.length; H++)
      B(m[H], _, O, q, P);
  }, On = (m) => {
    if (m.shapeFlag & 6)
      return On(m.component.subTree);
    if (m.shapeFlag & 128)
      return m.suspense.next();
    const _ = d(m.anchor || m.el), O = _ && _[Nc];
    return O ? d(O) : _;
  }, rn = (m, _, O) => {
    const q = m && _._vnode ? void 0 : m && m.component ? m.component.uid : Nh();
    Hp(() => {
      m == null ? _._vnode && B(_._vnode, null, null, !0) : g(
        _._vnode || null,
        m,
        _,
        null,
        null,
        null,
        O
      ), _._vnode = m;
    }, q);
  }, Tt = {
    p: g,
    um: B,
    m: qe,
    r: W,
    mt: ee,
    mc: T,
    pc: le,
    pbc: V,
    n: On,
    o: e
  };
  return {
    render: rn,
    hydrate: void 0,
    createApp: vh(rn)
  };
}
function Ls({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Zn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Dh(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Jl(e, t, n = !1) {
  const r = e.children, o = t.children;
  if (J(r) && J(o))
    for (let i = 0; i < r.length; i++) {
      const s = r[i];
      let l = o[i];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = o[i] = dn(o[i]), l.el = s.el), !n && l.patchFlag !== -2 && Jl(s, l)), l.type === ns && (l.patchFlag === -1 && (l = o[i] = dn(l)), l.el = s.el), l.type === Je && !l.el && (l.el = s.el);
    }
}
function Rh(e) {
  const t = e.slice(), n = [0];
  let r, o, i, s, l;
  const a = e.length;
  for (r = 0; r < a; r++) {
    const c = e[r];
    if (c !== 0) {
      if (o = n[n.length - 1], e[o] < c) {
        t[r] = o, n.push(r);
        continue;
      }
      for (i = 0, s = n.length - 1; i < s; )
        l = i + s >> 1, e[n[l]] < c ? i = l + 1 : s = l;
      c < e[n[i]] && (i > 0 && (t[r] = n[i - 1]), n[i] = r);
    }
  }
  for (i = n.length, s = n[i - 1]; i-- > 0; )
    n[i] = s, s = t[s];
  return n;
}
function df(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : df(t);
}
function Qa(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function xo(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return xo(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? xo(n.activeBranch) : null;
}
const pf = (e) => e.__isSuspense, kh = /* @__PURE__ */ Symbol("_deferredEnter");
function Fh(e, t) {
  t && t.pendingBranch ? J(e) ? t.effects.push(...e) : t.effects.push(e) : jp(e);
}
const ze = /* @__PURE__ */ Symbol.for("v-fgt"), ns = /* @__PURE__ */ Symbol.for("v-txt"), Je = /* @__PURE__ */ Symbol.for("v-cmt"), Ns = /* @__PURE__ */ Symbol.for("v-stc"), vn = [];
let ut = null;
function Z(e = !1) {
  vn.push(ut = e ? null : []);
}
function Ql() {
  vn.pop(), ut = vn[vn.length - 1] || null;
}
let Fr = 1;
function Oi(e, t = !1) {
  Fr += e, e < 0 && ut && t && (ut.hasOnce = !0);
}
function hf(e) {
  return e.dynamicChildren = Fr > 0 ? ut || cr : null, Ql(), Fr > 0 && ut && ut.push(e), e;
}
function hr(e, t, n, r, o, i) {
  return hf(
    mf(
      e,
      t,
      n,
      r,
      o,
      i,
      !0
    )
  );
}
function se(e, t, n, r, o) {
  return hf(
    Re(
      e,
      t,
      n,
      r,
      o,
      !0
    )
  );
}
function qr(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function ar(e, t) {
  return e.type === t.type && e.key === t.key;
}
const gf = ({ key: e }) => e ?? null, hi = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ke(e) || /* @__PURE__ */ Te(e) || re(e) ? { i: tt, r: e, k: t, f: !!n } : e : null);
function mf(e, t = null, n = null, r = 0, o = null, i = e === ze ? 0 : 1, s = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && gf(t),
    ref: t && hi(t),
    scopeId: Fc,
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
    shapeFlag: i,
    patchFlag: r,
    dynamicProps: o,
    dynamicChildren: null,
    appContext: null,
    ctx: tt
  };
  return l ? (Ti(a, n), i & 128 && e.normalize(a)) : n && (a.shapeFlag |= ke(n) ? 8 : 16), Fr > 0 && // avoid a block node from tracking itself
  !s && // has current parent block
  ut && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && ut.push(a), a;
}
const Re = qh;
function qh(e, t = null, n = null, r = 0, o = null, i = !1) {
  if ((!e || e === Wc) && (e = Je), qr(e)) {
    const l = xn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Ti(l, n), Fr > 0 && !i && ut && (l.shapeFlag & 6 ? ut[ut.indexOf(e)] = l : ut.push(l)), l.patchFlag = -2, l;
  }
  if (Uh(e) && (e = e.__vccOpts), t) {
    t = zr(t);
    let { class: l, style: a } = t;
    l && !ke(l) && (t.class = vr(l)), Se(a) && (/* @__PURE__ */ Ji(a) && !J(a) && (a = Fe({}, a)), t.style = jr(a));
  }
  const s = ke(e) ? 1 : pf(e) ? 128 : Zi(e) ? 64 : Se(e) ? 4 : re(e) ? 2 : 0;
  return mf(
    e,
    t,
    n,
    r,
    o,
    s,
    i,
    !0
  );
}
function zr(e) {
  return e ? /* @__PURE__ */ Ji(e) ? Fe({}, e) : sf(e) ? Fe({}, e[wf] || e) : e : null;
}
function xn(e, t, n = !1, r = !1) {
  const { props: o, ref: i, patchFlag: s, children: l, transition: a } = e, c = t ? Ie(o || {}, t) : o, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && gf(c),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && i ? J(i) ? i.concat(hi(t)) : [i, hi(t)] : hi(t)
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
    patchFlag: t && e.type !== ze ? s === -1 ? 16 : s | 16 : s,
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
    ssContent: e.ssContent && xn(e.ssContent),
    ssFallback: e.ssFallback && xn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return a && r && mn(
    u,
    a.clone(u)
  ), u;
}
function Bh(e = " ", t = 0) {
  return Re(ns, null, e, t);
}
function rs(e = "", t = !1) {
  return t ? (Z(), se(Je, null, e)) : Re(Je, null, e);
}
function zt(e) {
  return e == null || typeof e == "boolean" ? Re(Je) : J(e) ? Re(
    ze,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : qr(e) ? dn(e) : Re(ns, null, String(e));
}
function dn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : xn(e);
}
function Ti(e, t) {
  let n = 0;
  const { shapeFlag: r } = e;
  if (t == null)
    t = null;
  else if (J(t))
    n = 16;
  else if (typeof t == "object")
    if (r & 65) {
      const o = t.default;
      o && (o._c && (o._d = !1), Ti(e, o()), o._c && (o._d = !0));
      return;
    } else {
      n = 32;
      const o = t._;
      !o && !sf(t) ? t._ctx = tt : o === 3 && tt && (tt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (re(t)) {
    if (r & 65) {
      Ti(e, { default: t });
      return;
    }
    t = { default: t, _ctx: tt }, n = 32;
  } else
    t = String(t), r & 64 ? (n = 16, t = [Bh(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Ie(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    for (const o in r)
      if (o === "class")
        t.class !== r.class && (t.class = vr([t.class, r.class]));
      else if (o === "style")
        t.style = jr([t.style, r.style]);
      else if (ji(o)) {
        const i = t[o], s = r[o];
        s && i !== s && !(J(i) && i.includes(s)) ? t[o] = i ? [].concat(i, s) : s : s == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Hi(o) && (t[o] = s);
      } else o !== "" && (t[o] = r[o]);
  }
  return t;
}
function Nt(e, t, n, r = null) {
  Et(e, t, 7, [
    n,
    r
  ]);
}
const Lh = /* @__PURE__ */ Qc();
let vf = 0;
function Nh() {
  return vf;
}
function $h(e, t, n) {
  const r = e.type, o = (t ? t.appContext : e.appContext) || Lh, i = {
    uid: vf++,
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
    scope: new ac(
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
    propsOptions: af(r, o),
    emitsOptions: ef(r, o),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Ce,
    // inheritAttrs
    inheritAttrs: r.inheritAttrs,
    // state
    ctx: Ce,
    data: Ce,
    props: Ce,
    attrs: Ce,
    slots: Ce,
    refs: Ce,
    setupState: Ce,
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
  return i.ctx = { _: i }, i.root = t ? t.root : i, i.emit = yh.bind(null, i), e.ce && e.ce(i), i;
}
let et = null;
const Le = () => et || tt;
let Pi, Mo;
{
  const e = Wi(), t = (n, r) => {
    let o;
    return (o = e[n]) || (o = e[n] = []), o.push(r), (i) => {
      o.length > 1 ? o.forEach((s) => s(i)) : o[0](i);
    };
  };
  Pi = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => et = n
  ), Mo = t(
    "__VUE_SSR_SETTERS__",
    (n) => Br = n
  );
}
const No = (e) => {
  const t = et;
  return Pi(e), e.scope.on(), () => {
    e.scope.off(), Pi(t);
  };
}, Za = () => {
  et && et.scope.off(), Pi(null);
};
function yf(e) {
  return e.vnode.shapeFlag & 4;
}
let Br = !1;
function jh(e, t = !1, n = !1) {
  t && Mo(t);
  const { props: r, children: o } = e.vnode, i = yf(e);
  Ah(e, r, i, t), Th(e, o, n || t);
  const s = i ? Hh(e, t) : void 0;
  return t && Mo(!1), s;
}
function Hh(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, ah);
  const { setup: r } = n;
  if (r) {
    Kt();
    const o = e.setupContext = r.length > 1 ? _f(e) : null, i = No(e), s = Fo(
      r,
      e,
      0,
      [
        e.props,
        o
      ]
    ), l = tc(s);
    if (Gt(), i(), (l || e.sp) && !Dr(e) && zl(e), l) {
      if (s.then(Za, Za), t)
        return s.then((a) => {
          Mo(!0);
          try {
            eu(e, a, t);
          } finally {
            Mo(!1);
          }
        }).catch((a) => {
          qo(a, e, 0, void 0, !0), e.ssrRender = (c, u) => u("<!---->");
        });
      e.asyncDep = s;
    } else
      eu(e, s);
  } else
    bf(e);
}
function eu(e, t, n) {
  re(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Se(t) && (e.setupState = Tc(t)), bf(e);
}
function bf(e, t, n) {
  const r = e.type;
  e.render || (e.render = r.render || Wt);
  {
    const o = No(e);
    Kt();
    try {
      fh(e);
    } finally {
      Gt(), o();
    }
  }
}
const wf = /* @__PURE__ */ Symbol(), Vh = {
  get(e, t) {
    return st(e, "get", ""), t === wf ? e : e[t];
  }
};
function _f(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Vh),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function os(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Tc(ll(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in _o)
        return _o[n](e);
    },
    has(t, n) {
      return n in t || n in _o;
    }
  })) : e.proxy;
}
function zh(e, t = !0) {
  return re(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Uh(e) {
  return re(e) && "__vccOpts" in e;
}
const N = (e, t) => /* @__PURE__ */ qp(e, t, Br);
function jn(e, t, n) {
  try {
    Oi(-1);
    const r = arguments.length;
    return r === 2 ? Se(t) && !J(t) ? qr(t) ? Re(e, null, [t]) : Re(e, t) : Re(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && qr(n) && (n = [n]), Re(e, t, n));
  } finally {
    Oi(1);
  }
}
function Wh(e, t, n, r) {
  const o = n[r];
  if (o && Kh(o, e))
    return o;
  const i = t();
  return i.memo = e.slice(), i.cacheIndex = r, n[r] = i;
}
function Kh(e, t) {
  const n = e.memo;
  if (n.length != t.length)
    return !1;
  for (let r = 0; r < n.length; r++)
    if (Ye(n[r], t[r]))
      return !1;
  return Fr > 0 && ut && ut.push(e), !0;
}
const Gh = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let hl;
const tu = typeof window < "u" && window.trustedTypes;
if (tu)
  try {
    hl = /* @__PURE__ */ tu.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const xf = hl ? (e) => hl.createHTML(e) : (e) => e, Xh = "http://www.w3.org/2000/svg", Yh = "http://www.w3.org/1998/Math/MathML", fn = typeof document < "u" ? document : null, nu = fn && /* @__PURE__ */ fn.createElement("template"), Jh = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, r) => {
    const o = t === "svg" ? fn.createElementNS(Xh, e) : t === "mathml" ? fn.createElementNS(Yh, e) : n ? fn.createElement(e, { is: n }) : fn.createElement(e);
    return e === "select" && r && r.multiple != null && o.setAttribute("multiple", r.multiple), o;
  },
  createText: (e) => fn.createTextNode(e),
  createComment: (e) => fn.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => fn.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, r, o, i) {
    const s = n ? n.previousSibling : t.lastChild;
    if (o && (o === i || o.nextSibling))
      for (; t.insertBefore(o.cloneNode(!0), n), !(o === i || !(o = o.nextSibling)); )
        ;
    else {
      nu.innerHTML = xf(
        r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e
      );
      const l = nu.content;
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
      s ? s.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Rn = "transition", ao = "animation", Lr = /* @__PURE__ */ Symbol("_vtc"), Cf = {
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
}, Af = /* @__PURE__ */ Fe(
  {},
  jc,
  Cf
), Qh = (e) => (e.displayName = "Transition", e.props = Af, e), Q2 = /* @__PURE__ */ Qh(
  (e, { slots: t }) => jn(Qp, Sf(e), t)
), er = (e, t = []) => {
  J(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, ru = (e) => e ? J(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function Sf(e) {
  const t = {};
  for (const I in e)
    I in Cf || (t[I] = e[I]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: r,
    duration: o,
    enterFromClass: i = `${n}-enter-from`,
    enterActiveClass: s = `${n}-enter-active`,
    enterToClass: l = `${n}-enter-to`,
    appearFromClass: a = i,
    appearActiveClass: c = s,
    appearToClass: u = l,
    leaveFromClass: f = `${n}-leave-from`,
    leaveActiveClass: d = `${n}-leave-active`,
    leaveToClass: p = `${n}-leave-to`
  } = e, h = Zh(o), g = h && h[0], v = h && h[1], {
    onBeforeEnter: y,
    onEnter: w,
    onEnterCancelled: x,
    onLeave: b,
    onLeaveCancelled: E,
    onBeforeAppear: F = y,
    onAppear: S = w,
    onAppearCancelled: T = x
  } = t, R = (I, G, ee, we) => {
    I._enterResolve = void 0, I._enterCancelled = we, Fn(I, G ? u : l), Fn(I, G ? c : s), ee && ee();
  }, V = (I, G) => {
    I._leaveResolve = void 0, I._isLeaving = !1, Fn(I, f), Fn(I, p), Fn(I, d), G && G();
  }, U = (I) => (G, ee) => {
    const we = I ? S : w, fe = () => {
      G._enterResolve === fe && R(G, I, ee);
    };
    G._enterResolve = fe, er(we, [G, fe]), ou(() => {
      Fn(G, I ? a : i), G._enterResolve === fe && (jt(G, I ? u : l), ru(we) || iu(G, r, g, fe));
    });
  };
  return Fe(t, {
    onBeforeEnter(I) {
      er(y, [I]), jt(I, i), jt(I, s);
    },
    onBeforeAppear(I) {
      er(F, [I]), jt(I, a), jt(I, c);
    },
    onEnter: U(!1),
    onAppear: U(!0),
    onLeave(I, G) {
      I._isLeaving = !0;
      const ee = () => {
        I._leaveResolve === ee && V(I, G);
      };
      I._leaveResolve = ee, jt(I, f), I._enterCancelled ? (jt(I, d), gl(I)) : (gl(I), jt(I, d)), ou(() => {
        I._leaveResolve === ee && (Fn(I, f), jt(I, p), ru(b) || iu(I, r, v, ee));
      }), er(b, [I, ee]);
    },
    onEnterCancelled(I) {
      R(I, !1, void 0, !0), er(x, [I]);
    },
    onAppearCancelled(I) {
      R(I, !0, void 0, !0), er(T, [I]);
    },
    onLeaveCancelled(I) {
      V(I), er(E, [I]);
    }
  });
}
function Zh(e) {
  if (e == null)
    return null;
  if (Se(e))
    return [$s(e.enter), $s(e.leave)];
  {
    const t = $s(e);
    return [t, t];
  }
}
function $s(e) {
  return ep(e);
}
function jt(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[Lr] || (e[Lr] = /* @__PURE__ */ new Set())).add(t);
}
function Fn(e, t) {
  t.split(/\s+/).forEach((r) => r && e.classList.remove(r));
  const n = e[Lr];
  n && (n.delete(t), n.size || (e[Lr] = void 0));
}
function ou(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let e0 = 0;
function iu(e, t, n, r) {
  const o = e._endId = ++e0, i = () => {
    o === e._endId && r();
  };
  if (n != null)
    return setTimeout(i, n);
  const { type: s, timeout: l, propCount: a } = Ef(e, t);
  if (!s)
    return r();
  const c = s + "end";
  let u = 0;
  const f = () => {
    e.removeEventListener(c, d), i();
  }, d = (p) => {
    p.target === e && ++u >= a && f();
  };
  setTimeout(() => {
    u < a && f();
  }, l + 1), e.addEventListener(c, d);
}
function Ef(e, t) {
  const n = window.getComputedStyle(e), r = (h) => (n[h] || "").split(", "), o = r(`${Rn}Delay`), i = r(`${Rn}Duration`), s = su(o, i), l = r(`${ao}Delay`), a = r(`${ao}Duration`), c = su(l, a);
  let u = null, f = 0, d = 0;
  t === Rn ? s > 0 && (u = Rn, f = s, d = i.length) : t === ao ? c > 0 && (u = ao, f = c, d = a.length) : (f = Math.max(s, c), u = f > 0 ? s > c ? Rn : ao : null, d = u ? u === Rn ? i.length : a.length : 0);
  const p = u === Rn && /\b(?:transform|all)(?:,|$)/.test(
    r(`${Rn}Property`).toString()
  );
  return {
    type: u,
    timeout: f,
    propCount: d,
    hasTransform: p
  };
}
function su(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, r) => lu(n) + lu(e[r])));
}
function lu(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function gl(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function t0(e, t, n) {
  const r = e[Lr];
  r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Ii = /* @__PURE__ */ Symbol("_vod"), Zl = /* @__PURE__ */ Symbol("_vsh"), ir = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[Ii] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : uo(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: r }) {
    !t != !n && (r ? t ? (r.beforeEnter(e), uo(e, !0), r.enter(e)) : r.leave(e, () => {
      uo(e, !1);
    }) : uo(e, t));
  },
  beforeUnmount(e, { value: t }) {
    uo(e, t);
  }
};
function uo(e, t) {
  e.style.display = t ? e[Ii] : "none", e[Zl] = !t;
}
const n0 = /* @__PURE__ */ Symbol(""), r0 = /(?:^|;)\s*display\s*:/;
function o0(e, t, n) {
  const r = e.style, o = ke(n);
  let i = !1;
  if (n && !o) {
    if (t)
      if (ke(t))
        for (const s of t.split(";")) {
          const l = s.slice(0, s.indexOf(":")).trim();
          n[l] == null && ho(r, l, "");
        }
      else
        for (const s in t)
          n[s] == null && ho(r, s, "");
    for (const s in n) {
      s === "display" && (i = !0);
      const l = n[s];
      l != null ? s0(
        e,
        s,
        !ke(t) && t ? t[s] : void 0,
        l
      ) || ho(r, s, l) : ho(r, s, "");
    }
  } else if (o) {
    if (t !== n) {
      const s = r[n0];
      s && (n += ";" + s), r.cssText = n, i = r0.test(n);
    }
  } else t && e.removeAttribute("style");
  Ii in e && ((!o || t !== n) && (e[Ii] = i ? r.display : ""), e[Zl] && (r.display = "none"));
}
const si = /\s*!important$/;
function ho(e, t, n) {
  if (J(n))
    n.forEach((r) => ho(e, t, r));
  else if (n == null && (n = ""), t.startsWith("--"))
    si.test(n) ? e.setProperty(t, n.replace(si, ""), "important") : e.setProperty(t, n);
  else {
    const r = i0(e, t);
    si.test(n) ? e.setProperty(
      An(r),
      n.replace(si, ""),
      "important"
    ) : e[r] = n;
  }
}
const au = ["Webkit", "Moz", "ms"], js = {};
function i0(e, t) {
  const n = js[t];
  if (n)
    return n;
  let r = Qe(t);
  if (r !== "filter" && r in e)
    return js[t] = r;
  r = Ui(r);
  for (let o = 0; o < au.length; o++) {
    const i = au[o] + r;
    if (i in e)
      return js[t] = i;
  }
  return t;
}
function s0(e, t, n, r) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ke(r) && n === r;
}
const uu = "http://www.w3.org/1999/xlink";
function cu(e, t, n, r, o, i = sp(t)) {
  r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(uu, t.slice(6, t.length)) : e.setAttributeNS(uu, t, n) : n == null || i && !ic(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    i ? "" : yt(n) ? String(n) : n
  );
}
function fu(e, t, n, r, o) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? xf(n) : n);
    return;
  }
  const i = e.tagName;
  if (t === "value" && i !== "PROGRESS" && // custom elements may use _value internally
  !i.includes("-")) {
    const l = i === "OPTION" ? e.getAttribute("value") || "" : e.value, a = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (l !== a || !("_value" in e)) && (e.value = a), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let s = !1;
  if (n === "" || n == null) {
    const l = typeof e[t];
    l === "boolean" ? n = ic(n) : n == null && l === "string" ? (n = "", s = !0) : l === "number" && (n = 0, s = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  s && e.removeAttribute(o || t);
}
function ur(e, t, n, r) {
  e.addEventListener(t, n, r);
}
function l0(e, t, n, r) {
  e.removeEventListener(t, n, r);
}
const du = /* @__PURE__ */ Symbol("_vei");
function a0(e, t, n, r, o = null) {
  const i = e[du] || (e[du] = {}), s = i[t];
  if (r && s)
    s.value = r;
  else {
    const [l, a] = f0(t);
    if (r) {
      const c = i[t] = h0(
        r,
        o
      );
      ur(e, l, c, a);
    } else s && (l0(e, l, s, a), i[t] = void 0);
  }
}
const u0 = /(Once|Passive|Capture)$/, c0 = /^on:?(?:Once|Passive|Capture)$/;
function f0(e) {
  let t, n;
  for (; (n = e.match(u0)) && !c0.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : An(e.slice(2)), t];
}
let Hs = 0;
const d0 = /* @__PURE__ */ Promise.resolve(), p0 = () => Hs || (d0.then(() => Hs = 0), Hs = Date.now());
function h0(e, t) {
  const n = (r) => {
    if (!r._vts)
      r._vts = Date.now();
    else if (r._vts <= n.attached)
      return;
    const o = n.value;
    if (J(o)) {
      const i = r.stopImmediatePropagation;
      r.stopImmediatePropagation = () => {
        i.call(r), r._stopped = !0;
      };
      const s = o.slice(), l = [r];
      for (let a = 0; a < s.length && !r._stopped; a++) {
        const c = s[a];
        c && Et(
          c,
          t,
          5,
          l
        );
      }
    } else
      Et(
        o,
        t,
        5,
        [r]
      );
  };
  return n.value = e, n.attached = p0(), n;
}
const pu = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, g0 = (e, t, n, r, o, i) => {
  const s = o === "svg";
  t === "class" ? t0(e, r, s) : t === "style" ? o0(e, n, r) : ji(t) ? Hi(t) || a0(e, t, n, r, i) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : m0(e, t, r, s)) ? (fu(e, t, r), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && cu(e, t, r, s, i, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (v0(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ke(r))) ? fu(e, Qe(t), r, i, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), cu(e, t, r, s));
};
function m0(e, t, n, r) {
  if (r)
    return !!(t === "innerHTML" || t === "textContent" || t in e && pu(t) && re(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const o = e.tagName;
    if (o === "IMG" || o === "VIDEO" || o === "CANVAS" || o === "SOURCE")
      return !1;
  }
  return pu(t) && ke(n) ? !1 : t in e;
}
function v0(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const r = Qe(t);
  return Array.isArray(n) ? n.some((o) => Qe(o) === r) : Object.keys(n).some((o) => Qe(o) === r);
}
const Of = /* @__PURE__ */ new WeakMap(), Tf = /* @__PURE__ */ new WeakMap(), Mi = /* @__PURE__ */ Symbol("_moveCb"), hu = /* @__PURE__ */ Symbol("_enterCb"), ml = /* @__PURE__ */ new WeakMap(), y0 = (e) => (delete e.props.mode, e), b0 = /* @__PURE__ */ y0({
  name: "TransitionGroup",
  props: /* @__PURE__ */ Fe({}, Af, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = Le(), r = $c();
    let o, i, s, l;
    const a = () => (l === void 0 && (l = o.length > 0 && E0(
      o[0].el,
      n.vnode.el,
      gu(e)
    )), l);
    return Wn(() => {
      if (ml.delete(n), !a()) {
        o = [], s = void 0;
        return;
      }
      const c = gu(e);
      o.forEach(w0);
      const u = s && S0(s, n.vnode.el);
      s = void 0, o.forEach((d) => _0(d, u));
      const f = o.filter(x0);
      gl(n.vnode.el), f.forEach((d) => {
        const p = d.el, h = p.style;
        jt(p, c), h.transform = h.webkitTransform = h.transitionDuration = "";
        const g = p[Mi] = (v) => {
          v && v.target !== p || (!v || v.propertyName.endsWith("transform")) && (p.removeEventListener("transitionend", g), p[Mi] = null, Fn(p, c));
        };
        p.addEventListener("transitionend", g);
      }), o = [];
    }), () => {
      const c = /* @__PURE__ */ be(e), u = Sf(c);
      let f = c.tag || ze;
      if (o = [], l = void 0, i)
        for (let d = 0; d < i.length; d++) {
          const p = i[d];
          p.el && p.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !p.el[Zl] && (o.push(p), mn(
            p,
            Oo(
              p,
              u,
              r,
              n
            )
          ), Of.set(p, is(p.el)));
        }
      i = t.default ? Vl(t.default()) : [];
      for (let d = 0; d < i.length; d++) {
        const p = i[d];
        p.key != null && mn(
          p,
          Oo(p, u, r, n)
        );
      }
      return o.length && (s = C0(n), ml.set(n, a)), Re(f, null, i);
    };
  }
}), Z2 = b0;
function w0(e) {
  const t = e.el;
  t[Mi] && t[Mi](), t[hu] && t[hu]();
}
function gu(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function _0(e, t) {
  Tf.set(e, is(e.el, t));
}
function x0(e) {
  const t = Of.get(e), n = Tf.get(e), r = t.left - n.left, o = t.top - n.top;
  if (r || o) {
    const i = e.el, s = i.style, l = i.getBoundingClientRect();
    let a = 1, c = 1;
    return i.offsetWidth && (a = l.width / i.offsetWidth), i.offsetHeight && (c = l.height / i.offsetHeight), (!Number.isFinite(a) || a === 0) && (a = 1), (!Number.isFinite(c) || c === 0) && (c = 1), Math.abs(a - 1) < 0.01 && (a = 1), Math.abs(c - 1) < 0.01 && (c = 1), s.transform = s.webkitTransform = `translate(${r / a}px,${o / c}px)`, s.transitionDuration = "0s", e;
  }
}
function is(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function C0(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const r = ml.get(n);
    if (r) {
      const o = A0(n.vnode.el, e.vnode.el);
      o && (t || (t = [])).push(
        Fe(is(o), { item: o, willMove: r })
      );
    }
  }
  return t;
}
function A0(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function S0(e, t) {
  const n = e.find((r) => r.willMove() && r.item.contains(t));
  return n && is(n.item, n);
}
function E0(e, t, n) {
  const r = e.cloneNode(), o = e[Lr];
  o && o.forEach((l) => {
    l.split(/\s+/).forEach((a) => a && r.classList.remove(a));
  }), n.split(/\s+/).forEach((l) => l && r.classList.add(l)), r.style.display = "none";
  const i = t.nodeType === 1 ? t : t.parentNode;
  i.appendChild(r);
  const { hasTransform: s } = Ef(r);
  return i.removeChild(r), s;
}
const Di = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return J(t) ? (n) => pi(t, n) : t;
};
function O0(e) {
  e.target.composing = !0;
}
function mu(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const fr = /* @__PURE__ */ Symbol("_assign"), li = /* @__PURE__ */ Symbol("_initialValue");
function Vs(e, t, n) {
  return t && (e = e.trim()), n && (e = Bl(e)), e;
}
const eb = {
  created(e, { modifiers: { lazy: t, trim: n, number: r } }, o) {
    e.parentNode && (e.type === "text" ? e[li] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[li] = e.defaultValue.replace(/\r\n?/g, `
`))), e[fr] = Di(o);
    const i = r || o.props && o.props.type === "number";
    ur(e, t ? "change" : "input", (s) => {
      s.target.composing || e[fr](Vs(e.value, n, i));
    }), (n || i) && ur(e, "change", () => {
      e.value = Vs(e.value, n, i);
    }), t || (ur(e, "compositionstart", O0), ur(e, "compositionend", mu), ur(e, "change", mu));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
    const o = t ?? "", i = e[li];
    delete e[li], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[fr](Vs(e.value, n, r)) : e.value = o;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: o, number: i } }, s) {
    if (e[fr] = Di(s), e.composing) return;
    const l = (i || e.type === "number") && !/^0\d/.test(e.value) ? Bl(e.value) : e.value, a = t ?? "";
    if (l === a)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (r && t === n || o && e.value.trim() === a) || (e.value = a);
  }
}, tb = {
  created(e, { value: t }, n) {
    e.checked = kr(t, n.props.value), e[fr] = Di(n), ur(e, "change", () => {
      e[fr](T0(e));
    });
  },
  beforeUpdate(e, { value: t, oldValue: n }, r) {
    e[fr] = Di(r), t !== n && (e.checked = kr(t, r.props.value));
  }
};
function T0(e) {
  return "_value" in e ? e._value : e.value;
}
const P0 = ["ctrl", "shift", "alt", "meta"], I0 = {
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
  exact: (e, t) => P0.some((n) => e[`${n}Key`] && !t.includes(n))
}, Pf = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), r = t.join(".");
  return n[r] || (n[r] = ((o, ...i) => {
    for (let s = 0; s < t.length; s++) {
      const l = I0[t[s]];
      if (l && l(o, t)) return;
    }
    return e(o, ...i);
  }));
}, M0 = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, D0 = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), r = t.join(".");
  return n[r] || (n[r] = ((o) => {
    if (!("key" in o))
      return;
    const i = An(o.key);
    if (t.some(
      (s) => s === i || M0[s] === i
    ))
      return e(o);
  }));
}, R0 = /* @__PURE__ */ Fe({ patchProp: g0 }, Jh);
let vu;
function k0() {
  return vu || (vu = Ih(R0));
}
const F0 = ((...e) => {
  const t = k0().createApp(...e), { mount: n } = t;
  return t.mount = (r) => {
    const o = B0(r);
    if (!o) return;
    const i = t._component;
    !re(i) && !i.render && !i.template && (i.template = o.innerHTML), o.nodeType === 1 && (o.textContent = "");
    const s = n(o, !1, q0(o));
    return o instanceof Element && (o.removeAttribute("v-cloak"), o.setAttribute("data-v-app", "")), s;
  }, t;
});
function q0(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function B0(e) {
  return ke(e) ? document.querySelector(e) : e;
}
function yu(e) {
  return typeof e == "string" ? `'${e}'` : new N0().serialize(e);
}
const L0 = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", ai = /* @__PURE__ */ (function() {
  const e = /* @__PURE__ */ new Uint8Array(128);
  for (let t = 0; t < 69; t++) e[L0.charCodeAt(t)] = t + 1;
  for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
  return e;
})();
function zs(e, t) {
  if (e === t) return 0;
  const n = Math.min(e.length, t.length);
  let r = 0;
  for (let o = 0; o < n; o++) {
    const i = e.charCodeAt(o), s = t.charCodeAt(o);
    if (i === s) continue;
    const l = i < 128 && ai[i] ? ai[i] : i + 128, a = s < 128 && ai[s] ? ai[s] : s + 128;
    if (l !== a) return l < a ? -1 : 1;
    r === 0 && (r = i > s ? -1 : 1);
  }
  return e.length !== t.length ? e.length < t.length ? -1 : 1 : r;
}
const N0 = /* @__PURE__ */ (function() {
  var t;
  class e {
    constructor() {
      Ma(this, t, /* @__PURE__ */ new Map());
    }
    compare(r, o) {
      const i = typeof r, s = typeof o;
      return i === "string" && s === "string" ? zs(r, o) : i === "number" && s === "number" ? r - o : zs(this.serialize(r, !0), this.serialize(o, !0));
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
      const i = r.constructor, s = i === Object || i === void 0 ? "" : i.name;
      if (s !== "" && globalThis[s] === i) return this.serializeBuiltInType(s, r);
      if ("toJSON" in r && typeof r.toJSON == "function") {
        const c = r.toJSON();
        return s + (c !== null && typeof c == "object" ? this.$object(c) : `(${this.serialize(c)})`);
      }
      const l = Object.keys(r).sort(zs);
      let a = `${s}{`;
      for (let c = 0; c < l.length; c++) {
        const u = l[c];
        a += `${u}:${this.serialize(r[u])}`, c < l.length - 1 && (a += ",");
      }
      return a + "}";
    }
    serializeBuiltInType(r, o) {
      const i = this["$" + r];
      if (i) return i.call(this, o);
      if (typeof o.entries == "function") return this.serializeObjectEntries(r, o.entries());
      throw new Error(`Cannot serialize ${r}`);
    }
    serializeObjectEntries(r, o) {
      const i = Array.from(o).sort((l, a) => this.compare(l[0], a[0]));
      let s = `${r}{`;
      for (let l = 0; l < i.length; l++) {
        const [a, c] = i[l];
        s += `${this.serialize(a, !0)}:${this.serialize(c)}`, l < i.length - 1 && (s += ",");
      }
      return s + "}";
    }
    $object(r) {
      let o = io(this, t).get(r);
      return o === void 0 && (io(this, t).set(r, `#${io(this, t).size}`), o = this.serializeObject(r), io(this, t).set(r, o)), o;
    }
    $function(r) {
      const o = Function.prototype.toString.call(r);
      return o.slice(-15) === "[native code] }" ? `${r.name || ""}()[native]` : `${r.name}(${r.length})${o.replace(/\s*\n\s*/g, "")}`;
    }
    $Array(r) {
      let o = "[";
      for (let i = 0; i < r.length; i++)
        o += this.serialize(r[i]), i < r.length - 1 && (o += ",");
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
      return `Set${this.$Array(Array.from(r).sort((o, i) => this.compare(o, i)))}`;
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
})();
function nb(e, t) {
  return e === t || yu(e) === yu(t);
}
const $0 = "2.12.0";
function If(e, t) {
  return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function Mf(e, t) {
  return [(o) => {
    const i = gn(t, o);
    if (i || i === null) return i;
    throw new Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
  }, (o) => (Vr(t, o), o)];
}
function rb(e, t) {
  const n = Symbol(If(e, t));
  return Mf(e, n);
}
function j0(e, t, n) {
  const r = Symbol.for(`reka-ui@${e}:${If(t, n)}`);
  return Mf(t, r);
}
function en(e, t) {
  return j0($0, e, t);
}
function ea(e) {
  return typeof e == "string" && !e.includes("-");
}
function H0(e, t, n) {
  return !n && t !== "template" && ea(t) ? e || void 0 : e;
}
const V0 = [
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "option",
  "optgroup"
];
function Df(e, t) {
  const n = t.disabled;
  return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && ea(e) && e !== "template" && !V0.includes(e) ? "true" : void 0;
}
function Ue() {
  let e = document.activeElement;
  if (e == null) return null;
  for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null; ) e = e.shadowRoot.activeElement;
  return e;
}
function Rf(e, t, n) {
  const r = n.originalEvent.target, o = new CustomEvent(e, {
    bubbles: !1,
    cancelable: !0,
    detail: n
  });
  t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(o);
}
function Ur(e, t) {
  return yr() ? (Hr(e, t), !0) : !1;
}
// @__NO_SIDE_EFFECTS__
function z0() {
  const e = /* @__PURE__ */ new Set(), t = (i) => {
    e.delete(i);
  };
  return {
    on: (i) => {
      e.add(i);
      const s = () => t(i);
      return Ur(s), { off: s };
    },
    off: t,
    trigger: (...i) => Promise.all(Array.from(e).map((s) => s(...i))),
    clear: () => {
      e.clear();
    }
  };
}
// @__NO_SIDE_EFFECTS__
function U0(e) {
  let t = !1, n;
  const r = uc(!0);
  return ((...o) => (t || (n = r.run(() => e(...o)), t = !0), n));
}
const bt = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const W0 = (e) => typeof e < "u", K0 = (e) => e != null, G0 = Object.prototype.toString, X0 = (e) => G0.call(e) === "[object Object]";
function gi(e) {
  return Array.isArray(e) ? e : [e];
}
function Y0(e) {
  return Le();
}
// @__NO_SIDE_EFFECTS__
function kf(e) {
  if (!bt) return e;
  let t = 0, n, r;
  const o = () => {
    t -= 1, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
  };
  return ((...i) => (t += 1, r || (r = uc(!0), n = r.run(() => e(...i))), Ur(o), n));
}
function J0(e) {
  return /* @__PURE__ */ Xt(/* @__PURE__ */ Te(e) ? new Proxy({}, {
    get(t, n, r) {
      return C(Reflect.get(e.value, n, r));
    },
    set(t, n, r) {
      return /* @__PURE__ */ Te(e.value[n]) && !/* @__PURE__ */ Te(r) ? e.value[n].value = r : e.value[n] = r, !0;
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
function Q0(e) {
  return J0(N(e));
}
function ob(e, ...t) {
  const n = t.flat(), r = n[0];
  return Q0(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ Yt(e)).filter(([o, i]) => !r(oe(i), o)) : Object.entries(/* @__PURE__ */ Yt(e)).filter((o) => !n.includes(o[0]))));
}
function Z0(e, t = 1e4) {
  return jl((n, r) => {
    let o = oe(e), i;
    const s = () => setTimeout(() => {
      o = oe(e), r();
    }, oe(t));
    return Ur(() => {
      clearTimeout(i);
    }), {
      get() {
        return n(), o;
      },
      set(l) {
        o = l, r(), clearTimeout(i), i = s();
      }
    };
  });
}
function eg(e, t) {
  Y0() && Ot(e, t);
}
function ib(e, t, n = {}) {
  const { immediate: r = !0, immediateCallback: o = !1 } = n, i = /* @__PURE__ */ nt(!1);
  let s;
  function l() {
    s && (clearTimeout(s), s = void 0);
  }
  function a() {
    i.value = !1, l();
  }
  function c(...u) {
    o && e(), l(), i.value = !0, s = setTimeout(() => {
      i.value = !1, s = void 0, e(...u);
    }, oe(t));
  }
  return r && (i.value = !0, bt && c()), Ur(a), {
    isPending: /* @__PURE__ */ rr(i),
    start: c,
    stop: a
  };
}
function tg(e, t, n) {
  return ce(e, t, {
    ...n,
    immediate: !0
  });
}
const $o = bt ? window : void 0;
function Jt(e) {
  var t;
  const n = oe(e);
  return (t = n == null ? void 0 : n.$el) !== null && t !== void 0 ? t : n;
}
function vl(...e) {
  const t = (r, o, i, s) => (r.addEventListener(o, i, s), () => r.removeEventListener(o, i, s)), n = N(() => {
    const r = gi(oe(e[0])).filter((o) => o != null);
    return r.every((o) => typeof o != "string") ? r : void 0;
  });
  return tg(() => {
    var r, o;
    return [
      (r = (o = n.value) === null || o === void 0 ? void 0 : o.map((i) => Jt(i))) !== null && r !== void 0 ? r : [$o].filter((i) => i != null),
      gi(oe(n.value ? e[1] : e[0])),
      gi(C(n.value ? e[2] : e[1])),
      oe(n.value ? e[3] : e[2])
    ];
  }, ([r, o, i, s], l, a) => {
    if (!(r != null && r.length) || !(o != null && o.length) || !(i != null && i.length)) return;
    const c = X0(s) ? { ...s } : s, u = r.flatMap((f) => o.flatMap((d) => i.map((p) => t(f, d, p, c))));
    a(() => {
      u.forEach((f) => f());
    });
  }, { flush: "post" });
}
// @__NO_SIDE_EFFECTS__
function Ff() {
  const e = /* @__PURE__ */ nt(!1), t = Le();
  return t && ht(() => {
    e.value = !0;
  }, t), e;
}
// @__NO_SIDE_EFFECTS__
function qf(e) {
  const t = /* @__PURE__ */ Ff();
  return N(() => (t.value, !!e()));
}
function sb(e, t, n = {}) {
  const { window: r = $o, ...o } = n;
  let i;
  const s = /* @__PURE__ */ qf(() => r && "MutationObserver" in r), l = () => {
    i && (i.disconnect(), i = void 0);
  }, a = ce(N(() => {
    const f = gi(oe(e)).map(Jt).filter(K0);
    return new Set(f);
  }), (f) => {
    l(), s.value && f.size && (i = new MutationObserver(t), f.forEach((d) => i.observe(d, o)));
  }, {
    immediate: !0,
    flush: "post"
  }), c = () => i == null ? void 0 : i.takeRecords(), u = () => {
    a(), l();
  };
  return Ur(u), {
    isSupported: s,
    stop: u,
    takeRecords: c
  };
}
function ng(e) {
  return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function rg(...e) {
  let t, n, r = {};
  e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
  const { target: o = $o, eventName: i = "keydown", passive: s = !1, dedupe: l = !1 } = r, a = ng(t);
  return vl(o, i, (u) => {
    u.repeat && oe(l) || a(u) && n(u);
  }, s);
}
function og(e) {
  return JSON.parse(JSON.stringify(e));
}
function lb(e, t, n = {}) {
  const { window: r = $o, ...o } = n;
  let i;
  const s = /* @__PURE__ */ qf(() => r && "ResizeObserver" in r), l = () => {
    i && (i.disconnect(), i = void 0);
  }, a = ce(N(() => {
    const u = oe(e);
    return Array.isArray(u) ? u.map((f) => Jt(f)) : [Jt(u)];
  }), (u) => {
    if (l(), s.value && r) {
      i = new ResizeObserver(t);
      for (const f of u) f && i.observe(f, o);
    }
  }, {
    immediate: !0,
    flush: "post"
  }), c = () => {
    l(), a();
  };
  return Ur(c), {
    isSupported: s,
    stop: c
  };
}
// @__NO_SIDE_EFFECTS__
function ss(e, t, n, r = {}) {
  var o, i;
  const { clone: s = !1, passive: l = !1, eventName: a, deep: c = !1, defaultValue: u, shouldEmit: f } = r, d = Le(), p = n || (d == null ? void 0 : d.emit) || (d == null || (o = d.$emit) === null || o === void 0 ? void 0 : o.bind(d)) || (d == null || (i = d.proxy) === null || i === void 0 || (i = i.$emit) === null || i === void 0 ? void 0 : i.bind(d == null ? void 0 : d.proxy));
  let h = a;
  t || (t = "modelValue"), h = h || `update:${t.toString()}`;
  const g = (w) => s ? typeof s == "function" ? s(w) : og(w) : w, v = () => W0(e[t]) ? g(e[t]) : u, y = (w) => {
    f ? f(w) && p(h, w) : p(h, w);
  };
  if (l) {
    const w = /* @__PURE__ */ K(v());
    let x = !1;
    return ce(() => e[t], (b) => {
      x || (x = !0, w.value = g(b), Ze(() => x = !1));
    }), ce(w, (b) => {
      !x && (b !== e[t] || c) && y(b);
    }, { deep: c }), w;
  } else return N({
    get() {
      return v();
    },
    set(w) {
      y(w);
    }
  });
}
function ta(e) {
  return e ? e.flatMap((t) => t.type === ze ? ta(t.children) : [t]) : [];
}
const ig = /* @__PURE__ */ Object.freeze({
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
}), sg = /\{(\w+)\}/g;
function Bf(e, t, n = {}) {
  return typeof t == "function" ? t(n) : t.replace(sg, (r, o) => o in n ? String(n[o]) : r);
}
const lg = (e, ...t) => Bf(e, ig[e], t[0]);
function ag(e, t = lg) {
  return (n, ...r) => {
    var i;
    const o = (i = e()) == null ? void 0 : i[n];
    return o == null ? t(n, ...r) : Bf(n, o, r[0]);
  };
}
const ug = ["INPUT", "TEXTAREA"];
function bu(e, t, n, r = {}) {
  if (!t || r.enableIgnoredElement && ug.includes(t.nodeName)) return null;
  const { arrowKeyOptions: o = "both", attributeName: i = "[data-reka-collection-item]", itemsArray: s = [], loop: l = !0, dir: a = "ltr", preventScroll: c = !0, focus: u = !1 } = r, [f, d, p, h, g, v] = [
    e.key === "ArrowRight",
    e.key === "ArrowLeft",
    e.key === "ArrowUp",
    e.key === "ArrowDown",
    e.key === "Home",
    e.key === "End"
  ], y = p || h, w = f || d;
  if (!g && !v && (!y && !w || o === "vertical" && w || o === "horizontal" && y)) return null;
  const x = s;
  if (!x.length) return null;
  c && e.preventDefault();
  let b = null;
  return w || y ? b = Lf(x, t, {
    goForward: y ? h : a === "ltr" ? f : d,
    loop: l
  }) : g ? b = x.at(0) || null : v && (b = x.at(-1) || null), u && (b == null || b.focus()), b;
}
function Lf(e, t, n, r = e.includes(t) ? e.length : e.length + 1) {
  if (--r === 0) return null;
  const o = e.indexOf(t);
  let i;
  if (o === -1 ? i = n.goForward ? 0 : e.length - 1 : i = n.goForward ? o + 1 : o - 1, !n.loop && (i < 0 || i >= e.length)) return null;
  const s = (i + e.length) % e.length, l = e[s];
  return l ? l.hasAttribute("disabled") && l.getAttribute("disabled") !== "false" ? Lf(e, l, n, r) : l : null;
}
const [jo, cg] = /* @__PURE__ */ en("ConfigProvider");
var fg = /* @__PURE__ */ pe({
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
    const t = e, { dir: n, locale: r, scrollBody: o, nonce: i, teleportTo: s } = /* @__PURE__ */ Yt(t), l = ag(() => t.translations, (a = jo(null)) == null ? void 0 : a.translate);
    return cg({
      dir: n,
      locale: r,
      scrollBody: o,
      nonce: i,
      teleportTo: s,
      useId: t.useId,
      translate: l
    }), (c, u) => ge(c.$slots, "default");
  }
}), dg = fg;
const Ri = /* @__PURE__ */ new WeakMap();
function Nf(e, t) {
  let n = Ri.get(e);
  n || (n = {
    owners: /* @__PURE__ */ new Set(),
    original: e.body.style.pointerEvents
  }, Ri.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function $f(e, t) {
  const n = Ri.get(e);
  n != null && n.owners.delete(t) && n.owners.size === 0 && (Ri.delete(e), e.body.style.pointerEvents = n.original);
}
const wu = Symbol("useBodyScrollLock"), pg = /* @__PURE__ */ kf(() => {
  const e = /* @__PURE__ */ K(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ K();
  let n;
  const r = N(() => {
    for (const s of e.value.values()) if (s) return !0;
    return !1;
  }), o = jo({ scrollBody: /* @__PURE__ */ K(!0) }), i = () => {
    n && (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, n = void 0), $f(document, wu), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", t.value = void 0;
  };
  return ce(r, (s, l) => {
    var c;
    if (!bt) return;
    if (!s) {
      l && i();
      return;
    }
    t.value === void 0 && (t.value = document.body.style.overflow);
    const a = window.innerWidth - document.documentElement.clientWidth;
    if (a > 0) {
      const { style: u } = document.body;
      n ?? (n = {
        paddingRight: u.paddingRight,
        marginRight: u.marginRight
      });
      const f = (c = o.scrollBody) == null ? void 0 : c.value;
      if (f) {
        const d = typeof f == "object" ? f : {}, { padding: p = d.margin !== !0, margin: h = !1 } = d, g = getComputedStyle(document.body), v = (x, b) => x === !0 ? `${(Number.parseFloat(b) || 0) + a}px` : typeof x == "number" ? `${x}px` : String(x), y = p === !1 ? void 0 : v(p, g.paddingRight), w = h === !1 ? void 0 : v(h, g.marginRight);
        y !== void 0 && (u.paddingRight = y), w !== void 0 && (u.marginRight = w);
      }
      document.documentElement.style.setProperty("--scrollbar-width", `${a}px`), document.body.style.overflow = "hidden";
    }
    Ze(() => {
      r.value && (Nf(document, wu), document.body.style.overflow = "hidden");
    });
  }, {
    immediate: !0,
    flush: "sync"
  }), e;
});
function na(e) {
  const t = Math.random().toString(36).substring(2, 7), n = pg();
  n.value.set(t, e ?? !1);
  const r = N({
    get: () => n.value.get(t) ?? !1,
    set: (o) => n.value.set(t, o)
  });
  return eg(() => {
    n.value.delete(t);
  }), r;
}
function ls(e) {
  const t = jo({ dir: /* @__PURE__ */ K("ltr") });
  return N(() => {
    var n;
    return (e == null ? void 0 : e.value) || ((n = t.dir) == null ? void 0 : n.value) || "ltr";
  });
}
function Ho(e) {
  const t = Le(), n = t == null ? void 0 : t.type.emits, r = {};
  return n != null && n.length || console.warn(`No emitted event found. Please check component: ${t == null ? void 0 : t.type.__name}`), n == null || n.forEach((o) => {
    r[vo(Qe(o))] = (...i) => e(o, ...i);
  }), r;
}
let Us = 0;
function hg(e = !0) {
  _n((t) => {
    if (!bt || !oe(e)) return;
    const n = document.querySelectorAll("[data-reka-focus-guard]");
    document.body.insertAdjacentElement("afterbegin", n[0] ?? _u()), document.body.insertAdjacentElement("beforeend", n[1] ?? _u()), Us++, t(() => {
      Us === 1 && document.querySelectorAll("[data-reka-focus-guard]").forEach((r) => r.remove()), Us--;
    });
  });
}
function _u() {
  const e = document.createElement("span");
  return e.setAttribute("data-reka-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
function ab(e) {
  return N(() => {
    var t;
    return oe(e) ? !!((t = Jt(e)) != null && t.closest("form")) : !0;
  });
}
function jf(e) {
  var t;
  if (e && "$el" in e && ["#text", "#comment"].includes((t = e.$el) == null ? void 0 : t.nodeName)) {
    let n = e.$.subTree;
    for (; n.component; ) n = n.component.subTree;
    const r = e.$el.nextElementSibling;
    return n.anchor && r && r.compareDocumentPosition(n.anchor) & 4 ? r : void 0;
  }
  return Jt(e);
}
function He() {
  const e = Le(), t = /* @__PURE__ */ K(), n = N(() => r());
  Wn(() => {
    n.value !== r() && Pp(t);
  });
  function r() {
    return jf(t.value);
  }
  if (!bt) return {
    forwardRef: (f) => {
      t.value = f;
    },
    currentRef: t,
    currentElement: n
  };
  const o = Object.assign({}, e.exposed), i = {};
  for (const f in e.props) Object.defineProperty(i, f, {
    enumerable: !0,
    configurable: !0,
    get: () => e.props[f]
  });
  if (Object.keys(o).length > 0) for (const f in o) Object.defineProperty(i, f, {
    enumerable: !0,
    configurable: !0,
    get: () => o[f]
  });
  Object.defineProperty(i, "$el", {
    enumerable: !0,
    configurable: !0,
    get: () => {
      const f = t.value;
      return f ? f instanceof Element ? f : f.$el : e.vnode.el;
    }
  }), e.exposed = i;
  let s, l, a = [];
  function c(f) {
    let d = 0;
    for (const p in f) if (a[d++] !== p) return !1;
    return d === a.length;
  }
  function u(f) {
    if (!(f && f === s && f === t.value && f.$.exposed === l && f.$el && c(l))) {
      if (t.value = f && "$el" in f && !f.$el ? null : f, s = void 0, l = void 0, a = [], !f || !t.value) {
        e.exposed = i, n.value;
        return;
      }
      if (!(f instanceof Element) && !Object.hasOwn(f, "$el")) {
        const d = f.$.exposed;
        let p = i;
        for (const h in d) {
          a.push(h), p === i && (p = Object.defineProperties({}, Object.getOwnPropertyDescriptors(i)));
          const g = Object.getOwnPropertyDescriptor(i, h);
          Object.defineProperty(p, h, {
            enumerable: !0,
            configurable: !0,
            get: () => {
              var w, x;
              const v = t.value, y = v instanceof Element || (w = v == null ? void 0 : v.$) == null ? void 0 : w.exposed;
              return y && h in y ? y[h] : (x = g == null ? void 0 : g.get) == null ? void 0 : x.call(g);
            }
          });
        }
        e.exposed = p, s = f, l = d;
      }
    }
  }
  return {
    forwardRef: u,
    currentRef: t,
    currentElement: n
  };
}
function ra(e) {
  const t = Le(), n = Object.keys((t == null ? void 0 : t.type.props) ?? {}).reduce((o, i) => {
    const s = (t == null ? void 0 : t.type.props[i]).default;
    return s !== void 0 && (o[i] = s), o;
  }, {}), r = /* @__PURE__ */ kp(e);
  return N(() => {
    const o = {}, i = (t == null ? void 0 : t.vnode.props) ?? {};
    return Object.keys(i).forEach((s) => {
      o[Qe(s)] = i[s];
    }), Object.keys({
      ...n,
      ...o
    }).reduce((s, l) => (r.value[l] !== void 0 && (s[l] = r.value[l]), s), {});
  });
}
function Wr(e, t) {
  const n = ra(e), r = t ? Ho(t) : {};
  return N(() => ({
    ...n.value,
    ...r
  }));
}
const Ws = Symbol.for("reka-ui:agent"), yn = globalThis[Ws] || (globalThis[Ws] = {});
function oa(e, t, n, r, o) {
  var i;
  (i = yn.root) == null || i.call(yn, e, t, n, r, o);
}
function ub(e, t, n, r) {
  var o;
  (o = yn.item) == null || o.call(yn, e, t, n, r);
}
var gg = function(e) {
  if (typeof document > "u")
    return null;
  var t = Array.isArray(e) ? e[0] : e;
  return t.ownerDocument.body;
}, Pr = /* @__PURE__ */ new WeakMap(), ui = /* @__PURE__ */ new WeakMap(), ci = {}, Ks = 0, Hf = function(e) {
  return e && (e.host || Hf(e.parentNode));
}, mg = function(e, t) {
  return t.map(function(n) {
    if (e.contains(n))
      return n;
    var r = Hf(n);
    return r && e.contains(r) ? r : (console.error("aria-hidden", n, "in not contained inside", e, ". Doing nothing"), null);
  }).filter(function(n) {
    return !!n;
  });
}, vg = function(e, t, n, r) {
  var o = mg(t, Array.isArray(e) ? e : [e]);
  ci[n] || (ci[n] = /* @__PURE__ */ new WeakMap());
  var i = ci[n], s = [], l = /* @__PURE__ */ new Set(), a = new Set(o), c = function(f) {
    !f || l.has(f) || (l.add(f), c(f.parentNode));
  };
  o.forEach(c);
  var u = function(f) {
    !f || a.has(f) || Array.prototype.forEach.call(f.children, function(d) {
      if (l.has(d))
        u(d);
      else
        try {
          var p = d.getAttribute(r), h = p !== null && p !== "false", g = (Pr.get(d) || 0) + 1, v = (i.get(d) || 0) + 1;
          Pr.set(d, g), i.set(d, v), s.push(d), g === 1 && h && ui.set(d, !0), v === 1 && d.setAttribute(n, "true"), h || d.setAttribute(r, "true");
        } catch (y) {
          console.error("aria-hidden: cannot operate on ", d, y);
        }
    });
  };
  return u(t), l.clear(), Ks++, function() {
    s.forEach(function(f) {
      var d = Pr.get(f) - 1, p = i.get(f) - 1;
      Pr.set(f, d), i.set(f, p), d || (ui.has(f) || f.removeAttribute(r), ui.delete(f)), p || f.removeAttribute(n);
    }), Ks--, Ks || (Pr = /* @__PURE__ */ new WeakMap(), Pr = /* @__PURE__ */ new WeakMap(), ui = /* @__PURE__ */ new WeakMap(), ci = {});
  };
}, yg = function(e, t, n) {
  n === void 0 && (n = "data-aria-hidden");
  var r = Array.from(Array.isArray(e) ? e : [e]), o = gg(e);
  return o ? (r.push.apply(r, Array.from(o.querySelectorAll("[aria-live], script"))), vg(r, o, n, "aria-hidden")) : function() {
    return null;
  };
};
function Vf(e) {
  let t;
  function n() {
    t == null || t(), t = void 0;
  }
  ce(() => Jt(e), async (r, o, i) => {
    var a;
    if (n(), !r) return;
    let s = !1;
    if (i(() => {
      s = !0;
    }), await Ze(), await Ze(), s) return;
    let l = !1;
    try {
      l = !!(r != null && r.closest("[popover]:not(:popover-open)"));
    } catch {
    }
    l || ((a = yn.hiding) == null || a.call(yn), t = yg(r));
  }, { flush: "sync" }), Ot(n);
}
function ki(e, t = "reka") {
  const n = jo({ useId: void 0 }), r = n.useId ? n.useId() : Zp();
  return t ? `${t}-${r}` : r;
}
const yl = /* @__PURE__ */ new WeakMap();
function bg(e, t, n) {
  let r = yl.get(e);
  r || yl.set(e, r = {});
  let o = r[t];
  if (o) return o;
  if (o = r[t] = {
    claims: /* @__PURE__ */ new Map(),
    types: /* @__PURE__ */ new Set(),
    id: /* @__PURE__ */ nt()
  }, n) {
    const i = Object.getOwnPropertyDescriptor(e, t);
    let s = i == null ? void 0 : i.value;
    const l = i != null && i.get ? () => i.get.call(e) : () => s, { types: a, id: c } = o;
    Object.defineProperty(e, t, {
      configurable: !0,
      enumerable: !0,
      get() {
        const u = Le(), f = l();
        return u && a.has(u.type) ? f : c.value || f;
      },
      set: i != null && i.set ? (u) => {
        i.set.call(e, u);
      } : (u) => {
        s = u;
      }
    });
  }
  return o;
}
function xu(e) {
  const t = e.claims.values().next().value;
  e.id.value !== t && (e.id.value = t);
}
function zf(e) {
  const t = e.attrs.id;
  return typeof t == "string" && t ? t : void 0;
}
function Cu(e) {
  return e.provides;
}
function wg(e, t) {
  for (let n = e.parent; n; n = n.parent) {
    const r = Cu(n);
    if (!(n.parent && r === Cu(n.parent)) && Object.getOwnPropertySymbols(r).some((o) => r[o] === t))
      return n;
  }
}
function go(e, t) {
  if (e) {
    if (e.component)
      t(e.component), go(e.component.subTree, t);
    else if (e.suspense)
      go(e.suspense.activeBranch, t), go(e.suspense.pendingBranch, t);
    else if (Array.isArray(e.children)) for (const n of e.children) go(n, t);
  }
}
function _g(e, t) {
  var r;
  const n = wg(e, t);
  !n || !n.update || ((r = n.proxy) == null || r.$forceUpdate(), go(n.subTree, (o) => {
    var i;
    o !== e && !o.isUnmounted && o.update && ((i = o.proxy) == null || i.$forceUpdate());
  }));
}
function Uf(e) {
  var r, o;
  const t = (r = e.subTree) == null ? void 0 : r.el, n = t == null ? void 0 : t.id;
  return n && n !== ((o = e.subTree.props) == null ? void 0 : o.id) ? n : void 0;
}
function Au(e, t, n, r, o, i) {
  var f;
  const s = !((f = yl.get(t)) != null && f[n]), l = bg(t, n, r);
  l.types.add(e.type);
  const a = () => {
    const d = o && Uf(e) || zf(e);
    d ? l.claims.set(e, d) : l.claims.delete(e), xu(l);
  };
  a(), s && r && _g(e, t);
  let c, u;
  if (o) {
    const d = () => {
      var h;
      a();
      const p = (h = e.subTree) == null ? void 0 : h.el;
      p === u || typeof MutationObserver > "u" || (u = p ?? void 0, c ?? (c = new MutationObserver(a)), c.disconnect(), p instanceof Element && c.observe(p, {
        attributes: !0,
        attributeFilter: ["id"]
      }));
    };
    i ? ht(d, e) : d(), Wn(d, e);
  } else Kl(a, e);
  Ot(() => {
    c == null || c.disconnect(), l.claims.delete(e), xu(l);
  }, e);
}
function Wf(e, t, n = !0) {
  const r = Le();
  if (!r) return;
  const o = !!r.props.asChild;
  zf(r) ? Au(r, e, t, n, o, !0) : o && ht(() => {
    Uf(r) && Au(r, e, t, n, !0, !1);
  });
}
function xg(e) {
  const t = /* @__PURE__ */ K(), n = N(() => {
    var i;
    return ((i = t.value) == null ? void 0 : i.width) ?? 0;
  }), r = N(() => {
    var i;
    return ((i = t.value) == null ? void 0 : i.height) ?? 0;
  });
  let o;
  return ht(() => {
    const i = Jt(e);
    i ? (t.value = {
      width: i.offsetWidth,
      height: i.offsetHeight
    }, o = new ResizeObserver((s) => {
      if (!Array.isArray(s) || !s.length) return;
      const l = s[0];
      let a, c;
      if ("borderBoxSize" in l) {
        const u = l.borderBoxSize, f = Array.isArray(u) ? u[0] : u;
        a = f.inlineSize, c = f.blockSize;
      } else
        a = i.offsetWidth, c = i.offsetHeight;
      t.value = {
        width: a,
        height: c
      };
    }), o.observe(i, { box: "border-box" })) : t.value = void 0;
  }), es(() => {
    o == null || o.disconnect(), o = void 0;
  }), {
    width: n,
    height: r
  };
}
function Cg(e, t) {
  const n = /* @__PURE__ */ K(e);
  function r(i) {
    return t[n.value][i] ?? n.value;
  }
  return {
    state: n,
    dispatch: (i) => {
      n.value = r(i);
    }
  };
}
const Su = /* @__PURE__ */ new WeakMap();
function Kf(e) {
  let t = Su.get(e);
  return t || (t = /* @__PURE__ */ K(0), Su.set(e, t)), t;
}
function Gf(e, t) {
  for (const n of t) {
    const r = /* @__PURE__ */ K(e[n]);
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
function Xf(e, t, n) {
  const r = uh();
  let o = r.id;
  typeof o == "string" && o ? e.triggerId = o : !e.triggerId && n && (e.triggerId = n()), Kl(() => {
    r.id !== o && (o = r.id, typeof o == "string" && o && (e.triggerId = o));
  });
  const i = () => {
    var l;
    const s = (l = t.value) == null ? void 0 : l.id;
    s && s !== e.triggerId && (e.triggerId = s);
  };
  ht(i), Wn(i);
}
function Yf(e, t) {
  Xf({
    get triggerId() {
      return e.contentId;
    },
    set triggerId(n) {
      e.contentId = n;
    }
  }, t), Ag(e, t);
}
function Ag(e, t) {
  ce(t, (n) => {
    n != null && n.id && n.id !== e.contentId && (e.contentId = n.id);
  }, { flush: "post" });
}
function Jf(e, t) {
  const n = Kf(e), r = Le();
  let o = !1;
  const i = (d) => {
    d !== o && (o = d, n.value += d ? 1 : -1);
  };
  let s = !1;
  const l = () => {
    const d = t.value;
    return !!d && (s ? d.isConnected : !!d.parentNode);
  };
  let a, c;
  const u = () => {
    var p;
    if (a ?? (a = new MutationObserver(() => {
      var h;
      l() ? !s && t.value.parentNode !== c && u() : (i(!1), s ? a.disconnect() : (h = r.proxy) == null || h.$forceUpdate());
    })), a.disconnect(), s) {
      o && a.observe(t.value.getRootNode(), {
        childList: !0,
        subtree: !0
      });
      return;
    }
    c = (p = t.value) == null ? void 0 : p.parentNode;
    const d = r.vnode.el;
    for (const h of c ? [c] : [d, d == null ? void 0 : d.parentNode]) h && a.observe(h, { childList: !0 });
  }, f = () => {
    i(l()), u();
  };
  Uc(() => {
    for (let d = r.parent; d && !s; d = d.parent) s = !!d.isDeactivated;
    i(!s);
  }), ht(f), ce(t, f, { flush: "post" }), Ul(() => {
    s = !1, f();
  }), Wl(() => {
    s = !0, f();
  }), Ot(() => {
    a == null || a.disconnect(), i(!1);
  });
}
function Sg(e, t = e) {
  const n = Kf(t);
  return N(() => n.value > 0 && e.contentId || void 0);
}
function Eg(e) {
  var t, n;
  return ((t = e.value) == null ? void 0 : t.textValue) || ((n = e.ref.textContent) == null ? void 0 : n.trim()) || "";
}
function Og(e) {
  const t = Z0("", 1e3), n = (i, s, l) => (t.value = t.value + i, Pg(s, t.value, l, Eg));
  return {
    search: t,
    handleTypeaheadSearch: (i, s) => {
      const l = n(i, s, s.find((a) => a.ref === Ue()));
      return l && l.ref.focus(), l == null ? void 0 : l.ref;
    },
    findTypeaheadMatch: n,
    resetTypeahead: () => {
      t.value = "";
    }
  };
}
function Tg(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
function Pg(e, t, n, r = String) {
  const i = t.length > 1 && Array.from(t).every((u) => u === t[0]) ? t[0] : t, s = n ? e.indexOf(n) : -1;
  let l = Tg(e, Math.max(s, 0));
  i.length === 1 && (l = l.filter((u) => u !== n));
  const c = l.find((u) => r(u).toLowerCase().startsWith(i.toLowerCase()));
  return c !== n ? c : void 0;
}
function Ig(e, t) {
  var w;
  const n = /* @__PURE__ */ K(), r = /* @__PURE__ */ K("none"), o = /* @__PURE__ */ K(e), i = e.value ? "mounted" : "unmounted";
  let s;
  const l = ((w = t.value) == null ? void 0 : w.ownerDocument.defaultView) ?? $o, { state: a, dispatch: c } = Cg(i, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: { MOUNT: "mounted" }
  }), u = (x) => {
    var b;
    if (bt) {
      const E = new CustomEvent(x, {
        bubbles: !1,
        cancelable: !1
      });
      (b = t.value) == null || b.dispatchEvent(E);
    }
  };
  let f = !1;
  const d = () => {
    u("enter"), co(t.value) === "none" && u("after-enter");
  };
  ce(e, async (x, b) => {
    var F;
    const E = b !== x;
    if (await Ze(), E) {
      f = !1;
      const S = r.value, T = co(t.value);
      x ? (c("MOUNT"), t.value ? d() : f = !0) : T === "none" || T === "undefined" || ((F = n.value) == null ? void 0 : F.display) === "none" ? (c("UNMOUNT"), u("leave"), u("after-leave")) : b && S !== T ? (c("ANIMATION_OUT"), u("leave")) : (c("UNMOUNT"), u("after-leave"));
    }
  }, { immediate: !0 });
  const p = (x) => {
    if (x.target !== t.value) return;
    const b = co(t.value), E = b.includes(CSS.escape(x.animationName)), F = a.value === "mounted" ? "enter" : "leave";
    if (E && (u(`after-${F}`), c("ANIMATION_END"), !o.value)) {
      const S = t.value.style.animationFillMode;
      t.value.style.animationFillMode = "forwards", s = l == null ? void 0 : l.setTimeout(() => {
        var T;
        ((T = t.value) == null ? void 0 : T.style.animationFillMode) === "forwards" && (t.value.style.animationFillMode = S);
      });
    }
    b === "none" && c("ANIMATION_END");
  }, h = (x) => {
    x.target === t.value && (r.value = co(t.value));
  }, g = ce(t, (x, b, E) => {
    x ? (n.value = getComputedStyle(x), x.addEventListener("animationstart", h), x.addEventListener("animationcancel", p), x.addEventListener("animationend", p), E(() => {
      n.value = void 0, s !== void 0 && (l == null || l.clearTimeout(s)), x.removeEventListener("animationstart", h), x.removeEventListener("animationcancel", p), x.removeEventListener("animationend", p);
    }), f && (f = !1, d())) : c("ANIMATION_END");
  }, { immediate: !0 }), v = ce(a, (x) => {
    r.value = x === "mounted" ? co(t.value) : "none";
  });
  return es(() => {
    g(), v(), s !== void 0 && (l == null || l.clearTimeout(s));
  }), { isPresent: N(() => ["mounted", "unmountSuspended"].includes(a.value)) };
}
function co(e) {
  return e && getComputedStyle(e).animationName || "none";
}
var ia = /* @__PURE__ */ pe({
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
    var c;
    const { present: r, forceMount: o } = /* @__PURE__ */ Yt(e), i = /* @__PURE__ */ K(), { isPresent: s } = Ig(r, i);
    n({ present: s });
    let l = t.default({ present: s.value });
    l = ta(l || []);
    const a = Le();
    if (l && (l == null ? void 0 : l.length) > 1) {
      const u = (c = a == null ? void 0 : a.parent) != null && c.type.name ? `<${a.parent.type.name} />` : "component";
      throw new Error([
        `Detected an invalid children for \`${u}\` for  \`Presence\` component.`,
        "",
        "Note: Presence works similarly to `v-if` directly, but it waits for animation/transition to finished before unmounting. So it expect only one direct child of valid VNode type.",
        "You can apply a few solutions:",
        ["Provide a single child element so that `presence` directive attach correctly.", "Ensure the first child is an actual element instead of a raw text node or comment node."].map((f) => `  - ${f}`).join(`
`)
      ].join(`
`));
    }
    return () => o.value || r.value || s.value ? jn(t.default({ present: s.value })[0], { ref: (u) => {
      const f = Jt(u);
      return f ? (typeof (f == null ? void 0 : f.hasAttribute) > "u" || (f != null && f.hasAttribute("data-reka-popper-content-wrapper") ? i.value = f.firstElementChild : i.value = f), f) : (i.value = void 0, f);
    } }) : null;
  }
});
function Qf(e, t) {
  if (!t.default) return null;
  const n = ta(t.default()), r = n.findIndex((a) => a.type !== Je);
  if (r === -1) return n;
  const o = n[r], i = o.props ? Ie(e, o.props) : e;
  i !== e && delete i.ref;
  const s = xn({
    ...o,
    props: {}
  }, i);
  s.props.disabled === !1 && ea(s.type) && (s.props.disabled = void 0);
  const l = Df(s.type, s.props);
  return l && (s.props["aria-disabled"] = l), n.length === 1 ? s : (n[r] = s, n);
}
const Eu = /* @__PURE__ */ pe({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup() {
    const { attrs: e, slots: t } = Le();
    return () => Qf(e, t);
  }
}), Mg = [
  "area",
  "img",
  "input"
];
function bl(e) {
  return !!e && typeof e == "object" && (!!e.template || bl(e.extends) || Array.isArray(e.mixins) && e.mixins.some(bl));
}
function Dg(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((n) => typeof n == "function") ? !0 : bl(t);
}
const Rg = /^[a-z][\w.-]*$/i, kg = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, Fg = /[_.]/;
function qg(e) {
  return !Rg.test(e) || kg.test(e) ? !1 : e.includes("-") || !Fg.test(e);
}
function Bg(e) {
  return typeof e == "string" ? !qg(e) : Dg(e);
}
const pt = /* @__PURE__ */ pe({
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
    const { attrs: t, slots: n } = Le(), r = /* @__PURE__ */ be(e), o = r.asChild ? "template" : r.as;
    return typeof o == "string" && Mg.includes(o) ? () => jn(o, t) : o !== "template" ? () => {
      const s = Bg(r.as) ? "div" : r.as, l = Df(s, t);
      return jn(s, l ? {
        ...t,
        "aria-disabled": l
      } : t, { default: n.default });
    } : () => Qf(t, n);
  }
});
function wl() {
  const e = /* @__PURE__ */ K(), t = N(() => jf(e.value));
  return {
    primitiveElement: e,
    currentElement: t
  };
}
const [tn, Lg] = /* @__PURE__ */ en("DialogRoot");
var Ng = /* @__PURE__ */ pe({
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
    const n = e, o = /* @__PURE__ */ ss(n, "open", t, {
      defaultValue: n.defaultOpen,
      passive: n.open === void 0
    }), i = /* @__PURE__ */ K(), s = /* @__PURE__ */ K(), l = /* @__PURE__ */ K(!1), { modal: a, unmountOnHide: c } = /* @__PURE__ */ Yt(n), u = tn(null), f = /* @__PURE__ */ K(0);
    let d;
    if (u) {
      const h = Symbol("nestedDialog");
      ce([o, f], ([g, v]) => u.onNestedOpenChange(h, v + (g ? 1 : 0)), { immediate: !0 }), Ot(() => u.onNestedOpenChange(h, 0));
    }
    const p = Lg(Gf({
      open: o,
      modal: a,
      unmountOnHide: c,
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
      triggerElement: i,
      contentElement: s,
      overlayPresent: l,
      nestedOpenDialogCount: f,
      onNestedOpenChange: (h, g) => {
        d ?? (d = /* @__PURE__ */ new Map()), g > 0 ? d.set(h, g) : d.delete(h);
        let v = 0;
        for (const y of d.values()) v += y;
        f.value = v;
      }
    }, ["contentId"]));
    return oa("dialog", p, n), (h, g) => ge(h.$slots, "default", {
      open: C(o),
      close: () => o.value = !1
    });
  }
}), cb = Ng, $g = /* @__PURE__ */ pe({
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
    He();
    const n = tn();
    return (r, o) => (Z(), se(C(pt), Ie(t, {
      type: e.as === "button" ? "button" : void 0,
      onClick: o[0] || (o[0] = (i) => C(n).onOpenChange(!1))
    }), {
      default: ie(() => [ge(r.$slots, "default")]),
      _: 3
    }, 16, ["type"]));
  }
}), fb = $g;
const jg = "kept", Ir = (e) => e.arg === jg, Zf = (e) => ({
  ...e,
  transition: null
}), Ou = (e) => {
  var t;
  return (t = e.transition) != null && t.persisted ? e : Zf(e);
}, sa = {
  name: "show",
  beforeMount(e, t, n, r) {
    Ir(t) && ir.beforeMount(e, t, Ou(n), r);
  },
  mounted(e, t, n, r) {
    Ir(t) && ir.mounted(e, t, Ou(n), r);
  },
  updated(e, t, n, r) {
    var i;
    const o = ((i = r.dirs) == null ? void 0 : i.some((s) => s.dir === sa && Ir(s))) ?? !1;
    Ir(t) ? o ? ir.updated(e, t, n, r) : ir.beforeMount(e, t, Zf(n), null) : o && ir.updated(e, {
      ...t,
      value: !0
    }, n, r);
  },
  beforeUnmount(e, t, n, r) {
    Ir(t) && ir.beforeUnmount(e, t, n, r);
  },
  getSSRProps(e) {
    return Ir(e) && !e.value ? { style: { display: "none" } } : {};
  }
}, Gs = "focusScope.autoFocusOnMount", Xs = "focusScope.autoFocusOnUnmount", Tu = {
  bubbles: !1,
  cancelable: !0
}, _l = /* @__PURE__ */ new WeakMap();
function Hn(e) {
  var o;
  const t = e == null ? void 0 : e.ownerDocument;
  if (!t) return !1;
  const n = _l.get(e);
  for (let i = n == null ? void 0 : n.parent; i; i = i.parent) if (i.focusLeftAtUnmount !== void 0) return i.focusLeftAtUnmount;
  let r = t.activeElement;
  for (; (o = r == null ? void 0 : r.shadowRoot) != null && o.activeElement; ) r = r.shadowRoot.activeElement;
  if (!r || r === t.body || r === t.documentElement) return !1;
  for (let i = r; i; i = i.parentElement ?? i.getRootNode().host ?? null) {
    if (i === e) return !1;
    for (let s = _l.get(i); s; s = s.parent) if (s === n) return !1;
  }
  return !0;
}
function xl(e, t) {
  let n = t;
  for (; n; ) {
    if (e.contains(n)) return !0;
    n = n.getRootNode().host ?? null;
  }
  return !1;
}
function Hg(e, { select: t = !1 } = {}) {
  const n = Ue();
  for (const r of e)
    if (qn(r, { select: t }), Ue() !== n) return !0;
}
function Vg(e, t = Cl(e)) {
  const n = Sl(t, e), r = Sl([...t].reverse(), e);
  return [n, r];
}
function Cl(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (r) => {
    const o = r.tagName === "INPUT" && r.type === "hidden";
    return zg(r) || r.hidden || o ? NodeFilter.FILTER_SKIP : r.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  } });
  for (; n.nextNode(); ) t.push(n.currentNode);
  return Ug(t, e).sort((r, o) => r.tabIndex === o.tabIndex ? 0 : r.tabIndex === 0 ? 1 : o.tabIndex === 0 ? -1 : r.tabIndex - o.tabIndex);
}
function zg(e) {
  return !!e.disabled || e.matches(":disabled");
}
function Nr(e) {
  return (e == null ? void 0 : e.tagName) === "INPUT" && e.type === "radio";
}
function Al(e, t) {
  return Nr(e) && Nr(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function Ug(e, t) {
  const n = e.filter((o) => Nr(o) && o.checked && o.name !== "" && !la(o, { upTo: t }));
  if (!n.length) return e;
  const r = Ue();
  return e.filter((o) => !Nr(o) || o === r || n.includes(o) || !n.some((i) => Al(i, o)));
}
function Wg(e, t) {
  let n = e.indexOf(t);
  n === -1 && (n = e.findIndex((o) => Al(o, t)));
  const r = Nr(t) ? [t] : [];
  return e.filter((o, i) => !Nr(o) || o.name === "" ? i > n : la(o, {}) || !o.checked && r.some((s) => Al(s, o)) ? !1 : (r.push(o), i > n));
}
function Sl(e, t) {
  for (const n of e) if (!la(n, { upTo: t })) return n;
}
function la(e, { upTo: t }) {
  if (getComputedStyle(e).visibility === "hidden") return !0;
  for (; e; ) {
    if (t !== void 0 && e === t) return !1;
    if (getComputedStyle(e).display === "none") return !0;
    e = e.parentElement;
  }
  return !1;
}
function Kg(e) {
  return e instanceof HTMLInputElement && "select" in e;
}
function qn(e, { select: t = !1 } = {}) {
  if (e && e.focus) {
    const n = Ue();
    e.focus({ preventScroll: !0 }), e !== n && Kg(e) && t && e.select();
  }
}
const cn = /* @__PURE__ */ Xt({
  layersRoot: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set()
}), Gg = "dismissableLayer.pointerDownOutside", Xg = "dismissableLayer.focusOutside";
function Yg(e) {
  var n;
  if (typeof e != "object" || e === null) return !1;
  const t = (n = e.ownerDocument) == null ? void 0 : n.defaultView;
  return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function ed(e, t) {
  if (!Yg(t)) return !1;
  if (e.contains(t)) return !0;
  const n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
  if (r != null && r.hasAttribute("data-editable-root") && (n != null && n.hasAttribute("data-editable-root")) && ![...cn.layersRoot].some((s) => s.contains(t) && !s.contains(e)))
    return !1;
  const o = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
  return !!(n && (r === n || o.indexOf(r) < o.indexOf(n)));
}
function Jg(e, t, n = !0, r = () => !0) {
  const o = /* @__PURE__ */ K(!1), i = /* @__PURE__ */ K(() => {
  }), s = /* @__PURE__ */ new WeakMap();
  let l = !1, a = [], c = () => {
  };
  function u() {
    l = !1, c();
    const d = a;
    a = [], d.forEach((p) => p());
  }
  function f(d) {
    l ? a.push(d) : d();
  }
  return _n((d) => {
    var w;
    if (!bt || !oe(n)) return;
    const p = ((w = t == null ? void 0 : t.value) == null ? void 0 : w.ownerDocument) ?? globalThis.document, h = () => u(), g = (x) => {
      l && u(), s.set(x, r());
    }, v = async (x) => {
      const b = x.target;
      if (!(!(t != null && t.value) || !b)) {
        if (!(s.get(x) ?? r())) {
          p.removeEventListener("click", i.value), o.value = !1;
          return;
        }
        if (ed(t.value, b)) {
          p.removeEventListener("click", i.value), o.value = !1;
          return;
        }
        if (x.target && !o.value) {
          let F = function() {
            Rf(Gg, e, E);
          };
          const E = { originalEvent: x };
          if (x.pointerType === "touch") {
            p.removeEventListener("click", i.value), i.value = () => {
              F(), u();
            }, p.addEventListener("click", i.value, { once: !0 }), l = !0, c();
            let S;
            const T = () => {
              window.clearTimeout(S), S = window.setTimeout(u);
            };
            p.addEventListener("click", T, !0), c = () => {
              window.clearTimeout(S), p.removeEventListener("click", T, !0), c = () => {
              };
            };
          } else F();
        } else p.removeEventListener("click", i.value);
        o.value = !1;
      }
    }, y = window.setTimeout(() => {
      p.addEventListener("pointerdown", g, !0), p.addEventListener("pointerdown", v), p.addEventListener("pointercancel", h, !0);
    }, 0);
    d(() => {
      window.clearTimeout(y), p.removeEventListener("pointerdown", g, !0), p.removeEventListener("pointerdown", v), p.removeEventListener("pointercancel", h, !0), p.removeEventListener("click", i.value), l = !1, a = [], c();
    });
  }), {
    onPointerDownCapture: () => {
      oe(n) && (o.value = !0);
    },
    runAfterTouchPress: f
  };
}
function Qg(e, t, n = !0) {
  const r = /* @__PURE__ */ K(!1);
  return _n((o) => {
    var l;
    if (!bt || !oe(n)) return;
    const i = ((l = t == null ? void 0 : t.value) == null ? void 0 : l.ownerDocument) ?? globalThis.document, s = async (a) => {
      if (!(t != null && t.value)) return;
      await Ze(), await Ze();
      const c = a.target;
      !t.value || !c || ed(t.value, c) || a.target && !r.value && Rf(Xg, e, { originalEvent: a });
    };
    i.addEventListener("focusin", s), o(() => i.removeEventListener("focusin", s));
  }), {
    onFocusCapture: () => {
      oe(n) && (r.value = !0);
    },
    onBlurCapture: () => {
      oe(n) && (r.value = !1);
    }
  };
}
let mi, Ys = () => {
};
function Zg(e) {
  Ys();
  const t = e.currentTarget;
  if (!bt || !t || e.button !== 0) return;
  const n = t.ownerDocument;
  let r;
  function o() {
    i(), r = window.setTimeout(s);
  }
  function i() {
    n.removeEventListener("click", o, !0), n.removeEventListener("pointercancel", o, !0), n.removeEventListener("pointerdown", s, !0);
  }
  function s() {
    window.clearTimeout(r), i(), mi === t && (mi = void 0), Ys = () => {
    };
  }
  n.addEventListener("click", o, !0), n.addEventListener("pointercancel", o, !0), n.addEventListener("pointerdown", s, !0), mi = t, Ys = s;
}
function em(e) {
  return !!e && mi === e;
}
var tm = /* @__PURE__ */ pe({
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
    const n = e, r = t, o = N(() => n.present && !n.exiting), { forwardRef: i, currentElement: s } = He(), l = N(() => {
      var h;
      return ((h = s.value) == null ? void 0 : h.ownerDocument) ?? globalThis.document;
    }), a = N(() => cn.layersRoot), c = N(() => s.value ? Array.from(a.value).indexOf(s.value) : -1), u = N(() => cn.layersWithOutsidePointerEventsDisabled.size > 0), f = N(() => {
      const h = Array.from(a.value), [g] = h.filter((y) => cn.layersWithOutsidePointerEventsDisabled.has(y)).slice(-1), v = h.indexOf(g);
      return c.value >= v;
    }), d = Jg(async (h) => {
      const g = [...cn.branches].some((v) => v == null ? void 0 : v.contains(h.target));
      !o.value || g || (r("pointerDownOutside", h), r("interactOutside", h), await Ze(), h.defaultPrevented || r("dismiss"));
    }, s, () => o.value, () => f.value), p = Qg((h) => d.runAfterTouchPress(() => {
      const g = [...cn.branches].some((v) => v == null ? void 0 : v.contains(h.target));
      !o.value || g || (r("focusOutside", h), r("interactOutside", h), h.defaultPrevented || r("dismiss"));
    }), s);
    return rg("Escape", (h) => {
      !o.value || !(c.value === a.value.size - 1) || (r("escapeKeyDown", h), h.defaultPrevented || r("dismiss"));
    }, { target: () => {
      var h;
      return ((h = l.value) == null ? void 0 : h.defaultView) ?? globalThis.window;
    } }), ce([
      s,
      () => n.disableOutsidePointerEvents,
      () => n.present
    ], ([h, g, v], y, w) => {
      if (!(!h || !v) && g) {
        const x = h.ownerDocument;
        Nf(x, h), cn.layersWithOutsidePointerEventsDisabled.add(h), w(() => {
          cn.layersWithOutsidePointerEventsDisabled.delete(h), $f(x, h);
        });
      }
    }, { immediate: !0 }), ce([s, o], ([h, g], v, y) => {
      !h || !g || (a.value.add(h), y(() => {
        a.value.delete(h);
      }));
    }, { immediate: !0 }), _n((h) => {
      h(() => {
        s.value && (a.value.delete(s.value), cn.layersWithOutsidePointerEventsDisabled.delete(s.value));
      });
    }), (h, g) => (Z(), se(C(pt), {
      ref: C(i),
      "as-child": e.asChild,
      as: e.as,
      "data-dismissable-layer": "",
      style: jr({ pointerEvents: u.value ? f.value ? "auto" : "none" : void 0 }),
      onFocusCapture: C(p).onFocusCapture,
      onBlurCapture: C(p).onBlurCapture,
      onPointerdownCapture: C(d).onPointerDownCapture
    }, {
      default: ie(() => [ge(h.$slots, "default")]),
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
}), td = tm;
const nm = /* @__PURE__ */ U0(() => /* @__PURE__ */ K([]));
function rm() {
  const e = nm();
  return {
    add(t) {
      const n = e.value[0];
      t !== n && (n == null || n.pause()), e.value = Pu(e.value, t), e.value.unshift(t), t.resume();
    },
    remove(t) {
      var n;
      e.value = Pu(e.value, t), (n = e.value[0]) == null || n.resume();
    }
  };
}
function Pu(e, t) {
  const n = [...e], r = n.indexOf(t);
  return r !== -1 && n.splice(r, 1), n;
}
const Iu = Symbol("FocusScopeNode");
var om = /* @__PURE__ */ pe({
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
    const n = e, r = t, { currentRef: o, currentElement: i } = He(), s = /* @__PURE__ */ K(null), l = rm(), a = { parent: gn(Iu, void 0) };
    Vr(Iu, a), ce(i, (p) => {
      p && _l.set(p, a);
    }, { immediate: !0 });
    const c = /* @__PURE__ */ Xt({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1, u();
      }
    });
    function u() {
      const p = i.value, h = s.value;
      if (!n.trapped || c.paused || !p || h === null) return;
      const g = Ue();
      if (g && xl(p, g)) {
        s.value = g;
        return;
      }
      p.contains(h) || qn(p);
    }
    _n((p) => {
      if (!bt) return;
      const h = i.value;
      if (!n.trapped) return;
      const g = (h == null ? void 0 : h.ownerDocument) ?? document, v = h ? h.getRootNode() : g;
      function y(F) {
        if (c.paused || !h) return;
        const S = F.target;
        h.contains(S) ? s.value = S : qn(s.value, { select: !0 });
      }
      function w(F) {
        if (c.paused || !h) return;
        const S = F.relatedTarget;
        S !== null && (h.contains(S) || qn(s.value, { select: !0 }));
      }
      function x(F) {
        F.some((S) => S.removedNodes.length > 0) && u();
      }
      function b(F) {
        if (c.paused || !h) return;
        const S = F.composedPath()[0];
        xl(h, S) || qn(s.value, { select: !0 });
      }
      v.addEventListener("focusin", y), v.addEventListener("focusout", w), v !== g && g.addEventListener("focusin", b);
      const E = new MutationObserver(x);
      h && E.observe(h, {
        childList: !0,
        subtree: !0
      }), p(() => {
        v.removeEventListener("focusin", y), v.removeEventListener("focusout", w), v !== g && g.removeEventListener("focusin", b), E.disconnect();
      });
    });
    function f(p, h) {
      const g = new CustomEvent(Gs, Tu), v = (y) => r("mountAutoFocus", y);
      p.addEventListener(Gs, v), p.dispatchEvent(g), p.removeEventListener(Gs, v), g.defaultPrevented || (Hg(Cl(p), { select: !0 }), Ue() === h && qn(p));
    }
    _n(async (p) => {
      const h = i.value;
      let g = !1;
      if (p(() => {
        g = !0;
      }), await Ze(), !h || g) return;
      n.present !== !1 && l.add(c);
      const v = Ue();
      !h.contains(v) && n.present !== !1 && f(h, v), p(() => {
        const w = new CustomEvent(Xs, Tu), x = (b) => {
          r("unmountAutoFocus", b);
        };
        h.addEventListener(Xs, x), a.focusLeftAtUnmount = Hn(h), h.dispatchEvent(w), h.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
          !w.defaultPrevented && !Hn(h) && qn(v ?? document.body, { select: !0 }), h.removeEventListener(Xs, x), l.remove(c), h.removeAttribute("data-focus-scope-unmounting"), a.focusLeftAtUnmount = void 0;
        }, 0);
      });
    }), ce(() => n.present, async (p, h) => {
      if (!bt) return;
      if (p === !1 && h === !0) {
        l.remove(c);
        return;
      }
      if (p !== !0 || h !== !1) return;
      l.add(c), await Ze();
      const g = i.value;
      if (!g) return;
      const v = Ue();
      g.contains(v) || f(g, v);
    });
    function d(p) {
      if (!n.loop && !n.trapped || c.paused) return;
      const h = p.key === "Tab" && !p.altKey && !p.ctrlKey && !p.metaKey, g = Ue();
      if (h && g) {
        const v = p.currentTarget, y = Cl(v), [w, x] = Vg(v, y);
        if (!(w && x))
          g === v && p.preventDefault();
        else {
          const E = p.shiftKey ? [...y].reverse() : y;
          Sl(Wg(E, g), v) || (p.preventDefault(), n.loop && qn(p.shiftKey ? x : w, { select: !0 }));
        }
      }
    }
    return (p, h) => (Z(), se(C(pt), {
      ref_key: "currentRef",
      ref: o,
      tabindex: "-1",
      "as-child": e.asChild,
      as: e.as,
      onKeydown: d
    }, {
      default: ie(() => [ge(p.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"]));
  }
}), nd = om;
const im = "menu.itemSelect", El = ["Enter", " "], sm = [
  "ArrowDown",
  "PageUp",
  "Home"
], rd = [
  "ArrowUp",
  "PageDown",
  "End"
], lm = [...sm, ...rd], am = [
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End"
];
[...El], [...El];
function od(e) {
  return e ? "open" : "closed";
}
function um(e) {
  const { onEntryFocus: t, onEntryFocusOnce: n, ...r } = e;
  return r;
}
function cm(e) {
  const t = Ue();
  for (const n of e)
    if (n === t || (n.focus(), Ue() !== t)) return;
}
function fm(e, t) {
  const { x: n, y: r } = e;
  let o = !1;
  for (let i = 0, s = t.length - 1; i < t.length; s = i++) {
    const l = t[i].x, a = t[i].y, c = t[s].x, u = t[s].y;
    a > r != u > r && n < (c - l) * (r - a) / (u - a) + l && (o = !o);
  }
  return o;
}
function dm(e, t) {
  if (!t) return !1;
  const n = {
    x: e.clientX,
    y: e.clientY
  };
  return fm(n, t);
}
function Fi(e) {
  return e.pointerType === "mouse";
}
const id = /* @__PURE__ */ new WeakMap(), pm = /* @__PURE__ */ new WeakSet();
function hm(e, t) {
  if (pm.delete(e)) return;
  const n = Ue();
  n && t && xl(t, n) || id.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function sd(e) {
  return id.get(e) ?? void 0;
}
function qi(e) {
  return [sd(e), e.triggerElement.value].find((t) => t == null ? void 0 : t.isConnected);
}
var gm = /* @__PURE__ */ pe({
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
    const n = e, r = t, o = tn(), { forwardRef: i, currentElement: s } = He();
    return Yf(o, s), Jf(o, s), o.titleId || (o.titleId = ki(void 0, "reka-dialog-title")), o.descriptionId || (o.descriptionId = ki(void 0, "reka-dialog-description")), ht(() => {
      o.contentElement = s;
    }), ce(o.open, (l) => {
      l && bt && hm(o, s.value);
    }, {
      immediate: !0,
      flush: "sync"
    }), es(() => {
      o.contentElement === s && (o.contentElement = /* @__PURE__ */ nt());
    }), (l, a) => (Z(), se(C(nd), {
      "as-child": "",
      loop: "",
      trapped: n.trapFocus,
      present: n.present,
      onMountAutoFocus: a[5] || (a[5] = (c) => r("openAutoFocus", c)),
      onUnmountAutoFocus: a[6] || (a[6] = (c) => r("closeAutoFocus", c))
    }, {
      default: ie(() => [Re(C(td), Ie({
        id: C(o).contentId,
        ref: C(i),
        as: e.as,
        "as-child": e.asChild,
        present: C(o).open.value && n.present,
        "disable-outside-pointer-events": e.disableOutsidePointerEvents,
        role: "dialog",
        "aria-describedby": C(o).descriptionId,
        "aria-labelledby": C(o).titleId,
        "data-state": C(od)(C(o).open.value),
        "data-nested-dialog-open": C(o).nestedOpenDialogCount.value > 0 ? "" : void 0,
        style: { "--nested-dialogs": C(o).nestedOpenDialogCount.value }
      }, l.$attrs, {
        onDismiss: a[0] || (a[0] = (c) => C(o).onOpenChange(!1)),
        onEscapeKeyDown: a[1] || (a[1] = (c) => r("escapeKeyDown", c)),
        onFocusOutside: a[2] || (a[2] = (c) => r("focusOutside", c)),
        onInteractOutside: a[3] || (a[3] = (c) => r("interactOutside", c)),
        onPointerDownOutside: a[4] || (a[4] = (c) => r("pointerDownOutside", c))
      }), {
        default: ie(() => [ge(l.$slots, "default")]),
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
}), ld = gm, mm = /* @__PURE__ */ pe({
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
    const n = e, r = t, o = tn(), i = na(!1);
    ce([
      () => n.present,
      o.overlayPresent,
      o.open
    ], ([f, d, p]) => {
      f ? d ? i.value = !0 : p && (i.value = !1) : i.value = !1;
    }, {
      immediate: !0,
      flush: "post"
    });
    const s = Ho(r), { forwardRef: l, currentElement: a } = He(), c = N(() => o.open.value && n.present ? a.value : void 0);
    Vf(c);
    const u = N(() => {
      const { present: f, ...d } = n;
      return d;
    });
    return ce(() => n.present, (f, d) => {
      var p;
      !f && d && !Hn(o.contentElement.value ?? null) && ((p = qi(o)) == null || p.focus());
    }), (f, d) => (Z(), se(ld, Ie({
      ...u.value,
      ...C(s)
    }, {
      ref: C(l),
      present: e.present,
      "trap-focus": C(o).open.value,
      "disable-outside-pointer-events": n.disableOutsidePointerEvents,
      onCloseAutoFocus: d[0] || (d[0] = (p) => {
        var h;
        p.defaultPrevented || (p.preventDefault(), C(Hn)(p.target) || (h = C(qi)(C(o))) == null || h.focus());
      }),
      onPointerDownOutside: d[1] || (d[1] = (p) => {
        const h = p.detail.originalEvent, g = h.button === 0 && h.ctrlKey === !0;
        (h.button === 2 || g) && p.preventDefault();
      }),
      onFocusOutside: d[2] || (d[2] = (p) => {
        p.preventDefault();
      })
    }), {
      default: ie(() => [ge(f.$slots, "default")]),
      _: 3
    }, 16, [
      "present",
      "trap-focus",
      "disable-outside-pointer-events"
    ]));
  }
}), vm = mm, ym = /* @__PURE__ */ pe({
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
    const n = e, o = Ho(t);
    He();
    const i = tn(), s = /* @__PURE__ */ K(!1), l = /* @__PURE__ */ K(!1), a = N(() => {
      const { present: c, ...u } = n;
      return u;
    });
    return ce(() => n.present, (c, u) => {
      var f;
      !c && u && (!s.value && !Hn(i.contentElement.value ?? null) && ((f = qi(i)) == null || f.focus()), s.value = !1, l.value = !1);
    }), (c, u) => (Z(), se(ld, Ie({
      ...a.value,
      ...C(o)
    }, {
      present: e.present,
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      onCloseAutoFocus: u[0] || (u[0] = (f) => {
        var d;
        f.defaultPrevented || (!s.value && !C(Hn)(f.target) && ((d = C(qi)(C(i))) == null || d.focus()), f.preventDefault()), s.value = !1, l.value = !1;
      }),
      onInteractOutside: u[1] || (u[1] = (f) => {
        f.defaultPrevented || (s.value = !0, f.detail.originalEvent.type === "pointerdown" && (l.value = !0));
        const d = f.target;
        [C(i).triggerElement.value, C(sd)(C(i))].some((h) => h == null ? void 0 : h.contains(d)) && f.preventDefault(), f.detail.originalEvent.type === "focusin" && l.value && f.preventDefault();
      })
    }), {
      default: ie(() => [ge(c.$slots, "default")]),
      _: 3
    }, 16, ["present"]));
  }
}), bm = ym, wm = /* @__PURE__ */ pe({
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
    const n = e, r = t, o = tn(), i = Ho(r), { forwardRef: s } = He(), l = N(() => n.forceMount || !o.unmountOnHide.value), a = N(() => !n.forceMount && !o.unmountOnHide.value), c = N(() => a.value ? "kept" : null), u = N(() => o.modal.value ? vm : bm);
    return (f, d) => (Z(), se(C(ia), {
      present: C(o).open.value,
      "force-mount": l.value
    }, {
      default: ie(({ present: p }) => [Hl((Z(), se(Gl(u.value), Ie({
        ref: C(s),
        present: l.value ? p : !0
      }, {
        ...n,
        ...C(i),
        ...f.$attrs
      }), {
        default: ie(() => [ge(f.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[
        C(sa),
        a.value ? p : !0,
        c.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), db = wm, _m = /* @__PURE__ */ pe({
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
    He();
    const n = tn();
    return Wf(n, "descriptionId"), (r, o) => (Z(), se(C(pt), Ie(t, { id: C(n).descriptionId }), {
      default: ie(() => [ge(r.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), pb = _m, xm = /* @__PURE__ */ pe({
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
    const t = e, n = tn(), r = na(t.present);
    return ce(() => t.present, (o) => r.value = o), ce(() => t.present || n.open.value, (o) => n.overlayPresent.value = o, { immediate: !0 }), Ot(() => n.overlayPresent.value = !1), He(), (o, i) => (Z(), se(C(pt), {
      as: e.as,
      "as-child": e.asChild,
      "data-state": C(n).open.value ? "open" : "closed",
      style: { "pointer-events": "auto" },
      onPointerdown: i[0] || (i[0] = Pf(() => {
      }, [
        "left",
        "self",
        "prevent"
      ]))
    }, {
      default: ie(() => [ge(o.$slots, "default")]),
      _: 3
    }, 8, [
      "as",
      "as-child",
      "data-state"
    ]));
  }
}), Cm = xm, Am = /* @__PURE__ */ pe({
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
    const t = e, n = tn(), { forwardRef: r } = He(), o = N(() => t.forceMount || !n.unmountOnHide.value);
    return (i, s) => {
      var l;
      return (l = C(n)) != null && l.modal.value ? (Z(), se(C(ia), {
        key: 0,
        present: C(n).open.value,
        "force-mount": o.value
      }, {
        default: ie(({ present: a }) => [Hl(Re(Cm, Ie(i.$attrs, {
          ref: C(r),
          as: e.as,
          "as-child": e.asChild,
          present: o.value ? a : !0
        }), {
          default: ie(() => [ge(i.$slots, "default")]),
          _: 3
        }, 16, [
          "as",
          "as-child",
          "present"
        ]), [[ir, e.forceMount || C(n).unmountOnHide.value || a]])]),
        _: 3
      }, 8, ["present", "force-mount"])) : rs("v-if", !0);
    };
  }
}), hb = Am, Sm = /* @__PURE__ */ pe({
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
    const t = e, n = jo({}), r = N(() => {
      var i;
      return t.to ?? ((i = n.teleportTo) == null ? void 0 : i.value) ?? "body";
    }), o = /* @__PURE__ */ Ff();
    return oa("portal", t, t), (i, s) => C(o) || e.forceMount ? (Z(), se(Yp, {
      key: 0,
      to: r.value,
      disabled: e.disabled,
      defer: e.defer
    }, [ge(i.$slots, "default")], 8, [
      "to",
      "disabled",
      "defer"
    ])) : rs("v-if", !0);
  }
}), ad = Sm, Em = /* @__PURE__ */ pe({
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
    return (n, r) => (Z(), se(C(ad), ko(zr(t)), {
      default: ie(() => [ge(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), gb = Em, Om = /* @__PURE__ */ pe({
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
    const t = e, n = tn();
    return Wf(n, "titleId"), He(), (r, o) => (Z(), se(C(pt), Ie(t, { id: C(n).titleId }), {
      default: ie(() => [ge(r.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), mb = Om;
const as = "data-reka-collection-item", ud = `[${as}]`, Ol = "data-disabled";
function Tm(e) {
  return e.getAttribute(Ol) !== "";
}
function Pm(e) {
  for (let t = 0; t < e.length; t++) {
    const n = e[t];
    if (n.nodeType === 1 && (n.hasAttribute(as) || n.querySelector(ud))) return !0;
  }
  return !1;
}
function Im(e) {
  for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
  return !1;
}
let Mu, fi = !1;
function Mm(e) {
  const t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
  if (t !== Mu && (Mu = t, fi = !1, t))
    try {
      const n = e.ownerDocument, r = n.createElement("div"), o = new t(() => {
      });
      o.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
      const i = o.takeRecords();
      o.disconnect(), fi = i.length === 1 && i[0].addedNodes.length === 1;
    } catch {
      fi = !1;
    }
  return fi ? t : void 0;
}
function Dm(e, t) {
  let n = null, r = [], o = null, i = !1, s = null, l, a = null;
  function c() {
    n = null, o = null, r = [];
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
  function f(g) {
    for (let v = 0; v < g.length; v++) {
      const y = g[v];
      if (y.type === "attributes") {
        if (y.attributeName === Ol) {
          o = null;
          continue;
        }
      } else if (!Pm(y.addedNodes) && !Im(y.removedNodes)) continue;
      c();
      return;
    }
  }
  function d(g) {
    const v = /* @__PURE__ */ be(e.value), y = g.querySelectorAll(ud), w = [];
    for (let x = 0; x < y.length; x++) v.has(y[x]) && w.push(y[x]);
    if (i = w.length === v.size, i) r = w;
    else {
      const x = new Set(w);
      r = [];
      for (const b of v.keys()) x.has(b) || r.push(b);
      for (let b = 0; b < w.length; b++) r.push(w[b]);
    }
    n = r.map((x) => /* @__PURE__ */ Xt(v.get(x))), o = null;
  }
  function p() {
    const g = [];
    for (let v = 0; v < r.length; v++) Tm(r[v]) && g.push(n[v]);
    return g;
  }
  function h(g = !1) {
    const v = t.value;
    if (!v)
      return a && u(), [];
    const y = e.value.size, w = Mm(v);
    if (!w) {
      a && u(), d(v);
      const x = g ? n : p();
      return c(), x;
    }
    if (a !== v || l !== w)
      u(), l !== w && (s = new w(f), l = w), s.observe(v, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [as, Ol]
      }), a = v;
    else {
      const x = s.takeRecords();
      x.length && f(x);
    }
    return (!n || n.length !== y) && d(v), g ? n.slice() : i ? (o ?? (o = p())).slice() : p();
  }
  return {
    getItems: h,
    invalidate: c,
    reset: u
  };
}
function cd() {
  const e = /* @__PURE__ */ K(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ K(), n = Dm(e, t), r = (c, u = !1) => {
    if (!t.value) return;
    const f = e.value.get(c);
    return f && (u || f.ref.dataset.disabled !== "") ? f : void 0;
  }, o = /* @__PURE__ */ pe({
    name: "CollectionSlot",
    inheritAttrs: !1,
    setup(c, { slots: u, attrs: f }) {
      const { primitiveElement: d, currentElement: p } = wl();
      return ce(p, () => {
        t.value = p.value, n.reset();
      }), Ot(() => {
        t.value === p.value && (t.value = void 0, n.reset());
      }), () => jn(Eu, {
        ref: d,
        ...f
      }, u);
    }
  });
  function i(c, u) {
    let f;
    function d() {
      f && (e.value.delete(f), n.invalidate(), f = void 0);
    }
    function p() {
      const h = c.value ?? void 0;
      h !== f && (d(), h && (f = ll(h), e.value.set(f, {
        ref: h,
        get value() {
          return u();
        }
      }), n.invalidate()));
    }
    ht(p), Wn(p), Ot(d);
  }
  const s = /* @__PURE__ */ pe({
    name: "CollectionItem",
    inheritAttrs: !1,
    props: { value: { validator: () => !0 } },
    setup(c, { slots: u, attrs: f }) {
      const { primitiveElement: d, currentElement: p } = wl();
      return _n((h) => {
        if (p.value) {
          const g = ll(p.value);
          e.value.set(g, {
            ref: p.value,
            value: c.value
          }), n.invalidate(), h(() => {
            e.value.delete(g), n.invalidate();
          });
        }
      }), () => jn(Eu, {
        ...f,
        [as]: "",
        ref: d
      }, u);
    }
  }), l = N(() => Array.from(e.value.values())), a = N(() => e.value.size);
  return {
    collectionRef: t,
    itemMap: e,
    order: n,
    registerItem: i,
    api: {
      getItems: n.getItems,
      getItem: r,
      reactiveItems: l,
      itemMapSize: a,
      CollectionSlot: o,
      CollectionItem: s
    }
  };
}
function fd(e) {
  return gn(`${e}CollectionProvider`) ?? cd();
}
function Rm(e, t = () => {
}, n = {}) {
  fd(n.key ?? "").registerItem(e, t);
}
function km(e = {}) {
  const { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`;
  let o;
  if (n) {
    o = cd(), Vr(r, o);
    const { order: f } = o;
    Hr(f.reset);
  } else o = fd(t);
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
const Du = /* @__PURE__ */ new Set();
var Fm = class {
  constructor(e, t) {
    Lt(this, "strong");
    Lt(this, "weak");
    /** The raw current key (single) or key set (multiple). */
    Lt(this, "current");
    /** Tracked by readers that hold no cell. */
    Lt(this, "currentRef");
    Lt(this, "activeRef");
    /** Watches the source on first use (see `createKeyedSelector`). */
    Lt(this, "pending");
    /** `true` while `update` runs, and the source a call made meanwhile asked for. */
    Lt(this, "updating", !1);
    Lt(this, "queued");
    this.multiple = e, arguments.length > 1 && this.start(t);
  }
  start(e) {
    this.current = e, this.currentRef = /* @__PURE__ */ nt(e), this.activeRef = /* @__PURE__ */ nt(this.isActive(e));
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
      ref: /* @__PURE__ */ nt(this.matches(this.current, e)),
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
      const n = t ?? Du, r = e ?? Du;
      for (const o of n) r.has(o) || this.flip(o, !1);
      for (const o of r) n.has(o) || this.flip(o, !0);
    } else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
    this.currentRef.value = e, this.activeRef.value = this.isActive(e);
  }
};
function qm(e) {
  return Bm(new Fm(!1), e);
}
function Bm(e, t, n) {
  const r = yr();
  return e.pending = () => {
    let o = !1;
    const i = () => ce(t, (s) => {
      if (!o) {
        o = !0, e.start(s);
        return;
      }
      e.update(s), n == null || n(e.current);
    }, {
      flush: "sync",
      immediate: !0
    });
    r ? r.run(i) : i();
  }, e;
}
var Lm = class {
  constructor(e) {
    Lt(this, "key");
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
function vb(e, t) {
  const n = new Lm(e);
  return yr() && Hr(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
var Nm = /* @__PURE__ */ pe({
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
    return (r, o) => (Z(), se(C(pt), {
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
      default: ie(() => [ge(r.$slots, "default")]),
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
}), $m = Nm, jm = /* @__PURE__ */ pe({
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
    const t = e, { primitiveElement: n, currentElement: r } = wl(), o = N(() => t.checked ?? t.value);
    return ce(o, (i, s) => {
      if (!r.value) return;
      const l = r.value, a = window.HTMLInputElement.prototype, c = t.checked === void 0 ? "value" : "checked", f = Object.getOwnPropertyDescriptor(a, c).set;
      if (f && i !== s) {
        const d = new Event("input", { bubbles: !0 }), p = new Event("change", { bubbles: !0 });
        f.call(l, i ?? ""), l.dispatchEvent(d), l.dispatchEvent(p);
      }
    }, { flush: "post" }), (i, s) => (Z(), se($m, Ie({
      ref_key: "primitiveElement",
      ref: n
    }, {
      ...t,
      ...i.$attrs
    }, { as: "input" }), null, 16));
  }
}), Ru = jm, Hm = /* @__PURE__ */ pe({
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
    const t = e, n = N(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = N(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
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
    return (o, i) => (Z(), hr(ze, null, [rs(" We render single input if it's required "), n.value ? (Z(), se(Ru, Ie({ key: e.name }, {
      ...t,
      ...o.$attrs
    }, {
      name: e.name,
      value: e.value
    }), null, 16, ["name", "value"])) : (Z(!0), hr(ze, { key: 1 }, Kc(r.value, (s) => (Z(), se(Ru, Ie({ key: s.name }, { ref_for: !0 }, {
      ...t,
      ...o.$attrs
    }, {
      name: s.name,
      value: s.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
}), yb = Hm;
const Vm = "rovingFocusGroup.onEntryFocus", zm = {
  bubbles: !1,
  cancelable: !0
}, Um = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function Wm(e, t) {
  return t !== "rtl" ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
function bb(e, t, n) {
  const r = Wm(e.key, n);
  if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r)))
    return Um[r];
}
function Km(e, t = !1) {
  const n = Ue();
  for (const r of e)
    if (r === n || (r.focus({ preventScroll: t }), Ue() !== n)) return;
}
function wb(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
const dd = /* @__PURE__ */ en("PopperRoot"), ku = /* @__PURE__ */ new Map();
function pd(e) {
  let t = ku.get(e);
  return t || (t = /* @__PURE__ */ en(`PopperRoot (${e})`), ku.set(e, t)), t;
}
function hd(e) {
  return (e ? pd(e) : dd)[0]();
}
function Gm(e, t) {
  dd[1](e), t && pd(t)[1](e);
}
var Xm = /* @__PURE__ */ pe({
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
    const t = e, { forwardRef: n, currentElement: r } = He(), o = hd(t.scope);
    return Bc(() => {
      o.onAnchorChange(t.reference ?? r.value);
    }), (i, s) => (Z(), se(C(pt), {
      ref: C(n),
      as: e.as,
      "as-child": e.asChild
    }, {
      default: ie(() => [ge(i.$slots, "default")]),
      _: 3
    }, 8, ["as", "as-child"]));
  }
}), Ym = Xm;
const [_b, Jm] = /* @__PURE__ */ en("PopperContent");
function Qm(e) {
  return e !== null;
}
function Zm(e) {
  return {
    name: "transformOrigin",
    options: e,
    fn(t) {
      var y, w, x;
      const { placement: n, rects: r, middlewareData: o } = t, s = ((y = o.arrow) == null ? void 0 : y.centerOffset) !== 0, l = s ? 0 : e.arrowWidth, a = s ? 0 : e.arrowHeight, [c, u] = Tl(n), f = {
        start: e.dir === "rtl" ? "100%" : "0%",
        center: "50%",
        end: e.dir === "rtl" ? "0%" : "100%"
      }[u], d = {
        start: "0%",
        center: "50%",
        end: "100%"
      }[u], p = (((w = o.arrow) == null ? void 0 : w.x) ?? 0) + l / 2, h = (((x = o.arrow) == null ? void 0 : x.y) ?? 0) + a / 2;
      let g = "", v = "";
      return c === "bottom" ? (g = s ? f : `${p}px`, v = `${-a}px`) : c === "top" ? (g = s ? f : `${p}px`, v = `${r.floating.height + a}px`) : c === "right" ? (g = `${-a}px`, v = s ? d : `${h}px`) : c === "left" && (g = `${r.floating.width + a}px`, v = s ? d : `${h}px`), { data: {
        x: g,
        y: v
      } };
    }
  };
}
function Tl(e) {
  const [t, n = "center"] = e.split("-");
  return [t, n];
}
const ev = ["top", "right", "bottom", "left"], Vn = Math.min, bn = Math.max, Bi = Math.round, di = Math.floor, wn = (e) => ({
  x: e,
  y: e
}), tv = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function gd(e, t, n) {
  return bn(e, Vn(t, n));
}
function Cn(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function zn(e) {
  return e.split("-")[0];
}
function Kr(e) {
  return e.split("-")[1];
}
function aa(e) {
  return e === "x" ? "y" : "x";
}
function ua(e) {
  return e === "y" ? "height" : "width";
}
function Ut(e) {
  const t = e[0];
  return t === "t" || t === "b" ? "y" : "x";
}
function ca(e) {
  return aa(Ut(e));
}
function nv(e, t, n) {
  n === void 0 && (n = !1);
  const r = Kr(e), o = ca(e), i = ua(o);
  let s = o === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
  return t.reference[i] > t.floating[i] && (s = Li(s)), [s, Li(s)];
}
function rv(e) {
  const t = Li(e);
  return [Pl(e), t, Pl(t)];
}
function Pl(e) {
  return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
const Fu = ["left", "right"], qu = ["right", "left"], ov = ["top", "bottom"], iv = ["bottom", "top"];
function sv(e, t, n) {
  switch (e) {
    case "top":
    case "bottom":
      return n ? t ? qu : Fu : t ? Fu : qu;
    case "left":
    case "right":
      return t ? ov : iv;
    default:
      return [];
  }
}
function lv(e, t, n, r) {
  const o = Kr(e);
  let i = sv(zn(e), n === "start", r);
  return o && (i = i.map((s) => s + "-" + o), t && (i = i.concat(i.map(Pl)))), i;
}
function Li(e) {
  const t = zn(e);
  return tv[t] + e.slice(t.length);
}
function av(e) {
  var t, n, r, o;
  return {
    top: (t = e.top) != null ? t : 0,
    right: (n = e.right) != null ? n : 0,
    bottom: (r = e.bottom) != null ? r : 0,
    left: (o = e.left) != null ? o : 0
  };
}
function md(e) {
  return typeof e != "number" ? av(e) : {
    top: e,
    right: e,
    bottom: e,
    left: e
  };
}
function Ni(e) {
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
function Bu(e, t, n) {
  let {
    reference: r,
    floating: o
  } = e;
  const i = Ut(t), s = ca(t), l = ua(s), a = zn(t), c = i === "y", u = r.x + r.width / 2 - o.width / 2, f = r.y + r.height / 2 - o.height / 2, d = r[l] / 2 - o[l] / 2;
  let p;
  switch (a) {
    case "top":
      p = {
        x: u,
        y: r.y - o.height
      };
      break;
    case "bottom":
      p = {
        x: u,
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
  const h = Kr(t);
  return h && (p[s] += d * (h === "end" ? 1 : -1) * (n && c ? -1 : 1)), p;
}
async function uv(e, t) {
  var n;
  t === void 0 && (t = {});
  const {
    x: r,
    y: o,
    platform: i,
    rects: s,
    elements: l,
    strategy: a
  } = e, {
    boundary: c = "clippingAncestors",
    rootBoundary: u = "viewport",
    elementContext: f = "floating",
    altBoundary: d = !1,
    padding: p = 0
  } = Cn(t, e), h = md(p), v = l[d ? f === "floating" ? "reference" : "floating" : f], y = Ni(await i.getClippingRect({
    element: (n = await (i.isElement == null ? void 0 : i.isElement(v))) == null || n ? v : v.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(l.floating)),
    boundary: c,
    rootBoundary: u,
    strategy: a
  })), w = f === "floating" ? {
    x: r,
    y: o,
    width: s.floating.width,
    height: s.floating.height
  } : s.reference, x = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(l.floating)), b = await (i.isElement == null ? void 0 : i.isElement(x)) && await (i.getScale == null ? void 0 : i.getScale(x)) || {
    x: 1,
    y: 1
  }, E = Ni(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: l,
    rect: w,
    offsetParent: x,
    strategy: a
  }) : w);
  return {
    top: (y.top - E.top + h.top) / b.y,
    bottom: (E.bottom - y.bottom + h.bottom) / b.y,
    left: (y.left - E.left + h.left) / b.x,
    right: (E.right - y.right + h.right) / b.x
  };
}
const cv = 50, fv = async (e, t, n) => {
  const {
    placement: r = "bottom",
    strategy: o = "absolute",
    middleware: i = [],
    platform: s
  } = n, l = s.detectOverflow ? s : {
    ...s,
    detectOverflow: uv
  }, a = await (s.isRTL == null ? void 0 : s.isRTL(t));
  let c = await s.getElementRects({
    reference: e,
    floating: t,
    strategy: o
  }), {
    x: u,
    y: f
  } = Bu(c, r, a), d = r, p = 0;
  const h = {};
  for (let g = 0; g < i.length; g++) {
    const v = i[g];
    if (!v)
      continue;
    const {
      name: y,
      fn: w
    } = v, {
      x,
      y: b,
      data: E,
      reset: F
    } = await w({
      x: u,
      y: f,
      initialPlacement: r,
      placement: d,
      strategy: o,
      middlewareData: h,
      rects: c,
      platform: l,
      elements: {
        reference: e,
        floating: t
      }
    });
    u = x ?? u, f = b ?? f, h[y] = {
      ...h[y],
      ...E
    }, F && p < cv && (p++, typeof F == "object" && (F.placement && (d = F.placement), F.rects && (c = F.rects === !0 ? await s.getElementRects({
      reference: e,
      floating: t,
      strategy: o
    }) : F.rects), {
      x: u,
      y: f
    } = Bu(c, d, a)), g = -1);
  }
  return {
    x: u,
    y: f,
    placement: d,
    strategy: o,
    middlewareData: h
  };
}, dv = (e) => ({
  name: "arrow",
  options: e,
  async fn(t) {
    const {
      x: n,
      y: r,
      placement: o,
      rects: i,
      platform: s,
      elements: l,
      middlewareData: a
    } = t, {
      element: c,
      padding: u = 0
    } = Cn(e, t) || {};
    if (c == null)
      return {};
    const f = md(u), d = {
      x: n,
      y: r
    }, p = ca(o), h = ua(p), g = await s.getDimensions(c), v = p === "y", y = v ? "top" : "left", w = v ? "bottom" : "right", x = v ? "clientHeight" : "clientWidth", b = i.reference[h] + i.reference[p] - d[p] - i.floating[h], E = d[p] - i.reference[p], F = await (s.getOffsetParent == null ? void 0 : s.getOffsetParent(c));
    let S = F ? F[x] : 0;
    (!S || !await (s.isElement == null ? void 0 : s.isElement(F))) && (S = l.floating[x] || i.floating[h]);
    const T = b / 2 - E / 2, R = S / 2 - g[h] / 2 - 1, V = Vn(f[y], R), U = Vn(f[w], R), I = S - g[h] - U, G = S / 2 - g[h] / 2 + T, ee = gd(V, G, I), we = !a.arrow && Kr(o) != null && G !== ee && i.reference[h] / 2 - (G < V ? V : U) - g[h] / 2 < 0, fe = we ? G < V ? G - V : G - I : 0;
    return {
      [p]: d[p] + fe,
      data: {
        [p]: ee,
        centerOffset: G - ee - fe,
        ...we && {
          alignmentOffset: fe
        }
      },
      reset: we
    };
  }
}), pv = function(e) {
  return e === void 0 && (e = {}), {
    name: "flip",
    options: e,
    async fn(t) {
      var n, r;
      const {
        placement: o,
        middlewareData: i,
        rects: s,
        initialPlacement: l,
        platform: a,
        elements: c
      } = t, {
        mainAxis: u = !0,
        crossAxis: f = !0,
        fallbackPlacements: d,
        fallbackStrategy: p = "bestFit",
        fallbackAxisSideDirection: h = "none",
        flipAlignment: g = !0,
        ...v
      } = Cn(e, t);
      if ((n = i.arrow) != null && n.alignmentOffset)
        return {};
      const y = zn(o), w = Ut(l), x = zn(l) === l, b = await (a.isRTL == null ? void 0 : a.isRTL(c.floating)), E = d || (x || !g ? [Li(l)] : rv(l)), F = h !== "none";
      !d && F && E.push(...lv(l, g, h, b));
      const S = [l, ...E], T = await a.detectOverflow(t, v), R = [];
      let V = ((r = i.flip) == null ? void 0 : r.overflows) || [];
      if (u && R.push(T[y]), f) {
        const ee = nv(o, s, b);
        R.push(T[ee[0]], T[ee[1]]);
      }
      if (V = [...V, {
        placement: o,
        overflows: R
      }], !R.every((ee) => ee <= 0)) {
        var U, I;
        const ee = (((U = i.flip) == null ? void 0 : U.index) || 0) + 1, we = S[ee];
        if (we && (!(f === "alignment" ? w !== Ut(we) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        V.every((le) => Ut(le.placement) === w ? le.overflows[0] > 0 : !0)))
          return {
            data: {
              index: ee,
              overflows: V
            },
            reset: {
              placement: we
            }
          };
        let fe = (I = V.filter((de) => de.overflows[0] <= 0).sort((de, le) => de.overflows[1] - le.overflows[1])[0]) == null ? void 0 : I.placement;
        if (!fe)
          switch (p) {
            case "bestFit": {
              var G;
              const de = (G = V.filter((le) => {
                if (F) {
                  const Be = Ut(le.placement);
                  return Be === w || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  Be === "y";
                }
                return !0;
              }).map((le) => [le.placement, le.overflows.filter((Be) => Be > 0).reduce((Be, he) => Be + he, 0)]).sort((le, Be) => le[1] - Be[1])[0]) == null ? void 0 : G[0];
              de && (fe = de);
              break;
            }
            case "initialPlacement":
              fe = l;
              break;
          }
        if (o !== fe)
          return {
            reset: {
              placement: fe
            }
          };
      }
      return {};
    }
  };
};
function Lu(e, t) {
  return {
    top: e.top - t.height,
    right: e.right - t.width,
    bottom: e.bottom - t.height,
    left: e.left - t.width
  };
}
function Nu(e) {
  return ev.some((t) => e[t] >= 0);
}
const hv = function(e) {
  return e === void 0 && (e = {}), {
    name: "hide",
    options: e,
    async fn(t) {
      const {
        rects: n,
        platform: r
      } = t, {
        strategy: o = "referenceHidden",
        ...i
      } = Cn(e, t);
      switch (o) {
        case "referenceHidden": {
          const s = await r.detectOverflow(t, {
            ...i,
            elementContext: "reference"
          }), l = Lu(s, n.reference);
          return {
            data: {
              referenceHiddenOffsets: l,
              referenceHidden: Nu(l)
            }
          };
        }
        case "escaped": {
          const s = await r.detectOverflow(t, {
            ...i,
            altBoundary: !0
          }), l = Lu(s, n.floating);
          return {
            data: {
              escapedOffsets: l,
              escaped: Nu(l)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, vd = /* @__PURE__ */ new Set(["left", "top"]);
async function gv(e, t) {
  const {
    placement: n,
    platform: r,
    elements: o
  } = e, i = await (r.isRTL == null ? void 0 : r.isRTL(o.floating)), s = zn(n), l = Kr(n), a = Ut(n) === "y", c = vd.has(s) ? -1 : 1, u = i && a ? -1 : 1, f = Cn(t, e);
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
    x: p * u,
    y: d * c
  } : {
    x: d * c,
    y: p * u
  };
}
const mv = function(e) {
  return e === void 0 && (e = 0), {
    name: "offset",
    options: e,
    async fn(t) {
      var n, r;
      const {
        x: o,
        y: i,
        placement: s,
        middlewareData: l
      } = t, a = await gv(t, e);
      return s === ((n = l.offset) == null ? void 0 : n.placement) && (r = l.arrow) != null && r.alignmentOffset ? {} : {
        x: o + a.x,
        y: i + a.y,
        data: {
          ...a,
          placement: s
        }
      };
    }
  };
}, vv = function(e) {
  return e === void 0 && (e = {}), {
    name: "shift",
    options: e,
    async fn(t) {
      const {
        x: n,
        y: r,
        placement: o,
        platform: i
      } = t, {
        mainAxis: s = !0,
        crossAxis: l = !1,
        limiter: a = {
          fn: (w) => {
            let {
              x,
              y: b
            } = w;
            return {
              x,
              y: b
            };
          }
        },
        ...c
      } = Cn(e, t), u = {
        x: n,
        y: r
      }, f = await i.detectOverflow(t, c), d = Ut(o), p = aa(d);
      let h = u[p], g = u[d];
      const v = (w, x) => gd(x + f[w === "y" ? "top" : "left"], x, x - f[w === "y" ? "bottom" : "right"]);
      s && (h = v(p, h)), l && (g = v(d, g));
      const y = a.fn({
        ...t,
        [p]: h,
        [d]: g
      });
      return {
        ...y,
        data: {
          x: y.x - n,
          y: y.y - r,
          enabled: {
            [p]: s,
            [d]: l
          }
        }
      };
    }
  };
}, yv = function(e) {
  return e === void 0 && (e = {}), {
    options: e,
    fn(t) {
      var n, r;
      const {
        x: o,
        y: i,
        placement: s,
        rects: l,
        middlewareData: a
      } = t, {
        offset: c = 0,
        mainAxis: u = !0,
        crossAxis: f = !0
      } = Cn(e, t), d = {
        x: o,
        y: i
      }, p = Ut(s), h = aa(p);
      let g = d[h], v = d[p];
      const y = Cn(c, t), w = typeof y == "number" ? {
        mainAxis: y,
        crossAxis: 0
      } : {
        mainAxis: (n = y.mainAxis) != null ? n : 0,
        crossAxis: (r = y.crossAxis) != null ? r : 0
      };
      if (u) {
        const E = h === "y" ? "height" : "width", F = l.reference[h] - l.floating[E] + w.mainAxis, S = l.reference[h] + l.reference[E] - w.mainAxis;
        g < F ? g = F : g > S && (g = S);
      }
      if (f) {
        var x, b;
        const E = h === "y" ? "width" : "height", F = vd.has(zn(s)), S = l.reference[p] - l.floating[E] + (F && ((x = a.offset) == null ? void 0 : x[p]) || 0) + (F ? 0 : w.crossAxis), T = l.reference[p] + l.reference[E] + (F ? 0 : ((b = a.offset) == null ? void 0 : b[p]) || 0) - (F ? w.crossAxis : 0);
        v < S ? v = S : v > T && (v = T);
      }
      return {
        [h]: g,
        [p]: v
      };
    }
  };
}, bv = function(e) {
  return e === void 0 && (e = {}), {
    name: "size",
    options: e,
    async fn(t) {
      const {
        placement: n,
        rects: r,
        platform: o,
        elements: i
      } = t, {
        apply: s = () => {
        },
        ...l
      } = Cn(e, t), a = await o.detectOverflow(t, l), c = zn(n), u = Kr(n), f = Ut(n) === "y", {
        width: d,
        height: p
      } = r.floating;
      let h, g;
      c === "top" || c === "bottom" ? (h = c, g = u === (await (o.isRTL == null ? void 0 : o.isRTL(i.floating)) ? "start" : "end") ? "left" : "right") : (g = c, h = u === "end" ? "top" : "bottom");
      const v = p - a.top - a.bottom, y = d - a.left - a.right, w = Vn(p - a[h], v), x = Vn(d - a[g], y), b = t.middlewareData.shift, E = !b;
      let F = w, S = x;
      b != null && b.enabled.x && (S = y), b != null && b.enabled.y && (F = v), E && !u && (f ? S = d - 2 * bn(a.left, a.right) : F = p - 2 * bn(a.top, a.bottom)), await s({
        ...t,
        availableWidth: S,
        availableHeight: F
      });
      const T = await o.getDimensions(i.floating);
      return d !== T.width || p !== T.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function us() {
  return typeof window < "u";
}
function br(e) {
  return fa(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function dt(e) {
  var t;
  return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function En(e) {
  var t;
  return (t = (fa(e) ? e.ownerDocument : e.document) || window.document) == null ? void 0 : t.documentElement;
}
function fa(e) {
  return us() ? e instanceof Node || e instanceof dt(e).Node : !1;
}
function Qt(e) {
  return us() ? e instanceof Element || e instanceof dt(e).Element : !1;
}
function Kn(e) {
  return us() ? e instanceof HTMLElement || e instanceof dt(e).HTMLElement : !1;
}
function $u(e) {
  return !us() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof dt(e).ShadowRoot;
}
function cs(e) {
  const {
    overflow: t,
    overflowX: n,
    overflowY: r,
    display: o
  } = Zt(e);
  return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && o !== "inline" && o !== "contents";
}
function wv(e) {
  return /^(table|td|th)$/.test(br(e));
}
function fs(e) {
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
const _v = /transform|translate|scale|rotate|perspective|filter/, xv = /paint|layout|strict|content/, tr = (e) => !!e && e !== "none";
let Js;
function da(e) {
  const t = Qt(e) ? Zt(e) : e;
  return tr(t.transform) || tr(t.translate) || tr(t.scale) || tr(t.rotate) || tr(t.perspective) || !pa() && (tr(t.backdropFilter) || tr(t.filter)) || _v.test(t.willChange || "") || xv.test(t.contain || "");
}
function Cv(e) {
  let t = gr(e);
  for (; Kn(t) && !Do(t); ) {
    if (da(t))
      return t;
    if (fs(t))
      return null;
    t = gr(t);
  }
  return null;
}
function pa() {
  return Js == null && (Js = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Js;
}
function Do(e) {
  return /^(html|body|#document)$/.test(br(e));
}
function Zt(e) {
  return dt(e).getComputedStyle(e);
}
function ds(e) {
  return Qt(e) ? {
    scrollLeft: e.scrollLeft,
    scrollTop: e.scrollTop
  } : {
    scrollLeft: e.scrollX,
    scrollTop: e.scrollY
  };
}
function gr(e) {
  if (br(e) === "html")
    return e;
  const t = (
    // Step into the shadow DOM of the parent of a slotted node.
    e.assignedSlot || // DOM Element detected.
    e.parentNode || // ShadowRoot detected.
    $u(e) && e.host || // Fallback.
    En(e)
  );
  return $u(t) ? t.host : t;
}
function yd(e) {
  const t = gr(e);
  return Do(t) ? (e.ownerDocument || e).body : Kn(t) && cs(t) ? t : yd(t);
}
function Ro(e, t, n) {
  var r;
  t === void 0 && (t = []), n === void 0 && (n = !0);
  const o = yd(e), i = o === ((r = e.ownerDocument) == null ? void 0 : r.body), s = dt(o);
  if (i) {
    const l = Il(s);
    return t.concat(s, s.visualViewport || [], cs(o) ? o : [], l && n ? Ro(l) : []);
  } else
    return t.concat(o, Ro(o, [], n));
}
function Il(e) {
  return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
function bd(e) {
  const t = Zt(e);
  let n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0;
  const o = Kn(e), i = o ? e.offsetWidth : n, s = o ? e.offsetHeight : r, l = Bi(n) !== i || Bi(r) !== s;
  return l && (n = i, r = s), {
    width: n,
    height: r,
    $: l
  };
}
function ha(e) {
  return Qt(e) ? e : e.contextElement;
}
function Rr(e) {
  const t = ha(e);
  if (!Kn(t))
    return wn(1);
  const n = t.getBoundingClientRect(), {
    width: r,
    height: o,
    $: i
  } = bd(t);
  let s = (i ? Bi(n.width) : n.width) / r, l = (i ? Bi(n.height) : n.height) / o;
  return (!s || !Number.isFinite(s)) && (s = 1), (!l || !Number.isFinite(l)) && (l = 1), {
    x: s,
    y: l
  };
}
const Av = /* @__PURE__ */ wn(0);
function wd(e) {
  const t = dt(e);
  return !pa() || !t.visualViewport ? Av : {
    x: t.visualViewport.offsetLeft,
    y: t.visualViewport.offsetTop
  };
}
function Sv(e, t, n) {
  return t === void 0 && (t = !1), !!n && t && n === dt(e);
}
function mr(e, t, n, r) {
  t === void 0 && (t = !1), n === void 0 && (n = !1);
  const o = e.getBoundingClientRect(), i = ha(e);
  let s = wn(1);
  t && (r ? Qt(r) && (s = Rr(r)) : s = Rr(e));
  const l = Sv(i, n, r) ? wd(i) : wn(0);
  let a = (o.left + l.x) / s.x, c = (o.top + l.y) / s.y, u = o.width / s.x, f = o.height / s.y;
  if (i && r) {
    const d = dt(i), p = Qt(r) ? dt(r) : r;
    let h = d, g = Il(h);
    for (; g && p !== h; ) {
      const v = Rr(g), y = g.getBoundingClientRect(), w = Zt(g), x = y.left + (g.clientLeft + parseFloat(w.paddingLeft)) * v.x, b = y.top + (g.clientTop + parseFloat(w.paddingTop)) * v.y;
      a *= v.x, c *= v.y, u *= v.x, f *= v.y, a += x, c += b, h = dt(g), g = Il(h);
    }
  }
  return Ni({
    width: u,
    height: f,
    x: a,
    y: c
  });
}
function ps(e, t) {
  const n = ds(e).scrollLeft;
  return t ? t.left + n : mr(En(e)).left + n;
}
function _d(e, t) {
  const n = e.getBoundingClientRect(), r = n.left + t.scrollLeft - ps(e, n), o = n.top + t.scrollTop;
  return {
    x: r,
    y: o
  };
}
function Ev(e) {
  let {
    elements: t,
    rect: n,
    offsetParent: r,
    strategy: o
  } = e;
  const i = o === "fixed", s = En(r), l = t ? fs(t.floating) : !1;
  if (r === s || l && i)
    return n;
  let a = {
    scrollLeft: 0,
    scrollTop: 0
  }, c = wn(1);
  const u = wn(0), f = Kn(r);
  if ((f || !i) && ((br(r) !== "body" || cs(s)) && (a = ds(r)), f)) {
    const p = mr(r);
    c = Rr(r), u.x = p.x + r.clientLeft, u.y = p.y + r.clientTop;
  }
  const d = s && !f && !i ? _d(s, a) : wn(0);
  return {
    width: n.width * c.x,
    height: n.height * c.y,
    x: n.x * c.x - a.scrollLeft * c.x + u.x + d.x,
    y: n.y * c.y - a.scrollTop * c.y + u.y + d.y
  };
}
function Ov(e) {
  return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Tv(e) {
  const t = ds(e), n = e.ownerDocument.body, r = bn(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), o = bn(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight);
  let i = -t.scrollLeft + ps(e);
  const s = -t.scrollTop;
  return Zt(n).direction === "rtl" && (i += bn(e.clientWidth, n.clientWidth) - r), {
    width: r,
    height: o,
    x: i,
    y: s
  };
}
const Pv = 25;
function Iv(e, t, n) {
  n === void 0 && (n = "viewport");
  const r = n === "layoutViewport", o = dt(e), i = En(e), s = o.visualViewport;
  let l = i.clientWidth, a = i.clientHeight, c = 0, u = 0;
  if (s) {
    const d = !pa() || t === "fixed";
    r ? d || (c = -s.offsetLeft, u = -s.offsetTop) : (l = s.width, a = s.height, d && (c = s.offsetLeft, u = s.offsetTop));
  }
  if (ps(i) <= 0) {
    const d = i.ownerDocument, p = d.body, h = getComputedStyle(p), g = d.compatMode === "CSS1Compat" && parseFloat(h.marginLeft) + parseFloat(h.marginRight) || 0, v = Math.abs(i.clientWidth - p.clientWidth - g), y = getComputedStyle(i).scrollbarGutter === "stable both-edges" ? v / 2 : v;
    y <= Pv && (l -= y);
  }
  return {
    width: l,
    height: a,
    x: c,
    y: u
  };
}
function Mv(e, t) {
  const n = mr(e, !0, t === "fixed"), r = n.top + e.clientTop, o = n.left + e.clientLeft, i = Rr(e), s = e.clientWidth * i.x, l = e.clientHeight * i.y, a = o * i.x, c = r * i.y;
  return {
    width: s,
    height: l,
    x: a,
    y: c
  };
}
function ju(e, t, n) {
  let r;
  if (t === "viewport" || t === "layoutViewport")
    r = Iv(e, n, t);
  else if (t === "document")
    r = Tv(En(e));
  else if (Qt(t))
    r = Mv(t, n);
  else {
    const o = wd(e);
    r = {
      x: t.x - o.x,
      y: t.y - o.y,
      width: t.width,
      height: t.height
    };
  }
  return Ni(r);
}
function Dv(e, t) {
  const n = t.get(e);
  if (n)
    return n;
  let r = Ro(e, [], !1).filter((l) => Qt(l) && br(l) !== "body"), o = null;
  const i = Zt(e).position === "fixed";
  let s = i ? gr(e) : e;
  for (; Qt(s) && !Do(s); ) {
    const l = Zt(s), a = da(s), c = o ? o.position : i ? "fixed" : "";
    !a && (c === "fixed" || c === "absolute" && l.position === "static") ? r = r.filter((f) => f !== s) : o = l, s = gr(s);
  }
  return t.set(e, r), r;
}
function Rv(e) {
  let {
    element: t,
    boundary: n,
    rootBoundary: r,
    strategy: o
  } = e;
  const s = [...n === "clippingAncestors" ? fs(t) ? [] : Dv(t, this._c) : [].concat(n), r], l = ju(t, s[0], o);
  let a = l.top, c = l.right, u = l.bottom, f = l.left;
  for (let d = 1; d < s.length; d++) {
    const p = ju(t, s[d], o);
    a = bn(p.top, a), c = Vn(p.right, c), u = Vn(p.bottom, u), f = bn(p.left, f);
  }
  return {
    width: c - f,
    height: u - a,
    x: f,
    y: a
  };
}
function kv(e) {
  const {
    width: t,
    height: n
  } = bd(e);
  return {
    width: t,
    height: n
  };
}
function Fv(e, t, n) {
  const r = Kn(t), o = En(t), i = n === "fixed", s = mr(e, !0, i, t);
  let l = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const a = wn(0);
  if ((r || !i) && ((br(t) !== "body" || cs(o)) && (l = ds(t)), r)) {
    const d = mr(t, !0, i, t);
    a.x = d.x + t.clientLeft, a.y = d.y + t.clientTop;
  }
  !r && o && (a.x = ps(o));
  const c = o && !r && !i ? _d(o, l) : wn(0), u = s.left + l.scrollLeft - a.x - c.x, f = s.top + l.scrollTop - a.y - c.y;
  return {
    x: u,
    y: f,
    width: s.width,
    height: s.height
  };
}
function Qs(e) {
  return Zt(e).position === "static";
}
function Hu(e, t) {
  if (!Kn(e) || Zt(e).position === "fixed")
    return null;
  if (t)
    return t(e);
  let n = e.offsetParent;
  return En(e) === n && (n = n.ownerDocument.body), n;
}
function xd(e, t) {
  const n = dt(e);
  if (fs(e))
    return n;
  if (!Kn(e)) {
    let o = gr(e);
    for (; o && !Do(o); ) {
      if (Qt(o) && !Qs(o))
        return o;
      o = gr(o);
    }
    return n;
  }
  let r = Hu(e, t);
  for (; r && wv(r) && Qs(r); )
    r = Hu(r, t);
  return r && Do(r) && Qs(r) && !da(r) ? n : r || Cv(e) || n;
}
const qv = async function(e) {
  const t = this.getOffsetParent || xd, n = this.getDimensions, r = await n(e.floating);
  return {
    reference: Fv(e.reference, await t(e.floating), e.strategy),
    floating: {
      x: 0,
      y: 0,
      width: r.width,
      height: r.height
    }
  };
};
function Bv(e) {
  return Zt(e).direction === "rtl";
}
const Lv = {
  convertOffsetParentRelativeRectToViewportRelativeRect: Ev,
  getDocumentElement: En,
  getClippingRect: Rv,
  getOffsetParent: xd,
  getElementRects: qv,
  getClientRects: Ov,
  getDimensions: kv,
  getScale: Rr,
  isElement: Qt,
  isRTL: Bv
};
function Cd(e, t) {
  return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function Nv(e, t, n) {
  let r = null, o;
  const i = En(e);
  function s() {
    var u;
    clearTimeout(o), (u = r) == null || u.disconnect(), r = null;
  }
  function l(u, f) {
    u === void 0 && (u = !1), f === void 0 && (f = 1), s();
    const d = e.getBoundingClientRect(), {
      left: p,
      top: h,
      width: g,
      height: v
    } = d;
    if (u || t(), !g || !v)
      return;
    const y = di(h), w = di(i.clientWidth - (p + g)), x = di(i.clientHeight - (h + v)), b = di(p), F = {
      rootMargin: -y + "px " + -w + "px " + -x + "px " + -b + "px",
      threshold: bn(0, Vn(1, f)) || 1
    };
    let S = !0;
    function T(R) {
      const V = R[0].intersectionRatio;
      if (!Cd(d, e.getBoundingClientRect()))
        return l();
      if (V !== f) {
        if (!S)
          return l();
        V ? l(!1, V) : o = setTimeout(() => {
          l(!1, 1e-7);
        }, 1e3);
      }
      S = !1;
    }
    try {
      r = new IntersectionObserver(T, {
        ...F,
        // Handle <iframe>s
        root: i.ownerDocument
      });
    } catch {
      r = new IntersectionObserver(T, F);
    }
    r.observe(e);
  }
  const a = dt(e), c = () => l(n);
  return a.addEventListener("resize", c), l(!0), () => {
    a.removeEventListener("resize", c), s();
  };
}
function $v(e, t, n, r) {
  r === void 0 && (r = {});
  const {
    ancestorScroll: o = !0,
    ancestorResize: i = !0,
    elementResize: s = typeof ResizeObserver == "function",
    layoutShift: l = typeof IntersectionObserver == "function",
    animationFrame: a = !1
  } = r, c = ha(e), u = o || i ? [...c ? Ro(c) : [], ...t ? Ro(t) : []] : [];
  u.forEach((y) => {
    o && y.addEventListener("scroll", n), i && y.addEventListener("resize", n);
  });
  const f = c && l ? Nv(c, n, i) : null;
  let d = -1, p = null;
  s && (p = new ResizeObserver((y) => {
    let [w] = y;
    w && w.target === c && p && t && (p.unobserve(t), cancelAnimationFrame(d), d = requestAnimationFrame(() => {
      var x;
      (x = p) == null || x.observe(t);
    })), n();
  }), c && !a && p.observe(c), t && p.observe(t));
  let h, g = a ? mr(e) : null;
  a && v();
  function v() {
    const y = mr(e);
    g && !Cd(g, y) && n(), g = y, h = requestAnimationFrame(v);
  }
  return n(), () => {
    var y;
    u.forEach((w) => {
      o && w.removeEventListener("scroll", n), i && w.removeEventListener("resize", n);
    }), f == null || f(), (y = p) == null || y.disconnect(), p = null, a && cancelAnimationFrame(h);
  };
}
const jv = mv, Hv = vv, Vu = pv, Vv = bv, zv = hv, Uv = dv, Wv = yv, Kv = (e, t, n) => {
  const r = /* @__PURE__ */ new Map(), o = n ?? {}, i = {
    ...Lv,
    ...o.platform,
    _c: r
  };
  return fv(e, t, {
    ...o,
    platform: i
  });
};
function Gv(e) {
  return e != null && typeof e == "object" && "$el" in e;
}
function Ml(e) {
  if (Gv(e)) {
    const t = e.$el;
    return fa(t) && br(t) === "#comment" ? null : t;
  }
  return e;
}
function Xv(e) {
  return {
    name: "arrow",
    options: e,
    fn(t) {
      const n = Ml(oe(e.element));
      return n == null ? {} : Uv({
        element: n,
        padding: e.padding
      }).fn(t);
    }
  };
}
function Ad(e) {
  return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function zu(e, t) {
  const n = Ad(e);
  return Math.round(t * n) / n;
}
function Yv(e, t, n) {
  n === void 0 && (n = {});
  const r = n.whileElementsMounted, o = N(() => {
    var S;
    return (S = oe(n.open)) != null ? S : !0;
  }), i = N(() => oe(n.middleware)), s = N(() => {
    var S;
    return (S = oe(n.placement)) != null ? S : "bottom";
  }), l = N(() => {
    var S;
    return (S = oe(n.strategy)) != null ? S : "absolute";
  }), a = N(() => {
    var S;
    return (S = oe(n.transform)) != null ? S : !0;
  }), c = N(() => Ml(e.value)), u = N(() => Ml(t.value)), f = /* @__PURE__ */ K(0), d = /* @__PURE__ */ K(0), p = /* @__PURE__ */ K(l.value), h = /* @__PURE__ */ K(s.value), g = /* @__PURE__ */ nt({}), v = /* @__PURE__ */ K(!1), y = N(() => {
    const S = {
      position: p.value,
      left: "0",
      top: "0"
    };
    if (!u.value)
      return S;
    const T = zu(u.value, f.value), R = zu(u.value, d.value);
    return a.value ? {
      ...S,
      transform: "translate(" + T + "px, " + R + "px)",
      ...Ad(u.value) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: p.value,
      left: T + "px",
      top: R + "px"
    };
  });
  let w;
  function x() {
    if (c.value == null || u.value == null)
      return;
    const S = o.value;
    Kv(c.value, u.value, {
      middleware: i.value,
      placement: s.value,
      strategy: l.value
    }).then((T) => {
      f.value = T.x, d.value = T.y, p.value = T.strategy, h.value = T.placement, g.value = T.middlewareData, v.value = S !== !1;
    });
  }
  function b() {
    typeof w == "function" && (w(), w = void 0);
  }
  function E() {
    if (b(), r === void 0) {
      x();
      return;
    }
    if (c.value != null && u.value != null) {
      w = r(c.value, u.value, x);
      return;
    }
  }
  function F() {
    o.value || (v.value = !1);
  }
  return ce([i, s, l, o], x, {
    flush: "sync"
  }), ce([c, u], E, {
    flush: "sync"
  }), ce(o, F, {
    flush: "sync"
  }), yr() && Hr(b), {
    x: /* @__PURE__ */ rr(f),
    y: /* @__PURE__ */ rr(d),
    strategy: /* @__PURE__ */ rr(p),
    placement: /* @__PURE__ */ rr(h),
    middlewareData: /* @__PURE__ */ rr(g),
    isPositioned: /* @__PURE__ */ rr(v),
    floatingStyles: y,
    update: x
  };
}
const Jv = ["dir"], Sd = {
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
var Qv = /* @__PURE__ */ pe({
  inheritAttrs: !1,
  __name: "PopperContent",
  props: /* @__PURE__ */ Xc({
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
    ...Sd
  }),
  emits: ["placed"],
  setup(e, { emit: t }) {
    const n = e, r = t, o = hd(n.scope), { forwardRef: i, currentElement: s } = He(), l = ls(N(() => n.dir)), a = /* @__PURE__ */ K(), c = /* @__PURE__ */ K(), { width: u, height: f } = xg(c), d = N(() => n.side + (n.align !== "center" ? `-${n.align}` : "")), p = N(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      ...n.collisionPadding
    }), h = N(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = N(() => ({
      padding: p.value,
      boundary: h.value.filter(Qm),
      altBoundary: h.value.length > 0
    })), v = N(() => ({
      mainAxis: n.sideFlip,
      crossAxis: n.alignFlip,
      fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
    })), y = N(() => [
      jv({
        mainAxis: n.sideOffset + f.value,
        alignmentAxis: n.alignOffset
      }),
      n.prioritizePosition && n.avoidCollisions && Vu({
        ...g.value,
        ...v.value
      }),
      n.avoidCollisions && Hv({
        mainAxis: !0,
        crossAxis: !!n.prioritizePosition,
        limiter: n.sticky === "partial" ? Wv() : void 0,
        ...g.value
      }),
      !n.prioritizePosition && n.avoidCollisions && Vu({
        ...g.value,
        ...v.value
      }),
      Vv({
        ...g.value,
        apply: ({ elements: he, rects: qe, availableWidth: B, availableHeight: W }) => {
          const { width: ae, height: Ne } = qe.reference, Ge = he.floating.style;
          Ge.setProperty("--reka-popper-available-width", `${B}px`), Ge.setProperty("--reka-popper-available-height", `${W}px`), Ge.setProperty("--reka-popper-anchor-width", `${ae}px`), Ge.setProperty("--reka-popper-anchor-height", `${Ne}px`);
        }
      }),
      c.value && Xv({
        element: c.value,
        padding: n.arrowPadding
      }),
      Zm({
        arrowWidth: u.value,
        arrowHeight: f.value,
        dir: l.value
      }),
      n.hideWhenDetached && zv({
        strategy: "referenceHidden",
        ...g.value
      })
    ]), w = /* @__PURE__ */ K(!1);
    Wl(() => w.value = !0), Ul(() => w.value = !1);
    const x = N(() => n.present && !w.value ? n.reference ?? o.anchor.value : void 0), { floatingStyles: b, placement: E, isPositioned: F, middlewareData: S } = Yv(x, a, {
      strategy: n.positionStrategy,
      placement: d,
      whileElementsMounted: (...he) => $v(...he, {
        layoutShift: !n.disableUpdateOnLayoutShift,
        animationFrame: n.updatePositionStrategy === "always"
      }),
      middleware: y
    }), T = N(() => Tl(E.value)[0]), R = N(() => Tl(E.value)[1]);
    Bc(() => {
      F.value && r("placed");
    });
    const V = N(() => {
      var qe;
      const he = ((qe = S.value.arrow) == null ? void 0 : qe.centerOffset) !== 0;
      return n.hideShiftedArrow && he;
    });
    _n(() => {
      s.value && a.value && (a.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
    });
    const U = N(() => b.value.position), I = N(() => b.value.left), G = N(() => b.value.top), ee = N(() => F.value ? b.value.transform : "translate(0, -200%)"), we = N(() => b.value.willChange), fe = N(() => {
      var he, qe;
      return [(he = S.value.transformOrigin) == null ? void 0 : he.x, (qe = S.value.transformOrigin) == null ? void 0 : qe.y].join(" ");
    }), de = N(() => {
      var he;
      return !!((he = S.value.hide) != null && he.referenceHidden);
    }), le = N(() => {
      var he;
      return ((he = S.value.arrow) == null ? void 0 : he.x) ?? 0;
    }), Be = N(() => {
      var he;
      return ((he = S.value.arrow) == null ? void 0 : he.y) ?? 0;
    });
    return Jm({
      placedSide: T,
      onArrowChange: (he) => c.value = he,
      arrowX: le,
      arrowY: Be,
      shouldHideArrow: V
    }), (he, qe) => (Z(), hr("div", {
      ref_key: "floatingRef",
      ref: a,
      "data-reka-popper-content-wrapper": "",
      dir: C(l),
      style: jr({
        position: U.value,
        left: I.value,
        top: G.value,
        transform: ee.value,
        ...we.value && { willChange: we.value },
        minWidth: "max-content",
        "--reka-popper-transform-origin": fe.value,
        ...de.value && {
          visibility: "hidden",
          pointerEvents: "none"
        }
      })
    }, [n.memoDependencies ? Wh([
      n.asChild,
      n.as,
      T.value,
      R.value,
      C(l),
      C(F),
      ...Object.values(he.$attrs),
      ...n.memoDependencies
    ], () => (Z(), se(C(pt), Ie({
      key: 0,
      ref: C(i)
    }, he.$attrs, {
      "as-child": n.asChild,
      as: n.as,
      "data-side": T.value,
      "data-align": R.value,
      dir: C(l),
      style: { animation: C(F) ? void 0 : "none" }
    }), {
      default: ie(() => [ge(he.$slots, "default")]),
      _: 3
    }, 16, [
      "as-child",
      "as",
      "data-side",
      "data-align",
      "dir",
      "style"
    ])), qe, 0) : (Z(), se(C(pt), Ie({
      key: 1,
      ref: C(i)
    }, he.$attrs, {
      "as-child": n.asChild,
      as: n.as,
      "data-side": T.value,
      "data-align": R.value,
      dir: C(l),
      style: { animation: C(F) ? void 0 : "none" }
    }), {
      default: ie(() => [ge(he.$slots, "default")]),
      _: 3
    }, 16, [
      "as-child",
      "as",
      "data-side",
      "data-align",
      "dir",
      "style"
    ]))], 12, Jv));
  }
}), Zv = Qv, ey = /* @__PURE__ */ pe({
  inheritAttrs: !1,
  __name: "PopperRoot",
  props: { scope: {
    type: String,
    required: !1
  } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ K();
    return Gm({
      anchor: n,
      onAnchorChange: (r) => n.value = r
    }, t.scope), (r, o) => ge(r.$slots, "default");
  }
}), ty = ey;
function ny() {
  const e = /* @__PURE__ */ K(!1);
  return vl("keydown", () => {
    e.value = !0;
  }, {
    capture: !0,
    passive: !0
  }), vl(["pointerdown", "pointermove"], () => {
    e.value = !1;
  }, {
    capture: !0,
    passive: !0
  }), e;
}
const ry = /* @__PURE__ */ kf(ny), [xb, oy] = /* @__PURE__ */ en("RovingFocusGroup"), Dl = Symbol("RovingFocusGroupNoActiveItem");
function Cb(e) {
  Vr(Dl, e);
}
var iy = /* @__PURE__ */ pe({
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
    const r = e, o = n, { loop: i, orientation: s, dir: l } = /* @__PURE__ */ Yt(r), a = ls(l), c = /* @__PURE__ */ ss(r, "currentTabStopId", o, {
      defaultValue: r.defaultCurrentTabStopId,
      passive: r.currentTabStopId === void 0
    }), u = /* @__PURE__ */ K(!1), f = /* @__PURE__ */ K(!1), d = /* @__PURE__ */ K(0), { getItems: p, CollectionSlot: h } = km({ isProvider: !0 });
    function g(x) {
      const b = !f.value;
      if (x.currentTarget && x.target === x.currentTarget && b && !u.value) {
        const E = new CustomEvent(Vm, zm);
        if (x.currentTarget.dispatchEvent(E), o("entryFocus", E), !E.defaultPrevented) {
          const F = p().map((U) => U.ref).filter((U) => U.dataset.disabled !== ""), S = F.find((U) => U.getAttribute("data-active") === ""), T = F.find((U) => U.getAttribute("data-highlighted") === ""), R = F.find((U) => U.id === c.value), V = [
            S,
            T,
            R,
            ...F
          ].filter(Boolean);
          Km(V, r.preventScrollOnEntryFocus);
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
    const y = gn(Dl, void 0);
    Vr(Dl, void 0);
    let w;
    return oy({
      loop: i,
      dir: a,
      orientation: s,
      currentTabStopId: c,
      tabStop: qm(() => c.value),
      getItems: p,
      onItemFocus: (x) => {
        c.value = x;
      },
      onItemShiftTab: () => {
        u.value = !0;
      },
      onFocusableItemAdd: () => {
        d.value++;
      },
      onFocusableItemRemove: () => {
        d.value--;
      },
      claimPreMountTabStop: (x, b) => !b && !(y != null && y()) ? !1 : (w ?? (w = x), w === x)
    }), (x, b) => (Z(), se(C(h), null, {
      default: ie(() => [Re(C(pt), {
        tabindex: u.value || d.value === 0 ? -1 : 0,
        "data-orientation": C(s),
        as: e.as,
        "as-child": e.asChild,
        dir: C(a),
        style: { outline: "none" },
        onMousedown: b[0] || (b[0] = (E) => f.value = !0),
        onMouseup: v,
        onFocus: g,
        onBlur: b[1] || (b[1] = (E) => u.value = !1)
      }, {
        default: ie(() => [ge(x.$slots, "default")]),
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
}), sy = iy, ly = /* @__PURE__ */ pe({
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
    return (n, r) => (Z(), se(C(Ym), Ie(t, { scope: "menu" }), {
      default: ie(() => [ge(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), ay = ly;
const [Gr, uy] = /* @__PURE__ */ en(["MenuRoot", "MenuSub"], "MenuContext"), [ga, cy] = /* @__PURE__ */ en("MenuRoot");
var fy = /* @__PURE__ */ pe({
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
    const n = e, r = t, { modal: o, dir: i, unmountOnHide: s } = /* @__PURE__ */ Yt(n), l = ls(i), a = /* @__PURE__ */ ss(n, "open", r), c = /* @__PURE__ */ K(), u = ry(), f = /* @__PURE__ */ z0();
    return uy({
      open: a,
      onOpenChange: (d) => {
        a.value = d;
      },
      content: c,
      onContentChange: (d) => {
        c.value = d;
      },
      onContentHide: f.on,
      contentHidden: f.trigger
    }), cy({
      onClose: () => {
        a.value = !1;
      },
      isUsingKeyboardRef: u,
      dir: l,
      modal: o,
      unmountOnHide: s
    }), (d, p) => (Z(), se(C(ty), { scope: "menu" }, {
      default: ie(() => [ge(d.$slots, "default")]),
      _: 3
    }));
  }
}), dy = fy;
const [Ed, py] = /* @__PURE__ */ en("MenuContent");
var hy = /* @__PURE__ */ pe({
  __name: "MenuContentImpl",
  props: /* @__PURE__ */ Xc({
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
    ...Sd,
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
    const n = e, r = t, o = Gr(), i = ga(), { trapFocus: s, disableOutsidePointerEvents: l, loop: a } = /* @__PURE__ */ Yt(n);
    hg(() => n.present);
    const c = na(n.present && l.value), u = /* @__PURE__ */ K(""), f = /* @__PURE__ */ K(0), d = /* @__PURE__ */ K(0), p = /* @__PURE__ */ K(null), h = /* @__PURE__ */ K("right"), g = /* @__PURE__ */ K(0), v = /* @__PURE__ */ K(null), y = /* @__PURE__ */ K(), w = /* @__PURE__ */ K(), { forwardRef: x, currentElement: b } = He();
    Jf(o, b);
    const { search: E, handleTypeaheadSearch: F, resetTypeahead: S } = Og(), T = /* @__PURE__ */ K(), R = /* @__PURE__ */ new Map();
    ce(T, (B, W) => {
      const ae = W && R.get(W);
      ae && (ae.value = !1);
      const Ne = B && R.get(B);
      Ne && (Ne.value = !0);
    }, { flush: "sync" });
    let V = null;
    ce(() => n.present, (B, W) => {
      B ? (W || (V = Ue()), c.value = l.value) : W && (c.value = !1, v.value = null, T.value = void 0, u.value = "", S(), o.contentHidden({
        container: Jt(w),
        focusedBeforeShow: V
      }), V = null);
    }, { immediate: !0 });
    function U(B) {
      if (!am.includes(B.key)) return [];
      const W = b.value;
      if (!W) return [];
      const ae = W.querySelectorAll("[data-reka-collection-item]:not([data-disabled])");
      return Array.from(ae).filter((Ne) => Ne.closest("[data-reka-menu-content]") === W);
    }
    function I(B) {
      const W = bu(B, T.value || Ue(), void 0, {
        itemsArray: U(B),
        loop: a.value,
        arrowKeyOptions: "vertical",
        dir: i == null ? void 0 : i.dir.value,
        focus: !1
      });
      W && (T.value = W, W.scrollIntoView({ block: "nearest" }));
    }
    function G() {
      T.value && T.value.click();
    }
    const ee = /* @__PURE__ */ K(), we = /* @__PURE__ */ nt();
    ce(T, (B) => {
      if (we.value && (B === void 0 || B !== we.value.trigger.value)) {
        if (B === void 0) return;
        we.value.onOpenChange(!1), we.value = void 0;
      }
    }), ce(b, (B) => {
      o.onContentChange(B);
    }), Ot(() => {
      o.content.value === b.value && o.onContentChange(void 0), window.clearTimeout(f.value);
    });
    function fe(B) {
      var ae, Ne;
      return h.value === ((ae = p.value) == null ? void 0 : ae.side) && dm(B, (Ne = p.value) == null ? void 0 : Ne.area);
    }
    async function de(B) {
      var W;
      r("openAutoFocus", B), !B.defaultPrevented && (B.preventDefault(), (W = b.value) == null || W.focus({ preventScroll: !0 }));
    }
    function le(B) {
      var m;
      if (B.defaultPrevented) return;
      const W = B.target, ae = W.closest("[data-reka-menu-content]") === B.currentTarget, Ne = ["input", "textarea"].includes(W.tagName.toLowerCase()), Ge = B.ctrlKey || B.altKey || B.metaKey, On = B.key.length === 1, rn = bu(B, Ue(), void 0, {
        itemsArray: U(B),
        loop: a.value,
        arrowKeyOptions: "vertical",
        dir: i == null ? void 0 : i.dir.value,
        focus: !0
      });
      if (rn) return rn == null ? void 0 : rn.focus();
      const Tt = ((m = y.value) == null ? void 0 : m.getItems()) ?? [];
      if (n.spaceExtendsTypeahead) {
        if (B.key === " " || B.code === "Space") {
          const _ = W === B.currentTarget || Tt.some((O) => O.ref === W);
          if (E.value === "" || !ae || !_) return;
          B.preventDefault();
        }
      } else if (B.code === "Space") return;
      if (ae && (B.key === "Tab" && i.modal.value && B.preventDefault(), !Ge && On && !Ne && F(B.key, Tt)), B.target !== b.value || !lm.includes(B.key)) return;
      B.preventDefault();
      const Xr = [...Tt.map((_) => _.ref)];
      rd.includes(B.key) && Xr.reverse(), cm(Xr);
    }
    function Be(B) {
      var W, ae;
      (ae = (W = B == null ? void 0 : B.currentTarget) == null ? void 0 : W.contains) != null && ae.call(W, B.target) || (window.clearTimeout(f.value), u.value = "");
    }
    function he(B) {
      var Ne;
      if (!Fi(B)) return;
      const W = B.target, ae = g.value !== B.clientX;
      if ((Ne = B == null ? void 0 : B.currentTarget) != null && Ne.contains(W) && ae) {
        const Ge = B.clientX > g.value ? "right" : "left";
        h.value = Ge, g.value = B.clientX;
      }
    }
    function qe(B) {
      Fi(B) && ee.value && ee.value.focus();
    }
    return py({
      onItemEnter: (B) => !!fe(B),
      onItemLeave: (B) => {
        var ae, Ne;
        return fe(B) ? !0 : (["INPUT", "TEXTAREA"].includes(((ae = Ue()) == null ? void 0 : ae.tagName) || "") || (Ne = b.value) == null || Ne.focus(), v.value = null, !1);
      },
      onTriggerLeave: (B) => !!fe(B),
      searchRef: N({
        get: () => n.spaceExtendsTypeahead && E.value || u.value,
        set: (B) => {
          u.value = B;
        }
      }),
      highlightedElement: T,
      onItemElementChange: (B, W, ae) => {
        ae && R.get(ae) === B && R.delete(ae), W && R.set(W, B), B.value = !!W && T.value === W;
      },
      onKeydownNavigation: I,
      onKeydownEnter: G,
      filterElement: ee,
      onFilterElementChange: (B) => {
        ee.value = B;
      },
      activeSubmenuContext: we,
      pointerGraceTimerRef: d,
      onPointerGraceIntentChange: (B) => {
        p.value = B;
      }
    }), (B, W) => (Z(), se(C(nd), {
      ref_key: "focusScopeRef",
      ref: w,
      "as-child": "",
      trapped: C(s),
      present: e.present,
      onMountAutoFocus: de,
      onUnmountAutoFocus: W[7] || (W[7] = (ae) => r("closeAutoFocus", ae))
    }, {
      default: ie(() => [Re(C(td), {
        "as-child": "",
        "disable-outside-pointer-events": C(l),
        present: e.layerPresent ?? e.present,
        onEscapeKeyDown: W[2] || (W[2] = (ae) => r("escapeKeyDown", ae)),
        onPointerDownOutside: W[3] || (W[3] = (ae) => r("pointerDownOutside", ae)),
        onFocusOutside: W[4] || (W[4] = (ae) => r("focusOutside", ae)),
        onInteractOutside: W[5] || (W[5] = (ae) => r("interactOutside", ae)),
        onDismiss: W[6] || (W[6] = (ae) => r("dismiss"))
      }, {
        default: ie(() => [Re(C(sy), {
          ref_key: "rovingFocusGroupRef",
          ref: y,
          "current-tab-stop-id": v.value,
          "onUpdate:currentTabStopId": W[0] || (W[0] = (ae) => v.value = ae),
          "as-child": "",
          orientation: "vertical",
          dir: C(i).dir.value,
          loop: C(a),
          onEntryFocus: W[1] || (W[1] = (ae) => {
            r("entryFocus", ae), C(i).isUsingKeyboardRef.value || ae.preventDefault();
          })
        }, {
          default: ie(() => [Re(C(Zv), {
            ref: C(x),
            scope: "menu",
            present: e.present,
            role: "menu",
            as: e.as,
            "as-child": e.asChild,
            "aria-orientation": "vertical",
            "data-reka-menu-content": "",
            "data-state": C(od)(C(o).open.value),
            dir: C(i).dir.value,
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
            onKeydown: le,
            onBlur: Be,
            onPointermove: he,
            onPointerenter: qe
          }, {
            default: ie(() => [ge(B.$slots, "default")]),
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
}), Od = hy, gy = /* @__PURE__ */ pe({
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
    const t = e, n = Ed(), { forwardRef: r, currentElement: o } = He();
    Rm(o, () => ({ textValue: t.textValue }));
    const i = /* @__PURE__ */ K(!1), s = /* @__PURE__ */ nt(!1);
    let l;
    function a(d) {
      d !== l && (n.onItemElementChange(s, d, l), l = d);
    }
    ht(() => a(o.value)), Wn(() => a(o.value)), Ot(() => a(void 0));
    const c = N(() => i.value || s.value);
    async function u(d) {
      var p;
      if (!(d.defaultPrevented || !Fi(d))) {
        if (t.disabled) n.onItemLeave(d);
        else if (!n.onItemEnter(d)) {
          const g = d.currentTarget;
          n.highlightedElement.value = g, ["INPUT", "TEXTAREA"].includes(((p = Ue()) == null ? void 0 : p.tagName) || "") || g.focus({ preventScroll: !0 });
        }
      }
    }
    async function f(d) {
      if (await Ze(), d.defaultPrevented || !Fi(d) || n.highlightedElement.value !== o.value) return;
      !n.onItemLeave(d) && n.highlightedElement.value === o.value && (n.highlightedElement.value = void 0);
    }
    return (d, p) => (Z(), se(C(pt), Ie({
      ref: C(r),
      "data-reka-collection-item": "",
      role: "menuitem",
      tabindex: "-1"
    }, d.$attrs, {
      as: e.as,
      "as-child": e.asChild,
      "aria-disabled": e.disabled || void 0,
      "data-disabled": e.disabled ? "" : void 0,
      "data-highlighted": c.value ? "" : void 0,
      onPointermove: u,
      onPointerleave: f,
      onFocus: p[0] || (p[0] = async (h) => {
        const g = h.currentTarget;
        await Ze(), !(h.defaultPrevented || e.disabled) && (i.value = !0, C(n).highlightedElement.value = g);
      }),
      onBlur: p[1] || (p[1] = async (h) => {
        await Ze(), !h.defaultPrevented && (i.value = !1);
      })
    }), {
      default: ie(() => [ge(d.$slots, "default")]),
      _: 3
    }, 16, [
      "as",
      "as-child",
      "aria-disabled",
      "data-disabled",
      "data-highlighted"
    ]));
  }
}), my = gy, vy = /* @__PURE__ */ pe({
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
    const n = e, r = t, { forwardRef: o, currentElement: i } = He(), s = ga(), l = Ed(), a = /* @__PURE__ */ K(!1);
    async function c() {
      const u = i.value;
      if (!n.disabled && u) {
        const f = new CustomEvent(im, {
          bubbles: !0,
          cancelable: !0
        });
        r("select", f), await Ze(), f.defaultPrevented ? a.value = !1 : s.onClose();
      }
    }
    return (u, f) => (Z(), se(my, Ie(n, {
      ref: C(o),
      onClick: c,
      onPointerdown: f[0] || (f[0] = () => {
        a.value = !0;
      }),
      onPointerup: f[1] || (f[1] = async (d) => {
        var p;
        await Ze(), !d.defaultPrevented && (a.value || (p = d.currentTarget) == null || p.click());
      }),
      onKeydown: f[2] || (f[2] = async (d) => {
        var h;
        const p = C(l).searchRef.value !== "";
        e.disabled || p && d.key === " " || C(El).includes(d.key) && ((h = d.currentTarget) == null || h.click(), d.preventDefault());
      })
    }), {
      default: ie(() => [ge(u.$slots, "default")]),
      _: 3
    }, 16));
  }
}), yy = vy, by = /* @__PURE__ */ pe({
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
    const n = e, o = Wr(n, t), i = Gr(), { forwardRef: s, currentElement: l } = He();
    return Vf(N(() => n.layerPresent ?? n.present ? l.value : void 0)), (a, c) => (Z(), se(Od, Ie(C(o), {
      ref: C(s),
      "trap-focus": C(i).open.value,
      "disable-outside-pointer-events": C(i).open.value,
      "disable-outside-scroll": !0,
      onDismiss: c[0] || (c[0] = (u) => C(i).onOpenChange(!1)),
      onFocusOutside: c[1] || (c[1] = Pf(() => {
      }, ["prevent"]))
    }), {
      default: ie(() => [ge(a.$slots, "default")]),
      _: 3
    }, 16, ["trap-focus", "disable-outside-pointer-events"]));
  }
}), wy = by, _y = /* @__PURE__ */ pe({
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
    const o = Wr(e, t), i = Gr();
    return (s, l) => (Z(), se(Od, Ie(C(o), {
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      "disable-outside-scroll": !1,
      onDismiss: l[0] || (l[0] = (a) => C(i).onOpenChange(!1))
    }), {
      default: ie(() => [ge(s.$slots, "default")]),
      _: 3
    }, 16));
  }
}), xy = _y, Cy = /* @__PURE__ */ pe({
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
    const n = e, o = Wr(n, t), i = Gr(), s = ga(), l = N(() => !s.unmountOnHide.value), a = N(() => l.value && !n.forceMount), c = N(() => a.value ? "kept" : null), u = N(() => i.open.value || !!n.forceMount), f = N(() => s.modal.value ? wy : xy);
    return (d, p) => (Z(), se(C(ia), {
      present: l.value ? C(i).open.value : e.forceMount || C(i).open.value,
      "force-mount": l.value
    }, {
      default: ie(({ present: h }) => [Hl((Z(), se(Gl(f.value), Ie({
        ...d.$attrs,
        ...C(o)
      }, {
        present: l.value ? h : !0,
        "layer-present": (l.value ? h : !0) && u.value
      }), {
        default: ie(() => [ge(d.$slots, "default")]),
        _: 3
      }, 16, ["present", "layer-present"])), [[
        C(sa),
        a.value ? h : !0,
        c.value
      ]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
}), Ay = Cy, Sy = /* @__PURE__ */ pe({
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
    return (n, r) => (Z(), se(C(ad), ko(zr(t)), {
      default: ie(() => [ge(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ey = Sy;
const [Td, Oy] = /* @__PURE__ */ en("DropdownMenuRoot");
var Ty = /* @__PURE__ */ pe({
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
    He();
    const o = /* @__PURE__ */ ss(n, "open", r, {
      defaultValue: n.defaultOpen,
      passive: n.open === void 0
    }), i = /* @__PURE__ */ K(), { modal: s, dir: l } = /* @__PURE__ */ Yt(n), a = ls(l), c = Oy(Gf({
      open: o,
      onOpenChange: (u) => {
        o.value = u;
      },
      onOpenToggle: () => {
        o.value = !o.value;
      },
      triggerId: "",
      triggerElement: i,
      contentId: "",
      modal: s,
      dir: a
    }, ["triggerId", "contentId"]));
    return oa("menu", c, n), (u, f) => (Z(), se(C(dy), {
      open: C(o),
      "onUpdate:open": f[0] || (f[0] = (d) => /* @__PURE__ */ Te(o) ? o.value = d : null),
      dir: C(a),
      modal: C(s),
      "unmount-on-hide": e.unmountOnHide
    }, {
      default: ie(() => [ge(u.$slots, "default", { open: C(o) })]),
      _: 3
    }, 8, [
      "open",
      "dir",
      "modal",
      "unmount-on-hide"
    ]));
  }
}), Py = Ty, Iy = /* @__PURE__ */ pe({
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
    const o = Wr(e, t);
    He();
    const i = Td(), s = /* @__PURE__ */ K(!1);
    function l(u) {
      const f = u.target, d = i.triggerElement.value, p = u.detail.originalEvent;
      if (u.defaultPrevented) return;
      const h = p, g = h.button === 0 && h.ctrlKey === !0, v = h.button === 2 || g;
      (!i.modal.value || v) && (s.value = !0), (d != null && d.contains(f) || p.type === "focusin" && d && em(d) && f.contains(d)) && u.preventDefault();
    }
    function a(u) {
      if (!u.defaultPrevented) {
        if (!s.value) {
          const f = u.target;
          setTimeout(() => {
            var d;
            Hn(f) || (d = i.triggerElement.value) == null || d.focus();
          }, 0);
        }
        s.value = !1, u.preventDefault();
      }
    }
    const c = Gr();
    return c.onContentHide(({ container: u }) => {
      var f;
      !s.value && !Hn(u ?? null) && ((f = i.triggerElement.value) == null || f.focus()), s.value = !1;
    }), i.contentId || (i.contentId = ki(void 0, "reka-dropdown-menu-content")), Yf(i, c.content), (u, f) => {
      var d;
      return Z(), se(C(Ay), Ie({
        id: C(i).contentId,
        "aria-labelledby": (d = C(i)) == null ? void 0 : d.triggerId,
        style: {
          "--reka-dropdown-menu-content-transform-origin": "var(--reka-popper-transform-origin)",
          "--reka-dropdown-menu-content-available-width": "var(--reka-popper-available-width)",
          "--reka-dropdown-menu-content-available-height": "var(--reka-popper-available-height)",
          "--reka-dropdown-menu-trigger-width": "var(--reka-popper-anchor-width)",
          "--reka-dropdown-menu-trigger-height": "var(--reka-popper-anchor-height)"
        }
      }, {
        ...C(o),
        ...C(um)(u.$attrs)
      }, {
        onCloseAutoFocus: a,
        onInteractOutside: l
      }), {
        default: ie(() => [ge(u.$slots, "default")]),
        _: 3
      }, 16, ["id", "aria-labelledby"]);
    };
  }
}), My = Iy, Dy = /* @__PURE__ */ pe({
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
    const n = e, o = Ho(t);
    return He(), (i, s) => (Z(), se(C(yy), ko(zr({
      ...n,
      ...C(o)
    })), {
      default: ie(() => [ge(i.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Ry = Dy, ky = /* @__PURE__ */ pe({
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
    return (n, r) => (Z(), se(C(Ey), ko(zr(t)), {
      default: ie(() => [ge(n.$slots, "default")]),
      _: 3
    }, 16));
  }
}), Fy = ky, qy = /* @__PURE__ */ pe({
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
    const t = e, n = Td(), { forwardRef: r, currentElement: o } = He();
    ht(() => {
      n.triggerElement = o;
    }), Xf(n, o, () => ki(void 0, "reka-dropdown-menu-trigger"));
    const i = Sg(n, Gr());
    return (s, l) => (Z(), se(C(ay), { "as-child": "" }, {
      default: ie(() => [Re(C(pt), {
        id: C(n).triggerId,
        ref: C(r),
        type: e.as === "button" ? "button" : void 0,
        "as-child": t.asChild,
        as: e.as,
        "aria-haspopup": "menu",
        "aria-expanded": C(n).open.value,
        "aria-controls": C(n).open.value ? C(i) : void 0,
        "data-disabled": e.disabled ? "" : void 0,
        disabled: C(H0)(e.disabled, t.as, t.asChild),
        "data-state": C(n).open.value ? "open" : "closed",
        onPointerdown: C(Zg),
        onClick: l[0] || (l[0] = async (a) => {
          var c;
          a.defaultPrevented || !e.disabled && a.button === 0 && a.ctrlKey === !1 && ((c = C(n)) == null || c.onOpenToggle(), await Ze(), C(n).open.value && a.preventDefault());
        }),
        onKeydown: l[1] || (l[1] = D0((a) => {
          e.disabled || a.defaultPrevented || (["Enter", " "].includes(a.key) && C(n).onOpenToggle(), a.key === "ArrowDown" && C(n).onOpenChange(!0), [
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
        default: ie(() => [ge(s.$slots, "default")]),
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
}), By = qy;
const Uu = "op-regles-globales";
function Ly(e) {
  if (document.getElementById(Uu)) return;
  let t;
  try {
    t = [...e.cssRules];
  } catch {
    return;
  }
  const n = t.filter((o) => o instanceof CSSPropertyRule || o instanceof CSSFontFaceRule).map((o) => o.cssText).join(`
`);
  if (!n) return;
  const r = document.createElement("style");
  r.id = Uu, r.textContent = n, document.head.appendChild(r);
}
const Ny = new URL("./style.css", import.meta.url.replace(/[^/]*$/, "")).href, $y = /maplibre-gl|toastui-editor|font-awesome/;
function Ab(e, t, n) {
  const r = document.createElement("div");
  r.className = "op-vue-hote", t.appendChild(r);
  const o = r.attachShadow({ mode: "open" });
  for (const h of document.head.querySelectorAll('link[rel="stylesheet"]'))
    $y.test(h.href) && o.appendChild(h.cloneNode());
  const i = document.createElement("link");
  i.rel = "stylesheet", i.href = Ny, o.appendChild(i);
  const s = document.createElement("div");
  s.className = "op-racine";
  const l = document.createElement("div"), a = document.createElement("div");
  s.append(l, a), o.appendChild(s);
  const c = () => {
    s.dataset.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };
  c();
  const u = new MutationObserver(c);
  u.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  const f = F0({
    render: () => jn(dg, { teleportTo: a, locale: "fr" }, () => jn(e, { contexte: n }))
  });
  f.provide("contexte", n);
  let d = !1;
  const p = () => {
    d || (d = !0, f.mount(l));
  };
  return i.addEventListener("load", () => {
    Ly(i.sheet), p();
  }, { once: !0 }), i.addEventListener("error", p, { once: !0 }), () => {
    u.disconnect(), d && f.unmount(), r.remove();
  };
}
function Pd(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (n = Pd(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function jy() {
  for (var e, t, n = 0, r = "", o = arguments.length; n < o; n++) (e = arguments[n]) && (t = Pd(e)) && (r && (r += " "), r += t);
  return r;
}
const Wu = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, Ku = jy, ma = (e, t) => (n) => {
  var r;
  if ((t == null ? void 0 : t.variants) == null) return Ku(e, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
  const { variants: o, defaultVariants: i } = t, s = Object.keys(o).map((c) => {
    const u = n == null ? void 0 : n[c], f = i == null ? void 0 : i[c];
    if (u === null) return null;
    const d = Wu(u) || Wu(f);
    return o[c][d];
  }), l = n && Object.entries(n).reduce((c, u) => {
    let [f, d] = u;
    return d === void 0 || (c[f] = d), c;
  }, {}), a = t == null || (r = t.compoundVariants) === null || r === void 0 ? void 0 : r.reduce((c, u) => {
    let { class: f, className: d, ...p } = u;
    return Object.entries(p).every((h) => {
      let [g, v] = h;
      return Array.isArray(v) ? v.includes({
        ...i,
        ...l
      }[g]) : {
        ...i,
        ...l
      }[g] === v;
    }) ? [
      ...c,
      f,
      d
    ] : c;
  }, []);
  return Ku(e, s, a, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
}, Id = 48, nn = (e, t = 0) => {
  const n = new Int32Array(e.length);
  for (let r = 0; r < e.length; r++) n[r] = e.charCodeAt(r) - Id - t;
  return n;
}, hs = (e) => {
  const t = new Int32Array(e.length + 1);
  for (let n = 0; n < e.length; n++) t[n + 1] = t[n] + e[n];
  return t;
}, Un = (e) => {
  const t = new Int32Array(e.length);
  let n = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e.charCodeAt(r) - Id;
    n += o >>> 1 ^ -(o & 1), t[r] = n;
  }
  return t;
}, Hy = 384, Vy = [], sr = hs(nn("E0500002005282000000002000150000020021820000011200000003022202000300004200120000200420001200021200301200010400162000010000220021010:2192001200220012000220012000200200200400010200040000000000400200108200110100000022010313000162002000020020012020080213000228200000000082000000000120002000120020020040101020300130001001010")), zy = hs(nn(":11111111211111119311546544411119731869:671397415686432441111111111161114151214313433415:78311132233313187211117221449443411141111151152226611131111112212518142224214215421421542142424242516171151615616347111111111197911327451111111111111111111113134714133513411111311111111111111111111112444411111342312715245411117:3")), Uy = "@containerabcdefghinlmoprstunderlineviawzccentlignnimatespectuto-colsrowsaglorightnessckdrop-sisbcontrastfiltergrayscalehue-rotateinvertopacityslurrightnessaturateepia-coniclinearpositionradialsizeockurrderttom-belrstxyespacing-xyaretoursorlnt-umnsendspantartainentrasteividerop-shadowurationcorationlay-xyasendillexontromlter-featuresstretchapr-xyayscaleidow-colsrowsue-rotatedentlinesetvert-beringsxyeshadoweiadingftnest-clamp-imageabein-lrstxyskx--b-coniclpositionrsizet-x-y-fromto-fromto-inearfromto-fromto-adialfromto-fromtofromtofromtofromtoblockhinlinew-screenesblockhinlinewbjectpacityrutlinederigin-offsetbelrstxyesrspective-originaceholderioghtng-offsettateundedw-xyz-belrstlreseslr-endspantartaturatecepiahizekewpace-taleroll-xyz-barmpbelrstxyesbelrstxyes-thumbrackadowrink-xyxyartrokeabextora-shadowpckingnsformitionlate-xyz-offsetill-changeoom", Wy = (() => {
  const e = sr.length - 1, t = new Int32Array(e);
  for (let o = e - 1; o >= 0; o--) {
    let i = 1, s = o + 1;
    for (let l = sr[o]; l < sr[o + 1]; l++)
      i += t[s], s += t[s];
    t[o] = i;
  }
  const n = new Int32Array(sr[e]);
  let r = 0;
  for (let o = 0; o < e; o++) {
    let i = o + 1;
    for (let s = sr[o]; s < sr[o + 1]; s++)
      n[r++] = i, i += t[i];
  }
  return n;
})(), Ky = nn("02000000000000900<=0?000B000F00F00ŏI0J0LNPRTVX0000]_a00000000000000000000000rst0000000zŏ00000000000ŏ0000000ŏ00000000000000000000000000000000000000000000000000000000000000Ë000000000000000000000Þ000000000000000000ð0000000ø0ùúûüýþÿĀāĂăĄąĆ000000000000000000000000000000000000000000ħ0ĨĪ00000000000000000000ļĽ00000Ŭ000000", 1), Gy = hs(nn("123333359346463635126536711576")), Xy = nn("93203242332583253248325D>E?F@03263243255B:032523853:0325B:8GA032542H<C=12727B:0328432553;D>E?3257D>032585:0325B:;0328B:032"), Yy = nn("012113445661666666789111:5;;;;;;;;444;;;:62999<1161=62>>?61:21@ABCD4446996:64E:::;:?::64:F114GHHIHHHHIHH1HH1HH1HHHHHH::EEJ4444::EE4444441691;644444114244444:;K6666555555555555555999666664444444444444444444444226?6:66644L9M?D:111::::6DE199"), Jy = Un("020200202020020020020020020020200200200200200200200002020202001003040106000200200200200200200200200200200200200200200200200200200200200200200200200200200200020020020020020020002020200202002002002002002002002002002020002002020020200220200200200200200200200200200200020020020000200020002000200200200020020020002000200200200020020202002020202000200200020022000200200020020002002000200220002002000200W0Z00020020002002020002002000200g0j0002002000200200020020002002000200200020020002000200002000002002002002002000200020000200002002002002002002002020020020200200200200200200200200202020020020020020020020020002002002020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020002002002002002002000200200200200200200200200200020202020002000200020002002002002000020200200"), Qy = (() => {
  const e = (/* @__PURE__ */ new Int32Array(319)).fill(-1), t = Un("02422242:222222242224222242442222222422222244442242226224222426222422442462222422622222222626222462242622422622422424242422222222422222222242422222222222222222622442224222222222222224424442262222222222222222222226224222424242422224422422422222"), n = Un("02222222222222222222202222222222222222222222221422222222222222222222222222222222222Y\\222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222221422222222222222222222222222222222222222Ŀł222222222222222222");
  for (let r = 0; r < t.length; r++) e[t[r]] = n[r];
  return e;
})(), Zy = "container |break-after- all auto avoid avoid-page column left page right|break-before- all auto avoid avoid-page column left page right|break-inside-a uto void void-column void-page|box-decoration- clone slice|box- border content| contents flow-root hidden table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row table-row-group| not-sr-only sr-only|float- end left none right start|clear- both end left none right start|isolat e ion-auto|overflow- auto clip hidden scroll visible|overflow-x- auto clip hidden scroll visible|overflow-y- auto clip hidden scroll visible|overscroll- auto contain none|overscroll-x- auto contain none|overscroll-y- auto contain none| absolute fixed relative static sticky| collapse invisible visible|justify- around baseline between center center-safe end end-safe evenly normal start stretch|justify-items- center center-safe end end-safe normal start stretch|justify-self- auto center center-safe end end-safe start stretch|items- baseline baseline-last center center-safe end end-safe start stretch|self- auto baseline baseline-last center center-safe end end-safe start stretch|place-content- around baseline between center center-safe end end-safe evenly start stretch|place-items- baseline center center-safe end end-safe start stretch|place-self- auto center center-safe end end-safe start stretch| antialiased subpixel-antialiased| italic not-italic|normal-nums |ordinal |slashed-zero | lining-nums oldstyle-nums| proportional-nums tabular-nums| diagonal-fractions stacked-fractions| no-underline overline| capitalize lowercase normal-case uppercase|truncate |whitespace- break-spaces normal nowrap pre pre-line pre-wrap|break- all keep normal words|wrap- anywhere break-word normal|hyphens- auto manual none|mix-blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay plus-darker plus-lighter saturation screen soft-light|table- auto fixed|caption- bottom top|backface- hidden visible|appearance- auto none|scheme- dark light light-dark normal only-dark only-light|field-sizing- content fixed|pointer-events- auto none|resize  -none -x -y|snap- align-none center end start|snap- always normal|snap- both none x y|snap- mandatory proximity|touch- auto manipulation none|touch-pan- left right x|touch-pan- down up y|touch-pinch-zoom |select- all auto none text|forced-color-adjust- auto none| normal size| baseline bottom middle sub super text-bottom text-top top| bounce none ping pulse spin| auto square video| auto fr max min px|none | auto full px| fixed local scroll|clip- border content padding text|origin- border content padding| bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| no-repeat repeat repeat-round repeat-space repeat-x repeat-y| auto contain cover|blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay saturation screen soft-light|to- b bl br l r t tl tr| auto dvh fit full lh lvh max min px screen svh| dashed dotted double hidden none solid| collapse separate|px |auto |full | content none strict| inline-size size|layout |paint |style | around baseline between center center-safe end end-safe evenly normal start stretch| alias all-scroll auto cell col-resize context-menu copy crosshair default e-resize ew-resize grab grabbing help move n-resize ne-resize nesw-resize no-drop none not-allowed ns-resize nw-resize nwse-resize pointer progress row-resize s-resize se-resize sw-resize text vertical-text w-resize wait zoom-in zoom-out| dashed dotted double solid wavy| auto from-font|reverse |initial | in in-out initial linear out| col col-reverse row row-reverse| nowrap wrap wrap-reverse| auto initial none| black bold extrabold extralight light medium normal semibold thin| condensed expanded extra-condensed extra-expanded normal semi-condensed semi-expanded ultra-condensed ultra-expanded|flow- col col-dense dense row row-dense| none subgrid| auto dvh dvw fit full lh lvh lvw max min px screen svh svw| block flex grid table| auto dvw fit full lvw max min px screen svw| loose none normal px relaxed snug tight|through |item | inside outside| decimal disc none| auto px| clip-border clip-content clip-fill clip-padding clip-stroke clip-view no-clip| add exclude intersect subtract| alpha luminance match|origin- border content fill padding stroke view|type- alpha luminance| circle ellipse| closest-corner closest-side farthest-corner farthest-side|at- bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| dvh fit full lh lvh max min none px screen svh| auto dvh dvw fit full lh lvh lvw max min none px screen svh svw| dvw fit full lvw max min none px screen svw| auto dvh dvw fit full lvh lvw max min none prose px svh svw| auto dvh dvw fit full lvh lvw max min none px screen svh svw| contain cover fill none scale-down| first last none| distant dramatic midrange near none normal|inset | full none|3d | auto smooth|gutter- auto both stable| auto none thin| inner none| auto dvh dvw fit full lvh lvw max min px svh svw|base | center end justify left right start| clip ellipsis| balance nowrap pretty wrap| normal tight tighter wide wider widest| cpu gpu none| 3d flat| all colors none opacity shadow transform| discrete normal| full px| auto dvh dvw fit full lvh lvw max min px screen svh svw| auto contents scroll transform".split("|").map((e) => {
  const t = e.split(" "), n = t.shift();
  for (let r = 0; r < t.length; r++) t[r] = n + t[r];
  return t;
}), Gu = Un("0000000000000000000000000000000000000000000000000000000000000262242:6@200000006:240B428:4422400002046044222426220026642642462026224222824220022400000000\\00N222422242222222224062242222222422226264222422222222222222442804222422222222222222222222220<4<0204260002444020204224422"), e2 = Un("ɠ222222222222222222222222222222222222222222222222222222222222˕4222226>6ʰ22ʷʺʷʺʷ42ʴ2ʓ22>621422ɶ222ɹɼɷɺɷɺ22ɱ42222ɨ2ɧ26622ɘɓ244ƸƵ222]d24242ǖǓƚÄȫ2263ȨȥȨ2222222ǣ222222222222222222ǂƽ2ƾƵ2222222422222ƜƑ22222222222222222222144Ŧţ22Ţş222222222222222222222ĸ2ı68ĦģĦɡŰ4Ġ«®ĝ822ĔđĔ2ē2222622"), t2 = Un("02222222222222222222222222222222222222222222222222222222222222222202021422222222CF2200GJ021042222WZ222IL0ad2c10h2222U00X202[^2w0000120zy|}22:22z22222222222G000qOVI00000{2<40000@00000G¦§000ª00000000000000021K¬«00®000000000000000000000222HGH_1¸222½2¾2222ÇÊ000­°2±"), Md = /* @__PURE__ */ new Int32Array(987), Dd = /* @__PURE__ */ new Int32Array(987), Rd = /* @__PURE__ */ new Int32Array(987);
let Rl = "";
const kl = /* @__PURE__ */ new Int32Array(1022);
{
  const e = /* @__PURE__ */ new Map();
  let t = 0, n = 0;
  for (let r = 0; r < Gu.length; r++) for (const o of Zy[t2[r]]) {
    let i = e.get(o);
    i === void 0 && (i = t++, e.set(o, i), kl[i * 2] = Rl.length, kl[i * 2 + 1] = o.length, Rl += o), Md[n] = Gu[r], Dd[n] = e2[r], Rd[n] = i, n++;
  }
}
const n2 = Un("0b2N:222@R>F@286¦2@H2D266226FB22B2>BD\\6N22222Z222D222p"), r2 = hs(nn("1::24444432:442:44:44>222222:44:4421322511111311111114")), o2 = Un("24A;33N=C@H4A;33N=C@<27;83:;8393NQ:3NQʰ222ˉºŴŽ2R2=18cƴÅŇ=cĞÛC1ƈǝȈ:ħ25=11D3A@4=<1;1DEr25;11B3?<6;:371BCn9@7=<8192>2E121@9@EHE@9>2T25511<398454131<=V25511<398454131<=ƧNž2Đå242L222290000f22500ɛ000ǘ222"), i2 = nn("ĳ"), s2 = nn(""), l2 = nn("1"), a2 = "* ** after backdrop before details-content file first-letter first-line marker placeholder selection";
var u2 = {
  GROUP_COUNT: Hy,
  customValidatorNames: Vy,
  edgeStart: sr,
  labelStart: zy,
  labelText: Uy,
  edgeTarget: Wy,
  nodeGroup: Ky,
  nodeVlist: Qy,
  vlistPat: Gy,
  vlistOps: Xy,
  vlistRef: Yy,
  vlistGroup: Jy,
  litAnchor: Md,
  litGroup: Dd,
  litPool: Rd,
  poolOffsets: kl,
  poolText: Rl,
  adjGid: n2,
  adjStart: r2,
  adjTgt: o2,
  patGid: i2,
  patTgt: s2,
  postfixLookupGroups: l2,
  orderSensitiveModifiers: a2
};
const c2 = "line" in /* @__PURE__ */ new Error(), $t = -1, nr = -1, Zs = (e, t, n) => {
  let r = 2166136261;
  for (let o = t; o < n; o++) r = Math.imul(r ^ e.charCodeAt(o), 16777619);
  return r;
}, vi = (e, t, n) => {
  const r = n - t;
  let o = Math.imul(r, 2654435761) ^ e.charCodeAt(t);
  if (r > 3) {
    const i = r >> 2, s = r >> 1;
    o = Math.imul(o ^ e.charCodeAt(t + 1) << 8 ^ e.charCodeAt(t + 2) << 16 ^ e.charCodeAt(t + i), 2246822507), o = Math.imul(o ^ e.charCodeAt(t + s) << 8 ^ e.charCodeAt(t + s + i) << 16 ^ e.charCodeAt(n - 3), 3266489909), o ^= e.charCodeAt(n - 2) << 8 ^ e.charCodeAt(n - 1) << 16;
    for (let l = t + 3, a = n - 4; l < t + 8 && l < a; l++, a--) o = Math.imul(o ^ e.charCodeAt(l) ^ e.charCodeAt(a) << 8, 16777619);
  }
  return o ^ o >>> 15 | 0;
}, f2 = (e, t, n = {}) => {
  const { GROUP_COUNT: r, edgeStart: o, labelStart: i, labelText: s, edgeTarget: l, nodeGroup: a, nodeVlist: c, vlistPat: u, vlistOps: f, vlistRef: d, vlistGroup: p, litAnchor: h, litGroup: g, litPool: v, poolOffsets: y, poolText: w, adjGid: x, adjStart: b, adjTgt: E, patGid: F, patTgt: S, postfixLookupGroups: T, customValidatorNames: R, orderSensitiveModifiers: V } = e, U = new Int32Array(r).fill(-1);
  for (let A = 0; A < x.length; A++) U[x[A]] = A;
  let I = 0;
  for (let A = 0; A + 1 < b.length; A++) {
    const k = b[A + 1] - b[A];
    k > I && (I = k);
  }
  let G = 32;
  for (; G < 2 * (1 + I + F.length); ) G <<= 1;
  const ee = new Int32Array(d.length + 1);
  for (let A = 0; A < d.length; A++) ee[A + 1] = ee[A] + u[d[A] + 1] - u[d[A]];
  const we = new Uint8Array(r);
  for (let A = 0; A < T.length; A++) we[T[A]] = 1;
  const fe = o.length - 1, de = new Uint8Array(fe);
  let le = 0, Be = !0;
  for (let A = 0; A < h.length; A++) {
    de[h[A]] = 1;
    const k = y[v[A] * 2 + 1];
    k > le && (le = k);
    const L = w.charCodeAt(y[v[A] * 2]);
    (L === 91 || L === 40) && (Be = !1);
  }
  let he = 1;
  for (; he < h.length * 2; ) he <<= 1;
  const qe = new Int32Array(he).fill(-1);
  for (let A = 0; A < h.length; A++) {
    const k = y[v[A] * 2];
    let L = (Zs(w, k, k + y[v[A] * 2 + 1]) ^ Math.imul(h[A], 2654435761) | 0) & he - 1;
    for (; qe[L] !== -1; ) L = L + 1 & he - 1;
    qe[L] = A;
  }
  const B = (A, k, L, Q) => {
    let me = (Zs(k, L, Q) ^ Math.imul(A, 2654435761) | 0) & he - 1;
    const ue = Q - L;
    for (; ; ) {
      const xe = qe[me];
      if (xe === -1) return -1;
      if (h[xe] === A && y[v[xe] * 2 + 1] === ue) {
        const je = y[v[xe] * 2];
        let Pe = !0;
        for (let ne = 0; ne < ue; ne++) if (w.charCodeAt(je + ne) !== k.charCodeAt(L + ne)) {
          Pe = !1;
          break;
        }
        if (Pe) return g[xe];
      }
      me = me + 1 & he - 1;
    }
  }, W = n.cacheSize ?? 8192, ae = n.prefix ?? e.prefix ?? "", Ne = ae === "" ? "" : ae + ":", Ge = Ne.length, On = (R ?? []).map((A) => {
    throw new Error("cn: missing validator " + A);
  }), rn = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, Tt = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/, Xr = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, m = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;
  let _ = 0, O = -1, q = -1, P = -1, D = -1;
  const H = (A) => A >= 97 && A <= 122 || A >= 65 && A <= 90 || A >= 48 && A <= 57 || A === 95, j = (A) => /\s/.test(String.fromCharCode(A)), $ = (A, k, L) => {
    if (_ = 0, O = -1, L - k < 3) return;
    const Q = A.charCodeAt(k), me = A.charCodeAt(L - 1);
    if (Q === 91 && me === 93) _ = 1;
    else if (Q === 40 && me === 41) _ = 2;
    else return;
    P = k + 1, D = L - 1;
    let ue = k + 1;
    if (H(A.charCodeAt(ue))) {
      for (ue++; ue < L - 1; ) {
        const xe = A.charCodeAt(ue);
        if (!H(xe) && xe !== 45) break;
        ue++;
      }
      ue < L - 2 && A.charCodeAt(ue) === 58 && (O = k + 1, q = ue, P = ue + 1);
    }
  }, M = (A, k, L, Q) => {
    if (L - k !== Q.length) return !1;
    for (let me = 0; me < Q.length; me++) if (A.charCodeAt(k + me) !== Q.charCodeAt(me)) return !1;
    return !0;
  }, X = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, z = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Y = (A) => !!A && !Number.isNaN(Number(A)), te = (A, k, L) => {
    if (L - k < 11 || !M(A, k, k + 10, "@container")) return !1;
    if (A.charCodeAt(k + 10) === 47) return L - k >= 12;
    const Q = A.charCodeAt(k + 11);
    return Q === 115 && L - k >= 17 && M(A, k + 10, k + 16, "-size/") || Q === 110 && L - k >= 19 && M(A, k + 10, k + 18, "-normal/");
  }, ye = [
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    2,
    2,
    2
  ], Oe = "length|number|number weight|family-name|position percentage|length size bg-size|image url|shadow|length|family-name|position percentage|length size bg-size|image url|shadow|number weight".split("|").map((A) => A.split(" ")), Ee = [
    2,
    3,
    1,
    0,
    0,
    0,
    4,
    5,
    0,
    0,
    0,
    0,
    0,
    1,
    1
  ], $e = (A, k, L, Q) => {
    if (A >= 10) {
      if (A >= 25) return On[A - 25](k.slice(L, Q));
      const me = A - 10;
      if (_ !== ye[me]) return !1;
      if (O >= 0) {
        for (const ue of Oe[me]) if (M(k, O, q, ue)) return !0;
        return !1;
      }
      switch (Ee[me]) {
        case 0:
          return !1;
        case 1:
          return !0;
        case 2: {
          const ue = k.slice(P, D);
          return rn.test(ue) && !Tt.test(ue);
        }
        case 3:
          return Y(k.slice(P, D));
        case 4:
          return m.test(k.slice(P, D));
        default:
          return Xr.test(k.slice(P, D));
      }
    }
    switch (A) {
      case 0:
        return !0;
      case 1:
        return _ === 0;
      case 2:
        return _ === 1;
      case 3:
        return _ === 2;
      case 4:
        return X.test(k.slice(L, Q));
      case 5:
        return Y(k.slice(L, Q));
      case 6: {
        const me = k.slice(L, Q);
        return !!me && Number.isInteger(Number(me));
      }
      case 7:
        return Q > L && k.charCodeAt(Q - 1) === 37 && Y(k.slice(L, Q - 1));
      case 8:
        return z.test(k.slice(L, Q));
      default:
        return te(k, L, Q);
    }
  }, We = new Set(typeof V == "string" ? V.split(" ") : V), ct = (A, k, L, Q, me, ue) => {
    const xe = Zs(k, L, Q) ^ (me ? 2654435769 : 0) | 0;
    let je = A.get(xe);
    if (je !== void 0) e: for (let ve = 0; ve < je.length; ve++) {
      const Ae = je[ve];
      if (!(Ae.imp !== me || Ae.k.length !== Q - L)) {
        for (let Ke = 0; Ke < Ae.k.length; Ke++) if (Ae.k.charCodeAt(Ke) !== k.charCodeAt(L + Ke)) continue e;
        return Ae.id;
      }
    }
    else A.set(xe, je = []);
    const Pe = k.slice(L, Q), ne = ue(Pe);
    return je.push({
      k: Pe,
      imp: me,
      id: ne
    }), ne;
  };
  let ft = /* @__PURE__ */ new Map(), gt = /* @__PURE__ */ new Map(), Gn = 2;
  const rt = 4096, wt = (A, k) => {
    const L = [];
    let Q = 0, me = 0, ue = 0;
    for (let ne = 0; ne < A.length; ne++) {
      const ve = A.charCodeAt(ne);
      Q === 0 && me === 0 && ve === 58 ? (L.push(A.slice(ue, ne)), ue = ne + 1) : ve === 91 ? Q++ : ve === 93 ? Q-- : ve === 40 ? me++ : ve === 41 && me--;
    }
    L.push(A.slice(ue));
    let xe = L[0];
    if (L.length > 1) {
      const ne = [];
      let ve = [];
      for (const Ae of L) Ae.charCodeAt(0) === 91 || We.has(Ae) ? (ve.length && (ne.push(...ve.sort()), ve = []), ne.push(Ae)) : ve.push(Ae);
      ve.length && ne.push(...ve.sort()), xe = ne.join(":");
    }
    const je = k ? xe + " !" : xe;
    let Pe = gt.get(je);
    return Pe === void 0 && gt.set(je, Pe = Gn++), Pe;
  };
  let Yr = /* @__PURE__ */ new Map(), Xn = r;
  const $d = r + 4096, jd = () => Xn++, va = 2097152, Jr = 8192, gs = new Int32Array(Jr), on = new Array(Jr).fill(null), ya = new Int32Array(Jr), ba = new Int32Array(Jr), wa = new Uint8Array(Jr);
  let _a = 0;
  const xa = (A, k, L, Q, me, ue, xe, je) => {
    let Pe = A;
    if (on[A] !== null)
      if (on[A | 1] === null) Pe = A | 1;
      else if ((_a++ & 3) === 0) Pe = A | _a >> 2 & 1;
      else return;
    on[Pe] = k.slice(L, Q), gs[Pe] = me, ya[Pe] = ue, ba[Pe] = xe, wa[Pe] = je;
  }, Ca = () => on.fill(null);
  let Pt = 256, Uo = [
    new Int32Array(Pt),
    new Int32Array(Pt),
    new Int32Array(Pt),
    new Int32Array(Pt)
  ], [wr, _r, xr, Wo] = Uo, Qr = new Uint8Array(Pt), Cr = new Uint8Array(Pt);
  const Hd = () => {
    Pt *= 2, Uo = Uo.map((k) => {
      const L = new Int32Array(Pt);
      return L.set(k), L;
    }), [wr, _r, xr, Wo] = Uo;
    const A = new Uint8Array(Pt);
    A.set(Qr), Qr = A, Cr = new Uint8Array(Pt);
  };
  let Ar = 64, Zr = new Int32Array(Ar), eo = new Int32Array(Ar);
  const ms = new Int32Array(r);
  let Tn = 2048, Aa = 21, vs = new Float64Array(Tn), Ko = new Int32Array(Tn), Pn = 0;
  const ys = (A, k) => {
    if (A === 0 && k < r)
      return ms[k] === Pn ? 1 : (ms[k] = Pn, 0);
    const L = A * 2097152 + k + 1;
    let Q = Math.imul(L, 2654435761) >>> Aa;
    for (; Ko[Q] === Pn; ) {
      if (vs[Q] === L) return 1;
      Q = Q + 1 & Tn - 1;
    }
    return vs[Q] = L, Ko[Q] = Pn, 0;
  }, Go = (A, k, L, Q, me) => {
    if (L - k >= 2 && A.charCodeAt(k) === 91 && A.charCodeAt(L - 1) === 93) {
      let ue = -1;
      for (let xe = k + 1; xe < L - 1; xe++) if (A.charCodeAt(xe) === 58) {
        ue = xe;
        break;
      }
      return ue === -1 || ue === k + 1 ? $t : ct(Yr, A, k + 1, ue, 0, jd);
    }
    if (Q >= 0 && a[Q] >= 0) return a[Q];
    for (let ue = me - 1; ue >= 0; ue--) {
      const xe = eo[ue];
      if (xe > L) continue;
      const je = Zr[ue], Pe = L - xe;
      if (de[je] === 1 && Pe > 0 && Pe <= le) {
        const Xe = A.charCodeAt(xe);
        if (Be === !1 || Xe !== 91 && Xe !== 40) {
          const Mn = B(je, A, xe, L);
          if (Mn >= 0) return Mn;
        }
      }
      const ne = c[je];
      if (ne < 0) continue;
      const ve = d[ne], Ae = u[ve], Ke = u[ve + 1];
      if (Ae === Ke) continue;
      $(A, xe, L);
      const ot = ee[ne] - Ae;
      for (let Xe = Ae; Xe < Ke; Xe++) if ($e(f[Xe], A, xe, L)) return p[ot + Xe];
    }
    return $t;
  }, Xo = (A) => {
    const k = A.length;
    let L = 0, Q = 0, me = !1;
    (Gn > rt || ft.size > rt) && (ft = /* @__PURE__ */ new Map(), gt = /* @__PURE__ */ new Map(), Gn = 2, Ca()), Xn > $d && (Yr = /* @__PURE__ */ new Map(), Xn = r, Ca());
    let ue = 0;
    for (; ue < k; ) {
      let ne = A.charCodeAt(ue);
      if (ne === 32 || ne >= 9 && ne <= 13 || ne >= 160 && j(ne)) {
        ne !== 32 && (me = !0), ue++;
        continue;
      }
      const ve = ue;
      let Ae = 0;
      for (; ue < k; ) {
        if (ne = A.charCodeAt(ue), ne <= 32) {
          if (ne === 32) break;
          if (ne >= 9 && ne <= 13) {
            me = !0;
            break;
          }
        } else if (ne >= 160 && j(ne)) {
          me = !0;
          break;
        }
        Ae = Math.imul(Ae ^ ne, 16777619), ue++;
      }
      const Ke = ue, ot = Ke - ve;
      L === Pt && Hd();
      const Xe = L++;
      wr[Xe] = ve, _r[Xe] = Ke, Q += ot, Ae ^= Math.imul(ot, 2654435761);
      const Mn = Ae ^ Ae >>> 15 | 0, Ft = Mn & 8190;
      {
        let Me = -1;
        if (gs[Ft] === Mn && on[Ft] !== null && on[Ft].length === ot ? Me = Ft : gs[Ft | 1] === Mn && on[Ft | 1] !== null && on[Ft | 1].length === ot && (Me = Ft | 1), Me >= 0) {
          const Mt = on[Me];
          let ln = !0;
          for (let an = 0; an < ot; an++) if (Mt.charCodeAt(an) !== A.charCodeAt(ve + an)) {
            ln = !1;
            break;
          }
          if (ln) {
            xr[Xe] = ya[Me], Wo[Xe] = ba[Me], Qr[Xe] = wa[Me];
            continue;
          }
        }
      }
      let Er = ve;
      if (Ge !== 0) {
        if (Ke - ve <= Ge || !A.startsWith(Ne, ve)) {
          xr[Xe] = $t, xa(Ft, A, ve, Ke, Mn, $t, 0, 0);
          continue;
        }
        Er = ve + Ge;
      }
      let ws = 0, _s = 0, ro = -1, xs = -1;
      for (let Me = Er; Me < Ke; Me++) {
        const Mt = A.charCodeAt(Me);
        if (ws === 0 && _s === 0) {
          if (Mt === 58) {
            ro = Me;
            continue;
          }
          if (Mt === 47) {
            xs = Me;
            continue;
          }
        }
        Mt === 91 ? ws++ : Mt === 93 ? ws-- : Mt === 40 ? _s++ : Mt === 41 && _s--;
      }
      const Oa = ro >= Er ? ro + 1 : Er;
      let _t = Oa, xt = Ke, oo = !1, Ta = 0;
      xt > _t && A.charCodeAt(xt - 1) === 33 ? (oo = !0, xt--) : xt > _t && A.charCodeAt(_t) === 33 && (oo = !0, _t++, Ta = 1);
      let Yn = -1;
      xs > Oa && (Yn = xs + Ta, Yn >= xt && (Yn = -1));
      let Cs = _t;
      xt - _t > 1 && A.charCodeAt(_t) === 45 && (Cs = _t + 1);
      let qt = 0, Dn = 0, Or = 0, Pa = -1, Bt = 0;
      (c[0] >= 0 || de[0] === 1) && (Zr[0] = 0, eo[0] = Cs, Bt = 1);
      let As = nr, Ss = 0;
      for (let Me = Cs; Me < xt; Me++)
        if (Me === Yn && (As = Dn < Or ? nr : qt, Ss = Bt), qt !== nr) {
          const Mt = A.charCodeAt(Me);
          let ln = -1;
          if (Dn < Or)
            s.charCodeAt(Dn) === Mt ? (Dn++, Dn === Or && (ln = qt = Pa)) : qt = nr;
          else {
            const an = o[qt], ei = o[qt + 1];
            let Ps = nr;
            for (let Jn = an; Jn < ei; Jn++) {
              const Is = i[Jn];
              if (s.charCodeAt(Is) === Mt) {
                i[Jn + 1] - Is === 1 ? ln = Ps = l[Jn] : (Dn = Is + 1, Or = i[Jn + 1], Pa = l[Jn], Ps = qt);
                break;
              }
            }
            qt = Ps;
          }
          if (ln >= 0 && (c[ln] >= 0 || de[ln] === 1) && Me + 1 < xt && A.charCodeAt(Me + 1) === 45) {
            if (Bt === Ar) {
              Ar *= 2;
              const an = new Int32Array(Ar);
              an.set(Zr), Zr = an;
              const ei = new Int32Array(Ar);
              ei.set(eo), eo = ei;
            }
            Zr[Bt] = ln, eo[Bt] = Me + 2, Bt++;
          }
        }
      Yn === xt && (As = Dn < Or ? nr : qt, Ss = Bt);
      const Es = Dn < Or ? nr : qt;
      let Ct, Zo = !1;
      if (Yn >= 0)
        if (Zo = !0, Ct = Go(A, _t, Yn, As, Ss), Ct !== $t && Ct < r && we[Ct]) {
          const Me = Go(A, _t, xt, Es, Bt);
          Me !== $t && Me !== Ct && (Ct = Me, Zo = !1);
        } else Ct === $t && (Ct = Go(A, _t, xt, Es, Bt), Zo = !1);
      else Ct = Go(A, _t, xt, Es, Bt);
      let Os = 0, Ts = 0;
      Ct === $t ? xr[Xe] = $t : (Ts = Zo ? 1 : 0, Os = Er >= ro ? oo ? 1 : 0 : ct(ft, A, Er, ro, oo ? 1 : 0, (Me) => wt(Me, oo)), xr[Xe] = Ct, Qr[Xe] = Ts, Wo[Xe] = Os), xa(Ft, A, ve, Ke, Mn, Ct, Os, Ts);
    }
    if (L === 0) return "";
    if (L === 1) return wr[0] === 0 && _r[0] === k ? A : A.slice(wr[0], _r[0]);
    if (L * G > Tn) {
      for (; L * G > Tn; )
        Tn <<= 1, Aa--;
      vs = new Float64Array(Tn), Ko = new Int32Array(Tn);
    }
    if (Gn >= va || Xn >= va) throw new Error("cn: too many distinct classes in one merge");
    Pn = Pn + 1 | 0, Pn === 0 && (ms.fill(0), Ko.fill(0), Pn = 1);
    let xe = !1;
    for (let ne = L - 1; ne >= 0; ne--) {
      const ve = xr[ne];
      if (ve === $t) {
        Cr[ne] = 1;
        continue;
      }
      const Ae = Wo[ne];
      if (ys(Ae, ve) === 1) {
        Cr[ne] = 0, xe = !0;
        continue;
      }
      if (Cr[ne] = 1, ve < r) {
        const Ke = U[ve];
        if (Ke >= 0) for (let ot = b[Ke]; ot < b[Ke + 1]; ot++) ys(Ae, E[ot]);
        if (Qr[ne] & 1)
          for (let ot = 0; ot < F.length; ot++) F[ot] === ve && ys(Ae, S[ot]);
      }
    }
    if (!xe && !me && k === Q + L - 1) return A;
    let je = "", Pe = 0;
    for (; Pe < L; ) {
      if (!Cr[Pe]) {
        Pe++;
        continue;
      }
      const ne = wr[Pe];
      let ve = _r[Pe], Ae = Pe + 1;
      for (; Ae < L && Cr[Ae] && wr[Ae] === ve + 1 && A.charCodeAt(ve) === 32; )
        ve = _r[Ae], Ae++;
      je.length > 0 && (je += " "), je += A.slice(ne, ve), Pe = Ae;
    }
    return je;
  }, In = 16384, sn = new Int32Array(In * 2);
  let Yo = 0, It = 1, to = /* @__PURE__ */ Object.create(null), Sa = /* @__PURE__ */ Object.create(null), Sr = /* @__PURE__ */ new Map(), Ea = /* @__PURE__ */ new Map(), Jo = 0, Qo = 0;
  const no = () => {
    Yo ^= In, It = It + 1 | 0, Qo = 0;
  }, Vd = (A) => {
    let k = to[A];
    if (k !== void 0) return k;
    const L = vi(A, 0, A.length), Q = (L & 16383) + Yo, me = sn[Q] === (L ^ It) || sn[Q ^ In] === (L ^ It - 1);
    return me && (k = Sa[A], k !== void 0) ? (to[A] = k, k) : (k = Xo(A), me ? (to[A] = k, ++Jo > W && (Jo = 0, Sa = to, to = /* @__PURE__ */ Object.create(null), no())) : (sn[Q] = L ^ It, ++Qo > In && no()), k);
  }, zd = (A) => {
    let k = Sr.get(A);
    if (k !== void 0) return k;
    const L = vi(A, 0, A.length), Q = (L & 16383) + Yo, me = sn[Q] === (L ^ It) || sn[Q ^ In] === (L ^ It - 1);
    return me && (k = Ea.get(A), k !== void 0) ? (Sr.set(A, k), k) : (k = Xo(A), me ? (Sr.set(A, k), ++Jo > W && (Jo = 0, Ea = Sr, Sr = /* @__PURE__ */ new Map(), no())) : (sn[Q] = L ^ It, ++Qo > In && no()), k);
  }, Ud = (A) => {
    const k = vi(A, 0, A.length), L = (k & 16383) + Yo;
    return sn[L] === (k ^ It) || sn[L ^ In] === (k ^ It - 1) ? !0 : (sn[L] = k ^ It, ++Qo > In && no(), !1);
  }, bs = W === 0 ? Xo : c2 ? (A) => {
    const k = Sr.get(A);
    return k !== void 0 ? k : zd(A);
  } : Vd;
  return {
    merge: function() {
      return arguments.length === 1 && typeof arguments[0] == "string" ? bs(arguments[0]) : bs(p2.apply(null, arguments));
    },
    mergeString: bs,
    seenBefore: W === 0 ? () => !1 : Ud,
    mergeUncached: Xo
  };
}, $i = (e, t) => {
  if (!e) return "";
  if (typeof e == "string") return e;
  let n = "";
  if (typeof e.length == "number" && (!t || Array.isArray(e))) {
    const r = e;
    for (let o = 0; o < r.length; o++) {
      const i = r[o];
      if (!i) continue;
      const s = typeof i == "string" ? i : $i(i, t);
      s && (n && (n += " "), n += s);
    }
    return n;
  }
  if (t) {
    if (typeof e == "number") return "" + e;
    if (typeof e == "object")
      for (const r in e) e[r] && (n && (n += " "), n += r);
  }
  return n;
}, d2 = (e, t) => {
  let n = "";
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    if (!o) continue;
    const i = typeof o == "string" ? o : $i(o, t);
    i && (n && (n += " "), n += i);
  }
  return n;
}, p2 = function() {
  return d2(arguments, !1);
}, h2 = 256, Xu = 16, g2 = 1024, el = 4096, m2 = (e, t) => {
  const n = t === void 0 ? () => !0 : t.seenBefore, r = t === void 0 ? e : t.mergeUncached;
  let o = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), s = 0, l = null, a = null, c = [], u = [], f = 0;
  const d = (y, w, x) => {
    a === null && (a = new Array(el).fill(""), c = new Array(el).fill(""), u = new Array(el).fill(""));
    const b = vi(y, 0, y.length) & 4094;
    if (a[b] === y && c[b] === w) return u[b];
    if (a[b | 1] === y && c[b | 1] === w) return u[b | 1];
    const E = e(x ? w + " " + y : y), F = a[b] === "" ? b : b | (a[b | 1] === "" ? 1 : f++ & 1);
    return a[F] = y, c[F] = w, u[F] = E, E;
  }, p = (y, w, x, b) => {
    let E = 0;
    if (w) {
      if (w !== y.a0) return !1;
      E = 1;
    }
    if (x) {
      if (x !== (E === 0 ? y.a0 : y.a1)) return !1;
      E++;
    }
    if (b) {
      if (b !== (E === 0 ? y.a0 : E === 1 ? y.a1 : y.a2)) return !1;
      E++;
    }
    return E === y.t;
  }, h = (y, w) => {
    const x = y.a;
    let b = 0;
    for (let E = 0; E < w.length; E++) {
      const F = w[E];
      if (F) {
        if (F !== x[b]) return !1;
        b++;
      }
    }
    return b === y.t;
  }, g = (y, w) => {
    const x = y.length, b = l === null ? null : l.n;
    if (!w) {
      if (b !== null && h(b, y))
        return l = b, b.r;
      if (l !== null && l !== b && h(l, y)) return l.r;
    }
    let E = "", F = -1, S = 0, T = !1;
    for (let U = 0; U < x; U++) {
      let I = y[U];
      if (I) {
        if (typeof I != "string") {
          if (I = y[U] = $i(I, !0), !I) continue;
          T = !0;
        }
        F < 0 && (E = I, F = U), S++;
      }
    }
    if (S === 0) return "";
    if (S === 1) return e(E);
    if (T) {
      if (b !== null && h(b, y))
        return l = b, b.r;
      if (l !== null && l !== b && h(l, y)) return l.r;
    }
    let R = o.get(E);
    R === void 0 && (R = i.get(E), R !== void 0 && o.set(E, R));
    let V = null;
    if (R !== void 0) {
      if (R.skip > 0) {
        R.skip--, l = null;
        let I = E;
        for (let G = F + 1; G < x; G++) {
          const ee = y[G];
          ee && (I += " " + ee);
        }
        return d(I, "", !1);
      }
      const U = R.e;
      e: for (let I = 0; I < U.length; I++) {
        const G = U[I];
        if (G.t !== S) continue;
        const ee = G.a;
        let we = 1;
        for (let fe = F + 1; fe < x; fe++) {
          const de = y[fe];
          if (de && de !== ee[we++]) continue e;
        }
        V = G;
        break;
      }
      V !== null && (R.miss = 0);
    }
    if (V === null) {
      let U = E;
      const I = [E];
      for (let ee = F + 1; ee < x; ee++) {
        const we = y[ee];
        we && (U += " " + we, I.push(we));
      }
      if (!n(U)) return r(U);
      V = {
        r: e(U),
        t: I.length,
        a0: I[0],
        a1: I[1],
        a2: I[2] ?? "",
        a: I,
        n: null
      }, R === void 0 ? o.set(E, R = {
        e: [],
        miss: 0,
        skip: 0,
        at: 0
      }) : ++R.miss > Xu && (R.miss = Xu, R.skip = g2, R.e.length = 0, R.at = 0);
      const G = R.e;
      G.length < h2 ? G.push(V) : (G[R.at] = V, R.at = R.at + 1 & 255), ++s > 1e3 && (s = 0, i = o, o = /* @__PURE__ */ new Map());
    }
    return l !== null && l !== V && (l.n = V), l = V, V.r;
  }, v = (y) => Array.isArray(y) ? g(y.slice(), !1) : e($i(y, !0));
  return function(y, w, x) {
    const b = arguments.length;
    if ((b | 1) === 3) {
      const S = l;
      if (S !== null) {
        const T = S.n;
        if (T !== null && p(T, y, w, x))
          return l = T, T.r;
        if (S !== T && p(S, y, w, x)) return S.r;
      }
      if (b === 2 && typeof w == "string" && w !== "") {
        const T = o.get(y);
        if (T !== void 0 && T.skip > 0)
          return T.skip--, l = null, d(w, y, !0);
      }
      return g([
        y,
        w,
        x
      ], !0);
    }
    if (b === 1) return typeof y == "string" ? e(y) : v(y);
    const E = l;
    if (E !== null) {
      const S = E.n;
      if (S !== null) {
        const T = S.a;
        let R = 0, V = !0;
        for (let U = 0; U < b; U++) {
          const I = arguments[U];
          if (I) {
            if (I !== T[R]) {
              V = !1;
              break;
            }
            R++;
          }
        }
        if (V && R === S.t)
          return l = S, S.r;
      }
      if (E !== S) {
        const T = E.a;
        let R = 0, V = !0;
        for (let U = 0; U < b; U++) {
          const I = arguments[U];
          if (I) {
            if (I !== T[R]) {
              V = !1;
              break;
            }
            R++;
          }
        }
        if (V && R === E.t) return E.r;
      }
    }
    const F = [];
    for (let S = 0; S < b; S++) F.push(arguments[S]);
    return g(F, !0);
  };
}, Yu = /* @__PURE__ */ f2(u2), Vo = /* @__PURE__ */ m2(Yu.mergeString, Yu);
var v2 = /* @__PURE__ */ pe({
  name: "HugeiconsIcon",
  inheritAttrs: !1,
  props: {
    icon: {
      type: Array,
      required: !0
    },
    size: {
      type: [Number, String],
      default: 24,
      validator(e) {
        const t = typeof e == "string" ? parseInt(e, 10) : e;
        return !isNaN(t) && t > 0;
      }
    },
    strokeWidth: {
      type: Number,
      default: void 0
    },
    absoluteStrokeWidth: {
      type: Boolean,
      default: !1
    },
    altIcon: {
      type: Array,
      default: void 0
    },
    showAlt: {
      type: Boolean,
      default: !1
    },
    color: {
      type: String,
      default: "currentColor"
    }
  },
  setup(e) {
    const t = N(() => {
      const i = typeof e.size == "string" ? parseInt(e.size, 10) : e.size;
      return !isNaN(i) && i > 0 ? i : 24;
    }), n = N(() => {
      if (e.strokeWidth !== void 0)
        return e.absoluteStrokeWidth ? e.strokeWidth * 24 / t.value : e.strokeWidth;
    }), r = N(() => e.altIcon && e.showAlt ? e.altIcon : e.icon);
    return {
      computedSize: t,
      calculatedStrokeWidth: n,
      transformAttrs: (i, s) => {
        const l = {};
        for (const [a, c] of Object.entries(i)) {
          const u = a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
          l[u] = c;
        }
        return s !== void 0 && (l["stroke-width"] = s, l.stroke = "currentColor"), l;
      },
      currentIcon: r
    };
  }
}), y2 = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [r, o] of t)
    n[r] = o;
  return n;
};
const b2 = ["width", "height", "color"];
function w2(e, t, n, r, o, i) {
  return Z(), hr("svg", Ie({
    width: e.computedSize,
    height: e.computedSize,
    viewBox: "0 0 24 24",
    xmlns: "http://www.w3.org/2000/svg",
    fill: "none",
    color: e.color
  }, e.$attrs), [
    (Z(!0), hr(
      ze,
      null,
      Kc(e.currentIcon, (s, l) => (Z(), se(
        Gl(s[0]),
        Ie({
          key: l,
          ref_for: !0
        }, e.transformAttrs(s[1], e.calculatedStrokeWidth)),
        null,
        16
        /* FULL_PROPS */
      ))),
      128
      /* KEYED_FRAGMENT */
    ))
  ], 16, b2);
}
var _2 = /* @__PURE__ */ y2(v2, [["render", w2], ["__file", "/Users/mahmudulhasan/Desktop/Projects/Hugeicons/hugeicons-monorepo/packages/vue/src/components/HugeiconsIcon.vue"]]);
const Sb = [
  ["path", { d: "M18.9991 19L5 5.00098", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M19 5L5.00092 18.999", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Eb = [
  ["path", { d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }],
  ["path", { d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "1" }]
], Ob = [
  ["path", { d: "M5 14L8.5 17.5L19 6.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]
];
function x2(e, t, n = {}) {
  let r, o, i, s = !0;
  const l = () => {
    s = !0, i();
  };
  ce(e, l, {
    flush: "sync",
    ...n
  });
  const a = typeof t == "function" ? t : t.get, c = typeof t == "function" ? void 0 : t.set, u = jl((f, d) => (o = f, i = d, {
    get() {
      return s && (r = a(r), s = !1), o(), r;
    },
    set(p) {
      c == null || c(p);
    }
  }));
  return u.trigger = l, u;
}
function kd(e, t) {
  return yr() ? (Hr(e, t), !0) : !1;
}
const tl = /* @__PURE__ */ new WeakMap(), C2 = /* @__NO_SIDE_EFFECTS__ */ (...e) => {
  var t;
  const n = e[0], r = (t = Le()) === null || t === void 0 ? void 0 : t.proxy, o = r ?? yr();
  if (o == null && !qc()) throw new Error("injectLocal must be called in setup");
  return o && tl.has(o) && n in tl.get(o) ? tl.get(o)[n] : gn(...e);
}, Fd = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const A2 = (e) => typeof e < "u", S2 = (e) => e != null, E2 = Object.prototype.toString, O2 = (e) => E2.call(e) === "[object Object]", nl = () => {
};
function T2(e, t = !1, n = "Timeout") {
  return new Promise((r, o) => {
    t ? setTimeout(o, e, n) : setTimeout(r, e);
  });
}
function qd(e) {
  return e;
}
function Ju(e) {
  return e.endsWith("rem") ? Number.parseFloat(e) * 16 : Number.parseFloat(e);
}
function yi(e) {
  return Array.isArray(e) ? e : [e];
}
function P2(e) {
  if (!/* @__PURE__ */ Te(e)) return /* @__PURE__ */ Xt(e);
  const t = new Proxy({}, {
    get(n, r, o) {
      return C(Reflect.get(e.value, r, o));
    },
    set(n, r, o) {
      return /* @__PURE__ */ Te(e.value[r]) && !/* @__PURE__ */ Te(o) ? e.value[r].value = o : e.value[r] = o, !0;
    },
    deleteProperty(n, r) {
      return Reflect.deleteProperty(e.value, r);
    },
    has(n, r) {
      return Reflect.has(e.value, r);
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
  });
  return /* @__PURE__ */ Xt(t);
}
function I2(e) {
  return P2(N(e));
}
function Bd(e, t, n) {
  const r = (s) => typeof s == "symbol" || t.includes(s), o = (s) => (s = typeof s == "symbol" ? s : String(s), !r(s) && e.hasOwnProperty(s));
  let i;
  return new Proxy({}, {
    get(s, l) {
      var a;
      if (r(l)) return;
      if (l === "__v_raw") return n ? void 0 : (a = i) !== null && a !== void 0 ? a : i = Bd(/* @__PURE__ */ kt(e) ? e.__v_raw : e, t, !0);
      if (l === "hasOwnProperty") return o;
      const c = e[l];
      return /* @__PURE__ */ Te(c) ? c.value : c;
    },
    set(s, l, a) {
      if (r(l)) return !0;
      const c = e[l];
      return /* @__PURE__ */ Te(c) && !/* @__PURE__ */ Te(a) ? c.value = a : e[l] = a, !0;
    },
    deleteProperty(s, l) {
      return r(l) || Reflect.deleteProperty(e, l);
    },
    defineProperty(s, l, a) {
      return a.configurable === !1 ? !1 : r(l) || Reflect.defineProperty(e, l, a);
    },
    has(s, l) {
      return !r(l) && l in e;
    },
    ownKeys() {
      return Reflect.ownKeys(e).filter((s) => !r(s));
    },
    getOwnPropertyDescriptor(s, l) {
      if (r(l)) return;
      const a = Reflect.getOwnPropertyDescriptor(e, l);
      return a && (a.configurable = !0), a;
    }
  });
}
function Ld(e, ...t) {
  const n = t.flat(), r = n[0];
  return typeof r != "function" ? Bd(e, n.map((o) => typeof o == "number" ? String(o) : o), !1) : I2(() => Object.fromEntries(Object.entries(/* @__PURE__ */ Yt(e)).filter(([o, i]) => !r(oe(i), o))));
}
function M2(e, t, n) {
  return ce(e, t, {
    ...n,
    immediate: !0
  });
}
function D2(e, t, n) {
  return ce(e, t, {
    ...n,
    once: !0
  });
}
const zo = Fd ? window : void 0, Tb = Fd ? window.document : void 0;
function Co(e) {
  var t;
  const n = oe(e);
  return (t = n == null ? void 0 : n.$el) !== null && t !== void 0 ? t : n;
}
function R2(...e) {
  const t = (r, o, i, s) => (r.addEventListener(o, i, s), () => r.removeEventListener(o, i, s)), n = N(() => {
    const r = yi(oe(e[0])).filter((o) => o != null);
    return r.every((o) => typeof o != "string") ? r : void 0;
  });
  return M2(() => {
    var r, o;
    return [
      (r = (o = n.value) === null || o === void 0 ? void 0 : o.map((i) => Co(i))) !== null && r !== void 0 ? r : [zo].filter((i) => i != null),
      yi(oe(n.value ? e[1] : e[0])),
      yi(C(n.value ? e[2] : e[1])),
      oe(n.value ? e[3] : e[2])
    ];
  }, ([r, o, i, s], l, a) => {
    if (!(r != null && r.length) || !(o != null && o.length) || !(i != null && i.length)) return;
    const c = O2(s) ? { ...s } : s, u = r.flatMap((f) => o.flatMap((d) => i.map((p) => t(f, d, p, c))));
    a(() => {
      u.forEach((f) => f());
    });
  }, { flush: "post" });
}
// @__NO_SIDE_EFFECTS__
function k2() {
  const e = /* @__PURE__ */ nt(!1), t = Le();
  return t && ht(() => {
    e.value = !0;
  }, t), e;
}
// @__NO_SIDE_EFFECTS__
function Nd(e) {
  const t = /* @__PURE__ */ k2();
  return N(() => (t.value, !!e()));
}
const F2 = Symbol("vueuse-ssr-width");
// @__NO_SIDE_EFFECTS__
function q2() {
  const e = qc() ? /* @__PURE__ */ C2(F2, null) : null;
  return typeof e == "number" ? e : void 0;
}
function Pb(e, t = {}) {
  const { window: n = zo, ssrWidth: r = /* @__PURE__ */ q2() } = t, o = /* @__PURE__ */ Nd(() => n && "matchMedia" in n && typeof n.matchMedia == "function"), i = /* @__PURE__ */ nt(typeof r == "number"), s = /* @__PURE__ */ nt(), l = /* @__PURE__ */ nt(!1), a = (c) => {
    l.value = c.matches;
  };
  return _n(() => {
    if (i.value) {
      i.value = !o.value;
      const c = oe(e).split(",");
      l.value = c.some((u) => {
        const f = u.includes("not all"), d = u.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), p = u.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/);
        let h = !!(d || p);
        return d && h && (h = r >= Ju(d[1])), p && h && (h = r <= Ju(p[1])), f ? !h : h;
      });
      return;
    }
    o.value && (s.value = n.matchMedia(oe(e)), l.value = s.value.matches);
  }), R2(s, "change", a, { passive: !0 }), N(() => l.value);
}
function B2(e) {
  return JSON.parse(JSON.stringify(e));
}
function Ib(e) {
  const t = Le(), n = x2(() => null, () => e ? Co(e) : t.proxy.$el);
  return Wn(n.trigger), ht(n.trigger), n;
}
function L2(e, t, n = {}) {
  const { root: r, rootMargin: o, threshold: i = 0, window: s = zo, immediate: l = !0 } = n, a = /* @__PURE__ */ Nd(() => s && "IntersectionObserver" in s), c = N(() => {
    const h = oe(e);
    return yi(h).map(Co).filter(S2);
  });
  let u = nl;
  const f = /* @__PURE__ */ nt(l), d = a.value ? ce(() => [
    c.value,
    Co(r),
    oe(o),
    f.value
  ], ([h, g, v]) => {
    if (u(), !f.value || !h.length) return;
    const y = new IntersectionObserver(t, {
      root: Co(g),
      rootMargin: v,
      threshold: i
    });
    h.forEach((w) => w && y.observe(w)), u = () => {
      y.disconnect(), u = nl;
    };
  }, {
    immediate: l,
    flush: "post"
  }) : nl, p = () => {
    u(), d(), f.value = !1;
  };
  return kd(p), {
    isSupported: a,
    isActive: f,
    pause() {
      u(), f.value = !1;
    },
    resume() {
      f.value = !0;
    },
    stop: p
  };
}
function Mb(e, t = {}) {
  const { window: n = zo, scrollTarget: r, threshold: o = 0, rootMargin: i, once: s = !1, initialValue: l = !1 } = t, a = /* @__PURE__ */ nt(l), c = L2(e, (u) => {
    let f = a.value, d = 0;
    for (const p of u) p.time >= d && (d = p.time, f = p.isIntersecting);
    a.value = f, s && D2(a, () => {
      c.stop();
    });
  }, {
    root: r,
    window: n,
    threshold: o,
    rootMargin: i
  });
  return t.controls ? {
    ...c,
    isVisible: a
  } : a;
}
const Db = /* @__PURE__ */ Object.assign({}, { linear: qd }, {
  easeInSine: [
    0.12,
    0,
    0.39,
    0
  ],
  easeOutSine: [
    0.61,
    1,
    0.88,
    1
  ],
  easeInOutSine: [
    0.37,
    0,
    0.63,
    1
  ],
  easeInQuad: [
    0.11,
    0,
    0.5,
    0
  ],
  easeOutQuad: [
    0.5,
    1,
    0.89,
    1
  ],
  easeInOutQuad: [
    0.45,
    0,
    0.55,
    1
  ],
  easeInCubic: [
    0.32,
    0,
    0.67,
    0
  ],
  easeOutCubic: [
    0.33,
    1,
    0.68,
    1
  ],
  easeInOutCubic: [
    0.65,
    0,
    0.35,
    1
  ],
  easeInQuart: [
    0.5,
    0,
    0.75,
    0
  ],
  easeOutQuart: [
    0.25,
    1,
    0.5,
    1
  ],
  easeInOutQuart: [
    0.76,
    0,
    0.24,
    1
  ],
  easeInQuint: [
    0.64,
    0,
    0.78,
    0
  ],
  easeOutQuint: [
    0.22,
    1,
    0.36,
    1
  ],
  easeInOutQuint: [
    0.83,
    0,
    0.17,
    1
  ],
  easeInExpo: [
    0.7,
    0,
    0.84,
    0
  ],
  easeOutExpo: [
    0.16,
    1,
    0.3,
    1
  ],
  easeInOutExpo: [
    0.87,
    0,
    0.13,
    1
  ],
  easeInCirc: [
    0.55,
    0,
    1,
    0.45
  ],
  easeOutCirc: [
    0,
    0.55,
    0.45,
    1
  ],
  easeInOutCirc: [
    0.85,
    0,
    0.15,
    1
  ],
  easeInBack: [
    0.36,
    0,
    0.66,
    -0.56
  ],
  easeOutBack: [
    0.34,
    1.56,
    0.64,
    1
  ],
  easeInOutBack: [
    0.68,
    -0.6,
    0.32,
    1.6
  ]
});
function N2([e, t, n, r]) {
  const o = (u, f) => 1 - 3 * f + 3 * u, i = (u, f) => 3 * f - 6 * u, s = (u) => 3 * u, l = (u, f, d) => ((o(f, d) * u + i(f, d)) * u + s(f)) * u, a = (u, f, d) => 3 * o(f, d) * u * u + 2 * i(f, d) * u + s(f), c = (u) => {
    let f = u;
    for (let d = 0; d < 4; ++d) {
      const p = a(f, e, n);
      if (p === 0) return f;
      const h = l(f, e, n) - u;
      f -= h / p;
    }
    return f;
  };
  return (u) => e === t && n === r ? u : l(c(u), t, r);
}
function Qu(e, t, n) {
  return e + n * (t - e);
}
function $2(e, t, n) {
  const r = oe(e), o = oe(t);
  if (typeof r == "number" && typeof o == "number") return Qu(r, o, n);
  if (Array.isArray(r) && Array.isArray(o)) return r.map((i, s) => Qu(i, oe(o[s]), n));
  throw new TypeError("Unknown transition type, specify an interpolation function.");
}
function Zu(e) {
  var t;
  return typeof e == "function" ? e : (t = oe(e)) !== null && t !== void 0 ? t : qd;
}
function j2(e, t, n, r = {}) {
  var o;
  const { window: i = zo } = r, s = oe(t), l = oe(n), a = (o = oe(r.duration)) !== null && o !== void 0 ? o : 1e3, c = Date.now(), u = Date.now() + a, f = typeof r.interpolation == "function" ? r.interpolation : $2, d = typeof r.easing < "u" ? Zu(r.easing) : Zu(r.transition), p = typeof d == "function" ? d : N2(d);
  return new Promise((h) => {
    e.value = s;
    const g = () => {
      var v;
      if (!((v = r.abort) === null || v === void 0) && v.call(r)) {
        h();
        return;
      }
      const y = Date.now(), w = p((y - c) / a);
      e.value = f(s, l, w), y < u ? i == null || i.requestAnimationFrame(g) : (e.value = l, h());
    };
    g();
  });
}
function Rb(e, t = {}) {
  let n = 0;
  const r = () => {
    const i = oe(e);
    return typeof t.interpolation > "u" && Array.isArray(i) ? i.map(oe) : i;
  }, o = /* @__PURE__ */ nt(r());
  return ce(r, async (i) => {
    var s, l;
    if (oe(t.disabled)) return;
    const a = ++n;
    t.delay && await T2(oe(t.delay)), a === n && ((s = t.onStarted) === null || s === void 0 || s.call(t), await j2(o, o.value, i, {
      ...t,
      abort: () => {
        var c;
        return a !== n || ((c = t.abort) === null || c === void 0 ? void 0 : c.call(t));
      }
    }), (l = t.onFinished) === null || l === void 0 || l.call(t));
  }, { deep: !0 }), ce(() => oe(t.disabled), (i) => {
    i && (n++, o.value = r());
  }), kd(() => {
    n++;
  }), N(() => oe(t.disabled) ? r() : o.value);
}
// @__NO_SIDE_EFFECTS__
function kb(e, t, n, r = {}) {
  var o, i;
  const { clone: s = !1, passive: l = !1, eventName: a, deep: c = !1, defaultValue: u, shouldEmit: f } = r, d = Le(), p = n || (d == null ? void 0 : d.emit) || (d == null || (o = d.$emit) === null || o === void 0 ? void 0 : o.bind(d)) || (d == null || (i = d.proxy) === null || i === void 0 || (i = i.$emit) === null || i === void 0 ? void 0 : i.bind(d == null ? void 0 : d.proxy));
  let h = a;
  t || (t = "modelValue"), h = h || `update:${t.toString()}`;
  const g = (w) => s ? typeof s == "function" ? s(w) : B2(w) : w, v = () => A2(e[t]) ? g(e[t]) : u, y = (w) => {
    f ? f(w) && p(h, w) : p(h, w);
  };
  if (l) {
    const w = v(), x = /* @__PURE__ */ K(w);
    let b = !1;
    return ce(() => e[t], (E) => {
      b || (b = !0, x.value = g(E), Ze(() => b = !1));
    }), ce(x, (E) => {
      !b && (E !== e[t] || c) && y(E);
    }, { deep: c }), x;
  } else return N({
    get() {
      return v();
    },
    set(w) {
      y(w);
    }
  });
}
const Fb = {
  __name: "Button",
  props: {
    variant: { type: null, required: !1 },
    size: { type: null, required: !1 },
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
    return (n, r) => (Z(), se(C(pt), {
      "data-slot": "button",
      "data-variant": e.variant,
      "data-size": e.size,
      as: e.as,
      "as-child": e.asChild,
      class: vr(C(Vo)(C(H2)({ variant: e.variant, size: e.size }), t.class))
    }, {
      default: ie(() => [
        ge(n.$slots, "default")
      ]),
      _: 3
    }, 8, ["data-variant", "data-size", "as", "as-child", "class"]));
  }
}, H2 = ma(
  "focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-4xl border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*=size-])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline: "border-border bg-background dark:bg-transparent hover:bg-muted hover:text-foreground dark:hover:bg-input/30 aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive: "bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-destructive focus-visible:border-destructive/40 dark:hover:bg-destructive/30",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*=size-])]:size-3",
        sm: "h-8 gap-1 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-10 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*=size-])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10"
      }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
), qb = {
  __name: "Icone",
  props: { icone: { type: [Array, Object], required: !0 } },
  setup(e) {
    return (t, n) => (Z(), se(C(_2), {
      icon: e.icone,
      "stroke-width": 2,
      "aria-hidden": "true"
    }, null, 8, ["icon"]));
  }
}, Bb = {
  __name: "InputGroup",
  props: {
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    return (n, r) => (Z(), hr("div", {
      "data-slot": "input-group",
      role: "group",
      class: vr(
        C(Vo)(
          "bg-input/50 border-transparent has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/30 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 h-9 rounded-4xl border transition-[color,box-shadow,background-color] in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-data-[align=block-end]:rounded-3xl has-data-[align=block-start]:rounded-3xl has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[textarea]:rounded-2xl has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto",
          t.class
        )
      )
    }, [
      ge(n.$slots, "default")
    ], 2));
  }
}, V2 = ["data-align"], Lb = {
  __name: "InputGroupAddon",
  props: {
    align: { type: null, required: !1, default: "inline-start" },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    }
  },
  setup(e) {
    const t = e;
    function n(r) {
      var s, l;
      const o = r.currentTarget, i = r.target;
      i && i.closest("button") || o && (o != null && o.parentElement) && ((l = (s = o.parentElement) == null ? void 0 : s.querySelector("input, textarea")) == null || l.focus());
    }
    return (r, o) => (Z(), hr("div", {
      role: "group",
      "data-slot": "input-group-addon",
      "data-align": t.align,
      class: vr(C(Vo)(C(z2)({ align: t.align }), t.class)),
      onClick: n
    }, [
      ge(r.$slots, "default")
    ], 10, V2));
  }
}, z2 = ma(
  "text-muted-foreground **:data-[slot=kbd]:bg-muted-foreground/10 h-auto gap-2 py-2 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 **:data-[slot=kbd]:rounded-3xl **:data-[slot=kbd]:px-1.5 [&>svg:not([class*=size-])]:size-4 flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        "inline-start": "pl-3 has-[>button]:-ml-1 has-[>kbd]:-ml-1 order-first",
        "inline-end": "pr-3 has-[>button]:-mr-1 has-[>kbd]:-mr-1 order-last",
        "block-start": "px-3 pt-3 group-has-[>input]/input-group:pt-3.5 [.border-b]:pb-3.5 order-first w-full justify-start",
        "block-end": "px-3 pb-3 group-has-[>input]/input-group:pb-3.5 [.border-t]:pt-3.5 order-last w-full justify-start"
      }
    },
    defaultVariants: { align: "inline-start" }
  }
), Nb = ma(
  "gap-2 rounded-4xl text-sm flex items-center shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-xl px-1.5 [&>svg:not([class*=size-])]:size-3.5",
        sm: "",
        "icon-xs": "size-6 rounded-xl p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0"
      }
    },
    defaultVariants: { size: "xs" }
  }
), $b = (e) => String(e ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function jb(e) {
  return String(e || "").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean).map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" ");
}
function Hb(e) {
  var r, o;
  const n = String(e || "?").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean);
  return ((((r = n[0]) == null ? void 0 : r[0]) || "?") + (((o = n[1]) == null ? void 0 : o[0]) || "")).toUpperCase();
}
function Vb(e) {
  const t = String(e || "?").split(/[\s'’-]+/).filter((n) => new RegExp("^\\p{L}", "u").test(n) && n.length > 2);
  return t.length > 1 ? (t[0][0] + t[1][0]).toUpperCase() : (t[0] || String(e || "?")).slice(0, 2).toUpperCase();
}
const zb = {
  __name: "DropdownMenu",
  props: {
    defaultOpen: { type: Boolean, required: !1 },
    open: { type: Boolean, required: !1 },
    dir: { type: String, required: !1 },
    modal: { type: Boolean, required: !1 },
    unmountOnHide: { type: Boolean, required: !1 }
  },
  emits: ["update:open"],
  setup(e, { emit: t }) {
    const o = Wr(e, t);
    return (i, s) => (Z(), se(C(Py), Ie({ "data-slot": "dropdown-menu" }, C(o)), {
      default: ie((l) => [
        ge(i.$slots, "default", ko(zr(l)))
      ]),
      _: 3
    }, 16));
  }
}, Ub = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "DropdownMenuContent",
  props: {
    forceMount: { type: Boolean, required: !1 },
    loop: { type: Boolean, required: !1 },
    spaceExtendsTypeahead: { type: Boolean, required: !1 },
    memoDependencies: { type: Array, required: !1 },
    side: { type: null, required: !1 },
    sideOffset: { type: Number, required: !1, default: 4 },
    sideFlip: { type: Boolean, required: !1 },
    fallbackAxisSideDirection: { type: String, required: !1 },
    align: { type: null, required: !1, default: "start" },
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
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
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
    const n = e, r = t, o = Ld(n, "class"), i = Wr(o, r);
    return (s, l) => (Z(), se(C(Fy), null, {
      default: ie(() => [
        Re(C(My), Ie({ "data-slot": "dropdown-menu-content" }, { ...s.$attrs, ...C(i) }, {
          class: C(Vo)(
            "dark data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/5 dark:ring-foreground/10 text-popover-foreground min-w-48 rounded-3xl p-1.5 shadow-lg ring-1 duration-100 z-50 max-h-(--reka-dropdown-menu-content-available-height) w-(--reka-dropdown-menu-trigger-width) origin-(--reka-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto data-[state=closed]:overflow-hidden animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!",
            n.class
          )
        }), {
          default: ie(() => [
            ge(s.$slots, "default")
          ]),
          _: 3
        }, 16, ["class"])
      ]),
      _: 3
    }));
  }
}), Wb = {
  __name: "DropdownMenuItem",
  props: {
    disabled: { type: Boolean, required: !1 },
    textValue: { type: String, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 },
    class: {
      type: [Boolean, null, String, Object, Array],
      required: !1,
      skipCheck: !0
    },
    inset: { type: Boolean, required: !1 },
    variant: { type: String, required: !1, default: "default" }
  },
  setup(e) {
    const t = e, n = Ld(t, "inset", "variant", "class"), r = ra(n);
    return (o, i) => (Z(), se(C(Ry), Ie({
      "data-slot": "dropdown-menu-item",
      "data-inset": e.inset ? "" : void 0,
      "data-variant": e.variant
    }, C(r), {
      class: C(Vo)(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium data-inset:pl-9.5 [&_svg:not([class*=size-])]:size-4 group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        t.class
      )
    }), {
      default: ie(() => [
        ge(o.$slots, "default")
      ]),
      _: 3
    }, 16, ["data-inset", "data-variant", "class"]));
  }
}, Kb = {
  __name: "DropdownMenuTrigger",
  props: {
    disabled: { type: Boolean, required: !1 },
    asChild: { type: Boolean, required: !1 },
    as: { type: [String, Object, Function], required: !1 }
  },
  setup(e) {
    const n = ra(e);
    return (r, o) => (Z(), se(C(By), Ie({ "data-slot": "dropdown-menu-trigger" }, C(n)), {
      default: ie(() => [
        ge(r.$slots, "default")
      ]),
      _: 3
    }, 16));
  }
};
export {
  Wf as $,
  vl as A,
  pt as B,
  ko as C,
  td as D,
  zr as E,
  nd as F,
  cb as G,
  Ld as H,
  Vo as I,
  hb as J,
  db as K,
  fb as L,
  _2 as M,
  Sb as N,
  mf as O,
  Zv as P,
  rs as Q,
  gb as R,
  pb as S,
  mb as T,
  Ot as U,
  hr as V,
  _b as W,
  jr as X,
  en as Y,
  bt as Z,
  Fb as _,
  Wr as a,
  Wh as a$,
  Yt as a0,
  ib as a1,
  ss as a2,
  Wl as a3,
  Gf as a4,
  ty as a5,
  Gl as a6,
  ia as a7,
  K2 as a8,
  ad as a9,
  jb as aA,
  Kb as aB,
  Ub as aC,
  Wb as aD,
  Ob as aE,
  zb as aF,
  ht as aG,
  $b as aH,
  Ab as aI,
  nt as aJ,
  yr as aK,
  Ho as aL,
  Fm as aM,
  Bm as aN,
  Lm as aO,
  Nn as aP,
  yu as aQ,
  km as aR,
  Og as aS,
  qm as aT,
  Ue as aU,
  wl as aV,
  bb as aW,
  Up as aX,
  es as aY,
  vb as aZ,
  Hr as a_,
  ki as aa,
  Sg as ab,
  X2 as ac,
  Ym as ad,
  vr as ae,
  ma as af,
  Rf as ag,
  yb as ah,
  ze as ai,
  ab as aj,
  ls as ak,
  oa as al,
  sy as am,
  Cb as an,
  ub as ao,
  Ze as ap,
  D0 as aq,
  nb as ar,
  Bh as as,
  J2 as at,
  gn as au,
  qb as av,
  up as aw,
  Kc as ax,
  Y2 as ay,
  Hb as az,
  He as b,
  Hl as b0,
  sa as b1,
  Xf as b2,
  rb as b3,
  Tb as b4,
  Pb as b5,
  kb as b6,
  qr as b7,
  uh as b8,
  Xt as b9,
  tb as bA,
  H2 as bB,
  Vr as bC,
  Le as bD,
  xb as bE,
  Wn as bF,
  Rm as bG,
  as as bH,
  wb as bI,
  Km as bJ,
  Nb as bK,
  Ul as bL,
  Kl as bM,
  jn as bN,
  Je as bO,
  xn as bP,
  Rb as bQ,
  Db as bR,
  Mb as bS,
  Ag as bT,
  jf as bU,
  Lb as ba,
  Eb as bb,
  Bb as bc,
  Ib as bd,
  Vb as be,
  lg as bf,
  jo as bg,
  H0 as bh,
  xg as bi,
  Ff as bj,
  sb as bk,
  Bc as bl,
  be as bm,
  $m as bn,
  Jt as bo,
  cm as bp,
  Tg as bq,
  lb as br,
  Yp as bs,
  eb as bt,
  Te as bu,
  Q2 as bv,
  Z2 as bw,
  oe as bx,
  G2 as by,
  ir as bz,
  Vf as c,
  pe as d,
  N as e,
  se as f,
  ie as g,
  Hn as h,
  Pf as i,
  C as j,
  K as k,
  ra as l,
  Ie as m,
  ob as n,
  Z as o,
  Yf as p,
  Jf as q,
  ge as r,
  hg as s,
  Re as t,
  na as u,
  Z0 as v,
  ce as w,
  Ur as x,
  _n as y,
  z0 as z
};
