var mc = Object.defineProperty;
var Eo = (e) => {
  throw TypeError(e);
};
var gc = (e, t, n) => t in e ? mc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var yt = (e, t, n) => gc(e, typeof t != "symbol" ? t + "" : t, n), bc = (e, t, n) => t.has(e) || Eo("Cannot " + n);
var Fn = (e, t, n) => (bc(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ko = (e, t, n) => t.has(e) ? Eo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function to(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, mn = [], Et = () => {
}, Ui = () => !1, Ur = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Hr = (e) => e.startsWith("onUpdate:"), Ae = Object.assign, no = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, vc = Object.prototype.hasOwnProperty, ae = (e, t) => vc.call(e, t), $ = Array.isArray, en = (e) => Vn(e) === "[object Map]", qt = (e) => Vn(e) === "[object Set]", Ro = (e) => Vn(e) === "[object Date]", J = (e) => typeof e == "function", ge = (e) => typeof e == "string", tt = (e) => typeof e == "symbol", fe = (e) => e !== null && typeof e == "object", Hi = (e) => (fe(e) || J(e)) && J(e.then) && J(e.catch), Ki = Object.prototype.toString, Vn = (e) => Ki.call(e), yc = (e) => Vn(e).slice(8, -1), Wi = (e) => Vn(e) === "[object Object]", Kr = (e) => ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Hn = /* @__PURE__ */ to(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), xc = 1e4, Wr = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return (r) => {
    const s = t[r];
    return s !== void 0 ? s : (++n > xc && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r));
  };
}, wc = /-\w/g, je = /* @__PURE__ */ Wr((e) => e.replace(wc, (t) => t.slice(1).toUpperCase())), _c = /\B([A-Z])/g, on = /* @__PURE__ */ Wr(
  (e) => e.replace(_c, "-$1").toLowerCase()
), Qr = /* @__PURE__ */ Wr((e) => e.charAt(0).toUpperCase() + e.slice(1)), ps = /* @__PURE__ */ Wr((e) => e ? `on${Qr(e)}` : ""), Me = (e, t) => !Object.is(e, t), Er = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Qi = (e, t, n, r = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: r,
    value: n
  });
}, cr = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, Sc = (e) => {
  const t = ge(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let Io;
const Jr = () => Io || (Io = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ln(e) {
  if ($(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const r = e[n], s = ge(r) ? kc(r) : Ln(r);
      if (s)
        for (const o in s)
          t[o] = s[o];
    }
    return t;
  } else if (ge(e) || fe(e))
    return e;
}
const Ac = /;(?![^(]*\))/g, Cc = /:([^]+)/, Ec = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function kc(e) {
  const t = {};
  return e.replace(Ec, (n) => n.startsWith("/*") ? "" : n).split(Ac).forEach((n) => {
    if (n) {
      const r = n.split(Cc);
      r.length > 1 && (t[r[0].trim()] = r[1].trim());
    }
  }), t;
}
function kt(e) {
  let t = "";
  if (ge(e))
    t = e;
  else if ($(e))
    for (let n = 0; n < e.length; n++) {
      const r = kt(e[n]);
      r && (t += r + " ");
    }
  else if (fe(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
function Rc(e) {
  if (!e) return null;
  let { class: t, style: n } = e;
  return t && !ge(t) && (e.class = kt(t)), n && (e.style = Ln(n)), e;
}
const Ic = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Tc = /* @__PURE__ */ to(Ic);
function Ji(e) {
  return !!e || e === "";
}
function Oc(e, t, n) {
  if (e.length !== t.length) return !1;
  let r = !0;
  for (let s = 0; r && s < e.length; s++)
    r = ht(e[s], t[s], n);
  return r;
}
function To(e, t, n) {
  if (e.size !== t.size) return !1;
  const r = Array.from(t), s = new Uint8Array(r.length);
  for (const o of e) {
    let i = -1;
    for (let l = 0; l < r.length; l++)
      if (!s[l] && ht(o, r[l], n)) {
        i = l;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function Pc(e, t, n) {
  let r = en(e), s = en(t);
  if (r || s || (r = qt(e), s = qt(t), r || s))
    return r && s ? To(e, t, n) : !1;
  const o = Object.keys(e).length, i = Object.keys(t).length;
  if (o !== i)
    return !1;
  for (const l in e) {
    const a = ae(e, l), u = ae(t, l);
    if (a && !u || !a && u || !ht(e[l], t[l], n))
      return !1;
  }
  return Po(e) === Po(t);
}
function Oo(e, t, n, r) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, o] = n;
  if (s.has(e) || o.has(t))
    return s.get(e) === t && o.get(t) === e;
  s.set(e, t), o.set(t, e);
  const i = r(e, t, n);
  return s.delete(e), o.delete(t), i;
}
function ht(e, t, n) {
  if (e === t) return !0;
  let r = Ro(e), s = Ro(t);
  return r || s ? r && s ? e.getTime() === t.getTime() : !1 : (r = tt(e), s = tt(t), r || s ? e === t : (r = $(e), s = $(t), r || s ? r && s ? Oo(e, t, n, Oc) : !1 : (r = fe(e), s = fe(t), r || s ? !r || !s ? !1 : Oo(e, t, n, Pc) : String(e) === String(t))));
}
function ro(e, t) {
  return e.findIndex((n) => ht(n, t));
}
function Po(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Vn(e) : String(e);
}
const Yi = (e) => !!(e && e.__v_isRef === !0), jt = (e) => ge(e) ? e : e == null ? "" : $(e) || fe(e) && (e.toString === Ki || !J(e.toString)) ? Yi(e) ? jt(e.value) : JSON.stringify(e, Xi, 2) : String(e), Xi = (e, t) => Yi(t) ? Xi(e, t.value) : en(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [r, s], o) => (n[hs(r, o) + " =>"] = s, n),
    {}
  )
} : qt(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => hs(n))
} : tt(t) ? hs(t) : fe(t) && !$(t) && !Wi(t) ? String(t) : t, hs = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    tt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ee;
class Nc {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Ee && (Ee.active ? (this.parent = Ee, this.index = (Ee.scopes || (Ee.scopes = [])).push(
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
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].resume();
      }
      const r = this.effects.slice();
      for (t = 0, n = r.length; t < n; t++)
        r[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = Ee;
      try {
        return Ee = this, t();
      } finally {
        Ee = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Ee, Ee = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Ee === this)
        Ee = this.prevScope;
      else {
        let t = Ee;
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
        const s = this.scopes.slice();
        for (n = 0, r = s.length; n < r; n++)
          s[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const s = this.parent.scopes.pop();
        s && s !== this && (this.parent.scopes[this.index] = s, s.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Yr() {
  return Ee;
}
function so(e, t = !1) {
  Ee && (Ee.active ? Ee.cleanups.push(e) : e());
}
let me;
const ms = /* @__PURE__ */ new WeakSet();
class Zi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ee && (Ee.active ? Ee.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ms.has(this) && (ms.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || tl(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, No(this), nl(this);
    const t = me, n = pt;
    me = this, pt = !0;
    try {
      return this.fn();
    } finally {
      rl(this), me = t, pt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        lo(t);
      this.deps = this.depsTail = void 0, No(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ms.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ls(this) && this.run();
  }
  get dirty() {
    return Ls(this);
  }
}
let el = 0, Kn, Wn;
function tl(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Wn, Wn = e;
    return;
  }
  e.next = Kn, Kn = e;
}
function oo() {
  el++;
}
function io() {
  if (--el > 0)
    return;
  if (Wn) {
    let t = Wn;
    for (Wn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Kn; ) {
    let t = Kn;
    for (Kn = void 0; t; ) {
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
function nl(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function rl(e) {
  let t, n = e.depsTail, r = n;
  for (; r; ) {
    const s = r.prevDep;
    r.version === -1 ? (r === n && (n = s), lo(r), Mc(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = s;
  }
  e.deps = t, e.depsTail = n;
}
function Ls(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (sl(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function sl(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Zn) || (e.globalVersion = Zn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ls(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = me, r = pt;
  me = e, pt = !0;
  try {
    nl(e);
    const s = e.fn(e._value);
    (t.version === 0 || Me(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    me = n, pt = r, rl(e), e.flags &= -3;
  }
}
function lo(e, t = !1) {
  const { dep: n, prevSub: r, nextSub: s } = e;
  if (r && (r.nextSub = s, e.prevSub = void 0), s && (s.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      lo(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Mc(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let pt = !0;
const ol = [];
function Rt() {
  ol.push(pt), pt = !1;
}
function It() {
  const e = ol.pop();
  pt = e === void 0 ? !0 : e;
}
function No(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = me;
    me = void 0;
    try {
      t();
    } finally {
      me = n;
    }
  }
}
let Zn = 0;
class Vc {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Xr {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!me || !pt || me === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== me)
      n = this.activeLink = new Vc(me, this), me.deps ? (n.prevDep = me.depsTail, me.depsTail.nextDep = n, me.depsTail = n) : me.deps = me.depsTail = n, il(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const r = n.nextDep;
      r.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = r), n.prevDep = me.depsTail, n.nextDep = void 0, me.depsTail.nextDep = n, me.depsTail = n, me.deps === n && (me.deps = r);
    }
    return n;
  }
  trigger(t) {
    this.version++, Zn++, this.notify(t);
  }
  notify(t) {
    oo();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      io();
    }
  }
}
function il(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let r = t.deps; r; r = r.nextDep)
        il(r);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Ir = /* @__PURE__ */ new WeakMap(), gn = /* @__PURE__ */ Symbol(
  ""
), Fs = /* @__PURE__ */ Symbol(
  ""
), er = /* @__PURE__ */ Symbol(
  ""
);
function Fe(e, t, n) {
  if (pt && me) {
    let r = Ir.get(e);
    r || Ir.set(e, r = /* @__PURE__ */ new Map());
    let s = r.get(n);
    s || (r.set(n, s = new Xr()), s.map = r, s.key = n), s.track();
  }
}
function Bt(e, t, n, r, s, o) {
  const i = Ir.get(e);
  if (!i) {
    Zn++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (oo(), t === "clear")
    i.forEach(l);
  else {
    const a = $(e), u = a && Kr(n);
    if (a && n === "length") {
      const c = Number(r);
      i.forEach((f, p) => {
        (p === "length" || p === er || !tt(p) && p >= c) && l(f);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && l(i.get(n)), u && l(i.get(er)), t) {
        case "add":
          a ? u && l(i.get("length")) : (l(i.get(gn)), en(e) && l(i.get(Fs)));
          break;
        case "delete":
          a || (l(i.get(gn)), en(e) && l(i.get(Fs)));
          break;
        case "set":
          en(e) && l(i.get(gn));
          break;
      }
  }
  io();
}
function Lc(e, t) {
  const n = Ir.get(e);
  return n && n.get(t);
}
function Sn(e) {
  const t = /* @__PURE__ */ ie(e);
  return t === e || (Fe(t, "iterate", er), /* @__PURE__ */ et(e)) ? t : /* @__PURE__ */ Tt(e) ? /* @__PURE__ */ tn(e) ? t.map((n) => rn(lt(n))) : t.map(rn) : t.map(lt);
}
function Zr(e) {
  return Fe(e = /* @__PURE__ */ ie(e), "iterate", er), e;
}
function St(e, t) {
  return /* @__PURE__ */ Tt(e) ? rn(/* @__PURE__ */ tn(e) ? lt(t) : t) : lt(t);
}
const Fc = {
  __proto__: null,
  [Symbol.iterator]() {
    return gs(this, Symbol.iterator, (e) => St(this, e));
  },
  concat(...e) {
    return Sn(this).concat(
      ...e.map((t) => $(t) ? Sn(t) : t)
    );
  },
  entries() {
    return gs(this, "entries", (e) => (e[1] = St(this, e[1]), e));
  },
  every(e, t) {
    return Nt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Nt(
      this,
      "filter",
      e,
      t,
      (n) => n.map((r) => St(this, r)),
      arguments
    );
  },
  find(e, t) {
    return Nt(
      this,
      "find",
      e,
      t,
      (n) => St(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return Nt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Nt(
      this,
      "findLast",
      e,
      t,
      (n) => St(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Nt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Nt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return bs(this, "includes", e);
  },
  indexOf(...e) {
    return bs(this, "indexOf", e);
  },
  join(e) {
    return Sn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return bs(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Nt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Dn(this, "pop");
  },
  push(...e) {
    return Dn(this, "push", e);
  },
  reduce(e, ...t) {
    return Vo(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Vo(this, "reduceRight", e, t);
  },
  shift() {
    return Dn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Nt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Dn(this, "splice", e);
  },
  toReversed() {
    return Sn(this).toReversed();
  },
  toSorted(e) {
    return Sn(this).toSorted(e);
  },
  toSpliced(...e) {
    return Sn(this).toSpliced(...e);
  },
  unshift(...e) {
    return Dn(this, "unshift", e);
  },
  values() {
    return gs(this, "values", (e) => St(this, e));
  }
};
function gs(e, t, n) {
  const r = Zr(e), s = r[t], o = s.call(r);
  if (r !== e && !/* @__PURE__ */ et(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(o));
      return i.next = () => Mo(o.next(), n), s !== ll[t] && Object.defineProperties(i, {
        return: {
          get() {
            const l = o.return;
            return typeof l == "function" ? l.bind(o) : l;
          }
        },
        throw: {
          get() {
            const l = o.throw;
            return typeof l == "function" ? l.bind(o) : l;
          }
        }
      }), i;
    }
    o._next = o.next, o.next = () => Mo(o._next(), n);
  }
  return o;
}
function Mo(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const ll = Array.prototype;
function Nt(e, t, n, r, s, o) {
  const i = Zr(e), l = i !== e && !/* @__PURE__ */ et(e), a = i[t];
  if (a !== ll[t]) {
    const f = a.apply(e, o);
    return l ? lt(f) : f;
  }
  let u = n;
  i !== e && (l ? u = function(f, p) {
    return n.call(this, St(e, f), p, e);
  } : n.length > 2 && (u = function(f, p) {
    return n.call(this, f, p, e);
  }));
  const c = a.call(i, u, r);
  return l && s ? s(c) : c;
}
function Vo(e, t, n, r) {
  const s = Zr(e), o = s !== e && !/* @__PURE__ */ et(e);
  let i = n, l = !1;
  s !== e && (o ? (l = r.length === 0, i = function(u, c, f) {
    return l && (l = !1, u = St(e, u)), n.call(this, u, St(e, c), f, e);
  }) : n.length > 3 && (i = function(u, c, f) {
    return n.call(this, u, c, f, e);
  }));
  const a = s[t](i, ...r);
  return l ? St(e, a) : a;
}
function bs(e, t, n) {
  const r = /* @__PURE__ */ ie(e);
  Fe(r, "iterate", er);
  const s = r[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ es(n[0]) ? (n[0] = /* @__PURE__ */ ie(n[0]), r[t](...n)) : s;
}
function Dn(e, t, n = []) {
  Rt(), oo();
  const r = (/* @__PURE__ */ ie(e))[t].apply(e, n);
  return io(), It(), r;
}
const Dc = /* @__PURE__ */ to("__proto__,__v_isRef,__isVue"), al = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(tt)
);
function jc(e) {
  tt(e) || (e = String(e));
  const t = /* @__PURE__ */ ie(this);
  return Fe(t, "has", e), t.hasOwnProperty(e);
}
class cl {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, r) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return r === (s ? o ? Qc : pl : o ? dl : fl).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(r) ? t : void 0;
    const i = $(t);
    if (!s) {
      let a;
      if (i && (a = Fc[n]))
        return a;
      if (n === "hasOwnProperty")
        return jc;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Pe(t) ? t : r
    );
    if ((tt(n) ? al.has(n) : Dc(n)) || (s || Fe(t, "get", n), o))
      return l;
    if (/* @__PURE__ */ Pe(l)) {
      const a = i && Kr(n) ? l : l.value;
      return s && fe(a) ? /* @__PURE__ */ js(a) : a;
    }
    return fe(l) ? s ? /* @__PURE__ */ js(l) : /* @__PURE__ */ ur(l) : l;
  }
}
class ul extends cl {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, r, s) {
    let o = t[n];
    const i = $(t) && Kr(n);
    if (!this._isShallow) {
      const u = /* @__PURE__ */ Tt(o);
      if (!/* @__PURE__ */ et(r) && !/* @__PURE__ */ Tt(r) && (o = /* @__PURE__ */ ie(o), r = /* @__PURE__ */ ie(r)), !i && /* @__PURE__ */ Pe(o) && !/* @__PURE__ */ Pe(r))
        return u || (o.value = r), !0;
    }
    const l = i ? Number(n) < t.length : ae(t, n), a = Reflect.set(
      t,
      n,
      r,
      /* @__PURE__ */ Pe(t) ? t : s
    );
    return t === /* @__PURE__ */ ie(s) && a && (l ? Me(r, o) && Bt(t, "set", n, r) : Bt(t, "add", n, r)), a;
  }
  deleteProperty(t, n) {
    const r = ae(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && r && Bt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const r = Reflect.has(t, n);
    return (!tt(n) || !al.has(n)) && Fe(t, "has", n), r;
  }
  ownKeys(t) {
    return Fe(
      t,
      "iterate",
      $(t) ? "length" : gn
    ), Reflect.ownKeys(t);
  }
}
class Bc extends cl {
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
const $c = /* @__PURE__ */ new ul(), zc = /* @__PURE__ */ new Bc(), Gc = /* @__PURE__ */ new ul(!0);
const Ds = (e) => e, gr = (e) => Reflect.getPrototypeOf(e);
function qc(e, t, n) {
  return function(...r) {
    const s = this.__v_raw, o = /* @__PURE__ */ ie(s), i = en(o), l = e === "entries" || e === Symbol.iterator && i, a = e === "keys" && i, u = s[e](...r), c = n ? Ds : t ? rn : lt;
    return !t && Fe(
      o,
      "iterate",
      a ? Fs : gn
    ), Ae(
      // inheriting all iterator properties
      Object.create(u),
      {
        // iterator protocol
        next() {
          const { value: f, done: p } = u.next();
          return p ? { value: f, done: p } : {
            value: l ? [c(f[0]), c(f[1])] : c(f),
            done: p
          };
        }
      }
    );
  };
}
function br(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Uc(e, t) {
  const n = {
    get(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ ie(o), l = /* @__PURE__ */ ie(s);
      e || (Me(s, l) && Fe(i, "get", s), Fe(i, "get", l));
      const { has: a } = gr(i), u = t ? Ds : e ? rn : lt;
      if (a.call(i, s))
        return u(o.get(s));
      if (a.call(i, l))
        return u(o.get(l));
      o !== i && o.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Fe(/* @__PURE__ */ ie(s), "iterate", gn), s.size;
    },
    has(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ ie(o), l = /* @__PURE__ */ ie(s);
      return e || (Me(s, l) && Fe(i, "has", s), Fe(i, "has", l)), s === l ? o.has(s) : o.has(s) || o.has(l);
    },
    forEach(s, o) {
      const i = this, l = i.__v_raw, a = /* @__PURE__ */ ie(l), u = t ? Ds : e ? rn : lt;
      return !e && Fe(a, "iterate", gn), l.forEach((c, f) => s.call(o, u(c), u(f), i));
    }
  };
  return Ae(
    n,
    e ? {
      add: br("add"),
      set: br("set"),
      delete: br("delete"),
      clear: br("clear")
    } : {
      add(s) {
        const o = /* @__PURE__ */ ie(this), i = gr(o), l = /* @__PURE__ */ ie(s), a = !t && !/* @__PURE__ */ et(s) && !/* @__PURE__ */ Tt(s) ? l : s;
        return i.has.call(o, a) || Me(s, a) && i.has.call(o, s) || Me(l, a) && i.has.call(o, l) || (o.add(a), Bt(o, "add", a, a)), this;
      },
      set(s, o) {
        !t && !/* @__PURE__ */ et(o) && !/* @__PURE__ */ Tt(o) && (o = /* @__PURE__ */ ie(o));
        const i = /* @__PURE__ */ ie(this), { has: l, get: a } = gr(i);
        let u = l.call(i, s);
        u || (s = /* @__PURE__ */ ie(s), u = l.call(i, s));
        const c = a.call(i, s);
        return i.set(s, o), u ? Me(o, c) && Bt(i, "set", s, o) : Bt(i, "add", s, o), this;
      },
      delete(s) {
        const o = /* @__PURE__ */ ie(this), { has: i, get: l } = gr(o);
        let a = i.call(o, s);
        a || (s = /* @__PURE__ */ ie(s), a = i.call(o, s)), l && l.call(o, s);
        const u = o.delete(s);
        return a && Bt(o, "delete", s, void 0), u;
      },
      clear() {
        const s = /* @__PURE__ */ ie(this), o = s.size !== 0, i = s.clear();
        return o && Bt(
          s,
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
  ].forEach((s) => {
    n[s] = qc(s, e, t);
  }), n;
}
function ao(e, t) {
  const n = Uc(e, t);
  return (r, s, o) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? r : Reflect.get(
    ae(n, s) && s in r ? n : r,
    s,
    o
  );
}
const Hc = {
  get: /* @__PURE__ */ ao(!1, !1)
}, Kc = {
  get: /* @__PURE__ */ ao(!1, !0)
}, Wc = {
  get: /* @__PURE__ */ ao(!0, !1)
};
const fl = /* @__PURE__ */ new WeakMap(), dl = /* @__PURE__ */ new WeakMap(), pl = /* @__PURE__ */ new WeakMap(), Qc = /* @__PURE__ */ new WeakMap();
function Jc(e) {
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
function ur(e) {
  return /* @__PURE__ */ Tt(e) ? e : co(
    e,
    !1,
    $c,
    Hc,
    fl
  );
}
// @__NO_SIDE_EFFECTS__
function hl(e) {
  return co(
    e,
    !1,
    Gc,
    Kc,
    dl
  );
}
// @__NO_SIDE_EFFECTS__
function js(e) {
  return co(
    e,
    !0,
    zc,
    Wc,
    pl
  );
}
function co(e, t, n, r, s) {
  if (!fe(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = s.get(e);
  if (o)
    return o;
  const i = Jc(yc(e));
  if (i === 0)
    return e;
  const l = new Proxy(
    e,
    i === 2 ? r : n
  );
  return s.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function tn(e) {
  return /* @__PURE__ */ Tt(e) ? /* @__PURE__ */ tn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Tt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function es(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ie(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ie(t) : e;
}
function Bs(e) {
  return !ae(e, "__v_skip") && Object.isExtensible(e) && Qi(e, "__v_skip", !0), e;
}
const lt = (e) => fe(e) ? /* @__PURE__ */ ur(e) : e, rn = (e) => fe(e) ? /* @__PURE__ */ js(e) : e;
// @__NO_SIDE_EFFECTS__
function Pe(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function ot(e) {
  return ml(e, !1);
}
// @__NO_SIDE_EFFECTS__
function it(e) {
  return ml(e, !0);
}
function ml(e, t) {
  return /* @__PURE__ */ Pe(e) ? e : new Yc(e, t);
}
class Yc {
  constructor(t, n) {
    this.dep = new Xr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ie(t), this._value = n ? t : lt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, r = this.__v_isShallow || /* @__PURE__ */ et(t) || /* @__PURE__ */ Tt(t);
    t = r ? t : /* @__PURE__ */ ie(t), Me(t, n) && (this._rawValue = t, this._value = r ? t : lt(t), this.dep.trigger());
  }
}
function Xc(e) {
  e.dep && e.dep.trigger();
}
function B(e) {
  return /* @__PURE__ */ Pe(e) ? e.value : e;
}
function _e(e) {
  return J(e) ? e() : B(e);
}
const Zc = {
  get: (e, t, n) => t === "__v_raw" ? e : B(Reflect.get(e, t, n)),
  set: (e, t, n, r) => {
    const s = e[t];
    return /* @__PURE__ */ Pe(s) && !/* @__PURE__ */ Pe(n) ? (s.value = n, !0) : Reflect.set(e, t, n, r);
  }
};
function gl(e) {
  return /* @__PURE__ */ tn(e) ? e : new Proxy(e, Zc);
}
class eu {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Xr(), { get: r, set: s } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = r, this._set = s;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function tu(e) {
  return new eu(e);
}
// @__NO_SIDE_EFFECTS__
function bl(e) {
  const t = $(e) ? new Array(e.length) : {};
  for (const n in e)
    t[n] = ru(e, n);
  return t;
}
class nu {
  constructor(t, n, r) {
    this._object = t, this._defaultValue = r, this.__v_isRef = !0, this._value = void 0, this._key = tt(n) ? n : String(n), this._raw = /* @__PURE__ */ ie(t);
    let s = !0, o = t;
    if (!$(t) || tt(this._key) || !Kr(this._key))
      do
        s = !/* @__PURE__ */ es(o) || /* @__PURE__ */ et(o);
      while (s && (o = o.__v_raw));
    this._shallow = s;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = B(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ Pe(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ Pe(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return Lc(this._raw, this._key);
  }
}
function ru(e, t, n) {
  return new nu(e, t, n);
}
class su {
  constructor(t, n, r) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Xr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Zn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = r;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    me !== this)
      return tl(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return sl(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function ou(e, t, n = !1) {
  let r, s;
  return J(e) ? r = e : (r = e.get, s = e.set), new su(r, s, n);
}
const vr = {}, Tr = /* @__PURE__ */ new WeakMap();
let pn;
function iu(e, t = !1, n = pn) {
  if (n) {
    let r = Tr.get(n);
    r || Tr.set(n, r = []), r.push(e);
  }
}
function lu(e, t, n = ce) {
  const { immediate: r, deep: s, once: o, scheduler: i, augmentJob: l, call: a } = n, u = (E) => s ? E : /* @__PURE__ */ et(E) || s === !1 || s === 0 ? $t(E, 1) : $t(E);
  let c, f, p, h, x = !1, y = !1;
  if (/* @__PURE__ */ Pe(e) ? (f = () => e.value, x = /* @__PURE__ */ et(e)) : /* @__PURE__ */ tn(e) ? (f = () => u(e), x = !0) : $(e) ? (y = !0, x = e.some((E) => /* @__PURE__ */ tn(E) || /* @__PURE__ */ et(E)), f = () => e.map((E) => {
    if (/* @__PURE__ */ Pe(E))
      return E.value;
    if (/* @__PURE__ */ tn(E))
      return u(E);
    if (J(E))
      return a ? a(E, 2) : E();
  })) : J(e) ? t ? f = a ? () => a(e, 2) : e : f = () => {
    if (p) {
      Rt();
      try {
        p();
      } finally {
        It();
      }
    }
    const E = pn;
    pn = c;
    try {
      return a ? a(e, 3, [h]) : e(h);
    } finally {
      pn = E;
    }
  } : f = Et, t && s) {
    const E = f, j = s === !0 ? 1 / 0 : s;
    f = () => $t(E(), j);
  }
  const A = Yr(), I = () => {
    c.stop(), A && A.active && no(A.effects, c);
  };
  if (o && t) {
    const E = t;
    t = (...j) => {
      try {
        return E(...j);
      } finally {
        I();
      }
    };
  }
  let _ = y ? new Array(e.length).fill(vr) : vr;
  const b = (E) => {
    if (!(!(c.flags & 1) || !c.dirty && !E))
      if (t) {
        const j = c.run();
        if (E || s || x || (y ? j.some((W, q) => Me(W, _[q])) : Me(j, _))) {
          const W = pn;
          Rt();
          try {
            p && p(), pn = c;
            const q = [
              j,
              // pass undefined as the old value when it's changed for the first time
              _ === vr ? void 0 : y && _[0] === vr ? [] : _,
              h
            ];
            _ = j, a ? a(t, 3, q) : (
              // @ts-expect-error
              t(...q)
            );
          } finally {
            pn = W, It();
          }
        }
      } else
        c.run();
  };
  return l && l(b), c = new Zi(f), c.scheduler = i ? () => i(b, !1) : b, h = (E) => iu(E, !1, c), p = c.onStop = () => {
    const E = Tr.get(c);
    if (E) {
      if (a)
        a(E, 4);
      else
        for (const j of E) j();
      Tr.delete(c);
    }
  }, t ? r ? b(!0) : _ = c.run() : i ? i(b.bind(null, !0), !0) : c.run(), I.pause = c.pause.bind(c), I.resume = c.resume.bind(c), I.stop = I, I;
}
function $t(e, t = 1 / 0, n) {
  if (t <= 0 || !fe(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Pe(e))
    $t(e.value, t, n);
  else if ($(e))
    for (let r = 0; r < e.length; r++)
      $t(e[r], t, n);
  else if (qt(e) || en(e))
    e.forEach((r) => {
      $t(r, t, n);
    });
  else if (Wi(e)) {
    for (const r in e)
      $t(e[r], t, n);
    for (const r of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, r) && $t(e[r], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function fr(e, t, n, r) {
  try {
    return r ? e(...r) : e();
  } catch (s) {
    ts(s, t, n);
  }
}
function at(e, t, n, r) {
  if (J(e)) {
    const s = fr(e, t, n, r);
    return s && Hi(s) && s.catch((o) => {
      ts(o, t, n, void 0, !0);
    }), s;
  }
  if ($(e)) {
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(at(e[o], t, n, r));
    return s;
  }
}
function ts(e, t, n, r = !0, s = !1) {
  const o = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: l } = t && t.appContext.config || ce;
  if (t) {
    let a = t.parent;
    const u = t.proxy, c = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; a; ) {
      const f = a.ec;
      if (f && !a.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || a.scope.active)) {
        for (let p = 0; p < f.length; p++)
          if (f[p](e, u, c) === !1)
            return;
      }
      a = a.parent;
    }
    if (i) {
      Rt(), fr(i, null, 10, [
        e,
        u,
        c
      ]), It();
      return;
    }
  }
  au(e, n, o, r, l);
}
function au(e, t, n, r = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const qe = [];
let ft = -1;
const At = [];
let Xt = null, Cn = 0;
const vl = /* @__PURE__ */ Promise.resolve();
let Or = null;
function dr(e) {
  const t = Or || vl;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function cu(e) {
  let t = ft + 1, n = qe.length;
  for (; t < n; ) {
    const r = t + n >>> 1, s = qe[r], o = tr(s);
    o < e || o === e && s.flags & 2 ? t = r + 1 : n = r;
  }
  return t;
}
function ns(e) {
  if (!(e.flags & 1)) {
    const t = tr(e), n = qe[qe.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= tr(n) ? qe.push(e) : qe.splice(cu(t), 0, e), e.flags |= 1, yl();
  }
}
function yl() {
  Or || (Or = vl.then(_l));
}
function uu(e) {
  if (!$(e))
    Xt && e.id === -1 ? Xt.splice(Cn + 1, 0, e) : e.flags & 1 || (At.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      At.push(e[t]);
  yl();
}
function xl(e, t, n, r = ft + 1) {
  for (; r < qe.length; r++) {
    const s = qe[r];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      qe.splice(r, 1), r = e ? r - 1 : ft, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function wl(e, t, n = 0) {
  if (At.length) {
    let r = At, s = 0;
    if (t) {
      r = [];
      for (let i = 0; i < At.length; i++) {
        const l = At[i];
        (l.i !== void 0 ? !l.i || l.i.uid < n : t.has(l)) ? At[s++] = l : r.push(l);
      }
    }
    const o = [...new Set(r)].sort((i, l) => tr(i) - tr(l));
    if (At.length = s, Xt) {
      for (let i = 0; i < o.length; i++)
        Xt.push(o[i]);
      return;
    }
    for (Xt = o, Cn = 0; Cn < Xt.length; Cn++) {
      const i = Xt[Cn];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Xt = null, Cn = 0;
  }
}
let vs = !1;
function fu(e, t) {
  if (vs) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(At);
  e(), vs = !0;
  try {
    xl(void 0, t), wl(void 0, n, t);
  } finally {
    vs = !1;
  }
}
const tr = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function _l(e) {
  try {
    for (ft = 0; ft < qe.length; ft++) {
      const t = qe[ft];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), fr(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ft < qe.length; ft++) {
      const t = qe[ft];
      t && (t.flags &= -2);
    }
    ft = -1, qe.length = 0, wl(), Or = null, (qe.length || At.length) && _l();
  }
}
let Le = null, Sl = null;
function Pr(e) {
  const t = Le;
  return Le = e, Sl = e && e.type.__scopeId || null, t;
}
function Be(e, t = Le, n) {
  if (!t || e._n)
    return e;
  const r = (...s) => {
    r._d && Dr(-1);
    const o = Pr(t), i = Gt.length;
    let l;
    try {
      l = e(...s);
    } finally {
      for (let a = Gt.length; a > i; a--) po();
      Pr(o), r._d && Dr(1);
    }
    return l;
  };
  return r._n = !0, r._c = !0, r._d = !0, r;
}
function du(e, t) {
  if (Le === null)
    return e;
  const n = cs(Le), r = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [o, i, l, a = ce] = t[s];
    o && (J(o) && (o = {
      mounted: o,
      updated: o
    }), o.deep && $t(i), r.push({
      dir: o,
      instance: n,
      value: i,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return e;
}
function an(e, t, n, r) {
  let s = e;
  if (r === "beforeMount")
    e._mount = e;
  else if (r === "beforeUpdate") {
    const l = t && t._mount;
    l && (l._latest = e, e._mount = l);
  } else if (r === "mounted") {
    const l = e._latest;
    e._mount = e._latest = void 0, l && (s = l, l._mount = void 0);
  }
  const o = s.dirs, i = t && t.dirs;
  for (let l = 0; l < o.length; l++) {
    let a = o[l];
    i ? a.oldValue = i[l].value : r === "mounted" && a.oldValue !== void 0 && (a = Ae({}, a, { oldValue: void 0 }));
    let u = a.dir[r];
    u && (Rt(), at(u, n, 8, [
      e.el,
      a,
      s,
      t
    ]), It());
  }
}
function nn(e, t) {
  if (De) {
    let n = De.provides;
    const r = De.parent && De.parent.provides;
    r === n && (n = De.provides = Object.create(r)), n[e] = t;
  }
}
function Ue(e, t, n = !1) {
  const r = rt();
  if (r || yn) {
    let s = yn ? yn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && J(t) ? t.call(r && r.proxy) : t;
  }
}
function Al() {
  return !!(rt() || yn);
}
const pu = /* @__PURE__ */ Symbol.for("v-scx"), hu = () => Ue(pu);
function Cl(e, t) {
  return rs(e, null, t);
}
function mu(e, t) {
  return rs(
    e,
    null,
    { flush: "sync" }
  );
}
function He(e, t, n) {
  return rs(e, t, n);
}
function rs(e, t, n = ce) {
  const { immediate: r, deep: s, flush: o, once: i } = n, l = Ae({}, n), a = t && r || !t && o !== "post";
  let u;
  if (ir) {
    if (o === "sync") {
      const h = hu();
      u = h.__watcherHandles || (h.__watcherHandles = []);
    } else if (!a) {
      const h = () => {
      };
      return h.stop = Et, h.resume = Et, h.pause = Et, h;
    }
  }
  const c = De;
  l.call = (h, x, y) => at(h, c, x, y);
  let f = !1;
  o === "post" ? l.scheduler = (h) => {
    h.i = c, ze(h, c && c.suspense);
  } : o !== "sync" && (f = !0, l.scheduler = (h, x) => {
    x ? h() : ns(h);
  }), l.augmentJob = (h) => {
    t && (h.flags |= 4), f && (h.flags |= 2, c && (h.id = c.uid, h.i = c));
  };
  const p = lu(e, t, l);
  return ir && (u ? u.push(p) : a && p()), p;
}
function gu(e, t, n) {
  const r = this.proxy, s = ge(e) ? e.includes(".") ? El(r, e) : () => r[e] : e.bind(r, r);
  let o;
  J(t) ? o = t : (o = t.handler, n = t);
  const i = pr(this), l = rs(s, o.bind(r), n);
  return i(), l;
}
function El(e, t) {
  const n = t.split(".");
  return () => {
    let r = e;
    for (let s = 0; s < n.length && r; s++)
      r = r[n[s]];
    return r;
  };
}
const bu = /* @__PURE__ */ Symbol("_vte"), ss = (e) => e.__isTeleport, Ye = /* @__PURE__ */ Symbol("_leaveCb"), jn = /* @__PURE__ */ Symbol("_enterCb");
function vu() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return wn(() => {
    e.isMounted = !0;
  }), Tn(() => {
    e.isUnmounting = !0;
  }), e;
}
const st = [Function, Array], kl = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: st,
  onEnter: st,
  onAfterEnter: st,
  onEnterCancelled: st,
  // leave
  onBeforeLeave: st,
  onLeave: st,
  onAfterLeave: st,
  onLeaveCancelled: st,
  // appear
  onBeforeAppear: st,
  onAppear: st,
  onAfterAppear: st,
  onAppearCancelled: st
}, yu = {
  name: "BaseTransition",
  props: kl,
  setup(e, { slots: t }) {
    const n = rt(), r = vu();
    return () => {
      const s = t.default && Tl(t.default(), !0), o = s && s.length ? Rl(s) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? dt() : void 0
      );
      if (!o)
        return;
      const i = /* @__PURE__ */ ie(e), { mode: l } = i;
      if (r.isLeaving)
        return ys(o);
      const a = Nr(o);
      if (!a)
        return ys(o);
      const u = $s(
        a,
        i,
        r,
        n
      );
      a.type !== Oe && bn(a, u);
      let c = n.subTree && Nr(n.subTree);
      if (c && c.type !== Oe && !hn(c, a) && nr(n.subTree)) {
        let f = $s(
          c,
          i,
          r,
          n
        );
        if (bn(c, f), l === "out-in" && a.type !== Oe)
          return r.isLeaving = !0, f.afterLeave = () => {
            if (r.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const p = () => {
                  n.job.flags & 8 || n.update();
                };
                p.i = n, ns(p);
              } else
                n.update();
            delete f.afterLeave, c = void 0;
          }, ys(o);
        l === "in-out" && a.type !== Oe ? f.delayLeave = (p, h, x) => {
          const y = Il(
            r,
            c
          );
          y[String(c.key)] = c, p[Ye] = () => {
            h(), p[Ye] = void 0, delete u.delayedLeave, c = void 0;
          }, u.delayedLeave = () => {
            x(), delete u.delayedLeave, c = void 0;
          };
        } : c = void 0;
      } else c && (c = void 0);
      return o;
    };
  }
};
function Rl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Oe) {
        t = n;
        break;
      }
  }
  return t;
}
const xu = yu;
function Il(e, t) {
  const { leavingVNodes: n } = e;
  let r = n.get(t.type);
  return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function $s(e, t, n, r) {
  const {
    appear: s,
    mode: o,
    persisted: i = !1,
    onBeforeEnter: l,
    onEnter: a,
    onAfterEnter: u,
    onEnterCancelled: c,
    onBeforeLeave: f,
    onLeave: p,
    onAfterLeave: h,
    onLeaveCancelled: x,
    onBeforeAppear: y,
    onAppear: A,
    onAfterAppear: I,
    onAppearCancelled: _
  } = t, b = String(e.key), E = Il(n, e), j = (R, K) => {
    R && at(
      R,
      r,
      9,
      K
    );
  }, W = (R, K) => {
    const re = K[1];
    j(R, K), $(R) ? R.every((Z) => Z.length <= 1) && re() : R.length <= 1 && re();
  }, q = {
    mode: o,
    persisted: i,
    beforeEnter(R) {
      let K = l;
      if (!n.isMounted)
        if (s)
          K = y || l;
        else
          return;
      R[Ye] && R[Ye](
        !0
        /* cancelled */
      );
      const re = E[b];
      if (re && hn(e, re)) {
        let Z = re.el[Ye];
        if (!Z) {
          const M = nr(re);
          Z = M && M.el[Ye];
        }
        Z && Z();
      }
      j(K, [R]);
    },
    enter(R) {
      if (R[Ye]) {
        q.delayedLeave && q.delayedLeave();
        return;
      }
      let K = a, re = u, Z = c;
      if (!n.isMounted)
        if (s)
          K = A || a, re = I || u, Z = _ || c;
        else
          return;
      let M = !1;
      R[jn] = (xe) => {
        M || (M = !0, xe ? j(Z, [R]) : j(re, [R]), q.delayedLeave && q.delayedLeave(), R[jn] = void 0);
      };
      const se = R[jn].bind(null, !1);
      K ? W(K, [R, se]) : se();
    },
    leave(R, K) {
      const re = String(e.key);
      if (R[jn] && R[jn](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return K();
      j(f, [R]);
      let Z = !1;
      R[Ye] = (se) => {
        Z || (Z = !0, K(), se ? j(x, [R]) : j(h, [R]), R[Ye] = void 0, E[re] === e && delete E[re]);
      };
      const M = R[Ye].bind(null, !1);
      E[re] = e, p ? W(p, [R, M]) : M();
    },
    clone(R) {
      const K = $s(R, t, n, r);
      return K.afterLeave = () => {
        q.afterLeave && q.afterLeave();
      }, K.delayLeave = (re, Z, M) => {
        q.delayLeave ? q.delayLeave(re, Z, M) : M();
      }, K.delayedLeave = () => {
        q.delayedLeave && q.delayedLeave();
      }, K;
    }
  };
  return q;
}
function ys(e) {
  if (os(e))
    return e = Ut(e), e.children = null, e;
}
function Nr(e) {
  if (!os(e))
    return ss(e.type) && e.children ? Rl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && J(n.default))
      return n.default();
  }
}
function bn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    bn(
      ss(n.type) && Nr(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const r = n.isHydrating ? n.pendingBranch : n.activeBranch;
      r && bn(r, t.clone(r));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ve && $(e.children)) {
    const n = Hl(e.children, !1);
    n && bn(n, t);
  }
}
function Tl(e, t = !1, n) {
  let r = [], s = 0;
  for (let o = 0; o < e.length; o++) {
    let i = e[o];
    const l = n == null ? i.key : String(n) + String(i.key != null ? i.key : o);
    i.type === ve ? (i.patchFlag & 128 && s++, r = r.concat(
      Tl(i.children, t, l)
    )) : (t || i.type !== Oe) && r.push(l != null ? Ut(i, { key: l }) : i);
  }
  if (s > 1)
    for (let o = 0; o < r.length; o++)
      r[o].patchFlag = -2;
  return r;
}
function nr(e) {
  if (e.component)
    return nr(e.component.subTree);
  if (e.type === ve) {
    const t = $(e.children) && Hl(e.children, !1);
    return t ? nr(t) : void 0;
  }
  if (e.type !== Oe)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ke(e, t) {
  return J(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ae({ name: e.name }, t, { setup: e })
  ) : e;
}
function wu() {
  const e = rt();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Ol(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Lo(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Mr = /* @__PURE__ */ new WeakMap();
function Qn(e, t, n, r, s = !1) {
  if ($(e)) {
    e.forEach(
      (y, A) => Qn(
        y,
        t && ($(t) ? t[A] : t),
        n,
        r,
        s
      )
    );
    return;
  }
  if (kn(r) && !s) {
    r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && Qn(e, t, n, r.component.subTree);
    return;
  }
  const o = r.shapeFlag & 4 ? cs(r.component) : r.el, i = s ? null : o, { i: l, r: a } = e, u = t && t.r, c = l.refs === ce ? l.refs = {} : l.refs, f = l.setupState, p = /* @__PURE__ */ ie(f), h = f === ce ? Ui : (y) => Lo(c, y) ? !1 : ae(p, y), x = (y, A) => !(A && Lo(c, A));
  if (u != null && u !== a) {
    if (Fo(t), ge(u))
      c[u] = null, h(u) && (f[u] = null);
    else if (/* @__PURE__ */ Pe(u)) {
      const y = t;
      x(u, y.k) && (u.value = null), y.k && (c[y.k] = null);
    }
  }
  if (J(a))
    fr(a, l, 12, [i, c]);
  else {
    const y = ge(a), A = /* @__PURE__ */ Pe(a);
    if (y || A) {
      const I = () => {
        if (e.f) {
          const _ = y ? h(a) ? f[a] : c[a] : x() || !e.k ? a.value : c[e.k];
          if (s)
            $(_) && no(_, o);
          else if ($(_))
            _.includes(o) || _.push(o);
          else if (y)
            c[a] = [o], h(a) && (f[a] = c[a]);
          else {
            const b = [o];
            x(a, e.k) && (a.value = b), e.k && (c[e.k] = b);
          }
        } else y ? (c[a] = i, h(a) && (f[a] = i)) : A && (x(a, e.k) && (a.value = i), e.k && (c[e.k] = i));
      };
      if (i) {
        const _ = () => {
          I(), Mr.delete(e);
        };
        _.id = -1, Mr.set(e, _), ze(_, n);
      } else
        Fo(e), I();
    }
  }
}
function Fo(e) {
  const t = Mr.get(e);
  t && (t.flags |= 8, Mr.delete(e));
}
Jr().requestIdleCallback;
Jr().cancelIdleCallback;
const kn = (e) => !!e.type.__asyncLoader, os = (e) => e.type.__isKeepAlive;
function _u(e, t) {
  Pl(e, "a", t);
}
function Su(e, t) {
  Pl(e, "da", t);
}
function Pl(e, t, n = De) {
  const r = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (rr(t, r, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      os(s.parent.vnode) && Au(r, t, n, s), s = s.parent;
  }
}
function Au(e, t, n, r) {
  const s = rr(
    t,
    e,
    r,
    !0
    /* prepend */
  ), o = rr(
    "um",
    () => no(r[t], s),
    n
  );
  o.flags = 16;
}
function rr(e, t, n = De, r = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...i) => {
      Rt();
      const l = pr(n), a = at(t, n, e, i);
      return l(), It(), a;
    });
    return r ? s.unshift(o) : s.push(o), o;
  }
}
const Kt = (e) => (t, n = De) => {
  (!ir || e === "sp") && rr(e, (...r) => t(...r), n);
}, Cu = Kt("bm"), wn = Kt("m"), Eu = Kt(
  "bu"
), is = Kt("u"), Tn = Kt(
  "bum"
), Nl = Kt("um"), ku = Kt(
  "sp"
), Ru = Kt("rtg"), Iu = Kt("rtc");
function Tu(e, t = De) {
  rr("ec", e, t);
}
const Ml = "components";
function Jm(e, t) {
  return Ll(Ml, e, !0, t) || e;
}
const Vl = /* @__PURE__ */ Symbol.for("v-ndc");
function vn(e) {
  return ge(e) ? Ll(Ml, e, !1) || e : e || Vl;
}
function Ll(e, t, n = !0, r = !1) {
  const s = Le || De;
  if (s) {
    const o = s.type;
    {
      const l = pf(
        o,
        !1
      );
      if (l && (l === t || l === je(t) || l === Qr(je(t))))
        return o;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Do(s[e] || o[e], t) || // global registration
      Do(s.appContext[e], t)
    );
    return !i && r ? o : i;
  }
}
function Do(e, t) {
  return e && (e[t] || e[je(t)] || e[Qr(je(t))]);
}
function Vr(e, t, n, r) {
  let s;
  const o = n, i = $(e);
  if (i || ge(e)) {
    const l = i && /* @__PURE__ */ tn(e);
    let a = !1, u = !1;
    l && (a = !/* @__PURE__ */ et(e), u = /* @__PURE__ */ Tt(e), e = Zr(e)), s = new Array(e.length);
    for (let c = 0, f = e.length; c < f; c++)
      s[c] = t(
        a ? u ? rn(lt(e[c])) : lt(e[c]) : e[c],
        c,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let l = 0; l < e; l++)
        s[l] = t(l + 1, l, void 0, o);
    }
  else if (fe(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (l, a) => t(l, a, void 0, o)
      );
    else {
      const l = Object.keys(e);
      s = new Array(l.length);
      for (let a = 0, u = l.length; a < u; a++) {
        const c = l[a];
        s[a] = t(e[c], c, a, o);
      }
    }
  else
    s = [];
  return s;
}
function Ym(e, t) {
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if ($(r))
      for (let s = 0; s < r.length; s++)
        e[r[s].name] = r[s].fn;
    else r && (e[r.name] = r.key ? (...s) => {
      const o = r.fn(...s);
      return o && (o.key = r.key), o;
    } : r.fn);
  }
  return e;
}
function mt(e, t, n, r, s, o) {
  if (n == null && (n = {}), Le.ce || Le.parent && kn(Le.parent) && Le.parent.ce) {
    const u = n, c = Object.keys(u).length > 0;
    return t !== "default" && (u.name = t), X(), ye(
      ve,
      null,
      [Se("slot", u, r)],
      c ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const l = Gt.length;
  X();
  let a;
  try {
    const u = i && Fl(i(n)), c = n.key || o || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    u && u.key;
    a = ye(
      ve,
      {
        key: (c && !tt(c) ? c : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!u && r ? "_fb" : "")
      },
      u || (r ? r() : []),
      u && e._ === 1 ? 64 : -2
    );
  } catch (u) {
    for (let c = Gt.length; c > l; c--) po();
    throw u;
  } finally {
    i && i._c && (i._d = !0);
  }
  return a.scopeId && (a.slotScopeIds = [a.scopeId + "-s"]), a;
}
function Fl(e) {
  return e.some((t) => On(t) ? !(t.type === Oe || t.type === ve && !Fl(t.children)) : !0) ? e : null;
}
const zs = (e) => e ? ca(e) ? cs(e) : zs(e.parent) : null, Jn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ae(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => zs(e.parent),
    $root: (e) => zs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => $l(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      ns(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = dr.bind(e.proxy)),
    $watch: (e) => gu.bind(e)
  })
), xs = (e, t) => e !== ce && !e.__isScriptSetup && ae(e, t), Ou = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: r, data: s, props: o, accessCache: i, type: l, appContext: a } = e;
    if (t[0] !== "$") {
      const p = i[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return r[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (xs(r, t))
          return i[t] = 1, r[t];
        if (s !== ce && ae(s, t))
          return i[t] = 2, s[t];
        if (ae(o, t))
          return i[t] = 3, o[t];
        if (n !== ce && ae(n, t))
          return i[t] = 4, n[t];
        Gs && (i[t] = 0);
      }
    }
    const u = Jn[t];
    let c, f;
    if (u)
      return t === "$attrs" && Fe(e.attrs, "get", ""), u(e);
    if (
      // css module (injected by vue-loader)
      (c = l.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== ce && ae(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      f = a.config.globalProperties, ae(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: r, setupState: s, ctx: o } = e;
    return xs(s, t) ? (s[t] = n, !0) : r !== ce && ae(r, t) ? (r[t] = n, !0) : ae(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: s, props: o, type: i }
  }, l) {
    let a;
    return !!(n[l] || e !== ce && l[0] !== "$" && ae(e, l) || xs(t, l) || ae(o, l) || ae(r, l) || ae(Jn, l) || ae(s.config.globalProperties, l) || (a = i.__cssModules) && a[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ae(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Pu() {
  return Dl().slots;
}
function Nu() {
  return Dl().attrs;
}
function Dl(e) {
  const t = rt();
  return t.setupContext || (t.setupContext = da(t));
}
function Lr(e) {
  return $(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function jl(e, t) {
  return !e || !t ? e || t : $(e) && $(t) ? e.concat(t) : Ae({}, Lr(e), Lr(t));
}
let Gs = !0;
function Mu(e) {
  const t = $l(e), n = e.proxy, r = e.ctx;
  Gs = !1, t.beforeCreate && jo(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: o,
    methods: i,
    watch: l,
    provide: a,
    inject: u,
    // lifecycle
    created: c,
    beforeMount: f,
    mounted: p,
    beforeUpdate: h,
    updated: x,
    activated: y,
    deactivated: A,
    beforeDestroy: I,
    beforeUnmount: _,
    destroyed: b,
    unmounted: E,
    render: j,
    renderTracked: W,
    renderTriggered: q,
    errorCaptured: R,
    serverPrefetch: K,
    // public API
    expose: re,
    inheritAttrs: Z,
    // assets
    components: M,
    directives: se,
    filters: xe
  } = t;
  if (u && Vu(u, r, null), i)
    for (const ne in i) {
      const oe = i[ne];
      J(oe) && (r[ne] = oe.bind(n));
    }
  if (s) {
    const ne = s.call(n, n);
    fe(ne) && (e.data = /* @__PURE__ */ ur(ne));
  }
  if (Gs = !0, o)
    for (const ne in o) {
      const oe = o[ne], We = J(oe) ? oe.bind(n, n) : J(oe.get) ? oe.get.bind(n, n) : Et, z = !J(oe) && J(oe.set) ? oe.set.bind(n) : Et, Qe = ee({
        get: We,
        set: z
      });
      Object.defineProperty(r, ne, {
        enumerable: !0,
        configurable: !0,
        get: () => Qe.value,
        set: (Te) => Qe.value = Te
      });
    }
  if (l)
    for (const ne in l)
      Bl(l[ne], r, n, ne);
  if (a) {
    const ne = J(a) ? a.call(n) : a;
    Reflect.ownKeys(ne).forEach((oe) => {
      nn(oe, ne[oe]);
    });
  }
  c && jo(c, e, "c");
  function te(ne, oe) {
    $(oe) ? oe.forEach((We) => ne(We.bind(n))) : oe && ne(oe.bind(n));
  }
  if (te(Cu, f), te(wn, p), te(Eu, h), te(is, x), te(_u, y), te(Su, A), te(Tu, R), te(Iu, W), te(Ru, q), te(Tn, _), te(Nl, E), te(ku, K), $(re))
    if (re.length) {
      const ne = e.exposed || (e.exposed = {});
      re.forEach((oe) => {
        Object.defineProperty(ne, oe, {
          get: () => n[oe],
          set: (We) => n[oe] = We,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  j && e.render === Et && (e.render = j), Z != null && (e.inheritAttrs = Z), M && (e.components = M), se && (e.directives = se), K && Ol(e);
}
function Vu(e, t, n = Et) {
  $(e) && (e = qs(e));
  for (const r in e) {
    const s = e[r];
    let o;
    fe(s) ? "default" in s ? o = Ue(
      s.from || r,
      s.default,
      !0
    ) : o = Ue(s.from || r) : o = Ue(s), /* @__PURE__ */ Pe(o) ? Object.defineProperty(t, r, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (i) => o.value = i
    }) : t[r] = o;
  }
}
function jo(e, t, n) {
  at(
    $(e) ? e.map((r) => r.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Bl(e, t, n, r) {
  let s = r.includes(".") ? El(n, r) : () => n[r];
  if (ge(e)) {
    const o = t[e];
    J(o) && He(s, o);
  } else if (J(e))
    He(s, e.bind(n));
  else if (fe(e))
    if ($(e))
      e.forEach((o) => Bl(o, t, n, r));
    else {
      const o = J(e.handler) ? e.handler.bind(n) : t[e.handler];
      J(o) && He(s, o, e);
    }
}
function $l(e) {
  const t = e.type, { mixins: n, extends: r } = t, {
    mixins: s,
    optionsCache: o,
    config: { optionMergeStrategies: i }
  } = e.appContext, l = o.get(t);
  let a;
  return l ? a = l : !s.length && !n && !r ? a = t : (a = {}, s.length && s.forEach(
    (u) => Fr(a, u, i, !0)
  ), Fr(a, t, i)), fe(t) && o.set(t, a), a;
}
function Fr(e, t, n, r = !1) {
  const { mixins: s, extends: o } = t;
  o && Fr(e, o, n, !0), s && s.forEach(
    (i) => Fr(e, i, n, !0)
  );
  for (const i in t)
    if (!(r && i === "expose")) {
      const l = Lu[i] || n && n[i];
      e[i] = l ? l(e[i], t[i]) : t[i];
    }
  return e;
}
const Lu = {
  data: Bo,
  props: $o,
  emits: $o,
  // objects
  methods: Gn,
  computed: Gn,
  // lifecycle
  beforeCreate: $e,
  created: $e,
  beforeMount: $e,
  mounted: $e,
  beforeUpdate: $e,
  updated: $e,
  beforeDestroy: $e,
  beforeUnmount: $e,
  destroyed: $e,
  unmounted: $e,
  activated: $e,
  deactivated: $e,
  errorCaptured: $e,
  serverPrefetch: $e,
  // assets
  components: Gn,
  directives: Gn,
  // watch
  watch: Du,
  // provide / inject
  provide: Bo,
  inject: Fu
};
function Bo(e, t) {
  return t ? e ? function() {
    return Ae(
      J(e) ? e.call(this, this) : e,
      J(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Fu(e, t) {
  return Gn(qs(e), qs(t));
}
function qs(e) {
  if ($(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function $e(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Gn(e, t) {
  return e ? Ae(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function $o(e, t) {
  return e ? $(e) && $(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ae(
    /* @__PURE__ */ Object.create(null),
    Lr(e),
    Lr(t ?? {})
  ) : t;
}
function Du(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ae(/* @__PURE__ */ Object.create(null), e);
  for (const r in t)
    n[r] = $e(e[r], t[r]);
  return n;
}
function zl() {
  return {
    app: null,
    config: {
      isNativeTag: Ui,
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
let ju = 0;
function Bu(e, t) {
  return function(r, s = null) {
    J(r) || (r = Ae({}, r)), s != null && !fe(s) && (s = null);
    const o = zl(), i = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const u = o.app = {
      _uid: ju++,
      _component: r,
      _props: s,
      _container: null,
      _context: o,
      _instance: null,
      version: mf,
      get config() {
        return o.config;
      },
      set config(c) {
      },
      use(c, ...f) {
        return i.has(c) || (c && J(c.install) ? (i.add(c), c.install(u, ...f)) : J(c) && (i.add(c), c(u, ...f))), u;
      },
      mixin(c) {
        return o.mixins.includes(c) || o.mixins.push(c), u;
      },
      component(c, f) {
        return f ? (o.components[c] = f, u) : o.components[c];
      },
      directive(c, f) {
        return f ? (o.directives[c] = f, u) : o.directives[c];
      },
      mount(c, f, p) {
        if (!a) {
          const h = u._ceVNode || Se(r, s);
          return h.appContext = o, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(h, c, p), a = !0, u._container = c, c.__vue_app__ = u, cs(h.component);
        }
      },
      onUnmount(c) {
        l.push(c);
      },
      unmount() {
        a && (at(
          l,
          u._instance,
          16
        ), e(null, u._container), delete u._container.__vue_app__);
      },
      provide(c, f) {
        return o.provides[c] = f, u;
      },
      runWithContext(c) {
        const f = yn;
        yn = u;
        try {
          return c();
        } finally {
          yn = f;
        }
      }
    };
    return u;
  };
}
let yn = null;
function Gl(e, t, n = ce) {
  const r = rt(), s = je(t), o = on(t), i = ql(e, s), l = tu((a, u) => {
    let c, f = ce, p;
    return mu(() => {
      const h = e[s];
      Me(c, h) && (c = h, u());
    }), {
      get() {
        return a(), n.get ? n.get(c) : c;
      },
      set(h) {
        const x = n.set ? n.set(h) : h;
        if (!Me(x, c) && !(f !== ce && Me(h, f)))
          return;
        const y = r.vnode.props, A = !!(y && // check if parent has passed v-model
        (t in y || s in y || o in y) && (`onUpdate:${t}` in y || `onUpdate:${s}` in y || `onUpdate:${o}` in y));
        A || (c = h, u()), r.emit(`update:${t}`, x), Me(h, f) && (Me(h, x) && !Me(x, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        A && f !== ce && !Me(x, c)) && u(), f = h, p = x;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let a = 0;
    return {
      next() {
        return a < 2 ? { value: a++ ? i || ce : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const ql = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${je(t)}Modifiers`] || e[`${on(t)}Modifiers`];
function $u(e, t, ...n) {
  if (e.isUnmounted) return;
  const r = e.vnode.props || ce;
  let s = n;
  const o = t.startsWith("update:"), i = o && ql(r, t.slice(7));
  i && (i.trim && (s = n.map((c) => ge(c) ? c.trim() : c)), i.number && (s = s.map(cr)));
  let l, a = r[l = ps(t)] || // also try camelCase event handler (#2249)
  r[l = ps(je(t))];
  !a && o && (a = r[l = ps(on(t))]), a && at(
    a,
    e,
    6,
    s
  );
  const u = r[l + "Once"];
  if (u) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, at(
      u,
      e,
      6,
      s
    );
  }
}
const zu = /* @__PURE__ */ new WeakMap();
function Ul(e, t, n = !1) {
  const r = n ? zu : t.emitsCache, s = r.get(e);
  if (s !== void 0)
    return s;
  const o = e.emits;
  let i = {}, l = !1;
  if (!J(e)) {
    const a = (u) => {
      const c = Ul(u, t, !0);
      c && (l = !0, Ae(i, c));
    };
    !n && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !o && !l ? (fe(e) && r.set(e, null), null) : ($(o) ? o.forEach((a) => i[a] = null) : Ae(i, o), fe(e) && r.set(e, i), i);
}
function ls(e, t) {
  return !e || !Ur(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ae(e, t[0].toLowerCase() + t.slice(1)) || ae(e, on(t)) || ae(e, t));
}
function zo(e) {
  const {
    type: t,
    vnode: n,
    proxy: r,
    withProxy: s,
    propsOptions: [o],
    slots: i,
    attrs: l,
    emit: a,
    render: u,
    renderCache: c,
    props: f,
    data: p,
    setupState: h,
    ctx: x,
    inheritAttrs: y
  } = e, A = Pr(e);
  let I, _;
  try {
    if (n.shapeFlag & 4) {
      const E = s || r, j = E;
      I = Ct(
        u.call(
          j,
          E,
          c,
          f,
          h,
          p,
          x
        )
      ), _ = l;
    } else {
      const E = t;
      I = Ct(
        E.length > 1 ? E(
          f,
          { attrs: l, slots: i, emit: a }
        ) : E(
          f,
          null
        )
      ), _ = t.props ? l : Gu(l);
    }
  } catch (E) {
    Gt.length = 0, ts(E, e, 1), I = Se(Oe);
  }
  let b = I;
  if (_ && y !== !1) {
    const E = Object.keys(_), { shapeFlag: j } = b;
    E.length && j & 7 && (o && E.some(Hr) && (_ = qu(
      _,
      o
    )), b = Ut(b, _, !1, !0));
  }
  if (n.dirs && (b = Ut(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const E = ss(b.type) && Nr(b) || b;
    bn(E, n.transition);
  }
  return I = b, Pr(A), I;
}
function Hl(e, t = !0) {
  let n;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    if (On(s)) {
      if (s.type !== Oe || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Gu = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Ur(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, qu = (e, t) => {
  const n = {};
  for (const r in e)
    (!Hr(r) || !(r.slice(9) in t)) && (n[r] = e[r]);
  return n;
};
function Uu(e, t, n) {
  const { props: r, children: s, component: o } = e, { props: i, children: l, patchFlag: a } = t, u = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return r ? Go(r, i, u) : !!i;
    if (a & 8) {
      const c = t.dynamicProps;
      for (let f = 0; f < c.length; f++) {
        const p = c[f];
        if (Kl(i, r, p) && !ls(u, p))
          return !0;
      }
    }
  } else
    return (s || l) && (!l || !l.$stable) ? !0 : r === i ? !1 : r ? i ? Go(r, i, u) : !0 : !!i;
  return !1;
}
function Go(e, t, n) {
  const r = Object.keys(t);
  if (r.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < r.length; s++) {
    const o = r[s];
    if (!ae(e, o) || Kl(t, e, o) && !ls(n, o))
      return !0;
  }
  return !1;
}
function Kl(e, t, n) {
  const r = e[n], s = t[n];
  return n === "style" && fe(r) && fe(s) ? !ht(r, s) : r !== s;
}
function Hu({ vnode: e, parent: t, suspense: n }, r) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = r, e = s), s === e)
      (e = t.vnode).el = r, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = r);
}
const Wl = {}, Ql = () => Object.create(Wl), Jl = (e) => Object.getPrototypeOf(e) === Wl;
function Ku(e, t, n, r = !1) {
  const s = {}, o = Ql();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Yl(e, t, s, o);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = r ? s : /* @__PURE__ */ hl(s) : e.type.props ? e.props = s : e.props = o, e.attrs = o;
}
function Wu(e, t, n, r) {
  const {
    props: s,
    attrs: o,
    vnode: { patchFlag: i }
  } = e, l = /* @__PURE__ */ ie(s), [a] = e.propsOptions;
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
        let p = c[f];
        if (ls(e.emitsOptions, p))
          continue;
        const h = t[p];
        if (a)
          if (ae(o, p))
            h !== o[p] && (o[p] = h, u = !0);
          else {
            const x = je(p);
            s[x] = Us(
              a,
              l,
              x,
              h,
              e,
              !1
            );
          }
        else
          h !== o[p] && (o[p] = h, u = !0);
      }
    }
  } else {
    Yl(e, t, s, o) && (u = !0);
    let c;
    for (const f in l)
      (!t || // for camelCase
      !ae(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = on(f)) === f || !ae(t, c))) && (a ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[c] !== void 0) && (s[f] = Us(
        a,
        l,
        f,
        void 0,
        e,
        !0
      )) : delete s[f]);
    if (o !== l)
      for (const f in o)
        (!t || !ae(t, f)) && (delete o[f], u = !0);
  }
  u && Bt(e.attrs, "set", "");
}
function Yl(e, t, n, r) {
  const [s, o] = e.propsOptions;
  let i = !1, l;
  if (t)
    for (let a in t) {
      if (Hn(a))
        continue;
      const u = t[a];
      let c;
      s && ae(s, c = je(a)) ? !o || !o.includes(c) ? n[c] = u : (l || (l = {}))[c] = u : ls(e.emitsOptions, a) || (!(a in r) || u !== r[a]) && (r[a] = u, i = !0);
    }
  if (o) {
    const a = /* @__PURE__ */ ie(n), u = l || ce;
    for (let c = 0; c < o.length; c++) {
      const f = o[c];
      n[f] = Us(
        s,
        a,
        f,
        u[f],
        e,
        !ae(u, f)
      );
    }
  }
  return i;
}
function Us(e, t, n, r, s, o) {
  const i = e[n];
  if (i != null) {
    const l = ae(i, "default");
    if (l && r === void 0) {
      const a = i.default;
      if (i.type !== Function && !i.skipFactory && J(a)) {
        const { propsDefaults: u } = s;
        if (n in u)
          r = u[n];
        else {
          const c = pr(s);
          r = u[n] = a.call(
            null,
            t
          ), c();
        }
      } else
        r = a;
      s.ce && s.ce._setProp(n, r);
    }
    i[
      0
      /* shouldCast */
    ] && (o && !l ? r = !1 : i[
      1
      /* shouldCastTrue */
    ] && (r === "" || r === on(n)) && (r = !0));
  }
  return r;
}
const Qu = /* @__PURE__ */ new WeakMap();
function Xl(e, t, n = !1) {
  const r = n ? Qu : t.propsCache, s = r.get(e);
  if (s)
    return s;
  const o = e.props, i = {}, l = [];
  let a = !1;
  if (!J(e)) {
    const c = (f) => {
      a = !0;
      const [p, h] = Xl(f, t, !0);
      Ae(i, p), h && l.push(...h);
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!o && !a)
    return fe(e) && r.set(e, mn), mn;
  if ($(o))
    for (let c = 0; c < o.length; c++) {
      const f = je(o[c]);
      qo(f) && (i[f] = ce);
    }
  else if (o)
    for (const c in o) {
      const f = je(c);
      if (qo(f)) {
        const p = o[c], h = i[f] = $(p) || J(p) ? { type: p } : Ae({}, p), x = h.type;
        let y = !1, A = !0;
        if ($(x))
          for (let I = 0; I < x.length; ++I) {
            const _ = x[I], b = J(_) && _.name;
            if (b === "Boolean") {
              y = !0;
              break;
            } else b === "String" && (A = !1);
          }
        else
          y = J(x) && x.name === "Boolean";
        h[
          0
          /* shouldCast */
        ] = y, h[
          1
          /* shouldCastTrue */
        ] = A, (y || ae(h, "default")) && l.push(f);
      }
    }
  const u = [i, l];
  return fe(e) && r.set(e, u), u;
}
function qo(e) {
  return e[0] !== "$" && !Hn(e);
}
const uo = (e) => e === "_" || e === "_ctx" || e === "$stable", fo = (e) => $(e) ? e.map(Ct) : [Ct(e)], Ju = (e, t, n) => {
  if (t._n)
    return t;
  const r = Be((...s) => fo(t(...s)), n);
  return r._c = !1, r;
}, Zl = (e, t, n) => {
  const r = e._ctx;
  for (const s in e) {
    if (uo(s)) continue;
    const o = e[s];
    if (J(o))
      t[s] = Ju(s, o, r);
    else if (o != null) {
      const i = fo(o);
      t[s] = () => i;
    }
  }
}, ea = (e, t) => {
  const n = fo(t);
  e.slots.default = () => n;
}, ta = (e, t, n) => {
  for (const r in t)
    (n || !uo(r)) && (e[r] = t[r]);
}, Yu = (e, t, n) => {
  const r = e.slots = Ql();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (ta(r, t, n), n && Qi(r, "_", s, !0)) : Zl(t, r);
  } else t && ea(e, t);
}, Xu = (e, t, n) => {
  const { vnode: r, slots: s } = e;
  let o = !0, i = ce;
  if (r.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? o = !1 : ta(s, t, n) : (o = !t.$stable, Zl(t, s)), i = t;
  } else t && (ea(e, t), i = { default: 1 });
  if (o)
    for (const l in s)
      !uo(l) && i[l] == null && delete s[l];
}, ze = sf;
function Zu(e) {
  return ef(e);
}
function ef(e, t) {
  const n = Jr();
  n.__VUE__ = !0;
  const {
    insert: r,
    remove: s,
    patchProp: o,
    createElement: i,
    createText: l,
    createComment: a,
    setText: u,
    setElementText: c,
    parentNode: f,
    nextSibling: p,
    setScopeId: h = Et,
    insertStaticContent: x
  } = e, y = (d, m, g, v = null, w = null, C = null, T = void 0, N = null, P = !!m.dynamicChildren) => {
    if (d === m)
      return;
    d && !hn(d, m) && (v = S(d), Te(d, w, C, !0), d = null), m.patchFlag === -2 && (P = !1, m.dynamicChildren = null), m.dynamicChildren && d && d.dynamicChildren && d.dynamicChildren.hasOnce && (m.dynamicChildren === mn && (m.dynamicChildren = []), m.dynamicChildren.hasOnce = !0);
    const { type: k, ref: G, shapeFlag: V } = m;
    switch (k) {
      case as:
        A(d, m, g, v);
        break;
      case Oe:
        I(d, m, g, v);
        break;
      case _s:
        d == null && _(m, g, v, T);
        break;
      case ve:
        M(
          d,
          m,
          g,
          v,
          w,
          C,
          T,
          N,
          P
        );
        break;
      default:
        V & 1 ? j(
          d,
          m,
          g,
          v,
          w,
          C,
          T,
          N,
          P
        ) : V & 6 ? se(
          d,
          m,
          g,
          v,
          w,
          C,
          T,
          N,
          P
        ) : (V & 64 || V & 128) && k.process(
          d,
          m,
          g,
          v,
          w,
          C,
          T,
          N,
          P,
          O
        );
    }
    G != null && w ? Qn(G, d && d.ref, C, m || d, !m) : G == null && d && d.ref != null && Qn(d.ref, null, C, d, !0);
  }, A = (d, m, g, v) => {
    if (d == null)
      r(
        m.el = l(m.children),
        g,
        v
      );
    else {
      const w = m.el = d.el;
      m.children !== d.children && u(w, m.children);
    }
  }, I = (d, m, g, v) => {
    d == null ? r(
      m.el = a(m.children || ""),
      g,
      v
    ) : m.el = d.el;
  }, _ = (d, m, g, v) => {
    [d.el, d.anchor] = x(
      d.children,
      m,
      g,
      v,
      d.el,
      d.anchor
    );
  }, b = ({ el: d, anchor: m }, g, v) => {
    let w;
    for (; d && d !== m; )
      w = p(d), r(d, g, v), d = w;
    r(m, g, v);
  }, E = ({ el: d, anchor: m }) => {
    let g;
    for (; d && d !== m; )
      g = p(d), s(d), d = g;
    s(m);
  }, j = (d, m, g, v, w, C, T, N, P) => {
    if (m.type === "svg" ? T = "svg" : m.type === "math" && (T = "mathml"), d == null)
      W(
        m,
        g,
        v,
        w,
        C,
        T,
        N,
        P
      );
    else {
      const k = d.el && d.el._isVueCE ? d.el : null;
      try {
        k && k._beginPatch(), K(
          d,
          m,
          w,
          C,
          T,
          N,
          P
        );
      } finally {
        k && k._endPatch();
      }
    }
  }, W = (d, m, g, v, w, C, T, N) => {
    let P, k;
    const { props: G, shapeFlag: V, transition: U, dirs: Q } = d;
    if (P = d.el = i(
      d.type,
      C,
      G && G.is,
      G
    ), V & 8 ? c(P, d.children) : V & 16 && R(
      d.children,
      P,
      null,
      v,
      w,
      ws(d, C),
      T,
      N
    ), Q && an(d, null, v, "created"), q(P, d, d.scopeId, T, v), G) {
      for (const he in G)
        he !== "value" && !Hn(he) && o(P, he, null, G[he], C, v);
      "value" in G && o(P, "value", null, G.value, C), (k = G.onVnodeBeforeMount) && xt(k, v, d);
    }
    Q && an(d, null, v, "beforeMount");
    const le = tf(w, U);
    le ? U.beforeEnter(P) : U && !U.persisted && (P[rf] = !0), r(P, m, g), ((k = G && G.onVnodeMounted) || le || Q) && ze(() => {
      try {
        k && xt(k, v, d), le && U.enter(P), Q && an(d, null, v, "mounted");
      } finally {
      }
    }, w);
  }, q = (d, m, g, v, w) => {
    if (g && h(d, g), v)
      for (let C = 0; C < v.length; C++)
        h(d, v[C]);
    if (w) {
      let C = w.subTree;
      if (m === C || sa(C.type) && (C.ssContent === m || C.ssFallback === m)) {
        const T = w.vnode;
        q(
          d,
          T,
          T.scopeId,
          T.slotScopeIds,
          w.parent
        );
      }
    }
  }, R = (d, m, g, v, w, C, T, N, P = 0) => {
    for (let k = P; k < d.length; k++) {
      const G = d[k] = N ? Dt(d[k]) : Ct(d[k]);
      y(
        null,
        G,
        m,
        g,
        v,
        w,
        C,
        T,
        N
      );
    }
  }, K = (d, m, g, v, w, C, T) => {
    const N = m.el = d.el;
    let { patchFlag: P, dynamicChildren: k, dirs: G } = m;
    P |= d.patchFlag & 16;
    const V = d.props || ce, U = m.props || ce;
    let Q;
    if (g && cn(g, !1), (Q = U.onVnodeBeforeUpdate) && xt(Q, g, m, d), G && an(m, d, g, "beforeUpdate"), g && cn(g, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    k && (!d.dynamicChildren || d.dynamicChildren.length !== k.length) && (P = 0, T = !1, k = null), (V.innerHTML && U.innerHTML == null || V.textContent && U.textContent == null) && c(N, ""), k ? re(
      d.dynamicChildren,
      k,
      N,
      g,
      v,
      ws(m, w),
      C
    ) : T || oe(
      d,
      m,
      N,
      null,
      g,
      v,
      ws(m, w),
      C,
      !1
    ), P > 0) {
      if (P & 16)
        Z(N, V, U, g, w);
      else if (P & 2 && V.class !== U.class && o(N, "class", null, U.class, w), P & 4 && o(N, "style", V.style, U.style, w), P & 8) {
        const le = m.dynamicProps;
        for (let he = 0; he < le.length; he++) {
          const pe = le[he], Ce = V[pe], Ne = U[pe];
          (Ne !== Ce || pe === "value") && o(N, pe, Ce, Ne, w, g);
        }
      }
      P & 1 && d.children !== m.children && c(N, m.children);
    } else !T && k == null && Z(N, V, U, g, w);
    ((Q = U.onVnodeUpdated) || G) && ze(() => {
      Q && xt(Q, g, m, d), G && an(m, d, g, "updated");
    }, v);
  }, re = (d, m, g, v, w, C, T) => {
    for (let N = 0; N < m.length; N++) {
      const P = d[N], k = m[N], G = P.el || Yn(P), V = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        G && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (P.type === ve || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !hn(P, k) || // - In the case of a component, it could contain anything.
        P.shapeFlag & 198) ? f(G) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          g
        )
      );
      y(
        P,
        k,
        V,
        null,
        v,
        w,
        C,
        T,
        !0
      );
    }
  }, Z = (d, m, g, v, w) => {
    if (m !== g) {
      if (m !== ce)
        for (const C in m)
          !Hn(C) && !(C in g) && o(
            d,
            C,
            m[C],
            null,
            w,
            v
          );
      for (const C in g) {
        if (Hn(C)) continue;
        const T = g[C], N = m[C];
        T !== N && C !== "value" && o(d, C, N, T, w, v);
      }
      "value" in g && o(d, "value", m.value, g.value, w);
    }
  }, M = (d, m, g, v, w, C, T, N, P) => {
    const k = m.el = d ? d.el : l(""), G = m.anchor = d ? d.anchor : l("");
    let { patchFlag: V, dynamicChildren: U, slotScopeIds: Q } = m;
    Q && (N = N ? N.concat(Q) : Q), d == null ? (r(k, g, v), r(G, g, v), R(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      m.children || [],
      g,
      G,
      w,
      C,
      T,
      N,
      P
    )) : V > 0 && V & 64 && U && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    d.dynamicChildren && d.dynamicChildren.length === U.length ? (re(
      d.dynamicChildren,
      U,
      g,
      w,
      C,
      T,
      N
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (m.key != null || w && m === w.subTree) && na(
      d,
      m,
      !0
      /* shallow */
    )) : oe(
      d,
      m,
      g,
      G,
      w,
      C,
      T,
      N,
      P
    );
  }, se = (d, m, g, v, w, C, T, N, P) => {
    m.slotScopeIds = N, d == null ? m.shapeFlag & 512 ? w.ctx.activate(
      m,
      g,
      v,
      T,
      P
    ) : xe(
      m,
      g,
      v,
      w,
      C,
      T,
      P
    ) : Ie(d, m, P);
  }, xe = (d, m, g, v, w, C, T) => {
    const N = d.component = cf(
      d,
      v,
      w
    );
    if (os(d) && (N.ctx.renderer = O), uf(N, !1, T), N.asyncDep) {
      if (w && w.registerDep(
        N,
        te,
        T,
        C
      ), !d.el) {
        const P = N.subTree = Se(Oe);
        I(null, P, m, g), d.placeholder = P.el;
      }
    } else
      te(
        N,
        d,
        m,
        g,
        w,
        C,
        T
      );
  }, Ie = (d, m, g) => {
    const v = m.component = d.component;
    if (Uu(d, m, g))
      if (v.asyncDep && !v.asyncResolved) {
        m.el = d.el, m.placeholder = d.placeholder, ne(v, m, g);
        return;
      } else
        v.next = m, v.update();
    else
      m.el = d.el, m.placeholder = d.placeholder, v.vnode = m;
  }, te = (d, m, g, v, w, C, T) => {
    const N = () => {
      if (d.isMounted) {
        let { next: V, bu: U, u: Q, parent: le, vnode: he } = d;
        {
          const bt = ra(d);
          if (bt) {
            V && (V.el = he.el, ne(d, V, T)), bt.asyncDep.then(() => {
              const Pt = () => {
                d.job.flags & 8 || (w && w.pendingBranch ? ze(Pt, w) : k());
              };
              Pt.flags = 48, ze(Pt, w);
            });
            return;
          }
        }
        let pe = V, Ce;
        cn(d, !1), V ? (V.el = he.el, ne(d, V, T)) : V = he, U && Er(U), (Ce = V.props && V.props.onVnodeBeforeUpdate) && xt(Ce, le, V, he), cn(d, !0);
        const Ne = zo(d), ut = d.subTree;
        d.subTree = Ne, y(
          ut,
          Ne,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            ut.el || Yn(ut)
          ),
          // anchor may have changed if it's in a fragment
          S(ut),
          d,
          w,
          C
        ), V.el = Ne.el, pe === null && Hu(d, Ne.el), Q && ze(Q, w), (Ce = V.props && V.props.onVnodeUpdated) && ze(
          () => xt(Ce, le, V, he),
          w
        );
      } else {
        let V;
        const { el: U, props: Q } = m, { bm: le, m: he, parent: pe, root: Ce, type: Ne } = d, ut = kn(m);
        cn(d, !1), le && Er(le), !ut && (V = Q && Q.onVnodeBeforeMount) && xt(V, pe, m), cn(d, !0);
        {
          Ce.ce && Ce.ce._hasShadowRoot() && Ce.ce._injectChildStyle(
            Ne,
            d.parent ? d.parent.type : void 0
          );
          const bt = d.subTree = zo(d);
          y(
            null,
            bt,
            g,
            v,
            d,
            w,
            C
          ), m.el = bt.el;
        }
        if (he && ze(he, w), !ut && (V = Q && Q.onVnodeMounted)) {
          const bt = m;
          ze(
            () => xt(V, pe, bt),
            w
          );
        }
        (m.shapeFlag & 256 || pe && kn(pe.vnode) && pe.vnode.shapeFlag & 256) && d.a && ze(d.a, w), d.isMounted = !0, m = g = v = null;
      }
    };
    d.scope.on();
    const P = d.effect = new Zi(N);
    d.scope.off();
    const k = d.update = P.run.bind(P), G = d.job = P.runIfDirty.bind(P);
    G.i = d, G.id = d.uid, P.scheduler = () => ns(G), cn(d, !0), k();
  }, ne = (d, m, g) => {
    m.component = d;
    const v = d.vnode.props;
    d.vnode = m, d.next = null, Wu(d, m.props, v, g), Xu(d, m.children, g), Rt(), xl(d), It();
  }, oe = (d, m, g, v, w, C, T, N, P = !1) => {
    const k = d && d.children, G = d ? d.shapeFlag : 0, V = m.children, { patchFlag: U, shapeFlag: Q } = m;
    if (U > 0) {
      if (U & 128) {
        z(
          k,
          V,
          g,
          v,
          w,
          C,
          T,
          N,
          P
        );
        return;
      } else if (U & 256) {
        We(
          k,
          V,
          g,
          v,
          w,
          C,
          T,
          N,
          P
        );
        return;
      }
    }
    Q & 8 ? (G & 16 && de(k, w, C), V !== k && c(g, V)) : G & 16 ? Q & 16 ? z(
      k,
      V,
      g,
      v,
      w,
      C,
      T,
      N,
      P
    ) : de(k, w, C, !0) : (G & 8 && c(g, ""), Q & 16 && R(
      V,
      g,
      v,
      w,
      C,
      T,
      N,
      P
    ));
  }, We = (d, m, g, v, w, C, T, N, P) => {
    d = d || mn, m = m || mn;
    const k = d.length, G = m.length, V = Math.min(k, G);
    let U;
    for (U = 0; U < V; U++) {
      const Q = m[U] = P ? Dt(m[U]) : Ct(m[U]);
      y(
        d[U],
        Q,
        g,
        null,
        w,
        C,
        T,
        N,
        P
      );
    }
    k > G ? de(
      d,
      w,
      C,
      !0,
      !1,
      V
    ) : R(
      m,
      g,
      v,
      w,
      C,
      T,
      N,
      P,
      V
    );
  }, z = (d, m, g, v, w, C, T, N, P) => {
    let k = 0;
    const G = m.length;
    let V = d.length - 1, U = G - 1;
    for (; k <= V && k <= U; ) {
      const Q = d[k], le = m[k] = P ? Dt(m[k]) : Ct(m[k]);
      if (hn(Q, le))
        y(
          Q,
          le,
          g,
          null,
          w,
          C,
          T,
          N,
          P
        );
      else
        break;
      k++;
    }
    for (; k <= V && k <= U; ) {
      const Q = d[V], le = m[U] = P ? Dt(m[U]) : Ct(m[U]);
      if (hn(Q, le))
        y(
          Q,
          le,
          g,
          null,
          w,
          C,
          T,
          N,
          P
        );
      else
        break;
      V--, U--;
    }
    if (k > V) {
      if (k <= U) {
        const Q = U + 1, le = Q < G ? m[Q].el : v;
        for (; k <= U; )
          y(
            null,
            m[k] = P ? Dt(m[k]) : Ct(m[k]),
            g,
            le,
            w,
            C,
            T,
            N,
            P
          ), k++;
      }
    } else if (k > U)
      for (; k <= V; )
        Te(d[k], w, C, !0), k++;
    else {
      const Q = k, le = k, he = /* @__PURE__ */ new Map();
      for (k = le; k <= U; k++) {
        const Je = m[k] = P ? Dt(m[k]) : Ct(m[k]);
        Je.key != null && he.set(Je.key, k);
      }
      let pe, Ce = 0;
      const Ne = U - le + 1;
      let ut = !1, bt = 0;
      const Pt = new Array(Ne);
      for (k = 0; k < Ne; k++) Pt[k] = 0;
      for (k = Q; k <= V; k++) {
        const Je = d[k];
        if (Ce >= Ne) {
          Te(Je, w, C, !0);
          continue;
        }
        let vt;
        if (Je.key != null)
          vt = he.get(Je.key);
        else
          for (pe = le; pe <= U; pe++)
            if (Pt[pe - le] === 0 && hn(Je, m[pe])) {
              vt = pe;
              break;
            }
        vt === void 0 ? Te(Je, w, C, !0) : (Pt[vt - le] = k + 1, vt >= bt ? bt = vt : ut = !0, y(
          Je,
          m[vt],
          g,
          null,
          w,
          C,
          T,
          N,
          P
        ), Ce++);
      }
      const So = ut ? nf(Pt) : mn;
      for (pe = So.length - 1, k = Ne - 1; k >= 0; k--) {
        const Je = le + k, vt = m[Je], Ao = m[Je + 1], Co = Je + 1 < G ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ao.el || Yn(Ao)
        ) : v;
        Pt[k] === 0 ? y(
          null,
          vt,
          g,
          Co,
          w,
          C,
          T,
          N,
          P
        ) : ut && (pe < 0 || k !== So[pe] ? Qe(vt, g, Co, 2) : pe--);
      }
    }
  }, Qe = (d, m, g, v, w = null) => {
    const { el: C, type: T, transition: N, children: P, shapeFlag: k } = d;
    if (k & 6) {
      Qe(d.component.subTree, m, g, v);
      return;
    }
    if (k & 128) {
      d.suspense.move(m, g, v);
      return;
    }
    if (k & 64) {
      T.move(d, m, g, O);
      return;
    }
    if (T === ve) {
      r(C, m, g);
      for (let V = 0; V < P.length; V++)
        Qe(P[V], m, g, v);
      r(d.anchor, m, g);
      return;
    }
    if (T === _s) {
      b(d, m, g);
      return;
    }
    if (v !== 2 && k & 1 && N)
      if (v === 0)
        N.persisted && !C[Ye] ? r(C, m, g) : (N.beforeEnter(C), r(C, m, g), ze(() => N.enter(C), w));
      else {
        const { leave: V, delayLeave: U, afterLeave: Q } = N, le = () => {
          d.ctx.isUnmounted ? s(C) : r(C, m, g);
        }, he = () => {
          const pe = C._isLeaving || !!C[Ye];
          C._isLeaving && C[Ye](
            !0
            /* cancelled */
          ), N.persisted && !pe ? le() : V(C, () => {
            le(), Q && Q();
          });
        };
        U ? U(C, le, he) : he();
      }
    else
      r(C, m, g);
  }, Te = (d, m, g, v = !1, w = !1) => {
    const {
      type: C,
      props: T,
      ref: N,
      children: P,
      dynamicChildren: k,
      shapeFlag: G,
      patchFlag: V,
      dirs: U,
      cacheIndex: Q,
      memo: le
    } = d;
    if ((V === -2 || k && k.hasOnce) && (w = !1), N != null && (Rt(), Qn(N, null, g, d, !0), It()), Q != null && (!d.ctx || d.ctx === m) && (m.renderCache[Q] = void 0), G & 256 && m.ctx.deactivate(d))
      return;
    const he = G & 1 && U, pe = !kn(d);
    let Ce;
    if (pe && (Ce = T && T.onVnodeBeforeUnmount) && xt(Ce, m, d), G & 6)
      be(d.component, g, v);
    else {
      if (G & 128) {
        d.suspense.unmount(g, v);
        return;
      }
      he && an(d, null, m, "beforeUnmount"), G & 64 ? d.type.remove(
        d,
        m,
        g,
        O,
        v
      ) : k && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !k.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (C !== ve || V > 0 && V & 64) ? de(
        k,
        m,
        g,
        !1,
        !0
      ) : (C === ve && V & 384 || !w && G & 16) && de(P, m, g), v && Ot(d);
    }
    const Ne = le != null && Q == null;
    (pe && (Ce = T && T.onVnodeUnmounted) || he || Ne) && ze(() => {
      Ce && xt(Ce, m, d), he && an(d, null, m, "unmounted"), Ne && (d.el = null);
    }, g);
  }, Ot = (d) => {
    const { type: m, el: g, anchor: v, transition: w } = d, C = m === ve;
    if (C && !w) {
      ct(g, v);
      return;
    }
    if (m === _s) {
      E(d), w && !w.persisted && w.afterLeave && w.afterLeave();
      return;
    }
    const T = C ? nr(d) : d, N = () => {
      C ? f(g) && ct(g, v) : s(g), w && !w.persisted && w.afterLeave && w.afterLeave();
    };
    if (T && T.shapeFlag & 1 && w && !w.persisted) {
      const { leave: P, delayLeave: k } = w, G = T.el, V = () => P(G, N);
      k ? k(G, N, V) : V();
    } else
      N();
  }, ct = (d, m) => {
    let g;
    for (; d !== m; )
      g = p(d), s(d), d = g;
    s(m);
  }, be = (d, m, g) => {
    const { bum: v, scope: w, job: C, subTree: T, um: N, m: P, a: k } = d;
    Uo(P), Uo(k), v && Er(v), w.stop(), C ? (C.flags |= 8, Te(T, d, m, g)) : T && (T.transition = d.vnode.transition, Te(T, d, m, g)), N && ze(N, m);
    const G = () => {
      d.isUnmounted = !0;
    };
    G.flags = 16, ze(G, m);
  }, de = (d, m, g, v = !1, w = !1, C = 0) => {
    for (let T = C; T < d.length; T++)
      Te(d[T], m, g, v, w);
  }, S = (d) => {
    if (d.shapeFlag & 6)
      return S(d.component.subTree);
    if (d.shapeFlag & 128)
      return d.suspense.next();
    const m = p(d.anchor || d.el), g = m && m[bu];
    return g ? p(g) : m;
  }, D = (d, m, g) => {
    const v = d && m._vnode ? void 0 : d && d.component ? d.component.uid : af();
    fu(() => {
      d == null ? m._vnode && Te(m._vnode, null, null, !0) : y(
        m._vnode || null,
        d,
        m,
        null,
        null,
        null,
        g
      ), m._vnode = d;
    }, v);
  }, O = {
    p: y,
    um: Te,
    m: Qe,
    r: Ot,
    mt: xe,
    mc: R,
    pc: oe,
    pbc: re,
    n: S,
    o: e
  };
  return {
    render: D,
    hydrate: void 0,
    createApp: Bu(D)
  };
}
function ws({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function cn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function tf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function na(e, t, n = !1) {
  const r = e.children, s = t.children;
  if ($(r) && $(s))
    for (let o = 0; o < r.length; o++) {
      const i = r[o];
      let l = s[o];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = s[o] = Dt(s[o]), l.el = i.el), !n && l.patchFlag !== -2 && na(i, l)), l.type === as && (l.patchFlag === -1 && (l = s[o] = Dt(l)), l.el = i.el), l.type === Oe && !l.el && (l.el = i.el);
    }
}
function nf(e) {
  const t = e.slice(), n = [0];
  let r, s, o, i, l;
  const a = e.length;
  for (r = 0; r < a; r++) {
    const u = e[r];
    if (u !== 0) {
      if (s = n[n.length - 1], e[s] < u) {
        t[r] = s, n.push(r);
        continue;
      }
      for (o = 0, i = n.length - 1; o < i; )
        l = o + i >> 1, e[n[l]] < u ? o = l + 1 : i = l;
      u < e[n[o]] && (o > 0 && (t[r] = n[o - 1]), n[o] = r);
    }
  }
  for (o = n.length, i = n[o - 1]; o-- > 0; )
    n[o] = i, i = t[i];
  return n;
}
function ra(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : ra(t);
}
function Uo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Yn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Yn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Yn(n.activeBranch) : null;
}
const sa = (e) => e.__isSuspense, rf = /* @__PURE__ */ Symbol("_deferredEnter");
function sf(e, t) {
  t && t.pendingBranch ? $(e) ? t.effects.push(...e) : t.effects.push(e) : uu(e);
}
const ve = /* @__PURE__ */ Symbol.for("v-fgt"), as = /* @__PURE__ */ Symbol.for("v-txt"), Oe = /* @__PURE__ */ Symbol.for("v-cmt"), _s = /* @__PURE__ */ Symbol.for("v-stc"), Gt = [];
let Xe = null;
function X(e = !1) {
  Gt.push(Xe = e ? null : []);
}
function po() {
  Gt.pop(), Xe = Gt[Gt.length - 1] || null;
}
let sr = 1;
function Dr(e, t = !1) {
  sr += e, e < 0 && Xe && t && (Xe.hasOnce = !0);
}
function oa(e) {
  return e.dynamicChildren = sr > 0 ? Xe || mn : null, po(), sr > 0 && Xe && Xe.push(e), e;
}
function Ve(e, t, n, r, s, o) {
  return oa(
    xn(
      e,
      t,
      n,
      r,
      s,
      o,
      !0
    )
  );
}
function ye(e, t, n, r, s) {
  return oa(
    Se(
      e,
      t,
      n,
      r,
      s,
      !0
    )
  );
}
function On(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function hn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const ia = ({ key: e }) => e ?? null, kr = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ge(e) || /* @__PURE__ */ Pe(e) || J(e) ? { i: Le, r: e, k: t, f: !!n } : e : null);
function xn(e, t = null, n = null, r = 0, s = null, o = e === ve ? 0 : 1, i = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && ia(t),
    ref: t && kr(t),
    scopeId: Sl,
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
    shapeFlag: o,
    patchFlag: r,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: Le
  };
  return l ? (Br(a, n), o & 128 && e.normalize(a)) : n && (a.shapeFlag |= ge(n) ? 8 : 16), sr > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Xe && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && Xe.push(a), a;
}
const Se = of;
function of(e, t = null, n = null, r = 0, s = null, o = !1) {
  if ((!e || e === Vl) && (e = Oe), On(e)) {
    const l = Ut(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Br(l, n), sr > 0 && !o && Xe && (l.shapeFlag & 6 ? Xe[Xe.indexOf(e)] = l : Xe.push(l)), l.patchFlag = -2, l;
  }
  if (hf(e) && (e = e.__vccOpts), t) {
    t = la(t);
    let { class: l, style: a } = t;
    l && !ge(l) && (t.class = kt(l)), fe(a) && (/* @__PURE__ */ es(a) && !$(a) && (a = Ae({}, a)), t.style = Ln(a));
  }
  const i = ge(e) ? 1 : sa(e) ? 128 : ss(e) ? 64 : fe(e) ? 4 : J(e) ? 2 : 0;
  return xn(
    e,
    t,
    n,
    r,
    s,
    i,
    o,
    !0
  );
}
function la(e) {
  return e ? /* @__PURE__ */ es(e) ? Ae({}, e) : Jl(e) ? Ae({}, e[fa] || e) : e : null;
}
function Ut(e, t, n = !1, r = !1) {
  const { props: s, ref: o, patchFlag: i, children: l, transition: a } = e, u = t ? nt(s || {}, t) : s, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: u,
    key: u && ia(u),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? $(o) ? o.concat(kr(t)) : [o, kr(t)] : kr(t)
    ) : o,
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
    patchFlag: t && e.type !== ve ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && Ut(e.ssContent),
    ssFallback: e.ssFallback && Ut(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return a && r && bn(
    c,
    a.clone(c)
  ), c;
}
function jr(e = " ", t = 0) {
  return Se(as, null, e, t);
}
function dt(e = "", t = !1) {
  return t ? (X(), ye(Oe, null, e)) : Se(Oe, null, e);
}
function Ct(e) {
  return e == null || typeof e == "boolean" ? Se(Oe) : $(e) ? Se(
    ve,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : On(e) ? Dt(e) : Se(as, null, String(e));
}
function Dt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ut(e);
}
function Br(e, t) {
  let n = 0;
  const { shapeFlag: r } = e;
  if (t == null)
    t = null;
  else if ($(t))
    n = 16;
  else if (typeof t == "object")
    if (r & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Br(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Jl(t) ? t._ctx = Le : s === 3 && Le && (Le.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (J(t)) {
    if (r & 65) {
      Br(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Le }, n = 32;
  } else
    t = String(t), r & 64 ? (n = 16, t = [jr(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function nt(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    for (const s in r)
      if (s === "class")
        t.class !== r.class && (t.class = kt([t.class, r.class]));
      else if (s === "style")
        t.style = Ln([t.style, r.style]);
      else if (Ur(s)) {
        const o = t[s], i = r[s];
        i && o !== i && !($(o) && o.includes(i)) ? t[s] = o ? [].concat(o, i) : i : i == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Hr(s) && (t[s] = i);
      } else s !== "" && (t[s] = r[s]);
  }
  return t;
}
function xt(e, t, n, r = null) {
  at(e, t, 7, [
    n,
    r
  ]);
}
const lf = /* @__PURE__ */ zl();
let aa = 0;
function af() {
  return aa;
}
function cf(e, t, n) {
  const r = e.type, s = (t ? t.appContext : e.appContext) || lf, o = {
    uid: aa++,
    vnode: e,
    type: r,
    parent: t,
    appContext: s,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Nc(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(s.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Xl(r, s),
    emitsOptions: Ul(r, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ce,
    // inheritAttrs
    inheritAttrs: r.inheritAttrs,
    // state
    ctx: ce,
    data: ce,
    props: ce,
    attrs: ce,
    slots: ce,
    refs: ce,
    setupState: ce,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = $u.bind(null, o), e.ce && e.ce(o), o;
}
let De = null;
const rt = () => De || Le;
let $r, or;
{
  const e = Jr(), t = (n, r) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(r), (o) => {
      s.length > 1 ? s.forEach((i) => i(o)) : s[0](o);
    };
  };
  $r = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => De = n
  ), or = t(
    "__VUE_SSR_SETTERS__",
    (n) => ir = n
  );
}
const pr = (e) => {
  const t = De;
  return $r(e), e.scope.on(), () => {
    e.scope.off(), $r(t);
  };
}, Ho = () => {
  De && De.scope.off(), $r(null);
};
function ca(e) {
  return e.vnode.shapeFlag & 4;
}
let ir = !1;
function uf(e, t = !1, n = !1) {
  t && or(t);
  const { props: r, children: s } = e.vnode, o = ca(e);
  Ku(e, r, o, t), Yu(e, s, n || t);
  const i = o ? ff(e, t) : void 0;
  return t && or(!1), i;
}
function ff(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ou);
  const { setup: r } = n;
  if (r) {
    Rt();
    const s = e.setupContext = r.length > 1 ? da(e) : null, o = pr(e), i = fr(
      r,
      e,
      0,
      [
        e.props,
        s
      ]
    ), l = Hi(i);
    if (It(), o(), (l || e.sp) && !kn(e) && Ol(e), l) {
      if (i.then(Ho, Ho), t)
        return i.then((a) => {
          or(!0);
          try {
            Ko(e, a, t);
          } finally {
            or(!1);
          }
        }).catch((a) => {
          ts(a, e, 0, void 0, !0), e.ssrRender = (u, c) => c("<!---->");
        });
      e.asyncDep = i;
    } else
      Ko(e, i);
  } else
    ua(e);
}
function Ko(e, t, n) {
  J(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : fe(t) && (e.setupState = gl(t)), ua(e);
}
function ua(e, t, n) {
  const r = e.type;
  e.render || (e.render = r.render || Et);
  {
    const s = pr(e);
    Rt();
    try {
      Mu(e);
    } finally {
      It(), s();
    }
  }
}
const fa = /* @__PURE__ */ Symbol(), df = {
  get(e, t) {
    return Fe(e, "get", ""), t === fa ? e : e[t];
  }
};
function da(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, df),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function cs(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(gl(Bs(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Jn)
        return Jn[n](e);
    },
    has(t, n) {
      return n in t || n in Jn;
    }
  })) : e.proxy;
}
function pf(e, t = !0) {
  return J(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function hf(e) {
  return J(e) && "__vccOpts" in e;
}
const ee = (e, t) => /* @__PURE__ */ ou(e, t, ir);
function Ht(e, t, n) {
  try {
    Dr(-1);
    const r = arguments.length;
    return r === 2 ? fe(t) && !$(t) ? On(t) ? Se(e, null, [t]) : Se(e, t) : Se(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && On(n) && (n = [n]), Se(e, t, n));
  } finally {
    Dr(1);
  }
}
const mf = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Hs;
const Wo = typeof window < "u" && window.trustedTypes;
if (Wo)
  try {
    Hs = /* @__PURE__ */ Wo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const pa = Hs ? (e) => Hs.createHTML(e) : (e) => e, gf = "http://www.w3.org/2000/svg", bf = "http://www.w3.org/1998/Math/MathML", Ft = typeof document < "u" ? document : null, Qo = Ft && /* @__PURE__ */ Ft.createElement("template"), vf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, r) => {
    const s = t === "svg" ? Ft.createElementNS(gf, e) : t === "mathml" ? Ft.createElementNS(bf, e) : n ? Ft.createElement(e, { is: n }) : Ft.createElement(e);
    return e === "select" && r && r.multiple != null && s.setAttribute("multiple", r.multiple), s;
  },
  createText: (e) => Ft.createTextNode(e),
  createComment: (e) => Ft.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Ft.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, r, s, o) {
    const i = n ? n.previousSibling : t.lastChild;
    if (s && (s === o || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === o || !(s = s.nextSibling)); )
        ;
    else {
      Qo.innerHTML = pa(
        r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e
      );
      const l = Qo.content;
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
}, Qt = "transition", Bn = "animation", lr = /* @__PURE__ */ Symbol("_vtc"), ha = {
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
}, yf = /* @__PURE__ */ Ae(
  {},
  kl,
  ha
), xf = (e) => (e.displayName = "Transition", e.props = yf, e), Xm = /* @__PURE__ */ xf(
  (e, { slots: t }) => Ht(xu, wf(e), t)
), un = (e, t = []) => {
  $(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, Jo = (e) => e ? $(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function wf(e) {
  const t = {};
  for (const M in e)
    M in ha || (t[M] = e[M]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: r,
    duration: s,
    enterFromClass: o = `${n}-enter-from`,
    enterActiveClass: i = `${n}-enter-active`,
    enterToClass: l = `${n}-enter-to`,
    appearFromClass: a = o,
    appearActiveClass: u = i,
    appearToClass: c = l,
    leaveFromClass: f = `${n}-leave-from`,
    leaveActiveClass: p = `${n}-leave-active`,
    leaveToClass: h = `${n}-leave-to`
  } = e, x = _f(s), y = x && x[0], A = x && x[1], {
    onBeforeEnter: I,
    onEnter: _,
    onEnterCancelled: b,
    onLeave: E,
    onLeaveCancelled: j,
    onBeforeAppear: W = I,
    onAppear: q = _,
    onAppearCancelled: R = b
  } = t, K = (M, se, xe, Ie) => {
    M._enterResolve = void 0, M._enterCancelled = Ie, fn(M, se ? c : l), fn(M, se ? u : i), xe && xe();
  }, re = (M, se) => {
    M._leaveResolve = void 0, M._isLeaving = !1, fn(M, f), fn(M, h), fn(M, p), se && se();
  }, Z = (M) => (se, xe) => {
    const Ie = M ? q : _, te = () => {
      se._enterResolve === te && K(se, M, xe);
    };
    se._enterResolve = te, un(Ie, [se, te]), Yo(() => {
      fn(se, M ? a : o), se._enterResolve === te && (Mt(se, M ? c : l), Jo(Ie) || Xo(se, r, y, te));
    });
  };
  return Ae(t, {
    onBeforeEnter(M) {
      un(I, [M]), Mt(M, o), Mt(M, i);
    },
    onBeforeAppear(M) {
      un(W, [M]), Mt(M, a), Mt(M, u);
    },
    onEnter: Z(!1),
    onAppear: Z(!0),
    onLeave(M, se) {
      M._isLeaving = !0;
      const xe = () => {
        M._leaveResolve === xe && re(M, se);
      };
      M._leaveResolve = xe, Mt(M, f), M._enterCancelled ? (Mt(M, p), ti(M)) : (ti(M), Mt(M, p)), Yo(() => {
        M._leaveResolve === xe && (fn(M, f), Mt(M, h), Jo(E) || Xo(M, r, A, xe));
      }), un(E, [M, xe]);
    },
    onEnterCancelled(M) {
      K(M, !1, void 0, !0), un(b, [M]);
    },
    onAppearCancelled(M) {
      K(M, !0, void 0, !0), un(R, [M]);
    },
    onLeaveCancelled(M) {
      re(M), un(j, [M]);
    }
  });
}
function _f(e) {
  if (e == null)
    return null;
  if (fe(e))
    return [Ss(e.enter), Ss(e.leave)];
  {
    const t = Ss(e);
    return [t, t];
  }
}
function Ss(e) {
  return Sc(e);
}
function Mt(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[lr] || (e[lr] = /* @__PURE__ */ new Set())).add(t);
}
function fn(e, t) {
  t.split(/\s+/).forEach((r) => r && e.classList.remove(r));
  const n = e[lr];
  n && (n.delete(t), n.size || (e[lr] = void 0));
}
function Yo(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let Sf = 0;
function Xo(e, t, n, r) {
  const s = e._endId = ++Sf, o = () => {
    s === e._endId && r();
  };
  if (n != null)
    return setTimeout(o, n);
  const { type: i, timeout: l, propCount: a } = Af(e, t);
  if (!i)
    return r();
  const u = i + "end";
  let c = 0;
  const f = () => {
    e.removeEventListener(u, p), o();
  }, p = (h) => {
    h.target === e && ++c >= a && f();
  };
  setTimeout(() => {
    c < a && f();
  }, l + 1), e.addEventListener(u, p);
}
function Af(e, t) {
  const n = window.getComputedStyle(e), r = (x) => (n[x] || "").split(", "), s = r(`${Qt}Delay`), o = r(`${Qt}Duration`), i = Zo(s, o), l = r(`${Bn}Delay`), a = r(`${Bn}Duration`), u = Zo(l, a);
  let c = null, f = 0, p = 0;
  t === Qt ? i > 0 && (c = Qt, f = i, p = o.length) : t === Bn ? u > 0 && (c = Bn, f = u, p = a.length) : (f = Math.max(i, u), c = f > 0 ? i > u ? Qt : Bn : null, p = c ? c === Qt ? o.length : a.length : 0);
  const h = c === Qt && /\b(?:transform|all)(?:,|$)/.test(
    r(`${Qt}Property`).toString()
  );
  return {
    type: c,
    timeout: f,
    propCount: p,
    hasTransform: h
  };
}
function Zo(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, r) => ei(n) + ei(e[r])));
}
function ei(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ti(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Cf(e, t, n) {
  const r = e[lr];
  r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const zr = /* @__PURE__ */ Symbol("_vod"), ma = /* @__PURE__ */ Symbol("_vsh"), Zm = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[zr] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : $n(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: r }) {
    !t != !n && (r ? t ? (r.beforeEnter(e), $n(e, !0), r.enter(e)) : r.leave(e, () => {
      $n(e, !1);
    }) : $n(e, t));
  },
  beforeUnmount(e, { value: t }) {
    $n(e, t);
  }
};
function $n(e, t) {
  e.style.display = t ? e[zr] : "none", e[ma] = !t;
}
const Ef = /* @__PURE__ */ Symbol(""), kf = /(?:^|;)\s*display\s*:/;
function Rf(e, t, n) {
  const r = e.style, s = ge(n);
  let o = !1;
  if (n && !s) {
    if (t)
      if (ge(t))
        for (const i of t.split(";")) {
          const l = i.slice(0, i.indexOf(":")).trim();
          n[l] == null && qn(r, l, "");
        }
      else
        for (const i in t)
          n[i] == null && qn(r, i, "");
    for (const i in n) {
      i === "display" && (o = !0);
      const l = n[i];
      l != null ? Tf(
        e,
        i,
        !ge(t) && t ? t[i] : void 0,
        l
      ) || qn(r, i, l) : qn(r, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = r[Ef];
      i && (n += ";" + i), r.cssText = n, o = kf.test(n);
    }
  } else t && e.removeAttribute("style");
  zr in e && ((!s || t !== n) && (e[zr] = o ? r.display : ""), e[ma] && (r.display = "none"));
}
const yr = /\s*!important$/;
function qn(e, t, n) {
  if ($(n))
    n.forEach((r) => qn(e, t, r));
  else if (n == null && (n = ""), t.startsWith("--"))
    yr.test(n) ? e.setProperty(t, n.replace(yr, ""), "important") : e.setProperty(t, n);
  else {
    const r = If(e, t);
    yr.test(n) ? e.setProperty(
      on(r),
      n.replace(yr, ""),
      "important"
    ) : e[r] = n;
  }
}
const ni = ["Webkit", "Moz", "ms"], As = {};
function If(e, t) {
  const n = As[t];
  if (n)
    return n;
  let r = je(t);
  if (r !== "filter" && r in e)
    return As[t] = r;
  r = Qr(r);
  for (let s = 0; s < ni.length; s++) {
    const o = ni[s] + r;
    if (o in e)
      return As[t] = o;
  }
  return t;
}
function Tf(e, t, n, r) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ge(r) && n === r;
}
const ri = "http://www.w3.org/1999/xlink";
function si(e, t, n, r, s, o = Tc(t)) {
  r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(ri, t.slice(6, t.length)) : e.setAttributeNS(ri, t, n) : n == null || o && !Ji(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : tt(n) ? String(n) : n
  );
}
function oi(e, t, n, r, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? pa(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const l = o === "OPTION" ? e.getAttribute("value") || "" : e.value, a = n == null ? (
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
    l === "boolean" ? n = Ji(n) : n == null && l === "string" ? (n = "", i = !0) : l === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function zt(e, t, n, r) {
  e.addEventListener(t, n, r);
}
function Of(e, t, n, r) {
  e.removeEventListener(t, n, r);
}
const ii = /* @__PURE__ */ Symbol("_vei");
function Pf(e, t, n, r, s = null) {
  const o = e[ii] || (e[ii] = {}), i = o[t];
  if (r && i)
    i.value = r;
  else {
    const [l, a] = Vf(t);
    if (r) {
      const u = o[t] = Df(
        r,
        s
      );
      zt(e, l, u, a);
    } else i && (Of(e, l, i, a), o[t] = void 0);
  }
}
const Nf = /(Once|Passive|Capture)$/, Mf = /^on:?(?:Once|Passive|Capture)$/;
function Vf(e) {
  let t, n;
  for (; (n = e.match(Nf)) && !Mf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : on(e.slice(2)), t];
}
let Cs = 0;
const Lf = /* @__PURE__ */ Promise.resolve(), Ff = () => Cs || (Lf.then(() => Cs = 0), Cs = Date.now());
function Df(e, t) {
  const n = (r) => {
    if (!r._vts)
      r._vts = Date.now();
    else if (r._vts <= n.attached)
      return;
    const s = n.value;
    if ($(s)) {
      const o = r.stopImmediatePropagation;
      r.stopImmediatePropagation = () => {
        o.call(r), r._stopped = !0;
      };
      const i = s.slice(), l = [r];
      for (let a = 0; a < i.length && !r._stopped; a++) {
        const u = i[a];
        u && at(
          u,
          t,
          5,
          l
        );
      }
    } else
      at(
        s,
        t,
        5,
        [r]
      );
  };
  return n.value = e, n.attached = Ff(), n;
}
const li = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, jf = (e, t, n, r, s, o) => {
  const i = s === "svg";
  t === "class" ? Cf(e, r, i) : t === "style" ? Rf(e, n, r) : Ur(t) ? Hr(t) || Pf(e, t, n, r, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Bf(e, t, r, i)) ? (oi(e, t, r), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && si(e, t, r, i, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  ($f(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ge(r))) ? oi(e, je(t), r, o, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), si(e, t, r, i));
};
function Bf(e, t, n, r) {
  if (r)
    return !!(t === "innerHTML" || t === "textContent" || t in e && li(t) && J(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return li(t) && ge(n) ? !1 : t in e;
}
function $f(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const r = je(t);
  return Array.isArray(n) ? n.some((s) => je(s) === r) : Object.keys(n).some((s) => je(s) === r);
}
const sn = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return $(t) ? (n) => Er(t, n) : t;
};
function zf(e) {
  e.target.composing = !0;
}
function ai(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Ze = /* @__PURE__ */ Symbol("_assign"), xr = /* @__PURE__ */ Symbol("_initialValue");
function Es(e, t, n) {
  return t && (e = e.trim()), n && (e = cr(e)), e;
}
const Gf = {
  created(e, { modifiers: { lazy: t, trim: n, number: r } }, s) {
    e.parentNode && (e.type === "text" ? e[xr] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[xr] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Ze] = sn(s);
    const o = r || s.props && s.props.type === "number";
    zt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Ze](Es(e.value, n, o));
    }), (n || o) && zt(e, "change", () => {
      e.value = Es(e.value, n, o);
    }), t || (zt(e, "compositionstart", zf), zt(e, "compositionend", ai), zt(e, "change", ai));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
    const s = t ?? "", o = e[xr];
    delete e[xr], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[Ze](Es(e.value, n, r)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: s, number: o } }, i) {
    if (e[Ze] = sn(i), e.composing) return;
    const l = (o || e.type === "number") && !/^0\d/.test(e.value) ? cr(e.value) : e.value, a = t ?? "";
    if (l === a)
      return;
    const u = e.getRootNode();
    (u instanceof Document || u instanceof ShadowRoot) && u.activeElement === e && e.type !== "range" && (r && t === n || s && e.value.trim() === a) || (e.value = a);
  }
}, eg = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Ze] = sn(n), zt(e, "change", () => {
      const r = e._modelValue, s = Pn(e), o = e.checked, i = e[Ze];
      if ($(r)) {
        const l = ro(r, s), a = l !== -1;
        if (o && !a)
          i(r.concat(s));
        else if (!o && a) {
          const u = [...r];
          u.splice(l, 1), i(u);
        }
      } else if (qt(r)) {
        const l = new Set(r);
        o ? l.add(s) : l.delete(s), i(l);
      } else
        i(ga(e, o));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: ci,
  beforeUpdate(e, t, n) {
    e[Ze] = sn(n), ci(e, t, n);
  }
};
function ci(e, { value: t, oldValue: n }, r) {
  e._modelValue = t;
  let s;
  if ($(t))
    s = ro(t, r.props.value) > -1;
  else if (qt(t))
    s = t.has(r.props.value);
  else {
    if (t === n) return;
    s = ht(t, ga(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
const tg = {
  created(e, { value: t }, n) {
    e.checked = ht(t, n.props.value), e[Ze] = sn(n), zt(e, "change", () => {
      e[Ze](Pn(e));
    });
  },
  beforeUpdate(e, { value: t, oldValue: n }, r) {
    e[Ze] = sn(r), t !== n && (e.checked = ht(t, r.props.value));
  }
}, ng = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, r) {
    e._modelValue = t, zt(e, "change", () => {
      const s = Array.prototype.filter.call(e.options, (a) => a.selected).map(
        (a) => n ? cr(Pn(a)) : Pn(a)
      ), o = e.multiple, i = o ? qt(e._modelValue) ? new Set(s) : s : s[0], l = e._pendingValue = [
        o,
        o ? $(i) ? s.slice() : s : i
      ];
      try {
        e[Ze](i);
      } finally {
        dr(() => {
          e._pendingValue === l && (e._pendingValue = void 0);
        });
      }
    }), e[Ze] = sn(r);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    ui(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[Ze] = sn(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const r = e._pendingValue;
    e._pendingValue = void 0, (!r || r[0] !== e.multiple || !qf(t, r[1], r[0])) && ui(e, t, n);
  }
};
function qf(e, t, n) {
  if (!n || $(e)) return ht(e, t);
  if (qt(e)) {
    if (e.size !== t.length) return !1;
    for (const r of t)
      if (!e.has(r)) return !1;
    return !0;
  }
  return !1;
}
function ui(e, t, n = !1) {
  const r = e.multiple, s = $(t);
  if (!(r && !s && !qt(t))) {
    for (let o = 0, i = e.options.length; o < i; o++) {
      const l = e.options[o], a = Pn(l);
      if (r)
        if (s) {
          const u = typeof a;
          u === "string" || u === "number" ? l.selected = t.some((c) => String(c) === String(a)) : l.selected = ro(t, a) > -1;
        } else
          l.selected = t.has(a) || n && typeof a == "string" && t.has(cr(a));
      else if (ht(Pn(l), t)) {
        e.selectedIndex !== o && (e.selectedIndex = o);
        return;
      }
    }
    !r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function Pn(e) {
  return "_value" in e ? e._value : e.value;
}
function ga(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const Uf = ["ctrl", "shift", "alt", "meta"], Hf = {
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
  exact: (e, t) => Uf.some((n) => e[`${n}Key`] && !t.includes(n))
}, rg = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), r = t.join(".");
  return n[r] || (n[r] = (s, ...o) => {
    for (let i = 0; i < t.length; i++) {
      const l = Hf[t[i]];
      if (l && l(s, t)) return;
    }
    return e(s, ...o);
  });
}, Kf = /* @__PURE__ */ Ae({ patchProp: jf }, vf);
let fi;
function Wf() {
  return fi || (fi = Zu(Kf));
}
const sg = (...e) => {
  const t = Wf().createApp(...e), { mount: n } = t;
  return t.mount = (r) => {
    const s = Jf(r);
    if (!s) return;
    const o = t._component;
    !J(o) && !o.render && !o.template && (o.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, Qf(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
};
function Qf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Jf(e) {
  return ge(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const En = typeof document < "u";
function ba(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function Yf(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && ba(e.default);
}
const ue = Object.assign;
function ks(e, t) {
  const n = {};
  for (const r in t) {
    const s = t[r];
    n[r] = gt(s) ? s.map(e) : e(s);
  }
  return n;
}
const Xn = () => {
}, gt = Array.isArray;
function di(e, t) {
  const n = {};
  for (const r in e) n[r] = r in t ? t[r] : e[r];
  return n;
}
const va = /#/g, Xf = /&/g, Zf = /\//g, ed = /=/g, td = /\?/g, ya = /\+/g, nd = /%5B/g, rd = /%5D/g, xa = /%5E/g, sd = /%60/g, wa = /%7B/g, od = /%7C/g, _a = /%7D/g, id = /%20/g;
function ho(e) {
  return e == null ? "" : encodeURI("" + e).replace(od, "|").replace(nd, "[").replace(rd, "]");
}
function ld(e) {
  return ho(e).replace(wa, "{").replace(_a, "}").replace(xa, "^");
}
function Ks(e) {
  return ho(e).replace(ya, "%2B").replace(id, "+").replace(va, "%23").replace(Xf, "%26").replace(sd, "`").replace(wa, "{").replace(_a, "}").replace(xa, "^");
}
function ad(e) {
  return Ks(e).replace(ed, "%3D");
}
function cd(e) {
  return ho(e).replace(va, "%23").replace(td, "%3F");
}
function ud(e) {
  return cd(e).replace(Zf, "%2F");
}
function ar(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const fd = /\/$/, dd = (e) => e.replace(fd, "");
function Rs(e, t, n = "/") {
  let r, s = {}, o = "", i = "";
  const l = t.indexOf("#");
  let a = t.indexOf("?");
  return a = l >= 0 && a > l ? -1 : a, a >= 0 && (r = t.slice(0, a), o = t.slice(a, l > 0 ? l : t.length), s = e(o.slice(1))), l >= 0 && (r = r || t.slice(0, l), i = t.slice(l, t.length)), r = gd(r ?? t, n), {
    fullPath: r + o + i,
    path: r,
    query: s,
    hash: ar(i)
  };
}
function pd(e, t) {
  const n = t.query ? e(t.query) : "";
  return t.path + (n && "?") + n + (t.hash || "");
}
function pi(e, t) {
  return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function hd(e, t, n) {
  const r = t.matched.length - 1, s = n.matched.length - 1;
  return r > -1 && r === s && Nn(t.matched[r], n.matched[s]) && Sa(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function Nn(e, t) {
  return (e.aliasOf || e) === (t.aliasOf || t);
}
function Sa(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (var n in e) if (!md(e[n], t[n])) return !1;
  return !0;
}
function md(e, t) {
  return gt(e) ? hi(e, t) : gt(t) ? hi(t, e) : (e == null ? void 0 : e.valueOf()) === (t == null ? void 0 : t.valueOf());
}
function hi(e, t) {
  return gt(t) ? e.length === t.length && e.every((n, r) => n === t[r]) : e.length === 1 && e[0] === t;
}
function gd(e, t) {
  if (e.startsWith("/")) return e;
  if (!e) return t;
  const n = t.split("/"), r = e.split("/"), s = r[r.length - 1];
  (s === ".." || s === ".") && r.push("");
  let o = n.length - 1, i, l;
  for (i = 0; i < r.length; i++)
    if (l = r[i], l !== ".")
      if (l === "..")
        o > 1 && o--;
      else break;
  return n.slice(0, o).join("/") + "/" + r.slice(i).join("/");
}
const Jt = {
  path: "/",
  name: void 0,
  params: {},
  query: {},
  hash: "",
  fullPath: "/",
  matched: [],
  meta: {},
  redirectedFrom: void 0
};
let Ws = /* @__PURE__ */ function(e) {
  return e.pop = "pop", e.push = "push", e;
}({}), Is = /* @__PURE__ */ function(e) {
  return e.back = "back", e.forward = "forward", e.unknown = "", e;
}({});
function bd(e) {
  if (!e) if (En) {
    const t = document.querySelector("base");
    e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), dd(e);
}
const vd = /^[^#]+#/;
function yd(e, t) {
  return e.replace(vd, "#") + t;
}
function xd(e, t) {
  const n = document.documentElement.getBoundingClientRect(), r = e.getBoundingClientRect();
  return {
    behavior: t.behavior,
    left: r.left - n.left - (t.left || 0),
    top: r.top - n.top - (t.top || 0)
  };
}
const us = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function wd(e) {
  let t;
  if ("el" in e) {
    const n = e.el, r = typeof n == "string" && n.startsWith("#"), s = typeof n == "string" ? r ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
    if (!s)
      return;
    t = xd(s, e);
  } else t = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left != null ? t.left : window.scrollX, t.top != null ? t.top : window.scrollY);
}
function mi(e, t) {
  return (history.state ? history.state.position - t : -1) + e;
}
const Qs = /* @__PURE__ */ new Map();
function _d(e, t) {
  Qs.set(e, t);
}
function Sd(e) {
  const t = Qs.get(e);
  return Qs.delete(e), t;
}
function Ad(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function Aa(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let we = /* @__PURE__ */ function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
}({});
const Ca = Symbol("");
we.MATCHER_NOT_FOUND + "", we.NAVIGATION_GUARD_REDIRECT + "", we.NAVIGATION_ABORTED + "", we.NAVIGATION_CANCELLED + "", we.NAVIGATION_DUPLICATED + "";
function Mn(e, t) {
  return ue(/* @__PURE__ */ new Error(), {
    type: e,
    [Ca]: !0
  }, t);
}
function Vt(e, t) {
  return e instanceof Error && Ca in e && (t == null || !!(e.type & t));
}
const Cd = [
  "params",
  "query",
  "hash"
];
function Ed(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const t = {};
  for (const n of Cd) n in e && (t[n] = e[n]);
  return JSON.stringify(t, null, 2);
}
function kd(e) {
  const t = {};
  if (e === "" || e === "?") return t;
  const n = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let r = 0; r < n.length; ++r) {
    const s = n[r].replace(ya, " "), o = s.indexOf("="), i = ar(o < 0 ? s : s.slice(0, o)), l = o < 0 ? null : ar(s.slice(o + 1));
    if (i in t) {
      let a = t[i];
      gt(a) || (a = t[i] = [a]), a.push(l);
    } else t[i] = l;
  }
  return t;
}
function gi(e) {
  let t = "";
  for (let n in e) {
    const r = e[n];
    if (n = ad(n), r == null) {
      r !== void 0 && (t += (t.length ? "&" : "") + n);
      continue;
    }
    (gt(r) ? r.map((s) => s && Ks(s)) : [r && Ks(r)]).forEach((s) => {
      s !== void 0 && (t += (t.length ? "&" : "") + n, s != null && (t += "=" + s));
    });
  }
  return t;
}
function Rd(e) {
  const t = {};
  for (const n in e) {
    const r = e[n];
    r !== void 0 && (t[n] = gt(r) ? r.map((s) => s == null ? null : "" + s) : r == null ? r : "" + r);
  }
  return t;
}
const Id = Symbol(""), bi = Symbol(""), mo = Symbol(""), go = Symbol(""), Js = Symbol("");
function zn() {
  let e = [];
  function t(r) {
    return e.push(r), () => {
      const s = e.indexOf(r);
      s > -1 && e.splice(s, 1);
    };
  }
  function n() {
    e = [];
  }
  return {
    add: t,
    list: () => e.slice(),
    reset: n
  };
}
function Zt(e, t, n, r, s, o = (i) => i()) {
  const i = r && (r.enterCallbacks[s] = r.enterCallbacks[s] || []);
  return () => new Promise((l, a) => {
    const u = (p) => {
      p === !1 ? a(Mn(we.NAVIGATION_ABORTED, {
        from: n,
        to: t
      })) : p instanceof Error ? a(p) : Ad(p) ? a(Mn(we.NAVIGATION_GUARD_REDIRECT, {
        from: t,
        to: p
      })) : (i && r.enterCallbacks[s] === i && typeof p == "function" && i.push(p), l());
    }, c = o(() => e.call(r && r.instances[s], t, n, u));
    let f = Promise.resolve(c);
    e.length < 3 && (f = f.then(u)), f.catch((p) => a(p));
  });
}
function Ts(e, t, n, r, s = (o) => o()) {
  const o = [];
  for (const i of e)
    for (const l in i.components) {
      let a = i.components[l];
      if (!(t !== "beforeRouteEnter" && !i.instances[l]))
        if (ba(a)) {
          const u = (a.__vccOpts || a)[t];
          u && o.push(Zt(u, n, r, i, l, s));
        } else {
          let u = a();
          o.push(() => u.then((c) => {
            if (!c) throw new Error(`Couldn't resolve component "${l}" at "${i.path}"`);
            const f = Yf(c) ? c.default : c;
            i.mods[l] = c, i.components[l] = f;
            const p = (f.__vccOpts || f)[t];
            return p && Zt(p, n, r, i, l, s)();
          }));
        }
    }
  return o;
}
function Td(e, t) {
  const n = [], r = [], s = [], o = Math.max(t.matched.length, e.matched.length);
  for (let i = 0; i < o; i++) {
    const l = t.matched[i];
    l && (e.matched.find((u) => Nn(u, l)) ? r.push(l) : n.push(l));
    const a = e.matched[i];
    a && (t.matched.find((u) => Nn(u, a)) || s.push(a));
  }
  return [
    n,
    r,
    s
  ];
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
let Od = () => location.protocol + "//" + location.host;
function Ea(e, t) {
  const { pathname: n, search: r, hash: s } = t, o = e.indexOf("#");
  if (o > -1) {
    let i = s.includes(e.slice(o)) ? e.slice(o).length : 1, l = s.slice(i);
    return l[0] !== "/" && (l = "/" + l), pi(l, "");
  }
  return pi(n, e) + r + s;
}
function Pd(e, t, n, r) {
  let s = [], o = [], i = null;
  const l = ({ state: p }) => {
    const h = Ea(e, location), x = n.value, y = t.value;
    let A = 0;
    if (p) {
      if (n.value = h, t.value = p, i && i === x) {
        i = null;
        return;
      }
      A = y ? p.position - y.position : 0;
    } else r(h);
    s.forEach((I) => {
      I(n.value, x, {
        delta: A,
        type: Ws.pop,
        direction: A ? A > 0 ? Is.forward : Is.back : Is.unknown
      });
    });
  };
  function a() {
    i = n.value;
  }
  function u(p) {
    s.push(p);
    const h = () => {
      const x = s.indexOf(p);
      x > -1 && s.splice(x, 1);
    };
    return o.push(h), h;
  }
  function c() {
    if (document.visibilityState === "hidden") {
      const { history: p } = window;
      if (!p.state) return;
      p.replaceState(ue({}, p.state, { scroll: us() }), "");
    }
  }
  function f() {
    for (const p of o) p();
    o = [], window.removeEventListener("popstate", l), window.removeEventListener("pagehide", c), document.removeEventListener("visibilitychange", c);
  }
  return window.addEventListener("popstate", l), window.addEventListener("pagehide", c), document.addEventListener("visibilitychange", c), {
    pauseListeners: a,
    listen: u,
    destroy: f
  };
}
function vi(e, t, n, r = !1, s = !1) {
  return {
    back: e,
    current: t,
    forward: n,
    replaced: r,
    position: window.history.length,
    scroll: s ? us() : null
  };
}
function Nd(e) {
  const { history: t, location: n } = window, r = { value: Ea(e, n) }, s = { value: t.state };
  s.value || o(r.value, {
    back: null,
    current: r.value,
    forward: null,
    position: t.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function o(a, u, c) {
    const f = e.indexOf("#"), p = f > -1 ? (n.host && document.querySelector("base") ? e : e.slice(f)) + a : Od() + e + a;
    try {
      t[c ? "replaceState" : "pushState"](u, "", p), s.value = u;
    } catch (h) {
      console.error(h), n[c ? "replace" : "assign"](p);
    }
  }
  function i(a, u) {
    o(a, ue({}, t.state, vi(s.value.back, a, s.value.forward, !0), u, { position: s.value.position }), !0), r.value = a;
  }
  function l(a, u) {
    const c = ue({}, s.value, t.state, {
      forward: a,
      scroll: us()
    });
    o(c.current, c, !0), o(a, ue({}, vi(r.value, a, null), { position: c.position + 1 }, u), !1), r.value = a;
  }
  return {
    location: r,
    state: s,
    push: l,
    replace: i
  };
}
function Md(e) {
  e = bd(e);
  const t = Nd(e), n = Pd(e, t.state, t.location, t.replace);
  function r(o, i = !0) {
    i || n.pauseListeners(), history.go(o);
  }
  const s = ue({
    location: "",
    base: e,
    go: r,
    createHref: yd.bind(null, e)
  }, t, n);
  return Object.defineProperty(s, "location", {
    enumerable: !0,
    get: () => t.location.value
  }), Object.defineProperty(s, "state", {
    enumerable: !0,
    get: () => t.state.value
  }), s;
}
function og(e) {
  return e = location.host ? e || location.pathname + location.search : "", e.includes("#") || (e += "#"), Md(e);
}
let _t = /* @__PURE__ */ function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
}({});
var Re = /* @__PURE__ */ function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
}(Re || {});
const Vd = {
  type: _t.Static,
  value: ""
}, Ld = /[a-zA-Z0-9_]/;
function Fd(e) {
  if (!e) return [[]];
  if (e === "/") return [[Vd]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function t(h) {
    throw new Error(`ERR (${n})/"${u}": ${h}`);
  }
  let n = Re.Static, r = n;
  const s = [];
  let o;
  function i() {
    o && s.push(o), o = [];
  }
  let l = 0, a, u = "", c = "";
  function f() {
    u && (n === Re.Static ? o.push({
      type: _t.Static,
      value: u
    }) : n === Re.Param || n === Re.ParamRegExp || n === Re.ParamRegExpEnd ? (o.length > 1 && (a === "*" || a === "+") && t(`A repeatable param (${u}) must be alone in its segment. eg: '/:ids+.`), o.push({
      type: _t.Param,
      value: u,
      regexp: c,
      repeatable: a === "*" || a === "+",
      optional: a === "*" || a === "?"
    })) : t("Invalid state to consume buffer"), u = "");
  }
  function p() {
    u += a;
  }
  for (; l < e.length; ) {
    if (a = e[l++], a === "\\" && n !== Re.ParamRegExp) {
      r = n, n = Re.EscapeNext;
      continue;
    }
    switch (n) {
      case Re.Static:
        a === "/" ? (u && f(), i()) : a === ":" ? (f(), n = Re.Param) : p();
        break;
      case Re.EscapeNext:
        p(), n = r;
        break;
      case Re.Param:
        a === "(" ? n = Re.ParamRegExp : Ld.test(a) ? p() : (f(), n = Re.Static, a !== "*" && a !== "?" && a !== "+" && l--);
        break;
      case Re.ParamRegExp:
        a === ")" ? c[c.length - 1] == "\\" ? c = c.slice(0, -1) + a : n = Re.ParamRegExpEnd : c += a;
        break;
      case Re.ParamRegExpEnd:
        f(), n = Re.Static, a !== "*" && a !== "?" && a !== "+" && l--, c = "";
        break;
      default:
        t("Unknown state");
        break;
    }
  }
  return n === Re.ParamRegExp && t(`Unfinished custom RegExp for param "${u}"`), f(), i(), s;
}
const yi = "[^/]+?", Dd = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var Ge = /* @__PURE__ */ function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
}(Ge || {});
const xi = /[.+*?^${}()[\]/\\|]/g;
function jd(e, t) {
  const n = ue({}, Dd, t), r = [];
  let s = n.start ? "^" : "";
  const o = [], i = e.some((c) => c.some((f) => f.type === _t.Param && /\\[1-9k]/.test(f.regexp || "")));
  for (const c of e) {
    const f = c.length ? [] : [Ge.Root];
    n.strict && !c.length && (s += "/");
    for (let p = 0; p < c.length; p++) {
      const h = c[p];
      let x = Ge.Segment + (n.sensitive ? Ge.BonusCaseSensitive : 0);
      if (h.type === _t.Static)
        p || (s += "/"), s += h.value.replace(xi, "\\$&"), x += Ge.Static;
      else if (h.type === _t.Param) {
        const { value: y, repeatable: A, optional: I, regexp: _ } = h;
        o.push({
          name: y,
          repeatable: A,
          optional: I
        });
        const b = _ || yi;
        if (b !== yi) {
          x += Ge.BonusCustomRegExp;
          try {
            `${b}`;
          } catch (q) {
            throw new Error(`Invalid custom RegExp for param "${y}" (${b}): ` + q.message);
          }
        }
        let E = A ? `((?:${b})(?:/(?:${b}))*)` : `(${b})`;
        const j = c[p + 1], W = c[p + 2];
        !i && !_ && !A && W && W.type === _t.Param && !W.regexp && j.type === _t.Static && (E = `([^/](?:(?!${j.value.replace(xi, "\\$&")})[^/])*)`), p || (E = I && c.length < 2 ? `(?:/${E})` : "/" + E), I && (E += "?"), s += E, x += Ge.Dynamic, I && (x += Ge.BonusOptional), A && (x += Ge.BonusRepeatable), b === ".*" && (x += Ge.BonusWildcard);
      }
      f.push(x);
    }
    r.push(f);
  }
  if (n.strict && n.end) {
    const c = r.length - 1;
    r[c][r[c].length - 1] += Ge.BonusStrict;
  }
  n.strict || (s += "/?"), n.end ? s += "$" : n.strict && !s.endsWith("/") && (s += "(?:/|$)");
  const l = new RegExp(s, n.sensitive ? "" : "i");
  function a(c) {
    const f = c.match(l), p = {};
    if (!f) return null;
    for (let h = 1; h < f.length; h++) {
      const x = f[h] || "", y = o[h - 1];
      p[y.name] = x && y.repeatable ? x.split("/") : x;
    }
    return p;
  }
  function u(c) {
    let f = "", p = !1;
    for (const h of e) {
      (!p || !f.endsWith("/")) && (f += "/"), p = !1;
      for (const x of h) if (x.type === _t.Static) f += x.value;
      else if (x.type === _t.Param) {
        const { value: y, repeatable: A, optional: I } = x, _ = y in c ? c[y] : "";
        if (gt(_) && !A) throw new Error(`Provided param "${y}" is an array but it is not repeatable (* or + modifiers)`);
        const b = gt(_) ? _.join("/") : _;
        if (!b) if (I)
          h.length < 2 && (f.endsWith("/") ? f = f.slice(0, -1) : p = !0);
        else throw new Error(`Missing required param "${y}"`);
        f += b;
      }
    }
    return f || "/";
  }
  return {
    re: l,
    score: r,
    keys: o,
    parse: a,
    stringify: u
  };
}
function Bd(e, t) {
  let n = 0;
  for (; n < e.length && n < t.length; ) {
    const r = t[n] - e[n];
    if (r) return r;
    n++;
  }
  return e.length < t.length ? e.length === 1 && e[0] === Ge.Static + Ge.Segment ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === Ge.Static + Ge.Segment ? 1 : -1 : 0;
}
function ka(e, t) {
  let n = 0;
  const r = e.score, s = t.score;
  for (; n < r.length && n < s.length; ) {
    const o = Bd(r[n], s[n]);
    if (o) return o;
    n++;
  }
  if (Math.abs(s.length - r.length) === 1) {
    if (wi(r)) return 1;
    if (wi(s)) return -1;
  }
  return s.length - r.length;
}
function wi(e) {
  const t = e[e.length - 1];
  return e.length > 0 && t[t.length - 1] < 0;
}
const $d = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function zd(e, t, n) {
  const r = jd(Fd(e.path), n), s = ue(r, {
    record: e,
    parent: t,
    children: [],
    alias: []
  });
  return t && !s.record.aliasOf == !t.record.aliasOf && t.children.push(s), s;
}
function Gd(e, t) {
  const n = [], r = /* @__PURE__ */ new Map();
  t = di($d, t);
  function s(f) {
    return r.get(f);
  }
  function o(f, p, h) {
    const x = !h, y = Si(f);
    y.aliasOf = h && h.record;
    const A = di(t, f), I = [y];
    if ("alias" in f) {
      const E = typeof f.alias == "string" ? [f.alias] : f.alias;
      for (const j of E) I.push(Si(ue({}, y, {
        components: h ? h.record.components : y.components,
        path: j,
        aliasOf: h ? h.record : y
      })));
    }
    let _, b;
    for (const E of I) {
      const { path: j } = E;
      if (p && j[0] !== "/") {
        const W = p.record.path, q = W[W.length - 1] === "/" ? "" : "/";
        E.path = p.record.path + (j && q + j);
      }
      if (_ = zd(E, p, A), h ? h.alias.push(_) : (b = b || _, b !== _ && b.alias.push(_), x && f.name && !Ai(_) && i(f.name)), Ra(_) && a(_), y.children) {
        const W = y.children;
        for (let q = 0; q < W.length; q++) o(W[q], _, h && h.children[q]);
      }
      h = h || _;
    }
    return b ? () => {
      i(b);
    } : Xn;
  }
  function i(f) {
    if (Aa(f)) {
      const p = r.get(f);
      p && (r.delete(f), n.splice(n.indexOf(p), 1), p.children.forEach(i), p.alias.forEach(i));
    } else {
      const p = n.indexOf(f);
      p > -1 && (n.splice(p, 1), f.record.name && r.delete(f.record.name), f.children.forEach(i), f.alias.forEach(i));
    }
  }
  function l() {
    return n;
  }
  function a(f) {
    const p = Hd(f, n);
    n.splice(p, 0, f), f.record.name && !Ai(f) && r.set(f.record.name, f);
  }
  function u(f, p) {
    let h, x = {}, y, A;
    if ("name" in f && f.name) {
      if (h = r.get(f.name), !h) throw Mn(we.MATCHER_NOT_FOUND, { location: f });
      A = h.record.name, x = ue(_i(p.params, h.keys.filter((b) => !b.optional).concat(h.parent ? h.parent.keys.filter((b) => b.optional) : []).map((b) => b.name)), f.params && _i(f.params, h.keys.map((b) => b.name))), y = h.stringify(x);
    } else if (f.path != null)
      y = f.path, h = n.find((b) => b.re.test(y)), h && (x = h.parse(y), A = h.record.name);
    else {
      if (h = p.name ? r.get(p.name) : n.find((b) => b.re.test(p.path)), !h) throw Mn(we.MATCHER_NOT_FOUND, {
        location: f,
        currentLocation: p
      });
      A = h.record.name, x = ue({}, p.params, f.params), y = h.stringify(x);
    }
    const I = [];
    let _ = h;
    for (; _; )
      I.unshift(_.record), _ = _.parent;
    return {
      name: A,
      path: y,
      params: x,
      matched: I,
      meta: Ud(I)
    };
  }
  e.forEach((f) => o(f));
  function c() {
    n.length = 0, r.clear();
  }
  return {
    addRoute: o,
    resolve: u,
    removeRoute: i,
    clearRoutes: c,
    getRoutes: l,
    getRecordMatcher: s
  };
}
function _i(e, t) {
  const n = {};
  for (const r of t) r in e && (n[r] = e[r]);
  return n;
}
function Si(e) {
  const t = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: qd(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(t, "mods", { value: {} }), t;
}
function qd(e) {
  const t = {}, n = e.props || !1;
  if ("component" in e) t.default = n;
  else for (const r in e.components) t[r] = typeof n == "object" ? n[r] : n;
  return t;
}
function Ai(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function Ud(e) {
  return e.reduce((t, n) => ue(t, n.meta), {});
}
function Hd(e, t) {
  let n = 0, r = t.length;
  for (; n !== r; ) {
    const o = n + r >> 1;
    ka(e, t[o]) < 0 ? r = o : n = o + 1;
  }
  const s = Kd(e);
  return s && (r = t.lastIndexOf(s, r - 1)), r;
}
function Kd(e) {
  let t = e;
  for (; t = t.parent; ) if (Ra(t) && ka(e, t) === 0) return t;
}
function Ra({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function Ci(e) {
  const t = Ue(mo), n = Ue(go), r = ee(() => {
    const a = B(e.to);
    return t.resolve(a);
  }), s = ee(() => {
    const { matched: a } = r.value, { length: u } = a, c = a[u - 1], f = n.matched;
    if (!c || !f.length) return -1;
    const p = f.findIndex(Nn.bind(null, c));
    if (p > -1) return p;
    const h = Ei(a[u - 2]);
    return u > 1 && Ei(c) === h && f[f.length - 1].path !== h ? f.findIndex(Nn.bind(null, a[u - 2])) : p;
  }), o = ee(() => s.value > -1 && Yd(n.params, r.value.params)), i = ee(() => s.value > -1 && s.value === n.matched.length - 1 && Sa(n.params, r.value.params));
  function l(a = {}) {
    if (Jd(a)) {
      const u = t[B(e.replace) ? "replace" : "push"](B(e.to)).catch(Xn);
      return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => u), u;
    }
    return Promise.resolve();
  }
  return {
    route: r,
    href: ee(() => r.value.href),
    isActive: o,
    isExactActive: i,
    navigate: l
  };
}
function Wd(e) {
  return e.length === 1 ? e[0] : e;
}
const Qd = /* @__PURE__ */ Ke({
  name: "RouterLink",
  compatConfig: { MODE: 3 },
  props: {
    to: {
      type: [String, Object],
      required: !0
    },
    replace: Boolean,
    activeClass: String,
    exactActiveClass: String,
    custom: Boolean,
    ariaCurrentValue: {
      type: String,
      default: "page"
    },
    viewTransition: Boolean
  },
  useLink: Ci,
  setup(e, { slots: t }) {
    const n = /* @__PURE__ */ ur(Ci(e)), { options: r } = Ue(mo), s = ee(() => ({
      [ki(e.activeClass, r.linkActiveClass, "router-link-active")]: n.isActive,
      [ki(e.exactActiveClass, r.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
    }));
    return () => {
      const o = t.default && Wd(t.default(n));
      return e.custom ? o : Ht("a", {
        "aria-current": n.isExactActive ? e.ariaCurrentValue : null,
        href: n.href,
        onClick: n.navigate,
        class: s.value
      }, o);
    };
  }
}), Ia = Qd;
function Jd(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const t = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(t)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function Yd(e, t) {
  for (const n in t) {
    const r = t[n], s = e[n];
    if (typeof r == "string") {
      if (r !== s) return !1;
    } else if (!gt(s) || s.length !== r.length || r.some((o, i) => o.valueOf() !== s[i].valueOf())) return !1;
  }
  return !0;
}
function Ei(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const ki = (e, t, n) => e ?? t ?? n, Xd = /* @__PURE__ */ Ke({
  name: "RouterView",
  inheritAttrs: !1,
  props: {
    name: {
      type: String,
      default: "default"
    },
    route: Object
  },
  compatConfig: { MODE: 3 },
  setup(e, { attrs: t, slots: n }) {
    const r = Ue(Js), s = ee(() => e.route || r.value), o = Ue(bi, 0), i = ee(() => {
      let u = B(o);
      const { matched: c } = s.value;
      let f;
      for (; (f = c[u]) && !f.components; ) u++;
      return u;
    }), l = ee(() => s.value.matched[i.value]);
    nn(bi, ee(() => i.value + 1)), nn(Id, l), nn(Js, s);
    const a = /* @__PURE__ */ ot();
    return He(() => [
      a.value,
      l.value,
      e.name
    ], ([u, c, f], [p, h, x]) => {
      c && (c.instances[f] = u, h && h !== c && u && u === p && (c.leaveGuards.size || (c.leaveGuards = h.leaveGuards), c.updateGuards.size || (c.updateGuards = h.updateGuards))), u && c && (!h || !Nn(c, h) || !p) && (c.enterCallbacks[f] || []).forEach((y) => y(u));
    }, { flush: "post" }), () => {
      const u = s.value, c = e.name, f = l.value, p = f && f.components[c];
      if (!p) return Ri(n.default, {
        Component: p,
        route: u
      });
      const h = f.props[c], x = h ? h === !0 ? u.params : typeof h == "function" ? h(u) : h : null, A = Ht(p, ue({}, x, t, {
        onVnodeUnmounted: (I) => {
          I.component.isUnmounted && (f.instances[c] = null);
        },
        ref: a
      }));
      return Ri(n.default, {
        Component: A,
        route: u
      }) || A;
    };
  }
});
function Ri(e, t) {
  if (!e) return null;
  const n = e(t);
  return n.length === 1 ? n[0] : n;
}
const Zd = Xd;
function ig(e) {
  const t = Gd(e.routes, e), n = e.parseQuery || kd, r = e.stringifyQuery || gi, s = e.history, o = zn(), i = zn(), l = zn(), a = /* @__PURE__ */ it(Jt);
  let u = Jt;
  En && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const c = ks.bind(null, (S) => "" + S), f = ks.bind(null, ud), p = ks.bind(null, ar);
  function h(S, D) {
    let O, H;
    return Aa(S) ? (O = t.getRecordMatcher(S), H = D) : H = S, t.addRoute(H, O);
  }
  function x(S) {
    const D = t.getRecordMatcher(S);
    D && t.removeRoute(D);
  }
  function y() {
    return t.getRoutes().map((S) => S.record);
  }
  function A(S) {
    return !!t.getRecordMatcher(S);
  }
  function I(S, D) {
    if (D = ue({}, D || a.value), typeof S == "string") {
      const v = Rs(n, S, D.path), w = t.resolve({ path: v.path }, D), C = s.createHref(v.fullPath);
      return ue(v, w, {
        params: p(w.params),
        hash: ar(v.hash),
        redirectedFrom: void 0,
        href: C
      });
    }
    let O;
    if (S.path != null)
      O = ue({}, S, { path: Rs(n, S.path, D.path).path });
    else {
      const v = ue({}, S.params);
      for (const w in v) v[w] == null && delete v[w];
      O = ue({}, S, { params: f(v) }), D.params = f(D.params);
    }
    const H = t.resolve(O, D), d = S.hash || "";
    H.params = c(p(H.params));
    const m = pd(r, ue({}, S, {
      hash: ld(d),
      path: H.path
    })), g = s.createHref(m);
    return ue({
      fullPath: m,
      hash: d,
      query: r === gi ? Rd(S.query) : S.query || {}
    }, H, {
      redirectedFrom: void 0,
      href: g
    });
  }
  function _(S) {
    return typeof S == "string" ? Rs(n, S, a.value.path) : ue({}, S);
  }
  function b(S, D) {
    if (u !== S) return Mn(we.NAVIGATION_CANCELLED, {
      from: D,
      to: S
    });
  }
  function E(S) {
    return q(S);
  }
  function j(S) {
    return E(ue(_(S), { replace: !0 }));
  }
  function W(S, D) {
    const O = S.matched[S.matched.length - 1];
    if (O && O.redirect) {
      const { redirect: H } = O;
      let d = typeof H == "function" ? H(S, D) : H;
      return typeof d == "string" && (d = d.includes("?") || d.includes("#") ? d = _(d) : { path: d }, d.params = {}), ue({
        query: S.query,
        hash: S.hash,
        params: d.path != null ? {} : S.params
      }, d);
    }
  }
  function q(S, D) {
    const O = u = I(S), H = a.value, d = S.state, m = S.force, g = S.replace === !0, v = W(O, H);
    if (v) return q(ue(_(v), {
      state: typeof v == "object" ? ue({}, d, v.state) : d,
      force: m,
      replace: g
    }), D || O);
    const w = O;
    w.redirectedFrom = D;
    let C;
    return !m && hd(r, H, O) && (C = Mn(we.NAVIGATION_DUPLICATED, {
      to: w,
      from: H
    }), Qe(H, H, !0, !1)), (C ? Promise.resolve(C) : re(w, H)).catch((T) => Vt(T) ? Vt(T, we.NAVIGATION_GUARD_REDIRECT) ? T : z(T) : oe(T, w, H)).then((T) => {
      if (T) {
        if (Vt(T, we.NAVIGATION_GUARD_REDIRECT))
          return q(ue({ replace: g }, _(T.to), {
            state: typeof T.to == "object" ? ue({}, d, T.to.state) : d,
            force: m
          }), D || w);
      } else T = M(w, H, !0, g, d);
      return Z(w, H, T), T;
    });
  }
  function R(S, D) {
    const O = b(S, D);
    return O ? Promise.reject(O) : Promise.resolve();
  }
  function K(S) {
    const D = ct.values().next().value;
    return D && typeof D.runWithContext == "function" ? D.runWithContext(S) : S();
  }
  function re(S, D) {
    let O;
    const [H, d, m] = Td(S, D);
    O = Ts(H.reverse(), "beforeRouteLeave", S, D);
    for (const v of H) v.leaveGuards.forEach((w) => {
      O.push(Zt(w, S, D));
    });
    const g = R.bind(null, S, D);
    return O.push(g), de(O).then(() => {
      O = [];
      for (const v of o.list()) O.push(Zt(v, S, D));
      return O.push(g), de(O);
    }).then(() => {
      O = Ts(d, "beforeRouteUpdate", S, D);
      for (const v of d) v.updateGuards.forEach((w) => {
        O.push(Zt(w, S, D));
      });
      return O.push(g), de(O);
    }).then(() => {
      O = [];
      for (const v of m) if (v.beforeEnter) if (gt(v.beforeEnter)) for (const w of v.beforeEnter) O.push(Zt(w, S, D));
      else O.push(Zt(v.beforeEnter, S, D));
      return O.push(g), de(O);
    }).then(() => (S.matched.forEach((v) => v.enterCallbacks = {}), O = Ts(m, "beforeRouteEnter", S, D, K), O.push(g), de(O))).then(() => {
      O = [];
      for (const v of i.list()) O.push(Zt(v, S, D));
      return O.push(g), de(O);
    }).catch((v) => Vt(v, we.NAVIGATION_CANCELLED) ? v : Promise.reject(v));
  }
  function Z(S, D, O) {
    l.list().forEach((H) => K(() => H(S, D, O)));
  }
  function M(S, D, O, H, d) {
    const m = b(S, D);
    if (m) return m;
    const g = D === Jt, v = En ? history.state : {};
    O && (H || g ? s.replace(S.fullPath, ue({ scroll: g && v && v.scroll }, d)) : s.push(S.fullPath, d)), a.value = S, Qe(S, D, O, g), z();
  }
  let se;
  function xe() {
    se || (se = s.listen((S, D, O) => {
      if (!be.listening) return;
      const H = I(S), d = W(H, be.currentRoute.value);
      if (d) {
        q(ue(d, {
          replace: !0,
          force: !0
        }), H).catch(Xn);
        return;
      }
      u = H;
      const m = a.value;
      En && _d(mi(m.fullPath, O.delta), us()), re(H, m).catch((g) => Vt(g, we.NAVIGATION_ABORTED | we.NAVIGATION_CANCELLED) ? g : Vt(g, we.NAVIGATION_GUARD_REDIRECT) ? (q(ue(_(g.to), { force: !0 }), H).then((v) => {
        Vt(v, we.NAVIGATION_ABORTED | we.NAVIGATION_DUPLICATED) && !O.delta && O.type === Ws.pop && s.go(-1, !1);
      }).catch(Xn), Promise.reject()) : (O.delta && s.go(-O.delta, !1), oe(g, H, m))).then((g) => {
        g = g || M(H, m, !1), g && (O.delta && !Vt(g, we.NAVIGATION_CANCELLED) ? s.go(-O.delta, !1) : O.type === Ws.pop && Vt(g, we.NAVIGATION_ABORTED | we.NAVIGATION_DUPLICATED) && s.go(-1, !1)), Z(H, m, g);
      }).catch(Xn);
    }));
  }
  let Ie = zn(), te = zn(), ne;
  function oe(S, D, O) {
    z(S);
    const H = te.list();
    return H.length ? H.forEach((d) => d(S, D, O)) : console.error(S), Promise.reject(S);
  }
  function We() {
    return ne && a.value !== Jt ? Promise.resolve() : new Promise((S, D) => {
      Ie.add([S, D]);
    });
  }
  function z(S) {
    return ne || (ne = !S, xe(), Ie.list().forEach(([D, O]) => S ? O(S) : D()), Ie.reset()), S;
  }
  function Qe(S, D, O, H) {
    const { scrollBehavior: d } = e;
    if (!En || !d) return Promise.resolve();
    const m = !O && Sd(mi(S.fullPath, 0)) || (H || !O) && history.state && history.state.scroll || null;
    return dr().then(() => d(S, D, m)).then((g) => g && wd(g)).catch((g) => oe(g, S, D));
  }
  const Te = (S) => s.go(S);
  let Ot;
  const ct = /* @__PURE__ */ new Set(), be = {
    currentRoute: a,
    listening: !0,
    addRoute: h,
    removeRoute: x,
    clearRoutes: t.clearRoutes,
    hasRoute: A,
    getRoutes: y,
    resolve: I,
    options: e,
    push: E,
    replace: j,
    go: Te,
    back: () => Te(-1),
    forward: () => Te(1),
    beforeEach: o.add,
    beforeResolve: i.add,
    afterEach: l.add,
    onError: te.add,
    isReady: We,
    install(S) {
      S.component("RouterLink", Ia), S.component("RouterView", Zd), S.config.globalProperties.$router = be, Object.defineProperty(S.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => B(a)
      }), En && !Ot && a.value === Jt && (Ot = !0, E(s.location).catch((H) => {
      }));
      const D = {};
      for (const H in Jt) Object.defineProperty(D, H, {
        get: () => a.value[H],
        enumerable: !0
      });
      S.provide(mo, be), S.provide(go, /* @__PURE__ */ hl(D)), S.provide(Js, a);
      const O = S.unmount;
      ct.add(S), S.unmount = function() {
        ct.delete(S), ct.size < 1 && (u = Jt, se && se(), se = null, a.value = Jt, Ot = !1, ne = !1), O();
      };
    }
  };
  function de(S) {
    return S.reduce((D, O) => D.then(() => K(O)), Promise.resolve());
  }
  return be;
}
function lg(e) {
  return Ue(go);
}
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var wr = {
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
const ep = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), fs = (e, t) => ({ size: n, strokeWidth: r = 2, absoluteStrokeWidth: s, color: o, class: i, ...l }, { attrs: a, slots: u }) => Ht(
  "svg",
  {
    ...wr,
    width: n || wr.width,
    height: n || wr.height,
    stroke: o || wr.stroke,
    "stroke-width": s ? Number(r) * 24 / Number(n) : r,
    ...a,
    class: ["lucide", `lucide-${ep(e)}`],
    ...l
  },
  [...t.map((c) => Ht(...c)), ...u.default ? [u.default()] : []]
);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const tp = fs("ArrowRightIcon", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const np = fs("ArrowUpRightIcon", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const rp = fs("SearchIcon", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ag = fs("XIcon", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function Ta(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var s = e.length;
    for (t = 0; t < s; t++) e[t] && (n = Ta(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function Oa() {
  for (var e, t, n = 0, r = "", s = arguments.length; n < s; n++) (e = arguments[n]) && (t = Ta(e)) && (r && (r += " "), r += t);
  return r;
}
const Ii = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, Ti = Oa, sp = (e, t) => (n) => {
  var r;
  if ((t == null ? void 0 : t.variants) == null) return Ti(e, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
  const { variants: s, defaultVariants: o } = t, i = Object.keys(s).map((u) => {
    const c = n == null ? void 0 : n[u], f = o == null ? void 0 : o[u];
    if (c === null) return null;
    const p = Ii(c) || Ii(f);
    return s[u][p];
  }), l = n && Object.entries(n).reduce((u, c) => {
    let [f, p] = c;
    return p === void 0 || (u[f] = p), u;
  }, {}), a = t == null || (r = t.compoundVariants) === null || r === void 0 ? void 0 : r.reduce((u, c) => {
    let { class: f, className: p, ...h } = c;
    return Object.entries(h).every((x) => {
      let [y, A] = x;
      return Array.isArray(A) ? A.includes({
        ...o,
        ...l
      }[y]) : {
        ...o,
        ...l
      }[y] === A;
    }) ? [
      ...u,
      f,
      p
    ] : u;
  }, []);
  return Ti(e, i, a, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
}, Pa = sp(
  "group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variante: {
        plein: "bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-ink-hover",
        contour: "border border-black/10 bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-black/20 hover:bg-paper",
        clair: "bg-white text-ink hover:bg-white/90",
        fantome: "text-ink/70 hover:bg-black/[0.04] hover:text-ink",
        sombre: "border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08]"
      },
      taille: {
        sm: "h-9 rounded-full px-4 text-[13px]",
        md: "h-11 rounded-full px-5 text-[14px]",
        lg: "h-12 rounded-full px-6 text-[15px]"
      }
    },
    defaultVariants: { variante: "plein", taille: "md" }
  }
), op = (e, t) => {
  const n = new Array(e.length + t.length);
  for (let r = 0; r < e.length; r++)
    n[r] = e[r];
  for (let r = 0; r < t.length; r++)
    n[e.length + r] = t[r];
  return n;
}, ip = (e, t) => ({
  classGroupId: e,
  validator: t
}), Na = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
  nextPart: e,
  validators: t,
  classGroupId: n
}), Gr = "-", Oi = [], lp = "arbitrary..", ap = (e) => {
  const t = up(e), {
    conflictingClassGroups: n,
    conflictingClassGroupModifiers: r
  } = e;
  return {
    getClassGroupId: (i) => {
      if (i.startsWith("[") && i.endsWith("]"))
        return cp(i);
      const l = i.split(Gr), a = l[0] === "" && l.length > 1 ? 1 : 0;
      return Ma(l, a, t);
    },
    getConflictingClassGroupIds: (i, l) => {
      if (l) {
        const a = r[i], u = n[i];
        return a ? u ? op(u, a) : a : u || Oi;
      }
      return n[i] || Oi;
    }
  };
}, Ma = (e, t, n) => {
  if (e.length - t === 0)
    return n.classGroupId;
  const s = e[t], o = n.nextPart.get(s);
  if (o) {
    const u = Ma(e, t + 1, o);
    if (u) return u;
  }
  const i = n.validators;
  if (i === null)
    return;
  const l = t === 0 ? e.join(Gr) : e.slice(t).join(Gr), a = i.length;
  for (let u = 0; u < a; u++) {
    const c = i[u];
    if (c.validator(l))
      return c.classGroupId;
  }
}, cp = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
  return r ? lp + r : void 0;
})(), up = (e) => {
  const {
    theme: t,
    classGroups: n
  } = e;
  return fp(n, t);
}, fp = (e, t) => {
  const n = Na();
  for (const r in e) {
    const s = e[r];
    bo(s, n, r, t);
  }
  return n;
}, bo = (e, t, n, r) => {
  const s = e.length;
  for (let o = 0; o < s; o++) {
    const i = e[o];
    dp(i, t, n, r);
  }
}, dp = (e, t, n, r) => {
  if (typeof e == "string") {
    pp(e, t, n);
    return;
  }
  if (typeof e == "function") {
    hp(e, t, n, r);
    return;
  }
  mp(e, t, n, r);
}, pp = (e, t, n) => {
  const r = e === "" ? t : Va(t, e);
  r.classGroupId = n;
}, hp = (e, t, n, r) => {
  if (gp(e)) {
    bo(e(r), t, n, r);
    return;
  }
  t.validators === null && (t.validators = []), t.validators.push(ip(n, e));
}, mp = (e, t, n, r) => {
  const s = Object.entries(e), o = s.length;
  for (let i = 0; i < o; i++) {
    const [l, a] = s[i];
    bo(a, Va(t, l), n, r);
  }
}, Va = (e, t) => {
  let n = e;
  const r = t.split(Gr), s = r.length;
  for (let o = 0; o < s; o++) {
    const i = r[o];
    let l = n.nextPart.get(i);
    l || (l = Na(), n.nextPart.set(i, l)), n = l;
  }
  return n;
}, gp = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, bp = (e) => {
  if (e < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let t = 0, n = /* @__PURE__ */ Object.create(null), r = /* @__PURE__ */ Object.create(null);
  const s = (o, i) => {
    n[o] = i, t++, t > e && (t = 0, r = n, n = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(o) {
      let i = n[o];
      if (i !== void 0)
        return i;
      if ((i = r[o]) !== void 0)
        return s(o, i), i;
    },
    set(o, i) {
      o in n ? n[o] = i : s(o, i);
    }
  };
}, Un = "!", Pi = ":", vp = [], Ni = (e, t, n, r, s) => ({
  modifiers: e,
  hasImportantModifier: t,
  baseClassName: n,
  maybePostfixModifierPosition: r,
  isExternal: s
}), yp = (e) => {
  const {
    prefix: t,
    experimentalParseClassName: n
  } = e;
  let r = (s) => {
    const o = [];
    let i = 0, l = 0, a = 0, u;
    const c = s.length;
    for (let A = 0; A < c; A++) {
      const I = s[A];
      if (i === 0 && l === 0) {
        if (I === Pi) {
          o.push(s.slice(a, A)), a = A + 1;
          continue;
        }
        if (I === "/") {
          u = A;
          continue;
        }
      }
      if (I === "[") i++;
      else if (I === "]") i--;
      else if (I === "(") l++;
      else if (I === ")") l--;
      else if (I === "\\") A++;
      else if (I === '"' || I === "'")
        for (; ++A < c; ) {
          const _ = s[A];
          if (_ === "\\") A++;
          else if (_ === I) break;
        }
    }
    const f = o.length === 0 ? s : s.slice(a);
    let p = f, h = !1;
    f.endsWith(Un) ? (p = f.slice(0, -1), h = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      f.startsWith(Un) && (p = f.slice(1), h = !0)
    );
    const x = h && f.startsWith(Un) ? Un.length : 0, y = u && u > a ? u - a - x : void 0;
    return Ni(o, h, p, y);
  };
  if (t) {
    const s = t + Pi, o = r;
    r = (i) => i.startsWith(s) ? o(i.slice(s.length)) : Ni(vp, !1, i, void 0, !0);
  }
  if (n) {
    const s = r;
    r = (o) => n({
      className: o,
      parseClassName: s
    });
  }
  return r;
}, xp = (e) => {
  const t = /* @__PURE__ */ new Map();
  return e.orderSensitiveModifiers.forEach((n, r) => {
    t.set(n, 1e6 + r);
  }), (n) => {
    const r = [];
    let s = [];
    for (let o = 0; o < n.length; o++) {
      const i = n[o], l = i[0] === "[", a = t.has(i);
      l || a ? (s.length > 0 && (s.sort(), r.push(...s), s = []), r.push(i)) : s.push(i);
    }
    return s.length > 0 && (s.sort(), r.push(...s)), r;
  };
}, wp = (e) => ({
  cache: bp(e.cacheSize),
  parseClassName: yp(e),
  sortModifiers: xp(e),
  postfixLookupClassGroupIds: _p(e),
  ...ap(e)
}), _p = (e) => {
  const t = /* @__PURE__ */ Object.create(null), n = e.postfixLookupClassGroups;
  if (n)
    for (let r = 0; r < n.length; r++)
      t[n[r]] = !0;
  return t;
}, Sp = /\s+/, Ap = (e, t) => {
  const {
    parseClassName: n,
    getClassGroupId: r,
    getConflictingClassGroupIds: s,
    sortModifiers: o,
    postfixLookupClassGroupIds: i
  } = t, l = [], a = e.trim().split(Sp);
  let u = "";
  for (let c = a.length - 1; c >= 0; c -= 1) {
    const f = a[c], {
      isExternal: p,
      modifiers: h,
      hasImportantModifier: x,
      baseClassName: y,
      maybePostfixModifierPosition: A
    } = n(f);
    if (p) {
      u = f + (u.length > 0 ? " " + u : u);
      continue;
    }
    let I = !!A, _;
    if (I) {
      const q = y.substring(0, A);
      _ = r(q);
      const R = _ && i[_] ? r(y) : void 0;
      R && R !== _ && (_ = R, I = !1);
    } else
      _ = r(y);
    if (!_) {
      if (!I) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      if (_ = r(y), !_) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      I = !1;
    }
    const b = h.length === 0 ? "" : h.length === 1 ? h[0] : o(h).join(":"), E = x ? b + Un : b, j = E + _;
    if (l.indexOf(j) > -1)
      continue;
    l.push(j);
    const W = s(_, I);
    for (let q = 0; q < W.length; ++q) {
      const R = W[q];
      l.push(E + R);
    }
    u = f + (u.length > 0 ? " " + u : u);
  }
  return u;
}, Cp = (...e) => {
  let t = 0, n, r, s = "";
  for (; t < e.length; )
    (n = e[t++]) && (r = La(n)) && (s && (s += " "), s += r);
  return s;
}, La = (e) => {
  if (typeof e == "string")
    return e;
  let t, n = "";
  for (let r = 0; r < e.length; r++)
    e[r] && (t = La(e[r])) && (n && (n += " "), n += t);
  return n;
}, Ep = (e, ...t) => {
  let n, r, s, o;
  const i = (a) => {
    const u = t.reduce((c, f) => f(c), e());
    return n = wp(u), r = n.cache.get, s = n.cache.set, o = l, l(a);
  }, l = (a) => {
    const u = r(a);
    if (u)
      return u;
    const c = Ap(a, n);
    return s(a, c), c;
  };
  return o = i, (...a) => o(Cp(...a));
}, kp = [], ke = (e) => {
  const t = (n) => n[e] || kp;
  return t.isThemeGetter = !0, t.themeKey = e, t;
}, Fa = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Da = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Rp = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Ip = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Tp = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Op = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, ja = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Pp = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Np = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Mp = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Yt = (e) => Rp.test(e), Y = (e) => !!e && !Number.isNaN(Number(e)), wt = (e) => !!e && Number.isInteger(Number(e)), Os = (e) => e.endsWith("%") && Y(e.slice(0, -1)), Lt = (e) => Ip.test(e), Ba = () => !0, Vp = (e) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (Tp.test(e) || Op.test(e)) && !ja.test(e)
), Lp = (e) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  Pp.test(e) && !ja.test(e)
), vo = () => !1, Fp = (e) => Np.test(e), Dp = (e) => Mp.test(e), jp = (e) => !L(e) && !F(e), Bp = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), $p = (e) => Wt(e, Ga, vo), L = (e) => Fa.test(e), dn = (e) => Wt(e, qa, Vp), zp = (e) => Wt(e, Ua, Lp), Gp = (e) => Wt(e, Zp, Y), qp = (e) => Wt(e, Ka, Ba), Up = (e) => Wt(e, Ha, vo), Hp = (e) => Wt(e, $a, vo), Kp = (e) => Wt(e, za, Dp), _r = (e) => Wt(e, Wa, Fp), F = (e) => Da.test(e), An = (e) => ln(e, qa), Wp = (e) => ln(e, Ua, !0), Qp = (e) => ln(e, Ha), Mi = (e) => ln(e, $a), Jp = (e) => ln(e, Ga), Yp = (e) => ln(e, za), Sr = (e) => ln(e, Wa, !0), Xp = (e) => ln(e, Ka, !0), Wt = (e, t, n) => {
  const r = Fa.exec(e);
  return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, ln = (e, t, n = !1) => {
  const r = Da.exec(e);
  return r ? r[1] ? t(r[1]) : n : !1;
}, $a = (e) => e === "position" || e === "percentage", za = (e) => e === "image" || e === "url", Ga = (e) => e === "length" || e === "size" || e === "bg-size", qa = (e) => e === "length", Ua = (e) => e !== "color", Zp = (e) => e === "number", Ha = (e) => e === "family-name", Ka = (e) => e === "number" || e === "weight", Wa = (e) => e === "shadow", eh = () => {
  const e = ke("color"), t = ke("font"), n = ke("text"), r = ke("font-weight"), s = ke("tracking"), o = ke("leading"), i = ke("breakpoint"), l = ke("container"), a = ke("spacing"), u = ke("radius"), c = ke("shadow"), f = ke("inset-shadow"), p = ke("text-shadow"), h = ke("drop-shadow"), x = ke("blur"), y = ke("perspective"), A = ke("aspect"), I = ke("ease"), _ = ke("animate"), b = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], E = () => [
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
  ], j = () => [...E(), F, L], W = () => ["auto", "hidden", "clip", "visible", "scroll"], q = () => ["auto", "contain", "none"], R = () => [F, L, a], K = () => [Yt, "full", "auto", ...R()], re = () => [wt, "none", "subgrid", F, L], Z = () => ["auto", {
    span: ["full", wt, F, L]
  }, wt, F, L], M = () => [wt, "auto", F, L], se = () => ["auto", "min", "max", "fr", Y, F, L], xe = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], Ie = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], te = () => ["auto", ...R()], ne = () => [Yt, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...R()], oe = () => [l, Yt, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...R()], We = () => [Yt, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...R()], z = () => [e, F, L], Qe = () => [...E(), Mi, Hp, {
    position: [F, L]
  }], Te = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], Ot = () => ["auto", "cover", "contain", Jp, $p, {
    size: [F, L]
  }], ct = () => [Os, An, dn], be = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    u,
    F,
    L
  ], de = () => ["", Y, An, dn], S = () => ["solid", "dashed", "dotted", "double"], D = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], O = () => [Y, Os, Wp, zp], H = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    x,
    F,
    L
  ], d = () => ["none", Y, F, L], m = () => ["none", Y, F, L], g = () => [Y, F, L], v = () => [Yt, "full", ...R()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [Lt],
      breakpoint: [Lt],
      color: [Ba],
      container: [Lt],
      "drop-shadow": [Lt],
      ease: ["in", "out", "in-out"],
      font: [jp],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [Lt],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [Lt],
      shadow: [Lt],
      spacing: ["px", Y],
      text: [Lt],
      "text-shadow": [Lt],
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
        aspect: ["auto", "square", Yt, L, F, A]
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
        "@container": ["", "normal", "size", F, L]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [Bp],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [Y, "auto", L, F, l]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": b()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": b()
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
        contain: ["none", "content", "strict", F, L]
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
        object: j()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: W()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": W()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": W()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: q()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": q()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": q()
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
        inset: K()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": K()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": K()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": K(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: K()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": K(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: K()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": K()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": K()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: K()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: K()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: K()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: K()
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
        z: [wt, "auto", F, L]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [Yt, "full", "auto", l, ...R()]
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
        flex: [Y, Yt, "auto", "initial", "none", F, L]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", Y, F, L]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", Y, F, L]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [wt, "first", "last", "none", F, L]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": re()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: Z()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": M()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": M()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": re()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: Z()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": M()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": M()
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
        "auto-cols": se()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": se()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: R()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": R()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": R()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...xe(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...Ie(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...Ie()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...xe()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...Ie(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...Ie(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": xe()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...Ie(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...Ie()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: R()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: R()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: R()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: R()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: R()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: R()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: R()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: R()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: R()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: R()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: R()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: te()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: te()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: te()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: te()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: te()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: te()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: te()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: te()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: te()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: te()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: te()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": R()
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
        "space-y": R()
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
        size: ne()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...oe()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...oe()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...oe()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...We()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...We()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...We()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [l, "screen", ...ne()]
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
          ...ne()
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
          ...ne()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...ne()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...ne()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...ne()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", n, An, dn]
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
        font: [r, Xp, qp]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", Os, F, L]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [Qp, Up, t]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [F, L]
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
        tracking: [s, F, L]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [Y, "none", F, L]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: [
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          o,
          ...R()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", F, L]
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
        list: ["disc", "decimal", "none", F, L]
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
        placeholder: z()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: z()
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
        decoration: [...S(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [Y, "from-font", "auto", An, Mi, dn]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: z()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [Y, "auto", F, L]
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
        indent: R()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [wt, F, L]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", F, L]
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
        content: ["none", F, L]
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
        bg: Qe()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: Te()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: Ot()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, wt, F, L],
          radial: ["", F, L],
          conic: ["", wt, F, L]
        }, Yp, Kp]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: z()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: ct()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: ct()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: ct()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: z()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: z()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: z()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: be()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": be()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": be()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": be()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": be()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": be()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": be()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": be()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": be()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": be()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": be()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": be()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": be()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": be()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": be()
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: de()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": de()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": de()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": de()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": de()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": de()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": de()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": de()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": de()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": de()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": de()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": de()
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
        "divide-y": de()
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
        border: [...S(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...S(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: z()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": z()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": z()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": z()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": z()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": z()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": z()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": z()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": z()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": z()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": z()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: z()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...S(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [Y, F, L]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", Y, An, dn]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: z()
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
          Sr,
          _r
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: z()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", f, Sr, _r]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": z()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: de()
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
        ring: z()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [Y, dn]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": z()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": de()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": z()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", p, Sr, _r]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": z()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [Y, F, L]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...D(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": D()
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
        "mask-linear": [Y, F, L]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": O()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": O()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": z()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": z()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": O()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": O()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": z()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": z()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": O()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": O()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": z()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": z()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": O()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": O()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": z()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": z()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": O()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": O()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": z()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": z()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": O()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": O()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": z()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": z()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": O()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": O()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": z()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": z()
      }],
      "mask-image-radial": [{
        "mask-radial": [F, L]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": O()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": O()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": z()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": z()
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
        "mask-radial-at": j()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [Y, F, L]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": O()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": O()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": z()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": z()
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
        mask: Qe()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: Te()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: Ot()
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
        mask: ["none", F, L]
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
          F,
          L
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: H()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [Y, F, L]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [Y, F, L]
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
          h,
          Sr,
          _r
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": z()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", Y, F, L]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [Y, F, L]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", Y, F, L]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [Y, F, L]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", Y, F, L]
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
          F,
          L
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": H()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [Y, F, L]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [Y, F, L]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", Y, F, L]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [Y, F, L]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", Y, F, L]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [Y, F, L]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [Y, F, L]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", Y, F, L]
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
        "border-spacing": R()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": R()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": R()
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
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", F, L]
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
        duration: [Y, "initial", F, L]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", I, F, L]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [Y, F, L]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", _, F, L]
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
        perspective: [y, F, L]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": j()
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: d()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": d()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": d()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": d()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: m()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": m()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": m()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": m()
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
        skew: g()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": g()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": g()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [F, L, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: j()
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
        translate: v()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": v()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": v()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": v()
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
        zoom: [wt, F, L]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: z()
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
        caret: z()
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
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", F, L]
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
        "scrollbar-thumb": z()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": z()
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
        "scroll-m": R()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": R()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": R()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": R()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": R()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": R()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": R()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": R()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": R()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": R()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": R()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": R()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": R()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": R()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": R()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": R()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": R()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": R()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": R()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": R()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": R()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": R()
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
        "will-change": ["auto", "scroll", "contents", "transform", F, L]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...z()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [Y, An, dn, Gp]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...z()]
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
}, th = /* @__PURE__ */ Ep(eh);
function yo(...e) {
  return th(Oa(e));
}
const nh = {
  __name: "Bouton",
  props: {
    to: { type: [String, Object], default: null },
    href: { type: String, default: null },
    variante: { type: String, default: "plein" },
    taille: { type: String, default: "md" },
    fleche: { type: Boolean, default: !1 },
    class: { type: String, default: "" },
    type: { type: String, default: "button" }
  },
  setup(e) {
    const t = e, n = ee(() => t.to ? Ia : t.href ? "a" : "button"), r = ee(() => !!t.href && !/^(mailto|tel):/.test(t.href)), s = ee(() => t.to ? { to: t.to } : r.value ? { href: t.href, target: "_blank", rel: "noopener" } : t.href ? { href: t.href } : { type: t.type });
    return (o, i) => (X(), ye(vn(n.value), nt(s.value, {
      class: B(yo)(B(Pa)({ variante: e.variante, taille: e.taille }), t.class)
    }), {
      default: Be(() => [
        mt(o.$slots, "default"),
        r.value ? (X(), ye(B(np), {
          key: 0,
          class: "h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover/btn:-translate-y-px group-hover/btn:translate-x-px"
        })) : e.fleche ? (X(), ye(B(tp), {
          key: 1,
          class: "h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
        })) : dt("", !0)
      ]),
      _: 3
    }, 16, ["class"]));
  }
};
function rh(e, t, n) {
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.preventDefault(), n.navigate(t));
}
function cg(e, t) {
  location.pathname !== e && t.navigate(e + location.search, { replace: !0, skipRender: !0 });
}
const sh = ["href"], oh = "text-primary-ink hover:bg-primary-light hover:text-primary-ink", ih = "h-8 px-3.5 text-[13px]", ug = {
  __name: "Bouton",
  props: {
    to: { type: [String, Object], default: null },
    lien: { type: String, default: null },
    href: { type: String, default: null },
    variante: { type: String, default: "plein" },
    taille: { type: String, default: "md" },
    type: { type: String, default: "button" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = Ue("contexte", null), r = {
      plein: "dark:bg-white dark:text-ink dark:hover:bg-white/90",
      contour: "dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]",
      fantome: "dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white",
      danger: "dark:text-red-300 dark:hover:bg-red-400/10"
    }, s = ee(() => t.taille === "xs" ? "sm" : t.taille), o = ee(() => [
      r[t.variante] || "",
      t.variante === "danger" ? oh : "",
      t.taille === "xs" ? ih : "",
      t.class
    ].join(" ")), i = ee(() => t.variante === "danger" ? "fantome" : t.variante);
    return (l, a) => e.lien ? (X(), Ve("a", {
      key: 0,
      href: e.lien,
      class: kt(B(yo)(B(Pa)({ variante: i.value, taille: s.value }), o.value)),
      onClick: a[0] || (a[0] = (u) => B(rh)(u, e.lien, B(n).router))
    }, [
      mt(l.$slots, "default")
    ], 10, sh)) : (X(), ye(nh, {
      key: 1,
      to: e.to,
      href: e.href,
      variante: i.value,
      taille: s.value,
      type: e.type,
      class: kt(o.value)
    }, {
      default: Be(() => [
        mt(l.$slots, "default")
      ]),
      _: 3
    }, 8, ["to", "href", "variante", "taille", "type", "class"]));
  }
};
function Qa(e, t) {
  return Yr() ? (so(e, t), !0) : !1;
}
const Ps = /* @__PURE__ */ new WeakMap(), lh = /* @__NO_SIDE_EFFECTS__ */ (...e) => {
  var t;
  const n = e[0], r = (t = rt()) === null || t === void 0 ? void 0 : t.proxy, s = r ?? Yr();
  if (s == null && !Al()) throw new Error("injectLocal must be called in setup");
  return s && Ps.has(s) && n in Ps.get(s) ? Ps.get(s)[n] : Ue(...e);
}, ah = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const ch = (e) => typeof e < "u", uh = (e) => e != null, fh = Object.prototype.toString, dh = (e) => fh.call(e) === "[object Object]", Ns = () => {
};
function ph(e, t = !1, n = "Timeout") {
  return new Promise((r, s) => {
    t ? setTimeout(s, e, n) : setTimeout(r, e);
  });
}
function Ja(e) {
  return e;
}
function Vi(e) {
  return e.endsWith("rem") ? Number.parseFloat(e) * 16 : Number.parseFloat(e);
}
function Rr(e) {
  return Array.isArray(e) ? e : [e];
}
function hh(e, t, n) {
  return He(e, t, {
    ...n,
    immediate: !0
  });
}
function mh(e, t, n) {
  return He(e, t, {
    ...n,
    once: !0
  });
}
const hr = ah ? window : void 0;
function Rn(e) {
  var t;
  const n = _e(e);
  return (t = n == null ? void 0 : n.$el) !== null && t !== void 0 ? t : n;
}
function gh(...e) {
  const t = (r, s, o, i) => (r.addEventListener(s, o, i), () => r.removeEventListener(s, o, i)), n = ee(() => {
    const r = Rr(_e(e[0])).filter((s) => s != null);
    return r.every((s) => typeof s != "string") ? r : void 0;
  });
  return hh(() => {
    var r, s;
    return [
      (r = (s = n.value) === null || s === void 0 ? void 0 : s.map((o) => Rn(o))) !== null && r !== void 0 ? r : [hr].filter((o) => o != null),
      Rr(_e(n.value ? e[1] : e[0])),
      Rr(B(n.value ? e[2] : e[1])),
      _e(n.value ? e[3] : e[2])
    ];
  }, ([r, s, o, i], l, a) => {
    if (!(r != null && r.length) || !(s != null && s.length) || !(o != null && o.length)) return;
    const u = dh(i) ? { ...i } : i, c = r.flatMap((f) => s.flatMap((p) => o.map((h) => t(f, p, h, u))));
    a(() => {
      c.forEach((f) => f());
    });
  }, { flush: "post" });
}
// @__NO_SIDE_EFFECTS__
function bh() {
  const e = /* @__PURE__ */ it(!1), t = rt();
  return t && wn(() => {
    e.value = !0;
  }, t), e;
}
// @__NO_SIDE_EFFECTS__
function Ya(e) {
  const t = /* @__PURE__ */ bh();
  return ee(() => (t.value, !!e()));
}
const vh = Symbol("vueuse-ssr-width");
// @__NO_SIDE_EFFECTS__
function yh() {
  const e = Al() ? /* @__PURE__ */ lh(vh, null) : null;
  return typeof e == "number" ? e : void 0;
}
function xh(e, t = {}) {
  const { window: n = hr, ssrWidth: r = /* @__PURE__ */ yh() } = t, s = /* @__PURE__ */ Ya(() => n && "matchMedia" in n && typeof n.matchMedia == "function"), o = /* @__PURE__ */ it(typeof r == "number"), i = /* @__PURE__ */ it(), l = /* @__PURE__ */ it(!1), a = (u) => {
    l.value = u.matches;
  };
  return Cl(() => {
    if (o.value) {
      o.value = !s.value;
      const u = _e(e).split(",");
      l.value = u.some((c) => {
        const f = c.includes("not all"), p = c.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), h = c.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/);
        let x = !!(p || h);
        return p && x && (x = r >= Vi(p[1])), h && x && (x = r <= Vi(h[1])), f ? !x : x;
      });
      return;
    }
    s.value && (i.value = n.matchMedia(_e(e)), l.value = i.value.matches);
  }), gh(i, "change", a, { passive: !0 }), ee(() => l.value);
}
function wh(e) {
  return JSON.parse(JSON.stringify(e));
}
function _h(e, t, n = {}) {
  const { root: r, rootMargin: s, threshold: o = 0, window: i = hr, immediate: l = !0 } = n, a = /* @__PURE__ */ Ya(() => i && "IntersectionObserver" in i), u = ee(() => {
    const x = _e(e);
    return Rr(x).map(Rn).filter(uh);
  });
  let c = Ns;
  const f = /* @__PURE__ */ it(l), p = a.value ? He(() => [
    u.value,
    Rn(r),
    _e(s),
    f.value
  ], ([x, y, A]) => {
    if (c(), !f.value || !x.length) return;
    const I = new IntersectionObserver(t, {
      root: Rn(y),
      rootMargin: A,
      threshold: o
    });
    x.forEach((_) => _ && I.observe(_)), c = () => {
      I.disconnect(), c = Ns;
    };
  }, {
    immediate: l,
    flush: "post"
  }) : Ns, h = () => {
    c(), p(), f.value = !1;
  };
  return Qa(h), {
    isSupported: a,
    isActive: f,
    pause() {
      c(), f.value = !1;
    },
    resume() {
      f.value = !0;
    },
    stop: h
  };
}
function fg(e, t = {}) {
  const { window: n = hr, scrollTarget: r, threshold: s = 0, rootMargin: o, once: i = !1, initialValue: l = !1 } = t, a = /* @__PURE__ */ it(l), u = _h(e, (c) => {
    let f = a.value, p = 0;
    for (const h of c) h.time >= p && (p = h.time, f = h.isIntersecting);
    a.value = f, i && mh(a, () => {
      u.stop();
    });
  }, {
    root: r,
    window: n,
    threshold: s,
    rootMargin: o
  });
  return t.controls ? {
    ...u,
    isVisible: a
  } : a;
}
const dg = /* @__PURE__ */ Object.assign({}, { linear: Ja }, {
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
function Sh([e, t, n, r]) {
  const s = (c, f) => 1 - 3 * f + 3 * c, o = (c, f) => 3 * f - 6 * c, i = (c) => 3 * c, l = (c, f, p) => ((s(f, p) * c + o(f, p)) * c + i(f)) * c, a = (c, f, p) => 3 * s(f, p) * c * c + 2 * o(f, p) * c + i(f), u = (c) => {
    let f = c;
    for (let p = 0; p < 4; ++p) {
      const h = a(f, e, n);
      if (h === 0) return f;
      const x = l(f, e, n) - c;
      f -= x / h;
    }
    return f;
  };
  return (c) => e === t && n === r ? c : l(u(c), t, r);
}
function Li(e, t, n) {
  return e + n * (t - e);
}
function Ah(e, t, n) {
  const r = _e(e), s = _e(t);
  if (typeof r == "number" && typeof s == "number") return Li(r, s, n);
  if (Array.isArray(r) && Array.isArray(s)) return r.map((o, i) => Li(o, _e(s[i]), n));
  throw new TypeError("Unknown transition type, specify an interpolation function.");
}
function Fi(e) {
  var t;
  return typeof e == "function" ? e : (t = _e(e)) !== null && t !== void 0 ? t : Ja;
}
function Ch(e, t, n, r = {}) {
  var s;
  const { window: o = hr } = r, i = _e(t), l = _e(n), a = (s = _e(r.duration)) !== null && s !== void 0 ? s : 1e3, u = Date.now(), c = Date.now() + a, f = typeof r.interpolation == "function" ? r.interpolation : Ah, p = typeof r.easing < "u" ? Fi(r.easing) : Fi(r.transition), h = typeof p == "function" ? p : Sh(p);
  return new Promise((x) => {
    e.value = i;
    const y = () => {
      var A;
      if (!((A = r.abort) === null || A === void 0) && A.call(r)) {
        x();
        return;
      }
      const I = Date.now(), _ = h((I - u) / a);
      e.value = f(i, l, _), I < c ? o == null || o.requestAnimationFrame(y) : (e.value = l, x());
    };
    y();
  });
}
function pg(e, t = {}) {
  let n = 0;
  const r = () => {
    const o = _e(e);
    return typeof t.interpolation > "u" && Array.isArray(o) ? o.map(_e) : o;
  }, s = /* @__PURE__ */ it(r());
  return He(r, async (o) => {
    var i, l;
    if (_e(t.disabled)) return;
    const a = ++n;
    t.delay && await ph(_e(t.delay)), a === n && ((i = t.onStarted) === null || i === void 0 || i.call(t), await Ch(s, s.value, o, {
      ...t,
      abort: () => {
        var u;
        return a !== n || ((u = t.abort) === null || u === void 0 ? void 0 : u.call(t));
      }
    }), (l = t.onFinished) === null || l === void 0 || l.call(t));
  }, { deep: !0 }), He(() => _e(t.disabled), (o) => {
    o && (n++, s.value = r());
  }), Qa(() => {
    n++;
  }), ee(() => _e(t.disabled) ? r() : s.value);
}
// @__NO_SIDE_EFFECTS__
function xo(e, t, n, r = {}) {
  var s, o;
  const { clone: i = !1, passive: l = !1, eventName: a, deep: u = !1, defaultValue: c, shouldEmit: f } = r, p = rt(), h = n || (p == null ? void 0 : p.emit) || (p == null || (s = p.$emit) === null || s === void 0 ? void 0 : s.bind(p)) || (p == null || (o = p.proxy) === null || o === void 0 || (o = o.$emit) === null || o === void 0 ? void 0 : o.bind(p == null ? void 0 : p.proxy));
  let x = a;
  t || (t = "modelValue"), x = x || `update:${t.toString()}`;
  const y = (_) => i ? typeof i == "function" ? i(_) : wh(_) : _, A = () => ch(e[t]) ? y(e[t]) : c, I = (_) => {
    f ? f(_) && h(x, _) : h(x, _);
  };
  if (l) {
    const _ = A(), b = /* @__PURE__ */ ot(_);
    let E = !1;
    return He(() => e[t], (j) => {
      E || (E = !0, b.value = y(j), dr(() => E = !1));
    }), He(b, (j) => {
      !E && (j !== e[t] || u) && I(j);
    }, { deep: u }), b;
  } else return ee({
    get() {
      return A();
    },
    set(_) {
      I(_);
    }
  });
}
function Eh() {
  return xh("(prefers-reduced-motion: reduce)");
}
const kh = typeof navigator < "u" && navigator.webdriver === !0;
let Rh = !0;
function Ih({ ouverture: e = !1 } = {}) {
  const t = Eh(), n = kh || e && Rh;
  return ee(() => !n && !t.value);
}
const Xa = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [r, s] of t)
    n[r] = s;
  return n;
}, Th = {
  __name: "BlurReveal",
  props: {
    duration: { type: Number, default: 0.8 },
    delay: { type: Number, default: 0.12 },
    blur: { type: String, default: "12px" },
    yOffset: { type: Number, default: 16 },
    as: { type: String, default: "div" },
    // Le haut d'une page : déjà peint par le prérendu au premier chargement
    ouverture: { type: Boolean, default: !1 }
  },
  setup(e) {
    const t = e, n = Pu(), r = Ih({ ouverture: t.ouverture }), s = ee(() => {
      const a = (u) => u.flatMap((c) => Array.isArray(c.children) && typeof c.type == "symbol" ? a(c.children) : [c]);
      return n.default ? a(n.default()) : [];
    }), o = /* @__PURE__ */ ot(null), i = /* @__PURE__ */ ot(!1);
    let l;
    return wn(() => {
      if (!r.value || !o.value) return;
      const a = o.value.$el || o.value;
      l = new IntersectionObserver(([u]) => {
        u.isIntersecting && (i.value = !0, l.disconnect());
      }, { threshold: 0.2 }), l.observe(a);
    }), Tn(() => l == null ? void 0 : l.disconnect()), (a, u) => (X(), ye(vn(e.as), {
      ref_key: "racine",
      ref: o
    }, {
      default: Be(() => [
        B(r) ? (X(!0), Ve(ve, { key: 1 }, Vr(s.value, (c, f) => (X(), Ve("div", {
          key: f,
          class: kt(["apparition", { "est-visible": i.value }]),
          style: Ln({ "--duree": `${e.duration}s`, "--delai": `${e.delay * f}s`, "--flou": e.blur, "--decalage": `${e.yOffset}px` })
        }, [
          (X(), ye(vn(c)))
        ], 6))), 128)) : (X(!0), Ve(ve, { key: 0 }, Vr(s.value, (c, f) => (X(), ye(vn(c), { key: f }))), 128))
      ]),
      _: 1
    }, 512));
  }
}, Oh = /* @__PURE__ */ Xa(Th, [["__scopeId", "data-v-8d14f0df"]]), Ph = {
  __name: "FondTrame",
  props: {
    // Point d'où la trame s'efface, en position CSS (« 50% 0% » : en haut au centre)
    foyer: { type: String, default: "50% 0%" },
    // Taille de l'ellipse visible, largeur puis hauteur
    etendue: { type: String, default: "70% 60%" },
    // Traits clairs, pour les sections sur fond d'encre
    sombre: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (t, n) => (X(), Ve("div", {
      class: kt(["trame pointer-events-none absolute", e.sombre ? "trame--sombre" : ""]),
      style: Ln({ "--foyer": e.foyer, "--etendue": e.etendue }),
      "aria-hidden": "true"
    }, null, 6));
  }
}, Di = /* @__PURE__ */ Xa(Ph, [["__scopeId", "data-v-d11f63b3"]]), Nh = { class: "relative" }, Mh = { class: "relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" }, Vh = {
  key: 0,
  class: "chapeau dark:text-white/60"
}, Lh = { class: "adm-page-title mt-2 text-balance font-heading text-[34px] font-semibold leading-[1.02] tracking-display text-ink dark:text-white sm:text-[44px]" }, Fh = { class: "text-ink-muted dark:text-white/45" }, Dh = {
  key: 1,
  class: "mt-3 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-soft dark:text-white/65"
}, jh = {
  key: 0,
  class: "flex shrink-0 flex-wrap gap-2"
}, hg = {
  __name: "EnTete",
  props: {
    chapeau: { type: String, default: "" },
    titre: { type: String, required: !0 },
    suite: { type: String, default: "" },
    texte: { type: String, default: "" }
  },
  setup(e) {
    return (t, n) => (X(), Ve("header", Nh, [
      Se(Di, {
        class: "-inset-x-10 -top-10 h-[320px] dark:hidden",
        foyer: "15% 0%",
        etendue: "80% 70%"
      }),
      Se(Di, {
        sombre: "",
        class: "-inset-x-10 -top-10 hidden h-[320px] dark:block",
        foyer: "15% 0%",
        etendue: "80% 70%"
      }),
      xn("div", Mh, [
        Se(Oh, { delay: 0.08 }, {
          default: Be(() => [
            e.chapeau ? (X(), Ve("p", Vh, jt(e.chapeau), 1)) : dt("", !0),
            xn("h1", Lh, [
              jr(jt(e.titre), 1),
              e.suite ? (X(), Ve(ve, { key: 0 }, [
                n[0] || (n[0] = jr(jt(" "), -1)),
                xn("span", Fh, jt(e.suite), 1)
              ], 64)) : dt("", !0)
            ]),
            e.texte ? (X(), Ve("p", Dh, jt(e.texte), 1)) : dt("", !0)
          ]),
          _: 1
        }),
        t.$slots.default ? (X(), Ve("div", jh, [
          mt(t.$slots, "default")
        ])) : dt("", !0)
      ])
    ]));
  }
}, mg = {
  __name: "Pastille",
  props: {
    ton: { type: String, default: "neutre" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = {
      neutre: "border-black/[0.08] bg-paper text-ink-soft dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70",
      encre: "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink",
      alerte: "border-amber-ink/20 bg-amber-soft text-amber-ink dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200",
      valide: "border-green-ink/20 bg-green/10 text-green-ink dark:border-green/30 dark:bg-green/10 dark:text-green"
    };
    return (r, s) => (X(), Ve("span", {
      class: kt(B(yo)("inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-medium", n[e.ton], t.class))
    }, [
      mt(r.$slots, "default")
    ], 2));
  }
}, Bh = { class: "relative block sm:w-72" }, $h = { class: "sr-only" }, zh = ["id", "placeholder"], gg = {
  __name: "Recherche",
  props: /* @__PURE__ */ jl({
    etiquette: { type: String, required: !0 },
    indication: { type: String, required: !0 },
    id: { type: String, default: void 0 }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = Gl(e, "modelValue");
    return (n, r) => (X(), Ve("label", Bh, [
      xn("span", $h, jt(e.etiquette), 1),
      Se(B(rp), {
        class: "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60",
        "aria-hidden": "true"
      }),
      du(xn("input", {
        id: e.id,
        "onUpdate:modelValue": r[0] || (r[0] = (s) => t.value = s),
        type: "search",
        placeholder: e.indication,
        class: "h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-[14px] text-ink shadow-pill outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:shadow-none dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
      }, null, 8, zh), [
        [Gf, t.value]
      ])
    ]));
  }
};
function ji(e) {
  return typeof e == "string" ? `'${e}'` : new qh().serialize(e);
}
const Gh = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Ar = /* @__PURE__ */ function() {
  const e = /* @__PURE__ */ new Uint8Array(128);
  for (let t = 0; t < 69; t++) e[Gh.charCodeAt(t)] = t + 1;
  for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
  return e;
}();
function Ms(e, t) {
  if (e === t) return 0;
  const n = Math.min(e.length, t.length);
  let r = 0;
  for (let s = 0; s < n; s++) {
    const o = e.charCodeAt(s), i = t.charCodeAt(s);
    if (o === i) continue;
    const l = o < 128 && Ar[o] ? Ar[o] : o + 128, a = i < 128 && Ar[i] ? Ar[i] : i + 128;
    if (l !== a) return l < a ? -1 : 1;
    r === 0 && (r = o > i ? -1 : 1);
  }
  return e.length !== t.length ? e.length < t.length ? -1 : 1 : r;
}
const qh = /* @__PURE__ */ function() {
  var t;
  class e {
    constructor() {
      ko(this, t, /* @__PURE__ */ new Map());
    }
    compare(r, s) {
      const o = typeof r, i = typeof s;
      return o === "string" && i === "string" ? Ms(r, s) : o === "number" && i === "number" ? r - s : Ms(this.serialize(r, !0), this.serialize(s, !0));
    }
    serialize(r, s) {
      if (r === null) return "null";
      switch (typeof r) {
        case "string":
          return s ? r : `'${r}'`;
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
      const s = Object.prototype.toString.call(r);
      if (s !== "[object Object]") return this.serializeBuiltInType(s.length < 10 ? `unknown:${s}` : s.slice(8, -1), r);
      const o = r.constructor, i = o === Object || o === void 0 ? "" : o.name;
      if (i !== "" && globalThis[i] === o) return this.serializeBuiltInType(i, r);
      if ("toJSON" in r && typeof r.toJSON == "function") {
        const u = r.toJSON();
        return i + (u !== null && typeof u == "object" ? this.$object(u) : `(${this.serialize(u)})`);
      }
      const l = Object.keys(r).sort(Ms);
      let a = `${i}{`;
      for (let u = 0; u < l.length; u++) {
        const c = l[u];
        a += `${c}:${this.serialize(r[c])}`, u < l.length - 1 && (a += ",");
      }
      return a + "}";
    }
    serializeBuiltInType(r, s) {
      const o = this["$" + r];
      if (o) return o.call(this, s);
      if (typeof s.entries == "function") return this.serializeObjectEntries(r, s.entries());
      throw new Error(`Cannot serialize ${r}`);
    }
    serializeObjectEntries(r, s) {
      const o = Array.from(s).sort((l, a) => this.compare(l[0], a[0]));
      let i = `${r}{`;
      for (let l = 0; l < o.length; l++) {
        const [a, u] = o[l];
        i += `${this.serialize(a, !0)}:${this.serialize(u)}`, l < o.length - 1 && (i += ",");
      }
      return i + "}";
    }
    $object(r) {
      let s = Fn(this, t).get(r);
      return s === void 0 && (Fn(this, t).set(r, `#${Fn(this, t).size}`), s = this.serializeObject(r), Fn(this, t).set(r, s)), s;
    }
    $function(r) {
      const s = Function.prototype.toString.call(r);
      return s.slice(-15) === "[native code] }" ? `${r.name || ""}()[native]` : `${r.name}(${r.length})${s.replace(/\s*\n\s*/g, "")}`;
    }
    $Array(r) {
      let s = "[";
      for (let o = 0; o < r.length; o++)
        s += this.serialize(r[o]), o < r.length - 1 && (s += ",");
      return s + "]";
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
      return `Set${this.$Array(Array.from(r).sort((s, o) => this.compare(s, o)))}`;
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
function qr(e, t) {
  return e === t || ji(e) === ji(t);
}
const Uh = "2.12.0";
function Hh(e, t) {
  return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function Kh(e, t) {
  return [(s) => {
    const o = Ue(t, s);
    if (o || o === null) return o;
    throw new Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
  }, (s) => (nn(t, s), s)];
}
function Wh(e, t, n) {
  const r = Symbol.for(`reka-ui@${e}:${Hh(t, n)}`);
  return Kh(t, r);
}
function wo(e, t) {
  return Wh(Uh, e, t);
}
function _o(e) {
  return typeof e == "string" && !e.includes("-");
}
function Qh(e, t, n) {
  return !n && t !== "template" && _o(t) ? e || void 0 : e;
}
const Jh = [
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "option",
  "optgroup"
];
function Za(e, t) {
  const n = t.disabled;
  return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && _o(e) && e !== "template" && !Jh.includes(e) ? "true" : void 0;
}
function Bi() {
  let e = document.activeElement;
  if (e == null) return null;
  for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null; ) e = e.shadowRoot.activeElement;
  return e;
}
function Yh(e) {
  return e == null;
}
function ec(e, t) {
  return Yh(e) ? !1 : Array.isArray(e) ? e.some((n) => qr(n, t)) : qr(e, t);
}
function tc(e) {
  return e ? e.flatMap((t) => t.type === ve ? tc(t.children) : [t]) : [];
}
const [nc] = /* @__PURE__ */ wo("ConfigProvider"), Xh = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
function rc(e) {
  const t = nc({ dir: /* @__PURE__ */ ot("ltr") });
  return ee(() => {
    var n;
    return (e == null ? void 0 : e.value) || ((n = t.dir) == null ? void 0 : n.value) || "ltr";
  });
}
function sc(e) {
  return ee(() => {
    var t;
    return _e(e) ? !!((t = Rn(e)) != null && t.closest("form")) : !0;
  });
}
function oc(e) {
  var t;
  if (e && "$el" in e && ["#text", "#comment"].includes((t = e.$el) == null ? void 0 : t.nodeName)) {
    let n = e.$.subTree;
    for (; n.component; ) n = n.component.subTree;
    const r = e.$el.nextElementSibling;
    return n.anchor && r && r.compareDocumentPosition(n.anchor) & 4 ? r : void 0;
  }
  return Rn(e);
}
function ds() {
  const e = rt(), t = /* @__PURE__ */ ot(), n = ee(() => r());
  is(() => {
    n.value !== r() && Xc(t);
  });
  function r() {
    return oc(t.value);
  }
  if (!Xh) return {
    forwardRef: (f) => {
      t.value = f;
    },
    currentRef: t,
    currentElement: n
  };
  const s = Object.assign({}, e.exposed), o = {};
  for (const f in e.props) Object.defineProperty(o, f, {
    enumerable: !0,
    configurable: !0,
    get: () => e.props[f]
  });
  if (Object.keys(s).length > 0) for (const f in s) Object.defineProperty(o, f, {
    enumerable: !0,
    configurable: !0,
    get: () => s[f]
  });
  Object.defineProperty(o, "$el", {
    enumerable: !0,
    configurable: !0,
    get: () => {
      const f = t.value;
      return f ? f instanceof Element ? f : f.$el : e.vnode.el;
    }
  }), e.exposed = o;
  let i, l, a = [];
  function u(f) {
    let p = 0;
    for (const h in f) if (a[p++] !== h) return !1;
    return p === a.length;
  }
  function c(f) {
    if (!(f && f === i && f === t.value && f.$.exposed === l && f.$el && u(l))) {
      if (t.value = f && "$el" in f && !f.$el ? null : f, i = void 0, l = void 0, a = [], !f || !t.value) {
        e.exposed = o, n.value;
        return;
      }
      if (!(f instanceof Element) && !Object.hasOwn(f, "$el")) {
        const p = f.$.exposed;
        let h = o;
        for (const x in p) {
          a.push(x), h === o && (h = Object.defineProperties({}, Object.getOwnPropertyDescriptors(o)));
          const y = Object.getOwnPropertyDescriptor(o, x);
          Object.defineProperty(h, x, {
            enumerable: !0,
            configurable: !0,
            get: () => {
              var _, b;
              const A = t.value, I = A instanceof Element || (_ = A == null ? void 0 : A.$) == null ? void 0 : _.exposed;
              return I && x in I ? I[x] : (b = y == null ? void 0 : y.get) == null ? void 0 : b.call(y);
            }
          });
        }
        e.exposed = h, i = f, l = p;
      }
    }
  }
  return {
    forwardRef: c,
    currentRef: t,
    currentElement: n
  };
}
function ic() {
  var t, n;
  const e = (n = (t = rt()) == null ? void 0 : t.vnode) == null ? void 0 : n.scopeId;
  return e ? { [e]: "" } : {};
}
const Vs = Symbol.for("reka-ui:agent"), In = globalThis[Vs] || (globalThis[Vs] = {});
function lc(e, t, n, r, s) {
  var o;
  (o = In.root) == null || o.call(In, e, t, n, r, s);
}
function Zh(e, t, n, r) {
  var s;
  (s = In.item) == null || s.call(In, e, t, n, r);
}
function em(e, t = "reka") {
  const n = nc({ useId: void 0 }), r = n.useId ? n.useId() : wu();
  return t ? `${t}-${r}` : r;
}
function ac(e, t) {
  if (!t.default) return null;
  const n = tc(t.default()), r = n.findIndex((a) => a.type !== Oe);
  if (r === -1) return n;
  const s = n[r], o = s.props ? nt(e, s.props) : e;
  o !== e && delete o.ref;
  const i = Ut({
    ...s,
    props: {}
  }, o);
  i.props.disabled === !1 && _o(i.type) && (i.props.disabled = void 0);
  const l = Za(i.type, i.props);
  return l && (i.props["aria-disabled"] = l), n.length === 1 ? i : (n[r] = i, n);
}
const $i = /* @__PURE__ */ Ke({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup() {
    const { attrs: e, slots: t } = rt();
    return () => ac(e, t);
  }
}), tm = [
  "area",
  "img",
  "input"
];
function Ys(e) {
  return !!e && typeof e == "object" && (!!e.template || Ys(e.extends) || Array.isArray(e.mixins) && e.mixins.some(Ys));
}
function nm(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((n) => typeof n == "function") ? !0 : Ys(t);
}
const rm = /^[a-z][\w.-]*$/i, sm = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, om = /[_.]/;
function im(e) {
  return !rm.test(e) || sm.test(e) ? !1 : e.includes("-") || !om.test(e);
}
function lm(e) {
  return typeof e == "string" ? !im(e) : nm(e);
}
const _n = /* @__PURE__ */ Ke({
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
    const { attrs: t, slots: n } = rt(), r = /* @__PURE__ */ ie(e), s = r.asChild ? "template" : r.as;
    return typeof s == "string" && tm.includes(s) ? () => Ht(s, t) : s !== "template" ? () => {
      const i = lm(r.as) ? "div" : r.as, l = Za(i, t);
      return Ht(i, l ? {
        ...t,
        "aria-disabled": l
      } : t, { default: n.default });
    } : () => ac(t, n);
  }
});
function Xs() {
  const e = /* @__PURE__ */ ot(), t = ee(() => oc(e.value));
  return {
    primitiveElement: e,
    currentElement: t
  };
}
function am({ type: e, defaultValue: t, modelValue: n }) {
  const r = n || t;
  return n !== void 0 || t !== void 0 ? Array.isArray(r) ? "multiple" : "single" : e ?? "single";
}
function cm({ type: e, defaultValue: t, modelValue: n }) {
  return e || am({
    type: e,
    defaultValue: t,
    modelValue: n
  });
}
function um({ type: e, defaultValue: t }) {
  return t !== void 0 ? t : e === "single" ? void 0 : [];
}
function fm(e, t) {
  const n = ee(() => cm(e)), r = /* @__PURE__ */ xo(e, "modelValue", t, {
    defaultValue: um(e),
    passive: e.modelValue === void 0,
    deep: !0
  });
  function s(i) {
    if (n.value === "single") r.value = qr(i, r.value) ? void 0 : i;
    else {
      const l = Array.isArray(r.value) ? [...r.value || []] : [r.value].filter(Boolean);
      if (ec(l, i)) {
        const a = l.findIndex((u) => qr(u, i));
        l.splice(a, 1);
      } else l.push(i);
      r.value = l;
    }
  }
  const o = ee(() => n.value === "single");
  return {
    modelValue: r,
    changeModelValue: s,
    isSingle: o
  };
}
const mr = "data-reka-collection-item", cc = `[${mr}]`, Zs = "data-disabled";
function dm(e) {
  return e.getAttribute(Zs) !== "";
}
function pm(e) {
  for (let t = 0; t < e.length; t++) {
    const n = e[t];
    if (n.nodeType === 1 && (n.hasAttribute(mr) || n.querySelector(cc))) return !0;
  }
  return !1;
}
function hm(e) {
  for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
  return !1;
}
let zi, Cr = !1;
function mm(e) {
  const t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
  if (t !== zi && (zi = t, Cr = !1, t))
    try {
      const n = e.ownerDocument, r = n.createElement("div"), s = new t(() => {
      });
      s.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
      const o = s.takeRecords();
      s.disconnect(), Cr = o.length === 1 && o[0].addedNodes.length === 1;
    } catch {
      Cr = !1;
    }
  return Cr ? t : void 0;
}
function gm(e, t) {
  let n = null, r = [], s = null, o = !1, i = null, l, a = null;
  function u() {
    n = null, s = null, r = [];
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
  function f(y) {
    for (let A = 0; A < y.length; A++) {
      const I = y[A];
      if (I.type === "attributes") {
        if (I.attributeName === Zs) {
          s = null;
          continue;
        }
      } else if (!pm(I.addedNodes) && !hm(I.removedNodes)) continue;
      u();
      return;
    }
  }
  function p(y) {
    const A = /* @__PURE__ */ ie(e.value), I = y.querySelectorAll(cc), _ = [];
    for (let b = 0; b < I.length; b++) A.has(I[b]) && _.push(I[b]);
    if (o = _.length === A.size, o) r = _;
    else {
      const b = new Set(_);
      r = [];
      for (const E of A.keys()) b.has(E) || r.push(E);
      for (let E = 0; E < _.length; E++) r.push(_[E]);
    }
    n = r.map((b) => /* @__PURE__ */ ur(A.get(b))), s = null;
  }
  function h() {
    const y = [];
    for (let A = 0; A < r.length; A++) dm(r[A]) && y.push(n[A]);
    return y;
  }
  function x(y = !1) {
    const A = t.value;
    if (!A)
      return a && c(), [];
    const I = e.value.size, _ = mm(A);
    if (!_) {
      a && c(), p(A);
      const b = y ? n : h();
      return u(), b;
    }
    if (a !== A || l !== _)
      c(), l !== _ && (i = new _(f), l = _), i.observe(A, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [mr, Zs]
      }), a = A;
    else {
      const b = i.takeRecords();
      b.length && f(b);
    }
    return (!n || n.length !== I) && p(A), y ? n.slice() : o ? (s ?? (s = h())).slice() : h();
  }
  return {
    getItems: x,
    invalidate: u,
    reset: c
  };
}
function uc() {
  const e = /* @__PURE__ */ ot(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ ot(), n = gm(e, t), r = (u, c = !1) => {
    if (!t.value) return;
    const f = e.value.get(u);
    return f && (c || f.ref.dataset.disabled !== "") ? f : void 0;
  }, s = /* @__PURE__ */ Ke({
    name: "CollectionSlot",
    inheritAttrs: !1,
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: p, currentElement: h } = Xs();
      return He(h, () => {
        t.value = h.value, n.reset();
      }), Tn(() => {
        t.value === h.value && (t.value = void 0, n.reset());
      }), () => Ht($i, {
        ref: p,
        ...f
      }, c);
    }
  });
  function o(u, c) {
    let f;
    function p() {
      f && (e.value.delete(f), n.invalidate(), f = void 0);
    }
    function h() {
      const x = u.value ?? void 0;
      x !== f && (p(), x && (f = Bs(x), e.value.set(f, {
        ref: x,
        get value() {
          return c();
        }
      }), n.invalidate()));
    }
    wn(h), is(h), Tn(p);
  }
  const i = /* @__PURE__ */ Ke({
    name: "CollectionItem",
    inheritAttrs: !1,
    props: { value: { validator: () => !0 } },
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: p, currentElement: h } = Xs();
      return Cl((x) => {
        if (h.value) {
          const y = Bs(h.value);
          e.value.set(y, {
            ref: h.value,
            value: u.value
          }), n.invalidate(), x(() => {
            e.value.delete(y), n.invalidate();
          });
        }
      }), () => Ht($i, {
        ...f,
        [mr]: "",
        ref: p
      }, c);
    }
  }), l = ee(() => Array.from(e.value.values())), a = ee(() => e.value.size);
  return {
    collectionRef: t,
    itemMap: e,
    order: n,
    registerItem: o,
    api: {
      getItems: n.getItems,
      getItem: r,
      reactiveItems: l,
      itemMapSize: a,
      CollectionSlot: s,
      CollectionItem: i
    }
  };
}
function fc(e) {
  return Ue(`${e}CollectionProvider`) ?? uc();
}
function bm(e, t = () => {
}, n = {}) {
  fc(n.key ?? "").registerItem(e, t);
}
function vm(e = {}) {
  const { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`;
  let s;
  if (n) {
    s = uc(), nn(r, s);
    const { order: f } = s;
    so(f.reset);
  } else s = fc(t);
  const { getItems: o, getItem: i, reactiveItems: l, itemMapSize: a, CollectionSlot: u, CollectionItem: c } = s.api;
  return {
    getItems: o,
    getItem: i,
    reactiveItems: l,
    itemMapSize: a,
    CollectionSlot: u,
    CollectionItem: c
  };
}
const Gi = /* @__PURE__ */ new Set();
var ym = class {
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
    this.current = e, this.currentRef = /* @__PURE__ */ it(e), this.activeRef = /* @__PURE__ */ it(this.isActive(e));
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
      ref: /* @__PURE__ */ it(this.matches(this.current, e)),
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
      const n = t ?? Gi, r = e ?? Gi;
      for (const s of n) r.has(s) || this.flip(s, !1);
      for (const s of r) n.has(s) || this.flip(s, !0);
    } else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
    this.currentRef.value = e, this.activeRef.value = this.isActive(e);
  }
};
function xm(e) {
  return wm(new ym(!1), e);
}
function wm(e, t, n) {
  const r = Yr();
  return e.pending = () => {
    let s = !1;
    const o = () => He(t, (i) => {
      if (!s) {
        s = !0, e.start(i);
        return;
      }
      e.update(i);
    }, {
      flush: "sync",
      immediate: !0
    });
    r ? r.run(o) : o();
  }, e;
}
var _m = class {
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
}, Sm = /* @__PURE__ */ Ke({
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
      const { name: s } = r;
      return (t.feature === "fully-hidden" || String(r["aria-hidden"]) === "true") && typeof s == "string" && s ? s : void 0;
    }
    return (r, s) => (X(), ye(B(_n), {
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
      default: Be(() => [mt(r.$slots, "default")]),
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
}), Am = Sm, Cm = /* @__PURE__ */ Ke({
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
    const t = e, { primitiveElement: n, currentElement: r } = Xs(), s = ee(() => t.checked ?? t.value);
    return He(s, (o, i) => {
      if (!r.value) return;
      const l = r.value, a = window.HTMLInputElement.prototype, u = t.checked === void 0 ? "value" : "checked", f = Object.getOwnPropertyDescriptor(a, u).set;
      if (f && o !== i) {
        const p = new Event("input", { bubbles: !0 }), h = new Event("change", { bubbles: !0 });
        f.call(l, o ?? ""), l.dispatchEvent(p), l.dispatchEvent(h);
      }
    }, { flush: "post" }), (o, i) => (X(), ye(Am, nt({
      ref_key: "primitiveElement",
      ref: n
    }, {
      ...t,
      ...o.$attrs
    }, { as: "input" }), null, 16));
  }
}), qi = Cm, Em = /* @__PURE__ */ Ke({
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
    const t = e, n = ee(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = ee(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
      name: t.name,
      value: t.value
    }] : typeof t.value == "object" && Array.isArray(t.value) ? t.value.flatMap((s, o) => s !== null && typeof s == "object" ? Object.entries(s).map(([i, l]) => ({
      name: `${t.name}[${o}][${i}]`,
      value: l
    })) : {
      name: `${t.name}[${o}]`,
      value: s
    }) : t.value !== null && typeof t.value == "object" && !Array.isArray(t.value) ? Object.entries(t.value).map(([s, o]) => ({
      name: `${t.name}[${s}]`,
      value: o
    })) : []);
    return (s, o) => (X(), Ve(ve, null, [dt(" We render single input if it's required "), n.value ? (X(), ye(qi, nt({ key: e.name }, {
      ...t,
      ...s.$attrs
    }, {
      name: e.name,
      value: e.value
    }), null, 16, ["name", "value"])) : (X(!0), Ve(ve, { key: 1 }, Vr(r.value, (i) => (X(), ye(qi, nt({ key: i.name }, { ref_for: !0 }, {
      ...t,
      ...s.$attrs
    }, {
      name: i.name,
      value: i.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
}), dc = Em;
const km = "rovingFocusGroup.onEntryFocus", Rm = {
  bubbles: !1,
  cancelable: !0
}, Im = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function Tm(e, t) {
  return t !== "rtl" ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
function Om(e, t, n) {
  const r = Tm(e.key, n);
  if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r)))
    return Im[r];
}
function pc(e, t = !1) {
  const n = Bi();
  for (const r of e)
    if (r === n || (r.focus({ preventScroll: t }), Bi() !== n)) return;
}
function Pm(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
const [Nm, Mm] = /* @__PURE__ */ wo("RovingFocusGroup"), eo = Symbol("RovingFocusGroupNoActiveItem");
function Vm(e) {
  nn(eo, e);
}
var Lm = /* @__PURE__ */ Ke({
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
    const r = e, s = n, { loop: o, orientation: i, dir: l } = /* @__PURE__ */ bl(r), a = rc(l), u = /* @__PURE__ */ xo(r, "currentTabStopId", s, {
      defaultValue: r.defaultCurrentTabStopId,
      passive: r.currentTabStopId === void 0
    }), c = /* @__PURE__ */ ot(!1), f = /* @__PURE__ */ ot(!1), p = /* @__PURE__ */ ot(0), { getItems: h, CollectionSlot: x } = vm({ isProvider: !0 });
    function y(b) {
      const E = !f.value;
      if (b.currentTarget && b.target === b.currentTarget && E && !c.value) {
        const j = new CustomEvent(km, Rm);
        if (b.currentTarget.dispatchEvent(j), s("entryFocus", j), !j.defaultPrevented) {
          const W = h().map((Z) => Z.ref).filter((Z) => Z.dataset.disabled !== ""), q = W.find((Z) => Z.getAttribute("data-active") === ""), R = W.find((Z) => Z.getAttribute("data-highlighted") === ""), K = W.find((Z) => Z.id === u.value), re = [
            q,
            R,
            K,
            ...W
          ].filter(Boolean);
          pc(re, r.preventScrollOnEntryFocus);
        }
      }
      f.value = !1;
    }
    function A() {
      setTimeout(() => {
        f.value = !1;
      }, 1);
    }
    t({ getItems: h });
    const I = Ue(eo, void 0);
    nn(eo, void 0);
    let _;
    return Mm({
      loop: o,
      dir: a,
      orientation: i,
      currentTabStopId: u,
      tabStop: xm(() => u.value),
      getItems: h,
      onItemFocus: (b) => {
        u.value = b;
      },
      onItemShiftTab: () => {
        c.value = !0;
      },
      onFocusableItemAdd: () => {
        p.value++;
      },
      onFocusableItemRemove: () => {
        p.value--;
      },
      claimPreMountTabStop: (b, E) => !E && !(I != null && I()) ? !1 : (_ ?? (_ = b), _ === b)
    }), (b, E) => (X(), ye(B(x), null, {
      default: Be(() => [Se(B(_n), {
        tabindex: c.value || p.value === 0 ? -1 : 0,
        "data-orientation": B(i),
        as: e.as,
        "as-child": e.asChild,
        dir: B(a),
        style: { outline: "none" },
        onMousedown: E[0] || (E[0] = (j) => f.value = !0),
        onMouseup: A,
        onFocus: y,
        onBlur: E[1] || (E[1] = (j) => c.value = !1)
      }, {
        default: Be(() => [mt(b.$slots, "default")]),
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
}), Fm = Lm;
function Dm(e) {
  var _;
  const t = Nm(), n = em(), r = () => {
    var b;
    return ((b = e.tabStopId) == null ? void 0 : b.call(e)) || n;
  }, s = () => {
    var b;
    return ((b = e.focusable) == null ? void 0 : b.call(e)) ?? !0;
  }, o = /* @__PURE__ */ it(!1), i = s() && t.claimPreMountTabStop(r(), !!((_ = e.active) != null && _.call(e))), l = new _m(t.tabStop);
  so(() => l.release());
  const a = () => l.read(r()) || i && !t.tabStop.active && !o.value;
  let u = !1;
  const c = (b) => {
    b !== u && (u = b, b ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
  };
  wn(() => {
    o.value = !0, c(s());
  }), He(s, (b) => {
    o.value && c(b);
  }), Nl(() => c(!1));
  function f(b) {
    var j;
    if (b.defaultPrevented) return;
    if (b.key === "Tab" && b.shiftKey) {
      t.onItemShiftTab();
      return;
    }
    if (b.target !== b.currentTarget) return;
    const E = Om(b, t.orientation.value, t.dir.value);
    if (E !== void 0) {
      if (b.metaKey || b.ctrlKey || b.altKey || !((j = e.allowShiftKey) != null && j.call(e)) && b.shiftKey) return;
      b.preventDefault();
      let W = t.getItems().map((q) => q.ref);
      if (E === "last") W.reverse();
      else if (E === "prev" || E === "next") {
        E === "prev" && W.reverse();
        const q = W.indexOf(b.currentTarget);
        W = t.loop.value ? Pm(W, q + 1) : W.slice(q + 1);
      }
      dr(() => pc(W));
    }
  }
  let p;
  const h = (b) => {
    b !== p && (p == null || p.removeEventListener("keydown", f), p = b, b == null || b.addEventListener("keydown", f));
  };
  Tn(() => h(void 0));
  const x = () => h(e.element.value ?? void 0);
  wn(x), is(x), bm(e.element, () => {
    var b;
    return (b = e.value) == null ? void 0 : b.call(e);
  });
  function y(b) {
    s() ? t.onItemFocus(r()) : b.preventDefault();
  }
  function A() {
    t.onItemFocus(r());
  }
  function I(b) {
    h(b.currentTarget);
  }
  return { attrs: () => {
    var b;
    return {
      [mr]: "",
      tabindex: a() ? 0 : -1,
      "data-orientation": t.orientation.value,
      "data-active": (b = e.active) != null && b.call(e) ? "" : void 0,
      "data-disabled": s() ? void 0 : "",
      onMousedown: y,
      onFocus: A,
      onFocusin: I
    };
  } };
}
var jm = /* @__PURE__ */ Ke({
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
    const t = e, n = Nu(), { forwardRef: r, currentElement: s } = ds(), o = Dm({
      element: s,
      tabStopId: () => t.tabStopId,
      focusable: () => t.focusable,
      active: () => t.active,
      allowShiftKey: () => t.allowShiftKey,
      value: () => n.value
    });
    function i() {
      let l = n;
      if ("value" in l) {
        const { value: a, ...u } = l;
        l = u;
      }
      return nt(l, o.attrs());
    }
    return (l, a) => (X(), ye(B(_n), nt(i(), {
      ref: B(r),
      as: e.as,
      "as-child": e.asChild
    }), {
      default: Be(() => [mt(l.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child"]));
  }
}), Bm = jm;
const [hc, $m] = /* @__PURE__ */ wo("ToggleGroupRoot");
var zm = /* @__PURE__ */ Ke({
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
    const n = e, r = t, { loop: s, rovingFocus: o, disabled: i, dir: l } = /* @__PURE__ */ bl(n), a = rc(l), { forwardRef: u, currentElement: c } = ds(), { modelValue: f, changeModelValue: p, isSingle: h } = fm(n, r), x = sc(c), y = $m({
      isSingle: h,
      modelValue: f,
      changeModelValue: p,
      dir: a,
      orientation: n.orientation,
      loop: s,
      rovingFocus: o,
      disabled: i
    });
    return lc("toggle-group", y, n, c), Vm(() => o.value && (f.value == null || Array.isArray(f.value) && f.value.length === 0)), (A, I) => (X(), ye(vn(B(o) ? B(Fm) : B(_n)), {
      "as-child": "",
      orientation: B(o) ? e.orientation : void 0,
      dir: B(a),
      loop: B(o) ? B(s) : void 0
    }, {
      default: Be(() => [Se(B(_n), {
        ref: B(u),
        role: "group",
        "as-child": e.asChild,
        as: e.as
      }, {
        default: Be(() => [mt(A.$slots, "default", { modelValue: B(f) }), B(x) && e.name ? (X(), ye(dc, {
          key: 0,
          name: e.name,
          required: e.required,
          disabled: B(i),
          value: B(f)
        }, null, 8, [
          "name",
          "required",
          "disabled",
          "value"
        ])) : dt("v-if", !0)]),
        _: 3
      }, 8, ["as-child", "as"])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), Gm = zm, qm = /* @__PURE__ */ Ke({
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
    const n = e, r = t, { forwardRef: s, currentElement: o } = ds(), i = ic(), l = hc(null), a = /* @__PURE__ */ xo(n, "modelValue", r, {
      defaultValue: n.defaultValue,
      passive: n.modelValue === void 0
    });
    function u() {
      a.value = !a.value;
    }
    l || lc("toggle", a, n, o);
    const c = ee(() => a.value ? "on" : "off"), f = sc(o);
    return (p, h) => (X(), Ve(ve, null, [Se(B(_n), nt({
      ref: B(s),
      type: e.as === "button" ? "button" : void 0,
      "as-child": n.asChild,
      as: e.as,
      "aria-pressed": B(a),
      "data-state": c.value,
      "data-disabled": e.disabled ? "" : void 0,
      disabled: B(Qh)(e.disabled, n.as, n.asChild)
    }, {
      ...B(i),
      ...p.$attrs
    }, { onClick: u }), {
      default: Be(() => [mt(p.$slots, "default", {
        modelValue: B(a),
        disabled: e.disabled,
        pressed: B(a),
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
    ]), B(f) && e.name && !B(l) ? (X(), ye(dc, nt({
      key: 0,
      type: "checkbox",
      name: e.name,
      value: B(a),
      checked: !!B(a),
      disabled: e.disabled,
      required: e.required
    }, B(i)), null, 16, [
      "name",
      "value",
      "checked",
      "disabled",
      "required"
    ])) : dt("v-if", !0)], 64));
  }
}), Um = qm, Hm = /* @__PURE__ */ Ke({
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
    const t = e, n = hc(), r = ee(() => {
      var a;
      return ((a = n.disabled) == null ? void 0 : a.value) || t.disabled;
    }), s = ee(() => ec(n.modelValue.value, t.value)), { forwardRef: o, currentElement: i } = ds();
    Zh(n, t, i);
    const l = ic();
    return (a, u) => (X(), ye(vn(B(n).rovingFocus.value ? B(Bm) : B(_n)), nt({ "as-child": "" }, B(n).rovingFocus.value ? {
      focusable: !r.value,
      active: s.value
    } : {}), {
      default: Be(() => [Se(B(Um), nt({
        ...B(l),
        ...t
      }, {
        ref: B(o),
        disabled: r.value,
        "model-value": s.value,
        "onUpdate:modelValue": u[0] || (u[0] = (c) => B(n).changeModelValue(e.value))
      }), {
        default: Be((c) => [mt(a.$slots, "default", Rc(la(c)))]),
        _: 3
      }, 16, ["disabled", "model-value"])]),
      _: 3
    }, 16));
  }
}), Km = Hm;
const Wm = {
  key: 1,
  class: "tabular-nums text-ink-muted dark:text-white/60"
}, bg = {
  __name: "Segments",
  props: /* @__PURE__ */ jl({
    options: { type: Array, required: !0 },
    etiquette: { type: String, required: !0 },
    aLaLigne: { type: Boolean, default: !1 }
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = Gl(e, "modelValue");
    function n(r) {
      r && (t.value = r);
    }
    return (r, s) => (X(), ye(B(Gm), {
      type: "single",
      "model-value": t.value,
      "aria-label": e.etiquette,
      class: kt(["max-w-full gap-1 border border-black/[0.07] bg-paper p-1 dark:border-white/10 dark:bg-white/[0.04]", e.aLaLigne ? "flex flex-wrap rounded-[20px]" : "inline-flex overflow-x-auto rounded-full"]),
      "onUpdate:modelValue": n
    }, {
      default: Be(() => [
        (X(!0), Ve(ve, null, Vr(e.options, (o) => (X(), ye(B(Km), nt({
          key: o.valeur,
          value: o.valeur
        }, { ref_for: !0 }, o.attrs, {
          type: "button",
          class: [
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 dark:focus-visible:ring-white/40",
            t.value === o.valeur ? "active bg-white text-ink shadow-pill dark:bg-white/[0.12] dark:text-white dark:shadow-none" : "text-ink-muted hover:text-ink dark:text-white/60 dark:hover:text-white"
          ]
        }), {
          default: Be(() => [
            o.icone ? (X(), ye(vn(o.icone), {
              key: 0,
              class: "h-3.5 w-3.5",
              "aria-hidden": "true"
            })) : dt("", !0),
            jr(" " + jt(o.libelle) + " ", 1),
            o.compte != null ? (X(), Ve("span", Wm, jt(o.compte), 1)) : dt("", !0)
          ]),
          _: 2
        }, 1040, ["value", "class"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "aria-label", "class"]));
  }
};
export {
  Ih as $,
  Xa as A,
  ig as B,
  og as C,
  sg as D,
  nt as E,
  ve as F,
  jl as G,
  du as H,
  ng as I,
  ur as J,
  dr as K,
  Tn as L,
  Ue as M,
  cg as N,
  Ym as O,
  wn as P,
  eg as Q,
  rg as R,
  Gf as S,
  Xm as T,
  Zm as U,
  tg as V,
  rh as W,
  ag as X,
  it as Y,
  fg as Z,
  hg as _,
  Ve as a,
  pg as a0,
  dg as a1,
  Ht as a2,
  ee as b,
  fs as c,
  lg as d,
  xn as e,
  Se as f,
  ye as g,
  B as h,
  Vr as i,
  Be as j,
  vn as k,
  dt as l,
  mt as m,
  kt as n,
  X as o,
  Ln as p,
  ot as q,
  Jm as r,
  jr as s,
  jt as t,
  Gl as u,
  ug as v,
  He as w,
  bg as x,
  gg as y,
  mg as z
};
