import { d as c, u as i, r as m, q as l, h as n, j as u, k as o, l as s, P as p, x as y, aZ as h, W as b, a as x, b7 as C, m as g, y as k, z as M, aj as w, ak as _, al as f } from "./DropdownMenuItem-CDOjY0TN.js";
const [q, A] = /* @__PURE__ */ y("AvatarRoot");
var L = /* @__PURE__ */ c({
  __name: "AvatarRoot",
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
      default: "span"
    }
  },
  setup(e) {
    return i(), A({ imageLoadingStatus: m("idle") }), (a, t) => (l(), n(s(p), {
      "as-child": e.asChild,
      as: e.as
    }, {
      default: u(() => [o(a.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"]));
  }
}), R = L, j = /* @__PURE__ */ c({
  __name: "AvatarFallback",
  props: {
    delayMs: {
      type: Number,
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
    const a = e, t = q();
    i();
    const r = m(a.delayMs === void 0);
    return h((d) => {
      if (a.delayMs && x) {
        const v = window.setTimeout(() => {
          r.value = !0;
        }, a.delayMs);
        d(() => {
          window.clearTimeout(v);
        });
      }
    }), (d, v) => r.value && s(t).imageLoadingStatus.value !== "loaded" ? (l(), n(s(p), {
      key: 0,
      "as-child": e.asChild,
      as: e.as
    }, {
      default: u(() => [o(d.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"])) : b("v-if", !0);
  }
}), F = j;
const [$, O] = /* @__PURE__ */ y("MenuGroup");
var S = /* @__PURE__ */ c({
  __name: "MenuLabel",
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
      default: "div"
    }
  },
  setup(e) {
    const a = e, t = $({ id: "" });
    return C(t, "id"), (r, d) => (l(), n(s(p), g(a, { id: s(t).id || void 0 }), {
      default: u(() => [o(r.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
}), B = S, P = /* @__PURE__ */ c({
  __name: "DropdownMenuLabel",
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
    const a = e;
    return i(), (t, r) => (l(), n(s(B), k(M(a)), {
      default: u(() => [o(t.$slots, "default")]),
      _: 3
    }, 16));
  }
}), D = P;
/**
 * @license lucide-vue-next v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const z = w("UsersIcon", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
  ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75", key: "1da9ce" }]
]), G = {
  __name: "Avatar",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const a = e;
    return (t, r) => (l(), n(s(R), {
      class: _(s(f)("relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full", a.class))
    }, {
      default: u(() => [
        o(t.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, U = {
  __name: "AvatarFallback",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const a = e;
    return (t, r) => (l(), n(s(F), {
      class: _(s(f)("flex h-full w-full items-center justify-center rounded-full bg-muted text-xs font-medium", a.class))
    }, {
      default: u(() => [
        o(t.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
}, E = {
  __name: "DropdownMenuLabel",
  props: { class: { type: null, default: void 0 } },
  setup(e) {
    const a = e;
    return (t, r) => (l(), n(s(D), {
      class: _(s(f)("px-2 py-1.5 text-sm font-semibold", a.class))
    }, {
      default: u(() => [
        o(t.$slots, "default")
      ]),
      _: 3
    }, 8, ["class"]));
  }
};
export {
  z as U,
  G as _,
  U as a,
  E as b
};
