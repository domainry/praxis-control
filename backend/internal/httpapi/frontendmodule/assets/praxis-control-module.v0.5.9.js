var Ax = (n) => {
  throw TypeError(n);
};
var Ox = (n, l, r) => l.has(n) || Ax("Cannot " + r);
var Nt = (n, l, r) => (Ox(n, l, "read from private field"), r ? r.call(n) : l.get(n)), Nx = (n, l, r) => l.has(n) ? Ax("Cannot add the same private member more than once") : l instanceof WeakSet ? l.add(n) : l.set(n, r), mf = (n, l, r, o) => (Ox(n, l, "write to private field"), o ? o.call(n, r) : l.set(n, r), r);
function uw(n, l) {
  for (var r = 0; r < l.length; r++) {
    const o = l[r];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const c in o)
        if (c !== "default" && !(c in n)) {
          const f = Object.getOwnPropertyDescriptor(o, c);
          f && Object.defineProperty(n, c, f.get ? f : {
            enumerable: !0,
            get: () => o[c]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function dw(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var hf = { exports: {} }, Zr = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Mx;
function fw() {
  if (Mx) return Zr;
  Mx = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function r(o, c, f) {
    var p = null;
    if (f !== void 0 && (p = "" + f), c.key !== void 0 && (p = "" + c.key), "key" in c) {
      f = {};
      for (var g in c)
        g !== "key" && (f[g] = c[g]);
    } else f = c;
    return c = f.ref, {
      $$typeof: n,
      type: o,
      key: p,
      ref: c !== void 0 ? c : null,
      props: f
    };
  }
  return Zr.Fragment = l, Zr.jsx = r, Zr.jsxs = r, Zr;
}
var zx;
function pw() {
  return zx || (zx = 1, hf.exports = fw()), hf.exports;
}
var d = pw(), vf = { exports: {} }, Jr = {}, xf = { exports: {} }, yf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ix;
function gw() {
  return Ix || (Ix = 1, (function(n) {
    function l(K, ee) {
      var Z = K.length;
      K.push(ee);
      e: for (; 0 < Z; ) {
        var se = Z - 1 >>> 1, q = K[se];
        if (0 < c(q, ee))
          K[se] = ee, K[Z] = q, Z = se;
        else break e;
      }
    }
    function r(K) {
      return K.length === 0 ? null : K[0];
    }
    function o(K) {
      if (K.length === 0) return null;
      var ee = K[0], Z = K.pop();
      if (Z !== ee) {
        K[0] = Z;
        e: for (var se = 0, q = K.length, re = q >>> 1; se < re; ) {
          var Re = 2 * (se + 1) - 1, ce = K[Re], O = Re + 1, X = K[O];
          if (0 > c(ce, Z))
            O < q && 0 > c(X, ce) ? (K[se] = X, K[O] = Z, se = O) : (K[se] = ce, K[Re] = Z, se = Re);
          else if (O < q && 0 > c(X, Z))
            K[se] = X, K[O] = Z, se = O;
          else break e;
        }
      }
      return ee;
    }
    function c(K, ee) {
      var Z = K.sortIndex - ee.sortIndex;
      return Z !== 0 ? Z : K.id - ee.id;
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
    var m = [], v = [], S = 1, x = null, b = 3, _ = !1, E = !1, C = !1, R = !1, j = typeof setTimeout == "function" ? setTimeout : null, A = typeof clearTimeout == "function" ? clearTimeout : null, D = typeof setImmediate < "u" ? setImmediate : null;
    function N(K) {
      for (var ee = r(v); ee !== null; ) {
        if (ee.callback === null) o(v);
        else if (ee.startTime <= K)
          o(v), ee.sortIndex = ee.expirationTime, l(m, ee);
        else break;
        ee = r(v);
      }
    }
    function z(K) {
      if (C = !1, N(K), !E)
        if (r(m) !== null)
          E = !0, B || (B = !0, le());
        else {
          var ee = r(v);
          ee !== null && me(z, ee.startTime - K);
        }
    }
    var B = !1, L = -1, G = 5, k = -1;
    function Q() {
      return R ? !0 : !(n.unstable_now() - k < G);
    }
    function J() {
      if (R = !1, B) {
        var K = n.unstable_now();
        k = K;
        var ee = !0;
        try {
          e: {
            E = !1, C && (C = !1, A(L), L = -1), _ = !0;
            var Z = b;
            try {
              t: {
                for (N(K), x = r(m); x !== null && !(x.expirationTime > K && Q()); ) {
                  var se = x.callback;
                  if (typeof se == "function") {
                    x.callback = null, b = x.priorityLevel;
                    var q = se(
                      x.expirationTime <= K
                    );
                    if (K = n.unstable_now(), typeof q == "function") {
                      x.callback = q, N(K), ee = !0;
                      break t;
                    }
                    x === r(m) && o(m), N(K);
                  } else o(m);
                  x = r(m);
                }
                if (x !== null) ee = !0;
                else {
                  var re = r(v);
                  re !== null && me(
                    z,
                    re.startTime - K
                  ), ee = !1;
                }
              }
              break e;
            } finally {
              x = null, b = Z, _ = !1;
            }
            ee = void 0;
          }
        } finally {
          ee ? le() : B = !1;
        }
      }
    }
    var le;
    if (typeof D == "function")
      le = function() {
        D(J);
      };
    else if (typeof MessageChannel < "u") {
      var fe = new MessageChannel(), he = fe.port2;
      fe.port1.onmessage = J, le = function() {
        he.postMessage(null);
      };
    } else
      le = function() {
        j(J, 0);
      };
    function me(K, ee) {
      L = j(function() {
        K(n.unstable_now());
      }, ee);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(K) {
      K.callback = null;
    }, n.unstable_forceFrameRate = function(K) {
      0 > K || 125 < K ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : G = 0 < K ? Math.floor(1e3 / K) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return b;
    }, n.unstable_next = function(K) {
      switch (b) {
        case 1:
        case 2:
        case 3:
          var ee = 3;
          break;
        default:
          ee = b;
      }
      var Z = b;
      b = ee;
      try {
        return K();
      } finally {
        b = Z;
      }
    }, n.unstable_requestPaint = function() {
      R = !0;
    }, n.unstable_runWithPriority = function(K, ee) {
      switch (K) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          K = 3;
      }
      var Z = b;
      b = K;
      try {
        return ee();
      } finally {
        b = Z;
      }
    }, n.unstable_scheduleCallback = function(K, ee, Z) {
      var se = n.unstable_now();
      switch (typeof Z == "object" && Z !== null ? (Z = Z.delay, Z = typeof Z == "number" && 0 < Z ? se + Z : se) : Z = se, K) {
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
      return q = Z + q, K = {
        id: S++,
        callback: ee,
        priorityLevel: K,
        startTime: Z,
        expirationTime: q,
        sortIndex: -1
      }, Z > se ? (K.sortIndex = Z, l(v, K), r(m) === null && K === r(v) && (C ? (A(L), L = -1) : C = !0, me(z, Z - se))) : (K.sortIndex = q, l(m, K), E || _ || (E = !0, B || (B = !0, le()))), K;
    }, n.unstable_shouldYield = Q, n.unstable_wrapCallback = function(K) {
      var ee = b;
      return function() {
        var Z = b;
        b = ee;
        try {
          return K.apply(this, arguments);
        } finally {
          b = Z;
        }
      };
    };
  })(yf)), yf;
}
var Bx;
function mw() {
  return Bx || (Bx = 1, xf.exports = gw()), xf.exports;
}
var bf = { exports: {} }, _e = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Hx;
function hw() {
  if (Hx) return _e;
  Hx = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), c = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), p = Symbol.for("react.context"), g = Symbol.for("react.forward_ref"), m = Symbol.for("react.suspense"), v = Symbol.for("react.memo"), S = Symbol.for("react.lazy"), x = Symbol.for("react.activity"), b = Symbol.for("react.view_transition"), _ = Symbol.iterator;
  function E(O) {
    return O === null || typeof O != "object" ? null : (O = _ && O[_] || O["@@iterator"], typeof O == "function" ? O : null);
  }
  var C = {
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
  function A(O, X, te) {
    this.props = O, this.context = X, this.refs = j, this.updater = te || C;
  }
  A.prototype.isReactComponent = {}, A.prototype.setState = function(O, X) {
    if (typeof O != "object" && typeof O != "function" && O != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, O, X, "setState");
  }, A.prototype.forceUpdate = function(O) {
    this.updater.enqueueForceUpdate(this, O, "forceUpdate");
  };
  function D() {
  }
  D.prototype = A.prototype;
  function N(O, X, te) {
    this.props = O, this.context = X, this.refs = j, this.updater = te || C;
  }
  var z = N.prototype = new D();
  z.constructor = N, R(z, A.prototype), z.isPureReactComponent = !0;
  var B = Array.isArray;
  function L() {
  }
  var G = { H: null, A: null, T: null, S: null }, k = Object.prototype.hasOwnProperty;
  function Q(O, X, te) {
    var oe = te.ref;
    return {
      $$typeof: n,
      type: O,
      key: X,
      ref: oe !== void 0 ? oe : null,
      props: te
    };
  }
  function J(O, X) {
    return Q(O.type, X, O.props);
  }
  function le(O) {
    return typeof O == "object" && O !== null && O.$$typeof === n;
  }
  function fe(O) {
    var X = { "=": "=0", ":": "=2" };
    return "$" + O.replace(/[=:]/g, function(te) {
      return X[te];
    });
  }
  var he = /\/+/g;
  function me(O, X) {
    return typeof O == "object" && O !== null && O.key != null ? fe("" + O.key) : X.toString(36);
  }
  function K(O) {
    switch (O.status) {
      case "fulfilled":
        return O.value;
      case "rejected":
        throw O.reason;
      default:
        switch (typeof O.status == "string" ? O.then(L, L) : (O.status = "pending", O.then(
          function(X) {
            O.status === "pending" && (O.status = "fulfilled", O.value = X);
          },
          function(X) {
            O.status === "pending" && (O.status = "rejected", O.reason = X);
          }
        )), O.status) {
          case "fulfilled":
            return O.value;
          case "rejected":
            throw O.reason;
        }
    }
    throw O;
  }
  function ee(O, X, te, oe, xe) {
    var Ee = typeof O;
    (Ee === "undefined" || Ee === "boolean") && (O = null);
    var ae = !1;
    if (O === null) ae = !0;
    else
      switch (Ee) {
        case "bigint":
        case "string":
        case "number":
          ae = !0;
          break;
        case "object":
          switch (O.$$typeof) {
            case n:
            case l:
              ae = !0;
              break;
            case S:
              return ae = O._init, ee(
                ae(O._payload),
                X,
                te,
                oe,
                xe
              );
          }
      }
    if (ae)
      return xe = xe(O), ae = oe === "" ? "." + me(O, 0) : oe, B(xe) ? (te = "", ae != null && (te = ae.replace(he, "$&/") + "/"), ee(xe, X, te, "", function(Ce) {
        return Ce;
      })) : xe != null && (le(xe) && (xe = J(
        xe,
        te + (xe.key == null || O && O.key === xe.key ? "" : ("" + xe.key).replace(
          he,
          "$&/"
        ) + "/") + ae
      )), X.push(xe)), 1;
    ae = 0;
    var ne = oe === "" ? "." : oe + ":";
    if (B(O))
      for (var de = 0; de < O.length; de++)
        oe = O[de], Ee = ne + me(oe, de), ae += ee(
          oe,
          X,
          te,
          Ee,
          xe
        );
    else if (de = E(O), typeof de == "function")
      for (O = de.call(O), de = 0; !(oe = O.next()).done; )
        oe = oe.value, Ee = ne + me(oe, de++), ae += ee(
          oe,
          X,
          te,
          Ee,
          xe
        );
    else if (Ee === "object") {
      if (typeof O.then == "function")
        return ee(
          K(O),
          X,
          te,
          oe,
          xe
        );
      throw X = String(O), Error(
        "Objects are not valid as a React child (found: " + (X === "[object Object]" ? "object with keys {" + Object.keys(O).join(", ") + "}" : X) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return ae;
  }
  function Z(O, X, te) {
    if (O == null) return O;
    var oe = [], xe = 0;
    return ee(O, oe, "", "", function(Ee) {
      return X.call(te, Ee, xe++);
    }), oe;
  }
  function se(O) {
    if (O._status === -1) {
      var X = O._result, te = X();
      te.then(
        function(oe) {
          (O._status === 0 || O._status === -1) && (O._status = 1, O._result = oe, te.status === void 0 && (te.status = "fulfilled", te.value = oe));
        },
        function(oe) {
          (O._status === 0 || O._status === -1) && (O._status = 2, O._result = oe, te.status === void 0 && (te.status = "rejected", te.reason = oe));
        }
      ), O._status === -1 && (O._status = 0, O._result = te);
    }
    if (O._status === 1) return O._result.default;
    throw O._result;
  }
  var q = typeof reportError == "function" ? reportError : function(O) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var X = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof O == "object" && O !== null && typeof O.message == "string" ? String(O.message) : String(O),
        error: O
      });
      if (!window.dispatchEvent(X)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", O);
      return;
    }
    console.error(O);
  };
  function re(O) {
    var X = G.T, te = {};
    te.types = X !== null ? X.types : null, G.T = te;
    try {
      var oe = O(), xe = G.S;
      xe !== null && xe(te, oe), typeof oe == "object" && oe !== null && typeof oe.then == "function" && oe.then(L, q);
    } catch (Ee) {
      q(Ee);
    } finally {
      X !== null && te.types !== null && (X.types = te.types), G.T = X;
    }
  }
  function Re(O) {
    var X = G.T;
    if (X !== null) {
      var te = X.types;
      te === null ? X.types = [O] : te.indexOf(O) === -1 && te.push(O);
    } else re(Re.bind(null, O));
  }
  var ce = {
    map: Z,
    forEach: function(O, X, te) {
      Z(
        O,
        function() {
          X.apply(this, arguments);
        },
        te
      );
    },
    count: function(O) {
      var X = 0;
      return Z(O, function() {
        X++;
      }), X;
    },
    toArray: function(O) {
      return Z(O, function(X) {
        return X;
      }) || [];
    },
    only: function(O) {
      if (!le(O))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return O;
    }
  };
  return _e.Activity = x, _e.Children = ce, _e.Component = A, _e.Fragment = r, _e.Profiler = c, _e.PureComponent = N, _e.StrictMode = o, _e.Suspense = m, _e.ViewTransition = b, _e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, _e.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(O) {
      return G.H.useMemoCache(O);
    }
  }, _e.addTransitionType = Re, _e.cache = function(O) {
    return function() {
      return O.apply(null, arguments);
    };
  }, _e.cacheSignal = function() {
    return null;
  }, _e.cloneElement = function(O, X, te) {
    if (O == null)
      throw Error(
        "The argument must be a React element, but you passed " + O + "."
      );
    var oe = R({}, O.props), xe = O.key;
    if (X != null)
      for (Ee in X.key !== void 0 && (xe = "" + X.key), X)
        !k.call(X, Ee) || Ee === "key" || Ee === "__self" || Ee === "__source" || Ee === "ref" && X.ref === void 0 || (oe[Ee] = X[Ee]);
    var Ee = arguments.length - 2;
    if (Ee === 1) oe.children = te;
    else if (1 < Ee) {
      for (var ae = Array(Ee), ne = 0; ne < Ee; ne++)
        ae[ne] = arguments[ne + 2];
      oe.children = ae;
    }
    return Q(O.type, xe, oe);
  }, _e.createContext = function(O) {
    return O = {
      $$typeof: p,
      _currentValue: O,
      _currentValue2: O,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, O.Provider = O, O.Consumer = {
      $$typeof: f,
      _context: O
    }, O;
  }, _e.createElement = function(O, X, te) {
    var oe, xe = {}, Ee = null;
    if (X != null)
      for (oe in X.key !== void 0 && (Ee = "" + X.key), X)
        k.call(X, oe) && oe !== "key" && oe !== "__self" && oe !== "__source" && (xe[oe] = X[oe]);
    var ae = arguments.length - 2;
    if (ae === 1) xe.children = te;
    else if (1 < ae) {
      for (var ne = Array(ae), de = 0; de < ae; de++)
        ne[de] = arguments[de + 2];
      xe.children = ne;
    }
    if (O && O.defaultProps)
      for (oe in ae = O.defaultProps, ae)
        xe[oe] === void 0 && (xe[oe] = ae[oe]);
    return Q(O, Ee, xe);
  }, _e.createRef = function() {
    return { current: null };
  }, _e.forwardRef = function(O) {
    return { $$typeof: g, render: O };
  }, _e.isValidElement = le, _e.lazy = function(O) {
    return {
      $$typeof: S,
      _payload: { _status: -1, _result: O },
      _init: se
    };
  }, _e.memo = function(O, X) {
    return {
      $$typeof: v,
      type: O,
      compare: X === void 0 ? null : X
    };
  }, _e.startTransition = re, _e.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, _e.use = function(O) {
    return G.H.use(O);
  }, _e.useActionState = function(O, X, te) {
    return G.H.useActionState(O, X, te);
  }, _e.useCallback = function(O, X) {
    return G.H.useCallback(O, X);
  }, _e.useContext = function(O) {
    return G.H.useContext(O);
  }, _e.useDebugValue = function() {
  }, _e.useDeferredValue = function(O, X) {
    return G.H.useDeferredValue(O, X);
  }, _e.useEffect = function(O, X) {
    return G.H.useEffect(O, X);
  }, _e.useEffectEvent = function(O) {
    return G.H.useEffectEvent(O);
  }, _e.useId = function() {
    return G.H.useId();
  }, _e.useImperativeHandle = function(O, X, te) {
    return G.H.useImperativeHandle(O, X, te);
  }, _e.useInsertionEffect = function(O, X) {
    return G.H.useInsertionEffect(O, X);
  }, _e.useLayoutEffect = function(O, X) {
    return G.H.useLayoutEffect(O, X);
  }, _e.useMemo = function(O, X) {
    return G.H.useMemo(O, X);
  }, _e.useOptimistic = function(O, X) {
    return G.H.useOptimistic(O, X);
  }, _e.useReducer = function(O, X, te) {
    return G.H.useReducer(O, X, te);
  }, _e.useRef = function(O) {
    return G.H.useRef(O);
  }, _e.useState = function(O) {
    return G.H.useState(O);
  }, _e.useSyncExternalStore = function(O, X, te) {
    return G.H.useSyncExternalStore(
      O,
      X,
      te
    );
  }, _e.useTransition = function() {
    return G.H.useTransition();
  }, _e.version = "19.3.1", _e;
}
var Px;
function vp() {
  return Px || (Px = 1, bf.exports = hw()), bf.exports;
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
var Lx;
function vw() {
  if (Lx) return Mt;
  Lx = 1;
  var n = vp();
  function l(S) {
    var x = "https://react.dev/errors/" + S;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var b = 2; b < arguments.length; b++)
        x += "&args[]=" + encodeURIComponent(arguments[b]);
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
  }, c = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function g(S, x, b) {
    var _ = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: _ == null ? null : _ === p ? p : "" + _,
      children: S,
      containerInfo: x,
      implementation: b
    };
  }
  var m = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function v(S, x) {
    if (S === "font") return "";
    if (typeof x == "string")
      return x === "use-credentials" ? x : "";
  }
  return Mt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Mt.browser = function(S) {
    return { $$typeof: f, _reason: S };
  }, Mt.createPortal = function(S, x) {
    var b = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!x || x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11)
      throw Error(l(299));
    return g(S, x, null, b);
  }, Mt.flushSync = function(S) {
    var x = m.T, b = o.p;
    try {
      if (m.T = null, o.p = 2, S) return S();
    } finally {
      m.T = x, o.p = b, o.d.f();
    }
  }, Mt.preconnect = function(S, x) {
    typeof S == "string" && (x ? (x = x.crossOrigin, x = typeof x == "string" ? x === "use-credentials" ? x : "" : void 0) : x = null, o.d.C(S, x));
  }, Mt.prefetchDNS = function(S) {
    typeof S == "string" && o.d.D(S);
  }, Mt.preinit = function(S, x) {
    if (typeof S == "string" && x && typeof x.as == "string") {
      var b = x.as, _ = v(b, x.crossOrigin), E = typeof x.integrity == "string" ? x.integrity : void 0, C = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
      b === "style" ? o.d.S(
        S,
        typeof x.precedence == "string" ? x.precedence : void 0,
        {
          crossOrigin: _,
          integrity: E,
          fetchPriority: C
        }
      ) : b === "script" && o.d.X(S, {
        crossOrigin: _,
        integrity: E,
        fetchPriority: C,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0
      });
    }
  }, Mt.preinitModule = function(S, x) {
    if (typeof S == "string")
      if (typeof x == "object" && x !== null) {
        if (x.as == null || x.as === "script") {
          var b = v(
            x.as,
            x.crossOrigin
          );
          o.d.M(S, {
            crossOrigin: b,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
          });
        }
      } else x == null && o.d.M(S);
  }, Mt.preload = function(S, x) {
    if (typeof S == "string" && typeof x == "object" && x !== null && typeof x.as == "string") {
      var b = x.as, _ = v(b, x.crossOrigin);
      o.d.L(S, b, {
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
        var b = v(x.as, x.crossOrigin);
        o.d.m(S, {
          as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
          crossOrigin: b,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
        });
      } else o.d.m(S);
  }, Mt.requestFormReset = function(S) {
    o.d.r(S);
  }, Mt.unstable_batchedUpdates = function(S, x) {
    return S(x);
  }, Mt.useFormState = function(S, x, b) {
    return m.H.useFormState(S, x, b);
  }, Mt.useFormStatus = function() {
    return m.H.useHostTransitionStatus();
  }, Mt.version = "19.3.1", Mt;
}
var kx;
function My() {
  if (kx) return Sf.exports;
  kx = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), Sf.exports = vw(), Sf.exports;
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
var Ux;
function xw() {
  if (Ux) return Jr;
  Ux = 1;
  var n = mw(), l = vp(), r = My();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c(e) {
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
  function m(e) {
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
      var u = s.alternate;
      if (u === null) {
        if (a = s.return, a !== null) {
          i = a;
          continue;
        }
        break;
      }
      if (s.child === u.child) {
        for (u = s.child; u; ) {
          if (u === i) return m(s), e;
          if (u === a) return m(s), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (i.return !== a.return) i = s, a = u;
      else {
        for (var h = !1, w = s.child; w; ) {
          if (w === i) {
            h = !0, i = s, a = u;
            break;
          }
          if (w === a) {
            h = !0, a = s, i = u;
            break;
          }
          w = w.sibling;
        }
        if (!h) {
          for (w = u.child; w; ) {
            if (w === i) {
              h = !0, i = u, a = s;
              break;
            }
            if (w === a) {
              h = !0, a = u, i = s;
              break;
            }
            w = w.sibling;
          }
          if (!h) throw Error(o(189));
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
  function x(e, t, i, a, s, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, a, s, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && x(
        e.child,
        t,
        i,
        a,
        s,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function b(e) {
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
    var t = [null, null], i = b(e);
    return i === null || C(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function C(e, t, i, a) {
    for (; i !== null; ) {
      if (i === t) a.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (a.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && C(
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
  function z(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function B(e, t, i) {
    for (var a = 0, s = e; s; s = i(s)) a++;
    s = 0;
    for (var u = t; u; u = i(u)) s++;
    for (; 0 < a - s; ) e = i(e), a--;
    for (; 0 < s - a; ) t = i(t), s--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var L = Object.assign, G = Symbol.for("react.element"), k = Symbol.for("react.transitional.element"), Q = Symbol.for("react.portal"), J = Symbol.for("react.fragment"), le = Symbol.for("react.strict_mode"), fe = Symbol.for("react.profiler"), he = Symbol.for("react.consumer"), me = Symbol.for("react.context"), K = Symbol.for("react.forward_ref"), ee = Symbol.for("react.suspense"), Z = Symbol.for("react.suspense_list"), se = Symbol.for("react.memo"), q = Symbol.for("react.lazy"), re = Symbol.for("react.activity"), Re = Symbol.for("react.legacy_hidden"), ce = Symbol.for("react.memo_cache_sentinel"), O = Symbol.for("react.view_transition"), X = Symbol.for("react.recoverable"), te = Symbol.iterator;
  function oe(e) {
    return e === null || typeof e != "object" ? null : (e = te && e[te] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var xe = Symbol.for("react.client.reference");
  function Ee(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === xe ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case J:
        return "Fragment";
      case fe:
        return "Profiler";
      case le:
        return "StrictMode";
      case ee:
        return "Suspense";
      case Z:
        return "SuspenseList";
      case re:
        return "Activity";
      case O:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Q:
          return "Portal";
        case me:
          return e.displayName || "Context";
        case he:
          return (e._context.displayName || "Context") + ".Consumer";
        case K:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case se:
          return t = e.displayName || null, t !== null ? t : Ee(e.type) || "Memo";
        case q:
          t = e._payload, e = e._init;
          try {
            return Ee(e(t));
          } catch {
          }
      }
    return null;
  }
  var ae = Array.isArray, ne = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, de = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ce = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Oe = [], ze = -1;
  function yt(e) {
    return { current: e };
  }
  function We(e) {
    0 > ze || (e.current = Oe[ze], Oe[ze] = null, ze--);
  }
  function Le(e, t) {
    ze++, Oe[ze] = e.current, e.current = t;
  }
  var fn = yt(null), hl = yt(null), In = yt(null), ni = yt(null);
  function ho(e, t) {
    switch (Le(In, t), Le(hl, e), Le(fn, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Lv(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Lv(t), e = kv(t, e);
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
    We(fn), Le(fn, e);
  }
  function Ql() {
    We(fn), We(hl), We(In);
  }
  function zc(e) {
    var t = e.memoizedState;
    t !== null && (Ba._currentValue = t.memoizedState, Le(ni, e)), t = fn.current;
    var i = kv(t, e.type);
    t !== i && (Le(hl, e), Le(fn, i));
  }
  function vo(e) {
    hl.current === e && (We(fn), We(hl)), ni.current === e && (We(ni), Ba._currentValue = Ce);
  }
  var Ic, rg;
  function Ai(e) {
    if (Ic === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        Ic = t && t[1] || "", rg = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Ic + e + rg;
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
                } catch (ie) {
                  var I = ie;
                }
                Reflect.construct(e, [], Y);
              } else {
                try {
                  Y.call();
                } catch (ie) {
                  I = ie;
                }
                Y = !1;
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
                  }), Y = !0, new e();
                } finally {
                  Y && (V !== void 0 ? Object.defineProperty(e.prototype, "props", V) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ie) {
                I = ie;
              }
              (Y = e()) && typeof Y.catch == "function" && Y.catch(function() {
              });
            }
          } catch (ie) {
            if (ie && I && typeof ie.stack == "string")
              return [ie.stack, I.stack];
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
      var u = a.DetermineComponentFrameRoot(), h = u[0], w = u[1];
      if (h && w) {
        var T = h.split(`
`), P = w.split(`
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
  function gS(e, t) {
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
  function og(e) {
    try {
      var t = "", i = null;
      do
        t += gS(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var Pc = Object.prototype.hasOwnProperty, Lc = n.unstable_scheduleCallback, kc = n.unstable_cancelCallback, mS = n.unstable_shouldYield, hS = n.unstable_requestPaint, Zt = n.unstable_now, vS = n.unstable_getCurrentPriorityLevel, sg = n.unstable_ImmediatePriority, cg = n.unstable_UserBlockingPriority, xo = n.unstable_NormalPriority, xS = n.unstable_LowPriority, ug = n.unstable_IdlePriority, yS = n.log, bS = n.unstable_setDisableYieldValue, lr = null, Jt = null;
  function Oi(e) {
    if (typeof yS == "function" && bS(e), Jt && typeof Jt.setStrictMode == "function")
      try {
        Jt.setStrictMode(lr, e);
      } catch {
      }
  }
  var Wt = Math.clz32 ? Math.clz32 : wS, SS = Math.log, _S = Math.LN2;
  function wS(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (SS(e) / _S | 0) | 0;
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
    var s = 0, u = e.suspendedLanes, h = e.pingedLanes;
    e = e.warmLanes;
    var w = a & 134217727;
    return w !== 0 ? (a = w & ~u, a !== 0 ? s = vl(a) : (h &= w, h !== 0 ? s = vl(h) : i || (i = w & ~e, i !== 0 && (s = vl(i))))) : (w = a & ~u, w !== 0 ? s = vl(w) : h !== 0 ? s = vl(h) : i || (i = a & ~e, i !== 0 && (s = vl(i)))), s === 0 ? 0 : t !== 0 && t !== s && (t & u) === 0 && (u = s & -s, i = t & -t, u >= i || u === 32 && (i & 4194048) !== 0) ? t : s;
  }
  function ar(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function dg(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var a = 31 - Wt(i), s = 1 << a;
        t |= e[a], i &= ~s;
      }
    return t;
  }
  function CS(e, t) {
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
  function fg() {
    var e = So;
    return So <<= 1, (So & 62914560) === 0 && (So = 4194304), e;
  }
  function Uc(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function rr(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function RS(e, t, i, a, s, u) {
    var h = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var w = e.entanglements, T = e.expirationTimes, P = e.hiddenUpdates;
    for (i = h & ~i; 0 < i; ) {
      var F = 31 - Wt(i), Y = 1 << F;
      w[F] = 0, T[F] = -1;
      var I = P[F];
      if (I !== null)
        for (P[F] = null, F = 0; F < I.length; F++) {
          var V = I[F];
          V !== null && (V.lane &= -536870913);
        }
      i &= ~Y;
    }
    a !== 0 && pg(e, a, 0), u !== 0 && s === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(h & ~t));
  }
  function pg(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - Wt(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | i & 261930;
  }
  function gg(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var a = 31 - Wt(i), s = 1 << a;
      s & t | e[a] & t && (e[a] |= t), i &= ~s;
    }
  }
  function mg(e, t) {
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
  function hg() {
    var e = de.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : wx(e.type));
  }
  function vg(e, t) {
    var i = de.p;
    try {
      return de.p = e, t();
    } finally {
      de.p = i;
    }
  }
  var ii = Math.random().toString(36).slice(2), Et = "__reactFiber$" + ii, kt = "__reactProps$" + ii, Kl = "__reactContainer$" + ii, xg = "__reactEvents$" + ii, ES = "__reactListeners$" + ii, jS = "__reactHandles$" + ii, yg = "__reactResources$" + ii, or = "__reactMarker$" + ii, wo = "__reactLoad$" + ii;
  function Co(e) {
    delete e[Et], delete e[kt], delete e[ES], delete e[jS];
  }
  function xl(e) {
    var t;
    if (t = e[Et]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[Kl] || i[Et]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = ix(e); e !== null; ) {
            if (i = e[Et]) return i;
            e = ix(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Zl(e) {
    if (e = e[Et] || e[Kl]) {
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
    var t = e[yg];
    return t || (t = e[yg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function bt(e) {
    e[or] = !0;
  }
  function bg(e) {
    e[wo] = void 0;
  }
  var Sg = /* @__PURE__ */ new Set(), _g = {};
  function yl(e, t) {
    Wl(e, t), Wl(e + "Capture", t);
  }
  function Wl(e, t) {
    for (_g[e] = t, e = 0; e < t.length; e++)
      Sg.add(t[e]);
  }
  var DS = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), wg = {}, Cg = {};
  function TS(e) {
    return Pc.call(Cg, e) ? !0 : Pc.call(wg, e) ? !1 : DS.test(e) ? Cg[e] = !0 : (wg[e] = !0, !1);
  }
  var ke = !1;
  function Rg() {
    var e = ke;
    return ke = !1, e;
  }
  function Ro(e, t, i) {
    if (TS(t))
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
  function Eg(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function AS(e, t, i) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var s = a.get, u = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return s.call(this);
        },
        set: function(h) {
          i = "" + h, u.call(this, h);
        }
      }), Object.defineProperty(e, t, {
        enumerable: a.enumerable
      }), {
        getValue: function() {
          return i;
        },
        setValue: function(h) {
          i = "" + h;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Gc(e) {
    if (!e._valueTracker) {
      var t = Eg(e) ? "checked" : "value";
      e._valueTracker = AS(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function jg(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), a = "";
    return e && (a = Eg(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== i ? (t.setValue(e), !0) : !1;
  }
  var OS = /[\n"\\]/g;
  function pn(e) {
    return e.replace(
      OS,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function qc(e, t, i, a, s, u, h, w) {
    e.name = "", h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" ? e.type = h : e.removeAttribute("type"), t != null ? h === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + en(t)) : e.value !== "" + en(t) && (e.value = "" + en(t)) : h !== "submit" && h !== "reset" || e.removeAttribute("value"), t != null ? h === "number" && e.value == t ? $c(e, en(e.value)) : $c(e, en(t)) : i != null ? $c(e, en(i)) : a != null && e.removeAttribute("value"), s == null && u != null && (e.defaultChecked = !!u), s != null && (e.checked = s && typeof s != "function" && typeof s != "symbol"), w != null && typeof w != "function" && typeof w != "symbol" && typeof w != "boolean" ? e.name = "" + en(w) : e.removeAttribute("name");
  }
  function Dg(e, t, i, a, s, u, h, w) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || i != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        Gc(e);
        return;
      }
      i = i != null ? "" + en(i) : "", t = t != null ? "" + en(t) : i, w || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? s, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = w ? e.checked : !!a, e.defaultChecked = !!a, h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" && (e.name = h), Gc(e);
  }
  function $c(e, t) {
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
  function Tg(e, t, i) {
    if (t != null && (t = "" + en(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + en(i) : "";
  }
  function Ag(e, t, i, a) {
    if (t == null) {
      if (a != null) {
        if (i != null) throw Error(o(92));
        if (ae(a)) {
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
  var NS = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Og(e, t, i) {
    var a = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, i) : typeof i != "number" || i === 0 || NS.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Ng(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var a in i)
        !i.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", ke = !0);
      for (var s in t)
        a = t[s], t.hasOwnProperty(s) && i[s] !== a && (Og(e, s, a), ke = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && Og(e, u, t[u]);
  }
  function Yc(e) {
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
  var MS = /* @__PURE__ */ new Map([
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
  ]), zS = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function jo(e) {
    return zS.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Bn() {
  }
  var Xc = null;
  function Qc(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var na = null, ia = null;
  function Mg(e) {
    var t = Zl(e);
    if (t && (e = t.stateNode)) {
      var i = e[kt] || null;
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
                var s = a[kt] || null;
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
              a = i[t], a.form === e.form && jg(a);
          }
          break e;
        case "textarea":
          Tg(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && ea(e, !!i.multiple, t, !1);
      }
    }
  }
  var Kc = !1;
  function zg(e, t, i) {
    if (Kc) return e(t, i);
    Kc = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (Kc = !1, (na !== null || ia !== null) && (js(), na && (t = na, e = ia, ia = na = null, Mg(t), e)))
        for (t = 0; t < e.length; t++) Mg(e[t]);
    }
  }
  function cr(e, t) {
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
  var ai = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Zc = !1;
  if (ai)
    try {
      var ur = {};
      Object.defineProperty(ur, "passive", {
        get: function() {
          Zc = !0;
        }
      }), window.addEventListener("test", ur, ur), window.removeEventListener("test", ur, ur);
    } catch {
      Zc = !1;
    }
  var Ni = null, Jc = null, Do = null;
  function Ig() {
    if (Do) return Do;
    var e, t = Jc, i = t.length, a, s = "value" in Ni ? Ni.value : Ni.textContent, u = s.length;
    for (e = 0; e < i && t[e] === s[e]; e++) ;
    var h = i - e;
    for (a = 1; a <= h && t[i - a] === s[u - a]; a++) ;
    return Do = s.slice(e, 1 < a ? 1 - a : void 0);
  }
  function To(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Ao() {
    return !0;
  }
  function Bg() {
    return !1;
  }
  function Bt(e) {
    function t(i, a, s, u, h) {
      this._reactName = i, this._targetInst = s, this.type = a, this.nativeEvent = u, this.target = h, this.currentTarget = null;
      for (var w in e)
        e.hasOwnProperty(w) && (i = e[w], this[w] = i ? i(u) : u[w]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? Ao : Bg, this.isPropagationStopped = Bg, this;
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
  }, Oo = Bt(Mi), dr = L({}, Mi, { view: 0, detail: 0 }), IS = Bt(dr), Wc, eu, fr, No = L({}, dr, {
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
  }), Hg = Bt(No), BS = L({}, No, { dataTransfer: 0 }), HS = Bt(BS), PS = L({}, dr, { relatedTarget: 0 }), tu = Bt(PS), LS = L({}, Mi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), kS = Bt(LS), US = L({}, Mi, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), VS = Bt(US), FS = L({}, Mi, { data: 0 }), Pg = Bt(FS), GS = {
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
  }, qS = {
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
  }, $S = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function YS(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = $S[e]) ? !!t[e] : !1;
  }
  function nu() {
    return YS;
  }
  var XS = L({}, dr, {
    key: function(e) {
      if (e.key) {
        var t = GS[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = To(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? qS[e.keyCode] || "Unidentified" : "";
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
  }), QS = Bt(XS), KS = L({}, No, {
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
  }), Lg = Bt(KS), ZS = L({}, Mi, { submitter: 0 }), JS = Bt(ZS), WS = L({}, dr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: nu
  }), e_ = Bt(WS), t_ = L({}, Mi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), n_ = Bt(t_), i_ = L({}, No, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), l_ = Bt(i_), a_ = L({}, Mi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), r_ = Bt(a_), o_ = [9, 13, 27, 32], iu = ai && "CompositionEvent" in window, pr = null;
  ai && "documentMode" in document && (pr = document.documentMode);
  var s_ = ai && "TextEvent" in window && !pr, kg = ai && (!iu || pr && 8 < pr && 11 >= pr), Ug = " ", Vg = !1;
  function Fg(e, t) {
    switch (e) {
      case "keyup":
        return o_.indexOf(t.keyCode) !== -1;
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
  function Gg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var la = !1;
  function c_(e, t) {
    switch (e) {
      case "compositionend":
        return Gg(t);
      case "keypress":
        return t.which !== 32 ? null : (Vg = !0, Ug);
      case "textInput":
        return e = t.data, e === Ug && Vg ? null : e;
      default:
        return null;
    }
  }
  function u_(e, t) {
    if (la)
      return e === "compositionend" || !iu && Fg(e, t) ? (e = Ig(), Do = Jc = Ni = null, la = !1, e) : null;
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
        return kg && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var d_ = {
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
  function qg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!d_[e.type] : t === "textarea";
  }
  function $g(e, t, i, a) {
    na ? ia ? ia.push(a) : ia = [a] : na = a, t = Ms(t, "onChange"), 0 < t.length && (i = new Oo(
      "onChange",
      "change",
      null,
      i,
      a
    ), e.push({ event: i, listeners: t }));
  }
  var gr = null, mr = null;
  function f_(e) {
    Mv(e, 0);
  }
  function Mo(e) {
    var t = sr(e);
    if (jg(t)) return e;
  }
  function Yg(e, t) {
    if (e === "change") return t;
  }
  var Xg = !1;
  if (ai) {
    var lu;
    if (ai) {
      var au = "oninput" in document;
      if (!au) {
        var Qg = document.createElement("div");
        Qg.setAttribute("oninput", "return;"), au = typeof Qg.oninput == "function";
      }
      lu = au;
    } else lu = !1;
    Xg = lu && (!document.documentMode || 9 < document.documentMode);
  }
  function Kg() {
    gr && (gr.detachEvent("onpropertychange", Zg), mr = gr = null);
  }
  function Zg(e) {
    if (e.propertyName === "value" && Mo(mr)) {
      var t = [];
      $g(
        t,
        mr,
        e,
        Qc(e)
      ), zg(f_, t);
    }
  }
  function p_(e, t, i) {
    e === "focusin" ? (Kg(), gr = t, mr = i, gr.attachEvent("onpropertychange", Zg)) : e === "focusout" && Kg();
  }
  function g_(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Mo(mr);
  }
  function m_(e, t) {
    if (e === "click") return Mo(t);
  }
  function h_(e, t) {
    if (e === "input" || e === "change")
      return Mo(t);
  }
  function v_(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var tn = typeof Object.is == "function" ? Object.is : v_;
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
  function Jg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Wg(e, t) {
    var i = Jg(e);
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
      i = Jg(i);
    }
  }
  function em(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? em(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function tm(e) {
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
  var x_ = ai && "documentMode" in document && 11 >= document.documentMode, aa = null, su = null, vr = null, cu = !1;
  function nm(e, t, i) {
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
  }, uu = {}, im = {};
  ai && (im = document.createElement("div").style, "AnimationEvent" in window || (delete ra.animationend.animation, delete ra.animationiteration.animation, delete ra.animationstart.animation), "TransitionEvent" in window || delete ra.transitionend.transition);
  function Sl(e) {
    if (uu[e]) return uu[e];
    if (!ra[e]) return e;
    var t = ra[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in im)
        return uu[e] = t[i];
    return e;
  }
  var lm = Sl("animationend"), am = Sl("animationiteration"), rm = Sl("animationstart"), y_ = Sl("transitionrun"), b_ = Sl("transitionstart"), S_ = Sl("transitioncancel"), om = Sl("transitionend"), sm = /* @__PURE__ */ new Map(), du = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  du.push("scrollEnd");
  function En(e, t) {
    sm.set(e, t), yl(t, [e]);
  }
  var __ = 0;
  function ri(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = An.identifierPrefix;
    var i = __++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function cm(e) {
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
  function oi(e, t) {
    return e = cm(e), t = cm(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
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
      var u = gn[t];
      if (gn[t++] = null, a !== null && s !== null) {
        var h = a.pending;
        h === null ? s.next = s : (s.next = h.next, h.next = s), a.pending = s;
      }
      u !== 0 && um(i, s, u);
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
  function um(e, t, i) {
    e.lanes |= i;
    var a = e.alternate;
    a !== null && (a.lanes |= i);
    for (var s = !1, u = e.return; u !== null; )
      u.childLanes |= i, a = u.alternate, a !== null && (a.childLanes |= i), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (s = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, s && t !== null && (s = 31 - Wt(i), e = u.hiddenUpdates, a = e[s], a === null ? e[s] = [t] : a.push(t), t.lane = i | 536870912), u) : null;
  }
  function Ho(e) {
    if (50 < Lr)
      throw Lr = 0, Es = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var sa = {};
  function w_(e, t, i, a) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ut(e, t, i, a) {
    return new w_(e, t, i, a);
  }
  function gu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function si(e, t) {
    var i = e.alternate;
    return i === null ? (i = Ut(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function dm(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Po(e, t, i, a, s, u) {
    var h = 0;
    if (a = e, typeof a == "function") gu(a) && (h = 1);
    else if (typeof a == "string")
      h = Z1(
        e,
        i,
        fn.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case re:
          return e = Ut(31, i, t, s), e.elementType = re, e.lanes = u, e;
        case J:
          return wl(i.children, s, u, t);
        case le:
          h = 8, s |= 24;
          break;
        case fe:
          return e = Ut(12, i, t, s | 2), e.elementType = fe, e.lanes = u, e;
        case ee:
          return e = Ut(13, i, t, s), e.elementType = ee, e.lanes = u, e;
        case Z:
          return e = Ut(19, i, t, s), e.elementType = Z, e.lanes = u, e;
        case Re:
        case O:
          return e = s | 32, e = Ut(30, i, t, e), e.elementType = O, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case me:
                h = 10;
                break e;
              case he:
                h = 9;
                break e;
              case K:
                h = 11;
                break e;
              case se:
                h = 14;
                break e;
              case q:
                h = 16, a = null;
                break e;
            }
          h = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = Ut(h, i, t, s), t.elementType = e, t.type = a, t.lanes = u, t;
  }
  function wl(e, t, i, a) {
    return e = Ut(7, e, a, t), e.lanes = i, e;
  }
  function mu(e, t, i) {
    return e = Ut(6, e, null, t), e.lanes = i, e;
  }
  function fm(e) {
    var t = Ut(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function hu(e, t, i) {
    return t = Ut(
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
  var pm = /* @__PURE__ */ new WeakMap();
  function mn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = pm.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: og(t)
      }, pm.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: og(t)
    };
  }
  var ca = [], ua = 0, Lo = null, xr = 0, hn = [], vn = 0, zi = null, Hn = 1, Pn = "";
  function ci(e, t) {
    ca[ua++] = xr, ca[ua++] = Lo, Lo = e, xr = t;
  }
  function gm(e, t, i) {
    hn[vn++] = Hn, hn[vn++] = Pn, hn[vn++] = zi, zi = e;
    var a = Hn;
    e = Pn;
    var s = 32 - Wt(a) - 1;
    a &= ~(1 << s), i += 1;
    var u = 32 - Wt(t) + s;
    if (30 < u) {
      var h = s - s % 5;
      u = (a & (1 << h) - 1).toString(32), a >>= h, s -= h, Hn = 1 << 32 - Wt(t) + s | i << s | a, Pn = u + e;
    } else
      Hn = 1 << u | i << s | a, Pn = e;
  }
  function ko(e) {
    e.return !== null && (ci(e, 1), gm(e, 1, 0));
  }
  function vu(e) {
    for (; e === Lo; )
      Lo = ca[--ua], ca[ua] = null, xr = ca[--ua], ca[ua] = null;
    for (; e === zi; )
      zi = hn[--vn], hn[vn] = null, Pn = hn[--vn], hn[vn] = null, Hn = hn[--vn], hn[vn] = null;
  }
  function mm(e, t) {
    hn[vn++] = Hn, hn[vn++] = Pn, hn[vn++] = zi, Hn = t.id, Pn = t.overflow, zi = e;
  }
  var St = null, Ke = null, Ae = !1, Ii = null, xn = !1, xu = Error(o(519));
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
  function hm(e) {
    var t = e.stateNode, i = e.type, a = e.memoizedProps;
    switch (t[Et] = e, t[kt] = a, i) {
      case "dialog":
        Me("cancel", t), Me("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Me("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < Ur.length; i++)
          Me(Ur[i], t);
        break;
      case "source":
        Me("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Me("error", t), Me("load", t);
        break;
      case "details":
        Me("toggle", t);
        break;
      case "input":
        Me("invalid", t), Dg(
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
        Me("invalid", t);
        break;
      case "textarea":
        Me("invalid", t), Ag(t, a.value, a.defaultValue, a.children);
    }
    i = a.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || a.suppressHydrationWarning === !0 || Hv(t.textContent, i) ? (a.popover != null && (Me("beforetoggle", t), Me("toggle", t)), a.onScroll != null && Me("scroll", t), a.onScrollEnd != null && Me("scrollend", t), a.onClick != null && (t.onclick = Bn), t = !0) : t = !1, t || Bi(e, !0);
  }
  function Uo(e) {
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
    if (!Ae) return Uo(e), Ae = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || Xd(e.type, e.memoizedProps)), i = !i), i && Ke && Bi(e), Uo(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Ke = nx(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Ke = nx(e);
    } else
      t === 27 ? (t = Ke, Ji(e.type) ? (e = lf, lf = null, Ke = e) : Ke = t) : Ke = St ? bn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Cl() {
    Ke = St = null, Ae = !1;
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
  var bu = yt(null), Rl = null, ui = null;
  function Hi(e, t, i) {
    Le(bu, t._currentValue), t._currentValue = i;
  }
  function di(e) {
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
      var u = s.dependencies;
      if (u !== null) {
        var h = s.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var w = u;
          u = s;
          for (var T = 0; T < t.length; T++)
            if (w.context === t[T]) {
              u.lanes |= i, w = u.alternate, w !== null && (w.lanes |= i), Vo(
                u.return,
                i,
                e
              ), a || (h = null);
              break e;
            }
          u = w.next;
        }
      } else if (s.tag === 18) {
        if (h = s.return, h === null) throw Error(o(341));
        h.lanes |= i, u = h.alternate, u !== null && (u.lanes |= i), Vo(h, i, e), h = null;
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null ? (s.lanes |= i, h = s.alternate, h !== null && (h.lanes |= i), Vo(
          s.return,
          i,
          e
        ), h = s.child, h = h !== null ? h.sibling : null) : h = s.child;
      if (h !== null) h.return = s;
      else
        for (h = s; h !== null; ) {
          if (h === e) {
            h = null;
            break;
          }
          if (s = h.sibling, s !== null) {
            s.return = h.return, h = s;
            break;
          }
          h = h.return;
        }
      s = h;
    }
  }
  function El(e, t, i, a) {
    e = null;
    for (var s = t, u = !1; s !== null; ) {
      if (!u) {
        if ((s.flags & 524288) !== 0) u = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var h = s.alternate;
        if (h === null) throw Error(o(387));
        if (h = h.memoizedProps, h !== null) {
          var w = s.type;
          tn(s.pendingProps.value, h.value) || (e !== null ? e.push(w) : e = [w]);
        }
      } else if (s === ni.current) {
        if (h = s.alternate, h === null) throw Error(o(387));
        h.memoizedState.memoizedState !== s.memoizedState.memoizedState && (e !== null ? e.push(Ba) : e = [Ba]);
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
    Rl = e, ui = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function jt(e) {
    return vm(Rl, e);
  }
  function Go(e, t) {
    return Rl === null && jl(e), vm(e, t);
  }
  function vm(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, ui === null) {
      if (e === null) throw Error(o(308));
      ui = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ui = ui.next = t;
    return i;
  }
  var C_ = typeof AbortController < "u" ? AbortController : function() {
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
  }, R_ = n.unstable_scheduleCallback, E_ = n.unstable_NormalPriority, dt = {
    $$typeof: me,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function _u() {
    return {
      controller: new C_(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function br(e) {
    e.refCount--, e.refCount === 0 && R_(E_, function() {
      e.controller.abort();
    });
  }
  function xm(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        i.indexOf(a) === -1 && i.push(a);
      }
    }
  }
  var Sr = null;
  function j_(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var _r = null, wu = 0, Dl = 0, fa = null;
  function D_(e, t) {
    if (_r === null) {
      var i = _r = [];
      wu = 0, Dl = Ld(), fa = {
        status: "pending",
        value: void 0,
        then: function(a) {
          i.push(a);
        }
      };
    }
    return wu++, t.then(ym, ym), t;
  }
  function ym() {
    if (--wu === 0 && (Sr = null, _r !== null)) {
      fa !== null && (fa.status = "fulfilled");
      var e = _r;
      _r = null, Dl = 0, fa = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function T_(e, t) {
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
  var bm = ne.S;
  ne.S = function(e, t) {
    if (fv = Zt(), typeof t == "object" && t !== null && typeof t.then == "function" && D_(e, t), Sr !== null)
      for (var i = Aa; i !== null; )
        xm(i, Sr), i = i.next;
    if (i = e.types, i !== null) {
      for (var a = Aa; a !== null; )
        xm(a, i), a = a.next;
      if (Dl !== 0) {
        a = Sr, a === null && (a = Sr = []);
        for (var s = 0; s < i.length; s++) {
          var u = i[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    bm !== null && bm(e, t);
  };
  var Tl = yt(null);
  function Cu() {
    var e = Tl.current;
    return e !== null ? e : Qe.pooledCache;
  }
  function qo(e, t) {
    t === null ? Le(Tl, Tl.current) : Le(Tl, t.pool);
  }
  function Sm() {
    var e = Cu();
    return e === null ? null : { parent: dt._currentValue, pool: e };
  }
  var pa = Error(o(460)), Ru = Error(o(474)), $o = Error(o(542)), Yo = { then: function() {
  } };
  function _m(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function wm(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Bn, Bn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Rm(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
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
            throw e = t.reason, Rm(e), e;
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
  function Cm() {
    if (Ol === null) throw Error(o(459));
    var e = Ol;
    return Ol = null, e;
  }
  function Rm(e) {
    if (e === pa || e === $o)
      throw Error(o(483));
  }
  var ga = null, wr = 0;
  function Xo(e) {
    var t = wr;
    return wr += 1, ga === null && (ga = []), wm(ga, e, t);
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
  function Em(e) {
    function t(H, M) {
      if (e) {
        var U = H.deletions;
        U === null ? (H.deletions = [M], H.flags |= 16) : U.push(M);
      }
    }
    function i(H, M) {
      if (!e) return null;
      for (; M !== null; )
        t(H, M), M = M.sibling;
      return null;
    }
    function a(H) {
      for (var M = /* @__PURE__ */ new Map(); H !== null; )
        H.key === null ? M.set(H.index, H) : M.set(H.key, H), H = H.sibling;
      return M;
    }
    function s(H, M) {
      return H = si(H, M), H.index = 0, H.sibling = null, H;
    }
    function u(H, M, U) {
      return H.index = U, e ? (U = H.alternate, U !== null ? (U = U.index, U < M ? (H.flags |= 2, M) : U) : (H.flags |= 134217730, M)) : (H.flags |= 1048576, M);
    }
    function h(H) {
      return e && H.alternate === null && (H.flags |= 134217730), H;
    }
    function w(H, M, U, $) {
      return M === null || M.tag !== 6 ? (M = mu(U, H.mode, $), M.return = H, M) : (M = s(M, U), M.return = H, M);
    }
    function T(H, M, U, $) {
      var pe = U.type;
      return pe === J ? (H = F(
        H,
        M,
        U.props.children,
        $,
        U.key
      ), Pi(H, U), H) : M !== null && (M.elementType === pe || typeof pe == "object" && pe !== null && pe.$$typeof === q && Al(pe) === M.type) ? (M = s(M, U.props), Pi(M, U), M.return = H, M) : (M = Po(
        U.type,
        U.key,
        U.props,
        null,
        H.mode,
        $
      ), Pi(M, U), M.return = H, M);
    }
    function P(H, M, U, $) {
      return M === null || M.tag !== 4 || M.stateNode.containerInfo !== U.containerInfo || M.stateNode.implementation !== U.implementation ? (M = hu(U, H.mode, $), M.return = H, M) : (M = s(M, U.children || []), M.return = H, M);
    }
    function F(H, M, U, $, pe) {
      return M === null || M.tag !== 7 ? (M = wl(
        U,
        H.mode,
        $,
        pe
      ), M.return = H, M) : (M = s(M, U), M.return = H, M);
    }
    function Y(H, M, U) {
      if (typeof M == "string" && M !== "" || typeof M == "number" || typeof M == "bigint")
        return M = mu(
          "" + M,
          H.mode,
          U
        ), M.return = H, M;
      if (typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case k:
            return U = Po(
              M.type,
              M.key,
              M.props,
              null,
              H.mode,
              U
            ), Pi(U, M), U.return = H, U;
          case Q:
            return M = hu(
              M,
              H.mode,
              U
            ), M.return = H, M;
          case q:
            return M = Al(M), Y(H, M, U);
        }
        if (ae(M) || oe(M))
          return M = wl(
            M,
            H.mode,
            U,
            null
          ), M.return = H, M;
        if (typeof M.then == "function")
          return Y(H, Xo(M), U);
        if (M.$$typeof === me)
          return Y(
            H,
            Go(H, M),
            U
          );
        Qo(H, M);
      }
      return null;
    }
    function I(H, M, U, $) {
      var pe = M !== null ? M.key : null;
      if (typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint")
        return pe !== null ? null : w(H, M, "" + U, $);
      if (typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case k:
            return U.key === pe ? T(H, M, U, $) : null;
          case Q:
            return U.key === pe ? P(H, M, U, $) : null;
          case q:
            return U = Al(U), I(H, M, U, $);
        }
        if (ae(U) || oe(U))
          return pe !== null ? null : F(H, M, U, $, null);
        if (typeof U.then == "function")
          return I(
            H,
            M,
            Xo(U),
            $
          );
        if (U.$$typeof === me)
          return I(
            H,
            M,
            Go(H, U),
            $
          );
        Qo(H, U);
      }
      return null;
    }
    function V(H, M, U, $, pe) {
      if (typeof $ == "string" && $ !== "" || typeof $ == "number" || typeof $ == "bigint")
        return H = H.get(U) || null, w(M, H, "" + $, pe);
      if (typeof $ == "object" && $ !== null) {
        switch ($.$$typeof) {
          case k:
            return H = H.get(
              $.key === null ? U : $.key
            ) || null, T(M, H, $, pe);
          case Q:
            return H = H.get(
              $.key === null ? U : $.key
            ) || null, P(M, H, $, pe);
          case q:
            return $ = Al($), V(
              H,
              M,
              U,
              $,
              pe
            );
        }
        if (ae($) || oe($))
          return H = H.get(U) || null, F(M, H, $, pe, null);
        if (typeof $.then == "function")
          return V(
            H,
            M,
            U,
            Xo($),
            pe
          );
        if ($.$$typeof === me)
          return V(
            H,
            M,
            U,
            Go(M, $),
            pe
          );
        Qo(M, $);
      }
      return null;
    }
    function ie(H, M, U, $) {
      for (var pe = null, Be = null, ve = M, ye = M = 0, gt = null; ve !== null && ye < U.length; ye++) {
        ve.index > ye ? (gt = ve, ve = null) : gt = ve.sibling;
        var Pe = I(
          H,
          ve,
          U[ye],
          $
        );
        if (Pe === null) {
          ve === null && (ve = gt);
          break;
        }
        e && ve && Pe.alternate === null && t(H, ve), M = u(Pe, M, ye), Be === null ? pe = Pe : Be.sibling = Pe, Be = Pe, ve = gt;
      }
      if (ye === U.length)
        return i(H, ve), Ae && ci(H, ye), pe;
      if (ve === null) {
        for (; ye < U.length; ye++)
          ve = Y(H, U[ye], $), ve !== null && (M = u(
            ve,
            M,
            ye
          ), Be === null ? pe = ve : Be.sibling = ve, Be = ve);
        return Ae && ci(H, ye), pe;
      }
      for (ve = a(ve); ye < U.length; ye++)
        gt = V(
          ve,
          H,
          ye,
          U[ye],
          $
        ), gt !== null && (e && (Pe = gt.alternate, Pe !== null && ve.delete(Pe.key === null ? ye : Pe.key)), M = u(
          gt,
          M,
          ye
        ), Be === null ? pe = gt : Be.sibling = gt, Be = gt);
      return e && ve.forEach(function(il) {
        return t(H, il);
      }), Ae && ci(H, ye), pe;
    }
    function ge(H, M, U, $) {
      if (U == null) throw Error(o(151));
      for (var pe = null, Be = null, ve = M, ye = M = 0, gt = null, Pe = U.next(); ve !== null && !Pe.done; ye++, Pe = U.next()) {
        ve.index > ye ? (gt = ve, ve = null) : gt = ve.sibling;
        var il = I(H, ve, Pe.value, $);
        if (il === null) {
          ve === null && (ve = gt);
          break;
        }
        e && ve && il.alternate === null && t(H, ve), M = u(il, M, ye), Be === null ? pe = il : Be.sibling = il, Be = il, ve = gt;
      }
      if (Pe.done)
        return i(H, ve), Ae && ci(H, ye), pe;
      if (ve === null) {
        for (; !Pe.done; ye++, Pe = U.next())
          Pe = Y(H, Pe.value, $), Pe !== null && (M = u(Pe, M, ye), Be === null ? pe = Pe : Be.sibling = Pe, Be = Pe);
        return Ae && ci(H, ye), pe;
      }
      for (ve = a(ve); !Pe.done; ye++, Pe = U.next())
        Pe = V(ve, H, ye, Pe.value, $), Pe !== null && (e && (gt = Pe.alternate, gt !== null && ve.delete(
          gt.key === null ? ye : gt.key
        )), M = u(Pe, M, ye), Be === null ? pe = Pe : Be.sibling = Pe, Be = Pe);
      return e && ve.forEach(function(cw) {
        return t(H, cw);
      }), Ae && ci(H, ye), pe;
    }
    function De(H, M, U, $) {
      if (typeof U == "object" && U !== null && U.type === J && U.key === null && U.props.ref === void 0 && (U = U.props.children), typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case k:
            e: {
              for (var pe = U.key; M !== null; ) {
                if (M.key === pe) {
                  if (pe = U.type, pe === J) {
                    if (M.tag === 7) {
                      i(
                        H,
                        M.sibling
                      ), $ = s(
                        M,
                        U.props.children
                      ), Pi($, U), $.return = H, H = $;
                      break e;
                    }
                  } else if (M.elementType === pe || typeof pe == "object" && pe !== null && pe.$$typeof === q && Al(pe) === M.type) {
                    i(
                      H,
                      M.sibling
                    ), $ = s(M, U.props), Pi($, U), $.return = H, H = $;
                    break e;
                  }
                  i(H, M);
                  break;
                } else t(H, M);
                M = M.sibling;
              }
              U.type === J ? ($ = wl(
                U.props.children,
                H.mode,
                $,
                U.key
              ), Pi($, U), $.return = H, H = $) : ($ = Po(
                U.type,
                U.key,
                U.props,
                null,
                H.mode,
                $
              ), Pi($, U), $.return = H, H = $);
            }
            return h(H);
          case Q:
            e: {
              for (pe = U.key; M !== null; ) {
                if (M.key === pe)
                  if (M.tag === 4 && M.stateNode.containerInfo === U.containerInfo && M.stateNode.implementation === U.implementation) {
                    i(
                      H,
                      M.sibling
                    ), $ = s(M, U.children || []), $.return = H, H = $;
                    break e;
                  } else {
                    i(H, M);
                    break;
                  }
                else t(H, M);
                M = M.sibling;
              }
              $ = hu(U, H.mode, $), $.return = H, H = $;
            }
            return h(H);
          case q:
            return U = Al(U), De(
              H,
              M,
              U,
              $
            );
        }
        if (ae(U))
          return ie(
            H,
            M,
            U,
            $
          );
        if (oe(U)) {
          if (pe = oe(U), typeof pe != "function") throw Error(o(150));
          return U = pe.call(U), ge(
            H,
            M,
            U,
            $
          );
        }
        if (typeof U.then == "function")
          return De(
            H,
            M,
            Xo(U),
            $
          );
        if (U.$$typeof === me)
          return De(
            H,
            M,
            Go(H, U),
            $
          );
        Qo(H, U);
      }
      return typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint" ? (U = "" + U, M !== null && M.tag === 6 ? (i(H, M.sibling), $ = s(M, U), $.return = H, H = $) : (i(H, M), $ = mu(U, H.mode, $), $.return = H, H = $), h(H)) : i(H, M);
    }
    return function(H, M, U, $) {
      try {
        wr = 0;
        var pe = De(
          H,
          M,
          U,
          $
        );
        return ga = null, pe;
      } catch (ve) {
        if (ve === pa || ve === $o) throw ve;
        var Be = Ut(29, ve, null, H.mode);
        return Be.lanes = $, Be.return = H, Be;
      } finally {
      }
    };
  }
  var Nl = Em(!0), jm = Em(!1), Li = !1;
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
  function ki(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Ui(e, t, i) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Ue & 2) !== 0) {
      var s = a.pending;
      return s === null ? t.next = t : (t.next = s.next, s.next = t), a.pending = t, t = Ho(e), um(e, null, i), t;
    }
    return Bo(e, a, t, i), Ho(e);
  }
  function Cr(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, gg(e, i);
    }
  }
  function Du(e, t) {
    var i = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, i === a)) {
      var s = null, u = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var h = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          u === null ? s = u = h : u = u.next = h, i = i.next;
        } while (i !== null);
        u === null ? s = u = t : u = u.next = t;
      } else s = u = t;
      i = {
        baseState: a.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: u,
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
    var u = s.firstBaseUpdate, h = s.lastBaseUpdate, w = s.shared.pending;
    if (w !== null) {
      s.shared.pending = null;
      var T = w, P = T.next;
      T.next = null, h === null ? u = P : h.next = P, h = T;
      var F = e.alternate;
      F !== null && (F = F.updateQueue, w = F.lastBaseUpdate, w !== h && (w === null ? F.firstBaseUpdate = P : w.next = P, F.lastBaseUpdate = T));
    }
    if (u !== null) {
      var Y = s.baseState;
      h = 0, F = P = T = null, w = u;
      do {
        var I = w.lane & -536870913, V = I !== w.lane;
        if (V ? (Ie & I) === I : (a & I) === I) {
          I !== 0 && I === Dl && (Tu = !0), F !== null && (F = F.next = {
            lane: 0,
            tag: w.tag,
            payload: w.payload,
            callback: null,
            next: null
          });
          e: {
            var ie = e, ge = w;
            I = t;
            var De = i;
            switch (ge.tag) {
              case 1:
                if (ie = ge.payload, typeof ie == "function") {
                  Y = ie.call(De, Y, I);
                  break e;
                }
                Y = ie;
                break e;
              case 3:
                ie.flags = ie.flags & -65537 | 128;
              case 0:
                if (ie = ge.payload, I = typeof ie == "function" ? ie.call(De, Y, I) : ie, I == null) break e;
                Y = L({}, Y, I);
                break e;
              case 2:
                Li = !0;
            }
          }
          I = w.callback, I !== null && (e.flags |= 64, V && (e.flags |= 8192), V = s.callbacks, V === null ? s.callbacks = [I] : V.push(I));
        } else
          V = {
            lane: I,
            tag: w.tag,
            payload: w.payload,
            callback: w.callback,
            next: null
          }, F === null ? (P = F = V, T = Y) : F = F.next = V, h |= I;
        if (w = w.next, w === null) {
          if (w = s.shared.pending, w === null)
            break;
          V = w, w = V.next, V.next = null, s.lastBaseUpdate = V, s.shared.pending = null;
        }
      } while (!0);
      F === null && (T = Y), s.baseState = T, s.firstBaseUpdate = P, s.lastBaseUpdate = F, u === null && (s.shared.lanes = 0), Xi |= h, e.lanes = h, e.memoizedState = Y;
    }
  }
  function Dm(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function Tm(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Dm(i[e], t);
  }
  var Vi = yt(null), Ko = yt(0);
  function Am(e, t) {
    e = hi, Le(Ko, e), Le(Vi, t), hi = e | t.baseLanes;
  }
  function Au() {
    Le(Ko, hi), Le(Vi, Vi.current);
  }
  function Ou() {
    hi = Ko.current, We(Vi), We(Ko);
  }
  var Dt = yt(null), zt = null;
  function Fi(e) {
    var t = e.alternate;
    Le(Tt, Tt.current & 1), Le(Dt, e), zt === null && (t === null || Vi.current !== null || t.memoizedState !== null) && (zt = e);
  }
  function Nu(e) {
    Le(Tt, Tt.current), Le(Dt, e), zt === null && (zt = e);
  }
  function Om(e) {
    e.tag === 22 ? (Le(Tt, Tt.current), Le(Dt, e), zt === null && (zt = e)) : Gi();
  }
  function Gi() {
    Le(Tt, Tt.current), Le(Dt, Dt.current);
  }
  function nn(e) {
    We(Dt), zt === e && (zt = null), We(Tt);
  }
  var Tt = yt(0);
  function jr(e, t) {
    Le(Dt, Dt.current), Le(Tt, t);
  }
  function Mu(e) {
    We(Tt), We(Dt), zt === e && (zt = null);
  }
  function Zo(e) {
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
  var fi = 0, je = null, Xe = null, ft = null, Jo = !1, ma = !1, Ml = !1, Wo = 0, Dr = 0, ha = null, A_ = 0;
  function it() {
    throw Error(o(321));
  }
  function zu(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!tn(e[i], t[i])) return !1;
    return !0;
  }
  function Iu(e, t, i, a, s, u) {
    return fi = u, je = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ne.H = e === null || e.memoizedState === null ? gh : mh, Ml = !1, u = i(a, s), Ml = !1, ma && (u = Mm(
      t,
      i,
      a,
      s
    )), Nm(e), u;
  }
  function Nm(e) {
    ne.H = rs;
    var t = Xe !== null && Xe.next !== null;
    if (fi = 0, ft = Xe = je = null, Jo = !1, Dr = 0, ha = null, t) throw Error(o(300));
    e === null || pt || (e = e.dependencies, e !== null && Fo(e) && (pt = !0));
  }
  function Mm(e, t, i, a) {
    je = e;
    var s = 0;
    do {
      if (ma && (ha = null), Dr = 0, ma = !1, 25 <= s) throw Error(o(301));
      if (s += 1, ft = Xe = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      ne.H = P_, u = t(i, a);
    } while (ma);
    return u;
  }
  function O_() {
    var e = ne.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Tr(t) : t, e = e.useState()[0], (Xe !== null ? Xe.memoizedState : null) !== e && (je.flags |= 1024), t;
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
    fi = 0, ft = Xe = je = null, ma = !1, Dr = Wo = 0, ha = null;
  }
  function Ht() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return ft === null ? je.memoizedState = ft = e : ft = ft.next = e, ft;
  }
  function ot() {
    if (Xe === null) {
      var e = je.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Xe.next;
    var t = ft === null ? je.memoizedState : ft.next;
    if (t !== null)
      ft = t, Xe = e;
    else {
      if (e === null)
        throw je.alternate === null ? Error(o(467)) : Error(o(310));
      Xe = e, e = {
        memoizedState: Xe.memoizedState,
        baseState: Xe.baseState,
        baseQueue: Xe.baseQueue,
        queue: Xe.queue,
        next: null
      }, ft === null ? je.memoizedState = ft = e : ft = ft.next = e;
    }
    return ft;
  }
  function es() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Tr(e) {
    var t = Dr;
    return Dr += 1, ha === null && (ha = []), e = wm(ha, e, t), t = je, (ft === null ? t.memoizedState : ft.next) === null && (t = t.alternate, ne.H = t === null || t.memoizedState === null ? gh : mh), e;
  }
  function ts(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Tr(e);
      if (e.$$typeof === X) return;
      if (e.$$typeof === me) return jt(e);
    }
    throw Error(o(438, String(e)));
  }
  function Lu(e) {
    var t = null, i = je.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var a = je.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(s) {
          return s.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = es(), je.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), a = 0; a < e; a++)
        i[a] = ce;
    return t.index++, i;
  }
  function pi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function ns(e) {
    var t = ot();
    return ku(t, Xe, e);
  }
  function ku(e, t, i) {
    var a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = i;
    var s = e.baseQueue, u = a.pending;
    if (u !== null) {
      if (s !== null) {
        var h = s.next;
        s.next = u.next, u.next = h;
      }
      t.baseQueue = s = u, a.pending = null;
    }
    if (u = e.baseState, s === null) e.memoizedState = u;
    else {
      t = s.next;
      var w = h = null, T = null, P = t, F = !1;
      do {
        var Y = P.lane & -536870913;
        if (Y !== P.lane ? (Ie & Y) === Y : (fi & Y) === Y) {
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
            }), Y === Dl && (F = !0);
          else if ((fi & I) === I) {
            P = P.next, I === Dl && (F = !0);
            continue;
          } else
            Y = {
              lane: 0,
              revertLane: P.revertLane,
              gesture: null,
              action: P.action,
              hasEagerState: P.hasEagerState,
              eagerState: P.eagerState,
              next: null
            }, T === null ? (w = T = Y, h = u) : T = T.next = Y, je.lanes |= I, Xi |= I;
          Y = P.action, Ml && i(u, Y), u = P.hasEagerState ? P.eagerState : i(u, Y);
        } else
          I = {
            lane: Y,
            revertLane: P.revertLane,
            gesture: P.gesture,
            action: P.action,
            hasEagerState: P.hasEagerState,
            eagerState: P.eagerState,
            next: null
          }, T === null ? (w = T = I, h = u) : T = T.next = I, je.lanes |= Y, Xi |= Y;
        P = P.next;
      } while (P !== null && P !== t);
      if (T === null ? h = u : T.next = w, !tn(u, e.memoizedState) && (pt = !0, F && (i = fa, i !== null)))
        throw i;
      e.memoizedState = u, e.baseState = h, e.baseQueue = T, a.lastRenderedState = u;
    }
    return s === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function Uu(e) {
    var t = ot(), i = t.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var a = i.dispatch, s = i.pending, u = t.memoizedState;
    if (s !== null) {
      i.pending = null;
      var h = s = s.next;
      do
        u = e(u, h.action), h = h.next;
      while (h !== s);
      tn(u, t.memoizedState) || (pt = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), i.lastRenderedState = u;
    }
    return [u, a];
  }
  function zm(e, t, i) {
    var a = je, s = ot(), u = Ae;
    if (u) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = t();
    var h = !tn(
      (Xe || s).memoizedState,
      i
    );
    if (h && (s.memoizedState = i, pt = !0), s = s.queue, Gu(Hm.bind(null, a, s, e), [
      e
    ]), e = s.getSnapshot !== t || h || ft !== null && (ft.memoizedState.tag & 1) !== 0, va(
      e ? 9 : 8,
      { destroy: void 0 },
      Bm.bind(null, a, s, i, t),
      null
    ), e) {
      if (a.flags |= 2048, Qe === null) throw Error(o(349));
      u || (fi & 127) !== 0 || Im(a, t, i);
    }
    return i;
  }
  function Im(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = je.updateQueue, t === null ? (t = es(), je.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function Bm(e, t, i, a) {
    t.value = i, t.getSnapshot = a, Pm(t) && Lm(e);
  }
  function Hm(e, t, i) {
    return i(function() {
      Pm(t) && Lm(e);
    });
  }
  function Pm(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !tn(e, i);
    } catch {
      return !0;
    }
  }
  function Lm(e) {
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
      lastRenderedReducer: pi,
      lastRenderedState: e
    }, t;
  }
  function km(e, t, i, a) {
    return e.baseState = i, ku(
      e,
      Xe,
      typeof a == "function" ? a : pi
    );
  }
  function N_(e, t, i, a, s) {
    if (as(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: s,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(h) {
          u.listeners.push(h);
        }
      };
      ne.T !== null ? i(!0) : u.isTransition = !1, a(u), i = t.pending, i === null ? (u.next = t.pending = u, Um(t, u)) : (u.next = i.next, t.pending = i.next = u);
    }
  }
  function Um(e, t) {
    var i = t.action, a = t.payload, s = e.state;
    if (t.isTransition) {
      var u = ne.T, h = {};
      h.types = u !== null ? u.types : null, ne.T = h;
      try {
        var w = i(s, a), T = ne.S;
        T !== null && T(h, w), Vm(e, t, w);
      } catch (P) {
        Fu(e, t, P);
      } finally {
        u !== null && h.types !== null && (u.types = h.types), ne.T = u;
      }
    } else
      try {
        u = i(s, a), Vm(e, t, u);
      } catch (P) {
        Fu(e, t, P);
      }
  }
  function Vm(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(a) {
        Fm(e, t, a);
      },
      function(a) {
        return Fu(e, t, a);
      }
    ) : Fm(e, t, i);
  }
  function Fm(e, t, i) {
    t.status = "fulfilled", t.value = i, Gm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Um(e, i)));
  }
  function Fu(e, t, i) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = i, Gm(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function Gm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function qm(e, t) {
    return t;
  }
  function $m(e, t) {
    if (Ae) {
      var i = Qe.formState;
      if (i !== null) {
        e: {
          var a = je;
          if (Ae) {
            if (Ke) {
              t: {
                for (var s = Ke, u = xn; s.nodeType !== 8; ) {
                  if (!u) {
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
                u = s.data, s = u === "F!" || u === "F" ? s : null;
              }
              if (s) {
                Ke = bn(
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
      lastRenderedReducer: qm,
      lastRenderedState: t
    }, i.queue = a, i = dh.bind(
      null,
      je,
      a
    ), a.dispatch = i, a = Vu(!1), u = Qu.bind(
      null,
      je,
      !1,
      a.queue
    ), a = Ht(), s = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = s, i = N_.bind(
      null,
      je,
      s,
      u,
      i
    ), s.dispatch = i, a.memoizedState = e, [t, i, !1];
  }
  function Ym(e) {
    var t = ot();
    return Xm(t, Xe, e);
  }
  function Xm(e, t, i) {
    if (t = ku(
      e,
      t,
      qm
    )[0], e = ns(pi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = Tr(t);
      } catch (h) {
        throw h === pa ? $o : h;
      }
    else a = t;
    t = ot();
    var s = t.queue, u = s.dispatch;
    return i !== t.memoizedState && (je.flags |= 2048, va(
      9,
      { destroy: void 0 },
      M_.bind(null, s, i),
      null
    )), [a, u, e];
  }
  function M_(e, t) {
    e.action = t;
  }
  function Qm(e) {
    var t = ot(), i = Xe;
    if (i !== null)
      return Xm(t, i, e);
    ot(), t = t.memoizedState, i = ot();
    var a = i.queue.dispatch;
    return i.memoizedState = e, [t, a, !1];
  }
  function va(e, t, i, a) {
    return e = { tag: e, create: i, deps: a, inst: t, next: null }, t = je.updateQueue, t === null && (t = es(), je.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (a = i.next, i.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Km() {
    return ot().memoizedState;
  }
  function is(e, t, i, a) {
    var s = Ht();
    je.flags |= e, s.memoizedState = va(
      1 | t,
      { destroy: void 0 },
      i,
      a === void 0 ? null : a
    );
  }
  function ls(e, t, i, a) {
    var s = ot();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    Xe !== null && a !== null && zu(a, Xe.memoizedState.deps) ? s.memoizedState = va(t, u, i, a) : (je.flags |= e, s.memoizedState = va(
      1 | t,
      u,
      i,
      a
    ));
  }
  function Zm(e, t) {
    is(8390656, 8, e, t);
  }
  function Gu(e, t) {
    ls(2048, 8, e, t);
  }
  function z_(e) {
    je.flags |= 4;
    var t = je.updateQueue;
    if (t === null)
      t = es(), je.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Jm(e) {
    var t = ot().memoizedState;
    return z_({ ref: t, nextImpl: e }), function() {
      if ((Ue & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Wm(e, t) {
    return ls(4, 2, e, t);
  }
  function eh(e, t) {
    return ls(4, 4, e, t);
  }
  function th(e, t) {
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
  function nh(e, t, i) {
    i = i != null ? i.concat([e]) : null, ls(4, 4, th.bind(null, t, e), i);
  }
  function qu() {
  }
  function ih(e, t) {
    var i = ot();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    return t !== null && zu(t, a[1]) ? a[0] : (i.memoizedState = [e, t], e);
  }
  function lh(e, t) {
    var i = ot();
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
  function $u(e, t, i) {
    return i === void 0 || (fi & 1073741824) !== 0 && (Ie & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = gv(), je.lanes |= e, Xi |= e, i);
  }
  function ah(e, t, i, a) {
    return tn(i, t) ? i : Vi.current !== null ? (e = $u(e, i, a), tn(e, t) || (pt = !0), e) : (fi & 106) === 0 || (fi & 1073741824) !== 0 && (Ie & 261930) === 0 ? (pt = !0, e.memoizedState = i) : (e = gv(), je.lanes |= e, Xi |= e, t);
  }
  function rh(e, t, i, a, s) {
    var u = de.p;
    de.p = u !== 0 && 8 > u ? u : 8;
    var h = ne.T, w = {};
    w.types = h !== null ? h.types : null, ne.T = w, Qu(e, !1, t, i);
    try {
      var T = s(), P = ne.S;
      if (P !== null && P(w, T), T !== null && typeof T == "object" && typeof T.then == "function") {
        var F = T_(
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
    } catch (Y) {
      Ar(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: Y },
        on()
      );
    } finally {
      de.p = u, h !== null && w.types !== null && (h.types = w.types), ne.T = h;
    }
  }
  function I_() {
  }
  function Yu(e, t, i, a) {
    if (e.tag !== 5) throw Error(o(476));
    var s = oh(e).queue;
    rh(
      e,
      s,
      t,
      Ce,
      i === null ? I_ : function() {
        return sh(e), i(a);
      }
    );
  }
  function oh(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Ce,
      baseState: Ce,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: pi,
        lastRenderedState: Ce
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
  function sh(e) {
    var t = oh(e);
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
  function ch() {
    return ot().memoizedState;
  }
  function uh() {
    return ot().memoizedState;
  }
  function B_(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = on();
          e = ki(i);
          var a = Ui(t, e, i);
          a !== null && (qt(a, t, i), Cr(a, t, i)), t = { cache: _u() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function H_(e, t, i) {
    var a = on();
    i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, as(e) ? fh(t, i) : (i = pu(e, t, i, a), i !== null && (qt(i, e, a), ph(i, t, a)));
  }
  function dh(e, t, i) {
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
    if (as(e)) fh(t, s);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var h = t.lastRenderedState, w = u(h, i);
          if (s.hasEagerState = !0, s.eagerState = w, tn(w, h))
            return Bo(e, t, s, 0), Qe === null && Io(), !1;
        } catch {
        } finally {
        }
      if (i = pu(e, t, s, a), i !== null)
        return qt(i, e, a), ph(i, t, a), !0;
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
    return e === je || t !== null && t === je;
  }
  function fh(e, t) {
    ma = Jo = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function ph(e, t, i) {
    if ((i & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, gg(e, i);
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
  }, gh = {
    readContext: jt,
    use: ts,
    useCallback: function(e, t) {
      return Ht().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: jt,
    useEffect: Zm,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, is(
        4194308,
        4,
        th.bind(null, t, e),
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
      }, a.queue = e, e = e.dispatch = H_.bind(
        null,
        je,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = Ht();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = Vu(e);
      var t = e.queue, i = dh.bind(null, je, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = Ht();
      return $u(i, e, t);
    },
    useTransition: function() {
      var e = Vu(!1);
      return e = rh.bind(
        null,
        je,
        e.queue,
        !0,
        !1
      ), Ht().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var a = je, s = Ht();
      if (Ae) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = t(), Qe === null)
          throw Error(o(349));
        (Ie & 127) !== 0 || Im(a, t, i);
      }
      s.memoizedState = i;
      var u = { value: i, getSnapshot: t };
      return s.queue = u, Zm(Hm.bind(null, a, u, e), [
        e
      ]), a.flags |= 2048, va(
        9,
        { destroy: void 0 },
        Bm.bind(
          null,
          a,
          u,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Ht(), t = Qe.identifierPrefix;
      if (Ae) {
        var i = Pn, a = Hn;
        i = (a & ~(1 << 32 - Wt(a) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = Wo++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = A_++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Xu,
    useFormState: $m,
    useActionState: $m,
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
        je,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: Lu,
    useCacheRefresh: function() {
      return Ht().memoizedState = B_.bind(
        null,
        je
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
  }, mh = {
    readContext: jt,
    use: ts,
    useCallback: ih,
    useContext: jt,
    useEffect: Gu,
    useImperativeHandle: nh,
    useInsertionEffect: Wm,
    useLayoutEffect: eh,
    useMemo: lh,
    useReducer: ns,
    useRef: Km,
    useState: function() {
      return ns(pi);
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = ot();
      return ah(
        i,
        Xe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = ns(pi)[0], t = ot().memoizedState;
      return [
        typeof e == "boolean" ? e : Tr(e),
        t
      ];
    },
    useSyncExternalStore: zm,
    useId: ch,
    useHostTransitionStatus: Xu,
    useFormState: Ym,
    useActionState: Ym,
    useOptimistic: function(e, t) {
      var i = ot();
      return km(i, Xe, e, t);
    },
    useMemoCache: Lu,
    useCacheRefresh: uh,
    useEffectEvent: Jm
  }, P_ = {
    readContext: jt,
    use: ts,
    useCallback: ih,
    useContext: jt,
    useEffect: Gu,
    useImperativeHandle: nh,
    useInsertionEffect: Wm,
    useLayoutEffect: eh,
    useMemo: lh,
    useReducer: Uu,
    useRef: Km,
    useState: function() {
      return Uu(pi);
    },
    useDebugValue: qu,
    useDeferredValue: function(e, t) {
      var i = ot();
      return Xe === null ? $u(i, e, t) : ah(
        i,
        Xe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Uu(pi)[0], t = ot().memoizedState;
      return [
        typeof e == "boolean" ? e : Tr(e),
        t
      ];
    },
    useSyncExternalStore: zm,
    useId: ch,
    useHostTransitionStatus: Xu,
    useFormState: Qm,
    useActionState: Qm,
    useOptimistic: function(e, t) {
      var i = ot();
      return Xe !== null ? km(i, Xe, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: Lu,
    useCacheRefresh: uh,
    useEffectEvent: Jm
  };
  function Ku(e, t, i, a) {
    t = e.memoizedState, i = i(a, t), i = i == null ? t : L({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var Zu = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var a = on(), s = ki(a);
      s.payload = t, i != null && (s.callback = i), t = Ui(e, s, a), t !== null && (qt(t, e, a), Cr(t, e, a));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var a = on(), s = ki(a);
      s.tag = 1, s.payload = t, i != null && (s.callback = i), t = Ui(e, s, a), t !== null && (qt(t, e, a), Cr(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = on(), a = ki(i);
      a.tag = 2, t != null && (a.callback = t), t = Ui(e, a, i), t !== null && (qt(t, e, i), Cr(t, e, i));
    }
  };
  function hh(e, t, i, a, s, u, h) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, u, h) : t.prototype && t.prototype.isPureReactComponent ? !hr(i, a) || !hr(s, u) : !0;
  }
  function vh(e, t, i, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, a), t.state !== e && Zu.enqueueReplaceState(t, t.state, null);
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
  function xh(e) {
    zo(e);
  }
  function yh(e) {
    console.error(e);
  }
  function bh(e) {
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
  function Sh(e, t, i) {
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
    return i = ki(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      os(e, t);
    }, i;
  }
  function _h(e) {
    return e = ki(e), e.tag = 3, e;
  }
  function wh(e, t, i, a) {
    var s = i.type.getDerivedStateFromError;
    if (typeof s == "function") {
      var u = a.value;
      e.payload = function() {
        return s(u);
      }, e.callback = function() {
        Sh(t, i, a);
      };
    }
    var h = i.stateNode;
    h !== null && typeof h.componentDidCatch == "function" && (e.callback = function() {
      Sh(t, i, a), typeof s != "function" && (Qi === null ? Qi = /* @__PURE__ */ new Set([this]) : Qi.add(this));
      var w = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: w !== null ? w : ""
      });
    });
  }
  function L_(e, t, i, a, s) {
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
            return zt === null ? Ds() : i.alternate === null && lt === 0 && (lt = 3), i.flags &= -257, i.flags |= 65536, i.lanes = s, a === Yo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), Bd(e, a, s)), !1;
          case 22:
            return i.flags |= 65536, a === Yo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : i.add(a)), Bd(e, a, s)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return Bd(e, a, s), Ds(), !1;
    }
    if (Ae)
      return t = Dt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = s, a !== xu && (e = Error(o(422), { cause: a }), yr(mn(e, i)))) : (a !== xu && (t = Error(o(423), {
        cause: a
      }), yr(
        mn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, s &= -s, e.lanes |= s, a = mn(a, i), s = Ju(
        e.stateNode,
        a,
        s
      ), Du(e, s), lt !== 4 && (lt = 2)), !1;
    var u = Error(o(520), { cause: a });
    if (u = mn(u, i), Pr === null ? Pr = [u] : Pr.push(u), lt !== 4 && (lt = 2), t === null) return !0;
    a = mn(a, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = s & -s, i.lanes |= e, e = Ju(i.stateNode, a, e), Du(i, e), !1;
        case 1:
          if (t = i.type, u = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Qi === null || !Qi.has(u))))
            return i.flags |= 65536, s &= -s, i.lanes |= s, s = _h(s), wh(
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
  var Wu = Error(o(461)), pt = !1;
  function ht(e, t, i, a) {
    t.child = e === null ? jm(t, null, i, a) : Nl(
      t,
      e.child,
      i,
      a
    );
  }
  function Ch(e, t, i, a, s) {
    i = i.render;
    var u = t.ref;
    if ("ref" in a) {
      var h = {};
      for (var w in a)
        w !== "ref" && (h[w] = a[w]);
    } else h = a;
    return jl(t), a = Iu(
      e,
      t,
      i,
      h,
      u,
      s
    ), w = Bu(), e !== null && !pt ? (Hu(e, t, s), gi(e, t, s)) : (Ae && w && ko(t), t.flags |= 1, ht(e, t, a, s), t.child);
  }
  function Rh(e, t, i, a, s) {
    if (e === null) {
      var u = i.type;
      return typeof u == "function" && !gu(u) && u.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = u, Eh(
        e,
        t,
        u,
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
    if (u = e.child, !od(e, s)) {
      var h = u.memoizedProps;
      if (i = i.compare, i = i !== null ? i : hr, i(h, a) && e.ref === t.ref)
        return gi(e, t, s);
    }
    return t.flags |= 1, e = si(u, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Eh(e, t, i, a, s) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (hr(u, a) && e.ref === t.ref)
        if (pt = !1, t.pendingProps = a = u, od(e, s))
          (e.flags & 131072) !== 0 && (pt = !0);
        else
          return t.lanes = e.lanes, gi(e, t, s);
    }
    return ed(
      e,
      t,
      i,
      a,
      s
    );
  }
  function jh(e, t, i, a) {
    var s = a.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | i : i, e !== null) {
          for (a = t.child = e.child, s = 0; a !== null; )
            s = s | a.lanes | a.childLanes, a = a.sibling;
          a = s & ~u;
        } else a = 0, t.child = null;
        return Dh(
          e,
          t,
          u,
          i,
          a
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && qo(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? Am(t, u) : Au(), Om(t);
      else
        return a = t.lanes = 536870912, Dh(
          e,
          t,
          u !== null ? u.baseLanes | i : i,
          i,
          a
        );
    } else
      u !== null ? (qo(t, u.cachePool), Am(t, u), Gi(), t.memoizedState = null) : (e !== null && qo(t, null), Au(), Gi());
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
  function Dh(e, t, i, a, s) {
    var u = Cu();
    return u = u === null ? null : { parent: dt._currentValue, pool: u }, t.memoizedState = {
      baseLanes: i,
      cachePool: u
    }, e !== null && qo(t, null), Au(), Om(t), e !== null && El(e, t, a, !0), t.childLanes = s, null;
  }
  function ss(e, t) {
    return t = cs(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Th(e, t, i) {
    return Nl(t, e.child, null, i), e = ss(t, t.pendingProps), e.flags |= 2, nn(t), t.memoizedState = null, e;
  }
  function k_(e, t, i) {
    var a = t.pendingProps, s = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Ae) {
        if (a.mode === "hidden")
          return e = ss(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Or(null, e);
        if (Nu(t), (e = Ke) ? (e = tx(
          e,
          xn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Pn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = fm(e), i.return = t, t.child = i, St = t, Ke = null)) : e = null, e === null) throw Bi(t);
        return t.lanes = 536870912, null;
      }
      return ss(t, a);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var h = u.dehydrated;
      if (Nu(t), s)
        if (t.flags & 256)
          t.flags &= -257, t = Th(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (pt || El(e, t, i, !1), s = (i & e.childLanes) !== 0, pt || s) {
        if (Vi.current === null) {
          if (a = Qe, a !== null && (h = mg(a, i), h !== 0 && h !== u.retryLane))
            throw u.retryLane = h, _l(e, h), qt(a, e, h), Wu;
          Ds();
        }
        t = Th(
          e,
          t,
          i
        );
      } else
        e = u.treeContext, Ke = bn(h.nextSibling), St = t, Ae = !0, Ii = null, xn = !1, e !== null && mm(t, e), t = ss(t, a), t.flags |= 134221824;
      return t;
    }
    return e = si(e.child, {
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
    ), a = Bu(), e !== null && !pt ? (Hu(e, t, s), gi(e, t, s)) : (Ae && a && ko(t), t.flags |= 1, ht(e, t, i, s), t.child);
  }
  function Ah(e, t, i, a, s, u) {
    return jl(t), t.updateQueue = null, i = Mm(
      t,
      a,
      i,
      s
    ), Nm(e), a = Bu(), e !== null && !pt ? (Hu(e, t, u), gi(e, t, u)) : (Ae && a && ko(t), t.flags |= 1, ht(e, t, i, u), t.child);
  }
  function Oh(e, t, i, a, s) {
    if (jl(t), t.stateNode === null) {
      var u = sa, h = i.contextType;
      typeof h == "object" && h !== null && (u = jt(h)), u = new i(a, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = Zu, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = a, u.state = t.memoizedState, u.refs = {}, Eu(t), h = i.contextType, u.context = typeof h == "object" && h !== null ? jt(h) : sa, u.state = t.memoizedState, h = i.getDerivedStateFromProps, typeof h == "function" && (Ku(
        t,
        i,
        h,
        a
      ), u.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (h = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), h !== u.state && Zu.enqueueReplaceState(u, u.state, null), Er(t, a, u, s), Rr(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      u = t.stateNode;
      var w = t.memoizedProps, T = zl(i, w);
      u.props = T;
      var P = u.context, F = i.contextType;
      h = sa, typeof F == "object" && F !== null && (h = jt(F));
      var Y = i.getDerivedStateFromProps;
      F = typeof Y == "function" || typeof u.getSnapshotBeforeUpdate == "function", w = t.pendingProps !== w, F || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (w || P !== h) && vh(
        t,
        u,
        a,
        h
      ), Li = !1;
      var I = t.memoizedState;
      u.state = I, Er(t, a, u, s), Rr(), P = t.memoizedState, w || I !== P || Li ? (typeof Y == "function" && (Ku(
        t,
        i,
        Y,
        a
      ), P = t.memoizedState), (T = Li || hh(
        t,
        i,
        T,
        a,
        I,
        P,
        h
      )) ? (F || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = P), u.props = a, u.state = P, u.context = h, a = T) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      u = t.stateNode, ju(e, t), h = t.memoizedProps, F = zl(i, h), u.props = F, Y = t.pendingProps, I = u.context, P = i.contextType, T = sa, typeof P == "object" && P !== null && (T = jt(P)), w = i.getDerivedStateFromProps, (P = typeof w == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (h !== Y || I !== T) && vh(
        t,
        u,
        a,
        T
      ), Li = !1, I = t.memoizedState, u.state = I, Er(t, a, u, s), Rr();
      var V = t.memoizedState;
      h !== Y || I !== V || Li || e !== null && e.dependencies !== null && Fo(e.dependencies) ? (typeof w == "function" && (Ku(
        t,
        i,
        w,
        a
      ), V = t.memoizedState), (F = Li || hh(
        t,
        i,
        F,
        a,
        I,
        V,
        T
      ) || e !== null && e.dependencies !== null && Fo(e.dependencies)) ? (P || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(a, V, T), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        a,
        V,
        T
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || h === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = V), u.props = a, u.state = V, u.context = T, a = F) : (typeof u.componentDidUpdate != "function" || h === e.memoizedProps && I === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && I === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return u = a, xa(e, t), a = (t.flags & 128) !== 0, u || a ? (u = t.stateNode, i = a && typeof i.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && a ? (t.child = Nl(
      t,
      e.child,
      null,
      s
    ), t.child = Nl(
      t,
      null,
      i,
      s
    )) : ht(e, t, i, s), t.memoizedState = u.state, e = t.child) : e = gi(
      e,
      t,
      s
    ), e;
  }
  function Nh(e, t, i, a) {
    return Cl(), t.flags |= 256, ht(e, t, i, a), t.child;
  }
  var td = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function nd(e) {
    return { baseLanes: e, cachePool: Sm() };
  }
  function id(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= rn), e;
  }
  function Mh(e, t, i) {
    var a = t.pendingProps, s = !1, u = (t.flags & 128) !== 0, h;
    if ((h = u) || (h = e !== null && e.memoizedState === null ? !1 : (Tt.current & 2) !== 0), h && (s = !0, t.flags &= -129), h = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Ae) {
        if (s ? Fi(t) : Gi(), (e = Ke) ? (e = tx(
          e,
          xn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: zi !== null ? { id: Hn, overflow: Pn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = fm(e), i.return = t, t.child = i, St = t, Ke = null)) : e = null, e === null) throw Bi(t);
        return nf(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = a.children, a = a.fallback, s ? (Gi(), s = t.mode, u = cs(
        { mode: "hidden", children: u },
        s
      ), a = wl(
        a,
        s,
        i,
        null
      ), u.return = t, a.return = t, u.sibling = a, t.child = u, a = t.child, a.memoizedState = nd(i), a.childLanes = id(
        e,
        h,
        i
      ), t.memoizedState = td, Or(null, a)) : (Fi(t), ld(t, u));
    }
    var w = e.memoizedState;
    if (w !== null) {
      var T = w.dehydrated;
      if (T !== null)
        return U_(
          e,
          t,
          u,
          h,
          a,
          T,
          w,
          i
        );
    }
    return s ? (Gi(), s = a.fallback, u = t.mode, w = e.child, T = w.sibling, a = si(w, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = w.subtreeFlags & 1206910976, T !== null ? s = si(T, s) : (s = wl(
      s,
      u,
      i,
      null
    ), s.flags |= 2), s.return = t, a.return = t, a.sibling = s, t.child = a, Or(null, a), a = t.child, s = e.child.memoizedState, s === null ? s = nd(i) : (u = s.cachePool, u !== null ? (w = dt._currentValue, u = u.parent !== w ? { parent: w, pool: w } : u) : u = Sm(), s = {
      baseLanes: s.baseLanes | i,
      cachePool: u
    }), a.memoizedState = s, a.childLanes = id(
      e,
      h,
      i
    ), t.memoizedState = td, Or(e.child, a)) : (Fi(t), i = e.child, e = i.sibling, i = si(i, {
      mode: "visible",
      children: a.children
    }), i.return = t, i.sibling = null, e !== null && (h = t.deletions, h === null ? (t.deletions = [e], t.flags |= 16) : h.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function ld(e, t) {
    return t = cs(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function cs(e, t) {
    return e = Ut(22, e, null, t), e.lanes = 0, e;
  }
  function us(e, t, i) {
    return Nl(t, e.child, null, i), e = ld(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function U_(e, t, i, a, s, u, h, w) {
    if (i)
      return t.flags & 256 ? (Fi(t), t.flags &= -257, us(
        e,
        t,
        w
      )) : t.memoizedState !== null ? (Gi(), t.child = e.child, t.flags |= 128, null) : (Gi(), u = s.fallback, h = t.mode, s = cs(
        { mode: "visible", children: s.children },
        h
      ), u = wl(
        u,
        h,
        w,
        null
      ), u.flags |= 2, s.return = t, u.return = t, s.sibling = u, t.child = s, Nl(t, e.child, null, w), s = t.child, s.memoizedState = nd(w), s.childLanes = id(
        e,
        a,
        w
      ), t.memoizedState = td, Or(null, s));
    if (Fi(t), nf(u)) {
      if (a = u.nextSibling && u.nextSibling.dataset, a) var T = a.dgst;
      return a = T, a !== "" && (s = Error(o(419)), s.stack = "", s.digest = a, yr({ value: s, source: null, stack: null })), us(
        e,
        t,
        w
      );
    }
    if (pt || El(e, t, w, !1), a = (w & e.childLanes) !== 0, pt || a) {
      if (Vi.current !== null)
        return us(
          e,
          t,
          w
        );
      if (a = Qe, a !== null && (s = mg(
        a,
        w
      ), s !== 0 && s !== h.retryLane))
        throw h.retryLane = s, _l(e, s), qt(a, e, s), Wu;
      return tf(u) || Ds(), us(
        e,
        t,
        w
      );
    }
    return tf(u) ? (t.flags |= 192, t.child = e.child, null) : (e = h.treeContext, Ke = bn(u.nextSibling), St = t, Ae = !0, Ii = null, xn = !1, e !== null && mm(t, e), t = ld(
      t,
      s.children
    ), t.flags |= 134221824, t);
  }
  function zh(e, t, i) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), Vo(e.return, t, i);
  }
  function Ih(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Zo(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function ds(e, t, i, a, s, u) {
    var h = e.memoizedState;
    h === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: i,
      tailMode: s,
      treeForkCount: u
    } : (h.isBackwards = t, h.rendering = null, h.renderingStartTime = 0, h.last = a, h.tail = i, h.tailMode = s, h.treeForkCount = u);
  }
  function ad(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function rd(e, t, i) {
    var a = t.pendingProps, s = a.revealOrder, u = a.tail;
    a = a.children;
    var h = Tt.current;
    if (t.flags & 128)
      return jr(t, h), null;
    var w = (h & 2) !== 0;
    if (w ? (h = h & 1 | 2, t.flags |= 128) : h &= 1, jr(t, h), s === "backwards" && e !== null ? (ad(e), ht(e, t, a, i), ad(e)) : ht(e, t, a, i), a = Ae ? xr : 0, !w && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && zh(e, i, t);
        else if (e.tag === 19)
          zh(e, i, t);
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
        i = Ih(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null, ad(t)), ds(
          t,
          !0,
          s,
          null,
          u,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, s = t.child, t.child = null; s !== null; ) {
          if (e = s.alternate, e !== null && Zo(e) === null) {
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
          u,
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
        i = Ih(t.child), i === null ? (s = t.child, t.child = null) : (s = i.sibling, i.sibling = null), ds(
          t,
          !1,
          s,
          i,
          u,
          a
        );
    }
    return t.child;
  }
  function Bh(e, t, i) {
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
  function od(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Fo(e)));
  }
  function V_(e, t, i) {
    switch (t.tag) {
      case 3:
        ho(t, t.stateNode.containerInfo), Hi(t, dt, e.memoizedState.cache), Cl();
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
          return a || (i & s) !== 0 ? Mh(e, t, i) : (Fi(t), e = gi(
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
        return t.lanes = 0, jh(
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
  function Hh(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        pt = !0;
      else {
        if (!od(e, i) && (t.flags & 128) === 0)
          return pt = !1, V_(
            e,
            t,
            i
          );
        pt = (e.flags & 131072) !== 0;
      }
    else
      pt = !1, Ae && (t.flags & 1048576) !== 0 && gm(t, xr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = Al(t.elementType), t.type = e, typeof e == "function")
            gu(e) ? (a = zl(e, a), t.tag = 1, t = Oh(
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
              if (s === K) {
                t.tag = 11, t = Ch(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === se) {
                t.tag = 14, t = Rh(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (s === me) {
                t.tag = 10, t.type = e, t = Bh(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = Ee(e) || e, Error(o(306, t, ""));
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
        ), Oh(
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
          var u = t.memoizedState;
          s = u.element, ju(e, t), Er(t, a, null, i);
          var h = t.memoizedState;
          if (a = h.cache, Hi(t, dt, a), a !== u.cache && Su(
            t,
            [dt],
            i,
            !0
          ), Rr(), a = h.element, u.isDehydrated)
            if (u = {
              element: a,
              isDehydrated: !1,
              cache: h.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = Nh(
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
              ), yr(s), t = Nh(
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
              for (Ke = bn(e.firstChild), St = t, Ae = !0, Ii = null, xn = !0, i = jm(
                t,
                null,
                a,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (Cl(), a === s) {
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
        return xa(e, t), e === null ? (i = sx(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : Ae || (t.stateNode = Uv(
          t.type,
          t.pendingProps,
          In.current,
          t
        )) : t.memoizedState = sx(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return zc(t), e === null && Ae && (a = t.stateNode = lx(
          t.type,
          t.pendingProps,
          In.current
        ), St = t, xn = !0, s = Ke, Ji(t.type) ? (lf = s, Ke = bn(a.firstChild)) : Ke = s), ht(
          e,
          t,
          t.pendingProps.children,
          i
        ), xa(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Ae && ((s = a = Ke) && (a = B1(
          a,
          t.type,
          t.pendingProps,
          xn
        ), a !== null ? (t.stateNode = a, St = t, Ke = bn(a.firstChild), xn = !1, s = !0) : s = !1), s || Bi(t)), zc(t), s = t.type, u = t.pendingProps, h = e !== null ? e.memoizedProps : null, a = u.children, Xd(s, u) ? a = null : h !== null && Xd(s, h) && (t.flags |= 32), t.memoizedState !== null && (s = Iu(
          e,
          t,
          O_,
          null,
          null,
          i
        ), Ba._currentValue = s), xa(e, t), ht(e, t, a, i), t.child;
      case 6:
        return e === null && Ae && ((e = i = Ke) && (i = H1(
          i,
          t.pendingProps,
          xn
        ), i !== null ? (t.stateNode = i, St = t, Ke = null, e = !0) : e = !1), e || Bi(t)), null;
      case 13:
        return Mh(e, t, i);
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
        return Ch(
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
        return Bh(e, t, i);
      case 9:
        return s = t.type._context, a = t.pendingProps.children, jl(t), s = jt(s), a = a(s), t.flags |= 1, ht(e, t, a, i), t.child;
      case 14:
        return Rh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return Eh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return rd(e, t, i);
      case 31:
        return k_(e, t, i);
      case 22:
        return jh(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return jl(t), a = jt(dt), e === null ? (s = Cu(), s === null && (s = Qe, u = _u(), s.pooledCache = u, u.refCount++, u !== null && (s.pooledCacheLanes |= i), s = u), t.memoizedState = { parent: a, cache: s }, Eu(t), Hi(t, dt, s)) : ((e.lanes & i) !== 0 && (ju(e, t), Er(t, null, null, i), Rr()), s = e.memoizedState, u = t.memoizedState, s.parent !== a ? (s = { parent: a, cache: a }, t.memoizedState = s, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = s), Hi(t, dt, a)) : (a = u.cache, Hi(t, dt, a), a !== s.cache && Su(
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
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Ae && ko(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : xa(e, t), ht(e, t, a.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function mi(e) {
    e.flags |= 4;
  }
  function sd(e, t, i, a, s) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = i === null ? fx(t, a) : fx(t, a) && (a.src !== i.src || a.srcSet !== i.srcSet)), u) {
      if (e.flags |= 16777216, (s & 335544128) === s)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (xv()) e.flags |= 8192;
        else
          throw Ol = Yo, Ru;
    } else e.flags &= -16777217;
  }
  function Ph(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !px(t))
      if (xv()) e.flags |= 8192;
      else
        throw Ol = Yo, Ru;
  }
  function fs(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? fg() : 536870912, e.lanes |= t, wa |= t);
  }
  function Nr(e, t) {
    if (!Ae)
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
  function F_(e, t, i) {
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
        return i = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), di(dt), Ql(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (da(t) ? mi(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, yu())), Ze(t), null;
      case 26:
        var s = t.type, u = t.memoizedState;
        return e === null ? (mi(t), u !== null ? (Ze(t), Ph(t, u)) : (Ze(t), sd(
          t,
          s,
          null,
          a,
          i
        ))) : u ? u !== e.memoizedState ? (mi(t), Ze(t), Ph(t, u)) : (Ze(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && mi(t), Ze(t), sd(
          t,
          s,
          e,
          a,
          i
        )), null;
      case 27:
        if (vo(t), i = In.current, s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && mi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ze(t), t.subtreeFlags &= -33554433, null;
          }
          e = fn.current, da(t) ? hm(t) : (e = lx(s, a, i), t.stateNode = e, mi(t));
        }
        return Ze(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (vo(t), s = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && mi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Ze(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = fn.current, da(t))
            hm(t);
          else {
            var h = Fr(
              In.current
            );
            switch (u) {
              case 1:
                u = h.createElementNS(
                  "http://www.w3.org/2000/svg",
                  s
                );
                break;
              case 2:
                u = h.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  s
                );
                break;
              default:
                switch (s) {
                  case "svg":
                    u = h.createElementNS(
                      "http://www.w3.org/2000/svg",
                      s
                    );
                    break;
                  case "math":
                    u = h.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      s
                    );
                    break;
                  case "script":
                    u = h.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof a.is == "string" ? h.createElement("select", {
                      is: a.is
                    }) : h.createElement("select"), a.multiple ? u.multiple = !0 : a.size && (u.size = a.size);
                    break;
                  default:
                    u = typeof a.is == "string" ? h.createElement(s, { is: a.is }) : h.createElement(s);
                }
            }
            u[Et] = t, u[kt] = a;
            e: for (h = t.child; h !== null; ) {
              if (h.tag === 5 || h.tag === 6)
                u.appendChild(h.stateNode);
              else if (h.tag !== 4 && h.tag !== 27 && h.child !== null) {
                h.child.return = h, h = h.child;
                continue;
              }
              if (h === t) break e;
              for (; h.sibling === null; ) {
                if (h.return === null || h.return === t)
                  break e;
                h = h.return;
              }
              h.sibling.return = h.return, h = h.sibling;
            }
            t.stateNode = u;
            e: switch (Ot(u, s, a), s) {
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
        return Ze(t), t.subtreeFlags &= -33554433, sd(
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
          if (e = In.current, da(t)) {
            if (e = t.stateNode, i = t.memoizedProps, a = null, s = St, s !== null)
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            e[Et] = t, e = !!(e.nodeValue === i || a !== null && a.suppressHydrationWarning === !0 || Hv(e.nodeValue, i)), e || Bi(t, !0);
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
              Cl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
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
              Cl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ze(t), s = !1;
          } else
            s = yu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = s), s = !0;
          if (!s)
            return t.flags & 256 ? (nn(t), t) : (nn(t), null);
        }
        return nn(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = a !== null, e = e !== null && e.memoizedState !== null, i && (a = t.child, s = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (s = a.alternate.memoizedState.cachePool.pool), u = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (u = a.memoizedState.cachePool.pool), u !== s && (a.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), fs(t, t.updateQueue), Ze(t), null);
      case 4:
        return Ql(), e === null && Fd(t.stateNode.containerInfo), t.flags |= 67108864, Ze(t), null;
      case 10:
        return di(t.type), Ze(t), null;
      case 19:
        if (Mu(t), a = t.memoizedState, a === null) return Ze(t), null;
        if (s = (t.flags & 128) !== 0, u = a.rendering, u === null)
          if (s) Nr(a, !1);
          else {
            if (lt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = Zo(e), u !== null) {
                  for (t.flags |= 128, Nr(a, !1), e = u.updateQueue, t.updateQueue = e, fs(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    dm(i, e), i = i.sibling;
                  return jr(
                    t,
                    Tt.current & 1 | 2
                  ), Ae && ci(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && Zt() > Cs && (t.flags |= 128, s = !0, Nr(a, !1), t.lanes = 4194304);
          }
        else {
          if (!s)
            if (e = Zo(u), e !== null) {
              if (t.flags |= 128, s = !0, e = e.updateQueue, t.updateQueue = e, fs(t, e), Nr(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !u.alternate && !Ae)
                return Ze(t), null;
            } else
              2 * Zt() - a.renderingStartTime > Cs && i !== 536870912 && (t.flags |= 128, s = !0, Nr(a, !1), t.lanes = 4194304);
          a.isBackwards ? (u.sibling = t.child, t.child = u) : (e = a.last, e !== null ? e.sibling = u : t.child = u, a.last = u);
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
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Zt(), e.sibling = null, u = Tt.current, u = s ? u & 1 | 2 : u & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !i || Ae ? jr(t, u) : (i = u, Le(Dt, t), Le(Tt, i), zt === null && (zt = t)), Ae && ci(t, a.treeForkCount), e;
        }
        return Ze(t), null;
      case 22:
      case 23:
        return nn(t), Ou(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (Ze(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ze(t), i = t.updateQueue, i !== null && fs(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== i && (t.flags |= 2048), e !== null && We(Tl), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), di(dt), Ze(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ze(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function G_(e, t) {
    switch (vu(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return di(dt), Ql(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return vo(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (nn(t), t.alternate === null)
            throw Error(o(340));
          Cl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (nn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          Cl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Mu(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Ql(), null;
      case 10:
        return di(t.type), null;
      case 22:
      case 23:
        return nn(t), Ou(), e !== null && We(Tl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return di(dt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Lh(e, t) {
    switch (vu(t), t.tag) {
      case 3:
        di(dt), Ql();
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
        di(t.type);
        break;
      case 22:
      case 23:
        nn(t), Ou(), e !== null && We(Tl);
        break;
      case 24:
        di(dt);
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
            var u = i.create, h = i.inst;
            a = u(), h.destroy = a;
          }
          i = i.next;
        } while (i !== s);
      }
    } catch (w) {
      Ge(t, t.return, w);
    }
  }
  function qi(e, t, i) {
    try {
      var a = t.updateQueue, s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        a = u;
        do {
          if ((a.tag & e) === e) {
            var h = a.inst, w = h.destroy;
            if (w !== void 0) {
              h.destroy = void 0, s = t;
              var T = i, P = w;
              try {
                P();
              } catch (F) {
                Ge(
                  s,
                  T,
                  F
                );
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (F) {
      Ge(t, t.return, F);
    }
  }
  function kh(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        Tm(t, i);
      } catch (a) {
        Ge(e, e.return, a);
      }
    }
  }
  function Uh(e, t, i) {
    i.props = zl(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (a) {
      Ge(e, t, a);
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
            var s = e.stateNode, u = ri(e.memoizedProps, s);
            (s.ref === null || s.ref.name !== u) && (s.ref = Xv(u)), a = s.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var h = new sn(e);
              x(
                e.child,
                !1,
                z1,
                h,
                void 0,
                void 0
              ), e.stateNode = h;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(a) : i.current = a;
      }
    } catch (w) {
      Ge(e, t, w);
    }
  }
  function At(e, t) {
    var i = e.ref, a = e.refCleanup;
    if (i !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (s) {
          Ge(e, t, s);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (s) {
          Ge(e, t, s);
        }
      else i.current = null;
  }
  function ps(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        ex(
          e.stateNode,
          t[i]
        );
  }
  function Vh(e) {
    for (var t = e.return; t !== null && (ud(t) && ex(e.stateNode, t.stateNode), !cd(t)); )
      t = t.return;
  }
  function zr(e) {
    for (var t = e.return; t !== null && (ud(t) && I1(e.stateNode, t.stateNode), !cd(t)); )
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
      Ge(e, e.return, s);
    }
  }
  function fd(e, t, i) {
    try {
      var a = e.stateNode;
      h1(a, e.type, i, t), a[kt] = t;
    } catch (s) {
      Ge(e, e.return, s);
    }
  }
  function Fh(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ji(e.type) || e.tag === 4;
  }
  function pd(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Fh(e.return)) return null;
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
      s = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(s, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(s), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Bn)), ps(e, a), ke = !0;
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
      s = e.stateNode, t ? i.insertBefore(s, t) : i.appendChild(s), ps(e, a), ke = !0;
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
  function Gh(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var a = e.type, s = t.attributes; s.length; )
        t.removeAttributeNode(s[0]);
      Ot(t, a, i), t[Et] = e, t[kt] = i;
    } catch (u) {
      Ge(e, e.return, u);
    }
  }
  var ms = !1, ln = null;
  function qh(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (ms = !0);
  }
  var kn = null;
  function $h() {
    var e = kn;
    return kn = null, e;
  }
  var Vt = 0;
  function ya(e, t, i, a, s) {
    return Vt = 0, Yh(
      e.child,
      t,
      i,
      a,
      s
    );
  }
  function Yh(e, t, i, a, s) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var h = e.stateNode;
        if (a !== null) {
          var w = Zd(h);
          a.push(w), w.view && (u = !0);
        } else
          u || Zd(h).view && (u = !0);
        ms = !0, $v(
          h,
          Vt === 0 ? t : t + "_" + Vt,
          i
        ), Vt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && s || Yh(
        e.child,
        t,
        i,
        a,
        s
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function Un(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Yv(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Un(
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
          t = oi(t.default, t.share), t !== "none" && (ya(
            e,
            i,
            t,
            null,
            !1
          ) || Un(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function md(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, a = e.memoizedProps, s = ri(a, i), u = oi(
        a.default,
        i.paired ? a.share : a.enter
      );
      u !== "none" ? ya(e, s, u, null, !1) ? (hs(e), i.paired || t || ja(e, a.onEnter)) : Un(e.child, !1) : hs(e);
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
                  var u = oi(
                    i.default,
                    i.share
                  );
                  if (u !== "none" && (ya(
                    e,
                    a,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, s.paired = u, u.paired = s, ja(e, i.onShare)) : Un(e.child, !1)), t.delete(a), t.size === 0) break;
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
      var t = e.memoizedProps, i = ri(t, e.stateNode), a = ln !== null ? ln.get(i) : void 0, s = oi(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      s !== "none" && (ya(e, i, s, null, !1) ? a !== void 0 ? (s = e.stateNode, a.paired = s, s.paired = a, ln.delete(i), ja(e, t.onShare)) : ja(e, t.onExit) : Un(e.child, !1)), ln !== null && hd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        vd(e), e = e.sibling;
    else
      ln !== null && hd(e);
  }
  function Xh(e) {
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
        (e.subtreeFlags & 33554432) !== 0 && Xh(e);
      e = e.sibling;
    }
  }
  function xd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Un(e.child, !1));
          }
          xd(e);
        }
        e = e.sibling;
      }
  }
  function vs(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Un(e.child, !1), xd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        vs(e), e = e.sibling;
    else xd(e);
  }
  function Qh(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Un(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Qh(e), e = e.sibling;
  }
  function yd(e, t, i, a, s, u, h) {
    for (var w = !1; t !== null; ) {
      if (t.tag === 5) {
        var T = t.stateNode;
        if (u !== null && Vt < u.length) {
          var P = u[Vt], F = Zd(T);
          (P.view || F.view) && (w = !0);
          var Y;
          if (Y = (e.flags & 4) === 0)
            if (F.clip) Y = !0;
            else {
              Y = P.rect;
              var I = F.rect;
              Y = Y.y !== I.y || Y.x !== I.x || Y.height !== I.height || Y.width !== I.width;
            }
          Y && (e.flags |= 4), F.abs ? F = !P.abs : (P = P.rect, F = F.rect, F = P.height !== F.height || P.width !== F.width), F && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && $v(
          T,
          Vt === 0 ? i : i + "_" + Vt,
          s
        ), w && (e.flags & 4) !== 0 || (kn === null && (kn = []), kn.push(
          T,
          Vt === 0 ? a : a + "_" + Vt,
          t.memoizedProps
        )), Vt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && h ? e.flags |= t.flags & 32 : yd(
        e,
        t.child,
        i,
        a,
        s,
        u,
        h
      ) && (w = !0));
      t = t.sibling;
    }
    return w;
  }
  function Kh(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, a = e.stateNode, s = ri(i, a), u = oi(i.default, i.update), h;
        h = e.memoizedState, e.memoizedState = null, a = e;
        var w = e.child;
        Vt = 0, s = yd(
          a,
          w,
          s,
          s,
          u,
          h,
          !1
        ), (e.flags & 4) !== 0 && s && ja(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Kh(e);
      e = e.sibling;
    }
  }
  var _t = !1, Ve = !1, Vn = !1, bd = !1, Zh = typeof WeakSet == "function" ? WeakSet : Set, wt = null, Fn = !1, Ir = !1, xs = !1, Sd = !1;
  function q_(e, t, i) {
    if (e = e.containerInfo, $d = Ha, e = tm(e), ou(e)) {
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
            var u = s.anchorOffset, h = s.focusNode;
            s = s.focusOffset;
            try {
              a.nodeType, h.nodeType;
            } catch {
              a = null;
              break e;
            }
            var w = 0, T = -1, P = -1, F = 0, Y = 0, I = e, V = null;
            t: for (; ; ) {
              for (var ie; I !== a || u !== 0 && I.nodeType !== 3 || (T = w + u), I !== h || s !== 0 && I.nodeType !== 3 || (P = w + s), I.nodeType === 3 && (w += I.nodeValue.length), (ie = I.firstChild) !== null; )
                V = I, I = ie;
              for (; ; ) {
                if (I === e) break t;
                if (V === a && ++F === u && (T = w), V === h && ++Y === s && (P = w), (ie = I.nextSibling) !== null) break;
                I = V, V = I.parentNode;
              }
              I = ie;
            }
            a = T === -1 || P === -1 ? null : { start: T, end: P };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Yd = { focusedElem: e, selectionRange: a }, Ha = !1, i = (i & 335544064) === i, wt = t, t = i ? 9270 : 1024; wt !== null; ) {
      if (e = wt, i && (a = e.deletions, a !== null))
        for (u = 0; u < a.length; u++)
          i && vd(a[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && qh(e), ys(i);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && i && vd(a), ys(i);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            i && qh(e), ys(i);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, wt = a) : (i && Xh(e), ys(i));
      }
    }
    ln = null;
  }
  function ys(e) {
    for (; wt !== null; ) {
      var t = wt, i = e, a = t.alternate, s = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((s & 1024) !== 0 && a !== null) {
            i = void 0, s = a.memoizedProps, a = a.memoizedState;
            var u = t.stateNode;
            try {
              var h = zl(
                t.type,
                s
              );
              i = u.getSnapshotBeforeUpdate(
                h,
                a
              ), u.__reactInternalSnapshotBeforeUpdate = i;
            } catch (w) {
              Ge(t, t.return, w);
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
        a.return = t.return, wt = a;
        break;
      }
      wt = t.return;
    }
  }
  function Jh(e, t, i) {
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
            } catch (h) {
              Ge(i, i.return, h);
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
            } catch (h) {
              Ge(
                i,
                i.return,
                h
              );
            }
          }
        a & 64 && kh(i), a & 512 && Ln(i, i.return);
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
            Tm(e, t);
          } catch (h) {
            Ge(i, i.return, h);
          }
        }
        break;
      case 27:
        t === null && a & 4 && Gh(i);
      case 26:
      case 5:
        Gn(e, i), t === null && a & 4 && dd(i), a & 512 && Ln(i, i.return);
        break;
      case 12:
        Gn(e, i);
        break;
      case 31:
        Gn(e, i), a & 4 && nv(e, i);
        break;
      case 13:
        Gn(e, i), a & 4 && iv(e, i), a & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = i1.bind(
          null,
          i
        ), P1(e, i))));
        break;
      case 22:
        if (a = i.memoizedState !== null || _t, !a) {
          var u = t !== null && t.memoizedState !== null || Ve;
          t = _t, s = Ve, _t = a, (Ve = u) && !s ? (a = 2, (i.subtreeFlags & 8772) !== 0 && (a |= 1), Tn(
            e,
            i,
            a
          )) : Gn(e, i), _t = t, Ve = s;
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
      Wh(e, t), e = e.sibling;
  }
  function Wh(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var a = i.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var s = e.stateNode, u = e.memoizedProps.style, h = u != null && u.hasOwnProperty("display") ? u.display : null;
            s.style.display = h == null || typeof h == "boolean" ? "" : ("" + h).trim();
          }
        } catch (T) {
          Ge(e, e.return, T);
        }
        wd(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, ke = !0;
        } catch (T) {
          Ge(e, e.return, T);
        }
        break;
      case 18:
        try {
          var w = e.stateNode;
          t ? qv(w, !0) : qv(e.stateNode, !1);
        } catch (T) {
          Ge(e, e.return, T);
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
  function wd(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, a = t;
          switch (i.tag) {
            case 4:
              Wh(i, a);
              break e;
            case 22:
              i.memoizedState === null && wd(i, a);
              break e;
            default:
              wd(i, a);
          }
        }
        e = e.sibling;
      }
  }
  function ev(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, ev(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Co(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var et = null, Ft = !1;
  function jn(e, t, i) {
    for (i = i.child; i !== null; )
      tv(e, t, i), i = i.sibling;
  }
  function tv(e, t, i) {
    if (Jt && typeof Jt.onCommitFiberUnmount == "function")
      try {
        Jt.onCommitFiberUnmount(lr, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        Ve || At(i, t), jn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !Ve && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        Ve || At(i, t), zr(i);
        var a = et, s = Ft;
        Ji(i.type) && (et = i.stateNode, Ft = !1), jn(
          e,
          t,
          i
        ), ax(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), et = a, Ft = s;
        break;
      case 5:
        Ve || At(i, t), zr(i);
      case 6:
        if (i.tag === 6 && zr(i), a = et, s = Ft, et = null, jn(
          e,
          t,
          i
        ), et = a, Ft = s, et !== null)
          if (Ft)
            try {
              (et.nodeType === 9 ? et.body : et.nodeName === "HTML" ? et.ownerDocument.body : et).removeChild(i.stateNode), ke = !0;
            } catch (u) {
              Ge(
                i,
                t,
                u
              );
            }
          else
            try {
              et.removeChild(i.stateNode), ke = !0;
            } catch (u) {
              Ge(
                i,
                t,
                u
              );
            }
        break;
      case 18:
        et !== null && (Ft ? (e = et, Gv(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Pa(e)) : Gv(et, i.stateNode));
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
        qi(2, i, t), Ve || qi(4, i, t), jn(
          e,
          t,
          i
        );
        break;
      case 1:
        Ve || (At(i, t), a = i.stateNode, typeof a.componentWillUnmount == "function" && Uh(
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
        Ve = (a = Ve) || i.memoizedState !== null, jn(
          e,
          t,
          i
        ), Ve = a;
        break;
      case 30:
        At(i, t), jn(
          e,
          t,
          i
        );
        break;
      case 7:
        Ve || At(i, t), jn(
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
  function nv(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Pa(e);
      } catch (i) {
        Ge(t, t.return, i);
      }
    }
  }
  function iv(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Pa(e);
      } catch (i) {
        Ge(t, t.return, i);
      }
  }
  function $_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Zh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Zh()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function bs(e, t) {
    var i = $_(e);
    t.forEach(function(a) {
      if (!i.has(a)) {
        i.add(a);
        var s = l1.bind(null, e, a);
        a.then(s, s);
      }
    });
  }
  function Pt(e, t, i) {
    var a = t.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var u = a[s], h = e, w = t, T = w;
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
        tv(h, w, u), et = null, Ft = !1, h = u.alternate, h !== null && (h.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        lv(t, e, i), t = t.sibling;
  }
  var Dn = null;
  function lv(e, t, i) {
    var a = e.alternate, s = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var u = 0; u < a.length; u++) {
            var h = a[u];
            h.ref.impl = h.nextImpl;
          }
        Pt(t, e, i), Lt(e), s & 4 && (qi(3, e, e.return), Mr(3, e), qi(5, e, e.return));
        break;
      case 1:
        Pt(t, e, i), Lt(e), s & 512 && (Ve || a === null || At(a, a.return)), s & 64 && _t && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (u = Dn, Pt(t, e, i), Lt(e), s & 512 && (Ve || a === null || At(a, a.return)), s & 4)
          if (s = a !== null ? a.memoizedState : null, i = e.memoizedState, a === null)
            if (i === null)
              if (e.stateNode === null)
                if (_t)
                  e.stateNode = Uv(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, s = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        a = s.getElementsByTagName("title")[0], (!a || a[or] || a[Et] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = s.createElement(t), s.head.insertBefore(
                          a,
                          s.querySelector("head > title")
                        )), Ot(a, t, i), a[Et] = e, bt(a), t = a;
                        break e;
                      case "link":
                        if (u = dx(
                          "link",
                          "href",
                          s
                        ).get(t + (i.href || ""))) {
                          for (h = 0; h < u.length; h++)
                            if (a = u[h], a.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && a.getAttribute("rel") === (i.rel == null ? null : i.rel) && a.getAttribute("title") === (i.title == null ? null : i.title) && a.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              u.splice(h, 1);
                              break t;
                            }
                        }
                        a = s.createElement(t), Ot(a, t, i), s.head.appendChild(a);
                        break;
                      case "meta":
                        if (u = dx(
                          "meta",
                          "content",
                          s
                        ).get(t + (i.content || ""))) {
                          for (h = 0; h < u.length; h++)
                            if (a = u[h], a.getAttribute("content") === (i.content == null ? null : "" + i.content) && a.getAttribute("name") === (i.name == null ? null : i.name) && a.getAttribute("property") === (i.property == null ? null : i.property) && a.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && a.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              u.splice(h, 1);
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
                _t || sf(u, e.type, e.stateNode);
            else
              e.stateNode = ux(
                u,
                i,
                e.memoizedProps
              );
          else
            s !== i ? (s === null ? (t = a.stateNode, t === null || Ve || t.parentNode.removeChild(t)) : s.count--, i === null ? _t || sf(u, e.type, e.stateNode) : ux(u, i, e.memoizedProps)) : i === null && e.stateNode !== null && fd(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        Pt(t, e, i), Lt(e), s & 512 && (Ve || a === null || At(a, a.return)), a !== null && s & 4 && fd(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (u = Vn, Vn = !1, Pt(t, e, i), Vn = u, Lt(e), s & 512 && (Ve || a === null || At(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            ta(t, ""), ke = !0;
          } catch (F) {
            Ge(e, e.return, F);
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
            i.nodeValue = t, ke = !0;
          } catch (F) {
            Ge(e, e.return, F);
          }
        }
        break;
      case 3:
        if (ke = !1, Is = null, u = Dn, Dn = Gr(t.containerInfo), Pt(t, e, i), Dn = u, Lt(e), s & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            Pa(t.containerInfo);
          } catch (F) {
            Ge(e, e.return, F);
          }
        bd && (bd = !1, av(e)), ke = !1;
        break;
      case 4:
        s = Vn, Vn = _t, a = Rg(), u = Dn, Dn = Gr(
          e.stateNode.containerInfo
        ), Pt(t, e, i), Lt(e), Dn = u, ke && Ir && (xs = !0), ke = a, Vn = s;
        break;
      case 12:
        Pt(t, e, i), Lt(e);
        break;
      case 31:
        Pt(t, e, i), Lt(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 13:
        Pt(t, e, i), Lt(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (ws = Zt()), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, h = a !== null && a.memoizedState !== null;
        var w = _t, T = Ve, P = Vn;
        _t = w || u, Vn = P || u, Ve = T || h, Pt(t, e, i), Ve = T, Vn = P, _t = w, Lt(e), s & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || a === null || h || _t || Ve || (t = h || Ve, i = _t, a = Ve, _t = u || _t, Ve = t, $i(e, 2), _t = i, Ve = a), !u && Vn || _d(e, u)), s & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, bs(e, i))));
        break;
      case 19:
        Pt(t, e, i), Lt(e), s & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, bs(e, t)));
        break;
      case 30:
        s & 512 && (Ve || a === null || At(a, a.return)), s = Rg(), u = Ir, h = (i & 335544064) === i, w = e.memoizedProps, Ir = h && oi(
          w.default,
          w.update
        ) !== "none", Pt(t, e, i), Lt(e), h && a !== null && ke && (e.flags |= 4), Ir = u, ke = s;
        break;
      case 21:
        break;
      case 7:
        s & 512 && (Ve || a === null || At(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        Pt(t, e, i), Lt(e);
    }
  }
  function Lt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, a = e.return; a !== null; ) {
          if (Fh(a)) {
            i = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = e.return; s !== null; ) {
          if (ud(s)) {
            var u = s.stateNode;
            a === null ? a = [u] : a.push(u);
          }
          if (cd(s)) break;
          s = s.return;
        }
        var h = a;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var w = i.stateNode, T = pd(e);
            gs(
              e,
              T,
              w,
              h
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
              h
            );
            break;
          case 3:
          case 4:
            var Y = i.stateNode.containerInfo, I = pd(e);
            gd(
              e,
              I,
              Y,
              h
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (V) {
        Ge(e, e.return, V);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function av(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        av(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ha = !0, t.reset(), Ha = !1), e = e.sibling;
      }
  }
  function ba(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        rv(t, e), t = t.sibling;
    else Kh(t);
  }
  function rv(e, t) {
    var i = e.alternate;
    if (i === null) md(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Sd = Fn = !1, $h(), ba(t, e), !Fn && !xs) {
            if (e = kn, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                i = e[a];
                var s = e[a + 1];
                Yv(i, e[a + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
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
          kn = null;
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
          a = Fn, s = $h(), Fn = !1, ba(t, e), Fn && (e.flags |= 4);
          var u = e.memoizedProps, h = e.stateNode;
          t = ri(u, h), h = ri(i.memoizedProps, h);
          var w = oi(u.default, u.update);
          w === "none" ? t = !1 : (u = i.memoizedState, i.memoizedState = null, i = e.child, Vt = 0, t = yd(
            e,
            i,
            t,
            h,
            w,
            u,
            !0
          ), Vt !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (ja(
            e,
            e.memoizedProps.onUpdate
          ), kn = s) : s !== null && (s.push.apply(s, kn), kn = s), Fn = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          ba(t, e);
      }
  }
  function Gn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Jh(e, t.alternate, t), t = t.sibling;
  }
  function $i(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, a = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          qi(4, i, i.return), $i(
            i,
            a
          );
          break;
        case 1:
          At(i, i.return);
          var s = i.stateNode;
          typeof s.componentWillUnmount == "function" && Uh(
            i,
            i.return,
            s
          ), $i(
            i,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && ax(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          At(i, i.return), i.tag !== 5 && i.tag !== 27 || zr(i), $i(
            i,
            a
          );
          break;
        case 6:
          zr(i);
          break;
        case 26:
          At(i, i.return), s = i.stateNode, i.memoizedState !== null || s === null || Ve || s.parentNode.removeChild(s), $i(
            i,
            a
          );
          break;
        case 22:
          i.memoizedState === null && $i(
            i,
            a
          );
          break;
        case 30:
          At(i, i.return), $i(
            i,
            a
          );
          break;
        case 7:
          At(i, i.return);
        default:
          $i(
            i,
            a
          );
      }
      e = e.sibling;
    }
  }
  function Tn(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var a = t.alternate, s = e, u = t, h = u.flags, w = (i & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Tn(
            s,
            u,
            i
          ), Mr(4, u);
          break;
        case 1:
          if (Tn(
            s,
            u,
            i
          ), a = u, s = a.stateNode, typeof s.componentDidMount == "function")
            try {
              s.componentDidMount();
            } catch (F) {
              Ge(a, a.return, F);
            }
          if (a = u, s = a.updateQueue, s !== null) {
            var T = a.stateNode;
            try {
              var P = s.shared.hiddenCallbacks;
              if (P !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < P.length; s++)
                  Dm(P[s], T);
            } catch (F) {
              Ge(a, a.return, F);
            }
          }
          w && h & 64 && kh(u), Ln(u, u.return);
          break;
        case 27:
          (i & 2) !== 0 && Gh(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || Vh(u), Tn(
            s,
            u,
            i
          ), w && a === null && h & 4 && dd(u), Ln(u, u.return);
          break;
        case 6:
          Vh(u);
          break;
        case 26:
          T = u.stateNode, u.memoizedState !== null || T === null || _t || sf(
            Gr(T.ownerDocument),
            u.type,
            T
          ), Tn(
            s,
            u,
            i
          ), w && a === null && h & 4 && dd(u), Ln(u, u.return);
          break;
        case 12:
          Tn(
            s,
            u,
            i
          );
          break;
        case 31:
          Tn(
            s,
            u,
            i
          ), w && h & 4 && nv(s, u);
          break;
        case 13:
          Tn(
            s,
            u,
            i
          ), w && h & 4 && iv(s, u);
          break;
        case 22:
          u.memoizedState === null && Tn(
            s,
            u,
            i
          ), Ln(u, u.return);
          break;
        case 30:
          Tn(
            s,
            u,
            i
          ), Ln(u, u.return);
          break;
        case 7:
          Ln(u, u.return);
        default:
          Tn(
            s,
            u,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Cd(e, t) {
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
        ov(
          e,
          t,
          i,
          a
        ), t = t.sibling;
    else s && Qh(t);
  }
  function ov(e, t, i, a) {
    var s = (i & 335544064) === i;
    s && t.alternate === null && t.return !== null && t.return.alternate !== null && vs(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        yn(
          e,
          t,
          i,
          a
        ), u & 2048 && Mr(9, t);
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
        ), s && Sd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && br(u)));
        break;
      case 12:
        if (u & 2048) {
          yn(
            e,
            t,
            i,
            a
          ), u = t.stateNode;
          try {
            var h = t.memoizedProps, w = h.id, T = h.onPostCommit;
            typeof T == "function" && T(
              w,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (P) {
            Ge(t, t.return, P);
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
        h = t.stateNode, w = t.alternate, t.memoizedState !== null ? (s && w !== null && w.memoizedState === null && vs(w), h._visibility & 2 ? yn(
          e,
          t,
          i,
          a
        ) : Br(
          e,
          t
        )) : (s && w !== null && w.memoizedState !== null && vs(t), h._visibility & 2 ? yn(
          e,
          t,
          i,
          a
        ) : (h._visibility |= 2, Sa(
          e,
          t,
          i,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Cd(w, t);
        break;
      case 24:
        yn(
          e,
          t,
          i,
          a
        ), u & 2048 && Rd(t.alternate, t);
        break;
      case 30:
        s && (u = t.alternate, u !== null && (Un(u.child, !0), Un(t.child, !0))), yn(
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
      var u = e, h = t, w = i, T = a, P = h.flags;
      switch (h.tag) {
        case 0:
        case 11:
        case 15:
          Sa(
            u,
            h,
            w,
            T,
            s
          ), Mr(8, h);
          break;
        case 23:
          break;
        case 22:
          var F = h.stateNode;
          h.memoizedState !== null ? F._visibility & 2 ? Sa(
            u,
            h,
            w,
            T,
            s
          ) : Br(
            u,
            h
          ) : (F._visibility |= 2, Sa(
            u,
            h,
            w,
            T,
            s
          )), s && P & 2048 && Cd(
            h.alternate,
            h
          );
          break;
        case 24:
          Sa(
            u,
            h,
            w,
            T,
            s
          ), s && P & 2048 && Rd(h.alternate, h);
          break;
        default:
          Sa(
            u,
            h,
            w,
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
            Br(i, a), s & 2048 && Cd(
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
        sv(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function sv(e, t, i) {
    switch (e.tag) {
      case 26:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e.memoizedState !== null ? J1(
          i,
          Dn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && mx(i, e)));
        break;
      case 5:
        Bl(
          e,
          t,
          i
        ), e.flags & Il && (e = e.stateNode, (t & 335544128) === t && mx(i, e));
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
  function cv(e) {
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
          wt = a, dv(
            a,
            e
          );
        }
      cv(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        uv(e), e = e.sibling;
  }
  function uv(e) {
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
          wt = a, dv(
            a,
            e
          );
        }
      cv(e);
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
  function dv(e, t) {
    for (; wt !== null; ) {
      var i = wt;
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
      if (a = i.child, a !== null) a.return = i, wt = a;
      else
        e: for (i = e; wt !== null; ) {
          a = wt;
          var s = a.sibling, u = a.return;
          if (ev(a), a === i) {
            wt = null;
            break e;
          }
          if (s !== null) {
            s.return = u, wt = s;
            break e;
          }
          wt = u;
        }
    }
  }
  var Y_ = {
    getCacheForType: function(e) {
      var t = jt(dt), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return jt(dt).controller.signal;
    }
  }, X_ = typeof WeakMap == "function" ? WeakMap : Map, Ue = 0, Qe = null, Ne = null, Ie = 0, Fe = 0, an = null, Yi = !1, _a = !1, Ed = !1, hi = 0, lt = 0, Xi = 0, Hl = 0, _s = 0, rn = 0, wa = 0, Pr = null, Gt = null, jd = !1, ws = 0, fv = 0, Cs = 1 / 0, Rs = null, Qi = null, tt = 0, An = null, Pl = null, qn = 0, Dd = 0, Td = null, pv = null, Ca = null, Ra = null, Ea = null, Lr = 0, Es = null;
  function on() {
    return (Ue & 2) !== 0 && Ie !== 0 ? Ie & -Ie : ne.T !== null ? Ld() : hg();
  }
  function gv() {
    if (rn === 0)
      if ((Ie & 536870912) === 0 || Ae) {
        var e = bo;
        bo <<= 1, (bo & 3932160) === 0 && (bo = 262144), rn = e;
      } else rn = 536870912;
    return e = Dt.current, e !== null && (e.flags |= 32), rn;
  }
  function ja(e, t) {
    if (t != null) {
      var i = e.stateNode, a = i.ref;
      a === null && (a = i.ref = Xv(
        ri(e.memoizedProps, i)
      )), Ra === null && (Ra = []), Ra.push(t.bind(null, a));
    }
  }
  function qt(e, t, i) {
    (e === Qe && (Fe === 2 || Fe === 9) || e.cancelPendingCommit !== null) && (Da(e, 0), Ki(
      e,
      Ie,
      rn,
      !1
    )), rr(e, i), ((Ue & 2) === 0 || e !== Qe) && (e === Qe && ((Ue & 2) === 0 && (Hl |= i), lt === 4 && Ki(
      e,
      Ie,
      rn,
      !1
    )), $n(e));
  }
  function mv(e, t, i) {
    if ((Ue & 6) !== 0) throw Error(o(327));
    var a = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || ar(e, t), s = a ? Z_(e, t) : Od(e, t, !0), u = a;
    do {
      if (s === 0) {
        _a && !a && Ki(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, u && !Q_(i)) {
          s = Od(e, t, !1), u = !1;
          continue;
        }
        if (s === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var h = 0;
          else
            h = e.pendingLanes & -536870913, h = h !== 0 ? h : h & 536870912 ? 536870912 : 0;
          if (h !== 0) {
            t = h;
            e: {
              var w = e;
              s = Pr;
              var T = w.current.memoizedState.isDehydrated;
              if (T && (Da(w, h).flags |= 256), h = Od(
                w,
                h,
                !1
              ), h !== 2 && h !== 6) {
                if (Ed && !T) {
                  w.errorRecoveryDisabledLanes |= u, Hl |= u, s = 4;
                  break e;
                }
                u = Gt, Gt = s, u !== null && (Gt === null ? Gt = u : Gt.push.apply(
                  Gt,
                  u
                ));
              }
              s = h;
            }
            if (u = !1, s !== 2) continue;
          }
        }
        if (s === 1) {
          Da(e, 0), Ki(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, u = s, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Ki(
                a,
                t,
                rn,
                !Yi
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
          if ((t & 62914560) === t && (s = ws + 300 - Zt(), 10 < s)) {
            if (Ki(
              a,
              t,
              rn,
              !Yi
            ), _o(a, 0, !0) !== 0) break e;
            qn = t, a.timeoutHandle = Kd(
              hv.bind(
                null,
                a,
                i,
                Gt,
                Rs,
                jd,
                t,
                rn,
                Hl,
                wa,
                Yi,
                u,
                "Throttled",
                -0,
                0
              ),
              s
            );
            break e;
          }
          hv(
            a,
            i,
            Gt,
            Rs,
            jd,
            t,
            rn,
            Hl,
            wa,
            Yi,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    $n(e);
  }
  function hv(e, t, i, a, s, u, h, w, T, P, F, Y, I, V) {
    e.timeoutHandle = -1;
    var ie = t.subtreeFlags, ge = (u & 335544064) === u;
    if (Y = null, (ge || ie & 8192 || (ie & 16785408) === 16785408) && (Y = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Bn
    }, ln = null, sv(
      t,
      u,
      Y
    ), ge && (ie = Y, ge = e.containerInfo, ge = (ge.nodeType === 9 ? ge : ge.ownerDocument).__reactViewTransition, ge != null && (ie.count++, ie.waitingForViewTransition = !0, ie = Yr.bind(ie), ge.finished.then(ie, ie))), ie = (u & 62914560) === u ? ws - Zt() : (u & 4194048) === u ? fv - Zt() : 0, ie = W1(
      Y,
      ie
    ), ie !== null)) {
      qn = u, e.cancelPendingCommit = ie(
        Cv.bind(
          null,
          e,
          t,
          u,
          i,
          a,
          s,
          h,
          w,
          T,
          P,
          F,
          Y,
          null,
          I,
          V
        )
      ), Ki(e, u, h, !P);
      return;
    }
    Cv(
      e,
      t,
      u,
      i,
      a,
      s,
      h,
      w,
      T,
      P,
      F,
      Y
    );
  }
  function Q_(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var a = 0; a < i.length; a++) {
          var s = i[a], u = s.getSnapshot;
          s = s.value;
          try {
            if (!tn(u(), s)) return !1;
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
  function Ki(e, t, i, a) {
    t = dg(e, t), t &= ~_s, t &= ~Hl, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var s = t; 0 < s; ) {
      var u = 31 - Wt(s), h = 1 << u;
      a[u] = -1, s &= ~h;
    }
    i !== 0 && pg(e, i, t);
  }
  function js() {
    return (Ue & 6) === 0 ? (kr(0), !1) : !0;
  }
  function Ad() {
    if (Ne !== null) {
      if (Fe === 0)
        var e = Ne.return;
      else
        e = Ne, ui = Rl = null, Pu(e), ga = null, wr = 0, e = Ne;
      for (; e !== null; )
        Lh(e.alternate, e), e = e.return;
      Ne = null;
    }
  }
  function Da(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, y1(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), qn = 0, Ad(), Qe = e, Ne = i = si(e.current, null), Ie = t, Fe = 0, an = null, Yi = !1, _a = ar(e, t), Ed = !1, wa = rn = _s = Hl = Xi = lt = 0, Gt = Pr = null, jd = !1, hi = dg(e, t), Io(), i;
  }
  function vv(e, t) {
    je = null, ne.H = rs, t === pa || t === $o ? (t = Cm(), Fe = 3) : t === Ru ? (t = Cm(), Fe = 4) : Fe = t === Wu ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, an = t, Ne === null && (lt = 1, os(
      e,
      mn(t, e.current)
    ));
  }
  function xv() {
    var e = Dt.current;
    return e === null ? !0 : (Ie & 4194048) === Ie ? zt === null : (Ie & 62914560) === Ie || (Ie & 536870912) !== 0 ? e === zt : !1;
  }
  function yv() {
    var e = ne.H;
    return ne.H = rs, e === null ? rs : e;
  }
  function bv() {
    var e = ne.A;
    return ne.A = Y_, e;
  }
  function Ds() {
    lt = 4, Yi || (Ie & 4194048) !== Ie && Dt.current !== null || (_a = !0), (Xi & 134217727) === 0 && (Hl & 134217727) === 0 || Qe === null || Ki(
      Qe,
      Ie,
      rn,
      !1
    );
  }
  function Od(e, t, i) {
    var a = Ue;
    Ue |= 2;
    var s = yv(), u = bv();
    (Qe !== e || Ie !== t) && (Rs = null, Da(e, t)), t = !1;
    var h = lt;
    e: do
      try {
        if (Fe !== 0 && Ne !== null) {
          var w = Ne, T = an;
          switch (Fe) {
            case 8:
              Ad(), h = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Dt.current === null && (t = !0);
              var P = Fe;
              if (Fe = 0, an = null, Ta(e, w, T, P), i && _a) {
                h = 0;
                break e;
              }
              break;
            default:
              P = Fe, Fe = 0, an = null, Ta(e, w, T, P);
          }
        }
        K_(), h = lt;
        break;
      } catch (F) {
        vv(e, F);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ui = Rl = null, Ue = a, ne.H = s, ne.A = u, Ne === null && (Qe = null, Ie = 0, Io()), h;
  }
  function K_() {
    for (; Ne !== null; ) Sv(Ne);
  }
  function Z_(e, t) {
    var i = Ue;
    Ue |= 2;
    var a = yv(), s = bv();
    Qe !== e || Ie !== t ? (Rs = null, Cs = Zt() + 500, Da(e, t)) : _a = ar(
      e,
      t
    );
    e: do
      try {
        if (Fe !== 0 && Ne !== null) {
          t = Ne;
          var u = an;
          t: switch (Fe) {
            case 1:
              Fe = 0, an = null, Ta(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (_m(u)) {
                Fe = 0, an = null, _v(t);
                break;
              }
              t = function() {
                Fe !== 2 && Fe !== 9 || Qe !== e || (Fe = 7), $n(e);
              }, u.then(t, t);
              break e;
            case 3:
              Fe = 7;
              break e;
            case 4:
              Fe = 5;
              break e;
            case 7:
              _m(u) ? (Fe = 0, an = null, _v(t)) : (Fe = 0, an = null, Ta(e, t, u, 7));
              break;
            case 5:
              var h = null;
              switch (Ne.tag) {
                case 26:
                  h = Ne.memoizedState;
                case 5:
                case 27:
                  var w = Ne;
                  if (h ? px(h) : w.stateNode.complete) {
                    Fe = 0, an = null;
                    var T = w.sibling;
                    if (T !== null) Ne = T;
                    else {
                      var P = w.return;
                      P !== null ? (Ne = P, Ts(P)) : Ne = null;
                    }
                    break t;
                  }
              }
              Fe = 0, an = null, Ta(e, t, u, 5);
              break;
            case 6:
              Fe = 0, an = null, Ta(e, t, u, 6);
              break;
            case 8:
              Ad(), lt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        J_();
        break;
      } catch (F) {
        vv(e, F);
      }
    while (!0);
    return ui = Rl = null, ne.H = a, ne.A = s, Ue = i, Ne !== null ? 0 : (Qe = null, Ie = 0, Io(), lt);
  }
  function J_() {
    for (; Ne !== null && !mS(); )
      Sv(Ne);
  }
  function Sv(e) {
    var t = Hh(e.alternate, e, hi);
    e.memoizedProps = e.pendingProps, t === null ? Ts(e) : Ne = t;
  }
  function _v(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Ah(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ie
        );
        break;
      case 11:
        t = Ah(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ie
        );
        break;
      case 5:
        Pu(t);
        var a = t;
        a === St && (Ae ? (Uo(a), a.tag === 5 && a.stateNode != null && (Ke = a.stateNode)) : (Uo(a), Ae = !0));
      default:
        Lh(i, t), t = Ne = dm(t, hi), t = Hh(i, t, hi);
    }
    e.memoizedProps = e.pendingProps, t === null ? Ts(e) : Ne = t;
  }
  function Ta(e, t, i, a) {
    ui = Rl = null, Pu(t), ga = null, wr = 0;
    var s = t.return;
    try {
      if (L_(
        e,
        s,
        t,
        i,
        Ie
      )) {
        lt = 1, os(
          e,
          mn(i, e.current)
        ), Ne = null;
        return;
      }
    } catch (u) {
      if (s !== null) throw Ne = s, u;
      lt = 1, os(
        e,
        mn(i, e.current)
      ), Ne = null;
      return;
    }
    t.flags & 32768 ? (Ae || a === 1 ? e = !0 : _a || (Ie & 536870912) !== 0 ? e = !1 : (Yi = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = Dt.current, a !== null && a.tag === 13 && (a.flags |= 16384))), wv(t, e)) : Ts(t);
  }
  function Ts(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        wv(
          t,
          Yi
        );
        return;
      }
      e = t.return;
      var i = F_(
        t.alternate,
        t,
        hi
      );
      if (i !== null) {
        Ne = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Ne = t;
        return;
      }
      Ne = t = e;
    } while (t !== null);
    lt === 0 && (lt = 5);
  }
  function wv(e, t) {
    do {
      var i = G_(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Ne = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Ne = e;
        return;
      }
      Ne = e = i;
    } while (e !== null);
    lt = 6, Ne = null;
  }
  function Cv(e, t, i, a, s, u, h, w, T, P, F, Y) {
    e.cancelPendingCommit = null;
    do
      As();
    while (tt !== 0);
    if ((Ue & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === Qe && (Ne = Qe = null, Ie = 0), Pl = t, An = e, qn = i, Td = s, pv = a, W_(
        e,
        t,
        i,
        h,
        w,
        T,
        Y
      );
    }
  }
  function W_(e, t, i, a, s, u, h) {
    var w = t.lanes | t.childLanes;
    if (Dd = w, w |= fu, RS(
      e,
      i,
      w,
      a,
      s,
      u
    ), Ra = null, (i & 335544064) === i ? (Ea = j_(e), a = 10262) : (Ea = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, a1(xo, function() {
      return Id(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), ms = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = ne.T, ne.T = null, s = de.p, de.p = 2, u = Ue, Ue |= 4;
      try {
        q_(e, t, i);
      } finally {
        Ue = u, de.p = s, ne.T = a;
      }
    }
    tt = 1, ms ? Ca = R1(
      h,
      e.containerInfo,
      Ea,
      Nd,
      Md,
      t1,
      zd,
      Id,
      e1
    ) : (Nd(), Md(), zd());
  }
  function e1(e) {
    if (tt !== 0) {
      var t = An.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function t1() {
    tt === 3 && (tt = 0, rv(Pl, An), tt = 4);
  }
  function Nd() {
    if (tt === 1) {
      tt = 0;
      var e = An, t = Pl, i = qn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = ne.T, ne.T = null;
        var s = de.p;
        de.p = 2;
        var u = Ue;
        Ue |= 4;
        try {
          Ir = xs = !1, lv(t, e, i), i = Yd;
          var h = tm(e.containerInfo), w = i.focusedElem, T = i.selectionRange;
          if (h !== w && w && w.ownerDocument && em(
            w.ownerDocument.documentElement,
            w
          )) {
            if (T !== null && ou(w)) {
              var P = T.start, F = T.end;
              if (F === void 0 && (F = P), "selectionStart" in w)
                w.selectionStart = P, w.selectionEnd = Math.min(
                  F,
                  w.value.length
                );
              else {
                var Y = w.ownerDocument || document, I = Y && Y.defaultView || window;
                if (I.getSelection) {
                  var V = I.getSelection(), ie = w.textContent.length, ge = Math.min(T.start, ie), De = T.end === void 0 ? ge : Math.min(T.end, ie);
                  !V.extend && ge > De && (h = De, De = ge, ge = h);
                  var H = Wg(
                    w,
                    ge
                  ), M = Wg(
                    w,
                    De
                  );
                  if (H && M && (V.rangeCount !== 1 || V.anchorNode !== H.node || V.anchorOffset !== H.offset || V.focusNode !== M.node || V.focusOffset !== M.offset)) {
                    var U = Y.createRange();
                    U.setStart(H.node, H.offset), V.removeAllRanges(), ge > De ? (V.addRange(U), V.extend(M.node, M.offset)) : (U.setEnd(M.node, M.offset), V.addRange(U));
                  }
                }
              }
            }
            for (Y = [], V = w; V = V.parentNode; )
              V.nodeType === 1 && Y.push({
                element: V,
                left: V.scrollLeft,
                top: V.scrollTop
              });
            for (typeof w.focus == "function" && w.focus(), w = 0; w < Y.length; w++) {
              var $ = Y[w];
              $.element.scrollLeft = $.left, $.element.scrollTop = $.top;
            }
          }
          Ha = !!$d, Yd = $d = null;
        } finally {
          Ue = u, de.p = s, ne.T = a;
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
        i = ne.T, ne.T = null;
        var a = de.p;
        de.p = 2;
        var s = Ue;
        Ue |= 4;
        try {
          Jh(e, t.alternate, t);
        } finally {
          Ue = s, de.p = a, ne.T = i;
        }
      }
      tt = 3;
    }
  }
  function zd() {
    if (tt === 4 || tt === 3) {
      tt = 0;
      var e = Ca;
      Ca = null, hS();
      var t = An, i = Pl, a = qn, s = pv, u = (a & 335544064) === a ? 10262 : 10256;
      if ((i.subtreeFlags & u) !== 0 || (i.flags & u) !== 0 ? tt = 5 : (tt = 0, Pl = An = null, Rv(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (Qi = null), Fc(a), i = i.stateNode, Jt && typeof Jt.onCommitFiberRoot == "function")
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
        i = ne.T, u = de.p, de.p = 2, ne.T = null;
        try {
          for (var h = t.onRecoverableError, w = 0; w < s.length; w++) {
            var T = s[w];
            h(T.value, {
              componentStack: T.stack
            });
          }
        } finally {
          ne.T = i, de.p = u;
        }
      }
      if (s = Ra, h = Ea, Ea = null, s !== null && (Ra = null, h === null && (h = []), e !== null))
        for (T = 0; T < s.length; T++)
          i = (0, s[T])(
            h
          ), i !== void 0 && e.finished.finally(i);
      (qn & 3) !== 0 && As(), $n(t), u = t.pendingLanes, (a & 261930) !== 0 && (u & 42) !== 0 ? t === Es ? Lr++ : (Lr = 0, Es = t) : (Lr = 0, Es = null), kr(0);
    }
  }
  function Rv(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, br(t)));
  }
  function As() {
    return Ca !== null && (Ca.skipTransition(), Ca = null), Nd(), Md(), zd(), Id();
  }
  function Id() {
    if (tt !== 5) return !1;
    var e = An, t = Dd;
    Dd = 0;
    var i = Fc(qn), a = ne.T, s = de.p;
    try {
      de.p = 32 > i ? 32 : i, ne.T = null, i = Td, Td = null;
      var u = An, h = qn;
      if (tt = 0, Pl = An = null, qn = 0, (Ue & 6) !== 0) throw Error(o(331));
      var w = Ue;
      if (Ue |= 4, uv(u.current), ov(
        u,
        u.current,
        h,
        i
      ), Ue = w, kr(0, !1), Jt && typeof Jt.onPostCommitFiberRoot == "function")
        try {
          Jt.onPostCommitFiberRoot(lr, u);
        } catch {
        }
      return !0;
    } finally {
      de.p = s, ne.T = a, Rv(e, t);
    }
  }
  function Ev(e, t, i) {
    t = mn(i, t), t = Ju(e.stateNode, t, 2), e = Ui(e, t, 2), e !== null && (rr(e, 2), $n(e));
  }
  function Ge(e, t, i) {
    if (e.tag === 3)
      Ev(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Ev(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Qi === null || !Qi.has(a))) {
            e = mn(i, e), i = _h(2), a = Ui(t, i, 2), a !== null && (wh(
              i,
              a,
              t,
              e
            ), rr(a, 2), $n(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function Bd(e, t, i) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new X_();
      var s = /* @__PURE__ */ new Set();
      a.set(t, s);
    } else
      s = a.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), a.set(t, s));
    s.has(i) || (Ed = !0, s.add(i), e = n1.bind(null, e, t, i), t.then(e, e));
  }
  function n1(e, t, i) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Qe === e && (Ie & i) === i && ((lt === 4 || lt === 3 && (Ie & 62914560) === Ie && 300 > Zt() - ws) && (Ue & 2) === 0 ? Da(e, 0) : _s |= i, wa === Ie && (wa = 0)), $n(e);
  }
  function jv(e, t) {
    t === 0 && (t = fg()), e = _l(e, t), e !== null && (rr(e, t), $n(e));
  }
  function i1(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), jv(e, i);
  }
  function l1(e, t) {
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
    a !== null && a.delete(t), jv(e, i);
  }
  function a1(e, t) {
    return Lc(e, t);
  }
  var Aa = null, Oa = null, Hd = !1, Os = !1, Pd = !1, Zi = 0;
  function $n(e) {
    e !== Oa && e.next === null && (Oa === null ? Aa = Oa = e : Oa = Oa.next = e), Os = !0, Hd || (Hd = !0, o1());
  }
  function kr(e, t) {
    if (!Pd && Os) {
      Pd = !0;
      do
        for (var i = !1, a = Aa; a !== null; ) {
          if (e !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var h = a.suspendedLanes, w = a.pingedLanes;
              u = (1 << 31 - Wt(42 | e) + 1) - 1, u &= s & ~(h & ~w), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (i = !0, Ov(a, u));
          } else
            u = Ie, u = _o(
              a,
              a === Qe ? u : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (u & 3) === 0 || ar(a, u) || (i = !0, Ov(a, u));
          a = a.next;
        }
      while (i);
      Pd = !1;
    }
  }
  function r1() {
    Dv();
  }
  function Dv() {
    Os = Hd = !1;
    var e = 0;
    Zi !== 0 && x1() && (e = Zi);
    for (var t = Zt(), i = null, a = Aa; a !== null; ) {
      var s = a.next, u = Tv(a, t);
      u === 0 ? (a.next = null, i === null ? Aa = s : i.next = s, s === null && (Oa = i)) : (i = a, (e !== 0 || (u & 3) !== 0) && (Os = !0)), a = s;
    }
    tt !== 0 && tt !== 5 || kr(e), Zi !== 0 && (Zi = 0);
  }
  function Tv(e, t) {
    for (var i = e.suspendedLanes, a = e.pingedLanes, s = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var h = 31 - Wt(u), w = 1 << h, T = s[h];
      T === -1 ? ((w & i) === 0 || (w & a) !== 0) && (s[h] = CS(w, t)) : T <= t && (e.expiredLanes |= w), u &= ~w;
    }
    if (t = Qe, i = Ie, i = _o(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, i === 0 || e === t && (Fe === 2 || Fe === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && kc(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || ar(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (a !== null && kc(a), Fc(i)) {
        case 2:
        case 8:
          i = cg;
          break;
        case 32:
          i = xo;
          break;
        case 268435456:
          i = ug;
          break;
        default:
          i = xo;
      }
      return a = Av.bind(null, e), i = Lc(i, a), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return a !== null && a !== null && kc(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Av(e, t) {
    if (tt !== 0 && tt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (As() && e.callbackNode !== i)
      return null;
    var a = Ie;
    return a = _o(
      e,
      e === Qe ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (mv(e, a, t), Tv(e, Zt()), e.callbackNode != null && e.callbackNode === i ? Av.bind(null, e) : null);
  }
  function Ov(e, t) {
    if (As()) return null;
    mv(e, t, !0);
  }
  function o1() {
    b1(function() {
      (Ue & 6) !== 0 ? Lc(
        sg,
        r1
      ) : Dv();
    });
  }
  function Ld() {
    if (Zi === 0) {
      var e = Dl;
      e === 0 && (e = yo, yo <<= 1, (yo & 261888) === 0 && (yo = 256)), Zi = e;
    }
    return Zi;
  }
  function Nv(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : jo(e);
  }
  function s1(e, t, i, a, s) {
    if (t === "submit" && i && i.stateNode === s) {
      var u = Nv(
        (s[kt] || null).action
      ), h = a.submitter;
      h && (t = (t = h[kt] || null) ? Nv(t.formAction) : h.getAttribute("formAction"), t !== null && (u = t, h = null));
      var w = new Oo(
        "action",
        "action",
        null,
        a,
        s
      );
      e.push({
        event: w,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (Zi !== 0) {
                  var T = new FormData(s, h);
                  Yu(
                    i,
                    {
                      pending: !0,
                      data: T,
                      method: s.method,
                      action: u
                    },
                    null,
                    T
                  );
                }
              } else
                typeof u == "function" && (w.preventDefault(), T = new FormData(s, h), Yu(
                  i,
                  {
                    pending: !0,
                    data: T,
                    method: s.method,
                    action: u
                  },
                  u,
                  T
                ));
            },
            currentTarget: s
          }
        ]
      });
    }
  }
  for (var kd = 0; kd < du.length; kd++) {
    var Ud = du[kd], c1 = Ud.toLowerCase(), u1 = Ud[0].toUpperCase() + Ud.slice(1);
    En(
      c1,
      "on" + u1
    );
  }
  En(lm, "onAnimationEnd"), En(am, "onAnimationIteration"), En(rm, "onAnimationStart"), En("dblclick", "onDoubleClick"), En("focusin", "onFocus"), En("focusout", "onBlur"), En(y_, "onTransitionRun"), En(b_, "onTransitionStart"), En(S_, "onTransitionCancel"), En(om, "onTransitionEnd"), Wl("onMouseEnter", ["mouseout", "mouseover"]), Wl("onMouseLeave", ["mouseout", "mouseover"]), Wl("onPointerEnter", ["pointerout", "pointerover"]), Wl("onPointerLeave", ["pointerout", "pointerover"]), yl(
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
  var Ur = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), d1 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Ur)
  );
  function Mv(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var a = e[i], s = a.event;
      a = a.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var h = a.length - 1; 0 <= h; h--) {
            var w = a[h], T = w.instance, P = w.currentTarget;
            if (w = w.listener, T !== u && s.isPropagationStopped())
              break e;
            u = w, s.currentTarget = P;
            try {
              u(s);
            } catch (F) {
              zo(F);
            }
            s.currentTarget = null, u = T;
          }
        else
          for (h = 0; h < a.length; h++) {
            if (w = a[h], T = w.instance, P = w.currentTarget, w = w.listener, T !== u && s.isPropagationStopped())
              break e;
            u = w, s.currentTarget = P;
            try {
              u(s);
            } catch (F) {
              zo(F);
            }
            s.currentTarget = null, u = T;
          }
      }
    }
  }
  function Me(e, t) {
    var i = t[xg];
    i === void 0 && (i = t[xg] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    i.has(a) || (zv(t, e, 2, !1), i.add(a));
  }
  function Vd(e, t, i) {
    var a = 0;
    t && (a |= 4), zv(
      i,
      e,
      a,
      t
    );
  }
  var Ns = "_reactListening" + Math.random().toString(36).slice(2);
  function Fd(e) {
    if (!e[Ns]) {
      e[Ns] = !0, Sg.forEach(function(i) {
        i !== "selectionchange" && (d1.has(i) || Vd(i, !1, e), Vd(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Ns] || (t[Ns] = !0, Vd("selectionchange", !1, t));
    }
  }
  function zv(e, t, i, a) {
    switch (wx(t)) {
      case 2:
        var s = iw;
        break;
      case 8:
        s = lw;
        break;
      default:
        s = uf;
    }
    i = s.bind(
      null,
      t,
      i,
      e
    ), s = void 0, !Zc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), a ? s !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: s
    }) : e.addEventListener(t, i, !0) : s !== void 0 ? e.addEventListener(t, i, {
      passive: s
    }) : e.addEventListener(t, i, !1);
  }
  function Gd(e, t, i, a, s) {
    var u = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var h = a.tag;
        if (h === 3 || h === 4) {
          var w = a.stateNode.containerInfo;
          if (w === s) break;
          if (h === 4)
            for (h = a.return; h !== null; ) {
              var T = h.tag;
              if ((T === 3 || T === 4) && h.stateNode.containerInfo === s)
                return;
              h = h.return;
            }
          for (; w !== null; ) {
            if (h = xl(w), h === null) return;
            if (T = h.tag, T === 5 || T === 6 || T === 26 || T === 27) {
              a = u = h;
              continue e;
            }
            w = w.parentNode;
          }
        }
        a = a.return;
      }
    zg(function() {
      var P = u, F = Qc(i), Y = [];
      e: {
        var I = sm.get(e);
        if (I !== void 0) {
          var V = Oo, ie = e;
          switch (e) {
            case "keypress":
              if (To(i) === 0) break e;
            case "keydown":
            case "keyup":
              V = QS;
              break;
            case "focusin":
              ie = "focus", V = tu;
              break;
            case "focusout":
              ie = "blur", V = tu;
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
              V = Hg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              V = HS;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              V = e_;
              break;
            case lm:
            case am:
            case rm:
              V = kS;
              break;
            case om:
              V = n_;
              break;
            case "scroll":
            case "scrollend":
              V = IS;
              break;
            case "wheel":
              V = l_;
              break;
            case "copy":
            case "cut":
            case "paste":
              V = VS;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              V = Lg;
              break;
            case "submit":
              V = JS;
              break;
            case "toggle":
            case "beforetoggle":
              V = r_;
          }
          var ge = (t & 4) !== 0, De = !ge && (e === "scroll" || e === "scrollend"), H = ge ? I !== null ? I + "Capture" : null : I;
          ge = [];
          for (var M = P, U; M !== null; ) {
            var $ = M;
            if (U = $.stateNode, $ = $.tag, $ !== 5 && $ !== 26 && $ !== 27 || U === null || H === null || ($ = cr(M, H), $ != null && ge.push(
              Vr(M, $, U)
            )), De) break;
            M = M.return;
          }
          0 < ge.length && (I = new V(
            I,
            ie,
            null,
            i,
            F
          ), Y.push({ event: I, listeners: ge }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (V = e === "mouseover" || e === "pointerover", I = e === "mouseout" || e === "pointerout", V && i !== Xc && (ie = i.relatedTarget || i.fromElement) && (xl(ie) || ie[Kl]))
            break e;
          (I || V) && (ie = F.window === F ? F : (V = F.ownerDocument) ? V.defaultView || V.parentWindow : window, I ? (V = i.relatedTarget || i.toElement, I = P, V = V ? xl(V) : null, V !== null && (De = f(V), ge = V.tag, V !== De || ge !== 5 && ge !== 27 && ge !== 6) && (V = null)) : (I = null, V = P), I !== V && (ge = Hg, $ = "onMouseLeave", H = "onMouseEnter", M = "mouse", (e === "pointerout" || e === "pointerover") && (ge = Lg, $ = "onPointerLeave", H = "onPointerEnter", M = "pointer"), De = I == null ? ie : sr(I), U = V == null ? ie : sr(V), ie = new ge(
            $,
            M + "leave",
            I,
            i,
            F
          ), ie.target = De, ie.relatedTarget = U, $ = null, xl(F) === P && (ge = new ge(
            H,
            M + "enter",
            V,
            i,
            F
          ), ge.target = U, ge.relatedTarget = De, $ = ge), De = $, ge = I && V ? B(
            I,
            V,
            f1
          ) : null, I !== null && Iv(
            Y,
            ie,
            I,
            ge,
            !1
          ), V !== null && De !== null && Iv(
            Y,
            De,
            V,
            ge,
            !0
          )));
        }
        e: {
          if (I = P ? sr(P) : window, V = I.nodeName && I.nodeName.toLowerCase(), V === "select" || V === "input" && I.type === "file")
            var pe = Yg;
          else if (qg(I))
            if (Xg)
              pe = h_;
            else {
              pe = g_;
              var Be = p_;
            }
          else
            V = I.nodeName, !V || V.toLowerCase() !== "input" || I.type !== "checkbox" && I.type !== "radio" ? P && Yc(P.elementType) && (pe = Yg) : pe = m_;
          if (pe && (pe = pe(e, P))) {
            $g(
              Y,
              pe,
              i,
              F
            );
            break e;
          }
          Be && Be(e, I, P);
        }
        switch (Be = P ? sr(P) : window, e) {
          case "focusin":
            (qg(Be) || Be.contentEditable === "true") && (aa = Be, su = P, vr = null);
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
            cu = !1, nm(Y, i, F);
            break;
          case "selectionchange":
            if (x_) break;
          case "keydown":
          case "keyup":
            nm(Y, i, F);
        }
        var ve;
        if (iu)
          e: {
            switch (e) {
              case "compositionstart":
                var ye = "onCompositionStart";
                break e;
              case "compositionend":
                ye = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ye = "onCompositionUpdate";
                break e;
            }
            ye = void 0;
          }
        else
          la ? Fg(e, i) && (ye = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (ye = "onCompositionStart");
        ye && (kg && i.locale !== "ko" && (la || ye !== "onCompositionStart" ? ye === "onCompositionEnd" && la && (ve = Ig()) : (Ni = F, Jc = "value" in Ni ? Ni.value : Ni.textContent, la = !0)), Be = Ms(P, ye), 0 < Be.length && (ye = new Pg(
          ye,
          e,
          null,
          i,
          F
        ), Y.push({ event: ye, listeners: Be }), ve ? ye.data = ve : (ve = Gg(i), ve !== null && (ye.data = ve)))), (ve = s_ ? c_(e, i) : u_(e, i)) && (ye = Ms(P, "onBeforeInput"), 0 < ye.length && (Be = new Pg(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          F
        ), Y.push({
          event: Be,
          listeners: ye
        }), Be.data = ve)), s1(
          Y,
          e,
          P,
          i,
          F
        );
      }
      Mv(Y, t);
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
      var s = e, u = s.stateNode;
      if (s = s.tag, s !== 5 && s !== 26 && s !== 27 || u === null || (s = cr(e, i), s != null && a.unshift(
        Vr(e, s, u)
      ), s = cr(e, t), s != null && a.push(
        Vr(e, s, u)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function f1(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Iv(e, t, i, a, s) {
    for (var u = t._reactName, h = []; i !== null && i !== a; ) {
      var w = i, T = w.alternate, P = w.stateNode;
      if (w = w.tag, T !== null && T === a) break;
      w !== 5 && w !== 26 && w !== 27 || P === null || (T = P, s ? (P = cr(i, u), P != null && h.unshift(
        Vr(i, P, T)
      )) : s || (P = cr(i, u), P != null && h.push(
        Vr(i, P, T)
      ))), i = i.return;
    }
    h.length !== 0 && e.push({ event: t, listeners: h });
  }
  var p1 = /\r\n?/g, g1 = /\u0000|\uFFFD/g;
  function Bv(e) {
    return (typeof e == "string" ? e : "" + e).replace(p1, `
`).replace(g1, "");
  }
  function Hv(e, t) {
    return t = Bv(t), Bv(e) === t;
  }
  function qe(e, t, i, a, s, u) {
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
        Ng(e, a, u);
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
          typeof u == "function" && (i === "formAction" ? (t !== "input" && qe(e, t, "name", s.name, s, null), qe(
            e,
            t,
            "formEncType",
            s.formEncType,
            s,
            null
          ), qe(
            e,
            t,
            "formMethod",
            s.formMethod,
            s,
            null
          ), qe(
            e,
            t,
            "formTarget",
            s.formTarget,
            s,
            null
          )) : (qe(e, t, "encType", s.encType, s, null), qe(e, t, "method", s.method, s, null), qe(e, t, "target", s.target, s, null)));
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
        a != null && Me("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Me("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (s.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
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
        Me("beforetoggle", e), Me("toggle", e), Ro(e, "popover", a);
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
        Ro(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = MS.get(i) || i, Ro(e, i, a);
        else return;
    }
    ke = !0;
  }
  function qd(e, t, i, a, s, u) {
    switch (i) {
      case "style":
        Ng(e, a, u);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (s.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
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
        a != null && Me("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Me("scrollend", e);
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
        if (!_g.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (s = i.endsWith("Capture"), u = i.slice(2, s ? i.length - 7 : void 0), t = e[kt] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(u, t, s), typeof a == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(u, a, s);
              break e;
            }
            ke = !0, i in e ? e[i] = a : a === !0 ? e.setAttribute(i, "") : Ro(e, i, a);
          }
        return;
    }
    ke = !0;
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
        Me("error", e), Me("load", e);
        var a = !1, s = !1, u;
        for (u in i)
          if (i.hasOwnProperty(u)) {
            var h = i[u];
            if (h != null)
              switch (u) {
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
                  qe(e, t, u, h, i, null);
              }
          }
        s && qe(e, t, "srcSet", i.srcSet, i, null), a && qe(e, t, "src", i.src, i, null);
        return;
      case "input":
        Me("invalid", e);
        var w = u = h = s = null, T = null, P = null;
        for (a in i)
          if (i.hasOwnProperty(a)) {
            var F = i[a];
            if (F != null)
              switch (a) {
                case "name":
                  s = F;
                  break;
                case "type":
                  h = F;
                  break;
                case "checked":
                  T = F;
                  break;
                case "defaultChecked":
                  P = F;
                  break;
                case "value":
                  u = F;
                  break;
                case "defaultValue":
                  w = F;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (F != null)
                    throw Error(o(137, t));
                  break;
                default:
                  qe(e, t, a, F, i, null);
              }
          }
        Dg(
          e,
          u,
          w,
          T,
          P,
          h,
          s,
          !1
        );
        return;
      case "select":
        Me("invalid", e), a = h = u = null;
        for (s in i)
          if (i.hasOwnProperty(s) && (w = i[s], w != null))
            switch (s) {
              case "value":
                u = w;
                break;
              case "defaultValue":
                h = w;
                break;
              case "multiple":
                a = w;
              default:
                qe(e, t, s, w, i, null);
            }
        t = u, i = h, e.multiple = !!a, t != null ? ea(e, !!a, t, !1) : i != null && ea(e, !!a, i, !0);
        return;
      case "textarea":
        Me("invalid", e), u = s = a = null;
        for (h in i)
          if (i.hasOwnProperty(h) && (w = i[h], w != null))
            switch (h) {
              case "value":
                a = w;
                break;
              case "defaultValue":
                s = w;
                break;
              case "children":
                u = w;
                break;
              case "dangerouslySetInnerHTML":
                if (w != null) throw Error(o(91));
                break;
              default:
                qe(e, t, h, w, i, null);
            }
        Ag(e, a, s, u);
        return;
      case "option":
        for (T in i)
          if (i.hasOwnProperty(T) && (a = i[T], a != null))
            switch (T) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                qe(e, t, T, a, i, null);
            }
        return;
      case "dialog":
        Me("beforetoggle", e), Me("toggle", e), Me("cancel", e), Me("close", e);
        break;
      case "iframe":
      case "object":
        Me("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Ur.length; a++)
          Me(Ur[a], e);
        break;
      case "image":
        Me("error", e), Me("load", e);
        break;
      case "details":
        Me("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Me("error", e), Me("load", e);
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
                qe(e, t, P, a, i, null);
            }
        return;
      default:
        if (Yc(t)) {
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
    for (w in i)
      i.hasOwnProperty(w) && (a = i[w], a != null && qe(e, t, w, a, i, null));
  }
  var m1 = {};
  function h1(e, t, i, a) {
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
        var s = null, u = null, h = null, w = null, T = null, P = null, F = null;
        for (V in i) {
          var Y = i[V];
          if (i.hasOwnProperty(V) && Y != null)
            switch (V) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                T = Y;
              default:
                a.hasOwnProperty(V) || qe(e, t, V, null, a, Y);
            }
        }
        for (var I in a) {
          var V = a[I];
          if (Y = i[I], a.hasOwnProperty(I) && (V != null || Y != null))
            switch (I) {
              case "type":
                V !== Y && (ke = !0), u = V;
                break;
              case "name":
                V !== Y && (ke = !0), s = V;
                break;
              case "checked":
                V !== Y && (ke = !0), P = V;
                break;
              case "defaultChecked":
                V !== Y && (ke = !0), F = V;
                break;
              case "value":
                V !== Y && (ke = !0), h = V;
                break;
              case "defaultValue":
                V !== Y && (ke = !0), w = V;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (V != null)
                  throw Error(o(137, t));
                break;
              default:
                V !== Y && qe(
                  e,
                  t,
                  I,
                  V,
                  a,
                  Y
                );
            }
        }
        qc(
          e,
          h,
          w,
          T,
          P,
          F,
          u,
          s
        );
        return;
      case "select":
        V = h = w = I = null;
        for (u in i)
          if (T = i[u], i.hasOwnProperty(u) && T != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                V = T;
              default:
                a.hasOwnProperty(u) || qe(
                  e,
                  t,
                  u,
                  null,
                  a,
                  T
                );
            }
        for (s in a)
          if (u = a[s], T = i[s], a.hasOwnProperty(s) && (u != null || T != null))
            switch (s) {
              case "value":
                u !== T && (ke = !0), I = u;
                break;
              case "defaultValue":
                u !== T && (ke = !0), w = u;
                break;
              case "multiple":
                u !== T && (ke = !0), h = u;
              default:
                u !== T && qe(
                  e,
                  t,
                  s,
                  u,
                  a,
                  T
                );
            }
        t = w, i = h, a = V, I != null ? ea(e, !!i, I, !1) : !!a != !!i && (t != null ? ea(e, !!i, t, !0) : ea(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        V = I = null;
        for (w in i)
          if (s = i[w], i.hasOwnProperty(w) && s != null && !a.hasOwnProperty(w))
            switch (w) {
              case "value":
                break;
              case "children":
                break;
              default:
                qe(e, t, w, null, a, s);
            }
        for (h in a)
          if (s = a[h], u = i[h], a.hasOwnProperty(h) && (s != null || u != null))
            switch (h) {
              case "value":
                s !== u && (ke = !0), I = s;
                break;
              case "defaultValue":
                s !== u && (ke = !0), V = s;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (s != null) throw Error(o(91));
                break;
              default:
                s !== u && qe(e, t, h, s, a, u);
            }
        Tg(e, I, V);
        return;
      case "option":
        for (var ie in i)
          if (I = i[ie], i.hasOwnProperty(ie) && I != null && !a.hasOwnProperty(ie))
            switch (ie) {
              case "selected":
                e.selected = !1;
                break;
              default:
                qe(
                  e,
                  t,
                  ie,
                  null,
                  a,
                  I
                );
            }
        for (T in a)
          if (I = a[T], V = i[T], a.hasOwnProperty(T) && I !== V && (I != null || V != null))
            switch (T) {
              case "selected":
                I !== V && (ke = !0), e.selected = I && typeof I != "function" && typeof I != "symbol";
                break;
              default:
                qe(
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
        for (var ge in i)
          I = i[ge], i.hasOwnProperty(ge) && I != null && !a.hasOwnProperty(ge) && qe(e, t, ge, null, a, I);
        for (P in a)
          if (I = a[P], V = i[P], a.hasOwnProperty(P) && I !== V && (I != null || V != null))
            switch (P) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (I != null)
                  throw Error(o(137, t));
                break;
              default:
                qe(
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
        if (Yc(t)) {
          for (var De in i)
            I = i[De], i.hasOwnProperty(De) && I !== void 0 && !a.hasOwnProperty(De) && qd(
              e,
              t,
              De,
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
    for (var H in i)
      I = i[H], i.hasOwnProperty(H) && I != null && !a.hasOwnProperty(H) && qe(e, t, H, null, a, I);
    for (Y in a)
      I = a[Y], V = i[Y], !a.hasOwnProperty(Y) || I === V || I == null && V == null || qe(e, t, Y, I, a, V);
  }
  function Pv(e) {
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
  function v1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), a = 0; a < i.length; a++) {
        var s = i[a], u = s.transferSize, h = s.initiatorType, w = s.duration;
        if (u && w && Pv(h)) {
          for (h = 0, w = s.responseEnd, a += 1; a < i.length; a++) {
            var T = i[a], P = T.startTime;
            if (P > w) break;
            var F = T.transferSize, Y = T.initiatorType;
            F && Pv(Y) && (T = T.responseEnd, h += F * (T < w ? 1 : (w - P) / (T - P)));
          }
          if (--a, t += 8 * (u + h) / (s.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var $d = null, Yd = null;
  function Fr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Lv(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function kv(e, t) {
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
  function Uv(e, t, i, a) {
    return i = Fr(
      i
    ).createElement(e), i[Et] = a, i[kt] = t, Ot(i, e, t), bt(i), i;
  }
  function Xd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Qd = null;
  function x1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Qd ? !1 : (Qd = e, !0) : (Qd = null, !1);
  }
  var Kd = typeof setTimeout == "function" ? setTimeout : void 0, y1 = typeof clearTimeout == "function" ? clearTimeout : void 0, Vv = typeof Promise == "function" ? Promise : void 0, Fv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Kd, b1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Vv < "u" ? function(e) {
    return Vv.resolve(null).then(e).catch(S1);
  } : Kd;
  function S1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ji(e) {
    return e === "head";
  }
  function Gv(e, t) {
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
          for (var u = i.firstChild; u; ) {
            var h = u.nextSibling, w = u.nodeName;
            u[or] || w === "SCRIPT" || w === "STYLE" || w === "LINK" && u.rel.toLowerCase() === "stylesheet" || i.removeChild(u), u = h;
          }
        } else
          i === "body" && af(e.ownerDocument.body);
      i = s;
    } while (i);
    Pa(t);
  }
  function qv(e, t) {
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
  function $v(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var s = a = 0; s < t.length; s++) {
          var u = t[s];
          0 < u.width && 0 < u.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function Yv(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function _1(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function Zd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return _1(t, i, e);
  }
  function w1(e) {
    return e.documentElement.clientHeight;
  }
  function C1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function R1(e, t, i, a, s, u, h, w, T) {
    var P = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var F = P.startViewTransition({
        update: function() {
          var I = P.defaultView, V = I.navigation && I.navigation.transition, ie = P.fonts.status;
          a();
          var ge = [];
          if (ie === "loaded" && (w1(P), P.fonts.status === "loading" && ge.push(P.fonts.ready)), ie = ge.length, e !== null)
            for (var De = e.suspenseyImages, H = 0, M = 0; M < De.length; M++) {
              var U = De[M];
              if (!U.complete) {
                var $ = U.getBoundingClientRect();
                if (0 < $.bottom && 0 < $.right && $.top < I.innerHeight && $.left < I.innerWidth) {
                  if (H += gx(U), H > Bs) {
                    ge.length = ie;
                    break;
                  }
                  U = new Promise(
                    C1.bind(U)
                  ), ge.push(U);
                }
              }
            }
          if (0 < ge.length)
            return I = Promise.race([
              Promise.all(ge),
              new Promise(function(pe) {
                return setTimeout(pe, 500);
              })
            ]).then(s, s), (V ? Promise.allSettled([V.finished, I]) : I).then(u, u);
          if (s(), V)
            return V.finished.then(
              u,
              u
            );
          u();
        },
        types: i
      });
      P.__reactViewTransition = F;
      var Y = [];
      return F.ready.then(
        function() {
          for (var I = P.documentElement.getAnimations({
            subtree: !0
          }), V = 0; V < I.length; V++) {
            var ie = I[V], ge = ie.effect, De = ge.pseudoElement;
            if (De != null && De.startsWith("::view-transition")) {
              Y.push(ie), ie = ge.getKeyframes();
              for (var H = De = void 0, M = !0, U = 0; U < ie.length; U++) {
                var $ = ie[U], pe = $.width;
                if (De === void 0) De = pe;
                else if (De !== pe) {
                  M = !1;
                  break;
                }
                if (pe = $.height, H === void 0) H = pe;
                else if (H !== pe) {
                  M = !1;
                  break;
                }
                delete $.width, delete $.height, $.transform === "none" && delete $.transform;
              }
              M && De !== void 0 && H !== void 0 && (ge.setKeyframes(ie), M = getComputedStyle(
                ge.target,
                ge.pseudoElement
              ), M.width !== De || M.height !== H) && (M = ie[0], M.width = De, M.height = H, M = ie[ie.length - 1], M.width = De, M.height = H, ge.setKeyframes(ie));
            }
          }
          h();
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
            a(), s(), h();
          }
        }
      ), F.finished.finally(function() {
        for (var I = 0; I < Y.length; I++)
          Y[I].cancel();
        P.__reactViewTransition === F && (P.__reactViewTransition = null), w();
      }), F;
    } catch {
      return a(), s(), h(), null;
    }
  }
  function Ll(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ll.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : L({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ll.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), a = [], s = 0; s < i.length; s++) {
      var u = i[s].effect;
      u !== null && u.target === e && u.pseudoElement === t && a.push(i[s]);
    }
    return a;
  }, Ll.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Xv(e) {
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
      var u = this._eventListeners;
      if (Kv(u, e, t, i) === -1) {
        var h = this, w = t;
        i != null && typeof i != "boolean" && i.once === !0 && (w = function(T) {
          h.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, T) : t.handleEvent(T);
        }), a !== null && (s = h.removeEventListener.bind(
          h,
          e,
          t,
          i
        ), a.addEventListener("abort", s, { once: !0 }), s = a.removeEventListener.bind(a, "abort", s)), a = Na(i), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: w,
          cleanup: s
        }), x(
          this._fragmentFiber.child,
          !1,
          E1,
          e,
          w,
          a
        );
      }
      this._eventListeners = u;
    }
  };
  function E1(e, t, i, a) {
    return R(e).addEventListener(
      t,
      i,
      a
    ), !1;
  }
  sn.prototype.removeEventListener = function(e, t, i) {
    var a = this._eventListeners;
    if (a !== null && (t = Kv(
      a,
      e,
      t,
      i
    ), t !== -1)) {
      var s = a[t];
      i = s.attachedListener;
      var u = s.cleanup;
      s = Na(s.optionsOrUseCapture), x(
        this._fragmentFiber.child,
        !1,
        j1,
        e,
        i,
        s
      ), a.splice(t, 1), u !== null && u();
    }
  };
  function j1(e, t, i, a) {
    return R(e).removeEventListener(
      t,
      i,
      a
    ), !1;
  }
  function Na(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Qv(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Kv(e, t, i, a) {
    if (e.length === 0) return -1;
    a = Qv(a);
    for (var s = 0; s < e.length; s++) {
      var u = e[s];
      if (u.type === t && u.listener === i && Qv(u.optionsOrUseCapture) === a)
        return s;
    }
    return -1;
  }
  sn.prototype.dispatchEvent = function(e) {
    var t = b(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = R(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var s = 0; s < i.length; s++) {
          var u = i[s];
          a.addEventListener(
            u.type,
            u.attachedListener,
            Na(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), i)
        for (s = 0; s < i.length; s++)
          u = i[s], a.removeEventListener(
            u.type,
            u.attachedListener,
            Na(u.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, sn.prototype.focus = function(e) {
    x(
      this._fragmentFiber.child,
      !0,
      Zv,
      e,
      void 0,
      void 0
    );
  };
  function Zv(e, t) {
    return e.tag === 6 ? !1 : (e = R(e), L1(e, t));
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
    for (var i = t.length - 1; 0 <= i && !Zv(t[i], e); i--) ;
  };
  function Jd(e, t) {
    return t.push(e), !1;
  }
  sn.prototype.blur = function() {
    var e = b(
      this._fragmentFiber
    );
    e !== null && (e = R(e), e = Fr(e).activeElement, e !== null && x(
      this._fragmentFiber.child,
      !1,
      D1,
      e,
      void 0,
      void 0
    ));
  };
  function D1(e, t) {
    return e.tag === 6 ? !1 : (e = R(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  sn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), x(
      this._fragmentFiber.child,
      !1,
      T1,
      e,
      void 0,
      void 0
    );
  };
  function T1(e, t) {
    return e.tag === 6 || (e = R(e), t.observe(e)), !1;
  }
  sn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), x(
        this._fragmentFiber.child,
        !1,
        A1,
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
  function A1(e, t) {
    return e.tag === 6 || (e = R(e), t.unobserve(e)), !1;
  }
  var On = [], Wd = !1;
  function O1(e, t, i) {
    On.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), Wd || (Wd = !0, k1(function() {
      Wd = !1;
      var a = On;
      On = [];
      for (var s = 0; s < a.length; s++) {
        var u = a[s];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  sn.prototype.getClientRects = function() {
    var e = [];
    return x(
      this._fragmentFiber.child,
      !1,
      N1,
      e,
      void 0,
      void 0
    ), e;
  };
  function N1(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = R(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  sn.prototype.getRootNode = function(e) {
    var t = b(
      this._fragmentFiber
    );
    return t === null ? this : R(t).getRootNode(e);
  }, sn.prototype.compareDocumentPosition = function(e) {
    var t = b(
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
    var u = _(this._fragmentFiber) ? t.parentElement : a;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var h = t.compareDocumentPosition(e), w = s.compareDocumentPosition(e), T = h & Node.DOCUMENT_POSITION_CONTAINED_BY || w & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return w = a && u && h & Node.DOCUMENT_POSITION_FOLLOWING && w & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || u && s === e || T || w ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !u && s === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : h, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || M1(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function M1(e, t, i, a, s) {
    var u = xl(s);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!u)
        e: {
          for (; u !== null; ) {
            if (u.tag === 7 && (u === t || u.alternate === t)) {
              i = !0;
              break e;
            }
            u = u.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return u = s.ownerDocument, s === u || s === u.documentElement || s === u.body;
      e: {
        for (u = t, t = b(t); u !== null; ) {
          if (!(u.tag !== 5 && u.tag !== 3 && u.tag !== 27 || u !== t && u.alternate !== t)) {
            u = !0;
            break e;
          }
          u = u.return;
        }
        u = !1;
      }
      return u;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === i) && (t = B(
      i,
      u,
      z
    ), t === null ? t = !1 : (x(
      t,
      !0,
      D,
      u,
      i
    ), u = j, j = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === a) && (t = B(
      a,
      u,
      z
    ), t === null ? t = !1 : (x(
      t,
      !0,
      N,
      u,
      a
    ), u = j, A = j = null, t = u !== null)), t) : !1;
  }
  function Jv(e, t) {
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
      if (a = i ? a[1] || a[0] || b(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = R(a), Jv(e, i);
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
      s.tag === 6 ? (s = R(s), Jv(s, i)) : R(s).scrollIntoView(e), a += i ? -1 : 1;
    }
  };
  function z1(e, t) {
    return e = R(e), Wv(e, t), !1;
  }
  function Wv(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function ex(e, t) {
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
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      for (var h = 0, w = 0; w < On.length; w++) {
        var T = On[w];
        (T.fragmentInstance !== t || T.observer !== u || T.instance !== e) && (On[h++] = T);
      }
      On.length = h, u.observe(e);
    }), Wv(e, t));
  }
  function I1(e, t) {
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
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      typeof u.rootMargin == "string" ? O1(
        t,
        u,
        e
      ) : u.unobserve(e);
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
          ef(i), Co(i);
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
  function B1(e, t, i, a) {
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
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== s.rel || e.getAttribute("href") !== (s.href == null || s.href === "" ? null : s.href) || e.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin) || e.getAttribute("title") !== (s.title == null ? null : s.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (s.src == null ? null : s.src) || e.getAttribute("type") !== (s.type == null ? null : s.type) || e.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = s.name == null ? null : "" + s.name;
        if (s.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = bn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function H1(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = bn(e.nextSibling), e === null)) return null;
    return e;
  }
  function tx(e, t) {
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
  function P1(e, t) {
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
  function nx(e) {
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
  function ix(e) {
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
  function L1(e, t) {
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
  function k1(e) {
    Fv(function() {
      Fv(function(t) {
        return e(t);
      });
    });
  }
  function lx(e, t, i) {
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
  function ax(e, t, i) {
    for (var a in i) {
      var s = i[a];
      i.hasOwnProperty(a) && s != null && qe(e, t, a, null, m1, s);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Bn && (e.onclick = null), Co(e);
  }
  function af(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Co(e);
  }
  var Sn = /* @__PURE__ */ new Map(), rx = /* @__PURE__ */ new Set();
  function Gr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var vi = de.d;
  de.d = {
    f: U1,
    r: V1,
    D: F1,
    C: G1,
    L: q1,
    m: $1,
    X: X1,
    S: Y1,
    M: Q1
  };
  function U1() {
    var e = vi.f(), t = js();
    return e || t;
  }
  function V1(e) {
    var t = Zl(e);
    t !== null && t.tag === 5 && t.type === "form" ? sh(t) : vi.r(e);
  }
  var Ma = typeof document > "u" ? null : document;
  function ox(e, t, i) {
    var a = Ma;
    if (a && typeof t == "string" && t) {
      var s = pn(t);
      s = 'link[rel="' + e + '"][href="' + s + '"]', typeof i == "string" && (s += '[crossorigin="' + i + '"]'), rx.has(s) || (rx.add(s), e = { rel: e, crossOrigin: i, href: t }, a.querySelector(s) === null && (t = a.createElement("link"), Ot(t, "link", e), bt(t), a.head.appendChild(t)));
    }
  }
  function F1(e) {
    vi.D(e), ox("dns-prefetch", e, null);
  }
  function G1(e, t) {
    vi.C(e, t), ox("preconnect", e, t);
  }
  function q1(e, t, i) {
    vi.L(e, t, i);
    var a = Ma;
    if (a && e && t) {
      var s = 'link[rel="preload"][as="' + pn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (s += '[imagesrcset="' + pn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (s += '[imagesizes="' + pn(
        i.imageSizes
      ) + '"]')) : s += '[href="' + pn(e) + '"]';
      var u = s;
      switch (t) {
        case "style":
          u = za(e);
          break;
        case "script":
          u = Ia(e);
      }
      if (!(Sn.has(u) || (e = L(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), Sn.set(u, e), a.querySelector(s) !== null || t === "style" && a.querySelector(qr(u)) || t === "script" && a.querySelector($r(u))))) {
        var h = a.createElement("link");
        Ot(h, "link", e), t === "style" && (h[wo] = !0, h.onload = h.onerror = function() {
          bg(h);
        }), bt(h), a.head.appendChild(h);
      }
    }
  }
  function $1(e, t) {
    vi.m(e, t);
    var i = Ma;
    if (i && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", s = 'link[rel="modulepreload"][as="' + pn(a) + '"][href="' + pn(e) + '"]', u = s;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = Ia(e);
      }
      if (!Sn.has(u) && (e = L({ rel: "modulepreload", href: e }, t), Sn.set(u, e), i.querySelector(s) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector($r(u)))
              return;
        }
        a = i.createElement("link"), Ot(a, "link", e), bt(a), i.head.appendChild(a);
      }
    }
  }
  function Y1(e, t, i) {
    vi.S(e, t, i);
    var a = Ma;
    if (a && e) {
      var s = Jl(a).hoistableStyles, u = za(e);
      t = t || "default";
      var h = s.get(u);
      if (!h) {
        var w = { loading: 0, preload: null };
        if (h = a.querySelector(
          qr(u)
        ))
          w.loading = 5;
        else {
          e = L(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = Sn.get(u)) && rf(e, i);
          var T = h = a.createElement("link");
          bt(T), Ot(T, "link", e), T._p = new Promise(function(P, F) {
            T.onload = P, T.onerror = F;
          }), T.addEventListener("load", function() {
            w.loading |= 1;
          }), T.addEventListener("error", function() {
            w.loading |= 2;
          }), w.loading |= 4, zs(h, t, a);
        }
        h = {
          type: "stylesheet",
          instance: h,
          count: 1,
          state: w
        }, s.set(u, h);
      }
    }
  }
  function X1(e, t) {
    vi.X(e, t);
    var i = Ma;
    if (i && e) {
      var a = Jl(i).hoistableScripts, s = Ia(e), u = a.get(s);
      u || (u = i.querySelector($r(s)), u || (e = L({ src: e, async: !0 }, t), (t = Sn.get(s)) && of(e, t), u = i.createElement("script"), bt(u), Ot(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(s, u));
    }
  }
  function Q1(e, t) {
    vi.M(e, t);
    var i = Ma;
    if (i && e) {
      var a = Jl(i).hoistableScripts, s = Ia(e), u = a.get(s);
      u || (u = i.querySelector($r(s)), u || (e = L({ src: e, async: !0, type: "module" }, t), (t = Sn.get(s)) && of(e, t), u = i.createElement("script"), bt(u), Ot(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(s, u));
    }
  }
  function sx(e, t, i, a) {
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
          var u = Jl(
            s
          ).hoistableStyles, h = u.get(e);
          if (h || (s = s.ownerDocument || s, h = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, h), (u = s.querySelector(
            qr(e)
          )) ? u._p || (h.instance = u, h.state.loading = 5) : (u = Sn.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, Sn.set(e, u)), K1(
            s,
            e,
            u,
            h.state
          ))), t && a === null)
            throw Error(o(528, ""));
          return h;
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
  function cx(e) {
    return L({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function K1(e, t, i, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[wo] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[wo] = !0, t.onload = t.onerror = bg.bind(null, t), Ot(t, "link", i), bt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function Ia(e) {
    return '[src="' + pn(e) + '"]';
  }
  function $r(e) {
    return "script[async]" + e;
  }
  function ux(e, t, i) {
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
          var u = e.querySelector(
            qr(s)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, bt(u), u;
          a = cx(i), (s = Sn.get(s)) && rf(a, s), u = (e.ownerDocument || e).createElement("link"), bt(u);
          var h = u;
          return h._p = new Promise(function(w, T) {
            h.onload = w, h.onerror = T;
          }), Ot(u, "link", a), t.state.loading |= 4, zs(u, i.precedence, e), t.instance = u;
        case "script":
          return u = Ia(i.src), (s = e.querySelector(
            $r(u)
          )) ? (t.instance = s, bt(s), s) : (a = i, (s = Sn.get(u)) && (a = L({}, i), of(a, s)), e = e.ownerDocument || e, s = e.createElement("script"), bt(s), Ot(s, "link", a), e.head.appendChild(s), t.instance = s);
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
    ), s = a.length ? a[a.length - 1] : null, u = s, h = 0; h < a.length; h++) {
      var w = a[h];
      if (w.dataset.precedence === t) u = w;
      else if (u !== s) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function rf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function of(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Is = null;
  function dx(e, t, i) {
    if (Is === null) {
      var a = /* @__PURE__ */ new Map(), s = Is = /* @__PURE__ */ new Map();
      s.set(i, a);
    } else
      s = Is, a = s.get(i), a || (a = /* @__PURE__ */ new Map(), s.set(i, a));
    if (a.has(e)) return a;
    for (a.set(e, null), i = i.getElementsByTagName(e), s = 0; s < i.length; s++) {
      var u = i[s];
      if (!(u[or] || u[Et] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var h = u.getAttribute(t) || "";
        h = e + h;
        var w = a.get(h);
        w ? w.push(u) : a.set(h, [u]);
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
  function Z1(e, t, i) {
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
  function fx(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function px(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function gx(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function mx(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += gx(t), e.suspenseyImages.push(t)), e = ew.bind(e), t.decode().then(e, e));
  }
  function J1(e, t, i, a) {
    if (i.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var s = za(a.href), u = t.querySelector(
          qr(s)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Yr.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = u, bt(u);
          return;
        }
        u = t.ownerDocument || t, a = cx(a), (s = Sn.get(s)) && rf(a, s), u = u.createElement("link"), bt(u);
        var h = u;
        h._p = new Promise(function(w, T) {
          h.onload = w, h.onerror = T;
        }), Ot(u, "link", a), i.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = Yr.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var Bs = 0;
  function W1(e, t) {
    return e.stylesheets && e.count === 0 && Ps(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var a = setTimeout(function() {
        if (e.stylesheets && Ps(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Bs === 0 && (Bs = 62500 * v1());
      var s = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Ps(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > Bs ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(s);
      };
    } : null;
  }
  function hx(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Ps(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Yr() {
    this.count--, hx(this);
  }
  function ew() {
    this.imgCount--, hx(this);
  }
  var Hs = null;
  function Ps(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Hs = /* @__PURE__ */ new Map(), t.forEach(tw, e), Hs = null, Yr.call(e));
  }
  function tw(e, t) {
    if (!(t.state.loading & 4)) {
      var i = Hs.get(e);
      if (i) var a = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), Hs.set(e, i);
        for (var s = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < s.length; u++) {
          var h = s[u];
          (h.nodeName === "LINK" || h.getAttribute("media") !== "not all") && (i.set(h.dataset.precedence, h), a = h);
        }
        a && i.set(null, a);
      }
      s = t.instance, h = s.getAttribute("data-precedence"), u = i.get(h) || a, u === a && i.set(null, s), i.set(h, s), this.count++, a = Yr.bind(this), s.addEventListener("load", a), s.addEventListener("error", a), u ? u.parentNode.insertBefore(s, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(s, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Ba = {
    $$typeof: me,
    Provider: null,
    Consumer: null,
    _currentValue: Ce,
    _currentValue2: Ce,
    _threadCount: 0
  };
  function nw(e, t, i, a, s, u, h, w, T) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Uc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Uc(0), this.hiddenUpdates = Uc(null), this.identifierPrefix = a, this.onUncaughtError = s, this.onCaughtError = u, this.onRecoverableError = h, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = T, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function vx(e, t, i, a, s, u, h, w, T, P, F, Y) {
    return e = new nw(
      e,
      t,
      i,
      h,
      T,
      P,
      F,
      Y,
      w
    ), t = 1, u === !0 && (t |= 24), u = Ut(3, null, null, t), e.current = u, u.stateNode = e, t = _u(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: a,
      isDehydrated: i,
      cache: t
    }, Eu(u), e;
  }
  function xx(e) {
    return e ? (e = sa, e) : sa;
  }
  function yx(e, t, i, a, s, u) {
    s = xx(s), a.context === null ? a.context = s : a.pendingContext = s, a = ki(t), a.payload = { element: i }, u = u === void 0 ? null : u, u !== null && (a.callback = u), i = Ui(e, a, t), i !== null && (qt(i, e, t), Cr(i, e, t));
  }
  function bx(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function cf(e, t) {
    bx(e, t), (e = e.alternate) && bx(e, t);
  }
  function Sx(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = _l(e, 67108864);
      t !== null && qt(t, e, 67108864), cf(e, 67108864);
    }
  }
  function _x(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = on();
      t = Vc(t);
      var i = _l(e, t);
      i !== null && qt(i, e, t), cf(e, t);
    }
  }
  var Ha = !0;
  function iw(e, t, i, a) {
    var s = ne.T;
    ne.T = null;
    var u = de.p;
    try {
      de.p = 2, uf(e, t, i, a);
    } finally {
      de.p = u, ne.T = s;
    }
  }
  function lw(e, t, i, a) {
    var s = ne.T;
    ne.T = null;
    var u = de.p;
    try {
      de.p = 8, uf(e, t, i, a);
    } finally {
      de.p = u, ne.T = s;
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
        ), Cx(e, a);
      else if (rw(
        s,
        e,
        t,
        i,
        a
      ))
        a.stopPropagation();
      else if (Cx(e, a), t & 4 && -1 < aw.indexOf(e)) {
        for (; s !== null; ) {
          var u = Zl(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var h = vl(u.pendingLanes);
                  if (h !== 0) {
                    var w = u;
                    for (w.pendingLanes |= 2, w.entangledLanes |= 2; h; ) {
                      var T = 1 << 31 - Wt(h);
                      w.entanglements[1] |= T, h &= ~T;
                    }
                    $n(u), (Ue & 6) === 0 && (Cs = Zt() + 500, kr(0));
                  }
                }
                break;
              case 31:
              case 13:
                w = _l(u, 2), w !== null && qt(w, u, 2), js(), cf(u, 2);
            }
          if (u = df(a), u === null && Gd(
            e,
            t,
            a,
            Ls,
            i
          ), u === s) break;
          s = u;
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
  function wx(e) {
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
        switch (vS()) {
          case sg:
            return 2;
          case cg:
            return 8;
          case xo:
          case xS:
            return 32;
          case ug:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var pf = !1, Wi = null, el = null, tl = null, Xr = /* @__PURE__ */ new Map(), Qr = /* @__PURE__ */ new Map(), nl = [], aw = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Cx(e, t) {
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
  function Kr(e, t, i, a, s, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: a,
      nativeEvent: u,
      targetContainers: [s]
    }, t !== null && (t = Zl(t), t !== null && Sx(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
  }
  function rw(e, t, i, a, s) {
    switch (t) {
      case "focusin":
        return Wi = Kr(
          Wi,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "dragenter":
        return el = Kr(
          el,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "mouseover":
        return tl = Kr(
          tl,
          e,
          t,
          i,
          a,
          s
        ), !0;
      case "pointerover":
        var u = s.pointerId;
        return Xr.set(
          u,
          Kr(
            Xr.get(u) || null,
            e,
            t,
            i,
            a,
            s
          )
        ), !0;
      case "gotpointercapture":
        return u = s.pointerId, Qr.set(
          u,
          Kr(
            Qr.get(u) || null,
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
  function Rx(e) {
    var t = xl(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = p(i), t !== null) {
            e.blockedOn = t, vg(e.priority, function() {
              _x(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, vg(e.priority, function() {
              _x(i);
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
  function ks(e) {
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
        return t = Zl(i), t !== null && Sx(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function Ex(e, t, i) {
    ks(e) && i.delete(t);
  }
  function ow() {
    pf = !1, Wi !== null && ks(Wi) && (Wi = null), el !== null && ks(el) && (el = null), tl !== null && ks(tl) && (tl = null), Xr.forEach(Ex), Qr.forEach(Ex);
  }
  function Us(e, t) {
    e.blockedOn === t && (e.blockedOn = null, pf || (pf = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      ow
    )));
  }
  var Vs = null;
  function jx(e) {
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
          var u = Zl(i);
          u !== null && (e.splice(t, 3), t -= 3, Yu(
            u,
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
      return Us(T, e);
    }
    Wi !== null && Us(Wi, e), el !== null && Us(el, e), tl !== null && Us(tl, e), Xr.forEach(t), Qr.forEach(t);
    for (var i = 0; i < nl.length; i++) {
      var a = nl[i];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < nl.length && (i = nl[0], i.blockedOn === null); )
      Rx(i), i.blockedOn === null && nl.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (a = 0; a < i.length; a += 3) {
        var s = i[a], u = i[a + 1], h = s[kt] || null;
        if (typeof u == "function")
          h || jx(i);
        else if (h) {
          var w = null;
          if (u && u.hasAttribute("formAction")) {
            if (s = u, h = u[kt] || null)
              w = h.formAction;
            else if (ff(s) !== null) continue;
          } else w = h.action;
          typeof w == "function" ? i[a + 1] = w : (i.splice(a, 3), a -= 3), jx(i);
        }
      }
  }
  function Dx() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(h) {
            return s = h;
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
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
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
    yx(i, a, e, t, null, null);
  }, Fs.prototype.unmount = gf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      yx(e.current, 2, null, e, null, null), js(), t[Kl] = null;
    }
  };
  function Fs(e) {
    this._internalRoot = e;
  }
  Fs.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = hg();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < nl.length && t !== 0 && t < nl[i].priority; i++) ;
      nl.splice(i, 0, e), i === 0 && Rx(e);
    }
  };
  var Tx = l.version;
  if (Tx !== "19.3.1")
    throw Error(
      o(
        527,
        Tx,
        "19.3.1"
      )
    );
  de.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = v(t), e = e !== null ? S(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var sw = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ne,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Gs = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Gs.isDisabled && Gs.supportsFiber)
      try {
        lr = Gs.inject(
          sw
        ), Jt = Gs;
      } catch {
      }
  }
  return Jr.createRoot = function(e, t) {
    if (!c(e)) throw Error(o(299));
    var i = !1, a = "", s = xh, u = yh, h = bh;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (s = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (h = t.onRecoverableError)), t = vx(
      e,
      1,
      !1,
      null,
      null,
      i,
      a,
      null,
      s,
      u,
      h,
      Dx
    ), e[Kl] = t.current, Fd(e), new gf(t);
  }, Jr.hydrateRoot = function(e, t, i) {
    if (!c(e)) throw Error(o(299));
    var a = !1, s = "", u = xh, h = yh, w = bh, T = null;
    return i != null && (i.unstable_strictMode === !0 && (a = !0), i.identifierPrefix !== void 0 && (s = i.identifierPrefix), i.onUncaughtError !== void 0 && (u = i.onUncaughtError), i.onCaughtError !== void 0 && (h = i.onCaughtError), i.onRecoverableError !== void 0 && (w = i.onRecoverableError), i.formState !== void 0 && (T = i.formState)), t = vx(
      e,
      1,
      !0,
      t,
      i ?? null,
      a,
      s,
      T,
      u,
      h,
      w,
      Dx
    ), t.context = xx(null), i = t.current, a = on(), a = Vc(a), s = ki(a), s.callback = null, Ui(i, s, a), i = a, t.current.lanes = i, rr(t, i), $n(t), e[Kl] = t.current, Fd(e), new Fs(t);
  }, Jr.version = "19.3.1", Jr;
}
var Vx;
function yw() {
  if (Vx) return vf.exports;
  Vx = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), vf.exports = xw(), vf.exports;
}
var bw = yw();
const Gl = "praxis-control", xp = "code.control_resources.read", Sw = "code.infrastructure.read", zy = "code.repositories.read", _w = "code.repository_connections.manage", ww = "code.repository_bindings.manage", Cw = "code.environments.read", Rw = "code.environment_blueprints.manage", Fx = "code.environments.manage", Ew = "code.sessions.read", jw = "code.tool_policy.manage";
function Dw(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Control host contract is invalid");
}
const Iy = [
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
class we extends Error {
  constructor(l, r, o) {
    super(r), this.status = l, this.code = r, this.retryAfterSeconds = o, this.name = "ApiFailure";
  }
}
const ql = "/api/control-management/v1", Tw = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u, By = /* @__PURE__ */ new Set(["provisioning", "ready", "stopping", "stopped", "failed"]), Aw = new Set(Iy), yp = /* @__PURE__ */ new Set(["local_docker", "remote_docker", "kubernetes"]), vc = /* @__PURE__ */ new Set(["github", "gitlab", "gitea", "public"]), xc = /* @__PURE__ */ new Set(["read_only", "read_write"]), Hy = /* @__PURE__ */ new Set(["auto", "approve", "smart_approve"]), yc = /* @__PURE__ */ new Set(["true", "false"]), Py = /* @__PURE__ */ new Set(["allow", "deny", "require_approval"]), Ly = /* @__PURE__ */ new Set(["deny", "require_approval"]), ky = /* @__PURE__ */ new Set(["external_coding_agent", "runtime_tool"]), Uy = /* @__PURE__ */ new Set(["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"]), rl = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/, Ow = /* @__PURE__ */ new Set(["not_applicable", "online", "busy", "sleeping", "offline", "stale", "unknown"]), Nw = /* @__PURE__ */ new Set(["runtime_gateway", "encrypted_relay"]), Mw = /* @__PURE__ */ new Set(["ready", "waiting", "unavailable"]), zw = /* @__PURE__ */ new Set(["ready", "runtime_not_ready", "gateway_not_configured", "node_unregistered", "node_stale", "node_offline", "relay_unsupported"]);
async function Vy(n, l, r) {
  const o = await dl(n, `/runtimes?${Jy(l, "runtime")}`, r);
  return $w(await Yt(o));
}
async function bp(n, l, r) {
  const o = await dl(n, `/workspaces?${Jy(l, "workspace")}`, r);
  return Yw(await Yt(o));
}
async function Iw(n, l, r) {
  const o = await dl(n, `/infrastructure-status?${pC(l)}`, r);
  return Xw(await Yt(o));
}
async function Fy(n, l, r) {
  const o = await dl(n, `/git-connections?${sC(l)}`, r);
  return Qw(await Yt(o));
}
async function Gy(n, l, r) {
  const o = await dl(n, `/repository-bindings?${cC(l)}`, r);
  return Kw(await Yt(o));
}
async function qy(n, l, r) {
  const o = await dl(n, `/environment-blueprints?${uC(l)}`, r);
  return Zw(await Yt(o));
}
async function Bw(n, l, r) {
  const o = await dl(n, `/environments?${dC(l)}`, r);
  return Jw(await Yt(o));
}
async function Hw(n, l, r) {
  const o = await dl(n, `/session-locator?${fC(l)}`, r);
  return Ww(await Yt(o));
}
async function Pw(n, l, r, o) {
  const c = gC(l), f = await n.request({
    audience: Gl,
    path: `${ql}/git-connections`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        connection_id: c.connectionId,
        provider: c.provider,
        upstream_origin: c.upstreamOrigin,
        credential_secret_id: c.credentialSecretId,
        credential_grant_id: c.credentialGrantId,
        active: c.active
      })
    }
  });
  rC(await Yt(f));
}
async function $y(n, l, r, o) {
  const c = mC(l), f = await n.request({
    audience: Gl,
    path: `${ql}/repository-bindings`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        repository_binding_id: c.repositoryBindingId,
        connection_id: c.connectionId,
        repository_path: c.repositoryPath,
        default_branch: c.defaultBranch,
        access: c.access,
        active: c.active
      })
    }
  });
  oC(await Yt(f));
}
async function Lw(n, l, r, o) {
  const c = hC(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environment-blueprints`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        blueprint_id: c.blueprintId,
        version: c.version,
        display_name: c.displayName,
        repository_binding_id: c.repositoryBindingId,
        execution_profile: c.executionProfile,
        workspace_disk_bytes: c.workspaceDiskBytes,
        coding_agent_provider: c.codingAgentProvider,
        coding_agent_mode: c.codingAgentMode,
        requested_model_id: c.requestedModelId
      })
    }
  });
  return Ky(await Yt(f));
}
async function kw(n, l, r, o) {
  const c = vC(l), f = await n.request({
    audience: Gl,
    path: `${ql}/environments`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": r },
      body: JSON.stringify({
        environment_id: c.environmentId,
        display_name: c.displayName,
        blueprint_id: c.blueprintId,
        blueprint_version: c.blueprintVersion
      })
    }
  });
  return Zy(await Yt(f));
}
function Yy(n) {
  var o, c;
  const l = (c = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : c.bind(globalThis.crypto);
  if (!l) throw new we(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `environment-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
function qf(n) {
  var o, c;
  const l = (c = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : c.bind(globalThis.crypto);
  if (!l) throw new we(503, "browser_crypto_unavailable");
  const r = l(new Uint8Array(16));
  return `repository-${n}-${Array.from(r, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
async function Uw(n, l) {
  const r = await n.request({ audience: Gl, path: `${ql}/tool-policy`, init: { method: "GET", headers: { Accept: "application/json" }, signal: l } }), o = Xy(await Yt(r));
  return Qy(r, o.revision), o;
}
async function Vw(n, l, r, o, c) {
  if (!rl.test(l) || !rl.test(o)) throw new we(400, "invalid_request");
  const f = qw(r), p = await n.request({
    audience: Gl,
    path: `${ql}/tool-policy`,
    init: {
      method: "POST",
      signal: c,
      headers: { Accept: "application/json", "Content-Type": "application/json", "If-Match": `"${l}"`, "Idempotency-Key": o },
      body: JSON.stringify({ default_action: f.defaultAction, rules: f.rules.map((m) => ({ rule_id: m.ruleId, origin: m.origin, capability: m.capability, ...m.provider ? { provider: m.provider } : {}, action: m.action })) })
    }
  }), g = Xy(await Yt(p));
  return Qy(p, g.revision), g;
}
function Fw() {
  var r, o;
  const n = (o = (r = globalThis.crypto) == null ? void 0 : r.getRandomValues) == null ? void 0 : o.bind(globalThis.crypto);
  if (!n) throw new we(503, "browser_crypto_unavailable");
  const l = n(new Uint8Array(16));
  return `tool-policy-${Array.from(l, (c) => c.toString(16).padStart(2, "0")).join("")}`;
}
function Xy(n) {
  (!Xt(n) || !zn(n, ["revision", "default_action", "rules", "updated_by", "updated_at_ms"]) || !rl.test(String(n.revision)) || !Ly.has(n.default_action) || !Array.isArray(n.rules) || n.rules.length > 256 || !rl.test(String(n.updated_by)) || !Rt(n.updated_at_ms)) && rt();
  const l = n.rules.map(Gw);
  return new Set(l.map((o) => o.ruleId)).size !== l.length && rt(), { revision: n.revision, defaultAction: n.default_action, rules: l, updatedBy: n.updated_by, updatedAtMilliseconds: n.updated_at_ms };
}
function Gw(n) {
  return (!Xt(n) || !Rp(n, ["rule_id", "origin", "capability", "action"], ["provider"]) || !rl.test(String(n.rule_id)) || !ky.has(n.origin) || !Uy.has(n.capability) || !Py.has(n.action) || "provider" in n && !rl.test(String(n.provider))) && rt(), { ruleId: n.rule_id, origin: n.origin, capability: n.capability, ...typeof n.provider == "string" ? { provider: n.provider } : {}, action: n.action };
}
function qw(n) {
  if (!n || !Ly.has(n.defaultAction) || !Array.isArray(n.rules) || n.rules.length > 256) throw new we(400, "invalid_request");
  const l = /* @__PURE__ */ new Set(), r = n.rules.map((o) => {
    var f;
    const c = { ...o, ruleId: o.ruleId.trim(), provider: ((f = o.provider) == null ? void 0 : f.trim()) || void 0 };
    if (!rl.test(c.ruleId) || l.has(c.ruleId) || !ky.has(c.origin) || !Uy.has(c.capability) || !Py.has(c.action) || c.provider !== void 0 && !rl.test(c.provider)) throw new we(400, "invalid_request");
    return l.add(c.ruleId), c;
  });
  return { defaultAction: n.defaultAction, rules: r };
}
function Qy(n, l) {
  n.headers.get("ETag") !== `"${l}"` && rt();
}
function dl(n, l, r) {
  return n.request({
    audience: Gl,
    path: ql + l,
    init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
  });
}
function $w(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(eC) };
}
function Yw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(nC) };
}
function Xw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(tC) };
}
function Qw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(iC) };
}
function Kw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(lC) };
}
function Zw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(Ky) };
}
function Jw(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(Zy) };
}
function Ww(n) {
  const l = fl(n);
  return { ...l, items: l.items.map(aC) };
}
function fl(n) {
  return (!Xt(n) || !zn(n, ["items", "page", "page_size", "total"]) || !Array.isArray(n.items) || n.items.length > 100 || !Ct(n.page) || !Ct(n.page_size) || n.page_size > 100 || !tb(n.total) || n.items.length > n.page_size || n.page > 1e5) && rt(), { items: n.items, page: n.page, pageSize: n.page_size, total: n.total };
}
function eC(n) {
  Xt(n) || rt(), (!Rp(n, ["runtime_id", "user_id", "execution_profile", "driver", "image_reference", "image_digest", "cpu_count", "memory_bytes", "volume_bytes", "pid_limit", "idle_timeout_ms", "read_only_root_fs", "security_profile_revision", "network_policy_revision", "fencing_revision", "state", "created_at_ms", "updated_at_ms"], ["observed_at_ms"]) || !Te(n.runtime_id) || !Te(n.user_id) || !Te(n.execution_profile) || !yp.has(n.driver) || !Sp(n.image_reference, 512) || !_i(n.image_digest) || !Ct(n.cpu_count) || n.cpu_count > 64 || !Ct(n.memory_bytes) || !Ct(n.volume_bytes) || !Ct(n.pid_limit) || n.pid_limit > 32768 || !Ct(n.idle_timeout_ms) || typeof n.read_only_root_fs != "boolean" || !Te(n.security_profile_revision) || !Te(n.network_policy_revision) || !Ct(n.fencing_revision) || !By.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || "observed_at_ms" in n && (!Rt(n.observed_at_ms) || n.observed_at_ms < n.created_at_ms)) && rt();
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
function tC(n) {
  const l = ["runtime_id", "user_id", "execution_profile", "driver", "runtime_state", "node_state", "connection_mode", "readiness", "reason", "updated_at_ms"];
  (!Xt(n) || !Rp(n, l, ["node_last_seen_at_ms"]) || !Te(n.runtime_id) || !Te(n.user_id) || !Te(n.execution_profile) || !yp.has(n.driver) || !By.has(n.runtime_state) || !Ow.has(n.node_state) || !Nw.has(n.connection_mode) || !Mw.has(n.readiness) || !zw.has(n.reason) || !Rt(n.updated_at_ms) || "node_last_seen_at_ms" in n && !Rt(n.node_last_seen_at_ms)) && rt();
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
function nC(n) {
  const l = ["workspace_id", "runtime_id", "user_id", "execution_profile", "relative_path", "state", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !Te(n.workspace_id) || !Te(n.runtime_id) || !Te(n.user_id) || !Te(n.execution_profile) || n.relative_path !== `/workspaces/${n.workspace_id}` || !Aw.has(n.state) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function iC(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !Te(n.connection_id) || !vc.has(n.provider) || !Cp(n.upstream_origin) || typeof n.credential_configured != "boolean" || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.credential_configured === (n.provider === "public")) && rt(), {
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
function lC(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!Xt(n) || !zn(n, l) || !Te(n.repository_binding_id) || !Te(n.connection_id) || !wp(n.repository_path) || !_p(n.default_branch, 255) || !xc.has(n.access) || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Ky(n) {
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
  return (!Xt(n) || !zn(n, l) || !Te(n.blueprint_id) || !Ct(n.version) || !so(n.display_name, 128) || !Te(n.repository_binding_id) || !_i(n.repository_binding_revision) || !Te(n.execution_profile) || !Ct(n.workspace_disk_bytes) || !Te(n.coding_agent_provider) || !Hy.has(n.coding_agent_mode) || !eb(n.requested_model_id, 256) || !_i(n.revision) || typeof n.active != "boolean" || !Te(n.created_by_user_id) || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function Zy(n) {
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
  return (!Xt(n) || !zn(n, l) || !Te(n.environment_id) || !Te(n.owner_user_id) || !so(n.display_name, 128) || !Te(n.blueprint_id) || !Ct(n.blueprint_version) || !_i(n.blueprint_revision) || !_i(n.revision) || typeof n.active != "boolean" || !Rt(n.created_at_ms) || !Rt(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms) && rt(), {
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
function aC(n) {
  const l = ["session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms"];
  return (!Xt(n) || !zn(n, l) || !Te(n.session_id) || !Te(n.workspace_id) || !Te(n.user_id) || !Rt(n.first_observed_at_ms) || !Rt(n.last_observed_at_ms) || n.last_observed_at_ms < n.first_observed_at_ms) && rt(), {
    sessionId: n.session_id,
    workspaceId: n.workspace_id,
    userId: n.user_id,
    firstObservedAtMilliseconds: n.first_observed_at_ms,
    lastObservedAtMilliseconds: n.last_observed_at_ms
  };
}
function rC(n) {
  const l = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active"];
  (!Xt(n) || !zn(n, l) || !Te(n.connection_id) || !vc.has(n.provider) || !Cp(n.upstream_origin) || typeof n.credential_configured != "boolean" || !_i(n.revision) || typeof n.active != "boolean" || n.credential_configured === (n.provider === "public")) && rt();
}
function oC(n) {
  const l = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active"];
  (!Xt(n) || !zn(n, l) || !Te(n.repository_binding_id) || !Te(n.connection_id) || !wp(n.repository_path) || !_p(n.default_branch, 255) || !xc.has(n.access) || !_i(n.revision) || typeof n.active != "boolean") && rt();
}
function Jy(n, l) {
  if (!Ct(n.page) || n.page > 1e5 || !Ct(n.pageSize) || n.pageSize > 100 || !["updated_at", "created_at", "state", "user_id"].includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new we(400, "invalid_request");
  const r = new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
  if (l === "runtime" && n.runtimeId || l === "workspace" && n.driver) throw new we(400, "invalid_request");
  return n.state && r.set("state", n.state), l === "runtime" && n.driver && r.set("driver", n.driver), l === "workspace" && n.runtimeId && (un(n.runtimeId), r.set("runtime_id", n.runtimeId)), n.userId && (un(n.userId), r.set("user_id", n.userId)), n.executionProfile && (un(n.executionProfile), r.set("execution_profile", n.executionProfile)), r.toString();
}
function sC(n) {
  const l = Ya(n, ["updated_at", "created_at", "connection_id", "provider"]);
  if (n.provider) {
    if (!vc.has(n.provider)) throw new we(400, "invalid_request");
    l.set("provider", n.provider);
  }
  if (n.active) {
    if (!yc.has(n.active)) throw new we(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function cC(n) {
  const l = Ya(n, ["updated_at", "created_at", "repository_binding_id", "repository_path", "access"]);
  if (n.connectionId && (un(n.connectionId), l.set("connection_id", n.connectionId)), n.access) {
    if (!xc.has(n.access)) throw new we(400, "invalid_request");
    l.set("access", n.access);
  }
  if (n.active) {
    if (!yc.has(n.active)) throw new we(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function uC(n) {
  const l = Ya(n, ["updated_at", "created_at", "blueprint_id", "display_name", "execution_profile"]);
  if (n.executionProfile && (un(n.executionProfile), l.set("execution_profile", n.executionProfile)), n.codingAgentProvider && (un(n.codingAgentProvider), l.set("coding_agent_provider", n.codingAgentProvider)), n.active) {
    if (!yc.has(n.active)) throw new we(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function dC(n) {
  const l = Ya(n, ["updated_at", "created_at", "environment_id", "display_name", "owner_user_id"]);
  if (n.ownerUserId && (un(n.ownerUserId), l.set("owner_user_id", n.ownerUserId)), n.blueprintId && (un(n.blueprintId), l.set("blueprint_id", n.blueprintId)), n.active) {
    if (!yc.has(n.active)) throw new we(400, "invalid_request");
    l.set("active", n.active);
  }
  return l.toString();
}
function fC(n) {
  const l = Ya(n, ["last_observed_at", "first_observed_at", "user_id"]);
  return n.sessionId && (un(n.sessionId), l.set("session_id", n.sessionId)), n.workspaceId && (un(n.workspaceId), l.set("workspace_id", n.workspaceId)), n.userId && (un(n.userId), l.set("user_id", n.userId)), l.toString();
}
function pC(n) {
  const l = Ya(n, ["updated_at", "state", "user_id"]);
  if (n.driver) {
    if (!yp.has(n.driver)) throw new we(400, "invalid_request");
    l.set("driver", n.driver);
  }
  return n.userId && (un(n.userId), l.set("user_id", n.userId)), n.executionProfile && (un(n.executionProfile), l.set("execution_profile", n.executionProfile)), l.toString();
}
function Ya(n, l) {
  if (!Ct(n.page) || n.page > 1e5 || !Ct(n.pageSize) || n.pageSize > 100 || !l.includes(n.sort) || !["asc", "desc"].includes(n.direction)) throw new we(400, "invalid_request");
  return new URLSearchParams({ page: String(n.page), page_size: String(n.pageSize), sort: n.sort, direction: n.direction });
}
function gC(n) {
  const l = {
    ...n,
    connectionId: n.connectionId.trim(),
    upstreamOrigin: n.upstreamOrigin.trim(),
    credentialSecretId: n.credentialSecretId.trim(),
    credentialGrantId: n.credentialGrantId.trim()
  };
  if (!Te(l.connectionId) || !vc.has(l.provider) || !Cp(l.upstreamOrigin) || typeof l.active != "boolean" || l.provider === "public" && (l.credentialSecretId !== "" || l.credentialGrantId !== "") || l.provider !== "public" && (!Te(l.credentialSecretId) || !Te(l.credentialGrantId))) throw new we(400, "invalid_request");
  return l;
}
function mC(n) {
  const l = {
    ...n,
    repositoryBindingId: n.repositoryBindingId.trim(),
    connectionId: n.connectionId.trim(),
    repositoryPath: n.repositoryPath.trim().replace(/^\/+|\/+$/g, ""),
    defaultBranch: n.defaultBranch.trim()
  };
  if (!Te(l.repositoryBindingId) || !Te(l.connectionId) || !wp(l.repositoryPath) || !_p(l.defaultBranch, 255) || !xc.has(l.access) || typeof l.active != "boolean") throw new we(400, "invalid_request");
  return l;
}
function hC(n) {
  const l = {
    ...n,
    blueprintId: n.blueprintId.trim(),
    displayName: n.displayName.trim(),
    repositoryBindingId: n.repositoryBindingId.trim(),
    executionProfile: n.executionProfile.trim(),
    codingAgentProvider: n.codingAgentProvider.trim(),
    requestedModelId: n.requestedModelId.trim()
  };
  if (!Te(l.blueprintId) || !Ct(l.version) || !so(l.displayName, 128) || !Te(l.repositoryBindingId) || !Te(l.executionProfile) || !Ct(l.workspaceDiskBytes) || l.workspaceDiskBytes > 4 * 1024 ** 4 || !Te(l.codingAgentProvider) || !Hy.has(l.codingAgentMode) || !eb(l.requestedModelId, 256)) throw new we(400, "invalid_request");
  return l;
}
function vC(n) {
  const l = {
    ...n,
    environmentId: n.environmentId.trim(),
    displayName: n.displayName.trim(),
    blueprintId: n.blueprintId.trim()
  };
  if (!Te(l.environmentId) || !so(l.displayName, 128) || !Te(l.blueprintId) || !Ct(l.blueprintVersion)) throw new we(400, "invalid_request");
  return l;
}
async function Yt(n) {
  var r, o;
  if (!n.ok) throw await xC(n);
  ((o = (r = n.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) !== "application/json" && rt();
  const l = await Wy(n, 256 * 1024);
  try {
    return JSON.parse(l);
  } catch {
    rt();
  }
}
async function xC(n) {
  let l = "request_failed";
  try {
    const o = JSON.parse(await Wy(n, 8192));
    Xt(o) && zn(o, ["error"]) && yC(o.error) && (l = o.error);
  } catch {
  }
  const r = Number(n.headers.get("Retry-After"));
  return new we(n.status, l, Number.isFinite(r) && r > 0 ? Math.min(r, 3600) : void 0);
}
async function Wy(n, l) {
  const r = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(r) && r > l) throw new we(502, "response_too_large");
  if (!n.body) return "";
  const o = n.body.getReader(), c = new TextDecoder();
  let f = 0, p = "";
  for (; ; ) {
    const { done: g, value: m } = await o.read();
    if (g) break;
    if (f += m.byteLength, f > l)
      throw await o.cancel(), new we(502, "response_too_large");
    p += c.decode(m, { stream: !0 });
  }
  return p + c.decode();
}
function un(n) {
  if (!Te(n)) throw new we(400, "invalid_request");
}
function Te(n) {
  return typeof n == "string" && Tw.test(n);
}
function Sp(n, l) {
  return typeof n == "string" && n.length > 0 && n.length <= l && !/[\u0000-\u001f\u007f]/.test(n);
}
function _p(n, l) {
  return n === "" || Sp(n, l);
}
function so(n, l) {
  return Sp(n, l) && !/[<>]/.test(n);
}
function eb(n, l) {
  return n === "" || so(n, l);
}
function wp(n) {
  return typeof n == "string" && n.length > 0 && n.length <= 512 && /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(n) && !n.split("/").includes("..");
}
function Cp(n) {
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
  return tb(n) && n >= 9466848e5 && n <= 41024448e5;
}
function Ct(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function tb(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function yC(n) {
  return typeof n == "string" && /^[a-z][a-z0-9_]{0,63}$/.test(n);
}
function Xt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function zn(n, l) {
  const r = Object.keys(n).sort(), o = [...l].sort();
  return r.length === o.length && r.every((c, f) => c === o[f]);
}
function Rp(n, l, r) {
  const o = Object.keys(n);
  return l.every((c) => o.includes(c)) && o.every((c) => l.includes(c) || r.includes(c));
}
function rt() {
  throw new we(502, "invalid_response");
}
const co = { pageSize: 100, sort: "updated_at", direction: "desc" };
async function uo(n, l) {
  const r = [];
  for (let o = 1; ; o++) {
    l.throwIfAborted();
    const c = await n(o);
    if (r.push(...c.items), r.length >= c.total || !c.items.length) return r;
  }
}
async function bC(n, l, r) {
  return (await uo((c) => bp(n, { ...co, page: c, userId: r || void 0 }, l), l)).map((c) => ({ value: c.workspaceId, label: c.workspaceId, detail: c.relativePath + " · " + c.userId }));
}
async function nb(n, l, r) {
  return (await uo((c) => Fy(n, { ...co, page: c, active: r ? "true" : void 0 }, l), l)).filter((c) => !r || c.active).map((c) => ({
    value: c.connectionId,
    label: c.connectionId,
    detail: c.provider + " · " + c.upstreamOrigin
  }));
}
async function SC(n, l) {
  return (await uo((o) => Gy(n, { ...co, page: o, active: "true" }, l), l)).filter((o) => o.active).map((o) => ({
    value: o.repositoryBindingId,
    label: o.repositoryPath,
    detail: o.connectionId + " · " + o.defaultBranch + " · " + o.repositoryBindingId
  }));
}
function ib(n, l) {
  return uo((r) => qy(n, { ...co, page: r, active: "true" }, l), l);
}
async function Ep(n, l) {
  if (!n.hasCapability(xp)) return [];
  const r = await uo((o) => Vy(n, { ...co, page: o }, l), l);
  return cc(r.map((o) => o.executionProfile));
}
function cc(n) {
  return [...new Set(n.filter(Boolean))].map((l) => ({ value: l, label: l }));
}
var y = vp();
const uc = /* @__PURE__ */ dw(y), pl = /* @__PURE__ */ uw({
  __proto__: null,
  default: uc
}, [y]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _C = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), lb = (...n) => n.filter((l, r, o) => !!l && l.trim() !== "" && o.indexOf(l) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var wC = {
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
const CC = y.forwardRef(
  ({
    color: n = "currentColor",
    size: l = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: o,
    className: c = "",
    children: f,
    iconNode: p,
    ...g
  }, m) => y.createElement(
    "svg",
    {
      ref: m,
      ...wC,
      width: l,
      height: l,
      stroke: n,
      strokeWidth: o ? Number(r) * 24 / Number(l) : r,
      className: lb("lucide", c),
      ...g
    },
    [
      ...p.map(([v, S]) => y.createElement(v, S)),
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
  const r = y.forwardRef(
    ({ className: o, ...c }, f) => y.createElement(CC, {
      ref: f,
      iconNode: l,
      className: lb(`lucide-${_C(n)}`, o),
      ...c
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
const ab = Rn("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const RC = Rn("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ei = Rn("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const EC = Rn("Ellipsis", [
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
const jC = Rn("PanelRightClose", [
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
const DC = Rn("SearchX", [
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
const TC = Rn("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const AC = Rn("Trash2", [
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
const rb = Rn("TriangleAlert", [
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
const OC = Rn("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function Qa({ title: n, description: l, help: r, scope: o }) {
  const c = [l, o].filter(Boolean).join(`

`);
  return /* @__PURE__ */ d.jsx("div", { className: "pc-intro", children: /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
    /* @__PURE__ */ d.jsx("h1", { children: n }),
    c ? /* @__PURE__ */ d.jsx("praxis-tip", { label: n || r, text: c }) : null
  ] }) });
}
function Ka({ children: n }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-state pc-empty", role: "status", children: [
    /* @__PURE__ */ d.jsx(DC, { size: 24, strokeWidth: 1.6, "aria-hidden": "true" }),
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
function NC(n) {
  return Array.isArray(n) && n.every((l) => typeof l == "number");
}
function MC(n, l) {
  const r = [], o = (c) => {
    c.forEach((f) => {
      r.push(f);
      const p = l(f);
      p != null && p.length && o(p);
    });
  };
  return o(n), r;
}
function be(n, l, r) {
  let o = [], c;
  return (f) => {
    let p;
    r.key && r.debug && (p = Date.now());
    const g = n(f);
    if (!(g.length !== o.length || g.some((S, x) => o[x] !== S)))
      return c;
    o = g;
    let v;
    if (r.key && r.debug && (v = Date.now()), c = l(...g), r == null || r.onChange == null || r.onChange(c), r.key && r.debug && r != null && r.debug()) {
      const S = Math.round((Date.now() - p) * 100) / 100, x = Math.round((Date.now() - v) * 100) / 100, b = x / 16, _ = (E, C) => {
        for (E = String(E); E.length < C; )
          E = " " + E;
        return E;
      };
      console.info(`%c⏱ ${_(x, 5)} /${_(S, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * b, 120))}deg 100% 31%);`, r == null ? void 0 : r.key);
    }
    return c;
  };
}
function Se(n, l, r, o) {
  return {
    debug: () => {
      var c;
      return (c = n == null ? void 0 : n.debugAll) != null ? c : n[l];
    },
    key: !1,
    onChange: o
  };
}
function zC(n, l, r, o) {
  const c = () => {
    var p;
    return (p = f.getValue()) != null ? p : n.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${r.id}`,
    row: l,
    column: r,
    getValue: () => l.getValue(o),
    renderValue: c,
    getContext: be(() => [n, r, l, f], (p, g, m, v) => ({
      table: p,
      column: g,
      row: m,
      cell: v,
      getValue: v.getValue,
      renderValue: v.renderValue
    }), Se(n.options, "debugCells"))
  };
  return n._features.forEach((p) => {
    p.createCell == null || p.createCell(f, r, l, n);
  }, {}), f;
}
function IC(n, l, r, o) {
  var c, f;
  const g = {
    ...n._getDefaultColumnDef(),
    ...l
  }, m = g.accessorKey;
  let v = (c = (f = g.id) != null ? f : m ? typeof String.prototype.replaceAll == "function" ? m.replaceAll(".", "_") : m.replace(/\./g, "_") : void 0) != null ? c : typeof g.header == "string" ? g.header : void 0, S;
  if (g.accessorFn ? S = g.accessorFn : m && (m.includes(".") ? S = (b) => {
    let _ = b;
    for (const C of m.split(".")) {
      var E;
      _ = (E = _) == null ? void 0 : E[C];
    }
    return _;
  } : S = (b) => b[g.accessorKey]), !v)
    throw new Error();
  let x = {
    id: `${String(v)}`,
    accessorFn: S,
    parent: o,
    depth: r,
    columnDef: g,
    columns: [],
    getFlatColumns: be(() => [!0], () => {
      var b;
      return [x, ...(b = x.columns) == null ? void 0 : b.flatMap((_) => _.getFlatColumns())];
    }, Se(n.options, "debugColumns")),
    getLeafColumns: be(() => [n._getOrderColumnsFn()], (b) => {
      var _;
      if ((_ = x.columns) != null && _.length) {
        let E = x.columns.flatMap((C) => C.getLeafColumns());
        return b(E);
      }
      return [x];
    }, Se(n.options, "debugColumns"))
  };
  for (const b of n._features)
    b.createColumn == null || b.createColumn(x, n);
  return x;
}
const It = "debugHeaders";
function Gx(n, l, r) {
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
      const p = [], g = (m) => {
        m.subHeaders && m.subHeaders.length && m.subHeaders.map(g), p.push(m);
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
const BC = {
  createTable: (n) => {
    n.getHeaderGroups = be(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, c) => {
      var f, p;
      const g = (f = o == null ? void 0 : o.map((x) => r.find((b) => b.id === x)).filter(Boolean)) != null ? f : [], m = (p = c == null ? void 0 : c.map((x) => r.find((b) => b.id === x)).filter(Boolean)) != null ? p : [], v = r.filter((x) => !(o != null && o.includes(x.id)) && !(c != null && c.includes(x.id)));
      return qs(l, [...g, ...v, ...m], n);
    }, Se(n.options, It)), n.getCenterHeaderGroups = be(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o, c) => (r = r.filter((f) => !(o != null && o.includes(f.id)) && !(c != null && c.includes(f.id))), qs(l, r, n, "center")), Se(n.options, It)), n.getLeftHeaderGroups = be(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (l, r, o) => {
      var c;
      const f = (c = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? c : [];
      return qs(l, f, n, "left");
    }, Se(n.options, It)), n.getRightHeaderGroups = be(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (l, r, o) => {
      var c;
      const f = (c = o == null ? void 0 : o.map((p) => r.find((g) => g.id === p)).filter(Boolean)) != null ? c : [];
      return qs(l, f, n, "right");
    }, Se(n.options, It)), n.getFooterGroups = be(() => [n.getHeaderGroups()], (l) => [...l].reverse(), Se(n.options, It)), n.getLeftFooterGroups = be(() => [n.getLeftHeaderGroups()], (l) => [...l].reverse(), Se(n.options, It)), n.getCenterFooterGroups = be(() => [n.getCenterHeaderGroups()], (l) => [...l].reverse(), Se(n.options, It)), n.getRightFooterGroups = be(() => [n.getRightHeaderGroups()], (l) => [...l].reverse(), Se(n.options, It)), n.getFlatHeaders = be(() => [n.getHeaderGroups()], (l) => l.map((r) => r.headers).flat(), Se(n.options, It)), n.getLeftFlatHeaders = be(() => [n.getLeftHeaderGroups()], (l) => l.map((r) => r.headers).flat(), Se(n.options, It)), n.getCenterFlatHeaders = be(() => [n.getCenterHeaderGroups()], (l) => l.map((r) => r.headers).flat(), Se(n.options, It)), n.getRightFlatHeaders = be(() => [n.getRightHeaderGroups()], (l) => l.map((r) => r.headers).flat(), Se(n.options, It)), n.getCenterLeafHeaders = be(() => [n.getCenterFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Se(n.options, It)), n.getLeftLeafHeaders = be(() => [n.getLeftFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Se(n.options, It)), n.getRightLeafHeaders = be(() => [n.getRightFlatHeaders()], (l) => l.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Se(n.options, It)), n.getLeafHeaders = be(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (l, r, o) => {
      var c, f, p, g, m, v;
      return [...(c = (f = l[0]) == null ? void 0 : f.headers) != null ? c : [], ...(p = (g = r[0]) == null ? void 0 : g.headers) != null ? p : [], ...(m = (v = o[0]) == null ? void 0 : v.headers) != null ? m : []].map((S) => S.getLeafHeaders()).flat();
    }, Se(n.options, It));
  }
};
function qs(n, l, r, o) {
  var c, f;
  let p = 0;
  const g = function(b, _) {
    _ === void 0 && (_ = 1), p = Math.max(p, _), b.filter((E) => E.getIsVisible()).forEach((E) => {
      var C;
      (C = E.columns) != null && C.length && g(E.columns, _ + 1);
    }, 0);
  };
  g(n);
  let m = [];
  const v = (b, _) => {
    const E = {
      depth: _,
      id: [o, `${_}`].filter(Boolean).join("_"),
      headers: []
    }, C = [];
    b.forEach((R) => {
      const j = [...C].reverse()[0], A = R.column.depth === E.depth;
      let D, N = !1;
      if (A && R.column.parent ? D = R.column.parent : (D = R.column, N = !0), j && (j == null ? void 0 : j.column) === D)
        j.subHeaders.push(R);
      else {
        const z = Gx(r, D, {
          id: [o, _, D.id, R == null ? void 0 : R.id].filter(Boolean).join("_"),
          isPlaceholder: N,
          placeholderId: N ? `${C.filter((B) => B.column === D).length}` : void 0,
          depth: _,
          index: C.length
        });
        z.subHeaders.push(R), C.push(z);
      }
      E.headers.push(R), R.headerGroup = E;
    }), m.push(E), _ > 0 && v(C, _ - 1);
  }, S = l.map((b, _) => Gx(r, b, {
    depth: p,
    index: _
  }));
  v(S, p - 1), m.reverse();
  const x = (b) => b.filter((E) => E.column.getIsVisible()).map((E) => {
    let C = 0, R = 0, j = [0];
    E.subHeaders && E.subHeaders.length ? (j = [], x(E.subHeaders).forEach((D) => {
      let {
        colSpan: N,
        rowSpan: z
      } = D;
      C += N, j.push(z);
    })) : C = 1;
    const A = Math.min(...j);
    return R = R + A, E.colSpan = C, E.rowSpan = R, {
      colSpan: C,
      rowSpan: R
    };
  });
  return x((c = (f = m[0]) == null ? void 0 : f.headers) != null ? c : []), m;
}
const HC = (n, l, r, o, c, f, p) => {
  let g = {
    id: l,
    index: o,
    original: r,
    depth: c,
    parentId: p,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (m) => {
      if (g._valuesCache.hasOwnProperty(m))
        return g._valuesCache[m];
      const v = n.getColumn(m);
      if (v != null && v.accessorFn)
        return g._valuesCache[m] = v.accessorFn(g.original, o), g._valuesCache[m];
    },
    getUniqueValues: (m) => {
      if (g._uniqueValuesCache.hasOwnProperty(m))
        return g._uniqueValuesCache[m];
      const v = n.getColumn(m);
      if (v != null && v.accessorFn)
        return v.columnDef.getUniqueValues ? (g._uniqueValuesCache[m] = v.columnDef.getUniqueValues(g.original, o), g._uniqueValuesCache[m]) : (g._uniqueValuesCache[m] = [g.getValue(m)], g._uniqueValuesCache[m]);
    },
    renderValue: (m) => {
      var v;
      return (v = g.getValue(m)) != null ? v : n.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => MC(g.subRows, (m) => m.subRows),
    getParentRow: () => g.parentId ? n.getRow(g.parentId, !0) : void 0,
    getParentRows: () => {
      let m = [], v = g;
      for (; ; ) {
        const S = v.getParentRow();
        if (!S) break;
        m.push(S), v = S;
      }
      return m.reverse();
    },
    getAllCells: be(() => [n.getAllLeafColumns()], (m) => m.map((v) => zC(n, g, v, v.id)), Se(n.options, "debugRows")),
    _getAllCellsByColumnId: be(() => [g.getAllCells()], (m) => m.reduce((v, S) => (v[S.column.id] = S, v), {}), Se(n.options, "debugRows"))
  };
  for (let m = 0; m < n._features.length; m++) {
    const v = n._features[m];
    v == null || v.createRow == null || v.createRow(g, n);
  }
  return g;
}, PC = {
  createColumn: (n, l) => {
    n._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : l.getPreFilteredRowModel(), n._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, ob = (n, l, r) => {
  var o, c;
  const f = r == null || (o = r.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((c = n.getValue(l)) == null || (c = c.toString()) == null || (c = c.toLowerCase()) == null) && c.includes(f));
};
ob.autoRemove = (n) => Mn(n);
const sb = (n, l, r) => {
  var o;
  return !!(!((o = n.getValue(l)) == null || (o = o.toString()) == null) && o.includes(r));
};
sb.autoRemove = (n) => Mn(n);
const cb = (n, l, r) => {
  var o;
  return ((o = n.getValue(l)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (r == null ? void 0 : r.toLowerCase());
};
cb.autoRemove = (n) => Mn(n);
const ub = (n, l, r) => {
  var o;
  return (o = n.getValue(l)) == null ? void 0 : o.includes(r);
};
ub.autoRemove = (n) => Mn(n);
const db = (n, l, r) => !r.some((o) => {
  var c;
  return !((c = n.getValue(l)) != null && c.includes(o));
});
db.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const fb = (n, l, r) => r.some((o) => {
  var c;
  return (c = n.getValue(l)) == null ? void 0 : c.includes(o);
});
fb.autoRemove = (n) => Mn(n) || !(n != null && n.length);
const pb = (n, l, r) => n.getValue(l) === r;
pb.autoRemove = (n) => Mn(n);
const gb = (n, l, r) => n.getValue(l) == r;
gb.autoRemove = (n) => Mn(n);
const jp = (n, l, r) => {
  let [o, c] = r;
  const f = n.getValue(l);
  return f >= o && f <= c;
};
jp.resolveFilterValue = (n) => {
  let [l, r] = n, o = typeof l != "number" ? parseFloat(l) : l, c = typeof r != "number" ? parseFloat(r) : r, f = l === null || Number.isNaN(o) ? -1 / 0 : o, p = r === null || Number.isNaN(c) ? 1 / 0 : c;
  if (f > p) {
    const g = f;
    f = p, p = g;
  }
  return [f, p];
};
jp.autoRemove = (n) => Mn(n) || Mn(n[0]) && Mn(n[1]);
const xi = {
  includesString: ob,
  includesStringSensitive: sb,
  equalsString: cb,
  arrIncludes: ub,
  arrIncludesAll: db,
  arrIncludesSome: fb,
  equals: pb,
  weakEquals: gb,
  inNumberRange: jp
};
function Mn(n) {
  return n == null || n === "";
}
const LC = {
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
      return typeof o == "string" ? xi.includesString : typeof o == "number" ? xi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? xi.equals : Array.isArray(o) ? xi.arrIncludes : xi.weakEquals;
    }, n.getFilterFn = () => {
      var r, o;
      return Sc(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (r = (o = l.options.filterFns) == null ? void 0 : o[n.columnDef.filterFn]) != null ? r : xi[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var r, o, c;
      return ((r = n.columnDef.enableColumnFilter) != null ? r : !0) && ((o = l.options.enableColumnFilters) != null ? o : !0) && ((c = l.options.enableFilters) != null ? c : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var r;
      return (r = l.getState().columnFilters) == null || (r = r.find((o) => o.id === n.id)) == null ? void 0 : r.value;
    }, n.getFilterIndex = () => {
      var r, o;
      return (r = (o = l.getState().columnFilters) == null ? void 0 : o.findIndex((c) => c.id === n.id)) != null ? r : -1;
    }, n.setFilterValue = (r) => {
      l.setColumnFilters((o) => {
        const c = n.getFilterFn(), f = o == null ? void 0 : o.find((S) => S.id === n.id), p = ll(r, f ? f.value : void 0);
        if (qx(c, p, n)) {
          var g;
          return (g = o == null ? void 0 : o.filter((S) => S.id !== n.id)) != null ? g : [];
        }
        const m = {
          id: n.id,
          value: p
        };
        if (f) {
          var v;
          return (v = o == null ? void 0 : o.map((S) => S.id === n.id ? m : S)) != null ? v : [];
        }
        return o != null && o.length ? [...o, m] : [m];
      });
    };
  },
  createRow: (n, l) => {
    n.columnFilters = {}, n.columnFiltersMeta = {};
  },
  createTable: (n) => {
    n.setColumnFilters = (l) => {
      const r = n.getAllLeafColumns(), o = (c) => {
        var f;
        return (f = ll(l, c)) == null ? void 0 : f.filter((p) => {
          const g = r.find((m) => m.id === p.id);
          if (g) {
            const m = g.getFilterFn();
            if (qx(m, p.value, g))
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
function qx(n, l, r) {
  return (n && n.autoRemove ? n.autoRemove(l, r) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const kC = (n, l, r) => r.reduce((o, c) => {
  const f = c.getValue(n);
  return o + (typeof f == "number" ? f : 0);
}, 0), UC = (n, l, r) => {
  let o;
  return r.forEach((c) => {
    const f = c.getValue(n);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, VC = (n, l, r) => {
  let o;
  return r.forEach((c) => {
    const f = c.getValue(n);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, FC = (n, l, r) => {
  let o, c;
  return r.forEach((f) => {
    const p = f.getValue(n);
    p != null && (o === void 0 ? p >= p && (o = c = p) : (o > p && (o = p), c < p && (c = p)));
  }), [o, c];
}, GC = (n, l) => {
  let r = 0, o = 0;
  if (l.forEach((c) => {
    let f = c.getValue(n);
    f != null && (f = +f) >= f && (++r, o += f);
  }), r) return o / r;
}, qC = (n, l) => {
  if (!l.length)
    return;
  const r = l.map((f) => f.getValue(n));
  if (!NC(r))
    return;
  if (r.length === 1)
    return r[0];
  const o = Math.floor(r.length / 2), c = r.sort((f, p) => f - p);
  return r.length % 2 !== 0 ? c[o] : (c[o - 1] + c[o]) / 2;
}, $C = (n, l) => Array.from(new Set(l.map((r) => r.getValue(n))).values()), YC = (n, l) => new Set(l.map((r) => r.getValue(n))).size, XC = (n, l) => l.length, _f = {
  sum: kC,
  min: UC,
  max: VC,
  extent: FC,
  mean: GC,
  median: qC,
  unique: $C,
  uniqueCount: YC,
  count: XC
}, QC = {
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
      var c;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((c = r.subRows) != null && c.length);
    };
  }
};
function KC(n, l, r) {
  if (!(l != null && l.length) || !r)
    return n;
  const o = n.filter((f) => !l.includes(f.id));
  return r === "remove" ? o : [...l.map((f) => n.find((p) => p.id === f)).filter(Boolean), ...o];
}
const ZC = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: dn("columnOrder", n)
  }),
  createColumn: (n, l) => {
    n.getIndex = be((r) => [no(l, r)], (r) => r.findIndex((o) => o.id === n.id), Se(l.options, "debugColumns")), n.getIsFirstColumn = (r) => {
      var o;
      return ((o = no(l, r)[0]) == null ? void 0 : o.id) === n.id;
    }, n.getIsLastColumn = (r) => {
      var o;
      const c = no(l, r);
      return ((o = c[c.length - 1]) == null ? void 0 : o.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (l) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(l), n.resetColumnOrder = (l) => {
      var r;
      n.setColumnOrder(l ? [] : (r = n.initialState.columnOrder) != null ? r : []);
    }, n._getOrderColumnsFn = be(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (l, r, o) => (c) => {
      let f = [];
      if (!(l != null && l.length))
        f = c;
      else {
        const p = [...l], g = [...c];
        for (; g.length && p.length; ) {
          const m = p.shift(), v = g.findIndex((S) => S.id === m);
          v > -1 && f.push(g.splice(v, 1)[0]);
        }
        f = [...f, ...g];
      }
      return KC(f, r, o);
    }, Se(n.options, "debugTable"));
  }
}, wf = () => ({
  left: [],
  right: []
}), JC = {
  getInitialState: (n) => ({
    columnPinning: wf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: dn("columnPinning", n)
  }),
  createColumn: (n, l) => {
    n.pin = (r) => {
      const o = n.getLeafColumns().map((c) => c.id).filter(Boolean);
      l.setColumnPinning((c) => {
        var f, p;
        if (r === "right") {
          var g, m;
          return {
            left: ((g = c == null ? void 0 : c.left) != null ? g : []).filter((x) => !(o != null && o.includes(x))),
            right: [...((m = c == null ? void 0 : c.right) != null ? m : []).filter((x) => !(o != null && o.includes(x))), ...o]
          };
        }
        if (r === "left") {
          var v, S;
          return {
            left: [...((v = c == null ? void 0 : c.left) != null ? v : []).filter((x) => !(o != null && o.includes(x))), ...o],
            right: ((S = c == null ? void 0 : c.right) != null ? S : []).filter((x) => !(o != null && o.includes(x)))
          };
        }
        return {
          left: ((f = c == null ? void 0 : c.left) != null ? f : []).filter((x) => !(o != null && o.includes(x))),
          right: ((p = c == null ? void 0 : c.right) != null ? p : []).filter((x) => !(o != null && o.includes(x)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((o) => {
      var c, f, p;
      return ((c = o.columnDef.enablePinning) != null ? c : !0) && ((f = (p = l.options.enableColumnPinning) != null ? p : l.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const r = n.getLeafColumns().map((g) => g.id), {
        left: o,
        right: c
      } = l.getState().columnPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => c == null ? void 0 : c.includes(g));
      return f ? "left" : p ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const c = n.getIsPinned();
      return c ? (r = (o = l.getState().columnPinning) == null || (o = o[c]) == null ? void 0 : o.indexOf(n.id)) != null ? r : -1 : 0;
    };
  },
  createRow: (n, l) => {
    n.getCenterVisibleCells = be(() => [n._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (r, o, c) => {
      const f = [...o ?? [], ...c ?? []];
      return r.filter((p) => !f.includes(p.column.id));
    }, Se(l.options, "debugRows")), n.getLeftVisibleCells = be(() => [n._getAllVisibleCells(), l.getState().columnPinning.left], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), Se(l.options, "debugRows")), n.getRightVisibleCells = be(() => [n._getAllVisibleCells(), l.getState().columnPinning.right], (r, o) => (o ?? []).map((f) => r.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), Se(l.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (l) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(l), n.resetColumnPinning = (l) => {
      var r, o;
      return n.setColumnPinning(l ? wf() : (r = (o = n.initialState) == null ? void 0 : o.columnPinning) != null ? r : wf());
    }, n.getIsSomeColumnsPinned = (l) => {
      var r;
      const o = n.getState().columnPinning;
      if (!l) {
        var c, f;
        return !!((c = o.left) != null && c.length || (f = o.right) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n.getLeftLeafColumns = be(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (l, r) => (r ?? []).map((o) => l.find((c) => c.id === o)).filter(Boolean), Se(n.options, "debugColumns")), n.getRightLeafColumns = be(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (l, r) => (r ?? []).map((o) => l.find((c) => c.id === o)).filter(Boolean), Se(n.options, "debugColumns")), n.getCenterLeafColumns = be(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, o) => {
      const c = [...r ?? [], ...o ?? []];
      return l.filter((f) => !c.includes(f.id));
    }, Se(n.options, "debugColumns"));
  }
};
function WC(n) {
  return n || (typeof document < "u" ? document : null);
}
const $s = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, Cf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), eR = {
  getDefaultColumnDef: () => $s,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: Cf(),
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
      var r, o, c;
      const f = l.getState().columnSizing[n.id];
      return Math.min(Math.max((r = n.columnDef.minSize) != null ? r : $s.minSize, (o = f ?? n.columnDef.size) != null ? o : $s.size), (c = n.columnDef.maxSize) != null ? c : $s.maxSize);
    }, n.getStart = be((r) => [r, no(l, r), l.getState().columnSizing], (r, o) => o.slice(0, n.getIndex(r)).reduce((c, f) => c + f.getSize(), 0), Se(l.options, "debugColumns")), n.getAfter = be((r) => [r, no(l, r), l.getState().columnSizing], (r, o) => o.slice(n.getIndex(r) + 1).reduce((c, f) => c + f.getSize(), 0), Se(l.options, "debugColumns")), n.resetSize = () => {
      l.setColumnSizing((r) => {
        let {
          [n.id]: o,
          ...c
        } = r;
        return c;
      });
    }, n.getCanResize = () => {
      var r, o;
      return ((r = n.columnDef.enableResizing) != null ? r : !0) && ((o = l.options.enableColumnResizing) != null ? o : !0);
    }, n.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, l) => {
    n.getSize = () => {
      let r = 0;
      const o = (c) => {
        if (c.subHeaders.length)
          c.subHeaders.forEach(o);
        else {
          var f;
          r += (f = c.column.getSize()) != null ? f : 0;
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
      const o = l.getColumn(n.column.id), c = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !c || (f.persist == null || f.persist(), Rf(f) && f.touches && f.touches.length > 1))
          return;
        const p = n.getSize(), g = n ? n.getLeafHeaders().map((j) => [j.column.id, j.column.getSize()]) : [[o.id, o.getSize()]], m = Rf(f) ? Math.round(f.touches[0].clientX) : f.clientX, v = {}, S = (j, A) => {
          typeof A == "number" && (l.setColumnSizingInfo((D) => {
            var N, z;
            const B = l.options.columnResizeDirection === "rtl" ? -1 : 1, L = (A - ((N = D == null ? void 0 : D.startOffset) != null ? N : 0)) * B, G = Math.max(L / ((z = D == null ? void 0 : D.startSize) != null ? z : 0), -0.999999);
            return D.columnSizingStart.forEach((k) => {
              let [Q, J] = k;
              v[Q] = Math.round(Math.max(J + J * G, 0) * 100) / 100;
            }), {
              ...D,
              deltaOffset: L,
              deltaPercentage: G
            };
          }), (l.options.columnResizeMode === "onChange" || j === "end") && l.setColumnSizing((D) => ({
            ...D,
            ...v
          })));
        }, x = (j) => S("move", j), b = (j) => {
          S("end", j), l.setColumnSizingInfo((A) => ({
            ...A,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, _ = WC(r), E = {
          moveHandler: (j) => x(j.clientX),
          upHandler: (j) => {
            _ == null || _.removeEventListener("mousemove", E.moveHandler), _ == null || _.removeEventListener("mouseup", E.upHandler), b(j.clientX);
          }
        }, C = {
          moveHandler: (j) => (j.cancelable && (j.preventDefault(), j.stopPropagation()), x(j.touches[0].clientX), !1),
          upHandler: (j) => {
            var A;
            _ == null || _.removeEventListener("touchmove", C.moveHandler), _ == null || _.removeEventListener("touchend", C.upHandler), j.cancelable && (j.preventDefault(), j.stopPropagation()), b((A = j.touches[0]) == null ? void 0 : A.clientX);
          }
        }, R = tR() ? {
          passive: !1
        } : !1;
        Rf(f) ? (_ == null || _.addEventListener("touchmove", C.moveHandler, R), _ == null || _.addEventListener("touchend", C.upHandler, R)) : (_ == null || _.addEventListener("mousemove", E.moveHandler, R), _ == null || _.addEventListener("mouseup", E.upHandler, R)), l.setColumnSizingInfo((j) => ({
          ...j,
          startOffset: m,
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
      n.setColumnSizingInfo(l ? Cf() : (r = n.initialState.columnSizingInfo) != null ? r : Cf());
    }, n.getTotalSize = () => {
      var l, r;
      return (l = (r = n.getHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? l : 0;
    }, n.getLeftTotalSize = () => {
      var l, r;
      return (l = (r = n.getLeftHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? l : 0;
    }, n.getCenterTotalSize = () => {
      var l, r;
      return (l = (r = n.getCenterHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? l : 0;
    }, n.getRightTotalSize = () => {
      var l, r;
      return (l = (r = n.getRightHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? l : 0;
    };
  }
};
let Ys = null;
function tR() {
  if (typeof Ys == "boolean") return Ys;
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
  return Ys = n, Ys;
}
function Rf(n) {
  return n.type === "touchstart";
}
const nR = {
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
      const c = n.columns;
      return (r = c.length ? c.some((f) => f.getIsVisible()) : (o = l.getState().columnVisibility) == null ? void 0 : o[n.id]) != null ? r : !0;
    }, n.getCanHide = () => {
      var r, o;
      return ((r = n.columnDef.enableHiding) != null ? r : !0) && ((o = l.options.enableHiding) != null ? o : !0);
    }, n.getToggleVisibilityHandler = () => (r) => {
      n.toggleVisibility == null || n.toggleVisibility(r.target.checked);
    };
  },
  createRow: (n, l) => {
    n._getAllVisibleCells = be(() => [n.getAllCells(), l.getState().columnVisibility], (r) => r.filter((o) => o.column.getIsVisible()), Se(l.options, "debugRows")), n.getVisibleCells = be(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (r, o, c) => [...r, ...o, ...c], Se(l.options, "debugRows"));
  },
  createTable: (n) => {
    const l = (r, o) => be(() => [o(), o().filter((c) => c.getIsVisible()).map((c) => c.id).join("_")], (c) => c.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), Se(n.options, "debugColumns"));
    n.getVisibleFlatColumns = l("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = l("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (r) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(r), n.resetColumnVisibility = (r) => {
      var o;
      n.setColumnVisibility(r ? {} : (o = n.initialState.columnVisibility) != null ? o : {});
    }, n.toggleAllColumnsVisible = (r) => {
      var o;
      r = (o = r) != null ? o : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((c, f) => ({
        ...c,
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
const iR = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, lR = {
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
      var r, o, c, f;
      return ((r = n.columnDef.enableGlobalFilter) != null ? r : !0) && ((o = l.options.enableGlobalFilter) != null ? o : !0) && ((c = l.options.enableFilters) != null ? c : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => xi.includesString, n.getGlobalFilterFn = () => {
      var l, r;
      const {
        globalFilterFn: o
      } = n.options;
      return Sc(o) ? o : o === "auto" ? n.getGlobalAutoFilterFn() : (l = (r = n.options.filterFns) == null ? void 0 : r[o]) != null ? l : xi[o];
    }, n.setGlobalFilter = (l) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(l);
    }, n.resetGlobalFilter = (l) => {
      n.setGlobalFilter(l ? void 0 : n.initialState.globalFilter);
    };
  }
}, aR = {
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
      var o, c;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (c = n.options.autoResetAll) != null ? c : n.options.autoResetExpanded) != null ? o : !n.options.manualExpanding) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetExpanded(), r = !1;
        });
      }
    }, n.setExpanded = (o) => n.options.onExpandedChange == null ? void 0 : n.options.onExpandedChange(o), n.toggleAllRowsExpanded = (o) => {
      o ?? !n.getIsAllRowsExpanded() ? n.setExpanded(!0) : n.setExpanded({});
    }, n.resetExpanded = (o) => {
      var c, f;
      n.setExpanded(o ? {} : (c = (f = n.initialState) == null ? void 0 : f.expanded) != null ? c : {});
    }, n.getCanSomeRowsExpand = () => n.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), n.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), n.toggleAllRowsExpanded();
    }, n.getIsSomeRowsExpanded = () => {
      const o = n.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, n.getIsAllRowsExpanded = () => {
      const o = n.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || n.getRowModel().flatRows.some((c) => !c.getIsExpanded()));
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
        var c;
        const f = o === !0 ? !0 : !!(o != null && o[n.id]);
        let p = {};
        if (o === !0 ? Object.keys(l.getRowModel().rowsById).forEach((g) => {
          p[g] = !0;
        }) : p = o, r = (c = r) != null ? c : !f, !f && r)
          return {
            ...p,
            [n.id]: !0
          };
        if (f && !r) {
          const {
            [n.id]: g,
            ...m
          } = p;
          return m;
        }
        return o;
      });
    }, n.getIsExpanded = () => {
      var r;
      const o = l.getState().expanded;
      return !!((r = l.options.getIsRowExpanded == null ? void 0 : l.options.getIsRowExpanded(n)) != null ? r : o === !0 || o != null && o[n.id]);
    }, n.getCanExpand = () => {
      var r, o, c;
      return (r = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(n)) != null ? r : ((o = l.options.enableExpanding) != null ? o : !0) && !!((c = n.subRows) != null && c.length);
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
}, $f = 0, Yf = 10, Ef = () => ({
  pageIndex: $f,
  pageSize: Yf
}), rR = {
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
      var o, c;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (c = n.options.autoResetAll) != null ? c : n.options.autoResetPageIndex) != null ? o : !n.options.manualPagination) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetPageIndex(), r = !1;
        });
      }
    }, n.setPagination = (o) => {
      const c = (f) => ll(o, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(c);
    }, n.resetPagination = (o) => {
      var c;
      n.setPagination(o ? Ef() : (c = n.initialState.pagination) != null ? c : Ef());
    }, n.setPageIndex = (o) => {
      n.setPagination((c) => {
        let f = ll(o, c.pageIndex);
        const p = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, p)), {
          ...c,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (o) => {
      var c, f;
      n.setPageIndex(o ? $f : (c = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? c : $f);
    }, n.resetPageSize = (o) => {
      var c, f;
      n.setPageSize(o ? Yf : (c = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? c : Yf);
    }, n.setPageSize = (o) => {
      n.setPagination((c) => {
        const f = Math.max(1, ll(o, c.pageSize)), p = c.pageSize * c.pageIndex, g = Math.floor(p / f);
        return {
          ...c,
          pageIndex: g,
          pageSize: f
        };
      });
    }, n.setPageCount = (o) => n.setPagination((c) => {
      var f;
      let p = ll(o, (f = n.options.pageCount) != null ? f : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...c,
        pageCount: p
      };
    }), n.getPageOptions = be(() => [n.getPageCount()], (o) => {
      let c = [];
      return o && o > 0 && (c = [...new Array(o)].fill(null).map((f, p) => p)), c;
    }, Se(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
      const {
        pageIndex: o
      } = n.getState().pagination, c = n.getPageCount();
      return c === -1 ? !0 : c === 0 ? !1 : o < c - 1;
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
}), oR = {
  getInitialState: (n) => ({
    rowPinning: jf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: dn("rowPinning", n)
  }),
  createRow: (n, l) => {
    n.pin = (r, o, c) => {
      const f = o ? n.getLeafRows().map((m) => {
        let {
          id: v
        } = m;
        return v;
      }) : [], p = c ? n.getParentRows().map((m) => {
        let {
          id: v
        } = m;
        return v;
      }) : [], g = /* @__PURE__ */ new Set([...p, n.id, ...f]);
      l.setRowPinning((m) => {
        var v, S;
        if (r === "bottom") {
          var x, b;
          return {
            top: ((x = m == null ? void 0 : m.top) != null ? x : []).filter((C) => !(g != null && g.has(C))),
            bottom: [...((b = m == null ? void 0 : m.bottom) != null ? b : []).filter((C) => !(g != null && g.has(C))), ...Array.from(g)]
          };
        }
        if (r === "top") {
          var _, E;
          return {
            top: [...((_ = m == null ? void 0 : m.top) != null ? _ : []).filter((C) => !(g != null && g.has(C))), ...Array.from(g)],
            bottom: ((E = m == null ? void 0 : m.bottom) != null ? E : []).filter((C) => !(g != null && g.has(C)))
          };
        }
        return {
          top: ((v = m == null ? void 0 : m.top) != null ? v : []).filter((C) => !(g != null && g.has(C))),
          bottom: ((S = m == null ? void 0 : m.bottom) != null ? S : []).filter((C) => !(g != null && g.has(C)))
        };
      });
    }, n.getCanPin = () => {
      var r;
      const {
        enableRowPinning: o,
        enablePinning: c
      } = l.options;
      return typeof o == "function" ? o(n) : (r = o ?? c) != null ? r : !0;
    }, n.getIsPinned = () => {
      const r = [n.id], {
        top: o,
        bottom: c
      } = l.getState().rowPinning, f = r.some((g) => o == null ? void 0 : o.includes(g)), p = r.some((g) => c == null ? void 0 : c.includes(g));
      return f ? "top" : p ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const c = n.getIsPinned();
      if (!c) return -1;
      const f = (r = c === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : r.map((p) => {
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
        var c, f;
        return !!((c = o.top) != null && c.length || (f = o.bottom) != null && f.length);
      }
      return !!((r = o[l]) != null && r.length);
    }, n._getPinnedRows = (l, r, o) => {
      var c;
      return ((c = n.options.keepPinnedRows) == null || c ? (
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
    }, n.getTopRows = be(() => [n.getRowModel().rows, n.getState().rowPinning.top], (l, r) => n._getPinnedRows(l, r, "top"), Se(n.options, "debugRows")), n.getBottomRows = be(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (l, r) => n._getPinnedRows(l, r, "bottom"), Se(n.options, "debugRows")), n.getCenterRows = be(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (l, r, o) => {
      const c = /* @__PURE__ */ new Set([...r ?? [], ...o ?? []]);
      return l.filter((f) => !c.has(f.id));
    }, Se(n.options, "debugRows"));
  }
}, sR = {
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
        }, c = n.getPreGroupedRowModel().flatRows;
        return l ? c.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : c.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, n.toggleAllPageRowsSelected = (l) => n.setRowSelection((r) => {
      const o = typeof l < "u" ? l : !n.getIsAllPageRowsSelected(), c = {
        ...r
      };
      return n.getRowModel().rows.forEach((f) => {
        Xf(c, f.id, o, !0, n);
      }), c;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = be(() => [n.getState().rowSelection, n.getCoreRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Se(n.options, "debugTable")), n.getFilteredSelectedRowModel = be(() => [n.getState().rowSelection, n.getFilteredRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Se(n.options, "debugTable")), n.getGroupedSelectedRowModel = be(() => [n.getState().rowSelection, n.getSortedRowModel()], (l, r) => Object.keys(l).length ? Df(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Se(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const l = n.getFilteredRowModel().flatRows, {
        rowSelection: r
      } = n.getState();
      let o = !!(l.length && Object.keys(r).length);
      return o && l.some((c) => c.getCanSelect() && !r[c.id]) && (o = !1), o;
    }, n.getIsAllPageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows.filter((c) => c.getCanSelect()), {
        rowSelection: r
      } = n.getState();
      let o = !!l.length;
      return o && l.some((c) => !r[c.id]) && (o = !1), o;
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
      const c = n.getIsSelected();
      l.setRowSelection((f) => {
        var p;
        if (r = typeof r < "u" ? r : !c, n.getCanSelect() && c === r)
          return f;
        const g = {
          ...f
        };
        return Xf(g, n.id, r, (p = o == null ? void 0 : o.selectChildren) != null ? p : !0, l), g;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Dp(n, r);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Qf(n, r) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Qf(n, r) === "all";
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
        var c;
        r && n.toggleSelected((c = o.target) == null ? void 0 : c.checked);
      };
    };
  }
}, Xf = (n, l, r, o, c) => {
  var f;
  const p = c.getRow(l, !0);
  r ? (p.getCanMultiSelect() || Object.keys(n).forEach((g) => delete n[g]), p.getCanSelect() && (n[l] = !0)) : delete n[l], o && (f = p.subRows) != null && f.length && p.getCanSelectSubRows() && p.subRows.forEach((g) => Xf(n, g.id, r, o, c));
};
function Df(n, l) {
  const r = n.getState().rowSelection, o = [], c = {}, f = function(p, g) {
    return p.map((m) => {
      var v;
      const S = Dp(m, r);
      if (S && (o.push(m), c[m.id] = m), (v = m.subRows) != null && v.length && (m = {
        ...m,
        subRows: f(m.subRows)
      }), S)
        return m;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: o,
    rowsById: c
  };
}
function Dp(n, l) {
  var r;
  return (r = l[n.id]) != null ? r : !1;
}
function Qf(n, l, r) {
  var o;
  if (!((o = n.subRows) != null && o.length)) return !1;
  let c = !0, f = !1;
  return n.subRows.forEach((p) => {
    if (!(f && !c) && (p.getCanSelect() && (Dp(p, l) ? f = !0 : c = !1), p.subRows && p.subRows.length)) {
      const g = Qf(p, l);
      g === "all" ? f = !0 : (g === "some" && (f = !0), c = !1);
    }
  }), c ? "all" : f ? "some" : !1;
}
const Kf = /([0-9]+)/gm, cR = (n, l, r) => mb(ol(n.getValue(r)).toLowerCase(), ol(l.getValue(r)).toLowerCase()), uR = (n, l, r) => mb(ol(n.getValue(r)), ol(l.getValue(r))), dR = (n, l, r) => Tp(ol(n.getValue(r)).toLowerCase(), ol(l.getValue(r)).toLowerCase()), fR = (n, l, r) => Tp(ol(n.getValue(r)), ol(l.getValue(r))), pR = (n, l, r) => {
  const o = n.getValue(r), c = l.getValue(r);
  return o > c ? 1 : o < c ? -1 : 0;
}, gR = (n, l, r) => Tp(n.getValue(r), l.getValue(r));
function Tp(n, l) {
  return n === l ? 0 : n > l ? 1 : -1;
}
function ol(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function mb(n, l) {
  const r = n.split(Kf).filter(Boolean), o = l.split(Kf).filter(Boolean);
  for (; r.length && o.length; ) {
    const c = r.shift(), f = o.shift(), p = parseInt(c, 10), g = parseInt(f, 10), m = [p, g].sort();
    if (isNaN(m[0])) {
      if (c > f)
        return 1;
      if (f > c)
        return -1;
      continue;
    }
    if (isNaN(m[1]))
      return isNaN(p) ? -1 : 1;
    if (p > g)
      return 1;
    if (g > p)
      return -1;
  }
  return r.length - o.length;
}
const Wr = {
  alphanumeric: cR,
  alphanumericCaseSensitive: uR,
  text: dR,
  textCaseSensitive: fR,
  datetime: pR,
  basic: gR
}, mR = {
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
      for (const c of r) {
        const f = c == null ? void 0 : c.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return Wr.datetime;
        if (typeof f == "string" && (o = !0, f.split(Kf).length > 1))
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
      const c = n.getNextSortingOrder(), f = typeof r < "u" && r !== null;
      l.setSorting((p) => {
        const g = p == null ? void 0 : p.find((_) => _.id === n.id), m = p == null ? void 0 : p.findIndex((_) => _.id === n.id);
        let v = [], S, x = f ? r : c === "desc";
        if (p != null && p.length && n.getCanMultiSort() && o ? g ? S = "toggle" : S = "add" : p != null && p.length && m !== p.length - 1 ? S = "replace" : g ? S = "toggle" : S = "replace", S === "toggle" && (f || c || (S = "remove")), S === "add") {
          var b;
          v = [...p, {
            id: n.id,
            desc: x
          }], v.splice(0, v.length - ((b = l.options.maxMultiSortColCount) != null ? b : Number.MAX_SAFE_INTEGER));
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
      var o, c;
      const f = n.getFirstSortDir(), p = n.getIsSorted();
      return p ? p !== f && ((o = l.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(r && (c = l.options.enableMultiRemove) != null) || c) ? !1 : p === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var r, o;
      return ((r = n.columnDef.enableSorting) != null ? r : !0) && ((o = l.options.enableSorting) != null ? o : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var r, o;
      return (r = (o = n.columnDef.enableMultiSort) != null ? o : l.options.enableMultiSort) != null ? r : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var r;
      const o = (r = l.getState().sorting) == null ? void 0 : r.find((c) => c.id === n.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var r, o;
      return (r = (o = l.getState().sorting) == null ? void 0 : o.findIndex((c) => c.id === n.id)) != null ? r : -1;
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
}, hR = [
  BC,
  nR,
  ZC,
  JC,
  PC,
  LC,
  iR,
  //depends on ColumnFaceting
  lR,
  //depends on ColumnFiltering
  mR,
  QC,
  //depends on RowSorting
  aR,
  rR,
  oR,
  sR,
  eR
];
function vR(n) {
  var l, r;
  const o = [...hR, ...(l = n._features) != null ? l : []];
  let c = {
    _features: o
  };
  const f = c._features.reduce((b, _) => Object.assign(b, _.getDefaultOptions == null ? void 0 : _.getDefaultOptions(c)), {}), p = (b) => c.options.mergeOptions ? c.options.mergeOptions(f, b) : {
    ...f,
    ...b
  };
  let m = {
    ...{},
    ...(r = n.initialState) != null ? r : {}
  };
  c._features.forEach((b) => {
    var _;
    m = (_ = b.getInitialState == null ? void 0 : b.getInitialState(m)) != null ? _ : m;
  });
  const v = [];
  let S = !1;
  const x = {
    _features: o,
    options: {
      ...f,
      ...n
    },
    initialState: m,
    _queue: (b) => {
      v.push(b), S || (S = !0, Promise.resolve().then(() => {
        for (; v.length; )
          v.shift()();
        S = !1;
      }).catch((_) => setTimeout(() => {
        throw _;
      })));
    },
    reset: () => {
      c.setState(c.initialState);
    },
    setOptions: (b) => {
      const _ = ll(b, c.options);
      c.options = p(_);
    },
    getState: () => c.options.state,
    setState: (b) => {
      c.options.onStateChange == null || c.options.onStateChange(b);
    },
    _getRowId: (b, _, E) => {
      var C;
      return (C = c.options.getRowId == null ? void 0 : c.options.getRowId(b, _, E)) != null ? C : `${E ? [E.id, _].join(".") : _}`;
    },
    getCoreRowModel: () => (c._getCoreRowModel || (c._getCoreRowModel = c.options.getCoreRowModel(c)), c._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => c.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (b, _) => {
      let E = (_ ? c.getPrePaginationRowModel() : c.getRowModel()).rowsById[b];
      if (!E && (E = c.getCoreRowModel().rowsById[b], !E))
        throw new Error();
      return E;
    },
    _getDefaultColumnDef: be(() => [c.options.defaultColumn], (b) => {
      var _;
      return b = (_ = b) != null ? _ : {}, {
        header: (E) => {
          const C = E.header.column.columnDef;
          return C.accessorKey ? C.accessorKey : C.accessorFn ? C.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (E) => {
          var C, R;
          return (C = (R = E.renderValue()) == null || R.toString == null ? void 0 : R.toString()) != null ? C : null;
        },
        ...c._features.reduce((E, C) => Object.assign(E, C.getDefaultColumnDef == null ? void 0 : C.getDefaultColumnDef()), {}),
        ...b
      };
    }, Se(n, "debugColumns")),
    _getColumnDefs: () => c.options.columns,
    getAllColumns: be(() => [c._getColumnDefs()], (b) => {
      const _ = function(E, C, R) {
        return R === void 0 && (R = 0), E.map((j) => {
          const A = IC(c, j, R, C), D = j;
          return A.columns = D.columns ? _(D.columns, A, R + 1) : [], A;
        });
      };
      return _(b);
    }, Se(n, "debugColumns")),
    getAllFlatColumns: be(() => [c.getAllColumns()], (b) => b.flatMap((_) => _.getFlatColumns()), Se(n, "debugColumns")),
    _getAllFlatColumnsById: be(() => [c.getAllFlatColumns()], (b) => b.reduce((_, E) => (_[E.id] = E, _), {}), Se(n, "debugColumns")),
    getAllLeafColumns: be(() => [c.getAllColumns(), c._getOrderColumnsFn()], (b, _) => {
      let E = b.flatMap((C) => C.getLeafColumns());
      return _(E);
    }, Se(n, "debugColumns")),
    getColumn: (b) => c._getAllFlatColumnsById()[b]
  };
  Object.assign(c, x);
  for (let b = 0; b < c._features.length; b++) {
    const _ = c._features[b];
    _ == null || _.createTable == null || _.createTable(c);
  }
  return c;
}
function Za() {
  return (n) => be(() => [n.options.data], (l) => {
    const r = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(c, f, p) {
      f === void 0 && (f = 0);
      const g = [];
      for (let v = 0; v < c.length; v++) {
        const S = HC(n, n._getRowId(c[v], v, p), c[v], v, f, void 0, p == null ? void 0 : p.id);
        if (r.flatRows.push(S), r.rowsById[S.id] = S, g.push(S), n.options.getSubRows) {
          var m;
          S.originalSubRows = n.options.getSubRows(c[v], v), (m = S.originalSubRows) != null && m.length && (S.subRows = o(S.originalSubRows, f + 1, S));
        }
      }
      return g;
    };
    return r.rows = o(l), r;
  }, Se(n.options, "debugTable", "getRowModel", () => n._autoResetPageIndex()));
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
function Cn(n, l) {
  return n ? xR(n) ? /* @__PURE__ */ y.createElement(n, l) : n : null;
}
function xR(n) {
  return yR(n) || typeof n == "function" || bR(n);
}
function yR(n) {
  return typeof n == "function" && (() => {
    const l = Object.getPrototypeOf(n);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function bR(n) {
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
  }, [r] = y.useState(() => ({
    current: vR(l)
  })), [o, c] = y.useState(() => r.current.initialState);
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
      c(p), n.onStateChange == null || n.onStateChange(p);
    }
  })), r.current;
}
var SR = Object.defineProperty, Ap = (n, l) => SR(n, "name", { value: l, configurable: !0 });
function Zf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
Ap(Zf, "setRef");
function hb(...n) {
  return (l) => {
    let r = !1;
    const o = n.map((c) => {
      const f = Zf(c, l);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let c = 0; c < o.length; c++) {
          const f = o[c];
          typeof f == "function" ? f() : Zf(n[c], null);
        }
      };
  };
}
Ap(hb, "composeRefs");
function nt(...n) {
  return y.useCallback(hb(...n), n);
}
Ap(nt, "useComposedRefs");
var _R = Object.defineProperty, _n = (n, l) => _R(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function wR(n, l) {
  const r = y.createContext(l);
  r.displayName = n + "Context";
  const o = /* @__PURE__ */ _n((f) => {
    const { children: p, ...g } = f, m = y.useMemo(() => g, Object.values(g));
    return /* @__PURE__ */ d.jsx(r.Provider, { value: m, children: p });
  }, "Provider");
  o.displayName = n + "Provider";
  function c(f, p = {}) {
    const { optional: g = !1 } = p, m = y.useContext(r);
    if (m) return m;
    if (l !== void 0) return l;
    if (!g)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return _n(c, "useContext"), [o, c];
}
_n(wR, "createContext");
// @__NO_SIDE_EFFECTS__
function $l(n, l = []) {
  let r = [];
  function o(f, p) {
    const g = y.createContext(p);
    g.displayName = f + "Context";
    const m = r.length;
    r = [...r, p];
    const v = /* @__PURE__ */ _n((x) => {
      var j;
      const { scope: b, children: _, ...E } = x, C = ((j = b == null ? void 0 : b[n]) == null ? void 0 : j[m]) || g, R = y.useMemo(() => E, Object.values(E));
      return /* @__PURE__ */ d.jsx(C.Provider, { value: R, children: _ });
    }, "Provider");
    v.displayName = f + "Provider";
    function S(x, b, _ = {}) {
      var j;
      const { optional: E = !1 } = _, C = ((j = b == null ? void 0 : b[n]) == null ? void 0 : j[m]) || g, R = y.useContext(C);
      if (R) return R;
      if (p !== void 0) return p;
      if (!E)
        throw new Error(`\`${x}\` must be used within \`${f}\``);
    }
    return _n(S, "useContext"), [v, S];
  }
  _n(o, "createContext");
  const c = /* @__PURE__ */ _n(() => {
    const f = r.map((p) => y.createContext(p));
    return /* @__PURE__ */ _n(function(g) {
      const m = (g == null ? void 0 : g[n]) || f;
      return y.useMemo(
        () => ({ [`__scope${n}`]: { ...g, [n]: m } }),
        [g, m]
      );
    }, "useScope");
  }, "createScope");
  return c.scopeName = n, [o, vb(c, ...l)];
}
_n($l, "createContextScope");
function vb(...n) {
  const l = n[0];
  if (n.length === 1) return l;
  const r = /* @__PURE__ */ _n(() => {
    const o = n.map((c) => ({
      useScope: c(),
      scopeName: c.scopeName
    }));
    return /* @__PURE__ */ _n(function(f) {
      const p = o.reduce((g, { useScope: m, scopeName: v }) => {
        const x = m(f)[`__scope${v}`];
        return { ...g, ...x };
      }, {});
      return y.useMemo(() => ({ [`__scope${l.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = l.scopeName, r;
}
_n(vb, "composeContextScopes");
var xb = !!(typeof window < "u" && window.document && window.document.createElement), CR = Object.defineProperty, Wa = (n, l) => CR(n, "name", { value: l, configurable: !0 });
function Je(n, l, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ Wa(function(c) {
    if (n == null || n(c), r === !1 || !c || !c.defaultPrevented)
      return l == null ? void 0 : l(c);
  }, "handleEvent");
}
Wa(Je, "composeEventHandlers");
function RR(n) {
  var l;
  if (!xb)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = n == null ? void 0 : n.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
Wa(RR, "getOwnerWindow");
function Jf(n) {
  if (!xb)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
Wa(Jf, "getOwnerDocument");
function yb(n, l = !1) {
  const { activeElement: r } = Jf(n);
  if (!(r != null && r.nodeName))
    return null;
  if (bb(r) && r.contentDocument)
    return yb(r.contentDocument.body, l);
  if (l) {
    const o = r.getAttribute("aria-activedescendant");
    if (o) {
      const c = Jf(r).getElementById(o);
      if (c)
        return c;
    }
  }
  return r;
}
Wa(yb, "getActiveElement");
function bb(n) {
  return n.tagName === "IFRAME";
}
Wa(bb, "isFrame");
var ct = globalThis != null && globalThis.document ? y.useLayoutEffect : () => {
}, ER = Object.defineProperty, jR = (n, l) => ER(n, "name", { value: l, configurable: !0 }), $x = pl[" useEffectEvent ".trim().toString()], Yx = pl[" useInsertionEffect ".trim().toString()];
function Sb(n) {
  if (typeof $x == "function")
    return $x(n);
  const l = y.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Yx == "function" ? Yx(() => {
    l.current = n;
  }) : ct(() => {
    l.current = n;
  }), y.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
jR(Sb, "useEffectEvent");
var DR = Object.defineProperty, fo = (n, l) => DR(n, "name", { value: l, configurable: !0 }), TR = pl[" useInsertionEffect ".trim().toString()] || ct;
function io({
  prop: n,
  defaultProp: l,
  onChange: r = /* @__PURE__ */ fo(() => {
  }, "onChange"),
  caller: o
}) {
  const [c, f, p] = _b({
    defaultProp: l,
    onChange: r
  }), g = n !== void 0, m = g ? n : c, v = y.useCallback(
    (S) => {
      var x;
      if (g) {
        const b = wb(S) ? S(n) : S;
        b !== n && ((x = p.current) == null || x.call(p, b));
      } else
        f(S);
    },
    [g, n, f, p]
  );
  return [m, v];
}
fo(io, "useControllableState");
function _b({
  defaultProp: n,
  onChange: l
}) {
  const [r, o] = y.useState(n), c = y.useRef(r), f = y.useRef(l);
  return TR(() => {
    f.current = l;
  }, [l]), y.useEffect(() => {
    var p;
    c.current !== r && ((p = f.current) == null || p.call(f, r), c.current = r);
  }, [r, c]), [r, o, f];
}
fo(_b, "useUncontrolledState");
function wb(n) {
  return typeof n == "function";
}
fo(wb, "isFunction");
var Xx = Symbol("RADIX:SYNC_STATE");
function AR(n, l, r, o) {
  const { prop: c, defaultProp: f, onChange: p, caller: g } = l, m = c !== void 0, v = Sb(p), S = [{ ...r, state: f }];
  o && S.push(o);
  const [x, b] = y.useReducer(
    (R, j) => {
      if (j.type === Xx)
        return { ...R, state: j.state };
      const A = n(R, j);
      return m && !Object.is(A.state, R.state) && v(A.state), A;
    },
    ...S
  ), _ = x.state, E = y.useRef(_);
  y.useEffect(() => {
    E.current !== _ && (E.current = _, m || v(_));
  }, [_, E, m]);
  const C = y.useMemo(() => c !== void 0 ? { ...x, state: c } : x, [x, c]);
  return y.useEffect(() => {
    m && !Object.is(c, x.state) && b({ type: Xx, state: c });
  }, [c, x.state, m]), [C, b];
}
fo(AR, "useControllableStateReducer");
var OR = Object.defineProperty, Op = (n, l) => OR(n, "name", { value: l, configurable: !0 }), Tf = !1;
function Cb() {
  const [n, l] = y.useState(Tf);
  return y.useEffect(() => {
    Tf || (Tf = !0, l(!0));
  }, []), n;
}
Op(Cb, "useIsHydrated");
var Rb = pl[" useSyncExternalStore ".trim().toString()];
function Eb() {
  return () => {
  };
}
Op(Eb, "subscribe");
function jb() {
  return Rb(
    Eb,
    () => !0,
    () => !1
  );
}
Op(jb, "useIsHydratedModern");
var NR = typeof Rb == "function" ? jb : Cb, MR = Object.defineProperty, zR = (n, l) => MR(n, "name", { value: l, configurable: !0 });
function Np(n) {
  const [l, r] = y.useState(void 0);
  return ct(() => {
    if (n) {
      r({ width: n.offsetWidth, height: n.offsetHeight });
      let o = 0;
      const c = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const p = f[0];
        window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
          let g, m;
          if ("borderBoxSize" in p) {
            const v = p.borderBoxSize, S = Array.isArray(v) ? v[0] : v;
            g = S.inlineSize, m = S.blockSize;
          } else
            g = n.offsetWidth, m = n.offsetHeight;
          r({ width: g, height: m });
        });
      });
      return c.observe(n, { box: "border-box" }), () => {
        window.cancelAnimationFrame(o), c.unobserve(n);
      };
    } else
      r(void 0);
  }, [n]), l;
}
zR(Np, "useSize");
var IR = Object.defineProperty, wi = (n, l) => IR(n, "name", { value: l, configurable: !0 });
function Db(n, l) {
  return y.useReducer((r, o) => l[r][o] ?? r, n);
}
wi(Db, "useStateMachine");
var po = /* @__PURE__ */ wi((n) => {
  const { present: l, children: r } = n, o = Tb(l), c = typeof r == "function" ? r({ present: o.isPresent }) : y.Children.only(r), f = Ab(o.ref, Ob(c));
  return typeof r == "function" || o.isPresent ? y.cloneElement(c, { ref: f }) : null;
}, "Presence");
function Tb(n) {
  const [l, r] = y.useState(), o = y.useRef(null), c = y.useRef(n), f = y.useRef("none"), p = y.useRef(void 0), g = n ? "mounted" : "unmounted", [m, v] = Db(g, {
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
  return y.useEffect(() => {
    m === "mounted" ? (f.current = p.current ?? Ua(o.current), p.current = void 0) : f.current = "none";
  }, [m]), ct(() => {
    const S = o.current, x = c.current;
    if (x !== n) {
      const _ = f.current, E = Ua(S);
      n ? (p.current = E, v("MOUNT")) : E === "none" || (S == null ? void 0 : S.display) === "none" ? v("UNMOUNT") : v(x && _ !== E ? "ANIMATION_OUT" : "UNMOUNT"), c.current = n;
    }
  }, [n, v]), ct(() => {
    if (l) {
      let S;
      const x = l.ownerDocument.defaultView ?? window, b = /* @__PURE__ */ wi((E) => {
        const R = Ua(o.current).includes(CSS.escape(E.animationName));
        if (E.target === l && R && (v("ANIMATION_END"), !c.current)) {
          const j = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", S = x.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = j);
          });
        }
      }, "handleAnimationEnd"), _ = /* @__PURE__ */ wi((E) => {
        E.target === l && (f.current = Ua(o.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", _), l.addEventListener("animationcancel", b), l.addEventListener("animationend", b), () => {
        x.clearTimeout(S), l.removeEventListener("animationstart", _), l.removeEventListener("animationcancel", b), l.removeEventListener("animationend", b);
      };
    } else
      v("ANIMATION_END");
  }, [l, v]), {
    isPresent: ["mounted", "unmountSuspended"].includes(m),
    ref: y.useCallback((S) => {
      if (S) {
        const x = getComputedStyle(S);
        o.current = x, p.current = Ua(x);
      } else
        o.current = null;
      r(S);
    }, [])
  };
}
wi(Tb, "usePresence");
function Wf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
wi(Wf, "setRef");
function Ab(...n) {
  const l = y.useRef(n);
  return l.current = n, y.useCallback((r) => {
    const o = l.current;
    let c = !1;
    const f = o.map((p) => {
      const g = Wf(p, r);
      return !c && typeof g == "function" && (c = !0), g;
    });
    if (c)
      return () => {
        for (let p = 0; p < f.length; p++) {
          const g = f[p];
          typeof g == "function" ? g() : Wf(o[p], null);
        }
      };
  }, []);
}
wi(Ab, "useStableComposedRefs");
function Ua(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
wi(Ua, "getAnimationName");
function Ob(n) {
  var o, c;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (c = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : c.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
wi(Ob, "getElementRef");
var Yl = My(), BR = Object.defineProperty, Nb = (n, l) => BR(n, "name", { value: l, configurable: !0 });
function HR(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
Nb(HR, "isFunction");
function Mb(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
Nb(Mb, "isPromiseLike");
var PR = Object.defineProperty, zb = (n, l) => PR(n, "name", { value: l, configurable: !0 }), Qx = pl[" use ".trim().toString()], LR = Symbol.for("react.lazy");
function Mp(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === LR && "_payload" in n && Mb(n._payload);
}
zb(Mp, "isLazyComponent");
function Ib(n) {
  let l = n;
  for (; Mp(l) && typeof Qx == "function"; )
    l = Qx(l._payload);
  return l;
}
zb(Ib, "useUnwrappedLazy");
var kR = Object.defineProperty, Wn = (n, l) => kR(n, "name", { value: l, configurable: !0 }), Kx = pl[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function sl(n) {
  const l = y.forwardRef((r, o) => {
    let { children: c, ...f } = r, p = null, g = !1;
    const m = [];
    c = Ib(c), y.Children.forEach(c, (b) => {
      var _;
      if (Lb(b)) {
        g = !0;
        const E = b;
        let C = "child" in E.props ? E.props.child : E.props.children;
        for (; Mp(C) && typeof Kx == "function"; )
          C = Kx(C._payload);
        p = VR(E, C), m.push((_ = p == null ? void 0 : p.props) == null ? void 0 : _.children);
      } else
        m.push(b);
    }), p ? p = y.cloneElement(p, void 0, m) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !g && y.Children.count(c) === 1 && y.isValidElement(c) && (p = c)
    );
    const v = p ? Pb(p) : void 0, S = nt(o, v);
    if (!p) {
      if (c || c === 0)
        throw new Error(
          g ? GR(n) : FR(n)
        );
      return c;
    }
    const x = Hb(f, p.props ?? {});
    return p.type !== y.Fragment && (x.ref = o ? S : v), y.cloneElement(p, x);
  });
  return l.displayName = `${n}.Slot`, l;
}
Wn(sl, "createSlot");
var Bb = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function UR(n) {
  const l = /* @__PURE__ */ Wn((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return l.displayName = `${n}.Slottable`, l.__radixId = Bb, l;
}
Wn(UR, "createSlottable");
var VR = /* @__PURE__ */ Wn((n, l) => "child" in n.props ? y.isValidElement(l) ? y.cloneElement(l, void 0, n.props.children(l.props.children)) : null : y.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function Hb(n, l) {
  const r = { ...l };
  for (const o in l) {
    const c = n[o], f = l[o];
    /^on[A-Z]/.test(o) ? c && f ? r[o] = (...g) => {
      const m = f(...g);
      return c(...g), m;
    } : c && (r[o] = c) : o === "style" ? r[o] = { ...c, ...f } : o === "className" ? r[o] = [c, f].filter(Boolean).join(" ") : o === "aria-describedby" && (r[o] = kb(f, c));
  }
  return { ...n, ...r };
}
Wn(Hb, "mergeProps");
function Pb(n) {
  var o, c;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (c = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : c.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
Wn(Pb, "getElementRef");
function Lb(n) {
  return y.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === Bb;
}
Wn(Lb, "isSlottable");
function kb(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Wn(kb, "concatAriaDescribedby");
var FR = /* @__PURE__ */ Wn((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), GR = /* @__PURE__ */ Wn((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), qR = Object.defineProperty, $R = (n, l) => qR(n, "name", { value: l, configurable: !0 }), YR = [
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
], ut = YR.reduce((n, l) => {
  const r = /* @__PURE__ */ sl(`Primitive.${l}`), o = y.forwardRef((c, f) => {
    const { asChild: p, ...g } = c, m = p ? r : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ d.jsx(m, { ...g, ref: f });
  });
  return o.displayName = `Primitive.${l}`, { ...n, [l]: o };
}, {});
function Ub(n, l) {
  n && Yl.flushSync(() => n.dispatchEvent(l));
}
$R(Ub, "dispatchDiscreteCustomEvent");
var XR = Object.defineProperty, Ci = (n, l) => XR(n, "name", { value: l, configurable: !0 }), zp = "Checkbox", [QR, J2] = /* @__PURE__ */ $l(zp), [KR, Ip] = QR(zp);
function Vb(n) {
  const {
    __scopeCheckbox: l,
    checked: r,
    children: o,
    defaultChecked: c,
    disabled: f,
    form: p,
    name: g,
    onCheckedChange: m,
    required: v,
    value: S = "on",
    // @ts-expect-error
    internal_do_not_use_render: x
  } = n, [b, _] = io({
    prop: r,
    defaultProp: c ?? !1,
    onChange: m,
    caller: zp
  }), [E, C] = y.useState(null), [R, j] = y.useState(null), [A, D] = y.useState(null), N = NR(), z = E ? !!p || !!E.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !N
  ), B = {
    checked: b,
    disabled: f,
    setChecked: _,
    control: E,
    setControl: C,
    name: g,
    form: p,
    value: S,
    userClick: A,
    onUserClick: D,
    required: v,
    defaultChecked: wn(c) ? !1 : c,
    isFormControl: z,
    bubbleInput: R,
    setBubbleInput: j
  };
  return /* @__PURE__ */ d.jsx(
    KR,
    {
      scope: l,
      ...B,
      children: Fb(x) ? x(B) : o
    }
  );
}
Ci(Vb, "CheckboxProvider");
var ZR = "CheckboxTrigger", JR = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ci(function({ __scopeCheckbox: l, onKeyDown: r, onClick: o, ...c }, f) {
    const {
      control: p,
      value: g,
      disabled: m,
      checked: v,
      required: S,
      setControl: x,
      setChecked: b,
      onUserClick: _,
      isFormControl: E,
      bubbleInput: C
    } = Ip(ZR, l), R = nt(f, x), j = y.useRef(v);
    return y.useEffect(() => {
      const A = p == null ? void 0 : p.form;
      if (A) {
        const D = /* @__PURE__ */ Ci(() => b(j.current), "reset");
        return A.addEventListener("reset", D), () => A.removeEventListener("reset", D);
      }
    }, [p, b]), /* @__PURE__ */ d.jsx(
      ut.button,
      {
        type: "button",
        role: "checkbox",
        "aria-checked": wn(v) ? "mixed" : v,
        "aria-required": S,
        "data-state": Bp(v),
        "data-disabled": m ? "" : void 0,
        disabled: m,
        value: g,
        ...c,
        ref: R,
        onKeyDown: Je(r, (A) => {
          A.key === "Enter" && A.preventDefault();
        }),
        onClick: Je(o, (A) => {
          const D = A.isPropagationStopped();
          _({
            requestedChecked: wn(v) ? !0 : !v,
            hasConsumerStoppedPropagation: D
          }), b((N) => wn(N) ? !0 : !N), C && E && (D || A.stopPropagation());
        })
      }
    );
  }, "CheckboxTrigger")
), WR = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function(l, r) {
    const {
      __scopeCheckbox: o,
      name: c,
      checked: f,
      defaultChecked: p,
      required: g,
      disabled: m,
      value: v,
      onCheckedChange: S,
      form: x,
      ...b
    } = l;
    return /* @__PURE__ */ d.jsx(
      Vb,
      {
        __scopeCheckbox: o,
        checked: f,
        defaultChecked: p,
        disabled: m,
        required: g,
        onCheckedChange: S,
        name: c,
        form: x,
        value: v,
        internal_do_not_use_render: ({ isFormControl: _ }) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
          /* @__PURE__ */ d.jsx(
            JR,
            {
              ...b,
              ref: r,
              __scopeCheckbox: o
            }
          ),
          _ && /* @__PURE__ */ d.jsx(
            iE,
            {
              __scopeCheckbox: o
            }
          )
        ] })
      }
    );
  }, "Checkbox")
), eE = "CheckboxIndicator", tE = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function(l, r) {
    const { __scopeCheckbox: o, forceMount: c, ...f } = l, p = Ip(eE, o);
    return /* @__PURE__ */ d.jsx(
      po,
      {
        present: c || wn(p.checked) || p.checked === !0,
        children: /* @__PURE__ */ d.jsx(
          ut.span,
          {
            "data-state": Bp(p.checked),
            "data-disabled": p.disabled ? "" : void 0,
            ...f,
            ref: r,
            style: { pointerEvents: "none", ...l.style }
          }
        )
      }
    );
  }, "CheckboxIndicator")
), nE = "CheckboxBubbleInput", iE = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ci(function({ __scopeCheckbox: l, onClick: r, ...o }, c) {
    const {
      control: f,
      userClick: p,
      checked: g,
      defaultChecked: m,
      required: v,
      disabled: S,
      name: x,
      value: b,
      form: _,
      bubbleInput: E,
      setBubbleInput: C
    } = Ip(nE, l), R = nt(c, C), j = Np(f), A = y.useRef(!1), D = y.useRef(g), N = y.useRef(p), z = y.useRef(null);
    y.useEffect(() => {
      const L = E;
      if (!L) return;
      const G = window.HTMLInputElement.prototype, Q = Object.getOwnPropertyDescriptor(
        G,
        "checked"
      ).set;
      if (!Q) return;
      const J = D.current !== g;
      D.current = g;
      const le = p !== null && p !== N.current;
      if (N.current = p, le)
        z.current = J ? null : p, J && (L.indeterminate = wn(g), Q.call(L, wn(g) ? !1 : g)), L.dispatchEvent(
          new Event("click", { bubbles: !p.hasConsumerStoppedPropagation })
        );
      else if (J) {
        const fe = z.current;
        z.current = null;
        const he = (fe == null ? void 0 : fe.requestedChecked) === g;
        A.current = !0, L.indeterminate = wn(g), Q.call(L, wn(g) ? !1 : g), L.dispatchEvent(
          new Event("click", {
            bubbles: !(he && fe.hasConsumerStoppedPropagation)
          })
        ), A.current = !1;
      }
    }, [E, g, p]);
    const B = y.useRef(wn(g) ? !1 : g);
    return /* @__PURE__ */ d.jsx(
      ut.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: m ?? B.current,
        required: v,
        disabled: S,
        name: x,
        value: b,
        form: _,
        ...o,
        tabIndex: -1,
        ref: R,
        onClick: Je(r, (L) => {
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
function Fb(n) {
  return typeof n == "function";
}
Ci(Fb, "isFunction");
function wn(n) {
  return n === "indeterminate";
}
Ci(wn, "isIndeterminate");
function Bp(n) {
  return wn(n) ? "indeterminate" : n ? "checked" : "unchecked";
}
Ci(Bp, "getState");
var lE = Object.defineProperty, aE = (n, l) => lE(n, "name", { value: l, configurable: !0 }), rE = pl[" useId ".trim().toString()] || (() => {
}), oE = 0;
function qa(n) {
  const [l, r] = y.useState(rE());
  return ct(() => {
    n || r((o) => o ?? String(oE++));
  }, [n]), n || (l ? `radix-${l}` : "");
}
aE(qa, "useId");
var sE = Object.defineProperty, cE = (n, l) => sE(n, "name", { value: l, configurable: !0 }), Zx = pl[" useInsertionEffect ".trim().toString()];
function Kn(n) {
  const l = y.useRef(n);
  return typeof Zx == "function" ? Zx(() => {
    l.current = n;
  }) : ct(() => {
    l.current = n;
  }), y.useMemo(() => ((...r) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...r);
  }), []);
}
cE(Kn, "useCallbackRef");
var uE = Object.defineProperty, vt = (n, l) => uE(n, "name", { value: l, configurable: !0 }), ep = "dismissableLayer.update", dE = "dismissableLayer.pointerDownOutside", fE = "dismissableLayer.focusOutside", Jx, Gb = y.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), qb = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ vt(function(l, r) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: c = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: p,
      onFocusOutside: g,
      onInteractOutside: m,
      onDismiss: v,
      ...S
    } = l, x = y.useContext(Gb), [b, _] = y.useState(null), E = (b == null ? void 0 : b.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, C] = y.useState({}), R = nt(r, _), j = Array.from(x.layers), [A] = [
      ...x.layersWithOutsidePointerEventsDisabled
    ].slice(-1), D = A ? j.indexOf(A) : -1, N = b ? j.indexOf(b) : -1, z = x.layersWithOutsidePointerEventsDisabled.size > 0 || o, B = N >= D, L = y.useRef(!1), G = Yb(
      (le) => {
        p == null || p(le), m == null || m(le), le.defaultPrevented || v == null || v();
      },
      {
        ownerDocument: E,
        deferPointerDownOutside: c,
        isDeferredPointerDownOutsideRef: L,
        dismissableSurfaces: x.dismissableSurfaces,
        shouldHandlePointerDownOutside: y.useCallback(
          (le) => {
            if (!(le instanceof Node))
              return !1;
            const fe = [...x.branches].some(
              (he) => he.contains(le)
            );
            return B && !fe;
          },
          [x.branches, B]
        )
      }
    ), k = Xb((le) => {
      if (c && L.current)
        return;
      const fe = le.target;
      [...x.branches].some((me) => me.contains(fe)) || (g == null || g(le), m == null || m(le), le.defaultPrevented || v == null || v());
    }, E), Q = b ? N === j.length - 1 : !1, J = Kn((le) => {
      le.key === "Escape" && (le.isComposing || le.keyCode === 229 || (f == null || f(le), !le.defaultPrevented && v && (le.preventDefault(), v())));
    });
    return y.useEffect(() => {
      if (Q)
        return E.addEventListener("keydown", J, { capture: !0 }), () => E.removeEventListener("keydown", J, { capture: !0 });
    }, [E, Q, J]), y.useEffect(() => {
      if (b)
        return o && (x.layersWithOutsidePointerEventsDisabled.size === 0 && (Jx = E.body.style.pointerEvents, E.body.style.pointerEvents = "none"), x.layersWithOutsidePointerEventsDisabled.add(b)), x.layers.add(b), tp(), () => {
          o && (x.layersWithOutsidePointerEventsDisabled.delete(b), x.layersWithOutsidePointerEventsDisabled.size === 0 && (E.body.style.pointerEvents = Jx));
        };
    }, [b, E, o, x]), y.useEffect(() => () => {
      b && (x.layers.delete(b), x.layersWithOutsidePointerEventsDisabled.delete(b), tp());
    }, [b, x]), y.useEffect(() => {
      const le = /* @__PURE__ */ vt(() => C({}), "handleUpdate");
      return document.addEventListener(ep, le), () => document.removeEventListener(ep, le);
    }, []), /* @__PURE__ */ d.jsx(
      ut.div,
      {
        ...S,
        ref: R,
        style: {
          pointerEvents: z ? B ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: Je(l.onFocusCapture, k.onFocusCapture),
        onBlurCapture: Je(l.onBlurCapture, k.onBlurCapture),
        onPointerDownCapture: Je(
          l.onPointerDownCapture,
          G.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), Wx = /* @__PURE__ */ vt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function $b() {
  const n = y.useContext(Gb), [l, r] = y.useState(null);
  return y.useEffect(() => {
    if (l)
      return n.dismissableSurfaces.add(l), l.addEventListener("click", Wx), () => {
        n.dismissableSurfaces.delete(l), l.removeEventListener("click", Wx);
      };
  }, [l, n.dismissableSurfaces]), r;
}
vt($b, "useDismissableLayerSurface");
var pE = /* @__PURE__ */ vt(() => !0, "IS_TRUE");
function Yb(n, l) {
  const {
    ownerDocument: r = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: c,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: p = pE
  } = l, g = Kn(n), m = y.useRef(!1), v = y.useRef(!1), S = y.useRef(/* @__PURE__ */ new Map()), x = y.useRef((b) => {
  });
  return y.useEffect(() => {
    let b = !0;
    const _ = /* @__PURE__ */ new Set();
    function E() {
      v.current = !1, c.current = !1, S.current.clear();
    }
    vt(E, "resetOutsideInteraction");
    function C() {
      return Array.from(S.current.values()).some(Boolean);
    }
    vt(C, "isOutsideInteractionIntercepted");
    function R(z) {
      if (!v.current)
        return;
      const B = z.target;
      if (B instanceof Node && [...f].some((G) => G.contains(B)) || S.current.set(z.type, !0), z.type === "click") {
        const G = window.setTimeout(() => {
          _.delete(G), v.current && x.current(z);
        }, 0);
        _.add(G);
      }
    }
    vt(R, "handleInteractionCapture");
    function j(z) {
      v.current && S.current.set(z.type, !1);
    }
    vt(j, "handleInteractionBubble");
    const A = /* @__PURE__ */ vt((z) => {
      if (z.target && !m.current) {
        let B = function() {
          r.removeEventListener("click", x.current);
          const G = C();
          E(), G || Hp(
            dE,
            g,
            L,
            { discrete: !0 }
          );
        };
        if (vt(B, "handleAndDispatchPointerDownOutsideEvent"), !p(z.target)) {
          r.removeEventListener("click", x.current), E(), m.current = !1;
          return;
        }
        const L = { originalEvent: z };
        v.current = !0, c.current = o && z.button === 0, S.current.clear(), !o || z.button !== 0 ? B() : (r.removeEventListener("click", x.current), x.current = (G) => {
          if (G.isTrusted) {
            B();
            return;
          }
          queueMicrotask(() => {
            b && v.current && B();
          });
        }, r.addEventListener("click", x.current, { once: !0 }));
      } else
        r.removeEventListener("click", x.current), E();
      m.current = !1;
    }, "handlePointerDown"), D = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const z of D)
      r.addEventListener(z, R, !0), r.addEventListener(z, j);
    const N = window.setTimeout(() => {
      _.delete(N), r.addEventListener("pointerdown", A);
    }, 0);
    return _.add(N), () => {
      b = !1, E();
      for (const z of _)
        window.clearTimeout(z);
      r.removeEventListener("pointerdown", A), r.removeEventListener("click", x.current);
      for (const z of D)
        r.removeEventListener(z, R, !0), r.removeEventListener(z, j);
    };
  }, [
    r,
    g,
    o,
    c,
    f,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ vt(() => m.current = !0, "onPointerDownCapture")
  };
}
vt(Yb, "usePointerDownOutside");
function Xb(n, l = globalThis == null ? void 0 : globalThis.document) {
  const r = Kn(n), o = y.useRef(!1);
  return y.useEffect(() => {
    const c = /* @__PURE__ */ vt((f) => {
      f.target && !o.current && Hp(fE, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", c), () => l.removeEventListener("focusin", c);
  }, [l, r]), {
    onFocusCapture: /* @__PURE__ */ vt(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ vt(() => o.current = !1, "onBlurCapture")
  };
}
vt(Xb, "useFocusOutside");
function tp() {
  const n = new CustomEvent(ep);
  document.dispatchEvent(n);
}
vt(tp, "dispatchUpdate");
function Hp(n, l, r, { discrete: o }) {
  const c = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  l && c.addEventListener(n, l, { once: !0 }), o ? Ub(c, f) : c.dispatchEvent(f);
}
vt(Hp, "handleAndDispatchCustomEvent");
var gE = Object.defineProperty, mt = (n, l) => gE(n, "name", { value: l, configurable: !0 }), Af = "focusScope.autoFocusOnMount", Of = "focusScope.autoFocusOnUnmount", ey = { bubbles: !1, cancelable: !0 }, Qb = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ mt(function(l, r) {
    const {
      loop: o = !1,
      trapped: c = !1,
      branches: f,
      onMountAutoFocus: p,
      onUnmountAutoFocus: g,
      ...m
    } = l, [v, S] = y.useState(null), x = Kn(p), b = Kn(g), _ = y.useRef(null), E = nt(r, S), C = y.useRef(f);
    y.useEffect(() => {
      C.current = f;
    });
    const R = y.useCallback(
      (D) => {
        if (!D)
          return !1;
        if (v != null && v.contains(D))
          return !0;
        const N = C.current;
        return N ? N.some((z) => z.contains(D)) : !1;
      },
      [v]
    ), j = y.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    y.useEffect(() => {
      if (!c)
        return;
      function D(L) {
        if (j.paused || !v)
          return;
        const G = L.target;
        R(G) ? _.current = G : yi(_.current, { select: !0 });
      }
      mt(D, "handleFocusIn");
      function N(L) {
        if (j.paused || !v)
          return;
        const G = L.relatedTarget;
        G !== null && (R(G) || yi(_.current, { select: !0 }));
      }
      mt(N, "handleFocusOut");
      function z(L) {
        if (document.activeElement === document.body && !R(_.current)) {
          for (const k of L)
            if (k.removedNodes.length > 0) {
              yi(v);
              return;
            }
        }
      }
      mt(z, "handleMutations"), document.addEventListener("focusin", D), document.addEventListener("focusout", N);
      const B = new MutationObserver(z);
      return v && B.observe(v, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", D), document.removeEventListener("focusout", N), B.disconnect();
      };
    }, [c, v, j.paused, R]), y.useEffect(() => {
      if (v) {
        ty.add(j);
        const D = document.activeElement;
        if (!v.contains(D)) {
          const z = new CustomEvent(Af, ey);
          v.addEventListener(Af, x), v.dispatchEvent(z), z.defaultPrevented || (Wb(l0(Pp(v)), { select: !0 }), document.activeElement === D && yi(v));
        }
        return () => {
          v.removeEventListener(Af, x);
          const z = v.ownerDocument, B = CustomEvent;
          setTimeout(() => {
            const L = new B(Of, ey);
            v.addEventListener(Of, b), v.dispatchEvent(L), L.defaultPrevented || yi(D ?? z.body, { select: !0 }), v.removeEventListener(Of, b), ty.remove(j);
          }, 0);
        };
      }
    }, [v, x, b, j]);
    const A = y.useCallback(
      (D) => {
        if (!o && !c || j.paused || D.nativeEvent.isComposing || D.keyCode === 229)
          return;
        const N = D.key === "Tab" && !D.altKey && !D.ctrlKey && !D.metaKey, z = document.activeElement;
        if (N && z) {
          const B = D.currentTarget, [L, G] = e0(B);
          L && G ? !D.shiftKey && z === G ? (D.preventDefault(), o && yi(L, { select: !0 })) : D.shiftKey && z === L && (D.preventDefault(), o && yi(G, { select: !0 })) : z === B && D.preventDefault();
        }
      },
      [o, c, j.paused]
    );
    return /* @__PURE__ */ d.jsx(ut.div, { tabIndex: -1, ...m, ref: E, onKeyDown: A });
  }, "FocusScope")
), Kb = y.createContext(null);
function Zb({ registry: n, children: l }) {
  return n ? /* @__PURE__ */ d.jsx(Kb.Provider, { value: n, children: l }) : l;
}
mt(Zb, "FocusScopeBranchProvider");
function Jb() {
  const [n, l] = y.useState([]), r = y.useMemo(
    () => ({
      add: /* @__PURE__ */ mt((o) => l((c) => c.includes(o) ? c : [...c, o]), "add"),
      remove: /* @__PURE__ */ mt((o) => l((c) => c.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
mt(Jb, "useFocusScopeBranchRegistry");
function mE(n) {
  const l = y.useContext(Kb);
  y.useEffect(() => {
    if (!(!n || !l))
      return l.add(n), () => l.remove(n);
  }, [n, l]);
}
mt(mE, "useFocusScopeBranch");
function Wb(n, { select: l = !1 } = {}) {
  const r = document.activeElement;
  for (const o of n)
    if (yi(o, { select: l }), document.activeElement !== r) return;
}
mt(Wb, "focusFirst");
function e0(n) {
  const l = Pp(n), r = np(l, n), o = np(l.reverse(), n);
  return [r, o];
}
mt(e0, "getTabbableEdges");
function Pp(n) {
  const l = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ mt((c) => {
      const f = c.tagName === "INPUT" && c.type === "hidden";
      return c.disabled || c.hidden || f ? NodeFilter.FILTER_SKIP : c.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    l.push(o.currentNode);
  return l;
}
mt(Pp, "getTabbableCandidates");
function np(n, l) {
  const r = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(r ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : t0(o, { upTo: l })))
      return o;
}
mt(np, "findVisible");
function t0(n, { upTo: l }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (l !== void 0 && n === l) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
mt(t0, "isHidden");
function n0(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
mt(n0, "isSelectableInput");
function yi(n, { select: l = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && n0(n) && l && n.select();
  }
}
mt(yi, "focus");
var ty = i0();
function i0() {
  let n = [];
  return {
    add(l) {
      const r = n[0];
      l !== r && (r == null || r.pause()), n = ip(n, l), n.unshift(l);
    },
    remove(l) {
      var r;
      n = ip(n, l), (r = n[0]) == null || r.resume();
    }
  };
}
mt(i0, "createFocusScopesStack");
function ip(n, l) {
  const r = [...n], o = r.indexOf(l);
  return o !== -1 && r.splice(o, 1), r;
}
mt(ip, "arrayRemove");
function l0(n) {
  return n.filter((l) => l.tagName !== "A");
}
mt(l0, "removeLinks");
var hE = Object.defineProperty, vE = (n, l) => hE(n, "name", { value: l, configurable: !0 }), a0 = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ vE(function(l, r) {
    var m;
    const { container: o, ...c } = l, [f, p] = y.useState(!1);
    ct(() => p(!0), []);
    const g = o || f && ((m = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : m.body);
    return g ? Yl.createPortal(/* @__PURE__ */ d.jsx(ut.div, { ...c, ref: r }), g) : null;
  }, "Portal")
), xE = Object.defineProperty, Lp = (n, l) => xE(n, "name", { value: l, configurable: !0 }), Xs = 0, Yn = null;
function yE(n) {
  return _c(), n.children;
}
Lp(yE, "FocusGuards");
function _c() {
  y.useEffect(() => {
    Yn || (Yn = { start: lp(), end: lp() });
    const { start: n, end: l } = Yn;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), Xs++, () => {
      Xs === 1 && (Yn == null || Yn.start.remove(), Yn == null || Yn.end.remove(), Yn = null), Xs = Math.max(0, Xs - 1);
    };
  }, []);
}
Lp(_c, "useFocusGuards");
function lp() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Lp(lp, "createFocusGuard");
var Xn = function() {
  return Xn = Object.assign || function(l) {
    for (var r, o = 1, c = arguments.length; o < c; o++) {
      r = arguments[o];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (l[f] = r[f]);
    }
    return l;
  }, Xn.apply(this, arguments);
};
function r0(n, l) {
  var r = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && l.indexOf(o) < 0 && (r[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var c = 0, o = Object.getOwnPropertySymbols(n); c < o.length; c++)
      l.indexOf(o[c]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[c]) && (r[o[c]] = n[o[c]]);
  return r;
}
function bE(n, l, r) {
  if (r || arguments.length === 2) for (var o = 0, c = l.length, f; o < c; o++)
    (f || !(o in l)) && (f || (f = Array.prototype.slice.call(l, 0, o)), f[o] = l[o]);
  return n.concat(f || Array.prototype.slice.call(l));
}
var ic = "right-scroll-bar-position", lc = "width-before-scroll-bar", SE = "with-scroll-bars-hidden", _E = "--removed-body-scroll-bar-size";
function Nf(n, l) {
  return typeof n == "function" ? n(l) : n && (n.current = l), n;
}
function wE(n, l) {
  var r = y.useState(function() {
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
          var c = r.value;
          c !== o && (r.value = o, r.callback(o, c));
        }
      }
    };
  })[0];
  return r.callback = l, r.facade;
}
var CE = typeof window < "u" ? y.useLayoutEffect : y.useEffect, ny = /* @__PURE__ */ new WeakMap();
function RE(n, l) {
  var r = wE(null, function(o) {
    return n.forEach(function(c) {
      return Nf(c, o);
    });
  });
  return CE(function() {
    var o = ny.get(r);
    if (o) {
      var c = new Set(o), f = new Set(n), p = r.current;
      c.forEach(function(g) {
        f.has(g) || Nf(g, null);
      }), f.forEach(function(g) {
        c.has(g) || Nf(g, p);
      });
    }
    ny.set(r, n);
  }, [n]), r;
}
function EE(n) {
  return n;
}
function jE(n, l) {
  l === void 0 && (l = EE);
  var r = [], o = !1, c = {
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
      var m = function() {
        var S = p;
        p = [], S.forEach(f);
      }, v = function() {
        return Promise.resolve().then(m);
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
  return c;
}
function DE(n) {
  n === void 0 && (n = {});
  var l = jE(null);
  return l.options = Xn({ async: !0, ssr: !1 }, n), l;
}
var o0 = function(n) {
  var l = n.sideCar, r = r0(n, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = l.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return y.createElement(o, Xn({}, r));
};
o0.isSideCarExport = !0;
function TE(n, l) {
  return n.useMedium(l), o0;
}
var s0 = DE(), Mf = function() {
}, wc = y.forwardRef(function(n, l) {
  var r = y.useRef(null), o = y.useState({
    onScrollCapture: Mf,
    onWheelCapture: Mf,
    onTouchMoveCapture: Mf
  }), c = o[0], f = o[1], p = n.forwardProps, g = n.children, m = n.className, v = n.removeScrollBar, S = n.enabled, x = n.shards, b = n.sideCar, _ = n.noRelative, E = n.noIsolation, C = n.inert, R = n.allowPinchZoom, j = n.as, A = j === void 0 ? "div" : j, D = n.gapMode, N = r0(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), z = b, B = RE([r, l]), L = Xn(Xn({}, N), c);
  return y.createElement(
    y.Fragment,
    null,
    S && y.createElement(z, { sideCar: s0, removeScrollBar: v, shards: x, noRelative: _, noIsolation: E, inert: C, setCallbacks: f, allowPinchZoom: !!R, lockRef: r, gapMode: D }),
    p ? y.cloneElement(y.Children.only(g), Xn(Xn({}, L), { ref: B })) : y.createElement(A, Xn({}, L, { className: m, ref: B }), g)
  );
});
wc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
wc.classNames = {
  fullWidth: lc,
  zeroRight: ic
};
var AE = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function OE() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var l = AE();
  return l && n.setAttribute("nonce", l), n;
}
function NE(n, l) {
  n.styleSheet ? n.styleSheet.cssText = l : n.appendChild(document.createTextNode(l));
}
function ME(n) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(n);
}
var zE = function() {
  var n = 0, l = null;
  return {
    add: function(r) {
      n == 0 && (l = OE()) && (NE(l, r), ME(l)), n++;
    },
    remove: function() {
      n--, !n && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, IE = function() {
  var n = zE();
  return function(l, r) {
    y.useEffect(function() {
      return n.add(l), function() {
        n.remove();
      };
    }, [l && r]);
  };
}, c0 = function() {
  var n = IE(), l = function(r) {
    var o = r.styles, c = r.dynamic;
    return n(o, c), null;
  };
  return l;
}, BE = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, zf = function(n) {
  return parseInt(n || "", 10) || 0;
}, HE = function(n) {
  var l = window.getComputedStyle(document.body), r = l[n === "padding" ? "paddingLeft" : "marginLeft"], o = l[n === "padding" ? "paddingTop" : "marginTop"], c = l[n === "padding" ? "paddingRight" : "marginRight"];
  return [zf(r), zf(o), zf(c)];
}, PE = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return BE;
  var l = HE(n), r = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, o - r + l[2] - l[0])
  };
}, LE = c0(), Fa = "data-scroll-locked", kE = function(n, l, r, o) {
  var c = n.left, f = n.top, p = n.right, g = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(SE, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(g, "px ").concat(o, `;
  }
  body[`).concat(Fa, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(o, ";"),
    r === "margin" && `
    padding-left: `.concat(c, `px;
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
    `).concat(_E, ": ").concat(g, `px;
  }
`);
}, iy = function() {
  var n = parseInt(document.body.getAttribute(Fa) || "0", 10);
  return isFinite(n) ? n : 0;
}, UE = function() {
  y.useEffect(function() {
    return document.body.setAttribute(Fa, (iy() + 1).toString()), function() {
      var n = iy() - 1;
      n <= 0 ? document.body.removeAttribute(Fa) : document.body.setAttribute(Fa, n.toString());
    };
  }, []);
}, VE = function(n) {
  var l = n.noRelative, r = n.noImportant, o = n.gapMode, c = o === void 0 ? "margin" : o;
  UE();
  var f = y.useMemo(function() {
    return PE(c);
  }, [c]);
  return y.createElement(LE, { styles: kE(f, !l, c, r ? "" : "!important") });
}, ap = !1;
if (typeof window < "u")
  try {
    var Qs = Object.defineProperty({}, "passive", {
      get: function() {
        return ap = !0, !0;
      }
    });
    window.addEventListener("test", Qs, Qs), window.removeEventListener("test", Qs, Qs);
  } catch {
    ap = !1;
  }
var La = ap ? { passive: !1 } : !1, FE = function(n) {
  return n.tagName === "TEXTAREA";
}, u0 = function(n, l) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[l] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !FE(n) && r[l] === "visible")
  );
}, GE = function(n) {
  return u0(n, "overflowY");
}, qE = function(n) {
  return u0(n, "overflowX");
}, ly = function(n, l) {
  var r = l.ownerDocument, o = l;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var c = d0(n, o);
    if (c) {
      var f = f0(n, o), p = f[1], g = f[2];
      if (p > g)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== r.body);
  return !1;
}, $E = function(n) {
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
}, d0 = function(n, l) {
  return n === "v" ? GE(l) : qE(l);
}, f0 = function(n, l) {
  return n === "v" ? $E(l) : YE(l);
}, XE = function(n, l) {
  return n === "h" && l === "rtl" ? -1 : 1;
}, QE = function(n, l, r, o, c) {
  var f = XE(n, window.getComputedStyle(l).direction), p = f * o, g = r.target, m = l.contains(g), v = !1, S = p > 0, x = 0, b = 0;
  do {
    if (!g)
      break;
    var _ = f0(n, g), E = _[0], C = _[1], R = _[2], j = C - R - f * E;
    (E || j) && d0(n, g) && (x += j, b += E);
    var A = g.parentNode;
    g = A && A.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? A.host : A;
  } while (
    // portaled content
    !m && g !== document.body || // self content
    m && (l.contains(g) || l === g)
  );
  return (S && Math.abs(x) < 1 || !S && Math.abs(b) < 1) && (v = !0), v;
}, Ks = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, ay = function(n) {
  return [n.deltaX, n.deltaY];
}, ry = function(n) {
  return n && "current" in n ? n.current : n;
}, KE = function(n, l) {
  return n[0] === l[0] && n[1] === l[1];
}, ZE = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, JE = 0, ka = [];
function WE(n) {
  var l = y.useRef([]), r = y.useRef([0, 0]), o = y.useRef(), c = y.useState(JE++)[0], f = y.useState(c0)[0], p = y.useRef(n);
  y.useEffect(function() {
    p.current = n;
  }, [n]), y.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(c));
      var C = bE([n.lockRef.current], (n.shards || []).map(ry), !0).filter(Boolean);
      return C.forEach(function(R) {
        return R.classList.add("allow-interactivity-".concat(c));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(c)), C.forEach(function(R) {
          return R.classList.remove("allow-interactivity-".concat(c));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var g = y.useCallback(function(C, R) {
    if ("touches" in C && C.touches.length === 2 || C.type === "wheel" && C.ctrlKey)
      return !p.current.allowPinchZoom;
    var j = Ks(C), A = r.current, D = "deltaX" in C ? C.deltaX : A[0] - j[0], N = "deltaY" in C ? C.deltaY : A[1] - j[1], z, B = C.target, L = Math.abs(D) > Math.abs(N) ? "h" : "v";
    if ("touches" in C && L === "h" && B.type === "range")
      return !1;
    var G = window.getSelection(), k = G && G.anchorNode, Q = k ? k === B || k.contains(B) : !1;
    if (Q)
      return !1;
    var J = ly(L, B);
    if (!J)
      return !0;
    if (J ? z = L : (z = L === "v" ? "h" : "v", J = ly(L, B)), !J)
      return !1;
    if (!o.current && "changedTouches" in C && (D || N) && (o.current = z), !z)
      return !0;
    var le = o.current || z;
    return QE(le, R, C, le === "h" ? D : N);
  }, []), m = y.useCallback(function(C) {
    var R = C;
    if (!(!ka.length || ka[ka.length - 1] !== f)) {
      var j = "deltaY" in R ? ay(R) : Ks(R), A = l.current.filter(function(z) {
        return z.name === R.type && (z.target === R.target || R.target === z.shadowParent) && KE(z.delta, j);
      })[0];
      if (A && A.should) {
        R.cancelable && R.preventDefault();
        return;
      }
      if (!A) {
        var D = (p.current.shards || []).map(ry).filter(Boolean).filter(function(z) {
          return z.contains(R.target);
        }), N = D.length > 0 ? g(R, D[0]) : !p.current.noIsolation;
        N && R.cancelable && R.preventDefault();
      }
    }
  }, []), v = y.useCallback(function(C, R, j, A) {
    var D = { name: C, delta: R, target: j, should: A, shadowParent: ej(j) };
    l.current.push(D), setTimeout(function() {
      l.current = l.current.filter(function(N) {
        return N !== D;
      });
    }, 1);
  }, []), S = y.useCallback(function(C) {
    r.current = Ks(C), o.current = void 0;
  }, []), x = y.useCallback(function(C) {
    v(C.type, ay(C), C.target, g(C, n.lockRef.current));
  }, []), b = y.useCallback(function(C) {
    v(C.type, Ks(C), C.target, g(C, n.lockRef.current));
  }, []);
  y.useEffect(function() {
    return ka.push(f), n.setCallbacks({
      onScrollCapture: x,
      onWheelCapture: x,
      onTouchMoveCapture: b
    }), document.addEventListener("wheel", m, La), document.addEventListener("touchmove", m, La), document.addEventListener("touchstart", S, La), function() {
      ka = ka.filter(function(C) {
        return C !== f;
      }), document.removeEventListener("wheel", m, La), document.removeEventListener("touchmove", m, La), document.removeEventListener("touchstart", S, La);
    };
  }, []);
  var _ = n.removeScrollBar, E = n.inert;
  return y.createElement(
    y.Fragment,
    null,
    E ? y.createElement(f, { styles: ZE(c) }) : null,
    _ ? y.createElement(VE, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function ej(n) {
  for (var l = null; n !== null; )
    n instanceof ShadowRoot && (l = n.host, n = n.host), n = n.parentNode;
  return l;
}
const tj = TE(s0, WE);
var kp = y.forwardRef(function(n, l) {
  return y.createElement(wc, Xn({}, n, { ref: l, sideCar: tj }));
});
kp.classNames = wc.classNames;
var nj = Object.defineProperty, ji = (n, l) => nj(n, "name", { value: l, configurable: !0 }), eo = /* @__PURE__ */ new WeakMap(), Zs = /* @__PURE__ */ new WeakMap(), If = 0, Bf = /* @__PURE__ */ new Map(), ij = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), lj = "[aria-live], [data-radix-aria-hidden-exclude]", rp = "radix-aria-hidden-exclude-mount", op = "radix-aria-hidden-exclude-unmount";
function aj(n) {
  n.dispatchEvent(new Event(rp, { bubbles: !0, composed: !0 }));
}
ji(aj, "notifyExcludedElementMounted");
function rj(n) {
  n.dispatchEvent(
    new Event(op, { bubbles: !0, composed: !0 })
  );
}
ji(rj, "notifyExcludedElementUnmounting");
function Up(n) {
  return n && (n.host || Up(n.parentNode));
}
ji(Up, "unwrapHost");
function p0(n, l) {
  const r = /* @__PURE__ */ new Set();
  for (const o of l)
    if (n.contains(o))
      r.add(o);
    else {
      const c = Up(o);
      c && n.contains(c) && r.add(c);
    }
  return r;
}
ji(p0, "correctTargets");
function Vp(n, l, r, o) {
  const c = p0(l, n), f = Bf.get(r) ?? /* @__PURE__ */ new WeakMap();
  Bf.set(r, f);
  const p = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new WeakSet(), m = new Set(c);
  for (const z of l.querySelectorAll(lj))
    m.add(z);
  let v = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set(), x = !1;
  return b(l, m), If++, l.addEventListener(rp, j), l.addEventListener(op, A), () => {
    x = !0, l.removeEventListener(rp, j), l.removeEventListener(op, A);
    for (const z of p)
      E(z);
    If--, If || (eo = /* @__PURE__ */ new WeakMap(), Zs = /* @__PURE__ */ new WeakMap(), Bf.clear());
  };
  function b(z, B) {
    v = /* @__PURE__ */ new Set(), S = new Set(m);
    for (const L of B)
      D(L);
    N(z), v.clear(), S.clear();
  }
  function _(z) {
    const B = z.getAttribute(o), L = o === "inert" ? B !== null : B !== null && B !== "false", G = (eo.get(z) || 0) + 1, k = (f.get(z) || 0) + 1;
    eo.set(z, G), f.set(z, k), p.add(z), G === 1 && L && Zs.set(z, !0), k === 1 && z.setAttribute(r, "true"), L || z.setAttribute(o, "true");
  }
  function E(z) {
    const B = eo.get(z) - 1, L = f.get(z) - 1;
    eo.set(z, B), f.set(z, L), p.delete(z), B || (Zs.has(z) || z.removeAttribute(o), Zs.delete(z)), L || z.removeAttribute(r);
  }
  function C(z) {
    for (const B of m)
      if (z.contains(B))
        return !0;
    return !1;
  }
  function R(z) {
    for (const B of m)
      if (B.contains(z))
        return !0;
    return !1;
  }
  function j(z) {
    const B = z.target;
    let L = null, G = !1, k = B;
    for (; k && k !== l; ) {
      if (p.has(k)) {
        L = k;
        break;
      }
      g.has(k) && (G = !0), k = k.parentElement;
    }
    L ? (m.add(B), E(L), b(L, [B])) : G && m.add(B);
  }
  function A(z) {
    const B = z.target;
    if (!m.has(B))
      return;
    const L = [];
    let G = B.parentElement;
    for (; G && G !== l; )
      L.push(G), G = G.parentElement;
    queueMicrotask(() => {
      if (x || B.isConnected)
        return;
      m.delete(B);
      let k = null;
      for (const Q of L)
        if (Q.isConnected) {
          if (C(Q) || R(Q))
            break;
          g.has(Q) && (k = Q);
        }
      if (k) {
        for (const Q of p)
          k.contains(Q) && E(Q);
        _(k);
      }
    });
  }
  function D(z) {
    !z || v.has(z) || (v.add(z), D(z.parentNode));
  }
  function N(z) {
    if (!(!z || S.has(z))) {
      g.add(z);
      for (const B of z.children)
        if (!ij.has(B.localName))
          if (v.has(B))
            N(B);
          else
            try {
              _(B);
            } catch {
            }
    }
  }
}
ji(Vp, "applyAttributeToOthers");
function Cc(n, l, r = "data-aria-hidden") {
  return Vp(n, l, r, "aria-hidden");
}
ji(Cc, "hideOthers");
function g0(n, l, r = "data-inert-ed") {
  return Vp(n, l, r, "inert");
}
ji(g0, "inertOthers");
function m0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
ji(m0, "supportsInert");
function oj(n, l, r = "data-suppressed") {
  return (m0() ? g0 : Cc)(n, l, r);
}
ji(oj, "suppressOthers");
var sj = Object.defineProperty, Qt = (n, l) => sj(n, "name", { value: l, configurable: !0 }), Fp = "Dialog", [h0, W2] = /* @__PURE__ */ $l(Fp), [cj, ei] = h0(Fp), uj = /* @__PURE__ */ Qt((n) => {
  const {
    __scopeDialog: l,
    children: r,
    open: o,
    defaultOpen: c,
    onOpenChange: f,
    modal: p = !0
  } = n, g = y.useRef(null), m = y.useRef(null), { nodes: v, registry: S } = Jb(), [x, b] = io({
    prop: o,
    defaultProp: c ?? !1,
    onChange: f,
    caller: Fp
  }), _ = qa(), E = qa(), [C, R] = y.useState(_), [j, A] = y.useState(E), [D, N] = y.useState(() => /* @__PURE__ */ new Set()), [z, B] = y.useState(0);
  return /* @__PURE__ */ d.jsx(
    cj,
    {
      scope: l,
      triggerRef: g,
      contentRef: m,
      contentId: j || E,
      setContentId: A,
      titleId: C || _,
      setTitleId: R,
      descriptionIds: D,
      setDescriptionIds: N,
      titlePresent: z > 0,
      descriptionPresent: D.size > 0,
      setTitleCount: B,
      open: x,
      onOpenChange: b,
      onOpenToggle: y.useCallback(() => b((L) => !L), [b]),
      modal: p,
      branchNodes: v,
      branchRegistry: S,
      children: r
    }
  );
}, "Dialog"), v0 = "DialogPortal", [dj, x0] = h0(v0, {
  forceMount: void 0
}), fj = /* @__PURE__ */ Qt((n) => {
  const { __scopeDialog: l, forceMount: r, children: o, container: c } = n, f = ei(v0, l);
  return /* @__PURE__ */ d.jsx(dj, { scope: l, forceMount: r, children: y.Children.map(o, (p) => /* @__PURE__ */ d.jsx(po, { present: r || f.open, children: /* @__PURE__ */ d.jsx(a0, { asChild: !0, container: c, children: p }) })) });
}, "DialogPortal"), sp = "DialogOverlay", pj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const o = x0(sp, l.__scopeDialog), { forceMount: c = o.forceMount, ...f } = l, p = ei(sp, l.__scopeDialog);
    return p.modal ? /* @__PURE__ */ d.jsx(po, { present: c || p.open, children: /* @__PURE__ */ d.jsx(mj, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), gj = /* @__PURE__ */ sl("DialogOverlay.RemoveScroll"), mj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, ...c } = l, f = ei(sp, o), p = $b(), g = nt(r, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ d.jsx(
        kp,
        {
          as: gj,
          allowPinchZoom: !0,
          shards: y.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((m) => ({ current: m }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ d.jsx(
            ut.div,
            {
              "data-state": Gp(f.open),
              ...c,
              ref: g,
              style: { pointerEvents: "auto", ...c.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), lo = "DialogContent", hj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const o = x0(lo, l.__scopeDialog), { forceMount: c = o.forceMount, ...f } = l, p = ei(lo, l.__scopeDialog);
    return /* @__PURE__ */ d.jsx(po, { present: c || p.open, children: p.modal ? /* @__PURE__ */ d.jsx(vj, { ...f, ref: r }) : /* @__PURE__ */ d.jsx(xj, { ...f, ref: r }) });
  }, "DialogContent")
), vj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const o = ei(lo, l.__scopeDialog), c = y.useRef(null), f = nt(r, o.contentRef, c);
    return y.useEffect(() => {
      const p = c.current;
      if (p) {
        const g = p.ownerDocument;
        return Cc(/* @__PURE__ */ new Set([p]), g.body);
      }
    }, []), /* @__PURE__ */ d.jsx(
      y0,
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
          const g = p.detail.originalEvent, m = g.button === 0 && g.ctrlKey === !0;
          (g.button === 2 || m) && p.preventDefault();
        }),
        onFocusOutside: Je(
          l.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), xj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const o = ei(lo, l.__scopeDialog), c = y.useRef(!1), f = y.useRef(!1);
    return /* @__PURE__ */ d.jsx(
      y0,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var g, m;
          (g = l.onCloseAutoFocus) == null || g.call(l, p), p.defaultPrevented || (c.current || (m = o.triggerRef.current) == null || m.focus(), p.preventDefault()), c.current = !1, f.current = !1;
        },
        onInteractOutside: (p) => {
          var v, S;
          (v = l.onInteractOutside) == null || v.call(l, p), p.defaultPrevented || (c.current = !0, p.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const g = p.target;
          ((S = o.triggerRef.current) == null ? void 0 : S.contains(g)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && f.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), y0 = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const {
      __scopeDialog: o,
      trapFocus: c,
      onOpenAutoFocus: f,
      onCloseAutoFocus: p,
      "aria-describedby": g,
      children: m,
      id: v,
      ...S
    } = l, x = ei(lo, o);
    _c();
    const { setContentId: b } = x;
    return ct(() => (b(Rc(v) || void 0), () => b(void 0)), [v, b]), /* @__PURE__ */ d.jsx(Zb, { registry: x.branchRegistry, children: /* @__PURE__ */ d.jsx(
      Qb,
      {
        asChild: !0,
        loop: !0,
        trapped: c,
        branches: x.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ d.jsx(
          qb,
          {
            role: "dialog",
            id: x.contentId,
            "aria-labelledby": x.titlePresent ? x.titleId : void 0,
            "aria-describedby": x.descriptionPresent ? b0(g, ...x.descriptionIds) : g,
            "data-state": Gp(x.open),
            ...S,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => x.onOpenChange(!1),
            children: m
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), yj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, id: c, ...f } = l, p = ei("DialogTitle", o), { setTitleCount: g, setTitleId: m } = p;
    return ct(() => (g((v) => v + 1), () => g((v) => v - 1)), [g]), ct(() => (m(Rc(c) || void 0), () => m(void 0)), [c, m]), /* @__PURE__ */ d.jsx(ut.h2, { id: p.titleId, ...f, ref: r });
  }, "DialogTitle")
), bj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, id: c, ...f } = l, p = ei("DialogDescription", o), { setDescriptionIds: g } = p, m = qa(), v = Rc(c) || m;
    return ct(() => (g((S) => {
      if (S.has(v))
        return S;
      const x = new Set(S);
      return x.add(v), x;
    }), () => {
      g((S) => {
        const x = new Set(S);
        return x.delete(v), x.size === S.size ? S : x;
      });
    }), [g, v]), /* @__PURE__ */ d.jsx(ut.p, { id: v, ...f, ref: r });
  }, "DialogDescription")
), Sj = "DialogClose", _j = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Qt(function(l, r) {
    const { __scopeDialog: o, ...c } = l, f = ei(Sj, o);
    return /* @__PURE__ */ d.jsx(
      ut.button,
      {
        type: "button",
        ...c,
        ref: r,
        onClick: Je(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function b0(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of r.trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Qt(b0, "concatAriaDescribedby");
function Gp(n) {
  return n ? "open" : "closed";
}
Qt(Gp, "getState");
function Rc(n) {
  return typeof n == "number" ? String(n) : n;
}
Qt(Rc, "toValidId");
var wj = Object.defineProperty, xt = (n, l) => wj(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function S0(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ $l(l), [c, f] = r(
    l,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), p = /* @__PURE__ */ xt((C) => {
    const { scope: R, children: j } = C, A = y.useRef(null), D = y.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ d.jsx(c, { scope: R, itemMap: D, collectionRef: A, children: j });
  }, "CollectionProvider");
  p.displayName = l;
  const g = n + "CollectionSlot", m = /* @__PURE__ */ sl(g), v = y.forwardRef(
    (C, R) => {
      const { scope: j, children: A } = C, D = f(g, j), N = nt(R, D.collectionRef);
      return /* @__PURE__ */ d.jsx(m, { ref: N, children: A });
    }
  );
  v.displayName = g;
  const S = n + "CollectionItemSlot", x = "data-radix-collection-item", b = /* @__PURE__ */ sl(S), _ = y.forwardRef(
    (C, R) => {
      const { scope: j, children: A, ...D } = C, N = y.useRef(null), z = nt(R, N), B = f(S, j);
      return y.useEffect(() => (B.itemMap.set(N, { ref: N, ...D }), () => void B.itemMap.delete(N))), /* @__PURE__ */ d.jsx(b, { [x]: "", ref: z, children: A });
    }
  );
  _.displayName = S;
  function E(C) {
    const R = f(n + "CollectionConsumer", C);
    return y.useCallback(() => {
      const A = R.collectionRef.current;
      if (!A) return [];
      const D = Array.from(A.querySelectorAll(`[${x}]`));
      return Array.from(R.itemMap.values()).sort(
        (B, L) => D.indexOf(B.ref.current) - D.indexOf(L.ref.current)
      );
    }, [R.collectionRef, R.itemMap]);
  }
  return xt(E, "useCollection"), [
    { Provider: p, Slot: v, ItemSlot: _ },
    E,
    o
  ];
}
xt(S0, "createCollection");
var oy = /* @__PURE__ */ new WeakMap(), st, cn, Js = (cn = class extends Map {
  constructor(r) {
    super(r);
    Nx(this, st);
    mf(this, st, [...super.keys()]), oy.set(this, !0);
  }
  set(r, o) {
    return oy.get(this) && !this.has(r) && Nt(this, st).push(r), super.set(r, o), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(r, o, c) {
    const f = this.has(o), p = f ? this.size : this.size + 1, g = qp(r), m = g >= 0 ? Math.min(g, p - 1) : Math.max(p + g, 0);
    if (f ? Nt(this, st).indexOf(o) === m : m === this.size)
      return this.set(o, c), this;
    const v = Nt(this, st).filter((x) => x !== o);
    v.splice(m, 0, o);
    const S = v.map((x) => [
      x,
      x === o ? c : this.get(x)
    ]);
    this.clear();
    for (const [x, b] of S)
      this.set(x, b);
    return this;
  }
  with(r, o, c) {
    const f = new cn(this);
    return f.insert(r, o, c), f;
  }
  before(r) {
    const o = Nt(this, st).indexOf(r) - 1;
    if (!(o < 0))
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(r, o, c) {
    const f = Nt(this, st).indexOf(r);
    if (f === -1)
      return this;
    const p = Nt(this, st).indexOf(o), g = p !== -1 && p < f ? f - 1 : f;
    return this.insert(g, o, c);
  }
  after(r) {
    let o = Nt(this, st).indexOf(r);
    if (o = o === -1 || o === this.size - 1 ? -1 : o + 1, o !== -1)
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(r, o, c) {
    const f = Nt(this, st).indexOf(r);
    if (f === -1)
      return this;
    const p = Nt(this, st).indexOf(o), g = p !== -1 && p <= f ? f : f + 1;
    return this.insert(g, o, c);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return mf(this, st, []), super.clear();
  }
  delete(r) {
    const o = super.delete(r);
    return o && Nt(this, st).splice(Nt(this, st).indexOf(r), 1), o;
  }
  deleteAt(r) {
    const o = this.keyAt(r);
    return o !== void 0 ? this.delete(o) : !1;
  }
  at(r) {
    const o = ac(Nt(this, st), r);
    if (o !== void 0)
      return this.get(o);
  }
  entryAt(r) {
    const o = ac(Nt(this, st), r);
    if (o !== void 0)
      return [o, this.get(o)];
  }
  indexOf(r) {
    return Nt(this, st).indexOf(r);
  }
  keyAt(r) {
    return ac(Nt(this, st), r);
  }
  from(r, o) {
    const c = this.indexOf(r);
    if (c === -1)
      return;
    let f = c + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.at(f);
  }
  keyFrom(r, o) {
    const c = this.indexOf(r);
    if (c === -1)
      return;
    let f = c + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.keyAt(f);
  }
  find(r, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, c, this]))
        return f;
      c++;
    }
  }
  findIndex(r, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, c, this]))
        return c;
      c++;
    }
    return -1;
  }
  filter(r, o) {
    const c = [];
    let f = 0;
    for (const p of this)
      Reflect.apply(r, o, [p, f, this]) && c.push(p), f++;
    return new cn(c);
  }
  map(r, o) {
    const c = [];
    let f = 0;
    for (const p of this)
      c.push([p[0], Reflect.apply(r, o, [p, f, this])]), f++;
    return new cn(c);
  }
  reduce(...r) {
    const [o, c] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = 0, g = c;
    for (const m of this)
      p === 0 && !f ? g = m : g = Reflect.apply(o, this, [g, m, p, this]), p++;
    return g;
  }
  reduceRight(...r) {
    const [o, c] = r, f = r.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = c;
    for (let g = this.size - 1; g >= 0; g--) {
      const m = this.entryAt(g);
      g === this.size - 1 && !f ? p = m : p = Reflect.apply(o, this, [p, m, g, this]);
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
    for (const [c, f] of o)
      this.set(c, f);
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
      const c = this.keyAt(o), f = this.get(c);
      r.set(c, f);
    }
    return r;
  }
  toSpliced(...r) {
    const o = [...this.entries()];
    return o.splice(...r), new cn(o);
  }
  slice(r, o) {
    const c = new cn();
    for (const f of Nt(this, st).slice(r, o))
      c.set(f, this.get(f));
    return c;
  }
  every(r, o) {
    let c = 0;
    for (const f of this) {
      if (!Reflect.apply(r, o, [f, c, this]))
        return !1;
      c++;
    }
    return !0;
  }
  some(r, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(r, o, [f, c, this]))
        return !0;
      c++;
    }
    return !1;
  }
}, st = new WeakMap(), xt(cn, "OrderedDict"), cn);
function ac(n, l) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(n, l);
  const r = _0(n, l);
  return r === -1 ? void 0 : n[r];
}
xt(ac, "at");
function _0(n, l) {
  const r = n.length, o = qp(l), c = o >= 0 ? o : r + o;
  return c < 0 || c >= r ? -1 : c;
}
xt(_0, "toSafeIndex");
function qp(n) {
  return n !== n || n === 0 ? 0 : Math.trunc(n);
}
xt(qp, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function Cj(n) {
  const l = n + "CollectionProvider", [r, o] = /* @__PURE__ */ $l(l), [c, f] = r(l);
  c.displayName = n + "CollectionStableContextProvider";
  const [p, g] = r(l);
  p.displayName = n + "CollectionStatefulContextProvider";
  const m = /* @__PURE__ */ xt(({ state: B, ...L }) => B ? /* @__PURE__ */ d.jsx(S, { ...L, state: B }) : /* @__PURE__ */ d.jsx(v, { ...L }), "CollectionProvider");
  m.displayName = l;
  const v = /* @__PURE__ */ xt((B) => {
    const L = A();
    return /* @__PURE__ */ d.jsx(S, { ...B, state: L });
  }, "CollectionInit");
  v.displayName = n + "CollectionInit";
  const S = /* @__PURE__ */ xt((B) => {
    const { scope: L, children: G, state: k } = B, Q = y.useRef(null), [J, le] = y.useState(
      null
    ), fe = nt(Q, le), [he, me] = k, K = y.useRef(
      new Js()
    ), ee = y.useCallback(() => {
      const Z = K.current;
      return R0(Z) || Z.sort(rc), Z;
    }, []);
    return y.useEffect(() => {
      if (!J)
        return;
      const Z = E0(() => {
        me((se) => {
          const q = se.toSorted(rc);
          return q.some(([Re], ce) => se.keyAt(ce) !== Re) ? q : se;
        });
      });
      return Z.observe(J, {
        childList: !0,
        subtree: !0
      }), () => {
        Z.disconnect();
      };
    }, [J, me]), /* @__PURE__ */ d.jsx(
      c,
      {
        scope: L,
        collectionElementRef: fe,
        collectionElementRefObject: Q,
        getCollection: ee,
        setCollection: me,
        registryRef: K,
        children: /* @__PURE__ */ d.jsx(
          p,
          {
            scope: L,
            collectionElement: J,
            collection: he,
            children: G
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  S.displayName = n + "CollectionProviderImpl";
  const x = n + "CollectionSlot", b = /* @__PURE__ */ sl(x), _ = y.forwardRef(
    (B, L) => {
      const { scope: G, children: k } = B, Q = f(x, G), J = nt(L, Q.collectionElementRef);
      return /* @__PURE__ */ d.jsx(b, { ref: J, children: k });
    }
  );
  _.displayName = x;
  const E = n + "CollectionItemSlot", C = "data-radix-collection-item", R = /* @__PURE__ */ sl(E), j = y.forwardRef(
    (B, L) => {
      const { scope: G, children: k, ...Q } = B, J = y.useRef(null), le = f(E, G), { setCollection: fe, registryRef: he } = le, me = y.useRef(Q);
      w0(me.current, Q) || (me.current = Q);
      const K = me.current, ee = y.useCallback(
        (q) => {
          const re = he.current;
          q ? re.set(q, {
            ...me.current,
            element: q
          }) : J.current && re.delete(J.current);
        },
        [he]
      ), Z = nt(L, ee, J);
      ct(() => {
        const q = J.current, re = he.current;
        q && re.has(q) && re.set(q, { ...K, element: q });
      }, [K, he]);
      const se = y.useRef(null);
      return y.useEffect(() => {
        const q = J.current, re = se.current;
        ((re == null ? void 0 : re.element) ?? null) === q && (!q || (re == null ? void 0 : re.itemData) === K) || (se.current = q ? { element: q, itemData: K } : null, fe((Re) => {
          const ce = new Js(Re);
          return re && re.element !== q && ce.delete(re.element), q && ce.set(q, { ...K, element: q }), ce.sort(rc);
        }));
      }), y.useEffect(() => () => {
        const q = se.current;
        se.current = null, q && fe((re) => {
          if (!re.has(q.element))
            return re;
          const Re = new Js(re);
          return Re.delete(q.element), Re;
        });
      }, [fe]), /* @__PURE__ */ d.jsx(R, { [C]: "", ref: Z, children: k });
    }
  );
  j.displayName = E;
  function A() {
    return y.useState(new Js());
  }
  xt(A, "useInitCollection");
  function D(B) {
    const { collection: L } = g(n + "CollectionConsumer", B);
    return L;
  }
  xt(D, "useCollection");
  function N(B) {
    const { getCollection: L } = f(n + "CollectionConsumer", B);
    return L;
  }
  return xt(N, "useGetCollection"), [
    { Provider: m, Slot: _, ItemSlot: j },
    {
      createCollectionScope: o,
      useCollection: D,
      useGetCollection: N,
      useInitCollection: A
    }
  ];
}
xt(Cj, "createCollection");
function w0(n, l) {
  if (n === l) return !0;
  if (typeof n != "object" || typeof l != "object" || n == null || l == null) return !1;
  const r = Object.keys(n), o = Object.keys(l);
  if (r.length !== o.length) return !1;
  for (const c of r)
    if (!Object.prototype.hasOwnProperty.call(l, c) || n[c] !== l[c]) return !1;
  return !0;
}
xt(w0, "shallowEqual");
function C0(n, l) {
  return !!(l.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING);
}
xt(C0, "isElementPreceding");
function R0(n) {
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
xt(R0, "isInDocumentOrder");
function rc(n, l) {
  return !n[1].element || !l[1].element ? 0 : C0(n[1].element, l[1].element) ? -1 : 1;
}
xt(rc, "sortByDocumentPosition");
function E0(n) {
  return new MutationObserver((r) => {
    for (const o of r)
      if (o.type === "childList") {
        n();
        return;
      }
  });
}
xt(E0, "getChildListObserver");
var Rj = Object.defineProperty, Ej = (n, l) => Rj(n, "name", { value: l, configurable: !0 }), jj = {
  LTR: "ltr"
}, Dj = y.createContext(void 0);
function j0(n) {
  const l = y.useContext(Dj);
  return n || l || jj.LTR;
}
Ej(j0, "useDirection");
const Tj = ["top", "right", "bottom", "left"], cl = Math.min, bi = Math.max, dc = Math.round, Ws = Math.floor, Si = (n) => ({
  x: n,
  y: n
}), Aj = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function D0(n, l, r) {
  return bi(n, cl(l, r));
}
function Ri(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function ul(n) {
  return n.split("-")[0];
}
function er(n) {
  return n.split("-")[1];
}
function $p(n) {
  return n === "x" ? "y" : "x";
}
function Yp(n) {
  return n === "y" ? "height" : "width";
}
function Qn(n) {
  const l = n[0];
  return l === "t" || l === "b" ? "y" : "x";
}
function Xp(n) {
  return $p(Qn(n));
}
function Oj(n, l, r) {
  r === void 0 && (r = !1);
  const o = er(n), c = Xp(n), f = Yp(c);
  let p = c === "x" ? o === (r ? "end" : "start") ? "right" : "left" : o === "start" ? "bottom" : "top";
  return l.reference[f] > l.floating[f] && (p = fc(p)), [p, fc(p)];
}
function Nj(n) {
  const l = fc(n);
  return [cp(n), l, cp(l)];
}
function cp(n) {
  return n.includes("start") ? n.replace("start", "end") : n.replace("end", "start");
}
const sy = ["left", "right"], cy = ["right", "left"], Mj = ["top", "bottom"], zj = ["bottom", "top"];
function Ij(n, l, r) {
  switch (n) {
    case "top":
    case "bottom":
      return r ? l ? cy : sy : l ? sy : cy;
    case "left":
    case "right":
      return l ? Mj : zj;
    default:
      return [];
  }
}
function Bj(n, l, r, o) {
  const c = er(n);
  let f = Ij(ul(n), r === "start", o);
  return c && (f = f.map((p) => p + "-" + c), l && (f = f.concat(f.map(cp)))), f;
}
function fc(n) {
  const l = ul(n);
  return Aj[l] + n.slice(l.length);
}
function Hj(n) {
  var l, r, o, c;
  return {
    top: (l = n.top) != null ? l : 0,
    right: (r = n.right) != null ? r : 0,
    bottom: (o = n.bottom) != null ? o : 0,
    left: (c = n.left) != null ? c : 0
  };
}
function T0(n) {
  return typeof n != "number" ? Hj(n) : {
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
    height: c
  } = n;
  return {
    width: o,
    height: c,
    top: r,
    left: l,
    right: l + o,
    bottom: r + c,
    x: l,
    y: r
  };
}
function uy(n, l, r) {
  let {
    reference: o,
    floating: c
  } = n;
  const f = Qn(l), p = Xp(l), g = Yp(p), m = ul(l), v = f === "y", S = o.x + o.width / 2 - c.width / 2, x = o.y + o.height / 2 - c.height / 2, b = o[g] / 2 - c[g] / 2;
  let _;
  switch (m) {
    case "top":
      _ = {
        x: S,
        y: o.y - c.height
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
        x: o.x - c.width,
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
  return E && (_[p] += b * (E === "end" ? 1 : -1) * (r && v ? -1 : 1)), _;
}
async function Pj(n, l) {
  var r;
  l === void 0 && (l = {});
  const {
    x: o,
    y: c,
    platform: f,
    rects: p,
    elements: g,
    strategy: m
  } = n, {
    boundary: v = "clippingAncestors",
    rootBoundary: S = "viewport",
    elementContext: x = "floating",
    altBoundary: b = !1,
    padding: _ = 0
  } = Ri(l, n), E = T0(_), R = g[b ? x === "floating" ? "reference" : "floating" : x], j = pc(await f.getClippingRect({
    element: (r = await (f.isElement == null ? void 0 : f.isElement(R))) == null || r ? R : R.contextElement || await (f.getDocumentElement == null ? void 0 : f.getDocumentElement(g.floating)),
    boundary: v,
    rootBoundary: S,
    strategy: m
  })), A = x === "floating" ? {
    x: o,
    y: c,
    width: p.floating.width,
    height: p.floating.height
  } : p.reference, D = await (f.getOffsetParent == null ? void 0 : f.getOffsetParent(g.floating)), N = await (f.isElement == null ? void 0 : f.isElement(D)) && await (f.getScale == null ? void 0 : f.getScale(D)) || {
    x: 1,
    y: 1
  }, z = pc(f.convertOffsetParentRelativeRectToViewportRelativeRect ? await f.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: g,
    rect: A,
    offsetParent: D,
    strategy: m
  }) : A);
  return {
    top: (j.top - z.top + E.top) / N.y,
    bottom: (z.bottom - j.bottom + E.bottom) / N.y,
    left: (j.left - z.left + E.left) / N.x,
    right: (z.right - j.right + E.right) / N.x
  };
}
const Lj = 50, kj = async (n, l, r) => {
  const {
    placement: o = "bottom",
    strategy: c = "absolute",
    middleware: f = [],
    platform: p
  } = r, g = p.detectOverflow ? p : {
    ...p,
    detectOverflow: Pj
  }, m = await (p.isRTL == null ? void 0 : p.isRTL(l));
  let v = await p.getElementRects({
    reference: n,
    floating: l,
    strategy: c
  }), {
    x: S,
    y: x
  } = uy(v, o, m), b = o, _ = 0;
  const E = {};
  for (let C = 0; C < f.length; C++) {
    const R = f[C];
    if (!R)
      continue;
    const {
      name: j,
      fn: A
    } = R, {
      x: D,
      y: N,
      data: z,
      reset: B
    } = await A({
      x: S,
      y: x,
      initialPlacement: o,
      placement: b,
      strategy: c,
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
      ...z
    }, B && _ < Lj && (_++, typeof B == "object" && (B.placement && (b = B.placement), B.rects && (v = B.rects === !0 ? await p.getElementRects({
      reference: n,
      floating: l,
      strategy: c
    }) : B.rects), {
      x: S,
      y: x
    } = uy(v, b, m)), C = -1);
  }
  return {
    x: S,
    y: x,
    placement: b,
    strategy: c,
    middlewareData: E
  };
}, Uj = (n) => ({
  name: "arrow",
  options: n,
  async fn(l) {
    const {
      x: r,
      y: o,
      placement: c,
      rects: f,
      platform: p,
      elements: g,
      middlewareData: m
    } = l, {
      element: v,
      padding: S = 0
    } = Ri(n, l) || {};
    if (v == null)
      return {};
    const x = T0(S), b = {
      x: r,
      y: o
    }, _ = Xp(c), E = Yp(_), C = await p.getDimensions(v), R = _ === "y", j = R ? "top" : "left", A = R ? "bottom" : "right", D = R ? "clientHeight" : "clientWidth", N = f.reference[E] + f.reference[_] - b[_] - f.floating[E], z = b[_] - f.reference[_], B = await (p.getOffsetParent == null ? void 0 : p.getOffsetParent(v));
    let L = B ? B[D] : 0;
    (!L || !await (p.isElement == null ? void 0 : p.isElement(B))) && (L = g.floating[D] || f.floating[E]);
    const G = N / 2 - z / 2, k = L / 2 - C[E] / 2 - 1, Q = cl(x[j], k), J = cl(x[A], k), le = L - C[E] - J, fe = L / 2 - C[E] / 2 + G, he = D0(Q, fe, le), me = !m.arrow && er(c) != null && fe !== he && f.reference[E] / 2 - (fe < Q ? Q : J) - C[E] / 2 < 0, K = me ? fe < Q ? fe - Q : fe - le : 0;
    return {
      [_]: b[_] + K,
      data: {
        [_]: he,
        centerOffset: fe - he - K,
        ...me && {
          alignmentOffset: K
        }
      },
      reset: me
    };
  }
}), Vj = function(n) {
  return n === void 0 && (n = {}), {
    name: "flip",
    options: n,
    async fn(l) {
      var r, o;
      const {
        placement: c,
        middlewareData: f,
        rects: p,
        initialPlacement: g,
        platform: m,
        elements: v
      } = l, {
        mainAxis: S = !0,
        crossAxis: x = !0,
        fallbackPlacements: b,
        fallbackStrategy: _ = "bestFit",
        fallbackAxisSideDirection: E = "none",
        flipAlignment: C = !0,
        ...R
      } = Ri(n, l);
      if ((r = f.arrow) != null && r.alignmentOffset)
        return {};
      const j = ul(c), A = Qn(g), D = ul(g) === g, N = await (m.isRTL == null ? void 0 : m.isRTL(v.floating)), z = b || (D || !C ? [fc(g)] : Nj(g)), B = E !== "none";
      !b && B && z.push(...Bj(g, C, E, N));
      const L = [g, ...z], G = await m.detectOverflow(l, R), k = [];
      let Q = ((o = f.flip) == null ? void 0 : o.overflows) || [];
      if (S && k.push(G[j]), x) {
        const he = Oj(c, p, N);
        k.push(G[he[0]], G[he[1]]);
      }
      if (Q = [...Q, {
        placement: c,
        overflows: k
      }], !k.every((he) => he <= 0)) {
        var J, le;
        const he = (((J = f.flip) == null ? void 0 : J.index) || 0) + 1, me = L[he];
        if (me && (!(x === "alignment" ? A !== Qn(me) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        Q.every((Z) => Qn(Z.placement) === A ? Z.overflows[0] > 0 : !0)))
          return {
            data: {
              index: he,
              overflows: Q
            },
            reset: {
              placement: me
            }
          };
        let K = (le = Q.filter((ee) => ee.overflows[0] <= 0).sort((ee, Z) => ee.overflows[1] - Z.overflows[1])[0]) == null ? void 0 : le.placement;
        if (!K)
          switch (_) {
            case "bestFit": {
              var fe;
              const ee = (fe = Q.filter((Z) => {
                if (B) {
                  const se = Qn(Z.placement);
                  return se === A || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  se === "y";
                }
                return !0;
              }).map((Z) => [Z.placement, Z.overflows.filter((se) => se > 0).reduce((se, q) => se + q, 0)]).sort((Z, se) => Z[1] - se[1])[0]) == null ? void 0 : fe[0];
              ee && (K = ee);
              break;
            }
            case "initialPlacement":
              K = g;
              break;
          }
        if (c !== K)
          return {
            reset: {
              placement: K
            }
          };
      }
      return {};
    }
  };
};
function dy(n, l) {
  return {
    top: n.top - l.height,
    right: n.right - l.width,
    bottom: n.bottom - l.height,
    left: n.left - l.width
  };
}
function fy(n) {
  return Tj.some((l) => n[l] >= 0);
}
const Fj = function(n) {
  return n === void 0 && (n = {}), {
    name: "hide",
    options: n,
    async fn(l) {
      const {
        rects: r,
        platform: o
      } = l, {
        strategy: c = "referenceHidden",
        ...f
      } = Ri(n, l);
      switch (c) {
        case "referenceHidden": {
          const p = await o.detectOverflow(l, {
            ...f,
            elementContext: "reference"
          }), g = dy(p, r.reference);
          return {
            data: {
              referenceHiddenOffsets: g,
              referenceHidden: fy(g)
            }
          };
        }
        case "escaped": {
          const p = await o.detectOverflow(l, {
            ...f,
            altBoundary: !0
          }), g = dy(p, r.floating);
          return {
            data: {
              escapedOffsets: g,
              escaped: fy(g)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, A0 = /* @__PURE__ */ new Set(["left", "top"]);
async function Gj(n, l) {
  const {
    placement: r,
    platform: o,
    elements: c
  } = n, f = await (o.isRTL == null ? void 0 : o.isRTL(c.floating)), p = ul(r), g = er(r), m = Qn(r) === "y", v = A0.has(p) ? -1 : 1, S = f && m ? -1 : 1, x = Ri(l, n);
  let {
    mainAxis: b,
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
  return g && typeof E == "number" && (_ = g === "end" ? E * -1 : E), m ? {
    x: _ * S,
    y: b * v
  } : {
    x: b * v,
    y: _ * S
  };
}
const qj = function(n) {
  return n === void 0 && (n = 0), {
    name: "offset",
    options: n,
    async fn(l) {
      var r, o;
      const {
        x: c,
        y: f,
        placement: p,
        middlewareData: g
      } = l, m = await Gj(l, n);
      return p === ((r = g.offset) == null ? void 0 : r.placement) && (o = g.arrow) != null && o.alignmentOffset ? {} : {
        x: c + m.x,
        y: f + m.y,
        data: {
          ...m,
          placement: p
        }
      };
    }
  };
}, $j = function(n) {
  return n === void 0 && (n = {}), {
    name: "shift",
    options: n,
    async fn(l) {
      const {
        x: r,
        y: o,
        placement: c,
        platform: f
      } = l, {
        mainAxis: p = !0,
        crossAxis: g = !1,
        limiter: m = {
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
      } = Ri(n, l), S = {
        x: r,
        y: o
      }, x = await f.detectOverflow(l, v), b = Qn(c), _ = $p(b);
      let E = S[_], C = S[b];
      const R = (A, D) => D0(D + x[A === "y" ? "top" : "left"], D, D - x[A === "y" ? "bottom" : "right"]);
      p && (E = R(_, E)), g && (C = R(b, C));
      const j = m.fn({
        ...l,
        [_]: E,
        [b]: C
      });
      return {
        ...j,
        data: {
          x: j.x - r,
          y: j.y - o,
          enabled: {
            [_]: p,
            [b]: g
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
        x: c,
        y: f,
        placement: p,
        rects: g,
        middlewareData: m
      } = l, {
        offset: v = 0,
        mainAxis: S = !0,
        crossAxis: x = !0
      } = Ri(n, l), b = {
        x: c,
        y: f
      }, _ = Qn(p), E = $p(_);
      let C = b[E], R = b[_];
      const j = Ri(v, l), A = typeof j == "number" ? {
        mainAxis: j,
        crossAxis: 0
      } : {
        mainAxis: (r = j.mainAxis) != null ? r : 0,
        crossAxis: (o = j.crossAxis) != null ? o : 0
      };
      if (S) {
        const z = E === "y" ? "height" : "width", B = g.reference[E] - g.floating[z] + A.mainAxis, L = g.reference[E] + g.reference[z] - A.mainAxis;
        C < B ? C = B : C > L && (C = L);
      }
      if (x) {
        var D, N;
        const z = E === "y" ? "width" : "height", B = A0.has(ul(p)), L = g.reference[_] - g.floating[z] + (B && ((D = m.offset) == null ? void 0 : D[_]) || 0) + (B ? 0 : A.crossAxis), G = g.reference[_] + g.reference[z] + (B ? 0 : ((N = m.offset) == null ? void 0 : N[_]) || 0) - (B ? A.crossAxis : 0);
        R < L ? R = L : R > G && (R = G);
      }
      return {
        [E]: C,
        [_]: R
      };
    }
  };
}, Xj = function(n) {
  return n === void 0 && (n = {}), {
    name: "size",
    options: n,
    async fn(l) {
      const {
        placement: r,
        rects: o,
        platform: c,
        elements: f
      } = l, {
        apply: p = () => {
        },
        ...g
      } = Ri(n, l), m = await c.detectOverflow(l, g), v = ul(r), S = er(r), x = Qn(r) === "y", {
        width: b,
        height: _
      } = o.floating;
      let E, C;
      v === "top" || v === "bottom" ? (E = v, C = S === (await (c.isRTL == null ? void 0 : c.isRTL(f.floating)) ? "start" : "end") ? "left" : "right") : (C = v, E = S === "end" ? "top" : "bottom");
      const R = _ - m.top - m.bottom, j = b - m.left - m.right, A = cl(_ - m[E], R), D = cl(b - m[C], j), N = l.middlewareData.shift, z = !N;
      let B = A, L = D;
      N != null && N.enabled.x && (L = j), N != null && N.enabled.y && (B = R), z && !S && (x ? L = b - 2 * bi(m.left, m.right) : B = _ - 2 * bi(m.top, m.bottom)), await p({
        ...l,
        availableWidth: L,
        availableHeight: B
      });
      const G = await c.getDimensions(f.floating);
      return b !== G.width || _ !== G.height ? {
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
  return O0(n) ? (n.nodeName || "").toLowerCase() : "#document";
}
function $t(n) {
  var l;
  return (n == null || (l = n.ownerDocument) == null ? void 0 : l.defaultView) || window;
}
function Di(n) {
  var l;
  return (l = (O0(n) ? n.ownerDocument : n.document) || window.document) == null ? void 0 : l.documentElement;
}
function O0(n) {
  return Ec() ? n instanceof Node || n instanceof $t(n).Node : !1;
}
function Zn(n) {
  return Ec() ? n instanceof Element || n instanceof $t(n).Element : !1;
}
function gl(n) {
  return Ec() ? n instanceof HTMLElement || n instanceof $t(n).HTMLElement : !1;
}
function py(n) {
  return !Ec() || typeof ShadowRoot > "u" ? !1 : n instanceof ShadowRoot || n instanceof $t(n).ShadowRoot;
}
function jc(n) {
  const {
    overflow: l,
    overflowX: r,
    overflowY: o,
    display: c
  } = Jn(n);
  return /auto|scroll|overlay|hidden|clip/.test(l + o + r) && c !== "inline" && c !== "contents";
}
function Qj(n) {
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
const Kj = /transform|translate|scale|rotate|perspective|filter/, Zj = /paint|layout|strict|content/, kl = (n) => !!n && n !== "none";
let Hf;
function Qp(n) {
  const l = Zn(n) ? Jn(n) : n;
  return kl(l.transform) || kl(l.translate) || kl(l.scale) || kl(l.rotate) || kl(l.perspective) || !Kp() && (kl(l.backdropFilter) || kl(l.filter)) || Kj.test(l.willChange || "") || Zj.test(l.contain || "");
}
function Jj(n) {
  let l = Ul(n);
  for (; gl(l) && !ao(l); ) {
    if (Qp(l))
      return l;
    if (Dc(l))
      return null;
    l = Ul(l);
  }
  return null;
}
function Kp() {
  return Hf == null && (Hf = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Hf;
}
function ao(n) {
  return /^(html|body|#document)$/.test(tr(n));
}
function Jn(n) {
  return $t(n).getComputedStyle(n);
}
function Tc(n) {
  return Zn(n) ? {
    scrollLeft: n.scrollLeft,
    scrollTop: n.scrollTop
  } : {
    scrollLeft: n.scrollX,
    scrollTop: n.scrollY
  };
}
function Ul(n) {
  if (tr(n) === "html")
    return n;
  const l = (
    // Step into the shadow DOM of the parent of a slotted node.
    n.assignedSlot || // DOM Element detected.
    n.parentNode || // ShadowRoot detected.
    py(n) && n.host || // Fallback.
    Di(n)
  );
  return py(l) ? l.host : l;
}
function N0(n) {
  const l = Ul(n);
  return ao(l) ? (n.ownerDocument || n).body : gl(l) && jc(l) ? l : N0(l);
}
function ro(n, l, r) {
  var o;
  l === void 0 && (l = []), r === void 0 && (r = !0);
  const c = N0(n), f = c === ((o = n.ownerDocument) == null ? void 0 : o.body), p = $t(c);
  if (f) {
    const g = up(p);
    return l.concat(p, p.visualViewport || [], jc(c) ? c : [], g && r ? ro(g) : []);
  } else
    return l.concat(c, ro(c, [], r));
}
function up(n) {
  return n.parent && Object.getPrototypeOf(n.parent) ? n.frameElement : null;
}
function M0(n) {
  const l = Jn(n);
  let r = parseFloat(l.width) || 0, o = parseFloat(l.height) || 0;
  const c = gl(n), f = c ? n.offsetWidth : r, p = c ? n.offsetHeight : o, g = dc(r) !== f || dc(o) !== p;
  return g && (r = f, o = p), {
    width: r,
    height: o,
    $: g
  };
}
function Zp(n) {
  return Zn(n) ? n : n.contextElement;
}
function Ga(n) {
  const l = Zp(n);
  if (!gl(l))
    return Si(1);
  const r = l.getBoundingClientRect(), {
    width: o,
    height: c,
    $: f
  } = M0(l);
  let p = (f ? dc(r.width) : r.width) / o, g = (f ? dc(r.height) : r.height) / c;
  return (!p || !Number.isFinite(p)) && (p = 1), (!g || !Number.isFinite(g)) && (g = 1), {
    x: p,
    y: g
  };
}
const Wj = /* @__PURE__ */ Si(0);
function z0(n) {
  const l = $t(n);
  return !Kp() || !l.visualViewport ? Wj : {
    x: l.visualViewport.offsetLeft,
    y: l.visualViewport.offsetTop
  };
}
function eD(n, l, r) {
  return l === void 0 && (l = !1), !!r && l && r === $t(n);
}
function Vl(n, l, r, o) {
  l === void 0 && (l = !1), r === void 0 && (r = !1);
  const c = n.getBoundingClientRect(), f = Zp(n);
  let p = Si(1);
  l && (o ? Zn(o) && (p = Ga(o)) : p = Ga(n));
  const g = eD(f, r, o) ? z0(f) : Si(0);
  let m = (c.left + g.x) / p.x, v = (c.top + g.y) / p.y, S = c.width / p.x, x = c.height / p.y;
  if (f && o) {
    const b = $t(f), _ = Zn(o) ? $t(o) : o;
    let E = b, C = up(E);
    for (; C && _ !== E; ) {
      const R = Ga(C), j = C.getBoundingClientRect(), A = Jn(C), D = j.left + (C.clientLeft + parseFloat(A.paddingLeft)) * R.x, N = j.top + (C.clientTop + parseFloat(A.paddingTop)) * R.y;
      m *= R.x, v *= R.y, S *= R.x, x *= R.y, m += D, v += N, E = $t(C), C = up(E);
    }
  }
  return pc({
    width: S,
    height: x,
    x: m,
    y: v
  });
}
function Ac(n, l) {
  const r = Tc(n).scrollLeft;
  return l ? l.left + r : Vl(Di(n)).left + r;
}
function I0(n, l) {
  const r = n.getBoundingClientRect(), o = r.left + l.scrollLeft - Ac(n, r), c = r.top + l.scrollTop;
  return {
    x: o,
    y: c
  };
}
function tD(n) {
  let {
    elements: l,
    rect: r,
    offsetParent: o,
    strategy: c
  } = n;
  const f = c === "fixed", p = Di(o), g = l ? Dc(l.floating) : !1;
  if (o === p || g && f)
    return r;
  let m = {
    scrollLeft: 0,
    scrollTop: 0
  }, v = Si(1);
  const S = Si(0), x = gl(o);
  if ((x || !f) && ((tr(o) !== "body" || jc(p)) && (m = Tc(o)), x)) {
    const _ = Vl(o);
    v = Ga(o), S.x = _.x + o.clientLeft, S.y = _.y + o.clientTop;
  }
  const b = p && !x && !f ? I0(p, m) : Si(0);
  return {
    width: r.width * v.x,
    height: r.height * v.y,
    x: r.x * v.x - m.scrollLeft * v.x + S.x + b.x,
    y: r.y * v.y - m.scrollTop * v.y + S.y + b.y
  };
}
function nD(n) {
  return n.getClientRects ? Array.from(n.getClientRects()) : [];
}
function iD(n) {
  const l = Tc(n), r = n.ownerDocument.body, o = bi(n.scrollWidth, n.clientWidth, r.scrollWidth, r.clientWidth), c = bi(n.scrollHeight, n.clientHeight, r.scrollHeight, r.clientHeight);
  let f = -l.scrollLeft + Ac(n);
  const p = -l.scrollTop;
  return Jn(r).direction === "rtl" && (f += bi(n.clientWidth, r.clientWidth) - o), {
    width: o,
    height: c,
    x: f,
    y: p
  };
}
const lD = 25;
function aD(n, l, r) {
  r === void 0 && (r = "viewport");
  const o = r === "layoutViewport", c = $t(n), f = Di(n), p = c.visualViewport;
  let g = f.clientWidth, m = f.clientHeight, v = 0, S = 0;
  if (p) {
    const b = !Kp() || l === "fixed";
    o ? b || (v = -p.offsetLeft, S = -p.offsetTop) : (g = p.width, m = p.height, b && (v = p.offsetLeft, S = p.offsetTop));
  }
  if (Ac(f) <= 0) {
    const b = f.ownerDocument, _ = b.body, E = getComputedStyle(_), C = b.compatMode === "CSS1Compat" && parseFloat(E.marginLeft) + parseFloat(E.marginRight) || 0, R = Math.abs(f.clientWidth - _.clientWidth - C), j = getComputedStyle(f).scrollbarGutter === "stable both-edges" ? R / 2 : R;
    j <= lD && (g -= j);
  }
  return {
    width: g,
    height: m,
    x: v,
    y: S
  };
}
function rD(n, l) {
  const r = Vl(n, !0, l === "fixed"), o = r.top + n.clientTop, c = r.left + n.clientLeft, f = Ga(n), p = n.clientWidth * f.x, g = n.clientHeight * f.y, m = c * f.x, v = o * f.y;
  return {
    width: p,
    height: g,
    x: m,
    y: v
  };
}
function gy(n, l, r) {
  let o;
  if (l === "viewport" || l === "layoutViewport")
    o = aD(n, r, l);
  else if (l === "document")
    o = iD(Di(n));
  else if (Zn(l))
    o = rD(l, r);
  else {
    const c = z0(n);
    o = {
      x: l.x - c.x,
      y: l.y - c.y,
      width: l.width,
      height: l.height
    };
  }
  return pc(o);
}
function oD(n, l) {
  const r = l.get(n);
  if (r)
    return r;
  let o = ro(n, [], !1).filter((g) => Zn(g) && tr(g) !== "body"), c = null;
  const f = Jn(n).position === "fixed";
  let p = f ? Ul(n) : n;
  for (; Zn(p) && !ao(p); ) {
    const g = Jn(p), m = Qp(p), v = c ? c.position : f ? "fixed" : "";
    !m && (v === "fixed" || v === "absolute" && g.position === "static") ? o = o.filter((x) => x !== p) : c = g, p = Ul(p);
  }
  return l.set(n, o), o;
}
function sD(n) {
  let {
    element: l,
    boundary: r,
    rootBoundary: o,
    strategy: c
  } = n;
  const p = [...r === "clippingAncestors" ? Dc(l) ? [] : oD(l, this._c) : [].concat(r), o], g = gy(l, p[0], c);
  let m = g.top, v = g.right, S = g.bottom, x = g.left;
  for (let b = 1; b < p.length; b++) {
    const _ = gy(l, p[b], c);
    m = bi(_.top, m), v = cl(_.right, v), S = cl(_.bottom, S), x = bi(_.left, x);
  }
  return {
    width: v - x,
    height: S - m,
    x,
    y: m
  };
}
function cD(n) {
  const {
    width: l,
    height: r
  } = M0(n);
  return {
    width: l,
    height: r
  };
}
function uD(n, l, r) {
  const o = gl(l), c = Di(l), f = r === "fixed", p = Vl(n, !0, f, l);
  let g = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const m = Si(0);
  if ((o || !f) && ((tr(l) !== "body" || jc(c)) && (g = Tc(l)), o)) {
    const b = Vl(l, !0, f, l);
    m.x = b.x + l.clientLeft, m.y = b.y + l.clientTop;
  }
  !o && c && (m.x = Ac(c));
  const v = c && !o && !f ? I0(c, g) : Si(0), S = p.left + g.scrollLeft - m.x - v.x, x = p.top + g.scrollTop - m.y - v.y;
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
function my(n, l) {
  if (!gl(n) || Jn(n).position === "fixed")
    return null;
  if (l)
    return l(n);
  let r = n.offsetParent;
  return Di(n) === r && (r = r.ownerDocument.body), r;
}
function B0(n, l) {
  const r = $t(n);
  if (Dc(n))
    return r;
  if (!gl(n)) {
    let c = Ul(n);
    for (; c && !ao(c); ) {
      if (Zn(c) && !Pf(c))
        return c;
      c = Ul(c);
    }
    return r;
  }
  let o = my(n, l);
  for (; o && Qj(o) && Pf(o); )
    o = my(o, l);
  return o && ao(o) && Pf(o) && !Qp(o) ? r : o || Jj(n) || r;
}
const dD = async function(n) {
  const l = this.getOffsetParent || B0, r = this.getDimensions, o = await r(n.floating);
  return {
    reference: uD(n.reference, await l(n.floating), n.strategy),
    floating: {
      x: 0,
      y: 0,
      width: o.width,
      height: o.height
    }
  };
};
function fD(n) {
  return Jn(n).direction === "rtl";
}
const pD = {
  convertOffsetParentRelativeRectToViewportRelativeRect: tD,
  getDocumentElement: Di,
  getClippingRect: sD,
  getOffsetParent: B0,
  getElementRects: dD,
  getClientRects: nD,
  getDimensions: cD,
  getScale: Ga,
  isElement: Zn,
  isRTL: fD
};
function H0(n, l) {
  return n.x === l.x && n.y === l.y && n.width === l.width && n.height === l.height;
}
function gD(n, l, r) {
  let o = null, c;
  const f = Di(n);
  function p() {
    var S;
    clearTimeout(c), (S = o) == null || S.disconnect(), o = null;
  }
  function g(S, x) {
    S === void 0 && (S = !1), x === void 0 && (x = 1), p();
    const b = n.getBoundingClientRect(), {
      left: _,
      top: E,
      width: C,
      height: R
    } = b;
    if (S || l(), !C || !R)
      return;
    const j = Ws(E), A = Ws(f.clientWidth - (_ + C)), D = Ws(f.clientHeight - (E + R)), N = Ws(_), B = {
      rootMargin: -j + "px " + -A + "px " + -D + "px " + -N + "px",
      threshold: bi(0, cl(1, x)) || 1
    };
    let L = !0;
    function G(k) {
      const Q = k[0].intersectionRatio;
      if (!H0(b, n.getBoundingClientRect()))
        return g();
      if (Q !== x) {
        if (!L)
          return g();
        Q ? g(!1, Q) : c = setTimeout(() => {
          g(!1, 1e-7);
        }, 1e3);
      }
      L = !1;
    }
    try {
      o = new IntersectionObserver(G, {
        ...B,
        // Handle <iframe>s
        root: f.ownerDocument
      });
    } catch {
      o = new IntersectionObserver(G, B);
    }
    o.observe(n);
  }
  const m = $t(n), v = () => g(r);
  return m.addEventListener("resize", v), g(!0), () => {
    m.removeEventListener("resize", v), p();
  };
}
function mD(n, l, r, o) {
  o === void 0 && (o = {});
  const {
    ancestorScroll: c = !0,
    ancestorResize: f = !0,
    elementResize: p = typeof ResizeObserver == "function",
    layoutShift: g = typeof IntersectionObserver == "function",
    animationFrame: m = !1
  } = o, v = Zp(n), S = c || f ? [...v ? ro(v) : [], ...l ? ro(l) : []] : [];
  S.forEach((j) => {
    c && j.addEventListener("scroll", r), f && j.addEventListener("resize", r);
  });
  const x = v && g ? gD(v, r, f) : null;
  let b = -1, _ = null;
  p && (_ = new ResizeObserver((j) => {
    let [A] = j;
    A && A.target === v && _ && l && (_.unobserve(l), cancelAnimationFrame(b), b = requestAnimationFrame(() => {
      var D;
      (D = _) == null || D.observe(l);
    })), r();
  }), v && !m && _.observe(v), l && _.observe(l));
  let E, C = m ? Vl(n) : null;
  m && R();
  function R() {
    const j = Vl(n);
    C && !H0(C, j) && r(), C = j, E = requestAnimationFrame(R);
  }
  return r(), () => {
    var j;
    S.forEach((A) => {
      c && A.removeEventListener("scroll", r), f && A.removeEventListener("resize", r);
    }), x == null || x(), (j = _) == null || j.disconnect(), _ = null, m && cancelAnimationFrame(E);
  };
}
const hD = qj, vD = $j, xD = Vj, yD = Xj, bD = Fj, hy = Uj, SD = Yj, _D = (n, l, r) => {
  const o = /* @__PURE__ */ new Map(), c = r ?? {}, f = {
    ...pD,
    ...c.platform,
    _c: o
  };
  return kj(n, l, {
    ...c,
    platform: f
  });
};
var wD = typeof document < "u", CD = function() {
}, oc = wD ? y.useLayoutEffect : CD;
function gc(n, l) {
  if (n === l)
    return !0;
  if (typeof n != typeof l)
    return !1;
  if (typeof n == "function" && n.toString() === l.toString())
    return !0;
  let r, o, c;
  if (n && l && typeof n == "object") {
    if (Array.isArray(n)) {
      if (r = n.length, r !== l.length) return !1;
      for (o = r; o-- !== 0; )
        if (!gc(n[o], l[o]))
          return !1;
      return !0;
    }
    if (c = Object.keys(n), r = c.length, r !== Object.keys(l).length)
      return !1;
    for (o = r; o-- !== 0; )
      if (!{}.hasOwnProperty.call(l, c[o]))
        return !1;
    for (o = r; o-- !== 0; ) {
      const f = c[o];
      if (!(f === "_owner" && n.$$typeof) && !gc(n[f], l[f]))
        return !1;
    }
    return !0;
  }
  return n !== n && l !== l;
}
function P0(n) {
  return typeof window > "u" ? 1 : (n.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function vy(n, l) {
  const r = P0(n);
  return Math.round(l * r) / r;
}
function Lf(n) {
  const l = y.useRef(n);
  return oc(() => {
    l.current = n;
  }), l;
}
function RD(n) {
  n === void 0 && (n = {});
  const {
    placement: l = "bottom",
    strategy: r = "absolute",
    middleware: o = [],
    platform: c,
    elements: {
      reference: f,
      floating: p
    } = {},
    transform: g = !0,
    whileElementsMounted: m,
    open: v
  } = n, [S, x] = y.useState({
    x: 0,
    y: 0,
    strategy: r,
    placement: l,
    middlewareData: {},
    isPositioned: !1
  }), [b, _] = y.useState(o);
  gc(b, o) || _(o);
  const [E, C] = y.useState(null), [R, j] = y.useState(null), A = y.useCallback((Z) => {
    Z !== B.current && (B.current = Z, C(Z));
  }, []), D = y.useCallback((Z) => {
    Z !== L.current && (L.current = Z, j(Z));
  }, []), N = f || E, z = p || R, B = y.useRef(null), L = y.useRef(null), G = y.useRef(S), k = m != null, Q = Lf(m), J = Lf(c), le = Lf(v), fe = y.useCallback(() => {
    if (!B.current || !L.current)
      return;
    const Z = {
      placement: l,
      strategy: r,
      middleware: b
    };
    J.current && (Z.platform = J.current), _D(B.current, L.current, Z).then((se) => {
      const q = {
        ...se,
        // The floating element's position may be recomputed while it's closed
        // but still mounted (such as when transitioning out). To ensure
        // `isPositioned` will be `false` initially on the next open, avoid
        // setting it to `true` when `open === false` (must be specified).
        isPositioned: le.current !== !1
      };
      he.current && !gc(G.current, q) && (G.current = q, Yl.flushSync(() => {
        x(q);
      }));
    });
  }, [b, l, r, J, le]);
  oc(() => {
    v === !1 && G.current.isPositioned && (G.current.isPositioned = !1, x((Z) => ({
      ...Z,
      isPositioned: !1
    })));
  }, [v]);
  const he = y.useRef(!1);
  oc(() => (he.current = !0, () => {
    he.current = !1;
  }), []), oc(() => {
    if (N && (B.current = N), z && (L.current = z), N && z) {
      if (Q.current)
        return Q.current(N, z, fe);
      fe();
    }
  }, [N, z, fe, Q, k]);
  const me = y.useMemo(() => ({
    reference: B,
    floating: L,
    setReference: A,
    setFloating: D
  }), [A, D]), K = y.useMemo(() => ({
    reference: N,
    floating: z
  }), [N, z]), ee = y.useMemo(() => {
    const Z = {
      position: r,
      left: 0,
      top: 0
    };
    if (!K.floating)
      return Z;
    const se = vy(K.floating, S.x), q = vy(K.floating, S.y);
    return g ? {
      ...Z,
      transform: "translate(" + se + "px, " + q + "px)",
      ...P0(K.floating) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: r,
      left: se,
      top: q
    };
  }, [r, g, K.floating, S.x, S.y]);
  return y.useMemo(() => ({
    ...S,
    update: fe,
    refs: me,
    elements: K,
    floatingStyles: ee
  }), [S, fe, me, K, ee]);
}
const ED = (n) => {
  function l(r) {
    return {}.hasOwnProperty.call(r, "current");
  }
  return {
    name: "arrow",
    options: n,
    fn(r) {
      const {
        element: o,
        padding: c
      } = typeof n == "function" ? n(r) : n;
      return o && l(o) ? o.current != null ? hy({
        element: o.current,
        padding: c
      }).fn(r) : {} : o ? hy({
        element: o,
        padding: c
      }).fn(r) : {};
    }
  };
}, jD = (n, l) => {
  const r = hD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, DD = (n, l) => {
  const r = vD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, TD = (n, l) => ({
  fn: SD(n).fn,
  options: [n, l]
}), AD = (n, l) => {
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
  const r = bD(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
}, MD = (n, l) => {
  const r = ED(n);
  return {
    name: r.name,
    fn: r.fn,
    options: [n, l]
  };
};
var zD = Object.defineProperty, al = (n, l) => zD(n, "name", { value: l, configurable: !0 }), xy = {
  Partial: "partial"
}, yy = {
  Optimized: "optimized",
  Always: "always"
}, L0 = "Popper", [k0, U0] = /* @__PURE__ */ $l(L0), [ID, V0] = k0(L0), BD = /* @__PURE__ */ al((n) => {
  const { __scopePopper: l, children: r } = n, [o, c] = y.useState(null), [f, p] = y.useState(void 0);
  return /* @__PURE__ */ d.jsx(
    ID,
    {
      scope: l,
      anchor: o,
      onAnchorChange: c,
      placementState: f,
      setPlacementState: p,
      children: r
    }
  );
}, "Popper"), HD = "PopperAnchor", PD = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    const { __scopePopper: o, virtualRef: c, ...f } = l, p = V0(HD, o), g = y.useRef(null), m = p.onAnchorChange, v = y.useCallback(
      (C) => {
        g.current = C, C && m(C);
      },
      [m]
    ), S = nt(r, v), x = y.useRef(null);
    y.useEffect(() => {
      if (!c)
        return;
      const C = x.current;
      x.current = c.current, C !== x.current && m(x.current);
    });
    const b = p.placementState && Oc(p.placementState), _ = b == null ? void 0 : b[0], E = b == null ? void 0 : b[1];
    return c ? null : /* @__PURE__ */ d.jsx(
      ut.div,
      {
        "data-radix-popper-side": _,
        "data-radix-popper-align": E,
        ...f,
        ref: S
      }
    );
  }, "PopperAnchor")
), F0 = "PopperContent", [LD, eA] = k0(F0), kD = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    var Ee, ae, ne, de, Ce, Oe, ze;
    const {
      __scopePopper: o,
      side: c = "bottom",
      sideOffset: f = 0,
      align: p = "center",
      alignOffset: g = 0,
      arrowPadding: m = 0,
      avoidCollisions: v = !0,
      collisionBoundary: S = [],
      collisionPadding: x = 0,
      sticky: b = xy.Partial,
      hideWhenDetached: _ = !1,
      updatePositionStrategy: E = yy.Optimized,
      onPlaced: C,
      ...R
    } = l, j = V0(F0, o), [A, D] = y.useState(null), N = nt(r, D), [z, B] = y.useState(null), L = Np(z), G = (L == null ? void 0 : L.width) ?? 0, k = (L == null ? void 0 : L.height) ?? 0, Q = c + (p !== "center" ? "-" + p : ""), J = typeof x == "number" ? x : { top: 0, right: 0, bottom: 0, left: 0, ...x }, le = Array.isArray(S) ? S : [S], fe = le.length > 0, he = {
      padding: J,
      boundary: le.filter(G0),
      // with `strategy: 'fixed'`, this is the only way to get it to respect boundaries
      altBoundary: fe
    }, { refs: me, floatingStyles: K, placement: ee, isPositioned: Z, middlewareData: se } = RD({
      // default to `fixed` strategy so users don't have to pick and we also avoid focus scroll issues
      strategy: "fixed",
      placement: Q,
      whileElementsMounted: /* @__PURE__ */ al((...yt) => mD(...yt, {
        animationFrame: E === yy.Always
      }), "whileElementsMounted"),
      elements: {
        reference: j.anchor
      },
      middleware: [
        jD({ mainAxis: f + k, alignmentAxis: g }),
        v && DD({
          mainAxis: !0,
          crossAxis: !1,
          // Spread rather than passing `limiter: undefined`, which
          // `exactOptionalPropertyTypes` rejects for Floating UI's optional option.
          ...b === xy.Partial ? { limiter: TD() } : {},
          ...he
        }),
        v && AD({ ...he }),
        OD({
          ...he,
          apply: /* @__PURE__ */ al(({ elements: yt, rects: We, availableWidth: Le, availableHeight: fn }) => {
            const { width: hl, height: In } = We.reference, ni = yt.floating.style;
            ni.setProperty("--radix-popper-available-width", `${Le}px`), ni.setProperty("--radix-popper-available-height", `${fn}px`), ni.setProperty("--radix-popper-anchor-width", `${hl}px`), ni.setProperty("--radix-popper-anchor-height", `${In}px`);
          }, "apply")
        }),
        z && MD({ element: z, padding: m }),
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
        ND(
          fe ? { strategy: "referenceHidden", ...he } : {
            strategy: "referenceHidden",
            padding: he.padding,
            altBoundary: he.altBoundary
          }
        )
      ]
    }), q = j.setPlacementState;
    ct(() => (q(ee), () => {
      q(void 0);
    }), [ee, q]);
    const [re, Re] = Oc(ee), ce = Kn(C);
    ct(() => {
      Z && (ce == null || ce());
    }, [Z, ce]);
    const O = (Ee = se.arrow) == null ? void 0 : Ee.x, X = (ae = se.arrow) == null ? void 0 : ae.y, te = ((ne = se.arrow) == null ? void 0 : ne.centerOffset) !== 0, [oe, xe] = y.useState();
    return ct(() => {
      A && xe(window.getComputedStyle(A).zIndex);
    }, [A]), /* @__PURE__ */ d.jsx(
      "div",
      {
        ref: me.setFloating,
        "data-radix-popper-content-wrapper": "",
        style: {
          ...K,
          transform: Z ? K.transform : "translate(0, -200%)",
          // keep off the page when measuring
          minWidth: "max-content",
          zIndex: oe,
          "--radix-popper-transform-origin": [
            (de = se.transformOrigin) == null ? void 0 : de.x,
            (Ce = se.transformOrigin) == null ? void 0 : Ce.y
          ].join(" "),
          // hide the content if using the hide middleware and should be hidden
          // set visibility to hidden and disable pointer events so the UI behaves
          // as if the PopperContent isn't there at all
          ...((Oe = se.hide) == null ? void 0 : Oe.referenceHidden) && {
            visibility: "hidden",
            pointerEvents: "none"
          }
        },
        dir: l.dir,
        children: /* @__PURE__ */ d.jsx(
          LD,
          {
            scope: o,
            placedSide: re,
            placedAlign: Re,
            onArrowChange: B,
            arrowX: O,
            arrowY: X,
            shouldHideArrow: te,
            children: /* @__PURE__ */ d.jsx(
              ut.div,
              {
                "data-side": re,
                "data-align": Re,
                ...R,
                ref: N,
                style: {
                  ...R.style,
                  // if the PopperContent hasn't been placed yet (not all
                  // measurements done) we prevent animations so that users'
                  // animations don't kick in too early from the wrong sides.
                  animation: Z ? (ze = R.style) == null ? void 0 : ze.animation : "none"
                }
              }
            )
          }
        )
      }
    );
  }, "PopperContent")
);
function G0(n) {
  return n !== null;
}
al(G0, "isNotNull");
var UD = /* @__PURE__ */ al((n) => ({
  name: "transformOrigin",
  options: n,
  fn(l) {
    var R, j, A;
    const { placement: r, rects: o, middlewareData: c } = l, p = ((R = c.arrow) == null ? void 0 : R.centerOffset) !== 0, g = p ? 0 : n.arrowWidth, m = p ? 0 : n.arrowHeight, [v, S] = Oc(r), x = { start: "0%", center: "50%", end: "100%" }[S], b = (((j = c.arrow) == null ? void 0 : j.x) ?? 0) + g / 2, _ = (((A = c.arrow) == null ? void 0 : A.y) ?? 0) + m / 2;
    let E = "", C = "";
    return v === "bottom" ? (E = p ? x : `${b}px`, C = `${-m}px`) : v === "top" ? (E = p ? x : `${b}px`, C = `${o.floating.height + m}px`) : v === "right" ? (E = `${-m}px`, C = p ? x : `${_}px`) : v === "left" && (E = `${o.floating.width + m}px`, C = p ? x : `${_}px`), { data: { x: E, y: C } };
  }
}), "transformOrigin");
function Oc(n) {
  const [l, r = "center"] = n.split("-");
  return [l, r];
}
al(Oc, "getSideAndAlignFromPlacement");
var VD = Object.freeze({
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
}), FD = Object.defineProperty, q0 = (n, l) => FD(n, "name", { value: l, configurable: !0 });
function GD(n, l) {
  return n.width === l.width && n.height === l.height && n.top === l.top && n.right === l.right && n.bottom === l.bottom && n.left === l.left;
}
q0(GD, "rectEquals");
function dp(n, [l, r]) {
  return Math.min(r, Math.max(l, n));
}
q0(dp, "clamp");
var qD = Object.defineProperty, Ye = (n, l) => qD(n, "name", { value: l, configurable: !0 }), by = {
  ItemAligned: "item-aligned",
  Popper: "popper"
}, $D = {
  RTL: "rtl"
}, YD = [" ", "Enter", "ArrowUp", "ArrowDown"], XD = [" ", "Enter"], $a = "Select", [Nc, Jp, QD] = /* @__PURE__ */ S0($a), [Xl, tA] = /* @__PURE__ */ $l($a, [
  QD,
  U0
]), Wp = U0(), [KD, ml] = Xl($a), [ZD, JD] = Xl($a);
function $0(n) {
  const {
    __scopeSelect: l,
    children: r,
    open: o,
    defaultOpen: c,
    onOpenChange: f,
    value: p,
    defaultValue: g,
    onValueChange: m,
    dir: v,
    name: S,
    autoComplete: x,
    disabled: b,
    required: _,
    form: E,
    // @ts-expect-error internal render prop used by `Select` to compose its default parts
    internal_do_not_use_render: C
  } = n, R = Wp(l), [j, A] = y.useState(null), [D, N] = y.useState(null), [z, B] = y.useState(!1), L = j0(v), [G, k] = io({
    prop: o,
    defaultProp: c ?? !1,
    onChange: f,
    caller: $a
  }), [Q, J] = io({
    prop: p,
    defaultProp: g,
    onChange: m,
    caller: $a
  }), le = y.useRef(null), fe = y.useRef(!1), [he, me] = y.useState(null), K = /* @__PURE__ */ Ye((te) => {
    me({
      value: te,
      hasConsumerStoppedPropagation: fe.current
    }), J(te);
  }, "handleUserSelect"), ee = y.useRef(Q);
  y.useEffect(() => {
    const te = E ? j == null ? void 0 : j.ownerDocument.getElementById(E) : j == null ? void 0 : j.form;
    if (te instanceof HTMLFormElement) {
      const oe = /* @__PURE__ */ Ye(() => J(ee.current), "reset");
      return te.addEventListener("reset", oe), () => te.removeEventListener("reset", oe);
    }
  }, [E, j, J]);
  const Z = j ? !!E || !!j.closest("form") : !0, [se, q] = y.useState(/* @__PURE__ */ new Set()), re = qa(), Re = Array.from(se).map((te) => te.props.value).join(";"), ce = y.useCallback((te) => {
    q((oe) => new Set(oe).add(te));
  }, []), O = y.useCallback((te) => {
    q((oe) => {
      const xe = new Set(oe);
      return xe.delete(te), xe;
    });
  }, []), X = {
    required: _,
    trigger: j,
    onTriggerChange: A,
    valueNode: D,
    onValueNodeChange: N,
    valueNodeHasChildren: z,
    onValueNodeHasChildrenChange: B,
    contentId: re,
    value: Q,
    onValueChange: J,
    hasConsumerStoppedPropagationRef: fe,
    userSelection: he,
    onUserSelect: K,
    open: G,
    onOpenChange: k,
    dir: L,
    triggerPointerDownPosRef: le,
    disabled: b,
    name: S,
    autoComplete: x,
    form: E,
    nativeOptions: se,
    nativeSelectKey: Re,
    isFormControl: Z
  };
  return /* @__PURE__ */ d.jsx(BD, { ...R, children: /* @__PURE__ */ d.jsx(KD, { scope: l, ...X, children: /* @__PURE__ */ d.jsx(Nc.Provider, { scope: l, children: /* @__PURE__ */ d.jsx(
    ZD,
    {
      scope: l,
      onNativeOptionAdd: ce,
      onNativeOptionRemove: O,
      children: Q0(C) ? C(X) : r
    }
  ) }) }) });
}
Ye($0, "SelectProvider");
var WD = /* @__PURE__ */ Ye((n) => {
  const { __scopeSelect: l, children: r, ...o } = n;
  return /* @__PURE__ */ d.jsx(
    $0,
    {
      __scopeSelect: l,
      ...o,
      internal_do_not_use_render: ({ isFormControl: c }) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
        r,
        c ? /* @__PURE__ */ d.jsx(
          CT,
          {
            __scopeSelect: l
          }
        ) : null
      ] })
    }
  );
}, "Select"), eT = "SelectTrigger", tT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, disabled: c = !1, ...f } = l, p = Wp(o), g = ml(eT, o), m = g.disabled || c, v = nt(r, g.onTriggerChange), S = Jp(o), x = y.useRef("touch"), [b, _, E] = eg((R) => {
      const j = S().filter((N) => !N.disabled), A = j.find((N) => N.value === g.value), D = tg(j, R, A);
      D !== void 0 && g.onUserSelect(D.value);
    }), C = /* @__PURE__ */ Ye((R) => {
      m || (g.onOpenChange(!0), E()), R && (g.triggerPointerDownPosRef.current = {
        x: Math.round(R.pageX),
        y: Math.round(R.pageY)
      });
    }, "handleOpen");
    return /* @__PURE__ */ d.jsx(PD, { asChild: !0, ...p, children: /* @__PURE__ */ d.jsx(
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
        disabled: m,
        "data-disabled": m ? "" : void 0,
        "data-placeholder": go(g.value) ? "" : void 0,
        ...f,
        ref: v,
        onClick: Je(f.onClick, (R) => {
          R.currentTarget.focus(), x.current !== "mouse" && C(R);
        }),
        onPointerDown: Je(f.onPointerDown, (R) => {
          x.current = R.pointerType;
          const j = R.target;
          j.hasPointerCapture(R.pointerId) && j.releasePointerCapture(R.pointerId), R.button === 0 && R.ctrlKey === !1 && R.pointerType === "mouse" && (C(R), R.preventDefault());
        }),
        onKeyDown: Je(f.onKeyDown, (R) => {
          const j = b.current !== "";
          !(R.ctrlKey || R.altKey || R.metaKey) && R.key.length === 1 && (g.hasConsumerStoppedPropagationRef.current = R.isPropagationStopped(), _(R.key)), !(j && R.key === " ") && YD.includes(R.key) && (C(), R.preventDefault());
        })
      }
    ) });
  }, "SelectTrigger")
), nT = "SelectValue", iT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, className: c, style: f, children: p, placeholder: g = "", ...m } = l, v = ml(nT, o), { onValueNodeHasChildrenChange: S } = v, x = p !== void 0, b = nt(r, v.onValueNodeChange);
    ct(() => {
      S(x);
    }, [S, x]);
    const _ = go(v.value);
    return /* @__PURE__ */ d.jsx(
      ut.span,
      {
        ...m,
        asChild: _ ? !1 : m.asChild,
        ref: b,
        style: { pointerEvents: "none" },
        children: /* @__PURE__ */ d.jsx(y.Fragment, { children: _ ? g : p }, _ ? "placeholder" : "value")
      }
    );
  }, "SelectValue")
), lT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, children: c, ...f } = l;
    return /* @__PURE__ */ d.jsx(ut.span, { "aria-hidden": !0, ...f, ref: r, children: c || "▼" });
  }, "SelectIcon")
), aT = "SelectPortal", [rT, oT] = Xl(aT, {
  forceMount: void 0
}), sT = /* @__PURE__ */ Ye((n) => {
  const { __scopeSelect: l, forceMount: r, ...o } = n;
  return /* @__PURE__ */ d.jsx(rT, { scope: n.__scopeSelect, forceMount: r, children: /* @__PURE__ */ d.jsx(a0, { asChild: !0, ...o }) });
}, "SelectPortal"), Fl = "SelectContent", cT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const o = oT(Fl, l.__scopeSelect), { forceMount: c = o.forceMount, ...f } = l, p = ml(Fl, l.__scopeSelect), [g, m] = y.useState();
    return ct(() => {
      m(new DocumentFragment());
    }, []), /* @__PURE__ */ d.jsx(po, { present: c || p.open, children: ({ present: v }) => v ? /* @__PURE__ */ d.jsx(fT, { ...f, ref: r }) : /* @__PURE__ */ d.jsx(uT, { ...f, fragment: g }) });
  }, "SelectContent")
), uT = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const { __scopeSelect: o, children: c, fragment: f } = l;
  return f ? Yl.createPortal(
    /* @__PURE__ */ d.jsx(Y0, { scope: o, children: /* @__PURE__ */ d.jsx(Nc.Slot, { scope: o, children: /* @__PURE__ */ d.jsx("div", { ref: r, children: c }) }) }),
    f
  ) : null;
}, "SelectContentFragment")), Nn = 10, [Y0, Mc] = Xl(Fl), dT = /* @__PURE__ */ sl("SelectContent.RemoveScroll"), fT = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o } = l, {
      position: c = by.ItemAligned,
      onCloseAutoFocus: f,
      onEscapeKeyDown: p,
      onPointerDownOutside: g,
      //
      // PopperContent props
      side: m,
      sideOffset: v,
      align: S,
      alignOffset: x,
      arrowPadding: b,
      collisionBoundary: _,
      collisionPadding: E,
      sticky: C,
      hideWhenDetached: R,
      avoidCollisions: j,
      //
      ...A
    } = l, D = ml(Fl, o), [N, z] = y.useState(null), [B, L] = y.useState(null), G = nt(r, z), [k, Q] = y.useState(null), [J, le] = y.useState(
      null
    ), fe = Jp(o), [he, me] = y.useState(!1), K = y.useRef(!1), ee = y.useRef(!1), Z = y.useRef(!1);
    y.useEffect(() => {
      if (N) {
        const ae = N.ownerDocument;
        return Cc(/* @__PURE__ */ new Set([N]), ae.body);
      }
    }, [N]), _c();
    const se = y.useCallback(
      (ae) => {
        const [ne, ...de] = fe().map((ze) => ze.ref.current), [Ce] = de.slice(-1), Oe = document.activeElement;
        for (const ze of ae)
          if (ze === Oe || (ze == null || ze.scrollIntoView({ block: "nearest" }), ze === ne && B && (B.scrollTop = 0), ze === Ce && B && (B.scrollTop = B.scrollHeight), ze == null || ze.focus(), document.activeElement !== Oe)) return;
      },
      [fe, B]
    ), q = y.useCallback(
      () => se([k, N]),
      [se, k, N]
    );
    y.useEffect(() => {
      he && q();
    }, [he, q]);
    const { onOpenChange: re, triggerPointerDownPosRef: Re } = D;
    y.useEffect(() => {
      if (N) {
        let ae = { x: 0, y: 0 };
        const ne = /* @__PURE__ */ Ye((Ce) => {
          var Oe, ze;
          ae = {
            x: Math.abs(Math.round(Ce.pageX) - (((Oe = Re.current) == null ? void 0 : Oe.x) ?? 0)),
            y: Math.abs(Math.round(Ce.pageY) - (((ze = Re.current) == null ? void 0 : ze.y) ?? 0))
          };
        }, "handlePointerMove"), de = /* @__PURE__ */ Ye((Ce) => {
          ae.x <= 10 && ae.y <= 10 ? Ce.preventDefault() : Ce.composedPath().includes(N) || re(!1), document.removeEventListener("pointermove", ne), Re.current = null;
        }, "handlePointerUp");
        return Re.current !== null && (document.addEventListener("pointermove", ne), document.addEventListener("pointerup", de, { capture: !0, once: !0 })), () => {
          document.removeEventListener("pointermove", ne), document.removeEventListener("pointerup", de, { capture: !0 });
        };
      }
    }, [N, re, Re]), y.useEffect(() => {
      const ae = /* @__PURE__ */ Ye(() => re(!1), "close");
      return window.addEventListener("blur", ae), window.addEventListener("resize", ae), () => {
        window.removeEventListener("blur", ae), window.removeEventListener("resize", ae);
      };
    }, [re]);
    const [ce, O] = eg((ae) => {
      const ne = fe().filter((Oe) => !Oe.disabled), de = ne.find((Oe) => Oe.ref.current === document.activeElement), Ce = tg(ne, ae, de);
      Ce && setTimeout(() => {
        var Oe;
        return (Oe = Ce.ref.current) == null ? void 0 : Oe.focus();
      });
    }), X = y.useCallback(
      (ae, ne, de) => {
        const Ce = !ee.current;
        Ce && (ee.current = !0);
        const Oe = !K.current && !de;
        D.value !== void 0 && D.value === ne || Oe ? (Q(ae), Oe && (K.current = !0)) : Ce && Q(ae);
      },
      [D.value]
    ), te = y.useCallback(() => N == null ? void 0 : N.focus(), [N]), oe = y.useCallback(
      (ae, ne, de) => {
        if (!ae) return;
        const Ce = !Z.current;
        Ce && (Z.current = !0);
        const Oe = !K.current && !de;
        (D.value !== void 0 && D.value === ne || Oe || Ce) && le(ae);
      },
      [D.value]
    ), xe = c === by.Popper ? Sy : pT, Ee = xe === Sy ? {
      side: m,
      sideOffset: v,
      align: S,
      alignOffset: x,
      arrowPadding: b,
      collisionBoundary: _,
      collisionPadding: E,
      sticky: C,
      hideWhenDetached: R,
      avoidCollisions: j
    } : {};
    return /* @__PURE__ */ d.jsx(
      Y0,
      {
        scope: o,
        content: N,
        viewport: B,
        onViewportChange: L,
        itemRefCallback: X,
        selectedItem: k,
        onItemLeave: te,
        itemTextRefCallback: oe,
        focusSelectedItem: q,
        selectedItemText: J,
        position: c,
        isPositioned: he,
        searchRef: ce,
        children: /* @__PURE__ */ d.jsx(kp, { as: dT, allowPinchZoom: !0, children: /* @__PURE__ */ d.jsx(
          Qb,
          {
            asChild: !0,
            trapped: D.open,
            onMountAutoFocus: (ae) => {
              ae.preventDefault();
            },
            onUnmountAutoFocus: Je(f, (ae) => {
              var ne;
              (ne = D.trigger) == null || ne.focus({ preventScroll: !0 }), ae.preventDefault();
            }),
            children: /* @__PURE__ */ d.jsx(
              qb,
              {
                asChild: !0,
                disableOutsidePointerEvents: !0,
                onEscapeKeyDown: p,
                onPointerDownOutside: g,
                onFocusOutside: (ae) => ae.preventDefault(),
                onDismiss: () => D.onOpenChange(!1),
                children: /* @__PURE__ */ d.jsx(
                  xe,
                  {
                    role: "listbox",
                    id: D.contentId,
                    "data-state": D.open ? "open" : "closed",
                    dir: D.dir,
                    onContextMenu: (ae) => ae.preventDefault(),
                    ...A,
                    ...Ee,
                    onPlaced: () => me(!0),
                    ref: G,
                    style: {
                      // flex layout so we can place the scroll buttons properly
                      display: "flex",
                      flexDirection: "column",
                      // reset the outline by default as the content MAY get focused
                      outline: "none",
                      ...A.style
                    },
                    onKeyDown: Je(A.onKeyDown, (ae) => {
                      const ne = ae.ctrlKey || ae.altKey || ae.metaKey;
                      if (ae.key === "Tab" && ae.preventDefault(), !ne && ae.key.length === 1 && O(ae.key), ["ArrowUp", "ArrowDown", "Home", "End"].includes(ae.key)) {
                        let Ce = fe().filter((Oe) => !Oe.disabled).map((Oe) => Oe.ref.current);
                        if (["ArrowUp", "End"].includes(ae.key) && (Ce = Ce.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(ae.key)) {
                          const Oe = ae.target, ze = Ce.indexOf(Oe);
                          Ce = Ce.slice(ze + 1);
                        }
                        setTimeout(() => se(Ce)), ae.preventDefault();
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
), pT = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const { __scopeSelect: o, onPlaced: c, ...f } = l, p = ml(Fl, o), g = Mc(Fl, o), [m, v] = y.useState(null), [S, x] = y.useState(null), b = nt(r, x), _ = Jp(o), E = y.useRef(!1), C = y.useRef(!0), { viewport: R, selectedItem: j, selectedItemText: A, focusSelectedItem: D } = g, N = y.useCallback(() => {
    if (p.trigger && p.valueNode && m && S && R && j && A) {
      const G = p.trigger.getBoundingClientRect(), k = S.getBoundingClientRect(), Q = p.valueNode.getBoundingClientRect(), J = A.getBoundingClientRect();
      if (p.dir !== $D.RTL) {
        const de = J.left - k.left, Ce = Q.left - de, Oe = G.left - Ce, ze = G.width + Oe, yt = Math.max(ze, k.width), We = window.innerWidth - Nn, Le = dp(Ce, [
          Nn,
          // Prevents the content from going off the starting edge of the
          // viewport. It may still go off the ending edge, but this can be
          // controlled by the user since they may want to manage overflow in a
          // specific way.
          // https://github.com/radix-ui/primitives/issues/2049
          Math.max(Nn, We - yt)
        ]);
        m.style.minWidth = ze + "px", m.style.left = Le + "px";
      } else {
        const de = k.right - J.right, Ce = window.innerWidth - Q.right - de, Oe = window.innerWidth - G.right - Ce, ze = G.width + Oe, yt = Math.max(ze, k.width), We = window.innerWidth - Nn, Le = dp(Ce, [
          Nn,
          Math.max(Nn, We - yt)
        ]);
        m.style.minWidth = ze + "px", m.style.right = Le + "px";
      }
      const le = _(), fe = window.innerHeight - Nn * 2, he = R.scrollHeight, me = window.getComputedStyle(S), K = parseInt(me.borderTopWidth, 10), ee = parseInt(me.paddingTop, 10), Z = parseInt(me.borderBottomWidth, 10), se = parseInt(me.paddingBottom, 10), q = K + ee + he + se + Z, re = Math.min(j.offsetHeight * 5, q), Re = window.getComputedStyle(R), ce = parseInt(Re.paddingTop, 10), O = parseInt(Re.paddingBottom, 10), X = G.top + G.height / 2 - Nn, te = fe - X, oe = j.offsetHeight / 2, xe = j.offsetTop + oe, Ee = K + ee + xe, ae = q - Ee;
      if (Ee <= X) {
        const de = le.length > 0 && j === le[le.length - 1].ref.current;
        m.style.bottom = "0px";
        const Ce = S.clientHeight - R.offsetTop - R.offsetHeight, Oe = Math.max(
          te,
          oe + // viewport might have padding bottom, include it to avoid a scrollable viewport
          (de ? O : 0) + Ce + Z
        ), ze = Ee + Oe;
        m.style.height = ze + "px";
      } else {
        const de = le.length > 0 && j === le[0].ref.current;
        m.style.top = "0px";
        const Oe = Math.max(
          X,
          K + R.offsetTop + // viewport might have padding top, include it to avoid a scrollable viewport
          (de ? ce : 0) + oe
        ) + ae;
        m.style.height = Oe + "px", R.scrollTop = Ee - X + R.offsetTop;
      }
      m.style.margin = `${Nn}px 0`, m.style.minHeight = re + "px", m.style.maxHeight = fe + "px", c == null || c(), requestAnimationFrame(() => E.current = !0);
    }
  }, [
    _,
    p.trigger,
    p.valueNode,
    m,
    S,
    R,
    j,
    A,
    p.dir,
    c
  ]);
  ct(() => N(), [N]);
  const [z, B] = y.useState();
  ct(() => {
    S && B(window.getComputedStyle(S).zIndex);
  }, [S]);
  const L = y.useCallback(
    (G) => {
      G && C.current === !0 && (N(), D == null || D(), C.current = !1);
    },
    [N, D]
  );
  return /* @__PURE__ */ d.jsx(
    gT,
    {
      scope: o,
      contentWrapper: m,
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
            zIndex: z
          },
          children: /* @__PURE__ */ d.jsx(
            ut.div,
            {
              ...f,
              ref: b,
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
}, "SelectItemAlignedPosition")), Sy = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ Ye(function(l, r) {
  const {
    __scopeSelect: o,
    align: c = "start",
    collisionPadding: f = Nn,
    ...p
  } = l, g = Wp(o);
  return /* @__PURE__ */ d.jsx(
    kD,
    {
      ...g,
      ...p,
      ref: r,
      align: c,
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
}, "SelectPopperPosition")), [gT, mT] = Xl(Fl, {}), _y = "SelectViewport", hT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, nonce: c, ...f } = l, p = Mc(_y, o), g = mT(_y, o), m = nt(r, p.onViewportChange), v = y.useRef(0);
    return /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(
        "style",
        {
          dangerouslySetInnerHTML: {
            __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}"
          },
          nonce: c
        }
      ),
      /* @__PURE__ */ d.jsx(Nc.Slot, { scope: o, children: /* @__PURE__ */ d.jsx(
        ut.div,
        {
          "data-radix-select-viewport": "",
          role: "presentation",
          ...f,
          ref: m,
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
          onScroll: Je(f.onScroll, (S) => {
            const x = S.currentTarget, { contentWrapper: b, shouldExpandOnScrollRef: _ } = g;
            if (_ != null && _.current && b) {
              const E = Math.abs(v.current - x.scrollTop);
              if (E > 0) {
                const C = window.innerHeight - Nn * 2, R = parseFloat(b.style.minHeight), j = parseFloat(b.style.height), A = Math.max(R, j);
                if (A < C) {
                  const D = A + E, N = Math.min(C, D), z = D - N;
                  b.style.height = N + "px", b.style.bottom === "0px" && (x.scrollTop = z > 0 ? z : 0, b.style.justifyContent = "flex-end");
                }
              }
            }
            v.current = x.scrollTop;
          })
        }
      ) })
    ] });
  }, "SelectViewport")
), vT = "SelectGroup", [nA, iA] = Xl(vT), fp = "SelectItem", [xT, X0] = Xl(fp), yT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const {
      __scopeSelect: o,
      value: c,
      disabled: f = !1,
      textValue: p,
      ...g
    } = l, m = ml(fp, o), v = Mc(fp, o), S = m.value === c, [x, b] = y.useState(p ?? ""), [_, E] = y.useState(!1), C = Kn(
      (N) => {
        var z;
        return (z = v.itemRefCallback) == null ? void 0 : z.call(v, N, c, f);
      }
    ), R = nt(r, C), j = qa(), A = y.useRef("touch");
    function D(N) {
      m.hasConsumerStoppedPropagationRef.current = N.isPropagationStopped(), m.onUserSelect(c), m.onOpenChange(!1);
    }
    return Ye(D, "handleSelect"), /* @__PURE__ */ d.jsx(
      xT,
      {
        scope: o,
        value: c,
        disabled: f,
        textId: j,
        isSelected: S,
        onItemTextChange: y.useCallback((N) => {
          b((z) => z || ((N == null ? void 0 : N.textContent) ?? "").trim());
        }, []),
        children: /* @__PURE__ */ d.jsx(
          Nc.ItemSlot,
          {
            scope: o,
            value: c,
            disabled: f,
            textValue: x,
            children: /* @__PURE__ */ d.jsx(
              ut.div,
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
                onFocus: Je(g.onFocus, () => E(!0)),
                onBlur: Je(g.onBlur, () => E(!1)),
                onClick: Je(g.onClick, (N) => {
                  f || A.current !== "mouse" && D(N);
                }),
                onPointerUp: Je(g.onPointerUp, (N) => {
                  f || A.current === "mouse" && D(N);
                }),
                onPointerDown: Je(g.onPointerDown, (N) => {
                  A.current = N.pointerType;
                }),
                onPointerMove: Je(g.onPointerMove, (N) => {
                  var z;
                  A.current = N.pointerType, f ? (z = v.onItemLeave) == null || z.call(v) : A.current === "mouse" && N.currentTarget.focus({ preventScroll: !0 });
                }),
                onPointerLeave: Je(g.onPointerLeave, (N) => {
                  var z;
                  N.currentTarget === document.activeElement && ((z = v.onItemLeave) == null || z.call(v));
                }),
                onKeyDown: Je(g.onKeyDown, (N) => {
                  var B;
                  f || N.target !== N.currentTarget || ((B = v.searchRef) == null ? void 0 : B.current) !== "" && N.key === " " || (XD.includes(N.key) && D(N), N.key === " " && N.preventDefault());
                })
              }
            )
          }
        )
      }
    );
  }, "SelectItem")
), ec = "SelectItemText", bT = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, className: c, style: f, ...p } = l, g = ml(ec, o), m = Mc(ec, o), v = X0(ec, o), S = JD(ec, o), [x, b] = y.useState(null), _ = Kn(
      (D) => {
        var N;
        return (N = m.itemTextRefCallback) == null ? void 0 : N.call(m, D, v.value, v.disabled);
      }
    ), E = nt(
      r,
      b,
      v.onItemTextChange,
      _
    ), C = x == null ? void 0 : x.textContent, R = y.useMemo(
      () => /* @__PURE__ */ d.jsx("option", { value: v.value, disabled: v.disabled, children: C }, v.value),
      [v.disabled, v.value, C]
    ), { onNativeOptionAdd: j, onNativeOptionRemove: A } = S;
    return ct(() => (j(R), () => A(R)), [j, A, R]), /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(ut.span, { id: v.textId, ...p, ref: E }),
      v.isSelected && g.valueNode && !g.valueNodeHasChildren && !go(g.value) ? Yl.createPortal(p.children, g.valueNode) : null
    ] });
  }, "SelectItemText")
), ST = "SelectItemIndicator", _T = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function(l, r) {
    const { __scopeSelect: o, ...c } = l;
    return X0(ST, o).isSelected ? /* @__PURE__ */ d.jsx(ut.span, { "aria-hidden": !0, ...c, ref: r }) : null;
  }, "SelectItemIndicator")
), wT = "SelectBubbleInput", CT = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ye(function({ __scopeSelect: l, ...r }, o) {
    const c = ml(wT, l), { value: f, onValueChange: p, required: g, disabled: m, name: v, autoComplete: S, form: x, userSelection: b } = c, { nativeOptions: _, nativeSelectKey: E } = c, C = y.useRef(null), R = nt(o, C), j = f ?? "", A = y.useRef(j), D = y.useRef(b), N = y.useRef(!1), z = Array.from(_).some(
      (B) => (B.props.value ?? "") === ""
    );
    return y.useEffect(() => {
      const B = C.current;
      if (!B) return;
      const L = window.HTMLSelectElement.prototype, k = Object.getOwnPropertyDescriptor(
        L,
        "value"
      ).set, Q = b !== null && b !== D.current;
      D.current = b;
      const J = A.current !== j;
      A.current = j;
      const le = Q && J;
      if (Q && !J && b.value !== j && !b.hasConsumerStoppedPropagation && k) {
        N.current = !0;
        try {
          k.call(B, b.value), B.dispatchEvent(new Event("change", { bubbles: !0 }));
        } finally {
          N.current = !1, k.call(B, j);
        }
        return;
      }
      const fe = le && !b.hasConsumerStoppedPropagation;
      if (J && k) {
        const he = new Event("change", { bubbles: fe });
        k.call(B, j), B.dispatchEvent(he);
      }
    }, [j, b]), /* @__PURE__ */ d.jsxs(
      ut.select,
      {
        "aria-hidden": !0,
        required: g,
        tabIndex: -1,
        name: v,
        autoComplete: S,
        disabled: m,
        form: x,
        onChange: (B) => {
          N.current || p(B.target.value);
        },
        ...r,
        style: { ...VD, ...r.style },
        ref: R,
        defaultValue: j,
        children: [
          go(f) && !z ? /* @__PURE__ */ d.jsx("option", { value: "" }) : null,
          Array.from(_)
        ]
      },
      E
    );
  }, "SelectBubbleInput")
);
function Q0(n) {
  return typeof n == "function";
}
Ye(Q0, "isFunction");
function go(n) {
  return n === "" || n === void 0;
}
Ye(go, "shouldShowPlaceholder");
function eg(n) {
  const l = Kn(n), r = y.useRef(""), o = y.useRef(0), c = y.useCallback(
    (p) => {
      const g = r.current + p;
      l(g);
      function m(v) {
        r.current = v, window.clearTimeout(o.current), v !== "" && (o.current = window.setTimeout(() => m(""), 1e3));
      }
      Ye(m, "updateSearch"), m(g);
    },
    [l]
  ), f = y.useCallback(() => {
    r.current = "", window.clearTimeout(o.current);
  }, []);
  return y.useEffect(() => () => window.clearTimeout(o.current), []), [r, c, f];
}
Ye(eg, "useTypeaheadSearch");
function tg(n, l, r) {
  const c = l.length > 1 && Array.from(l).every((v) => v === l[0]) ? l[0] : l, f = r ? n.indexOf(r) : -1;
  let p = K0(n, Math.max(f, 0));
  c.length === 1 && (p = p.filter((v) => v !== r));
  const m = p.find(
    (v) => v.textValue.toLowerCase().startsWith(c.toLowerCase())
  );
  return m !== r ? m : void 0;
}
Ye(tg, "findNextItem");
function K0(n, l) {
  return n.map((r, o) => n[(l + o) % n.length]);
}
Ye(K0, "wrapArray");
function ng({ actions: n, moreLabel: l, maxInline: r = 3, className: o = "" }) {
  const c = n.filter((_) => !_.hidden), f = c.slice(0, r), p = c.slice(r), [g, m] = y.useState(!1), [v, S] = y.useState(), x = y.useRef(null), b = y.useRef(null);
  return y.useLayoutEffect(() => {
    var z, B;
    if (!g || !x.current) return;
    const _ = x.current.getBoundingClientRect(), E = ((z = b.current) == null ? void 0 : z.offsetWidth) ?? 156, C = ((B = b.current) == null ? void 0 : B.offsetHeight) ?? p.length * 34 + 10, R = window.innerWidth, j = window.innerHeight, A = Math.max(8, Math.min(_.right - E, R - E - 8)), N = _.bottom + 4 + C <= j - 8 ? _.bottom + 4 : Math.max(8, _.top - C - 4);
    S({ top: N, left: A });
  }, [g, p.length]), y.useEffect(() => {
    if (!g) return;
    function _(R) {
      var A, D;
      const j = R.target;
      (A = x.current) != null && A.contains(j) || (D = b.current) != null && D.contains(j) || m(!1);
    }
    function E(R) {
      var j;
      R.key === "Escape" && (R.stopPropagation(), m(!1), (j = x.current) == null || j.focus());
    }
    function C() {
      m(!1);
    }
    return document.addEventListener("mousedown", _), document.addEventListener("keydown", E), window.addEventListener("scroll", C, !0), window.addEventListener("resize", C), () => {
      document.removeEventListener("mousedown", _), document.removeEventListener("keydown", E), window.removeEventListener("scroll", C, !0), window.removeEventListener("resize", C);
    };
  }, [g]), c.length === 0 ? null : /* @__PURE__ */ d.jsxs(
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
                _.stopPropagation(), m((E) => !E);
              },
              children: /* @__PURE__ */ d.jsx(EC, { "aria-hidden": "true", size: 15 })
            }
          ),
          g && typeof document < "u" ? Yl.createPortal(
            /* @__PURE__ */ d.jsx(
              "div",
              {
                ref: b,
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
                      E.stopPropagation(), m(!1), _.onClick();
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
const Z0 = "__praxis_empty__", kf = (n) => n === "" ? Z0 : n, RT = (n) => n === Z0 ? "" : n;
function W(n) {
  return null;
}
function J0(n) {
  const l = [];
  return uc.Children.forEach(n, (r) => {
    if (y.isValidElement(r)) {
      if (r.type === uc.Fragment) {
        l.push(...J0(r.props.children));
        return;
      }
      if (r.type === W || r.type === "option") {
        const o = r.props, c = o.value === void 0 ? "" : String(o.value);
        l.push({ value: c, label: o.children ?? c, disabled: o.disabled });
      }
    }
  }), l;
}
const ue = uc.forwardRef(
  function({ className: l = "", variant: r = "secondary", ...o }, c) {
    return /* @__PURE__ */ d.jsx("button", { ref: c, className: `pc-button pc-button--${r} ${l}`, ...o });
  }
);
function at({ className: n = "", ...l }) {
  return /* @__PURE__ */ d.jsx("input", { className: `pc-input ${n}`, ...l });
}
function W0({ className: n = "", onCheckedChange: l, onChange: r, ...o }) {
  function c(f) {
    const p = f === !0;
    l == null || l(p), r == null || r({ target: { checked: p }, currentTarget: { checked: p } });
  }
  return /* @__PURE__ */ d.jsx(WR, { className: `pc-checkbox__control ${n}`.trim(), onCheckedChange: c, ...o, children: /* @__PURE__ */ d.jsx(tE, { className: "pc-checkbox__indicator", children: /* @__PURE__ */ d.jsx(ab, { "aria-hidden": "true", size: 12, strokeWidth: 2.75 }) }) });
}
function He({
  id: n,
  name: l,
  value: r,
  defaultValue: o,
  placeholder: c,
  disabled: f,
  required: p,
  className: g = "",
  "aria-label": m,
  "aria-labelledby": v,
  "aria-describedby": S,
  "aria-invalid": x,
  onValueChange: b,
  onChange: _,
  children: E
}) {
  const C = J0(E), R = r === void 0 ? void 0 : kf(String(r)), j = o === void 0 ? void 0 : kf(String(o));
  function A(D) {
    const N = RT(D);
    b == null || b(N), _ == null || _({ target: { value: N }, currentTarget: { value: N } });
  }
  return /* @__PURE__ */ d.jsxs(WD, { name: l, value: R, defaultValue: j, disabled: f, required: p, onValueChange: A, children: [
    /* @__PURE__ */ d.jsxs(
      tT,
      {
        id: n,
        className: `pc-input pc-select-trigger ${g}`.trim(),
        "aria-label": m,
        "aria-labelledby": v,
        "aria-describedby": S,
        "aria-invalid": x,
        children: [
          /* @__PURE__ */ d.jsx(iT, { placeholder: c }),
          /* @__PURE__ */ d.jsx(lT, { className: "pc-select-icon", children: /* @__PURE__ */ d.jsx(RC, { "aria-hidden": "true", size: 15 }) })
        ]
      }
    ),
    /* @__PURE__ */ d.jsx(sT, { children: /* @__PURE__ */ d.jsx(cT, { className: "pc-select-content", position: "popper", sideOffset: 4, children: /* @__PURE__ */ d.jsx(hT, { className: "pc-select-viewport", children: C.map((D) => {
      const N = kf(D.value);
      return /* @__PURE__ */ d.jsxs(yT, { value: N, disabled: D.disabled, className: "pc-select-item", children: [
        /* @__PURE__ */ d.jsx(bT, { children: D.label }),
        /* @__PURE__ */ d.jsx(_T, { className: "pc-select-item-indicator", children: /* @__PURE__ */ d.jsx(ab, { "aria-hidden": "true", size: 14 }) })
      ] }, N);
    }) }) }) })
  ] });
}
function ti({ tone: n, children: l }) {
  return /* @__PURE__ */ d.jsx("span", { className: `pc-badge pc-badge--${n}`, children: l });
}
const eS = y.createContext(void 0), pp = 460, ET = 340, jT = 720;
let tc = pp;
function Kt({ onOpenChange: n, children: l, ...r }) {
  return /* @__PURE__ */ d.jsx(eS.Provider, { value: () => n == null ? void 0 : n(!1), children: /* @__PURE__ */ d.jsx(uj, { onOpenChange: n, ...r, children: l }) });
}
function $e({ label: n, help: l, error: r, htmlFor: o, children: c }) {
  const f = `${o}-help`, p = `${o}-error`, g = r ? p : l ? f : void 0, m = y.isValidElement(c) ? y.cloneElement(c, { "aria-describedby": [c.props["aria-describedby"], g].filter(Boolean).join(" ") || void 0 }) : c;
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-field", children: [
    /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
      /* @__PURE__ */ d.jsx("label", { htmlFor: o, children: n }),
      l ? /* @__PURE__ */ d.jsx("praxis-tip", { label: n, text: l, "description-id": f }) : null
    ] }),
    m,
    r ? /* @__PURE__ */ d.jsx("p", { id: p, role: "alert", children: r }) : null
  ] });
}
function mo({ title: n, description: l, closeLabel: r, children: o }) {
  return /* @__PURE__ */ d.jsxs(fj, { children: [
    /* @__PURE__ */ d.jsx(pj, { className: "pc-overlay" }),
    /* @__PURE__ */ d.jsxs(hj, { className: "pc-dialog", children: [
      /* @__PURE__ */ d.jsxs("header", { className: "pc-dialog__header", children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(yj, { children: n }),
          l ? /* @__PURE__ */ d.jsx(bj, { children: l }) : null
        ] }),
        /* @__PURE__ */ d.jsx(_j, { className: "pc-icon-button", "aria-label": r, children: /* @__PURE__ */ d.jsx(OC, { "aria-hidden": "true", size: 18 }) })
      ] }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-dialog__body", children: o })
    ] })
  ] });
}
function Ti({ title: n, description: l, closeLabel: r, children: o }) {
  const c = y.useContext(eS);
  y.useEffect(() => {
    const g = document.documentElement;
    return g.dataset.praxisInspectorOpen = "true", g.style.setProperty("--praxis-inspector-width", `${tc}px`), () => {
      delete g.dataset.praxisInspectorOpen;
    };
  }, []), y.useEffect(() => {
    function g(m) {
      m.key === "Escape" && (c == null || c());
    }
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [c]);
  function f(g) {
    g.preventDefault();
    const m = document.documentElement, v = g.clientX, S = tc;
    function x(_) {
      const E = Math.max(ET, Math.min(jT, S + (v - _.clientX)));
      tc = E, m.style.setProperty("--praxis-inspector-width", `${E}px`);
    }
    function b() {
      window.removeEventListener("pointermove", x), window.removeEventListener("pointerup", b);
    }
    window.addEventListener("pointermove", x), window.addEventListener("pointerup", b);
  }
  function p() {
    tc = pp, document.documentElement.style.setProperty("--praxis-inspector-width", `${pp}px`);
  }
  return typeof document > "u" ? null : Yl.createPortal(
    /* @__PURE__ */ d.jsxs(
      "aside",
      {
        className: "praxis-inspector-pane pc-inspector-pane",
        role: "dialog",
        "aria-modal": "false",
        "aria-label": n,
        onKeyDown: (g) => {
          g.key === "Escape" && (g.stopPropagation(), c == null || c());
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
            /* @__PURE__ */ d.jsxs("button", { type: "button", className: "pc-inspector-collapse", "aria-label": r, onClick: () => c == null ? void 0 : c(), children: [
              /* @__PURE__ */ d.jsx(jC, { "aria-hidden": "true", size: 16 }),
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
const DT = {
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
}, TT = {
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
}, AT = {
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
}, OT = { "en-US": DT, "zh-CN": AT, "ja-JP": TT };
function NT(n) {
  const l = n.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function nr(n) {
  const l = NT(n), r = OT[l], o = new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }), c = new Intl.NumberFormat(l), f = new Intl.NumberFormat(l, { maximumFractionDigits: 1 });
  return {
    locale: l,
    text(p, g = {}) {
      return Object.entries(g).reduce((m, [v, S]) => m.replaceAll(`{${v}}`, String(S)), r[p]);
    },
    dateTime(p) {
      return o.format(new Date(p));
    },
    bytes(p) {
      const g = ["B", "KiB", "MiB", "GiB", "TiB"];
      let m = p, v = g[0];
      for (let S = 1; S < g.length && m >= 1024; S += 1)
        m /= 1024, v = g[S];
      return `${f.format(m)} ${v}`;
    },
    number(p) {
      return c.format(p);
    },
    duration(p) {
      return p >= 36e5 && p % 36e5 === 0 ? this.text("hourShort", { value: c.format(p / 36e5) }) : p >= 6e4 && p % 6e4 === 0 ? this.text("minuteShort", { value: c.format(p / 6e4) }) : this.text("secondShort", { value: c.format(Math.round(p / 1e3)) });
    }
  };
}
const wy = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
function MT({ host: n }) {
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState("runtimes"), [c, f] = y.useState(wy), [p, g] = y.useState({ state: "", driver: "", userId: "", executionProfile: "" }), [m, v] = y.useState(!1), [S, x] = y.useState({ loading: !0 }), [b, _] = y.useState({ loading: !1 }), [E, C] = y.useState(), [R, j] = y.useState(), [A, D] = y.useState(0);
  y.useEffect(() => {
    const G = new AbortController();
    return r === "runtimes" ? (x((k) => ({ ...k, loading: !0, error: void 0 })), Vy(n, c, G.signal).then(
      (k) => x({ loading: !1, value: k, refreshedAt: Date.now() }),
      (k) => {
        G.signal.aborted || x((Q) => gp(Q, k));
      }
    )) : (_((k) => ({ ...k, loading: !0, error: void 0 })), bp(n, c, G.signal).then(
      (k) => _({ loading: !1, value: k, refreshedAt: Date.now() }),
      (k) => {
        G.signal.aborted || _((Q) => gp(Q, k));
      }
    )), () => G.abort();
  }, [n, r, c, A]);
  const N = r === "runtimes" ? S : b;
  function z(G) {
    o(G), f(wy), g({ state: "", driver: "", userId: "", executionProfile: "" }), v(!1), C(void 0), j(void 0);
  }
  function B(G) {
    G.preventDefault();
    const k = p.userId.trim(), Q = p.executionProfile.trim();
    if (![k, Q].every((J) => J === "" || UT(J))) {
      v(!0);
      return;
    }
    v(!1), f((J) => ({
      ...J,
      page: 1,
      ...p.state ? { state: p.state } : { state: void 0 },
      ...r === "runtimes" && p.driver ? { driver: p.driver } : { driver: void 0 },
      ...k ? { userId: k } : { userId: void 0 },
      ...Q ? { executionProfile: Q } : { executionProfile: void 0 }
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
      /* @__PURE__ */ d.jsxs(ue, { onClick: () => D((G) => G + 1), disabled: N.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("title"), children: [
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "resource-runtimes", "aria-controls": "resource-panel", tabIndex: r === "runtimes" ? 0 : -1, "aria-selected": r === "runtimes", onClick: () => z("runtimes"), children: l.text("runtimes") }),
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "resource-workspaces", "aria-controls": "resource-panel", tabIndex: r === "workspaces" ? 0 : -1, "aria-selected": r === "workspaces", onClick: () => z("workspaces"), children: l.text("workspaces") })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", id: "resource-panel", role: "tabpanel", "aria-labelledby": `resource-${r}`, children: [
      /* @__PURE__ */ d.jsx(zT, { host: n, tab: r, query: c, draft: p, setDraft: (G) => {
        g(G), v(!1);
      }, filterError: m, setQuery: f, apply: B, clear: L, t: l }),
      r === "runtimes" ? /* @__PURE__ */ d.jsx(IT, { state: S, query: c, t: l, retry: () => D((G) => G + 1), select: C }) : /* @__PURE__ */ d.jsx(BT, { state: b, query: c, t: l, retry: () => D((G) => G + 1), select: j }),
      r === "runtimes" ? /* @__PURE__ */ d.jsx(Cy, { state: S, query: c, setQuery: f, t: l }) : /* @__PURE__ */ d.jsx(Cy, { state: b, query: c, setQuery: f, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(HT, { value: E, host: n, t: l, close: () => C(void 0) }),
    /* @__PURE__ */ d.jsx(LT, { value: R, t: l, close: () => j(void 0) })
  ] });
}
function zT({ host: n, tab: l, query: r, draft: o, setDraft: c, filterError: f, setQuery: p, apply: g, clear: m, t: v }) {
  var b;
  const S = ["provisioning", "ready", "stopping", "stopped", "failed"], x = (_, E) => c({ ...o, [_]: E });
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: g, "aria-label": v.text(l === "runtimes" ? "runtimeFilters" : "workspaceFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("state") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.state, onChange: (_) => x("state", _.target.value), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: v.text("allStates") }),
          (l === "runtimes" ? S : Iy).map((_) => /* @__PURE__ */ d.jsx(W, { value: _, children: v.text(_) }, _))
        ] })
      ] }),
      l === "runtimes" ? /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("driver") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.driver, onChange: (_) => x("driver", _.target.value), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: v.text("allDrivers") }),
          ["local_docker", "remote_docker", "kubernetes"].map((_) => /* @__PURE__ */ d.jsx(W, { value: _, children: v.text(_) }, _))
        ] })
      ] }) : null,
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("userId") }),
        (b = n.choices) != null && b.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("userId"),
          value: o.userId,
          load: n.choices.members,
          custom: !0,
          placeholder: v.text("filterUserPlaceholder"),
          onPick: (_) => {
            c({ ...o, userId: _ });
          }
        } }) : /* @__PURE__ */ d.jsx(at, { value: o.userId, "aria-invalid": f || void 0, maxLength: 191, onChange: (_) => x("userId", _.target.value), placeholder: v.text("filterUserPlaceholder") })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("executionProfile") }),
        /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("executionProfile"),
          value: o.executionProfile,
          placeholder: v.text("filterProfilePlaceholder"),
          custom: !0,
          load: (_) => Ep(n, _),
          onPick: (_) => c({ ...o, executionProfile: _ })
        } })
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (_) => p((E) => ({ ...E, page: 1, sort: _.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(W, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(W, { value: "state", children: v.text("state") }),
          /* @__PURE__ */ d.jsx(W, { value: "user_id", children: v.text("userId") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (_) => p((E) => ({ ...E, page: 1, direction: _.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(W, { value: "asc", children: v.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: m, children: v.text("clearFilters") }),
        /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", children: v.text("applyFilters") })
      ] })
    ] }),
    f ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: v.text("invalidFilter") }) : null
  ] });
}
function IT({ state: n, query: l, t: r, retry: o, select: c }) {
  var p;
  const f = y.useMemo(() => [
    { id: "runtime", header: r.text("runtimeId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(nS, { primary: g.original.runtimeId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.userId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(oo, { value: g.original.state, t: r }) },
    { id: "driver", header: r.text("driver"), cell: ({ row: g }) => r.text(g.original.driver) },
    { id: "resources", header: r.text("resources"), cell: ({ row: g }) => `${r.number(g.original.cpuCount)} ${r.text("cpu")} · ${r.bytes(g.original.memoryBytes)}` },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) }
  ], [c, r]);
  return /* @__PURE__ */ d.jsx(tS, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyRuntimes"), loading: r.text("loadingRuntimes"), t: r, retry: o, rowId: (g) => g.runtimeId, select: c, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(oo, { value: g.state, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: g.runtimeId }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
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
function BT({ state: n, query: l, t: r, retry: o, select: c }) {
  var p;
  const f = y.useMemo(() => [
    { id: "workspace", header: r.text("workspaceId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(nS, { primary: g.original.workspaceId, secondary: g.original.executionProfile }) },
    { id: "user", header: r.text("userId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.userId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.runtimeId }) },
    { id: "status", header: r.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(oo, { value: g.original.state, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(g.original.updatedAtMilliseconds) }) }
  ], [c, r]);
  return /* @__PURE__ */ d.jsx(tS, { data: ((p = n.value) == null ? void 0 : p.items) ?? [], columns: f, state: n, query: l, empty: r.text("emptyWorkspaces"), loading: r.text("loadingWorkspaces"), t: r, retry: o, rowId: (g) => g.workspaceId, select: c, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(oo, { value: g.state, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: g.workspaceId }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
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
function tS({ data: n, columns: l, state: r, empty: o, loading: c, t: f, retry: p, rowId: g, select: m, mobile: v }) {
  const S = Ja({ data: n, columns: l, getCoreRowModel: Za() });
  return r.loading && !r.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: c }) : r.error && !r.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: kT(r.error, f) }),
    r.error.status !== 403 && /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: p, children: f.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", "aria-busy": r.loading, children: [
    r.error && r.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: p, children: f.text("retry") })
    ] }) : null,
    n.length === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: o }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((x) => /* @__PURE__ */ d.jsx("tr", { children: x.headers.map((b) => /* @__PURE__ */ d.jsx("th", { children: Cn(b.column.columnDef.header, b.getContext()) }, b.id)) }, x.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((x) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => m(x.original), onKeyDown: (b) => {
          (b.key === "Enter" || b.key === " ") && (b.preventDefault(), m(x.original));
        }, children: x.getVisibleCells().map((b) => /* @__PURE__ */ d.jsx("td", { children: Cn(b.column.columnDef.cell, b.getContext()) }, b.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: n.map((x) => /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: () => m(x), children: v(x) }, g(x))) })
    ] })
  ] });
}
function Cy({ state: n, query: l, setQuery: r, t: o }) {
  var m;
  const c = ((m = n.value) == null ? void 0 : m.total) ?? 0, f = Math.max(1, Math.ceil(c / l.pageSize)), p = c === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(c, l.page * l.pageSize);
  return !c && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function HT({ value: n, host: l, t: r, close: o }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (c) => {
    c || o();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: r.text("runtimeDetails"), description: r.text("runtimeDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ d.jsx(Va, { title: r.text("identity"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("health"), values: [[r.text("status"), r.text(n.state)], [r.text("observed"), n.observedAtMilliseconds ? r.dateTime(n.observedAtMilliseconds) : r.text("notReported")], [r.text("created"), r.dateTime(n.createdAtMilliseconds)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("launchFacts"), values: [[r.text("imageReference"), n.imageReference], [r.text("imageDigest"), n.imageDigest], [r.text("securityProfile"), n.securityProfileRevision], [r.text("networkPolicy"), n.networkPolicyRevision], [r.text("fencingRevision"), r.number(n.fencingRevision)], [r.text("readOnlyRoot"), r.text(n.readOnlyRootFS ? "yes" : "no")]] }),
    /* @__PURE__ */ d.jsx(Va, { title: r.text("capacity"), values: [[r.text("cpu"), r.number(n.cpuCount)], [r.text("memory"), r.bytes(n.memoryBytes)], [r.text("volume"), r.bytes(n.volumeBytes)], [r.text("pidLimit"), r.number(n.pidLimit)], [r.text("idleTimeout"), r.duration(n.idleTimeoutMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(PT, { runtime: n, host: l, t: r })
  ] }) : null });
}
function PT({ runtime: n, host: l, t: r }) {
  var g, m;
  const [o, c] = y.useState({ loading: !0 }), [f, p] = y.useState(0);
  return y.useEffect(() => {
    const v = new AbortController();
    return c((S) => ({ ...S, loading: !0, error: void 0 })), bp(l, { page: 1, pageSize: 100, sort: "created_at", direction: "asc", runtimeId: n.runtimeId }, v.signal).then(
      (S) => c({ loading: !1, value: S, refreshedAt: Date.now() }),
      (S) => {
        v.signal.aborted || c((x) => gp(x, S));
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
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: () => p((v) => v + 1), children: r.text("retry") })
    ] }) : null,
    !o.loading && ((g = o.value) == null ? void 0 : g.items.length) === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-related__state", children: r.text("noRelatedWorkspaces") }) : null,
    /* @__PURE__ */ d.jsx("div", { className: "pc-related__list", children: (m = o.value) == null ? void 0 : m.items.map((v) => /* @__PURE__ */ d.jsxs("article", { children: [
      /* @__PURE__ */ d.jsxs("div", { children: [
        /* @__PURE__ */ d.jsx("strong", { children: v.workspaceId }),
        /* @__PURE__ */ d.jsx(oo, { value: v.state, t: r })
      ] }),
      /* @__PURE__ */ d.jsx("span", { children: v.relativePath })
    ] }, v.workspaceId)) })
  ] });
}
function LT({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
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
function nS({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function oo({ value: n, t: l }) {
  const r = n === "ready" ? "success" : n === "failed" || n === "unavailable" ? "danger" : ["pending", "starting", "provisioning", "stopping", "deleting"].includes(n) ? "warning" : "neutral";
  return /* @__PURE__ */ d.jsx(ti, { tone: r, children: l.text(n) });
}
function gp(n, l) {
  const r = l instanceof we ? l : new we(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function kT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("forbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("loadFailed");
}
function UT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const VT = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
function FT({ host: n }) {
  var R;
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState(VT), [c, f] = y.useState({ driver: "", userId: "", executionProfile: "" }), [p, g] = y.useState(!1), [m, v] = y.useState({ loading: !0 }), [S, x] = y.useState(), [b, _] = y.useState(0);
  y.useEffect(() => {
    const j = new AbortController();
    return v((A) => ({ ...A, loading: !0, error: void 0 })), Iw(n, r, j.signal).then(
      (A) => v({ loading: !1, value: A }),
      (A) => {
        j.signal.aborted || v((D) => ZT(D, A));
      }
    ), () => j.abort();
  }, [n, r, b]);
  function E(j) {
    j.preventDefault();
    const A = c.userId.trim(), D = c.executionProfile.trim();
    if (![A, D].every((N) => N === "" || WT(N))) {
      g(!0);
      return;
    }
    g(!1), o((N) => ({
      ...N,
      page: 1,
      ...c.driver ? { driver: c.driver } : { driver: void 0 },
      ...A ? { userId: A } : { userId: void 0 },
      ...D ? { executionProfile: D } : { executionProfile: void 0 }
    }));
  }
  function C() {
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
      /* @__PURE__ */ d.jsxs(ue, { onClick: () => _((j) => j + 1), disabled: m.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: E, children: [
        /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("driver"),
            /* @__PURE__ */ d.jsxs(He, { value: c.driver, onChange: (j) => f((A) => ({ ...A, driver: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(W, { value: "", children: l.text("allDrivers") }),
              /* @__PURE__ */ d.jsx(W, { value: "local_docker", children: l.text("local_docker") }),
              /* @__PURE__ */ d.jsx(W, { value: "remote_docker", children: l.text("remote_docker") }),
              /* @__PURE__ */ d.jsx(W, { value: "kubernetes", children: l.text("kubernetes") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("userId"),
            (R = n.choices) != null && R.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("userId"),
              value: c.userId,
              load: n.choices.members,
              custom: !0,
              placeholder: l.text("filterUserPlaceholder"),
              onPick: (j) => {
                g(!1), f({ ...c, userId: j });
              }
            } }) : /* @__PURE__ */ d.jsx(at, { value: c.userId, "aria-invalid": p || void 0, placeholder: l.text("filterUserPlaceholder"), onChange: (j) => {
              g(!1), f((A) => ({ ...A, userId: j.target.value }));
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("executionProfile"),
            /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("executionProfile"),
              value: c.executionProfile,
              placeholder: l.text("filterProfilePlaceholder"),
              custom: !0,
              load: (j) => Ep(n, j),
              onPick: (j) => f({ ...c, executionProfile: j })
            } })
          ] }),
          p ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: l.text("invalidFilter") }) : null
        ] }),
        /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("sortBy"),
            /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (j) => o((A) => ({ ...A, page: 1, sort: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(W, { value: "updated_at", children: l.text("updated") }),
              /* @__PURE__ */ d.jsx(W, { value: "state", children: l.text("status") }),
              /* @__PURE__ */ d.jsx(W, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            l.text("direction"),
            /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (j) => o((A) => ({ ...A, page: 1, direction: j.target.value })), children: [
              /* @__PURE__ */ d.jsx(W, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ d.jsx(W, { value: "asc", children: l.text("ascending") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
            /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: C, children: l.text("clearFilters") }),
            /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", children: l.text("applyFilters") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(GT, { state: m, query: r, setQuery: o, retry: () => _((j) => j + 1), select: (j) => x((A) => A === j ? void 0 : j), t: l })
    ] }),
    /* @__PURE__ */ d.jsx(qT, { value: S, close: () => x(void 0), t: l })
  ] });
}
function GT({ state: n, query: l, setQuery: r, retry: o, select: c, t: f }) {
  var S, x, b, _, E;
  const p = y.useMemo(() => [
    { header: f.text("runtimeId"), accessorKey: "runtimeId", cell: ({ row: C }) => /* @__PURE__ */ d.jsx(KT, { primary: C.original.runtimeId, secondary: C.original.executionProfile }) },
    { header: f.text("userId"), accessorKey: "userId" },
    { header: f.text("driver"), accessorKey: "driver", cell: ({ row: C }) => f.text(C.original.driver) },
    { header: f.text("runtime"), accessorKey: "runtimeState", cell: ({ row: C }) => /* @__PURE__ */ d.jsx(Ry, { value: C.original.runtimeState, t: f }) },
    { header: f.text("nodeHeartbeat"), accessorKey: "nodeState", cell: ({ row: C }) => /* @__PURE__ */ d.jsx($T, { value: C.original.nodeState, t: f }) },
    { header: f.text("connectionPath"), accessorKey: "readiness", cell: ({ row: C }) => /* @__PURE__ */ d.jsx(YT, { value: C.original.readiness, t: f }) },
    { header: f.text("updated"), accessorKey: "updatedAtMilliseconds", cell: ({ row: C }) => f.dateTime(C.original.updatedAtMilliseconds) }
  ], [c, f]), g = Ja({ data: ((S = n.value) == null ? void 0 : S.items) ?? [], columns: p, getCoreRowModel: Za(), manualPagination: !0, manualSorting: !0, rowCount: ((x = n.value) == null ? void 0 : x.total) ?? 0 }), m = ((b = n.value) == null ? void 0 : b.total) ?? 0, v = Math.max(1, Math.ceil(m / l.pageSize));
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: f.text("loadingInfrastructure") }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: JT(n.error, f) }),
    n.error.status !== 403 && /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: o, children: f.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", children: [
    n.error && n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: o, children: f.text("retry") })
    ] }) : null,
    ((_ = n.value) == null ? void 0 : _.items.length) === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: f.text("emptyInfrastructure") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: g.getHeaderGroups().map((C) => /* @__PURE__ */ d.jsx("tr", { children: C.headers.map((R) => /* @__PURE__ */ d.jsx("th", { children: Cn(R.column.columnDef.header, R.getContext()) }, R.id)) }, C.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: g.getRowModel().rows.map((C) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => c(C.original), onKeyDown: (R) => {
          (R.key === "Enter" || R.key === " ") && (R.preventDefault(), c(C.original));
        }, children: C.getVisibleCells().map((R) => /* @__PURE__ */ d.jsx("td", { children: Cn(R.column.columnDef.cell, R.getContext()) }, R.id)) }, C.id)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: (E = n.value) == null ? void 0 : E.items.map((C) => /* @__PURE__ */ d.jsxs(ue, { variant: "ghost", onClick: () => c(C), "aria-label": f.text("openDetails", { id: C.runtimeId }), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(Ry, { value: C.runtimeState, t: f }),
          /* @__PURE__ */ d.jsx("strong", { children: C.runtimeId }),
          /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 15 })
        ] }),
        /* @__PURE__ */ d.jsxs("span", { children: [
          C.userId,
          " · ",
          f.text(C.driver)
        ] }),
        /* @__PURE__ */ d.jsxs("small", { children: [
          f.text("nodeHeartbeat"),
          ": ",
          ig(C.nodeState, f),
          " · ",
          f.text("connectionPath"),
          ": ",
          lg(C.readiness, f)
        ] })
      ] }, C.runtimeId)) })
    ] }),
    n.value && (m > 0 || l.page > 1) ? /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
      /* @__PURE__ */ d.jsx("span", { children: f.text("pageSummary", { start: m === 0 ? 0 : (l.page - 1) * l.pageSize + 1, end: Math.min(l.page * l.pageSize, m), total: m }) }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
        /* @__PURE__ */ d.jsxs("label", { children: [
          /* @__PURE__ */ d.jsx("span", { children: f.text("rowsPerPage") }),
          /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (C) => r({ ...l, page: 1, pageSize: Number(C.target.value) }), children: [
            /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
            /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
            /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
            /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
          ] })
        ] }),
        /* @__PURE__ */ d.jsx(ue, { disabled: l.page <= 1, onClick: () => r({ ...l, page: l.page - 1 }), children: f.text("previous") }),
        /* @__PURE__ */ d.jsx("span", { children: f.text("pageNumber", { page: l.page, pages: v }) }),
        /* @__PURE__ */ d.jsx(ue, { disabled: l.page >= v, onClick: () => r({ ...l, page: l.page + 1 }), children: f.text("next") })
      ] })
    ] }) : null
  ] });
}
function qT({ value: n, close: l, t: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || l();
  }, children: n ? /* @__PURE__ */ d.jsxs(Ti, { title: r.text("infrastructureDetails"), description: r.text("infrastructureDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ d.jsx(Uf, { title: r.text("runtime"), values: [[r.text("runtimeId"), n.runtimeId], [r.text("userId"), n.userId], [r.text("executionProfile"), n.executionProfile], [r.text("driver"), r.text(n.driver)], [r.text("status"), r.text(n.runtimeState)], [r.text("updated"), r.dateTime(n.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ d.jsx(Uf, { title: r.text("nodeHeartbeat"), values: [[r.text("status"), ig(n.nodeState, r)], [r.text("observed"), n.nodeLastSeenAtMilliseconds ? r.dateTime(n.nodeLastSeenAtMilliseconds) : r.text("notApplicable")]] }),
    /* @__PURE__ */ d.jsx(Uf, { title: r.text("connectionPath"), values: [[r.text("connectionMode"), XT(n.connectionMode, r)], [r.text("readiness"), lg(n.readiness, r)], [r.text("reason"), QT(n.reason, r)]] })
  ] }) : null });
}
function Ry({ value: n, t: l }) {
  const r = n === "ready" ? "success" : n === "failed" ? "danger" : n === "provisioning" || n === "stopping" ? "warning" : "neutral";
  return /* @__PURE__ */ d.jsx(ti, { tone: r, children: l.text(n) });
}
function $T({ value: n, t: l }) {
  const r = n === "online" || n === "busy" ? "success" : n === "stale" || n === "sleeping" ? "warning" : n === "offline" ? "danger" : "neutral";
  return /* @__PURE__ */ d.jsx(ti, { tone: r, children: ig(n, l) });
}
function YT({ value: n, t: l }) {
  return /* @__PURE__ */ d.jsx(ti, { tone: n === "ready" ? "success" : n === "waiting" ? "warning" : "danger", children: lg(n, l) });
}
function ig(n, l) {
  return l.text({ not_applicable: "notApplicable", online: "nodeOnline", busy: "nodeBusy", sleeping: "nodeSleeping", offline: "nodeOffline", stale: "nodeStale", unknown: "nodeUnknown" }[n]);
}
function lg(n, l) {
  return n === "ready" ? l.text("ready") : n === "waiting" ? l.text("waiting") : l.text("unavailable");
}
function XT(n, l) {
  return n === "runtime_gateway" ? l.text("runtimeGateway") : l.text("encryptedRelay");
}
function QT(n, l) {
  return l.text({ ready: "reasonReady", runtime_not_ready: "reasonRuntimeNotReady", gateway_not_configured: "reasonGatewayNotConfigured", node_unregistered: "reasonNodeUnregistered", node_stale: "reasonNodeStale", node_offline: "reasonNodeOffline", relay_unsupported: "reasonRelayUnsupported" }[n]);
}
function Uf({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function KT({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function ZT(n, l) {
  const r = l instanceof we ? l : new we(503, "request_failed");
  return { ...n, value: r.status === 401 || r.status === 403 ? void 0 : n.value, loading: !1, error: r };
}
function JT(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("infrastructureForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("infrastructureLoadFailed");
}
function WT(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const e2 = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc", active: "true" }, t2 = { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" };
function n2({ host: n }) {
  var ee, Z, se;
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState("environments"), [c, f] = y.useState(e2), [p, g] = y.useState(t2), [m, v] = y.useState({ loading: !0 }), [S, x] = y.useState({ loading: !0 }), [b, _] = y.useState(""), [E, C] = y.useState(), [R, j] = y.useState(), [A, D] = y.useState(!1), [N, z] = y.useState(), [B, L] = y.useState(!1), [G, k] = y.useState(), [Q, J] = y.useState(0);
  y.useEffect(() => {
    const q = new AbortController();
    return v((re) => ({ ...re, loading: !0, error: void 0 })), Bw(n, c, q.signal).then(
      (re) => v({ loading: !1, value: re }),
      (re) => {
        q.signal.aborted || v((Re) => Ey(Re, re));
      }
    ), () => q.abort();
  }, [n, c, Q]), y.useEffect(() => {
    const q = new AbortController();
    return x((re) => ({ ...re, loading: !0, error: void 0 })), qy(n, p, q.signal).then(
      (re) => x({ loading: !1, value: re }),
      (re) => {
        q.signal.aborted || x((Re) => Ey(Re, re));
      }
    ), () => q.abort();
  }, [n, p, Q]);
  const le = b.trim().toLocaleLowerCase(l.locale), fe = (((ee = m.value) == null ? void 0 : ee.items) ?? []).filter((q) => !le || `${q.displayName} ${q.environmentId} ${q.blueprintId}`.toLocaleLowerCase(l.locale).includes(le)), he = (((Z = S.value) == null ? void 0 : Z.items) ?? []).filter((q) => !le || `${q.displayName} ${q.blueprintId} ${q.executionProfile} ${q.codingAgentProvider}`.toLocaleLowerCase(l.locale).includes(le)), me = r === "environments" ? m : S;
  function K(q) {
    o(q), _(""), k(void 0), C(void 0), j(void 0);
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
      /* @__PURE__ */ d.jsxs(ue, { onClick: () => J((q) => q + 1), disabled: me.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    G ? /* @__PURE__ */ d.jsx("p", { className: "pc-success", role: "status", children: l.text(G === "environments" ? "environmentCreated" : "blueprintPublished") }) : null,
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("environmentTitle"), children: [
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "environment-environments", "aria-controls": "environment-panel", tabIndex: r === "environments" ? 0 : -1, "aria-selected": r === "environments", onClick: () => K("environments"), children: l.text("myEnvironments") }),
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "environment-blueprints", "aria-controls": "environment-panel", tabIndex: r === "blueprints" ? 0 : -1, "aria-selected": r === "blueprints", onClick: () => K("blueprints"), children: l.text("blueprintCatalog") })
    ] }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-workspace", id: "environment-panel", role: "tabpanel", "aria-labelledby": `environment-${r}`, children: [
      /* @__PURE__ */ d.jsx(
        i2,
        {
          tab: r,
          search: b,
          setSearch: _,
          environmentQuery: c,
          setEnvironmentQuery: f,
          blueprintQuery: p,
          setBlueprintQuery: g,
          t: l,
          canCreate: r === "environments" ? n.hasCapability(Fx) : n.hasCapability(Rw),
          create: () => {
            r === "environments" ? (z(void 0), D(!0)) : L(!0);
          }
        }
      ),
      r === "environments" ? /* @__PURE__ */ d.jsx(l2, { state: m, data: fe, t: l, retry: () => J((q) => q + 1), select: C }) : /* @__PURE__ */ d.jsx(a2, { state: S, data: he, t: l, retry: () => J((q) => q + 1), select: j, canCreateEnvironment: n.hasCapability(Fx), useBlueprint: (q) => {
        z(`${q.blueprintId}:${q.version}`), D(!0);
      } }),
      /* @__PURE__ */ d.jsx(r2, { tab: r, state: me, environmentQuery: c, setEnvironmentQuery: f, blueprintQuery: p, setBlueprintQuery: g, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(o2, { open: A, initialBlueprintKey: N, host: n, blueprints: ((se = S.value) == null ? void 0 : se.items) ?? [], t: l, close: () => {
      D(!1), z(void 0);
    }, complete: () => {
      D(!1), z(void 0), k("environments"), o("environments"), J((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(c2, { open: B, host: n, t: l, close: () => L(!1), complete: () => {
      L(!1), k("blueprints"), o("blueprints"), J((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(u2, { value: E, t: l, close: () => C(void 0) }),
    /* @__PURE__ */ d.jsx(d2, { value: R, t: l, close: () => j(void 0) })
  ] });
}
function i2({ tab: n, search: l, setSearch: r, environmentQuery: o, setEnvironmentQuery: c, blueprintQuery: f, setBlueprintQuery: p, canCreate: g, create: m, t: v }) {
  const S = n === "environments" ? o.active ?? "" : f.active ?? "";
  function x(b) {
    const _ = b || void 0;
    n === "environments" ? c((E) => ({ ...E, page: 1, active: _ })) : p((E) => ({ ...E, page: 1, active: _ }));
  }
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar", "aria-label": v.text("environmentFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("currentPageSearch") }),
        /* @__PURE__ */ d.jsx(at, { type: "search", value: l, maxLength: 128, onChange: (b) => r(b.target.value), placeholder: v.text("environmentSearchPlaceholder") })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: S, onChange: (b) => x(b.target.value), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: v.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(W, { value: "true", children: v.text("enabled") }),
          /* @__PURE__ */ d.jsx(W, { value: "false", children: v.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: n === "environments" ? o.sort : f.sort, onChange: (b) => n === "environments" ? c((_) => ({ ..._, page: 1, sort: b.target.value })) : p((_) => ({ ..._, page: 1, sort: b.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(W, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(W, { value: "display_name", children: v.text("displayName") }),
          n === "environments" ? /* @__PURE__ */ d.jsx(W, { value: "environment_id", children: v.text("environmentId") }) : /* @__PURE__ */ d.jsx(W, { value: "blueprint_id", children: v.text("blueprintId") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: n === "environments" ? o.direction : f.direction, onChange: (b) => n === "environments" ? c((_) => ({ ..._, page: 1, direction: b.target.value })) : p((_) => ({ ..._, page: 1, direction: b.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(W, { value: "asc", children: v.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsx("div", { className: "pc-toolbar__actions", children: g ? /* @__PURE__ */ d.jsxs(ue, { type: "button", variant: "primary", onClick: m, children: [
      /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
      v.text(n === "environments" ? "createEnvironment" : "publishBlueprint")
    ] }) : null })
  ] });
}
function l2({ state: n, data: l, t: r, retry: o, select: c }) {
  const f = y.useMemo(() => [
    { id: "environment", header: r.text("environment"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx(sc, { primary: p.original.displayName, secondary: p.original.environmentId }) },
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: p }) => /* @__PURE__ */ d.jsxs("code", { children: [
      p.original.blueprintId,
      "@",
      p.original.blueprintVersion
    ] }) },
    { id: "owner", header: r.text("owner"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx("code", { children: p.original.ownerUserId }) },
    { id: "status", header: r.text("status"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx(mc, { active: p.original.active, t: r }) },
    { id: "updated", header: r.text("updated"), cell: ({ row: p }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(p.original.updatedAtMilliseconds).toISOString(), children: r.dateTime(p.original.updatedAtMilliseconds) }) }
  ], [c, r]);
  return /* @__PURE__ */ d.jsx(iS, { state: n, data: l, columns: f, t: r, retry: o, empty: r.text("emptyEnvironments"), loading: r.text("loadingEnvironments"), rowId: (p) => p.environmentId, select: c, mobile: (p) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(mc, { active: p.active, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: p.displayName }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      p.blueprintId,
      "@",
      p.blueprintVersion
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: r.dateTime(p.updatedAtMilliseconds) })
  ] }) });
}
function a2({ state: n, data: l, t: r, retry: o, select: c, canCreateEnvironment: f, useBlueprint: p }) {
  const g = y.useMemo(() => [
    { id: "blueprint", header: r.text("blueprint"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx(sc, { primary: m.original.displayName, secondary: `${m.original.blueprintId}@${m.original.version}` }) },
    { id: "repository", header: r.text("repositoryBindingId"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx("code", { children: m.original.repositoryBindingId }) },
    { id: "runtime", header: r.text("runtime"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx(sc, { primary: m.original.executionProfile, secondary: r.bytes(m.original.workspaceDiskBytes) }) },
    { id: "agent", header: r.text("codingAgent"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx(sc, { primary: m.original.codingAgentProvider, secondary: r.text(m.original.codingAgentMode) }) },
    { id: "status", header: r.text("status"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx(mc, { active: m.original.active, t: r }) },
    { id: "actions", header: r.text("actions"), cell: ({ row: m }) => /* @__PURE__ */ d.jsx(ng, { moreLabel: r.text("moreActions"), actions: [
      ...f && m.original.active ? [{ key: "use", label: r.text("useBlueprint"), onClick: () => p(m.original) }] : []
    ] }) }
  ], [f, c, r, p]);
  return /* @__PURE__ */ d.jsx(iS, { state: n, data: l, columns: g, t: r, retry: o, empty: r.text("emptyBlueprints"), loading: r.text("loadingBlueprints"), rowId: (m) => `${m.blueprintId}:${m.version}`, select: c, mobile: (m) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(mc, { active: m.active, t: r }),
      /* @__PURE__ */ d.jsx("strong", { children: m.displayName }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      m.executionProfile,
      " · ",
      m.codingAgentProvider
    ] }),
    /* @__PURE__ */ d.jsxs("small", { children: [
      m.blueprintId,
      "@",
      m.version
    ] })
  ] }) });
}
function iS({ state: n, data: l, columns: r, t: o, retry: c, empty: f, loading: p, rowId: g, select: m, mobile: v }) {
  const S = Ja({ data: l, columns: r, getCoreRowModel: Za() });
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", "aria-live": "polite", children: p }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ d.jsx("strong", { children: f2(n.error, o) }),
    /* @__PURE__ */ d.jsx(ue, { onClick: c, children: o.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    n.error ? /* @__PURE__ */ d.jsx("p", { className: "pc-stale", role: "status", children: o.text("stale") }) : null,
    l.length === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: f }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((x) => /* @__PURE__ */ d.jsx("tr", { children: x.headers.map((b) => /* @__PURE__ */ d.jsx("th", { children: Cn(b.column.columnDef.header, b.getContext()) }, b.id)) }, x.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((x) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => m(x.original), onKeyDown: (b) => {
          b.key === "Enter" && m(x.original);
        }, children: x.getVisibleCells().map((b) => /* @__PURE__ */ d.jsx("td", { children: Cn(b.column.columnDef.cell, b.getContext()) }, b.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: l.map((x) => /* @__PURE__ */ d.jsx(ue, { variant: "ghost", type: "button", onClick: () => m(x), children: v(x) }, g(x))) })
    ] })
  ] });
}
function r2({ tab: n, state: l, environmentQuery: r, setEnvironmentQuery: o, blueprintQuery: c, setBlueprintQuery: f, t: p }) {
  var E;
  const g = n === "environments" ? r : c, m = ((E = l.value) == null ? void 0 : E.total) ?? 0, v = Math.max(1, Math.ceil(m / g.pageSize)), S = m === 0 ? 0 : (g.page - 1) * g.pageSize + 1, x = Math.min(m, g.page * g.pageSize);
  function b(C) {
    n === "environments" ? o((R) => ({ ...R, page: C })) : f((R) => ({ ...R, page: C }));
  }
  function _(C) {
    n === "environments" ? o((R) => ({ ...R, page: 1, pageSize: C })) : f((R) => ({ ...R, page: 1, pageSize: C }));
  }
  return !m && g.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: p.text("pageSummary", { start: p.number(S), end: p.number(x), total: p.number(m) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: p.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: g.pageSize, onChange: (C) => _(Number(C.target.value)), children: [
          /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(ue, { disabled: g.page <= 1 || l.loading, onClick: () => b(g.page - 1), children: p.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: p.text("pageNumber", { page: g.page, pages: v }) }),
      /* @__PURE__ */ d.jsx(ue, { disabled: g.page >= v || l.loading, onClick: () => b(g.page + 1), children: p.text("next") })
    ] })
  ] });
}
function o2({ open: n, initialBlueprintKey: l, host: r, blueprints: o, t: c, close: f, complete: p }) {
  const [g, m] = y.useState(), v = (g ?? o).filter((D) => D.active);
  y.useEffect(() => {
    if (!n) {
      m(void 0);
      return;
    }
    l && x((N) => ({ ...N, blueprintKey: l }));
    const D = new AbortController();
    return ib(r, D.signal).then((N) => {
      D.signal.aborted || m(N);
    }).catch(() => {
      D.signal.aborted || C(new we(503, "request_failed"));
    }), () => D.abort();
  }, [r, l, n]);
  const [S, x] = y.useState({ environmentId: "", displayName: "", blueprintKey: "" }), [b, _] = y.useState(!1), [E, C] = y.useState(), R = v.find((D) => `${D.blueprintId}:${D.version}` === S.blueprintKey);
  function j() {
    b || (x({ environmentId: "", displayName: "", blueprintKey: "" }), C(void 0), f());
  }
  async function A(D) {
    if (D.preventDefault(), !!R) {
      _(!0), C(void 0);
      try {
        await kw(r, { environmentId: S.environmentId, displayName: S.displayName, blueprintId: R.blueprintId, blueprintVersion: R.version }, Yy("environment")), p();
      } catch (N) {
        C(N instanceof we ? N : new we(503, "request_failed"));
      } finally {
        _(!1);
      }
    }
  }
  return /* @__PURE__ */ d.jsx(Kt, { open: n, onOpenChange: (D) => {
    D || j();
  }, children: /* @__PURE__ */ d.jsx(mo, { title: c.text("createEnvironmentTitle"), description: c.text("createEnvironmentDescription"), closeLabel: c.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: A, children: [
    /* @__PURE__ */ d.jsx($e, { label: c.text("environmentId"), help: c.text("stableIdHelp"), htmlFor: "pc-environment-id", children: /* @__PURE__ */ d.jsx(at, { id: "pc-environment-id", required: !0, maxLength: 191, autoComplete: "off", value: S.environmentId, onChange: (D) => x({ ...S, environmentId: D.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: c.text("displayName"), htmlFor: "pc-environment-name", children: /* @__PURE__ */ d.jsx(at, { id: "pc-environment-name", required: !0, maxLength: 128, autoComplete: "off", value: S.displayName, onChange: (D) => x({ ...S, displayName: D.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: c.text("blueprint"), help: c.text("blueprintSelectionHelp"), htmlFor: "pc-environment-blueprint", children: v.length > 5 ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
      inputId: "pc-environment-blueprint",
      label: c.text("blueprint"),
      value: S.blueprintKey,
      required: !0,
      options: v.map((D) => ({ value: D.blueprintId + ":" + D.version, label: D.displayName + " · v" + D.version, detail: D.blueprintId + " · " + D.executionProfile })),
      onPick: (D) => x({ ...S, blueprintKey: D })
    } }) : /* @__PURE__ */ d.jsxs(He, { id: "pc-environment-blueprint", required: !0, value: S.blueprintKey, onChange: (D) => x({ ...S, blueprintKey: D.target.value }), children: [
      /* @__PURE__ */ d.jsx(W, { value: "", children: c.text("selectBlueprint") }),
      v.map((D) => /* @__PURE__ */ d.jsxs(W, { value: `${D.blueprintId}:${D.version}`, children: [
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
        c.bytes(R.workspaceDiskBytes)
      ] })
    ] }) : null,
    v.length === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", children: c.text("noActiveBlueprint") }) : null,
    E ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: lS(E, c) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", onClick: j, disabled: b, children: c.text("cancel") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", disabled: b || !R, children: c.text(b ? "savingEnvironment" : "createEnvironment") })
    ] })
  ] }) }) });
}
const s2 = [
  { key: "nodejs", label: "Node.js / TS", blueprintId: "bp-nodejs-dev", displayName: "Node.js 标准开发环境", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" },
  { key: "python", label: "Python / AI", blueprintId: "bp-python-ai", displayName: "Python / AI 研发环境", executionProfile: "standard", workspaceDiskGiB: 40, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" },
  { key: "go", label: "Go 后端", blueprintId: "bp-go-backend", displayName: "Go 微服务研发环境", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" },
  { key: "fullstack", label: "全栈开发", blueprintId: "bp-fullstack", displayName: "全栈研发环境", executionProfile: "standard", workspaceDiskGiB: 50, codingAgentProvider: "codex-acp", codingAgentMode: "auto" }
];
function c2({ open: n, host: l, t: r, close: o, complete: c }) {
  var E;
  const f = { blueprintId: "", version: 1, displayName: "", repositoryBindingId: "", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve", requestedModelId: "" }, [p, g] = y.useState(f), [m, v] = y.useState(!1), [S, x] = y.useState();
  function b() {
    m || (g(f), x(void 0), o());
  }
  async function _(C) {
    C.preventDefault(), v(!0), x(void 0);
    try {
      await Lw(l, { ...p, workspaceDiskBytes: p.workspaceDiskGiB * 1024 ** 3 }, Yy("blueprint")), c();
    } catch (R) {
      x(R instanceof we ? R : new we(503, "request_failed"));
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ d.jsx(Kt, { open: n, onOpenChange: (C) => {
    C || b();
  }, children: /* @__PURE__ */ d.jsx(mo, { title: r.text("publishBlueprintTitle"), description: r.text("publishBlueprintDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: _, children: [
    /* @__PURE__ */ d.jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "4px" }, children: [
      /* @__PURE__ */ d.jsx("span", { style: { fontSize: "12px", color: "#64748b" }, children: "快速预设：" }),
      s2.map((C) => /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: () => g((R) => ({ ...R, blueprintId: C.blueprintId, displayName: C.displayName, executionProfile: C.executionProfile, workspaceDiskGiB: C.workspaceDiskGiB, codingAgentProvider: C.codingAgentProvider, codingAgentMode: C.codingAgentMode })), children: C.label }, C.key))
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("h2", { children: r.text("blueprintIdentity") }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: r.text("blueprintIdentity"), text: r.text("immutableBlueprintWarning") })
      ] }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("blueprintId"), help: r.text("stableIdHelp"), htmlFor: "pc-blueprint-id", children: /* @__PURE__ */ d.jsx(at, { id: "pc-blueprint-id", required: !0, maxLength: 191, autoComplete: "off", value: p.blueprintId, onChange: (C) => g({ ...p, blueprintId: C.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("version"), help: r.text("immutableVersionHelp"), htmlFor: "pc-blueprint-version", children: /* @__PURE__ */ d.jsx(at, { id: "pc-blueprint-version", required: !0, type: "number", min: "1", step: "1", value: p.version, onChange: (C) => g({ ...p, version: Number(C.target.value) }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("displayName"), htmlFor: "pc-blueprint-name", children: /* @__PURE__ */ d.jsx(at, { id: "pc-blueprint-name", required: !0, maxLength: 128, value: p.displayName, onChange: (C) => g({ ...p, displayName: C.target.value }) }) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: r.text("repositoryAndRuntime") }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("repositoryBindingId"), htmlFor: "pc-blueprint-binding", children: l.hasCapability(zy) ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-blueprint-binding",
        label: r.text("repositoryBindingId"),
        value: p.repositoryBindingId,
        load: (C) => SC(l, C),
        required: !0,
        onPick: (C) => g({ ...p, repositoryBindingId: C })
      } }) : /* @__PURE__ */ d.jsx(at, { id: "pc-blueprint-binding", required: !0, maxLength: 191, value: p.repositoryBindingId, onChange: (C) => g({ ...p, repositoryBindingId: C.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("executionProfile"), htmlFor: "pc-blueprint-profile", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-profile", label: r.text("executionProfile"), value: p.executionProfile, custom: !0, load: async (C) => cc(["standard", ...(await Ep(l, C)).map((R) => R.value)]), required: !0, onPick: (C) => g({ ...p, executionProfile: C }) } }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("workspaceDiskGiB"), htmlFor: "pc-blueprint-disk", children: /* @__PURE__ */ d.jsx(at, { id: "pc-blueprint-disk", required: !0, type: "number", min: "1", step: "1", value: p.workspaceDiskGiB, onChange: (C) => g({ ...p, workspaceDiskGiB: Number(C.target.value) }) }) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: r.text("codingAgent") }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("provider"), htmlFor: "pc-blueprint-provider", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-provider", label: r.text("provider"), value: p.codingAgentProvider, custom: !0, load: async (C) => cc(["codex-acp", ...(await ib(l, C)).map((R) => R.codingAgentProvider)]), required: !0, onPick: (C) => g({ ...p, codingAgentProvider: C, requestedModelId: "" }) } }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("mode"), htmlFor: "pc-blueprint-mode", children: /* @__PURE__ */ d.jsxs(He, { id: "pc-blueprint-mode", value: p.codingAgentMode, onChange: (C) => g({ ...p, codingAgentMode: C.target.value }), children: [
        /* @__PURE__ */ d.jsx(W, { value: "auto", children: r.text("auto") }),
        /* @__PURE__ */ d.jsx(W, { value: "approve", children: r.text("approve") }),
        /* @__PURE__ */ d.jsx(W, { value: "smart_approve", children: r.text("smart_approve") })
      ] }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("requestedModelId"), help: r.text("modelLabelHelp"), htmlFor: "pc-blueprint-model", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: { inputId: "pc-blueprint-model", label: r.text("requestedModelId"), value: p.requestedModelId, custom: !0, load: (E = l.choices) == null ? void 0 : E.models, parent: p.codingAgentProvider, onPick: (C) => g({ ...p, requestedModelId: C }) } }) })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: lS(S, r) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", onClick: b, disabled: m, children: r.text("cancel") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", disabled: m, children: r.text(m ? "savingEnvironment" : "publishBlueprint") })
    ] })
  ] }) }) });
}
function u2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("environmentDetails"), description: l.text("environmentDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(aS, { title: l.text("environmentFacts"), values: [[l.text("displayName"), n.displayName], [l.text("environmentId"), n.environmentId], [l.text("owner"), n.ownerUserId], [l.text("blueprint"), `${n.blueprintId}@${n.blueprintVersion}`], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function d2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("blueprintDetails"), description: l.text("blueprintDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(aS, { title: l.text("blueprintFacts"), values: [[l.text("displayName"), n.displayName], [l.text("blueprint"), `${n.blueprintId}@${n.version}`], [l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("executionProfile"), n.executionProfile], [l.text("workspaceDisk"), l.bytes(n.workspaceDiskBytes)], [l.text("codingAgent"), `${n.codingAgentProvider} · ${l.text(n.codingAgentMode)}`], [l.text("requestedModelId"), n.requestedModelId || l.text("notSpecified")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)]] }) }) : null });
}
function Ey(n, l) {
  return { ...n, loading: !1, error: l instanceof we ? l : new we(503, "request_failed") };
}
function f2(n, l) {
  return n.status === 403 ? l.text("environmentForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("environmentLoadFailed");
}
function lS(n, l) {
  return n.status === 403 ? l.text("environmentManageForbidden") : n.status === 409 ? l.text("environmentConflict") : n.status === 400 ? l.text("environmentInvalid") : l.text("environmentMutationFailed");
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
function sc({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function mc({ active: n, t: l }) {
  return /* @__PURE__ */ d.jsx(ti, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
const p2 = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" }, g2 = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" }, jy = { provider: "", active: "" }, Dy = { connectionId: "", access: "", active: "" };
function m2({ host: n }) {
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState("connections"), [c, f] = y.useState(p2), [p, g] = y.useState(g2), [m, v] = y.useState(jy), [S, x] = y.useState(Dy), [b, _] = y.useState({ loading: !0 }), [E, C] = y.useState({ loading: !1 }), [R, j] = y.useState(), [A, D] = y.useState(), [N, z] = y.useState(!1), [B, L] = y.useState(!1), [G, k] = y.useState(), [Q, J] = y.useState(), [le, fe] = y.useState(0);
  y.useEffect(() => {
    const q = new AbortController();
    return r === "connections" ? (_((re) => ({ ...re, loading: !0, error: void 0 })), Fy(n, c, q.signal).then(
      (re) => _({ loading: !1, value: re }),
      (re) => {
        q.signal.aborted || _((Re) => Ay(Re, re));
      }
    )) : (C((re) => ({ ...re, loading: !0, error: void 0 })), Gy(n, p, q.signal).then(
      (re) => C({ loading: !1, value: re }),
      (re) => {
        q.signal.aborted || C((Re) => Ay(Re, re));
      }
    )), () => q.abort();
  }, [n, r, c, p, le]);
  const he = n.hasCapability(_w), me = n.hasCapability(ww), K = r === "connections" ? b : E;
  function ee(q) {
    o(q), J(void 0), j(void 0), D(void 0);
  }
  function Z(q) {
    q.preventDefault(), f((re) => ({
      ...re,
      page: 1,
      ...m.provider ? { provider: m.provider } : { provider: void 0 },
      ...m.active ? { active: m.active } : { active: void 0 }
    }));
  }
  function se(q) {
    q.preventDefault();
    const re = S.connectionId.trim();
    re && !uS(re) || g((Re) => ({
      ...Re,
      page: 1,
      ...re ? { connectionId: re } : { connectionId: void 0 },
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
      /* @__PURE__ */ d.jsxs(ue, { onClick: () => fe((q) => q + 1), disabled: K.loading, children: [
        /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
        l.text("refresh")
      ] })
    ] }),
    Q ? /* @__PURE__ */ d.jsx("p", { className: "pc-success", role: "status", children: l.text(Q === "connection" ? "connectionCreated" : "bindingCreated") }) : null,
    /* @__PURE__ */ d.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": l.text("repositoryTitle"), children: [
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "repository-connections", "aria-controls": "repository-panel", tabIndex: r === "connections" ? 0 : -1, "aria-selected": r === "connections", onClick: () => ee("connections"), children: l.text("connections") }),
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", role: "tab", id: "repository-bindings", "aria-controls": "repository-panel", tabIndex: r === "bindings" ? 0 : -1, "aria-selected": r === "bindings", onClick: () => ee("bindings"), children: l.text("bindings") })
    ] }),
    /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", id: "repository-panel", role: "tabpanel", "aria-labelledby": `repository-${r}`, children: r === "connections" ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(h2, { draft: m, setDraft: v, query: c, setQuery: f, apply: Z, clear: () => {
        v(jy), f((q) => ({ ...q, page: 1, provider: void 0, active: void 0 }));
      }, canCreate: he, create: () => z(!0), t: l }),
      /* @__PURE__ */ d.jsx(x2, { state: b, t: l, retry: () => fe((q) => q + 1), select: j, canCreateBinding: me, bindConnection: (q) => {
        k(q.connectionId), L(!0);
      } }),
      /* @__PURE__ */ d.jsx(Ty, { state: b, query: c, setQuery: f, t: l })
    ] }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx(v2, { host: n, draft: S, setDraft: x, query: p, setQuery: g, apply: se, clear: () => {
        x(Dy), g((q) => ({ ...q, page: 1, connectionId: void 0, access: void 0, active: void 0 }));
      }, canCreate: me, create: () => {
        k(void 0), L(!0);
      }, t: l }),
      /* @__PURE__ */ d.jsx(y2, { state: E, t: l, retry: () => fe((q) => q + 1), select: D }),
      /* @__PURE__ */ d.jsx(Ty, { state: E, query: p, setQuery: g, t: l })
    ] }) }),
    /* @__PURE__ */ d.jsx(S2, { open: N, host: n, t: l, close: () => z(!1), complete: () => {
      z(!1), J("connection"), o("connections"), f((q) => ({ ...q, page: 1 })), fe((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(_2, { open: B, initialConnectionId: G, host: n, t: l, close: () => {
      L(!1), k(void 0);
    }, complete: () => {
      L(!1), k(void 0), J("binding"), o("bindings"), g((q) => ({ ...q, page: 1 })), fe((q) => q + 1);
    } }),
    /* @__PURE__ */ d.jsx(w2, { value: R, t: l, close: () => j(void 0) }),
    /* @__PURE__ */ d.jsx(C2, { value: A, t: l, close: () => D(void 0) })
  ] });
}
function h2({ draft: n, setDraft: l, query: r, setQuery: o, apply: c, clear: f, canCreate: p, create: g, t: m }) {
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: c, "aria-label": m.text("connectionFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: m.text("provider") }),
        /* @__PURE__ */ d.jsxs(He, { value: n.provider, onChange: (v) => l({ ...n, provider: v.target.value }), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: m.text("allProviders") }),
          ["github", "gitlab", "gitea", "public"].map((v) => /* @__PURE__ */ d.jsx(W, { value: v, children: m.text(v) }, v))
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: m.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: n.active, onChange: (v) => l({ ...n, active: v.target.value }), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: m.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(W, { value: "true", children: m.text("enabled") }),
          /* @__PURE__ */ d.jsx(W, { value: "false", children: m.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: m.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (v) => o((S) => ({ ...S, page: 1, sort: v.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "updated_at", children: m.text("updated") }),
          /* @__PURE__ */ d.jsx(W, { value: "created_at", children: m.text("created") }),
          /* @__PURE__ */ d.jsx(W, { value: "connection_id", children: m.text("connectionId") }),
          /* @__PURE__ */ d.jsx(W, { value: "provider", children: m.text("provider") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: m.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (v) => o((S) => ({ ...S, page: 1, direction: v.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "desc", children: m.text("descending") }),
          /* @__PURE__ */ d.jsx(W, { value: "asc", children: m.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsx("div", { className: "pc-toolbar__controls", children: /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: f, children: m.text("clearFilters") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", children: m.text("applyFilters") }),
      p ? /* @__PURE__ */ d.jsxs(ue, { type: "button", variant: "primary", onClick: g, children: [
        /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
        m.text("newConnection")
      ] }) : null
    ] }) })
  ] });
}
function v2({ host: n, draft: l, setDraft: r, query: o, setQuery: c, apply: f, clear: p, canCreate: g, create: m, t: v }) {
  const S = !!l.connectionId.trim() && !uS(l.connectionId.trim());
  return /* @__PURE__ */ d.jsxs("form", { className: "pc-toolbar", onSubmit: f, "aria-label": v.text("bindingFilters"), children: [
    /* @__PURE__ */ d.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("connectionId") }),
        /* @__PURE__ */ d.jsx("praxis-choice", { config: {
          label: v.text("connectionId"),
          value: l.connectionId,
          custom: !0,
          load: (x) => nb(n, x, !1),
          onPick: (x) => r({ ...l, connectionId: x })
        } })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("access") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.access, onChange: (x) => r({ ...l, access: x.target.value }), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: v.text("allAccessModes") }),
          /* @__PURE__ */ d.jsx(W, { value: "read_only", children: v.text("read_only") }),
          /* @__PURE__ */ d.jsx(W, { value: "read_write", children: v.text("read_write") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("status") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.active, onChange: (x) => r({ ...l, active: x.target.value }), children: [
          /* @__PURE__ */ d.jsx(W, { value: "", children: v.text("allStatuses") }),
          /* @__PURE__ */ d.jsx(W, { value: "true", children: v.text("enabled") }),
          /* @__PURE__ */ d.jsx(W, { value: "false", children: v.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("sortBy") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.sort, onChange: (x) => c((b) => ({ ...b, page: 1, sort: x.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "updated_at", children: v.text("updated") }),
          /* @__PURE__ */ d.jsx(W, { value: "created_at", children: v.text("created") }),
          /* @__PURE__ */ d.jsx(W, { value: "repository_path", children: v.text("repositoryPath") }),
          /* @__PURE__ */ d.jsx(W, { value: "access", children: v.text("access") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: v.text("direction") }),
        /* @__PURE__ */ d.jsxs(He, { value: o.direction, onChange: (x) => c((b) => ({ ...b, page: 1, direction: x.target.value })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "desc", children: v.text("descending") }),
          /* @__PURE__ */ d.jsx(W, { value: "asc", children: v.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: p, children: v.text("clearFilters") }),
        /* @__PURE__ */ d.jsx(ue, { type: "submit", disabled: S, children: v.text("applyFilters") }),
        g ? /* @__PURE__ */ d.jsxs(ue, { type: "button", variant: "primary", onClick: m, children: [
          /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
          v.text("newBinding")
        ] }) : null
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-filter-error", role: "alert", children: v.text("invalidFilter") }) : null
  ] });
}
function x2({ state: n, t: l, retry: r, select: o, canCreateBinding: c, bindConnection: f }) {
  const p = y.useMemo(() => [
    { id: "connection", header: l.text("connectionId"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(sS, { primary: g.original.connectionId, secondary: g.original.revision }) },
    { id: "provider", header: l.text("provider"), cell: ({ row: g }) => l.text(g.original.provider) },
    { id: "origin", header: l.text("upstreamOrigin"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("code", { children: g.original.upstreamOrigin }) },
    { id: "credential", header: l.text("credentialState"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(ti, { tone: g.original.credentialConfigured ? "success" : "neutral", children: l.text(g.original.credentialConfigured ? "credentialConfigured" : "noCredential") }) },
    { id: "status", header: l.text("status"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(hc, { active: g.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(g.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(g.original.updatedAtMilliseconds) }) },
    { id: "actions", header: l.text("actions"), cell: ({ row: g }) => /* @__PURE__ */ d.jsx(ng, { moreLabel: l.text("moreActions"), actions: [
      ...c && g.original.active ? [{ key: "bind", label: l.text("bindRepository"), onClick: () => f(g.original) }] : []
    ] }) }
  ], [f, c, o, l]);
  return /* @__PURE__ */ d.jsx(rS, { state: n, columns: p, t: l, retry: r, empty: l.text("emptyConnections"), loading: l.text("loadingConnections"), rowId: (g) => g.connectionId, select: o, mobile: (g) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(hc, { active: g.active, t: l }),
      /* @__PURE__ */ d.jsx("strong", { children: g.connectionId }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      l.text(g.provider),
      " · ",
      g.upstreamOrigin
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: l.dateTime(g.updatedAtMilliseconds) })
  ] }) });
}
function y2({ state: n, t: l, retry: r, select: o }) {
  const c = y.useMemo(() => [
    { id: "repository", header: l.text("repositoryPath"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(sS, { primary: f.original.repositoryPath, secondary: f.original.repositoryBindingId }) },
    { id: "connection", header: l.text("connectionId"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx("code", { children: f.original.connectionId }) },
    { id: "branch", header: l.text("defaultBranch"), cell: ({ row: f }) => f.original.defaultBranch || l.text("notSpecified") },
    { id: "access", header: l.text("access"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(ti, { tone: f.original.access === "read_write" ? "warning" : "neutral", children: l.text(f.original.access) }) },
    { id: "status", header: l.text("status"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx(hc, { active: f.original.active, t: l }) },
    { id: "updated", header: l.text("updated"), cell: ({ row: f }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(f.original.updatedAtMilliseconds).toISOString(), children: l.dateTime(f.original.updatedAtMilliseconds) }) }
  ], [o, l]);
  return /* @__PURE__ */ d.jsx(rS, { state: n, columns: c, t: l, retry: r, empty: l.text("emptyBindings"), loading: l.text("loadingBindings"), rowId: (f) => f.repositoryBindingId, select: o, mobile: (f) => /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx(hc, { active: f.active, t: l }),
      /* @__PURE__ */ d.jsx("strong", { children: f.repositoryPath }),
      /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ d.jsxs("span", { children: [
      f.connectionId,
      " · ",
      l.text(f.access)
    ] }),
    /* @__PURE__ */ d.jsx("small", { children: l.dateTime(f.updatedAtMilliseconds) })
  ] }) });
}
function rS({ state: n, columns: l, t: r, retry: o, empty: c, loading: f, rowId: p, select: g, mobile: m }) {
  var x;
  const v = ((x = n.value) == null ? void 0 : x.items) ?? [], S = Ja({ data: v, columns: l, getCoreRowModel: Za() });
  return n.loading && !n.value ? /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: f }) : n.error && !n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ d.jsx("strong", { children: R2(n.error, r) }),
    n.error.status !== 403 && /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: o, children: r.text("retry") })
  ] }) : /* @__PURE__ */ d.jsxs("div", { className: "pc-table-region", "aria-busy": n.loading, children: [
    n.error && n.value ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      r.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: o, children: r.text("retry") })
    ] }) : null,
    v.length === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: c }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: S.getHeaderGroups().map((b) => /* @__PURE__ */ d.jsx("tr", { children: b.headers.map((_) => /* @__PURE__ */ d.jsx("th", { children: Cn(_.column.columnDef.header, _.getContext()) }, _.id)) }, b.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: S.getRowModel().rows.map((b) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => g(b.original), onKeyDown: (_) => {
          (_.key === "Enter" || _.key === " ") && (_.preventDefault(), g(b.original));
        }, children: b.getVisibleCells().map((_) => /* @__PURE__ */ d.jsx("td", { children: Cn(_.column.columnDef.cell, _.getContext()) }, _.id)) }, p(b.original))) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: v.map((b) => /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: () => g(b), children: m(b) }, p(b))) })
    ] })
  ] });
}
function Ty({ state: n, query: l, setQuery: r, t: o }) {
  var m;
  const c = ((m = n.value) == null ? void 0 : m.total) ?? 0, f = Math.max(1, Math.ceil(c / l.pageSize)), p = c === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(c, l.page * l.pageSize);
  return !c && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
async function b2(n, l, r) {
  const o = l.replace(/\/+$/, "");
  if (n === "github") {
    const c = o === "https://github.com" ? "https://api.github.com" : `${o}/api/v3`, f = await fetch(`${c}/user/repos?per_page=100&sort=updated`, {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${r}` }
    });
    if (!f.ok) throw new Error(`GitHub API HTTP ${f.status}`);
    return (await f.json()).filter((g) => g.full_name).map((g) => ({
      path: g.full_name,
      defaultBranch: g.default_branch || "main",
      isPrivate: !!g.private,
      description: g.description || void 0
    }));
  }
  if (n === "gitlab") {
    const c = await fetch(`${o}/api/v4/projects?membership=true&per_page=100&order_by=updated_at`, {
      headers: { Accept: "application/json", "PRIVATE-TOKEN": r }
    });
    if (!c.ok) throw new Error(`GitLab API HTTP ${c.status}`);
    return (await c.json()).filter((p) => p.path_with_namespace).map((p) => ({
      path: p.path_with_namespace,
      defaultBranch: p.default_branch || "main",
      isPrivate: p.visibility !== "public",
      description: p.description || void 0
    }));
  }
  if (n === "gitea") {
    const c = await fetch(`${o}/api/v1/user/repos?limit=100`, {
      headers: { Accept: "application/json", Authorization: `token ${r}` }
    });
    if (!c.ok) throw new Error(`Gitea API HTTP ${c.status}`);
    return (await c.json()).filter((p) => p.full_name).map((p) => ({
      path: p.full_name,
      defaultBranch: p.default_branch || "main",
      isPrivate: !!p.private,
      description: p.description || void 0
    }));
  }
  return [];
}
function Vf(n) {
  return n.toLowerCase().replace(/[^a-z0-9._:-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || `repo-${Date.now()}`;
}
function S2({ open: n, host: l, t: r, close: o, complete: c }) {
  var re, Re;
  const f = !!l.provisionSecretGrant, [p, g] = y.useState(f ? "quick" : "existing"), [m, v] = y.useState({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), [S, x] = y.useState(""), [b, _] = y.useState(!1), [E, C] = y.useState(), [R, j] = y.useState([]), [A, D] = y.useState(""), [N, z] = y.useState(() => /* @__PURE__ */ new Set()), [B, L] = y.useState("read_write"), [G, k] = y.useState(!1), [Q, J] = y.useState(), [le, fe] = y.useState();
  function he() {
    v({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), x(""), j([]), D(""), z(/* @__PURE__ */ new Set()), C(void 0), J(void 0);
  }
  function me() {
    G || (he(), fe(void 0), o());
  }
  function K(ce) {
    ce || me();
  }
  async function ee() {
    var ce;
    if (!(!S.trim() || m.provider === "public")) {
      _(!0), C(void 0);
      try {
        const O = await b2(m.provider, m.upstreamOrigin, S.trim());
        if (j(O), !m.connectionId.trim()) {
          const X = ((ce = O[0]) == null ? void 0 : ce.path.split("/")[0]) || "main";
          v((te) => ({ ...te, connectionId: Vf(`${te.provider}-${X}`) }));
        }
        O.length === 0 && C("Token 验证成功，但未发现可见仓库。");
      } catch (O) {
        C(`拉取失败：${O instanceof Error ? O.message : String(O)}（仍可直接保存连接）`);
      } finally {
        _(!1);
      }
    }
  }
  function Z(ce) {
    z((O) => {
      const X = new Set(O);
      return X.has(ce) ? X.delete(ce) : X.add(ce), X;
    });
  }
  async function se(ce) {
    ce.preventDefault(), k(!0), fe(void 0), J(void 0);
    try {
      const O = m.connectionId.trim() || Vf(`${m.provider}-${Date.now().toString(36)}`);
      let X = m.credentialSecretId.trim(), te = m.credentialGrantId.trim();
      if (m.provider !== "public" && p === "quick" && l.provisionSecretGrant) {
        if (!S.trim()) {
          C("请粘贴 Personal Access Token"), k(!1);
          return;
        }
        J("正在自动托管加密密钥与授权...");
        const xe = await l.provisionSecretGrant({
          name: `git-${O}`,
          kind: "bearer_token",
          secretValue: S.trim(),
          purpose: "git_repository",
          connectionKey: O,
          routeKey: O
        });
        X = xe.secretId, te = xe.grantId;
      }
      J("正在创建 Git 连接..."), await Pw(l, {
        ...m,
        connectionId: O,
        credentialSecretId: m.provider === "public" ? "" : X,
        credentialGrantId: m.provider === "public" ? "" : te
      }, qf("connection"));
      const oe = R.filter((xe) => N.has(xe.path));
      if (oe.length > 0) {
        J(`正在自动绑定 ${oe.length} 个仓库...`);
        for (const xe of oe)
          await $y(l, {
            repositoryBindingId: Vf(`${O}-${xe.path.replace("/", "-")}`),
            connectionId: O,
            repositoryPath: xe.path,
            defaultBranch: xe.defaultBranch || "main",
            access: B,
            active: !0
          }, qf("binding"));
      }
      he(), c();
    } catch (O) {
      fe(O instanceof we ? O : new we(503, "request_failed"));
    } finally {
      k(!1), J(void 0);
    }
  }
  const q = y.useMemo(() => {
    const ce = A.trim().toLowerCase();
    return ce ? R.filter((O) => O.path.toLowerCase().includes(ce) || (O.description ?? "").toLowerCase().includes(ce)) : R;
  }, [R, A]);
  return /* @__PURE__ */ d.jsx(Kt, { open: n, onOpenChange: K, children: /* @__PURE__ */ d.jsx(mo, { title: r.text("newConnectionTitle"), description: r.text("newConnectionDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: se, children: [
    f && m.provider !== "public" ? /* @__PURE__ */ d.jsxs("div", { style: { display: "flex", gap: "8px", marginBottom: "4px" }, children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", variant: p === "quick" ? "primary" : "ghost", onClick: () => g("quick"), children: "一步快速连接（推荐）" }),
      /* @__PURE__ */ d.jsx(ue, { type: "button", variant: p === "existing" ? "primary" : "ghost", onClick: () => g("existing"), children: "选择已有密钥" })
    ] }) : null,
    /* @__PURE__ */ d.jsx($e, { label: r.text("provider"), help: m.provider === "public" ? r.text("publicConnectionHelp") : void 0, htmlFor: "pc-new-provider", children: /* @__PURE__ */ d.jsx(He, { id: "pc-new-provider", value: m.provider, onChange: (ce) => {
      const O = ce.target.value, X = { github: "https://github.com", gitlab: "https://gitlab.com", gitea: "", public: "" }, te = !m.upstreamOrigin || m.upstreamOrigin === X[m.provider];
      v({ ...m, provider: O, upstreamOrigin: te ? X[O] : m.upstreamOrigin, credentialSecretId: "", credentialGrantId: "" }), j([]), z(/* @__PURE__ */ new Set());
    }, children: ["github", "gitlab", "gitea", "public"].map((ce) => /* @__PURE__ */ d.jsx(W, { value: ce, children: r.text(ce) }, ce)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("upstreamOrigin"), help: r.text("upstreamOriginHelp"), htmlFor: "pc-new-origin", children: /* @__PURE__ */ d.jsx(at, { id: "pc-new-origin", required: !0, type: "url", maxLength: 1024, autoComplete: "off", spellCheck: !1, value: m.upstreamOrigin, onChange: (ce) => v({ ...m, upstreamOrigin: ce.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("connectionId"), help: r.text("connectionIdHelp"), htmlFor: "pc-new-connection-id", children: /* @__PURE__ */ d.jsx(at, { id: "pc-new-connection-id", placeholder: "留空将自动生成，如 github-org", maxLength: 191, autoComplete: "off", spellCheck: !1, value: m.connectionId, onChange: (ce) => v({ ...m, connectionId: ce.target.value }) }) }),
    m.provider !== "public" && p === "quick" && f ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx($e, { label: "访问令牌 (PAT Token)", help: "粘贴 GitHub / GitLab / Gitea Token，将自动加密托管到组织密钥并签发授权", htmlFor: "pc-quick-git-token", children: /* @__PURE__ */ d.jsxs("div", { style: { display: "flex", gap: "8px", alignItems: "center" }, children: [
        /* @__PURE__ */ d.jsx(at, { id: "pc-quick-git-token", type: "password", autoComplete: "new-password", placeholder: "ghp_... / glpat-...", value: S, onChange: (ce) => x(ce.target.value) }),
        /* @__PURE__ */ d.jsx(ue, { type: "button", disabled: b || !S.trim() || !m.upstreamOrigin.trim(), onClick: () => {
          ee();
        }, children: b ? "拉取中..." : "拉取仓库" })
      ] }) }),
      E ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "status", children: E }) : null,
      R.length > 0 ? /* @__PURE__ */ d.jsxs("div", { style: { border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px", display: "grid", gap: "8px", background: "#f8fafc" }, children: [
        /* @__PURE__ */ d.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ d.jsxs("strong", { style: { fontSize: "13px" }, children: [
            "已发现 ",
            R.length,
            " 个仓库（已选 ",
            N.size,
            " 个一键绑定）"
          ] }),
          /* @__PURE__ */ d.jsxs(He, { "aria-label": "默认权限", value: B, onChange: (ce) => L(ce.target.value), children: [
            /* @__PURE__ */ d.jsx(W, { value: "read_write", children: "读写 (read_write)" }),
            /* @__PURE__ */ d.jsx(W, { value: "read_only", children: "只读 (read_only)" })
          ] })
        ] }),
        /* @__PURE__ */ d.jsx(at, { type: "search", placeholder: "搜索仓库名...", value: A, onChange: (ce) => D(ce.target.value) }),
        /* @__PURE__ */ d.jsx("div", { style: { maxHeight: "180px", overflowY: "auto", display: "grid", gap: "4px", background: "#fff", borderRadius: "6px", padding: "6px", border: "1px solid #e2e8f0" }, children: q.map((ce) => /* @__PURE__ */ d.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "8px", padding: "4px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }, children: [
          /* @__PURE__ */ d.jsx("input", { type: "checkbox", checked: N.has(ce.path), onChange: () => Z(ce.path) }),
          /* @__PURE__ */ d.jsx("span", { style: { fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: ce.path }),
          /* @__PURE__ */ d.jsx("small", { style: { color: "#64748b" }, children: ce.defaultBranch }),
          /* @__PURE__ */ d.jsx(ti, { tone: ce.isPrivate ? "neutral" : "success", children: ce.isPrivate ? "私有" : "公开" })
        ] }, ce.path)) })
      ] }) : null
    ] }) : m.provider !== "public" ? /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx($e, { label: r.text("credentialSecretId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-secret", children: (re = l.choices) != null && re.gitSecrets ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-new-secret",
        label: r.text("credentialSecretId"),
        value: m.credentialSecretId,
        required: !0,
        custom: !0,
        load: l.choices.gitSecrets,
        onPick: (ce) => v({ ...m, credentialSecretId: ce, credentialGrantId: "" })
      } }) : /* @__PURE__ */ d.jsx(at, { id: "pc-new-secret", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: m.credentialSecretId, onChange: (ce) => v({ ...m, credentialSecretId: ce.target.value }) }) }),
      /* @__PURE__ */ d.jsx($e, { label: r.text("credentialGrantId"), help: r.text("credentialReferenceHelp"), htmlFor: "pc-new-grant", children: (Re = l.choices) != null && Re.gitGrants ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
        inputId: "pc-new-grant",
        label: r.text("credentialGrantId"),
        value: m.credentialGrantId,
        required: !0,
        custom: !0,
        load: l.choices.gitGrants,
        parent: m.credentialSecretId,
        disabled: !m.credentialSecretId,
        onPick: (ce) => v({ ...m, credentialGrantId: ce })
      } }) : /* @__PURE__ */ d.jsx(at, { id: "pc-new-grant", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: m.credentialGrantId, onChange: (ce) => v({ ...m, credentialGrantId: ce.target.value }) }) })
    ] }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-checkbox", children: [
      /* @__PURE__ */ d.jsx(W0, { id: "pc-new-connection-active", checked: m.active, onCheckedChange: (ce) => v({ ...m, active: ce }) }),
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("label", { htmlFor: "pc-new-connection-active", children: /* @__PURE__ */ d.jsx("strong", { children: r.text("enableConnection") }) }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: r.text("enableConnection"), text: r.text("enableConnectionHelp") })
      ] })
    ] }),
    Q ? /* @__PURE__ */ d.jsx("p", { role: "status", style: { fontSize: "12.5px", color: "#2563eb", margin: 0 }, children: Q }) : null,
    le ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: cS(le, r) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", onClick: me, disabled: G, children: r.text("cancel") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", disabled: G, children: G ? r.text("savingRepository") : N.size > 0 ? `连接并绑定 (${N.size})` : r.text("createConnection") })
    ] })
  ] }) }) });
}
function _2({ open: n, initialConnectionId: l, host: r, t: o, close: c, complete: f }) {
  const [p, g] = y.useState({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 }), [m, v] = y.useState(!1), [S, x] = y.useState();
  y.useEffect(() => {
    n && l && g((R) => ({ ...R, connectionId: l }));
  }, [l, n]);
  function b() {
    g({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 });
  }
  function _() {
    m || (b(), x(void 0), c());
  }
  function E(R) {
    R || _();
  }
  async function C(R) {
    R.preventDefault(), v(!0), x(void 0);
    try {
      await $y(r, p, qf("binding")), b(), f();
    } catch (j) {
      x(j instanceof we ? j : new we(503, "request_failed"));
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ d.jsx(Kt, { open: n, onOpenChange: E, children: /* @__PURE__ */ d.jsx(mo, { title: o.text("newBindingTitle"), description: o.text("newBindingDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-repository-form", onSubmit: C, children: [
    /* @__PURE__ */ d.jsx($e, { label: o.text("repositoryBindingId"), help: o.text("bindingIdHelp"), htmlFor: "pc-new-binding-id", children: /* @__PURE__ */ d.jsx(at, { id: "pc-new-binding-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: p.repositoryBindingId, onChange: (R) => g({ ...p, repositoryBindingId: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("connectionId"), help: o.text("bindingConnectionHelp"), htmlFor: "pc-binding-connection", children: /* @__PURE__ */ d.jsx("praxis-choice", { config: {
      inputId: "pc-binding-connection",
      label: o.text("connectionId"),
      value: p.connectionId,
      required: !0,
      load: (R) => nb(r, R, !0),
      onPick: (R) => g({ ...p, connectionId: R })
    } }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("repositoryPath"), help: o.text("repositoryPathHelp"), htmlFor: "pc-repository-path", children: /* @__PURE__ */ d.jsx(at, { id: "pc-repository-path", required: !0, maxLength: 512, autoComplete: "off", spellCheck: !1, placeholder: o.text("repositoryPathPlaceholder"), value: p.repositoryPath, onChange: (R) => g({ ...p, repositoryPath: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("defaultBranch"), help: o.text("defaultBranchHelp"), htmlFor: "pc-default-branch", children: /* @__PURE__ */ d.jsx(at, { id: "pc-default-branch", maxLength: 255, autoComplete: "off", spellCheck: !1, value: p.defaultBranch, onChange: (R) => g({ ...p, defaultBranch: R.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: o.text("access"), help: o.text("accessHelp"), htmlFor: "pc-binding-access", children: /* @__PURE__ */ d.jsxs(He, { id: "pc-binding-access", value: p.access, onChange: (R) => g({ ...p, access: R.target.value }), children: [
      /* @__PURE__ */ d.jsx(W, { value: "read_only", children: o.text("read_only") }),
      /* @__PURE__ */ d.jsx(W, { value: "read_write", children: o.text("read_write") })
    ] }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-checkbox", children: [
      /* @__PURE__ */ d.jsx(W0, { id: "pc-new-binding-active", checked: p.active, onCheckedChange: (R) => g({ ...p, active: R }) }),
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("label", { htmlFor: "pc-new-binding-active", children: /* @__PURE__ */ d.jsx("strong", { children: o.text("enableBinding") }) }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: o.text("enableBinding"), text: o.text("enableBindingHelp") })
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: cS(S, o) }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", onClick: _, disabled: m, children: o.text("cancel") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", disabled: m, children: o.text(m ? "savingRepository" : "createBinding") })
    ] })
  ] }) }) });
}
function w2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("connectionDetails"), description: l.text("connectionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(oS, { title: l.text("connectionFacts"), values: [[l.text("connectionId"), n.connectionId], [l.text("provider"), l.text(n.provider)], [l.text("upstreamOrigin"), n.upstreamOrigin], [l.text("credentialState"), l.text(n.credentialConfigured ? "credentialConfigured" : "noCredential")], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function C2({ value: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
    o || r();
  }, children: n ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("bindingDetails"), description: l.text("bindingDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsx(oS, { title: l.text("bindingFacts"), values: [[l.text("repositoryBindingId"), n.repositoryBindingId], [l.text("repositoryPath"), n.repositoryPath], [l.text("connectionId"), n.connectionId], [l.text("defaultBranch"), n.defaultBranch || l.text("notSpecified")], [l.text("access"), l.text(n.access)], [l.text("status"), l.text(n.active ? "enabled" : "disabled")], [l.text("revision"), n.revision], [l.text("created"), l.dateTime(n.createdAtMilliseconds)], [l.text("updated"), l.dateTime(n.updatedAtMilliseconds)]] }) }) : null });
}
function oS({ title: n, values: l }) {
  return /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ d.jsx("h2", { children: n }),
    /* @__PURE__ */ d.jsx("dl", { children: l.map(([r, o]) => /* @__PURE__ */ d.jsxs("div", { children: [
      /* @__PURE__ */ d.jsx("dt", { children: r }),
      /* @__PURE__ */ d.jsx("dd", { children: o })
    ] }, r)) })
  ] });
}
function sS({ primary: n, secondary: l }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ d.jsx("strong", { children: n }),
    /* @__PURE__ */ d.jsx("small", { children: l })
  ] });
}
function hc({ active: n, t: l }) {
  return /* @__PURE__ */ d.jsx(ti, { tone: n ? "success" : "neutral", children: l.text(n ? "enabled" : "disabled") });
}
function Ay(n, l) {
  return { ...n, loading: !1, error: l instanceof we ? l : new we(503, "request_failed") };
}
function R2(n, l) {
  return (n == null ? void 0 : n.status) === 403 ? l.text("repositoryForbidden") : (n == null ? void 0 : n.status) === 429 ? l.text("rateLimited") : l.text("repositoryLoadFailed");
}
function cS(n, l) {
  return n.status === 403 ? l.text("repositoryManageForbidden") : n.status === 409 ? l.text("repositoryConflict") : n.status === 429 ? l.text("rateLimited") : n.status === 400 ? l.text("repositoryInvalid") : l.text("repositoryCreateFailed");
}
function uS(n) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(n);
}
const E2 = { page: 1, pageSize: 20, sort: "last_observed_at", direction: "desc" }, Ff = { sessionId: "", workspaceId: "", userId: "" }, j2 = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;
function D2({ host: n }) {
  var B, L, G;
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState(E2), [c, f] = y.useState(Ff), [p, g] = y.useState({ loading: !0 }), [m, v] = y.useState(), [S, x] = y.useState(0), [b, _] = y.useState(!1);
  y.useEffect(() => {
    const k = new AbortController();
    return g((Q) => ({ ...Q, loading: !0, error: void 0 })), Hw(n, r, k.signal).then(
      (Q) => g({ loading: !1, value: Q }),
      (Q) => {
        k.signal.aborted || g((J) => ({ ...J, loading: !1, error: Q instanceof we ? Q : new we(503, "request_failed") }));
      }
    ), () => k.abort();
  }, [n, r, S]);
  const E = y.useMemo(() => [
    { id: "session", header: l.text("sessionId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.sessionId }) },
    { id: "workspace", header: l.text("workspaceId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.workspaceId }) },
    { id: "user", header: l.text("userId"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("code", { children: k.original.userId }) },
    { id: "first", header: l.text("firstObserved"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(k.original.firstObservedAtMilliseconds).toISOString(), children: l.dateTime(k.original.firstObservedAtMilliseconds) }) },
    { id: "last", header: l.text("lastObserved"), cell: ({ row: k }) => /* @__PURE__ */ d.jsx("time", { dateTime: new Date(k.original.lastObservedAtMilliseconds).toISOString(), children: l.dateTime(k.original.lastObservedAtMilliseconds) }) }
  ], [l]), C = Ja({ data: ((B = p.value) == null ? void 0 : B.items) ?? [], columns: E, getCoreRowModel: Za() }), R = ((L = p.value) == null ? void 0 : L.items) ?? [], j = n.hasCapability(xp);
  function A(k) {
    f((Q) => Q.userId === k ? Q : { ...Ff, userId: k }), _(!1);
  }
  function D(k) {
    const Q = R.find((J) => J.sessionId === k);
    f(Q ? { sessionId: k, workspaceId: Q.workspaceId, userId: Q.userId } : { ...c, sessionId: k }), _(!1);
  }
  function N(k) {
    k.preventDefault();
    const Q = { sessionId: c.sessionId.trim(), workspaceId: c.workspaceId.trim(), userId: c.userId.trim() };
    if (Object.values(Q).some((J) => J !== "" && !j2.test(J))) {
      _(!0);
      return;
    }
    _(!1), o((J) => ({ ...J, page: 1, sessionId: Q.sessionId || void 0, workspaceId: Q.workspaceId || void 0, userId: Q.userId || void 0 }));
  }
  function z() {
    f(Ff), _(!1), o((k) => ({ page: 1, pageSize: k.pageSize, sort: k.sort, direction: k.direction }));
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
      /* @__PURE__ */ d.jsxs(ue, { onClick: () => x((k) => k + 1), disabled: p.loading, children: [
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
              value: c.sessionId,
              custom: !0,
              options: R.map((k) => ({ value: k.sessionId, label: k.sessionId, detail: k.workspaceId + " · " + k.userId })),
              onPick: D
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("workspaceId") }),
            /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("workspaceId"),
              value: c.workspaceId,
              parent: c.userId,
              custom: !0,
              load: j ? (k) => bC(n, k, c.userId) : void 0,
              options: j ? void 0 : cc(R.filter((k) => !c.userId || k.userId === c.userId).map((k) => k.workspaceId)),
              onPick: (k) => {
                _(!1), k !== c.workspaceId && f({ ...c, workspaceId: k, sessionId: "" });
              }
            } })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("userId") }),
            (G = n.choices) != null && G.members ? /* @__PURE__ */ d.jsx("praxis-choice", { config: {
              label: l.text("userId"),
              value: c.userId,
              load: n.choices.members,
              custom: !0,
              placeholder: l.text("filterUserPlaceholder"),
              onPick: A
            } }) : /* @__PURE__ */ d.jsx(at, { value: c.userId, maxLength: 191, autoComplete: "off", onChange: (k) => A(k.target.value), placeholder: l.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("sortBy") }),
            /* @__PURE__ */ d.jsxs(He, { value: r.sort, onChange: (k) => o((Q) => ({ ...Q, page: 1, sort: k.target.value })), children: [
              /* @__PURE__ */ d.jsx(W, { value: "last_observed_at", children: l.text("lastObserved") }),
              /* @__PURE__ */ d.jsx(W, { value: "first_observed_at", children: l.text("firstObserved") }),
              /* @__PURE__ */ d.jsx(W, { value: "user_id", children: l.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ d.jsxs("label", { children: [
            /* @__PURE__ */ d.jsx("span", { children: l.text("direction") }),
            /* @__PURE__ */ d.jsxs(He, { value: r.direction, onChange: (k) => o((Q) => ({ ...Q, page: 1, direction: k.target.value })), children: [
              /* @__PURE__ */ d.jsx(W, { value: "desc", children: l.text("descending") }),
              /* @__PURE__ */ d.jsx(W, { value: "asc", children: l.text("ascending") })
            ] })
          ] })
        ] }),
        b ? /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: l.text("sessionFilterInvalid") }) : null,
        /* @__PURE__ */ d.jsxs("div", { className: "pc-toolbar__actions", children: [
          /* @__PURE__ */ d.jsx("praxis-tip", { label: l.text("sessionFilters"), text: l.text("sessionExactFilterHelp") }),
          /* @__PURE__ */ d.jsx(ue, { type: "button", onClick: z, children: l.text("reset") }),
          /* @__PURE__ */ d.jsxs(ue, { type: "submit", variant: "primary", children: [
            /* @__PURE__ */ d.jsx(TC, { "aria-hidden": "true", size: 15 }),
            l.text("applyFilters")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(T2, { state: p, table: C, t: l, retry: () => x((k) => k + 1), select: (k) => v((Q) => Q === k ? void 0 : k) }),
      /* @__PURE__ */ d.jsx(A2, { state: p, query: r, setQuery: o, t: l })
    ] }),
    /* @__PURE__ */ d.jsx(Kt, { open: !!m, onOpenChange: (k) => {
      k || v(void 0);
    }, children: m ? /* @__PURE__ */ d.jsx(Ti, { title: l.text("sessionDetails"), description: l.text("sessionDetailsDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ d.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ d.jsx("h2", { children: l.text("sessionFacts") }),
      /* @__PURE__ */ d.jsx("dl", { children: [
        [l.text("sessionId"), m.sessionId],
        [l.text("workspaceId"), m.workspaceId],
        [l.text("userId"), m.userId],
        [l.text("firstObserved"), l.dateTime(m.firstObservedAtMilliseconds)],
        [l.text("lastObserved"), l.dateTime(m.lastObservedAtMilliseconds)]
      ].map(([k, Q]) => /* @__PURE__ */ d.jsxs("div", { children: [
        /* @__PURE__ */ d.jsx("dt", { children: k }),
        /* @__PURE__ */ d.jsx("dd", { children: Q })
      ] }, k)) })
    ] }) }) : null })
  ] });
}
function T2({ state: n, table: l, t: r, retry: o, select: c }) {
  if (n.loading && !n.value) return /* @__PURE__ */ d.jsx("div", { className: "pc-state", "aria-live": "polite", children: r.text("loadingSessions") });
  if (n.error && !n.value) return /* @__PURE__ */ d.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ d.jsx("strong", { children: O2(n.error, r) }),
    /* @__PURE__ */ d.jsx(ue, { onClick: o, children: r.text("retry") })
  ] });
  const f = l.getRowModel().rows;
  return /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
    n.error ? /* @__PURE__ */ d.jsx("p", { className: "pc-stale", role: "status", children: r.text("stale") }) : null,
    f.length === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: r.text("emptySessions") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: l.getHeaderGroups().map((p) => /* @__PURE__ */ d.jsx("tr", { children: p.headers.map((g) => /* @__PURE__ */ d.jsx("th", { children: Cn(g.column.columnDef.header, g.getContext()) }, g.id)) }, p.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: f.map((p) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => c(p.original), onKeyDown: (g) => {
          g.key === "Enter" && c(p.original);
        }, children: p.getVisibleCells().map((g) => /* @__PURE__ */ d.jsx("td", { children: Cn(g.column.columnDef.cell, g.getContext()) }, g.id)) }, p.original.sessionId)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: f.map((p) => /* @__PURE__ */ d.jsxs(ue, { variant: "ghost", type: "button", onClick: () => c(p.original), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx("strong", { children: p.original.sessionId }),
          /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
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
function A2({ state: n, query: l, setQuery: r, t: o }) {
  var m;
  const c = ((m = n.value) == null ? void 0 : m.total) ?? 0, f = Math.max(1, Math.ceil(c / l.pageSize)), p = c === 0 ? 0 : (l.page - 1) * l.pageSize + 1, g = Math.min(c, l.page * l.pageSize);
  return !c && l.page === 1 ? null : /* @__PURE__ */ d.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ d.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ d.jsxs("label", { children: [
        /* @__PURE__ */ d.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ d.jsxs(He, { value: l.pageSize, onChange: (v) => r((S) => ({ ...S, page: 1, pageSize: Number(v.target.value) })), children: [
          /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
          /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
          /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
          /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page <= 1 || n.loading, onClick: () => r((v) => ({ ...v, page: v.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("pageNumber", { page: l.page, pages: f }) }),
      /* @__PURE__ */ d.jsx(ue, { disabled: l.page >= f || n.loading, onClick: () => r((v) => ({ ...v, page: v.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function O2(n, l) {
  return n.status === 403 ? l.text("sessionForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("sessionLoadFailed");
}
const dS = ["external_coding_agent", "runtime_tool"], fS = ["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"], pS = ["allow", "require_approval", "deny"], Oy = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
function N2({ host: n }) {
  const l = y.useMemo(() => nr(n.locale), [n.locale]), [r, o] = y.useState(0), [c, f] = y.useState({ loading: !0 }), [p, g] = y.useState(!1), [m, v] = y.useState(), [S, x] = y.useState(!1), b = n.hasCapability(jw);
  y.useEffect(() => {
    const E = new AbortController();
    return f((C) => ({ ...C, loading: !0, error: void 0 })), Uw(n, E.signal).then(
      (C) => f({ loading: !1, value: C }),
      (C) => {
        E.signal.aborted || f((R) => ({ ...R, loading: !1, value: U2(C) ? R.value : void 0, error: ag(C) }));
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
        /* @__PURE__ */ d.jsxs(ue, { onClick: () => o((E) => E + 1), disabled: c.loading, children: [
          /* @__PURE__ */ d.jsx(Xa, { "aria-hidden": "true", size: 15 }),
          l.text("refresh")
        ] }),
        b ? /* @__PURE__ */ d.jsx(ue, { variant: "primary", disabled: !c.value || c.loading, onClick: () => {
          x(!1), g(!0);
        }, children: l.text("editPolicy") }) : null
      ] })
    ] }),
    S ? /* @__PURE__ */ d.jsx("div", { className: "pc-success", role: "status", children: l.text("policySaved") }) : null,
    /* @__PURE__ */ d.jsx(M2, { state: c, t: l, retry: () => o((E) => E + 1), select: (E) => v((C) => C === E ? void 0 : E), canManage: b, edit: () => {
      x(!1), g(!0);
    } }),
    /* @__PURE__ */ d.jsx(I2, { host: n, policy: c.value, open: p, t: l, onOpenChange: g, onSaved: _, onReload: () => {
      g(!1), o((E) => E + 1);
    } }),
    /* @__PURE__ */ d.jsx(H2, { rule: m, t: l, close: () => v(void 0) })
  ] });
}
function M2({ state: n, t: l, retry: r, select: o, canManage: c, edit: f }) {
  if (n.loading && !n.value) return /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ d.jsx("div", { className: "pc-state", role: "status", children: l.text("loadingToolPolicy") }) });
  if (n.error && !n.value) return /* @__PURE__ */ d.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ d.jsxs("div", { className: "pc-state", role: "alert", children: [
    V2(n.error, l),
    n.error.status === 403 ? null : /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: r, children: l.text("retry") })
  ] }) });
  const p = n.value;
  return p ? /* @__PURE__ */ d.jsxs("section", { className: "pc-policy-workspace", children: [
    n.error ? /* @__PURE__ */ d.jsxs("div", { className: "pc-stale", role: "status", children: [
      l.text("stale"),
      " ",
      /* @__PURE__ */ d.jsx(ue, { variant: "ghost", onClick: r, children: l.text("retry") })
    ] }) : null,
    /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-summary", "aria-label": l.text("effectivePolicy"), children: [
      /* @__PURE__ */ d.jsx(to, { label: l.text("defaultAction"), value: /* @__PURE__ */ d.jsx(mp, { value: p.defaultAction, t: l }) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("ruleCount"), value: l.number(p.rules.length) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("updatedBy"), value: /* @__PURE__ */ d.jsx("code", { children: p.updatedBy }) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("updated"), value: l.dateTime(p.updatedAtMilliseconds) }),
      /* @__PURE__ */ d.jsx(to, { label: l.text("revision"), value: /* @__PURE__ */ d.jsx("code", { children: p.revision }), wide: !0 })
    ] }),
    /* @__PURE__ */ d.jsx(z2, { rules: p.rules, t: l, select: o, canManage: c, edit: f })
  ] }) : null;
}
function to({ label: n, value: l, wide: r = !1 }) {
  return /* @__PURE__ */ d.jsxs("div", { className: r ? "pc-policy-summary__wide" : "", children: [
    /* @__PURE__ */ d.jsx("dt", { children: n }),
    /* @__PURE__ */ d.jsx("dd", { children: l })
  ] });
}
function z2({ rules: n, t: l, select: r, canManage: o, edit: c }) {
  const f = y.useMemo(() => [
    { id: "rule", header: l.text("ruleId"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx("code", { children: R.original.ruleId }) },
    { id: "origin", header: l.text("origin"), cell: ({ row: R }) => l.text(R.original.origin) },
    { id: "capability", header: l.text("capability"), cell: ({ row: R }) => l.text(R.original.capability) },
    { id: "provider", header: l.text("providerScope"), cell: ({ row: R }) => R.original.provider ? /* @__PURE__ */ d.jsx("code", { children: R.original.provider }) : l.text("allProviders") },
    { id: "action", header: l.text("policyAction"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx(mp, { value: R.original.action, t: l }) },
    { id: "actions", header: l.text("actions"), cell: ({ row: R }) => /* @__PURE__ */ d.jsx(ng, { moreLabel: l.text("moreActions"), actions: [
      ...o ? [{ key: "edit", label: l.text("edit"), onClick: c }] : []
    ] }) }
  ], [o, c, r, l]), [p, g] = y.useState(1), [m, v] = y.useState(20), S = Math.max(1, Math.ceil(n.length / m)), x = Math.min(p, S), b = y.useMemo(() => n.slice((x - 1) * m, x * m), [n, x, m]), _ = n.length === 0 ? 0 : (x - 1) * m + 1, E = Math.min(n.length, x * m), C = Ja({ data: b, columns: f, getCoreRowModel: Za() });
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-rules", children: [
    /* @__PURE__ */ d.jsxs("header", { children: [
      /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ d.jsx("h2", { children: l.text("rules") }),
        /* @__PURE__ */ d.jsx("praxis-tip", { label: l.text("rules"), text: l.text("rulePrecedence") })
      ] }),
      /* @__PURE__ */ d.jsx("span", { children: l.text("ruleTotal", { total: l.number(n.length) }) })
    ] }),
    n.length === 0 ? /* @__PURE__ */ d.jsx(Ka, { children: l.text("emptyRules") }) : /* @__PURE__ */ d.jsxs(d.Fragment, { children: [
      /* @__PURE__ */ d.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ d.jsxs("table", { className: "pc-table pc-policy-table", children: [
        /* @__PURE__ */ d.jsx("thead", { children: C.getHeaderGroups().map((R) => /* @__PURE__ */ d.jsx("tr", { children: R.headers.map((j) => /* @__PURE__ */ d.jsx("th", { children: Cn(j.column.columnDef.header, j.getContext()) }, j.id)) }, R.id)) }),
        /* @__PURE__ */ d.jsx("tbody", { children: C.getRowModel().rows.map((R) => /* @__PURE__ */ d.jsx("tr", { tabIndex: 0, onClick: () => r(R.original), onKeyDown: (j) => {
          (j.key === "Enter" || j.key === " ") && (j.preventDefault(), r(R.original));
        }, children: R.getVisibleCells().map((j) => /* @__PURE__ */ d.jsx("td", { children: Cn(j.column.columnDef.cell, j.getContext()) }, j.id)) }, R.original.ruleId)) })
      ] }) }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-mobile-list", children: b.map((R) => /* @__PURE__ */ d.jsxs(ue, { variant: "ghost", onClick: () => r(R), children: [
        /* @__PURE__ */ d.jsxs("div", { children: [
          /* @__PURE__ */ d.jsx(mp, { value: R.action, t: l }),
          /* @__PURE__ */ d.jsx("strong", { children: R.ruleId }),
          /* @__PURE__ */ d.jsx(Ei, { "aria-hidden": "true", size: 17 })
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
            /* @__PURE__ */ d.jsxs(He, { value: m, onChange: (R) => {
              v(Number(R.target.value)), g(1);
            }, children: [
              /* @__PURE__ */ d.jsx(W, { value: "10", children: "10" }),
              /* @__PURE__ */ d.jsx(W, { value: "20", children: "20" }),
              /* @__PURE__ */ d.jsx(W, { value: "50", children: "50" }),
              /* @__PURE__ */ d.jsx(W, { value: "100", children: "100" })
            ] })
          ] }),
          /* @__PURE__ */ d.jsx(ue, { disabled: x <= 1, onClick: () => g((R) => Math.max(1, R - 1)), children: l.text("previous") }),
          /* @__PURE__ */ d.jsx("span", { children: l.text("pageNumber", { page: x, pages: S }) }),
          /* @__PURE__ */ d.jsx(ue, { disabled: x >= S, onClick: () => g((R) => Math.min(S, R + 1)), children: l.text("next") })
        ] })
      ] })
    ] })
  ] });
}
function I2({ host: n, policy: l, open: r, t: o, onOpenChange: c, onSaved: f, onReload: p }) {
  const [g, m] = y.useState({ defaultAction: "require_approval", rules: [] }), [v, S] = y.useState(!1), [x, b] = y.useState();
  y.useEffect(() => {
    r && l && (m({ defaultAction: l.defaultAction, rules: l.rules.map((A) => ({ ...A })) }), b(void 0));
  }, [r, l]);
  const _ = L2(g);
  if (!l) return null;
  const E = l.revision;
  function C() {
    m((A) => ({ ...A, rules: [...A.rules, { ruleId: k2(A.rules), origin: "runtime_tool", capability: "workspace_read", action: "require_approval" }] }));
  }
  function R(A, D) {
    m((N) => ({ ...N, rules: N.rules.map((z, B) => B === A ? { ...z, ...D } : z) }));
  }
  async function j(A) {
    if (A.preventDefault(), !(!_ || v)) {
      S(!0), b(void 0);
      try {
        f(await Vw(n, E, g, Fw()));
      } catch (D) {
        b(ag(D));
      } finally {
        S(!1);
      }
    }
  }
  return /* @__PURE__ */ d.jsx(Kt, { open: r, onOpenChange: (A) => {
    v || c(A);
  }, children: /* @__PURE__ */ d.jsx(mo, { title: o.text("editPolicyTitle"), description: o.text("editPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ d.jsxs("form", { className: "pc-policy-form", onSubmit: (A) => void j(A), children: [
    /* @__PURE__ */ d.jsx($e, { label: o.text("defaultAction"), help: o.text("defaultActionHelp"), htmlFor: "tool-policy-default", children: /* @__PURE__ */ d.jsxs(He, { id: "tool-policy-default", value: g.defaultAction, onChange: (A) => m((D) => ({ ...D, defaultAction: A.target.value })), children: [
      /* @__PURE__ */ d.jsx(W, { value: "require_approval", children: o.text("require_approval") }),
      /* @__PURE__ */ d.jsx(W, { value: "deny", children: o.text("deny") })
    ] }) }),
    /* @__PURE__ */ d.jsx("datalist", { id: "pc-tool-providers", children: [...new Set(l.rules.map((A) => A.provider))].filter(Boolean).map((A) => /* @__PURE__ */ d.jsx("option", { value: A }, A)) }),
    /* @__PURE__ */ d.jsxs("section", { className: "pc-policy-editor", "aria-labelledby": "tool-policy-rules-title", children: [
      /* @__PURE__ */ d.jsxs("header", { children: [
        /* @__PURE__ */ d.jsxs("span", { className: "praxis-title", children: [
          /* @__PURE__ */ d.jsx("h3", { id: "tool-policy-rules-title", children: o.text("rules") }),
          /* @__PURE__ */ d.jsx("praxis-tip", { label: o.text("rules"), text: o.text("ruleEditorHelp") })
        ] }),
        /* @__PURE__ */ d.jsxs(ue, { type: "button", disabled: g.rules.length >= 256, onClick: C, children: [
          /* @__PURE__ */ d.jsx(bc, { "aria-hidden": "true", size: 15 }),
          o.text("addRule")
        ] })
      ] }),
      /* @__PURE__ */ d.jsx("div", { className: "pc-policy-editor__list", children: g.rules.length === 0 ? /* @__PURE__ */ d.jsx("p", { className: "pc-policy-editor__empty", children: o.text("noCustomRules") }) : g.rules.map((A, D) => /* @__PURE__ */ d.jsx(B2, { rule: A, index: D, t: o, update: (N) => R(D, N), remove: () => m((N) => ({ ...N, rules: N.rules.filter((z, B) => B !== D) })) }, `${D}-${A.ruleId}`)) })
    ] }),
    /* @__PURE__ */ d.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ d.jsx(rb, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ d.jsx("span", { children: o.text("minimumRiskWarning") })
    ] }),
    _ ? null : /* @__PURE__ */ d.jsx("p", { className: "pc-inline-error", role: "alert", children: o.text("invalidPolicyForm") }),
    x ? /* @__PURE__ */ d.jsx(P2, { error: x, t: o, onReload: p }) : null,
    /* @__PURE__ */ d.jsxs("footer", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ d.jsx(ue, { type: "button", disabled: v, onClick: () => c(!1), children: o.text("cancel") }),
      /* @__PURE__ */ d.jsx(ue, { type: "submit", variant: "primary", disabled: !_ || v, children: v ? o.text("savingPolicy") : o.text("savePolicy") })
    ] })
  ] }) }) });
}
function B2({ rule: n, index: l, t: r, update: o, remove: c }) {
  const f = `tool-policy-rule-${l}`;
  return /* @__PURE__ */ d.jsxs("fieldset", { className: "pc-rule-editor", children: [
    /* @__PURE__ */ d.jsx("legend", { children: r.text("ruleNumber", { number: l + 1 }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("ruleId"), htmlFor: `${f}-id`, children: /* @__PURE__ */ d.jsx(at, { id: `${f}-id`, value: n.ruleId, maxLength: 191, onChange: (p) => o({ ruleId: p.target.value }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("origin"), htmlFor: `${f}-origin`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-origin`, value: n.origin, onChange: (p) => o({ origin: p.target.value }), children: dS.map((p) => /* @__PURE__ */ d.jsx(W, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("capability"), htmlFor: `${f}-capability`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-capability`, value: n.capability, onChange: (p) => o({ capability: p.target.value }), children: fS.map((p) => /* @__PURE__ */ d.jsx(W, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("providerScope"), help: r.text("providerScopeHelp"), htmlFor: `${f}-provider`, children: /* @__PURE__ */ d.jsx(at, { list: "pc-tool-providers", id: `${f}-provider`, value: n.provider ?? "", maxLength: 191, placeholder: r.text("allProviders"), onChange: (p) => o({ provider: p.target.value || void 0 }) }) }),
    /* @__PURE__ */ d.jsx($e, { label: r.text("policyAction"), htmlFor: `${f}-action`, children: /* @__PURE__ */ d.jsx(He, { id: `${f}-action`, value: n.action, onChange: (p) => o({ action: p.target.value }), children: pS.map((p) => /* @__PURE__ */ d.jsx(W, { value: p, children: r.text(p) }, p)) }) }),
    /* @__PURE__ */ d.jsxs(ue, { type: "button", variant: "ghost", "aria-label": r.text("removeRule", { id: n.ruleId || String(l + 1) }), onClick: c, children: [
      /* @__PURE__ */ d.jsx(AC, { "aria-hidden": "true", size: 15 }),
      r.text("remove")
    ] })
  ] });
}
function H2({ rule: n, t: l, close: r }) {
  return /* @__PURE__ */ d.jsx(Kt, { open: !!n, onOpenChange: (o) => {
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
      /* @__PURE__ */ d.jsx(rb, { "aria-hidden": "true", size: 17 }),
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
function mp({ value: n, t: l }) {
  const r = n === "deny" ? "danger" : n === "require_approval" ? "warning" : "success";
  return /* @__PURE__ */ d.jsx(ti, { tone: r, children: l.text(n) });
}
function P2({ error: n, t: l, onReload: r }) {
  return /* @__PURE__ */ d.jsxs("div", { className: "pc-inline-error", role: "alert", children: [
    /* @__PURE__ */ d.jsx("span", { children: n.status === 409 ? l.text("policyConflict") : n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("savePolicyFailed") }),
    n.status === 409 ? /* @__PURE__ */ d.jsx(ue, { type: "button", variant: "ghost", onClick: r, children: l.text("reloadPolicy") }) : null
  ] });
}
function L2(n) {
  if (!n || !["deny", "require_approval"].includes(n.defaultAction) || n.rules.length > 256) return !1;
  const l = /* @__PURE__ */ new Set();
  return n.rules.every((r) => {
    var f;
    const o = r.ruleId.trim(), c = (f = r.provider) == null ? void 0 : f.trim();
    return !Oy.test(o) || l.has(o) || c && !Oy.test(c) ? !1 : (l.add(o), dS.includes(r.origin) && fS.includes(r.capability) && pS.includes(r.action));
  });
}
function k2(n) {
  const l = new Set(n.map((r) => r.ruleId));
  for (let r = 1; r <= 257; r += 1) {
    const o = `rule-${r}`;
    if (!l.has(o)) return o;
  }
  return "rule-new";
}
function ag(n) {
  return n instanceof we ? n : new we(503, "request_failed");
}
function U2(n) {
  const l = ag(n);
  return l.status !== 401 && l.status !== 403;
}
function V2(n, l) {
  return n.status === 403 ? l.text("policyForbidden") : n.status === 429 ? l.text("rateLimited") : l.text("loadPolicyFailed");
}
const F2 = '/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane),:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane) *{box-sizing:border-box}:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane){--pc-canvas:var(--praxis-canvas,#f4f6fa);--pc-surface:#fff;--pc-subtle:var(--praxis-subtle,#f7f9fc);--pc-muted:#f1f3f7;--pc-text:var(--praxis-ink,#17243b);--pc-secondary:var(--praxis-secondary,#50617a);--pc-tertiary:var(--praxis-meta,#607089);--pc-border:var(--praxis-line,#dce3ed);--pc-border-strong:var(--praxis-input,#b9c5d6);--pc-action:var(--praxis-action,#2554ce);--pc-action-hover:var(--praxis-hover,#1b40a6);--pc-selection:var(--praxis-selection,#e9efff);--pc-focus:var(--praxis-focus,#3565df);--pc-success:var(--praxis-success,#087451);--pc-success-bg:#137a5014;--pc-warning:var(--praxis-warning,#935407);--pc-warning-bg:#f59e0b1a;--pc-danger:var(--praxis-danger,#b52c36);--pc-danger-bg:#b6362e14;color:var(--pc-text);font:14px/1.55 var(--praxis-font,-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans", "Microsoft YaHei", system-ui, sans-serif);font-feature-settings:"kern" 1,"tnum" 1}.pc-page{background:var(--pc-canvas);width:min(100%,1440px);min-height:100%;margin:0 auto;padding:28px 32px}.pc-page__header{justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:18px;display:flex}.pc-page__header h1{letter-spacing:-.012em;margin:0 0 4px;font-size:24px;font-weight:650;line-height:32px}.pc-page__header p{max-width:720px;color:var(--pc-secondary);margin:6px 0 0;font-size:14px;line-height:22px}.pc-page__actions{align-items:center;gap:8px;display:flex}.pc-intro{overflow-wrap:anywhere;min-width:0}.pc-workspace,.pc-policy-workspace{border:1px solid var(--praxis-line,#dce3ed);border-radius:var(--praxis-panel-radius,12px);background:var(--pc-surface);box-shadow:var(--praxis-panel-shadow,0 2px 4px #17243b08);overflow:hidden;container-type:inline-size}.pc-toolbar{border-bottom:1px solid var(--pc-border);flex-wrap:wrap;align-items:flex-end;gap:10px;padding:14px 16px;display:flex}.pc-filter-grid,.pc-toolbar__controls{display:contents}.pc-toolbar label{min-width:0;color:var(--pc-secondary);flex:126px;gap:4px;font-size:12px;font-weight:550;display:grid}.pc-toolbar .pc-input{min-width:0;font-size:13px;font-weight:450}.pc-toolbar__actions{flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto;display:flex}.pc-toolbar__actions:empty{display:none}.pc-toolbar__actions .pc-button{padding-inline:12px}.pc-scope-note{color:var(--pc-secondary);flex-basis:100%;font-size:12px}.pc-toolbar>.pc-inline-error,.pc-toolbar .pc-filter-error{flex:1 0 100%;order:2}@container (max-width:940px){.pc-toolbar{grid-template-columns:repeat(3,minmax(0,1fr));display:grid}.pc-toolbar__actions{grid-column-end:-1;justify-content:end}.pc-scope-note,.pc-toolbar>.pc-inline-error{grid-column:1/-1}}@container (max-width:620px){.pc-toolbar{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px}.pc-toolbar__actions{grid-column:1/-1;margin-left:0}.pc-toolbar__actions .pc-button{flex:auto}}.pc-filter-error{color:var(--pc-danger);background:var(--pc-danger-bg);border-radius:6px;grid-column:1/-1;margin:-6px 0 0;padding:7px 9px;font-size:12px}.pc-input[aria-invalid=true]{border-color:var(--pc-danger)}.pc-input{border:1px solid var(--pc-border-strong);border-radius:var(--praxis-control-radius,8px);width:100%;min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;outline:0;padding:8px 12px;font-size:14px;transition:border-color .15s,box-shadow .15s;box-shadow:0 1px 2px #17191c0a}.pc-input:hover:not(:disabled){border-color:#2457d659}.pc-select-trigger{text-align:left;cursor:pointer;justify-content:space-between;align-items:center;gap:6px;display:inline-flex}.pc-select-trigger:disabled{opacity:.55;cursor:not-allowed}.pc-select-trigger>span:first-child{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.pc-select-icon{color:var(--pc-secondary);flex:none;align-items:center;display:inline-flex}.pc-select-content{z-index:140;min-width:var(--radix-select-trigger-width);max-height:min(320px,var(--radix-select-content-available-height,320px));background:var(--pc-surface);border:1px solid #17191c1f;border-radius:12px;position:relative;overflow:hidden;box-shadow:0 14px 36px #17191c29}.pc-select-viewport{padding:4px}.pc-select-item{min-height:34px;color:var(--pc-text);cursor:pointer;-webkit-user-select:none;-moz-user-select:none;user-select:none;border-radius:8px;outline:0;align-items:center;padding:6px 28px 6px 10px;font-size:13px;line-height:1.35;display:flex;position:relative}.pc-select-item[data-highlighted]{background:var(--pc-selection);color:var(--pc-action)}.pc-select-item[data-state=checked]{color:var(--pc-action);font-weight:600}.pc-select-item[data-disabled]{opacity:.48;pointer-events:none}.pc-select-item-indicator{color:var(--pc-action);justify-content:center;align-items:center;display:inline-flex;position:absolute;right:8px}.pc-input:focus-visible,.pc-button:focus-visible,.pc-icon-button:focus-visible,.pc-table tbody tr:focus-visible,.pc-mobile-list button:focus-visible,.pc-checkbox__control:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-button{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;cursor:pointer;justify-content:center;align-items:center;gap:7px;padding:0 16px;font-size:14px;font-weight:600;transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s,transform .15s;display:inline-flex;box-shadow:0 1px 2px #17191c0d}.pc-button:hover:not(:disabled){color:var(--pc-action);background:#fff;border-color:#2457d659}.pc-button:disabled{opacity:.45;cursor:not-allowed}.pc-button--primary{border-color:var(--pc-action);color:#fff;background:var(--pc-action);box-shadow:0 1px 1px #1c3d9126,0 2px 4px #2554ce24}.pc-button--primary:hover:not(:disabled){border-color:var(--pc-action-hover);background:var(--pc-action-hover);color:#fff}.pc-button--ghost{min-height:32px;color:var(--pc-secondary);box-shadow:none;background:0 0;border-color:#0000;padding:0 10px}.pc-button--ghost:hover:not(:disabled){background:var(--pc-subtle);color:var(--pc-text);border-color:#0000}.pc-table-boundary{max-height:max(360px,100dvh - 380px);scroll-padding-top:44px;overflow:auto}.pc-table{border-collapse:collapse;width:100%}.pc-table th{z-index:1;border-bottom:1px solid var(--pc-border);height:40px;color:var(--pc-secondary);background:var(--praxis-subtle,#f7f9fc);letter-spacing:normal;text-align:left;white-space:nowrap;padding:0 12px;font-size:13px;font-weight:600;position:sticky;top:0}.pc-table td{overflow-wrap:anywhere;border-bottom:1px solid var(--pc-border);height:52px;color:var(--praxis-ink,#17243b);padding:7px 12px;font-size:13px;line-height:20px}.pc-table tbody tr{cursor:pointer;outline:0}.pc-table tbody tr:hover{background:#f7f9fc}.pc-table code,.pc-detail-section dd{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-primary-cell{gap:2px;min-width:150px;display:grid}.pc-primary-cell strong{color:var(--pc-text);font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:600}.pc-primary-cell small{color:var(--pc-tertiary);font-size:12px}.pc-badge{white-space:nowrap;border:1px solid #17191c1a;border-radius:9999px;align-items:center;gap:6px;min-height:24px;padding:2px 10px;font-size:12px;font-weight:600;display:inline-flex}.pc-badge:before{content:"";opacity:.7;background:currentColor;border-radius:9999px;width:6px;height:6px}.pc-badge--success{color:var(--pc-success);background:var(--pc-success-bg);border-color:#137a5033}.pc-badge--warning{color:var(--pc-warning);background:var(--pc-warning-bg);border-color:#a15c0838}.pc-badge--danger{color:var(--pc-danger);background:var(--pc-danger-bg);border-color:#b6362e38}.pc-badge--neutral{color:var(--pc-secondary);background:var(--pc-subtle);border-color:#17191c1a}.pc-state{min-height:178px;color:var(--pc-secondary);text-align:center;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:24px 16px;display:flex}.pc-state button,.pc-stale button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}.pc-stale{color:var(--pc-warning);background:var(--pc-warning-bg);border-bottom:1px solid #a15c0838;padding:8px 14px;font-size:12px}.pc-pagination{border-top:1px solid var(--pc-border);min-height:55px;color:var(--pc-tertiary);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;padding:8px 14px;font-size:12px;display:flex}.pc-pagination__controls{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.pc-pagination label{align-items:center;gap:7px;display:flex}.pc-pagination .pc-input{width:74px;min-height:34px}.pc-mobile-list{display:none}.pc-overlay{z-index:90;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);background:#17191c73;animation:.15s ease-out pc-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pc-dialog{z-index:100;overflow-wrap:anywhere;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:18px;outline:0;flex-direction:column;width:min(94vw,1040px);max-height:min(92dvh,920px);display:flex;position:fixed;top:50%;left:50%;overflow:hidden;transform:translate(-50%,-50%);box-shadow:0 28px 90px #17191c3d}.pc-dialog__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-dialog__header h2{letter-spacing:-.03em;margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-dialog__header p{max-width:760px;color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-dialog__body{overscroll-behavior:contain;flex:auto;min-height:0;padding:20px 24px;scroll-padding-block:12px 88px;overflow:auto}.pc-dialog__actions{z-index:2;border-top:1px solid var(--pc-border);background:#fff;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:2px -24px -20px;padding:14px 24px;display:flex;position:sticky;bottom:-20px}.pc-sheet{z-index:100;overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;width:min(94vw,560px);height:100dvh;display:flex;position:fixed;top:0;right:0;overflow:hidden;box-shadow:-18px 0 48px #17191c2e}.pc-sheet__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-sheet__header h2{margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-sheet__header p{color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-icon-button{border-radius:var(--praxis-control-radius,8px);width:36px;height:36px;color:var(--pc-secondary);cursor:pointer;background:0 0;border:1px solid #0000;flex:none;justify-content:center;align-items:center;display:inline-flex}.pc-icon-button:hover{border-color:var(--pc-border);background:var(--pc-subtle);color:var(--pc-text)}.pc-sheet__body{overscroll-behavior:contain;flex:auto;align-content:start;gap:24px;min-height:0;padding:20px 24px 32px;display:grid;overflow-y:auto}.pc-detail-section h2{margin:0 0 9px;font-size:13px}.pc-detail-section dl{border:1px solid var(--pc-border);border-radius:8px;grid-template-columns:1fr 1fr;margin:0;display:grid}.pc-detail-section dl div{border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border);min-width:0;padding:10px 12px}.pc-detail-section dl div:nth-child(2n){border-right:0}.pc-detail-section dl div:nth-last-child(-n+2){border-bottom:0}.pc-detail-section dl div:only-child{border:0}.pc-detail-section dt{color:var(--pc-tertiary);letter-spacing:.035em;text-transform:uppercase;margin-bottom:3px;font-size:12px;font-weight:650}.pc-detail-section dd{color:var(--pc-text);margin:0}.pc-related__heading{justify-content:space-between;align-items:center;gap:12px;display:flex}.pc-related__heading span{color:var(--pc-tertiary);font-size:12px}.pc-related__state{border:1px solid var(--pc-border);color:var(--pc-secondary);text-align:center;border-radius:8px;margin:0;padding:18px 12px}.pc-related__state button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:650;text-decoration:underline}.pc-related__list{gap:7px;display:grid}.pc-related__list article{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;gap:4px;padding:10px 12px;display:grid}.pc-related__list article>div{justify-content:space-between;align-items:center;gap:10px;display:flex}.pc-related__list strong,.pc-related__list span{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-related__list span{color:var(--pc-tertiary)}.pc-success{color:var(--pc-success);background:var(--pc-success-bg);border:1px solid #b9e1cd;border-radius:7px;margin:-3px 0 14px;padding:9px 12px;font-size:12px}.pc-policy-summary{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);grid-template-columns:repeat(4,minmax(125px,1fr));margin:0;display:grid}.pc-policy-summary>div{border-right:1px solid var(--pc-border);min-width:0;padding:13px 15px}.pc-policy-summary>div:nth-child(4){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-top:1px solid var(--pc-border);border-right:0;grid-column:1/-1}.pc-policy-summary dt{color:var(--pc-tertiary);letter-spacing:.025em;text-transform:uppercase;margin-bottom:4px;font-size:12px;font-weight:700}.pc-policy-summary .pc-badge{white-space:normal;max-width:100%}.pc-policy-summary dd{overflow-wrap:anywhere;min-height:24px;color:var(--pc-text);margin:0;font-weight:600}.pc-policy-summary code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:550}.pc-policy-rules>header{border-bottom:1px solid var(--pc-border);justify-content:space-between;align-items:flex-start;gap:18px;padding:15px;display:flex}.pc-policy-rules>header h2{margin:0;font-size:15px}.pc-policy-rules>header p{max-width:760px;color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-rules>header>span{color:var(--pc-tertiary);flex:none;font-size:12px}.pc-policy-table{min-width:820px}.pc-policy-table td{height:53px}.pc-policy-table code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-policy-form{gap:18px;display:grid}.pc-field{align-content:start;gap:5px;min-width:0;display:grid}.pc-field label{color:var(--pc-secondary);font-size:12px;font-weight:650}.pc-field>p{color:var(--pc-tertiary);margin:0;font-size:12px}.pc-field>p[role=alert]{color:var(--pc-danger)}.pc-policy-form>.pc-field{max-width:360px}.pc-repository-form{grid-template-columns:1fr 1fr;gap:18px 20px;display:grid}.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1/-1}.pc-form-note{border:1px solid var(--pc-border);min-height:64px;color:var(--pc-secondary);background:var(--pc-subtle);border-radius:7px;align-items:center;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-checkbox{border:1px solid var(--pc-border);color:var(--pc-text);border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:9px;padding:10px 12px;display:grid}.pc-checkbox label{cursor:pointer}.pc-checkbox__control{border:1px solid var(--pc-border-strong);color:#fff;background:var(--pc-surface);cursor:pointer;border-radius:4px;flex:none;justify-content:center;align-items:center;width:16px;height:16px;margin:0;padding:0;display:inline-flex}.pc-checkbox__control[data-state=checked]{border-color:var(--pc-action);background:var(--pc-action)}.pc-checkbox__control:disabled{opacity:.48;cursor:not-allowed}.pc-checkbox__indicator{justify-content:center;align-items:center;display:inline-flex}.pc-checkbox strong{font-size:12px}.pc-form-section{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;align-content:start;gap:12px;padding:14px;display:grid}.pc-form-section h2{margin:0 0 2px;font-size:13px}.pc-form-summary{color:#2e5188;background:#f5f8fe;border:1px solid #dbe4f4;border-radius:7px;gap:3px;padding:11px 12px;display:grid}.pc-form-summary strong{font-size:12px}.pc-form-summary span{color:#597097;font-size:12px}.pc-policy-editor{border:1px solid var(--pc-border);border-radius:9px;overflow:hidden}.pc-policy-editor>header{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);justify-content:space-between;align-items:flex-start;gap:15px;padding:12px 14px;display:flex}.pc-policy-editor h3{margin:0;font-size:14px}.pc-policy-editor header p{color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-editor__list{display:grid}.pc-policy-editor__empty{color:var(--pc-secondary);text-align:center;margin:0;padding:30px 16px}.pc-rule-editor{border:0;border-bottom:1px solid var(--pc-border);grid-template-columns:1.05fr 1fr 1.25fr 1fr 1fr auto;align-items:end;gap:10px;min-width:0;margin:0;padding:14px;display:grid}.pc-rule-editor:last-child{border-bottom:0}.pc-rule-editor legend{color:var(--pc-tertiary);text-transform:uppercase;grid-column:1/-1;padding:0;font-size:12px;font-weight:700}.pc-rule-editor .pc-button--ghost{color:var(--pc-danger);margin-bottom:3px}.pc-policy-warning{color:var(--pc-warning);background:var(--pc-warning-bg);border:1px solid #f1d49f;border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px;font-size:12px;display:grid}.pc-policy-warning svg{margin-top:1px}.pc-inline-error{color:var(--pc-danger);background:var(--pc-danger-bg);border:1px solid #ebc2bf;border-radius:7px;justify-content:space-between;align-items:center;gap:12px;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-inline-error .pc-button{min-height:auto;color:inherit;padding:0;text-decoration:underline}@keyframes pc-fade-in{0%{opacity:0}to{opacity:1}}@media(max-width:1160px){.pc-rule-editor{grid-template-columns:repeat(2,minmax(0,1fr))}.pc-rule-editor legend{grid-column:1/-1}.pc-rule-editor>.pc-button{justify-self:start}}@media(max-width:900px){.pc-page{padding:18px}.pc-page__header{gap:12px;margin-bottom:14px}.pc-page__header h1{font-size:22px}.pc-button,.pc-input{min-height:44px}.pc-table-boundary{display:none}.pc-mobile-list{grid-template-columns:minmax(0,1fr);display:grid}.pc-mobile-list>button{border:0;border-bottom:1px solid var(--pc-border);color:var(--pc-text);background:var(--pc-surface);font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal;border-radius:0;grid-template-columns:minmax(0,1fr);gap:6px;padding:14px;display:grid}.pc-mobile-list>button:last-child{border-bottom:0}.pc-mobile-list>button:hover{background:var(--pc-subtle)}.pc-mobile-list>button>div{align-items:center;gap:8px;display:flex}.pc-mobile-list strong{flex:1;min-width:0;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-mobile-list>button>span,.pc-mobile-list small{color:var(--pc-secondary);font-size:12px}.pc-policy-summary{grid-template-columns:1fr 1fr}.pc-policy-summary>div,.pc-policy-summary>div:nth-child(4){border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border)}.pc-policy-summary>div:nth-child(2n){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-bottom:0;border-right:0}.pc-policy-rules .pc-mobile-list{display:grid}.pc-dialog{width:min(96vw,760px)}.pc-pagination{flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px}.pc-pagination__controls{flex-wrap:wrap;justify-content:flex-end;width:100%}}@media(max-width:620px){.pc-page__header{flex-wrap:wrap;align-items:start}.pc-intro{flex:180px}.pc-page__header p{font-size:13px}.pc-page__header>.pc-button{align-self:flex-start}.pc-page__actions{flex-wrap:wrap;align-items:center}.pc-page{padding:14px}.pc-sheet{width:100vw}.pc-dialog{border-radius:0;width:100vw;max-height:100dvh}.pc-dialog__header,.pc-dialog__body{padding:16px}.pc-dialog__actions{padding:12px 16px calc(12px + env(safe-area-inset-bottom));margin:0 -16px -16px;bottom:-16px}.pc-detail-section dl{grid-template-columns:1fr}.pc-detail-section dl div,.pc-detail-section dl div:nth-child(2n),.pc-detail-section dl div:nth-last-child(-n+2){border-right:0;border-bottom:1px solid var(--pc-border)}.pc-detail-section dl div:last-child{border-bottom:0}.pc-pagination__controls{gap:6px}.pc-pagination__controls .pc-button{padding:0 9px}.pc-policy-summary{overflow-wrap:anywhere}.pc-policy-summary>div{padding:12px}.pc-policy-editor>header{flex-direction:column;align-items:stretch}.pc-rule-editor,.pc-repository-form{grid-template-columns:1fr}.pc-rule-editor legend,.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1}.pc-inline-error{flex-direction:column;align-items:flex-start}}@media(prefers-reduced-motion:reduce){.pc-overlay{animation:none}}@media(min-width:901px)and (max-width:1200px){.pc-page{padding:22px 18px}.pc-table td,.pc-table th{white-space:normal;padding-inline:7px;font-size:12px}.pc-table .pc-badge{padding-inline:6px}.pc-primary-cell{min-width:110px}}.pc-empty{flex-direction:column;gap:12px;min-height:194px;padding:32px 20px}.pc-empty svg{box-sizing:content-box;background:var(--pc-subtle);border-radius:50%;padding:10px}.pc-empty p{text-wrap:pretty;max-width:38em;margin:0;font-size:14px;line-height:1.65}.pc-scope-note{margin:0;line-height:20px}.pc-filter-grid label>span{color:var(--pc-secondary);font-size:13px;font-weight:500}.pc-table tbody tr:focus-within{background:var(--pc-selection)}.pc-table tbody tr:focus-visible{outline-offset:-2px}.pc-primary-cell strong{font-size:13px;font-weight:600}.pc-table code,.pc-primary-cell{overflow-wrap:anywhere}.pc-policy-summary dt{font-size:13px}.pc-policy-summary dd{font-size:14px}.pc-policy-rules>header{padding-block:20px}.pc-row-actions{white-space:nowrap;align-items:center;gap:4px;display:inline-flex}.pc-row-action{white-space:nowrap;min-width:0;min-height:28px;color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;justify-content:center;align-items:center;gap:4px;padding:4px 8px;font-size:12.5px;font-weight:550;line-height:1.2;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-row-action:hover:not(:disabled){background:var(--pc-selection);border-color:#2554ce2e}.pc-row-action:disabled{opacity:.45;cursor:not-allowed}.pc-row-action:focus-visible,.pc-row-actions__item:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-row-action--danger{color:var(--pc-danger)}.pc-row-action--danger:hover:not(:disabled){background:var(--pc-danger-bg);border-color:#b6362e38}.pc-row-action--more{color:var(--pc-secondary);padding:4px 6px}.pc-row-action--more:hover:not(:disabled){background:var(--pc-subtle);border-color:var(--pc-border);color:var(--pc-text)}.pc-row-actions__menu{z-index:150;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:10px;gap:2px;min-width:148px;padding:4px;display:grid;position:fixed;box-shadow:0 12px 32px #17191c29}.pc-row-actions__item{width:100%;min-height:32px;color:var(--pc-text);font:inherit;text-align:left;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:7px;align-items:center;padding:6px 10px;font-size:13px;transition:background-color .15s,color .15s;display:flex}.pc-row-actions__item:hover:not(:disabled){background:var(--pc-selection);color:var(--pc-action)}.pc-row-actions__item:disabled{opacity:.45;cursor:not-allowed}.pc-row-actions__item--danger{color:var(--pc-danger)}.pc-row-actions__item--danger:hover:not(:disabled){background:var(--pc-danger-bg);color:var(--pc-danger)}.pc-inspector-pane{z-index:60;top:var(--praxis-topbar-height,0px);width:min(94vw,var(--praxis-inspector-width,460px));overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;display:flex;position:fixed;bottom:0;right:0;overflow:hidden;box-shadow:-10px 0 32px #17191c1f}.praxis-inspector-resizer{z-index:2;cursor:col-resize;background:0 0;width:6px;transition:background-color .15s;position:absolute;top:0;bottom:0;left:0}.praxis-inspector-resizer:hover{background:#2554ce3d}.pc-inspector-collapse{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:32px;color:var(--pc-secondary);background:var(--pc-surface);font:inherit;white-space:nowrap;cursor:pointer;flex:none;align-items:center;gap:5px;padding:4px 10px;font-size:12.5px;font-weight:550;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-inspector-collapse:hover{background:var(--pc-subtle);color:var(--pc-text);border-color:#2457d659}.pc-inspector-collapse:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}', hp = "praxis-control-module-v0.5.9";
let Gf = 0;
function G2(n, l) {
  return ir(n, l, xp, /* @__PURE__ */ d.jsx(MT, { host: l }));
}
function q2(n, l) {
  return ir(n, l, "code.tool_policy.read", /* @__PURE__ */ d.jsx(N2, { host: l }));
}
function $2(n, l) {
  return ir(n, l, zy, /* @__PURE__ */ d.jsx(m2, { host: l }));
}
function Y2(n, l) {
  return ir(n, l, Sw, /* @__PURE__ */ d.jsx(FT, { host: l }));
}
function X2(n, l) {
  return ir(n, l, Cw, /* @__PURE__ */ d.jsx(n2, { host: l }));
}
function Q2(n, l) {
  return ir(n, l, Ew, /* @__PURE__ */ d.jsx(D2, { host: l }));
}
function ir(n, l, r, o) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Control mount container is invalid");
  if (Dw(l), !l.hasCapability(r)) throw new TypeError("Praxis Control capability is missing");
  K2(), Gf += 1;
  const c = bw.createRoot(n);
  c.render(o);
  let f = !0;
  return { unmount() {
    var p;
    f && (f = !1, c.unmount(), Gf -= 1, Gf === 0 && ((p = document.querySelector(`style[data-praxis-module="${hp}"]`)) == null || p.remove()));
  } };
}
function K2() {
  if (document.querySelector(`style[data-praxis-module="${hp}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = hp, n.textContent = F2, document.head.append(n);
}
var Ny;
(Ny = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || Ny.register({ moduleKey: "praxis-control", ownerService: "praxis-control", version: "0.5.9", exports: { mountPraxisControlResourcesModule: G2, mountPraxisControlRepositoriesModule: $2, mountPraxisControlInfrastructureModule: Y2, mountPraxisControlEnvironmentsModule: X2, mountPraxisControlSessionsModule: Q2, mountPraxisControlToolPolicyModule: q2 } });
export {
  X2 as mountPraxisControlEnvironmentsModule,
  Y2 as mountPraxisControlInfrastructureModule,
  $2 as mountPraxisControlRepositoriesModule,
  G2 as mountPraxisControlResourcesModule,
  Q2 as mountPraxisControlSessionsModule,
  q2 as mountPraxisControlToolPolicyModule
};
