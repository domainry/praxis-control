var by = (n) => {
  throw TypeError(n);
};
var Sy = (n, l, r) => l.has(n) || by("Cannot " + r);
var Mt = (n, l, r) => (Sy(n, l, "read from private field"), r ? r.call(n) : l.get(n)), _y = (n, l, r) => l.has(n) ? by("Cannot add the same private member more than once") : l instanceof WeakSet ? l.add(n) : l.set(n, r), uf = (n, l, r, o) => (Sy(n, l, "write to private field"), o ? o.call(n, r) : l.set(n, r), r);
function W1(n, l) {
  for (var r = 0; r < l.length; r++) {
    const o = l[r];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const d in o)
        if (d !== "default" && !(d in n)) {
          const f = Object.getOwnPropertyDescriptor(o, d);
          f && Object.defineProperty(n, d, f.get ? f : {
            enumerable: !0,
            get: () => o[d]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function eC(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var df = { exports: {} }, Qr = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Cy;
function tC() {
  if (Cy) return Qr;
  Cy = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function r(o, d, f) {
    var p = null;
    if (f !== void 0 && (p = "" + f), d.key !== void 0 && (p = "" + d.key), "key" in d) {
      f = {};
      for (var g in d)
        g !== "key" && (f[g] = d[g]);
    } else f = d;
    return d = f.ref, {
      $$typeof: n,
      type: o,
      key: p,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return Qr.Fragment = l, Qr.jsx = r, Qr.jsxs = r, Qr;
}
var wy;
function nC() {
  return wy || (wy = 1, df.exports = tC()), df.exports;
}
var u = nC(), ff = { exports: {} }, Zr = {}, pf = { exports: {} }, gf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ry;
function iC() {
  return Ry || (Ry = 1, (function(n) {
    function l($, te) {
      var V = $.length;
      $.push(te);
      e: for (; 0 < V; ) {
        var Z = V - 1 >>> 1, J = $[Z];
        if (0 < d(J, te))
          $[Z] = te, $[V] = J, V = Z;
        else break e;
      }
    }
    function r($) {
      return $.length === 0 ? null : $[0];
    }
    function o($) {
      if ($.length === 0) return null;
      var te = $[0], V = $.pop();
      if (V !== te) {
        $[0] = V;
        e: for (var Z = 0, J = $.length, _e = J >>> 1; Z < _e; ) {
          var Ue = 2 * (Z + 1) - 1, We = $[Ue], M = Ue + 1, X = $[M];
          if (0 > d(We, V))
            M < J && 0 > d(X, We) ? ($[Z] = X, $[M] = V, Z = M) : ($[Z] = We, $[Ue] = V, Z = Ue);
          else if (M < J && 0 > d(X, V))
            $[Z] = X, $[M] = V, Z = M;
          else break e;
        }
      }
      return te;
    }
    function d($, te) {
      var V = $.sortIndex - te.sortIndex;
      return V !== 0 ? V : $.id - te.id;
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
    var h = [], v = [], b = 1, y = null, x = 3, C = !1, R = !1, w = !1, E = !1, j = typeof setTimeout == "function" ? setTimeout : null, z = typeof clearTimeout == "function" ? clearTimeout : null, D = typeof setImmediate < "u" ? setImmediate : null;
    function A($) {
      for (var te = r(v); te !== null; ) {
        if (te.callback === null) o(v);
        else if (te.startTime <= $)
          o(v), te.sortIndex = te.expirationTime, l(h, te);
        else break;
        te = r(v);
      }
    }
    function N($) {
      if (w = !1, A($), !R)
        if (r(h) !== null)
          R = !0, L || (L = !0, oe());
        else {
          var te = r(v);
          te !== null && ge(N, te.startTime - $);
        }
    }
    var L = !1, P = -1, G = 5, Q = -1;
    function K() {
      return E ? !0 : !(n.unstable_now() - Q < G);
    }
    function ee() {
      if (E = !1, L) {
        var $ = n.unstable_now();
        Q = $;
        var te = !0;
        try {
          e: {
            R = !1, w && (w = !1, z(P), P = -1), C = !0;
            var V = x;
            try {
              t: {
                for (A($), y = r(h); y !== null && !(y.expirationTime > $ && K()); ) {
                  var Z = y.callback;
                  if (typeof Z == "function") {
                    y.callback = null, x = y.priorityLevel;
                    var J = Z(
                      y.expirationTime <= $
                    );
                    if ($ = n.unstable_now(), typeof J == "function") {
                      y.callback = J, A($), te = !0;
                      break t;
                    }
                    y === r(h) && o(h), A($);
                  } else o(h);
                  y = r(h);
                }
                if (y !== null) te = !0;
                else {
                  var _e = r(v);
                  _e !== null && ge(
                    N,
                    _e.startTime - $
                  ), te = !1;
                }
              }
              break e;
            } finally {
              y = null, x = V, C = !1;
            }
            te = void 0;
          }
        } finally {
          te ? oe() : L = !1;
        }
      }
    }
    var oe;
    if (typeof D == "function")
      oe = function() {
        D(ee);
      };
    else if (typeof MessageChannel < "u") {
      var fe = new MessageChannel(), pe = fe.port2;
      fe.port1.onmessage = ee, oe = function() {
        pe.postMessage(null);
      };
    } else
      oe = function() {
        j(ee, 0);
      };
    function ge($, te) {
      P = j(function() {
        $(n.unstable_now());
      }, te);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function($) {
      $.callback = null;
    }, n.unstable_forceFrameRate = function($) {
      0 > $ || 125 < $ ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : G = 0 < $ ? Math.floor(1e3 / $) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return x;
    }, n.unstable_next = function($) {
      switch (x) {
        case 1:
        case 2:
        case 3:
          var te = 3;
          break;
        default:
          te = x;
      }
      var V = x;
      x = te;
      try {
        return $();
      } finally {
        x = V;
      }
    }, n.unstable_requestPaint = function() {
      E = !0;
    }, n.unstable_runWithPriority = function($, te) {
      switch ($) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          $ = 3;
      }
      var V = x;
      x = $;
      try {
        return te();
      } finally {
        x = V;
      }
    }, n.unstable_scheduleCallback = function($, te, V) {
      var Z = n.unstable_now();
      switch (typeof V == "object" && V !== null ? (V = V.delay, V = typeof V == "number" && 0 < V ? Z + V : Z) : V = Z, $) {
        case 1:
          var J = -1;
          break;
        case 2:
          J = 250;
          break;
        case 5:
          J = 1073741823;
          break;
        case 4:
          J = 1e4;
          break;
        default:
          J = 5e3;
      }
      return J = V + J, $ = {
        id: b++,
        callback: te,
        priorityLevel: $,
        startTime: V,
        expirationTime: J,
        sortIndex: -1
      }, V > Z ? ($.sortIndex = V, l(v, $), r(h) === null && $ === r(v) && (w ? (z(P), P = -1) : w = !0, ge(N, V - Z))) : ($.sortIndex = J, l(h, $), R || C || (R = !0, L || (L = !0, oe()))), $;
    }, n.unstable_shouldYield = K, n.unstable_wrapCallback = function($) {
      var te = x;
      return function() {
        var V = x;
        x = te;
        try {
          return $.apply(this, arguments);
        } finally {
          x = V;
        }
      };
    };
  })(gf)), gf;
}
var Ey;
function lC() {
  return Ey || (Ey = 1, pf.exports = iC()), pf.exports;
}
var mf = { exports: {} }, xe = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var jy;
function aC() {
  if (jy) return xe;
  jy = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), d = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), p = Symbol.for("react.context"), g = Symbol.for("react.forward_ref"), h = Symbol.for("react.suspense"), v = Symbol.for("react.memo"), b = Symbol.for("react.lazy"), y = Symbol.for("react.activity"), x = Symbol.for("react.view_transition"), C = Symbol.iterator;
  function R(M) {
    return M === null || typeof M != "object" ? null : (M = C && M[C] || M["@@iterator"], typeof M == "function" ? M : null);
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
  }, E = Object.assign, j = {};
  function z(M, X, re) {
    this.props = M, this.context = X, this.refs = j, this.updater = re || w;
  }
  z.prototype.isReactComponent = {}, z.prototype.setState = function(M, X) {
    if (typeof M != "object" && typeof M != "function" && M != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, M, X, "setState");
  }, z.prototype.forceUpdate = function(M) {
    this.updater.enqueueForceUpdate(this, M, "forceUpdate");
  };
  function D() {
  }
  D.prototype = z.prototype;
  function A(M, X, re) {
    this.props = M, this.context = X, this.refs = j, this.updater = re || w;
  }
  var N = A.prototype = new D();
  N.constructor = A, E(N, z.prototype), N.isPureReactComponent = !0;
  var L = Array.isArray;
  function P() {
  }
  var G = { H: null, A: null, T: null, S: null }, Q = Object.prototype.hasOwnProperty;
  function K(M, X, re) {
    var se = re.ref;
    return {
      $$typeof: n,
      type: M,
      key: X,
      ref: se !== void 0 ? se : null,
      props: re
    };
  }
  function ee(M, X) {
    return K(M.type, X, M.props);
  }
  function oe(M) {
    return typeof M == "object" && M !== null && M.$$typeof === n;
  }
  function fe(M) {
    var X = { "=": "=0", ":": "=2" };
    return "$" + M.replace(/[=:]/g, function(re) {
      return X[re];
    });
  }
  var pe = /\/+/g;
  function ge(M, X) {
    return typeof M == "object" && M !== null && M.key != null ? fe("" + M.key) : X.toString(36);
  }
  function $(M) {
    switch (M.status) {
      case "fulfilled":
        return M.value;
      case "rejected":
        throw M.reason;
      default:
        switch (typeof M.status == "string" ? M.then(P, P) : (M.status = "pending", M.then(
          function(X) {
            M.status === "pending" && (M.status = "fulfilled", M.value = X);
          },
          function(X) {
            M.status === "pending" && (M.status = "rejected", M.reason = X);
          }
        )), M.status) {
          case "fulfilled":
            return M.value;
          case "rejected":
            throw M.reason;
        }
    }
    throw M;
  }
  function te(M, X, re, se, Ce) {
    var we = typeof M;
    (we === "undefined" || we === "boolean") && (M = null);
    var le = !1;
    if (M === null) le = !0;
    else
      switch (we) {
        case "bigint":
        case "string":
        case "number":
          le = !0;
          break;
        case "object":
          switch (M.$$typeof) {
            case n:
            case l:
              le = !0;
              break;
            case b:
              return le = M._init, te(
                le(M._payload),
                X,
                re,
                se,
                Ce
              );
          }
      }
    if (le)
      return Ce = Ce(M), le = se === "" ? "." + ge(M, 0) : se, L(Ce) ? (re = "", le != null && (re = le.replace(pe, "$&/") + "/"), te(Ce, X, re, "", function(be) {
        return be;
      })) : Ce != null && (oe(Ce) && (Ce = ee(
        Ce,
        re + (Ce.key == null || M && M.key === Ce.key ? "" : ("" + Ce.key).replace(
          pe,
          "$&/"
        ) + "/") + le
      )), X.push(Ce)), 1;
    le = 0;
    var W = se === "" ? "." : se + ":";
    if (L(M))
      for (var ce = 0; ce < M.length; ce++)
        se = M[ce], we = W + ge(se, ce), le += te(
          se,
          X,
          re,
          we,
          Ce
        );
    else if (ce = R(M), typeof ce == "function")
      for (M = ce.call(M), ce = 0; !(se = M.next()).done; )
        se = se.value, we = W + ge(se, ce++), le += te(
          se,
          X,
          re,
          we,
          Ce
        );
    else if (we === "object") {
      if (typeof M.then == "function")
        return te(
          $(M),
          X,
          re,
          se,
          Ce
        );
      throw X = String(M), Error(
        "Objects are not valid as a React child (found: " + (X === "[object Object]" ? "object with keys {" + Object.keys(M).join(", ") + "}" : X) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return le;
  }
  function V(M, X, re) {
    if (M == null) return M;
    var se = [], Ce = 0;
    return te(M, se, "", "", function(we) {
      return X.call(re, we, Ce++);
    }), se;
  }
  function Z(M) {
    if (M._status === -1) {
      var X = M._result, re = X();
      re.then(
        function(se) {
          (M._status === 0 || M._status === -1) && (M._status = 1, M._result = se, re.status === void 0 && (re.status = "fulfilled", re.value = se));
        },
        function(se) {
          (M._status === 0 || M._status === -1) && (M._status = 2, M._result = se, re.status === void 0 && (re.status = "rejected", re.reason = se));
        }
      ), M._status === -1 && (M._status = 0, M._result = re);
    }
    if (M._status === 1) return M._result.default;
    throw M._result;
  }
  var J = typeof reportError == "function" ? reportError : function(M) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var X = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof M == "object" && M !== null && typeof M.message == "string" ? String(M.message) : String(M),
        error: M
      });
      if (!window.dispatchEvent(X)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", M);
      return;
    }
    console.error(M);
  };
  function _e(M) {
    var X = G.T, re = {};
    re.types = X !== null ? X.types : null, G.T = re;
    try {
      var se = M(), Ce = G.S;
      Ce !== null && Ce(re, se), typeof se == "object" && se !== null && typeof se.then == "function" && se.then(P, J);
    } catch (we) {
      J(we);
    } finally {
      X !== null && re.types !== null && (X.types = re.types), G.T = X;
    }
  }
  function Ue(M) {
    var X = G.T;
    if (X !== null) {
      var re = X.types;
      re === null ? X.types = [M] : re.indexOf(M) === -1 && re.push(M);
    } else _e(Ue.bind(null, M));
  }
  var We = {
    map: V,
    forEach: function(M, X, re) {
      V(
        M,
        function() {
          X.apply(this, arguments);
        },
        re
      );
    },
    count: function(M) {
      var X = 0;
      return V(M, function() {
        X++;
      }), X;
    },
    toArray: function(M) {
      return V(M, function(X) {
        return X;
      }) || [];
    },
    only: function(M) {
      if (!oe(M))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return M;
    }
  };
  return xe.Activity = y, xe.Children = We, xe.Component = z, xe.Fragment = r, xe.Profiler = d, xe.PureComponent = A, xe.StrictMode = o, xe.Suspense = h, xe.ViewTransition = x, xe.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, xe.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(M) {
      return G.H.useMemoCache(M);
    }
  }, xe.addTransitionType = Ue, xe.cache = function(M) {
    return function() {
      return M.apply(null, arguments);
    };
  }, xe.cacheSignal = function() {
    return null;
  }, xe.cloneElement = function(M, X, re) {
    if (M == null)
      throw Error(
        "The argument must be a React element, but you passed " + M + "."
      );
    var se = E({}, M.props), Ce = M.key;
    if (X != null)
      for (we in X.key !== void 0 && (Ce = "" + X.key), X)
        !Q.call(X, we) || we === "key" || we === "__self" || we === "__source" || we === "ref" && X.ref === void 0 || (se[we] = X[we]);
    var we = arguments.length - 2;
    if (we === 1) se.children = re;
    else if (1 < we) {
      for (var le = Array(we), W = 0; W < we; W++)
        le[W] = arguments[W + 2];
      se.children = le;
    }
    return K(M.type, Ce, se);
  }, xe.createContext = function(M) {
    return M = {
      $$typeof: p,
      _currentValue: M,
      _currentValue2: M,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, M.Provider = M, M.Consumer = {
      $$typeof: f,
      _context: M
    }, M;
  }, xe.createElement = function(M, X, re) {
    var se, Ce = {}, we = null;
    if (X != null)
      for (se in X.key !== void 0 && (we = "" + X.key), X)
        Q.call(X, se) && se !== "key" && se !== "__self" && se !== "__source" && (Ce[se] = X[se]);
    var le = arguments.length - 2;
    if (le === 1) Ce.children = re;
    else if (1 < le) {
      for (var W = Array(le), ce = 0; ce < le; ce++)
        W[ce] = arguments[ce + 2];
      Ce.children = W;
    }
    if (M && M.defaultProps)
      for (se in le = M.defaultProps, le)
        Ce[se] === void 0 && (Ce[se] = le[se]);
    return K(M, we, Ce);
  }, xe.createRef = function() {
    return { current: null };
  }, xe.forwardRef = function(M) {
    return { $$typeof: g, render: M };
  }, xe.isValidElement = oe, xe.lazy = function(M) {
    return {
      $$typeof: b,
      _payload: { _status: -1, _result: M },
      _init: Z
    };
  }, xe.memo = function(M, X) {
    return {
      $$typeof: v,
      type: M,
      compare: X === void 0 ? null : X
    };
  }, xe.startTransition = _e, xe.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, xe.use = function(M) {
    return G.H.use(M);
  }, xe.useActionState = function(M, X, re) {
    return G.H.useActionState(M, X, re);
  }, xe.useCallback = function(M, X) {
    return G.H.useCallback(M, X);
  }, xe.useContext = function(M) {
    return G.H.useContext(M);
  }, xe.useDebugValue = function() {
  }, xe.useDeferredValue = function(M, X) {
    return G.H.useDeferredValue(M, X);
  }, xe.useEffect = function(M, X) {
    return G.H.useEffect(M, X);
  }, xe.useEffectEvent = function(M) {
    return G.H.useEffectEvent(M);
  }, xe.useId = function() {
    return G.H.useId();
  }, xe.useImperativeHandle = function(M, X, re) {
    return G.H.useImperativeHandle(M, X, re);
  }, xe.useInsertionEffect = function(M, X) {
    return G.H.useInsertionEffect(M, X);
  }, xe.useLayoutEffect = function(M, X) {
    return G.H.useLayoutEffect(M, X);
  }, xe.useMemo = function(M, X) {
    return G.H.useMemo(M, X);
  }, xe.useOptimistic = function(M, X) {
    return G.H.useOptimistic(M, X);
  }, xe.useReducer = function(M, X, re) {
    return G.H.useReducer(M, X, re);
  }, xe.useRef = function(M) {
    return G.H.useRef(M);
  }, xe.useState = function(M) {
    return G.H.useState(M);
  }, xe.useSyncExternalStore = function(M, X, re) {
    return G.H.useSyncExternalStore(
      M,
      X,
      re
    );
  }, xe.useTransition = function() {
    return G.H.useTransition();
  }, xe.version = "19.3.1", xe;
}
var Dy;
function dp() {
  return Dy || (Dy = 1, mf.exports = aC()), mf.exports;
}
var hf = { exports: {} }, zt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ty;
function rC() {
  if (Ty) return zt;
  Ty = 1;
  var n = dp();
  function l(b) {
    var y = "https://react.dev/errors/" + b;
    if (1 < arguments.length) {
      y += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var x = 2; x < arguments.length; x++)
        y += "&args[]=" + encodeURIComponent(arguments[x]);
    }
    return "Minified React error #" + b + "; visit " + y + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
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
  }, d = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function g(b, y, x) {
    var C = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: C == null ? null : C === p ? p : "" + C,
      children: b,
      containerInfo: y,
      implementation: x
    };
  }
  var h = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function v(b, y) {
    if (b === "font") return "";
    if (typeof y == "string")
      return y === "use-credentials" ? y : "";
  }
  return zt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, zt.browser = function(b) {
    return { $$typeof: f, _reason: b };
  }, zt.createPortal = function(b, y) {
    var x = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!y || y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)
      throw Error(l(299));
    return g(b, y, null, x);
  }, zt.flushSync = function(b) {
    var y = h.T, x = o.p;
    try {
      if (h.T = null, o.p = 2, b) return b();
    } finally {
      h.T = y, o.p = x, o.d.f();
    }
  }, zt.preconnect = function(b, y) {
    typeof b == "string" && (y ? (y = y.crossOrigin, y = typeof y == "string" ? y === "use-credentials" ? y : "" : void 0) : y = null, o.d.C(b, y));
  }, zt.prefetchDNS = function(b) {
    typeof b == "string" && o.d.D(b);
  }, zt.preinit = function(b, y) {
    if (typeof b == "string" && y && typeof y.as == "string") {
      var x = y.as, C = v(x, y.crossOrigin), R = typeof y.integrity == "string" ? y.integrity : void 0, w = typeof y.fetchPriority == "string" ? y.fetchPriority : void 0;
      x === "style" ? o.d.S(
        b,
        typeof y.precedence == "string" ? y.precedence : void 0,
        {
          crossOrigin: C,
          integrity: R,
          fetchPriority: w
        }
      ) : x === "script" && o.d.X(b, {
        crossOrigin: C,
        integrity: R,
        fetchPriority: w,
        nonce: typeof y.nonce == "string" ? y.nonce : void 0
      });
    }
  }, zt.preinitModule = function(b, y) {
    if (typeof b == "string")
      if (typeof y == "object" && y !== null) {
        if (y.as == null || y.as === "script") {
          var x = v(
            y.as,
            y.crossOrigin
          );
          o.d.M(b, {
            crossOrigin: x,
            integrity: typeof y.integrity == "string" ? y.integrity : void 0,
            nonce: typeof y.nonce == "string" ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0
          });
        }
      } else y == null && o.d.M(b);
  }, zt.preload = function(b, y) {
    if (typeof b == "string" && typeof y == "object" && y !== null && typeof y.as == "string") {
      var x = y.as, C = v(x, y.crossOrigin);
      o.d.L(b, x, {
        crossOrigin: C,
        integrity: typeof y.integrity == "string" ? y.integrity : void 0,
        nonce: typeof y.nonce == "string" ? y.nonce : void 0,
        type: typeof y.type == "string" ? y.type : void 0,
        fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0,
        referrerPolicy: typeof y.referrerPolicy == "string" ? y.referrerPolicy : void 0,
        imageSrcSet: typeof y.imageSrcSet == "string" ? y.imageSrcSet : void 0,
        imageSizes: typeof y.imageSizes == "string" ? y.imageSizes : void 0,
        media: typeof y.media == "string" ? y.media : void 0
      });
    }
  }, zt.preloadModule = function(b, y) {
    if (typeof b == "string")
      if (y) {
        var x = v(y.as, y.crossOrigin);
        o.d.m(b, {
          as: typeof y.as == "string" && y.as !== "script" ? y.as : void 0,
          crossOrigin: x,
          integrity: typeof y.integrity == "string" ? y.integrity : void 0,
          nonce: typeof y.nonce == "string" ? y.nonce : void 0,
          fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0
        });
      } else o.d.m(b);
  }, zt.requestFormReset = function(b) {
    o.d.r(b);
  }, zt.unstable_batchedUpdates = function(b, y) {
    return b(y);
  }, zt.useFormState = function(b, y, x) {
    return h.H.useFormState(b, y, x);
  }, zt.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, zt.version = "19.3.1", zt;
}
var Ay;
function Cx() {
  if (Ay) return hf.exports;
  Ay = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), hf.exports = rC(), hf.exports;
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
var Oy;
function oC() {
  if (Oy) return Zr;
  Oy = 1;
  var n = lC(), l = dp(), r = Cx();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function d(e) {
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
        for (var m = !1, _ = s.child; _; ) {
          if (_ === i) {
            m = !0, i = s, a = c;
            break;
          }
          if (_ === a) {
            m = !0, a = s, i = c;
            break;
          }
          _ = _.sibling;
        }
        if (!m) {
          for (_ = c.child; _; ) {
            if (_ === i) {
              m = !0, i = c, a = s;
              break;
            }
            if (_ === a) {
              m = !0, a = c, i = s;
              break;
            }
            _ = _.sibling;
          }
          if (!m) throw Error(o(189));
        }
      }
      if (i.alternate !== a) throw Error(o(190));
    }
    if (i.tag !== 3) throw Error(o(188));
    return i.stateNode.current === i ? e : t;
  }
  function b(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = b(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function y(e, t, i, a, s, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, a, s, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && y(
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
  function x(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function C(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function R(e) {
    var t = [null, null], i = x(e);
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
  function E(e) {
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
  var j = null, z = null;
  function D(e, t, i) {
    return e === i ? !0 : e === t ? (j = e, !0) : !1;
  }
  function A(e, t, i) {
    return e === i ? (z = e, !1) : e === t ? (z !== null && (j = e), !0) : !1;
  }
  function N(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function L(e, t, i) {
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
  var P = Object.assign, G = Symbol.for("react.element"), Q = Symbol.for("react.transitional.element"), K = Symbol.for("react.portal"), ee = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), fe = Symbol.for("react.profiler"), pe = Symbol.for("react.consumer"), ge = Symbol.for("react.context"), $ = Symbol.for("react.forward_ref"), te = Symbol.for("react.suspense"), V = Symbol.for("react.suspense_list"), Z = Symbol.for("react.memo"), J = Symbol.for("react.lazy"), _e = Symbol.for("react.activity"), Ue = Symbol.for("react.legacy_hidden"), We = Symbol.for("react.memo_cache_sentinel"), M = Symbol.for("react.view_transition"), X = Symbol.for("react.recoverable"), re = Symbol.iterator;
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
      case ee:
        return "Fragment";
      case fe:
        return "Profiler";
      case oe:
        return "StrictMode";
      case te:
        return "Suspense";
      case V:
        return "SuspenseList";
      case _e:
        return "Activity";
      case M:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case K:
          return "Portal";
        case ge:
          return e.displayName || "Context";
        case pe:
          return (e._context.displayName || "Context") + ".Consumer";
        case $:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case Z:
          return t = e.displayName || null, t !== null ? t : we(e.type) || "Memo";
        case J:
          t = e._payload, e = e._init;
          try {
            return we(e(t));
          } catch {
          }
      }
    return null;
  }
  var le = Array.isArray, W = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ce = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, be = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Te = [], Ne = -1;
  function xt(e) {
    return { current: e };
  }
  function et(e) {
    0 > Ne || (e.current = Te[Ne], Te[Ne] = null, Ne--);
  }
  function Be(e, t) {
    Ne++, Te[Ne] = e.current, e.current = t;
  }
  var pn = xt(null), hl = xt(null), In = xt(null), ni = xt(null);
  function po(e, t) {
    switch (Be(In, t), Be(hl, e), Be(pn, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Tv(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Tv(t), e = Av(t, e);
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
    et(pn), Be(pn, e);
  }
  function Xl() {
    et(pn), et(hl), et(In);
  }
  function Tc(e) {
    var t = e.memoizedState;
    t !== null && (Ia._currentValue = t.memoizedState, Be(ni, e)), t = pn.current;
    var i = Av(t, e.type);
    t !== i && (Be(hl, e), Be(pn, i));
  }
  function go(e) {
    hl.current === e && (et(pn), et(hl)), ni.current === e && (et(ni), Ia._currentValue = be);
  }
  var Ac, Zp;
  function Ai(e) {
    if (Ac === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        Ac = t && t[1] || "", Zp = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Ac + e + Zp;
  }
  var Oc = !1;
  function Nc(e, t) {
    if (!e || Oc) return "";
    Oc = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var Y = function() {
                throw Error();
              };
              if (Object.defineProperty(Y.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(Y, []);
                } catch (ne) {
                  var I = ne;
                }
                Reflect.construct(e, [], Y);
              } else {
                try {
                  Y.call();
                } catch (ne) {
                  I = ne;
                }
                Y = !1;
                try {
                  var k = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), Y = !0, new e();
                } finally {
                  Y && (k !== void 0 ? Object.defineProperty(e.prototype, "props", k) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ne) {
                I = ne;
              }
              (Y = e()) && typeof Y.catch == "function" && Y.catch(function() {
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
      var c = a.DetermineComponentFrameRoot(), m = c[0], _ = c[1];
      if (m && _) {
        var T = m.split(`
`), H = _.split(`
`);
        for (s = a = 0; a < T.length && !T[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; s < H.length && !H[s].includes(
          "DetermineComponentFrameRoot"
        ); )
          s++;
        if (a === T.length || s === H.length)
          for (a = T.length - 1, s = H.length - 1; 1 <= a && 0 <= s && T[a] !== H[s]; )
            s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (T[a] !== H[s]) {
            if (a !== 1 || s !== 1)
              do
                if (a--, s--, 0 > s || T[a] !== H[s]) {
                  var F = `
` + T[a].replace(" at new ", " at ");
                  return e.displayName && F.includes("<anonymous>") && (F = F.replace("<anonymous>", e.displayName)), F;
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      Oc = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? Ai(i) : "";
  }
  function iS(e, t) {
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
        return Nc(e.type, !1);
      case 11:
        return Nc(e.type.render, !1);
      case 1:
        return Nc(e.type, !0);
      case 31:
        return Ai("Activity");
      case 30:
        return Ai("ViewTransition");
      default:
        return "";
    }
  }
  function Kp(e) {
    try {
      var t = "", i = null;
      do
        t += iS(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var Mc = Object.prototype.hasOwnProperty, zc = n.unstable_scheduleCallback, Ic = n.unstable_cancelCallback, lS = n.unstable_shouldYield, aS = n.unstable_requestPaint, Jt = n.unstable_now, rS = n.unstable_getCurrentPriorityLevel, Jp = n.unstable_ImmediatePriority, Wp = n.unstable_UserBlockingPriority, mo = n.unstable_NormalPriority, oS = n.unstable_LowPriority, eg = n.unstable_IdlePriority, sS = n.log, cS = n.unstable_setDisableYieldValue, nr = null, Wt = null;
  function Oi(e) {
    if (typeof sS == "function" && cS(e), Wt && typeof Wt.setStrictMode == "function")
      try {
        Wt.setStrictMode(nr, e);
      } catch {
      }
  }
  var en = Math.clz32 ? Math.clz32 : fS, uS = Math.log, dS = Math.LN2;
  function fS(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (uS(e) / dS | 0) | 0;
  }
  var ho = 256, vo = 262144, yo = 4194304;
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
  function xo(e, t, i) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var s = 0, c = e.suspendedLanes, m = e.pingedLanes;
    e = e.warmLanes;
    var _ = a & 134217727;
    return _ !== 0 ? (a = _ & ~c, a !== 0 ? s = vl(a) : (m &= _, m !== 0 ? s = vl(m) : i || (i = _ & ~e, i !== 0 && (s = vl(i))))) : (_ = a & ~c, _ !== 0 ? s = vl(_) : m !== 0 ? s = vl(m) : i || (i = a & ~e, i !== 0 && (s = vl(i)))), s === 0 ? 0 : t !== 0 && t !== s && (t & c) === 0 && (c = s & -s, i = t & -t, c >= i || c === 32 && (i & 4194048) !== 0) ? t : s;
  }
  function ir(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function tg(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var a = 31 - en(i), s = 1 << a;
        t |= e[a], i &= ~s;
      }
    return t;
  }
  function pS(e, t) {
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
  function ng() {
    var e = yo;
    return yo <<= 1, (yo & 62914560) === 0 && (yo = 4194304), e;
  }
  function Bc(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function lr(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function gS(e, t, i, a, s, c) {
    var m = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var _ = e.entanglements, T = e.expirationTimes, H = e.hiddenUpdates;
    for (i = m & ~i; 0 < i; ) {
      var F = 31 - en(i), Y = 1 << F;
      _[F] = 0, T[F] = -1;
      var I = H[F];
      if (I !== null)
        for (H[F] = null, F = 0; F < I.length; F++) {
          var k = I[F];
          k !== null && (k.lane &= -536870913);
        }
      i &= ~Y;
    }
    a !== 0 && ig(e, a, 0), c !== 0 && s === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(m & ~t));
  }
  function ig(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - en(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | i & 261930;
  }
  function lg(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var a = 31 - en(i), s = 1 << a;
      s & t | e[a] & t && (e[a] |= t), i &= ~s;
    }
  }
  function ag(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : Hc(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function Hc(e) {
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
  function Lc(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function rg() {
    var e = ce.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : py(e.type));
  }
  function og(e, t) {
    var i = ce.p;
    try {
      return ce.p = e, t();
    } finally {
      ce.p = i;
    }
  }
  var ii = Math.random().toString(36).slice(2), jt = "__reactFiber$" + ii, kt = "__reactProps$" + ii, Ql = "__reactContainer$" + ii, sg = "__reactEvents$" + ii, mS = "__reactListeners$" + ii, hS = "__reactHandles$" + ii, cg = "__reactResources$" + ii, ar = "__reactMarker$" + ii, bo = "__reactLoad$" + ii;
  function So(e) {
    delete e[jt], delete e[kt], delete e[mS], delete e[hS];
  }
  function yl(e) {
    var t;
    if (t = e[jt]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[Ql] || i[jt]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = $v(e); e !== null; ) {
            if (i = e[jt]) return i;
            e = $v(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Zl(e) {
    if (e = e[jt] || e[Ql]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function rr(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function Kl(e) {
    var t = e[cg];
    return t || (t = e[cg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function bt(e) {
    e[ar] = !0;
  }
  function ug(e) {
    e[bo] = void 0;
  }
  var dg = /* @__PURE__ */ new Set(), fg = {};
  function xl(e, t) {
    Jl(e, t), Jl(e + "Capture", t);
  }
  function Jl(e, t) {
    for (fg[e] = t, e = 0; e < t.length; e++)
      dg.add(t[e]);
  }
  var vS = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), pg = {}, gg = {};
  function yS(e) {
    return Mc.call(gg, e) ? !0 : Mc.call(pg, e) ? !1 : vS.test(e) ? gg[e] = !0 : (pg[e] = !0, !1);
  }
  var He = !1;
  function mg() {
    var e = He;
    return He = !1, e;
  }
  function _o(e, t, i) {
    if (yS(t))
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
  function Co(e, t, i) {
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
  function li(e, t, i, a) {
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
  function tn(e) {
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
  function hg(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function xS(e, t, i) {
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
  function Pc(e) {
    if (!e._valueTracker) {
      var t = hg(e) ? "checked" : "value";
      e._valueTracker = xS(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function vg(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), a = "";
    return e && (a = hg(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== i ? (t.setValue(e), !0) : !1;
  }
  var bS = /[\n"\\]/g;
  function gn(e) {
    return e.replace(
      bS,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Uc(e, t, i, a, s, c, m, _) {
    e.name = "", m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.type = m : e.removeAttribute("type"), t != null ? m === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + tn(t)) : e.value !== "" + tn(t) && (e.value = "" + tn(t)) : m !== "submit" && m !== "reset" || e.removeAttribute("value"), t != null ? m === "number" && e.value == t ? kc(e, tn(e.value)) : kc(e, tn(t)) : i != null ? kc(e, tn(i)) : a != null && e.removeAttribute("value"), s == null && c != null && (e.defaultChecked = !!c), s != null && (e.checked = s && typeof s != "function" && typeof s != "symbol"), _ != null && typeof _ != "function" && typeof _ != "symbol" && typeof _ != "boolean" ? e.name = "" + tn(_) : e.removeAttribute("name");
  }
  function yg(e, t, i, a, s, c, m, _) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || i != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        Pc(e);
        return;
      }
      i = i != null ? "" + tn(i) : "", t = t != null ? "" + tn(t) : i, _ || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? s, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = _ ? e.checked : !!a, e.defaultChecked = !!a, m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" && (e.name = m), Pc(e);
  }
  function kc(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Wl(e, t, i, a) {
    if (e = e.options, t) {
      t = {};
      for (var s = 0; s < i.length; s++)
        t["$" + i[s]] = !0;
      for (i = 0; i < e.length; i++)
        s = t.hasOwnProperty("$" + e[i].value), e[i].selected !== s && (e[i].selected = s), s && a && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + tn(i), t = null, s = 0; s < e.length; s++) {
        if (e[s].value === i) {
          e[s].selected = !0, a && (e[s].defaultSelected = !0);
          return;
        }
        t !== null || e[s].disabled || (t = e[s]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function xg(e, t, i) {
    if (t != null && (t = "" + tn(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + tn(i) : "";
  }
  function bg(e, t, i, a) {
    if (t == null) {
      if (a != null) {
        if (i != null) throw Error(o(92));
        if (le(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        i = a;
      }
      i == null && (i = ""), t = i;
    }
    i = tn(t), e.defaultValue = i, a = e.textContent, a === i && a !== "" && a !== null && (e.value = a), Pc(e);
  }
  function ea(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var SS = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Sg(e, t, i) {
    var a = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, i) : typeof i != "number" || i === 0 || SS.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function _g(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var a in i)
        !i.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", He = !0);
      for (var s in t)
        a = t[s], t.hasOwnProperty(s) && i[s] !== a && (Sg(e, s, a), He = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && Sg(e, c, t[c]);
  }
  function Vc(e) {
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
  var _S = /* @__PURE__ */ new Map([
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
  ]), CS = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function wo(e) {
    return CS.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Bn() {
  }
  var Fc = null;
  function Gc(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ta = null, na = null;
  function Cg(e) {
    var t = Zl(e);
    if (t && (e = t.stateNode)) {
      var i = e[kt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Uc(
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
              'input[name="' + gn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var a = i[t];
              if (a !== e && a.form === e.form) {
                var s = a[kt] || null;
                if (!s) throw Error(o(90));
                Uc(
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
              a = i[t], a.form === e.form && vg(a);
          }
          break e;
        case "textarea":
          xg(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && Wl(e, !!i.multiple, t, !1);
      }
    }
  }
  var qc = !1;
  function wg(e, t, i) {
    if (qc) return e(t, i);
    qc = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (qc = !1, (ta !== null || na !== null) && (ws(), ta && (t = ta, e = na, na = ta = null, Cg(t), e)))
        for (t = 0; t < e.length; t++) Cg(e[t]);
    }
  }
  function or(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var a = i[kt] || null;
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
  var ai = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Yc = !1;
  if (ai)
    try {
      var sr = {};
      Object.defineProperty(sr, "passive", {
        get: function() {
          Yc = !0;
        }
      }), window.addEventListener("test", sr, sr), window.removeEventListener("test", sr, sr);
    } catch {
      Yc = !1;
    }
  var Ni = null, $c = null, Ro = null;
  function Rg() {
    if (Ro) return Ro;
    var e, t = $c, i = t.length, a, s = "value" in Ni ? Ni.value : Ni.textContent, c = s.length;
    for (e = 0; e < i && t[e] === s[e]; e++) ;
    var m = i - e;
    for (a = 1; a <= m && t[i - a] === s[c - a]; a++) ;
    return Ro = s.slice(e, 1 < a ? 1 - a : void 0);
  }
  function Eo(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function jo() {
    return !0;
  }
  function Eg() {
    return !1;
  }
  function Ht(e) {
    function t(i, a, s, c, m) {
      this._reactName = i, this._targetInst = s, this.type = a, this.nativeEvent = c, this.target = m, this.currentTarget = null;
      for (var _ in e)
        e.hasOwnProperty(_) && (i = e[_], this[_] = i ? i(c) : c[_]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? jo : Eg, this.isPropagationStopped = Eg, this;
    }
    return P(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = jo);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = jo);
      },
      persist: function() {
      },
      isPersistent: jo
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
  }, Do = Ht(Mi), cr = P({}, Mi, { view: 0, detail: 0 }), wS = Ht(cr), Xc, Qc, ur, To = P({}, cr, {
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
    getModifierState: Kc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== ur && (ur && e.type === "mousemove" ? (Xc = e.screenX - ur.screenX, Qc = e.screenY - ur.screenY) : Qc = Xc = 0, ur = e), Xc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Qc;
    }
  }), jg = Ht(To), RS = P({}, To, { dataTransfer: 0 }), ES = Ht(RS), jS = P({}, cr, { relatedTarget: 0 }), Zc = Ht(jS), DS = P({}, Mi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), TS = Ht(DS), AS = P({}, Mi, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), OS = Ht(AS), NS = P({}, Mi, { data: 0 }), Dg = Ht(NS), MS = {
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
  }, zS = {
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
  }, IS = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function BS(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = IS[e]) ? !!t[e] : !1;
  }
  function Kc() {
    return BS;
  }
  var HS = P({}, cr, {
    key: function(e) {
      if (e.key) {
        var t = MS[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Eo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? zS[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Kc,
    charCode: function(e) {
      return e.type === "keypress" ? Eo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Eo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), LS = Ht(HS), PS = P({}, To, {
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
  }), Tg = Ht(PS), US = P({}, Mi, { submitter: 0 }), kS = Ht(US), VS = P({}, cr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Kc
  }), FS = Ht(VS), GS = P({}, Mi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), qS = Ht(GS), YS = P({}, To, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), $S = Ht(YS), XS = P({}, Mi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), QS = Ht(XS), ZS = [9, 13, 27, 32], Jc = ai && "CompositionEvent" in window, dr = null;
  ai && "documentMode" in document && (dr = document.documentMode);
  var KS = ai && "TextEvent" in window && !dr, Ag = ai && (!Jc || dr && 8 < dr && 11 >= dr), Og = " ", Ng = !1;
  function Mg(e, t) {
    switch (e) {
      case "keyup":
        return ZS.indexOf(t.keyCode) !== -1;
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
  function zg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var ia = !1;
  function JS(e, t) {
    switch (e) {
      case "compositionend":
        return zg(t);
      case "keypress":
        return t.which !== 32 ? null : (Ng = !0, Og);
      case "textInput":
        return e = t.data, e === Og && Ng ? null : e;
      default:
        return null;
    }
  }
  function WS(e, t) {
    if (ia)
      return e === "compositionend" || !Jc && Mg(e, t) ? (e = Rg(), Ro = $c = Ni = null, ia = !1, e) : null;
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
        return Ag && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var e_ = {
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
  function Ig(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!e_[e.type] : t === "textarea";
  }
  function Bg(e, t, i, a) {
    ta ? na ? na.push(a) : na = [a] : ta = a, t = As(t, "onChange"), 0 < t.length && (i = new Do(
      "onChange",
      "change",
      null,
      i,
      a
    ), e.push({ event: i, listeners: t }));
  }
  var fr = null, pr = null;
  function t_(e) {
    Cv(e, 0);
  }
  function Ao(e) {
    var t = rr(e);
    if (vg(t)) return e;
  }
  function Hg(e, t) {
    if (e === "change") return t;
  }
  var Lg = !1;
  if (ai) {
    var Wc;
    if (ai) {
      var eu = "oninput" in document;
      if (!eu) {
        var Pg = document.createElement("div");
        Pg.setAttribute("oninput", "return;"), eu = typeof Pg.oninput == "function";
      }
      Wc = eu;
    } else Wc = !1;
    Lg = Wc && (!document.documentMode || 9 < document.documentMode);
  }
  function Ug() {
    fr && (fr.detachEvent("onpropertychange", kg), pr = fr = null);
  }
  function kg(e) {
    if (e.propertyName === "value" && Ao(pr)) {
      var t = [];
      Bg(
        t,
        pr,
        e,
        Gc(e)
      ), wg(t_, t);
    }
  }
  function n_(e, t, i) {
    e === "focusin" ? (Ug(), fr = t, pr = i, fr.attachEvent("onpropertychange", kg)) : e === "focusout" && Ug();
  }
  function i_(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Ao(pr);
  }
  function l_(e, t) {
    if (e === "click") return Ao(t);
  }
  function a_(e, t) {
    if (e === "input" || e === "change")
      return Ao(t);
  }
  function r_(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var nn = typeof Object.is == "function" ? Object.is : r_;
  function gr(e, t) {
    if (nn(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), a = Object.keys(t);
    if (i.length !== a.length) return !1;
    for (a = 0; a < i.length; a++) {
      var s = i[a];
      if (!Mc.call(t, s) || !nn(e[s], t[s]))
        return !1;
    }
    return !0;
  }
  function tu(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Vg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Fg(e, t) {
    var i = Vg(e);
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
      i = Vg(i);
    }
  }
  function Gg(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Gg(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function qg(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = tu(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = tu(e.document);
    }
    return t;
  }
  function nu(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var o_ = ai && "documentMode" in document && 11 >= document.documentMode, la = null, iu = null, mr = null, lu = !1;
  function Yg(e, t, i) {
    var a = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    lu || la == null || la !== tu(a) || (a = la, "selectionStart" in a && nu(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), mr && gr(mr, a) || (mr = a, a = As(iu, "onSelect"), 0 < a.length && (t = new Do(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: a }), t.target = la)));
  }
  function bl(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var aa = {
    animationend: bl("Animation", "AnimationEnd"),
    animationiteration: bl("Animation", "AnimationIteration"),
    animationstart: bl("Animation", "AnimationStart"),
    transitionrun: bl("Transition", "TransitionRun"),
    transitionstart: bl("Transition", "TransitionStart"),
    transitioncancel: bl("Transition", "TransitionCancel"),
    transitionend: bl("Transition", "TransitionEnd")
  }, au = {}, $g = {};
  ai && ($g = document.createElement("div").style, "AnimationEvent" in window || (delete aa.animationend.animation, delete aa.animationiteration.animation, delete aa.animationstart.animation), "TransitionEvent" in window || delete aa.transitionend.transition);
  function Sl(e) {
    if (au[e]) return au[e];
    if (!aa[e]) return e;
    var t = aa[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in $g)
        return au[e] = t[i];
    return e;
  }
  var Xg = Sl("animationend"), Qg = Sl("animationiteration"), Zg = Sl("animationstart"), s_ = Sl("transitionrun"), c_ = Sl("transitionstart"), u_ = Sl("transitioncancel"), Kg = Sl("transitionend"), Jg = /* @__PURE__ */ new Map(), ru = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  ru.push("scrollEnd");
  function En(e, t) {
    Jg.set(e, t), xl(t, [e]);
  }
  var d_ = 0;
  function ri(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = An.identifierPrefix;
    var i = d_++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function Wg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Ra;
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
  function oi(e, t) {
    return e = Wg(e), t = Wg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var Oo = typeof reportError == "function" ? reportError : function(e) {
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
  }, mn = [], ra = 0, ou = 0;
  function No() {
    for (var e = ra, t = ou = ra = 0; t < e; ) {
      var i = mn[t];
      mn[t++] = null;
      var a = mn[t];
      mn[t++] = null;
      var s = mn[t];
      mn[t++] = null;
      var c = mn[t];
      if (mn[t++] = null, a !== null && s !== null) {
        var m = a.pending;
        m === null ? s.next = s : (s.next = m.next, m.next = s), a.pending = s;
      }
      c !== 0 && em(i, s, c);
    }
  }
  function Mo(e, t, i, a) {
    mn[ra++] = e, mn[ra++] = t, mn[ra++] = i, mn[ra++] = a, ou |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function su(e, t, i, a) {
    return Mo(e, t, i, a), zo(e);
  }
  function _l(e, t) {
    return Mo(e, null, null, t), zo(e);
  }
  function em(e, t, i) {
    e.lanes |= i;
    var a = e.alternate;
    a !== null && (a.lanes |= i);
    for (var s = !1, c = e.return; c !== null; )
      c.childLanes |= i, a = c.alternate, a !== null && (a.childLanes |= i), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (s = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, s && t !== null && (s = 31 - en(i), e = c.hiddenUpdates, a = e[s], a === null ? e[s] = [t] : a.push(t), t.lane = i | 536870912), c) : null;
  }
  function zo(e) {
    if (50 < Hr)
      throw Hr = 0, Cs = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var oa = {};
  function f_(e, t, i, a) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Vt(e, t, i, a) {
    return new f_(e, t, i, a);
  }
  function cu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function si(e, t) {
    var i = e.alternate;
    return i === null ? (i = Vt(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function tm(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Io(e, t, i, a, s, c) {
    var m = 0;
    if (a = e, typeof a == "function") cu(a) && (m = 1);
    else if (typeof a == "string")
      m = U1(
        e,
        i,
        pn.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case _e:
          return e = Vt(31, i, t, s), e.elementType = _e, e.lanes = c, e;
        case ee:
          return Cl(i.children, s, c, t);
        case oe:
          m = 8, s |= 24;
          break;
        case fe:
          return e = Vt(12, i, t, s | 2), e.elementType = fe, e.lanes = c, e;
        case te:
          return e = Vt(13, i, t, s), e.elementType = te, e.lanes = c, e;
        case V:
          return e = Vt(19, i, t, s), e.elementType = V, e.lanes = c, e;
        case Ue:
        case M:
          return e = s | 32, e = Vt(30, i, t, e), e.elementType = M, e.lanes = c, e.stateNode = {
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
              case pe:
                m = 9;
                break e;
              case $:
                m = 11;
                break e;
              case Z:
                m = 14;
                break e;
              case J:
                m = 16, a = null;
                break e;
            }
          m = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = Vt(m, i, t, s), t.elementType = e, t.type = a, t.lanes = c, t;
  }
  function Cl(e, t, i, a) {
    return e = Vt(7, e, a, t), e.lanes = i, e;
  }
  function uu(e, t, i) {
    return e = Vt(6, e, null, t), e.lanes = i, e;
  }
  function nm(e) {
    var t = Vt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function du(e, t, i) {
    return t = Vt(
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
  var im = /* @__PURE__ */ new WeakMap();
  function hn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = im.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: Kp(t)
      }, im.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Kp(t)
    };
  }
  var sa = [], ca = 0, Bo = null, hr = 0, vn = [], yn = 0, zi = null, Hn = 1, Ln = "";
  function ci(e, t) {
    sa[ca++] = hr, sa[ca++] = Bo, Bo = e, hr = t;
  }
  function lm(e, t, i) {
    vn[yn++] = Hn, vn[yn++] = Ln, vn[yn++] = zi, zi = e;
    var a = Hn;
    e = Ln;
    var s = 32 - en(a) - 1;
    a &= ~(1 << s), i += 1;
    var c = 32 - en(t) + s;
    if (30 < c) {
      var m = s - s % 5;
      c = (a & (1 << m) - 1).toString(32), a >>= m, s -= m, Hn = 1 << 32 - en(t) + s | i << s | a, Ln = c + e;
    } else
      Hn = 1 << c | i << s | a, Ln = e;
  }
  function Ho(e) {
    e.return !== null && (ci(e, 1), lm(e, 1, 0));
  }
  function fu(e) {
    for (; e === Bo; )
      Bo = sa[--ca], sa[ca] = null, hr = sa[--ca], sa[ca] = null;
    for (; e === zi; )
      zi = vn[--yn], vn[yn] = null, Ln = vn[--yn], vn[yn] = null, Hn = vn[--yn], vn[yn] = null;
  }
  function am(e, t) {
    vn[yn++] = Hn, vn[yn++] = Ln, vn[yn++] = zi, Hn = t.id, Ln = t.overflow, zi = e;
  }
  var St = null, Ze = null, De = !1, Ii = null, xn = !1, pu = Error(o(519));
  function Bi(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw vr(hn(t, e)), pu;
  }
  function rm(e) {
    var t = e.stateNode, i = e.type, a = e.memoizedProps;
    switch (t[jt] = e, t[kt] = a, i) {
      case "dialog":
        Oe("cancel", t), Oe("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Oe("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < Pr.length; i++)
          Oe(Pr[i], t);
        break;
      case "source":
        Oe("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Oe("error", t), Oe("load", t);
        break;
      case "details":
        Oe("toggle", t);
        break;
      case "input":
        Oe("invalid", t), yg(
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
        Oe("invalid", t);
        break;
      case "textarea":
        Oe("invalid", t), bg(t, a.value, a.defaultValue, a.children);
    }
    i = a.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || a.suppressHydrationWarning === !0 || jv(t.textContent, i) ? (a.popover != null && (Oe("beforetoggle", t), Oe("toggle", t)), a.onScroll != null && Oe("scroll", t), a.onScrollEnd != null && Oe("scrollend", t), a.onClick != null && (t.onclick = Bn), t = !0) : t = !1, t || Bi(e, !0);
  }
  function Lo(e) {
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
  function ua(e) {
    if (e !== St) return !1;
    if (!De) return Lo(e), De = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || Fd(e.type, e.memoizedProps)), i = !i), i && Ze && Bi(e), Lo(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Ze = Yv(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Ze = Yv(e);
    } else
      t === 27 ? (t = Ze, Ji(e.type) ? (e = Jd, Jd = null, Ze = e) : Ze = t) : Ze = St ? Sn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function wl() {
    Ze = St = null, De = !1;
  }
  function gu() {
    var e = Ii;
    return e !== null && (qt === null ? qt = e : qt.push.apply(
      qt,
      e
    ), Ii = null), e;
  }
  function vr(e) {
    Ii === null ? Ii = [e] : Ii.push(e);
  }
  var mu = xt(null), Rl = null, ui = null;
  function Hi(e, t, i) {
    Be(mu, t._currentValue), t._currentValue = i;
  }
  function di(e) {
    e._currentValue = mu.current, et(mu);
  }
  function Po(e, t, i) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function hu(e, t, i, a) {
    var s = e.child;
    for (s !== null && (s.return = e); s !== null; ) {
      var c = s.dependencies;
      if (c !== null) {
        var m = s.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var _ = c;
          c = s;
          for (var T = 0; T < t.length; T++)
            if (_.context === t[T]) {
              c.lanes |= i, _ = c.alternate, _ !== null && (_.lanes |= i), Po(
                c.return,
                i,
                e
              ), a || (m = null);
              break e;
            }
          c = _.next;
        }
      } else if (s.tag === 18) {
        if (m = s.return, m === null) throw Error(o(341));
        m.lanes |= i, c = m.alternate, c !== null && (c.lanes |= i), Po(m, i, e), m = null;
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null ? (s.lanes |= i, m = s.alternate, m !== null && (m.lanes |= i), Po(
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
          var _ = s.type;
          nn(s.pendingProps.value, m.value) || (e !== null ? e.push(_) : e = [_]);
        }
      } else if (s === ni.current) {
        if (m = s.alternate, m === null) throw Error(o(387));
        m.memoizedState.memoizedState !== s.memoizedState.memoizedState && (e !== null ? e.push(Ia) : e = [Ia]);
      }
      s = s.return;
    }
    return e !== null && hu(
      t,
      e,
      i,
      a
    ), t.flags |= 262144, e !== null;
  }
  function Uo(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!nn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function jl(e) {
    Rl = e, ui = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Dt(e) {
    return om(Rl, e);
  }
  function ko(e, t) {
    return Rl === null && jl(e), om(e, t);
  }
  function om(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, ui === null) {
      if (e === null) throw Error(o(308));
      ui = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ui = ui.next = t;
    return i;
  }
  var p_ = typeof AbortController < "u" ? AbortController : function() {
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
  }, g_ = n.unstable_scheduleCallback, m_ = n.unstable_NormalPriority, dt = {
    $$typeof: ge,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function vu() {
    return {
      controller: new p_(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function yr(e) {
    e.refCount--, e.refCount === 0 && g_(m_, function() {
      e.controller.abort();
    });
  }
  function sm(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        i.indexOf(a) === -1 && i.push(a);
      }
    }
  }
  var xr = null;
  function h_(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var br = null, yu = 0, Dl = 0, da = null;
  function v_(e, t) {
    if (br === null) {
      var i = br = [];
      yu = 0, Dl = zd(), da = {
        status: "pending",
        value: void 0,
        then: function(a) {
          i.push(a);
        }
      };
    }
    return yu++, t.then(cm, cm), t;
  }
  function cm() {
    if (--yu === 0 && (xr = null, br !== null)) {
      da !== null && (da.status = "fulfilled");
      var e = br;
      br = null, Dl = 0, da = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function y_(e, t) {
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
  var um = W.S;
  W.S = function(e, t) {
    if (nv = Jt(), typeof t == "object" && t !== null && typeof t.then == "function" && v_(e, t), xr !== null)
      for (var i = Ta; i !== null; )
        sm(i, xr), i = i.next;
    if (i = e.types, i !== null) {
      for (var a = Ta; a !== null; )
        sm(a, i), a = a.next;
      if (Dl !== 0) {
        a = xr, a === null && (a = xr = []);
        for (var s = 0; s < i.length; s++) {
          var c = i[s];
          a.indexOf(c) === -1 && a.push(c);
        }
      }
    }
    um !== null && um(e, t);
  };
  var Tl = xt(null);
  function xu() {
    var e = Tl.current;
    return e !== null ? e : Qe.pooledCache;
  }
  function Vo(e, t) {
    t === null ? Be(Tl, Tl.current) : Be(Tl, t.pool);
  }
  function dm() {
    var e = xu();
    return e === null ? null : { parent: dt._currentValue, pool: e };
  }
  var fa = Error(o(460)), bu = Error(o(474)), Fo = Error(o(542)), Go = { then: function() {
  } };
  function fm(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function pm(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Bn, Bn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, mm(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Bn, Bn);
        else {
          if (e = Qe, e !== null && 100 < e.shellSuspendCounter)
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
            throw e = t.reason, mm(e), e;
        }
        throw Ol = t, fa;
    }
  }
  function Al(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Ol = i, fa) : i;
    }
  }
  var Ol = null;
  function gm() {
    if (Ol === null) throw Error(o(459));
    var e = Ol;
    return Ol = null, e;
  }
  function mm(e) {
    if (e === fa || e === Fo)
      throw Error(o(483));
  }
  var pa = null, Sr = 0;
  function qo(e) {
    var t = Sr;
    return Sr += 1, pa === null && (pa = []), pm(pa, e, t);
  }
  function Li(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Yo(e, t) {
    throw t.$$typeof === G ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function hm(e) {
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
      return B = si(B, O), B.index = 0, B.sibling = null, B;
    }
    function c(B, O, U) {
      return B.index = U, e ? (U = B.alternate, U !== null ? (U = U.index, U < O ? (B.flags |= 2, O) : U) : (B.flags |= 134217730, O)) : (B.flags |= 1048576, O);
    }
    function m(B) {
      return e && B.alternate === null && (B.flags |= 134217730), B;
    }
    function _(B, O, U, q) {
      return O === null || O.tag !== 6 ? (O = uu(U, B.mode, q), O.return = B, O) : (O = s(O, U), O.return = B, O);
    }
    function T(B, O, U, q) {
      var ue = U.type;
      return ue === ee ? (B = F(
        B,
        O,
        U.props.children,
        q,
        U.key
      ), Li(B, U), B) : O !== null && (O.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === J && Al(ue) === O.type) ? (O = s(O, U.props), Li(O, U), O.return = B, O) : (O = Io(
        U.type,
        U.key,
        U.props,
        null,
        B.mode,
        q
      ), Li(O, U), O.return = B, O);
    }
    function H(B, O, U, q) {
      return O === null || O.tag !== 4 || O.stateNode.containerInfo !== U.containerInfo || O.stateNode.implementation !== U.implementation ? (O = du(U, B.mode, q), O.return = B, O) : (O = s(O, U.children || []), O.return = B, O);
    }
    function F(B, O, U, q, ue) {
      return O === null || O.tag !== 7 ? (O = Cl(
        U,
        B.mode,
        q,
        ue
      ), O.return = B, O) : (O = s(O, U), O.return = B, O);
    }
    function Y(B, O, U) {
      if (typeof O == "string" && O !== "" || typeof O == "number" || typeof O == "bigint")
        return O = uu(
          "" + O,
          B.mode,
          U
        ), O.return = B, O;
      if (typeof O == "object" && O !== null) {
        switch (O.$$typeof) {
          case Q:
            return U = Io(
              O.type,
              O.key,
              O.props,
              null,
              B.mode,
              U
            ), Li(U, O), U.return = B, U;
          case K:
            return O = du(
              O,
              B.mode,
              U
            ), O.return = B, O;
          case J:
            return O = Al(O), Y(B, O, U);
        }
        if (le(O) || se(O))
          return O = Cl(
            O,
            B.mode,
            U,
            null
          ), O.return = B, O;
        if (typeof O.then == "function")
          return Y(B, qo(O), U);
        if (O.$$typeof === ge)
          return Y(
            B,
            ko(B, O),
            U
          );
        Yo(B, O);
      }
      return null;
    }
    function I(B, O, U, q) {
      var ue = O !== null ? O.key : null;
      if (typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint")
        return ue !== null ? null : _(B, O, "" + U, q);
      if (typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case Q:
            return U.key === ue ? T(B, O, U, q) : null;
          case K:
            return U.key === ue ? H(B, O, U, q) : null;
          case J:
            return U = Al(U), I(B, O, U, q);
        }
        if (le(U) || se(U))
          return ue !== null ? null : F(B, O, U, q, null);
        if (typeof U.then == "function")
          return I(
            B,
            O,
            qo(U),
            q
          );
        if (U.$$typeof === ge)
          return I(
            B,
            O,
            ko(B, U),
            q
          );
        Yo(B, U);
      }
      return null;
    }
    function k(B, O, U, q, ue) {
      if (typeof q == "string" && q !== "" || typeof q == "number" || typeof q == "bigint")
        return B = B.get(U) || null, _(O, B, "" + q, ue);
      if (typeof q == "object" && q !== null) {
        switch (q.$$typeof) {
          case Q:
            return B = B.get(
              q.key === null ? U : q.key
            ) || null, T(O, B, q, ue);
          case K:
            return B = B.get(
              q.key === null ? U : q.key
            ) || null, H(O, B, q, ue);
          case J:
            return q = Al(q), k(
              B,
              O,
              U,
              q,
              ue
            );
        }
        if (le(q) || se(q))
          return B = B.get(U) || null, F(O, B, q, ue, null);
        if (typeof q.then == "function")
          return k(
            B,
            O,
            U,
            qo(q),
            ue
          );
        if (q.$$typeof === ge)
          return k(
            B,
            O,
            U,
            ko(O, q),
            ue
          );
        Yo(O, q);
      }
      return null;
    }
    function ne(B, O, U, q) {
      for (var ue = null, ze = null, me = O, he = O = 0, gt = null; me !== null && he < U.length; he++) {
        me.index > he ? (gt = me, me = null) : gt = me.sibling;
        var Ie = I(
          B,
          me,
          U[he],
          q
        );
        if (Ie === null) {
          me === null && (me = gt);
          break;
        }
        e && me && Ie.alternate === null && t(B, me), O = c(Ie, O, he), ze === null ? ue = Ie : ze.sibling = Ie, ze = Ie, me = gt;
      }
      if (he === U.length)
        return i(B, me), De && ci(B, he), ue;
      if (me === null) {
        for (; he < U.length; he++)
          me = Y(B, U[he], q), me !== null && (O = c(
            me,
            O,
            he
          ), ze === null ? ue = me : ze.sibling = me, ze = me);
        return De && ci(B, he), ue;
      }
      for (me = a(me); he < U.length; he++)
        gt = k(
          me,
          B,
          he,
          U[he],
          q
        ), gt !== null && (e && (Ie = gt.alternate, Ie !== null && me.delete(Ie.key === null ? he : Ie.key)), O = c(
          gt,
          O,
          he
        ), ze === null ? ue = gt : ze.sibling = gt, ze = gt);
      return e && me.forEach(function(il) {
        return t(B, il);
      }), De && ci(B, he), ue;
    }
    function de(B, O, U, q) {
      if (U == null) throw Error(o(151));
      for (var ue = null, ze = null, me = O, he = O = 0, gt = null, Ie = U.next(); me !== null && !Ie.done; he++, Ie = U.next()) {
        me.index > he ? (gt = me, me = null) : gt = me.sibling;
        var il = I(B, me, Ie.value, q);
        if (il === null) {
          me === null && (me = gt);
          break;
        }
        e && me && il.alternate === null && t(B, me), O = c(il, O, he), ze === null ? ue = il : ze.sibling = il, ze = il, me = gt;
      }
      if (Ie.done)
        return i(B, me), De && ci(B, he), ue;
      if (me === null) {
        for (; !Ie.done; he++, Ie = U.next())
          Ie = Y(B, Ie.value, q), Ie !== null && (O = c(Ie, O, he), ze === null ? ue = Ie : ze.sibling = Ie, ze = Ie);
        return De && ci(B, he), ue;
      }
      for (me = a(me); !Ie.done; he++, Ie = U.next())
        Ie = k(me, B, he, Ie.value, q), Ie !== null && (e && (gt = Ie.alternate, gt !== null && me.delete(
          gt.key === null ? he : gt.key
        )), O = c(Ie, O, he), ze === null ? ue = Ie : ze.sibling = Ie, ze = Ie);
      return e && me.forEach(function(J1) {
        return t(B, J1);
      }), De && ci(B, he), ue;
    }
    function Ee(B, O, U, q) {
      if (typeof U == "object" && U !== null && U.type === ee && U.key === null && U.props.ref === void 0 && (U = U.props.children), typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case Q:
            e: {
              for (var ue = U.key; O !== null; ) {
                if (O.key === ue) {
                  if (ue = U.type, ue === ee) {
                    if (O.tag === 7) {
                      i(
                        B,
                        O.sibling
                      ), q = s(
                        O,
                        U.props.children
                      ), Li(q, U), q.return = B, B = q;
                      break e;
                    }
                  } else if (O.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === J && Al(ue) === O.type) {
                    i(
                      B,
                      O.sibling
                    ), q = s(O, U.props), Li(q, U), q.return = B, B = q;
                    break e;
                  }
                  i(B, O);
                  break;
                } else t(B, O);
                O = O.sibling;
              }
              U.type === ee ? (q = Cl(
                U.props.children,
                B.mode,
                q,
                U.key
              ), Li(q, U), q.return = B, B = q) : (q = Io(
                U.type,
                U.key,
                U.props,
                null,
                B.mode,
                q
              ), Li(q, U), q.return = B, B = q);
            }
            return m(B);
          case K:
            e: {
              for (ue = U.key; O !== null; ) {
                if (O.key === ue)
                  if (O.tag === 4 && O.stateNode.containerInfo === U.containerInfo && O.stateNode.implementation === U.implementation) {
                    i(
                      B,
                      O.sibling
                    ), q = s(O, U.children || []), q.return = B, B = q;
                    break e;
                  } else {
                    i(B, O);
                    break;
                  }
                else t(B, O);
                O = O.sibling;
              }
              q = du(U, B.mode, q), q.return = B, B = q;
            }
            return m(B);
          case J:
            return U = Al(U), Ee(
              B,
              O,
              U,
              q
            );
        }
        if (le(U))
          return ne(
            B,
            O,
            U,
            q
          );
        if (se(U)) {
          if (ue = se(U), typeof ue != "function") throw Error(o(150));
          return U = ue.call(U), de(
            B,
            O,
            U,
            q
          );
        }
        if (typeof U.then == "function")
          return Ee(
            B,
            O,
            qo(U),
            q
          );
        if (U.$$typeof === ge)
          return Ee(
            B,
            O,
            ko(B, U),
            q
          );
        Yo(B, U);
      }
      return typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint" ? (U = "" + U, O !== null && O.tag === 6 ? (i(B, O.sibling), q = s(O, U), q.return = B, B = q) : (i(B, O), q = uu(U, B.mode, q), q.return = B, B = q), m(B)) : i(B, O);
    }
    return function(B, O, U, q) {
      try {
        Sr = 0;
        var ue = Ee(
          B,
          O,
          U,
          q
        );
        return pa = null, ue;
      } catch (me) {
        if (me === fa || me === Fo) throw me;
        var ze = Vt(29, me, null, B.mode);
        return ze.lanes = q, ze.return = B, ze;
      } finally {
      }
    };
  }
  var Nl = hm(!0), vm = hm(!1), Pi = !1;
  function Su(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function _u(e, t) {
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
    if (a = a.shared, (Le & 2) !== 0) {
      var s = a.pending;
      return s === null ? t.next = t : (t.next = s.next, s.next = t), a.pending = t, t = zo(e), em(e, null, i), t;
    }
    return Mo(e, a, t, i), zo(e);
  }
  function _r(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, lg(e, i);
    }
  }
  function Cu(e, t) {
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
  var wu = !1;
  function Cr() {
    if (wu) {
      var e = da;
      if (e !== null) throw e;
    }
  }
  function wr(e, t, i, a) {
    wu = !1;
    var s = e.updateQueue;
    Pi = !1;
    var c = s.firstBaseUpdate, m = s.lastBaseUpdate, _ = s.shared.pending;
    if (_ !== null) {
      s.shared.pending = null;
      var T = _, H = T.next;
      T.next = null, m === null ? c = H : m.next = H, m = T;
      var F = e.alternate;
      F !== null && (F = F.updateQueue, _ = F.lastBaseUpdate, _ !== m && (_ === null ? F.firstBaseUpdate = H : _.next = H, F.lastBaseUpdate = T));
    }
    if (c !== null) {
      var Y = s.baseState;
      m = 0, F = H = T = null, _ = c;
      do {
        var I = _.lane & -536870913, k = I !== _.lane;
        if (k ? (Me & I) === I : (a & I) === I) {
          I !== 0 && I === Dl && (wu = !0), F !== null && (F = F.next = {
            lane: 0,
            tag: _.tag,
            payload: _.payload,
            callback: null,
            next: null
          });
          e: {
            var ne = e, de = _;
            I = t;
            var Ee = i;
            switch (de.tag) {
              case 1:
                if (ne = de.payload, typeof ne == "function") {
                  Y = ne.call(Ee, Y, I);
                  break e;
                }
                Y = ne;
                break e;
              case 3:
                ne.flags = ne.flags & -65537 | 128;
              case 0:
                if (ne = de.payload, I = typeof ne == "function" ? ne.call(Ee, Y, I) : ne, I == null) break e;
                Y = P({}, Y, I);
                break e;
              case 2:
                Pi = !0;
            }
          }
          I = _.callback, I !== null && (e.flags |= 64, k && (e.flags |= 8192), k = s.callbacks, k === null ? s.callbacks = [I] : k.push(I));
        } else
          k = {
            lane: I,
            tag: _.tag,
            payload: _.payload,
            callback: _.callback,
            next: null
          }, F === null ? (H = F = k, T = Y) : F = F.next = k, m |= I;
        if (_ = _.next, _ === null) {
          if (_ = s.shared.pending, _ === null)
            break;
          k = _, _ = k.next, k.next = null, s.lastBaseUpdate = k, s.shared.pending = null;
        }
      } while (!0);
      F === null && (T = Y), s.baseState = T, s.firstBaseUpdate = H, s.lastBaseUpdate = F, c === null && (s.shared.lanes = 0), Xi |= m, e.lanes = m, e.memoizedState = Y;
    }
  }
  function ym(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function xm(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        ym(i[e], t);
  }
  var Vi = xt(null), $o = xt(0);
  function bm(e, t) {
    e = hi, Be($o, e), Be(Vi, t), hi = e | t.baseLanes;
  }
  function Ru() {
    Be($o, hi), Be(Vi, Vi.current);
  }
  function Eu() {
    hi = $o.current, et(Vi), et($o);
  }
  var Tt = xt(null), It = null;
  function Fi(e) {
    var t = e.alternate;
    Be(At, At.current & 1), Be(Tt, e), It === null && (t === null || Vi.current !== null || t.memoizedState !== null) && (It = e);
  }
  function ju(e) {
    Be(At, At.current), Be(Tt, e), It === null && (It = e);
  }
  function Sm(e) {
    e.tag === 22 ? (Be(At, At.current), Be(Tt, e), It === null && (It = e)) : Gi();
  }
  function Gi() {
    Be(At, At.current), Be(Tt, Tt.current);
  }
  function ln(e) {
    et(Tt), It === e && (It = null), et(At);
  }
  var At = xt(0);
  function Rr(e, t) {
    Be(Tt, Tt.current), Be(At, t);
  }
  function Du(e) {
    et(At), et(Tt), It === e && (It = null);
  }
  function Xo(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || Zd(i) || Kd(i)))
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
  var fi = 0, Re = null, $e = null, ft = null, Qo = !1, ga = !1, Ml = !1, Zo = 0, Er = 0, ma = null, x_ = 0;
  function lt() {
    throw Error(o(321));
  }
  function Tu(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!nn(e[i], t[i])) return !1;
    return !0;
  }
  function Au(e, t, i, a, s, c) {
    return fi = c, Re = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, W.H = e === null || e.memoizedState === null ? lh : ah, Ml = !1, c = i(a, s), Ml = !1, ga && (c = Cm(
      t,
      i,
      a,
      s
    )), _m(e), c;
  }
  function _m(e) {
    W.H = is;
    var t = $e !== null && $e.next !== null;
    if (fi = 0, ft = $e = Re = null, Qo = !1, Er = 0, ma = null, t) throw Error(o(300));
    e === null || pt || (e = e.dependencies, e !== null && Uo(e) && (pt = !0));
  }
  function Cm(e, t, i, a) {
    Re = e;
    var s = 0;
    do {
      if (ga && (ma = null), Er = 0, ga = !1, 25 <= s) throw Error(o(301));
      if (s += 1, ft = $e = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      W.H = j_, c = t(i, a);
    } while (ga);
    return c;
  }
  function b_() {
    var e = W.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? jr(t) : t, e = e.useState()[0], ($e !== null ? $e.memoizedState : null) !== e && (Re.flags |= 1024), t;
  }
  function Ou() {
    var e = Zo !== 0;
    return Zo = 0, e;
  }
  function Nu(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function Mu(e) {
    if (Qo) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Qo = !1;
    }
    fi = 0, ft = $e = Re = null, ga = !1, Er = Zo = 0, ma = null;
  }
  function Lt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return ft === null ? Re.memoizedState = ft = e : ft = ft.next = e, ft;
  }
  function ot() {
    if ($e === null) {
      var e = Re.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = $e.next;
    var t = ft === null ? Re.memoizedState : ft.next;
    if (t !== null)
      ft = t, $e = e;
    else {
      if (e === null)
        throw Re.alternate === null ? Error(o(467)) : Error(o(310));
      $e = e, e = {
        memoizedState: $e.memoizedState,
        baseState: $e.baseState,
        baseQueue: $e.baseQueue,
        queue: $e.queue,
        next: null
      }, ft === null ? Re.memoizedState = ft = e : ft = ft.next = e;
    }
    return ft;
  }
  function Ko() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function jr(e) {
    var t = Er;
    return Er += 1, ma === null && (ma = []), e = pm(ma, e, t), t = Re, (ft === null ? t.memoizedState : ft.next) === null && (t = t.alternate, W.H = t === null || t.memoizedState === null ? lh : ah), e;
  }
  function Jo(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return jr(e);
      if (e.$$typeof === X) return;
      if (e.$$typeof === ge) return Dt(e);
    }
    throw Error(o(438, String(e)));
  }
  function zu(e) {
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
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = Ko(), Re.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), a = 0; a < e; a++)
        i[a] = We;
    return t.index++, i;
  }
  function pi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Wo(e) {
    var t = ot();
    return Iu(t, $e, e);
  }
  function Iu(e, t, i) {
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
      var _ = m = null, T = null, H = t, F = !1;
      do {
        var Y = H.lane & -536870913;
        if (Y !== H.lane ? (Me & Y) === Y : (fi & Y) === Y) {
          var I = H.revertLane;
          if (I === 0)
            T !== null && (T = T.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: H.action,
              hasEagerState: H.hasEagerState,
              eagerState: H.eagerState,
              next: null
            }), Y === Dl && (F = !0);
          else if ((fi & I) === I) {
            H = H.next, I === Dl && (F = !0);
            continue;
          } else
            Y = {
              lane: 0,
              revertLane: H.revertLane,
              gesture: null,
              action: H.action,
              hasEagerState: H.hasEagerState,
              eagerState: H.eagerState,
              next: null
            }, T === null ? (_ = T = Y, m = c) : T = T.next = Y, Re.lanes |= I, Xi |= I;
          Y = H.action, Ml && i(c, Y), c = H.hasEagerState ? H.eagerState : i(c, Y);
        } else
          I = {
            lane: Y,
            revertLane: H.revertLane,
            gesture: H.gesture,
            action: H.action,
            hasEagerState: H.hasEagerState,
            eagerState: H.eagerState,
            next: null
          }, T === null ? (_ = T = I, m = c) : T = T.next = I, Re.lanes |= Y, Xi |= Y;
        H = H.next;
      } while (H !== null && H !== t);
      if (T === null ? m = c : T.next = _, !nn(c, e.memoizedState) && (pt = !0, F && (i = da, i !== null)))
        throw i;
      e.memoizedState = c, e.baseState = m, e.baseQueue = T, a.lastRenderedState = c;
    }
    return s === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function Bu(e) {
    var t = ot(), i = t.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var a = i.dispatch, s = i.pending, c = t.memoizedState;
    if (s !== null) {
      i.pending = null;
      var m = s = s.next;
      do
        c = e(c, m.action), m = m.next;
      while (m !== s);
      nn(c, t.memoizedState) || (pt = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), i.lastRenderedState = c;
    }
    return [c, a];
  }
  function wm(e, t, i) {
    var a = Re, s = ot(), c = De;
    if (c) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = t();
    var m = !nn(
      ($e || s).memoizedState,
      i
    );
    if (m && (s.memoizedState = i, pt = !0), s = s.queue, Pu(jm.bind(null, a, s, e), [
      e
    ]), e = s.getSnapshot !== t || m || ft !== null && (ft.memoizedState.tag & 1) !== 0, ha(
      e ? 9 : 8,
      { destroy: void 0 },
      Em.bind(null, a, s, i, t),
      null
    ), e) {
      if (a.flags |= 2048, Qe === null) throw Error(o(349));
      c || (fi & 127) !== 0 || Rm(a, t, i);
    }
    return i;
  }
  function Rm(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Re.updateQueue, t === null ? (t = Ko(), Re.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function Em(e, t, i, a) {
    t.value = i, t.getSnapshot = a, Dm(t) && Tm(e);
  }
  function jm(e, t, i) {
    return i(function() {
      Dm(t) && Tm(e);
    });
  }
  function Dm(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !nn(e, i);
    } catch {
      return !0;
    }
  }
  function Tm(e) {
    var t = _l(e, 2);
    t !== null && Yt(t, e, 2);
  }
  function Hu(e) {
    var t = Lt();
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
      lastRenderedReducer: pi,
      lastRenderedState: e
    }, t;
  }
  function Am(e, t, i, a) {
    return e.baseState = i, Iu(
      e,
      $e,
      typeof a == "function" ? a : pi
    );
  }
  function S_(e, t, i, a, s) {
    if (ns(e)) throw Error(o(485));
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
      W.T !== null ? i(!0) : c.isTransition = !1, a(c), i = t.pending, i === null ? (c.next = t.pending = c, Om(t, c)) : (c.next = i.next, t.pending = i.next = c);
    }
  }
  function Om(e, t) {
    var i = t.action, a = t.payload, s = e.state;
    if (t.isTransition) {
      var c = W.T, m = {};
      m.types = c !== null ? c.types : null, W.T = m;
      try {
        var _ = i(s, a), T = W.S;
        T !== null && T(m, _), Nm(e, t, _);
      } catch (H) {
        Lu(e, t, H);
      } finally {
        c !== null && m.types !== null && (c.types = m.types), W.T = c;
      }
    } else
      try {
        c = i(s, a), Nm(e, t, c);
      } catch (H) {
        Lu(e, t, H);
      }
  }
  function Nm(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(a) {
        Mm(e, t, a);
      },
      function(a) {
        return Lu(e, t, a);
      }
    ) : Mm(e, t, i);
  }
  function Mm(e, t, i) {
    t.status = "fulfilled", t.value = i, zm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Om(e, i)));
  }
  function Lu(e, t, i) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = i, zm(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function zm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Im(e, t) {
    return t;
  }
  function Bm(e, t) {
    if (De) {
      var i = Qe.formState;
      if (i !== null) {
        e: {
          var a = Re;
          if (De) {
            if (Ze) {
              t: {
                for (var s = Ze, c = xn; s.nodeType !== 8; ) {
                  if (!c) {
                    s = null;
                    break t;
                  }
                  if (s = Sn(
                    s.nextSibling
                  ), s === null) {
                    s = null;
                    break t;
                  }
                }
                c = s.data, s = c === "F!" || c === "F" ? s : null;
              }
              if (s) {
                Ze = Sn(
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
    return i = Lt(), i.memoizedState = i.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Im,
      lastRenderedState: t
    }, i.queue = a, i = th.bind(
      null,
      Re,
      a
    ), a.dispatch = i, a = Hu(!1), c = Gu.bind(
      null,
      Re,
      !1,
      a.queue
    ), a = Lt(), s = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = s, i = S_.bind(
      null,
      Re,
      s,
      c,
      i
    ), s.dispatch = i, a.memoizedState = e, [t, i, !1];
  }
  function Hm(e) {
    var t = ot();
    return Lm(t, $e, e);
  }
  function Lm(e, t, i) {
    if (t = Iu(
      e,
      t,
      Im
    )[0], e = Wo(pi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = jr(t);
      } catch (m) {
        throw m === fa ? Fo : m;
      }
    else a = t;
    t = ot();
    var s = t.queue, c = s.dispatch;
    return i !== t.memoizedState && (Re.flags |= 2048, ha(
      9,
      { destroy: void 0 },
      __.bind(null, s, i),
      null
    )), [a, c, e];
  }
  function __(e, t) {
    e.action = t;
  }
  function Pm(e) {
    var t = ot(), i = $e;
    if (i !== null)
      return Lm(t, i, e);
    ot(), t = t.memoizedState, i = ot();
    var a = i.queue.dispatch;
    return i.memoizedState = e, [t, a, !1];
  }
  function ha(e, t, i, a) {
    return e = { tag: e, create: i, deps: a, inst: t, next: null }, t = Re.updateQueue, t === null && (t = Ko(), Re.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (a = i.next, i.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Um() {
    return ot().memoizedState;
  }
  function es(e, t, i, a) {
    var s = Lt();
    Re.flags |= e, s.memoizedState = ha(
      1 | t,
      { destroy: void 0 },
      i,
      a === void 0 ? null : a
    );
  }
  function ts(e, t, i, a) {
    var s = ot();
    a = a === void 0 ? null : a;
    var c = s.memoizedState.inst;
    $e !== null && a !== null && Tu(a, $e.memoizedState.deps) ? s.memoizedState = ha(t, c, i, a) : (Re.flags |= e, s.memoizedState = ha(
      1 | t,
      c,
      i,
      a
    ));
  }
  function km(e, t) {
    es(8390656, 8, e, t);
  }
  function Pu(e, t) {
    ts(2048, 8, e, t);
  }
  function C_(e) {
    Re.flags |= 4;
    var t = Re.updateQueue;
    if (t === null)
      t = Ko(), Re.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Vm(e) {
    var t = ot().memoizedState;
    return C_({ ref: t, nextImpl: e }), function() {
      if ((Le & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Fm(e, t) {
    return ts(4, 2, e, t);
  }
  function Gm(e, t) {
    return ts(4, 4, e, t);
  }
  function qm(e, t) {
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
  function Ym(e, t, i) {
    i = i != null ? i.concat([e]) : null, ts(4, 4, qm.bind(null, t, e), i);
  }
  function Uu() {
  }
  function $m(e, t) {
    var i = ot();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    return t !== null && Tu(t, a[1]) ? a[0] : (i.memoizedState = [e, t], e);
  }
  function Xm(e, t) {
    var i = ot();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    if (t !== null && Tu(t, a[1]))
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
  function ku(e, t, i) {
    return i === void 0 || (fi & 1073741824) !== 0 && (Me & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = lv(), Re.lanes |= e, Xi |= e, i);
  }
  function Qm(e, t, i, a) {
    return nn(i, t) ? i : Vi.current !== null ? (e = ku(e, i, a), nn(e, t) || (pt = !0), e) : (fi & 106) === 0 || (fi & 1073741824) !== 0 && (Me & 261930) === 0 ? (pt = !0, e.memoizedState = i) : (e = lv(), Re.lanes |= e, Xi |= e, t);
  }
  function Zm(e, t, i, a, s) {
    var c = ce.p;
    ce.p = c !== 0 && 8 > c ? c : 8;
    var m = W.T, _ = {};
    _.types = m !== null ? m.types : null, W.T = _, Gu(e, !1, t, i);
    try {
      var T = s(), H = W.S;
      if (H !== null && H(_, T), T !== null && typeof T == "object" && typeof T.then == "function") {
        var F = y_(
          T,
          a
        );
        Dr(
          e,
          t,
          F,
          sn(e)
        );
      } else
        Dr(
          e,
          t,
          a,
          sn(e)
        );
    } catch (Y) {
      Dr(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: Y },
        sn()
      );
    } finally {
      ce.p = c, m !== null && _.types !== null && (m.types = _.types), W.T = m;
    }
  }
  function w_() {
  }
  function Vu(e, t, i, a) {
    if (e.tag !== 5) throw Error(o(476));
    var s = Km(e).queue;
    Zm(
      e,
      s,
      t,
      be,
      i === null ? w_ : function() {
        return Jm(e), i(a);
      }
    );
  }
  function Km(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: be,
      baseState: be,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: pi,
        lastRenderedState: be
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
        lastRenderedReducer: pi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Jm(e) {
    var t = Km(e);
    t.next === null && (t = e.alternate.memoizedState), Dr(
      e,
      t.next.queue,
      {},
      sn()
    );
  }
  function Fu() {
    return Dt(Ia);
  }
  function Wm() {
    return ot().memoizedState;
  }
  function eh() {
    return ot().memoizedState;
  }
  function R_(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = sn();
          e = Ui(i);
          var a = ki(t, e, i);
          a !== null && (Yt(a, t, i), _r(a, t, i)), t = { cache: vu() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function E_(e, t, i) {
    var a = sn();
    i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ns(e) ? nh(t, i) : (i = su(e, t, i, a), i !== null && (Yt(i, e, a), ih(i, t, a)));
  }
  function th(e, t, i) {
    var a = sn();
    Dr(e, t, i, a);
  }
  function Dr(e, t, i, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (ns(e)) nh(t, s);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var m = t.lastRenderedState, _ = c(m, i);
          if (s.hasEagerState = !0, s.eagerState = _, nn(_, m))
            return Mo(e, t, s, 0), Qe === null && No(), !1;
        } catch {
        } finally {
        }
      if (i = su(e, t, s, a), i !== null)
        return Yt(i, e, a), ih(i, t, a), !0;
    }
    return !1;
  }
  function Gu(e, t, i, a) {
    if (a = {
      lane: 2,
      revertLane: zd(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ns(e)) {
      if (t) throw Error(o(479));
    } else
      t = su(
        e,
        i,
        a,
        2
      ), t !== null && Yt(t, e, 2);
  }
  function ns(e) {
    var t = e.alternate;
    return e === Re || t !== null && t === Re;
  }
  function nh(e, t) {
    ga = Qo = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function ih(e, t, i) {
    if ((i & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, lg(e, i);
    }
  }
  var is = {
    readContext: Dt,
    use: Jo,
    useCallback: lt,
    useContext: lt,
    useEffect: lt,
    useImperativeHandle: lt,
    useLayoutEffect: lt,
    useInsertionEffect: lt,
    useMemo: lt,
    useReducer: lt,
    useRef: lt,
    useState: lt,
    useDebugValue: lt,
    useDeferredValue: lt,
    useTransition: lt,
    useSyncExternalStore: lt,
    useId: lt,
    useHostTransitionStatus: lt,
    useFormState: lt,
    useActionState: lt,
    useOptimistic: lt,
    useMemoCache: lt,
    useCacheRefresh: lt,
    useEffectEvent: lt
  }, lh = {
    readContext: Dt,
    use: Jo,
    useCallback: function(e, t) {
      return Lt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: Dt,
    useEffect: km,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, es(
        4194308,
        4,
        qm.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return es(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      es(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Lt();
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
      var a = Lt();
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
      }, a.queue = e, e = e.dispatch = E_.bind(
        null,
        Re,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = Lt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = Hu(e);
      var t = e.queue, i = th.bind(null, Re, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: Uu,
    useDeferredValue: function(e, t) {
      var i = Lt();
      return ku(i, e, t);
    },
    useTransition: function() {
      var e = Hu(!1);
      return e = Zm.bind(
        null,
        Re,
        e.queue,
        !0,
        !1
      ), Lt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var a = Re, s = Lt();
      if (De) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = t(), Qe === null)
          throw Error(o(349));
        (Me & 127) !== 0 || Rm(a, t, i);
      }
      s.memoizedState = i;
      var c = { value: i, getSnapshot: t };
      return s.queue = c, km(jm.bind(null, a, c, e), [
        e
      ]), a.flags |= 2048, ha(
        9,
        { destroy: void 0 },
        Em.bind(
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
      var e = Lt(), t = Qe.identifierPrefix;
      if (De) {
        var i = Ln, a = Hn;
        i = (a & ~(1 << 32 - en(a) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = Zo++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = x_++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Fu,
    useFormState: Bm,
    useActionState: Bm,
    useOptimistic: function(e) {
      var t = Lt();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = Gu.bind(
        null,
        Re,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: zu,
    useCacheRefresh: function() {
      return Lt().memoizedState = R_.bind(
        null,
        Re
      );
    },
    useEffectEvent: function(e) {
      var t = Lt(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((Le & 2) !== 0)
          throw Error(o(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, ah = {
    readContext: Dt,
    use: Jo,
    useCallback: $m,
    useContext: Dt,
    useEffect: Pu,
    useImperativeHandle: Ym,
    useInsertionEffect: Fm,
    useLayoutEffect: Gm,
    useMemo: Xm,
    useReducer: Wo,
    useRef: Um,
    useState: function() {
      return Wo(pi);
    },
    useDebugValue: Uu,
    useDeferredValue: function(e, t) {
      var i = ot();
      return Qm(
        i,
        $e.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Wo(pi)[0], t = ot().memoizedState;
      return [
        typeof e == "boolean" ? e : jr(e),
        t
      ];
    },
    useSyncExternalStore: wm,
    useId: Wm,
    useHostTransitionStatus: Fu,
    useFormState: Hm,
    useActionState: Hm,
    useOptimistic: function(e, t) {
      var i = ot();
      return Am(i, $e, e, t);
    },
    useMemoCache: zu,
    useCacheRefresh: eh,
    useEffectEvent: Vm
  }, j_ = {
    readContext: Dt,
    use: Jo,
    useCallback: $m,
    useContext: Dt,
    useEffect: Pu,
    useImperativeHandle: Ym,
    useInsertionEffect: Fm,
    useLayoutEffect: Gm,
    useMemo: Xm,
    useReducer: Bu,
    useRef: Um,
    useState: function() {
      return Bu(pi);
    },
    useDebugValue: Uu,
    useDeferredValue: function(e, t) {
      var i = ot();
      return $e === null ? ku(i, e, t) : Qm(
        i,
        $e.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Bu(pi)[0], t = ot().memoizedState;
      return [
        typeof e == "boolean" ? e : jr(e),
        t
      ];
    },
    useSyncExternalStore: wm,
    useId: Wm,
    useHostTransitionStatus: Fu,
    useFormState: Pm,
    useActionState: Pm,
    useOptimistic: function(e, t) {
      var i = ot();
      return $e !== null ? Am(i, $e, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: zu,
    useCacheRefresh: eh,
    useEffectEvent: Vm
  };
  function qu(e, t, i, a) {
    t = e.memoizedState, i = i(a, t), i = i == null ? t : P({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var Yu = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var a = sn(), s = Ui(a);
      s.payload = t, i != null && (s.callback = i), t = ki(e, s, a), t !== null && (Yt(t, e, a), _r(t, e, a));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var a = sn(), s = Ui(a);
      s.tag = 1, s.payload = t, i != null && (s.callback = i), t = ki(e, s, a), t !== null && (Yt(t, e, a), _r(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = sn(), a = Ui(i);
      a.tag = 2, t != null && (a.callback = t), t = ki(e, a, i), t !== null && (Yt(t, e, i), _r(t, e, i));
    }
  };
  function rh(e, t, i, a, s, c, m) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, c, m) : t.prototype && t.prototype.isPureReactComponent ? !gr(i, a) || !gr(s, c) : !0;
  }
  function oh(e, t, i, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, a), t.state !== e && Yu.enqueueReplaceState(t, t.state, null);
  }
  function zl(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var a in t)
        a !== "ref" && (i[a] = t[a]);
    }
    if (e = e.defaultProps) {
      i === t && (i = P({}, i));
      for (var s in e)
        i[s] === void 0 && (i[s] = e[s]);
    }
    return i;
  }
  function sh(e) {
    Oo(e);
  }
  function ch(e) {
    console.error(e);
  }
  function uh(e) {
    Oo(e);
  }
  function ls(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function dh(e, t, i) {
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
  function $u(e, t, i) {
    return i = Ui(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      ls(e, t);
    }, i;
  }
  function fh(e) {
    return e = Ui(e), e.tag = 3, e;
  }
  function ph(e, t, i, a) {
    var s = i.type.getDerivedStateFromError;
    if (typeof s == "function") {
      var c = a.value;
      e.payload = function() {
        return s(c);
      }, e.callback = function() {
        dh(t, i, a);
      };
    }
    var m = i.stateNode;
    m !== null && typeof m.componentDidCatch == "function" && (e.callback = function() {
      dh(t, i, a), typeof s != "function" && (Qi === null ? Qi = /* @__PURE__ */ new Set([this]) : Qi.add(this));
      var _ = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: _ !== null ? _ : ""
      });
    });
  }
  function D_(e, t, i, a, s) {
    if (i.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = i.alternate, t !== null && El(
        t,
        i,
        s,
        !0
      ), i = Tt.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return It === null ? Rs() : i.alternate === null && at === 0 && (at = 3), i.flags &= -257, i.flags |= 65536, i.lanes = s, a === Go ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), Od(e, a, s)), !1;
          case 22:
            return i.flags |= 65536, a === Go ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : i.add(a)), Od(e, a, s)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return Od(e, a, s), Rs(), !1;
    }
    if (De)
      return t = Tt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = s, a !== pu && (e = Error(o(422), { cause: a }), vr(hn(e, i)))) : (a !== pu && (t = Error(o(423), {
        cause: a
      }), vr(
        hn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, s &= -s, e.lanes |= s, a = hn(a, i), s = $u(
        e.stateNode,
        a,
        s
      ), Cu(e, s), at !== 4 && (at = 2)), !1;
    var c = Error(o(520), { cause: a });
    if (c = hn(c, i), Br === null ? Br = [c] : Br.push(c), at !== 4 && (at = 2), t === null) return !0;
    a = hn(a, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = s & -s, i.lanes |= e, e = $u(i.stateNode, a, e), Cu(i, e), !1;
        case 1:
          if (t = i.type, c = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Qi === null || !Qi.has(c))))
            return i.flags |= 65536, s &= -s, i.lanes |= s, s = fh(s), ph(
              s,
              e,
              i,
              a
            ), Cu(i, s), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var Xu = Error(o(461)), pt = !1;
  function ht(e, t, i, a) {
    t.child = e === null ? vm(t, null, i, a) : Nl(
      t,
      e.child,
      i,
      a
    );
  }
  function gh(e, t, i, a, s) {
    i = i.render;
    var c = t.ref;
    if ("ref" in a) {
      var m = {};
      for (var _ in a)
        _ !== "ref" && (m[_] = a[_]);
    } else m = a;
    return jl(t), a = Au(
      e,
      t,
      i,
      m,
      c,
      s
    ), _ = Ou(), e !== null && !pt ? (Nu(e, t, s), gi(e, t, s)) : (De && _ && Ho(t), t.flags |= 1, ht(e, t, a, s), t.child);
  }
  function mh(e, t, i, a, s) {
    if (e === null) {
      var c = i.type;
      return typeof c == "function" && !cu(c) && c.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = c, hh(
        e,
        t,
        c,
        a,
        s
      )) : (e = Io(
        i.type,
        null,
        a,
        t,
        t.mode,
        s
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !nd(e, s)) {
      var m = c.memoizedProps;
      if (i = i.compare, i = i !== null ? i : gr, i(m, a) && e.ref === t.ref)
        return gi(e, t, s);
    }
    return t.flags |= 1, e = si(c, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function hh(e, t, i, a, s) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (gr(c, a) && e.ref === t.ref)
        if (pt = !1, t.pendingProps = a = c, nd(e, s))
          (e.flags & 131072) !== 0 && (pt = !0);
        else
          return t.lanes = e.lanes, gi(e, t, s);
    }
    return Qu(
      e,
      t,
      i,
      a,
      s
    );
  }
  function vh(e, t, i, a) {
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
        return yh(
          e,
          t,
          c,
          i,
          a
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Vo(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? bm(t, c) : Ru(), Sm(t);
      else
        return a = t.lanes = 536870912, yh(
          e,
          t,
          c !== null ? c.baseLanes | i : i,
          i,
          a
        );
    } else
      c !== null ? (Vo(t, c.cachePool), bm(t, c), Gi(), t.memoizedState = null) : (e !== null && Vo(t, null), Ru(), Gi());
    return ht(e, t, s, i), t.child;
  }
  function Tr(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function yh(e, t, i, a, s) {
    var c = xu();
    return c = c === null ? null : { parent: dt._currentValue, pool: c }, t.memoizedState = {
      baseLanes: i,
      cachePool: c
    }, e !== null && Vo(t, null), Ru(), Sm(t), e !== null && El(e, t, a, !0), t.childLanes = s, null;
  }
  function as(e, t) {
    return t = rs(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function xh(e, t, i) {
    return Nl(t, e.child, null, i), e = as(t, t.pendingProps), e.flags |= 2, ln(t), t.memoizedState = null, e;
  }
  function T_(e, t, i) {
    var a = t.pendingProps, s = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (De) {
        if (a.mode === "hidden")
          return e = as(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Tr(null, e);
        if (ju(t), (e = Ze) ? (e = qv(
          e,
          xn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Ln } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = nm(e), i.return = t, t.child = i, St = t, Ze = null)) : e = null, e === null) throw Bi(t);
        return t.lanes = 536870912, null;
      }
      return as(t, a);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var m = c.dehydrated;
      if (ju(t), s)
        if (t.flags & 256)
          t.flags &= -257, t = xh(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (pt || El(e, t, i, !1), s = (i & e.childLanes) !== 0, pt || s) {
        if (Vi.current === null) {
          if (a = Qe, a !== null && (m = ag(a, i), m !== 0 && m !== c.retryLane))
            throw c.retryLane = m, _l(e, m), Yt(a, e, m), Xu;
          Rs();
        }
        t = xh(
          e,
          t,
          i
        );
      } else
        e = c.treeContext, Ze = Sn(m.nextSibling), St = t, De = !0, Ii = null, xn = !1, e !== null && am(t, e), t = as(t, a), t.flags |= 134221824;
      return t;
    }
    return e = si(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function va(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(o(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function Qu(e, t, i, a, s) {
    return jl(t), i = Au(
      e,
      t,
      i,
      a,
      void 0,
      s
    ), a = Ou(), e !== null && !pt ? (Nu(e, t, s), gi(e, t, s)) : (De && a && Ho(t), t.flags |= 1, ht(e, t, i, s), t.child);
  }
  function bh(e, t, i, a, s, c) {
    return jl(t), t.updateQueue = null, i = Cm(
      t,
      a,
      i,
      s
    ), _m(e), a = Ou(), e !== null && !pt ? (Nu(e, t, c), gi(e, t, c)) : (De && a && Ho(t), t.flags |= 1, ht(e, t, i, c), t.child);
  }
  function Sh(e, t, i, a, s) {
    if (jl(t), t.stateNode === null) {
      var c = oa, m = i.contextType;
      typeof m == "object" && m !== null && (c = Dt(m)), c = new i(a, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Yu, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = a, c.state = t.memoizedState, c.refs = {}, Su(t), m = i.contextType, c.context = typeof m == "object" && m !== null ? Dt(m) : oa, c.state = t.memoizedState, m = i.getDerivedStateFromProps, typeof m == "function" && (qu(
        t,
        i,
        m,
        a
      ), c.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (m = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), m !== c.state && Yu.enqueueReplaceState(c, c.state, null), wr(t, a, c, s), Cr(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      c = t.stateNode;
      var _ = t.memoizedProps, T = zl(i, _);
      c.props = T;
      var H = c.context, F = i.contextType;
      m = oa, typeof F == "object" && F !== null && (m = Dt(F));
      var Y = i.getDerivedStateFromProps;
      F = typeof Y == "function" || typeof c.getSnapshotBeforeUpdate == "function", _ = t.pendingProps !== _, F || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (_ || H !== m) && oh(
        t,
        c,
        a,
        m
      ), Pi = !1;
      var I = t.memoizedState;
      c.state = I, wr(t, a, c, s), Cr(), H = t.memoizedState, _ || I !== H || Pi ? (typeof Y == "function" && (qu(
        t,
        i,
        Y,
        a
      ), H = t.memoizedState), (T = Pi || rh(
        t,
        i,
        T,
        a,
        I,
        H,
        m
      )) ? (F || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = H), c.props = a, c.state = H, c.context = m, a = T) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      c = t.stateNode, _u(e, t), m = t.memoizedProps, F = zl(i, m), c.props = F, Y = t.pendingProps, I = c.context, H = i.contextType, T = oa, typeof H == "object" && H !== null && (T = Dt(H)), _ = i.getDerivedStateFromProps, (H = typeof _ == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (m !== Y || I !== T) && oh(
        t,
        c,
        a,
        T
      ), Pi = !1, I = t.memoizedState, c.state = I, wr(t, a, c, s), Cr();
      var k = t.memoizedState;
      m !== Y || I !== k || Pi || e !== null && e.dependencies !== null && Uo(e.dependencies) ? (typeof _ == "function" && (qu(
        t,
        i,
        _,
        a
      ), k = t.memoizedState), (F = Pi || rh(
        t,
        i,
        F,
        a,
        I,
        k,
        T
      ) || e !== null && e.dependencies !== null && Uo(e.dependencies)) ? (H || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(a, k, T), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        a,
        k,
        T
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = k), c.props = a, c.state = k, c.context = T, a = F) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return c = a, va(e, t), a = (t.flags & 128) !== 0, c || a ? (c = t.stateNode, i = a && typeof i.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && a ? (t.child = Nl(
      t,
      e.child,
      null,
      s
    ), t.child = Nl(
      t,
      null,
      i,
      s
    )) : ht(e, t, i, s), t.memoizedState = c.state, e = t.child) : e = gi(
      e,
      t,
      s
    ), e;
  }
  function _h(e, t, i, a) {
    return wl(), t.flags |= 256, ht(e, t, i, a), t.child;
  }
  var Zu = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Ku(e) {
    return { baseLanes: e, cachePool: dm() };
  }
  function Ju(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= on), e;
  }
  function Ch(e, t, i) {
    var a = t.pendingProps, s = !1, c = (t.flags & 128) !== 0, m;
    if ((m = c) || (m = e !== null && e.memoizedState === null ? !1 : (At.current & 2) !== 0), m && (s = !0, t.flags &= -129), m = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (De) {
        if (s ? Fi(t) : Gi(), (e = Ze) ? (e = qv(
          e,
          xn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Ln } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = nm(e), i.return = t, t.child = i, St = t, Ze = null)) : e = null, e === null) throw Bi(t);
        return Kd(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = a.children, a = a.fallback, s ? (Gi(), s = t.mode, c = rs(
        { mode: "hidden", children: c },
        s
      ), a = Cl(
        a,
        s,
        i,
        null
      ), c.return = t, a.return = t, c.sibling = a, t.child = c, a = t.child, a.memoizedState = Ku(i), a.childLanes = Ju(
        e,
        m,
        i
      ), t.memoizedState = Zu, Tr(null, a)) : (Fi(t), Wu(t, c));
    }
    var _ = e.memoizedState;
    if (_ !== null) {
      var T = _.dehydrated;
      if (T !== null)
        return A_(
          e,
          t,
          c,
          m,
          a,
          T,
          _,
          i
        );
    }
    return s ? (Gi(), s = a.fallback, c = t.mode, _ = e.child, T = _.sibling, a = si(_, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = _.subtreeFlags & 1206910976, T !== null ? s = si(T, s) : (s = Cl(
      s,
      c,
      i,
      null
    ), s.flags |= 2), s.return = t, a.return = t, a.sibling = s, t.child = a, Tr(null, a), a = t.child, s = e.child.memoizedState, s === null ? s = Ku(i) : (c = s.cachePool, c !== null ? (_ = dt._currentValue, c = c.parent !== _ ? { parent: _, pool: _ } : c) : c = dm(), s = {
      baseLanes: s.baseLanes | i,
      cachePool: c
    }), a.memoizedState = s, a.childLanes = Ju(
      e,
      m,
      i
    ), t.memoizedState = Zu, Tr(e.child, a)) : (Fi(t), i = e.child, e = i.sibling, i = si(i, {
      mode: "visible",
      children: a.children
    }), i.return = t, i.sibling = null, e !== null && (m = t.deletions, m === null ? (t.deletions = [e], t.flags |= 16) : m.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function Wu(e, t) {
    return t = rs(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function rs(e, t) {
    return e = Vt(22, e, null, t), e.lanes = 0, e;
  }
  function os(e, t, i) {
    return Nl(t, e.child, null, i), e = Wu(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function A_(e, t, i, a, s, c, m, _) {
    if (i)
      return t.flags & 256 ? (Fi(t), t.flags &= -257, os(
        e,
        t,
        _
      )) : t.memoizedState !== null ? (Gi(), t.child = e.child, t.flags |= 128, null) : (Gi(), c = s.fallback, m = t.mode, s = rs(
        { mode: "visible", children: s.children },
        m
      ), c = Cl(
        c,
        m,
        _,
        null
      ), c.flags |= 2, s.return = t, c.return = t, s.sibling = c, t.child = s, Nl(t, e.child, null, _), s = t.child, s.memoizedState = Ku(_), s.childLanes = Ju(
        e,
        a,
        _
      ), t.memoizedState = Zu, Tr(null, s));
    if (Fi(t), Kd(c)) {
      if (a = c.nextSibling && c.nextSibling.dataset, a) var T = a.dgst;
      return a = T, a !== "" && (s = Error(o(419)), s.stack = "", s.digest = a, vr({ value: s, source: null, stack: null })), os(
        e,
        t,
        _
      );
    }
    if (pt || El(e, t, _, !1), a = (_ & e.childLanes) !== 0, pt || a) {
      if (Vi.current !== null)
        return os(
          e,
          t,
          _
        );
      if (a = Qe, a !== null && (s = ag(
        a,
        _
      ), s !== 0 && s !== m.retryLane))
        throw m.retryLane = s, _l(e, s), Yt(a, e, s), Xu;
      return Zd(c) || Rs(), os(
        e,
        t,
        _
      );
    }
    return Zd(c) ? (t.flags |= 192, t.child = e.child, null) : (e = m.treeContext, Ze = Sn(c.nextSibling), St = t, De = !0, Ii = null, xn = !1, e !== null && am(t, e), t = Wu(
      t,
      s.children
    ), t.flags |= 134221824, t);
  }
  function wh(e, t, i) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), Po(e.return, t, i);
  }
  function Rh(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Xo(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function ss(e, t, i, a, s, c) {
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
  function ed(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function td(e, t, i) {
    var a = t.pendingProps, s = a.revealOrder, c = a.tail;
    a = a.children;
    var m = At.current;
    if (t.flags & 128)
      return Rr(t, m), null;
    var _ = (m & 2) !== 0;
    if (_ ? (m = m & 1 | 2, t.flags |= 128) : m &= 1, Rr(t, m), s === "backwards" && e !== null ? (ed(e), ht(e, t, a, i), ed(e)) : ht(e, t, a, i), a = De ? hr : 0, !_ && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && wh(e, i, t);
        else if (e.tag === 19)
          wh(e, i, t);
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
        i = Rh(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null, ed(t)), ss(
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
          if (e = s.alternate, e !== null && Xo(e) === null) {
            t.child = s;
            break;
          }
          e = s.sibling, s.sibling = i, i = s, s = e;
        }
        ss(
          t,
          !0,
          i,
          null,
          c,
          a
        );
        break;
      case "together":
        ss(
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
        i = Rh(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null), ss(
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
  function Eh(e, t, i) {
    var a = t.pendingProps;
    return Hi(t, t.type, a.value), ht(e, t, a.children, i), t.child;
  }
  function gi(e, t, i) {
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
      for (e = t.child, i = si(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = si(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function nd(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Uo(e)));
  }
  function O_(e, t, i) {
    switch (t.tag) {
      case 3:
        po(t, t.stateNode.containerInfo), Hi(t, dt, e.memoizedState.cache), wl();
        break;
      case 27:
      case 5:
        Tc(t);
        break;
      case 4:
        po(t, t.stateNode.containerInfo);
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
          return t.flags |= 128, ju(t), null;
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
          return a || (i & s) !== 0 ? Ch(e, t, i) : (Fi(t), e = gi(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        Fi(t);
        break;
      case 19:
        if (t.flags & 128)
          return td(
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
            return td(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (s = t.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), Rr(t, At.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, vh(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        Hi(t, dt, e.memoizedState.cache);
    }
    return gi(e, t, i);
  }
  function jh(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        pt = !0;
      else {
        if (!nd(e, i) && (t.flags & 128) === 0)
          return pt = !1, O_(
            e,
            t,
            i
          );
        pt = (e.flags & 131072) !== 0;
      }
    else
      pt = !1, De && (t.flags & 1048576) !== 0 && lm(t, hr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = Al(t.elementType), t.type = e, typeof e == "function")
            cu(e) ? (a = zl(e, a), t.tag = 1, t = Sh(
              null,
              t,
              e,
              a,
              i
            )) : (t.tag = 0, t = Qu(
              null,
              t,
              e,
              a,
              i
            ));
          else {
            if (e != null) {
              var s = e.$$typeof;
              if (s === $) {
                t.tag = 11, t = gh(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === Z) {
                t.tag = 14, t = mh(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === ge) {
                t.tag = 10, t.type = e, t = Eh(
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
        return Qu(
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
        ), Sh(
          e,
          t,
          a,
          s,
          i
        );
      case 3:
        e: {
          if (po(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          a = t.pendingProps;
          var c = t.memoizedState;
          s = c.element, _u(e, t), wr(t, a, null, i);
          var m = t.memoizedState;
          if (a = m.cache, Hi(t, dt, a), a !== c.cache && hu(
            t,
            [dt],
            i,
            !0
          ), Cr(), a = m.element, c.isDehydrated)
            if (c = {
              element: a,
              isDehydrated: !1,
              cache: m.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = _h(
                e,
                t,
                a,
                i
              );
              break e;
            } else if (a !== s) {
              s = hn(
                Error(o(424)),
                t
              ), vr(s), t = _h(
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
              for (Ze = Sn(e.firstChild), St = t, De = !0, Ii = null, xn = !0, i = vm(
                t,
                null,
                a,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (wl(), a === s) {
              t = gi(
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
        return va(e, t), e === null ? (i = Jv(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : De || (t.stateNode = Ov(
          t.type,
          t.pendingProps,
          In.current,
          t
        )) : t.memoizedState = Jv(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Tc(t), e === null && De && (a = t.stateNode = Xv(
          t.type,
          t.pendingProps,
          In.current
        ), St = t, xn = !0, s = Ze, Ji(t.type) ? (Jd = s, Ze = Sn(a.firstChild)) : Ze = s), ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), va(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && De && ((s = a = Ze) && (a = R1(
          a,
          t.type,
          t.pendingProps,
          xn
        ), a !== null ? (t.stateNode = a, St = t, Ze = Sn(a.firstChild), xn = !1, s = !0) : s = !1), s || Bi(t)), Tc(t), s = t.type, c = t.pendingProps, m = e !== null ? e.memoizedProps : null, a = c.children, Fd(s, c) ? a = null : m !== null && Fd(s, m) && (t.flags |= 32), t.memoizedState !== null && (s = Au(
          e,
          t,
          b_,
          null,
          null,
          i
        ), Ia._currentValue = s), va(e, t), ht(e, t, a, i), t.child;
      case 6:
        return e === null && De && ((e = i = Ze) && (i = E1(
          i,
          t.pendingProps,
          xn
        ), i !== null ? (t.stateNode = i, St = t, Ze = null, e = !0) : e = !1), e || Bi(t)), null;
      case 13:
        return Ch(e, t, i);
      case 4:
        return po(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = Nl(
          t,
          null,
          a,
          i
        ) : ht(e, t, a, i), t.child;
      case 11:
        return gh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return a = t.pendingProps, va(e, t), ht(e, t, a, i), t.child;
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
        return Eh(e, t, i);
      case 9:
        return s = t.type._context, a = t.pendingProps.children, jl(t), s = Dt(s), a = a(s), t.flags |= 1, ht(e, t, a, i), t.child;
      case 14:
        return mh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return hh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return td(e, t, i);
      case 31:
        return T_(e, t, i);
      case 22:
        return vh(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return jl(t), a = Dt(dt), e === null ? (s = xu(), s === null && (s = Qe, c = vu(), s.pooledCache = c, c.refCount++, c !== null && (s.pooledCacheLanes |= i), s = c), t.memoizedState = { parent: a, cache: s }, Su(t), Hi(t, dt, s)) : ((e.lanes & i) !== 0 && (_u(e, t), wr(t, null, null, i), Cr()), s = e.memoizedState, c = t.memoizedState, s.parent !== a ? (s = { parent: a, cache: a }, t.memoizedState = s, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = s), Hi(t, dt, a)) : (a = c.cache, Hi(t, dt, a), a !== s.cache && hu(
          t,
          [dt],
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
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : De && Ho(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : va(e, t), ht(e, t, a.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function mi(e) {
    e.flags |= 4;
  }
  function id(e, t, i, a, s) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = i === null ? ny(t, a) : ny(t, a) && (a.src !== i.src || a.srcSet !== i.srcSet)), c) {
      if (e.flags |= 16777216, (s & 335544128) === s)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (sv()) e.flags |= 8192;
        else
          throw Ol = Go, bu;
    } else e.flags &= -16777217;
  }
  function Dh(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !iy(t))
      if (sv()) e.flags |= 8192;
      else
        throw Ol = Go, bu;
  }
  function cs(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? ng() : 536870912, e.lanes |= t, _a |= t);
  }
  function Ar(e, t) {
    if (!De)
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
  function Ke(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, a = 0;
    if (t)
      for (var s = e.child; s !== null; )
        i |= s.lanes | s.childLanes, a |= s.subtreeFlags & 1206910976, a |= s.flags & 1206910976, s.return = e, s = s.sibling;
    else
      for (s = e.child; s !== null; )
        i |= s.lanes | s.childLanes, a |= s.subtreeFlags, a |= s.flags, s.return = e, s = s.sibling;
    return e.subtreeFlags |= a, e.childLanes = i, t;
  }
  function N_(e, t, i) {
    var a = t.pendingProps;
    switch (fu(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ke(t), null;
      case 1:
        return Ke(t), null;
      case 3:
        return i = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), di(dt), Xl(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (ua(t) ? mi(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, gu())), Ke(t), null;
      case 26:
        var s = t.type, c = t.memoizedState;
        return e === null ? (mi(t), c !== null ? (Ke(t), Dh(t, c)) : (Ke(t), id(
          t,
          s,
          null,
          a,
          i
        ))) : c ? c !== e.memoizedState ? (mi(t), Ke(t), Dh(t, c)) : (Ke(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && mi(t), Ke(t), id(
          t,
          s,
          e,
          a,
          i
        )), null;
      case 27:
        if (go(t), i = In.current, s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && mi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ke(t), t.subtreeFlags &= -33554433, null;
          }
          e = pn.current, ua(t) ? rm(t) : (e = Xv(s, a, i), t.stateNode = e, mi(t));
        }
        return Ke(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (go(t), s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && mi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ke(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = pn.current, ua(t))
            rm(t);
          else {
            var m = kr(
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
            c[jt] = t, c[kt] = a;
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
            e: switch (Nt(c, s, a), s) {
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
            a && mi(t);
          }
        }
        return Ke(t), t.subtreeFlags &= -33554433, id(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && mi(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = In.current, ua(t)) {
            if (e = t.stateNode, i = t.memoizedProps, a = null, s = St, s !== null)
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            e[jt] = t, e = !!(e.nodeValue === i || a !== null && a.suppressHydrationWarning === !0 || jv(e.nodeValue, i)), e || Bi(t, !0);
          } else
            e = kr(e).createTextNode(
              a
            ), e[jt] = t, t.stateNode = e;
        }
        return Ke(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = ua(t), i !== null) {
            if (e === null) {
              if (!a) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[jt] = t;
            } else
              wl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ke(t), e = !1;
          } else
            i = gu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (ln(t), t) : (ln(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return Ke(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (s = ua(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!s) throw Error(o(318));
              if (s = t.memoizedState, s = s !== null ? s.dehydrated : null, !s) throw Error(o(317));
              s[jt] = t;
            } else
              wl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ke(t), s = !1;
          } else
            s = gu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = s), s = !0;
          if (!s)
            return t.flags & 256 ? (ln(t), t) : (ln(t), null);
        }
        return ln(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = a !== null, e = e !== null && e.memoizedState !== null, i && (a = t.child, s = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (s = a.alternate.memoizedState.cachePool.pool), c = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (c = a.memoizedState.cachePool.pool), c !== s && (a.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), cs(t, t.updateQueue), Ke(t), null);
      case 4:
        return Xl(), e === null && Ld(t.stateNode.containerInfo), t.flags |= 67108864, Ke(t), null;
      case 10:
        return di(t.type), Ke(t), null;
      case 19:
        if (Du(t), a = t.memoizedState, a === null) return Ke(t), null;
        if (s = (t.flags & 128) !== 0, c = a.rendering, c === null)
          if (s) Ar(a, !1);
          else {
            if (at !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = Xo(e), c !== null) {
                  for (t.flags |= 128, Ar(a, !1), e = c.updateQueue, t.updateQueue = e, cs(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    tm(i, e), i = i.sibling;
                  return Rr(
                    t,
                    At.current & 1 | 2
                  ), De && ci(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && Jt() > Ss && (t.flags |= 128, s = !0, Ar(a, !1), t.lanes = 4194304);
          }
        else {
          if (!s)
            if (e = Xo(c), e !== null) {
              if (t.flags |= 128, s = !0, e = e.updateQueue, t.updateQueue = e, cs(t, e), Ar(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !c.alternate && !De)
                return Ke(t), null;
            } else
              2 * Jt() - a.renderingStartTime > Ss && i !== 536870912 && (t.flags |= 128, s = !0, Ar(a, !1), t.lanes = 4194304);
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
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Jt(), e.sibling = null, c = At.current, c = s ? c & 1 | 2 : c & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !i || De ? Rr(t, c) : (i = c, Be(Tt, t), Be(At, i), It === null && (It = t)), De && ci(t, a.treeForkCount), e;
        }
        return Ke(t), null;
      case 22:
      case 23:
        return ln(t), Eu(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (Ke(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ke(t), i = t.updateQueue, i !== null && cs(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== i && (t.flags |= 2048), e !== null && et(Tl), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), di(dt), Ke(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ke(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function M_(e, t) {
    switch (fu(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return di(dt), Xl(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return go(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (ln(t), t.alternate === null)
            throw Error(o(340));
          wl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (ln(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          wl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Du(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Xl(), null;
      case 10:
        return di(t.type), null;
      case 22:
      case 23:
        return ln(t), Eu(), e !== null && et(Tl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return di(dt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Th(e, t) {
    switch (fu(t), t.tag) {
      case 3:
        di(dt), Xl();
        break;
      case 26:
      case 27:
      case 5:
        go(t);
        break;
      case 4:
        Xl();
        break;
      case 31:
        t.memoizedState !== null && ln(t);
        break;
      case 13:
        ln(t);
        break;
      case 19:
        Du(t);
        break;
      case 10:
        di(t.type);
        break;
      case 22:
      case 23:
        ln(t), Eu(), e !== null && et(Tl);
        break;
      case 24:
        di(dt);
    }
  }
  function Or(e, t) {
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
    } catch (_) {
      Fe(t, t.return, _);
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
            var m = a.inst, _ = m.destroy;
            if (_ !== void 0) {
              m.destroy = void 0, s = t;
              var T = i, H = _;
              try {
                H();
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
  function Ah(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        xm(t, i);
      } catch (a) {
        Fe(e, e.return, a);
      }
    }
  }
  function Oh(e, t, i) {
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
  function Pn(e, t) {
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
            var s = e.stateNode, c = ri(e.memoizedProps, s);
            (s.ref === null || s.ref.name !== c) && (s.ref = Lv(c)), a = s.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var m = new cn(e);
              y(
                e.child,
                !1,
                C1,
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
    } catch (_) {
      Fe(e, t, _);
    }
  }
  function Ot(e, t) {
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
  function us(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        Gv(
          e.stateNode,
          t[i]
        );
  }
  function Nh(e) {
    for (var t = e.return; t !== null && (ad(t) && Gv(e.stateNode, t.stateNode), !ld(t)); )
      t = t.return;
  }
  function Nr(e) {
    for (var t = e.return; t !== null && (ad(t) && w1(e.stateNode, t.stateNode), !ld(t)); )
      t = t.return;
  }
  function ld(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function ad(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function rd(e) {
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
  function od(e, t, i) {
    try {
      var a = e.stateNode;
      a1(a, e.type, i, t), a[kt] = t;
    } catch (s) {
      Fe(e, e.return, s);
    }
  }
  function Mh(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ji(e.type) || e.tag === 4;
  }
  function sd(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Mh(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Ji(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function cd(e, t, i, a) {
    var s = e.tag;
    if (s === 5 || s === 6)
      s = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(s, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(s), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Bn)), us(e, a), He = !0;
    else if (s !== 4 && (s === 27 && (us(e, a), a = null, Ji(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (cd(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        cd(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function ds(e, t, i, a) {
    var s = e.tag;
    if (s === 5 || s === 6)
      s = e.stateNode, t ? i.insertBefore(s, t) : i.appendChild(s), us(e, a), He = !0;
    else if (s !== 4 && (s === 27 && (us(e, a), a = null, Ji(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (ds(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        ds(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function zh(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var a = e.type, s = t.attributes; s.length; )
        t.removeAttributeNode(s[0]);
      Nt(t, a, i), t[jt] = e, t[kt] = i;
    } catch (c) {
      Fe(e, e.return, c);
    }
  }
  var fs = !1, an = null;
  function Ih(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (fs = !0);
  }
  var Un = null;
  function Bh() {
    var e = Un;
    return Un = null, e;
  }
  var Ft = 0;
  function ya(e, t, i, a, s) {
    return Ft = 0, Hh(
      e.child,
      t,
      i,
      a,
      s
    );
  }
  function Hh(e, t, i, a, s) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var m = e.stateNode;
        if (a !== null) {
          var _ = Yd(m);
          a.push(_), _.view && (c = !0);
        } else
          c || Yd(m).view && (c = !0);
        fs = !0, Bv(
          m,
          Ft === 0 ? t : t + "_" + Ft,
          i
        ), Ft++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && s || Hh(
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
      e.tag === 5 ? Hv(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || kn(
        e.child,
        t
      )), e = e.sibling;
  }
  function ps(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (ps(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(o(544));
          var i = t.name;
          t = oi(t.default, t.share), t !== "none" && (ya(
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
  function ud(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, a = e.memoizedProps, s = ri(a, i), c = oi(
        a.default,
        i.paired ? a.share : a.enter
      );
      c !== "none" ? ya(e, s, c, null, !1) ? (ps(e), i.paired || t || Ea(e, a.onEnter)) : kn(e.child, !1) : ps(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        ud(e, t), e = e.sibling;
    else ps(e);
  }
  function dd(e) {
    if (an !== null && an.size !== 0) {
      var t = an;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, a = i.name;
              if (a != null && a !== "auto") {
                var s = t.get(a);
                if (s !== void 0) {
                  var c = oi(
                    i.default,
                    i.share
                  );
                  if (c !== "none" && (ya(
                    e,
                    a,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, s.paired = c, c.paired = s, Ea(e, i.onShare)) : kn(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            dd(e);
          }
          e = e.sibling;
        }
    }
  }
  function fd(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = ri(t, e.stateNode), a = an !== null ? an.get(i) : void 0, s = oi(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      s !== "none" && (ya(e, i, s, null, !1) ? a !== void 0 ? (s = e.stateNode, a.paired = s, s.paired = a, an.delete(i), Ea(e, t.onShare)) : Ea(e, t.onExit) : kn(e.child, !1)), an !== null && dd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        fd(e), e = e.sibling;
    else
      an !== null && dd(e);
  }
  function Lh(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = ri(t, e.stateNode);
        t = oi(t.default, t.update), e.flags &= -5, t !== "none" && ya(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Lh(e);
      e = e.sibling;
    }
  }
  function pd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, kn(e.child, !1));
          }
          pd(e);
        }
        e = e.sibling;
      }
  }
  function gs(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, kn(e.child, !1), pd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        gs(e), e = e.sibling;
    else pd(e);
  }
  function Ph(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? kn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Ph(e), e = e.sibling;
  }
  function gd(e, t, i, a, s, c, m) {
    for (var _ = !1; t !== null; ) {
      if (t.tag === 5) {
        var T = t.stateNode;
        if (c !== null && Ft < c.length) {
          var H = c[Ft], F = Yd(T);
          (H.view || F.view) && (_ = !0);
          var Y;
          if (Y = (e.flags & 4) === 0)
            if (F.clip) Y = !0;
            else {
              Y = H.rect;
              var I = F.rect;
              Y = Y.y !== I.y || Y.x !== I.x || Y.height !== I.height || Y.width !== I.width;
            }
          Y && (e.flags |= 4), F.abs ? F = !H.abs : (H = H.rect, F = F.rect, F = H.height !== F.height || H.width !== F.width), F && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Bv(
          T,
          Ft === 0 ? i : i + "_" + Ft,
          s
        ), _ && (e.flags & 4) !== 0 || (Un === null && (Un = []), Un.push(
          T,
          Ft === 0 ? a : a + "_" + Ft,
          t.memoizedProps
        )), Ft++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && m ? e.flags |= t.flags & 32 : gd(
        e,
        t.child,
        i,
        a,
        s,
        c,
        m
      ) && (_ = !0));
      t = t.sibling;
    }
    return _;
  }
  function Uh(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, a = e.stateNode, s = ri(i, a), c = oi(i.default, i.update), m;
        m = e.memoizedState, e.memoizedState = null, a = e;
        var _ = e.child;
        Ft = 0, s = gd(
          a,
          _,
          s,
          s,
          c,
          m,
          !1
        ), (e.flags & 4) !== 0 && s && Ea(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Uh(e);
      e = e.sibling;
    }
  }
  var _t = !1, ke = !1, Vn = !1, md = !1, kh = typeof WeakSet == "function" ? WeakSet : Set, Ct = null, Fn = !1, Mr = !1, ms = !1, hd = !1;
  function z_(e, t, i) {
    if (e = e.containerInfo, kd = Ba, e = qg(e), nu(e)) {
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
            var _ = 0, T = -1, H = -1, F = 0, Y = 0, I = e, k = null;
            t: for (; ; ) {
              for (var ne; I !== a || c !== 0 && I.nodeType !== 3 || (T = _ + c), I !== m || s !== 0 && I.nodeType !== 3 || (H = _ + s), I.nodeType === 3 && (_ += I.nodeValue.length), (ne = I.firstChild) !== null; )
                k = I, I = ne;
              for (; ; ) {
                if (I === e) break t;
                if (k === a && ++F === c && (T = _), k === m && ++Y === s && (H = _), (ne = I.nextSibling) !== null) break;
                I = k, k = I.parentNode;
              }
              I = ne;
            }
            a = T === -1 || H === -1 ? null : { start: T, end: H };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Vd = { focusedElem: e, selectionRange: a }, Ba = !1, i = (i & 335544064) === i, Ct = t, t = i ? 9270 : 1024; Ct !== null; ) {
      if (e = Ct, i && (a = e.deletions, a !== null))
        for (c = 0; c < a.length; c++)
          i && fd(a[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && Ih(e), hs(i);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && i && fd(a), hs(i);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            i && Ih(e), hs(i);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, Ct = a) : (i && Lh(e), hs(i));
      }
    }
    an = null;
  }
  function hs(e) {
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
            } catch (_) {
              Fe(t, t.return, _);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, i = a.nodeType, i === 9)
              Qd(a);
            else if (i === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Qd(a);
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
          i && a !== null && (i = ri(
            a.memoizedProps,
            a.stateNode
          ), s = t.memoizedProps, s = oi(s.default, s.update), s !== "none" && ya(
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
  function Vh(e, t, i) {
    var a = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Gn(e, i), a & 4 && Or(5, i);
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
        a & 64 && Ah(i), a & 512 && Pn(i, i.return);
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
            xm(e, t);
          } catch (m) {
            Fe(i, i.return, m);
          }
        }
        break;
      case 27:
        t === null && a & 4 && zh(i);
      case 26:
      case 5:
        Gn(e, i), t === null && a & 4 && rd(i), a & 512 && Pn(i, i.return);
        break;
      case 12:
        Gn(e, i);
        break;
      case 31:
        Gn(e, i), a & 4 && Yh(e, i);
        break;
      case 13:
        Gn(e, i), a & 4 && $h(e, i), a & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = Y_.bind(
          null,
          i
        ), j1(e, i))));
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
        Gn(e, i), a & 512 && Pn(i, i.return);
        break;
      case 7:
        a & 512 && Pn(i, i.return);
      default:
        Gn(e, i);
    }
  }
  function vd(e, t) {
    for (e = e.child; e !== null; )
      Fh(e, t), e = e.sibling;
  }
  function Fh(e, t) {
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
        yd(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, He = !0;
        } catch (T) {
          Fe(e, e.return, T);
        }
        break;
      case 18:
        try {
          var _ = e.stateNode;
          t ? Iv(_, !0) : Iv(e.stateNode, !1);
        } catch (T) {
          Fe(e, e.return, T);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && vd(e, t);
        break;
      default:
        vd(e, t);
    }
  }
  function yd(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, a = t;
          switch (i.tag) {
            case 4:
              Fh(i, a);
              break e;
            case 22:
              i.memoizedState === null && yd(i, a);
              break e;
            default:
              yd(i, a);
          }
        }
        e = e.sibling;
      }
  }
  function Gh(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Gh(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && So(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var tt = null, Gt = !1;
  function jn(e, t, i) {
    for (i = i.child; i !== null; )
      qh(e, t, i), i = i.sibling;
  }
  function qh(e, t, i) {
    if (Wt && typeof Wt.onCommitFiberUnmount == "function")
      try {
        Wt.onCommitFiberUnmount(nr, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        ke || Ot(i, t), jn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !ke && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        ke || Ot(i, t), Nr(i);
        var a = tt, s = Gt;
        Ji(i.type) && (tt = i.stateNode, Gt = !1), jn(
          e,
          t,
          i
        ), Qv(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), tt = a, Gt = s;
        break;
      case 5:
        ke || Ot(i, t), Nr(i);
      case 6:
        if (i.tag === 6 && Nr(i), a = tt, s = Gt, tt = null, jn(
          e,
          t,
          i
        ), tt = a, Gt = s, tt !== null)
          if (Gt)
            try {
              (tt.nodeType === 9 ? tt.body : tt.nodeName === "HTML" ? tt.ownerDocument.body : tt).removeChild(i.stateNode), He = !0;
            } catch (c) {
              Fe(
                i,
                t,
                c
              );
            }
          else
            try {
              tt.removeChild(i.stateNode), He = !0;
            } catch (c) {
              Fe(
                i,
                t,
                c
              );
            }
        break;
      case 18:
        tt !== null && (Gt ? (e = tt, zv(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Ha(e)) : zv(tt, i.stateNode));
        break;
      case 4:
        a = tt, s = Gt, tt = i.stateNode.containerInfo, Gt = !0, jn(
          e,
          t,
          i
        ), tt = a, Gt = s;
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
        ke || (Ot(i, t), a = i.stateNode, typeof a.componentWillUnmount == "function" && Oh(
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
        Ot(i, t), jn(
          e,
          t,
          i
        );
        break;
      case 7:
        ke || Ot(i, t), jn(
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
  function Yh(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Ha(e);
      } catch (i) {
        Fe(t, t.return, i);
      }
    }
  }
  function $h(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Ha(e);
      } catch (i) {
        Fe(t, t.return, i);
      }
  }
  function I_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new kh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new kh()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function vs(e, t) {
    var i = I_(e);
    t.forEach(function(a) {
      if (!i.has(a)) {
        i.add(a);
        var s = $_.bind(null, e, a);
        a.then(s, s);
      }
    });
  }
  function Pt(e, t, i) {
    var a = t.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var c = a[s], m = e, _ = t, T = _;
        e: for (; T !== null; ) {
          switch (T.tag) {
            case 27:
              if (Ji(T.type)) {
                tt = T.stateNode, Gt = !1;
                break e;
              }
              break;
            case 5:
              tt = T.stateNode, Gt = !1;
              break e;
            case 3:
            case 4:
              tt = T.stateNode.containerInfo, Gt = !0;
              break e;
          }
          T = T.return;
        }
        if (tt === null) throw Error(o(160));
        qh(m, _, c), tt = null, Gt = !1, m = c.alternate, m !== null && (m.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Xh(t, e, i), t = t.sibling;
  }
  var Dn = null;
  function Xh(e, t, i) {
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
        Pt(t, e, i), Ut(e), s & 4 && (qi(3, e, e.return), Or(3, e), qi(5, e, e.return));
        break;
      case 1:
        Pt(t, e, i), Ut(e), s & 512 && (ke || a === null || Ot(a, a.return)), s & 64 && _t && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (c = Dn, Pt(t, e, i), Ut(e), s & 512 && (ke || a === null || Ot(a, a.return)), s & 4)
          if (s = a !== null ? a.memoizedState : null, i = e.memoizedState, a === null)
            if (i === null)
              if (e.stateNode === null)
                if (_t)
                  e.stateNode = Ov(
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
                        a = s.getElementsByTagName("title")[0], (!a || a[ar] || a[jt] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = s.createElement(t), s.head.insertBefore(
                          a,
                          s.querySelector("head > title")
                        )), Nt(a, t, i), a[jt] = e, bt(a), t = a;
                        break e;
                      case "link":
                        if (c = ty(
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
                        a = s.createElement(t), Nt(a, t, i), s.head.appendChild(a);
                        break;
                      case "meta":
                        if (c = ty(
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
                        a = s.createElement(t), Nt(a, t, i), s.head.appendChild(a);
                        break;
                      default:
                        throw Error(o(468, t));
                    }
                    a[jt] = e, bt(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                _t || nf(c, e.type, e.stateNode);
            else
              e.stateNode = ey(
                c,
                i,
                e.memoizedProps
              );
          else
            s !== i ? (s === null ? (t = a.stateNode, t === null || ke || t.parentNode.removeChild(t)) : s.count--, i === null ? _t || nf(c, e.type, e.stateNode) : ey(c, i, e.memoizedProps)) : i === null && e.stateNode !== null && od(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        Pt(t, e, i), Ut(e), s & 512 && (ke || a === null || Ot(a, a.return)), a !== null && s & 4 && od(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (c = Vn, Vn = !1, Pt(t, e, i), Vn = c, Ut(e), s & 512 && (ke || a === null || Ot(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            ea(t, ""), He = !0;
          } catch (F) {
            Fe(e, e.return, F);
          }
        }
        s & 4 && e.stateNode != null && (t = e.memoizedProps, od(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), s & 1024 && (md = !0);
        break;
      case 6:
        if (Pt(t, e, i), Ut(e), s & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, He = !0;
          } catch (F) {
            Fe(e, e.return, F);
          }
        }
        break;
      case 3:
        if (He = !1, Ns = null, c = Dn, Dn = Vr(t.containerInfo), Pt(t, e, i), Dn = c, Ut(e), s & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            Ha(t.containerInfo);
          } catch (F) {
            Fe(e, e.return, F);
          }
        md && (md = !1, Qh(e)), He = !1;
        break;
      case 4:
        s = Vn, Vn = _t, a = mg(), c = Dn, Dn = Vr(
          e.stateNode.containerInfo
        ), Pt(t, e, i), Ut(e), Dn = c, He && Mr && (ms = !0), He = a, Vn = s;
        break;
      case 12:
        Pt(t, e, i), Ut(e);
        break;
      case 31:
        Pt(t, e, i), Ut(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, vs(e, t)));
        break;
      case 13:
        Pt(t, e, i), Ut(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (bs = Jt()), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, vs(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, m = a !== null && a.memoizedState !== null;
        var _ = _t, T = ke, H = Vn;
        _t = _ || c, Vn = H || c, ke = T || m, Pt(t, e, i), ke = T, Vn = H, _t = _, Ut(e), s & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || a === null || m || _t || ke || (t = m || ke, i = _t, a = ke, _t = c || _t, ke = t, Yi(e, 2), _t = i, ke = a), !c && Vn || vd(e, c)), s & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, vs(e, i))));
        break;
      case 19:
        Pt(t, e, i), Ut(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, vs(e, t)));
        break;
      case 30:
        s & 512 && (ke || a === null || Ot(a, a.return)), s = mg(), c = Mr, m = (i & 335544064) === i, _ = e.memoizedProps, Mr = m && oi(
          _.default,
          _.update
        ) !== "none", Pt(t, e, i), Ut(e), m && a !== null && He && (e.flags |= 4), Mr = c, He = s;
        break;
      case 21:
        break;
      case 7:
        s & 512 && (ke || a === null || Ot(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        Pt(t, e, i), Ut(e);
    }
  }
  function Ut(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, a = e.return; a !== null; ) {
          if (Mh(a)) {
            i = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = e.return; s !== null; ) {
          if (ad(s)) {
            var c = s.stateNode;
            a === null ? a = [c] : a.push(c);
          }
          if (ld(s)) break;
          s = s.return;
        }
        var m = a;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var _ = i.stateNode, T = sd(e);
            ds(
              e,
              T,
              _,
              m
            );
            break;
          case 5:
            var H = i.stateNode;
            i.flags & 32 && (ea(H, ""), i.flags &= -33);
            var F = sd(e);
            ds(
              e,
              F,
              H,
              m
            );
            break;
          case 3:
          case 4:
            var Y = i.stateNode.containerInfo, I = sd(e);
            cd(
              e,
              I,
              Y,
              m
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (k) {
        Fe(e, e.return, k);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Qh(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Qh(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ba = !0, t.reset(), Ba = !1), e = e.sibling;
      }
  }
  function xa(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Zh(t, e), t = t.sibling;
    else Uh(t);
  }
  function Zh(e, t) {
    var i = e.alternate;
    if (i === null) ud(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (hd = Fn = !1, Bh(), xa(t, e), !Fn && !ms) {
            if (e = Un, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                i = e[a];
                var s = e[a + 1];
                Hv(i, e[a + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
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
            )), hd = !0;
          }
          Un = null;
          break;
        case 5:
          xa(t, e);
          break;
        case 4:
          a = Fn, Fn = !1, xa(t, e), Fn && (ms = !0), Fn = a;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? ud(e, !1) : xa(t, e));
          break;
        case 30:
          a = Fn, s = Bh(), Fn = !1, xa(t, e), Fn && (e.flags |= 4);
          var c = e.memoizedProps, m = e.stateNode;
          t = ri(c, m), m = ri(i.memoizedProps, m);
          var _ = oi(c.default, c.update);
          _ === "none" ? t = !1 : (c = i.memoizedState, i.memoizedState = null, i = e.child, Ft = 0, t = gd(
            e,
            i,
            t,
            m,
            _,
            c,
            !0
          ), Ft !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Ea(
            e,
            e.memoizedProps.onUpdate
          ), Un = s) : s !== null && (s.push.apply(s, Un), Un = s), Fn = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          xa(t, e);
      }
  }
  function Gn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Vh(e, t.alternate, t), t = t.sibling;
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
          Ot(i, i.return);
          var s = i.stateNode;
          typeof s.componentWillUnmount == "function" && Oh(
            i,
            i.return,
            s
          ), Yi(
            i,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && Qv(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          Ot(i, i.return), i.tag !== 5 && i.tag !== 27 || Nr(i), Yi(
            i,
            a
          );
          break;
        case 6:
          Nr(i);
          break;
        case 26:
          Ot(i, i.return), s = i.stateNode, i.memoizedState !== null || s === null || ke || s.parentNode.removeChild(s), Yi(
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
          Ot(i, i.return), Yi(
            i,
            a
          );
          break;
        case 7:
          Ot(i, i.return);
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
      var a = t.alternate, s = e, c = t, m = c.flags, _ = (i & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          Tn(
            s,
            c,
            i
          ), Or(4, c);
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
              var H = s.shared.hiddenCallbacks;
              if (H !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < H.length; s++)
                  ym(H[s], T);
            } catch (F) {
              Fe(a, a.return, F);
            }
          }
          _ && m & 64 && Ah(c), Pn(c, c.return);
          break;
        case 27:
          (i & 2) !== 0 && zh(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || Nh(c), Tn(
            s,
            c,
            i
          ), _ && a === null && m & 4 && rd(c), Pn(c, c.return);
          break;
        case 6:
          Nh(c);
          break;
        case 26:
          T = c.stateNode, c.memoizedState !== null || T === null || _t || nf(
            Vr(T.ownerDocument),
            c.type,
            T
          ), Tn(
            s,
            c,
            i
          ), _ && a === null && m & 4 && rd(c), Pn(c, c.return);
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
          ), _ && m & 4 && Yh(s, c);
          break;
        case 13:
          Tn(
            s,
            c,
            i
          ), _ && m & 4 && $h(s, c);
          break;
        case 22:
          c.memoizedState === null && Tn(
            s,
            c,
            i
          ), Pn(c, c.return);
          break;
        case 30:
          Tn(
            s,
            c,
            i
          ), Pn(c, c.return);
          break;
        case 7:
          Pn(c, c.return);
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
  function xd(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && yr(i));
  }
  function bd(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && yr(e));
  }
  function bn(e, t, i, a) {
    var s = (i & 335544064) === i;
    if (t.subtreeFlags & (s ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Kh(
          e,
          t,
          i,
          a
        ), t = t.sibling;
    else s && Ph(t);
  }
  function Kh(e, t, i, a) {
    var s = (i & 335544064) === i;
    s && t.alternate === null && t.return !== null && t.return.alternate !== null && gs(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        bn(
          e,
          t,
          i,
          a
        ), c & 2048 && Or(9, t);
        break;
      case 1:
        bn(
          e,
          t,
          i,
          a
        );
        break;
      case 3:
        bn(
          e,
          t,
          i,
          a
        ), s && hd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && yr(c)));
        break;
      case 12:
        if (c & 2048) {
          bn(
            e,
            t,
            i,
            a
          ), c = t.stateNode;
          try {
            var m = t.memoizedProps, _ = m.id, T = m.onPostCommit;
            typeof T == "function" && T(
              _,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (H) {
            Fe(t, t.return, H);
          }
        } else
          bn(
            e,
            t,
            i,
            a
          );
        break;
      case 31:
        bn(
          e,
          t,
          i,
          a
        );
        break;
      case 13:
        bn(
          e,
          t,
          i,
          a
        );
        break;
      case 23:
        break;
      case 22:
        m = t.stateNode, _ = t.alternate, t.memoizedState !== null ? (s && _ !== null && _.memoizedState === null && gs(_), m._visibility & 2 ? bn(
          e,
          t,
          i,
          a
        ) : zr(
          e,
          t
        )) : (s && _ !== null && _.memoizedState !== null && gs(t), m._visibility & 2 ? bn(
          e,
          t,
          i,
          a
        ) : (m._visibility |= 2, ba(
          e,
          t,
          i,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && xd(_, t);
        break;
      case 24:
        bn(
          e,
          t,
          i,
          a
        ), c & 2048 && bd(t.alternate, t);
        break;
      case 30:
        s && (c = t.alternate, c !== null && (kn(c.child, !0), kn(t.child, !0))), bn(
          e,
          t,
          i,
          a
        );
        break;
      default:
        bn(
          e,
          t,
          i,
          a
        );
    }
  }
  function ba(e, t, i, a, s) {
    for (s = s && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, m = t, _ = i, T = a, H = m.flags;
      switch (m.tag) {
        case 0:
        case 11:
        case 15:
          ba(
            c,
            m,
            _,
            T,
            s
          ), Or(8, m);
          break;
        case 23:
          break;
        case 22:
          var F = m.stateNode;
          m.memoizedState !== null ? F._visibility & 2 ? ba(
            c,
            m,
            _,
            T,
            s
          ) : zr(
            c,
            m
          ) : (F._visibility |= 2, ba(
            c,
            m,
            _,
            T,
            s
          )), s && H & 2048 && xd(
            m.alternate,
            m
          );
          break;
        case 24:
          ba(
            c,
            m,
            _,
            T,
            s
          ), s && H & 2048 && bd(m.alternate, m);
          break;
        default:
          ba(
            c,
            m,
            _,
            T,
            s
          );
      }
      t = t.sibling;
    }
  }
  function zr(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, a = t, s = a.flags;
        switch (a.tag) {
          case 22:
            zr(i, a), s & 2048 && xd(
              a.alternate,
              a
            );
            break;
          case 24:
            zr(i, a), s & 2048 && bd(a.alternate, a);
            break;
          default:
            zr(i, a);
        }
        t = t.sibling;
      }
  }
  var Il = 8192;
  function Bl(e, t, i) {
    if (e.subtreeFlags & Il)
      for (e = e.child; e !== null; )
        Jh(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function Jh(e, t, i) {
    switch (e.tag) {
      case 26:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e.memoizedState !== null ? k1(
          i,
          Dn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && ay(i, e)));
        break;
      case 5:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e = e.stateNode, (t & 335544128) === t && ay(i, e));
        break;
      case 3:
      case 4:
        var a = Dn;
        Dn = Vr(e.stateNode.containerInfo), Bl(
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
          s.paired = null, an === null && (an = /* @__PURE__ */ new Map()), an.set(a, s);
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
  function Wh(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Ir(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, tv(
            a,
            e
          );
        }
      Wh(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        ev(e), e = e.sibling;
  }
  function ev(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Ir(e), e.flags & 2048 && qi(9, e, e.return);
        break;
      case 3:
        Ir(e);
        break;
      case 12:
        Ir(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, ys(e)) : Ir(e);
        break;
      default:
        Ir(e);
    }
  }
  function ys(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, tv(
            a,
            e
          );
        }
      Wh(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          qi(8, t, t.return), ys(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, ys(t));
          break;
        default:
          ys(t);
      }
      e = e.sibling;
    }
  }
  function tv(e, t) {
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
          yr(i.memoizedState.cache);
      }
      if (a = i.child, a !== null) a.return = i, Ct = a;
      else
        e: for (i = e; Ct !== null; ) {
          a = Ct;
          var s = a.sibling, c = a.return;
          if (Gh(a), a === i) {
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
  var B_ = {
    getCacheForType: function(e) {
      var t = Dt(dt), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return Dt(dt).controller.signal;
    }
  }, H_ = typeof WeakMap == "function" ? WeakMap : Map, Le = 0, Qe = null, Ae = null, Me = 0, Ve = 0, rn = null, $i = !1, Sa = !1, Sd = !1, hi = 0, at = 0, Xi = 0, Hl = 0, xs = 0, on = 0, _a = 0, Br = null, qt = null, _d = !1, bs = 0, nv = 0, Ss = 1 / 0, _s = null, Qi = null, nt = 0, An = null, Ll = null, qn = 0, Cd = 0, wd = null, iv = null, Ca = null, wa = null, Ra = null, Hr = 0, Cs = null;
  function sn() {
    return (Le & 2) !== 0 && Me !== 0 ? Me & -Me : W.T !== null ? zd() : rg();
  }
  function lv() {
    if (on === 0)
      if ((Me & 536870912) === 0 || De) {
        var e = vo;
        vo <<= 1, (vo & 3932160) === 0 && (vo = 262144), on = e;
      } else on = 536870912;
    return e = Tt.current, e !== null && (e.flags |= 32), on;
  }
  function Ea(e, t) {
    if (t != null) {
      var i = e.stateNode, a = i.ref;
      a === null && (a = i.ref = Lv(
        ri(e.memoizedProps, i)
      )), wa === null && (wa = []), wa.push(t.bind(null, a));
    }
  }
  function Yt(e, t, i) {
    (e === Qe && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null) && (ja(e, 0), Zi(
      e,
      Me,
      on,
      !1
    )), lr(e, i), ((Le & 2) === 0 || e !== Qe) && (e === Qe && ((Le & 2) === 0 && (Hl |= i), at === 4 && Zi(
      e,
      Me,
      on,
      !1
    )), Yn(e));
  }
  function av(e, t, i) {
    if ((Le & 6) !== 0) throw Error(o(327));
    var a = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || ir(e, t), s = a ? U_(e, t) : Ed(e, t, !0), c = a;
    do {
      if (s === 0) {
        Sa && !a && Zi(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, c && !L_(i)) {
          s = Ed(e, t, !1), c = !1;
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
              var _ = e;
              s = Br;
              var T = _.current.memoizedState.isDehydrated;
              if (T && (ja(_, m).flags |= 256), m = Ed(
                _,
                m,
                !1
              ), m !== 2 && m !== 6) {
                if (Sd && !T) {
                  _.errorRecoveryDisabledLanes |= c, Hl |= c, s = 4;
                  break e;
                }
                c = qt, qt = s, c !== null && (qt === null ? qt = c : qt.push.apply(
                  qt,
                  c
                ));
              }
              s = m;
            }
            if (c = !1, s !== 2) continue;
          }
        }
        if (s === 1) {
          ja(e, 0), Zi(e, t, 0, !0);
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
                on,
                !$i
              );
              break e;
            case 2:
              qt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (s = bs + 300 - Jt(), 10 < s)) {
            if (Zi(
              a,
              t,
              on,
              !$i
            ), xo(a, 0, !0) !== 0) break e;
            qn = t, a.timeoutHandle = qd(
              rv.bind(
                null,
                a,
                i,
                qt,
                _s,
                _d,
                t,
                on,
                Hl,
                _a,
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
          rv(
            a,
            i,
            qt,
            _s,
            _d,
            t,
            on,
            Hl,
            _a,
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
  function rv(e, t, i, a, s, c, m, _, T, H, F, Y, I, k) {
    e.timeoutHandle = -1;
    var ne = t.subtreeFlags, de = (c & 335544064) === c;
    if (Y = null, (de || ne & 8192 || (ne & 16785408) === 16785408) && (Y = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Bn
    }, an = null, Jh(
      t,
      c,
      Y
    ), de && (ne = Y, de = e.containerInfo, de = (de.nodeType === 9 ? de : de.ownerDocument).__reactViewTransition, de != null && (ne.count++, ne.waitingForViewTransition = !0, ne = qr.bind(ne), de.finished.then(ne, ne))), ne = (c & 62914560) === c ? bs - Jt() : (c & 4194048) === c ? nv - Jt() : 0, ne = V1(
      Y,
      ne
    ), ne !== null)) {
      qn = c, e.cancelPendingCommit = ne(
        gv.bind(
          null,
          e,
          t,
          c,
          i,
          a,
          s,
          m,
          _,
          T,
          H,
          F,
          Y,
          null,
          I,
          k
        )
      ), Zi(e, c, m, !H);
      return;
    }
    gv(
      e,
      t,
      c,
      i,
      a,
      s,
      m,
      _,
      T,
      H,
      F,
      Y
    );
  }
  function L_(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var a = 0; a < i.length; a++) {
          var s = i[a], c = s.getSnapshot;
          s = s.value;
          try {
            if (!nn(c(), s)) return !1;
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
    t = tg(e, t), t &= ~xs, t &= ~Hl, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var s = t; 0 < s; ) {
      var c = 31 - en(s), m = 1 << c;
      a[c] = -1, s &= ~m;
    }
    i !== 0 && ig(e, i, t);
  }
  function ws() {
    return (Le & 6) === 0 ? (Lr(0), !1) : !0;
  }
  function Rd() {
    if (Ae !== null) {
      if (Ve === 0)
        var e = Ae.return;
      else
        e = Ae, ui = Rl = null, Mu(e), pa = null, Sr = 0, e = Ae;
      for (; e !== null; )
        Th(e.alternate, e), e = e.return;
      Ae = null;
    }
  }
  function ja(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, s1(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), qn = 0, Rd(), Qe = e, Ae = i = si(e.current, null), Me = t, Ve = 0, rn = null, $i = !1, Sa = ir(e, t), Sd = !1, _a = on = xs = Hl = Xi = at = 0, qt = Br = null, _d = !1, hi = tg(e, t), No(), i;
  }
  function ov(e, t) {
    Re = null, W.H = is, t === fa || t === Fo ? (t = gm(), Ve = 3) : t === bu ? (t = gm(), Ve = 4) : Ve = t === Xu ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, rn = t, Ae === null && (at = 1, ls(
      e,
      hn(t, e.current)
    ));
  }
  function sv() {
    var e = Tt.current;
    return e === null ? !0 : (Me & 4194048) === Me ? It === null : (Me & 62914560) === Me || (Me & 536870912) !== 0 ? e === It : !1;
  }
  function cv() {
    var e = W.H;
    return W.H = is, e === null ? is : e;
  }
  function uv() {
    var e = W.A;
    return W.A = B_, e;
  }
  function Rs() {
    at = 4, $i || (Me & 4194048) !== Me && Tt.current !== null || (Sa = !0), (Xi & 134217727) === 0 && (Hl & 134217727) === 0 || Qe === null || Zi(
      Qe,
      Me,
      on,
      !1
    );
  }
  function Ed(e, t, i) {
    var a = Le;
    Le |= 2;
    var s = cv(), c = uv();
    (Qe !== e || Me !== t) && (_s = null, ja(e, t)), t = !1;
    var m = at;
    e: do
      try {
        if (Ve !== 0 && Ae !== null) {
          var _ = Ae, T = rn;
          switch (Ve) {
            case 8:
              Rd(), m = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Tt.current === null && (t = !0);
              var H = Ve;
              if (Ve = 0, rn = null, Da(e, _, T, H), i && Sa) {
                m = 0;
                break e;
              }
              break;
            default:
              H = Ve, Ve = 0, rn = null, Da(e, _, T, H);
          }
        }
        P_(), m = at;
        break;
      } catch (F) {
        ov(e, F);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ui = Rl = null, Le = a, W.H = s, W.A = c, Ae === null && (Qe = null, Me = 0, No()), m;
  }
  function P_() {
    for (; Ae !== null; ) dv(Ae);
  }
  function U_(e, t) {
    var i = Le;
    Le |= 2;
    var a = cv(), s = uv();
    Qe !== e || Me !== t ? (_s = null, Ss = Jt() + 500, ja(e, t)) : Sa = ir(
      e,
      t
    );
    e: do
      try {
        if (Ve !== 0 && Ae !== null) {
          t = Ae;
          var c = rn;
          t: switch (Ve) {
            case 1:
              Ve = 0, rn = null, Da(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (fm(c)) {
                Ve = 0, rn = null, fv(t);
                break;
              }
              t = function() {
                Ve !== 2 && Ve !== 9 || Qe !== e || (Ve = 7), Yn(e);
              }, c.then(t, t);
              break e;
            case 3:
              Ve = 7;
              break e;
            case 4:
              Ve = 5;
              break e;
            case 7:
              fm(c) ? (Ve = 0, rn = null, fv(t)) : (Ve = 0, rn = null, Da(e, t, c, 7));
              break;
            case 5:
              var m = null;
              switch (Ae.tag) {
                case 26:
                  m = Ae.memoizedState;
                case 5:
                case 27:
                  var _ = Ae;
                  if (m ? iy(m) : _.stateNode.complete) {
                    Ve = 0, rn = null;
                    var T = _.sibling;
                    if (T !== null) Ae = T;
                    else {
                      var H = _.return;
                      H !== null ? (Ae = H, Es(H)) : Ae = null;
                    }
                    break t;
                  }
              }
              Ve = 0, rn = null, Da(e, t, c, 5);
              break;
            case 6:
              Ve = 0, rn = null, Da(e, t, c, 6);
              break;
            case 8:
              Rd(), at = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        k_();
        break;
      } catch (F) {
        ov(e, F);
      }
    while (!0);
    return ui = Rl = null, W.H = a, W.A = s, Le = i, Ae !== null ? 0 : (Qe = null, Me = 0, No(), at);
  }
  function k_() {
    for (; Ae !== null && !lS(); )
      dv(Ae);
  }
  function dv(e) {
    var t = jh(e.alternate, e, hi);
    e.memoizedProps = e.pendingProps, t === null ? Es(e) : Ae = t;
  }
  function fv(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = bh(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Me
        );
        break;
      case 11:
        t = bh(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Me
        );
        break;
      case 5:
        Mu(t);
        var a = t;
        a === St && (De ? (Lo(a), a.tag === 5 && a.stateNode != null && (Ze = a.stateNode)) : (Lo(a), De = !0));
      default:
        Th(i, t), t = Ae = tm(t, hi), t = jh(i, t, hi);
    }
    e.memoizedProps = e.pendingProps, t === null ? Es(e) : Ae = t;
  }
  function Da(e, t, i, a) {
    ui = Rl = null, Mu(t), pa = null, Sr = 0;
    var s = t.return;
    try {
      if (D_(
        e,
        s,
        t,
        i,
        Me
      )) {
        at = 1, ls(
          e,
          hn(i, e.current)
        ), Ae = null;
        return;
      }
    } catch (c) {
      if (s !== null) throw Ae = s, c;
      at = 1, ls(
        e,
        hn(i, e.current)
      ), Ae = null;
      return;
    }
    t.flags & 32768 ? (De || a === 1 ? e = !0 : Sa || (Me & 536870912) !== 0 ? e = !1 : ($i = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = Tt.current, a !== null && a.tag === 13 && (a.flags |= 16384))), pv(t, e)) : Es(t);
  }
  function Es(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        pv(
          t,
          $i
        );
        return;
      }
      e = t.return;
      var i = N_(
        t.alternate,
        t,
        hi
      );
      if (i !== null) {
        Ae = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Ae = t;
        return;
      }
      Ae = t = e;
    } while (t !== null);
    at === 0 && (at = 5);
  }
  function pv(e, t) {
    do {
      var i = M_(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Ae = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Ae = e;
        return;
      }
      Ae = e = i;
    } while (e !== null);
    at = 6, Ae = null;
  }
  function gv(e, t, i, a, s, c, m, _, T, H, F, Y) {
    e.cancelPendingCommit = null;
    do
      js();
    while (nt !== 0);
    if ((Le & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === Qe && (Ae = Qe = null, Me = 0), Ll = t, An = e, qn = i, wd = s, iv = a, V_(
        e,
        t,
        i,
        m,
        _,
        T,
        Y
      );
    }
  }
  function V_(e, t, i, a, s, c, m) {
    var _ = t.lanes | t.childLanes;
    if (Cd = _, _ |= ou, gS(
      e,
      i,
      _,
      a,
      s,
      c
    ), wa = null, (i & 335544064) === i ? (Ra = h_(e), a = 10262) : (Ra = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, X_(mo, function() {
      return Ad(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), fs = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = W.T, W.T = null, s = ce.p, ce.p = 2, c = Le, Le |= 4;
      try {
        z_(e, t, i);
      } finally {
        Le = c, ce.p = s, W.T = a;
      }
    }
    nt = 1, fs ? Ca = g1(
      m,
      e.containerInfo,
      Ra,
      jd,
      Dd,
      G_,
      Td,
      Ad,
      F_
    ) : (jd(), Dd(), Td());
  }
  function F_(e) {
    if (nt !== 0) {
      var t = An.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function G_() {
    nt === 3 && (nt = 0, Zh(Ll, An), nt = 4);
  }
  function jd() {
    if (nt === 1) {
      nt = 0;
      var e = An, t = Ll, i = qn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = W.T, W.T = null;
        var s = ce.p;
        ce.p = 2;
        var c = Le;
        Le |= 4;
        try {
          Mr = ms = !1, Xh(t, e, i), i = Vd;
          var m = qg(e.containerInfo), _ = i.focusedElem, T = i.selectionRange;
          if (m !== _ && _ && _.ownerDocument && Gg(
            _.ownerDocument.documentElement,
            _
          )) {
            if (T !== null && nu(_)) {
              var H = T.start, F = T.end;
              if (F === void 0 && (F = H), "selectionStart" in _)
                _.selectionStart = H, _.selectionEnd = Math.min(
                  F,
                  _.value.length
                );
              else {
                var Y = _.ownerDocument || document, I = Y && Y.defaultView || window;
                if (I.getSelection) {
                  var k = I.getSelection(), ne = _.textContent.length, de = Math.min(T.start, ne), Ee = T.end === void 0 ? de : Math.min(T.end, ne);
                  !k.extend && de > Ee && (m = Ee, Ee = de, de = m);
                  var B = Fg(
                    _,
                    de
                  ), O = Fg(
                    _,
                    Ee
                  );
                  if (B && O && (k.rangeCount !== 1 || k.anchorNode !== B.node || k.anchorOffset !== B.offset || k.focusNode !== O.node || k.focusOffset !== O.offset)) {
                    var U = Y.createRange();
                    U.setStart(B.node, B.offset), k.removeAllRanges(), de > Ee ? (k.addRange(U), k.extend(O.node, O.offset)) : (U.setEnd(O.node, O.offset), k.addRange(U));
                  }
                }
              }
            }
            for (Y = [], k = _; k = k.parentNode; )
              k.nodeType === 1 && Y.push({
                element: k,
                left: k.scrollLeft,
                top: k.scrollTop
              });
            for (typeof _.focus == "function" && _.focus(), _ = 0; _ < Y.length; _++) {
              var q = Y[_];
              q.element.scrollLeft = q.left, q.element.scrollTop = q.top;
            }
          }
          Ba = !!kd, Vd = kd = null;
        } finally {
          Le = c, ce.p = s, W.T = a;
        }
      }
      e.current = t, nt = 2;
    }
  }
  function Dd() {
    if (nt === 2) {
      nt = 0;
      var e = An, t = Ll, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = W.T, W.T = null;
        var a = ce.p;
        ce.p = 2;
        var s = Le;
        Le |= 4;
        try {
          Vh(e, t.alternate, t);
        } finally {
          Le = s, ce.p = a, W.T = i;
        }
      }
      nt = 3;
    }
  }
  function Td() {
    if (nt === 4 || nt === 3) {
      nt = 0;
      var e = Ca;
      Ca = null, aS();
      var t = An, i = Ll, a = qn, s = iv, c = (a & 335544064) === a ? 10262 : 10256;
      if ((i.subtreeFlags & c) !== 0 || (i.flags & c) !== 0 ? nt = 5 : (nt = 0, Ll = An = null, mv(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (Qi = null), Lc(a), i = i.stateNode, Wt && typeof Wt.onCommitFiberRoot == "function")
        try {
          Wt.onCommitFiberRoot(
            nr,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (s !== null) {
        i = W.T, c = ce.p, ce.p = 2, W.T = null;
        try {
          for (var m = t.onRecoverableError, _ = 0; _ < s.length; _++) {
            var T = s[_];
            m(T.value, {
              componentStack: T.stack
            });
          }
        } finally {
          W.T = i, ce.p = c;
        }
      }
      if (s = wa, m = Ra, Ra = null, s !== null && (wa = null, m === null && (m = []), e !== null))
        for (T = 0; T < s.length; T++)
          i = (0, s[T])(
            m
          ), i !== void 0 && e.finished.finally(i);
      (qn & 3) !== 0 && js(), Yn(t), c = t.pendingLanes, (a & 261930) !== 0 && (c & 42) !== 0 ? t === Cs ? Hr++ : (Hr = 0, Cs = t) : (Hr = 0, Cs = null), Lr(0);
    }
  }
  function mv(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, yr(t)));
  }
  function js() {
    return Ca !== null && (Ca.skipTransition(), Ca = null), jd(), Dd(), Td(), Ad();
  }
  function Ad() {
    if (nt !== 5) return !1;
    var e = An, t = Cd;
    Cd = 0;
    var i = Lc(qn), a = W.T, s = ce.p;
    try {
      ce.p = 32 > i ? 32 : i, W.T = null, i = wd, wd = null;
      var c = An, m = qn;
      if (nt = 0, Ll = An = null, qn = 0, (Le & 6) !== 0) throw Error(o(331));
      var _ = Le;
      if (Le |= 4, ev(c.current), Kh(
        c,
        c.current,
        m,
        i
      ), Le = _, Lr(0, !1), Wt && typeof Wt.onPostCommitFiberRoot == "function")
        try {
          Wt.onPostCommitFiberRoot(nr, c);
        } catch {
        }
      return !0;
    } finally {
      ce.p = s, W.T = a, mv(e, t);
    }
  }
  function hv(e, t, i) {
    t = hn(i, t), t = $u(e.stateNode, t, 2), e = ki(e, t, 2), e !== null && (lr(e, 2), Yn(e));
  }
  function Fe(e, t, i) {
    if (e.tag === 3)
      hv(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          hv(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Qi === null || !Qi.has(a))) {
            e = hn(i, e), i = fh(2), a = ki(t, i, 2), a !== null && (ph(
              i,
              a,
              t,
              e
            ), lr(a, 2), Yn(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function Od(e, t, i) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new H_();
      var s = /* @__PURE__ */ new Set();
      a.set(t, s);
    } else
      s = a.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), a.set(t, s));
    s.has(i) || (Sd = !0, s.add(i), e = q_.bind(null, e, t, i), t.then(e, e));
  }
  function q_(e, t, i) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Qe === e && (Me & i) === i && ((at === 4 || at === 3 && (Me & 62914560) === Me && 300 > Jt() - bs) && (Le & 2) === 0 ? ja(e, 0) : xs |= i, _a === Me && (_a = 0)), Yn(e);
  }
  function vv(e, t) {
    t === 0 && (t = ng()), e = _l(e, t), e !== null && (lr(e, t), Yn(e));
  }
  function Y_(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), vv(e, i);
  }
  function $_(e, t) {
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
    a !== null && a.delete(t), vv(e, i);
  }
  function X_(e, t) {
    return zc(e, t);
  }
  var Ta = null, Aa = null, Nd = !1, Ds = !1, Md = !1, Ki = 0;
  function Yn(e) {
    e !== Aa && e.next === null && (Aa === null ? Ta = Aa = e : Aa = Aa.next = e), Ds = !0, Nd || (Nd = !0, Z_());
  }
  function Lr(e, t) {
    if (!Md && Ds) {
      Md = !0;
      do
        for (var i = !1, a = Ta; a !== null; ) {
          if (e !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var c = 0;
            else {
              var m = a.suspendedLanes, _ = a.pingedLanes;
              c = (1 << 31 - en(42 | e) + 1) - 1, c &= s & ~(m & ~_), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (i = !0, Sv(a, c));
          } else
            c = Me, c = xo(
              a,
              a === Qe ? c : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (c & 3) === 0 || ir(a, c) || (i = !0, Sv(a, c));
          a = a.next;
        }
      while (i);
      Md = !1;
    }
  }
  function Q_() {
    yv();
  }
  function yv() {
    Ds = Nd = !1;
    var e = 0;
    Ki !== 0 && o1() && (e = Ki);
    for (var t = Jt(), i = null, a = Ta; a !== null; ) {
      var s = a.next, c = xv(a, t);
      c === 0 ? (a.next = null, i === null ? Ta = s : i.next = s, s === null && (Aa = i)) : (i = a, (e !== 0 || (c & 3) !== 0) && (Ds = !0)), a = s;
    }
    nt !== 0 && nt !== 5 || Lr(e), Ki !== 0 && (Ki = 0);
  }
  function xv(e, t) {
    for (var i = e.suspendedLanes, a = e.pingedLanes, s = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var m = 31 - en(c), _ = 1 << m, T = s[m];
      T === -1 ? ((_ & i) === 0 || (_ & a) !== 0) && (s[m] = pS(_, t)) : T <= t && (e.expiredLanes |= _), c &= ~_;
    }
    if (t = Qe, i = Me, i = xo(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, i === 0 || e === t && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && Ic(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || ir(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (a !== null && Ic(a), Lc(i)) {
        case 2:
        case 8:
          i = Wp;
          break;
        case 32:
          i = mo;
          break;
        case 268435456:
          i = eg;
          break;
        default:
          i = mo;
      }
      return a = bv.bind(null, e), i = zc(i, a), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return a !== null && a !== null && Ic(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function bv(e, t) {
    if (nt !== 0 && nt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (js() && e.callbackNode !== i)
      return null;
    var a = Me;
    return a = xo(
      e,
      e === Qe ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (av(e, a, t), xv(e, Jt()), e.callbackNode != null && e.callbackNode === i ? bv.bind(null, e) : null);
  }
  function Sv(e, t) {
    if (js()) return null;
    av(e, t, !0);
  }
  function Z_() {
    c1(function() {
      (Le & 6) !== 0 ? zc(
        Jp,
        Q_
      ) : yv();
    });
  }
  function zd() {
    if (Ki === 0) {
      var e = Dl;
      e === 0 && (e = ho, ho <<= 1, (ho & 261888) === 0 && (ho = 256)), Ki = e;
    }
    return Ki;
  }
  function _v(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : wo(e);
  }
  function K_(e, t, i, a, s) {
    if (t === "submit" && i && i.stateNode === s) {
      var c = _v(
        (s[kt] || null).action
      ), m = a.submitter;
      m && (t = (t = m[kt] || null) ? _v(t.formAction) : m.getAttribute("formAction"), t !== null && (c = t, m = null));
      var _ = new Do(
        "action",
        "action",
        null,
        a,
        s
      );
      e.push({
        event: _,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (Ki !== 0) {
                  var T = new FormData(s, m);
                  Vu(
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
                typeof c == "function" && (_.preventDefault(), T = new FormData(s, m), Vu(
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
  for (var Id = 0; Id < ru.length; Id++) {
    var Bd = ru[Id], J_ = Bd.toLowerCase(), W_ = Bd[0].toUpperCase() + Bd.slice(1);
    En(
      J_,
      "on" + W_
    );
  }
  En(Xg, "onAnimationEnd"), En(Qg, "onAnimationIteration"), En(Zg, "onAnimationStart"), En("dblclick", "onDoubleClick"), En("focusin", "onFocus"), En("focusout", "onBlur"), En(s_, "onTransitionRun"), En(c_, "onTransitionStart"), En(u_, "onTransitionCancel"), En(Kg, "onTransitionEnd"), Jl("onMouseEnter", ["mouseout", "mouseover"]), Jl("onMouseLeave", ["mouseout", "mouseover"]), Jl("onPointerEnter", ["pointerout", "pointerover"]), Jl("onPointerLeave", ["pointerout", "pointerover"]), xl(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), xl(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), xl("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), xl(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), xl(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), xl(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Pr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), e1 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Pr)
  );
  function Cv(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var a = e[i], s = a.event;
      a = a.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var m = a.length - 1; 0 <= m; m--) {
            var _ = a[m], T = _.instance, H = _.currentTarget;
            if (_ = _.listener, T !== c && s.isPropagationStopped())
              break e;
            c = _, s.currentTarget = H;
            try {
              c(s);
            } catch (F) {
              Oo(F);
            }
            s.currentTarget = null, c = T;
          }
        else
          for (m = 0; m < a.length; m++) {
            if (_ = a[m], T = _.instance, H = _.currentTarget, _ = _.listener, T !== c && s.isPropagationStopped())
              break e;
            c = _, s.currentTarget = H;
            try {
              c(s);
            } catch (F) {
              Oo(F);
            }
            s.currentTarget = null, c = T;
          }
      }
    }
  }
  function Oe(e, t) {
    var i = t[sg];
    i === void 0 && (i = t[sg] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    i.has(a) || (wv(t, e, 2, !1), i.add(a));
  }
  function Hd(e, t, i) {
    var a = 0;
    t && (a |= 4), wv(
      i,
      e,
      a,
      t
    );
  }
  var Ts = "_reactListening" + Math.random().toString(36).slice(2);
  function Ld(e) {
    if (!e[Ts]) {
      e[Ts] = !0, dg.forEach(function(i) {
        i !== "selectionchange" && (e1.has(i) || Hd(i, !1, e), Hd(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Ts] || (t[Ts] = !0, Hd("selectionchange", !1, t));
    }
  }
  function wv(e, t, i, a) {
    switch (py(t)) {
      case 2:
        var s = Y1;
        break;
      case 8:
        s = $1;
        break;
      default:
        s = af;
    }
    i = s.bind(
      null,
      t,
      i,
      e
    ), s = void 0, !Yc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), a ? s !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: s
    }) : e.addEventListener(t, i, !0) : s !== void 0 ? e.addEventListener(t, i, {
      passive: s
    }) : e.addEventListener(t, i, !1);
  }
  function Pd(e, t, i, a, s) {
    var c = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var m = a.tag;
        if (m === 3 || m === 4) {
          var _ = a.stateNode.containerInfo;
          if (_ === s) break;
          if (m === 4)
            for (m = a.return; m !== null; ) {
              var T = m.tag;
              if ((T === 3 || T === 4) && m.stateNode.containerInfo === s)
                return;
              m = m.return;
            }
          for (; _ !== null; ) {
            if (m = yl(_), m === null) return;
            if (T = m.tag, T === 5 || T === 6 || T === 26 || T === 27) {
              a = c = m;
              continue e;
            }
            _ = _.parentNode;
          }
        }
        a = a.return;
      }
    wg(function() {
      var H = c, F = Gc(i), Y = [];
      e: {
        var I = Jg.get(e);
        if (I !== void 0) {
          var k = Do, ne = e;
          switch (e) {
            case "keypress":
              if (Eo(i) === 0) break e;
            case "keydown":
            case "keyup":
              k = LS;
              break;
            case "focusin":
              ne = "focus", k = Zc;
              break;
            case "focusout":
              ne = "blur", k = Zc;
              break;
            case "beforeblur":
            case "afterblur":
              k = Zc;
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
              k = jg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              k = ES;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              k = FS;
              break;
            case Xg:
            case Qg:
            case Zg:
              k = TS;
              break;
            case Kg:
              k = qS;
              break;
            case "scroll":
            case "scrollend":
              k = wS;
              break;
            case "wheel":
              k = $S;
              break;
            case "copy":
            case "cut":
            case "paste":
              k = OS;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              k = Tg;
              break;
            case "submit":
              k = kS;
              break;
            case "toggle":
            case "beforetoggle":
              k = QS;
          }
          var de = (t & 4) !== 0, Ee = !de && (e === "scroll" || e === "scrollend"), B = de ? I !== null ? I + "Capture" : null : I;
          de = [];
          for (var O = H, U; O !== null; ) {
            var q = O;
            if (U = q.stateNode, q = q.tag, q !== 5 && q !== 26 && q !== 27 || U === null || B === null || (q = or(O, B), q != null && de.push(
              Ur(O, q, U)
            )), Ee) break;
            O = O.return;
          }
          0 < de.length && (I = new k(
            I,
            ne,
            null,
            i,
            F
          ), Y.push({ event: I, listeners: de }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (k = e === "mouseover" || e === "pointerover", I = e === "mouseout" || e === "pointerout", k && i !== Fc && (ne = i.relatedTarget || i.fromElement) && (yl(ne) || ne[Ql]))
            break e;
          (I || k) && (ne = F.window === F ? F : (k = F.ownerDocument) ? k.defaultView || k.parentWindow : window, I ? (k = i.relatedTarget || i.toElement, I = H, k = k ? yl(k) : null, k !== null && (Ee = f(k), de = k.tag, k !== Ee || de !== 5 && de !== 27 && de !== 6) && (k = null)) : (I = null, k = H), I !== k && (de = jg, q = "onMouseLeave", B = "onMouseEnter", O = "mouse", (e === "pointerout" || e === "pointerover") && (de = Tg, q = "onPointerLeave", B = "onPointerEnter", O = "pointer"), Ee = I == null ? ne : rr(I), U = k == null ? ne : rr(k), ne = new de(
            q,
            O + "leave",
            I,
            i,
            F
          ), ne.target = Ee, ne.relatedTarget = U, q = null, yl(F) === H && (de = new de(
            B,
            O + "enter",
            k,
            i,
            F
          ), de.target = U, de.relatedTarget = Ee, q = de), Ee = q, de = I && k ? L(
            I,
            k,
            t1
          ) : null, I !== null && Rv(
            Y,
            ne,
            I,
            de,
            !1
          ), k !== null && Ee !== null && Rv(
            Y,
            Ee,
            k,
            de,
            !0
          )));
        }
        e: {
          if (I = H ? rr(H) : window, k = I.nodeName && I.nodeName.toLowerCase(), k === "select" || k === "input" && I.type === "file")
            var ue = Hg;
          else if (Ig(I))
            if (Lg)
              ue = a_;
            else {
              ue = i_;
              var ze = n_;
            }
          else
            k = I.nodeName, !k || k.toLowerCase() !== "input" || I.type !== "checkbox" && I.type !== "radio" ? H && Vc(H.elementType) && (ue = Hg) : ue = l_;
          if (ue && (ue = ue(e, H))) {
            Bg(
              Y,
              ue,
              i,
              F
            );
            break e;
          }
          ze && ze(e, I, H);
        }
        switch (ze = H ? rr(H) : window, e) {
          case "focusin":
            (Ig(ze) || ze.contentEditable === "true") && (la = ze, iu = H, mr = null);
            break;
          case "focusout":
            mr = iu = la = null;
            break;
          case "mousedown":
            lu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            lu = !1, Yg(Y, i, F);
            break;
          case "selectionchange":
            if (o_) break;
          case "keydown":
          case "keyup":
            Yg(Y, i, F);
        }
        var me;
        if (Jc)
          e: {
            switch (e) {
              case "compositionstart":
                var he = "onCompositionStart";
                break e;
              case "compositionend":
                he = "onCompositionEnd";
                break e;
              case "compositionupdate":
                he = "onCompositionUpdate";
                break e;
            }
            he = void 0;
          }
        else
          ia ? Mg(e, i) && (he = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (he = "onCompositionStart");
        he && (Ag && i.locale !== "ko" && (ia || he !== "onCompositionStart" ? he === "onCompositionEnd" && ia && (me = Rg()) : (Ni = F, $c = "value" in Ni ? Ni.value : Ni.textContent, ia = !0)), ze = As(H, he), 0 < ze.length && (he = new Dg(
          he,
          e,
          null,
          i,
          F
        ), Y.push({ event: he, listeners: ze }), me ? he.data = me : (me = zg(i), me !== null && (he.data = me)))), (me = KS ? JS(e, i) : WS(e, i)) && (he = As(H, "onBeforeInput"), 0 < he.length && (ze = new Dg(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          F
        ), Y.push({
          event: ze,
          listeners: he
        }), ze.data = me)), K_(
          Y,
          e,
          H,
          i,
          F
        );
      }
      Cv(Y, t);
    });
  }
  function Ur(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function As(e, t) {
    for (var i = t + "Capture", a = []; e !== null; ) {
      var s = e, c = s.stateNode;
      if (s = s.tag, s !== 5 && s !== 26 && s !== 27 || c === null || (s = or(e, i), s != null && a.unshift(
        Ur(e, s, c)
      ), s = or(e, t), s != null && a.push(
        Ur(e, s, c)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function t1(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Rv(e, t, i, a, s) {
    for (var c = t._reactName, m = []; i !== null && i !== a; ) {
      var _ = i, T = _.alternate, H = _.stateNode;
      if (_ = _.tag, T !== null && T === a) break;
      _ !== 5 && _ !== 26 && _ !== 27 || H === null || (T = H, s ? (H = or(i, c), H != null && m.unshift(
        Ur(i, H, T)
      )) : s || (H = or(i, c), H != null && m.push(
        Ur(i, H, T)
      ))), i = i.return;
    }
    m.length !== 0 && e.push({ event: t, listeners: m });
  }
  var n1 = /\r\n?/g, i1 = /\u0000|\uFFFD/g;
  function Ev(e) {
    return (typeof e == "string" ? e : "" + e).replace(n1, `
`).replace(i1, "");
  }
  function jv(e, t) {
    return t = Ev(t), Ev(e) === t;
  }
  function Ge(e, t, i, a, s, c) {
    switch (i) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || ea(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && ea(e, "" + a);
        else return;
        break;
      case "className":
        Co(e, "class", a);
        break;
      case "tabIndex":
        Co(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Co(e, i, a);
        break;
      case "style":
        _g(e, a, c);
        return;
      case "data":
        if (t !== "object") {
          Co(e, "data", a);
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
        a = wo(a), e.setAttribute(i, a);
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
        a = wo(a), e.setAttribute(i, a);
        break;
      case "onClick":
        a != null && (e.onclick = Bn);
        return;
      case "onScroll":
        a != null && Oe("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Oe("scrollend", e);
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
        i = wo(a), e.setAttributeNS(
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
        Oe("beforetoggle", e), Oe("toggle", e), _o(e, "popover", a);
        break;
      case "xlinkActuate":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        li(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        li(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        li(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        li(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        _o(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = _S.get(i) || i, _o(e, i, a);
        else return;
    }
    He = !0;
  }
  function Ud(e, t, i, a, s, c) {
    switch (i) {
      case "style":
        _g(e, a, c);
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
        if (typeof a == "string") ea(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          ea(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && Oe("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Oe("scrollend", e);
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
        if (!fg.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (s = i.endsWith("Capture"), c = i.slice(2, s ? i.length - 7 : void 0), t = e[kt] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(c, t, s), typeof a == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(c, a, s);
              break e;
            }
            He = !0, i in e ? e[i] = a : a === !0 ? e.setAttribute(i, "") : _o(e, i, a);
          }
        return;
    }
    He = !0;
  }
  function Nt(e, t, i) {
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
        Oe("error", e), Oe("load", e);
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
        Oe("invalid", e);
        var _ = c = m = s = null, T = null, H = null;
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
                  H = F;
                  break;
                case "value":
                  c = F;
                  break;
                case "defaultValue":
                  _ = F;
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
        yg(
          e,
          c,
          _,
          T,
          H,
          m,
          s,
          !1
        );
        return;
      case "select":
        Oe("invalid", e), a = m = c = null;
        for (s in i)
          if (i.hasOwnProperty(s) && (_ = i[s], _ != null))
            switch (s) {
              case "value":
                c = _;
                break;
              case "defaultValue":
                m = _;
                break;
              case "multiple":
                a = _;
              default:
                Ge(e, t, s, _, i, null);
            }
        t = c, i = m, e.multiple = !!a, t != null ? Wl(e, !!a, t, !1) : i != null && Wl(e, !!a, i, !0);
        return;
      case "textarea":
        Oe("invalid", e), c = s = a = null;
        for (m in i)
          if (i.hasOwnProperty(m) && (_ = i[m], _ != null))
            switch (m) {
              case "value":
                a = _;
                break;
              case "defaultValue":
                s = _;
                break;
              case "children":
                c = _;
                break;
              case "dangerouslySetInnerHTML":
                if (_ != null) throw Error(o(91));
                break;
              default:
                Ge(e, t, m, _, i, null);
            }
        bg(e, a, s, c);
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
        Oe("beforetoggle", e), Oe("toggle", e), Oe("cancel", e), Oe("close", e);
        break;
      case "iframe":
      case "object":
        Oe("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Pr.length; a++)
          Oe(Pr[a], e);
        break;
      case "image":
        Oe("error", e), Oe("load", e);
        break;
      case "details":
        Oe("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Oe("error", e), Oe("load", e);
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
        for (H in i)
          if (i.hasOwnProperty(H) && (a = i[H], a != null))
            switch (H) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                Ge(e, t, H, a, i, null);
            }
        return;
      default:
        if (Vc(t)) {
          for (F in i)
            i.hasOwnProperty(F) && (a = i[F], a !== void 0 && Ud(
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
    for (_ in i)
      i.hasOwnProperty(_) && (a = i[_], a != null && Ge(e, t, _, a, i, null));
  }
  var l1 = {};
  function a1(e, t, i, a) {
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
        var s = null, c = null, m = null, _ = null, T = null, H = null, F = null;
        for (k in i) {
          var Y = i[k];
          if (i.hasOwnProperty(k) && Y != null)
            switch (k) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                T = Y;
              default:
                a.hasOwnProperty(k) || Ge(e, t, k, null, a, Y);
            }
        }
        for (var I in a) {
          var k = a[I];
          if (Y = i[I], a.hasOwnProperty(I) && (k != null || Y != null))
            switch (I) {
              case "type":
                k !== Y && (He = !0), c = k;
                break;
              case "name":
                k !== Y && (He = !0), s = k;
                break;
              case "checked":
                k !== Y && (He = !0), H = k;
                break;
              case "defaultChecked":
                k !== Y && (He = !0), F = k;
                break;
              case "value":
                k !== Y && (He = !0), m = k;
                break;
              case "defaultValue":
                k !== Y && (He = !0), _ = k;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (k != null)
                  throw Error(o(137, t));
                break;
              default:
                k !== Y && Ge(
                  e,
                  t,
                  I,
                  k,
                  a,
                  Y
                );
            }
        }
        Uc(
          e,
          m,
          _,
          T,
          H,
          F,
          c,
          s
        );
        return;
      case "select":
        k = m = _ = I = null;
        for (c in i)
          if (T = i[c], i.hasOwnProperty(c) && T != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                k = T;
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
                c !== T && (He = !0), I = c;
                break;
              case "defaultValue":
                c !== T && (He = !0), _ = c;
                break;
              case "multiple":
                c !== T && (He = !0), m = c;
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
        t = _, i = m, a = k, I != null ? Wl(e, !!i, I, !1) : !!a != !!i && (t != null ? Wl(e, !!i, t, !0) : Wl(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        k = I = null;
        for (_ in i)
          if (s = i[_], i.hasOwnProperty(_) && s != null && !a.hasOwnProperty(_))
            switch (_) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ge(e, t, _, null, a, s);
            }
        for (m in a)
          if (s = a[m], c = i[m], a.hasOwnProperty(m) && (s != null || c != null))
            switch (m) {
              case "value":
                s !== c && (He = !0), I = s;
                break;
              case "defaultValue":
                s !== c && (He = !0), k = s;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (s != null) throw Error(o(91));
                break;
              default:
                s !== c && Ge(e, t, m, s, a, c);
            }
        xg(e, I, k);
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
          if (I = a[T], k = i[T], a.hasOwnProperty(T) && I !== k && (I != null || k != null))
            switch (T) {
              case "selected":
                I !== k && (He = !0), e.selected = I && typeof I != "function" && typeof I != "symbol";
                break;
              default:
                Ge(
                  e,
                  t,
                  T,
                  I,
                  a,
                  k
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
        for (var de in i)
          I = i[de], i.hasOwnProperty(de) && I != null && !a.hasOwnProperty(de) && Ge(e, t, de, null, a, I);
        for (H in a)
          if (I = a[H], k = i[H], a.hasOwnProperty(H) && I !== k && (I != null || k != null))
            switch (H) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (I != null)
                  throw Error(o(137, t));
                break;
              default:
                Ge(
                  e,
                  t,
                  H,
                  I,
                  a,
                  k
                );
            }
        return;
      default:
        if (Vc(t)) {
          for (var Ee in i)
            I = i[Ee], i.hasOwnProperty(Ee) && I !== void 0 && !a.hasOwnProperty(Ee) && Ud(
              e,
              t,
              Ee,
              void 0,
              a,
              I
            );
          for (F in a)
            I = a[F], k = i[F], !a.hasOwnProperty(F) || I === k || I === void 0 && k === void 0 || Ud(
              e,
              t,
              F,
              I,
              a,
              k
            );
          return;
        }
    }
    for (var B in i)
      I = i[B], i.hasOwnProperty(B) && I != null && !a.hasOwnProperty(B) && Ge(e, t, B, null, a, I);
    for (Y in a)
      I = a[Y], k = i[Y], !a.hasOwnProperty(Y) || I === k || I == null && k == null || Ge(e, t, Y, I, a, k);
  }
  function Dv(e) {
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
  function r1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), a = 0; a < i.length; a++) {
        var s = i[a], c = s.transferSize, m = s.initiatorType, _ = s.duration;
        if (c && _ && Dv(m)) {
          for (m = 0, _ = s.responseEnd, a += 1; a < i.length; a++) {
            var T = i[a], H = T.startTime;
            if (H > _) break;
            var F = T.transferSize, Y = T.initiatorType;
            F && Dv(Y) && (T = T.responseEnd, m += F * (T < _ ? 1 : (_ - H) / (T - H)));
          }
          if (--a, t += 8 * (c + m) / (s.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var kd = null, Vd = null;
  function kr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Tv(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Av(e, t) {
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
  function Ov(e, t, i, a) {
    return i = kr(
      i
    ).createElement(e), i[jt] = a, i[kt] = t, Nt(i, e, t), bt(i), i;
  }
  function Fd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Gd = null;
  function o1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Gd ? !1 : (Gd = e, !0) : (Gd = null, !1);
  }
  var qd = typeof setTimeout == "function" ? setTimeout : void 0, s1 = typeof clearTimeout == "function" ? clearTimeout : void 0, Nv = typeof Promise == "function" ? Promise : void 0, Mv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : qd, c1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Nv < "u" ? function(e) {
    return Nv.resolve(null).then(e).catch(u1);
  } : qd;
  function u1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ji(e) {
    return e === "head";
  }
  function zv(e, t) {
    var i = t, a = 0;
    do {
      var s = i.nextSibling;
      if (e.removeChild(i), s && s.nodeType === 8)
        if (i = s.data, i === "/$" || i === "/&") {
          if (a === 0) {
            e.removeChild(s), Ha(t);
            return;
          }
          a--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          a++;
        else if (i === "html")
          Wd(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, Wd(i);
          for (var c = i.firstChild; c; ) {
            var m = c.nextSibling, _ = c.nodeName;
            c[ar] || _ === "SCRIPT" || _ === "STYLE" || _ === "LINK" && c.rel.toLowerCase() === "stylesheet" || i.removeChild(c), c = m;
          }
        } else
          i === "body" && Wd(e.ownerDocument.body);
      i = s;
    } while (i);
    Ha(t);
  }
  function Iv(e, t) {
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
  function Bv(e, t, i) {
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
  function Hv(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function d1(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function Yd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return d1(t, i, e);
  }
  function f1(e) {
    return e.documentElement.clientHeight;
  }
  function p1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function g1(e, t, i, a, s, c, m, _, T) {
    var H = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var F = H.startViewTransition({
        update: function() {
          var I = H.defaultView, k = I.navigation && I.navigation.transition, ne = H.fonts.status;
          a();
          var de = [];
          if (ne === "loaded" && (f1(H), H.fonts.status === "loading" && de.push(H.fonts.ready)), ne = de.length, e !== null)
            for (var Ee = e.suspenseyImages, B = 0, O = 0; O < Ee.length; O++) {
              var U = Ee[O];
              if (!U.complete) {
                var q = U.getBoundingClientRect();
                if (0 < q.bottom && 0 < q.right && q.top < I.innerHeight && q.left < I.innerWidth) {
                  if (B += ly(U), B > Ms) {
                    de.length = ne;
                    break;
                  }
                  U = new Promise(
                    p1.bind(U)
                  ), de.push(U);
                }
              }
            }
          if (0 < de.length)
            return I = Promise.race([
              Promise.all(de),
              new Promise(function(ue) {
                return setTimeout(ue, 500);
              })
            ]).then(s, s), (k ? Promise.allSettled([k.finished, I]) : I).then(c, c);
          if (s(), k)
            return k.finished.then(
              c,
              c
            );
          c();
        },
        types: i
      });
      H.__reactViewTransition = F;
      var Y = [];
      return F.ready.then(
        function() {
          for (var I = H.documentElement.getAnimations({
            subtree: !0
          }), k = 0; k < I.length; k++) {
            var ne = I[k], de = ne.effect, Ee = de.pseudoElement;
            if (Ee != null && Ee.startsWith("::view-transition")) {
              Y.push(ne), ne = de.getKeyframes();
              for (var B = Ee = void 0, O = !0, U = 0; U < ne.length; U++) {
                var q = ne[U], ue = q.width;
                if (Ee === void 0) Ee = ue;
                else if (Ee !== ue) {
                  O = !1;
                  break;
                }
                if (ue = q.height, B === void 0) B = ue;
                else if (B !== ue) {
                  O = !1;
                  break;
                }
                delete q.width, delete q.height, q.transform === "none" && delete q.transform;
              }
              O && Ee !== void 0 && B !== void 0 && (de.setKeyframes(ne), O = getComputedStyle(
                de.target,
                de.pseudoElement
              ), O.width !== Ee || O.height !== B) && (O = ne[0], O.width = Ee, O.height = B, O = ne[ne.length - 1], O.width = Ee, O.height = B, de.setKeyframes(ne));
            }
          }
          m();
        },
        function(I) {
          H.__reactViewTransition === F && (H.__reactViewTransition = null);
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
        for (var I = 0; I < Y.length; I++)
          Y[I].cancel();
        H.__reactViewTransition === F && (H.__reactViewTransition = null), _();
      }), F;
    } catch {
      return a(), s(), m(), null;
    }
  }
  function Pl(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Pl.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : P({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Pl.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), a = [], s = 0; s < i.length; s++) {
      var c = i[s].effect;
      c !== null && c.target === e && c.pseudoElement === t && a.push(i[s]);
    }
    return a;
  }, Pl.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Lv(e) {
    return {
      name: e,
      group: new Pl("group", e),
      imagePair: new Pl("image-pair", e),
      old: new Pl("old", e),
      new: new Pl("new", e)
    };
  }
  function cn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  cn.prototype.addEventListener = function(e, t, i) {
    var a = null, s = null;
    if (!(i != null && typeof i != "boolean" && (a = i.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (Uv(c, e, t, i) === -1) {
        var m = this, _ = t;
        i != null && typeof i != "boolean" && i.once === !0 && (_ = function(T) {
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
        ), a.addEventListener("abort", s, { once: !0 }), s = a.removeEventListener.bind(a, "abort", s)), a = Oa(i), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: _,
          cleanup: s
        }), y(
          this._fragmentFiber.child,
          !1,
          m1,
          e,
          _,
          a
        );
      }
      this._eventListeners = c;
    }
  };
  function m1(e, t, i, a) {
    return E(e).addEventListener(
      t,
      i,
      a
    ), !1;
  }
  cn.prototype.removeEventListener = function(e, t, i) {
    var a = this._eventListeners;
    if (a !== null && (t = Uv(
      a,
      e,
      t,
      i
    ), t !== -1)) {
      var s = a[t];
      i = s.attachedListener;
      var c = s.cleanup;
      s = Oa(s.optionsOrUseCapture), y(
        this._fragmentFiber.child,
        !1,
        h1,
        e,
        i,
        s
      ), a.splice(t, 1), c !== null && c();
    }
  };
  function h1(e, t, i, a) {
    return E(e).removeEventListener(
      t,
      i,
      a
    ), !1;
  }
  function Oa(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Pv(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Uv(e, t, i, a) {
    if (e.length === 0) return -1;
    a = Pv(a);
    for (var s = 0; s < e.length; s++) {
      var c = e[s];
      if (c.type === t && c.listener === i && Pv(c.optionsOrUseCapture) === a)
        return s;
    }
    return -1;
  }
  cn.prototype.dispatchEvent = function(e) {
    var t = x(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = E(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var s = 0; s < i.length; s++) {
          var c = i[s];
          a.addEventListener(
            c.type,
            c.attachedListener,
            Oa(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), i)
        for (s = 0; s < i.length; s++)
          c = i[s], a.removeEventListener(
            c.type,
            c.attachedListener,
            Oa(c.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, cn.prototype.focus = function(e) {
    y(
      this._fragmentFiber.child,
      !0,
      kv,
      e,
      void 0,
      void 0
    );
  };
  function kv(e, t) {
    return e.tag === 6 ? !1 : (e = E(e), D1(e, t));
  }
  cn.prototype.focusLast = function(e) {
    var t = [];
    y(
      this._fragmentFiber.child,
      !0,
      $d,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !kv(t[i], e); i--) ;
  };
  function $d(e, t) {
    return t.push(e), !1;
  }
  cn.prototype.blur = function() {
    var e = x(
      this._fragmentFiber
    );
    e !== null && (e = E(e), e = kr(e).activeElement, e !== null && y(
      this._fragmentFiber.child,
      !1,
      v1,
      e,
      void 0,
      void 0
    ));
  };
  function v1(e, t) {
    return e.tag === 6 ? !1 : (e = E(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  cn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), y(
      this._fragmentFiber.child,
      !1,
      y1,
      e,
      void 0,
      void 0
    );
  };
  function y1(e, t) {
    return e.tag === 6 || (e = E(e), t.observe(e)), !1;
  }
  cn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), y(
        this._fragmentFiber.child,
        !1,
        x1,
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
  function x1(e, t) {
    return e.tag === 6 || (e = E(e), t.unobserve(e)), !1;
  }
  var On = [], Xd = !1;
  function b1(e, t, i) {
    On.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), Xd || (Xd = !0, T1(function() {
      Xd = !1;
      var a = On;
      On = [];
      for (var s = 0; s < a.length; s++) {
        var c = a[s];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  cn.prototype.getClientRects = function() {
    var e = [];
    return y(
      this._fragmentFiber.child,
      !1,
      S1,
      e,
      void 0,
      void 0
    ), e;
  };
  function S1(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = E(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  cn.prototype.getRootNode = function(e) {
    var t = x(
      this._fragmentFiber
    );
    return t === null ? this : E(t).getRootNode(e);
  }, cn.prototype.compareDocumentPosition = function(e) {
    var t = x(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    y(
      this._fragmentFiber.child,
      !1,
      $d,
      i,
      void 0,
      void 0
    );
    var a = E(t);
    if (i.length === 0) {
      if (i = a, C(this._fragmentFiber)) {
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
      return i === e ? s = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = R(t)[1], i === null ? s = Node.DOCUMENT_POSITION_PRECEDING : (e = E(i).compareDocumentPosition(
        e
      ), s = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = E(i[0]), s = E(i[i.length - 1]);
    var c = C(this._fragmentFiber) ? t.parentElement : a;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var m = t.compareDocumentPosition(e), _ = s.compareDocumentPosition(e), T = m & Node.DOCUMENT_POSITION_CONTAINED_BY || _ & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return _ = a && c && m & Node.DOCUMENT_POSITION_FOLLOWING && _ & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || c && s === e || T || _ ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !c && s === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : m, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || _1(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function _1(e, t, i, a, s) {
    var c = yl(s);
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
        for (c = t, t = x(t); c !== null; ) {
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === i) && (t = L(
      i,
      c,
      N
    ), t === null ? t = !1 : (y(
      t,
      !0,
      D,
      c,
      i
    ), c = j, j = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === a) && (t = L(
      a,
      c,
      N
    ), t === null ? t = !1 : (y(
      t,
      !0,
      A,
      c,
      a
    ), c = j, z = j = null, t = c !== null)), t) : !1;
  }
  function Vv(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  cn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    y(
      this._fragmentFiber.child,
      !1,
      $d,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var a = R(
        this._fragmentFiber
      );
      if (a = i ? a[1] || a[0] || x(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = E(a), Vv(e, i);
        return;
      }
      if (a = E(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          i = "host" in a ? a.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = i ? t.length - 1 : 0; a !== (i ? -1 : t.length); ) {
      var s = t[a];
      s.tag === 6 ? (s = E(s), Vv(s, i)) : E(s).scrollIntoView(e), a += i ? -1 : 1;
    }
  };
  function C1(e, t) {
    return e = E(e), Fv(e, t), !1;
  }
  function Fv(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Gv(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var s = i[a];
        e.addEventListener(
          s.type,
          s.attachedListener,
          Oa(s.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      for (var m = 0, _ = 0; _ < On.length; _++) {
        var T = On[_];
        (T.fragmentInstance !== t || T.observer !== c || T.instance !== e) && (On[m++] = T);
      }
      On.length = m, c.observe(e);
    }), Fv(e, t));
  }
  function w1(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var s = i[a];
        e.removeEventListener(
          s.type,
          s.attachedListener,
          Oa(s.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      typeof c.rootMargin == "string" ? b1(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Qd(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Qd(i), So(i);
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
  function R1(e, t, i, a) {
    for (; e.nodeType === 1; ) {
      var s = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[ar])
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
      if (e = Sn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function E1(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = Sn(e.nextSibling), e === null)) return null;
    return e;
  }
  function qv(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Sn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Zd(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Kd(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function j1(e, t) {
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
  function Sn(e) {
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
  var Jd = null;
  function Yv(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return Sn(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function $v(e) {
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
  function D1(e, t) {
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
  function T1(e) {
    Mv(function() {
      Mv(function(t) {
        return e(t);
      });
    });
  }
  function Xv(e, t, i) {
    switch (t = kr(i), e) {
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
  function Qv(e, t, i) {
    for (var a in i) {
      var s = i[a];
      i.hasOwnProperty(a) && s != null && Ge(e, t, a, null, l1, s);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Bn && (e.onclick = null), So(e);
  }
  function Wd(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    So(e);
  }
  var _n = /* @__PURE__ */ new Map(), Zv = /* @__PURE__ */ new Set();
  function Vr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var vi = ce.d;
  ce.d = {
    f: A1,
    r: O1,
    D: N1,
    C: M1,
    L: z1,
    m: I1,
    X: H1,
    S: B1,
    M: L1
  };
  function A1() {
    var e = vi.f(), t = ws();
    return e || t;
  }
  function O1(e) {
    var t = Zl(e);
    t !== null && t.tag === 5 && t.type === "form" ? Jm(t) : vi.r(e);
  }
  var Na = typeof document > "u" ? null : document;
  function Kv(e, t, i) {
    var a = Na;
    if (a && typeof t == "string" && t) {
      var s = gn(t);
      s = 'link[rel="' + e + '"][href="' + s + '"]', typeof i == "string" && (s += '[crossorigin="' + i + '"]'), Zv.has(s) || (Zv.add(s), e = { rel: e, crossOrigin: i, href: t }, a.querySelector(s) === null && (t = a.createElement("link"), Nt(t, "link", e), bt(t), a.head.appendChild(t)));
    }
  }
  function N1(e) {
    vi.D(e), Kv("dns-prefetch", e, null);
  }
  function M1(e, t) {
    vi.C(e, t), Kv("preconnect", e, t);
  }
  function z1(e, t, i) {
    vi.L(e, t, i);
    var a = Na;
    if (a && e && t) {
      var s = 'link[rel="preload"][as="' + gn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (s += '[imagesrcset="' + gn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (s += '[imagesizes="' + gn(
        i.imageSizes
      ) + '"]')) : s += '[href="' + gn(e) + '"]';
      var c = s;
      switch (t) {
        case "style":
          c = Ma(e);
          break;
        case "script":
          c = za(e);
      }
      if (!(_n.has(c) || (e = P(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), _n.set(c, e), a.querySelector(s) !== null || t === "style" && a.querySelector(Fr(c)) || t === "script" && a.querySelector(Gr(c))))) {
        var m = a.createElement("link");
        Nt(m, "link", e), t === "style" && (m[bo] = !0, m.onload = m.onerror = function() {
          ug(m);
        }), bt(m), a.head.appendChild(m);
      }
    }
  }
  function I1(e, t) {
    vi.m(e, t);
    var i = Na;
    if (i && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", s = 'link[rel="modulepreload"][as="' + gn(a) + '"][href="' + gn(e) + '"]', c = s;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = za(e);
      }
      if (!_n.has(c) && (e = P({ rel: "modulepreload", href: e }, t), _n.set(c, e), i.querySelector(s) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(Gr(c)))
              return;
        }
        a = i.createElement("link"), Nt(a, "link", e), bt(a), i.head.appendChild(a);
      }
    }
  }
  function B1(e, t, i) {
    vi.S(e, t, i);
    var a = Na;
    if (a && e) {
      var s = Kl(a).hoistableStyles, c = Ma(e);
      t = t || "default";
      var m = s.get(c);
      if (!m) {
        var _ = { loading: 0, preload: null };
        if (m = a.querySelector(
          Fr(c)
        ))
          _.loading = 5;
        else {
          e = P(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = _n.get(c)) && ef(e, i);
          var T = m = a.createElement("link");
          bt(T), Nt(T, "link", e), T._p = new Promise(function(H, F) {
            T.onload = H, T.onerror = F;
          }), T.addEventListener("load", function() {
            _.loading |= 1;
          }), T.addEventListener("error", function() {
            _.loading |= 2;
          }), _.loading |= 4, Os(m, t, a);
        }
        m = {
          type: "stylesheet",
          instance: m,
          count: 1,
          state: _
        }, s.set(c, m);
      }
    }
  }
  function H1(e, t) {
    vi.X(e, t);
    var i = Na;
    if (i && e) {
      var a = Kl(i).hoistableScripts, s = za(e), c = a.get(s);
      c || (c = i.querySelector(Gr(s)), c || (e = P({ src: e, async: !0 }, t), (t = _n.get(s)) && tf(e, t), c = i.createElement("script"), bt(c), Nt(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(s, c));
    }
  }
  function L1(e, t) {
    vi.M(e, t);
    var i = Na;
    if (i && e) {
      var a = Kl(i).hoistableScripts, s = za(e), c = a.get(s);
      c || (c = i.querySelector(Gr(s)), c || (e = P({ src: e, async: !0, type: "module" }, t), (t = _n.get(s)) && tf(e, t), c = i.createElement("script"), bt(c), Nt(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(s, c));
    }
  }
  function Jv(e, t, i, a) {
    var s = (s = In.current) ? Vr(s) : null;
    if (!s) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = Ma(i.href), t = Kl(
          s
        ).hoistableStyles, a = t.get(i), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = Ma(i.href);
          var c = Kl(
            s
          ).hoistableStyles, m = c.get(e);
          if (m || (s = s.ownerDocument || s, m = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, m), (c = s.querySelector(
            Fr(e)
          )) ? c._p || (m.instance = c, m.state.loading = 5) : (c = _n.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, _n.set(e, c)), P1(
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
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = za(i), t = Kl(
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
  function Ma(e) {
    return 'href="' + gn(e) + '"';
  }
  function Fr(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Wv(e) {
    return P({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function P1(e, t, i, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[bo] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[bo] = !0, t.onload = t.onerror = ug.bind(null, t), Nt(t, "link", i), bt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function za(e) {
    return '[src="' + gn(e) + '"]';
  }
  function Gr(e) {
    return "script[async]" + e;
  }
  function ey(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + gn(i.href) + '"]'
          );
          if (a)
            return t.instance = a, bt(a), a;
          var s = P({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), bt(a), Nt(a, "style", s), Os(a, i.precedence, e), t.instance = a;
        case "stylesheet":
          s = Ma(i.href);
          var c = e.querySelector(
            Fr(s)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, bt(c), c;
          a = Wv(i), (s = _n.get(s)) && ef(a, s), c = (e.ownerDocument || e).createElement("link"), bt(c);
          var m = c;
          return m._p = new Promise(function(_, T) {
            m.onload = _, m.onerror = T;
          }), Nt(c, "link", a), t.state.loading |= 4, Os(c, i.precedence, e), t.instance = c;
        case "script":
          return c = za(i.src), (s = e.querySelector(
            Gr(c)
          )) ? (t.instance = s, bt(s), s) : (a = i, (s = _n.get(c)) && (a = P({}, i), tf(a, s)), e = e.ownerDocument || e, s = e.createElement("script"), bt(s), Nt(s, "link", a), e.head.appendChild(s), t.instance = s);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, Os(a, i.precedence, e));
    return t.instance;
  }
  function Os(e, t, i) {
    for (var a = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), s = a.length ? a[a.length - 1] : null, c = s, m = 0; m < a.length; m++) {
      var _ = a[m];
      if (_.dataset.precedence === t) c = _;
      else if (c !== s) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function ef(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function tf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Ns = null;
  function ty(e, t, i) {
    if (Ns === null) {
      var a = /* @__PURE__ */ new Map(), s = Ns = /* @__PURE__ */ new Map();
      s.set(i, a);
    } else
      s = Ns, a = s.get(i), a || (a = /* @__PURE__ */ new Map(), s.set(i, a));
    if (a.has(e)) return a;
    for (a.set(e, null), i = i.getElementsByTagName(e), s = 0; s < i.length; s++) {
      var c = i[s];
      if (!(c[ar] || c[jt] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var m = c.getAttribute(t) || "";
        m = e + m;
        var _ = a.get(m);
        _ ? _.push(c) : a.set(m, [c]);
      }
    }
    return a;
  }
  function nf(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function U1(e, t, i) {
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
  function ny(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function iy(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function ly(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function ay(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += ly(t), e.suspenseyImages.push(t)), e = F1.bind(e), t.decode().then(e, e));
  }
  function k1(e, t, i, a) {
    if (i.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var s = Ma(a.href), c = t.querySelector(
          Fr(s)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = qr.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = c, bt(c);
          return;
        }
        c = t.ownerDocument || t, a = Wv(a), (s = _n.get(s)) && ef(a, s), c = c.createElement("link"), bt(c);
        var m = c;
        m._p = new Promise(function(_, T) {
          m.onload = _, m.onerror = T;
        }), Nt(c, "link", a), i.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = qr.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var Ms = 0;
  function V1(e, t) {
    return e.stylesheets && e.count === 0 && Is(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var a = setTimeout(function() {
        if (e.stylesheets && Is(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Ms === 0 && (Ms = 62500 * r1());
      var s = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Is(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > Ms ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(s);
      };
    } : null;
  }
  function ry(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Is(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function qr() {
    this.count--, ry(this);
  }
  function F1() {
    this.imgCount--, ry(this);
  }
  var zs = null;
  function Is(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, zs = /* @__PURE__ */ new Map(), t.forEach(G1, e), zs = null, qr.call(e));
  }
  function G1(e, t) {
    if (!(t.state.loading & 4)) {
      var i = zs.get(e);
      if (i) var a = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), zs.set(e, i);
        for (var s = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < s.length; c++) {
          var m = s[c];
          (m.nodeName === "LINK" || m.getAttribute("media") !== "not all") && (i.set(m.dataset.precedence, m), a = m);
        }
        a && i.set(null, a);
      }
      s = t.instance, m = s.getAttribute("data-precedence"), c = i.get(m) || a, c === a && i.set(null, s), i.set(m, s), this.count++, a = qr.bind(this), s.addEventListener("load", a), s.addEventListener("error", a), c ? c.parentNode.insertBefore(s, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(s, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Ia = {
    $$typeof: ge,
    Provider: null,
    Consumer: null,
    _currentValue: be,
    _currentValue2: be,
    _threadCount: 0
  };
  function q1(e, t, i, a, s, c, m, _, T) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Bc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Bc(0), this.hiddenUpdates = Bc(null), this.identifierPrefix = a, this.onUncaughtError = s, this.onCaughtError = c, this.onRecoverableError = m, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = T, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function oy(e, t, i, a, s, c, m, _, T, H, F, Y) {
    return e = new q1(
      e,
      t,
      i,
      m,
      T,
      H,
      F,
      Y,
      _
    ), t = 1, c === !0 && (t |= 24), c = Vt(3, null, null, t), e.current = c, c.stateNode = e, t = vu(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: a,
      isDehydrated: i,
      cache: t
    }, Su(c), e;
  }
  function sy(e) {
    return e ? (e = oa, e) : oa;
  }
  function cy(e, t, i, a, s, c) {
    s = sy(s), a.context === null ? a.context = s : a.pendingContext = s, a = Ui(t), a.payload = { element: i }, c = c === void 0 ? null : c, c !== null && (a.callback = c), i = ki(e, a, t), i !== null && (Yt(i, e, t), _r(i, e, t));
  }
  function uy(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function lf(e, t) {
    uy(e, t), (e = e.alternate) && uy(e, t);
  }
  function dy(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = _l(e, 67108864);
      t !== null && Yt(t, e, 67108864), lf(e, 67108864);
    }
  }
  function fy(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = sn();
      t = Hc(t);
      var i = _l(e, t);
      i !== null && Yt(i, e, t), lf(e, t);
    }
  }
  var Ba = !0;
  function Y1(e, t, i, a) {
    var s = W.T;
    W.T = null;
    var c = ce.p;
    try {
      ce.p = 2, af(e, t, i, a);
    } finally {
      ce.p = c, W.T = s;
    }
  }
  function $1(e, t, i, a) {
    var s = W.T;
    W.T = null;
    var c = ce.p;
    try {
      ce.p = 8, af(e, t, i, a);
    } finally {
      ce.p = c, W.T = s;
    }
  }
  function af(e, t, i, a) {
    if (Ba) {
      var s = rf(a);
      if (s === null)
        Pd(
          e,
          t,
          a,
          Bs,
          i
        ), gy(e, a);
      else if (Q1(
        s,
        e,
        t,
        i,
        a
      ))
        a.stopPropagation();
      else if (gy(e, a), t & 4 && -1 < X1.indexOf(e)) {
        for (; s !== null; ) {
          var c = Zl(s);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var m = vl(c.pendingLanes);
                  if (m !== 0) {
                    var _ = c;
                    for (_.pendingLanes |= 2, _.entangledLanes |= 2; m; ) {
                      var T = 1 << 31 - en(m);
                      _.entanglements[1] |= T, m &= ~T;
                    }
                    Yn(c), (Le & 6) === 0 && (Ss = Jt() + 500, Lr(0));
                  }
                }
                break;
              case 31:
              case 13:
                _ = _l(c, 2), _ !== null && Yt(_, c, 2), ws(), lf(c, 2);
            }
          if (c = rf(a), c === null && Pd(
            e,
            t,
            a,
            Bs,
            i
          ), c === s) break;
          s = c;
        }
        s !== null && a.stopPropagation();
      } else
        Pd(
          e,
          t,
          a,
          null,
          i
        );
    }
  }
  function rf(e) {
    return e = Gc(e), of(e);
  }
  var Bs = null;
  function of(e) {
    if (Bs = null, e = yl(e), e !== null) {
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
    return Bs = e, null;
  }
  function py(e) {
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
        switch (rS()) {
          case Jp:
            return 2;
          case Wp:
            return 8;
          case mo:
          case oS:
            return 32;
          case eg:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var sf = !1, Wi = null, el = null, tl = null, Yr = /* @__PURE__ */ new Map(), $r = /* @__PURE__ */ new Map(), nl = [], X1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function gy(e, t) {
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
        Yr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        $r.delete(t.pointerId);
    }
  }
  function Xr(e, t, i, a, s, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: a,
      nativeEvent: c,
      targetContainers: [s]
    }, t !== null && (t = Zl(t), t !== null && dy(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
  }
  function Q1(e, t, i, a, s) {
    switch (t) {
      case "focusin":
        return Wi = Xr(
          Wi,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "dragenter":
        return el = Xr(
          el,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "mouseover":
        return tl = Xr(
          tl,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "pointerover":
        var c = s.pointerId;
        return Yr.set(
          c,
          Xr(
            Yr.get(c) || null,
            e,
            t,
            i,
            a,
            s
          )
        ), !0;
      case "gotpointercapture":
        return c = s.pointerId, $r.set(
          c,
          Xr(
            $r.get(c) || null,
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
  function my(e) {
    var t = yl(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = p(i), t !== null) {
            e.blockedOn = t, og(e.priority, function() {
              fy(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, og(e.priority, function() {
              fy(i);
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
  function Hs(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = rf(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var a = new i.constructor(
          i.type,
          i
        );
        Fc = a, i.target.dispatchEvent(a), Fc = null;
      } else
        return t = Zl(i), t !== null && dy(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function hy(e, t, i) {
    Hs(e) && i.delete(t);
  }
  function Z1() {
    sf = !1, Wi !== null && Hs(Wi) && (Wi = null), el !== null && Hs(el) && (el = null), tl !== null && Hs(tl) && (tl = null), Yr.forEach(hy), $r.forEach(hy);
  }
  function Ls(e, t) {
    e.blockedOn === t && (e.blockedOn = null, sf || (sf = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      Z1
    )));
  }
  var Ps = null;
  function vy(e) {
    Ps !== e && (Ps = e, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        Ps === e && (Ps = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], a = e[t + 1], s = e[t + 2];
          if (typeof a != "function") {
            if (of(a || i) === null)
              continue;
            break;
          }
          var c = Zl(i);
          c !== null && (e.splice(t, 3), t -= 3, Vu(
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
  function Ha(e) {
    function t(T) {
      return Ls(T, e);
    }
    Wi !== null && Ls(Wi, e), el !== null && Ls(el, e), tl !== null && Ls(tl, e), Yr.forEach(t), $r.forEach(t);
    for (var i = 0; i < nl.length; i++) {
      var a = nl[i];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < nl.length && (i = nl[0], i.blockedOn === null); )
      my(i), i.blockedOn === null && nl.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (a = 0; a < i.length; a += 3) {
        var s = i[a], c = i[a + 1], m = s[kt] || null;
        if (typeof c == "function")
          m || vy(i);
        else if (m) {
          var _ = null;
          if (c && c.hasAttribute("formAction")) {
            if (s = c, m = c[kt] || null)
              _ = m.formAction;
            else if (of(s) !== null) continue;
          } else _ = m.action;
          typeof _ == "function" ? i[a + 1] = _ : (i.splice(a, 3), a -= 3), vy(i);
        }
      }
  }
  function yy() {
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
  function cf(e) {
    this._internalRoot = e;
  }
  Us.prototype.render = cf.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var i = t.current, a = sn();
    cy(i, a, e, t, null, null);
  }, Us.prototype.unmount = cf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      cy(e.current, 2, null, e, null, null), ws(), t[Ql] = null;
    }
  };
  function Us(e) {
    this._internalRoot = e;
  }
  Us.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = rg();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < nl.length && t !== 0 && t < nl[i].priority; i++) ;
      nl.splice(i, 0, e), i === 0 && my(e);
    }
  };
  var xy = l.version;
  if (xy !== "19.3.1")
    throw Error(
      o(
        527,
        xy,
        "19.3.1"
      )
    );
  ce.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = v(t), e = e !== null ? b(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var K1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: W,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var ks = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!ks.isDisabled && ks.supportsFiber)
      try {
        nr = ks.inject(
          K1
        ), Wt = ks;
      } catch {
      }
  }
  return Zr.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var i = !1, a = "", s = sh, c = ch, m = uh;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (s = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (m = t.onRecoverableError)), t = oy(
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
      yy
    ), e[Ql] = t.current, Ld(e), new cf(t);
  }, Zr.hydrateRoot = function(e, t, i) {
    if (!d(e)) throw Error(o(299));
    var a = !1, s = "", c = sh, m = ch, _ = uh, T = null;
    return i != null && (i.unstable_strictMode === !0 && (a = !0), i.identifierPrefix !== void 0 && (s = i.identifierPrefix), i.onUncaughtError !== void 0 && (c = i.onUncaughtError), i.onCaughtError !== void 0 && (m = i.onCaughtError), i.onRecoverableError !== void 0 && (_ = i.onRecoverableError), i.formState !== void 0 && (T = i.formState)), t = oy(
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
      _,
      yy
    ), t.context = sy(null), i = t.current, a = sn(), a = Hc(a), s = Ui(a), s.callback = null, ki(i, s, a), i = a, t.current.lanes = i, lr(t, i), Yn(t), e[Ql] = t.current, Ld(e), new Us(t);
  }, Zr.version = "19.3.1", Zr;
}
var Ny;
function sC() {
  if (Ny) return ff.exports;
  Ny = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), ff.exports = oC(), ff.exports;
}
var cC = sC(), S = dp();
const ac = /* @__PURE__ */ eC(S), dl = /* @__PURE__ */ W1({
  __proto__: null,
  default: ac
}, [S]);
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
function fn(n, l) {
  return (r) => {
    l.setState((o) => ({
      ...o,
      [n]: ll(r, o[n])
    }));
  };
}
function fc(n) {
  return n instanceof Function;
}
function uC(n) {
  return Array.isArray(n) && n.every((l) => typeof l == "number");
}
function dC(n, l) {
  const r = [], o = (d) => {
    d.forEach((f) => {
      r.push(f);
      const p = l(f);
      p != null && p.length && o(p);
    });
  };
  return o(n), r;
}
function ve(n, l, r) {
  let o = [], d;
  return (f) => {
    let p;
    r.key && r.debug && (p = Date.now());
    const g = n(f);
    if (!(g.length !== o.length || g.some((b, y) => o[y] !== b)))
      return d;
    o = g;
    let v;
    if (r.key && r.debug && (v = Date.now()), d = l(...g), r == null || r.onChange == null || r.onChange(d), r.key && r.debug && r != null && r.debug()) {
      const b = Math.round((Date.now() - p) * 100) / 100, y = Math.round((Date.now() - v) * 100) / 100, x = y / 16, C = (R, w) => {
        for (R = String(R); R.length < w; )
          R = " " + R;
        return R;
      };
      console.info(`%c⏱ ${C(y, 5)} /${C(b, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * x, 120))}deg 100% 31%);`, r == null ? void 0 : r.key);
    }
    return d;
  };
}
function ye(n, l, r, o) {
  return {
    debug: () => {
      var d;
      return (d = n == null ? void 0 : n.debugAll) != null ? d : n[l];
    },
    key: !1,
    onChange: o
  };
}
function fC(n, l, r, o) {
  const d = () => {
    var p;
    return (p = f.getValue()) != null ? p : n.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${r.id}`,
    row: l,
    column: r,
    getValue: () => l.getValue(o),
    renderValue: d,
    getContext: ve(() => [n, r, l, f], (p, g, h, v) => ({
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
function pC(n, l, r, o) {
  var d, f;
  const g = {
    ...n._getDefaultColumnDef(),
    ...l
  }, h = g.accessorKey;
  let v = (d = (f = g.id) != null ? f : h ? typeof String.prototype.replaceAll == "function" ? h.replaceAll(".", "_") : h.replace(/\./g, "_") : void 0) != null ? d : typeof g.header == "string" ? g.header : void 0, b;
  if (g.accessorFn ? b = g.accessorFn : h && (h.includes(".") ? b = (x) => {
    let C = x;
    for (const w of h.split(".")) {
      var R;
      C = (R = C) == null ? void 0 : R[w];
    }
    return C;
  } : b = (x) => x[g.accessorKey]), !v)
    throw new Error();
  let y = {
    id: `${String(v)}`,
    accessorFn: b,
    parent: o,
    depth: r,
    columnDef: g,
    columns: [],
    getFlatColumns: ve(() => [!0], () => {
      var x;
      return [y, ...(x = y.columns) == null ? void 0 : x.flatMap((C) => C.getFlatColumns())];
    }, ye(n.options, "debugColumns")),
    getLeafColumns: ve(() => [n._getOrderColumnsFn()], (x) => {
      var C;
      if ((C = y.columns) != null && C.length) {
        let R = y.columns.flatMap((w) => w.getLeafColumns());
        return x(R);
      }
      return [y];
    }, ye(n.options, "debugColumns"))
  };
  for (const x of n._features)
    x.createColumn == null || x.createColumn(y, n);
  return y;
}
const Bt = "debugHeaders";
function My(n, l, r) {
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
const gC = {
  createTable: (n) => {
    n.getHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, d) => {
      var f, p;
      const g = (f = o == null ? void 0 : o.map((y) => r.find((x) => x.id === y)).filter(Boolean)) != null ? f : [], h = (p = d == null ? void 0 : d.map((y) => r.find((x) => x.id === y)).filter(Boolean)) != null ? p : [], v = r.filter((y) => !(o != null && o.includes(y.id)) && !(d != null && d.includes(y.id)));
      return Vs(l, [...g, ...v, ...h], n);
    }, ye(n.options, Bt)), n.getCenterHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, d) => (r = r.filter((f) => !(o != null && o.includes(f.id)) && !(d != null && d.includes(f.id))), Vs(l, r, n, "center")), ye(n.options, Bt)), n.getLeftHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (l, r, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? d : [];
      return Vs(l, f, n, "left");
    }, ye(n.options, Bt)), n.getRightHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (l, r, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? d : [];
      return Vs(l, f, n, "right");
    }, ye(n.options, Bt)), n.getFooterGroups = ve(() => [n.getHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Bt)), n.getLeftFooterGroups = ve(() => [n.getLeftHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Bt)), n.getCenterFooterGroups = ve(() => [n.getCenterHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Bt)), n.getRightFooterGroups = ve(() => [n.getRightHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Bt)), n.getFlatHeaders = ve(() => [n.getHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, Bt)), n.getLeftFlatHeaders = ve(() => [n.getLeftHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, Bt)), n.getCenterFlatHeaders = ve(() => [n.getCenterHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, Bt)), n.getRightFlatHeaders = ve(() => [n.getRightHeaderGroups()], (l) => l.map((r) => r.headers).flat(), ye(n.options, Bt)), n.getCenterLeafHeaders = ve(() => [n.getCenterFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, Bt)), n.getLeftLeafHeaders = ve(() => [n.getLeftFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, Bt)), n.getRightLeafHeaders = ve(() => [n.getRightFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), ye(n.options, Bt)), n.getLeafHeaders = ve(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (l, r, o) => {
      var d, f, p, g, h, v;
      return [...(d = (f = l[0]) == null ? void 0 : f.headers) != null ? d : [], ...(p = (g = r[0]) == null ? void 0 : g.headers) != null ? p : [], ...(h = (v = o[0]) == null ? void 0 : v.headers) != null ? h : []].map((b) => b.getLeafHeaders()).flat();
    }, ye(n.options, Bt));
  }
};
function Vs(n, l, r, o) {
  var d, f;
  let p = 0;
  const g = function(x, C) {
    C === void 0 && (C = 1), p = Math.max(p, C), x.filter((R) => R.getIsVisible()).forEach((R) => {
      var w;
      (w = R.columns) != null && w.length && g(R.columns, C + 1);
    }, 0);
  };
  g(n);
  let h = [];
  const v = (x, C) => {
    const R = {
      depth: C,
      id: [o, `${C}`].filter(Boolean).join("_"),
      headers: []
    }, w = [];
    x.forEach((E) => {
      const j = [...w].reverse()[0], z = E.column.depth === R.depth;
      let D, A = !1;
      if (z && E.column.parent ? D = E.column.parent : (D = E.column, A = !0), j && (j == null ? void 0 : j.column) === D)
        j.subHeaders.push(E);
      else {
        const N = My(r, D, {
          id: [o, C, D.id, E == null ? void 0 : E.id].filter(Boolean).join("_"),
          isPlaceholder: A,
          placeholderId: A ? `${w.filter((L) => L.column === D).length}` : void 0,
          depth: C,
          index: w.length
        });
        N.subHeaders.push(E), w.push(N);
      }
      R.headers.push(E), E.headerGroup = R;
    }), h.push(R), C > 0 && v(w, C - 1);
  }, b = l.map((x, C) => My(r, x, {
    depth: p,
    index: C
  }));
  v(b, p - 1), h.reverse();
  const y = (x) => x.filter((R) => R.column.getIsVisible()).map((R) => {
    let w = 0, E = 0, j = [0];
    R.subHeaders && R.subHeaders.length ? (j = [], y(R.subHeaders).forEach((D) => {
      let {
        colSpan: A,
        rowSpan: N
      } = D;
      w += A, j.push(N);
    })) : w = 1;
    const z = Math.min(...j);
    return E = E + z, R.colSpan = w, R.rowSpan = E, {
      colSpan: w,
      rowSpan: E
    };
  });
  return y((d = (f = h[0]) == null ? void 0 : f.headers) != null ? d : []), h;
}
const mC = (n, l, r, o, d, f, p) => {
  let g = {
    id: l,
    index: o,
    original: r,
    depth: d,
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
    getLeafRows: () => dC(g.subRows, (h) => h.subRows),
    getParentRow: () => g.parentId ? n.getRow(g.parentId, !0) : void 0,
    getParentRows: () => {
      let h = [], v = g;
      for (; ; ) {
        const b = v.getParentRow();
        if (!b) break;
        h.push(b), v = b;
      }
      return h.reverse();
    },
    getAllCells: ve(() => [n.getAllLeafColumns()], (h) => h.map((v) => fC(n, g, v, v.id)), ye(n.options, "debugRows")),
    _getAllCellsByColumnId: ve(() => [g.getAllCells()], (h) => h.reduce((v, b) => (v[b.column.id] = b, v), {}), ye(n.options, "debugRows"))
  };
  for (let h = 0; h < n._features.length; h++) {
    const v = n._features[h];
    v == null || v.createRow == null || v.createRow(g, n);
  }
  return g;
}, hC = {
  createColumn: (n, l) => {
    n._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : l.getPreFilteredRowModel(), n._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, wx = (n, l, r) => {
  var o, d;
  const f = r == null || (o = r.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((d = n.getValue(l)) == null || (d = d.toString()) == null || (d = d.toLowerCase()) == null) && d.includes(f));
};
wx.autoRemove = (n) => Mn(n);
const Rx = (n, l, r) => {
  var o;
  return !!(!((o = n.getValue(l)) == null || (o = o.toString()) == null) && o.includes(r));
};
Rx.autoRemove = (n) => Mn(n);
const Ex = (n, l, r) => {
  var o;
  return ((o = n.getValue(l)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (r == null ? void 0 : r.toLowerCase());
};
Ex.autoRemove = (n) => Mn(n);
const jx = (n, l, r) => {
  var o;
  return (o = n.getValue(l)) == null ? void 0 : o.includes(r);
};
jx.autoRemove = (n) => Mn(n);
const Dx = (n, l, r) => !r.some((o) => {
  var d;
  return !((d = n.getValue(l)) != null && d.includes(o));
});
Dx.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const Tx = (n, l, r) => r.some((o) => {
  var d;
  return (d = n.getValue(l)) == null ? void 0 : d.includes(o);
});
Tx.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const Ax = (n, l, r) => n.getValue(l) === r;
Ax.autoRemove = (n) => Mn(n);
const Ox = (n, l, r) => n.getValue(l) == r;
Ox.autoRemove = (n) => Mn(n);
const fp = (n, l, r) => {
  let [o, d] = r;
  const f = n.getValue(l);
  return f >= o && f <= d;
};
fp.resolveFilterValue = (n) => {
  let [l, r] = n, o = typeof l != "number" ? parseFloat(l) : l, d = typeof r != "number" ? parseFloat(r) : r, f = l === null || Number.isNaN(o) ? -1 / 0 : o, p = r === null || Number.isNaN(d) ? 1 / 0 : d;
  if (f > p) {
    const g = f;
    f = p, p = g;
  }
  return [f, p];
};
fp.autoRemove = (n) => Mn(n) || Mn(n[0]) && Mn(n[1]);
const yi = {
  includesString: wx,
  includesStringSensitive: Rx,
  equalsString: Ex,
  arrIncludes: jx,
  arrIncludesAll: Dx,
  arrIncludesSome: Tx,
  equals: Ax,
  weakEquals: Ox,
  inNumberRange: fp
};
function Mn(n) {
  return n == null || n === "";
}
const vC = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (n) => ({
    columnFilters: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnFiltersChange: fn("columnFilters", n),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (n, l) => {
    n.getAutoFilterFn = () => {
      const r = l.getCoreRowModel().flatRows[0], o = r == null ? void 0 : r.getValue(n.id);
      return typeof o == "string" ? yi.includesString : typeof o == "number" ? yi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? yi.equals : Array.isArray(o) ? yi.arrIncludes : yi.weakEquals;
    }, n.getFilterFn = () => {
      var r, o;
      return fc(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (r = (o = l.options.filterFns) == null ? void 0 : o[n.columnDef.filterFn]) != null ? r : yi[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var r, o, d;
      return ((r = n.columnDef.enableColumnFilter) != null ? r : !0) && ((o = l.options.enableColumnFilters) != null ? o : !0) && ((d = l.options.enableFilters) != null ? d : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var r;
      return (r = l.getState().columnFilters) == null || (r = r.find((o) => o.id === n.id)) == null ? void 0 : r.value;
    }, n.getFilterIndex = () => {
      var r, o;
      return (r = (o = l.getState().columnFilters) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? r : -1;
    }, n.setFilterValue = (r) => {
      l.setColumnFilters((o) => {
        const d = n.getFilterFn(), f = o == null ? void 0 : o.find((b) => b.id === n.id), p = ll(r, f ? f.value : void 0);
        if (zy(d, p, n)) {
          var g;
          return (g = o == null ? void 0 : o.filter((b) => b.id !== n.id)) != null ? g : [];
        }
        const h = {
          id: n.id,
          value: p
        };
        if (f) {
          var v;
          return (v = o == null ? void 0 : o.map((b) => b.id === n.id ? h : b)) != null ? v : [];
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
      const r = n.getAllLeafColumns(), o = (d) => {
        var f;
        return (f = ll(l, d)) == null ? void 0 : f.filter((p) => {
          const g = r.find((h) => h.id === p.id);
          if (g) {
            const h = g.getFilterFn();
            if (zy(h, p.value, g))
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
function zy(n, l, r) {
  return (n && n.autoRemove ? n.autoRemove(l, r) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const yC = (n, l, r) => r.reduce((o, d) => {
  const f = d.getValue(n);
  return o + (typeof f == "number" ? f : 0);
}, 0), xC = (n, l, r) => {
  let o;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, bC = (n, l, r) => {
  let o;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, SC = (n, l, r) => {
  let o, d;
  return r.forEach((f) => {
    const p = f.getValue(n);
    p != null && (o === void 0 ? p >= p && (o = d = p) : (o > p && (o = p), d < p && (d = p)));
  }), [o, d];
}, _C = (n, l) => {
  let r = 0, o = 0;
  if (l.forEach((d) => {
    let f = d.getValue(n);
    f != null && (f = +f) >= f && (++r, o += f);
  }), r) return o / r;
}, CC = (n, l) => {
  if (!l.length)
    return;
  const r = l.map((f) => f.getValue(n));
  if (!uC(r))
    return;
  if (r.length === 1)
    return r[0];
  const o = Math.floor(r.length / 2), d = r.sort((f, p) => f - p);
  return r.length % 2 !== 0 ? d[o] : (d[o - 1] + d[o]) / 2;
}, wC = (n, l) => Array.from(new Set(l.map((r) => r.getValue(n))).values()), RC = (n, l) => new Set(l.map((r) => r.getValue(n))).size, EC = (n, l) => l.length, vf = {
  sum: yC,
  min: xC,
  max: bC,
  extent: SC,
  mean: _C,
  median: CC,
  unique: wC,
  uniqueCount: RC,
  count: EC
}, jC = {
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
    onGroupingChange: fn("grouping", n),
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
        return vf.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return vf.extent;
    }, n.getAggregationFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return fc(n.columnDef.aggregationFn) ? n.columnDef.aggregationFn : n.columnDef.aggregationFn === "auto" ? n.getAutoAggregationFn() : (r = (o = l.options.aggregationFns) == null ? void 0 : o[n.columnDef.aggregationFn]) != null ? r : vf[n.columnDef.aggregationFn];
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
      var d;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((d = r.subRows) != null && d.length);
    };
  }
};
function DC(n, l, r) {
  if (!(l != null && l.length) || !r)
    return n;
  const o = n.filter((f) => !l.includes(f.id));
  return r === "remove" ? o : [...l.map((f) => n.find((p) => p.id === f)).filter(Boolean), ...o];
}
const TC = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: fn("columnOrder", n)
  }),
  createColumn: (n, l) => {
    n.getIndex = ve((r) => [eo(l, r)], (r) => r.findIndex((o) => o.id === n.id), ye(l.options, "debugColumns")), n.getIsFirstColumn = (r) => {
      var o;
      return ((o = eo(l, r)[0]) == null ? void 0 : o.id) === n.id;
    }, n.getIsLastColumn = (r) => {
      var o;
      const d = eo(l, r);
      return ((o = d[d.length - 1]) == null ? void 0 : o.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (l) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(l), n.resetColumnOrder = (l) => {
      var r;
      n.setColumnOrder(l ? [] : (r = n.initialState.columnOrder) != null ? r : []);
    }, n._getOrderColumnsFn = ve(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (l, r, o) => (d) => {
      let f = [];
      if (!(l != null && l.length))
        f = d;
      else {
        const p = [...l], g = [...d];
        for (; g.length && p.length; ) {
          const h = p.shift(), v = g.findIndex((b) => b.id === h);
          v > -1 && f.push(g.splice(v, 1)[0]);
        }
        f = [...f, ...g];
      }
      return DC(f, r, o);
    }, ye(n.options, "debugTable"));
  }
}, yf = () => ({
  left: [],
  right: []
}), AC = {
  getInitialState: (n) => ({
    columnPinning: yf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: fn("columnPinning", n)
  }),
  createColumn: (n, l) => {
    n.pin = (r) => {
      const o = n.getLeafColumns().map((d) => d.id).filter(Boolean);
      l.setColumnPinning((d) => {
        var f, p;
        if (r === "right") {
          var g, h;
          return {
            left: ((g = d == null ? void 0 : d.left) != null ? g : []).filter((y) => !(o != null && o.includes(y))),
            right: [...((h = d == null ? void 0 : d.right) != null ? h : []).filter((y) => !(o != null && o.includes(y))), ...o]
          };
        }
        if (r === "left") {
          var v, b;
          return {
            left: [...((v = d == null ? void 0 : d.left) != null ? v : []).filter((y) => !(o != null && o.includes(y))), ...o],
            right: ((b = d == null ? void 0 : d.right) != null ? b : []).filter((y) => !(o != null && o.includes(y)))
          };
        }
        return {
          left: ((f = d == null ? void 0 : d.left) != null ? f : []).filter((y) => !(o != null && o.includes(y))),
          right: ((p = d == null ? void 0 : d.right) != null ? p : []).filter((y) => !(o != null && o.includes(y)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((o) => {
      var d, f, p;
      return ((d = o.columnDef.enablePinning) != null ? d : !0) && ((f = (p = l.options.enableColumnPinning) != null ? p : l.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const r = n.getLeafColumns().map((g) => g.id), {
        left: o,
        right: d
      } = l.getState().columnPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => d == null ? void 0 : d.includes(g));
      return f ? "left" : p ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const d = n.getIsPinned();
      return d ? (r = (o = l.getState().columnPinning) == null || (o = o[d]) == null ? void 0 : o.indexOf(n.id)) != null ? r : -1 : 0;
    };
  },
  createRow: (n, l) => {
    n.getCenterVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (r, o, d) => {
      const f = [...o ?? [], ...d ?? []];
      return r.filter((p) => !f.includes(p.column.id));
    }, ye(l.options, "debugRows")), n.getLeftVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.left], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), ye(l.options, "debugRows")), n.getRightVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.right], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (l) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(l), n.resetColumnPinning = (l) => {
      var r, o;
      return n.setColumnPinning(l ? yf() : (r = (o = n.initialState) == null ? void 0 : o.columnPinning) != null ? r : yf());
    }, n.getIsSomeColumnsPinned = (l) => {
      var r;
      const o = n.getState().columnPinning;
      if (!l) {
        var d, f;
        return !!((d = o.left) != null && d.length || (f = o.right) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n.getLeftLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (l, r) => (r ?? []).map((o) => l.find((d) => d.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getRightLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (l, r) => (r ?? []).map((o) => l.find((d) => d.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getCenterLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o) => {
      const d = [...r ?? [], ...o ?? []];
      return l.filter((f) => !d.includes(f.id));
    }, ye(n.options, "debugColumns"));
  }
};
function OC(n) {
  return n || (typeof document < "u" ? document : null);
}
const Fs = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, xf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), NC = {
  getDefaultColumnDef: () => Fs,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: xf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: fn("columnSizing", n),
    onColumnSizingInfoChange: fn("columnSizingInfo", n)
  }),
  createColumn: (n, l) => {
    n.getSize = () => {
      var r, o, d;
      const f = l.getState().columnSizing[n.id];
      return Math.min(Math.max((r = n.columnDef.minSize) != null ? r : Fs.minSize, (o = f ?? n.columnDef.size) != null ? o : Fs.size), (d = n.columnDef.maxSize) != null ? d : Fs.maxSize);
    }, n.getStart = ve((r) => [r, eo(l, r), l.getState().columnSizing], (r, o) => o.slice(0, n.getIndex(r)).reduce((d, f) => d + f.getSize(), 0), ye(l.options, "debugColumns")), n.getAfter = ve((r) => [r, eo(l, r), l.getState().columnSizing], (r, o) => o.slice(n.getIndex(r) + 1).reduce((d, f) => d + f.getSize(), 0), ye(l.options, "debugColumns")), n.resetSize = () => {
      l.setColumnSizing((r) => {
        let {
          [n.id]: o,
          ...d
        } = r;
        return d;
      });
    }, n.getCanResize = () => {
      var r, o;
      return ((r = n.columnDef.enableResizing) != null ? r : !0) && ((o = l.options.enableColumnResizing) != null ? o : !0);
    }, n.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, l) => {
    n.getSize = () => {
      let r = 0;
      const o = (d) => {
        if (d.subHeaders.length)
          d.subHeaders.forEach(o);
        else {
          var f;
          r += (f = d.column.getSize()) != null ? f : 0;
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
      const o = l.getColumn(n.column.id), d = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !d || (f.persist == null || f.persist(), bf(f) && f.touches && f.touches.length > 1))
          return;
        const p = n.getSize(), g = n ? n.getLeafHeaders().map((j) => [j.column.id, j.column.getSize()]) : [[o.id, o.getSize()]], h = bf(f) ? Math.round(f.touches[0].clientX) : f.clientX, v = {}, b = (j, z) => {
          typeof z == "number" && (l.setColumnSizingInfo((D) => {
            var A, N;
            const L = l.options.columnResizeDirection === "rtl" ? -1 : 1, P = (z - ((A = D == null ? void 0 : D.startOffset) != null ? A : 0)) * L, G = Math.max(P / ((N = D == null ? void 0 : D.startSize) != null ? N : 0), -0.999999);
            return D.columnSizingStart.forEach((Q) => {
              let [K, ee] = Q;
              v[K] = Math.round(Math.max(ee + ee * G, 0) * 100) / 100;
            }), {
              ...D,
              deltaOffset: P,
              deltaPercentage: G
            };
          }), (l.options.columnResizeMode === "onChange" || j === "end") && l.setColumnSizing((D) => ({
            ...D,
            ...v
          })));
        }, y = (j) => b("move", j), x = (j) => {
          b("end", j), l.setColumnSizingInfo((z) => ({
            ...z,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, C = OC(r), R = {
          moveHandler: (j) => y(j.clientX),
          upHandler: (j) => {
            C == null || C.removeEventListener("mousemove", R.moveHandler), C == null || C.removeEventListener("mouseup", R.upHandler), x(j.clientX);
          }
        }, w = {
          moveHandler: (j) => (j.cancelable && (j.preventDefault(), j.stopPropagation()), y(j.touches[0].clientX), !1),
          upHandler: (j) => {
            var z;
            C == null || C.removeEventListener("touchmove", w.moveHandler), C == null || C.removeEventListener("touchend", w.upHandler), j.cancelable && (j.preventDefault(), j.stopPropagation()), x((z = j.touches[0]) == null ? void 0 : z.clientX);
          }
        }, E = MC() ? {
          passive: !1
        } : !1;
        bf(f) ? (C == null || C.addEventListener("touchmove", w.moveHandler, E), C == null || C.addEventListener("touchend", w.upHandler, E)) : (C == null || C.addEventListener("mousemove", R.moveHandler, E), C == null || C.addEventListener("mouseup", R.upHandler, E)), l.setColumnSizingInfo((j) => ({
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
      n.setColumnSizingInfo(l ? xf() : (r = n.initialState.columnSizingInfo) != null ? r : xf());
    }, n.getTotalSize = () => {
      var l, r;
      return (l = (r = n.getHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getLeftTotalSize = () => {
      var l, r;
      return (l = (r = n.getLeftHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getCenterTotalSize = () => {
      var l, r;
      return (l = (r = n.getCenterHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getRightTotalSize = () => {
      var l, r;
      return (l = (r = n.getRightHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    };
  }
};
let Gs = null;
function MC() {
  if (typeof Gs == "boolean") return Gs;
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
  return Gs = n, Gs;
}
function bf(n) {
  return n.type === "touchstart";
}
const zC = {
  getInitialState: (n) => ({
    columnVisibility: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnVisibilityChange: fn("columnVisibility", n)
  }),
  createColumn: (n, l) => {
    n.toggleVisibility = (r) => {
      n.getCanHide() && l.setColumnVisibility((o) => ({
        ...o,
        [n.id]: r ?? !n.getIsVisible()
      }));
    }, n.getIsVisible = () => {
      var r, o;
      const d = n.columns;
      return (r = d.length ? d.some((f) => f.getIsVisible()) : (o = l.getState().columnVisibility) == null ? void 0 : o[n.id]) != null ? r : !0;
    }, n.getCanHide = () => {
      var r, o;
      return ((r = n.columnDef.enableHiding) != null ? r : !0) && ((o = l.options.enableHiding) != null ? o : !0);
    }, n.getToggleVisibilityHandler = () => (r) => {
      n.toggleVisibility == null || n.toggleVisibility(r.target.checked);
    };
  },
  createRow: (n, l) => {
    n._getAllVisibleCells = ve(() => [n.getAllCells(), l.getState().columnVisibility], (r) => r.filter((o) => o.column.getIsVisible()), ye(l.options, "debugRows")), n.getVisibleCells = ve(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (r, o, d) => [...r, ...o, ...d], ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    const l = (r, o) => ve(() => [o(), o().filter((d) => d.getIsVisible()).map((d) => d.id).join("_")], (d) => d.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), ye(n.options, "debugColumns"));
    n.getVisibleFlatColumns = l("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = l("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (r) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(r), n.resetColumnVisibility = (r) => {
      var o;
      n.setColumnVisibility(r ? {} : (o = n.initialState.columnVisibility) != null ? o : {});
    }, n.toggleAllColumnsVisible = (r) => {
      var o;
      r = (o = r) != null ? o : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((d, f) => ({
        ...d,
        [f.id]: r || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, n.getIsAllColumnsVisible = () => !n.getAllLeafColumns().some((r) => !(r.getIsVisible != null && r.getIsVisible())), n.getIsSomeColumnsVisible = () => n.getAllLeafColumns().some((r) => r.getIsVisible == null ? void 0 : r.getIsVisible()), n.getToggleAllColumnsVisibilityHandler = () => (r) => {
      var o;
      n.toggleAllColumnsVisible((o = r.target) == null ? void 0 : o.checked);
    };
  }
};
function eo(n, l) {
  return l ? l === "center" ? n.getCenterVisibleLeafColumns() : l === "left" ? n.getLeftVisibleLeafColumns() : n.getRightVisibleLeafColumns() : n.getVisibleLeafColumns();
}
const IC = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, BC = {
  getInitialState: (n) => ({
    globalFilter: void 0,
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGlobalFilterChange: fn("globalFilter", n),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (l) => {
      var r;
      const o = (r = n.getCoreRowModel().flatRows[0]) == null || (r = r._getAllCellsByColumnId()[l.id]) == null ? void 0 : r.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (n, l) => {
    n.getCanGlobalFilter = () => {
      var r, o, d, f;
      return ((r = n.columnDef.enableGlobalFilter) != null ? r : !0) && ((o = l.options.enableGlobalFilter) != null ? o : !0) && ((d = l.options.enableFilters) != null ? d : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => yi.includesString, n.getGlobalFilterFn = () => {
      var l, r;
      const {
        globalFilterFn: o
      } = n.options;
      return fc(o) ? o : o === "auto" ? n.getGlobalAutoFilterFn() : (l = (r = n.options.filterFns) == null ? void 0 : r[o]) != null ? l : yi[o];
    }, n.setGlobalFilter = (l) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(l);
    }, n.resetGlobalFilter = (l) => {
      n.setGlobalFilter(l ? void 0 : n.initialState.globalFilter);
    };
  }
}, HC = {
  getInitialState: (n) => ({
    expanded: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onExpandedChange: fn("expanded", n),
    paginateExpandedRows: !0
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetExpanded = () => {
      var o, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetExpanded) != null ? o : !n.options.manualExpanding) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetExpanded(), r = !1;
        });
      }
    }, n.setExpanded = (o) => n.options.onExpandedChange == null ? void 0 : n.options.onExpandedChange(o), n.toggleAllRowsExpanded = (o) => {
      o ?? !n.getIsAllRowsExpanded() ? n.setExpanded(!0) : n.setExpanded({});
    }, n.resetExpanded = (o) => {
      var d, f;
      n.setExpanded(o ? {} : (d = (f = n.initialState) == null ? void 0 : f.expanded) != null ? d : {});
    }, n.getCanSomeRowsExpand = () => n.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), n.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), n.toggleAllRowsExpanded();
    }, n.getIsSomeRowsExpanded = () => {
      const o = n.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, n.getIsAllRowsExpanded = () => {
      const o = n.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || n.getRowModel().flatRows.some((d) => !d.getIsExpanded()));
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
        var d;
        const f = o === !0 ? !0 : !!(o != null && o[n.id]);
        let p = {};
        if (o === !0 ? Object.keys(l.getRowModel().rowsById).forEach((g) => {
          p[g] = !0;
        }) : p = o, r = (d = r) != null ? d : !f, !f && r)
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
      var r, o, d;
      return (r = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(n)) != null ? r : ((o = l.options.enableExpanding) != null ? o : !0) && !!((d = n.subRows) != null && d.length);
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
}, kf = 0, Vf = 10, Sf = () => ({
  pageIndex: kf,
  pageSize: Vf
}), LC = {
  getInitialState: (n) => ({
    ...n,
    pagination: {
      ...Sf(),
      ...n == null ? void 0 : n.pagination
    }
  }),
  getDefaultOptions: (n) => ({
    onPaginationChange: fn("pagination", n)
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetPageIndex = () => {
      var o, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetPageIndex) != null ? o : !n.options.manualPagination) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetPageIndex(), r = !1;
        });
      }
    }, n.setPagination = (o) => {
      const d = (f) => ll(o, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(d);
    }, n.resetPagination = (o) => {
      var d;
      n.setPagination(o ? Sf() : (d = n.initialState.pagination) != null ? d : Sf());
    }, n.setPageIndex = (o) => {
      n.setPagination((d) => {
        let f = ll(o, d.pageIndex);
        const p = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, p)), {
          ...d,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (o) => {
      var d, f;
      n.setPageIndex(o ? kf : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? d : kf);
    }, n.resetPageSize = (o) => {
      var d, f;
      n.setPageSize(o ? Vf : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? d : Vf);
    }, n.setPageSize = (o) => {
      n.setPagination((d) => {
        const f = Math.max(1, ll(o, d.pageSize)), p = d.pageSize * d.pageIndex, g = Math.floor(p / f);
        return {
          ...d,
          pageIndex: g,
          pageSize: f
        };
      });
    }, n.setPageCount = (o) => n.setPagination((d) => {
      var f;
      let p = ll(o, (f = n.options.pageCount) != null ? f : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...d,
        pageCount: p
      };
    }), n.getPageOptions = ve(() => [n.getPageCount()], (o) => {
      let d = [];
      return o && o > 0 && (d = [...new Array(o)].fill(null).map((f, p) => p)), d;
    }, ye(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
      const {
        pageIndex: o
      } = n.getState().pagination, d = n.getPageCount();
      return d === -1 ? !0 : d === 0 ? !1 : o < d - 1;
    }, n.previousPage = () => n.setPageIndex((o) => o - 1), n.nextPage = () => n.setPageIndex((o) => o + 1), n.firstPage = () => n.setPageIndex(0), n.lastPage = () => n.setPageIndex(n.getPageCount() - 1), n.getPrePaginationRowModel = () => n.getExpandedRowModel(), n.getPaginationRowModel = () => (!n._getPaginationRowModel && n.options.getPaginationRowModel && (n._getPaginationRowModel = n.options.getPaginationRowModel(n)), n.options.manualPagination || !n._getPaginationRowModel ? n.getPrePaginationRowModel() : n._getPaginationRowModel()), n.getPageCount = () => {
      var o;
      return (o = n.options.pageCount) != null ? o : Math.ceil(n.getRowCount() / n.getState().pagination.pageSize);
    }, n.getRowCount = () => {
      var o;
      return (o = n.options.rowCount) != null ? o : n.getPrePaginationRowModel().rows.length;
    };
  }
}, _f = () => ({
  top: [],
  bottom: []
}), PC = {
  getInitialState: (n) => ({
    rowPinning: _f(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: fn("rowPinning", n)
  }),
  createRow: (n, l) => {
    n.pin = (r, o, d) => {
      const f = o ? n.getLeafRows().map((h) => {
        let {
          id: v
        } = h;
        return v;
      }) : [], p = d ? n.getParentRows().map((h) => {
        let {
          id: v
        } = h;
        return v;
      }) : [], g = /* @__PURE__ */ new Set([...p, n.id, ...f]);
      l.setRowPinning((h) => {
        var v, b;
        if (r === "bottom") {
          var y, x;
          return {
            top: ((y = h == null ? void 0 : h.top) != null ? y : []).filter((w) => !(g != null && g.has(w))),
            bottom: [...((x = h == null ? void 0 : h.bottom) != null ? x : []).filter((w) => !(g != null && g.has(w))), ...Array.from(g)]
          };
        }
        if (r === "top") {
          var C, R;
          return {
            top: [...((C = h == null ? void 0 : h.top) != null ? C : []).filter((w) => !(g != null && g.has(w))), ...Array.from(g)],
            bottom: ((R = h == null ? void 0 : h.bottom) != null ? R : []).filter((w) => !(g != null && g.has(w)))
          };
        }
        return {
          top: ((v = h == null ? void 0 : h.top) != null ? v : []).filter((w) => !(g != null && g.has(w))),
          bottom: ((b = h == null ? void 0 : h.bottom) != null ? b : []).filter((w) => !(g != null && g.has(w)))
        };
      });
    }, n.getCanPin = () => {
      var r;
      const {
        enableRowPinning: o,
        enablePinning: d
      } = l.options;
      return typeof o == "function" ? o(n) : (r = o ?? d) != null ? r : !0;
    }, n.getIsPinned = () => {
      const r = [n.id], {
        top: o,
        bottom: d
      } = l.getState().rowPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => d == null ? void 0 : d.includes(g));
      return f ? "top" : p ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const d = n.getIsPinned();
      if (!d) return -1;
      const f = (r = d === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : r.map((p) => {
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
      return n.setRowPinning(l ? _f() : (r = (o = n.initialState) == null ? void 0 : o.rowPinning) != null ? r : _f());
    }, n.getIsSomeRowsPinned = (l) => {
      var r;
      const o = n.getState().rowPinning;
      if (!l) {
        var d, f;
        return !!((d = o.top) != null && d.length || (f = o.bottom) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n._getPinnedRows = (l, r, o) => {
      var d;
      return ((d = n.options.keepPinnedRows) == null || d ? (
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
    }, n.getTopRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.top], (l, r) => n._getPinnedRows(l, r, "top"), ye(n.options, "debugRows")), n.getBottomRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (l, r) => n._getPinnedRows(l, r, "bottom"), ye(n.options, "debugRows")), n.getCenterRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (l, r, o) => {
      const d = /* @__PURE__ */ new Set([...r ?? [], ...o ?? []]);
      return l.filter((f) => !d.has(f.id));
    }, ye(n.options, "debugRows"));
  }
}, UC = {
  getInitialState: (n) => ({
    rowSelection: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowSelectionChange: fn("rowSelection", n),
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
        }, d = n.getPreGroupedRowModel().flatRows;
        return l ? d.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : d.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, n.toggleAllPageRowsSelected = (l) => n.setRowSelection((r) => {
      const o = typeof l < "u" ? l : !n.getIsAllPageRowsSelected(), d = {
        ...r
      };
      return n.getRowModel().rows.forEach((f) => {
        Ff(d, f.id, o, !0, n);
      }), d;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = ve(() => [n.getState().rowSelection, n.getCoreRowModel()], (l, r) => Object.keys(l).length ? Cf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getFilteredSelectedRowModel = ve(() => [n.getState().rowSelection, n.getFilteredRowModel()], (l, r) => Object.keys(l).length ? Cf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getGroupedSelectedRowModel = ve(() => [n.getState().rowSelection, n.getSortedRowModel()], (l, r) => Object.keys(l).length ? Cf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const l = n.getFilteredRowModel().flatRows, {
        rowSelection: r
      } = n.getState();
      let o = !!(l.length && Object.keys(r).length);
      return o && l.some((d) => d.getCanSelect() && !r[d.id]) && (o = !1), o;
    }, n.getIsAllPageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows.filter((d) => d.getCanSelect()), {
        rowSelection: r
      } = n.getState();
      let o = !!l.length;
      return o && l.some((d) => !r[d.id]) && (o = !1), o;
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
      const d = n.getIsSelected();
      l.setRowSelection((f) => {
        var p;
        if (r = typeof r < "u" ? r : !d, n.getCanSelect() && d === r)
          return f;
        const g = {
          ...f
        };
        return Ff(g, n.id, r, (p = o == null ? void 0 : o.selectChildren) != null ? p : !0, l), g;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return pp(n, r);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Gf(n, r) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Gf(n, r) === "all";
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
        var d;
        r && n.toggleSelected((d = o.target) == null ? void 0 : d.checked);
      };
    };
  }
}, Ff = (n, l, r, o, d) => {
  var f;
  const p = d.getRow(l, !0);
  r ? (p.getCanMultiSelect() || Object.keys(n).forEach((g) => delete n[g]), p.getCanSelect() && (n[l] = !0)) : delete n[l], o && (f = p.subRows) != null && f.length && p.getCanSelectSubRows() && p.subRows.forEach((g) => Ff(n, g.id, r, o, d));
};
function Cf(n, l) {
  const r = n.getState().rowSelection, o = [], d = {}, f = function(p, g) {
    return p.map((h) => {
      var v;
      const b = pp(h, r);
      if (b && (o.push(h), d[h.id] = h), (v = h.subRows) != null && v.length && (h = {
        ...h,
        subRows: f(h.subRows)
      }), b)
        return h;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: o,
    rowsById: d
  };
}
function pp(n, l) {
  var r;
  return (r = l[n.id]) != null ? r : !1;
}
function Gf(n, l, r) {
  var o;
  if (!((o = n.subRows) != null && o.length)) return !1;
  let d = !0, f = !1;
  return n.subRows.forEach((p) => {
    if (!(f && !d) && (p.getCanSelect() && (pp(p, l) ? f = !0 : d = !1), p.subRows && p.subRows.length)) {
      const g = Gf(p, l);
      g === "all" ? f = !0 : (g === "some" && (f = !0), d = !1);
    }
  }), d ? "all" : f ? "some" : !1;
}
const qf = /([0-9]+)/gm, kC = (n, l, r) => Nx(rl(n.getValue(r)).toLowerCase(), rl(l.getValue(r)).toLowerCase()), VC = (n, l, r) => Nx(rl(n.getValue(r)), rl(l.getValue(r))), FC = (n, l, r) => gp(rl(n.getValue(r)).toLowerCase(), rl(l.getValue(r)).toLowerCase()), GC = (n, l, r) => gp(rl(n.getValue(r)), rl(l.getValue(r))), qC = (n, l, r) => {
  const o = n.getValue(r), d = l.getValue(r);
  return o > d ? 1 : o < d ? -1 : 0;
}, YC = (n, l, r) => gp(n.getValue(r), l.getValue(r));
function gp(n, l) {
  return n === l ? 0 : n > l ? 1 : -1;
}
function rl(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function Nx(n, l) {
  const r = n.split(qf).filter(Boolean), o = l.split(qf).filter(Boolean);
  for (; r.length && o.length; ) {
    const d = r.shift(), f = o.shift(), p = parseInt(d, 10), g = parseInt(f, 10), h = [p, g].sort();
    if (isNaN(h[0])) {
      if (d > f)
        return 1;
      if (f > d)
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
const Kr = {
  alphanumeric: kC,
  alphanumericCaseSensitive: VC,
  text: FC,
  textCaseSensitive: GC,
  datetime: qC,
  basic: YC
}, $C = {
  getInitialState: (n) => ({
    sorting: [],
    ...n
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (n) => ({
    onSortingChange: fn("sorting", n),
    isMultiSortEvent: (l) => l.shiftKey
  }),
  createColumn: (n, l) => {
    n.getAutoSortingFn = () => {
      const r = l.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const d of r) {
        const f = d == null ? void 0 : d.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return Kr.datetime;
        if (typeof f == "string" && (o = !0, f.split(qf).length > 1))
          return Kr.alphanumeric;
      }
      return o ? Kr.text : Kr.basic;
    }, n.getAutoSortDir = () => {
      const r = l.getFilteredRowModel().flatRows[0];
      return typeof (r == null ? void 0 : r.getValue(n.id)) == "string" ? "asc" : "desc";
    }, n.getSortingFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return fc(n.columnDef.sortingFn) ? n.columnDef.sortingFn : n.columnDef.sortingFn === "auto" ? n.getAutoSortingFn() : (r = (o = l.options.sortingFns) == null ? void 0 : o[n.columnDef.sortingFn]) != null ? r : Kr[n.columnDef.sortingFn];
    }, n.toggleSorting = (r, o) => {
      const d = n.getNextSortingOrder(), f = typeof r < "u" && r !== null;
      l.setSorting((p) => {
        const g = p == null ? void 0 : p.find((C) => C.id === n.id), h = p == null ? void 0 : p.findIndex((C) => C.id === n.id);
        let v = [], b, y = f ? r : d === "desc";
        if (p != null && p.length && n.getCanMultiSort() && o ? g ? b = "toggle" : b = "add" : p != null && p.length && h !== p.length - 1 ? b = "replace" : g ? b = "toggle" : b = "replace", b === "toggle" && (f || d || (b = "remove")), b === "add") {
          var x;
          v = [...p, {
            id: n.id,
            desc: y
          }], v.splice(0, v.length - ((x = l.options.maxMultiSortColCount) != null ? x : Number.MAX_SAFE_INTEGER));
        } else b === "toggle" ? v = p.map((C) => C.id === n.id ? {
          ...C,
          desc: y
        } : C) : b === "remove" ? v = p.filter((C) => C.id !== n.id) : v = [{
          id: n.id,
          desc: y
        }];
        return v;
      });
    }, n.getFirstSortDir = () => {
      var r, o;
      return ((r = (o = n.columnDef.sortDescFirst) != null ? o : l.options.sortDescFirst) != null ? r : n.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, n.getNextSortingOrder = (r) => {
      var o, d;
      const f = n.getFirstSortDir(), p = n.getIsSorted();
      return p ? p !== f && ((o = l.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(r && (d = l.options.enableMultiRemove) != null) || d) ? !1 : p === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var r, o;
      return ((r = n.columnDef.enableSorting) != null ? r : !0) && ((o = l.options.enableSorting) != null ? o : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var r, o;
      return (r = (o = n.columnDef.enableMultiSort) != null ? o : l.options.enableMultiSort) != null ? r : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var r;
      const o = (r = l.getState().sorting) == null ? void 0 : r.find((d) => d.id === n.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var r, o;
      return (r = (o = l.getState().sorting) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? r : -1;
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
}, XC = [
  gC,
  zC,
  TC,
  AC,
  hC,
  vC,
  IC,
  //depends on ColumnFaceting
  BC,
  //depends on ColumnFiltering
  $C,
  jC,
  //depends on RowSorting
  HC,
  LC,
  PC,
  UC,
  NC
];
function QC(n) {
  var l, r;
  const o = [...XC, ...(l = n._features) != null ? l : []];
  let d = {
    _features: o
  };
  const f = d._features.reduce((x, C) => Object.assign(x, C.getDefaultOptions == null ? void 0 : C.getDefaultOptions(d)), {}), p = (x) => d.options.mergeOptions ? d.options.mergeOptions(f, x) : {
    ...f,
    ...x
  };
  let h = {
    ...{},
    ...(r = n.initialState) != null ? r : {}
  };
  d._features.forEach((x) => {
    var C;
    h = (C = x.getInitialState == null ? void 0 : x.getInitialState(h)) != null ? C : h;
  });
  const v = [];
  let b = !1;
  const y = {
    _features: o,
    options: {
      ...f,
      ...n
    },
    initialState: h,
    _queue: (x) => {
      v.push(x), b || (b = !0, Promise.resolve().then(() => {
        for (; v.length; )
          v.shift()();
        b = !1;
      }).catch((C) => setTimeout(() => {
        throw C;
      })));
    },
    reset: () => {
      d.setState(d.initialState);
    },
    setOptions: (x) => {
      const C = ll(x, d.options);
      d.options = p(C);
    },
    getState: () => d.options.state,
    setState: (x) => {
      d.options.onStateChange == null || d.options.onStateChange(x);
    },
    _getRowId: (x, C, R) => {
      var w;
      return (w = d.options.getRowId == null ? void 0 : d.options.getRowId(x, C, R)) != null ? w : `${R ? [R.id, C].join(".") : C}`;
    },
    getCoreRowModel: () => (d._getCoreRowModel || (d._getCoreRowModel = d.options.getCoreRowModel(d)), d._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => d.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (x, C) => {
      let R = (C ? d.getPrePaginationRowModel() : d.getRowModel()).rowsById[x];
      if (!R && (R = d.getCoreRowModel().rowsById[x], !R))
        throw new Error();
      return R;
    },
    _getDefaultColumnDef: ve(() => [d.options.defaultColumn], (x) => {
      var C;
      return x = (C = x) != null ? C : {}, {
        header: (R) => {
          const w = R.header.column.columnDef;
          return w.accessorKey ? w.accessorKey : w.accessorFn ? w.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (R) => {
          var w, E;
          return (w = (E = R.renderValue()) == null || E.toString == null ? void 0 : E.toString()) != null ? w : null;
        },
        ...d._features.reduce((R, w) => Object.assign(R, w.getDefaultColumnDef == null ? void 0 : w.getDefaultColumnDef()), {}),
        ...x
      };
    }, ye(n, "debugColumns")),
    _getColumnDefs: () => d.options.columns,
    getAllColumns: ve(() => [d._getColumnDefs()], (x) => {
      const C = function(R, w, E) {
        return E === void 0 && (E = 0), R.map((j) => {
          const z = pC(d, j, E, w), D = j;
          return z.columns = D.columns ? C(D.columns, z, E + 1) : [], z;
        });
      };
      return C(x);
    }, ye(n, "debugColumns")),
    getAllFlatColumns: ve(() => [d.getAllColumns()], (x) => x.flatMap((C) => C.getFlatColumns()), ye(n, "debugColumns")),
    _getAllFlatColumnsById: ve(() => [d.getAllFlatColumns()], (x) => x.reduce((C, R) => (C[R.id] = R, C), {}), ye(n, "debugColumns")),
    getAllLeafColumns: ve(() => [d.getAllColumns(), d._getOrderColumnsFn()], (x, C) => {
      let R = x.flatMap((w) => w.getLeafColumns());
      return C(R);
    }, ye(n, "debugColumns")),
    getColumn: (x) => d._getAllFlatColumnsById()[x]
  };
  Object.assign(d, y);
  for (let x = 0; x < d._features.length; x++) {
    const C = d._features[x];
    C == null || C.createTable == null || C.createTable(d);
  }
  return d;
}
function Ya() {
  return (n) => ve(() => [n.options.data], (l) => {
    const r = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(d, f, p) {
      f === void 0 && (f = 0);
      const g = [];
      for (let v = 0; v < d.length; v++) {
        const b = mC(n, n._getRowId(d[v], v, p), d[v], v, f, void 0, p == null ? void 0 : p.id);
        if (r.flatRows.push(b), r.rowsById[b.id] = b, g.push(b), n.options.getSubRows) {
          var h;
          b.originalSubRows = n.options.getSubRows(d[v], v), (h = b.originalSubRows) != null && h.length && (b.subRows = o(b.originalSubRows, f + 1, b));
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
function Rn(n, l) {
  return n ? ZC(n) ? /* @__PURE__ */ S.createElement(n, l) : n : null;
}
function ZC(n) {
  return KC(n) || typeof n == "function" || JC(n);
}
function KC(n) {
  return typeof n == "function" && (() => {
    const l = Object.getPrototypeOf(n);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function JC(n) {
  return typeof n == "object" && typeof n.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(n.$$typeof.description);
}
function $a(n) {
  const l = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...n
  }, [r] = S.useState(() => ({
    current: QC(l)
  })), [o, d] = S.useState(() => r.current.initialState);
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
      d(p), n.onStateChange == null || n.onStateChange(p);
    }
  })), r.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const WC = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Mx = (...n) => n.filter((l, r, o) => !!l && l.trim() !== "" && o.indexOf(l) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var ew = {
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
const tw = S.forwardRef(
  ({
    color: n = "currentColor",
    size: l = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: o,
    className: d = "",
    children: f,
    iconNode: p,
    ...g
  }, h) => S.createElement(
    "svg",
    {
      ref: h,
      ...ew,
      width: l,
      height: l,
      stroke: n,
      strokeWidth: o ? Number(r) * 24 / Number(l) : r,
      className: Mx("lucide", d),
      ...g
    },
    [
      ...p.map(([v, b]) => S.createElement(v, b)),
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
const Wn = (n, l) => {
  const r = S.forwardRef(
    ({ className: o, ...d }, f) => S.createElement(tw, {
      ref: f,
      iconNode: l,
      className: Mx(`lucide-${WC(n)}`, o),
      ...d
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
const zx = Wn("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nw = Wn("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Et = Wn("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const pc = Wn("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Xa = Wn("RefreshCw", [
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
const iw = Wn("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Qa = Wn("ShieldCheck", [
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
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const lw = Wn("Trash2", [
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
const Ix = Wn("TriangleAlert", [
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
const Bx = Wn("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Gl = "praxis-control", aw = "code.control_resources.read", rw = "code.infrastructure.read", ow = "code.repositories.read", sw = "code.repository_connections.manage", cw = "code.repository_bindings.manage", uw = "code.environments.read", dw = "code.environment_blueprints.manage", fw = "code.environments.manage", pw = "code.sessions.read", gw = "code.tool_policy.manage";
function mw(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Control host contract is invalid");
}
class Se extends Error {
  constructor(l, r, o) {
    super(r), this.status = l, this.code = r, this.retryAfterSeconds = o, this.name = "ApiFailure";
  }
}
const ql = "/api/control-management/v1", hw = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u, Hx = /* @__PURE__ */ new Set(["provisioning", "ready", "stopping", "stopped", "failed"]), vw = /* @__PURE__ */ new Set(["active", "deleting"]), mp = /* @__PURE__ */ new Set(["local_docker", "remote_docker", "kubernetes"]), gc = /* @__PURE__ */ new Set(["github", "gitlab", "gitea", "public"]), mc = /* @__PURE__ */ new Set(["read_only", "read_write"]), Lx = /* @__PURE__ */ new Set(["auto", "approve", "smart_approve"]), hc = /* @__PURE__ */ new Set(["true", "false"]), Px = /* @__PURE__ */ new Set(["allow", "deny", "require_approval"]), Ux = /* @__PURE__ */ new Set(["deny", "require_approval"]), kx = /* @__PURE__ */ new Set(["external_coding_agent", "runtime_tool"]), Vx = /* @__PURE__ */ new Set(["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"]), ol = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/, yw = /* @__PURE__ */ new Set(["not_applicable", "online", "busy", "sleeping", "offline", "stale", "unknown"]), xw = /* @__PURE__ */ new Set(["runtime_gateway", "encrypted_relay"]), bw = /* @__PURE__ */ new Set(["ready", "waiting", "unavailable"]), Sw = /* @__PURE__ */ new Set(["ready", "runtime_not_ready", "gateway_not_configured", "node_unregistered", "node_stale", "node_offline", "relay_unsupported"]);
async function _w(n, l, r) {
  const o = await fl(n, `/runtimes?${Zx(l, "runtime")}`, r);
  return Lw(await Xt(o));
}
async function Fx(n, l, r) {
  const o = await fl(n, `/workspaces?${Zx(l, "workspace")}`, r);
  return Pw(await Xt(o));
}
async function Cw(n, l, r) {
  const o = await fl(n, `/infrastructure-status?${aR(l)}`, r);
  return Uw(await Xt(o));
}
async function ww(n, l, r) {
  const o = await fl(n, `/git-connections?${eR(l)}`, r);
  return kw(await Xt(o));
}
async function Rw(n, l, r) {
  const o = await fl(n, `/repository-bindings?${tR(l)}`, r);
  return Vw(await Xt(o));
}
async function Ew(n, l, r) {
  const o = await fl(n, `/environment-blueprints?${nR(l)}`, r);
  return Fw(await Xt(o));
}
async function jw(n, l, r) {
  const o = await fl(n, `/environments?${iR(l)}`, r);
  return Gw(await Xt(o));
}
async function Dw(n, l, r) {
  const o = await fl(n, `/session-locator?${lR(l)}`, r);
  return qw(await Xt(o));
}
async function Tw(n, l, r, o) {
  const d = rR(l), f = await n.request({
    audience: Gl,
    path: `${ql}/git-connections`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        connection_id: d.connectionId,
        provider: d.provider,
        upstream_origin: d.upstreamOrigin,
        credential_secret_id: d.credentialSecretId,
        credential_grant_id: d.credentialGrantId,
        active: d.active
      })
    }
  });
  Jw(await Xt(f));
}
async function Aw(n, l, r, o) {
  const d = oR(l), f = await n.request({
    audience: Gl,
    path: `${ql}/repository-bindings`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        repository_binding_id: d.repositoryBindingId,
        connection_id: d.connectionId,
        repository_path: d.repositoryPath,
        default_branch: d.defaultBranch,
        access: d.access,
        active: d.active
      })
    }
  });
  Ww(await Xt(f));
}
async function Ow(n, l, r, o) {
  const d = sR(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environment-blueprints`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        blueprint_id: d.blueprintId,
        version: d.version,
        display_name: d.displayName,
        repository_binding_id: d.repositoryBindingId,
        execution_profile: d.executionProfile,
        workspace_disk_bytes: d.workspaceDiskBytes,
        coding_agent_provider: d.codingAgentProvider,
        coding_agent_mode: d.codingAgentMode,
        requested_model_id: d.requestedModelId
      })
    }
  });
  return Xx(await Xt(f));
}
async function Nw(n, l, r, o) {
  const d = cR(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environments`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        environment_id: d.environmentId,
        display_name: d.displayName,
        blueprint_id: d.blueprintId,
        blueprint_version: d.blueprintVersion
      })
    }
  });
  return Qx(await Xt(f));
}
function Gx(n) {
  var o, d;
  const l = (d = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : d.bind(globalThis.crypto);
  if (!l) throw new Se(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `environment-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
function qx(n) {
  var o, d;
  const l = (d = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : d.bind(globalThis.crypto);
  if (!l) throw new Se(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `repository-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
async function Mw(n, l) {
  const r = await n.request({ audience: Gl, path: `${ql}/tool-policy`, init: { method: "GET", headers: { Accept: "application/json" }, signal: l } }), o = Yx(await Xt(r));
  return $x(r, o.revision), o;
}
async function zw(n, l, r, o, d) {
  if (!ol.test(l) || !ol.test(o)) throw new Se(400, "invalid_request");
  const f = Hw(r), p = await n.request({
    audience: Gl,
    path: `${ql}/tool-policy`,
    init: {
      method: "POST",
      signal: d,
      headers: { Accept: "application/json", "Content-Type": "application/json", "If-Match": `"${l}"`, "Idempotency-Key": o },
      body: JSON.stringify({ default_action: f.defaultAction, rules: f.rules.map((h) => ({ rule_id: h.ruleId, origin: h.origin, capability: h.capability, ...h.provider ? { provider: h.provider } : {}, action: h.action })) })
    }
  }), g = Yx(await Xt(p));
  return $x(p, g.revision), g;
}
function Iw() {
  var r, o;
  const n = (o = (r = globalThis.crypto) == null ? void 0 : r.getRandomValues) == null ? void 0 : o.bind(globalThis.crypto);
  if (!n) throw new Se(503, "browser_crypto_unavailable");
  const l = n(new Uint8Array(16));
  return `tool-policy-${Array.from(l, (d) => d.toString(16).padStart(2, "0")).join("")}`;
}
function Yx(n) {
  (!Qt(n) || !zn(n, ["revision", "default_action", "rules", "updated_by", "updated_at_ms"]) || !ol.test(String(n.revision)) || !Ux.has(n.default_action) || !Array.isArray(n.rules) || n.rules.length > 256 || !ol.test(String(n.updated_by)) || !Rt(n.updated_at_ms)) && rt();
  const l = n.rules.map(Bw);
  return new Set(l.map((o) => o.ruleId)).size !== l.length && rt(), { revision: n.revision, defaultAction: n.default_action, rules: l, updatedBy: n.updated_by, updatedAtMilliseconds: n.updated_at_ms };
}
function Bw(n) {
  return (!Qt(n) || !bp(n, ["rule_id", "origin", "capability", "action"], ["provider"]) || !ol.test(String(n.rule_id)) || !kx.has(n.origin) || !Vx.has(n.capability) || !Px.has(n.action) || "provider" in n && !ol.test(String(n.provider))) && rt(), { ruleId: n.rule_id, origin: n.origin, capability: n.capability, ...typeof n.provider == "string" ? { provider: n.provider } : {}, action: n.action };
}
function Hw(n) {
  if (!n || !Ux.has(n.defaultAction) || !Array.isArray(n.rules) || n.rules.length > 256) throw new Se(400, "invalid_request");
  const l = /* @__PURE__ */ new Set(), r = n.rules.map((o) => {
    var f;
    const d = { ...o, ruleId: o.ruleId.trim(), provider: ((f = o.provider) == null ? void 0 : f.trim()) || void 0 };
    if (!ol.test(d.ruleId) || l.has(d.ruleId) || !kx.has(d.origin) || !Vx.has(d.capability) || !Px.has(d.action) || d.provider !== void 0 && !ol.test(d.provider)) throw new Se(400, "invalid_request");
    return l.add(d.ruleId), d;
  });
  return { defaultAction: n.defaultAction, rules: r };
}
function $x(n, l) {
  n.headers.get("ETag") !== `"${l}"` && rt();
}
function fl(n, l, r) {
  return n.request({
    audience: Gl,
    path: ql + l,
    init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
  });
}
function Lw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Yw) };
}
function Pw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Xw) };
}
function Uw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map($w) };
}
function kw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Qw) };
}
function Vw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Zw) };
}
function Fw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Xx) };
}
function Gw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Qx) };
}
function qw(n) {
  const l = pl(n);
  return { ...l, items: l.items.map(Kw) };
}
function pl(n) {
  return (!Qt(n) || !zn(n, ["items", "page", "page_size", "total"]) || !Array.isArray(n.items) || n.items.length > 100 || !wt(n.page) || !wt(n.page_size) || n.page_size > 100 || !Wx(n.total) || n.items.length > n.page_size || n.page > 1e5) && rt(), { items: n.items, page: n.page, pageSize: n.page_size, total: n.total };
}
function Yw(n) {
  Qt(n) || rt(), (!bp(n, ["runtime_id", "user_id", "execution_profile", "driver", "image_reference", "image_digest", "cpu_count", "memory_bytes", "volume_bytes", "pid_limit", "idle_timeout_ms", "read_only_root_fs", "security_profile_revision", "network_policy_revision", "fencing_revision", "state", "created_at_ms", "updated_at_ms"], ["observed_at_ms"]) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || !mp.has(n.driver) || !hp(n.image_reference, 512) || !_i(n.image_digest) || !wt(n.cpu_count) || n.cpu_count > 64 || !wt(n.memory_bytes) || !wt(n.volume_bytes) || !wt(n.pid_limit) || n.pid_limit > 32768 || !wt(n.idle_timeout_ms) || typeof n.read_only_root_fs != "boolean" || !je(n.security_profile_revision) || !je(n.network_policy_revision) || !wt(n.fencing_revision) || !Hx.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || "observed_at_ms" in n && (!Rt(n.observed_at_ms) || n.observed_at_ms < n.created_at_ms)) && rt();
  const o = n.driver;
  return n.state === "ready" && !("observed_at_ms" in n) && rt(), {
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
function $w(n) {
  const l = ["runtime_id", "user_id", "execution_profile", "driver", "runtime_state", "node_state", "connection_mode", "readiness", "reason", "updated_at_ms"];
  (!Qt(n) || !bp(n, l, ["node_last_seen_at_ms"]) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || !mp.has(n.driver) || !Hx.has(n.runtime_state) || !yw.has(n.node_state) || !xw.has(n.connection_mode) || !bw.has(n.readiness) || !Sw.has(n.reason) || !Rt(n.updated_at_ms) || "node_last_seen_at_ms" in n && !Rt(n.node_last_seen_at_ms)) && rt();
  const r = n.driver, o = n.node_state;
  return r === "remote_docker" ? (n.connection_mode !== "encrypted_relay" || o === "not_applicable" || o === "unknown" != !("node_last_seen_at_ms" in n)) && rt() : (n.connection_mode !== "runtime_gateway" || o !== "not_applicable" || "node_last_seen_at_ms" in n) && rt(), (n.readiness === "ready" ? n.reason !== "ready" : n.readiness === "waiting" ? n.reason !== "runtime_not_ready" : n.reason === "ready" || n.reason === "runtime_not_ready") && rt(), {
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
function Xw(n) {
  const l = ["workspace_id", "runtime_id", "user_id", "execution_profile", "relative_path", "state", "created_at_ms", "updated_at_ms"];
  return (!Qt(n) || !zn(n, l) || !je(n.workspace_id) || !je(n.runtime_id) || !je(n.user_id) || !je(n.execution_profile) || n.relative_path !== `/workspaces/${n.workspace_id}` || !vw.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Qw(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Qt(n) || !zn(n, l) || !je(n.connection_id) || !gc.has(n.provider) || !xp(n.upstream_origin) || typeof n.credential_configured != "boolean" || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.credential_configured === (n.provider === "public")) && rt(), {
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
function Zw(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Qt(n) || !zn(n, l) || !je(n.repository_binding_id) || !je(n.connection_id) || !yp(n.repository_path) || !vp(n.default_branch, 255) || !mc.has(n.access) || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Xx(n) {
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
  return (!Qt(n) || !zn(n, l) || !je(n.blueprint_id) || !wt(n.version) || !ro(n.display_name, 128) || !je(n.repository_binding_id) || !_i(n.repository_binding_revision) || !je(n.execution_profile) || !wt(n.workspace_disk_bytes) || !je(n.coding_agent_provider) || !Lx.has(n.coding_agent_mode) || !Jx(n.requested_model_id, 256) || !_i(n.revision) || typeof n.active != "boolean" || !je(n.created_by_user_id) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Qx(n) {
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
  return (!Qt(n) || !zn(n, l) || !je(n.environment_id) || !je(n.owner_user_id) || !ro(n.display_name, 128) || !je(n.blueprint_id) || !wt(n.blueprint_version) || !_i(n.blueprint_revision) || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Kw(n) {
  const l = ["session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms"];
  return (!Qt(n) || !zn(n, l) || !je(n.session_id) || !je(n.workspace_id) || !je(n.user_id) || !Rt(n.first_observed_at_ms) || !Rt(n.last_observed_at_ms) || n.last_observed_at_ms < n.first_observed_at_ms) && rt(), {
    sessionId: n.session_id,
    workspaceId: n.workspace_id,
    userId: n.user_id,
    firstObservedAtMilliseconds: n.first_observed_at_ms,
    lastObservedAtMilliseconds: n.last_observed_at_ms
  };
}
function Jw(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active"];
  (!Qt(n) || !zn(n, l) || !je(n.connection_id) || !gc.has(n.provider) || !xp(n.upstream_origin) || typeof n.credential_configured != "boolean" || !_i(n.revision) || typeof n.active != "boolean" || n.credential_configured === (n.provider === "public")) && rt();
}
function Ww(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active"];
  (!Qt(n) || !zn(n, l) || !je(n.repository_binding_id) || !je(n.connection_id) || !yp(n.repository_path) || !vp(n.default_branch, 255) || !mc.has(n.access) || !_i(n.revision) || typeof n.active != "boolean") && rt();
}
function Zx(n, l) {
  if (!wt(n.page) || n.page > 1e5 || !wt(n.pageSize) || n.pageSize > 100 || !["updated_at", "created_at", "state", "user_id"].includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new Se(400, "invalid_request");
  const r = new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
  if (l === "runtime" && n.runtimeId || l === "workspace" && n.driver) throw new Se(400, "invalid_request");
  return n.state && r.set("state", n.state), l === "runtime" && n.driver && r.set("driver", n.driver), l === "workspace" && n.runtimeId && (dn(n.runtimeId), r.set("runtime_id", n.runtimeId)), n.userId && (dn(n.userId), r.set("user_id", n.userId)), n.executionProfile && (dn(n.executionProfile), r.set("execution_profile", n.executionProfile)), r.toString();
}
function eR(n) {
  const l = Za(n, ["updated_at", "created_at", "connection_id", "provider"]);
  if (n.provider) {
    if (!gc.has(n.provider)) throw new Se(400, "invalid_request");
    l.set("provider", n.provider);
  }
  if (n.active) {
    if (!hc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function tR(n) {
  const l = Za(n, ["updated_at", "created_at", "repository_binding_id", "repository_path", "access"]);
  if (n.connectionId && (dn(n.connectionId), l.set("connection_id", n.connectionId)), n.access) {
    if (!mc.has(n.access)) throw new Se(400, "invalid_request");
    l.set("access", n.access);
  }
  if (n.active) {
    if (!hc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function nR(n) {
  const l = Za(n, ["updated_at", "created_at", "blueprint_id", "display_name", "execution_profile"]);
  if (n.executionProfile && (dn(n.executionProfile), l.set("execution_profile", n.executionProfile)), n.codingAgentProvider && (dn(n.codingAgentProvider), l.set("coding_agent_provider", n.codingAgentProvider)), n.active) {
    if (!hc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function iR(n) {
  const l = Za(n, ["updated_at", "created_at", "environment_id", "display_name", "owner_user_id"]);
  if (n.ownerUserId && (dn(n.ownerUserId), l.set("owner_user_id", n.ownerUserId)), n.blueprintId && (dn(n.blueprintId), l.set("blueprint_id", n.blueprintId)), n.active) {
    if (!hc.has(n.active)) throw new Se(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function lR(n) {
  const l = Za(n, ["last_observed_at", "first_observed_at", "user_id"]);
  return n.sessionId && (dn(n.sessionId), l.set("session_id", n.sessionId)), n.workspaceId && (dn(n.workspaceId), l.set("workspace_id", n.workspaceId)), n.userId && (dn(n.userId), l.set("user_id", n.userId)), l.toString();
}
function aR(n) {
  const l = Za(n, ["updated_at", "state", "user_id"]);
  if (n.driver) {
    if (!mp.has(n.driver)) throw new Se(400, "invalid_request");
    l.set("driver", n.driver);
  }
  return n.userId && (dn(n.userId), l.set("user_id", n.userId)), n.executionProfile && (dn(n.executionProfile), l.set("execution_profile", n.executionProfile)), l.toString();
}
function Za(n, l) {
  if (!wt(n.page) || n.page > 1e5 || !wt(n.pageSize) || n.pageSize > 100 || !l.includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new Se(400, "invalid_request");
  return new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
}
function rR(n) {
  const l = {
    ...n,
    connectionId: n.connectionId.trim(),
    upstreamOrigin: n.upstreamOrigin.trim(),
    credentialSecretId: n.credentialSecretId.trim(),
    credentialGrantId: n.credentialGrantId.trim()
  };
  if (!je(l.connectionId) || !gc.has(l.provider) || !xp(l.upstreamOrigin) || typeof l.active != "boolean" || l.provider === "public" && (l.credentialSecretId !== "" || l.credentialGrantId !== "") || l.provider !== "public" && (!je(l.credentialSecretId) || !je(l.credentialGrantId))) throw new Se(400, "invalid_request");
  return l;
}
function oR(n) {
  const l = {
    ...n,
    repositoryBindingId: n.repositoryBindingId.trim(),
    connectionId: n.connectionId.trim(),
    repositoryPath: n.repositoryPath.trim().replace(/^\/+|\/+$/g, ""),
    defaultBranch: n.defaultBranch.trim()
  };
  if (!je(l.repositoryBindingId) || !je(l.connectionId) || !yp(l.repositoryPath) || !vp(l.defaultBranch, 255) || !mc.has(l.access) || typeof l.active != "boolean") throw new Se(400, "invalid_request");
  return l;
}
function sR(n) {
  const l = {
    ...n,
    blueprintId: n.blueprintId.trim(),
    displayName: n.displayName.trim(),
    repositoryBindingId: n.repositoryBindingId.trim(),
    executionProfile: n.executionProfile.trim(),
    codingAgentProvider: n.codingAgentProvider.trim(),
    requestedModelId: n.requestedModelId.trim()
  };
  if (!je(l.blueprintId) || !wt(l.version) || !ro(l.displayName, 128) || !je(l.repositoryBindingId) || !je(l.executionProfile) || !wt(l.workspaceDiskBytes) || l.workspaceDiskBytes > 4 * 1024 ** 4 || !je(l.codingAgentProvider) || !Lx.has(l.codingAgentMode) || !Jx(l.requestedModelId, 256)) throw new Se(400, "invalid_request");
  return l;
}
function cR(n) {
  const l = {
    ...n,
    environmentId: n.environmentId.trim(),
    displayName: n.displayName.trim(),
    blueprintId: n.blueprintId.trim()
  };
  if (!je(l.environmentId) || !ro(l.displayName, 128) || !je(l.blueprintId) || !wt(l.blueprintVersion)) throw new Se(400, "invalid_request");
  return l;
}
async function Xt(n) {
  var r, o;
  if (!n.ok) throw await uR(n);
  ((o = (r = n.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) !== "application/json" && rt();
  const l = await Kx(n, 256 * 1024);
  try {
    return JSON.parse(l);
  } catch {
    rt();
  }
}
async function uR(n) {
  let l = "request_failed";
  try {
    const o = JSON.parse(await Kx(n, 8192));
    Qt(o) && zn(o, ["error"]) && dR(o.error) && (l = o.error);
  } catch {
  }
  const r = Number(n.headers.get("Retry-After"));
  return new Se(n.status, l, Number.isFinite(r) && r > 0 ? Math.min(r, 3600) : void 0);
}
async function Kx(n, l) {
  const r = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(r) && r > l) throw new Se(502, "response_too_large");
  if (!n.body) return "";
  const o = n.body.getReader(), d = new TextDecoder();
  let f = 0, p = "";
  for (; ; ) {
    const { done: g, value: h } = await o.read();
    if (g) break;
    if (f += h.byteLength, f > l)
      throw await o.cancel(), new Se(502, "response_too_large");
    p += d.decode(h, { stream: !0 });
  }
  return p + d.decode();
}
function dn(n) {
  if (!je(n)) throw new Se(400, "invalid_request");
}
function je(n) {
  return typeof n == "string" && hw.test(n);
}
function hp(n, l) {
  return typeof n == "string" && n.length > 0 && n.length <= l && !/[\u0000-\u001f\u007f]/.test(n);
}
function vp(n, l) {
  return n === "" || hp(n, l);
}
function ro(n, l) {
  return hp(n, l) && !/[<>]/.test(n);
}
function Jx(n, l) {
  return n === "" || ro(n, l);
}
function yp(n) {
  return typeof n == "string" && n.length > 0 && n.length <= 512 && /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(n) && !n.split("/").includes("..");
}
function xp(n) {
  if (typeof n != "string" || n.length > 1024 || !/^https:\/\/[^/?#]+$/.test(n)) return !1;
  try {
    const l = new URL(n);
    return l.protocol === "https:" && l.username === "" && l.password === "" && l.pathname === "/" && l.search === "" && l.hash === "";
  } catch {
    return !1;
  }
}
function _i(n) {
  return typeof n == "string" && /^sha256:[0-9a-f]{64}$/.test(n);
}
function Rt(n) {
  return Wx(n) && n >= 9466848e5 && n <= 41024448e5;
}
function wt(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Wx(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function dR(n) {
  return typeof n == "string" && /^[a-z][a-z0-9_]{0,63}$/.test(n);
}
function Qt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function zn(n, l) {
  const r = Object.keys(n).sort(), o = [...l].sort();
  return r.length === o.length && r.every((d, f) => d === o[f]);
}
function bp(n, l, r) {
  const o = Object.keys(n);
  return l.every((d) => o.includes(d)) && o.every((d) => l.includes(d) || r.includes(d));
}
function rt() {
  throw new Se(502, "invalid_response");
}
var fR = Object.defineProperty, Sp = (n, l) => fR(n, "name", { value: l, configurable: !0 });
function Yf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
Sp(Yf, "setRef");
function eb(...n) {
  return (l) => {
    let r = !1;
    const o = n.map((d) => {
      const f = Yf(d, l);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let d = 0; d < o.length; d++) {
          const f = o[d];
          typeof f == "function" ? f() : Yf(n[d], null);
        }
      };
  };
}
Sp(eb, "composeRefs");
function it(...n) {
  return S.useCallback(eb(...n), n);
}
Sp(it, "useComposedRefs");
var pR = Object.defineProperty, Cn = (n, l) => pR(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function gR(n, l) {
  const r = S.createContext(l);
  r.displayName = n + "Context";
  const o = /* @__PURE__ */ Cn((f) => {
    const { children: p, ...g } = f, h = S.useMemo(() => g, Object.values(g));
    return /* @__PURE__ */ u.jsx(r.Provider, { value: h, children: p });
  }, "Provider");
  o.displayName = n + "Provider";
  function d(f, p = {}) {
    const { optional: g = !1 } = p, h = S.useContext(r);
    if (h) return h;
    if (l !== void 0) return l;
    if (!g)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return Cn(d, "useContext"), [o, d];
}
Cn(gR, "createContext");
// @__NO_SIDE_EFFECTS__
function Yl(n, l = []) {
  let r = [];
  function o(f, p) {
    const g = S.createContext(p);
    g.displayName = f + "Context";
    const h = r.length;
    r = [...r, p];
    const v = /* @__PURE__ */ Cn((y) => {
      var j;
      const { scope: x, children: C, ...R } = y, w = ((j = x == null ? void 0 : x[n]) == null ? void 0 : j[h]) || g, E = S.useMemo(() => R, Object.values(R));
      return /* @__PURE__ */ u.jsx(w.Provider, { value: E, children: C });
    }, "Provider");
    v.displayName = f + "Provider";
    function b(y, x, C = {}) {
      var j;
      const { optional: R = !1 } = C, w = ((j = x == null ? void 0 : x[n]) == null ? void 0 : j[h]) || g, E = S.useContext(w);
      if (E) return E;
      if (p !== void 0) return p;
      if (!R)
        throw new Error(`\`${y}\` must be used within \`${f}\``);
    }
    return Cn(b, "useContext"), [v, b];
  }
  Cn(o, "createContext");
  const d = /* @__PURE__ */ Cn(() => {
    const f = r.map((p) => S.createContext(p));
    return /* @__PURE__ */ Cn(function(g) {
      const h = (g == null ? void 0 : g[n]) || f;
      return S.useMemo(
        () => ({ [`__scope${n}`]: { ...g, [n]: h } }),
        [g, h]
      );
    }, "useScope");
  }, "createScope");
  return d.scopeName = n, [o, tb(d, ...l)];
}
Cn(Yl, "createContextScope");
function tb(...n) {
  const l = n[0];
  if (n.length === 1) return l;
  const r = /* @__PURE__ */ Cn(() => {
    const o = n.map((d) => ({
      useScope: d(),
      scopeName: d.scopeName
    }));
    return /* @__PURE__ */ Cn(function(f) {
      const p = o.reduce((g, { useScope: h, scopeName: v }) => {
        const y = h(f)[`__scope${v}`];
        return { ...g, ...y };
      }, {});
      return S.useMemo(() => ({ [`__scope${l.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = l.scopeName, r;
}
Cn(tb, "composeContextScopes");
var nb = !!(typeof window < "u" && window.document && window.document.createElement), mR = Object.defineProperty, Ka = (n, l) => mR(n, "name", { value: l, configurable: !0 });
function Je(n, l, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ Ka(function(d) {
    if (n == null || n(d), r === !1 || !d || !d.defaultPrevented)
      return l == null ? void 0 : l(d);
  }, "handleEvent");
}
Ka(Je, "composeEventHandlers");
function hR(n) {
  var l;
  if (!nb)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = n == null ? void 0 : n.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
Ka(hR, "getOwnerWindow");
function $f(n) {
  if (!nb)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
Ka($f, "getOwnerDocument");
function ib(n, l = !1) {
  const { activeElement: r } = $f(n);
  if (!(r != null && r.nodeName))
    return null;
  if (lb(r) && r.contentDocument)
    return ib(r.contentDocument.body, l);
  if (l) {
    const o = r.getAttribute("aria-activedescendant");
    if (o) {
      const d = $f(r).getElementById(o);
      if (d)
        return d;
    }
  }
  return r;
}
Ka(ib, "getActiveElement");
function lb(n) {
  return n.tagName === "IFRAME";
}
Ka(lb, "isFrame");
var ct = globalThis != null && globalThis.document ? S.useLayoutEffect : () => {
}, vR = Object.defineProperty, yR = (n, l) => vR(n, "name", { value: l, configurable: !0 }), Iy = dl[" useEffectEvent ".trim().toString()], By = dl[" useInsertionEffect ".trim().toString()];
function ab(n) {
  if (typeof Iy == "function")
    return Iy(n);
  const l = S.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof By == "function" ? By(() => {
    l.current = n;
  }) : ct(() => {
    l.current = n;
  }), S.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
yR(ab, "useEffectEvent");
var xR = Object.defineProperty, oo = (n, l) => xR(n, "name", { value: l, configurable: !0 }), bR = dl[" useInsertionEffect ".trim().toString()] || ct;
function to({
  prop: n,
  defaultProp: l,
  onChange: r = /* @__PURE__ */ oo(() => {
  }, "onChange"),
  caller: o
}) {
  const [d, f, p] = rb({
    defaultProp: l,
    onChange: r
  }), g = n !== void 0, h = g ? n : d, v = S.useCallback(
    (b) => {
      var y;
      if (g) {
        const x = ob(b) ? b(n) : b;
        x !== n && ((y = p.current) == null || y.call(p, x));
      } else
        f(b);
    },
    [g, n, f, p]
  );
  return [h, v];
}
oo(to, "useControllableState");
function rb({
  defaultProp: n,
  onChange: l
}) {
  const [r, o] = S.useState(n), d = S.useRef(r), f = S.useRef(l);
  return bR(() => {
    f.current = l;
  }, [l]), S.useEffect(() => {
    var p;
    d.current !== r && ((p = f.current) == null || p.call(f, r), d.current = r);
  }, [r, d]), [r, o, f];
}
oo(rb, "useUncontrolledState");
function ob(n) {
  return typeof n == "function";
}
oo(ob, "isFunction");
var Hy = Symbol("RADIX:SYNC_STATE");
function SR(n, l, r, o) {
  const { prop: d, defaultProp: f, onChange: p, caller: g } = l, h = d !== void 0, v = ab(p), b = [{ ...r, state: f }];
  o && b.push(o);
  const [y, x] = S.useReducer(
    (E, j) => {
      if (j.type === Hy)
        return { ...E, state: j.state };
      const z = n(E, j);
      return h && !Object.is(z.state, E.state) && v(z.state), z;
    },
    ...b
  ), C = y.state, R = S.useRef(C);
  S.useEffect(() => {
    R.current !== C && (R.current = C, h || v(C));
  }, [C, R, h]);
  const w = S.useMemo(() => d !== void 0 ? { ...y, state: d } : y, [y, d]);
  return S.useEffect(() => {
    h && !Object.is(d, y.state) && x({ type: Hy, state: d });
  }, [d, y.state, h]), [w, x];
}
oo(SR, "useControllableStateReducer");
var _R = Object.defineProperty, _p = (n, l) => _R(n, "name", { value: l, configurable: !0 }), wf = !1;
function sb() {
  const [n, l] = S.useState(wf);
  return S.useEffect(() => {
    wf || (wf = !0, l(!0));
  }, []), n;
}
_p(sb, "useIsHydrated");
var cb = dl[" useSyncExternalStore ".trim().toString()];
function ub() {
  return () => {
  };
}
_p(ub, "subscribe");
function db() {
  return cb(
    ub,
    () => !0,
    () => !1
  );
}
_p(db, "useIsHydratedModern");
var CR = typeof cb == "function" ? db : sb, wR = Object.defineProperty, RR = (n, l) => wR(n, "name", { value: l, configurable: !0 });
function Cp(n) {
  const [l, r] = S.useState(void 0);
  return ct(() => {
    if (n) {
      r({ width: n.offsetWidth, height: n.offsetHeight });
      let o = 0;
      const d = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const p = f[0];
        window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
          let g, h;
          if ("borderBoxSize" in p) {
            const v = p.borderBoxSize, b = Array.isArray(v) ? v[0] : v;
            g = b.inlineSize, h = b.blockSize;
          } else
            g = n.offsetWidth, h = n.offsetHeight;
          r({ width: g, height: h });
        });
      });
      return d.observe(n, { box: "border-box" }), () => {
        window.cancelAnimationFrame(o), d.unobserve(n);
      };
    } else
      r(void 0);
  }, [n]), l;
}
RR(Cp, "useSize");
var ER = Object.defineProperty, Ci = (n, l) => ER(n, "name", { value: l, configurable: !0 });
function fb(n, l) {
  return S.useReducer((r, o) => l[r][o] ?? r, n);
}
Ci(fb, "useStateMachine");
var so = /* @__PURE__ */ Ci((n) => {
  const { present: l, children: r } = n, o = pb(l), d = typeof r == "function" ? r({ present: o.isPresent }) : S.Children.only(r), f = gb(o.ref, mb(d));
  return typeof r == "function" || o.isPresent ? S.cloneElement(d, { ref: f }) : null;
}, "Presence");
function pb(n) {
  const [l, r] = S.useState(), o = S.useRef(null), d = S.useRef(n), f = S.useRef("none"), p = S.useRef(void 0), g = n ? "mounted" : "unmounted", [h, v] = fb(g, {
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
  return S.useEffect(() => {
    h === "mounted" ? (f.current = p.current ?? Ua(o.current), p.current = void 0) : f.current = "none";
  }, [h]), ct(() => {
    const b = o.current, y = d.current;
    if (y !== n) {
      const C = f.current, R = Ua(b);
      n ? (p.current = R, v("MOUNT")) : R === "none" || (b == null ? void 0 : b.display) === "none" ? v("UNMOUNT") : v(y && C !== R ? "ANIMATION_OUT" : "UNMOUNT"), d.current = n;
    }
  }, [n, v]), ct(() => {
    if (l) {
      let b;
      const y = l.ownerDocument.defaultView ?? window, x = /* @__PURE__ */ Ci((R) => {
        const E = Ua(o.current).includes(CSS.escape(R.animationName));
        if (R.target === l && E && (v("ANIMATION_END"), !d.current)) {
          const j = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", b = y.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = j);
          });
        }
      }, "handleAnimationEnd"), C = /* @__PURE__ */ Ci((R) => {
        R.target === l && (f.current = Ua(o.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", C), l.addEventListener("animationcancel", x), l.addEventListener("animationend", x), () => {
        y.clearTimeout(b), l.removeEventListener("animationstart", C), l.removeEventListener("animationcancel", x), l.removeEventListener("animationend", x);
      };
    } else
      v("ANIMATION_END");
  }, [l, v]), {
    isPresent: ["mounted", "unmountSuspended"].includes(h),
    ref: S.useCallback((b) => {
      if (b) {
        const y = getComputedStyle(b);
        o.current = y, p.current = Ua(y);
      } else
        o.current = null;
      r(b);
    }, [])
  };
}
Ci(pb, "usePresence");
function Xf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
Ci(Xf, "setRef");
function gb(...n) {
  const l = S.useRef(n);
  return l.current = n, S.useCallback((r) => {
    const o = l.current;
    let d = !1;
    const f = o.map((p) => {
      const g = Xf(p, r);
      return !d && typeof g == "function" && (d = !0), g;
    });
    if (d)
      return () => {
        for (let p = 0; p < f.length; p++) {
          const g = f[p];
          typeof g == "function" ? g() : Xf(o[p], null);
        }
      };
  }, []);
}
Ci(gb, "useStableComposedRefs");
function Ua(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
Ci(Ua, "getAnimationName");
function mb(n) {
  var o, d;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
Ci(mb, "getElementRef");
var co = Cx(), jR = Object.defineProperty, hb = (n, l) => jR(n, "name", { value: l, configurable: !0 });
function DR(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
hb(DR, "isFunction");
function vb(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
hb(vb, "isPromiseLike");
var TR = Object.defineProperty, yb = (n, l) => TR(n, "name", { value: l, configurable: !0 }), Ly = dl[" use ".trim().toString()], AR = Symbol.for("react.lazy");
function wp(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === AR && "_payload" in n && vb(n._payload);
}
yb(wp, "isLazyComponent");
function xb(n) {
  let l = n;
  for (; wp(l) && typeof Ly == "function"; )
    l = Ly(l._payload);
  return l;
}
yb(xb, "useUnwrappedLazy");
var OR = Object.defineProperty, ei = (n, l) => OR(n, "name", { value: l, configurable: !0 }), Py = dl[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function sl(n) {
  const l = S.forwardRef((r, o) => {
    let { children: d, ...f } = r, p = null, g = !1;
    const h = [];
    d = xb(d), S.Children.forEach(d, (x) => {
      var C;
      if (Cb(x)) {
        g = !0;
        const R = x;
        let w = "child" in R.props ? R.props.child : R.props.children;
        for (; wp(w) && typeof Py == "function"; )
          w = Py(w._payload);
        p = MR(R, w), h.push((C = p == null ? void 0 : p.props) == null ? void 0 : C.children);
      } else
        h.push(x);
    }), p ? p = S.cloneElement(p, void 0, h) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !g && S.Children.count(d) === 1 && S.isValidElement(d) && (p = d)
    );
    const v = p ? _b(p) : void 0, b = it(o, v);
    if (!p) {
      if (d || d === 0)
        throw new Error(
          g ? IR(n) : zR(n)
        );
      return d;
    }
    const y = Sb(f, p.props ?? {});
    return p.type !== S.Fragment && (y.ref = o ? b : v), S.cloneElement(p, y);
  });
  return l.displayName = `${n}.Slot`, l;
}
ei(sl, "createSlot");
var bb = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function NR(n) {
  const l = /* @__PURE__ */ ei((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return l.displayName = `${n}.Slottable`, l.__radixId = bb, l;
}
ei(NR, "createSlottable");
var MR = /* @__PURE__ */ ei((n, l) => "child" in n.props ? S.isValidElement(l) ? S.cloneElement(l, void 0, n.props.children(l.props.children)) : null : S.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function Sb(n, l) {
  const r = { ...l };
  for (const o in l) {
    const d = n[o], f = l[o];
    /^on[A-Z]/.test(o) ? d && f ? r[o] = (...g) => {
      const h = f(...g);
      return d(...g), h;
    } : d && (r[o] = d) : o === "style" ? r[o] = { ...d, ...f } : o === "className" ? r[o] = [d, f].filter(Boolean).join(" ") : o === "aria-describedby" && (r[o] = wb(f, d));
  }
  return { ...n, ...r };
}
ei(Sb, "mergeProps");
function _b(n) {
  var o, d;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
ei(_b, "getElementRef");
function Cb(n) {
  return S.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === bb;
}
ei(Cb, "isSlottable");
function wb(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
ei(wb, "concatAriaDescribedby");
var zR = /* @__PURE__ */ ei((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), IR = /* @__PURE__ */ ei((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), BR = Object.defineProperty, HR = (n, l) => BR(n, "name", { value: l, configurable: !0 }), LR = [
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
], ut = LR.reduce((n, l) => {
  const r = /* @__PURE__ */ sl(`Primitive.${l}`), o = S.forwardRef((d, f) => {
    const { asChild: p, ...g } = d, h = p ? r : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ u.jsx(h, { ...g, ref: f });
  });
  return o.displayName = `Primitive.${l}`, { ...n, [l]: o };
}, {});
function Rb(n, l) {
  n && co.flushSync(() => n.dispatchEvent(l));
}
HR(Rb, "dispatchDiscreteCustomEvent");
var PR = Object.defineProperty, wi = (n, l) => PR(n, "name", { value: l, configurable: !0 }), Rp = "Checkbox", [UR, MA] = /* @__PURE__ */ Yl(Rp), [kR, Ep] = UR(Rp);
function Eb(n) {
  const {
    __scopeCheckbox: l,
    checked: r,
    children: o,
    defaultChecked: d,
    disabled: f,
    form: p,
    name: g,
    onCheckedChange: h,
    required: v,
    value: b = "on",
    // @ts-expect-error
    internal_do_not_use_render: y
  } = n, [x, C] = to({
    prop: r,
    defaultProp: d ?? !1,
    onChange: h,
    caller: Rp
  }), [R, w] = S.useState(null), [E, j] = S.useState(null), [z, D] = S.useState(null), A = CR(), N = R ? !!p || !!R.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !A
  ), L = {
    checked: x,
    disabled: f,
    setChecked: C,
    control: R,
    setControl: w,
    name: g,
    form: p,
    value: b,
    userClick: z,
    onUserClick: D,
    required: v,
    defaultChecked: wn(d) ? !1 : d,
    isFormControl: N,
    bubbleInput: E,
    setBubbleInput: j
  };
  return /* @__PURE__ */ u.jsx(
    kR,
    {
      scope: l,
      ...L,
      children: jb(y) ? y(L) : o
    }
  );
}
wi(Eb, "CheckboxProvider");
var VR = "CheckboxTrigger", FR = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ wi(function({ __scopeCheckbox: l, onKeyDown: r, onClick: o, ...d }, f) {
    const {
      control: p,
      value: g,
      disabled: h,
      checked: v,
      required: b,
      setControl: y,
      setChecked: x,
      onUserClick: C,
      isFormControl: R,
      bubbleInput: w
    } = Ep(VR, l), E = it(f, y), j = S.useRef(v);
    return S.useEffect(() => {
      const z = p == null ? void 0 : p.form;
      if (z) {
        const D = /* @__PURE__ */ wi(() => x(j.current), "reset");
        return z.addEventListener("reset", D), () => z.removeEventListener("reset", D);
      }
    }, [p, x]), /* @__PURE__ */ u.jsx(
      ut.button,
      {
        type: "button",
        role: "checkbox",
        "aria-checked": wn(v) ? "mixed" : v,
        "aria-required": b,
        "data-state": jp(v),
        "data-disabled": h ? "" : void 0,
        disabled: h,
        value: g,
        ...d,
        ref: E,
        onKeyDown: Je(r, (z) => {
          z.key === "Enter" && z.preventDefault();
        }),
        onClick: Je(o, (z) => {
          const D = z.isPropagationStopped();
          C({
            requestedChecked: wn(v) ? !0 : !v,
            hasConsumerStoppedPropagation: D
          }), x((A) => wn(A) ? !0 : !A), w && R && (D || z.stopPropagation());
        })
      }
    );
  }, "CheckboxTrigger")
), GR = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wi(function(l, r) {
    const {
      __scopeCheckbox: o,
      name: d,
      checked: f,
      defaultChecked: p,
      required: g,
      disabled: h,
      value: v,
      onCheckedChange: b,
      form: y,
      ...x
    } = l;
    return /* @__PURE__ */ u.jsx(
      Eb,
      {
        __scopeCheckbox: o,
        checked: f,
        defaultChecked: p,
        disabled: h,
        required: g,
        onCheckedChange: b,
        name: d,
        form: y,
        value: v,
        internal_do_not_use_render: ({ isFormControl: C }) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          /* @__PURE__ */ u.jsx(
            FR,
            {
              ...x,
              ref: r,
              __scopeCheckbox: o
            }
          ),
          C && /* @__PURE__ */ u.jsx(
            XR,
            {
              __scopeCheckbox: o
            }
          )
        ] })
      }
    );
  }, "Checkbox")
), qR = "CheckboxIndicator", YR = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wi(function(l, r) {
    const { __scopeCheckbox: o, forceMount: d, ...f } = l, p = Ep(qR, o);
    return /* @__PURE__ */ u.jsx(
      so,
      {
        present: d || wn(p.checked) || p.checked === !0,
        children: /* @__PURE__ */ u.jsx(
          ut.span,
          {
            "data-state": jp(p.checked),
            "data-disabled": p.disabled ? "" : void 0,
            ...f,
            ref: r,
            style: { pointerEvents: "none", ...l.style }
          }
        )
      }
    );
  }, "CheckboxIndicator")
), $R = "CheckboxBubbleInput", XR = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wi(function({ __scopeCheckbox: l, onClick: r, ...o }, d) {
    const {
      control: f,
      userClick: p,
      checked: g,
      defaultChecked: h,
      required: v,
      disabled: b,
      name: y,
      value: x,
      form: C,
      bubbleInput: R,
      setBubbleInput: w
    } = Ep($R, l), E = it(d, w), j = Cp(f), z = S.useRef(!1), D = S.useRef(g), A = S.useRef(p), N = S.useRef(null);
    S.useEffect(() => {
      const P = R;
      if (!P) return;
      const G = window.HTMLInputElement.prototype, K = Object.getOwnPropertyDescriptor(
        G,
        "checked"
      ).set;
      if (!K) return;
      const ee = D.current !== g;
      D.current = g;
      const oe = p !== null && p !== A.current;
      if (A.current = p, oe)
        N.current = ee ? null : p, ee && (P.indeterminate = wn(g), K.call(P, wn(g) ? !1 : g)), P.dispatchEvent(
          new Event("click", { bubbles: !p.hasConsumerStoppedPropagation })
        );
      else if (ee) {
        const fe = N.current;
        N.current = null;
        const pe = (fe == null ? void 0 : fe.requestedChecked) === g;
        z.current = !0, P.indeterminate = wn(g), K.call(P, wn(g) ? !1 : g), P.dispatchEvent(
          new Event("click", {
            bubbles: !(pe && fe.hasConsumerStoppedPropagation)
          })
        ), z.current = !1;
      }
    }, [R, g, p]);
    const L = S.useRef(wn(g) ? !1 : g);
    return /* @__PURE__ */ u.jsx(
      ut.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: h ?? L.current,
        required: v,
        disabled: b,
        name: y,
        value: x,
        form: C,
        ...o,
        tabIndex: -1,
        ref: E,
        onClick: Je(r, (P) => {
          z.current && P.stopPropagation();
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
function jb(n) {
  return typeof n == "function";
}
wi(jb, "isFunction");
function wn(n) {
  return n === "indeterminate";
}
wi(wn, "isIndeterminate");
function jp(n) {
  return wn(n) ? "indeterminate" : n ? "checked" : "unchecked";
}
wi(jp, "getState");
var QR = Object.defineProperty, ZR = (n, l) => QR(n, "name", { value: l, configurable: !0 }), KR = dl[" useId ".trim().toString()] || (() => {
}), JR = 0;
function Ga(n) {
  const [l, r] = S.useState(KR());
  return ct(() => {
    n || r((o) => o ?? String(JR++));
  }, [n]), n || (l ? `radix-${l}` : "");
}
ZR(Ga, "useId");
var WR = Object.defineProperty, eE = (n, l) => WR(n, "name", { value: l, configurable: !0 }), Uy = dl[" useInsertionEffect ".trim().toString()];
function Zn(n) {
  const l = S.useRef(n);
  return typeof Uy == "function" ? Uy(() => {
    l.current = n;
  }) : ct(() => {
    l.current = n;
  }), S.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
eE(Zn, "useCallbackRef");
var tE = Object.defineProperty, vt = (n, l) => tE(n, "name", { value: l, configurable: !0 }), Qf = "dismissableLayer.update", nE = "dismissableLayer.pointerDownOutside", iE = "dismissableLayer.focusOutside", ky, Db = S.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), Tb = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ vt(function(l, r) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: d = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: p,
      onFocusOutside: g,
      onInteractOutside: h,
      onDismiss: v,
      ...b
    } = l, y = S.useContext(Db), [x, C] = S.useState(null), R = (x == null ? void 0 : x.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, w] = S.useState({}), E = it(r, C), j = Array.from(y.layers), [z] = [
      ...y.layersWithOutsidePointerEventsDisabled
    ].slice(-1), D = z ? j.indexOf(z) : -1, A = x ? j.indexOf(x) : -1, N = y.layersWithOutsidePointerEventsDisabled.size > 0 || o, L = A >= D, P = S.useRef(!1), G = Ob(
      (oe) => {
        p == null || p(oe), h == null || h(oe), oe.defaultPrevented || v == null || v();
      },
      {
        ownerDocument: R,
        deferPointerDownOutside: d,
        isDeferredPointerDownOutsideRef: P,
        dismissableSurfaces: y.dismissableSurfaces,
        shouldHandlePointerDownOutside: S.useCallback(
          (oe) => {
            if (!(oe instanceof Node))
              return !1;
            const fe = [...y.branches].some(
              (pe) => pe.contains(oe)
            );
            return L && !fe;
          },
          [y.branches, L]
        )
      }
    ), Q = Nb((oe) => {
      if (d && P.current)
        return;
      const fe = oe.target;
      [...y.branches].some((ge) => ge.contains(fe)) || (g == null || g(oe), h == null || h(oe), oe.defaultPrevented || v == null || v());
    }, R), K = x ? A === j.length - 1 : !1, ee = Zn((oe) => {
      oe.key === "Escape" && (oe.isComposing || oe.keyCode === 229 || (f == null || f(oe), !oe.defaultPrevented && v && (oe.preventDefault(), v())));
    });
    return S.useEffect(() => {
      if (K)
        return R.addEventListener("keydown", ee, { capture: !0 }), () => R.removeEventListener("keydown", ee, { capture: !0 });
    }, [R, K, ee]), S.useEffect(() => {
      if (x)
        return o && (y.layersWithOutsidePointerEventsDisabled.size === 0 && (ky = R.body.style.pointerEvents, R.body.style.pointerEvents = "none"), y.layersWithOutsidePointerEventsDisabled.add(x)), y.layers.add(x), Zf(), () => {
          o && (y.layersWithOutsidePointerEventsDisabled.delete(x), y.layersWithOutsidePointerEventsDisabled.size === 0 && (R.body.style.pointerEvents = ky));
        };
    }, [x, R, o, y]), S.useEffect(() => () => {
      x && (y.layers.delete(x), y.layersWithOutsidePointerEventsDisabled.delete(x), Zf());
    }, [x, y]), S.useEffect(() => {
      const oe = /* @__PURE__ */ vt(() => w({}), "handleUpdate");
      return document.addEventListener(Qf, oe), () => document.removeEventListener(Qf, oe);
    }, []), /* @__PURE__ */ u.jsx(
      ut.div,
      {
        ...b,
        ref: E,
        style: {
          pointerEvents: N ? L ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: Je(l.onFocusCapture, Q.onFocusCapture),
        onBlurCapture: Je(l.onBlurCapture, Q.onBlurCapture),
        onPointerDownCapture: Je(
          l.onPointerDownCapture,
          G.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), Vy = /* @__PURE__ */ vt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Ab() {
  const n = S.useContext(Db), [l, r] = S.useState(null);
  return S.useEffect(() => {
    if (l)
      return n.dismissableSurfaces.add(l), l.addEventListener("click", Vy), () => {
        n.dismissableSurfaces.delete(l), l.removeEventListener("click", Vy);
      };
  }, [l, n.dismissableSurfaces]), r;
}
vt(Ab, "useDismissableLayerSurface");
var lE = /* @__PURE__ */ vt(() => !0, "IS_TRUE");
function Ob(n, l) {
  const {
    ownerDocument: r = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: d,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: p = lE
  } = l, g = Zn(n), h = S.useRef(!1), v = S.useRef(!1), b = S.useRef(/* @__PURE__ */ new Map()), y = S.useRef((x) => {
  });
  return S.useEffect(() => {
    let x = !0;
    const C = /* @__PURE__ */ new Set();
    function R() {
      v.current = !1, d.current = !1, b.current.clear();
    }
    vt(R, "resetOutsideInteraction");
    function w() {
      return Array.from(b.current.values()).some(Boolean);
    }
    vt(w, "isOutsideInteractionIntercepted");
    function E(N) {
      if (!v.current)
        return;
      const L = N.target;
      if (L instanceof Node && [...f].some((G) => G.contains(L)) || b.current.set(N.type, !0), N.type === "click") {
        const G = window.setTimeout(() => {
          C.delete(G), v.current && y.current(N);
        }, 0);
        C.add(G);
      }
    }
    vt(E, "handleInteractionCapture");
    function j(N) {
      v.current && b.current.set(N.type, !1);
    }
    vt(j, "handleInteractionBubble");
    const z = /* @__PURE__ */ vt((N) => {
      if (N.target && !h.current) {
        let L = function() {
          r.removeEventListener("click", y.current);
          const G = w();
          R(), G || Dp(
            nE,
            g,
            P,
            { discrete: !0 }
          );
        };
        if (vt(L, "handleAndDispatchPointerDownOutsideEvent"), !p(N.target)) {
          r.removeEventListener("click", y.current), R(), h.current = !1;
          return;
        }
        const P = { originalEvent: N };
        v.current = !0, d.current = o && N.button === 0, b.current.clear(), !o || N.button !== 0 ? L() : (r.removeEventListener("click", y.current), y.current = (G) => {
          if (G.isTrusted) {
            L();
            return;
          }
          queueMicrotask(() => {
            x && v.current && L();
          });
        }, r.addEventListener("click", y.current, { once: !0 }));
      } else
        r.removeEventListener("click", y.current), R();
      h.current = !1;
    }, "handlePointerDown"), D = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const N of D)
      r.addEventListener(N, E, !0), r.addEventListener(N, j);
    const A = window.setTimeout(() => {
      C.delete(A), r.addEventListener("pointerdown", z);
    }, 0);
    return C.add(A), () => {
      x = !1, R();
      for (const N of C)
        window.clearTimeout(N);
      r.removeEventListener("pointerdown", z), r.removeEventListener("click", y.current);
      for (const N of D)
        r.removeEventListener(N, E, !0), r.removeEventListener(N, j);
    };
  }, [
    r,
    g,
    o,
    d,
    f,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ vt(() => h.current = !0, "onPointerDownCapture")
  };
}
vt(Ob, "usePointerDownOutside");
function Nb(n, l = globalThis == null ? void 0 : globalThis.document) {
  const r = Zn(n), o = S.useRef(!1);
  return S.useEffect(() => {
    const d = /* @__PURE__ */ vt((f) => {
      f.target && !o.current && Dp(iE, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", d), () => l.removeEventListener("focusin", d);
  }, [l, r]), {
    onFocusCapture: /* @__PURE__ */ vt(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ vt(() => o.current = !1, "onBlurCapture")
  };
}
vt(Nb, "useFocusOutside");
function Zf() {
  const n = new CustomEvent(Qf);
  document.dispatchEvent(n);
}
vt(Zf, "dispatchUpdate");
function Dp(n, l, r, { discrete: o }) {
  const d = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  l && d.addEventListener(n, l, { once: !0 }), o ? Rb(d, f) : d.dispatchEvent(f);
}
vt(Dp, "handleAndDispatchCustomEvent");
var aE = Object.defineProperty, mt = (n, l) => aE(n, "name", { value: l, configurable: !0 }), Rf = "focusScope.autoFocusOnMount", Ef = "focusScope.autoFocusOnUnmount", Fy = { bubbles: !1, cancelable: !0 }, Mb = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ mt(function(l, r) {
    const {
      loop: o = !1,
      trapped: d = !1,
      branches: f,
      onMountAutoFocus: p,
      onUnmountAutoFocus: g,
      ...h
    } = l, [v, b] = S.useState(null), y = Zn(p), x = Zn(g), C = S.useRef(null), R = it(r, b), w = S.useRef(f);
    S.useEffect(() => {
      w.current = f;
    });
    const E = S.useCallback(
      (D) => {
        if (!D)
          return !1;
        if (v != null && v.contains(D))
          return !0;
        const A = w.current;
        return A ? A.some((N) => N.contains(D)) : !1;
      },
      [v]
    ), j = S.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    S.useEffect(() => {
      if (!d)
        return;
      function D(P) {
        if (j.paused || !v)
          return;
        const G = P.target;
        E(G) ? C.current = G : xi(C.current, { select: !0 });
      }
      mt(D, "handleFocusIn");
      function A(P) {
        if (j.paused || !v)
          return;
        const G = P.relatedTarget;
        G !== null && (E(G) || xi(C.current, { select: !0 }));
      }
      mt(A, "handleFocusOut");
      function N(P) {
        if (document.activeElement === document.body && !E(C.current)) {
          for (const Q of P)
            if (Q.removedNodes.length > 0) {
              xi(v);
              return;
            }
        }
      }
      mt(N, "handleMutations"), document.addEventListener("focusin", D), document.addEventListener("focusout", A);
      const L = new MutationObserver(N);
      return v && L.observe(v, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", D), document.removeEventListener("focusout", A), L.disconnect();
      };
    }, [d, v, j.paused, E]), S.useEffect(() => {
      if (v) {
        Gy.add(j);
        const D = document.activeElement;
        if (!v.contains(D)) {
          const N = new CustomEvent(Rf, Fy);
          v.addEventListener(Rf, y), v.dispatchEvent(N), N.defaultPrevented || (Hb(Vb(Tp(v)), { select: !0 }), document.activeElement === D && xi(v));
        }
        return () => {
          v.removeEventListener(Rf, y);
          const N = v.ownerDocument, L = CustomEvent;
          setTimeout(() => {
            const P = new L(Ef, Fy);
            v.addEventListener(Ef, x), v.dispatchEvent(P), P.defaultPrevented || xi(D ?? N.body, { select: !0 }), v.removeEventListener(Ef, x), Gy.remove(j);
          }, 0);
        };
      }
    }, [v, y, x, j]);
    const z = S.useCallback(
      (D) => {
        if (!o && !d || j.paused || D.nativeEvent.isComposing || D.keyCode === 229)
          return;
        const A = D.key === "Tab" && !D.altKey && !D.ctrlKey && !D.metaKey, N = document.activeElement;
        if (A && N) {
          const L = D.currentTarget, [P, G] = Lb(L);
          P && G ? !D.shiftKey && N === G ? (D.preventDefault(), o && xi(P, { select: !0 })) : D.shiftKey && N === P && (D.preventDefault(), o && xi(G, { select: !0 })) : N === L && D.preventDefault();
        }
      },
      [o, d, j.paused]
    );
    return /* @__PURE__ */ u.jsx(ut.div, { tabIndex: -1, ...h, ref: R, onKeyDown: z });
  }, "FocusScope")
), zb = S.createContext(null);
function Ib({ registry: n, children: l }) {
  return n ? /* @__PURE__ */ u.jsx(zb.Provider, { value: n, children: l }) : l;
}
mt(Ib, "FocusScopeBranchProvider");
function Bb() {
  const [n, l] = S.useState([]), r = S.useMemo(
    () => ({
      add: /* @__PURE__ */ mt((o) => l((d) => d.includes(o) ? d : [...d, o]), "add"),
      remove: /* @__PURE__ */ mt((o) => l((d) => d.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
mt(Bb, "useFocusScopeBranchRegistry");
function rE(n) {
  const l = S.useContext(zb);
  S.useEffect(() => {
    if (!(!n || !l))
      return l.add(n), () => l.remove(n);
  }, [n, l]);
}
mt(rE, "useFocusScopeBranch");
function Hb(n, { select: l = !1 } = {}) {
  const r = document.activeElement;
  for (const o of n)
    if (xi(o, { select: l }), document.activeElement !== r) return;
}
mt(Hb, "focusFirst");
function Lb(n) {
  const l = Tp(n), r = Kf(l, n), o = Kf(l.reverse(), n);
  return [r, o];
}
mt(Lb, "getTabbableEdges");
function Tp(n) {
  const l = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ mt((d) => {
      const f = d.tagName === "INPUT" && d.type === "hidden";
      return d.disabled || d.hidden || f ? NodeFilter.FILTER_SKIP : d.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    l.push(o.currentNode);
  return l;
}
mt(Tp, "getTabbableCandidates");
function Kf(n, l) {
  const r = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(r ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : Pb(o, { upTo: l })))
      return o;
}
mt(Kf, "findVisible");
function Pb(n, { upTo: l }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (l !== void 0 && n === l) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
mt(Pb, "isHidden");
function Ub(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
mt(Ub, "isSelectableInput");
function xi(n, { select: l = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && Ub(n) && l && n.select();
  }
}
mt(xi, "focus");
var Gy = kb();
function kb() {
  let n = [];
  return {
    add(l) {
      const r = n[0];
      l !== r && (r == null || r.pause()), n = Jf(n, l), n.unshift(l);
    },
    remove(l) {
      var r;
      n = Jf(n, l), (r = n[0]) == null || r.resume();
    }
  };
}
mt(kb, "createFocusScopesStack");
function Jf(n, l) {
  const r = [...n], o = r.indexOf(l);
  return o !== -1 && r.splice(o, 1), r;
}
mt(Jf, "arrayRemove");
function Vb(n) {
  return n.filter((l) => l.tagName !== "A");
}
mt(Vb, "removeLinks");
var oE = Object.defineProperty, sE = (n, l) => oE(n, "name", { value: l, configurable: !0 }), Fb = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ sE(function(l, r) {
    var h;
    const { container: o, ...d } = l, [f, p] = S.useState(!1);
    ct(() => p(!0), []);
    const g = o || f && ((h = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : h.body);
    return g ? co.createPortal(/* @__PURE__ */ u.jsx(ut.div, { ...d, ref: r }), g) : null;
  }, "Portal")
), cE = Object.defineProperty, Ap = (n, l) => cE(n, "name", { value: l, configurable: !0 }), qs = 0, $n = null;
function uE(n) {
  return vc(), n.children;
}
Ap(uE, "FocusGuards");
function vc() {
  S.useEffect(() => {
    $n || ($n = { start: Wf(), end: Wf() });
    const { start: n, end: l } = $n;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), qs++, () => {
      qs === 1 && ($n == null || $n.start.remove(), $n == null || $n.end.remove(), $n = null), qs = Math.max(0, qs - 1);
    };
  }, []);
}
Ap(vc, "useFocusGuards");
function Wf() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Ap(Wf, "createFocusGuard");
var Xn = function() {
  return Xn = Object.assign || function(l) {
    for (var r, o = 1, d = arguments.length; o < d; o++) {
      r = arguments[o];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (l[f] = r[f]);
    }
    return l;
  }, Xn.apply(this, arguments);
};
function Gb(n, l) {
  var r = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && l.indexOf(o) < 0 && (r[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, o = Object.getOwnPropertySymbols(n); d < o.length; d++)
      l.indexOf(o[d]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[d]) && (r[o[d]] = n[o[d]]);
  return r;
}
function dE(n, l, r) {
  if (r || arguments.length === 2) for (var o = 0, d = l.length, f; o < d; o++)
    (f || !(o in l)) && (f || (f = Array.prototype.slice.call(l, 0, o)), f[o] = l[o]);
  return n.concat(f || Array.prototype.slice.call(l));
}
var Ws = "right-scroll-bar-position", ec = "width-before-scroll-bar", fE = "with-scroll-bars-hidden", pE = "--removed-body-scroll-bar-size";
function jf(n, l) {
  return typeof n == "function" ? n(l) : n && (n.current = l), n;
}
function gE(n, l) {
  var r = S.useState(function() {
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
          var d = r.value;
          d !== o && (r.value = o, r.callback(o, d));
        }
      }
    };
  })[0];
  return r.callback = l, r.facade;
}
var mE = typeof window < "u" ? S.useLayoutEffect : S.useEffect, qy = /* @__PURE__ */ new WeakMap();
function hE(n, l) {
  var r = gE(null, function(o) {
    return n.forEach(function(d) {
      return jf(d, o);
    });
  });
  return mE(function() {
    var o = qy.get(r);
    if (o) {
      var d = new Set(o), f = new Set(n), p = r.current;
      d.forEach(function(g) {
        f.has(g) || jf(g, null);
      }), f.forEach(function(g) {
        d.has(g) || jf(g, p);
      });
    }
    qy.set(r, n);
  }, [n]), r;
}
function vE(n) {
  return n;
}
function yE(n, l) {
  l === void 0 && (l = vE);
  var r = [], o = !1, d = {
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
        var b = p;
        p = [], b.forEach(f);
      }, v = function() {
        return Promise.resolve().then(h);
      };
      v(), r = {
        push: function(b) {
          p.push(b), v();
        },
        filter: function(b) {
          return p = p.filter(b), r;
        }
      };
    }
  };
  return d;
}
function xE(n) {
  n === void 0 && (n = {});
  var l = yE(null);
  return l.options = Xn({ async: !0, ssr: !1 }, n), l;
}
var qb = function(n) {
  var l = n.sideCar, r = Gb(n, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = l.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return S.createElement(o, Xn({}, r));
};
qb.isSideCarExport = !0;
function bE(n, l) {
  return n.useMedium(l), qb;
}
var Yb = xE(), Df = function() {
}, yc = S.forwardRef(function(n, l) {
  var r = S.useRef(null), o = S.useState({
    onScrollCapture: Df,
    onWheelCapture: Df,
    onTouchMoveCapture: Df
  }), d = o[0], f = o[1], p = n.forwardProps, g = n.children, h = n.className, v = n.removeScrollBar, b = n.enabled, y = n.shards, x = n.sideCar, C = n.noRelative, R = n.noIsolation, w = n.inert, E = n.allowPinchZoom, j = n.as, z = j === void 0 ? "div" : j, D = n.gapMode, A = Gb(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), N = x, L = hE([r, l]), P = Xn(Xn({}, A), d);
  return S.createElement(
    S.Fragment,
    null,
    b && S.createElement(N, { sideCar: Yb, removeScrollBar: v, shards: y, noRelative: C, noIsolation: R, inert: w, setCallbacks: f, allowPinchZoom: !!E, lockRef: r, gapMode: D }),
    p ? S.cloneElement(S.Children.only(g), Xn(Xn({}, P), { ref: L })) : S.createElement(z, Xn({}, P, { className: h, ref: L }), g)
  );
});
yc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
yc.classNames = {
  fullWidth: ec,
  zeroRight: Ws
};
var SE = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function _E() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var l = SE();
  return l && n.setAttribute("nonce", l), n;
}
function CE(n, l) {
  n.styleSheet ? n.styleSheet.cssText = l : n.appendChild(document.createTextNode(l));
}
function wE(n) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(n);
}
var RE = function() {
  var n = 0, l = null;
  return {
    add: function(r) {
      n == 0 && (l = _E()) && (CE(l, r), wE(l)), n++;
    },
    remove: function() {
      n--, !n && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, EE = function() {
  var n = RE();
  return function(l, r) {
    S.useEffect(function() {
      return n.add(l), function() {
        n.remove();
      };
    }, [l && r]);
  };
}, $b = function() {
  var n = EE(), l = function(r) {
    var o = r.styles, d = r.dynamic;
    return n(o, d), null;
  };
  return l;
}, jE = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Tf = function(n) {
  return parseInt(n || "", 10) || 0;
}, DE = function(n) {
  var l = window.getComputedStyle(document.body), r = l[n === "padding" ? "paddingLeft" : "marginLeft"], o = l[n === "padding" ? "paddingTop" : "marginTop"], d = l[n === "padding" ? "paddingRight" : "marginRight"];
  return [Tf(r), Tf(o), Tf(d)];
}, TE = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return jE;
  var l = DE(n), r = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, o - r + l[2] - l[0])
  };
}, AE = $b(), Va = "data-scroll-locked", OE = function(n, l, r, o) {
  var d = n.left, f = n.top, p = n.right, g = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(fE, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(g, "px ").concat(o, `;
  }
  body[`).concat(Va, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(o, ";"),
    r === "margin" && `
    padding-left: `.concat(d, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(p, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(g, "px ").concat(o, `;
    `),
    r === "padding" && "padding-right: ".concat(g, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(Ws, ` {
    right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(ec, ` {
    margin-right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(Ws, " .").concat(Ws, ` {
    right: 0 `).concat(o, `;
  }
  
  .`).concat(ec, " .").concat(ec, ` {
    margin-right: 0 `).concat(o, `;
  }
  
  body[`).concat(Va, `] {
    `).concat(pE, ": ").concat(g, `px;
  }
`);
}, Yy = function() {
  var n = parseInt(document.body.getAttribute(Va) || "0", 10);
  return isFinite(n) ? n : 0;
}, NE = function() {
  S.useEffect(function() {
    return document.body.setAttribute(Va, (Yy() + 1).toString()), function() {
      var n = Yy() - 1;
      n <= 0 ? document.body.removeAttribute(Va) : document.body.setAttribute(Va, n.toString());
    };
  }, []);
}, ME = function(n) {
  var l = n.noRelative, r = n.noImportant, o = n.gapMode, d = o === void 0 ? "margin" : o;
  NE();
  var f = S.useMemo(function() {
    return TE(d);
  }, [d]);
  return S.createElement(AE, { styles: OE(f, !l, d, r ? "" : "!important") });
}, ep = !1;
if (typeof window < "u")
  try {
    var Ys = Object.defineProperty({}, "passive", {
      get: function() {
        return ep = !0, !0;
      }
    });
    window.addEventListener("test", Ys, Ys), window.removeEventListener("test", Ys, Ys);
  } catch {
    ep = !1;
  }
var La = ep ? { passive: !1 } : !1, zE = function(n) {
  return n.tagName === "TEXTAREA";
}, Xb = function(n, l) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[l] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !zE(n) && r[l] === "visible")
  );
}, IE = function(n) {
  return Xb(n, "overflowY");
}, BE = function(n) {
  return Xb(n, "overflowX");
}, $y = function(n, l) {
  var r = l.ownerDocument, o = l;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var d = Qb(n, o);
    if (d) {
      var f = Zb(n, o), p = f[1], g = f[2];
      if (p > g)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== r.body);
  return !1;
}, HE = function(n) {
  var l = n.scrollTop, r = n.scrollHeight, o = n.clientHeight;
  return [
    l,
    r,
    o
  ];
}, LE = function(n) {
  var l = n.scrollLeft, r = n.scrollWidth, o = n.clientWidth;
  return [
    l,
    r,
    o
  ];
}, Qb = function(n, l) {
  return n === "v" ? IE(l) : BE(l);
}, Zb = function(n, l) {
  return n === "v" ? HE(l) : LE(l);
}, PE = function(n, l) {
  return n === "h" && l === "rtl" ? -1 : 1;
}, UE = function(n, l, r, o, d) {
  var f = PE(n, window.getComputedStyle(l).direction), p = f * o, g = r.target, h = l.contains(g), v = !1, b = p > 0, y = 0, x = 0;
  do {
    if (!g)
      break;
    var C = Zb(n, g), R = C[0], w = C[1], E = C[2], j = w - E - f * R;
    (R || j) && Qb(n, g) && (y += j, x += R);
    var z = g.parentNode;
    g = z && z.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? z.host : z;
  } while (
    // portaled content
    !h && g !== document.body || // self content
    h && (l.contains(g) || l === g)
  );
  return (b && Math.abs(y) < 1 || !b && Math.abs(x) < 1) && (v = !0), v;
}, $s = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, Xy = function(n) {
  return [n.deltaX, n.deltaY];
}, Qy = function(n) {
  return n && "current" in n ? n.current : n;
}, kE = function(n, l) {
  return n[0] === l[0] && n[1] === l[1];
}, VE = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, FE = 0, Pa = [];
function GE(n) {
  var l = S.useRef([]), r = S.useRef([0, 0]), o = S.useRef(), d = S.useState(FE++)[0], f = S.useState($b)[0], p = S.useRef(n);
  S.useEffect(function() {
    p.current = n;
  }, [n]), S.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(d));
      var w = dE([n.lockRef.current], (n.shards || []).map(Qy), !0).filter(Boolean);
      return w.forEach(function(E) {
        return E.classList.add("allow-interactivity-".concat(d));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(d)), w.forEach(function(E) {
          return E.classList.remove("allow-interactivity-".concat(d));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var g = S.useCallback(function(w, E) {
    if ("touches" in w && w.touches.length === 2 || w.type === "wheel" && w.ctrlKey)
      return !p.current.allowPinchZoom;
    var j = $s(w), z = r.current, D = "deltaX" in w ? w.deltaX : z[0] - j[0], A = "deltaY" in w ? w.deltaY : z[1] - j[1], N, L = w.target, P = Math.abs(D) > Math.abs(A) ? "h" : "v";
    if ("touches" in w && P === "h" && L.type === "range")
      return !1;
    var G = window.getSelection(), Q = G && G.anchorNode, K = Q ? Q === L || Q.contains(L) : !1;
    if (K)
      return !1;
    var ee = $y(P, L);
    if (!ee)
      return !0;
    if (ee ? N = P : (N = P === "v" ? "h" : "v", ee = $y(P, L)), !ee)
      return !1;
    if (!o.current && "changedTouches" in w && (D || A) && (o.current = N), !N)
      return !0;
    var oe = o.current || N;
    return UE(oe, E, w, oe === "h" ? D : A);
  }, []), h = S.useCallback(function(w) {
    var E = w;
    if (!(!Pa.length || Pa[Pa.length - 1] !== f)) {
      var j = "deltaY" in E ? Xy(E) : $s(E), z = l.current.filter(function(N) {
        return N.name === E.type && (N.target === E.target || E.target === N.shadowParent) && kE(N.delta, j);
      })[0];
      if (z && z.should) {
        E.cancelable && E.preventDefault();
        return;
      }
      if (!z) {
        var D = (p.current.shards || []).map(Qy).filter(Boolean).filter(function(N) {
          return N.contains(E.target);
        }), A = D.length > 0 ? g(E, D[0]) : !p.current.noIsolation;
        A && E.cancelable && E.preventDefault();
      }
    }
  }, []), v = S.useCallback(function(w, E, j, z) {
    var D = { name: w, delta: E, target: j, should: z, shadowParent: qE(j) };
    l.current.push(D), setTimeout(function() {
      l.current = l.current.filter(function(A) {
        return A !== D;
      });
    }, 1);
  }, []), b = S.useCallback(function(w) {
    r.current = $s(w), o.current = void 0;
  }, []), y = S.useCallback(function(w) {
    v(w.type, Xy(w), w.target, g(w, n.lockRef.current));
  }, []), x = S.useCallback(function(w) {
    v(w.type, $s(w), w.target, g(w, n.lockRef.current));
  }, []);
  S.useEffect(function() {
    return Pa.push(f), n.setCallbacks({
      onScrollCapture: y,
      onWheelCapture: y,
      onTouchMoveCapture: x
    }), document.addEventListener("wheel", h, La), document.addEventListener("touchmove", h, La), document.addEventListener("touchstart", b, La), function() {
      Pa = Pa.filter(function(w) {
        return w !== f;
      }), document.removeEventListener("wheel", h, La), document.removeEventListener("touchmove", h, La), document.removeEventListener("touchstart", b, La);
    };
  }, []);
  var C = n.removeScrollBar, R = n.inert;
  return S.createElement(
    S.Fragment,
    null,
    R ? S.createElement(f, { styles: VE(d) }) : null,
    C ? S.createElement(ME, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function qE(n) {
  for (var l = null; n !== null; )
    n instanceof ShadowRoot && (l = n.host, n = n.host), n = n.parentNode;
  return l;
}
const YE = bE(Yb, GE);
var Op = S.forwardRef(function(n, l) {
  return S.createElement(yc, Xn({}, n, { ref: l, sideCar: YE }));
});
Op.classNames = yc.classNames;
var $E = Object.defineProperty, Ei = (n, l) => $E(n, "name", { value: l, configurable: !0 }), Jr = /* @__PURE__ */ new WeakMap(), Xs = /* @__PURE__ */ new WeakMap(), Af = 0, Of = /* @__PURE__ */ new Map(), XE = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), QE = "[aria-live], [data-radix-aria-hidden-exclude]", tp = "radix-aria-hidden-exclude-mount", np = "radix-aria-hidden-exclude-unmount";
function ZE(n) {
  n.dispatchEvent(new Event(tp, { bubbles: !0, composed: !0 }));
}
Ei(ZE, "notifyExcludedElementMounted");
function KE(n) {
  n.dispatchEvent(
    new Event(np, { bubbles: !0, composed: !0 })
  );
}
Ei(KE, "notifyExcludedElementUnmounting");
function Np(n) {
  return n && (n.host || Np(n.parentNode));
}
Ei(Np, "unwrapHost");
function Kb(n, l) {
  const r = /* @__PURE__ */ new Set();
  for (const o of l)
    if (n.contains(o))
      r.add(o);
    else {
      const d = Np(o);
      d && n.contains(d) && r.add(d);
    }
  return r;
}
Ei(Kb, "correctTargets");
function Mp(n, l, r, o) {
  const d = Kb(l, n), f = Of.get(r) ?? /* @__PURE__ */ new WeakMap();
  Of.set(r, f);
  const p = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new WeakSet(), h = new Set(d);
  for (const N of l.querySelectorAll(QE))
    h.add(N);
  let v = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), y = !1;
  return x(l, h), Af++, l.addEventListener(tp, j), l.addEventListener(np, z), () => {
    y = !0, l.removeEventListener(tp, j), l.removeEventListener(np, z);
    for (const N of p)
      R(N);
    Af--, Af || (Jr = /* @__PURE__ */ new WeakMap(), Xs = /* @__PURE__ */ new WeakMap(), Of.clear());
  };
  function x(N, L) {
    v = /* @__PURE__ */ new Set(), b = new Set(h);
    for (const P of L)
      D(P);
    A(N), v.clear(), b.clear();
  }
  function C(N) {
    const L = N.getAttribute(o), P = o === "inert" ? L !== null : L !== null && L !== "false", G = (Jr.get(N) || 0) + 1, Q = (f.get(N) || 0) + 1;
    Jr.set(N, G), f.set(N, Q), p.add(N), G === 1 && P && Xs.set(N, !0), Q === 1 && N.setAttribute(r, "true"), P || N.setAttribute(o, "true");
  }
  function R(N) {
    const L = Jr.get(N) - 1, P = f.get(N) - 1;
    Jr.set(N, L), f.set(N, P), p.delete(N), L || (Xs.has(N) || N.removeAttribute(o), Xs.delete(N)), P || N.removeAttribute(r);
  }
  function w(N) {
    for (const L of h)
      if (N.contains(L))
        return !0;
    return !1;
  }
  function E(N) {
    for (const L of h)
      if (L.contains(N))
        return !0;
    return !1;
  }
  function j(N) {
    const L = N.target;
    let P = null, G = !1, Q = L;
    for (; Q && Q !== l; ) {
      if (p.has(Q)) {
        P = Q;
        break;
      }
      g.has(Q) && (G = !0), Q = Q.parentElement;
    }
    P ? (h.add(L), R(P), x(P, [L])) : G && h.add(L);
  }
  function z(N) {
    const L = N.target;
    if (!h.has(L))
      return;
    const P = [];
    let G = L.parentElement;
    for (; G && G !== l; )
      P.push(G), G = G.parentElement;
    queueMicrotask(() => {
      if (y || L.isConnected)
        return;
      h.delete(L);
      let Q = null;
      for (const K of P)
        if (K.isConnected) {
          if (w(K) || E(K))
            break;
          g.has(K) && (Q = K);
        }
      if (Q) {
        for (const K of p)
          Q.contains(K) && R(K);
        C(Q);
      }
    });
  }
  function D(N) {
    !N || v.has(N) || (v.add(N), D(N.parentNode));
  }
  function A(N) {
    if (!(!N || b.has(N))) {
      g.add(N);
      for (const L of N.children)
        if (!XE.has(L.localName))
          if (v.has(L))
            A(L);
          else
            try {
              C(L);
            } catch {
            }
    }
  }
}
Ei(Mp, "applyAttributeToOthers");
function xc(n, l, r = "data-aria-hidden") {
  return Mp(n, l, r, "aria-hidden");
}
Ei(xc, "hideOthers");
function Jb(n, l, r = "data-inert-ed") {
  return Mp(n, l, r, "inert");
}
Ei(Jb, "inertOthers");
function Wb() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Ei(Wb, "supportsInert");
function JE(n, l, r = "data-suppressed") {
  return (Wb() ? Jb : xc)(n, l, r);
}
Ei(JE, "suppressOthers");
var WE = Object.defineProperty, Zt = (n, l) => WE(n, "name", { value: l, configurable: !0 }), zp = "Dialog", [e0, zA] = /* @__PURE__ */ Yl(zp), [ej, ti] = e0(zp), tj = /* @__PURE__ */ Zt((n) => {
  const {
    __scopeDialog: l,
    children: r,
    open: o,
    defaultOpen: d,
    onOpenChange: f,
    modal: p = !0
  } = n, g = S.useRef(null), h = S.useRef(null), { nodes: v, registry: b } = Bb(), [y, x] = to({
    prop: o,
    defaultProp: d ?? !1,
    onChange: f,
    caller: zp
  }), C = Ga(), R = Ga(), [w, E] = S.useState(C), [j, z] = S.useState(R), [D, A] = S.useState(() => /* @__PURE__ */ new Set()), [N, L] = S.useState(0);
  return /* @__PURE__ */ u.jsx(
    ej,
    {
      scope: l,
      triggerRef: g,
      contentRef: h,
      contentId: j || R,
      setContentId: z,
      titleId: w || C,
      setTitleId: E,
      descriptionIds: D,
      setDescriptionIds: A,
      titlePresent: N > 0,
      descriptionPresent: D.size > 0,
      setTitleCount: L,
      open: y,
      onOpenChange: x,
      onOpenToggle: S.useCallback(() => x((P) => !P), [x]),
      modal: p,
      branchNodes: v,
      branchRegistry: b,
      children: r
    }
  );
}, "Dialog"), t0 = "DialogPortal", [nj, n0] = e0(t0, {
  forceMount: void 0
}), i0 = /* @__PURE__ */ Zt((n) => {
  const { __scopeDialog: l, forceMount: r, children: o, container: d } = n, f = ti(t0, l);
  return /* @__PURE__ */ u.jsx(nj, { scope: l, forceMount: r, children: S.Children.map(o, (p) => /* @__PURE__ */ u.jsx(so, { present: r || f.open, children: /* @__PURE__ */ u.jsx(Fb, { asChild: !0, container: d, children: p }) })) });
}, "DialogPortal"), ip = "DialogOverlay", l0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Zt(function(l, r) {
    const o = n0(ip, l.__scopeDialog), { forceMount: d = o.forceMount, ...f } = l, p = ti(ip, l.__scopeDialog);
    return p.modal ? /* @__PURE__ */ u.jsx(so, { present: d || p.open, children: /* @__PURE__ */ u.jsx(lj, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), ij = /* @__PURE__ */ sl("DialogOverlay.RemoveScroll"), lj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Zt(function(l, r) {
    const { __scopeDialog: o, ...d } = l, f = ti(ip, o), p = Ab(), g = it(r, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ u.jsx(
        Op,
        {
          as: ij,
          allowPinchZoom: !0,
          shards: S.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((h) => ({ current: h }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ u.jsx(
            ut.div,
            {
              "data-state": Ip(f.open),
              ...d,
              ref: g,
              style: { pointerEvents: "auto", ...d.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), no = "DialogContent", a0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Zt(function(l, r) {
    const o = n0(no, l.__scopeDialog), { forceMount: d = o.forceMount, ...f } = l, p = ti(no, l.__scopeDialog);
    return /* @__PURE__ */ u.jsx(so, { present: d || p.open, children: p.modal ? /* @__PURE__ */ u.jsx(aj, { ...f, ref: r }) : /* @__PURE__ */ u.jsx(rj, { ...f, ref: r }) });
  }, "DialogContent")
), aj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Zt(function(l, r) {
    const o = ti(no, l.__scopeDialog), d = S.useRef(null), f = it(r, o.contentRef, d);
    return S.useEffect(() => {
      const p = d.current;
      if (p) {
        const g = p.ownerDocument;
        return xc(/* @__PURE__ */ new Set([p]), g.body);
      }
    }, []), /* @__PURE__ */ u.jsx(
      r0,
      {
        ...l,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: Je(l.onCloseAutoFocus, (p) => {
          var g;
          p.preventDefault(), (g = o.triggerRef.current) == null || g.focus();
        }),
        onPointerDownOutside: Je(l.onPointerDownOutside, (p) => {
          const g = p.detail.originalEvent, h = g.button === 0 && g.ctrlKey === !0;
          (g.button === 2 || h) && p.preventDefault();
        }),
        onFocusOutside: Je(
          l.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), rj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Zt(function(l, r) {
    const o = ti(no, l.__scopeDialog), d = S.useRef(!1), f = S.useRef(!1);
    return /* @__PURE__ */ u.jsx(
      r0,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var g, h;
          (g = l.onCloseAutoFocus) == null || g.call(l, p), p.defaultPrevented || (d.current || (h = o.triggerRef.current) == null || h.focus(), p.preventDefault()), d.current = !1, f.current = !1;
        },
        onInteractOutside: (p) => {
          var v, b;
          (v = l.onInteractOutside) == null || v.call(l, p), p.defaultPrevented || (d.current = !0, p.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const g = p.target;
          ((b = o.triggerRef.current) == null ? void 0 : b.contains(g)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && f.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), r0 = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Zt(function(l, r) {
    const {
      __scopeDialog: o,
      trapFocus: d,
      onOpenAutoFocus: f,
      onCloseAutoFocus: p,
      "aria-describedby": g,
      children: h,
      id: v,
      ...b
    } = l, y = ti(no, o);
    vc();
    const { setContentId: x } = y;
    return ct(() => (x(bc(v) || void 0), () => x(void 0)), [v, x]), /* @__PURE__ */ u.jsx(Ib, { registry: y.branchRegistry, children: /* @__PURE__ */ u.jsx(
      Mb,
      {
        asChild: !0,
        loop: !0,
        trapped: d,
        branches: y.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ u.jsx(
          Tb,
          {
            role: "dialog",
            id: y.contentId,
            "aria-labelledby": y.titlePresent ? y.titleId : void 0,
            "aria-describedby": y.descriptionPresent ? u0(g, ...y.descriptionIds) : g,
            "data-state": Ip(y.open),
            ...b,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => y.onOpenChange(!1),
            children: h
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), o0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Zt(function(l, r) {
    const { __scopeDialog: o, id: d, ...f } = l, p = ti("DialogTitle", o), { setTitleCount: g, setTitleId: h } = p;
    return ct(() => (g((v) => v + 1), () => g((v) => v - 1)), [g]), ct(() => (h(bc(d) || void 0), () => h(void 0)), [d, h]), /* @__PURE__ */ u.jsx(ut.h2, { id: p.titleId, ...f, ref: r });
  }, "DialogTitle")
), s0 = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Zt(function(l, r) {
    const { __scopeDialog: o, id: d, ...f } = l, p = ti("DialogDescription", o), { setDescriptionIds: g } = p, h = Ga(), v = bc(d) || h;
    return ct(() => (g((b) => {
      if (b.has(v))
        return b;
      const y = new Set(b);
      return y.add(v), y;
    }), () => {
      g((b) => {
        const y = new Set(b);
        return y.delete(v), y.size === b.size ? b : y;
      });
    }), [g, v]), /* @__PURE__ */ u.jsx(ut.p, { id: v, ...f, ref: r });
  }, "DialogDescription")
), oj = "DialogClose", c0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Zt(function(l, r) {
    const { __scopeDialog: o, ...d } = l, f = ti(oj, o);
    return /* @__PURE__ */ u.jsx(
      ut.button,
      {
        type: "button",
        ...d,
        ref: r,
        onClick: Je(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function u0(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of r.trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Zt(u0, "concatAriaDescribedby");
function Ip(n) {
  return n ? "open" : "closed";
}
Zt(Ip, "getState");
function bc(n) {
  return typeof n == "number" ? String(n) : n;
}
Zt(bc, "toValidId");
var sj = Object.defineProperty, yt = (n, l) => sj(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function d0(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Yl(l), [d, f] = r(
    l,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), p = /* @__PURE__ */ yt((w) => {
    const { scope: E, children: j } = w, z = S.useRef(null), D = S.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ u.jsx(d, { scope: E, itemMap: D, collectionRef: z, children: j });
  }, "CollectionProvider");
  p.displayName = l;
  const g = n + "CollectionSlot", h = /* @__PURE__ */ sl(g), v = S.forwardRef(
    (w, E) => {
      const { scope: j, children: z } = w, D = f(g, j), A = it(E, D.collectionRef);
      return /* @__PURE__ */ u.jsx(h, { ref: A, children: z });
    }
  );
  v.displayName = g;
  const b = n + "CollectionItemSlot", y = "data-radix-collection-item", x = /* @__PURE__ */ sl(b), C = S.forwardRef(
    (w, E) => {
      const { scope: j, children: z, ...D } = w, A = S.useRef(null), N = it(E, A), L = f(b, j);
      return S.useEffect(() => (L.itemMap.set(A, { ref: A, ...D }), () => void L.itemMap.delete(A))), /* @__PURE__ */ u.jsx(x, { [y]: "", ref: N, children: z });
    }
  );
  C.displayName = b;
  function R(w) {
    const E = f(n + "CollectionConsumer", w);
    return S.useCallback(() => {
      const z = E.collectionRef.current;
      if (!z) return [];
      const D = Array.from(z.querySelectorAll(`[${y}]`));
      return Array.from(E.itemMap.values()).sort(
        (L, P) => D.indexOf(L.ref.current) - D.indexOf(P.ref.current)
      );
    }, [E.collectionRef, E.itemMap]);
  }
  return yt(R, "useCollection"), [
    { Provider: p, Slot: v, ItemSlot: C },
    R,
    o
  ];
}
yt(d0, "createCollection");
var Zy = /* @__PURE__ */ new WeakMap(), st, un, Qs = (un = class extends Map {
  constructor(r) {
    super(r);
    _y(this, st);
    uf(this, st, [...super.keys()]), Zy.set(this, !0);
  }
  set(r, o) {
    return Zy.get(this) && !this.has(r) && Mt(this, st).push(r), super.set(r, o), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(r, o, d) {
    const f = this.has(o), p = f ? this.size : this.size + 1, g = Bp(r), h = g >= 0 ? Math.min(g, p - 1) : Math.max(p + g, 0);
    if (f ? Mt(this, st).indexOf(o) === h : h === this.size)
      return this.set(o, d), this;
    const v = Mt(this, st).filter((y) => y !== o);
    v.splice(h, 0, o);
    const b = v.map((y) => [
      y,
      y === o ? d : this.get(y)
    ]);
    this.clear();
    for (const [y, x] of b)
      this.set(y, x);
    return this;
  }
  with(r, o, d) {
    const f = new un(this);
    return f.insert(r, o, d), f;
  }
  before(r) {
    const o = Mt(this, st).indexOf(r) - 1;
    if (!(o < 0))
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(r, o, d) {
    const f = Mt(this, st).indexOf(r);
    if (f === -1)
      return this;
    const p = Mt(this, st).indexOf(o), g = p !== -1 && p < f ? f - 1 : f;
    return this.insert(g, o, d);
  }
  after(r) {
    let o = Mt(this, st).indexOf(r);
    if (o = o === -1 || o === this.size - 1 ? -1 : o + 1, o !== -1)
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(r, o, d) {
    const f = Mt(this, st).indexOf(r);
    if (f === -1)
      return this;
    const p = Mt(this, st).indexOf(o), g = p !== -1 && p <= f ? f : f + 1;
    return this.insert(g, o, d);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return uf(this, st, []), super.clear();
  }
  delete(r) {
    const o = super.delete(r);
    return o && Mt(this, st).splice(Mt(this, st).indexOf(r), 1), o;
  }
  deleteAt(r) {
    const o = this.keyAt(r);
    return o !== void 0 ? this.delete(o) : !1;
  }
  at(r) {
    const o = tc(Mt(this, st), r);
    if (o !== void 0)
      return this.get(o);
  }
  entryAt(r) {
    const o = tc(Mt(this, st), r);
    if (o !== void 0)
      return [o, this.get(o)];
  }
  indexOf(r) {
    return Mt(this, st).indexOf(r);
  }
  keyAt(r) {
    return tc(Mt(this, st), r);
  }
  from(r, o) {
    const d = this.indexOf(r);
    if (d === -1)
      return;
    let f = d + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.at(f);
  }
  keyFrom(r, o) {
    const d = this.indexOf(r);
    if (d === -1)
      return;
    let f = d + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.keyAt(f);
  }
  find(r, o) {
    let d = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, d, this]))
        return f;
      d++;
    }
  }
  findIndex(r, o) {
    let d = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, d, this]))
        return d;
      d++;
    }
    return -1;
  }
  filter(r, o) {
    const d = [];
    let f = 0;
    for (const p of this)
      Reflect.apply(r, o, [p, f, this]) && d.push(p), f++;
    return new un(d);
  }
  map(r, o) {
    const d = [];
    let f = 0;
    for (const p of this)
      d.push([p[0], Reflect.apply(r, o, [p, f, this])]), f++;
    return new un(d);
  }
  reduce(...r) {
    const [o, d] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = 0, g = d;
    for (const h of this)
      p === 0 && !f ? g = h : g = Reflect.apply(o, this, [g, h, p, this]), p++;
    return g;
  }
  reduceRight(...r) {
    const [o, d] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = d;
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
    for (const [d, f] of o)
      this.set(d, f);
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
    return new un(o);
  }
  toReversed() {
    const r = new un();
    for (let o = this.size - 1; o >= 0; o--) {
      const d = this.keyAt(o), f = this.get(d);
      r.set(d, f);
    }
    return r;
  }
  toSpliced(...r) {
    const o = [...this.entries()];
    return o.splice(...r), new un(o);
  }
  slice(r, o) {
    const d = new un();
    for (const f of Mt(this, st).slice(r, o))
      d.set(f, this.get(f));
    return d;
  }
  every(r, o) {
    let d = 0;
    for (const f of this) {
      if (!Reflect.apply(r, o, [f, d, this]))
        return !1;
      d++;
    }
    return !0;
  }
  some(r, o) {
    let d = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, d, this]))
        return !0;
      d++;
    }
    return !1;
  }
}, st = new WeakMap(), yt(un, "OrderedDict"), un);
function tc(n, l) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(n, l);
  const r = f0(n, l);
  return r === -1 ? void 0 : n[r];
}
yt(tc, "at");
function f0(n, l) {
  const r = n.length, o = Bp(l), d = o >= 0 ? o : r + o;
  return d < 0 || d >= r ? -1 : d;
}
yt(f0, "toSafeIndex");
function Bp(n) {
  return n !== n || n === 0 ? 0 : Math.trunc(n);
}
yt(Bp, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function cj(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Yl(l), [d, f] = r(l);
  d.displayName = n + "CollectionStableContextProvider";
  const [p, g] = r(l);
  p.displayName = n + "CollectionStatefulContextProvider";
  const h = /* @__PURE__ */ yt(({ state: L, ...P }) => L ? /* @__PURE__ */ u.jsx(b, { ...P, state: L }) : /* @__PURE__ */ u.jsx(v, { ...P }), "CollectionProvider");
  h.displayName = l;
  const v = /* @__PURE__ */ yt((L) => {
    const P = z();
    return /* @__PURE__ */ u.jsx(b, { ...L, state: P });
  }, "CollectionInit");
  v.displayName = n + "CollectionInit";
  const b = /* @__PURE__ */ yt((L) => {
    const { scope: P, children: G, state: Q } = L, K = S.useRef(null), [ee, oe] = S.useState(
      null
    ), fe = it(K, oe), [pe, ge] = Q, $ = S.useRef(
      new Qs()
    ), te = S.useCallback(() => {
      const V = $.current;
      return m0(V) || V.sort(nc), V;
    }, []);
    return S.useEffect(() => {
      if (!ee)
        return;
      const V = h0(() => {
        ge((Z) => {
          const J = Z.toSorted(nc);
          return J.some(([Ue], We) => Z.keyAt(We) !== Ue) ? J : Z;
        });
      });
      return V.observe(ee, {
        childList: !0,
        subtree: !0
      }), () => {
        V.disconnect();
      };
    }, [ee, ge]), /* @__PURE__ */ u.jsx(
      d,
      {
        scope: P,
        collectionElementRef: fe,
        collectionElementRefObject: K,
        getCollection: te,
        setCollection: ge,
        registryRef: $,
        children: /* @__PURE__ */ u.jsx(
          p,
          {
            scope: P,
            collectionElement: ee,
            collection: pe,
            children: G
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  b.displayName = n + "CollectionProviderImpl";
  const y = n + "CollectionSlot", x = /* @__PURE__ */ sl(y), C = S.forwardRef(
    (L, P) => {
      const { scope: G, children: Q } = L, K = f(y, G), ee = it(P, K.collectionElementRef);
      return /* @__PURE__ */ u.jsx(x, { ref: ee, children: Q });
    }
  );
  C.displayName = y;
  const R = n + "CollectionItemSlot", w = "data-radix-collection-item", E = /* @__PURE__ */ sl(R), j = S.forwardRef(
    (L, P) => {
      const { scope: G, children: Q, ...K } = L, ee = S.useRef(null), oe = f(R, G), { setCollection: fe, registryRef: pe } = oe, ge = S.useRef(K);
      p0(ge.current, K) || (ge.current = K);
      const $ = ge.current, te = S.useCallback(
        (J) => {
          const _e = pe.current;
          J ? _e.set(J, {
            ...ge.current,
            element: J
          }) : ee.current && _e.delete(ee.current);
        },
        [pe]
      ), V = it(P, te, ee);
      ct(() => {
        const J = ee.current, _e = pe.current;
        J && _e.has(J) && _e.set(J, { ...$, element: J });
      }, [$, pe]);
      const Z = S.useRef(null);
      return S.useEffect(() => {
        const J = ee.current, _e = Z.current;
        ((_e == null ? void 0 : _e.element) ?? null) === J && (!J || (_e == null ? void 0 : _e.itemData) === $) || (Z.current = J ? { element: J, itemData: $ } : null, fe((Ue) => {
          const We = new Qs(Ue);
          return _e && _e.element !== J && We.delete(_e.element), J && We.set(J, { ...$, element: J }), We.sort(nc);
        }));
      }), S.useEffect(() => () => {
        const J = Z.current;
        Z.current = null, J && fe((_e) => {
          if (!_e.has(J.element))
            return _e;
          const Ue = new Qs(_e);
          return Ue.delete(J.element), Ue;
        });
      }, [fe]), /* @__PURE__ */ u.jsx(E, { [w]: "", ref: V, children: Q });
    }
  );
  j.displayName = R;
  function z() {
    return S.useState(new Qs());
  }
  yt(z, "useInitCollection");
  function D(L) {
    const { collection: P } = g(n + "CollectionConsumer", L);
    return P;
  }
  yt(D, "useCollection");
  function A(L) {
    const { getCollection: P } = f(n + "CollectionConsumer", L);
    return P;
  }
  return yt(A, "useGetCollection"), [
    { Provider: h, Slot: C, ItemSlot: j },
    {
      createCollectionScope: o,
      useCollection: D,
      useGetCollection: A,
      useInitCollection: z
    }
  ];
}
yt(cj, "createCollection");
function p0(n, l) {
  if (n === l) return !0;
  if (typeof n != "object" || typeof l != "object" || n == null || l == null) return !1;
  const r = Object.keys(n), o = Object.keys(l);
  if (r.length !== o.length) return !1;
  for (const d of r)
    if (!Object.prototype.hasOwnProperty.call(l, d) || n[d] !== l[d]) return !1;
  return !0;
}
yt(p0, "shallowEqual");
function g0(n, l) {
  return !!(l.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING);
}
yt(g0, "isElementPreceding");
function m0(n) {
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
yt(m0, "isInDocumentOrder");
function nc(n, l) {
  return !n[1].element || !l[1].element ? 0 : g0(n[1].element, l[1].element) ? -1 : 1;
}
yt(nc, "sortByDocumentPosition");
function h0(n) {
  return new MutationObserver((r) => {
    for (const o of r)
      if (o.type === "childList") {
        n();
        return;
      }
  });
}
yt(h0, "getChildListObserver");
var uj = Object.defineProperty, dj = (n, l) => uj(n, "name", { value: l, configurable: !0 }), fj = {
  LTR: "ltr"
}, pj = S.createContext(void 0);
function v0(n) {
  const l = S.useContext(pj);
  return n || l || fj.LTR;
}
dj(v0, "useDirection");
const gj = ["top", "right", "bottom", "left"], cl = Math.min, bi = Math.max, rc = Math.round, Zs = Math.floor, Si = (n) => ({
  x: n,
  y: n
}), mj = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function y0(n, l, r) {
  return bi(n, cl(l, r));
}
function Ri(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function ul(n) {
  return n.split("-")[0];
}
function Ja(n) {
  return n.split("-")[1];
}
function Hp(n) {
  return n === "x" ? "y" : "x";
}
function Lp(n) {
  return n === "y" ? "height" : "width";
}
function Qn(n) {
  const l = n[0];
  return l === "t" || l === "b" ? "y" : "x";
}
function Pp(n) {
  return Hp(Qn(n));
}
function hj(n, l, r) {
  r === void 0 && (r = !1);
  const o = Ja(n), d = Pp(n), f = Lp(d);
  let p = d === "x" ? o === (r ? "end" : "start") ? "right" : "left" : o === "start" ? "bottom" : "top";
  return l.reference[f] > l.floating[f] && (p = oc(p)), [p, oc(p)];
}
function vj(n) {
  const l = oc(n);
  return [lp(n), l, lp(l)];
}
function lp(n) {
  return n.includes("start") ? n.replace("start", "end") : n.replace("end", "start");
}
const Ky = ["left", "right"], Jy = ["right", "left"], yj = ["top", "bottom"], xj = ["bottom", "top"];
function bj(n, l, r) {
  switch (n) {
    case "top":
    case "bottom":
      return r ? l ? Jy : Ky : l ? Ky : Jy;
    case "left":
    case "right":
      return l ? yj : xj;
    default:
      return [];
  }
}
function Sj(n, l, r, o) {
  const d = Ja(n);
  let f = bj(ul(n), r === "start", o);
  return d && (f = f.map((p) => p + "-" + d), l && (f = f.concat(f.map(lp)))), f;
}
function oc(n) {
  const l = ul(n);
  return mj[l] + n.slice(l.length);
}
function _j(n) {
  var l, r, o, d;
  return {
    top: (l = n.top) != null ? l : 0,
    right: (r = n.right) != null ? r : 0,
    bottom: (o = n.bottom) != null ? o : 0,
    left: (d = n.left) != null ? d : 0
  };
}
function x0(n) {
  return typeof n != "number" ? _j(n) : {
    top: n,
    right: n,
    bottom: n,
    left: n
  };
}
function sc(n) {
  const {
    x: l,
    y: r,
    width: o,
    height: d
  } = n;
  return {
    width: o,
    height: d,
    top: r,
    left: l,
    right: l + o,
    bottom: r + d,
    x: l,
    y: r
  };
}
function Wy(n, l, r) {
  let {
    reference: o,
    floating: d
  } = n;
  const f = Qn(l), p = Pp(l), g = Lp(p), h = ul(l), v = f === "y", b = o.x + o.width / 2 - d.width / 2, y = o.y + o.height / 2 - d.height / 2, x = o[g] / 2 - d[g] / 2;
  let C;
  switch (h) {
    case "top":
      C = {
        x: b,
        y: o.y - d.height
      };
      break;
    case "bottom":
      C = {
        x: b,
        y: o.y + o.height
      };
      break;
    case "right":
      C = {
        x: o.x + o.width,
        y
      };
      break;
    case "left":
      C = {
        x: o.x - d.width,
        y
      };
      break;
    default:
      C = {
        x: o.x,
        y: o.y
      };
  }
  const R = Ja(l);
  return R && (C[p] += x * (R === "end" ? 1 : -1) * (r && v ? -1 : 1)), C;
}
async function Cj(n, l) {
  var r;
  l === void 0 && (l = {});
  const {
    x: o,
    y: d,
    platform: f,
    rects: p,
    elements: g,
    strategy: h
  } = n, {
    boundary: v = "clippingAncestors",
    rootBoundary: b = "viewport",
    elementContext: y = "floating",
    altBoundary: x = !1,
    padding: C = 0
  } = Ri(l, n), R = x0(C), E = g[x ? y === "floating" ? "reference" : "floating" : y], j = sc(await f.getClippingRect({
    element: (r = await (f.isElement == null ? void 0 : f.isElement(E))) == null || r ? E : E.contextElement || await (f.getDocumentElement == null ? void 0 : f.getDocumentElement(g.floating)),
    boundary: v,
    rootBoundary: b,
    strategy: h
  })), z = y === "floating" ? {
    x: o,
    y: d,
    width: p.floating.width,
    height: p.floating.height
  } : p.reference, D = await (f.getOffsetParent == null ? void 0 : f.getOffsetParent(g.floating)), A = await (f.isElement == null ? void 0 : f.isElement(D)) && await (f.getScale == null ? void 0 : f.getScale(D)) || {
    x: 1,
    y: 1
  }, N = sc(f.convertOffsetParentRelativeRectToViewportRelativeRect ? await f.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: g,
    rect: z,
    offsetParent: D,
    strategy: h
  }) : z);
  return {
    top: (j.top - N.top + R.top) / A.y,
    bottom: (N.bottom - j.bottom + R.bottom) / A.y,
    left: (j.left - N.left + R.left) / A.x,
    right: (N.right - j.right + R.right) / A.x
  };
}
const wj = 50, Rj = async (n, l, r) => {
  const {
    placement: o = "bottom",
    strategy: d = "absolute",
    middleware: f = [],
    platform: p
  } = r, g = p.detectOverflow ? p : {
    ...p,
    detectOverflow: Cj
  }, h = await (p.isRTL == null ? void 0 : p.isRTL(l));
  let v = await p.getElementRects({
    reference: n,
    floating: l,
    strategy: d
  }), {
    x: b,
    y
  } = Wy(v, o, h), x = o, C = 0;
  const R = {};
  for (let w = 0; w < f.length; w++) {
    const E = f[w];
    if (!E)
      continue;
    const {
      name: j,
      fn: z
    } = E, {
      x: D,
      y: A,
      data: N,
      reset: L
    } = await z({
      x: b,
      y,
      initialPlacement: o,
      placement: x,
      strategy: d,
      middlewareData: R,
      rects: v,
      platform: g,
      elements: {
        reference: n,
        floating: l
      }
    });
    b = D ?? b, y = A ?? y, R[j] = {
      ...R[j],
      ...N
    }, L && C < wj && (C++, typeof L == "object" && (L.placement && (x = L.placement), L.rects && (v = L.rects === !0 ? await p.getElementRects({
      reference: n,
      floating: l,
      strategy: d
    }) : L.rects), {
      x: b,
      y
    } = Wy(v, x, h)), w = -1);
  }
  return {
    x: b,
    y,
    placement: x,
    strategy: d,
    middlewareData: R
  };
}, Ej = (n) => ({
  name: "arrow",
  options: n,
  async fn(l) {
    const {
      x: r,
      y: o,
      placement: d,
      rects: f,
      platform: p,
      elements: g,
      middlewareData: h
    } = l, {
      element: v,
      padding: b = 0
    } = Ri(n, l) || {};
    if (v == null)
      return {};
    const y = x0(b), x = {
      x: r,
      y: o
    }, C = Pp(d), R = Lp(C), w = await p.getDimensions(v), E = C === "y", j = E ? "top" : "left", z = E ? "bottom" : "right", D = E ? "clientHeight" : "clientWidth", A = f.reference[R] + f.reference[C] - x[C] - f.floating[R], N = x[C] - f.reference[C], L = await (p.getOffsetParent == null ? void 0 : p.getOffsetParent(v));
    let P = L ? L[D] : 0;
    (!P || !await (p.isElement == null ? void 0 : p.isElement(L))) && (P = g.floating[D] || f.floating[R]);
    const G = A / 2 - N / 2, Q = P / 2 - w[R] / 2 - 1, K = cl(y[j], Q), ee = cl(y[z], Q), oe = P - w[R] - ee, fe = P / 2 - w[R] / 2 + G, pe = y0(K, fe, oe), ge = !h.arrow && Ja(d) != null && fe !== pe && f.reference[R] / 2 - (fe < K ? K : ee) - w[R] / 2 < 0, $ = ge ? fe < K ? fe - K : fe - oe : 0;
    return {
      [C]: x[C] + $,
      data: {
        [C]: pe,
        centerOffset: fe - pe - $,
        ...ge && {
          alignmentOffset: $
        }
      },
      reset: ge
    };
  }
}), jj = function(n) {
  return n === void 0 && (n = {}), {
    name: "flip",
    options: n,
    async fn(l) {
      var r, o;
      const {
        placement: d,
        middlewareData: f,
        rects: p,
        initialPlacement: g,
        platform: h,
        elements: v
      } = l, {
        mainAxis: b = !0,
        crossAxis: y = !0,
        fallbackPlacements: x,
        fallbackStrategy: C = "bestFit",
        fallbackAxisSideDirection: R = "none",
        flipAlignment: w = !0,
        ...E
      } = Ri(n, l);
      if ((r = f.arrow) != null && r.alignmentOffset)
        return {};
      const j = ul(d), z = Qn(g), D = ul(g) === g, A = await (h.isRTL == null ? void 0 : h.isRTL(v.floating)), N = x || (D || !w ? [oc(g)] : vj(g)), L = R !== "none";
      !x && L && N.push(...Sj(g, w, R, A));
      const P = [g, ...N], G = await h.detectOverflow(l, E), Q = [];
      let K = ((o = f.flip) == null ? void 0 : o.overflows) || [];
      if (b && Q.push(G[j]), y) {
        const pe = hj(d, p, A);
        Q.push(G[pe[0]], G[pe[1]]);
      }
      if (K = [...K, {
        placement: d,
        overflows: Q
      }], !Q.every((pe) => pe <= 0)) {
        var ee, oe;
        const pe = (((ee = f.flip) == null ? void 0 : ee.index) || 0) + 1, ge = P[pe];
        if (ge && (!(y === "alignment" ? z !== Qn(ge) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        K.every((V) => Qn(V.placement) === z ? V.overflows[0] > 0 : !0)))
          return {
            data: {
              index: pe,
              overflows: K
            },
            reset: {
              placement: ge
            }
          };
        let $ = (oe = K.filter((te) => te.overflows[0] <= 0).sort((te, V) => te.overflows[1] - V.overflows[1])[0]) == null ? void 0 : oe.placement;
        if (!$)
          switch (C) {
            case "bestFit": {
              var fe;
              const te = (fe = K.filter((V) => {
                if (L) {
                  const Z = Qn(V.placement);
                  return Z === z || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  Z === "y";
                }
                return !0;
              }).map((V) => [V.placement, V.overflows.filter((Z) => Z > 0).reduce((Z, J) => Z + J, 0)]).sort((V, Z) => V[1] - Z[1])[0]) == null ? void 0 : fe[0];
              te && ($ = te);
              break;
            }
            case "initialPlacement":
              $ = g;
              break;
          }
        if (d !== $)
          return {
            reset: {
              placement: $
            }
          };
      }
      return {};
    }
  };
};
function ex(n, l) {
  return {
    top: n.top - l.height,
    right: n.right - l.width,
    bottom: n.bottom - l.height,
    left: n.left - l.width
  };
}
function tx(n) {
  return gj.some((l) => n[l] >= 0);
}
const Dj = function(n) {
  return n === void 0 && (n = {}), {
    name: "hide",
    options: n,
    async fn(l) {
      const {
        rects: r,
        platform: o
      } = l, {
        strategy: d = "referenceHidden",
        ...f
      } = Ri(n, l);
      switch (d) {
        case "referenceHidden": {
          const p = await o.detectOverflow(l, {
            ...f,
            elementContext: "reference"
          }), g = ex(p, r.reference);
          return {
            data: {
              referenceHiddenOffsets: g,
              referenceHidden: tx(g)
            }
          };
        }
        case "escaped": {
          const p = await o.detectOverflow(l, {
            ...f,
            altBoundary: !0
          }), g = ex(p, r.floating);
          return {
            data: {
              escapedOffsets: g,
              escaped: tx(g)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, b0 = /* @__PURE__ */ new Set(["left", "top"]);
async function Tj(n, l) {
  const {
    placement: r,
    platform: o,
    elements: d
  } = n, f = await (o.isRTL == null ? void 0 : o.isRTL(d.floating)), p = ul(r), g = Ja(r), h = Qn(r) === "y", v = b0.has(p) ? -1 : 1, b = f && h ? -1 : 1, y = Ri(l, n);
  let {
    mainAxis: x,
    crossAxis: C,
    alignmentAxis: R
  } = typeof y == "number" ? {
    mainAxis: y,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: y.mainAxis || 0,
    crossAxis: y.crossAxis || 0,
    alignmentAxis: y.alignmentAxis
  };
  return g && typeof R == "number" && (C = g === "end" ? R * -1 : R), h ? {
    x: C * b,
    y: x * v
  } : {
    x: x * v,
    y: C * b
  };
}
const Aj = function(n) {
  return n === void 0 && (n = 0), {
    name: "offset",
    options: n,
    async fn(l) {
      var r, o;
      const {
        x: d,
        y: f,
        placement: p,
        middlewareData: g
      } = l, h = await Tj(l, n);
      return p === ((r = g.offset) == null ? void 0 : r.placement) && (o = g.arrow) != null && o.alignmentOffset ? {} : {
        x: d + h.x,
        y: f + h.y,
        data: {
          ...h,
          placement: p
        }
      };
    }
  };
}, Oj = function(n) {
  return n === void 0 && (n = {}), {
    name: "shift",
    options: n,
    async fn(l) {
      const {
        x: r,
        y: o,
        placement: d,
        platform: f
      } = l, {
        mainAxis: p = !0,
        crossAxis: g = !1,
        limiter: h = {
          fn: (z) => {
            let {
              x: D,
              y: A
            } = z;
            return {
              x: D,
              y: A
            };
          }
        },
        ...v
      } = Ri(n, l), b = {
        x: r,
        y: o
      }, y = await f.detectOverflow(l, v), x = Qn(d), C = Hp(x);
      let R = b[C], w = b[x];
      const E = (z, D) => y0(D + y[z === "y" ? "top" : "left"], D, D - y[z === "y" ? "bottom" : "right"]);
      p && (R = E(C, R)), g && (w = E(x, w));
      const j = h.fn({
        ...l,
        [C]: R,
        [x]: w
      });
      return {
        ...j,
        data: {
          x: j.x - r,
          y: j.y - o,
          enabled: {
            [C]: p,
            [x]: g
          }
        }
      };
    }
  };
}, Nj = function(n) {
  return n === void 0 && (n = {}), {
    options: n,
    fn(l) {
      var r, o;
      const {
        x: d,
        y: f,
        placement: p,
        rects: g,
        middlewareData: h
      } = l, {
        offset: v = 0,
        mainAxis: b = !0,
        crossAxis: y = !0
      } = Ri(n, l), x = {
        x: d,
        y: f
      }, C = Qn(p), R = Hp(C);
      let w = x[R], E = x[C];
      const j = Ri(v, l), z = typeof j == "number" ? {
        mainAxis: j,
        crossAxis: 0
      } : {
        mainAxis: (r = j.mainAxis) != null ? r : 0,
        crossAxis: (o = j.crossAxis) != null ? o : 0
      };
      if (b) {
        const N = R === "y" ? "height" : "width", L = g.reference[R] - g.floating[N] + z.mainAxis, P = g.reference[R] + g.reference[N] - z.mainAxis;
        w < L ? w = L : w > P && (w = P);
      }
      if (y) {
        var D, A;
        const N = R === "y" ? "width" : "height", L = b0.has(ul(p)), P = g.reference[C] - g.floating[N] + (L && ((D = h.offset) == null ? void 0 : D[C]) || 0) + (L ? 0 : z.crossAxis), G = g.reference[C] + g.reference[N] + (L ? 0 : ((A = h.offset) == null ? void 0 : A[C]) || 0) - (L ? z.crossAxis : 0);
        E < P ? E = P : E > G && (E = G);
      }
      return {
        [R]: w,
        [C]: E
      };
    }
  };
}, Mj = function(n) {
  return n === void 0 && (n = {}), {
    name: "size",
    options: n,
    async fn(l) {
      const {
        placement: r,
        rects: o,
        platform: d,
        elements: f
      } = l, {
        apply: p = () => {
        },
        ...g
      } = Ri(n, l), h = await d.detectOverflow(l, g), v = ul(r), b = Ja(r), y = Qn(r) === "y", {
        width: x,
        height: C
      } = o.floating;
      let R, w;
      v === "top" || v === "bottom" ? (R = v, w = b === (await (d.isRTL == null ? void 0 : d.isRTL(f.floating)) ? "start" : "end") ? "left" : "right") : (w = v, R = b === "end" ? "top" : "bottom");
      const E = C - h.top - h.bottom, j = x - h.left - h.right, z = cl(C - h[R], E), D = cl(x - h[w], j), A = l.middlewareData.shift, N = !A;
      let L = z, P = D;
      A != null && A.enabled.x && (P = j), A != null && A.enabled.y && (L = E), N && !b && (y ? P = x - 2 * bi(h.left, h.right) : L = C - 2 * bi(h.top, h.bottom)), await p({
        ...l,
        availableWidth: P,
        availableHeight: L
      });
      const G = await d.getDimensions(f.floating);
      return x !== G.width || C !== G.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function Sc() {
  return typeof window < "u";
}
function Wa(n) {
  return S0(n) ? (n.nodeName || "").toLowerCase() : "#document";
}
function $t(n) {
  var l;
  return (n == null || (l = n.ownerDocument) == null ? void 0 : l.defaultView) || window;
}
function ji(n) {
  var l;
  return (l = (S0(n) ? n.ownerDocument : n.document) || window.document) == null ? void 0 : l.documentElement;
}
function S0(n) {
  return Sc() ? n instanceof Node || n instanceof $t(n).Node : !1;
}
function Kn(n) {
  return Sc() ? n instanceof Element || n instanceof $t(n).Element : !1;
}
function gl(n) {
  return Sc() ? n instanceof HTMLElement || n instanceof $t(n).HTMLElement : !1;
}
function nx(n) {
  return !Sc() || typeof ShadowRoot > "u" ? !1 : n instanceof ShadowRoot || n instanceof $t(n).ShadowRoot;
}
function _c(n) {
  const {
    overflow: l,
    overflowX: r,
    overflowY: o,
    display: d
  } = Jn(n);
  return /auto|scroll|overlay|hidden|clip/.test(l + o + r) && d !== "inline" && d !== "contents";
}
function zj(n) {
  return /^(table|td|th)$/.test(Wa(n));
}
function Cc(n) {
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
const Ij = /transform|translate|scale|rotate|perspective|filter/, Bj = /paint|layout|strict|content/, Ul = (n) => !!n && n !== "none";
let Nf;
function Up(n) {
  const l = Kn(n) ? Jn(n) : n;
  return Ul(l.transform) || Ul(l.translate) || Ul(l.scale) || Ul(l.rotate) || Ul(l.perspective) || !kp() && (Ul(l.backdropFilter) || Ul(l.filter)) || Ij.test(l.willChange || "") || Bj.test(l.contain || "");
}
function Hj(n) {
  let l = kl(n);
  for (; gl(l) && !io(l); ) {
    if (Up(l))
      return l;
    if (Cc(l))
      return null;
    l = kl(l);
  }
  return null;
}
function kp() {
  return Nf == null && (Nf = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Nf;
}
function io(n) {
  return /^(html|body|#document)$/.test(Wa(n));
}
function Jn(n) {
  return $t(n).getComputedStyle(n);
}
function wc(n) {
  return Kn(n) ? {
    scrollLeft: n.scrollLeft,
    scrollTop: n.scrollTop
  } : {
    scrollLeft: n.scrollX,
    scrollTop: n.scrollY
  };
}
function kl(n) {
  if (Wa(n) === "html")
    return n;
  const l = (
    // Step into the shadow DOM of the parent of a slotted node.
    n.assignedSlot || // DOM Element detected.
    n.parentNode || // ShadowRoot detected.
    nx(n) && n.host || // Fallback.
    ji(n)
  );
  return nx(l) ? l.host : l;
}
function _0(n) {
  const l = kl(n);
  return io(l) ? (n.ownerDocument || n).body : gl(l) && _c(l) ? l : _0(l);
}
function lo(n, l, r) {
  var o;
  l === void 0 && (l = []), r === void 0 && (r = !0);
  const d = _0(n), f = d === ((o = n.ownerDocument) == null ? void 0 : o.body), p = $t(d);
  if (f) {
    const g = ap(p);
    return l.concat(p, p.visualViewport || [], _c(d) ? d : [], g && r ? lo(g) : []);
  } else
    return l.concat(d, lo(d, [], r));
}
function ap(n) {
  return n.parent && Object.getPrototypeOf(n.parent) ? n.frameElement : null;
}
function C0(n) {
  const l = Jn(n);
  let r = parseFloat(l.width) || 0, o = parseFloat(l.height) || 0;
  const d = gl(n), f = d ? n.offsetWidth : r, p = d ? n.offsetHeight : o, g = rc(r) !== f || rc(o) !== p;
  return g && (r = f, o = p), {
    width: r,
    height: o,
    $: g
  };
}
function Vp(n) {
  return Kn(n) ? n : n.contextElement;
}
function Fa(n) {
  const l = Vp(n);
  if (!gl(l))
    return Si(1);
  const r = l.getBoundingClientRect(), {
    width: o,
    height: d,
    $: f
  } = C0(l);
  let p = (f ? rc(r.width) : r.width) / o, g = (f ? rc(r.height) : r.height) / d;
  return (!p || !Number.isFinite(p)) && (p = 1), (!g || !Number.isFinite(g)) && (g = 1), {
    x: p,
    y: g
  };
}
const Lj = /* @__PURE__ */ Si(0);
function w0(n) {
  const l = $t(n);
  return !kp() || !l.visualViewport ? Lj : {
    x: l.visualViewport.offsetLeft,
    y: l.visualViewport.offsetTop
  };
}
function Pj(n, l, r) {
  return l === void 0 && (l = !1), !!r && l && r === $t(n);
}
function Vl(n, l, r, o) {
  l === void 0 && (l = !1), r === void 0 && (r = !1);
  const d = n.getBoundingClientRect(), f = Vp(n);
  let p = Si(1);
  l && (o ? Kn(o) && (p = Fa(o)) : p = Fa(n));
  const g = Pj(f, r, o) ? w0(f) : Si(0);
  let h = (d.left + g.x) / p.x, v = (d.top + g.y) / p.y, b = d.width / p.x, y = d.height / p.y;
  if (f && o) {
    const x = $t(f), C = Kn(o) ? $t(o) : o;
    let R = x, w = ap(R);
    for (; w && C !== R; ) {
      const E = Fa(w), j = w.getBoundingClientRect(), z = Jn(w), D = j.left + (w.clientLeft + parseFloat(z.paddingLeft)) * E.x, A = j.top + (w.clientTop + parseFloat(z.paddingTop)) * E.y;
      h *= E.x, v *= E.y, b *= E.x, y *= E.y, h += D, v += A, R = $t(w), w = ap(R);
    }
  }
  return sc({
    width: b,
    height: y,
    x: h,
    y: v
  });
}
function Rc(n, l) {
  const r = wc(n).scrollLeft;
  return l ? l.left + r : Vl(ji(n)).left + r;
}
function R0(n, l) {
  const r = n.getBoundingClientRect(), o = r.left + l.scrollLeft - Rc(n, r), d = r.top + l.scrollTop;
  return {
    x: o,
    y: d
  };
}
function Uj(n) {
  let {
    elements: l,
    rect: r,
    offsetParent: o,
    strategy: d
  } = n;
  const f = d === "fixed", p = ji(o), g = l ? Cc(l.floating) : !1;
  if (o === p || g && f)
    return r;
  let h = {
    scrollLeft: 0,
    scrollTop: 0
  }, v = Si(1);
  const b = Si(0), y = gl(o);
  if ((y || !f) && ((Wa(o) !== "body" || _c(p)) && (h = wc(o)), y)) {
    const C = Vl(o);
    v = Fa(o), b.x = C.x + o.clientLeft, b.y = C.y + o.clientTop;
  }
  const x = p && !y && !f ? R0(p, h) : Si(0);
  return {
    width: r.width * v.x,
    height: r.height * v.y,
    x: r.x * v.x - h.scrollLeft * v.x + b.x + x.x,
    y: r.y * v.y - h.scrollTop * v.y + b.y + x.y
  };
}
function kj(n) {
  return n.getClientRects ? Array.from(n.getClientRects()) : [];
}
function Vj(n) {
  const l = wc(n), r = n.ownerDocument.body, o = bi(n.scrollWidth, n.clientWidth, r.scrollWidth, r.clientWidth), d = bi(n.scrollHeight, n.clientHeight, r.scrollHeight, r.clientHeight);
  let f = -l.scrollLeft + Rc(n);
  const p = -l.scrollTop;
  return Jn(r).direction === "rtl" && (f += bi(n.clientWidth, r.clientWidth) - o), {
    width: o,
    height: d,
    x: f,
    y: p
  };
}
const Fj = 25;
function Gj(n, l, r) {
  r === void 0 && (r = "viewport");
  const o = r === "layoutViewport", d = $t(n), f = ji(n), p = d.visualViewport;
  let g = f.clientWidth, h = f.clientHeight, v = 0, b = 0;
  if (p) {
    const x = !kp() || l === "fixed";
    o ? x || (v = -p.offsetLeft, b = -p.offsetTop) : (g = p.width, h = p.height, x && (v = p.offsetLeft, b = p.offsetTop));
  }
  if (Rc(f) <= 0) {
    const x = f.ownerDocument, C = x.body, R = getComputedStyle(C), w = x.compatMode === "CSS1Compat" && parseFloat(R.marginLeft) + parseFloat(R.marginRight) || 0, E = Math.abs(f.clientWidth - C.clientWidth - w), j = getComputedStyle(f).scrollbarGutter === "stable both-edges" ? E / 2 : E;
    j <= Fj && (g -= j);
  }
  return {
    width: g,
    height: h,
    x: v,
    y: b
  };
}
function qj(n, l) {
  const r = Vl(n, !0, l === "fixed"), o = r.top + n.clientTop, d = r.left + n.clientLeft, f = Fa(n), p = n.clientWidth * f.x, g = n.clientHeight * f.y, h = d * f.x, v = o * f.y;
  return {
    width: p,
    height: g,
    x: h,
    y: v
  };
}
function ix(n, l, r) {
  let o;
  if (l === "viewport" || l === "layoutViewport")
    o = Gj(n, r, l);
  else if (l === "document")
    o = Vj(ji(n));
  else if (Kn(l))
    o = qj(l, r);
  else {
    const d = w0(n);
    o = {
      x: l.x - d.x,
      y: l.y - d.y,
      width: l.width,
      height: l.height
    };
  }
  return sc(o);
}
function Yj(n, l) {
  const r = l.get(n);
  if (r)
    return r;
  let o = lo(n, [], !1).filter((g) => Kn(g) && Wa(g) !== "body"), d = null;
  const f = Jn(n).position === "fixed";
  let p = f ? kl(n) : n;
  for (; Kn(p) && !io(p); ) {
    const g = Jn(p), h = Up(p), v = d ? d.position : f ? "fixed" : "";
    !h && (v === "fixed" || v === "absolute" && g.position === "static") ? o = o.filter((y) => y !== p) : d = g, p = kl(p);
  }
  return l.set(n, o), o;
}
function $j(n) {
  let {
    element: l,
    boundary: r,
    rootBoundary: o,
    strategy: d
  } = n;
  const p = [...r === "clippingAncestors" ? Cc(l) ? [] : Yj(l, this._c) : [].concat(r), o], g = ix(l, p[0], d);
  let h = g.top, v = g.right, b = g.bottom, y = g.left;
  for (let x = 1; x < p.length; x++) {
    const C = ix(l, p[x], d);
    h = bi(C.top, h), v = cl(C.right, v), b = cl(C.bottom, b), y = bi(C.left, y);
  }
  return {
    width: v - y,
    height: b - h,
    x: y,
    y: h
  };
}
function Xj(n) {
  const {
    width: l,
    height: r
  } = C0(n);
  return {
    width: l,
    height: r
  };
}
function Qj(n, l, r) {
  const o = gl(l), d = ji(l), f = r === "fixed", p = Vl(n, !0, f, l);
  let g = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const h = Si(0);
  if ((o || !f) && ((Wa(l) !== "body" || _c(d)) && (g = wc(l)), o)) {
    const x = Vl(l, !0, f, l);
    h.x = x.x + l.clientLeft, h.y = x.y + l.clientTop;
  }
  !o && d && (h.x = Rc(d));
  const v = d && !o && !f ? R0(d, g) : Si(0), b = p.left + g.scrollLeft - h.x - v.x, y = p.top + g.scrollTop - h.y - v.y;
  return {
    x: b,
    y,
    width: p.width,
    height: p.height
  };
}
function Mf(n) {
  return Jn(n).position === "static";
}
function lx(n, l) {
  if (!gl(n) || Jn(n).position === "fixed")
    return null;
  if (l)
    return l(n);
  let r = n.offsetParent;
  return ji(n) === r && (r = r.ownerDocument.body), r;
}
function E0(n, l) {
  const r = $t(n);
  if (Cc(n))
    return r;
  if (!gl(n)) {
    let d = kl(n);
    for (; d && !io(d); ) {
      if (Kn(d) && !Mf(d))
        return d;
      d = kl(d);
    }
    return r;
  }
  let o = lx(n, l);
  for (; o && zj(o) && Mf(o); )
    o = lx(o, l);
  return o && io(o) && Mf(o) && !Up(o) ? r : o || Hj(n) || r;
}
const Zj = async function(n) {
  const l = this.getOffsetParent || E0, r = this.getDimensions, o = await r(n.floating);
  return {
    reference: Qj(n.reference, await l(n.floating), n.strategy),
    floating: {
      x: 0,
      y: 0,
      width: o.width,
      height: o.height
    }
  };
};
function Kj(n) {
  return Jn(n).direction === "rtl";
}
const Jj = {
  convertOffsetParentRelativeRectToViewportRelativeRect: Uj,
  getDocumentElement: ji,
  getClippingRect: $j,
  getOffsetParent: E0,
  getElementRects: Zj,
  getClientRects: kj,
  getDimensions: Xj,
  getScale: Fa,
  isElement: Kn,
  isRTL: Kj
};
function j0(n, l) {
  return n.x === l.x && n.y === l.y && n.width === l.width && n.height === l.height;
}
function Wj(n, l, r) {
  let o = null, d;
  const f = ji(n);
  function p() {
    var b;
    clearTimeout(d), (b = o) == null || b.disconnect(), o = null;
  }
  function g(b, y) {
    b === void 0 && (b = !1), y === void 0 && (y = 1), p();
    const x = n.getBoundingClientRect(), {
      left: C,
      top: R,
      width: w,
      height: E
    } = x;
    if (b || l(), !w || !E)
      return;
    const j = Zs(R), z = Zs(f.clientWidth - (C + w)), D = Zs(f.clientHeight - (R + E)), A = Zs(C), L = {
      rootMargin: -j + "px " + -z + "px " + -D + "px " + -A + "px",
      threshold: bi(0, cl(1, y)) || 1
    };
    let P = !0;
    function G(Q) {
      const K = Q[0].intersectionRatio;
      if (!j0(x, n.getBoundingClientRect()))
        return g();
      if (K !== y) {
        if (!P)
          return g();
        K ? g(!1, K) : d = setTimeout(() => {
          g(!1, 1e-7);
        }, 1e3);
      }
      P = !1;
    }
    try {
      o = new IntersectionObserver(G, {
        ...L,
        // Handle <iframe>s
        root: f.ownerDocument
      });
    } catch {
      o = new IntersectionObserver(G, L);
    }
    o.observe(n);
  }
  const h = $t(n), v = () => g(r);
  return h.addEventListener("resize", v), g(!0), () => {
    h.removeEventListener("resize", v), p();
  };
}
function eD(n, l, r, o) {
  o === void 0 && (o = {});
  const {
    ancestorScroll: d = !0,
    ancestorResize: f = !0,
    elementResize: p = typeof ResizeObserver == "function",
    layoutShift: g = typeof IntersectionObserver == "function",
    animationFrame: h = !1
  } = o, v = Vp(n), b = d || f ? [...v ? lo(v) : [], ...l ? lo(l) : []] : [];
  b.forEach((j) => {
    d && j.addEventListener("scroll", r), f && j.addEventListener("resize", r);
  });
  const y = v && g ? Wj(v, r, f) : null;
  let x = -1, C = null;
  p && (C = new ResizeObserver((j) => {
    let [z] = j;
    z && z.target === v && C && l && (C.unobserve(l), cancelAnimationFrame(x), x = requestAnimationFrame(() => {
      var D;
      (D = C) == null || D.observe(l);
    })), r();
  }), v && !h && C.observe(v), l && C.observe(l));
  let R, w = h ? Vl(n) : null;
  h && E();
  function E() {
    const j = Vl(n);
    w && !j0(w, j) && r(), w = j, R = requestAnimationFrame(E);
  }
  return r(), () => {
    var j;
    b.forEach((z) => {
      d && z.removeEventListener("scroll", r), f && z.removeEventListener("resize", r);
    }), y == null || y(), (j = C) == null || j.disconnect(), C = null, h && cancelAnimationFrame(R);
  };
}
const tD = Aj, nD = Oj, iD = jj, lD = Mj, aD = Dj, ax = Ej, rD = Nj, oD = (n, l, r) => {
  const o = /* @__PURE__ */ new Map(), d = r ?? {}, f = {
    ...Jj,
    ...d.platform,
    _c: o
  };
  return Rj(n, l, {
    ...d,
    platform: f
  });
};
var sD = typeof document < "u", cD = function() {
}, ic = sD ? S.useLayoutEffect : cD;
function cc(n, l) {
  if (n === l)
    return !0;
  if (typeof n != typeof l)
    return !1;
  if (typeof n == "function" && n.toString() === l.toString())
    return !0;
  let r, o, d;
  if (n && l && typeof n == "object") {
    if (Array.isArray(n)) {
      if (r = n.length, r !== l.length) return !1;
      for (o = r; o-- !== 0; )
        if (!cc(n[o], l[o]))
          return !1;
      return !0;
    }
    if (d = Object.keys(n), r = d.length, r !== Object.keys(l).length)
      return !1;
    for (o = r; o-- !== 0; )
      if (!{}.hasOwnProperty.call(l, d[o]))
        return !1;
    for (o = r; o-- !== 0; ) {
      const f = d[o];
      if (!(f === "_owner" && n.$$typeof) && !cc(n[f], l[f]))
        return !1;
    }
    return !0;
  }
  return n !== n && l !== l;
}
function D0(n) {
  return typeof window > "u" ? 1 : (n.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function rx(n, l) {
  const r = D0(n);
  return Math.round(l * r) / r;
}
function zf(n) {
  const l = S.useRef(n);
  return ic(() => {
    l.current = n;
  }), l;
}
function uD(n) {
  n === void 0 && (n = {});
  const {
    placement: l = "bottom",
    strategy: r = "absolute",
    middleware: o = [],
    platform: d,
    elements: {
      reference: f,
      floating: p
    } = {},
    transform: g = !0,
    whileElementsMounted: h,
    open: v
  } = n, [b, y] = S.useState({
    x: 0,
    y: 0,
    strategy: r,
    placement: l,
    middlewareData: {},
    isPositioned: !1
  }), [x, C] = S.useState(o);
  cc(x, o) || C(o);
  const [R, w] = S.useState(null), [E, j] = S.useState(null), z = S.useCallback((V) => {
    V !== L.current && (L.current = V, w(V));
  }, []), D = S.useCallback((V) => {
    V !== P.current && (P.current = V, j(V));
  }, []), A = f || R, N = p || E, L = S.useRef(null), P = S.useRef(null), G = S.useRef(b), Q = h != null, K = zf(h), ee = zf(d), oe = zf(v), fe = S.useCallback(() => {
    if (!L.current || !P.current)
      return;
    const V = {
      placement: l,
      strategy: r,
      middleware: x
    };
    ee.current && (V.platform = ee.current), oD(L.current, P.current, V).then((Z) => {
      const J = {
        ...Z,
        // The floating element's position may be recomputed while it's closed
        // but still mounted (such as when transitioning out). To ensure
        // `isPositioned` will be `false` initially on the next open, avoid
        // setting it to `true` when `open === false` (must be specified).
        isPositioned: oe.current !== !1
      };
      pe.current && !cc(G.current, J) && (G.current = J, co.flushSync(() => {
        y(J);
      }));
    });
  }, [x, l, r, ee, oe]);
  ic(() => {
    v === !1 && G.current.isPositioned && (G.current.isPositioned = !1, y((V) => ({
      ...V,
      isPositioned: !1
    })));
  }, [v]);
  const pe = S.useRef(!1);
  ic(() => (pe.current = !0, () => {
    pe.current = !1;
  }), []), ic(() => {
    if (A && (L.current = A), N && (P.current = N), A && N) {
      if (K.current)
        return K.current(A, N, fe);
      fe();
    }
  }, [A, N, fe, K, Q]);
  const ge = S.useMemo(() => ({
    reference: L,
    floating: P,
    setReference: z,
    setFloating: D
  }), [z, D]), $ = S.useMemo(() => ({
    reference: A,
    floating: N
  }), [A, N]), te = S.useMemo(() => {
    const V = {
      position: r,
      left: 0,
      top: 0
    };
    if (!$.floating)
      return V;
    const Z = rx($.floating, b.x), J = rx($.floating, b.y);
    return g ? {
      ...V,
      transform: "translate(" + Z + "px, " + J + "px)",
      ...D0($.floating) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: r,
      left: Z,
      top: J
    };
  }, [r, g, $.floating, b.x, b.y]);
  return S.useMemo(() => ({
    ...b,
    update: fe,
    refs: ge,
    elements: $,
    floatingStyles: te
  }), [b, fe, ge, $, te]);
}
const dD = (n) => {
  function l(r) {
    return {}.hasOwnProperty.call(r, "current");
  }
  return {
    name: "arrow",
    options: n,
    fn(r) {
      const {
        element: o,
        padding: d
      } = typeof n == "function" ? n(r) : n;
      return o && l(o) ? o.current != null ? ax({
        element: o.current,
        padding: d
      }).fn(r) : {} : o ? ax({
        element: o,
        padding: d
      }).fn(r) : {};
    }
  };
}, fD = (n, l) => {
  const r = tD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, pD = (n, l) => {
  const r = nD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, gD = (n, l) => ({
  fn: rD(n).fn,
  options: [n, l]
}), mD = (n, l) => {
  const r = iD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, hD = (n, l) => {
  const r = lD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, vD = (n, l) => {
  const r = aD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, yD = (n, l) => {
  const r = dD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
};
var xD = Object.defineProperty, al = (n, l) => xD(n, "name", { value: l, configurable: !0 }), ox = {
  Partial: "partial"
}, sx = {
  Optimized: "optimized",
  Always: "always"
}, T0 = "Popper", [A0, O0] = /* @__PURE__ */ Yl(T0), [bD, N0] = A0(T0), SD = /* @__PURE__ */ al((n) => {
  const { __scopePopper: l, children: r } = n, [o, d] = S.useState(null), [f, p] = S.useState(void 0);
  return /* @__PURE__ */ u.jsx(
    bD,
    {
      scope: l,
      anchor: o,
      onAnchorChange: d,
      placementState: f,
      setPlacementState: p,
      children: r
    }
  );
}, "Popper"), _D = "PopperAnchor", CD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    const { __scopePopper: o, virtualRef: d, ...f } = l, p = N0(_D, o), g = S.useRef(null), h = p.onAnchorChange, v = S.useCallback(
      (w) => {
        g.current = w, w && h(w);
      },
      [h]
    ), b = it(r, v), y = S.useRef(null);
    S.useEffect(() => {
      if (!d)
        return;
      const w = y.current;
      y.current = d.current, w !== y.current && h(y.current);
    });
    const x = p.placementState && Ec(p.placementState), C = x == null ? void 0 : x[0], R = x == null ? void 0 : x[1];
    return d ? null : /* @__PURE__ */ u.jsx(
      ut.div,
      {
        "data-radix-popper-side": C,
        "data-radix-popper-align": R,
        ...f,
        ref: b
      }
    );
  }, "PopperAnchor")
), M0 = "PopperContent", [wD, IA] = A0(M0), RD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    var we, le, W, ce, be, Te, Ne;
    const {
      __scopePopper: o,
      side: d = "bottom",
      sideOffset: f = 0,
      align: p = "center",
      alignOffset: g = 0,
      arrowPadding: h = 0,
      avoidCollisions: v = !0,
      collisionBoundary: b = [],
      collisionPadding: y = 0,
      sticky: x = ox.Partial,
      hideWhenDetached: C = !1,
      updatePositionStrategy: R = sx.Optimized,
      onPlaced: w,
      ...E
    } = l, j = N0(M0, o), [z, D] = S.useState(null), A = it(r, D), [N, L] = S.useState(null), P = Cp(N), G = (P == null ? void 0 : P.width) ?? 0, Q = (P == null ? void 0 : P.height) ?? 0, K = d + (p !== "center" ? "-" + p : ""), ee = typeof y == "number" ? y : { top: 0, right: 0, bottom: 0, left: 0, ...y }, oe = Array.isArray(b) ? b : [b], fe = oe.length > 0, pe = {
      padding: ee,
      boundary: oe.filter(z0),
      // with `strategy: 'fixed'`, this is the only way to get it to respect boundaries
      altBoundary: fe
    }, { refs: ge, floatingStyles: $, placement: te, isPositioned: V, middlewareData: Z } = uD({
      // default to `fixed` strategy so users don't have to pick and we also avoid focus scroll issues
      strategy: "fixed",
      placement: K,
      whileElementsMounted: /* @__PURE__ */ al((...xt) => eD(...xt, {
        animationFrame: R === sx.Always
      }), "whileElementsMounted"),
      elements: {
        reference: j.anchor
      },
      middleware: [
        fD({ mainAxis: f + Q, alignmentAxis: g }),
        v && pD({
          mainAxis: !0,
          crossAxis: !1,
          // Spread rather than passing `limiter: undefined`, which
          // `exactOptionalPropertyTypes` rejects for Floating UI's optional option.
          ...x === ox.Partial ? { limiter: gD() } : {},
          ...pe
        }),
        v && mD({ ...pe }),
        hD({
          ...pe,
          apply: /* @__PURE__ */ al(({ elements: xt, rects: et, availableWidth: Be, availableHeight: pn }) => {
            const { width: hl, height: In } = et.reference, ni = xt.floating.style;
            ni.setProperty("--radix-popper-available-width", `${Be}px`), ni.setProperty("--radix-popper-available-height", `${pn}px`), ni.setProperty("--radix-popper-anchor-width", `${hl}px`), ni.setProperty("--radix-popper-anchor-height", `${In}px`);
          }, "apply")
        }),
        N && yD({ element: N, padding: h }),
        ED({ arrowWidth: G, arrowHeight: Q }),
        C && // `hide` detects whether the anchor (reference) is clipped, so when
        // no explicit `collisionBoundary` is set we omit `boundary` entirely
        // and fall back to Floating UI's default clipping ancestors (e.g. a
        // scrollable menu). This lets an occluded submenu hide once its anchor
        // scrolls out of view (#3237). The collision/size middlewares
        // deliberately keep the viewport-based default to avoid clamping
        // content rendered inside transformed or overflow-clipping portal
        // containers. The key is omitted rather than set to `undefined`
        // because `exactOptionalPropertyTypes` rejects the explicit value.
        vD(
          fe ? { strategy: "referenceHidden", ...pe } : {
            strategy: "referenceHidden",
            padding: pe.padding,
            altBoundary: pe.altBoundary
          }
        )
      ]
    }), J = j.setPlacementState;
    ct(() => (J(te), () => {
      J(void 0);
    }), [te, J]);
    const [_e, Ue] = Ec(te), We = Zn(w);
    ct(() => {
      V && (We == null || We());
    }, [V, We]);
    const M = (we = Z.arrow) == null ? void 0 : we.x, X = (le = Z.arrow) == null ? void 0 : le.y, re = ((W = Z.arrow) == null ? void 0 : W.centerOffset) !== 0, [se, Ce] = S.useState();
    return ct(() => {
      z && Ce(window.getComputedStyle(z).zIndex);
    }, [z]), /* @__PURE__ */ u.jsx(
      "div",
      {
        ref: ge.setFloating,
        "data-radix-popper-content-wrapper": "",
        style: {
          ...$,
          transform: V ? $.transform : "translate(0, -200%)",
          // keep off the page when measuring
          minWidth: "max-content",
          zIndex: se,
          "--radix-popper-transform-origin": [
            (ce = Z.transformOrigin) == null ? void 0 : ce.x,
            (be = Z.transformOrigin) == null ? void 0 : be.y
          ].join(" "),
          // hide the content if using the hide middleware and should be hidden
          // set visibility to hidden and disable pointer events so the UI behaves
          // as if the PopperContent isn't there at all
          ...((Te = Z.hide) == null ? void 0 : Te.referenceHidden) && {
            visibility: "hidden",
            pointerEvents: "none"
          }
        },
        dir: l.dir,
        children: /* @__PURE__ */ u.jsx(
          wD,
          {
            scope: o,
            placedSide: _e,
            placedAlign: Ue,
            onArrowChange: L,
            arrowX: M,
            arrowY: X,
            shouldHideArrow: re,
            children: /* @__PURE__ */ u.jsx(
              ut.div,
              {
                "data-side": _e,
                "data-align": Ue,
                ...E,
                ref: A,
                style: {
                  ...E.style,
                  // if the PopperContent hasn't been placed yet (not all
                  // measurements done) we prevent animations so that users'
                  // animations don't kick in too early from the wrong sides.
                  animation: V ? (Ne = E.style) == null ? void 0 : Ne.animation : "none"
                }
              }
            )
          }
        )
      }
    );
  }, "PopperContent")
);
function z0(n) {
  return n !== null;
}
al(z0, "isNotNull");
var ED = /* @__PURE__ */ al((n) => ({
  name: "transformOrigin",
  options: n,
  fn(l) {
    var E, j, z;
    const { placement: r, rects: o, middlewareData: d } = l, p = ((E = d.arrow) == null ? void 0 : E.centerOffset) !== 0, g = p ? 0 : n.arrowWidth, h = p ? 0 : n.arrowHeight, [v, b] = Ec(r), y = { start: "0%", center: "50%", end: "100%" }[b], x = (((j = d.arrow) == null ? void 0 : j.x) ?? 0) + g / 2, C = (((z = d.arrow) == null ? void 0 : z.y) ?? 0) + h / 2;
    let R = "", w = "";
    return v === "bottom" ? (R = p ? y : `${x}px`, w = `${-h}px`) : v === "top" ? (R = p ? y : `${x}px`, w = `${o.floating.height + h}px`) : v === "right" ? (R = `${-h}px`, w = p ? y : `${C}px`) : v === "left" && (R = `${o.floating.width + h}px`, w = p ? y : `${C}px`), { data: { x: R, y: w } };
  }
}), "transformOrigin");
function Ec(n) {
  const [l, r = "center"] = n.split("-");
  return [l, r];
}
al(Ec, "getSideAndAlignFromPlacement");
var jD = Object.freeze({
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
}), DD = Object.defineProperty, I0 = (n, l) => DD(n, "name", { value: l, configurable: !0 });
function TD(n, l) {
  return n.width === l.width && n.height === l.height && n.top === l.top && n.right === l.right && n.bottom === l.bottom && n.left === l.left;
}
I0(TD, "rectEquals");
function rp(n, [l, r]) {
  return Math.min(r, Math.max(l, n));
}
I0(rp, "clamp");
var AD = Object.defineProperty, Ye = (n, l) => AD(n, "name", { value: l, configurable: !0 }), cx = {
  ItemAligned: "item-aligned",
  Popper: "popper"
}, OD = {
  RTL: "rtl"
}, ND = [" ", "Enter", "ArrowUp", "ArrowDown"], MD = [" ", "Enter"], qa = "Select", [jc, Fp, zD] = /* @__PURE__ */ d0(qa), [$l, BA] = /* @__PURE__ */ Yl(qa, [
  zD,
  O0
]), Gp = O0(), [ID, ml] = $l(qa), [BD, HD] = $l(qa);
function B0(n) {
  const {
    __scopeSelect: l,
    children: r,
    open: o,
    defaultOpen: d,
    onOpenChange: f,
    value: p,
    defaultValue: g,
    onValueChange: h,
    dir: v,
    name: b,
    autoComplete: y,
    disabled: x,
    required: C,
    form: R,
    // @ts-expect-error internal render prop used by `Select` to compose its default parts
    internal_do_not_use_render: w
  } = n, E = Gp(l), [j, z] = S.useState(null), [D, A] = S.useState(null), [N, L] = S.useState(!1), P = v0(v), [G, Q] = to({
    prop: o,
    defaultProp: d ?? !1,
    onChange: f,
    caller: qa
  }), [K, ee] = to({
    prop: p,
    defaultProp: g,
    onChange: h,
    caller: qa
  }), oe = S.useRef(null), fe = S.useRef(!1), [pe, ge] = S.useState(null), $ = /* @__PURE__ */ Ye((re) => {
    ge({
      value: re,
      hasConsumerStoppedPropagation: fe.current
    }), ee(re);
  }, "handleUserSelect"), te = S.useRef(K);
  S.useEffect(() => {
    const re = R ? j == null ? void 0 : j.ownerDocument.getElementById(R) : j == null ? void 0 : j.form;
    if (re instanceof HTMLFormElement) {
      const se = /* @__PURE__ */ Ye(() => ee(te.current), "reset");
      return re.addEventListener("reset", se), () => re.removeEventListener("reset", se);
    }
  }, [R, j, ee]);
  const V = j ? !!R || !!j.closest("form") : !0, [Z, J] = S.useState(/* @__PURE__ */ new Set()), _e = Ga(), Ue = Array.from(Z).map((re) => re.props.value).join(";"), We = S.useCallback((re) => {
    J((se) => new Set(se).add(re));
  }, []), M = S.useCallback((re) => {
    J((se) => {
      const Ce = new Set(se);
      return Ce.delete(re), Ce;
    });
  }, []), X = {
    required: C,
    trigger: j,
    onTriggerChange: z,
    valueNode: D,
    onValueNodeChange: A,
    valueNodeHasChildren: N,
    onValueNodeHasChildrenChange: L,
    contentId: _e,
    value: K,
    onValueChange: ee,
    hasConsumerStoppedPropagationRef: fe,
    userSelection: pe,
    onUserSelect: $,
    open: G,
    onOpenChange: Q,
    dir: P,
    triggerPointerDownPosRef: oe,
    disabled: x,
    name: b,
    autoComplete: y,
    form: R,
    nativeOptions: Z,
    nativeSelectKey: Ue,
    isFormControl: V
  };
  return /* @__PURE__ */ u.jsx(SD, { ...E, children: /* @__PURE__ */ u.jsx(ID, { scope: l, ...X, children: /* @__PURE__ */ u.jsx(jc.Provider, { scope: l, children: /* @__PURE__ */ u.jsx(
    BD,
    {
      scope: l,
      onNativeOptionAdd: We,
      onNativeOptionRemove: M,
      children: P0(w) ? w(X) : r
    }
  ) }) }) });
}
Ye(B0, "SelectProvider");
var LD = /* @__PURE__ */ Ye((n) => {
  const { __scopeSelect: l, children: r, ...o } = n;
  return /* @__PURE__ */ u.jsx(
    B0,
    {
      __scopeSelect: l,
      ...o,
      internal_do_not_use_render: ({ isFormControl: d }) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        r,
        d ? /* @__PURE__ */ u.jsx(
          cT,
          {
            __scopeSelect: l
          }
        ) : null
      ] })
    }
  );
}, "Select"), PD = "SelectTrigger", UD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, disabled: d = !1, ...f } = l, p = Gp(o), g = ml(PD, o), h = g.disabled || d, v = it(r, g.onTriggerChange), b = Fp(o), y = S.useRef("touch"), [x, C, R] = qp((E) => {
      const j = b().filter((A) => !A.disabled), z = j.find((A) => A.value === g.value), D = Yp(j, E, z);
      D !== void 0 && g.onUserSelect(D.value);
    }), w = /* @__PURE__ */ Ye((E) => {
      h || (g.onOpenChange(!0), R()), E && (g.triggerPointerDownPosRef.current = {
        x: Math.round(E.pageX),
        y: Math.round(E.pageY)
      });
    }, "handleOpen");
    return /* @__PURE__ */ u.jsx(CD, { asChild: !0, ...p, children: /* @__PURE__ */ u.jsx(
      ut.button,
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
        "data-placeholder": uo(g.value) ? "" : void 0,
        ...f,
        ref: v,
        onClick: Je(f.onClick, (E) => {
          E.currentTarget.focus(), y.current !== "mouse" && w(E);
        }),
        onPointerDown: Je(f.onPointerDown, (E) => {
          y.current = E.pointerType;
          const j = E.target;
          j.hasPointerCapture(E.pointerId) && j.releasePointerCapture(E.pointerId), E.button === 0 && E.ctrlKey === !1 && E.pointerType === "mouse" && (w(E), E.preventDefault());
        }),
        onKeyDown: Je(f.onKeyDown, (E) => {
          const j = x.current !== "";
          !(E.ctrlKey || E.altKey || E.metaKey) && E.key.length === 1 && (g.hasConsumerStoppedPropagationRef.current = E.isPropagationStopped(), C(E.key)), !(j && E.key === " ") && ND.includes(E.key) && (w(), E.preventDefault());
        })
      }
    ) });
  }, "SelectTrigger")
), kD = "SelectValue", VD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, className: d, style: f, children: p, placeholder: g = "", ...h } = l, v = ml(kD, o), { onValueNodeHasChildrenChange: b } = v, y = p !== void 0, x = it(r, v.onValueNodeChange);
    ct(() => {
      b(y);
    }, [b, y]);
    const C = uo(v.value);
    return /* @__PURE__ */ u.jsx(
      ut.span,
      {
        ...h,
        asChild: C ? !1 : h.asChild,
        ref: x,
        style: { pointerEvents: "none" },
        children: /* @__PURE__ */ u.jsx(S.Fragment, { children: C ? g : p }, C ? "placeholder" : "value")
      }
    );
  }, "SelectValue")
), FD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, children: d, ...f } = l;
    return /* @__PURE__ */ u.jsx(ut.span, { "aria-hidden": !0, ...f, ref: r, children: d || "▼" });
  }, "SelectIcon")
), GD = "SelectPortal", [qD, YD] = $l(GD, {
  forceMount: void 0
}), $D = /* @__PURE__ */ Ye((n) => {
  const { __scopeSelect: l, forceMount: r, ...o } = n;
  return /* @__PURE__ */ u.jsx(qD, { scope: n.__scopeSelect, forceMount: r, children: /* @__PURE__ */ u.jsx(Fb, { asChild: !0, ...o }) });
}, "SelectPortal"), Fl = "SelectContent", XD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const o = YD(Fl, l.__scopeSelect), { forceMount: d = o.forceMount, ...f } = l, p = ml(Fl, l.__scopeSelect), [g, h] = S.useState();
    return ct(() => {
      h(new DocumentFragment());
    }, []), /* @__PURE__ */ u.jsx(so, { present: d || p.open, children: ({ present: v }) => v ? /* @__PURE__ */ u.jsx(KD, { ...f, ref: r }) : /* @__PURE__ */ u.jsx(QD, { ...f, fragment: g }) });
  }, "SelectContent")
), QD = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const { __scopeSelect: o, children: d, fragment: f } = l;
  return f ? co.createPortal(
    /* @__PURE__ */ u.jsx(H0, { scope: o, children: /* @__PURE__ */ u.jsx(jc.Slot, { scope: o, children: /* @__PURE__ */ u.jsx("div", { ref: r, children: d }) }) }),
    f
  ) : null;
}, "SelectContentFragment")), Nn = 10, [H0, Dc] = $l(Fl), ZD = /* @__PURE__ */ sl("SelectContent.RemoveScroll"), KD = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o } = l, {
      position: d = cx.ItemAligned,
      onCloseAutoFocus: f,
      onEscapeKeyDown: p,
      onPointerDownOutside: g,
      //
      // PopperContent props
      side: h,
      sideOffset: v,
      align: b,
      alignOffset: y,
      arrowPadding: x,
      collisionBoundary: C,
      collisionPadding: R,
      sticky: w,
      hideWhenDetached: E,
      avoidCollisions: j,
      //
      ...z
    } = l, D = ml(Fl, o), [A, N] = S.useState(null), [L, P] = S.useState(null), G = it(r, N), [Q, K] = S.useState(null), [ee, oe] = S.useState(
      null
    ), fe = Fp(o), [pe, ge] = S.useState(!1), $ = S.useRef(!1), te = S.useRef(!1), V = S.useRef(!1);
    S.useEffect(() => {
      if (A) {
        const le = A.ownerDocument;
        return xc(/* @__PURE__ */ new Set([A]), le.body);
      }
    }, [A]), vc();
    const Z = S.useCallback(
      (le) => {
        const [W, ...ce] = fe().map((Ne) => Ne.ref.current), [be] = ce.slice(-1), Te = document.activeElement;
        for (const Ne of le)
          if (Ne === Te || (Ne == null || Ne.scrollIntoView({ block: "nearest" }), Ne === W && L && (L.scrollTop = 0), Ne === be && L && (L.scrollTop = L.scrollHeight), Ne == null || Ne.focus(), document.activeElement !== Te)) return;
      },
      [fe, L]
    ), J = S.useCallback(
      () => Z([Q, A]),
      [Z, Q, A]
    );
    S.useEffect(() => {
      pe && J();
    }, [pe, J]);
    const { onOpenChange: _e, triggerPointerDownPosRef: Ue } = D;
    S.useEffect(() => {
      if (A) {
        let le = { x: 0, y: 0 };
        const W = /* @__PURE__ */ Ye((be) => {
          var Te, Ne;
          le = {
            x: Math.abs(Math.round(be.pageX) - (((Te = Ue.current) == null ? void 0 : Te.x) ?? 0)),
            y: Math.abs(Math.round(be.pageY) - (((Ne = Ue.current) == null ? void 0 : Ne.y) ?? 0))
          };
        }, "handlePointerMove"), ce = /* @__PURE__ */ Ye((be) => {
          le.x <= 10 && le.y <= 10 ? be.preventDefault() : be.composedPath().includes(A) || _e(!1), document.removeEventListener("pointermove", W), Ue.current = null;
        }, "handlePointerUp");
        return Ue.current !== null && (document.addEventListener("pointermove", W), document.addEventListener("pointerup", ce, { capture: !0, once: !0 })), () => {
          document.removeEventListener("pointermove", W), document.removeEventListener("pointerup", ce, { capture: !0 });
        };
      }
    }, [A, _e, Ue]), S.useEffect(() => {
      const le = /* @__PURE__ */ Ye(() => _e(!1), "close");
      return window.addEventListener("blur", le), window.addEventListener("resize", le), () => {
        window.removeEventListener("blur", le), window.removeEventListener("resize", le);
      };
    }, [_e]);
    const [We, M] = qp((le) => {
      const W = fe().filter((Te) => !Te.disabled), ce = W.find((Te) => Te.ref.current === document.activeElement), be = Yp(W, le, ce);
      be && setTimeout(() => {
        var Te;
        return (Te = be.ref.current) == null ? void 0 : Te.focus();
      });
    }), X = S.useCallback(
      (le, W, ce) => {
        const be = !te.current;
        be && (te.current = !0);
        const Te = !$.current && !ce;
        D.value !== void 0 && D.value === W || Te ? (K(le), Te && ($.current = !0)) : be && K(le);
      },
      [D.value]
    ), re = S.useCallback(() => A == null ? void 0 : A.focus(), [A]), se = S.useCallback(
      (le, W, ce) => {
        if (!le) return;
        const be = !V.current;
        be && (V.current = !0);
        const Te = !$.current && !ce;
        (D.value !== void 0 && D.value === W || Te || be) && oe(le);
      },
      [D.value]
    ), Ce = d === cx.Popper ? ux : JD, we = Ce === ux ? {
      side: h,
      sideOffset: v,
      align: b,
      alignOffset: y,
      arrowPadding: x,
      collisionBoundary: C,
      collisionPadding: R,
      sticky: w,
      hideWhenDetached: E,
      avoidCollisions: j
    } : {};
    return /* @__PURE__ */ u.jsx(
      H0,
      {
        scope: o,
        content: A,
        viewport: L,
        onViewportChange: P,
        itemRefCallback: X,
        selectedItem: Q,
        onItemLeave: re,
        itemTextRefCallback: se,
        focusSelectedItem: J,
        selectedItemText: ee,
        position: d,
        isPositioned: pe,
        searchRef: We,
        children: /* @__PURE__ */ u.jsx(Op, { as: ZD, allowPinchZoom: !0, children: /* @__PURE__ */ u.jsx(
          Mb,
          {
            asChild: !0,
            trapped: D.open,
            onMountAutoFocus: (le) => {
              le.preventDefault();
            },
            onUnmountAutoFocus: Je(f, (le) => {
              var W;
              (W = D.trigger) == null || W.focus({ preventScroll: !0 }), le.preventDefault();
            }),
            children: /* @__PURE__ */ u.jsx(
              Tb,
              {
                asChild: !0,
                disableOutsidePointerEvents: !0,
                onEscapeKeyDown: p,
                onPointerDownOutside: g,
                onFocusOutside: (le) => le.preventDefault(),
                onDismiss: () => D.onOpenChange(!1),
                children: /* @__PURE__ */ u.jsx(
                  Ce,
                  {
                    role: "listbox",
                    id: D.contentId,
                    "data-state": D.open ? "open" : "closed",
                    dir: D.dir,
                    onContextMenu: (le) => le.preventDefault(),
                    ...z,
                    ...we,
                    onPlaced: () => ge(!0),
                    ref: G,
                    style: {
                      // flex layout so we can place the scroll buttons properly
                      display: "flex",
                      flexDirection: "column",
                      // reset the outline by default as the content MAY get focused
                      outline: "none",
                      ...z.style
                    },
                    onKeyDown: Je(z.onKeyDown, (le) => {
                      const W = le.ctrlKey || le.altKey || le.metaKey;
                      if (le.key === "Tab" && le.preventDefault(), !W && le.key.length === 1 && M(le.key), ["ArrowUp", "ArrowDown", "Home", "End"].includes(le.key)) {
                        let be = fe().filter((Te) => !Te.disabled).map((Te) => Te.ref.current);
                        if (["ArrowUp", "End"].includes(le.key) && (be = be.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(le.key)) {
                          const Te = le.target, Ne = be.indexOf(Te);
                          be = be.slice(Ne + 1);
                        }
                        setTimeout(() => Z(be)), le.preventDefault();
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
), JD = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const { __scopeSelect: o, onPlaced: d, ...f } = l, p = ml(Fl, o), g = Dc(Fl, o), [h, v] = S.useState(null), [b, y] = S.useState(null), x = it(r, y), C = Fp(o), R = S.useRef(!1), w = S.useRef(!0), { viewport: E, selectedItem: j, selectedItemText: z, focusSelectedItem: D } = g, A = S.useCallback(() => {
    if (p.trigger && p.valueNode && h && b && E && j && z) {
      const G = p.trigger.getBoundingClientRect(), Q = b.getBoundingClientRect(), K = p.valueNode.getBoundingClientRect(), ee = z.getBoundingClientRect();
      if (p.dir !== OD.RTL) {
        const ce = ee.left - Q.left, be = K.left - ce, Te = G.left - be, Ne = G.width + Te, xt = Math.max(Ne, Q.width), et = window.innerWidth - Nn, Be = rp(be, [
          Nn,
          // Prevents the content from going off the starting edge of the
          // viewport. It may still go off the ending edge, but this can be
          // controlled by the user since they may want to manage overflow in a
          // specific way.
          // https://github.com/radix-ui/primitives/issues/2049
          Math.max(Nn, et - xt)
        ]);
        h.style.minWidth = Ne + "px", h.style.left = Be + "px";
      } else {
        const ce = Q.right - ee.right, be = window.innerWidth - K.right - ce, Te = window.innerWidth - G.right - be, Ne = G.width + Te, xt = Math.max(Ne, Q.width), et = window.innerWidth - Nn, Be = rp(be, [
          Nn,
          Math.max(Nn, et - xt)
        ]);
        h.style.minWidth = Ne + "px", h.style.right = Be + "px";
      }
      const oe = C(), fe = window.innerHeight - Nn * 2, pe = E.scrollHeight, ge = window.getComputedStyle(b), $ = parseInt(ge.borderTopWidth, 10), te = parseInt(ge.paddingTop, 10), V = parseInt(ge.borderBottomWidth, 10), Z = parseInt(ge.paddingBottom, 10), J = $ + te + pe + Z + V, _e = Math.min(j.offsetHeight * 5, J), Ue = window.getComputedStyle(E), We = parseInt(Ue.paddingTop, 10), M = parseInt(Ue.paddingBottom, 10), X = G.top + G.height / 2 - Nn, re = fe - X, se = j.offsetHeight / 2, Ce = j.offsetTop + se, we = $ + te + Ce, le = J - we;
      if (we <= X) {
        const ce = oe.length > 0 && j === oe[oe.length - 1].ref.current;
        h.style.bottom = "0px";
        const be = b.clientHeight - E.offsetTop - E.offsetHeight, Te = Math.max(
          re,
          se + // viewport might have padding bottom, include it to avoid a scrollable viewport
          (ce ? M : 0) + be + V
        ), Ne = we + Te;
        h.style.height = Ne + "px";
      } else {
        const ce = oe.length > 0 && j === oe[0].ref.current;
        h.style.top = "0px";
        const Te = Math.max(
          X,
          $ + E.offsetTop + // viewport might have padding top, include it to avoid a scrollable viewport
          (ce ? We : 0) + se
        ) + le;
        h.style.height = Te + "px", E.scrollTop = we - X + E.offsetTop;
      }
      h.style.margin = `${Nn}px 0`, h.style.minHeight = _e + "px", h.style.maxHeight = fe + "px", d == null || d(), requestAnimationFrame(() => R.current = !0);
    }
  }, [
    C,
    p.trigger,
    p.valueNode,
    h,
    b,
    E,
    j,
    z,
    p.dir,
    d
  ]);
  ct(() => A(), [A]);
  const [N, L] = S.useState();
  ct(() => {
    b && L(window.getComputedStyle(b).zIndex);
  }, [b]);
  const P = S.useCallback(
    (G) => {
      G && w.current === !0 && (A(), D == null || D(), w.current = !1);
    },
    [A, D]
  );
  return /* @__PURE__ */ u.jsx(
    WD,
    {
      scope: o,
      contentWrapper: h,
      shouldExpandOnScrollRef: R,
      onScrollButtonChange: P,
      children: /* @__PURE__ */ u.jsx(
        "div",
        {
          ref: v,
          style: {
            display: "flex",
            flexDirection: "column",
            position: "fixed",
            zIndex: N
          },
          children: /* @__PURE__ */ u.jsx(
            ut.div,
            {
              ...f,
              ref: x,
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
}, "SelectItemAlignedPosition")), ux = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const {
    __scopeSelect: o,
    align: d = "start",
    collisionPadding: f = Nn,
    ...p
  } = l, g = Gp(o);
  return /* @__PURE__ */ u.jsx(
    RD,
    {
      ...g,
      ...p,
      ref: r,
      align: d,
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
}, "SelectPopperPosition")), [WD, eT] = $l(Fl, {}), dx = "SelectViewport", tT = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, nonce: d, ...f } = l, p = Dc(dx, o), g = eT(dx, o), h = it(r, p.onViewportChange), v = S.useRef(0);
    return /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx(
        "style",
        {
          dangerouslySetInnerHTML: {
            __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}"
          },
          nonce: d
        }
      ),
      /* @__PURE__ */ u.jsx(jc.Slot, { scope: o, children: /* @__PURE__ */ u.jsx(
        ut.div,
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
          onScroll: Je(f.onScroll, (b) => {
            const y = b.currentTarget, { contentWrapper: x, shouldExpandOnScrollRef: C } = g;
            if (C != null && C.current && x) {
              const R = Math.abs(v.current - y.scrollTop);
              if (R > 0) {
                const w = window.innerHeight - Nn * 2, E = parseFloat(x.style.minHeight), j = parseFloat(x.style.height), z = Math.max(E, j);
                if (z < w) {
                  const D = z + R, A = Math.min(w, D), N = D - A;
                  x.style.height = A + "px", x.style.bottom === "0px" && (y.scrollTop = N > 0 ? N : 0, x.style.justifyContent = "flex-end");
                }
              }
            }
            v.current = y.scrollTop;
          })
        }
      ) })
    ] });
  }, "SelectViewport")
), nT = "SelectGroup", [HA, LA] = $l(nT), op = "SelectItem", [iT, L0] = $l(op), lT = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const {
      __scopeSelect: o,
      value: d,
      disabled: f = !1,
      textValue: p,
      ...g
    } = l, h = ml(op, o), v = Dc(op, o), b = h.value === d, [y, x] = S.useState(p ?? ""), [C, R] = S.useState(!1), w = Zn(
      (A) => {
        var N;
        return (N = v.itemRefCallback) == null ? void 0 : N.call(v, A, d, f);
      }
    ), E = it(r, w), j = Ga(), z = S.useRef("touch");
    function D(A) {
      h.hasConsumerStoppedPropagationRef.current = A.isPropagationStopped(), h.onUserSelect(d), h.onOpenChange(!1);
    }
    return Ye(D, "handleSelect"), /* @__PURE__ */ u.jsx(
      iT,
      {
        scope: o,
        value: d,
        disabled: f,
        textId: j,
        isSelected: b,
        onItemTextChange: S.useCallback((A) => {
          x((N) => N || ((A == null ? void 0 : A.textContent) ?? "").trim());
        }, []),
        children: /* @__PURE__ */ u.jsx(
          jc.ItemSlot,
          {
            scope: o,
            value: d,
            disabled: f,
            textValue: y,
            children: /* @__PURE__ */ u.jsx(
              ut.div,
              {
                role: "option",
                "aria-labelledby": j,
                "data-highlighted": C ? "" : void 0,
                "aria-selected": b && C,
                "data-state": b ? "checked" : "unchecked",
                "aria-disabled": f || void 0,
                "data-disabled": f ? "" : void 0,
                tabIndex: f ? void 0 : -1,
                ...g,
                ref: E,
                onFocus: Je(g.onFocus, () => R(!0)),
                onBlur: Je(g.onBlur, () => R(!1)),
                onClick: Je(g.onClick, (A) => {
                  f || z.current !== "mouse" && D(A);
                }),
                onPointerUp: Je(g.onPointerUp, (A) => {
                  f || z.current === "mouse" && D(A);
                }),
                onPointerDown: Je(g.onPointerDown, (A) => {
                  z.current = A.pointerType;
                }),
                onPointerMove: Je(g.onPointerMove, (A) => {
                  var N;
                  z.current = A.pointerType, f ? (N = v.onItemLeave) == null || N.call(v) : z.current === "mouse" && A.currentTarget.focus({ preventScroll: !0 });
                }),
                onPointerLeave: Je(g.onPointerLeave, (A) => {
                  var N;
                  A.currentTarget === document.activeElement && ((N = v.onItemLeave) == null || N.call(v));
                }),
                onKeyDown: Je(g.onKeyDown, (A) => {
                  var L;
                  f || A.target !== A.currentTarget || ((L = v.searchRef) == null ? void 0 : L.current) !== "" && A.key === " " || (MD.includes(A.key) && D(A), A.key === " " && A.preventDefault());
                })
              }
            )
          }
        )
      }
    );
  }, "SelectItem")
), Ks = "SelectItemText", aT = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, className: d, style: f, ...p } = l, g = ml(Ks, o), h = Dc(Ks, o), v = L0(Ks, o), b = HD(Ks, o), [y, x] = S.useState(null), C = Zn(
      (D) => {
        var A;
        return (A = h.itemTextRefCallback) == null ? void 0 : A.call(h, D, v.value, v.disabled);
      }
    ), R = it(
      r,
      x,
      v.onItemTextChange,
      C
    ), w = y == null ? void 0 : y.textContent, E = S.useMemo(
      () => /* @__PURE__ */ u.jsx("option", { value: v.value, disabled: v.disabled, children: w }, v.value),
      [v.disabled, v.value, w]
    ), { onNativeOptionAdd: j, onNativeOptionRemove: z } = b;
    return ct(() => (j(E), () => z(E)), [j, z, E]), /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx(ut.span, { id: v.textId, ...p, ref: R }),
      v.isSelected && g.valueNode && !g.valueNodeHasChildren && !uo(g.value) ? co.createPortal(p.children, g.valueNode) : null
    ] });
  }, "SelectItemText")
), rT = "SelectItemIndicator", oT = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, ...d } = l;
    return L0(rT, o).isSelected ? /* @__PURE__ */ u.jsx(ut.span, { "aria-hidden": !0, ...d, ref: r }) : null;
  }, "SelectItemIndicator")
), sT = "SelectBubbleInput", cT = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function({ __scopeSelect: l, ...r }, o) {
    const d = ml(sT, l), { value: f, onValueChange: p, required: g, disabled: h, name: v, autoComplete: b, form: y, userSelection: x } = d, { nativeOptions: C, nativeSelectKey: R } = d, w = S.useRef(null), E = it(o, w), j = f ?? "", z = S.useRef(j), D = S.useRef(x), A = S.useRef(!1), N = Array.from(C).some(
      (L) => (L.props.value ?? "") === ""
    );
    return S.useEffect(() => {
      const L = w.current;
      if (!L) return;
      const P = window.HTMLSelectElement.prototype, Q = Object.getOwnPropertyDescriptor(
        P,
        "value"
      ).set, K = x !== null && x !== D.current;
      D.current = x;
      const ee = z.current !== j;
      z.current = j;
      const oe = K && ee;
      if (K && !ee && x.value !== j && !x.hasConsumerStoppedPropagation && Q) {
        A.current = !0;
        try {
          Q.call(L, x.value), L.dispatchEvent(new Event("change", { bubbles: !0 }));
        } finally {
          A.current = !1, Q.call(L, j);
        }
        return;
      }
      const fe = oe && !x.hasConsumerStoppedPropagation;
      if (ee && Q) {
        const pe = new Event("change", { bubbles: fe });
        Q.call(L, j), L.dispatchEvent(pe);
      }
    }, [j, x]), /* @__PURE__ */ u.jsxs(
      ut.select,
      {
        "aria-hidden": !0,
        required: g,
        tabIndex: -1,
        name: v,
        autoComplete: b,
        disabled: h,
        form: y,
        onChange: (L) => {
          A.current || p(L.target.value);
        },
        ...r,
        style: { ...jD, ...r.style },
        ref: E,
        defaultValue: j,
        children: [
          uo(f) && !N ? /* @__PURE__ */ u.jsx("option", { value: "" }) : null,
          Array.from(C)
        ]
      },
      R
    );
  }, "SelectBubbleInput")
);
function P0(n) {
  return typeof n == "function";
}
Ye(P0, "isFunction");
function uo(n) {
  return n === "" || n === void 0;
}
Ye(uo, "shouldShowPlaceholder");
function qp(n) {
  const l = Zn(n), r = S.useRef(""), o = S.useRef(0), d = S.useCallback(
    (p) => {
      const g = r.current + p;
      l(g);
      function h(v) {
        r.current = v, window.clearTimeout(o.current), v !== "" && (o.current = window.setTimeout(() => h(""), 1e3));
      }
      Ye(h, "updateSearch"), h(g);
    },
    [l]
  ), f = S.useCallback(() => {
    r.current = "", window.clearTimeout(o.current);
  }, []);
  return S.useEffect(() => () => window.clearTimeout(o.current), []), [r, d, f];
}
Ye(qp, "useTypeaheadSearch");
function Yp(n, l, r) {
  const d = l.length > 1 && Array.from(l).every((v) => v === l[0]) ? l[0] : l, f = r ? n.indexOf(r) : -1;
  let p = U0(n, Math.max(f, 0));
  d.length === 1 && (p = p.filter((v) => v !== r));
  const h = p.find(
    (v) => v.textValue.toLowerCase().startsWith(d.toLowerCase())
  );
  return h !== r ? h : void 0;
}
Ye(Yp, "findNextItem");
function U0(n, l) {
  return n.map((r, o) => n[(l + o) % n.length]);
}
Ye(U0, "wrapArray");
const k0 = "__praxis_empty__", If = (n) => n === "" ? k0 : n, uT = (n) => n === k0 ? "" : n;
function ie(n) {
  return null;
}
function V0(n) {
  const l = [];
  return ac.Children.forEach(n, (r) => {
    if (S.isValidElement(r)) {
      if (r.type === ac.Fragment) {
        l.push(...V0(r.props.children));
        return;
      }
      if (r.type === ie || r.type === "option") {
        const o = r.props, d = o.value === void 0 ? "" : String(o.value);
        l.push({ value: d, label: o.children ?? d, disabled: o.disabled });
      }
    }
  }), l;
}
const ae = ac.forwardRef(
  function({ className: l = "", variant: r = "secondary", ...o }, d) {
    return /* @__PURE__ */ u.jsx("button", { ref: d, className: `pc-button pc-button--${r} ${l}`, ...o });
  }
);
function qe({ className: n = "", ...l }) {
  return /* @__PURE__ */ u.jsx("input", { className: `pc-input ${n}`, ...l });
}
function F0({ className: n = "", onCheckedChange: l, onChange: r, ...o }) {
  function d(f) {
    const p = f === !0;
    l == null || l(p), r == null || r({ target: { checked: p }, currentTarget: { checked: p } });
  }
  return /* @__PURE__ */ u.jsx(GR, { className: `pc-checkbox__control ${n}`.trim(), onCheckedChange: d, ...o, children: /* @__PURE__ */ u.jsx(YR, { className: "pc-checkbox__indicator", children: /* @__PURE__ */ u.jsx(zx, { "aria-hidden": "true", size: 12, strokeWidth: 2.75 }) }) });
}
function Pe({
  id: n,
  name: l,
  value: r,
  defaultValue: o,
  placeholder: d,
  disabled: f,
  required: p,
  className: g = "",
  "aria-label": h,
  "aria-labelledby": v,
  "aria-describedby": b,
  "aria-invalid": y,
  onValueChange: x,
  onChange: C,
  children: R
}) {
  const w = V0(R), E = r === void 0 ? void 0 : If(String(r)), j = o === void 0 ? void 0 : If(String(o));
  function z(D) {
    const A = uT(D);
    x == null || x(A), C == null || C({ target: { value: A }, currentTarget: { value: A } });
  }
  return /* @__PURE__ */ u.jsxs(LD, { name: l, value: E, defaultValue: j, disabled: f, required: p, onValueChange: z, children: [
    /* @__PURE__ */ u.jsxs(
      UD,
      {
        id: n,
        className: `pc-input pc-select-trigger ${g}`.trim(),
        "aria-label": h,
        "aria-labelledby": v,
        "aria-describedby": b,
        "aria-invalid": y,
        children: [
          /* @__PURE__ */ u.jsx(VD, { placeholder: d }),
          /* @__PURE__ */ u.jsx(FD, { className: "pc-select-icon", children: /* @__PURE__ */ u.jsx(nw, { "aria-hidden": "true", size: 15 }) })
        ]
      }
    ),
    /* @__PURE__ */ u.jsx($D, { children: /* @__PURE__ */ u.jsx(XD, { className: "pc-select-content", position: "popper", sideOffset: 4, children: /* @__PURE__ */ u.jsx(tT, { className: "pc-select-viewport", children: w.map((D) => {
      const A = If(D.value);
      return /* @__PURE__ */ u.jsxs(lT, { value: A, disabled: D.disabled, className: "pc-select-item", children: [
        /* @__PURE__ */ u.jsx(aT, { children: D.label }),
        /* @__PURE__ */ u.jsx(oT, { className: "pc-select-item-indicator", children: /* @__PURE__ */ u.jsx(zx, { "aria-hidden": "true", size: 14 }) })
      ] }, A);
    }) }) }) })
  ] });
}
function Di({ tone: n, children: l }) {
  return /* @__PURE__ */ u.jsx("span", { className: `pc-badge pc-badge--${n}`, children: l });
}
const Kt = tj;
function Xe({ label: n, help: l, error: r, htmlFor: o, children: d }) {
  const f = `${o}-help`, p = `${o}-error`, g = r ? p : l ? f : void 0, h = S.isValidElement(d) ? S.cloneElement(d, { "aria-describedby": [d.props["aria-describedby"], g].filter(Boolean).join(" ") || void 0 }) : d;
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-field", children: [
    /* @__PURE__ */ u.jsx("label", { htmlFor: o, children: n }),
    h,
    r ? /* @__PURE__ */ u.jsx("p", { id: p, role: "alert", children: r }) : l ? /* @__PURE__ */ u.jsx("p", { id: f, children: l }) : null
  ] });
}
function fo({ title: n, description: l, closeLabel: r, children: o }) {
  return /* @__PURE__ */ u.jsxs(i0, { children: [
    /* @__PURE__ */ u.jsx(l0, { className: "pc-overlay" }),
    /* @__PURE__ */ u.jsxs(a0, { className: "pc-dialog", children: [
      /* @__PURE__ */ u.jsxs("header", { className: "pc-dialog__header", children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx(o0, { children: n }),
          l ? /* @__PURE__ */ u.jsx(s0, { children: l }) : null
        ] }),
        /* @__PURE__ */ u.jsx(c0, { className: "pc-icon-button", "aria-label": r, children: /* @__PURE__ */ u.jsx(Bx, { "aria-hidden": "true", size: 18 }) })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-dialog__body", children: o })
    ] })
  ] });
}
function Ti({ title: n, description: l, closeLabel: r, children: o }) {
  return /* @__PURE__ */ u.jsxs(i0, { children: [
    /* @__PURE__ */ u.jsx(l0, { className: "pc-overlay" }),
    /* @__PURE__ */ u.jsxs(a0, { className: "pc-sheet", children: [
      /* @__PURE__ */ u.jsxs("header", { className: "pc-sheet__header", children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx(o0, { children: n }),
          /* @__PURE__ */ u.jsx(s0, { children: l })
        ] }),
        /* @__PURE__ */ u.jsx(c0, { className: "pc-icon-button", "aria-label": r, children: /* @__PURE__ */ u.jsx(Bx, { "aria-hidden": "true", size: 18 }) })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-sheet__body", children: o })
    ] })
  ] });
}
const dT = {
  eyebrow: "Code operations",
  title: "Resources",
  description: "Inspect coding runtimes and workspaces owned by this organization.",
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
  emptyRuntimes: "No runtimes match these filters in this organization.",
  emptyWorkspaces: "No workspaces match these filters in this organization.",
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
  toolPolicyDescription: "Control how coding-agent and Runtime tool requests are denied, approved, or allowed for this organization.",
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
  repositoryDescription: "Manage tenant-scoped Git connections and repository bindings without exposing credential values.",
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
  infrastructureDescription: "Triage tenant Runtime lifecycle, Node heartbeat, and approved connection-path readiness without exposing shared infrastructure.",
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
  environmentDescription: "Create personal coding environments from immutable, tenant-approved blueprint versions.",
  environmentBoundary: "Non-secret configuration boundary",
  environmentBoundaryDescription: "Blueprints pin repository, Runtime profile, disk, and Coding Agent choices. Secrets, tokens, environment variables, Runtime IDs, and Node topology are never part of an Environment.",
  environmentCreated: "Environment created from the selected immutable Blueprint.",
  blueprintPublished: "Blueprint version published. Existing Environments remain pinned to their original version.",
  myEnvironments: "My environments",
  blueprintCatalog: "Blueprint catalog",
  environmentFilters: "Environment filters",
  search: "Search",
  environmentSearchPlaceholder: "Name or exact ID on this page",
  currentPageSearch: "Search filters the currently loaded page; server filters remain tenant-bound.",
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
  sessionDescription: "Locate a coding Session's tenant-authorized owner and Workspace binding without opening conversation contents.",
  sessionBoundary: "Identifiers and binding facts only",
  sessionBoundaryDescription: "Prompts, responses, summaries, messages, runs, tools, logs, traces, tokens, Secrets, Runtime endpoints, and Node topology are never returned.",
  sessionFilters: "Exact Session filters",
  sessionId: "Session ID",
  exactIdentifier: "Exact ID",
  sessionExactFilterHelp: "Filters are exact and server-side. Leaving all IDs empty shows the most recently observed Sessions in this tenant.",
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
  hourShort: "{value}h"
}, fT = {
  eyebrow: "コード運用",
  title: "リソース",
  description: "現在の組織が所有する Coding Runtime と Workspace を確認します。",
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
  emptyRuntimes: "この組織には条件に一致する Runtime がありません。",
  emptyWorkspaces: "この組織には条件に一致する Workspace がありません。",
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
  toolPolicyDescription: "この組織の Coding Agent と Runtime のツール要求を拒否、承認、許可のいずれにするか制御します。",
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
  repositoryDescription: "認証情報の値を公開せず、テナント単位の Git 接続とリポジトリバインドを管理します。",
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
  infrastructureDescription: "共有基盤を公開せず、テナントの Runtime ライフサイクル、ノードハートビート、承認済み接続経路を診断します。",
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
  environmentDescription: "テナントが承認した不変のブループリントバージョンから個人用コーディング環境を作成します。",
  environmentBoundary: "非機密構成の境界",
  environmentBoundaryDescription: "ブループリントはリポジトリ、ランタイムプロファイル、ディスク、コーディングエージェントを固定します。シークレット、トークン、環境変数、ランタイム ID、ノードトポロジーは環境に含めません。",
  environmentCreated: "選択した不変ブループリントから環境を作成しました。",
  blueprintPublished: "ブループリントバージョンを公開しました。既存環境は元のバージョンに固定されます。",
  myEnvironments: "自分の環境",
  blueprintCatalog: "ブループリントカタログ",
  environmentFilters: "環境フィルター",
  search: "検索",
  environmentSearchPlaceholder: "このページの名前または正確な ID",
  currentPageSearch: "検索は読み込み済みページだけを絞り込み、サーバーフィルターはテナント境界を維持します。",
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
  sessionDescription: "会話内容を開かずに、テナントで承認されたコーディングセッションの所有者とワークスペースバインドを検索します。",
  sessionBoundary: "識別子とバインド情報のみ",
  sessionBoundaryDescription: "プロンプト、応答、要約、メッセージ、実行、ツール、ログ、トレース、トークン、シークレット、ランタイムエンドポイント、ノードトポロジーは返しません。",
  sessionFilters: "完全一致セッションフィルター",
  sessionId: "セッション ID",
  exactIdentifier: "完全一致 ID",
  sessionExactFilterHelp: "フィルターはサーバー側の完全一致です。すべて空欄の場合、このテナントで最近観測されたセッションを表示します。",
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
  hourShort: "{value} 時間"
}, pT = {
  eyebrow: "编码运维",
  title: "资源",
  description: "查看当前组织拥有的编码 Runtime 和 Workspace。",
  refresh: "刷新",
  runtimes: "Runtime",
  workspaces: "Workspace",
  tenantBoundary: "组织边界",
  tenantBoundaryDescription: "仅返回你在当前组织中获准查看的资源；本页面不会自行提交租户身份。",
  runtimeFilters: "Runtime 筛选",
  workspaceFilters: "Workspace 筛选",
  state: "状态",
  driver: "驱动",
  userId: "用户 ID",
  executionProfile: "执行规格",
  allStates: "全部状态",
  allDrivers: "全部驱动",
  filterUserPlaceholder: "精确用户 ID",
  filterProfilePlaceholder: "精确执行规格",
  applyFilters: "应用筛选",
  clearFilters: "清除",
  invalidFilter: "请输入精确 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  sortBy: "排序字段",
  direction: "排序方向",
  updated: "更新时间",
  created: "创建时间",
  ascending: "升序",
  descending: "降序",
  runtimeId: "Runtime ID",
  workspaceId: "Workspace ID",
  status: "状态",
  resources: "资源",
  runtime: "Runtime",
  profile: "规格",
  path: "相对路径",
  details: "详情",
  runtimeDetails: "Runtime 详情",
  runtimeDetailsDescription: "只读核对启动、健康、容量和策略事实；不暴露内部地址或凭据。",
  workspaceDetails: "Workspace 详情",
  workspaceDetailsDescription: "只读核对 Workspace 身份和生命周期；这里不提供文件或终端访问。",
  relatedWorkspaces: "关联 Workspace",
  relatedSummary: "显示 {shown} 条，共 {total} 条",
  noRelatedWorkspaces: "该 Runtime 尚未绑定 Workspace。",
  relatedWorkspacesFailed: "无法加载关联 Workspace。",
  close: "关闭",
  identity: "身份",
  health: "健康状态",
  capacity: "容量",
  launchFacts: "不可变启动事实",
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
  loadingRuntimes: "正在加载 Runtime…",
  loadingWorkspaces: "正在加载 Workspace…",
  emptyRuntimes: "当前组织没有符合筛选条件的 Runtime。",
  emptyWorkspaces: "当前组织没有符合筛选条件的 Workspace。",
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
  toolPolicyTitle: "工具策略",
  toolPolicyDescription: "控制当前组织的编码 Agent 与 Runtime 工具请求是拒绝、审批还是允许。",
  editPolicy: "编辑策略",
  minimumRiskBoundary: "Runtime 最低风险边界",
  minimumRiskBoundaryDescription: "拒绝始终优先；即便规则写明允许，高风险、未知能力和外部 Agent 操作仍必须审批。",
  policySaved: "工具策略已保存；新的工具请求立即使用新版本。",
  loadingToolPolicy: "正在加载当前有效工具策略…",
  effectivePolicy: "当前有效工具策略",
  defaultAction: "默认动作",
  defaultActionHelp: "仅在没有规则命中时使用；默认动作故意不提供“允许”。",
  ruleCount: "规则数",
  updatedBy: "更新人",
  revision: "版本",
  rules: "策略规则",
  rulePrecedence: "规则按集合求值而不是从上到下执行：拒绝优先，其次是要求审批，最后才是允许。",
  ruleTotal: "共 {total} 条规则",
  ruleId: "规则 ID",
  origin: "来源",
  capability: "能力",
  providerScope: "Provider 范围",
  policyAction: "动作",
  allProviders: "全部 Provider",
  emptyRules: "没有自定义规则；所有工具请求都使用默认动作。",
  openRuleDetails: "打开规则 {id} 的详情",
  editPolicyTitle: "编辑工具策略",
  editPolicyDescription: "修改会立即作用于新的工具请求，并由版本与幂等校验防止覆盖。",
  ruleEditorHelp: "只匹配低敏感度的来源、能力与 Provider 事实；调整规则顺序不会改变优先级。",
  addRule: "新增规则",
  noCustomRules: "没有自定义规则；只有默认动作过于宽泛时才需要新增。",
  minimumRiskWarning: "允许不能绕过 Runtime 最低风险约束；高风险、严重风险、未知能力与外部 Agent 操作都会升级为要求审批。",
  invalidPolicyForm: "请填写完整规则；规则 ID 必须唯一，且只能包含字母、数字、点、下划线、冒号或连字符。",
  savingPolicy: "正在保存…",
  savePolicy: "保存策略",
  cancel: "取消",
  policyConflict: "你打开页面后策略已被修改，请重新加载当前版本后再编辑。",
  policyForbidden: "你没有管理当前组织工具策略的权限。",
  savePolicyFailed: "无法保存工具策略。",
  loadPolicyFailed: "无法加载当前有效工具策略。",
  reloadPolicy: "重新加载",
  providerScopeHelp: "可选的精确 Provider ID；留空表示全部 Provider。",
  ruleNumber: "规则 {number}",
  removeRule: "移除规则 {id}",
  remove: "移除",
  ruleDetails: "规则详情",
  matchingFacts: "匹配事实",
  ruleDetailWarning: "此处永远不显示 Prompt、参数、工具输出、凭据或租户标识。",
  allow: "允许",
  deny: "拒绝",
  require_approval: "要求审批",
  external_coding_agent: "外部编码 Agent",
  runtime_tool: "Runtime 工具",
  workspace_read: "读取 Workspace",
  workspace_change: "修改 Workspace",
  process_execution: "执行进程",
  network_access: "访问网络",
  integration_call: "调用集成",
  external_agent_action: "外部 Agent 操作",
  unknown: "未知能力",
  repositoryEyebrow: "仓库访问",
  repositoryTitle: "代码仓库",
  repositoryDescription: "管理租户范围的 Git 连接和仓库绑定，不暴露凭据值。",
  repositoryBoundary: "凭据安全的租户边界",
  repositoryBoundaryDescription: "租户身份只来自已认证会话；列表永不返回 Secret 或 Grant 引用。",
  connections: "连接",
  bindings: "绑定",
  connectionCreated: "Git 连接已创建；列表只显示低敏感度事实。",
  bindingCreated: "仓库绑定已创建，列表已刷新。",
  connectionFilters: "连接筛选",
  bindingFilters: "绑定筛选",
  provider: "Provider",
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
  exactConnectionId: "精确连接 ID",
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
  emptyConnections: "没有符合筛选条件的 Git 连接。",
  loadingConnections: "正在加载 Git 连接…",
  emptyBindings: "没有符合筛选条件的仓库绑定。",
  loadingBindings: "正在加载仓库绑定…",
  newConnectionTitle: "创建 Git 连接",
  newConnectionDescription: "引用租户 Secret 授权；凭据值不会进入本页面或 Control 存储。",
  connectionIdHelp: "稳定 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  upstreamOriginHelp: "只允许精确 HTTPS Origin，不能包含路径、Query、Fragment 或用户信息。",
  credentialSecretId: "凭据 Secret ID",
  credentialGrantId: "凭据 Grant ID",
  credentialReferenceHelp: "填写 Secret 服务签发的不透明 ID，绝不能填写 Token 或私钥。",
  publicConnectionHelp: "公开仓库不需要任何凭据引用。",
  enableConnection: "启用此连接",
  enableConnectionHelp: "启用后，活跃的仓库绑定才能引用该连接。",
  createConnection: "创建连接",
  savingRepository: "正在保存…",
  newBindingTitle: "创建仓库绑定",
  newBindingDescription: "把一个仓库路径绑定到已批准连接，并选择所需的最低访问模式。",
  repositoryBindingId: "绑定 ID",
  bindingIdHelp: "供 Workspace 配置与审计事实使用的稳定 ID。",
  bindingConnectionHelp: "当前租户中的精确 Connection ID。",
  repositoryPathHelp: "Provider 内部的 owner/repository 路径，不是 URL 或本地路径。",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "调用方未选择分支时使用的可选默认分支。",
  accessHelp: "只读是安全默认值；仅在确实需要 Push 时选择读写。",
  enableBinding: "启用此绑定",
  enableBindingHelp: "启用的绑定必须引用启用的连接。",
  createBinding: "创建绑定",
  connectionDetails: "连接详情",
  connectionDetailsDescription: "只显示低敏感度连接事实；凭据引用和值会被刻意省略。",
  connectionFacts: "连接事实",
  bindingDetails: "绑定详情",
  bindingDetailsDescription: "只显示仓库范围与访问事实，不显示代码、Token 或 Runtime Endpoint。",
  bindingFacts: "绑定事实",
  repositoryForbidden: "你没有查看当前租户全部仓库访问资源的权限。",
  repositoryLoadFailed: "无法加载仓库访问资源。",
  repositoryManageForbidden: "你没有创建此仓库资源的权限。",
  repositoryConflict: "该 ID 或仓库绑定已存在，或者所选连接不可用。",
  repositoryInvalid: "请检查字段；不能填写 Token，仓库范围必须精确。",
  repositoryCreateFailed: "无法创建仓库资源。",
  infrastructureEyebrow: "Runtime 连接",
  infrastructureTitle: "基础设施状态",
  infrastructureDescription: "排查当前租户 Runtime 生命周期、节点心跳和批准连接路径的就绪情况，不暴露共享基础设施。",
  infrastructureBoundary: "租户范围的诊断投影",
  infrastructureBoundaryDescription: "所有记录都从当前组织的 Runtime 出发；永不返回全局节点、内部地址、容量、密钥、路由或 Ticket。",
  loadingInfrastructure: "正在加载基础设施状态…",
  emptyInfrastructure: "当前组织没有符合基础设施筛选条件的 Runtime。",
  infrastructureForbidden: "你没有查看当前组织全部基础设施状态的权限。",
  infrastructureLoadFailed: "无法加载基础设施状态。",
  infrastructureDetails: "基础设施详情",
  infrastructureDetailsDescription: "分别展示 Runtime、心跳和连接路径事实；路径就绪不等于 Runtime 应用一定健康。",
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
  runtimeGateway: "Runtime Gateway",
  encryptedRelay: "加密中继",
  reasonReady: "批准的连接路径已就绪",
  reasonRuntimeNotReady: "Runtime 生命周期尚未就绪",
  reasonGatewayNotConfigured: "Runtime Gateway 未配置",
  reasonNodeUnregistered: "分配节点尚未注册",
  reasonNodeStale: "分配节点心跳已过期",
  reasonNodeOffline: "分配节点不在线",
  reasonRelayUnsupported: "分配节点不支持加密中继",
  environmentEyebrow: "编码配置",
  environmentTitle: "环境",
  environmentDescription: "基于租户批准的不可变蓝图版本创建个人编码环境。",
  environmentBoundary: "非敏感配置边界",
  environmentBoundaryDescription: "蓝图固定仓库、运行时规格、磁盘和编码代理选择。环境中绝不包含密钥、令牌、环境变量、运行时 ID 或节点拓扑。",
  environmentCreated: "已根据所选不可变蓝图创建环境。",
  blueprintPublished: "蓝图版本已发布；既有环境仍固定在原版本。",
  myEnvironments: "我的环境",
  blueprintCatalog: "蓝图目录",
  environmentFilters: "环境筛选",
  search: "搜索",
  environmentSearchPlaceholder: "搜索当前页名称或精确 ID",
  currentPageSearch: "搜索仅筛选当前已加载页面；服务端筛选始终受租户边界约束。",
  createEnvironment: "创建环境",
  publishBlueprint: "发布蓝图",
  displayName: "显示名称",
  environmentId: "环境 ID",
  blueprintId: "蓝图 ID",
  environment: "环境",
  blueprint: "蓝图",
  owner: "所有者",
  codingAgent: "编码代理",
  auto: "自动",
  approve: "需要批准",
  smart_approve: "智能批准",
  emptyEnvironments: "没有符合筛选条件的个人环境。",
  emptyBlueprints: "没有符合筛选条件的已批准蓝图版本。",
  loadingEnvironments: "正在加载环境…",
  loadingBlueprints: "正在加载蓝图目录…",
  createEnvironmentTitle: "创建环境",
  createEnvironmentDescription: "选择一个已批准的蓝图版本。仓库、规格、磁盘、代理和模型由 Control 在服务端派生，不能在此覆盖。",
  stableIdHelp: "稳定 ID，仅使用字母、数字、点、下划线、冒号或连字符。",
  blueprintSelectionHelp: "使用此环境的每个工作区都会固定到该蓝图精确版本。",
  selectBlueprint: "选择蓝图版本",
  noActiveBlueprint: "当前没有可用蓝图，请先让蓝图管理员发布一个版本。",
  savingEnvironment: "正在保存…",
  publishBlueprintTitle: "发布不可变蓝图",
  publishBlueprintDescription: "发布非敏感配置版本。服务端会校验仓库绑定、运行时规格、磁盘上限和编码代理能力。",
  blueprintIdentity: "蓝图标识",
  version: "版本",
  immutableVersionHelp: "版本必须是不可变正整数；修改配置必须发布新版本。",
  repositoryAndRuntime: "仓库与运行时",
  workspaceDiskGiB: "工作区磁盘（GiB）",
  workspaceDisk: "工作区磁盘",
  mode: "模式",
  requestedModelId: "请求的模型标签",
  modelLabelHelp: "传给外部编码代理的可选非敏感标签，绝不能填写 API Key 或令牌。",
  immutableBlueprintWarning: "发布后不可修改。既有版本不会原地编辑，本表单也不接受 Secret 引用或可执行模板代码。",
  environmentDetails: "环境详情",
  environmentDetailsDescription: "只展示用户所有权与不可变蓝图引用；运行时、节点、工作区、预算和 Secret 数据均被刻意排除。",
  environmentFacts: "环境事实",
  blueprintDetails: "蓝图详情",
  blueprintDetailsDescription: "仅展示已批准的非敏感配置事实；仓库凭据和平台策略内部信息均被刻意排除。",
  blueprintFacts: "蓝图事实",
  environmentForbidden: "你没有查看当前租户环境的权限。",
  environmentLoadFailed: "无法加载环境。",
  environmentManageForbidden: "你没有创建该环境资源的权限。",
  environmentConflict: "该 ID 或蓝图版本已存在，或者固定依赖已经变化。",
  environmentInvalid: "请检查字段；不接受租户、所有者、Secret、令牌、运行时或节点值。",
  environmentMutationFailed: "无法创建环境资源。",
  sessionEyebrow: "编码支持",
  sessionTitle: "会话定位",
  sessionDescription: "在不打开会话内容的情况下，定位编程会话经租户授权的所有者和工作区绑定。",
  sessionBoundary: "仅限标识与绑定事实",
  sessionBoundaryDescription: "不会返回提示词、响应、摘要、消息、运行、工具、日志、链路、令牌、密钥、运行时端点或节点拓扑。",
  sessionFilters: "精确会话筛选",
  sessionId: "会话 ID",
  exactIdentifier: "精确 ID",
  sessionExactFilterHelp: "筛选在服务端精确匹配。ID 全部留空时显示当前租户最近观测到的会话。",
  sessionFilterInvalid: "请使用仅包含字母、数字、点、下划线、冒号或连字符的精确 ID。",
  reset: "重置",
  firstObserved: "首次观测",
  lastObserved: "最近观测",
  loadingSessions: "正在加载会话定位…",
  emptySessions: "没有成功接受的会话符合这些精确筛选条件。",
  sessionForbidden: "你没有租户范围的编程会话定位权限。",
  sessionLoadFailed: "无法加载会话定位。",
  sessionDetails: "会话定位详情",
  sessionDetailsDescription: "仅显示低敏所有权和工作区绑定。这不是会话内容、运行历史或日志视图。",
  sessionFacts: "定位事实",
  secondShort: "{value} 秒",
  minuteShort: "{value} 分钟",
  hourShort: "{value} 小时"
}, gT = { "en-US": dT, "zh-CN": pT, "ja-JP": fT };
function mT(n) {
  const l = n.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function er(n) {
  const l = mT(n), r = gT[l], o = new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }), d = new Intl.NumberFormat(l), f = new Intl.NumberFormat(l, { maximumFractionDigits: 1 });
  return {
    locale: l,
    text(p, g = {}) {
      return Object.entries(g).reduce((h, [v, b]) => h.replaceAll(`{${v}}`, String(b)), r[p]);
    },
    dateTime(p) {
      return o.format(new Date(p));
    },
    bytes(p) {
      const g = ["B", "KiB", "MiB", "GiB", "TiB"];
      let h = p, v = g[0];
      for (let b = 1; b < g.length && h >= 1024; b += 1)
        h /= 1024, v = g[b];
      return `${f.format(h)} ${v}`;
    },
    number(p) {
      return d.format(p);
    },
    duration(p) {
      return p >= 36e5 && p % 36e5 === 0 ? this.text("hourShort", { value: d.format(p / 36e5) }) : p >= 6e4 && p % 6e4 === 0 ? this.text("minuteShort", { value: d.format(p / 6e4) }) : this.text("secondShort", { value: d.format(Math.round(p / 1e3)) });
    }
  };
}
const fx = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" };
function hT({ host: n }) {
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState("runtimes"), [d, f] = S.useState(fx), [p, g] = S.useState({ state: "", driver: "", userId: "", executionProfile: "" }), [h, v] = S.useState(!1), [b, y] = S.useState({ loading: !0 }), [x, C] = S.useState({ loading: !1 }), [R, w] = S.useState(), [E, j] = S.useState(), [z, D] = S.useState(0);
  S.useEffect(() => {
    const G = new AbortController();
    return r === "runtimes" ? (y((Q) => ({ ...Q, loading: !0, error: void 0 })), _w(n, d, G.signal).then(
      (Q) => y({ loading: !1, value: Q, refreshedAt: Date.now() }),
      (Q) => {
        G.signal.aborted || y((K) => sp(K, Q));
      }
    )) : (C((Q) => ({ ...Q, loading: !0, error: void 0 })), Fx(n, d, G.signal).then(
      (Q) => C({ loading: !1, value: Q, refreshedAt: Date.now() }),
      (Q) => {
        G.signal.aborted || C((K) => sp(K, Q));
      }
    )), () => G.abort();
  }, [n, r, d, z]);
  const A = r === "runtimes" ? b : x;
  function N(G) {
    o(G), f(fx), g({ state: "", driver: "", userId: "", executionProfile: "" }), v(!1), w(void 0), j(void 0);
  }
  function L(G) {
    G.preventDefault();
    const Q = p.userId.trim(), K = p.executionProfile.trim();
    if (![Q, K].every((ee) => ee === "" || wT(ee))) {
      v(!0);
      return;
    }
    v(!1), f((ee) => ({
      ...ee,
      page: 1,
      ...p.state ? { state: p.state } : { state: void 0 },
      ...r === "runtimes" && p.driver ? { driver: p.driver } : { driver: void 0 },
      ...Q ? { userId: Q } : { userId: void 0 },
      ...K ? { executionProfile: K } : { executionProfile: void 0 }
    }));
  }
  function P() {
    g({ state: "", driver: "", userId: "", executionProfile: "" }), v(!1), f((G) => ({ ...G, page: 1, state: void 0, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("eyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("title") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("description") })
      ] }),
      /* @__PURE__ */ u.jsxs(ae, { onClick: () => D((G) => G + 1), disabled: A.loading, children: [
        /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("tenantBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("tenantBoundaryDescription") })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-tabs", role: "tablist", "aria-label": l.text("title"), children: [
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "runtimes", onClick: () => N("runtimes"), children: l.text("runtimes") }),
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "workspaces", onClick: () => N("workspaces"), children: l.text("workspaces") })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-workspace", role: "tabpanel", children: [
      /* @__PURE__ */ u.jsx(vT, { tab: r, query: d, draft: p, setDraft: (G) => {
        g(G), v(!1);
      }, filterError: h, setQuery: f, apply: L, clear: P, t: l }),
      r === "runtimes" ? /* @__PURE__ */ u.jsx(yT, { state: b, query: d, t: l, retry: () => D((G) => G + 1), select: w }) : /* @__PURE__ */ u.jsx(xT, { state: x, query: d, t: l, retry: () => D((G) => G + 1), select: j }),
      r === "runtimes" ? /* @__PURE__ */ u.jsx(px, { state: b, query: d, setQuery: f, t: l }) : /* @__PURE__ */ u.jsx(px, { state: x, query: d, setQuery: f, t: l })
    ] }),
    /* @__PURE__ */ u.jsx(bT, { value: R, host: n, t: l, close: () => w(void 0) }),
    /* @__PURE__ */ u.jsx(_T, { value: E, t: l, close: () => j(void 0) })
  ] });
}
function vT({ tab: n, query: l, draft: r, setDraft: o, filterError: d, setQuery: f, apply: p, clear: g, t: h }) {
  const v = ["provisioning", "ready", "stopping", "stopped", "failed"], b = ["active", "deleting"], y = (x, C) => o({ ...r, [x]: C });
  return /* @__PURE__ */ u.jsxs("form", { className: "pc-toolbar", onSubmit: p, "aria-label": h.text(n === "runtimes" ? "runtimeFilters" : "workspaceFilters"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("state") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.state, onChange: (x) => y("state", x.target.value), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allStates") }),
          (n === "runtimes" ? v : b).map((x) => /* @__PURE__ */ u.jsx(ie, { value: x, children: h.text(x) }, x))
        ] })
      ] }),
      n === "runtimes" ? /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("driver") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.driver, onChange: (x) => y("driver", x.target.value), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allDrivers") }),
          ["local_docker", "remote_docker", "kubernetes"].map((x) => /* @__PURE__ */ u.jsx(ie, { value: x, children: h.text(x) }, x))
        ] })
      ] }) : null,
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("userId") }),
        /* @__PURE__ */ u.jsx(qe, { value: r.userId, "aria-invalid": d || void 0, maxLength: 191, onChange: (x) => y("userId", x.target.value), placeholder: h.text("filterUserPlaceholder") })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("executionProfile") }),
        /* @__PURE__ */ u.jsx(qe, { value: r.executionProfile, "aria-invalid": d || void 0, maxLength: 191, onChange: (x) => y("executionProfile", x.target.value), placeholder: h.text("filterProfilePlaceholder") })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: l.sort, onChange: (x) => f((C) => ({ ...C, page: 1, sort: x.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ u.jsx(ie, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ u.jsx(ie, { value: "state", children: h.text("state") }),
          /* @__PURE__ */ u.jsx(ie, { value: "user_id", children: h.text("userId") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: l.direction, onChange: (x) => f((C) => ({ ...C, page: 1, direction: x.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ u.jsx(ie, { value: "asc", children: h.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ u.jsx(ae, { type: "button", variant: "ghost", onClick: g, children: h.text("clearFilters") }),
        /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", children: h.text("applyFilters") })
      ] })
    ] }),
    d ? /* @__PURE__ */ u.jsx("p", { className: "pc-filter-error", role: "alert", children: h.text("invalidFilter") }) : null
  ] });
}
function yT({ state: n, query: l, t: r, retry: o, select: d }) {
  var p;
  const f = S.useMemo(() => [
    { id: "runtime", header: r.text("runtimeId"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(q0, { primary: g.original.runtimeId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx("code", { children: g.original.userId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(ao, { value: g.original.state, t: r }) },
    { id: "driver", header: r.text("driver"), cell: ({ row: g }) => r.text(g.original.driver) },
    { id: "resources", header: r.text("resources"), cell: ({ row: g }) => `${r.number(g.original.cpuCount)} ${r.text("cpu")} · ${r.bytes(g.original.memoryBytes)}` },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) },
    { id: "open", header: r.text("details"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": r.text("openDetails", { id: g.original.runtimeId }), onClick: (h) => {
      h.stopPropagation(), d(g.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [d, r]);
  return /* @__PURE__ */ u.jsx(G0, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyRuntimes"), loading: r.text("loadingRuntimes"), t: r, retry: o, rowId: (g) => g.runtimeId, select: d, mobile: (g) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(ao, { value: g.state, t: r }),
      /* @__PURE__ */ u.jsx("strong", { children: g.runtimeId }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      g.userId,
      " · ",
      r.text(g.driver)
    ] }),
    /* @__PURE__ */ u.jsxs("small", { children: [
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
function xT({ state: n, query: l, t: r, retry: o, select: d }) {
  var p;
  const f = S.useMemo(() => [
    { id: "workspace", header: r.text("workspaceId"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(q0, { primary: g.original.workspaceId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx("code", { children: g.original.userId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx("code", { children: g.original.runtimeId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(ao, { value: g.original.state, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) },
    { id: "open", header: r.text("details"), cell: ({ row: g }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": r.text("openDetails", { id: g.original.workspaceId }), onClick: (h) => {
      h.stopPropagation(), d(g.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [d, r]);
  return /* @__PURE__ */ u.jsx(G0, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyWorkspaces"), loading: r.text("loadingWorkspaces"), t: r, retry: o, rowId: (g) => g.workspaceId, select: d, mobile: (g) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(ao, { value: g.state, t: r }),
      /* @__PURE__ */ u.jsx("strong", { children: g.workspaceId }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      g.userId,
      " · ",
      g.runtimeId
    ] }),
    /* @__PURE__ */ u.jsxs("small", { children: [
      g.executionProfile,
      " · ",
      r.dateTime(g.updatedAtMilliseconds)
    ] })
  ] }) });
}
function G0({ data: n, columns: l, state: r, empty: o, loading: d, t: f, retry: p, rowId: g, select: h, mobile: v }) {
  var x;
  const b = $a({ data: n, columns: l, getCoreRowModel: Ya() }), y = r.error && !r.value;
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-table-region", "aria-busy": r.loading, children: [
    r.error && r.value ? /* @__PURE__ */ u.jsxs("div", { className: "pc-stale", role: "status", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: p, children: f.text("retry") })
    ] }) : null,
    /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table", children: [
      /* @__PURE__ */ u.jsx("thead", { children: b.getHeaderGroups().map((C) => /* @__PURE__ */ u.jsx("tr", { children: C.headers.map((R) => /* @__PURE__ */ u.jsx("th", { children: Rn(R.column.columnDef.header, R.getContext()) }, R.id)) }, C.id)) }),
      /* @__PURE__ */ u.jsxs("tbody", { children: [
        r.loading && !r.value ? /* @__PURE__ */ u.jsx(Bf, { columns: l.length, text: d }) : null,
        y ? /* @__PURE__ */ u.jsx(Bf, { columns: l.length, text: CT(r.error, f), action: ((x = r.error) == null ? void 0 : x.status) === 403 ? void 0 : f.text("retry"), onAction: p }) : null,
        !r.loading && !r.error && n.length === 0 ? /* @__PURE__ */ u.jsx(Bf, { columns: l.length, text: o }) : null,
        b.getRowModel().rows.map((C) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => h(C.original), onKeyDown: (R) => {
          (R.key === "Enter" || R.key === " ") && (R.preventDefault(), h(C.original));
        }, children: C.getVisibleCells().map((R) => /* @__PURE__ */ u.jsx("td", { children: Rn(R.column.columnDef.cell, R.getContext()) }, R.id)) }, g(C.original)))
      ] })
    ] }) }),
    /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: !r.loading && !y && n.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pc-state", children: o }) : n.map((C) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: () => h(C), children: v(C) }, g(C))) })
  ] });
}
function px({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const d = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(d / l.pageSize)), p = d === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(d, l.page * l.pageSize);
  return /* @__PURE__ */ u.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ u.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(d) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: l.pageSize, onChange: (v) => r((b) => ({ ...b, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "25", children: "25" }),
          /* @__PURE__ */ u.jsx(ie, { value: "50", children: "50" }),
          /* @__PURE__ */ u.jsx(ie, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ u.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function bT({ value: n, host: l, t: r, close: o }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (d) => {
    d || o();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ti, { title: r.text("runtimeDetails"), description: r.text("runtimeDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ u.jsx(ka, { title: r.text("identity"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)]] }),
    /* @__PURE__ */ u.jsx(ka, { title: r.text("health"), values: [[r.text("status"), r.text(n.state)], [r.text("observed"), n.observedAtMilliseconds ? r.dateTime(n.observedAtMilliseconds) : r.text("notReported")], [r.text("created"), r.dateTime(n.createdAtMilliseconds)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ u.jsx(ka, { title: r.text("launchFacts"), values: [[r.text("imageReference"), n.imageReference], [r.text("imageDigest"), n.imageDigest], [r.text("securityProfile"), n.securityProfileRevision], [r.text("networkPolicy"), n.networkPolicyRevision], [r.text("fencingRevision"), r.number(n.fencingRevision)], [r.text("readOnlyRoot"), r.text(n.readOnlyRootFS ? "yes" : "no")]] }),
    /* @__PURE__ */ u.jsx(ka, { title: r.text("capacity"), values: [[r.text("cpu"), r.number(n.cpuCount)], [r.text("memory"), r.bytes(n.memoryBytes)], [r.text("volume"), r.bytes(n.volumeBytes)], [r.text("pidLimit"), r.number(n.pidLimit)], [r.text("idleTimeout"), r.duration(n.idleTimeoutMilliseconds)]] }),
    /* @__PURE__ */ u.jsx(ST, { runtime: n, host: l, t: r })
  ] }) : null });
}
function ST({ runtime: n, host: l, t: r }) {
  var g, h;
  const [o, d] = S.useState({ loading: !0 }), [f, p] = S.useState(0);
  return S.useEffect(() => {
    const v = new AbortController();
    return d((b) => ({ ...b, loading: !0, error: void 0 })), Fx(l, { page: 1, pageSize: 100, sort: "created_at", direction: "asc", runtimeId: n.runtimeId }, v.signal).then(
      (b) => d({ loading: !1, value: b, refreshedAt: Date.now() }),
      (b) => {
        v.signal.aborted || d((y) => sp(y, b));
      }
    ), () => v.abort();
  }, [l, n.runtimeId, f]), /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section pc-related", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-related__heading", children: [
      /* @__PURE__ */ u.jsx("h2", { children: r.text("relatedWorkspaces") }),
      o.value ? /* @__PURE__ */ u.jsx("span", { children: r.text("relatedSummary", { shown: r.number(o.value.items.length), total: r.number(o.value.total) }) }) : null
    ] }),
    o.loading && !o.value ? /* @__PURE__ */ u.jsx("p", { className: "pc-related__state", children: r.text("loadingWorkspaces") }) : null,
    o.error && !o.value ? /* @__PURE__ */ u.jsxs("p", { className: "pc-related__state", children: [
      r.text("relatedWorkspacesFailed"),
      " ",
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: () => p((v) => v + 1), children: r.text("retry") })
    ] }) : null,
    !o.loading && ((g = o.value) == null ? void 0 : g.items.length) === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pc-related__state", children: r.text("noRelatedWorkspaces") }) : null,
    /* @__PURE__ */ u.jsx("div", { className: "pc-related__list", children: (h = o.value) == null ? void 0 : h.items.map((v) => /* @__PURE__ */ u.jsxs("article", { children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: v.workspaceId }),
        /* @__PURE__ */ u.jsx(ao, { value: v.state, t: r })
      ] }),
      /* @__PURE__ */ u.jsx("span", { children: v.relativePath })
    ] }, v.workspaceId)) })
  ] });
}
function _T({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ti, { title: l.text("workspaceDetails"), description: l.text("workspaceDetailsDescription"), closeLabel: l.text("close"), children: [
    /* @__PURE__ */ u.jsx(ka, { title: l.text("identity"), values: [[l.text("workspaceId"), n.workspaceId], [l.text("userId"), n.userId], [l.text("runtimeId"), n.runtimeId], [l.text("executionProfile"), n.executionProfile], [l.text("path"), n.relativePath]] }),
    /* @__PURE__ */ u.jsx(ka, { title: l.text("health"), values: [[l.text("status"), l.text(n.state)], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] })
  ] }) : null });
}
function ka({ title: n, values: l }) {
  return /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ u.jsx("h2", { children: n }),
    /* @__PURE__ */ u.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx("dt", { children: r }),
      /* @__PURE__ */ u.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function q0({ primary: n, secondary: l }) {
  return /* @__PURE__ */ u.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ u.jsx("strong", { children: n }),
    /* @__PURE__ */ u.jsx("small", { children: l })
  ] });
}
function ao({ value: n, t: l }) {
  const r = n === "ready" || n === "active" ? "success" : n === "failed" ? "danger" : n === "provisioning" || n === "stopping" || n === "deleting" ? "warning" : "neutral";
  return /* @__PURE__ */ u.jsx(Di, { tone: r, children: l.text(n) });
}
function Bf({ columns: n, text: l, action: r, onAction: o }) {
  return /* @__PURE__ */ u.jsx("tr", { children: /* @__PURE__ */ u.jsx("td", { colSpan: n, children: /* @__PURE__ */ u.jsxs("div", { className: "pc-state", children: [
    l,
    r && o ? /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: o, children: r }) : null
  ] }) }) });
}
function sp(n, l) {
  const r = l instanceof Se ? l : new Se(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function CT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("forbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("loadFailed");
}
function wT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const RT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" };
function ET({ host: n }) {
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState(RT), [d, f] = S.useState({ driver: "", userId: "", executionProfile: "" }), [p, g] = S.useState(!1), [h, v] = S.useState({ loading: !0 }), [b, y] = S.useState(), [x, C] = S.useState(0);
  S.useEffect(() => {
    const E = new AbortController();
    return v((j) => ({ ...j, loading: !0, error: void 0 })), Cw(n, r, E.signal).then(
      (j) => v({ loading: !1, value: j }),
      (j) => {
        E.signal.aborted || v((z) => zT(z, j));
      }
    ), () => E.abort();
  }, [n, r, x]);
  function R(E) {
    E.preventDefault();
    const j = d.userId.trim(), z = d.executionProfile.trim();
    if (![j, z].every((D) => D === "" || BT(D))) {
      g(!0);
      return;
    }
    g(!1), o((D) => ({
      ...D,
      page: 1,
      ...d.driver ? { driver: d.driver } : { driver: void 0 },
      ...j ? { userId: j } : { userId: void 0 },
      ...z ? { executionProfile: z } : { executionProfile: void 0 }
    }));
  }
  function w() {
    f({ driver: "", userId: "", executionProfile: "" }), g(!1), o((E) => ({ ...E, page: 1, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("infrastructureEyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("infrastructureTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("infrastructureDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(ae, { onClick: () => C((E) => E + 1), disabled: h.loading, children: [
        /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("infrastructureBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("infrastructureBoundaryDescription") })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ u.jsxs("form", { className: "pc-toolbar", onSubmit: R, children: [
        /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ u.jsxs("label", { children: [
            l.text("driver"),
            /* @__PURE__ */ u.jsxs(Pe, { value: d.driver, onChange: (E) => f((j) => ({ ...j, driver: E.target.value })), children: [
              /* @__PURE__ */ u.jsx(ie, { value: "", children: l.text("allDrivers") }),
              /* @__PURE__ */ u.jsx(ie, { value: "local_docker", children: l.text("local_docker") }),
              /* @__PURE__ */ u.jsx(ie, { value: "remote_docker", children: l.text("remote_docker") }),
              /* @__PURE__ */ u.jsx(ie, { value: "kubernetes", children: l.text("kubernetes") })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            l.text("userId"),
            /* @__PURE__ */ u.jsx(qe, { value: d.userId, "aria-invalid": p || void 0, placeholder: l.text("filterUserPlaceholder"), onChange: (E) => {
              g(!1), f((j) => ({ ...j, userId: E.target.value }));
            } })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            l.text("executionProfile"),
            /* @__PURE__ */ u.jsx(qe, { value: d.executionProfile, "aria-invalid": p || void 0, placeholder: l.text("filterProfilePlaceholder"), onChange: (E) => {
              g(!1), f((j) => ({ ...j, executionProfile: E.target.value }));
            } })
          ] }),
          p ? /* @__PURE__ */ u.jsx("p", { className: "pc-filter-error", role: "alert", children: l.text("invalidFilter") }) : null
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__controls", children: [
          /* @__PURE__ */ u.jsxs("label", { children: [
            l.text("sortBy"),
            /* @__PURE__ */ u.jsxs(Pe, { value: r.sort, onChange: (E) => o((j) => ({ ...j, page: 1, sort: E.target.value })), children: [
              /* @__PURE__ */ u.jsx(ie, { value: "updated_at", children: l.text("updated") }),
              /* @__PURE__ */ u.jsx(ie, { value: "state", children: l.text("status") }),
              /* @__PURE__ */ u.jsx(ie, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            l.text("direction"),
            /* @__PURE__ */ u.jsxs(Pe, { value: r.direction, onChange: (E) => o((j) => ({ ...j, page: 1, direction: E.target.value })), children: [
              /* @__PURE__ */ u.jsx(ie, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ u.jsx(ie, { value: "asc", children: l.text("ascending") })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__actions", children: [
            /* @__PURE__ */ u.jsx(ae, { type: "button", variant: "ghost", onClick: w, children: l.text("clearFilters") }),
            /* @__PURE__ */ u.jsx(ae, { type: "submit", children: l.text("applyFilters") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx(jT, { state: h, query: r, setQuery: o, retry: () => C((E) => E + 1), select: y, t: l })
    ] }),
    /* @__PURE__ */ u.jsx(DT, { value: b, close: () => y(void 0), t: l })
  ] });
}
function jT({ state: n, query: l, setQuery: r, retry: o, select: d, t: f }) {
  var b, y, x, C, R;
  const p = S.useMemo(() => [
    { header: f.text("runtimeId"), accessorKey: "runtimeId", cell: ({ row: w }) => /* @__PURE__ */ u.jsx(MT, { primary: w.original.runtimeId, secondary: w.original.executionProfile }) },
    { header: f.text("userId"), accessorKey: "userId" },
    { header: f.text("driver"), accessorKey: "driver", cell: ({ row: w }) => f.text(w.original.driver) },
    { header: f.text("runtime"), accessorKey: "runtimeState", cell: ({ row: w }) => /* @__PURE__ */ u.jsx(gx, { value: w.original.runtimeState, t: f }) },
    { header: f.text("nodeHeartbeat"), accessorKey: "nodeState", cell: ({ row: w }) => /* @__PURE__ */ u.jsx(TT, { value: w.original.nodeState, t: f }) },
    { header: f.text("connectionPath"), accessorKey: "readiness", cell: ({ row: w }) => /* @__PURE__ */ u.jsx(AT, { value: w.original.readiness, t: f }) },
    { header: f.text("updated"), accessorKey: "updatedAtMilliseconds", cell: ({ row: w }) => f.dateTime(w.original.updatedAtMilliseconds) },
    { id: "open", header: "", cell: ({ row: w }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": f.text("openDetails", { id: w.original.runtimeId }), onClick: (E) => {
      E.stopPropagation(), d(w.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 16 }) }) }
  ], [d, f]), g = $a({ data: ((b = n.value) == null ? void 0 : b.items) ?? [], columns: p, getCoreRowModel: Ya(), manualPagination: !0, manualSorting: !0, rowCount: ((y = n.value) == null ? void 0 : y.total) ?? 0 }), h = ((x = n.value) == null ? void 0 : x.total) ?? 0, v = Math.max(1, Math.ceil(h / l.pageSize));
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-table-region", children: [
    n.error && n.value ? /* @__PURE__ */ u.jsxs("div", { className: "pc-stale", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: o, children: f.text("retry") })
    ] }) : null,
    /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table", children: [
      /* @__PURE__ */ u.jsx("thead", { children: g.getHeaderGroups().map((w) => /* @__PURE__ */ u.jsx("tr", { children: w.headers.map((E) => /* @__PURE__ */ u.jsx("th", { children: Rn(E.column.columnDef.header, E.getContext()) }, E.id)) }, w.id)) }),
      /* @__PURE__ */ u.jsxs("tbody", { children: [
        n.loading && !n.value ? /* @__PURE__ */ u.jsx(Lf, { columns: 8, text: f.text("loadingInfrastructure") }) : null,
        n.error && !n.value ? /* @__PURE__ */ u.jsx(Lf, { columns: 8, text: IT(n.error, f), action: f.text("retry"), onAction: o }) : null,
        !n.loading && !n.error && ((C = n.value) == null ? void 0 : C.items.length) === 0 ? /* @__PURE__ */ u.jsx(Lf, { columns: 8, text: f.text("emptyInfrastructure") }) : null,
        g.getRowModel().rows.map((w) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => d(w.original), onKeyDown: (E) => {
          (E.key === "Enter" || E.key === " ") && (E.preventDefault(), d(w.original));
        }, children: w.getVisibleCells().map((E) => /* @__PURE__ */ u.jsx("td", { children: Rn(E.column.columnDef.cell, E.getContext()) }, E.id)) }, w.id))
      ] })
    ] }) }),
    /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: (R = n.value) == null ? void 0 : R.items.map((w) => /* @__PURE__ */ u.jsxs(ae, { variant: "ghost", onClick: () => d(w), "aria-label": f.text("openDetails", { id: w.runtimeId }), children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx(gx, { value: w.runtimeState, t: f }),
        /* @__PURE__ */ u.jsx("strong", { children: w.runtimeId }),
        /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 15 })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        w.userId,
        " · ",
        f.text(w.driver)
      ] }),
      /* @__PURE__ */ u.jsxs("small", { children: [
        f.text("nodeHeartbeat"),
        ": ",
        $p(w.nodeState, f),
        " · ",
        f.text("connectionPath"),
        ": ",
        Xp(w.readiness, f)
      ] })
    ] }, w.runtimeId)) }),
    n.value ? /* @__PURE__ */ u.jsxs("footer", { className: "pc-pagination", children: [
      /* @__PURE__ */ u.jsx("span", { children: f.text("pageSummary", { start: h === 0 ? 0 : (l.page - 1) * l.pageSize + 1, end: Math.min(l.page * l.pageSize, h), total: h }) }),
      /* @__PURE__ */ u.jsxs("div", { className: "pc-pagination__controls", children: [
        /* @__PURE__ */ u.jsxs("label", { children: [
          f.text("rowsPerPage"),
          /* @__PURE__ */ u.jsxs(Pe, { value: l.pageSize, onChange: (w) => r({ ...l, page: 1, pageSize: Number(w.target.value) }), children: [
            /* @__PURE__ */ u.jsx(ie, { value: "25", children: "25" }),
            /* @__PURE__ */ u.jsx(ie, { value: "50", children: "50" }),
            /* @__PURE__ */ u.jsx(ie, { value: "100", children: "100" })
          ] })
        ] }),
        /* @__PURE__ */ u.jsx(ae, { disabled: l.page <= 1, onClick: () => r({ ...l, page: l.page - 1 }), children: f.text("previous") }),
        /* @__PURE__ */ u.jsx("span", { children: f.text("pageNumber", { page: l.page, pages: v }) }),
        /* @__PURE__ */ u.jsx(ae, { disabled: l.page >= v, onClick: () => r({ ...l, page: l.page + 1 }), children: f.text("next") })
      ] })
    ] }) : null
  ] });
}
function DT({ value: n, close: l, t: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || l();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ti, { title: r.text("infrastructureDetails"), description: r.text("infrastructureDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ u.jsx(Hf, { title: r.text("runtime"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)], [r.text("status"), r.text(n.runtimeState)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ u.jsx(Hf, { title: r.text("nodeHeartbeat"), values: [[r.text("status"), $p(n.nodeState, r)], [r.text("observed"), n.nodeLastSeenAtMilliseconds ? r.dateTime(n.nodeLastSeenAtMilliseconds) : r.text("notApplicable")]] }),
    /* @__PURE__ */ u.jsx(Hf, { title: r.text("connectionPath"), values: [[r.text("connectionMode"), OT(n.connectionMode, r)], [r.text("readiness"), Xp(n.readiness, r)], [r.text("reason"), NT(n.reason, r)]] })
  ] }) : null });
}
function gx({ value: n, t: l }) {
  const r = n === "ready" ? "success" : n === "failed" ? "danger" : n === "provisioning" || n === "stopping" ? "warning" : "neutral";
  return /* @__PURE__ */ u.jsx(Di, { tone: r, children: l.text(n) });
}
function TT({ value: n, t: l }) {
  const r = n === "online" || n === "busy" ? "success" : n === "stale" || n === "sleeping" ? "warning" : n === "offline" ? "danger" : "neutral";
  return /* @__PURE__ */ u.jsx(Di, { tone: r, children: $p(n, l) });
}
function AT({ value: n, t: l }) {
  return /* @__PURE__ */ u.jsx(Di, { tone: n === "ready" ? "success" : n === "waiting" ? "warning" : "danger", children: Xp(n, l) });
}
function $p(n, l) {
  return l.text({ not_applicable: "notApplicable", online: "nodeOnline", busy: "nodeBusy", sleeping: "nodeSleeping", offline: "nodeOffline", stale: "nodeStale", unknown: "nodeUnknown" }[n]);
}
function Xp(n, l) {
  return n === "ready" ? l.text("ready") : n === "waiting" ? l.text("waiting") : l.text("unavailable");
}
function OT(n, l) {
  return n === "runtime_gateway" ? l.text("runtimeGateway") : l.text("encryptedRelay");
}
function NT(n, l) {
  return l.text({ ready: "reasonReady", runtime_not_ready: "reasonRuntimeNotReady", gateway_not_configured: "reasonGatewayNotConfigured", node_unregistered: "reasonNodeUnregistered", node_stale: "reasonNodeStale", node_offline: "reasonNodeOffline", relay_unsupported: "reasonRelayUnsupported" }[n]);
}
function Hf({ title: n, values: l }) {
  return /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ u.jsx("h2", { children: n }),
    /* @__PURE__ */ u.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx("dt", { children: r }),
      /* @__PURE__ */ u.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function MT({ primary: n, secondary: l }) {
  return /* @__PURE__ */ u.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ u.jsx("strong", { children: n }),
    /* @__PURE__ */ u.jsx("small", { children: l })
  ] });
}
function Lf({ columns: n, text: l, action: r, onAction: o }) {
  return /* @__PURE__ */ u.jsx("tr", { children: /* @__PURE__ */ u.jsx("td", { colSpan: n, children: /* @__PURE__ */ u.jsxs("div", { className: "pc-state", children: [
    l,
    r && o ? /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: o, children: r }) : null
  ] }) }) });
}
function zT(n, l) {
  const r = l instanceof Se ? l : new Se(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function IT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("infrastructureForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("infrastructureLoadFailed");
}
function BT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const HT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", active: "true" }, LT = { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" };
function PT({ host: n }) {
  var ge, $, te;
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState("environments"), [d, f] = S.useState(HT), [p, g] = S.useState(LT), [h, v] = S.useState({ loading: !0 }), [b, y] = S.useState({ loading: !0 }), [x, C] = S.useState(""), [R, w] = S.useState(), [E, j] = S.useState(), [z, D] = S.useState(!1), [A, N] = S.useState(!1), [L, P] = S.useState(), [G, Q] = S.useState(0);
  S.useEffect(() => {
    const V = new AbortController();
    return v((Z) => ({ ...Z, loading: !0, error: void 0 })), jw(n, d, V.signal).then(
      (Z) => v({ loading: !1, value: Z }),
      (Z) => {
        V.signal.aborted || v((J) => mx(J, Z));
      }
    ), () => V.abort();
  }, [n, d, G]), S.useEffect(() => {
    const V = new AbortController();
    return y((Z) => ({ ...Z, loading: !0, error: void 0 })), Ew(n, p, V.signal).then(
      (Z) => y({ loading: !1, value: Z }),
      (Z) => {
        V.signal.aborted || y((J) => mx(J, Z));
      }
    ), () => V.abort();
  }, [n, p, G]);
  const K = x.trim().toLocaleLowerCase(l.locale), ee = (((ge = h.value) == null ? void 0 : ge.items) ?? []).filter((V) => !K || `${V.displayName} ${V.environmentId} ${V.blueprintId}`.toLocaleLowerCase(l.locale).includes(K)), oe = ((($ = b.value) == null ? void 0 : $.items) ?? []).filter((V) => !K || `${V.displayName} ${V.blueprintId} ${V.executionProfile} ${V.codingAgentProvider}`.toLocaleLowerCase(l.locale).includes(K)), fe = r === "environments" ? h : b;
  function pe(V) {
    o(V), C(""), P(void 0), w(void 0), j(void 0);
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("environmentEyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("environmentTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("environmentDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(ae, { onClick: () => Q((V) => V + 1), disabled: fe.loading, children: [
        /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("environmentBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("environmentBoundaryDescription") })
      ] })
    ] }),
    L ? /* @__PURE__ */ u.jsx("p", { className: "pc-success", role: "status", children: l.text(L === "environments" ? "environmentCreated" : "blueprintPublished") }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-tabs", role: "tablist", "aria-label": l.text("environmentTitle"), children: [
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "environments", onClick: () => pe("environments"), children: l.text("myEnvironments") }),
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "blueprints", onClick: () => pe("blueprints"), children: l.text("blueprintCatalog") })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-workspace", role: "tabpanel", children: [
      /* @__PURE__ */ u.jsx(
        UT,
        {
          tab: r,
          search: x,
          setSearch: C,
          environmentQuery: d,
          setEnvironmentQuery: f,
          blueprintQuery: p,
          setBlueprintQuery: g,
          t: l,
          canCreate: r === "environments" ? n.hasCapability(fw) : n.hasCapability(dw),
          create: () => r === "environments" ? D(!0) : N(!0)
        }
      ),
      r === "environments" ? /* @__PURE__ */ u.jsx(kT, { state: h, data: ee, t: l, retry: () => Q((V) => V + 1), select: w }) : /* @__PURE__ */ u.jsx(VT, { state: b, data: oe, t: l, retry: () => Q((V) => V + 1), select: j }),
      /* @__PURE__ */ u.jsx(FT, { tab: r, state: fe, environmentQuery: d, setEnvironmentQuery: f, blueprintQuery: p, setBlueprintQuery: g, t: l })
    ] }),
    /* @__PURE__ */ u.jsx(GT, { open: z, host: n, blueprints: ((te = b.value) == null ? void 0 : te.items) ?? [], t: l, close: () => D(!1), complete: () => {
      D(!1), P("environments"), o("environments"), Q((V) => V + 1);
    } }),
    /* @__PURE__ */ u.jsx(qT, { open: A, host: n, t: l, close: () => N(!1), complete: () => {
      N(!1), P("blueprints"), o("blueprints"), Q((V) => V + 1);
    } }),
    /* @__PURE__ */ u.jsx(YT, { value: R, t: l, close: () => w(void 0) }),
    /* @__PURE__ */ u.jsx($T, { value: E, t: l, close: () => j(void 0) })
  ] });
}
function UT({ tab: n, search: l, setSearch: r, environmentQuery: o, setEnvironmentQuery: d, blueprintQuery: f, setBlueprintQuery: p, canCreate: g, create: h, t: v }) {
  const b = n === "environments" ? o.active ?? "" : f.active ?? "";
  function y(x) {
    const C = x || void 0;
    n === "environments" ? d((R) => ({ ...R, page: 1, active: C })) : p((R) => ({ ...R, page: 1, active: C }));
  }
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar", "aria-label": v.text("environmentFilters"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid pc-filter-grid--repository", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: v.text("search") }),
        /* @__PURE__ */ u.jsx(qe, { type: "search", value: l, maxLength: 128, onChange: (x) => r(x.target.value), placeholder: v.text("environmentSearchPlaceholder") })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: v.text("status") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: b, onChange: (x) => y(x.target.value), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: v.text("allStatuses") }),
          /* @__PURE__ */ u.jsx(ie, { value: "true", children: v.text("enabled") }),
          /* @__PURE__ */ u.jsx(ie, { value: "false", children: v.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n === "environments" ? o.sort : f.sort, onChange: (x) => n === "environments" ? d((C) => ({ ...C, page: 1, sort: x.target.value })) : p((C) => ({ ...C, page: 1, sort: x.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ u.jsx(ie, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ u.jsx(ie, { value: "display_name", children: v.text("displayName") }),
          n === "environments" ? /* @__PURE__ */ u.jsx(ie, { value: "environment_id", children: v.text("environmentId") }) : /* @__PURE__ */ u.jsx(ie, { value: "blueprint_id", children: v.text("blueprintId") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n === "environments" ? o.direction : f.direction, onChange: (x) => n === "environments" ? d((C) => ({ ...C, page: 1, direction: x.target.value })) : p((C) => ({ ...C, page: 1, direction: x.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ u.jsx(ie, { value: "asc", children: v.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ u.jsx("span", { className: "pc-form-note", children: v.text("currentPageSearch") }),
      g ? /* @__PURE__ */ u.jsxs(ae, { type: "button", variant: "primary", onClick: h, children: [
        /* @__PURE__ */ u.jsx(pc, { "aria-hidden": "true", size: 15 }),
        v.text(n === "environments" ? "createEnvironment" : "publishBlueprint")
      ] }) : null
    ] })
  ] });
}
function kT({ state: n, data: l, t: r, retry: o, select: d }) {
  const f = S.useMemo(() => [
    { id: "environment", header: r.text("environment"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(lc, { primary: p.original.displayName, secondary: p.original.environmentId }) },
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: p }) => /* @__PURE__ */ u.jsxs("code", { children: [
      p.original.blueprintId,
      "@",
      p.original.blueprintVersion
    ] }) },
    { id: "owner", header: r.text("owner"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx("code", { children: p.original.ownerUserId }) },
    { id: "status", header: r.text("status"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(uc, { active: p.original.active, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(p.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(p.original.updatedAtMilliseconds) }) },
    { id: "open", header: r.text("details"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": r.text("openDetails", { id: p.original.environmentId }), onClick: (g) => {
      g.stopPropagation(), d(p.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [d, r]);
  return /* @__PURE__ */ u.jsx(Y0, { state: n, data: l, columns: f, t: r, retry: o, empty: r.text("emptyEnvironments"), loading: r.text("loadingEnvironments"), rowId: (p) => p.environmentId, select: d, mobile: (p) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(uc, { active: p.active, t: r }),
      /* @__PURE__ */ u.jsx("strong", { children: p.displayName }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      p.blueprintId,
      "@",
      p.blueprintVersion
    ] }),
    /* @__PURE__ */ u.jsx("small", { children: r.dateTime(p.updatedAtMilliseconds) })
  ] }) });
}
function VT({ state: n, data: l, t: r, retry: o, select: d }) {
  const f = S.useMemo(() => [
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(lc, { primary: p.original.displayName, secondary: `${p.original.blueprintId}@${p.original.version}` }) },
    { id: "repository", header: r.text("repositoryBindingId"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx("code", { children: p.original.repositoryBindingId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(lc, { primary: p.original.executionProfile, secondary: r.bytes(p.original.workspaceDiskBytes) }) },
    { id: "agent", header: r.text("codingAgent"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(lc, { primary: p.original.codingAgentProvider, secondary: r.text(p.original.codingAgentMode) }) },
    { id: "status", header: r.text("status"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(uc, { active: p.original.active, t: r }) },
    { id: "open", header: r.text("details"), cell: ({ row: p }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": r.text("openDetails", { id: p.original.blueprintId }), onClick: (g) => {
      g.stopPropagation(), d(p.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [d, r]);
  return /* @__PURE__ */ u.jsx(Y0, { state: n, data: l, columns: f, t: r, retry: o, empty: r.text("emptyBlueprints"), loading: r.text("loadingBlueprints"), rowId: (p) => `${p.blueprintId}:${p.version}`, select: d, mobile: (p) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(uc, { active: p.active, t: r }),
      /* @__PURE__ */ u.jsx("strong", { children: p.displayName }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      p.executionProfile,
      " · ",
      p.codingAgentProvider
    ] }),
    /* @__PURE__ */ u.jsxs("small", { children: [
      p.blueprintId,
      "@",
      p.version
    ] })
  ] }) });
}
function Y0({ state: n, data: l, columns: r, t: o, retry: d, empty: f, loading: p, rowId: g, select: h, mobile: v }) {
  const b = $a({ data: l, columns: r, getCoreRowModel: Ya() });
  return n.loading && !n.value ? /* @__PURE__ */ u.jsx("div", { className: "pc-state", "aria-live": "polite", children: p }) : n.error && !n.value ? /* @__PURE__ */ u.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ u.jsx("strong", { children: XT(n.error, o) }),
    /* @__PURE__ */ u.jsx(ae, { onClick: d, children: o.text("retry") })
  ] }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    n.error ? /* @__PURE__ */ u.jsx("p", { className: "pc-stale", role: "status", children: o.text("stale") }) : null,
    l.length === 0 ? /* @__PURE__ */ u.jsx("div", { className: "pc-state", children: f }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ u.jsx("thead", { children: b.getHeaderGroups().map((y) => /* @__PURE__ */ u.jsx("tr", { children: y.headers.map((x) => /* @__PURE__ */ u.jsx("th", { children: Rn(x.column.columnDef.header, x.getContext()) }, x.id)) }, y.id)) }),
        /* @__PURE__ */ u.jsx("tbody", { children: b.getRowModel().rows.map((y) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => h(y.original), onKeyDown: (x) => {
          x.key === "Enter" && h(y.original);
        }, children: y.getVisibleCells().map((x) => /* @__PURE__ */ u.jsx("td", { children: Rn(x.column.columnDef.cell, x.getContext()) }, x.id)) }, g(y.original))) })
      ] }) }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: l.map((y) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", type: "button", onClick: () => h(y), children: v(y) }, g(y))) })
    ] })
  ] });
}
function FT({ tab: n, state: l, environmentQuery: r, setEnvironmentQuery: o, blueprintQuery: d, setBlueprintQuery: f, t: p }) {
  var C;
  const g = n === "environments" ? r : d, h = ((C = l.value) == null ? void 0 : C.total) ?? 0, v = Math.max(1, Math.ceil(h / g.pageSize)), b = h === 0 ? 0 : (g.page - 1) * g.pageSize + 1, y = Math.min(h, g.page * g.pageSize);
  function x(R) {
    n === "environments" ? o((w) => ({ ...w, page: R })) : f((w) => ({ ...w, page: R }));
  }
  return /* @__PURE__ */ u.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ u.jsx("span", { children: p.text("pageSummary", { start: p.number(b), end: p.number(y), total: p.number(h) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ u.jsx(ae, { disabled: g.page <= 1 || l.loading, onClick: () => x(g.page - 1), children: p.text("previous") }),
      /* @__PURE__ */ u.jsx("span", { children: p.text("pageNumber", { page: g.page, pages: v }) }),
      /* @__PURE__ */ u.jsx(ae, { disabled: g.page >= v || l.loading, onClick: () => x(g.page + 1), children: p.text("next") })
    ] })
  ] });
}
function GT({ open: n, host: l, blueprints: r, t: o, close: d, complete: f }) {
  const p = r.filter((E) => E.active), [g, h] = S.useState({ environmentId: "", displayName: "", blueprintKey: "" }), [v, b] = S.useState(!1), [y, x] = S.useState(), C = p.find((E) => `${E.blueprintId}:${E.version}` === g.blueprintKey);
  function R() {
    v || (h({ environmentId: "", displayName: "", blueprintKey: "" }), x(void 0), d());
  }
  async function w(E) {
    if (E.preventDefault(), !!C) {
      b(!0), x(void 0);
      try {
        await Nw(l, { environmentId: g.environmentId, displayName: g.displayName, blueprintId: C.blueprintId, blueprintVersion: C.version }, Gx("environment")), f();
      } catch (j) {
        x(j instanceof Se ? j : new Se(503, "request_failed"));
      } finally {
        b(!1);
      }
    }
  }
  return /* @__PURE__ */ u.jsx(Kt, { open: n, onOpenChange: (E) => {
    E || R();
  }, children: /* @__PURE__ */ u.jsx(fo, { title: o.text("createEnvironmentTitle"), description: o.text("createEnvironmentDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pc-repository-form", onSubmit: w, children: [
    /* @__PURE__ */ u.jsx(Xe, { label: o.text("environmentId"), help: o.text("stableIdHelp"), htmlFor: "pc-environment-id", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-environment-id", required: !0, maxLength: 191, autoComplete: "off", value: g.environmentId, onChange: (E) => h({ ...g, environmentId: E.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: o.text("displayName"), htmlFor: "pc-environment-name", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-environment-name", required: !0, maxLength: 128, autoComplete: "off", value: g.displayName, onChange: (E) => h({ ...g, displayName: E.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: o.text("blueprint"), help: o.text("blueprintSelectionHelp"), htmlFor: "pc-environment-blueprint", children: /* @__PURE__ */ u.jsxs(Pe, { id: "pc-environment-blueprint", required: !0, value: g.blueprintKey, onChange: (E) => h({ ...g, blueprintKey: E.target.value }), children: [
      /* @__PURE__ */ u.jsx(ie, { value: "", children: o.text("selectBlueprint") }),
      p.map((E) => /* @__PURE__ */ u.jsxs(ie, { value: `${E.blueprintId}:${E.version}`, children: [
        E.displayName,
        " · ",
        E.blueprintId,
        "@",
        E.version
      ] }, `${E.blueprintId}:${E.version}`))
    ] }) }),
    C ? /* @__PURE__ */ u.jsxs("div", { className: "pc-form-summary", children: [
      /* @__PURE__ */ u.jsx("strong", { children: C.executionProfile }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        C.repositoryBindingId,
        " · ",
        C.codingAgentProvider,
        " · ",
        o.bytes(C.workspaceDiskBytes)
      ] })
    ] }) : null,
    p.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", children: o.text("noActiveBlueprint") }) : null,
    y ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: $0(y, o) }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", onClick: R, disabled: v, children: o.text("cancel") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", disabled: v || !C, children: o.text(v ? "savingEnvironment" : "createEnvironment") })
    ] })
  ] }) }) });
}
function qT({ open: n, host: l, t: r, close: o, complete: d }) {
  const f = { blueprintId: "", version: 1, displayName: "", repositoryBindingId: "", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve", requestedModelId: "" }, [p, g] = S.useState(f), [h, v] = S.useState(!1), [b, y] = S.useState();
  function x() {
    h || (g(f), y(void 0), o());
  }
  async function C(R) {
    R.preventDefault(), v(!0), y(void 0);
    try {
      await Ow(l, { ...p, workspaceDiskBytes: p.workspaceDiskGiB * 1024 ** 3 }, Gx("blueprint")), d();
    } catch (w) {
      y(w instanceof Se ? w : new Se(503, "request_failed"));
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ u.jsx(Kt, { open: n, onOpenChange: (R) => {
    R || x();
  }, children: /* @__PURE__ */ u.jsx(fo, { title: r.text("publishBlueprintTitle"), description: r.text("publishBlueprintDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pc-repository-form", onSubmit: C, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ u.jsx("h2", { children: r.text("blueprintIdentity") }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("blueprintId"), help: r.text("stableIdHelp"), htmlFor: "pc-blueprint-id", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-id", required: !0, maxLength: 191, autoComplete: "off", value: p.blueprintId, onChange: (R) => g({ ...p, blueprintId: R.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("version"), help: r.text("immutableVersionHelp"), htmlFor: "pc-blueprint-version", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-version", required: !0, type: "number", min: "1", step: "1", value: p.version, onChange: (R) => g({ ...p, version: Number(R.target.value) }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("displayName"), htmlFor: "pc-blueprint-name", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-name", required: !0, maxLength: 128, value: p.displayName, onChange: (R) => g({ ...p, displayName: R.target.value }) }) })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ u.jsx("h2", { children: r.text("repositoryAndRuntime") }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("repositoryBindingId"), htmlFor: "pc-blueprint-binding", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-binding", required: !0, maxLength: 191, value: p.repositoryBindingId, onChange: (R) => g({ ...p, repositoryBindingId: R.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("executionProfile"), htmlFor: "pc-blueprint-profile", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-profile", required: !0, maxLength: 191, value: p.executionProfile, onChange: (R) => g({ ...p, executionProfile: R.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("workspaceDiskGiB"), htmlFor: "pc-blueprint-disk", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-disk", required: !0, type: "number", min: "1", step: "1", value: p.workspaceDiskGiB, onChange: (R) => g({ ...p, workspaceDiskGiB: Number(R.target.value) }) }) })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ u.jsx("h2", { children: r.text("codingAgent") }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("provider"), htmlFor: "pc-blueprint-provider", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-provider", required: !0, maxLength: 128, value: p.codingAgentProvider, onChange: (R) => g({ ...p, codingAgentProvider: R.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("mode"), htmlFor: "pc-blueprint-mode", children: /* @__PURE__ */ u.jsxs(Pe, { id: "pc-blueprint-mode", value: p.codingAgentMode, onChange: (R) => g({ ...p, codingAgentMode: R.target.value }), children: [
        /* @__PURE__ */ u.jsx(ie, { value: "auto", children: r.text("auto") }),
        /* @__PURE__ */ u.jsx(ie, { value: "approve", children: r.text("approve") }),
        /* @__PURE__ */ u.jsx(ie, { value: "smart_approve", children: r.text("smart_approve") })
      ] }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("requestedModelId"), help: r.text("modelLabelHelp"), htmlFor: "pc-blueprint-model", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-blueprint-model", maxLength: 256, value: p.requestedModelId, onChange: (R) => g({ ...p, requestedModelId: R.target.value }) }) })
    ] }),
    /* @__PURE__ */ u.jsx("p", { className: "pc-form-note", children: r.text("immutableBlueprintWarning") }),
    b ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: $0(b, r) }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", onClick: x, disabled: h, children: r.text("cancel") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", disabled: h, children: r.text(h ? "savingEnvironment" : "publishBlueprint") })
    ] })
  ] }) }) });
}
function YT({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsx(Ti, { title: l.text("environmentDetails"), description: l.text("environmentDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(X0, { title: l.text("environmentFacts"), values: [[l.text("displayName"), n.displayName], [l.text("environmentId"), n.environmentId], [l.text("owner"), n.ownerUserId], [l.text("blueprint"), `${n.blueprintId}@${n.blueprintVersion}`], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function $T({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsx(Ti, { title: l.text("blueprintDetails"), description: l.text("blueprintDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(X0, { title: l.text("blueprintFacts"), values: [[l.text("displayName"), n.displayName], [l.text("blueprint"), `${n.blueprintId}@${n.version}`], [l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("executionProfile"), n.executionProfile], [l.text("workspaceDisk"), l.bytes(n.workspaceDiskBytes)], [l.text("codingAgent"), `${n.codingAgentProvider} · ${l.text(n.codingAgentMode)}`], [l.text("requestedModelId"), n.requestedModelId || l.text("notSpecified")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)]] }) }) : null });
}
function mx(n, l) {
  return { ...n, loading: !1, error: l instanceof Se ? l : new Se(503, "request_failed") };
}
function XT(n, l) {
  return n.status === 403 ? l.text("environmentForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("environmentLoadFailed");
}
function $0(n, l) {
  return n.status === 403 ? l.text("environmentManageForbidden") : n.status === 409 ? l.text("environmentConflict") : n.status === 400 ? l.text("environmentInvalid") : l.text("environmentMutationFailed");
}
function X0({ title: n, values: l }) {
  return /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ u.jsx("h2", { children: n }),
    /* @__PURE__ */ u.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx("dt", { children: r }),
      /* @__PURE__ */ u.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function lc({ primary: n, secondary: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ u.jsx("strong", { children: n }),
    /* @__PURE__ */ u.jsx("small", { children: l })
  ] });
}
function uc({ active: n, t: l }) {
  return /* @__PURE__ */ u.jsx(Di, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
const QT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" }, ZT = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" }, hx = { provider: "", active: "" }, vx = { connectionId: "", access: "", active: "" };
function KT({ host: n }) {
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState("connections"), [d, f] = S.useState(QT), [p, g] = S.useState(ZT), [h, v] = S.useState(hx), [b, y] = S.useState(vx), [x, C] = S.useState({ loading: !0 }), [R, w] = S.useState({ loading: !1 }), [E, j] = S.useState(), [z, D] = S.useState(), [A, N] = S.useState(!1), [L, P] = S.useState(!1), [G, Q] = S.useState(), [K, ee] = S.useState(0);
  S.useEffect(() => {
    const V = new AbortController();
    return r === "connections" ? (C((Z) => ({ ...Z, loading: !0, error: void 0 })), ww(n, d, V.signal).then(
      (Z) => C({ loading: !1, value: Z }),
      (Z) => {
        V.signal.aborted || C((J) => xx(J, Z));
      }
    )) : (w((Z) => ({ ...Z, loading: !0, error: void 0 })), Rw(n, p, V.signal).then(
      (Z) => w({ loading: !1, value: Z }),
      (Z) => {
        V.signal.aborted || w((J) => xx(J, Z));
      }
    )), () => V.abort();
  }, [n, r, d, p, K]);
  const oe = n.hasCapability(sw), fe = n.hasCapability(cw), pe = r === "connections" ? x : R;
  function ge(V) {
    o(V), Q(void 0), j(void 0), D(void 0);
  }
  function $(V) {
    V.preventDefault(), f((Z) => ({
      ...Z,
      page: 1,
      ...h.provider ? { provider: h.provider } : { provider: void 0 },
      ...h.active ? { active: h.active } : { active: void 0 }
    }));
  }
  function te(V) {
    V.preventDefault();
    const Z = b.connectionId.trim();
    Z && !W0(Z) || g((J) => ({
      ...J,
      page: 1,
      ...Z ? { connectionId: Z } : { connectionId: void 0 },
      ...b.access ? { access: b.access } : { access: void 0 },
      ...b.active ? { active: b.active } : { active: void 0 }
    }));
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("repositoryEyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("repositoryTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("repositoryDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(ae, { onClick: () => ee((V) => V + 1), disabled: pe.loading, children: [
        /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("repositoryBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("repositoryBoundaryDescription") })
      ] })
    ] }),
    G ? /* @__PURE__ */ u.jsx("p", { className: "pc-success", role: "status", children: l.text(G === "connection" ? "connectionCreated" : "bindingCreated") }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-tabs", role: "tablist", "aria-label": l.text("repositoryTitle"), children: [
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "connections", onClick: () => ge("connections"), children: l.text("connections") }),
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", role: "tab", "aria-selected": r === "bindings", onClick: () => ge("bindings"), children: l.text("bindings") })
    ] }),
    /* @__PURE__ */ u.jsx("section", { className: "pc-workspace", role: "tabpanel", children: r === "connections" ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx(JT, { draft: h, setDraft: v, query: d, setQuery: f, apply: $, clear: () => {
        v(hx), f((V) => ({ ...V, page: 1, provider: void 0, active: void 0 }));
      }, canCreate: oe, create: () => N(!0), t: l }),
      /* @__PURE__ */ u.jsx(eA, { state: x, t: l, retry: () => ee((V) => V + 1), select: j }),
      /* @__PURE__ */ u.jsx(yx, { state: x, query: d, setQuery: f, t: l })
    ] }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx(WT, { draft: b, setDraft: y, query: p, setQuery: g, apply: te, clear: () => {
        y(vx), g((V) => ({ ...V, page: 1, connectionId: void 0, access: void 0, active: void 0 }));
      }, canCreate: fe, create: () => P(!0), t: l }),
      /* @__PURE__ */ u.jsx(tA, { state: R, t: l, retry: () => ee((V) => V + 1), select: D }),
      /* @__PURE__ */ u.jsx(yx, { state: R, query: p, setQuery: g, t: l })
    ] }) }),
    /* @__PURE__ */ u.jsx(nA, { open: A, host: n, t: l, close: () => N(!1), complete: () => {
      N(!1), Q("connection"), o("connections"), f((V) => ({ ...V, page: 1 })), ee((V) => V + 1);
    } }),
    /* @__PURE__ */ u.jsx(iA, { open: L, host: n, t: l, close: () => P(!1), complete: () => {
      P(!1), Q("binding"), o("bindings"), g((V) => ({ ...V, page: 1 })), ee((V) => V + 1);
    } }),
    /* @__PURE__ */ u.jsx(lA, { value: E, t: l, close: () => j(void 0) }),
    /* @__PURE__ */ u.jsx(aA, { value: z, t: l, close: () => D(void 0) })
  ] });
}
function JT({ draft: n, setDraft: l, query: r, setQuery: o, apply: d, clear: f, canCreate: p, create: g, t: h }) {
  return /* @__PURE__ */ u.jsxs("form", { className: "pc-toolbar", onSubmit: d, "aria-label": h.text("connectionFilters"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid pc-filter-grid--repository", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("provider") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n.provider, onChange: (v) => l({ ...n, provider: v.target.value }), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allProviders") }),
          ["github", "gitlab", "gitea", "public"].map((v) => /* @__PURE__ */ u.jsx(ie, { value: v, children: h.text(v) }, v))
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("status") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n.active, onChange: (v) => l({ ...n, active: v.target.value }), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allStatuses") }),
          /* @__PURE__ */ u.jsx(ie, { value: "true", children: h.text("enabled") }),
          /* @__PURE__ */ u.jsx(ie, { value: "false", children: h.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.sort, onChange: (v) => o((b) => ({ ...b, page: 1, sort: v.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ u.jsx(ie, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ u.jsx(ie, { value: "connection_id", children: h.text("connectionId") }),
          /* @__PURE__ */ u.jsx(ie, { value: "provider", children: h.text("provider") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.direction, onChange: (v) => o((b) => ({ ...b, page: 1, direction: v.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ u.jsx(ie, { value: "asc", children: h.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "pc-toolbar__controls", children: /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", variant: "ghost", onClick: f, children: h.text("clearFilters") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", children: h.text("applyFilters") }),
      p ? /* @__PURE__ */ u.jsxs(ae, { type: "button", variant: "primary", onClick: g, children: [
        /* @__PURE__ */ u.jsx(pc, { "aria-hidden": "true", size: 15 }),
        h.text("newConnection")
      ] }) : null
    ] }) })
  ] });
}
function WT({ draft: n, setDraft: l, query: r, setQuery: o, apply: d, clear: f, canCreate: p, create: g, t: h }) {
  const v = !!n.connectionId.trim() && !W0(n.connectionId.trim());
  return /* @__PURE__ */ u.jsxs("form", { className: "pc-toolbar", onSubmit: d, "aria-label": h.text("bindingFilters"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("connectionId") }),
        /* @__PURE__ */ u.jsx(qe, { value: n.connectionId, maxLength: 191, "aria-invalid": v || void 0, onChange: (b) => l({ ...n, connectionId: b.target.value }), placeholder: h.text("exactConnectionId") })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("access") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n.access, onChange: (b) => l({ ...n, access: b.target.value }), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allAccessModes") }),
          /* @__PURE__ */ u.jsx(ie, { value: "read_only", children: h.text("read_only") }),
          /* @__PURE__ */ u.jsx(ie, { value: "read_write", children: h.text("read_write") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("status") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: n.active, onChange: (b) => l({ ...n, active: b.target.value }), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "", children: h.text("allStatuses") }),
          /* @__PURE__ */ u.jsx(ie, { value: "true", children: h.text("enabled") }),
          /* @__PURE__ */ u.jsx(ie, { value: "false", children: h.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.sort, onChange: (b) => o((y) => ({ ...y, page: 1, sort: b.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ u.jsx(ie, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ u.jsx(ie, { value: "repository_path", children: h.text("repositoryPath") }),
          /* @__PURE__ */ u.jsx(ie, { value: "access", children: h.text("access") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: r.direction, onChange: (b) => o((y) => ({ ...y, page: 1, direction: b.target.value })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ u.jsx(ie, { value: "asc", children: h.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ u.jsx(ae, { type: "button", variant: "ghost", onClick: f, children: h.text("clearFilters") }),
        /* @__PURE__ */ u.jsx(ae, { type: "submit", disabled: v, children: h.text("applyFilters") }),
        p ? /* @__PURE__ */ u.jsxs(ae, { type: "button", variant: "primary", onClick: g, children: [
          /* @__PURE__ */ u.jsx(pc, { "aria-hidden": "true", size: 15 }),
          h.text("newBinding")
        ] }) : null
      ] })
    ] }),
    v ? /* @__PURE__ */ u.jsx("p", { className: "pc-filter-error", role: "alert", children: h.text("invalidFilter") }) : null
  ] });
}
function eA({ state: n, t: l, retry: r, select: o }) {
  const d = S.useMemo(() => [
    { id: "connection", header: l.text("connectionId"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(K0, { primary: f.original.connectionId, secondary: f.original.revision }) },
    { id: "provider", header: l.text("provider"), cell: ({ row: f }) => l.text(f.original.provider) },
    { id: "origin", header: l.text("upstreamOrigin"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx("code", { children: f.original.upstreamOrigin }) },
    { id: "credential", header: l.text("credentialState"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(Di, { tone: f.original.credentialConfigured ? "success" : "neutral", children: l.text(f.original.credentialConfigured ? "credentialConfigured" : "noCredential") }) },
    { id: "status", header: l.text("status"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(dc, { active: f.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(f.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(f.original.updatedAtMilliseconds) }) },
    { id: "open", header: l.text("details"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": l.text("openDetails", { id: f.original.connectionId }), onClick: (p) => {
      p.stopPropagation(), o(f.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [o, l]);
  return /* @__PURE__ */ u.jsx(Q0, { state: n, columns: d, t: l, retry: r, empty: l.text("emptyConnections"), loading: l.text("loadingConnections"), rowId: (f) => f.connectionId, select: o, mobile: (f) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(dc, { active: f.active, t: l }),
      /* @__PURE__ */ u.jsx("strong", { children: f.connectionId }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      l.text(f.provider),
      " · ",
      f.upstreamOrigin
    ] }),
    /* @__PURE__ */ u.jsx("small", { children: l.dateTime(f.updatedAtMilliseconds) })
  ] }) });
}
function tA({ state: n, t: l, retry: r, select: o }) {
  const d = S.useMemo(() => [
    { id: "repository", header: l.text("repositoryPath"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(K0, { primary: f.original.repositoryPath, secondary: f.original.repositoryBindingId }) },
    { id: "connection", header: l.text("connectionId"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx("code", { children: f.original.connectionId }) },
    { id: "branch", header: l.text("defaultBranch"), cell: ({ row: f }) => f.original.defaultBranch || l.text("notSpecified") },
    { id: "access", header: l.text("access"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(Di, { tone: f.original.access === "read_write" ? "warning" : "neutral", children: l.text(f.original.access) }) },
    { id: "status", header: l.text("status"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(dc, { active: f.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(f.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(f.original.updatedAtMilliseconds) }) },
    { id: "open", header: l.text("details"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": l.text("openDetails", { id: f.original.repositoryBindingId }), onClick: (p) => {
      p.stopPropagation(), o(f.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [o, l]);
  return /* @__PURE__ */ u.jsx(Q0, { state: n, columns: d, t: l, retry: r, empty: l.text("emptyBindings"), loading: l.text("loadingBindings"), rowId: (f) => f.repositoryBindingId, select: o, mobile: (f) => /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(dc, { active: f.active, t: l }),
      /* @__PURE__ */ u.jsx("strong", { children: f.repositoryPath }),
      /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ u.jsxs("span", { children: [
      f.connectionId,
      " · ",
      l.text(f.access)
    ] }),
    /* @__PURE__ */ u.jsx("small", { children: l.dateTime(f.updatedAtMilliseconds) })
  ] }) });
}
function Q0({ state: n, columns: l, t: r, retry: o, empty: d, loading: f, rowId: p, select: g, mobile: h }) {
  var x, C;
  const v = ((x = n.value) == null ? void 0 : x.items) ?? [], b = $a({ data: v, columns: l, getCoreRowModel: Ya() }), y = n.error && !n.value;
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-table-region", "aria-busy": n.loading, children: [
    n.error && n.value ? /* @__PURE__ */ u.jsxs("div", { className: "pc-stale", role: "status", children: [
      r.text("stale"),
      " ",
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: o, children: r.text("retry") })
    ] }) : null,
    /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table", children: [
      /* @__PURE__ */ u.jsx("thead", { children: b.getHeaderGroups().map((R) => /* @__PURE__ */ u.jsx("tr", { children: R.headers.map((w) => /* @__PURE__ */ u.jsx("th", { children: Rn(w.column.columnDef.header, w.getContext()) }, w.id)) }, R.id)) }),
      /* @__PURE__ */ u.jsxs("tbody", { children: [
        n.loading && !n.value ? /* @__PURE__ */ u.jsx(Pf, { columns: l.length, text: f }) : null,
        y ? /* @__PURE__ */ u.jsx(Pf, { columns: l.length, text: rA(n.error, r), action: ((C = n.error) == null ? void 0 : C.status) === 403 ? void 0 : r.text("retry"), onAction: o }) : null,
        !n.loading && !n.error && v.length === 0 ? /* @__PURE__ */ u.jsx(Pf, { columns: l.length, text: d }) : null,
        b.getRowModel().rows.map((R) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => g(R.original), onKeyDown: (w) => {
          (w.key === "Enter" || w.key === " ") && (w.preventDefault(), g(R.original));
        }, children: R.getVisibleCells().map((w) => /* @__PURE__ */ u.jsx("td", { children: Rn(w.column.columnDef.cell, w.getContext()) }, w.id)) }, p(R.original)))
      ] })
    ] }) }),
    /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: !n.loading && !y && v.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pc-state", children: d }) : v.map((R) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: () => g(R), children: h(R) }, p(R))) })
  ] });
}
function yx({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const d = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(d / l.pageSize)), p = d === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(d, l.page * l.pageSize);
  return /* @__PURE__ */ u.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ u.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(d) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ u.jsxs(Pe, { value: l.pageSize, onChange: (v) => r((b) => ({ ...b, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ u.jsx(ie, { value: "25", children: "25" }),
          /* @__PURE__ */ u.jsx(ie, { value: "50", children: "50" }),
          /* @__PURE__ */ u.jsx(ie, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ u.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function nA({ open: n, host: l, t: r, close: o, complete: d }) {
  const [f, p] = S.useState({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), [g, h] = S.useState(!1), [v, b] = S.useState();
  function y() {
    p({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 });
  }
  function x() {
    g || (y(), b(void 0), o());
  }
  function C(w) {
    w || x();
  }
  async function R(w) {
    w.preventDefault(), h(!0), b(void 0);
    try {
      await Tw(l, f, qx("connection")), y(), d();
    } catch (E) {
      b(E instanceof Se ? E : new Se(503, "request_failed"));
    } finally {
      h(!1);
    }
  }
  return /* @__PURE__ */ u.jsx(Kt, { open: n, onOpenChange: C, children: /* @__PURE__ */ u.jsx(fo, { title: r.text("newConnectionTitle"), description: r.text("newConnectionDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pc-repository-form", onSubmit: R, children: [
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("connectionId"), help: r.text("connectionIdHelp"), htmlFor: "pc-new-connection-id", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-new-connection-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.connectionId, onChange: (w) => p({ ...f, connectionId: w.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("provider"), htmlFor: "pc-new-provider", children: /* @__PURE__ */ u.jsx(Pe, { id: "pc-new-provider", value: f.provider, onChange: (w) => {
      const E = w.target.value;
      p({ ...f, provider: E, ...E === "public" ? { credentialSecretId: "", credentialGrantId: "" } : {} });
    }, children: ["github", "gitlab", "gitea", "public"].map((w) => /* @__PURE__ */ u.jsx(ie, { value: w, children: r.text(w) }, w)) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("upstreamOrigin"), help: r.text("upstreamOriginHelp"), htmlFor: "pc-new-origin", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-new-origin", required: !0, type: "url", maxLength: 1024, autoComplete: "off", spellCheck: !1, value: f.upstreamOrigin, onChange: (w) => p({ ...f, upstreamOrigin: w.target.value }) }) }),
    f.provider !== "public" ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("credentialSecretId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-secret", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-new-secret", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.credentialSecretId, onChange: (w) => p({ ...f, credentialSecretId: w.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Xe, { label: r.text("credentialGrantId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-grant", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-new-grant", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.credentialGrantId, onChange: (w) => p({ ...f, credentialGrantId: w.target.value }) }) })
    ] }) : /* @__PURE__ */ u.jsx("p", { className: "pc-form-note", children: r.text("publicConnectionHelp") }),
    /* @__PURE__ */ u.jsxs("label", { className: "pc-checkbox", children: [
      /* @__PURE__ */ u.jsx(F0, { checked: f.active, onCheckedChange: (w) => p({ ...f, active: w }) }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: r.text("enableConnection") }),
        /* @__PURE__ */ u.jsx("small", { children: r.text("enableConnectionHelp") })
      ] })
    ] }),
    v ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: J0(v, r) }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", onClick: x, disabled: g, children: r.text("cancel") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", disabled: g, children: r.text(g ? "savingRepository" : "createConnection") })
    ] })
  ] }) }) });
}
function iA({ open: n, host: l, t: r, close: o, complete: d }) {
  const [f, p] = S.useState({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 }), [g, h] = S.useState(!1), [v, b] = S.useState();
  function y() {
    p({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 });
  }
  function x() {
    g || (y(), b(void 0), o());
  }
  function C(w) {
    w || x();
  }
  async function R(w) {
    w.preventDefault(), h(!0), b(void 0);
    try {
      await Aw(l, f, qx("binding")), y(), d();
    } catch (E) {
      b(E instanceof Se ? E : new Se(503, "request_failed"));
    } finally {
      h(!1);
    }
  }
  return /* @__PURE__ */ u.jsx(Kt, { open: n, onOpenChange: C, children: /* @__PURE__ */ u.jsx(fo, { title: r.text("newBindingTitle"), description: r.text("newBindingDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pc-repository-form", onSubmit: R, children: [
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("repositoryBindingId"), help: r.text("bindingIdHelp"), htmlFor: "pc-new-binding-id", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-new-binding-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.repositoryBindingId, onChange: (w) => p({ ...f, repositoryBindingId: w.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("connectionId"), help: r.text("bindingConnectionHelp"), htmlFor: "pc-binding-connection", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-binding-connection", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: f.connectionId, onChange: (w) => p({ ...f, connectionId: w.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("repositoryPath"), help: r.text("repositoryPathHelp"), htmlFor: "pc-repository-path", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-repository-path", required: !0, maxLength: 512, autoComplete: "off", spellCheck: !1, placeholder: r.text("repositoryPathPlaceholder"), value: f.repositoryPath, onChange: (w) => p({ ...f, repositoryPath: w.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("defaultBranch"), help: r.text("defaultBranchHelp"), htmlFor: "pc-default-branch", children: /* @__PURE__ */ u.jsx(qe, { id: "pc-default-branch", maxLength: 255, autoComplete: "off", spellCheck: !1, value: f.defaultBranch, onChange: (w) => p({ ...f, defaultBranch: w.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("access"), help: r.text("accessHelp"), htmlFor: "pc-binding-access", children: /* @__PURE__ */ u.jsxs(Pe, { id: "pc-binding-access", value: f.access, onChange: (w) => p({ ...f, access: w.target.value }), children: [
      /* @__PURE__ */ u.jsx(ie, { value: "read_only", children: r.text("read_only") }),
      /* @__PURE__ */ u.jsx(ie, { value: "read_write", children: r.text("read_write") })
    ] }) }),
    /* @__PURE__ */ u.jsxs("label", { className: "pc-checkbox", children: [
      /* @__PURE__ */ u.jsx(F0, { checked: f.active, onCheckedChange: (w) => p({ ...f, active: w }) }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: r.text("enableBinding") }),
        /* @__PURE__ */ u.jsx("small", { children: r.text("enableBindingHelp") })
      ] })
    ] }),
    v ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: J0(v, r) }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", onClick: x, disabled: g, children: r.text("cancel") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", disabled: g, children: r.text(g ? "savingRepository" : "createBinding") })
    ] })
  ] }) }) });
}
function lA({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsx(Ti, { title: l.text("connectionDetails"), description: l.text("connectionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(Z0, { title: l.text("connectionFacts"), values: [[l.text("connectionId"), n.connectionId], [l.text("provider"), l.text(n.provider)], [l.text("upstreamOrigin"), n.upstreamOrigin], [l.text("credentialState"), l.text(n.credentialConfigured ? "credentialConfigured" : "noCredential")], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function aA({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsx(Ti, { title: l.text("bindingDetails"), description: l.text("bindingDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(Z0, { title: l.text("bindingFacts"), values: [[l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("repositoryPath"), n.repositoryPath], [l.text("connectionId"), n.connectionId], [l.text("defaultBranch"), n.defaultBranch || l.text("notSpecified")], [l.text("access"), l.text(n.access)], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function Z0({ title: n, values: l }) {
  return /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ u.jsx("h2", { children: n }),
    /* @__PURE__ */ u.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx("dt", { children: r }),
      /* @__PURE__ */ u.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function K0({ primary: n, secondary: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ u.jsx("strong", { children: n }),
    /* @__PURE__ */ u.jsx("small", { children: l })
  ] });
}
function dc({ active: n, t: l }) {
  return /* @__PURE__ */ u.jsx(Di, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
function Pf({ columns: n, text: l, action: r, onAction: o }) {
  return /* @__PURE__ */ u.jsx("tr", { children: /* @__PURE__ */ u.jsx("td", { colSpan: n, children: /* @__PURE__ */ u.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ u.jsx("span", { children: l }),
    r && o ? /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: o, children: r }) : null
  ] }) }) });
}
function xx(n, l) {
  return { ...n, loading: !1, error: l instanceof Se ? l : new Se(503, "request_failed") };
}
function rA(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("repositoryForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("repositoryLoadFailed");
}
function J0(n, l) {
  return n.status === 403 ? l.text("repositoryManageForbidden") : n.status === 409 ? l.text("repositoryConflict") : n.status === 429 ? l.text("rateLimited") : n.status === 400 ? l.text("repositoryInvalid") : l.text("repositoryCreateFailed");
}
function W0(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const oA = { page: 1, pageSize: 25, sort: "last_observed_at", direction: "desc" }, bx = { sessionId: "", workspaceId: "", userId: "" }, sA = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;
function cA({ host: n }) {
  var z;
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState(oA), [d, f] = S.useState(bx), [p, g] = S.useState({ loading: !0 }), [h, v] = S.useState(), [b, y] = S.useState(0), [x, C] = S.useState(!1);
  S.useEffect(() => {
    const D = new AbortController();
    return g((A) => ({ ...A, loading: !0, error: void 0 })), Dw(n, r, D.signal).then(
      (A) => g({ loading: !1, value: A }),
      (A) => {
        D.signal.aborted || g((N) => ({ ...N, loading: !1, error: A instanceof Se ? A : new Se(503, "request_failed") }));
      }
    ), () => D.abort();
  }, [n, r, b]);
  const R = S.useMemo(() => [
    { id: "session", header: l.text("sessionId"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx("code", { children: D.original.sessionId }) },
    { id: "workspace", header: l.text("workspaceId"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx("code", { children: D.original.workspaceId }) },
    { id: "user", header: l.text("userId"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx("code", { children: D.original.userId }) },
    { id: "first", header: l.text("firstObserved"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(D.original.firstObservedAtMilliseconds).toISOString(), children: l.dateTime(D.original.firstObservedAtMilliseconds) }) },
    { id: "last", header: l.text("lastObserved"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx("time", { dateTime: new Date(D.original.lastObservedAtMilliseconds).toISOString(), children: l.dateTime(D.original.lastObservedAtMilliseconds) }) },
    { id: "details", header: l.text("details"), cell: ({ row: D }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": l.text("openDetails", { id: D.original.sessionId }), onClick: (A) => {
      A.stopPropagation(), v(D.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [l]), w = $a({ data: ((z = p.value) == null ? void 0 : z.items) ?? [], columns: R, getCoreRowModel: Ya() });
  function E(D) {
    D.preventDefault();
    const A = { sessionId: d.sessionId.trim(), workspaceId: d.workspaceId.trim(), userId: d.userId.trim() };
    if (Object.values(A).some((N) => N !== "" && !sA.test(N))) {
      C(!0);
      return;
    }
    C(!1), o((N) => ({ ...N, page: 1, sessionId: A.sessionId || void 0, workspaceId: A.workspaceId || void 0, userId: A.userId || void 0 }));
  }
  function j() {
    f(bx), C(!1), o((D) => ({ page: 1, pageSize: D.pageSize, sort: D.sort, direction: D.direction }));
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("sessionEyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("sessionTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("sessionDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(ae, { onClick: () => y((D) => D + 1), disabled: p.loading, children: [
        /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("sessionBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("sessionBoundaryDescription") })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ u.jsxs("form", { className: "pc-toolbar", "aria-label": l.text("sessionFilters"), onSubmit: E, children: [
        /* @__PURE__ */ u.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("sessionId") }),
            /* @__PURE__ */ u.jsx(qe, { value: d.sessionId, maxLength: 191, autoComplete: "off", onChange: (D) => f({ ...d, sessionId: D.target.value }), placeholder: l.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("workspaceId") }),
            /* @__PURE__ */ u.jsx(qe, { value: d.workspaceId, maxLength: 191, autoComplete: "off", onChange: (D) => f({ ...d, workspaceId: D.target.value }), placeholder: l.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("userId") }),
            /* @__PURE__ */ u.jsx(qe, { value: d.userId, maxLength: 191, autoComplete: "off", onChange: (D) => f({ ...d, userId: D.target.value }), placeholder: l.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("sortBy") }),
            /* @__PURE__ */ u.jsxs(Pe, { value: r.sort, onChange: (D) => o((A) => ({ ...A, page: 1, sort: D.target.value })), children: [
              /* @__PURE__ */ u.jsx(ie, { value: "last_observed_at", children: l.text("lastObserved") }),
              /* @__PURE__ */ u.jsx(ie, { value: "first_observed_at", children: l.text("firstObserved") }),
              /* @__PURE__ */ u.jsx(ie, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("direction") }),
            /* @__PURE__ */ u.jsxs(Pe, { value: r.direction, onChange: (D) => o((A) => ({ ...A, page: 1, direction: D.target.value })), children: [
              /* @__PURE__ */ u.jsx(ie, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ u.jsx(ie, { value: "asc", children: l.text("ascending") })
            ] })
          ] })
        ] }),
        x ? /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: l.text("sessionFilterInvalid") }) : null,
        /* @__PURE__ */ u.jsxs("div", { className: "pc-toolbar__controls", children: [
          /* @__PURE__ */ u.jsx("span", { className: "pc-form-note", children: l.text("sessionExactFilterHelp") }),
          /* @__PURE__ */ u.jsx(ae, { type: "button", onClick: j, children: l.text("reset") }),
          /* @__PURE__ */ u.jsxs(ae, { type: "submit", variant: "primary", children: [
            /* @__PURE__ */ u.jsx(iw, { "aria-hidden": "true", size: 15 }),
            l.text("applyFilters")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx(uA, { state: p, table: w, t: l, retry: () => y((D) => D + 1), select: v }),
      /* @__PURE__ */ u.jsx(dA, { state: p, query: r, setQuery: o, t: l })
    ] }),
    /* @__PURE__ */ u.jsx(Kt, { open: !!h, onOpenChange: (D) => {
      D || v(void 0);
    }, children: h ? /* @__PURE__ */ u.jsx(Ti, { title: l.text("sessionDetails"), description: l.text("sessionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ u.jsx("h2", { children: l.text("sessionFacts") }),
      /* @__PURE__ */ u.jsx("dl", { children: [
        [l.text("sessionId"), h.sessionId],
        [l.text("workspaceId"), h.workspaceId],
        [l.text("userId"), h.userId],
        [l.text("firstObserved"), l.dateTime(h.firstObservedAtMilliseconds)],
        [l.text("lastObserved"), l.dateTime(h.lastObservedAtMilliseconds)]
      ].map(([D, A]) => /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("dt", { children: D }),
        /* @__PURE__ */ u.jsx("dd", { children: A })
      ] }, D)) })
    ] }) }) : null })
  ] });
}
function uA({ state: n, table: l, t: r, retry: o, select: d }) {
  if (n.loading && !n.value) return /* @__PURE__ */ u.jsx("div", { className: "pc-state", "aria-live": "polite", children: r.text("loadingSessions") });
  if (n.error && !n.value) return /* @__PURE__ */ u.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ u.jsx("strong", { children: fA(n.error, r) }),
    /* @__PURE__ */ u.jsx(ae, { onClick: o, children: r.text("retry") })
  ] });
  const f = l.getRowModel().rows;
  return /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    n.error ? /* @__PURE__ */ u.jsx("p", { className: "pc-stale", role: "status", children: r.text("stale") }) : null,
    f.length === 0 ? /* @__PURE__ */ u.jsx("div", { className: "pc-state", children: r.text("emptySessions") }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ u.jsx("thead", { children: l.getHeaderGroups().map((p) => /* @__PURE__ */ u.jsx("tr", { children: p.headers.map((g) => /* @__PURE__ */ u.jsx("th", { children: Rn(g.column.columnDef.header, g.getContext()) }, g.id)) }, p.id)) }),
        /* @__PURE__ */ u.jsx("tbody", { children: f.map((p) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => d(p.original), onKeyDown: (g) => {
          g.key === "Enter" && d(p.original);
        }, children: p.getVisibleCells().map((g) => /* @__PURE__ */ u.jsx("td", { children: Rn(g.column.columnDef.cell, g.getContext()) }, g.id)) }, p.original.sessionId)) })
      ] }) }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: f.map((p) => /* @__PURE__ */ u.jsxs(ae, { variant: "ghost", type: "button", onClick: () => d(p.original), children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx("strong", { children: p.original.sessionId }),
          /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { children: [
          p.original.workspaceId,
          " · ",
          p.original.userId
        ] }),
        /* @__PURE__ */ u.jsx("small", { children: r.dateTime(p.original.lastObservedAtMilliseconds) })
      ] }, p.original.sessionId)) })
    ] })
  ] });
}
function dA({ state: n, query: l, setQuery: r, t: o }) {
  var h;
  const d = ((h = n.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(d / l.pageSize)), p = d === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(d, l.page * l.pageSize);
  return /* @__PURE__ */ u.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ u.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(d) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ u.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ u.jsx(ae, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function fA(n, l) {
  return n.status === 403 ? l.text("sessionForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("sessionLoadFailed");
}
const eS = ["external_coding_agent", "runtime_tool"], tS = ["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"], nS = ["allow", "require_approval", "deny"], Sx = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
function pA({ host: n }) {
  const l = S.useMemo(() => er(n.locale), [n.locale]), [r, o] = S.useState(0), [d, f] = S.useState({ loading: !0 }), [p, g] = S.useState(!1), [h, v] = S.useState(), [b, y] = S.useState(!1), x = n.hasCapability(gw);
  S.useEffect(() => {
    const R = new AbortController();
    return f((w) => ({ ...w, loading: !0, error: void 0 })), Mw(n, R.signal).then(
      (w) => f({ loading: !1, value: w }),
      (w) => {
        R.signal.aborted || f((E) => ({ ...E, loading: !1, value: _A(w) ? E.value : void 0, error: Qp(w) }));
      }
    ), () => R.abort();
  }, [r, n]);
  function C(R) {
    f({ loading: !1, value: R }), g(!1), y(!0);
  }
  return /* @__PURE__ */ u.jsxs("main", { className: "pc-page pc-policy-page", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pc-eyebrow", children: l.text("toolPolicyEyebrow") }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("toolPolicyTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("toolPolicyDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pc-page__actions", children: [
        /* @__PURE__ */ u.jsxs(ae, { onClick: () => o((R) => R + 1), disabled: d.loading, children: [
          /* @__PURE__ */ u.jsx(Xa, { "aria-hidden": "true", size: 15 }),
          l.text("refresh")
        ] }),
        x ? /* @__PURE__ */ u.jsx(ae, { variant: "primary", disabled: !d.value || d.loading, onClick: () => {
          y(!1), g(!0);
        }, children: l.text("editPolicy") }) : null
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-boundary", children: [
      /* @__PURE__ */ u.jsx(Qa, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: l.text("minimumRiskBoundary") }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("minimumRiskBoundaryDescription") })
      ] })
    ] }),
    b ? /* @__PURE__ */ u.jsx("div", { className: "pc-success", role: "status", children: l.text("policySaved") }) : null,
    /* @__PURE__ */ u.jsx(gA, { state: d, t: l, retry: () => o((R) => R + 1), select: v }),
    /* @__PURE__ */ u.jsx(hA, { host: n, policy: d.value, open: p, t: l, onOpenChange: g, onSaved: C, onReload: () => {
      g(!1), o((R) => R + 1);
    } }),
    /* @__PURE__ */ u.jsx(yA, { rule: h, t: l, close: () => v(void 0) })
  ] });
}
function gA({ state: n, t: l, retry: r, select: o }) {
  if (n.loading && !n.value) return /* @__PURE__ */ u.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ u.jsx("div", { className: "pc-state", role: "status", children: l.text("loadingToolPolicy") }) });
  if (n.error && !n.value) return /* @__PURE__ */ u.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ u.jsxs("div", { className: "pc-state", role: "alert", children: [
    CA(n.error, l),
    n.error.status === 403 ? null : /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: r, children: l.text("retry") })
  ] }) });
  const d = n.value;
  return d ? /* @__PURE__ */ u.jsxs("section", { className: "pc-policy-workspace", children: [
    n.error ? /* @__PURE__ */ u.jsxs("div", { className: "pc-stale", role: "status", children: [
      l.text("stale"),
      " ",
      /* @__PURE__ */ u.jsx(ae, { variant: "ghost", onClick: r, children: l.text("retry") })
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pc-policy-summary", "aria-label": l.text("effectivePolicy"), children: [
      /* @__PURE__ */ u.jsx(Wr, { label: l.text("defaultAction"), value: /* @__PURE__ */ u.jsx(cp, { value: d.defaultAction, t: l }) }),
      /* @__PURE__ */ u.jsx(Wr, { label: l.text("ruleCount"), value: l.number(d.rules.length) }),
      /* @__PURE__ */ u.jsx(Wr, { label: l.text("updatedBy"), value: /* @__PURE__ */ u.jsx("code", { children: d.updatedBy }) }),
      /* @__PURE__ */ u.jsx(Wr, { label: l.text("updated"), value: l.dateTime(d.updatedAtMilliseconds) }),
      /* @__PURE__ */ u.jsx(Wr, { label: l.text("revision"), value: /* @__PURE__ */ u.jsx("code", { children: d.revision }), wide: !0 })
    ] }),
    /* @__PURE__ */ u.jsx(mA, { rules: d.rules, t: l, select: o })
  ] }) : null;
}
function Wr({ label: n, value: l, wide: r = !1 }) {
  return /* @__PURE__ */ u.jsxs("div", { className: r ? "pc-policy-summary__wide" : "", children: [
    /* @__PURE__ */ u.jsx("dt", { children: n }),
    /* @__PURE__ */ u.jsx("dd", { children: l })
  ] });
}
function mA({ rules: n, t: l, select: r }) {
  const o = S.useMemo(() => [
    { id: "rule", header: l.text("ruleId"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx("code", { children: f.original.ruleId }) },
    { id: "origin", header: l.text("origin"), cell: ({ row: f }) => l.text(f.original.origin) },
    { id: "capability", header: l.text("capability"), cell: ({ row: f }) => l.text(f.original.capability) },
    { id: "provider", header: l.text("providerScope"), cell: ({ row: f }) => f.original.provider ? /* @__PURE__ */ u.jsx("code", { children: f.original.provider }) : l.text("allProviders") },
    { id: "action", header: l.text("policyAction"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(cp, { value: f.original.action, t: l }) },
    { id: "open", header: l.text("details"), cell: ({ row: f }) => /* @__PURE__ */ u.jsx(ae, { variant: "ghost", "aria-label": l.text("openRuleDetails", { id: f.original.ruleId }), onClick: (p) => {
      p.stopPropagation(), r(f.original);
    }, children: /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 }) }) }
  ], [r, l]), d = $a({ data: n, columns: o, getCoreRowModel: Ya() });
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-policy-rules", children: [
    /* @__PURE__ */ u.jsxs("header", { children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { children: l.text("rules") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("rulePrecedence") })
      ] }),
      /* @__PURE__ */ u.jsx("span", { children: l.text("ruleTotal", { total: l.number(n.length) }) })
    ] }),
    n.length === 0 ? /* @__PURE__ */ u.jsx("div", { className: "pc-state", children: l.text("emptyRules") }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ u.jsxs("table", { className: "pc-table pc-policy-table", children: [
        /* @__PURE__ */ u.jsx("thead", { children: d.getHeaderGroups().map((f) => /* @__PURE__ */ u.jsx("tr", { children: f.headers.map((p) => /* @__PURE__ */ u.jsx("th", { children: Rn(p.column.columnDef.header, p.getContext()) }, p.id)) }, f.id)) }),
        /* @__PURE__ */ u.jsx("tbody", { children: d.getRowModel().rows.map((f) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => r(f.original), onKeyDown: (p) => {
          (p.key === "Enter" || p.key === " ") && (p.preventDefault(), r(f.original));
        }, children: f.getVisibleCells().map((p) => /* @__PURE__ */ u.jsx("td", { children: Rn(p.column.columnDef.cell, p.getContext()) }, p.id)) }, f.original.ruleId)) })
      ] }) }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-mobile-list", children: n.map((f) => /* @__PURE__ */ u.jsxs(ae, { variant: "ghost", onClick: () => r(f), children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx(cp, { value: f.action, t: l }),
          /* @__PURE__ */ u.jsx("strong", { children: f.ruleId }),
          /* @__PURE__ */ u.jsx(Et, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { children: [
          l.text(f.origin),
          " · ",
          l.text(f.capability)
        ] }),
        /* @__PURE__ */ u.jsx("small", { children: f.provider ?? l.text("allProviders") })
      ] }, f.ruleId)) })
    ] })
  ] });
}
function hA({ host: n, policy: l, open: r, t: o, onOpenChange: d, onSaved: f, onReload: p }) {
  const [g, h] = S.useState({ defaultAction: "require_approval", rules: [] }), [v, b] = S.useState(!1), [y, x] = S.useState();
  S.useEffect(() => {
    r && l && (h({ defaultAction: l.defaultAction, rules: l.rules.map((z) => ({ ...z })) }), x(void 0));
  }, [r, l]);
  const C = bA(g);
  if (!l) return null;
  const R = l.revision;
  function w() {
    h((z) => ({ ...z, rules: [...z.rules, { ruleId: SA(z.rules), origin: "runtime_tool", capability: "workspace_read", action: "require_approval" }] }));
  }
  function E(z, D) {
    h((A) => ({ ...A, rules: A.rules.map((N, L) => L === z ? { ...N, ...D } : N) }));
  }
  async function j(z) {
    if (z.preventDefault(), !(!C || v)) {
      b(!0), x(void 0);
      try {
        f(await zw(n, R, g, Iw()));
      } catch (D) {
        x(Qp(D));
      } finally {
        b(!1);
      }
    }
  }
  return /* @__PURE__ */ u.jsx(Kt, { open: r, onOpenChange: (z) => {
    v || d(z);
  }, children: /* @__PURE__ */ u.jsx(fo, { title: o.text("editPolicyTitle"), description: o.text("editPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pc-policy-form", onSubmit: (z) => void j(z), children: [
    /* @__PURE__ */ u.jsx(Xe, { label: o.text("defaultAction"), help: o.text("defaultActionHelp"), htmlFor: "tool-policy-default", children: /* @__PURE__ */ u.jsxs(Pe, { id: "tool-policy-default", value: g.defaultAction, onChange: (z) => h((D) => ({ ...D, defaultAction: z.target.value })), children: [
      /* @__PURE__ */ u.jsx(ie, { value: "require_approval", children: o.text("require_approval") }),
      /* @__PURE__ */ u.jsx(ie, { value: "deny", children: o.text("deny") })
    ] }) }),
    /* @__PURE__ */ u.jsxs("section", { className: "pc-policy-editor", "aria-labelledby": "tool-policy-rules-title", children: [
      /* @__PURE__ */ u.jsxs("header", { children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx("h3", { id: "tool-policy-rules-title", children: o.text("rules") }),
          /* @__PURE__ */ u.jsx("p", { children: o.text("ruleEditorHelp") })
        ] }),
        /* @__PURE__ */ u.jsxs(ae, { type: "button", disabled: g.rules.length >= 256, onClick: w, children: [
          /* @__PURE__ */ u.jsx(pc, { "aria-hidden": "true", size: 15 }),
          o.text("addRule")
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "pc-policy-editor__list", children: g.rules.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pc-policy-editor__empty", children: o.text("noCustomRules") }) : g.rules.map((z, D) => /* @__PURE__ */ u.jsx(vA, { rule: z, index: D, t: o, update: (A) => E(D, A), remove: () => h((A) => ({ ...A, rules: A.rules.filter((N, L) => L !== D) })) }, `${D}-${z.ruleId}`)) })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ u.jsx(Ix, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ u.jsx("span", { children: o.text("minimumRiskWarning") })
    ] }),
    C ? null : /* @__PURE__ */ u.jsx("p", { className: "pc-inline-error", role: "alert", children: o.text("invalidPolicyForm") }),
    y ? /* @__PURE__ */ u.jsx(xA, { error: y, t: o, onReload: p }) : null,
    /* @__PURE__ */ u.jsxs("footer", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ u.jsx(ae, { type: "button", disabled: v, onClick: () => d(!1), children: o.text("cancel") }),
      /* @__PURE__ */ u.jsx(ae, { type: "submit", variant: "primary", disabled: !C || v, children: v ? o.text("savingPolicy") : o.text("savePolicy") })
    ] })
  ] }) }) });
}
function vA({ rule: n, index: l, t: r, update: o, remove: d }) {
  const f = `tool-policy-rule-${l}`;
  return /* @__PURE__ */ u.jsxs("fieldset", { className: "pc-rule-editor", children: [
    /* @__PURE__ */ u.jsx("legend", { children: r.text("ruleNumber", { number: l + 1 }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("ruleId"), htmlFor: `${f}-id`, children: /* @__PURE__ */ u.jsx(qe, { id: `${f}-id`, value: n.ruleId, maxLength: 191, onChange: (p) => o({ ruleId: p.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("origin"), htmlFor: `${f}-origin`, children: /* @__PURE__ */ u.jsx(Pe, { id: `${f}-origin`, value: n.origin, onChange: (p) => o({ origin: p.target.value }), children: eS.map((p) => /* @__PURE__ */ u.jsx(ie, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("capability"), htmlFor: `${f}-capability`, children: /* @__PURE__ */ u.jsx(Pe, { id: `${f}-capability`, value: n.capability, onChange: (p) => o({ capability: p.target.value }), children: tS.map((p) => /* @__PURE__ */ u.jsx(ie, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("providerScope"), help: r.text("providerScopeHelp"), htmlFor: `${f}-provider`, children: /* @__PURE__ */ u.jsx(qe, { id: `${f}-provider`, value: n.provider ?? "", maxLength: 191, placeholder: r.text("allProviders"), onChange: (p) => o({ provider: p.target.value || void 0 }) }) }),
    /* @__PURE__ */ u.jsx(Xe, { label: r.text("policyAction"), htmlFor: `${f}-action`, children: /* @__PURE__ */ u.jsx(Pe, { id: `${f}-action`, value: n.action, onChange: (p) => o({ action: p.target.value }), children: nS.map((p) => /* @__PURE__ */ u.jsx(ie, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ u.jsxs(ae, { type: "button", variant: "ghost", "aria-label": r.text("removeRule", { id: n.ruleId || String(l + 1) }), onClick: d, children: [
      /* @__PURE__ */ u.jsx(lw, { "aria-hidden": "true", size: 15 }),
      r.text("remove")
    ] })
  ] });
}
function yA({ rule: n, t: l, close: r }) {
  return /* @__PURE__ */ u.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ti, { title: l.text("ruleDetails"), description: n.ruleId, closeLabel: l.text("close"), children: [
    /* @__PURE__ */ u.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ u.jsx("h2", { children: l.text("matchingFacts") }),
      /* @__PURE__ */ u.jsxs("dl", { children: [
        /* @__PURE__ */ u.jsx(Js, { label: l.text("origin"), value: l.text(n.origin) }),
        /* @__PURE__ */ u.jsx(Js, { label: l.text("capability"), value: l.text(n.capability) }),
        /* @__PURE__ */ u.jsx(Js, { label: l.text("providerScope"), value: n.provider ?? l.text("allProviders") }),
        /* @__PURE__ */ u.jsx(Js, { label: l.text("policyAction"), value: l.text(n.action) })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ u.jsx(Ix, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ u.jsx("span", { children: l.text("ruleDetailWarning") })
    ] })
  ] }) : null });
}
function Js({ label: n, value: l }) {
  return /* @__PURE__ */ u.jsxs("div", { children: [
    /* @__PURE__ */ u.jsx("dt", { children: n }),
    /* @__PURE__ */ u.jsx("dd", { children: l })
  ] });
}
function cp({ value: n, t: l }) {
  const r = n === "deny" ? "danger" : n === "require_approval" ? "warning" : "success";
  return /* @__PURE__ */ u.jsx(Di, { tone: r, children: l.text(n) });
}
function xA({ error: n, t: l, onReload: r }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pc-inline-error", role: "alert", children: [
    /* @__PURE__ */ u.jsx("span", { children: n.status === 409 ? l.text("policyConflict") : n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("savePolicyFailed") }),
    n.status === 409 ? /* @__PURE__ */ u.jsx(ae, { type: "button", variant: "ghost", onClick: r, children: l.text("reloadPolicy") }) : null
  ] });
}
function bA(n) {
  if (!n || !["deny", "require_approval"].includes(n.defaultAction) || n.rules.length > 256) return !1;
  const l = /* @__PURE__ */ new Set();
  return n.rules.every((r) => {
    var f;
    const o = r.ruleId.trim(), d = (f = r.provider) == null ? void 0 : f.trim();
    return !Sx.test(o) || l.has(o) || d && !Sx.test(d) ? !1 : (l.add(o), eS.includes(r.origin) && tS.includes(r.capability) && nS.includes(r.action));
  });
}
function SA(n) {
  const l = new Set(n.map((r) => r.ruleId));
  for (let r = 1; r <= 257; r += 1) {
    const o = `rule-${r}`;
    if (!l.has(o)) return o;
  }
  return "rule-new";
}
function Qp(n) {
  return n instanceof Se ? n : new Se(503, "request_failed");
}
function _A(n) {
  const l = Qp(n);
  return l.status !== 401 && l.status !== 403;
}
function CA(n, l) {
  return n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("loadPolicyFailed");
}
const wA = '/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content),:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content) *{box-sizing:border-box}:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content){--pc-canvas:#f5f6f8;--pc-surface:#fff;--pc-subtle:#f8f9fb;--pc-muted:#f1f3f7;--pc-text:#17191c;--pc-secondary:#60656f;--pc-tertiary:#8a9099;--pc-border:#e2e5e9;--pc-border-strong:#cbd0d7;--pc-action:#2457d6;--pc-action-hover:#1e49b5;--pc-selection:#eaf0ff;--pc-focus:#7ea2ff;--pc-success:#137a50;--pc-success-bg:#137a5014;--pc-warning:#a15c08;--pc-warning-bg:#f59e0b1a;--pc-danger:#b6362e;--pc-danger-bg:#b6362e14;color:var(--pc-text);font-feature-settings:"kern" 1,"tnum" 1;font:14px/1.55 Avenir Next,Inter,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,system-ui,sans-serif}.pc-page{background:var(--pc-canvas);width:min(100%,1440px);min-height:100%;margin:0 auto;padding:28px 32px}.pc-page__header{justify-content:space-between;align-items:flex-start;gap:28px;margin-bottom:20px;display:flex}.pc-page__header h1{letter-spacing:-.025em;margin:0;font-size:24px;font-weight:600;line-height:1.25}.pc-page__header p:not(.pc-eyebrow){max-width:720px;color:var(--pc-secondary);margin:6px 0 0}.pc-page__actions{align-items:center;gap:8px;display:flex}.pc-eyebrow{color:var(--pc-action);letter-spacing:.16em;text-transform:uppercase;margin:0 0 4px;font-size:12px;font-weight:700}.pc-boundary{color:#2457d6;background:#eaf0ff;border:1px solid #2457d62e;border-radius:12px;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:11px;min-height:58px;margin-bottom:16px;padding:11px 16px;display:grid}.pc-boundary div{gap:1px;display:grid}.pc-boundary strong{font-size:12px;font-weight:600}.pc-boundary span{color:#60656f;font-size:12px}.pc-tabs{border-bottom:1px solid #17191c1a;gap:6px;min-height:48px;padding:0;display:flex}.pc-tabs button{color:var(--pc-secondary);font:inherit;cursor:pointer;background:0 0;border:0;align-items:center;gap:8px;padding:0 16px;font-size:14px;font-weight:600;transition:color .15s;display:inline-flex;position:relative}.pc-tabs button:hover,.pc-tabs button[aria-selected=true]{color:var(--pc-text)}.pc-tabs button[aria-selected=true]:after{background:var(--pc-action);content:"";height:2px;position:absolute;bottom:-1px;left:0;right:0}.pc-workspace{background:var(--pc-surface);border:1px solid #17191c1f;border-radius:16px;margin-top:16px;overflow:hidden;box-shadow:0 10px 30px #17191c0e}.pc-toolbar{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);grid-template-columns:minmax(0,1fr) auto;gap:16px;padding:13px 14px;display:grid}.pc-filter-grid{grid-template-columns:repeat(4,minmax(130px,1fr));gap:9px;display:grid}.pc-toolbar label{color:var(--pc-secondary);gap:4px;font-size:12px;font-weight:650;display:grid}.pc-filter-grid--repository{grid-template-columns:repeat(4,minmax(145px,1fr))}.pc-toolbar__controls{align-items:end;gap:9px;display:flex}.pc-toolbar__controls label{width:130px}.pc-toolbar__actions{align-items:center;gap:5px;display:flex}.pc-filter-error{color:var(--pc-danger);background:var(--pc-danger-bg);border-radius:6px;grid-column:1/-1;margin:-6px 0 0;padding:7px 9px;font-size:12px}.pc-input[aria-invalid=true]{border-color:var(--pc-danger)}.pc-input{border:1px solid var(--pc-border-strong);width:100%;min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;border-radius:10px;outline:0;padding:8px 12px;font-size:13px;transition:border-color .15s,box-shadow .15s;box-shadow:0 1px 2px #17191c0a}.pc-input:hover:not(:disabled){border-color:#2457d659}.pc-select-trigger{text-align:left;cursor:pointer;justify-content:space-between;align-items:center;gap:6px;display:inline-flex}.pc-select-trigger:disabled{opacity:.55;cursor:not-allowed}.pc-select-trigger>span:first-child{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.pc-select-icon{color:var(--pc-secondary);flex:none;align-items:center;display:inline-flex}.pc-select-content{z-index:140;min-width:var(--radix-select-trigger-width);max-height:min(320px,var(--radix-select-content-available-height,320px));background:var(--pc-surface);border:1px solid #17191c1f;border-radius:12px;position:relative;overflow:hidden;box-shadow:0 14px 36px #17191c29}.pc-select-viewport{padding:4px}.pc-select-item{min-height:34px;color:var(--pc-text);cursor:pointer;-webkit-user-select:none;-moz-user-select:none;user-select:none;border-radius:8px;outline:0;align-items:center;padding:6px 28px 6px 10px;font-size:13px;line-height:1.35;display:flex;position:relative}.pc-select-item[data-highlighted]{background:var(--pc-selection);color:var(--pc-action)}.pc-select-item[data-state=checked]{color:var(--pc-action);font-weight:600}.pc-select-item[data-disabled]{opacity:.48;pointer-events:none}.pc-select-item-indicator{color:var(--pc-action);justify-content:center;align-items:center;display:inline-flex;position:absolute;right:8px}.pc-input:focus-visible,.pc-button:focus-visible,.pc-icon-button:focus-visible,.pc-tabs button:focus-visible,.pc-table tbody tr:focus-visible,.pc-mobile-list button:focus-visible,.pc-checkbox__control:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-button{border:1px solid var(--pc-border);min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;cursor:pointer;border-radius:10px;justify-content:center;align-items:center;gap:7px;padding:0 16px;font-size:13px;font-weight:600;transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s,transform .15s;display:inline-flex;box-shadow:0 1px 2px #17191c0d}.pc-button:hover:not(:disabled){color:var(--pc-action);background:#fff;border-color:#2457d659}.pc-button:disabled{opacity:.45;cursor:not-allowed}.pc-button--primary{border-color:var(--pc-action);color:#fff;background:var(--pc-action);box-shadow:0 1px 1px #1c3d9126,0 6px 18px #2457d624}.pc-button--primary:hover:not(:disabled){border-color:var(--pc-action-hover);background:var(--pc-action-hover);color:#fff}.pc-button--ghost{min-height:32px;color:var(--pc-secondary);box-shadow:none;background:0 0;border-color:#0000;padding:0 10px}.pc-button--ghost:hover:not(:disabled){background:var(--pc-subtle);color:var(--pc-text);border-color:#0000}.pc-table-region{min-height:390px}.pc-table-boundary{overflow-x:auto}.pc-table{border-collapse:collapse;width:100%;min-width:920px}.pc-table th{border-bottom:1px solid var(--pc-border);height:40px;color:var(--pc-secondary);background:var(--pc-subtle);letter-spacing:.015em;text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:600}.pc-table td{border-bottom:1px solid var(--pc-border);color:#383c42;height:56px;padding:8px 14px}.pc-table tbody tr{cursor:pointer;outline:0}.pc-table tbody tr:hover{background:#f8f9fb}.pc-table code,.pc-detail-section dd{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-primary-cell{gap:2px;min-width:150px;display:grid}.pc-primary-cell strong{color:var(--pc-text);font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:600}.pc-primary-cell small{color:var(--pc-tertiary);font-size:12px}.pc-badge{border:1px solid #17191c1a;border-radius:9999px;align-items:center;gap:6px;min-height:24px;padding:2px 10px;font-size:12px;font-weight:600;display:inline-flex}.pc-badge:before{content:"";opacity:.7;background:currentColor;border-radius:9999px;width:6px;height:6px}.pc-badge--success{color:var(--pc-success);background:var(--pc-success-bg);border-color:#137a5033}.pc-badge--warning{color:var(--pc-warning);background:var(--pc-warning-bg);border-color:#a15c0838}.pc-badge--danger{color:var(--pc-danger);background:var(--pc-danger-bg);border-color:#b6362e38}.pc-badge--neutral{color:var(--pc-secondary);background:var(--pc-subtle);border-color:#17191c1a}.pc-state{min-height:245px;color:var(--pc-secondary);text-align:center;justify-content:center;align-items:center;gap:8px;display:flex}.pc-state button,.pc-stale button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}.pc-stale{color:var(--pc-warning);background:var(--pc-warning-bg);border-bottom:1px solid #a15c0838;padding:8px 14px;font-size:12px}.pc-pagination{border-top:1px solid var(--pc-border);min-height:55px;color:var(--pc-tertiary);justify-content:space-between;align-items:center;gap:16px;padding:8px 14px;font-size:12px;display:flex}.pc-pagination__controls{align-items:center;gap:8px;display:flex}.pc-pagination label{align-items:center;gap:7px;display:flex}.pc-pagination .pc-input{width:74px;min-height:34px}.pc-mobile-list{display:none}.pc-overlay{z-index:90;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);background:#17191c73;animation:.15s ease-out pc-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pc-dialog{z-index:100;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:18px;outline:0;width:min(94vw,1040px);max-height:min(90vh,920px);position:fixed;top:50%;left:50%;overflow:hidden;transform:translate(-50%,-50%);box-shadow:0 28px 90px #17191c3d}.pc-dialog__header{border-bottom:1px solid var(--pc-border);background:#f8f9fb99;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-dialog__header h2{letter-spacing:-.03em;margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-dialog__header p{max-width:760px;color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-dialog__body{max-height:calc(min(90vh,920px) - 80px);padding:20px 24px;overflow-y:auto}.pc-dialog__actions{border-top:1px solid var(--pc-border);background:#f8f9fbd9;justify-content:flex-end;gap:8px;margin:2px -24px -20px;padding:14px 24px;display:flex;position:sticky;bottom:-20px}.pc-sheet{z-index:100;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;width:min(94vw,560px);height:100vh;position:fixed;top:0;right:0;overflow-y:auto;box-shadow:-18px 0 48px #17191c2e}.pc-sheet__header{border-bottom:1px solid var(--pc-border);background:#f8f9fb99;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-sheet__header h2{margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-sheet__header p{color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-icon-button{width:36px;height:36px;color:var(--pc-secondary);cursor:pointer;background:0 0;border:1px solid #0000;border-radius:10px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pc-icon-button:hover{border-color:var(--pc-border);background:var(--pc-subtle);color:var(--pc-text)}.pc-sheet__body{gap:24px;padding:20px 24px 32px;display:grid}.pc-detail-section h2{margin:0 0 9px;font-size:13px}.pc-detail-section dl{border:1px solid var(--pc-border);border-radius:8px;grid-template-columns:1fr 1fr;margin:0;display:grid}.pc-detail-section dl div{border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border);min-width:0;padding:10px 12px}.pc-detail-section dl div:nth-child(2n){border-right:0}.pc-detail-section dl div:nth-last-child(-n+2){border-bottom:0}.pc-detail-section dl div:only-child{border:0}.pc-detail-section dt{color:var(--pc-tertiary);letter-spacing:.035em;text-transform:uppercase;margin-bottom:3px;font-size:12px;font-weight:650}.pc-detail-section dd{color:var(--pc-text);margin:0}.pc-related__heading{justify-content:space-between;align-items:center;gap:12px;display:flex}.pc-related__heading span{color:var(--pc-tertiary);font-size:12px}.pc-related__state{border:1px solid var(--pc-border);color:var(--pc-secondary);text-align:center;border-radius:8px;margin:0;padding:18px 12px}.pc-related__state button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:650;text-decoration:underline}.pc-related__list{gap:7px;display:grid}.pc-related__list article{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;gap:4px;padding:10px 12px;display:grid}.pc-related__list article>div{justify-content:space-between;align-items:center;gap:10px;display:flex}.pc-related__list strong,.pc-related__list span{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-related__list span{color:var(--pc-tertiary)}.pc-success{color:var(--pc-success);background:var(--pc-success-bg);border:1px solid #b9e1cd;border-radius:7px;margin:-3px 0 14px;padding:9px 12px;font-size:12px}.pc-policy-workspace{background:var(--pc-surface);border:1px solid #17191c1f;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px #17191c0e}.pc-policy-summary{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);grid-template-columns:repeat(4,minmax(125px,1fr));margin:0;display:grid}.pc-policy-summary>div{border-right:1px solid var(--pc-border);min-width:0;padding:13px 15px}.pc-policy-summary>div:nth-child(4){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-top:1px solid var(--pc-border);border-right:0;grid-column:1/-1}.pc-policy-summary dt{color:var(--pc-tertiary);letter-spacing:.025em;text-transform:uppercase;margin-bottom:4px;font-size:12px;font-weight:700}.pc-policy-summary dd{min-height:24px;color:var(--pc-text);margin:0;font-weight:600}.pc-policy-summary code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:550}.pc-policy-rules>header{border-bottom:1px solid var(--pc-border);justify-content:space-between;align-items:flex-start;gap:18px;padding:15px;display:flex}.pc-policy-rules>header h2{margin:0;font-size:15px}.pc-policy-rules>header p{max-width:760px;color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-rules>header>span{color:var(--pc-tertiary);flex:none;font-size:12px}.pc-policy-table{min-width:820px}.pc-policy-table td{height:53px}.pc-policy-table code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-policy-form{gap:18px;display:grid}.pc-field{gap:5px;min-width:0;display:grid}.pc-field>label{color:var(--pc-secondary);font-size:12px;font-weight:650}.pc-field>p{color:var(--pc-tertiary);margin:0;font-size:12px}.pc-field>p[role=alert]{color:var(--pc-danger)}.pc-policy-form>.pc-field{max-width:360px}.pc-repository-form{grid-template-columns:1fr 1fr;gap:18px 20px;display:grid}.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1/-1}.pc-form-note{border:1px solid var(--pc-border);min-height:64px;color:var(--pc-secondary);background:var(--pc-subtle);border-radius:7px;align-items:center;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-checkbox{border:1px solid var(--pc-border);color:var(--pc-text);cursor:pointer;border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px;display:grid}.pc-checkbox__control{border:1px solid var(--pc-border-strong);color:#fff;background:var(--pc-surface);cursor:pointer;border-radius:4px;flex:none;justify-content:center;align-items:center;width:16px;height:16px;margin:2px 0 0;padding:0;display:inline-flex}.pc-checkbox__control[data-state=checked]{border-color:var(--pc-action);background:var(--pc-action)}.pc-checkbox__control:disabled{opacity:.48;cursor:not-allowed}.pc-checkbox__indicator{justify-content:center;align-items:center;display:inline-flex}.pc-checkbox span{gap:2px;display:grid}.pc-checkbox strong{font-size:12px}.pc-checkbox small{color:var(--pc-tertiary);font-size:12px;font-weight:400}.pc-form-section{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;align-content:start;gap:12px;padding:14px;display:grid}.pc-form-section h2{margin:0 0 2px;font-size:13px}.pc-form-summary{color:#2e5188;background:#f5f8fe;border:1px solid #dbe4f4;border-radius:7px;gap:3px;padding:11px 12px;display:grid}.pc-form-summary strong{font-size:12px}.pc-form-summary span{color:#597097;font-size:12px}.pc-policy-editor{border:1px solid var(--pc-border);border-radius:9px;overflow:hidden}.pc-policy-editor>header{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);justify-content:space-between;align-items:flex-start;gap:15px;padding:12px 14px;display:flex}.pc-policy-editor h3{margin:0;font-size:14px}.pc-policy-editor header p{color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-editor__list{display:grid}.pc-policy-editor__empty{color:var(--pc-secondary);text-align:center;margin:0;padding:30px 16px}.pc-rule-editor{border:0;border-bottom:1px solid var(--pc-border);grid-template-columns:1.05fr 1fr 1.25fr 1fr 1fr auto;align-items:end;gap:10px;min-width:0;margin:0;padding:14px;display:grid}.pc-rule-editor:last-child{border-bottom:0}.pc-rule-editor legend{color:var(--pc-tertiary);text-transform:uppercase;grid-column:1/-1;padding:0;font-size:12px;font-weight:700}.pc-rule-editor .pc-button--ghost{color:var(--pc-danger);margin-bottom:3px}.pc-policy-warning{color:var(--pc-warning);background:var(--pc-warning-bg);border:1px solid #f1d49f;border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px;font-size:12px;display:grid}.pc-policy-warning svg{margin-top:1px}.pc-inline-error{color:var(--pc-danger);background:var(--pc-danger-bg);border:1px solid #ebc2bf;border-radius:7px;justify-content:space-between;align-items:center;gap:12px;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-inline-error .pc-button{min-height:auto;color:inherit;padding:0;text-decoration:underline}@keyframes pc-fade-in{0%{opacity:0}to{opacity:1}}@media(max-width:1160px){.pc-toolbar{grid-template-columns:1fr}.pc-toolbar__controls{justify-content:flex-end}.pc-rule-editor{grid-template-columns:repeat(2,minmax(0,1fr))}.pc-rule-editor legend{grid-column:1/-1}.pc-rule-editor>.pc-button{justify-self:start}}@media(max-width:900px){.pc-page{padding:18px}.pc-page__header{gap:16px}.pc-filter-grid{grid-template-columns:1fr 1fr}.pc-toolbar__controls{grid-template-columns:1fr 1fr;display:grid}.pc-toolbar__controls label{width:auto}.pc-toolbar__actions{grid-column:1/-1;justify-content:flex-end}.pc-table-boundary{display:none}.pc-table-region{min-height:280px}.pc-mobile-list{gap:7px;padding:8px;display:grid}.pc-mobile-list>button{border:1px solid var(--pc-border);color:var(--pc-text);background:var(--pc-surface);font:inherit;text-align:left;cursor:pointer;border-radius:8px;gap:5px;padding:12px;display:grid}.pc-mobile-list>button:hover{background:var(--pc-subtle)}.pc-mobile-list>button>div{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;display:grid}.pc-mobile-list strong{text-overflow:ellipsis;white-space:nowrap;font-family:SFMono-Regular,Consolas,monospace;font-size:12px;overflow:hidden}.pc-mobile-list span{color:var(--pc-secondary);font-size:12px}.pc-mobile-list small{color:var(--pc-tertiary);font-size:12px}.pc-policy-summary{grid-template-columns:1fr 1fr}.pc-policy-summary>div,.pc-policy-summary>div:nth-child(4){border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border)}.pc-policy-summary>div:nth-child(2n){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-bottom:0;border-right:0}.pc-policy-rules .pc-mobile-list{display:grid}.pc-dialog{width:min(96vw,760px)}.pc-pagination{flex-direction:column;align-items:flex-start}.pc-pagination__controls{flex-wrap:wrap;justify-content:flex-end;width:100%}}@media(max-width:620px){.pc-page__header{flex-direction:column;align-items:stretch}.pc-page__header>.pc-button{align-self:flex-start}.pc-page__actions{flex-direction:column;align-items:stretch}.pc-page__actions .pc-button{width:100%}.pc-filter-grid{grid-template-columns:1fr}.pc-boundary{align-items:start}.pc-sheet{width:100vw}.pc-dialog{border-radius:0;width:100vw;max-height:100dvh}.pc-dialog__body{max-height:calc(100dvh - 80px)}.pc-detail-section dl{grid-template-columns:1fr}.pc-detail-section dl div,.pc-detail-section dl div:nth-child(2n),.pc-detail-section dl div:nth-last-child(-n+2){border-right:0;border-bottom:1px solid var(--pc-border)}.pc-detail-section dl div:last-child{border-bottom:0}.pc-pagination__controls label{justify-content:flex-end;width:100%}.pc-policy-summary{grid-template-columns:1fr}.pc-policy-summary>div,.pc-policy-summary>div:nth-child(2n),.pc-policy-summary>div:nth-child(4){border-right:0}.pc-policy-editor>header{flex-direction:column;align-items:stretch}.pc-rule-editor,.pc-repository-form{grid-template-columns:1fr}.pc-rule-editor legend,.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1}.pc-inline-error{flex-direction:column;align-items:flex-start}}@media(prefers-reduced-motion:reduce){.pc-overlay{animation:none}}', up = "praxis-control-module-v0.5.0";
let Uf = 0;
function RA(n, l) {
  return tr(n, l, aw, /* @__PURE__ */ u.jsx(hT, { host: l }));
}
function EA(n, l) {
  return tr(n, l, "code.tool_policy.read", /* @__PURE__ */ u.jsx(pA, { host: l }));
}
function jA(n, l) {
  return tr(n, l, ow, /* @__PURE__ */ u.jsx(KT, { host: l }));
}
function DA(n, l) {
  return tr(n, l, rw, /* @__PURE__ */ u.jsx(ET, { host: l }));
}
function TA(n, l) {
  return tr(n, l, uw, /* @__PURE__ */ u.jsx(PT, { host: l }));
}
function AA(n, l) {
  return tr(n, l, pw, /* @__PURE__ */ u.jsx(cA, { host: l }));
}
function tr(n, l, r, o) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Control mount container is invalid");
  if (mw(l), !l.hasCapability(r)) throw new TypeError("Praxis Control capability is missing");
  OA(), Uf += 1;
  const d = cC.createRoot(n);
  d.render(o);
  let f = !0;
  return { unmount() {
    var p;
    f && (f = !1, d.unmount(), Uf -= 1, Uf === 0 && ((p = document.querySelector(`style[data-praxis-module="${up}"]`)) == null || p.remove()));
  } };
}
function OA() {
  if (document.querySelector(`style[data-praxis-module="${up}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = up, n.textContent = wA, document.head.append(n);
}
var _x;
(_x = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || _x.register({ moduleKey: "praxis-control", ownerService: "praxis-control", version: "0.5.0", exports: { mountPraxisControlResourcesModule: RA, mountPraxisControlRepositoriesModule: jA, mountPraxisControlInfrastructureModule: DA, mountPraxisControlEnvironmentsModule: TA, mountPraxisControlSessionsModule: AA, mountPraxisControlToolPolicyModule: EA } });
export {
  TA as mountPraxisControlEnvironmentsModule,
  DA as mountPraxisControlInfrastructureModule,
  jA as mountPraxisControlRepositoriesModule,
  RA as mountPraxisControlResourcesModule,
  AA as mountPraxisControlSessionsModule,
  EA as mountPraxisControlToolPolicyModule
};
