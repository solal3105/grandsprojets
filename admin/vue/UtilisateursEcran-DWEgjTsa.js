var Ja = Object.defineProperty;
var po = (e) => {
  throw TypeError(e);
};
var Ya = (e, t, n) => t in e ? Ja(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var wt = (e, t, n) => Ya(e, typeof t != "symbol" ? t + "" : t, n), Xa = (e, t, n) => t.has(e) || po("Cannot " + n);
var En = (e, t, n) => (Xa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ho = (e, t, n) => t.has(e) ? po("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Bs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const fe = {}, an = [], Rt = () => {
}, Ii = () => !1, Pr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Mr = (e) => e.startsWith("onUpdate:"), Ie = Object.assign, Ls = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Za = Object.prototype.hasOwnProperty, ue = (e, t) => Za.call(e, t), W = Array.isArray, Qt = (e) => Cn(e) === "[object Map]", yr = (e) => Cn(e) === "[object Set]", mo = (e) => Cn(e) === "[object Date]", Y = (e) => typeof e == "function", ke = (e) => typeof e == "string", st = (e) => typeof e == "symbol", ge = (e) => e !== null && typeof e == "object", Oi = (e) => (ge(e) || Y(e)) && Y(e.then) && Y(e.catch), Ti = Object.prototype.toString, Cn = (e) => Ti.call(e), ec = (e) => Cn(e).slice(8, -1), Pi = (e) => Cn(e) === "[object Object]", Nr = (e) => ke(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Nn = /* @__PURE__ */ Bs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), tc = 1e4, Vr = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return (r) => {
    const s = t[r];
    return s !== void 0 ? s : (++n > tc && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r));
  };
}, nc = /-\w/g, qe = /* @__PURE__ */ Vr((e) => e.replace(nc, (t) => t.slice(1).toUpperCase())), rc = /\B([A-Z])/g, en = /* @__PURE__ */ Vr(
  (e) => e.replace(rc, "-$1").toLowerCase()
), jr = /* @__PURE__ */ Vr((e) => e.charAt(0).toUpperCase() + e.slice(1)), Xr = /* @__PURE__ */ Vr((e) => e ? `on${jr(e)}` : ""), Fe = (e, t) => !Object.is(e, t), gr = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Mi = (e, t, n, r = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: r,
    value: n
  });
}, zs = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let go;
const Fr = () => go || (go = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function tn(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const r = e[n], s = ke(r) ? lc(r) : tn(r);
      if (s)
        for (const o in s)
          t[o] = s[o];
    }
    return t;
  } else if (ke(e) || ge(e))
    return e;
}
const sc = /;(?![^(]*\))/g, oc = /:([^]+)/, ic = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function lc(e) {
  const t = {};
  return e.replace(ic, (n) => n.startsWith("/*") ? "" : n).split(sc).forEach((n) => {
    if (n) {
      const r = n.split(oc);
      r.length > 1 && (t[r[0].trim()] = r[1].trim());
    }
  }), t;
}
function at(e) {
  let t = "";
  if (ke(e))
    t = e;
  else if (W(e))
    for (let n = 0; n < e.length; n++) {
      const r = at(e[n]);
      r && (t += r + " ");
    }
  else if (ge(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
function ac(e) {
  if (!e) return null;
  let { class: t, style: n } = e;
  return t && !ke(t) && (e.class = at(t)), n && (e.style = tn(n)), e;
}
const cc = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", uc = /* @__PURE__ */ Bs(cc);
function Ni(e) {
  return !!e || e === "";
}
function fc(e, t, n) {
  if (e.length !== t.length) return !1;
  let r = !0;
  for (let s = 0; r && s < e.length; s++)
    r = $r(e[s], t[s], n);
  return r;
}
function bo(e, t, n) {
  if (e.size !== t.size) return !1;
  const r = Array.from(t), s = new Uint8Array(r.length);
  for (const o of e) {
    let i = -1;
    for (let l = 0; l < r.length; l++)
      if (!s[l] && $r(o, r[l], n)) {
        i = l;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function dc(e, t, n) {
  let r = Qt(e), s = Qt(t);
  if (r || s || (r = yr(e), s = yr(t), r || s))
    return r && s ? bo(e, t, n) : !1;
  const o = Object.keys(e).length, i = Object.keys(t).length;
  if (o !== i)
    return !1;
  for (const l in e) {
    const a = ue(e, l), u = ue(t, l);
    if (a && !u || !a && u || !$r(e[l], t[l], n))
      return !1;
  }
  return yo(e) === yo(t);
}
function vo(e, t, n, r) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, o] = n;
  if (s.has(e) || o.has(t))
    return s.get(e) === t && o.get(t) === e;
  s.set(e, t), o.set(t, e);
  const i = r(e, t, n);
  return s.delete(e), o.delete(t), i;
}
function $r(e, t, n) {
  if (e === t) return !0;
  let r = mo(e), s = mo(t);
  return r || s ? r && s ? e.getTime() === t.getTime() : !1 : (r = st(e), s = st(t), r || s ? e === t : (r = W(e), s = W(t), r || s ? r && s ? vo(e, t, n, fc) : !1 : (r = ge(e), s = ge(t), r || s ? !r || !s ? !1 : vo(e, t, n, dc) : String(e) === String(t))));
}
function yo(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Cn(e) : String(e);
}
const Vi = (e) => !!(e && e.__v_isRef === !0), Pe = (e) => ke(e) ? e : e == null ? "" : W(e) || ge(e) && (e.toString === Ti || !Y(e.toString)) ? Vi(e) ? Pe(e.value) : JSON.stringify(e, ji, 2) : String(e), ji = (e, t) => Vi(t) ? ji(e, t.value) : Qt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [r, s], o) => (n[Zr(r, o) + " =>"] = s, n),
    {}
  )
} : yr(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Zr(n))
} : st(t) ? Zr(t) : ge(t) && !W(t) && !Pi(t) ? String(t) : t, Zr = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    st(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Re;
class pc {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Re && (Re.active ? (this.parent = Re, this.index = (Re.scopes || (Re.scopes = [])).push(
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
      const n = Re;
      try {
        return Re = this, t();
      } finally {
        Re = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Re, Re = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Re === this)
        Re = this.prevScope;
      else {
        let t = Re;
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
function Dr() {
  return Re;
}
function qs(e, t = !1) {
  Re && (Re.active ? Re.cleanups.push(e) : e());
}
let we;
const es = /* @__PURE__ */ new WeakSet();
class Fi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Re && (Re.active ? Re.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, es.has(this) && (es.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Di(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, xo(this), Bi(this);
    const t = we, n = mt;
    we = this, mt = !0;
    try {
      return this.fn();
    } finally {
      Li(this), we = t, mt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Hs(t);
      this.deps = this.depsTail = void 0, xo(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? es.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ws(this) && this.run();
  }
  get dirty() {
    return ws(this);
  }
}
let $i = 0, Vn, jn;
function Di(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = jn, jn = e;
    return;
  }
  e.next = Vn, Vn = e;
}
function Us() {
  $i++;
}
function Gs() {
  if (--$i > 0)
    return;
  if (jn) {
    let t = jn;
    for (jn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Vn; ) {
    let t = Vn;
    for (Vn = void 0; t; ) {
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
function Bi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Li(e) {
  let t, n = e.depsTail, r = n;
  for (; r; ) {
    const s = r.prevDep;
    r.version === -1 ? (r === n && (n = s), Hs(r), hc(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = s;
  }
  e.deps = t, e.depsTail = n;
}
function ws(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (zi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function zi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === zn) || (e.globalVersion = zn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ws(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = we, r = mt;
  we = e, mt = !0;
  try {
    Bi(e);
    const s = e.fn(e._value);
    (t.version === 0 || Fe(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    we = n, mt = r, Li(e), e.flags &= -3;
  }
}
function Hs(e, t = !1) {
  const { dep: n, prevSub: r, nextSub: s } = e;
  if (r && (r.nextSub = s, e.prevSub = void 0), s && (s.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      Hs(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function hc(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let mt = !0;
const qi = [];
function Ot() {
  qi.push(mt), mt = !1;
}
function Tt() {
  const e = qi.pop();
  mt = e === void 0 ? !0 : e;
}
function xo(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = we;
    we = void 0;
    try {
      t();
    } finally {
      we = n;
    }
  }
}
let zn = 0;
class mc {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Br {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!we || !mt || we === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== we)
      n = this.activeLink = new mc(we, this), we.deps ? (n.prevDep = we.depsTail, we.depsTail.nextDep = n, we.depsTail = n) : we.deps = we.depsTail = n, Ui(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const r = n.nextDep;
      r.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = r), n.prevDep = we.depsTail, n.nextDep = void 0, we.depsTail.nextDep = n, we.depsTail = n, we.deps === n && (we.deps = r);
    }
    return n;
  }
  trigger(t) {
    this.version++, zn++, this.notify(t);
  }
  notify(t) {
    Us();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Gs();
    }
  }
}
function Ui(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let r = t.deps; r; r = r.nextDep)
        Ui(r);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const xr = /* @__PURE__ */ new WeakMap(), cn = /* @__PURE__ */ Symbol(
  ""
), _s = /* @__PURE__ */ Symbol(
  ""
), qn = /* @__PURE__ */ Symbol(
  ""
);
function Le(e, t, n) {
  if (mt && we) {
    let r = xr.get(e);
    r || xr.set(e, r = /* @__PURE__ */ new Map());
    let s = r.get(n);
    s || (r.set(n, s = new Br()), s.map = r, s.key = n), s.track();
  }
}
function Dt(e, t, n, r, s, o) {
  const i = xr.get(e);
  if (!i) {
    zn++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (Us(), t === "clear")
    i.forEach(l);
  else {
    const a = W(e), u = a && Nr(n);
    if (a && n === "length") {
      const c = Number(r);
      i.forEach((f, p) => {
        (p === "length" || p === qn || !st(p) && p >= c) && l(f);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && l(i.get(n)), u && l(i.get(qn)), t) {
        case "add":
          a ? u && l(i.get("length")) : (l(i.get(cn)), Qt(e) && l(i.get(_s)));
          break;
        case "delete":
          a || (l(i.get(cn)), Qt(e) && l(i.get(_s)));
          break;
        case "set":
          Qt(e) && l(i.get(cn));
          break;
      }
  }
  Gs();
}
function gc(e, t) {
  const n = xr.get(e);
  return n && n.get(t);
}
function hn(e) {
  const t = /* @__PURE__ */ ce(e);
  return t === e || (Le(t, "iterate", qn), /* @__PURE__ */ rt(e)) ? t : /* @__PURE__ */ Pt(e) ? /* @__PURE__ */ Jt(e) ? t.map((n) => Xt(ct(n))) : t.map(Xt) : t.map(ct);
}
function Lr(e) {
  return Le(e = /* @__PURE__ */ ce(e), "iterate", qn), e;
}
function At(e, t) {
  return /* @__PURE__ */ Pt(e) ? Xt(/* @__PURE__ */ Jt(e) ? ct(t) : t) : ct(t);
}
const bc = {
  __proto__: null,
  [Symbol.iterator]() {
    return ts(this, Symbol.iterator, (e) => At(this, e));
  },
  concat(...e) {
    return hn(this).concat(
      ...e.map((t) => W(t) ? hn(t) : t)
    );
  },
  entries() {
    return ts(this, "entries", (e) => (e[1] = At(this, e[1]), e));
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
      (n) => n.map((r) => At(this, r)),
      arguments
    );
  },
  find(e, t) {
    return Nt(
      this,
      "find",
      e,
      t,
      (n) => At(this, n),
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
      (n) => At(this, n),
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
    return ns(this, "includes", e);
  },
  indexOf(...e) {
    return ns(this, "indexOf", e);
  },
  join(e) {
    return hn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return ns(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Nt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Rn(this, "pop");
  },
  push(...e) {
    return Rn(this, "push", e);
  },
  reduce(e, ...t) {
    return _o(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return _o(this, "reduceRight", e, t);
  },
  shift() {
    return Rn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Nt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Rn(this, "splice", e);
  },
  toReversed() {
    return hn(this).toReversed();
  },
  toSorted(e) {
    return hn(this).toSorted(e);
  },
  toSpliced(...e) {
    return hn(this).toSpliced(...e);
  },
  unshift(...e) {
    return Rn(this, "unshift", e);
  },
  values() {
    return ts(this, "values", (e) => At(this, e));
  }
};
function ts(e, t, n) {
  const r = Lr(e), s = r[t], o = s.call(r);
  if (r !== e && !/* @__PURE__ */ rt(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(o));
      return i.next = () => wo(o.next(), n), s !== Gi[t] && Object.defineProperties(i, {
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
    o._next = o.next, o.next = () => wo(o._next(), n);
  }
  return o;
}
function wo(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Gi = Array.prototype;
function Nt(e, t, n, r, s, o) {
  const i = Lr(e), l = i !== e && !/* @__PURE__ */ rt(e), a = i[t];
  if (a !== Gi[t]) {
    const f = a.apply(e, o);
    return l ? ct(f) : f;
  }
  let u = n;
  i !== e && (l ? u = function(f, p) {
    return n.call(this, At(e, f), p, e);
  } : n.length > 2 && (u = function(f, p) {
    return n.call(this, f, p, e);
  }));
  const c = a.call(i, u, r);
  return l && s ? s(c) : c;
}
function _o(e, t, n, r) {
  const s = Lr(e), o = s !== e && !/* @__PURE__ */ rt(e);
  let i = n, l = !1;
  s !== e && (o ? (l = r.length === 0, i = function(u, c, f) {
    return l && (l = !1, u = At(e, u)), n.call(this, u, At(e, c), f, e);
  }) : n.length > 3 && (i = function(u, c, f) {
    return n.call(this, u, c, f, e);
  }));
  const a = s[t](i, ...r);
  return l ? At(e, a) : a;
}
function ns(e, t, n) {
  const r = /* @__PURE__ */ ce(e);
  Le(r, "iterate", qn);
  const s = r[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ zr(n[0]) ? (n[0] = /* @__PURE__ */ ce(n[0]), r[t](...n)) : s;
}
function Rn(e, t, n = []) {
  Ot(), Us();
  const r = (/* @__PURE__ */ ce(e))[t].apply(e, n);
  return Gs(), Tt(), r;
}
const vc = /* @__PURE__ */ Bs("__proto__,__v_isRef,__isVue"), Hi = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(st)
);
function yc(e) {
  st(e) || (e = String(e));
  const t = /* @__PURE__ */ ce(this);
  return Le(t, "has", e), t.hasOwnProperty(e);
}
class Wi {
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
      return r === (s ? o ? Ic : Yi : o ? Ji : Qi).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(r) ? t : void 0;
    const i = W(t);
    if (!s) {
      let a;
      if (i && (a = bc[n]))
        return a;
      if (n === "hasOwnProperty")
        return yc;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ne(t) ? t : r
    );
    if ((st(n) ? Hi.has(n) : vc(n)) || (s || Le(t, "get", n), o))
      return l;
    if (/* @__PURE__ */ Ne(l)) {
      const a = i && Nr(n) ? l : l.value;
      return s && ge(a) ? /* @__PURE__ */ Ss(a) : a;
    }
    return ge(l) ? s ? /* @__PURE__ */ Ss(l) : /* @__PURE__ */ Yn(l) : l;
  }
}
class Ki extends Wi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, r, s) {
    let o = t[n];
    const i = W(t) && Nr(n);
    if (!this._isShallow) {
      const u = /* @__PURE__ */ Pt(o);
      if (!/* @__PURE__ */ rt(r) && !/* @__PURE__ */ Pt(r) && (o = /* @__PURE__ */ ce(o), r = /* @__PURE__ */ ce(r)), !i && /* @__PURE__ */ Ne(o) && !/* @__PURE__ */ Ne(r))
        return u || (o.value = r), !0;
    }
    const l = i ? Number(n) < t.length : ue(t, n), a = Reflect.set(
      t,
      n,
      r,
      /* @__PURE__ */ Ne(t) ? t : s
    );
    return t === /* @__PURE__ */ ce(s) && a && (l ? Fe(r, o) && Dt(t, "set", n, r) : Dt(t, "add", n, r)), a;
  }
  deleteProperty(t, n) {
    const r = ue(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && r && Dt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const r = Reflect.has(t, n);
    return (!st(n) || !Hi.has(n)) && Le(t, "has", n), r;
  }
  ownKeys(t) {
    return Le(
      t,
      "iterate",
      W(t) ? "length" : cn
    ), Reflect.ownKeys(t);
  }
}
class xc extends Wi {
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
const wc = /* @__PURE__ */ new Ki(), _c = /* @__PURE__ */ new xc(), kc = /* @__PURE__ */ new Ki(!0);
const ks = (e) => e, rr = (e) => Reflect.getPrototypeOf(e);
function Sc(e, t, n) {
  return function(...r) {
    const s = this.__v_raw, o = /* @__PURE__ */ ce(s), i = Qt(o), l = e === "entries" || e === Symbol.iterator && i, a = e === "keys" && i, u = s[e](...r), c = n ? ks : t ? Xt : ct;
    return !t && Le(
      o,
      "iterate",
      a ? _s : cn
    ), Ie(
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
function sr(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Ac(e, t) {
  const n = {
    get(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ ce(o), l = /* @__PURE__ */ ce(s);
      e || (Fe(s, l) && Le(i, "get", s), Le(i, "get", l));
      const { has: a } = rr(i), u = t ? ks : e ? Xt : ct;
      if (a.call(i, s))
        return u(o.get(s));
      if (a.call(i, l))
        return u(o.get(l));
      o !== i && o.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Le(/* @__PURE__ */ ce(s), "iterate", cn), s.size;
    },
    has(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ ce(o), l = /* @__PURE__ */ ce(s);
      return e || (Fe(s, l) && Le(i, "has", s), Le(i, "has", l)), s === l ? o.has(s) : o.has(s) || o.has(l);
    },
    forEach(s, o) {
      const i = this, l = i.__v_raw, a = /* @__PURE__ */ ce(l), u = t ? ks : e ? Xt : ct;
      return !e && Le(a, "iterate", cn), l.forEach((c, f) => s.call(o, u(c), u(f), i));
    }
  };
  return Ie(
    n,
    e ? {
      add: sr("add"),
      set: sr("set"),
      delete: sr("delete"),
      clear: sr("clear")
    } : {
      add(s) {
        const o = /* @__PURE__ */ ce(this), i = rr(o), l = /* @__PURE__ */ ce(s), a = !t && !/* @__PURE__ */ rt(s) && !/* @__PURE__ */ Pt(s) ? l : s;
        return i.has.call(o, a) || Fe(s, a) && i.has.call(o, s) || Fe(l, a) && i.has.call(o, l) || (o.add(a), Dt(o, "add", a, a)), this;
      },
      set(s, o) {
        !t && !/* @__PURE__ */ rt(o) && !/* @__PURE__ */ Pt(o) && (o = /* @__PURE__ */ ce(o));
        const i = /* @__PURE__ */ ce(this), { has: l, get: a } = rr(i);
        let u = l.call(i, s);
        u || (s = /* @__PURE__ */ ce(s), u = l.call(i, s));
        const c = a.call(i, s);
        return i.set(s, o), u ? Fe(o, c) && Dt(i, "set", s, o) : Dt(i, "add", s, o), this;
      },
      delete(s) {
        const o = /* @__PURE__ */ ce(this), { has: i, get: l } = rr(o);
        let a = i.call(o, s);
        a || (s = /* @__PURE__ */ ce(s), a = i.call(o, s)), l && l.call(o, s);
        const u = o.delete(s);
        return a && Dt(o, "delete", s, void 0), u;
      },
      clear() {
        const s = /* @__PURE__ */ ce(this), o = s.size !== 0, i = s.clear();
        return o && Dt(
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
    n[s] = Sc(s, e, t);
  }), n;
}
function Ws(e, t) {
  const n = Ac(e, t);
  return (r, s, o) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? r : Reflect.get(
    ue(n, s) && s in r ? n : r,
    s,
    o
  );
}
const Cc = {
  get: /* @__PURE__ */ Ws(!1, !1)
}, Ec = {
  get: /* @__PURE__ */ Ws(!1, !0)
}, Rc = {
  get: /* @__PURE__ */ Ws(!0, !1)
};
const Qi = /* @__PURE__ */ new WeakMap(), Ji = /* @__PURE__ */ new WeakMap(), Yi = /* @__PURE__ */ new WeakMap(), Ic = /* @__PURE__ */ new WeakMap();
function Oc(e) {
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
function Yn(e) {
  return /* @__PURE__ */ Pt(e) ? e : Ks(
    e,
    !1,
    wc,
    Cc,
    Qi
  );
}
// @__NO_SIDE_EFFECTS__
function Xi(e) {
  return Ks(
    e,
    !1,
    kc,
    Ec,
    Ji
  );
}
// @__NO_SIDE_EFFECTS__
function Ss(e) {
  return Ks(
    e,
    !0,
    _c,
    Rc,
    Yi
  );
}
function Ks(e, t, n, r, s) {
  if (!ge(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = s.get(e);
  if (o)
    return o;
  const i = Oc(ec(e));
  if (i === 0)
    return e;
  const l = new Proxy(
    e,
    i === 2 ? r : n
  );
  return s.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
  return /* @__PURE__ */ Pt(e) ? /* @__PURE__ */ Jt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function rt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function zr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ce(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ce(t) : e;
}
function As(e) {
  return !ue(e, "__v_skip") && Object.isExtensible(e) && Mi(e, "__v_skip", !0), e;
}
const ct = (e) => ge(e) ? /* @__PURE__ */ Yn(e) : e, Xt = (e) => ge(e) ? /* @__PURE__ */ Ss(e) : e;
// @__NO_SIDE_EFFECTS__
function Ne(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function me(e) {
  return Zi(e, !1);
}
// @__NO_SIDE_EFFECTS__
function lt(e) {
  return Zi(e, !0);
}
function Zi(e, t) {
  return /* @__PURE__ */ Ne(e) ? e : new Tc(e, t);
}
class Tc {
  constructor(t, n) {
    this.dep = new Br(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ce(t), this._value = n ? t : ct(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, r = this.__v_isShallow || /* @__PURE__ */ rt(t) || /* @__PURE__ */ Pt(t);
    t = r ? t : /* @__PURE__ */ ce(t), Fe(t, n) && (this._rawValue = t, this._value = r ? t : ct(t), this.dep.trigger());
  }
}
function Pc(e) {
  e.dep && e.dep.trigger();
}
function $(e) {
  return /* @__PURE__ */ Ne(e) ? e.value : e;
}
function Ce(e) {
  return Y(e) ? e() : $(e);
}
const Mc = {
  get: (e, t, n) => t === "__v_raw" ? e : $(Reflect.get(e, t, n)),
  set: (e, t, n, r) => {
    const s = e[t];
    return /* @__PURE__ */ Ne(s) && !/* @__PURE__ */ Ne(n) ? (s.value = n, !0) : Reflect.set(e, t, n, r);
  }
};
function el(e) {
  return /* @__PURE__ */ Jt(e) ? e : new Proxy(e, Mc);
}
class Nc {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Br(), { get: r, set: s } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = r, this._set = s;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function Vc(e) {
  return new Nc(e);
}
// @__NO_SIDE_EFFECTS__
function tl(e) {
  const t = W(e) ? new Array(e.length) : {};
  for (const n in e)
    t[n] = Fc(e, n);
  return t;
}
class jc {
  constructor(t, n, r) {
    this._object = t, this._defaultValue = r, this.__v_isRef = !0, this._value = void 0, this._key = st(n) ? n : String(n), this._raw = /* @__PURE__ */ ce(t);
    let s = !0, o = t;
    if (!W(t) || st(this._key) || !Nr(this._key))
      do
        s = !/* @__PURE__ */ zr(o) || /* @__PURE__ */ rt(o);
      while (s && (o = o.__v_raw));
    this._shallow = s;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = $(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ Ne(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ Ne(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return gc(this._raw, this._key);
  }
}
function Fc(e, t, n) {
  return new jc(e, t, n);
}
class $c {
  constructor(t, n, r) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Br(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = zn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = r;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    we !== this)
      return Di(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return zi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Dc(e, t, n = !1) {
  let r, s;
  return Y(e) ? r = e : (r = e.get, s = e.set), new $c(r, s, n);
}
const or = {}, wr = /* @__PURE__ */ new WeakMap();
let ln;
function Bc(e, t = !1, n = ln) {
  if (n) {
    let r = wr.get(n);
    r || wr.set(n, r = []), r.push(e);
  }
}
function Lc(e, t, n = fe) {
  const { immediate: r, deep: s, once: o, scheduler: i, augmentJob: l, call: a } = n, u = (E) => s ? E : /* @__PURE__ */ rt(E) || s === !1 || s === 0 ? Bt(E, 1) : Bt(E);
  let c, f, p, m, x = !1, y = !1;
  if (/* @__PURE__ */ Ne(e) ? (f = () => e.value, x = /* @__PURE__ */ rt(e)) : /* @__PURE__ */ Jt(e) ? (f = () => u(e), x = !0) : W(e) ? (y = !0, x = e.some((E) => /* @__PURE__ */ Jt(E) || /* @__PURE__ */ rt(E)), f = () => e.map((E) => {
    if (/* @__PURE__ */ Ne(E))
      return E.value;
    if (/* @__PURE__ */ Jt(E))
      return u(E);
    if (Y(E))
      return a ? a(E, 2) : E();
  })) : Y(e) ? t ? f = a ? () => a(e, 2) : e : f = () => {
    if (p) {
      Ot();
      try {
        p();
      } finally {
        Tt();
      }
    }
    const E = ln;
    ln = c;
    try {
      return a ? a(e, 3, [m]) : e(m);
    } finally {
      ln = E;
    }
  } : f = Rt, t && s) {
    const E = f, q = s === !0 ? 1 / 0 : s;
    f = () => Bt(E(), q);
  }
  const S = Dr(), R = () => {
    c.stop(), S && S.active && Ls(S.effects, c);
  };
  if (o && t) {
    const E = t;
    t = (...q) => {
      try {
        return E(...q);
      } finally {
        R();
      }
    };
  }
  let _ = y ? new Array(e.length).fill(or) : or;
  const b = (E) => {
    if (!(!(c.flags & 1) || !c.dirty && !E))
      if (t) {
        const q = c.run();
        if (E || s || x || (y ? q.some((Q, X) => Fe(Q, _[X])) : Fe(q, _))) {
          const Q = ln;
          Ot();
          try {
            p && p(), ln = c;
            const X = [
              q,
              // pass undefined as the old value when it's changed for the first time
              _ === or ? void 0 : y && _[0] === or ? [] : _,
              m
            ];
            _ = q, a ? a(t, 3, X) : (
              // @ts-expect-error
              t(...X)
            );
          } finally {
            ln = Q, Tt();
          }
        }
      } else
        c.run();
  };
  return l && l(b), c = new Fi(f), c.scheduler = i ? () => i(b, !1) : b, m = (E) => Bc(E, !1, c), p = c.onStop = () => {
    const E = wr.get(c);
    if (E) {
      if (a)
        a(E, 4);
      else
        for (const q of E) q();
      wr.delete(c);
    }
  }, t ? r ? b(!0) : _ = c.run() : i ? i(b.bind(null, !0), !0) : c.run(), R.pause = c.pause.bind(c), R.resume = c.resume.bind(c), R.stop = R, R;
}
function Bt(e, t = 1 / 0, n) {
  if (t <= 0 || !ge(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Ne(e))
    Bt(e.value, t, n);
  else if (W(e))
    for (let r = 0; r < e.length; r++)
      Bt(e[r], t, n);
  else if (yr(e) || Qt(e))
    e.forEach((r) => {
      Bt(r, t, n);
    });
  else if (Pi(e)) {
    for (const r in e)
      Bt(e[r], t, n);
    for (const r of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, r) && Bt(e[r], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Xn(e, t, n, r) {
  try {
    return r ? e(...r) : e();
  } catch (s) {
    qr(s, t, n);
  }
}
function gt(e, t, n, r) {
  if (Y(e)) {
    const s = Xn(e, t, n, r);
    return s && Oi(s) && s.catch((o) => {
      qr(o, t, n, void 0, !0);
    }), s;
  }
  if (W(e)) {
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(gt(e[o], t, n, r));
    return s;
  }
}
function qr(e, t, n, r = !0, s = !1) {
  const o = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: l } = t && t.appContext.config || fe;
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
      Ot(), Xn(i, null, 10, [
        e,
        u,
        c
      ]), Tt();
      return;
    }
  }
  zc(e, n, o, r, l);
}
function zc(e, t, n, r = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Qe = [];
let ht = -1;
const Ct = [];
let Ht = null, bn = 0;
const nl = /* @__PURE__ */ Promise.resolve();
let _r = null;
function Zn(e) {
  const t = _r || nl;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function qc(e) {
  let t = ht + 1, n = Qe.length;
  for (; t < n; ) {
    const r = t + n >>> 1, s = Qe[r], o = Un(s);
    o < e || o === e && s.flags & 2 ? t = r + 1 : n = r;
  }
  return t;
}
function Qs(e) {
  if (!(e.flags & 1)) {
    const t = Un(e), n = Qe[Qe.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Un(n) ? Qe.push(e) : Qe.splice(qc(t), 0, e), e.flags |= 1, rl();
  }
}
function rl() {
  _r || (_r = nl.then(il));
}
function Uc(e) {
  if (!W(e))
    Ht && e.id === -1 ? Ht.splice(bn + 1, 0, e) : e.flags & 1 || (Ct.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Ct.push(e[t]);
  rl();
}
function sl(e, t, n, r = ht + 1) {
  for (; r < Qe.length; r++) {
    const s = Qe[r];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Qe.splice(r, 1), r = e ? r - 1 : ht, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ol(e, t, n = 0) {
  if (Ct.length) {
    let r = Ct, s = 0;
    if (t) {
      r = [];
      for (let i = 0; i < Ct.length; i++) {
        const l = Ct[i];
        (l.i !== void 0 ? !l.i || l.i.uid < n : t.has(l)) ? Ct[s++] = l : r.push(l);
      }
    }
    const o = [...new Set(r)].sort((i, l) => Un(i) - Un(l));
    if (Ct.length = s, Ht) {
      for (let i = 0; i < o.length; i++)
        Ht.push(o[i]);
      return;
    }
    for (Ht = o, bn = 0; bn < Ht.length; bn++) {
      const i = Ht[bn];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Ht = null, bn = 0;
  }
}
let rs = !1;
function Gc(e, t) {
  if (rs) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Ct);
  e(), rs = !0;
  try {
    sl(void 0, t), ol(void 0, n, t);
  } finally {
    rs = !1;
  }
}
const Un = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function il(e) {
  try {
    for (ht = 0; ht < Qe.length; ht++) {
      const t = Qe[ht];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Xn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ht < Qe.length; ht++) {
      const t = Qe[ht];
      t && (t.flags &= -2);
    }
    ht = -1, Qe.length = 0, ol(), _r = null, (Qe.length || Ct.length) && il();
  }
}
let $e = null, ll = null;
function kr(e) {
  const t = $e;
  return $e = e, ll = e && e.type.__scopeId || null, t;
}
function he(e, t = $e, n) {
  if (!t || e._n)
    return e;
  const r = (...s) => {
    r._d && Er(-1);
    const o = kr(t), i = Lt.length;
    let l;
    try {
      l = e(...s);
    } finally {
      for (let a = Lt.length; a > i; a--) Zs();
      kr(o), r._d && Er(1);
    }
    return l;
  };
  return r._n = !0, r._c = !0, r._d = !0, r;
}
function al(e, t) {
  if ($e === null)
    return e;
  const n = Qr($e), r = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [o, i, l, a = fe] = t[s];
    o && (Y(o) && (o = {
      mounted: o,
      updated: o
    }), o.deep && Bt(i), r.push({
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
function rn(e, t, n, r) {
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
    i ? a.oldValue = i[l].value : r === "mounted" && a.oldValue !== void 0 && (a = Ie({}, a, { oldValue: void 0 }));
    let u = a.dir[r];
    u && (Ot(), gt(u, n, 8, [
      e.el,
      a,
      s,
      t
    ]), Tt());
  }
}
function Yt(e, t) {
  if (ze) {
    let n = ze.provides;
    const r = ze.parent && ze.parent.provides;
    r === n && (n = ze.provides = Object.create(r)), n[e] = t;
  }
}
function Xe(e, t, n = !1) {
  const r = ut();
  if (r || un) {
    let s = un ? un._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && Y(t) ? t.call(r && r.proxy) : t;
  }
}
function cl() {
  return !!(ut() || un);
}
const Hc = /* @__PURE__ */ Symbol.for("v-scx"), Wc = () => Xe(Hc);
function ul(e, t) {
  return Ur(e, null, t);
}
function Kc(e, t) {
  return Ur(
    e,
    null,
    { flush: "sync" }
  );
}
function Ue(e, t, n) {
  return Ur(e, t, n);
}
function Ur(e, t, n = fe) {
  const { immediate: r, deep: s, flush: o, once: i } = n, l = Ie({}, n), a = t && r || !t && o !== "post";
  let u;
  if (Qn) {
    if (o === "sync") {
      const m = Wc();
      u = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!a) {
      const m = () => {
      };
      return m.stop = Rt, m.resume = Rt, m.pause = Rt, m;
    }
  }
  const c = ze;
  l.call = (m, x, y) => gt(m, c, x, y);
  let f = !1;
  o === "post" ? l.scheduler = (m) => {
    m.i = c, We(m, c && c.suspense);
  } : o !== "sync" && (f = !0, l.scheduler = (m, x) => {
    x ? m() : Qs(m);
  }), l.augmentJob = (m) => {
    t && (m.flags |= 4), f && (m.flags |= 2, c && (m.id = c.uid, m.i = c));
  };
  const p = Lc(e, t, l);
  return Qn && (u ? u.push(p) : a && p()), p;
}
function Qc(e, t, n) {
  const r = this.proxy, s = ke(e) ? e.includes(".") ? fl(r, e) : () => r[e] : e.bind(r, r);
  let o;
  Y(t) ? o = t : (o = t.handler, n = t);
  const i = er(this), l = Ur(s, o.bind(r), n);
  return i(), l;
}
function fl(e, t) {
  const n = t.split(".");
  return () => {
    let r = e;
    for (let s = 0; s < n.length && r; s++)
      r = r[n[s]];
    return r;
  };
}
const Jc = /* @__PURE__ */ Symbol("_vte"), Gr = (e) => e.__isTeleport, ss = /* @__PURE__ */ Symbol("_leaveCb");
function Yc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== ot) {
        t = n;
        break;
      }
  }
  return t;
}
function dl(e) {
  if (!Js(e))
    return Gr(e.type) && e.children ? Yc(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Y(n.default))
      return n.default();
  }
}
function Fn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Fn(
      Gr(n.type) && dl(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const r = n.isHydrating ? n.pendingBranch : n.activeBranch;
      r && Fn(r, t.clone(r));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === _e && W(e.children)) {
    const n = Rl(e.children, !1);
    n && Fn(n, t);
  }
}
function Cs(e) {
  if (e.component)
    return Cs(e.component.subTree);
  if (e.type === _e) {
    const t = W(e.children) && Rl(e.children, !1);
    return t ? Cs(t) : void 0;
  }
  if (e.type !== ot)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ze(e, t) {
  return Y(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ie({ name: e.name }, t, { setup: e })
  ) : e;
}
function Xc() {
  const e = ut();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function pl(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function ko(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Sr = /* @__PURE__ */ new WeakMap();
function $n(e, t, n, r, s = !1) {
  if (W(e)) {
    e.forEach(
      (y, S) => $n(
        y,
        t && (W(t) ? t[S] : t),
        n,
        r,
        s
      )
    );
    return;
  }
  if (xn(r) && !s) {
    r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && $n(e, t, n, r.component.subTree);
    return;
  }
  const o = r.shapeFlag & 4 ? Qr(r.component) : r.el, i = s ? null : o, { i: l, r: a } = e, u = t && t.r, c = l.refs === fe ? l.refs = {} : l.refs, f = l.setupState, p = /* @__PURE__ */ ce(f), m = f === fe ? Ii : (y) => ko(c, y) ? !1 : ue(p, y), x = (y, S) => !(S && ko(c, S));
  if (u != null && u !== a) {
    if (So(t), ke(u))
      c[u] = null, m(u) && (f[u] = null);
    else if (/* @__PURE__ */ Ne(u)) {
      const y = t;
      x(u, y.k) && (u.value = null), y.k && (c[y.k] = null);
    }
  }
  if (Y(a))
    Xn(a, l, 12, [i, c]);
  else {
    const y = ke(a), S = /* @__PURE__ */ Ne(a);
    if (y || S) {
      const R = () => {
        if (e.f) {
          const _ = y ? m(a) ? f[a] : c[a] : x() || !e.k ? a.value : c[e.k];
          if (s)
            W(_) && Ls(_, o);
          else if (W(_))
            _.includes(o) || _.push(o);
          else if (y)
            c[a] = [o], m(a) && (f[a] = c[a]);
          else {
            const b = [o];
            x(a, e.k) && (a.value = b), e.k && (c[e.k] = b);
          }
        } else y ? (c[a] = i, m(a) && (f[a] = i)) : S && (x(a, e.k) && (a.value = i), e.k && (c[e.k] = i));
      };
      if (i) {
        const _ = () => {
          R(), Sr.delete(e);
        };
        _.id = -1, Sr.set(e, _), We(_, n);
      } else
        So(e), R();
    }
  }
}
function So(e) {
  const t = Sr.get(e);
  t && (t.flags |= 8, Sr.delete(e));
}
Fr().requestIdleCallback;
Fr().cancelIdleCallback;
const xn = (e) => !!e.type.__asyncLoader, Js = (e) => e.type.__isKeepAlive;
function Zc(e, t) {
  hl(e, "a", t);
}
function eu(e, t) {
  hl(e, "da", t);
}
function hl(e, t, n = ze) {
  const r = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Gn(t, r, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Js(s.parent.vnode) && tu(r, t, n, s), s = s.parent;
  }
}
function tu(e, t, n, r) {
  const s = Gn(
    t,
    e,
    r,
    !0
    /* prepend */
  ), o = Gn(
    "um",
    () => Ls(r[t], s),
    n
  );
  o.flags = 16;
}
function Gn(e, t, n = ze, r = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...i) => {
      Ot();
      const l = er(n), a = gt(t, n, e, i);
      return l(), Tt(), a;
    });
    return r ? s.unshift(o) : s.push(o), o;
  }
}
const zt = (e) => (t, n = ze) => {
  (!Qn || e === "sp") && Gn(e, (...r) => t(...r), n);
}, nu = zt("bm"), fn = zt("m"), ru = zt(
  "bu"
), Hr = zt("u"), Hn = zt(
  "bum"
), ml = zt("um"), su = zt(
  "sp"
), ou = zt("rtg"), iu = zt("rtc");
function lu(e, t = ze) {
  Gn("ec", e, t);
}
const gl = "components";
function ng(e, t) {
  return vl(gl, e, !0, t) || e;
}
const bl = /* @__PURE__ */ Symbol.for("v-ndc");
function It(e) {
  return ke(e) ? vl(gl, e, !1) || e : e || bl;
}
function vl(e, t, n = !0, r = !1) {
  const s = $e || ze;
  if (s) {
    const o = s.type;
    {
      const l = qu(
        o,
        !1
      );
      if (l && (l === t || l === qe(t) || l === jr(qe(t))))
        return o;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Ao(s[e] || o[e], t) || // global registration
      Ao(s.appContext[e], t)
    );
    return !i && r ? o : i;
  }
}
function Ao(e, t) {
  return e && (e[t] || e[qe(t)] || e[jr(qe(t))]);
}
function Kt(e, t, n, r) {
  let s;
  const o = n, i = W(e);
  if (i || ke(e)) {
    const l = i && /* @__PURE__ */ Jt(e);
    let a = !1, u = !1;
    l && (a = !/* @__PURE__ */ rt(e), u = /* @__PURE__ */ Pt(e), e = Lr(e)), s = new Array(e.length);
    for (let c = 0, f = e.length; c < f; c++)
      s[c] = t(
        a ? u ? Xt(ct(e[c])) : ct(e[c]) : e[c],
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
  else if (ge(e))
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
function vt(e, t, n, r, s, o) {
  if (n == null && (n = {}), $e.ce || $e.parent && xn($e.parent) && $e.parent.ce) {
    const u = n, c = Object.keys(u).length > 0;
    return z(), ie(
      _e,
      null,
      [ne("slot", u, r)],
      c ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const l = Lt.length;
  z();
  let a;
  try {
    const u = i && yl(i(n)), c = n.key || o || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    u && u.key;
    a = ie(
      _e,
      {
        key: (c && !st(c) ? c : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!u && r ? "_fb" : "")
      },
      u || (r ? r() : []),
      u && e._ === 1 ? 64 : -2
    );
  } catch (u) {
    for (let c = Lt.length; c > l; c--) Zs();
    throw u;
  } finally {
    i && i._c && (i._d = !0);
  }
  return a.scopeId && (a.slotScopeIds = [a.scopeId + "-s"]), a;
}
function yl(e) {
  return e.some((t) => kn(t) ? !(t.type === ot || t.type === _e && !yl(t.children)) : !0) ? e : null;
}
const Es = (e) => e ? Gl(e) ? Qr(e) : Es(e.parent) : null, Dn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ie(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Es(e.parent),
    $root: (e) => Es(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => kl(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Qs(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Zn.bind(e.proxy)),
    $watch: (e) => Qc.bind(e)
  })
), os = (e, t) => e !== fe && !e.__isScriptSetup && ue(e, t), au = {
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
        if (os(r, t))
          return i[t] = 1, r[t];
        if (s !== fe && ue(s, t))
          return i[t] = 2, s[t];
        if (ue(o, t))
          return i[t] = 3, o[t];
        if (n !== fe && ue(n, t))
          return i[t] = 4, n[t];
        Rs && (i[t] = 0);
      }
    }
    const u = Dn[t];
    let c, f;
    if (u)
      return t === "$attrs" && Le(e.attrs, "get", ""), u(e);
    if (
      // css module (injected by vue-loader)
      (c = l.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== fe && ue(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      f = a.config.globalProperties, ue(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: r, setupState: s, ctx: o } = e;
    return os(s, t) ? (s[t] = n, !0) : r !== fe && ue(r, t) ? (r[t] = n, !0) : ue(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: s, props: o, type: i }
  }, l) {
    let a;
    return !!(n[l] || e !== fe && l[0] !== "$" && ue(e, l) || os(t, l) || ue(o, l) || ue(r, l) || ue(Dn, l) || ue(s.config.globalProperties, l) || (a = i.__cssModules) && a[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ue(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function cu() {
  return xl().slots;
}
function uu() {
  return xl().attrs;
}
function xl(e) {
  const t = ut();
  return t.setupContext || (t.setupContext = Kl(t));
}
function Ar(e) {
  return W(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function wl(e, t) {
  return !e || !t ? e || t : W(e) && W(t) ? e.concat(t) : Ie({}, Ar(e), Ar(t));
}
let Rs = !0;
function fu(e) {
  const t = kl(e), n = e.proxy, r = e.ctx;
  Rs = !1, t.beforeCreate && Co(t.beforeCreate, e, "bc");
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
    beforeUpdate: m,
    updated: x,
    activated: y,
    deactivated: S,
    beforeDestroy: R,
    beforeUnmount: _,
    destroyed: b,
    unmounted: E,
    render: q,
    renderTracked: Q,
    renderTriggered: X,
    errorCaptured: N,
    serverPrefetch: xe,
    // public API
    expose: Me,
    inheritAttrs: Se,
    // assets
    components: Je,
    directives: De,
    filters: dt
  } = t;
  if (u && du(u, r, null), i)
    for (const re in i) {
      const se = i[re];
      Y(se) && (r[re] = se.bind(n));
    }
  if (s) {
    const re = s.call(n, n);
    ge(re) && (e.data = /* @__PURE__ */ Yn(re));
  }
  if (Rs = !0, o)
    for (const re in o) {
      const se = o[re], Ge = Y(se) ? se.bind(n, n) : Y(se.get) ? se.get.bind(n, n) : Rt, L = !Y(se) && Y(se.set) ? se.set.bind(n) : Rt, Be = ee({
        get: Ge,
        set: L
      });
      Object.defineProperty(r, re, {
        enumerable: !0,
        configurable: !0,
        get: () => Be.value,
        set: (F) => Be.value = F
      });
    }
  if (l)
    for (const re in l)
      _l(l[re], r, n, re);
  if (a) {
    const re = Y(a) ? a.call(n) : a;
    Reflect.ownKeys(re).forEach((se) => {
      Yt(se, re[se]);
    });
  }
  c && Co(c, e, "c");
  function le(re, se) {
    W(se) ? se.forEach((Ge) => re(Ge.bind(n))) : se && re(se.bind(n));
  }
  if (le(nu, f), le(fn, p), le(ru, m), le(Hr, x), le(Zc, y), le(eu, S), le(lu, N), le(iu, Q), le(ou, X), le(Hn, _), le(ml, E), le(su, xe), W(Me))
    if (Me.length) {
      const re = e.exposed || (e.exposed = {});
      Me.forEach((se) => {
        Object.defineProperty(re, se, {
          get: () => n[se],
          set: (Ge) => n[se] = Ge,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  q && e.render === Rt && (e.render = q), Se != null && (e.inheritAttrs = Se), Je && (e.components = Je), De && (e.directives = De), xe && pl(e);
}
function du(e, t, n = Rt) {
  W(e) && (e = Is(e));
  for (const r in e) {
    const s = e[r];
    let o;
    ge(s) ? "default" in s ? o = Xe(
      s.from || r,
      s.default,
      !0
    ) : o = Xe(s.from || r) : o = Xe(s), /* @__PURE__ */ Ne(o) ? Object.defineProperty(t, r, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (i) => o.value = i
    }) : t[r] = o;
  }
}
function Co(e, t, n) {
  gt(
    W(e) ? e.map((r) => r.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function _l(e, t, n, r) {
  let s = r.includes(".") ? fl(n, r) : () => n[r];
  if (ke(e)) {
    const o = t[e];
    Y(o) && Ue(s, o);
  } else if (Y(e))
    Ue(s, e.bind(n));
  else if (ge(e))
    if (W(e))
      e.forEach((o) => _l(o, t, n, r));
    else {
      const o = Y(e.handler) ? e.handler.bind(n) : t[e.handler];
      Y(o) && Ue(s, o, e);
    }
}
function kl(e) {
  const t = e.type, { mixins: n, extends: r } = t, {
    mixins: s,
    optionsCache: o,
    config: { optionMergeStrategies: i }
  } = e.appContext, l = o.get(t);
  let a;
  return l ? a = l : !s.length && !n && !r ? a = t : (a = {}, s.length && s.forEach(
    (u) => Cr(a, u, i, !0)
  ), Cr(a, t, i)), ge(t) && o.set(t, a), a;
}
function Cr(e, t, n, r = !1) {
  const { mixins: s, extends: o } = t;
  o && Cr(e, o, n, !0), s && s.forEach(
    (i) => Cr(e, i, n, !0)
  );
  for (const i in t)
    if (!(r && i === "expose")) {
      const l = pu[i] || n && n[i];
      e[i] = l ? l(e[i], t[i]) : t[i];
    }
  return e;
}
const pu = {
  data: Eo,
  props: Ro,
  emits: Ro,
  // objects
  methods: Tn,
  computed: Tn,
  // lifecycle
  beforeCreate: He,
  created: He,
  beforeMount: He,
  mounted: He,
  beforeUpdate: He,
  updated: He,
  beforeDestroy: He,
  beforeUnmount: He,
  destroyed: He,
  unmounted: He,
  activated: He,
  deactivated: He,
  errorCaptured: He,
  serverPrefetch: He,
  // assets
  components: Tn,
  directives: Tn,
  // watch
  watch: mu,
  // provide / inject
  provide: Eo,
  inject: hu
};
function Eo(e, t) {
  return t ? e ? function() {
    return Ie(
      Y(e) ? e.call(this, this) : e,
      Y(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function hu(e, t) {
  return Tn(Is(e), Is(t));
}
function Is(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function He(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Tn(e, t) {
  return e ? Ie(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ro(e, t) {
  return e ? W(e) && W(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ie(
    /* @__PURE__ */ Object.create(null),
    Ar(e),
    Ar(t ?? {})
  ) : t;
}
function mu(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ie(/* @__PURE__ */ Object.create(null), e);
  for (const r in t)
    n[r] = He(e[r], t[r]);
  return n;
}
function Sl() {
  return {
    app: null,
    config: {
      isNativeTag: Ii,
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
let gu = 0;
function bu(e, t) {
  return function(r, s = null) {
    Y(r) || (r = Ie({}, r)), s != null && !ge(s) && (s = null);
    const o = Sl(), i = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const u = o.app = {
      _uid: gu++,
      _component: r,
      _props: s,
      _container: null,
      _context: o,
      _instance: null,
      version: Gu,
      get config() {
        return o.config;
      },
      set config(c) {
      },
      use(c, ...f) {
        return i.has(c) || (c && Y(c.install) ? (i.add(c), c.install(u, ...f)) : Y(c) && (i.add(c), c(u, ...f))), u;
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
          const m = u._ceVNode || ne(r, s);
          return m.appContext = o, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(m, c, p), a = !0, u._container = c, c.__vue_app__ = u, Qr(m.component);
        }
      },
      onUnmount(c) {
        l.push(c);
      },
      unmount() {
        a && (gt(
          l,
          u._instance,
          16
        ), e(null, u._container), delete u._container.__vue_app__);
      },
      provide(c, f) {
        return o.provides[c] = f, u;
      },
      runWithContext(c) {
        const f = un;
        un = u;
        try {
          return c();
        } finally {
          un = f;
        }
      }
    };
    return u;
  };
}
let un = null;
function Al(e, t, n = fe) {
  const r = ut(), s = qe(t), o = en(t), i = Cl(e, s), l = Vc((a, u) => {
    let c, f = fe, p;
    return Kc(() => {
      const m = e[s];
      Fe(c, m) && (c = m, u());
    }), {
      get() {
        return a(), n.get ? n.get(c) : c;
      },
      set(m) {
        const x = n.set ? n.set(m) : m;
        if (!Fe(x, c) && !(f !== fe && Fe(m, f)))
          return;
        const y = r.vnode.props, S = !!(y && // check if parent has passed v-model
        (t in y || s in y || o in y) && (`onUpdate:${t}` in y || `onUpdate:${s}` in y || `onUpdate:${o}` in y));
        S || (c = m, u()), r.emit(`update:${t}`, x), Fe(m, f) && (Fe(m, x) && !Fe(x, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        S && f !== fe && !Fe(x, c)) && u(), f = m, p = x;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let a = 0;
    return {
      next() {
        return a < 2 ? { value: a++ ? i || fe : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const Cl = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${qe(t)}Modifiers`] || e[`${en(t)}Modifiers`];
function vu(e, t, ...n) {
  if (e.isUnmounted) return;
  const r = e.vnode.props || fe;
  let s = n;
  const o = t.startsWith("update:"), i = o && Cl(r, t.slice(7));
  i && (i.trim && (s = n.map((c) => ke(c) ? c.trim() : c)), i.number && (s = s.map(zs)));
  let l, a = r[l = Xr(t)] || // also try camelCase event handler (#2249)
  r[l = Xr(qe(t))];
  !a && o && (a = r[l = Xr(en(t))]), a && gt(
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
    e.emitted[l] = !0, gt(
      u,
      e,
      6,
      s
    );
  }
}
const yu = /* @__PURE__ */ new WeakMap();
function El(e, t, n = !1) {
  const r = n ? yu : t.emitsCache, s = r.get(e);
  if (s !== void 0)
    return s;
  const o = e.emits;
  let i = {}, l = !1;
  if (!Y(e)) {
    const a = (u) => {
      const c = El(u, t, !0);
      c && (l = !0, Ie(i, c));
    };
    !n && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !o && !l ? (ge(e) && r.set(e, null), null) : (W(o) ? o.forEach((a) => i[a] = null) : Ie(i, o), ge(e) && r.set(e, i), i);
}
function Wr(e, t) {
  return !e || !Pr(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ue(e, t[0].toLowerCase() + t.slice(1)) || ue(e, en(t)) || ue(e, t));
}
function Io(e) {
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
    setupState: m,
    ctx: x,
    inheritAttrs: y
  } = e, S = kr(e);
  let R, _;
  try {
    if (n.shapeFlag & 4) {
      const E = s || r, q = E;
      R = Et(
        u.call(
          q,
          E,
          c,
          f,
          m,
          p,
          x
        )
      ), _ = l;
    } else {
      const E = t;
      R = Et(
        E.length > 1 ? E(
          f,
          { attrs: l, slots: i, emit: a }
        ) : E(
          f,
          null
        )
      ), _ = t.props ? l : xu(l);
    }
  } catch (E) {
    Lt.length = 0, qr(E, e, 1), R = ne(ot);
  }
  let b = R;
  if (_ && y !== !1) {
    const E = Object.keys(_), { shapeFlag: q } = b;
    E.length && q & 7 && (o && E.some(Mr) && (_ = wu(
      _,
      o
    )), b = dn(b, _, !1, !0));
  }
  if (n.dirs && (b = dn(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const E = Gr(b.type) && dl(b) || b;
    Fn(E, n.transition);
  }
  return R = b, kr(S), R;
}
function Rl(e, t = !0) {
  let n;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    if (kn(s)) {
      if (s.type !== ot || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const xu = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Pr(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, wu = (e, t) => {
  const n = {};
  for (const r in e)
    (!Mr(r) || !(r.slice(9) in t)) && (n[r] = e[r]);
  return n;
};
function _u(e, t, n) {
  const { props: r, children: s, component: o } = e, { props: i, children: l, patchFlag: a } = t, u = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return r ? Oo(r, i, u) : !!i;
    if (a & 8) {
      const c = t.dynamicProps;
      for (let f = 0; f < c.length; f++) {
        const p = c[f];
        if (Il(i, r, p) && !Wr(u, p))
          return !0;
      }
    }
  } else
    return (s || l) && (!l || !l.$stable) ? !0 : r === i ? !1 : r ? i ? Oo(r, i, u) : !0 : !!i;
  return !1;
}
function Oo(e, t, n) {
  const r = Object.keys(t);
  if (r.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < r.length; s++) {
    const o = r[s];
    if (!ue(e, o) || Il(t, e, o) && !Wr(n, o))
      return !0;
  }
  return !1;
}
function Il(e, t, n) {
  const r = e[n], s = t[n];
  return n === "style" && ge(r) && ge(s) ? !$r(r, s) : r !== s;
}
function ku({ vnode: e, parent: t, suspense: n }, r) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = r, e = s), s === e)
      (e = t.vnode).el = r, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = r);
}
const Ol = {}, Tl = () => Object.create(Ol), Pl = (e) => Object.getPrototypeOf(e) === Ol;
function Su(e, t, n, r = !1) {
  const s = {}, o = Tl();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ml(e, t, s, o);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = r ? s : /* @__PURE__ */ Xi(s) : e.type.props ? e.props = s : e.props = o, e.attrs = o;
}
function Au(e, t, n, r) {
  const {
    props: s,
    attrs: o,
    vnode: { patchFlag: i }
  } = e, l = /* @__PURE__ */ ce(s), [a] = e.propsOptions;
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
        if (Wr(e.emitsOptions, p))
          continue;
        const m = t[p];
        if (a)
          if (ue(o, p))
            m !== o[p] && (o[p] = m, u = !0);
          else {
            const x = qe(p);
            s[x] = Os(
              a,
              l,
              x,
              m,
              e,
              !1
            );
          }
        else
          m !== o[p] && (o[p] = m, u = !0);
      }
    }
  } else {
    Ml(e, t, s, o) && (u = !0);
    let c;
    for (const f in l)
      (!t || // for camelCase
      !ue(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = en(f)) === f || !ue(t, c))) && (a ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[c] !== void 0) && (s[f] = Os(
        a,
        l,
        f,
        void 0,
        e,
        !0
      )) : delete s[f]);
    if (o !== l)
      for (const f in o)
        (!t || !ue(t, f)) && (delete o[f], u = !0);
  }
  u && Dt(e.attrs, "set", "");
}
function Ml(e, t, n, r) {
  const [s, o] = e.propsOptions;
  let i = !1, l;
  if (t)
    for (let a in t) {
      if (Nn(a))
        continue;
      const u = t[a];
      let c;
      s && ue(s, c = qe(a)) ? !o || !o.includes(c) ? n[c] = u : (l || (l = {}))[c] = u : Wr(e.emitsOptions, a) || (!(a in r) || u !== r[a]) && (r[a] = u, i = !0);
    }
  if (o) {
    const a = /* @__PURE__ */ ce(n), u = l || fe;
    for (let c = 0; c < o.length; c++) {
      const f = o[c];
      n[f] = Os(
        s,
        a,
        f,
        u[f],
        e,
        !ue(u, f)
      );
    }
  }
  return i;
}
function Os(e, t, n, r, s, o) {
  const i = e[n];
  if (i != null) {
    const l = ue(i, "default");
    if (l && r === void 0) {
      const a = i.default;
      if (i.type !== Function && !i.skipFactory && Y(a)) {
        const { propsDefaults: u } = s;
        if (n in u)
          r = u[n];
        else {
          const c = er(s);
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
    ] && (r === "" || r === en(n)) && (r = !0));
  }
  return r;
}
const Cu = /* @__PURE__ */ new WeakMap();
function Nl(e, t, n = !1) {
  const r = n ? Cu : t.propsCache, s = r.get(e);
  if (s)
    return s;
  const o = e.props, i = {}, l = [];
  let a = !1;
  if (!Y(e)) {
    const c = (f) => {
      a = !0;
      const [p, m] = Nl(f, t, !0);
      Ie(i, p), m && l.push(...m);
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!o && !a)
    return ge(e) && r.set(e, an), an;
  if (W(o))
    for (let c = 0; c < o.length; c++) {
      const f = qe(o[c]);
      To(f) && (i[f] = fe);
    }
  else if (o)
    for (const c in o) {
      const f = qe(c);
      if (To(f)) {
        const p = o[c], m = i[f] = W(p) || Y(p) ? { type: p } : Ie({}, p), x = m.type;
        let y = !1, S = !0;
        if (W(x))
          for (let R = 0; R < x.length; ++R) {
            const _ = x[R], b = Y(_) && _.name;
            if (b === "Boolean") {
              y = !0;
              break;
            } else b === "String" && (S = !1);
          }
        else
          y = Y(x) && x.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = y, m[
          1
          /* shouldCastTrue */
        ] = S, (y || ue(m, "default")) && l.push(f);
      }
    }
  const u = [i, l];
  return ge(e) && r.set(e, u), u;
}
function To(e) {
  return e[0] !== "$" && !Nn(e);
}
const Ys = (e) => e === "_" || e === "_ctx" || e === "$stable", Xs = (e) => W(e) ? e.map(Et) : [Et(e)], Eu = (e, t, n) => {
  if (t._n)
    return t;
  const r = he((...s) => Xs(t(...s)), n);
  return r._c = !1, r;
}, Vl = (e, t, n) => {
  const r = e._ctx;
  for (const s in e) {
    if (Ys(s)) continue;
    const o = e[s];
    if (Y(o))
      t[s] = Eu(s, o, r);
    else if (o != null) {
      const i = Xs(o);
      t[s] = () => i;
    }
  }
}, jl = (e, t) => {
  const n = Xs(t);
  e.slots.default = () => n;
}, Fl = (e, t, n) => {
  for (const r in t)
    (n || !Ys(r)) && (e[r] = t[r]);
}, Ru = (e, t, n) => {
  const r = e.slots = Tl();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Fl(r, t, n), n && Mi(r, "_", s, !0)) : Vl(t, r);
  } else t && jl(e, t);
}, Iu = (e, t, n) => {
  const { vnode: r, slots: s } = e;
  let o = !0, i = fe;
  if (r.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? o = !1 : Fl(s, t, n) : (o = !t.$stable, Vl(t, s)), i = t;
  } else t && (jl(e, t), i = { default: 1 });
  if (o)
    for (const l in s)
      !Ys(l) && i[l] == null && delete s[l];
}, We = Vu;
function Ou(e) {
  return Tu(e);
}
function Tu(e, t) {
  const n = Fr();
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
    setScopeId: m = Rt,
    insertStaticContent: x
  } = e, y = (d, h, g, v = null, w = null, A = null, I = void 0, P = null, T = !!h.dynamicChildren) => {
    if (d === h)
      return;
    d && !In(d, h) && (v = k(d), F(d, w, A, !0), d = null), h.patchFlag === -2 && (T = !1, h.dynamicChildren = null), h.dynamicChildren && d && d.dynamicChildren && d.dynamicChildren.hasOnce && (h.dynamicChildren === an && (h.dynamicChildren = []), h.dynamicChildren.hasOnce = !0);
    const { type: C, ref: G, shapeFlag: M } = h;
    switch (C) {
      case Kr:
        S(d, h, g, v);
        break;
      case ot:
        R(d, h, g, v);
        break;
      case ls:
        d == null && _(h, g, v, I);
        break;
      case _e:
        Je(
          d,
          h,
          g,
          v,
          w,
          A,
          I,
          P,
          T
        );
        break;
      default:
        M & 1 ? q(
          d,
          h,
          g,
          v,
          w,
          A,
          I,
          P,
          T
        ) : M & 6 ? De(
          d,
          h,
          g,
          v,
          w,
          A,
          I,
          P,
          T
        ) : (M & 64 || M & 128) && C.process(
          d,
          h,
          g,
          v,
          w,
          A,
          I,
          P,
          T,
          O
        );
    }
    G != null && w ? $n(G, d && d.ref, A, h || d, !h) : G == null && d && d.ref != null && $n(d.ref, null, A, d, !0);
  }, S = (d, h, g, v) => {
    if (d == null)
      r(
        h.el = l(h.children),
        g,
        v
      );
    else {
      const w = h.el = d.el;
      h.children !== d.children && u(w, h.children);
    }
  }, R = (d, h, g, v) => {
    d == null ? r(
      h.el = a(h.children || ""),
      g,
      v
    ) : h.el = d.el;
  }, _ = (d, h, g, v) => {
    [d.el, d.anchor] = x(
      d.children,
      h,
      g,
      v,
      d.el,
      d.anchor
    );
  }, b = ({ el: d, anchor: h }, g, v) => {
    let w;
    for (; d && d !== h; )
      w = p(d), r(d, g, v), d = w;
    r(h, g, v);
  }, E = ({ el: d, anchor: h }) => {
    let g;
    for (; d && d !== h; )
      g = p(d), s(d), d = g;
    s(h);
  }, q = (d, h, g, v, w, A, I, P, T) => {
    if (h.type === "svg" ? I = "svg" : h.type === "math" && (I = "mathml"), d == null)
      Q(
        h,
        g,
        v,
        w,
        A,
        I,
        P,
        T
      );
    else {
      const C = d.el && d.el._isVueCE ? d.el : null;
      try {
        C && C._beginPatch(), xe(
          d,
          h,
          w,
          A,
          I,
          P,
          T
        );
      } finally {
        C && C._endPatch();
      }
    }
  }, Q = (d, h, g, v, w, A, I, P) => {
    let T, C;
    const { props: G, shapeFlag: M, transition: H, dirs: J } = d;
    if (T = d.el = i(
      d.type,
      A,
      G && G.is,
      G
    ), M & 8 ? c(T, d.children) : M & 16 && N(
      d.children,
      T,
      null,
      v,
      w,
      is(d, A),
      I,
      P
    ), J && rn(d, null, v, "created"), X(T, d, d.scopeId, I, v), G) {
      for (const ve in G)
        ve !== "value" && !Nn(ve) && o(T, ve, null, G[ve], A, v);
      "value" in G && o(T, "value", null, G.value, A), (C = G.onVnodeBeforeMount) && _t(C, v, d);
    }
    J && rn(d, null, v, "beforeMount");
    const ae = Pu(w, H);
    ae ? H.beforeEnter(T) : H && !H.persisted && (T[Nu] = !0), r(T, h, g), ((C = G && G.onVnodeMounted) || ae || J) && We(() => {
      try {
        C && _t(C, v, d), ae && H.enter(T), J && rn(d, null, v, "mounted");
      } finally {
      }
    }, w);
  }, X = (d, h, g, v, w) => {
    if (g && m(d, g), v)
      for (let A = 0; A < v.length; A++)
        m(d, v[A]);
    if (w) {
      let A = w.subTree;
      if (h === A || Bl(A.type) && (A.ssContent === h || A.ssFallback === h)) {
        const I = w.vnode;
        X(
          d,
          I,
          I.scopeId,
          I.slotScopeIds,
          w.parent
        );
      }
    }
  }, N = (d, h, g, v, w, A, I, P, T = 0) => {
    for (let C = T; C < d.length; C++) {
      const G = d[C] = P ? $t(d[C]) : Et(d[C]);
      y(
        null,
        G,
        h,
        g,
        v,
        w,
        A,
        I,
        P
      );
    }
  }, xe = (d, h, g, v, w, A, I) => {
    const P = h.el = d.el;
    let { patchFlag: T, dynamicChildren: C, dirs: G } = h;
    T |= d.patchFlag & 16;
    const M = d.props || fe, H = h.props || fe;
    let J;
    if (g && sn(g, !1), (J = H.onVnodeBeforeUpdate) && _t(J, g, h, d), G && rn(h, d, g, "beforeUpdate"), g && sn(g, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    C && (!d.dynamicChildren || d.dynamicChildren.length !== C.length) && (T = 0, I = !1, C = null), (M.innerHTML && H.innerHTML == null || M.textContent && H.textContent == null) && c(P, ""), C ? Me(
      d.dynamicChildren,
      C,
      P,
      g,
      v,
      is(h, w),
      A
    ) : I || se(
      d,
      h,
      P,
      null,
      g,
      v,
      is(h, w),
      A,
      !1
    ), T > 0) {
      if (T & 16)
        Se(P, M, H, g, w);
      else if (T & 2 && M.class !== H.class && o(P, "class", null, H.class, w), T & 4 && o(P, "style", M.style, H.style, w), T & 8) {
        const ae = h.dynamicProps;
        for (let ve = 0; ve < ae.length; ve++) {
          const be = ae[ve], Ee = M[be], je = H[be];
          (je !== Ee || be === "value") && o(P, be, Ee, je, w, g);
        }
      }
      T & 1 && d.children !== h.children && c(P, h.children);
    } else !I && C == null && Se(P, M, H, g, w);
    ((J = H.onVnodeUpdated) || G) && We(() => {
      J && _t(J, g, h, d), G && rn(h, d, g, "updated");
    }, v);
  }, Me = (d, h, g, v, w, A, I) => {
    for (let P = 0; P < h.length; P++) {
      const T = d[P], C = h[P], G = T.el || Bn(T), M = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        G && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (T.type === _e || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !In(T, C) || // - In the case of a component, it could contain anything.
        T.shapeFlag & 198) ? f(G) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          g
        )
      );
      y(
        T,
        C,
        M,
        null,
        v,
        w,
        A,
        I,
        !0
      );
    }
  }, Se = (d, h, g, v, w) => {
    if (h !== g) {
      if (h !== fe)
        for (const A in h)
          !Nn(A) && !(A in g) && o(
            d,
            A,
            h[A],
            null,
            w,
            v
          );
      for (const A in g) {
        if (Nn(A)) continue;
        const I = g[A], P = h[A];
        I !== P && A !== "value" && o(d, A, P, I, w, v);
      }
      "value" in g && o(d, "value", h.value, g.value, w);
    }
  }, Je = (d, h, g, v, w, A, I, P, T) => {
    const C = h.el = d ? d.el : l(""), G = h.anchor = d ? d.anchor : l("");
    let { patchFlag: M, dynamicChildren: H, slotScopeIds: J } = h;
    J && (P = P ? P.concat(J) : J), d == null ? (r(C, g, v), r(G, g, v), N(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      h.children || [],
      g,
      G,
      w,
      A,
      I,
      P,
      T
    )) : M > 0 && M & 64 && H && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    d.dynamicChildren && d.dynamicChildren.length === H.length ? (Me(
      d.dynamicChildren,
      H,
      g,
      w,
      A,
      I,
      P
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (h.key != null || w && h === w.subTree) && $l(
      d,
      h,
      !0
      /* shallow */
    )) : se(
      d,
      h,
      g,
      G,
      w,
      A,
      I,
      P,
      T
    );
  }, De = (d, h, g, v, w, A, I, P, T) => {
    h.slotScopeIds = P, d == null ? h.shapeFlag & 512 ? w.ctx.activate(
      h,
      g,
      v,
      I,
      T
    ) : dt(
      h,
      g,
      v,
      w,
      A,
      I,
      T
    ) : Ve(d, h, T);
  }, dt = (d, h, g, v, w, A, I) => {
    const P = d.component = Du(
      d,
      v,
      w
    );
    if (Js(d) && (P.ctx.renderer = O), Bu(P, !1, I), P.asyncDep) {
      if (w && w.registerDep(
        P,
        le,
        I,
        A
      ), !d.el) {
        const T = P.subTree = ne(ot);
        R(null, T, h, g), d.placeholder = T.el;
      }
    } else
      le(
        P,
        d,
        h,
        g,
        w,
        A,
        I
      );
  }, Ve = (d, h, g) => {
    const v = h.component = d.component;
    if (_u(d, h, g))
      if (v.asyncDep && !v.asyncResolved) {
        h.el = d.el, h.placeholder = d.placeholder, re(v, h, g);
        return;
      } else
        v.next = h, v.update();
    else
      h.el = d.el, h.placeholder = d.placeholder, v.vnode = h;
  }, le = (d, h, g, v, w, A, I) => {
    const P = () => {
      if (d.isMounted) {
        let { next: M, bu: H, u: J, parent: ae, vnode: ve } = d;
        {
          const yt = Dl(d);
          if (yt) {
            M && (M.el = ve.el, re(d, M, I)), yt.asyncDep.then(() => {
              const Mt = () => {
                d.job.flags & 8 || (w && w.pendingBranch ? We(Mt, w) : C());
              };
              Mt.flags = 48, We(Mt, w);
            });
            return;
          }
        }
        let be = M, Ee;
        sn(d, !1), M ? (M.el = ve.el, re(d, M, I)) : M = ve, H && gr(H), (Ee = M.props && M.props.onVnodeBeforeUpdate) && _t(Ee, ae, M, ve), sn(d, !0);
        const je = Io(d), pt = d.subTree;
        d.subTree = je, y(
          pt,
          je,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            pt.el || Bn(pt)
          ),
          // anchor may have changed if it's in a fragment
          k(pt),
          d,
          w,
          A
        ), M.el = je.el, be === null && ku(d, je.el), J && We(J, w), (Ee = M.props && M.props.onVnodeUpdated) && We(
          () => _t(Ee, ae, M, ve),
          w
        );
      } else {
        let M;
        const { el: H, props: J } = h, { bm: ae, m: ve, parent: be, root: Ee, type: je } = d, pt = xn(h);
        sn(d, !1), ae && gr(ae), !pt && (M = J && J.onVnodeBeforeMount) && _t(M, be, h), sn(d, !0);
        {
          Ee.ce && Ee.ce._hasShadowRoot() && Ee.ce._injectChildStyle(
            je,
            d.parent ? d.parent.type : void 0
          );
          const yt = d.subTree = Io(d);
          y(
            null,
            yt,
            g,
            v,
            d,
            w,
            A
          ), h.el = yt.el;
        }
        if (ve && We(ve, w), !pt && (M = J && J.onVnodeMounted)) {
          const yt = h;
          We(
            () => _t(M, be, yt),
            w
          );
        }
        (h.shapeFlag & 256 || be && xn(be.vnode) && be.vnode.shapeFlag & 256) && d.a && We(d.a, w), d.isMounted = !0, h = g = v = null;
      }
    };
    d.scope.on();
    const T = d.effect = new Fi(P);
    d.scope.off();
    const C = d.update = T.run.bind(T), G = d.job = T.runIfDirty.bind(T);
    G.i = d, G.id = d.uid, T.scheduler = () => Qs(G), sn(d, !0), C();
  }, re = (d, h, g) => {
    h.component = d;
    const v = d.vnode.props;
    d.vnode = h, d.next = null, Au(d, h.props, v, g), Iu(d, h.children, g), Ot(), sl(d), Tt();
  }, se = (d, h, g, v, w, A, I, P, T = !1) => {
    const C = d && d.children, G = d ? d.shapeFlag : 0, M = h.children, { patchFlag: H, shapeFlag: J } = h;
    if (H > 0) {
      if (H & 128) {
        L(
          C,
          M,
          g,
          v,
          w,
          A,
          I,
          P,
          T
        );
        return;
      } else if (H & 256) {
        Ge(
          C,
          M,
          g,
          v,
          w,
          A,
          I,
          P,
          T
        );
        return;
      }
    }
    J & 8 ? (G & 16 && de(C, w, A), M !== C && c(g, M)) : G & 16 ? J & 16 ? L(
      C,
      M,
      g,
      v,
      w,
      A,
      I,
      P,
      T
    ) : de(C, w, A, !0) : (G & 8 && c(g, ""), J & 16 && N(
      M,
      g,
      v,
      w,
      A,
      I,
      P,
      T
    ));
  }, Ge = (d, h, g, v, w, A, I, P, T) => {
    d = d || an, h = h || an;
    const C = d.length, G = h.length, M = Math.min(C, G);
    let H;
    for (H = 0; H < M; H++) {
      const J = h[H] = T ? $t(h[H]) : Et(h[H]);
      y(
        d[H],
        J,
        g,
        null,
        w,
        A,
        I,
        P,
        T
      );
    }
    C > G ? de(
      d,
      w,
      A,
      !0,
      !1,
      M
    ) : N(
      h,
      g,
      v,
      w,
      A,
      I,
      P,
      T,
      M
    );
  }, L = (d, h, g, v, w, A, I, P, T) => {
    let C = 0;
    const G = h.length;
    let M = d.length - 1, H = G - 1;
    for (; C <= M && C <= H; ) {
      const J = d[C], ae = h[C] = T ? $t(h[C]) : Et(h[C]);
      if (In(J, ae))
        y(
          J,
          ae,
          g,
          null,
          w,
          A,
          I,
          P,
          T
        );
      else
        break;
      C++;
    }
    for (; C <= M && C <= H; ) {
      const J = d[M], ae = h[H] = T ? $t(h[H]) : Et(h[H]);
      if (In(J, ae))
        y(
          J,
          ae,
          g,
          null,
          w,
          A,
          I,
          P,
          T
        );
      else
        break;
      M--, H--;
    }
    if (C > M) {
      if (C <= H) {
        const J = H + 1, ae = J < G ? h[J].el : v;
        for (; C <= H; )
          y(
            null,
            h[C] = T ? $t(h[C]) : Et(h[C]),
            g,
            ae,
            w,
            A,
            I,
            P,
            T
          ), C++;
      }
    } else if (C > H)
      for (; C <= M; )
        F(d[C], w, A, !0), C++;
    else {
      const J = C, ae = C, ve = /* @__PURE__ */ new Map();
      for (C = ae; C <= H; C++) {
        const et = h[C] = T ? $t(h[C]) : Et(h[C]);
        et.key != null && ve.set(et.key, C);
      }
      let be, Ee = 0;
      const je = H - ae + 1;
      let pt = !1, yt = 0;
      const Mt = new Array(je);
      for (C = 0; C < je; C++) Mt[C] = 0;
      for (C = J; C <= M; C++) {
        const et = d[C];
        if (Ee >= je) {
          F(et, w, A, !0);
          continue;
        }
        let xt;
        if (et.key != null)
          xt = ve.get(et.key);
        else
          for (be = ae; be <= H; be++)
            if (Mt[be - ae] === 0 && In(et, h[be])) {
              xt = be;
              break;
            }
        xt === void 0 ? F(et, w, A, !0) : (Mt[xt - ae] = C + 1, xt >= yt ? yt = xt : pt = !0, y(
          et,
          h[xt],
          g,
          null,
          w,
          A,
          I,
          P,
          T
        ), Ee++);
      }
      const co = pt ? Mu(Mt) : an;
      for (be = co.length - 1, C = je - 1; C >= 0; C--) {
        const et = ae + C, xt = h[et], uo = h[et + 1], fo = et + 1 < G ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          uo.el || Bn(uo)
        ) : v;
        Mt[C] === 0 ? y(
          null,
          xt,
          g,
          fo,
          w,
          A,
          I,
          P,
          T
        ) : pt && (be < 0 || C !== co[be] ? Be(xt, g, fo, 2) : be--);
      }
    }
  }, Be = (d, h, g, v, w = null) => {
    const { el: A, type: I, transition: P, children: T, shapeFlag: C } = d;
    if (C & 6) {
      Be(d.component.subTree, h, g, v);
      return;
    }
    if (C & 128) {
      d.suspense.move(h, g, v);
      return;
    }
    if (C & 64) {
      I.move(d, h, g, O);
      return;
    }
    if (I === _e) {
      r(A, h, g);
      for (let M = 0; M < T.length; M++)
        Be(T[M], h, g, v);
      r(d.anchor, h, g);
      return;
    }
    if (I === ls) {
      b(d, h, g);
      return;
    }
    if (v !== 2 && C & 1 && P)
      if (v === 0)
        P.persisted && !A[ss] ? r(A, h, g) : (P.beforeEnter(A), r(A, h, g), We(() => P.enter(A), w));
      else {
        const { leave: M, delayLeave: H, afterLeave: J } = P, ae = () => {
          d.ctx.isUnmounted ? s(A) : r(A, h, g);
        }, ve = () => {
          const be = A._isLeaving || !!A[ss];
          A._isLeaving && A[ss](
            !0
            /* cancelled */
          ), P.persisted && !be ? ae() : M(A, () => {
            ae(), J && J();
          });
        };
        H ? H(A, ae, ve) : ve();
      }
    else
      r(A, h, g);
  }, F = (d, h, g, v = !1, w = !1) => {
    const {
      type: A,
      props: I,
      ref: P,
      children: T,
      dynamicChildren: C,
      shapeFlag: G,
      patchFlag: M,
      dirs: H,
      cacheIndex: J,
      memo: ae
    } = d;
    if ((M === -2 || C && C.hasOnce) && (w = !1), P != null && (Ot(), $n(P, null, g, d, !0), Tt()), J != null && (!d.ctx || d.ctx === h) && (h.renderCache[J] = void 0), G & 256 && h.ctx.deactivate(d))
      return;
    const ve = G & 1 && H, be = !xn(d);
    let Ee;
    if (be && (Ee = I && I.onVnodeBeforeUnmount) && _t(Ee, h, d), G & 6)
      oe(d.component, g, v);
    else {
      if (G & 128) {
        d.suspense.unmount(g, v);
        return;
      }
      ve && rn(d, null, h, "beforeUnmount"), G & 64 ? d.type.remove(
        d,
        h,
        g,
        O,
        v
      ) : C && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !C.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (A !== _e || M > 0 && M & 64) ? de(
        C,
        h,
        g,
        !1,
        !0
      ) : (A === _e && M & 384 || !w && G & 16) && de(T, h, g), v && B(d);
    }
    const je = ae != null && J == null;
    (be && (Ee = I && I.onVnodeUnmounted) || ve || je) && We(() => {
      Ee && _t(Ee, h, d), ve && rn(d, null, h, "unmounted"), je && (d.el = null);
    }, g);
  }, B = (d) => {
    const { type: h, el: g, anchor: v, transition: w } = d, A = h === _e;
    if (A && !w) {
      U(g, v);
      return;
    }
    if (h === ls) {
      E(d), w && !w.persisted && w.afterLeave && w.afterLeave();
      return;
    }
    const I = A ? Cs(d) : d, P = () => {
      A ? f(g) && U(g, v) : s(g), w && !w.persisted && w.afterLeave && w.afterLeave();
    };
    if (I && I.shapeFlag & 1 && w && !w.persisted) {
      const { leave: T, delayLeave: C } = w, G = I.el, M = () => T(G, P);
      C ? C(G, P, M) : M();
    } else
      P();
  }, U = (d, h) => {
    let g;
    for (; d !== h; )
      g = p(d), s(d), d = g;
    s(h);
  }, oe = (d, h, g) => {
    const { bum: v, scope: w, job: A, subTree: I, um: P, m: T, a: C } = d;
    Po(T), Po(C), v && gr(v), w.stop(), A ? (A.flags |= 8, F(I, d, h, g)) : I && (I.transition = d.vnode.transition, F(I, d, h, g)), P && We(P, h);
    const G = () => {
      d.isUnmounted = !0;
    };
    G.flags = 16, We(G, h);
  }, de = (d, h, g, v = !1, w = !1, A = 0) => {
    for (let I = A; I < d.length; I++)
      F(d[I], h, g, v, w);
  }, k = (d) => {
    if (d.shapeFlag & 6)
      return k(d.component.subTree);
    if (d.shapeFlag & 128)
      return d.suspense.next();
    const h = p(d.anchor || d.el), g = h && h[Jc];
    return g ? p(g) : h;
  }, D = (d, h, g) => {
    const v = d && h._vnode ? void 0 : d && d.component ? d.component.uid : $u();
    Gc(() => {
      d == null ? h._vnode && F(h._vnode, null, null, !0) : y(
        h._vnode || null,
        d,
        h,
        null,
        null,
        null,
        g
      ), h._vnode = d;
    }, v);
  }, O = {
    p: y,
    um: F,
    m: Be,
    r: B,
    mt: dt,
    mc: N,
    pc: se,
    pbc: Me,
    n: k,
    o: e
  };
  return {
    render: D,
    hydrate: void 0,
    createApp: bu(D)
  };
}
function is({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function sn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Pu(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function $l(e, t, n = !1) {
  const r = e.children, s = t.children;
  if (W(r) && W(s))
    for (let o = 0; o < r.length; o++) {
      const i = r[o];
      let l = s[o];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = s[o] = $t(s[o]), l.el = i.el), !n && l.patchFlag !== -2 && $l(i, l)), l.type === Kr && (l.patchFlag === -1 && (l = s[o] = $t(l)), l.el = i.el), l.type === ot && !l.el && (l.el = i.el);
    }
}
function Mu(e) {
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
function Dl(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Dl(t);
}
function Po(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Bn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Bn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Bn(n.activeBranch) : null;
}
const Bl = (e) => e.__isSuspense, Nu = /* @__PURE__ */ Symbol("_deferredEnter");
function Vu(e, t) {
  t && t.pendingBranch ? W(e) ? t.effects.push(...e) : t.effects.push(e) : Uc(e);
}
const _e = /* @__PURE__ */ Symbol.for("v-fgt"), Kr = /* @__PURE__ */ Symbol.for("v-txt"), ot = /* @__PURE__ */ Symbol.for("v-cmt"), ls = /* @__PURE__ */ Symbol.for("v-stc"), Lt = [];
let nt = null;
function z(e = !1) {
  Lt.push(nt = e ? null : []);
}
function Zs() {
  Lt.pop(), nt = Lt[Lt.length - 1] || null;
}
let Wn = 1;
function Er(e, t = !1) {
  Wn += e, e < 0 && nt && t && (nt.hasOnce = !0);
}
function Ll(e) {
  return e.dynamicChildren = Wn > 0 ? nt || an : null, Zs(), Wn > 0 && nt && nt.push(e), e;
}
function ye(e, t, n, r, s, o) {
  return Ll(
    Z(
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
function ie(e, t, n, r, s) {
  return Ll(
    ne(
      e,
      t,
      n,
      r,
      s,
      !0
    )
  );
}
function kn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function In(e, t) {
  return e.type === t.type && e.key === t.key;
}
const zl = ({ key: e }) => e ?? null, br = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ke(e) || /* @__PURE__ */ Ne(e) || Y(e) ? { i: $e, r: e, k: t, f: !!n } : e : null);
function Z(e, t = null, n = null, r = 0, s = null, o = e === _e ? 0 : 1, i = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && zl(t),
    ref: t && br(t),
    scopeId: ll,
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
    ctx: $e
  };
  return l ? (Rr(a, n), o & 128 && e.normalize(a)) : n && (a.shapeFlag |= ke(n) ? 8 : 16), Wn > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  nt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && nt.push(a), a;
}
const ne = ju;
function ju(e, t = null, n = null, r = 0, s = null, o = !1) {
  if ((!e || e === bl) && (e = ot), kn(e)) {
    const l = dn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Rr(l, n), Wn > 0 && !o && nt && (l.shapeFlag & 6 ? nt[nt.indexOf(e)] = l : nt.push(l)), l.patchFlag = -2, l;
  }
  if (Uu(e) && (e = e.__vccOpts), t) {
    t = ql(t);
    let { class: l, style: a } = t;
    l && !ke(l) && (t.class = at(l)), ge(a) && (/* @__PURE__ */ zr(a) && !W(a) && (a = Ie({}, a)), t.style = tn(a));
  }
  const i = ke(e) ? 1 : Bl(e) ? 128 : Gr(e) ? 64 : ge(e) ? 4 : Y(e) ? 2 : 0;
  return Z(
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
function ql(e) {
  return e ? /* @__PURE__ */ zr(e) ? Ie({}, e) : Pl(e) ? Ie({}, e[Wl] || e) : e : null;
}
function dn(e, t, n = !1, r = !1) {
  const { props: s, ref: o, patchFlag: i, children: l, transition: a } = e, u = t ? it(s || {}, t) : s, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: u,
    key: u && zl(u),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? W(o) ? o.concat(br(t)) : [o, br(t)] : br(t)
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
    patchFlag: t && e.type !== _e ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && dn(e.ssContent),
    ssFallback: e.ssFallback && dn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return a && r && Fn(
    c,
    a.clone(c)
  ), c;
}
function tt(e = " ", t = 0) {
  return ne(Kr, null, e, t);
}
function Ye(e = "", t = !1) {
  return t ? (z(), ie(ot, null, e)) : ne(ot, null, e);
}
function Et(e) {
  return e == null || typeof e == "boolean" ? ne(ot) : W(e) ? ne(
    _e,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : kn(e) ? $t(e) : ne(Kr, null, String(e));
}
function $t(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : dn(e);
}
function Rr(e, t) {
  let n = 0;
  const { shapeFlag: r } = e;
  if (t == null)
    t = null;
  else if (W(t))
    n = 16;
  else if (typeof t == "object")
    if (r & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Rr(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Pl(t) ? t._ctx = $e : s === 3 && $e && ($e.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Y(t)) {
    if (r & 65) {
      Rr(e, { default: t });
      return;
    }
    t = { default: t, _ctx: $e }, n = 32;
  } else
    t = String(t), r & 64 ? (n = 16, t = [tt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function it(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    for (const s in r)
      if (s === "class")
        t.class !== r.class && (t.class = at([t.class, r.class]));
      else if (s === "style")
        t.style = tn([t.style, r.style]);
      else if (Pr(s)) {
        const o = t[s], i = r[s];
        i && o !== i && !(W(o) && o.includes(i)) ? t[s] = o ? [].concat(o, i) : i : i == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Mr(s) && (t[s] = i);
      } else s !== "" && (t[s] = r[s]);
  }
  return t;
}
function _t(e, t, n, r = null) {
  gt(e, t, 7, [
    n,
    r
  ]);
}
const Fu = /* @__PURE__ */ Sl();
let Ul = 0;
function $u() {
  return Ul;
}
function Du(e, t, n) {
  const r = e.type, s = (t ? t.appContext : e.appContext) || Fu, o = {
    uid: Ul++,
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
    scope: new pc(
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
    propsOptions: Nl(r, s),
    emitsOptions: El(r, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: fe,
    // inheritAttrs
    inheritAttrs: r.inheritAttrs,
    // state
    ctx: fe,
    data: fe,
    props: fe,
    attrs: fe,
    slots: fe,
    refs: fe,
    setupState: fe,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = vu.bind(null, o), e.ce && e.ce(o), o;
}
let ze = null;
const ut = () => ze || $e;
let Ir, Kn;
{
  const e = Fr(), t = (n, r) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(r), (o) => {
      s.length > 1 ? s.forEach((i) => i(o)) : s[0](o);
    };
  };
  Ir = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => ze = n
  ), Kn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Qn = n
  );
}
const er = (e) => {
  const t = ze;
  return Ir(e), e.scope.on(), () => {
    e.scope.off(), Ir(t);
  };
}, Mo = () => {
  ze && ze.scope.off(), Ir(null);
};
function Gl(e) {
  return e.vnode.shapeFlag & 4;
}
let Qn = !1;
function Bu(e, t = !1, n = !1) {
  t && Kn(t);
  const { props: r, children: s } = e.vnode, o = Gl(e);
  Su(e, r, o, t), Ru(e, s, n || t);
  const i = o ? Lu(e, t) : void 0;
  return t && Kn(!1), i;
}
function Lu(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, au);
  const { setup: r } = n;
  if (r) {
    Ot();
    const s = e.setupContext = r.length > 1 ? Kl(e) : null, o = er(e), i = Xn(
      r,
      e,
      0,
      [
        e.props,
        s
      ]
    ), l = Oi(i);
    if (Tt(), o(), (l || e.sp) && !xn(e) && pl(e), l) {
      if (i.then(Mo, Mo), t)
        return i.then((a) => {
          Kn(!0);
          try {
            No(e, a, t);
          } finally {
            Kn(!1);
          }
        }).catch((a) => {
          qr(a, e, 0, void 0, !0), e.ssrRender = (u, c) => c("<!---->");
        });
      e.asyncDep = i;
    } else
      No(e, i);
  } else
    Hl(e);
}
function No(e, t, n) {
  Y(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ge(t) && (e.setupState = el(t)), Hl(e);
}
function Hl(e, t, n) {
  const r = e.type;
  e.render || (e.render = r.render || Rt);
  {
    const s = er(e);
    Ot();
    try {
      fu(e);
    } finally {
      Tt(), s();
    }
  }
}
const Wl = /* @__PURE__ */ Symbol(), zu = {
  get(e, t) {
    return Le(e, "get", ""), t === Wl ? e : e[t];
  }
};
function Kl(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, zu),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Qr(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(el(As(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Dn)
        return Dn[n](e);
    },
    has(t, n) {
      return n in t || n in Dn;
    }
  })) : e.proxy;
}
function qu(e, t = !0) {
  return Y(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Uu(e) {
  return Y(e) && "__vccOpts" in e;
}
const ee = (e, t) => /* @__PURE__ */ Dc(e, t, Qn);
function Zt(e, t, n) {
  try {
    Er(-1);
    const r = arguments.length;
    return r === 2 ? ge(t) && !W(t) ? kn(t) ? ne(e, null, [t]) : ne(e, t) : ne(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && kn(n) && (n = [n]), ne(e, t, n));
  } finally {
    Er(1);
  }
}
const Gu = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ts;
const Vo = typeof window < "u" && window.trustedTypes;
if (Vo)
  try {
    Ts = /* @__PURE__ */ Vo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ql = Ts ? (e) => Ts.createHTML(e) : (e) => e, Hu = "http://www.w3.org/2000/svg", Wu = "http://www.w3.org/1998/Math/MathML", Ft = typeof document < "u" ? document : null, jo = Ft && /* @__PURE__ */ Ft.createElement("template"), Ku = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, r) => {
    const s = t === "svg" ? Ft.createElementNS(Hu, e) : t === "mathml" ? Ft.createElementNS(Wu, e) : n ? Ft.createElement(e, { is: n }) : Ft.createElement(e);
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
      jo.innerHTML = Ql(
        r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e
      );
      const l = jo.content;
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
}, Qu = /* @__PURE__ */ Symbol("_vtc");
function Ju(e, t, n) {
  const r = e[Qu];
  r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Fo = /* @__PURE__ */ Symbol("_vod"), Yu = /* @__PURE__ */ Symbol("_vsh"), Xu = /* @__PURE__ */ Symbol(""), Zu = /(?:^|;)\s*display\s*:/;
function ef(e, t, n) {
  const r = e.style, s = ke(n);
  let o = !1;
  if (n && !s) {
    if (t)
      if (ke(t))
        for (const i of t.split(";")) {
          const l = i.slice(0, i.indexOf(":")).trim();
          n[l] == null && Pn(r, l, "");
        }
      else
        for (const i in t)
          n[i] == null && Pn(r, i, "");
    for (const i in n) {
      i === "display" && (o = !0);
      const l = n[i];
      l != null ? nf(
        e,
        i,
        !ke(t) && t ? t[i] : void 0,
        l
      ) || Pn(r, i, l) : Pn(r, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = r[Xu];
      i && (n += ";" + i), r.cssText = n, o = Zu.test(n);
    }
  } else t && e.removeAttribute("style");
  Fo in e && ((!s || t !== n) && (e[Fo] = o ? r.display : ""), e[Yu] && (r.display = "none"));
}
const ir = /\s*!important$/;
function Pn(e, t, n) {
  if (W(n))
    n.forEach((r) => Pn(e, t, r));
  else if (n == null && (n = ""), t.startsWith("--"))
    ir.test(n) ? e.setProperty(t, n.replace(ir, ""), "important") : e.setProperty(t, n);
  else {
    const r = tf(e, t);
    ir.test(n) ? e.setProperty(
      en(r),
      n.replace(ir, ""),
      "important"
    ) : e[r] = n;
  }
}
const $o = ["Webkit", "Moz", "ms"], as = {};
function tf(e, t) {
  const n = as[t];
  if (n)
    return n;
  let r = qe(t);
  if (r !== "filter" && r in e)
    return as[t] = r;
  r = jr(r);
  for (let s = 0; s < $o.length; s++) {
    const o = $o[s] + r;
    if (o in e)
      return as[t] = o;
  }
  return t;
}
function nf(e, t, n, r) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ke(r) && n === r;
}
const Do = "http://www.w3.org/1999/xlink";
function Bo(e, t, n, r, s, o = uc(t)) {
  r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Do, t.slice(6, t.length)) : e.setAttributeNS(Do, t, n) : n == null || o && !Ni(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : st(n) ? String(n) : n
  );
}
function Lo(e, t, n, r, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Ql(n) : n);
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
    l === "boolean" ? n = Ni(n) : n == null && l === "string" ? (n = "", i = !0) : l === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function vn(e, t, n, r) {
  e.addEventListener(t, n, r);
}
function rf(e, t, n, r) {
  e.removeEventListener(t, n, r);
}
const zo = /* @__PURE__ */ Symbol("_vei");
function sf(e, t, n, r, s = null) {
  const o = e[zo] || (e[zo] = {}), i = o[t];
  if (r && i)
    i.value = r;
  else {
    const [l, a] = af(t);
    if (r) {
      const u = o[t] = ff(
        r,
        s
      );
      vn(e, l, u, a);
    } else i && (rf(e, l, i, a), o[t] = void 0);
  }
}
const of = /(Once|Passive|Capture)$/, lf = /^on:?(?:Once|Passive|Capture)$/;
function af(e) {
  let t, n;
  for (; (n = e.match(of)) && !lf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : en(e.slice(2)), t];
}
let cs = 0;
const cf = /* @__PURE__ */ Promise.resolve(), uf = () => cs || (cf.then(() => cs = 0), cs = Date.now());
function ff(e, t) {
  const n = (r) => {
    if (!r._vts)
      r._vts = Date.now();
    else if (r._vts <= n.attached)
      return;
    const s = n.value;
    if (W(s)) {
      const o = r.stopImmediatePropagation;
      r.stopImmediatePropagation = () => {
        o.call(r), r._stopped = !0;
      };
      const i = s.slice(), l = [r];
      for (let a = 0; a < i.length && !r._stopped; a++) {
        const u = i[a];
        u && gt(
          u,
          t,
          5,
          l
        );
      }
    } else
      gt(
        s,
        t,
        5,
        [r]
      );
  };
  return n.value = e, n.attached = uf(), n;
}
const qo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, df = (e, t, n, r, s, o) => {
  const i = s === "svg";
  t === "class" ? Ju(e, r, i) : t === "style" ? ef(e, n, r) : Pr(t) ? Mr(t) || sf(e, t, n, r, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : pf(e, t, r, i)) ? (Lo(e, t, r), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Bo(e, t, r, i, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (hf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ke(r))) ? Lo(e, qe(t), r, o, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Bo(e, t, r, i));
};
function pf(e, t, n, r) {
  if (r)
    return !!(t === "innerHTML" || t === "textContent" || t in e && qo(t) && Y(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return qo(t) && ke(n) ? !1 : t in e;
}
function hf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const r = qe(t);
  return Array.isArray(n) ? n.some((s) => qe(s) === r) : Object.keys(n).some((s) => qe(s) === r);
}
const Uo = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return W(t) ? (n) => gr(t, n) : t;
};
function mf(e) {
  e.target.composing = !0;
}
function Go(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const lr = /* @__PURE__ */ Symbol("_assign"), ar = /* @__PURE__ */ Symbol("_initialValue");
function us(e, t, n) {
  return t && (e = e.trim()), n && (e = zs(e)), e;
}
const Jl = {
  created(e, { modifiers: { lazy: t, trim: n, number: r } }, s) {
    e.parentNode && (e.type === "text" ? e[ar] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ar] = e.defaultValue.replace(/\r\n?/g, `
`))), e[lr] = Uo(s);
    const o = r || s.props && s.props.type === "number";
    vn(e, t ? "change" : "input", (i) => {
      i.target.composing || e[lr](us(e.value, n, o));
    }), (n || o) && vn(e, "change", () => {
      e.value = us(e.value, n, o);
    }), t || (vn(e, "compositionstart", mf), vn(e, "compositionend", Go), vn(e, "change", Go));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
    const s = t ?? "", o = e[ar];
    delete e[ar], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[lr](us(e.value, n, r)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: s, number: o } }, i) {
    if (e[lr] = Uo(i), e.composing) return;
    const l = (o || e.type === "number") && !/^0\d/.test(e.value) ? zs(e.value) : e.value, a = t ?? "";
    if (l === a)
      return;
    const u = e.getRootNode();
    (u instanceof Document || u instanceof ShadowRoot) && u.activeElement === e && e.type !== "range" && (r && t === n || s && e.value.trim() === a) || (e.value = a);
  }
}, gf = ["ctrl", "shift", "alt", "meta"], bf = {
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
  exact: (e, t) => gf.some((n) => e[`${n}Key`] && !t.includes(n))
}, vf = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), r = t.join(".");
  return n[r] || (n[r] = (s, ...o) => {
    for (let i = 0; i < t.length; i++) {
      const l = bf[t[i]];
      if (l && l(s, t)) return;
    }
    return e(s, ...o);
  });
}, yf = /* @__PURE__ */ Ie({ patchProp: df }, Ku);
let Ho;
function xf() {
  return Ho || (Ho = Ou(yf));
}
const rg = (...e) => {
  const t = xf().createApp(...e), { mount: n } = t;
  return t.mount = (r) => {
    const s = _f(r);
    if (!s) return;
    const o = t._component;
    !Y(o) && !o.render && !o.template && (o.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, wf(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
};
function wf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function _f(e) {
  return ke(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const yn = typeof document < "u";
function Yl(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function kf(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && Yl(e.default);
}
const pe = Object.assign;
function fs(e, t) {
  const n = {};
  for (const r in t) {
    const s = t[r];
    n[r] = bt(s) ? s.map(e) : e(s);
  }
  return n;
}
const Ln = () => {
}, bt = Array.isArray;
function Wo(e, t) {
  const n = {};
  for (const r in e) n[r] = r in t ? t[r] : e[r];
  return n;
}
const Xl = /#/g, Sf = /&/g, Af = /\//g, Cf = /=/g, Ef = /\?/g, Zl = /\+/g, Rf = /%5B/g, If = /%5D/g, ea = /%5E/g, Of = /%60/g, ta = /%7B/g, Tf = /%7C/g, na = /%7D/g, Pf = /%20/g;
function eo(e) {
  return e == null ? "" : encodeURI("" + e).replace(Tf, "|").replace(Rf, "[").replace(If, "]");
}
function Mf(e) {
  return eo(e).replace(ta, "{").replace(na, "}").replace(ea, "^");
}
function Ps(e) {
  return eo(e).replace(Zl, "%2B").replace(Pf, "+").replace(Xl, "%23").replace(Sf, "%26").replace(Of, "`").replace(ta, "{").replace(na, "}").replace(ea, "^");
}
function Nf(e) {
  return Ps(e).replace(Cf, "%3D");
}
function Vf(e) {
  return eo(e).replace(Xl, "%23").replace(Ef, "%3F");
}
function jf(e) {
  return Vf(e).replace(Af, "%2F");
}
function Jn(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const Ff = /\/$/, $f = (e) => e.replace(Ff, "");
function ds(e, t, n = "/") {
  let r, s = {}, o = "", i = "";
  const l = t.indexOf("#");
  let a = t.indexOf("?");
  return a = l >= 0 && a > l ? -1 : a, a >= 0 && (r = t.slice(0, a), o = t.slice(a, l > 0 ? l : t.length), s = e(o.slice(1))), l >= 0 && (r = r || t.slice(0, l), i = t.slice(l, t.length)), r = zf(r ?? t, n), {
    fullPath: r + o + i,
    path: r,
    query: s,
    hash: Jn(i)
  };
}
function Df(e, t) {
  const n = t.query ? e(t.query) : "";
  return t.path + (n && "?") + n + (t.hash || "");
}
function Ko(e, t) {
  return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function Bf(e, t, n) {
  const r = t.matched.length - 1, s = n.matched.length - 1;
  return r > -1 && r === s && Sn(t.matched[r], n.matched[s]) && ra(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function Sn(e, t) {
  return (e.aliasOf || e) === (t.aliasOf || t);
}
function ra(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (var n in e) if (!Lf(e[n], t[n])) return !1;
  return !0;
}
function Lf(e, t) {
  return bt(e) ? Qo(e, t) : bt(t) ? Qo(t, e) : (e == null ? void 0 : e.valueOf()) === (t == null ? void 0 : t.valueOf());
}
function Qo(e, t) {
  return bt(t) ? e.length === t.length && e.every((n, r) => n === t[r]) : e.length === 1 && e[0] === t;
}
function zf(e, t) {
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
const Ut = {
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
let Ms = /* @__PURE__ */ function(e) {
  return e.pop = "pop", e.push = "push", e;
}({}), ps = /* @__PURE__ */ function(e) {
  return e.back = "back", e.forward = "forward", e.unknown = "", e;
}({});
function qf(e) {
  if (!e) if (yn) {
    const t = document.querySelector("base");
    e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), $f(e);
}
const Uf = /^[^#]+#/;
function Gf(e, t) {
  return e.replace(Uf, "#") + t;
}
function Hf(e, t) {
  const n = document.documentElement.getBoundingClientRect(), r = e.getBoundingClientRect();
  return {
    behavior: t.behavior,
    left: r.left - n.left - (t.left || 0),
    top: r.top - n.top - (t.top || 0)
  };
}
const Jr = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function Wf(e) {
  let t;
  if ("el" in e) {
    const n = e.el, r = typeof n == "string" && n.startsWith("#"), s = typeof n == "string" ? r ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
    if (!s)
      return;
    t = Hf(s, e);
  } else t = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left != null ? t.left : window.scrollX, t.top != null ? t.top : window.scrollY);
}
function Jo(e, t) {
  return (history.state ? history.state.position - t : -1) + e;
}
const Ns = /* @__PURE__ */ new Map();
function Kf(e, t) {
  Ns.set(e, t);
}
function Qf(e) {
  const t = Ns.get(e);
  return Ns.delete(e), t;
}
function Jf(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function sa(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let Ae = /* @__PURE__ */ function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
}({});
const oa = Symbol("");
Ae.MATCHER_NOT_FOUND + "", Ae.NAVIGATION_GUARD_REDIRECT + "", Ae.NAVIGATION_ABORTED + "", Ae.NAVIGATION_CANCELLED + "", Ae.NAVIGATION_DUPLICATED + "";
function An(e, t) {
  return pe(/* @__PURE__ */ new Error(), {
    type: e,
    [oa]: !0
  }, t);
}
function Vt(e, t) {
  return e instanceof Error && oa in e && (t == null || !!(e.type & t));
}
const Yf = [
  "params",
  "query",
  "hash"
];
function Xf(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const t = {};
  for (const n of Yf) n in e && (t[n] = e[n]);
  return JSON.stringify(t, null, 2);
}
function Zf(e) {
  const t = {};
  if (e === "" || e === "?") return t;
  const n = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let r = 0; r < n.length; ++r) {
    const s = n[r].replace(Zl, " "), o = s.indexOf("="), i = Jn(o < 0 ? s : s.slice(0, o)), l = o < 0 ? null : Jn(s.slice(o + 1));
    if (i in t) {
      let a = t[i];
      bt(a) || (a = t[i] = [a]), a.push(l);
    } else t[i] = l;
  }
  return t;
}
function Yo(e) {
  let t = "";
  for (let n in e) {
    const r = e[n];
    if (n = Nf(n), r == null) {
      r !== void 0 && (t += (t.length ? "&" : "") + n);
      continue;
    }
    (bt(r) ? r.map((s) => s && Ps(s)) : [r && Ps(r)]).forEach((s) => {
      s !== void 0 && (t += (t.length ? "&" : "") + n, s != null && (t += "=" + s));
    });
  }
  return t;
}
function ed(e) {
  const t = {};
  for (const n in e) {
    const r = e[n];
    r !== void 0 && (t[n] = bt(r) ? r.map((s) => s == null ? null : "" + s) : r == null ? r : "" + r);
  }
  return t;
}
const td = Symbol(""), Xo = Symbol(""), to = Symbol(""), no = Symbol(""), Vs = Symbol("");
function On() {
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
function Wt(e, t, n, r, s, o = (i) => i()) {
  const i = r && (r.enterCallbacks[s] = r.enterCallbacks[s] || []);
  return () => new Promise((l, a) => {
    const u = (p) => {
      p === !1 ? a(An(Ae.NAVIGATION_ABORTED, {
        from: n,
        to: t
      })) : p instanceof Error ? a(p) : Jf(p) ? a(An(Ae.NAVIGATION_GUARD_REDIRECT, {
        from: t,
        to: p
      })) : (i && r.enterCallbacks[s] === i && typeof p == "function" && i.push(p), l());
    }, c = o(() => e.call(r && r.instances[s], t, n, u));
    let f = Promise.resolve(c);
    e.length < 3 && (f = f.then(u)), f.catch((p) => a(p));
  });
}
function hs(e, t, n, r, s = (o) => o()) {
  const o = [];
  for (const i of e)
    for (const l in i.components) {
      let a = i.components[l];
      if (!(t !== "beforeRouteEnter" && !i.instances[l]))
        if (Yl(a)) {
          const u = (a.__vccOpts || a)[t];
          u && o.push(Wt(u, n, r, i, l, s));
        } else {
          let u = a();
          o.push(() => u.then((c) => {
            if (!c) throw new Error(`Couldn't resolve component "${l}" at "${i.path}"`);
            const f = kf(c) ? c.default : c;
            i.mods[l] = c, i.components[l] = f;
            const p = (f.__vccOpts || f)[t];
            return p && Wt(p, n, r, i, l, s)();
          }));
        }
    }
  return o;
}
function nd(e, t) {
  const n = [], r = [], s = [], o = Math.max(t.matched.length, e.matched.length);
  for (let i = 0; i < o; i++) {
    const l = t.matched[i];
    l && (e.matched.find((u) => Sn(u, l)) ? r.push(l) : n.push(l));
    const a = e.matched[i];
    a && (t.matched.find((u) => Sn(u, a)) || s.push(a));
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
let rd = () => location.protocol + "//" + location.host;
function ia(e, t) {
  const { pathname: n, search: r, hash: s } = t, o = e.indexOf("#");
  if (o > -1) {
    let i = s.includes(e.slice(o)) ? e.slice(o).length : 1, l = s.slice(i);
    return l[0] !== "/" && (l = "/" + l), Ko(l, "");
  }
  return Ko(n, e) + r + s;
}
function sd(e, t, n, r) {
  let s = [], o = [], i = null;
  const l = ({ state: p }) => {
    const m = ia(e, location), x = n.value, y = t.value;
    let S = 0;
    if (p) {
      if (n.value = m, t.value = p, i && i === x) {
        i = null;
        return;
      }
      S = y ? p.position - y.position : 0;
    } else r(m);
    s.forEach((R) => {
      R(n.value, x, {
        delta: S,
        type: Ms.pop,
        direction: S ? S > 0 ? ps.forward : ps.back : ps.unknown
      });
    });
  };
  function a() {
    i = n.value;
  }
  function u(p) {
    s.push(p);
    const m = () => {
      const x = s.indexOf(p);
      x > -1 && s.splice(x, 1);
    };
    return o.push(m), m;
  }
  function c() {
    if (document.visibilityState === "hidden") {
      const { history: p } = window;
      if (!p.state) return;
      p.replaceState(pe({}, p.state, { scroll: Jr() }), "");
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
function Zo(e, t, n, r = !1, s = !1) {
  return {
    back: e,
    current: t,
    forward: n,
    replaced: r,
    position: window.history.length,
    scroll: s ? Jr() : null
  };
}
function od(e) {
  const { history: t, location: n } = window, r = { value: ia(e, n) }, s = { value: t.state };
  s.value || o(r.value, {
    back: null,
    current: r.value,
    forward: null,
    position: t.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function o(a, u, c) {
    const f = e.indexOf("#"), p = f > -1 ? (n.host && document.querySelector("base") ? e : e.slice(f)) + a : rd() + e + a;
    try {
      t[c ? "replaceState" : "pushState"](u, "", p), s.value = u;
    } catch (m) {
      console.error(m), n[c ? "replace" : "assign"](p);
    }
  }
  function i(a, u) {
    o(a, pe({}, t.state, Zo(s.value.back, a, s.value.forward, !0), u, { position: s.value.position }), !0), r.value = a;
  }
  function l(a, u) {
    const c = pe({}, s.value, t.state, {
      forward: a,
      scroll: Jr()
    });
    o(c.current, c, !0), o(a, pe({}, Zo(r.value, a, null), { position: c.position + 1 }, u), !1), r.value = a;
  }
  return {
    location: r,
    state: s,
    push: l,
    replace: i
  };
}
function id(e) {
  e = qf(e);
  const t = od(e), n = sd(e, t.state, t.location, t.replace);
  function r(o, i = !0) {
    i || n.pauseListeners(), history.go(o);
  }
  const s = pe({
    location: "",
    base: e,
    go: r,
    createHref: Gf.bind(null, e)
  }, t, n);
  return Object.defineProperty(s, "location", {
    enumerable: !0,
    get: () => t.location.value
  }), Object.defineProperty(s, "state", {
    enumerable: !0,
    get: () => t.state.value
  }), s;
}
function sg(e) {
  return e = location.host ? e || location.pathname + location.search : "", e.includes("#") || (e += "#"), id(e);
}
let St = /* @__PURE__ */ function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
}({});
var Te = /* @__PURE__ */ function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
}(Te || {});
const ld = {
  type: St.Static,
  value: ""
}, ad = /[a-zA-Z0-9_]/;
function cd(e) {
  if (!e) return [[]];
  if (e === "/") return [[ld]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function t(m) {
    throw new Error(`ERR (${n})/"${u}": ${m}`);
  }
  let n = Te.Static, r = n;
  const s = [];
  let o;
  function i() {
    o && s.push(o), o = [];
  }
  let l = 0, a, u = "", c = "";
  function f() {
    u && (n === Te.Static ? o.push({
      type: St.Static,
      value: u
    }) : n === Te.Param || n === Te.ParamRegExp || n === Te.ParamRegExpEnd ? (o.length > 1 && (a === "*" || a === "+") && t(`A repeatable param (${u}) must be alone in its segment. eg: '/:ids+.`), o.push({
      type: St.Param,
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
    if (a = e[l++], a === "\\" && n !== Te.ParamRegExp) {
      r = n, n = Te.EscapeNext;
      continue;
    }
    switch (n) {
      case Te.Static:
        a === "/" ? (u && f(), i()) : a === ":" ? (f(), n = Te.Param) : p();
        break;
      case Te.EscapeNext:
        p(), n = r;
        break;
      case Te.Param:
        a === "(" ? n = Te.ParamRegExp : ad.test(a) ? p() : (f(), n = Te.Static, a !== "*" && a !== "?" && a !== "+" && l--);
        break;
      case Te.ParamRegExp:
        a === ")" ? c[c.length - 1] == "\\" ? c = c.slice(0, -1) + a : n = Te.ParamRegExpEnd : c += a;
        break;
      case Te.ParamRegExpEnd:
        f(), n = Te.Static, a !== "*" && a !== "?" && a !== "+" && l--, c = "";
        break;
      default:
        t("Unknown state");
        break;
    }
  }
  return n === Te.ParamRegExp && t(`Unfinished custom RegExp for param "${u}"`), f(), i(), s;
}
const ei = "[^/]+?", ud = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var Ke = /* @__PURE__ */ function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
}(Ke || {});
const ti = /[.+*?^${}()[\]/\\|]/g;
function fd(e, t) {
  const n = pe({}, ud, t), r = [];
  let s = n.start ? "^" : "";
  const o = [], i = e.some((c) => c.some((f) => f.type === St.Param && /\\[1-9k]/.test(f.regexp || "")));
  for (const c of e) {
    const f = c.length ? [] : [Ke.Root];
    n.strict && !c.length && (s += "/");
    for (let p = 0; p < c.length; p++) {
      const m = c[p];
      let x = Ke.Segment + (n.sensitive ? Ke.BonusCaseSensitive : 0);
      if (m.type === St.Static)
        p || (s += "/"), s += m.value.replace(ti, "\\$&"), x += Ke.Static;
      else if (m.type === St.Param) {
        const { value: y, repeatable: S, optional: R, regexp: _ } = m;
        o.push({
          name: y,
          repeatable: S,
          optional: R
        });
        const b = _ || ei;
        if (b !== ei) {
          x += Ke.BonusCustomRegExp;
          try {
            `${b}`;
          } catch (X) {
            throw new Error(`Invalid custom RegExp for param "${y}" (${b}): ` + X.message);
          }
        }
        let E = S ? `((?:${b})(?:/(?:${b}))*)` : `(${b})`;
        const q = c[p + 1], Q = c[p + 2];
        !i && !_ && !S && Q && Q.type === St.Param && !Q.regexp && q.type === St.Static && (E = `([^/](?:(?!${q.value.replace(ti, "\\$&")})[^/])*)`), p || (E = R && c.length < 2 ? `(?:/${E})` : "/" + E), R && (E += "?"), s += E, x += Ke.Dynamic, R && (x += Ke.BonusOptional), S && (x += Ke.BonusRepeatable), b === ".*" && (x += Ke.BonusWildcard);
      }
      f.push(x);
    }
    r.push(f);
  }
  if (n.strict && n.end) {
    const c = r.length - 1;
    r[c][r[c].length - 1] += Ke.BonusStrict;
  }
  n.strict || (s += "/?"), n.end ? s += "$" : n.strict && !s.endsWith("/") && (s += "(?:/|$)");
  const l = new RegExp(s, n.sensitive ? "" : "i");
  function a(c) {
    const f = c.match(l), p = {};
    if (!f) return null;
    for (let m = 1; m < f.length; m++) {
      const x = f[m] || "", y = o[m - 1];
      p[y.name] = x && y.repeatable ? x.split("/") : x;
    }
    return p;
  }
  function u(c) {
    let f = "", p = !1;
    for (const m of e) {
      (!p || !f.endsWith("/")) && (f += "/"), p = !1;
      for (const x of m) if (x.type === St.Static) f += x.value;
      else if (x.type === St.Param) {
        const { value: y, repeatable: S, optional: R } = x, _ = y in c ? c[y] : "";
        if (bt(_) && !S) throw new Error(`Provided param "${y}" is an array but it is not repeatable (* or + modifiers)`);
        const b = bt(_) ? _.join("/") : _;
        if (!b) if (R)
          m.length < 2 && (f.endsWith("/") ? f = f.slice(0, -1) : p = !0);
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
function dd(e, t) {
  let n = 0;
  for (; n < e.length && n < t.length; ) {
    const r = t[n] - e[n];
    if (r) return r;
    n++;
  }
  return e.length < t.length ? e.length === 1 && e[0] === Ke.Static + Ke.Segment ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === Ke.Static + Ke.Segment ? 1 : -1 : 0;
}
function la(e, t) {
  let n = 0;
  const r = e.score, s = t.score;
  for (; n < r.length && n < s.length; ) {
    const o = dd(r[n], s[n]);
    if (o) return o;
    n++;
  }
  if (Math.abs(s.length - r.length) === 1) {
    if (ni(r)) return 1;
    if (ni(s)) return -1;
  }
  return s.length - r.length;
}
function ni(e) {
  const t = e[e.length - 1];
  return e.length > 0 && t[t.length - 1] < 0;
}
const pd = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function hd(e, t, n) {
  const r = fd(cd(e.path), n), s = pe(r, {
    record: e,
    parent: t,
    children: [],
    alias: []
  });
  return t && !s.record.aliasOf == !t.record.aliasOf && t.children.push(s), s;
}
function md(e, t) {
  const n = [], r = /* @__PURE__ */ new Map();
  t = Wo(pd, t);
  function s(f) {
    return r.get(f);
  }
  function o(f, p, m) {
    const x = !m, y = si(f);
    y.aliasOf = m && m.record;
    const S = Wo(t, f), R = [y];
    if ("alias" in f) {
      const E = typeof f.alias == "string" ? [f.alias] : f.alias;
      for (const q of E) R.push(si(pe({}, y, {
        components: m ? m.record.components : y.components,
        path: q,
        aliasOf: m ? m.record : y
      })));
    }
    let _, b;
    for (const E of R) {
      const { path: q } = E;
      if (p && q[0] !== "/") {
        const Q = p.record.path, X = Q[Q.length - 1] === "/" ? "" : "/";
        E.path = p.record.path + (q && X + q);
      }
      if (_ = hd(E, p, S), m ? m.alias.push(_) : (b = b || _, b !== _ && b.alias.push(_), x && f.name && !oi(_) && i(f.name)), aa(_) && a(_), y.children) {
        const Q = y.children;
        for (let X = 0; X < Q.length; X++) o(Q[X], _, m && m.children[X]);
      }
      m = m || _;
    }
    return b ? () => {
      i(b);
    } : Ln;
  }
  function i(f) {
    if (sa(f)) {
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
    const p = vd(f, n);
    n.splice(p, 0, f), f.record.name && !oi(f) && r.set(f.record.name, f);
  }
  function u(f, p) {
    let m, x = {}, y, S;
    if ("name" in f && f.name) {
      if (m = r.get(f.name), !m) throw An(Ae.MATCHER_NOT_FOUND, { location: f });
      S = m.record.name, x = pe(ri(p.params, m.keys.filter((b) => !b.optional).concat(m.parent ? m.parent.keys.filter((b) => b.optional) : []).map((b) => b.name)), f.params && ri(f.params, m.keys.map((b) => b.name))), y = m.stringify(x);
    } else if (f.path != null)
      y = f.path, m = n.find((b) => b.re.test(y)), m && (x = m.parse(y), S = m.record.name);
    else {
      if (m = p.name ? r.get(p.name) : n.find((b) => b.re.test(p.path)), !m) throw An(Ae.MATCHER_NOT_FOUND, {
        location: f,
        currentLocation: p
      });
      S = m.record.name, x = pe({}, p.params, f.params), y = m.stringify(x);
    }
    const R = [];
    let _ = m;
    for (; _; )
      R.unshift(_.record), _ = _.parent;
    return {
      name: S,
      path: y,
      params: x,
      matched: R,
      meta: bd(R)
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
function ri(e, t) {
  const n = {};
  for (const r of t) r in e && (n[r] = e[r]);
  return n;
}
function si(e) {
  const t = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: gd(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(t, "mods", { value: {} }), t;
}
function gd(e) {
  const t = {}, n = e.props || !1;
  if ("component" in e) t.default = n;
  else for (const r in e.components) t[r] = typeof n == "object" ? n[r] : n;
  return t;
}
function oi(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function bd(e) {
  return e.reduce((t, n) => pe(t, n.meta), {});
}
function vd(e, t) {
  let n = 0, r = t.length;
  for (; n !== r; ) {
    const o = n + r >> 1;
    la(e, t[o]) < 0 ? r = o : n = o + 1;
  }
  const s = yd(e);
  return s && (r = t.lastIndexOf(s, r - 1)), r;
}
function yd(e) {
  let t = e;
  for (; t = t.parent; ) if (aa(t) && la(e, t) === 0) return t;
}
function aa({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function ii(e) {
  const t = Xe(to), n = Xe(no), r = ee(() => {
    const a = $(e.to);
    return t.resolve(a);
  }), s = ee(() => {
    const { matched: a } = r.value, { length: u } = a, c = a[u - 1], f = n.matched;
    if (!c || !f.length) return -1;
    const p = f.findIndex(Sn.bind(null, c));
    if (p > -1) return p;
    const m = li(a[u - 2]);
    return u > 1 && li(c) === m && f[f.length - 1].path !== m ? f.findIndex(Sn.bind(null, a[u - 2])) : p;
  }), o = ee(() => s.value > -1 && kd(n.params, r.value.params)), i = ee(() => s.value > -1 && s.value === n.matched.length - 1 && ra(n.params, r.value.params));
  function l(a = {}) {
    if (_d(a)) {
      const u = t[$(e.replace) ? "replace" : "push"]($(e.to)).catch(Ln);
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
function xd(e) {
  return e.length === 1 ? e[0] : e;
}
const wd = /* @__PURE__ */ Ze({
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
  useLink: ii,
  setup(e, { slots: t }) {
    const n = /* @__PURE__ */ Yn(ii(e)), { options: r } = Xe(to), s = ee(() => ({
      [ai(e.activeClass, r.linkActiveClass, "router-link-active")]: n.isActive,
      [ai(e.exactActiveClass, r.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
    }));
    return () => {
      const o = t.default && xd(t.default(n));
      return e.custom ? o : Zt("a", {
        "aria-current": n.isExactActive ? e.ariaCurrentValue : null,
        href: n.href,
        onClick: n.navigate,
        class: s.value
      }, o);
    };
  }
}), ca = wd;
function _d(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const t = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(t)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function kd(e, t) {
  for (const n in t) {
    const r = t[n], s = e[n];
    if (typeof r == "string") {
      if (r !== s) return !1;
    } else if (!bt(s) || s.length !== r.length || r.some((o, i) => o.valueOf() !== s[i].valueOf())) return !1;
  }
  return !0;
}
function li(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const ai = (e, t, n) => e ?? t ?? n, Sd = /* @__PURE__ */ Ze({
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
    const r = Xe(Vs), s = ee(() => e.route || r.value), o = Xe(Xo, 0), i = ee(() => {
      let u = $(o);
      const { matched: c } = s.value;
      let f;
      for (; (f = c[u]) && !f.components; ) u++;
      return u;
    }), l = ee(() => s.value.matched[i.value]);
    Yt(Xo, ee(() => i.value + 1)), Yt(td, l), Yt(Vs, s);
    const a = /* @__PURE__ */ me();
    return Ue(() => [
      a.value,
      l.value,
      e.name
    ], ([u, c, f], [p, m, x]) => {
      c && (c.instances[f] = u, m && m !== c && u && u === p && (c.leaveGuards.size || (c.leaveGuards = m.leaveGuards), c.updateGuards.size || (c.updateGuards = m.updateGuards))), u && c && (!m || !Sn(c, m) || !p) && (c.enterCallbacks[f] || []).forEach((y) => y(u));
    }, { flush: "post" }), () => {
      const u = s.value, c = e.name, f = l.value, p = f && f.components[c];
      if (!p) return ci(n.default, {
        Component: p,
        route: u
      });
      const m = f.props[c], x = m ? m === !0 ? u.params : typeof m == "function" ? m(u) : m : null, S = Zt(p, pe({}, x, t, {
        onVnodeUnmounted: (R) => {
          R.component.isUnmounted && (f.instances[c] = null);
        },
        ref: a
      }));
      return ci(n.default, {
        Component: S,
        route: u
      }) || S;
    };
  }
});
function ci(e, t) {
  if (!e) return null;
  const n = e(t);
  return n.length === 1 ? n[0] : n;
}
const Ad = Sd;
function og(e) {
  const t = md(e.routes, e), n = e.parseQuery || Zf, r = e.stringifyQuery || Yo, s = e.history, o = On(), i = On(), l = On(), a = /* @__PURE__ */ lt(Ut);
  let u = Ut;
  yn && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const c = fs.bind(null, (k) => "" + k), f = fs.bind(null, jf), p = fs.bind(null, Jn);
  function m(k, D) {
    let O, K;
    return sa(k) ? (O = t.getRecordMatcher(k), K = D) : K = k, t.addRoute(K, O);
  }
  function x(k) {
    const D = t.getRecordMatcher(k);
    D && t.removeRoute(D);
  }
  function y() {
    return t.getRoutes().map((k) => k.record);
  }
  function S(k) {
    return !!t.getRecordMatcher(k);
  }
  function R(k, D) {
    if (D = pe({}, D || a.value), typeof k == "string") {
      const v = ds(n, k, D.path), w = t.resolve({ path: v.path }, D), A = s.createHref(v.fullPath);
      return pe(v, w, {
        params: p(w.params),
        hash: Jn(v.hash),
        redirectedFrom: void 0,
        href: A
      });
    }
    let O;
    if (k.path != null)
      O = pe({}, k, { path: ds(n, k.path, D.path).path });
    else {
      const v = pe({}, k.params);
      for (const w in v) v[w] == null && delete v[w];
      O = pe({}, k, { params: f(v) }), D.params = f(D.params);
    }
    const K = t.resolve(O, D), d = k.hash || "";
    K.params = c(p(K.params));
    const h = Df(r, pe({}, k, {
      hash: Mf(d),
      path: K.path
    })), g = s.createHref(h);
    return pe({
      fullPath: h,
      hash: d,
      query: r === Yo ? ed(k.query) : k.query || {}
    }, K, {
      redirectedFrom: void 0,
      href: g
    });
  }
  function _(k) {
    return typeof k == "string" ? ds(n, k, a.value.path) : pe({}, k);
  }
  function b(k, D) {
    if (u !== k) return An(Ae.NAVIGATION_CANCELLED, {
      from: D,
      to: k
    });
  }
  function E(k) {
    return X(k);
  }
  function q(k) {
    return E(pe(_(k), { replace: !0 }));
  }
  function Q(k, D) {
    const O = k.matched[k.matched.length - 1];
    if (O && O.redirect) {
      const { redirect: K } = O;
      let d = typeof K == "function" ? K(k, D) : K;
      return typeof d == "string" && (d = d.includes("?") || d.includes("#") ? d = _(d) : { path: d }, d.params = {}), pe({
        query: k.query,
        hash: k.hash,
        params: d.path != null ? {} : k.params
      }, d);
    }
  }
  function X(k, D) {
    const O = u = R(k), K = a.value, d = k.state, h = k.force, g = k.replace === !0, v = Q(O, K);
    if (v) return X(pe(_(v), {
      state: typeof v == "object" ? pe({}, d, v.state) : d,
      force: h,
      replace: g
    }), D || O);
    const w = O;
    w.redirectedFrom = D;
    let A;
    return !h && Bf(r, K, O) && (A = An(Ae.NAVIGATION_DUPLICATED, {
      to: w,
      from: K
    }), Be(K, K, !0, !1)), (A ? Promise.resolve(A) : Me(w, K)).catch((I) => Vt(I) ? Vt(I, Ae.NAVIGATION_GUARD_REDIRECT) ? I : L(I) : se(I, w, K)).then((I) => {
      if (I) {
        if (Vt(I, Ae.NAVIGATION_GUARD_REDIRECT))
          return X(pe({ replace: g }, _(I.to), {
            state: typeof I.to == "object" ? pe({}, d, I.to.state) : d,
            force: h
          }), D || w);
      } else I = Je(w, K, !0, g, d);
      return Se(w, K, I), I;
    });
  }
  function N(k, D) {
    const O = b(k, D);
    return O ? Promise.reject(O) : Promise.resolve();
  }
  function xe(k) {
    const D = U.values().next().value;
    return D && typeof D.runWithContext == "function" ? D.runWithContext(k) : k();
  }
  function Me(k, D) {
    let O;
    const [K, d, h] = nd(k, D);
    O = hs(K.reverse(), "beforeRouteLeave", k, D);
    for (const v of K) v.leaveGuards.forEach((w) => {
      O.push(Wt(w, k, D));
    });
    const g = N.bind(null, k, D);
    return O.push(g), de(O).then(() => {
      O = [];
      for (const v of o.list()) O.push(Wt(v, k, D));
      return O.push(g), de(O);
    }).then(() => {
      O = hs(d, "beforeRouteUpdate", k, D);
      for (const v of d) v.updateGuards.forEach((w) => {
        O.push(Wt(w, k, D));
      });
      return O.push(g), de(O);
    }).then(() => {
      O = [];
      for (const v of h) if (v.beforeEnter) if (bt(v.beforeEnter)) for (const w of v.beforeEnter) O.push(Wt(w, k, D));
      else O.push(Wt(v.beforeEnter, k, D));
      return O.push(g), de(O);
    }).then(() => (k.matched.forEach((v) => v.enterCallbacks = {}), O = hs(h, "beforeRouteEnter", k, D, xe), O.push(g), de(O))).then(() => {
      O = [];
      for (const v of i.list()) O.push(Wt(v, k, D));
      return O.push(g), de(O);
    }).catch((v) => Vt(v, Ae.NAVIGATION_CANCELLED) ? v : Promise.reject(v));
  }
  function Se(k, D, O) {
    l.list().forEach((K) => xe(() => K(k, D, O)));
  }
  function Je(k, D, O, K, d) {
    const h = b(k, D);
    if (h) return h;
    const g = D === Ut, v = yn ? history.state : {};
    O && (K || g ? s.replace(k.fullPath, pe({ scroll: g && v && v.scroll }, d)) : s.push(k.fullPath, d)), a.value = k, Be(k, D, O, g), L();
  }
  let De;
  function dt() {
    De || (De = s.listen((k, D, O) => {
      if (!oe.listening) return;
      const K = R(k), d = Q(K, oe.currentRoute.value);
      if (d) {
        X(pe(d, {
          replace: !0,
          force: !0
        }), K).catch(Ln);
        return;
      }
      u = K;
      const h = a.value;
      yn && Kf(Jo(h.fullPath, O.delta), Jr()), Me(K, h).catch((g) => Vt(g, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_CANCELLED) ? g : Vt(g, Ae.NAVIGATION_GUARD_REDIRECT) ? (X(pe(_(g.to), { force: !0 }), K).then((v) => {
        Vt(v, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_DUPLICATED) && !O.delta && O.type === Ms.pop && s.go(-1, !1);
      }).catch(Ln), Promise.reject()) : (O.delta && s.go(-O.delta, !1), se(g, K, h))).then((g) => {
        g = g || Je(K, h, !1), g && (O.delta && !Vt(g, Ae.NAVIGATION_CANCELLED) ? s.go(-O.delta, !1) : O.type === Ms.pop && Vt(g, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_DUPLICATED) && s.go(-1, !1)), Se(K, h, g);
      }).catch(Ln);
    }));
  }
  let Ve = On(), le = On(), re;
  function se(k, D, O) {
    L(k);
    const K = le.list();
    return K.length ? K.forEach((d) => d(k, D, O)) : console.error(k), Promise.reject(k);
  }
  function Ge() {
    return re && a.value !== Ut ? Promise.resolve() : new Promise((k, D) => {
      Ve.add([k, D]);
    });
  }
  function L(k) {
    return re || (re = !k, dt(), Ve.list().forEach(([D, O]) => k ? O(k) : D()), Ve.reset()), k;
  }
  function Be(k, D, O, K) {
    const { scrollBehavior: d } = e;
    if (!yn || !d) return Promise.resolve();
    const h = !O && Qf(Jo(k.fullPath, 0)) || (K || !O) && history.state && history.state.scroll || null;
    return Zn().then(() => d(k, D, h)).then((g) => g && Wf(g)).catch((g) => se(g, k, D));
  }
  const F = (k) => s.go(k);
  let B;
  const U = /* @__PURE__ */ new Set(), oe = {
    currentRoute: a,
    listening: !0,
    addRoute: m,
    removeRoute: x,
    clearRoutes: t.clearRoutes,
    hasRoute: S,
    getRoutes: y,
    resolve: R,
    options: e,
    push: E,
    replace: q,
    go: F,
    back: () => F(-1),
    forward: () => F(1),
    beforeEach: o.add,
    beforeResolve: i.add,
    afterEach: l.add,
    onError: le.add,
    isReady: Ge,
    install(k) {
      k.component("RouterLink", ca), k.component("RouterView", Ad), k.config.globalProperties.$router = oe, Object.defineProperty(k.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => $(a)
      }), yn && !B && a.value === Ut && (B = !0, E(s.location).catch((K) => {
      }));
      const D = {};
      for (const K in Ut) Object.defineProperty(D, K, {
        get: () => a.value[K],
        enumerable: !0
      });
      k.provide(to, oe), k.provide(no, /* @__PURE__ */ Xi(D)), k.provide(Vs, a);
      const O = k.unmount;
      U.add(k), k.unmount = function() {
        U.delete(k), U.size < 1 && (u = Ut, De && De(), De = null, a.value = Ut, B = !1, re = !1), O();
      };
    }
  };
  function de(k) {
    return k.reduce((D, O) => D.then(() => xe(O)), Promise.resolve());
  }
  return oe;
}
function ig(e) {
  return Xe(no);
}
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var cr = {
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
const Cd = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), ft = (e, t) => ({ size: n, strokeWidth: r = 2, absoluteStrokeWidth: s, color: o, class: i, ...l }, { attrs: a, slots: u }) => Zt(
  "svg",
  {
    ...cr,
    width: n || cr.width,
    height: n || cr.height,
    stroke: o || cr.stroke,
    "stroke-width": s ? Number(r) * 24 / Number(n) : r,
    ...a,
    class: ["lucide", `lucide-${Cd(e)}`],
    ...l
  },
  [...t.map((c) => Zt(...c)), ...u.default ? [u.default()] : []]
);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ed = ft("ArrowDownIcon", [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Rd = ft("ArrowRightIcon", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Id = ft("ArrowUpRightIcon", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Od = ft("ArrowUpIcon", [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Td = ft("MailWarningIcon", [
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
const Pd = ft("SearchIcon", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ui = ft("SendIcon", [
  ["path", { d: "m22 2-7 20-4-9-9-4Z", key: "1q3vgg" }],
  ["path", { d: "M22 2 11 13", key: "nzbqef" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ur = ft("ShieldCheckIcon", [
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
const Md = ft("UserPlusIcon", [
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
const ms = ft("UserIcon", [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]
]);
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const fi = ft("UsersIcon", [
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
const Nd = ft("XIcon", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), ua = {
  __name: "CardSpotlight",
  props: {
    as: { type: [String, Object], default: "div" },
    gradientSize: { type: Number, default: 320 },
    gradientColor: { type: String, default: "rgba(0,0,0,0.06)" },
    slotClass: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ me(-1e3), r = /* @__PURE__ */ me(-1e3);
    function s(l) {
      const a = l.currentTarget.getBoundingClientRect();
      n.value = l.clientX - a.left, r.value = l.clientY - a.top;
    }
    function o() {
      n.value = -1e3, r.value = -1e3;
    }
    const i = ee(() => `radial-gradient(${t.gradientSize}px circle at ${n.value}px ${r.value}px, ${t.gradientColor}, transparent 70%)`);
    return (l, a) => (z(), ie(It(e.as), {
      class: "group relative overflow-hidden",
      onMousemove: s,
      onMouseleave: o
    }, {
      default: he(() => [
        Z("div", {
          class: "pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          style: tn({ background: i.value }),
          "aria-hidden": "true"
        }, null, 4),
        Z("div", {
          class: at(["relative z-10 h-full", e.slotClass])
        }, [
          vt(l.$slots, "default")
        ], 2)
      ]),
      _: 3
    }, 32));
  }
};
function fa(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var s = e.length;
    for (t = 0; t < s; t++) e[t] && (n = fa(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function da() {
  for (var e, t, n = 0, r = "", s = arguments.length; n < s; n++) (e = arguments[n]) && (t = fa(e)) && (r && (r += " "), r += t);
  return r;
}
const di = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, pi = da, Vd = (e, t) => (n) => {
  var r;
  if ((t == null ? void 0 : t.variants) == null) return pi(e, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
  const { variants: s, defaultVariants: o } = t, i = Object.keys(s).map((u) => {
    const c = n == null ? void 0 : n[u], f = o == null ? void 0 : o[u];
    if (c === null) return null;
    const p = di(c) || di(f);
    return s[u][p];
  }), l = n && Object.entries(n).reduce((u, c) => {
    let [f, p] = c;
    return p === void 0 || (u[f] = p), u;
  }, {}), a = t == null || (r = t.compoundVariants) === null || r === void 0 ? void 0 : r.reduce((u, c) => {
    let { class: f, className: p, ...m } = c;
    return Object.entries(m).every((x) => {
      let [y, S] = x;
      return Array.isArray(S) ? S.includes({
        ...o,
        ...l
      }[y]) : {
        ...o,
        ...l
      }[y] === S;
    }) ? [
      ...u,
      f,
      p
    ] : u;
  }, []);
  return pi(e, i, a, n == null ? void 0 : n.class, n == null ? void 0 : n.className);
}, jd = Vd(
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
), Fd = (e, t) => {
  const n = new Array(e.length + t.length);
  for (let r = 0; r < e.length; r++)
    n[r] = e[r];
  for (let r = 0; r < t.length; r++)
    n[e.length + r] = t[r];
  return n;
}, $d = (e, t) => ({
  classGroupId: e,
  validator: t
}), pa = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
  nextPart: e,
  validators: t,
  classGroupId: n
}), Or = "-", hi = [], Dd = "arbitrary..", Bd = (e) => {
  const t = zd(e), {
    conflictingClassGroups: n,
    conflictingClassGroupModifiers: r
  } = e;
  return {
    getClassGroupId: (i) => {
      if (i.startsWith("[") && i.endsWith("]"))
        return Ld(i);
      const l = i.split(Or), a = l[0] === "" && l.length > 1 ? 1 : 0;
      return ha(l, a, t);
    },
    getConflictingClassGroupIds: (i, l) => {
      if (l) {
        const a = r[i], u = n[i];
        return a ? u ? Fd(u, a) : a : u || hi;
      }
      return n[i] || hi;
    }
  };
}, ha = (e, t, n) => {
  if (e.length - t === 0)
    return n.classGroupId;
  const s = e[t], o = n.nextPart.get(s);
  if (o) {
    const u = ha(e, t + 1, o);
    if (u) return u;
  }
  const i = n.validators;
  if (i === null)
    return;
  const l = t === 0 ? e.join(Or) : e.slice(t).join(Or), a = i.length;
  for (let u = 0; u < a; u++) {
    const c = i[u];
    if (c.validator(l))
      return c.classGroupId;
  }
}, Ld = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
  return r ? Dd + r : void 0;
})(), zd = (e) => {
  const {
    theme: t,
    classGroups: n
  } = e;
  return qd(n, t);
}, qd = (e, t) => {
  const n = pa();
  for (const r in e) {
    const s = e[r];
    ro(s, n, r, t);
  }
  return n;
}, ro = (e, t, n, r) => {
  const s = e.length;
  for (let o = 0; o < s; o++) {
    const i = e[o];
    Ud(i, t, n, r);
  }
}, Ud = (e, t, n, r) => {
  if (typeof e == "string") {
    Gd(e, t, n);
    return;
  }
  if (typeof e == "function") {
    Hd(e, t, n, r);
    return;
  }
  Wd(e, t, n, r);
}, Gd = (e, t, n) => {
  const r = e === "" ? t : ma(t, e);
  r.classGroupId = n;
}, Hd = (e, t, n, r) => {
  if (Kd(e)) {
    ro(e(r), t, n, r);
    return;
  }
  t.validators === null && (t.validators = []), t.validators.push($d(n, e));
}, Wd = (e, t, n, r) => {
  const s = Object.entries(e), o = s.length;
  for (let i = 0; i < o; i++) {
    const [l, a] = s[i];
    ro(a, ma(t, l), n, r);
  }
}, ma = (e, t) => {
  let n = e;
  const r = t.split(Or), s = r.length;
  for (let o = 0; o < s; o++) {
    const i = r[o];
    let l = n.nextPart.get(i);
    l || (l = pa(), n.nextPart.set(i, l)), n = l;
  }
  return n;
}, Kd = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Qd = (e) => {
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
}, Mn = "!", mi = ":", Jd = [], gi = (e, t, n, r, s) => ({
  modifiers: e,
  hasImportantModifier: t,
  baseClassName: n,
  maybePostfixModifierPosition: r,
  isExternal: s
}), Yd = (e) => {
  const {
    prefix: t,
    experimentalParseClassName: n
  } = e;
  let r = (s) => {
    const o = [];
    let i = 0, l = 0, a = 0, u;
    const c = s.length;
    for (let S = 0; S < c; S++) {
      const R = s[S];
      if (i === 0 && l === 0) {
        if (R === mi) {
          o.push(s.slice(a, S)), a = S + 1;
          continue;
        }
        if (R === "/") {
          u = S;
          continue;
        }
      }
      if (R === "[") i++;
      else if (R === "]") i--;
      else if (R === "(") l++;
      else if (R === ")") l--;
      else if (R === "\\") S++;
      else if (R === '"' || R === "'")
        for (; ++S < c; ) {
          const _ = s[S];
          if (_ === "\\") S++;
          else if (_ === R) break;
        }
    }
    const f = o.length === 0 ? s : s.slice(a);
    let p = f, m = !1;
    f.endsWith(Mn) ? (p = f.slice(0, -1), m = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      f.startsWith(Mn) && (p = f.slice(1), m = !0)
    );
    const x = m && f.startsWith(Mn) ? Mn.length : 0, y = u && u > a ? u - a - x : void 0;
    return gi(o, m, p, y);
  };
  if (t) {
    const s = t + mi, o = r;
    r = (i) => i.startsWith(s) ? o(i.slice(s.length)) : gi(Jd, !1, i, void 0, !0);
  }
  if (n) {
    const s = r;
    r = (o) => n({
      className: o,
      parseClassName: s
    });
  }
  return r;
}, Xd = (e) => {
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
}, Zd = (e) => ({
  cache: Qd(e.cacheSize),
  parseClassName: Yd(e),
  sortModifiers: Xd(e),
  postfixLookupClassGroupIds: ep(e),
  ...Bd(e)
}), ep = (e) => {
  const t = /* @__PURE__ */ Object.create(null), n = e.postfixLookupClassGroups;
  if (n)
    for (let r = 0; r < n.length; r++)
      t[n[r]] = !0;
  return t;
}, tp = /\s+/, np = (e, t) => {
  const {
    parseClassName: n,
    getClassGroupId: r,
    getConflictingClassGroupIds: s,
    sortModifiers: o,
    postfixLookupClassGroupIds: i
  } = t, l = [], a = e.trim().split(tp);
  let u = "";
  for (let c = a.length - 1; c >= 0; c -= 1) {
    const f = a[c], {
      isExternal: p,
      modifiers: m,
      hasImportantModifier: x,
      baseClassName: y,
      maybePostfixModifierPosition: S
    } = n(f);
    if (p) {
      u = f + (u.length > 0 ? " " + u : u);
      continue;
    }
    let R = !!S, _;
    if (R) {
      const X = y.substring(0, S);
      _ = r(X);
      const N = _ && i[_] ? r(y) : void 0;
      N && N !== _ && (_ = N, R = !1);
    } else
      _ = r(y);
    if (!_) {
      if (!R) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      if (_ = r(y), !_) {
        u = f + (u.length > 0 ? " " + u : u);
        continue;
      }
      R = !1;
    }
    const b = m.length === 0 ? "" : m.length === 1 ? m[0] : o(m).join(":"), E = x ? b + Mn : b, q = E + _;
    if (l.indexOf(q) > -1)
      continue;
    l.push(q);
    const Q = s(_, R);
    for (let X = 0; X < Q.length; ++X) {
      const N = Q[X];
      l.push(E + N);
    }
    u = f + (u.length > 0 ? " " + u : u);
  }
  return u;
}, rp = (...e) => {
  let t = 0, n, r, s = "";
  for (; t < e.length; )
    (n = e[t++]) && (r = ga(n)) && (s && (s += " "), s += r);
  return s;
}, ga = (e) => {
  if (typeof e == "string")
    return e;
  let t, n = "";
  for (let r = 0; r < e.length; r++)
    e[r] && (t = ga(e[r])) && (n && (n += " "), n += t);
  return n;
}, sp = (e, ...t) => {
  let n, r, s, o;
  const i = (a) => {
    const u = t.reduce((c, f) => f(c), e());
    return n = Zd(u), r = n.cache.get, s = n.cache.set, o = l, l(a);
  }, l = (a) => {
    const u = r(a);
    if (u)
      return u;
    const c = np(a, n);
    return s(a, c), c;
  };
  return o = i, (...a) => o(rp(...a));
}, op = [], Oe = (e) => {
  const t = (n) => n[e] || op;
  return t.isThemeGetter = !0, t.themeKey = e, t;
}, ba = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, va = /^\((?:(\w[\w-]*):)?(.+)\)$/i, ip = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, lp = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, ap = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, cp = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, ya = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, up = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, fp = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, dp = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Gt = (e) => ip.test(e), te = (e) => !!e && !Number.isNaN(Number(e)), kt = (e) => !!e && Number.isInteger(Number(e)), gs = (e) => e.endsWith("%") && te(e.slice(0, -1)), jt = (e) => lp.test(e), xa = () => !0, pp = (e) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (ap.test(e) || cp.test(e)) && !ya.test(e)
), hp = (e) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  up.test(e) && !ya.test(e)
), so = () => !1, mp = (e) => fp.test(e), gp = (e) => dp.test(e), bp = (e) => !V(e) && !j(e), vp = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), yp = (e) => qt(e, ka, so), V = (e) => ba.test(e), on = (e) => qt(e, Sa, pp), xp = (e) => qt(e, Aa, hp), wp = (e) => qt(e, Tp, te), _p = (e) => qt(e, Ea, xa), kp = (e) => qt(e, Ca, so), Sp = (e) => qt(e, wa, so), Ap = (e) => qt(e, _a, gp), fr = (e) => qt(e, Ra, mp), j = (e) => va.test(e), mn = (e) => nn(e, Sa), Cp = (e) => nn(e, Aa, !0), Ep = (e) => nn(e, Ca), bi = (e) => nn(e, wa), Rp = (e) => nn(e, ka), Ip = (e) => nn(e, _a), dr = (e) => nn(e, Ra, !0), Op = (e) => nn(e, Ea, !0), qt = (e, t, n) => {
  const r = ba.exec(e);
  return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, nn = (e, t, n = !1) => {
  const r = va.exec(e);
  return r ? r[1] ? t(r[1]) : n : !1;
}, wa = (e) => e === "position" || e === "percentage", _a = (e) => e === "image" || e === "url", ka = (e) => e === "length" || e === "size" || e === "bg-size", Sa = (e) => e === "length", Aa = (e) => e !== "color", Tp = (e) => e === "number", Ca = (e) => e === "family-name", Ea = (e) => e === "number" || e === "weight", Ra = (e) => e === "shadow", Pp = () => {
  const e = Oe("color"), t = Oe("font"), n = Oe("text"), r = Oe("font-weight"), s = Oe("tracking"), o = Oe("leading"), i = Oe("breakpoint"), l = Oe("container"), a = Oe("spacing"), u = Oe("radius"), c = Oe("shadow"), f = Oe("inset-shadow"), p = Oe("text-shadow"), m = Oe("drop-shadow"), x = Oe("blur"), y = Oe("perspective"), S = Oe("aspect"), R = Oe("ease"), _ = Oe("animate"), b = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], E = () => [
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
  ], q = () => [...E(), j, V], Q = () => ["auto", "hidden", "clip", "visible", "scroll"], X = () => ["auto", "contain", "none"], N = () => [j, V, a], xe = () => [Gt, "full", "auto", ...N()], Me = () => [kt, "none", "subgrid", j, V], Se = () => ["auto", {
    span: ["full", kt, j, V]
  }, kt, j, V], Je = () => [kt, "auto", j, V], De = () => ["auto", "min", "max", "fr", te, j, V], dt = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], Ve = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], le = () => ["auto", ...N()], re = () => [Gt, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...N()], se = () => [l, Gt, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...N()], Ge = () => [Gt, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...N()], L = () => [e, j, V], Be = () => [...E(), bi, Sp, {
    position: [j, V]
  }], F = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], B = () => ["auto", "cover", "contain", Rp, yp, {
    size: [j, V]
  }], U = () => [gs, mn, on], oe = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    u,
    j,
    V
  ], de = () => ["", te, mn, on], k = () => ["solid", "dashed", "dotted", "double"], D = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], O = () => [te, gs, Cp, xp], K = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    x,
    j,
    V
  ], d = () => ["none", te, j, V], h = () => ["none", te, j, V], g = () => [te, j, V], v = () => [Gt, "full", ...N()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [jt],
      breakpoint: [jt],
      color: [xa],
      container: [jt],
      "drop-shadow": [jt],
      ease: ["in", "out", "in-out"],
      font: [bp],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [jt],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [jt],
      shadow: [jt],
      spacing: ["px", te],
      text: [jt],
      "text-shadow": [jt],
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
        aspect: ["auto", "square", Gt, V, j, S]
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
        "@container": ["", "normal", "size", j, V]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [vp],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [te, "auto", V, j, l]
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
        contain: ["none", "content", "strict", j, V]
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
        object: q()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: Q()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": Q()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": Q()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: X()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": X()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": X()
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
        inset: xe()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": xe()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": xe()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": xe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: xe()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": xe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: xe()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": xe()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": xe()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: xe()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: xe()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: xe()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: xe()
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
        z: [kt, "auto", j, V]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [Gt, "full", "auto", l, ...N()]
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
        flex: [te, Gt, "auto", "initial", "none", j, V]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", te, j, V]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", te, j, V]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [kt, "first", "last", "none", j, V]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": Me()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: Se()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": Je()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": Je()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": Me()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: Se()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": Je()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": Je()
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
        "auto-cols": De()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": De()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: N()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": N()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": N()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...dt(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...Ve(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...Ve()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...dt()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...Ve(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...Ve(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": dt()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...Ve(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...Ve()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: N()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: N()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: N()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: N()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: N()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: N()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: N()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: N()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: N()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: N()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: N()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: le()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: le()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: le()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: le()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: le()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: le()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: le()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: le()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: le()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: le()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: le()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": N()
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
        "space-y": N()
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
        size: re()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...se()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...se()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...se()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...Ge()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...Ge()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...Ge()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [l, "screen", ...re()]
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
          ...re()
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
          ...re()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...re()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...re()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...re()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", n, mn, on]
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
        font: [r, Op, _p]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", gs, j, V]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [Ep, kp, t]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [j, V]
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
        tracking: [s, j, V]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [te, "none", j, V]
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
          ...N()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", j, V]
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
        list: ["disc", "decimal", "none", j, V]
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
        placeholder: L()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: L()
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
        decoration: [...k(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [te, "from-font", "auto", mn, bi, on]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: L()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [te, "auto", j, V]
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
        indent: N()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [kt, j, V]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", j, V]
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
        content: ["none", j, V]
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
        bg: Be()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: F()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: B()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, kt, j, V],
          radial: ["", j, V],
          conic: ["", kt, j, V]
        }, Ip, Ap]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: L()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: U()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: U()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: U()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: L()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: L()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: L()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: oe()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": oe()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": oe()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": oe()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": oe()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": oe()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": oe()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": oe()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": oe()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": oe()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": oe()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": oe()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": oe()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": oe()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": oe()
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
        border: [...k(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...k(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: L()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": L()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": L()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": L()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": L()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": L()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": L()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": L()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": L()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": L()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": L()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: L()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...k(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [te, j, V]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", te, mn, on]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: L()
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
          dr,
          fr
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: L()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", f, dr, fr]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": L()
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
        ring: L()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [te, on]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": L()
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
        "inset-ring": L()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", p, dr, fr]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": L()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [te, j, V]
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
        "mask-linear": [te, j, V]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": O()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": O()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": L()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": L()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": O()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": O()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": L()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": L()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": O()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": O()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": L()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": L()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": O()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": O()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": L()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": L()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": O()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": O()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": L()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": L()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": O()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": O()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": L()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": L()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": O()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": O()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": L()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": L()
      }],
      "mask-image-radial": [{
        "mask-radial": [j, V]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": O()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": O()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": L()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": L()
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
        "mask-radial-at": q()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [te, j, V]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": O()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": O()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": L()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": L()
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
        mask: Be()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: F()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: B()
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
        mask: ["none", j, V]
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
          j,
          V
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: K()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [te, j, V]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [te, j, V]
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
          m,
          dr,
          fr
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": L()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", te, j, V]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [te, j, V]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", te, j, V]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [te, j, V]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", te, j, V]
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
          j,
          V
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": K()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [te, j, V]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [te, j, V]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", te, j, V]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [te, j, V]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", te, j, V]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [te, j, V]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [te, j, V]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", te, j, V]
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
        "border-spacing": N()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": N()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": N()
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
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", j, V]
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
        duration: [te, "initial", j, V]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", R, j, V]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [te, j, V]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", _, j, V]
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
        perspective: [y, j, V]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": q()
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
        scale: h()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": h()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": h()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": h()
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
        transform: [j, V, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: q()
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
        zoom: [kt, j, V]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: L()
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
        caret: L()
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
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", j, V]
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
        "scrollbar-thumb": L()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": L()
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
        "scroll-m": N()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": N()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": N()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": N()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": N()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": N()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": N()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": N()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": N()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": N()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": N()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": N()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": N()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": N()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": N()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": N()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": N()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": N()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": N()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": N()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": N()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": N()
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
        "will-change": ["auto", "scroll", "contents", "transform", j, V]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...L()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [te, mn, on, wp]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...L()]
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
}, Mp = /* @__PURE__ */ sp(Pp);
function Ia(...e) {
  return Mp(da(e));
}
const Np = {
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
    const t = e, n = ee(() => t.to ? ca : t.href ? "a" : "button"), r = ee(() => !!t.href && !/^(mailto|tel):/.test(t.href)), s = ee(() => t.to ? { to: t.to } : r.value ? { href: t.href, target: "_blank", rel: "noopener" } : t.href ? { href: t.href } : { type: t.type });
    return (o, i) => (z(), ie(It(n.value), it(s.value, {
      class: $(Ia)($(jd)({ variante: e.variante, taille: e.taille }), t.class)
    }), {
      default: he(() => [
        vt(o.$slots, "default"),
        r.value ? (z(), ie($(Id), {
          key: 0,
          class: "h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover/btn:-translate-y-px group-hover/btn:translate-x-px"
        })) : e.fleche ? (z(), ie($(Rd), {
          key: 1,
          class: "h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
        })) : Ye("", !0)
      ]),
      _: 3
    }, 16, ["class"]));
  }
}, Vp = "h-8 px-3.5 text-[13px]", gn = {
  __name: "Bouton",
  props: {
    to: { type: [String, Object], default: null },
    variante: { type: String, default: "plein" },
    taille: { type: String, default: "md" },
    type: { type: String, default: "button" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = {
      plein: "dark:bg-white dark:text-ink dark:hover:bg-white/90",
      contour: "dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]",
      fantome: "dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white"
    }, r = ee(() => [n[t.variante] || "", t.taille === "xs" ? Vp : "", t.class].join(" "));
    return (s, o) => (z(), ie(Np, {
      to: e.to,
      variante: e.variante,
      taille: e.taille === "xs" ? "sm" : e.taille,
      type: e.type,
      class: at(r.value)
    }, {
      default: he(() => [
        vt(s.$slots, "default")
      ]),
      _: 3
    }, 8, ["to", "variante", "taille", "type", "class"]));
  }
};
function Oa(e, t) {
  return Dr() ? (qs(e, t), !0) : !1;
}
const bs = /* @__PURE__ */ new WeakMap(), jp = /* @__NO_SIDE_EFFECTS__ */ (...e) => {
  var t;
  const n = e[0], r = (t = ut()) === null || t === void 0 ? void 0 : t.proxy, s = r ?? Dr();
  if (s == null && !cl()) throw new Error("injectLocal must be called in setup");
  return s && bs.has(s) && n in bs.get(s) ? bs.get(s)[n] : Xe(...e);
}, Fp = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
const $p = (e) => typeof e < "u", Dp = (e) => e != null, Bp = Object.prototype.toString, Lp = (e) => Bp.call(e) === "[object Object]", vs = () => {
};
function zp(e, t = !1, n = "Timeout") {
  return new Promise((r, s) => {
    t ? setTimeout(s, e, n) : setTimeout(r, e);
  });
}
function Ta(e) {
  return e;
}
function vi(e) {
  return e.endsWith("rem") ? Number.parseFloat(e) * 16 : Number.parseFloat(e);
}
function vr(e) {
  return Array.isArray(e) ? e : [e];
}
function qp(e, t, n) {
  return Ue(e, t, {
    ...n,
    immediate: !0
  });
}
function Up(e, t, n) {
  return Ue(e, t, {
    ...n,
    once: !0
  });
}
const tr = Fp ? window : void 0;
function wn(e) {
  var t;
  const n = Ce(e);
  return (t = n == null ? void 0 : n.$el) !== null && t !== void 0 ? t : n;
}
function Gp(...e) {
  const t = (r, s, o, i) => (r.addEventListener(s, o, i), () => r.removeEventListener(s, o, i)), n = ee(() => {
    const r = vr(Ce(e[0])).filter((s) => s != null);
    return r.every((s) => typeof s != "string") ? r : void 0;
  });
  return qp(() => {
    var r, s;
    return [
      (r = (s = n.value) === null || s === void 0 ? void 0 : s.map((o) => wn(o))) !== null && r !== void 0 ? r : [tr].filter((o) => o != null),
      vr(Ce(n.value ? e[1] : e[0])),
      vr($(n.value ? e[2] : e[1])),
      Ce(n.value ? e[3] : e[2])
    ];
  }, ([r, s, o, i], l, a) => {
    if (!(r != null && r.length) || !(s != null && s.length) || !(o != null && o.length)) return;
    const u = Lp(i) ? { ...i } : i, c = r.flatMap((f) => s.flatMap((p) => o.map((m) => t(f, p, m, u))));
    a(() => {
      c.forEach((f) => f());
    });
  }, { flush: "post" });
}
// @__NO_SIDE_EFFECTS__
function Hp() {
  const e = /* @__PURE__ */ lt(!1), t = ut();
  return t && fn(() => {
    e.value = !0;
  }, t), e;
}
// @__NO_SIDE_EFFECTS__
function Pa(e) {
  const t = /* @__PURE__ */ Hp();
  return ee(() => (t.value, !!e()));
}
const Wp = Symbol("vueuse-ssr-width");
// @__NO_SIDE_EFFECTS__
function Kp() {
  const e = cl() ? /* @__PURE__ */ jp(Wp, null) : null;
  return typeof e == "number" ? e : void 0;
}
function Qp(e, t = {}) {
  const { window: n = tr, ssrWidth: r = /* @__PURE__ */ Kp() } = t, s = /* @__PURE__ */ Pa(() => n && "matchMedia" in n && typeof n.matchMedia == "function"), o = /* @__PURE__ */ lt(typeof r == "number"), i = /* @__PURE__ */ lt(), l = /* @__PURE__ */ lt(!1), a = (u) => {
    l.value = u.matches;
  };
  return ul(() => {
    if (o.value) {
      o.value = !s.value;
      const u = Ce(e).split(",");
      l.value = u.some((c) => {
        const f = c.includes("not all"), p = c.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), m = c.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/);
        let x = !!(p || m);
        return p && x && (x = r >= vi(p[1])), m && x && (x = r <= vi(m[1])), f ? !x : x;
      });
      return;
    }
    s.value && (i.value = n.matchMedia(Ce(e)), l.value = i.value.matches);
  }), Gp(i, "change", a, { passive: !0 }), ee(() => l.value);
}
function Jp(e) {
  return JSON.parse(JSON.stringify(e));
}
function Yp(e, t, n = {}) {
  const { root: r, rootMargin: s, threshold: o = 0, window: i = tr, immediate: l = !0 } = n, a = /* @__PURE__ */ Pa(() => i && "IntersectionObserver" in i), u = ee(() => {
    const x = Ce(e);
    return vr(x).map(wn).filter(Dp);
  });
  let c = vs;
  const f = /* @__PURE__ */ lt(l), p = a.value ? Ue(() => [
    u.value,
    wn(r),
    Ce(s),
    f.value
  ], ([x, y, S]) => {
    if (c(), !f.value || !x.length) return;
    const R = new IntersectionObserver(t, {
      root: wn(y),
      rootMargin: S,
      threshold: o
    });
    x.forEach((_) => _ && R.observe(_)), c = () => {
      R.disconnect(), c = vs;
    };
  }, {
    immediate: l,
    flush: "post"
  }) : vs, m = () => {
    c(), p(), f.value = !1;
  };
  return Oa(m), {
    isSupported: a,
    isActive: f,
    pause() {
      c(), f.value = !1;
    },
    resume() {
      f.value = !0;
    },
    stop: m
  };
}
function Xp(e, t = {}) {
  const { window: n = tr, scrollTarget: r, threshold: s = 0, rootMargin: o, once: i = !1, initialValue: l = !1 } = t, a = /* @__PURE__ */ lt(l), u = Yp(e, (c) => {
    let f = a.value, p = 0;
    for (const m of c) m.time >= p && (p = m.time, f = m.isIntersecting);
    a.value = f, i && Up(a, () => {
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
const Zp = /* @__PURE__ */ Object.assign({}, { linear: Ta }, {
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
function eh([e, t, n, r]) {
  const s = (c, f) => 1 - 3 * f + 3 * c, o = (c, f) => 3 * f - 6 * c, i = (c) => 3 * c, l = (c, f, p) => ((s(f, p) * c + o(f, p)) * c + i(f)) * c, a = (c, f, p) => 3 * s(f, p) * c * c + 2 * o(f, p) * c + i(f), u = (c) => {
    let f = c;
    for (let p = 0; p < 4; ++p) {
      const m = a(f, e, n);
      if (m === 0) return f;
      const x = l(f, e, n) - c;
      f -= x / m;
    }
    return f;
  };
  return (c) => e === t && n === r ? c : l(u(c), t, r);
}
function yi(e, t, n) {
  return e + n * (t - e);
}
function th(e, t, n) {
  const r = Ce(e), s = Ce(t);
  if (typeof r == "number" && typeof s == "number") return yi(r, s, n);
  if (Array.isArray(r) && Array.isArray(s)) return r.map((o, i) => yi(o, Ce(s[i]), n));
  throw new TypeError("Unknown transition type, specify an interpolation function.");
}
function xi(e) {
  var t;
  return typeof e == "function" ? e : (t = Ce(e)) !== null && t !== void 0 ? t : Ta;
}
function nh(e, t, n, r = {}) {
  var s;
  const { window: o = tr } = r, i = Ce(t), l = Ce(n), a = (s = Ce(r.duration)) !== null && s !== void 0 ? s : 1e3, u = Date.now(), c = Date.now() + a, f = typeof r.interpolation == "function" ? r.interpolation : th, p = typeof r.easing < "u" ? xi(r.easing) : xi(r.transition), m = typeof p == "function" ? p : eh(p);
  return new Promise((x) => {
    e.value = i;
    const y = () => {
      var S;
      if (!((S = r.abort) === null || S === void 0) && S.call(r)) {
        x();
        return;
      }
      const R = Date.now(), _ = m((R - u) / a);
      e.value = f(i, l, _), R < c ? o == null || o.requestAnimationFrame(y) : (e.value = l, x());
    };
    y();
  });
}
function rh(e, t = {}) {
  let n = 0;
  const r = () => {
    const o = Ce(e);
    return typeof t.interpolation > "u" && Array.isArray(o) ? o.map(Ce) : o;
  }, s = /* @__PURE__ */ lt(r());
  return Ue(r, async (o) => {
    var i, l;
    if (Ce(t.disabled)) return;
    const a = ++n;
    t.delay && await zp(Ce(t.delay)), a === n && ((i = t.onStarted) === null || i === void 0 || i.call(t), await nh(s, s.value, o, {
      ...t,
      abort: () => {
        var u;
        return a !== n || ((u = t.abort) === null || u === void 0 ? void 0 : u.call(t));
      }
    }), (l = t.onFinished) === null || l === void 0 || l.call(t));
  }, { deep: !0 }), Ue(() => Ce(t.disabled), (o) => {
    o && (n++, s.value = r());
  }), Oa(() => {
    n++;
  }), ee(() => Ce(t.disabled) ? r() : s.value);
}
// @__NO_SIDE_EFFECTS__
function oo(e, t, n, r = {}) {
  var s, o;
  const { clone: i = !1, passive: l = !1, eventName: a, deep: u = !1, defaultValue: c, shouldEmit: f } = r, p = ut(), m = n || (p == null ? void 0 : p.emit) || (p == null || (s = p.$emit) === null || s === void 0 ? void 0 : s.bind(p)) || (p == null || (o = p.proxy) === null || o === void 0 || (o = o.$emit) === null || o === void 0 ? void 0 : o.bind(p == null ? void 0 : p.proxy));
  let x = a;
  t || (t = "modelValue"), x = x || `update:${t.toString()}`;
  const y = (_) => i ? typeof i == "function" ? i(_) : Jp(_) : _, S = () => $p(e[t]) ? y(e[t]) : c, R = (_) => {
    f ? f(_) && m(x, _) : m(x, _);
  };
  if (l) {
    const _ = S(), b = /* @__PURE__ */ me(_);
    let E = !1;
    return Ue(() => e[t], (q) => {
      E || (E = !0, b.value = y(q), Zn(() => E = !1));
    }), Ue(b, (q) => {
      !E && (q !== e[t] || u) && R(q);
    }, { deep: u }), b;
  } else return ee({
    get() {
      return S();
    },
    set(_) {
      R(_);
    }
  });
}
function sh() {
  return Qp("(prefers-reduced-motion: reduce)");
}
const oh = typeof navigator < "u" && navigator.webdriver === !0;
let ih = !0;
function Ma({ ouverture: e = !1 } = {}) {
  const t = sh(), n = oh || e && ih;
  return ee(() => !n && !t.value);
}
const lh = {
  __name: "NumberTicker",
  props: {
    value: { type: Number, required: !0 },
    decimalPlaces: { type: Number, default: 0 },
    duration: { type: Number, default: 1400 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ me(null), r = Xp(n), s = Ma(), o = /* @__PURE__ */ me(0), i = rh(o, { duration: t.duration, transition: Zp.easeOutCubic });
    Ue(r, (a) => {
      a && (o.value = t.value);
    }, { immediate: !0 });
    const l = ee(() => new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: t.decimalPlaces,
      maximumFractionDigits: t.decimalPlaces
    }).format(s.value ? i.value : t.value));
    return (a, u) => (z(), ye("span", {
      ref_key: "el",
      ref: n,
      class: "tabular-nums"
    }, Pe(l.value), 513));
  }
}, ah = { class: "mt-1.5 text-[12px] leading-snug text-ink-muted dark:text-white/60 sm:text-[13px]" }, ch = {
  __name: "Chiffre",
  props: {
    valeur: { type: Number, required: !0 },
    libelle: { type: String, required: !0 },
    icone: { type: [Object, Function], default: null },
    ton: { type: String, default: "text-ink dark:text-white" },
    halo: { type: String, default: "rgba(0,0,0,0.05)" }
  },
  setup(e) {
    return (t, n) => (z(), ie(ua, {
      "gradient-color": e.halo,
      "gradient-size": 220,
      class: "rounded-2xl border border-line bg-white p-3.5 dark:border-white/10 dark:bg-nuit-carte sm:p-5"
    }, {
      default: he(() => [
        e.icone ? (z(), ie(It(e.icone), {
          key: 0,
          class: at(["h-4 w-4", e.ton]),
          "aria-hidden": "true"
        }, null, 8, ["class"])) : Ye("", !0),
        Z("p", {
          class: at(["mt-3 font-heading text-[28px] font-semibold leading-none tracking-titre sm:text-[34px]", e.ton])
        }, [
          ne(lh, {
            value: e.valeur,
            duration: 900
          }, null, 8, ["value"])
        ], 2),
        Z("p", ah, Pe(e.libelle), 1)
      ]),
      _: 1
    }, 8, ["gradient-color"]));
  }
}, io = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [r, s] of t)
    n[r] = s;
  return n;
}, uh = {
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
    const t = e, n = cu(), r = Ma({ ouverture: t.ouverture }), s = ee(() => {
      const a = (u) => u.flatMap((c) => Array.isArray(c.children) && typeof c.type == "symbol" ? a(c.children) : [c]);
      return n.default ? a(n.default()) : [];
    }), o = /* @__PURE__ */ me(null), i = /* @__PURE__ */ me(!1);
    let l;
    return fn(() => {
      if (!r.value || !o.value) return;
      const a = o.value.$el || o.value;
      l = new IntersectionObserver(([u]) => {
        u.isIntersecting && (i.value = !0, l.disconnect());
      }, { threshold: 0.2 }), l.observe(a);
    }), Hn(() => l == null ? void 0 : l.disconnect()), (a, u) => (z(), ie(It(e.as), {
      ref_key: "racine",
      ref: o
    }, {
      default: he(() => [
        $(r) ? (z(!0), ye(_e, { key: 1 }, Kt(s.value, (c, f) => (z(), ye("div", {
          key: f,
          class: at(["apparition", { "est-visible": i.value }]),
          style: tn({ "--duree": `${e.duration}s`, "--delai": `${e.delay * f}s`, "--flou": e.blur, "--decalage": `${e.yOffset}px` })
        }, [
          (z(), ie(It(c)))
        ], 6))), 128)) : (z(!0), ye(_e, { key: 0 }, Kt(s.value, (c, f) => (z(), ie(It(c), { key: f }))), 128))
      ]),
      _: 1
    }, 512));
  }
}, fh = /* @__PURE__ */ io(uh, [["__scopeId", "data-v-8d14f0df"]]), dh = {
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
    return (t, n) => (z(), ye("div", {
      class: at(["trame pointer-events-none absolute", e.sombre ? "trame--sombre" : ""]),
      style: tn({ "--foyer": e.foyer, "--etendue": e.etendue }),
      "aria-hidden": "true"
    }, null, 6));
  }
}, wi = /* @__PURE__ */ io(dh, [["__scopeId", "data-v-d11f63b3"]]), ph = { class: "relative" }, hh = { class: "relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" }, mh = {
  key: 0,
  class: "chapeau dark:text-white/60"
}, gh = { class: "adm-page-title mt-2 text-balance font-heading text-[34px] font-semibold leading-[1.02] tracking-display text-ink dark:text-white sm:text-[44px]" }, bh = { class: "text-ink-muted dark:text-white/45" }, vh = {
  key: 1,
  class: "mt-3 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-soft dark:text-white/65"
}, yh = {
  key: 0,
  class: "flex shrink-0 flex-wrap gap-2"
}, xh = {
  __name: "EnTete",
  props: {
    chapeau: { type: String, default: "" },
    titre: { type: String, required: !0 },
    suite: { type: String, default: "" },
    texte: { type: String, default: "" }
  },
  setup(e) {
    return (t, n) => (z(), ye("header", ph, [
      ne(wi, {
        class: "-inset-x-10 -top-10 h-[320px] dark:hidden",
        foyer: "15% 0%",
        etendue: "80% 70%"
      }),
      ne(wi, {
        sombre: "",
        class: "-inset-x-10 -top-10 hidden h-[320px] dark:block",
        foyer: "15% 0%",
        etendue: "80% 70%"
      }),
      Z("div", hh, [
        ne(fh, { delay: 0.08 }, {
          default: he(() => [
            e.chapeau ? (z(), ye("p", mh, Pe(e.chapeau), 1)) : Ye("", !0),
            Z("h1", gh, [
              tt(Pe(e.titre), 1),
              e.suite ? (z(), ye(_e, { key: 0 }, [
                n[0] || (n[0] = tt(Pe(" "), -1)),
                Z("span", bh, Pe(e.suite), 1)
              ], 64)) : Ye("", !0)
            ]),
            e.texte ? (z(), ye("p", vh, Pe(e.texte), 1)) : Ye("", !0)
          ]),
          _: 1
        }),
        t.$slots.default ? (z(), ye("div", yh, [
          vt(t.$slots, "default")
        ])) : Ye("", !0)
      ])
    ]));
  }
}, pr = {
  __name: "Pastille",
  props: {
    ton: { type: String, default: "neutre" },
    class: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = {
      neutre: "border-black/[0.08] bg-paper text-ink-soft dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70",
      encre: "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink",
      alerte: "border-amber-ink/20 bg-amber-soft text-amber-ink dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200"
    };
    return (r, s) => (z(), ye("span", {
      class: at($(Ia)("inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium", n[e.ton], t.class))
    }, [
      vt(r.$slots, "default")
    ], 2));
  }
}, wh = { class: "relative block sm:w-72" }, _h = { class: "sr-only" }, kh = ["id", "placeholder"], Sh = {
  __name: "Recherche",
  props: /* @__PURE__ */ wl({
    etiquette: { type: String, required: !0 },
    indication: { type: String, required: !0 },
    id: { type: String, default: void 0 }
  }, {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = Al(e, "modelValue");
    return (n, r) => (z(), ye("label", wh, [
      Z("span", _h, Pe(e.etiquette), 1),
      ne($(Pd), {
        class: "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60",
        "aria-hidden": "true"
      }),
      al(Z("input", {
        id: e.id,
        "onUpdate:modelValue": r[0] || (r[0] = (s) => t.value = s),
        type: "search",
        placeholder: e.indication,
        class: "h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-[14px] text-ink shadow-pill outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:shadow-none dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
      }, null, 8, kh), [
        [Jl, t.value]
      ])
    ]));
  }
};
function _i(e) {
  return typeof e == "string" ? `'${e}'` : new Ch().serialize(e);
}
const Ah = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", hr = /* @__PURE__ */ function() {
  const e = /* @__PURE__ */ new Uint8Array(128);
  for (let t = 0; t < 69; t++) e[Ah.charCodeAt(t)] = t + 1;
  for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
  return e;
}();
function ys(e, t) {
  if (e === t) return 0;
  const n = Math.min(e.length, t.length);
  let r = 0;
  for (let s = 0; s < n; s++) {
    const o = e.charCodeAt(s), i = t.charCodeAt(s);
    if (o === i) continue;
    const l = o < 128 && hr[o] ? hr[o] : o + 128, a = i < 128 && hr[i] ? hr[i] : i + 128;
    if (l !== a) return l < a ? -1 : 1;
    r === 0 && (r = o > i ? -1 : 1);
  }
  return e.length !== t.length ? e.length < t.length ? -1 : 1 : r;
}
const Ch = /* @__PURE__ */ function() {
  var t;
  class e {
    constructor() {
      ho(this, t, /* @__PURE__ */ new Map());
    }
    compare(r, s) {
      const o = typeof r, i = typeof s;
      return o === "string" && i === "string" ? ys(r, s) : o === "number" && i === "number" ? r - s : ys(this.serialize(r, !0), this.serialize(s, !0));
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
      const l = Object.keys(r).sort(ys);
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
      let s = En(this, t).get(r);
      return s === void 0 && (En(this, t).set(r, `#${En(this, t).size}`), s = this.serializeObject(r), En(this, t).set(r, s)), s;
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
function Tr(e, t) {
  return e === t || _i(e) === _i(t);
}
const Eh = "2.12.0";
function Rh(e, t) {
  return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function Ih(e, t) {
  return [(s) => {
    const o = Xe(t, s);
    if (o || o === null) return o;
    throw new Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
  }, (s) => (Yt(t, s), s)];
}
function Oh(e, t, n) {
  const r = Symbol.for(`reka-ui@${e}:${Rh(t, n)}`);
  return Ih(t, r);
}
function lo(e, t) {
  return Oh(Eh, e, t);
}
function ao(e) {
  return typeof e == "string" && !e.includes("-");
}
function Th(e, t, n) {
  return !n && t !== "template" && ao(t) ? e || void 0 : e;
}
const Ph = [
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "option",
  "optgroup"
];
function Na(e, t) {
  const n = t.disabled;
  return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && ao(e) && e !== "template" && !Ph.includes(e) ? "true" : void 0;
}
function ki() {
  let e = document.activeElement;
  if (e == null) return null;
  for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null; ) e = e.shadowRoot.activeElement;
  return e;
}
function Mh(e) {
  return e == null;
}
function Va(e, t) {
  return Mh(e) ? !1 : Array.isArray(e) ? e.some((n) => Tr(n, t)) : Tr(e, t);
}
function ja(e) {
  return e ? e.flatMap((t) => t.type === _e ? ja(t.children) : [t]) : [];
}
const [Fa] = /* @__PURE__ */ lo("ConfigProvider"), Nh = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
function $a(e) {
  const t = Fa({ dir: /* @__PURE__ */ me("ltr") });
  return ee(() => {
    var n;
    return (e == null ? void 0 : e.value) || ((n = t.dir) == null ? void 0 : n.value) || "ltr";
  });
}
function Da(e) {
  return ee(() => {
    var t;
    return Ce(e) ? !!((t = wn(e)) != null && t.closest("form")) : !0;
  });
}
function Ba(e) {
  var t;
  if (e && "$el" in e && ["#text", "#comment"].includes((t = e.$el) == null ? void 0 : t.nodeName)) {
    let n = e.$.subTree;
    for (; n.component; ) n = n.component.subTree;
    const r = e.$el.nextElementSibling;
    return n.anchor && r && r.compareDocumentPosition(n.anchor) & 4 ? r : void 0;
  }
  return wn(e);
}
function Yr() {
  const e = ut(), t = /* @__PURE__ */ me(), n = ee(() => r());
  Hr(() => {
    n.value !== r() && Pc(t);
  });
  function r() {
    return Ba(t.value);
  }
  if (!Nh) return {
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
    for (const m in f) if (a[p++] !== m) return !1;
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
        let m = o;
        for (const x in p) {
          a.push(x), m === o && (m = Object.defineProperties({}, Object.getOwnPropertyDescriptors(o)));
          const y = Object.getOwnPropertyDescriptor(o, x);
          Object.defineProperty(m, x, {
            enumerable: !0,
            configurable: !0,
            get: () => {
              var _, b;
              const S = t.value, R = S instanceof Element || (_ = S == null ? void 0 : S.$) == null ? void 0 : _.exposed;
              return R && x in R ? R[x] : (b = y == null ? void 0 : y.get) == null ? void 0 : b.call(y);
            }
          });
        }
        e.exposed = m, i = f, l = p;
      }
    }
  }
  return {
    forwardRef: c,
    currentRef: t,
    currentElement: n
  };
}
function La() {
  var t, n;
  const e = (n = (t = ut()) == null ? void 0 : t.vnode) == null ? void 0 : n.scopeId;
  return e ? { [e]: "" } : {};
}
const xs = Symbol.for("reka-ui:agent"), _n = globalThis[xs] || (globalThis[xs] = {});
function za(e, t, n, r, s) {
  var o;
  (o = _n.root) == null || o.call(_n, e, t, n, r, s);
}
function Vh(e, t, n, r) {
  var s;
  (s = _n.item) == null || s.call(_n, e, t, n, r);
}
function jh(e, t = "reka") {
  const n = Fa({ useId: void 0 }), r = n.useId ? n.useId() : Xc();
  return t ? `${t}-${r}` : r;
}
function qa(e, t) {
  if (!t.default) return null;
  const n = ja(t.default()), r = n.findIndex((a) => a.type !== ot);
  if (r === -1) return n;
  const s = n[r], o = s.props ? it(e, s.props) : e;
  o !== e && delete o.ref;
  const i = dn({
    ...s,
    props: {}
  }, o);
  i.props.disabled === !1 && ao(i.type) && (i.props.disabled = void 0);
  const l = Na(i.type, i.props);
  return l && (i.props["aria-disabled"] = l), n.length === 1 ? i : (n[r] = i, n);
}
const Si = /* @__PURE__ */ Ze({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup() {
    const { attrs: e, slots: t } = ut();
    return () => qa(e, t);
  }
}), Fh = [
  "area",
  "img",
  "input"
];
function js(e) {
  return !!e && typeof e == "object" && (!!e.template || js(e.extends) || Array.isArray(e.mixins) && e.mixins.some(js));
}
function $h(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((n) => typeof n == "function") ? !0 : js(t);
}
const Dh = /^[a-z][\w.-]*$/i, Bh = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, Lh = /[_.]/;
function zh(e) {
  return !Dh.test(e) || Bh.test(e) ? !1 : e.includes("-") || !Lh.test(e);
}
function qh(e) {
  return typeof e == "string" ? !zh(e) : $h(e);
}
const pn = /* @__PURE__ */ Ze({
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
    const { attrs: t, slots: n } = ut(), r = /* @__PURE__ */ ce(e), s = r.asChild ? "template" : r.as;
    return typeof s == "string" && Fh.includes(s) ? () => Zt(s, t) : s !== "template" ? () => {
      const i = qh(r.as) ? "div" : r.as, l = Na(i, t);
      return Zt(i, l ? {
        ...t,
        "aria-disabled": l
      } : t, { default: n.default });
    } : () => qa(t, n);
  }
});
function Fs() {
  const e = /* @__PURE__ */ me(), t = ee(() => Ba(e.value));
  return {
    primitiveElement: e,
    currentElement: t
  };
}
function Uh({ type: e, defaultValue: t, modelValue: n }) {
  const r = n || t;
  return n !== void 0 || t !== void 0 ? Array.isArray(r) ? "multiple" : "single" : e ?? "single";
}
function Gh({ type: e, defaultValue: t, modelValue: n }) {
  return e || Uh({
    type: e,
    defaultValue: t,
    modelValue: n
  });
}
function Hh({ type: e, defaultValue: t }) {
  return t !== void 0 ? t : e === "single" ? void 0 : [];
}
function Wh(e, t) {
  const n = ee(() => Gh(e)), r = /* @__PURE__ */ oo(e, "modelValue", t, {
    defaultValue: Hh(e),
    passive: e.modelValue === void 0,
    deep: !0
  });
  function s(i) {
    if (n.value === "single") r.value = Tr(i, r.value) ? void 0 : i;
    else {
      const l = Array.isArray(r.value) ? [...r.value || []] : [r.value].filter(Boolean);
      if (Va(l, i)) {
        const a = l.findIndex((u) => Tr(u, i));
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
const nr = "data-reka-collection-item", Ua = `[${nr}]`, $s = "data-disabled";
function Kh(e) {
  return e.getAttribute($s) !== "";
}
function Qh(e) {
  for (let t = 0; t < e.length; t++) {
    const n = e[t];
    if (n.nodeType === 1 && (n.hasAttribute(nr) || n.querySelector(Ua))) return !0;
  }
  return !1;
}
function Jh(e) {
  for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
  return !1;
}
let Ai, mr = !1;
function Yh(e) {
  const t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
  if (t !== Ai && (Ai = t, mr = !1, t))
    try {
      const n = e.ownerDocument, r = n.createElement("div"), s = new t(() => {
      });
      s.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
      const o = s.takeRecords();
      s.disconnect(), mr = o.length === 1 && o[0].addedNodes.length === 1;
    } catch {
      mr = !1;
    }
  return mr ? t : void 0;
}
function Xh(e, t) {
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
    for (let S = 0; S < y.length; S++) {
      const R = y[S];
      if (R.type === "attributes") {
        if (R.attributeName === $s) {
          s = null;
          continue;
        }
      } else if (!Qh(R.addedNodes) && !Jh(R.removedNodes)) continue;
      u();
      return;
    }
  }
  function p(y) {
    const S = /* @__PURE__ */ ce(e.value), R = y.querySelectorAll(Ua), _ = [];
    for (let b = 0; b < R.length; b++) S.has(R[b]) && _.push(R[b]);
    if (o = _.length === S.size, o) r = _;
    else {
      const b = new Set(_);
      r = [];
      for (const E of S.keys()) b.has(E) || r.push(E);
      for (let E = 0; E < _.length; E++) r.push(_[E]);
    }
    n = r.map((b) => /* @__PURE__ */ Yn(S.get(b))), s = null;
  }
  function m() {
    const y = [];
    for (let S = 0; S < r.length; S++) Kh(r[S]) && y.push(n[S]);
    return y;
  }
  function x(y = !1) {
    const S = t.value;
    if (!S)
      return a && c(), [];
    const R = e.value.size, _ = Yh(S);
    if (!_) {
      a && c(), p(S);
      const b = y ? n : m();
      return u(), b;
    }
    if (a !== S || l !== _)
      c(), l !== _ && (i = new _(f), l = _), i.observe(S, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [nr, $s]
      }), a = S;
    else {
      const b = i.takeRecords();
      b.length && f(b);
    }
    return (!n || n.length !== R) && p(S), y ? n.slice() : o ? (s ?? (s = m())).slice() : m();
  }
  return {
    getItems: x,
    invalidate: u,
    reset: c
  };
}
function Ga() {
  const e = /* @__PURE__ */ me(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ me(), n = Xh(e, t), r = (u, c = !1) => {
    if (!t.value) return;
    const f = e.value.get(u);
    return f && (c || f.ref.dataset.disabled !== "") ? f : void 0;
  }, s = /* @__PURE__ */ Ze({
    name: "CollectionSlot",
    inheritAttrs: !1,
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: p, currentElement: m } = Fs();
      return Ue(m, () => {
        t.value = m.value, n.reset();
      }), Hn(() => {
        t.value === m.value && (t.value = void 0, n.reset());
      }), () => Zt(Si, {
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
    function m() {
      const x = u.value ?? void 0;
      x !== f && (p(), x && (f = As(x), e.value.set(f, {
        ref: x,
        get value() {
          return c();
        }
      }), n.invalidate()));
    }
    fn(m), Hr(m), Hn(p);
  }
  const i = /* @__PURE__ */ Ze({
    name: "CollectionItem",
    inheritAttrs: !1,
    props: { value: { validator: () => !0 } },
    setup(u, { slots: c, attrs: f }) {
      const { primitiveElement: p, currentElement: m } = Fs();
      return ul((x) => {
        if (m.value) {
          const y = As(m.value);
          e.value.set(y, {
            ref: m.value,
            value: u.value
          }), n.invalidate(), x(() => {
            e.value.delete(y), n.invalidate();
          });
        }
      }), () => Zt(Si, {
        ...f,
        [nr]: "",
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
function Ha(e) {
  return Xe(`${e}CollectionProvider`) ?? Ga();
}
function Zh(e, t = () => {
}, n = {}) {
  Ha(n.key ?? "").registerItem(e, t);
}
function em(e = {}) {
  const { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`;
  let s;
  if (n) {
    s = Ga(), Yt(r, s);
    const { order: f } = s;
    qs(f.reset);
  } else s = Ha(t);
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
const Ci = /* @__PURE__ */ new Set();
var tm = class {
  constructor(e, t) {
    wt(this, "strong");
    wt(this, "weak");
    /** The raw current key (single) or key set (multiple). */
    wt(this, "current");
    /** Tracked by readers that hold no cell. */
    wt(this, "currentRef");
    wt(this, "activeRef");
    /** Watches the source on first use (see `createKeyedSelector`). */
    wt(this, "pending");
    /** `true` while `update` runs, and the source a call made meanwhile asked for. */
    wt(this, "updating", !1);
    wt(this, "queued");
    this.multiple = e, arguments.length > 1 && this.start(t);
  }
  start(e) {
    this.current = e, this.currentRef = /* @__PURE__ */ lt(e), this.activeRef = /* @__PURE__ */ lt(this.isActive(e));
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
      ref: /* @__PURE__ */ lt(this.matches(this.current, e)),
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
      const n = t ?? Ci, r = e ?? Ci;
      for (const s of n) r.has(s) || this.flip(s, !1);
      for (const s of r) n.has(s) || this.flip(s, !0);
    } else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
    this.currentRef.value = e, this.activeRef.value = this.isActive(e);
  }
};
function nm(e) {
  return rm(new tm(!1), e);
}
function rm(e, t, n) {
  const r = Dr();
  return e.pending = () => {
    let s = !1;
    const o = () => Ue(t, (i) => {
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
var sm = class {
  constructor(e) {
    wt(this, "key");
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
}, om = /* @__PURE__ */ Ze({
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
    return (r, s) => (z(), ie($(pn), {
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
      default: he(() => [vt(r.$slots, "default")]),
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
}), im = om, lm = /* @__PURE__ */ Ze({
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
    const t = e, { primitiveElement: n, currentElement: r } = Fs(), s = ee(() => t.checked ?? t.value);
    return Ue(s, (o, i) => {
      if (!r.value) return;
      const l = r.value, a = window.HTMLInputElement.prototype, u = t.checked === void 0 ? "value" : "checked", f = Object.getOwnPropertyDescriptor(a, u).set;
      if (f && o !== i) {
        const p = new Event("input", { bubbles: !0 }), m = new Event("change", { bubbles: !0 });
        f.call(l, o ?? ""), l.dispatchEvent(p), l.dispatchEvent(m);
      }
    }, { flush: "post" }), (o, i) => (z(), ie(im, it({
      ref_key: "primitiveElement",
      ref: n
    }, {
      ...t,
      ...o.$attrs
    }, { as: "input" }), null, 16));
  }
}), Ei = lm, am = /* @__PURE__ */ Ze({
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
    return (s, o) => (z(), ye(_e, null, [Ye(" We render single input if it's required "), n.value ? (z(), ie(Ei, it({ key: e.name }, {
      ...t,
      ...s.$attrs
    }, {
      name: e.name,
      value: e.value
    }), null, 16, ["name", "value"])) : (z(!0), ye(_e, { key: 1 }, Kt(r.value, (i) => (z(), ie(Ei, it({ key: i.name }, { ref_for: !0 }, {
      ...t,
      ...s.$attrs
    }, {
      name: i.name,
      value: i.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
}), Wa = am;
const cm = "rovingFocusGroup.onEntryFocus", um = {
  bubbles: !1,
  cancelable: !0
}, fm = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function dm(e, t) {
  return t !== "rtl" ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
function pm(e, t, n) {
  const r = dm(e.key, n);
  if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r)))
    return fm[r];
}
function Ka(e, t = !1) {
  const n = ki();
  for (const r of e)
    if (r === n || (r.focus({ preventScroll: t }), ki() !== n)) return;
}
function hm(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
const [mm, gm] = /* @__PURE__ */ lo("RovingFocusGroup"), Ds = Symbol("RovingFocusGroupNoActiveItem");
function bm(e) {
  Yt(Ds, e);
}
var vm = /* @__PURE__ */ Ze({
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
    const r = e, s = n, { loop: o, orientation: i, dir: l } = /* @__PURE__ */ tl(r), a = $a(l), u = /* @__PURE__ */ oo(r, "currentTabStopId", s, {
      defaultValue: r.defaultCurrentTabStopId,
      passive: r.currentTabStopId === void 0
    }), c = /* @__PURE__ */ me(!1), f = /* @__PURE__ */ me(!1), p = /* @__PURE__ */ me(0), { getItems: m, CollectionSlot: x } = em({ isProvider: !0 });
    function y(b) {
      const E = !f.value;
      if (b.currentTarget && b.target === b.currentTarget && E && !c.value) {
        const q = new CustomEvent(cm, um);
        if (b.currentTarget.dispatchEvent(q), s("entryFocus", q), !q.defaultPrevented) {
          const Q = m().map((Se) => Se.ref).filter((Se) => Se.dataset.disabled !== ""), X = Q.find((Se) => Se.getAttribute("data-active") === ""), N = Q.find((Se) => Se.getAttribute("data-highlighted") === ""), xe = Q.find((Se) => Se.id === u.value), Me = [
            X,
            N,
            xe,
            ...Q
          ].filter(Boolean);
          Ka(Me, r.preventScrollOnEntryFocus);
        }
      }
      f.value = !1;
    }
    function S() {
      setTimeout(() => {
        f.value = !1;
      }, 1);
    }
    t({ getItems: m });
    const R = Xe(Ds, void 0);
    Yt(Ds, void 0);
    let _;
    return gm({
      loop: o,
      dir: a,
      orientation: i,
      currentTabStopId: u,
      tabStop: nm(() => u.value),
      getItems: m,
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
      claimPreMountTabStop: (b, E) => !E && !(R != null && R()) ? !1 : (_ ?? (_ = b), _ === b)
    }), (b, E) => (z(), ie($(x), null, {
      default: he(() => [ne($(pn), {
        tabindex: c.value || p.value === 0 ? -1 : 0,
        "data-orientation": $(i),
        as: e.as,
        "as-child": e.asChild,
        dir: $(a),
        style: { outline: "none" },
        onMousedown: E[0] || (E[0] = (q) => f.value = !0),
        onMouseup: S,
        onFocus: y,
        onBlur: E[1] || (E[1] = (q) => c.value = !1)
      }, {
        default: he(() => [vt(b.$slots, "default")]),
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
}), ym = vm;
function xm(e) {
  var _;
  const t = mm(), n = jh(), r = () => {
    var b;
    return ((b = e.tabStopId) == null ? void 0 : b.call(e)) || n;
  }, s = () => {
    var b;
    return ((b = e.focusable) == null ? void 0 : b.call(e)) ?? !0;
  }, o = /* @__PURE__ */ lt(!1), i = s() && t.claimPreMountTabStop(r(), !!((_ = e.active) != null && _.call(e))), l = new sm(t.tabStop);
  qs(() => l.release());
  const a = () => l.read(r()) || i && !t.tabStop.active && !o.value;
  let u = !1;
  const c = (b) => {
    b !== u && (u = b, b ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
  };
  fn(() => {
    o.value = !0, c(s());
  }), Ue(s, (b) => {
    o.value && c(b);
  }), ml(() => c(!1));
  function f(b) {
    var q;
    if (b.defaultPrevented) return;
    if (b.key === "Tab" && b.shiftKey) {
      t.onItemShiftTab();
      return;
    }
    if (b.target !== b.currentTarget) return;
    const E = pm(b, t.orientation.value, t.dir.value);
    if (E !== void 0) {
      if (b.metaKey || b.ctrlKey || b.altKey || !((q = e.allowShiftKey) != null && q.call(e)) && b.shiftKey) return;
      b.preventDefault();
      let Q = t.getItems().map((X) => X.ref);
      if (E === "last") Q.reverse();
      else if (E === "prev" || E === "next") {
        E === "prev" && Q.reverse();
        const X = Q.indexOf(b.currentTarget);
        Q = t.loop.value ? hm(Q, X + 1) : Q.slice(X + 1);
      }
      Zn(() => Ka(Q));
    }
  }
  let p;
  const m = (b) => {
    b !== p && (p == null || p.removeEventListener("keydown", f), p = b, b == null || b.addEventListener("keydown", f));
  };
  Hn(() => m(void 0));
  const x = () => m(e.element.value ?? void 0);
  fn(x), Hr(x), Zh(e.element, () => {
    var b;
    return (b = e.value) == null ? void 0 : b.call(e);
  });
  function y(b) {
    s() ? t.onItemFocus(r()) : b.preventDefault();
  }
  function S() {
    t.onItemFocus(r());
  }
  function R(b) {
    m(b.currentTarget);
  }
  return { attrs: () => {
    var b;
    return {
      [nr]: "",
      tabindex: a() ? 0 : -1,
      "data-orientation": t.orientation.value,
      "data-active": (b = e.active) != null && b.call(e) ? "" : void 0,
      "data-disabled": s() ? void 0 : "",
      onMousedown: y,
      onFocus: S,
      onFocusin: R
    };
  } };
}
var wm = /* @__PURE__ */ Ze({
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
    const t = e, n = uu(), { forwardRef: r, currentElement: s } = Yr(), o = xm({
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
      return it(l, o.attrs());
    }
    return (l, a) => (z(), ie($(pn), it(i(), {
      ref: $(r),
      as: e.as,
      "as-child": e.asChild
    }), {
      default: he(() => [vt(l.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child"]));
  }
}), _m = wm;
const [Qa, km] = /* @__PURE__ */ lo("ToggleGroupRoot");
var Sm = /* @__PURE__ */ Ze({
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
    const n = e, r = t, { loop: s, rovingFocus: o, disabled: i, dir: l } = /* @__PURE__ */ tl(n), a = $a(l), { forwardRef: u, currentElement: c } = Yr(), { modelValue: f, changeModelValue: p, isSingle: m } = Wh(n, r), x = Da(c), y = km({
      isSingle: m,
      modelValue: f,
      changeModelValue: p,
      dir: a,
      orientation: n.orientation,
      loop: s,
      rovingFocus: o,
      disabled: i
    });
    return za("toggle-group", y, n, c), bm(() => o.value && (f.value == null || Array.isArray(f.value) && f.value.length === 0)), (S, R) => (z(), ie(It($(o) ? $(ym) : $(pn)), {
      "as-child": "",
      orientation: $(o) ? e.orientation : void 0,
      dir: $(a),
      loop: $(o) ? $(s) : void 0
    }, {
      default: he(() => [ne($(pn), {
        ref: $(u),
        role: "group",
        "as-child": e.asChild,
        as: e.as
      }, {
        default: he(() => [vt(S.$slots, "default", { modelValue: $(f) }), $(x) && e.name ? (z(), ie(Wa, {
          key: 0,
          name: e.name,
          required: e.required,
          disabled: $(i),
          value: $(f)
        }, null, 8, [
          "name",
          "required",
          "disabled",
          "value"
        ])) : Ye("v-if", !0)]),
        _: 3
      }, 8, ["as-child", "as"])]),
      _: 3
    }, 8, [
      "orientation",
      "dir",
      "loop"
    ]));
  }
}), Am = Sm, Cm = /* @__PURE__ */ Ze({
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
    const n = e, r = t, { forwardRef: s, currentElement: o } = Yr(), i = La(), l = Qa(null), a = /* @__PURE__ */ oo(n, "modelValue", r, {
      defaultValue: n.defaultValue,
      passive: n.modelValue === void 0
    });
    function u() {
      a.value = !a.value;
    }
    l || za("toggle", a, n, o);
    const c = ee(() => a.value ? "on" : "off"), f = Da(o);
    return (p, m) => (z(), ye(_e, null, [ne($(pn), it({
      ref: $(s),
      type: e.as === "button" ? "button" : void 0,
      "as-child": n.asChild,
      as: e.as,
      "aria-pressed": $(a),
      "data-state": c.value,
      "data-disabled": e.disabled ? "" : void 0,
      disabled: $(Th)(e.disabled, n.as, n.asChild)
    }, {
      ...$(i),
      ...p.$attrs
    }, { onClick: u }), {
      default: he(() => [vt(p.$slots, "default", {
        modelValue: $(a),
        disabled: e.disabled,
        pressed: $(a),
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
    ]), $(f) && e.name && !$(l) ? (z(), ie(Wa, it({
      key: 0,
      type: "checkbox",
      name: e.name,
      value: $(a),
      checked: !!$(a),
      disabled: e.disabled,
      required: e.required
    }, $(i)), null, 16, [
      "name",
      "value",
      "checked",
      "disabled",
      "required"
    ])) : Ye("v-if", !0)], 64));
  }
}), Em = Cm, Rm = /* @__PURE__ */ Ze({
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
    const t = e, n = Qa(), r = ee(() => {
      var a;
      return ((a = n.disabled) == null ? void 0 : a.value) || t.disabled;
    }), s = ee(() => Va(n.modelValue.value, t.value)), { forwardRef: o, currentElement: i } = Yr();
    Vh(n, t, i);
    const l = La();
    return (a, u) => (z(), ie(It($(n).rovingFocus.value ? $(_m) : $(pn)), it({ "as-child": "" }, $(n).rovingFocus.value ? {
      focusable: !r.value,
      active: s.value
    } : {}), {
      default: he(() => [ne($(Em), it({
        ...$(l),
        ...t
      }, {
        ref: $(o),
        disabled: r.value,
        "model-value": s.value,
        "onUpdate:modelValue": u[0] || (u[0] = (c) => $(n).changeModelValue(e.value))
      }), {
        default: he((c) => [vt(a.$slots, "default", ac(ql(c)))]),
        _: 3
      }, 16, ["disabled", "model-value"])]),
      _: 3
    }, 16));
  }
}), Im = Rm;
const Om = {
  key: 1,
  class: "tabular-nums text-ink-muted dark:text-white/60"
}, Ri = {
  __name: "Segments",
  props: /* @__PURE__ */ wl({
    options: { type: Array, required: !0 },
    etiquette: { type: String, required: !0 }
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = Al(e, "modelValue");
    function n(r) {
      r && (t.value = r);
    }
    return (r, s) => (z(), ie($(Am), {
      type: "single",
      "model-value": t.value,
      "aria-label": e.etiquette,
      class: "inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-black/[0.07] bg-paper p-1 dark:border-white/10 dark:bg-white/[0.04]",
      "onUpdate:modelValue": n
    }, {
      default: he(() => [
        (z(!0), ye(_e, null, Kt(e.options, (o) => (z(), ie($(Im), it({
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
          default: he(() => [
            o.icone ? (z(), ie(It(o.icone), {
              key: 0,
              class: "h-3.5 w-3.5",
              "aria-hidden": "true"
            })) : Ye("", !0),
            tt(" " + Pe(o.libelle) + " ", 1),
            o.compte != null ? (z(), ye("span", Om, Pe(o.compte), 1)) : Ye("", !0)
          ]),
          _: 2
        }, 1040, ["value", "class"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "aria-label"]));
  }
}, Tm = {
  __name: "BorderBeam",
  props: {
    size: { type: Number, default: 220 },
    duration: { type: Number, default: 12 },
    borderWidth: { type: Number, default: 1.5 },
    anchor: { type: Number, default: 90 },
    colorFrom: { type: String, default: "#FF0037" },
    colorTo: { type: String, default: "#7546CC" },
    delay: { type: Number, default: 0 }
  },
  setup(e) {
    const t = e, n = ee(() => ({
      "--size": t.size,
      "--duration": `${t.duration}s`,
      "--anchor": t.anchor,
      "--border-width": t.borderWidth,
      "--color-from": t.colorFrom,
      "--color-to": t.colorTo,
      "--delay": `-${t.delay}s`
    }));
    return (r, s) => (z(), ye("div", {
      class: "border-beam",
      style: tn(n.value),
      "aria-hidden": "true"
    }, null, 4));
  }
}, Pm = /* @__PURE__ */ io(Tm, [["__scopeId", "data-v-5c4da0bf"]]), Mm = { class: "relative mx-auto max-w-[980px]" }, Nm = { class: "relative mt-8 grid grid-cols-3 gap-2 sm:gap-3" }, Vm = ["hidden"], jm = { class: "flex items-start justify-between gap-4" }, Fm = { class: "mt-1 text-[14px] text-ink-soft dark:text-white/65" }, $m = { class: "mt-6 grid gap-6 sm:grid-cols-[1fr_auto]" }, Dm = { class: "mt-2" }, Bm = ["value"], Lm = { class: "mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 dark:border-white/[0.08] sm:flex-row sm:justify-end" }, zm = { class: "relative mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" }, qm = { id: "users-role-filter" }, Um = {
  key: 1,
  class: "px-5 py-6 text-[14px] text-mod-carte dark:text-red-300"
}, Gm = {
  key: 2,
  class: "adm-empty flex flex-col items-center px-6 py-16 text-center"
}, Hm = { class: "flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-muted dark:bg-white/[0.06] dark:text-white/60" }, Wm = { class: "mt-1 max-w-xs text-[14px] text-ink-soft dark:text-white/60" }, Km = {
  key: 3,
  class: "divide-y divide-line dark:divide-white/[0.06]"
}, Qm = { class: "flex min-w-0 flex-1 items-center gap-4" }, Jm = { class: "min-w-0" }, Ym = { class: "adm-user-row__email truncate text-[15px] font-medium text-ink dark:text-white" }, Xm = { class: "mt-1.5 flex flex-wrap items-center gap-1.5" }, Zm = { class: "text-[12px] text-ink-muted dark:text-white/60" }, eg = { class: "flex flex-wrap gap-2 pl-14 sm:pl-0" }, lg = {
  __name: "UtilisateursEcran",
  props: { contexte: { type: Object, required: !0 } },
  setup(e) {
    var Be;
    const t = e, { store: n, api: r, toast: s, confirm: o, formatDate: i } = t.contexte, l = n.city, a = /* @__PURE__ */ me(l);
    (Be = r.getBranding) == null || Be.call(r).then((F) => {
      F != null && F.brand_name && (a.value = F.brand_name);
    }).catch(() => {
    });
    const u = /* @__PURE__ */ me([]), c = /* @__PURE__ */ me(!0), f = /* @__PURE__ */ me(""), p = /* @__PURE__ */ me("all"), m = /* @__PURE__ */ me(""), x = /* @__PURE__ */ me(!1), y = /* @__PURE__ */ me(""), S = /* @__PURE__ */ me("invited"), R = /* @__PURE__ */ me(!1), _ = /* @__PURE__ */ me(null), b = /* @__PURE__ */ me(null), E = /* @__PURE__ */ me(/* @__PURE__ */ new Set());
    async function q() {
      try {
        u.value = await r.getUsers(), f.value = "";
      } catch (F) {
        console.error("[admin/vue/utilisateurs]", F), f.value = F.message;
      } finally {
        c.value = !1;
      }
    }
    fn(q);
    const Q = ee(() => ({
      all: u.value.length,
      admin: u.value.filter((F) => F.role === "admin").length,
      invited: u.value.filter((F) => F.role === "invited").length,
      jamais: u.value.filter((F) => F.last_sign_in_at === null).length
    })), X = ee(() => [
      { cle: "all", valeur: Q.value.all, libelle: Q.value.all > 1 ? "personnes dans l'équipe" : "personne dans l'équipe", icone: fi, ton: "text-ink dark:text-white", halo: "rgba(0,0,0,0.05)" },
      { cle: "admin", valeur: Q.value.admin, libelle: Q.value.admin > 1 ? "admins" : "admin", icone: ur, ton: "text-ink dark:text-white", halo: "rgba(0,0,0,0.05)" },
      { cle: "jamais", valeur: Q.value.jamais, libelle: Q.value.jamais > 1 ? "invitations jamais ouvertes" : "invitation jamais ouverte", icone: Td, ton: Q.value.jamais ? "text-amber-ink dark:text-amber-200" : "text-ink dark:text-white", halo: "rgba(242,179,39,0.16)" }
    ]), N = ee(() => [
      { valeur: "all", libelle: "Tous", attrs: { "data-role": "all", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admins", icone: ur, attrs: { "data-role": "admin", class: "adm-tab" } },
      { valeur: "invited", libelle: "Contributeurs", icone: ms, attrs: { "data-role": "invited", class: "adm-tab" } }
    ]), xe = [
      { valeur: "invited", libelle: "Contributeur", icone: ms, attrs: { "data-invite-role": "invited", class: "adm-tab" } },
      { valeur: "admin", libelle: "Admin", icone: ur, attrs: { "data-invite-role": "admin", class: "adm-tab" } }
    ], Me = ee(() => {
      const F = m.value.trim().toLowerCase();
      return u.value.filter((B) => (p.value === "all" || B.role === p.value) && (!F || (B.email || "").toLowerCase().includes(F)));
    });
    function Se(F) {
      var oe, de;
      const U = (F || "?").split("@")[0].replace(/\+.*/, "").split(/[._-]+/).filter(Boolean);
      return ((((oe = U[0]) == null ? void 0 : oe[0]) || "?") + (((de = U[1]) == null ? void 0 : de[0]) || "")).toUpperCase();
    }
    const Je = (F) => Array.isArray(F.ville) ? F.ville.filter((B) => B !== "global") : [], De = (F) => F.last_sign_in_at === null;
    async function dt() {
      var F, B;
      x.value = !0, await Zn(), (F = b.value) == null || F.scrollIntoView({ behavior: "smooth", block: "nearest" }), (B = _.value) == null || B.focus();
    }
    function Ve() {
      x.value = !1, y.value = "", S.value = "invited";
    }
    function le(F) {
      const B = F.email;
      if (F.statut === "invite")
        s(`Invitation envoyée à ${B}`, "success");
      else if (F.statut === "relance") {
        if (s(`${B} n'avait jamais ouvert son accès : une nouvelle invitation vient de partir`, "success"), F.roleDemande && F.roleDemande !== F.role) {
          const U = F.role === "admin" ? "Admin" : "Contributeur";
          s(`${B} garde son rôle ${U}. Pour le changer, utilisez le bouton Promouvoir ou Rétrograder de sa ligne.`, "info");
        }
      } else F.statut === "ajoute" ? s(`${B} a maintenant accès à la structure ${l}`, "success") : s(`${B} a déjà accès à cette structure`, "info");
    }
    async function re() {
      R.value = !0;
      try {
        le(await r.inviteUser(y.value.trim(), S.value)), Ve(), await q();
      } catch (F) {
        s(F.message, "error");
      } finally {
        R.value = !1;
      }
    }
    async function se(F, B) {
      E.value = new Set(E.value).add(F);
      try {
        await B();
      } catch (oe) {
        s(oe.message, "error");
      }
      const U = new Set(E.value);
      U.delete(F), E.value = U;
    }
    function Ge(F) {
      return se(F.id, async () => {
        le(await r.inviteUser(F.email, F.role)), await q();
      });
    }
    async function L(F) {
      const B = F.role === "admin" ? "invited" : "admin", U = B === "admin" ? "Promouvoir en Admin" : "Rétrograder en Contributeur";
      await o({
        title: U,
        message: `Changer le rôle de ${F.email} en "${B}" ?`,
        confirmLabel: U,
        danger: B === "invited"
      }) && await se(F.id, async () => {
        await r.updateUserRole(F.id, B), s(`Rôle mis à jour : ${B}`, "success"), await q();
      });
    }
    return (F, B) => (z(), ye("div", Mm, [
      ne(xh, {
        chapeau: `Équipe de l'espace ${a.value}`,
        titre: "Utilisateurs.",
        suite: "L'équipe et ses droits.",
        texte: "Les contributeurs proposent des projets. Les admins gèrent aussi l'équipe, la structure et le diagnostic terrain."
      }, {
        default: he(() => [
          ne(gn, {
            id: "users-invite-btn",
            onClick: dt
          }, {
            default: he(() => [
              ne($(Md), {
                class: "h-4 w-4",
                "aria-hidden": "true"
              }),
              B[4] || (B[4] = tt(" Inviter une personne ", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["chapeau"]),
      Z("div", Nm, [
        (z(!0), ye(_e, null, Kt(X.value, (U) => (z(), ie(ch, {
          key: U.cle,
          valeur: U.valeur,
          libelle: U.libelle,
          icone: U.icone,
          ton: U.ton,
          halo: U.halo
        }, null, 8, ["valeur", "libelle", "icone", "ton", "halo"]))), 128))
      ]),
      Z("section", {
        id: "users-invite-card",
        ref_key: "carteInvitation",
        ref: b,
        hidden: !x.value,
        class: "relative mt-6 rounded-[20px] border border-line bg-white p-5 shadow-flottant dark:border-white/10 dark:bg-nuit-carte dark:shadow-none sm:p-7"
      }, [
        x.value ? (z(), ie(Pm, {
          key: 0,
          size: 260,
          duration: 9
        })) : Ye("", !0),
        Z("form", {
          id: "invite-form",
          onSubmit: vf(re, ["prevent"])
        }, [
          Z("div", jm, [
            Z("div", null, [
              B[5] || (B[5] = Z("h2", { class: "font-heading text-[22px] font-semibold tracking-titre text-ink dark:text-white" }, "Inviter une personne", -1)),
              Z("p", Fm, "Elle recevra par courriel un lien pour se connecter à l'espace " + Pe(a.value) + ".", 1)
            ]),
            ne(gn, {
              id: "invite-cancel",
              variante: "fantome",
              taille: "xs",
              class: "-mr-2 px-2.5",
              "aria-label": "Fermer l'invitation",
              onClick: Ve
            }, {
              default: he(() => [
                ne($(Nd), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                })
              ]),
              _: 1
            })
          ]),
          Z("div", $m, [
            Z("div", null, [
              B[6] || (B[6] = Z("label", {
                for: "invite-email",
                class: "text-[13px] font-medium text-ink dark:text-white"
              }, "Adresse courriel", -1)),
              al(Z("input", {
                id: "invite-email",
                ref_key: "champEmail",
                ref: _,
                "onUpdate:modelValue": B[0] || (B[0] = (U) => y.value = U),
                type: "email",
                required: "",
                autocomplete: "off",
                placeholder: "prenom.nom@mairie.fr",
                class: "mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
              }, null, 512), [
                [Jl, y.value]
              ])
            ]),
            Z("div", null, [
              B[7] || (B[7] = Z("span", { class: "text-[13px] font-medium text-ink dark:text-white" }, "Rôle", -1)),
              Z("div", Dm, [
                ne(Ri, {
                  modelValue: S.value,
                  "onUpdate:modelValue": B[1] || (B[1] = (U) => S.value = U),
                  options: xe,
                  etiquette: "Rôle de la personne invitée"
                }, null, 8, ["modelValue"])
              ]),
              Z("input", {
                id: "invite-role-value",
                type: "hidden",
                value: S.value
              }, null, 8, Bm)
            ])
          ]),
          Z("div", Lm, [
            ne(gn, {
              id: "invite-cancel-2",
              variante: "fantome",
              onClick: Ve
            }, {
              default: he(() => [...B[8] || (B[8] = [
                tt("Annuler", -1)
              ])]),
              _: 1
            }),
            ne(gn, {
              id: "invite-submit",
              type: "submit",
              disabled: R.value
            }, {
              default: he(() => [
                ne($(ui), {
                  class: "h-4 w-4",
                  "aria-hidden": "true"
                }),
                B[9] || (B[9] = tt(" Envoyer l'invitation ", -1))
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ], 32)
      ], 8, Vm),
      Z("div", zm, [
        Z("div", qm, [
          ne(Ri, {
            modelValue: p.value,
            "onUpdate:modelValue": B[2] || (B[2] = (U) => p.value = U),
            options: N.value,
            etiquette: "Filtrer par rôle"
          }, null, 8, ["modelValue", "options"])
        ]),
        ne(Sh, {
          id: "users-search",
          modelValue: m.value,
          "onUpdate:modelValue": B[3] || (B[3] = (U) => m.value = U),
          etiquette: "Rechercher une personne par son courriel",
          indication: "Rechercher par courriel"
        }, null, 8, ["modelValue"])
      ]),
      ne(ua, {
        id: "users-list-body",
        "gradient-size": 420,
        "gradient-color": "rgba(0,0,0,0.035)",
        class: "relative mt-4 rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte"
      }, {
        default: he(() => [
          c.value ? (z(), ye(_e, { key: 0 }, Kt(4, (U) => Z("div", {
            key: U,
            class: "adm-skeleton flex items-center gap-4 border-b border-line px-5 py-4 last:border-0 dark:border-white/[0.06]"
          }, [...B[10] || (B[10] = [
            Z("div", { class: "h-10 w-10 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }, null, -1),
            Z("div", { class: "flex-1 space-y-2" }, [
              Z("div", { class: "h-3.5 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" }),
              Z("div", { class: "h-3 w-1/4 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.06]" })
            ], -1)
          ])])), 64)) : f.value ? (z(), ye("p", Um, " La liste n'a pas pu se charger : " + Pe(f.value) + ". Rechargez la page pour réessayer. ", 1)) : Me.value.length === 0 ? (z(), ye("div", Gm, [
            Z("div", Hm, [
              ne($(fi), {
                class: "h-5 w-5",
                "aria-hidden": "true"
              })
            ]),
            B[11] || (B[11] = Z("p", { class: "adm-empty__title mt-4 font-heading text-[18px] font-semibold text-ink dark:text-white" }, "Aucun utilisateur", -1)),
            Z("p", Wm, Pe(u.value.length ? "Personne ne correspond à cette recherche. Changez de filtre ou effacez le texte." : "Invitez une première personne pour commencer."), 1)
          ])) : (z(), ye("ul", Km, [
            (z(!0), ye(_e, null, Kt(Me.value, (U) => (z(), ye("li", {
              key: U.id,
              class: "adm-user-row flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            }, [
              Z("div", Qm, [
                Z("div", {
                  class: at(["adm-user-row__avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-[14px] font-semibold", U.role === "admin" ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-paper text-ink-soft ring-1 ring-inset ring-black/[0.06] dark:bg-white/[0.06] dark:text-white/80 dark:ring-white/10"]),
                  "aria-hidden": "true"
                }, Pe(Se(U.email)), 3),
                Z("div", Jm, [
                  Z("p", Ym, Pe(U.email), 1),
                  Z("div", Xm, [
                    U.role === "admin" ? (z(), ie(pr, {
                      key: 0,
                      ton: "encre",
                      class: "adm-badge adm-badge--info"
                    }, {
                      default: he(() => [
                        ne($(ur), {
                          class: "h-3 w-3",
                          "aria-hidden": "true"
                        }),
                        B[12] || (B[12] = tt(" Admin ", -1))
                      ]),
                      _: 1
                    })) : (z(), ie(pr, {
                      key: 1,
                      class: "adm-badge adm-badge--neutral"
                    }, {
                      default: he(() => [
                        ne($(ms), {
                          class: "h-3 w-3",
                          "aria-hidden": "true"
                        }),
                        B[13] || (B[13] = tt(" Contributeur ", -1))
                      ]),
                      _: 1
                    })),
                    (z(!0), ye(_e, null, Kt(Je(U), (oe) => (z(), ie(pr, {
                      key: oe,
                      class: "adm-badge adm-badge--neutral"
                    }, {
                      default: he(() => [
                        tt(Pe(oe), 1)
                      ]),
                      _: 2
                    }, 1024))), 128)),
                    De(U) ? (z(), ie(pr, {
                      key: 2,
                      ton: "alerte",
                      class: "adm-badge adm-badge--warning",
                      title: "Cette personne n'a jamais ouvert le lien de son invitation"
                    }, {
                      default: he(() => [...B[14] || (B[14] = [
                        tt(" Jamais connecté ", -1)
                      ])]),
                      _: 1
                    })) : Ye("", !0),
                    Z("span", Zm, "Invité le " + Pe($(i)(U.created_at)), 1)
                  ])
                ])
              ]),
              Z("div", eg, [
                De(U) ? (z(), ie(gn, {
                  key: 0,
                  variante: "contour",
                  taille: "xs",
                  "data-action": "resend-invite",
                  "data-user-id": U.id,
                  disabled: E.value.has(U.id),
                  onClick: (oe) => Ge(U)
                }, {
                  default: he(() => [
                    ne($(ui), {
                      class: "h-3.5 w-3.5",
                      "aria-hidden": "true"
                    }),
                    B[15] || (B[15] = tt(" Renvoyer l'invitation ", -1))
                  ]),
                  _: 1
                }, 8, ["data-user-id", "disabled", "onClick"])) : Ye("", !0),
                ne(gn, {
                  variante: "contour",
                  taille: "xs",
                  "data-action": "toggle-role",
                  "data-user-id": U.id,
                  disabled: E.value.has(U.id),
                  onClick: (oe) => L(U)
                }, {
                  default: he(() => [
                    (z(), ie(It(U.role === "admin" ? $(Ed) : $(Od)), {
                      class: "h-3.5 w-3.5",
                      "aria-hidden": "true"
                    })),
                    tt(" " + Pe(U.role === "admin" ? "Rétrograder" : "Promouvoir"), 1)
                  ]),
                  _: 2
                }, 1032, ["data-user-id", "disabled", "onClick"])
              ])
            ]))), 128))
          ]))
        ]),
        _: 1
      })
    ]));
  }
};
export {
  ua as A,
  pr as B,
  Pm as C,
  lg as D,
  og as E,
  _e as F,
  sg as G,
  rg as H,
  Zt as I,
  ui as S,
  fi as U,
  Nd as X,
  xh as _,
  ye as a,
  ee as b,
  ft as c,
  ig as d,
  Z as e,
  ne as f,
  ie as g,
  $ as h,
  Kt as i,
  he as j,
  It as k,
  Ye as l,
  vt as m,
  at as n,
  z as o,
  tn as p,
  me as q,
  ng as r,
  ch as s,
  Pe as t,
  Al as u,
  tt as v,
  Ue as w,
  gn as x,
  Ri as y,
  Sh as z
};
