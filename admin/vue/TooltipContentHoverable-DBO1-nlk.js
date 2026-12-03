import { v as T, x as q, y as m, k as C, z as E, d as w, l as _, b as k, A, o as S, f as P, g as L, r as R, m as j, j as b } from "./DropdownMenuTrigger-DyWMn9cQ.js";
import { i as B, a as H } from "./DropdownMenuLabel-Curf8wbE.js";
import G from "./TooltipContentImpl-bw-nePfa.js";
function F(t, r) {
  const e = T(!1, 300);
  q(() => {
    e.value = !1;
  });
  const n = C(null), o = E();
  function a() {
    n.value = null, e.value = !1;
  }
  function l(u, i) {
    if (!i) return;
    const f = u.currentTarget, s = {
      x: u.clientX,
      y: u.clientY
    }, c = O(s, f.getBoundingClientRect()), y = I(s, c, 1), p = M(i.getBoundingClientRect()), h = X([...y, ...p]);
    n.value = h, e.value = !0;
  }
  return m((u) => {
    if (t.value && r.value) {
      const i = t.value, f = r.value, s = (y) => l(y, f), c = (y) => l(y, i);
      i.addEventListener("pointerleave", s), f.addEventListener("pointerleave", c), u(() => {
        i.removeEventListener("pointerleave", s), f.removeEventListener("pointerleave", c);
      });
    }
  }), m((u) => {
    var i;
    if (n.value) {
      const f = (c) => {
        var x, g;
        if (!n.value || !(c.target instanceof Element)) return;
        const y = c.target, p = {
          x: c.clientX,
          y: c.clientY
        }, h = ((x = t.value) == null ? void 0 : x.contains(y)) || ((g = r.value) == null ? void 0 : g.contains(y)), d = !N(p, n.value), v = !!y.closest("[data-grace-area-trigger]");
        h ? a() : (d || v) && (a(), o.trigger());
      }, s = (i = t.value) == null ? void 0 : i.ownerDocument;
      s == null || s.addEventListener("pointermove", f), u(() => s == null ? void 0 : s.removeEventListener("pointermove", f));
    }
  }), {
    isPointerInTransit: e,
    onPointerExit: o.on
  };
}
function O(t, r) {
  const e = Math.abs(r.top - t.y), n = Math.abs(r.bottom - t.y), o = Math.abs(r.right - t.x), a = Math.abs(r.left - t.x);
  switch (Math.min(e, n, o, a)) {
    case a:
      return "left";
    case o:
      return "right";
    case e:
      return "top";
    case n:
      return "bottom";
    default:
      throw new Error("unreachable");
  }
}
function I(t, r, e = 5) {
  const n = [];
  switch (r) {
    case "top":
      n.push({
        x: t.x - e,
        y: t.y + e
      }, {
        x: t.x + e,
        y: t.y + e
      });
      break;
    case "bottom":
      n.push({
        x: t.x - e,
        y: t.y - e
      }, {
        x: t.x + e,
        y: t.y - e
      });
      break;
    case "left":
      n.push({
        x: t.x + e,
        y: t.y - e
      }, {
        x: t.x + e,
        y: t.y + e
      });
      break;
    case "right":
      n.push({
        x: t.x - e,
        y: t.y - e
      }, {
        x: t.x - e,
        y: t.y + e
      });
      break;
  }
  return n;
}
function M(t) {
  const { top: r, right: e, bottom: n, left: o } = t;
  return [
    {
      x: o,
      y: r
    },
    {
      x: e,
      y: r
    },
    {
      x: e,
      y: n
    },
    {
      x: o,
      y: n
    }
  ];
}
function N(t, r) {
  const { x: e, y: n } = t;
  let o = !1;
  for (let a = 0, l = r.length - 1; a < r.length; l = a++) {
    const u = r[a].x, i = r[a].y, f = r[l].x, s = r[l].y;
    i > n != s > n && e < (f - u) * (n - i) / (s - i) + u && (o = !o);
  }
  return o;
}
function X(t) {
  const r = t.slice();
  return r.sort((e, n) => e.x < n.x ? -1 : e.x > n.x ? 1 : e.y < n.y ? -1 : e.y > n.y ? 1 : 0), Y(r);
}
function Y(t) {
  if (t.length <= 1) return t.slice();
  const r = [];
  for (let n = 0; n < t.length; n++) {
    const o = t[n];
    for (; r.length >= 2; ) {
      const a = r.at(-1), l = r[r.length - 2];
      if ((a.x - l.x) * (o.y - l.y) >= (a.y - l.y) * (o.x - l.x)) r.pop();
      else break;
    }
    r.push(o);
  }
  r.pop();
  const e = [];
  for (let n = t.length - 1; n >= 0; n--) {
    const o = t[n];
    for (; e.length >= 2; ) {
      const a = e.at(-1), l = e[e.length - 2];
      if ((a.x - l.x) * (o.y - l.y) >= (a.y - l.y) * (o.x - l.x)) e.pop();
      else break;
    }
    e.push(o);
  }
  return e.pop(), r.length === 1 && e.length === 1 && r[0].x === e[0].x && r[0].y === e[0].y ? r : r.concat(e);
}
var D = /* @__PURE__ */ w({
  __name: "TooltipContentHoverable",
  props: {
    ariaLabel: {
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
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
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
    }
  },
  setup(t) {
    const e = _(t), { forwardRef: n, currentElement: o } = k(), { trigger: a, onClose: l } = B(), u = H(), { isPointerInTransit: i, onPointerExit: f } = F(a, o);
    return u.isPointerInTransitRef = i, f(() => {
      l();
    }), A(o, "pointermove", (s) => {
      var p, h;
      const c = o.value;
      if (!c || s.pointerType === "touch") return;
      ((h = (p = c.ownerDocument).elementsFromPoint) == null ? void 0 : h.call(p, s.clientX, s.clientY).some((d) => {
        if (c.contains(d)) return !1;
        const v = d.closest("[data-grace-area-trigger]");
        return !!v && v !== a.value;
      })) && l();
    }), (s, c) => (S(), P(G, j({ ref: b(n) }, b(e)), {
      default: L(() => [R(s.$slots, "default")]),
      _: 3
    }, 16));
  }
}), J = D;
export {
  J as default
};
