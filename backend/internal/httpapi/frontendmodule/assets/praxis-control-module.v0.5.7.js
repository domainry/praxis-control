var Dx = (n) => {
  throw TypeError(n);
};
var Tx = (n, l, r) => l.has(n) || Dx("Cannot " + r);
var Nt = (n, l, r) => (Tx(n, l, "read from private field"), r ? r.call(n) : l.get(n)), Ax = (n, l, r) => l.has(n) ? Dx("Cannot add the same private member more than once") : l instanceof WeakSet ? l.add(n) : l.set(n, r), mf = (n, l, r, o) => (Tx(n, l, "write to private field"), o ? o.call(n, r) : l.set(n, r), r);
function sC(n, l) {
  for (var r = 0; r < l.length; r++) {
    const o = l[r];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const u in o)
        if (u !== "default" && !(u in n)) {
          const f = Object.getOwnPropertyDescriptor(o, u);
          f && Object.defineProperty(n, u, f.get ? f : {
            enumerable: !0,
            get: () => o[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function cC(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var hf = { exports: {} }, Kr = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ox;
function uC() {
  if (Ox) return Kr;
  Ox = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function r(o, u, f) {
    var p = null;
    if (f !== void 0 && (p = "" + f), u.key !== void 0 && (p = "" + u.key), "key" in u) {
      f = {};
      for (var g in u)
        g !== "key" && (f[g] = u[g]);
    } else f = u;
    return u = f.ref, {
      $$typeof: n,
      type: o,
      key: p,
      ref: u !== void 0 ? u : null,
      props: f
    };
  }
  return Kr.Fragment = l, Kr.jsx = r, Kr.jsxs = r, Kr;
}
var Nx;
function dC() {
  return Nx || (Nx = 1, hf.exports = uC()), hf.exports;
}
var d = dC(), vf = { exports: {} }, Jr = {}, xf = { exports: {} }, yf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Mx;
function fC() {
  return Mx || (Mx = 1, (function(n) {
    function l(Q, ee) {
      var K = Q.length;
      Q.push(ee);
      e: for (; 0 < K; ) {
        var oe = K - 1 >>> 1, q = Q[oe];
        if (0 < u(q, ee))
          Q[oe] = ee, Q[K] = q, K = oe;
        else break e;
      }
    }
    function r(Q) {
      return Q.length === 0 ? null : Q[0];
    }
    function o(Q) {
      if (Q.length === 0) return null;
      var ee = Q[0], K = Q.pop();
      if (K !== ee) {
        Q[0] = K;
        e: for (var oe = 0, q = Q.length, ae = q >>> 1; oe < ae; ) {
          var De = 2 * (oe + 1) - 1, Je = Q[De], z = De + 1, Z = Q[z];
          if (0 > u(Je, K))
            z < q && 0 > u(Z, Je) ? (Q[oe] = Z, Q[z] = K, oe = z) : (Q[oe] = Je, Q[De] = K, oe = De);
          else if (z < q && 0 > u(Z, K))
            Q[oe] = Z, Q[z] = K, oe = z;
          else break e;
        }
      }
      return ee;
    }
    function u(Q, ee) {
      var K = Q.sortIndex - ee.sortIndex;
      return K !== 0 ? K : Q.id - ee.id;
    }
    if (n.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      n.unstable_now = function() {
        return f.now();
      };
    } else {
      var p = Date, g = p.now();
      n.unstable_now = function() {
        return p.now() - g;
      };
    }
    var h = [], v = [], S = 1, x = null, y = 3, _ = !1, E = !1, w = !1, R = !1, j = typeof setTimeout == "function" ? setTimeout : null, A = typeof clearTimeout == "function" ? clearTimeout : null, D = typeof setImmediate < "u" ? setImmediate : null;
    function N(Q) {
      for (var ee = r(v); ee !== null; ) {
        if (ee.callback === null) o(v);
        else if (ee.startTime <= Q)
          o(v), ee.sortIndex = ee.expirationTime, l(h, ee);
        else break;
        ee = r(v);
      }
    }
    function M(Q) {
      if (w = !1, N(Q), !E)
        if (r(h) !== null)
          E = !0, H || (H = !0, le());
        else {
          var ee = r(v);
          ee !== null && ge(M, ee.startTime - Q);
        }
    }
    var H = !1, L = -1, G = 5, k = -1;
    function X() {
      return R ? !0 : !(n.unstable_now() - k < G);
    }
    function W() {
      if (R = !1, H) {
        var Q = n.unstable_now();
        k = Q;
        var ee = !0;
        try {
          e: {
            E = !1, w && (w = !1, A(L), L = -1), _ = !0;
            var K = y;
            try {
              t: {
                for (N(Q), x = r(h); x !== null && !(x.expirationTime > Q && X()); ) {
                  var oe = x.callback;
                  if (typeof oe == "function") {
                    x.callback = null, y = x.priorityLevel;
                    var q = oe(
                      x.expirationTime <= Q
                    );
                    if (Q = n.unstable_now(), typeof q == "function") {
                      x.callback = q, N(Q), ee = !0;
                      break t;
                    }
                    x === r(h) && o(h), N(Q);
                  } else o(h);
                  x = r(h);
                }
                if (x !== null) ee = !0;
                else {
                  var ae = r(v);
                  ae !== null && ge(
                    M,
                    ae.startTime - Q
                  ), ee = !1;
                }
              }
              break e;
            } finally {
              x = null, y = K, _ = !1;
            }
            ee = void 0;
          }
        } finally {
          ee ? le() : H = !1;
        }
      }
    }
    var le;
    if (typeof D == "function")
      le = function() {
        D(W);
      };
    else if (typeof MessageChannel < "u") {
      var fe = new MessageChannel(), he = fe.port2;
      fe.port1.onmessage = W, le = function() {
        he.postMessage(null);
      };
    } else
      le = function() {
        j(W, 0);
      };
    function ge(Q, ee) {
      L = j(function() {
        Q(n.unstable_now());
      }, ee);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(Q) {
      Q.callback = null;
    }, n.unstable_forceFrameRate = function(Q) {
      0 > Q || 125 < Q ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : G = 0 < Q ? Math.floor(1e3 / Q) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return y;
    }, n.unstable_next = function(Q) {
      switch (y) {
        case 1:
        case 2:
        case 3:
          var ee = 3;
          break;
        default:
          ee = y;
      }
      var K = y;
      y = ee;
      try {
        return Q();
      } finally {
        y = K;
      }
    }, n.unstable_requestPaint = function() {
      R = !0;
    }, n.unstable_runWithPriority = function(Q, ee) {
      switch (Q) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          Q = 3;
      }
      var K = y;
      y = Q;
      try {
        return ee();
      } finally {
        y = K;
      }
    }, n.unstable_scheduleCallback = function(Q, ee, K) {
      var oe = n.unstable_now();
      switch (typeof K == "object" && K !== null ? (K = K.delay, K = typeof K == "number" && 0 < K ? oe + K : oe) : K = oe, Q) {
        case 1:
          var q = -1;
          break;
        case 2:
          q = 250;
          break;
        case 5:
          q = 1073741823;
          break;
        case 4:
          q = 1e4;
          break;
        default:
          q = 5e3;
      }
      return q = K + q, Q = {
        id: S++,
        callback: ee,
        priorityLevel: Q,
        startTime: K,
        expirationTime: q,
        sortIndex: -1
      }, K > oe ? (Q.sortIndex = K, l(v, Q), r(h) === null && Q === r(v) && (w ? (A(L), L = -1) : w = !0, ge(M, K - oe))) : (Q.sortIndex = q, l(h, Q), E || _ || (E = !0, H || (H = !0, le()))), Q;
    }, n.unstable_shouldYield = X, n.unstable_wrapCallback = function(Q) {
      var ee = y;
      return function() {
        var K = y;
        y = ee;
        try {
          return Q.apply(this, arguments);
        } finally {
          y = K;
        }
      };
    };
  })(yf)), yf;
}
var zx;
function pC() {
  return zx || (zx = 1, xf.exports = fC()), xf.exports;
}
var bf = { exports: {} }, be = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ix;
function gC() {
  if (Ix) return be;
  Ix = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), u = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), p = Symbol.for("react.context"), g = Symbol.for("react.forward_ref"), h = Symbol.for("react.suspense"), v = Symbol.for("react.memo"), S = Symbol.for("react.lazy"), x = Symbol.for("react.activity"), y = Symbol.for("react.view_transition"), _ = Symbol.iterator;
  function E(z) {
    return z === null || typeof z != "object" ? null : (z = _ && z[_] || z["@@iterator"], typeof z == "function" ? z : null);
  }
  var w = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, R = Object.assign, j = {};
  function A(z, Z, re) {
    this.props = z, this.context = Z, this.refs = j, this.updater = re || w;
  }
  A.prototype.isReactComponent = {}, A.prototype.setState = function(z, Z) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, Z, "setState");
  }, A.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function D() {
  }
  D.prototype = A.prototype;
  function N(z, Z, re) {
    this.props = z, this.context = Z, this.refs = j, this.updater = re || w;
  }
  var M = N.prototype = new D();
  M.constructor = N, R(M, A.prototype), M.isPureReactComponent = !0;
  var H = Array.isArray;
  function L() {
  }
  var G = { H: null, A: null, T: null, S: null }, k = Object.prototype.hasOwnProperty;
  function X(z, Z, re) {
    var se = re.ref;
    return {
      $$typeof: n,
      type: z,
      key: Z,
      ref: se !== void 0 ? se : null,
      props: re
    };
  }
  function W(z, Z) {
    return X(z.type, Z, z.props);
  }
  function le(z) {
    return typeof z == "object" && z !== null && z.$$typeof === n;
  }
  function fe(z) {
    var Z = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(re) {
      return Z[re];
    });
  }
  var he = /\/+/g;
  function ge(z, Z) {
    return typeof z == "object" && z !== null && z.key != null ? fe("" + z.key) : Z.toString(36);
  }
  function Q(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(L, L) : (z.status = "pending", z.then(
          function(Z) {
            z.status === "pending" && (z.status = "fulfilled", z.value = Z);
          },
          function(Z) {
            z.status === "pending" && (z.status = "rejected", z.reason = Z);
          }
        )), z.status) {
          case "fulfilled":
            return z.value;
          case "rejected":
            throw z.reason;
        }
    }
    throw z;
  }
  function ee(z, Z, re, se, Ce) {
    var we = typeof z;
    (we === "undefined" || we === "boolean") && (z = null);
    var ie = !1;
    if (z === null) ie = !0;
    else
      switch (we) {
        case "bigint":
        case "string":
        case "number":
          ie = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case n:
            case l:
              ie = !0;
              break;
            case S:
              return ie = z._init, ee(
                ie(z._payload),
                Z,
                re,
                se,
                Ce
              );
          }
      }
    if (ie)
      return Ce = Ce(z), ie = se === "" ? "." + ge(z, 0) : se, H(Ce) ? (re = "", ie != null && (re = ie.replace(he, "$&/") + "/"), ee(Ce, Z, re, "", function(_e) {
        return _e;
      })) : Ce != null && (le(Ce) && (Ce = W(
        Ce,
        re + (Ce.key == null || z && z.key === Ce.key ? "" : ("" + Ce.key).replace(
          he,
          "$&/"
        ) + "/") + ie
      )), Z.push(Ce)), 1;
    ie = 0;
    var te = se === "" ? "." : se + ":";
    if (H(z))
      for (var ce = 0; ce < z.length; ce++)
        se = z[ce], we = te + ge(se, ce), ie += ee(
          se,
          Z,
          re,
          we,
          Ce
        );
    else if (ce = E(z), typeof ce == "function")
      for (z = ce.call(z), ce = 0; !(se = z.next()).done; )
        se = se.value, we = te + ge(se, ce++), ie += ee(
          se,
          Z,
          re,
          we,
          Ce
        );
    else if (we === "object") {
      if (typeof z.then == "function")
        return ee(
          Q(z),
          Z,
          re,
          se,
          Ce
        );
      throw Z = String(z), Error(
        "Objects are not valid as a React child (found: " + (Z === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : Z) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return ie;
  }
  function K(z, Z, re) {
    if (z == null) return z;
    var se = [], Ce = 0;
    return ee(z, se, "", "", function(we) {
      return Z.call(re, we, Ce++);
    }), se;
  }
  function oe(z) {
    if (z._status === -1) {
      var Z = z._result, re = Z();
      re.then(
        function(se) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = se, re.status === void 0 && (re.status = "fulfilled", re.value = se));
        },
        function(se) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = se, re.status === void 0 && (re.status = "rejected", re.reason = se));
        }
      ), z._status === -1 && (z._status = 0, z._result = re);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var q = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var Z = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(Z)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function ae(z) {
    var Z = G.T, re = {};
    re.types = Z !== null ? Z.types : null, G.T = re;
    try {
      var se = z(), Ce = G.S;
      Ce !== null && Ce(re, se), typeof se == "object" && se !== null && typeof se.then == "function" && se.then(L, q);
    } catch (we) {
      q(we);
    } finally {
      Z !== null && re.types !== null && (Z.types = re.types), G.T = Z;
    }
  }
  function De(z) {
    var Z = G.T;
    if (Z !== null) {
      var re = Z.types;
      re === null ? Z.types = [z] : re.indexOf(z) === -1 && re.push(z);
    } else ae(De.bind(null, z));
  }
  var Je = {
    map: K,
    forEach: function(z, Z, re) {
      K(
        z,
        function() {
          Z.apply(this, arguments);
        },
        re
      );
    },
    count: function(z) {
      var Z = 0;
      return K(z, function() {
        Z++;
      }), Z;
    },
    toArray: function(z) {
      return K(z, function(Z) {
        return Z;
      }) || [];
    },
    only: function(z) {
      if (!le(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return be.Activity = x, be.Children = Je, be.Component = A, be.Fragment = r, be.Profiler = u, be.PureComponent = N, be.StrictMode = o, be.Suspense = h, be.ViewTransition = y, be.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, be.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return G.H.useMemoCache(z);
    }
  }, be.addTransitionType = De, be.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, be.cacheSignal = function() {
    return null;
  }, be.cloneElement = function(z, Z, re) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var se = R({}, z.props), Ce = z.key;
    if (Z != null)
      for (we in Z.key !== void 0 && (Ce = "" + Z.key), Z)
        !k.call(Z, we) || we === "key" || we === "__self" || we === "__source" || we === "ref" && Z.ref === void 0 || (se[we] = Z[we]);
    var we = arguments.length - 2;
    if (we === 1) se.children = re;
    else if (1 < we) {
      for (var ie = Array(we), te = 0; te < we; te++)
        ie[te] = arguments[te + 2];
      se.children = ie;
    }
    return X(z.type, Ce, se);
  }, be.createContext = function(z) {
    return z = {
      $$typeof: p,
      _currentValue: z,
      _currentValue2: z,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, z.Provider = z, z.Consumer = {
      $$typeof: f,
      _context: z
    }, z;
  }, be.createElement = function(z, Z, re) {
    var se, Ce = {}, we = null;
    if (Z != null)
      for (se in Z.key !== void 0 && (we = "" + Z.key), Z)
        k.call(Z, se) && se !== "key" && se !== "__self" && se !== "__source" && (Ce[se] = Z[se]);
    var ie = arguments.length - 2;
    if (ie === 1) Ce.children = re;
    else if (1 < ie) {
      for (var te = Array(ie), ce = 0; ce < ie; ce++)
        te[ce] = arguments[ce + 2];
      Ce.children = te;
    }
    if (z && z.defaultProps)
      for (se in ie = z.defaultProps, ie)
        Ce[se] === void 0 && (Ce[se] = ie[se]);
    return X(z, we, Ce);
  }, be.createRef = function() {
    return { current: null };
  }, be.forwardRef = function(z) {
    return { $$typeof: g, render: z };
  }, be.isValidElement = le, be.lazy = function(z) {
    return {
      $$typeof: S,
      _payload: { _status: -1, _result: z },
      _init: oe
    };
  }, be.memo = function(z, Z) {
    return {
      $$typeof: v,
      type: z,
      compare: Z === void 0 ? null : Z
    };
  }, be.startTransition = ae, be.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, be.use = function(z) {
    return G.H.use(z);
  }, be.useActionState = function(z, Z, re) {
    return G.H.useActionState(z, Z, re);
  }, be.useCallback = function(z, Z) {
    return G.H.useCallback(z, Z);
  }, be.useContext = function(z) {
    return G.H.useContext(z);
  }, be.useDebugValue = function() {
  }, be.useDeferredValue = function(z, Z) {
    return G.H.useDeferredValue(z, Z);
  }, be.useEffect = function(z, Z) {
    return G.H.useEffect(z, Z);
  }, be.useEffectEvent = function(z) {
    return G.H.useEffectEvent(z);
  }, be.useId = function() {
    return G.H.useId();
  }, be.useImperativeHandle = function(z, Z, re) {
    return G.H.useImperativeHandle(z, Z, re);
  }, be.useInsertionEffect = function(z, Z) {
    return G.H.useInsertionEffect(z, Z);
  }, be.useLayoutEffect = function(z, Z) {
    return G.H.useLayoutEffect(z, Z);
  }, be.useMemo = function(z, Z) {
    return G.H.useMemo(z, Z);
  }, be.useOptimistic = function(z, Z) {
    return G.H.useOptimistic(z, Z);
  }, be.useReducer = function(z, Z, re) {
    return G.H.useReducer(z, Z, re);
  }, be.useRef = function(z) {
    return G.H.useRef(z);
  }, be.useState = function(z) {
    return G.H.useState(z);
  }, be.useSyncExternalStore = function(z, Z, re) {
    return G.H.useSyncExternalStore(
      z,
      Z,
      re
    );
  }, be.useTransition = function() {
    return G.H.useTransition();
  }, be.version = "19.3.1", be;
}
var Bx;
function mp() {
  return Bx || (Bx = 1, bf.exports = gC()), bf.exports;
}
var Sf = { exports: {} }, Mt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Hx;
function mC() {
  if (Hx) return Mt;
  Hx = 1;
  var n = mp();
  function l(S) {
    var x = "https://react.dev/errors/" + S;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var y = 2; y < arguments.length; y++)
        x += "&args[]=" + encodeURIComponent(arguments[y]);
    }
    return "Minified React error #" + S + "; visit " + x + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var o = {
    d: {
      f: r,
      r: function() {
        throw Error(l(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, u = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function g(S, x, y) {
    var _ = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: u,
      key: _ == null ? null : _ === p ? p : "" + _,
      children: S,
      containerInfo: x,
      implementation: y
    };
  }
  var h = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function v(S, x) {
    if (S === "font") return "";
    if (typeof x == "string")
      return x === "use-credentials" ? x : "";
  }
  return Mt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Mt.browser = function(S) {
    return { $$typeof: f, _reason: S };
  }, Mt.createPortal = function(S, x) {
    var y = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!x || x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11)
      throw Error(l(299));
    return g(S, x, null, y);
  }, Mt.flushSync = function(S) {
    var x = h.T, y = o.p;
    try {
      if (h.T = null, o.p = 2, S) return S();
    } finally {
      h.T = x, o.p = y, o.d.f();
    }
  }, Mt.preconnect = function(S, x) {
    typeof S == "string" && (x ? (x = x.crossOrigin, x = typeof x == "string" ? x === "use-credentials" ? x : "" : void 0) : x = null, o.d.C(S, x));
  }, Mt.prefetchDNS = function(S) {
    typeof S == "string" && o.d.D(S);
  }, Mt.preinit = function(S, x) {
    if (typeof S == "string" && x && typeof x.as == "string") {
      var y = x.as, _ = v(y, x.crossOrigin), E = typeof x.integrity == "string" ? x.integrity : void 0, w = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
      y === "style" ? o.d.S(
        S,
        typeof x.precedence == "string" ? x.precedence : void 0,
        {
          crossOrigin: _,
          integrity: E,
          fetchPriority: w
        }
      ) : y === "script" && o.d.X(S, {
        crossOrigin: _,
        integrity: E,
        fetchPriority: w,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0
      });
    }
  }, Mt.preinitModule = function(S, x) {
    if (typeof S == "string")
      if (typeof x == "object" && x !== null) {
        if (x.as == null || x.as === "script") {
          var y = v(
            x.as,
            x.crossOrigin
          );
          o.d.M(S, {
            crossOrigin: y,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
          });
        }
      } else x == null && o.d.M(S);
  }, Mt.preload = function(S, x) {
    if (typeof S == "string" && typeof x == "object" && x !== null && typeof x.as == "string") {
      var y = x.as, _ = v(y, x.crossOrigin);
      o.d.L(S, y, {
        crossOrigin: _,
        integrity: typeof x.integrity == "string" ? x.integrity : void 0,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0,
        type: typeof x.type == "string" ? x.type : void 0,
        fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
        referrerPolicy: typeof x.referrerPolicy == "string" ? x.referrerPolicy : void 0,
        imageSrcSet: typeof x.imageSrcSet == "string" ? x.imageSrcSet : void 0,
        imageSizes: typeof x.imageSizes == "string" ? x.imageSizes : void 0,
        media: typeof x.media == "string" ? x.media : void 0
      });
    }
  }, Mt.preloadModule = function(S, x) {
    if (typeof S == "string")
      if (x) {
        var y = v(x.as, x.crossOrigin);
        o.d.m(S, {
          as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
          crossOrigin: y,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
        });
      } else o.d.m(S);
  }, Mt.requestFormReset = function(S) {
    o.d.r(S);
  }, Mt.unstable_batchedUpdates = function(S, x) {
    return S(x);
  }, Mt.useFormState = function(S, x, y) {
    return h.H.useFormState(S, x, y);
  }, Mt.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, Mt.version = "19.3.1", Mt;
}
var Px;
function Oy() {
  if (Px) return Sf.exports;
  Px = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), Sf.exports = mC(), Sf.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Lx;
function hC() {
  if (Lx) return Jr;
  Lx = 1;
  var n = pC(), l = mp(), r = Oy();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, i = t; i && !i.alternate; )
      t = i, (t.flags & 4098) !== 0 && (e = t.return), i = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function p(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function g(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function v(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var i = e, a = t; ; ) {
      var s = i.return;
      if (s === null) break;
      var c = s.alternate;
      if (c === null) {
        if (a = s.return, a !== null) {
          i = a;
          continue;
        }
        break;
      }
      if (s.child === c.child) {
        for (c = s.child; c; ) {
          if (c === i) return h(s), e;
          if (c === a) return h(s), t;
          c = c.sibling;
        }
        throw Error(o(188));
      }
      if (i.return !== a.return) i = s, a = c;
      else {
        for (var m = !1, C = s.child; C; ) {
          if (C === i) {
            m = !0, i = s, a = c;
            break;
          }
          if (C === a) {
            m = !0, a = s, i = c;
            break;
          }
          C = C.sibling;
        }
        if (!m) {
          for (C = c.child; C; ) {
            if (C === i) {
              m = !0, i = c, a = s;
              break;
            }
            if (C === a) {
              m = !0, a = c, i = s;
              break;
            }
            C = C.sibling;
          }
          if (!m) throw Error(o(189));
        }
      }
      if (i.alternate !== a) throw Error(o(190));
    }
    if (i.tag !== 3) throw Error(o(188));
    return i.stateNode.current === i ? e : t;
  }
  function S(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = S(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function x(e, t, i, a, s, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, a, s, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && x(
        e.child,
        t,
        i,
        a,
        s,
        c
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function y(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function _(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function E(e) {
    var t = [null, null], i = y(e);
    return i === null || w(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function w(e, t, i, a) {
    for (; i !== null; ) {
      if (i === t) a.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (a.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && w(
        e,
        t,
        i.child,
        a
      ))
        return !0;
      i = i.sibling;
    }
    return !1;
  }
  function R(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var j = null, A = null;
  function D(e, t, i) {
    return e === i ? !0 : e === t ? (j = e, !0) : !1;
  }
  function N(e, t, i) {
    return e === i ? (A = e, !1) : e === t ? (A !== null && (j = e), !0) : !1;
  }
  function M(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function H(e, t, i) {
    for (var a = 0, s = e; s; s = i(s)) a++;
    s = 0;
    for (var c = t; c; c = i(c)) s++;
    for (; 0 < a - s; ) e = i(e), a--;
    for (; 0 < s - a; ) t = i(t), s--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var L = Object.assign, G = Symbol.for("react.element"), k = Symbol.for("react.transitional.element"), X = Symbol.for("react.portal"), W = Symbol.for("react.fragment"), le = Symbol.for("react.strict_mode"), fe = Symbol.for("react.profiler"), he = Symbol.for("react.consumer"), ge = Symbol.for("react.context"), Q = Symbol.for("react.forward_ref"), ee = Symbol.for("react.suspense"), K = Symbol.for("react.suspense_list"), oe = Symbol.for("react.memo"), q = Symbol.for("react.lazy"), ae = Symbol.for("react.activity"), De = Symbol.for("react.legacy_hidden"), Je = Symbol.for("react.memo_cache_sentinel"), z = Symbol.for("react.view_transition"), Z = Symbol.for("react.recoverable"), re = Symbol.iterator;
  function se(e) {
    return e === null || typeof e != "object" ? null : (e = re && e[re] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Ce = Symbol.for("react.client.reference");
  function we(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Ce ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case W:
        return "Fragment";
      case fe:
        return "Profiler";
      case le:
        return "StrictMode";
      case ee:
        return "Suspense";
      case K:
        return "SuspenseList";
      case ae:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case X:
          return "Portal";
        case ge:
          return e.displayName || "Context";
        case he:
          return (e._context.displayName || "Context") + ".Consumer";
        case Q:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case oe:
          return t = e.displayName || null, t !== null ? t : we(e.type) || "Memo";
        case q:
          t = e._payload, e = e._init;
          try {
            return we(e(t));
          } catch {
          }
      }
    return null;
  }
  var ie = Array.isArray, te = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ce = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, _e = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Ae = [], Me = -1;
  function yt(e) {
    return { current: e };
  }
  function We(e) {
    0 > Me || (e.current = Ae[Me], Ae[Me] = null, Me--);
  }
  function Pe(e, t) {
    Me++, Ae[Me] = e.current, e.current = t;
  }
  var fn = yt(null), hl = yt(null), In = yt(null), ti = yt(null);
  function ho(e, t) {
    switch (Pe(In, t), Pe(hl, e), Pe(fn, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Hv(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Hv(t), e = Pv(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    We(fn), Pe(fn, e);
  }
  function Ql() {
    We(fn), We(hl), We(In);
  }
  function zc(e) {
    var t = e.memoizedState;
    t !== null && (Ba._currentValue = t.memoizedState, Pe(ti, e)), t = fn.current;
    var i = Pv(t, e.type);
    t !== i && (Pe(hl, e), Pe(fn, i));
  }
  function vo(e) {
    hl.current === e && (We(fn), We(hl)), ti.current === e && (We(ti), Ba._currentValue = _e);
  }
  var Ic, lg;
  function Ai(e) {
    if (Ic === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        Ic = t && t[1] || "", lg = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Ic + e + lg;
  }
  var Bc = !1;
  function Hc(e, t) {
    if (!e || Bc) return "";
    Bc = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var $ = function() {
                throw Error();
              };
              if (Object.defineProperty($.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct($, []);
                } catch (ne) {
                  var I = ne;
                }
                Reflect.construct(e, [], $);
              } else {
                try {
                  $.call();
                } catch (ne) {
                  I = ne;
                }
                $ = !1;
                try {
                  var V = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), $ = !0, new e();
                } finally {
                  $ && (V !== void 0 ? Object.defineProperty(e.prototype, "props", V) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ne) {
                I = ne;
              }
              ($ = e()) && typeof $.catch == "function" && $.catch(function() {
              });
            }
          } catch (ne) {
            if (ne && I && typeof ne.stack == "string")
              return [ne.stack, I.stack];
          }
          return [null, null];
        }
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var s = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name"
      );
      s && s.configurable && Object.defineProperty(
        a.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = a.DetermineComponentFrameRoot(), m = c[0], C = c[1];
      if (m && C) {
        var T = m.split(`
`), P = C.split(`
`);
        for (s = a = 0; a < T.length && !T[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; s < P.length && !P[s].includes(
          "DetermineComponentFrameRoot"
        ); )
          s++;
        if (a === T.length || s === P.length)
          for (a = T.length - 1, s = P.length - 1; 1 <= a && 0 <= s && T[a] !== P[s]; )
            s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (T[a] !== P[s]) {
            if (a !== 1 || s !== 1)
              do
                if (a--, s--, 0 > s || T[a] !== P[s]) {
                  var F = `
` + T[a].replace(" at new ", " at ");
                  return e.displayName && F.includes("<anonymous>") && (F = F.replace("<anonymous>", e.displayName)), F;
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      Bc = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? Ai(i) : "";
  }
  function fS(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Ai(e.type);
      case 16:
        return Ai("Lazy");
      case 13:
        return e.child !== t && t !== null ? Ai("Suspense Fallback") : Ai("Suspense");
      case 19:
        return Ai("SuspenseList");
      case 0:
      case 15:
        return Hc(e.type, !1);
      case 11:
        return Hc(e.type.render, !1);
      case 1:
        return Hc(e.type, !0);
      case 31:
        return Ai("Activity");
      case 30:
        return Ai("ViewTransition");
      default:
        return "";
    }
  }
  function ag(e) {
    try {
      var t = "", i = null;
      do
        t += fS(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var Pc = Object.prototype.hasOwnProperty, Lc = n.unstable_scheduleCallback, Uc = n.unstable_cancelCallback, pS = n.unstable_shouldYield, gS = n.unstable_requestPaint, Kt = n.unstable_now, mS = n.unstable_getCurrentPriorityLevel, rg = n.unstable_ImmediatePriority, og = n.unstable_UserBlockingPriority, xo = n.unstable_NormalPriority, hS = n.unstable_LowPriority, sg = n.unstable_IdlePriority, vS = n.log, xS = n.unstable_setDisableYieldValue, lr = null, Jt = null;
  function Oi(e) {
    if (typeof vS == "function" && xS(e), Jt && typeof Jt.setStrictMode == "function")
      try {
        Jt.setStrictMode(lr, e);
      } catch {
      }
  }
  var Wt = Math.clz32 ? Math.clz32 : SS, yS = Math.log, bS = Math.LN2;
  function SS(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (yS(e) / bS | 0) | 0;
  }
  var yo = 256, bo = 262144, So = 4194304;
  function vl(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function _o(e, t, i) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var s = 0, c = e.suspendedLanes, m = e.pingedLanes;
    e = e.warmLanes;
    var C = a & 134217727;
    return C !== 0 ? (a = C & ~c, a !== 0 ? s = vl(a) : (m &= C, m !== 0 ? s = vl(m) : i || (i = C & ~e, i !== 0 && (s = vl(i))))) : (C = a & ~c, C !== 0 ? s = vl(C) : m !== 0 ? s = vl(m) : i || (i = a & ~e, i !== 0 && (s = vl(i)))), s === 0 ? 0 : t !== 0 && t !== s && (t & c) === 0 && (c = s & -s, i = t & -t, c >= i || c === 32 && (i & 4194048) !== 0) ? t : s;
  }
  function ar(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function cg(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var a = 31 - Wt(i), s = 1 << a;
        t |= e[a], i &= ~s;
      }
    return t;
  }
  function _S(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function ug() {
    var e = So;
    return So <<= 1, (So & 62914560) === 0 && (So = 4194304), e;
  }
  function kc(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function rr(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function CS(e, t, i, a, s, c) {
    var m = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var C = e.entanglements, T = e.expirationTimes, P = e.hiddenUpdates;
    for (i = m & ~i; 0 < i; ) {
      var F = 31 - Wt(i), $ = 1 << F;
      C[F] = 0, T[F] = -1;
      var I = P[F];
      if (I !== null)
        for (P[F] = null, F = 0; F < I.length; F++) {
          var V = I[F];
          V !== null && (V.lane &= -536870913);
        }
      i &= ~$;
    }
    a !== 0 && dg(e, a, 0), c !== 0 && s === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(m & ~t));
  }
  function dg(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - Wt(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | i & 261930;
  }
  function fg(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var a = 31 - Wt(i), s = 1 << a;
      s & t | e[a] & t && (e[a] |= t), i &= ~s;
    }
  }
  function pg(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : Vc(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function Vc(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function Fc(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function gg() {
    var e = ce.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Sx(e.type));
  }
  function mg(e, t) {
    var i = ce.p;
    try {
      return ce.p = e, t();
    } finally {
      ce.p = i;
    }
  }
  var ni = Math.random().toString(36).slice(2), Et = "__reactFiber$" + ni, Ut = "__reactProps$" + ni, Zl = "__reactContainer$" + ni, hg = "__reactEvents$" + ni, wS = "__reactListeners$" + ni, RS = "__reactHandles$" + ni, vg = "__reactResources$" + ni, or = "__reactMarker$" + ni, Co = "__reactLoad$" + ni;
  function wo(e) {
    delete e[Et], delete e[Ut], delete e[wS], delete e[RS];
  }
  function xl(e) {
    var t;
    if (t = e[Et]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[Zl] || i[Et]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = tx(e); e !== null; ) {
            if (i = e[Et]) return i;
            e = tx(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Kl(e) {
    if (e = e[Et] || e[Zl]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function sr(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function Jl(e) {
    var t = e[vg];
    return t || (t = e[vg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function bt(e) {
    e[or] = !0;
  }
  function xg(e) {
    e[Co] = void 0;
  }
  var yg = /* @__PURE__ */ new Set(), bg = {};
  function yl(e, t) {
    Wl(e, t), Wl(e + "Capture", t);
  }
  function Wl(e, t) {
    for (bg[e] = t, e = 0; e < t.length; e++)
      yg.add(t[e]);
  }
  var ES = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Sg = {}, _g = {};
  function jS(e) {
    return Pc.call(_g, e) ? !0 : Pc.call(Sg, e) ? !1 : ES.test(e) ? _g[e] = !0 : (Sg[e] = !0, !1);
  }
  var Le = !1;
  function Cg() {
    var e = Le;
    return Le = !1, e;
  }
  function Ro(e, t, i) {
    if (jS(t))
      if (i === null) e.removeAttribute(t);
      else {
        switch (typeof i) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var a = t.toLowerCase().slice(0, 5);
            if (a !== "data-" && a !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, i);
      }
  }
  function Eo(e, t, i) {
    if (i === null) e.removeAttribute(t);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, i);
    }
  }
  function ii(e, t, i, a) {
    if (a === null) e.removeAttribute(i);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(i);
          return;
      }
      e.setAttributeNS(t, i, a);
    }
  }
  function en(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function wg(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function DS(e, t, i) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var s = a.get, c = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return s.call(this);
        },
        set: function(m) {
          i = "" + m, c.call(this, m);
        }
      }), Object.defineProperty(e, t, {
        enumerable: a.enumerable
      }), {
        getValue: function() {
          return i;
        },
        setValue: function(m) {
          i = "" + m;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Gc(e) {
    if (!e._valueTracker) {
      var t = wg(e) ? "checked" : "value";
      e._valueTracker = DS(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Rg(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), a = "";
    return e && (a = wg(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== i ? (t.setValue(e), !0) : !1;
  }
  var TS = /[\n"\\]/g;
  function pn(e) {
    return e.replace(
      TS,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function qc(e, t, i, a, s, c, m, C) {
    e.name = "", m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.type = m : e.removeAttribute("type"), t != null ? m === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + en(t)) : e.value !== "" + en(t) && (e.value = "" + en(t)) : m !== "submit" && m !== "reset" || e.removeAttribute("value"), t != null ? m === "number" && e.value == t ? Yc(e, en(e.value)) : Yc(e, en(t)) : i != null ? Yc(e, en(i)) : a != null && e.removeAttribute("value"), s == null && c != null && (e.defaultChecked = !!c), s != null && (e.checked = s && typeof s != "function" && typeof s != "symbol"), C != null && typeof C != "function" && typeof C != "symbol" && typeof C != "boolean" ? e.name = "" + en(C) : e.removeAttribute("name");
  }
  function Eg(e, t, i, a, s, c, m, C) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || i != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        Gc(e);
        return;
      }
      i = i != null ? "" + en(i) : "", t = t != null ? "" + en(t) : i, C || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? s, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = C ? e.checked : !!a, e.defaultChecked = !!a, m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" && (e.name = m), Gc(e);
  }
  function Yc(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function ea(e, t, i, a) {
    if (e = e.options, t) {
      t = {};
      for (var s = 0; s < i.length; s++)
        t["$" + i[s]] = !0;
      for (i = 0; i < e.length; i++)
        s = t.hasOwnProperty("$" + e[i].value), e[i].selected !== s && (e[i].selected = s), s && a && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + en(i), t = null, s = 0; s < e.length; s++) {
        if (e[s].value === i) {
          e[s].selected = !0, a && (e[s].defaultSelected = !0);
          return;
        }
        t !== null || e[s].disabled || (t = e[s]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function jg(e, t, i) {
    if (t != null && (t = "" + en(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + en(i) : "";
  }
  function Dg(e, t, i, a) {
    if (t == null) {
      if (a != null) {
        if (i != null) throw Error(o(92));
        if (ie(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        i = a;
      }
      i == null && (i = ""), t = i;
    }
    i = en(t), e.defaultValue = i, a = e.textContent, a === i && a !== "" && a !== null && (e.value = a), Gc(e);
  }
  function ta(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var AS = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Tg(e, t, i) {
    var a = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, i) : typeof i != "number" || i === 0 || AS.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Ag(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var a in i)
        !i.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", Le = !0);
      for (var s in t)
        a = t[s], t.hasOwnProperty(s) && i[s] !== a && (Tg(e, s, a), Le = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && Tg(e, c, t[c]);
  }
  function $c(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var OS = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), NS = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function jo(e) {
    return NS.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Bn() {
  }
  var Xc = null;
  function Qc(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var na = null, ia = null;
  function Og(e) {
    var t = Kl(e);
    if (t && (e = t.stateNode)) {
      var i = e[Ut] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (qc(
            e,
            i.value,
            i.defaultValue,
            i.defaultValue,
            i.checked,
            i.defaultChecked,
            i.type,
            i.name
          ), t = i.name, i.type === "radio" && t != null) {
            for (i = e; i.parentNode; ) i = i.parentNode;
            for (i = i.querySelectorAll(
              'input[name="' + pn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var a = i[t];
              if (a !== e && a.form === e.form) {
                var s = a[Ut] || null;
                if (!s) throw Error(o(90));
                qc(
                  a,
                  s.value,
                  s.defaultValue,
                  s.defaultValue,
                  s.checked,
                  s.defaultChecked,
                  s.type,
                  s.name
                );
              }
            }
            for (t = 0; t < i.length; t++)
              a = i[t], a.form === e.form && Rg(a);
          }
          break e;
        case "textarea":
          jg(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && ea(e, !!i.multiple, t, !1);
      }
    }
  }
  var Zc = !1;
  function Ng(e, t, i) {
    if (Zc) return e(t, i);
    Zc = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (Zc = !1, (na !== null || ia !== null) && (js(), na && (t = na, e = ia, ia = na = null, Og(t), e)))
        for (t = 0; t < e.length; t++) Og(e[t]);
    }
  }
  function cr(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var a = i[Ut] || null;
    if (a === null) return null;
    i = a[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (a = !a.disabled) || (e = e.type, a = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !a;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (i && typeof i != "function")
      throw Error(
        o(231, t, typeof i)
      );
    return i;
  }
  var li = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Kc = !1;
  if (li)
    try {
      var ur = {};
      Object.defineProperty(ur, "passive", {
        get: function() {
          Kc = !0;
        }
      }), window.addEventListener("test", ur, ur), window.removeEventListener("test", ur, ur);
    } catch {
      Kc = !1;
    }
  var Ni = null, Jc = null, Do = null;
  function Mg() {
    if (Do) return Do;
    var e, t = Jc, i = t.length, a, s = "value" in Ni ? Ni.value : Ni.textContent, c = s.length;
    for (e = 0; e < i && t[e] === s[e]; e++) ;
    var m = i - e;
    for (a = 1; a <= m && t[i - a] === s[c - a]; a++) ;
    return Do = s.slice(e, 1 < a ? 1 - a : void 0);
  }
  function To(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Ao() {
    return !0;
  }
  function zg() {
    return !1;
  }
  function Bt(e) {
    function t(i, a, s, c, m) {
      this._reactName = i, this._targetInst = s, this.type = a, this.nativeEvent = c, this.target = m, this.currentTarget = null;
      for (var C in e)
        e.hasOwnProperty(C) && (i = e[C], this[C] = i ? i(c) : c[C]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Ao : zg, this.isPropagationStopped = zg, this;
    }
    return L(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Ao);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Ao);
      },
      persist: function() {
      },
      isPersistent: Ao
    }), t;
  }
  var Mi = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Oo = Bt(Mi), dr = L({}, Mi, { view: 0, detail: 0 }), MS = Bt(dr), Wc, eu, fr, No = L({}, dr, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: nu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== fr && (fr && e.type === "mousemove" ? (Wc = e.screenX - fr.screenX, eu = e.screenY - fr.screenY) : eu = Wc = 0, fr = e), Wc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : eu;
    }
  }), Ig = Bt(No), zS = L({}, No, { dataTransfer: 0 }), IS = Bt(zS), BS = L({}, dr, { relatedTarget: 0 }), tu = Bt(BS), HS = L({}, Mi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), PS = Bt(HS), LS = L({}, Mi, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), US = Bt(LS), kS = L({}, Mi, { data: 0 }), Bg = Bt(kS), VS = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, FS = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, GS = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function qS(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = GS[e]) ? !!t[e] : !1;
  }
  function nu() {
    return qS;
  }
  var YS = L({}, dr, {
    key: function(e) {
      if (e.key) {
        var t = VS[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = To(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? FS[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: nu,
    charCode: function(e) {
      return e.type === "keypress" ? To(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? To(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), $S = Bt(YS), XS = L({}, No, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), Hg = Bt(XS), QS = L({}, Mi, { submitter: 0 }), ZS = Bt(QS), KS = L({}, dr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: nu
  }), JS = Bt(KS), WS = L({}, Mi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), e_ = Bt(WS), t_ = L({}, No, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), n_ = Bt(t_), i_ = L({}, Mi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), l_ = Bt(i_), a_ = [9, 13, 27, 32], iu = li && "CompositionEvent" in window, pr = null;
  li && "documentMode" in document && (pr = document.documentMode);
  var r_ = li && "TextEvent" in window && !pr, Pg = li && (!iu || pr && 8 < pr && 11 >= pr), Lg = " ", Ug = !1;
  function kg(e, t) {
    switch (e) {
      case "keyup":
        return a_.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Vg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var la = !1;
  function o_(e, t) {
    switch (e) {
      case "compositionend":
        return Vg(t);
      case "keypress":
        return t.which !== 32 ? null : (Ug = !0, Lg);
      case "textInput":
        return e = t.data, e === Lg && Ug ? null : e;
      default:
        return null;
    }
  }
  function s_(e, t) {
    if (la)
      return e === "compositionend" || !iu && kg(e, t) ? (e = Mg(), Do = Jc = Ni = null, la = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Pg && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var c_ = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function Fg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!c_[e.type] : t === "textarea";
  }
  function Gg(e, t, i, a) {
    na ? ia ? ia.push(a) : ia = [a] : na = a, t = Ms(t, "onChange"), 0 < t.length && (i = new Oo(
      "onChange",
      "change",
      null,
      i,
      a
    ), e.push({ event: i, listeners: t }));
  }
  var gr = null, mr = null;
  function u_(e) {
    Ov(e, 0);
  }
  function Mo(e) {
    var t = sr(e);
    if (Rg(t)) return e;
  }
  function qg(e, t) {
    if (e === "change") return t;
  }
  var Yg = !1;
  if (li) {
    var lu;
    if (li) {
      var au = "oninput" in document;
      if (!au) {
        var $g = document.createElement("div");
        $g.setAttribute("oninput", "return;"), au = typeof $g.oninput == "function";
      }
      lu = au;
    } else lu = !1;
    Yg = lu && (!document.documentMode || 9 < document.documentMode);
  }
  function Xg() {
    gr && (gr.detachEvent("onpropertychange", Qg), mr = gr = null);
  }
  function Qg(e) {
    if (e.propertyName === "value" && Mo(mr)) {
      var t = [];
      Gg(
        t,
        mr,
        e,
        Qc(e)
      ), Ng(u_, t);
    }
  }
  function d_(e, t, i) {
    e === "focusin" ? (Xg(), gr = t, mr = i, gr.attachEvent("onpropertychange", Qg)) : e === "focusout" && Xg();
  }
  function f_(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Mo(mr);
  }
  function p_(e, t) {
    if (e === "click") return Mo(t);
  }
  function g_(e, t) {
    if (e === "input" || e === "change")
      return Mo(t);
  }
  function m_(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var tn = typeof Object.is == "function" ? Object.is : m_;
  function hr(e, t) {
    if (tn(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), a = Object.keys(t);
    if (i.length !== a.length) return !1;
    for (a = 0; a < i.length; a++) {
      var s = i[a];
      if (!Pc.call(t, s) || !tn(e[s], t[s]))
        return !1;
    }
    return !0;
  }
  function ru(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Zg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Kg(e, t) {
    var i = Zg(e);
    e = 0;
    for (var a; i; ) {
      if (i.nodeType === 3) {
        if (a = e + i.textContent.length, e <= t && a >= t)
          return { node: i, offset: t - e };
        e = a;
      }
      e: {
        for (; i; ) {
          if (i.nextSibling) {
            i = i.nextSibling;
            break e;
          }
          i = i.parentNode;
        }
        i = void 0;
      }
      i = Zg(i);
    }
  }
  function Jg(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Jg(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Wg(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = ru(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = ru(e.document);
    }
    return t;
  }
  function ou(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var h_ = li && "documentMode" in document && 11 >= document.documentMode, aa = null, su = null, vr = null, cu = !1;
  function em(e, t, i) {
    var a = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    cu || aa == null || aa !== ru(a) || (a = aa, "selectionStart" in a && ou(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), vr && hr(vr, a) || (vr = a, a = Ms(su, "onSelect"), 0 < a.length && (t = new Oo(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: a }), t.target = aa)));
  }
  function bl(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var ra = {
    animationend: bl("Animation", "AnimationEnd"),
    animationiteration: bl("Animation", "AnimationIteration"),
    animationstart: bl("Animation", "AnimationStart"),
    transitionrun: bl("Transition", "TransitionRun"),
    transitionstart: bl("Transition", "TransitionStart"),
    transitioncancel: bl("Transition", "TransitionCancel"),
    transitionend: bl("Transition", "TransitionEnd")
  }, uu = {}, tm = {};
  li && (tm = document.createElement("div").style, "AnimationEvent" in window || (delete ra.animationend.animation, delete ra.animationiteration.animation, delete ra.animationstart.animation), "TransitionEvent" in window || delete ra.transitionend.transition);
  function Sl(e) {
    if (uu[e]) return uu[e];
    if (!ra[e]) return e;
    var t = ra[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in tm)
        return uu[e] = t[i];
    return e;
  }
  var nm = Sl("animationend"), im = Sl("animationiteration"), lm = Sl("animationstart"), v_ = Sl("transitionrun"), x_ = Sl("transitionstart"), y_ = Sl("transitioncancel"), am = Sl("transitionend"), rm = /* @__PURE__ */ new Map(), du = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  du.push("scrollEnd");
  function En(e, t) {
    rm.set(e, t), yl(t, [e]);
  }
  var b_ = 0;
  function ai(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = An.identifierPrefix;
    var i = b_++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function om(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Ea;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var s = e[i[a]];
        if (s != null) {
          if (s === "none") return "none";
          t = t == null ? s : t + (" " + s);
        }
      }
    return t ?? e.default;
  }
  function ri(e, t) {
    return e = om(e), t = om(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var zo = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, gn = [], oa = 0, fu = 0;
  function Io() {
    for (var e = oa, t = fu = oa = 0; t < e; ) {
      var i = gn[t];
      gn[t++] = null;
      var a = gn[t];
      gn[t++] = null;
      var s = gn[t];
      gn[t++] = null;
      var c = gn[t];
      if (gn[t++] = null, a !== null && s !== null) {
        var m = a.pending;
        m === null ? s.next = s : (s.next = m.next, m.next = s), a.pending = s;
      }
      c !== 0 && sm(i, s, c);
    }
  }
  function Bo(e, t, i, a) {
    gn[oa++] = e, gn[oa++] = t, gn[oa++] = i, gn[oa++] = a, fu |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function pu(e, t, i, a) {
    return Bo(e, t, i, a), Ho(e);
  }
  function _l(e, t) {
    return Bo(e, null, null, t), Ho(e);
  }
  function sm(e, t, i) {
    e.lanes |= i;
    var a = e.alternate;
    a !== null && (a.lanes |= i);
    for (var s = !1, c = e.return; c !== null; )
      c.childLanes |= i, a = c.alternate, a !== null && (a.childLanes |= i), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (s = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, s && t !== null && (s = 31 - Wt(i), e = c.hiddenUpdates, a = e[s], a === null ? e[s] = [t] : a.push(t), t.lane = i | 536870912), c) : null;
  }
  function Ho(e) {
    if (50 < Lr)
      throw Lr = 0, Es = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var sa = {};
  function S_(e, t, i, a) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function kt(e, t, i, a) {
    return new S_(e, t, i, a);
  }
  function gu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function oi(e, t) {
    var i = e.alternate;
    return i === null ? (i = kt(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function cm(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Po(e, t, i, a, s, c) {
    var m = 0;
    if (a = e, typeof a == "function") gu(a) && (m = 1);
    else if (typeof a == "string")
      m = Q1(
        e,
        i,
        fn.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case ae:
          return e = kt(31, i, t, s), e.elementType = ae, e.lanes = c, e;
        case W:
          return Cl(i.children, s, c, t);
        case le:
          m = 8, s |= 24;
          break;
        case fe:
          return e = kt(12, i, t, s | 2), e.elementType = fe, e.lanes = c, e;
        case ee:
          return e = kt(13, i, t, s), e.elementType = ee, e.lanes = c, e;
        case K:
          return e = kt(19, i, t, s), e.elementType = K, e.lanes = c, e;
        case De:
        case z:
          return e = s | 32, e = kt(30, i, t, e), e.elementType = z, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case ge:
                m = 10;
                break e;
              case he:
                m = 9;
                break e;
              case Q:
                m = 11;
                break e;
              case oe:
                m = 14;
                break e;
              case q:
                m = 16, a = null;
                break e;
            }
          m = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = kt(m, i, t, s), t.elementType = e, t.type = a, t.lanes = c, t;
  }
  function Cl(e, t, i, a) {
    return e = kt(7, e, a, t), e.lanes = i, e;
  }
  function mu(e, t, i) {
    return e = kt(6, e, null, t), e.lanes = i, e;
  }
  function um(e) {
    var t = kt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function hu(e, t, i) {
    return t = kt(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = i, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var dm = /* @__PURE__ */ new WeakMap();
  function mn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = dm.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: ag(t)
      }, dm.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: ag(t)
    };
  }
  var ca = [], ua = 0, Lo = null, xr = 0, hn = [], vn = 0, zi = null, Hn = 1, Pn = "";
  function si(e, t) {
    ca[ua++] = xr, ca[ua++] = Lo, Lo = e, xr = t;
  }
  function fm(e, t, i) {
    hn[vn++] = Hn, hn[vn++] = Pn, hn[vn++] = zi, zi = e;
    var a = Hn;
    e = Pn;
    var s = 32 - Wt(a) - 1;
    a &= ~(1 << s), i += 1;
    var c = 32 - Wt(t) + s;
    if (30 < c) {
      var m = s - s % 5;
      c = (a & (1 << m) - 1).toString(32), a >>= m, s -= m, Hn = 1 << 32 - Wt(t) + s | i << s | a, Pn = c + e;
    } else
      Hn = 1 << c | i << s | a, Pn = e;
  }
  function Uo(e) {
    e.return !== null && (si(e, 1), fm(e, 1, 0));
  }
  function vu(e) {
    for (; e === Lo; )
      Lo = ca[--ua], ca[ua] = null, xr = ca[--ua], ca[ua] = null;
    for (; e === zi; )
      zi = hn[--vn], hn[vn] = null, Pn = hn[--vn], hn[vn] = null, Hn = hn[--vn], hn[vn] = null;
  }
  function pm(e, t) {
    hn[vn++] = Hn, hn[vn++] = Pn, hn[vn++] = zi, Hn = t.id, Pn = t.overflow, zi = e;
  }
  var St = null, Qe = null, Te = !1, Ii = null, xn = !1, xu = Error(o(519));
  function Bi(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw yr(mn(t, e)), xu;
  }
  function gm(e) {
    var t = e.stateNode, i = e.type, a = e.memoizedProps;
    switch (t[Et] = e, t[Ut] = a, i) {
      case "dialog":
        Ne("cancel", t), Ne("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Ne("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < kr.length; i++)
          Ne(kr[i], t);
        break;
      case "source":
        Ne("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Ne("error", t), Ne("load", t);
        break;
      case "details":
        Ne("toggle", t);
        break;
      case "input":
        Ne("invalid", t), Eg(
          t,
          a.value,
          a.defaultValue,
          a.checked,
          a.defaultChecked,
          a.type,
          a.name,
          !0
        );
        break;
      case "select":
        Ne("invalid", t);
        break;
      case "textarea":
        Ne("invalid", t), Dg(t, a.value, a.defaultValue, a.children);
    }
    i = a.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || a.suppressHydrationWarning === !0 || Iv(t.textContent, i) ? (a.popover != null && (Ne("beforetoggle", t), Ne("toggle", t)), a.onScroll != null && Ne("scroll", t), a.onScrollEnd != null && Ne("scrollend", t), a.onClick != null && (t.onclick = Bn), t = !0) : t = !1, t || Bi(e, !0);
  }
  function ko(e) {
    for (St = e.return; St; )
      switch (St.tag) {
        case 5:
        case 31:
        case 13:
          xn = !1;
          return;
        case 27:
        case 3:
          xn = !0;
          return;
        default:
          St = St.return;
      }
  }
  function da(e) {
    if (e !== St) return !1;
    if (!Te) return ko(e), Te = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || Xd(e.type, e.memoizedProps)), i = !i), i && Qe && Bi(e), ko(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Qe = ex(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Qe = ex(e);
    } else
      t === 27 ? (t = Qe, Ji(e.type) ? (e = lf, lf = null, Qe = e) : Qe = t) : Qe = St ? bn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function wl() {
    Qe = St = null, Te = !1;
  }
  function yu() {
    var e = Ii;
    return e !== null && (Gt === null ? Gt = e : Gt.push.apply(
      Gt,
      e
    ), Ii = null), e;
  }
  function yr(e) {
    Ii === null ? Ii = [e] : Ii.push(e);
  }
  var bu = yt(null), Rl = null, ci = null;
  function Hi(e, t, i) {
    Pe(bu, t._currentValue), t._currentValue = i;
  }
  function ui(e) {
    e._currentValue = bu.current, We(bu);
  }
  function Vo(e, t, i) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function Su(e, t, i, a) {
    var s = e.child;
    for (s !== null && (s.return = e); s !== null; ) {
      var c = s.dependencies;
      if (c !== null) {
        var m = s.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var C = c;
          c = s;
          for (var T = 0; T < t.length; T++)
            if (C.context === t[T]) {
              c.lanes |= i, C = c.alternate, C !== null && (C.lanes |= i), Vo(
                c.return,
                i,
                e
              ), a || (m = null);
              break e;
            }
          c = C.next;
        }
      } else if (s.tag === 18) {
        if (m = s.return, m === null) throw Error(o(341));
        m.lanes |= i, c = m.alternate, c !== null && (c.lanes |= i), Vo(m, i, e), m = null;
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null ? (s.lanes |= i, m = s.alternate, m !== null && (m.lanes |= i), Vo(
          s.return,
          i,
          e
        ), m = s.child, m = m !== null ? m.sibling : null) : m = s.child;
      if (m !== null) m.return = s;
      else
        for (m = s; m !== null; ) {
          if (m === e) {
            m = null;
            break;
          }
          if (s = m.sibling, s !== null) {
            s.return = m.return, m = s;
            break;
          }
          m = m.return;
        }
      s = m;
    }
  }
  function El(e, t, i, a) {
    e = null;
    for (var s = t, c = !1; s !== null; ) {
      if (!c) {
        if ((s.flags & 524288) !== 0) c = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var m = s.alternate;
        if (m === null) throw Error(o(387));
        if (m = m.memoizedProps, m !== null) {
          var C = s.type;
          tn(s.pendingProps.value, m.value) || (e !== null ? e.push(C) : e = [C]);
        }
      } else if (s === ti.current) {
        if (m = s.alternate, m === null) throw Error(o(387));
        m.memoizedState.memoizedState !== s.memoizedState.memoizedState && (e !== null ? e.push(Ba) : e = [Ba]);
      }
      s = s.return;
    }
    return e !== null && Su(
      t,
      e,
      i,
      a
    ), t.flags |= 262144, e !== null;
  }
  function Fo(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!tn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function jl(e) {
    Rl = e, ci = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function jt(e) {
    return mm(Rl, e);
  }
  function Go(e, t) {
    return Rl === null && jl(e), mm(e, t);
  }
  function mm(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, ci === null) {
      if (e === null) throw Error(o(308));
      ci = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ci = ci.next = t;
    return i;
  }
  var __ = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(i, a) {
        e.push(a);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(i) {
        return i();
      });
    };
  }, C_ = n.unstable_scheduleCallback, w_ = n.unstable_NormalPriority, ut = {
    $$typeof: ge,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function _u() {
    return {
      controller: new __(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function br(e) {
    e.refCount--, e.refCount === 0 && C_(w_, function() {
      e.controller.abort();
    });
  }
  function hm(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        i.indexOf(a) === -1 && i.push(a);
      }
    }
  }
  var Sr = null;
  function R_(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var _r = null, Cu = 0, Dl = 0, fa = null;
  function E_(e, t) {
    if (_r === null) {
      var i = _r = [];
      Cu = 0, Dl = Ld(), fa = {
        status: "pending",
        value: void 0,
        then: function(a) {
          i.push(a);
        }
      };
    }
    return Cu++, t.then(vm, vm), t;
  }
  function vm() {
    if (--Cu === 0 && (Sr = null, _r !== null)) {
      fa !== null && (fa.status = "fulfilled");
      var e = _r;
      _r = null, Dl = 0, fa = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function j_(e, t) {
    var i = [], a = {
      status: "pending",
      value: null,
      reason: null,
      then: function(s) {
        i.push(s);
      }
    };
    return e.then(
      function() {
        a.status = "fulfilled", a.value = t;
        for (var s = 0; s < i.length; s++) (0, i[s])(t);
      },
      function(s) {
        for (a.status = "rejected", a.reason = s, s = 0; s < i.length; s++)
          (0, i[s])(void 0);
      }
    ), a;
  }
  var xm = te.S;
  te.S = function(e, t) {
    if (uv = Kt(), typeof t == "object" && t !== null && typeof t.then == "function" && E_(e, t), Sr !== null)
      for (var i = Aa; i !== null; )
        hm(i, Sr), i = i.next;
    if (i = e.types, i !== null) {
      for (var a = Aa; a !== null; )
        hm(a, i), a = a.next;
      if (Dl !== 0) {
        a = Sr, a === null && (a = Sr = []);
        for (var s = 0; s < i.length; s++) {
          var c = i[s];
          a.indexOf(c) === -1 && a.push(c);
        }
      }
    }
    xm !== null && xm(e, t);
  };
  var Tl = yt(null);
  function wu() {
    var e = Tl.current;
    return e !== null ? e : Xe.pooledCache;
  }
  function qo(e, t) {
    t === null ? Pe(Tl, Tl.current) : Pe(Tl, t.pool);
  }
  function ym() {
    var e = wu();
    return e === null ? null : { parent: ut._currentValue, pool: e };
  }
  var pa = Error(o(460)), Ru = Error(o(474)), Yo = Error(o(542)), $o = { then: function() {
  } };
  function bm(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Sm(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Bn, Bn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Cm(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Bn, Bn);
        else {
          if (e = Xe, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = t, e.status = "pending", e.then(
            function(a) {
              if (t.status === "pending") {
                var s = t;
                s.status = "fulfilled", s.value = a;
              }
            },
            function(a) {
              if (t.status === "pending") {
                var s = t;
                s.status = "rejected", s.reason = a;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, Cm(e), e;
        }
        throw Ol = t, pa;
    }
  }
  function Al(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Ol = i, pa) : i;
    }
  }
  var Ol = null;
  function _m() {
    if (Ol === null) throw Error(o(459));
    var e = Ol;
    return Ol = null, e;
  }
  function Cm(e) {
    if (e === pa || e === Yo)
      throw Error(o(483));
  }
  var ga = null, Cr = 0;
  function Xo(e) {
    var t = Cr;
    return Cr += 1, ga === null && (ga = []), Sm(ga, e, t);
  }
  function Pi(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Qo(e, t) {
    throw t.$$typeof === G ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function wm(e) {
    function t(B, O) {
      if (e) {
        var U = B.deletions;
        U === null ? (B.deletions = [O], B.flags |= 16) : U.push(O);
      }
    }
    function i(B, O) {
      if (!e) return null;
      for (; O !== null; )
        t(B, O), O = O.sibling;
      return null;
    }
    function a(B) {
      for (var O = /* @__PURE__ */ new Map(); B !== null; )
        B.key === null ? O.set(B.index, B) : O.set(B.key, B), B = B.sibling;
      return O;
    }
    function s(B, O) {
      return B = oi(B, O), B.index = 0, B.sibling = null, B;
    }
    function c(B, O, U) {
      return B.index = U, e ? (U = B.alternate, U !== null ? (U = U.index, U < O ? (B.flags |= 2, O) : U) : (B.flags |= 134217730, O)) : (B.flags |= 1048576, O);
    }
    function m(B) {
      return e && B.alternate === null && (B.flags |= 134217730), B;
    }
    function C(B, O, U, Y) {
      return O === null || O.tag !== 6 ? (O = mu(U, B.mode, Y), O.return = B, O) : (O = s(O, U), O.return = B, O);
    }
    function T(B, O, U, Y) {
      var ue = U.type;
      return ue === W ? (B = F(
        B,
        O,
        U.props.children,
        Y,
        U.key
      ), Pi(B, U), B) : O !== null && (O.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === q && Al(ue) === O.type) ? (O = s(O, U.props), Pi(O, U), O.return = B, O) : (O = Po(
        U.type,
        U.key,
        U.props,
        null,
        B.mode,
        Y
      ), Pi(O, U), O.return = B, O);
    }
    function P(B, O, U, Y) {
      return O === null || O.tag !== 4 || O.stateNode.containerInfo !== U.containerInfo || O.stateNode.implementation !== U.implementation ? (O = hu(U, B.mode, Y), O.return = B, O) : (O = s(O, U.children || []), O.return = B, O);
    }
    function F(B, O, U, Y, ue) {
      return O === null || O.tag !== 7 ? (O = Cl(
        U,
        B.mode,
        Y,
        ue
      ), O.return = B, O) : (O = s(O, U), O.return = B, O);
    }
    function $(B, O, U) {
      if (typeof O == "string" && O !== "" || typeof O == "number" || typeof O == "bigint")
        return O = mu(
          "" + O,
          B.mode,
          U
        ), O.return = B, O;
      if (typeof O == "object" && O !== null) {
        switch (O.$$typeof) {
          case k:
            return U = Po(
              O.type,
              O.key,
              O.props,
              null,
              B.mode,
              U
            ), Pi(U, O), U.return = B, U;
          case X:
            return O = hu(
              O,
              B.mode,
              U
            ), O.return = B, O;
          case q:
            return O = Al(O), $(B, O, U);
        }
        if (ie(O) || se(O))
          return O = Cl(
            O,
            B.mode,
            U,
            null
          ), O.return = B, O;
        if (typeof O.then == "function")
          return $(B, Xo(O), U);
        if (O.$$typeof === ge)
          return $(
            B,
            Go(B, O),
            U
          );
        Qo(B, O);
      }
      return null;
    }
    function I(B, O, U, Y) {
      var ue = O !== null ? O.key : null;
      if (typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint")
        return ue !== null ? null : C(B, O, "" + U, Y);
      if (typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case k:
            return U.key === ue ? T(B, O, U, Y) : null;
          case X:
            return U.key === ue ? P(B, O, U, Y) : null;
          case q:
            return U = Al(U), I(B, O, U, Y);
        }
        if (ie(U) || se(U))
          return ue !== null ? null : F(B, O, U, Y, null);
        if (typeof U.then == "function")
          return I(
            B,
            O,
            Xo(U),
            Y
          );
        if (U.$$typeof === ge)
          return I(
            B,
            O,
            Go(B, U),
            Y
          );
        Qo(B, U);
      }
      return null;
    }
    function V(B, O, U, Y, ue) {
      if (typeof Y == "string" && Y !== "" || typeof Y == "number" || typeof Y == "bigint")
        return B = B.get(U) || null, C(O, B, "" + Y, ue);
      if (typeof Y == "object" && Y !== null) {
        switch (Y.$$typeof) {
          case k:
            return B = B.get(
              Y.key === null ? U : Y.key
            ) || null, T(O, B, Y, ue);
          case X:
            return B = B.get(
              Y.key === null ? U : Y.key
            ) || null, P(O, B, Y, ue);
          case q:
            return Y = Al(Y), V(
              B,
              O,
              U,
              Y,
              ue
            );
        }
        if (ie(Y) || se(Y))
          return B = B.get(U) || null, F(O, B, Y, ue, null);
        if (typeof Y.then == "function")
          return V(
            B,
            O,
            U,
            Xo(Y),
            ue
          );
        if (Y.$$typeof === ge)
          return V(
            B,
            O,
            U,
            Go(O, Y),
            ue
          );
        Qo(O, Y);
      }
      return null;
    }
    function ne(B, O, U, Y) {
      for (var ue = null, Ie = null, me = O, ve = O = 0, pt = null; me !== null && ve < U.length; ve++) {
        me.index > ve ? (pt = me, me = null) : pt = me.sibling;
        var Be = I(
          B,
          me,
          U[ve],
          Y
        );
        if (Be === null) {
          me === null && (me = pt);
          break;
        }
        e && me && Be.alternate === null && t(B, me), O = c(Be, O, ve), Ie === null ? ue = Be : Ie.sibling = Be, Ie = Be, me = pt;
      }
      if (ve === U.length)
        return i(B, me), Te && si(B, ve), ue;
      if (me === null) {
        for (; ve < U.length; ve++)
          me = $(B, U[ve], Y), me !== null && (O = c(
            me,
            O,
            ve
          ), Ie === null ? ue = me : Ie.sibling = me, Ie = me);
        return Te && si(B, ve), ue;
      }
      for (me = a(me); ve < U.length; ve++)
        pt = V(
          me,
          B,
          ve,
          U[ve],
          Y
        ), pt !== null && (e && (Be = pt.alternate, Be !== null && me.delete(Be.key === null ? ve : Be.key)), O = c(
          pt,
          O,
          ve
        ), Ie === null ? ue = pt : Ie.sibling = pt, Ie = pt);
      return e && me.forEach(function(il) {
        return t(B, il);
      }), Te && si(B, ve), ue;
    }
    function pe(B, O, U, Y) {
      if (U == null) throw Error(o(151));
      for (var ue = null, Ie = null, me = O, ve = O = 0, pt = null, Be = U.next(); me !== null && !Be.done; ve++, Be = U.next()) {
        me.index > ve ? (pt = me, me = null) : pt = me.sibling;
        var il = I(B, me, Be.value, Y);
        if (il === null) {
          me === null && (me = pt);
          break;
        }
        e && me && il.alternate === null && t(B, me), O = c(il, O, ve), Ie === null ? ue = il : Ie.sibling = il, Ie = il, me = pt;
      }
      if (Be.done)
        return i(B, me), Te && si(B, ve), ue;
      if (me === null) {
        for (; !Be.done; ve++, Be = U.next())
          Be = $(B, Be.value, Y), Be !== null && (O = c(Be, O, ve), Ie === null ? ue = Be : Ie.sibling = Be, Ie = Be);
        return Te && si(B, ve), ue;
      }
      for (me = a(me); !Be.done; ve++, Be = U.next())
        Be = V(me, B, ve, Be.value, Y), Be !== null && (e && (pt = Be.alternate, pt !== null && me.delete(
          pt.key === null ? ve : pt.key
        )), O = c(Be, O, ve), Ie === null ? ue = Be : Ie.sibling = Be, Ie = Be);
      return e && me.forEach(function(oC) {
        return t(B, oC);
      }), Te && si(B, ve), ue;
    }
    function Ee(B, O, U, Y) {
      if (typeof U == "object" && U !== null && U.type === W && U.key === null && U.props.ref === void 0 && (U = U.props.children), typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case k:
            e: {
              for (var ue = U.key; O !== null; ) {
                if (O.key === ue) {
                  if (ue = U.type, ue === W) {
                    if (O.tag === 7) {
                      i(
                        B,
                        O.sibling
                      ), Y = s(
                        O,
                        U.props.children
                      ), Pi(Y, U), Y.return = B, B = Y;
                      break e;
                    }
                  } else if (O.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === q && Al(ue) === O.type) {
                    i(
                      B,
                      O.sibling
                    ), Y = s(O, U.props), Pi(Y, U), Y.return = B, B = Y;
                    break e;
                  }
                  i(B, O);
                  break;
                } else t(B, O);
                O = O.sibling;
              }
              U.type === W ? (Y = Cl(
                U.props.children,
                B.mode,
                Y,
                U.key
              ), Pi(Y, U), Y.return = B, B = Y) : (Y = Po(
                U.type,
                U.key,
                U.props,
                null,
                B.mode,
                Y
              ), Pi(Y, U), Y.return = B, B = Y);
            }
            return m(B);
          case X:
            e: {
              for (ue = U.key; O !== null; ) {
                if (O.key === ue)
                  if (O.tag === 4 && O.stateNode.containerInfo === U.containerInfo && O.stateNode.implementation === U.implementation) {
                    i(
                      B,
                      O.sibling
                    ), Y = s(O, U.children || []), Y.return = B, B = Y;
                    break e;
                  } else {
                    i(B, O);
                    break;
                  }
                else t(B, O);
                O = O.sibling;
              }
              Y = hu(U, B.mode, Y), Y.return = B, B = Y;
            }
            return m(B);
          case q:
            return U = Al(U), Ee(
              B,
              O,
              U,
              Y
            );
        }
        if (ie(U))
          return ne(
            B,
            O,
            U,
            Y
          );
        if (se(U)) {
          if (ue = se(U), typeof ue != "function") throw Error(o(150));
          return U = ue.call(U), pe(
            B,
            O,
            U,
            Y
          );
        }
        if (typeof U.then == "function")
          return Ee(
            B,
            O,
            Xo(U),
            Y
          );
        if (U.$$typeof === ge)
          return Ee(
            B,
            O,
            Go(B, U),
            Y
          );
        Qo(B, U);
      }
      return typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint" ? (U = "" + U, O !== null && O.tag === 6 ? (i(B, O.sibling), Y = s(O, U), Y.return = B, B = Y) : (i(B, O), Y = mu(U, B.mode, Y), Y.return = B, B = Y), m(B)) : i(B, O);
    }
    return function(B, O, U, Y) {
      try {
        Cr = 0;
        var ue = Ee(
          B,
          O,
          U,
          Y
        );
        return ga = null, ue;
      } catch (me) {
        if (me === pa || me === Yo) throw me;
        var Ie = kt(29, me, null, B.mode);
        return Ie.lanes = Y, Ie.return = B, Ie;
      } finally {
      }
    };
  }
  var Nl = wm(!0), Rm = wm(!1), Li = !1;
  function Eu(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function ju(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ui(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ki(e, t, i) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Ue & 2) !== 0) {
      var s = a.pending;
      return s === null ? t.next = t : (t.next = s.next, s.next = t), a.pending = t, t = Ho(e), sm(e, null, i), t;
    }
    return Bo(e, a, t, i), Ho(e);
  }
  function wr(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, fg(e, i);
    }
  }
  function Du(e, t) {
    var i = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, i === a)) {
      var s = null, c = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var m = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          c === null ? s = c = m : c = c.next = m, i = i.next;
        } while (i !== null);
        c === null ? s = c = t : c = c.next = t;
      } else s = c = t;
      i = {
        baseState: a.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: c,
        shared: a.shared,
        callbacks: a.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var Tu = !1;
  function Rr() {
    if (Tu) {
      var e = fa;
      if (e !== null) throw e;
    }
  }
  function Er(e, t, i, a) {
    Tu = !1;
    var s = e.updateQueue;
    Li = !1;
    var c = s.firstBaseUpdate, m = s.lastBaseUpdate, C = s.shared.pending;
    if (C !== null) {
      s.shared.pending = null;
      var T = C, P = T.next;
      T.next = null, m === null ? c = P : m.next = P, m = T;
      var F = e.alternate;
      F !== null && (F = F.updateQueue, C = F.lastBaseUpdate, C !== m && (C === null ? F.firstBaseUpdate = P : C.next = P, F.lastBaseUpdate = T));
    }
    if (c !== null) {
      var $ = s.baseState;
      m = 0, F = P = T = null, C = c;
      do {
        var I = C.lane & -536870913, V = I !== C.lane;
        if (V ? (ze & I) === I : (a & I) === I) {
          I !== 0 && I === Dl && (Tu = !0), F !== null && (F = F.next = {
            lane: 0,
            tag: C.tag,
            payload: C.payload,
            callback: null,
            next: null
          });
          e: {
            var ne = e, pe = C;
            I = t;
            var Ee = i;
            switch (pe.tag) {
              case 1:
                if (ne = pe.payload, typeof ne == "function") {
                  $ = ne.call(Ee, $, I);
                  break e;
                }
                $ = ne;
                break e;
              case 3:
                ne.flags = ne.flags & -65537 | 128;
              case 0:
                if (ne = pe.payload, I = typeof ne == "function" ? ne.call(Ee, $, I) : ne, I == null) break e;
                $ = L({}, $, I);
                break e;
              case 2:
                Li = !0;
            }
          }
          I = C.callback, I !== null && (e.flags |= 64, V && (e.flags |= 8192), V = s.callbacks, V === null ? s.callbacks = [I] : V.push(I));
        } else
          V = {
            lane: I,
            tag: C.tag,
            payload: C.payload,
            callback: C.callback,
            next: null
          }, F === null ? (P = F = V, T = $) : F = F.next = V, m |= I;
        if (C = C.next, C === null) {
          if (C = s.shared.pending, C === null)
            break;
          V = C, C = V.next, V.next = null, s.lastBaseUpdate = V, s.shared.pending = null;
        }
      } while (!0);
      F === null && (T = $), s.baseState = T, s.firstBaseUpdate = P, s.lastBaseUpdate = F, c === null && (s.shared.lanes = 0), Xi |= m, e.lanes = m, e.memoizedState = $;
    }
  }
  function Em(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function jm(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Em(i[e], t);
  }
  var Vi = yt(null), Zo = yt(0);
  function Dm(e, t) {
    e = mi, Pe(Zo, e), Pe(Vi, t), mi = e | t.baseLanes;
  }
  function Au() {
    Pe(Zo, mi), Pe(Vi, Vi.current);
  }
  function Ou() {
    mi = Zo.current, We(Vi), We(Zo);
  }
  var Dt = yt(null), zt = null;
  function Fi(e) {
    var t = e.alternate;
    Pe(Tt, Tt.current & 1), Pe(Dt, e), zt === null && (t === null || Vi.current !== null || t.memoizedState !== null) && (zt = e);
  }
  function Nu(e) {
    Pe(Tt, Tt.current), Pe(Dt, e), zt === null && (zt = e);
  }
  function Tm(e) {
    e.tag === 22 ? (Pe(Tt, Tt.current), Pe(Dt, e), zt === null && (zt = e)) : Gi();
  }
  function Gi() {
    Pe(Tt, Tt.current), Pe(Dt, Dt.current);
  }
  function nn(e) {
    We(Dt), zt === e && (zt = null), We(Tt);
  }
  var Tt = yt(0);
  function jr(e, t) {
    Pe(Dt, Dt.current), Pe(Tt, t);
  }
  function Mu(e) {
    We(Tt), We(Dt), zt === e && (zt = null);
  }
  function Ko(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || tf(i) || nf(i)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var di = 0, Re = null, Ye = null, dt = null, Jo = !1, ma = !1, Ml = !1, Wo = 0, Dr = 0, ha = null, D_ = 0;
  function it() {
    throw Error(o(321));
  }
  function zu(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!tn(e[i], t[i])) return !1;
    return !0;
  }
  function Iu(e, t, i, a, s, c) {
    return di = c, Re = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, te.H = e === null || e.memoizedState === null ? fh : ph, Ml = !1, c = i(a, s), Ml = !1, ma && (c = Om(
      t,
      i,
      a,
      s
    )), Am(e), c;
  }
  function Am(e) {
    te.H = rs;
    var t = Ye !== null && Ye.next !== null;
    if (di = 0, dt = Ye = Re = null, Jo = !1, Dr = 0, ha = null, t) throw Error(o(300));
    e === null || ft || (e = e.dependencies, e !== null && Fo(e) && (ft = !0));
  }
  function Om(e, t, i, a) {
    Re = e;
    var s = 0;
    do {
      if (ma && (ha = null), Dr = 0, ma = !1, 25 <= s) throw Error(o(301));
      if (s += 1, dt = Ye = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      te.H = B_, c = t(i, a);
    } while (ma);
    return c;
  }
  function T_() {
    var e = te.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Tr(t) : t, e = e.useState()[0], (Ye !== null ? Ye.memoizedState : null) !== e && (Re.flags |= 1024), t;
  }
  function Bu() {
    var e = Wo !== 0;
    return Wo = 0, e;
  }
  function Hu(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function Pu(e) {
    if (Jo) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Jo = !1;
    }
    di = 0, dt = Ye = Re = null, ma = !1, Dr = Wo = 0, ha = null;
  }
  function Ht() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return dt === null ? Re.memoizedState = dt = e : dt = dt.next = e, dt;
  }
  function rt() {
    if (Ye === null) {
      var e = Re.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Ye.next;
    var t = dt === null ? Re.memoizedState : dt.next;
    if (t !== null)
      dt = t, Ye = e;
    else {
      if (e === null)
        throw Re.alternate === null ? Error(o(467)) : Error(o(310));
      Ye = e, e = {
        memoizedState: Ye.memoizedState,
        baseState: Ye.baseState,
        baseQueue: Ye.baseQueue,
        queue: Ye.queue,
        next: null
      }, dt === null ? Re.memoizedState = dt = e : dt = dt.next = e;
    }
    return dt;
  }
  function es() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Tr(e) {
    var t = Dr;
    return Dr += 1, ha === null && (ha = []), e = Sm(ha, e, t), t = Re, (dt === null ? t.memoizedState : dt.next) === null && (t = t.alternate, te.H = t === null || t.memoizedState === null ? fh : ph), e;
  }
  function ts(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Tr(e);
      if (e.$$typeof === Z) return;
      if (e.$$typeof === ge) return jt(e);
    }
    throw Error(o(438, String(e)));
  }
  function Lu(e) {
    var t = null, i = Re.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var a = Re.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(s) {
          return s.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = es(), Re.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), a = 0; a < e; a++)
        i[a] = Je;
    return t.index++, i;
  }
  function fi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function ns(e) {
    var t = rt();
    return Uu(t, Ye, e);
  }
  function Uu(e, t, i) {
    var a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = i;
    var s = e.baseQueue, c = a.pending;
    if (c !== null) {
      if (s !== null) {
        var m = s.next;
        s.next = c.next, c.next = m;
      }
      t.baseQueue = s = c, a.pending = null;
    }
    if (c = e.baseState, s === null) e.memoizedState = c;
    else {
      t = s.next;
      var C = m = null, T = null, P = t, F = !1;
      do {
        var $ = P.lane & -536870913;
        if ($ !== P.lane ? (ze & $) === $ : (di & $) === $) {
          var I = P.revertLane;
          if (I === 0)
            T !== null && (T = T.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: P.action,
              hasEagerState: P.hasEagerState,
              eagerState: P.eagerState,
              next: null
            }), $ === Dl && (F = !0);
          else if ((di & I) === I) {
            P = P.next, I === Dl && (F = !0);
            continue;
          } else
            $ = {
              lane: 0,
              revertLane: P.revertLane,
              gesture: null,
              action: P.action,
              hasEagerState: P.hasEagerState,
              eagerState: P.eagerState,
              next: null
            }, T === null ? (C = T = $, m = c) : T = T.next = $, Re.lanes |= I, Xi |= I;
          $ = P.action, Ml && i(c, $), c = P.hasEagerState ? P.eagerState : i(c, $);
        } else
          I = {
            lane: $,
            revertLane: P.revertLane,
            gesture: P.gesture,
            action: P.action,
            hasEagerState: P.hasEagerState,
            eagerState: P.eagerState,
            next: null
          }, T === null ? (C = T = I, m = c) : T = T.next = I, Re.lanes |= $, Xi |= $;
        P = P.next;
      } while (P !== null && P !== t);
      if (T === null ? m = c : T.next = C, !tn(c, e.memoizedState) && (ft = !0, F && (i = fa, i !== null)))
        throw i;
      e.memoizedState = c, e.baseState = m, e.baseQueue = T, a.lastRenderedState = c;
    }
    return s === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function ku(e) {
    var t = rt(), i = t.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var a = i.dispatch, s = i.pending, c = t.memoizedState;
    if (s !== null) {
      i.pending = null;
      var m = s = s.next;
      do
        c = e(c, m.action), m = m.next;
      while (m !== s);
      tn(c, t.memoizedState) || (ft = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), i.lastRenderedState = c;
    }
    return [c, a];
  }
  function Nm(e, t, i) {
    var a = Re, s = rt(), c = Te;
    if (c) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = t();
    var m = !tn(
      (Ye || s).memoizedState,
      i
    );
    if (m && (s.memoizedState = i, ft = !0), s = s.queue, Gu(Im.bind(null, a, s, e), [
      e
    ]), e = s.getSnapshot !== t || m || dt !== null && (dt.memoizedState.tag & 1) !== 0, va(
      e ? 9 : 8,
      { destroy: void 0 },
      zm.bind(null, a, s, i, t),
      null
    ), e) {
      if (a.flags |= 2048, Xe === null) throw Error(o(349));
      c || (di & 127) !== 0 || Mm(a, t, i);
    }
    return i;
  }
  function Mm(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Re.updateQueue, t === null ? (t = es(), Re.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function zm(e, t, i, a) {
    t.value = i, t.getSnapshot = a, Bm(t) && Hm(e);
  }
  function Im(e, t, i) {
    return i(function() {
      Bm(t) && Hm(e);
    });
  }
  function Bm(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !tn(e, i);
    } catch {
      return !0;
    }
  }
  function Hm(e) {
    var t = _l(e, 2);
    t !== null && qt(t, e, 2);
  }
  function Vu(e) {
    var t = Ht();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), Ml) {
        Oi(!0);
        try {
          i();
        } finally {
          Oi(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: fi,
      lastRenderedState: e
    }, t;
  }
  function Pm(e, t, i, a) {
    return e.baseState = i, Uu(
      e,
      Ye,
      typeof a == "function" ? a : fi
    );
  }
  function A_(e, t, i, a, s) {
    if (as(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: s,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(m) {
          c.listeners.push(m);
        }
      };
      te.T !== null ? i(!0) : c.isTransition = !1, a(c), i = t.pending, i === null ? (c.next = t.pending = c, Lm(t, c)) : (c.next = i.next, t.pending = i.next = c);
    }
  }
  function Lm(e, t) {
    var i = t.action, a = t.payload, s = e.state;
    if (t.isTransition) {
      var c = te.T, m = {};
      m.types = c !== null ? c.types : null, te.T = m;
      try {
        var C = i(s, a), T = te.S;
        T !== null && T(m, C), Um(e, t, C);
      } catch (P) {
        Fu(e, t, P);
      } finally {
        c !== null && m.types !== null && (c.types = m.types), te.T = c;
      }
    } else
      try {
        c = i(s, a), Um(e, t, c);
      } catch (P) {
        Fu(e, t, P);
      }
  }
  function Um(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(a) {
        km(e, t, a);
      },
      function(a) {
        return Fu(e, t, a);
      }
    ) : km(e, t, i);
  }
  function km(e, t, i) {
    t.status = "fulfilled", t.value = i, Vm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Lm(e, i)));
  }
  function Fu(e, t, i) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = i, Vm(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function Vm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Fm(e, t) {
    return t;
  }
  function Gm(e, t) {
    if (Te) {
      var i = Xe.formState;
      if (i !== null) {
        e: {
          var a = Re;
          if (Te) {
            if (Qe) {
              t: {
                for (var s = Qe, c = xn; s.nodeType !== 8; ) {
                  if (!c) {
                    s = null;
                    break t;
                  }
                  if (s = bn(
                    s.nextSibling
                  ), s === null) {
                    s = null;
                    break t;
                  }
                }
                c = s.data, s = c === "F!" || c === "F" ? s : null;
              }
              if (s) {
                Qe = bn(
                  s.nextSibling
                ), a = s.data === "F!";
                break e;
              }
            }
            Bi(a);
          }
          a = !1;
        }
        a && (t = i[0]);
      }
    }
    return i = Ht(), i.memoizedState = i.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Fm,
      lastRenderedState: t
    }, i.queue = a, i = ch.bind(
      null,
      Re,
      a
    ), a.dispatch = i, a = Vu(!1), c = Qu.bind(
      null,
      Re,
      !1,
      a.queue
    ), a = Ht(), s = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = s, i = A_.bind(
      null,
      Re,
      s,
      c,
      i
    ), s.dispatch = i, a.memoizedState = e, [t, i, !1];
  }
  function qm(e) {
    var t = rt();
    return Ym(t, Ye, e);
  }
  function Ym(e, t, i) {
    if (t = Uu(
      e,
      t,
      Fm
    )[0], e = ns(fi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = Tr(t);
      } catch (m) {
        throw m === pa ? Yo : m;
      }
    else a = t;
    t = rt();
    var s = t.queue, c = s.dispatch;
    return i !== t.memoizedState && (Re.flags |= 2048, va(
      9,
      { destroy: void 0 },
      O_.bind(null, s, i),
      null
    )), [a, c, e];
  }
  function O_(e, t) {
    e.action = t;
  }
  function $m(e) {
    var t = rt(), i = Ye;
    if (i !== null)
      return Ym(t, i, e);
    rt(), t = t.memoizedState, i = rt();
    var a = i.queue.dispatch;
    return i.memoizedState = e, [t, a, !1];
  }
  function va(e, t, i, a) {
    return e = { tag: e, create: i, deps: a, inst: t, next: null }, t = Re.updateQueue, t === null && (t = es(), Re.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (a = i.next, i.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Xm() {
    return rt().memoizedState;
  }
  function is(e, t, i, a) {
    var s = Ht();
    Re.flags |= e, s.memoizedState = va(
      1 | t,
      { destroy: void 0 },
      i,
      a === void 0 ? null : a
    );
  }
  function ls(e, t, i, a) {
    var s = rt();
    a = a === void 0 ? null : a;
    var c = s.memoizedState.inst;
    Ye !== null && a !== null && zu(a, Ye.memoizedState.deps) ? s.memoizedState = va(t, c, i, a) : (Re.flags |= e, s.memoizedState = va(
      1 | t,
      c,
      i,
      a
    ));
  }
  function Qm(e, t) {
    is(8390656, 8, e, t);
  }
  function Gu(e, t) {
    ls(2048, 8, e, t);
  }
  function N_(e) {
    Re.flags |= 4;
    var t = Re.updateQueue;
    if (t === null)
      t = es(), Re.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Zm(e) {
    var t = rt().memoizedState;
    return N_({ ref: t, nextImpl: e }), function() {
      if ((Ue & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Km(e, t) {
    return ls(4, 2, e, t);
  }
  function Jm(e, t) {
    return ls(4, 4, e, t);
  }
  function Wm(e, t) {
    if (typeof t == "function") {
      e = e();
      var i = t(e);
      return function() {
        typeof i == "function" ? i() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function eh(e, t, i) {
    i = i != null ? i.concat([e]) : null, ls(4, 4, Wm.bind(null, t, e), i);
  }
  function qu() {
  }
  function th(e, t) {
    var i = rt();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    return t !== null && zu(t, a[1]) ? a[0] : (i.memoizedState = [e, t], e);
  }
  function nh(e, t) {
    var i = rt();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    if (t !== null && zu(t, a[1]))
      return a[0];
    if (a = e(), Ml) {
      Oi(!0);
      try {
        e();
      } finally {
        Oi(!1);
      }
    }
    return i.memoizedState = [a, t], a;
  }
  function Yu(e, t, i) {
    return i === void 0 || (di & 1073741824) !== 0 && (ze & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = fv(), Re.lanes |= e, Xi |= e, i);
  }
  function ih(e, t, i, a) {
    return tn(i, t) ? i : Vi.current !== null ? (e = Yu(e, i, a), tn(e, t) || (ft = !0), e) : (di & 106) === 0 || (di & 1073741824) !== 0 && (ze & 261930) === 0 ? (ft = !0, e.memoizedState = i) : (e = fv(), Re.lanes |= e, Xi |= e, t);
  }
  function lh(e, t, i, a, s) {
    var c = ce.p;
    ce.p = c !== 0 && 8 > c ? c : 8;
    var m = te.T, C = {};
    C.types = m !== null ? m.types : null, te.T = C, Qu(e, !1, t, i);
    try {
      var T = s(), P = te.S;
      if (P !== null && P(C, T), T !== null && typeof T == "object" && typeof T.then == "function") {
        var F = j_(
          T,
          a
        );
        Ar(
          e,
          t,
          F,
          on(e)
        );
      } else
        Ar(
          e,
          t,
          a,
          on(e)
        );
    } catch ($) {
      Ar(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: $ },
        on()
      );
    } finally {
      ce.p = c, m !== null && C.types !== null && (m.types = C.types), te.T = m;
    }
  }
  function M_() {
  }
  function $u(e, t, i, a) {
    if (e.tag !== 5) throw Error(o(476));
    var s = ah(e).queue;
    lh(
      e,
      s,
      t,
      _e,
      i === null ? M_ : function() {
        return rh(e), i(a);
      }
    );
  }
  function ah(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: _e,
      baseState: _e,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: fi,
        lastRenderedState: _e
      },
      next: null
    };
    var i = {};
    return t.next = {
      memoizedState: i,
      baseState: i,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: fi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function rh(e) {
    var t = ah(e);
    t.next === null && (t = e.alternate.memoizedState), Ar(
      e,
      t.next.queue,
      {},
      on()
    );
  }
  function Xu() {
    return jt(Ba);
  }
  function oh() {
    return rt().memoizedState;
  }
  function sh() {
    return rt().memoizedState;
  }
  function z_(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = on();
          e = Ui(i);
          var a = ki(t, e, i);
          a !== null && (qt(a, t, i), wr(a, t, i)), t = { cache: _u() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function I_(e, t, i) {
    var a = on();
    i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, as(e) ? uh(t, i) : (i = pu(e, t, i, a), i !== null && (qt(i, e, a), dh(i, t, a)));
  }
  function ch(e, t, i) {
    var a = on();
    Ar(e, t, i, a);
  }
  function Ar(e, t, i, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (as(e)) uh(t, s);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var m = t.lastRenderedState, C = c(m, i);
          if (s.hasEagerState = !0, s.eagerState = C, tn(C, m))
            return Bo(e, t, s, 0), Xe === null && Io(), !1;
        } catch {
        } finally {
        }
      if (i = pu(e, t, s, a), i !== null)
        return qt(i, e, a), dh(i, t, a), !0;
    }
    return !1;
  }
  function Qu(e, t, i, a) {
    if (a = {
      lane: 2,
      revertLane: Ld(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, as(e)) {
      if (t) throw Error(o(479));
    } else
      t = pu(
        e,
        i,
        a,
        2
      ), t !== null && qt(t, e, 2);
  }
  function as(e) {
    var t = e.alternate;
    return e === Re || t !== null && t === Re;
  }
  function uh(e, t) {
    ma = Jo = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function dh(e, t, i) {
    if ((i & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, fg(e, i);
    }
  }
  var rs = {
    readContext: jt,
    use: ts,
    useCallback: it,
    useContext: it,
    useEffect: it,
    useImperativeHandle: it,
    useLayoutEffect: it,
    useInsertionEffect: it,
    useMemo: it,
    useReducer: it,
    useRef: it,
    useState: it,
    useDebugValue: it,
    useDeferredValue: it,
    useTransition: it,
    useSyncExternalStore: it,
    useId: it,
    useHostTransitionStatus: it,
    useFormState: it,
    useActionState: it,
    useOptimistic: it,
    useMemoCache: it,
    useCacheRefresh: it,
    useEffectEvent: it
  }, fh = {
    readContext: jt,
    use: ts,
    useCallback: function(e, t) {
      return Ht().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: jt,
    useEffect: Qm,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, is(
        4194308,
        4,
        Wm.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return is(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      is(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Ht();
      t = t === void 0 ? null : t;
      var a = e();
      if (Ml) {
        Oi(!0);
        try {
          e();
        } finally {
          Oi(!1);
        }
      }
      return i.memoizedState = [a, t], a;
    },
    useReducer: function(e, t, i) {
      var a = Ht();
      if (i !== void 0) {
        var s = i(t);
        if (Ml) {
          Oi(!0);
          try {
            i(t);
          } finally {
            Oi(!1);
          }
        }
      } else s = t;
      return a.memoizedState = a.baseState = s, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: s
      }, a.queue = e, e = e.dispatch = I_.bind(
        null,
        Re,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = Ht();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = Vu(e);
      var t = e.queue, i = ch.bind(null, Re, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = Ht();
      return Yu(i, e, t);
    },
    useTransition: function() {
      var e = Vu(!1);
      return e = lh.bind(
        null,
        Re,
        e.queue,
        !0,
        !1
      ), Ht().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var a = Re, s = Ht();
      if (Te) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = t(), Xe === null)
          throw Error(o(349));
        (ze & 127) !== 0 || Mm(a, t, i);
      }
      s.memoizedState = i;
      var c = { value: i, getSnapshot: t };
      return s.queue = c, Qm(Im.bind(null, a, c, e), [
        e
      ]), a.flags |= 2048, va(
        9,
        { destroy: void 0 },
        zm.bind(
          null,
          a,
          c,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Ht(), t = Xe.identifierPrefix;
      if (Te) {
        var i = Pn, a = Hn;
        i = (a & ~(1 << 32 - Wt(a) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = Wo++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = D_++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Xu,
    useFormState: Gm,
    useActionState: Gm,
    useOptimistic: function(e) {
      var t = Ht();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = Qu.bind(
        null,
        Re,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: Lu,
    useCacheRefresh: function() {
      return Ht().memoizedState = z_.bind(
        null,
        Re
      );
    },
    useEffectEvent: function(e) {
      var t = Ht(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((Ue & 2) !== 0)
          throw Error(o(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, ph = {
    readContext: jt,
    use: ts,
    useCallback: th,
    useContext: jt,
    useEffect: Gu,
    useImperativeHandle: eh,
    useInsertionEffect: Km,
    useLayoutEffect: Jm,
    useMemo: nh,
    useReducer: ns,
    useRef: Xm,
    useState: function() {
      return ns(fi);
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = rt();
      return ih(
        i,
        Ye.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = ns(fi)[0], t = rt().memoizedState;
      return [
        typeof e == "boolean" ? e : Tr(e),
        t
      ];
    },
    useSyncExternalStore: Nm,
    useId: oh,
    useHostTransitionStatus: Xu,
    useFormState: qm,
    useActionState: qm,
    useOptimistic: function(e, t) {
      var i = rt();
      return Pm(i, Ye, e, t);
    },
    useMemoCache: Lu,
    useCacheRefresh: sh,
    useEffectEvent: Zm
  }, B_ = {
    readContext: jt,
    use: ts,
    useCallback: th,
    useContext: jt,
    useEffect: Gu,
    useImperativeHandle: eh,
    useInsertionEffect: Km,
    useLayoutEffect: Jm,
    useMemo: nh,
    useReducer: ku,
    useRef: Xm,
    useState: function() {
      return ku(fi);
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = rt();
      return Ye === null ? Yu(i, e, t) : ih(
        i,
        Ye.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = ku(fi)[0], t = rt().memoizedState;
      return [
        typeof e == "boolean" ? e : Tr(e),
        t
      ];
    },
    useSyncExternalStore: Nm,
    useId: oh,
    useHostTransitionStatus: Xu,
    useFormState: $m,
    useActionState: $m,
    useOptimistic: function(e, t) {
      var i = rt();
      return Ye !== null ? Pm(i, Ye, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: Lu,
    useCacheRefresh: sh,
    useEffectEvent: Zm
  };
  function Zu(e, t, i, a) {
    t = e.memoizedState, i = i(a, t), i = i == null ? t : L({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var Ku = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var a = on(), s = Ui(a);
      s.payload = t, i != null && (s.callback = i), t = ki(e, s, a), t !== null && (qt(t, e, a), wr(t, e, a));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var a = on(), s = Ui(a);
      s.tag = 1, s.payload = t, i != null && (s.callback = i), t = ki(e, s, a), t !== null && (qt(t, e, a), wr(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = on(), a = Ui(i);
      a.tag = 2, t != null && (a.callback = t), t = ki(e, a, i), t !== null && (qt(t, e, i), wr(t, e, i));
    }
  };
  function gh(e, t, i, a, s, c, m) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, c, m) : t.prototype && t.prototype.isPureReactComponent ? !hr(i, a) || !hr(s, c) : !0;
  }
  function mh(e, t, i, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, a), t.state !== e && Ku.enqueueReplaceState(t, t.state, null);
  }
  function zl(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var a in t)
        a !== "ref" && (i[a] = t[a]);
    }
    if (e = e.defaultProps) {
      i === t && (i = L({}, i));
      for (var s in e)
        i[s] === void 0 && (i[s] = e[s]);
    }
    return i;
  }
  function hh(e) {
    zo(e);
  }
  function vh(e) {
    console.error(e);
  }
  function xh(e) {
    zo(e);
  }
  function os(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function yh(e, t, i) {
    try {
      var a = e.onCaughtError;
      a(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (s) {
      setTimeout(function() {
        throw s;
      });
    }
  }
  function Ju(e, t, i) {
    return i = Ui(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      os(e, t);
    }, i;
  }
  function bh(e) {
    return e = Ui(e), e.tag = 3, e;
  }
  function Sh(e, t, i, a) {
    var s = i.type.getDerivedStateFromError;
    if (typeof s == "function") {
      var c = a.value;
      e.payload = function() {
        return s(c);
      }, e.callback = function() {
        yh(t, i, a);
      };
    }
    var m = i.stateNode;
    m !== null && typeof m.componentDidCatch == "function" && (e.callback = function() {
      yh(t, i, a), typeof s != "function" && (Qi === null ? Qi = /* @__PURE__ */ new Set([this]) : Qi.add(this));
      var C = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: C !== null ? C : ""
      });
    });
  }
  function H_(e, t, i, a, s) {
    if (i.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = i.alternate, t !== null && El(
        t,
        i,
        s,
        !0
      ), i = Dt.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return zt === null ? Ds() : i.alternate === null && lt === 0 && (lt = 3), i.flags &= -257, i.flags |= 65536, i.lanes = s, a === $o ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), Bd(e, a, s)), !1;
          case 22:
            return i.flags |= 65536, a === $o ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : i.add(a)), Bd(e, a, s)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return Bd(e, a, s), Ds(), !1;
    }
    if (Te)
      return t = Dt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = s, a !== xu && (e = Error(o(422), { cause: a }), yr(mn(e, i)))) : (a !== xu && (t = Error(o(423), {
        cause: a
      }), yr(
        mn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, s &= -s, e.lanes |= s, a = mn(a, i), s = Ju(
        e.stateNode,
        a,
        s
      ), Du(e, s), lt !== 4 && (lt = 2)), !1;
    var c = Error(o(520), { cause: a });
    if (c = mn(c, i), Pr === null ? Pr = [c] : Pr.push(c), lt !== 4 && (lt = 2), t === null) return !0;
    a = mn(a, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = s & -s, i.lanes |= e, e = Ju(i.stateNode, a, e), Du(i, e), !1;
        case 1:
          if (t = i.type, c = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Qi === null || !Qi.has(c))))
            return i.flags |= 65536, s &= -s, i.lanes |= s, s = bh(s), Sh(
              s,
              e,
              i,
              a
            ), Du(i, s), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var Wu = Error(o(461)), ft = !1;
  function ht(e, t, i, a) {
    t.child = e === null ? Rm(t, null, i, a) : Nl(
      t,
      e.child,
      i,
      a
    );
  }
  function _h(e, t, i, a, s) {
    i = i.render;
    var c = t.ref;
    if ("ref" in a) {
      var m = {};
      for (var C in a)
        C !== "ref" && (m[C] = a[C]);
    } else m = a;
    return jl(t), a = Iu(
      e,
      t,
      i,
      m,
      c,
      s
    ), C = Bu(), e !== null && !ft ? (Hu(e, t, s), pi(e, t, s)) : (Te && C && Uo(t), t.flags |= 1, ht(e, t, a, s), t.child);
  }
  function Ch(e, t, i, a, s) {
    if (e === null) {
      var c = i.type;
      return typeof c == "function" && !gu(c) && c.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = c, wh(
        e,
        t,
        c,
        a,
        s
      )) : (e = Po(
        i.type,
        null,
        a,
        t,
        t.mode,
        s
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !od(e, s)) {
      var m = c.memoizedProps;
      if (i = i.compare, i = i !== null ? i : hr, i(m, a) && e.ref === t.ref)
        return pi(e, t, s);
    }
    return t.flags |= 1, e = oi(c, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function wh(e, t, i, a, s) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (hr(c, a) && e.ref === t.ref)
        if (ft = !1, t.pendingProps = a = c, od(e, s))
          (e.flags & 131072) !== 0 && (ft = !0);
        else
          return t.lanes = e.lanes, pi(e, t, s);
    }
    return ed(
      e,
      t,
      i,
      a,
      s
    );
  }
  function Rh(e, t, i, a) {
    var s = a.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | i : i, e !== null) {
          for (a = t.child = e.child, s = 0; a !== null; )
            s = s | a.lanes | a.childLanes, a = a.sibling;
          a = s & ~c;
        } else a = 0, t.child = null;
        return Eh(
          e,
          t,
          c,
          i,
          a
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && qo(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? Dm(t, c) : Au(), Tm(t);
      else
        return a = t.lanes = 536870912, Eh(
          e,
          t,
          c !== null ? c.baseLanes | i : i,
          i,
          a
        );
    } else
      c !== null ? (qo(t, c.cachePool), Dm(t, c), Gi(), t.memoizedState = null) : (e !== null && qo(t, null), Au(), Gi());
    return ht(e, t, s, i), t.child;
  }
  function Or(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Eh(e, t, i, a, s) {
    var c = wu();
    return c = c === null ? null : { parent: ut._currentValue, pool: c }, t.memoizedState = {
      baseLanes: i,
      cachePool: c
    }, e !== null && qo(t, null), Au(), Tm(t), e !== null && El(e, t, a, !0), t.childLanes = s, null;
  }
  function ss(e, t) {
    return t = cs(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function jh(e, t, i) {
    return Nl(t, e.child, null, i), e = ss(t, t.pendingProps), e.flags |= 2, nn(t), t.memoizedState = null, e;
  }
  function P_(e, t, i) {
    var a = t.pendingProps, s = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Te) {
        if (a.mode === "hidden")
          return e = ss(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Or(null, e);
        if (Nu(t), (e = Qe) ? (e = Wv(
          e,
          xn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Pn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = um(e), i.return = t, t.child = i, St = t, Qe = null)) : e = null, e === null) throw Bi(t);
        return t.lanes = 536870912, null;
      }
      return ss(t, a);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var m = c.dehydrated;
      if (Nu(t), s)
        if (t.flags & 256)
          t.flags &= -257, t = jh(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (ft || El(e, t, i, !1), s = (i & e.childLanes) !== 0, ft || s) {
        if (Vi.current === null) {
          if (a = Xe, a !== null && (m = pg(a, i), m !== 0 && m !== c.retryLane))
            throw c.retryLane = m, _l(e, m), qt(a, e, m), Wu;
          Ds();
        }
        t = jh(
          e,
          t,
          i
        );
      } else
        e = c.treeContext, Qe = bn(m.nextSibling), St = t, Te = !0, Ii = null, xn = !1, e !== null && pm(t, e), t = ss(t, a), t.flags |= 134221824;
      return t;
    }
    return e = oi(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function xa(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(o(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function ed(e, t, i, a, s) {
    return jl(t), i = Iu(
      e,
      t,
      i,
      a,
      void 0,
      s
    ), a = Bu(), e !== null && !ft ? (Hu(e, t, s), pi(e, t, s)) : (Te && a && Uo(t), t.flags |= 1, ht(e, t, i, s), t.child);
  }
  function Dh(e, t, i, a, s, c) {
    return jl(t), t.updateQueue = null, i = Om(
      t,
      a,
      i,
      s
    ), Am(e), a = Bu(), e !== null && !ft ? (Hu(e, t, c), pi(e, t, c)) : (Te && a && Uo(t), t.flags |= 1, ht(e, t, i, c), t.child);
  }
  function Th(e, t, i, a, s) {
    if (jl(t), t.stateNode === null) {
      var c = sa, m = i.contextType;
      typeof m == "object" && m !== null && (c = jt(m)), c = new i(a, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Ku, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = a, c.state = t.memoizedState, c.refs = {}, Eu(t), m = i.contextType, c.context = typeof m == "object" && m !== null ? jt(m) : sa, c.state = t.memoizedState, m = i.getDerivedStateFromProps, typeof m == "function" && (Zu(
        t,
        i,
        m,
        a
      ), c.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (m = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), m !== c.state && Ku.enqueueReplaceState(c, c.state, null), Er(t, a, c, s), Rr(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      c = t.stateNode;
      var C = t.memoizedProps, T = zl(i, C);
      c.props = T;
      var P = c.context, F = i.contextType;
      m = sa, typeof F == "object" && F !== null && (m = jt(F));
      var $ = i.getDerivedStateFromProps;
      F = typeof $ == "function" || typeof c.getSnapshotBeforeUpdate == "function", C = t.pendingProps !== C, F || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (C || P !== m) && mh(
        t,
        c,
        a,
        m
      ), Li = !1;
      var I = t.memoizedState;
      c.state = I, Er(t, a, c, s), Rr(), P = t.memoizedState, C || I !== P || Li ? (typeof $ == "function" && (Zu(
        t,
        i,
        $,
        a
      ), P = t.memoizedState), (T = Li || gh(
        t,
        i,
        T,
        a,
        I,
        P,
        m
      )) ? (F || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = P), c.props = a, c.state = P, c.context = m, a = T) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      c = t.stateNode, ju(e, t), m = t.memoizedProps, F = zl(i, m), c.props = F, $ = t.pendingProps, I = c.context, P = i.contextType, T = sa, typeof P == "object" && P !== null && (T = jt(P)), C = i.getDerivedStateFromProps, (P = typeof C == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (m !== $ || I !== T) && mh(
        t,
        c,
        a,
        T
      ), Li = !1, I = t.memoizedState, c.state = I, Er(t, a, c, s), Rr();
      var V = t.memoizedState;
      m !== $ || I !== V || Li || e !== null && e.dependencies !== null && Fo(e.dependencies) ? (typeof C == "function" && (Zu(
        t,
        i,
        C,
        a
      ), V = t.memoizedState), (F = Li || gh(
        t,
        i,
        F,
        a,
        I,
        V,
        T
      ) || e !== null && e.dependencies !== null && Fo(e.dependencies)) ? (P || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(a, V, T), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        a,
        V,
        T
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = V), c.props = a, c.state = V, c.context = T, a = F) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return c = a, xa(e, t), a = (t.flags & 128) !== 0, c || a ? (c = t.stateNode, i = a && typeof i.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && a ? (t.child = Nl(
      t,
      e.child,
      null,
      s
    ), t.child = Nl(
      t,
      null,
      i,
      s
    )) : ht(e, t, i, s), t.memoizedState = c.state, e = t.child) : e = pi(
      e,
      t,
      s
    ), e;
  }
  function Ah(e, t, i, a) {
    return wl(), t.flags |= 256, ht(e, t, i, a), t.child;
  }
  var td = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function nd(e) {
    return { baseLanes: e, cachePool: ym() };
  }
  function id(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= rn), e;
  }
  function Oh(e, t, i) {
    var a = t.pendingProps, s = !1, c = (t.flags & 128) !== 0, m;
    if ((m = c) || (m = e !== null && e.memoizedState === null ? !1 : (Tt.current & 2) !== 0), m && (s = !0, t.flags &= -129), m = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Te) {
        if (s ? Fi(t) : Gi(), (e = Qe) ? (e = Wv(
          e,
          xn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Pn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = um(e), i.return = t, t.child = i, St = t, Qe = null)) : e = null, e === null) throw Bi(t);
        return nf(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = a.children, a = a.fallback, s ? (Gi(), s = t.mode, c = cs(
        { mode: "hidden", children: c },
        s
      ), a = Cl(
        a,
        s,
        i,
        null
      ), c.return = t, a.return = t, c.sibling = a, t.child = c, a = t.child, a.memoizedState = nd(i), a.childLanes = id(
        e,
        m,
        i
      ), t.memoizedState = td, Or(null, a)) : (Fi(t), ld(t, c));
    }
    var C = e.memoizedState;
    if (C !== null) {
      var T = C.dehydrated;
      if (T !== null)
        return L_(
          e,
          t,
          c,
          m,
          a,
          T,
          C,
          i
        );
    }
    return s ? (Gi(), s = a.fallback, c = t.mode, C = e.child, T = C.sibling, a = oi(C, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = C.subtreeFlags & 1206910976, T !== null ? s = oi(T, s) : (s = Cl(
      s,
      c,
      i,
      null
    ), s.flags |= 2), s.return = t, a.return = t, a.sibling = s, t.child = a, Or(null, a), a = t.child, s = e.child.memoizedState, s === null ? s = nd(i) : (c = s.cachePool, c !== null ? (C = ut._currentValue, c = c.parent !== C ? { parent: C, pool: C } : c) : c = ym(), s = {
      baseLanes: s.baseLanes | i,
      cachePool: c
    }), a.memoizedState = s, a.childLanes = id(
      e,
      m,
      i
    ), t.memoizedState = td, Or(e.child, a)) : (Fi(t), i = e.child, e = i.sibling, i = oi(i, {
      mode: "visible",
      children: a.children
    }), i.return = t, i.sibling = null, e !== null && (m = t.deletions, m === null ? (t.deletions = [e], t.flags |= 16) : m.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function ld(e, t) {
    return t = cs(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function cs(e, t) {
    return e = kt(22, e, null, t), e.lanes = 0, e;
  }
  function us(e, t, i) {
    return Nl(t, e.child, null, i), e = ld(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function L_(e, t, i, a, s, c, m, C) {
    if (i)
      return t.flags & 256 ? (Fi(t), t.flags &= -257, us(
        e,
        t,
        C
      )) : t.memoizedState !== null ? (Gi(), t.child = e.child, t.flags |= 128, null) : (Gi(), c = s.fallback, m = t.mode, s = cs(
        { mode: "visible", children: s.children },
        m
      ), c = Cl(
        c,
        m,
        C,
        null
      ), c.flags |= 2, s.return = t, c.return = t, s.sibling = c, t.child = s, Nl(t, e.child, null, C), s = t.child, s.memoizedState = nd(C), s.childLanes = id(
        e,
        a,
        C
      ), t.memoizedState = td, Or(null, s));
    if (Fi(t), nf(c)) {
      if (a = c.nextSibling && c.nextSibling.dataset, a) var T = a.dgst;
      return a = T, a !== "" && (s = Error(o(419)), s.stack = "", s.digest = a, yr({ value: s, source: null, stack: null })), us(
        e,
        t,
        C
      );
    }
    if (ft || El(e, t, C, !1), a = (C & e.childLanes) !== 0, ft || a) {
      if (Vi.current !== null)
        return us(
          e,
          t,
          C
        );
      if (a = Xe, a !== null && (s = pg(
        a,
        C
      ), s !== 0 && s !== m.retryLane))
        throw m.retryLane = s, _l(e, s), qt(a, e, s), Wu;
      return tf(c) || Ds(), us(
        e,
        t,
        C
      );
    }
    return tf(c) ? (t.flags |= 192, t.child = e.child, null) : (e = m.treeContext, Qe = bn(c.nextSibling), St = t, Te = !0, Ii = null, xn = !1, e !== null && pm(t, e), t = ld(
      t,
      s.children
    ), t.flags |= 134221824, t);
  }
  function Nh(e, t, i) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), Vo(e.return, t, i);
  }
  function Mh(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Ko(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function ds(e, t, i, a, s, c) {
    var m = e.memoizedState;
    m === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: i,
      tailMode: s,
      treeForkCount: c
    } : (m.isBackwards = t, m.rendering = null, m.renderingStartTime = 0, m.last = a, m.tail = i, m.tailMode = s, m.treeForkCount = c);
  }
  function ad(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function rd(e, t, i) {
    var a = t.pendingProps, s = a.revealOrder, c = a.tail;
    a = a.children;
    var m = Tt.current;
    if (t.flags & 128)
      return jr(t, m), null;
    var C = (m & 2) !== 0;
    if (C ? (m = m & 1 | 2, t.flags |= 128) : m &= 1, jr(t, m), s === "backwards" && e !== null ? (ad(e), ht(e, t, a, i), ad(e)) : ht(e, t, a, i), a = Te ? xr : 0, !C && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Nh(e, i, t);
        else if (e.tag === 19)
          Nh(e, i, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (s) {
      case "backwards":
        i = Mh(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null, ad(t)), ds(
          t,
          !0,
          s,
          null,
          c,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, s = t.child, t.child = null; s !== null; ) {
          if (e = s.alternate, e !== null && Ko(e) === null) {
            t.child = s;
            break;
          }
          e = s.sibling, s.sibling = i, i = s, s = e;
        }
        ds(
          t,
          !0,
          i,
          null,
          c,
          a
        );
        break;
      case "together":
        ds(
          t,
          !1,
          null,
          null,
          void 0,
          a
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        i = Mh(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null), ds(
          t,
          !1,
          s,
          i,
          c,
          a
        );
    }
    return t.child;
  }
  function zh(e, t, i) {
    var a = t.pendingProps;
    return Hi(t, t.type, a.value), ht(e, t, a.children, i), t.child;
  }
  function pi(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), Xi |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (El(
          e,
          t,
          i,
          !1
        ), (i & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(o(153));
    if (t.child !== null) {
      for (e = t.child, i = oi(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = oi(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function od(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Fo(e)));
  }
  function U_(e, t, i) {
    switch (t.tag) {
      case 3:
        ho(t, t.stateNode.containerInfo), Hi(t, ut, e.memoizedState.cache), wl();
        break;
      case 27:
      case 5:
        zc(t);
        break;
      case 4:
        ho(t, t.stateNode.containerInfo);
        break;
      case 10:
        Hi(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Nu(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null)
            return Fi(t), t.flags |= 128, null;
          a = El(
            e,
            t,
            i,
            !1
          );
          var s = t.child.childLanes;
          return a || (i & s) !== 0 ? Oh(e, t, i) : (Fi(t), e = pi(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        Fi(t);
        break;
      case 19:
        if (t.flags & 128)
          return rd(
            e,
            t,
            i
          );
        if (s = (e.flags & 128) !== 0, a = (i & t.childLanes) !== 0, a || (El(
          e,
          t,
          i,
          !1
        ), a = (i & t.childLanes) !== 0), s) {
          if (a)
            return rd(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (s = t.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), jr(t, Tt.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, Rh(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        Hi(t, ut, e.memoizedState.cache);
    }
    return pi(e, t, i);
  }
  function Ih(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        ft = !0;
      else {
        if (!od(e, i) && (t.flags & 128) === 0)
          return ft = !1, U_(
            e,
            t,
            i
          );
        ft = (e.flags & 131072) !== 0;
      }
    else
      ft = !1, Te && (t.flags & 1048576) !== 0 && fm(t, xr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = Al(t.elementType), t.type = e, typeof e == "function")
            gu(e) ? (a = zl(e, a), t.tag = 1, t = Th(
              null,
              t,
              e,
              a,
              i
            )) : (t.tag = 0, t = ed(
              null,
              t,
              e,
              a,
              i
            ));
          else {
            if (e != null) {
              var s = e.$$typeof;
              if (s === Q) {
                t.tag = 11, t = _h(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === oe) {
                t.tag = 14, t = Ch(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === ge) {
                t.tag = 10, t.type = e, t = zh(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = we(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return ed(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return a = t.type, s = zl(
          a,
          t.pendingProps
        ), Th(
          e,
          t,
          a,
          s,
          i
        );
      case 3:
        e: {
          if (ho(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          a = t.pendingProps;
          var c = t.memoizedState;
          s = c.element, ju(e, t), Er(t, a, null, i);
          var m = t.memoizedState;
          if (a = m.cache, Hi(t, ut, a), a !== c.cache && Su(
            t,
            [ut],
            i,
            !0
          ), Rr(), a = m.element, c.isDehydrated)
            if (c = {
              element: a,
              isDehydrated: !1,
              cache: m.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = Ah(
                e,
                t,
                a,
                i
              );
              break e;
            } else if (a !== s) {
              s = mn(
                Error(o(424)),
                t
              ), yr(s), t = Ah(
                e,
                t,
                a,
                i
              );
              break e;
            } else {
              switch (e = t.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (Qe = bn(e.firstChild), St = t, Te = !0, Ii = null, xn = !0, i = Rm(
                t,
                null,
                a,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (wl(), a === s) {
              t = pi(
                e,
                t,
                i
              );
              break e;
            }
            ht(e, t, a, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return xa(e, t), e === null ? (i = rx(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : Te || (t.stateNode = Lv(
          t.type,
          t.pendingProps,
          In.current,
          t
        )) : t.memoizedState = rx(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return zc(t), e === null && Te && (a = t.stateNode = nx(
          t.type,
          t.pendingProps,
          In.current
        ), St = t, xn = !0, s = Qe, Ji(t.type) ? (lf = s, Qe = bn(a.firstChild)) : Qe = s), ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), xa(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Te && ((s = a = Qe) && (a = z1(
          a,
          t.type,
          t.pendingProps,
          xn
        ), a !== null ? (t.stateNode = a, St = t, Qe = bn(a.firstChild), xn = !1, s = !0) : s = !1), s || Bi(t)), zc(t), s = t.type, c = t.pendingProps, m = e !== null ? e.memoizedProps : null, a = c.children, Xd(s, c) ? a = null : m !== null && Xd(s, m) && (t.flags |= 32), t.memoizedState !== null && (s = Iu(
          e,
          t,
          T_,
          null,
          null,
          i
        ), Ba._currentValue = s), xa(e, t), ht(e, t, a, i), t.child;
      case 6:
        return e === null && Te && ((e = i = Qe) && (i = I1(
          i,
          t.pendingProps,
          xn
        ), i !== null ? (t.stateNode = i, St = t, Qe = null, e = !0) : e = !1), e || Bi(t)), null;
      case 13:
        return Oh(e, t, i);
      case 4:
        return ho(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = Nl(
          t,
          null,
          a,
          i
        ) : ht(e, t, a, i), t.child;
      case 11:
        return _h(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return a = t.pendingProps, xa(e, t), ht(e, t, a, i), t.child;
      case 8:
        return ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return zh(e, t, i);
      case 9:
        return s = t.type._context, a = t.pendingProps.children, jl(t), s = jt(s), a = a(s), t.flags |= 1, ht(e, t, a, i), t.child;
      case 14:
        return Ch(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return wh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return rd(e, t, i);
      case 31:
        return P_(e, t, i);
      case 22:
        return Rh(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return jl(t), a = jt(ut), e === null ? (s = wu(), s === null && (s = Xe, c = _u(), s.pooledCache = c, c.refCount++, c !== null && (s.pooledCacheLanes |= i), s = c), t.memoizedState = { parent: a, cache: s }, Eu(t), Hi(t, ut, s)) : ((e.lanes & i) !== 0 && (ju(e, t), Er(t, null, null, i), Rr()), s = e.memoizedState, c = t.memoizedState, s.parent !== a ? (s = { parent: a, cache: a }, t.memoizedState = s, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = s), Hi(t, ut, a)) : (a = c.cache, Hi(t, ut, a), a !== s.cache && Su(
          t,
          [ut],
          i,
          !0
        ))), ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Te && Uo(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : xa(e, t), ht(e, t, a.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function gi(e) {
    e.flags |= 4;
  }
  function sd(e, t, i, a, s) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = i === null ? ux(t, a) : ux(t, a) && (a.src !== i.src || a.srcSet !== i.srcSet)), c) {
      if (e.flags |= 16777216, (s & 335544128) === s)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (hv()) e.flags |= 8192;
        else
          throw Ol = $o, Ru;
    } else e.flags &= -16777217;
  }
  function Bh(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !dx(t))
      if (hv()) e.flags |= 8192;
      else
        throw Ol = $o, Ru;
  }
  function fs(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? ug() : 536870912, e.lanes |= t, Ca |= t);
  }
  function Nr(e, t) {
    if (!Te)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var i = e.tail, a = null; i !== null; )
            i.alternate !== null && (a = i), i = i.sibling;
          a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null;
          break;
        default:
          for (t = e.tail, i = null; t !== null; )
            t.alternate !== null && (i = t), t = t.sibling;
          i === null ? e.tail = null : i.sibling = null;
      }
  }
  function Ze(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, a = 0;
    if (t)
      for (var s = e.child; s !== null; )
        i |= s.lanes | s.childLanes, a |= s.subtreeFlags & 1206910976, a |= s.flags & 1206910976, s.return = e, s = s.sibling;
    else
      for (s = e.child; s !== null; )
        i |= s.lanes | s.childLanes, a |= s.subtreeFlags, a |= s.flags, s.return = e, s = s.sibling;
    return e.subtreeFlags |= a, e.childLanes = i, t;
  }
  function k_(e, t, i) {
    var a = t.pendingProps;
    switch (vu(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ze(t), null;
      case 1:
        return Ze(t), null;
      case 3:
        return i = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), ui(ut), Ql(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (da(t) ? gi(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, yu())), Ze(t), null;
      case 26:
        var s = t.type, c = t.memoizedState;
        return e === null ? (gi(t), c !== null ? (Ze(t), Bh(t, c)) : (Ze(t), sd(
          t,
          s,
          null,
          a,
          i
        ))) : c ? c !== e.memoizedState ? (gi(t), Ze(t), Bh(t, c)) : (Ze(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && gi(t), Ze(t), sd(
          t,
          s,
          e,
          a,
          i
        )), null;
      case 27:
        if (vo(t), i = In.current, s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && gi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ze(t), t.subtreeFlags &= -33554433, null;
          }
          e = fn.current, da(t) ? gm(t) : (e = nx(s, a, i), t.stateNode = e, gi(t));
        }
        return Ze(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (vo(t), s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && gi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ze(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = fn.current, da(t))
            gm(t);
          else {
            var m = Fr(
              In.current
            );
            switch (c) {
              case 1:
                c = m.createElementNS(
                  "http://www.w3.org/2000/svg",
                  s
                );
                break;
              case 2:
                c = m.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  s
                );
                break;
              default:
                switch (s) {
                  case "svg":
                    c = m.createElementNS(
                      "http://www.w3.org/2000/svg",
                      s
                    );
                    break;
                  case "math":
                    c = m.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      s
                    );
                    break;
                  case "script":
                    c = m.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof a.is == "string" ? m.createElement("select", {
                      is: a.is
                    }) : m.createElement("select"), a.multiple ? c.multiple = !0 : a.size && (c.size = a.size);
                    break;
                  default:
                    c = typeof a.is == "string" ? m.createElement(s, { is: a.is }) : m.createElement(s);
                }
            }
            c[Et] = t, c[Ut] = a;
            e: for (m = t.child; m !== null; ) {
              if (m.tag === 5 || m.tag === 6)
                c.appendChild(m.stateNode);
              else if (m.tag !== 4 && m.tag !== 27 && m.child !== null) {
                m.child.return = m, m = m.child;
                continue;
              }
              if (m === t) break e;
              for (; m.sibling === null; ) {
                if (m.return === null || m.return === t)
                  break e;
                m = m.return;
              }
              m.sibling.return = m.return, m = m.sibling;
            }
            t.stateNode = c;
            e: switch (Ot(c, s, a), s) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                a = !!a.autoFocus;
                break e;
              case "img":
                a = !0;
                break e;
              default:
                a = !1;
            }
            a && gi(t);
          }
        }
        return Ze(t), t.subtreeFlags &= -33554433, sd(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && gi(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = In.current, da(t)) {
            if (e = t.stateNode, i = t.memoizedProps, a = null, s = St, s !== null)
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            e[Et] = t, e = !!(e.nodeValue === i || a !== null && a.suppressHydrationWarning === !0 || Iv(e.nodeValue, i)), e || Bi(t, !0);
          } else
            e = Fr(e).createTextNode(
              a
            ), e[Et] = t, t.stateNode = e;
        }
        return Ze(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = da(t), i !== null) {
            if (e === null) {
              if (!a) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[Et] = t;
            } else
              wl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ze(t), e = !1;
          } else
            i = yu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (nn(t), t) : (nn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return Ze(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (s = da(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!s) throw Error(o(318));
              if (s = t.memoizedState, s = s !== null ? s.dehydrated : null, !s) throw Error(o(317));
              s[Et] = t;
            } else
              wl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ze(t), s = !1;
          } else
            s = yu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = s), s = !0;
          if (!s)
            return t.flags & 256 ? (nn(t), t) : (nn(t), null);
        }
        return nn(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = a !== null, e = e !== null && e.memoizedState !== null, i && (a = t.child, s = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (s = a.alternate.memoizedState.cachePool.pool), c = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (c = a.memoizedState.cachePool.pool), c !== s && (a.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), fs(t, t.updateQueue), Ze(t), null);
      case 4:
        return Ql(), e === null && Fd(t.stateNode.containerInfo), t.flags |= 67108864, Ze(t), null;
      case 10:
        return ui(t.type), Ze(t), null;
      case 19:
        if (Mu(t), a = t.memoizedState, a === null) return Ze(t), null;
        if (s = (t.flags & 128) !== 0, c = a.rendering, c === null)
          if (s) Nr(a, !1);
          else {
            if (lt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = Ko(e), c !== null) {
                  for (t.flags |= 128, Nr(a, !1), e = c.updateQueue, t.updateQueue = e, fs(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    cm(i, e), i = i.sibling;
                  return jr(
                    t,
                    Tt.current & 1 | 2
                  ), Te && si(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && Kt() > ws && (t.flags |= 128, s = !0, Nr(a, !1), t.lanes = 4194304);
          }
        else {
          if (!s)
            if (e = Ko(c), e !== null) {
              if (t.flags |= 128, s = !0, e = e.updateQueue, t.updateQueue = e, fs(t, e), Nr(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !c.alternate && !Te)
                return Ze(t), null;
            } else
              2 * Kt() - a.renderingStartTime > ws && i !== 536870912 && (t.flags |= 128, s = !0, Nr(a, !1), t.lanes = 4194304);
          a.isBackwards ? (c.sibling = t.child, t.child = c) : (e = a.last, e !== null ? e.sibling = c : t.child = c, a.last = c);
        }
        if (a.tail !== null) {
          e = a.tail;
          e: {
            for (i = e; i !== null; ) {
              if (i.alternate !== null) {
                i = !1;
                break e;
              }
              i = i.sibling;
            }
            i = !0;
          }
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Kt(), e.sibling = null, c = Tt.current, c = s ? c & 1 | 2 : c & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !i || Te ? jr(t, c) : (i = c, Pe(Dt, t), Pe(Tt, i), zt === null && (zt = t)), Te && si(t, a.treeForkCount), e;
        }
        return Ze(t), null;
      case 22:
      case 23:
        return nn(t), Ou(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (Ze(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ze(t), i = t.updateQueue, i !== null && fs(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== i && (t.flags |= 2048), e !== null && We(Tl), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), ui(ut), Ze(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ze(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function V_(e, t) {
    switch (vu(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return ui(ut), Ql(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return vo(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (nn(t), t.alternate === null)
            throw Error(o(340));
          wl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (nn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          wl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Mu(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Ql(), null;
      case 10:
        return ui(t.type), null;
      case 22:
      case 23:
        return nn(t), Ou(), e !== null && We(Tl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return ui(ut), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Hh(e, t) {
    switch (vu(t), t.tag) {
      case 3:
        ui(ut), Ql();
        break;
      case 26:
      case 27:
      case 5:
        vo(t);
        break;
      case 4:
        Ql();
        break;
      case 31:
        t.memoizedState !== null && nn(t);
        break;
      case 13:
        nn(t);
        break;
      case 19:
        Mu(t);
        break;
      case 10:
        ui(t.type);
        break;
      case 22:
      case 23:
        nn(t), Ou(), e !== null && We(Tl);
        break;
      case 24:
        ui(ut);
    }
  }
  function Mr(e, t) {
    try {
      var i = t.updateQueue, a = i !== null ? i.lastEffect : null;
      if (a !== null) {
        var s = a.next;
        i = s;
        do {
          if ((i.tag & e) === e) {
            a = void 0;
            var c = i.create, m = i.inst;
            a = c(), m.destroy = a;
          }
          i = i.next;
        } while (i !== s);
      }
    } catch (C) {
      Fe(t, t.return, C);
    }
  }
  function qi(e, t, i) {
    try {
      var a = t.updateQueue, s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var c = s.next;
        a = c;
        do {
          if ((a.tag & e) === e) {
            var m = a.inst, C = m.destroy;
            if (C !== void 0) {
              m.destroy = void 0, s = t;
              var T = i, P = C;
              try {
                P();
              } catch (F) {
                Fe(
                  s,
                  T,
                  F
                );
              }
            }
          }
          a = a.next;
        } while (a !== c);
      }
    } catch (F) {
      Fe(t, t.return, F);
    }
  }
  function Ph(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        jm(t, i);
      } catch (a) {
        Fe(e, e.return, a);
      }
    }
  }
  function Lh(e, t, i) {
    i.props = zl(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (a) {
      Fe(e, t, a);
    }
  }
  function Ln(e, t) {
    try {
      var i = e.ref;
      if (i !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var a = e.stateNode;
            break;
          case 30:
            var s = e.stateNode, c = ai(e.memoizedProps, s);
            (s.ref === null || s.ref.name !== c) && (s.ref = Yv(c)), a = s.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var m = new sn(e);
              x(
                e.child,
                !1,
                N1,
                m,
                void 0,
                void 0
              ), e.stateNode = m;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(a) : i.current = a;
      }
    } catch (C) {
      Fe(e, t, C);
    }
  }
  function At(e, t) {
    var i = e.ref, a = e.refCleanup;
    if (i !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (s) {
          Fe(e, t, s);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (s) {
          Fe(e, t, s);
        }
      else i.current = null;
  }
  function ps(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        Jv(
          e.stateNode,
          t[i]
        );
  }
  function Uh(e) {
    for (var t = e.return; t !== null && (ud(t) && Jv(e.stateNode, t.stateNode), !cd(t)); )
      t = t.return;
  }
  function zr(e) {
    for (var t = e.return; t !== null && (ud(t) && M1(e.stateNode, t.stateNode), !cd(t)); )
      t = t.return;
  }
  function cd(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function ud(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function dd(e) {
    var t = e.type, i = e.memoizedProps, a = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          i.autoFocus && a.focus();
          break e;
        case "img":
          i.src ? a.src = i.src : i.srcSet && (a.srcset = i.srcSet);
      }
    } catch (s) {
      Fe(e, e.return, s);
    }
  }
  function fd(e, t, i) {
    try {
      var a = e.stateNode;
      g1(a, e.type, i, t), a[Ut] = t;
    } catch (s) {
      Fe(e, e.return, s);
    }
  }
  function kh(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ji(e.type) || e.tag === 4;
  }
  function pd(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || kh(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Ji(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function gd(e, t, i, a) {
    var s = e.tag;
    if (s === 5 || s === 6)
      s = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(s, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(s), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Bn)), ps(e, a), Le = !0;
    else if (s !== 4 && (s === 27 && (ps(e, a), a = null, Ji(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (gd(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        gd(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function gs(e, t, i, a) {
    var s = e.tag;
    if (s === 5 || s === 6)
      s = e.stateNode, t ? i.insertBefore(s, t) : i.appendChild(s), ps(e, a), Le = !0;
    else if (s !== 4 && (s === 27 && (ps(e, a), a = null, Ji(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (gs(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        gs(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function Vh(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var a = e.type, s = t.attributes; s.length; )
        t.removeAttributeNode(s[0]);
      Ot(t, a, i), t[Et] = e, t[Ut] = i;
    } catch (c) {
      Fe(e, e.return, c);
    }
  }
  var ms = !1, ln = null;
  function Fh(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (ms = !0);
  }
  var Un = null;
  function Gh() {
    var e = Un;
    return Un = null, e;
  }
  var Vt = 0;
  function ya(e, t, i, a, s) {
    return Vt = 0, qh(
      e.child,
      t,
      i,
      a,
      s
    );
  }
  function qh(e, t, i, a, s) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var m = e.stateNode;
        if (a !== null) {
          var C = Kd(m);
          a.push(C), C.view && (c = !0);
        } else
          c || Kd(m).view && (c = !0);
        ms = !0, Gv(
          m,
          Vt === 0 ? t : t + "_" + Vt,
          i
        ), Vt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && s || qh(
        e.child,
        t,
        i,
        a,
        s
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function kn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? qv(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || kn(
        e.child,
        t
      )), e = e.sibling;
  }
  function hs(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (hs(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(o(544));
          var i = t.name;
          t = ri(t.default, t.share), t !== "none" && (ya(
            e,
            i,
            t,
            null,
            !1
          ) || kn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function md(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, a = e.memoizedProps, s = ai(a, i), c = ri(
        a.default,
        i.paired ? a.share : a.enter
      );
      c !== "none" ? ya(e, s, c, null, !1) ? (hs(e), i.paired || t || ja(e, a.onEnter)) : kn(e.child, !1) : hs(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        md(e, t), e = e.sibling;
    else hs(e);
  }
  function hd(e) {
    if (ln !== null && ln.size !== 0) {
      var t = ln;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, a = i.name;
              if (a != null && a !== "auto") {
                var s = t.get(a);
                if (s !== void 0) {
                  var c = ri(
                    i.default,
                    i.share
                  );
                  if (c !== "none" && (ya(
                    e,
                    a,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, s.paired = c, c.paired = s, ja(e, i.onShare)) : kn(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            hd(e);
          }
          e = e.sibling;
        }
    }
  }
  function vd(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = ai(t, e.stateNode), a = ln !== null ? ln.get(i) : void 0, s = ri(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      s !== "none" && (ya(e, i, s, null, !1) ? a !== void 0 ? (s = e.stateNode, a.paired = s, s.paired = a, ln.delete(i), ja(e, t.onShare)) : ja(e, t.onExit) : kn(e.child, !1)), ln !== null && hd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        vd(e), e = e.sibling;
    else
      ln !== null && hd(e);
  }
  function Yh(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = ai(t, e.stateNode);
        t = ri(t.default, t.update), e.flags &= -5, t !== "none" && ya(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Yh(e);
      e = e.sibling;
    }
  }
  function xd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, kn(e.child, !1));
          }
          xd(e);
        }
        e = e.sibling;
      }
  }
  function vs(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, kn(e.child, !1), xd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        vs(e), e = e.sibling;
    else xd(e);
  }
  function $h(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? kn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && $h(e), e = e.sibling;
  }
  function yd(e, t, i, a, s, c, m) {
    for (var C = !1; t !== null; ) {
      if (t.tag === 5) {
        var T = t.stateNode;
        if (c !== null && Vt < c.length) {
          var P = c[Vt], F = Kd(T);
          (P.view || F.view) && (C = !0);
          var $;
          if ($ = (e.flags & 4) === 0)
            if (F.clip) $ = !0;
            else {
              $ = P.rect;
              var I = F.rect;
              $ = $.y !== I.y || $.x !== I.x || $.height !== I.height || $.width !== I.width;
            }
          $ && (e.flags |= 4), F.abs ? F = !P.abs : (P = P.rect, F = F.rect, F = P.height !== F.height || P.width !== F.width), F && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Gv(
          T,
          Vt === 0 ? i : i + "_" + Vt,
          s
        ), C && (e.flags & 4) !== 0 || (Un === null && (Un = []), Un.push(
          T,
          Vt === 0 ? a : a + "_" + Vt,
          t.memoizedProps
        )), Vt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && m ? e.flags |= t.flags & 32 : yd(
        e,
        t.child,
        i,
        a,
        s,
        c,
        m
      ) && (C = !0));
      t = t.sibling;
    }
    return C;
  }
  function Xh(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, a = e.stateNode, s = ai(i, a), c = ri(i.default, i.update), m;
        m = e.memoizedState, e.memoizedState = null, a = e;
        var C = e.child;
        Vt = 0, s = yd(
          a,
          C,
          s,
          s,
          c,
          m,
          !1
        ), (e.flags & 4) !== 0 && s && ja(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Xh(e);
      e = e.sibling;
    }
  }
  var _t = !1, ke = !1, Vn = !1, bd = !1, Qh = typeof WeakSet == "function" ? WeakSet : Set, Ct = null, Fn = !1, Ir = !1, xs = !1, Sd = !1;
  function F_(e, t, i) {
    if (e = e.containerInfo, Yd = Ha, e = Wg(e), ou(e)) {
      if ("selectionStart" in e)
        var a = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          a = (a = e.ownerDocument) && a.defaultView || window;
          var s = a.getSelection && a.getSelection();
          if (s && s.rangeCount !== 0) {
            a = s.anchorNode;
            var c = s.anchorOffset, m = s.focusNode;
            s = s.focusOffset;
            try {
              a.nodeType, m.nodeType;
            } catch {
              a = null;
              break e;
            }
            var C = 0, T = -1, P = -1, F = 0, $ = 0, I = e, V = null;
            t: for (; ; ) {
              for (var ne; I !== a || c !== 0 && I.nodeType !== 3 || (T = C + c), I !== m || s !== 0 && I.nodeType !== 3 || (P = C + s), I.nodeType === 3 && (C += I.nodeValue.length), (ne = I.firstChild) !== null; )
                V = I, I = ne;
              for (; ; ) {
                if (I === e) break t;
                if (V === a && ++F === c && (T = C), V === m && ++$ === s && (P = C), (ne = I.nextSibling) !== null) break;
                I = V, V = I.parentNode;
              }
              I = ne;
            }
            a = T === -1 || P === -1 ? null : { start: T, end: P };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for ($d = { focusedElem: e, selectionRange: a }, Ha = !1, i = (i & 335544064) === i, Ct = t, t = i ? 9270 : 1024; Ct !== null; ) {
      if (e = Ct, i && (a = e.deletions, a !== null))
        for (c = 0; c < a.length; c++)
          i && vd(a[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && Fh(e), ys(i);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && i && vd(a), ys(i);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            i && Fh(e), ys(i);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, Ct = a) : (i && Yh(e), ys(i));
      }
    }
    ln = null;
  }
  function ys(e) {
    for (; Ct !== null; ) {
      var t = Ct, i = e, a = t.alternate, s = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((s & 1024) !== 0 && a !== null) {
            i = void 0, s = a.memoizedProps, a = a.memoizedState;
            var c = t.stateNode;
            try {
              var m = zl(
                t.type,
                s
              );
              i = c.getSnapshotBeforeUpdate(
                m,
                a
              ), c.__reactInternalSnapshotBeforeUpdate = i;
            } catch (C) {
              Fe(t, t.return, C);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, i = a.nodeType, i === 9)
              ef(a);
            else if (i === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  ef(a);
                  break;
                default:
                  a.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          i && a !== null && (i = ai(
            a.memoizedProps,
            a.stateNode
          ), s = t.memoizedProps, s = ri(s.default, s.update), s !== "none" && ya(
            a,
            i,
            s,
            a.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(o(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, Ct = a;
        break;
      }
      Ct = t.return;
    }
  }
  function Zh(e, t, i) {
    var a = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Gn(e, i), a & 4 && Mr(5, i);
        break;
      case 1:
        if (Gn(e, i), a & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (m) {
              Fe(i, i.return, m);
            }
          else {
            var s = zl(
              i.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                s,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (m) {
              Fe(
                i,
                i.return,
                m
              );
            }
          }
        a & 64 && Ph(i), a & 512 && Ln(i, i.return);
        break;
      case 3:
        if (Gn(e, i), a & 64 && (e = i.updateQueue, e !== null)) {
          if (t = null, i.child !== null)
            switch (i.child.tag) {
              case 27:
              case 5:
                t = i.child.stateNode;
                break;
              case 1:
                t = i.child.stateNode;
            }
          try {
            jm(e, t);
          } catch (m) {
            Fe(i, i.return, m);
          }
        }
        break;
      case 27:
        t === null && a & 4 && Vh(i);
      case 26:
      case 5:
        Gn(e, i), t === null && a & 4 && dd(i), a & 512 && Ln(i, i.return);
        break;
      case 12:
        Gn(e, i);
        break;
      case 31:
        Gn(e, i), a & 4 && ev(e, i);
        break;
      case 13:
        Gn(e, i), a & 4 && tv(e, i), a & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = t1.bind(
          null,
          i
        ), B1(e, i))));
        break;
      case 22:
        if (a = i.memoizedState !== null || _t, !a) {
          var c = t !== null && t.memoizedState !== null || ke;
          t = _t, s = ke, _t = a, (ke = c) && !s ? (a = 2, (i.subtreeFlags & 8772) !== 0 && (a |= 1), Tn(
            e,
            i,
            a
          )) : Gn(e, i), _t = t, ke = s;
        }
        break;
      case 30:
        Gn(e, i), a & 512 && Ln(i, i.return);
        break;
      case 7:
        a & 512 && Ln(i, i.return);
      default:
        Gn(e, i);
    }
  }
  function _d(e, t) {
    for (e = e.child; e !== null; )
      Kh(e, t), e = e.sibling;
  }
  function Kh(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var a = i.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var s = e.stateNode, c = e.memoizedProps.style, m = c != null && c.hasOwnProperty("display") ? c.display : null;
            s.style.display = m == null || typeof m == "boolean" ? "" : ("" + m).trim();
          }
        } catch (T) {
          Fe(e, e.return, T);
        }
        Cd(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Le = !0;
        } catch (T) {
          Fe(e, e.return, T);
        }
        break;
      case 18:
        try {
          var C = e.stateNode;
          t ? Fv(C, !0) : Fv(e.stateNode, !1);
        } catch (T) {
          Fe(e, e.return, T);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && _d(e, t);
        break;
      default:
        _d(e, t);
    }
  }
  function Cd(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, a = t;
          switch (i.tag) {
            case 4:
              Kh(i, a);
              break e;
            case 22:
              i.memoizedState === null && Cd(i, a);
              break e;
            default:
              Cd(i, a);
          }
        }
        e = e.sibling;
      }
  }
  function Jh(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Jh(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && wo(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var et = null, Ft = !1;
  function jn(e, t, i) {
    for (i = i.child; i !== null; )
      Wh(e, t, i), i = i.sibling;
  }
  function Wh(e, t, i) {
    if (Jt && typeof Jt.onCommitFiberUnmount == "function")
      try {
        Jt.onCommitFiberUnmount(lr, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        ke || At(i, t), jn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !ke && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        ke || At(i, t), zr(i);
        var a = et, s = Ft;
        Ji(i.type) && (et = i.stateNode, Ft = !1), jn(
          e,
          t,
          i
        ), ix(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), et = a, Ft = s;
        break;
      case 5:
        ke || At(i, t), zr(i);
      case 6:
        if (i.tag === 6 && zr(i), a = et, s = Ft, et = null, jn(
          e,
          t,
          i
        ), et = a, Ft = s, et !== null)
          if (Ft)
            try {
              (et.nodeType === 9 ? et.body : et.nodeName === "HTML" ? et.ownerDocument.body : et).removeChild(i.stateNode), Le = !0;
            } catch (c) {
              Fe(
                i,
                t,
                c
              );
            }
          else
            try {
              et.removeChild(i.stateNode), Le = !0;
            } catch (c) {
              Fe(
                i,
                t,
                c
              );
            }
        break;
      case 18:
        et !== null && (Ft ? (e = et, Vv(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Pa(e)) : Vv(et, i.stateNode));
        break;
      case 4:
        a = et, s = Ft, et = i.stateNode.containerInfo, Ft = !0, jn(
          e,
          t,
          i
        ), et = a, Ft = s;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        qi(2, i, t), ke || qi(4, i, t), jn(
          e,
          t,
          i
        );
        break;
      case 1:
        ke || (At(i, t), a = i.stateNode, typeof a.componentWillUnmount == "function" && Lh(
          i,
          t,
          a
        )), jn(
          e,
          t,
          i
        );
        break;
      case 21:
        jn(
          e,
          t,
          i
        );
        break;
      case 22:
        ke = (a = ke) || i.memoizedState !== null, jn(
          e,
          t,
          i
        ), ke = a;
        break;
      case 30:
        At(i, t), jn(
          e,
          t,
          i
        );
        break;
      case 7:
        ke || At(i, t), jn(
          e,
          t,
          i
        );
        break;
      default:
        jn(
          e,
          t,
          i
        );
    }
  }
  function ev(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Pa(e);
      } catch (i) {
        Fe(t, t.return, i);
      }
    }
  }
  function tv(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Pa(e);
      } catch (i) {
        Fe(t, t.return, i);
      }
  }
  function G_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Qh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Qh()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function bs(e, t) {
    var i = G_(e);
    t.forEach(function(a) {
      if (!i.has(a)) {
        i.add(a);
        var s = n1.bind(null, e, a);
        a.then(s, s);
      }
    });
  }
  function Pt(e, t, i) {
    var a = t.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var c = a[s], m = e, C = t, T = C;
        e: for (; T !== null; ) {
          switch (T.tag) {
            case 27:
              if (Ji(T.type)) {
                et = T.stateNode, Ft = !1;
                break e;
              }
              break;
            case 5:
              et = T.stateNode, Ft = !1;
              break e;
            case 3:
            case 4:
              et = T.stateNode.containerInfo, Ft = !0;
              break e;
          }
          T = T.return;
        }
        if (et === null) throw Error(o(160));
        Wh(m, C, c), et = null, Ft = !1, m = c.alternate, m !== null && (m.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        nv(t, e, i), t = t.sibling;
  }
  var Dn = null;
  function nv(e, t, i) {
    var a = e.alternate, s = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var c = 0; c < a.length; c++) {
            var m = a[c];
            m.ref.impl = m.nextImpl;
          }
        Pt(t, e, i), Lt(e), s & 4 && (qi(3, e, e.return), Mr(3, e), qi(5, e, e.return));
        break;
      case 1:
        Pt(t, e, i), Lt(e), s & 512 && (ke || a === null || At(a, a.return)), s & 64 && _t && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (c = Dn, Pt(t, e, i), Lt(e), s & 512 && (ke || a === null || At(a, a.return)), s & 4)
          if (s = a !== null ? a.memoizedState : null, i = e.memoizedState, a === null)
            if (i === null)
              if (e.stateNode === null)
                if (_t)
                  e.stateNode = Lv(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, s = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        a = s.getElementsByTagName("title")[0], (!a || a[or] || a[Et] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = s.createElement(t), s.head.insertBefore(
                          a,
                          s.querySelector("head > title")
                        )), Ot(a, t, i), a[Et] = e, bt(a), t = a;
                        break e;
                      case "link":
                        if (c = cx(
                          "link",
                          "href",
                          s
                        ).get(t + (i.href || ""))) {
                          for (m = 0; m < c.length; m++)
                            if (a = c[m], a.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && a.getAttribute("rel") === (i.rel == null ? null : i.rel) && a.getAttribute("title") === (i.title == null ? null : i.title) && a.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              c.splice(m, 1);
                              break t;
                            }
                        }
                        a = s.createElement(t), Ot(a, t, i), s.head.appendChild(a);
                        break;
                      case "meta":
                        if (c = cx(
                          "meta",
                          "content",
                          s
                        ).get(t + (i.content || ""))) {
                          for (m = 0; m < c.length; m++)
                            if (a = c[m], a.getAttribute("content") === (i.content == null ? null : "" + i.content) && a.getAttribute("name") === (i.name == null ? null : i.name) && a.getAttribute("property") === (i.property == null ? null : i.property) && a.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && a.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              c.splice(m, 1);
                              break t;
                            }
                        }
                        a = s.createElement(t), Ot(a, t, i), s.head.appendChild(a);
                        break;
                      default:
                        throw Error(o(468, t));
                    }
                    a[Et] = e, bt(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                _t || sf(c, e.type, e.stateNode);
            else
              e.stateNode = sx(
                c,
                i,
                e.memoizedProps
              );
          else
            s !== i ? (s === null ? (t = a.stateNode, t === null || ke || t.parentNode.removeChild(t)) : s.count--, i === null ? _t || sf(c, e.type, e.stateNode) : sx(c, i, e.memoizedProps)) : i === null && e.stateNode !== null && fd(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        Pt(t, e, i), Lt(e), s & 512 && (ke || a === null || At(a, a.return)), a !== null && s & 4 && fd(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (c = Vn, Vn = !1, Pt(t, e, i), Vn = c, Lt(e), s & 512 && (ke || a === null || At(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            ta(t, ""), Le = !0;
          } catch (F) {
            Fe(e, e.return, F);
          }
        }
        s & 4 && e.stateNode != null && (t = e.memoizedProps, fd(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), s & 1024 && (bd = !0);
        break;
      case 6:
        if (Pt(t, e, i), Lt(e), s & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, Le = !0;
          } catch (F) {
            Fe(e, e.return, F);
          }
        }
        break;
      case 3:
        if (Le = !1, Is = null, c = Dn, Dn = Gr(t.containerInfo), Pt(t, e, i), Dn = c, Lt(e), s & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            Pa(t.containerInfo);
          } catch (F) {
            Fe(e, e.return, F);
          }
        bd && (bd = !1, iv(e)), Le = !1;
        break;
      case 4:
        s = Vn, Vn = _t, a = Cg(), c = Dn, Dn = Gr(
          e.stateNode.containerInfo
        ), Pt(t, e, i), Lt(e), Dn = c, Le && Ir && (xs = !0), Le = a, Vn = s;
        break;
      case 12:
        Pt(t, e, i), Lt(e);
        break;
      case 31:
        Pt(t, e, i), Lt(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 13:
        Pt(t, e, i), Lt(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (Cs = Kt()), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, m = a !== null && a.memoizedState !== null;
        var C = _t, T = ke, P = Vn;
        _t = C || c, Vn = P || c, ke = T || m, Pt(t, e, i), ke = T, Vn = P, _t = C, Lt(e), s & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || a === null || m || _t || ke || (t = m || ke, i = _t, a = ke, _t = c || _t, ke = t, Yi(e, 2), _t = i, ke = a), !c && Vn || _d(e, c)), s & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, bs(e, i))));
        break;
      case 19:
        Pt(t, e, i), Lt(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 30:
        s & 512 && (ke || a === null || At(a, a.return)), s = Cg(), c = Ir, m = (i & 335544064) === i, C = e.memoizedProps, Ir = m && ri(
          C.default,
          C.update
        ) !== "none", Pt(t, e, i), Lt(e), m && a !== null && Le && (e.flags |= 4), Ir = c, Le = s;
        break;
      case 21:
        break;
      case 7:
        s & 512 && (ke || a === null || At(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        Pt(t, e, i), Lt(e);
    }
  }
  function Lt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, a = e.return; a !== null; ) {
          if (kh(a)) {
            i = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = e.return; s !== null; ) {
          if (ud(s)) {
            var c = s.stateNode;
            a === null ? a = [c] : a.push(c);
          }
          if (cd(s)) break;
          s = s.return;
        }
        var m = a;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var C = i.stateNode, T = pd(e);
            gs(
              e,
              T,
              C,
              m
            );
            break;
          case 5:
            var P = i.stateNode;
            i.flags & 32 && (ta(P, ""), i.flags &= -33);
            var F = pd(e);
            gs(
              e,
              F,
              P,
              m
            );
            break;
          case 3:
          case 4:
            var $ = i.stateNode.containerInfo, I = pd(e);
            gd(
              e,
              I,
              $,
              m
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (V) {
        Fe(e, e.return, V);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function iv(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        iv(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ha = !0, t.reset(), Ha = !1), e = e.sibling;
      }
  }
  function ba(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        lv(t, e), t = t.sibling;
    else Xh(t);
  }
  function lv(e, t) {
    var i = e.alternate;
    if (i === null) md(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Sd = Fn = !1, Gh(), ba(t, e), !Fn && !xs) {
            if (e = Un, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                i = e[a];
                var s = e[a + 1];
                qv(i, e[a + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + s + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Sd = !0;
          }
          Un = null;
          break;
        case 5:
          ba(t, e);
          break;
        case 4:
          a = Fn, Fn = !1, ba(t, e), Fn && (xs = !0), Fn = a;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? md(e, !1) : ba(t, e));
          break;
        case 30:
          a = Fn, s = Gh(), Fn = !1, ba(t, e), Fn && (e.flags |= 4);
          var c = e.memoizedProps, m = e.stateNode;
          t = ai(c, m), m = ai(i.memoizedProps, m);
          var C = ri(c.default, c.update);
          C === "none" ? t = !1 : (c = i.memoizedState, i.memoizedState = null, i = e.child, Vt = 0, t = yd(
            e,
            i,
            t,
            m,
            C,
            c,
            !0
          ), Vt !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (ja(
            e,
            e.memoizedProps.onUpdate
          ), Un = s) : s !== null && (s.push.apply(s, Un), Un = s), Fn = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          ba(t, e);
      }
  }
  function Gn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Zh(e, t.alternate, t), t = t.sibling;
  }
  function Yi(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, a = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          qi(4, i, i.return), Yi(
            i,
            a
          );
          break;
        case 1:
          At(i, i.return);
          var s = i.stateNode;
          typeof s.componentWillUnmount == "function" && Lh(
            i,
            i.return,
            s
          ), Yi(
            i,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && ix(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          At(i, i.return), i.tag !== 5 && i.tag !== 27 || zr(i), Yi(
            i,
            a
          );
          break;
        case 6:
          zr(i);
          break;
        case 26:
          At(i, i.return), s = i.stateNode, i.memoizedState !== null || s === null || ke || s.parentNode.removeChild(s), Yi(
            i,
            a
          );
          break;
        case 22:
          i.memoizedState === null && Yi(
            i,
            a
          );
          break;
        case 30:
          At(i, i.return), Yi(
            i,
            a
          );
          break;
        case 7:
          At(i, i.return);
        default:
          Yi(
            i,
            a
          );
      }
      e = e.sibling;
    }
  }
  function Tn(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var a = t.alternate, s = e, c = t, m = c.flags, C = (i & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          Tn(
            s,
            c,
            i
          ), Mr(4, c);
          break;
        case 1:
          if (Tn(
            s,
            c,
            i
          ), a = c, s = a.stateNode, typeof s.componentDidMount == "function")
            try {
              s.componentDidMount();
            } catch (F) {
              Fe(a, a.return, F);
            }
          if (a = c, s = a.updateQueue, s !== null) {
            var T = a.stateNode;
            try {
              var P = s.shared.hiddenCallbacks;
              if (P !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < P.length; s++)
                  Em(P[s], T);
            } catch (F) {
              Fe(a, a.return, F);
            }
          }
          C && m & 64 && Ph(c), Ln(c, c.return);
          break;
        case 27:
          (i & 2) !== 0 && Vh(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || Uh(c), Tn(
            s,
            c,
            i
          ), C && a === null && m & 4 && dd(c), Ln(c, c.return);
          break;
        case 6:
          Uh(c);
          break;
        case 26:
          T = c.stateNode, c.memoizedState !== null || T === null || _t || sf(
            Gr(T.ownerDocument),
            c.type,
            T
          ), Tn(
            s,
            c,
            i
          ), C && a === null && m & 4 && dd(c), Ln(c, c.return);
          break;
        case 12:
          Tn(
            s,
            c,
            i
          );
          break;
        case 31:
          Tn(
            s,
            c,
            i
          ), C && m & 4 && ev(s, c);
          break;
        case 13:
          Tn(
            s,
            c,
            i
          ), C && m & 4 && tv(s, c);
          break;
        case 22:
          c.memoizedState === null && Tn(
            s,
            c,
            i
          ), Ln(c, c.return);
          break;
        case 30:
          Tn(
            s,
            c,
            i
          ), Ln(c, c.return);
          break;
        case 7:
          Ln(c, c.return);
        default:
          Tn(
            s,
            c,
            i
          );
      }
      t = t.sibling;
    }
  }
  function wd(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && br(i));
  }
  function Rd(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && br(e));
  }
  function yn(e, t, i, a) {
    var s = (i & 335544064) === i;
    if (t.subtreeFlags & (s ? 10262 : 10256))
      for (t = t.child; t !== null; )
        av(
          e,
          t,
          i,
          a
        ), t = t.sibling;
    else s && $h(t);
  }
  function av(e, t, i, a) {
    var s = (i & 335544064) === i;
    s && t.alternate === null && t.return !== null && t.return.alternate !== null && vs(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        yn(
          e,
          t,
          i,
          a
        ), c & 2048 && Mr(9, t);
        break;
      case 1:
        yn(
          e,
          t,
          i,
          a
        );
        break;
      case 3:
        yn(
          e,
          t,
          i,
          a
        ), s && Sd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && br(c)));
        break;
      case 12:
        if (c & 2048) {
          yn(
            e,
            t,
            i,
            a
          ), c = t.stateNode;
          try {
            var m = t.memoizedProps, C = m.id, T = m.onPostCommit;
            typeof T == "function" && T(
              C,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (P) {
            Fe(t, t.return, P);
          }
        } else
          yn(
            e,
            t,
            i,
            a
          );
        break;
      case 31:
        yn(
          e,
          t,
          i,
          a
        );
        break;
      case 13:
        yn(
          e,
          t,
          i,
          a
        );
        break;
      case 23:
        break;
      case 22:
        m = t.stateNode, C = t.alternate, t.memoizedState !== null ? (s && C !== null && C.memoizedState === null && vs(C), m._visibility & 2 ? yn(
          e,
          t,
          i,
          a
        ) : Br(
          e,
          t
        )) : (s && C !== null && C.memoizedState !== null && vs(t), m._visibility & 2 ? yn(
          e,
          t,
          i,
          a
        ) : (m._visibility |= 2, Sa(
          e,
          t,
          i,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && wd(C, t);
        break;
      case 24:
        yn(
          e,
          t,
          i,
          a
        ), c & 2048 && Rd(t.alternate, t);
        break;
      case 30:
        s && (c = t.alternate, c !== null && (kn(c.child, !0), kn(t.child, !0))), yn(
          e,
          t,
          i,
          a
        );
        break;
      default:
        yn(
          e,
          t,
          i,
          a
        );
    }
  }
  function Sa(e, t, i, a, s) {
    for (s = s && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, m = t, C = i, T = a, P = m.flags;
      switch (m.tag) {
        case 0:
        case 11:
        case 15:
          Sa(
            c,
            m,
            C,
            T,
            s
          ), Mr(8, m);
          break;
        case 23:
          break;
        case 22:
          var F = m.stateNode;
          m.memoizedState !== null ? F._visibility & 2 ? Sa(
            c,
            m,
            C,
            T,
            s
          ) : Br(
            c,
            m
          ) : (F._visibility |= 2, Sa(
            c,
            m,
            C,
            T,
            s
          )), s && P & 2048 && wd(
            m.alternate,
            m
          );
          break;
        case 24:
          Sa(
            c,
            m,
            C,
            T,
            s
          ), s && P & 2048 && Rd(m.alternate, m);
          break;
        default:
          Sa(
            c,
            m,
            C,
            T,
            s
          );
      }
      t = t.sibling;
    }
  }
  function Br(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, a = t, s = a.flags;
        switch (a.tag) {
          case 22:
            Br(i, a), s & 2048 && wd(
              a.alternate,
              a
            );
            break;
          case 24:
            Br(i, a), s & 2048 && Rd(a.alternate, a);
            break;
          default:
            Br(i, a);
        }
        t = t.sibling;
      }
  }
  var Il = 8192;
  function Bl(e, t, i) {
    if (e.subtreeFlags & Il)
      for (e = e.child; e !== null; )
        rv(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function rv(e, t, i) {
    switch (e.tag) {
      case 26:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e.memoizedState !== null ? Z1(
          i,
          Dn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && px(i, e)));
        break;
      case 5:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e = e.stateNode, (t & 335544128) === t && px(i, e));
        break;
      case 3:
      case 4:
        var a = Dn;
        Dn = Gr(e.stateNode.containerInfo), Bl(
          e,
          t,
          i
        ), Dn = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = Il, Il = 16777216, Bl(
          e,
          t,
          i
        ), Il = a) : Bl(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & Il) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var s = e.stateNode;
          s.paired = null, ln === null && (ln = /* @__PURE__ */ new Map()), ln.set(a, s);
        }
        Bl(
          e,
          t,
          i
        );
        break;
      default:
        Bl(
          e,
          t,
          i
        );
    }
  }
  function ov(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Hr(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, cv(
            a,
            e
          );
        }
      ov(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        sv(e), e = e.sibling;
  }
  function sv(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Hr(e), e.flags & 2048 && qi(9, e, e.return);
        break;
      case 3:
        Hr(e);
        break;
      case 12:
        Hr(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Ss(e)) : Hr(e);
        break;
      default:
        Hr(e);
    }
  }
  function Ss(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, cv(
            a,
            e
          );
        }
      ov(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          qi(8, t, t.return), Ss(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, Ss(t));
          break;
        default:
          Ss(t);
      }
      e = e.sibling;
    }
  }
  function cv(e, t) {
    for (; Ct !== null; ) {
      var i = Ct;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          qi(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var a = i.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          br(i.memoizedState.cache);
      }
      if (a = i.child, a !== null) a.return = i, Ct = a;
      else
        e: for (i = e; Ct !== null; ) {
          a = Ct;
          var s = a.sibling, c = a.return;
          if (Jh(a), a === i) {
            Ct = null;
            break e;
          }
          if (s !== null) {
            s.return = c, Ct = s;
            break e;
          }
          Ct = c;
        }
    }
  }
  var q_ = {
    getCacheForType: function(e) {
      var t = jt(ut), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return jt(ut).controller.signal;
    }
  }, Y_ = typeof WeakMap == "function" ? WeakMap : Map, Ue = 0, Xe = null, Oe = null, ze = 0, Ve = 0, an = null, $i = !1, _a = !1, Ed = !1, mi = 0, lt = 0, Xi = 0, Hl = 0, _s = 0, rn = 0, Ca = 0, Pr = null, Gt = null, jd = !1, Cs = 0, uv = 0, ws = 1 / 0, Rs = null, Qi = null, tt = 0, An = null, Pl = null, qn = 0, Dd = 0, Td = null, dv = null, wa = null, Ra = null, Ea = null, Lr = 0, Es = null;
  function on() {
    return (Ue & 2) !== 0 && ze !== 0 ? ze & -ze : te.T !== null ? Ld() : gg();
  }
  function fv() {
    if (rn === 0)
      if ((ze & 536870912) === 0 || Te) {
        var e = bo;
        bo <<= 1, (bo & 3932160) === 0 && (bo = 262144), rn = e;
      } else rn = 536870912;
    return e = Dt.current, e !== null && (e.flags |= 32), rn;
  }
  function ja(e, t) {
    if (t != null) {
      var i = e.stateNode, a = i.ref;
      a === null && (a = i.ref = Yv(
        ai(e.memoizedProps, i)
      )), Ra === null && (Ra = []), Ra.push(t.bind(null, a));
    }
  }
  function qt(e, t, i) {
    (e === Xe && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null) && (Da(e, 0), Zi(
      e,
      ze,
      rn,
      !1
    )), rr(e, i), ((Ue & 2) === 0 || e !== Xe) && (e === Xe && ((Ue & 2) === 0 && (Hl |= i), lt === 4 && Zi(
      e,
      ze,
      rn,
      !1
    )), Yn(e));
  }
  function pv(e, t, i) {
    if ((Ue & 6) !== 0) throw Error(o(327));
    var a = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || ar(e, t), s = a ? Q_(e, t) : Od(e, t, !0), c = a;
    do {
      if (s === 0) {
        _a && !a && Zi(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, c && !$_(i)) {
          s = Od(e, t, !1), c = !1;
          continue;
        }
        if (s === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var m = 0;
          else
            m = e.pendingLanes & -536870913, m = m !== 0 ? m : m & 536870912 ? 536870912 : 0;
          if (m !== 0) {
            t = m;
            e: {
              var C = e;
              s = Pr;
              var T = C.current.memoizedState.isDehydrated;
              if (T && (Da(C, m).flags |= 256), m = Od(
                C,
                m,
                !1
              ), m !== 2 && m !== 6) {
                if (Ed && !T) {
                  C.errorRecoveryDisabledLanes |= c, Hl |= c, s = 4;
                  break e;
                }
                c = Gt, Gt = s, c !== null && (Gt === null ? Gt = c : Gt.push.apply(
                  Gt,
                  c
                ));
              }
              s = m;
            }
            if (c = !1, s !== 2) continue;
          }
        }
        if (s === 1) {
          Da(e, 0), Zi(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, c = s, c) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Zi(
                a,
                t,
                rn,
                !$i
              );
              break e;
            case 2:
              Gt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (s = Cs + 300 - Kt(), 10 < s)) {
            if (Zi(
              a,
              t,
              rn,
              !$i
            ), _o(a, 0, !0) !== 0) break e;
            qn = t, a.timeoutHandle = Zd(
              gv.bind(
                null,
                a,
                i,
                Gt,
                Rs,
                jd,
                t,
                rn,
                Hl,
                Ca,
                $i,
                c,
                "Throttled",
                -0,
                0
              ),
              s
            );
            break e;
          }
          gv(
            a,
            i,
            Gt,
            Rs,
            jd,
            t,
            rn,
            Hl,
            Ca,
            $i,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Yn(e);
  }
  function gv(e, t, i, a, s, c, m, C, T, P, F, $, I, V) {
    e.timeoutHandle = -1;
    var ne = t.subtreeFlags, pe = (c & 335544064) === c;
    if ($ = null, (pe || ne & 8192 || (ne & 16785408) === 16785408) && ($ = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Bn
    }, ln = null, rv(
      t,
      c,
      $
    ), pe && (ne = $, pe = e.containerInfo, pe = (pe.nodeType === 9 ? pe : pe.ownerDocument).__reactViewTransition, pe != null && (ne.count++, ne.waitingForViewTransition = !0, ne = $r.bind(ne), pe.finished.then(ne, ne))), ne = (c & 62914560) === c ? Cs - Kt() : (c & 4194048) === c ? uv - Kt() : 0, ne = K1(
      $,
      ne
    ), ne !== null)) {
      qn = c, e.cancelPendingCommit = ne(
        _v.bind(
          null,
          e,
          t,
          c,
          i,
          a,
          s,
          m,
          C,
          T,
          P,
          F,
          $,
          null,
          I,
          V
        )
      ), Zi(e, c, m, !P);
      return;
    }
    _v(
      e,
      t,
      c,
      i,
      a,
      s,
      m,
      C,
      T,
      P,
      F,
      $
    );
  }
  function $_(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var a = 0; a < i.length; a++) {
          var s = i[a], c = s.getSnapshot;
          s = s.value;
          try {
            if (!tn(c(), s)) return !1;
          } catch {
            return !1;
          }
        }
      if (i = t.child, t.subtreeFlags & 16384 && i !== null)
        i.return = t, t = i;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function Zi(e, t, i, a) {
    t = cg(e, t), t &= ~_s, t &= ~Hl, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var s = t; 0 < s; ) {
      var c = 31 - Wt(s), m = 1 << c;
      a[c] = -1, s &= ~m;
    }
    i !== 0 && dg(e, i, t);
  }
  function js() {
    return (Ue & 6) === 0 ? (Ur(0), !1) : !0;
  }
  function Ad() {
    if (Oe !== null) {
      if (Ve === 0)
        var e = Oe.return;
      else
        e = Oe, ci = Rl = null, Pu(e), ga = null, Cr = 0, e = Oe;
      for (; e !== null; )
        Hh(e.alternate, e), e = e.return;
      Oe = null;
    }
  }
  function Da(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, v1(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), qn = 0, Ad(), Xe = e, Oe = i = oi(e.current, null), ze = t, Ve = 0, an = null, $i = !1, _a = ar(e, t), Ed = !1, Ca = rn = _s = Hl = Xi = lt = 0, Gt = Pr = null, jd = !1, mi = cg(e, t), Io(), i;
  }
  function mv(e, t) {
    Re = null, te.H = rs, t === pa || t === Yo ? (t = _m(), Ve = 3) : t === Ru ? (t = _m(), Ve = 4) : Ve = t === Wu ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, an = t, Oe === null && (lt = 1, os(
      e,
      mn(t, e.current)
    ));
  }
  function hv() {
    var e = Dt.current;
    return e === null ? !0 : (ze & 4194048) === ze ? zt === null : (ze & 62914560) === ze || (ze & 536870912) !== 0 ? e === zt : !1;
  }
  function vv() {
    var e = te.H;
    return te.H = rs, e === null ? rs : e;
  }
  function xv() {
    var e = te.A;
    return te.A = q_, e;
  }
  function Ds() {
    lt = 4, $i || (ze & 4194048) !== ze && Dt.current !== null || (_a = !0), (Xi & 134217727) === 0 && (Hl & 134217727) === 0 || Xe === null || Zi(
      Xe,
      ze,
      rn,
      !1
    );
  }
  function Od(e, t, i) {
    var a = Ue;
    Ue |= 2;
    var s = vv(), c = xv();
    (Xe !== e || ze !== t) && (Rs = null, Da(e, t)), t = !1;
    var m = lt;
    e: do
      try {
        if (Ve !== 0 && Oe !== null) {
          var C = Oe, T = an;
          switch (Ve) {
            case 8:
              Ad(), m = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Dt.current === null && (t = !0);
              var P = Ve;
              if (Ve = 0, an = null, Ta(e, C, T, P), i && _a) {
                m = 0;
                break e;
              }
              break;
            default:
              P = Ve, Ve = 0, an = null, Ta(e, C, T, P);
          }
        }
        X_(), m = lt;
        break;
      } catch (F) {
        mv(e, F);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ci = Rl = null, Ue = a, te.H = s, te.A = c, Oe === null && (Xe = null, ze = 0, Io()), m;
  }
  function X_() {
    for (; Oe !== null; ) yv(Oe);
  }
  function Q_(e, t) {
    var i = Ue;
    Ue |= 2;
    var a = vv(), s = xv();
    Xe !== e || ze !== t ? (Rs = null, ws = Kt() + 500, Da(e, t)) : _a = ar(
      e,
      t
    );
    e: do
      try {
        if (Ve !== 0 && Oe !== null) {
          t = Oe;
          var c = an;
          t: switch (Ve) {
            case 1:
              Ve = 0, an = null, Ta(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (bm(c)) {
                Ve = 0, an = null, bv(t);
                break;
              }
              t = function() {
                Ve !== 2 && Ve !== 9 || Xe !== e || (Ve = 7), Yn(e);
              }, c.then(t, t);
              break e;
            case 3:
              Ve = 7;
              break e;
            case 4:
              Ve = 5;
              break e;
            case 7:
              bm(c) ? (Ve = 0, an = null, bv(t)) : (Ve = 0, an = null, Ta(e, t, c, 7));
              break;
            case 5:
              var m = null;
              switch (Oe.tag) {
                case 26:
                  m = Oe.memoizedState;
                case 5:
                case 27:
                  var C = Oe;
                  if (m ? dx(m) : C.stateNode.complete) {
                    Ve = 0, an = null;
                    var T = C.sibling;
                    if (T !== null) Oe = T;
                    else {
                      var P = C.return;
                      P !== null ? (Oe = P, Ts(P)) : Oe = null;
                    }
                    break t;
                  }
              }
              Ve = 0, an = null, Ta(e, t, c, 5);
              break;
            case 6:
              Ve = 0, an = null, Ta(e, t, c, 6);
              break;
            case 8:
              Ad(), lt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        Z_();
        break;
      } catch (F) {
        mv(e, F);
      }
    while (!0);
    return ci = Rl = null, te.H = a, te.A = s, Ue = i, Oe !== null ? 0 : (Xe = null, ze = 0, Io(), lt);
  }
  function Z_() {
    for (; Oe !== null && !pS(); )
      yv(Oe);
  }
  function yv(e) {
    var t = Ih(e.alternate, e, mi);
    e.memoizedProps = e.pendingProps, t === null ? Ts(e) : Oe = t;
  }
  function bv(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Dh(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          ze
        );
        break;
      case 11:
        t = Dh(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          ze
        );
        break;
      case 5:
        Pu(t);
        var a = t;
        a === St && (Te ? (ko(a), a.tag === 5 && a.stateNode != null && (Qe = a.stateNode)) : (ko(a), Te = !0));
      default:
        Hh(i, t), t = Oe = cm(t, mi), t = Ih(i, t, mi);
    }
    e.memoizedProps = e.pendingProps, t === null ? Ts(e) : Oe = t;
  }
  function Ta(e, t, i, a) {
    ci = Rl = null, Pu(t), ga = null, Cr = 0;
    var s = t.return;
    try {
      if (H_(
        e,
        s,
        t,
        i,
        ze
      )) {
        lt = 1, os(
          e,
          mn(i, e.current)
        ), Oe = null;
        return;
      }
    } catch (c) {
      if (s !== null) throw Oe = s, c;
      lt = 1, os(
        e,
        mn(i, e.current)
      ), Oe = null;
      return;
    }
    t.flags & 32768 ? (Te || a === 1 ? e = !0 : _a || (ze & 536870912) !== 0 ? e = !1 : ($i = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = Dt.current, a !== null && a.tag === 13 && (a.flags |= 16384))), Sv(t, e)) : Ts(t);
  }
  function Ts(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Sv(
          t,
          $i
        );
        return;
      }
      e = t.return;
      var i = k_(
        t.alternate,
        t,
        mi
      );
      if (i !== null) {
        Oe = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Oe = t;
        return;
      }
      Oe = t = e;
    } while (t !== null);
    lt === 0 && (lt = 5);
  }
  function Sv(e, t) {
    do {
      var i = V_(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Oe = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Oe = e;
        return;
      }
      Oe = e = i;
    } while (e !== null);
    lt = 6, Oe = null;
  }
  function _v(e, t, i, a, s, c, m, C, T, P, F, $) {
    e.cancelPendingCommit = null;
    do
      As();
    while (tt !== 0);
    if ((Ue & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === Xe && (Oe = Xe = null, ze = 0), Pl = t, An = e, qn = i, Td = s, dv = a, K_(
        e,
        t,
        i,
        m,
        C,
        T,
        $
      );
    }
  }
  function K_(e, t, i, a, s, c, m) {
    var C = t.lanes | t.childLanes;
    if (Dd = C, C |= fu, CS(
      e,
      i,
      C,
      a,
      s,
      c
    ), Ra = null, (i & 335544064) === i ? (Ea = R_(e), a = 10262) : (Ea = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, i1(xo, function() {
      return Id(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), ms = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = te.T, te.T = null, s = ce.p, ce.p = 2, c = Ue, Ue |= 4;
      try {
        F_(e, t, i);
      } finally {
        Ue = c, ce.p = s, te.T = a;
      }
    }
    tt = 1, ms ? wa = C1(
      m,
      e.containerInfo,
      Ea,
      Nd,
      Md,
      W_,
      zd,
      Id,
      J_
    ) : (Nd(), Md(), zd());
  }
  function J_(e) {
    if (tt !== 0) {
      var t = An.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function W_() {
    tt === 3 && (tt = 0, lv(Pl, An), tt = 4);
  }
  function Nd() {
    if (tt === 1) {
      tt = 0;
      var e = An, t = Pl, i = qn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = te.T, te.T = null;
        var s = ce.p;
        ce.p = 2;
        var c = Ue;
        Ue |= 4;
        try {
          Ir = xs = !1, nv(t, e, i), i = $d;
          var m = Wg(e.containerInfo), C = i.focusedElem, T = i.selectionRange;
          if (m !== C && C && C.ownerDocument && Jg(
            C.ownerDocument.documentElement,
            C
          )) {
            if (T !== null && ou(C)) {
              var P = T.start, F = T.end;
              if (F === void 0 && (F = P), "selectionStart" in C)
                C.selectionStart = P, C.selectionEnd = Math.min(
                  F,
                  C.value.length
                );
              else {
                var $ = C.ownerDocument || document, I = $ && $.defaultView || window;
                if (I.getSelection) {
                  var V = I.getSelection(), ne = C.textContent.length, pe = Math.min(T.start, ne), Ee = T.end === void 0 ? pe : Math.min(T.end, ne);
                  !V.extend && pe > Ee && (m = Ee, Ee = pe, pe = m);
                  var B = Kg(
                    C,
                    pe
                  ), O = Kg(
                    C,
                    Ee
                  );
                  if (B && O && (V.rangeCount !== 1 || V.anchorNode !== B.node || V.anchorOffset !== B.offset || V.focusNode !== O.node || V.focusOffset !== O.offset)) {
                    var U = $.createRange();
                    U.setStart(B.node, B.offset), V.removeAllRanges(), pe > Ee ? (V.addRange(U), V.extend(O.node, O.offset)) : (U.setEnd(O.node, O.offset), V.addRange(U));
                  }
                }
              }
            }
            for ($ = [], V = C; V = V.parentNode; )
              V.nodeType === 1 && $.push({
                element: V,
                left: V.scrollLeft,
                top: V.scrollTop
              });
            for (typeof C.focus == "function" && C.focus(), C = 0; C < $.length; C++) {
              var Y = $[C];
              Y.element.scrollLeft = Y.left, Y.element.scrollTop = Y.top;
            }
          }
          Ha = !!Yd, $d = Yd = null;
        } finally {
          Ue = c, ce.p = s, te.T = a;
        }
      }
      e.current = t, tt = 2;
    }
  }
  function Md() {
    if (tt === 2) {
      tt = 0;
      var e = An, t = Pl, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = te.T, te.T = null;
        var a = ce.p;
        ce.p = 2;
        var s = Ue;
        Ue |= 4;
        try {
          Zh(e, t.alternate, t);
        } finally {
          Ue = s, ce.p = a, te.T = i;
        }
      }
      tt = 3;
    }
  }
  function zd() {
    if (tt === 4 || tt === 3) {
      tt = 0;
      var e = wa;
      wa = null, gS();
      var t = An, i = Pl, a = qn, s = dv, c = (a & 335544064) === a ? 10262 : 10256;
      if ((i.subtreeFlags & c) !== 0 || (i.flags & c) !== 0 ? tt = 5 : (tt = 0, Pl = An = null, Cv(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (Qi = null), Fc(a), i = i.stateNode, Jt && typeof Jt.onCommitFiberRoot == "function")
        try {
          Jt.onCommitFiberRoot(
            lr,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (s !== null) {
        i = te.T, c = ce.p, ce.p = 2, te.T = null;
        try {
          for (var m = t.onRecoverableError, C = 0; C < s.length; C++) {
            var T = s[C];
            m(T.value, {
              componentStack: T.stack
            });
          }
        } finally {
          te.T = i, ce.p = c;
        }
      }
      if (s = Ra, m = Ea, Ea = null, s !== null && (Ra = null, m === null && (m = []), e !== null))
        for (T = 0; T < s.length; T++)
          i = (0, s[T])(
            m
          ), i !== void 0 && e.finished.finally(i);
      (qn & 3) !== 0 && As(), Yn(t), c = t.pendingLanes, (a & 261930) !== 0 && (c & 42) !== 0 ? t === Es ? Lr++ : (Lr = 0, Es = t) : (Lr = 0, Es = null), Ur(0);
    }
  }
  function Cv(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, br(t)));
  }
  function As() {
    return wa !== null && (wa.skipTransition(), wa = null), Nd(), Md(), zd(), Id();
  }
  function Id() {
    if (tt !== 5) return !1;
    var e = An, t = Dd;
    Dd = 0;
    var i = Fc(qn), a = te.T, s = ce.p;
    try {
      ce.p = 32 > i ? 32 : i, te.T = null, i = Td, Td = null;
      var c = An, m = qn;
      if (tt = 0, Pl = An = null, qn = 0, (Ue & 6) !== 0) throw Error(o(331));
      var C = Ue;
      if (Ue |= 4, sv(c.current), av(
        c,
        c.current,
        m,
        i
      ), Ue = C, Ur(0, !1), Jt && typeof Jt.onPostCommitFiberRoot == "function")
        try {
          Jt.onPostCommitFiberRoot(lr, c);
        } catch {
        }
      return !0;
    } finally {
      ce.p = s, te.T = a, Cv(e, t);
    }
  }
  function wv(e, t, i) {
    t = mn(i, t), t = Ju(e.stateNode, t, 2), e = ki(e, t, 2), e !== null && (rr(e, 2), Yn(e));
  }
  function Fe(e, t, i) {
    if (e.tag === 3)
      wv(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          wv(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Qi === null || !Qi.has(a))) {
            e = mn(i, e), i = bh(2), a = ki(t, i, 2), a !== null && (Sh(
              i,
              a,
              t,
              e
            ), rr(a, 2), Yn(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function Bd(e, t, i) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new Y_();
      var s = /* @__PURE__ */ new Set();
      a.set(t, s);
    } else
      s = a.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), a.set(t, s));
    s.has(i) || (Ed = !0, s.add(i), e = e1.bind(null, e, t, i), t.then(e, e));
  }
  function e1(e, t, i) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Xe === e && (ze & i) === i && ((lt === 4 || lt === 3 && (ze & 62914560) === ze && 300 > Kt() - Cs) && (Ue & 2) === 0 ? Da(e, 0) : _s |= i, Ca === ze && (Ca = 0)), Yn(e);
  }
  function Rv(e, t) {
    t === 0 && (t = ug()), e = _l(e, t), e !== null && (rr(e, t), Yn(e));
  }
  function t1(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), Rv(e, i);
  }
  function n1(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, s = e.memoizedState;
        s !== null && (i = s.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    a !== null && a.delete(t), Rv(e, i);
  }
  function i1(e, t) {
    return Lc(e, t);
  }
  var Aa = null, Oa = null, Hd = !1, Os = !1, Pd = !1, Ki = 0;
  function Yn(e) {
    e !== Oa && e.next === null && (Oa === null ? Aa = Oa = e : Oa = Oa.next = e), Os = !0, Hd || (Hd = !0, a1());
  }
  function Ur(e, t) {
    if (!Pd && Os) {
      Pd = !0;
      do
        for (var i = !1, a = Aa; a !== null; ) {
          if (e !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var c = 0;
            else {
              var m = a.suspendedLanes, C = a.pingedLanes;
              c = (1 << 31 - Wt(42 | e) + 1) - 1, c &= s & ~(m & ~C), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (i = !0, Tv(a, c));
          } else
            c = ze, c = _o(
              a,
              a === Xe ? c : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (c & 3) === 0 || ar(a, c) || (i = !0, Tv(a, c));
          a = a.next;
        }
      while (i);
      Pd = !1;
    }
  }
  function l1() {
    Ev();
  }
  function Ev() {
    Os = Hd = !1;
    var e = 0;
    Ki !== 0 && h1() && (e = Ki);
    for (var t = Kt(), i = null, a = Aa; a !== null; ) {
      var s = a.next, c = jv(a, t);
      c === 0 ? (a.next = null, i === null ? Aa = s : i.next = s, s === null && (Oa = i)) : (i = a, (e !== 0 || (c & 3) !== 0) && (Os = !0)), a = s;
    }
    tt !== 0 && tt !== 5 || Ur(e), Ki !== 0 && (Ki = 0);
  }
  function jv(e, t) {
    for (var i = e.suspendedLanes, a = e.pingedLanes, s = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var m = 31 - Wt(c), C = 1 << m, T = s[m];
      T === -1 ? ((C & i) === 0 || (C & a) !== 0) && (s[m] = _S(C, t)) : T <= t && (e.expiredLanes |= C), c &= ~C;
    }
    if (t = Xe, i = ze, i = _o(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, i === 0 || e === t && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && Uc(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || ar(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (a !== null && Uc(a), Fc(i)) {
        case 2:
        case 8:
          i = og;
          break;
        case 32:
          i = xo;
          break;
        case 268435456:
          i = sg;
          break;
        default:
          i = xo;
      }
      return a = Dv.bind(null, e), i = Lc(i, a), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return a !== null && a !== null && Uc(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Dv(e, t) {
    if (tt !== 0 && tt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (As() && e.callbackNode !== i)
      return null;
    var a = ze;
    return a = _o(
      e,
      e === Xe ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (pv(e, a, t), jv(e, Kt()), e.callbackNode != null && e.callbackNode === i ? Dv.bind(null, e) : null);
  }
  function Tv(e, t) {
    if (As()) return null;
    pv(e, t, !0);
  }
  function a1() {
    x1(function() {
      (Ue & 6) !== 0 ? Lc(
        rg,
        l1
      ) : Ev();
    });
  }
  function Ld() {
    if (Ki === 0) {
      var e = Dl;
      e === 0 && (e = yo, yo <<= 1, (yo & 261888) === 0 && (yo = 256)), Ki = e;
    }
    return Ki;
  }
  function Av(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : jo(e);
  }
  function r1(e, t, i, a, s) {
    if (t === "submit" && i && i.stateNode === s) {
      var c = Av(
        (s[Ut] || null).action
      ), m = a.submitter;
      m && (t = (t = m[Ut] || null) ? Av(t.formAction) : m.getAttribute("formAction"), t !== null && (c = t, m = null));
      var C = new Oo(
        "action",
        "action",
        null,
        a,
        s
      );
      e.push({
        event: C,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (Ki !== 0) {
                  var T = new FormData(s, m);
                  $u(
                    i,
                    {
                      pending: !0,
                      data: T,
                      method: s.method,
                      action: c
                    },
                    null,
                    T
                  );
                }
              } else
                typeof c == "function" && (C.preventDefault(), T = new FormData(s, m), $u(
                  i,
                  {
                    pending: !0,
                    data: T,
                    method: s.method,
                    action: c
                  },
                  c,
                  T
                ));
            },
            currentTarget: s
          }
        ]
      });
    }
  }
  for (var Ud = 0; Ud < du.length; Ud++) {
    var kd = du[Ud], o1 = kd.toLowerCase(), s1 = kd[0].toUpperCase() + kd.slice(1);
    En(
      o1,
      "on" + s1
    );
  }
  En(nm, "onAnimationEnd"), En(im, "onAnimationIteration"), En(lm, "onAnimationStart"), En("dblclick", "onDoubleClick"), En("focusin", "onFocus"), En("focusout", "onBlur"), En(v_, "onTransitionRun"), En(x_, "onTransitionStart"), En(y_, "onTransitionCancel"), En(am, "onTransitionEnd"), Wl("onMouseEnter", ["mouseout", "mouseover"]), Wl("onMouseLeave", ["mouseout", "mouseover"]), Wl("onPointerEnter", ["pointerout", "pointerover"]), Wl("onPointerLeave", ["pointerout", "pointerover"]), yl(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), yl(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), yl("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), yl(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), yl(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), yl(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var kr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), c1 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(kr)
  );
  function Ov(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var a = e[i], s = a.event;
      a = a.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var m = a.length - 1; 0 <= m; m--) {
            var C = a[m], T = C.instance, P = C.currentTarget;
            if (C = C.listener, T !== c && s.isPropagationStopped())
              break e;
            c = C, s.currentTarget = P;
            try {
              c(s);
            } catch (F) {
              zo(F);
            }
            s.currentTarget = null, c = T;
          }
        else
          for (m = 0; m < a.length; m++) {
            if (C = a[m], T = C.instance, P = C.currentTarget, C = C.listener, T !== c && s.isPropagationStopped())
              break e;
            c = C, s.currentTarget = P;
            try {
              c(s);
            } catch (F) {
              zo(F);
            }
            s.currentTarget = null, c = T;
          }
      }
    }
  }
  function Ne(e, t) {
    var i = t[hg];
    i === void 0 && (i = t[hg] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    i.has(a) || (Nv(t, e, 2, !1), i.add(a));
  }
  function Vd(e, t, i) {
    var a = 0;
    t && (a |= 4), Nv(
      i,
      e,
      a,
      t
    );
  }
  var Ns = "_reactListening" + Math.random().toString(36).slice(2);
  function Fd(e) {
    if (!e[Ns]) {
      e[Ns] = !0, yg.forEach(function(i) {
        i !== "selectionchange" && (c1.has(i) || Vd(i, !1, e), Vd(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Ns] || (t[Ns] = !0, Vd("selectionchange", !1, t));
    }
  }
  function Nv(e, t, i, a) {
    switch (Sx(t)) {
      case 2:
        var s = tC;
        break;
      case 8:
        s = nC;
        break;
      default:
        s = uf;
    }
    i = s.bind(
      null,
      t,
      i,
      e
    ), s = void 0, !Kc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), a ? s !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: s
    }) : e.addEventListener(t, i, !0) : s !== void 0 ? e.addEventListener(t, i, {
      passive: s
    }) : e.addEventListener(t, i, !1);
  }
  function Gd(e, t, i, a, s) {
    var c = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var m = a.tag;
        if (m === 3 || m === 4) {
          var C = a.stateNode.containerInfo;
          if (C === s) break;
          if (m === 4)
            for (m = a.return; m !== null; ) {
              var T = m.tag;
              if ((T === 3 || T === 4) && m.stateNode.containerInfo === s)
                return;
              m = m.return;
            }
          for (; C !== null; ) {
            if (m = xl(C), m === null) return;
            if (T = m.tag, T === 5 || T === 6 || T === 26 || T === 27) {
              a = c = m;
              continue e;
            }
            C = C.parentNode;
          }
        }
        a = a.return;
      }
    Ng(function() {
      var P = c, F = Qc(i), $ = [];
      e: {
        var I = rm.get(e);
        if (I !== void 0) {
          var V = Oo, ne = e;
          switch (e) {
            case "keypress":
              if (To(i) === 0) break e;
            case "keydown":
            case "keyup":
              V = $S;
              break;
            case "focusin":
              ne = "focus", V = tu;
              break;
            case "focusout":
              ne = "blur", V = tu;
              break;
            case "beforeblur":
            case "afterblur":
              V = tu;
              break;
            case "click":
              if (i.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              V = Ig;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              V = IS;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              V = JS;
              break;
            case nm:
            case im:
            case lm:
              V = PS;
              break;
            case am:
              V = e_;
              break;
            case "scroll":
            case "scrollend":
              V = MS;
              break;
            case "wheel":
              V = n_;
              break;
            case "copy":
            case "cut":
            case "paste":
              V = US;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              V = Hg;
              break;
            case "submit":
              V = ZS;
              break;
            case "toggle":
            case "beforetoggle":
              V = l_;
          }
          var pe = (t & 4) !== 0, Ee = !pe && (e === "scroll" || e === "scrollend"), B = pe ? I !== null ? I + "Capture" : null : I;
          pe = [];
          for (var O = P, U; O !== null; ) {
            var Y = O;
            if (U = Y.stateNode, Y = Y.tag, Y !== 5 && Y !== 26 && Y !== 27 || U === null || B === null || (Y = cr(O, B), Y != null && pe.push(
              Vr(O, Y, U)
            )), Ee) break;
            O = O.return;
          }
          0 < pe.length && (I = new V(
            I,
            ne,
            null,
            i,
            F
          ), $.push({ event: I, listeners: pe }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (V = e === "mouseover" || e === "pointerover", I = e === "mouseout" || e === "pointerout", V && i !== Xc && (ne = i.relatedTarget || i.fromElement) && (xl(ne) || ne[Zl]))
            break e;
          (I || V) && (ne = F.window === F ? F : (V = F.ownerDocument) ? V.defaultView || V.parentWindow : window, I ? (V = i.relatedTarget || i.toElement, I = P, V = V ? xl(V) : null, V !== null && (Ee = f(V), pe = V.tag, V !== Ee || pe !== 5 && pe !== 27 && pe !== 6) && (V = null)) : (I = null, V = P), I !== V && (pe = Ig, Y = "onMouseLeave", B = "onMouseEnter", O = "mouse", (e === "pointerout" || e === "pointerover") && (pe = Hg, Y = "onPointerLeave", B = "onPointerEnter", O = "pointer"), Ee = I == null ? ne : sr(I), U = V == null ? ne : sr(V), ne = new pe(
            Y,
            O + "leave",
            I,
            i,
            F
          ), ne.target = Ee, ne.relatedTarget = U, Y = null, xl(F) === P && (pe = new pe(
            B,
            O + "enter",
            V,
            i,
            F
          ), pe.target = U, pe.relatedTarget = Ee, Y = pe), Ee = Y, pe = I && V ? H(
            I,
            V,
            u1
          ) : null, I !== null && Mv(
            $,
            ne,
            I,
            pe,
            !1
          ), V !== null && Ee !== null && Mv(
            $,
            Ee,
            V,
            pe,
            !0
          )));
        }
        e: {
          if (I = P ? sr(P) : window, V = I.nodeName && I.nodeName.toLowerCase(), V === "select" || V === "input" && I.type === "file")
            var ue = qg;
          else if (Fg(I))
            if (Yg)
              ue = g_;
            else {
              ue = f_;
              var Ie = d_;
            }
          else
            V = I.nodeName, !V || V.toLowerCase() !== "input" || I.type !== "checkbox" && I.type !== "radio" ? P && $c(P.elementType) && (ue = qg) : ue = p_;
          if (ue && (ue = ue(e, P))) {
            Gg(
              $,
              ue,
              i,
              F
            );
            break e;
          }
          Ie && Ie(e, I, P);
        }
        switch (Ie = P ? sr(P) : window, e) {
          case "focusin":
            (Fg(Ie) || Ie.contentEditable === "true") && (aa = Ie, su = P, vr = null);
            break;
          case "focusout":
            vr = su = aa = null;
            break;
          case "mousedown":
            cu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            cu = !1, em($, i, F);
            break;
          case "selectionchange":
            if (h_) break;
          case "keydown":
          case "keyup":
            em($, i, F);
        }
        var me;
        if (iu)
          e: {
            switch (e) {
              case "compositionstart":
                var ve = "onCompositionStart";
                break e;
              case "compositionend":
                ve = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ve = "onCompositionUpdate";
                break e;
            }
            ve = void 0;
          }
        else
          la ? kg(e, i) && (ve = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (ve = "onCompositionStart");
        ve && (Pg && i.locale !== "ko" && (la || ve !== "onCompositionStart" ? ve === "onCompositionEnd" && la && (me = Mg()) : (Ni = F, Jc = "value" in Ni ? Ni.value : Ni.textContent, la = !0)), Ie = Ms(P, ve), 0 < Ie.length && (ve = new Bg(
          ve,
          e,
          null,
          i,
          F
        ), $.push({ event: ve, listeners: Ie }), me ? ve.data = me : (me = Vg(i), me !== null && (ve.data = me)))), (me = r_ ? o_(e, i) : s_(e, i)) && (ve = Ms(P, "onBeforeInput"), 0 < ve.length && (Ie = new Bg(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          F
        ), $.push({
          event: Ie,
          listeners: ve
        }), Ie.data = me)), r1(
          $,
          e,
          P,
          i,
          F
        );
      }
      Ov($, t);
    });
  }
  function Vr(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function Ms(e, t) {
    for (var i = t + "Capture", a = []; e !== null; ) {
      var s = e, c = s.stateNode;
      if (s = s.tag, s !== 5 && s !== 26 && s !== 27 || c === null || (s = cr(e, i), s != null && a.unshift(
        Vr(e, s, c)
      ), s = cr(e, t), s != null && a.push(
        Vr(e, s, c)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function u1(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Mv(e, t, i, a, s) {
    for (var c = t._reactName, m = []; i !== null && i !== a; ) {
      var C = i, T = C.alternate, P = C.stateNode;
      if (C = C.tag, T !== null && T === a) break;
      C !== 5 && C !== 26 && C !== 27 || P === null || (T = P, s ? (P = cr(i, c), P != null && m.unshift(
        Vr(i, P, T)
      )) : s || (P = cr(i, c), P != null && m.push(
        Vr(i, P, T)
      ))), i = i.return;
    }
    m.length !== 0 && e.push({ event: t, listeners: m });
  }
  var d1 = /\r\n?/g, f1 = /\u0000|\uFFFD/g;
  function zv(e) {
    return (typeof e == "string" ? e : "" + e).replace(d1, `
`).replace(f1, "");
  }
  function Iv(e, t) {
    return t = zv(t), zv(e) === t;
  }
  function Ge(e, t, i, a, s, c) {
    switch (i) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || ta(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && ta(e, "" + a);
        else return;
        break;
      case "className":
        Eo(e, "class", a);
        break;
      case "tabIndex":
        Eo(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Eo(e, i, a);
        break;
      case "style":
        Ag(e, a, c);
        return;
      case "data":
        if (t !== "object") {
          Eo(e, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (t !== "a" || i !== "href")) {
          e.removeAttribute(i);
          break;
        }
        if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(i);
          break;
        }
        a = jo(a), e.setAttribute(i, a);
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          e.setAttribute(
            i,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (i === "formAction" ? (t !== "input" && Ge(e, t, "name", s.name, s, null), Ge(
            e,
            t,
            "formEncType",
            s.formEncType,
            s,
            null
          ), Ge(
            e,
            t,
            "formMethod",
            s.formMethod,
            s,
            null
          ), Ge(
            e,
            t,
            "formTarget",
            s.formTarget,
            s,
            null
          )) : (Ge(e, t, "encType", s.encType, s, null), Ge(e, t, "method", s.method, s, null), Ge(e, t, "target", s.target, s, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(i);
          break;
        }
        a = jo(a), e.setAttribute(i, a);
        break;
      case "onClick":
        a != null && (e.onclick = Bn);
        return;
      case "onScroll":
        a != null && Ne("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Ne("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (s.children != null) throw Error(o(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "multiple":
        e.multiple = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "muted":
        e.muted = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (a == null || typeof a == "function" || typeof a == "boolean" || typeof a == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        i = jo(a), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          i
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, a) : e.removeAttribute(i);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, "") : e.removeAttribute(i);
        break;
      case "capture":
      case "download":
        a === !0 ? e.setAttribute(i, "") : a !== !1 && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, a) : e.removeAttribute(i);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(i, a) : e.removeAttribute(i);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(i) : e.setAttribute(i, a);
        break;
      case "popover":
        Ne("beforetoggle", e), Ne("toggle", e), Ro(e, "popover", a);
        break;
      case "xlinkActuate":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        ii(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        ii(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        ii(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        ii(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        Ro(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = OS.get(i) || i, Ro(e, i, a);
        else return;
    }
    Le = !0;
  }
  function qd(e, t, i, a, s, c) {
    switch (i) {
      case "style":
        Ag(e, a, c);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (s.children != null) throw Error(o(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof a == "string") ta(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          ta(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && Ne("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Ne("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = Bn);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!bg.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (s = i.endsWith("Capture"), c = i.slice(2, s ? i.length - 7 : void 0), t = e[Ut] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(c, t, s), typeof a == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(c, a, s);
              break e;
            }
            Le = !0, i in e ? e[i] = a : a === !0 ? e.setAttribute(i, "") : Ro(e, i, a);
          }
        return;
    }
    Le = !0;
  }
  function Ot(e, t, i) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Ne("error", e), Ne("load", e);
        var a = !1, s = !1, c;
        for (c in i)
          if (i.hasOwnProperty(c)) {
            var m = i[c];
            if (m != null)
              switch (c) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  s = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, t));
                default:
                  Ge(e, t, c, m, i, null);
              }
          }
        s && Ge(e, t, "srcSet", i.srcSet, i, null), a && Ge(e, t, "src", i.src, i, null);
        return;
      case "input":
        Ne("invalid", e);
        var C = c = m = s = null, T = null, P = null;
        for (a in i)
          if (i.hasOwnProperty(a)) {
            var F = i[a];
            if (F != null)
              switch (a) {
                case "name":
                  s = F;
                  break;
                case "type":
                  m = F;
                  break;
                case "checked":
                  T = F;
                  break;
                case "defaultChecked":
                  P = F;
                  break;
                case "value":
                  c = F;
                  break;
                case "defaultValue":
                  C = F;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (F != null)
                    throw Error(o(137, t));
                  break;
                default:
                  Ge(e, t, a, F, i, null);
              }
          }
        Eg(
          e,
          c,
          C,
          T,
          P,
          m,
          s,
          !1
        );
        return;
      case "select":
        Ne("invalid", e), a = m = c = null;
        for (s in i)
          if (i.hasOwnProperty(s) && (C = i[s], C != null))
            switch (s) {
              case "value":
                c = C;
                break;
              case "defaultValue":
                m = C;
                break;
              case "multiple":
                a = C;
              default:
                Ge(e, t, s, C, i, null);
            }
        t = c, i = m, e.multiple = !!a, t != null ? ea(e, !!a, t, !1) : i != null && ea(e, !!a, i, !0);
        return;
      case "textarea":
        Ne("invalid", e), c = s = a = null;
        for (m in i)
          if (i.hasOwnProperty(m) && (C = i[m], C != null))
            switch (m) {
              case "value":
                a = C;
                break;
              case "defaultValue":
                s = C;
                break;
              case "children":
                c = C;
                break;
              case "dangerouslySetInnerHTML":
                if (C != null) throw Error(o(91));
                break;
              default:
                Ge(e, t, m, C, i, null);
            }
        Dg(e, a, s, c);
        return;
      case "option":
        for (T in i)
          if (i.hasOwnProperty(T) && (a = i[T], a != null))
            switch (T) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                Ge(e, t, T, a, i, null);
            }
        return;
      case "dialog":
        Ne("beforetoggle", e), Ne("toggle", e), Ne("cancel", e), Ne("close", e);
        break;
      case "iframe":
      case "object":
        Ne("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < kr.length; a++)
          Ne(kr[a], e);
        break;
      case "image":
        Ne("error", e), Ne("load", e);
        break;
      case "details":
        Ne("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Ne("error", e), Ne("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (P in i)
          if (i.hasOwnProperty(P) && (a = i[P], a != null))
            switch (P) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                Ge(e, t, P, a, i, null);
            }
        return;
      default:
        if ($c(t)) {
          for (F in i)
            i.hasOwnProperty(F) && (a = i[F], a !== void 0 && qd(
              e,
              t,
              F,
              a,
              i,
              void 0
            ));
          return;
        }
    }
    for (C in i)
      i.hasOwnProperty(C) && (a = i[C], a != null && Ge(e, t, C, a, i, null));
  }
  var p1 = {};
  function g1(e, t, i, a) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var s = null, c = null, m = null, C = null, T = null, P = null, F = null;
        for (V in i) {
          var $ = i[V];
          if (i.hasOwnProperty(V) && $ != null)
            switch (V) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                T = $;
              default:
                a.hasOwnProperty(V) || Ge(e, t, V, null, a, $);
            }
        }
        for (var I in a) {
          var V = a[I];
          if ($ = i[I], a.hasOwnProperty(I) && (V != null || $ != null))
            switch (I) {
              case "type":
                V !== $ && (Le = !0), c = V;
                break;
              case "name":
                V !== $ && (Le = !0), s = V;
                break;
              case "checked":
                V !== $ && (Le = !0), P = V;
                break;
              case "defaultChecked":
                V !== $ && (Le = !0), F = V;
                break;
              case "value":
                V !== $ && (Le = !0), m = V;
                break;
              case "defaultValue":
                V !== $ && (Le = !0), C = V;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (V != null)
                  throw Error(o(137, t));
                break;
              default:
                V !== $ && Ge(
                  e,
                  t,
                  I,
                  V,
                  a,
                  $
                );
            }
        }
        qc(
          e,
          m,
          C,
          T,
          P,
          F,
          c,
          s
        );
        return;
      case "select":
        V = m = C = I = null;
        for (c in i)
          if (T = i[c], i.hasOwnProperty(c) && T != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                V = T;
              default:
                a.hasOwnProperty(c) || Ge(
                  e,
                  t,
                  c,
                  null,
                  a,
                  T
                );
            }
        for (s in a)
          if (c = a[s], T = i[s], a.hasOwnProperty(s) && (c != null || T != null))
            switch (s) {
              case "value":
                c !== T && (Le = !0), I = c;
                break;
              case "defaultValue":
                c !== T && (Le = !0), C = c;
                break;
              case "multiple":
                c !== T && (Le = !0), m = c;
              default:
                c !== T && Ge(
                  e,
                  t,
                  s,
                  c,
                  a,
                  T
                );
            }
        t = C, i = m, a = V, I != null ? ea(e, !!i, I, !1) : !!a != !!i && (t != null ? ea(e, !!i, t, !0) : ea(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        V = I = null;
        for (C in i)
          if (s = i[C], i.hasOwnProperty(C) && s != null && !a.hasOwnProperty(C))
            switch (C) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ge(e, t, C, null, a, s);
            }
        for (m in a)
          if (s = a[m], c = i[m], a.hasOwnProperty(m) && (s != null || c != null))
            switch (m) {
              case "value":
                s !== c && (Le = !0), I = s;
                break;
              case "defaultValue":
                s !== c && (Le = !0), V = s;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (s != null) throw Error(o(91));
                break;
              default:
                s !== c && Ge(e, t, m, s, a, c);
            }
        jg(e, I, V);
        return;
      case "option":
        for (var ne in i)
          if (I = i[ne], i.hasOwnProperty(ne) && I != null && !a.hasOwnProperty(ne))
            switch (ne) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Ge(
                  e,
                  t,
                  ne,
                  null,
                  a,
                  I
                );
            }
        for (T in a)
          if (I = a[T], V = i[T], a.hasOwnProperty(T) && I !== V && (I != null || V != null))
            switch (T) {
              case "selected":
                I !== V && (Le = !0), e.selected = I && typeof I != "function" && typeof I != "symbol";
                break;
              default:
                Ge(
                  e,
                  t,
                  T,
                  I,
                  a,
                  V
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var pe in i)
          I = i[pe], i.hasOwnProperty(pe) && I != null && !a.hasOwnProperty(pe) && Ge(e, t, pe, null, a, I);
        for (P in a)
          if (I = a[P], V = i[P], a.hasOwnProperty(P) && I !== V && (I != null || V != null))
            switch (P) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (I != null)
                  throw Error(o(137, t));
                break;
              default:
                Ge(
                  e,
                  t,
                  P,
                  I,
                  a,
                  V
                );
            }
        return;
      default:
        if ($c(t)) {
          for (var Ee in i)
            I = i[Ee], i.hasOwnProperty(Ee) && I !== void 0 && !a.hasOwnProperty(Ee) && qd(
              e,
              t,
              Ee,
              void 0,
              a,
              I
            );
          for (F in a)
            I = a[F], V = i[F], !a.hasOwnProperty(F) || I === V || I === void 0 && V === void 0 || qd(
              e,
              t,
              F,
              I,
              a,
              V
            );
          return;
        }
    }
    for (var B in i)
      I = i[B], i.hasOwnProperty(B) && I != null && !a.hasOwnProperty(B) && Ge(e, t, B, null, a, I);
    for ($ in a)
      I = a[$], V = i[$], !a.hasOwnProperty($) || I === V || I == null && V == null || Ge(e, t, $, I, a, V);
  }
  function Bv(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function m1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), a = 0; a < i.length; a++) {
        var s = i[a], c = s.transferSize, m = s.initiatorType, C = s.duration;
        if (c && C && Bv(m)) {
          for (m = 0, C = s.responseEnd, a += 1; a < i.length; a++) {
            var T = i[a], P = T.startTime;
            if (P > C) break;
            var F = T.transferSize, $ = T.initiatorType;
            F && Bv($) && (T = T.responseEnd, m += F * (T < C ? 1 : (C - P) / (T - P)));
          }
          if (--a, t += 8 * (c + m) / (s.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Yd = null, $d = null;
  function Fr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Hv(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Pv(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function Lv(e, t, i, a) {
    return i = Fr(
      i
    ).createElement(e), i[Et] = a, i[Ut] = t, Ot(i, e, t), bt(i), i;
  }
  function Xd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Qd = null;
  function h1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Qd ? !1 : (Qd = e, !0) : (Qd = null, !1);
  }
  var Zd = typeof setTimeout == "function" ? setTimeout : void 0, v1 = typeof clearTimeout == "function" ? clearTimeout : void 0, Uv = typeof Promise == "function" ? Promise : void 0, kv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Zd, x1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Uv < "u" ? function(e) {
    return Uv.resolve(null).then(e).catch(y1);
  } : Zd;
  function y1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ji(e) {
    return e === "head";
  }
  function Vv(e, t) {
    var i = t, a = 0;
    do {
      var s = i.nextSibling;
      if (e.removeChild(i), s && s.nodeType === 8)
        if (i = s.data, i === "/$" || i === "/&") {
          if (a === 0) {
            e.removeChild(s), Pa(t);
            return;
          }
          a--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          a++;
        else if (i === "html")
          af(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, af(i);
          for (var c = i.firstChild; c; ) {
            var m = c.nextSibling, C = c.nodeName;
            c[or] || C === "SCRIPT" || C === "STYLE" || C === "LINK" && c.rel.toLowerCase() === "stylesheet" || i.removeChild(c), c = m;
          }
        } else
          i === "body" && af(e.ownerDocument.body);
      i = s;
    } while (i);
    Pa(t);
  }
  function Fv(e, t) {
    var i = e;
    e = 0;
    do {
      var a = i.nextSibling;
      if (i.nodeType === 1 ? t ? (i._stashedDisplay = i.style.display, i.style.display = "none") : (i.style.display = i._stashedDisplay || "", i.getAttribute("style") === "" && i.removeAttribute("style")) : i.nodeType === 3 && (t ? (i._stashedText = i.nodeValue, i.nodeValue = "") : i.nodeValue = i._stashedText || ""), a && a.nodeType === 8)
        if (i = a.data, i === "/$") {
          if (e === 0) break;
          e--;
        } else
          i !== "$" && i !== "$?" && i !== "$~" && i !== "$!" || e++;
      i = a;
    } while (i);
  }
  function Gv(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var s = a = 0; s < t.length; s++) {
          var c = t[s];
          0 < c.width && 0 < c.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function qv(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function b1(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function Kd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return b1(t, i, e);
  }
  function S1(e) {
    return e.documentElement.clientHeight;
  }
  function _1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function C1(e, t, i, a, s, c, m, C, T) {
    var P = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var F = P.startViewTransition({
        update: function() {
          var I = P.defaultView, V = I.navigation && I.navigation.transition, ne = P.fonts.status;
          a();
          var pe = [];
          if (ne === "loaded" && (S1(P), P.fonts.status === "loading" && pe.push(P.fonts.ready)), ne = pe.length, e !== null)
            for (var Ee = e.suspenseyImages, B = 0, O = 0; O < Ee.length; O++) {
              var U = Ee[O];
              if (!U.complete) {
                var Y = U.getBoundingClientRect();
                if (0 < Y.bottom && 0 < Y.right && Y.top < I.innerHeight && Y.left < I.innerWidth) {
                  if (B += fx(U), B > Bs) {
                    pe.length = ne;
                    break;
                  }
                  U = new Promise(
                    _1.bind(U)
                  ), pe.push(U);
                }
              }
            }
          if (0 < pe.length)
            return I = Promise.race([
              Promise.all(pe),
              new Promise(function(ue) {
                return setTimeout(ue, 500);
              })
            ]).then(s, s), (V ? Promise.allSettled([V.finished, I]) : I).then(c, c);
          if (s(), V)
            return V.finished.then(
              c,
              c
            );
          c();
        },
        types: i
      });
      P.__reactViewTransition = F;
      var $ = [];
      return F.ready.then(
        function() {
          for (var I = P.documentElement.getAnimations({
            subtree: !0
          }), V = 0; V < I.length; V++) {
            var ne = I[V], pe = ne.effect, Ee = pe.pseudoElement;
            if (Ee != null && Ee.startsWith("::view-transition")) {
              $.push(ne), ne = pe.getKeyframes();
              for (var B = Ee = void 0, O = !0, U = 0; U < ne.length; U++) {
                var Y = ne[U], ue = Y.width;
                if (Ee === void 0) Ee = ue;
                else if (Ee !== ue) {
                  O = !1;
                  break;
                }
                if (ue = Y.height, B === void 0) B = ue;
                else if (B !== ue) {
                  O = !1;
                  break;
                }
                delete Y.width, delete Y.height, Y.transform === "none" && delete Y.transform;
              }
              O && Ee !== void 0 && B !== void 0 && (pe.setKeyframes(ne), O = getComputedStyle(
                pe.target,
                pe.pseudoElement
              ), O.width !== Ee || O.height !== B) && (O = ne[0], O.width = Ee, O.height = B, O = ne[ne.length - 1], O.width = Ee, O.height = B, pe.setKeyframes(ne));
            }
          }
          m();
        },
        function(I) {
          P.__reactViewTransition === F && (P.__reactViewTransition = null);
          try {
            if (typeof I == "object" && I !== null)
              switch (I.name) {
                case "InvalidStateError":
                  (I.message === "View transition was skipped because document visibility state is hidden." || I.message === "Skipping view transition because document visibility state has become hidden." || I.message === "Skipping view transition because viewport size changed." || I.message === "Transition was aborted because of invalid state") && (I = null);
              }
            I !== null && T(I);
          } finally {
            a(), s(), m();
          }
        }
      ), F.finished.finally(function() {
        for (var I = 0; I < $.length; I++)
          $[I].cancel();
        P.__reactViewTransition === F && (P.__reactViewTransition = null), C();
      }), F;
    } catch {
      return a(), s(), m(), null;
    }
  }
  function Ll(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ll.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : L({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ll.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), a = [], s = 0; s < i.length; s++) {
      var c = i[s].effect;
      c !== null && c.target === e && c.pseudoElement === t && a.push(i[s]);
    }
    return a;
  }, Ll.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Yv(e) {
    return {
      name: e,
      group: new Ll("group", e),
      imagePair: new Ll("image-pair", e),
      old: new Ll("old", e),
      new: new Ll("new", e)
    };
  }
  function sn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  sn.prototype.addEventListener = function(e, t, i) {
    var a = null, s = null;
    if (!(i != null && typeof i != "boolean" && (a = i.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (Xv(c, e, t, i) === -1) {
        var m = this, C = t;
        i != null && typeof i != "boolean" && i.once === !0 && (C = function(T) {
          m.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, T) : t.handleEvent(T);
        }), a !== null && (s = m.removeEventListener.bind(
          m,
          e,
          t,
          i
        ), a.addEventListener("abort", s, { once: !0 }), s = a.removeEventListener.bind(a, "abort", s)), a = Na(i), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: C,
          cleanup: s
        }), x(
          this._fragmentFiber.child,
          !1,
          w1,
          e,
          C,
          a
        );
      }
      this._eventListeners = c;
    }
  };
  function w1(e, t, i, a) {
    return R(e).addEventListener(
      t,
      i,
      a
    ), !1;
  }
  sn.prototype.removeEventListener = function(e, t, i) {
    var a = this._eventListeners;
    if (a !== null && (t = Xv(
      a,
      e,
      t,
      i
    ), t !== -1)) {
      var s = a[t];
      i = s.attachedListener;
      var c = s.cleanup;
      s = Na(s.optionsOrUseCapture), x(
        this._fragmentFiber.child,
        !1,
        R1,
        e,
        i,
        s
      ), a.splice(t, 1), c !== null && c();
    }
  };
  function R1(e, t, i, a) {
    return R(e).removeEventListener(
      t,
      i,
      a
    ), !1;
  }
  function Na(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function $v(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Xv(e, t, i, a) {
    if (e.length === 0) return -1;
    a = $v(a);
    for (var s = 0; s < e.length; s++) {
      var c = e[s];
      if (c.type === t && c.listener === i && $v(c.optionsOrUseCapture) === a)
        return s;
    }
    return -1;
  }
  sn.prototype.dispatchEvent = function(e) {
    var t = y(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = R(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var s = 0; s < i.length; s++) {
          var c = i[s];
          a.addEventListener(
            c.type,
            c.attachedListener,
            Na(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), i)
        for (s = 0; s < i.length; s++)
          c = i[s], a.removeEventListener(
            c.type,
            c.attachedListener,
            Na(c.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, sn.prototype.focus = function(e) {
    x(
      this._fragmentFiber.child,
      !0,
      Qv,
      e,
      void 0,
      void 0
    );
  };
  function Qv(e, t) {
    return e.tag === 6 ? !1 : (e = R(e), H1(e, t));
  }
  sn.prototype.focusLast = function(e) {
    var t = [];
    x(
      this._fragmentFiber.child,
      !0,
      Jd,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !Qv(t[i], e); i--) ;
  };
  function Jd(e, t) {
    return t.push(e), !1;
  }
  sn.prototype.blur = function() {
    var e = y(
      this._fragmentFiber
    );
    e !== null && (e = R(e), e = Fr(e).activeElement, e !== null && x(
      this._fragmentFiber.child,
      !1,
      E1,
      e,
      void 0,
      void 0
    ));
  };
  function E1(e, t) {
    return e.tag === 6 ? !1 : (e = R(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  sn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), x(
      this._fragmentFiber.child,
      !1,
      j1,
      e,
      void 0,
      void 0
    );
  };
  function j1(e, t) {
    return e.tag === 6 || (e = R(e), t.observe(e)), !1;
  }
  sn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), x(
        this._fragmentFiber.child,
        !1,
        D1,
        e,
        void 0,
        void 0
      );
      for (var i = t = 0; i < On.length; i++) {
        var a = On[i];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : On[t++] = a;
      }
      On.length = t;
    }
  };
  function D1(e, t) {
    return e.tag === 6 || (e = R(e), t.unobserve(e)), !1;
  }
  var On = [], Wd = !1;
  function T1(e, t, i) {
    On.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), Wd || (Wd = !0, P1(function() {
      Wd = !1;
      var a = On;
      On = [];
      for (var s = 0; s < a.length; s++) {
        var c = a[s];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  sn.prototype.getClientRects = function() {
    var e = [];
    return x(
      this._fragmentFiber.child,
      !1,
      A1,
      e,
      void 0,
      void 0
    ), e;
  };
  function A1(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = R(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  sn.prototype.getRootNode = function(e) {
    var t = y(
      this._fragmentFiber
    );
    return t === null ? this : R(t).getRootNode(e);
  }, sn.prototype.compareDocumentPosition = function(e) {
    var t = y(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    x(
      this._fragmentFiber.child,
      !1,
      Jd,
      i,
      void 0,
      void 0
    );
    var a = R(t);
    if (i.length === 0) {
      if (i = a, _(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (i = t);
      }
      t = this._fragmentFiber;
      var s = a = i.compareDocumentPosition(e);
      return i === e ? s = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = E(t)[1], i === null ? s = Node.DOCUMENT_POSITION_PRECEDING : (e = R(i).compareDocumentPosition(
        e
      ), s = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = R(i[0]), s = R(i[i.length - 1]);
    var c = _(this._fragmentFiber) ? t.parentElement : a;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var m = t.compareDocumentPosition(e), C = s.compareDocumentPosition(e), T = m & Node.DOCUMENT_POSITION_CONTAINED_BY || C & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return C = a && c && m & Node.DOCUMENT_POSITION_FOLLOWING && C & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || c && s === e || T || C ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !c && s === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : m, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || O1(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function O1(e, t, i, a, s) {
    var c = xl(s);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!c)
        e: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === t || c.alternate === t)) {
              i = !0;
              break e;
            }
            c = c.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = s.ownerDocument, s === c || s === c.documentElement || s === c.body;
      e: {
        for (c = t, t = y(t); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== t && c.alternate !== t)) {
            c = !0;
            break e;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === i) && (t = H(
      i,
      c,
      M
    ), t === null ? t = !1 : (x(
      t,
      !0,
      D,
      c,
      i
    ), c = j, j = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === a) && (t = H(
      a,
      c,
      M
    ), t === null ? t = !1 : (x(
      t,
      !0,
      N,
      c,
      a
    ), c = j, A = j = null, t = c !== null)), t) : !1;
  }
  function Zv(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  sn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    x(
      this._fragmentFiber.child,
      !1,
      Jd,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var a = E(
        this._fragmentFiber
      );
      if (a = i ? a[1] || a[0] || y(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = R(a), Zv(e, i);
        return;
      }
      if (a = R(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          i = "host" in a ? a.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = i ? t.length - 1 : 0; a !== (i ? -1 : t.length); ) {
      var s = t[a];
      s.tag === 6 ? (s = R(s), Zv(s, i)) : R(s).scrollIntoView(e), a += i ? -1 : 1;
    }
  };
  function N1(e, t) {
    return e = R(e), Kv(e, t), !1;
  }
  function Kv(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Jv(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var s = i[a];
        e.addEventListener(
          s.type,
          s.attachedListener,
          Na(s.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      for (var m = 0, C = 0; C < On.length; C++) {
        var T = On[C];
        (T.fragmentInstance !== t || T.observer !== c || T.instance !== e) && (On[m++] = T);
      }
      On.length = m, c.observe(e);
    }), Kv(e, t));
  }
  function M1(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var s = i[a];
        e.removeEventListener(
          s.type,
          s.attachedListener,
          Na(s.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      typeof c.rootMargin == "string" ? T1(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function ef(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          ef(i), wo(i);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (i.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(i);
    }
  }
  function z1(e, t, i, a) {
    for (; e.nodeType === 1; ) {
      var s = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[or])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (c !== s.rel || e.getAttribute("href") !== (s.href == null || s.href === "" ? null : s.href) || e.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin) || e.getAttribute("title") !== (s.title == null ? null : s.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (s.src == null ? null : s.src) || e.getAttribute("type") !== (s.type == null ? null : s.type) || e.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = s.name == null ? null : "" + s.name;
        if (s.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = bn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function I1(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = bn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Wv(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = bn(e.nextSibling), e === null)) return null;
    return e;
  }
  function tf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function nf(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function B1(e, t) {
    var i = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || i.readyState !== "loading")
      t();
    else {
      var a = function() {
        t(), i.removeEventListener("DOMContentLoaded", a);
      };
      i.addEventListener("DOMContentLoaded", a), e._reactRetry = a;
    }
  }
  function bn(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var lf = null;
  function ex(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return bn(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function tx(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "$" || i === "$!" || i === "$?" || i === "$~" || i === "&") {
          if (t === 0) return e;
          t--;
        } else i !== "/$" && i !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function H1(e, t) {
    function i() {
      a = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var a = !1;
    try {
      e.ownerDocument.addEventListener("focus", i, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", i, !0);
    }
    return a;
  }
  function P1(e) {
    kv(function() {
      kv(function(t) {
        return e(t);
      });
    });
  }
  function nx(e, t, i) {
    switch (t = Fr(i), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(o(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(o(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(o(454));
        return e;
      default:
        throw Error(o(451));
    }
  }
  function ix(e, t, i) {
    for (var a in i) {
      var s = i[a];
      i.hasOwnProperty(a) && s != null && Ge(e, t, a, null, p1, s);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Bn && (e.onclick = null), wo(e);
  }
  function af(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    wo(e);
  }
  var Sn = /* @__PURE__ */ new Map(), lx = /* @__PURE__ */ new Set();
  function Gr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var hi = ce.d;
  ce.d = {
    f: L1,
    r: U1,
    D: k1,
    C: V1,
    L: F1,
    m: G1,
    X: Y1,
    S: q1,
    M: $1
  };
  function L1() {
    var e = hi.f(), t = js();
    return e || t;
  }
  function U1(e) {
    var t = Kl(e);
    t !== null && t.tag === 5 && t.type === "form" ? rh(t) : hi.r(e);
  }
  var Ma = typeof document > "u" ? null : document;
  function ax(e, t, i) {
    var a = Ma;
    if (a && typeof t == "string" && t) {
      var s = pn(t);
      s = 'link[rel="' + e + '"][href="' + s + '"]', typeof i == "string" && (s += '[crossorigin="' + i + '"]'), lx.has(s) || (lx.add(s), e = { rel: e, crossOrigin: i, href: t }, a.querySelector(s) === null && (t = a.createElement("link"), Ot(t, "link", e), bt(t), a.head.appendChild(t)));
    }
  }
  function k1(e) {
    hi.D(e), ax("dns-prefetch", e, null);
  }
  function V1(e, t) {
    hi.C(e, t), ax("preconnect", e, t);
  }
  function F1(e, t, i) {
    hi.L(e, t, i);
    var a = Ma;
    if (a && e && t) {
      var s = 'link[rel="preload"][as="' + pn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (s += '[imagesrcset="' + pn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (s += '[imagesizes="' + pn(
        i.imageSizes
      ) + '"]')) : s += '[href="' + pn(e) + '"]';
      var c = s;
      switch (t) {
        case "style":
          c = za(e);
          break;
        case "script":
          c = Ia(e);
      }
      if (!(Sn.has(c) || (e = L(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), Sn.set(c, e), a.querySelector(s) !== null || t === "style" && a.querySelector(qr(c)) || t === "script" && a.querySelector(Yr(c))))) {
        var m = a.createElement("link");
        Ot(m, "link", e), t === "style" && (m[Co] = !0, m.onload = m.onerror = function() {
          xg(m);
        }), bt(m), a.head.appendChild(m);
      }
    }
  }
  function G1(e, t) {
    hi.m(e, t);
    var i = Ma;
    if (i && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", s = 'link[rel="modulepreload"][as="' + pn(a) + '"][href="' + pn(e) + '"]', c = s;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Ia(e);
      }
      if (!Sn.has(c) && (e = L({ rel: "modulepreload", href: e }, t), Sn.set(c, e), i.querySelector(s) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(Yr(c)))
              return;
        }
        a = i.createElement("link"), Ot(a, "link", e), bt(a), i.head.appendChild(a);
      }
    }
  }
  function q1(e, t, i) {
    hi.S(e, t, i);
    var a = Ma;
    if (a && e) {
      var s = Jl(a).hoistableStyles, c = za(e);
      t = t || "default";
      var m = s.get(c);
      if (!m) {
        var C = { loading: 0, preload: null };
        if (m = a.querySelector(
          qr(c)
        ))
          C.loading = 5;
        else {
          e = L(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = Sn.get(c)) && rf(e, i);
          var T = m = a.createElement("link");
          bt(T), Ot(T, "link", e), T._p = new Promise(function(P, F) {
            T.onload = P, T.onerror = F;
          }), T.addEventListener("load", function() {
            C.loading |= 1;
          }), T.addEventListener("error", function() {
            C.loading |= 2;
          }), C.loading |= 4, zs(m, t, a);
        }
        m = {
          type: "stylesheet",
          instance: m,
          count: 1,
          state: C
        }, s.set(c, m);
      }
    }
  }
  function Y1(e, t) {
    hi.X(e, t);
    var i = Ma;
    if (i && e) {
      var a = Jl(i).hoistableScripts, s = Ia(e), c = a.get(s);
      c || (c = i.querySelector(Yr(s)), c || (e = L({ src: e, async: !0 }, t), (t = Sn.get(s)) && of(e, t), c = i.createElement("script"), bt(c), Ot(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(s, c));
    }
  }
  function $1(e, t) {
    hi.M(e, t);
    var i = Ma;
    if (i && e) {
      var a = Jl(i).hoistableScripts, s = Ia(e), c = a.get(s);
      c || (c = i.querySelector(Yr(s)), c || (e = L({ src: e, async: !0, type: "module" }, t), (t = Sn.get(s)) && of(e, t), c = i.createElement("script"), bt(c), Ot(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(s, c));
    }
  }
  function rx(e, t, i, a) {
    var s = (s = In.current) ? Gr(s) : null;
    if (!s) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = za(i.href), t = Jl(
          s
        ).hoistableStyles, a = t.get(i), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = za(i.href);
          var c = Jl(
            s
          ).hoistableStyles, m = c.get(e);
          if (m || (s = s.ownerDocument || s, m = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, m), (c = s.querySelector(
            qr(e)
          )) ? c._p || (m.instance = c, m.state.loading = 5) : (c = Sn.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, Sn.set(e, c)), X1(
            s,
            e,
            c,
            m.state
          ))), t && a === null)
            throw Error(o(528, ""));
          return m;
        }
        if (t && a !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = Ia(i), t = Jl(
          s
        ).hoistableScripts, a = t.get(i), a || (a = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function za(e) {
    return 'href="' + pn(e) + '"';
  }
  function qr(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function ox(e) {
    return L({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function X1(e, t, i, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Co] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Co] = !0, t.onload = t.onerror = xg.bind(null, t), Ot(t, "link", i), bt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function Ia(e) {
    return '[src="' + pn(e) + '"]';
  }
  function Yr(e) {
    return "script[async]" + e;
  }
  function sx(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + pn(i.href) + '"]'
          );
          if (a)
            return t.instance = a, bt(a), a;
          var s = L({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), bt(a), Ot(a, "style", s), zs(a, i.precedence, e), t.instance = a;
        case "stylesheet":
          s = za(i.href);
          var c = e.querySelector(
            qr(s)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, bt(c), c;
          a = ox(i), (s = Sn.get(s)) && rf(a, s), c = (e.ownerDocument || e).createElement("link"), bt(c);
          var m = c;
          return m._p = new Promise(function(C, T) {
            m.onload = C, m.onerror = T;
          }), Ot(c, "link", a), t.state.loading |= 4, zs(c, i.precedence, e), t.instance = c;
        case "script":
          return c = Ia(i.src), (s = e.querySelector(
            Yr(c)
          )) ? (t.instance = s, bt(s), s) : (a = i, (s = Sn.get(c)) && (a = L({}, i), of(a, s)), e = e.ownerDocument || e, s = e.createElement("script"), bt(s), Ot(s, "link", a), e.head.appendChild(s), t.instance = s);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, zs(a, i.precedence, e));
    return t.instance;
  }
  function zs(e, t, i) {
    for (var a = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), s = a.length ? a[a.length - 1] : null, c = s, m = 0; m < a.length; m++) {
      var C = a[m];
      if (C.dataset.precedence === t) c = C;
      else if (c !== s) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function rf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function of(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Is = null;
  function cx(e, t, i) {
    if (Is === null) {
      var a = /* @__PURE__ */ new Map(), s = Is = /* @__PURE__ */ new Map();
      s.set(i, a);
    } else
      s = Is, a = s.get(i), a || (a = /* @__PURE__ */ new Map(), s.set(i, a));
    if (a.has(e)) return a;
    for (a.set(e, null), i = i.getElementsByTagName(e), s = 0; s < i.length; s++) {
      var c = i[s];
      if (!(c[or] || c[Et] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var m = c.getAttribute(t) || "";
        m = e + m;
        var C = a.get(m);
        C ? C.push(c) : a.set(m, [c]);
      }
    }
    return a;
  }
  function sf(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Q1(e, t, i) {
    if (i === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function ux(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function dx(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function fx(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function px(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += fx(t), e.suspenseyImages.push(t)), e = J1.bind(e), t.decode().then(e, e));
  }
  function Z1(e, t, i, a) {
    if (i.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var s = za(a.href), c = t.querySelector(
          qr(s)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = $r.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = c, bt(c);
          return;
        }
        c = t.ownerDocument || t, a = ox(a), (s = Sn.get(s)) && rf(a, s), c = c.createElement("link"), bt(c);
        var m = c;
        m._p = new Promise(function(C, T) {
          m.onload = C, m.onerror = T;
        }), Ot(c, "link", a), i.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = $r.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var Bs = 0;
  function K1(e, t) {
    return e.stylesheets && e.count === 0 && Ps(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var a = setTimeout(function() {
        if (e.stylesheets && Ps(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Bs === 0 && (Bs = 62500 * m1());
      var s = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Ps(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > Bs ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(s);
      };
    } : null;
  }
  function gx(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Ps(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function $r() {
    this.count--, gx(this);
  }
  function J1() {
    this.imgCount--, gx(this);
  }
  var Hs = null;
  function Ps(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Hs = /* @__PURE__ */ new Map(), t.forEach(W1, e), Hs = null, $r.call(e));
  }
  function W1(e, t) {
    if (!(t.state.loading & 4)) {
      var i = Hs.get(e);
      if (i) var a = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), Hs.set(e, i);
        for (var s = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < s.length; c++) {
          var m = s[c];
          (m.nodeName === "LINK" || m.getAttribute("media") !== "not all") && (i.set(m.dataset.precedence, m), a = m);
        }
        a && i.set(null, a);
      }
      s = t.instance, m = s.getAttribute("data-precedence"), c = i.get(m) || a, c === a && i.set(null, s), i.set(m, s), this.count++, a = $r.bind(this), s.addEventListener("load", a), s.addEventListener("error", a), c ? c.parentNode.insertBefore(s, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(s, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Ba = {
    $$typeof: ge,
    Provider: null,
    Consumer: null,
    _currentValue: _e,
    _currentValue2: _e,
    _threadCount: 0
  };
  function eC(e, t, i, a, s, c, m, C, T) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = kc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = kc(0), this.hiddenUpdates = kc(null), this.identifierPrefix = a, this.onUncaughtError = s, this.onCaughtError = c, this.onRecoverableError = m, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = T, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function mx(e, t, i, a, s, c, m, C, T, P, F, $) {
    return e = new eC(
      e,
      t,
      i,
      m,
      T,
      P,
      F,
      $,
      C
    ), t = 1, c === !0 && (t |= 24), c = kt(3, null, null, t), e.current = c, c.stateNode = e, t = _u(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: a,
      isDehydrated: i,
      cache: t
    }, Eu(c), e;
  }
  function hx(e) {
    return e ? (e = sa, e) : sa;
  }
  function vx(e, t, i, a, s, c) {
    s = hx(s), a.context === null ? a.context = s : a.pendingContext = s, a = Ui(t), a.payload = { element: i }, c = c === void 0 ? null : c, c !== null && (a.callback = c), i = ki(e, a, t), i !== null && (qt(i, e, t), wr(i, e, t));
  }
  function xx(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function cf(e, t) {
    xx(e, t), (e = e.alternate) && xx(e, t);
  }
  function yx(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = _l(e, 67108864);
      t !== null && qt(t, e, 67108864), cf(e, 67108864);
    }
  }
  function bx(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = on();
      t = Vc(t);
      var i = _l(e, t);
      i !== null && qt(i, e, t), cf(e, t);
    }
  }
  var Ha = !0;
  function tC(e, t, i, a) {
    var s = te.T;
    te.T = null;
    var c = ce.p;
    try {
      ce.p = 2, uf(e, t, i, a);
    } finally {
      ce.p = c, te.T = s;
    }
  }
  function nC(e, t, i, a) {
    var s = te.T;
    te.T = null;
    var c = ce.p;
    try {
      ce.p = 8, uf(e, t, i, a);
    } finally {
      ce.p = c, te.T = s;
    }
  }
  function uf(e, t, i, a) {
    if (Ha) {
      var s = df(a);
      if (s === null)
        Gd(
          e,
          t,
          a,
          Ls,
          i
        ), _x(e, a);
      else if (lC(
        s,
        e,
        t,
        i,
        a
      ))
        a.stopPropagation();
      else if (_x(e, a), t & 4 && -1 < iC.indexOf(e)) {
        for (; s !== null; ) {
          var c = Kl(s);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var m = vl(c.pendingLanes);
                  if (m !== 0) {
                    var C = c;
                    for (C.pendingLanes |= 2, C.entangledLanes |= 2; m; ) {
                      var T = 1 << 31 - Wt(m);
                      C.entanglements[1] |= T, m &= ~T;
                    }
                    Yn(c), (Ue & 6) === 0 && (ws = Kt() + 500, Ur(0));
                  }
                }
                break;
              case 31:
              case 13:
                C = _l(c, 2), C !== null && qt(C, c, 2), js(), cf(c, 2);
            }
          if (c = df(a), c === null && Gd(
            e,
            t,
            a,
            Ls,
            i
          ), c === s) break;
          s = c;
        }
        s !== null && a.stopPropagation();
      } else
        Gd(
          e,
          t,
          a,
          null,
          i
        );
    }
  }
  function df(e) {
    return e = Qc(e), ff(e);
  }
  var Ls = null;
  function ff(e) {
    if (Ls = null, e = xl(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var i = t.tag;
        if (i === 13) {
          if (e = p(t), e !== null) return e;
          e = null;
        } else if (i === 31) {
          if (e = g(t), e !== null) return e;
          e = null;
        } else if (i === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Ls = e, null;
  }
  function Sx(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (mS()) {
          case rg:
            return 2;
          case og:
            return 8;
          case xo:
          case hS:
            return 32;
          case sg:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var pf = !1, Wi = null, el = null, tl = null, Xr = /* @__PURE__ */ new Map(), Qr = /* @__PURE__ */ new Map(), nl = [], iC = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function _x(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Wi = null;
        break;
      case "dragenter":
      case "dragleave":
        el = null;
        break;
      case "mouseover":
      case "mouseout":
        tl = null;
        break;
      case "pointerover":
      case "pointerout":
        Xr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Qr.delete(t.pointerId);
    }
  }
  function Zr(e, t, i, a, s, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: a,
      nativeEvent: c,
      targetContainers: [s]
    }, t !== null && (t = Kl(t), t !== null && yx(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
  }
  function lC(e, t, i, a, s) {
    switch (t) {
      case "focusin":
        return Wi = Zr(
          Wi,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "dragenter":
        return el = Zr(
          el,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "mouseover":
        return tl = Zr(
          tl,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "pointerover":
        var c = s.pointerId;
        return Xr.set(
          c,
          Zr(
            Xr.get(c) || null,
            e,
            t,
            i,
            a,
            s
          )
        ), !0;
      case "gotpointercapture":
        return c = s.pointerId, Qr.set(
          c,
          Zr(
            Qr.get(c) || null,
            e,
            t,
            i,
            a,
            s
          )
        ), !0;
    }
    return !1;
  }
  function Cx(e) {
    var t = xl(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = p(i), t !== null) {
            e.blockedOn = t, mg(e.priority, function() {
              bx(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, mg(e.priority, function() {
              bx(i);
            });
            return;
          }
        } else if (t === 3 && i.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = i.tag === 3 ? i.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Us(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = df(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var a = new i.constructor(
          i.type,
          i
        );
        Xc = a, i.target.dispatchEvent(a), Xc = null;
      } else
        return t = Kl(i), t !== null && yx(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function wx(e, t, i) {
    Us(e) && i.delete(t);
  }
  function aC() {
    pf = !1, Wi !== null && Us(Wi) && (Wi = null), el !== null && Us(el) && (el = null), tl !== null && Us(tl) && (tl = null), Xr.forEach(wx), Qr.forEach(wx);
  }
  function ks(e, t) {
    e.blockedOn === t && (e.blockedOn = null, pf || (pf = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      aC
    )));
  }
  var Vs = null;
  function Rx(e) {
    Vs !== e && (Vs = e, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        Vs === e && (Vs = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], a = e[t + 1], s = e[t + 2];
          if (typeof a != "function") {
            if (ff(a || i) === null)
              continue;
            break;
          }
          var c = Kl(i);
          c !== null && (e.splice(t, 3), t -= 3, $u(
            c,
            {
              pending: !0,
              data: s,
              method: i.method,
              action: a
            },
            a,
            s
          ));
        }
      }
    ));
  }
  function Pa(e) {
    function t(T) {
      return ks(T, e);
    }
    Wi !== null && ks(Wi, e), el !== null && ks(el, e), tl !== null && ks(tl, e), Xr.forEach(t), Qr.forEach(t);
    for (var i = 0; i < nl.length; i++) {
      var a = nl[i];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < nl.length && (i = nl[0], i.blockedOn === null); )
      Cx(i), i.blockedOn === null && nl.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (a = 0; a < i.length; a += 3) {
        var s = i[a], c = i[a + 1], m = s[Ut] || null;
        if (typeof c == "function")
          m || Rx(i);
        else if (m) {
          var C = null;
          if (c && c.hasAttribute("formAction")) {
            if (s = c, m = c[Ut] || null)
              C = m.formAction;
            else if (ff(s) !== null) continue;
          } else C = m.action;
          typeof C == "function" ? i[a + 1] = C : (i.splice(a, 3), a -= 3), Rx(i);
        }
      }
  }
  function Ex() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(m) {
            return s = m;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      s !== null && (s(), s = null), a || setTimeout(i, 20);
    }
    function i() {
      if (!a && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var a = !1, s = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        a = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), s !== null && (s(), s = null);
      };
    }
  }
  function gf(e) {
    this._internalRoot = e;
  }
  Fs.prototype.render = gf.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var i = t.current, a = on();
    vx(i, a, e, t, null, null);
  }, Fs.prototype.unmount = gf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      vx(e.current, 2, null, e, null, null), js(), t[Zl] = null;
    }
  };
  function Fs(e) {
    this._internalRoot = e;
  }
  Fs.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = gg();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < nl.length && t !== 0 && t < nl[i].priority; i++) ;
      nl.splice(i, 0, e), i === 0 && Cx(e);
    }
  };
  var jx = l.version;
  if (jx !== "19.3.1")
    throw Error(
      o(
        527,
        jx,
        "19.3.1"
      )
    );
  ce.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = v(t), e = e !== null ? S(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var rC = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: te,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Gs = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Gs.isDisabled && Gs.supportsFiber)
      try {
        lr = Gs.inject(
          rC
        ), Jt = Gs;
      } catch {
      }
  }
  return Jr.createRoot = function(e, t) {
    if (!u(e)) throw Error(o(299));
    var i = !1, a = "", s = hh, c = vh, m = xh;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (s = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (m = t.onRecoverableError)), t = mx(
      e,
      1,
      !1,
      null,
      null,
      i,
      a,
      null,
      s,
      c,
      m,
      Ex
    ), e[Zl] = t.current, Fd(e), new gf(t);
  }, Jr.hydrateRoot = function(e, t, i) {
    if (!u(e)) throw Error(o(299));
    var a = !1, s = "", c = hh, m = vh, C = xh, T = null;
    return i != null && (i.unstable_strictMode === !0 && (a = !0), i.identifierPrefix !== void 0 && (s = i.identifierPrefix), i.onUncaughtError !== void 0 && (c = i.onUncaughtError), i.onCaughtError !== void 0 && (m = i.onCaughtError), i.onRecoverableError !== void 0 && (C = i.onRecoverableError), i.formState !== void 0 && (T = i.formState)), t = mx(
      e,
      1,
      !0,
      t,
      i ?? null,
      a,
      s,
      T,
      c,
      m,
      C,
      Ex
    ), t.context = hx(null), i = t.current, a = on(), a = Vc(a), s = Ui(a), s.callback = null, ki(i, s, a), i = a, t.current.lanes = i, rr(t, i), Yn(t), e[Zl] = t.current, Fd(e), new Fs(t);
  }, Jr.version = "19.3.1", Jr;
}
var Ux;
function vC() {
  if (Ux) return vf.exports;
  Ux = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), vf.exports = hC(), vf.exports;
}
var xC = vC();
const Gl = "praxis-control", hp = "code.control_resources.read", yC = "code.infrastructure.read", Ny = "code.repositories.read", bC = "code.repository_connections.manage", SC = "code.repository_bindings.manage", _C = "code.environments.read", CC = "code.environment_blueprints.manage", kx = "code.environments.manage", wC = "code.sessions.read", RC = "code.tool_policy.manage";
function EC(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Control host contract is invalid");
}
const My = [
  "pending",
  "starting",
  "ready",
  "stopping",
  "stopped",
  "sleeping",
  "unavailable",
  "failed",
  "deleting"
];
class Se extends Error {
  constructor(l, r, o) {
    super(r), this.status = l, this.code = r, this.retryAfterSeconds = o, this.name = "ApiFailure";
  }
}
const ql = "/api/control-management/v1", jC = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u, zy = /* @__PURE__ */ new Set(["provisioning", "ready", "stopping", "stopped", "failed"]), DC = new Set(My), vp = /* @__PURE__ */ new Set(["local_docker", "remote_docker", "kubernetes"]), vc = /* @__PURE__ */ new Set(["github", "gitlab", "gitea", "public"]), xc = /* @__PURE__ */ new Set(["read_only", "read_write"]), Iy = /* @__PURE__ */ new Set(["auto", "approve", "smart_approve"]), yc = /* @__PURE__ */ new Set(["true", "false"]), By = /* @__PURE__ */ new Set(["allow", "deny", "require_approval"]), Hy = /* @__PURE__ */ new Set(["deny", "require_approval"]), Py = /* @__PURE__ */ new Set(["external_coding_agent", "runtime_tool"]), Ly = /* @__PURE__ */ new Set(["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"]), rl = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/, TC = /* @__PURE__ */ new Set(["not_applicable", "online", "busy", "sleeping", "offline", "stale", "unknown"]), AC = /* @__PURE__ */ new Set(["runtime_gateway", "encrypted_relay"]), OC = /* @__PURE__ */ new Set(["ready", "waiting", "unavailable"]), NC = /* @__PURE__ */ new Set(["ready", "runtime_not_ready", "gateway_not_configured", "node_unregistered", "node_stale", "node_offline", "relay_unsupported"]);
async function Uy(n, l, r) {
  const o = await dl(n, `/runtimes?${Zy(l, "runtime")}`, r);
  return qC(await $t(o));
}
async function xp(n, l, r) {
  const o = await dl(n, `/workspaces?${Zy(l, "workspace")}`, r);
  return YC(await $t(o));
}
async function MC(n, l, r) {
  const o = await dl(n, `/infrastructure-status?${fw(l)}`, r);
  return $C(await $t(o));
}
async function ky(n, l, r) {
  const o = await dl(n, `/git-connections?${ow(l)}`, r);
  return XC(await $t(o));
}
async function Vy(n, l, r) {
  const o = await dl(n, `/repository-bindings?${sw(l)}`, r);
  return QC(await $t(o));
}
async function Fy(n, l, r) {
  const o = await dl(n, `/environment-blueprints?${cw(l)}`, r);
  return ZC(await $t(o));
}
async function zC(n, l, r) {
  const o = await dl(n, `/environments?${uw(l)}`, r);
  return KC(await $t(o));
}
async function IC(n, l, r) {
  const o = await dl(n, `/session-locator?${dw(l)}`, r);
  return JC(await $t(o));
}
async function BC(n, l, r, o) {
  const u = pw(l), f = await n.request({
    audience: Gl,
    path: `${ql}/git-connections`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        connection_id: u.connectionId,
        provider: u.provider,
        upstream_origin: u.upstreamOrigin,
        credential_secret_id: u.credentialSecretId,
        credential_grant_id: u.credentialGrantId,
        active: u.active
      })
    }
  });
  aw(await $t(f));
}
async function HC(n, l, r, o) {
  const u = gw(l), f = await n.request({
    audience: Gl,
    path: `${ql}/repository-bindings`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        repository_binding_id: u.repositoryBindingId,
        connection_id: u.connectionId,
        repository_path: u.repositoryPath,
        default_branch: u.defaultBranch,
        access: u.access,
        active: u.active
      })
    }
  });
  rw(await $t(f));
}
async function PC(n, l, r, o) {
  const u = mw(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environment-blueprints`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        blueprint_id: u.blueprintId,
        version: u.version,
        display_name: u.displayName,
        repository_binding_id: u.repositoryBindingId,
        execution_profile: u.executionProfile,
        workspace_disk_bytes: u.workspaceDiskBytes,
        coding_agent_provider: u.codingAgentProvider,
        coding_agent_mode: u.codingAgentMode,
        requested_model_id: u.requestedModelId
      })
    }
  });
  return Xy(await $t(f));
}
async function LC(n, l, r, o) {
  const u = hw(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environments`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        environment_id: u.environmentId,
        display_name: u.displayName,
        blueprint_id: u.blueprintId,
        blueprint_version: u.blueprintVersion
      })
    }
  });
  return Qy(await $t(f));
}
function Gy(n) {
  var o, u;
  const l = (u = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : u.bind(globalThis.crypto);
  if (!l) throw new Se(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `environment-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
function qy(n) {
  var o, u;
  const l = (u = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : u.bind(globalThis.crypto);
  if (!l) throw new Se(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `repository-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
async function UC(n, l) {
  const r = await n.request({ audience: Gl, path: `${ql}/tool-policy`, init: { method: "GET", headers: { Accept: "application/json" }, signal: l } }), o = Yy(await $t(r));
  return $y(r, o.revision), o;
}
async function kC(n, l, r, o, u) {
  if (!rl.test(l) || !rl.test(o)) throw new Se(400, "invalid_request");
  const f = GC(r), p = await n.request({
    audience: Gl,
    path: `${ql}/tool-policy`,
    init: {
      method: "POST",
      signal: u,
      headers: { Accept: "application/json", "Content-Type": "application/json", "If-Match": `"${l}"`, "Idempotency-Key": o },
      body: JSON.stringify({ default_action: f.defaultAction, rules: f.rules.map((h) => ({ rule_id: h.ruleId, origin: h.origin, capability: h.capability, ...h.provider ? { provider: h.provider } : {}, action: h.action })) })
    }
  }), g = Yy(await $t(p));
  return $y(p, g.revision), g;
}
function VC() {
  var r, o;
  const n = (o = (r = globalThis.crypto) == null ? void 0 : r.getRandomValues) == null ? void 0 : o.bind(globalThis.crypto);
  if (!n) throw new Se(503, "browser_crypto_unavailable");
  const l = n(new Uint8Array(16));
  return `tool-policy-${Array.from(l, (u) => u.toString(16).padStart(2, "0")).join("")}`;
}
function Yy(n) {
  (!Xt(n) || !zn(n, ["revision", "default_action", "rules", "updated_by", "updated_at_ms"]) || !rl.test(String(n.revision)) || !Hy.has(n.default_action) || !Array.isArray(n.rules) || n.rules.length > 256 || !rl.test(String(n.updated_by)) || !Rt(n.updated_at_ms)) && at();
  const l = n.rules.map(FC);
  return new Set(l.map((o) => o.ruleId)).size !== l.length && at(), { revision: n.revision, defaultAction: n.default_action, rules: l, updatedBy: n.updated_by, updatedAtMilliseconds: n.updated_at_ms };
}
function FC(n) {
  return (!Xt(n) || !Cp(n, ["rule_id", "origin", "capability", "action"], ["provider"]) || !rl.test(String(n.rule_id)) || !Py.has(n.origin) || !Ly.has(n.capability) || !By.has(n.action) || "provider" in n && !rl.test(String(n.provider))) && at(), { ruleId: n.rule_id, origin: n.origin, capability: n.capability, ...typeof n.provider == "string" ? { provider: n.provider } : {}, action: n.action };
}
function GC(n) {
  if (!n || !Hy.has(n.defaultAction) || !Array.isArray(n.rules) || n.rules.length > 256) throw new Se(400, "invalid_request");
  const l = /* @__PURE__ */ new Set(), r = n.rules.map((o) => {
    var f;
    const u = { ...o, ruleId: o.ruleId.trim(), provider: ((f = o.provider) == null ? void 0 : f.trim()) || void 0 };
    if (!rl.test(u.ruleId) || l.has(u.ruleId) || !Py.has(u.origin) || !Ly.has(u.capability) || !By.has(u.action) || u.provider !== void 0 && !rl.test(u.provider)) throw new Se(400, "invalid_request");
    return l.add(u.ruleId), u;
  });
  return { defaultAction: n.defaultAction, rules: r };
}
function $y(n, l) {
  n.headers.get("ETag") !== `"${l}"` && at();
}
function dl(n, l, r) {
  return n.request({
    audience: Gl,
    path: ql + l,
    init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
  });
}
function qC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(WC) };
}
function YC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(tw) };
}
function $C(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(ew) };
}
function XC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(nw) };
}
function QC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(iw) };
}
function ZC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(Xy) };
}
function KC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(Qy) };
}
function JC(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(lw) };
}
function fl(n) {
  return (!Xt(n) || !zn(n, ["items", "page", "page_size", "total"]) || !Array.isArray(n.items) || n.items.length > 100 || !wt(n.page) || !wt(n.page_size) || n.page_size > 100 || !Wy(n.total) || n.items.length > n.page_size || n.page > 1e5) && at(), { items: n.items, page: n.page, pageSize: n.page_size, total: n.total };
}
function WC(n) {
  Xt(n) || at(), (!Cp(n, ["runtime_id", "user_id", "execution_profile", "driver", "image_reference", "image_digest", "cpu_count", "memory_bytes", "volume_bytes", "pid_limit", "idle_timeout_ms", "read_only_root_fs", "security_profile_revision", "network_policy_revision", "fencing_revision", "state", "created_at_ms", "updated_at_ms"], ["observed_at_ms"]) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || !vp.has(n.driver) || !yp(n.image_reference, 512) || !Si(n.image_digest) || !wt(n.cpu_count) || n.cpu_count > 64 || !wt(n.memory_bytes) || !wt(n.volume_bytes) || !wt(n.pid_limit) || n.pid_limit > 32768 || !wt(n.idle_timeout_ms) || typeof n.read_only_root_fs != "boolean" || !je(n.security_profile_revision) || !je(n.network_policy_revision) || !wt(n.fencing_revision) || !zy.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || "observed_at_ms" in n && (!Rt(n.observed_at_ms) || n.observed_at_ms < n.created_at_ms)) && at();
  const o = n.driver;
  return n.state === "ready" && !("observed_at_ms" in n) && at(), {
    runtimeId: n.runtime_id,
    userId: n.user_id,
    executionProfile: n.execution_profile,
    driver: o,
    imageReference: n.image_reference,
    imageDigest: n.image_digest,
    cpuCount: n.cpu_count,
    memoryBytes: n.memory_bytes,
    volumeBytes: n.volume_bytes,
    pidLimit: n.pid_limit,
    idleTimeoutMilliseconds: n.idle_timeout_ms,
    readOnlyRootFS: n.read_only_root_fs,
    securityProfileRevision: n.security_profile_revision,
    networkPolicyRevision: n.network_policy_revision,
    fencingRevision: n.fencing_revision,
    state: n.state,
    ...typeof n.observed_at_ms == "number" ? { observedAtMilliseconds: n.observed_at_ms } : {},
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function ew(n) {
  const l = ["runtime_id", "user_id", "execution_profile", "driver", "runtime_state", "node_state", "connection_mode", "readiness", "reason", "updated_at_ms"];
  (!Xt(n) || !Cp(n, l, ["node_last_seen_at_ms"]) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || !vp.has(n.driver) || !zy.has(n.runtime_state) || !TC.has(n.node_state) || !AC.has(n.connection_mode) || !OC.has(n.readiness) || !NC.has(n.reason) || !Rt(n.updated_at_ms) || "node_last_seen_at_ms" in n && !Rt(n.node_last_seen_at_ms)) && at();
  const r = n.driver, o = n.node_state;
  return r === "remote_docker" ? (n.connection_mode !== "encrypted_relay" || o === "not_applicable" || o === "unknown" != !("node_last_seen_at_ms" in n)) && at() : (n.connection_mode !== "runtime_gateway" || o !== "not_applicable" || "node_last_seen_at_ms" in n) && at(), (n.readiness === "ready" ? n.reason !== "ready" : n.readiness === "waiting" ? n.reason !== "runtime_not_ready" : n.reason === "ready" || n.reason === "runtime_not_ready") && at(), {
    runtimeId: n.runtime_id,
    userId: n.user_id,
    executionProfile: n.execution_profile,
    driver: r,
    runtimeState: n.runtime_state,
    nodeState: o,
    ...typeof n.node_last_seen_at_ms == "number" ? { nodeLastSeenAtMilliseconds: n.node_last_seen_at_ms } : {},
    connectionMode: n.connection_mode,
    readiness: n.readiness,
    reason: n.reason,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function tw(n) {
  const l = ["workspace_id", "runtime_id", "user_id", "execution_profile", "relative_path", "state", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !je(n.workspace_id) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || n.relative_path !== `/workspaces/${n.workspace_id}` || !DC.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && at(), {
    workspaceId: n.workspace_id,
    runtimeId: n.runtime_id,
    userId: n.user_id,
    executionProfile: n.execution_profile,
    relativePath: n.relative_path,
    state: n.state,
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function nw(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !je(n.connection_id) || !vc.has(n.provider) || !_p(n.upstream_origin) || typeof n.credential_configured != "boolean" || !Si(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.credential_configured === (n.provider === "public")) && at(), {
    connectionId: n.connection_id,
    provider: n.provider,
    upstreamOrigin: n.upstream_origin,
    credentialConfigured: n.credential_configured,
    revision: n.revision,
    active: n.active,
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function iw(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !je(n.repository_binding_id) || !je(n.connection_id) || !Sp(n.repository_path) || !bp(n.default_branch, 255) || !xc.has(n.access) || !Si(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && at(), {
    repositoryBindingId: n.repository_binding_id,
    connectionId: n.connection_id,
    repositoryPath: n.repository_path,
    defaultBranch: n.default_branch,
    access: n.access,
    revision: n.revision,
    active: n.active,
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function Xy(n) {
  const l = [
    "blueprint_id",
    "version",
    "display_name",
    "repository_binding_id",
    "repository_binding_revision",
    "execution_profile",
    "workspace_disk_bytes",
    "coding_agent_provider",
    "coding_agent_mode",
    "requested_model_id",
    "revision",
    "active",
    "created_by_user_id",
    "created_at_ms",
    "updated_at_ms"
  ];
  return (!Xt(n) || !zn(n, l) || !je(n.blueprint_id) || !wt(n.version) || !so(n.display_name, 128) || !je(n.repository_binding_id) || !Si(n.repository_binding_revision) || !je(n.execution_profile) || !wt(n.workspace_disk_bytes) || !je(n.coding_agent_provider) || !Iy.has(n.coding_agent_mode) || !Jy(n.requested_model_id, 256) || !Si(n.revision) || typeof n.active != "boolean" || !je(n.created_by_user_id) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && at(), {
    blueprintId: n.blueprint_id,
    version: n.version,
    displayName: n.display_name,
    repositoryBindingId: n.repository_binding_id,
    repositoryBindingRevision: n.repository_binding_revision,
    executionProfile: n.execution_profile,
    workspaceDiskBytes: n.workspace_disk_bytes,
    codingAgentProvider: n.coding_agent_provider,
    codingAgentMode: n.coding_agent_mode,
    requestedModelId: n.requested_model_id,
    revision: n.revision,
    active: n.active,
    createdByUserId: n.created_by_user_id,
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function Qy(n) {
  const l = [
    "environment_id",
    "owner_user_id",
    "display_name",
    "blueprint_id",
    "blueprint_version",
    "blueprint_revision",
    "revision",
    "active",
    "created_at_ms",
    "updated_at_ms"
  ];
  return (!Xt(n) || !zn(n, l) || !je(n.environment_id) || !je(n.owner_user_id) || !so(n.display_name, 128) || !je(n.blueprint_id) || !wt(n.blueprint_version) || !Si(n.blueprint_revision) || !Si(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && at(), {
    environmentId: n.environment_id,
    ownerUserId: n.owner_user_id,
    displayName: n.display_name,
    blueprintId: n.blueprint_id,
    blueprintVersion: n.blueprint_version,
    blueprintRevision: n.blueprint_revision,
    revision: n.revision,
    active: n.active,
    createdAtMilliseconds: n.created_at_ms,
    updatedAtMilliseconds: n.updated_at_ms
  };
}
function lw(n) {
  const l = ["session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms"];
  return (!Xt(n) || !zn(n, l) || !je(n.session_id) || !je(n.workspace_id) || !je(n.user_id) || !Rt(n.first_observed_at_ms) || !Rt(n.last_observed_at_ms) || n.last_observed_at_ms < n.first_observed_at_ms) && at(), {
    sessionId: n.session_id,
    workspaceId: n.workspace_id,
    userId: n.user_id,
    firstObservedAtMilliseconds: n.first_observed_at_ms,
    lastObservedAtMilliseconds: n.last_observed_at_ms
  };
}
function aw(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active"];
  (!Xt(n) || !zn(n, l) || !je(n.connection_id) || !vc.has(n.provider) || !_p(n.upstream_origin) || typeof n.credential_configured != "boolean" || !Si(n.revision) || typeof n.active != "boolean" || n.credential_configured === (n.provider === "public")) && at();
}
function rw(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active"];
  (!Xt(n) || !zn(n, l) || !je(n.repository_binding_id) || !je(n.connection_id) || !Sp(n.repository_path) || !bp(n.default_branch, 255) || !xc.has(n.access) || !Si(n.revision) || typeof n.active != "boolean") && at();
}
function Zy(n, l) {
  if (!wt(n.page) || n.page > 1e5 || !wt(n.pageSize) || n.pageSize > 100 || !["updated_at", "created_at", "state", "user_id"].includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new Se(400, "invalid_request");
  const r = new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
  if (l === "runtime" && n.runtimeId || l === "workspace" && n.driver) throw new Se(400, "invalid_request");
  return n.state && r.set("state", n.state), l === "runtime" && n.driver && r.set("driver", n.driver), l === "workspace" && n.runtimeId && (un(n.runtimeId), r.set("runtime_id", n.runtimeId)), n.userId && (un(n.userId), r.set("user_id", n.userId)), n.executionProfile && (un(n.executionProfile), r.set("execution_profile", n.executionProfile)), r.toString();
}
function ow(n) {
  const l = $a(n, ["updated_at", "created_at", "connection_id", "provider"]);
  if (n.provider) {
    if (!vc.has(n.provider)) throw new Se(400, "invalid_request");
    l.set("provider", n.provider);
  }
  if (n.active) {
    if (!yc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function sw(n) {
  const l = $a(n, ["updated_at", "created_at", "repository_binding_id", "repository_path", "access"]);
  if (n.connectionId && (un(n.connectionId), l.set("connection_id", n.connectionId)), n.access) {
    if (!xc.has(n.access)) throw new Se(400, "invalid_request");
    l.set("access", n.access);
  }
  if (n.active) {
    if (!yc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function cw(n) {
  const l = $a(n, ["updated_at", "created_at", "blueprint_id", "display_name", "execution_profile"]);
  if (n.executionProfile && (un(n.executionProfile), l.set("execution_profile", n.executionProfile)), n.codingAgentProvider && (un(n.codingAgentProvider), l.set("coding_agent_provider", n.codingAgentProvider)), n.active) {
    if (!yc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function uw(n) {
  const l = $a(n, ["updated_at", "created_at", "environment_id", "display_name", "owner_user_id"]);
  if (n.ownerUserId && (un(n.ownerUserId), l.set("owner_user_id", n.ownerUserId)), n.blueprintId && (un(n.blueprintId), l.set("blueprint_id", n.blueprintId)), n.active) {
    if (!yc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function dw(n) {
  const l = $a(n, ["last_observed_at", "first_observed_at", "user_id"]);
  return n.sessionId && (un(n.sessionId), l.set("session_id", n.sessionId)), n.workspaceId && (un(n.workspaceId), l.set("workspace_id", n.workspaceId)), n.userId && (un(n.userId), l.set("user_id", n.userId)), l.toString();
}
function fw(n) {
  const l = $a(n, ["updated_at", "state", "user_id"]);
  if (n.driver) {
    if (!vp.has(n.driver)) throw new Se(400, "invalid_request");
    l.set("driver", n.driver);
  }
  return n.userId && (un(n.userId), l.set("user_id", n.userId)), n.executionProfile && (un(n.executionProfile), l.set("execution_profile", n.executionProfile)), l.toString();
}
function $a(n, l) {
  if (!wt(n.page) || n.page > 1e5 || !wt(n.pageSize) || n.pageSize > 100 || !l.includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new Se(400, "invalid_request");
  return new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
}
function pw(n) {
  const l = {
    ...n,
    connectionId: n.connectionId.trim(),
    upstreamOrigin: n.upstreamOrigin.trim(),
    credentialSecretId: n.credentialSecretId.trim(),
    credentialGrantId: n.credentialGrantId.trim()
  };
  if (!je(l.connectionId) || !vc.has(l.provider) || !_p(l.upstreamOrigin) || typeof l.active != "boolean" || l.provider === "public" && (l.credentialSecretId !== "" || l.credentialGrantId !== "") || l.provider !== "public" && (!je(l.credentialSecretId) || !je(l.credentialGrantId))) throw new Se(400, "invalid_request");
  return l;
}
function gw(n) {
  const l = {
    ...n,
    repositoryBindingId: n.repositoryBindingId.trim(),
    connectionId: n.connectionId.trim(),
    repositoryPath: n.repositoryPath.trim().replace(/^\/+|\/+$/g, ""),
    defaultBranch: n.defaultBranch.trim()
  };
  if (!je(l.repositoryBindingId) || !je(l.connectionId) || !Sp(l.repositoryPath) || !bp(l.defaultBranch, 255) || !xc.has(l.access) || typeof l.active != "boolean") throw new Se(400, "invalid_request");
  return l;
}
function mw(n) {
  const l = {
    ...n,
    blueprintId: n.blueprintId.trim(),
    displayName: n.displayName.trim(),
    repositoryBindingId: n.repositoryBindingId.trim(),
    executionProfile: n.executionProfile.trim(),
    codingAgentProvider: n.codingAgentProvider.trim(),
    requestedModelId: n.requestedModelId.trim()
  };
  if (!je(l.blueprintId) || !wt(l.version) || !so(l.displayName, 128) || !je(l.repositoryBindingId) || !je(l.executionProfile) || !wt(l.workspaceDiskBytes) || l.workspaceDiskBytes > 4 * 1024 ** 4 || !je(l.codingAgentProvider) || !Iy.has(l.codingAgentMode) || !Jy(l.requestedModelId, 256)) throw new Se(400, "invalid_request");
  return l;
}
function hw(n) {
  const l = {
    ...n,
    environmentId: n.environmentId.trim(),
    displayName: n.displayName.trim(),
    blueprintId: n.blueprintId.trim()
  };
  if (!je(l.environmentId) || !so(l.displayName, 128) || !je(l.blueprintId) || !wt(l.blueprintVersion)) throw new Se(400, "invalid_request");
  return l;
}
async function $t(n) {
  var r, o;
  if (!n.ok) throw await vw(n);
  ((o = (r = n.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) !== "application/json" && at();
  const l = await Ky(n, 256 * 1024);
  try {
    return JSON.parse(l);
  } catch {
    at();
  }
}
async function vw(n) {
  let l = "request_failed";
  try {
    const o = JSON.parse(await Ky(n, 8192));
    Xt(o) && zn(o, ["error"]) && xw(o.error) && (l = o.error);
  } catch {
  }
  const r = Number(n.headers.get("Retry-After"));
  return new Se(n.status, l, Number.isFinite(r) && r > 0 ? Math.min(r, 3600) : void 0);
}
async function Ky(n, l) {
  const r = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(r) && r > l) throw new Se(502, "response_too_large");
  if (!n.body) return "";
  const o = n.body.getReader(), u = new TextDecoder();
  let f = 0, p = "";
  for (; ; ) {
    const { done: g, value: h } = await o.read();
    if (g) break;
    if (f += h.byteLength, f > l)
      throw await o.cancel(), new Se(502, "response_too_large");
    p += u.decode(h, { stream: !0 });
  }
  return p + u.decode();
}
function un(n) {
  if (!je(n)) throw new Se(400, "invalid_request");
}
function je(n) {
  return typeof n == "string" && jC.test(n);
}
function yp(n, l) {
  return typeof n == "string" && n.length > 0 && n.length <= l && !/[\u0000-\u001f\u007f]/.test(n);
}
function bp(n, l) {
  return n === "" || yp(n, l);
}
function so(n, l) {
  return yp(n, l) && !/[<>]/.test(n);
}
function Jy(n, l) {
  return n === "" || so(n, l);
}
function Sp(n) {
  return typeof n == "string" && n.length > 0 && n.length <= 512 && /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(n) && !n.split("/").includes("..");
}
function _p(n) {
  if (typeof n != "string" || n.length > 1024 || !/^https:\/\/[^/?#]+$/.test(n)) return !1;
  try {
    const l = new URL(n);
    return l.protocol === "https:" && l.username === "" && l.password === "" && l.pathname === "/" && l.search === "" && l.hash === "";
  } catch {
    return !1;
  }
}
function Si(n) {
  return typeof n == "string" && /^sha256:[0-9a-f]{64}$/.test(n);
}
function Rt(n) {
  return Wy(n) && n >= 9466848e5 && n <= 41024448e5;
}
function wt(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Wy(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function xw(n) {
  return typeof n == "string" && /^[a-z][a-z0-9_]{0,63}$/.test(n);
}
function Xt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function zn(n, l) {
  const r = Object.keys(n).sort(), o = [...l].sort();
  return r.length === o.length && r.every((u, f) => u === o[f]);
}
function Cp(n, l, r) {
  const o = Object.keys(n);
  return l.every((u) => o.includes(u)) && o.every((u) => l.includes(u) || r.includes(u));
}
function at() {
  throw new Se(502, "invalid_response");
}
const co = { pageSize: 100, sort: "updated_at", direction: "desc" };
async function uo(n, l) {
  const r = [];
  for (let o = 1; ; o++) {
    l.throwIfAborted();
    const u = await n(o);
    if (r.push(...u.items), r.length >= u.total || !u.items.length) return r;
  }
}
async function yw(n, l, r) {
  return (await uo((u) => xp(n, { ...co, page: u, userId: r || void 0 }, l), l)).map((u) => ({ value: u.workspaceId, label: u.workspaceId, detail: u.relativePath + " · " + u.userId }));
}
async function eb(n, l, r) {
  return (await uo((u) => ky(n, { ...co, page: u, active: r ? "true" : void 0 }, l), l)).filter((u) => !r || u.active).map((u) => ({
    value: u.connectionId,
    label: u.connectionId,
    detail: u.provider + " · " + u.upstreamOrigin
  }));
}
async function bw(n, l) {
  return (await uo((o) => Vy(n, { ...co, page: o, active: "true" }, l), l)).filter((o) => o.active).map((o) => ({
    value: o.repositoryBindingId,
    label: o.repositoryPath,
    detail: o.connectionId + " · " + o.defaultBranch + " · " + o.repositoryBindingId
  }));
}
function tb(n, l) {
  return uo((r) => Fy(n, { ...co, page: r, active: "true" }, l), l);
}
async function wp(n, l) {
  if (!n.hasCapability(hp)) return [];
  const r = await uo((o) => Uy(n, { ...co, page: o }, l), l);
  return cc(r.map((o) => o.executionProfile));
}
function cc(n) {
  return [...new Set(n.filter(Boolean))].map((l) => ({ value: l, label: l }));
}
var b = mp();
const uc = /* @__PURE__ */ cC(b), pl = /* @__PURE__ */ sC({
  __proto__: null,
  default: uc
}, [b]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Sw = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), nb = (...n) => n.filter((l, r, o) => !!l && l.trim() !== "" && o.indexOf(l) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var _w = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Cw = b.forwardRef(
  ({
    color: n = "currentColor",
    size: l = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: o,
    className: u = "",
    children: f,
    iconNode: p,
    ...g
  }, h) => b.createElement(
    "svg",
    {
      ref: h,
      ..._w,
      width: l,
      height: l,
      stroke: n,
      strokeWidth: o ? Number(r) * 24 / Number(l) : r,
      className: nb("lucide", u),
      ...g
    },
    [
      ...p.map(([v, S]) => b.createElement(v, S)),
      ...Array.isArray(f) ? f : [f]
    ]
  )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Rn = (n, l) => {
  const r = b.forwardRef(
    ({ className: o, ...u }, f) => b.createElement(Cw, {
      ref: f,
      iconNode: l,
      className: nb(`lucide-${Sw(n)}`, o),
      ...u
    })
  );
  return r.displayName = `${n}`, r;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ib = Rn("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ww = Rn("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ri = Rn("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Rw = Rn("Ellipsis", [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ew = Rn("PanelRightClose", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }],
  ["path", { d: "m8 9 3 3-3 3", key: "12hl5m" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const bc = Rn("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Xa = Rn("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const jw = Rn("SearchX", [
  ["path", { d: "m13.5 8.5-5 5", key: "1cs55j" }],
  ["path", { d: "m8.5 8.5 5 5", key: "a8mexj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Dw = Rn("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tw = Rn("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const lb = Rn("TriangleAlert", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Aw = Rn("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function Qa({ title: n, description: l, help: r, scope: o }) {
  const u = [l, o].filter(Boolean).join(`

`);
  return /* @__PURE__ */ d.jsx("div", { className: "pc-intro", children: /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
    /* @__PURE__ */ d.jsx("h1", { children: n }),
    u ? /* @__PURE__ */ d.jsx("praxis-tip", { label: n || r, text: u }) : null
  ] }) });
}
function Za({ children: n }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-state pc-empty", role: "status", children: [
    /* @__PURE__ */ d.jsx(jw, { size: 24, strokeWidth: 1.6, "aria-hidden": "true" }),
    /* @__PURE__ */ d.jsx("p", { children: n })
  ] });
}
/**
   * table-core
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function ll(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function dn(n, l) {
  return (r) => {
    l.setState((o) => ({
      ...o,
      [n]: ll(r, o[n])
    }));
  };
}
function Sc(n) {
  return n instanceof Function;
}
function Ow(n) {
  return Array.isArray(n) && n.every((l) => typeof l == "number");
}
function Nw(n, l) {
  const r = [], o = (u) => {
    u.forEach((f) => {
      r.push(f);
      const p = l(f);
      p != null && p.length && o(p);
    });
  };
  return o(n), r;
}
function xe(n, l, r) {
  let o = [], u;
  return (f) => {
    let p;
    r.key && r.debug && (p = Date.now());
    const g = n(f);
    if (!(g.length !== o.length || g.some((S, x) => o[x] !== S)))
      return u;
    o = g;
    let v;
    if (r.key && r.debug && (v = Date.now()), u = l(...g), r == null || r.onChange == null || r.onChange(u), r.key && r.debug && r != null && r.debug()) {
      const S = Math.round((Date.now() - p) * 100) / 100, x = Math.round((Date.now() - v) * 100) / 100, y = x / 16, _ = (E, w) => {
        for (E = String(E); E.length < w; )
          E = " " + E;
        return E;
      };
      console.info(`%c⏱ ${_(x, 5)} /${_(S, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * y, 120))}deg 100% 31%);`, r == null ? void 0 : r.key);
    }
    return u;
  };
}
function ye(n, l, r, o) {
  return {
    debug: () => {
      var u;
      return (u = n == null ? void 0 : n.debugAll) != null ? u : n[l];
    },
    key: !1,
    onChange: o
  };
}
function Mw(n, l, r, o) {
  const u = () => {
    var p;
    return (p = f.getValue()) != null ? p : n.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${r.id}`,
    row: l,
    column: r,
    getValue: () => l.getValue(o),
    renderValue: u,
    getContext: xe(() => [n, r, l, f], (p, g, h, v) => ({
      table: p,
      column: g,
      row: h,
      cell: v,
      getValue: v.getValue,
      renderValue: v.renderValue
    }), ye(n.options, "debugCells"))
  };
  return n._features.forEach((p) => {
    p.createCell == null || p.createCell(f, r, l, n);
  }, {}), f;
}
function zw(n, l, r, o) {
  var u, f;
  const g = {
    ...n._getDefaultColumnDef(),
    ...l
  }, h = g.accessorKey;
  let v = (u = (f = g.id) != null ? f : h ? typeof String.prototype.replaceAll == "function" ? h.replaceAll(".", "_") : h.replace(/\./g, "_") : void 0) != null ? u : typeof g.header == "string" ? g.header : void 0, S;
  if (g.accessorFn ? S = g.accessorFn : h && (h.includes(".") ? S = (y) => {
    let _ = y;
    for (const w of h.split(".")) {
      var E;
      _ = (E = _) == null ? void 0 : E[w];
    }
    return _;
  } : S = (y) => y[g.accessorKey]), !v)
    throw new Error();
  let x = {
    id: `${String(v)}`,
    accessorFn: S,
    parent: o,
    depth: r,
    columnDef: g,
    columns: [],
    getFlatColumns: xe(() => [!0], () => {
      var y;
      return [x, ...(y = x.columns) == null ? void 0 : y.flatMap((_) => _.getFlatColumns())];
    }, ye(n.options, "debugColumns")),
    getLeafColumns: xe(() => [n._getOrderColumnsFn()], (y) => {
      var _;
      if ((_ = x.columns) != null && _.length) {
        let E = x.columns.flatMap((w) => w.getLeafColumns());
        return y(E);
      }
      return [x];
    }, ye(n.options, "debugColumns"))
  };
  for (const y of n._features)
    y.createColumn == null || y.createColumn(x, n);
  return x;
}
const It = "debugHeaders";
function Vx(n, l, r) {
  var o;
  let f = {
    id: (o = r.id) != null ? o : l.id,
    column: l,
    index: r.index,
    isPlaceholder: !!r.isPlaceholder,
    placeholderId: r.placeholderId,
    depth: r.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const p = [], g = (h) => {
        h.subHeaders && h.subHeaders.length && h.subHeaders.map(g), p.push(h);
      };
      return g(f), p;
    },
    getContext: () => ({
      table: n,
      header: f,
      column: l
    })
  };
  return n._features.forEach((p) => {
    p.createHeader == null || p.createHeader(f, n);
  }), f;
}
const Iw = {
  createTable: (n) => {
    n.getHeaderGroups = xe(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, u) => {
      var f, p;
      const g = (f = o == null ? void 0 : o.map((x) => r.find((y) => y.id === x)).filter(Boolean)) != null ? f : [], h = (p = u == null ? void 0 : u.map((x) => r.find((y) => y.id === x)).filter(Boolean)) != null ? p : [], v = r.filter((x) => !(o != null && o.includes(x.id)) && !(u != null && u.includes(x.id)));
      return qs(l, [...g, ...v, ...h], n);
    }, ye(n.options, It)), n.getCenterHeaderGroups = xe(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, u) => (r = r.filter((f) => !(o != null && o.includes(f.id)) && !(u != null && u.includes(f.id))), qs(l, r, n, "center")), ye(n.options, It)), n.getLeftHeaderGroups = xe(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (l, r, o) => {
      var u;
      const f = (u = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? u : [];
      return qs(l, f, n, "left");
    }, ye(n.options, It)), n.getRightHeaderGroups = xe(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (l, r, o) => {
      var u;
      const f = (u = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? u : [];
      return qs(l, f, n, "right");
    }, ye(n.options, It)), n.getFooterGroups = xe(() => [n.getHeaderGroups()], (l) => [...l].reverse(), ye(n.options, It)), n.getLeftFooterGroups = xe(() => [n.getLeftHeaderGroups()], (l) => [...l].reverse(), ye(n.options, It)), n.getCenterFooterGroups = xe(() => [n.getCenterHeaderGroups()], (l) => [...l].reverse(), ye(n.options, It)), n.getRightFooterGroups = xe(() => [n.getRightHeaderGroups()], (l) => [...l].reverse(), ye(n.options, It)), n.getFlatHeaders = xe(() => [n.getHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, It)), n.getLeftFlatHeaders = xe(() => [n.getLeftHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, It)), n.getCenterFlatHeaders = xe(() => [n.getCenterHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, It)), n.getRightFlatHeaders = xe(() => [n.getRightHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, It)), n.getCenterLeafHeaders = xe(() => [n.getCenterFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, It)), n.getLeftLeafHeaders = xe(() => [n.getLeftFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, It)), n.getRightLeafHeaders = xe(() => [n.getRightFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, It)), n.getLeafHeaders = xe(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (l, r, o) => {
      var u, f, p, g, h, v;
      return [...(u = (f = l[0]) == null ? void 0 : f.headers) != null ? u : [], ...(p = (g = r[0]) == null ? void 0 : g.headers) != null ? p : [], ...(h = (v = o[0]) == null ? void 0 : v.headers) != null ? h : []].map((S) => S.getLeafHeaders()).flat();
    }, ye(n.options, It));
  }
};
function qs(n, l, r, o) {
  var u, f;
  let p = 0;
  const g = function(y, _) {
    _ === void 0 && (_ = 1), p = Math.max(p, _), y.filter((E) => E.getIsVisible()).forEach((E) => {
      var w;
      (w = E.columns) != null && w.length && g(E.columns, _ + 1);
    }, 0);
  };
  g(n);
  let h = [];
  const v = (y, _) => {
    const E = {
      depth: _,
      id: [o, `${_}`].filter(Boolean).join("_"),
      headers: []
    }, w = [];
    y.forEach((R) => {
      const j = [...w].reverse()[0], A = R.column.depth === E.depth;
      let D, N = !1;
      if (A && R.column.parent ? D = R.column.parent : (D = R.column, N = !0), j && (j == null ? void 0 : j.column) === D)
        j.subHeaders.push(R);
      else {
        const M = Vx(r, D, {
          id: [o, _, D.id, R == null ? void 0 : R.id].filter(Boolean).join("_"),
          isPlaceholder: N,
          placeholderId: N ? `${w.filter((H) => H.column === D).length}` : void 0,
          depth: _,
          index: w.length
        });
        M.subHeaders.push(R), w.push(M);
      }
      E.headers.push(R), R.headerGroup = E;
    }), h.push(E), _ > 0 && v(w, _ - 1);
  }, S = l.map((y, _) => Vx(r, y, {
    depth: p,
    index: _
  }));
  v(S, p - 1), h.reverse();
  const x = (y) => y.filter((E) => E.column.getIsVisible()).map((E) => {
    let w = 0, R = 0, j = [0];
    E.subHeaders && E.subHeaders.length ? (j = [], x(E.subHeaders).forEach((D) => {
      let {
        colSpan: N,
        rowSpan: M
      } = D;
      w += N, j.push(M);
    })) : w = 1;
    const A = Math.min(...j);
    return R = R + A, E.colSpan = w, E.rowSpan = R, {
      colSpan: w,
      rowSpan: R
    };
  });
  return x((u = (f = h[0]) == null ? void 0 : f.headers) != null ? u : []), h;
}
const Bw = (n, l, r, o, u, f, p) => {
  let g = {
    id: l,
    index: o,
    original: r,
    depth: u,
    parentId: p,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (h) => {
      if (g._valuesCache.hasOwnProperty(h))
        return g._valuesCache[h];
      const v = n.getColumn(h);
      if (v != null && v.accessorFn)
        return g._valuesCache[h] = v.accessorFn(g.original, o), g._valuesCache[h];
    },
    getUniqueValues: (h) => {
      if (g._uniqueValuesCache.hasOwnProperty(h))
        return g._uniqueValuesCache[h];
      const v = n.getColumn(h);
      if (v != null && v.accessorFn)
        return v.columnDef.getUniqueValues ? (g._uniqueValuesCache[h] = v.columnDef.getUniqueValues(g.original, o), g._uniqueValuesCache[h]) : (g._uniqueValuesCache[h] = [g.getValue(h)], g._uniqueValuesCache[h]);
    },
    renderValue: (h) => {
      var v;
      return (v = g.getValue(h)) != null ? v : n.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => Nw(g.subRows, (h) => h.subRows),
    getParentRow: () => g.parentId ? n.getRow(g.parentId, !0) : void 0,
    getParentRows: () => {
      let h = [], v = g;
      for (; ; ) {
        const S = v.getParentRow();
        if (!S) break;
        h.push(S), v = S;
      }
      return h.reverse();
    },
    getAllCells: xe(() => [n.getAllLeafColumns()], (h) => h.map((v) => Mw(n, g, v, v.id)), ye(n.options, "debugRows")),
    _getAllCellsByColumnId: xe(() => [g.getAllCells()], (h) => h.reduce((v, S) => (v[S.column.id] = S, v), {}), ye(n.options, "debugRows"))
  };
  for (let h = 0; h < n._features.length; h++) {
    const v = n._features[h];
    v == null || v.createRow == null || v.createRow(g, n);
  }
  return g;
}, Hw = {
  createColumn: (n, l) => {
    n._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : l.getPreFilteredRowModel(), n._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, ab = (n, l, r) => {
  var o, u;
  const f = r == null || (o = r.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((u = n.getValue(l)) == null || (u = u.toString()) == null || (u = u.toLowerCase()) == null) && u.includes(f));
};
ab.autoRemove = (n) => Mn(n);
const rb = (n, l, r) => {
  var o;
  return !!(!((o = n.getValue(l)) == null || (o = o.toString()) == null) && o.includes(r));
};
rb.autoRemove = (n) => Mn(n);
const ob = (n, l, r) => {
  var o;
  return ((o = n.getValue(l)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (r == null ? void 0 : r.toLowerCase());
};
ob.autoRemove = (n) => Mn(n);
const sb = (n, l, r) => {
  var o;
  return (o = n.getValue(l)) == null ? void 0 : o.includes(r);
};
sb.autoRemove = (n) => Mn(n);
const cb = (n, l, r) => !r.some((o) => {
  var u;
  return !((u = n.getValue(l)) != null && u.includes(o));
});
cb.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const ub = (n, l, r) => r.some((o) => {
  var u;
  return (u = n.getValue(l)) == null ? void 0 : u.includes(o);
});
ub.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const db = (n, l, r) => n.getValue(l) === r;
db.autoRemove = (n) => Mn(n);
const fb = (n, l, r) => n.getValue(l) == r;
fb.autoRemove = (n) => Mn(n);
const Rp = (n, l, r) => {
  let [o, u] = r;
  const f = n.getValue(l);
  return f >= o && f <= u;
};
Rp.resolveFilterValue = (n) => {
  let [l, r] = n, o = typeof l != "number" ? parseFloat(l) : l, u = typeof r != "number" ? parseFloat(r) : r, f = l === null || Number.isNaN(o) ? -1 / 0 : o, p = r === null || Number.isNaN(u) ? 1 / 0 : u;
  if (f > p) {
    const g = f;
    f = p, p = g;
  }
  return [f, p];
};
Rp.autoRemove = (n) => Mn(n) || Mn(n[0]) && Mn(n[1]);
const vi = {
  includesString: ab,
  includesStringSensitive: rb,
  equalsString: ob,
  arrIncludes: sb,
  arrIncludesAll: cb,
  arrIncludesSome: ub,
  equals: db,
  weakEquals: fb,
  inNumberRange: Rp
};
function Mn(n) {
  return n == null || n === "";
}
const Pw = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (n) => ({
    columnFilters: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnFiltersChange: dn("columnFilters", n),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (n, l) => {
    n.getAutoFilterFn = () => {
      const r = l.getCoreRowModel().flatRows[0], o = r == null ? void 0 : r.getValue(n.id);
      return typeof o == "string" ? vi.includesString : typeof o == "number" ? vi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? vi.equals : Array.isArray(o) ? vi.arrIncludes : vi.weakEquals;
    }, n.getFilterFn = () => {
      var r, o;
      return Sc(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (r = (o = l.options.filterFns) == null ? void 0 : o[n.columnDef.filterFn]) != null ? r : vi[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var r, o, u;
      return ((r = n.columnDef.enableColumnFilter) != null ? r : !0) && ((o = l.options.enableColumnFilters) != null ? o : !0) && ((u = l.options.enableFilters) != null ? u : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var r;
      return (r = l.getState().columnFilters) == null || (r = r.find((o) => o.id === n.id)) == null ? void 0 : r.value;
    }, n.getFilterIndex = () => {
      var r, o;
      return (r = (o = l.getState().columnFilters) == null ? void 0 : o.findIndex((u) => u.id === n.id)) != null ? r : -1;
    }, n.setFilterValue = (r) => {
      l.setColumnFilters((o) => {
        const u = n.getFilterFn(), f = o == null ? void 0 : o.find((S) => S.id === n.id), p = ll(r, f ? f.value : void 0);
        if (Fx(u, p, n)) {
          var g;
          return (g = o == null ? void 0 : o.filter((S) => S.id !== n.id)) != null ? g : [];
        }
        const h = {
          id: n.id,
          value: p
        };
        if (f) {
          var v;
          return (v = o == null ? void 0 : o.map((S) => S.id === n.id ? h : S)) != null ? v : [];
        }
        return o != null && o.length ? [...o, h] : [h];
      });
    };
  },
  createRow: (n, l) => {
    n.columnFilters = {}, n.columnFiltersMeta = {};
  },
  createTable: (n) => {
    n.setColumnFilters = (l) => {
      const r = n.getAllLeafColumns(), o = (u) => {
        var f;
        return (f = ll(l, u)) == null ? void 0 : f.filter((p) => {
          const g = r.find((h) => h.id === p.id);
          if (g) {
            const h = g.getFilterFn();
            if (Fx(h, p.value, g))
              return !1;
          }
          return !0;
        });
      };
      n.options.onColumnFiltersChange == null || n.options.onColumnFiltersChange(o);
    }, n.resetColumnFilters = (l) => {
      var r, o;
      n.setColumnFilters(l ? [] : (r = (o = n.initialState) == null ? void 0 : o.columnFilters) != null ? r : []);
    }, n.getPreFilteredRowModel = () => n.getCoreRowModel(), n.getFilteredRowModel = () => (!n._getFilteredRowModel && n.options.getFilteredRowModel && (n._getFilteredRowModel = n.options.getFilteredRowModel(n)), n.options.manualFiltering || !n._getFilteredRowModel ? n.getPreFilteredRowModel() : n._getFilteredRowModel());
  }
};
function Fx(n, l, r) {
  return (n && n.autoRemove ? n.autoRemove(l, r) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const Lw = (n, l, r) => r.reduce((o, u) => {
  const f = u.getValue(n);
  return o + (typeof f == "number" ? f : 0);
}, 0), Uw = (n, l, r) => {
  let o;
  return r.forEach((u) => {
    const f = u.getValue(n);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, kw = (n, l, r) => {
  let o;
  return r.forEach((u) => {
    const f = u.getValue(n);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, Vw = (n, l, r) => {
  let o, u;
  return r.forEach((f) => {
    const p = f.getValue(n);
    p != null && (o === void 0 ? p >= p && (o = u = p) : (o > p && (o = p), u < p && (u = p)));
  }), [o, u];
}, Fw = (n, l) => {
  let r = 0, o = 0;
  if (l.forEach((u) => {
    let f = u.getValue(n);
    f != null && (f = +f) >= f && (++r, o += f);
  }), r) return o / r;
}, Gw = (n, l) => {
  if (!l.length)
    return;
  const r = l.map((f) => f.getValue(n));
  if (!Ow(r))
    return;
  if (r.length === 1)
    return r[0];
  const o = Math.floor(r.length / 2), u = r.sort((f, p) => f - p);
  return r.length % 2 !== 0 ? u[o] : (u[o - 1] + u[o]) / 2;
}, qw = (n, l) => Array.from(new Set(l.map((r) => r.getValue(n))).values()), Yw = (n, l) => new Set(l.map((r) => r.getValue(n))).size, $w = (n, l) => l.length, _f = {
  sum: Lw,
  min: Uw,
  max: kw,
  extent: Vw,
  mean: Fw,
  median: Gw,
  unique: qw,
  uniqueCount: Yw,
  count: $w
}, Xw = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (n) => {
      var l, r;
      return (l = (r = n.getValue()) == null || r.toString == null ? void 0 : r.toString()) != null ? l : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (n) => ({
    grouping: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGroupingChange: dn("grouping", n),
    groupedColumnMode: "reorder"
  }),
  createColumn: (n, l) => {
    n.toggleGrouping = () => {
      l.setGrouping((r) => r != null && r.includes(n.id) ? r.filter((o) => o !== n.id) : [...r ?? [], n.id]);
    }, n.getCanGroup = () => {
      var r, o;
      return ((r = n.columnDef.enableGrouping) != null ? r : !0) && ((o = l.options.enableGrouping) != null ? o : !0) && (!!n.accessorFn || !!n.columnDef.getGroupingValue);
    }, n.getIsGrouped = () => {
      var r;
      return (r = l.getState().grouping) == null ? void 0 : r.includes(n.id);
    }, n.getGroupedIndex = () => {
      var r;
      return (r = l.getState().grouping) == null ? void 0 : r.indexOf(n.id);
    }, n.getToggleGroupingHandler = () => {
      const r = n.getCanGroup();
      return () => {
        r && n.toggleGrouping();
      };
    }, n.getAutoAggregationFn = () => {
      const r = l.getCoreRowModel().flatRows[0], o = r == null ? void 0 : r.getValue(n.id);
      if (typeof o == "number")
        return _f.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return _f.extent;
    }, n.getAggregationFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return Sc(n.columnDef.aggregationFn) ? n.columnDef.aggregationFn : n.columnDef.aggregationFn === "auto" ? n.getAutoAggregationFn() : (r = (o = l.options.aggregationFns) == null ? void 0 : o[n.columnDef.aggregationFn]) != null ? r : _f[n.columnDef.aggregationFn];
    };
  },
  createTable: (n) => {
    n.setGrouping = (l) => n.options.onGroupingChange == null ? void 0 : n.options.onGroupingChange(l), n.resetGrouping = (l) => {
      var r, o;
      n.setGrouping(l ? [] : (r = (o = n.initialState) == null ? void 0 : o.grouping) != null ? r : []);
    }, n.getPreGroupedRowModel = () => n.getFilteredRowModel(), n.getGroupedRowModel = () => (!n._getGroupedRowModel && n.options.getGroupedRowModel && (n._getGroupedRowModel = n.options.getGroupedRowModel(n)), n.options.manualGrouping || !n._getGroupedRowModel ? n.getPreGroupedRowModel() : n._getGroupedRowModel());
  },
  createRow: (n, l) => {
    n.getIsGrouped = () => !!n.groupingColumnId, n.getGroupingValue = (r) => {
      if (n._groupingValuesCache.hasOwnProperty(r))
        return n._groupingValuesCache[r];
      const o = l.getColumn(r);
      return o != null && o.columnDef.getGroupingValue ? (n._groupingValuesCache[r] = o.columnDef.getGroupingValue(n.original), n._groupingValuesCache[r]) : n.getValue(r);
    }, n._groupingValuesCache = {};
  },
  createCell: (n, l, r, o) => {
    n.getIsGrouped = () => l.getIsGrouped() && l.id === r.groupingColumnId, n.getIsPlaceholder = () => !n.getIsGrouped() && l.getIsGrouped(), n.getIsAggregated = () => {
      var u;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((u = r.subRows) != null && u.length);
    };
  }
};
function Qw(n, l, r) {
  if (!(l != null && l.length) || !r)
    return n;
  const o = n.filter((f) => !l.includes(f.id));
  return r === "remove" ? o : [...l.map((f) => n.find((p) => p.id === f)).filter(Boolean), ...o];
}
const Zw = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: dn("columnOrder", n)
  }),
  createColumn: (n, l) => {
    n.getIndex = xe((r) => [no(l, r)], (r) => r.findIndex((o) => o.id === n.id), ye(l.options, "debugColumns")), n.getIsFirstColumn = (r) => {
      var o;
      return ((o = no(l, r)[0]) == null ? void 0 : o.id) === n.id;
    }, n.getIsLastColumn = (r) => {
      var o;
      const u = no(l, r);
      return ((o = u[u.length - 1]) == null ? void 0 : o.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (l) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(l), n.resetColumnOrder = (l) => {
      var r;
      n.setColumnOrder(l ? [] : (r = n.initialState.columnOrder) != null ? r : []);
    }, n._getOrderColumnsFn = xe(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (l, r, o) => (u) => {
      let f = [];
      if (!(l != null && l.length))
        f = u;
      else {
        const p = [...l], g = [...u];
        for (; g.length && p.length; ) {
          const h = p.shift(), v = g.findIndex((S) => S.id === h);
          v > -1 && f.push(g.splice(v, 1)[0]);
        }
        f = [...f, ...g];
      }
      return Qw(f, r, o);
    }, ye(n.options, "debugTable"));
  }
}, Cf = () => ({
  left: [],
  right: []
}), Kw = {
  getInitialState: (n) => ({
    columnPinning: Cf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: dn("columnPinning", n)
  }),
  createColumn: (n, l) => {
    n.pin = (r) => {
      const o = n.getLeafColumns().map((u) => u.id).filter(Boolean);
      l.setColumnPinning((u) => {
        var f, p;
        if (r === "right") {
          var g, h;
          return {
            left: ((g = u == null ? void 0 : u.left) != null ? g : []).filter((x) => !(o != null && o.includes(x))),
            right: [...((h = u == null ? void 0 : u.right) != null ? h : []).filter((x) => !(o != null && o.includes(x))), ...o]
          };
        }
        if (r === "left") {
          var v, S;
          return {
            left: [...((v = u == null ? void 0 : u.left) != null ? v : []).filter((x) => !(o != null && o.includes(x))), ...o],
            right: ((S = u == null ? void 0 : u.right) != null ? S : []).filter((x) => !(o != null && o.includes(x)))
          };
        }
        return {
          left: ((f = u == null ? void 0 : u.left) != null ? f : []).filter((x) => !(o != null && o.includes(x))),
          right: ((p = u == null ? void 0 : u.right) != null ? p : []).filter((x) => !(o != null && o.includes(x)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((o) => {
      var u, f, p;
      return ((u = o.columnDef.enablePinning) != null ? u : !0) && ((f = (p = l.options.enableColumnPinning) != null ? p : l.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const r = n.getLeafColumns().map((g) => g.id), {
        left: o,
        right: u
      } = l.getState().columnPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => u == null ? void 0 : u.includes(g));
      return f ? "left" : p ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const u = n.getIsPinned();
      return u ? (r = (o = l.getState().columnPinning) == null || (o = o[u]) == null ? void 0 : o.indexOf(n.id)) != null ? r : -1 : 0;
    };
  },
  createRow: (n, l) => {
    n.getCenterVisibleCells = xe(() => [n._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (r, o, u) => {
      const f = [...o ?? [], ...u ?? []];
      return r.filter((p) => !f.includes(p.column.id));
    }, ye(l.options, "debugRows")), n.getLeftVisibleCells = xe(() => [n._getAllVisibleCells(), l.getState().columnPinning.left], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), ye(l.options, "debugRows")), n.getRightVisibleCells = xe(() => [n._getAllVisibleCells(), l.getState().columnPinning.right], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (l) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(l), n.resetColumnPinning = (l) => {
      var r, o;
      return n.setColumnPinning(l ? Cf() : (r = (o = n.initialState) == null ? void 0 : o.columnPinning) != null ? r : Cf());
    }, n.getIsSomeColumnsPinned = (l) => {
      var r;
      const o = n.getState().columnPinning;
      if (!l) {
        var u, f;
        return !!((u = o.left) != null && u.length || (f = o.right) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n.getLeftLeafColumns = xe(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (l, r) => (r ?? []).map((o) => l.find((u) => u.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getRightLeafColumns = xe(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (l, r) => (r ?? []).map((o) => l.find((u) => u.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getCenterLeafColumns = xe(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o) => {
      const u = [...r ?? [], ...o ?? []];
      return l.filter((f) => !u.includes(f.id));
    }, ye(n.options, "debugColumns"));
  }
};
function Jw(n) {
  return n || (typeof document < "u" ? document : null);
}
const Ys = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, wf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), Ww = {
  getDefaultColumnDef: () => Ys,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: wf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: dn("columnSizing", n),
    onColumnSizingInfoChange: dn("columnSizingInfo", n)
  }),
  createColumn: (n, l) => {
    n.getSize = () => {
      var r, o, u;
      const f = l.getState().columnSizing[n.id];
      return Math.min(Math.max((r = n.columnDef.minSize) != null ? r : Ys.minSize, (o = f ?? n.columnDef.size) != null ? o : Ys.size), (u = n.columnDef.maxSize) != null ? u : Ys.maxSize);
    }, n.getStart = xe((r) => [r, no(l, r), l.getState().columnSizing], (r, o) => o.slice(0, n.getIndex(r)).reduce((u, f) => u + f.getSize(), 0), ye(l.options, "debugColumns")), n.getAfter = xe((r) => [r, no(l, r), l.getState().columnSizing], (r, o) => o.slice(n.getIndex(r) + 1).reduce((u, f) => u + f.getSize(), 0), ye(l.options, "debugColumns")), n.resetSize = () => {
      l.setColumnSizing((r) => {
        let {
          [n.id]: o,
          ...u
        } = r;
        return u;
      });
    }, n.getCanResize = () => {
      var r, o;
      return ((r = n.columnDef.enableResizing) != null ? r : !0) && ((o = l.options.enableColumnResizing) != null ? o : !0);
    }, n.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, l) => {
    n.getSize = () => {
      let r = 0;
      const o = (u) => {
        if (u.subHeaders.length)
          u.subHeaders.forEach(o);
        else {
          var f;
          r += (f = u.column.getSize()) != null ? f : 0;
        }
      };
      return o(n), r;
    }, n.getStart = () => {
      if (n.index > 0) {
        const r = n.headerGroup.headers[n.index - 1];
        return r.getStart() + r.getSize();
      }
      return 0;
    }, n.getResizeHandler = (r) => {
      const o = l.getColumn(n.column.id), u = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !u || (f.persist == null || f.persist(), Rf(f) && f.touches && f.touches.length > 1))
          return;
        const p = n.getSize(), g = n ? n.getLeafHeaders().map((j) => [j.column.id, j.column.getSize()]) : [[o.id, o.getSize()]], h = Rf(f) ? Math.round(f.touches[0].clientX) : f.clientX, v = {}, S = (j, A) => {
          typeof A == "number" && (l.setColumnSizingInfo((D) => {
            var N, M;
            const H = l.options.columnResizeDirection === "rtl" ? -1 : 1, L = (A - ((N = D == null ? void 0 : D.startOffset) != null ? N : 0)) * H, G = Math.max(L / ((M = D == null ? void 0 : D.startSize) != null ? M : 0), -0.999999);
            return D.columnSizingStart.forEach((k) => {
              let [X, W] = k;
              v[X] = Math.round(Math.max(W + W * G, 0) * 100) / 100;
            }), {
              ...D,
              deltaOffset: L,
              deltaPercentage: G
            };
          }), (l.options.columnResizeMode === "onChange" || j === "end") && l.setColumnSizing((D) => ({
            ...D,
            ...v
          })));
        }, x = (j) => S("move", j), y = (j) => {
          S("end", j), l.setColumnSizingInfo((A) => ({
            ...A,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, _ = Jw(r), E = {
          moveHandler: (j) => x(j.clientX),
          upHandler: (j) => {
            _ == null || _.removeEventListener("mousemove", E.moveHandler), _ == null || _.removeEventListener("mouseup", E.upHandler), y(j.clientX);
          }
        }, w = {
          moveHandler: (j) => (j.cancelable && (j.preventDefault(), j.stopPropagation()), x(j.touches[0].clientX), !1),
          upHandler: (j) => {
            var A;
            _ == null || _.removeEventListener("touchmove", w.moveHandler), _ == null || _.removeEventListener("touchend", w.upHandler), j.cancelable && (j.preventDefault(), j.stopPropagation()), y((A = j.touches[0]) == null ? void 0 : A.clientX);
          }
        }, R = eR() ? {
          passive: !1
        } : !1;
        Rf(f) ? (_ == null || _.addEventListener("touchmove", w.moveHandler, R), _ == null || _.addEventListener("touchend", w.upHandler, R)) : (_ == null || _.addEventListener("mousemove", E.moveHandler, R), _ == null || _.addEventListener("mouseup", E.upHandler, R)), l.setColumnSizingInfo((j) => ({
          ...j,
          startOffset: h,
          startSize: p,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: g,
          isResizingColumn: o.id
        }));
      };
    };
  },
  createTable: (n) => {
    n.setColumnSizing = (l) => n.options.onColumnSizingChange == null ? void 0 : n.options.onColumnSizingChange(l), n.setColumnSizingInfo = (l) => n.options.onColumnSizingInfoChange == null ? void 0 : n.options.onColumnSizingInfoChange(l), n.resetColumnSizing = (l) => {
      var r;
      n.setColumnSizing(l ? {} : (r = n.initialState.columnSizing) != null ? r : {});
    }, n.resetHeaderSizeInfo = (l) => {
      var r;
      n.setColumnSizingInfo(l ? wf() : (r = n.initialState.columnSizingInfo) != null ? r : wf());
    }, n.getTotalSize = () => {
      var l, r;
      return (l = (r = n.getHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, u) => o + u.getSize(), 0)) != null ? l : 0;
    }, n.getLeftTotalSize = () => {
      var l, r;
      return (l = (r = n.getLeftHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, u) => o + u.getSize(), 0)) != null ? l : 0;
    }, n.getCenterTotalSize = () => {
      var l, r;
      return (l = (r = n.getCenterHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, u) => o + u.getSize(), 0)) != null ? l : 0;
    }, n.getRightTotalSize = () => {
      var l, r;
      return (l = (r = n.getRightHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, u) => o + u.getSize(), 0)) != null ? l : 0;
    };
  }
};
let $s = null;
function eR() {
  if (typeof $s == "boolean") return $s;
  let n = !1;
  try {
    const l = {
      get passive() {
        return n = !0, !1;
      }
    }, r = () => {
    };
    window.addEventListener("test", r, l), window.removeEventListener("test", r);
  } catch {
    n = !1;
  }
  return $s = n, $s;
}
function Rf(n) {
  return n.type === "touchstart";
}
const tR = {
  getInitialState: (n) => ({
    columnVisibility: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnVisibilityChange: dn("columnVisibility", n)
  }),
  createColumn: (n, l) => {
    n.toggleVisibility = (r) => {
      n.getCanHide() && l.setColumnVisibility((o) => ({
        ...o,
        [n.id]: r ?? !n.getIsVisible()
      }));
    }, n.getIsVisible = () => {
      var r, o;
      const u = n.columns;
      return (r = u.length ? u.some((f) => f.getIsVisible()) : (o = l.getState().columnVisibility) == null ? void 0 : o[n.id]) != null ? r : !0;
    }, n.getCanHide = () => {
      var r, o;
      return ((r = n.columnDef.enableHiding) != null ? r : !0) && ((o = l.options.enableHiding) != null ? o : !0);
    }, n.getToggleVisibilityHandler = () => (r) => {
      n.toggleVisibility == null || n.toggleVisibility(r.target.checked);
    };
  },
  createRow: (n, l) => {
    n._getAllVisibleCells = xe(() => [n.getAllCells(), l.getState().columnVisibility], (r) => r.filter((o) => o.column.getIsVisible()), ye(l.options, "debugRows")), n.getVisibleCells = xe(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (r, o, u) => [...r, ...o, ...u], ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    const l = (r, o) => xe(() => [o(), o().filter((u) => u.getIsVisible()).map((u) => u.id).join("_")], (u) => u.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), ye(n.options, "debugColumns"));
    n.getVisibleFlatColumns = l("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = l("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (r) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(r), n.resetColumnVisibility = (r) => {
      var o;
      n.setColumnVisibility(r ? {} : (o = n.initialState.columnVisibility) != null ? o : {});
    }, n.toggleAllColumnsVisible = (r) => {
      var o;
      r = (o = r) != null ? o : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((u, f) => ({
        ...u,
        [f.id]: r || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, n.getIsAllColumnsVisible = () => !n.getAllLeafColumns().some((r) => !(r.getIsVisible != null && r.getIsVisible())), n.getIsSomeColumnsVisible = () => n.getAllLeafColumns().some((r) => r.getIsVisible == null ? void 0 : r.getIsVisible()), n.getToggleAllColumnsVisibilityHandler = () => (r) => {
      var o;
      n.toggleAllColumnsVisible((o = r.target) == null ? void 0 : o.checked);
    };
  }
};
function no(n, l) {
  return l ? l === "center" ? n.getCenterVisibleLeafColumns() : l === "left" ? n.getLeftVisibleLeafColumns() : n.getRightVisibleLeafColumns() : n.getVisibleLeafColumns();
}
const nR = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, iR = {
  getInitialState: (n) => ({
    globalFilter: void 0,
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGlobalFilterChange: dn("globalFilter", n),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (l) => {
      var r;
      const o = (r = n.getCoreRowModel().flatRows[0]) == null || (r = r._getAllCellsByColumnId()[l.id]) == null ? void 0 : r.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (n, l) => {
    n.getCanGlobalFilter = () => {
      var r, o, u, f;
      return ((r = n.columnDef.enableGlobalFilter) != null ? r : !0) && ((o = l.options.enableGlobalFilter) != null ? o : !0) && ((u = l.options.enableFilters) != null ? u : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => vi.includesString, n.getGlobalFilterFn = () => {
      var l, r;
      const {
        globalFilterFn: o
      } = n.options;
      return Sc(o) ? o : o === "auto" ? n.getGlobalAutoFilterFn() : (l = (r = n.options.filterFns) == null ? void 0 : r[o]) != null ? l : vi[o];
    }, n.setGlobalFilter = (l) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(l);
    }, n.resetGlobalFilter = (l) => {
      n.setGlobalFilter(l ? void 0 : n.initialState.globalFilter);
    };
  }
}, lR = {
  getInitialState: (n) => ({
    expanded: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onExpandedChange: dn("expanded", n),
    paginateExpandedRows: !0
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetExpanded = () => {
      var o, u;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (u = n.options.autoResetAll) != null ? u : n.options.autoResetExpanded) != null ? o : !n.options.manualExpanding) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetExpanded(), r = !1;
        });
      }
    }, n.setExpanded = (o) => n.options.onExpandedChange == null ? void 0 : n.options.onExpandedChange(o), n.toggleAllRowsExpanded = (o) => {
      o ?? !n.getIsAllRowsExpanded() ? n.setExpanded(!0) : n.setExpanded({});
    }, n.resetExpanded = (o) => {
      var u, f;
      n.setExpanded(o ? {} : (u = (f = n.initialState) == null ? void 0 : f.expanded) != null ? u : {});
    }, n.getCanSomeRowsExpand = () => n.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), n.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), n.toggleAllRowsExpanded();
    }, n.getIsSomeRowsExpanded = () => {
      const o = n.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, n.getIsAllRowsExpanded = () => {
      const o = n.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || n.getRowModel().flatRows.some((u) => !u.getIsExpanded()));
    }, n.getExpandedDepth = () => {
      let o = 0;
      return (n.getState().expanded === !0 ? Object.keys(n.getRowModel().rowsById) : Object.keys(n.getState().expanded)).forEach((f) => {
        const p = f.split(".");
        o = Math.max(o, p.length);
      }), o;
    }, n.getPreExpandedRowModel = () => n.getSortedRowModel(), n.getExpandedRowModel = () => (!n._getExpandedRowModel && n.options.getExpandedRowModel && (n._getExpandedRowModel = n.options.getExpandedRowModel(n)), n.options.manualExpanding || !n._getExpandedRowModel ? n.getPreExpandedRowModel() : n._getExpandedRowModel());
  },
  createRow: (n, l) => {
    n.toggleExpanded = (r) => {
      l.setExpanded((o) => {
        var u;
        const f = o === !0 ? !0 : !!(o != null && o[n.id]);
        let p = {};
        if (o === !0 ? Object.keys(l.getRowModel().rowsById).forEach((g) => {
          p[g] = !0;
        }) : p = o, r = (u = r) != null ? u : !f, !f && r)
          return {
            ...p,
            [n.id]: !0
          };
        if (f && !r) {
          const {
            [n.id]: g,
            ...h
          } = p;
          return h;
        }
        return o;
      });
    }, n.getIsExpanded = () => {
      var r;
      const o = l.getState().expanded;
      return !!((r = l.options.getIsRowExpanded == null ? void 0 : l.options.getIsRowExpanded(n)) != null ? r : o === !0 || o != null && o[n.id]);
    }, n.getCanExpand = () => {
      var r, o, u;
      return (r = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(n)) != null ? r : ((o = l.options.enableExpanding) != null ? o : !0) && !!((u = n.subRows) != null && u.length);
    }, n.getIsAllParentsExpanded = () => {
      let r = !0, o = n;
      for (; r && o.parentId; )
        o = l.getRow(o.parentId, !0), r = o.getIsExpanded();
      return r;
    }, n.getToggleExpandedHandler = () => {
      const r = n.getCanExpand();
      return () => {
        r && n.toggleExpanded();
      };
    };
  }
}, Gf = 0, qf = 10, Ef = () => ({
  pageIndex: Gf,
  pageSize: qf
}), aR = {
  getInitialState: (n) => ({
    ...n,
    pagination: {
      ...Ef(),
      ...n == null ? void 0 : n.pagination
    }
  }),
  getDefaultOptions: (n) => ({
    onPaginationChange: dn("pagination", n)
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetPageIndex = () => {
      var o, u;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (u = n.options.autoResetAll) != null ? u : n.options.autoResetPageIndex) != null ? o : !n.options.manualPagination) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetPageIndex(), r = !1;
        });
      }
    }, n.setPagination = (o) => {
      const u = (f) => ll(o, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(u);
    }, n.resetPagination = (o) => {
      var u;
      n.setPagination(o ? Ef() : (u = n.initialState.pagination) != null ? u : Ef());
    }, n.setPageIndex = (o) => {
      n.setPagination((u) => {
        let f = ll(o, u.pageIndex);
        const p = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, p)), {
          ...u,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (o) => {
      var u, f;
      n.setPageIndex(o ? Gf : (u = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? u : Gf);
    }, n.resetPageSize = (o) => {
      var u, f;
      n.setPageSize(o ? qf : (u = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? u : qf);
    }, n.setPageSize = (o) => {
      n.setPagination((u) => {
        const f = Math.max(1, ll(o, u.pageSize)), p = u.pageSize * u.pageIndex, g = Math.floor(p / f);
        return {
          ...u,
          pageIndex: g,
          pageSize: f
        };
      });
    }, n.setPageCount = (o) => n.setPagination((u) => {
      var f;
      let p = ll(o, (f = n.options.pageCount) != null ? f : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...u,
        pageCount: p
      };
    }), n.getPageOptions = xe(() => [n.getPageCount()], (o) => {
      let u = [];
      return o && o > 0 && (u = [...new Array(o)].fill(null).map((f, p) => p)), u;
    }, ye(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
      const {
        pageIndex: o
      } = n.getState().pagination, u = n.getPageCount();
      return u === -1 ? !0 : u === 0 ? !1 : o < u - 1;
    }, n.previousPage = () => n.setPageIndex((o) => o - 1), n.nextPage = () => n.setPageIndex((o) => o + 1), n.firstPage = () => n.setPageIndex(0), n.lastPage = () => n.setPageIndex(n.getPageCount() - 1), n.getPrePaginationRowModel = () => n.getExpandedRowModel(), n.getPaginationRowModel = () => (!n._getPaginationRowModel && n.options.getPaginationRowModel && (n._getPaginationRowModel = n.options.getPaginationRowModel(n)), n.options.manualPagination || !n._getPaginationRowModel ? n.getPrePaginationRowModel() : n._getPaginationRowModel()), n.getPageCount = () => {
      var o;
      return (o = n.options.pageCount) != null ? o : Math.ceil(n.getRowCount() / n.getState().pagination.pageSize);
    }, n.getRowCount = () => {
      var o;
      return (o = n.options.rowCount) != null ? o : n.getPrePaginationRowModel().rows.length;
    };
  }
}, jf = () => ({
  top: [],
  bottom: []
}), rR = {
  getInitialState: (n) => ({
    rowPinning: jf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: dn("rowPinning", n)
  }),
  createRow: (n, l) => {
    n.pin = (r, o, u) => {
      const f = o ? n.getLeafRows().map((h) => {
        let {
          id: v
        } = h;
        return v;
      }) : [], p = u ? n.getParentRows().map((h) => {
        let {
          id: v
        } = h;
        return v;
      }) : [], g = /* @__PURE__ */ new Set([...p, n.id, ...f]);
      l.setRowPinning((h) => {
        var v, S;
        if (r === "bottom") {
          var x, y;
          return {
            top: ((x = h == null ? void 0 : h.top) != null ? x : []).filter((w) => !(g != null && g.has(w))),
            bottom: [...((y = h == null ? void 0 : h.bottom) != null ? y : []).filter((w) => !(g != null && g.has(w))), ...Array.from(g)]
          };
        }
        if (r === "top") {
          var _, E;
          return {
            top: [...((_ = h == null ? void 0 : h.top) != null ? _ : []).filter((w) => !(g != null && g.has(w))), ...Array.from(g)],
            bottom: ((E = h == null ? void 0 : h.bottom) != null ? E : []).filter((w) => !(g != null && g.has(w)))
          };
        }
        return {
          top: ((v = h == null ? void 0 : h.top) != null ? v : []).filter((w) => !(g != null && g.has(w))),
          bottom: ((S = h == null ? void 0 : h.bottom) != null ? S : []).filter((w) => !(g != null && g.has(w)))
        };
      });
    }, n.getCanPin = () => {
      var r;
      const {
        enableRowPinning: o,
        enablePinning: u
      } = l.options;
      return typeof o == "function" ? o(n) : (r = o ?? u) != null ? r : !0;
    }, n.getIsPinned = () => {
      const r = [n.id], {
        top: o,
        bottom: u
      } = l.getState().rowPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => u == null ? void 0 : u.includes(g));
      return f ? "top" : p ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const u = n.getIsPinned();
      if (!u) return -1;
      const f = (r = u === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : r.map((p) => {
        let {
          id: g
        } = p;
        return g;
      });
      return (o = f == null ? void 0 : f.indexOf(n.id)) != null ? o : -1;
    };
  },
  createTable: (n) => {
    n.setRowPinning = (l) => n.options.onRowPinningChange == null ? void 0 : n.options.onRowPinningChange(l), n.resetRowPinning = (l) => {
      var r, o;
      return n.setRowPinning(l ? jf() : (r = (o = n.initialState) == null ? void 0 : o.rowPinning) != null ? r : jf());
    }, n.getIsSomeRowsPinned = (l) => {
      var r;
      const o = n.getState().rowPinning;
      if (!l) {
        var u, f;
        return !!((u = o.top) != null && u.length || (f = o.bottom) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n._getPinnedRows = (l, r, o) => {
      var u;
      return ((u = n.options.keepPinnedRows) == null || u ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (r ?? []).map((p) => {
          const g = n.getRow(p, !0);
          return g.getIsAllParentsExpanded() ? g : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (r ?? []).map((p) => l.find((g) => g.id === p))
      )).filter(Boolean).map((p) => ({
        ...p,
        position: o
      }));
    }, n.getTopRows = xe(() => [n.getRowModel().rows, n.getState().rowPinning.top], (l, r) => n._getPinnedRows(l, r, "top"), ye(n.options, "debugRows")), n.getBottomRows = xe(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (l, r) => n._getPinnedRows(l, r, "bottom"), ye(n.options, "debugRows")), n.getCenterRows = xe(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (l, r, o) => {
      const u = /* @__PURE__ */ new Set([...r ?? [], ...o ?? []]);
      return l.filter((f) => !u.has(f.id));
    }, ye(n.options, "debugRows"));
  }
}, oR = {
  getInitialState: (n) => ({
    rowSelection: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowSelectionChange: dn("rowSelection", n),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (n) => {
    n.setRowSelection = (l) => n.options.onRowSelectionChange == null ? void 0 : n.options.onRowSelectionChange(l), n.resetRowSelection = (l) => {
      var r;
      return n.setRowSelection(l ? {} : (r = n.initialState.rowSelection) != null ? r : {});
    }, n.toggleAllRowsSelected = (l) => {
      n.setRowSelection((r) => {
        l = typeof l < "u" ? l : !n.getIsAllRowsSelected();
        const o = {
          ...r
        }, u = n.getPreGroupedRowModel().flatRows;
        return l ? u.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : u.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, n.toggleAllPageRowsSelected = (l) => n.setRowSelection((r) => {
      const o = typeof l < "u" ? l : !n.getIsAllPageRowsSelected(), u = {
        ...r
      };
      return n.getRowModel().rows.forEach((f) => {
        Yf(u, f.id, o, !0, n);
      }), u;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = xe(() => [n.getState().rowSelection, n.getCoreRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getFilteredSelectedRowModel = xe(() => [n.getState().rowSelection, n.getFilteredRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getGroupedSelectedRowModel = xe(() => [n.getState().rowSelection, n.getSortedRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const l = n.getFilteredRowModel().flatRows, {
        rowSelection: r
      } = n.getState();
      let o = !!(l.length && Object.keys(r).length);
      return o && l.some((u) => u.getCanSelect() && !r[u.id]) && (o = !1), o;
    }, n.getIsAllPageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows.filter((u) => u.getCanSelect()), {
        rowSelection: r
      } = n.getState();
      let o = !!l.length;
      return o && l.some((u) => !r[u.id]) && (o = !1), o;
    }, n.getIsSomeRowsSelected = () => {
      var l;
      const r = Object.keys((l = n.getState().rowSelection) != null ? l : {}).length;
      return r > 0 && r < n.getFilteredRowModel().flatRows.length;
    }, n.getIsSomePageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows;
      return n.getIsAllPageRowsSelected() ? !1 : l.filter((r) => r.getCanSelect()).some((r) => r.getIsSelected() || r.getIsSomeSelected());
    }, n.getToggleAllRowsSelectedHandler = () => (l) => {
      n.toggleAllRowsSelected(l.target.checked);
    }, n.getToggleAllPageRowsSelectedHandler = () => (l) => {
      n.toggleAllPageRowsSelected(l.target.checked);
    };
  },
  createRow: (n, l) => {
    n.toggleSelected = (r, o) => {
      const u = n.getIsSelected();
      l.setRowSelection((f) => {
        var p;
        if (r = typeof r < "u" ? r : !u, n.getCanSelect() && u === r)
          return f;
        const g = {
          ...f
        };
        return Yf(g, n.id, r, (p = o == null ? void 0 : o.selectChildren) != null ? p : !0, l), g;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Ep(n, r);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return $f(n, r) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return $f(n, r) === "all";
    }, n.getCanSelect = () => {
      var r;
      return typeof l.options.enableRowSelection == "function" ? l.options.enableRowSelection(n) : (r = l.options.enableRowSelection) != null ? r : !0;
    }, n.getCanSelectSubRows = () => {
      var r;
      return typeof l.options.enableSubRowSelection == "function" ? l.options.enableSubRowSelection(n) : (r = l.options.enableSubRowSelection) != null ? r : !0;
    }, n.getCanMultiSelect = () => {
      var r;
      return typeof l.options.enableMultiRowSelection == "function" ? l.options.enableMultiRowSelection(n) : (r = l.options.enableMultiRowSelection) != null ? r : !0;
    }, n.getToggleSelectedHandler = () => {
      const r = n.getCanSelect();
      return (o) => {
        var u;
        r && n.toggleSelected((u = o.target) == null ? void 0 : u.checked);
      };
    };
  }
}, Yf = (n, l, r, o, u) => {
  var f;
  const p = u.getRow(l, !0);
  r ? (p.getCanMultiSelect() || Object.keys(n).forEach((g) => delete n[g]), p.getCanSelect() && (n[l] = !0)) : delete n[l], o && (f = p.subRows) != null && f.length && p.getCanSelectSubRows() && p.subRows.forEach((g) => Yf(n, g.id, r, o, u));
};
function Df(n, l) {
  const r = n.getState().rowSelection, o = [], u = {}, f = function(p, g) {
    return p.map((h) => {
      var v;
      const S = Ep(h, r);
      if (S && (o.push(h), u[h.id] = h), (v = h.subRows) != null && v.length && (h = {
        ...h,
        subRows: f(h.subRows)
      }), S)
        return h;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: o,
    rowsById: u
  };
}
function Ep(n, l) {
  var r;
  return (r = l[n.id]) != null ? r : !1;
}
function $f(n, l, r) {
  var o;
  if (!((o = n.subRows) != null && o.length)) return !1;
  let u = !0, f = !1;
  return n.subRows.forEach((p) => {
    if (!(f && !u) && (p.getCanSelect() && (Ep(p, l) ? f = !0 : u = !1), p.subRows && p.subRows.length)) {
      const g = $f(p, l);
      g === "all" ? f = !0 : (g === "some" && (f = !0), u = !1);
    }
  }), u ? "all" : f ? "some" : !1;
}
const Xf = /([0-9]+)/gm, sR = (n, l, r) => pb(ol(n.getValue(r)).toLowerCase(), ol(l.getValue(r)).toLowerCase()), cR = (n, l, r) => pb(ol(n.getValue(r)), ol(l.getValue(r))), uR = (n, l, r) => jp(ol(n.getValue(r)).toLowerCase(), ol(l.getValue(r)).toLowerCase()), dR = (n, l, r) => jp(ol(n.getValue(r)), ol(l.getValue(r))), fR = (n, l, r) => {
  const o = n.getValue(r), u = l.getValue(r);
  return o > u ? 1 : o < u ? -1 : 0;
}, pR = (n, l, r) => jp(n.getValue(r), l.getValue(r));
function jp(n, l) {
  return n === l ? 0 : n > l ? 1 : -1;
}
function ol(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function pb(n, l) {
  const r = n.split(Xf).filter(Boolean), o = l.split(Xf).filter(Boolean);
  for (; r.length && o.length; ) {
    const u = r.shift(), f = o.shift(), p = parseInt(u, 10), g = parseInt(f, 10), h = [p, g].sort();
    if (isNaN(h[0])) {
      if (u > f)
        return 1;
      if (f > u)
        return -1;
      continue;
    }
    if (isNaN(h[1]))
      return isNaN(p) ? -1 : 1;
    if (p > g)
      return 1;
    if (g > p)
      return -1;
  }
  return r.length - o.length;
}
const Wr = {
  alphanumeric: sR,
  alphanumericCaseSensitive: cR,
  text: uR,
  textCaseSensitive: dR,
  datetime: fR,
  basic: pR
}, gR = {
  getInitialState: (n) => ({
    sorting: [],
    ...n
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (n) => ({
    onSortingChange: dn("sorting", n),
    isMultiSortEvent: (l) => l.shiftKey
  }),
  createColumn: (n, l) => {
    n.getAutoSortingFn = () => {
      const r = l.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const u of r) {
        const f = u == null ? void 0 : u.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return Wr.datetime;
        if (typeof f == "string" && (o = !0, f.split(Xf).length > 1))
          return Wr.alphanumeric;
      }
      return o ? Wr.text : Wr.basic;
    }, n.getAutoSortDir = () => {
      const r = l.getFilteredRowModel().flatRows[0];
      return typeof (r == null ? void 0 : r.getValue(n.id)) == "string" ? "asc" : "desc";
    }, n.getSortingFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return Sc(n.columnDef.sortingFn) ? n.columnDef.sortingFn : n.columnDef.sortingFn === "auto" ? n.getAutoSortingFn() : (r = (o = l.options.sortingFns) == null ? void 0 : o[n.columnDef.sortingFn]) != null ? r : Wr[n.columnDef.sortingFn];
    }, n.toggleSorting = (r, o) => {
      const u = n.getNextSortingOrder(), f = typeof r < "u" && r !== null;
      l.setSorting((p) => {
        const g = p == null ? void 0 : p.find((_) => _.id === n.id), h = p == null ? void 0 : p.findIndex((_) => _.id === n.id);
        let v = [], S, x = f ? r : u === "desc";
        if (p != null && p.length && n.getCanMultiSort() && o ? g ? S = "toggle" : S = "add" : p != null && p.length && h !== p.length - 1 ? S = "replace" : g ? S = "toggle" : S = "replace", S === "toggle" && (f || u || (S = "remove")), S === "add") {
          var y;
          v = [...p, {
            id: n.id,
            desc: x
          }], v.splice(0, v.length - ((y = l.options.maxMultiSortColCount) != null ? y : Number.MAX_SAFE_INTEGER));
        } else S === "toggle" ? v = p.map((_) => _.id === n.id ? {
          ..._,
          desc: x
        } : _) : S === "remove" ? v = p.filter((_) => _.id !== n.id) : v = [{
          id: n.id,
          desc: x
        }];
        return v;
      });
    }, n.getFirstSortDir = () => {
      var r, o;
      return ((r = (o = n.columnDef.sortDescFirst) != null ? o : l.options.sortDescFirst) != null ? r : n.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, n.getNextSortingOrder = (r) => {
      var o, u;
      const f = n.getFirstSortDir(), p = n.getIsSorted();
      return p ? p !== f && ((o = l.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(r && (u = l.options.enableMultiRemove) != null) || u) ? !1 : p === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var r, o;
      return ((r = n.columnDef.enableSorting) != null ? r : !0) && ((o = l.options.enableSorting) != null ? o : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var r, o;
      return (r = (o = n.columnDef.enableMultiSort) != null ? o : l.options.enableMultiSort) != null ? r : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var r;
      const o = (r = l.getState().sorting) == null ? void 0 : r.find((u) => u.id === n.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var r, o;
      return (r = (o = l.getState().sorting) == null ? void 0 : o.findIndex((u) => u.id === n.id)) != null ? r : -1;
    }, n.clearSorting = () => {
      l.setSorting((r) => r != null && r.length ? r.filter((o) => o.id !== n.id) : []);
    }, n.getToggleSortingHandler = () => {
      const r = n.getCanSort();
      return (o) => {
        r && (o.persist == null || o.persist(), n.toggleSorting == null || n.toggleSorting(void 0, n.getCanMultiSort() ? l.options.isMultiSortEvent == null ? void 0 : l.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (n) => {
    n.setSorting = (l) => n.options.onSortingChange == null ? void 0 : n.options.onSortingChange(l), n.resetSorting = (l) => {
      var r, o;
      n.setSorting(l ? [] : (r = (o = n.initialState) == null ? void 0 : o.sorting) != null ? r : []);
    }, n.getPreSortedRowModel = () => n.getGroupedRowModel(), n.getSortedRowModel = () => (!n._getSortedRowModel && n.options.getSortedRowModel && (n._getSortedRowModel = n.options.getSortedRowModel(n)), n.options.manualSorting || !n._getSortedRowModel ? n.getPreSortedRowModel() : n._getSortedRowModel());
  }
}, mR = [
  Iw,
  tR,
  Zw,
  Kw,
  Hw,
  Pw,
  nR,
  //depends on ColumnFaceting
  iR,
  //depends on ColumnFiltering
  gR,
  Xw,
  //depends on RowSorting
  lR,
  aR,
  rR,
  oR,
  Ww
];
function hR(n) {
  var l, r;
  const o = [...mR, ...(l = n._features) != null ? l : []];
  let u = {
    _features: o
  };
  const f = u._features.reduce((y, _) => Object.assign(y, _.getDefaultOptions == null ? void 0 : _.getDefaultOptions(u)), {}), p = (y) => u.options.mergeOptions ? u.options.mergeOptions(f, y) : {
    ...f,
    ...y
  };
  let h = {
    ...{},
    ...(r = n.initialState) != null ? r : {}
  };
  u._features.forEach((y) => {
    var _;
    h = (_ = y.getInitialState == null ? void 0 : y.getInitialState(h)) != null ? _ : h;
  });
  const v = [];
  let S = !1;
  const x = {
    _features: o,
    options: {
      ...f,
      ...n
    },
    initialState: h,
    _queue: (y) => {
      v.push(y), S || (S = !0, Promise.resolve().then(() => {
        for (; v.length; )
          v.shift()();
        S = !1;
      }).catch((_) => setTimeout(() => {
        throw _;
      })));
    },
    reset: () => {
      u.setState(u.initialState);
    },
    setOptions: (y) => {
      const _ = ll(y, u.options);
      u.options = p(_);
    },
    getState: () => u.options.state,
    setState: (y) => {
      u.options.onStateChange == null || u.options.onStateChange(y);
    },
    _getRowId: (y, _, E) => {
      var w;
      return (w = u.options.getRowId == null ? void 0 : u.options.getRowId(y, _, E)) != null ? w : `${E ? [E.id, _].join(".") : _}`;
    },
    getCoreRowModel: () => (u._getCoreRowModel || (u._getCoreRowModel = u.options.getCoreRowModel(u)), u._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => u.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (y, _) => {
      let E = (_ ? u.getPrePaginationRowModel() : u.getRowModel()).rowsById[y];
      if (!E && (E = u.getCoreRowModel().rowsById[y], !E))
        throw new Error();
      return E;
    },
    _getDefaultColumnDef: xe(() => [u.options.defaultColumn], (y) => {
      var _;
      return y = (_ = y) != null ? _ : {}, {
        header: (E) => {
          const w = E.header.column.columnDef;
          return w.accessorKey ? w.accessorKey : w.accessorFn ? w.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (E) => {
          var w, R;
          return (w = (R = E.renderValue()) == null || R.toString == null ? void 0 : R.toString()) != null ? w : null;
        },
        ...u._features.reduce((E, w) => Object.assign(E, w.getDefaultColumnDef == null ? void 0 : w.getDefaultColumnDef()), {}),
        ...y
      };
    }, ye(n, "debugColumns")),
    _getColumnDefs: () => u.options.columns,
    getAllColumns: xe(() => [u._getColumnDefs()], (y) => {
      const _ = function(E, w, R) {
        return R === void 0 && (R = 0), E.map((j) => {
          const A = zw(u, j, R, w), D = j;
          return A.columns = D.columns ? _(D.columns, A, R + 1) : [], A;
        });
      };
      return _(y);
    }, ye(n, "debugColumns")),
    getAllFlatColumns: xe(() => [u.getAllColumns()], (y) => y.flatMap((_) => _.getFlatColumns()), ye(n, "debugColumns")),
    _getAllFlatColumnsById: xe(() => [u.getAllFlatColumns()], (y) => y.reduce((_, E) => (_[E.id] = E, _), {}), ye(n, "debugColumns")),
    getAllLeafColumns: xe(() => [u.getAllColumns(), u._getOrderColumnsFn()], (y, _) => {
      let E = y.flatMap((w) => w.getLeafColumns());
      return _(E);
    }, ye(n, "debugColumns")),
    getColumn: (y) => u._getAllFlatColumnsById()[y]
  };
  Object.assign(u, x);
  for (let y = 0; y < u._features.length; y++) {
    const _ = u._features[y];
    _ == null || _.createTable == null || _.createTable(u);
  }
  return u;
}
function Ka() {
  return (n) => xe(() => [n.options.data], (l) => {
    const r = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(u, f, p) {
      f === void 0 && (f = 0);
      const g = [];
      for (let v = 0; v < u.length; v++) {
        const S = Bw(n, n._getRowId(u[v], v, p), u[v], v, f, void 0, p == null ? void 0 : p.id);
        if (r.flatRows.push(S), r.rowsById[S.id] = S, g.push(S), n.options.getSubRows) {
          var h;
          S.originalSubRows = n.options.getSubRows(u[v], v), (h = S.originalSubRows) != null && h.length && (S.subRows = o(S.originalSubRows, f + 1, S));
        }
      }
      return g;
    };
    return r.rows = o(l), r;
  }, ye(n.options, "debugTable", "getRowModel", () => n._autoResetPageIndex()));
}
/**
   * react-table
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function wn(n, l) {
  return n ? vR(n) ? /* @__PURE__ */ b.createElement(n, l) : n : null;
}
function vR(n) {
  return xR(n) || typeof n == "function" || yR(n);
}
function xR(n) {
  return typeof n == "function" && (() => {
    const l = Object.getPrototypeOf(n);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function yR(n) {
  return typeof n == "object" && typeof n.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(n.$$typeof.description);
}
function Ja(n) {
  const l = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...n
  }, [r] = b.useState(() => ({
    current: hR(l)
  })), [o, u] = b.useState(() => r.current.initialState);
  return r.current.setOptions((f) => ({
    ...f,
    ...n,
    state: {
      ...o,
      ...n.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (p) => {
      u(p), n.onStateChange == null || n.onStateChange(p);
    }
  })), r.current;
}
var bR = Object.defineProperty, Dp = (n, l) => bR(n, "name", { value: l, configurable: !0 });
function Qf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
Dp(Qf, "setRef");
function gb(...n) {
  return (l) => {
    let r = !1;
    const o = n.map((u) => {
      const f = Qf(u, l);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let u = 0; u < o.length; u++) {
          const f = o[u];
          typeof f == "function" ? f() : Qf(n[u], null);
        }
      };
  };
}
Dp(gb, "composeRefs");
function nt(...n) {
  return b.useCallback(gb(...n), n);
}
Dp(nt, "useComposedRefs");
var SR = Object.defineProperty, _n = (n, l) => SR(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function _R(n, l) {
  const r = b.createContext(l);
  r.displayName = n + "Context";
  const o = /* @__PURE__ */ _n((f) => {
    const { children: p, ...g } = f, h = b.useMemo(() => g, Object.values(g));
    return /* @__PURE__ */ d.jsx(r.Provider, { value: h, children: p });
  }, "Provider");
  o.displayName = n + "Provider";
  function u(f, p = {}) {
    const { optional: g = !1 } = p, h = b.useContext(r);
    if (h) return h;
    if (l !== void 0) return l;
    if (!g)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return _n(u, "useContext"), [o, u];
}
_n(_R, "createContext");
// @__NO_SIDE_EFFECTS__
function Yl(n, l = []) {
  let r = [];
  function o(f, p) {
    const g = b.createContext(p);
    g.displayName = f + "Context";
    const h = r.length;
    r = [...r, p];
    const v = /* @__PURE__ */ _n((x) => {
      var j;
      const { scope: y, children: _, ...E } = x, w = ((j = y == null ? void 0 : y[n]) == null ? void 0 : j[h]) || g, R = b.useMemo(() => E, Object.values(E));
      return /* @__PURE__ */ d.jsx(w.Provider, { value: R, children: _ });
    }, "Provider");
    v.displayName = f + "Provider";
    function S(x, y, _ = {}) {
      var j;
      const { optional: E = !1 } = _, w = ((j = y == null ? void 0 : y[n]) == null ? void 0 : j[h]) || g, R = b.useContext(w);
      if (R) return R;
      if (p !== void 0) return p;
      if (!E)
        throw new Error(`\`${x}\` must be used within \`${f}\``);
    }
    return _n(S, "useContext"), [v, S];
  }
  _n(o, "createContext");
  const u = /* @__PURE__ */ _n(() => {
    const f = r.map((p) => b.createContext(p));
    return /* @__PURE__ */ _n(function(g) {
      const h = (g == null ? void 0 : g[n]) || f;
      return b.useMemo(
        () => ({ [`__scope${n}`]: { ...g, [n]: h } }),
        [g, h]
      );
    }, "useScope");
  }, "createScope");
  return u.scopeName = n, [o, mb(u, ...l)];
}
_n(Yl, "createContextScope");
function mb(...n) {
  const l = n[0];
  if (n.length === 1) return l;
  const r = /* @__PURE__ */ _n(() => {
    const o = n.map((u) => ({
      useScope: u(),
      scopeName: u.scopeName
    }));
    return /* @__PURE__ */ _n(function(f) {
      const p = o.reduce((g, { useScope: h, scopeName: v }) => {
        const x = h(f)[`__scope${v}`];
        return { ...g, ...x };
      }, {});
      return b.useMemo(() => ({ [`__scope${l.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = l.scopeName, r;
}
_n(mb, "composeContextScopes");
var hb = !!(typeof window < "u" && window.document && window.document.createElement), CR = Object.defineProperty, Wa = (n, l) => CR(n, "name", { value: l, configurable: !0 });
function Ke(n, l, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ Wa(function(u) {
    if (n == null || n(u), r === !1 || !u || !u.defaultPrevented)
      return l == null ? void 0 : l(u);
  }, "handleEvent");
}
Wa(Ke, "composeEventHandlers");
function wR(n) {
  var l;
  if (!hb)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = n == null ? void 0 : n.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
Wa(wR, "getOwnerWindow");
function Zf(n) {
  if (!hb)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
Wa(Zf, "getOwnerDocument");
function vb(n, l = !1) {
  const { activeElement: r } = Zf(n);
  if (!(r != null && r.nodeName))
    return null;
  if (xb(r) && r.contentDocument)
    return vb(r.contentDocument.body, l);
  if (l) {
    const o = r.getAttribute("aria-activedescendant");
    if (o) {
      const u = Zf(r).getElementById(o);
      if (u)
        return u;
    }
  }
  return r;
}
Wa(vb, "getActiveElement");
function xb(n) {
  return n.tagName === "IFRAME";
}
Wa(xb, "isFrame");
var st = globalThis != null && globalThis.document ? b.useLayoutEffect : () => {
}, RR = Object.defineProperty, ER = (n, l) => RR(n, "name", { value: l, configurable: !0 }), Gx = pl[" useEffectEvent ".trim().toString()], qx = pl[" useInsertionEffect ".trim().toString()];
function yb(n) {
  if (typeof Gx == "function")
    return Gx(n);
  const l = b.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof qx == "function" ? qx(() => {
    l.current = n;
  }) : st(() => {
    l.current = n;
  }), b.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
ER(yb, "useEffectEvent");
var jR = Object.defineProperty, fo = (n, l) => jR(n, "name", { value: l, configurable: !0 }), DR = pl[" useInsertionEffect ".trim().toString()] || st;
function io({
  prop: n,
  defaultProp: l,
  onChange: r = /* @__PURE__ */ fo(() => {
  }, "onChange"),
  caller: o
}) {
  const [u, f, p] = bb({
    defaultProp: l,
    onChange: r
  }), g = n !== void 0, h = g ? n : u, v = b.useCallback(
    (S) => {
      var x;
      if (g) {
        const y = Sb(S) ? S(n) : S;
        y !== n && ((x = p.current) == null || x.call(p, y));
      } else
        f(S);
    },
    [g, n, f, p]
  );
  return [h, v];
}
fo(io, "useControllableState");
function bb({
  defaultProp: n,
  onChange: l
}) {
  const [r, o] = b.useState(n), u = b.useRef(r), f = b.useRef(l);
  return DR(() => {
    f.current = l;
  }, [l]), b.useEffect(() => {
    var p;
    u.current !== r && ((p = f.current) == null || p.call(f, r), u.current = r);
  }, [r, u]), [r, o, f];
}
fo(bb, "useUncontrolledState");
function Sb(n) {
  return typeof n == "function";
}
fo(Sb, "isFunction");
var Yx = Symbol("RADIX:SYNC_STATE");
function TR(n, l, r, o) {
  const { prop: u, defaultProp: f, onChange: p, caller: g } = l, h = u !== void 0, v = yb(p), S = [{ ...r, state: f }];
  o && S.push(o);
  const [x, y] = b.useReducer(
    (R, j) => {
      if (j.type === Yx)
        return { ...R, state: j.state };
      const A = n(R, j);
      return h && !Object.is(A.state, R.state) && v(A.state), A;
    },
    ...S
  ), _ = x.state, E = b.useRef(_);
  b.useEffect(() => {
    E.current !== _ && (E.current = _, h || v(_));
  }, [_, E, h]);
  const w = b.useMemo(() => u !== void 0 ? { ...x, state: u } : x, [x, u]);
  return b.useEffect(() => {
    h && !Object.is(u, x.state) && y({ type: Yx, state: u });
  }, [u, x.state, h]), [w, y];
}
fo(TR, "useControllableStateReducer");
var AR = Object.defineProperty, Tp = (n, l) => AR(n, "name", { value: l, configurable: !0 }), Tf = !1;
function _b() {
  const [n, l] = b.useState(Tf);
  return b.useEffect(() => {
    Tf || (Tf = !0, l(!0));
  }, []), n;
}
Tp(_b, "useIsHydrated");
var Cb = pl[" useSyncExternalStore ".trim().toString()];
function wb() {
  return () => {
  };
}
Tp(wb, "subscribe");
function Rb() {
  return Cb(
    wb,
    () => !0,
    () => !1
  );
}
Tp(Rb, "useIsHydratedModern");
var OR = typeof Cb == "function" ? Rb : _b, NR = Object.defineProperty, MR = (n, l) => NR(n, "name", { value: l, configurable: !0 });
function Ap(n) {
  const [l, r] = b.useState(void 0);
  return st(() => {
    if (n) {
      r({ width: n.offsetWidth, height: n.offsetHeight });
      let o = 0;
      const u = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const p = f[0];
        window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
          let g, h;
          if ("borderBoxSize" in p) {
            const v = p.borderBoxSize, S = Array.isArray(v) ? v[0] : v;
            g = S.inlineSize, h = S.blockSize;
          } else
            g = n.offsetWidth, h = n.offsetHeight;
          r({ width: g, height: h });
        });
      });
      return u.observe(n, { box: "border-box" }), () => {
        window.cancelAnimationFrame(o), u.unobserve(n);
      };
    } else
      r(void 0);
  }, [n]), l;
}
MR(Ap, "useSize");
var zR = Object.defineProperty, _i = (n, l) => zR(n, "name", { value: l, configurable: !0 });
function Eb(n, l) {
  return b.useReducer((r, o) => l[r][o] ?? r, n);
}
_i(Eb, "useStateMachine");
var po = /* @__PURE__ */ _i((n) => {
  const { present: l, children: r } = n, o = jb(l), u = typeof r == "function" ? r({ present: o.isPresent }) : b.Children.only(r), f = Db(o.ref, Tb(u));
  return typeof r == "function" || o.isPresent ? b.cloneElement(u, { ref: f }) : null;
}, "Presence");
function jb(n) {
  const [l, r] = b.useState(), o = b.useRef(null), u = b.useRef(n), f = b.useRef("none"), p = b.useRef(void 0), g = n ? "mounted" : "unmounted", [h, v] = Eb(g, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: {
      MOUNT: "mounted"
    }
  });
  return b.useEffect(() => {
    h === "mounted" ? (f.current = p.current ?? ka(o.current), p.current = void 0) : f.current = "none";
  }, [h]), st(() => {
    const S = o.current, x = u.current;
    if (x !== n) {
      const _ = f.current, E = ka(S);
      n ? (p.current = E, v("MOUNT")) : E === "none" || (S == null ? void 0 : S.display) === "none" ? v("UNMOUNT") : v(x && _ !== E ? "ANIMATION_OUT" : "UNMOUNT"), u.current = n;
    }
  }, [n, v]), st(() => {
    if (l) {
      let S;
      const x = l.ownerDocument.defaultView ?? window, y = /* @__PURE__ */ _i((E) => {
        const R = ka(o.current).includes(CSS.escape(E.animationName));
        if (E.target === l && R && (v("ANIMATION_END"), !u.current)) {
          const j = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", S = x.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = j);
          });
        }
      }, "handleAnimationEnd"), _ = /* @__PURE__ */ _i((E) => {
        E.target === l && (f.current = ka(o.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", _), l.addEventListener("animationcancel", y), l.addEventListener("animationend", y), () => {
        x.clearTimeout(S), l.removeEventListener("animationstart", _), l.removeEventListener("animationcancel", y), l.removeEventListener("animationend", y);
      };
    } else
      v("ANIMATION_END");
  }, [l, v]), {
    isPresent: ["mounted", "unmountSuspended"].includes(h),
    ref: b.useCallback((S) => {
      if (S) {
        const x = getComputedStyle(S);
        o.current = x, p.current = ka(x);
      } else
        o.current = null;
      r(S);
    }, [])
  };
}
_i(jb, "usePresence");
function Kf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
_i(Kf, "setRef");
function Db(...n) {
  const l = b.useRef(n);
  return l.current = n, b.useCallback((r) => {
    const o = l.current;
    let u = !1;
    const f = o.map((p) => {
      const g = Kf(p, r);
      return !u && typeof g == "function" && (u = !0), g;
    });
    if (u)
      return () => {
        for (let p = 0; p < f.length; p++) {
          const g = f[p];
          typeof g == "function" ? g() : Kf(o[p], null);
        }
      };
  }, []);
}
_i(Db, "useStableComposedRefs");
function ka(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
_i(ka, "getAnimationName");
function Tb(n) {
  var o, u;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (u = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : u.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
_i(Tb, "getElementRef");
var $l = Oy(), IR = Object.defineProperty, Ab = (n, l) => IR(n, "name", { value: l, configurable: !0 });
function BR(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
Ab(BR, "isFunction");
function Ob(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
Ab(Ob, "isPromiseLike");
var HR = Object.defineProperty, Nb = (n, l) => HR(n, "name", { value: l, configurable: !0 }), $x = pl[" use ".trim().toString()], PR = Symbol.for("react.lazy");
function Op(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === PR && "_payload" in n && Ob(n._payload);
}
Nb(Op, "isLazyComponent");
function Mb(n) {
  let l = n;
  for (; Op(l) && typeof $x == "function"; )
    l = $x(l._payload);
  return l;
}
Nb(Mb, "useUnwrappedLazy");
var LR = Object.defineProperty, Wn = (n, l) => LR(n, "name", { value: l, configurable: !0 }), Xx = pl[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function sl(n) {
  const l = b.forwardRef((r, o) => {
    let { children: u, ...f } = r, p = null, g = !1;
    const h = [];
    u = Mb(u), b.Children.forEach(u, (y) => {
      var _;
      if (Hb(y)) {
        g = !0;
        const E = y;
        let w = "child" in E.props ? E.props.child : E.props.children;
        for (; Op(w) && typeof Xx == "function"; )
          w = Xx(w._payload);
        p = kR(E, w), h.push((_ = p == null ? void 0 : p.props) == null ? void 0 : _.children);
      } else
        h.push(y);
    }), p ? p = b.cloneElement(p, void 0, h) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !g && b.Children.count(u) === 1 && b.isValidElement(u) && (p = u)
    );
    const v = p ? Bb(p) : void 0, S = nt(o, v);
    if (!p) {
      if (u || u === 0)
        throw new Error(
          g ? FR(n) : VR(n)
        );
      return u;
    }
    const x = Ib(f, p.props ?? {});
    return p.type !== b.Fragment && (x.ref = o ? S : v), b.cloneElement(p, x);
  });
  return l.displayName = `${n}.Slot`, l;
}
Wn(sl, "createSlot");
var zb = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function UR(n) {
  const l = /* @__PURE__ */ Wn((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return l.displayName = `${n}.Slottable`, l.__radixId = zb, l;
}
Wn(UR, "createSlottable");
var kR = /* @__PURE__ */ Wn((n, l) => "child" in n.props ? b.isValidElement(l) ? b.cloneElement(l, void 0, n.props.children(l.props.children)) : null : b.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function Ib(n, l) {
  const r = { ...l };
  for (const o in l) {
    const u = n[o], f = l[o];
    /^on[A-Z]/.test(o) ? u && f ? r[o] = (...g) => {
      const h = f(...g);
      return u(...g), h;
    } : u && (r[o] = u) : o === "style" ? r[o] = { ...u, ...f } : o === "className" ? r[o] = [u, f].filter(Boolean).join(" ") : o === "aria-describedby" && (r[o] = Pb(f, u));
  }
  return { ...n, ...r };
}
Wn(Ib, "mergeProps");
function Bb(n) {
  var o, u;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (u = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : u.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
Wn(Bb, "getElementRef");
function Hb(n) {
  return b.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === zb;
}
Wn(Hb, "isSlottable");
function Pb(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Wn(Pb, "concatAriaDescribedby");
var VR = /* @__PURE__ */ Wn((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), FR = /* @__PURE__ */ Wn((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), GR = Object.defineProperty, qR = (n, l) => GR(n, "name", { value: l, configurable: !0 }), YR = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
], ct = YR.reduce((n, l) => {
  const r = /* @__PURE__ */ sl(`Primitive.${l}`), o = b.forwardRef((u, f) => {
    const { asChild: p, ...g } = u, h = p ? r : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ d.jsx(h, { ...g, ref: f });
  });
  return o.displayName = `Primitive.${l}`, { ...n, [l]: o };
}, {});
function Lb(n, l) {
  n && $l.flushSync(() => n.dispatchEvent(l));
}
qR(Lb, "dispatchDiscreteCustomEvent");
var $R = Object.defineProperty, Ci = (n, l) => $R(n, "name", { value: l, configurable: !0 }), Np = "Checkbox", [XR, Q2] = /* @__PURE__ */ Yl(Np), [QR, Mp] = XR(Np);
function Ub(n) {
  const {
    __scopeCheckbox: l,
    checked: r,
    children: o,
    defaultChecked: u,
    disabled: f,
    form: p,
    name: g,
    onCheckedChange: h,
    required: v,
    value: S = "on",
    // @ts-expect-error
    internal_do_not_use_render: x
  } = n, [y, _] = io({
    prop: r,
    defaultProp: u ?? !1,
    onChange: h,
    caller: Np
  }), [E, w] = b.useState(null), [R, j] = b.useState(null), [A, D] = b.useState(null), N = OR(), M = E ? !!p || !!E.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !N
  ), H = {
    checked: y,
    disabled: f,
    setChecked: _,
    control: E,
    setControl: w,
    name: g,
    form: p,
    value: S,
    userClick: A,
    onUserClick: D,
    required: v,
    defaultChecked: Cn(u) ? !1 : u,
    isFormControl: M,
    bubbleInput: R,
    setBubbleInput: j
  };
  return /* @__PURE__ */ d.jsx(
    QR,
    {
      scope: l,
      ...H,
      children: kb(x) ? x(H) : o
    }
  );
}
Ci(Ub, "CheckboxProvider");
var ZR = "CheckboxTrigger", KR = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Ci(function({ __scopeCheckbox: l, onKeyDown: r, onClick: o, ...u }, f) {
    const {
      control: p,
      value: g,
      disabled: h,
      checked: v,
      required: S,
      setControl: x,
      setChecked: y,
      onUserClick: _,
      isFormControl: E,
      bubbleInput: w
    } = Mp(ZR, l), R = nt(f, x), j = b.useRef(v);
    return b.useEffect(() => {
      const A = p == null ? void 0 : p.form;
      if (A) {
        const D = /* @__PURE__ */ Ci(() => y(j.current), "reset");
        return A.addEventListener("reset", D), () => A.removeEventListener("reset", D);
      }
    }, [p, y]), /* @__PURE__ */ d.jsx(
      ct.button,
      {
        type: "button",
        role: "checkbox",
        "aria-checked": Cn(v) ? "mixed" : v,
        "aria-required": S,
        "data-state": zp(v),
        "data-disabled": h ? "" : void 0,
        disabled: h,
        value: g,
        ...u,
        ref: R,
        onKeyDown: Ke(r, (A) => {
          A.key === "Enter" && A.preventDefault();
        }),
        onClick: Ke(o, (A) => {
          const D = A.isPropagationStopped();
          _({
            requestedChecked: Cn(v) ? !0 : !v,
            hasConsumerStoppedPropagation: D
          }), y((N) => Cn(N) ? !0 : !N), w && E && (D || A.stopPropagation());
        })
      }
    );
  }, "CheckboxTrigger")
), JR = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function(l, r) {
    const {
      __scopeCheckbox: o,
      name: u,
      checked: f,
      defaultChecked: p,
      required: g,
      disabled: h,
      value: v,
      onCheckedChange: S,
      form: x,
      ...y
    } = l;
    return /* @__PURE__ */ d.jsx(
      Ub,
      {
        __scopeCheckbox: o,
        checked: f,
        defaultChecked: p,
        disabled: h,
        required: g,
        onCheckedChange: S,
        name: u,
        form: x,
        value: v,
        internal_do_not_use_render: ({ isFormControl: _ }) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
          /* @__PURE__ */ d.jsx(
            KR,
            {
              ...y,
              ref: r,
              __scopeCheckbox: o
            }
          ),
          _ && /* @__PURE__ */ d.jsx(
            nE,
            {
              __scopeCheckbox: o
            }
          )
        ] })
      }
    );
  }, "Checkbox")
), WR = "CheckboxIndicator", eE = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function(l, r) {
    const { __scopeCheckbox: o, forceMount: u, ...f } = l, p = Mp(WR, o);
    return /* @__PURE__ */ d.jsx(
      po,
      {
        present: u || Cn(p.checked) || p.checked === !0,
        children: /* @__PURE__ */ d.jsx(
          ct.span,
          {
            "data-state": zp(p.checked),
            "data-disabled": p.disabled ? "" : void 0,
            ...f,
            ref: r,
            style: { pointerEvents: "none", ...l.style }
          }
        )
      }
    );
  }, "CheckboxIndicator")
), tE = "CheckboxBubbleInput", nE = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function({ __scopeCheckbox: l, onClick: r, ...o }, u) {
    const {
      control: f,
      userClick: p,
      checked: g,
      defaultChecked: h,
      required: v,
      disabled: S,
      name: x,
      value: y,
      form: _,
      bubbleInput: E,
      setBubbleInput: w
    } = Mp(tE, l), R = nt(u, w), j = Ap(f), A = b.useRef(!1), D = b.useRef(g), N = b.useRef(p), M = b.useRef(null);
    b.useEffect(() => {
      const L = E;
      if (!L) return;
      const G = window.HTMLInputElement.prototype, X = Object.getOwnPropertyDescriptor(
        G,
        "checked"
      ).set;
      if (!X) return;
      const W = D.current !== g;
      D.current = g;
      const le = p !== null && p !== N.current;
      if (N.current = p, le)
        M.current = W ? null : p, W && (L.indeterminate = Cn(g), X.call(L, Cn(g) ? !1 : g)), L.dispatchEvent(
          new Event("click", { bubbles: !p.hasConsumerStoppedPropagation })
        );
      else if (W) {
        const fe = M.current;
        M.current = null;
        const he = (fe == null ? void 0 : fe.requestedChecked) === g;
        A.current = !0, L.indeterminate = Cn(g), X.call(L, Cn(g) ? !1 : g), L.dispatchEvent(
          new Event("click", {
            bubbles: !(he && fe.hasConsumerStoppedPropagation)
          })
        ), A.current = !1;
      }
    }, [E, g, p]);
    const H = b.useRef(Cn(g) ? !1 : g);
    return /* @__PURE__ */ d.jsx(
      ct.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: h ?? H.current,
        required: v,
        disabled: S,
        name: x,
        value: y,
        form: _,
        ...o,
        tabIndex: -1,
        ref: R,
        onClick: Ke(r, (L) => {
          A.current && L.stopPropagation();
        }),
        style: {
          ...o.style,
          ...j,
          position: "absolute",
          pointerEvents: "none",
          opacity: 0,
          margin: 0,
          // We transform because the input is absolutely positioned but we have
          // rendered it **after** the button. This pulls it back to sit on top
          // of the button.
          transform: "translateX(-100%)"
        }
      }
    );
  }, "CheckboxBubbleInput")
);
function kb(n) {
  return typeof n == "function";
}
Ci(kb, "isFunction");
function Cn(n) {
  return n === "indeterminate";
}
Ci(Cn, "isIndeterminate");
function zp(n) {
  return Cn(n) ? "indeterminate" : n ? "checked" : "unchecked";
}
Ci(zp, "getState");
var iE = Object.defineProperty, lE = (n, l) => iE(n, "name", { value: l, configurable: !0 }), aE = pl[" useId ".trim().toString()] || (() => {
}), rE = 0;
function qa(n) {
  const [l, r] = b.useState(aE());
  return st(() => {
    n || r((o) => o ?? String(rE++));
  }, [n]), n || (l ? `radix-${l}` : "");
}
lE(qa, "useId");
var oE = Object.defineProperty, sE = (n, l) => oE(n, "name", { value: l, configurable: !0 }), Qx = pl[" useInsertionEffect ".trim().toString()];
function Zn(n) {
  const l = b.useRef(n);
  return typeof Qx == "function" ? Qx(() => {
    l.current = n;
  }) : st(() => {
    l.current = n;
  }), b.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
sE(Zn, "useCallbackRef");
var cE = Object.defineProperty, vt = (n, l) => cE(n, "name", { value: l, configurable: !0 }), Jf = "dismissableLayer.update", uE = "dismissableLayer.pointerDownOutside", dE = "dismissableLayer.focusOutside", Zx, Vb = b.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), Fb = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ vt(function(l, r) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: u = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: p,
      onFocusOutside: g,
      onInteractOutside: h,
      onDismiss: v,
      ...S
    } = l, x = b.useContext(Vb), [y, _] = b.useState(null), E = (y == null ? void 0 : y.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, w] = b.useState({}), R = nt(r, _), j = Array.from(x.layers), [A] = [
      ...x.layersWithOutsidePointerEventsDisabled
    ].slice(-1), D = A ? j.indexOf(A) : -1, N = y ? j.indexOf(y) : -1, M = x.layersWithOutsidePointerEventsDisabled.size > 0 || o, H = N >= D, L = b.useRef(!1), G = qb(
      (le) => {
        p == null || p(le), h == null || h(le), le.defaultPrevented || v == null || v();
      },
      {
        ownerDocument: E,
        deferPointerDownOutside: u,
        isDeferredPointerDownOutsideRef: L,
        dismissableSurfaces: x.dismissableSurfaces,
        shouldHandlePointerDownOutside: b.useCallback(
          (le) => {
            if (!(le instanceof Node))
              return !1;
            const fe = [...x.branches].some(
              (he) => he.contains(le)
            );
            return H && !fe;
          },
          [x.branches, H]
        )
      }
    ), k = Yb((le) => {
      if (u && L.current)
        return;
      const fe = le.target;
      [...x.branches].some((ge) => ge.contains(fe)) || (g == null || g(le), h == null || h(le), le.defaultPrevented || v == null || v());
    }, E), X = y ? N === j.length - 1 : !1, W = Zn((le) => {
      le.key === "Escape" && (le.isComposing || le.keyCode === 229 || (f == null || f(le), !le.defaultPrevented && v && (le.preventDefault(), v())));
    });
    return b.useEffect(() => {
      if (X)
        return E.addEventListener("keydown", W, { capture: !0 }), () => E.removeEventListener("keydown", W, { capture: !0 });
    }, [E, X, W]), b.useEffect(() => {
      if (y)
        return o && (x.layersWithOutsidePointerEventsDisabled.size === 0 && (Zx = E.body.style.pointerEvents, E.body.style.pointerEvents = "none"), x.layersWithOutsidePointerEventsDisabled.add(y)), x.layers.add(y), Wf(), () => {
          o && (x.layersWithOutsidePointerEventsDisabled.delete(y), x.layersWithOutsidePointerEventsDisabled.size === 0 && (E.body.style.pointerEvents = Zx));
        };
    }, [y, E, o, x]), b.useEffect(() => () => {
      y && (x.layers.delete(y), x.layersWithOutsidePointerEventsDisabled.delete(y), Wf());
    }, [y, x]), b.useEffect(() => {
      const le = /* @__PURE__ */ vt(() => w({}), "handleUpdate");
      return document.addEventListener(Jf, le), () => document.removeEventListener(Jf, le);
    }, []), /* @__PURE__ */ d.jsx(
      ct.div,
      {
        ...S,
        ref: R,
        style: {
          pointerEvents: M ? H ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: Ke(l.onFocusCapture, k.onFocusCapture),
        onBlurCapture: Ke(l.onBlurCapture, k.onBlurCapture),
        onPointerDownCapture: Ke(
          l.onPointerDownCapture,
          G.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), Kx = /* @__PURE__ */ vt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Gb() {
  const n = b.useContext(Vb), [l, r] = b.useState(null);
  return b.useEffect(() => {
    if (l)
      return n.dismissableSurfaces.add(l), l.addEventListener("click", Kx), () => {
        n.dismissableSurfaces.delete(l), l.removeEventListener("click", Kx);
      };
  }, [l, n.dismissableSurfaces]), r;
}
vt(Gb, "useDismissableLayerSurface");
var fE = /* @__PURE__ */ vt(() => !0, "IS_TRUE");
function qb(n, l) {
  const {
    ownerDocument: r = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: u,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: p = fE
  } = l, g = Zn(n), h = b.useRef(!1), v = b.useRef(!1), S = b.useRef(/* @__PURE__ */ new Map()), x = b.useRef((y) => {
  });
  return b.useEffect(() => {
    let y = !0;
    const _ = /* @__PURE__ */ new Set();
    function E() {
      v.current = !1, u.current = !1, S.current.clear();
    }
    vt(E, "resetOutsideInteraction");
    function w() {
      return Array.from(S.current.values()).some(Boolean);
    }
    vt(w, "isOutsideInteractionIntercepted");
    function R(M) {
      if (!v.current)
        return;
      const H = M.target;
      if (H instanceof Node && [...f].some((G) => G.contains(H)) || S.current.set(M.type, !0), M.type === "click") {
        const G = window.setTimeout(() => {
          _.delete(G), v.current && x.current(M);
        }, 0);
        _.add(G);
      }
    }
    vt(R, "handleInteractionCapture");
    function j(M) {
      v.current && S.current.set(M.type, !1);
    }
    vt(j, "handleInteractionBubble");
    const A = /* @__PURE__ */ vt((M) => {
      if (M.target && !h.current) {
        let H = function() {
          r.removeEventListener("click", x.current);
          const G = w();
          E(), G || Ip(
            uE,
            g,
            L,
            { discrete: !0 }
          );
        };
        if (vt(H, "handleAndDispatchPointerDownOutsideEvent"), !p(M.target)) {
          r.removeEventListener("click", x.current), E(), h.current = !1;
          return;
        }
        const L = { originalEvent: M };
        v.current = !0, u.current = o && M.button === 0, S.current.clear(), !o || M.button !== 0 ? H() : (r.removeEventListener("click", x.current), x.current = (G) => {
          if (G.isTrusted) {
            H();
            return;
          }
          queueMicrotask(() => {
            y && v.current && H();
          });
        }, r.addEventListener("click", x.current, { once: !0 }));
      } else
        r.removeEventListener("click", x.current), E();
      h.current = !1;
    }, "handlePointerDown"), D = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const M of D)
      r.addEventListener(M, R, !0), r.addEventListener(M, j);
    const N = window.setTimeout(() => {
      _.delete(N), r.addEventListener("pointerdown", A);
    }, 0);
    return _.add(N), () => {
      y = !1, E();
      for (const M of _)
        window.clearTimeout(M);
      r.removeEventListener("pointerdown", A), r.removeEventListener("click", x.current);
      for (const M of D)
        r.removeEventListener(M, R, !0), r.removeEventListener(M, j);
    };
  }, [
    r,
    g,
    o,
    u,
    f,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ vt(() => h.current = !0, "onPointerDownCapture")
  };
}
vt(qb, "usePointerDownOutside");
function Yb(n, l = globalThis == null ? void 0 : globalThis.document) {
  const r = Zn(n), o = b.useRef(!1);
  return b.useEffect(() => {
    const u = /* @__PURE__ */ vt((f) => {
      f.target && !o.current && Ip(dE, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", u), () => l.removeEventListener("focusin", u);
  }, [l, r]), {
    onFocusCapture: /* @__PURE__ */ vt(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ vt(() => o.current = !1, "onBlurCapture")
  };
}
vt(Yb, "useFocusOutside");
function Wf() {
  const n = new CustomEvent(Jf);
  document.dispatchEvent(n);
}
vt(Wf, "dispatchUpdate");
function Ip(n, l, r, { discrete: o }) {
  const u = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  l && u.addEventListener(n, l, { once: !0 }), o ? Lb(u, f) : u.dispatchEvent(f);
}
vt(Ip, "handleAndDispatchCustomEvent");
var pE = Object.defineProperty, mt = (n, l) => pE(n, "name", { value: l, configurable: !0 }), Af = "focusScope.autoFocusOnMount", Of = "focusScope.autoFocusOnUnmount", Jx = { bubbles: !1, cancelable: !0 }, $b = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ mt(function(l, r) {
    const {
      loop: o = !1,
      trapped: u = !1,
      branches: f,
      onMountAutoFocus: p,
      onUnmountAutoFocus: g,
      ...h
    } = l, [v, S] = b.useState(null), x = Zn(p), y = Zn(g), _ = b.useRef(null), E = nt(r, S), w = b.useRef(f);
    b.useEffect(() => {
      w.current = f;
    });
    const R = b.useCallback(
      (D) => {
        if (!D)
          return !1;
        if (v != null && v.contains(D))
          return !0;
        const N = w.current;
        return N ? N.some((M) => M.contains(D)) : !1;
      },
      [v]
    ), j = b.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    b.useEffect(() => {
      if (!u)
        return;
      function D(L) {
        if (j.paused || !v)
          return;
        const G = L.target;
        R(G) ? _.current = G : xi(_.current, { select: !0 });
      }
      mt(D, "handleFocusIn");
      function N(L) {
        if (j.paused || !v)
          return;
        const G = L.relatedTarget;
        G !== null && (R(G) || xi(_.current, { select: !0 }));
      }
      mt(N, "handleFocusOut");
      function M(L) {
        if (document.activeElement === document.body && !R(_.current)) {
          for (const k of L)
            if (k.removedNodes.length > 0) {
              xi(v);
              return;
            }
        }
      }
      mt(M, "handleMutations"), document.addEventListener("focusin", D), document.addEventListener("focusout", N);
      const H = new MutationObserver(M);
      return v && H.observe(v, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", D), document.removeEventListener("focusout", N), H.disconnect();
      };
    }, [u, v, j.paused, R]), b.useEffect(() => {
      if (v) {
        Wx.add(j);
        const D = document.activeElement;
        if (!v.contains(D)) {
          const M = new CustomEvent(Af, Jx);
          v.addEventListener(Af, x), v.dispatchEvent(M), M.defaultPrevented || (Kb(n0(Bp(v)), { select: !0 }), document.activeElement === D && xi(v));
        }
        return () => {
          v.removeEventListener(Af, x);
          const M = v.ownerDocument, H = CustomEvent;
          setTimeout(() => {
            const L = new H(Of, Jx);
            v.addEventListener(Of, y), v.dispatchEvent(L), L.defaultPrevented || xi(D ?? M.body, { select: !0 }), v.removeEventListener(Of, y), Wx.remove(j);
          }, 0);
        };
      }
    }, [v, x, y, j]);
    const A = b.useCallback(
      (D) => {
        if (!o && !u || j.paused || D.nativeEvent.isComposing || D.keyCode === 229)
          return;
        const N = D.key === "Tab" && !D.altKey && !D.ctrlKey && !D.metaKey, M = document.activeElement;
        if (N && M) {
          const H = D.currentTarget, [L, G] = Jb(H);
          L && G ? !D.shiftKey && M === G ? (D.preventDefault(), o && xi(L, { select: !0 })) : D.shiftKey && M === L && (D.preventDefault(), o && xi(G, { select: !0 })) : M === H && D.preventDefault();
        }
      },
      [o, u, j.paused]
    );
    return /* @__PURE__ */ d.jsx(ct.div, { tabIndex: -1, ...h, ref: E, onKeyDown: A });
  }, "FocusScope")
), Xb = b.createContext(null);
function Qb({ registry: n, children: l }) {
  return n ? /* @__PURE__ */ d.jsx(Xb.Provider, { value: n, children: l }) : l;
}
mt(Qb, "FocusScopeBranchProvider");
function Zb() {
  const [n, l] = b.useState([]), r = b.useMemo(
    () => ({
      add: /* @__PURE__ */ mt((o) => l((u) => u.includes(o) ? u : [...u, o]), "add"),
      remove: /* @__PURE__ */ mt((o) => l((u) => u.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
mt(Zb, "useFocusScopeBranchRegistry");
function gE(n) {
  const l = b.useContext(Xb);
  b.useEffect(() => {
    if (!(!n || !l))
      return l.add(n), () => l.remove(n);
  }, [n, l]);
}
mt(gE, "useFocusScopeBranch");
function Kb(n, { select: l = !1 } = {}) {
  const r = document.activeElement;
  for (const o of n)
    if (xi(o, { select: l }), document.activeElement !== r) return;
}
mt(Kb, "focusFirst");
function Jb(n) {
  const l = Bp(n), r = ep(l, n), o = ep(l.reverse(), n);
  return [r, o];
}
mt(Jb, "getTabbableEdges");
function Bp(n) {
  const l = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ mt((u) => {
      const f = u.tagName === "INPUT" && u.type === "hidden";
      return u.disabled || u.hidden || f ? NodeFilter.FILTER_SKIP : u.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    l.push(o.currentNode);
  return l;
}
mt(Bp, "getTabbableCandidates");
function ep(n, l) {
  const r = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(r ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : Wb(o, { upTo: l })))
      return o;
}
mt(ep, "findVisible");
function Wb(n, { upTo: l }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (l !== void 0 && n === l) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
mt(Wb, "isHidden");
function e0(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
mt(e0, "isSelectableInput");
function xi(n, { select: l = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && e0(n) && l && n.select();
  }
}
mt(xi, "focus");
var Wx = t0();
function t0() {
  let n = [];
  return {
    add(l) {
      const r = n[0];
      l !== r && (r == null || r.pause()), n = tp(n, l), n.unshift(l);
    },
    remove(l) {
      var r;
      n = tp(n, l), (r = n[0]) == null || r.resume();
    }
  };
}
mt(t0, "createFocusScopesStack");
function tp(n, l) {
  const r = [...n], o = r.indexOf(l);
  return o !== -1 && r.splice(o, 1), r;
}
mt(tp, "arrayRemove");
function n0(n) {
  return n.filter((l) => l.tagName !== "A");
}
mt(n0, "removeLinks");
var mE = Object.defineProperty, hE = (n, l) => mE(n, "name", { value: l, configurable: !0 }), i0 = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ hE(function(l, r) {
    var h;
    const { container: o, ...u } = l, [f, p] = b.useState(!1);
    st(() => p(!0), []);
    const g = o || f && ((h = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : h.body);
    return g ? $l.createPortal(/* @__PURE__ */ d.jsx(ct.div, { ...u, ref: r }), g) : null;
  }, "Portal")
), vE = Object.defineProperty, Hp = (n, l) => vE(n, "name", { value: l, configurable: !0 }), Xs = 0, $n = null;
function xE(n) {
  return _c(), n.children;
}
Hp(xE, "FocusGuards");
function _c() {
  b.useEffect(() => {
    $n || ($n = { start: np(), end: np() });
    const { start: n, end: l } = $n;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), Xs++, () => {
      Xs === 1 && ($n == null || $n.start.remove(), $n == null || $n.end.remove(), $n = null), Xs = Math.max(0, Xs - 1);
    };
  }, []);
}
Hp(_c, "useFocusGuards");
function np() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Hp(np, "createFocusGuard");
var Xn = function() {
  return Xn = Object.assign || function(l) {
    for (var r, o = 1, u = arguments.length; o < u; o++) {
      r = arguments[o];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (l[f] = r[f]);
    }
    return l;
  }, Xn.apply(this, arguments);
};
function l0(n, l) {
  var r = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && l.indexOf(o) < 0 && (r[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var u = 0, o = Object.getOwnPropertySymbols(n); u < o.length; u++)
      l.indexOf(o[u]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[u]) && (r[o[u]] = n[o[u]]);
  return r;
}
function yE(n, l, r) {
  if (r || arguments.length === 2) for (var o = 0, u = l.length, f; o < u; o++)
    (f || !(o in l)) && (f || (f = Array.prototype.slice.call(l, 0, o)), f[o] = l[o]);
  return n.concat(f || Array.prototype.slice.call(l));
}
var ic = "right-scroll-bar-position", lc = "width-before-scroll-bar", bE = "with-scroll-bars-hidden", SE = "--removed-body-scroll-bar-size";
function Nf(n, l) {
  return typeof n == "function" ? n(l) : n && (n.current = l), n;
}
function _E(n, l) {
  var r = b.useState(function() {
    return {
      // value
      value: n,
      // last callback
      callback: l,
      // "memoized" public interface
      facade: {
        get current() {
          return r.value;
        },
        set current(o) {
          var u = r.value;
          u !== o && (r.value = o, r.callback(o, u));
        }
      }
    };
  })[0];
  return r.callback = l, r.facade;
}
var CE = typeof window < "u" ? b.useLayoutEffect : b.useEffect, ey = /* @__PURE__ */ new WeakMap();
function wE(n, l) {
  var r = _E(null, function(o) {
    return n.forEach(function(u) {
      return Nf(u, o);
    });
  });
  return CE(function() {
    var o = ey.get(r);
    if (o) {
      var u = new Set(o), f = new Set(n), p = r.current;
      u.forEach(function(g) {
        f.has(g) || Nf(g, null);
      }), f.forEach(function(g) {
        u.has(g) || Nf(g, p);
      });
    }
    ey.set(r, n);
  }, [n]), r;
}
function RE(n) {
  return n;
}
function EE(n, l) {
  l === void 0 && (l = RE);
  var r = [], o = !1, u = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return r.length ? r[r.length - 1] : n;
    },
    useMedium: function(f) {
      var p = l(f, o);
      return r.push(p), function() {
        r = r.filter(function(g) {
          return g !== p;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; r.length; ) {
        var p = r;
        r = [], p.forEach(f);
      }
      r = {
        push: function(g) {
          return f(g);
        },
        filter: function() {
          return r;
        }
      };
    },
    assignMedium: function(f) {
      o = !0;
      var p = [];
      if (r.length) {
        var g = r;
        r = [], g.forEach(f), p = r;
      }
      var h = function() {
        var S = p;
        p = [], S.forEach(f);
      }, v = function() {
        return Promise.resolve().then(h);
      };
      v(), r = {
        push: function(S) {
          p.push(S), v();
        },
        filter: function(S) {
          return p = p.filter(S), r;
        }
      };
    }
  };
  return u;
}
function jE(n) {
  n === void 0 && (n = {});
  var l = EE(null);
  return l.options = Xn({ async: !0, ssr: !1 }, n), l;
}
var a0 = function(n) {
  var l = n.sideCar, r = l0(n, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = l.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return b.createElement(o, Xn({}, r));
};
a0.isSideCarExport = !0;
function DE(n, l) {
  return n.useMedium(l), a0;
}
var r0 = jE(), Mf = function() {
}, Cc = b.forwardRef(function(n, l) {
  var r = b.useRef(null), o = b.useState({
    onScrollCapture: Mf,
    onWheelCapture: Mf,
    onTouchMoveCapture: Mf
  }), u = o[0], f = o[1], p = n.forwardProps, g = n.children, h = n.className, v = n.removeScrollBar, S = n.enabled, x = n.shards, y = n.sideCar, _ = n.noRelative, E = n.noIsolation, w = n.inert, R = n.allowPinchZoom, j = n.as, A = j === void 0 ? "div" : j, D = n.gapMode, N = l0(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), M = y, H = wE([r, l]), L = Xn(Xn({}, N), u);
  return b.createElement(
    b.Fragment,
    null,
    S && b.createElement(M, { sideCar: r0, removeScrollBar: v, shards: x, noRelative: _, noIsolation: E, inert: w, setCallbacks: f, allowPinchZoom: !!R, lockRef: r, gapMode: D }),
    p ? b.cloneElement(b.Children.only(g), Xn(Xn({}, L), { ref: H })) : b.createElement(A, Xn({}, L, { className: h, ref: H }), g)
  );
});
Cc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Cc.classNames = {
  fullWidth: lc,
  zeroRight: ic
};
var TE = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function AE() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var l = TE();
  return l && n.setAttribute("nonce", l), n;
}
function OE(n, l) {
  n.styleSheet ? n.styleSheet.cssText = l : n.appendChild(document.createTextNode(l));
}
function NE(n) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(n);
}
var ME = function() {
  var n = 0, l = null;
  return {
    add: function(r) {
      n == 0 && (l = AE()) && (OE(l, r), NE(l)), n++;
    },
    remove: function() {
      n--, !n && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, zE = function() {
  var n = ME();
  return function(l, r) {
    b.useEffect(function() {
      return n.add(l), function() {
        n.remove();
      };
    }, [l && r]);
  };
}, o0 = function() {
  var n = zE(), l = function(r) {
    var o = r.styles, u = r.dynamic;
    return n(o, u), null;
  };
  return l;
}, IE = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, zf = function(n) {
  return parseInt(n || "", 10) || 0;
}, BE = function(n) {
  var l = window.getComputedStyle(document.body), r = l[n === "padding" ? "paddingLeft" : "marginLeft"], o = l[n === "padding" ? "paddingTop" : "marginTop"], u = l[n === "padding" ? "paddingRight" : "marginRight"];
  return [zf(r), zf(o), zf(u)];
}, HE = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return IE;
  var l = BE(n), r = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, o - r + l[2] - l[0])
  };
}, PE = o0(), Fa = "data-scroll-locked", LE = function(n, l, r, o) {
  var u = n.left, f = n.top, p = n.right, g = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(bE, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(g, "px ").concat(o, `;
  }
  body[`).concat(Fa, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(o, ";"),
    r === "margin" && `
    padding-left: `.concat(u, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(p, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(g, "px ").concat(o, `;
    `),
    r === "padding" && "padding-right: ".concat(g, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(ic, ` {
    right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(lc, ` {
    margin-right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(ic, " .").concat(ic, ` {
    right: 0 `).concat(o, `;
  }
  
  .`).concat(lc, " .").concat(lc, ` {
    margin-right: 0 `).concat(o, `;
  }
  
  body[`).concat(Fa, `] {
    `).concat(SE, ": ").concat(g, `px;
  }
`);
}, ty = function() {
  var n = parseInt(document.body.getAttribute(Fa) || "0", 10);
  return isFinite(n) ? n : 0;
}, UE = function() {
  b.useEffect(function() {
    return document.body.setAttribute(Fa, (ty() + 1).toString()), function() {
      var n = ty() - 1;
      n <= 0 ? document.body.removeAttribute(Fa) : document.body.setAttribute(Fa, n.toString());
    };
  }, []);
}, kE = function(n) {
  var l = n.noRelative, r = n.noImportant, o = n.gapMode, u = o === void 0 ? "margin" : o;
  UE();
  var f = b.useMemo(function() {
    return HE(u);
  }, [u]);
  return b.createElement(PE, { styles: LE(f, !l, u, r ? "" : "!important") });
}, ip = !1;
if (typeof window < "u")
  try {
    var Qs = Object.defineProperty({}, "passive", {
      get: function() {
        return ip = !0, !0;
      }
    });
    window.addEventListener("test", Qs, Qs), window.removeEventListener("test", Qs, Qs);
  } catch {
    ip = !1;
  }
var La = ip ? { passive: !1 } : !1, VE = function(n) {
  return n.tagName === "TEXTAREA";
}, s0 = function(n, l) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[l] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !VE(n) && r[l] === "visible")
  );
}, FE = function(n) {
  return s0(n, "overflowY");
}, GE = function(n) {
  return s0(n, "overflowX");
}, ny = function(n, l) {
  var r = l.ownerDocument, o = l;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var u = c0(n, o);
    if (u) {
      var f = u0(n, o), p = f[1], g = f[2];
      if (p > g)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== r.body);
  return !1;
}, qE = function(n) {
  var l = n.scrollTop, r = n.scrollHeight, o = n.clientHeight;
  return [
    l,
    r,
    o
  ];
}, YE = function(n) {
  var l = n.scrollLeft, r = n.scrollWidth, o = n.clientWidth;
  return [
    l,
    r,
    o
  ];
}, c0 = function(n, l) {
  return n === "v" ? FE(l) : GE(l);
}, u0 = function(n, l) {
  return n === "v" ? qE(l) : YE(l);
}, $E = function(n, l) {
  return n === "h" && l === "rtl" ? -1 : 1;
}, XE = function(n, l, r, o, u) {
  var f = $E(n, window.getComputedStyle(l).direction), p = f * o, g = r.target, h = l.contains(g), v = !1, S = p > 0, x = 0, y = 0;
  do {
    if (!g)
      break;
    var _ = u0(n, g), E = _[0], w = _[1], R = _[2], j = w - R - f * E;
    (E || j) && c0(n, g) && (x += j, y += E);
    var A = g.parentNode;
    g = A && A.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? A.host : A;
  } while (
    // portaled content
    !h && g !== document.body || // self content
    h && (l.contains(g) || l === g)
  );
  return (S && Math.abs(x) < 1 || !S && Math.abs(y) < 1) && (v = !0), v;
}, Zs = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, iy = function(n) {
  return [n.deltaX, n.deltaY];
}, ly = function(n) {
  return n && "current" in n ? n.current : n;
}, QE = function(n, l) {
  return n[0] === l[0] && n[1] === l[1];
}, ZE = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, KE = 0, Ua = [];
function JE(n) {
  var l = b.useRef([]), r = b.useRef([0, 0]), o = b.useRef(), u = b.useState(KE++)[0], f = b.useState(o0)[0], p = b.useRef(n);
  b.useEffect(function() {
    p.current = n;
  }, [n]), b.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(u));
      var w = yE([n.lockRef.current], (n.shards || []).map(ly), !0).filter(Boolean);
      return w.forEach(function(R) {
        return R.classList.add("allow-interactivity-".concat(u));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(u)), w.forEach(function(R) {
          return R.classList.remove("allow-interactivity-".concat(u));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var g = b.useCallback(function(w, R) {
    if ("touches" in w && w.touches.length === 2 || w.type === "wheel" && w.ctrlKey)
      return !p.current.allowPinchZoom;
    var j = Zs(w), A = r.current, D = "deltaX" in w ? w.deltaX : A[0] - j[0], N = "deltaY" in w ? w.deltaY : A[1] - j[1], M, H = w.target, L = Math.abs(D) > Math.abs(N) ? "h" : "v";
    if ("touches" in w && L === "h" && H.type === "range")
      return !1;
    var G = window.getSelection(), k = G && G.anchorNode, X = k ? k === H || k.contains(H) : !1;
    if (X)
      return !1;
    var W = ny(L, H);
    if (!W)
      return !0;
    if (W ? M = L : (M = L === "v" ? "h" : "v", W = ny(L, H)), !W)
      return !1;
    if (!o.current && "changedTouches" in w && (D || N) && (o.current = M), !M)
      return !0;
    var le = o.current || M;
    return XE(le, R, w, le === "h" ? D : N);
  }, []), h = b.useCallback(function(w) {
    var R = w;
    if (!(!Ua.length || Ua[Ua.length - 1] !== f)) {
      var j = "deltaY" in R ? iy(R) : Zs(R), A = l.current.filter(function(M) {
        return M.name === R.type && (M.target === R.target || R.target === M.shadowParent) && QE(M.delta, j);
      })[0];
      if (A && A.should) {
        R.cancelable && R.preventDefault();
        return;
      }
      if (!A) {
        var D = (p.current.shards || []).map(ly).filter(Boolean).filter(function(M) {
          return M.contains(R.target);
        }), N = D.length > 0 ? g(R, D[0]) : !p.current.noIsolation;
        N && R.cancelable && R.preventDefault();
      }
    }
  }, []), v = b.useCallback(function(w, R, j, A) {
    var D = { name: w, delta: R, target: j, should: A, shadowParent: WE(j) };
    l.current.push(D), setTimeout(function() {
      l.current = l.current.filter(function(N) {
        return N !== D;
      });
    }, 1);
  }, []), S = b.useCallback(function(w) {
    r.current = Zs(w), o.current = void 0;
  }, []), x = b.useCallback(function(w) {
    v(w.type, iy(w), w.target, g(w, n.lockRef.current));
  }, []), y = b.useCallback(function(w) {
    v(w.type, Zs(w), w.target, g(w, n.lockRef.current));
  }, []);
  b.useEffect(function() {
    return Ua.push(f), n.setCallbacks({
      onScrollCapture: x,
      onWheelCapture: x,
      onTouchMoveCapture: y
    }), document.addEventListener("wheel", h, La), document.addEventListener("touchmove", h, La), document.addEventListener("touchstart", S, La), function() {
      Ua = Ua.filter(function(w) {
        return w !== f;
      }), document.removeEventListener("wheel", h, La), document.removeEventListener("touchmove", h, La), document.removeEventListener("touchstart", S, La);
    };
  }, []);
  var _ = n.removeScrollBar, E = n.inert;
  return b.createElement(
    b.Fragment,
    null,
    E ? b.createElement(f, { styles: ZE(u) }) : null,
    _ ? b.createElement(kE, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function WE(n) {
  for (var l = null; n !== null; )
    n instanceof ShadowRoot && (l = n.host, n = n.host), n = n.parentNode;
  return l;
}
const ej = DE(r0, JE);
var Pp = b.forwardRef(function(n, l) {
  return b.createElement(Cc, Xn({}, n, { ref: l, sideCar: ej }));
});
Pp.classNames = Cc.classNames;
var tj = Object.defineProperty, Ei = (n, l) => tj(n, "name", { value: l, configurable: !0 }), eo = /* @__PURE__ */ new WeakMap(), Ks = /* @__PURE__ */ new WeakMap(), If = 0, Bf = /* @__PURE__ */ new Map(), nj = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), ij = "[aria-live], [data-radix-aria-hidden-exclude]", lp = "radix-aria-hidden-exclude-mount", ap = "radix-aria-hidden-exclude-unmount";
function lj(n) {
  n.dispatchEvent(new Event(lp, { bubbles: !0, composed: !0 }));
}
Ei(lj, "notifyExcludedElementMounted");
function aj(n) {
  n.dispatchEvent(
    new Event(ap, { bubbles: !0, composed: !0 })
  );
}
Ei(aj, "notifyExcludedElementUnmounting");
function Lp(n) {
  return n && (n.host || Lp(n.parentNode));
}
Ei(Lp, "unwrapHost");
function d0(n, l) {
  const r = /* @__PURE__ */ new Set();
  for (const o of l)
    if (n.contains(o))
      r.add(o);
    else {
      const u = Lp(o);
      u && n.contains(u) && r.add(u);
    }
  return r;
}
Ei(d0, "correctTargets");
function Up(n, l, r, o) {
  const u = d0(l, n), f = Bf.get(r) ?? /* @__PURE__ */ new WeakMap();
  Bf.set(r, f);
  const p = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new WeakSet(), h = new Set(u);
  for (const M of l.querySelectorAll(ij))
    h.add(M);
  let v = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set(), x = !1;
  return y(l, h), If++, l.addEventListener(lp, j), l.addEventListener(ap, A), () => {
    x = !0, l.removeEventListener(lp, j), l.removeEventListener(ap, A);
    for (const M of p)
      E(M);
    If--, If || (eo = /* @__PURE__ */ new WeakMap(), Ks = /* @__PURE__ */ new WeakMap(), Bf.clear());
  };
  function y(M, H) {
    v = /* @__PURE__ */ new Set(), S = new Set(h);
    for (const L of H)
      D(L);
    N(M), v.clear(), S.clear();
  }
  function _(M) {
    const H = M.getAttribute(o), L = o === "inert" ? H !== null : H !== null && H !== "false", G = (eo.get(M) || 0) + 1, k = (f.get(M) || 0) + 1;
    eo.set(M, G), f.set(M, k), p.add(M), G === 1 && L && Ks.set(M, !0), k === 1 && M.setAttribute(r, "true"), L || M.setAttribute(o, "true");
  }
  function E(M) {
    const H = eo.get(M) - 1, L = f.get(M) - 1;
    eo.set(M, H), f.set(M, L), p.delete(M), H || (Ks.has(M) || M.removeAttribute(o), Ks.delete(M)), L || M.removeAttribute(r);
  }
  function w(M) {
    for (const H of h)
      if (M.contains(H))
        return !0;
    return !1;
  }
  function R(M) {
    for (const H of h)
      if (H.contains(M))
        return !0;
    return !1;
  }
  function j(M) {
    const H = M.target;
    let L = null, G = !1, k = H;
    for (; k && k !== l; ) {
      if (p.has(k)) {
        L = k;
        break;
      }
      g.has(k) && (G = !0), k = k.parentElement;
    }
    L ? (h.add(H), E(L), y(L, [H])) : G && h.add(H);
  }
  function A(M) {
    const H = M.target;
    if (!h.has(H))
      return;
    const L = [];
    let G = H.parentElement;
    for (; G && G !== l; )
      L.push(G), G = G.parentElement;
    queueMicrotask(() => {
      if (x || H.isConnected)
        return;
      h.delete(H);
      let k = null;
      for (const X of L)
        if (X.isConnected) {
          if (w(X) || R(X))
            break;
          g.has(X) && (k = X);
        }
      if (k) {
        for (const X of p)
          k.contains(X) && E(X);
        _(k);
      }
    });
  }
  function D(M) {
    !M || v.has(M) || (v.add(M), D(M.parentNode));
  }
  function N(M) {
    if (!(!M || S.has(M))) {
      g.add(M);
      for (const H of M.children)
        if (!nj.has(H.localName))
          if (v.has(H))
            N(H);
          else
            try {
              _(H);
            } catch {
            }
    }
  }
}
Ei(Up, "applyAttributeToOthers");
function wc(n, l, r = "data-aria-hidden") {
  return Up(n, l, r, "aria-hidden");
}
Ei(wc, "hideOthers");
function f0(n, l, r = "data-inert-ed") {
  return Up(n, l, r, "inert");
}
Ei(f0, "inertOthers");
function p0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Ei(p0, "supportsInert");
function rj(n, l, r = "data-suppressed") {
  return (p0() ? f0 : wc)(n, l, r);
}
Ei(rj, "suppressOthers");
var oj = Object.defineProperty, Qt = (n, l) => oj(n, "name", { value: l, configurable: !0 }), kp = "Dialog", [g0, Z2] = /* @__PURE__ */ Yl(kp), [sj, ei] = g0(kp), cj = /* @__PURE__ */ Qt((n) => {
  const {
    __scopeDialog: l,
    children: r,
    open: o,
    defaultOpen: u,
    onOpenChange: f,
    modal: p = !0
  } = n, g = b.useRef(null), h = b.useRef(null), { nodes: v, registry: S } = Zb(), [x, y] = io({
    prop: o,
    defaultProp: u ?? !1,
    onChange: f,
    caller: kp
  }), _ = qa(), E = qa(), [w, R] = b.useState(_), [j, A] = b.useState(E), [D, N] = b.useState(() => /* @__PURE__ */ new Set()), [M, H] = b.useState(0);
  return /* @__PURE__ */ d.jsx(
    sj,
    {
      scope: l,
      triggerRef: g,
      contentRef: h,
      contentId: j || E,
      setContentId: A,
      titleId: w || _,
      setTitleId: R,
      descriptionIds: D,
      setDescriptionIds: N,
      titlePresent: M > 0,
      descriptionPresent: D.size > 0,
      setTitleCount: H,
      open: x,
      onOpenChange: y,
      onOpenToggle: b.useCallback(() => y((L) => !L), [y]),
      modal: p,
      branchNodes: v,
      branchRegistry: S,
      children: r
    }
  );
}, "Dialog"), m0 = "DialogPortal", [uj, h0] = g0(m0, {
  forceMount: void 0
}), dj = /* @__PURE__ */ Qt((n) => {
  const { __scopeDialog: l, forceMount: r, children: o, container: u } = n, f = ei(m0, l);
  return /* @__PURE__ */ d.jsx(uj, { scope: l, forceMount: r, children: b.Children.map(o, (p) => /* @__PURE__ */ d.jsx(po, { present: r || f.open, children: /* @__PURE__ */ d.jsx(i0, { asChild: !0, container: u, children: p }) })) });
}, "DialogPortal"), rp = "DialogOverlay", fj = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const o = h0(rp, l.__scopeDialog), { forceMount: u = o.forceMount, ...f } = l, p = ei(rp, l.__scopeDialog);
    return p.modal ? /* @__PURE__ */ d.jsx(po, { present: u || p.open, children: /* @__PURE__ */ d.jsx(gj, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), pj = /* @__PURE__ */ sl("DialogOverlay.RemoveScroll"), gj = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, ...u } = l, f = ei(rp, o), p = Gb(), g = nt(r, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ d.jsx(
        Pp,
        {
          as: pj,
          allowPinchZoom: !0,
          shards: b.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((h) => ({ current: h }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ d.jsx(
            ct.div,
            {
              "data-state": Vp(f.open),
              ...u,
              ref: g,
              style: { pointerEvents: "auto", ...u.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), lo = "DialogContent", mj = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const o = h0(lo, l.__scopeDialog), { forceMount: u = o.forceMount, ...f } = l, p = ei(lo, l.__scopeDialog);
    return /* @__PURE__ */ d.jsx(po, { present: u || p.open, children: p.modal ? /* @__PURE__ */ d.jsx(hj, { ...f, ref: r }) : /* @__PURE__ */ d.jsx(vj, { ...f, ref: r }) });
  }, "DialogContent")
), hj = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const o = ei(lo, l.__scopeDialog), u = b.useRef(null), f = nt(r, o.contentRef, u);
    return b.useEffect(() => {
      const p = u.current;
      if (p) {
        const g = p.ownerDocument;
        return wc(/* @__PURE__ */ new Set([p]), g.body);
      }
    }, []), /* @__PURE__ */ d.jsx(
      v0,
      {
        ...l,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: Ke(l.onCloseAutoFocus, (p) => {
          var g;
          p.preventDefault(), (g = o.triggerRef.current) == null || g.focus();
        }),
        onPointerDownOutside: Ke(l.onPointerDownOutside, (p) => {
          const g = p.detail.originalEvent, h = g.button === 0 && g.ctrlKey === !0;
          (g.button === 2 || h) && p.preventDefault();
        }),
        onFocusOutside: Ke(
          l.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), vj = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const o = ei(lo, l.__scopeDialog), u = b.useRef(!1), f = b.useRef(!1);
    return /* @__PURE__ */ d.jsx(
      v0,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var g, h;
          (g = l.onCloseAutoFocus) == null || g.call(l, p), p.defaultPrevented || (u.current || (h = o.triggerRef.current) == null || h.focus(), p.preventDefault()), u.current = !1, f.current = !1;
        },
        onInteractOutside: (p) => {
          var v, S;
          (v = l.onInteractOutside) == null || v.call(l, p), p.defaultPrevented || (u.current = !0, p.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const g = p.target;
          ((S = o.triggerRef.current) == null ? void 0 : S.contains(g)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && f.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), v0 = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const {
      __scopeDialog: o,
      trapFocus: u,
      onOpenAutoFocus: f,
      onCloseAutoFocus: p,
      "aria-describedby": g,
      children: h,
      id: v,
      ...S
    } = l, x = ei(lo, o);
    _c();
    const { setContentId: y } = x;
    return st(() => (y(Rc(v) || void 0), () => y(void 0)), [v, y]), /* @__PURE__ */ d.jsx(Qb, { registry: x.branchRegistry, children: /* @__PURE__ */ d.jsx(
      $b,
      {
        asChild: !0,
        loop: !0,
        trapped: u,
        branches: x.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ d.jsx(
          Fb,
          {
            role: "dialog",
            id: x.contentId,
            "aria-labelledby": x.titlePresent ? x.titleId : void 0,
            "aria-describedby": x.descriptionPresent ? x0(g, ...x.descriptionIds) : g,
            "data-state": Vp(x.open),
            ...S,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => x.onOpenChange(!1),
            children: h
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), xj = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, id: u, ...f } = l, p = ei("DialogTitle", o), { setTitleCount: g, setTitleId: h } = p;
    return st(() => (g((v) => v + 1), () => g((v) => v - 1)), [g]), st(() => (h(Rc(u) || void 0), () => h(void 0)), [u, h]), /* @__PURE__ */ d.jsx(ct.h2, { id: p.titleId, ...f, ref: r });
  }, "DialogTitle")
), yj = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, id: u, ...f } = l, p = ei("DialogDescription", o), { setDescriptionIds: g } = p, h = qa(), v = Rc(u) || h;
    return st(() => (g((S) => {
      if (S.has(v))
        return S;
      const x = new Set(S);
      return x.add(v), x;
    }), () => {
      g((S) => {
        const x = new Set(S);
        return x.delete(v), x.size === S.size ? S : x;
      });
    }), [g, v]), /* @__PURE__ */ d.jsx(ct.p, { id: v, ...f, ref: r });
  }, "DialogDescription")
), bj = "DialogClose", Sj = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, ...u } = l, f = ei(bj, o);
    return /* @__PURE__ */ d.jsx(
      ct.button,
      {
        type: "button",
        ...u,
        ref: r,
        onClick: Ke(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function x0(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of r.trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Qt(x0, "concatAriaDescribedby");
function Vp(n) {
  return n ? "open" : "closed";
}
Qt(Vp, "getState");
function Rc(n) {
  return typeof n == "number" ? String(n) : n;
}
Qt(Rc, "toValidId");
var _j = Object.defineProperty, xt = (n, l) => _j(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function y0(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Yl(l), [u, f] = r(
    l,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), p = /* @__PURE__ */ xt((w) => {
    const { scope: R, children: j } = w, A = b.useRef(null), D = b.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ d.jsx(u, { scope: R, itemMap: D, collectionRef: A, children: j });
  }, "CollectionProvider");
  p.displayName = l;
  const g = n + "CollectionSlot", h = /* @__PURE__ */ sl(g), v = b.forwardRef(
    (w, R) => {
      const { scope: j, children: A } = w, D = f(g, j), N = nt(R, D.collectionRef);
      return /* @__PURE__ */ d.jsx(h, { ref: N, children: A });
    }
  );
  v.displayName = g;
  const S = n + "CollectionItemSlot", x = "data-radix-collection-item", y = /* @__PURE__ */ sl(S), _ = b.forwardRef(
    (w, R) => {
      const { scope: j, children: A, ...D } = w, N = b.useRef(null), M = nt(R, N), H = f(S, j);
      return b.useEffect(() => (H.itemMap.set(N, { ref: N, ...D }), () => void H.itemMap.delete(N))), /* @__PURE__ */ d.jsx(y, { [x]: "", ref: M, children: A });
    }
  );
  _.displayName = S;
  function E(w) {
    const R = f(n + "CollectionConsumer", w);
    return b.useCallback(() => {
      const A = R.collectionRef.current;
      if (!A) return [];
      const D = Array.from(A.querySelectorAll(`[${x}]`));
      return Array.from(R.itemMap.values()).sort(
        (H, L) => D.indexOf(H.ref.current) - D.indexOf(L.ref.current)
      );
    }, [R.collectionRef, R.itemMap]);
  }
  return xt(E, "useCollection"), [
    { Provider: p, Slot: v, ItemSlot: _ },
    E,
    o
  ];
}
xt(y0, "createCollection");
var ay = /* @__PURE__ */ new WeakMap(), ot, cn, Js = (cn = class extends Map {
  constructor(r) {
    super(r);
    Ax(this, ot);
    mf(this, ot, [...super.keys()]), ay.set(this, !0);
  }
  set(r, o) {
    return ay.get(this) && !this.has(r) && Nt(this, ot).push(r), super.set(r, o), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(r, o, u) {
    const f = this.has(o), p = f ? this.size : this.size + 1, g = Fp(r), h = g >= 0 ? Math.min(g, p - 1) : Math.max(p + g, 0);
    if (f ? Nt(this, ot).indexOf(o) === h : h === this.size)
      return this.set(o, u), this;
    const v = Nt(this, ot).filter((x) => x !== o);
    v.splice(h, 0, o);
    const S = v.map((x) => [
      x,
      x === o ? u : this.get(x)
    ]);
    this.clear();
    for (const [x, y] of S)
      this.set(x, y);
    return this;
  }
  with(r, o, u) {
    const f = new cn(this);
    return f.insert(r, o, u), f;
  }
  before(r) {
    const o = Nt(this, ot).indexOf(r) - 1;
    if (!(o < 0))
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(r, o, u) {
    const f = Nt(this, ot).indexOf(r);
    if (f === -1)
      return this;
    const p = Nt(this, ot).indexOf(o), g = p !== -1 && p < f ? f - 1 : f;
    return this.insert(g, o, u);
  }
  after(r) {
    let o = Nt(this, ot).indexOf(r);
    if (o = o === -1 || o === this.size - 1 ? -1 : o + 1, o !== -1)
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(r, o, u) {
    const f = Nt(this, ot).indexOf(r);
    if (f === -1)
      return this;
    const p = Nt(this, ot).indexOf(o), g = p !== -1 && p <= f ? f : f + 1;
    return this.insert(g, o, u);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return mf(this, ot, []), super.clear();
  }
  delete(r) {
    const o = super.delete(r);
    return o && Nt(this, ot).splice(Nt(this, ot).indexOf(r), 1), o;
  }
  deleteAt(r) {
    const o = this.keyAt(r);
    return o !== void 0 ? this.delete(o) : !1;
  }
  at(r) {
    const o = ac(Nt(this, ot), r);
    if (o !== void 0)
      return this.get(o);
  }
  entryAt(r) {
    const o = ac(Nt(this, ot), r);
    if (o !== void 0)
      return [o, this.get(o)];
  }
  indexOf(r) {
    return Nt(this, ot).indexOf(r);
  }
  keyAt(r) {
    return ac(Nt(this, ot), r);
  }
  from(r, o) {
    const u = this.indexOf(r);
    if (u === -1)
      return;
    let f = u + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.at(f);
  }
  keyFrom(r, o) {
    const u = this.indexOf(r);
    if (u === -1)
      return;
    let f = u + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.keyAt(f);
  }
  find(r, o) {
    let u = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, u, this]))
        return f;
      u++;
    }
  }
  findIndex(r, o) {
    let u = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, u, this]))
        return u;
      u++;
    }
    return -1;
  }
  filter(r, o) {
    const u = [];
    let f = 0;
    for (const p of this)
      Reflect.apply(r, o, [p, f, this]) && u.push(p), f++;
    return new cn(u);
  }
  map(r, o) {
    const u = [];
    let f = 0;
    for (const p of this)
      u.push([p[0], Reflect.apply(r, o, [p, f, this])]), f++;
    return new cn(u);
  }
  reduce(...r) {
    const [o, u] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = 0, g = u;
    for (const h of this)
      p === 0 && !f ? g = h : g = Reflect.apply(o, this, [g, h, p, this]), p++;
    return g;
  }
  reduceRight(...r) {
    const [o, u] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = u;
    for (let g = this.size - 1; g >= 0; g--) {
      const h = this.entryAt(g);
      g === this.size - 1 && !f ? p = h : p = Reflect.apply(o, this, [p, h, g, this]);
    }
    return p;
  }
  /**
   * Sorts the dictionary in place. This method mutates the dictionary and
   * returns a reference to the same object
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  sort(r) {
    if (typeof r != "function")
      throw new TypeError("OrderedDict.sort requires a compare function");
    const o = [...this.entries()].sort(r);
    this.clear();
    for (const [u, f] of o)
      this.set(u, f);
    return this;
  }
  /**
   * Returns a copy of the dictionary with its elements sorted.
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  toSorted(r) {
    if (typeof r != "function")
      throw new TypeError("OrderedDict.toSorted requires a compare function");
    const o = [...this.entries()].sort(r);
    return new cn(o);
  }
  toReversed() {
    const r = new cn();
    for (let o = this.size - 1; o >= 0; o--) {
      const u = this.keyAt(o), f = this.get(u);
      r.set(u, f);
    }
    return r;
  }
  toSpliced(...r) {
    const o = [...this.entries()];
    return o.splice(...r), new cn(o);
  }
  slice(r, o) {
    const u = new cn();
    for (const f of Nt(this, ot).slice(r, o))
      u.set(f, this.get(f));
    return u;
  }
  every(r, o) {
    let u = 0;
    for (const f of this) {
      if (!Reflect.apply(r, o, [f, u, this]))
        return !1;
      u++;
    }
    return !0;
  }
  some(r, o) {
    let u = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, u, this]))
        return !0;
      u++;
    }
    return !1;
  }
}, ot = new WeakMap(), xt(cn, "OrderedDict"), cn);
function ac(n, l) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(n, l);
  const r = b0(n, l);
  return r === -1 ? void 0 : n[r];
}
xt(ac, "at");
function b0(n, l) {
  const r = n.length, o = Fp(l), u = o >= 0 ? o : r + o;
  return u < 0 || u >= r ? -1 : u;
}
xt(b0, "toSafeIndex");
function Fp(n) {
  return n !== n || n === 0 ? 0 : Math.trunc(n);
}
xt(Fp, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function Cj(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Yl(l), [u, f] = r(l);
  u.displayName = n + "CollectionStableContextProvider";
  const [p, g] = r(l);
  p.displayName = n + "CollectionStatefulContextProvider";
  const h = /* @__PURE__ */ xt(({ state: H, ...L }) => H ? /* @__PURE__ */ d.jsx(S, { ...L, state: H }) : /* @__PURE__ */ d.jsx(v, { ...L }), "CollectionProvider");
  h.displayName = l;
  const v = /* @__PURE__ */ xt((H) => {
    const L = A();
    return /* @__PURE__ */ d.jsx(S, { ...H, state: L });
  }, "CollectionInit");
  v.displayName = n + "CollectionInit";
  const S = /* @__PURE__ */ xt((H) => {
    const { scope: L, children: G, state: k } = H, X = b.useRef(null), [W, le] = b.useState(
      null
    ), fe = nt(X, le), [he, ge] = k, Q = b.useRef(
      new Js()
    ), ee = b.useCallback(() => {
      const K = Q.current;
      return C0(K) || K.sort(rc), K;
    }, []);
    return b.useEffect(() => {
      if (!W)
        return;
      const K = w0(() => {
        ge((oe) => {
          const q = oe.toSorted(rc);
          return q.some(([De], Je) => oe.keyAt(Je) !== De) ? q : oe;
        });
      });
      return K.observe(W, {
        childList: !0,
        subtree: !0
      }), () => {
        K.disconnect();
      };
    }, [W, ge]), /* @__PURE__ */ d.jsx(
      u,
      {
        scope: L,
        collectionElementRef: fe,
        collectionElementRefObject: X,
        getCollection: ee,
        setCollection: ge,
        registryRef: Q,
        children: /* @__PURE__ */ d.jsx(
          p,
          {
            scope: L,
            collectionElement: W,
            collection: he,
            children: G
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  S.displayName = n + "CollectionProviderImpl";
  const x = n + "CollectionSlot", y = /* @__PURE__ */ sl(x), _ = b.forwardRef(
    (H, L) => {
      const { scope: G, children: k } = H, X = f(x, G), W = nt(L, X.collectionElementRef);
      return /* @__PURE__ */ d.jsx(y, { ref: W, children: k });
    }
  );
  _.displayName = x;
  const E = n + "CollectionItemSlot", w = "data-radix-collection-item", R = /* @__PURE__ */ sl(E), j = b.forwardRef(
    (H, L) => {
      const { scope: G, children: k, ...X } = H, W = b.useRef(null), le = f(E, G), { setCollection: fe, registryRef: he } = le, ge = b.useRef(X);
      S0(ge.current, X) || (ge.current = X);
      const Q = ge.current, ee = b.useCallback(
        (q) => {
          const ae = he.current;
          q ? ae.set(q, {
            ...ge.current,
            element: q
          }) : W.current && ae.delete(W.current);
        },
        [he]
      ), K = nt(L, ee, W);
      st(() => {
        const q = W.current, ae = he.current;
        q && ae.has(q) && ae.set(q, { ...Q, element: q });
      }, [Q, he]);
      const oe = b.useRef(null);
      return b.useEffect(() => {
        const q = W.current, ae = oe.current;
        ((ae == null ? void 0 : ae.element) ?? null) === q && (!q || (ae == null ? void 0 : ae.itemData) === Q) || (oe.current = q ? { element: q, itemData: Q } : null, fe((De) => {
          const Je = new Js(De);
          return ae && ae.element !== q && Je.delete(ae.element), q && Je.set(q, { ...Q, element: q }), Je.sort(rc);
        }));
      }), b.useEffect(() => () => {
        const q = oe.current;
        oe.current = null, q && fe((ae) => {
          if (!ae.has(q.element))
            return ae;
          const De = new Js(ae);
          return De.delete(q.element), De;
        });
      }, [fe]), /* @__PURE__ */ d.jsx(R, { [w]: "", ref: K, children: k });
    }
  );
  j.displayName = E;
  function A() {
    return b.useState(new Js());
  }
  xt(A, "useInitCollection");
  function D(H) {
    const { collection: L } = g(n + "CollectionConsumer", H);
    return L;
  }
  xt(D, "useCollection");
  function N(H) {
    const { getCollection: L } = f(n + "CollectionConsumer", H);
    return L;
  }
  return xt(N, "useGetCollection"), [
    { Provider: h, Slot: _, ItemSlot: j },
    {
      createCollectionScope: o,
      useCollection: D,
      useGetCollection: N,
      useInitCollection: A
    }
  ];
}
xt(Cj, "createCollection");
function S0(n, l) {
  if (n === l) return !0;
  if (typeof n != "object" || typeof l != "object" || n == null || l == null) return !1;
  const r = Object.keys(n), o = Object.keys(l);
  if (r.length !== o.length) return !1;
  for (const u of r)
    if (!Object.prototype.hasOwnProperty.call(l, u) || n[u] !== l[u]) return !1;
  return !0;
}
xt(S0, "shallowEqual");
function _0(n, l) {
  return !!(l.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING);
}
xt(_0, "isElementPreceding");
function C0(n) {
  let l;
  for (const r of n.keys()) {
    if (l) {
      const o = l.compareDocumentPosition(r);
      if (!(o & Node.DOCUMENT_POSITION_DISCONNECTED) && o & Node.DOCUMENT_POSITION_PRECEDING)
        return !1;
    }
    l = r;
  }
  return !0;
}
xt(C0, "isInDocumentOrder");
function rc(n, l) {
  return !n[1].element || !l[1].element ? 0 : _0(n[1].element, l[1].element) ? -1 : 1;
}
xt(rc, "sortByDocumentPosition");
function w0(n) {
  return new MutationObserver((r) => {
    for (const o of r)
      if (o.type === "childList") {
        n();
        return;
      }
  });
}
xt(w0, "getChildListObserver");
var wj = Object.defineProperty, Rj = (n, l) => wj(n, "name", { value: l, configurable: !0 }), Ej = {
  LTR: "ltr"
}, jj = b.createContext(void 0);
function R0(n) {
  const l = b.useContext(jj);
  return n || l || Ej.LTR;
}
Rj(R0, "useDirection");
const Dj = ["top", "right", "bottom", "left"], cl = Math.min, yi = Math.max, dc = Math.round, Ws = Math.floor, bi = (n) => ({
  x: n,
  y: n
}), Tj = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function E0(n, l, r) {
  return yi(n, cl(l, r));
}
function wi(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function ul(n) {
  return n.split("-")[0];
}
function er(n) {
  return n.split("-")[1];
}
function Gp(n) {
  return n === "x" ? "y" : "x";
}
function qp(n) {
  return n === "y" ? "height" : "width";
}
function Qn(n) {
  const l = n[0];
  return l === "t" || l === "b" ? "y" : "x";
}
function Yp(n) {
  return Gp(Qn(n));
}
function Aj(n, l, r) {
  r === void 0 && (r = !1);
  const o = er(n), u = Yp(n), f = qp(u);
  let p = u === "x" ? o === (r ? "end" : "start") ? "right" : "left" : o === "start" ? "bottom" : "top";
  return l.reference[f] > l.floating[f] && (p = fc(p)), [p, fc(p)];
}
function Oj(n) {
  const l = fc(n);
  return [op(n), l, op(l)];
}
function op(n) {
  return n.includes("start") ? n.replace("start", "end") : n.replace("end", "start");
}
const ry = ["left", "right"], oy = ["right", "left"], Nj = ["top", "bottom"], Mj = ["bottom", "top"];
function zj(n, l, r) {
  switch (n) {
    case "top":
    case "bottom":
      return r ? l ? oy : ry : l ? ry : oy;
    case "left":
    case "right":
      return l ? Nj : Mj;
    default:
      return [];
  }
}
function Ij(n, l, r, o) {
  const u = er(n);
  let f = zj(ul(n), r === "start", o);
  return u && (f = f.map((p) => p + "-" + u), l && (f = f.concat(f.map(op)))), f;
}
function fc(n) {
  const l = ul(n);
  return Tj[l] + n.slice(l.length);
}
function Bj(n) {
  var l, r, o, u;
  return {
    top: (l = n.top) != null ? l : 0,
    right: (r = n.right) != null ? r : 0,
    bottom: (o = n.bottom) != null ? o : 0,
    left: (u = n.left) != null ? u : 0
  };
}
function j0(n) {
  return typeof n != "number" ? Bj(n) : {
    top: n,
    right: n,
    bottom: n,
    left: n
  };
}
function pc(n) {
  const {
    x: l,
    y: r,
    width: o,
    height: u
  } = n;
  return {
    width: o,
    height: u,
    top: r,
    left: l,
    right: l + o,
    bottom: r + u,
    x: l,
    y: r
  };
}
function sy(n, l, r) {
  let {
    reference: o,
    floating: u
  } = n;
  const f = Qn(l), p = Yp(l), g = qp(p), h = ul(l), v = f === "y", S = o.x + o.width / 2 - u.width / 2, x = o.y + o.height / 2 - u.height / 2, y = o[g] / 2 - u[g] / 2;
  let _;
  switch (h) {
    case "top":
      _ = {
        x: S,
        y: o.y - u.height
      };
      break;
    case "bottom":
      _ = {
        x: S,
        y: o.y + o.height
      };
      break;
    case "right":
      _ = {
        x: o.x + o.width,
        y: x
      };
      break;
    case "left":
      _ = {
        x: o.x - u.width,
        y: x
      };
      break;
    default:
      _ = {
        x: o.x,
        y: o.y
      };
  }
  const E = er(l);
  return E && (_[p] += y * (E === "end" ? 1 : -1) * (r && v ? -1 : 1)), _;
}
async function Hj(n, l) {
  var r;
  l === void 0 && (l = {});
  const {
    x: o,
    y: u,
    platform: f,
    rects: p,
    elements: g,
    strategy: h
  } = n, {
    boundary: v = "clippingAncestors",
    rootBoundary: S = "viewport",
    elementContext: x = "floating",
    altBoundary: y = !1,
    padding: _ = 0
  } = wi(l, n), E = j0(_), R = g[y ? x === "floating" ? "reference" : "floating" : x], j = pc(await f.getClippingRect({
    element: (r = await (f.isElement == null ? void 0 : f.isElement(R))) == null || r ? R : R.contextElement || await (f.getDocumentElement == null ? void 0 : f.getDocumentElement(g.floating)),
    boundary: v,
    rootBoundary: S,
    strategy: h
  })), A = x === "floating" ? {
    x: o,
    y: u,
    width: p.floating.width,
    height: p.floating.height
  } : p.reference, D = await (f.getOffsetParent == null ? void 0 : f.getOffsetParent(g.floating)), N = await (f.isElement == null ? void 0 : f.isElement(D)) && await (f.getScale == null ? void 0 : f.getScale(D)) || {
    x: 1,
    y: 1
  }, M = pc(f.convertOffsetParentRelativeRectToViewportRelativeRect ? await f.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: g,
    rect: A,
    offsetParent: D,
    strategy: h
  }) : A);
  return {
    top: (j.top - M.top + E.top) / N.y,
    bottom: (M.bottom - j.bottom + E.bottom) / N.y,
    left: (j.left - M.left + E.left) / N.x,
    right: (M.right - j.right + E.right) / N.x
  };
}
const Pj = 50, Lj = async (n, l, r) => {
  const {
    placement: o = "bottom",
    strategy: u = "absolute",
    middleware: f = [],
    platform: p
  } = r, g = p.detectOverflow ? p : {
    ...p,
    detectOverflow: Hj
  }, h = await (p.isRTL == null ? void 0 : p.isRTL(l));
  let v = await p.getElementRects({
    reference: n,
    floating: l,
    strategy: u
  }), {
    x: S,
    y: x
  } = sy(v, o, h), y = o, _ = 0;
  const E = {};
  for (let w = 0; w < f.length; w++) {
    const R = f[w];
    if (!R)
      continue;
    const {
      name: j,
      fn: A
    } = R, {
      x: D,
      y: N,
      data: M,
      reset: H
    } = await A({
      x: S,
      y: x,
      initialPlacement: o,
      placement: y,
      strategy: u,
      middlewareData: E,
      rects: v,
      platform: g,
      elements: {
        reference: n,
        floating: l
      }
    });
    S = D ?? S, x = N ?? x, E[j] = {
      ...E[j],
      ...M
    }, H && _ < Pj && (_++, typeof H == "object" && (H.placement && (y = H.placement), H.rects && (v = H.rects === !0 ? await p.getElementRects({
      reference: n,
      floating: l,
      strategy: u
    }) : H.rects), {
      x: S,
      y: x
    } = sy(v, y, h)), w = -1);
  }
  return {
    x: S,
    y: x,
    placement: y,
    strategy: u,
    middlewareData: E
  };
}, Uj = (n) => ({
  name: "arrow",
  options: n,
  async fn(l) {
    const {
      x: r,
      y: o,
      placement: u,
      rects: f,
      platform: p,
      elements: g,
      middlewareData: h
    } = l, {
      element: v,
      padding: S = 0
    } = wi(n, l) || {};
    if (v == null)
      return {};
    const x = j0(S), y = {
      x: r,
      y: o
    }, _ = Yp(u), E = qp(_), w = await p.getDimensions(v), R = _ === "y", j = R ? "top" : "left", A = R ? "bottom" : "right", D = R ? "clientHeight" : "clientWidth", N = f.reference[E] + f.reference[_] - y[_] - f.floating[E], M = y[_] - f.reference[_], H = await (p.getOffsetParent == null ? void 0 : p.getOffsetParent(v));
    let L = H ? H[D] : 0;
    (!L || !await (p.isElement == null ? void 0 : p.isElement(H))) && (L = g.floating[D] || f.floating[E]);
    const G = N / 2 - M / 2, k = L / 2 - w[E] / 2 - 1, X = cl(x[j], k), W = cl(x[A], k), le = L - w[E] - W, fe = L / 2 - w[E] / 2 + G, he = E0(X, fe, le), ge = !h.arrow && er(u) != null && fe !== he && f.reference[E] / 2 - (fe < X ? X : W) - w[E] / 2 < 0, Q = ge ? fe < X ? fe - X : fe - le : 0;
    return {
      [_]: y[_] + Q,
      data: {
        [_]: he,
        centerOffset: fe - he - Q,
        ...ge && {
          alignmentOffset: Q
        }
      },
      reset: ge
    };
  }
}), kj = function(n) {
  return n === void 0 && (n = {}), {
    name: "flip",
    options: n,
    async fn(l) {
      var r, o;
      const {
        placement: u,
        middlewareData: f,
        rects: p,
        initialPlacement: g,
        platform: h,
        elements: v
      } = l, {
        mainAxis: S = !0,
        crossAxis: x = !0,
        fallbackPlacements: y,
        fallbackStrategy: _ = "bestFit",
        fallbackAxisSideDirection: E = "none",
        flipAlignment: w = !0,
        ...R
      } = wi(n, l);
      if ((r = f.arrow) != null && r.alignmentOffset)
        return {};
      const j = ul(u), A = Qn(g), D = ul(g) === g, N = await (h.isRTL == null ? void 0 : h.isRTL(v.floating)), M = y || (D || !w ? [fc(g)] : Oj(g)), H = E !== "none";
      !y && H && M.push(...Ij(g, w, E, N));
      const L = [g, ...M], G = await h.detectOverflow(l, R), k = [];
      let X = ((o = f.flip) == null ? void 0 : o.overflows) || [];
      if (S && k.push(G[j]), x) {
        const he = Aj(u, p, N);
        k.push(G[he[0]], G[he[1]]);
      }
      if (X = [...X, {
        placement: u,
        overflows: k
      }], !k.every((he) => he <= 0)) {
        var W, le;
        const he = (((W = f.flip) == null ? void 0 : W.index) || 0) + 1, ge = L[he];
        if (ge && (!(x === "alignment" ? A !== Qn(ge) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        X.every((K) => Qn(K.placement) === A ? K.overflows[0] > 0 : !0)))
          return {
            data: {
              index: he,
              overflows: X
            },
            reset: {
              placement: ge
            }
          };
        let Q = (le = X.filter((ee) => ee.overflows[0] <= 0).sort((ee, K) => ee.overflows[1] - K.overflows[1])[0]) == null ? void 0 : le.placement;
        if (!Q)
          switch (_) {
            case "bestFit": {
              var fe;
              const ee = (fe = X.filter((K) => {
                if (H) {
                  const oe = Qn(K.placement);
                  return oe === A || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  oe === "y";
                }
                return !0;
              }).map((K) => [K.placement, K.overflows.filter((oe) => oe > 0).reduce((oe, q) => oe + q, 0)]).sort((K, oe) => K[1] - oe[1])[0]) == null ? void 0 : fe[0];
              ee && (Q = ee);
              break;
            }
            case "initialPlacement":
              Q = g;
              break;
          }
        if (u !== Q)
          return {
            reset: {
              placement: Q
            }
          };
      }
      return {};
    }
  };
};
function cy(n, l) {
  return {
    top: n.top - l.height,
    right: n.right - l.width,
    bottom: n.bottom - l.height,
    left: n.left - l.width
  };
}
function uy(n) {
  return Dj.some((l) => n[l] >= 0);
}
const Vj = function(n) {
  return n === void 0 && (n = {}), {
    name: "hide",
    options: n,
    async fn(l) {
      const {
        rects: r,
        platform: o
      } = l, {
        strategy: u = "referenceHidden",
        ...f
      } = wi(n, l);
      switch (u) {
        case "referenceHidden": {
          const p = await o.detectOverflow(l, {
            ...f,
            elementContext: "reference"
          }), g = cy(p, r.reference);
          return {
            data: {
              referenceHiddenOffsets: g,
              referenceHidden: uy(g)
            }
          };
        }
        case "escaped": {
          const p = await o.detectOverflow(l, {
            ...f,
            altBoundary: !0
          }), g = cy(p, r.floating);
          return {
            data: {
              escapedOffsets: g,
              escaped: uy(g)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, D0 = /* @__PURE__ */ new Set(["left", "top"]);
async function Fj(n, l) {
  const {
    placement: r,
    platform: o,
    elements: u
  } = n, f = await (o.isRTL == null ? void 0 : o.isRTL(u.floating)), p = ul(r), g = er(r), h = Qn(r) === "y", v = D0.has(p) ? -1 : 1, S = f && h ? -1 : 1, x = wi(l, n);
  let {
    mainAxis: y,
    crossAxis: _,
    alignmentAxis: E
  } = typeof x == "number" ? {
    mainAxis: x,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: x.mainAxis || 0,
    crossAxis: x.crossAxis || 0,
    alignmentAxis: x.alignmentAxis
  };
  return g && typeof E == "number" && (_ = g === "end" ? E * -1 : E), h ? {
    x: _ * S,
    y: y * v
  } : {
    x: y * v,
    y: _ * S
  };
}
const Gj = function(n) {
  return n === void 0 && (n = 0), {
    name: "offset",
    options: n,
    async fn(l) {
      var r, o;
      const {
        x: u,
        y: f,
        placement: p,
        middlewareData: g
      } = l, h = await Fj(l, n);
      return p === ((r = g.offset) == null ? void 0 : r.placement) && (o = g.arrow) != null && o.alignmentOffset ? {} : {
        x: u + h.x,
        y: f + h.y,
        data: {
          ...h,
          placement: p
        }
      };
    }
  };
}, qj = function(n) {
  return n === void 0 && (n = {}), {
    name: "shift",
    options: n,
    async fn(l) {
      const {
        x: r,
        y: o,
        placement: u,
        platform: f
      } = l, {
        mainAxis: p = !0,
        crossAxis: g = !1,
        limiter: h = {
          fn: (A) => {
            let {
              x: D,
              y: N
            } = A;
            return {
              x: D,
              y: N
            };
          }
        },
        ...v
      } = wi(n, l), S = {
        x: r,
        y: o
      }, x = await f.detectOverflow(l, v), y = Qn(u), _ = Gp(y);
      let E = S[_], w = S[y];
      const R = (A, D) => E0(D + x[A === "y" ? "top" : "left"], D, D - x[A === "y" ? "bottom" : "right"]);
      p && (E = R(_, E)), g && (w = R(y, w));
      const j = h.fn({
        ...l,
        [_]: E,
        [y]: w
      });
      return {
        ...j,
        data: {
          x: j.x - r,
          y: j.y - o,
          enabled: {
            [_]: p,
            [y]: g
          }
        }
      };
    }
  };
}, Yj = function(n) {
  return n === void 0 && (n = {}), {
    options: n,
    fn(l) {
      var r, o;
      const {
        x: u,
        y: f,
        placement: p,
        rects: g,
        middlewareData: h
      } = l, {
        offset: v = 0,
        mainAxis: S = !0,
        crossAxis: x = !0
      } = wi(n, l), y = {
        x: u,
        y: f
      }, _ = Qn(p), E = Gp(_);
      let w = y[E], R = y[_];
      const j = wi(v, l), A = typeof j == "number" ? {
        mainAxis: j,
        crossAxis: 0
      } : {
        mainAxis: (r = j.mainAxis) != null ? r : 0,
        crossAxis: (o = j.crossAxis) != null ? o : 0
      };
      if (S) {
        const M = E === "y" ? "height" : "width", H = g.reference[E] - g.floating[M] + A.mainAxis, L = g.reference[E] + g.reference[M] - A.mainAxis;
        w < H ? w = H : w > L && (w = L);
      }
      if (x) {
        var D, N;
        const M = E === "y" ? "width" : "height", H = D0.has(ul(p)), L = g.reference[_] - g.floating[M] + (H && ((D = h.offset) == null ? void 0 : D[_]) || 0) + (H ? 0 : A.crossAxis), G = g.reference[_] + g.reference[M] + (H ? 0 : ((N = h.offset) == null ? void 0 : N[_]) || 0) - (H ? A.crossAxis : 0);
        R < L ? R = L : R > G && (R = G);
      }
      return {
        [E]: w,
        [_]: R
      };
    }
  };
}, $j = function(n) {
  return n === void 0 && (n = {}), {
    name: "size",
    options: n,
    async fn(l) {
      const {
        placement: r,
        rects: o,
        platform: u,
        elements: f
      } = l, {
        apply: p = () => {
        },
        ...g
      } = wi(n, l), h = await u.detectOverflow(l, g), v = ul(r), S = er(r), x = Qn(r) === "y", {
        width: y,
        height: _
      } = o.floating;
      let E, w;
      v === "top" || v === "bottom" ? (E = v, w = S === (await (u.isRTL == null ? void 0 : u.isRTL(f.floating)) ? "start" : "end") ? "left" : "right") : (w = v, E = S === "end" ? "top" : "bottom");
      const R = _ - h.top - h.bottom, j = y - h.left - h.right, A = cl(_ - h[E], R), D = cl(y - h[w], j), N = l.middlewareData.shift, M = !N;
      let H = A, L = D;
      N != null && N.enabled.x && (L = j), N != null && N.enabled.y && (H = R), M && !S && (x ? L = y - 2 * yi(h.left, h.right) : H = _ - 2 * yi(h.top, h.bottom)), await p({
        ...l,
        availableWidth: L,
        availableHeight: H
      });
      const G = await u.getDimensions(f.floating);
      return y !== G.width || _ !== G.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function Ec() {
  return typeof window < "u";
}
function tr(n) {
  return T0(n) ? (n.nodeName || "").toLowerCase() : "#document";
}
function Yt(n) {
  var l;
  return (n == null || (l = n.ownerDocument) == null ? void 0 : l.defaultView) || window;
}
function ji(n) {
  var l;
  return (l = (T0(n) ? n.ownerDocument : n.document) || window.document) == null ? void 0 : l.documentElement;
}
function T0(n) {
  return Ec() ? n instanceof Node || n instanceof Yt(n).Node : !1;
}
function Kn(n) {
  return Ec() ? n instanceof Element || n instanceof Yt(n).Element : !1;
}
function gl(n) {
  return Ec() ? n instanceof HTMLElement || n instanceof Yt(n).HTMLElement : !1;
}
function dy(n) {
  return !Ec() || typeof ShadowRoot > "u" ? !1 : n instanceof ShadowRoot || n instanceof Yt(n).ShadowRoot;
}
function jc(n) {
  const {
    overflow: l,
    overflowX: r,
    overflowY: o,
    display: u
  } = Jn(n);
  return /auto|scroll|overlay|hidden|clip/.test(l + o + r) && u !== "inline" && u !== "contents";
}
function Xj(n) {
  return /^(table|td|th)$/.test(tr(n));
}
function Dc(n) {
  try {
    if (n.matches(":popover-open"))
      return !0;
  } catch {
  }
  try {
    return n.matches(":modal");
  } catch {
    return !1;
  }
}
const Qj = /transform|translate|scale|rotate|perspective|filter/, Zj = /paint|layout|strict|content/, Ul = (n) => !!n && n !== "none";
let Hf;
function $p(n) {
  const l = Kn(n) ? Jn(n) : n;
  return Ul(l.transform) || Ul(l.translate) || Ul(l.scale) || Ul(l.rotate) || Ul(l.perspective) || !Xp() && (Ul(l.backdropFilter) || Ul(l.filter)) || Qj.test(l.willChange || "") || Zj.test(l.contain || "");
}
function Kj(n) {
  let l = kl(n);
  for (; gl(l) && !ao(l); ) {
    if ($p(l))
      return l;
    if (Dc(l))
      return null;
    l = kl(l);
  }
  return null;
}
function Xp() {
  return Hf == null && (Hf = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Hf;
}
function ao(n) {
  return /^(html|body|#document)$/.test(tr(n));
}
function Jn(n) {
  return Yt(n).getComputedStyle(n);
}
function Tc(n) {
  return Kn(n) ? {
    scrollLeft: n.scrollLeft,
    scrollTop: n.scrollTop
  } : {
    scrollLeft: n.scrollX,
    scrollTop: n.scrollY
  };
}
function kl(n) {
  if (tr(n) === "html")
    return n;
  const l = (
    // Step into the shadow DOM of the parent of a slotted node.
    n.assignedSlot || // DOM Element detected.
    n.parentNode || // ShadowRoot detected.
    dy(n) && n.host || // Fallback.
    ji(n)
  );
  return dy(l) ? l.host : l;
}
function A0(n) {
  const l = kl(n);
  return ao(l) ? (n.ownerDocument || n).body : gl(l) && jc(l) ? l : A0(l);
}
function ro(n, l, r) {
  var o;
  l === void 0 && (l = []), r === void 0 && (r = !0);
  const u = A0(n), f = u === ((o = n.ownerDocument) == null ? void 0 : o.body), p = Yt(u);
  if (f) {
    const g = sp(p);
    return l.concat(p, p.visualViewport || [], jc(u) ? u : [], g && r ? ro(g) : []);
  } else
    return l.concat(u, ro(u, [], r));
}
function sp(n) {
  return n.parent && Object.getPrototypeOf(n.parent) ? n.frameElement : null;
}
function O0(n) {
  const l = Jn(n);
  let r = parseFloat(l.width) || 0, o = parseFloat(l.height) || 0;
  const u = gl(n), f = u ? n.offsetWidth : r, p = u ? n.offsetHeight : o, g = dc(r) !== f || dc(o) !== p;
  return g && (r = f, o = p), {
    width: r,
    height: o,
    $: g
  };
}
function Qp(n) {
  return Kn(n) ? n : n.contextElement;
}
function Ga(n) {
  const l = Qp(n);
  if (!gl(l))
    return bi(1);
  const r = l.getBoundingClientRect(), {
    width: o,
    height: u,
    $: f
  } = O0(l);
  let p = (f ? dc(r.width) : r.width) / o, g = (f ? dc(r.height) : r.height) / u;
  return (!p || !Number.isFinite(p)) && (p = 1), (!g || !Number.isFinite(g)) && (g = 1), {
    x: p,
    y: g
  };
}
const Jj = /* @__PURE__ */ bi(0);
function N0(n) {
  const l = Yt(n);
  return !Xp() || !l.visualViewport ? Jj : {
    x: l.visualViewport.offsetLeft,
    y: l.visualViewport.offsetTop
  };
}
function Wj(n, l, r) {
  return l === void 0 && (l = !1), !!r && l && r === Yt(n);
}
function Vl(n, l, r, o) {
  l === void 0 && (l = !1), r === void 0 && (r = !1);
  const u = n.getBoundingClientRect(), f = Qp(n);
  let p = bi(1);
  l && (o ? Kn(o) && (p = Ga(o)) : p = Ga(n));
  const g = Wj(f, r, o) ? N0(f) : bi(0);
  let h = (u.left + g.x) / p.x, v = (u.top + g.y) / p.y, S = u.width / p.x, x = u.height / p.y;
  if (f && o) {
    const y = Yt(f), _ = Kn(o) ? Yt(o) : o;
    let E = y, w = sp(E);
    for (; w && _ !== E; ) {
      const R = Ga(w), j = w.getBoundingClientRect(), A = Jn(w), D = j.left + (w.clientLeft + parseFloat(A.paddingLeft)) * R.x, N = j.top + (w.clientTop + parseFloat(A.paddingTop)) * R.y;
      h *= R.x, v *= R.y, S *= R.x, x *= R.y, h += D, v += N, E = Yt(w), w = sp(E);
    }
  }
  return pc({
    width: S,
    height: x,
    x: h,
    y: v
  });
}
function Ac(n, l) {
  const r = Tc(n).scrollLeft;
  return l ? l.left + r : Vl(ji(n)).left + r;
}
function M0(n, l) {
  const r = n.getBoundingClientRect(), o = r.left + l.scrollLeft - Ac(n, r), u = r.top + l.scrollTop;
  return {
    x: o,
    y: u
  };
}
function eD(n) {
  let {
    elements: l,
    rect: r,
    offsetParent: o,
    strategy: u
  } = n;
  const f = u === "fixed", p = ji(o), g = l ? Dc(l.floating) : !1;
  if (o === p || g && f)
    return r;
  let h = {
    scrollLeft: 0,
    scrollTop: 0
  }, v = bi(1);
  const S = bi(0), x = gl(o);
  if ((x || !f) && ((tr(o) !== "body" || jc(p)) && (h = Tc(o)), x)) {
    const _ = Vl(o);
    v = Ga(o), S.x = _.x + o.clientLeft, S.y = _.y + o.clientTop;
  }
  const y = p && !x && !f ? M0(p, h) : bi(0);
  return {
    width: r.width * v.x,
    height: r.height * v.y,
    x: r.x * v.x - h.scrollLeft * v.x + S.x + y.x,
    y: r.y * v.y - h.scrollTop * v.y + S.y + y.y
  };
}
function tD(n) {
  return n.getClientRects ? Array.from(n.getClientRects()) : [];
}
function nD(n) {
  const l = Tc(n), r = n.ownerDocument.body, o = yi(n.scrollWidth, n.clientWidth, r.scrollWidth, r.clientWidth), u = yi(n.scrollHeight, n.clientHeight, r.scrollHeight, r.clientHeight);
  let f = -l.scrollLeft + Ac(n);
  const p = -l.scrollTop;
  return Jn(r).direction === "rtl" && (f += yi(n.clientWidth, r.clientWidth) - o), {
    width: o,
    height: u,
    x: f,
    y: p
  };
}
const iD = 25;
function lD(n, l, r) {
  r === void 0 && (r = "viewport");
  const o = r === "layoutViewport", u = Yt(n), f = ji(n), p = u.visualViewport;
  let g = f.clientWidth, h = f.clientHeight, v = 0, S = 0;
  if (p) {
    const y = !Xp() || l === "fixed";
    o ? y || (v = -p.offsetLeft, S = -p.offsetTop) : (g = p.width, h = p.height, y && (v = p.offsetLeft, S = p.offsetTop));
  }
  if (Ac(f) <= 0) {
    const y = f.ownerDocument, _ = y.body, E = getComputedStyle(_), w = y.compatMode === "CSS1Compat" && parseFloat(E.marginLeft) + parseFloat(E.marginRight) || 0, R = Math.abs(f.clientWidth - _.clientWidth - w), j = getComputedStyle(f).scrollbarGutter === "stable both-edges" ? R / 2 : R;
    j <= iD && (g -= j);
  }
  return {
    width: g,
    height: h,
    x: v,
    y: S
  };
}
function aD(n, l) {
  const r = Vl(n, !0, l === "fixed"), o = r.top + n.clientTop, u = r.left + n.clientLeft, f = Ga(n), p = n.clientWidth * f.x, g = n.clientHeight * f.y, h = u * f.x, v = o * f.y;
  return {
    width: p,
    height: g,
    x: h,
    y: v
  };
}
function fy(n, l, r) {
  let o;
  if (l === "viewport" || l === "layoutViewport")
    o = lD(n, r, l);
  else if (l === "document")
    o = nD(ji(n));
  else if (Kn(l))
    o = aD(l, r);
  else {
    const u = N0(n);
    o = {
      x: l.x - u.x,
      y: l.y - u.y,
      width: l.width,
      height: l.height
    };
  }
  return pc(o);
}
function rD(n, l) {
  const r = l.get(n);
  if (r)
    return r;
  let o = ro(n, [], !1).filter((g) => Kn(g) && tr(g) !== "body"), u = null;
  const f = Jn(n).position === "fixed";
  let p = f ? kl(n) : n;
  for (; Kn(p) && !ao(p); ) {
    const g = Jn(p), h = $p(p), v = u ? u.position : f ? "fixed" : "";
    !h && (v === "fixed" || v === "absolute" && g.position === "static") ? o = o.filter((x) => x !== p) : u = g, p = kl(p);
  }
  return l.set(n, o), o;
}
function oD(n) {
  let {
    element: l,
    boundary: r,
    rootBoundary: o,
    strategy: u
  } = n;
  const p = [...r === "clippingAncestors" ? Dc(l) ? [] : rD(l, this._c) : [].concat(r), o], g = fy(l, p[0], u);
  let h = g.top, v = g.right, S = g.bottom, x = g.left;
  for (let y = 1; y < p.length; y++) {
    const _ = fy(l, p[y], u);
    h = yi(_.top, h), v = cl(_.right, v), S = cl(_.bottom, S), x = yi(_.left, x);
  }
  return {
    width: v - x,
    height: S - h,
    x,
    y: h
  };
}
function sD(n) {
  const {
    width: l,
    height: r
  } = O0(n);
  return {
    width: l,
    height: r
  };
}
function cD(n, l, r) {
  const o = gl(l), u = ji(l), f = r === "fixed", p = Vl(n, !0, f, l);
  let g = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const h = bi(0);
  if ((o || !f) && ((tr(l) !== "body" || jc(u)) && (g = Tc(l)), o)) {
    const y = Vl(l, !0, f, l);
    h.x = y.x + l.clientLeft, h.y = y.y + l.clientTop;
  }
  !o && u && (h.x = Ac(u));
  const v = u && !o && !f ? M0(u, g) : bi(0), S = p.left + g.scrollLeft - h.x - v.x, x = p.top + g.scrollTop - h.y - v.y;
  return {
    x: S,
    y: x,
    width: p.width,
    height: p.height
  };
}
function Pf(n) {
  return Jn(n).position === "static";
}
function py(n, l) {
  if (!gl(n) || Jn(n).position === "fixed")
    return null;
  if (l)
    return l(n);
  let r = n.offsetParent;
  return ji(n) === r && (r = r.ownerDocument.body), r;
}
function z0(n, l) {
  const r = Yt(n);
  if (Dc(n))
    return r;
  if (!gl(n)) {
    let u = kl(n);
    for (; u && !ao(u); ) {
      if (Kn(u) && !Pf(u))
        return u;
      u = kl(u);
    }
    return r;
  }
  let o = py(n, l);
  for (; o && Xj(o) && Pf(o); )
    o = py(o, l);
  return o && ao(o) && Pf(o) && !$p(o) ? r : o || Kj(n) || r;
}
const uD = async function(n) {
  const l = this.getOffsetParent || z0, r = this.getDimensions, o = await r(n.floating);
  return {
    reference: cD(n.reference, await l(n.floating), n.strategy),
    floating: {
      x: 0,
      y: 0,
      width: o.width,
      height: o.height
    }
  };
};
function dD(n) {
  return Jn(n).direction === "rtl";
}
const fD = {
  convertOffsetParentRelativeRectToViewportRelativeRect: eD,
  getDocumentElement: ji,
  getClippingRect: oD,
  getOffsetParent: z0,
  getElementRects: uD,
  getClientRects: tD,
  getDimensions: sD,
  getScale: Ga,
  isElement: Kn,
  isRTL: dD
};
function I0(n, l) {
  return n.x === l.x && n.y === l.y && n.width === l.width && n.height === l.height;
}
function pD(n, l, r) {
  let o = null, u;
  const f = ji(n);
  function p() {
    var S;
    clearTimeout(u), (S = o) == null || S.disconnect(), o = null;
  }
  function g(S, x) {
    S === void 0 && (S = !1), x === void 0 && (x = 1), p();
    const y = n.getBoundingClientRect(), {
      left: _,
      top: E,
      width: w,
      height: R
    } = y;
    if (S || l(), !w || !R)
      return;
    const j = Ws(E), A = Ws(f.clientWidth - (_ + w)), D = Ws(f.clientHeight - (E + R)), N = Ws(_), H = {
      rootMargin: -j + "px " + -A + "px " + -D + "px " + -N + "px",
      threshold: yi(0, cl(1, x)) || 1
    };
    let L = !0;
    function G(k) {
      const X = k[0].intersectionRatio;
      if (!I0(y, n.getBoundingClientRect()))
        return g();
      if (X !== x) {
        if (!L)
          return g();
        X ? g(!1, X) : u = setTimeout(() => {
          g(!1, 1e-7);
        }, 1e3);
      }
      L = !1;
    }
    try {
      o = new IntersectionObserver(G, {
        ...H,
        // Handle <iframe>s
        root: f.ownerDocument
      });
    } catch {
      o = new IntersectionObserver(G, H);
    }
    o.observe(n);
  }
  const h = Yt(n), v = () => g(r);
  return h.addEventListener("resize", v), g(!0), () => {
    h.removeEventListener("resize", v), p();
  };
}
function gD(n, l, r, o) {
  o === void 0 && (o = {});
  const {
    ancestorScroll: u = !0,
    ancestorResize: f = !0,
    elementResize: p = typeof ResizeObserver == "function",
    layoutShift: g = typeof IntersectionObserver == "function",
    animationFrame: h = !1
  } = o, v = Qp(n), S = u || f ? [...v ? ro(v) : [], ...l ? ro(l) : []] : [];
  S.forEach((j) => {
    u && j.addEventListener("scroll", r), f && j.addEventListener("resize", r);
  });
  const x = v && g ? pD(v, r, f) : null;
  let y = -1, _ = null;
  p && (_ = new ResizeObserver((j) => {
    let [A] = j;
    A && A.target === v && _ && l && (_.unobserve(l), cancelAnimationFrame(y), y = requestAnimationFrame(() => {
      var D;
      (D = _) == null || D.observe(l);
    })), r();
  }), v && !h && _.observe(v), l && _.observe(l));
  let E, w = h ? Vl(n) : null;
  h && R();
  function R() {
    const j = Vl(n);
    w && !I0(w, j) && r(), w = j, E = requestAnimationFrame(R);
  }
  return r(), () => {
    var j;
    S.forEach((A) => {
      u && A.removeEventListener("scroll", r), f && A.removeEventListener("resize", r);
    }), x == null || x(), (j = _) == null || j.disconnect(), _ = null, h && cancelAnimationFrame(E);
  };
}
const mD = Gj, hD = qj, vD = kj, xD = $j, yD = Vj, gy = Uj, bD = Yj, SD = (n, l, r) => {
  const o = /* @__PURE__ */ new Map(), u = r ?? {}, f = {
    ...fD,
    ...u.platform,
    _c: o
  };
  return Lj(n, l, {
    ...u,
    platform: f
  });
};
var _D = typeof document < "u", CD = function() {
}, oc = _D ? b.useLayoutEffect : CD;
function gc(n, l) {
  if (n === l)
    return !0;
  if (typeof n != typeof l)
    return !1;
  if (typeof n == "function" && n.toString() === l.toString())
    return !0;
  let r, o, u;
  if (n && l && typeof n == "object") {
    if (Array.isArray(n)) {
      if (r = n.length, r !== l.length) return !1;
      for (o = r; o-- !== 0; )
        if (!gc(n[o], l[o]))
          return !1;
      return !0;
    }
    if (u = Object.keys(n), r = u.length, r !== Object.keys(l).length)
      return !1;
    for (o = r; o-- !== 0; )
      if (!{}.hasOwnProperty.call(l, u[o]))
        return !1;
    for (o = r; o-- !== 0; ) {
      const f = u[o];
      if (!(f === "_owner" && n.$$typeof) && !gc(n[f], l[f]))
        return !1;
    }
    return !0;
  }
  return n !== n && l !== l;
}
function B0(n) {
  return typeof window > "u" ? 1 : (n.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function my(n, l) {
  const r = B0(n);
  return Math.round(l * r) / r;
}
function Lf(n) {
  const l = b.useRef(n);
  return oc(() => {
    l.current = n;
  }), l;
}
function wD(n) {
  n === void 0 && (n = {});
  const {
    placement: l = "bottom",
    strategy: r = "absolute",
    middleware: o = [],
    platform: u,
    elements: {
      reference: f,
      floating: p
    } = {},
    transform: g = !0,
    whileElementsMounted: h,
    open: v
  } = n, [S, x] = b.useState({
    x: 0,
    y: 0,
    strategy: r,
    placement: l,
    middlewareData: {},
    isPositioned: !1
  }), [y, _] = b.useState(o);
  gc(y, o) || _(o);
  const [E, w] = b.useState(null), [R, j] = b.useState(null), A = b.useCallback((K) => {
    K !== H.current && (H.current = K, w(K));
  }, []), D = b.useCallback((K) => {
    K !== L.current && (L.current = K, j(K));
  }, []), N = f || E, M = p || R, H = b.useRef(null), L = b.useRef(null), G = b.useRef(S), k = h != null, X = Lf(h), W = Lf(u), le = Lf(v), fe = b.useCallback(() => {
    if (!H.current || !L.current)
      return;
    const K = {
      placement: l,
      strategy: r,
      middleware: y
    };
    W.current && (K.platform = W.current), SD(H.current, L.current, K).then((oe) => {
      const q = {
        ...oe,
        // The floating element's position may be recomputed while it's closed
        // but still mounted (such as when transitioning out). To ensure
        // `isPositioned` will be `false` initially on the next open, avoid
        // setting it to `true` when `open === false` (must be specified).
        isPositioned: le.current !== !1
      };
      he.current && !gc(G.current, q) && (G.current = q, $l.flushSync(() => {
        x(q);
      }));
    });
  }, [y, l, r, W, le]);
  oc(() => {
    v === !1 && G.current.isPositioned && (G.current.isPositioned = !1, x((K) => ({
      ...K,
      isPositioned: !1
    })));
  }, [v]);
  const he = b.useRef(!1);
  oc(() => (he.current = !0, () => {
    he.current = !1;
  }), []), oc(() => {
    if (N && (H.current = N), M && (L.current = M), N && M) {
      if (X.current)
        return X.current(N, M, fe);
      fe();
    }
  }, [N, M, fe, X, k]);
  const ge = b.useMemo(() => ({
    reference: H,
    floating: L,
    setReference: A,
    setFloating: D
  }), [A, D]), Q = b.useMemo(() => ({
    reference: N,
    floating: M
  }), [N, M]), ee = b.useMemo(() => {
    const K = {
      position: r,
      left: 0,
      top: 0
    };
    if (!Q.floating)
      return K;
    const oe = my(Q.floating, S.x), q = my(Q.floating, S.y);
    return g ? {
      ...K,
      transform: "translate(" + oe + "px, " + q + "px)",
      ...B0(Q.floating) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: r,
      left: oe,
      top: q
    };
  }, [r, g, Q.floating, S.x, S.y]);
  return b.useMemo(() => ({
    ...S,
    update: fe,
    refs: ge,
    elements: Q,
    floatingStyles: ee
  }), [S, fe, ge, Q, ee]);
}
const RD = (n) => {
  function l(r) {
    return {}.hasOwnProperty.call(r, "current");
  }
  return {
    name: "arrow",
    options: n,
    fn(r) {
      const {
        element: o,
        padding: u
      } = typeof n == "function" ? n(r) : n;
      return o && l(o) ? o.current != null ? gy({
        element: o.current,
        padding: u
      }).fn(r) : {} : o ? gy({
        element: o,
        padding: u
      }).fn(r) : {};
    }
  };
}, ED = (n, l) => {
  const r = mD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, jD = (n, l) => {
  const r = hD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, DD = (n, l) => ({
  fn: bD(n).fn,
  options: [n, l]
}), TD = (n, l) => {
  const r = vD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, AD = (n, l) => {
  const r = xD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, OD = (n, l) => {
  const r = yD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, ND = (n, l) => {
  const r = RD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
};
var MD = Object.defineProperty, al = (n, l) => MD(n, "name", { value: l, configurable: !0 }), hy = {
  Partial: "partial"
}, vy = {
  Optimized: "optimized",
  Always: "always"
}, H0 = "Popper", [P0, L0] = /* @__PURE__ */ Yl(H0), [zD, U0] = P0(H0), ID = /* @__PURE__ */ al((n) => {
  const { __scopePopper: l, children: r } = n, [o, u] = b.useState(null), [f, p] = b.useState(void 0);
  return /* @__PURE__ */ d.jsx(
    zD,
    {
      scope: l,
      anchor: o,
      onAnchorChange: u,
      placementState: f,
      setPlacementState: p,
      children: r
    }
  );
}, "Popper"), BD = "PopperAnchor", HD = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    const { __scopePopper: o, virtualRef: u, ...f } = l, p = U0(BD, o), g = b.useRef(null), h = p.onAnchorChange, v = b.useCallback(
      (w) => {
        g.current = w, w && h(w);
      },
      [h]
    ), S = nt(r, v), x = b.useRef(null);
    b.useEffect(() => {
      if (!u)
        return;
      const w = x.current;
      x.current = u.current, w !== x.current && h(x.current);
    });
    const y = p.placementState && Oc(p.placementState), _ = y == null ? void 0 : y[0], E = y == null ? void 0 : y[1];
    return u ? null : /* @__PURE__ */ d.jsx(
      ct.div,
      {
        "data-radix-popper-side": _,
        "data-radix-popper-align": E,
        ...f,
        ref: S
      }
    );
  }, "PopperAnchor")
), k0 = "PopperContent", [PD, K2] = P0(k0), LD = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    var we, ie, te, ce, _e, Ae, Me;
    const {
      __scopePopper: o,
      side: u = "bottom",
      sideOffset: f = 0,
      align: p = "center",
      alignOffset: g = 0,
      arrowPadding: h = 0,
      avoidCollisions: v = !0,
      collisionBoundary: S = [],
      collisionPadding: x = 0,
      sticky: y = hy.Partial,
      hideWhenDetached: _ = !1,
      updatePositionStrategy: E = vy.Optimized,
      onPlaced: w,
      ...R
    } = l, j = U0(k0, o), [A, D] = b.useState(null), N = nt(r, D), [M, H] = b.useState(null), L = Ap(M), G = (L == null ? void 0 : L.width) ?? 0, k = (L == null ? void 0 : L.height) ?? 0, X = u + (p !== "center" ? "-" + p : ""), W = typeof x == "number" ? x : { top: 0, right: 0, bottom: 0, left: 0, ...x }, le = Array.isArray(S) ? S : [S], fe = le.length > 0, he = {
      padding: W,
      boundary: le.filter(V0),
      // with `strategy: 'fixed'`, this is the only way to get it to respect boundaries
      altBoundary: fe
    }, { refs: ge, floatingStyles: Q, placement: ee, isPositioned: K, middlewareData: oe } = wD({
      // default to `fixed` strategy so users don't have to pick and we also avoid focus scroll issues
      strategy: "fixed",
      placement: X,
      whileElementsMounted: /* @__PURE__ */ al((...yt) => gD(...yt, {
        animationFrame: E === vy.Always
      }), "whileElementsMounted"),
      elements: {
        reference: j.anchor
      },
      middleware: [
        ED({ mainAxis: f + k, alignmentAxis: g }),
        v && jD({
          mainAxis: !0,
          crossAxis: !1,
          // Spread rather than passing `limiter: undefined`, which
          // `exactOptionalPropertyTypes` rejects for Floating UI's optional option.
          ...y === hy.Partial ? { limiter: DD() } : {},
          ...he
        }),
        v && TD({ ...he }),
        AD({
          ...he,
          apply: /* @__PURE__ */ al(({ elements: yt, rects: We, availableWidth: Pe, availableHeight: fn }) => {
            const { width: hl, height: In } = We.reference, ti = yt.floating.style;
            ti.setProperty("--radix-popper-available-width", `${Pe}px`), ti.setProperty("--radix-popper-available-height", `${fn}px`), ti.setProperty("--radix-popper-anchor-width", `${hl}px`), ti.setProperty("--radix-popper-anchor-height", `${In}px`);
          }, "apply")
        }),
        M && ND({ element: M, padding: h }),
        UD({ arrowWidth: G, arrowHeight: k }),
        _ && // `hide` detects whether the anchor (reference) is clipped, so when
        // no explicit `collisionBoundary` is set we omit `boundary` entirely
        // and fall back to Floating UI's default clipping ancestors (e.g. a
        // scrollable menu). This lets an occluded submenu hide once its anchor
        // scrolls out of view (#3237). The collision/size middlewares
        // deliberately keep the viewport-based default to avoid clamping
        // content rendered inside transformed or overflow-clipping portal
        // containers. The key is omitted rather than set to `undefined`
        // because `exactOptionalPropertyTypes` rejects the explicit value.
        OD(
          fe ? { strategy: "referenceHidden", ...he } : {
            strategy: "referenceHidden",
            padding: he.padding,
            altBoundary: he.altBoundary
          }
        )
      ]
    }), q = j.setPlacementState;
    st(() => (q(ee), () => {
      q(void 0);
    }), [ee, q]);
    const [ae, De] = Oc(ee), Je = Zn(w);
    st(() => {
      K && (Je == null || Je());
    }, [K, Je]);
    const z = (we = oe.arrow) == null ? void 0 : we.x, Z = (ie = oe.arrow) == null ? void 0 : ie.y, re = ((te = oe.arrow) == null ? void 0 : te.centerOffset) !== 0, [se, Ce] = b.useState();
    return st(() => {
      A && Ce(window.getComputedStyle(A).zIndex);
    }, [A]), /* @__PURE__ */ d.jsx(
      "div",
      {
        ref: ge.setFloating,
        "data-radix-popper-content-wrapper": "",
        style: {
          ...Q,
          transform: K ? Q.transform : "translate(0, -200%)",
          // keep off the page when measuring
          minWidth: "max-content",
          zIndex: se,
          "--radix-popper-transform-origin": [
            (ce = oe.transformOrigin) == null ? void 0 : ce.x,
            (_e = oe.transformOrigin) == null ? void 0 : _e.y
          ].join(" "),
          // hide the content if using the hide middleware and should be hidden
          // set visibility to hidden and disable pointer events so the UI behaves
          // as if the PopperContent isn't there at all
          ...((Ae = oe.hide) == null ? void 0 : Ae.referenceHidden) && {
            visibility: "hidden",
            pointerEvents: "none"
          }
        },
        dir: l.dir,
        children: /* @__PURE__ */ d.jsx(
          PD,
          {
            scope: o,
            placedSide: ae,
            placedAlign: De,
            onArrowChange: H,
            arrowX: z,
            arrowY: Z,
            shouldHideArrow: re,
            children: /* @__PURE__ */ d.jsx(
              ct.div,
              {
                "data-side": ae,
                "data-align": De,
                ...R,
                ref: N,
                style: {
                  ...R.style,
                  // if the PopperContent hasn't been placed yet (not all
                  // measurements done) we prevent animations so that users'
                  // animations don't kick in too early from the wrong sides.
                  animation: K ? (Me = R.style) == null ? void 0 : Me.animation : "none"
                }
              }
            )
          }
        )
      }
    );
  }, "PopperContent")
);
function V0(n) {
  return n !== null;
}
al(V0, "isNotNull");
var UD = /* @__PURE__ */ al((n) => ({
  name: "transformOrigin",
  options: n,
  fn(l) {
    var R, j, A;
    const { placement: r, rects: o, middlewareData: u } = l, p = ((R = u.arrow) == null ? void 0 : R.centerOffset) !== 0, g = p ? 0 : n.arrowWidth, h = p ? 0 : n.arrowHeight, [v, S] = Oc(r), x = { start: "0%", center: "50%", end: "100%" }[S], y = (((j = u.arrow) == null ? void 0 : j.x) ?? 0) + g / 2, _ = (((A = u.arrow) == null ? void 0 : A.y) ?? 0) + h / 2;
    let E = "", w = "";
    return v === "bottom" ? (E = p ? x : `${y}px`, w = `${-h}px`) : v === "top" ? (E = p ? x : `${y}px`, w = `${o.floating.height + h}px`) : v === "right" ? (E = `${-h}px`, w = p ? x : `${_}px`) : v === "left" && (E = `${o.floating.width + h}px`, w = p ? x : `${_}px`), { data: { x: E, y: w } };
  }
}), "transformOrigin");
function Oc(n) {
  const [l, r = "center"] = n.split("-");
  return [l, r];
}
al(Oc, "getSideAndAlignFromPlacement");
var kD = Object.freeze({
  // See: https://github.com/twbs/bootstrap/blob/main/scss/mixins/_visually-hidden.scss
  position: "absolute",
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  wordWrap: "normal"
}), VD = Object.defineProperty, F0 = (n, l) => VD(n, "name", { value: l, configurable: !0 });
function FD(n, l) {
  return n.width === l.width && n.height === l.height && n.top === l.top && n.right === l.right && n.bottom === l.bottom && n.left === l.left;
}
F0(FD, "rectEquals");
function cp(n, [l, r]) {
  return Math.min(r, Math.max(l, n));
}
F0(cp, "clamp");
var GD = Object.defineProperty, qe = (n, l) => GD(n, "name", { value: l, configurable: !0 }), xy = {
  ItemAligned: "item-aligned",
  Popper: "popper"
}, qD = {
  RTL: "rtl"
}, YD = [" ", "Enter", "ArrowUp", "ArrowDown"], $D = [" ", "Enter"], Ya = "Select", [Nc, Zp, XD] = /* @__PURE__ */ y0(Ya), [Xl, J2] = /* @__PURE__ */ Yl(Ya, [
  XD,
  L0
]), Kp = L0(), [QD, ml] = Xl(Ya), [ZD, KD] = Xl(Ya);
function G0(n) {
  const {
    __scopeSelect: l,
    children: r,
    open: o,
    defaultOpen: u,
    onOpenChange: f,
    value: p,
    defaultValue: g,
    onValueChange: h,
    dir: v,
    name: S,
    autoComplete: x,
    disabled: y,
    required: _,
    form: E,
    // @ts-expect-error internal render prop used by `Select` to compose its default parts
    internal_do_not_use_render: w
  } = n, R = Kp(l), [j, A] = b.useState(null), [D, N] = b.useState(null), [M, H] = b.useState(!1), L = R0(v), [G, k] = io({
    prop: o,
    defaultProp: u ?? !1,
    onChange: f,
    caller: Ya
  }), [X, W] = io({
    prop: p,
    defaultProp: g,
    onChange: h,
    caller: Ya
  }), le = b.useRef(null), fe = b.useRef(!1), [he, ge] = b.useState(null), Q = /* @__PURE__ */ qe((re) => {
    ge({
      value: re,
      hasConsumerStoppedPropagation: fe.current
    }), W(re);
  }, "handleUserSelect"), ee = b.useRef(X);
  b.useEffect(() => {
    const re = E ? j == null ? void 0 : j.ownerDocument.getElementById(E) : j == null ? void 0 : j.form;
    if (re instanceof HTMLFormElement) {
      const se = /* @__PURE__ */ qe(() => W(ee.current), "reset");
      return re.addEventListener("reset", se), () => re.removeEventListener("reset", se);
    }
  }, [E, j, W]);
  const K = j ? !!E || !!j.closest("form") : !0, [oe, q] = b.useState(/* @__PURE__ */ new Set()), ae = qa(), De = Array.from(oe).map((re) => re.props.value).join(";"), Je = b.useCallback((re) => {
    q((se) => new Set(se).add(re));
  }, []), z = b.useCallback((re) => {
    q((se) => {
      const Ce = new Set(se);
      return Ce.delete(re), Ce;
    });
  }, []), Z = {
    required: _,
    trigger: j,
    onTriggerChange: A,
    valueNode: D,
    onValueNodeChange: N,
    valueNodeHasChildren: M,
    onValueNodeHasChildrenChange: H,
    contentId: ae,
    value: X,
    onValueChange: W,
    hasConsumerStoppedPropagationRef: fe,
    userSelection: he,
    onUserSelect: Q,
    open: G,
    onOpenChange: k,
    dir: L,
    triggerPointerDownPosRef: le,
    disabled: y,
    name: S,
    autoComplete: x,
    form: E,
    nativeOptions: oe,
    nativeSelectKey: De,
    isFormControl: K
  };
  return /* @__PURE__ */ d.jsx(ID, { ...R, children: /* @__PURE__ */ d.jsx(QD, { scope: l, ...Z, children: /* @__PURE__ */ d.jsx(Nc.Provider, { scope: l, children: /* @__PURE__ */ d.jsx(
    ZD,
    {
      scope: l,
      onNativeOptionAdd: Je,
      onNativeOptionRemove: z,
      children: $0(w) ? w(Z) : r
    }
  ) }) }) });
}
qe(G0, "SelectProvider");
var JD = /* @__PURE__ */ qe((n) => {
  const { __scopeSelect: l, children: r, ...o } = n;
  return /* @__PURE__ */ d.jsx(
    G0,
    {
      __scopeSelect: l,
      ...o,
      internal_do_not_use_render: ({ isFormControl: u }) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
        r,
        u ? /* @__PURE__ */ d.jsx(
          CT,
          {
            __scopeSelect: l
          }
        ) : null
      ] })
    }
  );
}, "Select"), WD = "SelectTrigger", eT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, disabled: u = !1, ...f } = l, p = Kp(o), g = ml(WD, o), h = g.disabled || u, v = nt(r, g.onTriggerChange), S = Zp(o), x = b.useRef("touch"), [y, _, E] = Jp((R) => {
      const j = S().filter((N) => !N.disabled), A = j.find((N) => N.value === g.value), D = Wp(j, R, A);
      D !== void 0 && g.onUserSelect(D.value);
    }), w = /* @__PURE__ */ qe((R) => {
      h || (g.onOpenChange(!0), E()), R && (g.triggerPointerDownPosRef.current = {
        x: Math.round(R.pageX),
        y: Math.round(R.pageY)
      });
    }, "handleOpen");
    return /* @__PURE__ */ d.jsx(HD, { asChild: !0, ...p, children: /* @__PURE__ */ d.jsx(
      ct.button,
      {
        type: "button",
        role: "combobox",
        "aria-controls": g.open ? g.contentId : void 0,
        "aria-expanded": g.open,
        "aria-required": g.required,
        "aria-autocomplete": "none",
        dir: g.dir,
        "data-state": g.open ? "open" : "closed",
        disabled: h,
        "data-disabled": h ? "" : void 0,
        "data-placeholder": go(g.value) ? "" : void 0,
        ...f,
        ref: v,
        onClick: Ke(f.onClick, (R) => {
          R.currentTarget.focus(), x.current !== "mouse" && w(R);
        }),
        onPointerDown: Ke(f.onPointerDown, (R) => {
          x.current = R.pointerType;
          const j = R.target;
          j.hasPointerCapture(R.pointerId) && j.releasePointerCapture(R.pointerId), R.button === 0 && R.ctrlKey === !1 && R.pointerType === "mouse" && (w(R), R.preventDefault());
        }),
        onKeyDown: Ke(f.onKeyDown, (R) => {
          const j = y.current !== "";
          !(R.ctrlKey || R.altKey || R.metaKey) && R.key.length === 1 && (g.hasConsumerStoppedPropagationRef.current = R.isPropagationStopped(), _(R.key)), !(j && R.key === " ") && YD.includes(R.key) && (w(), R.preventDefault());
        })
      }
    ) });
  }, "SelectTrigger")
), tT = "SelectValue", nT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, className: u, style: f, children: p, placeholder: g = "", ...h } = l, v = ml(tT, o), { onValueNodeHasChildrenChange: S } = v, x = p !== void 0, y = nt(r, v.onValueNodeChange);
    st(() => {
      S(x);
    }, [S, x]);
    const _ = go(v.value);
    return /* @__PURE__ */ d.jsx(
      ct.span,
      {
        ...h,
        asChild: _ ? !1 : h.asChild,
        ref: y,
        style: { pointerEvents: "none" },
        children: /* @__PURE__ */ d.jsx(b.Fragment, { children: _ ? g : p }, _ ? "placeholder" : "value")
      }
    );
  }, "SelectValue")
), iT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, children: u, ...f } = l;
    return /* @__PURE__ */ d.jsx(ct.span, { "aria-hidden": !0, ...f, ref: r, children: u || "▼" });
  }, "SelectIcon")
), lT = "SelectPortal", [aT, rT] = Xl(lT, {
  forceMount: void 0
}), oT = /* @__PURE__ */ qe((n) => {
  const { __scopeSelect: l, forceMount: r, ...o } = n;
  return /* @__PURE__ */ d.jsx(aT, { scope: n.__scopeSelect, forceMount: r, children: /* @__PURE__ */ d.jsx(i0, { asChild: !0, ...o }) });
}, "SelectPortal"), Fl = "SelectContent", sT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const o = rT(Fl, l.__scopeSelect), { forceMount: u = o.forceMount, ...f } = l, p = ml(Fl, l.__scopeSelect), [g, h] = b.useState();
    return st(() => {
      h(new DocumentFragment());
    }, []), /* @__PURE__ */ d.jsx(po, { present: u || p.open, children: ({ present: v }) => v ? /* @__PURE__ */ d.jsx(dT, { ...f, ref: r }) : /* @__PURE__ */ d.jsx(cT, { ...f, fragment: g }) });
  }, "SelectContent")
), cT = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ qe(function(l, r) {
  const { __scopeSelect: o, children: u, fragment: f } = l;
  return f ? $l.createPortal(
    /* @__PURE__ */ d.jsx(q0, { scope: o, children: /* @__PURE__ */ d.jsx(Nc.Slot, { scope: o, children: /* @__PURE__ */ d.jsx("div", { ref: r, children: u }) }) }),
    f
  ) : null;
}, "SelectContentFragment")), Nn = 10, [q0, Mc] = Xl(Fl), uT = /* @__PURE__ */ sl("SelectContent.RemoveScroll"), dT = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o } = l, {
      position: u = xy.ItemAligned,
      onCloseAutoFocus: f,
      onEscapeKeyDown: p,
      onPointerDownOutside: g,
      //
      // PopperContent props
      side: h,
      sideOffset: v,
      align: S,
      alignOffset: x,
      arrowPadding: y,
      collisionBoundary: _,
      collisionPadding: E,
      sticky: w,
      hideWhenDetached: R,
      avoidCollisions: j,
      //
      ...A
    } = l, D = ml(Fl, o), [N, M] = b.useState(null), [H, L] = b.useState(null), G = nt(r, M), [k, X] = b.useState(null), [W, le] = b.useState(
      null
    ), fe = Zp(o), [he, ge] = b.useState(!1), Q = b.useRef(!1), ee = b.useRef(!1), K = b.useRef(!1);
    b.useEffect(() => {
      if (N) {
        const ie = N.ownerDocument;
        return wc(/* @__PURE__ */ new Set([N]), ie.body);
      }
    }, [N]), _c();
    const oe = b.useCallback(
      (ie) => {
        const [te, ...ce] = fe().map((Me) => Me.ref.current), [_e] = ce.slice(-1), Ae = document.activeElement;
        for (const Me of ie)
          if (Me === Ae || (Me == null || Me.scrollIntoView({ block: "nearest" }), Me === te && H && (H.scrollTop = 0), Me === _e && H && (H.scrollTop = H.scrollHeight), Me == null || Me.focus(), document.activeElement !== Ae)) return;
      },
      [fe, H]
    ), q = b.useCallback(
      () => oe([k, N]),
      [oe, k, N]
    );
    b.useEffect(() => {
      he && q();
    }, [he, q]);
    const { onOpenChange: ae, triggerPointerDownPosRef: De } = D;
    b.useEffect(() => {
      if (N) {
        let ie = { x: 0, y: 0 };
        const te = /* @__PURE__ */ qe((_e) => {
          var Ae, Me;
          ie = {
            x: Math.abs(Math.round(_e.pageX) - (((Ae = De.current) == null ? void 0 : Ae.x) ?? 0)),
            y: Math.abs(Math.round(_e.pageY) - (((Me = De.current) == null ? void 0 : Me.y) ?? 0))
          };
        }, "handlePointerMove"), ce = /* @__PURE__ */ qe((_e) => {
          ie.x <= 10 && ie.y <= 10 ? _e.preventDefault() : _e.composedPath().includes(N) || ae(!1), document.removeEventListener("pointermove", te), De.current = null;
        }, "handlePointerUp");
        return De.current !== null && (document.addEventListener("pointermove", te), document.addEventListener("pointerup", ce, { capture: !0, once: !0 })), () => {
          document.removeEventListener("pointermove", te), document.removeEventListener("pointerup", ce, { capture: !0 });
        };
      }
    }, [N, ae, De]), b.useEffect(() => {
      const ie = /* @__PURE__ */ qe(() => ae(!1), "close");
      return window.addEventListener("blur", ie), window.addEventListener("resize", ie), () => {
        window.removeEventListener("blur", ie), window.removeEventListener("resize", ie);
      };
    }, [ae]);
    const [Je, z] = Jp((ie) => {
      const te = fe().filter((Ae) => !Ae.disabled), ce = te.find((Ae) => Ae.ref.current === document.activeElement), _e = Wp(te, ie, ce);
      _e && setTimeout(() => {
        var Ae;
        return (Ae = _e.ref.current) == null ? void 0 : Ae.focus();
      });
    }), Z = b.useCallback(
      (ie, te, ce) => {
        const _e = !ee.current;
        _e && (ee.current = !0);
        const Ae = !Q.current && !ce;
        D.value !== void 0 && D.value === te || Ae ? (X(ie), Ae && (Q.current = !0)) : _e && X(ie);
      },
      [D.value]
    ), re = b.useCallback(() => N == null ? void 0 : N.focus(), [N]), se = b.useCallback(
      (ie, te, ce) => {
        if (!ie) return;
        const _e = !K.current;
        _e && (K.current = !0);
        const Ae = !Q.current && !ce;
        (D.value !== void 0 && D.value === te || Ae || _e) && le(ie);
      },
      [D.value]
    ), Ce = u === xy.Popper ? yy : fT, we = Ce === yy ? {
      side: h,
      sideOffset: v,
      align: S,
      alignOffset: x,
      arrowPadding: y,
      collisionBoundary: _,
      collisionPadding: E,
      sticky: w,
      hideWhenDetached: R,
      avoidCollisions: j
    } : {};
    return /* @__PURE__ */ d.jsx(
      q0,
      {
        scope: o,
        content: N,
        viewport: H,
        onViewportChange: L,
        itemRefCallback: Z,
        selectedItem: k,
        onItemLeave: re,
        itemTextRefCallback: se,
        focusSelectedItem: q,
        selectedItemText: W,
        position: u,
        isPositioned: he,
        searchRef: Je,
        children: /* @__PURE__ */ d.jsx(Pp, { as: uT, allowPinchZoom: !0, children: /* @__PURE__ */ d.jsx(
          $b,
          {
            asChild: !0,
            trapped: D.open,
            onMountAutoFocus: (ie) => {
              ie.preventDefault();
            },
            onUnmountAutoFocus: Ke(f, (ie) => {
              var te;
              (te = D.trigger) == null || te.focus({ preventScroll: !0 }), ie.preventDefault();
            }),
            children: /* @__PURE__ */ d.jsx(
              Fb,
              {
                asChild: !0,
                disableOutsidePointerEvents: !0,
                onEscapeKeyDown: p,
                onPointerDownOutside: g,
                onFocusOutside: (ie) => ie.preventDefault(),
                onDismiss: () => D.onOpenChange(!1),
                children: /* @__PURE__ */ d.jsx(
                  Ce,
                  {
                    role: "listbox",
                    id: D.contentId,
                    "data-state": D.open ? "open" : "closed",
                    dir: D.dir,
                    onContextMenu: (ie) => ie.preventDefault(),
                    ...A,
                    ...we,
                    onPlaced: () => ge(!0),
                    ref: G,
                    style: {
                      // flex layout so we can place the scroll buttons properly
                      display: "flex",
                      flexDirection: "column",
                      // reset the outline by default as the content MAY get focused
                      outline: "none",
                      ...A.style
                    },
                    onKeyDown: Ke(A.onKeyDown, (ie) => {
                      const te = ie.ctrlKey || ie.altKey || ie.metaKey;
                      if (ie.key === "Tab" && ie.preventDefault(), !te && ie.key.length === 1 && z(ie.key), ["ArrowUp", "ArrowDown", "Home", "End"].includes(ie.key)) {
                        let _e = fe().filter((Ae) => !Ae.disabled).map((Ae) => Ae.ref.current);
                        if (["ArrowUp", "End"].includes(ie.key) && (_e = _e.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(ie.key)) {
                          const Ae = ie.target, Me = _e.indexOf(Ae);
                          _e = _e.slice(Me + 1);
                        }
                        setTimeout(() => oe(_e)), ie.preventDefault();
                      }
                    })
                  }
                )
              }
            )
          }
        ) })
      }
    );
  }, "SelectContentImpl")
), fT = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ qe(function(l, r) {
  const { __scopeSelect: o, onPlaced: u, ...f } = l, p = ml(Fl, o), g = Mc(Fl, o), [h, v] = b.useState(null), [S, x] = b.useState(null), y = nt(r, x), _ = Zp(o), E = b.useRef(!1), w = b.useRef(!0), { viewport: R, selectedItem: j, selectedItemText: A, focusSelectedItem: D } = g, N = b.useCallback(() => {
    if (p.trigger && p.valueNode && h && S && R && j && A) {
      const G = p.trigger.getBoundingClientRect(), k = S.getBoundingClientRect(), X = p.valueNode.getBoundingClientRect(), W = A.getBoundingClientRect();
      if (p.dir !== qD.RTL) {
        const ce = W.left - k.left, _e = X.left - ce, Ae = G.left - _e, Me = G.width + Ae, yt = Math.max(Me, k.width), We = window.innerWidth - Nn, Pe = cp(_e, [
          Nn,
          // Prevents the content from going off the starting edge of the
          // viewport. It may still go off the ending edge, but this can be
          // controlled by the user since they may want to manage overflow in a
          // specific way.
          // https://github.com/radix-ui/primitives/issues/2049
          Math.max(Nn, We - yt)
        ]);
        h.style.minWidth = Me + "px", h.style.left = Pe + "px";
      } else {
        const ce = k.right - W.right, _e = window.innerWidth - X.right - ce, Ae = window.innerWidth - G.right - _e, Me = G.width + Ae, yt = Math.max(Me, k.width), We = window.innerWidth - Nn, Pe = cp(_e, [
          Nn,
          Math.max(Nn, We - yt)
        ]);
        h.style.minWidth = Me + "px", h.style.right = Pe + "px";
      }
      const le = _(), fe = window.innerHeight - Nn * 2, he = R.scrollHeight, ge = window.getComputedStyle(S), Q = parseInt(ge.borderTopWidth, 10), ee = parseInt(ge.paddingTop, 10), K = parseInt(ge.borderBottomWidth, 10), oe = parseInt(ge.paddingBottom, 10), q = Q + ee + he + oe + K, ae = Math.min(j.offsetHeight * 5, q), De = window.getComputedStyle(R), Je = parseInt(De.paddingTop, 10), z = parseInt(De.paddingBottom, 10), Z = G.top + G.height / 2 - Nn, re = fe - Z, se = j.offsetHeight / 2, Ce = j.offsetTop + se, we = Q + ee + Ce, ie = q - we;
      if (we <= Z) {
        const ce = le.length > 0 && j === le[le.length - 1].ref.current;
        h.style.bottom = "0px";
        const _e = S.clientHeight - R.offsetTop - R.offsetHeight, Ae = Math.max(
          re,
          se + // viewport might have padding bottom, include it to avoid a scrollable viewport
          (ce ? z : 0) + _e + K
        ), Me = we + Ae;
        h.style.height = Me + "px";
      } else {
        const ce = le.length > 0 && j === le[0].ref.current;
        h.style.top = "0px";
        const Ae = Math.max(
          Z,
          Q + R.offsetTop + // viewport might have padding top, include it to avoid a scrollable viewport
          (ce ? Je : 0) + se
        ) + ie;
        h.style.height = Ae + "px", R.scrollTop = we - Z + R.offsetTop;
      }
      h.style.margin = `${Nn}px 0`, h.style.minHeight = ae + "px", h.style.maxHeight = fe + "px", u == null || u(), requestAnimationFrame(() => E.current = !0);
    }
  }, [
    _,
    p.trigger,
    p.valueNode,
    h,
    S,
    R,
    j,
    A,
    p.dir,
    u
  ]);
  st(() => N(), [N]);
  const [M, H] = b.useState();
  st(() => {
    S && H(window.getComputedStyle(S).zIndex);
  }, [S]);
  const L = b.useCallback(
    (G) => {
      G && w.current === !0 && (N(), D == null || D(), w.current = !1);
    },
    [N, D]
  );
  return /* @__PURE__ */ d.jsx(
    pT,
    {
      scope: o,
      contentWrapper: h,
      shouldExpandOnScrollRef: E,
      onScrollButtonChange: L,
      children: /* @__PURE__ */ d.jsx(
        "div",
        {
          ref: v,
          style: {
            display: "flex",
            flexDirection: "column",
            position: "fixed",
            zIndex: M
          },
          children: /* @__PURE__ */ d.jsx(
            ct.div,
            {
              ...f,
              ref: y,
              style: {
                // When we get the height of the content, it includes borders. If we were to set
                // the height without having `boxSizing: 'border-box'` it would be too big.
                boxSizing: "border-box",
                // We need to ensure the content doesn't get taller than the wrapper
                maxHeight: "100%",
                ...f.style
              }
            }
          )
        }
      )
    }
  );
}, "SelectItemAlignedPosition")), yy = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ qe(function(l, r) {
  const {
    __scopeSelect: o,
    align: u = "start",
    collisionPadding: f = Nn,
    ...p
  } = l, g = Kp(o);
  return /* @__PURE__ */ d.jsx(
    LD,
    {
      ...g,
      ...p,
      ref: r,
      align: u,
      collisionPadding: f,
      style: {
        // Ensure border-box for floating-ui calculations
        boxSizing: "border-box",
        ...p.style,
        "--radix-select-content-transform-origin": "var(--radix-popper-transform-origin)",
        "--radix-select-content-available-width": "var(--radix-popper-available-width)",
        "--radix-select-content-available-height": "var(--radix-popper-available-height)",
        "--radix-select-trigger-width": "var(--radix-popper-anchor-width)",
        "--radix-select-trigger-height": "var(--radix-popper-anchor-height)"
      }
    }
  );
}, "SelectPopperPosition")), [pT, gT] = Xl(Fl, {}), by = "SelectViewport", mT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, nonce: u, ...f } = l, p = Mc(by, o), g = gT(by, o), h = nt(r, p.onViewportChange), v = b.useRef(0);
    return /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(
        "style",
        {
          dangerouslySetInnerHTML: {
            __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}"
          },
          nonce: u
        }
      ),
      /* @__PURE__ */ d.jsx(Nc.Slot, { scope: o, children: /* @__PURE__ */ d.jsx(
        ct.div,
        {
          "data-radix-select-viewport": "",
          role: "presentation",
          ...f,
          ref: h,
          style: {
            // we use position: 'relative' here on the `viewport` so that when we call
            // `selectedItem.offsetTop` in calculations, the offset is relative to the viewport
            // (independent of the scrollUpButton).
            position: "relative",
            flex: 1,
            // Viewport should only be scrollable in the vertical direction.
            // This won't work in vertical writing modes, so we'll need to
            // revisit this if/when that is supported
            // https://developer.chrome.com/blog/vertical-form-controls
            overflowX: "hidden",
            overflowY: "auto",
            ...f.style
          },
          onScroll: Ke(f.onScroll, (S) => {
            const x = S.currentTarget, { contentWrapper: y, shouldExpandOnScrollRef: _ } = g;
            if (_ != null && _.current && y) {
              const E = Math.abs(v.current - x.scrollTop);
              if (E > 0) {
                const w = window.innerHeight - Nn * 2, R = parseFloat(y.style.minHeight), j = parseFloat(y.style.height), A = Math.max(R, j);
                if (A < w) {
                  const D = A + E, N = Math.min(w, D), M = D - N;
                  y.style.height = N + "px", y.style.bottom === "0px" && (x.scrollTop = M > 0 ? M : 0, y.style.justifyContent = "flex-end");
                }
              }
            }
            v.current = x.scrollTop;
          })
        }
      ) })
    ] });
  }, "SelectViewport")
), hT = "SelectGroup", [W2, eA] = Xl(hT), up = "SelectItem", [vT, Y0] = Xl(up), xT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const {
      __scopeSelect: o,
      value: u,
      disabled: f = !1,
      textValue: p,
      ...g
    } = l, h = ml(up, o), v = Mc(up, o), S = h.value === u, [x, y] = b.useState(p ?? ""), [_, E] = b.useState(!1), w = Zn(
      (N) => {
        var M;
        return (M = v.itemRefCallback) == null ? void 0 : M.call(v, N, u, f);
      }
    ), R = nt(r, w), j = qa(), A = b.useRef("touch");
    function D(N) {
      h.hasConsumerStoppedPropagationRef.current = N.isPropagationStopped(), h.onUserSelect(u), h.onOpenChange(!1);
    }
    return qe(D, "handleSelect"), /* @__PURE__ */ d.jsx(
      vT,
      {
        scope: o,
        value: u,
        disabled: f,
        textId: j,
        isSelected: S,
        onItemTextChange: b.useCallback((N) => {
          y((M) => M || ((N == null ? void 0 : N.textContent) ?? "").trim());
        }, []),
        children: /* @__PURE__ */ d.jsx(
          Nc.ItemSlot,
          {
            scope: o,
            value: u,
            disabled: f,
            textValue: x,
            children: /* @__PURE__ */ d.jsx(
              ct.div,
              {
                role: "option",
                "aria-labelledby": j,
                "data-highlighted": _ ? "" : void 0,
                "aria-selected": S && _,
                "data-state": S ? "checked" : "unchecked",
                "aria-disabled": f || void 0,
                "data-disabled": f ? "" : void 0,
                tabIndex: f ? void 0 : -1,
                ...g,
                ref: R,
                onFocus: Ke(g.onFocus, () => E(!0)),
                onBlur: Ke(g.onBlur, () => E(!1)),
                onClick: Ke(g.onClick, (N) => {
                  f || A.current !== "mouse" && D(N);
                }),
                onPointerUp: Ke(g.onPointerUp, (N) => {
                  f || A.current === "mouse" && D(N);
                }),
                onPointerDown: Ke(g.onPointerDown, (N) => {
                  A.current = N.pointerType;
                }),
                onPointerMove: Ke(g.onPointerMove, (N) => {
                  var M;
                  A.current = N.pointerType, f ? (M = v.onItemLeave) == null || M.call(v) : A.current === "mouse" && N.currentTarget.focus({ preventScroll: !0 });
                }),
                onPointerLeave: Ke(g.onPointerLeave, (N) => {
                  var M;
                  N.currentTarget === document.activeElement && ((M = v.onItemLeave) == null || M.call(v));
                }),
                onKeyDown: Ke(g.onKeyDown, (N) => {
                  var H;
                  f || N.target !== N.currentTarget || ((H = v.searchRef) == null ? void 0 : H.current) !== "" && N.key === " " || ($D.includes(N.key) && D(N), N.key === " " && N.preventDefault());
                })
              }
            )
          }
        )
      }
    );
  }, "SelectItem")
), ec = "SelectItemText", yT = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, className: u, style: f, ...p } = l, g = ml(ec, o), h = Mc(ec, o), v = Y0(ec, o), S = KD(ec, o), [x, y] = b.useState(null), _ = Zn(
      (D) => {
        var N;
        return (N = h.itemTextRefCallback) == null ? void 0 : N.call(h, D, v.value, v.disabled);
      }
    ), E = nt(
      r,
      y,
      v.onItemTextChange,
      _
    ), w = x == null ? void 0 : x.textContent, R = b.useMemo(
      () => /* @__PURE__ */ d.jsx("option", { value: v.value, disabled: v.disabled, children: w }, v.value),
      [v.disabled, v.value, w]
    ), { onNativeOptionAdd: j, onNativeOptionRemove: A } = S;
    return st(() => (j(R), () => A(R)), [j, A, R]), /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(ct.span, { id: v.textId, ...p, ref: E }),
      v.isSelected && g.valueNode && !g.valueNodeHasChildren && !go(g.value) ? $l.createPortal(p.children, g.valueNode) : null
    ] });
  }, "SelectItemText")
), bT = "SelectItemIndicator", ST = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ qe(function(l, r) {
    const { __scopeSelect: o, ...u } = l;
    return Y0(bT, o).isSelected ? /* @__PURE__ */ d.jsx(ct.span, { "aria-hidden": !0, ...u, ref: r }) : null;
  }, "SelectItemIndicator")
), _T = "SelectBubbleInput", CT = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ qe(function({ __scopeSelect: l, ...r }, o) {
    const u = ml(_T, l), { value: f, onValueChange: p, required: g, disabled: h, name: v, autoComplete: S, form: x, userSelection: y } = u, { nativeOptions: _, nativeSelectKey: E } = u, w = b.useRef(null), R = nt(o, w), j = f ?? "", A = b.useRef(j), D = b.useRef(y), N = b.useRef(!1), M = Array.from(_).some(
      (H) => (H.props.value ?? "") === ""
    );
    return b.useEffect(() => {
      const H = w.current;
      if (!H) return;
      const L = window.HTMLSelectElement.prototype, k = Object.getOwnPropertyDescriptor(
        L,
        "value"
      ).set, X = y !== null && y !== D.current;
      D.current = y;
      const W = A.current !== j;
      A.current = j;
      const le = X && W;
      if (X && !W && y.value !== j && !y.hasConsumerStoppedPropagation && k) {
        N.current = !0;
        try {
          k.call(H, y.value), H.dispatchEvent(new Event("change", { bubbles: !0 }));
        } finally {
          N.current = !1, k.call(H, j);
        }
        return;
      }
      const fe = le && !y.hasConsumerStoppedPropagation;
      if (W && k) {
        const he = new Event("change", { bubbles: fe });
        k.call(H, j), H.dispatchEvent(he);
      }
    }, [j, y]), /* @__PURE__ */ d.jsxs(
      ct.select,
      {
        "aria-hidden": !0,
        required: g,
        tabIndex: -1,
        name: v,
        autoComplete: S,
        disabled: h,
        form: x,
        onChange: (H) => {
          N.current || p(H.target.value);
        },
        ...r,
        style: { ...kD, ...r.style },
        ref: R,
        defaultValue: j,
        children: [
          go(f) && !M ? /* @__PURE__ */ d.jsx("option", { value: "" }) : null,
          Array.from(_)
        ]
      },
      E
    );
  }, "SelectBubbleInput")
);
function $0(n) {
  return typeof n == "function";
}
qe($0, "isFunction");
function go(n) {
  return n === "" || n === void 0;
}
qe(go, "shouldShowPlaceholder");
function Jp(n) {
  const l = Zn(n), r = b.useRef(""), o = b.useRef(0), u = b.useCallback(
    (p) => {
      const g = r.current + p;
      l(g);
      function h(v) {
        r.current = v, window.clearTimeout(o.current), v !== "" && (o.current = window.setTimeout(() => h(""), 1e3));
      }
      qe(h, "updateSearch"), h(g);
    },
    [l]
  ), f = b.useCallback(() => {
    r.current = "", window.clearTimeout(o.current);
  }, []);
  return b.useEffect(() => () => window.clearTimeout(o.current), []), [r, u, f];
}
qe(Jp, "useTypeaheadSearch");
function Wp(n, l, r) {
  const u = l.length > 1 && Array.from(l).every((v) => v === l[0]) ? l[0] : l, f = r ? n.indexOf(r) : -1;
  let p = X0(n, Math.max(f, 0));
  u.length === 1 && (p = p.filter((v) => v !== r));
  const h = p.find(
    (v) => v.textValue.toLowerCase().startsWith(u.toLowerCase())
  );
  return h !== r ? h : void 0;
}
qe(Wp, "findNextItem");
function X0(n, l) {
  return n.map((r, o) => n[(l + o) % n.length]);
}
qe(X0, "wrapArray");
function eg({ actions: n, moreLabel: l, maxInline: r = 3, className: o = "" }) {
  const u = n.filter((_) => !_.hidden), f = u.slice(0, r), p = u.slice(r), [g, h] = b.useState(!1), [v, S] = b.useState(), x = b.useRef(null), y = b.useRef(null);
  return b.useLayoutEffect(() => {
    var M, H;
    if (!g || !x.current) return;
    const _ = x.current.getBoundingClientRect(), E = ((M = y.current) == null ? void 0 : M.offsetWidth) ?? 156, w = ((H = y.current) == null ? void 0 : H.offsetHeight) ?? p.length * 34 + 10, R = window.innerWidth, j = window.innerHeight, A = Math.max(8, Math.min(_.right - E, R - E - 8)), N = _.bottom + 4 + w <= j - 8 ? _.bottom + 4 : Math.max(8, _.top - w - 4);
    S({ top: N, left: A });
  }, [g, p.length]), b.useEffect(() => {
    if (!g) return;
    function _(R) {
      var A, D;
      const j = R.target;
      (A = x.current) != null && A.contains(j) || (D = y.current) != null && D.contains(j) || h(!1);
    }
    function E(R) {
      var j;
      R.key === "Escape" && (R.stopPropagation(), h(!1), (j = x.current) == null || j.focus());
    }
    function w() {
      h(!1);
    }
    return document.addEventListener("mousedown", _), document.addEventListener("keydown", E), window.addEventListener("scroll", w, !0), window.addEventListener("resize", w), () => {
      document.removeEventListener("mousedown", _), document.removeEventListener("keydown", E), window.removeEventListener("scroll", w, !0), window.removeEventListener("resize", w);
    };
  }, [g]), u.length === 0 ? null : /* @__PURE__ */ d.jsxs(
    "div",
    {
      className: `pc-row-actions ${o}`.trim(),
      onClick: (_) => _.stopPropagation(),
      onKeyDown: (_) => _.stopPropagation(),
      children: [
        f.map((_) => /* @__PURE__ */ d.jsx(
          "button",
          {
            type: "button",
            className: `pc-row-action${_.danger ? " pc-row-action--danger" : ""}`,
            "aria-label": _.ariaLabel,
            disabled: _.disabled,
            onClick: (E) => {
              E.stopPropagation(), _.onClick();
            },
            children: _.label
          },
          _.key
        )),
        p.length > 0 ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
          /* @__PURE__ */ d.jsx(
            "button",
            {
              ref: x,
              type: "button",
              className: "pc-row-action pc-row-action--more",
              "aria-label": l,
              "aria-haspopup": "menu",
              "aria-expanded": g,
              onClick: (_) => {
                _.stopPropagation(), h((E) => !E);
              },
              children: /* @__PURE__ */ d.jsx(Rw, { "aria-hidden": "true", size: 15 })
            }
          ),
          g && typeof document < "u" ? $l.createPortal(
            /* @__PURE__ */ d.jsx(
              "div",
              {
                ref: y,
                role: "menu",
                className: "pc-row-actions__menu",
                style: v ? { top: `${v.top}px`, left: `${v.left}px` } : { visibility: "hidden" },
                onClick: (_) => _.stopPropagation(),
                onKeyDown: (_) => _.stopPropagation(),
                children: p.map((_) => /* @__PURE__ */ d.jsx(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    className: `pc-row-actions__item${_.danger ? " pc-row-actions__item--danger" : ""}`,
                    "aria-label": _.ariaLabel,
                    disabled: _.disabled,
                    onClick: (E) => {
                      E.stopPropagation(), h(!1), _.onClick();
                    },
                    children: _.label
                  },
                  _.key
                ))
              }
            ),
            document.body
          ) : null
        ] }) : null
      ]
    }
  );
}
const Q0 = "__praxis_empty__", Uf = (n) => n === "" ? Q0 : n, wT = (n) => n === Q0 ? "" : n;
function J(n) {
  return null;
}
function Z0(n) {
  const l = [];
  return uc.Children.forEach(n, (r) => {
    if (b.isValidElement(r)) {
      if (r.type === uc.Fragment) {
        l.push(...Z0(r.props.children));
        return;
      }
      if (r.type === J || r.type === "option") {
        const o = r.props, u = o.value === void 0 ? "" : String(o.value);
        l.push({ value: u, label: o.children ?? u, disabled: o.disabled });
      }
    }
  }), l;
}
const de = uc.forwardRef(
  function({ className: l = "", variant: r = "secondary", ...o }, u) {
    return /* @__PURE__ */ d.jsx("button", { ref: u, className: `pc-button pc-button--${r} ${l}`, ...o });
  }
);
function gt({ className: n = "", ...l }) {
  return /* @__PURE__ */ d.jsx("input", { className: `pc-input ${n}`, ...l });
}
function K0({ className: n = "", onCheckedChange: l, onChange: r, ...o }) {
  function u(f) {
    const p = f === !0;
    l == null || l(p), r == null || r({ target: { checked: p }, currentTarget: { checked: p } });
  }
  return /* @__PURE__ */ d.jsx(JR, { className: `pc-checkbox__control ${n}`.trim(), onCheckedChange: u, ...o, children: /* @__PURE__ */ d.jsx(eE, { className: "pc-checkbox__indicator", children: /* @__PURE__ */ d.jsx(ib, { "aria-hidden": "true", size: 12, strokeWidth: 2.75 }) }) });
}
function He({
  id: n,
  name: l,
  value: r,
  defaultValue: o,
  placeholder: u,
  disabled: f,
  required: p,
  className: g = "",
  "aria-label": h,
  "aria-labelledby": v,
  "aria-describedby": S,
  "aria-invalid": x,
  onValueChange: y,
  onChange: _,
  children: E
}) {
  const w = Z0(E), R = r === void 0 ? void 0 : Uf(String(r)), j = o === void 0 ? void 0 : Uf(String(o));
  function A(D) {
    const N = wT(D);
    y == null || y(N), _ == null || _({ target: { value: N }, currentTarget: { value: N } });
  }
  return /* @__PURE__ */ d.jsxs(JD, { name: l, value: R, defaultValue: j, disabled: f, required: p, onValueChange: A, children: [
    /* @__PURE__ */ d.jsxs(
      eT,
      {
        id: n,
        className: `pc-input pc-select-trigger ${g}`.trim(),
        "aria-label": h,
        "aria-labelledby": v,
        "aria-describedby": S,
        "aria-invalid": x,
        children: [
          /* @__PURE__ */ d.jsx(nT, { placeholder: u }),
          /* @__PURE__ */ d.jsx(iT, { className: "pc-select-icon", children: /* @__PURE__ */ d.jsx(ww, { "aria-hidden": "true", size: 15 }) })
        ]
      }
    ),
    /* @__PURE__ */ d.jsx(oT, { children: /* @__PURE__ */ d.jsx(sT, { className: "pc-select-content", position: "popper", sideOffset: 4, children: /* @__PURE__ */ d.jsx(mT, { className: "pc-select-viewport", children: w.map((D) => {
      const N = Uf(D.value);
      return /* @__PURE__ */ d.jsxs(xT, { value: N, disabled: D.disabled, className: "pc-select-item", children: [
        /* @__PURE__ */ d.jsx(yT, { children: D.label }),
        /* @__PURE__ */ d.jsx(ST, { className: "pc-select-item-indicator", children: /* @__PURE__ */ d.jsx(ib, { "aria-hidden": "true", size: 14 }) })
      ] }, N);
    }) }) }) })
  ] });
}
function Di({ tone: n, children: l }) {
  return /* @__PURE__ */ d.jsx("span", { className: `pc-badge pc-badge--${n}`, children: l });
}
const J0 = b.createContext(void 0), dp = 460, RT = 340, ET = 720;
let tc = dp;
function Zt({ onOpenChange: n, children: l, ...r }) {
  return /* @__PURE__ */ d.jsx(J0.Provider, { value: () => n == null ? void 0 : n(!1), children: /* @__PURE__ */ d.jsx(cj, { onOpenChange: n, ...r, children: l }) });
}
function $e({ label: n, help: l, error: r, htmlFor: o, children: u }) {
  const f = `${o}-help`, p = `${o}-error`, g = r ? p : l ? f : void 0, h = b.isValidElement(u) ? b.cloneElement(u, { "aria-describedby": [u.props["aria-describedby"], g].filter(Boolean).join(" ") || void 0 }) : u;
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-field", children: [
    /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
      /* @__PURE__ */ d.jsx("label", { htmlFor: o, children: n }),
      l ? /* @__PURE__ */ d.jsx("praxis-tip", { label: n, text: l, "description-id": f }) : null
    ] }),
    h,
    r ? /* @__PURE__ */ d.jsx("p", { id: p, role: "alert", children: r }) : null
  ] });
}
function mo({ title: n, description: l, closeLabel: r, children: o }) {
  return /* @__PURE__ */ d.jsxs(dj, { children: [
    /* @__PURE__ */ d.jsx(fj, { className: "pc-overlay" }),
    /* @__PURE__ */ d.jsxs(mj, { className: "pc-dialog", children: [
      /* @__PURE__ */ d.jsxs("header", { className: "pc-dialog__header", children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(xj, { children: n }),
          l ? /* @__PURE__ */ d.jsx(yj, { children: l }) : null
        ] }),
        /* @__PURE__ */ d.jsx(Sj, { className: "pc-icon-button", "aria-label": r, children: /* @__PURE__ */ d.jsx(Aw, { "aria-hidden": "true", size: 18 }) })
      ] }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-dialog__body", children: o })
    ] })
  ] });
}
function Ti({ title: n, description: l, closeLabel: r, children: o }) {
  const u = b.useContext(J0);
  b.useEffect(() => {
    const g = document.documentElement;
    return g.dataset.praxisInspectorOpen = "true", g.style.setProperty("--praxis-inspector-width", `${tc}px`), () => {
      delete g.dataset.praxisInspectorOpen;
    };
  }, []), b.useEffect(() => {
    function g(h) {
      h.key === "Escape" && (u == null || u());
    }
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [u]);
  function f(g) {
    g.preventDefault();
    const h = document.documentElement, v = g.clientX, S = tc;
    function x(_) {
      const E = Math.max(RT, Math.min(ET, S + (v - _.clientX)));
      tc = E, h.style.setProperty("--praxis-inspector-width", `${E}px`);
    }
    function y() {
      window.removeEventListener("pointermove", x), window.removeEventListener("pointerup", y);
    }
    window.addEventListener("pointermove", x), window.addEventListener("pointerup", y);
  }
  function p() {
    tc = dp, document.documentElement.style.setProperty("--praxis-inspector-width", `${dp}px`);
  }
  return typeof document > "u" ? null : $l.createPortal(
    /* @__PURE__ */ d.jsxs(
      "aside",
      {
        className: "praxis-inspector-pane pc-inspector-pane",
        role: "dialog",
        "aria-modal": "false",
        "aria-label": n,
        onKeyDown: (g) => {
          g.key === "Escape" && (g.stopPropagation(), u == null || u());
        },
        children: [
          /* @__PURE__ */ d.jsx(
            "div",
            {
              className: "praxis-inspector-resizer",
              role: "separator",
              "aria-orientation": "vertical",
              onPointerDown: f,
              onDoubleClick: p
            }
          ),
          /* @__PURE__ */ d.jsxs("header", { className: "pc-sheet__header", children: [
            /* @__PURE__ */ d.jsxs("div", { children: [
              /* @__PURE__ */ d.jsx("h2", { children: n }),
              /* @__PURE__ */ d.jsx("p", { children: l })
            ] }),
            /* @__PURE__ */ d.jsxs("button", { type: "button", className: "pc-inspector-collapse", "aria-label": r, onClick: () => u == null ? void 0 : u(), children: [
              /* @__PURE__ */ d.jsx(Ew, { "aria-hidden": "true", size: 16 }),
              /* @__PURE__ */ d.jsx("span", { children: r })
            ] })
          ] }),
          /* @__PURE__ */ d.jsx("div", { className: "pc-sheet__body", children: o })
        ]
      }
    ),
    document.body
  );
}
const jT = {
  eyebrow: "Code operations",
  title: "Resources",
  description: "Find runtimes and workspaces by owner or profile.",
  refresh: "Refresh",
  runtimes: "Runtimes",
  workspaces: "Workspaces",
  tenantBoundary: "Organization boundary",
  tenantBoundaryDescription: "Only resources authorized for your current organization are returned. Tenant identity never comes from this page.",
  runtimeFilters: "Runtime filters",
  workspaceFilters: "Workspace filters",
  state: "State",
  driver: "Driver",
  userId: "User ID",
  executionProfile: "Execution profile",
  allStates: "All states",
  allDrivers: "All drivers",
  filterUserPlaceholder: "Exact user ID",
  filterProfilePlaceholder: "Exact profile",
  applyFilters: "Apply filters",
  clearFilters: "Clear",
  invalidFilter: "Use an exact ID containing only letters, numbers, dot, underscore, colon, or hyphen.",
  sortBy: "Sort by",
  direction: "Direction",
  updated: "Updated",
  created: "Created",
  ascending: "Ascending",
  descending: "Descending",
  runtimeId: "Runtime ID",
  workspaceId: "Workspace ID",
  status: "Status",
  resources: "Resources",
  runtime: "Runtime",
  profile: "Profile",
  path: "Relative path",
  details: "Details",
  runtimeDetails: "Runtime details",
  runtimeDetailsDescription: "Read-only launch, health, capacity, and policy facts. Internal endpoints and credentials are never exposed.",
  workspaceDetails: "Workspace details",
  workspaceDetailsDescription: "Read-only workspace identity and lifecycle facts. This view does not provide file or terminal access.",
  relatedWorkspaces: "Related workspaces",
  relatedSummary: "Showing {shown} of {total}",
  noRelatedWorkspaces: "No workspaces are bound to this runtime.",
  relatedWorkspacesFailed: "Related workspaces could not be loaded.",
  close: "Close",
  identity: "Identity",
  health: "Health",
  capacity: "Capacity",
  launchFacts: "Immutable launch facts",
  imageReference: "Image reference",
  imageDigest: "Image digest",
  nodeId: "Node ID",
  notApplicable: "Not applicable",
  notReported: "Not reported",
  observed: "Last observed",
  securityProfile: "Security profile revision",
  networkPolicy: "Network policy revision",
  fencingRevision: "Fencing revision",
  cpu: "CPU",
  memory: "Memory",
  volume: "Volume",
  pidLimit: "PID limit",
  idleTimeout: "Idle timeout",
  readOnlyRoot: "Read-only root filesystem",
  yes: "Yes",
  no: "No",
  loadingRuntimes: "Loading runtimes…",
  loadingWorkspaces: "Loading workspaces…",
  emptyRuntimes: "No runtimes match your filters.",
  emptyWorkspaces: "No workspaces match your filters.",
  loadFailed: "Resources could not be loaded.",
  forbidden: "You do not have organization-wide permission to view these resources.",
  rateLimited: "Too many requests. Wait briefly and try again.",
  retry: "Retry",
  stale: "Showing the last successful result. Refresh to verify current state.",
  pageSummary: "{start}–{end} of {total}",
  pageNumber: "Page {page} of {pages}",
  previous: "Previous",
  next: "Next",
  rowsPerPage: "Rows per page",
  openDetails: "Open details for {id}",
  pending: "Pending",
  starting: "Starting",
  sleeping: "Sleeping",
  ready: "Ready",
  provisioning: "Provisioning",
  stopping: "Stopping",
  stopped: "Stopped",
  failed: "Failed",
  active: "Active",
  deleting: "Deleting",
  local_docker: "Local Docker",
  remote_docker: "Remote Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "Tool governance",
  toolPolicyTitle: "Tool policy",
  toolPolicyDescription: "Review the default tool action and exceptions.",
  editPolicy: "Edit policy",
  minimumRiskBoundary: "Runtime minimum-risk boundary",
  minimumRiskBoundaryDescription: "Deny always wins. High-risk, unknown, and external-agent actions still require approval even when a rule says Allow.",
  policySaved: "Tool policy saved. New requests use the new revision immediately.",
  loadingToolPolicy: "Loading the effective Tool Policy…",
  effectivePolicy: "Effective Tool Policy",
  defaultAction: "Default action",
  defaultActionHelp: "Applied only when no rule matches. Allow is intentionally unavailable as a default.",
  ruleCount: "Rules",
  updatedBy: "Updated by",
  revision: "Revision",
  rules: "Policy rules",
  rulePrecedence: "Rules are evaluated as a set, not top to bottom: Deny wins, then Require approval, then Allow.",
  ruleTotal: "{total} rules",
  ruleId: "Rule ID",
  origin: "Origin",
  capability: "Capability",
  providerScope: "Provider scope",
  policyAction: "Action",
  allProviders: "All providers",
  emptyRules: "No custom rules. The default action applies to every Tool request.",
  openRuleDetails: "Open details for rule {id}",
  editPolicyTitle: "Edit Tool Policy",
  editPolicyDescription: "Changes take effect immediately for new Tool requests and are protected by revision and idempotency checks.",
  ruleEditorHelp: "Match only low-sensitivity origin, capability, and provider facts. Rule order does not change precedence.",
  addRule: "Add rule",
  noCustomRules: "No custom rules. Add one only when the default action is too broad.",
  minimumRiskWarning: "Allow cannot bypass Runtime minimum-risk enforcement. High, critical, unknown, and external-agent actions are upgraded to Require approval.",
  invalidPolicyForm: "Use unique IDs containing only letters, numbers, dot, underscore, colon, or hyphen, and complete every rule.",
  savingPolicy: "Saving…",
  savePolicy: "Save policy",
  cancel: "Cancel",
  policyConflict: "This policy changed after you opened it. Reload the current revision before editing again.",
  policyForbidden: "You do not have permission to manage this organization's Tool Policy.",
  savePolicyFailed: "The Tool Policy could not be saved.",
  loadPolicyFailed: "The effective Tool Policy could not be loaded.",
  reloadPolicy: "Reload policy",
  providerScopeHelp: "Optional exact provider ID. Leave blank to match all providers.",
  ruleNumber: "Rule {number}",
  removeRule: "Remove rule {id}",
  remove: "Remove",
  ruleDetails: "Rule details",
  matchingFacts: "Matching facts",
  ruleDetailWarning: "This view never contains prompts, arguments, Tool output, credentials, or tenant identifiers.",
  allow: "Allow",
  deny: "Deny",
  require_approval: "Require approval",
  external_coding_agent: "External coding agent",
  runtime_tool: "Runtime tool",
  workspace_read: "Workspace read",
  workspace_change: "Workspace change",
  process_execution: "Process execution",
  network_access: "Network access",
  integration_call: "Integration call",
  external_agent_action: "External agent action",
  unknown: "Unknown capability",
  repositoryEyebrow: "Repository access",
  repositoryTitle: "Repositories",
  repositoryDescription: "Manage Git connections, repository bindings and access.",
  repositoryBoundary: "Credential-safe tenant boundary",
  repositoryBoundaryDescription: "Tenant identity comes from the authenticated session. Lists never return Secret or Grant references.",
  connections: "Connections",
  bindings: "Bindings",
  connectionCreated: "Git connection created. The list now shows only its low-sensitivity facts.",
  bindingCreated: "Repository binding created. The list has been refreshed.",
  connectionFilters: "Connection filters",
  bindingFilters: "Binding filters",
  provider: "Provider",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "Public Git",
  allStatuses: "All statuses",
  enabled: "Enabled",
  disabled: "Disabled",
  newConnection: "New connection",
  newBinding: "New binding",
  connectionId: "Connection ID",
  exactConnectionId: "Exact connection ID",
  access: "Access",
  allAccessModes: "All access modes",
  read_only: "Read only",
  read_write: "Read and write",
  repositoryPath: "Repository path",
  upstreamOrigin: "Upstream origin",
  credentialState: "Credential",
  credentialConfigured: "Configured",
  noCredential: "Not configured",
  defaultBranch: "Default branch",
  notSpecified: "Not specified",
  emptyConnections: "No Git connections match these filters.",
  loadingConnections: "Loading Git connections…",
  emptyBindings: "No repository bindings match these filters.",
  loadingBindings: "Loading repository bindings…",
  newConnectionTitle: "Create Git connection",
  newConnectionDescription: "Reference a tenant Secret grant. Credential values never enter this page or Control storage.",
  connectionIdHelp: "Stable ID using letters, numbers, dot, underscore, colon, or hyphen.",
  upstreamOriginHelp: "Exact HTTPS origin only, with no path, query, fragment, or user information.",
  credentialSecretId: "Credential Secret ID",
  credentialGrantId: "Credential Grant ID",
  credentialReferenceHelp: "Enter an opaque ID issued by the Secret service, never a token or private key.",
  publicConnectionHelp: "Public repositories require no credential references.",
  enableConnection: "Enable this connection",
  enableConnectionHelp: "Enabled connections can be referenced by active repository bindings.",
  createConnection: "Create connection",
  savingRepository: "Saving…",
  newBindingTitle: "Create repository binding",
  newBindingDescription: "Bind one repository path to an approved connection and the minimum required access mode.",
  repositoryBindingId: "Binding ID",
  bindingIdHelp: "Stable ID used by Workspace configuration and audit facts.",
  bindingConnectionHelp: "Exact Connection ID from this tenant.",
  repositoryPathHelp: "Provider-relative owner/repository path, not a URL or local path.",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "Optional branch used when the caller does not select one.",
  accessHelp: "Read only is the safe default. Select read and write only when push is required.",
  enableBinding: "Enable this binding",
  enableBindingHelp: "An enabled binding requires an enabled connection.",
  createBinding: "Create binding",
  connectionDetails: "Connection details",
  connectionDetailsDescription: "Low-sensitivity connection facts only. Credential references and values are intentionally omitted.",
  connectionFacts: "Connection facts",
  bindingDetails: "Binding details",
  bindingDetailsDescription: "Repository scope and access facts without code, tokens, or Runtime endpoints.",
  bindingFacts: "Binding facts",
  repositoryForbidden: "You do not have tenant-wide permission to view repository access.",
  repositoryLoadFailed: "Repository access could not be loaded.",
  repositoryManageForbidden: "You do not have permission to create this repository resource.",
  repositoryConflict: "This ID or repository binding already exists, or the selected connection cannot be used.",
  repositoryInvalid: "Review the fields. Tokens are not accepted, and repository scope must be exact.",
  repositoryCreateFailed: "The repository resource could not be created.",
  infrastructureEyebrow: "Runtime connectivity",
  infrastructureTitle: "Infrastructure status",
  infrastructureDescription: "Check runtime health, node heartbeats and connectivity.",
  infrastructureBoundary: "Tenant-scoped diagnostic projection",
  infrastructureBoundaryDescription: "Rows start from this organization's Runtimes. Global Nodes, endpoints, capacity, keys, routes, and tickets are never returned.",
  loadingInfrastructure: "Loading infrastructure status…",
  emptyInfrastructure: "No Runtimes match these infrastructure filters in this organization.",
  infrastructureForbidden: "You do not have organization-wide permission to view infrastructure status.",
  infrastructureLoadFailed: "Infrastructure status could not be loaded.",
  infrastructureDetails: "Infrastructure details",
  infrastructureDetailsDescription: "Separate Runtime, heartbeat, and connection-path facts. A ready path does not prove the Runtime application is healthy.",
  nodeHeartbeat: "Node heartbeat",
  connectionPath: "Connection path",
  connectionMode: "Connection mode",
  readiness: "Readiness",
  reason: "Reason",
  waiting: "Waiting",
  unavailable: "Unavailable",
  nodeOnline: "Online",
  nodeBusy: "Busy",
  nodeSleeping: "Sleeping",
  nodeOffline: "Offline",
  nodeStale: "Stale heartbeat",
  nodeUnknown: "Not registered",
  runtimeGateway: "Runtime Gateway",
  encryptedRelay: "Encrypted relay",
  reasonReady: "Approved connection path is ready",
  reasonRuntimeNotReady: "Runtime lifecycle is not ready",
  reasonGatewayNotConfigured: "Runtime Gateway is not configured",
  reasonNodeUnregistered: "Assigned Node is not registered",
  reasonNodeStale: "Assigned Node heartbeat is stale",
  reasonNodeOffline: "Assigned Node is not online",
  reasonRelayUnsupported: "Assigned Node does not support encrypted relay",
  environmentEyebrow: "Coding configuration",
  environmentTitle: "Environments",
  environmentDescription: "Create development environments from approved blueprints and check their status.",
  environmentBoundary: "Non-secret configuration boundary",
  environmentBoundaryDescription: "Blueprints pin repository, Runtime profile, disk, and Coding Agent choices. Secrets, tokens, environment variables, Runtime IDs, and Node topology are never part of an Environment.",
  environmentCreated: "Environment created from the selected immutable Blueprint.",
  blueprintPublished: "Blueprint version published. Existing Environments remain pinned to their original version.",
  myEnvironments: "My environments",
  blueprintCatalog: "Blueprint catalog",
  environmentFilters: "Environment filters",
  search: "Search",
  environmentSearchPlaceholder: "Name or exact ID on this page",
  currentPageSearch: "Search this page",
  createEnvironment: "Create environment",
  publishBlueprint: "Publish blueprint",
  displayName: "Display name",
  environmentId: "Environment ID",
  blueprintId: "Blueprint ID",
  environment: "Environment",
  blueprint: "Blueprint",
  owner: "Owner",
  codingAgent: "Coding Agent",
  auto: "Auto",
  approve: "Approve",
  smart_approve: "Smart approve",
  emptyEnvironments: "No personal environments match these filters.",
  emptyBlueprints: "No approved Blueprint versions match these filters.",
  loadingEnvironments: "Loading environments…",
  loadingBlueprints: "Loading Blueprint catalog…",
  createEnvironmentTitle: "Create environment",
  createEnvironmentDescription: "Choose one approved Blueprint version. Repository, profile, disk, agent, and model facts are derived by Control and cannot be overridden here.",
  stableIdHelp: "Stable ID using letters, numbers, dot, underscore, colon, or hyphen.",
  blueprintSelectionHelp: "The exact Blueprint version stays pinned for every Workspace using this Environment.",
  selectBlueprint: "Select a Blueprint version",
  noActiveBlueprint: "No active Blueprint is available. Ask a Blueprint administrator to publish one first.",
  savingEnvironment: "Saving…",
  publishBlueprintTitle: "Publish immutable Blueprint",
  publishBlueprintDescription: "Publish a non-secret configuration version. The server validates the Repository Binding, Runtime profile, disk limit, and Coding Agent capability.",
  blueprintIdentity: "Blueprint identity",
  version: "Version",
  immutableVersionHelp: "Versions are immutable positive integers. Publish a new version to change configuration.",
  repositoryAndRuntime: "Repository and Runtime",
  workspaceDiskGiB: "Workspace disk (GiB)",
  workspaceDisk: "Workspace disk",
  mode: "Mode",
  requestedModelId: "Requested model label",
  modelLabelHelp: "Optional non-secret label passed to the external Coding Agent. Never enter an API key or token.",
  immutableBlueprintWarning: "Publishing is permanent. Existing versions are never edited in place, and this form never accepts Secret references or executable template code.",
  environmentDetails: "Environment details",
  environmentDetailsDescription: "User ownership and immutable Blueprint reference only. Runtime, Node, Workspace, Budget, and Secret data are intentionally absent.",
  environmentFacts: "Environment facts",
  blueprintDetails: "Blueprint details",
  blueprintDetailsDescription: "Approved non-secret configuration facts. Repository credentials and platform policy internals are intentionally absent.",
  blueprintFacts: "Blueprint facts",
  environmentForbidden: "You do not have tenant-wide permission to view Environments.",
  environmentLoadFailed: "Environments could not be loaded.",
  environmentManageForbidden: "You do not have permission to create this Environment resource.",
  environmentConflict: "This ID or Blueprint version already exists, or the pinned dependency changed.",
  environmentInvalid: "Review the fields. Tenant, owner, Secret, token, Runtime, and Node values are not accepted.",
  environmentMutationFailed: "The Environment resource could not be created.",
  sessionEyebrow: "Coding support",
  sessionTitle: "Session locator",
  sessionDescription: "Find a session by session, workspace or user ID without opening messages.",
  sessionBoundary: "Identifiers and binding facts only",
  sessionBoundaryDescription: "Prompts, responses, summaries, messages, runs, tools, logs, traces, tokens, Secrets, Runtime endpoints, and Node topology are never returned.",
  sessionFilters: "Exact Session filters",
  sessionId: "Session ID",
  exactIdentifier: "Exact ID",
  sessionExactFilterHelp: "Use exact IDs or leave them blank to see recent sessions.",
  sessionFilterInvalid: "Use an exact ID with letters, numbers, dot, underscore, colon, or hyphen.",
  reset: "Reset",
  firstObserved: "First observed",
  lastObserved: "Last observed",
  loadingSessions: "Loading Session locator…",
  emptySessions: "No successfully accepted Sessions match these exact filters.",
  sessionForbidden: "You do not have tenant-wide permission to locate coding Sessions.",
  sessionLoadFailed: "Session locator could not be loaded.",
  sessionDetails: "Session locator details",
  sessionDetailsDescription: "Low-sensitivity ownership and Workspace binding only. This is not a transcript, run history, or log view.",
  sessionFacts: "Locator facts",
  secondShort: "{value}s",
  minuteShort: "{value}m",
  hourShort: "{value}h",
  actions: "Actions",
  moreActions: "More actions",
  edit: "Edit",
  useBlueprint: "Use blueprint",
  bindRepository: "Bind repo"
}, DT = {
  eyebrow: "コード運用",
  title: "リソース",
  description: "所有者や構成でランタイムとワークスペースを検索します。",
  refresh: "更新",
  runtimes: "Runtime",
  workspaces: "Workspace",
  tenantBoundary: "組織の境界",
  tenantBoundaryDescription: "現在の組織で許可されたリソースだけを返します。このページからテナント ID は送信しません。",
  runtimeFilters: "Runtime フィルター",
  workspaceFilters: "Workspace フィルター",
  state: "状態",
  driver: "ドライバー",
  userId: "ユーザー ID",
  executionProfile: "実行プロファイル",
  allStates: "すべての状態",
  allDrivers: "すべてのドライバー",
  filterUserPlaceholder: "完全なユーザー ID",
  filterProfilePlaceholder: "完全なプロファイル",
  applyFilters: "適用",
  clearFilters: "クリア",
  invalidFilter: "完全な ID を入力してください。使用できる文字は英数字、ピリオド、アンダースコア、コロン、ハイフンです。",
  sortBy: "並び順",
  direction: "方向",
  updated: "更新日時",
  created: "作成日時",
  ascending: "昇順",
  descending: "降順",
  runtimeId: "Runtime ID",
  workspaceId: "Workspace ID",
  status: "状態",
  resources: "リソース",
  runtime: "Runtime",
  profile: "プロファイル",
  path: "相対パス",
  details: "詳細",
  runtimeDetails: "Runtime の詳細",
  runtimeDetailsDescription: "起動、状態、容量、ポリシーを読み取り専用で確認します。内部 Endpoint や認証情報は表示しません。",
  workspaceDetails: "Workspace の詳細",
  workspaceDetailsDescription: "Workspace の識別情報とライフサイクルを読み取り専用で確認します。ファイルやターミナルにはアクセスできません。",
  relatedWorkspaces: "関連 Workspace",
  relatedSummary: "{total} 件中 {shown} 件を表示",
  noRelatedWorkspaces: "この Runtime に紐づく Workspace はありません。",
  relatedWorkspacesFailed: "関連 Workspace を読み込めませんでした。",
  close: "閉じる",
  identity: "識別情報",
  health: "ヘルス",
  capacity: "容量",
  launchFacts: "変更不可の起動情報",
  imageReference: "イメージ参照",
  imageDigest: "イメージ Digest",
  nodeId: "ノード ID",
  notApplicable: "対象外",
  notReported: "未報告",
  observed: "最終観測",
  securityProfile: "セキュリティプロファイルのリビジョン",
  networkPolicy: "ネットワークポリシーのリビジョン",
  fencingRevision: "フェンシングリビジョン",
  cpu: "CPU",
  memory: "メモリ",
  volume: "ボリューム",
  pidLimit: "PID 上限",
  idleTimeout: "アイドルタイムアウト",
  readOnlyRoot: "読み取り専用ルートファイルシステム",
  yes: "はい",
  no: "いいえ",
  loadingRuntimes: "Runtime を読み込んでいます…",
  loadingWorkspaces: "Workspace を読み込んでいます…",
  emptyRuntimes: "条件に一致するランタイムがありません。",
  emptyWorkspaces: "条件に一致するワークスペースがありません。",
  loadFailed: "リソースを読み込めませんでした。",
  forbidden: "組織全体のリソースを表示する権限がありません。",
  rateLimited: "リクエストが多すぎます。しばらく待って再試行してください。",
  retry: "再試行",
  stale: "最後に成功した結果を表示しています。更新して現在の状態を確認してください。",
  pageSummary: "{start}～{end} / {total}",
  pageNumber: "{pages} ページ中 {page} ページ",
  previous: "前へ",
  next: "次へ",
  rowsPerPage: "1 ページの行数",
  openDetails: "{id} の詳細を開く",
  pending: "待機中",
  starting: "起動中",
  sleeping: "スリープ中",
  ready: "準備完了",
  provisioning: "準備中",
  stopping: "停止中",
  stopped: "停止済み",
  failed: "失敗",
  active: "有効",
  deleting: "削除中",
  local_docker: "ローカル Docker",
  remote_docker: "リモート Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "ツールガバナンス",
  toolPolicyTitle: "ツールポリシー",
  toolPolicyDescription: "ツールの既定の動作と例外ルールを確認します。",
  editPolicy: "ポリシーを編集",
  minimumRiskBoundary: "Runtime の最小リスク境界",
  minimumRiskBoundaryDescription: "拒否が常に優先されます。ルールが許可でも、高リスク、不明、外部 Agent の操作には承認が必要です。",
  policySaved: "ツールポリシーを保存しました。新しい要求には新しいリビジョンが直ちに適用されます。",
  loadingToolPolicy: "有効なツールポリシーを読み込んでいます…",
  effectivePolicy: "有効なツールポリシー",
  defaultAction: "デフォルト動作",
  defaultActionHelp: "どのルールにも一致しない場合だけ適用されます。デフォルトの許可は意図的に選択できません。",
  ruleCount: "ルール数",
  updatedBy: "更新者",
  revision: "リビジョン",
  rules: "ポリシールール",
  rulePrecedence: "ルールは上から順ではなく集合として評価されます。拒否、承認要求、許可の順に優先されます。",
  ruleTotal: "{total} 件のルール",
  ruleId: "ルール ID",
  origin: "発生元",
  capability: "機能",
  providerScope: "Provider 範囲",
  policyAction: "動作",
  allProviders: "すべての Provider",
  emptyRules: "カスタムルールはありません。すべてのツール要求にデフォルト動作が適用されます。",
  openRuleDetails: "ルール {id} の詳細を開く",
  editPolicyTitle: "ツールポリシーを編集",
  editPolicyDescription: "変更は新しいツール要求に直ちに適用され、リビジョンと冪等性の検査で上書きを防ぎます。",
  ruleEditorHelp: "低機密度の発生元、機能、Provider の事実だけを照合します。ルール順序は優先順位を変更しません。",
  addRule: "ルールを追加",
  noCustomRules: "カスタムルールはありません。デフォルト動作が広すぎる場合だけ追加してください。",
  minimumRiskWarning: "許可で Runtime の最小リスク制御を回避できません。高・重大リスク、不明、外部 Agent の操作は承認要求に引き上げられます。",
  invalidPolicyForm: "各ルールを完成し、一意の ID を使用してください。ID には英数字、ピリオド、アンダースコア、コロン、ハイフンだけを使用できます。",
  savingPolicy: "保存中…",
  savePolicy: "ポリシーを保存",
  cancel: "キャンセル",
  policyConflict: "この画面を開いた後にポリシーが変更されました。現在のリビジョンを再読み込みしてください。",
  policyForbidden: "この組織のツールポリシーを管理する権限がありません。",
  savePolicyFailed: "ツールポリシーを保存できませんでした。",
  loadPolicyFailed: "有効なツールポリシーを読み込めませんでした。",
  reloadPolicy: "再読み込み",
  providerScopeHelp: "任意の完全な Provider ID です。空欄はすべての Provider に一致します。",
  ruleNumber: "ルール {number}",
  removeRule: "ルール {id} を削除",
  remove: "削除",
  ruleDetails: "ルールの詳細",
  matchingFacts: "一致条件",
  ruleDetailWarning: "Prompt、引数、ツール出力、認証情報、テナント識別子はここには表示されません。",
  allow: "許可",
  deny: "拒否",
  require_approval: "承認が必要",
  external_coding_agent: "外部 Coding Agent",
  runtime_tool: "Runtime ツール",
  workspace_read: "Workspace の読み取り",
  workspace_change: "Workspace の変更",
  process_execution: "プロセス実行",
  network_access: "ネットワークアクセス",
  integration_call: "インテグレーション呼び出し",
  external_agent_action: "外部 Agent 操作",
  unknown: "不明な機能",
  repositoryEyebrow: "リポジトリアクセス",
  repositoryTitle: "リポジトリ",
  repositoryDescription: "Git 接続とリポジトリの割り当て、アクセス権を管理します。",
  repositoryBoundary: "認証情報を保護するテナント境界",
  repositoryBoundaryDescription: "テナント ID は認証済みセッションだけから取得し、一覧は Secret や Grant の参照を返しません。",
  connections: "接続",
  bindings: "バインド",
  connectionCreated: "Git 接続を作成しました。一覧には低機密度の情報だけを表示します。",
  bindingCreated: "リポジトリバインドを作成し、一覧を更新しました。",
  connectionFilters: "接続フィルター",
  bindingFilters: "バインドフィルター",
  provider: "Provider",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "公開 Git",
  allStatuses: "すべての状態",
  enabled: "有効",
  disabled: "無効",
  newConnection: "接続を追加",
  newBinding: "バインドを追加",
  connectionId: "接続 ID",
  exactConnectionId: "完全な接続 ID",
  access: "アクセス",
  allAccessModes: "すべてのアクセスモード",
  read_only: "読み取り専用",
  read_write: "読み書き",
  repositoryPath: "リポジトリパス",
  upstreamOrigin: "アップストリーム Origin",
  credentialState: "認証情報",
  credentialConfigured: "設定済み",
  noCredential: "未設定",
  defaultBranch: "デフォルトブランチ",
  notSpecified: "未指定",
  emptyConnections: "条件に一致する Git 接続はありません。",
  loadingConnections: "Git 接続を読み込んでいます…",
  emptyBindings: "条件に一致するリポジトリバインドはありません。",
  loadingBindings: "リポジトリバインドを読み込んでいます…",
  newConnectionTitle: "Git 接続を作成",
  newConnectionDescription: "テナントの Secret Grant を参照します。認証情報の値はこの画面や Control ストレージには入りません。",
  connectionIdHelp: "英数字、ピリオド、アンダースコア、コロン、ハイフンで構成する安定 ID です。",
  upstreamOriginHelp: "パス、Query、Fragment、ユーザー情報を含まない正確な HTTPS Origin だけを指定します。",
  credentialSecretId: "認証情報 Secret ID",
  credentialGrantId: "認証情報 Grant ID",
  credentialReferenceHelp: "Secret サービスが発行した不透明 ID を入力します。Token や秘密鍵は入力しないでください。",
  publicConnectionHelp: "公開リポジトリには認証情報の参照は不要です。",
  enableConnection: "この接続を有効化",
  enableConnectionHelp: "有効な接続だけをアクティブなリポジトリバインドから参照できます。",
  createConnection: "接続を作成",
  savingRepository: "保存中…",
  newBindingTitle: "リポジトリバインドを作成",
  newBindingDescription: "1 つのリポジトリパスを承認済み接続と必要最小限のアクセスモードにバインドします。",
  repositoryBindingId: "バインド ID",
  bindingIdHelp: "Workspace 設定と監査情報で使用する安定 ID です。",
  bindingConnectionHelp: "このテナント内の完全な Connection ID です。",
  repositoryPathHelp: "URL やローカルパスではなく、Provider 内の owner/repository パスです。",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "呼び出し元がブランチを選ばない場合に使う任意のデフォルトです。",
  accessHelp: "読み取り専用が安全な既定値です。Push が必要な場合だけ読み書きを選択します。",
  enableBinding: "このバインドを有効化",
  enableBindingHelp: "有効なバインドには有効な接続が必要です。",
  createBinding: "バインドを作成",
  connectionDetails: "接続の詳細",
  connectionDetailsDescription: "低機密度の接続情報だけを表示し、認証情報の参照と値は意図的に省略します。",
  connectionFacts: "接続情報",
  bindingDetails: "バインドの詳細",
  bindingDetailsDescription: "コード、Token、Runtime Endpoint を含まないリポジトリ範囲とアクセス情報です。",
  bindingFacts: "バインド情報",
  repositoryForbidden: "テナント全体のリポジトリアクセスを表示する権限がありません。",
  repositoryLoadFailed: "リポジトリアクセスを読み込めませんでした。",
  repositoryManageForbidden: "このリポジトリリソースを作成する権限がありません。",
  repositoryConflict: "この ID またはリポジトリバインドは既に存在するか、選択した接続を使用できません。",
  repositoryInvalid: "入力を確認してください。Token は使用できず、リポジトリ範囲は正確に指定する必要があります。",
  repositoryCreateFailed: "リポジトリリソースを作成できませんでした。",
  infrastructureEyebrow: "Runtime 接続",
  infrastructureTitle: "インフラストラクチャの状態",
  infrastructureDescription: "ランタイムの状態、ノードの応答、接続状況を確認します。",
  infrastructureBoundary: "テナント単位の診断投影",
  infrastructureBoundaryDescription: "現在の組織の Runtime から始まる情報だけを返し、グローバルノード、Endpoint、容量、鍵、ルート、Ticket は返しません。",
  loadingInfrastructure: "インフラストラクチャの状態を読み込んでいます…",
  emptyInfrastructure: "この組織には条件に一致する Runtime がありません。",
  infrastructureForbidden: "組織全体のインフラストラクチャ状態を表示する権限がありません。",
  infrastructureLoadFailed: "インフラストラクチャの状態を読み込めませんでした。",
  infrastructureDetails: "インフラストラクチャの詳細",
  infrastructureDetailsDescription: "Runtime、ハートビート、接続経路を個別に表示します。経路の準備完了は Runtime アプリケーションの正常性を保証しません。",
  nodeHeartbeat: "ノードハートビート",
  connectionPath: "接続経路",
  connectionMode: "接続モード",
  readiness: "準備状態",
  reason: "理由",
  waiting: "待機中",
  unavailable: "利用不可",
  nodeOnline: "オンライン",
  nodeBusy: "ビジー",
  nodeSleeping: "スリープ",
  nodeOffline: "オフライン",
  nodeStale: "ハートビート期限切れ",
  nodeUnknown: "未登録",
  runtimeGateway: "Runtime Gateway",
  encryptedRelay: "暗号化 Relay",
  reasonReady: "承認済み接続経路は準備完了",
  reasonRuntimeNotReady: "Runtime ライフサイクルが未準備",
  reasonGatewayNotConfigured: "Runtime Gateway が未設定",
  reasonNodeUnregistered: "割り当てノードが未登録",
  reasonNodeStale: "割り当てノードのハートビートが期限切れ",
  reasonNodeOffline: "割り当てノードがオンラインではありません",
  reasonRelayUnsupported: "割り当てノードは暗号化 Relay をサポートしていません",
  environmentEyebrow: "コーディング構成",
  environmentTitle: "環境",
  environmentDescription: "承認済みの設計図から開発環境を作成し、状態を確認します。",
  environmentBoundary: "非機密構成の境界",
  environmentBoundaryDescription: "ブループリントはリポジトリ、ランタイムプロファイル、ディスク、コーディングエージェントを固定します。シークレット、トークン、環境変数、ランタイム ID、ノードトポロジーは環境に含めません。",
  environmentCreated: "選択した不変ブループリントから環境を作成しました。",
  blueprintPublished: "ブループリントバージョンを公開しました。既存環境は元のバージョンに固定されます。",
  myEnvironments: "自分の環境",
  blueprintCatalog: "ブループリントカタログ",
  environmentFilters: "環境フィルター",
  search: "検索",
  environmentSearchPlaceholder: "このページの名前または正確な ID",
  currentPageSearch: "このページを検索",
  createEnvironment: "環境を作成",
  publishBlueprint: "ブループリントを公開",
  displayName: "表示名",
  environmentId: "環境 ID",
  blueprintId: "ブループリント ID",
  environment: "環境",
  blueprint: "ブループリント",
  owner: "所有者",
  codingAgent: "コーディングエージェント",
  auto: "自動",
  approve: "承認",
  smart_approve: "スマート承認",
  emptyEnvironments: "フィルターに一致する個人環境はありません。",
  emptyBlueprints: "フィルターに一致する承認済みブループリントはありません。",
  loadingEnvironments: "環境を読み込み中…",
  loadingBlueprints: "ブループリントカタログを読み込み中…",
  createEnvironmentTitle: "環境を作成",
  createEnvironmentDescription: "承認済みブループリントバージョンを選択します。リポジトリ、プロファイル、ディスク、エージェント、モデルは Control が導出し、ここでは上書きできません。",
  stableIdHelp: "文字、数字、ドット、アンダースコア、コロン、ハイフンを使う安定 ID。",
  blueprintSelectionHelp: "この環境を使う各ワークスペースは正確なブループリントバージョンに固定されます。",
  selectBlueprint: "ブループリントバージョンを選択",
  noActiveBlueprint: "利用可能なブループリントがありません。先に管理者へ公開を依頼してください。",
  savingEnvironment: "保存中…",
  publishBlueprintTitle: "不変ブループリントを公開",
  publishBlueprintDescription: "非機密構成バージョンを公開します。サーバーはリポジトリバインド、ランタイムプロファイル、ディスク上限、エージェント能力を検証します。",
  blueprintIdentity: "ブループリント識別情報",
  version: "バージョン",
  immutableVersionHelp: "バージョンは不変の正整数です。変更には新しいバージョンを公開します。",
  repositoryAndRuntime: "リポジトリとランタイム",
  workspaceDiskGiB: "ワークスペースディスク（GiB）",
  workspaceDisk: "ワークスペースディスク",
  mode: "モード",
  requestedModelId: "要求モデルラベル",
  modelLabelHelp: "外部エージェントへ渡す任意の非機密ラベルです。API キーやトークンは入力しないでください。",
  immutableBlueprintWarning: "公開後は変更できません。既存バージョンを上書きせず、シークレット参照や実行可能テンプレートコードも受け付けません。",
  environmentDetails: "環境の詳細",
  environmentDetailsDescription: "ユーザー所有権と不変ブループリント参照だけを表示します。ランタイム、ノード、ワークスペース、予算、シークレットは含みません。",
  environmentFacts: "環境情報",
  blueprintDetails: "ブループリントの詳細",
  blueprintDetailsDescription: "承認済み非機密構成だけを表示し、リポジトリ認証情報やプラットフォーム内部ポリシーは含みません。",
  blueprintFacts: "ブループリント情報",
  environmentForbidden: "テナント環境を表示する権限がありません。",
  environmentLoadFailed: "環境を読み込めませんでした。",
  environmentManageForbidden: "この環境リソースを作成する権限がありません。",
  environmentConflict: "この ID またはブループリントバージョンは既に存在するか、固定依存関係が変更されています。",
  environmentInvalid: "入力を確認してください。テナント、所有者、シークレット、トークン、ランタイム、ノード値は受け付けません。",
  environmentMutationFailed: "環境リソースを作成できませんでした。",
  sessionEyebrow: "コーディングサポート",
  sessionTitle: "セッション検索",
  sessionDescription: "セッション、ワークスペース、ユーザーの ID から会話内容を開かずに所有者を確認します。",
  sessionBoundary: "識別子とバインド情報のみ",
  sessionBoundaryDescription: "プロンプト、応答、要約、メッセージ、実行、ツール、ログ、トレース、トークン、シークレット、ランタイムエンドポイント、ノードトポロジーは返しません。",
  sessionFilters: "完全一致セッションフィルター",
  sessionId: "セッション ID",
  exactIdentifier: "完全一致 ID",
  sessionExactFilterHelp: "ID は完全一致で検索します。空欄で最近のセッションを表示します。",
  sessionFilterInvalid: "英数字、ピリオド、アンダースコア、コロン、ハイフンで構成された完全一致 ID を入力してください。",
  reset: "リセット",
  firstObserved: "初回観測",
  lastObserved: "最終観測",
  loadingSessions: "セッション検索を読み込み中…",
  emptySessions: "完全一致フィルターに該当する正常受付済みセッションはありません。",
  sessionForbidden: "コーディングセッションを検索するテナント全体の権限がありません。",
  sessionLoadFailed: "セッション検索を読み込めませんでした。",
  sessionDetails: "セッション検索の詳細",
  sessionDetailsDescription: "機密性の低い所有権とワークスペースバインドのみです。会話、実行履歴、ログの表示ではありません。",
  sessionFacts: "検索情報",
  secondShort: "{value} 秒",
  minuteShort: "{value} 分",
  hourShort: "{value} 時間",
  actions: "操作",
  moreActions: "その他の操作",
  edit: "編集",
  useBlueprint: "テンプレートを使用",
  bindRepository: "バインド"
}, TT = {
  eyebrow: "编码运维",
  title: "运行实例与工作区",
  description: "查找用户正在使用的实例，查看分配的计算资源和关联工作区。",
  refresh: "刷新",
  runtimes: "运行实例",
  workspaces: "工作区",
  tenantBoundary: "组织边界",
  tenantBoundaryDescription: "这里只显示当前企业授权你查看的运行实例和工作区。",
  runtimeFilters: "运行实例 筛选",
  workspaceFilters: "工作区 筛选",
  state: "状态",
  driver: "驱动",
  userId: "用户",
  executionProfile: "执行规格",
  allStates: "全部状态",
  allDrivers: "全部驱动",
  filterUserPlaceholder: "姓名、邮箱或用户 ID",
  filterProfilePlaceholder: "选择或输入执行规格",
  applyFilters: "应用筛选",
  clearFilters: "清除",
  invalidFilter: "请输入完整 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  sortBy: "排序依据",
  direction: "排序方向",
  updated: "更新时间",
  created: "创建时间",
  ascending: "升序",
  descending: "降序",
  runtimeId: "运行实例 ID",
  workspaceId: "工作区 ID",
  status: "状态",
  resources: "资源",
  runtime: "运行实例",
  profile: "规格",
  path: "相对路径",
  details: "详情",
  runtimeDetails: "运行实例详情",
  runtimeDetailsDescription: "查看启动配置、健康状态和可用容量。系统隐藏了内部地址与凭据。",
  workspaceDetails: "工作区详情",
  workspaceDetailsDescription: "查看工作区归属、关联实例和当前状态。请在客户端打开文件或终端。",
  relatedWorkspaces: "关联 工作区",
  relatedSummary: "显示 {shown} 条，共 {total} 条",
  noRelatedWorkspaces: "该 运行实例 尚未绑定 工作区。",
  relatedWorkspacesFailed: "无法加载关联 工作区。",
  close: "关闭",
  identity: "身份",
  health: "健康状态",
  capacity: "容量",
  launchFacts: "启动配置",
  imageReference: "镜像引用",
  imageDigest: "镜像 Digest",
  nodeId: "节点 ID",
  notApplicable: "不适用",
  notReported: "未上报",
  observed: "最近观测",
  securityProfile: "安全策略版本",
  networkPolicy: "网络策略版本",
  fencingRevision: "隔离代次",
  cpu: "CPU",
  memory: "内存",
  volume: "存储卷",
  pidLimit: "PID 上限",
  idleTimeout: "空闲超时",
  readOnlyRoot: "只读根文件系统",
  yes: "是",
  no: "否",
  loadingRuntimes: "正在加载 运行实例…",
  loadingWorkspaces: "正在加载 工作区…",
  emptyRuntimes: "未找到运行实例。请检查用户 ID 和规格，或清除筛选条件。",
  emptyWorkspaces: "未找到工作区。请确认用户 ID 或清除筛选条件。",
  loadFailed: "无法加载资源。",
  forbidden: "你没有查看当前组织全部资源的权限。",
  rateLimited: "请求过于频繁，请稍后重试。",
  retry: "重试",
  stale: "正在显示上一次成功结果，请刷新确认当前状态。",
  pageSummary: "第 {start}–{end} 条，共 {total} 条",
  pageNumber: "第 {page} 页，共 {pages} 页",
  previous: "上一页",
  next: "下一页",
  rowsPerPage: "每页行数",
  openDetails: "打开 {id} 的详情",
  pending: "等待中",
  starting: "启动中",
  sleeping: "休眠中",
  ready: "就绪",
  provisioning: "创建中",
  stopping: "停止中",
  stopped: "已停止",
  failed: "失败",
  active: "可用",
  deleting: "删除中",
  local_docker: "本地 Docker",
  remote_docker: "远程 Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "工具治理",
  toolPolicyTitle: "工具审批规则",
  toolPolicyDescription: "查看哪些工具可以直接运行，哪些要先审批，哪些禁止使用。",
  editPolicy: "编辑策略",
  minimumRiskBoundary: "规则生效范围",
  minimumRiskBoundaryDescription: "拒绝始终优先。即便规则写明允许，高风险、未知能力和外部 Agent 操作仍必须审批。",
  policySaved: "工具策略已保存。新的工具请求立即使用新版本。",
  loadingToolPolicy: "正在加载当前有效工具策略…",
  effectivePolicy: "当前有效工具策略",
  defaultAction: "默认动作",
  defaultActionHelp: "仅在没有规则命中时使用。默认动作故意不提供“允许”。",
  ruleCount: "规则数",
  updatedBy: "更新人",
  revision: "版本",
  rules: "策略规则",
  rulePrecedence: "同时命中多条规则时，优先拒绝，其次要求审批，最后才允许执行。",
  ruleTotal: "共 {total} 条规则",
  ruleId: "规则 ID",
  origin: "来源",
  capability: "能力",
  providerScope: "服务商范围",
  policyAction: "动作",
  allProviders: "全部平台",
  emptyRules: "尚未添加例外规则，工具请求将按上方的默认方式处理。",
  openRuleDetails: "打开规则 {id} 的详情",
  editPolicyTitle: "编辑工具策略",
  editPolicyDescription: "保存后立即应用于新的工具请求。如果其他管理员已修改规则，请刷新后再编辑。",
  ruleEditorHelp: "按请求来源、工具能力和服务商匹配。调整顺序不会改变规则优先级。",
  addRule: "新增规则",
  noCustomRules: "没有自定义规则。只有默认动作过于宽泛时才需要新增。",
  minimumRiskWarning: "允许不能绕过 运行实例 最低风险约束。高风险、严重风险、未知能力与外部 Agent 操作都会升级为要求审批。",
  invalidPolicyForm: "请填写完整规则。规则 ID 必须唯一，且只能包含字母、数字、点、下划线、冒号或连字符。",
  savingPolicy: "正在保存…",
  savePolicy: "保存策略",
  cancel: "取消",
  policyConflict: "你打开页面后策略已被修改，请重新加载当前版本后再编辑。",
  policyForbidden: "你没有管理当前组织工具策略的权限。",
  savePolicyFailed: "无法保存工具策略。",
  loadPolicyFailed: "无法加载当前有效工具策略。",
  reloadPolicy: "重新加载",
  providerScopeHelp: "可选的精确 服务商 ID。留空表示全部 服务商。",
  ruleNumber: "规则 {number}",
  removeRule: "移除规则 {id}",
  remove: "移除",
  ruleDetails: "规则详情",
  matchingFacts: "匹配条件",
  ruleDetailWarning: "此处永远不显示 Prompt、参数、工具输出、凭据或租户标识。",
  allow: "允许",
  deny: "拒绝",
  require_approval: "要求审批",
  external_coding_agent: "外部编码 Agent",
  runtime_tool: "运行实例 工具",
  workspace_read: "读取 工作区",
  workspace_change: "修改 工作区",
  process_execution: "执行进程",
  network_access: "访问网络",
  integration_call: "调用集成",
  external_agent_action: "外部 Agent 操作",
  unknown: "未知能力",
  repositoryEyebrow: "仓库访问",
  repositoryTitle: "代码仓库",
  repositoryDescription: "先连接 Git 平台，再绑定允许访问的仓库，指定读写范围。",
  repositoryBoundary: "凭据保护",
  repositoryBoundaryDescription: "这里只显示当前企业的连接和仓库。凭据值和授权标识均已隐藏。",
  connections: "Git 连接",
  bindings: "仓库绑定",
  connectionCreated: "Git 连接已创建。接下来可绑定仓库。",
  bindingCreated: "仓库绑定已创建，列表已刷新。",
  connectionFilters: "连接筛选",
  bindingFilters: "绑定筛选",
  provider: "平台",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "公开 Git",
  allStatuses: "全部状态",
  enabled: "已启用",
  disabled: "已停用",
  newConnection: "新增连接",
  newBinding: "新增绑定",
  connectionId: "连接 ID",
  exactConnectionId: "输入完整连接 ID",
  access: "访问模式",
  allAccessModes: "全部访问模式",
  read_only: "只读",
  read_write: "读写",
  repositoryPath: "仓库路径",
  upstreamOrigin: "上游 Origin",
  credentialState: "凭据",
  credentialConfigured: "已配置",
  noCredential: "未配置",
  defaultBranch: "默认分支",
  notSpecified: "未指定",
  emptyConnections: "没有符合条件的 Git 连接。请检查平台筛选，或联系管理员配置连接。",
  loadingConnections: "正在加载 Git 连接…",
  emptyBindings: "没有匹配的仓库。请核对连接 ID，并确认管理员已绑定仓库。",
  loadingBindings: "正在加载仓库绑定…",
  newConnectionTitle: "创建 Git 连接",
  newConnectionDescription: "引用租户密钥授权。凭据值不会进入本页面或 Control 存储。",
  connectionIdHelp: "稳定 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  upstreamOriginHelp: "只允许精确 HTTPS Origin，不能包含路径、Query、Fragment 或用户信息。",
  credentialSecretId: "凭据密钥",
  credentialGrantId: "使用授权",
  credentialReferenceHelp: "选择对应的 Git 凭据与授权，或填入外部签发的 ID。不要输入令牌或私钥。",
  publicConnectionHelp: "公开仓库不需要任何凭据引用。",
  enableConnection: "启用此连接",
  enableConnectionHelp: "启用后，活跃的仓库绑定才能引用该连接。",
  createConnection: "创建连接",
  savingRepository: "正在保存…",
  newBindingTitle: "创建仓库绑定",
  newBindingDescription: "把一个仓库路径绑定到已批准连接，并选择所需的最低访问模式。",
  repositoryBindingId: "仓库绑定",
  bindingIdHelp: "用于工作区配置和审计的唯一标识。",
  bindingConnectionHelp: "选择已启用的 Git 连接，可按平台或地址查找。",
  repositoryPathHelp: "填写仓库路径，例如 team/project。请勿填写网址或本地路径。",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "调用方未选择分支时使用的可选默认分支。",
  accessHelp: "只读是安全默认值。仅在确实需要 Push 时选择读写。",
  enableBinding: "启用此绑定",
  enableBindingHelp: "启用的绑定必须引用启用的连接。",
  createBinding: "创建绑定",
  connectionDetails: "连接详情",
  connectionDetailsDescription: "核对服务地址和连接状态。出于安全考虑，已隐藏凭据。",
  connectionFacts: "连接信息",
  bindingDetails: "绑定详情",
  bindingDetailsDescription: "核对允许访问的仓库和操作范围。这里不显示代码、令牌和内部地址。",
  bindingFacts: "访问范围",
  repositoryForbidden: "你没有查看当前租户全部仓库访问资源的权限。",
  repositoryLoadFailed: "无法加载仓库访问资源。",
  repositoryManageForbidden: "你没有创建此仓库资源的权限。",
  repositoryConflict: "该 ID 或仓库绑定已存在，或者所选连接不可用。",
  repositoryInvalid: "请检查字段。不能填写令牌，仓库范围必须精确。",
  repositoryCreateFailed: "无法创建仓库资源。",
  infrastructureEyebrow: "运行实例 连接",
  infrastructureTitle: "节点与连接状态",
  infrastructureDescription: "工作区无法连接时，依次检查实例是否就绪、节点心跳是否正常以及连接是否可用。",
  infrastructureBoundary: "诊断范围",
  infrastructureBoundaryDescription: "只能查看与当前企业运行实例相关的状态。不显示节点地址、密钥和内部路由。",
  loadingInfrastructure: "正在加载基础设施状态…",
  emptyInfrastructure: "未找到匹配的实例。请核对用户 ID 或清除筛选条件。",
  infrastructureForbidden: "你没有查看当前组织全部基础设施状态的权限。",
  infrastructureLoadFailed: "无法加载基础设施状态。",
  infrastructureDetails: "节点与连接详情",
  infrastructureDetailsDescription: "连接可用只代表网络路径正常。请同时确认运行实例已就绪。",
  nodeHeartbeat: "节点心跳",
  connectionPath: "连接路径",
  connectionMode: "连接模式",
  readiness: "就绪度",
  reason: "原因",
  waiting: "等待中",
  unavailable: "不可用",
  nodeOnline: "在线",
  nodeBusy: "繁忙",
  nodeSleeping: "休眠",
  nodeOffline: "离线",
  nodeStale: "心跳过期",
  nodeUnknown: "未注册",
  runtimeGateway: "运行网关",
  encryptedRelay: "加密中继",
  reasonReady: "连接可用",
  reasonRuntimeNotReady: "运行实例尚未就绪",
  reasonGatewayNotConfigured: "运行网关 未配置",
  reasonNodeUnregistered: "分配节点尚未注册",
  reasonNodeStale: "最近未收到节点心跳",
  reasonNodeOffline: "分配节点不在线",
  reasonRelayUnsupported: "分配节点不支持加密中继",
  environmentEyebrow: "编码配置",
  environmentTitle: "开发环境",
  environmentDescription: "从已发布的环境模板创建开发环境，查看当前使用的模板版本。",
  environmentBoundary: "环境模板包含哪些配置？",
  environmentBoundaryDescription: "模板决定仓库、运行规格、磁盘和编码助手。这里不显示凭据和内部地址。",
  environmentCreated: "开发环境已创建。",
  blueprintPublished: "模板已发布。现有环境仍使用原版本。",
  myEnvironments: "我的环境",
  blueprintCatalog: "环境模板目录",
  environmentFilters: "环境筛选",
  search: "搜索",
  environmentSearchPlaceholder: "搜索当前页名称或完整 ID",
  currentPageSearch: "搜索当前页",
  createEnvironment: "创建环境",
  publishBlueprint: "发布环境模板",
  displayName: "显示名称",
  environmentId: "环境 ID",
  blueprintId: "环境模板 ID",
  environment: "环境",
  blueprint: "环境模板",
  owner: "所有者",
  codingAgent: "编码代理",
  auto: "自动",
  approve: "需要批准",
  smart_approve: "智能批准",
  emptyEnvironments: "未找到开发环境。请检查筛选条件，或切换到环境模板查看可用版本。",
  emptyBlueprints: "未找到可用的环境模板。请检查筛选条件，或请管理员发布模板。",
  loadingEnvironments: "正在加载环境…",
  loadingBlueprints: "正在加载环境模板目录…",
  createEnvironmentTitle: "创建环境",
  createEnvironmentDescription: "选择模板版本后，将自动应用对应的仓库、运行规格、磁盘和模型配置。",
  stableIdHelp: "稳定 ID，仅使用字母、数字、点、下划线、冒号或连字符。",
  blueprintSelectionHelp: "选择启用的模板，核对版本和配置后再创建。",
  selectBlueprint: "选择环境模板版本",
  noActiveBlueprint: "当前没有可用环境模板，请先让环境模板管理员发布一个版本。",
  savingEnvironment: "正在保存…",
  publishBlueprintTitle: "发布环境模板",
  publishBlueprintDescription: "发布前将检查仓库绑定、运行规格、磁盘上限和编码助手配置。发布后请通过新版本修改。",
  blueprintIdentity: "环境模板标识",
  version: "版本",
  immutableVersionHelp: "版本必须是不可变正整数。修改配置必须发布新版本。",
  repositoryAndRuntime: "仓库与运行时",
  workspaceDiskGiB: "工作区磁盘（GiB）",
  workspaceDisk: "工作区磁盘",
  mode: "模式",
  requestedModelId: "请求的模型标签",
  modelLabelHelp: "传给外部编码代理的可选非敏感标签，绝不能填写 API Key 或令牌。",
  immutableBlueprintWarning: "发布后不可修改。既有版本不会原地编辑，本表单也不接受密钥引用或可执行模板代码。",
  environmentDetails: "环境详情",
  environmentDetailsDescription: "查看环境归属和使用的模板版本。请到运行实例与工作区查看使用情况。",
  environmentFacts: "环境信息",
  blueprintDetails: "环境模板详情",
  blueprintDetailsDescription: "查看已发布的模板配置。这里不显示仓库凭据或内部策略。",
  blueprintFacts: "模板配置",
  environmentForbidden: "你没有查看当前租户环境的权限。",
  environmentLoadFailed: "无法加载环境。",
  environmentManageForbidden: "你没有创建该环境资源的权限。",
  environmentConflict: "该 ID 或环境模板版本已存在，或者固定依赖已经变化。",
  environmentInvalid: "请检查字段。不接受租户、所有者、Secret、令牌、运行时或节点值。",
  environmentMutationFailed: "无法创建环境资源。",
  sessionEyebrow: "编码支持",
  sessionTitle: "会话查询",
  sessionDescription: "选择最近的会话，或按用户和工作区查找会话归属与最近活动时间。",
  sessionBoundary: "会话信息范围",
  sessionBoundaryDescription: "这里只提供会话归属和时间信息。对话、工具调用、日志和访问凭据均不可见。",
  sessionFilters: "精确会话筛选",
  sessionId: "会话 ID",
  exactIdentifier: "完整 ID",
  sessionExactFilterHelp: "选择本页会话会带出工作区和用户。也可粘贴完整 ID 精确查询。",
  sessionFilterInvalid: "请使用仅包含字母、数字、点、下划线、冒号或连字符的完整 ID。",
  reset: "重置",
  firstObserved: "首次观测",
  lastObserved: "最近观测",
  loadingSessions: "正在加载会话定位…",
  emptySessions: "没有匹配的会话。请检查完整 ID 或重置筛选条件。",
  sessionForbidden: "你没有租户范围的编程会话定位权限。",
  sessionLoadFailed: "无法加载会话定位。",
  sessionDetails: "会话详情",
  sessionDetailsDescription: "显示会话归属、关联工作区和时间，不含对话内容或访问凭据。",
  sessionFacts: "会话信息",
  secondShort: "{value} 秒",
  minuteShort: "{value} 分钟",
  hourShort: "{value} 小时",
  actions: "操作",
  moreActions: "更多操作",
  edit: "编辑",
  useBlueprint: "使用模板",
  bindRepository: "绑定仓库"
}, AT = { "en-US": jT, "zh-CN": TT, "ja-JP": DT };
function OT(n) {
  const l = n.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function nr(n) {
  const l = OT(n), r = AT[l], o = new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }), u = new Intl.NumberFormat(l), f = new Intl.NumberFormat(l, { maximumFractionDigits: 1 });
  return {
    locale: l,
    text(p, g = {}) {
      return Object.entries(g).reduce((h, [v, S]) => h.replaceAll(`{${v}}`, String(S)), r[p]);
    },
    dateTime(p) {
      return o.format(new Date(p));
    },
    bytes(p) {
      const g = ["B", "KiB", "MiB", "GiB", "TiB"];
      let h = p, v = g[0];
      for (let S = 1; S < g.length && h >= 1024; S += 1)
        h /= 1024, v = g[S];
      return `${f.format(h)} ${v}`;
    },
    number(p) {
      return u.format(p);
    },
    duration(p) {
      return p >= 36e5 && p % 36e5 === 0 ? this.text("hourShort", { value: u.format(p / 36e5) }) : p >= 6e4 && p % 6e4 === 0 ? this.text("minuteShort", { value: u.format(p / 6e4) }) : this.text("secondShort", { value: u.format(Math.round(p / 1e3)) });
    }
  };
}
const Sy = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" };
function NT({ host: n }) {
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState("runtimes"), [u, f] = b.useState(Sy), [p, g] = b.useState({ state: "", driver: "", userId: "", executionProfile: "" }), [h, v] = b.useState(!1), [S, x] = b.useState({ loading: !0 }), [y, _] = b.useState({ loading: !1 }), [E, w] = b.useState(), [R, j] = b.useState(), [A, D] = b.useState(0);
  b.useEffect(() => {
    const G = new AbortController();
    return r === "runtimes" ? (x((k) => ({ ...k, loading: !0, error: void 0 })), Uy(n, u, G.signal).then(
      (k) => x({ loading: !1, value: k, refreshedAt: Date.now() }),
      (k) => {
        G.signal.aborted || x((X) => fp(X, k));
      }
    )) : (_((k) => ({ ...k, loading: !0, error: void 0 })), xp(n, u, G.signal).then(
      (k) => _({ loading: !1, value: k, refreshedAt: Date.now() }),
      (k) => {
        G.signal.aborted || _((X) => fp(X, k));
      }
    )), () => G.abort();
  }, [n, r, u, A]);
  const N = r === "runtimes" ? S : y;
  function M(G) {
    o(G), f(Sy), g({ state: "", driver: "", userId: "", executionProfile: "" }), v(!1), w(void 0), j(void 0);
  }
  function H(G) {
    G.preventDefault();
    const k = p.userId.trim(), X = p.executionProfile.trim();
    if (![k, X].every((W) => W === "" || UT(W))) {
      v(!0);
      return;
    }
    v(!1), f((W) => ({
      ...W,
      page: 1,
      ...p.state ? { state: p.state } : { state: void 0 },
      ...r === "runtimes" && p.driver ? { driver: p.driver } : { driver: void 0 },
      ...k ? { userId: k } : { userId: void 0 },
      ...X ? { executionProfile: X } : { executionProfile: void 0 }
    }));
  }
  function L() {
    g({ state: "", driver: "", userId: "", executionProfile: "" }), v(!1), f((G) => ({ ...G, page: 1, state: void 0, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("title"),
          description: l.text("description"),
          help: l.text("tenantBoundary"),
          scope: l.text("tenantBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs(de, { onClick: () => D((G) => G + 1), disabled: N.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("title"), children: [
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "resource-runtimes", "aria-controls": "resource-panel", tabIndex: r === "runtimes" ? 0 : -1, "aria-selected": r === "runtimes", onClick: () => M("runtimes"), children: l.text("runtimes") }),
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "resource-workspaces", "aria-controls": "resource-panel", tabIndex: r === "workspaces" ? 0 : -1, "aria-selected": r === "workspaces", onClick: () => M("workspaces"), children: l.text("workspaces") })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", id: "resource-panel", role: "tabpanel", "aria-labelledby": `resource-${r}`, children: [
      /* @__PURE__ */ d.jsx(MT, { host: n, tab: r, query: u, draft: p, setDraft: (G) => {
        g(G), v(!1);
      }, filterError: h, setQuery: f, apply: H, clear: L, t: l }),
      r === "runtimes" ? /* @__PURE__ */ d.jsx(zT, { state: S, query: u, t: l, retry: () => D((G) => G + 1), select: w }) : /* @__PURE__ */ d.jsx(IT, { state: y, query: u, t: l, retry: () => D((G) => G + 1), select: j }),
      r === "runtimes" ? /* @__PURE__ */ d.jsx(_y, { state: S, query: u, setQuery: f, t: l }) : /* @__PURE__ */ d.jsx(_y, { state: y, query: u, setQuery: f, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(BT, { value: E, host: n, t: l, close: () => w(void 0) }),
    /* @__PURE__ */ d.jsx(PT, { value: R, t: l, close: () => j(void 0) })
  ] });
}
function MT({ host: n, tab: l, query: r, draft: o, setDraft: u, filterError: f, setQuery: p, apply: g, clear: h, t: v }) {
  var y;
  const S = ["provisioning", "ready", "stopping", "stopped", "failed"], x = (_, E) => u({ ...o, [_]: E });
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: g, "aria-label": v.text(l === "runtimes" ? "runtimeFilters" : "workspaceFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("state") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.state, onChange: (_) => x("state", _.target.value), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: v.text("allStates") }),
          (l === "runtimes" ? S : My).map((_) => /* @__PURE__ */ d.jsx(J, { value: _, children: v.text(_) }, _))
        ] })
      ] }),
      l === "runtimes" ? /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("driver") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.driver, onChange: (_) => x("driver", _.target.value), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: v.text("allDrivers") }),
          ["local_docker", "remote_docker", "kubernetes"].map((_) => /* @__PURE__ */ d.jsx(J, { value: _, children: v.text(_) }, _))
        ] })
      ] }) : null,
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("userId") }),
        (y = n.choices) != null && y.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("userId"),
          value: o.userId,
          load: n.choices.members,
          custom: !0,
          placeholder: v.text("filterUserPlaceholder"),
          onPick: (_) => {
            u({ ...o, userId: _ });
          }
        } }) : /* @__PURE__ */ d.jsx(gt, { value: o.userId, "aria-invalid": f || void 0, maxLength: 191, onChange: (_) => x("userId", _.target.value), placeholder: v.text("filterUserPlaceholder") })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("executionProfile") }),
        /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("executionProfile"),
          value: o.executionProfile,
          placeholder: v.text("filterProfilePlaceholder"),
          custom: !0,
          load: (_) => wp(n, _),
          onPick: (_) => u({ ...o, executionProfile: _ })
        } })
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (_) => p((E) => ({ ...E, page: 1, sort: _.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(J, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(J, { value: "state", children: v.text("state") }),
          /* @__PURE__ */ d.jsx(J, { value: "user_id", children: v.text("userId") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (_) => p((E) => ({ ...E, page: 1, direction: _.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(J, { value: "asc", children: v.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ d.jsx(de, { type: "button", variant: "ghost", onClick: h, children: v.text("clearFilters") }),
        /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", children: v.text("applyFilters") })
      ] })
    ] }),
    f ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: v.text("invalidFilter") }) : null
  ] });
}
function zT({ state: n, query: l, t: r, retry: o, select: u }) {
  var p;
  const f = b.useMemo(() => [
    { id: "runtime", header: r.text("runtimeId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(eS, { primary: g.original.runtimeId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.userId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(oo, { value: g.original.state, t: r }) },
    { id: "driver", header: r.text("driver"), cell: ({ row: g }) => r.text(g.original.driver) },
    { id: "resources", header: r.text("resources"), cell: ({ row: g }) => `${r.number(g.original.cpuCount)} ${r.text("cpu")} · ${r.bytes(g.original.memoryBytes)}` },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) }
  ], [u, r]);
  return /* @__PURE__ */ d.jsx(W0, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyRuntimes"), loading: r.text("loadingRuntimes"), t: r, retry: o, rowId: (g) => g.runtimeId, select: u, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(oo, { value: g.state, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: g.runtimeId }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      g.userId,
      " · ",
      r.text(g.driver)
    ] }),
    /* @__PURE__ */ d.jsxs("small", { children: [
      r.number(g.cpuCount),
      " ",
      r.text("cpu"),
      " · ",
      r.bytes(g.memoryBytes),
      " · ",
      r.dateTime(g.updatedAtMilliseconds)
    ] })
  ] }) });
}
function IT({ state: n, query: l, t: r, retry: o, select: u }) {
  var p;
  const f = b.useMemo(() => [
    { id: "workspace", header: r.text("workspaceId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(eS, { primary: g.original.workspaceId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.userId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.runtimeId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(oo, { value: g.original.state, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) }
  ], [u, r]);
  return /* @__PURE__ */ d.jsx(W0, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyWorkspaces"), loading: r.text("loadingWorkspaces"), t: r, retry: o, rowId: (g) => g.workspaceId, select: u, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(oo, { value: g.state, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: g.workspaceId }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      g.userId,
      " · ",
      g.runtimeId
    ] }),
    /* @__PURE__ */ d.jsxs("small", { children: [
      g.executionProfile,
      " · ",
      r.dateTime(g.updatedAtMilliseconds)
    ] })
  ] }) });
}
function W0({ data: n, columns: l, state: r, empty: o, loading: u, t: f, retry: p, rowId: g, select: h, mobile: v }) {
  const S = Ja({ data: n, columns: l, getCoreRowModel: Ka() });
  return r.loading && !r.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: u }) : r.error && !r.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: LT(r.error, f) }),
    r.error.status !== 403 && /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: p, children: f.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", "aria-busy": r.loading, children: [
    r.error && r.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: p, children: f.text("retry") })
    ] }) : null,
    n.length === 0 ? /* @__PURE__ */ d.jsx(Za, { children: o }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((x) => /* @__PURE__ */ d.jsx("tr", { children: x.headers.map((y) => /* @__PURE__ */ d.jsx("th", { children: wn(y.column.columnDef.header, y.getContext()) }, y.id)) }, x.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((x) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => h(x.original), onKeyDown: (y) => {
          (y.key === "Enter" || y.key === " ") && (y.preventDefault(), h(x.original));
        }, children: x.getVisibleCells().map((y) => /* @__PURE__ */ d.jsx("td", { children: wn(y.column.columnDef.cell, y.getContext()) }, y.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: n.map((x) => /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: () => h(x), children: v(x) }, g(x))) })
    ] })
  ] });
}
function _y({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const u = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(u / l.pageSize)), p = u === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(u, l.page * l.pageSize);
  return !u && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(u) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
          /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function BT({ value: n, host: l, t: r, close: o }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (u) => {
    u || o();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: r.text("runtimeDetails"), description: r.text("runtimeDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ d.jsx(Va, { title: r.text("identity"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("health"), values: [[r.text("status"), r.text(n.state)], [r.text("observed"), n.observedAtMilliseconds ? r.dateTime(n.observedAtMilliseconds) : r.text("notReported")], [r.text("created"), r.dateTime(n.createdAtMilliseconds)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("launchFacts"), values: [[r.text("imageReference"), n.imageReference], [r.text("imageDigest"), n.imageDigest], [r.text("securityProfile"), n.securityProfileRevision], [r.text("networkPolicy"), n.networkPolicyRevision], [r.text("fencingRevision"), r.number(n.fencingRevision)], [r.text("readOnlyRoot"), r.text(n.readOnlyRootFS ? "yes" : "no")]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("capacity"), values: [[r.text("cpu"), r.number(n.cpuCount)], [r.text("memory"), r.bytes(n.memoryBytes)], [r.text("volume"), r.bytes(n.volumeBytes)], [r.text("pidLimit"), r.number(n.pidLimit)], [r.text("idleTimeout"), r.duration(n.idleTimeoutMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(HT, { runtime: n, host: l, t: r })
  ] }) : null });
}
function HT({ runtime: n, host: l, t: r }) {
  var g, h;
  const [o, u] = b.useState({ loading: !0 }), [f, p] = b.useState(0);
  return b.useEffect(() => {
    const v = new AbortController();
    return u((S) => ({ ...S, loading: !0, error: void 0 })), xp(l, { page: 1, pageSize: 100, sort: "created_at", direction: "asc", runtimeId: n.runtimeId }, v.signal).then(
      (S) => u({ loading: !1, value: S, refreshedAt: Date.now() }),
      (S) => {
        v.signal.aborted || u((x) => fp(x, S));
      }
    ), () => v.abort();
  }, [l, n.runtimeId, f]), /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section pc-related", children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-related__heading", children: [
      /* @__PURE__ */ d.jsx("h2", { children: r.text("relatedWorkspaces") }),
      o.value ? /* @__PURE__ */ d.jsx("span", { children: r.text("relatedSummary", { shown: r.number(o.value.items.length), total: r.number(o.value.total) }) }) : null
    ] }),
    o.loading && !o.value ? /* @__PURE__ */ d.jsx("p", { className: "pc-related__state", children: r.text("loadingWorkspaces") }) : null,
    o.error && !o.value ? /* @__PURE__ */ d.jsxs("p", { className: "pc-related__state", children: [
      r.text("relatedWorkspacesFailed"),
      " ",
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: () => p((v) => v + 1), children: r.text("retry") })
    ] }) : null,
    !o.loading && ((g = o.value) == null ? void 0 : g.items.length) === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-related__state", children: r.text("noRelatedWorkspaces") }) : null,
    /* @__PURE__ */ d.jsx("div", { className: "pc-related__list", children: (h = o.value) == null ? void 0 : h.items.map((v) => /* @__PURE__ */ d.jsxs("article", { children: [
      /* @__PURE__ */ d.jsxs("div", { children: [
        /* @__PURE__ */ d.jsx("strong", { children: v.workspaceId }),
        /* @__PURE__ */ d.jsx(oo, { value: v.state, t: r })
      ] }),
      /* @__PURE__ */ d.jsx("span", { children: v.relativePath })
    ] }, v.workspaceId)) })
  ] });
}
function PT({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: l.text("workspaceDetails"), description: l.text("workspaceDetailsDescription"), closeLabel: l.text("close"), children: [
    /* @__PURE__ */ d.jsx(Va, { title: l.text("identity"), values: [[l.text("workspaceId"), n.workspaceId], [l.text("userId"), n.userId], [l.text("runtimeId"), n.runtimeId], [l.text("executionProfile"), n.executionProfile], [l.text("path"), n.relativePath]] }),
    /* @__PURE__ */ d.jsx(Va, { title: l.text("health"), values: [[l.text("status"), l.text(n.state)], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] })
  ] }) : null });
}
function Va({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function eS({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function oo({ value: n, t: l }) {
  const r = n === "ready" ? "success" : n === "failed" || n === "unavailable" ? "danger" : ["pending", "starting", "provisioning", "stopping", "deleting"].includes(n) ? "warning" : "neutral";
  return /* @__PURE__ */ d.jsx(Di, { tone: r, children: l.text(n) });
}
function fp(n, l) {
  const r = l instanceof Se ? l : new Se(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function LT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("forbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("loadFailed");
}
function UT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const kT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" };
function VT({ host: n }) {
  var R;
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState(kT), [u, f] = b.useState({ driver: "", userId: "", executionProfile: "" }), [p, g] = b.useState(!1), [h, v] = b.useState({ loading: !0 }), [S, x] = b.useState(), [y, _] = b.useState(0);
  b.useEffect(() => {
    const j = new AbortController();
    return v((A) => ({ ...A, loading: !0, error: void 0 })), MC(n, r, j.signal).then(
      (A) => v({ loading: !1, value: A }),
      (A) => {
        j.signal.aborted || v((D) => ZT(D, A));
      }
    ), () => j.abort();
  }, [n, r, y]);
  function E(j) {
    j.preventDefault();
    const A = u.userId.trim(), D = u.executionProfile.trim();
    if (![A, D].every((N) => N === "" || JT(N))) {
      g(!0);
      return;
    }
    g(!1), o((N) => ({
      ...N,
      page: 1,
      ...u.driver ? { driver: u.driver } : { driver: void 0 },
      ...A ? { userId: A } : { userId: void 0 },
      ...D ? { executionProfile: D } : { executionProfile: void 0 }
    }));
  }
  function w() {
    f({ driver: "", userId: "", executionProfile: "" }), g(!1), o((j) => ({ ...j, page: 1, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("infrastructureTitle"),
          description: l.text("infrastructureDescription"),
          help: l.text("infrastructureBoundary"),
          scope: l.text("infrastructureBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs(de, { onClick: () => _((j) => j + 1), disabled: h.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: E, children: [
        /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("driver"),
            /* @__PURE__ */ d.jsxs(He, { value: u.driver, onChange: (j) => f((A) => ({ ...A, driver: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(J, { value: "", children: l.text("allDrivers") }),
              /* @__PURE__ */ d.jsx(J, { value: "local_docker", children: l.text("local_docker") }),
              /* @__PURE__ */ d.jsx(J, { value: "remote_docker", children: l.text("remote_docker") }),
              /* @__PURE__ */ d.jsx(J, { value: "kubernetes", children: l.text("kubernetes") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("userId"),
            (R = n.choices) != null && R.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("userId"),
              value: u.userId,
              load: n.choices.members,
              custom: !0,
              placeholder: l.text("filterUserPlaceholder"),
              onPick: (j) => {
                g(!1), f({ ...u, userId: j });
              }
            } }) : /* @__PURE__ */ d.jsx(gt, { value: u.userId, "aria-invalid": p || void 0, placeholder: l.text("filterUserPlaceholder"), onChange: (j) => {
              g(!1), f((A) => ({ ...A, userId: j.target.value }));
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("executionProfile"),
            /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("executionProfile"),
              value: u.executionProfile,
              placeholder: l.text("filterProfilePlaceholder"),
              custom: !0,
              load: (j) => wp(n, j),
              onPick: (j) => f({ ...u, executionProfile: j })
            } })
          ] }),
          p ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: l.text("invalidFilter") }) : null
        ] }),
        /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("sortBy"),
            /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (j) => o((A) => ({ ...A, page: 1, sort: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(J, { value: "updated_at", children: l.text("updated") }),
              /* @__PURE__ */ d.jsx(J, { value: "state", children: l.text("status") }),
              /* @__PURE__ */ d.jsx(J, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("direction"),
            /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (j) => o((A) => ({ ...A, page: 1, direction: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(J, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ d.jsx(J, { value: "asc", children: l.text("ascending") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
            /* @__PURE__ */ d.jsx(de, { type: "button", variant: "ghost", onClick: w, children: l.text("clearFilters") }),
            /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", children: l.text("applyFilters") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(FT, { state: h, query: r, setQuery: o, retry: () => _((j) => j + 1), select: (j) => x((A) => A === j ? void 0 : j), t: l })
    ] }),
    /* @__PURE__ */ d.jsx(GT, { value: S, close: () => x(void 0), t: l })
  ] });
}
function FT({ state: n, query: l, setQuery: r, retry: o, select: u, t: f }) {
  var S, x, y, _, E;
  const p = b.useMemo(() => [
    { header: f.text("runtimeId"), accessorKey: "runtimeId", cell: ({ row: w }) => /* @__PURE__ */ d.jsx(QT, { primary: w.original.runtimeId, secondary: w.original.executionProfile }) },
    { header: f.text("userId"), accessorKey: "userId" },
    { header: f.text("driver"), accessorKey: "driver", cell: ({ row: w }) => f.text(w.original.driver) },
    { header: f.text("runtime"), accessorKey: "runtimeState", cell: ({ row: w }) => /* @__PURE__ */ d.jsx(Cy, { value: w.original.runtimeState, t: f }) },
    { header: f.text("nodeHeartbeat"), accessorKey: "nodeState", cell: ({ row: w }) => /* @__PURE__ */ d.jsx(qT, { value: w.original.nodeState, t: f }) },
    { header: f.text("connectionPath"), accessorKey: "readiness", cell: ({ row: w }) => /* @__PURE__ */ d.jsx(YT, { value: w.original.readiness, t: f }) },
    { header: f.text("updated"), accessorKey: "updatedAtMilliseconds", cell: ({ row: w }) => f.dateTime(w.original.updatedAtMilliseconds) }
  ], [u, f]), g = Ja({ data: ((S = n.value) == null ? void 0 : S.items) ?? [], columns: p, getCoreRowModel: Ka(), manualPagination: !0, manualSorting: !0, rowCount: ((x = n.value) == null ? void 0 : x.total) ?? 0 }), h = ((y = n.value) == null ? void 0 : y.total) ?? 0, v = Math.max(1, Math.ceil(h / l.pageSize));
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: f.text("loadingInfrastructure") }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: KT(n.error, f) }),
    n.error.status !== 403 && /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: o, children: f.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", children: [
    n.error && n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: o, children: f.text("retry") })
    ] }) : null,
    ((_ = n.value) == null ? void 0 : _.items.length) === 0 ? /* @__PURE__ */ d.jsx(Za, { children: f.text("emptyInfrastructure") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: g.getHeaderGroups().map((w) => /* @__PURE__ */ d.jsx("tr", { children: w.headers.map((R) => /* @__PURE__ */ d.jsx("th", { children: wn(R.column.columnDef.header, R.getContext()) }, R.id)) }, w.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: g.getRowModel().rows.map((w) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => u(w.original), onKeyDown: (R) => {
          (R.key === "Enter" || R.key === " ") && (R.preventDefault(), u(w.original));
        }, children: w.getVisibleCells().map((R) => /* @__PURE__ */ d.jsx("td", { children: wn(R.column.columnDef.cell, R.getContext()) }, R.id)) }, w.id)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: (E = n.value) == null ? void 0 : E.items.map((w) => /* @__PURE__ */ d.jsxs(de, { variant: "ghost", onClick: () => u(w), "aria-label": f.text("openDetails", { id: w.runtimeId }), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(Cy, { value: w.runtimeState, t: f }),
          /* @__PURE__ */ d.jsx("strong", { children: w.runtimeId }),
          /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 15 })
        ] }),
        /* @__PURE__ */ d.jsxs("span", { children: [
          w.userId,
          " · ",
          f.text(w.driver)
        ] }),
        /* @__PURE__ */ d.jsxs("small", { children: [
          f.text("nodeHeartbeat"),
          ": ",
          tg(w.nodeState, f),
          " · ",
          f.text("connectionPath"),
          ": ",
          ng(w.readiness, f)
        ] })
      ] }, w.runtimeId)) })
    ] }),
    n.value && (h > 0 || l.page > 1) ? /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
      /* @__PURE__ */ d.jsx("span", { children: f.text("pageSummary", { start: h === 0 ? 0 : (l.page - 1) * l.pageSize + 1, end: Math.min(l.page * l.pageSize, h), total: h }) }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
        /* @__PURE__ */ d.jsxs("label", { children: [
          /* @__PURE__ */ d.jsx("span", { children: f.text("rowsPerPage") }),
          /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (w) => r({ ...l, page: 1, pageSize: Number(w.target.value) }), children: [
            /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
            /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
            /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
            /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
            /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
          ] })
        ] }),
        /* @__PURE__ */ d.jsx(de, { disabled: l.page <= 1, onClick: () => r({ ...l, page: l.page - 1 }), children: f.text("previous") }),
        /* @__PURE__ */ d.jsx("span", { children: f.text("pageNumber", { page: l.page, pages: v }) }),
        /* @__PURE__ */ d.jsx(de, { disabled: l.page >= v, onClick: () => r({ ...l, page: l.page + 1 }), children: f.text("next") })
      ] })
    ] }) : null
  ] });
}
function GT({ value: n, close: l, t: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || l();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: r.text("infrastructureDetails"), description: r.text("infrastructureDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ d.jsx(kf, { title: r.text("runtime"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)], [r.text("status"), r.text(n.runtimeState)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(kf, { title: r.text("nodeHeartbeat"), values: [[r.text("status"), tg(n.nodeState, r)], [r.text("observed"), n.nodeLastSeenAtMilliseconds ? r.dateTime(n.nodeLastSeenAtMilliseconds) : r.text("notApplicable")]] }),
    /* @__PURE__ */ d.jsx(kf, { title: r.text("connectionPath"), values: [[r.text("connectionMode"), $T(n.connectionMode, r)], [r.text("readiness"), ng(n.readiness, r)], [r.text("reason"), XT(n.reason, r)]] })
  ] }) : null });
}
function Cy({ value: n, t: l }) {
  const r = n === "ready" ? "success" : n === "failed" ? "danger" : n === "provisioning" || n === "stopping" ? "warning" : "neutral";
  return /* @__PURE__ */ d.jsx(Di, { tone: r, children: l.text(n) });
}
function qT({ value: n, t: l }) {
  const r = n === "online" || n === "busy" ? "success" : n === "stale" || n === "sleeping" ? "warning" : n === "offline" ? "danger" : "neutral";
  return /* @__PURE__ */ d.jsx(Di, { tone: r, children: tg(n, l) });
}
function YT({ value: n, t: l }) {
  return /* @__PURE__ */ d.jsx(Di, { tone: n === "ready" ? "success" : n === "waiting" ? "warning" : "danger", children: ng(n, l) });
}
function tg(n, l) {
  return l.text({ not_applicable: "notApplicable", online: "nodeOnline", busy: "nodeBusy", sleeping: "nodeSleeping", offline: "nodeOffline", stale: "nodeStale", unknown: "nodeUnknown" }[n]);
}
function ng(n, l) {
  return n === "ready" ? l.text("ready") : n === "waiting" ? l.text("waiting") : l.text("unavailable");
}
function $T(n, l) {
  return n === "runtime_gateway" ? l.text("runtimeGateway") : l.text("encryptedRelay");
}
function XT(n, l) {
  return l.text({ ready: "reasonReady", runtime_not_ready: "reasonRuntimeNotReady", gateway_not_configured: "reasonGatewayNotConfigured", node_unregistered: "reasonNodeUnregistered", node_stale: "reasonNodeStale", node_offline: "reasonNodeOffline", relay_unsupported: "reasonRelayUnsupported" }[n]);
}
function kf({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function QT({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function ZT(n, l) {
  const r = l instanceof Se ? l : new Se(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function KT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("infrastructureForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("infrastructureLoadFailed");
}
function JT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const WT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", active: "true" }, e2 = { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" };
function t2({ host: n }) {
  var ee, K, oe;
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState("environments"), [u, f] = b.useState(WT), [p, g] = b.useState(e2), [h, v] = b.useState({ loading: !0 }), [S, x] = b.useState({ loading: !0 }), [y, _] = b.useState(""), [E, w] = b.useState(), [R, j] = b.useState(), [A, D] = b.useState(!1), [N, M] = b.useState(), [H, L] = b.useState(!1), [G, k] = b.useState(), [X, W] = b.useState(0);
  b.useEffect(() => {
    const q = new AbortController();
    return v((ae) => ({ ...ae, loading: !0, error: void 0 })), zC(n, u, q.signal).then(
      (ae) => v({ loading: !1, value: ae }),
      (ae) => {
        q.signal.aborted || v((De) => wy(De, ae));
      }
    ), () => q.abort();
  }, [n, u, X]), b.useEffect(() => {
    const q = new AbortController();
    return x((ae) => ({ ...ae, loading: !0, error: void 0 })), Fy(n, p, q.signal).then(
      (ae) => x({ loading: !1, value: ae }),
      (ae) => {
        q.signal.aborted || x((De) => wy(De, ae));
      }
    ), () => q.abort();
  }, [n, p, X]);
  const le = y.trim().toLocaleLowerCase(l.locale), fe = (((ee = h.value) == null ? void 0 : ee.items) ?? []).filter((q) => !le || `${q.displayName} ${q.environmentId} ${q.blueprintId}`.toLocaleLowerCase(l.locale).includes(le)), he = (((K = S.value) == null ? void 0 : K.items) ?? []).filter((q) => !le || `${q.displayName} ${q.blueprintId} ${q.executionProfile} ${q.codingAgentProvider}`.toLocaleLowerCase(l.locale).includes(le)), ge = r === "environments" ? h : S;
  function Q(q) {
    o(q), _(""), k(void 0), w(void 0), j(void 0);
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("environmentTitle"),
          description: l.text("environmentDescription"),
          help: l.text("environmentBoundary"),
          scope: l.text("environmentBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs(de, { onClick: () => W((q) => q + 1), disabled: ge.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    G ? /* @__PURE__ */ d.jsx("p", { className: "pc-success", role: "status", children: l.text(G === "environments" ? "environmentCreated" : "blueprintPublished") }) : null,
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("environmentTitle"), children: [
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "environment-environments", "aria-controls": "environment-panel", tabIndex: r === "environments" ? 0 : -1, "aria-selected": r === "environments", onClick: () => Q("environments"), children: l.text("myEnvironments") }),
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "environment-blueprints", "aria-controls": "environment-panel", tabIndex: r === "blueprints" ? 0 : -1, "aria-selected": r === "blueprints", onClick: () => Q("blueprints"), children: l.text("blueprintCatalog") })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", id: "environment-panel", role: "tabpanel", "aria-labelledby": `environment-${r}`, children: [
      /* @__PURE__ */ d.jsx(
        n2,
        {
          tab: r,
          search: y,
          setSearch: _,
          environmentQuery: u,
          setEnvironmentQuery: f,
          blueprintQuery: p,
          setBlueprintQuery: g,
          t: l,
          canCreate: r === "environments" ? n.hasCapability(kx) : n.hasCapability(CC),
          create: () => {
            r === "environments" ? (M(void 0), D(!0)) : L(!0);
          }
        }
      ),
      r === "environments" ? /* @__PURE__ */ d.jsx(i2, { state: h, data: fe, t: l, retry: () => W((q) => q + 1), select: w }) : /* @__PURE__ */ d.jsx(l2, { state: S, data: he, t: l, retry: () => W((q) => q + 1), select: j, canCreateEnvironment: n.hasCapability(kx), useBlueprint: (q) => {
        M(`${q.blueprintId}:${q.version}`), D(!0);
      } }),
      /* @__PURE__ */ d.jsx(a2, { tab: r, state: ge, environmentQuery: u, setEnvironmentQuery: f, blueprintQuery: p, setBlueprintQuery: g, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(r2, { open: A, initialBlueprintKey: N, host: n, blueprints: ((oe = S.value) == null ? void 0 : oe.items) ?? [], t: l, close: () => {
      D(!1), M(void 0);
    }, complete: () => {
      D(!1), M(void 0), k("environments"), o("environments"), W((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(o2, { open: H, host: n, t: l, close: () => L(!1), complete: () => {
      L(!1), k("blueprints"), o("blueprints"), W((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(s2, { value: E, t: l, close: () => w(void 0) }),
    /* @__PURE__ */ d.jsx(c2, { value: R, t: l, close: () => j(void 0) })
  ] });
}
function n2({ tab: n, search: l, setSearch: r, environmentQuery: o, setEnvironmentQuery: u, blueprintQuery: f, setBlueprintQuery: p, canCreate: g, create: h, t: v }) {
  const S = n === "environments" ? o.active ?? "" : f.active ?? "";
  function x(y) {
    const _ = y || void 0;
    n === "environments" ? u((E) => ({ ...E, page: 1, active: _ })) : p((E) => ({ ...E, page: 1, active: _ }));
  }
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar", "aria-label": v.text("environmentFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("currentPageSearch") }),
        /* @__PURE__ */ d.jsx(gt, { type: "search", value: l, maxLength: 128, onChange: (y) => r(y.target.value), placeholder: v.text("environmentSearchPlaceholder") })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: S, onChange: (y) => x(y.target.value), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: v.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(J, { value: "true", children: v.text("enabled") }),
          /* @__PURE__ */ d.jsx(J, { value: "false", children: v.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: n === "environments" ? o.sort : f.sort, onChange: (y) => n === "environments" ? u((_) => ({ ..._, page: 1, sort: y.target.value })) : p((_) => ({ ..._, page: 1, sort: y.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(J, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(J, { value: "display_name", children: v.text("displayName") }),
          n === "environments" ? /* @__PURE__ */ d.jsx(J, { value: "environment_id", children: v.text("environmentId") }) : /* @__PURE__ */ d.jsx(J, { value: "blueprint_id", children: v.text("blueprintId") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: n === "environments" ? o.direction : f.direction, onChange: (y) => n === "environments" ? u((_) => ({ ..._, page: 1, direction: y.target.value })) : p((_) => ({ ..._, page: 1, direction: y.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(J, { value: "asc", children: v.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsx("div", { className: "pc-toolbar__actions", children: g ? /* @__PURE__ */ d.jsxs(de, { type: "button", variant: "primary", onClick: h, children: [
      /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
      v.text(n === "environments" ? "createEnvironment" : "publishBlueprint")
    ] }) : null })
  ] });
}
function i2({ state: n, data: l, t: r, retry: o, select: u }) {
  const f = b.useMemo(() => [
    { id: "environment", header: r.text("environment"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx(sc, { primary: p.original.displayName, secondary: p.original.environmentId }) },
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: p }) => /* @__PURE__ */ d.jsxs("code", { children: [
      p.original.blueprintId,
      "@",
      p.original.blueprintVersion
    ] }) },
    { id: "owner", header: r.text("owner"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx("code", { children: p.original.ownerUserId }) },
    { id: "status", header: r.text("status"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx(mc, { active: p.original.active, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(p.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(p.original.updatedAtMilliseconds) }) }
  ], [u, r]);
  return /* @__PURE__ */ d.jsx(tS, { state: n, data: l, columns: f, t: r, retry: o, empty: r.text("emptyEnvironments"), loading: r.text("loadingEnvironments"), rowId: (p) => p.environmentId, select: u, mobile: (p) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(mc, { active: p.active, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: p.displayName }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      p.blueprintId,
      "@",
      p.blueprintVersion
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: r.dateTime(p.updatedAtMilliseconds) })
  ] }) });
}
function l2({ state: n, data: l, t: r, retry: o, select: u, canCreateEnvironment: f, useBlueprint: p }) {
  const g = b.useMemo(() => [
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx(sc, { primary: h.original.displayName, secondary: `${h.original.blueprintId}@${h.original.version}` }) },
    { id: "repository", header: r.text("repositoryBindingId"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx("code", { children: h.original.repositoryBindingId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx(sc, { primary: h.original.executionProfile, secondary: r.bytes(h.original.workspaceDiskBytes) }) },
    { id: "agent", header: r.text("codingAgent"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx(sc, { primary: h.original.codingAgentProvider, secondary: r.text(h.original.codingAgentMode) }) },
    { id: "status", header: r.text("status"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx(mc, { active: h.original.active, t: r }) },
    { id: "actions", header: r.text("actions"), cell: ({ row: h }) => /* @__PURE__ */ d.jsx(eg, { moreLabel: r.text("moreActions"), actions: [
      ...f && h.original.active ? [{ key: "use", label: r.text("useBlueprint"), onClick: () => p(h.original) }] : []
    ] }) }
  ], [f, u, r, p]);
  return /* @__PURE__ */ d.jsx(tS, { state: n, data: l, columns: g, t: r, retry: o, empty: r.text("emptyBlueprints"), loading: r.text("loadingBlueprints"), rowId: (h) => `${h.blueprintId}:${h.version}`, select: u, mobile: (h) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(mc, { active: h.active, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: h.displayName }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      h.executionProfile,
      " · ",
      h.codingAgentProvider
    ] }),
    /* @__PURE__ */ d.jsxs("small", { children: [
      h.blueprintId,
      "@",
      h.version
    ] })
  ] }) });
}
function tS({ state: n, data: l, columns: r, t: o, retry: u, empty: f, loading: p, rowId: g, select: h, mobile: v }) {
  const S = Ja({ data: l, columns: r, getCoreRowModel: Ka() });
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", "aria-live": "polite", children: p }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ d.jsx("strong", { children: u2(n.error, o) }),
    /* @__PURE__ */ d.jsx(de, { onClick: u, children: o.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    n.error ? /* @__PURE__ */ d.jsx("p", { className: "pc-stale", role: "status", children: o.text("stale") }) : null,
    l.length === 0 ? /* @__PURE__ */ d.jsx(Za, { children: f }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((x) => /* @__PURE__ */ d.jsx("tr", { children: x.headers.map((y) => /* @__PURE__ */ d.jsx("th", { children: wn(y.column.columnDef.header, y.getContext()) }, y.id)) }, x.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((x) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => h(x.original), onKeyDown: (y) => {
          y.key === "Enter" && h(x.original);
        }, children: x.getVisibleCells().map((y) => /* @__PURE__ */ d.jsx("td", { children: wn(y.column.columnDef.cell, y.getContext()) }, y.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: l.map((x) => /* @__PURE__ */ d.jsx(de, { variant: "ghost", type: "button", onClick: () => h(x), children: v(x) }, g(x))) })
    ] })
  ] });
}
function a2({ tab: n, state: l, environmentQuery: r, setEnvironmentQuery: o, blueprintQuery: u, setBlueprintQuery: f, t: p }) {
  var E;
  const g = n === "environments" ? r : u, h = ((E = l.value) == null ? void 0 : E.total) ?? 0, v = Math.max(1, Math.ceil(h / g.pageSize)), S = h === 0 ? 0 : (g.page - 1) * g.pageSize + 1, x = Math.min(h, g.page * g.pageSize);
  function y(w) {
    n === "environments" ? o((R) => ({ ...R, page: w })) : f((R) => ({ ...R, page: w }));
  }
  function _(w) {
    n === "environments" ? o((R) => ({ ...R, page: 1, pageSize: w })) : f((R) => ({ ...R, page: 1, pageSize: w }));
  }
  return !h && g.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: p.text("pageSummary", { start: p.number(S), end: p.number(x), total: p.number(h) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: p.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: g.pageSize, onChange: (w) => _(Number(w.target.value)), children: [
          /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
          /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(de, { disabled: g.page <= 1 || l.loading, onClick: () => y(g.page - 1), children: p.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: p.text("pageNumber", { page: g.page, pages: v }) }),
      /* @__PURE__ */ d.jsx(de, { disabled: g.page >= v || l.loading, onClick: () => y(g.page + 1), children: p.text("next") })
    ] })
  ] });
}
function r2({ open: n, initialBlueprintKey: l, host: r, blueprints: o, t: u, close: f, complete: p }) {
  const [g, h] = b.useState(), v = (g ?? o).filter((D) => D.active);
  b.useEffect(() => {
    if (!n) {
      h(void 0);
      return;
    }
    l && x((N) => ({ ...N, blueprintKey: l }));
    const D = new AbortController();
    return tb(r, D.signal).then((N) => {
      D.signal.aborted || h(N);
    }).catch(() => {
      D.signal.aborted || w(new Se(503, "request_failed"));
    }), () => D.abort();
  }, [r, l, n]);
  const [S, x] = b.useState({ environmentId: "", displayName: "", blueprintKey: "" }), [y, _] = b.useState(!1), [E, w] = b.useState(), R = v.find((D) => `${D.blueprintId}:${D.version}` === S.blueprintKey);
  function j() {
    y || (x({ environmentId: "", displayName: "", blueprintKey: "" }), w(void 0), f());
  }
  async function A(D) {
    if (D.preventDefault(), !!R) {
      _(!0), w(void 0);
      try {
        await LC(r, { environmentId: S.environmentId, displayName: S.displayName, blueprintId: R.blueprintId, blueprintVersion: R.version }, Gy("environment")), p();
      } catch (N) {
        w(N instanceof Se ? N : new Se(503, "request_failed"));
      } finally {
        _(!1);
      }
    }
  }
  return /* @__PURE__ */ d.jsx(Zt, { open: n, onOpenChange: (D) => {
    D || j();
  }, children: /* @__PURE__ */ d.jsx(mo, { title: u.text("createEnvironmentTitle"), description: u.text("createEnvironmentDescription"), closeLabel: u.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: A, children: [
    /* @__PURE__ */ d.jsx($e, { label: u.text("environmentId"), help: u.text("stableIdHelp"), htmlFor: "pc-environment-id", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-environment-id", required: !0, maxLength: 191, autoComplete: "off", value: S.environmentId, onChange: (D) => x({ ...S, environmentId: D.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: u.text("displayName"), htmlFor: "pc-environment-name", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-environment-name", required: !0, maxLength: 128, autoComplete: "off", value: S.displayName, onChange: (D) => x({ ...S, displayName: D.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: u.text("blueprint"), help: u.text("blueprintSelectionHelp"), htmlFor: "pc-environment-blueprint", children: v.length > 5 ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
      inputId: "pc-environment-blueprint",
      label: u.text("blueprint"),
      value: S.blueprintKey,
      required: !0,
      options: v.map((D) => ({ value: D.blueprintId + ":" + D.version, label: D.displayName + " · v" + D.version, detail: D.blueprintId + " · " + D.executionProfile })),
      onPick: (D) => x({ ...S, blueprintKey: D })
    } }) : /* @__PURE__ */ d.jsxs(He, { id: "pc-environment-blueprint", required: !0, value: S.blueprintKey, onChange: (D) => x({ ...S, blueprintKey: D.target.value }), children: [
      /* @__PURE__ */ d.jsx(J, { value: "", children: u.text("selectBlueprint") }),
      v.map((D) => /* @__PURE__ */ d.jsxs(J, { value: `${D.blueprintId}:${D.version}`, children: [
        D.displayName,
        " · ",
        D.blueprintId,
        "@",
        D.version
      ] }, `${D.blueprintId}:${D.version}`))
    ] }) }),
    R ? /* @__PURE__ */ d.jsxs("div", { className: "pc-form-summary", children: [
      /* @__PURE__ */ d.jsx("strong", { children: R.executionProfile }),
      /* @__PURE__ */ d.jsxs("span", { children: [
        R.repositoryBindingId,
        " · ",
        R.codingAgentProvider,
        " · ",
        u.bytes(R.workspaceDiskBytes)
      ] })
    ] }) : null,
    v.length === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", children: u.text("noActiveBlueprint") }) : null,
    E ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: nS(E, u) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", onClick: j, disabled: y, children: u.text("cancel") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", disabled: y || !R, children: u.text(y ? "savingEnvironment" : "createEnvironment") })
    ] })
  ] }) }) });
}
function o2({ open: n, host: l, t: r, close: o, complete: u }) {
  var E;
  const f = { blueprintId: "", version: 1, displayName: "", repositoryBindingId: "", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve", requestedModelId: "" }, [p, g] = b.useState(f), [h, v] = b.useState(!1), [S, x] = b.useState();
  function y() {
    h || (g(f), x(void 0), o());
  }
  async function _(w) {
    w.preventDefault(), v(!0), x(void 0);
    try {
      await PC(l, { ...p, workspaceDiskBytes: p.workspaceDiskGiB * 1024 ** 3 }, Gy("blueprint")), u();
    } catch (R) {
      x(R instanceof Se ? R : new Se(503, "request_failed"));
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ d.jsx(Zt, { open: n, onOpenChange: (w) => {
    w || y();
  }, children: /* @__PURE__ */ d.jsx(mo, { title: r.text("publishBlueprintTitle"), description: r.text("publishBlueprintDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: _, children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("h2", { children: r.text("blueprintIdentity") }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: r.text("blueprintIdentity"), text: r.text("immutableBlueprintWarning") })
      ] }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("blueprintId"), help: r.text("stableIdHelp"), htmlFor: "pc-blueprint-id", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-blueprint-id", required: !0, maxLength: 191, autoComplete: "off", value: p.blueprintId, onChange: (w) => g({ ...p, blueprintId: w.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("version"), help: r.text("immutableVersionHelp"), htmlFor: "pc-blueprint-version", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-blueprint-version", required: !0, type: "number", min: "1", step: "1", value: p.version, onChange: (w) => g({ ...p, version: Number(w.target.value) }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("displayName"), htmlFor: "pc-blueprint-name", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-blueprint-name", required: !0, maxLength: 128, value: p.displayName, onChange: (w) => g({ ...p, displayName: w.target.value }) }) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: r.text("repositoryAndRuntime") }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("repositoryBindingId"), htmlFor: "pc-blueprint-binding", children: l.hasCapability(Ny) ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-blueprint-binding",
        label: r.text("repositoryBindingId"),
        value: p.repositoryBindingId,
        load: (w) => bw(l, w),
        required: !0,
        onPick: (w) => g({ ...p, repositoryBindingId: w })
      } }) : /* @__PURE__ */ d.jsx(gt, { id: "pc-blueprint-binding", required: !0, maxLength: 191, value: p.repositoryBindingId, onChange: (w) => g({ ...p, repositoryBindingId: w.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("executionProfile"), htmlFor: "pc-blueprint-profile", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-profile", label: r.text("executionProfile"), value: p.executionProfile, custom: !0, load: async (w) => cc(["standard", ...(await wp(l, w)).map((R) => R.value)]), required: !0, onPick: (w) => g({ ...p, executionProfile: w }) } }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("workspaceDiskGiB"), htmlFor: "pc-blueprint-disk", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-blueprint-disk", required: !0, type: "number", min: "1", step: "1", value: p.workspaceDiskGiB, onChange: (w) => g({ ...p, workspaceDiskGiB: Number(w.target.value) }) }) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: r.text("codingAgent") }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("provider"), htmlFor: "pc-blueprint-provider", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-provider", label: r.text("provider"), value: p.codingAgentProvider, custom: !0, load: async (w) => cc(["codex-acp", ...(await tb(l, w)).map((R) => R.codingAgentProvider)]), required: !0, onPick: (w) => g({ ...p, codingAgentProvider: w, requestedModelId: "" }) } }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("mode"), htmlFor: "pc-blueprint-mode", children: /* @__PURE__ */ d.jsxs(He, { id: "pc-blueprint-mode", value: p.codingAgentMode, onChange: (w) => g({ ...p, codingAgentMode: w.target.value }), children: [
        /* @__PURE__ */ d.jsx(J, { value: "auto", children: r.text("auto") }),
        /* @__PURE__ */ d.jsx(J, { value: "approve", children: r.text("approve") }),
        /* @__PURE__ */ d.jsx(J, { value: "smart_approve", children: r.text("smart_approve") })
      ] }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("requestedModelId"), help: r.text("modelLabelHelp"), htmlFor: "pc-blueprint-model", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-model", label: r.text("requestedModelId"), value: p.requestedModelId, custom: !0, load: (E = l.choices) == null ? void 0 : E.models, parent: p.codingAgentProvider, onPick: (w) => g({ ...p, requestedModelId: w }) } }) })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: nS(S, r) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", onClick: y, disabled: h, children: r.text("cancel") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", disabled: h, children: r.text(h ? "savingEnvironment" : "publishBlueprint") })
    ] })
  ] }) }) });
}
function s2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("environmentDetails"), description: l.text("environmentDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(iS, { title: l.text("environmentFacts"), values: [[l.text("displayName"), n.displayName], [l.text("environmentId"), n.environmentId], [l.text("owner"), n.ownerUserId], [l.text("blueprint"), `${n.blueprintId}@${n.blueprintVersion}`], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function c2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("blueprintDetails"), description: l.text("blueprintDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(iS, { title: l.text("blueprintFacts"), values: [[l.text("displayName"), n.displayName], [l.text("blueprint"), `${n.blueprintId}@${n.version}`], [l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("executionProfile"), n.executionProfile], [l.text("workspaceDisk"), l.bytes(n.workspaceDiskBytes)], [l.text("codingAgent"), `${n.codingAgentProvider} · ${l.text(n.codingAgentMode)}`], [l.text("requestedModelId"), n.requestedModelId || l.text("notSpecified")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)]] }) }) : null });
}
function wy(n, l) {
  return { ...n, loading: !1, error: l instanceof Se ? l : new Se(503, "request_failed") };
}
function u2(n, l) {
  return n.status === 403 ? l.text("environmentForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("environmentLoadFailed");
}
function nS(n, l) {
  return n.status === 403 ? l.text("environmentManageForbidden") : n.status === 409 ? l.text("environmentConflict") : n.status === 400 ? l.text("environmentInvalid") : l.text("environmentMutationFailed");
}
function iS({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function sc({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function mc({ active: n, t: l }) {
  return /* @__PURE__ */ d.jsx(Di, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
const d2 = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" }, f2 = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" }, Ry = { provider: "", active: "" }, Ey = { connectionId: "", access: "", active: "" };
function p2({ host: n }) {
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState("connections"), [u, f] = b.useState(d2), [p, g] = b.useState(f2), [h, v] = b.useState(Ry), [S, x] = b.useState(Ey), [y, _] = b.useState({ loading: !0 }), [E, w] = b.useState({ loading: !1 }), [R, j] = b.useState(), [A, D] = b.useState(), [N, M] = b.useState(!1), [H, L] = b.useState(!1), [G, k] = b.useState(), [X, W] = b.useState(), [le, fe] = b.useState(0);
  b.useEffect(() => {
    const q = new AbortController();
    return r === "connections" ? (_((ae) => ({ ...ae, loading: !0, error: void 0 })), ky(n, u, q.signal).then(
      (ae) => _({ loading: !1, value: ae }),
      (ae) => {
        q.signal.aborted || _((De) => Dy(De, ae));
      }
    )) : (w((ae) => ({ ...ae, loading: !0, error: void 0 })), Vy(n, p, q.signal).then(
      (ae) => w({ loading: !1, value: ae }),
      (ae) => {
        q.signal.aborted || w((De) => Dy(De, ae));
      }
    )), () => q.abort();
  }, [n, r, u, p, le]);
  const he = n.hasCapability(bC), ge = n.hasCapability(SC), Q = r === "connections" ? y : E;
  function ee(q) {
    o(q), W(void 0), j(void 0), D(void 0);
  }
  function K(q) {
    q.preventDefault(), f((ae) => ({
      ...ae,
      page: 1,
      ...h.provider ? { provider: h.provider } : { provider: void 0 },
      ...h.active ? { active: h.active } : { active: void 0 }
    }));
  }
  function oe(q) {
    q.preventDefault();
    const ae = S.connectionId.trim();
    ae && !sS(ae) || g((De) => ({
      ...De,
      page: 1,
      ...ae ? { connectionId: ae } : { connectionId: void 0 },
      ...S.access ? { access: S.access } : { access: void 0 },
      ...S.active ? { active: S.active } : { active: void 0 }
    }));
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("repositoryTitle"),
          description: l.text("repositoryDescription"),
          help: l.text("repositoryBoundary"),
          scope: l.text("repositoryBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs(de, { onClick: () => fe((q) => q + 1), disabled: Q.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    X ? /* @__PURE__ */ d.jsx("p", { className: "pc-success", role: "status", children: l.text(X === "connection" ? "connectionCreated" : "bindingCreated") }) : null,
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("repositoryTitle"), children: [
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "repository-connections", "aria-controls": "repository-panel", tabIndex: r === "connections" ? 0 : -1, "aria-selected": r === "connections", onClick: () => ee("connections"), children: l.text("connections") }),
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", role: "tab", id: "repository-bindings", "aria-controls": "repository-panel", tabIndex: r === "bindings" ? 0 : -1, "aria-selected": r === "bindings", onClick: () => ee("bindings"), children: l.text("bindings") })
    ] }),
    /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", id: "repository-panel", role: "tabpanel", "aria-labelledby": `repository-${r}`, children: r === "connections" ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(g2, { draft: h, setDraft: v, query: u, setQuery: f, apply: K, clear: () => {
        v(Ry), f((q) => ({ ...q, page: 1, provider: void 0, active: void 0 }));
      }, canCreate: he, create: () => M(!0), t: l }),
      /* @__PURE__ */ d.jsx(h2, { state: y, t: l, retry: () => fe((q) => q + 1), select: j, canCreateBinding: ge, bindConnection: (q) => {
        k(q.connectionId), L(!0);
      } }),
      /* @__PURE__ */ d.jsx(jy, { state: y, query: u, setQuery: f, t: l })
    ] }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(m2, { host: n, draft: S, setDraft: x, query: p, setQuery: g, apply: oe, clear: () => {
        x(Ey), g((q) => ({ ...q, page: 1, connectionId: void 0, access: void 0, active: void 0 }));
      }, canCreate: ge, create: () => {
        k(void 0), L(!0);
      }, t: l }),
      /* @__PURE__ */ d.jsx(v2, { state: E, t: l, retry: () => fe((q) => q + 1), select: D }),
      /* @__PURE__ */ d.jsx(jy, { state: E, query: p, setQuery: g, t: l })
    ] }) }),
    /* @__PURE__ */ d.jsx(x2, { open: N, host: n, t: l, close: () => M(!1), complete: () => {
      M(!1), W("connection"), o("connections"), f((q) => ({ ...q, page: 1 })), fe((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(y2, { open: H, initialConnectionId: G, host: n, t: l, close: () => {
      L(!1), k(void 0);
    }, complete: () => {
      L(!1), k(void 0), W("binding"), o("bindings"), g((q) => ({ ...q, page: 1 })), fe((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(b2, { value: R, t: l, close: () => j(void 0) }),
    /* @__PURE__ */ d.jsx(S2, { value: A, t: l, close: () => D(void 0) })
  ] });
}
function g2({ draft: n, setDraft: l, query: r, setQuery: o, apply: u, clear: f, canCreate: p, create: g, t: h }) {
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: u, "aria-label": h.text("connectionFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: h.text("provider") }),
        /* @__PURE__ */ d.jsxs(He, { value: n.provider, onChange: (v) => l({ ...n, provider: v.target.value }), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: h.text("allProviders") }),
          ["github", "gitlab", "gitea", "public"].map((v) => /* @__PURE__ */ d.jsx(J, { value: v, children: h.text(v) }, v))
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: h.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: n.active, onChange: (v) => l({ ...n, active: v.target.value }), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: h.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(J, { value: "true", children: h.text("enabled") }),
          /* @__PURE__ */ d.jsx(J, { value: "false", children: h.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (v) => o((S) => ({ ...S, page: 1, sort: v.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ d.jsx(J, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ d.jsx(J, { value: "connection_id", children: h.text("connectionId") }),
          /* @__PURE__ */ d.jsx(J, { value: "provider", children: h.text("provider") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (v) => o((S) => ({ ...S, page: 1, direction: v.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ d.jsx(J, { value: "asc", children: h.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsx("div", { className: "pc-toolbar__controls", children: /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", variant: "ghost", onClick: f, children: h.text("clearFilters") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", children: h.text("applyFilters") }),
      p ? /* @__PURE__ */ d.jsxs(de, { type: "button", variant: "primary", onClick: g, children: [
        /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
        h.text("newConnection")
      ] }) : null
    ] }) })
  ] });
}
function m2({ host: n, draft: l, setDraft: r, query: o, setQuery: u, apply: f, clear: p, canCreate: g, create: h, t: v }) {
  const S = !!l.connectionId.trim() && !sS(l.connectionId.trim());
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: f, "aria-label": v.text("bindingFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("connectionId") }),
        /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("connectionId"),
          value: l.connectionId,
          custom: !0,
          load: (x) => eb(n, x, !1),
          onPick: (x) => r({ ...l, connectionId: x })
        } })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("access") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.access, onChange: (x) => r({ ...l, access: x.target.value }), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: v.text("allAccessModes") }),
          /* @__PURE__ */ d.jsx(J, { value: "read_only", children: v.text("read_only") }),
          /* @__PURE__ */ d.jsx(J, { value: "read_write", children: v.text("read_write") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.active, onChange: (x) => r({ ...l, active: x.target.value }), children: [
          /* @__PURE__ */ d.jsx(J, { value: "", children: v.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(J, { value: "true", children: v.text("enabled") }),
          /* @__PURE__ */ d.jsx(J, { value: "false", children: v.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.sort, onChange: (x) => u((y) => ({ ...y, page: 1, sort: x.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(J, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(J, { value: "repository_path", children: v.text("repositoryPath") }),
          /* @__PURE__ */ d.jsx(J, { value: "access", children: v.text("access") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.direction, onChange: (x) => u((y) => ({ ...y, page: 1, direction: x.target.value })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(J, { value: "asc", children: v.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ d.jsx(de, { type: "button", variant: "ghost", onClick: p, children: v.text("clearFilters") }),
        /* @__PURE__ */ d.jsx(de, { type: "submit", disabled: S, children: v.text("applyFilters") }),
        g ? /* @__PURE__ */ d.jsxs(de, { type: "button", variant: "primary", onClick: h, children: [
          /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
          v.text("newBinding")
        ] }) : null
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: v.text("invalidFilter") }) : null
  ] });
}
function h2({ state: n, t: l, retry: r, select: o, canCreateBinding: u, bindConnection: f }) {
  const p = b.useMemo(() => [
    { id: "connection", header: l.text("connectionId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(rS, { primary: g.original.connectionId, secondary: g.original.revision }) },
    { id: "provider", header: l.text("provider"), cell: ({ row: g }) => l.text(g.original.provider) },
    { id: "origin", header: l.text("upstreamOrigin"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.upstreamOrigin }) },
    { id: "credential", header: l.text("credentialState"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(Di, { tone: g.original.credentialConfigured ? "success" : "neutral", children: l.text(g.original.credentialConfigured ? "credentialConfigured" : "noCredential") }) },
    { id: "status", header: l.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(hc, { active: g.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(g.original.updatedAtMilliseconds) }) },
    { id: "actions", header: l.text("actions"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(eg, { moreLabel: l.text("moreActions"), actions: [
      ...u && g.original.active ? [{ key: "bind", label: l.text("bindRepository"), onClick: () => f(g.original) }] : []
    ] }) }
  ], [f, u, o, l]);
  return /* @__PURE__ */ d.jsx(lS, { state: n, columns: p, t: l, retry: r, empty: l.text("emptyConnections"), loading: l.text("loadingConnections"), rowId: (g) => g.connectionId, select: o, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(hc, { active: g.active, t: l }),
      /* @__PURE__ */ d.jsx("strong", { children: g.connectionId }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      l.text(g.provider),
      " · ",
      g.upstreamOrigin
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: l.dateTime(g.updatedAtMilliseconds) })
  ] }) });
}
function v2({ state: n, t: l, retry: r, select: o }) {
  const u = b.useMemo(() => [
    { id: "repository", header: l.text("repositoryPath"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(rS, { primary: f.original.repositoryPath, secondary: f.original.repositoryBindingId }) },
    { id: "connection", header: l.text("connectionId"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx("code", { children: f.original.connectionId }) },
    { id: "branch", header: l.text("defaultBranch"), cell: ({ row: f }) => f.original.defaultBranch || l.text("notSpecified") },
    { id: "access", header: l.text("access"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(Di, { tone: f.original.access === "read_write" ? "warning" : "neutral", children: l.text(f.original.access) }) },
    { id: "status", header: l.text("status"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(hc, { active: f.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(f.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(f.original.updatedAtMilliseconds) }) }
  ], [o, l]);
  return /* @__PURE__ */ d.jsx(lS, { state: n, columns: u, t: l, retry: r, empty: l.text("emptyBindings"), loading: l.text("loadingBindings"), rowId: (f) => f.repositoryBindingId, select: o, mobile: (f) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(hc, { active: f.active, t: l }),
      /* @__PURE__ */ d.jsx("strong", { children: f.repositoryPath }),
      /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      f.connectionId,
      " · ",
      l.text(f.access)
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: l.dateTime(f.updatedAtMilliseconds) })
  ] }) });
}
function lS({ state: n, columns: l, t: r, retry: o, empty: u, loading: f, rowId: p, select: g, mobile: h }) {
  var x;
  const v = ((x = n.value) == null ? void 0 : x.items) ?? [], S = Ja({ data: v, columns: l, getCoreRowModel: Ka() });
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: f }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: _2(n.error, r) }),
    n.error.status !== 403 && /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: o, children: r.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", "aria-busy": n.loading, children: [
    n.error && n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      r.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: o, children: r.text("retry") })
    ] }) : null,
    v.length === 0 ? /* @__PURE__ */ d.jsx(Za, { children: u }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((y) => /* @__PURE__ */ d.jsx("tr", { children: y.headers.map((_) => /* @__PURE__ */ d.jsx("th", { children: wn(_.column.columnDef.header, _.getContext()) }, _.id)) }, y.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((y) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => g(y.original), onKeyDown: (_) => {
          (_.key === "Enter" || _.key === " ") && (_.preventDefault(), g(y.original));
        }, children: y.getVisibleCells().map((_) => /* @__PURE__ */ d.jsx("td", { children: wn(_.column.columnDef.cell, _.getContext()) }, _.id)) }, p(y.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: v.map((y) => /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: () => g(y), children: h(y) }, p(y))) })
    ] })
  ] });
}
function jy({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const u = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(u / l.pageSize)), p = u === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(u, l.page * l.pageSize);
  return !u && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(u) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
          /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function x2({ open: n, host: l, t: r, close: o, complete: u }) {
  var w, R;
  const [f, p] = b.useState({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), [g, h] = b.useState(!1), [v, S] = b.useState();
  function x() {
    p({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 });
  }
  function y() {
    g || (x(), S(void 0), o());
  }
  function _(j) {
    j || y();
  }
  async function E(j) {
    j.preventDefault(), h(!0), S(void 0);
    try {
      await BC(l, f, qy("connection")), x(), u();
    } catch (A) {
      S(A instanceof Se ? A : new Se(503, "request_failed"));
    } finally {
      h(!1);
    }
  }
  return /* @__PURE__ */ d.jsx(Zt, { open: n, onOpenChange: _, children: /* @__PURE__ */ d.jsx(mo, { title: r.text("newConnectionTitle"), description: r.text("newConnectionDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: E, children: [
    /* @__PURE__ */ d.jsx($e, { label: r.text("connectionId"), help: r.text("connectionIdHelp"), htmlFor: "pc-new-connection-id", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-new-connection-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.connectionId, onChange: (j) => p({ ...f, connectionId: j.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("provider"), help: f.provider === "public" ? r.text("publicConnectionHelp") : void 0, htmlFor: "pc-new-provider", children: /* @__PURE__ */ d.jsx(He, { id: "pc-new-provider", value: f.provider, onChange: (j) => {
      const A = j.target.value, D = { github: "https://github.com", gitlab: "https://gitlab.com", gitea: "", public: "" }, N = !f.upstreamOrigin || f.upstreamOrigin === D[f.provider];
      p({ ...f, provider: A, upstreamOrigin: N ? D[A] : f.upstreamOrigin, credentialSecretId: "", credentialGrantId: "" });
    }, children: ["github", "gitlab", "gitea", "public"].map((j) => /* @__PURE__ */ d.jsx(J, { value: j, children: r.text(j) }, j)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("upstreamOrigin"), help: r.text("upstreamOriginHelp"), htmlFor: "pc-new-origin", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-new-origin", required: !0, type: "url", maxLength: 1024, autoComplete: "off", spellCheck: !1, value: f.upstreamOrigin, onChange: (j) => p({ ...f, upstreamOrigin: j.target.value }) }) }),
    f.provider !== "public" ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx($e, { label: r.text("credentialSecretId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-secret", children: (w = l.choices) != null && w.gitSecrets ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-new-secret",
        label: r.text("credentialSecretId"),
        value: f.credentialSecretId,
        required: !0,
        custom: !0,
        load: l.choices.gitSecrets,
        onPick: (j) => p({ ...f, credentialSecretId: j, credentialGrantId: "" })
      } }) : /* @__PURE__ */ d.jsx(gt, { id: "pc-new-secret", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.credentialSecretId, onChange: (j) => p({ ...f, credentialSecretId: j.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("credentialGrantId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-grant", children: (R = l.choices) != null && R.gitGrants ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-new-grant",
        label: r.text("credentialGrantId"),
        value: f.credentialGrantId,
        required: !0,
        custom: !0,
        load: l.choices.gitGrants,
        parent: f.credentialSecretId,
        disabled: !f.credentialSecretId,
        onPick: (j) => p({ ...f, credentialGrantId: j })
      } }) : /* @__PURE__ */ d.jsx(gt, { id: "pc-new-grant", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.credentialGrantId, onChange: (j) => p({ ...f, credentialGrantId: j.target.value }) }) })
    ] }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-checkbox", children: [
      /* @__PURE__ */ d.jsx(K0, { id: "pc-new-connection-active", checked: f.active, onCheckedChange: (j) => p({ ...f, active: j }) }),
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("label", { htmlFor: "pc-new-connection-active", children: /* @__PURE__ */ d.jsx("strong", { children: r.text("enableConnection") }) }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: r.text("enableConnection"), text: r.text("enableConnectionHelp") })
      ] })
    ] }),
    v ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: oS(v, r) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", onClick: y, disabled: g, children: r.text("cancel") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", disabled: g, children: r.text(g ? "savingRepository" : "createConnection") })
    ] })
  ] }) }) });
}
function y2({ open: n, initialConnectionId: l, host: r, t: o, close: u, complete: f }) {
  const [p, g] = b.useState({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 }), [h, v] = b.useState(!1), [S, x] = b.useState();
  b.useEffect(() => {
    n && l && g((R) => ({ ...R, connectionId: l }));
  }, [l, n]);
  function y() {
    g({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 });
  }
  function _() {
    h || (y(), x(void 0), u());
  }
  function E(R) {
    R || _();
  }
  async function w(R) {
    R.preventDefault(), v(!0), x(void 0);
    try {
      await HC(r, p, qy("binding")), y(), f();
    } catch (j) {
      x(j instanceof Se ? j : new Se(503, "request_failed"));
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ d.jsx(Zt, { open: n, onOpenChange: E, children: /* @__PURE__ */ d.jsx(mo, { title: o.text("newBindingTitle"), description: o.text("newBindingDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: w, children: [
    /* @__PURE__ */ d.jsx($e, { label: o.text("repositoryBindingId"), help: o.text("bindingIdHelp"), htmlFor: "pc-new-binding-id", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-new-binding-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: p.repositoryBindingId, onChange: (R) => g({ ...p, repositoryBindingId: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("connectionId"), help: o.text("bindingConnectionHelp"), htmlFor: "pc-binding-connection", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: {
      inputId: "pc-binding-connection",
      label: o.text("connectionId"),
      value: p.connectionId,
      required: !0,
      load: (R) => eb(r, R, !0),
      onPick: (R) => g({ ...p, connectionId: R })
    } }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("repositoryPath"), help: o.text("repositoryPathHelp"), htmlFor: "pc-repository-path", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-repository-path", required: !0, maxLength: 512, autoComplete: "off", spellCheck: !1, placeholder: o.text("repositoryPathPlaceholder"), value: p.repositoryPath, onChange: (R) => g({ ...p, repositoryPath: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("defaultBranch"), help: o.text("defaultBranchHelp"), htmlFor: "pc-default-branch", children: /* @__PURE__ */ d.jsx(gt, { id: "pc-default-branch", maxLength: 255, autoComplete: "off", spellCheck: !1, value: p.defaultBranch, onChange: (R) => g({ ...p, defaultBranch: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("access"), help: o.text("accessHelp"), htmlFor: "pc-binding-access", children: /* @__PURE__ */ d.jsxs(He, { id: "pc-binding-access", value: p.access, onChange: (R) => g({ ...p, access: R.target.value }), children: [
      /* @__PURE__ */ d.jsx(J, { value: "read_only", children: o.text("read_only") }),
      /* @__PURE__ */ d.jsx(J, { value: "read_write", children: o.text("read_write") })
    ] }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-checkbox", children: [
      /* @__PURE__ */ d.jsx(K0, { id: "pc-new-binding-active", checked: p.active, onCheckedChange: (R) => g({ ...p, active: R }) }),
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("label", { htmlFor: "pc-new-binding-active", children: /* @__PURE__ */ d.jsx("strong", { children: o.text("enableBinding") }) }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: o.text("enableBinding"), text: o.text("enableBindingHelp") })
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: oS(S, o) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", onClick: _, disabled: h, children: o.text("cancel") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", disabled: h, children: o.text(h ? "savingRepository" : "createBinding") })
    ] })
  ] }) }) });
}
function b2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("connectionDetails"), description: l.text("connectionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(aS, { title: l.text("connectionFacts"), values: [[l.text("connectionId"), n.connectionId], [l.text("provider"), l.text(n.provider)], [l.text("upstreamOrigin"), n.upstreamOrigin], [l.text("credentialState"), l.text(n.credentialConfigured ? "credentialConfigured" : "noCredential")], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function S2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("bindingDetails"), description: l.text("bindingDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(aS, { title: l.text("bindingFacts"), values: [[l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("repositoryPath"), n.repositoryPath], [l.text("connectionId"), n.connectionId], [l.text("defaultBranch"), n.defaultBranch || l.text("notSpecified")], [l.text("access"), l.text(n.access)], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function aS({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function rS({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function hc({ active: n, t: l }) {
  return /* @__PURE__ */ d.jsx(Di, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
function Dy(n, l) {
  return { ...n, loading: !1, error: l instanceof Se ? l : new Se(503, "request_failed") };
}
function _2(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("repositoryForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("repositoryLoadFailed");
}
function oS(n, l) {
  return n.status === 403 ? l.text("repositoryManageForbidden") : n.status === 409 ? l.text("repositoryConflict") : n.status === 429 ? l.text("rateLimited") : n.status === 400 ? l.text("repositoryInvalid") : l.text("repositoryCreateFailed");
}
function sS(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const C2 = { page: 1, pageSize: 25, sort: "last_observed_at", direction: "desc" }, Vf = { sessionId: "", workspaceId: "", userId: "" }, w2 = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;
function R2({ host: n }) {
  var H, L, G;
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState(C2), [u, f] = b.useState(Vf), [p, g] = b.useState({ loading: !0 }), [h, v] = b.useState(), [S, x] = b.useState(0), [y, _] = b.useState(!1);
  b.useEffect(() => {
    const k = new AbortController();
    return g((X) => ({ ...X, loading: !0, error: void 0 })), IC(n, r, k.signal).then(
      (X) => g({ loading: !1, value: X }),
      (X) => {
        k.signal.aborted || g((W) => ({ ...W, loading: !1, error: X instanceof Se ? X : new Se(503, "request_failed") }));
      }
    ), () => k.abort();
  }, [n, r, S]);
  const E = b.useMemo(() => [
    { id: "session", header: l.text("sessionId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.sessionId }) },
    { id: "workspace", header: l.text("workspaceId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.workspaceId }) },
    { id: "user", header: l.text("userId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.userId }) },
    { id: "first", header: l.text("firstObserved"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(k.original.firstObservedAtMilliseconds).toISOString(), children: l.dateTime(k.original.firstObservedAtMilliseconds) }) },
    { id: "last", header: l.text("lastObserved"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(k.original.lastObservedAtMilliseconds).toISOString(), children: l.dateTime(k.original.lastObservedAtMilliseconds) }) }
  ], [l]), w = Ja({ data: ((H = p.value) == null ? void 0 : H.items) ?? [], columns: E, getCoreRowModel: Ka() }), R = ((L = p.value) == null ? void 0 : L.items) ?? [], j = n.hasCapability(hp);
  function A(k) {
    f((X) => X.userId === k ? X : { ...Vf, userId: k }), _(!1);
  }
  function D(k) {
    const X = R.find((W) => W.sessionId === k);
    f(X ? { sessionId: k, workspaceId: X.workspaceId, userId: X.userId } : { ...u, sessionId: k }), _(!1);
  }
  function N(k) {
    k.preventDefault();
    const X = { sessionId: u.sessionId.trim(), workspaceId: u.workspaceId.trim(), userId: u.userId.trim() };
    if (Object.values(X).some((W) => W !== "" && !w2.test(W))) {
      _(!0);
      return;
    }
    _(!1), o((W) => ({ ...W, page: 1, sessionId: X.sessionId || void 0, workspaceId: X.workspaceId || void 0, userId: X.userId || void 0 }));
  }
  function M() {
    f(Vf), _(!1), o((k) => ({ page: 1, pageSize: k.pageSize, sort: k.sort, direction: k.direction }));
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("sessionTitle"),
          description: l.text("sessionDescription"),
          help: l.text("sessionBoundary"),
          scope: l.text("sessionBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs(de, { onClick: () => x((k) => k + 1), disabled: p.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar pc-session-toolbar", "aria-label": l.text("sessionFilters"), onSubmit: N, children: [
        /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("sessionId") }),
            /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("sessionId"),
              value: u.sessionId,
              custom: !0,
              options: R.map((k) => ({ value: k.sessionId, label: k.sessionId, detail: k.workspaceId + " · " + k.userId })),
              onPick: D
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("workspaceId") }),
            /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("workspaceId"),
              value: u.workspaceId,
              parent: u.userId,
              custom: !0,
              load: j ? (k) => yw(n, k, u.userId) : void 0,
              options: j ? void 0 : cc(R.filter((k) => !u.userId || k.userId === u.userId).map((k) => k.workspaceId)),
              onPick: (k) => {
                _(!1), k !== u.workspaceId && f({ ...u, workspaceId: k, sessionId: "" });
              }
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("userId") }),
            (G = n.choices) != null && G.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("userId"),
              value: u.userId,
              load: n.choices.members,
              custom: !0,
              placeholder: l.text("filterUserPlaceholder"),
              onPick: A
            } }) : /* @__PURE__ */ d.jsx(gt, { value: u.userId, maxLength: 191, autoComplete: "off", onChange: (k) => A(k.target.value), placeholder: l.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("sortBy") }),
            /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (k) => o((X) => ({ ...X, page: 1, sort: k.target.value })), children: [
              /* @__PURE__ */ d.jsx(J, { value: "last_observed_at", children: l.text("lastObserved") }),
              /* @__PURE__ */ d.jsx(J, { value: "first_observed_at", children: l.text("firstObserved") }),
              /* @__PURE__ */ d.jsx(J, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("direction") }),
            /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (k) => o((X) => ({ ...X, page: 1, direction: k.target.value })), children: [
              /* @__PURE__ */ d.jsx(J, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ d.jsx(J, { value: "asc", children: l.text("ascending") })
            ] })
          ] })
        ] }),
        y ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: l.text("sessionFilterInvalid") }) : null,
        /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
          /* @__PURE__ */ d.jsx("praxis-tip", { label: l.text("sessionFilters"), text: l.text("sessionExactFilterHelp") }),
          /* @__PURE__ */ d.jsx(de, { type: "button", onClick: M, children: l.text("reset") }),
          /* @__PURE__ */ d.jsxs(de, { type: "submit", variant: "primary", children: [
            /* @__PURE__ */ d.jsx(Dw, { "aria-hidden": "true", size: 15 }),
            l.text("applyFilters")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(E2, { state: p, table: w, t: l, retry: () => x((k) => k + 1), select: (k) => v((X) => X === k ? void 0 : k) }),
      /* @__PURE__ */ d.jsx(j2, { state: p, query: r, setQuery: o, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(Zt, { open: !!h, onOpenChange: (k) => {
      k || v(void 0);
    }, children: h ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("sessionDetails"), description: l.text("sessionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: l.text("sessionFacts") }),
      /* @__PURE__ */ d.jsx("dl", { children: [
        [l.text("sessionId"), h.sessionId],
        [l.text("workspaceId"), h.workspaceId],
        [l.text("userId"), h.userId],
        [l.text("firstObserved"), l.dateTime(h.firstObservedAtMilliseconds)],
        [l.text("lastObserved"), l.dateTime(h.lastObservedAtMilliseconds)]
      ].map(([k, X]) => /* @__PURE__ */ d.jsxs("div", { children: [
        /* @__PURE__ */ d.jsx("dt", { children: k }),
        /* @__PURE__ */ d.jsx("dd", { children: X })
      ] }, k)) })
    ] }) }) : null })
  ] });
}
function E2({ state: n, table: l, t: r, retry: o, select: u }) {
  if (n.loading && !n.value) return /* @__PURE__ */ d.jsx("div", { className: "pc-state", "aria-live": "polite", children: r.text("loadingSessions") });
  if (n.error && !n.value) return /* @__PURE__ */ d.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ d.jsx("strong", { children: D2(n.error, r) }),
    /* @__PURE__ */ d.jsx(de, { onClick: o, children: r.text("retry") })
  ] });
  const f = l.getRowModel().rows;
  return /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    n.error ? /* @__PURE__ */ d.jsx("p", { className: "pc-stale", role: "status", children: r.text("stale") }) : null,
    f.length === 0 ? /* @__PURE__ */ d.jsx(Za, { children: r.text("emptySessions") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: l.getHeaderGroups().map((p) => /* @__PURE__ */ d.jsx("tr", { children: p.headers.map((g) => /* @__PURE__ */ d.jsx("th", { children: wn(g.column.columnDef.header, g.getContext()) }, g.id)) }, p.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: f.map((p) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => u(p.original), onKeyDown: (g) => {
          g.key === "Enter" && u(p.original);
        }, children: p.getVisibleCells().map((g) => /* @__PURE__ */ d.jsx("td", { children: wn(g.column.columnDef.cell, g.getContext()) }, g.id)) }, p.original.sessionId)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: f.map((p) => /* @__PURE__ */ d.jsxs(de, { variant: "ghost", type: "button", onClick: () => u(p.original), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx("strong", { children: p.original.sessionId }),
          /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ d.jsxs("span", { children: [
          p.original.workspaceId,
          " · ",
          p.original.userId
        ] }),
        /* @__PURE__ */ d.jsx("small", { children: r.dateTime(p.original.lastObservedAtMilliseconds) })
      ] }, p.original.sessionId)) })
    ] })
  ] });
}
function j2({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const u = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(u / l.pageSize)), p = u === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(u, l.page * l.pageSize);
  return !u && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(u) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
          /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(de, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function D2(n, l) {
  return n.status === 403 ? l.text("sessionForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("sessionLoadFailed");
}
const cS = ["external_coding_agent", "runtime_tool"], uS = ["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"], dS = ["allow", "require_approval", "deny"], Ty = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
function T2({ host: n }) {
  const l = b.useMemo(() => nr(n.locale), [n.locale]), [r, o] = b.useState(0), [u, f] = b.useState({ loading: !0 }), [p, g] = b.useState(!1), [h, v] = b.useState(), [S, x] = b.useState(!1), y = n.hasCapability(RC);
  b.useEffect(() => {
    const E = new AbortController();
    return f((w) => ({ ...w, loading: !0, error: void 0 })), UC(n, E.signal).then(
      (w) => f({ loading: !1, value: w }),
      (w) => {
        E.signal.aborted || f((R) => ({ ...R, loading: !1, value: P2(w) ? R.value : void 0, error: ig(w) }));
      }
    ), () => E.abort();
  }, [r, n]);
  function _(E) {
    f({ loading: !1, value: E }), g(!1), x(!0);
  }
  return /* @__PURE__ */ d.jsxs("main", { className: "pc-page pc-policy-page", children: [
    /* @__PURE__ */ d.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ d.jsx(
        Qa,
        {
          title: l.text("toolPolicyTitle"),
          description: l.text("toolPolicyDescription"),
          help: l.text("minimumRiskBoundary"),
          scope: l.text("minimumRiskBoundaryDescription")
        }
      ),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-page__actions", children: [
        /* @__PURE__ */ d.jsxs(de, { onClick: () => o((E) => E + 1), disabled: u.loading, children: [
          /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
          l.text("refresh")
        ] }),
        y ? /* @__PURE__ */ d.jsx(de, { variant: "primary", disabled: !u.value || u.loading, onClick: () => {
          x(!1), g(!0);
        }, children: l.text("editPolicy") }) : null
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("div", { className: "pc-success", role: "status", children: l.text("policySaved") }) : null,
    /* @__PURE__ */ d.jsx(A2, { state: u, t: l, retry: () => o((E) => E + 1), select: (E) => v((w) => w === E ? void 0 : E), canManage: y, edit: () => {
      x(!1), g(!0);
    } }),
    /* @__PURE__ */ d.jsx(N2, { host: n, policy: u.value, open: p, t: l, onOpenChange: g, onSaved: _, onReload: () => {
      g(!1), o((E) => E + 1);
    } }),
    /* @__PURE__ */ d.jsx(z2, { rule: h, t: l, close: () => v(void 0) })
  ] });
}
function A2({ state: n, t: l, retry: r, select: o, canManage: u, edit: f }) {
  if (n.loading && !n.value) return /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: l.text("loadingToolPolicy") }) });
  if (n.error && !n.value) return /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    L2(n.error, l),
    n.error.status === 403 ? null : /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: r, children: l.text("retry") })
  ] }) });
  const p = n.value;
  return p ? /* @__PURE__ */ d.jsxs("section", { className: "pc-policy-workspace", children: [
    n.error ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      l.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(de, { variant: "ghost", onClick: r, children: l.text("retry") })
    ] }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-summary", "aria-label": l.text("effectivePolicy"), children: [
      /* @__PURE__ */ d.jsx(to, { label: l.text("defaultAction"), value: /* @__PURE__ */ d.jsx(pp, { value: p.defaultAction, t: l }) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("ruleCount"), value: l.number(p.rules.length) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("updatedBy"), value: /* @__PURE__ */ d.jsx("code", { children: p.updatedBy }) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("updated"), value: l.dateTime(p.updatedAtMilliseconds) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("revision"), value: /* @__PURE__ */ d.jsx("code", { children: p.revision }), wide: !0 })
    ] }),
    /* @__PURE__ */ d.jsx(O2, { rules: p.rules, t: l, select: o, canManage: u, edit: f })
  ] }) : null;
}
function to({ label: n, value: l, wide: r = !1 }) {
  return /* @__PURE__ */ d.jsxs("div", { className: r ? "pc-policy-summary__wide" : "", children: [
    /* @__PURE__ */ d.jsx("dt", { children: n }),
    /* @__PURE__ */ d.jsx("dd", { children: l })
  ] });
}
function O2({ rules: n, t: l, select: r, canManage: o, edit: u }) {
  const f = b.useMemo(() => [
    { id: "rule", header: l.text("ruleId"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx("code", { children: R.original.ruleId }) },
    { id: "origin", header: l.text("origin"), cell: ({ row: R }) => l.text(R.original.origin) },
    { id: "capability", header: l.text("capability"), cell: ({ row: R }) => l.text(R.original.capability) },
    { id: "provider", header: l.text("providerScope"), cell: ({ row: R }) => R.original.provider ? /* @__PURE__ */ d.jsx("code", { children: R.original.provider }) : l.text("allProviders") },
    { id: "action", header: l.text("policyAction"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx(pp, { value: R.original.action, t: l }) },
    { id: "actions", header: l.text("actions"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx(eg, { moreLabel: l.text("moreActions"), actions: [
      ...o ? [{ key: "edit", label: l.text("edit"), onClick: u }] : []
    ] }) }
  ], [o, u, r, l]), [p, g] = b.useState(1), [h, v] = b.useState(20), S = Math.max(1, Math.ceil(n.length / h)), x = Math.min(p, S), y = b.useMemo(() => n.slice((x - 1) * h, x * h), [n, x, h]), _ = n.length === 0 ? 0 : (x - 1) * h + 1, E = Math.min(n.length, x * h), w = Ja({ data: y, columns: f, getCoreRowModel: Ka() });
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-rules", children: [
    /* @__PURE__ */ d.jsxs("header", { children: [
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("h2", { children: l.text("rules") }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: l.text("rules"), text: l.text("rulePrecedence") })
      ] }),
      /* @__PURE__ */ d.jsx("span", { children: l.text("ruleTotal", { total: l.number(n.length) }) })
    ] }),
    n.length === 0 ? /* @__PURE__ */ d.jsx(Za, { children: l.text("emptyRules") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table pc-policy-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: w.getHeaderGroups().map((R) => /* @__PURE__ */ d.jsx("tr", { children: R.headers.map((j) => /* @__PURE__ */ d.jsx("th", { children: wn(j.column.columnDef.header, j.getContext()) }, j.id)) }, R.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: w.getRowModel().rows.map((R) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => r(R.original), onKeyDown: (j) => {
          (j.key === "Enter" || j.key === " ") && (j.preventDefault(), r(R.original));
        }, children: R.getVisibleCells().map((j) => /* @__PURE__ */ d.jsx("td", { children: wn(j.column.columnDef.cell, j.getContext()) }, j.id)) }, R.original.ruleId)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: y.map((R) => /* @__PURE__ */ d.jsxs(de, { variant: "ghost", onClick: () => r(R), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(pp, { value: R.action, t: l }),
          /* @__PURE__ */ d.jsx("strong", { children: R.ruleId }),
          /* @__PURE__ */ d.jsx(Ri, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ d.jsxs("span", { children: [
          l.text(R.origin),
          " · ",
          l.text(R.capability)
        ] }),
        /* @__PURE__ */ d.jsx("small", { children: R.provider ?? l.text("allProviders") })
      ] }, R.ruleId)) }),
      /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
        /* @__PURE__ */ d.jsx("span", { children: l.text("pageSummary", { start: l.number(_), end: l.number(E), total: l.number(n.length) }) }),
        /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("rowsPerPage") }),
            /* @__PURE__ */ d.jsxs(He, { value: h, onChange: (R) => {
              v(Number(R.target.value)), g(1);
            }, children: [
              /* @__PURE__ */ d.jsx(J, { value: "10", children: "10" }),
              /* @__PURE__ */ d.jsx(J, { value: "20", children: "20" }),
              /* @__PURE__ */ d.jsx(J, { value: "25", children: "25" }),
              /* @__PURE__ */ d.jsx(J, { value: "50", children: "50" }),
              /* @__PURE__ */ d.jsx(J, { value: "100", children: "100" })
            ] })
          ] }),
          /* @__PURE__ */ d.jsx(de, { disabled: x <= 1, onClick: () => g((R) => Math.max(1, R - 1)), children: l.text("previous") }),
          /* @__PURE__ */ d.jsx("span", { children: l.text("pageNumber", { page: x, pages: S }) }),
          /* @__PURE__ */ d.jsx(de, { disabled: x >= S, onClick: () => g((R) => Math.min(S, R + 1)), children: l.text("next") })
        ] })
      ] })
    ] })
  ] });
}
function N2({ host: n, policy: l, open: r, t: o, onOpenChange: u, onSaved: f, onReload: p }) {
  const [g, h] = b.useState({ defaultAction: "require_approval", rules: [] }), [v, S] = b.useState(!1), [x, y] = b.useState();
  b.useEffect(() => {
    r && l && (h({ defaultAction: l.defaultAction, rules: l.rules.map((A) => ({ ...A })) }), y(void 0));
  }, [r, l]);
  const _ = B2(g);
  if (!l) return null;
  const E = l.revision;
  function w() {
    h((A) => ({ ...A, rules: [...A.rules, { ruleId: H2(A.rules), origin: "runtime_tool", capability: "workspace_read", action: "require_approval" }] }));
  }
  function R(A, D) {
    h((N) => ({ ...N, rules: N.rules.map((M, H) => H === A ? { ...M, ...D } : M) }));
  }
  async function j(A) {
    if (A.preventDefault(), !(!_ || v)) {
      S(!0), y(void 0);
      try {
        f(await kC(n, E, g, VC()));
      } catch (D) {
        y(ig(D));
      } finally {
        S(!1);
      }
    }
  }
  return /* @__PURE__ */ d.jsx(Zt, { open: r, onOpenChange: (A) => {
    v || u(A);
  }, children: /* @__PURE__ */ d.jsx(mo, { title: o.text("editPolicyTitle"), description: o.text("editPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-policy-form", onSubmit: (A) => void j(A), children: [
    /* @__PURE__ */ d.jsx($e, { label: o.text("defaultAction"), help: o.text("defaultActionHelp"), htmlFor: "tool-policy-default", children: /* @__PURE__ */ d.jsxs(He, { id: "tool-policy-default", value: g.defaultAction, onChange: (A) => h((D) => ({ ...D, defaultAction: A.target.value })), children: [
      /* @__PURE__ */ d.jsx(J, { value: "require_approval", children: o.text("require_approval") }),
      /* @__PURE__ */ d.jsx(J, { value: "deny", children: o.text("deny") })
    ] }) }),
    /* @__PURE__ */ d.jsx("datalist", { id: "pc-tool-providers", children: [...new Set(l.rules.map((A) => A.provider))].filter(Boolean).map((A) => /* @__PURE__ */ d.jsx("option", { value: A }, A)) }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-policy-editor", "aria-labelledby": "tool-policy-rules-title", children: [
      /* @__PURE__ */ d.jsxs("header", { children: [
        /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
          /* @__PURE__ */ d.jsx("h3", { id: "tool-policy-rules-title", children: o.text("rules") }),
          /* @__PURE__ */ d.jsx("praxis-tip", { label: o.text("rules"), text: o.text("ruleEditorHelp") })
        ] }),
        /* @__PURE__ */ d.jsxs(de, { type: "button", disabled: g.rules.length >= 256, onClick: w, children: [
          /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
          o.text("addRule")
        ] })
      ] }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-policy-editor__list", children: g.rules.length === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-policy-editor__empty", children: o.text("noCustomRules") }) : g.rules.map((A, D) => /* @__PURE__ */ d.jsx(M2, { rule: A, index: D, t: o, update: (N) => R(D, N), remove: () => h((N) => ({ ...N, rules: N.rules.filter((M, H) => H !== D) })) }, `${D}-${A.ruleId}`)) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ d.jsx(lb, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("minimumRiskWarning") })
    ] }),
    _ ? null : /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: o.text("invalidPolicyForm") }),
    x ? /* @__PURE__ */ d.jsx(I2, { error: x, t: o, onReload: p }) : null,
    /* @__PURE__ */ d.jsxs("footer", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(de, { type: "button", disabled: v, onClick: () => u(!1), children: o.text("cancel") }),
      /* @__PURE__ */ d.jsx(de, { type: "submit", variant: "primary", disabled: !_ || v, children: v ? o.text("savingPolicy") : o.text("savePolicy") })
    ] })
  ] }) }) });
}
function M2({ rule: n, index: l, t: r, update: o, remove: u }) {
  const f = `tool-policy-rule-${l}`;
  return /* @__PURE__ */ d.jsxs("fieldset", { className: "pc-rule-editor", children: [
    /* @__PURE__ */ d.jsx("legend", { children: r.text("ruleNumber", { number: l + 1 }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("ruleId"), htmlFor: `${f}-id`, children: /* @__PURE__ */ d.jsx(gt, { id: `${f}-id`, value: n.ruleId, maxLength: 191, onChange: (p) => o({ ruleId: p.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("origin"), htmlFor: `${f}-origin`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-origin`, value: n.origin, onChange: (p) => o({ origin: p.target.value }), children: cS.map((p) => /* @__PURE__ */ d.jsx(J, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("capability"), htmlFor: `${f}-capability`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-capability`, value: n.capability, onChange: (p) => o({ capability: p.target.value }), children: uS.map((p) => /* @__PURE__ */ d.jsx(J, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("providerScope"), help: r.text("providerScopeHelp"), htmlFor: `${f}-provider`, children: /* @__PURE__ */ d.jsx(gt, { list: "pc-tool-providers", id: `${f}-provider`, value: n.provider ?? "", maxLength: 191, placeholder: r.text("allProviders"), onChange: (p) => o({ provider: p.target.value || void 0 }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("policyAction"), htmlFor: `${f}-action`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-action`, value: n.action, onChange: (p) => o({ action: p.target.value }), children: dS.map((p) => /* @__PURE__ */ d.jsx(J, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsxs(de, { type: "button", variant: "ghost", "aria-label": r.text("removeRule", { id: n.ruleId || String(l + 1) }), onClick: u, children: [
      /* @__PURE__ */ d.jsx(Tw, { "aria-hidden": "true", size: 15 }),
      r.text("remove")
    ] })
  ] });
}
function z2({ rule: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Zt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: l.text("ruleDetails"), description: n.ruleId, closeLabel: l.text("close"), children: [
    /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: l.text("matchingFacts") }),
      /* @__PURE__ */ d.jsxs("dl", { children: [
        /* @__PURE__ */ d.jsx(nc, { label: l.text("origin"), value: l.text(n.origin) }),
        /* @__PURE__ */ d.jsx(nc, { label: l.text("capability"), value: l.text(n.capability) }),
        /* @__PURE__ */ d.jsx(nc, { label: l.text("providerScope"), value: n.provider ?? l.text("allProviders") }),
        /* @__PURE__ */ d.jsx(nc, { label: l.text("policyAction"), value: l.text(n.action) })
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ d.jsx(lb, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ d.jsx("span", { children: l.text("ruleDetailWarning") })
    ] })
  ] }) : null });
}
function nc({ label: n, value: l }) {
  return /* @__PURE__ */ d.jsxs("div", { children: [
    /* @__PURE__ */ d.jsx("dt", { children: n }),
    /* @__PURE__ */ d.jsx("dd", { children: l })
  ] });
}
function pp({ value: n, t: l }) {
  const r = n === "deny" ? "danger" : n === "require_approval" ? "warning" : "success";
  return /* @__PURE__ */ d.jsx(Di, { tone: r, children: l.text(n) });
}
function I2({ error: n, t: l, onReload: r }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-inline-error", role: "alert", children: [
    /* @__PURE__ */ d.jsx("span", { children: n.status === 409 ? l.text("policyConflict") : n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("savePolicyFailed") }),
    n.status === 409 ? /* @__PURE__ */ d.jsx(de, { type: "button", variant: "ghost", onClick: r, children: l.text("reloadPolicy") }) : null
  ] });
}
function B2(n) {
  if (!n || !["deny", "require_approval"].includes(n.defaultAction) || n.rules.length > 256) return !1;
  const l = /* @__PURE__ */ new Set();
  return n.rules.every((r) => {
    var f;
    const o = r.ruleId.trim(), u = (f = r.provider) == null ? void 0 : f.trim();
    return !Ty.test(o) || l.has(o) || u && !Ty.test(u) ? !1 : (l.add(o), cS.includes(r.origin) && uS.includes(r.capability) && dS.includes(r.action));
  });
}
function H2(n) {
  const l = new Set(n.map((r) => r.ruleId));
  for (let r = 1; r <= 257; r += 1) {
    const o = `rule-${r}`;
    if (!l.has(o)) return o;
  }
  return "rule-new";
}
function ig(n) {
  return n instanceof Se ? n : new Se(503, "request_failed");
}
function P2(n) {
  const l = ig(n);
  return l.status !== 401 && l.status !== 403;
}
function L2(n, l) {
  return n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("loadPolicyFailed");
}
const U2 = '/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane),:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane) *{box-sizing:border-box}:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane){--pc-canvas:var(--praxis-canvas,#f4f6fa);--pc-surface:#fff;--pc-subtle:var(--praxis-subtle,#f7f9fc);--pc-muted:#f1f3f7;--pc-text:var(--praxis-ink,#17243b);--pc-secondary:var(--praxis-secondary,#50617a);--pc-tertiary:var(--praxis-meta,#607089);--pc-border:var(--praxis-line,#dce3ed);--pc-border-strong:var(--praxis-input,#b9c5d6);--pc-action:var(--praxis-action,#2554ce);--pc-action-hover:var(--praxis-hover,#1b40a6);--pc-selection:var(--praxis-selection,#e9efff);--pc-focus:var(--praxis-focus,#3565df);--pc-success:var(--praxis-success,#087451);--pc-success-bg:#137a5014;--pc-warning:var(--praxis-warning,#935407);--pc-warning-bg:#f59e0b1a;--pc-danger:var(--praxis-danger,#b52c36);--pc-danger-bg:#b6362e14;color:var(--pc-text);font:14px/1.55 var(--praxis-font,-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans", "Microsoft YaHei", system-ui, sans-serif);font-feature-settings:"kern" 1,"tnum" 1}.pc-page{background:var(--pc-canvas);width:min(100%,1440px);min-height:100%;margin:0 auto;padding:28px 32px}.pc-page__header{justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:18px;display:flex}.pc-page__header h1{letter-spacing:-.012em;margin:0 0 4px;font-size:24px;font-weight:650;line-height:32px}.pc-page__header p{max-width:720px;color:var(--pc-secondary);margin:6px 0 0;font-size:14px;line-height:22px}.pc-page__actions{align-items:center;gap:8px;display:flex}.pc-intro{overflow-wrap:anywhere;min-width:0}.pc-workspace,.pc-policy-workspace{border:1px solid var(--praxis-line,#dce3ed);border-radius:var(--praxis-panel-radius,12px);background:var(--pc-surface);box-shadow:var(--praxis-panel-shadow,0 2px 4px #17243b08);overflow:hidden;container-type:inline-size}.pc-toolbar{border-bottom:1px solid var(--pc-border);flex-wrap:wrap;align-items:flex-end;gap:10px;padding:14px 16px;display:flex}.pc-filter-grid,.pc-toolbar__controls{display:contents}.pc-toolbar label{min-width:0;color:var(--pc-secondary);flex:126px;gap:4px;font-size:12px;font-weight:550;display:grid}.pc-toolbar .pc-input{min-width:0;font-size:13px;font-weight:450}.pc-toolbar__actions{flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto;display:flex}.pc-toolbar__actions:empty{display:none}.pc-toolbar__actions .pc-button{padding-inline:12px}.pc-scope-note{color:var(--pc-secondary);flex-basis:100%;font-size:12px}.pc-toolbar>.pc-inline-error,.pc-toolbar .pc-filter-error{flex:1 0 100%;order:2}@container (max-width:940px){.pc-toolbar{grid-template-columns:repeat(3,minmax(0,1fr));display:grid}.pc-toolbar__actions{grid-column-end:-1;justify-content:end}.pc-scope-note,.pc-toolbar>.pc-inline-error{grid-column:1/-1}}@container (max-width:620px){.pc-toolbar{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px}.pc-toolbar__actions{grid-column:1/-1;margin-left:0}.pc-toolbar__actions .pc-button{flex:auto}}.pc-filter-error{color:var(--pc-danger);background:var(--pc-danger-bg);border-radius:6px;grid-column:1/-1;margin:-6px 0 0;padding:7px 9px;font-size:12px}.pc-input[aria-invalid=true]{border-color:var(--pc-danger)}.pc-input{border:1px solid var(--pc-border-strong);border-radius:var(--praxis-control-radius,8px);width:100%;min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;outline:0;padding:8px 12px;font-size:14px;transition:border-color .15s,box-shadow .15s;box-shadow:0 1px 2px #17191c0a}.pc-input:hover:not(:disabled){border-color:#2457d659}.pc-select-trigger{text-align:left;cursor:pointer;justify-content:space-between;align-items:center;gap:6px;display:inline-flex}.pc-select-trigger:disabled{opacity:.55;cursor:not-allowed}.pc-select-trigger>span:first-child{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.pc-select-icon{color:var(--pc-secondary);flex:none;align-items:center;display:inline-flex}.pc-select-content{z-index:140;min-width:var(--radix-select-trigger-width);max-height:min(320px,var(--radix-select-content-available-height,320px));background:var(--pc-surface);border:1px solid #17191c1f;border-radius:12px;position:relative;overflow:hidden;box-shadow:0 14px 36px #17191c29}.pc-select-viewport{padding:4px}.pc-select-item{min-height:34px;color:var(--pc-text);cursor:pointer;-webkit-user-select:none;-moz-user-select:none;user-select:none;border-radius:8px;outline:0;align-items:center;padding:6px 28px 6px 10px;font-size:13px;line-height:1.35;display:flex;position:relative}.pc-select-item[data-highlighted]{background:var(--pc-selection);color:var(--pc-action)}.pc-select-item[data-state=checked]{color:var(--pc-action);font-weight:600}.pc-select-item[data-disabled]{opacity:.48;pointer-events:none}.pc-select-item-indicator{color:var(--pc-action);justify-content:center;align-items:center;display:inline-flex;position:absolute;right:8px}.pc-input:focus-visible,.pc-button:focus-visible,.pc-icon-button:focus-visible,.pc-table tbody tr:focus-visible,.pc-mobile-list button:focus-visible,.pc-checkbox__control:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-button{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;cursor:pointer;justify-content:center;align-items:center;gap:7px;padding:0 16px;font-size:14px;font-weight:600;transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s,transform .15s;display:inline-flex;box-shadow:0 1px 2px #17191c0d}.pc-button:hover:not(:disabled){color:var(--pc-action);background:#fff;border-color:#2457d659}.pc-button:disabled{opacity:.45;cursor:not-allowed}.pc-button--primary{border-color:var(--pc-action);color:#fff;background:var(--pc-action);box-shadow:0 1px 1px #1c3d9126,0 2px 4px #2554ce24}.pc-button--primary:hover:not(:disabled){border-color:var(--pc-action-hover);background:var(--pc-action-hover);color:#fff}.pc-button--ghost{min-height:32px;color:var(--pc-secondary);box-shadow:none;background:0 0;border-color:#0000;padding:0 10px}.pc-button--ghost:hover:not(:disabled){background:var(--pc-subtle);color:var(--pc-text);border-color:#0000}.pc-table-boundary{max-height:max(360px,100dvh - 380px);scroll-padding-top:44px;overflow:auto}.pc-table{border-collapse:collapse;width:100%}.pc-table th{z-index:1;border-bottom:1px solid var(--pc-border);height:40px;color:var(--pc-secondary);background:var(--praxis-subtle,#f7f9fc);letter-spacing:normal;text-align:left;white-space:nowrap;padding:0 12px;font-size:13px;font-weight:600;position:sticky;top:0}.pc-table td{overflow-wrap:anywhere;border-bottom:1px solid var(--pc-border);height:52px;color:var(--praxis-ink,#17243b);padding:7px 12px;font-size:13px;line-height:20px}.pc-table tbody tr{cursor:pointer;outline:0}.pc-table tbody tr:hover{background:#f7f9fc}.pc-table code,.pc-detail-section dd{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-primary-cell{gap:2px;min-width:150px;display:grid}.pc-primary-cell strong{color:var(--pc-text);font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:600}.pc-primary-cell small{color:var(--pc-tertiary);font-size:12px}.pc-badge{white-space:nowrap;border:1px solid #17191c1a;border-radius:9999px;align-items:center;gap:6px;min-height:24px;padding:2px 10px;font-size:12px;font-weight:600;display:inline-flex}.pc-badge:before{content:"";opacity:.7;background:currentColor;border-radius:9999px;width:6px;height:6px}.pc-badge--success{color:var(--pc-success);background:var(--pc-success-bg);border-color:#137a5033}.pc-badge--warning{color:var(--pc-warning);background:var(--pc-warning-bg);border-color:#a15c0838}.pc-badge--danger{color:var(--pc-danger);background:var(--pc-danger-bg);border-color:#b6362e38}.pc-badge--neutral{color:var(--pc-secondary);background:var(--pc-subtle);border-color:#17191c1a}.pc-state{min-height:178px;color:var(--pc-secondary);text-align:center;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:24px 16px;display:flex}.pc-state button,.pc-stale button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}.pc-stale{color:var(--pc-warning);background:var(--pc-warning-bg);border-bottom:1px solid #a15c0838;padding:8px 14px;font-size:12px}.pc-pagination{border-top:1px solid var(--pc-border);min-height:55px;color:var(--pc-tertiary);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;padding:8px 14px;font-size:12px;display:flex}.pc-pagination__controls{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.pc-pagination label{align-items:center;gap:7px;display:flex}.pc-pagination .pc-input{width:74px;min-height:34px}.pc-mobile-list{display:none}.pc-overlay{z-index:90;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);background:#17191c73;animation:.15s ease-out pc-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pc-dialog{z-index:100;overflow-wrap:anywhere;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:18px;outline:0;flex-direction:column;width:min(94vw,1040px);max-height:min(92dvh,920px);display:flex;position:fixed;top:50%;left:50%;overflow:hidden;transform:translate(-50%,-50%);box-shadow:0 28px 90px #17191c3d}.pc-dialog__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-dialog__header h2{letter-spacing:-.03em;margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-dialog__header p{max-width:760px;color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-dialog__body{overscroll-behavior:contain;flex:auto;min-height:0;padding:20px 24px;scroll-padding-block:12px 88px;overflow:auto}.pc-dialog__actions{z-index:2;border-top:1px solid var(--pc-border);background:#fff;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:2px -24px -20px;padding:14px 24px;display:flex;position:sticky;bottom:-20px}.pc-sheet{z-index:100;overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;width:min(94vw,560px);height:100dvh;display:flex;position:fixed;top:0;right:0;overflow:hidden;box-shadow:-18px 0 48px #17191c2e}.pc-sheet__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-sheet__header h2{margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-sheet__header p{color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-icon-button{border-radius:var(--praxis-control-radius,8px);width:36px;height:36px;color:var(--pc-secondary);cursor:pointer;background:0 0;border:1px solid #0000;flex:none;justify-content:center;align-items:center;display:inline-flex}.pc-icon-button:hover{border-color:var(--pc-border);background:var(--pc-subtle);color:var(--pc-text)}.pc-sheet__body{overscroll-behavior:contain;flex:auto;align-content:start;gap:24px;min-height:0;padding:20px 24px 32px;display:grid;overflow-y:auto}.pc-detail-section h2{margin:0 0 9px;font-size:13px}.pc-detail-section dl{border:1px solid var(--pc-border);border-radius:8px;grid-template-columns:1fr 1fr;margin:0;display:grid}.pc-detail-section dl div{border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border);min-width:0;padding:10px 12px}.pc-detail-section dl div:nth-child(2n){border-right:0}.pc-detail-section dl div:nth-last-child(-n+2){border-bottom:0}.pc-detail-section dl div:only-child{border:0}.pc-detail-section dt{color:var(--pc-tertiary);letter-spacing:.035em;text-transform:uppercase;margin-bottom:3px;font-size:12px;font-weight:650}.pc-detail-section dd{color:var(--pc-text);margin:0}.pc-related__heading{justify-content:space-between;align-items:center;gap:12px;display:flex}.pc-related__heading span{color:var(--pc-tertiary);font-size:12px}.pc-related__state{border:1px solid var(--pc-border);color:var(--pc-secondary);text-align:center;border-radius:8px;margin:0;padding:18px 12px}.pc-related__state button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:650;text-decoration:underline}.pc-related__list{gap:7px;display:grid}.pc-related__list article{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;gap:4px;padding:10px 12px;display:grid}.pc-related__list article>div{justify-content:space-between;align-items:center;gap:10px;display:flex}.pc-related__list strong,.pc-related__list span{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-related__list span{color:var(--pc-tertiary)}.pc-success{color:var(--pc-success);background:var(--pc-success-bg);border:1px solid #b9e1cd;border-radius:7px;margin:-3px 0 14px;padding:9px 12px;font-size:12px}.pc-policy-summary{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);grid-template-columns:repeat(4,minmax(125px,1fr));margin:0;display:grid}.pc-policy-summary>div{border-right:1px solid var(--pc-border);min-width:0;padding:13px 15px}.pc-policy-summary>div:nth-child(4){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-top:1px solid var(--pc-border);border-right:0;grid-column:1/-1}.pc-policy-summary dt{color:var(--pc-tertiary);letter-spacing:.025em;text-transform:uppercase;margin-bottom:4px;font-size:12px;font-weight:700}.pc-policy-summary .pc-badge{white-space:normal;max-width:100%}.pc-policy-summary dd{overflow-wrap:anywhere;min-height:24px;color:var(--pc-text);margin:0;font-weight:600}.pc-policy-summary code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:550}.pc-policy-rules>header{border-bottom:1px solid var(--pc-border);justify-content:space-between;align-items:flex-start;gap:18px;padding:15px;display:flex}.pc-policy-rules>header h2{margin:0;font-size:15px}.pc-policy-rules>header p{max-width:760px;color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-rules>header>span{color:var(--pc-tertiary);flex:none;font-size:12px}.pc-policy-table{min-width:820px}.pc-policy-table td{height:53px}.pc-policy-table code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-policy-form{gap:18px;display:grid}.pc-field{align-content:start;gap:5px;min-width:0;display:grid}.pc-field label{color:var(--pc-secondary);font-size:12px;font-weight:650}.pc-field>p{color:var(--pc-tertiary);margin:0;font-size:12px}.pc-field>p[role=alert]{color:var(--pc-danger)}.pc-policy-form>.pc-field{max-width:360px}.pc-repository-form{grid-template-columns:1fr 1fr;gap:18px 20px;display:grid}.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1/-1}.pc-form-note{border:1px solid var(--pc-border);min-height:64px;color:var(--pc-secondary);background:var(--pc-subtle);border-radius:7px;align-items:center;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-checkbox{border:1px solid var(--pc-border);color:var(--pc-text);border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:9px;padding:10px 12px;display:grid}.pc-checkbox label{cursor:pointer}.pc-checkbox__control{border:1px solid var(--pc-border-strong);color:#fff;background:var(--pc-surface);cursor:pointer;border-radius:4px;flex:none;justify-content:center;align-items:center;width:16px;height:16px;margin:0;padding:0;display:inline-flex}.pc-checkbox__control[data-state=checked]{border-color:var(--pc-action);background:var(--pc-action)}.pc-checkbox__control:disabled{opacity:.48;cursor:not-allowed}.pc-checkbox__indicator{justify-content:center;align-items:center;display:inline-flex}.pc-checkbox strong{font-size:12px}.pc-form-section{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;align-content:start;gap:12px;padding:14px;display:grid}.pc-form-section h2{margin:0 0 2px;font-size:13px}.pc-form-summary{color:#2e5188;background:#f5f8fe;border:1px solid #dbe4f4;border-radius:7px;gap:3px;padding:11px 12px;display:grid}.pc-form-summary strong{font-size:12px}.pc-form-summary span{color:#597097;font-size:12px}.pc-policy-editor{border:1px solid var(--pc-border);border-radius:9px;overflow:hidden}.pc-policy-editor>header{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);justify-content:space-between;align-items:flex-start;gap:15px;padding:12px 14px;display:flex}.pc-policy-editor h3{margin:0;font-size:14px}.pc-policy-editor header p{color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-editor__list{display:grid}.pc-policy-editor__empty{color:var(--pc-secondary);text-align:center;margin:0;padding:30px 16px}.pc-rule-editor{border:0;border-bottom:1px solid var(--pc-border);grid-template-columns:1.05fr 1fr 1.25fr 1fr 1fr auto;align-items:end;gap:10px;min-width:0;margin:0;padding:14px;display:grid}.pc-rule-editor:last-child{border-bottom:0}.pc-rule-editor legend{color:var(--pc-tertiary);text-transform:uppercase;grid-column:1/-1;padding:0;font-size:12px;font-weight:700}.pc-rule-editor .pc-button--ghost{color:var(--pc-danger);margin-bottom:3px}.pc-policy-warning{color:var(--pc-warning);background:var(--pc-warning-bg);border:1px solid #f1d49f;border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px;font-size:12px;display:grid}.pc-policy-warning svg{margin-top:1px}.pc-inline-error{color:var(--pc-danger);background:var(--pc-danger-bg);border:1px solid #ebc2bf;border-radius:7px;justify-content:space-between;align-items:center;gap:12px;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-inline-error .pc-button{min-height:auto;color:inherit;padding:0;text-decoration:underline}@keyframes pc-fade-in{0%{opacity:0}to{opacity:1}}@media(max-width:1160px){.pc-rule-editor{grid-template-columns:repeat(2,minmax(0,1fr))}.pc-rule-editor legend{grid-column:1/-1}.pc-rule-editor>.pc-button{justify-self:start}}@media(max-width:900px){.pc-page{padding:18px}.pc-page__header{gap:12px;margin-bottom:14px}.pc-page__header h1{font-size:22px}.pc-button,.pc-input{min-height:44px}.pc-table-boundary{display:none}.pc-mobile-list{grid-template-columns:minmax(0,1fr);display:grid}.pc-mobile-list>button{border:0;border-bottom:1px solid var(--pc-border);color:var(--pc-text);background:var(--pc-surface);font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal;border-radius:0;grid-template-columns:minmax(0,1fr);gap:6px;padding:14px;display:grid}.pc-mobile-list>button:last-child{border-bottom:0}.pc-mobile-list>button:hover{background:var(--pc-subtle)}.pc-mobile-list>button>div{align-items:center;gap:8px;display:flex}.pc-mobile-list strong{flex:1;min-width:0;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-mobile-list>button>span,.pc-mobile-list small{color:var(--pc-secondary);font-size:12px}.pc-policy-summary{grid-template-columns:1fr 1fr}.pc-policy-summary>div,.pc-policy-summary>div:nth-child(4){border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border)}.pc-policy-summary>div:nth-child(2n){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-bottom:0;border-right:0}.pc-policy-rules .pc-mobile-list{display:grid}.pc-dialog{width:min(96vw,760px)}.pc-pagination{flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px}.pc-pagination__controls{flex-wrap:wrap;justify-content:flex-end;width:100%}}@media(max-width:620px){.pc-page__header{flex-wrap:wrap;align-items:start}.pc-intro{flex:180px}.pc-page__header p{font-size:13px}.pc-page__header>.pc-button{align-self:flex-start}.pc-page__actions{flex-wrap:wrap;align-items:center}.pc-page{padding:14px}.pc-sheet{width:100vw}.pc-dialog{border-radius:0;width:100vw;max-height:100dvh}.pc-dialog__header,.pc-dialog__body{padding:16px}.pc-dialog__actions{padding:12px 16px calc(12px + env(safe-area-inset-bottom));margin:0 -16px -16px;bottom:-16px}.pc-detail-section dl{grid-template-columns:1fr}.pc-detail-section dl div,.pc-detail-section dl div:nth-child(2n),.pc-detail-section dl div:nth-last-child(-n+2){border-right:0;border-bottom:1px solid var(--pc-border)}.pc-detail-section dl div:last-child{border-bottom:0}.pc-pagination__controls{gap:6px}.pc-pagination__controls .pc-button{padding:0 9px}.pc-policy-summary{overflow-wrap:anywhere}.pc-policy-summary>div{padding:12px}.pc-policy-editor>header{flex-direction:column;align-items:stretch}.pc-rule-editor,.pc-repository-form{grid-template-columns:1fr}.pc-rule-editor legend,.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1}.pc-inline-error{flex-direction:column;align-items:flex-start}}@media(prefers-reduced-motion:reduce){.pc-overlay{animation:none}}@media(min-width:901px)and (max-width:1200px){.pc-page{padding:22px 18px}.pc-table td,.pc-table th{white-space:normal;padding-inline:7px;font-size:12px}.pc-table .pc-badge{padding-inline:6px}.pc-primary-cell{min-width:110px}}.pc-empty{flex-direction:column;gap:12px;min-height:194px;padding:32px 20px}.pc-empty svg{box-sizing:content-box;background:var(--pc-subtle);border-radius:50%;padding:10px}.pc-empty p{text-wrap:pretty;max-width:38em;margin:0;font-size:14px;line-height:1.65}.pc-scope-note{margin:0;line-height:20px}.pc-filter-grid label>span{color:var(--pc-secondary);font-size:13px;font-weight:500}.pc-table tbody tr:focus-within{background:var(--pc-selection)}.pc-table tbody tr:focus-visible{outline-offset:-2px}.pc-primary-cell strong{font-size:13px;font-weight:600}.pc-table code,.pc-primary-cell{overflow-wrap:anywhere}.pc-policy-summary dt{font-size:13px}.pc-policy-summary dd{font-size:14px}.pc-policy-rules>header{padding-block:20px}.pc-row-actions{white-space:nowrap;align-items:center;gap:4px;display:inline-flex}.pc-row-action{white-space:nowrap;min-width:0;min-height:28px;color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;justify-content:center;align-items:center;gap:4px;padding:4px 8px;font-size:12.5px;font-weight:550;line-height:1.2;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-row-action:hover:not(:disabled){background:var(--pc-selection);border-color:#2554ce2e}.pc-row-action:disabled{opacity:.45;cursor:not-allowed}.pc-row-action:focus-visible,.pc-row-actions__item:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-row-action--danger{color:var(--pc-danger)}.pc-row-action--danger:hover:not(:disabled){background:var(--pc-danger-bg);border-color:#b6362e38}.pc-row-action--more{color:var(--pc-secondary);padding:4px 6px}.pc-row-action--more:hover:not(:disabled){background:var(--pc-subtle);border-color:var(--pc-border);color:var(--pc-text)}.pc-row-actions__menu{z-index:150;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:10px;gap:2px;min-width:148px;padding:4px;display:grid;position:fixed;box-shadow:0 12px 32px #17191c29}.pc-row-actions__item{width:100%;min-height:32px;color:var(--pc-text);font:inherit;text-align:left;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:7px;align-items:center;padding:6px 10px;font-size:13px;transition:background-color .15s,color .15s;display:flex}.pc-row-actions__item:hover:not(:disabled){background:var(--pc-selection);color:var(--pc-action)}.pc-row-actions__item:disabled{opacity:.45;cursor:not-allowed}.pc-row-actions__item--danger{color:var(--pc-danger)}.pc-row-actions__item--danger:hover:not(:disabled){background:var(--pc-danger-bg);color:var(--pc-danger)}.pc-inspector-pane{z-index:60;top:var(--praxis-topbar-height,0px);width:min(94vw,var(--praxis-inspector-width,460px));overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;display:flex;position:fixed;bottom:0;right:0;overflow:hidden;box-shadow:-10px 0 32px #17191c1f}.praxis-inspector-resizer{z-index:2;cursor:col-resize;background:0 0;width:6px;transition:background-color .15s;position:absolute;top:0;bottom:0;left:0}.praxis-inspector-resizer:hover{background:#2554ce3d}.pc-inspector-collapse{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:32px;color:var(--pc-secondary);background:var(--pc-surface);font:inherit;white-space:nowrap;cursor:pointer;flex:none;align-items:center;gap:5px;padding:4px 10px;font-size:12.5px;font-weight:550;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-inspector-collapse:hover{background:var(--pc-subtle);color:var(--pc-text);border-color:#2457d659}.pc-inspector-collapse:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}', gp = "praxis-control-module-v0.5.7";
let Ff = 0;
function k2(n, l) {
  return ir(n, l, hp, /* @__PURE__ */ d.jsx(NT, { host: l }));
}
function V2(n, l) {
  return ir(n, l, "code.tool_policy.read", /* @__PURE__ */ d.jsx(T2, { host: l }));
}
function F2(n, l) {
  return ir(n, l, Ny, /* @__PURE__ */ d.jsx(p2, { host: l }));
}
function G2(n, l) {
  return ir(n, l, yC, /* @__PURE__ */ d.jsx(VT, { host: l }));
}
function q2(n, l) {
  return ir(n, l, _C, /* @__PURE__ */ d.jsx(t2, { host: l }));
}
function Y2(n, l) {
  return ir(n, l, wC, /* @__PURE__ */ d.jsx(R2, { host: l }));
}
function ir(n, l, r, o) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Control mount container is invalid");
  if (EC(l), !l.hasCapability(r)) throw new TypeError("Praxis Control capability is missing");
  $2(), Ff += 1;
  const u = xC.createRoot(n);
  u.render(o);
  let f = !0;
  return { unmount() {
    var p;
    f && (f = !1, u.unmount(), Ff -= 1, Ff === 0 && ((p = document.querySelector(`style[data-praxis-module="${gp}"]`)) == null || p.remove()));
  } };
}
function $2() {
  if (document.querySelector(`style[data-praxis-module="${gp}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = gp, n.textContent = U2, document.head.append(n);
}
var Ay;
(Ay = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || Ay.register({ moduleKey: "praxis-control", ownerService: "praxis-control", version: "0.5.7", exports: { mountPraxisControlResourcesModule: k2, mountPraxisControlRepositoriesModule: F2, mountPraxisControlInfrastructureModule: G2, mountPraxisControlEnvironmentsModule: q2, mountPraxisControlSessionsModule: Y2, mountPraxisControlToolPolicyModule: V2 } });
export {
  q2 as mountPraxisControlEnvironmentsModule,
  G2 as mountPraxisControlInfrastructureModule,
  F2 as mountPraxisControlRepositoriesModule,
  k2 as mountPraxisControlResourcesModule,
  Y2 as mountPraxisControlSessionsModule,
  V2 as mountPraxisControlToolPolicyModule
};
