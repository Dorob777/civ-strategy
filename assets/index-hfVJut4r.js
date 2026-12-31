// \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts).catch(() => {});
	}
})();
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, assign = Object.assign, emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	}, hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/scheduler/cjs/scheduler.production.js
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	function push(heap, node) {
		var index = heap.length;
		heap.push(node);
		a: for (; 0 < index;) {
			var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
			if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
			else break a;
		}
	}
	function peek(heap) {
		return 0 === heap.length ? null : heap[0];
	}
	function pop(heap) {
		if (0 === heap.length) return null;
		var first = heap[0], last = heap.pop();
		if (last !== first) {
			heap[0] = last;
			a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
				var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
				if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
				else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
				else break a;
			}
		}
		return first;
	}
	function compare(a, b) {
		var diff = a.sortIndex - b.sortIndex;
		return 0 !== diff ? diff : a.id - b.id;
	}
	exports.unstable_now = void 0;
	if ("object" === typeof performance && "function" === typeof performance.now) {
		var localPerformance = performance;
		exports.unstable_now = function() {
			return localPerformance.now();
		};
	} else {
		var localDate = Date, initialTime = localDate.now();
		exports.unstable_now = function() {
			return localDate.now() - initialTime;
		};
	}
	var taskQueue = [], timerQueue = [], taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = !1, isHostCallbackScheduled = !1, isHostTimeoutScheduled = !1, needsPaint = !1, localSetTimeout = "function" === typeof setTimeout ? setTimeout : null, localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null, localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
	function advanceTimers(currentTime) {
		for (var timer = peek(timerQueue); null !== timer;) {
			if (null === timer.callback) pop(timerQueue);
			else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
			else break;
			timer = peek(timerQueue);
		}
	}
	function handleTimeout(currentTime) {
		isHostTimeoutScheduled = !1;
		advanceTimers(currentTime);
		if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
		else {
			var firstTimer = peek(timerQueue);
			null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
		}
	}
	var isMessageLoopRunning = !1, taskTimeoutID = -1, frameInterval = 5, startTime = -1;
	function shouldYieldToHost() {
		return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
	}
	function performWorkUntilDeadline() {
		needsPaint = !1;
		if (isMessageLoopRunning) {
			var currentTime = exports.unstable_now();
			startTime = currentTime;
			var hasMoreWork = !0;
			try {
				a: {
					isHostCallbackScheduled = !1;
					isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
					isPerformingWork = !0;
					var previousPriorityLevel = currentPriorityLevel;
					try {
						b: {
							advanceTimers(currentTime);
							for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
								var callback = currentTask.callback;
								if ("function" === typeof callback) {
									currentTask.callback = null;
									currentPriorityLevel = currentTask.priorityLevel;
									var continuationCallback = callback(currentTask.expirationTime <= currentTime);
									currentTime = exports.unstable_now();
									if ("function" === typeof continuationCallback) {
										currentTask.callback = continuationCallback;
										advanceTimers(currentTime);
										hasMoreWork = !0;
										break b;
									}
									currentTask === peek(taskQueue) && pop(taskQueue);
									advanceTimers(currentTime);
								} else pop(taskQueue);
								currentTask = peek(taskQueue);
							}
							if (null !== currentTask) hasMoreWork = !0;
							else {
								var firstTimer = peek(timerQueue);
								null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
								hasMoreWork = !1;
							}
						}
						break a;
					} finally {
						currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
					}
					hasMoreWork = void 0;
				}
			} finally {
				hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
			}
		}
	}
	var schedulePerformWorkUntilDeadline;
	if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
		localSetImmediate(performWorkUntilDeadline);
	};
	else if ("undefined" !== typeof MessageChannel) {
		var channel = new MessageChannel(), port = channel.port2;
		channel.port1.onmessage = performWorkUntilDeadline;
		schedulePerformWorkUntilDeadline = function() {
			port.postMessage(null);
		};
	} else schedulePerformWorkUntilDeadline = function() {
		localSetTimeout(performWorkUntilDeadline, 0);
	};
	function requestHostTimeout(callback, ms) {
		taskTimeoutID = localSetTimeout(function() {
			callback(exports.unstable_now());
		}, ms);
	}
	exports.unstable_IdlePriority = 5;
	exports.unstable_ImmediatePriority = 1;
	exports.unstable_LowPriority = 4;
	exports.unstable_NormalPriority = 3;
	exports.unstable_Profiling = null;
	exports.unstable_UserBlockingPriority = 2;
	exports.unstable_cancelCallback = function(task) {
		task.callback = null;
	};
	exports.unstable_forceFrameRate = function(fps) {
		0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
	};
	exports.unstable_getCurrentPriorityLevel = function() {
		return currentPriorityLevel;
	};
	exports.unstable_next = function(eventHandler) {
		switch (currentPriorityLevel) {
			case 1:
			case 2:
			case 3:
				var priorityLevel = 3;
				break;
			default: priorityLevel = currentPriorityLevel;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_requestPaint = function() {
		needsPaint = !0;
	};
	exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
		switch (priorityLevel) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: priorityLevel = 3;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
		var currentTime = exports.unstable_now();
		"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
		switch (priorityLevel) {
			case 1:
				var timeout = -1;
				break;
			case 2:
				timeout = 250;
				break;
			case 5:
				timeout = 0x3fffffff;
				break;
			case 4:
				timeout = 1e4;
				break;
			default: timeout = 5e3;
		}
		timeout = options + timeout;
		priorityLevel = {
			id: taskIdCounter++,
			callback,
			priorityLevel,
			startTime: options,
			expirationTime: timeout,
			sortIndex: -1
		};
		options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
		return priorityLevel;
	};
	exports.unstable_shouldYield = shouldYieldToHost;
	exports.unstable_wrapCallback = function(callback) {
		var parentPriorityLevel = currentPriorityLevel;
		return function() {
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = parentPriorityLevel;
			try {
				return callback.apply(this, arguments);
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
	};
}));
// node_modules/scheduler/index.js
var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_scheduler_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	}, REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-client.production.js
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scheduler = require_scheduler(), React = require_react(), ReactDOM = require_react_dom();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function isValidContainer(node) {
		return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
	}
	function getNearestMountedFiber(fiber) {
		for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
		for (; node.return;) node = node.return;
		return 3 === node.tag ? fiber : null;
	}
	function getSuspenseInstanceFromFiber(fiber) {
		if (13 === fiber.tag) {
			var suspenseState = fiber.memoizedState;
			null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
			if (null !== suspenseState) return suspenseState.dehydrated;
		}
		return null;
	}
	function getActivityInstanceFromFiber(fiber) {
		if (31 === fiber.tag) {
			var activityState = fiber.memoizedState;
			null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
			if (null !== activityState) return activityState.dehydrated;
		}
		return null;
	}
	function assertIsMounted(fiber) {
		if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
	}
	function findCurrentFiberUsingSlowPath(fiber) {
		var alternate = fiber.alternate;
		if (!alternate) {
			alternate = getNearestMountedFiber(fiber);
			if (null === alternate) throw Error(formatProdErrorMessage(188));
			return alternate !== fiber ? null : fiber;
		}
		for (var a = fiber, b = alternate;;) {
			var parentA = a.return;
			if (null === parentA) break;
			var parentB = parentA.alternate;
			if (null === parentB) {
				b = parentA.return;
				if (null !== b) {
					a = b;
					continue;
				}
				break;
			}
			if (parentA.child === parentB.child) {
				for (parentB = parentA.child; parentB;) {
					if (parentB === a) return assertIsMounted(parentA), fiber;
					if (parentB === b) return assertIsMounted(parentA), alternate;
					parentB = parentB.sibling;
				}
				throw Error(formatProdErrorMessage(188));
			}
			if (a.return !== b.return) a = parentA, b = parentB;
			else {
				for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
					if (child$0 === a) {
						didFindChild = !0;
						a = parentA;
						b = parentB;
						break;
					}
					if (child$0 === b) {
						didFindChild = !0;
						b = parentA;
						a = parentB;
						break;
					}
					child$0 = child$0.sibling;
				}
				if (!didFindChild) {
					for (child$0 = parentB.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentB;
							b = parentA;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentB;
							a = parentA;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) throw Error(formatProdErrorMessage(189));
				}
			}
			if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
		}
		if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
		return a.stateNode.current === a ? fiber : alternate;
	}
	function findCurrentHostFiberImpl(node) {
		var tag = node.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
		for (node = node.child; null !== node;) {
			tag = findCurrentHostFiberImpl(node);
			if (null !== tag) return tag;
			node = node.sibling;
		}
		return null;
	}
	function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
		for (; null !== child;) {
			if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getFragmentParentInstanceOrContainerFiber(fiber) {
		for (fiber = fiber.return; null !== fiber;) {
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
			fiber = fiber.return;
		}
		return null;
	}
	function fiberIsPortaledIntoHost(fiber) {
		var foundPortalParent = !1;
		for (fiber = fiber.return; null !== fiber;) {
			4 === fiber.tag && (foundPortalParent = !0);
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
			fiber = fiber.return;
		}
		return foundPortalParent;
	}
	function getFragmentInstanceOrTextInstanceSiblings(fiber) {
		var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
		if (null === parentHostFiber) return result;
		findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
		return result;
	}
	function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
		for (; null !== child;) {
			if (child === self) state.foundSelf = !0;
			else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
				if (state.foundSelf) return result[1] = child, !0;
				result[0] = child;
			} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getInstanceFromHostFiber(fiber) {
		switch (fiber.tag) {
			case 5:
			case 27:
			case 6: return fiber.stateNode;
			case 3: return fiber.stateNode.containerInfo;
			default: throw Error(formatProdErrorMessage(559));
		}
	}
	var searchTarget = null, searchBoundary = null;
	function isFiberPrecedingCheck(child, target, boundary) {
		return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
	}
	function isFiberFollowingCheck(child, target, boundary) {
		return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
	}
	function getParentForFragmentAncestors(inst) {
		if (null === inst) return null;
		do
			inst = null === inst ? null : inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
		return inst ? inst : null;
	}
	function getLowestCommonAncestor(instA, instB, getParent) {
		for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
		tempA = 0;
		for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
		for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
		for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
		for (; depthA--;) {
			if (instA === instB || null !== instB && instA === instB.alternate) return instA;
			instA = getParent(instA);
			instB = getParent(instB);
		}
		return null;
	}
	var assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
	var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var isArrayImpl = Array.isArray, ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, valueStack = [], index = -1;
	function createCursor(defaultValue) {
		return { current: defaultValue };
	}
	function pop(cursor) {
		0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
	}
	function push(cursor, value) {
		index++;
		valueStack[index] = cursor.current;
		cursor.current = value;
	}
	var contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null);
	function pushHostContainer(fiber, nextRootInstance) {
		push(rootInstanceStackCursor, nextRootInstance);
		push(contextFiberStackCursor, fiber);
		push(contextStackCursor, null);
		switch (nextRootInstance.nodeType) {
			case 9:
			case 11:
				fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
				break;
			default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
			else switch (fiber) {
				case "svg":
					fiber = 1;
					break;
				case "math":
					fiber = 2;
					break;
				default: fiber = 0;
			}
		}
		pop(contextStackCursor);
		push(contextStackCursor, fiber);
	}
	function popHostContainer() {
		pop(contextStackCursor);
		pop(contextFiberStackCursor);
		pop(rootInstanceStackCursor);
	}
	function pushHostContext(fiber) {
		var stateHook = fiber.memoizedState;
		null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
		stateHook = contextStackCursor.current;
		var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
		stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
	}
	function popHostContext(fiber) {
		contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
		hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
	}
	var prefix, suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$1) {
								control = x$1;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$2) {
							control = x$2;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeFiber(fiber, childFiber) {
		switch (fiber.tag) {
			case 26:
			case 27:
			case 5: return describeBuiltInComponentFrame(fiber.type);
			case 16: return describeBuiltInComponentFrame("Lazy");
			case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
			case 19: return describeBuiltInComponentFrame("SuspenseList");
			case 0:
			case 15: return describeNativeComponentFrame(fiber.type, !1);
			case 11: return describeNativeComponentFrame(fiber.type.render, !1);
			case 1: return describeNativeComponentFrame(fiber.type, !0);
			case 31: return describeBuiltInComponentFrame("Activity");
			case 30: return describeBuiltInComponentFrame("ViewTransition");
			default: return "";
		}
	}
	function getStackByFiberInDevAndProd(workInProgress) {
		try {
			var info = "", previous = null;
			do
				info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
			while (workInProgress);
			return info;
		} catch (x) {
			return "\nError generating stack: " + x.message + "\n" + x.stack;
		}
	}
	var hasOwnProperty = Object.prototype.hasOwnProperty, scheduleCallback$3 = Scheduler.unstable_scheduleCallback, cancelCallback$1 = Scheduler.unstable_cancelCallback, shouldYield = Scheduler.unstable_shouldYield, requestPaint = Scheduler.unstable_requestPaint, now = Scheduler.unstable_now, getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel, ImmediatePriority = Scheduler.unstable_ImmediatePriority, UserBlockingPriority = Scheduler.unstable_UserBlockingPriority, NormalPriority$1 = Scheduler.unstable_NormalPriority, LowPriority = Scheduler.unstable_LowPriority, IdlePriority = Scheduler.unstable_IdlePriority, log$1 = Scheduler.log, unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue, rendererID = null, injectedHook = null;
	function setIsStrictModeForDevtools(newIsStrictMode) {
		"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
		if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
			injectedHook.setStrictMode(rendererID, newIsStrictMode);
		} catch (err) {}
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	var nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304;
	function getHighestPriorityLanes(lanes) {
		var pendingSyncLanes = lanes & 42;
		if (0 !== pendingSyncLanes) return pendingSyncLanes;
		switch (lanes & -lanes) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return lanes & -lanes;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return lanes & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return lanes & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return lanes;
		}
	}
	function getNextLanes(root, wipLanes, rootHasPendingCommit) {
		var pendingLanes = root.pendingLanes;
		if (0 === pendingLanes) return 0;
		var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
		root = root.warmLanes;
		var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
		0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
		return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
	}
	function checkIfRootIsPrerendering(root, renderLanes) {
		return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
	}
	function getEntangledLanes(root, renderLanes) {
		0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
		var allEntangledLanes = root.entangledLanes;
		if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
			var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
			renderLanes |= root[index$4];
			allEntangledLanes &= ~lane;
		}
		return renderLanes;
	}
	function computeExpirationTime(lane, currentTime) {
		switch (lane) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return currentTime + 250;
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
			case 2097152: return currentTime + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 0x8000000:
			case 268435456:
			case 536870912:
			case 0x40000000: return -1;
			default: return -1;
		}
	}
	function claimNextRetryLane() {
		var lane = nextRetryLane;
		nextRetryLane <<= 1;
		0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
		return lane;
	}
	function createLaneMap(initial) {
		for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
		return laneMap;
	}
	function markRootUpdated$1(root, updateLane) {
		root.pendingLanes |= updateLane;
		268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
	}
	function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
		var previouslyPendingLanes = root.pendingLanes;
		root.pendingLanes = remainingLanes;
		root.suspendedLanes = 0;
		root.pingedLanes = 0;
		root.warmLanes = 0;
		root.expiredLanes &= remainingLanes;
		root.entangledLanes &= remainingLanes;
		root.errorRecoveryDisabledLanes &= remainingLanes;
		root.shellSuspendCounter = 0;
		var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
		for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
			var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
			entanglements[index$7] = 0;
			expirationTimes[index$7] = -1;
			var hiddenUpdatesForLane = hiddenUpdates[index$7];
			if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
				var update = hiddenUpdatesForLane[index$7];
				null !== update && (update.lane &= -536870913);
			}
			remainingLanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
		0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
	}
	function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
		root.pendingLanes |= spawnedLane;
		root.suspendedLanes &= ~spawnedLane;
		var spawnedLaneIndex = 31 - clz32(spawnedLane);
		root.entangledLanes |= spawnedLane;
		root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
	}
	function markRootEntangled(root, entangledLanes) {
		var rootEntangledLanes = root.entangledLanes |= entangledLanes;
		for (root = root.entanglements; rootEntangledLanes;) {
			var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
			lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
			rootEntangledLanes &= ~lane;
		}
	}
	function getBumpedLaneForHydration(root, renderLanes) {
		var renderLane = renderLanes & -renderLanes;
		renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
		return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
	}
	function getBumpedLaneForHydrationByLane(lane) {
		switch (lane) {
			case 2:
				lane = 1;
				break;
			case 8:
				lane = 4;
				break;
			case 32:
				lane = 16;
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
				lane = 128;
				break;
			case 268435456:
				lane = 0x8000000;
				break;
			default: lane = 0;
		}
		return lane;
	}
	function lanesToEventPriority(lanes) {
		lanes &= -lanes;
		return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
	}
	function resolveUpdatePriority() {
		var updatePriority = ReactDOMSharedInternals.p;
		if (0 !== updatePriority) return updatePriority;
		updatePriority = window.event;
		return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
	}
	function runWithPriority(priority, fn) {
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			return ReactDOMSharedInternals.p = priority, fn();
		} finally {
			ReactDOMSharedInternals.p = previousPriority;
		}
	}
	var randomKey = Math.random().toString(36).slice(2), internalInstanceKey = "__reactFiber$" + randomKey, internalPropsKey = "__reactProps$" + randomKey, internalContainerInstanceKey = "__reactContainer$" + randomKey, internalEventHandlersKey = "__reactEvents$" + randomKey, internalEventHandlerListenersKey = "__reactListeners$" + randomKey, internalEventHandlesSetKey = "__reactHandles$" + randomKey, internalRootNodeResourcesKey = "__reactResources$" + randomKey, internalHoistableMarker = "__reactMarker$" + randomKey, internalLoadPendingKey = "__reactLoad$" + randomKey;
	function detachDeletedInstance(node) {
		delete node[internalInstanceKey];
		delete node[internalPropsKey];
		delete node[internalEventHandlerListenersKey];
		delete node[internalEventHandlesSetKey];
	}
	function getClosestInstanceFromNode(targetNode) {
		var targetInst;
		if (targetInst = targetNode[internalInstanceKey]) return targetInst;
		for (var parentNode = targetNode.parentNode; parentNode;) {
			if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
				parentNode = targetInst.alternate;
				if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
					if (parentNode = targetNode[internalInstanceKey]) return parentNode;
					targetNode = getParentHydrationBoundary(targetNode);
				}
				return targetInst;
			}
			targetNode = parentNode;
			parentNode = targetNode.parentNode;
		}
		return null;
	}
	function getInstanceFromNode(node) {
		if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
			var tag = node.tag;
			if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
		}
		return null;
	}
	function getNodeFromInstance(inst) {
		var tag = inst.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
		throw Error(formatProdErrorMessage(33));
	}
	function getResourcesFromRoot(root) {
		var resources = root[internalRootNodeResourcesKey];
		resources || (resources = root[internalRootNodeResourcesKey] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		});
		return resources;
	}
	function markNodeAsHoistable(node) {
		node[internalHoistableMarker] = !0;
	}
	function clearPendingLoadOnNode(node) {
		node[internalLoadPendingKey] = void 0;
	}
	var allNativeEvents = /* @__PURE__ */ new Set(), registrationNameDependencies = {};
	function registerTwoPhaseEvent(registrationName, dependencies) {
		registerDirectEvent(registrationName, dependencies);
		registerDirectEvent(registrationName + "Capture", dependencies);
	}
	function registerDirectEvent(registrationName, dependencies) {
		registrationNameDependencies[registrationName] = dependencies;
		for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
	}
	var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var viewTransitionMutationContext = !1;
	function pushMutationContext() {
		var prev = viewTransitionMutationContext;
		viewTransitionMutationContext = !1;
		return prev;
	}
	function setValueForAttribute(node, name, value) {
		if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
					node.removeAttribute(name);
					return;
				case "boolean":
					var prefix$10 = name.toLowerCase().slice(0, 5);
					if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
						node.removeAttribute(name);
						return;
					}
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForKnownAttribute(node, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForNamespacedAttribute(node, namespace, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttributeNS(namespace, name, value);
		}
	}
	function getToStringValue(value) {
		switch (typeof value) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return value;
			case "object": return value;
			default: return "";
		}
	}
	function isCheckable(elem) {
		var type = elem.type;
		return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
	}
	function trackValueOnNode(node, valueField, currentValue) {
		var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
		if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
			var get = descriptor.get, set = descriptor.set;
			Object.defineProperty(node, valueField, {
				configurable: !0,
				get: function() {
					return get.call(this);
				},
				set: function(value) {
					currentValue = "" + value;
					set.call(this, value);
				}
			});
			Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
			return {
				getValue: function() {
					return currentValue;
				},
				setValue: function(value) {
					currentValue = "" + value;
				},
				stopTracking: function() {
					node._valueTracker = null;
					delete node[valueField];
				}
			};
		}
	}
	function track(node) {
		if (!node._valueTracker) {
			var valueField = isCheckable(node) ? "checked" : "value";
			node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
		}
	}
	function updateValueIfChanged(node) {
		if (!node) return !1;
		var tracker = node._valueTracker;
		if (!tracker) return !0;
		var lastValue = tracker.getValue();
		var value = "";
		node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
		node = value;
		return node !== lastValue ? (tracker.setValue(node), !0) : !1;
	}
	var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
	function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
		return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
			return "\\" + ch.charCodeAt(0).toString(16) + " ";
		});
	}
	function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
		element.name = "";
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
		if (null != value) if ("number" === type) {
			if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
		} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
		else "submit" !== type && "reset" !== type || element.removeAttribute("value");
		null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
		null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
		null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
	}
	function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
		if (null != value || null != defaultValue) {
			if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
				track(element);
				return;
			}
			defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
			value = null != value ? "" + getToStringValue(value) : defaultValue;
			isHydrating || value === element.value || (element.value = value);
			element.defaultValue = value;
		}
		checked = null != checked ? checked : defaultChecked;
		checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
		element.checked = isHydrating ? element.checked : !!checked;
		element.defaultChecked = !!checked;
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
		track(element);
	}
	function setDefaultValue(node, value) {
		node.defaultValue !== "" + value && (node.defaultValue = "" + value);
	}
	function updateOptions(node, multiple, propValue, setDefaultSelected) {
		node = node.options;
		if (multiple) {
			multiple = {};
			for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
			for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
		} else {
			propValue = "" + getToStringValue(propValue);
			multiple = null;
			for (i = 0; i < node.length; i++) {
				if (node[i].value === propValue) {
					node[i].selected = !0;
					setDefaultSelected && (node[i].defaultSelected = !0);
					return;
				}
				null !== multiple || node[i].disabled || (multiple = node[i]);
			}
			null !== multiple && (multiple.selected = !0);
		}
	}
	function updateTextarea(element, value, defaultValue) {
		if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
			element.defaultValue !== value && (element.defaultValue = value);
			return;
		}
		element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
	}
	function initTextarea(element, value, defaultValue, children) {
		if (null == value) {
			if (null != children) {
				if (null != defaultValue) throw Error(formatProdErrorMessage(92));
				if (isArrayImpl(children)) {
					if (1 < children.length) throw Error(formatProdErrorMessage(93));
					children = children[0];
				}
				defaultValue = children;
			}
			defaultValue ??= "";
			value = defaultValue;
		}
		defaultValue = getToStringValue(value);
		element.defaultValue = defaultValue;
		children = element.textContent;
		children === defaultValue && "" !== children && null !== children && (element.value = children);
		track(element);
	}
	function setTextContent(node, text) {
		if (text) {
			var firstChild = node.firstChild;
			if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
				firstChild.nodeValue = text;
				return;
			}
		}
		node.textContent = text;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function setValueForStyle(style, styleName, value) {
		var isCustomProperty = 0 === styleName.indexOf("--");
		null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
	}
	function setValueForStyles(node, styles, prevStyles) {
		if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
		node = node.style;
		if (null != prevStyles) {
			for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
			for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
		} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
	}
	function isCustomElement(tagName) {
		if (-1 === tagName.indexOf("-")) return !1;
		switch (tagName) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var aliases = /* @__PURE__ */ new Map([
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
	]), isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	function noop$1() {}
	var currentReplayingEvent = null;
	function getEventTarget(nativeEvent) {
		nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
		nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
		return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
	}
	var restoreTarget = null, restoreQueue = null;
	function restoreStateOfTarget(target) {
		var internalInstance = getInstanceFromNode(target);
		if (internalInstance && (target = internalInstance.stateNode)) {
			var props = target[internalPropsKey] || null;
			a: switch (target = internalInstance.stateNode, internalInstance.type) {
				case "input":
					updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
					internalInstance = props.name;
					if ("radio" === props.type && null != internalInstance) {
						for (props = target; props.parentNode;) props = props.parentNode;
						props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
							var otherNode = props[internalInstance];
							if (otherNode !== target && otherNode.form === target.form) {
								var otherProps = otherNode[internalPropsKey] || null;
								if (!otherProps) throw Error(formatProdErrorMessage(90));
								updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
							}
						}
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
					}
					break a;
				case "textarea":
					updateTextarea(target, props.value, props.defaultValue);
					break a;
				case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
			}
		}
	}
	var isInsideEventHandler = !1;
	function batchedUpdates$1(fn, a, b) {
		if (isInsideEventHandler) return fn(a, b);
		isInsideEventHandler = !0;
		try {
			return fn(a);
		} finally {
			if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
				if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
			}
		}
	}
	function getListener(inst, registrationName) {
		var stateNode = inst.stateNode;
		if (null === stateNode) return null;
		var props = stateNode[internalPropsKey] || null;
		if (null === props) return null;
		stateNode = props[registrationName];
		a: switch (registrationName) {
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
				(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
				inst = !props;
				break a;
			default: inst = !1;
		}
		if (inst) return null;
		if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
		return stateNode;
	}
	var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement), passiveBrowserEventsSupported = !1;
	if (canUseDOM) try {
		var options = {};
		Object.defineProperty(options, "passive", { get: function() {
			passiveBrowserEventsSupported = !0;
		} });
		window.addEventListener("test", options, options);
		window.removeEventListener("test", options, options);
	} catch (e) {
		passiveBrowserEventsSupported = !1;
	}
	var root = null, startText = null, fallbackText = null;
	function getData() {
		if (fallbackText) return fallbackText;
		var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
		for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
		var minEnd = startLength - start;
		for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
		return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
	}
	function getEventCharCode(nativeEvent) {
		var keyCode = nativeEvent.keyCode;
		"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
		10 === nativeEvent && (nativeEvent = 13);
		return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
	}
	function functionThatReturnsTrue() {
		return !0;
	}
	function functionThatReturnsFalse() {
		return !1;
	}
	function createSyntheticEvent(Interface) {
		function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
			this._reactName = reactName;
			this._targetInst = targetInst;
			this.type = reactEventType;
			this.nativeEvent = nativeEvent;
			this.target = nativeEventTarget;
			this.currentTarget = null;
			for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
			this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
			this.isPropagationStopped = functionThatReturnsFalse;
			return this;
		}
		assign(SyntheticBaseEvent.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var event = this.nativeEvent;
				event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
			},
			stopPropagation: function() {
				var event = this.nativeEvent;
				event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
			},
			persist: function() {},
			isPersistent: functionThatReturnsTrue
		});
		return SyntheticBaseEvent;
	}
	var EventInterface = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(event) {
			return event.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, SyntheticEvent = createSyntheticEvent(EventInterface), UIEventInterface = assign({}, EventInterface, {
		view: 0,
		detail: 0
	}), SyntheticUIEvent = createSyntheticEvent(UIEventInterface), lastMovementX, lastMovementY, lastMouseEvent, MouseEventInterface = assign({}, UIEventInterface, {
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
		getModifierState: getEventModifierState,
		button: 0,
		buttons: 0,
		relatedTarget: function(event) {
			return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
		},
		movementX: function(event) {
			if ("movementX" in event) return event.movementX;
			event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
			return lastMovementX;
		},
		movementY: function(event) {
			return "movementY" in event ? event.movementY : lastMovementY;
		}
	}), SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface), SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 })), SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 })), SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
		return "clipboardData" in event ? event.clipboardData : window.clipboardData;
	} })), SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 })), normalizeKey = {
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
	}, translateToKey = {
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
	}, modifierKeyToProp = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function modifierStateGetter(keyArg) {
		var nativeEvent = this.nativeEvent;
		return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
	}
	function getEventModifierState() {
		return modifierStateGetter;
	}
	var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		key: function(nativeEvent) {
			if (nativeEvent.key) {
				var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
				if ("Unidentified" !== key) return key;
			}
			return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: getEventModifierState,
		charCode: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : 0;
		},
		keyCode: function(event) {
			return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		},
		which: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		}
	})), SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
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
	})), SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 })), SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: getEventModifierState
	})), SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		deltaX: function(event) {
			return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
		},
		deltaY: function(event) {
			return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
		newState: 0,
		oldState: 0,
		source: 0
	})), END_KEYCODES = [
		9,
		13,
		27,
		32
	], canUseCompositionEvent = canUseDOM && "CompositionEvent" in window, documentMode = null;
	canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
	var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode, useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode), SPACEBAR_CHAR = String.fromCharCode(32), hasSpaceKeypress = !1;
	function isFallbackCompositionEnd(domEventName, nativeEvent) {
		switch (domEventName) {
			case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
			case "keydown": return 229 !== nativeEvent.keyCode;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function getDataFromCustomEvent(nativeEvent) {
		nativeEvent = nativeEvent.detail;
		return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
	}
	var isComposing = !1;
	function getNativeBeforeInputChars(domEventName, nativeEvent) {
		switch (domEventName) {
			case "compositionend": return getDataFromCustomEvent(nativeEvent);
			case "keypress":
				if (32 !== nativeEvent.which) return null;
				hasSpaceKeypress = !0;
				return SPACEBAR_CHAR;
			case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
			default: return null;
		}
	}
	function getFallbackBeforeInputChars(domEventName, nativeEvent) {
		if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
		switch (domEventName) {
			case "paste": return null;
			case "keypress":
				if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
					if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
					if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
				}
				return null;
			case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
			default: return null;
		}
	}
	var supportedInputTypes = {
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
	function isTextInputElement(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
	}
	function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
		restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
		inst = accumulateTwoPhaseListeners(inst, "onChange");
		0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
			event: nativeEvent,
			listeners: inst
		}));
	}
	var activeElement$1 = null, activeElementInst$1 = null;
	function runEventInBatch(dispatchQueue) {
		processDispatchQueue(dispatchQueue, 0);
	}
	function getInstIfValueChanged(targetInst) {
		if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
	}
	function getTargetInstForChangeEvent(domEventName, targetInst) {
		if ("change" === domEventName) return targetInst;
	}
	var isInputEventSupported = !1;
	if (canUseDOM) {
		var JSCompiler_inline_result$jscomp$318;
		if (canUseDOM) {
			var isSupported$jscomp$inline_474 = "oninput" in document;
			if (!isSupported$jscomp$inline_474) {
				var element$jscomp$inline_475 = document.createElement("div");
				element$jscomp$inline_475.setAttribute("oninput", "return;");
				isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
			}
			JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
		} else JSCompiler_inline_result$jscomp$318 = !1;
		isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
	}
	function stopWatchingForValueChange() {
		activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
	}
	function handlePropertyChange(nativeEvent) {
		if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
			var dispatchQueue = [];
			createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
			batchedUpdates$1(runEventInBatch, dispatchQueue);
		}
	}
	function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
		"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
	}
	function getTargetInstForInputEventPolyfill(domEventName) {
		if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
	}
	function getTargetInstForClickEvent(domEventName, targetInst) {
		if ("click" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
		if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is;
	function shallowEqual(objA, objB) {
		if (objectIs(objA, objB)) return !0;
		if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
		var keysA = Object.keys(objA), keysB = Object.keys(objB);
		if (keysA.length !== keysB.length) return !1;
		for (keysB = 0; keysB < keysA.length; keysB++) {
			var currentKey = keysA[keysB];
			if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
		}
		return !0;
	}
	function getActiveElement(doc) {
		doc = doc || ("undefined" !== typeof document ? document : void 0);
		if ("undefined" === typeof doc) return null;
		try {
			return doc.activeElement || doc.body;
		} catch (e$20) {
			return doc.body;
		}
	}
	function getLeafNode(node) {
		for (; node && node.firstChild;) node = node.firstChild;
		return node;
	}
	function getNodeForCharacterOffset(root, offset) {
		var node = getLeafNode(root);
		root = 0;
		for (var nodeEnd; node;) {
			if (3 === node.nodeType) {
				nodeEnd = root + node.textContent.length;
				if (root <= offset && nodeEnd >= offset) return {
					node,
					offset: offset - root
				};
				root = nodeEnd;
			}
			a: {
				for (; node;) {
					if (node.nextSibling) {
						node = node.nextSibling;
						break a;
					}
					node = node.parentNode;
				}
				node = void 0;
			}
			node = getLeafNode(node);
		}
	}
	function containsNode(outerNode, innerNode) {
		return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
	}
	function getActiveElementDeep(containerInfo) {
		containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
		for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
			try {
				var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
			} catch (err) {
				JSCompiler_inline_result = !1;
			}
			if (JSCompiler_inline_result) containerInfo = element.contentWindow;
			else break;
			element = getActiveElement(containerInfo.document);
		}
		return element;
	}
	function hasSelectionCapabilities(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
	}
	var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode, activeElement = null, activeElementInst = null, lastSelection = null, mouseDown = !1;
	function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
		var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
		mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
			start: doc.selectionStart,
			end: doc.selectionEnd
		} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
			anchorNode: doc.anchorNode,
			anchorOffset: doc.anchorOffset,
			focusNode: doc.focusNode,
			focusOffset: doc.focusOffset
		}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
			event: nativeEvent,
			listeners: doc
		}), nativeEvent.target = activeElement)));
	}
	function makePrefixMap(styleProp, eventName) {
		var prefixes = {};
		prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
		prefixes["Webkit" + styleProp] = "webkit" + eventName;
		prefixes["Moz" + styleProp] = "moz" + eventName;
		return prefixes;
	}
	var vendorPrefixes = {
		animationend: makePrefixMap("Animation", "AnimationEnd"),
		animationiteration: makePrefixMap("Animation", "AnimationIteration"),
		animationstart: makePrefixMap("Animation", "AnimationStart"),
		transitionrun: makePrefixMap("Transition", "TransitionRun"),
		transitionstart: makePrefixMap("Transition", "TransitionStart"),
		transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
		transitionend: makePrefixMap("Transition", "TransitionEnd")
	}, prefixedEventNames = {}, style = {};
	canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
	function getVendorPrefixedEventName(eventName) {
		if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
		if (!vendorPrefixes[eventName]) return eventName;
		var prefixMap = vendorPrefixes[eventName], styleProp;
		for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
		return eventName;
	}
	var ANIMATION_END = getVendorPrefixedEventName("animationend"), ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"), ANIMATION_START = getVendorPrefixedEventName("animationstart"), TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"), TRANSITION_START = getVendorPrefixedEventName("transitionstart"), TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"), TRANSITION_END = getVendorPrefixedEventName("transitionend"), topLevelEventsToReactNames = /* @__PURE__ */ new Map(), simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	simpleEventPluginEvents.push("scrollEnd");
	function registerSimpleEvent(domEventName, reactName) {
		topLevelEventsToReactNames.set(domEventName, reactName);
		registerTwoPhaseEvent(reactName, [domEventName]);
	}
	var globalClientIdCounter$1 = 0;
	function getViewTransitionName(props, instance) {
		if (null != props.name && "auto" !== props.name) return props.name;
		if (null !== instance.autoName) return instance.autoName;
		props = pendingEffectsRoot.identifierPrefix;
		var globalClientId = globalClientIdCounter$1++;
		props = "_" + props + "t_" + globalClientId.toString(32) + "_";
		return instance.autoName = props;
	}
	function getClassNameByType(classByType) {
		if (null == classByType || "string" === typeof classByType) return classByType;
		var className = null, activeTypes = pendingTransitionTypes;
		if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
			var match = classByType[activeTypes[i]];
			if (null != match) {
				if ("none" === match) return "none";
				className = null == className ? match : className + (" " + match);
			}
		}
		return null == className ? classByType.default : className;
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = getClassNameByType(defaultClass);
		eventClass = getClassNameByType(eventClass);
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	}, concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0;
	function finishQueueingConcurrentUpdates() {
		for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
			var fiber = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var queue = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var update = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var lane = concurrentQueues[i];
			concurrentQueues[i++] = null;
			if (null !== queue && null !== update) {
				var pending = queue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				queue.pending = update;
			}
			0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
		}
	}
	function enqueueUpdate$1(fiber, queue, update, lane) {
		concurrentQueues[concurrentQueuesIndex++] = fiber;
		concurrentQueues[concurrentQueuesIndex++] = queue;
		concurrentQueues[concurrentQueuesIndex++] = update;
		concurrentQueues[concurrentQueuesIndex++] = lane;
		concurrentlyUpdatedLanes |= lane;
		fiber.lanes |= lane;
		fiber = fiber.alternate;
		null !== fiber && (fiber.lanes |= lane);
	}
	function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
		enqueueUpdate$1(fiber, queue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function enqueueConcurrentRenderForLane(fiber, lane) {
		enqueueUpdate$1(fiber, null, null, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
		sourceFiber.lanes |= lane;
		var alternate = sourceFiber.alternate;
		null !== alternate && (alternate.lanes |= lane);
		for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
		return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
	}
	function getRootForUpdatedFiber(sourceFiber) {
		if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
		for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
		return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
	}
	var emptyContextObject = {};
	function FiberNode(tag, pendingProps, key, mode) {
		this.tag = tag;
		this.key = key;
		this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
		this.index = 0;
		this.refCleanup = this.ref = null;
		this.pendingProps = pendingProps;
		this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
		this.mode = mode;
		this.subtreeFlags = this.flags = 0;
		this.deletions = null;
		this.childLanes = this.lanes = 0;
		this.alternate = null;
	}
	function createFiberImplClass(tag, pendingProps, key, mode) {
		return new FiberNode(tag, pendingProps, key, mode);
	}
	function shouldConstruct(Component) {
		Component = Component.prototype;
		return !(!Component || !Component.isReactComponent);
	}
	function createWorkInProgress(current, pendingProps) {
		var workInProgress = current.alternate;
		null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
		workInProgress.flags = current.flags & 0x47f00000;
		workInProgress.childLanes = current.childLanes;
		workInProgress.lanes = current.lanes;
		workInProgress.child = current.child;
		workInProgress.memoizedProps = current.memoizedProps;
		workInProgress.memoizedState = current.memoizedState;
		workInProgress.updateQueue = current.updateQueue;
		pendingProps = current.dependencies;
		workInProgress.dependencies = null === pendingProps ? null : {
			lanes: pendingProps.lanes,
			firstContext: pendingProps.firstContext
		};
		workInProgress.sibling = current.sibling;
		workInProgress.index = current.index;
		workInProgress.ref = current.ref;
		workInProgress.refCleanup = current.refCleanup;
		return workInProgress;
	}
	function resetWorkInProgress(workInProgress, renderLanes) {
		workInProgress.flags &= 0x47f00002;
		var current = workInProgress.alternate;
		null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
			lanes: renderLanes.lanes,
			firstContext: renderLanes.firstContext
		});
		return workInProgress;
	}
	function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
		var fiberTag = 0;
		owner = type;
		if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
		else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
		else a: switch (owner) {
			case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
			case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
			case REACT_STRICT_MODE_TYPE:
				fiberTag = 8;
				mode |= 24;
				break;
			case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
			case REACT_LEGACY_HIDDEN_TYPE:
			case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, type;
			default:
				if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
					case REACT_CONTEXT_TYPE:
						fiberTag = 10;
						break a;
					case REACT_CONSUMER_TYPE:
						fiberTag = 9;
						break a;
					case REACT_FORWARD_REF_TYPE:
						fiberTag = 11;
						break a;
					case REACT_MEMO_TYPE:
						fiberTag = 14;
						break a;
					case REACT_LAZY_TYPE:
						fiberTag = 16;
						owner = null;
						break a;
				}
				fiberTag = 29;
				pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
				owner = null;
		}
		key = createFiberImplClass(fiberTag, pendingProps, key, mode);
		key.elementType = type;
		key.type = owner;
		key.lanes = lanes;
		return key;
	}
	function createFiberFromFragment(elements, mode, lanes, key) {
		elements = createFiberImplClass(7, elements, key, mode);
		elements.lanes = lanes;
		return elements;
	}
	function createFiberFromText(content, mode, lanes) {
		content = createFiberImplClass(6, content, null, mode);
		content.lanes = lanes;
		return content;
	}
	function createFiberFromDehydratedFragment(dehydratedNode) {
		var fiber = createFiberImplClass(18, null, null, 0);
		fiber.stateNode = dehydratedNode;
		return fiber;
	}
	function createFiberFromPortal(portal, mode, lanes) {
		mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
		mode.lanes = lanes;
		mode.stateNode = {
			containerInfo: portal.containerInfo,
			pendingChildren: null,
			implementation: portal.implementation
		};
		return mode;
	}
	var CapturedStacks = /* @__PURE__ */ new WeakMap();
	function createCapturedValueAtFiber(value, source) {
		if ("object" === typeof value && null !== value) {
			var existing = CapturedStacks.get(value);
			if (void 0 !== existing) return existing;
			source = {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
			CapturedStacks.set(value, source);
			return source;
		}
		return {
			value,
			source,
			stack: getStackByFiberInDevAndProd(source)
		};
	}
	var forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "";
	function pushTreeFork(workInProgress, totalChildren) {
		forkStack[forkStackIndex++] = treeForkCount;
		forkStack[forkStackIndex++] = treeForkProvider;
		treeForkProvider = workInProgress;
		treeForkCount = totalChildren;
	}
	function pushTreeId(workInProgress, totalChildren, index) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextProvider = workInProgress;
		var baseIdWithLeadingBit = treeContextId;
		workInProgress = treeContextOverflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
			treeContextOverflow = length + workInProgress;
		} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
	}
	function pushMaterializedTreeId(workInProgress) {
		null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
	}
	function popTreeContext(workInProgress) {
		for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
		for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
	}
	function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextId = suspendedContext.id;
		treeContextOverflow = suspendedContext.overflow;
		treeContextProvider = workInProgress;
	}
	var hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = !1, hydrationErrors = null, rootOrSingletonContext = !1, HydrationMismatchException = Error(formatProdErrorMessage(519));
	function throwOnHydrationMismatch(fiber) {
		queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
		throw HydrationMismatchException;
	}
	function prepareToHydrateHostInstance(fiber) {
		var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
		instance[internalInstanceKey] = fiber;
		instance[internalPropsKey] = props;
		switch (type) {
			case "dialog":
				listenToNonDelegatedEvent("cancel", instance);
				listenToNonDelegatedEvent("close", instance);
				break;
			case "iframe":
			case "object":
			case "embed":
				listenToNonDelegatedEvent("load", instance);
				break;
			case "video":
			case "audio":
				for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
				break;
			case "source":
				listenToNonDelegatedEvent("error", instance);
				break;
			case "img":
			case "image":
			case "link":
				listenToNonDelegatedEvent("error", instance);
				listenToNonDelegatedEvent("load", instance);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", instance);
				break;
			case "input":
				listenToNonDelegatedEvent("invalid", instance);
				initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
				break;
			case "select":
				listenToNonDelegatedEvent("invalid", instance);
				break;
			case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
		}
		type = props.children;
		"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
		instance || throwOnHydrationMismatch(fiber, !0);
	}
	function popToNextHostParent(fiber) {
		for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
			case 5:
			case 31:
			case 13:
				rootOrSingletonContext = !1;
				return;
			case 27:
			case 3:
				rootOrSingletonContext = !0;
				return;
			default: hydrationParentFiber = hydrationParentFiber.return;
		}
	}
	function popHydrationState(fiber) {
		if (fiber !== hydrationParentFiber) return !1;
		if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
		var tag = fiber.tag, JSCompiler_temp;
		if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
			if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
			JSCompiler_temp = !JSCompiler_temp;
		}
		JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
		popToNextHostParent(fiber);
		if (13 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else if (31 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
		return !0;
	}
	function resetHydrationState() {
		nextHydratableInstance = hydrationParentFiber = null;
		isHydrating = !1;
	}
	function upgradeHydrationErrorsToRecoverable() {
		var queuedErrors = hydrationErrors;
		null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
		return queuedErrors;
	}
	function queueHydrationError(error) {
		null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
	}
	var valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null;
	function pushProvider(providerFiber, context, nextValue) {
		push(valueCursor, context._currentValue);
		context._currentValue = nextValue;
	}
	function popProvider(context) {
		context._currentValue = valueCursor.current;
		pop(valueCursor);
	}
	function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
		for (; null !== parent;) {
			var alternate = parent.alternate;
			(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
			if (parent === propagationRoot) break;
			parent = parent.return;
		}
	}
	function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
		var fiber = workInProgress.child;
		null !== fiber && (fiber.return = workInProgress);
		for (; null !== fiber;) {
			var list = fiber.dependencies;
			if (null !== list) {
				var nextFiber = fiber.child;
				list = list.firstContext;
				a: for (; null !== list;) {
					var dependency = list;
					list = fiber;
					for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
						list.lanes |= renderLanes;
						dependency = list.alternate;
						null !== dependency && (dependency.lanes |= renderLanes);
						scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
						forcePropagateEntireTree || (nextFiber = null);
						break a;
					}
					list = dependency.next;
				}
			} else if (18 === fiber.tag) {
				nextFiber = fiber.return;
				if (null === nextFiber) throw Error(formatProdErrorMessage(341));
				nextFiber.lanes |= renderLanes;
				list = nextFiber.alternate;
				null !== list && (list.lanes |= renderLanes);
				scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
				nextFiber = null;
			} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
			if (null !== nextFiber) nextFiber.return = fiber;
			else for (nextFiber = fiber; null !== nextFiber;) {
				if (nextFiber === workInProgress) {
					nextFiber = null;
					break;
				}
				fiber = nextFiber.sibling;
				if (null !== fiber) {
					fiber.return = nextFiber.return;
					nextFiber = fiber;
					break;
				}
				nextFiber = nextFiber.return;
			}
			fiber = nextFiber;
		}
	}
	function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
		current = null;
		for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
			if (!isInsidePropagationBailout) {
				if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
				else if (0 !== (parent.flags & 262144)) break;
			}
			if (10 === parent.tag) {
				var currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent = currentParent.memoizedProps;
				if (null !== currentParent) {
					var context = parent.type;
					objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
				}
			} else if (parent === hostTransitionProviderCursor.current) {
				currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
			}
			parent = parent.return;
		}
		null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
		workInProgress.flags |= 262144;
		return null !== current;
	}
	function checkIfContextChanged(currentDependencies) {
		for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
			if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
			currentDependencies = currentDependencies.next;
		}
		return !1;
	}
	function prepareToReadContext(workInProgress) {
		currentlyRenderingFiber$1 = workInProgress;
		lastContextDependency = null;
		workInProgress = workInProgress.dependencies;
		null !== workInProgress && (workInProgress.firstContext = null);
	}
	function readContext(context) {
		return readContextForConsumer(currentlyRenderingFiber$1, context);
	}
	function readContextDuringReconciliation(consumer, context) {
		null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
		return readContextForConsumer(consumer, context);
	}
	function readContextForConsumer(consumer, context) {
		var value = context._currentValue;
		context = {
			context,
			memoizedValue: value,
			next: null
		};
		if (null === lastContextDependency) {
			if (null === consumer) throw Error(formatProdErrorMessage(308));
			lastContextDependency = context;
			consumer.dependencies = {
				lanes: 0,
				firstContext: context
			};
			consumer.flags |= 524288;
		} else lastContextDependency = lastContextDependency.next = context;
		return value;
	}
	var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
		var listeners = [], signal = this.signal = {
			aborted: !1,
			addEventListener: function(type, listener) {
				listeners.push(listener);
			}
		};
		this.abort = function() {
			signal.aborted = !0;
			listeners.forEach(function(listener) {
				return listener();
			});
		};
	}, scheduleCallback$2 = Scheduler.unstable_scheduleCallback, NormalPriority = Scheduler.unstable_NormalPriority, CacheContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function createCache() {
		return {
			controller: new AbortControllerLocal(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function releaseCache(cache) {
		cache.refCount--;
		0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
			cache.controller.abort();
		});
	}
	function queueTransitionTypes(root, transitionTypes) {
		if (0 !== (root.pendingLanes & 4194048)) {
			var queued = root.transitionTypes;
			null === queued && (queued = root.transitionTypes = []);
			for (root = 0; root < transitionTypes.length; root++) {
				var transitionType = transitionTypes[root];
				-1 === queued.indexOf(transitionType) && queued.push(transitionType);
			}
		}
	}
	var entangledTransitionTypes = null;
	function claimQueuedTransitionTypes(root) {
		var claimed = root.transitionTypes;
		root.transitionTypes = null;
		return claimed;
	}
	var currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null;
	function entangleAsyncAction(transition, thenable) {
		if (null === currentEntangledListeners) {
			var entangledListeners = currentEntangledListeners = [];
			currentEntangledPendingCount = 0;
			currentEntangledLane = requestTransitionLane();
			currentEntangledActionThenable = {
				status: "pending",
				value: void 0,
				then: function(resolve) {
					entangledListeners.push(resolve);
				}
			};
		}
		currentEntangledPendingCount++;
		thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
		return thenable;
	}
	function pingEngtangledActionScope() {
		if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
			null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
			var listeners = currentEntangledListeners;
			currentEntangledListeners = null;
			currentEntangledLane = 0;
			currentEntangledActionThenable = null;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
		}
	}
	function chainThenableValue(thenable, result) {
		var listeners = [], thenableWithOverride = {
			status: "pending",
			value: null,
			reason: null,
			then: function(resolve) {
				listeners.push(resolve);
			}
		};
		thenable.then(function() {
			thenableWithOverride.status = "fulfilled";
			thenableWithOverride.value = result;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
		}, function(error) {
			thenableWithOverride.status = "rejected";
			thenableWithOverride.reason = error;
			for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
		});
		return thenableWithOverride;
	}
	var prevOnStartTransitionFinish = ReactSharedInternals.S;
	ReactSharedInternals.S = function(transition, returnValue) {
		globalMostRecentTransitionTime = now();
		"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
		if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
		root$28 = transition.types;
		if (null !== root$28) {
			for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
			if (0 !== currentEntangledLane) {
				root$29 = entangledTransitionTypes;
				null === root$29 && (root$29 = entangledTransitionTypes = []);
				for (var i = 0; i < root$28.length; i++) {
					var transitionType = root$28[i];
					-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
				}
			}
		}
		null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
	};
	var resumedCache = createCursor(null);
	function peekCacheFromPool() {
		var cacheResumedFromPreviousRender = resumedCache.current;
		return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
	}
	function pushTransition(offscreenWorkInProgress, prevCachePool) {
		null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
	}
	function getSuspendedCache() {
		var cacheFromPool = peekCacheFromPool();
		return null === cacheFromPool ? null : {
			parent: CacheContext._currentValue,
			pool: cacheFromPool
		};
	}
	var SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {} };
	function isThenableResolved(thenable) {
		thenable = thenable.status;
		return "fulfilled" === thenable || "rejected" === thenable;
	}
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				checkIfUseWrappedInAsyncCatch(thenableState);
				if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
				throw thenableState;
			default:
				if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
				else {
					thenableState = workInProgressRoot;
					if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
					thenableState = thenable;
					thenableState.status = "pending";
					thenableState.then(function(fulfilledValue) {
						if ("pending" === thenable.status) {
							var fulfilledThenable = thenable;
							fulfilledThenable.status = "fulfilled";
							fulfilledThenable.value = fulfilledValue;
						}
					}, function(error) {
						if ("pending" === thenable.status) {
							var rejectedThenable = thenable;
							rejectedThenable.status = "rejected";
							rejectedThenable.reason = error;
						}
					});
				}
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	function resolveLazy(lazyType) {
		try {
			return (0, lazyType._init)(lazyType._payload);
		} catch (x) {
			if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
			throw x;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function checkIfUseWrappedInAsyncCatch(rejectedReason) {
		if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
	}
	var thenableState$1 = null, thenableIndexCounter$1 = 0;
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter$1;
		thenableIndexCounter$1 += 1;
		null === thenableState$1 && (thenableState$1 = []);
		return trackUsedThenable(thenableState$1, thenable, index);
	}
	function coerceRef(workInProgress, element) {
		element = element.props.ref;
		workInProgress.ref = void 0 !== element ? element : null;
	}
	function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
		if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
		returnFiber = Object.prototype.toString.call(newChild);
		throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
	}
	function createChildReconciler(shouldTrackSideEffects) {
		function deleteChild(returnFiber, childToDelete) {
			if (shouldTrackSideEffects) {
				var deletions = returnFiber.deletions;
				null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
			}
		}
		function deleteRemainingChildren(returnFiber, currentFirstChild) {
			if (!shouldTrackSideEffects) return null;
			for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return null;
		}
		function mapRemainingChildren(currentFirstChild) {
			for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return existingChildren;
		}
		function useFiber(fiber, pendingProps) {
			fiber = createWorkInProgress(fiber, pendingProps);
			fiber.index = 0;
			fiber.sibling = null;
			return fiber;
		}
		function placeChild(newFiber, lastPlacedIndex, newIndex) {
			newFiber.index = newIndex;
			if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
			newIndex = newFiber.alternate;
			if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
			newFiber.flags |= 0x8000002;
			return lastPlacedIndex;
		}
		function placeSingleChild(newFiber) {
			shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
			return newFiber;
		}
		function updateTextNode(returnFiber, current, textContent, lanes) {
			if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, textContent);
			current.return = returnFiber;
			return current;
		}
		function updateElement(returnFiber, current, element, lanes) {
			var elementType = element.type;
			if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
			if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
			current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
			coerceRef(current, element);
			current.return = returnFiber;
			return current;
		}
		function updatePortal(returnFiber, current, portal, lanes) {
			if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, portal.children || []);
			current.return = returnFiber;
			return current;
		}
		function updateFragment(returnFiber, current, fragment, lanes, key) {
			if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
			current = useFiber(current, fragment);
			current.return = returnFiber;
			return current;
		}
		function createChild(returnFiber, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
					case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
				if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateSlot(returnFiber, oldFiber, newChild, lanes) {
			var key = null !== oldFiber ? oldFiber.key : null;
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
					case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
			if (null == newChildren) throw Error(formatProdErrorMessage(151));
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
			"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE:
						a: {
							for (var key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) {
									key = newChild.type;
									if (key === REACT_FRAGMENT_TYPE) {
										if (7 === currentFirstChild.tag) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props.children);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
									} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.props);
										coerceRef(lanes, newChild);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									}
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								} else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
						}
						return placeSingleChild(returnFiber);
					case REACT_PORTAL_TYPE:
						a: {
							for (key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
									deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
									lanes = useFiber(currentFirstChild, newChild.children || []);
									lanes.return = returnFiber;
									returnFiber = lanes;
									break a;
								} else {
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								}
								else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
							lanes.return = returnFiber;
							returnFiber = lanes;
						}
						return placeSingleChild(returnFiber);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				}
				if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
				if (getIteratorFn(newChild)) {
					key = getIteratorFn(newChild);
					if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
					newChild = key.call(newChild);
					return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
				}
				if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
		}
		return function(returnFiber, currentFirstChild, newChild, lanes) {
			try {
				thenableIndexCounter$1 = 0;
				var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				thenableState$1 = null;
				return firstChildFiber;
			} catch (x) {
				if (x === SuspenseException || x === SuspenseActionException) throw x;
				var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
				fiber.lanes = lanes;
				fiber.return = returnFiber;
				return fiber;
			}
		};
	}
	var reconcileChildFibers = createChildReconciler(!0), mountChildFibers = createChildReconciler(!1), hasForceUpdate = !1;
	function initializeUpdateQueue(fiber) {
		fiber.updateQueue = {
			baseState: fiber.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function cloneUpdateQueue(current, workInProgress) {
		current = current.updateQueue;
		workInProgress.updateQueue === current && (workInProgress.updateQueue = {
			baseState: current.baseState,
			firstBaseUpdate: current.firstBaseUpdate,
			lastBaseUpdate: current.lastBaseUpdate,
			shared: current.shared,
			callbacks: null
		});
	}
	function createUpdate(lane) {
		return {
			lane,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function enqueueUpdate(fiber, update, lane) {
		var updateQueue = fiber.updateQueue;
		if (null === updateQueue) return null;
		updateQueue = updateQueue.shared;
		if (0 !== (executionContext & 2)) {
			var pending = updateQueue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			updateQueue.pending = update;
			update = getRootForUpdatedFiber(fiber);
			markUpdateLaneFromFiberToRoot(fiber, null, lane);
			return update;
		}
		enqueueUpdate$1(fiber, updateQueue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function entangleTransitions(root, fiber, lane) {
		fiber = fiber.updateQueue;
		if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
			var queueLanes = fiber.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			fiber.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
		var queue = workInProgress.updateQueue, current = workInProgress.alternate;
		if (null !== current && (current = current.updateQueue, queue === current)) {
			var newFirst = null, newLast = null;
			queue = queue.firstBaseUpdate;
			if (null !== queue) {
				do {
					var clone = {
						lane: queue.lane,
						tag: queue.tag,
						payload: queue.payload,
						callback: null,
						next: null
					};
					null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
					queue = queue.next;
				} while (null !== queue);
				null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
			} else newFirst = newLast = capturedUpdate;
			queue = {
				baseState: current.baseState,
				firstBaseUpdate: newFirst,
				lastBaseUpdate: newLast,
				shared: current.shared,
				callbacks: current.callbacks
			};
			workInProgress.updateQueue = queue;
			return;
		}
		workInProgress = queue.lastBaseUpdate;
		null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
		queue.lastBaseUpdate = capturedUpdate;
	}
	var didReadFromEntangledAsyncAction = !1;
	function suspendIfUpdateReadFromEntangledAsyncAction() {
		if (didReadFromEntangledAsyncAction) {
			var entangledActionThenable = currentEntangledActionThenable;
			if (null !== entangledActionThenable) throw entangledActionThenable;
		}
	}
	function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
		didReadFromEntangledAsyncAction = !1;
		var queue = workInProgress$jscomp$0.updateQueue;
		hasForceUpdate = !1;
		var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
		if (null !== pendingQueue) {
			queue.shared.pending = null;
			var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
			lastPendingUpdate.next = null;
			null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
			lastBaseUpdate = lastPendingUpdate;
			var current = workInProgress$jscomp$0.alternate;
			null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
		}
		if (null !== firstBaseUpdate) {
			var newState = queue.baseState;
			lastBaseUpdate = 0;
			current = firstPendingUpdate = lastPendingUpdate = null;
			pendingQueue = firstBaseUpdate;
			do {
				var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
				if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
					null !== current && (current = current.next = {
						lane: 0,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: null,
						next: null
					});
					a: {
						var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
						updateLane = props;
						var instance = instance$jscomp$0;
						switch (update.tag) {
							case 1:
								workInProgress = update.payload;
								if ("function" === typeof workInProgress) {
									newState = workInProgress.call(instance, newState, updateLane);
									break a;
								}
								newState = workInProgress;
								break a;
							case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
							case 0:
								workInProgress = update.payload;
								updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
								if (null === updateLane || void 0 === updateLane) break a;
								newState = assign({}, newState, updateLane);
								break a;
							case 2: hasForceUpdate = !0;
						}
					}
					updateLane = pendingQueue.callback;
					null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
				} else isHiddenUpdate = {
					lane: updateLane,
					tag: pendingQueue.tag,
					payload: pendingQueue.payload,
					callback: pendingQueue.callback,
					next: null
				}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
				pendingQueue = pendingQueue.next;
				if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
				else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
			} while (1);
			null === current && (lastPendingUpdate = newState);
			queue.baseState = lastPendingUpdate;
			queue.firstBaseUpdate = firstPendingUpdate;
			queue.lastBaseUpdate = current;
			null === firstBaseUpdate && (queue.shared.lanes = 0);
			workInProgressRootSkippedLanes |= lastBaseUpdate;
			workInProgress$jscomp$0.lanes = lastBaseUpdate;
			workInProgress$jscomp$0.memoizedState = newState;
		}
	}
	function callCallback(callback, context) {
		if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
		callback.call(context);
	}
	function commitCallbacks(updateQueue, context) {
		var callbacks = updateQueue.callbacks;
		if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
	}
	var currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0);
	function pushHiddenContext(fiber, context) {
		fiber = entangledRenderLanes;
		push(prevEntangledRenderLanesCursor, fiber);
		push(currentTreeHiddenStackCursor, context);
		entangledRenderLanes = fiber | context.baseLanes;
	}
	function reuseHiddenContextOnStack() {
		push(prevEntangledRenderLanesCursor, entangledRenderLanes);
		push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
	}
	function popHiddenContext() {
		entangledRenderLanes = prevEntangledRenderLanesCursor.current;
		pop(currentTreeHiddenStackCursor);
		pop(prevEntangledRenderLanesCursor);
	}
	var suspenseHandlerStackCursor = createCursor(null), shellBoundary = null;
	function pushPrimaryTreeSuspenseHandler(handler) {
		var current = handler.alternate;
		push(suspenseStackCursor, suspenseStackCursor.current & 1);
		push(suspenseHandlerStackCursor, handler);
		null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
	}
	function pushDehydratedActivitySuspenseHandler(fiber) {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, fiber);
		null === shellBoundary && (shellBoundary = fiber);
	}
	function pushOffscreenSuspenseHandler(fiber) {
		22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
	}
	function reuseSuspenseHandlerOnStack() {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
	}
	function popSuspenseHandler(fiber) {
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
		pop(suspenseStackCursor);
	}
	var suspenseStackCursor = createCursor(0);
	function pushSuspenseListContext(fiber, newContext) {
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		push(suspenseStackCursor, newContext);
	}
	function popSuspenseListContext(fiber) {
		pop(suspenseStackCursor);
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
	}
	function findFirstSuspended(row) {
		for (var node = row; null !== node;) {
			if (13 === node.tag) {
				var state = node.memoizedState;
				if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
			} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
				if (0 !== (node.flags & 128)) return node;
			} else if (null !== node.child) {
				node.child.return = node;
				node = node.child;
				continue;
			}
			if (node === row) break;
			for (; null === node.sibling;) {
				if (null === node.return || node.return === row) return null;
				node = node.return;
			}
			node.sibling.return = node.return;
			node = node.sibling;
		}
		return null;
	}
	var renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = !1, didScheduleRenderPhaseUpdateDuringThisPass = !1, shouldDoubleInvokeUserFnsInHooksDEV = !1, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0;
	function throwInvalidHookError() {
		throw Error(formatProdErrorMessage(321));
	}
	function areHookInputsEqual(nextDeps, prevDeps) {
		if (null === prevDeps) return !1;
		for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
		return !0;
	}
	function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
		renderLanes = nextRenderLanes;
		currentlyRenderingFiber = workInProgress;
		workInProgress.memoizedState = null;
		workInProgress.updateQueue = null;
		workInProgress.lanes = 0;
		ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		nextRenderLanes = Component(props, secondArg);
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
		finishRenderingHooks(current);
		return nextRenderLanes;
	}
	function finishRenderingHooks(current) {
		ReactSharedInternals.H = ContextOnlyDispatcher;
		var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdate = !1;
		thenableIndexCounter = 0;
		thenableState = null;
		if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
		null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
	}
	function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
		currentlyRenderingFiber = workInProgress;
		var numberOfReRenders = 0;
		do {
			didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
			thenableIndexCounter = 0;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
			numberOfReRenders += 1;
			workInProgressHook = currentHook = null;
			if (null != workInProgress.updateQueue) {
				var children = workInProgress.updateQueue;
				children.lastEffect = null;
				children.events = null;
				children.stores = null;
				null != children.memoCache && (children.memoCache.index = 0);
			}
			ReactSharedInternals.H = HooksDispatcherOnRerender;
			children = Component(props, secondArg);
		} while (didScheduleRenderPhaseUpdateDuringThisPass);
		return children;
	}
	function TransitionAwareHostComponent() {
		var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
		maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
		dispatcher = dispatcher.useState()[0];
		(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
		return maybeThenable;
	}
	function checkDidRenderIdHook() {
		var didRenderIdHook = 0 !== localIdCounter;
		localIdCounter = 0;
		return didRenderIdHook;
	}
	function bailoutHooks(current, workInProgress, lanes) {
		workInProgress.updateQueue = current.updateQueue;
		workInProgress.flags &= -2053;
		current.lanes &= ~lanes;
	}
	function resetHooksOnUnwind(workInProgress) {
		if (didScheduleRenderPhaseUpdate) {
			for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
				var queue = workInProgress.queue;
				null !== queue && (queue.pending = null);
				workInProgress = workInProgress.next;
			}
			didScheduleRenderPhaseUpdate = !1;
		}
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdateDuringThisPass = !1;
		thenableIndexCounter = localIdCounter = 0;
		thenableState = null;
	}
	function mountWorkInProgressHook() {
		var hook = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
		return workInProgressHook;
	}
	function updateWorkInProgressHook() {
		if (null === currentHook) {
			var nextCurrentHook = currentlyRenderingFiber.alternate;
			nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
		} else nextCurrentHook = currentHook.next;
		var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
		if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
		else {
			if (null === nextCurrentHook) {
				if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
				throw Error(formatProdErrorMessage(310));
			}
			currentHook = nextCurrentHook;
			nextCurrentHook = {
				memoizedState: currentHook.memoizedState,
				baseState: currentHook.baseState,
				baseQueue: currentHook.baseQueue,
				queue: currentHook.queue,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
		}
		return workInProgressHook;
	}
	function createFunctionComponentUpdateQueue() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function useThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		thenable = trackUsedThenable(thenableState, thenable, index);
		index = currentlyRenderingFiber;
		null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
		return thenable;
	}
	function use(usable) {
		if (null !== usable && "object" === typeof usable) {
			if ("function" === typeof usable.then) return useThenable(usable);
			if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
			if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
		}
		throw Error(formatProdErrorMessage(438, String(usable)));
	}
	function useMemoCache(size) {
		var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
		null !== updateQueue && (memoCache = updateQueue.memoCache);
		if (null == memoCache) {
			var current = currentlyRenderingFiber.alternate;
			null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
				data: current.data.map(function(array) {
					return array.slice();
				}),
				index: 0
			})));
		}
		memoCache ??= {
			data: [],
			index: 0
		};
		null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
		updateQueue.memoCache = memoCache;
		updateQueue = memoCache.data[memoCache.index];
		if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
		memoCache.index++;
		return updateQueue;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function updateReducer(reducer) {
		return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
	}
	function updateReducerImpl(hook, current, reducer) {
		var queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
		if (null !== pendingQueue) {
			if (null !== baseQueue) {
				var baseFirst = baseQueue.next;
				baseQueue.next = pendingQueue.next;
				pendingQueue.next = baseFirst;
			}
			current.baseQueue = baseQueue = pendingQueue;
			queue.pending = null;
		}
		pendingQueue = hook.baseState;
		if (null === baseQueue) hook.memoizedState = pendingQueue;
		else {
			current = baseQueue.next;
			var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
			do {
				var updateLane = update.lane & -536870913;
				if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					var revertLane = update.revertLane;
					if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
					else if ((renderLanes & revertLane) === revertLane) {
						update = update.next;
						revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						continue;
					} else updateLane = {
						lane: 0,
						revertLane: update.revertLane,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
					updateLane = update.action;
					shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
					pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
				} else revertLane = {
					lane: updateLane,
					revertLane: update.revertLane,
					gesture: update.gesture,
					action: update.action,
					hasEagerState: update.hasEagerState,
					eagerState: update.eagerState,
					next: null
				}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
				update = update.next;
			} while (null !== update && update !== current);
			null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
			if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
			hook.memoizedState = pendingQueue;
			hook.baseState = baseFirst;
			hook.baseQueue = newBaseQueueLast;
			queue.lastRenderedState = pendingQueue;
		}
		null === baseQueue && (queue.lanes = 0);
		return [hook.memoizedState, queue.dispatch];
	}
	function rerenderReducer(reducer) {
		var hook = updateWorkInProgressHook(), queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
		if (null !== lastRenderPhaseUpdate) {
			queue.pending = null;
			var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
			do
				newState = reducer(newState, update.action), update = update.next;
			while (update !== lastRenderPhaseUpdate);
			objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
			hook.memoizedState = newState;
			null === hook.baseQueue && (hook.baseState = newState);
			queue.lastRenderedState = newState;
		}
		return [newState, dispatch];
	}
	function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
		var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
		if (isHydrating$jscomp$0) {
			if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
			getServerSnapshot = getServerSnapshot();
		} else getServerSnapshot = getSnapshot();
		var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
		snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
		hook = hook.queue;
		updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
		subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
		pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
		if (subscribe) {
			fiber.flags |= 2048;
			if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
			isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
		}
		return getServerSnapshot;
	}
	function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
		fiber.flags |= 16384;
		fiber = {
			getSnapshot,
			value: renderedSnapshot
		};
		getSnapshot = currentlyRenderingFiber.updateQueue;
		null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
	}
	function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
		inst.value = nextSnapshot;
		inst.getSnapshot = getSnapshot;
		checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
	}
	function subscribeToStore(fiber, inst, subscribe) {
		return subscribe(function() {
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		});
	}
	function checkIfSnapshotChanged(inst) {
		var latestGetSnapshot = inst.getSnapshot;
		inst = inst.value;
		try {
			var nextValue = latestGetSnapshot();
			return !objectIs(inst, nextValue);
		} catch (error) {
			return !0;
		}
	}
	function forceStoreRerender(fiber) {
		var root = enqueueConcurrentRenderForLane(fiber, 2);
		null !== root && scheduleUpdateOnFiber(root, fiber, 2);
	}
	function mountStateImpl(initialState) {
		var hook = mountWorkInProgressHook();
		if ("function" === typeof initialState) {
			var initialStateInitializer = initialState;
			initialState = initialStateInitializer();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					initialStateInitializer();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
		}
		hook.memoizedState = hook.baseState = initialState;
		hook.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: basicStateReducer,
			lastRenderedState: initialState
		};
		return hook;
	}
	function updateOptimisticImpl(hook, current, passthrough, reducer) {
		hook.baseState = passthrough;
		return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
	}
	function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
		if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
		fiber = actionQueue.action;
		if (null !== fiber) {
			var actionNode = {
				payload,
				action: fiber,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(listener) {
					actionNode.listeners.push(listener);
				}
			};
			null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
			setState(actionNode);
			setPendingState = actionQueue.pending;
			null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
		}
	}
	function runActionStateAction(actionQueue, node) {
		var action = node.action, payload = node.payload, prevState = actionQueue.state;
		if (node.isTransition) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				handleActionReturnValue(actionQueue, node, returnValue);
			} catch (error) {
				onActionError(actionQueue, node, error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		} else try {
			prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
		} catch (error$70) {
			onActionError(actionQueue, node, error$70);
		}
	}
	function handleActionReturnValue(actionQueue, node, returnValue) {
		null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
			onActionSuccess(actionQueue, node, nextState);
		}, function(error) {
			return onActionError(actionQueue, node, error);
		}) : onActionSuccess(actionQueue, node, returnValue);
	}
	function onActionSuccess(actionQueue, actionNode, nextState) {
		actionNode.status = "fulfilled";
		actionNode.value = nextState;
		notifyActionListeners(actionNode);
		actionQueue.state = nextState;
		actionNode = actionQueue.pending;
		null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
	}
	function onActionError(actionQueue, actionNode, error) {
		var last = actionQueue.pending;
		actionQueue.pending = null;
		if (null !== last) {
			last = last.next;
			do
				actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
			while (actionNode !== last);
		}
		actionQueue.action = null;
	}
	function notifyActionListeners(actionNode) {
		actionNode = actionNode.listeners;
		for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
	}
	function actionStateReducer(oldState, newState) {
		return newState;
	}
	function mountActionState(action, initialStateProp) {
		if (isHydrating) {
			var ssrFormState = workInProgressRoot.formState;
			if (null !== ssrFormState) {
				a: {
					var JSCompiler_inline_result = currentlyRenderingFiber;
					if (isHydrating) {
						if (nextHydratableInstance) {
							b: {
								var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
								for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
									if (!inRootOrSingleton) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
									JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									if (null === JSCompiler_inline_result$jscomp$0) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
								}
								inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
								JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
							}
							if (JSCompiler_inline_result$jscomp$0) {
								nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
								JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
								break a;
							}
						}
						throwOnHydrationMismatch(JSCompiler_inline_result);
					}
					JSCompiler_inline_result = !1;
				}
				JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
			}
		}
		ssrFormState = mountWorkInProgressHook();
		ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
		JSCompiler_inline_result = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: actionStateReducer,
			lastRenderedState: initialStateProp
		};
		ssrFormState.queue = JSCompiler_inline_result;
		ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
		JSCompiler_inline_result.dispatch = ssrFormState;
		JSCompiler_inline_result = mountStateImpl(!1);
		inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
		JSCompiler_inline_result = mountWorkInProgressHook();
		JSCompiler_inline_result$jscomp$0 = {
			state: initialStateProp,
			dispatch: null,
			action,
			pending: null
		};
		JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
		ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
		JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
		JSCompiler_inline_result.memoizedState = action;
		return [
			initialStateProp,
			ssrFormState,
			!1
		];
	}
	function updateActionState(action) {
		return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
	}
	function updateActionStateImpl(stateHook, currentStateHook, action) {
		currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
		stateHook = updateReducer(basicStateReducer)[0];
		if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
			var state = useThenable(currentStateHook);
		} catch (x) {
			if (x === SuspenseException) throw SuspenseActionException;
			throw x;
		}
		else state = currentStateHook;
		currentStateHook = updateWorkInProgressHook();
		var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
		action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
		return [
			state,
			dispatch,
			stateHook
		];
	}
	function actionStateActionEffect(actionQueue, action) {
		actionQueue.action = action;
	}
	function rerenderActionState(action) {
		var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
		if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
		updateWorkInProgressHook();
		stateHook = stateHook.memoizedState;
		currentStateHook = updateWorkInProgressHook();
		var dispatch = currentStateHook.queue.dispatch;
		currentStateHook.memoizedState = action;
		return [
			stateHook,
			dispatch,
			!1
		];
	}
	function pushSimpleEffect(tag, inst, create, deps) {
		tag = {
			tag,
			create,
			deps,
			inst,
			next: null
		};
		inst = currentlyRenderingFiber.updateQueue;
		null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
		create = inst.lastEffect;
		null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
		return tag;
	}
	function updateRef() {
		return updateWorkInProgressHook().memoizedState;
	}
	function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = mountWorkInProgressHook();
		currentlyRenderingFiber.flags |= fiberFlags;
		hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
	}
	function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var inst = hook.memoizedState.inst;
		null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
	}
	function mountEffect(create, deps) {
		mountEffectImpl(8390656, 8, create, deps);
	}
	function updateEffect(create, deps) {
		updateEffectImpl(2048, 8, create, deps);
	}
	function useEffectEventImpl(payload) {
		currentlyRenderingFiber.flags |= 4;
		var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
		if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
		else {
			var events = componentUpdateQueue.events;
			null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
		}
	}
	function updateEvent(callback) {
		var ref = updateWorkInProgressHook().memoizedState;
		useEffectEventImpl({
			ref,
			nextImpl: callback
		});
		return function() {
			if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
			return ref.impl.apply(void 0, arguments);
		};
	}
	function updateInsertionEffect(create, deps) {
		return updateEffectImpl(4, 2, create, deps);
	}
	function updateLayoutEffect(create, deps) {
		return updateEffectImpl(4, 4, create, deps);
	}
	function imperativeHandleEffect(create, ref) {
		if ("function" === typeof ref) {
			create = create();
			var refCleanup = ref(create);
			return function() {
				"function" === typeof refCleanup ? refCleanup() : ref(null);
			};
		}
		if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
			ref.current = null;
		};
	}
	function updateImperativeHandle(ref, create, deps) {
		deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
		updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
	}
	function mountDebugValue() {}
	function updateCallback(callback, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		hook.memoizedState = [callback, deps];
		return callback;
	}
	function updateMemo(nextCreate, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		prevState = nextCreate();
		if (shouldDoubleInvokeUserFnsInHooksDEV) {
			setIsStrictModeForDevtools(!0);
			try {
				nextCreate();
			} finally {
				setIsStrictModeForDevtools(!1);
			}
		}
		hook.memoizedState = [prevState, deps];
		return prevState;
	}
	function mountDeferredValueImpl(hook, value, initialValue) {
		if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
		hook.memoizedState = initialValue;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return initialValue;
	}
	function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
		if (objectIs(value, prevValue)) return value;
		if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
		if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return prevValue;
	}
	function startTransition(fiber, queue, pendingState, finishedState, callback) {
		var previousPriority = ReactDOMSharedInternals.p;
		ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		dispatchOptimisticSetState(fiber, !1, queue, pendingState);
		try {
			var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
			else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
		} catch (error) {
			dispatchSetStateInternal(fiber, queue, {
				then: function() {},
				status: "rejected",
				reason: error
			}, requestUpdateLane());
		} finally {
			ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function noop() {}
	function startHostTransition(formFiber, pendingState, action, formData) {
		if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
		startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
			requestFormReset$1(formFiber);
			return action(formData);
		});
	}
	function ensureFormComponentIsStateful(formFiber) {
		var existingStateHook = formFiber.memoizedState;
		if (null !== existingStateHook) return existingStateHook;
		existingStateHook = {
			memoizedState: sharedNotPendingObject,
			baseState: sharedNotPendingObject,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: sharedNotPendingObject
			},
			next: null
		};
		var initialResetState = {};
		existingStateHook.next = {
			memoizedState: initialResetState,
			baseState: initialResetState,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialResetState
			},
			next: null
		};
		formFiber.memoizedState = existingStateHook;
		formFiber = formFiber.alternate;
		null !== formFiber && (formFiber.memoizedState = existingStateHook);
		return existingStateHook;
	}
	function requestFormReset$1(formFiber) {
		var stateHook = ensureFormComponentIsStateful(formFiber);
		null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
		dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
	}
	function useHostTransitionStatus() {
		return readContext(HostTransitionContext);
	}
	function updateId() {
		return updateWorkInProgressHook().memoizedState;
	}
	function updateRefresh() {
		return updateWorkInProgressHook().memoizedState;
	}
	function refreshCache(fiber) {
		for (var provider = fiber.return; null !== provider;) {
			switch (provider.tag) {
				case 24:
				case 3:
					var lane = requestUpdateLane();
					fiber = createUpdate(lane);
					var root$73 = enqueueUpdate(provider, fiber, lane);
					null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
					provider = { cache: createCache() };
					fiber.payload = provider;
					return;
			}
			provider = provider.return;
		}
	}
	function dispatchReducerAction(fiber, queue, action) {
		var lane = requestUpdateLane();
		action = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
	}
	function dispatchSetState(fiber, queue, action) {
		dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
	}
	function dispatchSetStateInternal(fiber, queue, action, lane) {
		var update = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
		else {
			var alternate = fiber.alternate;
			if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
				var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
				update.hasEagerState = !0;
				update.eagerState = eagerState;
				if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
			} catch (error) {}
			action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
			if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
		}
		return !1;
	}
	function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
		action = {
			lane: 2,
			revertLane: requestTransitionLane(),
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) {
			if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
		} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
	}
	function isRenderPhaseUpdate(fiber) {
		var alternate = fiber.alternate;
		return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
	}
	function enqueueRenderPhaseUpdate(queue, update) {
		didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
		var pending = queue.pending;
		null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
		queue.pending = update;
	}
	function entangleTransitionUpdate(root, queue, lane) {
		if (0 !== (lane & 4194048)) {
			var queueLanes = queue.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			queue.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	var ContextOnlyDispatcher = {
		readContext,
		use,
		useCallback: throwInvalidHookError,
		useContext: throwInvalidHookError,
		useEffect: throwInvalidHookError,
		useImperativeHandle: throwInvalidHookError,
		useLayoutEffect: throwInvalidHookError,
		useInsertionEffect: throwInvalidHookError,
		useMemo: throwInvalidHookError,
		useReducer: throwInvalidHookError,
		useRef: throwInvalidHookError,
		useState: throwInvalidHookError,
		useDebugValue: throwInvalidHookError,
		useDeferredValue: throwInvalidHookError,
		useTransition: throwInvalidHookError,
		useSyncExternalStore: throwInvalidHookError,
		useId: throwInvalidHookError,
		useHostTransitionStatus: throwInvalidHookError,
		useFormState: throwInvalidHookError,
		useActionState: throwInvalidHookError,
		useOptimistic: throwInvalidHookError,
		useMemoCache: throwInvalidHookError,
		useCacheRefresh: throwInvalidHookError,
		useEffectEvent: throwInvalidHookError
	}, HooksDispatcherOnMount = {
		readContext,
		use,
		useCallback: function(callback, deps) {
			mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
			return callback;
		},
		useContext: readContext,
		useEffect: mountEffect,
		useImperativeHandle: function(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		},
		useLayoutEffect: function(create, deps) {
			return mountEffectImpl(4194308, 4, create, deps);
		},
		useInsertionEffect: function(create, deps) {
			mountEffectImpl(4, 2, create, deps);
		},
		useMemo: function(nextCreate, deps) {
			var hook = mountWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var nextValue = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [nextValue, deps];
			return nextValue;
		},
		useReducer: function(reducer, initialArg, init) {
			var hook = mountWorkInProgressHook();
			if (void 0 !== init) {
				var initialState = init(initialArg);
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						init(initialArg);
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			} else initialState = initialArg;
			hook.memoizedState = hook.baseState = initialState;
			reducer = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: reducer,
				lastRenderedState: initialState
			};
			hook.queue = reducer;
			reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
			return [hook.memoizedState, reducer];
		},
		useRef: function(initialValue) {
			var hook = mountWorkInProgressHook();
			initialValue = { current: initialValue };
			return hook.memoizedState = initialValue;
		},
		useState: function(initialState) {
			initialState = mountStateImpl(initialState);
			var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
			queue.dispatch = dispatch;
			return [initialState.memoizedState, dispatch];
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
		},
		useTransition: function() {
			var stateHook = mountStateImpl(!1);
			stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
			mountWorkInProgressHook().memoizedState = stateHook;
			return [!1, stateHook];
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
			if (isHydrating) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else {
				getServerSnapshot = getSnapshot();
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			hook.memoizedState = getServerSnapshot;
			var inst = {
				value: getServerSnapshot,
				getSnapshot
			};
			hook.queue = inst;
			mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
			fiber.flags |= 2048;
			pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
			return getServerSnapshot;
		},
		useId: function() {
			var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
			if (isHydrating) {
				var JSCompiler_inline_result = treeContextOverflow;
				var idWithLeadingBit = treeContextId;
				JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
				identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
				JSCompiler_inline_result = localIdCounter++;
				0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
				identifierPrefix += "_";
			} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
			return hook.memoizedState = identifierPrefix;
		},
		useHostTransitionStatus,
		useFormState: mountActionState,
		useActionState: mountActionState,
		useOptimistic: function(passthrough) {
			var hook = mountWorkInProgressHook();
			hook.memoizedState = hook.baseState = passthrough;
			var queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			hook.queue = queue;
			hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
			queue.dispatch = hook;
			return [passthrough, hook];
		},
		useMemoCache,
		useCacheRefresh: function() {
			return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
		},
		useEffectEvent: function(callback) {
			var hook = mountWorkInProgressHook(), ref = { impl: callback };
			hook.memoizedState = ref;
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
	}, HooksDispatcherOnUpdate = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: updateReducer,
		useRef: updateRef,
		useState: function() {
			return updateReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: updateActionState,
		useActionState: updateActionState,
		useOptimistic: function(passthrough, reducer) {
			return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	}, HooksDispatcherOnRerender = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: rerenderReducer,
		useRef: updateRef,
		useState: function() {
			return rerenderReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			var hook = updateWorkInProgressHook();
			return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: rerenderActionState,
		useActionState: rerenderActionState,
		useOptimistic: function(passthrough, reducer) {
			var hook = updateWorkInProgressHook();
			if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
			hook.baseState = passthrough;
			return [passthrough, hook.queue.dispatch];
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
		ctor = workInProgress.memoizedState;
		getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
		getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
		workInProgress.memoizedState = getDerivedStateFromProps;
		0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueReplaceState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 1;
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueForceUpdate: function(inst, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 2;
			void 0 !== callback && null !== callback && (update.callback = callback);
			callback = enqueueUpdate(inst, update, lane);
			null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
		}
	};
	function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
		workInProgress = workInProgress.stateNode;
		return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
	}
	function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
		workInProgress = instance.state;
		"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
		"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
		instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
	}
	function resolveClassComponentProps(Component, baseProps) {
		var newProps = baseProps;
		if ("ref" in baseProps) {
			newProps = {};
			for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
		}
		if (Component = Component.defaultProps) {
			newProps === baseProps && (newProps = assign({}, newProps));
			for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
		}
		return newProps;
	}
	function defaultOnUncaughtError(error) {
		reportGlobalError(error);
	}
	function defaultOnCaughtError(error) {
		console.error(error);
	}
	function defaultOnRecoverableError(error) {
		reportGlobalError(error);
	}
	function logUncaughtError(root, errorInfo) {
		try {
			(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
		} catch (e$78) {
			setTimeout(function() {
				throw e$78;
			});
		}
	}
	function logCaughtError(root, boundary, errorInfo) {
		try {
			(0, root.onCaughtError)(errorInfo.value, {
				componentStack: errorInfo.stack,
				errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
			});
		} catch (e$79) {
			setTimeout(function() {
				throw e$79;
			});
		}
	}
	function createRootErrorUpdate(root, errorInfo, lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		lane.payload = { element: null };
		lane.callback = function() {
			logUncaughtError(root, errorInfo);
		};
		return lane;
	}
	function createClassErrorUpdate(lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		return lane;
	}
	function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
		var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
		if ("function" === typeof getDerivedStateFromError) {
			var error = errorInfo.value;
			update.payload = function() {
				return getDerivedStateFromError(error);
			};
			update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
			};
		}
		var inst = fiber.stateNode;
		null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
			logCaughtError(root, fiber, errorInfo);
			"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
			var stack = errorInfo.stack;
			this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
		});
	}
	function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
		sourceFiber.flags |= 32768;
		if (null !== value && "object" === typeof value && "function" === typeof value.then) {
			returnFiber = sourceFiber.alternate;
			null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
			sourceFiber = suspenseHandlerStackCursor.current;
			if (null !== sourceFiber) {
				switch (sourceFiber.tag) {
					case 31:
					case 13:
					case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
					case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([value])
					}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
				}
				throw Error(formatProdErrorMessage(435, sourceFiber.tag));
			}
			attachPingListener(root, value, rootRenderLanes);
			renderDidSuspendDelayIfPossible();
			return !1;
		}
		if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
		var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
		wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
		null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
		4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
		if (null === returnFiber) return !0;
		value = createCapturedValueAtFiber(value, sourceFiber);
		sourceFiber = returnFiber;
		do {
			switch (sourceFiber.tag) {
				case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
				case 1:
					returnFiber = sourceFiber.type;
					wrapperError = sourceFiber.stateNode;
					if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
					break;
				case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
			}
			sourceFiber = sourceFiber.return;
		} while (null !== sourceFiber);
		return !1;
	}
	var SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = !1;
	function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
		workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
	}
	function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
		Component = Component.render;
		var ref = workInProgress.ref;
		if ("ref" in nextProps) {
			var propsWithoutRef = {};
			for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
		} else propsWithoutRef = nextProps;
		prepareToReadContext(workInProgress);
		nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
		key = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && key && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null === current) {
			var type = Component.type;
			if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
			current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		type = current.child;
		if (!checkScheduledUpdateOrContext(current, renderLanes)) {
			var prevProps = type.memoizedProps;
			Component = Component.compare;
			Component = null !== Component ? Component : shallowEqual;
			if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		workInProgress.flags |= 1;
		current = createWorkInProgress(type, nextProps);
		current.ref = workInProgress.ref;
		current.return = workInProgress;
		return workInProgress.child = current;
	}
	function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null !== current) {
			var prevProps = current.memoizedProps;
			if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
			else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
	}
	function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
		var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
		null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		if ("hidden" === nextProps.mode) {
			if (0 !== (workInProgress.flags & 128)) {
				prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
				if (null !== current) {
					nextProps = workInProgress.child = current.child;
					for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
					nextProps = nextChildren & ~prevState;
				} else nextProps = 0, workInProgress.child = null;
				return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
			}
			if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
			else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
		} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	function bailoutOffscreenComponent(current, workInProgress) {
		null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		return workInProgress.sibling;
	}
	function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
		var JSCompiler_inline_result = peekCacheFromPool();
		JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
			parent: CacheContext._currentValue,
			pool: JSCompiler_inline_result
		};
		workInProgress.memoizedState = {
			baseLanes: nextBaseLanes,
			cachePool: JSCompiler_inline_result
		};
		null !== current && pushTransition(workInProgress, null);
		reuseHiddenContextOnStack();
		pushOffscreenSuspenseHandler(workInProgress);
		null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
		workInProgress.childLanes = remainingChildLanes;
		return null;
	}
	function mountActivityChildren(workInProgress, nextProps) {
		nextProps = mountWorkInProgressOffscreenFiber({
			mode: nextProps.mode,
			children: nextProps.children
		}, workInProgress.mode);
		nextProps.ref = workInProgress.ref;
		workInProgress.child = nextProps;
		nextProps.return = workInProgress;
		return nextProps;
	}
	function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
		current.flags |= 2;
		popSuspenseHandler(workInProgress);
		workInProgress.memoizedState = null;
		return current;
	}
	function updateActivityComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
		workInProgress.flags &= -129;
		if (null === current) {
			if (isHydrating) {
				if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, bailoutOffscreenComponent(null, current);
				pushDehydratedActivitySuspenseHandler(workInProgress);
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				workInProgress.lanes = 536870912;
				return null;
			}
			return mountActivityChildren(workInProgress, nextProps);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated = prevState.dehydrated;
			pushDehydratedActivitySuspenseHandler(workInProgress);
			if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
			else throw Error(formatProdErrorMessage(558));
			else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
				if (null === currentTreeHiddenStackCursor.current) {
					nextProps = workInProgressRoot;
					if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
					renderDidSuspendDelayIfPossible();
				}
				workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		current = createWorkInProgress(current.child, {
			mode: nextProps.mode,
			children: nextProps.children
		});
		current.ref = workInProgress.ref;
		workInProgress.child = current;
		current.return = workInProgress;
		return current;
	}
	function markRef(current, workInProgress) {
		var ref = workInProgress.ref;
		if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
		else {
			if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
			if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
		}
	}
	function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
		nextProps = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, Component, renderLanes);
		return workInProgress.child;
	}
	function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
		prepareToReadContext(workInProgress);
		workInProgress.updateQueue = null;
		nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
		finishRenderingHooks(current);
		Component = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && Component && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		if (null === workInProgress.stateNode) {
			var context = emptyContextObject, contextType = Component.contextType;
			"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
			context = new Component(nextProps, context);
			workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
			context.updater = classComponentUpdater;
			workInProgress.stateNode = context;
			context._reactInternals = workInProgress;
			context = workInProgress.stateNode;
			context.props = nextProps;
			context.state = workInProgress.memoizedState;
			context.refs = {};
			initializeUpdateQueue(workInProgress);
			contextType = Component.contextType;
			context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
			context.state = workInProgress.memoizedState;
			contextType = Component.getDerivedStateFromProps;
			"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
			"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
			"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
			nextProps = !0;
		} else if (null === current) {
			context = workInProgress.stateNode;
			var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
			context.props = oldProps;
			var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
			contextType = emptyContextObject;
			"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
			var getDerivedStateFromProps = Component.getDerivedStateFromProps;
			contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
			unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
			contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
			hasForceUpdate = !1;
			var oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			oldContext = workInProgress.memoizedState;
			unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
		} else {
			context = workInProgress.stateNode;
			cloneUpdateQueue(current, workInProgress);
			contextType = workInProgress.memoizedProps;
			contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
			context.props = contextType$jscomp$0;
			getDerivedStateFromProps = workInProgress.pendingProps;
			oldState = context.context;
			oldContext = Component.contextType;
			oldProps = emptyContextObject;
			"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
			unresolvedOldProps = Component.getDerivedStateFromProps;
			(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
			hasForceUpdate = !1;
			oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			var newState = workInProgress.memoizedState;
			contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
		}
		context = nextProps;
		markRef(current, workInProgress);
		nextProps = 0 !== (workInProgress.flags & 128);
		context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		return current;
	}
	function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
		resetHydrationState();
		workInProgress.flags |= 256;
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	var SUSPENDED_MARKER = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function mountSuspenseOffscreenState(renderLanes) {
		return {
			baseLanes: renderLanes,
			cachePool: getSuspendedCache()
		};
	}
	function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
		current = null !== current ? current.childLanes & ~renderLanes : 0;
		primaryTreeDidDefer && (current |= workInProgressDeferredLane);
		return current;
	}
	function updateSuspenseComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
		(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
		JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
		JSCompiler_temp = 0 !== (workInProgress.flags & 32);
		workInProgress.flags &= -33;
		if (null === current) {
			if (isHydrating) {
				showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
				return null;
			}
			didSuspend = nextProps.children;
			nextProps = nextProps.fallback;
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
				mode: "hidden",
				children: didSuspend
			}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			return mountSuspensePrimaryChildren(workInProgress, didSuspend);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated$96 = prevState.dehydrated;
			if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
		}
		if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
			mode: "hidden",
			children: nextProps.children
		}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
			parent: prevState,
			pool: prevState
		} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
			baseLanes: showFallback.baseLanes | renderLanes,
			cachePool: didSuspend
		}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
		pushPrimaryTreeSuspenseHandler(workInProgress);
		renderLanes = current.child;
		current = renderLanes.sibling;
		renderLanes = createWorkInProgress(renderLanes, {
			mode: "visible",
			children: nextProps.children
		});
		renderLanes.return = workInProgress;
		renderLanes.sibling = null;
		null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
		workInProgress.child = renderLanes;
		workInProgress.memoizedState = null;
		return renderLanes;
	}
	function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
		primaryChildren = mountWorkInProgressOffscreenFiber({
			mode: "visible",
			children: primaryChildren
		}, workInProgress.mode);
		primaryChildren.return = workInProgress;
		return workInProgress.child = primaryChildren;
	}
	function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
		offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
		offscreenProps.lanes = 0;
		return offscreenProps;
	}
	function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
		current.flags |= 2;
		workInProgress.memoizedState = null;
		return current;
	}
	function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
		if (didSuspend) {
			if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
			reuseSuspenseHandlerOnStack();
			suspenseInstance = nextProps.fallback;
			suspenseState = workInProgress.mode;
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: nextProps.children
			}, suspenseState);
			suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
			suspenseInstance.flags |= 2;
			nextProps.return = workInProgress;
			suspenseInstance.return = workInProgress;
			nextProps.sibling = suspenseInstance;
			workInProgress.child = nextProps;
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			nextProps = workInProgress.child;
			nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
			nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
			workInProgress.memoizedState = SUSPENDED_MARKER;
			return bailoutOffscreenComponent(null, nextProps);
		}
		pushPrimaryTreeSuspenseHandler(workInProgress);
		if (isSuspenseInstanceFallback(suspenseInstance)) {
			didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
			if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
			didPrimaryChildrenDefer = digest;
			"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
				value: nextProps,
				source: null,
				stack: null
			}));
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
		didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
		if (didReceiveUpdate || didPrimaryChildrenDefer) {
			if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			didPrimaryChildrenDefer = workInProgressRoot;
			if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
			isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
		current = suspenseState.treeContext;
		nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
		hydrationParentFiber = workInProgress;
		isHydrating = !0;
		hydrationErrors = null;
		rootOrSingletonContext = !1;
		null !== current && restoreSuspendedTreeContext(workInProgress, current);
		workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
		workInProgress.flags |= 0x8001000;
		return workInProgress;
	}
	function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
		fiber.lanes |= renderLanes;
		var alternate = fiber.alternate;
		null !== alternate && (alternate.lanes |= renderLanes);
		scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
	}
	function findLastContentRow(firstChild) {
		for (var lastContentRow = null; null !== firstChild;) {
			var currentRow = firstChild.alternate;
			null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
			firstChild = firstChild.sibling;
		}
		return lastContentRow;
	}
	function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
		var renderState = workInProgress.memoizedState;
		null === renderState ? workInProgress.memoizedState = {
			isBackwards,
			rendering: null,
			renderingStartTime: 0,
			last: lastContentRow,
			tail,
			tailMode,
			treeForkCount
		} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
	}
	function reverseChildren(fiber) {
		var row = fiber.child;
		for (fiber.child = null; null !== row;) {
			var nextRow = row.sibling;
			row.sibling = fiber.child;
			fiber.child = row;
			row = nextRow;
		}
	}
	function updateSuspenseListComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
		nextProps = nextProps.children;
		var suspenseContext = suspenseStackCursor.current;
		if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
		var shouldForceFallback = 0 !== (suspenseContext & 2);
		shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
		pushSuspenseListContext(workInProgress, suspenseContext);
		"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
		nextProps = isHydrating ? treeForkCount : 0;
		if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
			if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (null !== current.child) {
				current.child.return = current;
				current = current.child;
				continue;
			}
			if (current === workInProgress) break a;
			for (; null === current.sibling;) {
				if (null === current.return || current.return === workInProgress) break a;
				current = current.return;
			}
			current.sibling.return = current.return;
			current = current.sibling;
		}
		switch (revealOrder) {
			case "backwards":
				renderLanes = findLastContentRow(workInProgress.child);
				null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
				initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
				break;
			case "unstable_legacy-backwards":
				renderLanes = null;
				revealOrder = workInProgress.child;
				for (workInProgress.child = null; null !== revealOrder;) {
					current = revealOrder.alternate;
					if (null !== current && null === findFirstSuspended(current)) {
						workInProgress.child = revealOrder;
						break;
					}
					current = revealOrder.sibling;
					revealOrder.sibling = renderLanes;
					renderLanes = revealOrder;
					revealOrder = current;
				}
				initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
				break;
			case "together":
				initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
				break;
			case "independent":
				workInProgress.memoizedState = null;
				break;
			default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
		}
		return workInProgress.child;
	}
	function updateContextProvider(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		pushProvider(workInProgress, workInProgress.type, newProps.value);
		reconcileChildren(current, workInProgress, newProps.children, renderLanes);
		return workInProgress.child;
	}
	function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
		null !== current && (workInProgress.dependencies = current.dependencies);
		workInProgressRootSkippedLanes |= workInProgress.lanes;
		if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
			if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
		} else return null;
		if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
		if (null !== workInProgress.child) {
			current = workInProgress.child;
			renderLanes = createWorkInProgress(current, current.pendingProps);
			workInProgress.child = renderLanes;
			for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
			renderLanes.sibling = null;
		}
		return workInProgress.child;
	}
	function checkScheduledUpdateOrContext(current, renderLanes) {
		if (0 !== (current.lanes & renderLanes)) return !0;
		current = current.dependencies;
		return null !== current && checkIfContextChanged(current) ? !0 : !1;
	}
	function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
		switch (workInProgress.tag) {
			case 3:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
				resetHydrationState();
				break;
			case 27:
			case 5:
				pushHostContext(workInProgress);
				break;
			case 4:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				break;
			case 10:
				pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
				break;
			case 31:
				if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
				break;
			case 13:
				var state$108 = workInProgress.memoizedState;
				if (null !== state$108) {
					if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
					state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
					var primaryChildLanes = workInProgress.child.childLanes;
					if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
					pushPrimaryTreeSuspenseHandler(workInProgress);
					current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
					return null !== current ? current.sibling : null;
				}
				pushPrimaryTreeSuspenseHandler(workInProgress);
				break;
			case 19:
				if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
				primaryChildLanes = 0 !== (current.flags & 128);
				state$108 = 0 !== (renderLanes & workInProgress.childLanes);
				state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
				if (primaryChildLanes) {
					if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					workInProgress.flags |= 128;
				}
				primaryChildLanes = workInProgress.memoizedState;
				null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
				pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
				if (state$108) break;
				else return null;
			case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
		}
		return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
	}
	function beginWork(current, workInProgress, renderLanes) {
		if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
		else {
			if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
			didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
		}
		else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
		workInProgress.lanes = 0;
		switch (workInProgress.tag) {
			case 16:
				a: {
					var props = workInProgress.pendingProps;
					current = resolveLazy(workInProgress.elementType);
					workInProgress.type = current;
					if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
					else {
						if (void 0 !== current && null !== current) {
							var $$typeof = current.$$typeof;
							if ($$typeof === REACT_FORWARD_REF_TYPE) {
								workInProgress.tag = 11;
								workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_MEMO_TYPE) {
								workInProgress.tag = 14;
								workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_CONTEXT_TYPE) {
								workInProgress.tag = 10;
								workInProgress.type = current;
								workInProgress = updateContextProvider(null, workInProgress, renderLanes);
								break a;
							}
						}
						workInProgress = getComponentNameFromType(current) || current;
						throw Error(formatProdErrorMessage(306, workInProgress, ""));
					}
				}
				return workInProgress;
			case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
			case 3:
				a: {
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					if (null === current) throw Error(formatProdErrorMessage(387));
					props = workInProgress.pendingProps;
					var prevState = workInProgress.memoizedState;
					$$typeof = prevState.element;
					cloneUpdateQueue(current, workInProgress);
					processUpdateQueue(workInProgress, props, null, renderLanes);
					var nextState = workInProgress.memoizedState;
					props = nextState.cache;
					pushProvider(workInProgress, CacheContext, props);
					props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
					suspendIfUpdateReadFromEntangledAsyncAction();
					props = nextState.element;
					if (prevState.isDehydrated) if (prevState = {
						element: props,
						isDehydrated: !1,
						cache: nextState.cache
					}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else if (props !== $$typeof) {
						$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
						queueHydrationError($$typeof);
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else {
						current = workInProgress.stateNode.containerInfo;
						switch (current.nodeType) {
							case 9:
								current = current.body;
								break;
							default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
						}
						nextHydratableInstance = getNextHydratable(current.firstChild);
						hydrationParentFiber = workInProgress;
						isHydrating = !0;
						hydrationErrors = null;
						rootOrSingletonContext = !0;
						renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
						for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
					}
					else {
						resetHydrationState();
						if (props === $$typeof) {
							workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
							break a;
						}
						reconcileChildren(current, workInProgress, props, renderLanes);
					}
					workInProgress = workInProgress.child;
				}
				return workInProgress;
			case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
			case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
			case 5:
				if (null === current && isHydrating) {
					if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
					$$typeof || throwOnHydrationMismatch(workInProgress);
				}
				pushHostContext(workInProgress);
				$$typeof = workInProgress.type;
				prevState = workInProgress.pendingProps;
				nextState = null !== current ? current.memoizedProps : null;
				props = prevState.children;
				shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
				null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
				markRef(current, workInProgress);
				reconcileChildren(current, workInProgress, props, renderLanes);
				return workInProgress.child;
			case 6:
				if (null === current && isHydrating) {
					if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
					current || throwOnHydrationMismatch(workInProgress);
				}
				return null;
			case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
			case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 10: return updateContextProvider(current, workInProgress, renderLanes);
			case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
			case 31: return updateActivityComponent(current, workInProgress, renderLanes);
			case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
				parent: props,
				cache: $$typeof
			}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
				parent: props,
				cache: props
			}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
			case 29: throw workInProgress.pendingProps;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function markUpdate(workInProgress) {
		workInProgress.flags |= 4;
	}
	function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
		var JSCompiler_temp;
		if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
		if (JSCompiler_temp) {
			if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
			else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		} else workInProgress.flags &= -16777217;
	}
	function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
		if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
		else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
		else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
	}
	function scheduleRetryEffect(workInProgress, retryQueue) {
		null !== retryQueue && (workInProgress.flags |= 4);
		workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
	}
	function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
		if (!isHydrating) switch (renderState.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
				null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
				break;
			default:
				hasRenderedATailFallback = renderState.tail;
				for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
				null === tailNode ? renderState.tail = null : tailNode.sibling = null;
		}
	}
	function bubbleProperties(completedWork) {
		var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
		if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
		else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
		completedWork.subtreeFlags |= subtreeFlags;
		completedWork.childLanes = newChildLanes;
		return didBailout;
	}
	function completeWork(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return bubbleProperties(workInProgress), null;
			case 1: return bubbleProperties(workInProgress), null;
			case 3:
				renderLanes = workInProgress.stateNode;
				newProps = null;
				null !== current && (newProps = current.memoizedState.cache);
				workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
				popProvider(CacheContext);
				popHostContainer();
				renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
				if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
				bubbleProperties(workInProgress);
				return null;
			case 26:
				var type = workInProgress.type, nextResource = workInProgress.memoizedState;
				null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
				return null;
			case 27:
				popHostContext(workInProgress);
				renderLanes = rootInstanceStackCursor.current;
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					current = contextStackCursor.current;
					popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				return null;
			case 5:
				popHostContext(workInProgress);
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					nextResource = contextStackCursor.current;
					if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
					else {
						var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
						switch (nextResource) {
							case 1:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
								break;
							case 2:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
								break;
							default: switch (type) {
								case "svg":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case "math":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								case "script":
									nextResource = ownerDocument.createElement("div");
									nextResource.innerHTML = "<script><\/script>";
									nextResource = nextResource.removeChild(nextResource.firstChild);
									break;
								case "select":
									nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
									newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
									break;
								default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
							}
						}
						nextResource[internalInstanceKey] = workInProgress;
						nextResource[internalPropsKey] = newProps;
						a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
							if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
							else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
								ownerDocument.child.return = ownerDocument;
								ownerDocument = ownerDocument.child;
								continue;
							}
							if (ownerDocument === workInProgress) break a;
							for (; null === ownerDocument.sibling;) {
								if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
								ownerDocument = ownerDocument.return;
							}
							ownerDocument.sibling.return = ownerDocument.return;
							ownerDocument = ownerDocument.sibling;
						}
						workInProgress.stateNode = nextResource;
						a: switch (setInitialProperties(nextResource, type, newProps), type) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								newProps = !!newProps.autoFocus;
								break a;
							case "img":
								newProps = !0;
								break a;
							default: newProps = !1;
						}
						newProps && markUpdate(workInProgress);
					}
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
				return null;
			case 6:
				if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
					current = rootInstanceStackCursor.current;
					if (popHydrationState(workInProgress)) {
						current = workInProgress.stateNode;
						renderLanes = workInProgress.memoizedProps;
						newProps = null;
						type = hydrationParentFiber;
						if (null !== type) switch (type.tag) {
							case 27:
							case 5: newProps = type.memoizedProps;
						}
						current[internalInstanceKey] = workInProgress;
						current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
						current || throwOnHydrationMismatch(workInProgress, !0);
					} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 31:
				renderLanes = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState) {
					newProps = popHydrationState(workInProgress);
					if (null !== renderLanes) {
						if (null === current) {
							if (!newProps) throw Error(formatProdErrorMessage(318));
							current = workInProgress.memoizedState;
							current = null !== current ? current.dehydrated : null;
							if (!current) throw Error(formatProdErrorMessage(557));
							current[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						current = !1;
					} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
					if (!current) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
					if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
				}
				bubbleProperties(workInProgress);
				return null;
			case 13:
				newProps = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
					type = popHydrationState(workInProgress);
					if (null !== newProps && null !== newProps.dehydrated) {
						if (null === current) {
							if (!type) throw Error(formatProdErrorMessage(318));
							type = workInProgress.memoizedState;
							type = null !== type ? type.dehydrated : null;
							if (!type) throw Error(formatProdErrorMessage(317));
							type[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						type = !1;
					} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
					if (!type) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
				}
				popSuspenseHandler(workInProgress);
				if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
				renderLanes = null !== newProps;
				current = null !== current && null !== current.memoizedState;
				renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
				renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
				scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
				bubbleProperties(workInProgress);
				return null;
			case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
			case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
			case 19:
				popSuspenseListContext(workInProgress);
				newProps = workInProgress.memoizedState;
				if (null === newProps) return bubbleProperties(workInProgress), null;
				type = 0 !== (workInProgress.flags & 128);
				nextResource = newProps.rendering;
				if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
				else {
					if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
						nextResource = findFirstSuspended(current);
						if (null !== nextResource) {
							workInProgress.flags |= 128;
							cutOffTailIfNeeded(newProps, !1);
							current = nextResource.updateQueue;
							workInProgress.updateQueue = current;
							scheduleRetryEffect(workInProgress, current);
							workInProgress.subtreeFlags = 0;
							current = renderLanes;
							for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
							pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
							isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
							return workInProgress.child;
						}
						current = current.sibling;
					}
					null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
				}
				else {
					if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
						if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
					} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
				}
				if (null !== newProps.tail) {
					current = newProps.tail;
					a: {
						for (renderLanes = current; null !== renderLanes;) {
							if (null !== renderLanes.alternate) {
								renderLanes = !1;
								break a;
							}
							renderLanes = renderLanes.sibling;
						}
						renderLanes = !0;
					}
					newProps.rendering = current;
					newProps.tail = current.sibling;
					newProps.renderingStartTime = now();
					current.sibling = null;
					nextResource = suspenseStackCursor.current;
					nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
					"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
					isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
					return current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
			case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
			case 25: return null;
			case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function unwindWork(current, workInProgress) {
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 26:
			case 27:
			case 5: return popHostContext(workInProgress), null;
			case 31:
				if (null !== workInProgress.memoizedState) {
					popSuspenseHandler(workInProgress);
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 13:
				popSuspenseHandler(workInProgress);
				current = workInProgress.memoizedState;
				if (null !== current && null !== current.dehydrated) {
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
			case 4: return popHostContainer(), null;
			case 10: return popProvider(workInProgress.type), null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 24: return popProvider(CacheContext), null;
			case 25: return null;
			default: return null;
		}
	}
	function unwindInterruptedWork(current, interruptedWork) {
		popTreeContext(interruptedWork);
		switch (interruptedWork.tag) {
			case 3:
				popProvider(CacheContext);
				popHostContainer();
				break;
			case 26:
			case 27:
			case 5:
				popHostContext(interruptedWork);
				break;
			case 4:
				popHostContainer();
				break;
			case 31:
				null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
				break;
			case 13:
				popSuspenseHandler(interruptedWork);
				break;
			case 19:
				popSuspenseListContext(interruptedWork);
				break;
			case 10:
				popProvider(interruptedWork.type);
				break;
			case 22:
			case 23:
				popSuspenseHandler(interruptedWork);
				popHiddenContext();
				null !== current && pop(resumedCache);
				break;
			case 24: popProvider(CacheContext);
		}
	}
	function commitHookEffectListMount(flags, finishedWork) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						lastEffect = void 0;
						var create = updateQueue.create, inst = updateQueue.inst;
						lastEffect = create();
						inst.destroy = lastEffect;
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						var inst = updateQueue.inst, destroy = inst.destroy;
						if (void 0 !== destroy) {
							inst.destroy = void 0;
							lastEffect = finishedWork;
							var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
							try {
								destroy_();
							} catch (error) {
								captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
							}
						}
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitClassCallbacks(finishedWork) {
		var updateQueue = finishedWork.updateQueue;
		if (null !== updateQueue) {
			var instance = finishedWork.stateNode;
			try {
				commitCallbacks(updateQueue, instance);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
		instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
		instance.state = current.memoizedState;
		try {
			instance.componentWillUnmount();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyAttachRef(current, nearestMountedAncestor) {
		try {
			var ref = current.ref;
			if (null !== ref) {
				switch (current.tag) {
					case 26:
					case 27:
					case 5:
						var instanceToUse = current.stateNode;
						break;
					case 30:
						var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
						if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
						instanceToUse = instance.ref;
						break;
					case 7:
						if (null === current.stateNode) {
							var fragmentInstance = new FragmentInstance(current);
							traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
							current.stateNode = fragmentInstance;
						}
						instanceToUse = current.stateNode;
						break;
					default: instanceToUse = current.stateNode;
				}
				"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
			}
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyDetachRef(current, nearestMountedAncestor) {
		var ref = current.ref, refCleanup = current.refCleanup;
		if (null !== ref) if ("function" === typeof refCleanup) try {
			refCleanup();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		} finally {
			current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
		}
		else if ("function" === typeof ref) try {
			ref(null);
		} catch (error$148) {
			captureCommitPhaseError(current, nearestMountedAncestor, error$148);
		}
		else ref.current = null;
	}
	function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
		if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
	}
	function commitFragmentInstanceInsertionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function commitFragmentInstanceDeletionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function isFragmentInstanceHostBoundary(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
	}
	function isFragmentInstanceParent(fiber) {
		return fiber && 7 === fiber.tag && null !== fiber.stateNode;
	}
	function commitHostMount(finishedWork) {
		var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
		try {
			a: switch (type) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					props.autoFocus && instance.focus();
					break a;
				case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHostUpdate(finishedWork, newProps, oldProps) {
		try {
			var domElement = finishedWork.stateNode;
			updateProperties(domElement, finishedWork.type, oldProps, newProps);
			domElement[internalPropsKey] = newProps;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function isHostParent(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
	}
	function getHostSibling(fiber) {
		a: for (;;) {
			for (; null === fiber.sibling;) {
				if (null === fiber.return || isHostParent(fiber.return)) return null;
				fiber = fiber.return;
			}
			fiber.sibling.return = fiber.return;
			for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
				if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
				if (fiber.flags & 2) continue a;
				if (null === fiber.child || 4 === fiber.tag) continue a;
				else fiber.child.return = fiber, fiber = fiber.child;
			}
			if (!(fiber.flags & 2)) return fiber.stateNode;
		}
	}
	function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function commitHostSingletonAcquisition(finishedWork) {
		var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
		try {
			for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
			setInitialProperties(singleton, type, props);
			singleton[internalInstanceKey] = finishedWork;
			singleton[internalPropsKey] = props;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	var shouldStartViewTransition = !1, appearingViewTransitions = null;
	function trackEnterViewTransitions(placement) {
		if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
	}
	var viewTransitionCancelableChildren = null;
	function pushViewTransitionCancelableScope() {
		var prevChildren = viewTransitionCancelableChildren;
		viewTransitionCancelableChildren = null;
		return prevChildren;
	}
	var viewTransitionHostInstanceIdx = 0;
	function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		viewTransitionHostInstanceIdx = 0;
		return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
	}
	function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== collectMeasurements) {
					var measurement = measureInstance(instance);
					collectMeasurements.push(measurement);
					measurement.view && (inViewport = !0);
				} else inViewport || measureInstance(instance).view && (inViewport = !0);
				shouldStartViewTransition = !0;
				applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
		for (; null !== child;) {
			if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
			else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
			child = child.sibling;
		}
	}
	function commitAppearingPairViewTransitions(placement) {
		if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
			if (22 !== placement.tag || null === placement.memoizedState) {
				if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
					var props = placement.memoizedProps;
					if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
					var name = props.name;
					props = getViewTransitionClassName(props.default, props.share);
					"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
				}
			}
			placement = placement.sibling;
		}
	}
	function commitEnterViewTransitions(placement, gesture) {
		if (30 === placement.tag) {
			var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
			"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
		} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
		else commitAppearingPairViewTransitions(placement);
	}
	function commitDeletedPairViewTransitions(deletion) {
		if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
			var pairs = appearingViewTransitions;
			if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
				if (22 !== deletion.tag || null === deletion.memoizedState) {
					if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
						var props = deletion.memoizedProps, name = props.name;
						if (null != name && "auto" !== name) {
							var pair = pairs.get(name);
							if (void 0 !== pair) {
								var className = getViewTransitionClassName(props.default, props.share);
								"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
								pairs.delete(name);
								if (0 === pairs.size) break;
							}
						}
					}
					commitDeletedPairViewTransitions(deletion);
				}
				deletion = deletion.sibling;
			}
		}
	}
	function commitExitViewTransitions(deletion) {
		if (30 === deletion.tag) {
			var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
			"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
			null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
		else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
	}
	function commitNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
				props = getViewTransitionClassName(props.default, props.update);
				changedParent.flags &= -5;
				"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
			} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
			changedParent = changedParent.sibling;
		}
	}
	function restorePairedViewTransitions(parent) {
		if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
			if (22 !== parent.tag || null === parent.memoizedState) {
				if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
					var instance = parent.stateNode;
					null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
				}
				restorePairedViewTransitions(parent);
			}
			parent = parent.sibling;
		}
	}
	function restoreEnterOrExitViewTransitions(fiber) {
		if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
		else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
		else restorePairedViewTransitions(fiber);
	}
	function restoreNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
	}
	function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
					var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
					if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
					var JSCompiler_temp;
					if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
					else {
						JSCompiler_temp = previousMeasurement.rect;
						var newRect = nextMeasurement.rect;
						JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
					}
					JSCompiler_temp && (parentViewTransition.flags |= 4);
					nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
					nextMeasurement && (parentViewTransition.flags |= 32);
				} else parentViewTransition.flags |= 32;
				0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
				inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function measureNestedViewTransitions(changedParent, gesture) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
				if (gesture) {
					state = state.clones;
					var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
				} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
				state = changedParent;
				var child = changedParent.child;
				viewTransitionHostInstanceIdx = 0;
				name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
				0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
			} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
			changedParent = changedParent.sibling;
		}
	}
	var offscreenSubtreeIsHidden = !1, offscreenSubtreeWasHidden = !1, offscreenDirectParentIsHidden = !1, needsFormReset = !1, PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set, nextEffect = null, viewTransitionContextChanged = !1, inUpdateViewTransition = !1, rootViewTransitionAffected = !1, rootViewTransitionNameCanceled = !1;
	function commitBeforeMutationEffects(root, firstChild, committedLanes) {
		root = root.containerInfo;
		eventsEnabled = _enabled;
		root = getActiveElementDeep(root);
		if (hasSelectionCapabilities(root)) {
			if ("selectionStart" in root) var JSCompiler_temp = {
				start: root.selectionStart,
				end: root.selectionEnd
			};
			else a: {
				JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
				var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
				if (selection && 0 !== selection.rangeCount) {
					JSCompiler_temp = selection.anchorNode;
					var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
					selection = selection.focusOffset;
					try {
						JSCompiler_temp.nodeType, focusNode.nodeType;
					} catch (e$21) {
						JSCompiler_temp = null;
						break a;
					}
					var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
					b: for (;;) {
						for (var next;;) {
							node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
							node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
							3 === node.nodeType && (length += node.nodeValue.length);
							if (null === (next = node.firstChild)) break;
							parentNode = node;
							node = next;
						}
						for (;;) {
							if (node === root) break b;
							parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
							parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
							if (null !== (next = node.nextSibling)) break;
							node = parentNode;
							parentNode = node.parentNode;
						}
						node = next;
					}
					JSCompiler_temp = -1 === start || -1 === end ? null : {
						start,
						end
					};
				} else JSCompiler_temp = null;
			}
			JSCompiler_temp = JSCompiler_temp || {
				start: 0,
				end: 0
			};
		} else JSCompiler_temp = null;
		selectionInformation = {
			focusedElem: root,
			selectionRange: JSCompiler_temp
		};
		_enabled = !1;
		committedLanes = (committedLanes & 335544064) === committedLanes;
		nextEffect = firstChild;
		for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
			root = nextEffect;
			if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
			if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
			else {
				if (22 === root.tag) {
					if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
						null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
						committedLanes && trackEnterViewTransitions(root);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					}
				}
				JSCompiler_temp = root.child;
				0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
			}
		}
		appearingViewTransitions = null;
	}
	function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (0 !== (flags & 1024) && null !== current) {
						isViewTransitionEligible = void 0;
						flags = current.memoizedProps;
						current = current.memoizedState;
						var instance = fiber.stateNode;
						try {
							var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
							isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
							instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
						} catch (error) {
							captureCommitPhaseError(fiber, fiber.return, error);
						}
					}
					break;
				case 3:
					if (0 !== (flags & 1024)) {
						if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
						else if (1 === isViewTransitionEligible) switch (current.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								clearContainerSparingly(current);
								break;
							default: current.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
					break;
				default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
			}
			current = fiber.sibling;
			if (null !== current) {
				current.return = fiber.return;
				nextEffect = current;
				break;
			}
			nextEffect = fiber.return;
		}
	}
	function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitHookEffectListMount(5, finishedWork);
				break;
			case 1:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
					finishedRoot.componentDidMount();
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				else {
					var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
					current = current.memoizedState;
					try {
						finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
					} catch (error$146) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
					}
				}
				flags & 64 && commitClassCallbacks(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
					current = null;
					if (null !== finishedWork.child) switch (finishedWork.child.tag) {
						case 27:
						case 5:
							current = finishedWork.child.stateNode;
							break;
						case 1: current = finishedWork.child.stateNode;
					}
					try {
						commitCallbacks(finishedRoot, current);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
			case 26:
			case 5:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				null === current && flags & 4 && commitHostMount(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 12:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				break;
			case 31:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
				break;
			case 13:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
				flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
				break;
			case 22:
				flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
				if (!flags) {
					var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
					current = offscreenSubtreeIsHidden;
					prevProps = offscreenSubtreeWasHidden;
					offscreenSubtreeIsHidden = flags;
					(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					offscreenSubtreeIsHidden = current;
					offscreenSubtreeWasHidden = prevProps;
				}
				break;
			case 30:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
			default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
		}
	}
	function hideOrUnhideAllChildren(parentFiber, isHidden) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
	}
	function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
		switch (fiber.tag) {
			case 5:
			case 26:
				try {
					var instance = fiber.stateNode;
					if (isHidden) {
						var style = instance.style;
						"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
					} else {
						var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
						instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
					}
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				hideOrUnhideNearestPortals(fiber, isHidden);
				break;
			case 6:
				try {
					fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 18:
				try {
					var instance$jscomp$1 = fiber.stateNode;
					isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 22:
			case 23:
				null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
				break;
			default: hideOrUnhideAllChildren(fiber, isHidden);
		}
	}
	function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
		if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			a: {
				var fiber = parentFiber, isHidden = isHidden$jscomp$0;
				switch (fiber.tag) {
					case 4:
						hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
						break a;
					case 22:
						null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
						break a;
					default: hideOrUnhideNearestPortals(fiber, isHidden);
				}
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function detachFiberAfterEffects(fiber) {
		var alternate = fiber.alternate;
		null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
		fiber.child = null;
		fiber.deletions = null;
		fiber.sibling = null;
		5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
		fiber.stateNode = null;
		fiber.return = null;
		fiber.dependencies = null;
		fiber.memoizedProps = null;
		fiber.memoizedState = null;
		fiber.pendingProps = null;
		fiber.stateNode = null;
		fiber.updateQueue = null;
	}
	var hostParent = null, hostParentIsContainer = !1;
	function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
		for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
	}
	function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
		if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
			injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
		} catch (err) {}
		switch (deletedFiber.tag) {
			case 26:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
				break;
			case 27:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				commitFragmentInstanceDeletionEffects(deletedFiber);
				var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
				isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
			case 6:
				6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = null;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				if (null !== hostParent) if (hostParentIsContainer) try {
					(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				else try {
					hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				break;
			case 18:
				null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
				break;
			case 4:
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = deletedFiber.stateNode.containerInfo;
				hostParentIsContainer = !0;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
				offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 1:
				offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 21:
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 22:
				offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				offscreenSubtreeWasHidden = prevHostParent;
				break;
			case 30:
				safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 7:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
		}
	}
	function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
			finishedRoot = finishedRoot.dehydrated;
			try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
			retryIfBlockedOn(finishedRoot);
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function getRetryCache(finishedWork) {
		switch (finishedWork.tag) {
			case 31:
			case 13:
			case 19:
				var retryCache = finishedWork.stateNode;
				null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
				return retryCache;
			case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
			default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
		}
	}
	function attachSuspenseRetryListeners(finishedWork, wakeables) {
		var retryCache = getRetryCache(finishedWork);
		wakeables.forEach(function(wakeable) {
			if (!retryCache.has(wakeable)) {
				retryCache.add(wakeable);
				var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
				wakeable.then(retry, retry);
			}
		});
	}
	function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
		var deletions = parentFiber.deletions;
		if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
			var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
			a: for (; null !== parent;) {
				switch (parent.tag) {
					case 27:
						if (isSingletonScope(parent.type)) {
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						}
						break;
					case 5:
						hostParent = parent.stateNode;
						hostParentIsContainer = !1;
						break a;
					case 3:
					case 4:
						hostParent = parent.stateNode.containerInfo;
						hostParentIsContainer = !0;
						break a;
				}
				parent = parent.return;
			}
			if (null === hostParent) throw Error(formatProdErrorMessage(160));
			commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
			hostParent = null;
			hostParentIsContainer = !1;
			root = childToDelete.alternate;
			null !== root && (root.return = null);
			childToDelete.return = null;
		}
		if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
	}
	var currentHoistableRoot = null;
	function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
		var current = finishedWork.alternate, flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
					var _eventPayloads$ii2 = current[ii];
					_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
				}
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
				break;
			case 1:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
				break;
			case 26:
				ii = currentHoistableRoot;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
				else {
					a: {
						root = finishedWork.type;
						lanes = finishedWork.memoizedProps;
						flags = ii.ownerDocument || ii;
						b: switch (root) {
							case "title":
								current = flags.getElementsByTagName("title")[0];
								if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
								setInitialProperties(current, root, lanes);
								current[internalInstanceKey] = finishedWork;
								markNodeAsHoistable(current);
								root = current;
								break a;
							case "link":
								if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							case "meta":
								if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							default: throw Error(formatProdErrorMessage(468, root));
						}
						current[internalInstanceKey] = finishedWork;
						markNodeAsHoistable(current);
						root = current;
					}
					finishedWork.stateNode = root;
				}
				else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
				else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
				else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 27:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 5:
				ii = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = !1;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenDirectParentIsHidden = ii;
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (finishedWork.flags & 32) {
					root = finishedWork.stateNode;
					try {
						setTextContent(root, ""), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
				flags & 1024 && (needsFormReset = !0);
				break;
			case 6:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				if (flags & 4) {
					if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
					root = finishedWork.memoizedProps;
					lanes = finishedWork.stateNode;
					try {
						lanes.nodeValue = root, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 3:
				viewTransitionMutationContext = !1;
				tagCaches = null;
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(root.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				currentHoistableRoot = ii;
				commitReconciliationEffects(finishedWork);
				if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
					retryIfBlockedOn(root.containerInfo);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
				viewTransitionMutationContext = !1;
				break;
			case 4:
				flags = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
				current = pushMutationContext();
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				currentHoistableRoot = ii;
				viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
				viewTransitionMutationContext = current;
				offscreenDirectParentIsHidden = flags;
				break;
			case 12:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				break;
			case 31:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 13:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 22:
				ii = null !== finishedWork.memoizedState;
				_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
				var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
				commitReconciliationEffects(finishedWork);
				flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
				break;
			case 19:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 30:
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags = pushMutationContext();
				ii = inUpdateViewTransition;
				_eventPayloads$ii2 = (lanes & 335544064) === lanes;
				prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
				inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
				inUpdateViewTransition = ii;
				viewTransitionMutationContext = flags;
				break;
			case 21: break;
			case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
			default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
		}
	}
	function commitReconciliationEffects(finishedWork) {
		var flags = finishedWork.flags;
		if (flags & 2) {
			try {
				for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
					if (isHostParent(parentFiber)) {
						hostParentFiber = parentFiber;
						break;
					}
					parentFiber = parentFiber.return;
				}
				parentFiber = null;
				for (var parent = finishedWork.return; null !== parent;) {
					if (isFragmentInstanceParent(parent)) {
						var fragmentInstance = parent.stateNode;
						null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
					}
					if (isFragmentInstanceHostBoundary(parent)) break;
					parent = parent.return;
				}
				var JSCompiler_inline_result = parentFiber;
				if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
				switch (hostParentFiber.tag) {
					case 27:
						var parent$jscomp$0 = hostParentFiber.stateNode;
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
						break;
					case 5:
						var parent$149 = hostParentFiber.stateNode;
						hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
						break;
					case 3:
					case 4:
						var parent$151 = hostParentFiber.stateNode.containerInfo;
						insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
						break;
					default: throw Error(formatProdErrorMessage(161));
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
			finishedWork.flags &= -3;
		}
		flags & 4096 && (finishedWork.flags &= -4097);
	}
	function recursivelyResetForms(parentFiber) {
		if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var fiber = parentFiber;
			recursivelyResetForms(fiber);
			5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
		else measureNestedViewTransitions(parentFiber, !1);
	}
	function commitAfterMutationEffectsOnFiber(finishedWork, root) {
		var current = finishedWork.alternate;
		if (null === current) commitEnterViewTransitions(finishedWork, !1);
		else switch (finishedWork.tag) {
			case 3:
				rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
				pushViewTransitionCancelableScope();
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
					finishedWork = viewTransitionCancelableChildren;
					if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
						current = finishedWork[i];
						var oldName = finishedWork[i + 1];
						restoreViewTransitionName(current, finishedWork[i + 2]);
						current = current.ownerDocument.documentElement;
						null !== current && current.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + oldName + ")"
						});
					}
					finishedWork = root.containerInfo;
					finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
					null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), finishedWork.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					}));
					rootViewTransitionNameCanceled = !0;
				}
				viewTransitionCancelableChildren = null;
				break;
			case 5:
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				break;
			case 4:
				i = viewTransitionContextChanged;
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (rootViewTransitionAffected = !0);
				viewTransitionContextChanged = i;
				break;
			case 22:
				null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
				break;
			case 30:
				i = viewTransitionContextChanged;
				oldName = pushViewTransitionCancelableScope();
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (finishedWork.flags |= 4);
				var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
				root = getViewTransitionName(props, state);
				state = getViewTransitionName(current.memoizedProps, state);
				var className = getViewTransitionClassName(props.default, props.update);
				"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
				0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
				viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
				break;
			default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
		}
	}
	function recursivelyTraverseLayoutEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
	}
	function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 1:
					safelyDetachRef(finishedWork, finishedWork.return);
					var instance = finishedWork.stateNode;
					"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
				case 5:
					safelyDetachRef(finishedWork, finishedWork.return);
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 6:
					commitFragmentInstanceDeletionEffects(finishedWork);
					break;
				case 26:
					safelyDetachRef(finishedWork, finishedWork.return);
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 30:
					safelyDetachRef(finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 7: safelyDetachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
		layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					commitHookEffectListMount(4, finishedWork);
					break;
				case 1:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					current = finishedWork;
					finishedRoot = current.stateNode;
					if ("function" === typeof finishedRoot.componentDidMount) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(current, current.return, error);
					}
					current = finishedWork;
					finishedRoot = current.updateQueue;
					if (null !== finishedRoot) {
						var instance = current.stateNode;
						try {
							var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
							if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
					}
					includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
				case 5:
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 6:
					commitFragmentInstanceInsertionEffects(finishedWork);
					break;
				case 26:
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					break;
				case 31:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 30:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitOffscreenPassiveMountEffects(current, finishedWork) {
		var previousCache = null;
		null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
		current = null;
		null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
		current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
	}
	function commitCachePassiveMountEffect(current, finishedWork) {
		current = null;
		null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
		finishedWork = finishedWork.memoizedState.cache;
		finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
	}
	function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
		else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
	}
	function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitHookEffectListMount(9, finishedWork);
				break;
			case 1:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 3:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
				flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
				break;
			case 12:
				if (flags & 2048) {
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags = finishedWork.stateNode;
					try {
						var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
						"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 31:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 13:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 23: break;
			case 22:
				_finishedWork$memoize2 = finishedWork.stateNode;
				id = finishedWork.alternate;
				null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256))));
				flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
				break;
			case 24:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
				break;
			case 30:
				isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
		}
	}
	function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
		includeWorkInProgressEffects = includeWorkInProgressEffects && 0 !== (parentFiber.subtreeFlags & 10256);
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					commitHookEffectListMount(8, finishedWork);
					break;
				case 23: break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
					includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 22:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	var suspenseyCommitFlag = 8192;
	function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
		if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
	}
	function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
		switch (fiber.tag) {
			case 26:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
				break;
			case 5:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
				break;
			case 3:
			case 4:
				var previousHoistableRoot = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				currentHoistableRoot = previousHoistableRoot;
				break;
			case 22:
				null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
				break;
			case 30:
				if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
					var state = fiber.stateNode;
					state.paired = null;
					null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
					appearingViewTransitions.set(previousHoistableRoot, state);
				}
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				break;
			default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
		}
	}
	function detachAlternateSiblings(parentFiber) {
		var previousFiber = parentFiber.alternate;
		if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
			previousFiber.child = null;
			do
				previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
			while (null !== parentFiber);
		}
	}
	function recursivelyTraversePassiveUnmountEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
	}
	function commitPassiveUnmountOnFiber(finishedWork) {
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 12:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 22:
				var instance = finishedWork.stateNode;
				null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			default: recursivelyTraversePassiveUnmountEffects(finishedWork);
		}
	}
	function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			deletions = parentFiber;
			switch (deletions.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, deletions, deletions.return);
					recursivelyTraverseDisconnectPassiveEffects(deletions);
					break;
				case 22:
					i = deletions.stateNode;
					i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
					break;
				default: recursivelyTraverseDisconnectPassiveEffects(deletions);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
					break;
				case 23:
				case 22:
					if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
						var cache = fiber.memoizedState.cachePool.pool;
						null != cache && cache.refCount++;
					}
					break;
				case 24: releaseCache(fiber.memoizedState.cache);
			}
			cache = fiber.child;
			if (null !== cache) cache.return = fiber, nextEffect = cache;
			else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
				cache = nextEffect;
				var sibling = cache.sibling, returnFiber = cache.return;
				detachFiberAfterEffects(cache);
				if (cache === fiber) {
					nextEffect = null;
					break a;
				}
				if (null !== sibling) {
					sibling.return = returnFiber;
					nextEffect = sibling;
					break a;
				}
				nextEffect = returnFiber;
			}
		}
	}
	var DefaultAsyncDispatcher = {
		getCacheForType: function(resourceType) {
			var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
			void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
			return cacheForType;
		},
		cacheSignal: function() {
			return readContext(CacheContext).controller.signal;
		}
	}, PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = !1, workInProgressRootDidAttachPingListener = !1, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = 1e400, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, pendingViewTransition = null, pendingViewTransitionEvents = null, pendingTransitionTypes = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
	function requestUpdateLane() {
		return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
	}
	function requestDeferredLane() {
		if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
			var lane = nextTransitionDeferredLane;
			nextTransitionDeferredLane <<= 1;
			0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
			workInProgressDeferredLane = lane;
		} else workInProgressDeferredLane = 536870912;
		lane = suspenseHandlerStackCursor.current;
		null !== lane && (lane.flags |= 32);
		return workInProgressDeferredLane;
	}
	function scheduleViewTransitionEvent(fiber, callback) {
		if (null != callback) {
			var state = fiber.stateNode, instance = state.ref;
			null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
			null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
			pendingViewTransitionEvents.push(callback.bind(null, instance));
		}
	}
	function scheduleUpdateOnFiber(root, fiber, lane) {
		if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		markRootUpdated$1(root, lane);
		if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
	}
	function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
		do {
			if (0 === exitStatus) {
				workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
				break;
			} else {
				forceSync = root$jscomp$0.current.alternate;
				if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
					exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
					renderWasConcurrent = !1;
					continue;
				}
				if (2 === exitStatus) {
					renderWasConcurrent = lanes;
					if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
					else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
					if (0 !== JSCompiler_inline_result) {
						lanes = JSCompiler_inline_result;
						a: {
							var root = root$jscomp$0;
							exitStatus = workInProgressRootConcurrentErrors;
							var wasRootDehydrated = root.current.memoizedState.isDehydrated;
							wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
							JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
							if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
								if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
									root.errorRecoveryDisabledLanes |= renderWasConcurrent;
									workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
									exitStatus = 4;
									break a;
								}
								renderWasConcurrent = workInProgressRootRecoverableErrors;
								workInProgressRootRecoverableErrors = exitStatus;
								null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
							}
							exitStatus = JSCompiler_inline_result;
						}
						renderWasConcurrent = !1;
						if (2 !== exitStatus) continue;
					}
				}
				if (1 === exitStatus) {
					prepareFreshStack(root$jscomp$0, 0);
					markRootSuspended(root$jscomp$0, lanes, 0, !0);
					break;
				}
				a: {
					shouldTimeSlice = root$jscomp$0;
					renderWasConcurrent = exitStatus;
					switch (renderWasConcurrent) {
						case 0:
						case 1: throw Error(formatProdErrorMessage(345));
						case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
						case 6:
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							break a;
						case 2:
							workInProgressRootRecoverableErrors = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(formatProdErrorMessage(329));
					}
					if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
						markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
						if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
						pendingEffectsLanes = lanes;
						shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
						break a;
					}
					completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
				}
			}
			break;
		} while (1);
		ensureRootIsScheduled(root$jscomp$0);
	}
	function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
		root.timeoutHandle = -1;
		var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
		suspendedCommitReason = null;
		if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
			if (suspendedCommitReason = {
				stylesheets: null,
				count: 0,
				imgCount: 0,
				imgBytes: 0,
				suspenseyImages: [],
				waitingForImages: !0,
				waitingForViewTransition: !1,
				unsuspend: noop$1
			}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
				pendingEffectsLanes = lanes;
				root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
				markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
				return;
			}
		}
		completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
	}
	function isRenderConsistentWithExternalStores(finishedWork) {
		for (var node = finishedWork;;) {
			var tag = node.tag;
			if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
				var check = tag[i], getSnapshot = check.getSnapshot;
				check = check.value;
				try {
					if (!objectIs(getSnapshot(), check)) return !1;
				} catch (error) {
					return !1;
				}
			}
			tag = node.child;
			if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
			else {
				if (node === finishedWork) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === finishedWork) return !0;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
		}
		return !0;
	}
	function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
		suspendedLanes = getEntangledLanes(root, suspendedLanes);
		suspendedLanes &= ~workInProgressRootPingedLanes;
		suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
		root.suspendedLanes |= suspendedLanes;
		root.pingedLanes &= ~suspendedLanes;
		didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
		didAttemptEntireTree = root.expirationTimes;
		for (var lanes = suspendedLanes; 0 < lanes;) {
			var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
			didAttemptEntireTree[index$6] = -1;
			lanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
	}
	function flushSyncWork$1() {
		return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
	}
	function resetWorkInProgressStack() {
		if (null !== workInProgress) {
			if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
			else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
			for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
			workInProgress = null;
		}
	}
	function prepareFreshStack(root, lanes) {
		var timeoutHandle = root.timeoutHandle;
		-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
		timeoutHandle = root.cancelPendingCommit;
		null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
		pendingEffectsLanes = 0;
		resetWorkInProgressStack();
		workInProgressRoot = root;
		workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
		workInProgressRootRenderLanes = lanes;
		workInProgressSuspendedReason = 0;
		workInProgressThrownValue = null;
		workInProgressRootDidSkipSuspendedSiblings = !1;
		workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		workInProgressRootDidAttachPingListener = !1;
		workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
		workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
		workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		entangledRenderLanes = getEntangledLanes(root, lanes);
		finishQueueingConcurrentUpdates();
		return timeoutHandle;
	}
	function handleThrow(root, thrownValue) {
		currentlyRenderingFiber = null;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
		workInProgressThrownValue = thrownValue;
		null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
	}
	function shouldRemainOnPreviousScreen() {
		var handler = suspenseHandlerStackCursor.current;
		return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
	}
	function pushDispatcher() {
		var prevDispatcher = ReactSharedInternals.H;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
	}
	function pushAsyncDispatcher() {
		var prevAsyncDispatcher = ReactSharedInternals.A;
		ReactSharedInternals.A = DefaultAsyncDispatcher;
		return prevAsyncDispatcher;
	}
	function renderDidSuspendDelayIfPossible() {
		workInProgressRootExitStatus = 4;
		workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
		0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
	}
	function renderRootSync(root, lanes, shouldYieldForPrerendering) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
		lanes = !1;
		var exitStatus = workInProgressRootExitStatus;
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
					switch (workInProgressSuspendedReason) {
						case 8:
							resetWorkInProgressStack();
							exitStatus = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							null === suspenseHandlerStackCursor.current && (lanes = !0);
							var reason = workInProgressSuspendedReason;
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
							if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
								exitStatus = 0;
								break a;
							}
							break;
						default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
					}
				}
				workLoopSync();
				exitStatus = workInProgressRootExitStatus;
				break;
			} catch (thrownValue$184) {
				handleThrow(root, thrownValue$184);
			}
		while (1);
		lanes && root.shellSuspendCounter++;
		lastContextDependency = currentlyRenderingFiber$1 = null;
		executionContext = prevExecutionContext;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
		return exitStatus;
	}
	function workLoopSync() {
		for (; null !== workInProgress;) performUnitOfWork(workInProgress);
	}
	function renderRootConcurrent(root, lanes) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					lanes = workInProgress;
					var thrownValue = workInProgressThrownValue;
					b: switch (workInProgressSuspendedReason) {
						case 1:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
							break;
						case 2:
						case 9:
							if (isThenableResolved(thrownValue)) {
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								replaySuspendedUnitOfWork(lanes);
								break;
							}
							lanes = function() {
								2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
								ensureRootIsScheduled(root);
							};
							thrownValue.then(lanes, lanes);
							break a;
						case 3:
							workInProgressSuspendedReason = 7;
							break a;
						case 4:
							workInProgressSuspendedReason = 5;
							break a;
						case 7:
							isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
							break;
						case 5:
							var resource = null;
							switch (workInProgress.tag) {
								case 26: resource = workInProgress.memoizedState;
								case 5:
								case 27:
									var hostFiber = workInProgress;
									if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
										workInProgressSuspendedReason = 0;
										workInProgressThrownValue = null;
										var sibling = hostFiber.sibling;
										if (null !== sibling) workInProgress = sibling;
										else {
											var returnFiber = hostFiber.return;
											null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
										}
										break b;
									}
							}
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
							break;
						case 6:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
							break;
						case 8:
							resetWorkInProgressStack();
							workInProgressRootExitStatus = 6;
							break a;
						default: throw Error(formatProdErrorMessage(462));
					}
				}
				workLoopConcurrentByScheduler();
				break;
			} catch (thrownValue$186) {
				handleThrow(root, thrownValue$186);
			}
		while (1);
		lastContextDependency = currentlyRenderingFiber$1 = null;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		executionContext = prevExecutionContext;
		if (null !== workInProgress) return 0;
		workInProgressRoot = null;
		workInProgressRootRenderLanes = 0;
		finishQueueingConcurrentUpdates();
		return workInProgressRootExitStatus;
	}
	function workLoopConcurrentByScheduler() {
		for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
	}
	function performUnitOfWork(unitOfWork) {
		var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function replaySuspendedUnitOfWork(unitOfWork) {
		var next = unitOfWork;
		var current = next.alternate;
		switch (next.tag) {
			case 15:
			case 0:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
				break;
			case 11:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
				break;
			case 5:
				resetHooksOnUnwind(next);
				var fiber = next;
				fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
			default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
		}
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
		lastContextDependency = currentlyRenderingFiber$1 = null;
		resetHooksOnUnwind(unitOfWork);
		thenableState$1 = null;
		thenableIndexCounter$1 = 0;
		var returnFiber = unitOfWork.return;
		try {
			if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
		} catch (error) {
			if (null !== returnFiber) throw workInProgress = returnFiber, error;
			workInProgressRootExitStatus = 1;
			logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
			workInProgress = null;
			return;
		}
		if (unitOfWork.flags & 32768) {
			if (isHydrating || 1 === suspendedReason) root = !0;
			else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
			else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
			unwindUnitOfWork(unitOfWork, root);
		} else completeUnitOfWork(unitOfWork);
	}
	function completeUnitOfWork(unitOfWork) {
		var completedWork = unitOfWork;
		do {
			if (0 !== (completedWork.flags & 32768)) {
				unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
				return;
			}
			unitOfWork = completedWork.return;
			var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
			if (null !== next) {
				workInProgress = next;
				return;
			}
			completedWork = completedWork.sibling;
			if (null !== completedWork) {
				workInProgress = completedWork;
				return;
			}
			workInProgress = completedWork = unitOfWork;
		} while (null !== completedWork);
		0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
	}
	function unwindUnitOfWork(unitOfWork, skipSiblings) {
		do {
			var next = unwindWork(unitOfWork.alternate, unitOfWork);
			if (null !== next) {
				next.flags &= 32767;
				workInProgress = next;
				return;
			}
			next = unitOfWork.return;
			null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
			if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
				workInProgress = unitOfWork;
				return;
			}
			workInProgress = unitOfWork = next;
		} while (null !== unitOfWork);
		workInProgressRootExitStatus = 6;
		workInProgress = null;
	}
	function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
		root.cancelPendingCommit = null;
		do
			flushPendingEffects();
		while (0 !== pendingEffectsStatus);
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		if (null !== finishedWork) {
			if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
			root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
			pendingFinishedWork = finishedWork;
			pendingEffectsRoot = root;
			pendingEffectsLanes = lanes;
			pendingPassiveTransitions = transitions;
			pendingRecoverableErrors = recoverableErrors;
			commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
		}
	}
	function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
		var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
		pendingEffectsRemainingLanes = remainingLanes;
		remainingLanes |= concurrentlyUpdatedLanes;
		markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
		pendingViewTransitionEvents = null;
		(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
		0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
			flushPassiveEffects();
			return null;
		})) : (root.callbackNode = null, root.callbackPriority = 0);
		shouldStartViewTransition = !1;
		spawnedLane = 0 !== (finishedWork.flags & 13878);
		if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
			spawnedLane = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			updatedLanes = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 2;
			suspendedRetryLanes = executionContext;
			executionContext |= 4;
			try {
				commitBeforeMutationEffects(root, finishedWork, lanes);
			} finally {
				executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
			}
		}
		pendingEffectsStatus = 1;
		shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
	}
	function reportViewTransitionError(error) {
		if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
	}
	function flushAfterMutationEffects() {
		3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
	}
	function flushMutationEffects() {
		if (1 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
				rootMutationHasEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					inUpdateViewTransition = rootViewTransitionAffected = !1;
					commitMutationEffectsOnFiber(finishedWork, root, lanes);
					lanes = selectionInformation;
					var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
					if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
						if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
							var start = priorSelectionRange.start, end = priorSelectionRange.end;
							void 0 === end && (end = start);
							if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
							else {
								var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
								if (win.getSelection) {
									var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
									!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
									var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
									if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
										var range = doc.createRange();
										range.setStart(startMarker.node, startMarker.offset);
										selection.removeAllRanges();
										start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
									}
								}
							}
						}
						doc = [];
						for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
							element: selection,
							left: selection.scrollLeft,
							top: selection.scrollTop
						});
						"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
						for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
							var info = doc[priorFocusedElem];
							info.element.scrollLeft = info.left;
							info.element.scrollTop = info.top;
						}
					}
					_enabled = !!eventsEnabled;
					selectionInformation = eventsEnabled = null;
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
				}
			}
			root.current = finishedWork;
			pendingEffectsStatus = 2;
		}
	}
	function flushLayoutEffects() {
		if (2 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
			if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
				rootHasLayoutEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
				}
			}
			pendingEffectsStatus = 3;
		}
	}
	function flushSpawnedWork() {
		if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var committedViewTransition = pendingViewTransition;
			pendingViewTransition = null;
			requestPaint();
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
			0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
			passiveSubtreeMask = root.pendingLanes;
			0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
			lanesToEventPriority(lanes);
			finishedWork = finishedWork.stateNode;
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
				injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
			} catch (err) {}
			if (null !== recoverableErrors) {
				finishedWork = ReactSharedInternals.T;
				passiveSubtreeMask = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				ReactSharedInternals.T = null;
				try {
					for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
						var recoverableError = recoverableErrors[i];
						onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
					}
				} finally {
					ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
				}
			}
			recoverableErrors = pendingViewTransitionEvents;
			onRecoverableError = pendingTransitionTypes;
			pendingTransitionTypes = null;
			if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
			0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
			ensureRootIsScheduled(root);
			passiveSubtreeMask = root.pendingLanes;
			0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
			flushSyncWorkAcrossRoots_impl(0, !1);
		}
	}
	function releaseRootPooledCache(root, remainingLanes) {
		0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
	}
	function flushPendingEffects() {
		null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
		flushMutationEffects();
		flushLayoutEffects();
		flushSpawnedWork();
		return flushPassiveEffects();
	}
	function flushPassiveEffects() {
		if (5 !== pendingEffectsStatus) return !1;
		var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
		pendingEffectsRemainingLanes = 0;
		var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
			ReactSharedInternals.T = null;
			renderPriority = pendingPassiveTransitions;
			pendingPassiveTransitions = null;
			var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
			pendingEffectsStatus = 0;
			pendingFinishedWork = pendingEffectsRoot = null;
			pendingEffectsLanes = 0;
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
			var prevExecutionContext = executionContext;
			executionContext |= 4;
			commitPassiveUnmountOnFiber(root$jscomp$0.current);
			commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
			executionContext = prevExecutionContext;
			flushSyncWorkAcrossRoots_impl(0, !1);
			if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
				injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
			} catch (err) {}
			return !0;
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
		}
	}
	function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
		sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
		sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
		rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
		null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
	}
	function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
		if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
		else for (; null !== nearestMountedAncestor;) {
			if (3 === nearestMountedAncestor.tag) {
				captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
				break;
			} else if (1 === nearestMountedAncestor.tag) {
				var instance = nearestMountedAncestor.stateNode;
				if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
					sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
					error = createClassErrorUpdate(2);
					instance = enqueueUpdate(nearestMountedAncestor, error, 2);
					null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
					break;
				}
			}
			nearestMountedAncestor = nearestMountedAncestor.return;
		}
	}
	function attachPingListener(root, wakeable, lanes) {
		var pingCache = root.pingCache;
		if (null === pingCache) {
			pingCache = root.pingCache = new PossiblyWeakMap();
			var threadIDs = /* @__PURE__ */ new Set();
			pingCache.set(wakeable, threadIDs);
		} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
		threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
	}
	function pingSuspendedRoot(root, wakeable, pingedLanes) {
		var pingCache = root.pingCache;
		null !== pingCache && pingCache.delete(wakeable);
		root.pingedLanes |= root.suspendedLanes & pingedLanes;
		root.warmLanes &= ~pingedLanes;
		workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
		ensureRootIsScheduled(root);
	}
	function retryTimedOutBoundary(boundaryFiber, retryLane) {
		0 === retryLane && (retryLane = claimNextRetryLane());
		boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
		null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
	}
	function retryDehydratedSuspenseBoundary(boundaryFiber) {
		var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
		null !== suspenseState && (retryLane = suspenseState.retryLane);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function resolveRetryWakeable(boundaryFiber, wakeable) {
		var retryLane = 0;
		switch (boundaryFiber.tag) {
			case 31:
			case 13:
				var retryCache = boundaryFiber.stateNode;
				var suspenseState = boundaryFiber.memoizedState;
				null !== suspenseState && (retryLane = suspenseState.retryLane);
				break;
			case 19:
				retryCache = boundaryFiber.stateNode;
				break;
			case 22:
				retryCache = boundaryFiber.stateNode._retryCache;
				break;
			default: throw Error(formatProdErrorMessage(314));
		}
		null !== retryCache && retryCache.delete(wakeable);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function scheduleCallback$1(priorityLevel, callback) {
		return scheduleCallback$3(priorityLevel, callback);
	}
	var firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = !1, mightHavePendingSyncWork = !1, isFlushingWork = !1, currentEventTransitionLane = 0;
	function ensureRootIsScheduled(root) {
		root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
		mightHavePendingSyncWork = !0;
		didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
	}
	function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
		if (!isFlushingWork && mightHavePendingSyncWork) {
			isFlushingWork = !0;
			do {
				var didPerformSomeWork = !1;
				for (var root$190 = firstScheduledRoot; null !== root$190;) {
					if (!onlyLegacy) if (0 !== syncTransitionLanes) {
						var pendingLanes = root$190.pendingLanes;
						if (0 === pendingLanes) var JSCompiler_inline_result = 0;
						else {
							var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
							JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
							JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
							JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
						}
						0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					root$190 = root$190.next;
				}
			} while (didPerformSomeWork);
			isFlushingWork = !1;
		}
	}
	function processRootScheduleInImmediateTask() {
		processRootScheduleInMicrotask();
	}
	function processRootScheduleInMicrotask() {
		mightHavePendingSyncWork = didScheduleMicrotask = !1;
		var syncTransitionLanes = 0;
		0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
		for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
			var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
			if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
			else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
			root = next;
		}
		0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
		0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
	}
	function scheduleTaskForRootDuringMicrotask(root, currentTime) {
		for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
			var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
			if (-1 === expirationTime) {
				if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
			} else expirationTime <= currentTime && (root.expiredLanes |= lane);
			lanes &= ~lane;
		}
		currentTime = workInProgressRoot;
		suspendedLanes = workInProgressRootRenderLanes;
		suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		pingedLanes = root.callbackNode;
		if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
		if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
			currentTime = suspendedLanes & -suspendedLanes;
			if (currentTime === root.callbackPriority) return currentTime;
			null !== pingedLanes && cancelCallback$1(pingedLanes);
			switch (lanesToEventPriority(suspendedLanes)) {
				case 2:
				case 8:
					suspendedLanes = UserBlockingPriority;
					break;
				case 32:
					suspendedLanes = NormalPriority$1;
					break;
				case 268435456:
					suspendedLanes = IdlePriority;
					break;
				default: suspendedLanes = NormalPriority$1;
			}
			pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
			suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
			root.callbackPriority = currentTime;
			root.callbackNode = suspendedLanes;
			return currentTime;
		}
		null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
		root.callbackPriority = 2;
		root.callbackNode = null;
		return 2;
	}
	function performWorkOnRootViaSchedulerTask(root, didTimeout) {
		if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
		var originalCallbackNode = root.callbackNode;
		if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
		var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
		workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
		performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
		scheduleTaskForRootDuringMicrotask(root, now());
		return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
	}
	function performSyncWorkOnRoot(root, lanes) {
		if (flushPendingEffects()) return null;
		performWorkOnRoot(root, lanes, !0);
	}
	function scheduleImmediateRootScheduleTask() {
		scheduleMicrotask(function() {
			0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
		});
	}
	function requestTransitionLane() {
		if (0 === currentEventTransitionLane) {
			var actionScopeLane = currentEntangledLane;
			0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
			currentEventTransitionLane = actionScopeLane;
		}
		return currentEventTransitionLane;
	}
	function coerceFormActionProp(actionProp) {
		return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
	}
	function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
		if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
			var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
			submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
			var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
			dispatchQueue.push({
				event,
				listeners: [{
					instance: null,
					listener: function() {
						if (nativeEvent.defaultPrevented) {
							if (0 !== currentEventTransitionLane) {
								var formData = new FormData(nativeEventTarget, submitter);
								startHostTransition(maybeTargetInst, {
									pending: !0,
									data: formData,
									method: nativeEventTarget.method,
									action
								}, null, formData);
							}
						} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
							pending: !0,
							data: formData,
							method: nativeEventTarget.method,
							action
						}, action, formData));
					},
					currentTarget: nativeEventTarget
				}]
			});
		}
	}
	for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
		var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
		registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
	}
	registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
	registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
	registerSimpleEvent(ANIMATION_START, "onAnimationStart");
	registerSimpleEvent("dblclick", "onDoubleClick");
	registerSimpleEvent("focusin", "onFocus");
	registerSimpleEvent("focusout", "onBlur");
	registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
	registerSimpleEvent(TRANSITION_START, "onTransitionStart");
	registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
	registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
	registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
	registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
	registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
	registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
	registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
	registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
	registerTwoPhaseEvent("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]);
	registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
	function processDispatchQueue(dispatchQueue, eventSystemFlags) {
		eventSystemFlags = 0 !== (eventSystemFlags & 4);
		for (var i = 0; i < dispatchQueue.length; i++) {
			var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
			_dispatchQueue$i = _dispatchQueue$i.listeners;
			a: {
				var previousInstance = void 0;
				if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
					var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
				else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
					_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
					instance = _dispatchListeners$i.instance;
					currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
			}
		}
	}
	function listenToNonDelegatedEvent(domEventName, targetElement) {
		var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
		void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
		var listenerSetKey = domEventName + "__bubble";
		JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
	}
	function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
		var eventSystemFlags = 0;
		isCapturePhaseListener && (eventSystemFlags |= 4);
		addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
	}
	var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
	function listenToAllSupportedEvents(rootContainerElement) {
		if (!rootContainerElement[listeningMarker]) {
			rootContainerElement[listeningMarker] = !0;
			allNativeEvents.forEach(function(domEventName) {
				"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
			});
			var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
			null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
		}
	}
	function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
		switch (getEventPriority(domEventName)) {
			case 2:
				var listenerWrapper = dispatchDiscreteEvent;
				break;
			case 8:
				listenerWrapper = dispatchContinuousEvent;
				break;
			default: listenerWrapper = dispatchEvent;
		}
		eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
		listenerWrapper = void 0;
		!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
		isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
			capture: !0,
			passive: listenerWrapper
		}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
	}
	function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
		var ancestorInst = targetInst$jscomp$0;
		if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
			if (null === targetInst$jscomp$0) return;
			var nodeTag = targetInst$jscomp$0.tag;
			if (3 === nodeTag || 4 === nodeTag) {
				var container = targetInst$jscomp$0.stateNode.containerInfo;
				if (container === targetContainer) break;
				if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
					var grandTag = nodeTag.tag;
					if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
					nodeTag = nodeTag.return;
				}
				for (; null !== container;) {
					nodeTag = getClosestInstanceFromNode(container);
					if (null === nodeTag) return;
					grandTag = nodeTag.tag;
					if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
						targetInst$jscomp$0 = ancestorInst = nodeTag;
						continue a;
					}
					container = container.parentNode;
				}
			}
			targetInst$jscomp$0 = targetInst$jscomp$0.return;
		}
		batchedUpdates$1(function() {
			var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
			a: {
				var reactName = topLevelEventsToReactNames.get(domEventName);
				if (void 0 !== reactName) {
					var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
					switch (domEventName) {
						case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
						case "keydown":
						case "keyup":
							SyntheticEventCtor = SyntheticKeyboardEvent;
							break;
						case "focusin":
							reactEventType = "focus";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "focusout":
							reactEventType = "blur";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "beforeblur":
						case "afterblur":
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "click": if (2 === nativeEvent.button) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							SyntheticEventCtor = SyntheticMouseEvent;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							SyntheticEventCtor = SyntheticDragEvent;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							SyntheticEventCtor = SyntheticTouchEvent;
							break;
						case ANIMATION_END:
						case ANIMATION_ITERATION:
						case ANIMATION_START:
							SyntheticEventCtor = SyntheticAnimationEvent;
							break;
						case TRANSITION_END:
							SyntheticEventCtor = SyntheticTransitionEvent;
							break;
						case "scroll":
						case "scrollend":
							SyntheticEventCtor = SyntheticUIEvent;
							break;
						case "wheel":
							SyntheticEventCtor = SyntheticWheelEvent;
							break;
						case "copy":
						case "cut":
						case "paste":
							SyntheticEventCtor = SyntheticClipboardEvent;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							SyntheticEventCtor = SyntheticPointerEvent;
							break;
						case "submit":
							SyntheticEventCtor = SyntheticSubmitEvent;
							break;
						case "toggle":
						case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
					}
					var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
					inCapturePhase = [];
					for (var instance = targetInst, lastHostComponent; null !== instance;) {
						var _instance = instance;
						lastHostComponent = _instance.stateNode;
						_instance = _instance.tag;
						5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
						if (accumulateTargetOnly) break;
						instance = instance.return;
					}
					0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: reactName,
						listeners: inCapturePhase
					}));
				}
			}
			if (0 === (eventSystemFlags & 7)) {
				a: {
					SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
					reactName = "mouseout" === domEventName || "pointerout" === domEventName;
					if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
					if (reactName || SyntheticEventCtor) {
						reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
						if (reactName) {
							if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
						} else reactName = null, SyntheticEventCtor = targetInst;
						if (reactName !== SyntheticEventCtor) {
							inCapturePhase = SyntheticMouseEvent;
							_instance = "onMouseLeave";
							reactEventName = "onMouseEnter";
							instance = "mouse";
							if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
							accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
							lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
							reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
							reactEventType.target = accumulateTargetOnly;
							reactEventType.relatedTarget = lastHostComponent;
							_instance = null;
							getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
							accumulateTargetOnly = _instance;
							inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
							null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
							null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
						}
					}
				}
				a: {
					reactName = targetInst ? getNodeFromInstance(targetInst) : window;
					SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
					if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
					else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
					else {
						getTargetInstFunc = getTargetInstForInputEventPolyfill;
						var handleEventFunc = handleEventsForInputEventPolyfill;
					}
					else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
					if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
						createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
						break a;
					}
					handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
				}
				handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
				switch (domEventName) {
					case "focusin":
						if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
						break;
					case "focusout":
						lastSelection = activeElementInst = activeElement = null;
						break;
					case "mousedown":
						mouseDown = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						mouseDown = !1;
						constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
						break;
					case "selectionchange": if (skipSelectionChangeEvent) break;
					case "keydown":
					case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
				}
				var fallbackData;
				if (canUseCompositionEvent) b: {
					switch (domEventName) {
						case "compositionstart":
							var eventType = "onCompositionStart";
							break b;
						case "compositionend":
							eventType = "onCompositionEnd";
							break b;
						case "compositionupdate":
							eventType = "onCompositionUpdate";
							break b;
					}
					eventType = void 0;
				}
				else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
				eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: eventType,
					listeners: handleEventFunc
				}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
				if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: handleEventFunc,
					listeners: eventType
				}), handleEventFunc.data = fallbackData);
				extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
			}
			processDispatchQueue(dispatchQueue, eventSystemFlags);
		});
	}
	function createDispatchListener(instance, listener, currentTarget) {
		return {
			instance,
			listener,
			currentTarget
		};
	}
	function accumulateTwoPhaseListeners(targetFiber, reactName) {
		for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
			var _instance2 = targetFiber, stateNode = _instance2.stateNode;
			_instance2 = _instance2.tag;
			5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
			if (3 === targetFiber.tag) return listeners;
			targetFiber = targetFiber.return;
		}
		return [];
	}
	function getParent(inst) {
		if (null === inst) return null;
		do
			inst = inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag);
		return inst ? inst : null;
	}
	function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
		for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
			var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
			_instance3 = _instance3.tag;
			if (null !== alternate && alternate === common) break;
			5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
			target = target.return;
		}
		0 !== listeners.length && dispatchQueue.push({
			event,
			listeners
		});
	}
	var NORMALIZE_NEWLINES_REGEX = /\r\n?/g, NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
	function normalizeMarkupForTextOrAttribute(markup) {
		return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
	}
	function checkForUnmatchedText(serverText, clientText) {
		clientText = normalizeMarkupForTextOrAttribute(clientText);
		return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
	}
	function setProp(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "children":
				if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
				else return;
				break;
			case "className":
				setValueForKnownAttribute(domElement, "class", value);
				break;
			case "tabIndex":
				setValueForKnownAttribute(domElement, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				setValueForKnownAttribute(domElement, key, value);
				break;
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "data": if ("object" !== tag) {
				setValueForKnownAttribute(domElement, "data", value);
				break;
			}
			case "src":
			case "href":
				if ("" === value && ("a" !== tag || "href" !== key)) {
					domElement.removeAttribute(key);
					break;
				}
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "action":
			case "formAction":
				if ("function" === typeof value) {
					domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
				if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "multiple":
				domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "muted":
				domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
					domElement.removeAttribute("xlink:href");
					break;
				}
				key = sanitizeURL(value);
				domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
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
				value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
				break;
			case "capture":
			case "download":
				!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "rowSpan":
			case "start":
				null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
				break;
			case "popover":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				setValueForAttribute(domElement, "popover", value);
				break;
			case "xlinkActuate":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
				break;
			case "xlinkRole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
				break;
			case "xlinkShow":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
				break;
			case "xlinkTitle":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
				break;
			case "xlinkType":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
				break;
			case "xmlBase":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
				break;
			case "xmlLang":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
				break;
			case "xmlSpace":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
				break;
			case "is":
				setValueForAttribute(domElement, "is", value);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
			else return;
		}
		viewTransitionMutationContext = !0;
	}
	function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "children":
				if ("string" === typeof value) setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
				else return;
				break;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!registrationNameDependencies.hasOwnProperty(key)) a: {
					if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
						"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
						domElement.addEventListener(prevValue, value, props);
						break a;
					}
					viewTransitionMutationContext = !0;
					key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
				}
				return;
		}
		viewTransitionMutationContext = !0;
	}
	function setInitialProperties(domElement, tag, props) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				var hasSrc = !1, hasSrcSet = !1, propKey;
				for (propKey in props) if (props.hasOwnProperty(propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "src":
							hasSrc = !0;
							break;
						case "srcSet":
							hasSrcSet = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, propKey, propValue, props, null);
					}
				}
				hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
				hasSrc && setProp(domElement, tag, "src", props.src, props, null);
				return;
			case "input":
				listenToNonDelegatedEvent("invalid", domElement);
				var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
				for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
					var propValue$204 = props[hasSrc];
					if (null != propValue$204) switch (hasSrc) {
						case "name":
							hasSrcSet = propValue$204;
							break;
						case "type":
							propValue = propValue$204;
							break;
						case "checked":
							checked = propValue$204;
							break;
						case "defaultChecked":
							defaultChecked = propValue$204;
							break;
						case "value":
							propKey = propValue$204;
							break;
						case "defaultValue":
							defaultValue = propValue$204;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
					}
				}
				initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
				return;
			case "select":
				listenToNonDelegatedEvent("invalid", domElement);
				hasSrc = propValue = propKey = null;
				for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
					case "value":
						propKey = defaultValue;
						break;
					case "defaultValue":
						propValue = defaultValue;
						break;
					case "multiple": hasSrc = defaultValue;
					default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
				}
				tag = propKey;
				props = propValue;
				domElement.multiple = !!hasSrc;
				null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
				return;
			case "textarea":
				listenToNonDelegatedEvent("invalid", domElement);
				propKey = hasSrcSet = hasSrc = null;
				for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
					case "value":
						hasSrc = defaultValue;
						break;
					case "defaultValue":
						hasSrcSet = defaultValue;
						break;
					case "children":
						propKey = defaultValue;
						break;
					case "dangerouslySetInnerHTML":
						if (null != defaultValue) throw Error(formatProdErrorMessage(91));
						break;
					default: setProp(domElement, tag, propValue, defaultValue, props, null);
				}
				initTextarea(domElement, hasSrc, hasSrcSet, propKey);
				return;
			case "option":
				for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
					case "selected":
						domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
						break;
					default: setProp(domElement, tag, checked, hasSrc, props, null);
				}
				return;
			case "dialog":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				listenToNonDelegatedEvent("cancel", domElement);
				listenToNonDelegatedEvent("close", domElement);
				break;
			case "iframe":
			case "object":
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "video":
			case "audio":
				for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
				break;
			case "image":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", domElement);
				break;
			case "embed":
			case "source":
			case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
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
				for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
					default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
				return;
			}
		}
		for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
	}
	var emptyProps = {};
	function updateProperties(domElement, tag, lastProps, nextProps) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
				for (propKey in lastProps) {
					var lastProp = lastProps[propKey];
					if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
						case "checked": break;
						case "value": break;
						case "defaultValue": lastDefaultValue = lastProp;
						default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
					}
				}
				for (var propKey$221 in nextProps) {
					var propKey = nextProps[propKey$221];
					lastProp = lastProps[propKey$221];
					if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
						case "type":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							type = propKey;
							break;
						case "name":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							name = propKey;
							break;
						case "checked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							checked = propKey;
							break;
						case "defaultChecked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultChecked = propKey;
							break;
						case "value":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							value = propKey;
							break;
						case "defaultValue":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultValue = propKey;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
					}
				}
				updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
				return;
			case "select":
				propKey = value = defaultValue = propKey$221 = null;
				for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
					case "value": break;
					case "multiple": propKey = lastDefaultValue;
					default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
				}
				for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
					case "value":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						propKey$221 = type;
						break;
					case "defaultValue":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						defaultValue = type;
						break;
					case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
					default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
				}
				tag = defaultValue;
				lastProps = value;
				nextProps = propKey;
				null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
				return;
			case "textarea":
				propKey = propKey$221 = null;
				for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
					case "value": break;
					case "children": break;
					default: setProp(domElement, tag, defaultValue, null, nextProps, name);
				}
				for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
					case "value":
						name !== type && (viewTransitionMutationContext = !0);
						propKey$221 = name;
						break;
					case "defaultValue":
						name !== type && (viewTransitionMutationContext = !0);
						propKey = name;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (null != name) throw Error(formatProdErrorMessage(91));
						break;
					default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
				}
				updateTextarea(domElement, propKey$221, propKey);
				return;
			case "option":
				for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
					case "selected":
						domElement.selected = !1;
						break;
					default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
				}
				for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
					case "selected":
						propKey$221 !== propKey && (viewTransitionMutationContext = !0);
						domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
						break;
					default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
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
				for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
				for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
						break;
					default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
				for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
				return;
			}
		}
		for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
		for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
	}
	function isLikelyStaticResource(initiatorType) {
		switch (initiatorType) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function estimateBandwidth() {
		if ("function" === typeof performance.getEntriesByType) {
			for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
				var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
				if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
					initiatorType = 0;
					duration = entry.responseEnd;
					for (i += 1; i < resourceEntries.length; i++) {
						var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
						if (overlapStartTime > duration) break;
						var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
						overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
					}
					--i;
					bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
					count++;
					if (10 < count) break;
				}
			}
			if (0 < count) return bits / count / 1e6;
		}
		return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
	}
	var eventsEnabled = null, selectionInformation = null;
	function getOwnerDocumentFromRootContainer(rootContainerElement) {
		return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
	}
	function getOwnHostContext(namespaceURI) {
		switch (namespaceURI) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function getChildHostContextProd(parentNamespace, type) {
		if (0 === parentNamespace) switch (type) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
	}
	function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
		rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
		rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
		rootContainerInstance[internalPropsKey] = props;
		setInitialProperties(rootContainerInstance, type, props);
		markNodeAsHoistable(rootContainerInstance);
		return rootContainerInstance;
	}
	function shouldSetTextContent(type, props) {
		return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
	}
	var currentPopstateTransitionEvent = null;
	function shouldAttemptEagerTransition() {
		var event = window.event;
		if (event && "popstate" === event.type) {
			if (event === currentPopstateTransitionEvent) return !1;
			currentPopstateTransitionEvent = event;
			return !0;
		}
		currentPopstateTransitionEvent = null;
		return !1;
	}
	var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0, cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0, localPromise = "function" === typeof Promise ? Promise : void 0, localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout, scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
		return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
	} : scheduleTimeout;
	function handleErrorInNextTick(error) {
		setTimeout(function() {
			throw error;
		});
	}
	function isSingletonScope(type) {
		return "head" === type;
	}
	function clearHydrationBoundary(parentInstance, hydrationInstance) {
		var node = hydrationInstance, depth = 0;
		do {
			var nextNode = node.nextSibling;
			parentInstance.removeChild(node);
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
				if (0 === depth) {
					parentInstance.removeChild(nextNode);
					retryIfBlockedOn(hydrationInstance);
					return;
				}
				depth--;
			} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
			else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
			else if ("head" === node) {
				node = parentInstance.ownerDocument.head;
				clearSingletonPreambleContribution(node);
				for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
					var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
					node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
					node$jscomp$0 = nextNode$jscomp$0;
				}
			} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
			node = nextNode;
		} while (node);
		retryIfBlockedOn(hydrationInstance);
	}
	function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
		var node = suspenseInstance;
		suspenseInstance = 0;
		do {
			var nextNode = node.nextSibling;
			1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
			else suspenseInstance--;
			else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
			node = nextNode;
		} while (node);
	}
	function applyViewTransitionName(instance, name, className) {
		name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
		instance.style.viewTransitionName = name;
		null != className && (instance.style.viewTransitionClass = className);
		className = getComputedStyle(instance);
		if ("inline" === className.display) {
			name = instance.getClientRects();
			if (1 === name.length) var JSCompiler_inline_result = 1;
			else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
				var rect = name[i];
				0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
			}
			1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
		}
	}
	function restoreViewTransitionName(instance, props) {
		instance = instance.style;
		props = props.style;
		var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
		instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
		instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
	}
	function createMeasurement(rect, computedStyle, element) {
		element = element.ownerDocument.defaultView;
		return {
			rect,
			abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
			clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
			view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
		};
	}
	function measureInstance(instance) {
		return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
	}
	function measureClonedInstance(instance) {
		var measuredRect = instance.getBoundingClientRect();
		measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
		var computedStyle = getComputedStyle(instance);
		return createMeasurement(measuredRect, computedStyle, instance);
	}
	function forceLayout(ownerDocument) {
		return ownerDocument.documentElement.clientHeight;
	}
	function waitForImageToLoad(resolve) {
		this.addEventListener("load", resolve);
		this.addEventListener("error", resolve);
	}
	function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
		var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
		try {
			var transition = ownerDocument.startViewTransition({
				update: function() {
					var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
					mutationCallback();
					var blockingPromises = [];
					"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
					previousFontLoadingStatus = blockingPromises.length;
					if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
						var suspenseyImage = suspenseyImages[i];
						if (!suspenseyImage.complete) {
							var rect = suspenseyImage.getBoundingClientRect();
							if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
								imgBytes += estimateImageBytes(suspenseyImage);
								if (imgBytes > estimatedBytesWithinLimit) {
									blockingPromises.length = previousFontLoadingStatus;
									break;
								}
								suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
								blockingPromises.push(suspenseyImage);
							}
						}
					}
					if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
						return setTimeout(resolve, 500);
					})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
					layoutCallback();
					if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
					afterMutationCallback();
				},
				types: transitionTypes
			});
			ownerDocument.__reactViewTransition = transition;
			var viewTransitionAnimations = [];
			transition.ready.then(function() {
				for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
					var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
					if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
						viewTransitionAnimations.push(animation);
						animation = effect.getKeyframes();
						for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
							var keyframe = animation[j], w = keyframe.width;
							if (void 0 === pseudoElement) pseudoElement = w;
							else if (pseudoElement !== w) {
								unchangedDimensions = !1;
								break;
							}
							w = keyframe.height;
							if (void 0 === height) height = w;
							else if (height !== w) {
								unchangedDimensions = !1;
								break;
							}
							delete keyframe.width;
							delete keyframe.height;
							"none" === keyframe.transform && delete keyframe.transform;
						}
						unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
					}
				}
				spawnedWorkCallback();
			}, function(error) {
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				try {
					if ("object" === typeof error && null !== error) switch (error.name) {
						case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
					}
					null !== error && errorCallback(error);
				} finally {
					mutationCallback(), layoutCallback(), spawnedWorkCallback();
				}
			});
			transition.finished.finally(function() {
				for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				passiveCallback();
			});
			return transition;
		} catch (x) {
			return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
		}
	}
	function ViewTransitionPseudoElement(pseudo, name) {
		this._scope = document.documentElement;
		this._selector = "::view-transition-" + pseudo + "(" + name + ")";
	}
	ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
		options = "number" === typeof options ? { duration: options } : assign({}, options);
		options.pseudoElement = this._selector;
		return this._scope.animate(keyframes, options);
	};
	ViewTransitionPseudoElement.prototype.getAnimations = function() {
		for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
			var effect = animations[i].effect;
			null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
		}
		return result;
	};
	ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function createViewTransitionInstance(name) {
		return {
			name,
			group: new ViewTransitionPseudoElement("group", name),
			imagePair: new ViewTransitionPseudoElement("image-pair", name),
			old: new ViewTransitionPseudoElement("old", name),
			new: new ViewTransitionPseudoElement("new", name)
		};
	}
	function FragmentInstance(fragmentFiber) {
		this._fragmentFiber = fragmentFiber;
		this._observers = this._eventListeners = null;
	}
	FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
		var signal = null, cleanup = null;
		if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
		null === this._eventListeners && (this._eventListeners = []);
		var listeners = this._eventListeners;
		if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
			var fragmentInstance = this, attachedListener = listener;
			null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
				fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
				"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
			});
			null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
			signal = getAttachOptions(optionsOrUseCapture);
			listeners.push({
				type,
				listener,
				optionsOrUseCapture,
				attachedListener,
				cleanup
			});
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
		}
		this._eventListeners = listeners;
	};
	function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
		var listeners = this._eventListeners;
		if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
			var _listeners$index = listeners[listener];
			optionsOrUseCapture = _listeners$index.attachedListener;
			var cleanup = _listeners$index.cleanup;
			_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
			listeners.splice(listener, 1);
			null !== cleanup && cleanup();
		}
	};
	function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	function getAttachOptions(opts) {
		return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
			capture: opts.capture,
			passive: opts.passive
		} : opts;
	}
	function normalizeListenerOptions(opts) {
		return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
	}
	function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
		if (0 === eventListeners.length) return -1;
		optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
		for (var i = 0; i < eventListeners.length; i++) {
			var item = eventListeners[i];
			if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
		}
		return -1;
	}
	FragmentInstance.prototype.dispatchEvent = function(event) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return !0;
		parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
		var eventListeners = this._eventListeners;
		if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
			var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
			if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i = eventListeners[i];
				temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			}
			parentHostFiber.appendChild(temp);
			event = temp.dispatchEvent(event);
			if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			parentHostFiber.removeChild(temp);
			return event;
		}
		return parentHostFiber.dispatchEvent(event);
	};
	FragmentInstance.prototype.focus = function(focusOptions) {
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
	};
	function setFocusOnFiberIfFocusable(fiber, focusOptions) {
		if (6 === fiber.tag) return !1;
		fiber = getInstanceFromHostFiber(fiber);
		return setFocusIfFocusable(fiber, focusOptions);
	}
	FragmentInstance.prototype.focusLast = function(focusOptions) {
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
		for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
	};
	function collectChildren(child, collection) {
		collection.push(child);
		return !1;
	}
	FragmentInstance.prototype.blur = function() {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
	};
	function blurActiveElementWithinFragment(child, activeElement) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
	}
	FragmentInstance.prototype.observeUsing = function(observer) {
		null === this._observers && (this._observers = /* @__PURE__ */ new Set());
		this._observers.add(observer);
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
	};
	function observeChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.observe(child);
		return !1;
	}
	FragmentInstance.prototype.unobserveUsing = function(observer) {
		var observers = this._observers;
		if (null !== observers && observers.has(observer)) {
			observers.delete(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
			for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
			}
			pendingIntersectionUnobserves.length = observers;
		}
	};
	function unobserveChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.unobserve(child);
		return !1;
	}
	var pendingIntersectionUnobserves = [], intersectionUnobserveScheduled = !1;
	function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
		pendingIntersectionUnobserves.push({
			fragmentInstance,
			observer,
			instance
		});
		intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
			intersectionUnobserveScheduled = !1;
			var pending = pendingIntersectionUnobserves;
			pendingIntersectionUnobserves = [];
			for (var i = 0; i < pending.length; i++) {
				var item = pending[i];
				item.observer.unobserve(item.instance);
			}
		}));
	}
	FragmentInstance.prototype.getClientRects = function() {
		var rects = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
		return rects;
	};
	function collectClientRects(child, rects) {
		if (6 === child.tag) {
			child = child.stateNode;
			var range = child.ownerDocument.createRange();
			range.selectNodeContents(child);
			rects.push.apply(rects, range.getClientRects());
		} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
		return !1;
	}
	FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
	};
	FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
		if (0 === children.length) {
			children = parentHostInstance;
			if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
				a: {
					for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
						if (4 === parentHostFiber.tag) {
							parentHostFiber = parentHostFiber.stateNode.containerInfo;
							break a;
						}
						if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
						parentHostFiber = parentHostFiber.return;
					}
					parentHostFiber = null;
				}
				null != parentHostFiber && (children = parentHostFiber);
			}
			parentHostFiber = this._fragmentFiber;
			var result = parentHostInstance = children.compareDocumentPosition(otherNode);
			children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
			return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		parentHostFiber = getInstanceFromHostFiber(children[0]);
		result = getInstanceFromHostFiber(children[children.length - 1]);
		var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
		if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
		parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
		lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
		parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
		return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
		var otherFiber = getClosestInstanceFromNode(otherNode);
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (precedingBoundaryFiber = !!otherFiber) a: {
				for (; null !== otherFiber;) {
					if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
						precedingBoundaryFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				precedingBoundaryFiber = !1;
			}
			return precedingBoundaryFiber;
		}
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
			if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
			a: {
				otherFiber = fragmentFiber;
				for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
					if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
						otherFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				otherFiber = !1;
			}
			return otherFiber;
		}
		return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
	}
	function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
		var range = textNode.ownerDocument.createRange();
		range.selectNodeContents(textNode);
		textNode = range.getBoundingClientRect();
		window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
	}
	FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
		if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var resolvedAlignToTop = !1 !== alignToTop;
		if (0 === children.length) {
			var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
			hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
			if (null === hostSiblings) return;
			if (6 === hostSiblings.tag) {
				alignToTop = getInstanceFromHostFiber(hostSiblings);
				scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
				return;
			}
			hostSiblings = getInstanceFromHostFiber(hostSiblings);
			if (9 !== hostSiblings.nodeType) {
				if (11 === hostSiblings.nodeType) {
					resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
					null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
					return;
				}
				hostSiblings.scrollIntoView(alignToTop);
			}
		}
		for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
			var child = children[hostSiblings];
			6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
			hostSiblings += resolvedAlignToTop ? -1 : 1;
		}
	};
	function addFragmentHandleToFiber(child, fragmentInstance) {
		child = getInstanceFromHostFiber(child);
		addFragmentHandleToInstance(child, fragmentInstance);
		return !1;
	}
	function addFragmentHandleToInstance(instance, fragmentInstance) {
		instance.reactFragments ??= /* @__PURE__ */ new Set();
		instance.reactFragments.add(fragmentInstance);
	}
	function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
			var _eventListeners$i3 = eventListeners[i$jscomp$0];
			childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
			}
			pendingIntersectionUnobserves.length = writeIdx;
			observer.observe(childInstance);
		}), addFragmentHandleToInstance(childInstance, fragmentInstance));
	}
	function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
			var _eventListeners$i4 = eventListeners[i];
			childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
		}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
	}
	function clearContainerSparingly(container) {
		var nextNode = container.firstChild;
		nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
		for (; nextNode;) {
			var node = nextNode;
			nextNode = nextNode.nextSibling;
			switch (node.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					clearContainerSparingly(node);
					detachDeletedInstance(node);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
			}
			container.removeChild(node);
		}
	}
	function canHydrateInstance(instance, type, props, inRootOrSingleton) {
		for (; 1 === instance.nodeType;) {
			var anyProps = props;
			if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
				if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
			} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
				var name = null == anyProps.name ? null : "" + anyProps.name;
				if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
			} else return instance;
			else if (!instance[internalHoistableMarker]) switch (type) {
				case "meta":
					if (!instance.hasAttribute("itemprop")) break;
					return instance;
				case "link":
					name = instance.getAttribute("rel");
					if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
					else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
					return instance;
				case "style":
					if (instance.hasAttribute("data-precedence")) break;
					return instance;
				case "script":
					name = instance.getAttribute("src");
					if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
					return instance;
				default: return instance;
			}
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) break;
		}
		return null;
	}
	function canHydrateTextInstance(instance, text, inRootOrSingleton) {
		if ("" === text) return null;
		for (; 3 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
		for (; 8 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function isSuspenseInstancePending(instance) {
		return "$?" === instance.data || "$~" === instance.data;
	}
	function isSuspenseInstanceFallback(instance) {
		return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
	}
	function registerSuspenseInstanceRetry(instance, callback) {
		var ownerDocument = instance.ownerDocument;
		if ("$~" === instance.data) instance._reactRetry = callback;
		else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
		else {
			var listener = function() {
				callback();
				ownerDocument.removeEventListener("DOMContentLoaded", listener);
			};
			ownerDocument.addEventListener("DOMContentLoaded", listener);
			instance._reactRetry = listener;
		}
	}
	function getNextHydratable(node) {
		for (; null != node; node = node.nextSibling) {
			var nodeType = node.nodeType;
			if (1 === nodeType || 3 === nodeType) break;
			if (8 === nodeType) {
				nodeType = node.data;
				if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
				if ("/$" === nodeType || "/&" === nodeType) return null;
			}
		}
		return node;
	}
	var previousHydratableOnEnteringScopedSingleton = null;
	function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
		hydrationInstance = hydrationInstance.nextSibling;
		for (var depth = 0; hydrationInstance;) {
			if (8 === hydrationInstance.nodeType) {
				var data = hydrationInstance.data;
				if ("/$" === data || "/&" === data) {
					if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
					depth--;
				} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
			}
			hydrationInstance = hydrationInstance.nextSibling;
		}
		return null;
	}
	function getParentHydrationBoundary(targetInstance) {
		targetInstance = targetInstance.previousSibling;
		for (var depth = 0; targetInstance;) {
			if (8 === targetInstance.nodeType) {
				var data = targetInstance.data;
				if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
					if (0 === depth) return targetInstance;
					depth--;
				} else "/$" !== data && "/&" !== data || depth++;
			}
			targetInstance = targetInstance.previousSibling;
		}
		return null;
	}
	function setFocusIfFocusable(node, focusOptions) {
		function handleFocus() {
			didFocus = !0;
		}
		if (node.ownerDocument.activeElement === node) return !0;
		var didFocus = !1;
		try {
			node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
		} finally {
			node.ownerDocument.removeEventListener("focus", handleFocus, !0);
		}
		return didFocus;
	}
	function requestPostPaintCallback(callback) {
		localRequestAnimationFrame(function() {
			localRequestAnimationFrame(function(time) {
				return callback(time);
			});
		});
	}
	function resolveSingletonInstance(type, props, rootContainerInstance) {
		props = getOwnerDocumentFromRootContainer(rootContainerInstance);
		switch (type) {
			case "html":
				type = props.documentElement;
				if (!type) throw Error(formatProdErrorMessage(452));
				return type;
			case "head":
				type = props.head;
				if (!type) throw Error(formatProdErrorMessage(453));
				return type;
			case "body":
				type = props.body;
				if (!type) throw Error(formatProdErrorMessage(454));
				return type;
			default: throw Error(formatProdErrorMessage(451));
		}
	}
	function releaseSingletonInstance(instance, type, props) {
		for (var propKey in props) {
			var propValue = props[propKey];
			props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
		}
		null != props.dangerouslySetInnerHTML && (instance.textContent = "");
		instance.onclick === noop$1 && (instance.onclick = null);
		detachDeletedInstance(instance);
	}
	function clearSingletonPreambleContribution(instance) {
		for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
		detachDeletedInstance(instance);
	}
	var preloadPropsMap = /* @__PURE__ */ new Map(), preconnectsSet = /* @__PURE__ */ new Set();
	function getHoistableRoot(container) {
		if ("function" === typeof container.getRootNode) {
			var rootNode = container.getRootNode();
			if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
		}
		return 9 === container.nodeType ? container : container.ownerDocument;
	}
	var previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: flushSyncWork,
		r: requestFormReset,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	function flushSyncWork() {
		var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
		return previousWasRendering || wasRendering;
	}
	function requestFormReset(form) {
		var formInst = getInstanceFromNode(form);
		null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
	}
	var globalDocument = "undefined" === typeof document ? null : document;
	function preconnectAs(rel, href, crossOrigin) {
		var ownerDocument = globalDocument;
		if (ownerDocument && "string" === typeof href && href) {
			var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
			limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
			"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
			preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
				rel,
				crossOrigin,
				href
			}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
		}
	}
	function prefetchDNS(href) {
		previousDispatcher.D(href);
		preconnectAs("dns-prefetch", href, null);
	}
	function preconnect(href, crossOrigin) {
		previousDispatcher.C(href, crossOrigin);
		preconnectAs("preconnect", href, crossOrigin);
	}
	function preload(href, as, options) {
		previousDispatcher.L(href, as, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href && as) {
			var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
			"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
			var key = preloadSelector;
			switch (as) {
				case "style":
					key = getStyleKey(href);
					break;
				case "script": key = getScriptKey(href);
			}
			if (!(preloadPropsMap.has(key) || (href = assign({
				rel: "preload",
				href: "image" === as && options && options.imageSrcSet ? void 0 : href,
				as
			}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
				var instance = ownerDocument.createElement("link");
				setInitialProperties(instance, "link", href);
				"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
					clearPendingLoadOnNode(instance);
				});
				markNodeAsHoistable(instance);
				ownerDocument.head.appendChild(instance);
			}
		}
	}
	function preloadModule(href, options) {
		previousDispatcher.m(href, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
			switch (as) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": key = getScriptKey(href);
			}
			if (!preloadPropsMap.has(key) && (href = assign({
				rel: "modulepreload",
				href
			}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
				}
				as = ownerDocument.createElement("link");
				setInitialProperties(as, "link", href);
				markNodeAsHoistable(as);
				ownerDocument.head.appendChild(as);
			}
		}
	}
	function preinitStyle(href, precedence, options) {
		previousDispatcher.S(href, precedence, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
			precedence = precedence || "default";
			var resource = styles.get(key);
			if (!resource) {
				var state = {
					loading: 0,
					preload: null
				};
				if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
				else {
					href = assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options);
					(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
					var link = resource = ownerDocument.createElement("link");
					markNodeAsHoistable(link);
					setInitialProperties(link, "link", href);
					link._p = new Promise(function(resolve, reject) {
						link.onload = resolve;
						link.onerror = reject;
					});
					link.addEventListener("load", function() {
						state.loading |= 1;
					});
					link.addEventListener("error", function() {
						state.loading |= 2;
					});
					state.loading |= 4;
					insertStylesheet(resource, precedence, ownerDocument);
				}
				resource = {
					type: "stylesheet",
					instance: resource,
					count: 1,
					state
				};
				styles.set(key, resource);
			}
		}
	}
	function preinitScript(src, options) {
		previousDispatcher.X(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function preinitModuleScript(src, options) {
		previousDispatcher.M(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0,
				type: "module"
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function getResource(type, currentProps, pendingProps, currentResource) {
		var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
		if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
		switch (type) {
			case "meta":
			case "title": return null;
			case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
					type = getStyleKey(pendingProps.href);
					var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
					resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
						rel: "preload",
						as: "style",
						href: pendingProps.href,
						crossOrigin: pendingProps.crossOrigin,
						integrity: pendingProps.integrity,
						media: pendingProps.media,
						hrefLang: pendingProps.hrefLang,
						referrerPolicy: pendingProps.referrerPolicy
					}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
					if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
					return resource$269;
				}
				if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
				return null;
			case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(formatProdErrorMessage(444, type));
		}
	}
	function getStyleKey(href) {
		return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
	}
	function getStylesheetSelectorFromKey(key) {
		return "link[rel=\"stylesheet\"][" + key + "]";
	}
	function stylesheetPropsFromRawProps(rawProps) {
		return assign({}, rawProps, {
			"data-precedence": rawProps.precedence,
			precedence: null
		});
	}
	function preloadStylesheet(ownerDocument, key, preloadProps, state) {
		if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
			if (!0 !== key[internalLoadPendingKey]) {
				state.loading = 1;
				return;
			}
		} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
		state.preload = key;
		key.addEventListener("load", function() {
			return state.loading |= 1;
		});
		key.addEventListener("error", function() {
			return state.loading |= 2;
		});
	}
	function getScriptKey(src) {
		return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
	}
	function getScriptSelectorFromKey(key) {
		return "script[async]" + key;
	}
	function acquireResource(hoistableRoot, resource, props) {
		resource.count++;
		if (null === resource.instance) switch (resource.type) {
			case "style":
				var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
				if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
				var styleProps = assign({}, props, {
					"data-href": props.href,
					"data-precedence": props.precedence,
					href: null,
					precedence: null
				});
				instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
				markNodeAsHoistable(instance);
				setInitialProperties(instance, "style", styleProps);
				insertStylesheet(instance, props.precedence, hoistableRoot);
				return resource.instance = instance;
			case "stylesheet":
				styleProps = getStyleKey(props.href);
				var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
				if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
				instance = stylesheetPropsFromRawProps(props);
				(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
				instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
				markNodeAsHoistable(instance$274);
				var linkInstance = instance$274;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance$274, "link", instance);
				resource.state.loading |= 4;
				insertStylesheet(instance$274, props.precedence, hoistableRoot);
				return resource.instance = instance$274;
			case "script":
				instance$274 = getScriptKey(props.src);
				if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
				instance = props;
				if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
				hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
				styleProps = hoistableRoot.createElement("script");
				markNodeAsHoistable(styleProps);
				setInitialProperties(styleProps, "link", instance);
				hoistableRoot.head.appendChild(styleProps);
				return resource.instance = styleProps;
			case "void": return null;
			default: throw Error(formatProdErrorMessage(443, resource.type));
		}
		else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
		return resource.instance;
	}
	function insertStylesheet(instance, precedence, root) {
		for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.dataset.precedence === precedence) prior = node;
			else if (prior !== last) break;
		}
		prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
	}
	function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
		stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
		stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
		stylesheetProps.title ??= preloadProps.title;
	}
	function adoptPreloadPropsForScript(scriptProps, preloadProps) {
		scriptProps.crossOrigin ??= preloadProps.crossOrigin;
		scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
		scriptProps.integrity ??= preloadProps.integrity;
	}
	var tagCaches = null;
	function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
		if (null === tagCaches) {
			var cache = /* @__PURE__ */ new Map();
			var caches = tagCaches = /* @__PURE__ */ new Map();
			caches.set(ownerDocument, cache);
		} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
		if (cache.has(type)) return cache;
		cache.set(type, null);
		ownerDocument = ownerDocument.getElementsByTagName(type);
		for (caches = 0; caches < ownerDocument.length; caches++) {
			var node = ownerDocument[caches];
			if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
				var nodeKey = node.getAttribute(keyAttribute) || "";
				nodeKey = type + nodeKey;
				var existing = cache.get(nodeKey);
				existing ? existing.push(node) : cache.set(nodeKey, [node]);
			}
		}
		return cache;
	}
	function mountHoistable(hoistableRoot, type, instance) {
		hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
		hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
	}
	function isHostHoistableType(type, props, hostContext) {
		if (1 === hostContext || null != props.itemProp) return !1;
		switch (type) {
			case "meta":
			case "title": return !0;
			case "style":
				if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
				return !0;
			case "link":
				if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
				switch (props.rel) {
					case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
					default: return !0;
				}
			case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
		}
		return !1;
	}
	function maySuspendCommit(type, props) {
		return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
	}
	function preloadResource(resource) {
		return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
	}
	function estimateImageBytes(instance) {
		return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
	}
	function suspendInstance(state, instance) {
		"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
	}
	function suspendResource(state, hoistableRoot, resource, props) {
		if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
			if (null === resource.instance) {
				var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
				if (instance) {
					hoistableRoot = instance._p;
					null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
					resource.state.loading |= 4;
					resource.instance = instance;
					markNodeAsHoistable(instance);
					return;
				}
				instance = hoistableRoot.ownerDocument || hoistableRoot;
				props = stylesheetPropsFromRawProps(props);
				(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
				instance = instance.createElement("link");
				markNodeAsHoistable(instance);
				var linkInstance = instance;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance, "link", props);
				resource.instance = instance;
			}
			null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
			state.stylesheets.set(resource, hoistableRoot);
			(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
		}
	}
	var estimatedBytesWithinLimit = 0;
	function waitForCommitToBeReady(state, timeoutOffset) {
		state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
		return 0 < state.count || 0 < state.imgCount ? function(commit) {
			var stylesheetTimer = setTimeout(function() {
				state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
				if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, 6e4 + timeoutOffset);
			0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
			var imgTimer = setTimeout(function() {
				state.waitingForImages = !1;
				if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
			state.unsuspend = commit;
			return function() {
				state.unsuspend = null;
				clearTimeout(stylesheetTimer);
				clearTimeout(imgTimer);
			};
		} : null;
	}
	function checkIfFullyUnsuspended(state) {
		if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
			if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
			else if (state.unsuspend) {
				var unsuspend = state.unsuspend;
				state.unsuspend = null;
				unsuspend();
			}
		}
	}
	function onUnsuspend() {
		this.count--;
		checkIfFullyUnsuspended(this);
	}
	function onUnsuspendImg() {
		this.imgCount--;
		checkIfFullyUnsuspended(this);
	}
	var precedencesByRoot = null;
	function insertSuspendedStylesheets(state, resources) {
		state.stylesheets = null;
		null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
	}
	function insertStylesheetIntoRoot(root, resource) {
		if (!(resource.state.loading & 4)) {
			var precedences = precedencesByRoot.get(root);
			if (precedences) var last = precedences.get(null);
			else {
				precedences = /* @__PURE__ */ new Map();
				precedencesByRoot.set(root, precedences);
				for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
					var node = nodes[i];
					if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
				}
				last && precedences.set(null, last);
			}
			nodes = resource.instance;
			node = nodes.getAttribute("data-precedence");
			i = precedences.get(node) || last;
			i === last && precedences.set(null, nodes);
			precedences.set(node, nodes);
			this.count++;
			last = onUnsuspend.bind(this);
			nodes.addEventListener("load", last);
			nodes.addEventListener("error", last);
			i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
			resource.state.loading |= 4;
		}
	}
	var HostTransitionContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Provider: null,
		Consumer: null,
		_currentValue: sharedNotPendingObject,
		_currentValue2: sharedNotPendingObject,
		_threadCount: 0
	};
	function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
		this.tag = 1;
		this.containerInfo = containerInfo;
		this.pingCache = this.current = this.pendingChildren = null;
		this.timeoutHandle = -1;
		this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
		this.callbackPriority = 0;
		this.expirationTimes = createLaneMap(-1);
		this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
		this.entanglements = createLaneMap(0);
		this.hiddenUpdates = createLaneMap(null);
		this.identifierPrefix = identifierPrefix;
		this.onUncaughtError = onUncaughtError;
		this.onCaughtError = onCaughtError;
		this.onRecoverableError = onRecoverableError;
		this.pooledCache = null;
		this.pooledCacheLanes = 0;
		this.formState = formState;
		this.transitionTypes = null;
		this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
		containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
		tag = 1;
		!0 === isStrictMode && (tag |= 24);
		isStrictMode = createFiberImplClass(3, null, null, tag);
		containerInfo.current = isStrictMode;
		isStrictMode.stateNode = containerInfo;
		tag = createCache();
		tag.refCount++;
		containerInfo.pooledCache = tag;
		tag.refCount++;
		isStrictMode.memoizedState = {
			element: initialChildren,
			isDehydrated: hydrate,
			cache: tag
		};
		initializeUpdateQueue(isStrictMode);
		return containerInfo;
	}
	function getContextForSubtree(parentComponent) {
		if (!parentComponent) return emptyContextObject;
		parentComponent = emptyContextObject;
		return parentComponent;
	}
	function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
		parentComponent = getContextForSubtree(parentComponent);
		null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
		container = createUpdate(lane);
		container.payload = { element };
		callback = void 0 === callback ? null : callback;
		null !== callback && (container.callback = callback);
		element = enqueueUpdate(rootFiber, container, lane);
		null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
	}
	function markRetryLaneImpl(fiber, retryLane) {
		fiber = fiber.memoizedState;
		if (null !== fiber && null !== fiber.dehydrated) {
			var a = fiber.retryLane;
			fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
		}
	}
	function markRetryLaneIfNotHydrated(fiber, retryLane) {
		markRetryLaneImpl(fiber, retryLane);
		(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
	}
	function attemptContinuousHydration(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var root = enqueueConcurrentRenderForLane(fiber, 67108864);
			null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
			markRetryLaneIfNotHydrated(fiber, 67108864);
		}
	}
	function attemptHydrationAtCurrentPriority(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var lane = requestUpdateLane();
			lane = getBumpedLaneForHydrationByLane(lane);
			var root = enqueueConcurrentRenderForLane(fiber, lane);
			null !== root && scheduleUpdateOnFiber(root, fiber, lane);
			markRetryLaneIfNotHydrated(fiber, lane);
		}
	}
	var _enabled = !0;
	function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (_enabled) {
			var blockedOn = findInstanceBlockingEvent(nativeEvent);
			if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
			else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
			else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
				for (; null !== blockedOn;) {
					var fiber = getInstanceFromNode(blockedOn);
					if (null !== fiber) switch (fiber.tag) {
						case 3:
							fiber = fiber.stateNode;
							if (fiber.current.memoizedState.isDehydrated) {
								var lanes = getHighestPriorityLanes(fiber.pendingLanes);
								if (0 !== lanes) {
									var root = fiber;
									root.pendingLanes |= 2;
									for (root.entangledLanes |= 2; lanes;) {
										var lane = 1 << 31 - clz32(lanes);
										root.entanglements[1] |= lane;
										lanes &= ~lane;
									}
									ensureRootIsScheduled(fiber);
									0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
								}
							}
							break;
						case 31:
						case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
					}
					fiber = findInstanceBlockingEvent(nativeEvent);
					null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
					if (fiber === blockedOn) break;
					blockedOn = fiber;
				}
				null !== blockedOn && nativeEvent.stopPropagation();
			} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
		}
	}
	function findInstanceBlockingEvent(nativeEvent) {
		nativeEvent = getEventTarget(nativeEvent);
		return findInstanceBlockingTarget(nativeEvent);
	}
	var return_targetInst = null;
	function findInstanceBlockingTarget(targetNode) {
		return_targetInst = null;
		targetNode = getClosestInstanceFromNode(targetNode);
		if (null !== targetNode) {
			var nearestMounted = getNearestMountedFiber(targetNode);
			if (null === nearestMounted) targetNode = null;
			else {
				var tag = nearestMounted.tag;
				if (13 === tag) {
					targetNode = getSuspenseInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (31 === tag) {
					targetNode = getActivityInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (3 === tag) {
					if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					targetNode = null;
				} else nearestMounted !== targetNode && (targetNode = null);
			}
		}
		return_targetInst = targetNode;
		return null;
	}
	function getEventPriority(domEventName) {
		switch (domEventName) {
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
			case "selectstart": return 2;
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
			case "pointerleave": return 8;
			case "message": switch (getCurrentPriorityLevel()) {
				case ImmediatePriority: return 2;
				case UserBlockingPriority: return 8;
				case NormalPriority$1:
				case LowPriority: return 32;
				case IdlePriority: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var hasScheduledReplayAttempt = !1, queuedFocus = null, queuedDrag = null, queuedMouse = null, queuedPointers = /* @__PURE__ */ new Map(), queuedPointerCaptures = /* @__PURE__ */ new Map(), queuedExplicitHydrationTargets = [], discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function clearIfContinuousEvent(domEventName, nativeEvent) {
		switch (domEventName) {
			case "focusin":
			case "focusout":
				queuedFocus = null;
				break;
			case "dragenter":
			case "dragleave":
				queuedDrag = null;
				break;
			case "mouseover":
			case "mouseout":
				queuedMouse = null;
				break;
			case "pointerover":
			case "pointerout":
				queuedPointers.delete(nativeEvent.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
		}
	}
	function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
			blockedOn,
			domEventName,
			eventSystemFlags,
			nativeEvent,
			targetContainers: [targetContainer]
		}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
		existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
		blockedOn = existingQueuedEvent.targetContainers;
		null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
		return existingQueuedEvent;
	}
	function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		switch (domEventName) {
			case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "pointerover":
				var pointerId = nativeEvent.pointerId;
				queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
				return !0;
			case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
		}
		return !1;
	}
	function attemptExplicitHydrationTarget(queuedTarget) {
		var targetInst = getClosestInstanceFromNode(queuedTarget.target);
		if (null !== targetInst) {
			var nearestMounted = getNearestMountedFiber(targetInst);
			if (null !== nearestMounted) {
				if (targetInst = nearestMounted.tag, 13 === targetInst) {
					if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (31 === targetInst) {
					if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
					queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					return;
				}
			}
		}
		queuedTarget.blockedOn = null;
	}
	function attemptReplayContinuousQueuedEvent(queuedEvent) {
		if (null !== queuedEvent.blockedOn) return !1;
		for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
			var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
			if (null === nextBlockedOn) {
				nextBlockedOn = queuedEvent.nativeEvent;
				var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
				currentReplayingEvent = nativeEventClone;
				nextBlockedOn.target.dispatchEvent(nativeEventClone);
				currentReplayingEvent = null;
			} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
			targetContainers.shift();
		}
		return !0;
	}
	function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
		attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
	}
	function replayUnblockedEvents() {
		hasScheduledReplayAttempt = !1;
		null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
		null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
		null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
		queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
		queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
	}
	function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
		queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
	}
	var lastScheduledReplayQueue = null;
	function scheduleReplayQueueIfNeeded(formReplayingQueue) {
		lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
			lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
			for (var i = 0; i < formReplayingQueue.length; i += 3) {
				var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
				if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
				else break;
				var formInst = getInstanceFromNode(form);
				null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
					pending: !0,
					data: formData,
					method: form.method,
					action: submitterOrAction
				}, submitterOrAction, formData));
			}
		}));
	}
	function retryIfBlockedOn(unblocked) {
		function unblock(queuedEvent) {
			return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
		}
		null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
		null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
		null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
		queuedPointers.forEach(unblock);
		queuedPointerCaptures.forEach(unblock);
		for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
			var queuedTarget = queuedExplicitHydrationTargets[i];
			queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
		}
		for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
		i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
		if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
			var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
			if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
			else if (formProps) {
				var action = null;
				if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
					if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
					else if (null !== findInstanceBlockingTarget(form)) continue;
				} else action = formProps.action;
				"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
				scheduleReplayQueueIfNeeded(i);
			}
		}
	}
	function defaultOnDefaultTransitionIndicator() {
		function handleNavigate(event) {
			event.canIntercept && "react-transition" === event.info && event.intercept({
				handler: function() {
					return new Promise(function(resolve) {
						return pendingResolve = resolve;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function handleNavigateComplete() {
			null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			isCancelled || setTimeout(startFakeNavigation, 20);
		}
		function startFakeNavigation() {
			if (!isCancelled && !navigation.transition) {
				var currentEntry = navigation.currentEntry;
				currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
					state: currentEntry.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if ("object" === typeof navigation) {
			var isCancelled = !1, pendingResolve = null;
			navigation.addEventListener("navigate", handleNavigate);
			navigation.addEventListener("navigatesuccess", handleNavigateComplete);
			navigation.addEventListener("navigateerror", handleNavigateComplete);
			setTimeout(startFakeNavigation, 100);
			return function() {
				isCancelled = !0;
				navigation.removeEventListener("navigate", handleNavigate);
				navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
				navigation.removeEventListener("navigateerror", handleNavigateComplete);
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			};
		}
	}
	function ReactDOMRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
		var root = this._internalRoot;
		if (null === root) throw Error(formatProdErrorMessage(409));
		updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
	};
	ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
		var root = this._internalRoot;
		if (null !== root) {
			this._internalRoot = null;
			var container = root.containerInfo;
			updateContainerImpl(root.current, 2, null, root, null, null);
			flushSyncWork$1();
			container[internalContainerInstanceKey] = null;
		}
	};
	function ReactDOMHydrationRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
		if (target) {
			var updatePriority = resolveUpdatePriority();
			target = {
				blockedOn: null,
				target,
				priority: updatePriority
			};
			for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
			queuedExplicitHydrationTargets.splice(i, 0, target);
			0 === i && attemptExplicitHydrationTarget(target);
		}
	};
	var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
	if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
	ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
		var fiber = componentOrElement._reactInternals;
		if (void 0 === fiber) {
			if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
			componentOrElement = Object.keys(componentOrElement).join(",");
			throw Error(formatProdErrorMessage(268, componentOrElement));
		}
		componentOrElement = findCurrentFiberUsingSlowPath(fiber);
		componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
		componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
		return componentOrElement;
	};
	var internals$jscomp$inline_2586 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: ReactSharedInternals,
		reconcilerVersion: "19.3.1"
	};
	if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
		var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
			rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
		} catch (err) {}
	}
	exports.createRoot = function(container, options) {
		if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
		var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
		null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
		options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
		container[internalContainerInstanceKey] = options.current;
		listenToAllSupportedEvents(container);
		return new ReactDOMRoot(options);
	};
}));
// node_modules/react-dom/client.js
var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_client_production();
}));
// src/core/content.ts
var import_react = require_react();
var import_client = require_client();
var STATS$1 = [
	"str",
	"dex",
	"vit",
	"ene"
];
/** 자료의 문제를 모두 찾아 돌려준다. 빈 배열이면 정상 */
function checkContent(c) {
	const errors = [];
	const ids = (where, list) => {
		const seen = /* @__PURE__ */ new Set();
		for (const { id } of list) {
			if (typeof id !== "string" || !/^[a-z][a-z0-9-]*$/.test(id)) errors.push(`${where}: 쓸 수 없는 ID "${id}"`);
			if (seen.has(id)) errors.push(`${where}: 겹치는 ID "${id}"`);
			seen.add(id);
		}
		return seen;
	};
	const ages = ids("시대", c.ages);
	if (new Set(c.ages.map((a) => a.order)).size !== c.ages.length) errors.push("시대: 순서(order)가 겹친다");
	ids("시나리오", c.scenarios);
	for (const s of c.scenarios) {
		const factions = ids(`${s.id} 세력`, s.factions);
		ids(`${s.id} 도시`, s.cities);
		if (!factions.has(s.playerFactionId)) errors.push(`${s.id}: 없는 플레이어 세력 "${s.playerFactionId}"`);
		if (!s.cities.some((x) => x.ownerId === s.playerFactionId)) errors.push(`${s.id}: 플레이어의 도시가 없다`);
		for (const x of [...s.factions, ...s.cities]) if (!ages.has(x.ageId)) errors.push(`${s.id} ${x.id}: 없는 시대 "${x.ageId}"`);
		for (const x of s.cities) if (x.ownerId !== null && !factions.has(x.ownerId)) errors.push(`${s.id} ${x.id}: 없는 세력 "${x.ownerId}"`);
	}
	const integer = (n, min) => Number.isInteger(n) && n >= min;
	const resources = ids("자원", c.resources);
	ids("건물", c.buildings);
	const buildings = new Map(c.buildings.map((b) => [b.id, b]));
	const techs = ids("연구", c.techs);
	const speeds = [
		"buildSpeed",
		"researchSpeed",
		"trainSpeed"
	];
	const stats = /* @__PURE__ */ new Set([
		"store",
		"popCap",
		"popGrow",
		"heroLuck",
		"shopLuck",
		"enhanceMax",
		"beds",
		...speeds
	]);
	const techStats = /* @__PURE__ */ new Set([
		...speeds,
		"attack",
		"defense",
		"front:attack",
		"front:defense",
		"back:attack",
		"back:defense",
		"marchSpeed",
		"cityDefense",
		"troopCap",
		"revive"
	]);
	const checkEffects = (where, effects, known) => {
		for (const { stat, value } of effects) {
			if (!known.has(stat)) errors.push(`${where}: 없는 효과 "${stat}"`);
			if (!integer(value, 1)) errors.push(`${where}: 잘못된 효과 값 "${stat}"`);
		}
	};
	const checkStep = (where, step) => {
		for (const [id, amount] of Object.entries(step.cost)) {
			if (!resources.has(id)) errors.push(`${where}: 없는 자원 "${id}"`);
			if (!integer(amount, 1)) errors.push(`${where}: 잘못된 비용 "${id}"`);
		}
		if (!integer(step.time, 1)) errors.push(`${where}: 잘못된 시간(time)`);
		for (const req of step.requires) if (req.type === "building") {
			const target = buildings.get(req.id);
			if (!target) errors.push(`${where}: 없는 건물 "${req.id}"`);
			else if (!integer(req.level, 1) || req.level > target.levels.length) errors.push(`${where}: 없는 레벨 "${req.id} Lv.${req.level}"`);
		} else if (req.type === "population") {
			if (!integer(req.min, 1)) errors.push(`${where}: 잘못된 인구 조건`);
		} else if (!(req.type === "age" ? ages : techs).has(req.id)) errors.push(`${where}: 없는 ${req.type === "age" ? "시대" : "연구"} "${req.id}"`);
	};
	for (const r of c.resources) {
		stats.add(`produce:${r.id}`);
		stats.add(`find:${r.id}`);
		techStats.add(`boost:${r.id}`);
		if (!ages.has(r.ageId)) errors.push(`${r.id}: 없는 시대 "${r.ageId}"`);
		if (!integer(r.realm ?? 0, 0)) errors.push(`${r.id}: 잘못된 다른 성의 수입(realm)`);
		if (!integer(r.start, 0)) errors.push(`${r.id}: 잘못된 시작 수량(start)`);
	}
	for (const b of c.buildings) stats.add(`drill:${b.id}`);
	for (const b of c.buildings) {
		if (!b.levels.length) errors.push(`${b.id}: 레벨이 없다`);
		if (!integer(b.startLevel, 0) || b.startLevel > b.levels.length) errors.push(`${b.id}: 잘못된 시작 레벨(startLevel)`);
		if (!integer(b.size, 1)) errors.push(`${b.id}: 잘못된 크기(size)`);
		for (const [i, p] of b.plots.entries()) {
			if (!integer(p.x, 0) || !integer(p.y, 0) || !integer(p.town, 1) || Math.max(p.x, p.y) + b.size > c.rules.village) errors.push(`${b.id}: 잘못된 자리 ${i + 1}`);
			if (c.buildings.some((o) => o.plots.some((q) => p !== q && p.x < q.x + o.size && q.x < p.x + b.size && p.y < q.y + o.size && q.y < p.y + b.size))) errors.push(`${b.id}: 다른 자리와 겹친다 ${i + 1}`);
		}
		if (b.startLevel && !b.plots.length) errors.push(`${b.id}: 처음부터 있는데 자리가 없다`);
		for (const [i, level] of b.levels.entries()) {
			const where = `${b.id} Lv.${i + 1}`;
			checkStep(where, level);
			checkEffects(where, level.effects, stats);
		}
	}
	const kinds = ids("자원지 종류", c.siteKinds);
	for (const k of c.siteKinds) {
		if (!resources.has(k.resourceId)) errors.push(`${k.id}: 없는 자원 "${k.resourceId}"`);
		if (!k.levels.length || k.levels.some((x, i) => !integer(x.perMinute, (k.levels[i - 1]?.perMinute ?? 0) + 1) || !integer(x.reserve, (k.levels[i - 1]?.reserve ?? 0) + 1))) errors.push(`${k.id}: 레벨이 오를수록 매장량과 생산량이 많아야 한다`);
	}
	const firstAge = Math.min(...c.ages.map((a) => a.order));
	for (const a of c.ages) {
		if (a.order > firstAge && !(a.nation && a.city)) errors.push(`${a.id}: 발전 조건이 없다`);
		for (const [who, step] of [["나라", a.nation], ["도시", a.city]]) if (step) checkStep(`${a.id} ${who}`, step);
	}
	for (const x of c.techs) {
		if (!ages.has(x.ageId)) errors.push(`${x.id}: 없는 시대 "${x.ageId}"`);
		checkStep(x.id, x);
		checkEffects(x.id, x.effects, techStats);
		if (x.raceId && !c.races.some((r) => r.id === x.raceId)) errors.push(`${x.id}: 없는 종족 "${x.raceId}"`);
	}
	const rules = c.rules;
	for (const [key, min] of [
		["buildQueue", 1],
		["researchQueue", 1],
		["startPopulation", 0],
		["village", 1],
		["trainQueue", 1],
		["castleLevel", 0],
		["castleAge", 0],
		["heroXp", 1],
		["heroMaxLevel", 1],
		["heroesPerCity", 2],
		["tavernOffers", 1],
		["tavernSeconds", 1],
		["rerollFree", 0],
		["rerollGold", 1],
		["marketSeconds", 1],
		["marketSwing", 0],
		["marketFee", 0],
		["foreignSpeed", 0],
		["pleaChance", 0],
		["pleaMax", 0],
		["pleaWait", 1],
		["pleaRefuse", 0],
		["pleaFail", 0],
		["tradeFavor", 1],
		["tradeSeconds", 0],
		["proposeFavor", 1],
		["offerFavor", 1],
		["refuseFavor", 0],
		["offerChance", 0],
		["breakFavor", 0],
		["breakChance", 0],
		["fadeSeconds", 1],
		["allyMax", 0],
		["leagueMin", 1],
		["leagueShare", 0],
		["leagueAidMax", 0],
		["vassalShare", 0],
		["vassalAidMax", 0],
		["vassalFavor", 0],
		["siteBack", 1],
		["siteCells", 1],
		["upkeepCity", 0],
		["upkeepFar", 1],
		["upkeepMax", 0],
		["eventChance", 0],
		["realmHeal", 0],
		["foeChance", 0],
		["foeMax", 0],
		["foeSeconds", 1],
		["foeRaid", 0],
		["foeTown", 0],
		["raidLoss", 0],
		["wallBase", 1],
		["wallLevel", 0],
		["wallHit", 1],
		["wallHeal", 0],
		["shieldSeconds", 0],
		["captiveChance", 0],
		["scoutGold", 0],
		["scoutSpeed", 1],
		["scoutSeconds", 1],
		["realmWars", 0],
		["realmWarChance", 0],
		["realmPactChance", 0],
		["realmPactMax", 0],
		["realmRise", 0],
		["daySeconds", 1],
		["sunBonus", 0],
		["restFrom", 0],
		["restTo", 0],
		["rallyMax", 1],
		["bagMax", 1],
		["shopOffers", 1],
		["enhanceBonus", 0],
		["enhanceSure", 0]
	]) if (!integer(rules[key], min)) errors.push(`규칙: 잘못된 ${key}`);
	for (const [name, prices] of [["건설 칸", rules.slotPrices.build], ["연구 칸", rules.slotPrices.research]]) for (const [i, price] of prices.entries()) for (const [id, n] of Object.entries(price)) if (!resources.has(id) || !integer(n, 1)) errors.push(`규칙: 잘못된 ${name} 값 ${i + 1}`);
	for (const key of [
		"refundStarted",
		"retreat",
		"captureKeep",
		"sellRate",
		"leagueAid",
		"vassalAid",
		"lossShare",
		"woundShare",
		"healCost",
		"healTime"
	]) if (!(rules[key] >= 0 && rules[key] <= 1)) errors.push(`규칙: 잘못된 ${key}`);
	ids("돌발 사건", c.events);
	for (const e of c.events) for (const x of e.choices) {
		for (const [id, n] of Object.entries({
			...x.cost,
			...x.gain
		})) if (!resources.has(id) || !integer(n, 1)) errors.push(`${e.id}: 잘못된 자원 "${id}"`);
		if (x.chance !== void 0 && !x.fail) errors.push(`${e.id}: 실패했을 때의 말이 없다`);
	}
	const units = ids("병종", c.units);
	for (const u of c.units) {
		if (!buildings.has(u.buildingId)) errors.push(`${u.id}: 없는 훈련소 "${u.buildingId}"`);
		if (!ages.has(u.ageId)) errors.push(`${u.id}: 없는 시대 "${u.ageId}"`);
		for (const [key, min] of [
			["attack", 1],
			["defense", 0],
			["hp", 1],
			["speed", 1],
			["time", 1],
			["population", 0]
		]) if (!integer(u[key], min)) errors.push(`${u.id}: 잘못된 ${key}`);
		for (const [id, amount] of Object.entries(u.cost)) {
			if (!resources.has(id)) errors.push(`${u.id}: 없는 자원 "${id}"`);
			if (!integer(amount, 1)) errors.push(`${u.id}: 잘못된 비용 "${id}"`);
		}
	}
	const roles = ids("영웅 유형", c.roles), races = ids("종족", c.races), classes = ids("직업", c.classes);
	const mixed = (where, effects) => {
		for (const { stat, value } of effects) if (!techStats.has(stat) || !Number.isInteger(value) || value === 0 || value < -50) errors.push(`${where}: 잘못된 효과 "${stat}"`);
	};
	for (const id of ["attack", "finance"]) if (c.races.length && !roles.has(id)) errors.push(`영웅 유형: 시작 영웅의 유형 "${id}"가 없다`);
	if (!(rules.heroRatio >= 0)) errors.push("규칙: 잘못된 heroRatio");
	for (const u of units) techStats.add(`unit:${u}`);
	for (const r of c.races) {
		for (const [id, name] of Object.entries(r.troops)) if (!units.has(id) || !name) errors.push(`${r.id}: 잘못된 병종 이름 "${id}"`);
		mixed(r.id, r.effects);
		if (r.sun !== "day" && r.sun !== "night") errors.push(`${r.id}: 힘을 내는 때가 없다`);
		if (!r.classes.length || r.classes.some((x) => !classes.has(x))) errors.push(`${r.id}: 잘못된 직업`);
		if (!r.names.m.length || !r.names.f.length) errors.push(`${r.id}: 영웅의 이름이 없다`);
	}
	for (const r of c.roles) for (const [key, g] of [["troopCap", r.troopCap], ...Object.entries(r.effects)]) if (!integer(g.base, key === "troopCap" ? 1 : 0) || !integer(g.perLevel, key === "troopCap" ? 1 : 0)) errors.push(`${r.id}: 잘못된 ${key}`);
	for (const x of c.classes) {
		mixed(x.id, x.effects);
		if (STATS$1.some((s) => !integer(x.stats[s], 1)) || STATS$1.reduce((n, s) => n + x.stats[s], 0) !== 100 || !Object.keys(x.attack).length) errors.push(`${x.id}: 잘못된 능력치 비율`);
	}
	for (const [i, g] of c.grades.entries()) {
		const last = c.grades[i - 1];
		if (!integer(g.points, 4) || !integer(g.perLevel, 1) || last && (g.points <= last.points || g.perLevel <= last.perLevel)) errors.push(`등급 ${g.name}: 아래 등급보다 세야 한다`);
		for (const [id, n] of Object.entries(g.cost)) if (!resources.has(id) || !integer(n, 1)) errors.push(`등급 ${g.name}: 잘못된 비용`);
	}
	if (rules.enhanceOdds.some((n) => !(n > 0 && n <= 100))) errors.push("규칙: 잘못된 enhanceOdds");
	ids("장비", c.itemKinds);
	if (new Set(c.options.map((o) => o.id)).size < c.options.length) errors.push("옵션: 겹치는 ID");
	for (const k of c.itemKinds) if (!k.slot || k.classId && !classes.has(k.classId) || !integer(k.attack, 0) || !integer(k.defense, 0) || k.attack + k.defense < 1) errors.push(`${k.id}: 잘못된 장비`);
	for (const o of c.options) if (!integer(o.max, 1) || !integer(o.cap, o.max)) errors.push(`${o.id}: 잘못된 옵션 상한`);
	for (const [i, g] of c.itemGrades.entries()) if (!integer(g.options, 1) || g.options > c.options.length || !integer(g.price, 1) || !integer(g.enhance, 1) || !(g.power > (c.itemGrades[i - 1]?.power ?? 0) && g.option > 0)) errors.push(`장비 등급 ${g.name}: 잘못된 값`);
	if (c.races.length && c.grades.length < 2) errors.push("등급: 시작 영웅의 등급이 없다");
	for (const s of c.scenarios) {
		for (const x of s.cities) {
			if (!integer(x.x, 0) || !integer(x.y, 0)) errors.push(`${s.id} ${x.id}: 잘못된 위치`);
			for (const [id, n] of Object.entries(x.troops)) if (!units.has(id) || !integer(n, 1)) errors.push(`${s.id} ${x.id}: 잘못된 주둔군 "${id}"`);
		}
		for (const x of s.sites) {
			if (s.cities.some((y) => y.id === x.id) || s.sites.some((y) => y !== x && y.id === x.id)) errors.push(`${s.id}: 겹치는 자원지 ID "${x.id}"`);
			if (!kinds.has(x.kindId)) errors.push(`${s.id} ${x.id}: 없는 자원지 종류 "${x.kindId}"`);
			if (!integer(x.x, 0) || !integer(x.y, 0) || !c.siteKinds.find((k) => k.id === x.kindId)?.levels[x.level - 1] || !s.monsters.some((m) => !m.boss)) errors.push(`${s.id} ${x.id}: 잘못된 자원지`);
		}
		for (const m of ids(`${s.id} 몬스터`, s.monsters)) if ([
			...s.cities,
			...s.sites,
			...s.realms
		].some((y) => y.id === m) || units.has(m)) errors.push(`${s.id}: 겹치는 몬스터 ID "${m}"`);
		ids(`${s.id} 다른 성`, s.realms);
		const spots = /* @__PURE__ */ new Map();
		for (const p of [
			...s.cities,
			...s.sites,
			...s.monsters,
			...s.realms
		]) {
			const at = `${p.x},${p.y}`;
			if (spots.has(at)) errors.push(`${s.id} ${p.id}: ${spots.get(at)}와 위치가 겹친다`);
			spots.set(at, p.id);
		}
		for (const r of s.realms) if (!r.name || !races.has(r.raceId) || !integer(r.level, 1) || !(r.pace > 0) || !integer(r.x, 0) || !integer(r.y, 0) || [...s.cities, ...s.sites].some((y) => y.id === r.id)) errors.push(`${s.id} ${r.id}: 잘못된 성`);
		for (const m of s.monsters) if ([
			["level", 1],
			["boss", 0],
			["count", 1],
			["attack", 1],
			["hp", 1],
			["xp", 1],
			["gold", 1],
			["spoils", 1],
			["drops", 1],
			["respawn", 1],
			["minHeroes", 1],
			["x", 0],
			["y", 0]
		].some(([k, min]) => !integer(m[k], min)) || m.boss > c.bossTitles.length || m.minHeroes > rules.rallyMax || m.minHeroes > 1 && !m.boss || m.odds.length !== c.itemGrades.length || !m.odds.some((n) => n > 0)) errors.push(`${s.id} ${m.id}: 잘못된 몬스터`);
		for (const f of s.factions) if (!races.has(f.raceId)) errors.push(`${s.id} ${f.id}: 없는 종족 "${f.raceId}"`);
	}
	return errors.length ? errors : unreachable(c);
}
/** 처음부터 할 수 있는 것을 모두 해 나가며, 끝내 할 수 없는 건물 레벨, 연구, 시대를 찾는다 */
function unreachable(c) {
	const starts = new Map(c.resources.map((r) => [r.id, r.start]));
	const built = new Map(c.buildings.map((b) => [b.id, b.startLevel]));
	const known = /* @__PURE__ */ new Set();
	const ages = c.ages.toSorted((a, b) => a.order - b.order);
	let age = 0;
	for (let more = true; more;) {
		more = false;
		const totals = new Map(c.siteKinds.map((k) => [`produce:${k.resourceId}`, 1]));
		for (const b of c.buildings) for (const { stat, value } of b.levels[built.get(b.id) - 1]?.effects ?? []) totals.set(stat, (totals.get(stat) ?? 0) + value);
		const store = totals.get("store") ?? 0;
		const population = Math.max(c.rules.startPopulation, totals.get("popCap") ?? 0);
		const inAge = (id) => ages.findIndex((a) => a.id === id) <= age;
		const can = (step) => step.requires.every((r) => r.type === "building" ? built.get(r.id) >= r.level : r.type === "population" ? population >= r.min : r.type === "age" ? inAge(r.id) : known.has(r.id)) && Object.entries(step.cost).every(([id, cost]) => cost <= starts.get(id) || (cost <= store || !!c.resources.find((r) => r.id === id).unlimited) && totals.has(`produce:${id}`));
		const levels = c.buildings.filter((b) => {
			const next = b.levels[built.get(b.id)];
			return next && can(next);
		});
		const learned = c.techs.filter((x) => !known.has(x.id) && inAge(x.ageId) && can(x));
		const next = ages[age + 1];
		const advance = next && can(next.nation) && can(next.city);
		for (const b of levels) built.set(b.id, built.get(b.id) + 1);
		for (const x of learned) known.add(x.id);
		if (advance) age++;
		more = levels.length > 0 || learned.length > 0 || !!advance;
	}
	return [
		...c.buildings.flatMap((b) => b.levels.flatMap((_, i) => i >= built.get(b.id) ? [`${b.id} Lv.${i + 1}: 도달할 수 없다`] : [])),
		...c.techs.filter((x) => !known.has(x.id)).map((x) => `${x.id}: 배울 수 없다`),
		...ages.slice(age + 1).map((x) => `${x.id}: 발전할 수 없다`)
	];
}
/** 이 종족이 부르는 병종의 이름 */
var unitName = (c, raceId, unitId) => c.races.find((r) => r.id === raceId)?.troops[unitId] ?? c.units.find((u) => u.id === unitId).name;
// src/core/battle.ts
var MAX_ROUNDS = 50;
var boosted = (s) => 1 + (s.boost ?? 0) / 100;
var star$1 = (s, id) => 1 + (s.units?.[id] ?? 0) / 100;
var heroes = (sides, key) => sides.reduce((n, s) => n + (s.hero?.[key] ?? 0) * boosted(s), 0);
/** 0 이상 1 미만의 값과 다음 난수 상태(mulberry32) */
function nextRandom(rng) {
	rng = rng + 0x6d2b79f5 >>> 0;
	let t = Math.imul(rng ^ rng >>> 15, rng | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return [((t ^ t >>> 14) >>> 0) / 2 ** 32, rng];
}
/** 영웅의 방어 1이 대신 받아 내는 피해 */
var GUARD = 3;
/** 여러 부대가 연합하면 영웅들의 몫을 모두 더하고, 병력은 저마다 자기 영웅의 도움을 받는다 */
function army(units, sides) {
	const heroAttack = heroes(sides, "attack"), heroDefense = heroes(sides, "defense");
	let guard = heroDefense * GUARD;
	const groups = sides.flatMap((side, party) => {
		const { attack: heroAttack, defense: heroDefense, ratio } = side.hero ?? {
			attack: 0,
			defense: 0,
			ratio: 0
		};
		return units.map(({ id, row, attack, hp, defense }) => ({
			id,
			row,
			party,
			attack: attack * (100 + side.attack + (side.rows?.[row].attack ?? 0)) * (1 + heroAttack * ratio / 100) * boosted(side) * star$1(side, id),
			count: Object.hasOwn(side.troops, id) ? side.troops[id] : 0,
			health: hp * (100 + defense + side.defense + (side.rows?.[row].defense ?? 0)) / 100 * (1 + heroDefense * ratio / 100) * boosted(side) * star$1(side, id),
			wounds: 0
		}));
	});
	const rows = ["front", "back"].map((row) => groups.filter((g) => g.row === row));
	function hit(damage) {
		const soaked = Math.min(guard, damage);
		guard -= soaked;
		damage -= soaked;
		for (const row of rows) while (damage > 0) {
			const total = row.reduce((sum, g) => sum + g.count, 0);
			if (!total) break;
			let excess = 0;
			for (const g of row) {
				if (!g.count) continue;
				g.wounds += damage * g.count / total;
				const killed = Math.min(g.count, Math.floor(g.wounds / g.health));
				g.count -= killed;
				g.wounds -= killed * g.health;
				if (!g.count) excess += g.wounds;
			}
			damage = excess;
		}
	}
	return {
		hit,
		guarded: () => guard > 1e-9,
		size: () => groups.reduce((sum, g) => sum + g.count, 0),
		troops: () => sides.map((_, i) => Object.fromEntries(groups.filter((g) => g.count && g.party === i).map((g) => [g.id, g.count]))),
		health: () => groups.reduce((sum, g) => sum + (g.count ? g.count * g.health - g.wounds : 0), 0),
		damage: (roll) => (groups.reduce((sum, g) => sum + g.count * g.attack, 0) / 100 + heroAttack) * (.9 + .2 * roll),
		power: {
			attack: heroAttack + groups.reduce((sum, g) => sum + g.count * g.attack, 0) / 100,
			defense: heroDefense * GUARD + groups.reduce((sum, g) => sum + g.count * g.health, 0)
		}
	};
}
var armyPower = (units, one) => {
	const sides = [one].flat();
	const { attack, defense } = army(units, sides).power;
	return {
		attack: Math.round(attack),
		defense: Math.round(defense),
		hero: {
			attack: Math.round(heroes(sides, "attack")),
			defense: Math.round(heroes(sides, "defense") * GUARD)
		}
	};
};
/** 양쪽이 동시에 때린다. 공격군이 처음의 retreat 비율 이하로 줄면 물러난다. 둘 다 전멸하면 성을 지킨 것이다. 병력이 없는 성은 영웅들만으로 버틴다 */
function resolveBattle(units, attackers, defender, retreat, rng) {
	const a = army(units, [attackers].flat()), d = army(units, [defender]);
	const full = d.health();
	const rounds = [];
	let left = a.size(), right = d.size();
	const threshold = left * retreat;
	while (left && (right || d.guarded()) && rounds.length < MAX_ROUNDS) {
		const [attackRoll, seed] = nextRandom(rng);
		const [defenseRoll, next] = nextRandom(seed);
		rng = next;
		const outgoing = a.damage(attackRoll);
		a.hit(d.damage(defenseRoll));
		d.hit(outgoing);
		left = a.size();
		right = d.size();
		rounds.push([left, right]);
		if (left <= threshold) break;
	}
	const parties = a.troops(), attacker = {};
	for (const p of parties) for (const [id, n] of Object.entries(p)) attacker[id] = (attacker[id] ?? 0) + n;
	return {
		won: left > 0 && right === 0 && !d.guarded(),
		attacker,
		parties,
		defender: d.troops()[0],
		health: full ? d.health() / full : Number(d.guarded()),
		rounds,
		rng
	};
}
// src/core/hero.ts
var roleOf = (content, h) => content.roles.find((r) => r.id === h.roleId);
var classOf = (content, h) => content.classes.find((c) => c.id === h.classId);
var gradeOf = (content, h) => content.grades[h.grade - 1];
var grown = (g, level) => g ? g.base + g.perLevel * (level - 1) : 0;
/** 유형이 주는 효과(%) */
var roleStat = (content, h, stat) => grown(roleOf(content, h).effects[stat], h.level);
var baseCap = (content, h) => grown(roleOf(content, h).troopCap, h.level);
/** 레벨마다 등급의 점수를 직업의 비율대로 나눠 올린다. 1점씩 가장 모자란 곳에 주므로 합이 정확하고 레벨이 올라 줄어드는 능력치가 없다 */
/** gear: 입은 장비의 합(item.ts의 gearSum) */
function heroStats(content, h, gear = {}) {
	const { stats } = classOf(content, h), points = gradeOf(content, h).perLevel * (h.level - 1);
	const now = { ...h.base };
	for (let n = 1; n <= points; n++) {
		const short = (s) => stats[s] * n / 100 - (now[s] - h.base[s]);
		now[STATS$1.reduce((a, b) => short(b) > short(a) ? b : a)]++;
	}
	for (const s of STATS$1) now[s] += gear[s] ?? 0;
	return now;
}
/** 영웅 혼자의 전투력. 공격은 직업이 쓰는 능력치에서, 방어는 체력을 중심으로 나온다 */
function heroPower(content, h, gear = {}) {
	const s = heroStats(content, h, gear), use = classOf(content, h).attack;
	const attack = STATS$1.reduce((n, k) => n + s[k] * (use[k] ?? 0), gear["power:attack"] ?? 0), defense = (gear["power:defense"] ?? 0) + s.vit + s.dex * .3 + s.str * .2;
	return {
		attack: Math.floor(attack * (100 + roleStat(content, h, "attack")) / 100),
		defense: Math.floor(defense * (100 + roleStat(content, h, "defense")) / 100)
	};
}
/** 등급마다 나올 비율(합이 100). luck: 선술집의 효과 */
function gradeOdds(content, luck) {
	const weights = content.grades.map((g) => Math.max(0, g.odds.base + g.odds.perLevel * luck)), sum = weights.reduce((a, b) => a + b, 0);
	return weights.map((w) => w / sum * 100);
}
/** 새 게임을 함께 시작하는 공격형과 재정형 영웅. 능력치를 흔들지 않아 종족마다 늘 같다 */
function startHeroes(content, raceId) {
	const race = content.races.find((r) => r.id === raceId), grade = 2;
	const make = (roleId, classId, sex) => {
		const { stats } = content.classes.find((c) => c.id === classId);
		const base = Object.fromEntries(STATS$1.map((s) => [s, Math.round(content.grades[1].points * stats[s] / 100)]));
		return {
			id: `${raceId}-${roleId}`,
			raceId,
			sex,
			name: race.names[sex][0],
			roleId,
			classId,
			grade,
			base,
			level: 1,
			xp: 0
		};
	};
	return [make("attack", race.classes[0], "m"), make("finance", race.classes.at(-1), "f")];
}
/** 선술집에 온 영웅 한 명. 같은 유형과 직업이어도 능력치가 다르다. taken: 되도록 피할 이름. like: 정해진 모습 */
function recruit(content, raceId, luck, id, taken, rng, like = {}) {
	const random = () => {
		const [v, next] = nextRandom(rng);
		rng = next;
		return v;
	};
	const pick = (list) => list[Math.floor(random() * list.length)];
	const race = content.races.find((r) => r.id === raceId);
	let roll = random() * 100;
	let grade = gradeOdds(content, luck).findIndex((o) => (roll -= o) < 0) + 1;
	if (!grade) grade = 1;
	const sex = like.sex ?? pick(["m", "f"]), roleId = pick(content.roles).id, classId = like.classId ?? pick(race.classes);
	const { stats } = content.classes.find((c) => c.id === classId);
	const shares = STATS$1.map((s) => stats[s] * (.75 + random() * .5)), sum = shares.reduce((a, b) => a + b, 0);
	const points = content.grades[grade - 1].points * (.9 + random() * .2);
	const base = Object.fromEntries(STATS$1.map((s, i) => [s, Math.max(1, Math.round(points * shares[i] / sum))]));
	const names = race.names[sex], free = names.filter((n) => !taken.includes(n));
	return [{
		id,
		raceId,
		sex,
		name: like.name ?? pick(free.length ? free : names),
		roleId,
		classId,
		grade,
		base,
		level: like.level ?? 1,
		xp: 0
	}, rng];
}
// src/core/item.ts
var kindOf = (content, x) => content.itemKinds.find((k) => k.id === x.kindId);
var itemGrade = (content, x) => content.itemGrades[x.grade - 1];
var itemName = (content, x) => `${itemGrade(content, x).name} ${kindOf(content, x).name}${x.plus ? ` +${x.plus}` : ""}`;
var sellPrice = (content, x) => Math.floor(itemGrade(content, x).price * content.rules.sellRate);
/** 장비가 더하는 영웅의 전투력. 등급과 강화로 커진다 */
function itemPower(content, x) {
	const k = kindOf(content, x), scale = itemGrade(content, x).power / 100 * (100 + content.rules.enhanceBonus * x.plus) / 100;
	return {
		attack: Math.round(k.attack * scale),
		defense: Math.round(k.defense * scale)
	};
}
/** 이 등급의 옵션 하나가 가질 수 있는 가장 큰 값 */
var optionMax = (content, optionId, grade) => Math.max(1, Math.round(content.options.find((o) => o.id === optionId).max * content.itemGrades[grade - 1].option / 100));
/** 입은 장비의 합. 옵션은 영웅 한 명의 상한(cap)을 넘지 않는다. power:attack, power:defense는 장비 자체의 전투력 */
function gearSum(content, items) {
	const sum = {};
	for (const x of items) {
		const p = itemPower(content, x);
		sum["power:attack"] = (sum["power:attack"] ?? 0) + p.attack;
		sum["power:defense"] = (sum["power:defense"] ?? 0) + p.defense;
		for (const [id, n] of Object.entries(x.options)) sum[id] = (sum[id] ?? 0) + n;
	}
	for (const o of content.options) if (sum[o.id]) sum[o.id] = Math.min(o.cap, sum[o.id]);
	return sum;
}
/** 다음 강화의 값과 성공 확률(%) */
function enhanceStep(content, x) {
	const { enhanceSure, enhanceOdds } = content.rules;
	return {
		cost: {
			gold: itemGrade(content, x).enhance * (x.plus + 1),
			ore: Math.ceil((x.plus + 1) / 3)
		},
		chance: x.plus < enhanceSure ? 100 : enhanceOdds[x.plus - enhanceSure]
	};
}
/** 등급마다 나올 비율(합이 100). luck: 상점의 효과 */
function itemOdds(content, luck) {
	const weights = content.itemGrades.map((g) => Math.max(0, g.shop.base + g.shop.perLevel * luck)), sum = weights.reduce((a, b) => a + b, 0);
	return weights.map((w) => w / sum * 100);
}
/** 장비 하나를 만든다. odds: 등급마다의 비율 */
function rollItem(content, id, odds, rng) {
	const random = () => {
		const [v, next] = nextRandom(rng);
		rng = next;
		return v;
	};
	let roll = random() * odds.reduce((a, b) => a + b, 0);
	const grade = Math.max(1, odds.findIndex((o) => (roll -= o) < 0) + 1);
	const kindId = content.itemKinds[Math.floor(random() * content.itemKinds.length)].id;
	const left = content.options.map((o) => o.id), options = {};
	for (let n = content.itemGrades[grade - 1].options; n > 0 && left.length; n--) {
		const [optionId] = left.splice(Math.floor(random() * left.length), 1);
		options[optionId] = Math.max(1, Math.round(optionMax(content, optionId, grade) * (.4 + .6 * random())));
	}
	return [{
		id,
		kindId,
		grade,
		plus: 0,
		options
	}, rng];
}
// src/core/realm.ts
/** plea: 부탁을 들어줌. late: 맡은 부탁을 못 해냄. refuse: 부탁을 거절함. attack: 공격함. jilt: 동맹 제안이 거절됨. break: 내가 동맹을 깸. captive: 포로를 돌려주지 않음. fade: 시간이 지남. vassal: 속국이 됨. event: 돌발 사건 */
var WHYS = [
	"trade",
	"plea",
	"late",
	"refuse",
	"attack",
	"jilt",
	"break",
	"captive",
	"fade",
	"vassal",
	"event"
];
var WHY_MAX = 6;
/** 친밀도를 이 값으로 바꾸고 까닭을 적는다. 같은 까닭이 이어지면 합친다 */
function mood(state, id, kind, favor) {
	const r = state.realms[id] = realmState(state, id), to = Math.max(0, Math.min(100, favor)), by = to - r.favor, last = r.why[0];
	r.favor = to;
	if (by && last?.kind === kind) Object.assign(last, {
		tick: state.tick,
		by: last.by + by
	});
	else if (by) r.why = [{
		tick: state.tick,
		kind,
		by
	}, ...r.why].slice(0, WHY_MAX);
	return r;
}
var freshWorld = () => ({
	lords: {},
	rise: {},
	pacts: [],
	news: []
});
/** 이 성과 동맹으로 이어진 성들. 자신은 뺀다 */
function bloc(state, id) {
	const seen = [id];
	for (const x of seen) for (const p of state.world.pacts) if (p.includes(x)) {
		for (const y of p) if (!seen.includes(y)) seen.push(y);
	}
	return seen.slice(1);
}
/** 시간이 갈수록 천천히 오른다. pace가 1이면 하루에 2, 나흘에 4, 열엿새에 8 */
var realmLevel = (state, def) => Math.min(30, def.level + Math.floor(def.pace * Math.sqrt(state.tick / 21600)) + (Object.hasOwn(state.world.rise, def.id) ? state.world.rise[def.id] : 0));
var realmState = (state, id) => Object.hasOwn(state.realms, id) ? state.realms[id] : {
	name: null,
	favor: 0,
	ally: false,
	word: null,
	giftAt: 0,
	hurt: null,
	vassal: false,
	why: []
};
/** 레벨에 맞는 시대. 10마다 하나씩 오른다 */
var realmAge = (content, level) => {
	const ages = content.ages.toSorted((a, b) => a.order - b.order);
	return ages[Math.min(ages.length - 1, Math.floor((level - 1) / 10))].id;
};
/** 지금 성을 지키는 병력 */
function realmTroops(state, content, def) {
	const { hurt } = realmState(state, def.id);
	const level = realmLevel(state, def), total = 14 + 12 * level, units = content.units.filter((u) => u.ageId === realmAge(content, level));
	const front = units.find((u) => u.row === "front"), back = units.find((u) => u.row === "back"), n = Math.round(total * .6);
	const part = hurt ? Math.max(0, Math.min(1, 1 - (hurt.until - state.tick) / Math.max(1, content.rules.realmHeal))) : 1, now = (id, full) => {
		const left = Math.min(full, hurt?.troops[id] ?? 0);
		return part === 1 ? full : left + Math.floor((full - left) * part);
	};
	return {
		[front.id]: now(front.id, n),
		[back.id]: now(back.id, total - n)
	};
}
/** 그 성을 지키는 이름 없는 장수의 전투력 */
var realmHero = (level) => ({
	attack: 6 * (level - 1),
	defense: 5 * (level - 1)
});
/** 그 성이 한 시간에 버는 자원 */
function realmIncome(state, content, def) {
	const level = realmLevel(state, def), order = (id) => content.ages.find((a) => a.id === id).order, now = order(realmAge(content, level));
	return Object.fromEntries(content.resources.filter((r) => r.realm && order(r.ageId) <= now).map((r) => [r.id, Math.floor(r.realm * 1.08 ** (level - 1))]));
}
/** 연대기 한 줄. a: 그때의 이름. take: 점령, vassal: 속국으로 삼음, free: 속국을 독립시킴, lost: 성을 잃음, ally: 동맹, broke: 동맹이 깨짐, league: 연합 창설, boss: 보스를 처음 쓰러뜨림, age: 나라의 새 시대 */
var ANNALS = [
	"take",
	"vassal",
	"free",
	"lost",
	"ally",
	"broke",
	"league",
	"boss",
	"age"
];
var fail = (reason) => ({
	ok: false,
	reason
});
var own = (map, id) => Object.hasOwn(map, id) ? map[id] : void 0;
var REPORTS_MAX = 20, ANNALS_MAX = 200;
var HOUR$1 = 3600;
var startSlots = (content) => ({
	build: content.rules.buildQueue,
	research: content.rules.researchQueue
});
/** 칸을 하나 늘리는 값. 다 늘렸으면 undefined */
var slotPrice = (content, city, kind) => content.rules.slotPrices[kind][city.slots[kind] - startSlots(content)[kind]];
/** raceId: 플레이어가 고른 종족. 같은 종족이던 상대는 플레이어의 원래 종족을 대신 맡는다 */
function newGame(content, scenarioId, seed, raceId) {
	const s = content.scenarios.find((x) => x.id === scenarioId);
	if (!s) throw new Error(`없는 시나리오: ${scenarioId}`);
	const usual = s.factions.find((f) => f.id === s.playerFactionId).raceId, race = raceId ?? usual;
	const [right, rng] = nextRandom(seed), [down] = nextRandom(rng), room = (n, v) => Math.floor(v * (n - s.world.size + 1));
	return {
		schemaVersion: 14,
		contentVersion: content.version,
		tick: 0,
		epoch: 0,
		rng: seed >>> 0,
		nextId: 1,
		scenarioId,
		playerFactionId: s.playerFactionId,
		origin: s.world ? {
			x: room(s.world.width, right),
			y: room(s.world.height, down)
		} : {
			x: 0,
			y: 0
		},
		factions: Object.fromEntries(s.factions.map((f) => [f.id, {
			id: f.id,
			raceId: f.id === s.playerFactionId ? race : f.raceId === race ? usual : f.raceId,
			ageId: f.ageId,
			techs: []
		}])),
		cities: Object.fromEntries(s.cities.map((c) => [c.id, {
			id: c.id,
			name: c.name,
			ownerId: c.ownerId,
			ageId: c.ageId,
			slots: startSlots(content),
			buildings: settle(content, Object.fromEntries(content.buildings.map((b) => [b.id, b.startLevel]))),
			resources: Object.fromEntries(content.resources.map((r) => [r.id, r.start])),
			accrued: {},
			population: content.rules.startPopulation,
			troops: { ...c.troops },
			wounded: {},
			tavern: null,
			captives: [],
			shop: []
		}])),
		sites: Object.fromEntries(s.sites.map((x) => [x.id, {
			id: x.id,
			cityId: null,
			level: x.level,
			left: content.siteKinds.find((k) => k.id === x.kindId).levels[x.level - 1].reserve,
			until: null,
			at: null
		}])),
		tasks: {},
		heroes: {},
		freeHire: true,
		freeRerolls: content.rules.rerollFree,
		armies: {},
		items: {},
		slain: {},
		pleas: {},
		event: null,
		fallen: [],
		annals: [],
		foes: {},
		scouts: {},
		sieges: {},
		realms: {},
		world: freshWorld(),
		league: null,
		reports: []
	};
}
var buildingDef = (content, id) => content.buildings.find((b) => b.id === id);
/** 이 건물을 지금 지을 수 있는 빈자리의 번호들. 열리지 않은 자리는 뺀다 */
function openPlots(content, city, buildingId) {
	const town = levelOf(city, "town"), used = Object.values(city.buildings).filter((b) => b.defId === buildingId).map((b) => b.plot);
	return (buildingDef(content, buildingId)?.plots ?? []).flatMap((p, i) => p.town <= town && !used.includes(i) ? [i] : []);
}
/** 건물을 종류마다 한 채씩 첫 자리에 세운다 */
var settle = (content, levels) => Object.fromEntries(content.buildings.filter((b) => levels[b.id] && b.plots.length).map((b) => [b.id, {
	defId: b.id,
	level: levels[b.id],
	plot: 0
}]));
/** 이때(게임 시각)가 밤인지 */
var isNight = (state, content, at = state.tick) => Math.floor((state.epoch + at) / content.rules.daySeconds) % 2 === 1;
/** 낮밤이 바뀔 때까지 남은 시간(초) */
var untilTurn = (state, content) => content.rules.daySeconds - (state.epoch + state.tick) % content.rules.daySeconds;
/** 이때 다른 성들이 쉬는지. 한국시간은 세계 표준시보다 9시간 빠르다 */
function resting(state, content, at = state.tick) {
	const { restFrom, restTo } = content.rules, hour = Math.floor((state.epoch + at) / HOUR$1 + 9) % 24;
	return restFrom <= restTo ? hour >= restFrom && hour < restTo : hour >= restFrom || hour < restTo;
}
var scenario = (state, content) => content.scenarios.find((s) => s.id === state.scenarioId);
var siteDef = (state, content, id) => scenario(state, content).sites.find((x) => x.id === id);
var siteKind = (state, content, id) => {
	const { kindId } = siteDef(state, content, id);
	return content.siteKinds.find((k) => k.id === kindId);
};
/** 다 캐서 사라진 숲이나 광산인지 */
var siteGone = (x) => x.cityId === null && x.until !== null;
/** 처음부터 끝까지 캐는 데 걸리는 시간(초) */
var siteSeconds = (kind, level, left = kind.levels[level - 1].reserve) => Math.ceil(left * 60 / kind.levels[level - 1].perMinute);
/** 지금 남은 매장량 */
var siteLeft = (state, content, x) => x.cityId === null ? x.left : Math.min(x.left, Math.floor((x.until - state.tick) * siteKind(state, content, x.id).levels[x.level - 1].perMinute / 60));
var citySites = (state, cityId) => Object.values(state.sites).filter((x) => x.cityId === cityId);
var placeName = (state, content, id) => own(state.cities, id)?.name ?? realmName(state, content, id) ?? monster(state, content, id)?.name ?? own(state.foes, id)?.name ?? siteDef(state, content, id).name;
var realm = (state, content, id) => own(state.cities, id) ? void 0 : scenario(state, content).realms.find((r) => r.id === id);
var realmName = (state, content, id) => realmState(state, id).name ?? realm(state, content, id)?.name;
var monster = (state, content, id) => scenario(state, content).monsters.find((m) => m.id === id);
/** 이곳에서 싸울 몬스터. 숲과 광산은 레벨이 가장 가까운 몬스터가 지킨다 */
function preyAt(state, content, id) {
	const site = own(state.sites, id);
	if (!site) return monster(state, content, id);
	const all = scenario(state, content).monsters.filter((m) => !m.boss), off = Math.min(...all.map((m) => Math.abs(m.level - site.level))), like = all.filter((m) => Math.abs(m.level - site.level) === off);
	return like[Math.floor(luckAt(id, site.level) * like.length)];
}
/** 이 부대가 떠나온 성. 그 사이에 점령됐어도 찾는다 */
var foeHome = (state, content, foe) => scenario(state, content).realms.find((r) => r.id === foe.realmId);
/** 쓰러진 몬스터가 다시 나타날 때까지 남은 시간(초). 살아 있으면 0 */
var respawnIn = (state, id) => Math.max(0, (own(state.slain, id) ?? 0) - state.tick);
/** 도시나 자원지의 주인. 몬스터는 주인이 없다 */
function ownerOf(state, id) {
	const cityId = own(state.sites, id)?.cityId;
	return cityId === void 0 ? own(state.cities, id)?.ownerId ?? null : cityId === null ? null : state.cities[cityId].ownerId;
}
/** 도시에 있는 이 종류의 건물 가운데 가장 높은 레벨 */
var levelOf = (city, buildingId) => Math.max(0, ...Object.values(city.buildings).filter((b) => b.defId === buildingId).map((b) => b.level));
/** 동맹을 맺은 성의 ID */
var allied = (state) => Object.entries(state.realms).filter(([id, r]) => r.ally && !Object.hasOwn(state.cities, id)).map(([id]) => id);
/** 내 속국의 ID */
var vassals = (state) => Object.entries(state.realms).filter(([id, r]) => r.vassal && !Object.hasOwn(state.cities, id)).map(([id]) => id);
/** 서로 공격하지 않는 성인지: 동맹이거나 속국 */
var friendly = (state, id) => {
	const r = realmState(state, id);
	return r.ally || r.vassal;
};
/** 이 성들이 한 시간에 버는 자원의 percent% */
function cut(state, content, ids, percent) {
	const sum = {};
	for (const def of scenario(state, content).realms) if (ids.includes(def.id)) add(sum, realmIncome(state, content, def));
	return Object.fromEntries(Object.entries(sum).map(([id, n]) => [id, Math.floor(n * percent / 100)]));
}
/** 연합장이 한 시간에 받는 자원: 연합에 든 성들의 수입 가운데 정해진 몫 */
var leagueIncome = (state, content) => state.league ? cut(state, content, allied(state), content.rules.leagueShare) : {};
/** 속국들이 한 시간에 바치는 자원 */
var tribute = (state, content, ids = vassals(state)) => cut(state, content, ids, content.rules.vassalShare);
/** 이 성의 금화 생산에서 빠지는 유지비(%). 성이 많고 첫 성에서 멀수록 크다. 이미 가진 자원은 줄이지 않는다 */
function upkeep(state, content, city) {
	if (city.ownerId === null) return 0;
	const { upkeepCity, upkeepFar, upkeepMax } = content.rules, mine = Object.values(state.cities).filter((c) => c.ownerId === city.ownerId), a = position(state, content, mine[0].id), b = position(state, content, city.id);
	return Math.min(upkeepMax, upkeepCity * (mine.length - 1) + Math.floor(Math.hypot(a.x - b.x, a.y - b.y) / upkeepFar));
}
/** 나라의 종족 특색과 배운 연구의 효과를 더한 값 */
function nationStats(state, content, factionId) {
	const sum = {};
	if (factionId === null) return sum;
	const { raceId, techs } = state.factions[factionId];
	const include = (d) => {
		for (const e of d.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value;
	};
	include(content.races.find((r) => r.id === raceId));
	if (techs.length) {
		for (const x of content.techs) if (techs.includes(x.id)) include(x);
	}
	return sum;
}
/** 도시의 건물과 자원지, 나라의 연구 효과를 모두 더하고, 생산에는 연구와 머무는 영웅의 %를 곱한 값 */
function cityStats(state, content, city) {
	const sum = nationStats(state, content, city.ownerId);
	const include = (buildingId, level) => {
		if (level) for (const e of buildingDef(content, buildingId).levels[level - 1].effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value;
	};
	for (const b of Object.values(city.buildings)) include(b.defId, b.level);
	for (const x of citySites(state, city.id)) {
		const kind = siteKind(state, content, x.id), stat = `produce:${kind.resourceId}`;
		sum[stat] = (sum[stat] ?? 0) + kind.levels[x.level - 1].perMinute * 60;
		if (kind.find) sum[`find:${kind.find.resourceId}`] = (sum[`find:${kind.find.resourceId}`] ?? 0) + kind.find.base + kind.find.perLevel * (x.level - 1);
	}
	let percent = 100;
	for (const h of cityHeroes(state, city.id)) {
		percent += roleStat(content, h, "produce");
		sum.researchSpeed = (sum.researchSpeed ?? 0) + roleStat(content, h, "research");
	}
	for (const r of content.resources) if (sum[`produce:${r.id}`]) sum[`produce:${r.id}`] = Math.floor(sum[`produce:${r.id}`] * (percent + (sum[`boost:${r.id}`] ?? 0)) / 100);
	if (sum["produce:gold"]) sum["produce:gold"] = Math.floor(sum["produce:gold"] * (100 - upkeep(state, content, city)) / 100);
	return sum;
}
var cityHeroes = (state, cityId) => Object.values(state.heroes).filter((h) => h.cityId === cityId);
/** 이 성의 자리를 차지하는 영웅의 수. 나가 있는 영웅은 돌아올 자리를, 오고 있는 영웅은 머물 자리를 맡아 둔다 */
var housed = (state, cityId) => cityHeroes(state, cityId).length + Object.values(state.armies).filter((a) => a.homeId === cityId || a.toId === cityId).length;
var heroItems = (state, heroId) => Object.values(state.items).filter((x) => x.heroId === heroId);
/** 이 영웅이 입은 장비의 합 */
var gear = (state, content, heroId) => gearSum(content, heroItems(state, heroId));
var troopCap = (state, content, hero) => Math.floor(baseCap(content, hero) * (100 + (nationStats(state, content, hero.ownerId).troopCap ?? 0) + (gear(state, content, hero.id).troopCap ?? 0)) / 100);
var xpNeeded = (content, level) => Math.floor(content.rules.heroXp * level ** 1.5);
var allies = (state, city) => [city, ...Object.values(state.cities).filter((c) => c !== city && c.ownerId !== null && c.ownerId === city.ownerId)];
/** 이 도시가 쓸 수 있는 자원. 성마다 따로 보관하지만 나라의 모든 성의 것을 함께 쓴다 */
function stock(state, city) {
	const sum = {};
	for (const c of allies(state, city)) add(sum, c.resources);
	return sum;
}
/** 이 도시의 것을 먼저 쓰고 모자라면 다른 성에서 가져온다. 모자라지 않는지는 먼저 확인한다 */
function pay(state, city, cost) {
	for (let [id, left] of Object.entries(cost)) for (const c of allies(state, city)) {
		const n = Math.min(left, c.resources[id] ?? 0);
		if (n) c.resources[id] -= n;
		left -= n;
	}
}
/** 이 도시부터 차례로 창고에 담고, 다 담지 못한 양을 돌려준다. 금화는 한도가 없다 */
function stow(state, content, city, goods) {
	let over = 0;
	for (let [id, left] of Object.entries(goods)) {
		for (const c of allies(state, city)) {
			const room = content.resources.find((r) => r.id === id).unlimited ? left : Math.max(0, (cityStats(state, content, c).store ?? 0) - (c.resources[id] ?? 0)), n = Math.min(left, room);
			add(c.resources, { [id]: n });
			left -= n;
		}
		over += left;
	}
	return over;
}
var headcount = (troops) => Object.values(troops).reduce((a, b) => a + b, 0);
var cityTasks = (state, cityId, kind) => Object.values(state.tasks).filter((t) => t.cityId === cityId && t.kind === kind);
/** 이 나라 병력의 종족 */
var troopRace = (state, factionId) => factionId !== null && state.factions[factionId]?.raceId || "human";
/** 화면과 알림에 쓰는 작업 이름 */
function taskName(state, content, t) {
	const age = (id) => `${content.ages.find((a) => a.id === id).name} 시대`;
	switch (t.kind) {
		case "build": return `${content.buildings.find((b) => b.id === t.buildingId).name} Lv.${t.level}`;
		case "train": return `${unitName(content, troopRace(state, state.cities[t.cityId].ownerId), t.unitId)} ${t.count}명`;
		case "heal": return `부상병 ${headcount(t.troops)}명 치료`;
		case "research": return `${content.techs.find((x) => x.id === t.techId).name} 연구`;
		case "nation": return `나라의 ${age(t.ageId)}`;
		case "age": return `도시의 ${age(t.ageId)}`;
	}
}
var ageOf = (content, id) => content.ages.find((a) => a.id === id);
/** 도시가 실제로 쓸 수 있는 시대. 나라보다 앞선 도시를 점령해도 나라가 따라잡을 때까지는 나라의 시대를 쓴다 */
function cityAge(state, content, city) {
	const own = ageOf(content, city.ageId), nation = city.ownerId === null ? own : ageOf(content, state.factions[city.ownerId].ageId);
	return nation.order < own.order ? nation : own;
}
/** 바로 다음 시대. 마지막이면 undefined */
var nextAge = (content, id) => content.ages.filter((a) => a.order > ageOf(content, id).order).sort((a, b) => a.order - b.order)[0];
function meets(state, content, city, r) {
	switch (r.type) {
		case "building": return levelOf(city, r.id) >= r.level;
		case "population": return city.population >= r.min;
		case "age": return cityAge(state, content, city).order >= ageOf(content, r.id).order;
		case "tech": return city.ownerId !== null && state.factions[city.ownerId].techs.includes(r.id);
	}
}
/** 도시의 속도 효과를 반영한 시간(초). seconds: 자료에 적힌 시간. buildingId: 훈련소나 병원. 그 레벨만큼 빨라진다 */
function taskTime(state, content, city, kind, seconds, buildingId = "") {
	const stat = {
		build: "buildSpeed",
		train: "trainSpeed",
		heal: "",
		research: "researchSpeed",
		nation: "",
		age: ""
	}[kind];
	const stats = cityStats(state, content, city);
	return Math.ceil(seconds * 100 / (100 + (stats[stat] ?? 0) + (stats[`drill:${buildingId}`] ?? 0)));
}
/** 이 건물을 새로 지을 수 없는 이유. 지을 수 있으면 null */
function buildBlock(state, content, city, buildingId) {
	const def = buildingDef(content, buildingId);
	if (!def) return "없는 건물입니다";
	if (!openPlots(content, city, buildingId).length) {
		const next = def.plots.find((p, i) => p.town > levelOf(city, "town") && !Object.values(city.buildings).some((b) => b.defId === buildingId && b.plot === i));
		return def.plots.length < 2 ? "한 도시에 하나만 지을 수 있습니다" : next ? `중앙성 레벨 ${next.town}에 자리가 하나 더 열립니다` : "지을 자리를 모두 썼습니다";
	}
	return levelBlock(state, content, city, buildingId, 0);
}
/** 있는 건물을 한 레벨 올릴 수 없는 이유. 올릴 수 있으면 null */
function upgradeBlock(state, content, city, at) {
	const b = own(city.buildings, at);
	if (!b) return "없는 건물입니다";
	if (cityTasks(state, city.id, "build").some((t) => t.at === at)) return "이미 건설 중이거나 순서를 기다리고 있습니다";
	return levelBlock(state, content, city, b.defId, b.level);
}
function levelBlock(state, content, city, buildingId, level) {
	const next = buildingDef(content, buildingId).levels[level];
	if (!next) return "최고 레벨입니다";
	if (cityTasks(state, city.id, "build").length >= city.slots.build) return "건설 칸이 모두 찼습니다";
	return stepBlock(state, content, city, next);
}
var stepBlock = (state, content, city, step) => step.requires.every((r) => meets(state, content, city, r)) ? shortage(state, content, city, step.cost) : "필요한 조건을 채우지 못했습니다";
function shortage(state, content, city, cost) {
	const have = stock(state, city), short = content.resources.filter((r) => (have[r.id] ?? 0) < (cost[r.id] ?? 0));
	return short.length ? `자원이 부족합니다: ${short.map((r) => r.name).join(", ")}` : null;
}
/** 이 나라의 모든 도시에서 하고 있는 작업 */
var nationTasks = (state, factionId, kind) => Object.values(state.tasks).filter((t) => t.kind === kind && state.cities[t.cityId].ownerId === factionId);
/** 지금 연구할 수 없는 이유. 할 수 있으면 null */
function researchBlock(state, content, city, techId) {
	const def = content.techs.find((x) => x.id === techId);
	if (!def) return "없는 연구입니다";
	if (meets(state, content, city, {
		type: "tech",
		id: techId
	})) return "이미 배운 연구입니다";
	if (nationTasks(state, city.ownerId, "research").some((t) => t.techId === techId)) return "이미 연구 중이거나 순서를 기다리고 있습니다";
	if (!meets(state, content, city, {
		type: "age",
		id: def.ageId
	})) return `${ageOf(content, def.ageId).name} 시대의 도시에서 배울 수 있습니다`;
	if (def.raceId && def.raceId !== state.factions[city.ownerId]?.raceId && (cityStats(state, content, city).researchSpeed ?? 0) < content.rules.foreignSpeed) return `다른 종족의 연구는 연구 속도가 +${content.rules.foreignSpeed}% 이상인 성에서 할 수 있습니다`;
	if (cityTasks(state, city.id, "research").length >= city.slots.research) return "연구 칸이 모두 찼습니다";
	return stepBlock(state, content, city, def);
}
/** 나라('nation')나 도시('age')가 지금 다음 시대로 갈 수 없는 이유. 갈 수 있으면 null */
function advanceBlock(state, content, city, kind) {
	if (city.ownerId === null) return "주인이 없는 도시입니다";
	const nation = state.factions[city.ownerId].ageId;
	const next = nextAge(content, kind === "nation" ? nation : city.ageId);
	if (!next) return "지금 만들어진 마지막 시대입니다";
	if (kind === "nation" ? nationTasks(state, city.ownerId, "nation").length : cityTasks(state, city.id, "age").length) return "이미 발전하고 있습니다";
	if (kind === "age" && next.order > ageOf(content, nation).order) return `나라가 먼저 ${next.name} 시대를 열어야 합니다`;
	return stepBlock(state, content, city, kind === "nation" ? next.nation : next.city);
}
/** 차례를 함께 기다리는 줄. 훈련은 훈련소마다 한 줄이고, 건설과 연구는 칸마다 따로 진행하므로 기다리지 않는다. 줄이 다르면 함께 진행한다 */
var laneOf = (content, t) => t.kind === "train" ? `train:${content.units.find((u) => u.id === t.unitId)?.buildingId}` : t.kind === "build" || t.kind === "research" ? `${t.kind}:${t.id}` : t.kind;
var times = (cost, n) => Object.fromEntries(Object.entries(cost).map(([id, v]) => [id, v * n]));
/** 지금 훈련할 수 없는 이유. 할 수 있으면 null */
function trainBlock(state, content, city, unitId, count) {
	const def = content.units.find((u) => u.id === unitId);
	if (!def) return "없는 병종입니다";
	if (!Number.isSafeInteger(count) || count < 1) return "훈련할 수를 정해 주세요";
	if (!meets(state, content, city, {
		type: "age",
		id: def.ageId
	})) return "아직 훈련할 수 없는 시대입니다";
	const hall = buildingDef(content, def.buildingId);
	if (!levelOf(city, hall.id)) return `${hall.name}을(를) 먼저 지어 주세요`;
	if (cityTasks(state, city.id, "train").filter((t) => laneOf(content, t) === `train:${hall.id}`).length >= content.rules.trainQueue) return "이 훈련소의 훈련 대기열이 가득 찼습니다";
	if (city.population < def.population * count) return "인구가 부족합니다";
	return shortage(state, content, city, times(def.cost, count));
}
/** 병원에 남은 자리. 치료 중인 병사도 자리를 쓴다 */
var freeBeds = (state, content, city) => Math.max(0, (cityStats(state, content, city).beds ?? 0) - headcount(city.wounded) - cityTasks(state, city.id, "heal").reduce((n, t) => n + headcount(t.troops), 0));
/** 이 부상병들을 치료하는 값과 시간 */
function healStep(content, troops) {
	const cost = {}, list = content.units.filter((u) => troops[u.id]);
	for (const u of list) add(cost, times(u.cost, troops[u.id]));
	return {
		cost: Object.fromEntries(Object.entries(cost).map(([id, n]) => [id, Math.ceil(n * content.rules.healCost)])),
		time: Math.max(1, Math.ceil(list.reduce((n, u) => n + u.time * troops[u.id], 0) * content.rules.healTime))
	};
}
/** 지금 치료할 수 없는 이유. 할 수 있으면 null */
function healBlock(state, content, city, troops) {
	if (!levelOf(city, "hospital")) return "병원을 먼저 지어 주세요";
	if (cityTasks(state, city.id, "heal").length) return "먼저 온 부상병을 치료하고 있습니다";
	if (Object.entries(troops).some(([id, n]) => !Number.isSafeInteger(n) || n < 0 || n > (own(city.wounded, id) ?? 0))) return "부상병이 부족합니다";
	return headcount(troops) ? shortage(state, content, city, healStep(content, troops).cost) : "치료할 부상병을 정해 주세요";
}
/** 싸움에서 쓰러진 병사 일부를 병원에 눕히고 그 수를 돌려준다. 자리가 모자라면 훈련에 오래 걸리는 병종부터 살린다 */
function admit(state, content, city, before, after) {
	let room = freeBeds(state, content, city), saved = 0;
	for (const u of content.units.toSorted((a, b) => b.time - a.time)) {
		const n = Math.min(room, Math.round(Math.max(0, (before[u.id] ?? 0) - (after[u.id] ?? 0)) * content.rules.woundShare));
		add(city.wounded, { [u.id]: n });
		room -= n;
		saved += n;
	}
	return saved;
}
/** 이 성의 병력을 볼 수 있는지. 다른 성은 동맹이나 속국이거나 정찰병이 지켜보는 동안에만 보인다 */
function seen(state, content, id) {
	const x = own(state.scouts, id);
	return !realm(state, content, id) || friendly(state, id) || !!x && x.at <= state.tick && x.until > state.tick;
}
/** 정찰의 값과, 가장 가까운 내 성에서 닿을 때까지의 시간(초) */
function scoutStep(state, content, def) {
	const to = position(state, content, def.id), far = Math.min(...Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId).map((c) => {
		const p = position(state, content, c.id);
		return Math.hypot(p.x - to.x, p.y - to.y);
	}));
	return {
		cost: { gold: content.rules.scoutGold * realmLevel(state, def) },
		time: Math.max(1, Math.ceil(far * 60 / content.rules.scoutSpeed))
	};
}
/** 지금 정찰할 수 없는 이유. 할 수 있으면 null */
function scoutBlock(state, content, def) {
	if (seen(state, content, def.id)) return "이미 병력을 볼 수 있습니다";
	if (own(state.scouts, def.id)) return "정찰병이 가고 있습니다";
	return shortage(state, content, Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), scoutStep(state, content, def).cost);
}
/** 이 성과 한 번에 바꾸는 자원과 양. 모두 값이 같다. 금화 1은 다른 자원 4와 같고, 센 성일수록 크게 거래한다 */
var tradeGoods = (state, content, city, def) => Object.fromEntries(Object.keys(realmIncome(state, content, def)).map((id) => content.resources.find((r) => r.id === id)).filter((r) => meets(state, content, city, {
	type: "age",
	id: r.ageId
})).map((r) => [r.id, (r.unlimited ? 25 : 100) * realmLevel(state, def)]));
/** 지금 무역할 수 없는 이유. 할 수 있으면 null */
function tradeBlock(state, content, city, def, give, take) {
	const goods = tradeGoods(state, content, city, def);
	if (give === take || !own(goods, give) || !own(goods, take)) return "바꿀 수 없는 자원입니다";
	if (realmState(state, def.id).giftAt > state.tick) return "조금 뒤에 다시 무역할 수 있습니다";
	return swapBlock(state, content, city, { [give]: goods[give] }, take, goods[take]);
}
/** 자원이 모자라거나, 받을 자원을 담을 자리가 없는 이유 */
function swapBlock(state, content, city, cost, take, n) {
	const room = content.resources.find((r) => r.id === take).unlimited ? 1e400 : allies(state, city).reduce((n, c) => n + Math.max(0, (cityStats(state, content, c).store ?? 0) - (c.resources[take] ?? 0)), 0);
	return shortage(state, content, city, cost) ?? (room < n ? "받을 자원을 담을 창고 자리가 부족합니다" : null);
}
/** 시장에서 바꿀 수 있는 자원 */
var marketGoods = (state, content, city) => content.resources.filter((r) => r.realm && meets(state, content, city, {
	type: "age",
	id: r.ageId
}));
/** 시장의 비율이 바뀔 때까지 남은 시간(초) */
var marketLeft = (state, content) => content.rules.marketSeconds - (state.epoch + state.tick) % content.rules.marketSeconds;
/** give 100을 내면 받는 take의 양. 금화 1은 다른 자원 4와 같은 값에서 시작해, 정해진 시간마다 자원의 값이 저마다 오르내린다. 수수료를 뺀 값이다 */
function marketRate(state, content, give, take) {
	const { marketSeconds, marketSwing, marketFee } = content.rules, mark = Math.floor((state.epoch + state.tick) / marketSeconds);
	const price = (id) => (content.resources.find((r) => r.id === id).unlimited ? 4 : 1) * (100 - marketSwing + 2 * marketSwing * luckAt(`market-${id}`, mark));
	return Math.floor(price(give) / price(take) * (100 - marketFee));
}
var marketGain = (state, content, give, take, amount) => Math.floor(amount * marketRate(state, content, give, take) / 100);
/** 시장에서 바꿀 수 없는 이유. 할 수 있으면 null */
function exchangeBlock(state, content, city, give, take, amount) {
	const goods = marketGoods(state, content, city).map((r) => r.id);
	if (!levelOf(city, "market")) return "시장을 먼저 지어 주세요";
	if (give === take || !goods.includes(give) || !goods.includes(take)) return "바꿀 수 없는 자원입니다";
	if (!Number.isSafeInteger(amount) || amount < 1) return "바꿀 양을 골라 주세요";
	const n = marketGain(state, content, give, take, amount);
	return n < 1 ? "너무 적어 바꿀 수 없습니다" : swapBlock(state, content, city, { [give]: amount }, take, n);
}
/** 이 영웅을 고용하는 값. 첫 영웅은 무료다 */
var hireCost = (state, content, hero) => state.freeHire ? {} : gradeOf(content, hero).cost;
/** 선술집의 영웅을 다시 뽑는 값. 무료 횟수를 다 쓰면 뽑을 때마다 두 배가 되고, 새 영웅들이 찾아오면 처음 값으로 돌아간다 */
var rerollCost = (state, content, city) => state.freeRerolls ? {} : { gold: content.rules.rerollGold * 2 ** (city.tavern?.paid ?? 0) };
/** 이 성에 동맹을 제안할 수 없는 이유. 할 수 있으면 null */
function proposeBlock(state, content, realmId) {
	const { proposeFavor, allyMax } = content.rules, r = realmState(state, realmId);
	if (r.vassal) return "이미 속국입니다";
	if (r.ally) return "이미 동맹입니다";
	if (r.favor < proposeFavor) return `친밀도가 ${proposeFavor} 이상이어야 합니다`;
	return allied(state).length >= allyMax ? `동맹은 ${allyMax}곳까지 맺을 수 있습니다` : null;
}
/** 연합을 창설할 수 없는 이유. 할 수 있으면 null */
var leagueBlock = (state, content) => !state.league && allied(state).length < content.rules.leagueMin ? `동맹이 ${content.rules.leagueMin}곳 이상이어야 합니다(지금 ${allied(state).length}곳)` : null;
/** o에서 시작하는 땅과 그 둘레의 안인지 */
var inside = (w, p, o) => p.x > o.x - w.margin && p.x < o.x + w.size + w.margin && p.y > o.y - w.margin && p.y < o.y + w.size + w.margin;
/** 시작하는 땅의 자리마다 한 번만 계산해 둔다 */
var layouts = /* @__PURE__ */ new WeakMap();
/** 월드맵에서의 자리. 시작하는 땅은 통째로 옮기고, 나머지는 시작하는 곳에서 가까운 순서를 지키며 다시 놓는다. 그래서 어디서 시작해도 가까운 곳이 약하다 */
function position(state, content, id) {
	const s = scenario(state, content), key = `${state.origin.x},${state.origin.y}`;
	let known = layouts.get(s);
	if (known?.key !== key) {
		const all = [
			...s.cities,
			...s.sites,
			...s.realms,
			...s.monsters
		], w = s.world;
		const spots = /* @__PURE__ */ new Map();
		if (!w) for (const p of all) spots.set(p.id, p);
		else {
			const ranked = (o) => {
				const far = (p) => Math.hypot(p.x - o.x - w.size / 2, p.y - o.y - w.size / 2);
				return w.cells.filter((p) => !inside(w, p, o)).sort((a, b) => far(a) - far(b));
			};
			const before = new Map(ranked(w).map((p, i) => [`${p.x},${p.y}`, i])), after = ranked(state.origin);
			for (const p of all) {
				const rank = before.get(`${p.x},${p.y}`);
				spots.set(p.id, inside(w, p, w) ? {
					x: p.x - w.x + state.origin.x,
					y: p.y - w.y + state.origin.y
				} : rank === void 0 ? p : after[rank]);
			}
		}
		layouts.set(s, known = {
			key,
			spots
		});
	}
	const foe = own(state.foes, id);
	if (!foe) return own(state.sites, id)?.at ?? known.spots.get(id);
	const from = known.spots.get(foe.realmId), to = known.spots.get(foe.toId), part = Math.min(1, ((foe.goneAt ?? state.tick) - foe.departAt) / (foe.arriveAt - foe.departAt));
	return {
		x: from.x + (to.x - from.x) * part,
		y: from.y + (to.y - from.y) * part
	};
}
/** 부대가 지금 있는 자리 */
function armyAt(state, content, a) {
	if (a.camped) return a.from;
	const to = position(state, content, a.toId), part = a.arriveAt > a.departAt ? Math.max(0, Math.min(1, (state.tick - a.departAt) / (a.arriveAt - a.departAt))) : 1;
	return {
		x: a.from.x + (to.x - a.from.x) * part,
		y: a.from.y + (to.y - a.from.y) * part
	};
}
/** 이 영웅이 이끌고 들판에 머무는 부대 */
var campOf = (state, heroId) => Object.values(state.armies).find((a) => a.heroId === heroId && a.camped);
/** 성의 내구도와 보호막이 남은 시간(초) */
function siege(state, content, id) {
	const { wallBase, wallLevel, wallHeal } = content.rules, city = own(state.cities, id), x = own(state.sieges, id);
	const max = wallBase + wallLevel * (city ? levelOf(city, "town") : realmLevel(state, realm(state, content, id)));
	return {
		left: Math.max(1, max - (x ? Math.max(0, x.lost - Math.floor((state.tick - x.at) * wallHeal / HOUR$1)) : 0)),
		max,
		shield: Math.max(0, (x?.shield ?? 0) - state.tick)
	};
}
/** 지금 이 장비를 강화할 수 없는 이유. 할 수 있으면 null */
function enhanceBlock(state, content, city, item) {
	const { enhanceSure, enhanceOdds } = content.rules, most = cityStats(state, content, city).enhanceMax ?? 0;
	if (!levelOf(city, "smithy")) return "대장간을 먼저 지어 주세요";
	if (item.heroId !== null && state.heroes[item.heroId].cityId === null) return "행군 중인 영웅의 장비는 강화할 수 없습니다";
	if (item.plus >= enhanceSure + enhanceOdds.length) return "가장 높은 강화입니다";
	if (item.plus >= most) return `이 대장간은 +${most}까지 강화할 수 있습니다`;
	return shortage(state, content, city, enhanceStep(content, item).cost);
}
/** 이 자리에서 저 자리까지 가는 시간(초). 가장 느린 병종에 맞추고 종족과 영웅의 행군 속도를 더한다 */
function walk(state, content, a, b, troops, ownerId, hero) {
	const speed = Math.min(...content.units.filter((u) => troops[u.id]).map((u) => u.speed)) * (100 + (nationStats(state, content, ownerId).marchSpeed ?? 0) + (hero ? roleStat(content, hero, "march") + (gear(state, content, hero.id).marchSpeed ?? 0) : 0)) / 100;
	return Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 60 / speed - 1e-9));
}
/** 출정해서 닿을 때까지의 시간(초). 들판에 머무는 영웅은 있는 자리에서 떠난다 */
function marchTime(state, content, m) {
	const hero = m.heroId === void 0 ? void 0 : own(state.heroes, m.heroId), spot = (id) => position(state, content, id);
	return walk(state, content, (hero && campOf(state, hero.id)?.from) ?? spot(m.fromCityId), spot(m.toId), m.troops, ownerOf(state, m.fromCityId), hero);
}
/** 지금 출정할 수 없는 이유. 할 수 있으면 null. used: 연합의 다른 영웅이 같은 성에서 먼저 데려가는 병력 */
function marchBlock(state, content, actorId, m, used) {
	const from = own(state.cities, m.fromCityId), hero = own(state.heroes, m.heroId), prey = preyAt(state, content, m.toId), site = own(state.sites, m.toId), foe = own(state.foes, m.toId), camp = campOf(state, m.heroId), have = camp ? camp.troops : from?.troops ?? {}, taken = camp ? void 0 : used;
	if (!from || !(own(state.cities, m.toId) || foe || prey || realm(state, content, m.toId)) || m.fromCityId === m.toId) return "갈 수 없는 곳입니다";
	if (from.ownerId !== actorId) return "내 도시가 아닙니다";
	if (realmState(state, m.toId).vassal) return "속국입니다. 공격하려면 먼저 독립시켜야 합니다";
	if (realmState(state, m.toId).ally && !own(state.cities, m.toId)) return "동맹을 맺은 성입니다. 공격하려면 먼저 동맹을 끊어야 합니다";
	if (foe && foe.goneAt !== null) return "이미 들판을 떠났습니다";
	if (foe && friendly(state, foe.realmId)) return "우리 편인 성의 부대입니다";
	if (site && siteGone(site)) return "매장량이 바닥나 사라졌습니다";
	if (prey && respawnIn(state, m.toId)) return "이미 쓰러졌습니다. 다시 나타날 때까지 기다려 주세요";
	if (prey && !used && prey.minHeroes > 1) return `영웅 ${prey.minHeroes}명이 연합해야 도전할 수 있습니다`;
	if (site && ownerOf(state, m.toId) === actorId) return "이미 차지한 곳입니다";
	if (ownerOf(state, m.toId) !== actorId && (own(state.cities, m.toId) || realm(state, content, m.toId)) && siege(state, content, m.toId).shield) return `보호막이 있어 ${Math.ceil(siege(state, content, m.toId).shield / 60)}분 동안 공격할 수 없습니다`;
	if (!hero || hero.ownerId !== actorId || (camp ? camp.homeId : hero.cityId) !== from.id) return "이 도시에 있는 영웅을 골라 주세요";
	for (const [id, n] of Object.entries(m.troops)) if (!content.units.some((u) => u.id === id) || !Number.isSafeInteger(n) || n < 0 || n > (have[id] ?? 0) - (taken?.[id] ?? 0)) return "병력이 부족합니다";
	if (own(state.cities, m.toId)?.ownerId === actorId && housed(state, m.toId) >= content.rules.heroesPerCity) return `그 성에는 영웅의 자리가 없습니다(${content.rules.heroesPerCity}명)`;
	const total = headcount(m.troops);
	if (!total) return "데려갈 병력을 정해 주세요";
	if (camp ? total < headcount(camp.troops) : false) return "들판의 부대는 모두 함께 움직입니다";
	if (!camp && total > troopCap(state, content, hero)) return `이 영웅은 ${troopCap(state, content, hero)}명까지 이끌 수 있습니다`;
	if (foe && state.tick + marchTime(state, content, m) > foe.arriveAt) return "닿기 전에 들판을 떠납니다";
	return null;
}
/** 지금 이 연합으로 공격할 수 없는 이유. 할 수 있으면 null */
function rallyBlock(state, content, actorId, marches) {
	const first = marches[0], prey = first && preyAt(state, content, first.toId);
	if (!first || marches.some((m) => m.toId !== first.toId)) return "함께 갈 영웅을 골라 주세요";
	if (ownerOf(state, first.toId) === actorId) return "내 성에는 연합공격을 할 수 없습니다";
	if (prey && marches.length < prey.minHeroes) return `영웅 ${prey.minHeroes}명이 연합해야 도전할 수 있습니다`;
	if (marches.length > content.rules.rallyMax) return `영웅 ${content.rules.rallyMax}명까지 연합할 수 있습니다`;
	if (new Set(marches.map((m) => m.heroId)).size < marches.length) return "같은 영웅이 두 번 들어 있습니다";
	const used = {};
	for (const m of marches) {
		const taken = Object.hasOwn(used, m.fromCityId) ? used[m.fromCityId] : used[m.fromCityId] = {}, block = marchBlock(state, content, actorId, m, taken);
		if (block) return marches.length > 1 && own(state.heroes, m.heroId) ? `${state.heroes[m.heroId].name}: ${block}` : block;
		if (!campOf(state, m.heroId)) add(taken, m.troops);
	}
	return null;
}
/** 이 종족이 이때 더 내는 공격과 방어(%). 낮의 종족은 낮에, 밤의 종족은 밤에 조금 강하다 */
var sunPower = (state, content, raceId, at = state.tick) => content.races.find((r) => r.id === raceId)?.sun === "night" === isNight(state, content, at) ? content.rules.sunBonus : 0;
var raceStats = (content, raceId) => Object.fromEntries(content.races.find((r) => r.id === raceId).effects.map((e) => [e.stat, e.value]));
/** 성을 지키는 영웅들: 그 성에 있는 모두. 방어가 강한 순서다 */
function keepers(state, content, cityId) {
	const wall = (h) => heroPower(content, h, gear(state, content, h.id)).defense;
	return cityHeroes(state, cityId).sort((a, b) => wall(b) - wall(a));
}
/** 다른 성을 지키는 영웅의 수 */
var realmHeroes = (level) => 1 + Math.floor(level / 10);
/** 성 보너스(%). 성의 레벨과 시대가 오를수록 크다 */
function castleBonus(state, content, id) {
	const city = own(state.cities, id), level = city ? levelOf(city, "town") : realmLevel(state, realm(state, content, id));
	const age = city ? cityAge(state, content, city) : ageOf(content, realmAge(content, level));
	return level * content.rules.castleLevel + content.ages.filter((a) => a.order <= age.order).length * content.rules.castleAge;
}
/** 이 부대들이나 다른 성의 부대(raider)가 이곳을 칠 때의 양쪽 전력. at은 싸우는 때다. 성은 그 안의 모든 영웅과 병력이 성 보너스를 받아 함께 지킨다 */
function sides(state, content, parties, placeId, raider, at = state.tick) {
	const city = own(state.cities, placeId);
	/** 영웅이 여럿이면 전투력을 모두 더하고, 병력을 돕는 비율은 고르게 나눠 맡은 것으로 본다. castle: 성 보너스 */
	const side = (troops, x, hs, castle, lead = []) => {
		const all = [...lead, ...hs.map((h) => heroPower(content, h, gear(state, content, h.id)))];
		for (const h of hs) {
			const worn = gear(state, content, h.id);
			for (const e of [...classOf(content, h).effects, ...["attack", "defense"].map((stat) => ({
				stat,
				value: worn[stat] ?? 0
			}))]) x[e.stat] = (x[e.stat] ?? 0) + e.value / hs.length;
		}
		const n = (stat) => x[stat] ?? 0;
		return {
			troops,
			attack: n("attack"),
			defense: n("defense") + (castle === null ? 0 : n("cityDefense")),
			boost: castle ?? 0,
			rows: {
				front: {
					attack: n("front:attack"),
					defense: n("front:defense")
				},
				back: {
					attack: n("back:attack"),
					defense: n("back:defense")
				}
			},
			units: Object.fromEntries(content.units.map((u) => [u.id, n(`unit:${u.id}`)])),
			...all.length && { hero: {
				attack: all.reduce((n, h) => n + h.attack, 0),
				defense: all.reduce((n, h) => n + h.defense, 0),
				ratio: content.rules.heroRatio / all.length
			} }
		};
	};
	/** 종족의 힘에 낮밤의 힘을 더한다 */
	const sun = (x, raceId) => {
		const more = raceId ? sunPower(state, content, raceId, at) : 0;
		return {
			...x,
			attack: (x.attack ?? 0) + more,
			defense: (x.defense ?? 0) + more
		};
	};
	const race = (raceId) => sun(raceStats(content, raceId), raceId), nation = (id) => sun(nationStats(state, content, id), id === null ? void 0 : state.factions[id].raceId);
	const foeSide = (foe) => side(foe.troops, race(foeHome(state, content, foe).raceId), [], null, [realmHero(foe.level)]);
	const attackers = raider ? [foeSide(raider)] : parties.map((p) => side(p.troops, nation(p.hero.ownerId), [p.hero], null)), prey = preyAt(state, content, placeId);
	const foe = own(state.foes, placeId), ours = !foe && parties[0]?.hero.ownerId === state.playerFactionId;
	/** 이 성들 가운데 센 성들이 병력을 보탠다 */
	const lend = (ids, ratio, max) => {
		for (const def of ids.map((id) => realm(state, content, id)).sort((a, b) => realmLevel(state, b) - realmLevel(state, a)).slice(0, max)) attackers.push(side(Object.fromEntries(Object.entries(realmTroops(state, content, def)).map(([u, n]) => [u, Math.floor(n * ratio)])), race(def.raceId), [], null));
	};
	if (ours && prey?.boss && prey.minHeroes < 2 && state.league) lend(allied(state), content.rules.leagueAid, content.rules.leagueAidMax);
	if (ours && parties.length > 1 && (prey?.minHeroes ?? 0) < 2) lend(vassals(state), content.rules.vassalAid, content.rules.vassalAidMax);
	if (foe) return [
		content.units,
		attackers,
		foeSide(foe)
	];
	if (prey) return [
		[...content.units, {
			id: prey.id,
			row: "front",
			attack: prey.attack,
			defense: 0,
			hp: prey.hp
		}],
		attackers,
		{
			troops: { [prey.id]: prey.count },
			attack: 0,
			defense: 0
		}
	];
	const other = realm(state, content, placeId);
	if (other) {
		const level = realmLevel(state, other);
		return [
			content.units,
			attackers,
			side(realmTroops(state, content, other), race(other.raceId), [], castleBonus(state, content, other.id), Array.from({ length: realmHeroes(level) }, () => realmHero(level)))
		];
	}
	return [
		content.units,
		attackers,
		side(city.troops, nation(city.ownerId), keepers(state, content, placeId), castleBonus(state, content, placeId))
	];
}
/** 이 성을 지키는 모든 영웅과 병력의 전투력. 성 보너스가 들어 있다 */
var defence = (state, content, id) => {
	const [units, , d] = sides(state, content, [], id);
	return armyPower(units, [d]);
};
/** 지금 떠나면 도착해서 싸울 때의 양쪽 전력 */
var planned = (state, content, m) => {
	const list = [m].flat();
	return sides(state, content, list.map((m) => ({
		hero: state.heroes[m.heroId],
		troops: m.troops
	})), list[0].toId, void 0, state.tick + Math.max(...list.map((m) => headcount(m.troops) ? marchTime(state, content, m) : 0)));
};
/** 화면에 보여 줄 양쪽의 전투력. 여러 개를 주면 연합으로 본다 */
function powers(state, content, m) {
	const [units, a, d] = planned(state, content, m);
	return [armyPower(units, a), armyPower(units, [d])];
}
/** 난수를 바꿔 가며 미리 싸워 본 승률(0~1). 게임의 난수는 쓰지 않는다 */
function winChance(state, content, m) {
	const [units, a, d] = planned(state, content, m);
	let won = 0;
	for (let i = 1; i <= 20; i++) if (resolveBattle(units, a, d, content.rules.retreat, i * 7919).won) won++;
	return won / 20;
}
var force = (units, s) => {
	const p = armyPower(units, s);
	return Math.sqrt(p.attack * p.defense);
};
/** 이긴 쪽이 잃는 병력의 비율. 상대의 전투력이 내 전투력에 가까울수록 많이 잃는다 */
var toll = (content, winner, loser) => Math.min(.95, winner ? content.rules.lossShare * loser / winner : 0);
/** 이 비율만큼 잃고 남은 병력. 이긴 부대는 적어도 한 명이 남는다 */
function thin(troops, rate) {
	const left = Object.entries(troops).map(([id, n]) => [id, n - Math.round(n * rate)]).filter(([, n]) => n), first = Object.entries(troops).find(([, n]) => n);
	return Object.fromEntries(left.length || !first ? left : [[first[0], 1]]);
}
/** 이겼을 때 잃을 병력의 비율(0~1) */
function lossRate(state, content, m) {
	const [units, a, d] = planned(state, content, m);
	return toll(content, force(units, a), force(units, [d]));
}
/** 싸운다. 진 쪽은 병력을 모두 잃고, 이긴 쪽은 전투력에 견준 만큼 잃는다. 누구의 싸움이든 같다 */
function fight(state, content, [units, a, d]) {
	const b = resolveBattle(units, a, d, content.rules.retreat, state.rng), ours = force(units, a), theirs = force(units, [d]), rate = b.won ? toll(content, ours, theirs) : toll(content, theirs, ours);
	state.rng = b.rng;
	const parties = a.map((s) => b.won ? thin(s.troops, rate) : {}), attacker = {}, defender = b.won ? {} : thin(d.troops, rate);
	for (const p of parties) add(attacker, p);
	const full = b.won ? a.reduce((n, s) => n + headcount(s.troops), 0) : headcount(d.troops), lost = full - headcount(b.won ? attacker : defender), n = b.rounds.length;
	const rounds = b.rounds.map(([x, y], i) => {
		const mine = full - Math.round(lost * (i + 1) / n), other = i === n - 1 ? 0 : b.won ? y : x;
		return b.won ? [mine, other] : [other, mine];
	});
	return {
		...b,
		parties,
		attacker,
		defender,
		rounds
	};
}
/** 우연히 찾는 자원은 이 간격마다 본다 */
var FIND = 600;
/** 상태의 난수를 쓰지 않는다. 한꺼번에 보내든 1초씩 보내든 같은 것을 찾아야 한다 */
var luckAt = (id, mark) => nextRandom([...id].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0) >>> 0, mark))[0];
/** 지금부터 seconds초 동안의 생산. 그동안 건물과 영웅이 바뀌지 않아야 한다 */
function produce(state, content, city, seconds) {
	const stats = cityStats(state, content, city);
	const grow = (key, have, rate, cap) => {
		if (have >= cap) {
			delete city.accrued[key];
			return have;
		}
		const total = (city.accrued[key] ?? 0) + rate * seconds;
		const next = have + Math.floor(total / HOUR$1);
		if (next >= cap) delete city.accrued[key];
		else city.accrued[key] = total % HOUR$1;
		return Math.min(cap, next);
	};
	for (const r of content.resources) {
		const rate = stats[`produce:${r.id}`];
		if (rate) city.resources[r.id] = grow(r.id, city.resources[r.id] ?? 0, rate, r.unlimited ? 1e400 : stats.store ?? 0);
		const find = stats[`find:${r.id}`];
		if (find) for (let mark = Math.floor(state.tick / FIND) + 1; mark * FIND <= state.tick + seconds; mark++) add(city.resources, { [r.id]: Math.floor(find * FIND / HOUR$1 + luckAt(city.id + r.id, mark)) });
	}
	if (stats.popGrow) city.population = grow("population", city.population, stats.popGrow, stats.popCap ?? 0);
}
/** 이 줄(laneOf)에서 진행 중인 작업이 없으면 다음 것을 시작한다 */
function startNext(state, content, cityId, lane) {
	const first = Object.values(state.tasks).find((t) => t.cityId === cityId && laneOf(content, t) === lane);
	if (!first || first.finishAt !== null) return;
	first.startedAt = state.tick;
	first.finishAt = state.tick + taskTime(state, content, state.cities[cityId], first.kind, baseTime(content, first), first.kind === "train" ? content.units.find((u) => u.id === first.unitId).buildingId : first.kind === "heal" ? "hospital" : void 0);
}
function baseTime(content, t) {
	switch (t.kind) {
		case "build": return content.buildings.find((b) => b.id === t.buildingId).levels[t.level - 1].time;
		case "train": return content.units.find((u) => u.id === t.unitId).time * t.count;
		case "heal": return healStep(content, t.troops).time;
		case "research": return content.techs.find((x) => x.id === t.techId).time;
		case "nation": return ageOf(content, t.ageId).nation.time;
		case "age": return ageOf(content, t.ageId).city.time;
	}
}
function add(to, more) {
	for (const [id, n] of Object.entries(more)) if (n) to[id] = (to[id] ?? 0) + n;
}
function finishTasks(state, content) {
	for (const t of Object.values(state.tasks)) {
		if (t.finishAt === null || t.finishAt > state.tick) continue;
		delete state.tasks[t.id];
		const city = state.cities[t.cityId];
		switch (t.kind) {
			case "build":
				city.buildings[t.at].level = t.level;
				break;
			case "train":
				add(city.troops, { [t.unitId]: t.count });
				break;
			case "heal":
				add(city.troops, t.troops);
				break;
			case "research":
				state.factions[city.ownerId].techs.push(t.techId);
				break;
			case "nation":
				state.factions[city.ownerId].ageId = t.ageId;
				if (city.ownerId === state.playerFactionId) note(state, "age", ageOf(content, t.ageId).name);
				break;
			case "age": city.ageId = t.ageId;
		}
		startNext(state, content, t.cityId, laneOf(content, t));
	}
}
/** 지금 회군할 수 없는 이유. 할 수 있으면 null */
var recallBlock = (state, heroId) => {
	const a = Object.values(state.armies).find((a) => a.heroId === heroId);
	return !a ? "성에 있는 영웅입니다" : !a.camped && a.toId === a.homeId ? "이미 성으로 돌아오고 있습니다" : null;
};
/** 지금 있는 자리에서 제 성으로 돌아간다. 걸리는 시간은 싸우기 전의 병력으로 잰다 */
function goBack(state, content, army, troops = army.troops) {
	const from = armyAt(state, content, army), arriveAt = state.tick + walk(state, content, from, position(state, content, army.homeId), army.troops, army.ownerId, state.heroes[army.heroId]);
	state.armies[army.id] = {
		...army,
		from,
		toId: army.homeId,
		troops,
		departAt: state.tick,
		arriveAt,
		fightAt: arriveAt,
		rallyId: null,
		camped: false
	};
}
/** 들판에 머물며 다음 명령을 기다린다 */
var camp = (state, content, army, troops = army.troops) => {
	state.armies[army.id] = {
		...army,
		from: armyAt(state, content, army),
		toId: army.homeId,
		troops,
		departAt: state.tick,
		arriveAt: state.tick,
		fightAt: state.tick,
		rallyId: null,
		camped: true
	};
};
/** 진 성의 내구도를 깎고 보호막을 친다. 함락됐으면 left가 0이고, 새 주인의 내구도는 가득 찬다 */
function strike(state, content, id) {
	const { left, max } = siege(state, content, id), next = Math.max(0, left - content.rules.wallHit);
	state.sieges[id] = {
		lost: next ? max - next : 0,
		at: state.tick,
		shield: state.tick + content.rules.shieldSeconds
	};
	return {
		left: next,
		max
	};
}
var share$1 = (content, from) => Object.fromEntries(Object.entries(from).map(([id, n]) => [id, Math.floor(n * content.rules.raidLoss / 100)]).filter(([, n]) => n));
/** 다른 성의 창고에 있는 자원 */
var goods = (content, level) => Object.fromEntries(content.resources.filter((r) => r.realm && r.ageId === content.ages[0].id).map((r) => [r.id, (r.unlimited ? 100 : 400) * level]));
/** 빼앗은 자원을 성에 담는다. 창고에 넘치는 것은 버리고, 담은 것을 돌려준다 */
function bring(state, content, city, loot) {
	const store = cityStats(state, content, city).store ?? 0, got = Object.fromEntries(Object.entries(loot).map(([id, n]) => [id, content.resources.find((r) => r.id === id).unlimited ? n : Math.min(n, Math.max(0, store - (city.resources[id] ?? 0)))]).filter(([, n]) => n));
	add(city.resources, got);
	return got;
}
/** 싸울 때가 됐다. 연합이면 모두가 함께 싸운다 */
function arrive(state, content, army) {
	const group = Object.values(state.armies).filter((a) => a === army || a.rallyId !== null && a.rallyId === army.rallyId);
	const prey = preyAt(state, content, army.toId), site = own(state.sites, army.toId), foe = own(state.foes, army.toId), back = () => group.forEach((a) => goBack(state, content, a));
	if (foe) return foe.goneAt !== null || friendly(state, foe.realmId) ? group.forEach((a) => camp(state, content, a)) : hunt(state, content, group, bounty(state, content, foe), foe);
	if (site && (siteGone(site) || ownerOf(state, site.id) === army.ownerId)) return group.forEach((a) => camp(state, content, a));
	if (prey) return group.length < prey.minHeroes ? back() : hunt(state, content, group, prey);
	const other = realm(state, content, army.toId), city = own(state.cities, army.toId), hero = state.heroes[army.heroId];
	if (city?.ownerId === army.ownerId) {
		if (group.length > 1) return back();
		if (city.id !== army.homeId && housed(state, city.id) > content.rules.heroesPerCity) return goBack(state, content, army);
		delete state.armies[army.id];
		add(city.troops, army.troops);
		bring(state, content, city, army.loot);
		hero.cityId = city.id;
		return;
	}
	if (other && friendly(state, other.id) || siege(state, content, army.toId).shield) return back();
	const guard = city && keepers(state, content, city.id)[0], rival = other ? lord(state, content, other) : guard ? look(guard) : null;
	const enemy = other ? realmTroops(state, content, other) : { ...city.troops };
	const parties = group.map((a) => ({
		hero: state.heroes[a.heroId],
		troops: a.troops
	})), b = fight(state, content, sides(state, content, parties, army.toId));
	const xp = headcount(enemy) - headcount(b.defender);
	const levels = parties.reduce((n, p) => n + gainXp(state, content, p.hero, xp), 0), sent = {}, left = {};
	let wounded = 0;
	for (const [i, p] of parties.entries()) {
		if (b.won) revive(state, content, army.ownerId, p.troops, b.parties[i], p.hero);
		wounded += admit(state, content, state.cities[group[i].homeId], p.troops, b.parties[i]);
		add(sent, p.troops);
		add(left, b.parties[i]);
	}
	if (!b.won) revive(state, content, ownerOf(state, army.toId), enemy, b.defender, guard);
	if (city) city.troops = { ...b.defender };
	else Object.assign(mood(state, other.id, "attack", 0), {
		word: null,
		hurt: {
			troops: { ...b.defender },
			until: state.tick + content.rules.realmHeal
		}
	});
	const title = placeName(state, content, army.toId), wall = b.won ? strike(state, content, army.toId) : null;
	if (wall) fulfil(state, content, "avenge", army.toId);
	let loot = {};
	if (wall && !wall.left) {
		if (other) {
			found(state, content, army, other);
			state.fallen.push(other.id);
		} else capture(state, content, army);
		note(state, "take", title);
		loot = { ...state.cities[army.toId].resources };
	} else if (wall) {
		loot = share$1(content, other ? goods(content, realmLevel(state, other)) : city.resources);
		if (city) add(city.resources, times(loot, -1));
		for (const [i, a] of group.entries()) a.loot = Object.fromEntries(Object.entries(loot).map(([id, n]) => [id, Math.floor(n / group.length) + Number(i < n % group.length)]).filter(([, n]) => n));
	}
	for (const [i, a] of group.entries()) goBack(state, content, a, b.parties[i]);
	report(state, {
		ownerId: army.ownerId,
		heroId: hero.id,
		heroName: crew(parties.map((p) => p.hero)),
		placeId: army.toId,
		won: b.won,
		defend: false,
		title,
		heroes: parties.map((p) => look(p.hero)),
		rival,
		sent,
		left,
		enemy,
		enemyLeft: { ...b.defender },
		rounds: b.rounds,
		xp,
		levels,
		loot,
		health: Math.ceil(b.health * 100),
		items: [],
		wounded,
		wall
	});
}
/** 전투 기록에 적을 이름 */
var crew = (heroes) => !heroes[0] ? "" : heroes.length > 1 ? `${heroes[0].name} 외 ${heroes.length - 1}명` : heroes[0].name;
function report(state, r) {
	state.reports.unshift({
		id: `r${state.nextId++}`,
		tick: state.tick,
		...r
	});
	state.reports.splice(REPORTS_MAX);
}
var look = ({ name, raceId, sex, classId, level }) => ({
	name,
	raceId,
	sex,
	classId,
	level
});
/** 다른 성을 지키는 장수의 모습. 성마다 늘 같다 */
function lord(state, content, def) {
	const race = content.races.find((r) => r.id === def.raceId), sex = luckAt(def.id, 1) < .5 ? "m" : "f", pick = (list, mark) => list[Math.floor(luckAt(def.id, mark) * list.length)];
	return {
		name: pick(race.names[sex], 2),
		raceId: race.id,
		sex,
		classId: pick(race.classes, 3),
		level: realmLevel(state, def)
	};
}
/** 들판에 나온 영웅을 이겼을 때 얻는 것: 레벨이 가장 가까운 몬스터의 두 배 */
function bounty(state, content, foe) {
	const like = scenario(state, content).monsters.filter((m) => !m.boss).reduce((a, b) => Math.abs(b.level - foe.level) < Math.abs(a.level - foe.level) ? b : a);
	return {
		...like,
		id: foe.id,
		name: foe.name,
		gold: like.gold * 2,
		xp: like.xp * 2,
		spoils: like.spoils * 2
	};
}
/** 한 시간마다: 가까운 성의 영웅이 부대를 이끌고 들판에 나온다 */
function sally(state, content) {
	const { rules } = content, random = () => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v;
	}, pick = (list) => list[Math.floor(random() * list.length)];
	if (resting(state, content) || resting(state, content, state.tick + rules.foeSeconds) || Object.values(state.foes).filter((f) => f.goneAt === null).length >= rules.foeMax || random() * 100 >= rules.foeChance) return;
	const near = pick(Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId)), at = (id) => position(state, content, id), home = at(near.id), far = (id) => Math.hypot(at(id).x - home.x, at(id).y - home.y);
	const around = scenario(state, content).realms.filter((r) => !own(state.cities, r.id)).sort((a, b) => far(a.id) - far(b.id)).slice(0, 12);
	const def = pick(around.filter((r) => !friendly(state, r.id) && !Object.values(state.foes).some((f) => f.realmId === r.id))), others = around.filter((r) => r !== def);
	if (!def || !others.length) return;
	const { name, sex, classId, level } = lord(state, content, def), raid = levelOf(near, "town") >= rules.foeTown && random() * 100 < rules.foeRaid, id = `f${state.nextId++}`;
	const troops = Object.fromEntries(Object.entries(realmTroops(state, content, def)).map(([u, n]) => [u, Math.ceil(n * rules.foeShare)]).filter(([, n]) => n));
	const prey = scenario(state, content).monsters.filter((m) => !m.boss && !respawnIn(state, m.id)).sort((a, b) => far(a.id) - far(b.id)).slice(0, 12);
	if (headcount(troops)) state.foes[id] = {
		id,
		realmId: def.id,
		name,
		sex,
		classId,
		level,
		troops,
		toId: raid ? near.id : prey.length && random() < .5 ? pick(prey).id : pick(others).id,
		departAt: state.tick,
		arriveAt: state.tick + rules.foeSeconds,
		goneAt: null
	};
}
/** 다른 성이 부대를 내보내 잃은 만큼 수비군이 줄어든다 */
function bleed(state, content, def, sent, left) {
	if (own(state.cities, def.id)) return;
	const have = realmTroops(state, content, def);
	state.realms[def.id] = {
		...realmState(state, def.id),
		hurt: {
			troops: Object.fromEntries(Object.entries(have).map(([u, n]) => [u, Math.max(0, n - (sent[u] ?? 0) + (left[u] ?? 0))])),
			until: state.tick + content.rules.realmHeal
		}
	};
}
/** 다른 성 a가 b를 친 결과. 이기면 내구도를 깎고, 0이 되면 차지한다 */
function clash(state, content, a, b, sent, left, kept, won) {
	const w = state.world;
	bleed(state, content, a, sent, left);
	state.realms[b.id] = {
		...realmState(state, b.id),
		hurt: {
			troops: won ? {} : kept,
			until: state.tick + content.rules.realmHeal
		}
	};
	if (!won) return;
	if (strike(state, content, b.id).left) return tell(state, "raid", a.id, b.id);
	for (const [id, by] of Object.entries(w.lords)) if (by === b.id) delete w.lords[id];
	w.lords[b.id] = a.id;
	w.rise[a.id] = Math.min(content.rules.realmRise, (own(w.rise, a.id) ?? 0) + 1);
	w.pacts = w.pacts.filter((p) => !p.includes(b.id));
	tell(state, "take", a.id, b.id);
}
/** a가 b를 칠 수 있는지: 점령되지 않았고, 같은 편이나 플레이어의 동맹이나 속국이나 보호막이 있는 성이 아니다 */
function hostile(state, content, a, b) {
	const { lords } = state.world, friends = [a.id, ...bloc(state, a.id)];
	return !own(lords, a.id) && !friendly(state, b.id) && !friends.includes(b.id) && !friends.includes(own(lords, b.id) ?? "") && !siege(state, content, b.id).shield;
}
/** 들판을 지난 부대가 목적지에 닿았다. 몬스터면 사냥하고 성이면 공격한다. 이긴 성에서는 자원의 일부를 빼앗고 내구도를 깎는다 */
function raid(state, content, foe) {
	foe.goneAt = state.tick;
	const city = own(state.cities, foe.toId), prey = monster(state, content, foe.toId), other = realm(state, content, foe.toId), from = foeHome(state, content, foe);
	if (resting(state, content) || own(state.cities, foe.realmId)) return;
	if (prey ? respawnIn(state, prey.id) : other ? !hostile(state, content, from, other) : city?.ownerId !== state.playerFactionId || friendly(state, foe.realmId) || siege(state, content, foe.toId).shield) return;
	const guards = city ? keepers(state, content, city.id) : [], guard = guards[0], sent = { ...city?.troops }, b = fight(state, content, sides(state, content, [], foe.toId, foe));
	if (other) return clash(state, content, from, other, foe.troops, b.attacker, b.defender, b.won);
	bleed(state, content, from, foe.troops, b.attacker);
	if (prey) {
		if (b.won) {
			state.slain[prey.id] = state.tick + prey.respawn;
			tell(state, "hunt", foe.realmId, prey.id);
		}
		return;
	}
	const mine = city, xp = headcount(foe.troops) - headcount(b.attacker), levels = guards.reduce((n, h) => n + gainXp(state, content, h, xp), 0), title = mine.name;
	if (!b.won) revive(state, content, mine.ownerId, sent, b.defender, guard);
	mine.troops = { ...b.defender };
	const loot = b.won ? share$1(content, mine.resources) : {}, wall = b.won ? strike(state, content, mine.id) : null;
	add(mine.resources, times(loot, -1));
	const fallen = wall?.left === 0 && Object.values(state.cities).some((c) => c !== mine && c.ownerId === mine.ownerId);
	if (wall?.left === 0 && !fallen) {
		wall.left = 1;
		state.sieges[mine.id].lost = wall.max - 1;
	}
	report(state, {
		ownerId: mine.ownerId,
		heroId: guard?.id ?? "",
		heroName: crew(guards),
		placeId: mine.id,
		won: !b.won,
		defend: true,
		title,
		heroes: guards.map(look),
		rival: look({
			...foe,
			raceId: from.raceId
		}),
		sent,
		left: { ...b.defender },
		enemy: foe.troops,
		enemyLeft: { ...b.attacker },
		rounds: b.rounds.map(([a, d]) => [d, a]),
		xp,
		levels,
		loot,
		health: Math.ceil(headcount(b.attacker) / headcount(foe.troops) * 100),
		items: [],
		wounded: fallen ? 0 : admit(state, content, mine, sent, b.defender),
		wall
	});
	if (fallen) lose(state, content, mine, foe, b.attacker);
}
/** 내 성이 함락됐다. 머물던 영웅과 밖에 나간 영웅은 자리가 있는 내 다른 성으로 옮기고, 자리가 없으면 떠난다. 장비는 보관함에 남는다 */
function lose(state, content, city, foe, troops) {
	const at = position(state, content, city.id), far = (c) => {
		const p = position(state, content, c.id);
		return Math.hypot(p.x - at.x, p.y - at.y);
	};
	const rest = Object.values(state.cities).filter((c) => c !== city && c.ownerId === city.ownerId).sort((a, b) => far(a) - far(b));
	for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
		delete state.tasks[t.id];
		if (t.kind === "build") clear(city, t);
	}
	for (const site of citySites(state, city.id)) release(state, content, site);
	for (const a of Object.values(state.armies)) if (a.toId === city.id && a.homeId !== city.id) goBack(state, content, a);
	const homeless = [...cityHeroes(state, city.id), ...Object.values(state.armies).filter((a) => a.homeId === city.id).map((a) => state.heroes[a.heroId])];
	for (const h of homeless) {
		const a = Object.values(state.armies).find((a) => a.heroId === h.id), to = rest.find((c) => housed(state, c.id) - Number(a?.toId === c.id) < content.rules.heroesPerCity);
		if (to && a) Object.assign(a, {
			homeId: to.id,
			...a.toId === city.id && {
				toId: to.id,
				from: armyAt(state, content, a),
				departAt: state.tick,
				arriveAt: a.camped ? state.tick : Math.max(state.tick + 1, a.arriveAt),
				fightAt: a.camped ? state.tick : Math.max(state.tick + 1, a.arriveAt)
			}
		});
		else if (to) h.cityId = to.id;
		else {
			for (const x of heroItems(state, h.id)) x.heroId = null;
			delete state.heroes[h.id];
			if (a) delete state.armies[a.id];
		}
	}
	if (state.league?.cityId === city.id) state.league.cityId = rest[0].id;
	state.fallen = state.fallen.filter((id) => id !== city.id);
	note(state, "lost", city.name);
	if (scenario(state, content).realms.some((r) => r.id === city.id)) {
		delete state.cities[city.id];
		state.realms[city.id] = {
			...realmState(state, city.id),
			name: city.name
		};
		if (!own(state.world.lords, foe.realmId)) state.world.lords[city.id] = foe.realmId;
	} else Object.assign(city, {
		ownerId: null,
		troops: { ...troops },
		wounded: {},
		tavern: null,
		captives: [],
		shop: []
	});
}
/** 이 성을 속국으로 삼을 수 없는 이유. 할 수 있으면 null */
function vassalBlock(state, content, city) {
	const rest = Object.values(state.cities).filter((c) => c !== city && c.ownerId === city.ownerId), { heroesPerCity } = content.rules;
	if (!scenario(state, content).realms.some((r) => r.id === city.id)) return "처음 세운 성은 속국으로 삼을 수 없습니다";
	if (!rest.length) return "하나뿐인 성은 속국으로 삼을 수 없습니다";
	if (Object.values(state.armies).some((a) => a.homeId === city.id || a.toId === city.id)) return "이 성을 오가는 부대가 모두 닿은 뒤에 정해 주세요";
	return cityHeroes(state, city.id).length > rest.reduce((n, c) => n + Math.max(0, heroesPerCity - housed(state, c.id)), 0) ? "이 성의 영웅들이 옮겨 갈 자리가 다른 성에 없습니다" : null;
}
/** 점령했던 성을 돌려주고 속국으로 삼는다. 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮기고, 남은 포로는 풀려난다 */
function submit(state, content, city) {
	const rest = near(state, content, city.id, Object.values(state.cities).filter((c) => c !== city && c.ownerId === city.ownerId)), to = rest[0];
	for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
		delete state.tasks[t.id];
		add(city.resources, t.paid);
		if (t.kind === "heal") add(city.wounded, t.troops);
	}
	for (const site of citySites(state, city.id)) release(state, content, site);
	for (const h of cityHeroes(state, city.id)) h.cityId = rest.find((c) => housed(state, c.id) < content.rules.heroesPerCity).id;
	if (state.league?.cityId === city.id) state.league.cityId = to.id;
	for (const p of Object.values(state.pleas)) if (p.kind === "ransom" && city.captives.some((h) => h.id === p.targetId)) delete state.pleas[p.id];
	delete state.cities[city.id];
	add(to.troops, city.troops);
	add(to.wounded, city.wounded);
	stow(state, content, to, city.resources);
	Object.assign(mood(state, city.id, "vassal", content.rules.vassalFavor), {
		name: city.name,
		vassal: true,
		hurt: {
			troops: {},
			until: state.tick + content.rules.realmHeal
		}
	});
	note(state, "vassal", city.name);
}
/** 함께 도착한 부대들이 몬스터나 숲과 광산을 지키는 몬스터나 들판의 적 부대(foe)와 싸운다. 지면 몬스터는 다시 기운을 차린다. 경험치는 모두가 다 받는다 */
function hunt(state, content, group, prey, foe) {
	const place = group[0].toId, site = own(state.sites, place);
	if (respawnIn(state, place)) return group.forEach((a) => camp(state, content, a));
	const parties = group.map((a) => ({
		hero: state.heroes[a.heroId],
		troops: a.troops
	}));
	const b = fight(state, content, sides(state, content, parties, place));
	const loot = {}, items = [], left = {}, enemy = foe ? foe.troops : { [prey.id]: prey.count };
	if (foe) foe.troops = { ...b.defender };
	if (b.won) {
		if (foe) {
			foe.goneAt = state.tick;
			bleed(state, content, foeHome(state, content, foe), enemy, {});
		} else if (site) {
			release(state, content, site);
			Object.assign(site, {
				cityId: group[0].homeId,
				until: state.tick + siteSeconds(siteKind(state, content, place), site.level, site.left)
			});
		} else {
			state.slain[prey.id] = state.tick + prey.respawn;
			fulfil(state, content, "hunt", prey.id);
			if (prey.boss && !state.annals.some((x) => x.kind === "boss" && x.a === prey.name)) note(state, "boss", prey.name);
		}
		const random = () => {
			const [v, rng] = nextRandom(state.rng);
			state.rng = rng;
			return v;
		};
		const homes = group.map((a) => state.cities[a.homeId]);
		const bonus = Math.max(...parties.map((p) => gear(state, content, p.hero.id).gold ?? 0));
		let gold = Math.round(prey.gold * (.8 + random() * .4) * (100 + bonus) / 100);
		for (let i = 0; i < prey.drops; i++) {
			const odds = i === 0 && random() * 100 < prey.relic ? prey.odds.map((_, i) => Number(i === prey.odds.length - 1)) : prey.odds;
			const [item, rng] = rollItem(content, `i${state.nextId++}`, odds, state.rng);
			state.rng = rng;
			items.push(item);
			if (bag(state).length < content.rules.bagMax) state.items[item.id] = {
				...item,
				options: { ...item.options },
				heroId: null
			};
			else gold += sellPrice(content, item);
		}
		const nation = state.factions[group[0].ownerId], known = content.resources.filter((r) => !r.unlimited && ageOf(content, r.ageId).order <= ageOf(content, nation.ageId).order);
		for (let i = 0; i < (prey.boss ? 2 : 1) && known.length; i++) {
			const r = known.splice(Math.floor(random() * known.length), 1)[0], share = Math.max(1, Math.round(prey.spoils * (.7 + random() * .6) / group.length));
			for (const c of homes) {
				const have = c.resources[r.id] ?? 0, n = Math.min(share, Math.max(0, (cityStats(state, content, c).store ?? 0) - have));
				add(c.resources, { [r.id]: n });
				add(loot, { [r.id]: n });
			}
		}
		if (homes[0]) add(homes[0].resources, { gold });
		add(loot, { gold });
	}
	let levels = 0, wounded = 0;
	for (const [i, a] of group.entries()) {
		const { hero } = parties[i], after = b.parties[i];
		if (b.won) levels += gainXp(state, content, hero, prey.xp);
		if (b.won) revive(state, content, a.ownerId, a.troops, after, hero);
		wounded += admit(state, content, state.cities[a.homeId], a.troops, after);
		add(left, after);
		if (b.won) camp(state, content, a, after);
		else goBack(state, content, a, after);
	}
	const sent = {}, first = parties[0].hero;
	for (const a of group) add(sent, a.troops);
	report(state, {
		ownerId: first.ownerId,
		heroId: first.id,
		heroName: crew(parties.map((p) => p.hero)),
		placeId: foe ? foe.realmId : place,
		won: b.won,
		defend: false,
		title: site ? placeName(state, content, place) : prey.name,
		heroes: parties.map((p) => look(p.hero)),
		rival: foe ? look({
			...foe,
			raceId: foeHome(state, content, foe).raceId
		}) : null,
		sent,
		left,
		enemy,
		enemyLeft: { ...b.defender },
		rounds: b.rounds,
		xp: b.won ? prey.xp : 0,
		levels,
		loot,
		health: Math.ceil(b.health * 100),
		items,
		wounded,
		wall: null
	});
}
/** 보관함에 있는 장비 */
var bag = (state) => Object.values(state.items).filter((x) => x.heroId === null);
/** 숲이나 광산에서 주인이 손을 뗀다. 남은 매장량은 그대로 있다 */
var release = (state, content, site) => {
	Object.assign(site, {
		left: siteLeft(state, content, site),
		cityId: null,
		until: null
	});
};
/** 다 캔 숲과 광산이 사라지고, 때가 되면 내 성 하나의 둘레 어딘가에 다른 레벨로 다시 생긴다. 시작한 곳에서 멀수록, 그 성의 중앙성이 높을수록 높은 레벨이 나온다 */
function exhaust(state, content) {
	const { rules } = content, w = scenario(state, content).world, random = () => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v;
	}, pick = (list) => list[Math.floor(random() * list.length)];
	const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
	for (const x of Object.values(state.sites)) {
		if (x.until === null || x.until > state.tick) continue;
		if (x.cityId !== null) {
			Object.assign(x, {
				cityId: null,
				left: 0,
				until: state.tick + rules.siteBack
			});
			continue;
		}
		if (Object.values(state.armies).some((a) => a.toId === x.id)) continue;
		const { levels } = siteKind(state, content, x.id);
		if (w) {
			const { cities, realms, monsters } = scenario(state, content), key = (p) => `${p.x},${p.y}`, used = new Set([
				...cities,
				...realms,
				...monsters,
				...Object.values(state.sites)
			].map((d) => key(position(state, content, d.id))));
			const free = w.cells.filter((p) => !inside(w, p, state.origin) && !used.has(key(p))), city = pick(Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId)), home = position(state, content, city.id);
			const { x: px, y: py } = pick(free.sort((a, b) => far(a, home) - far(b, home)).slice(0, rules.siteCells));
			const start = {
				x: state.origin.x + w.size / 2,
				y: state.origin.y + w.size / 2
			}, part = far({
				x: px,
				y: py
			}, start) / Math.max(...w.cells.map((p) => far(p, start)));
			x.at = {
				x: px,
				y: py
			};
			x.level = Math.max(1, Math.min(levels.length, Math.round(part * levels.length * .7 + random() * (levelOf(city, "town") + 1))));
		}
		Object.assign(x, {
			left: levels[x.level - 1].reserve,
			until: null
		});
	}
}
/** 종족과 영웅의 힘으로 전사자 일부가 돌아온다. 싸움에서 이기고 지는 것은 바뀌지 않는다 */
function revive(state, content, factionId, before, after, hero) {
	const percent = (nationStats(state, content, factionId).revive ?? 0) + (hero ? classOf(content, hero).effects.find((e) => e.stat === "revive")?.value ?? 0 : 0);
	if (percent) for (const [id, n] of Object.entries(before)) add(after, { [id]: Math.floor((n - (after[id] ?? 0)) * percent / 100) });
}
/** 오른 레벨 수를 돌려준다 */
function gainXp(state, content, hero, xp) {
	const before = hero.level;
	hero.xp += Math.floor(xp * (100 + (gear(state, content, hero.id).xp ?? 0)) / 100);
	while (hero.level < content.rules.heroMaxLevel && hero.xp >= xpNeeded(content, hero.level)) hero.xp -= xpNeeded(content, hero.level++);
	if (hero.level >= content.rules.heroMaxLevel) hero.xp = 0;
	return hero.level - before;
}
/** 건물과 도시의 시대는 그대로, 작업은 취소, 자원은 일부만 넘겨받는다. 딸린 자원지는 주인 없는 땅이 되고 수비군은 흩어진다. 배운 연구는 이전 나라에 남는다. 비어 있던 성이나 옛 저장의 세력에게만 쓴다 */
function capture(state, content, army) {
	const city = state.cities[army.toId];
	for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
		delete state.tasks[t.id];
		add(city.resources, t.paid);
		if (t.kind === "train") city.population += t.population;
		else if (t.kind === "build") clear(city, t);
	}
	for (const site of citySites(state, city.id)) release(state, content, site);
	for (const [id, n] of Object.entries(city.resources)) city.resources[id] = Math.floor(n * content.rules.captureKeep);
	city.ownerId = army.ownerId;
	city.shop = [];
	city.tavern = null;
	city.troops = {};
	city.wounded = {};
}
/** 점령한 다른 성이 내 도시가 된다. 그 성의 레벨만큼 건물이 서 있고, 자원은 일부만 넘겨받는다. 부대는 돌아가므로 성은 비어 있다 */
function found(state, content, army, def) {
	const captives = capturedHeroes(state, content, def), level = realmLevel(state, def), n = 1 + Math.floor(level / 3), many = (id) => Math.min(buildingDef(content, id).levels.length, Math.ceil(1 + (n - 1) / .6));
	const has = {
		town: n,
		house: many("house"),
		farm: many("farm"),
		lumber: many("lumber"),
		warehouse: n,
		...n > 1 && {
			market: n - 1,
			lab: n - 1
		},
		barracks: n,
		...n > 3 && {
			archery: n - 2,
			stable: n - 3
		}
	};
	state.cities[def.id] = {
		id: def.id,
		name: placeName(state, content, def.id),
		ownerId: army.ownerId,
		ageId: realmAge(content, level),
		slots: startSlots(content),
		buildings: settle(content, has),
		resources: Object.fromEntries(content.resources.map((r) => [r.id, r.unlimited || r.ageId !== content.ages[0].id ? 0 : Math.floor(400 * level * content.rules.captureKeep)])),
		accrued: {},
		population: content.rules.startPopulation,
		troops: {},
		wounded: {},
		tavern: null,
		captives,
		shop: []
	};
	add(state.cities[def.id].resources, { gold: 100 * level });
	const kin = near(state, content, def.id, neutral(state, content).filter((r) => r !== def && r.raceId === def.raceId))[0];
	if (captives[0] && kin && !resting(state, content)) ask(state, content, {
		kind: "ransom",
		realmId: kin.id,
		targetId: captives[0].id,
		take: ""
	});
	delete state.realms[def.id];
	delete state.scouts[def.id];
	const w = state.world;
	delete w.lords[def.id];
	delete w.rise[def.id];
	for (const [id, by] of Object.entries(w.lords)) if (by === def.id) delete w.lords[id];
	w.pacts = w.pacts.filter((p) => !p.includes(def.id));
}
/** 함락한 성을 지키던 영웅 가운데 사로잡은 이들. 레벨이 높은 성일수록 여럿이 지킨다. 첫째는 전투에 나온 장수다 */
function capturedHeroes(state, content, def) {
	const boss = lord(state, content, def), level = Math.min(content.rules.heroMaxLevel, boss.level), list = [];
	for (let i = 0; i < realmHeroes(level); i++) {
		const [roll, next] = nextRandom(state.rng);
		state.rng = next;
		if (roll * 100 >= content.rules.captiveChance) continue;
		const [hero, rng] = recruit(content, def.raceId, level / 3, `h${state.nextId++}`, [
			...list,
			...Object.values(state.heroes),
			boss
		].map((h) => h.name), state.rng, i ? { level } : {
			name: boss.name,
			sex: boss.sex,
			classId: boss.classId,
			level
		});
		state.rng = rng;
		list.push(hero);
	}
	return list;
}
/** 처음 짓다가 그만둔 건물의 자리를 비운다 */
function clear(city, t) {
	if (own(city.buildings, t.at)?.level === 0) delete city.buildings[t.at];
}
/** 선술집에 새 영웅들을 들인다. 때가 되지 않았으면 그대로다 */
function visit(state, content) {
	for (const city of Object.values(state.cities)) {
		if (city.ownerId === null || city.tavern && city.tavern.until > state.tick || !levelOf(city, "tavern")) continue;
		const { tavernSeconds } = content.rules, due = city.tavern?.until ?? state.tick;
		city.tavern = {
			offers: guests(state, content, city),
			until: due + (Math.floor((state.tick - due) / tavernSeconds) + 1) * tavernSeconds,
			paid: 0
		};
	}
}
/** 선술집에 올 영웅들을 뽑는다 */
function guests(state, content, city) {
	const luck = cityStats(state, content, city).heroLuck ?? 0, offers = [];
	while (offers.length < content.rules.tavernOffers) {
		const taken = [...offers, ...Object.values(state.heroes)].map((h) => h.name);
		const [hero, rng] = recruit(content, state.factions[city.ownerId].raceId, luck, `h${state.nextId++}`, taken, state.rng);
		state.rng = rng;
		offers.push(hero);
	}
	return offers;
}
/** 한 시간마다: 연합장이 몫을 받고, 속국이 자원을 바치고, 동맹의 친밀도가 식고, 가까운 성이 동맹을 제안하거나 멀어진 동맹이 약속을 깬다 */
function diplomacy(state, content) {
	const { rules } = content, chance = (percent) => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v * 100 < percent;
	};
	const lead = state.league && state.cities[state.league.cityId], rest = resting(state, content);
	if (lead) stow(state, content, lead, leagueIncome(state, content));
	stow(state, content, lead ?? Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), tribute(state, content));
	for (const [id, r] of Object.entries(state.realms)) if (r.ally) {
		if (state.tick % rules.fadeSeconds === 0) mood(state, id, "fade", r.favor - 1);
		if (!rest && r.favor < rules.breakFavor && chance(rules.breakChance)) {
			Object.assign(r, {
				ally: false,
				word: "broke"
			});
			note(state, "broke", placeName(state, content, id));
		}
	} else if (!rest && r.favor >= rules.offerFavor && !r.word && !proposeBlock(state, content, id) && chance(rules.offerChance)) r.word = "offer";
}
/** 친밀도를 바꾼다. 충분히 친해진 순간 상대가 먼저 동맹을 제안한다 */
function warm(state, content, id, kind, by, giftAt) {
	const before = realmState(state, id).favor, r = mood(state, id, kind, before + by), { offerFavor } = content.rules;
	r.giftAt = giftAt ?? r.giftAt;
	if (before < offerFavor && r.favor >= offerFavor && !resting(state, content) && !proposeBlock(state, content, id)) r.word = "offer";
}
/** 값이 같은 자원을 서로 바꾼다 */
function barter(state, content, city, def, give, take, kind, favor) {
	const goods = tradeGoods(state, content, city, def);
	pay(state, city, { [give]: goods[give] });
	stow(state, content, city, { [take]: goods[take] });
	warm(state, content, def.id, kind, favor, state.tick + content.rules.tradeSeconds);
}
/** 내 것이 아닌 다른 성 */
var neutral = (state, content) => scenario(state, content).realms.filter((r) => !own(state.cities, r.id));
/** 이곳에서 가까운 순서 */
function near(state, content, id, list) {
	const p = position(state, content, id), far = (x) => {
		const q = position(state, content, x.id);
		return Math.hypot(p.x - q.x, p.y - q.y);
	};
	return list.map((x) => [far(x), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
function ask(state, content, p) {
	if (Object.keys(state.pleas).length >= content.rules.pleaMax) return;
	const id = `p${state.nextId++}`;
	state.pleas[id] = {
		id,
		...p,
		state: "asked",
		until: state.tick + content.rules.pleaWait
	};
}
/** 한 시간마다: 가까운 성 하나가 요청을 보낸다. 요즘 나와 싸운 성은 부탁하지 않고, 들어줄 수 없는 것도 부탁하지 않는다 */
function plead(state, content) {
	const { rules } = content, open = Object.values(state.pleas), random = () => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v;
	}, pick = (list) => list[Math.floor(random() * list.length)];
	if (resting(state, content) || random() * 100 >= rules.pleaChance) return;
	const home = Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), best = Math.max(...Object.values(state.heroes).filter((h) => h.ownerId === state.playerFactionId).map((h) => h.level));
	const def = pick(near(state, content, home.id, neutral(state, content)).slice(0, 12).filter((r) => !own(state.world.lords, r.id) && !realmState(state, r.id).word && !open.some((p) => p.realmId === r.id || p.targetId === r.id) && !state.reports.some((x) => x.placeId === r.id)));
	if (!def) return;
	const goods = Object.keys(tradeGoods(state, content, home, def));
	const swap = pick(goods.flatMap((give) => goods.filter((take) => !tradeBlock(state, content, home, def, give, take)).map((take) => ({
		give,
		take
	}))));
	const prey = pick(near(state, content, def.id, scenario(state, content).monsters.filter((m) => !m.boss && m.level <= best && !respawnIn(state, m.id) && !open.some((p) => p.targetId === m.id))).slice(0, 3));
	const rival = near(state, content, def.id, neutral(state, content).filter((r) => r !== def && realmLevel(state, r) <= best && realmState(state, r.id).favor < rules.proposeFavor && !open.some((p) => p.realmId === r.id || p.targetId === r.id) && hostile(state, content, def, r)))[0];
	const wish = pick([
		swap && {
			kind: "trade",
			targetId: swap.give,
			take: swap.take
		},
		prey && {
			kind: "hunt",
			targetId: prey.id,
			take: ""
		},
		rival && {
			kind: "avenge",
			targetId: rival.id,
			take: ""
		}
	].filter((x) => !!x));
	if (wish) ask(state, content, {
		realmId: def.id,
		...wish
	});
}
/** 맡은 부탁이 끝났다 */
function close(state, content, p, good) {
	p.state = good ? "done" : "failed";
	warm(state, content, p.realmId, good ? "plea" : "late", good ? content.rules.pleaFavor[p.kind] : -content.rules.pleaFail);
}
var fulfil = (state, content, kind, targetId) => {
	for (const p of Object.values(state.pleas)) if (p.kind === kind && p.targetId === targetId && p.state === "taken" && p.until >= state.tick) close(state, content, p, true);
};
/** 때가 지났거나 이제 뜻이 없는 요청을 정리한다. 남이 먼저 해결한 부탁은 벌 없이 없던 일이 된다 */
function sift(state, content) {
	for (const p of Object.values(state.pleas)) {
		if (own(state.cities, p.realmId)) {
			delete state.pleas[p.id];
			continue;
		}
		if (p.state === "done" || p.state === "failed") continue;
		if (!(p.kind === "trade" || (p.kind === "hunt" ? !respawnIn(state, p.targetId) : p.kind === "avenge" ? !own(state.cities, p.targetId) && !friendly(state, p.targetId) : Object.values(state.cities).some((c) => c.captives.some((h) => h.id === p.targetId)))) || p.state === "asked" && p.until <= state.tick) delete state.pleas[p.id];
		else if (p.until <= state.tick) close(state, content, p, false);
	}
}
/** 사건에서 주고받는 양. 가장 높은 중앙성의 레벨을 곱한다 */
var eventScale = (state) => Math.max(1, ...Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId).map((c) => levelOf(c, "town")));
/** 한 시간마다: 쉬는 시간이 아니면 가끔 일이 생긴다. 답을 기다리는 일은 하나뿐이다 */
function happen(state, content) {
	const { events, rules } = content;
	if (!rules.eventChance || !events.length || state.event || resting(state, content)) return;
	const [roll, next] = nextRandom(state.rng), [which, rng] = nextRandom(next);
	state.rng = rng;
	if (roll * 100 < rules.eventChance) state.event = {
		id: events[Math.floor(which * events.length)].id,
		until: state.tick + rules.pleaWait,
		done: null
	};
}
/** 고른 일을 벌인다. 결과는 확인할 때까지 남는다 */
function settleEvent(state, content, choice) {
	const e = state.event, x = e && content.events.find((d) => d.id === e.id)?.choices[choice], home = Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId);
	if (!e) return fail("이미 지나간 일입니다");
	if (e.done) {
		state.event = null;
		return { ok: true };
	}
	if (!x) return fail("고를 수 없습니다");
	const scale = eventScale(state), cost = times(x.cost ?? {}, scale), block = shortage(state, content, home, cost), random = () => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v;
	};
	if (block) return fail(block);
	pay(state, home, cost);
	const won = x.chance === void 0 || random() * 100 < x.chance;
	e.done = {
		choice,
		won,
		item: null
	};
	if (!won) return { ok: true };
	stow(state, content, home, times(x.gain ?? {}, scale));
	if (x.people) home.population = Math.max(home.population, Math.min(home.population + x.people * scale, cityStats(state, content, home).popCap ?? 0));
	if (x.xp) {
		for (const h of Object.values(state.heroes)) if (h.ownerId === state.playerFactionId) gainXp(state, content, h, x.xp * scale);
	}
	if (x.favor) for (const r of near(state, content, home.id, neutral(state, content).filter((r) => !friendly(state, r.id))).slice(0, 3)) warm(state, content, r.id, "event", x.favor);
	if (x.item) {
		const [item, rng] = rollItem(content, `i${state.nextId++}`, itemOdds(content, scale), state.rng);
		state.rng = rng;
		e.done.item = item;
		if (bag(state).length < content.rules.bagMax) state.items[item.id] = {
			...item,
			options: { ...item.options },
			heroId: null
		};
		else add(home.resources, { gold: sellPrice(content, item) });
	}
	return { ok: true };
}
function note(state, kind, a) {
	state.annals.unshift({
		tick: state.tick,
		kind,
		a
	});
	state.annals.splice(ANNALS_MAX);
}
var NEWS_MAX = 12;
function tell(state, kind, a, b) {
	state.world.news.unshift({
		tick: state.tick,
		kind,
		a,
		b
	});
	state.world.news.splice(NEWS_MAX);
}
/** 한 시간마다: 다른 성끼리 이웃을 점령하고 동맹을 맺는다. 플레이어의 성과 동맹은 건드리지 않는다 */
function rivalry(state, content) {
	const { rules } = content, w = state.world, random = () => {
		const [v, rng] = nextRandom(state.rng);
		state.rng = rng;
		return v;
	}, pick = (list) => list[Math.floor(random() * list.length)];
	if (resting(state, content)) return;
	const free = scenario(state, content).realms.filter((r) => !own(state.cities, r.id)), at = (id) => position(state, content, id);
	const around = (r) => {
		const p = at(r.id), far = (x) => {
			const q = at(x.id);
			return Math.hypot(p.x - q.x, p.y - q.y);
		};
		return free.filter((x) => x !== r).sort((a, b) => far(a) - far(b)).slice(0, 6);
	};
	/** 이웃을 한 번 친다. 싸우고 남은 병력이 많은 쪽이 이기기 쉽다 */
	const attack = (a, b) => {
		const have = realmTroops(state, content, a), held = realmTroops(state, content, b), x = headcount(have) ** 2, y = headcount(held) ** 2, won = random() * (x + y) < x, rate = toll(content, 1, Math.min(x, y) / Math.max(x, y, 1));
		const sent = Object.fromEntries(Object.entries(have).map(([u, n]) => [u, Math.ceil(n * rules.foeShare)]));
		clash(state, content, a, b, sent, won ? thin(sent, rate) : {}, won ? {} : thin(held, rate), won);
	};
	for (const id of Object.keys(state.sieges)) {
		const { left, max, shield } = siege(state, content, id), b = realm(state, content, id);
		if (left === max && !shield) delete state.sieges[id];
		else if (b && !shield && rules.realmWars && !state.reports.some((r) => r.placeId === id && r.wall)) {
			const a = around(b).filter((r) => hostile(state, content, r, b)).sort((p, q) => headcount(realmTroops(state, content, q)) - headcount(realmTroops(state, content, p)))[0];
			if (a) attack(a, b);
		}
	}
	for (let i = 0; i < rules.realmWars; i++) {
		if (random() * 100 >= rules.realmWarChance) continue;
		const a = pick(free.filter((r) => !own(w.lords, r.id)));
		if (!a) break;
		const b = pick(around(a).filter((r) => hostile(state, content, a, r)));
		if (b) attack(a, b);
	}
	if (random() * 100 < rules.realmPactChance) {
		const known = free.filter((r) => w.pacts.some((p) => p.includes(r.id))), a = pick(known.length && random() < .6 ? known : free.filter((r) => !own(w.lords, r.id)));
		const friends = a ? bloc(state, a.id) : [], b = a && pick(around(a).filter((r) => !own(w.lords, r.id) && !friends.includes(r.id)));
		if (a && b) {
			w.pacts.push([a.id, b.id]);
			w.pacts.splice(0, w.pacts.length - rules.realmPactMax);
			tell(state, "pact", a.id, b.id);
		}
	}
}
/** 게임 시간을 보낸다. 그 사이(마지막 1초를 빼고)에는 아무 일도 끝나지 않아야 한다 */
function advance(state, content, seconds) {
	for (const city of Object.values(state.cities)) produce(state, content, city, seconds);
	state.tick += seconds;
	finishTasks(state, content);
	exhaust(state, content);
	visit(state, content);
	if (state.tick % HOUR$1 === 0) {
		diplomacy(state, content);
		rivalry(state, content);
		sally(state, content);
		plead(state, content);
		happen(state, content);
	}
	for (const a of Object.values(state.armies)) if (!a.camped && a.fightAt <= state.tick && state.armies[a.id] === a) arrive(state, content, a);
	for (const f of Object.values(state.foes)) {
		if (f.goneAt === null && f.arriveAt <= state.tick) raid(state, content, f);
		if (f.goneAt !== null && !Object.values(state.armies).some((a) => a.toId === f.id)) delete state.foes[f.id];
	}
	for (const [id, x] of Object.entries(state.scouts)) if (x.until <= state.tick) delete state.scouts[id];
	sift(state, content);
	if (state.event && !state.event.done && state.event.until <= state.tick) state.event = null;
}
/** 게임 시간을 1초 보낸다 */
var tick = (state, content) => advance(state, content, 1);
/** 앱을 꺼 둔 시간을 한꺼번에 보낸다. 켜 둔 것과 똑같이 모든 것이 진행된다. 빨리 끝나게, 다음에 무언가 바뀌는 때까지 건너뛴다 */
function runClosed(state, content, seconds) {
	for (let left = seconds; left > 0;) {
		const events = [
			...Object.values(state.tasks).map((t) => t.finishAt ?? 1e400),
			...Object.values(state.armies).filter((a) => !a.camped).map((a) => a.fightAt),
			...Object.values(state.cities).filter((c) => c.ownerId !== null && levelOf(c, "tavern")).map((c) => c.tavern?.until ?? 0),
			...Object.values(state.foes).map((f) => f.arriveAt),
			...Object.values(state.sites).map((x) => x.until ?? 1e400),
			...Object.values(state.pleas).filter((p) => p.state === "asked" || p.state === "taken").map((p) => p.until),
			state.event && !state.event.done ? state.event.until : 1e400,
			(Math.floor(state.tick / HOUR$1) + 1) * HOUR$1
		];
		const step = Math.max(1, Math.min(left, ...events.map((at) => at - state.tick)));
		advance(state, content, step);
		left -= step;
	}
}
/** 명령 하나를 실행한다. 실패하면 상태를 전혀 바꾸지 않고 이유를 돌려준다. 플레이어와 AI가 함께 쓴다 */
function execute(state, content, actorId, cmd) {
	if (cmd.type === "recall") {
		const a = Object.values(state.armies).find((a) => a.heroId === cmd.heroId), block = recallBlock(state, cmd.heroId);
		if (!a || a.ownerId !== actorId) return fail("밖에 나간 내 부대가 아닙니다");
		if (block) return fail(block);
		goBack(state, content, a);
		const rest = a.rallyId === null ? [] : Object.values(state.armies).filter((x) => x.rallyId === a.rallyId), fightAt = Math.max(state.tick, ...rest.map((x) => x.arriveAt));
		for (const x of rest) x.fightAt = fightAt;
		return { ok: true };
	}
	if (cmd.type === "event") return actorId === state.playerFactionId ? settleEvent(state, content, cmd.choice) : fail("고를 수 없습니다");
	if (cmd.type === "plea") {
		const p = own(state.pleas, cmd.pleaId), def = p && realm(state, content, p.realmId), home = Object.values(state.cities).find((c) => c.ownerId === actorId);
		if (!p || !def || !home || actorId !== state.playerFactionId) return fail("이미 지나간 요청입니다");
		if (p.state === "taken") return fail("이미 맡은 부탁입니다");
		if (p.state === "asked" && !cmd.accept) warm(state, content, p.realmId, "refuse", -content.rules.pleaRefuse);
		else if (p.state === "asked") {
			if (p.kind === "hunt" || p.kind === "avenge") {
				Object.assign(p, {
					state: "taken",
					until: state.tick + content.rules.pleaSeconds[p.kind]
				});
				return { ok: true };
			}
			const block = p.kind === "trade" ? tradeBlock(state, content, home, def, p.targetId, p.take) : null, favor = content.rules.pleaFavor[p.kind];
			if (block) return fail(block);
			if (p.kind === "trade") barter(state, content, home, def, p.targetId, p.take, "plea", favor);
			else {
				for (const c of Object.values(state.cities)) c.captives = c.captives.filter((h) => h.id !== p.targetId);
				warm(state, content, p.realmId, "plea", favor);
			}
		}
		delete state.pleas[p.id];
		return { ok: true };
	}
	const task = cmd.type === "cancelTask" ? own(state.tasks, cmd.taskId) : void 0;
	if (cmd.type === "cancelTask" && !task) return fail("이미 끝났거나 없는 작업입니다");
	const city = own(state.cities, cmd.type === "cancelTask" ? task.cityId : cmd.type === "march" ? cmd.fromCityId : cmd.type === "rally" ? cmd.marches[0]?.fromCityId ?? "" : "realmId" in cmd && !("cityId" in cmd) ? Object.values(state.cities).find((c) => c.ownerId === actorId)?.id ?? "" : cmd.cityId);
	if (!city) return fail("없는 도시입니다");
	if (city.ownerId !== actorId) return fail("내 도시가 아닙니다");
	const other = "realmId" in cmd ? realm(state, content, cmd.realmId) : void 0;
	if ("realmId" in cmd && (!other || actorId !== state.playerFactionId)) return fail("없는 성입니다");
	/** 비용을 내고 대기열에 넣는다 */
	const order = (task, cost) => {
		pay(state, city, cost);
		const id = `t${state.nextId++}`;
		state.tasks[id] = {
			id,
			cityId: city.id,
			startedAt: null,
			finishAt: null,
			paid: { ...cost },
			...task
		};
		startNext(state, content, city.id, laneOf(content, state.tasks[id]));
		return { ok: true };
	};
	/** 바로 떠난다. fightAt: 연합이 모두 모이는 때 */
	const depart = (m, fightAt, rallyId) => {
		const departAt = state.tick, arriveAt = departAt + marchTime(state, content, m), waiting = campOf(state, m.heroId);
		if (waiting) return void Object.assign(waiting, {
			toId: m.toId,
			departAt,
			arriveAt,
			fightAt,
			rallyId,
			camped: false
		});
		const from = state.cities[m.fromCityId], troops = Object.fromEntries(Object.entries(m.troops).filter(([, n]) => n)), id = `a${state.nextId++}`;
		add(from.troops, times(troops, -1));
		for (const [id, n] of Object.entries(from.troops)) if (!n) delete from.troops[id];
		state.armies[id] = {
			id,
			ownerId: actorId,
			heroId: m.heroId,
			homeId: from.id,
			from: { ...position(state, content, from.id) },
			toId: m.toId,
			troops,
			departAt,
			arriveAt,
			fightAt,
			rallyId,
			camped: false,
			loot: {}
		};
		state.heroes[m.heroId].cityId = null;
	};
	/** 이 장비를 이 영웅에게 줄 수 없는 이유 */
	const wearBlock = (x, heroId) => {
		const hero = own(state.heroes, heroId), need = kindOf(content, x).classId;
		if (!hero || hero.ownerId !== actorId) return "내 영웅이 아닙니다";
		if (hero.cityId === null) return "행군 중인 영웅의 장비는 바꿀 수 없습니다";
		return need && need !== hero.classId ? `${content.classes.find((c) => c.id === need).name}만 쓸 수 있습니다` : null;
	};
	/** 장비를 입힌다. 같은 자리에 있던 것은 보관함으로 간다 */
	const wear = (x, heroId) => {
		for (const y of heroItems(state, heroId)) if (y !== x && kindOf(content, y).slot === kindOf(content, x).slot) y.heroId = null;
		x.heroId = heroId;
	};
	/** 내가 가진 장비. 이 게임에서는 플레이어만 장비를 갖는다 */
	const mine = (id) => actorId === state.playerFactionId ? own(state.items, id) : void 0;
	const away = (x) => x.heroId !== null && state.heroes[x.heroId].cityId === null;
	switch (cmd.type) {
		case "league":
		case "nameRealm":
		case "renameCity": {
			const name = cmd.name.trim();
			if (!name) return fail("이름을 입력해 주세요");
			if ([...name].length > 12) return fail(`이름은 12자까지 쓸 수 있습니다`);
			if (cmd.type === "league") {
				const block = actorId !== state.playerFactionId ? "창설할 수 없습니다" : leagueBlock(state, content);
				if (block) return fail(block);
				if (!state.league) note(state, "league", name);
				state.league = {
					name,
					cityId: city.id
				};
			} else if (cmd.type === "nameRealm") state.realms[other.id] = {
				...realmState(state, other.id),
				name
			};
			else city.name = name;
			return { ok: true };
		}
		case "build": {
			const block = buildBlock(state, content, city, cmd.buildingId);
			if (block) return fail(block);
			const def = buildingDef(content, cmd.buildingId);
			if (!openPlots(content, city, def.id).includes(cmd.plot)) return fail("이 자리에는 지을 수 없습니다");
			const at = `b${state.nextId++}`;
			city.buildings[at] = {
				defId: def.id,
				level: 0,
				plot: cmd.plot
			};
			return order({
				kind: "build",
				buildingId: def.id,
				at,
				level: 1
			}, def.levels[0].cost);
		}
		case "upgrade": {
			const block = upgradeBlock(state, content, city, cmd.at);
			if (block) return fail(block);
			const { defId, level } = city.buildings[cmd.at];
			return order({
				kind: "build",
				buildingId: defId,
				at: cmd.at,
				level: level + 1
			}, buildingDef(content, defId).levels[level].cost);
		}
		case "slot": {
			const price = slotPrice(content, city, cmd.kind);
			if (!price) return fail("칸을 끝까지 늘렸습니다");
			const block = shortage(state, content, city, price);
			if (block) return fail(block);
			pay(state, city, price);
			city.slots[cmd.kind]++;
			return { ok: true };
		}
		case "research": {
			const block = researchBlock(state, content, city, cmd.techId);
			return block ? fail(block) : order({
				kind: "research",
				techId: cmd.techId
			}, content.techs.find((x) => x.id === cmd.techId).cost);
		}
		case "advance": {
			const block = advanceBlock(state, content, city, cmd.kind);
			if (block) return fail(block);
			const next = nextAge(content, cmd.kind === "nation" ? state.factions[actorId].ageId : city.ageId);
			return order({
				kind: cmd.kind,
				ageId: next.id
			}, (cmd.kind === "nation" ? next.nation : next.city).cost);
		}
		case "train": {
			const block = trainBlock(state, content, city, cmd.unitId, cmd.count);
			if (block) return fail(block);
			const def = content.units.find((u) => u.id === cmd.unitId);
			const population = def.population * cmd.count;
			city.population -= population;
			return order({
				kind: "train",
				unitId: def.id,
				count: cmd.count,
				population
			}, times(def.cost, cmd.count));
		}
		case "heal": {
			const block = healBlock(state, content, city, cmd.troops);
			if (block) return fail(block);
			const troops = Object.fromEntries(Object.entries(cmd.troops).filter(([, n]) => n));
			add(city.wounded, times(troops, -1));
			return order({
				kind: "heal",
				troops
			}, healStep(content, troops).cost);
		}
		case "scout": {
			const block = scoutBlock(state, content, other);
			if (block) return fail(block);
			const { cost, time } = scoutStep(state, content, other), at = state.tick + time;
			pay(state, city, cost);
			state.scouts[other.id] = {
				at,
				until: at + content.rules.scoutSeconds
			};
			return { ok: true };
		}
		case "march": {
			const block = marchBlock(state, content, actorId, cmd);
			if (block) return fail(block);
			depart(cmd, state.tick + marchTime(state, content, cmd), null);
			return { ok: true };
		}
		case "rally": {
			const block = rallyBlock(state, content, actorId, cmd.marches);
			if (block) return fail(block);
			const fightAt = state.tick + Math.max(...cmd.marches.map((m) => marchTime(state, content, m))), rallyId = `g${state.nextId++}`;
			for (const m of cmd.marches) depart(m, fightAt, rallyId);
			return { ok: true };
		}
		case "trade": {
			const block = tradeBlock(state, content, city, other, cmd.give, cmd.take);
			if (block) return fail(block);
			barter(state, content, city, other, cmd.give, cmd.take, "trade", content.rules.tradeFavor);
			return { ok: true };
		}
		case "propose": {
			const block = proposeBlock(state, content, other.id);
			if (block) return fail(block);
			const r = state.realms[other.id], [roll, rng] = nextRandom(state.rng);
			state.rng = rng;
			if (r.word === "offer" || roll * 100 < r.favor) {
				r.ally = true;
				note(state, "ally", placeName(state, content, other.id));
			} else mood(state, other.id, "jilt", r.favor - content.rules.refuseFavor);
			r.word = null;
			return { ok: true };
		}
		case "answer": {
			const r = own(state.realms, other.id);
			if (!r?.word) return fail("답할 것이 없습니다");
			if (r.word === "offer" && cmd.accept) {
				const block = proposeBlock(state, content, other.id);
				if (block) return fail(block);
				r.ally = true;
				note(state, "ally", placeName(state, content, other.id));
			} else if (r.word === "offer") mood(state, other.id, "jilt", r.favor - content.rules.refuseFavor);
			r.word = null;
			return { ok: true };
		}
		case "breakPact": {
			const r = own(state.realms, other.id);
			if (!r?.ally && !r?.vassal) return fail("동맹이 아닙니다");
			note(state, r.vassal ? "free" : "broke", placeName(state, content, other.id));
			if (r.ally) mood(state, other.id, "break", 0);
			Object.assign(r, {
				ally: false,
				vassal: false
			});
			return { ok: true };
		}
		case "vassal": {
			const block = cmd.accept ? vassalBlock(state, content, city) : null;
			if (block) return fail(block);
			state.fallen = state.fallen.filter((id) => id !== city.id);
			if (cmd.accept) submit(state, content, city);
			return { ok: true };
		}
		case "browse": {
			if (!levelOf(city, "shop")) return fail("상점을 먼저 지어 주세요");
			const odds = itemOdds(content, cityStats(state, content, city).shopLuck ?? 0);
			city.shop = Array.from({ length: content.rules.shopOffers }, () => {
				const [item, rng] = rollItem(content, `i${state.nextId++}`, odds, state.rng);
				state.rng = rng;
				return item;
			});
			return { ok: true };
		}
		case "buy": {
			const item = city.shop.find((x) => x.id === cmd.itemId);
			if (!item) return fail("이미 팔린 물건입니다");
			if (actorId !== state.playerFactionId) return fail("살 수 없습니다");
			const cost = { gold: itemGrade(content, item).price };
			const short = (cmd.heroId !== null ? wearBlock(item, cmd.heroId) : bag(state).length >= content.rules.bagMax ? "보관함이 가득 찼습니다" : null) ?? shortage(state, content, city, cost);
			if (short) return fail(short);
			pay(state, city, cost);
			city.shop = city.shop.filter((x) => x !== item);
			const bought = state.items[item.id] = {
				...item,
				heroId: null
			};
			if (cmd.heroId !== null) wear(bought, cmd.heroId);
			return { ok: true };
		}
		case "sell": {
			const item = mine(cmd.itemId);
			if (!item || item.heroId !== null) return fail("보관함에 있는 장비만 팔 수 있습니다");
			if (!levelOf(city, "shop")) return fail("상점을 먼저 지어 주세요");
			delete state.items[item.id];
			add(city.resources, { gold: sellPrice(content, item) });
			return { ok: true };
		}
		case "equip": {
			const item = mine(cmd.itemId);
			if (!item) return fail("없는 장비입니다");
			const block = away(item) ? "행군 중인 영웅의 장비는 바꿀 수 없습니다" : cmd.heroId === null ? null : wearBlock(item, cmd.heroId);
			if (block) return fail(block);
			if (cmd.heroId === null) item.heroId = null;
			else wear(item, cmd.heroId);
			return { ok: true };
		}
		case "enhance": {
			const item = mine(cmd.itemId), block = item && enhanceBlock(state, content, city, item);
			if (!item || block) return fail(block || "없는 장비입니다");
			const { cost, chance } = enhanceStep(content, item), [roll, rng] = nextRandom(state.rng);
			state.rng = rng;
			pay(state, city, cost);
			if (roll * 100 < chance) item.plus++;
			return { ok: true };
		}
		case "hire": {
			const hero = city.tavern?.offers.find((h) => h.id === cmd.heroId);
			if (!hero) return fail("이미 떠난 영웅입니다");
			const cost = hireCost(state, content, hero), block = housed(state, city.id) >= content.rules.heroesPerCity ? `한 성에는 영웅을 ${content.rules.heroesPerCity}명까지 둘 수 있습니다` : shortage(state, content, city, cost);
			if (block) return fail(block);
			pay(state, city, cost);
			city.tavern.offers = city.tavern.offers.filter((h) => h !== hero);
			state.heroes[hero.id] = {
				...hero,
				ownerId: actorId,
				cityId: city.id
			};
			state.freeHire = false;
			return { ok: true };
		}
		case "reroll": {
			if (!city.tavern) return fail("선술집에 찾아온 영웅이 없습니다");
			const cost = rerollCost(state, content, city), short = shortage(state, content, city, cost);
			if (short) return fail(short);
			pay(state, city, cost);
			if (state.freeRerolls) state.freeRerolls--;
			else city.tavern.paid++;
			city.tavern.offers = guests(state, content, city);
			return { ok: true };
		}
		case "exchange": {
			const block = exchangeBlock(state, content, city, cmd.give, cmd.take, cmd.amount);
			if (block) return fail(block);
			const n = marketGain(state, content, cmd.give, cmd.take, cmd.amount);
			pay(state, city, { [cmd.give]: cmd.amount });
			stow(state, content, city, { [cmd.take]: n });
			return { ok: true };
		}
		case "captive": {
			const hero = city.captives.find((h) => h.id === cmd.heroId);
			if (!hero) return fail("사로잡은 영웅이 아닙니다");
			if (cmd.accept && housed(state, city.id) >= content.rules.heroesPerCity) return fail(`한 성에는 영웅을 ${content.rules.heroesPerCity}명까지 둘 수 있습니다`);
			city.captives = city.captives.filter((h) => h !== hero);
			for (const p of Object.values(state.pleas)) if (p.kind === "ransom" && p.targetId === hero.id) {
				warm(state, content, p.realmId, "captive", -(cmd.accept ? content.rules.pleaRefuse : content.rules.pleaFavor.ransom));
				delete state.pleas[p.id];
			}
			if (cmd.accept) state.heroes[hero.id] = {
				...hero,
				ownerId: actorId,
				cityId: city.id
			};
			return { ok: true };
		}
		case "dismiss": {
			const hero = own(state.heroes, cmd.heroId);
			if (!hero || hero.cityId !== city.id) return fail("이 성에 있는 영웅이 아닙니다");
			if (Object.values(state.heroes).filter((h) => h.ownerId === actorId).length < 2) return fail("마지막 영웅은 내보낼 수 없습니다");
			for (const x of heroItems(state, hero.id)) x.heroId = null;
			delete state.heroes[hero.id];
			return { ok: true };
		}
		case "cancelTask": {
			const t = task;
			const ratio = t.finishAt === null ? 1 : content.rules.refundStarted;
			for (const [id, n] of Object.entries(t.paid)) city.resources[id] = (city.resources[id] ?? 0) + Math.floor(n * ratio);
			if (t.kind === "train") city.population += t.population;
			else if (t.kind === "heal") add(city.wounded, t.troops);
			else if (t.kind === "build") clear(city, t);
			delete state.tasks[t.id];
			startNext(state, content, city.id, laneOf(content, t));
			return { ok: true };
		}
	}
}
// src/core/save.ts
var MIGRATIONS = {
	1: (s, content) => {
		const { cities: start } = newGame(content, s.scenarioId, 0), first = Object.values(start)[0];
		const buildings = {
			...Object.fromEntries(content.buildings.filter((b) => b.startLevel).map((b) => [b.id, b.startLevel])),
			lumber: 1
		};
		return {
			...s,
			nextId: 1,
			tasks: {},
			cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => {
				const { troops, ...rest } = start[id] ?? first;
				return [id, {
					...rest,
					buildings,
					...c
				}];
			}))
		};
	},
	2: (s, content) => {
		const start = newGame(content, s.scenarioId, 0), { cities, playerFactionId: ownerId } = content.scenarios.find((x) => x.id === s.scenarioId), cityId = cities.find((c) => c.ownerId === ownerId).id;
		return {
			...s,
			heroes: Object.fromEntries(startHeroes(content, start.factions[ownerId].raceId).map((h) => [h.id, {
				...h,
				ownerId,
				cityId
			}])),
			armies: {},
			reports: [],
			cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
				troops: start.cities[id]?.troops,
				...c
			}]))
		};
	},
	3: (s, content) => {
		const { sites: known, factions } = newGame(content, s.scenarioId, 0), tasks = { ...s.tasks }, cities = {};
		const sites = Object.fromEntries(Object.keys(known).map((id) => [id, {
			id,
			cityId: null,
			level: 0,
			workers: 0,
			troops: {}
		}]));
		for (const [id, c] of Object.entries(s.cities)) {
			const { lumber = 0, quarry = 0, ...levels } = c.buildings;
			const finer = (b, level) => level && content.buildings.find((d) => d.id === b).plots.length > 1 ? Math.min(20, Math.ceil(1 + (level - 1) / .6)) : level;
			for (const b of Object.keys(levels)) levels[b] = finer(b, levels[b]);
			const fresh = Object.values(s.tasks).filter((t) => t.cityId === id && t.kind === "build" && !["lumber", "quarry"].includes(t.buildingId) && !levels[t.buildingId]).map((t) => t.buildingId);
			const city = cities[id] = {
				...c,
				resources: { ...c.resources },
				buildings: settle(content, {
					...levels,
					...Object.fromEntries(fresh.map((b) => [b, 1]))
				})
			};
			for (const b of fresh) city.buildings[b].level = 0;
			const near = (kindId) => {
				const def = content.scenarios.find((x) => x.id === s.scenarioId).sites.find((x) => x.id === `${id}-${kindId}`);
				return def && c.ownerId !== null ? sites[def.id] : void 0;
			};
			const forest = near("forest"), pit = near("quarry");
			if (forest) Object.assign(forest, {
				cityId: id,
				level: lumber
			});
			if (pit && quarry) {
				const crew = Math.min(40, Math.floor(c.population / 2));
				Object.assign(pit, {
					cityId: id,
					workers: crew
				});
				city.population -= crew;
				city.resources.stone = (city.resources.stone ?? 0) + 400 * quarry;
			}
			let first = true;
			for (const t of Object.values(s.tasks)) if (t.cityId === id && t.kind === "build") {
				if (t.buildingId === "quarry" || t.buildingId === "lumber" && !forest) {
					for (const [r, n] of Object.entries(t.paid)) city.resources[r] = (city.resources[r] ?? 0) + n;
					delete tasks[t.id];
					continue;
				}
				tasks[t.id] = {
					...t,
					at: t.buildingId === "lumber" ? forest.id : t.buildingId,
					level: finer(t.buildingId, t.level - 1) + 1
				};
				if (first && t.finishAt === null) Object.assign(tasks[t.id], {
					startedAt: s.tick,
					finishAt: s.tick + content.buildings.find((b) => b.id === t.buildingId).levels[tasks[t.id].level - 1].time
				});
				first = false;
			}
		}
		return {
			...s,
			tasks,
			cities,
			sites,
			factions: Object.fromEntries(Object.entries(s.factions).map(([id, f]) => [id, {
				raceId: factions[id].raceId,
				techs: [],
				...f
			}])),
			armies: Object.fromEntries(Object.entries(s.armies).map(([id, { fromCityId, toCityId, ...a }]) => [id, {
				...a,
				fromId: fromCityId,
				toId: toCityId
			}])),
			reports: s.reports.map(({ cityId, ...r }) => ({
				...r,
				placeId: cityId
			}))
		};
	},
	4: (s, content) => {
		const born = (id) => startHeroes(content, id.slice(0, id.lastIndexOf("-"))).find((h) => h.id === id);
		return {
			...s,
			heroes: Object.fromEntries(Object.entries(s.heroes).map(([id, h]) => [id, {
				...born(id),
				level: h.level,
				xp: h.xp,
				ownerId: h.ownerId,
				cityId: h.cityId
			}])),
			cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
				...c,
				tavern: null
			}])),
			reports: s.reports.map((r) => ({
				...r,
				heroName: born(r.heroId).name
			}))
		};
	},
	5: (s, content) => ({
		...s,
		items: {},
		slain: {},
		realms: {},
		league: null,
		origin: ((w) => w ? {
			x: w.x,
			y: w.y
		} : {
			x: 0,
			y: 0
		})(content.scenarios.find((x) => x.id === s.scenarioId)?.world),
		cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
			...c,
			shop: [],
			slots: startSlots(content),
			...barracks(c, content)
		}])),
		tasks: lanes(s, content),
		armies: Object.fromEntries(Object.entries(s.armies).map(([id, a]) => [id, {
			...a,
			rallyId: null
		}])),
		reports: s.reports.map((r) => ({
			...r,
			health: r.won ? 0 : 100,
			items: []
		}))
	}),
	6: (s, content) => {
		const { cities, sites, realms, monsters } = content.scenarios.find((x) => x.id === s.scenarioId);
		return {
			...s,
			foes: {},
			epoch: 0,
			world: freshWorld(),
			reports: s.reports.map((r) => {
				const h = s.heroes[r.heroId];
				return {
					...r,
					defend: false,
					title: s.cities[r.placeId]?.name ?? [
						...cities,
						...sites,
						...realms,
						...monsters
					].find((p) => p.id === r.placeId)?.name ?? "",
					heroes: h ? [{
						name: h.name,
						raceId: h.raceId,
						sex: h.sex,
						classId: h.classId,
						level: h.level
					}] : [],
					rival: null
				};
			})
		};
	},
	7: (s, content) => ({
		...s,
		sieges: {},
		cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
			...c,
			captives: []
		}])),
		armies: Object.fromEntries(Object.entries(s.armies).map(([id, { fromId, ...a }]) => {
			const mine = (x) => Object.hasOwn(s.cities, x) && ownerOf(s, x) === a.ownerId;
			return [id, {
				...a,
				homeId: mine(fromId) ? fromId : mine(a.toId) ? a.toId : Object.keys(s.cities).find(mine),
				from: { ...position(s, content, fromId) },
				fightAt: a.arriveAt,
				camped: false,
				loot: {}
			}];
		})),
		reports: s.reports.map((r) => ({
			...r,
			wall: null
		}))
	}),
	8: (s) => ({
		...s,
		pleas: {}
	}),
	9: (s) => ({
		...s,
		scouts: {},
		cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
			...c,
			wounded: {}
		}])),
		reports: s.reports.map((r) => ({
			...r,
			wounded: 0
		}))
	}),
	10: (s) => ({
		...s,
		event: null,
		fallen: [],
		annals: [],
		realms: Object.fromEntries(Object.entries(s.realms).map(([id, r]) => [id, {
			...r,
			vassal: false,
			why: []
		}]))
	}),
	11: (s, content) => ({
		...s,
		cities: Object.fromEntries(Object.entries(s.cities).map(([id, { land = 4, ...c }]) => {
			const resources = { ...c.resources }, buildings = {}, used = {};
			const busy = (at) => Object.values(s.tasks).some((t) => t.kind === "build" && t.cityId === id && t.at === at) ? 1 : 0;
			for (const gold of [
				500,
				1500,
				5e3,
				15e3,
				45e3,
				13e4
			].slice(0, land - 4)) resources.gold = (resources.gold ?? 0) + gold;
			for (const [at, b] of Object.entries(c.buildings).sort(([p, a], [q, b]) => busy(q) - busy(p) || b.level - a.level)) {
				const def = content.buildings.find((d) => d.id === b.defId), plot = used[b.defId] ?? 0;
				used[b.defId] = plot + 1;
				if (plot < def.plots.length) buildings[at] = {
					defId: b.defId,
					level: b.level,
					plot
				};
				else for (const step of def.levels.slice(0, b.level)) for (const [r, n] of Object.entries(step.cost)) resources[r] = (resources[r] ?? 0) + n;
			}
			return [id, {
				...c,
				resources,
				buildings
			}];
		}))
	}),
	12: (s, content) => {
		const { sites } = newGame(content, s.scenarioId, 0), tasks = { ...s.tasks }, { plots } = content.buildings.find((b) => b.id === "lumber"), { sites: defs } = content.scenarios.find((x) => x.id === s.scenarioId);
		const cities = Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
			...c,
			resources: { ...c.resources },
			buildings: { ...c.buildings }
		}]));
		const mills = {};
		const mill = (id, level) => {
			const plot = mills[id] ?? 0, at = plot ? `lumber-${plot + 1}` : "lumber";
			mills[id] = plot + 1;
			cities[id].buildings[at] = {
				defId: "lumber",
				level,
				plot
			};
			return at;
		};
		for (const x of Object.values(s.sites).sort((a, b) => b.level - a.level)) {
			const site = sites[x.id], city = x.cityId === null ? void 0 : cities[x.cityId], t = Object.values(tasks).find((t) => t.kind === "build" && t.at === x.id);
			if (!site || !city) continue;
			Object.assign(site, {
				cityId: x.cityId,
				until: s.tick + siteSeconds(content.siteKinds.find((k) => k.id === defs.find((d) => d.id === x.id).kindId), site.level)
			});
			city.population += x.workers;
			if (!x.level && !t) continue;
			if ((mills[x.cityId] ?? 0) < plots.length) {
				const finer = (n) => Math.ceil(1 + (n - 1) / .6), level = t ? finer(x.level + 1) - 1 : finer(x.level), at = mill(x.cityId, level);
				if (t) tasks[t.id] = {
					...t,
					at,
					level: level + 1
				};
				continue;
			}
			for (let i = 0; i < x.level; i++) city.resources.food = (city.resources.food ?? 0) + Number((80 * 1.8 ** i).toPrecision(2));
			if (t) {
				for (const [r, n] of Object.entries(t.paid)) city.resources[r] = (city.resources[r] ?? 0) + n;
				delete tasks[t.id];
			}
		}
		for (const c of Object.values(cities)) if (c.ownerId !== null && !mills[c.id]) mill(c.id, 1);
		return {
			...s,
			sites,
			tasks,
			cities
		};
	},
	13: (s, content) => ({
		...s,
		freeHire: false,
		freeRerolls: content.rules.rerollFree,
		cities: Object.fromEntries(Object.entries(s.cities).map(([id, c]) => [id, {
			...c,
			tavern: c.tavern && {
				...c.tavern,
				paid: 0
			}
		}]))
	})
};
/** 그때는 훈련소 없이도 훈련했다. 한 채를 세워 준다 */
var barracks = (c, content) => Object.values(c.buildings).some((b) => b.defId === "barracks") || !content.buildings.some((b) => b.id === "barracks") ? {} : { buildings: {
	...c.buildings,
	barracks: {
		defId: "barracks",
		level: 1
	}
} };
/** 이제 건설과 연구는 칸마다, 훈련은 훈련소마다 함께 진행한다. 기다리던 것 가운데 새 줄의 맨 앞이 된 것을 시작한다 */
function lanes(s, content) {
	const seen = /* @__PURE__ */ new Set();
	return Object.fromEntries(Object.entries(s.tasks).map(([id, t]) => {
		const line = `${t.cityId}:${laneOf(content, t)}`, first = !seen.has(line);
		seen.add(line);
		return [id, first && t.finishAt === null ? {
			...t,
			startedAt: s.tick,
			finishAt: s.tick + baseTime(content, t)
		} : t];
	}));
}
/** 버전 5까지 있던 다른 세력의 도시는 스스로 발전하는 성(realms)으로 바뀌었다. 플레이어가 차지하지 않은 것은 도시 목록에서 뺀다 */
function lonely(s, content) {
	const def = content.scenarios.find((x) => x.id === s?.scenarioId);
	if (!def || !isObj(s.cities) || !isObj(s.factions)) return s;
	const gone = (id) => def.realms.some((r) => r.id === id) && s.cities[id]?.ownerId !== s.playerFactionId;
	const without = (map, drop) => isObj(map) ? Object.fromEntries(Object.entries(map).filter(([id, x]) => !drop(x, id))) : map;
	const cities = without(s.cities, (_, id) => gone(id));
	return {
		...s,
		cities,
		tasks: without(s.tasks, (t) => gone(t?.cityId)),
		factions: without(s.factions, (_, id) => id !== s.playerFactionId && !def.factions.some((f) => f.id === id)),
		...isObj(s.sites) && { sites: Object.fromEntries(Object.entries(s.sites).map(([id, x]) => [id, typeof x?.cityId === "string" && gone(x.cityId) ? {
			...x,
			cityId: null,
			level: 0,
			workers: 0
		} : x])) }
	};
}
var encode = (file) => JSON.stringify(file);
function decode(raw, content, migrations = MIGRATIONS, target = 14) {
	let file;
	try {
		file = JSON.parse(raw);
	} catch {
		return {
			ok: false,
			error: "저장 내용이 깨져 읽을 수 없습니다"
		};
	}
	if (!isObj(file) || !isInt(file.seq) || !isInt(file.savedAt) || !isObj(file.state) || !isInt(file.state.schemaVersion)) return {
		ok: false,
		error: "저장 형식이 맞지 않습니다"
	};
	const from = file.state.schemaVersion;
	if (from > target) return {
		ok: false,
		newer: true,
		error: "더 새로운 버전의 게임에서 저장한 파일입니다"
	};
	let state = file.state;
	try {
		if (from < 6) state = lonely(state, content);
		for (let v = from; v < target; v++) {
			const step = migrations[v];
			if (!step) return {
				ok: false,
				error: `버전 ${v} 저장을 바꿀 방법이 없습니다`
			};
			state = {
				...step(state, content),
				schemaVersion: v + 1
			};
		}
		if (isObj(state.factions) && isObj(state.cities) && content.scenarios.some((x) => x.id === state.scenarioId)) {
			const added = newGame(content, state.scenarioId, 0, state.factions[state.playerFactionId]?.raceId);
			state.factions = {
				...added.factions,
				...state.factions
			};
			state.cities = {
				...added.cities,
				...state.cities
			};
			if (isObj(state.sites)) state.sites = {
				...added.sites,
				...state.sites
			};
		}
		const problems = checkState(state, content);
		if (problems.length) return {
			ok: false,
			error: problems.join(", ")
		};
	} catch {
		return {
			ok: false,
			error: "저장 내용을 새 버전으로 바꾸지 못했습니다"
		};
	}
	state.contentVersion = content.version;
	return {
		ok: true,
		file: {
			seq: file.seq,
			savedAt: file.savedAt,
			state
		},
		migratedFrom: from < target ? from : null
	};
}
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isInt = (v) => Number.isSafeInteger(v) && v >= 0;
/** 불러온 상태가 규칙에 맞는지 본다. 조용히 고치지 않고 문제를 모두 돌려준다 */
function checkState(s, content) {
	const errors = [];
	const scenario = content.scenarios.find((x) => x.id === s.scenarioId);
	if (!scenario) return [`없는 시나리오 "${s.scenarioId}"`];
	if (!isInt(s.tick)) errors.push("게임 시간이 잘못됐습니다");
	if (!isInt(s.rng)) errors.push("난수 상태가 잘못됐습니다");
	if (!isObj(s.factions) || !isObj(s.cities)) return [...errors, "세력이나 도시 목록이 없습니다"];
	const w = scenario.world, o = s.origin;
	if (!isObj(o) || !isInt(o.x) || !isInt(o.y) || w && (o.x + w.size > w.width || o.y + w.size > w.height)) errors.push("시작한 자리가 잘못됐습니다");
	const { factions, cities } = s;
	const hasAge = (id) => content.ages.some((a) => a.id === id);
	const isTech = (id) => content.techs.some((x) => x.id === id);
	const hasFaction = (id) => typeof id === "string" && Object.hasOwn(factions, id);
	if (s.playerFactionId !== scenario.playerFactionId) errors.push("플레이어 세력이 맞지 않습니다");
	for (const def of scenario.factions) if (!hasFaction(def.id)) errors.push(`세력 "${def.id}"이 없습니다`);
	for (const def of scenario.cities) if (!Object.hasOwn(cities, def.id)) errors.push(`도시 "${def.id}"가 없습니다`);
	for (const id of Object.keys(cities)) if (![...scenario.cities, ...scenario.realms].some((d) => d.id === id)) errors.push(`"${id}"는 이 시나리오에 없는 도시입니다`);
	for (const [id, f] of Object.entries(factions)) if (!isObj(f) || f.id !== id || !hasAge(f.ageId) || !content.races.some((r) => r.id === f.raceId) || !Array.isArray(f.techs) || new Set(f.techs).size !== f.techs.length || !f.techs.every(isTech)) errors.push(`세력 "${id}"의 내용이 잘못됐습니다`);
	for (const [id, c] of Object.entries(cities)) if (!isObj(c) || c.id !== id || typeof c.name !== "string" || !c.name || !hasAge(c.ageId) || !(c.ownerId === null || hasFaction(c.ownerId))) errors.push(`도시 "${id}"의 내용이 잘못됐습니다`);
	if (!errors.length && !Object.values(cities).some((c) => c.ownerId === s.playerFactionId)) errors.push("플레이어의 도시가 없습니다");
	if (errors.length) return errors;
	const amounts = (v, known) => isObj(v) && Object.entries(v).every(([id, n]) => known(id) && isInt(n));
	const isResource = (id) => content.resources.some((r) => r.id === id);
	const isUnit = (id) => content.units.some((u) => u.id === id);
	const maxLevel = (id) => content.buildings.find((b) => b.id === id)?.levels.length ?? -1;
	/** 저마다 정해진 자리에 하나씩만 선다. 레벨 0은 처음 짓는 중일 때만 있다 */
	const isPlaced = (c, id, b) => {
		const def = isObj(b) && content.buildings.find((d) => d.id === b.defId);
		if (!def || !isInt(b.level) || b.level > def.levels.length || !/^[a-z][a-z0-9-]*$/.test(id)) return false;
		if (/^b\d+$/.test(id) && Number(id.slice(1)) >= s.nextId) return false;
		if (!isInt(b.plot) || b.plot >= def.plots.length || Object.values(c.buildings).filter((x) => x?.defId === def.id && x.plot === b.plot).length > 1) return false;
		return b.level !== 0 || isObj(s.tasks) && Object.values(s.tasks).some((t) => t?.kind === "build" && t.cityId === c.id && t.at === id);
	};
	for (const c of Object.values(cities)) {
		if (!amounts(c.resources, isResource)) errors.push(`도시 "${c.id}"의 자원이 잘못됐습니다`);
		if (!amounts(c.accrued, (id) => id === "population" || isResource(id))) errors.push(`도시 "${c.id}"의 생산량이 잘못됐습니다`);
		if (!isInt(c.population)) errors.push(`도시 "${c.id}"의 인구가 잘못됐습니다`);
		if (!amounts(c.troops, isUnit) || !amounts(c.wounded, isUnit)) errors.push(`도시 "${c.id}"의 병력이 잘못됐습니다`);
		const most = (k) => startSlots(content)[k] + content.rules.slotPrices[k].length;
		if (!isObj(c.slots) || !["build", "research"].every((k) => isInt(c.slots[k]) && c.slots[k] >= startSlots(content)[k] && c.slots[k] <= most(k))) errors.push(`도시 "${c.id}"의 건설 칸이나 연구 칸이 잘못됐습니다`);
		if (!isObj(c.buildings) || !Object.entries(c.buildings).every(([id, b]) => isPlaced(c, id, b))) errors.push(`도시 "${c.id}"의 건물이 잘못됐습니다`);
	}
	if (!isObj(s.sites)) return [...errors, "자원지가 없습니다"];
	const { sites } = s;
	for (const def of scenario.sites) if (!Object.hasOwn(sites, def.id)) errors.push(`자원지 "${def.id}"가 없습니다`);
	for (const [id, x] of Object.entries(sites)) {
		const def = scenario.sites.find((d) => d.id === id), here = isObj(x) && isInt(x.level) ? content.siteKinds.find((k) => k.id === def?.kindId)?.levels[x.level - 1] : void 0;
		if (!def || !here || x.id !== id || !isInt(x.left) || x.left > here.reserve || !(x.until === null || isInt(x.until)) || !(x.at === null || isObj(x.at) && isInt(x.at.x) && isInt(x.at.y)) || !(x.cityId === null || x.until !== null && typeof x.cityId === "string" && Object.hasOwn(cities, x.cityId) && cities[x.cityId].ownerId !== null)) errors.push(`자원지 "${id}"의 내용이 잘못됐습니다`);
	}
	if (!isInt(s.nextId) || !isObj(s.tasks)) return [...errors, "작업 목록이 잘못됐습니다"];
	if (errors.length) return errors;
	const numbered = (letter, id) => new RegExp(`^${letter}\\d+$`).test(id) && Number(id.slice(1)) < s.nextId;
	const order = (id) => content.ages.find((a) => a.id === id)?.order ?? -1;
	const seen = /* @__PURE__ */ new Set();
	/** 작업이 가리키는 건물의 지금 레벨. 없는 건물이면 undefined */
	const levelAt = (t) => {
		if (typeof t.at !== "string") return void 0;
		const b = Object.hasOwn(cities[t.cityId].buildings, t.at) ? cities[t.cityId].buildings[t.at] : null;
		return b?.defId === t.buildingId ? b.level : void 0;
	};
	for (const [id, t] of Object.entries(s.tasks)) {
		const city = isObj(t) && typeof t.cityId === "string" && Object.hasOwn(cities, t.cityId) ? cities[t.cityId] : null;
		const line = `${t?.cityId}:${isObj(t) && laneOf(content, t)}`, active = !seen.has(line);
		const faction = city?.ownerId ? factions[city.ownerId] : null;
		const only = t?.kind === "build" ? `${t.cityId}/${t.at}` : t?.kind === "research" ? `${faction?.id}/${t.techId}` : t?.kind === "nation" ? `${faction?.id}/나라` : t?.kind === "age" ? `${t.cityId}/시대` : id;
		if (!(faction && !seen.has(only) && (t.kind === "build" ? t.level <= maxLevel(t.buildingId) && t.level === (levelAt(t) ?? NaN) + 1 : t.kind === "train" ? isUnit(t.unitId) && isInt(t.count) && t.count > 0 && isInt(t.population) : t.kind === "heal" ? amounts(t.troops, isUnit) && Object.values(t.troops).some((n) => n > 0) : t.kind === "research" ? isTech(t.techId) && !faction.techs.includes(t.techId) : t.kind === "nation" ? order(t.ageId) > order(faction.ageId) : t.kind === "age" && order(t.ageId) > order(city.ageId) && order(t.ageId) <= order(faction.ageId))) || t.id !== id || !numbered("t", id) || !amounts(t.paid, isResource) || (active ? !isInt(t.startedAt) || !isInt(t.finishAt) || t.finishAt < t.startedAt : t.startedAt !== null || t.finishAt !== null)) {
			errors.push(`작업 "${id}"의 내용이 잘못됐습니다`);
			continue;
		}
		seen.add(line).add(only);
	}
	if (!isObj(s.heroes) || !isObj(s.armies) || !Array.isArray(s.reports)) return [...errors, "영웅, 부대, 전투 기록이 없습니다"];
	const isRealm = (id) => scenario.realms.some((r) => r.id === id);
	if (!isObj(s.realms) || !Object.entries(s.realms).every(([id, r]) => isRealm(id) && isObj(r) && (r.name === null || typeof r.name === "string" && !!r.name) && isInt(r.favor) && r.favor <= 100 && isInt(r.giftAt) && typeof r.ally === "boolean" && [
		null,
		"offer",
		"broke"
	].includes(r.word) && !(r.ally && r.word) && typeof r.vassal === "boolean" && !(r.vassal && (r.ally || r.word)) && Array.isArray(r.why) && r.why.every((x) => isObj(x) && isInt(x.tick) && WHYS.includes(x.kind) && Number.isSafeInteger(x.by)) && (r.hurt === null || isObj(r.hurt) && isInt(r.hurt.until) && amounts(r.hurt.troops, isUnit)))) errors.push("다른 성의 상태가 잘못됐습니다");
	const lead = isObj(s.league) && typeof s.league.cityId === "string" && Object.hasOwn(cities, s.league.cityId) ? cities[s.league.cityId] : null;
	if (s.league !== null && !(lead?.ownerId === s.playerFactionId && typeof s.league.name === "string" && s.league.name)) errors.push("연합의 내용이 잘못됐습니다");
	const isMonster = (id) => scenario.monsters.some((m) => m.id === id);
	const isLook = (x) => isObj(x) && typeof x.name === "string" && !!x.name && (x.sex === "m" || x.sex === "f") && content.classes.some((c) => c.id === x.classId) && isInt(x.level) && x.level > 0;
	if (!isObj(s.foes) || !Object.entries(s.foes).every(([id, f]) => isLook(f) && f.id === id && numbered("f", id) && isRealm(f.realmId) && (isRealm(f.toId) || isMonster(f.toId) || Object.hasOwn(cities, f.toId)) && f.toId !== f.realmId && amounts(f.troops, isUnit) && isInt(f.departAt) && isInt(f.arriveAt) && f.arriveAt > f.departAt && (f.goneAt === null || isInt(f.goneAt) && f.goneAt >= f.departAt))) return [...errors, "들판의 부대가 잘못됐습니다"];
	if (!isObj(s.pleas) || !Object.entries(s.pleas).every(([id, p]) => isObj(p) && p.id === id && numbered("p", id) && isRealm(p.realmId) && isInt(p.until) && [
		"asked",
		"taken",
		"done",
		"failed"
	].includes(p.state) && (p.kind === "trade" ? isResource(p.targetId) && isResource(p.take) : p.take === "" && (p.kind === "hunt" ? isMonster(p.targetId) : p.kind === "avenge" ? isRealm(p.targetId) : p.kind === "ransom" && typeof p.targetId === "string")))) errors.push("다른 성의 요청이 잘못됐습니다");
	if (!Array.isArray(s.fallen) || new Set(s.fallen).size !== s.fallen.length || !s.fallen.every((id) => isRealm(id) && Object.hasOwn(cities, id) && cities[id].ownerId === s.playerFactionId)) errors.push("함락한 성의 목록이 잘못됐습니다");
	if (!Array.isArray(s.annals) || !s.annals.every((x) => isObj(x) && isInt(x.tick) && ANNALS.includes(x.kind) && typeof x.a === "string")) errors.push("연대기가 잘못됐습니다");
	const life = s.world, isPair = (list) => Array.isArray(list) && list.length === 2 && list.every(isRealm) && list[0] !== list[1];
	if (!isInt(s.epoch) || !isObj(life) || !isObj(life.lords) || !Object.entries(life.lords).every(isPair) || !isObj(life.rise) || !Object.entries(life.rise).every(([id, n]) => isRealm(id) && isInt(n)) || !Array.isArray(life.pacts) || !life.pacts.every(isPair) || !Array.isArray(life.news) || !life.news.every((n) => isObj(n) && isInt(n.tick) && [
		"take",
		"raid",
		"pact",
		"hunt"
	].includes(n.kind) && isRealm(n.a) && (n.kind === "hunt" ? isMonster(n.b) : isRealm(n.b)))) errors.push("다른 성끼리 벌인 일이 잘못됐습니다");
	const isPlace = (id) => isMonster(id) || isRealm(id) || Object.hasOwn(s.foes, id) || typeof id === "string" && (Object.hasOwn(cities, id) || Object.hasOwn(sites, id));
	const leading = Object.values(s.armies).map((a) => a?.heroId);
	const isHero = (h, id) => {
		const race = isObj(h) && content.races.find((r) => r.id === h.raceId), base = isObj(h) ? h.base : null;
		return !!race && h.id === id && typeof id === "string" && (numbered("h", id) || startHeroes(content, race.id).some((x) => x.id === id)) && (h.sex === "m" || h.sex === "f") && typeof h.name === "string" && !!h.name && content.roles.some((r) => r.id === h.roleId) && content.classes.some((c) => c.id === h.classId) && isInt(h.grade) && !!content.grades[h.grade - 1] && isObj(base) && STATS$1.every((k) => isInt(base[k])) && isInt(h.xp) && isInt(h.level) && h.level >= 1 && h.level <= content.rules.heroMaxLevel;
	};
	if (!isObj(s.scouts) || !Object.entries(s.scouts).every(([id, x]) => isRealm(id) && isObj(x) && isInt(x.at) && isInt(x.until) && x.until >= x.at)) errors.push("정찰이 잘못됐습니다");
	if (!isObj(s.sieges) || !Object.entries(s.sieges).every(([id, x]) => (isRealm(id) || Object.hasOwn(cities, id)) && isObj(x) && isInt(x.lost) && isInt(x.at) && isInt(x.shield))) errors.push("성의 내구도가 잘못됐습니다");
	if (typeof s.freeHire !== "boolean" || !isInt(s.freeRerolls)) errors.push("선술집의 무료 횟수가 잘못됐습니다");
	const offered = /* @__PURE__ */ new Set();
	/** 고용하면 영웅의 ID가 되므로 어디에도 겹치면 안 된다 */
	const isOffer = (h) => isHero(h, h?.id) && !("ownerId" in h) && !("cityId" in h) && !Object.hasOwn(s.heroes, h.id) && !offered.has(h.id) && !!offered.add(h.id);
	for (const c of Object.values(cities)) {
		if (c.tavern !== null && !(isObj(c.tavern) && isInt(c.tavern.until) && isInt(c.tavern.paid) && Array.isArray(c.tavern.offers) && c.tavern.offers.every(isOffer))) errors.push(`도시 "${c.id}"의 선술집이 잘못됐습니다`);
		if (!Array.isArray(c.captives) || !c.captives.every(isOffer)) errors.push(`도시 "${c.id}"의 포로가 잘못됐습니다`);
		if (Object.values(s.heroes).filter((h) => h?.cityId === c.id).length > content.rules.heroesPerCity) errors.push(`도시 "${c.id}"의 영웅이 너무 많습니다`);
	}
	for (const [id, h] of Object.entries(s.heroes)) if (!isHero(h, id) || !hasFaction(h.ownerId) || (h.cityId === null ? leading.filter((x) => x === id).length !== 1 : typeof h.cityId !== "string" || !Object.hasOwn(cities, h.cityId) || cities[h.cityId].ownerId !== h.ownerId)) errors.push(`영웅 "${id}"의 내용이 잘못됐습니다`);
	if (!isObj(s.items) || !isObj(s.slain)) return [...errors, "장비나 몬스터 목록이 없습니다"];
	const isItem = (x, id) => {
		return !!(isObj(x) && isInt(x.grade) ? content.itemGrades[x.grade - 1] : void 0) && x.id === id && typeof id === "string" && numbered("i", id) && content.itemKinds.some((k) => k.id === x.kindId) && isInt(x.plus) && x.plus <= content.rules.enhanceSure + content.rules.enhanceOdds.length && amounts(x.options, (o) => content.options.some((d) => d.id === o)) && Object.entries(x.options).every(([o, n]) => n >= 1 && n <= optionMax(content, o, x.grade));
	};
	const happening = isObj(s.event) ? content.events.find((d) => d.id === s.event.id) : void 0, done = s.event?.done;
	if (s.event !== null && !(happening && isInt(s.event.until) && (done === null || isObj(done) && !!happening.choices[done.choice] && typeof done.won === "boolean" && (done.item === null || isItem(done.item, done.item?.id))))) errors.push("돌발 사건이 잘못됐습니다");
	const worn = /* @__PURE__ */ new Set(), stocked = /* @__PURE__ */ new Set();
	for (const [id, x] of Object.entries(s.items)) {
		const hero = isObj(x) && typeof x.heroId === "string" && Object.hasOwn(s.heroes, x.heroId) ? s.heroes[x.heroId] : null, kind = isItem(x, id) ? kindOf(content, x) : null;
		const place = `${x?.heroId}/${kind?.slot}`;
		if (!kind || x.heroId !== null && (!hero || hero.ownerId !== s.playerFactionId || worn.has(place) || kind.classId && kind.classId !== hero.classId)) errors.push(`장비 "${id}"의 내용이 잘못됐습니다`);
		else if (hero) worn.add(place);
	}
	for (const c of Object.values(cities)) if (!Array.isArray(c.shop) || !c.shop.every((x) => isItem(x, x?.id) && !("heroId" in x) && !Object.hasOwn(s.items, x.id) && !stocked.has(x.id) && !!stocked.add(x.id))) errors.push(`도시 "${c.id}"의 상점이 잘못됐습니다`);
	if (!Object.entries(s.slain).every(([id, at]) => isMonster(id) && isInt(at))) errors.push("몬스터의 상태가 잘못됐습니다");
	for (const [id, a] of Object.entries(s.armies)) {
		const hero = isObj(a) && typeof a.heroId === "string" && Object.hasOwn(s.heroes, a.heroId) ? s.heroes[a.heroId] : null;
		if (!hero || a.id !== id || !numbered("a", id) || hero.ownerId !== a.ownerId || hero.cityId !== null || !amounts(a.troops, isUnit) || !isPlace(a.toId) || typeof a.homeId !== "string" || !Object.hasOwn(cities, a.homeId) || cities[a.homeId].ownerId !== a.ownerId || !isObj(a.from) || !Number.isFinite(a.from.x) || !Number.isFinite(a.from.y) || typeof a.camped !== "boolean" || a.camped && a.toId !== a.homeId || !Number.isSafeInteger(a.departAt) || !isInt(a.arriveAt) || a.arriveAt < a.departAt || !isInt(a.fightAt) || a.fightAt < a.arriveAt || !amounts(a.loot, isResource) || !(a.rallyId === null || typeof a.rallyId === "string" && numbered("g", a.rallyId))) errors.push(`부대 "${id}"의 내용이 잘못됐습니다`);
	}
	for (const r of s.reports) if (!isObj(r) || typeof r.id !== "string" || !isInt(r.tick) || !isInt(r.xp) || !isInt(r.levels) || !isInt(r.wounded) || typeof r.won !== "boolean" || typeof r.heroId !== "string" || typeof r.heroName !== "string" || typeof r.defend !== "boolean" || typeof r.title !== "string" || !Array.isArray(r.heroes) || ![...r.heroes, ...r.rival === null ? [] : [r.rival]].every((x) => isLook(x) && content.races.some((d) => d.id === x.raceId)) || !isPlace(r.placeId) || ![r.sent, r.left].every((x) => amounts(x, isUnit)) || ![r.enemy, r.enemyLeft].every((x) => amounts(x, (id) => isUnit(id) || isMonster(id))) || !(r.wall === null || isObj(r.wall) && isInt(r.wall.left) && isInt(r.wall.max)) || !isInt(r.health) || !Array.isArray(r.items) || !r.items.every((x) => isItem(x, x?.id)) || !amounts(r.loot, isResource) || !Array.isArray(r.rounds) || !r.rounds.every((x) => Array.isArray(x) && x.length === 2 && x.every(isInt))) errors.push("전투 기록이 잘못됐습니다");
	return errors;
}
// src/app/storage.ts
var SLOTS$1 = ["civ-save-a", "civ-save-b"];
function createSaver(store, content) {
	let seq = 0;
	let next = 0;
	function load() {
		let raws;
		try {
			raws = SLOTS$1.map((k) => store.getItem(k));
		} catch {
			return {
				kind: "broken",
				error: "저장 공간을 열 수 없습니다"
			};
		}
		const found = raws.flatMap((raw, slot) => raw === null ? [] : [{
			raw,
			slot,
			d: decode(raw, content)
		}]);
		if (!found.length) return { kind: "none" };
		const newer = found.find((f) => !f.d.ok && f.d.newer);
		if (newer && !newer.d.ok) return {
			kind: "broken",
			error: newer.d.error
		};
		const good = found.flatMap((f) => f.d.ok ? [{
			...f,
			d: f.d
		}] : []).sort((a, b) => b.d.file.seq - a.d.file.seq)[0];
		const bad = found.find((f) => !f.d.ok);
		if (!good) return {
			kind: "broken",
			error: bad && !bad.d.ok ? bad.d.error : "저장을 읽을 수 없습니다"
		};
		seq = good.d.file.seq;
		next = 1 - good.slot;
		let warning = bad ? "저장 하나가 깨져 있어 남은 저장으로 불러왔습니다" : void 0;
		if (good.d.migratedFrom !== null) try {
			store.setItem(`civ-backup-v${good.d.migratedFrom}`, good.raw);
		} catch {
			warning = "이전 버전의 저장을 따로 보관하지 못했습니다";
		}
		return {
			kind: "ok",
			state: good.d.file.state,
			savedAt: good.d.file.savedAt,
			warning
		};
	}
	/** 저장에 성공하면 true. 실패해도 직전 저장은 그대로 남는다 */
	function save(state, savedAt) {
		try {
			store.setItem(SLOTS$1[next], encode({
				seq: seq + 1,
				savedAt,
				state
			}));
		} catch {
			return false;
		}
		seq++;
		next = 1 - next;
		return true;
	}
	/** 읽을 수 없는 저장을 버리지 않고 옆에 옮기고 두 칸을 비운다. 비우지 않으면 새 게임을 시작해도 옛 저장이 다시 열린다 */
	function setAside() {
		try {
			for (const k of SLOTS$1) {
				const raw = store.getItem(k);
				if (raw !== null) store.setItem(`${k}-broken`, raw);
			}
			for (const k of SLOTS$1) store.removeItem(k);
			return true;
		} catch {
			return false;
		}
	}
	return {
		load,
		save,
		setAside
	};
}
// src/app/game.ts
var AUTOSAVE_MS = 15e3;
var AWAY_SECONDS = 60;
function createGame(content, store, now, seed, askRace = false) {
	const saver = createSaver(store, content);
	const listeners = /* @__PURE__ */ new Set();
	let state = null;
	let notice = "";
	let warning = "";
	let error = "";
	let saveFailed = false;
	let version = 0;
	let at = 0;
	let savedAt = 0;
	const changed = () => {
		version++;
		for (const f of listeners) f();
	};
	/** 게임 속 시각을 기기 시계에 맞춘다. 백업을 불러오거나 시계를 고쳤을 때만 달라진다 */
	const sync = () => {
		if (state) state.epoch = Math.max(0, Math.floor(at / 1e3) - state.tick);
	};
	function save() {
		if (!state) return;
		savedAt = at;
		const failed = !saver.save(state, at);
		if (failed !== saveFailed) {
			saveFailed = failed;
			changed();
		}
	}
	function begin(s) {
		state = s;
		error = notice = warning = "";
		at = now();
		sync();
		save();
		changed();
	}
	const start = (raceId) => begin(newGame(content, content.scenarios[0].id, seed(), raceId));
	/** 상태를 지금 시각까지 진행한다 */
	function catchUp() {
		if (!state) return;
		at = Math.min(at, now());
		sync();
		const seconds = Math.floor((now() - at) / 1e3);
		if (!seconds) return;
		at += seconds * 1e3;
		if (seconds >= AWAY_SECONDS) comeBack(state, seconds);
		else {
			const done = finished(state, (state) => {
				for (let i = 0; i < seconds; i++) tick(state, content);
			}, [
				"research",
				"nation",
				"age"
			]);
			if (done) notice = [warning, done].filter(Boolean).join(". ");
		}
		if (at < savedAt || at - savedAt >= AUTOSAVE_MS) save();
		changed();
	}
	/** 시간을 보내고(run) 그동안 끝난 내 작업을 알려 줄 말로 돌려준다. 취소되거나 성을 잃은 것은 뺀다 */
	function finished(s, run, kinds) {
		const mine = (t) => s.cities[t.cityId]?.ownerId === s.playerFactionId;
		const tasks = Object.values(s.tasks).filter((t) => mine(t) && (!kinds || kinds.includes(t.kind))), dug = Object.values(s.sites).flatMap((x) => x.cityId === null ? [] : [{
			id: x.id,
			cityId: x.cityId
		}]);
		run(s);
		const done = tasks.filter((t) => !Object.hasOwn(s.tasks, t.id) && mine(t));
		const empty = dug.filter((x) => s.sites[x.id].cityId === null && mine(x)).map((x) => placeName(s, content, x.id));
		return [done.length ? `완료: ${done.map((t) => taskName(s, content, t)).join(", ")}` : "", empty.length ? `매장량이 바닥나 사라짐: ${empty.join(", ")}` : ""].filter(Boolean).join(". ");
	}
	/** 꺼 둔 시간을 반영하고 무엇이 달라졌는지 알린다 */
	function comeBack(s, seconds) {
		const mine = () => Object.values(s.cities).filter((c) => c.ownerId === s.playerFactionId);
		const total = (id) => mine().reduce((n, c) => n + (c.resources[id] ?? 0), 0);
		const before = content.resources.map((r) => total(r.id));
		const last = s.reports[0]?.id, done = finished(s, (s) => runClosed(s, content, seconds));
		const seen = s.reports.findIndex((r) => r.id === last), fought = (seen < 0 ? s.reports : s.reports.slice(0, seen)).filter((r) => r.ownerId === s.playerFactionId);
		const raided = fought.filter((r) => r.defend && !r.won).length;
		const gains = content.resources.flatMap((r, i) => {
			const n = total(r.id) - before[i];
			return n > 0 ? [`${r.name} +${n.toLocaleString("ko")}`] : [];
		});
		notice = [
			warning,
			gains.length ? `자리를 비운 동안 ${gains.join(", ")}` : "",
			done,
			fought.length ? `전투 ${fought.length}번: 승리 ${fought.filter((r) => r.won).length}번, 패배 ${fought.filter((r) => !r.won).length}번` : "",
			raided ? `성이 ${raided}번 약탈당함` : "",
			...fought.filter((r) => r.defend && r.wall?.left === 0).map((r) => `${r.title} 함락됨`)
		].filter(Boolean).join(". ");
	}
	const loaded = saver.load();
	if (loaded.kind === "ok") {
		state = loaded.state;
		at = savedAt = loaded.savedAt;
		notice = warning = loaded.warning ?? "";
	} else if (loaded.kind === "broken") error = loaded.error;
	else if (!askRace) start();
	return {
		get state() {
			return state;
		},
		get notice() {
			return notice;
		},
		get error() {
			return error;
		},
		get saveFailed() {
			return saveFailed;
		},
		subscribe(f) {
			listeners.add(f);
			return () => {
				listeners.delete(f);
			};
		},
		version: () => version,
		/** 앱이 가려지거나 닫힐 때도 부른다 */
		save,
		dismiss() {
			notice = warning = "";
			changed();
		},
		/** 새 게임. 읽지 못한 저장이 있으면 먼저 따로 보관하고, 보관에 실패하면 시작하지 않는다 */
		restart(raceId) {
			if (error && !saver.setAside()) return false;
			start(raceId);
			return true;
		},
		/** 백업 파일의 내용 */
		exportSave() {
			catchUp();
			return state && encode({
				seq: 0,
				savedAt: at,
				state
			});
		},
		/** 백업을 불러온다. 문제가 있으면 지금 진행을 그대로 둔다. 백업한 뒤로 흐른 시간은 더하지 않는다 */
		importSave(raw) {
			const d = decode(raw, content);
			if (!d.ok) return {
				ok: false,
				reason: d.error
			};
			if (error && !saver.setAside()) return {
				ok: false,
				reason: "기존 저장을 따로 보관하지 못했습니다. 저장 공간을 확인해 주세요"
			};
			begin(d.file.state);
			return { ok: true };
		},
		command(cmd) {
			if (!state) return {
				ok: false,
				reason: "진행 중인 게임이 없습니다"
			};
			catchUp();
			const r = execute(state, content, state.playerFactionId, cmd);
			if (r.ok) {
				save();
				changed();
			}
			return r;
		},
		/** 화면을 그릴 때마다 부른다 */
		frame: catchUp
	};
}
// src/content/names.ts
var NAMES = `
서울 교토 사마르칸트 부산 대구 인천 광주 대전 울산 수원 경주 전주 춘천 강릉 속초 원주 태백 삼척 동해 제천
충주 청주 공주 논산 서산 보령 군산 익산 남원 정읍 목포 여수 순천 나주 안동 영주 문경 통영 밀양 진주
거제 서귀포 도쿄 오사카 고베 나라 요코하마 나고야 삿포로 후쿠오카 히로시마 가나자와 하코다테 오타루 아사히카와 아오모리 센다이 모리오카 아키타 니가타
나가노 마쓰모토 다카야마 가마쿠라 하코네 닛코 구라시키 마쓰야마 벳푸 나가사키 가고시마 베이징 상하이 광저우 선전 청두 충칭 시안 난징 항저우
쑤저우 톈진 칭다오 다롄 하얼빈 선양 창춘 우한 창사 쿤밍 구이린 리장 다리 둔황 카슈가르 라싸 시닝 란저우 샤먼 푸저우
닝보 하노이 다낭 후에 호이안 달랏 나트랑 하이퐁 껀터 사파 닌빈 방콕 치앙마이 치앙라이 아유타야 수코타이 파타야 후아힌 끄라비 람빵
빠이 프놈펜 시엠레아프 바탐방 비엔티안 루앙프라방 방비엥 양곤 만달레이 바간 바고 자카르타 반둥 수라바야 욕야카르타 우붓 쿠알라룸푸르 이포 말라카 마닐라
세부 뉴델리 뭄바이 콜카타 첸나이 벵갈루루 자이푸르 아그라 바라나시 우다이푸르 조드푸르 푸네 코치 다르질링 리시케시 암리차르 카트만두 포카라 박타푸르 파탄
룸비니 카라치 라호르 이슬라마바드 페샤와르 다카 치타공 실렛 콜롬보 캔디 갈레 타슈켄트 부하라 히바 안디잔 코칸트 페르가나 누쿠스 알마티 아스타나
심켄트 카라간다 비슈케크 오시 카라콜 두샨베 후잔트 아시가바트 울란바토르 에르데네트 이스탄불 앙카라 이즈미르 부르사 안탈리아 콘야 트라브존 괴레메 에페소스 보드룸
테헤란 이스파한 시라즈 타브리즈 야즈드 바그다드 바스라 모술 다마스쿠스 알레포 베이루트 암만 아카바 예루살렘 하이파 리야드 제다 무스카트 두바이 도하
카이로 알렉산드리아 룩소르 아스완 기자 포트사이드 후르가다 튀니스 수스 카이루안 카사블랑카 라바트 마라케시 페스 탕헤르 셰프샤우엔 에사우이라 알제 오랑 트리폴리
다카르 생루이 티에스 반줄 바마코 팀북투 젠네 코나크리 프리타운 몬로비아 아크라 쿠마시 타말레 아비장 야무수크로 와가두구 로메 코토누 라고스 아부자
나이로비 몸바사 나쿠루 키수무 라무 캄팔라 엔테베 키갈리 부줌부라 아루샤 다르에스살람 도도마 모시 므완자 아디스아바바 곤다르 랄리벨라 아스마라 모가디슈 하르툼
케이프타운 요하네스버그 더반 프리토리아 빈트후크 가보로네 하라레 루사카 마푸투 안타나나리보 시드니 멜버른 브리즈번 퍼스 애들레이드 캔버라 호바트 다윈 케언스 골드코스트
앨리스스프링스 브룸 발라랫 벤디고 질롱 오클랜드 웰링턴 크라이스트처치 더니든 퀸스타운 로토루아 타우포 와나카 넬슨 수바 나디 아피아 누쿠알로파 포트빌라 포트모르즈비
파리 리옹 마르세유 보르도 니스 툴루즈 콜마르 안시 아비뇽 에즈 샤모니 옹플뢰르 스트라스부르 브뤼셀 브뤼허 안트베르펜 디낭 암스테르담 로테르담 델프트
위트레흐트 히트호른 하를럼 베를린 뮌헨 함부르크 프랑크푸르트 쾰른 드레스덴 하이델베르크 로텐부르크 퓌센 밤베르크 빈 잘츠부르크 인스브루크 할슈타트 취리히 제네바 루체른
베른 체르마트 그린델발트 인터라켄 로마 밀라노 베네치아 피렌체 나폴리 볼로냐 토리노 제노바 베로나 팔레르모 시에나 포지타노 아말피 마테라 알베로벨로 아시시
마드리드 바르셀로나 세비야 발렌시아 빌바오 그라나다 톨레도 세고비아 론다 코르도바 말라가 살라망카 미하스 리스본 포르투 코임브라 신트라 오비두스 에보라 브라가
런던 에든버러 맨체스터 리버풀 옥스퍼드 케임브리지 바스 요크 바이버리 더블린 골웨이 코크 킬라니 벨파스트 카디프 레이캬비크 아쿠레이리 오슬로 베르겐 트롬쇠
플롬 올레순 스톡홀름 예테보리 말뫼 웁살라 코펜하겐 오르후스 오덴세 헬싱키 투르쿠 로바니에미 포르보 탈린 타르투 리가 시굴다 빌뉴스 카우나스 바르샤바
크라쿠프 그단스크 브로츠와프 자코파네 프라하 브르노 올로모우츠 텔치 브라티슬라바 코시체 부다페스트 데브레첸 센텐드레 에게르 부쿠레슈티 브라쇼브 시비우 시기쇼아라 소피아 플로브디프
바르나 키시너우 류블랴나 블레드 피란 자그레브 두브로브니크 스플리트 자다르 사라예보 모스타르 베오그라드 노비사드 포드고리차 코토르 스코페 오흐리드 티라나 베라트 아테네
테살로니키 나플리오 하니아 발레타 음디나 파두츠 키이우 르비우 오데사 민스크 모스크바 카잔 수즈달 무르만스크 인버네스 스털링 콘위 프라이부르크 뉘른베르크 파도바
뉴욕 시카고 보스턴 시애틀 마이애미 덴버 휴스턴 댈러스 오스틴 피닉스 필라델피아 애틀랜타 디트로이트 포틀랜드 미니애폴리스 내슈빌 멤피스 찰스턴 서배너 앵커리지
세도나 애스펀 타오스 모압 텔류라이드 스토우 벌링턴 주노 몬터레이 세일럼 토론토 밴쿠버 몬트리올 오타와 캘거리 에드먼턴 위니펙 핼리팩스 밴프 휘슬러
재스퍼 빅토리아 옐로나이프 샬럿타운 루넨버그 과달라하라 푸에블라 오아하카 칸쿤 메리다 과나후아토 툴룸 타스코 모렐리아 아카풀코 티후아나 케찰테낭고 벨모판 테구시갈파 마나과
레온 알라후엘라 콜론 아바나 바라데로 킹스턴 나소 브리지타운 캐스트리스 누크 상파울루 브라질리아 사우바도르 헤시피 포르탈레자 쿠리치바 마나우스 파라치 올린다 그라마두
리우데자네이루 캄피나스 나탈 로사리오 멘도사 살타 바릴로체 우수아이아 네우켄 틸카라 카파야테 포사다스 산티아고 발파라이소 콘셉시온 안토파가스타 이키케 아리카 발디비아 푸콘
테무코 카스트로 리마 쿠스코 아레키파 트루히요 이키토스 푸노 나스카 우아라스 피사크 카하마르카 보고타 메데인 칼리 카르타헤나 바랑키야 살렌토 포파얀 마니살레스
키토 과야킬 쿠엥카 오타발로 바뇨스 라파스 수크레 포토시 코차밤바 우유니 타리하 몬테비데오 살토 아순시온 엔카르나시온 카라카스 마라카이보 바르키시메토 조지타운 파라마리보
`.trim().split(/\s+/);
// src/content/world.ts
/** 월드맵의 크기와, 시작하는 땅(100 x 100)의 왼쪽 위 */
var WORLD = {
	width: 900,
	height: 700,
	x: 400,
	y: 300,
	size: 100,
	margin: 10
};
var SPECIES = [
	["slime", "슬라임"],
	["wolf", "늑대"],
	["boar", "멧돼지"],
	["goblin", "고블린"],
	["spider", "거미"],
	["skeleton", "해골 병사"],
	["troll", "서리 트롤"],
	["golem", "바위 골렘"],
	["salamander", "불도마뱀"],
	["minotaur", "미노타우로스"]
];
/** 단계마다 [이름, 월드맵에 있는 수, 유물이 나올 확률(%), 다시 나타나는 시간(시간)]. 마지막 하나는 최종 보스 */
var BOSSES = [
	[
		"산적 두목",
		20,
		0,
		1
	],
	[
		"뼈독수리 여왕",
		16,
		0,
		2
	],
	[
		"늪의 히드라",
		12,
		1,
		3
	],
	[
		"고대 나무 정령",
		10,
		2,
		6
	],
	[
		"황금 전갈왕",
		8,
		3,
		8
	],
	[
		"서리 거인",
		6,
		5,
		12
	],
	[
		"흡혈 군주",
		4,
		7,
		24
	],
	[
		"용암 거신",
		3,
		10,
		36
	],
	[
		"폭풍룡",
		2,
		15,
		72
	],
	[
		"종말의 공허룡",
		1,
		100,
		168
	]
];
var BOSS_TITLES = [
	"중간 보스",
	"상급 중간 보스",
	"정예 중간 보스",
	"지역 보스",
	"상급 지역 보스",
	"정예 지역 보스",
	"국가 보스",
	"상급 국가 보스",
	"월드 보스",
	"최종 보스"
];
var round = (n) => {
	const unit = Math.max(1, 10 ** (Math.floor(Math.log10(n)) - 1));
	return Math.round(n / unit) * unit;
};
/** 일반 몬스터의 무리 전체의 공격과 체력. 같은 레벨의 영웅이 한도까지 이끌면 병력을 조금 잃고 이긴다(tools/hunt.ts로 잰다) */
var pack = (level) => ({
	attack: 60 * 1.12 ** (level - 1),
	hp: 650 * 1.125 ** (level - 1)
});
/** 보스의 [공격, 체력]. 단계가 n이면 그 단계에 어울리는 영웅 n명의 연합이 아슬아슬하게 이긴다(tools/hunt.ts fit) */
var BOSS_POWER = [
	[93, 7600],
	[250, 19e3],
	[630, 54e3],
	[1e3, 94e3],
	[1500, 14e4],
	[2200, 21e4],
	[4400, 47e4],
	[5700, 65e4],
	[1e4, 14e5],
	[14e3, 17e5]
];
var oddsAt = (f) => [
	100,
	30 * f,
	6 * f ** 2,
	.8 * f ** 3,
	.05 * f ** 4,
	0
].map((n) => Math.round(n * 100) / 100);
function wild(id, species, level, x, y) {
	const [art, name] = SPECIES[species], count = species < 6 ? 6 : 3, { attack, hp } = pack(level);
	return {
		id,
		name,
		art: `m-${art}`,
		level,
		boss: 0,
		count,
		attack: Math.max(1, Math.round(attack / count)),
		hp: Math.round(hp / count),
		xp: 8 + level * 4,
		gold: 12 + level * 6,
		spoils: 40 + level * 30,
		drops: 1,
		odds: oddsAt(1 + level / 15),
		relic: 0,
		respawn: 180 + level * 20,
		minHeroes: 1,
		x,
		y
	};
}
function boss(id, tier, x, y) {
	const [name, , relic, hours] = BOSSES[tier - 1], [attack, hp] = BOSS_POWER[tier - 1];
	return {
		id,
		name,
		art: `m-boss${tier}`,
		level: tier * 3,
		boss: tier,
		count: 1,
		attack,
		hp,
		xp: round(60 * 1.75 ** (tier - 1)),
		gold: round(400 * 1.9 ** (tier - 1)),
		spoils: round(600 * 1.8 ** (tier - 1)),
		drops: Math.ceil((tier + 1) / 2),
		odds: oddsAt(2 + tier / 2),
		relic,
		respawn: hours * 3600,
		minHeroes: tier === BOSSES.length ? 10 : 1,
		x,
		y
	};
}
var CELL = {
	x: 25,
	y: 17.5
};
/** 대륙 하나. from에서 멀어질수록 센 것이 나온다. ID는 대륙의 이름으로 시작해 다른 대륙과 겹치지 않는다 */
function land({ id, seed, width, height, realms, wilds, bosses, sites, races, names, from, skip }) {
	let rng = seed;
	const random = () => {
		const [v, next] = nextRandom(rng);
		rng = next;
		return v;
	};
	const shuffle = (list) => {
		for (let i = list.length - 1; i > 0; i--) {
			const j = Math.floor(random() * (i + 1));
			[list[i], list[j]] = [list[j], list[i]];
		}
		return list;
	};
	const cells = [], all = [];
	for (let row = 0; row < Math.floor(height / CELL.y); row++) for (let col = 0; col < Math.floor(width / CELL.x); col++) {
		const x = Math.round((col + .35 + random() * .3) * CELL.x), y = Math.round((row + .45 + random() * .3) * CELL.y);
		all.push({
			x,
			y
		});
		if (!skip(x, y)) cells.push({
			x,
			y,
			far: Math.hypot(x - from.x, y - from.y)
		});
	}
	const near = (list) => list.sort((a, b) => a.far - b.far);
	near(cells).splice(-45);
	const most = Math.max(...cells.map((c) => c.far));
	shuffle(cells);
	const lairs = near(cells.splice(0, bosses.reduce((a, b) => a + b, 0))), tiers = bosses.flatMap((n, i) => Array.from({ length: n }, () => i + 1));
	const level = (c, top) => Math.max(1, Math.min(top, Math.round(c.far / most * top + random() * 3 - 1.5)));
	const people = shuffle(Array.from({ length: realms }, (_, i) => races[i % races.length])), called = shuffle([...names]);
	return {
		cells: all,
		realms: near(cells.splice(0, realms)).map((c, i) => ({
			id: `${id}-r${i + 1}`,
			name: called[i],
			raceId: people[i],
			level: level(c, 18),
			pace: Math.round((.7 + random() * .7) * 100) / 100,
			x: c.x,
			y: c.y
		})),
		monsters: [...near(cells.splice(0, wilds)).map((c, i) => {
			const n = level(c, 30);
			return wild(`${id}-m${i + 1}`, Math.max(0, Math.min(9, Math.floor((n - 1) / 3.2 + random() * 2 - 1))), n, c.x, c.y);
		}), ...lairs.map((c, i) => boss(`${id}-b${i + 1}`, tiers[i], c.x, c.y))],
		sites: near(cells.splice(0, sites)).map((c, i) => {
			const n = level(c, 18), forest = i % 2 === 0;
			return {
				id: `${id}-s${i + 1}`,
				name: `${called[realms + i]} ${forest ? "숲" : "광산"}`,
				kindId: forest ? "forest" : "quarry",
				x: c.x,
				y: c.y,
				level: n
			};
		})
	};
}
var at = (x, y) => ({
	x: WORLD.x + x,
	y: WORLD.y + y
});
var START = at(20, 82);
/** 첫 대륙. 가운데의 시작하는 땅은 손으로 놓는다 */
function firstLand(races) {
	const { margin: m, size } = WORLD, inside = (x, y) => x > WORLD.x - m && x < WORLD.x + size + m && y > WORLD.y - m && y < WORLD.y + size + m;
	const rest = land({
		id: "l1",
		seed: 20261231,
		width: WORLD.width,
		height: WORLD.height,
		realms: 500,
		wilds: 200,
		bosses: BOSSES.map((b) => b[1]),
		sites: 60,
		races,
		names: NAMES.slice(3),
		from: at(size / 2, size / 2),
		skip: inside
	});
	const beast = (id, species, level, x, y) => {
		const p = at(x, y);
		return wild(id, species, level, p.x, p.y);
	};
	return {
		...rest,
		realms: [
			{
				id: "middle",
				name: NAMES[1],
				raceId: "human",
				level: 1,
				pace: .7,
				...at(44, 50)
			},
			{
				id: "far",
				name: NAMES[2],
				raceId: "orc",
				level: 4,
				pace: 1,
				...at(78, 16)
			},
			...rest.realms
		],
		monsters: [
			beast("start-m1", 0, 1, 42, 78),
			beast("start-m2", 1, 2, 62, 74),
			beast("start-m3", 2, 3, 40, 96),
			beast("start-m4", 3, 4, 84, 86),
			beast("start-m5", 4, 5, 18, 20),
			beast("start-m6", 1, 6, 60, 32),
			((p) => boss("start-b1", 1, p.x, p.y))(at(66, 52)),
			...rest.monsters
		]
	};
}
// src/content/events.ts
var events = [
	{
		id: "harvest",
		icon: "🌾",
		title: "풍년",
		text: "들판이 온통 금빛입니다. 창고지기가 거둔 곡식을 어떻게 할지 묻습니다.",
		choices: [{
			name: "창고에 넣기",
			gain: { food: 500 },
			after: "창고가 곡식 냄새로 가득합니다."
		}, {
			name: "백성과 잔치 열기",
			people: 15,
			after: "소문을 듣고 새 이웃들이 찾아왔습니다."
		}]
	},
	{
		id: "merchant",
		icon: "🐫",
		title: "떠돌이 상인",
		text: "먼 길을 온 상인이 성문 앞에 짐을 풀었습니다. 오늘만 머문다고 합니다.",
		choices: [
			{
				name: "장비 하나 사기",
				cost: { gold: 80 },
				item: true,
				after: "상인이 천에 싼 물건을 내밀었습니다."
			},
			{
				name: "자재 사기",
				cost: { gold: 40 },
				gain: {
					wood: 250,
					stone: 200
				},
				after: "수레에서 자재를 내렸습니다."
			},
			{
				name: "그냥 보내기",
				after: "상인은 손을 흔들고 떠났습니다."
			}
		]
	},
	{
		id: "ruins",
		icon: "🏛️",
		title: "유적 발견",
		text: "우물을 파던 일꾼들이 오래된 돌문을 찾았습니다. 안쪽은 어둡습니다.",
		choices: [{
			name: "입구만 살피기",
			gain: { stone: 300 },
			after: "잘 다듬은 돌을 실어 왔습니다."
		}, {
			name: "깊이 들어가기",
			item: true,
			chance: 50,
			after: "먼지 속에서 낡지 않은 장비를 찾았습니다.",
			fail: "이미 누군가 다녀간 뒤였습니다. 빈손으로 돌아왔습니다."
		}]
	},
	{
		id: "refugees",
		icon: "🏕️",
		title: "피난민",
		text: "전쟁을 피해 온 사람들이 성문 앞에서 머물 곳을 찾습니다.",
		choices: [
			{
				name: "받아들이기",
				cost: { food: 200 },
				people: 25,
				after: "빈집마다 불이 켜졌습니다."
			},
			{
				name: "식량을 주어 고향으로 보내기",
				cost: { food: 100 },
				favor: 5,
				after: "그 이야기가 가까운 성들에 퍼졌습니다."
			},
			{
				name: "돌려보내기",
				after: "사람들은 다른 성을 찾아 떠났습니다."
			}
		]
	},
	{
		id: "tourney",
		icon: "🏇",
		title: "무술 대회",
		text: "영웅들이 솜씨를 겨루고 싶어 합니다. 백성들도 들떠 있습니다.",
		choices: [{
			name: "크게 열기",
			cost: { gold: 60 },
			xp: 40,
			after: "영웅들이 서로에게서 많은 것을 배웠습니다."
		}, {
			name: "구경 온 이들에게 장터 열기",
			gain: { gold: 40 },
			after: "장터가 밤늦도록 붐볐습니다."
		}]
	},
	{
		id: "star",
		icon: "☄️",
		title: "별똥별",
		text: "밤하늘을 가른 별이 성 밖 언덕에 떨어졌습니다. 돌이 아직 따뜻합니다.",
		choices: [{
			name: "대장간에 보내기",
			gain: { ore: 2 },
			after: "별의 조각에서 강화석을 얻었습니다."
		}, {
			name: "이웃 성들에 나누기",
			favor: 6,
			after: "이웃 성들이 귀한 선물에 고마워합니다."
		}]
	}
];
// src/content/layouts.ts
var LAYOUTS = {
	human: {
		town: "18,18",
		house: "11,18 9,21 7,15 7,23 5,17 4,25 3,19 1,21",
		farm: "30,22 32,20 33,16 33,26 35,24 37,22 38,18 38,14",
		lumber: "21,32 18,34 16,37 24,36 21,38",
		market: "22,12",
		warehouse: "16,6",
		mine: "11,29",
		lab: "10,10",
		tavern: "29,5",
		shop: "26,9",
		smithy: "15,25",
		barracks: "24,28",
		hospital: "20,3",
		archery: "27,25",
		stable: "29,34",
		workshop: "32,31"
	},
	elf: {
		town: "18,18",
		house: "6,16 6,13 5,25 3,20 1,22 1,15 2,28 1,12",
		farm: "33,23 31,28 28,31 23,33 37,28 28,37 35,32 32,35",
		lumber: "16,32 13,34 19,36 17,38 9,35",
		market: "17,8",
		warehouse: "4,3",
		mine: "10,29",
		lab: "10,10",
		tavern: "10,1",
		shop: "18,2",
		smithy: "13,25",
		barracks: "26,13",
		hospital: "2,8",
		archery: "31,11",
		stable: "32,5",
		workshop: "26,6"
	},
	darkelf: {
		town: "20,20",
		house: "8,19 6,21 4,23 6,13 4,15 2,17 2,25 1,20",
		farm: "19,8 21,6 23,4 13,6 15,4 17,2 25,2 20,1",
		lumber: "32,32 29,34 34,29 34,36 36,34",
		market: "30,19",
		warehouse: "37,23",
		mine: "25,13",
		lab: "12,12",
		tavern: "33,8",
		shop: "32,14",
		smithy: "13,25",
		barracks: "19,30",
		hospital: "6,6",
		archery: "14,32",
		stable: "8,33",
		workshop: "23,37"
	},
	dwarf: {
		town: "7,7",
		house: "22,22 20,24 18,26 15,28 14,30 21,29 24,27 19,31",
		farm: "30,26 33,21 32,24 35,19 38,17 34,29 38,24 36,27",
		lumber: "24,34 27,32 22,37 27,38 30,36",
		market: "29,14",
		warehouse: "24,6",
		mine: "16,5",
		lab: "6,25",
		tavern: "26,18",
		shop: "33,11",
		smithy: "6,17",
		barracks: "11,22",
		hospital: "8,33",
		archery: "14,18",
		stable: "17,15",
		workshop: "21,12"
	},
	orc: {
		town: "11,11",
		house: "12,29 10,31 17,32 14,33 8,33 12,36 20,36 17,38",
		farm: "29,12 31,10 32,17 33,14 33,8 36,12 36,20 38,17",
		lumber: "32,32 29,34 34,29 34,36 36,34",
		market: "15,5",
		warehouse: "4,22",
		mine: "17,1",
		lab: "3,28",
		tavern: "5,16",
		shop: "23,5",
		smithy: "28,3",
		barracks: "13,24",
		hospital: "4,4",
		archery: "24,13",
		stable: "21,29",
		workshop: "29,21"
	},
	beast: {
		town: "17,13",
		house: "10,19 13,24 4,15 13,28 1,16 1,21 7,30 2,27",
		farm: "27,14 28,10 30,20 32,9 38,12 38,18 35,24 37,22",
		lumber: "12,31 18,33 12,36 16,38 20,37",
		market: "22,7",
		warehouse: "12,2",
		mine: "8,4",
		lab: "32,4",
		tavern: "17,1",
		shop: "27,5",
		smithy: "7,10",
		barracks: "21,27",
		hospital: "4,33",
		archery: "26,32",
		stable: "33,31",
		workshop: "28,25"
	},
	dragon: {
		town: "9,9",
		house: "21,31 25,30 20,34 24,34 28,34 24,38 28,38 32,37",
		farm: "31,21 30,25 34,20 34,24 34,28 38,24 38,28 37,32",
		lumber: "19,21 21,19 23,25 25,23 28,28",
		market: "19,9",
		warehouse: "28,15",
		mine: "13,1",
		lab: "1,5",
		tavern: "31,7",
		shop: "24,7",
		smithy: "1,13",
		barracks: "9,19",
		hospital: "5,1",
		archery: "7,24",
		stable: "7,31",
		workshop: "15,28"
	},
	angel: {
		town: "14,14",
		house: "11,24 16,27 9,26 14,29 6,29 11,32 4,31 9,34",
		farm: "24,11 27,16 26,9 29,14 29,6 31,11 31,4 34,9",
		lumber: "6,6 8,4 4,8 1,4 4,1",
		market: "29,22",
		warehouse: "36,15",
		mine: "15,1",
		lab: "8,18",
		tavern: "35,28",
		shop: "34,20",
		smithy: "1,15",
		barracks: "22,29",
		hospital: "18,8",
		archery: "20,34",
		stable: "28,35",
		workshop: "15,36"
	},
	demon: {
		town: "18,18",
		house: "10,12 12,10 7,7 5,9 9,5 4,4 1,6 6,1",
		farm: "30,19 32,17 33,25 34,22 35,16 38,21 38,25 37,28",
		lumber: "8,33 5,29 11,38 6,35 2,32",
		market: "17,32",
		warehouse: "29,36",
		mine: "9,29",
		lab: "2,15",
		tavern: "23,37",
		shop: "23,31",
		smithy: "7,21",
		barracks: "21,8",
		hospital: "15,2",
		archery: "24,4",
		stable: "30,3",
		workshop: "30,10"
	},
	undead: {
		town: "25,25",
		house: "14,22 12,24 9,27 10,18 7,29 8,20 5,23 3,25",
		farm: "23,14 24,12 27,9 19,11 29,7 20,8 23,5 25,3",
		lumber: "6,6 4,8 8,4 1,4 4,1",
		market: "30,19",
		warehouse: "35,24",
		mine: "12,8",
		lab: "14,18",
		tavern: "34,7",
		shop: "32,13",
		smithy: "8,12",
		barracks: "19,30",
		hospital: "18,14",
		archery: "13,32",
		stable: "7,34",
		workshop: "24,35"
	}
};
// src/content/village.ts
/** 여러 채를 짓는 건물의 자리가 하나씩 열리는 중앙성 레벨 */
var OPENS = [
	1,
	1,
	2,
	3,
	4,
	6,
	8,
	10
], MILLS = [
	1,
	2,
	4,
	6,
	8
];
var parse = (race) => Object.fromEntries(Object.entries(LAYOUTS[race] ?? LAYOUTS.human).map(([id, list]) => [id, list.split(" ").map((p) => {
	const [x, y] = p.split(",").map(Number);
	return {
		x,
		y
	};
})]));
/** 규칙에서 쓰는 기본 배치. 자리의 수와 열리는 레벨은 모든 종족이 같다 */
var PLOTS = Object.fromEntries(Object.entries(parse("human")).map(([id, list]) => [id, list.map((p, i) => ({
	...p,
	town: list.length > 1 ? (id === "lumber" ? MILLS : OPENS)[i] : 1
}))]));
/** 함께 모여 있는 건물들 */
var QUARTERS = [
	["house"],
	["farm"],
	["lumber"],
	[
		"barracks",
		"archery",
		"stable",
		"workshop"
	],
	[
		"market",
		"shop",
		"tavern",
		"warehouse"
	],
	["smithy", "mine"],
	["lab", "hospital"]
];
var made = /* @__PURE__ */ new Map();
/** 이 종족의 마을. turn: 좌우를 뒤집는다 */
function layout(race, turn, size) {
	const key = `${race}${turn}`, old = made.get(key);
	if (old) return old;
	const spots = Object.fromEntries(Object.entries(parse(race)).map(([id, list]) => [id, turn ? list.map((p) => ({
		x: p.y,
		y: p.x
	})) : list]));
	const middle = (id) => spots[id].map((p) => ({
		x: p.x + size(id) / 2,
		y: p.y + size(id) / 2
	})), mean = (l) => ({
		x: l.reduce((n, p) => n + p.x, 0) / l.length,
		y: l.reduce((n, p) => n + p.y, 0) / l.length
	});
	const town = middle("town")[0], out = {
		spots,
		roads: [],
		yards: []
	};
	for (const ids of QUARTERS) {
		const all = ids.flatMap(middle), c = mean(all);
		out.roads.push([
			town.x,
			town.y,
			c.x,
			c.y,
			1
		]);
		if (ids.length > 1) for (const p of all) out.roads.push([
			c.x,
			c.y,
			p.x + 1.9,
			p.y + 1.9,
			.6
		]);
		else out.yards.push([
			c.x,
			c.y,
			Math.max(...all.map((p) => Math.abs(p.x - p.y - c.x + c.y))) * 24 + 90,
			Math.max(...all.map((p) => Math.abs(p.x + p.y - c.x - c.y))) * 12 + 60
		]);
	}
	made.set(key, out);
	return out;
}
// src/content/index.ts
var LEVELS = 12;
/** base에서 레벨마다 growth배. 읽기 쉽게 앞 두 자리만 남긴다 */
var curve = (base, growth, n) => {
	const v = base * growth ** (n - 1);
	const unit = Math.max(1, 10 ** (Math.floor(Math.log10(v)) - 1));
	return Math.round(v / unit) * unit;
};
var need = (id, level) => level > 0 ? [{
	type: "building",
	id,
	level
}] : [];
/** 비용과 시간의 증가율은 모든 건물이 같다. 그래야 한 건물만 앞서거나 뒤처지지 않는다.
여러 채를 짓는 건물은 레벨 20까지 있고 한 레벨의 폭이 좁아서, 중앙성이 12까지 가는 동안 20까지 간다 */
var SMALL = .6;
/** 레벨마다 비용과 시간이 몇 배가 되는지. 하루 5시간쯤 하면 철기 시대까지 2~3주가 걸리게 맞췄다(tools/pace.ts로 잰다) */
var COST = 1.95, TIME = 2.85;
function building$1(id, name, icon, startLevel, about, cost, time, effects, requires, size = 3) {
	const plots = PLOTS[id], many = plots.length > 1, pace = many ? SMALL : 1;
	return {
		id,
		name,
		icon,
		about,
		startLevel,
		size,
		plots,
		levels: Array.from({ length: many ? 20 : LEVELS }, (_, i) => ({
			cost: Object.fromEntries(Object.entries(cost).map(([r, base]) => [r, curve(r === "wood" ? base * Math.min(2.2, 1 + .4 * Math.max(0, i * pace - 3)) : base, COST ** pace, i + 1)])),
			time: curve(time * 2.5, TIME ** pace, i + 1),
			requires: requires(i + 1),
			effects: Object.entries(effects(i + 1)).map(([stat, value]) => ({
				stat,
				value
			}))
		}))
	};
}
var inAge = (id) => ({
	type: "age",
	id
});
var tech = (id) => ({
	type: "tech",
	id
});
var people = (n) => curve(80, 1.4, n);
var afterTown = (n) => need("town", n - 1);
var manyAfterTown = (n) => need("town", Math.ceil((n - 1) * SMALL));
var drill = (id) => (n) => n > 1 ? { [`drill:${id}`]: 8 * (n - 1) } : {};
var hall = (town) => (n) => [inAge("bronze"), ...need("town", Math.max(town, n - 1))];
var buildings = [
	building$1("town", "중앙성", "🏰", 1, "도시의 중심입니다. 레벨을 올리면 다른 건물을 더 높이 올릴 수 있고 건설이 빨라집니다.", {
		wood: 90,
		stone: 60,
		food: 60
	}, 45, (n) => ({
		store: 2500,
		buildSpeed: 5 * n,
		"produce:gold": curve(60, 1.4, n)
	}), (n) => n < 2 ? [] : [
		...n > 8 ? [inAge("iron")] : n > 5 ? [inAge("bronze")] : [],
		...need("house", n - 1),
		...need("warehouse", n - 2),
		...need("farm", n - 1),
		{
			type: "population",
			min: Math.floor(people(n - 1) * .8)
		}
	], 5),
	building$1("house", "민가", "🛖", 1, "주민이 사는 곳입니다. 인구 한도가 늘고 주민이 더 빨리 모입니다. 여러 채 지을 수 있습니다.", {
		wood: 60,
		food: 50
	}, 25, (n) => ({
		popCap: curve(80, 1.4 ** SMALL, n),
		popGrow: curve(80, 1.4 ** SMALL, n)
	}), manyAfterTown, 2),
	building$1("farm", "농장", "🌾", 1, "식량을 생산합니다. 여러 채 지을 수 있습니다.", {
		wood: 60,
		gold: 15
	}, 25, (n) => ({ "produce:food": curve(500, 1.45 ** SMALL, n) }), manyAfterTown, 2),
	building$1("lumber", "제재소", "🪵", 1, "목재를 생산합니다. 다섯 채까지 지을 수 있습니다. 월드맵의 숲을 차지하면 훨씬 많이 얻습니다.", { food: 80 }, 25, (n) => ({ "produce:wood": curve(240, 1.03, n) }), manyAfterTown, 2),
	building$1("market", "시장", "🪙", 0, "장사로 금화를 벌고, 자원을 다른 자원으로 바꿉니다. 바꾸는 비율은 6시간마다 달라집니다.", {
		wood: 50,
		stone: 40
	}, 35, (n) => ({ "produce:gold": curve(200, 1.45, n) }), (n) => need("town", Math.max(2, n - 1))),
	building$1("warehouse", "창고", "📦", 0, "자원을 더 많이 보관합니다. 가득 찬 자원은 더 쌓이지 않습니다.", {
		wood: 70,
		stone: 40
	}, 30, (n) => ({ store: curve(1500, 1.9, n) }), afterTown),
	building$1("mine", "광산", "⛏️", 0, "금속을 캐고, 가끔 강화석을 찾습니다. 청동기 시대부터 지을 수 있습니다.", {
		wood: 200,
		stone: 150,
		gold: 80
	}, 75, (n) => ({
		"produce:metal": curve(250, 1.45, n),
		"find:ore": n
	}), (n) => [inAge("bronze"), ...need("town", Math.max(4, n - 1))]),
	building$1("lab", "연구소", "📜", 0, "새 기술을 배웁니다. 배운 기술은 모든 도시가 함께 쓰고, 다음 시대를 여는 데 필요합니다.", {
		wood: 70,
		stone: 50,
		gold: 20
	}, 35, (n) => ({ researchSpeed: 10 * n }), (n) => need("town", Math.max(2, n - 1))),
	building$1("tavern", "선술집", "🍺", 1, "떠돌이 영웅이 찾아옵니다. 능력치를 보고 고용하세요. 레벨이 오르면 높은 등급이 더 자주 옵니다.", {
		food: 80,
		wood: 60,
		gold: 30
	}, 40, (n) => ({ heroLuck: n }), (n) => need("town", Math.max(2, n - 1))),
	building$1("shop", "상점", "🏪", 0, "영웅의 장비를 사고팝니다. 찾아갈 때마다 물건이 달라지고, 레벨이 오르면 높은 등급이 더 자주 나옵니다.", {
		wood: 80,
		stone: 40,
		gold: 40
	}, 40, (n) => ({ shopLuck: n }), (n) => need("town", Math.max(2, n - 1))),
	building$1("smithy", "대장간", "🔨", 0, "금화와 강화석으로 장비를 강화합니다. 레벨이 오르면 더 높이 강화할 수 있습니다.", {
		wood: 60,
		stone: 80,
		gold: 40
	}, 45, (n) => ({ enhanceMax: Math.min(20, n * 2) }), (n) => need("town", Math.max(2, n - 1))),
	building$1("barracks", "보병 훈련소", "⚔️", 0, "보병을 훈련합니다. 레벨을 올리면 이곳의 훈련이 빨라집니다.", {
		food: 60,
		wood: 120
	}, 35, drill("barracks"), afterTown),
	building$1("hospital", "병원", "🏥", 0, "싸움에서 쓰러진 병사의 절반을 부상병으로 데려와 치료합니다. 새로 훈련하는 것보다 싸고 빠릅니다. 자리가 없으면 살리지 못합니다.", {
		food: 60,
		wood: 80,
		stone: 50
	}, 40, (n) => ({
		beds: curve(40, 1.4, n),
		...drill("hospital")(n)
	}), (n) => need("town", Math.max(2, n - 1))),
	building$1("archery", "궁병 훈련소", "🏹", 0, "활을 쏘는 병사를 훈련합니다. 청동기 시대부터 지을 수 있습니다.", {
		food: 200,
		wood: 300,
		stone: 100
	}, 80, drill("archery"), hall(4)),
	building$1("stable", "기병 훈련소", "🐎", 0, "빠르게 달리는 병사를 훈련합니다. 청동기 시대부터 지을 수 있습니다.", {
		food: 400,
		wood: 300,
		metal: 60
	}, 100, drill("stable"), hall(5)),
	building$1("workshop", "공성 작업장", "🛠️", 0, "성과 큰 적을 무너뜨리는 병기를 만듭니다. 청동기 시대부터 지을 수 있습니다.", {
		wood: 400,
		stone: 400,
		metal: 100
	}, 120, drill("workshop"), hall(5))
], HOUR = 3600;
var ages = [
	{
		id: "primitive",
		order: 10,
		name: "원시"
	},
	{
		id: "bronze",
		order: 20,
		name: "청동기",
		nation: {
			cost: {
				food: 2e3,
				wood: 2e3,
				stone: 1500,
				gold: 800
			},
			time: 8 * HOUR,
			requires: [
				...need("town", 5),
				...need("lab", 4),
				tech("casting")
			]
		},
		city: {
			cost: {
				food: 1e3,
				wood: 1500,
				stone: 1500
			},
			time: 3 * HOUR,
			requires: need("town", 5)
		}
	},
	{
		id: "iron",
		order: 30,
		name: "철기",
		nation: {
			cost: {
				food: 9e3,
				wood: 9e3,
				stone: 8e3,
				gold: 5e3,
				metal: 3e3
			},
			time: 16 * HOUR,
			requires: [
				...need("town", 8),
				...need("lab", 7),
				tech("smelting")
			]
		},
		city: {
			cost: {
				food: 4e3,
				wood: 6e3,
				stone: 6e3,
				metal: 2e3
			},
			time: 8 * HOUR,
			requires: need("town", 8)
		}
	}
];
/** lab: 필요한 연구소 레벨. after: 먼저 배워야 하는 연구 */
var study = (ageId, id, name, icon, about, effects, lab, after, cost, time) => ({
	id,
	name,
	icon,
	about,
	ageId,
	cost,
	time,
	requires: [...need("lab", lab), ...after.map(tech)],
	effects: Object.entries(effects).map(([stat, value]) => ({
		stat,
		value
	}))
});
/** 병종 강화: 시대마다 두 단계씩, 단계마다 +10% */
var drills = (id, series, icon, about, stat, resource) => [
	[
		"primitive",
		1,
		300,
		360
	],
	[
		"primitive",
		3,
		900,
		1500
	],
	[
		"bronze",
		4,
		3e3,
		1.5 * HOUR
	],
	[
		"bronze",
		6,
		7e3,
		3 * HOUR
	],
	[
		"iron",
		7,
		16e3,
		5 * HOUR
	],
	[
		"iron",
		9,
		32e3,
		9 * HOUR
	]
].map(([ageId, lab, cost, time], i) => ({
	...study(ageId, `${id}-${i + 1}`, `${series} ${i + 1}단계`, icon, about, { [stat]: 10 }, lab, i ? [`${id}-${i}`] : [], {
		[resource]: cost,
		gold: Math.round(cost * .4),
		...ageId === "primitive" ? {} : { metal: Math.round(cost * .3) }
	}, time),
	series
}));
var techs = [
	study("primitive", "farming", "농경", "🌱", "씨앗을 골라 심어 더 많이 거둡니다.", { "boost:food": 10 }, 1, [], {
		food: 200,
		wood: 200
	}, 180),
	study("primitive", "axes", "돌도끼", "🪓", "날을 갈아 나무를 빨리 벱니다.", { "boost:wood": 10 }, 1, [], {
		wood: 200,
		stone: 200
	}, 180),
	study("primitive", "casting", "청동 주조", "🔥", "구리와 주석을 녹입니다. 청동기 시대를 여는 기술입니다.", { buildSpeed: 5 }, 3, [], {
		wood: 900,
		stone: 800,
		gold: 400
	}, 2 * HOUR),
	study("bronze", "irrigation", "물길", "💧", "강물을 밭까지 끌어옵니다.", { "boost:food": 15 }, 4, ["farming"], {
		food: 2500,
		stone: 3e3
	}, 1.5 * HOUR),
	study("bronze", "coins", "화폐", "🪙", "같은 무게의 동전으로 장사가 쉬워집니다.", { "boost:gold": 20 }, 4, [], {
		gold: 1500,
		metal: 600
	}, 1.5 * HOUR),
	study("bronze", "writing", "문자", "✍️", "배운 것을 적어 다음 사람에게 넘깁니다.", { researchSpeed: 20 }, 5, [], {
		wood: 4e3,
		gold: 2e3
	}, 2 * HOUR),
	study("bronze", "smelting", "제철", "⚒️", "더 뜨거운 불로 철을 뽑습니다. 철기 시대를 여는 기술입니다.", { "boost:metal": 10 }, 6, ["casting"], {
		wood: 5e3,
		stone: 4e3,
		gold: 2500,
		metal: 1500
	}, 10 * HOUR),
	study("iron", "deep-mines", "깊은 갱도", "⛏️", "버팀목을 세워 더 깊이 파 내려갑니다.", {
		"boost:metal": 25,
		"boost:stone": 15
	}, 7, [], {
		wood: 18e3,
		stone: 14e3,
		gold: 6e3
	}, 5 * HOUR),
	study("iron", "roads", "돌길과 수레", "🛞", "무거운 자재를 쉽게 나릅니다.", { buildSpeed: 20 }, 7, [], {
		wood: 15e3,
		stone: 2e4,
		gold: 7e3
	}, 6 * HOUR),
	study("iron", "drill", "상비군", "🎖️", "농사철에도 쉬지 않고 훈련합니다.", { trainSpeed: 30 }, 7, [], {
		food: 22e3,
		gold: 8e3
	}, 6 * HOUR),
	...drills("front-attack", "보병 무기", "⚔️", "앞줄 병종의 무기를 벼립니다.", "front:attack", "food"),
	...drills("front-defense", "보병 갑옷", "🛡️", "앞줄 병종의 방패와 갑옷을 두껍게 합니다.", "front:defense", "wood"),
	...drills("back-attack", "원거리 무기", "🏹", "뒷줄 병종의 활과 돌을 다듬습니다.", "back:attack", "wood"),
	...drills("back-defense", "원거리 보호구", "🧥", "뒷줄 병종에게 가벼운 갑옷을 입힙니다.", "back:defense", "food")
];
/** 종족마다 두 단계씩 있는 연구. 다른 종족의 것은 연구가 빠른 성에서 배운다. 열 종족의 것을 다 배워도 넘치지 않게 작게 둔다 */
var lore = (raceId, name, icon, about, first, second) => [{
	...study("primitive", `lore-${raceId}-1`, `${name} 1단계`, icon, about, first, 3, [], {
		food: 800,
		wood: 800,
		gold: 400
	}, 1800),
	raceId
}, {
	...study("bronze", `lore-${raceId}-2`, `${name} 2단계`, icon, about, second, 6, [`lore-${raceId}-1`], {
		food: 6e3,
		wood: 6e3,
		gold: 3e3,
		metal: 1500
	}, 3 * HOUR),
	raceId
}];
techs.push(...lore("human", "인간의 규율", "📐", "일을 나누고 순서를 지킵니다.", { buildSpeed: 8 }, { researchSpeed: 10 }), ...lore("elf", "엘프의 활", "🏹", "바람을 읽고 활을 당깁니다.", { "back:attack": 5 }, {
	"back:attack": 5,
	"boost:wood": 10
}), ...lore("darkelf", "다크 엘프의 밤길", "🌘", "어둠 속에서도 길을 잃지 않습니다.", { marchSpeed: 8 }, { attack: 4 }), ...lore("dwarf", "드워프의 갱도", "⛏️", "바위의 결을 따라 팝니다.", { "boost:stone": 10 }, {
	"boost:metal": 10,
	cityDefense: 5
}), ...lore("orc", "오크의 함성", "👹", "함성으로 겁을 몰아냅니다.", { trainSpeed: 10 }, { "front:attack": 8 }), ...lore("beast", "수인족의 발걸음", "🐾", "지치지 않고 달리는 법입니다.", { "boost:food": 10 }, { marchSpeed: 12 }), ...lore("dragon", "드래곤족의 숨결", "🐉", "힘을 한 점에 모읍니다.", { "front:defense": 5 }, { attack: 5 }), ...lore("angel", "천족의 축복", "🕊️", "성벽에 빛을 두릅니다.", { cityDefense: 10 }, { "boost:gold": 10 }), ...lore("demon", "마족의 계약", "😈", "더 많은 병사가 영웅을 따릅니다.", { troopCap: 4 }, { troopCap: 6 }), ...lore("undead", "언데드의 의식", "💀", "쓰러진 병사를 다시 부릅니다.", { revive: 4 }, { revive: 6 }));
/** 종족마다의 병종 이름(UNIT_IDS의 순서)과, 시대마다 하나씩 있는 대표 병종. 병종의 능력치는 모든 종족이 같고 대표 병종만 STAR%만큼 세다 */
var STAR = 10;
var TROOPS = {
	human: ["곤봉 민병, 투석 민병, 왕국 창병, 왕국 궁병, 왕국 전차, 공성추, 왕국 검사, 장궁병, 왕국 기사, 투석기", "clubman bronze-spearman light-cavalry"],
	elf: ["숲 파수병, 숲 투석꾼, 잎새 창병, 숲 궁수, 사슴 전차, 고목 공성추, 달빛 검사, 은빛 명궁, 사슴 기병, 뿌리 투석기", "slinger bronze-archer longbowman"],
	darkelf: ["동굴 파수병, 독돌 투척병, 그림자 창병, 밤의 궁수, 거미 전차, 흑요석 공성추, 그림자 검객, 독화살 저격수, 밤그늘 기병, 독안개 투석기", "slinger bronze-archer light-cavalry"],
	dwarf: ["망치 광부, 돌팔매 광부, 방패 창병, 산악 사수, 산양 전차, 굴착 공성추, 강철 방패병, 강철 쇠뇌병, 산양 기병, 룬 투석기", "clubman ram catapult"],
	orc: ["뼈몽둥이 전사, 바위 투척꾼, 붉은 창 전사, 큰활 사냥꾼, 멧돼지 전차, 해골 공성추, 대도 광전사, 거궁 전사, 멧돼지 기병, 바위 투석기", "clubman chariot iron-swordsman"],
	beast: ["발톱 전사, 돌팔매 사냥꾼, 송곳니 창병, 매눈 사냥꾼, 늑대 전차, 코뿔소 공성추, 사자 검사, 매깃 명궁, 늑대 기병, 코끼리 투석기", "clubman chariot light-cavalry"],
	dragon: ["비늘 전사, 불돌 투척병, 용아 창병, 화염 궁수, 도마뱀 전차, 용머리 공성추, 용비늘 검사, 용염 명궁, 비룡 기병, 용암 투석기", "slinger bronze-spearman catapult"],
	angel: ["빛의 수호병, 빛돌 투척병, 은총의 창병, 깃털 궁수, 천마 전차, 빛의 공성추, 성광 검사, 심판의 명궁, 천마 기병, 별빛 투석기", "clubman bronze-spearman longbowman"],
	demon: ["뿔몽둥이 전사, 불씨 투척병, 지옥 창병, 저주 궁수, 지옥마 전차, 지옥문 공성추, 마검사, 업화 명궁, 악몽 기병, 업화 투석기", "slinger ram iron-swordsman"],
	undead: ["해골 몽둥이병, 해골 투척병, 해골 창병, 망령 궁수, 해골마 전차, 관짝 공성추, 죽음의 기사, 망자 명궁, 유령 기병, 역병 투석기", "clubman bronze-archer iron-swordsman"]
};
var UNIT_IDS = [
	"clubman",
	"slinger",
	"bronze-spearman",
	"bronze-archer",
	"chariot",
	"ram",
	"iron-swordsman",
	"longbowman",
	"light-cavalry",
	"catapult"
];
var effects = (list) => Object.entries(list).map(([stat, value]) => ({
	stat,
	value
}));
var race = (id, name, icon, about, more, classes, m, f) => ({
	sun: [
		"human",
		"elf",
		"dwarf",
		"dragon",
		"angel"
	].includes(id) ? "day" : "night",
	id,
	name,
	icon,
	about,
	effects: [...effects(more), ...TROOPS[id][1].split(" ").map((u) => ({
		stat: `unit:${u}`,
		value: STAR
	}))],
	troops: Object.fromEntries(TROOPS[id][0].split(", ").map((n, i) => [UNIT_IDS[i], n])),
	classes,
	names: {
		m: m.split(" "),
		f: f.split(" ")
	}
});
var races = [
	race("human", "인간", "🧑", "빨리 짓고 빨리 배웁니다. 약점이 없습니다.", {
		buildSpeed: 20,
		researchSpeed: 20,
		attack: 4,
		defense: 4
	}, [
		"sword",
		"spear",
		"crossbow",
		"mage"
	], "카엘 로웬 다리안 에드릭 토빈 가레스", "미라 엘렌 로잘린 이소벨 케이트 브리엔"),
	race("elf", "엘프", "🧝", "숲을 다루고 활을 잘 쏩니다.", {
		"back:attack": 19,
		"boost:wood": 25,
		"front:defense": -11
	}, [
		"bow",
		"blade",
		"spear",
		"mage"
	], "실린 타엘론 에란디르 파엘 루시온 아르웰", "페어나 네리엘 실비아 이스라 엘라린 미리엔"),
	race("darkelf", "다크 엘프", "🌘", "빠르게 다가가 먼저 칩니다.", {
		marchSpeed: 20,
		attack: 10,
		cityDefense: -5
	}, [
		"blade",
		"bow",
		"crossbow",
		"warlock"
	], "바르카 드라이젠 말락 제르온 녹티스 벨로스", "네리사 샤이라 드리나 모르웬 세실라 자이라"),
	race("dwarf", "드워프", "⛏️", "돌과 쇠를 잘 캐고 성을 단단히 지킵니다.", {
		"boost:stone": 30,
		"boost:metal": 25,
		attack: 5,
		defense: 4,
		cityDefense: 10,
		marchSpeed: -15
	}, [
		"mace",
		"axe",
		"sword",
		"crossbow"
	], "토르간 두린다 발가르 그림볼트 오릭 하르덴", "브리나 헬가 잉그라 토라 군나 마그다"),
	race("orc", "오크", "👹", "앞줄이 거세고 병사를 빨리 모읍니다.", {
		"front:attack": 25,
		"front:defense": 5,
		trainSpeed: 25,
		researchSpeed: -15
	}, [
		"axe",
		"mace",
		"blade",
		"warlock"
	], "부르칸 그롬바 자그라 우르독 카르낙 모르가쉬", "우즈카 가르샤 나즈라 로크타 샤그나 드루가"),
	race("beast", "수인족", "🐺", "누구보다 빨리 움직이고 식량을 많이 거둡니다.", {
		marchSpeed: 40,
		"boost:food": 20,
		attack: 7,
		cityDefense: -5
	}, [
		"spear",
		"axe",
		"bow",
		"warlock"
	], "라칸 울가르 펜릭 카이오 시로 바루크", "니아 루파 타마라 시라 라이카 유나"),
	race("dragon", "드래곤족", "🐉", "강한 힘으로 무너뜨리지만 병사를 모으는 데 오래 걸립니다.", {
		attack: 10,
		trainSpeed: -25
	}, [
		"blade",
		"mace",
		"spear",
		"mage"
	], "이그나스 드라코스 아즈란 바하룬 케르온 솔락", "벨리아 이르마 스카디아 아즈라 루비나 티아마"),
	race("angel", "천족", "🕊️", "성을 지키는 데 가장 강하고 순례자가 금화를 가져옵니다.", {
		cityDefense: 20,
		defense: 5,
		"boost:gold": 15
	}, [
		"sword",
		"spear",
		"bow",
		"mage"
	], "세라딘 우리온 카시엘 라미온 아리엔 테오른", "오리엘 세라피나 루미엘 아델라 셀레스 이리나"),
	race("demon", "마족", "😈", "영웅이 더 많은 병력을 이끌지만 한 명씩은 조금 약합니다.", {
		troopCap: 15,
		attack: -12,
		defense: -11,
		"boost:food": -10
	}, [
		"axe",
		"sword",
		"mage",
		"warlock"
	], "제르반 아자젤론 모락스 벨제온 카르둔 라그노스", "리테아 릴리안 모르가나 바네사 이자벨라 나마"),
	race("undead", "언데드", "💀", "쓰러진 병사 일부가 다시 일어납니다.", {
		revive: 25,
		attack: 5,
		defense: 5,
		"boost:gold": -10
	}, [
		"sword",
		"axe",
		"crossbow",
		"warlock"
	], "모르단 바르겐 네크론 볼테르 그레이브 오스릭", "엘제 카밀라 빅토리아 로즈나 이레나 모르티아")
];
/** 능력치 비율은 힘, 민첩, 체력, 마력 순서 */
var job = (id, name, kind, weapon, about, [str, dex, vit, ene], attack, more) => ({
	id,
	name,
	kind,
	weapon,
	about,
	stats: {
		str,
		dex,
		vit,
		ene
	},
	attack,
	effects: effects(more)
});
var classes = [
	job("sword", "검사", "전사", "검", "공격과 방어가 고르고 앞줄을 두루 이끕니다.", [
		34,
		22,
		32,
		12
	], {
		str: 1.15,
		dex: .5
	}, {
		"front:attack": 6,
		"front:defense": 6
	}),
	job("spear", "창술사", "전사", "창", "긴 창으로 앞줄을 버티게 합니다.", [
		28,
		24,
		38,
		10
	], {
		str: 1.05,
		dex: .6
	}, { "front:defense": 14 }),
	job("blade", "도객", "전사", "도", "빠른 베기로 앞줄의 공격을 끌어올립니다.", [
		28,
		38,
		24,
		10
	], {
		dex: .95,
		str: .7
	}, { "front:attack": 14 }),
	job("axe", "광전사", "광전사", "도끼", "방어를 버리고 모두를 거칠게 몰아붙입니다.", [
		46,
		18,
		28,
		8
	], {
		str: 1.2,
		dex: .2
	}, {
		attack: 14,
		defense: -10
	}),
	job("mace", "파쇄자", "광전사", "철퇴", "한 방이 무겁습니다. 앞줄이 강해지지만 몸을 사리지 않습니다.", [
		44,
		10,
		38,
		8
	], { str: 1.05 }, {
		"front:attack": 18,
		"front:defense": -6
	}),
	job("bow", "궁수", "원거리", "활", "뒷줄의 화살을 날카롭게 합니다.", [
		16,
		50,
		22,
		12
	], {
		dex: 1.1,
		str: .2
	}, { "back:attack": 14 }),
	job("crossbow", "석궁수", "원거리", "석궁", "뒷줄을 단단하게 지키며 쏩니다.", [
		24,
		40,
		26,
		10
	], {
		dex: 1,
		str: .3
	}, {
		"back:attack": 6,
		"back:defense": 14
	}),
	job("mage", "마법사", "마법", "지팡이", "혼자서 큰 피해를 주지만 몸이 약합니다.", [
		8,
		16,
		20,
		56
	], { ene: 1.4 }, { attack: 4 }),
	job("warlock", "주술사", "마법", "보주", "쓰러진 병사 일부를 다시 일으킵니다.", [
		10,
		14,
		28,
		48
	], { ene: 1.15 }, { revive: 8 })
];
var grades = [
	{
		name: "일반",
		points: 40,
		perLevel: 4,
		cost: { gold: 150 },
		odds: {
			base: 58,
			perLevel: -4
		}
	},
	{
		name: "고급",
		points: 50,
		perLevel: 5,
		cost: { gold: 500 },
		odds: {
			base: 28,
			perLevel: 0
		}
	},
	{
		name: "희귀",
		points: 62,
		perLevel: 7,
		cost: { gold: 1800 },
		odds: {
			base: 10,
			perLevel: 2
		}
	},
	{
		name: "영웅",
		points: 76,
		perLevel: 9,
		cost: { gold: 6e3 },
		odds: {
			base: 3,
			perLevel: 1
		}
	},
	{
		name: "전설",
		points: 92,
		perLevel: 12,
		cost: { gold: 18e3 },
		odds: {
			base: .5,
			perLevel: .2
		}
	}
];
var option = (id, name, unit, max, cap) => ({
	id,
	name,
	unit,
	max,
	cap
});
var options = [
	option("str", "힘", "", 12, 40),
	option("dex", "민첩", "", 12, 40),
	option("vit", "체력", "", 12, 40),
	option("ene", "마력", "", 12, 40),
	option("attack", "부대 공격", "%", 6, 20),
	option("defense", "부대 방어", "%", 6, 20),
	option("marchSpeed", "행군 속도", "%", 10, 35),
	option("troopCap", "병력 한도", "%", 4, 12),
	option("xp", "사냥 경험치", "%", 10, 40),
	option("gold", "사냥 금화", "%", 12, 40)
];
var itemKinds = [
	...classes.map((c) => ({
		id: c.id,
		name: c.weapon,
		slot: "weapon",
		classId: c.id,
		attack: 30,
		defense: 0
	})),
	{
		id: "helm",
		name: "투구",
		slot: "helm",
		attack: 0,
		defense: 14
	},
	{
		id: "armor",
		name: "갑옷",
		slot: "armor",
		attack: 0,
		defense: 24
	},
	{
		id: "boots",
		name: "장화",
		slot: "boots",
		attack: 0,
		defense: 10
	},
	{
		id: "ring",
		name: "반지",
		slot: "ring",
		attack: 12,
		defense: 0
	},
	{
		id: "amulet",
		name: "목걸이",
		slot: "amulet",
		attack: 6,
		defense: 8
	}
];
/** 유물은 상점에 나오지 않는다. 상점을 열 때마다 물건이 바뀌므로, 나오면 흔해진다 */
var itemGrades = [
	{
		name: "일반",
		power: 25,
		option: 30,
		options: 1,
		price: 100,
		enhance: 20,
		shop: {
			base: 60,
			perLevel: -4
		}
	},
	{
		name: "고급",
		power: 40,
		option: 45,
		options: 2,
		price: 400,
		enhance: 50,
		shop: {
			base: 28,
			perLevel: 0
		}
	},
	{
		name: "희귀",
		power: 55,
		option: 60,
		options: 3,
		price: 1500,
		enhance: 120,
		shop: {
			base: 8,
			perLevel: 1.5
		}
	},
	{
		name: "영웅",
		power: 70,
		option: 75,
		options: 4,
		price: 6e3,
		enhance: 300,
		shop: {
			base: 1,
			perLevel: .4
		}
	},
	{
		name: "전설",
		power: 85,
		option: 90,
		options: 5,
		price: 25e3,
		enhance: 700,
		shop: {
			base: .1,
			perLevel: .04
		}
	},
	{
		name: "유물",
		power: 100,
		option: 100,
		options: 6,
		price: 1e5,
		enhance: 1500,
		shop: {
			base: 0,
			perLevel: 0
		}
	}
];
var world = firstLand(races.map((r) => r.id));
var site = (id, name, kindId, level, x, y) => ({
	id,
	name,
	kindId,
	level,
	x: WORLD.x + x,
	y: WORLD.y + y
});
/** 숲과 광산의 레벨 1~20. base: 레벨 1의 분당 생산량. 매장량은 레벨 1이 8시간 반, 20이 18시간 동안 캘 양이다 */
var reserves = (base) => Array.from({ length: 20 }, (_, i) => {
	const perMinute = curve(base, 1.2, i + 1);
	return {
		perMinute,
		reserve: perMinute * 60 * (8 + (i + 1) / 2)
	};
});
var CONTENT = {
	version: "12",
	rules: {
		buildQueue: 3,
		refundStarted: .5,
		startPopulation: 80,
		village: 40,
		researchQueue: 3,
		trainQueue: 2,
		slotPrices: {
			build: [3e3, 15e3].map((gold) => ({ gold })),
			research: [
				1e3,
				3e3,
				8e3,
				2e4,
				45e3,
				9e4,
				18e4
			].map((gold) => ({ gold }))
		},
		castleLevel: 1,
		castleAge: 10,
		retreat: .3,
		captureKeep: .5,
		heroXp: 20,
		heroMaxLevel: 30,
		heroRatio: .5,
		heroesPerCity: 5,
		tavernOffers: 5,
		tavernSeconds: 14400,
		rerollFree: 3,
		rerollGold: 100,
		marketSeconds: 21600,
		marketSwing: 20,
		marketFee: 20,
		foreignSpeed: 60,
		pleaChance: 20,
		pleaMax: 3,
		pleaWait: 43200,
		pleaSeconds: {
			hunt: 7200,
			avenge: 21600
		},
		pleaFavor: {
			trade: 15,
			hunt: 20,
			avenge: 25,
			ransom: 30
		},
		pleaRefuse: 5,
		pleaFail: 10,
		tradeFavor: 10,
		tradeSeconds: 1800,
		proposeFavor: 30,
		offerFavor: 50,
		refuseFavor: 30,
		offerChance: 10,
		breakFavor: 30,
		breakChance: 3,
		fadeSeconds: 14400,
		allyMax: 20,
		leagueMin: 5,
		leagueShare: 15,
		leagueAid: .3,
		leagueAidMax: 5,
		vassalShare: 25,
		vassalAid: .3,
		vassalAidMax: 3,
		vassalFavor: 30,
		siteBack: 3600,
		siteCells: 40,
		upkeepCity: 2,
		upkeepFar: 50,
		upkeepMax: 30,
		eventChance: 15,
		realmHeal: 7200,
		foeChance: 30,
		foeMax: 4,
		foeSeconds: 7200,
		foeRaid: 30,
		foeTown: 4,
		foeShare: .5,
		raidLoss: 15,
		wallBase: 100,
		wallLevel: 10,
		wallHit: 40,
		wallHeal: 5,
		shieldSeconds: 900,
		lossShare: .5,
		captiveChance: 50,
		woundShare: .5,
		healCost: .3,
		healTime: .5,
		scoutGold: 10,
		scoutSpeed: 90,
		scoutSeconds: 7200,
		realmWars: 2,
		realmWarChance: 25,
		realmPactChance: 40,
		realmPactMax: 60,
		realmRise: 3,
		daySeconds: 1800,
		sunBonus: 16,
		restFrom: 23,
		restTo: 7,
		rallyMax: 10,
		bagMax: 100,
		shopOffers: 6,
		sellRate: .2,
		enhanceBonus: 5,
		enhanceSure: 10,
		enhanceOdds: [
			80,
			70,
			60,
			50,
			45,
			40,
			35,
			30,
			25,
			20
		]
	},
	ages,
	resources: [
		{
			id: "food",
			name: "식량",
			icon: "🌾",
			ageId: "primitive",
			start: 1600,
			realm: 600
		},
		{
			id: "wood",
			name: "목재",
			icon: "🪵",
			ageId: "primitive",
			start: 2e3,
			realm: 450
		},
		{
			id: "stone",
			name: "석재",
			icon: "🪨",
			ageId: "primitive",
			start: 1200,
			realm: 400
		},
		{
			id: "gold",
			name: "금화",
			icon: "🪙",
			ageId: "primitive",
			start: 400,
			unlimited: true,
			realm: 200
		},
		{
			id: "metal",
			name: "금속",
			icon: "⛏️",
			ageId: "bronze",
			start: 0,
			realm: 250
		},
		{
			id: "ore",
			name: "강화석",
			icon: "💎",
			ageId: "primitive",
			start: 0,
			unlimited: true
		}
	],
	buildings,
	siteKinds: [{
		id: "forest",
		name: "숲",
		icon: "🌲",
		resourceId: "wood",
		levels: reserves(15)
	}, {
		id: "quarry",
		name: "광산",
		icon: "🪨",
		resourceId: "stone",
		levels: reserves(18),
		find: {
			resourceId: "ore",
			base: 1,
			perLevel: .5
		}
	}],
	techs,
	units: [
		{
			id: "clubman",
			name: "곤봉병",
			icon: "🏏",
			ageId: "primitive",
			buildingId: "barracks",
			row: "front",
			attack: 2,
			defense: 25,
			hp: 12,
			speed: 30,
			cost: {
				food: 20,
				wood: 5
			},
			time: 4,
			population: 1
		},
		{
			id: "slinger",
			name: "투석병",
			icon: "🪨",
			ageId: "primitive",
			buildingId: "barracks",
			row: "back",
			attack: 5,
			defense: 0,
			hp: 5,
			speed: 36,
			cost: {
				food: 15,
				wood: 5,
				stone: 10
			},
			time: 5,
			population: 1
		},
		{
			id: "bronze-spearman",
			name: "청동 창병",
			icon: "🔱",
			ageId: "bronze",
			buildingId: "barracks",
			row: "front",
			attack: 3,
			defense: 35,
			hp: 18,
			speed: 30,
			cost: {
				food: 35,
				wood: 10,
				metal: 12
			},
			time: 7,
			population: 1
		},
		{
			id: "bronze-archer",
			name: "원시 궁병",
			icon: "🏹",
			ageId: "bronze",
			buildingId: "archery",
			row: "back",
			attack: 8,
			defense: 0,
			hp: 7,
			speed: 36,
			cost: {
				food: 25,
				wood: 30,
				metal: 6
			},
			time: 8,
			population: 1
		},
		{
			id: "chariot",
			name: "전차병",
			icon: "🛞",
			ageId: "bronze",
			buildingId: "stable",
			row: "front",
			attack: 5,
			defense: 20,
			hp: 17,
			speed: 60,
			cost: {
				food: 50,
				wood: 40,
				metal: 15
			},
			time: 12,
			population: 1
		},
		{
			id: "ram",
			name: "공성추",
			icon: "🪵",
			ageId: "bronze",
			buildingId: "workshop",
			row: "back",
			attack: 10,
			defense: 0,
			hp: 7,
			speed: 18,
			cost: {
				wood: 80,
				stone: 40,
				metal: 20
			},
			time: 18,
			population: 1
		},
		{
			id: "iron-swordsman",
			name: "철제 검병",
			icon: "🗡️",
			ageId: "iron",
			buildingId: "barracks",
			row: "front",
			attack: 5,
			defense: 45,
			hp: 26,
			speed: 30,
			cost: {
				food: 60,
				wood: 15,
				metal: 35
			},
			time: 12,
			population: 1
		},
		{
			id: "longbowman",
			name: "장궁병",
			icon: "🎯",
			ageId: "iron",
			buildingId: "archery",
			row: "back",
			attack: 13,
			defense: 0,
			hp: 10,
			speed: 36,
			cost: {
				food: 45,
				wood: 60,
				metal: 18
			},
			time: 13,
			population: 1
		},
		{
			id: "light-cavalry",
			name: "경기병",
			icon: "🐎",
			ageId: "iron",
			buildingId: "stable",
			row: "front",
			attack: 8,
			defense: 30,
			hp: 25,
			speed: 60,
			cost: {
				food: 90,
				wood: 20,
				metal: 50
			},
			time: 20,
			population: 1
		},
		{
			id: "catapult",
			name: "투석기",
			icon: "☄️",
			ageId: "iron",
			buildingId: "workshop",
			row: "back",
			attack: 16,
			defense: 0,
			hp: 9,
			speed: 18,
			cost: {
				wood: 120,
				stone: 90,
				metal: 45
			},
			time: 28,
			population: 1
		}
	],
	races,
	roles: [
		{
			id: "attack",
			name: "공격형",
			about: "원정과 공성",
			troopCap: {
				base: 50,
				perLevel: 10
			},
			effects: { attack: {
				base: 15,
				perLevel: 1
			} }
		},
		{
			id: "defense",
			name: "방어형",
			about: "성을 지키는 일",
			troopCap: {
				base: 45,
				perLevel: 8
			},
			effects: { defense: {
				base: 25,
				perLevel: 1
			} }
		},
		{
			id: "mobility",
			name: "기동형",
			about: "빠른 행군",
			troopCap: {
				base: 40,
				perLevel: 7
			},
			effects: { march: {
				base: 20,
				perLevel: 1
			} }
		},
		{
			id: "research",
			name: "연구형",
			about: "머무는 성의 연구",
			troopCap: {
				base: 25,
				perLevel: 4
			},
			effects: { research: {
				base: 15,
				perLevel: 2
			} }
		},
		{
			id: "finance",
			name: "재정형",
			about: "머무는 성의 자원 생산",
			troopCap: {
				base: 25,
				perLevel: 4
			},
			effects: { produce: {
				base: 10,
				perLevel: 2
			} }
		}
	],
	classes,
	grades,
	itemKinds,
	itemGrades,
	options,
	bossTitles: BOSS_TITLES,
	events,
	scenarios: [{
		id: "first",
		name: "첫 대륙",
		playerFactionId: "player",
		factions: [{
			id: "player",
			name: "우리 세력",
			raceId: "human",
			ageId: "primitive"
		}],
		cities: [{
			id: "home",
			name: NAMES[0],
			ownerId: "player",
			ageId: "primitive",
			...START,
			troops: {
				clubman: 18,
				slinger: 14
			}
		}],
		sites: [
			site("home-forest", "시냇가 숲", "forest", 1, 62, 91),
			site("home-quarry", "들판 광산", "quarry", 1, 16, 59),
			site("middle-forest", "안개 숲", "forest", 2, 80, 66),
			site("middle-quarry", "언덕 광산", "quarry", 2, 15, 38),
			site("far-forest", "검은 숲", "forest", 4, 42, 12),
			site("far-quarry", "절벽 광산", "quarry", 4, 82, 38),
			...world.sites
		],
		monsters: world.monsters,
		realms: world.realms,
		world: {
			...WORLD,
			cells: world.cells
		}
	}]
};
// src/content/lines.ts
var VOICES = [
	{
		name: "공손한",
		open: [
			"처음 뵙겠습니다. {n}, 인사 올립니다.",
			"귀한 자리를 내어 주셔서 감사합니다.",
			"부족한 몸을 거두어 주시니 영광입니다.",
			"먼 길을 온 보람이 있습니다, 주군.",
			"{c}의 문을 열어 주신 은혜, 잊지 않겠습니다."
		],
		vow: [
			"이 목숨이 다하는 날까지 충성을 다하겠습니다.",
			"주군의 뜻을 제 뜻으로 삼겠습니다.",
			"언제든 불러 주십시오. 가장 먼저 달려가겠습니다.",
			"정성을 다해 모시겠습니다.",
			"주군의 이름에 누가 되지 않겠습니다."
		]
	},
	{
		name: "차가운",
		open: [
			"{n}. 이름은 그것으로 충분하다.",
			"환영 인사는 생략하지.",
			"쓸데없는 말은 하지 않는다.",
			"착각하지 마라. 정이 있어 온 것은 아니다.",
			"…조건은 들었다."
		],
		vow: [
			"명령만 내려라. 결과로 답하겠다.",
			"배신은 하지 않는다. 그것만은 믿어도 된다.",
			"네 적은 오늘부터 내 적이다.",
			"내 칼끝은 너를 향하지 않는다.",
			"맡은 일은 끝낸다. 그것이 내 충성이다."
		]
	},
	{
		name: "거만한",
		open: [
			"하! 드디어 나를 알아보는 자가 나타났군.",
			"{n} 님께서 친히 와 주었다. 영광으로 알도록.",
			"이 몸을 얻다니, 운이 좋구나.",
			"{c}? 나쁘지 않군. 내가 있으면 더 나아지겠지.",
			"나 정도 되는 자를 부리려면 그릇이 커야 할 텐데."
		],
		vow: [
			"좋다. 이 위대한 힘을 네게 빌려주마.",
			"내가 섬기는 이상, 너는 반드시 왕이 된다.",
			"감사 인사는 승리한 뒤에 받겠다.",
			"내 충성은 비싸다. 그 값은 하고도 남지.",
			"고개를 들어라. 이제 네 곁에는 내가 있다."
		]
	},
	{
		name: "호탕한",
		open: [
			"으하하! {n}, 여기 왔소이다!",
			"술부터 한잔 주시오. 이야기는 그다음이오!",
			"이야, {c}이라(라)! 싸울 맛이 나는 곳이구먼!",
			"눈빛이 마음에 들었소, 주군!",
			"시원시원해서 좋소!"
		],
		vow: [
			"이 한 몸, 화끈하게 바치겠소!",
			"앞장은 내게 맡기시오. 뒤는 돌아보지 않겠소!",
			"오늘부터 우리는 한배를 탄 것이오!",
			"죽을 때도 웃으면서 주군 곁에서 죽겠소!",
			"적의 깃발을 안주 삼아 가져오리다!"
		]
	},
	{
		name: "과묵한",
		open: [
			"…{n}.",
			"…왔다.",
			"…말은 서툴다.",
			"…{c}. 기억했다.",
			"(말없이 한쪽 무릎을 꿇는다)"
		],
		vow: [
			"…지키겠다. 끝까지.",
			"…따르겠다.",
			"…등은 맡겨라.",
			"…충성한다. 그뿐이다.",
			"…이 무기는 이제 당신 것이다."
		]
	},
	{
		name: "장난스러운",
		open: [
			"짠! {n} 등장! 놀랐죠?",
			"어라, 생각보다 멋진 주군이네요?",
			"저를 고르다니, 보는 눈이 있으시네요!",
			"{c} 밥은 맛있나요? 중요한 문제라서요.",
			"사실 문밖에서 한참 기다렸어요. 헤헤."
		],
		vow: [
			"장난은 쳐도 배신은 안 해요. 약속!",
			"심심할 틈 없이 이겨 드릴게요!",
			"제 충성, 반품은 안 됩니다?",
			"걱정 마세요. 싸울 때는 진지하니까요.",
			"주군 편이 제일 재미있을 것 같거든요!"
		]
	},
	{
		name: "열정적인",
		open: [
			"{n}! 이 순간만을 기다려 왔습니다!",
			"가슴이 뜁니다, 주군!",
			"드디어 제 불꽃을 태울 곳을 찾았습니다!",
			"{c}의 깃발을 보는 순간 알았습니다. 여기라고!",
			"제 모든 것을 걸고 왔습니다!"
		],
		vow: [
			"주군의 꿈을 제가 반드시 이루어 드리겠습니다!",
			"대륙 끝까지 함께 달리겠습니다!",
			"쓰러져도 몇 번이고 다시 일어나겠습니다!",
			"제 심장은 이제 주군의 것입니다!",
			"명령을! 지금 당장이라도 싸울 수 있습니다!"
		]
	},
	{
		name: "노련한",
		open: [
			"여러 주군을 보아 왔소만, 그대는 다르구려.",
			"{n}이라(라) 하오. 전장에서 늙은 몸이오.",
			"허허, 다시 무기를 들 날이 올 줄은 몰랐소.",
			"{c}의 성벽을 둘러보았소. 손볼 곳이 있더구려.",
			"서두르지 마시오. 큰일은 천천히 이루어지는 법이오."
		],
		vow: [
			"이 늙은 경험이 그대의 방패가 될 것이오.",
			"마지막 주군으로 그대를 택하겠소.",
			"이기는 법도, 살아남는 법도 알려 드리리다.",
			"내 남은 날을 그대에게 맡기겠소.",
			"그대가 흔들릴 때 곁을 지키겠소."
		]
	},
	{
		name: "신비로운",
		open: [
			"별이 그대의 이름을 속삭였습니다.",
			"이 만남은 오래전에 정해져 있었지요.",
			"{n}… 바람이 저를 그렇게 부릅니다.",
			"꿈에서 {c}을(를) 보았습니다.",
			"그대의 그림자가 유난히 길군요. 왕의 그림자입니다."
		],
		vow: [
			"운명이 끝나는 곳까지 함께하겠습니다.",
			"제 힘은 그대의 길을 밝히는 등불이 될 것입니다.",
			"달이 지더라도 이 맹세는 지지 않습니다.",
			"보이지 않는 곳에서도 그대를 지키겠습니다.",
			"그대의 적은 이미 패배를 꿈꾸고 있습니다."
		]
	},
	{
		name: "거친",
		open: [
			"쳇, {n}이다(다). 불만 있나?",
			"싸움판은 어디야? 몸이 근질거리는데.",
			"말은 됐고, 누굴 때려눕히면 되지?",
			"{c}이라(라)… 부술 놈들이 많아 보여서 왔다.",
			"나를 길들이려고는 하지 마라."
		],
		vow: [
			"네놈은 마음에 든다. 끝까지 가 주지.",
			"네게 손대는 놈은 내가 박살 낸다.",
			"밥값은 확실히 한다. 두고 봐.",
			"의리 하나는 목숨보다 무겁다, 알겠냐?",
			"좋아, 오늘부터 네가 대장이다!"
		]
	}
];
/** "서울을(를)"처럼 적은 조사를 앞 글자의 받침에 맞춘다. 한글이 아니면 그대로 둔다 */
var josa = (s) => s.replace(/([가-힣])(을|이라|이다)\((를|라|다)\)/g, (_, c, a, b) => c + ((c.charCodeAt(0) - 44032) % 28 ? a : b)).replace(/([가-힣])\(으\)로/g, (_, c) => {
	const last = (c.charCodeAt(0) - 44032) % 28;
	return `${c}${last && last !== 8 ? "으" : ""}로`;
});
/** 이 영웅의 말투와 말. 같은 영웅은 늘 같다 */
function oath(id, name, city) {
	let seed = [...id + name].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 0x811c9dc5);
	seed = Math.imul(seed ^ seed >>> 15, 739982445);
	seed = (seed ^ seed >>> 13) >>> 0;
	const voice = VOICES[seed % VOICES.length], rest = Math.floor(seed / VOICES.length);
	const say = (s) => josa(s.replaceAll("{n}", name).replaceAll("{c}", city));
	return {
		voice: voice.name,
		text: `${say(voice.open[rest % voice.open.length])} ${say(voice.vow[Math.floor(rest / voice.open.length) % voice.vow.length])}`
	};
}
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = Symbol.for("react.fragment");
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// src/ui/parts.tsx
var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
})))();
var num = (n) => n.toLocaleString("ko");
/** 1000이 넘으면 1.2K, 3.4M처럼 줄인다. 가진 것보다 많아 보이지 않게 버림한다 */
function short(n) {
	const [size, unit] = n >= 1e9 ? [1e9, "B"] : n >= 1e6 ? [1e6, "M"] : n >= 1e3 ? [1e3, "K"] : [1, ""], v = n / size;
	return `${v < 100 ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v)}${unit}`;
}
function duration(s) {
	const parts = [
		[Math.floor(s / 86400), "일"],
		[Math.floor(s / 3600) % 24, "시간"],
		[Math.floor(s / 60) % 60, "분"],
		[s % 60, "초"]
	];
	const first = parts.findIndex(([n]) => n > 0);
	return first < 0 ? "0초" : parts.slice(first, first + 2).filter(([n]) => n > 0).map(([n, u]) => `${n}${u}`).join(" ");
}
function Confirm({ label, onYes, ...ask }) {
	const [asking, setAsking] = import_react.useState(false);
	if (!asking) return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		onClick: () => setAsking(true),
		children: label
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx(Ask, {
		...ask,
		onYes: () => {
			setAsking(false);
			onYes();
		},
		onNo: () => setAsking(false)
	});
}
function Ask({ text, yes, no, onYes, onNo }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "ask",
		role: "alert",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: josa(text) }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "danger",
				onClick: onYes,
				children: yes
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: onNo,
				children: no
			})
		]
	});
}
/** 아래에서 올라오는 창. 바깥을 누르면 닫힌다 */
function Sheet({ title, onClose, children }) {
	const ref = import_react.useRef(null);
	import_react.useEffect(() => {
		const d = ref.current;
		if (!d.open) d.showModal();
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("dialog", {
		ref,
		"aria-label": title,
		onClose,
		onClick: (e) => {
			if (e.target === ref.current) onClose();
		},
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "sheet",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "title",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: title }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					onClick: onClose,
					children: "닫기"
				})]
			}), children]
		})
	});
}
var ageName = (id) => `${CONTENT.ages.find((a) => a.id === id).name} 시대`;
var building = (id) => CONTENT.buildings.find((b) => b.id === id);
var STATS = {
	store: ["자원별 보관 한도", ""],
	popCap: ["인구 한도", ""],
	popGrow: ["인구 증가", "/시간"],
	heroLuck: ["높은 등급이 올 운", ""],
	shopLuck: ["높은 등급이 나올 운", ""],
	enhanceMax: ["강화할 수 있는 단계", ""],
	beds: ["부상병 자리", "명"],
	buildSpeed: ["건설 속도", "%"],
	researchSpeed: ["연구 속도", "%"],
	trainSpeed: ["훈련 속도", "%"],
	attack: ["부대 공격", "%"],
	defense: ["부대 방어", "%"],
	"front:attack": ["앞줄 공격", "%"],
	"front:defense": ["앞줄 방어", "%"],
	"back:attack": ["뒷줄 공격", "%"],
	"back:defense": ["뒷줄 방어", "%"],
	marchSpeed: ["행군 속도", "%"],
	cityDefense: ["성을 지킬 때 방어", "%"],
	troopCap: ["영웅의 병력 한도", "%"],
	revive: ["전투 뒤 돌아오는 전사자", "%"]
};
for (const r of CONTENT.resources) {
	STATS[`produce:${r.id}`] = [`${r.name} 생산`, "/시간"];
	STATS[`boost:${r.id}`] = [`${r.name} 생산`, "%"];
	STATS[`find:${r.id}`] = [`${r.name} 발견(평균)`, "/시간"];
}
for (const b of CONTENT.buildings) STATS[`drill:${b.id}`] = [b.id === "hospital" ? "치료 속도" : "이곳의 훈련 속도", "%"];
var troopText = (t, race) => CONTENT.units.filter((u) => t[u.id]).map((u) => `${unitName(CONTENT, race, u.id)} ${num(t[u.id])}`).join(", ") || "없음";
var amountText = (t) => CONTENT.resources.filter((r) => t[r.id]).map((r) => `${r.name} ${num(t[r.id])}`).join(", ") || "없음";
var statName = (stat) => STATS[stat]?.[0] ?? stat;
var statValue = (stat, n) => `${num(n)}${STATS[stat]?.[1] ?? ""}`;
var effectText = (effects) => effects.filter((e) => !e.stat.startsWith("unit:")).map((e) => `${statName(e.stat)} ${e.value > 0 ? "+" : ""}${statValue(e.stat, e.value)}`).join(" · ");
/** 이 종족의 대표 병종이면 그 보너스(%), 아니면 0 */
var star = (race, unitId) => CONTENT.races.find((r) => r.id === race)?.effects.find((e) => e.stat === `unit:${unitId}`)?.value ?? 0;
/** 종족마다 다른 병종의 그림 */
var Unit = ({ id, race }) => /* @__PURE__ */ import_jsx_runtime.jsx("img", {
	className: "unit",
	src: `u-${race}-${id}.webp`,
	alt: ""
});
/** 병종의 그림 위에 수를 적은 줄 */
var Troops = ({ troops, race }) => {
	const list = CONTENT.units.filter((u) => troops[u.id]);
	return list.length ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
		className: "troops",
		children: list.map((u) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(troops[u.id]) }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Unit, {
				id: u.id,
				race
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [unitName(CONTENT, race, u.id), star(race, u.id) > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "can",
				children: " ★"
			})] })
		] }, u.id))
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "병력이 없습니다." });
};
/** 성의 내구도와 보호막 */
function Wall({ state, id }) {
	const { left, max, shield } = siege(state, CONTENT, id);
	const power = seen(state, CONTENT, id) ? defence(state, CONTENT, id) : null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "wall",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "amount",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "🧱 내구도" }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
						num(left),
						"/",
						num(max)
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("progress", {
						max,
						value: left,
						"aria-label": "성의 내구도"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"방어 전투력 ",
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: power ? `공격 ${num(power.attack)} · 방어 ${num(power.defense)}` : "정찰해야 알 수 있습니다" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"성 안의 모든 영웅과 병력에 성 보너스 +",
					castleBonus(state, CONTENT, id),
					"%(성 레벨과 시대)를 더한 값입니다."
				] })
			] }),
			shield > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "can",
				children: [
					"🛡️ 보호막 ",
					duration(shield),
					" 남음. 그동안 아무도 공격할 수 없습니다."
				]
			})
		]
	});
}
/** 건물의 그림. 종족과 시대마다 모양이 다르다. 종족이 없으면 숲과 광산이다. 철기부터의 그림에는 시대가 붙지 않는다. 파일은 public에 있다 */
function art(id, raceId, ageId) {
	const early = ageId === "primitive" && CONTENT.buildings.find((b) => b.id === id)?.levels[0].requires.some((r) => r.type === "age") ? "bronze" : ageId;
	return `${id === "town" ? `c-${raceId}` : `b-${raceId && `${raceId}-`}${id}`}${early === "primitive" || early === "bronze" ? `-${early}` : ""}.webp`;
}
/** 내 성이나 다른 성의 지금 모습 */
function castleArt(state, id) {
	const city = state.cities[id], def = realm(state, CONTENT, id);
	return city ? art("town", city.ownerId ? state.factions[city.ownerId].raceId : "human", cityAge(state, CONTENT, city).id) : art("town", def.raceId, realmAge(CONTENT, realmLevel(state, def)));
}
var Pic = ({ src }) => /* @__PURE__ */ import_jsx_runtime.jsx("img", {
	className: "pic",
	src,
	alt: ""
});
function requirement(r) {
	switch (r.type) {
		case "building": return `${building(r.id).name} Lv.${r.level}`;
		case "age": return ageName(r.id);
		case "tech": return `${CONTENT.techs.find((x) => x.id === r.id).name} 연구`;
		case "population": return `인구 ${num(r.min)}`;
	}
}
/** 비용, 조건, 걸리는 시간. 채우지 못한 것과 자원이 모이는 때를 함께 보여 준다 */
function Needs({ state, city, step, kind }) {
	const held = stock(state, city), all = Object.values(state.cities).filter((c) => c.ownerId === city.ownerId).map((c) => cityStats(state, CONTENT, c)), sum = (stat) => all.reduce((n, s) => n + (s[stat] ?? 0), 0);
	const wait = (id, cost) => {
		const rate = sum(`produce:${id}`);
		if (cost > sum("store") && !CONTENT.resources.find((r) => r.id === id).unlimited) return "보관 한도 부족";
		return rate ? `약 ${duration(Math.ceil((cost - (held[id] ?? 0)) / rate * 60) * 60)} 뒤` : "생산 건물 없음";
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
		className: "needs",
		children: [
			CONTENT.resources.filter((r) => step.cost[r.id]).map((r) => {
				const cost = step.cost[r.id], have = held[r.id] ?? 0, ok = have >= cost;
				return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: ok ? "" : "short",
					children: [
						ok ? "✓" : "✗",
						" ",
						r.name,
						" ",
						num(cost),
						!ok && /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							" (보유 ",
							num(have),
							", ",
							wait(r.id, cost),
							")"
						] })
					]
				}, r.id);
			}),
			step.requires.map((r) => {
				const ok = meets(state, CONTENT, city, r);
				return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: ok ? "" : "short",
					children: [
						ok ? "✓" : "✗",
						" ",
						requirement(r)
					]
				}, requirement(r));
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["⏱ ", duration(taskTime(state, CONTENT, city, kind, step.time))] })
		]
	});
}
/** 진행 중이거나 기다리는 작업들. 취소할 수 있다. where: 작업이 있는 도시의 이름도 보여 줄지 */
function Tasks({ state, tasks, game, where }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: tasks.map((t) => {
		const active = t.finishAt !== null;
		const total = active ? t.finishAt - t.startedAt : 1, left = active ? t.finishAt - state.tick : 1;
		const back = active ? `자원의 ${CONTENT.rules.refundStarted * 100}%만 돌려받습니다.` : "자원을 모두 돌려받습니다.";
		return /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [taskName(state, CONTENT, t), /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [where && `${state.cities[t.cityId].name} · `, active ? `${duration(left)} 남음` : "순서 대기"] })] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
				label: "취소",
				text: `${back}${t.kind === "train" ? " 인구는 모두 돌아옵니다." : t.kind === "heal" ? " 부상병은 병원에 남습니다." : ""} 취소할까요?`,
				yes: "취소하기",
				no: "계속하기",
				onYes: () => {
					game.command({
						type: "cancelTask",
						taskId: t.id
					});
				}
			}),
			active && /* @__PURE__ */ import_jsx_runtime.jsx("progress", {
				max: total,
				value: total - left,
				"aria-label": "진행"
			})
		] }, t.id);
	}) });
}
/** 동시에 할 수 있는 건설이나 연구의 수와, 칸을 늘리는 단추 */
function Slots({ state, city, game, kind, used }) {
	const price = slotPrice(CONTENT, city, kind), gold = stock(state, city).gold ?? 0, name = kind === "build" ? "건설" : "연구";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "slots-line",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", { children: [
			name,
			" ",
			used,
			"/",
			city.slots[kind]
		] }), price && /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
			label: `${name} 칸 늘리기`,
			text: `${city.name}에서 ${kind === "build" ? "건설을" : "연구를"} 동시에 ${city.slots[kind] + 1}개 할 수 있게 됩니다. 금화 ${num(price.gold)} (보유 ${num(gold)}${gold < price.gold ? ", 부족" : ""})`,
			yes: "늘리기",
			no: "그만두기",
			onYes: () => {
				game.command({
					type: "slot",
					cityId: city.id,
					kind
				});
			}
		}, city.slots[kind])]
	});
}
/** 이 종족이 힘을 더 내는 때 */
var sunText = (raceId) => {
	const best = CONTENT.units.filter((u) => star(raceId, u.id));
	return `${CONTENT.races.find((r) => r.id === raceId).sun === "day" ? "☀️ 낮" : "🌙 밤"}에 공격·방어 +${CONTENT.rules.sunBonus}%${best.length ? ` · ★ 대표 병종 ${best.map((u) => unitName(CONTENT, raceId, u.id)).join(", ")}` : ""}`;
};
// src/ui/Items.tsx
var SLOTS = [
	["weapon", "무기"],
	["helm", "투구"],
	["armor", "갑옷"],
	["boots", "장화"],
	["ring", "반지"],
	["amulet", "목걸이"]
];
var itemArt = (x) => {
	const k = kindOf(CONTENT, x);
	return k.classId ? `w-${k.classId}.webp` : `i-${k.id}.webp`;
};
var className = (id) => CONTENT.classes.find((c) => c.id === id).name;
var players = (state) => Object.values(state.heroes).filter((h) => h.ownerId === state.playerFactionId);
/** 장비 하나의 모든 정보. 옵션 옆에는 그 등급의 최고값을 적는다 */
function ItemCard({ item, note, children }) {
	const p = itemPower(CONTENT, item), k = kindOf(CONTENT, item);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
		className: `item g${item.grade}`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: itemArt(item),
				alt: ""
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("b", {
					className: "grade",
					children: itemName(CONTENT, item)
				}) }),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: [
					p.attack && `영웅 공격 +${p.attack}`,
					p.defense && `영웅 방어 +${p.defense}`,
					k.classId && `${className(k.classId)} 전용`,
					note
				].filter(Boolean).join(" · ") }),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "options",
					children: CONTENT.options.filter((o) => item.options[o.id]).map((o) => /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
						o.name,
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
							"+",
							item.options[o.id],
							o.unit
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: ["/", optionMax(CONTENT, o.id, item.grade)] })
					] }, o.id))
				})
			] }),
			children
		]
	});
}
/** 영웅의 장비 여섯 칸 */
function Gear({ state, hero, game }) {
	const [slot, setSlot] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const worn = heroItems(state, hero.id), away = hero.cityId === null;
	const cityId = Object.values(state.cities).find((c) => c.ownerId === hero.ownerId).id;
	const equip = (itemId, heroId) => {
		const r = game.command({
			type: "equip",
			cityId,
			itemId,
			heroId
		});
		setError(r.ok ? "" : r.reason);
		if (r.ok) setSlot(null);
	};
	const list = bag(state).filter((x) => {
		const k = kindOf(CONTENT, x);
		return k.slot === slot && (!k.classId || k.classId === hero.classId);
	}).sort((a, b) => b.grade - a.grade || b.plus - a.plus);
	const now = worn.find((x) => kindOf(CONTENT, x).slot === slot);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "장비" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "slots",
			children: SLOTS.map(([id, name]) => {
				const x = worn.find((x) => kindOf(CONTENT, x).slot === id);
				return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					className: x ? `g${x.grade} filled` : "",
					"aria-pressed": slot === id,
					onClick: () => setSlot(slot === id ? null : id),
					children: [x ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: itemArt(x),
						alt: ""
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "＋" }), /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [name, x?.plus ? ` +${x.plus}` : ""] })]
				}, id);
			})
		}),
		away && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "행군 중에는 장비를 바꿀 수 없습니다." }) }),
		slot && /* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
			className: "items",
			children: [
				now && /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
					item: now,
					note: "입고 있음",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						disabled: away,
						onClick: () => equip(now.id, null),
						children: "벗기"
					})
				}),
				list.map((x) => /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
					item: x,
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						disabled: away,
						onClick: () => equip(x.id, hero.id),
						children: now ? "바꿔 입기" : "입기"
					})
				}, x.id)),
				!list.length && /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "보관함에 이 자리에 맞는 장비가 없습니다. 몬스터를 사냥하거나 상점에서 구하세요." }) })
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error
		})
	] });
}
function Shop({ state, city, game }) {
	const [buying, setBuying] = import_react.useState(null);
	const [message, setMessage] = import_react.useState("");
	const gold = stock(state, city).gold ?? 0, mine = bag(state).sort((a, b) => a.grade - b.grade || a.plus - b.plus);
	const run = (r, done) => {
		setMessage(r.ok ? done : r.reason);
		if (r.ok) setBuying(null);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "row2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["금화 ", /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(gold) })] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => {
					run(game.command({
						type: "browse",
						cityId: city.id
					}), "");
				},
				children: "다른 물건 보기"
			})]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "items",
			children: city.shop.map((x) => {
				const { price } = itemGrade(CONTENT, x), need = kindOf(CONTENT, x).classId, buy = (heroId, who) => run(game.command({
					type: "buy",
					cityId: city.id,
					itemId: x.id,
					heroId
				}), `${itemName(CONTENT, x)}: ${who}`);
				const fit = players(state).filter((h) => h.cityId !== null && (!need || need === h.classId));
				return /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
					item: x,
					children: buying !== x.id ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						className: "primary",
						disabled: gold < price,
						onClick: () => setBuying(x.id),
						children: [
							"금화 ",
							num(price),
							gold < price ? " (부족)" : "으로 사기"
						]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "ask",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "누구에게 줄까요?" }),
							fit.map((h) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => buy(h.id, `${h.name}에게 주었습니다.`),
								children: [
									h.name,
									" Lv.",
									h.level
								]
							}, h.id)),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => buy(null, "보관함에 넣었습니다."),
								children: "보관함"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => setBuying(null),
								children: "그만두기"
							})
						]
					})
				}, x.id);
			})
		}),
		!city.shop.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "모두 팔렸습니다." }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			role: "status",
			children: message
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
			"보관함 ",
			mine.length,
			"/",
			CONTENT.rules.bagMax
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "가득 차면 사냥에서 얻은 장비를 그 자리에서 팝니다. 유물은 상점에 나오지 않고 보스에게서만 얻습니다." }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "items",
			children: mine.map((x) => /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
				item: x,
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
					label: `금화 ${num(sellPrice(CONTENT, x))}에 팔기`,
					text: `${itemName(CONTENT, x)}을(를) 팔까요?`,
					yes: "팔기",
					no: "그만두기",
					onYes: () => run(game.command({
						type: "sell",
						cityId: city.id,
						itemId: x.id
					}), "팔았습니다.")
				})
			}, x.id))
		})
	] });
}
function Smithy({ state, city, game }) {
	const [picked, setPicked] = import_react.useState(null);
	const [result, setResult] = import_react.useState(null);
	const have = stock(state, city), all = Object.values(state.items).sort((a, b) => Number(b.heroId !== null) - Number(a.heroId !== null) || b.grade - a.grade || b.plus - a.plus);
	const x = all.find((x) => x.id === picked);
	const owner = (x) => x.heroId ? `${state.heroes[x.heroId].name}의 장비` : "보관함";
	const block = x && enhanceBlock(state, CONTENT, city, x), top = CONTENT.rules.enhanceSure + CONTENT.rules.enhanceOdds.length, step = x && x.plus < top ? enhanceStep(CONTENT, x) : null;
	const hit = () => {
		const before = x.plus, r = game.command({
			type: "enhance",
			cityId: city.id,
			itemId: x.id
		}), up = r.ok && game.state.items[x.id].plus > before;
		setResult({
			ok: up,
			n: (result?.n ?? 0) + 1,
			text: !r.ok ? r.reason : up ? `성공! +${before + 1}이 되었습니다.` : "실패했습니다. 장비는 그대로입니다."
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"금화 ",
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(have.gold ?? 0) }),
			" · 강화석 ",
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(have.ore ?? 0) })
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"강화석은 월드맵에서 차지한 광산과 도시의 광산에서 가끔 나옵니다. +",
			CONTENT.rules.enhanceSure,
			"까지는 반드시 성공하고, 그 뒤로는 실패할 수 있습니다. 실패하면 금화와 강화석만 사라집니다."
		] }) }),
		x && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "anvil",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "items",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
						item: x,
						note: owner(x)
					}, `${x.id}${result?.n}`)
				}),
				step && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					"+",
					x.plus,
					" → +",
					x.plus + 1,
					" · 성공 확률 ",
					/* @__PURE__ */ import_jsx_runtime.jsxs("b", {
						className: step.chance === 100 ? "ready" : "short",
						children: [step.chance, "%"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						"금화 ",
						num(step.cost.gold),
						" · 강화석 ",
						num(step.cost.ore)
					] })
				] }),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "primary",
					disabled: !!block,
					onClick: hit,
					children: "강화하기"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					role: "status",
					className: result?.ok ? "ready struck" : "short",
					children: result?.text
				}, result?.n),
				block && block !== result?.text && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "short",
					children: block
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "강화할 장비 고르기" }),
		!all.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "아직 장비가 없습니다. 몬스터를 사냥하거나 상점에서 구하세요." }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "items",
			children: all.filter((y) => y !== x).map((y) => /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, {
				item: y,
				note: owner(y),
				children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					onClick: () => {
						setPicked(y.id);
						setResult(null);
					},
					children: "고르기"
				})
			}, y.id))
		})
	] });
}
// src/ui/Events.tsx
/** 내 영지에 생긴 일. 닫으면 다음에 앱을 열 때 다시 묻고, 고르지 않으면 해 없이 지나간다 */
function Happening({ state, game }) {
	const [later, setLater] = import_react.useState(0);
	const [error, setError] = import_react.useState("");
	const e = state.event, def = e && CONTENT.events.find((d) => d.id === e.id);
	if (!e || !def || later === e.until) return null;
	const scale = eventScale(state), home = Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), scaled = (x = {}) => Object.fromEntries(Object.entries(x).map(([id, n]) => [id, n * scale]));
	const choose = (choice) => {
		const r = game.command({
			type: "event",
			choice
		});
		setError(r.ok ? "" : r.reason);
	};
	/** 얻는 것 */
	const gains = (x) => [
		x.gain && amountText(scaled(x.gain)),
		x.people && `인구 최대 ${num(x.people * scale)}`,
		x.xp && `모든 영웅 경험치 ${num(x.xp * scale)}`,
		x.favor && `가까운 세 성의 친밀도 +${x.favor}`,
		x.item && "장비 1개"
	].filter(Boolean).join(", ");
	const picked = e.done && def.choices[e.done.choice];
	return /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
		title: `${def.icon} ${def.title}`,
		onClose: () => {
			setError("");
			if (e.done) choose(0);
			else setLater(e.until);
		},
		children: picked ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: e.done.won ? picked.after : picked.fail }),
			e.done.won && gains(picked) && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "can",
				children: ["얻은 것: ", gains(picked)]
			}),
			e.done.item && /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "items",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, { item: e.done.item })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: () => choose(0),
				children: "확인"
			})
		] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: def.text }),
			/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "choices",
				children: def.choices.map((x, i) => {
					const block = shortage(state, CONTENT, home, scaled(x.cost));
					return /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						disabled: !!block,
						onClick: () => choose(i),
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: x.name }),
							/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: [x.cost && `${amountText(scaled(x.cost))}을 씁니다`, gains(x) && `${x.chance === void 0 ? "" : `${x.chance}% 확률로 `}${gains(x)}`].filter(Boolean).join(" → ") || "아무 일도 없습니다" }),
							block && /* @__PURE__ */ import_jsx_runtime.jsx("small", {
								className: "short",
								children: block
							})
						] })
					}) }, i);
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [duration(Math.max(0, e.until - state.tick)), " 안에 고르지 않으면 그냥 지나갑니다. 잃는 것은 없습니다."] }) }),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "short",
				role: "status",
				children: error
			})
		] })
	}, e.until + String(!!e.done));
}
/** 함락한 성을 직접 다스릴지 속국으로 삼을지 정한다. 닫으면 다음에 앱을 열 때 다시 묻는다 */
function Fallen({ state, game }) {
	const [later, setLater] = import_react.useState([]);
	const [error, setError] = import_react.useState("");
	const id = state.fallen.find((id) => !later.includes(id)), city = id && state.cities[id], def = id && scenario(state, CONTENT).realms.find((r) => r.id === id);
	if (!city || !def) return null;
	const block = vassalBlock(state, CONTENT, city), R = CONTENT.rules, run = (accept) => {
		const r = game.command({
			type: "vassal",
			cityId: city.id,
			accept
		});
		setError(r.ok ? "" : r.reason);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
		title: `${city.name} 함락`,
		onClose: () => {
			setError("");
			setLater((l) => [...l, city.id]);
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "realm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: castleArt(state, city.id) }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [josa(`${city.name}을(를)`), " 어떻게 할까요?"] })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "직접 다스리기" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"내 성이 됩니다. 건물을 짓고 병력과 영웅을 둘 수 있습니다. 비어 있어 지킬 병력을 보내야 하고, 유지비로 이 성의 금화 생산이 ",
					upkeep(state, CONTENT, city),
					"% 줄어듭니다."
				] })
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: () => run(false),
				children: "직접 다스리기"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "속국으로 삼기" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"스스로 지키고 자랍니다. 한 시간마다 ",
					amountText(tribute(state, CONTENT, [def.id])),
					"을 바치고, 연합공격 때 병력을 보탭니다. 유지비가 없습니다. 이 성의 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮깁니다.",
					city.captives.length > 0 && " 아직 처분을 정하지 않은 포로는 풀려납니다.",
					" 레벨이 높은 속국 ",
					R.vassalAidMax,
					"곳까지 병력의 ",
					R.vassalAid * 100,
					"%씩 돕습니다."
				] })
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				disabled: !!block,
				onClick: () => run(true),
				children: "속국으로 삼기"
			}),
			(error || block) && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "short",
				role: "status",
				children: error || block
			})
		]
	}, city.id);
}
var ANNAL = {
	take: ["⚔️", "점령"],
	vassal: ["👑", "속국으로 삼음"],
	free: ["🕊️", "속국을 독립시킴"],
	lost: ["🔥", "빼앗김"],
	ally: ["🤝", "동맹"],
	broke: ["💔", "동맹이 깨짐"],
	league: ["🏳️", "연합 창설"],
	boss: ["🐲", "처음으로 쓰러뜨림"],
	age: ["📜", "시대를 엶"]
};
/** 내 나라의 큰일을 실제 날짜와 함께 보여 준다 */
function Annals({ state }) {
	const day = (tick) => (/* @__PURE__ */ new Date((state.epoch + tick) * 1e3)).toLocaleDateString("ko", {
		timeZone: "Asia/Seoul",
		year: "numeric",
		month: "long",
		day: "numeric"
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "queue",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "연대기" }), /* @__PURE__ */ import_jsx_runtime.jsxs("ul", { children: [state.annals.map((x, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
			ANNAL[x.kind][0],
			" ",
			x.a,
			" ",
			ANNAL[x.kind][1],
			/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: day(x.tick) })
		] }) }, i)), /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["🏰 나라를 세움", /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: day(0) })] }) })] })]
	});
}
// src/ui/World.tsx
var X = 8, Y = 12, TILE = 100, FADE = 15, EDGE = 60;
/** 땅의 모양. 한 글자가 땅 그림 한 장이다. 월드맵을 넓히면 줄과 칸을 더한다 */
var LAND = [
	"iiissffff",
	"iissmmfww",
	"ssmmmffww",
	"smmmmmcdd",
	"fffmmccdd",
	"fwwmmcdll",
	"wwwfmclll"
];
var GROUND = {
	s: "snow",
	i: "ice",
	f: "forest",
	m: "meadow",
	c: "canyon",
	d: "desert",
	w: "swamp",
	l: "lava"
};
var LANDS = {
	snow: "설원",
	ice: "빙하 지대",
	forest: "숲",
	meadow: "초원",
	canyon: "협곡",
	desert: "사막",
	swamp: "늪지대",
	lava: "용암 지대"
};
/** 이 자리의 땅. 시작하는 땅은 늘 초원이다 */
var landOf = (state, p) => p.x >= state.origin.x && p.x < state.origin.x + TILE && p.y >= state.origin.y && p.y < state.origin.y + TILE ? "meadow" : GROUND[LAND[Math.max(0, Math.min(LAND.length - 1, Math.floor(p.y / TILE)))]?.[Math.max(0, Math.floor(p.x / TILE))] ?? "m"];
var landAt = (state, id) => landOf(state, position(state, CONTENT, id));
/** 성 이름표의 [바탕, 글자] 색. 동맹은 파랑, 속국은 보라, 나머지는 친밀도 0의 빨강에서 하양으로 옅어지고 100이면 하늘색 */
var tone = (ally, favor, vassal = false) => vassal ? ["#6a3d9e", "#fff"] : ally ? ["#1f5fbf", "#fff"] : favor >= 100 ? ["#8fd6ff", "#10202c"] : [`color-mix(in srgb, #fff ${favor}%, #b3261e)`, favor < 25 ? "#fff" : "#2a1210"];
/** 영웅이 지금 있는 자리 */
var heroSpot = (state, h) => h.cityId !== null ? position(state, CONTENT, h.cityId) : armyAt(state, CONTENT, Object.values(state.armies).find((a) => a.heroId === h.id));
function heroDoing(state, h) {
	if (h.cityId !== null) return "성 주둔 중";
	const a = Object.values(state.armies).find((a) => a.heroId === h.id);
	if (a.camped) return "들판에서 대기 중";
	if (a.arriveAt <= state.tick) return `${placeName(state, CONTENT, a.toId)} 앞에서 연합을 기다리는 중 · ${duration(a.fightAt - state.tick)} 뒤 공격`;
	return `${a.homeId === a.toId ? "돌아오는 중" : "파견 중"} · ${placeName(state, CONTENT, a.toId)}까지 ${duration(a.arriveAt - state.tick)}`;
}
/** 마지막으로 보여 준 영웅의 레벨. 다른 화면에 있는 동안 오른 레벨도 월드맵에 오면 알려 준다 */
var shown = /* @__PURE__ */ new Map();
var noteLevels = (state) => {
	for (const h of Object.values(state.heroes)) shown.set(h.id, h.level);
};
function World({ state, busy, focus, heroId, bubble, tools, onHero, onOpen, onClear }) {
	const box = import_react.useRef(null), drag = import_react.useRef(null);
	const [scale, setScale] = import_react.useState({
		zoom: 1,
		middle: focus
	}), { zoom } = scale;
	const pinch = import_react.useRef(null);
	const [view, setView] = import_react.useState({
		left: 0,
		top: 0,
		width: 0,
		height: 0
	});
	const [flash, setFlash] = import_react.useState({});
	const me = state.playerFactionId, { realms, monsters, sites, world } = scenario(state, CONTENT), size = world;
	const ax = X * zoom, ay = Y * zoom, left = (x) => EDGE + x * ax, top = (y) => EDGE + y * ay;
	const night = isNight(state, CONTENT);
	const heroes = Object.values(state.heroes).filter((h) => h.ownerId === me);
	const look = () => {
		const b = box.current;
		setView({
			left: b.scrollLeft,
			top: b.scrollTop,
			width: b.clientWidth,
			height: b.clientHeight
		});
	};
	const go = (p, behavior) => {
		const b = box.current;
		b.scrollTo({
			left: left(p.x) - b.clientWidth / 2,
			top: top(p.y) - b.clientHeight / 2,
			behavior
		});
		look();
	};
	import_react.useLayoutEffect(() => go(scale.middle, "instant"), [scale]);
	import_react.useEffect(() => {
		const b = box.current;
		const off = (x, y) => {
			const r = b.getBoundingClientRect();
			return {
				x: x - r.left,
				y: y - r.top
			};
		};
		const under = (p) => ({
			x: (b.scrollLeft + p.x - EDGE) / ax,
			y: (b.scrollTop + p.y - EDGE) / ay
		});
		const hold = (from, p, want) => {
			const z = Math.max(.25, Math.min(1.25, want));
			setScale({
				zoom: z,
				middle: {
					x: from.x - (p.x - b.clientWidth / 2) / (X * z),
					y: from.y - (p.y - b.clientHeight / 2) / (Y * z)
				}
			});
		};
		const touch = (e) => {
			if (e.touches.length !== 2) {
				pinch.current = null;
				delete b.dataset.pinch;
				return;
			}
			if (e.cancelable) e.preventDefault();
			const [p, q] = [e.touches[0], e.touches[1]], mid = off((p.clientX + q.clientX) / 2, (p.clientY + q.clientY) / 2), wide = Math.max(20, Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY));
			if (!pinch.current) {
				pinch.current = {
					from: under(mid),
					zoom,
					wide
				};
				b.dataset.pinch = "";
			} else hold(pinch.current.from, mid, pinch.current.zoom * wide / pinch.current.wide);
		};
		const wheel = (e) => {
			if (!e.ctrlKey) return;
			e.preventDefault();
			const p = off(e.clientX, e.clientY);
			hold(under(p), p, zoom * Math.exp(-e.deltaY / 300));
		};
		const names = [
			"touchstart",
			"touchmove",
			"touchend",
			"touchcancel"
		];
		for (const n of names) b.addEventListener(n, touch, { passive: false });
		b.addEventListener("wheel", wheel, { passive: false });
		return () => {
			for (const n of names) b.removeEventListener(n, touch);
			b.removeEventListener("wheel", wheel);
		};
	}, [zoom]);
	const first = import_react.useRef(true);
	import_react.useEffect(() => {
		if (first.current) first.current = false;
		else go(focus, matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
	}, [focus]);
	import_react.useEffect(() => {
		if (busy) return;
		const up = heroes.filter((h) => h.level > (shown.get(h.id) ?? h.level));
		noteLevels(state);
		if (!up.length) return;
		setFlash((f) => ({
			...f,
			...Object.fromEntries(up.map((h) => [h.id, h.level]))
		}));
		setTimeout(() => setFlash((f) => Object.fromEntries(Object.entries(f).filter(([id, n]) => !up.some((h) => h.id === id && h.level === n)))), 5e3);
	});
	const seen = (p, more = 90) => left(p.x) > view.left - more && left(p.x) < view.left + view.width + more && top(p.y) > view.top - more && top(p.y) < view.top + view.height + more;
	const at = (id) => position(state, CONTENT, id);
	const spot = (p) => ({
		left: left(p.x),
		top: top(p.y),
		zIndex: Math.round(p.y) + 1
	});
	const shield = (id) => siege(state, CONTENT, id).shield ? "🛡️ " : "";
	const button = (id, className, src, name, about, width = 62, [back, ink] = []) => {
		const p = at(id);
		return seen(p) && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			className: `spot ${className}`,
			style: {
				...spot(p),
				"--w": `${width}px`,
				"--back": back,
				"--ink": ink
			},
			"aria-label": `${name} ${about}`,
			onClick: () => {
				if (!drag.current?.moved) onOpen(id);
			},
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: name }), /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: about })] })]
		}, id);
	};
	const tile = (key, src, x, y, soft) => {
		const o = soft ? FADE : 0;
		return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: soft ? "land soft" : "land",
			style: {
				left: left(x - o),
				top: top(y - o),
				width: (TILE + 2 * o) * ax + 1,
				height: (TILE + 2 * o) * ay + 1,
				backgroundImage: `url(${src})`
			}
		}, key);
	};
	const tiles = LAND.flatMap((row, r) => [...row].map((c, i) => ({
		key: `${r},${i}`,
		src: `t-${GROUND[c]}.jpg`,
		x: i * TILE,
		y: r * TILE
	}))).filter((t) => left(t.x + TILE + FADE) > view.left - 40 && left(t.x - FADE) < view.left + view.width + 40 && top(t.y + TILE + FADE) > view.top - 40 && top(t.y - FADE) < view.top + view.height + 40);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "worldbox",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: `world${zoom < .5 ? " small" : ""}`,
				ref: box,
				onScroll: look,
				onPointerDown: (e) => {
					drag.current = null;
					if (e.pointerType === "mouse") {
						const b = box.current;
						drag.current = {
							x: e.clientX,
							y: e.clientY,
							left: b.scrollLeft,
							top: b.scrollTop,
							moved: false
						};
					}
				},
				onClick: (e) => {
					if (!drag.current?.moved && !e.target.closest("button")) onClear();
				},
				onPointerMove: (e) => {
					const d = drag.current;
					if (!d || !e.buttons) return;
					if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true;
					if (d.moved) box.current.scrollTo({
						left: d.left + d.x - e.clientX,
						top: d.top + d.y - e.clientY,
						behavior: "instant"
					});
				},
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "ground2",
					style: {
						width: size.width * ax + 120,
						height: size.height * ay + 120
					},
					children: [
						tiles.map((t) => tile(t.key, t.src, t.x, t.y, false)),
						tiles.map((t) => tile(`${t.key}s`, t.src, t.x, t.y, true)),
						tile("home", "map.jpg", state.origin.x, state.origin.y, true),
						night && /* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "dark" }),
						realms.filter((r) => !state.cities[r.id] && seen(at(r.id))).map((r) => {
							const { ally, favor, vassal } = realmState(state, r.id);
							return button(r.id, "city", castleArt(state, r.id), placeName(state, CONTENT, r.id), `${shield(r.id)}${ageName(realmAge(CONTENT, realmLevel(state, r))).replace(" 시대", "")} Lv.${realmLevel(state, r)}${vassal ? " 속국" : ally ? state.league ? " 연합" : " 동맹" : ""}`, 72, tone(ally, favor, vassal));
						}),
						Object.values(state.cities).map((c) => button(c.id, `city ${c.ownerId === me ? "mine" : ""}`, castleArt(state, c.id), c.name, `${shield(c.id)}${c.ownerId === me ? "내 성" : "적"} · ${num(headcount(c.troops))}명`, 88, c.ownerId === me ? [] : tone(false, 0))),
						sites.map((d) => {
							const x = state.sites[d.id], mine = ownerOf(state, d.id) === me;
							return !siteGone(x) && button(d.id, mine ? "mine" : "site", art(siteKind(state, CONTENT, d.id).id, "", ""), placeName(state, CONTENT, d.id), `Lv.${x.level}${mine ? ` · 남은 ${short(siteLeft(state, CONTENT, x))}` : ""}`);
						}),
						monsters.map((m) => {
							const left = respawnIn(state, m.id);
							return button(m.id, `beast${m.boss ? " boss" : ""}${left ? " slain" : ""}`, `${m.art}.webp`, m.name, left ? `${duration(left)} 뒤` : m.boss ? `${CONTENT.bossTitles[m.boss - 1]}` : `Lv.${m.level}`, m.boss ? 66 + m.boss * 7 : 50);
						}),
						Object.values(state.foes).filter((f) => f.goneAt === null).map((f) => {
							const def = foeHome(state, CONTENT, f), raid = state.cities[f.toId]?.ownerId === me;
							return button(f.id, `foe${friendly(state, f.realmId) ? " ally" : ""}`, `h-${def.raceId}-${f.sex}.webp`, f.name, `Lv.${f.level} · ${raid ? `${duration(f.arriveAt - state.tick)} 뒤 공격` : `${num(headcount(f.troops))}명`}`, 46);
						}),
						heroes.map((h) => {
							const p = heroSpot(state, h), up = flash[h.id];
							if (!seen(p) || h.cityId !== null && !up && h.id !== heroId) return null;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								disabled: h.cityId !== null,
								"aria-label": `${h.name}, ${heroDoing(state, h)}`,
								onClick: () => {
									if (!drag.current?.moved) onHero(h, true);
								},
								className: `marker${h.id === heroId ? " chosen" : ""}`,
								style: {
									left: left(p.x),
									top: top(p.y)
								},
								children: [
									up && /* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "burst" }),
									h.cityId === null && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: face(h),
										alt: ""
									}),
									up && /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "LEVEL UP" })
								]
							}, h.id);
						}),
						bubble && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "bubble",
							style: {
								left: left(bubble.at.x),
								top: top(bubble.at.y)
							},
							children: bubble.content
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "party",
				"aria-label": "영웅창",
				children: heroes.map((h) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
					className: flash[h.id] ? "up" : "",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						className: `g${h.grade}`,
						"aria-pressed": h.id === heroId,
						"aria-label": `${h.name} 레벨 ${h.level}, ${heroDoing(state, h)}`,
						onClick: () => onHero(h, false),
						children: [
							flash[h.id] && /* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "burst" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("img", {
								src: face(h),
								alt: ""
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: h.level }),
							/* @__PURE__ */ import_jsx_runtime.jsx("progress", {
								max: xpNeeded(CONTENT, h.level),
								value: h.level >= CONTENT.rules.heroMaxLevel ? xpNeeded(CONTENT, h.level) : h.xp,
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: h.cityId !== null ? h.name : Object.values(state.armies).some((a) => a.heroId === h.id && a.camped) ? "대기" : "파견" })
						]
					})
				}, h.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: `zone${night ? " night" : ""}`,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: night ? "🌙 밤" : "☀️ 낮" }),
					" ",
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						Math.ceil(untilTurn(state, CONTENT) / 60),
						"분 뒤 ",
						night ? "낮" : "밤"
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: LANDS[landOf(state, {
						x: (view.left + view.width / 2 - EDGE) / ax,
						y: (view.top + view.height / 2 - EDGE) / ay
					})] }),
					resting(state, CONTENT) && /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "다른 성들이 쉬는 시간" })
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "tools",
				children: tools
			}),
			Object.entries(flash).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "levelup",
				role: "status",
				children: Object.entries(flash).map(([id, n]) => `${state.heroes[id]?.name ?? ""} 레벨 업! Lv.${n}`).join(" · ")
			})
		]
	});
}
// src/ui/Heroes.tsx
var STAT = {
	str: "힘",
	dex: "민첩",
	vit: "체력",
	ene: "마력"
};
var WORK = {
	attack: "영웅 공격",
	defense: "영웅 방어",
	produce: "머무는 성의 생산",
	research: "머무는 성의 연구 속도",
	march: "행군 속도"
};
var face = (h) => `h-${h.raceId}-${h.sex}.webp`;
/** 영웅 한 명의 모든 정보. children: 고르거나 고용하는 버튼 */
function Hero({ state, hero, children }) {
	const job = classOf(CONTENT, hero), role = roleOf(CONTENT, hero), worn = gear(state, CONTENT, hero.id), stats = heroStats(CONTENT, hero, worn), power = heroPower(CONTENT, hero, worn);
	const cap = troopCap(state, CONTENT, "ownerId" in hero ? hero : {
		...hero,
		ownerId: state.playerFactionId,
		cityId: null
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
		className: `hero g${hero.grade}`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("img", {
				className: "portrait",
				src: face(hero),
				alt: ""
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", {
						className: "grade",
						children: gradeOf(CONTENT, hero).name
					}),
					" ",
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: hero.name }),
					" Lv.",
					hero.level
				] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "job",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: `w-${job.id}.webp`,
							alt: ""
						}),
						job.name,
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							job.kind,
							" · ",
							job.weapon,
							" · ",
							role.name
						] })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					"공격 ",
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(power.attack) }),
					" · 방어 ",
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(power.defense) }),
					" · 병력 ",
					num(cap),
					"명"
				] })
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("dl", { children: STATS$1.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", { children: STAT[s] }), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: stats[s] })] }, s)) }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				"병력 효과: ",
				effectText(job.effects),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				CONTENT.options.some((o) => !(o.id in STAT) && worn[o.id]) && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					"장비 옵션: ",
					CONTENT.options.filter((o) => !(o.id in STAT) && worn[o.id]).map((o) => `${o.name} +${worn[o.id]}${o.unit}`).join(" · "),
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {})
				] }),
				role.name,
				": ",
				Object.keys(role.effects).map((k) => `${WORK[k]} +${roleStat(CONTENT, hero, k)}%`).join(" · "),
				"ownerId" in hero && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					hero.level >= CONTENT.rules.heroMaxLevel ? "최고 레벨" : `경험치 ${num(hero.xp)}/${num(xpNeeded(CONTENT, hero.level))}`,
					" · 레벨마다 능력치 합 +",
					gradeOf(CONTENT, hero).perLevel
				] })
			] }),
			children
		]
	});
}
/** 영웅 한 명의 상태. 성 밖에 있으면 함께 다니는 병력도 보인다. 영웅 탭과 월드맵에서 함께 쓴다 */
function HeroDetail({ state, hero, game }) {
	const army = Object.values(state.armies).find((a) => a.heroId === hero.id);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "doing",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Vital, {
					state,
					hero
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: heroDoing(state, hero) })
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "heroes",
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Hero, {
				state,
				hero
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(Gear, {
			state,
			hero,
			game
		}),
		army && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "함께 다니는 병력" }), /* @__PURE__ */ import_jsx_runtime.jsx(Troops, {
			troops: army.troops,
			race: troopRace(state, army.ownerId)
		})] })
	] });
}
/** HP는 전투에서 영웅이 버티는 힘(방어)이다. 전투력은 영웅 혼자의 공격과 방어의 합 */
function Vital({ state, hero }) {
	const p = heroPower(CONTENT, hero, gear(state, CONTENT, hero.id));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		className: "vital",
		children: [
			"HP ",
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(p.defense) }),
			" · 전투력 ",
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(p.attack + p.defense) })
		]
	});
}
/** 이 성에 속한 영웅들. 밖에 나가 있어도 떠나온 성에 속한다 */
function Roster({ state, city, game }) {
	const [open, setOpen] = import_react.useState(null);
	const [moment, setMoment] = import_react.useState(null);
	const heroes = Object.values(state.heroes).filter((h) => h.ownerId === city.ownerId && (h.cityId ?? Object.values(state.armies).find((a) => a.heroId === h.id).homeId) === city.id);
	const hero = heroes.find((h) => h.id === open);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			heroes.length,
			"/",
			CONTENT.rules.heroesPerCity,
			"명 · 새 영웅은 마을의 선술집에서 고용합니다. 성은 방어가 가장 높은 영웅이 지킵니다."
		] }) }),
		!heroes.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "아직 영웅이 없습니다. 선술집에서 고용하세요." }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "roster",
			children: heroes.map((h) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				className: `g${h.grade}`,
				onClick: () => setOpen(h.id),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: face(h),
					alt: gradeOf(CONTENT, h).name
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: h.name }),
						" Lv.",
						h.level
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Vital, {
						state,
						hero: h
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("small", {
						className: h.cityId === null ? "away" : "ready",
						children: heroDoing(state, h)
					})
				] })]
			}) }, h.id))
		}),
		city.captives.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "사로잡은 영웅" }), /* @__PURE__ */ import_jsx_runtime.jsx(Captives, {
			state,
			city,
			game,
			onMoment: setMoment
		})] }),
		moment && /* @__PURE__ */ import_jsx_runtime.jsx(Cinema, {
			...moment,
			onClose: () => setMoment(null)
		}),
		hero && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: hero.name,
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(HeroDetail, {
				state,
				hero,
				game
			}, hero.id)
		})
	] });
}
function Tavern({ state, city, game }) {
	const [error, setError] = import_react.useState("");
	const [moment, setMoment] = import_react.useState(null);
	const mine = cityHeroes(state, city.id), max = CONTENT.rules.heroesPerCity, count = housed(state, city.id), full = count >= max;
	const held = stock(state, city);
	const again = rerollCost(state, CONTENT, city), poor = (held.gold ?? 0) < (again.gold ?? 0);
	const odds = gradeOdds(CONTENT, cityStats(state, CONTENT, city).heroLuck ?? 0);
	const last = Object.values(state.heroes).filter((h) => h.ownerId === city.ownerId).length < 2;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "찾아온 영웅" }),
		city.tavern ? /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			duration(city.tavern.until - state.tick),
			" 뒤에 새 영웅들로 바뀝니다. 고용하기 전에 능력치를 모두 볼 수 있습니다.",
			state.freeHire && /* @__PURE__ */ import_jsx_runtime.jsx("b", {
				className: "can",
				children: " 첫 영웅은 무료입니다. 한 명을 고르세요."
			})
		] }) }) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "아직 찾아온 영웅이 없습니다." }) }),
		city.tavern && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			disabled: poor,
			onClick: () => {
				const r = game.command({
					type: "reroll",
					cityId: city.id
				});
				setError(r.ok ? "" : r.reason);
			},
			children: [
				"🎲 다시 뽑기 · ",
				state.freeRerolls ? `무료 ${state.freeRerolls}번 남음` : amountText(again),
				poor && " (부족)"
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"지금 있는 영웅은 떠나고 새 영웅 ",
			CONTENT.rules.tavernOffers,
			"명이 옵니다. ",
			!state.freeRerolls && "뽑을 때마다 값이 두 배가 되고, 새 영웅들로 바뀌는 때가 되면 처음 값으로 돌아갑니다."
		] }) })] }),
		full && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "short",
			children: [
				"이 성의 영웅 자리가 다 찼습니다(",
				count,
				"/",
				max,
				"명)."
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "heroes",
			children: city.tavern?.offers.map((h) => {
				const cost = hireCost(state, CONTENT, h), short = CONTENT.resources.filter((r) => (held[r.id] ?? 0) < (cost[r.id] ?? 0));
				return /* @__PURE__ */ import_jsx_runtime.jsx(Hero, {
					state,
					hero: h,
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						disabled: full || short.length > 0,
						onClick: () => {
							const r = game.command({
								type: "hire",
								cityId: city.id,
								heroId: h.id
							});
							setError(r.ok ? "" : r.reason);
							if (r.ok) setMoment({
								kind: "join",
								hero: h,
								city: city.name
							});
						},
						children: state.freeHire ? "무료로 고용" : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [amountText(cost), short.length ? " (부족)" : "으로 고용"] })
					})
				}, h.id);
			})
		}),
		moment && /* @__PURE__ */ import_jsx_runtime.jsx(Cinema, {
			...moment,
			onClose: () => setMoment(null)
		}),
		city.tavern && !city.tavern.offers.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "모두 고용했습니다." }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: ["등급이 올 확률: ", CONTENT.grades.map((g, i) => `${g.name} ${odds[i].toFixed(1)}%`).join(" · ")] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
			"이 성의 영웅 ",
			count,
			"/",
			max
		] }),
		count > mine.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"행군 중인 영웅 ",
			count - mine.length,
			"명의 자리도 셉니다."
		] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "heroes",
			children: mine.map((h) => /* @__PURE__ */ import_jsx_runtime.jsx(Hero, {
				state,
				hero: h,
				children: !last && /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
					label: "내보내기",
					text: `${h.name}을(를) 내보내면 다시 부를 수 없습니다. 장비는 보관함에 남습니다. 내보낼까요?`,
					yes: "내보내기",
					no: "그만두기",
					onYes: () => {
						const r = game.command({
							type: "dismiss",
							cityId: city.id,
							heroId: h.id
						});
						setError(r.ok ? "" : r.reason);
					}
				})
			}, h.id))
		})
	] });
}
// src/ui/Captives.tsx
/** 몇 초 동안 화면 전체에 뜨는 장면. 처형은 그림자와 섬광으로만 암시한다 */
function Cinema({ kind, hero, city, onClose }) {
	const ref = import_react.useRef(null);
	import_react.useEffect(() => {
		const d = ref.current;
		if (!d.open) d.showModal();
	}, []);
	const join = kind === "join", { voice, text } = oath(hero.id, hero.name, city);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("dialog", {
		ref,
		className: `cinema ${kind} g${hero.grade}`,
		"aria-label": join ? `${hero.name} 합류` : `${hero.name} 처형`,
		onClose,
		children: [
			join ? /* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "rays" }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "moon" }), /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
				className: "crows",
				viewBox: "0 0 60 24",
				"aria-hidden": "true",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M2 12q8-9 13 0q5-9 13 0M34 7q7-7 11 0q4-7 11 0" })
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: face(hero),
				alt: ""
			}),
			!join && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "blade" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "flash" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("i", { className: "night" })
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "say",
				children: [
					join ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("b", {
							className: "grade",
							children: hero.name
						}),
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							gradeOf(CONTENT, hero).name,
							" · Lv.",
							hero.level,
							" · ",
							voice,
							" 말투"
						] })
					] }) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: hero.name }) }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: join ? `“${text}”` : `그날 이후, ${city}에서 이 이름을 다시 부르는 사람은 없었다.` }),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						autoFocus: true,
						onClick: onClose,
						children: join ? "환영한다" : "닫기"
					})
				]
			})
		]
	});
}
/** 이 성에 붙잡혀 있는 영웅들. 능력치를 보고 받아들이거나 처형한다 */
function Captives({ state, city, game, onMoment }) {
	const [asking, setAsking] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const full = housed(state, city.id) >= CONTENT.rules.heroesPerCity;
	const settle = (hero, accept) => {
		const r = game.command({
			type: "captive",
			cityId: city.id,
			heroId: hero.id,
			accept
		});
		setAsking(null);
		setError(r.ok ? "" : r.reason);
		if (r.ok) onMoment({
			kind: accept ? "join" : "death",
			hero,
			city: city.name
		});
	};
	const plea = (h) => Object.values(state.pleas).find((p) => p.kind === "ransom" && p.targetId === h.id);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			josa(`${city.name}을(를)`),
			" 지키다 사로잡힌 영웅입니다. 받아들이면 이 성에 머뭅니다.",
			full && /* @__PURE__ */ import_jsx_runtime.jsx("b", {
				className: "short",
				children: " 이 성의 영웅 자리가 다 찼습니다."
			})
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "heroes",
			children: city.captives.map((h) => /* @__PURE__ */ import_jsx_runtime.jsxs(Hero, {
				state,
				hero: h,
				children: [plea(h) && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					"“",
					h.name,
					", 우리 종족의 영웅입니다. 돌려보내 주십시오.” ",
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						placeName(state, CONTENT, plea(h).realmId),
						"의 부탁입니다. 처형하면 친밀도 -",
						CONTENT.rules.pleaFavor.ransom
					] })
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					onClick: () => {
						const r = game.command({
							type: "plea",
							pleaId: plea(h).id,
							accept: true
						});
						setError(r.ok ? "" : r.reason);
					},
					children: [
						"돌려보내기 (친밀도 +",
						CONTENT.rules.pleaFavor.ransom,
						")"
					]
				})] }), asking === h.id ? /* @__PURE__ */ import_jsx_runtime.jsx(Ask, {
					text: `${h.name}을(를) 처형하면 되돌릴 수 없습니다.`,
					yes: "처형하기",
					no: "그만두기",
					onYes: () => settle(h, false),
					onNo: () => setAsking(null)
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "row2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						disabled: full,
						onClick: () => settle(h, true),
						children: "받아들이기"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "danger",
						onClick: () => setAsking(h.id),
						children: "처형하기"
					})]
				})]
			}, h.id))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error
		})
	] });
}
/** 성을 함락하고 사로잡은 영웅이 있으면 어느 화면에서든 뜬다. 닫으면 그 성의 영웅 탭에서 정할 수 있다 */
function Prisoners({ state, game, busy }) {
	const [later, setLater] = import_react.useState([]);
	const [moment, setMoment] = import_react.useState(null);
	const city = Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId && c.captives.some((h) => !later.includes(h.id)));
	if (moment) return /* @__PURE__ */ import_jsx_runtime.jsx(Cinema, {
		...moment,
		onClose: () => setMoment(null)
	});
	if (busy) return null;
	return city ? /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
		title: "사로잡은 영웅",
		onClose: () => setLater((l) => [...l, ...city.captives.map((h) => h.id)]),
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Captives, {
			state,
			city,
			game,
			onMoment: setMoment
		})
	}, city.id) : /* @__PURE__ */ import_jsx_runtime.jsx(Fallen, {
		state,
		game
	});
}
// src/ui/Progress.tsx
/** 지금 나라나 이 도시가 다음 시대로 갈 수 있는지 */
var canAdvance = (state, city) => ["nation", "age"].some((k) => !advanceBlock(state, CONTENT, city, k));
function Progress({ state, city, game }) {
	const [open, setOpen] = import_react.useState(null);
	const research = nationTasks(state, city.ownerId, "research");
	const known = state.factions[city.ownerId].techs;
	const lab = levelOf(city, "lab");
	const tech = CONTENT.techs.find((x) => x.id === open);
	const race = CONTENT.races.find((r) => r.id === state.factions[city.ownerId].raceId);
	const row = (x) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
		className: "row",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Row, {
			def: x,
			state,
			city,
			onOpen: () => setOpen(x.id)
		})
	}, x.id);
	const series = [...new Set(CONTENT.techs.flatMap((x) => x.series ?? []))].map((name) => {
		const steps = CONTENT.techs.filter((x) => x.series === name);
		return steps.find((x) => !known.includes(x.id)) ?? steps.at(-1);
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			race.icon,
			" ",
			race.name,
			" ",
			/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: effectText(race.effects) })
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Advance, {
			state,
			city,
			game,
			kind: "nation"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(Advance, {
			state,
			city,
			game,
			kind: "age"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "queue",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Slots, {
					state,
					city,
					game,
					kind: "research",
					used: cityTasks(state, city.id, "research").length
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: lab ? `배운 기술 ${known.length}/${CONTENT.techs.length}개. 모든 도시가 함께 씁니다. 연구소가 있는 도시마다 칸 수만큼 동시에 연구합니다.` : `${city.name}에 연구소를 지으면 연구할 수 있습니다.` }),
				/* @__PURE__ */ import_jsx_runtime.jsx(Tasks, {
					state,
					tasks: research,
					game,
					where: true
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "queue",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "병종 강화" }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: series.map(row) })]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "queue",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "종족 연구" }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					"다른 종족의 연구는 연구 속도가 +",
					CONTENT.rules.foreignSpeed,
					"% 이상인 성에서 할 수 있습니다. ",
					city.name,
					"은 지금 +",
					cityStats(state, CONTENT, city).researchSpeed ?? 0,
					"%입니다."
				] }),
				/* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: [race, ...CONTENT.races.filter((r) => r !== race)].map((r) => {
					const steps = CONTENT.techs.filter((x) => x.raceId === r.id);
					return row(steps.find((x) => !known.includes(x.id)) ?? steps.at(-1));
				}) })
			]
		}),
		CONTENT.ages.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "queue",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: ageName(a.id) }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: CONTENT.techs.filter((x) => x.ageId === a.id && !x.series && !x.raceId).map(row) })]
		}, a.id)),
		tech && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: `${tech.icon} ${tech.name}`,
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Tech, {
				def: tech,
				state,
				city,
				game,
				onDone: () => setOpen(null)
			})
		})
	] });
}
/** 그 시대가 열리면 새로 생기는 것 */
function unlocks(age, race) {
	return `${[
		...CONTENT.units.filter((u) => u.ageId === age.id).map((u) => unitName(CONTENT, race, u.id)),
		...CONTENT.buildings.filter((b) => b.levels[0].requires.some((r) => r.type === "age" && r.id === age.id)).map((b) => b.name),
		...CONTENT.buildings.flatMap((b) => {
			const n = b.levels.findIndex((l) => l.requires.some((r) => r.type === "age" && r.id === age.id));
			return n > 0 ? [`${b.name} Lv.${n + 1}`] : [];
		})
	].join(", ")}, 연구 ${CONTENT.techs.filter((x) => x.ageId === age.id).length}개`;
}
function Advance({ state, city, game, kind }) {
	const [asked, setAsked] = import_react.useState(false);
	const nation = kind === "nation", now = nation ? state.factions[city.ownerId].ageId : city.ageId;
	const next = nextAge(CONTENT, now);
	const tasks = nation ? nationTasks(state, city.ownerId, "nation") : cityTasks(state, city.id, "age");
	const block = advanceBlock(state, CONTENT, city, kind);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "queue",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("h2", { children: [
				nation ? "나라" : city.name,
				": ",
				ageName(now)
			] }),
			tasks.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Tasks, {
				state,
				tasks,
				game,
				where: nation
			}) : !next ? /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "지금 만들어진 마지막 시대입니다. 다음 시대는 업데이트로 이어집니다." }) : /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				className: block ? "" : "primary",
				onClick: () => setAsked(true),
				children: [
					ageName(next.id),
					"로 발전",
					block ? " 조건 보기" : "하기"
				]
			}),
			asked && next && /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
				title: `${nation ? "나라" : city.name}의 ${ageName(next.id)}`,
				onClose: () => setAsked(false),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: nation ? "나라가 새 시대를 열면 도시마다 그 시대로 발전시킬 수 있습니다." : "이 도시에서 새 시대의 것을 쓸 수 있게 됩니다." }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["새로 열리는 것: ", unlocks(next, troopRace(state, city.ownerId))] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						"비용과 조건은 ",
						city.name,
						"의 것으로 봅니다."
					] }) }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Needs, {
						state,
						city,
						step: nation ? next.nation : next.city,
						kind
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						disabled: !!block,
						onClick: () => {
							if (game.command({
								type: "advance",
								cityId: city.id,
								kind
							}).ok) setAsked(false);
						},
						children: "발전 시작"
					}),
					block && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "short",
						role: "status",
						children: block
					})
				]
			})
		]
	});
}
function Row({ def, state, city, onOpen }) {
	const known = meets(state, CONTENT, city, {
		type: "tech",
		id: def.id
	});
	const block = researchBlock(state, CONTENT, city, def.id);
	const status = known ? "배움" : !block ? "연구 가능" : nationTasks(state, city.ownerId, "research").some((t) => t.techId === def.id) ? "연구 중" : "보기";
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
		def.icon,
		" ",
		def.name,
		/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: effectText(def.effects) })
	] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		className: known || !block ? "ready" : "",
		onClick: onOpen,
		"aria-label": `${def.name} ${status}`,
		children: status
	})] });
}
function Tech({ def, state, city, game, onDone }) {
	const block = researchBlock(state, CONTENT, city, def.id);
	const known = meets(state, CONTENT, city, {
		type: "tech",
		id: def.id
	});
	const opens = CONTENT.techs.filter((x) => x.requires.some((r) => r.type === "tech" && r.id === def.id)).map((x) => `${x.name} 연구`).concat(CONTENT.ages.filter((a) => a.nation?.requires.some((r) => r.type === "tech" && r.id === def.id)).map((a) => ageName(a.id)));
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: def.about }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["모든 도시와 부대: ", /* @__PURE__ */ import_jsx_runtime.jsx("b", {
			className: "ready",
			children: effectText(def.effects)
		})] }),
		opens.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: ["이어지는 것: ", opens.join(", ")] }) }),
		!known && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Needs, {
			state,
			city,
			step: def,
			kind: "research"
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => {
				if (game.command({
					type: "research",
					cityId: city.id,
					techId: def.id
				}).ok) onDone();
			},
			children: [city.name, "에서 연구하기"]
		})] }),
		block && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: known ? "ready" : "short",
			role: "status",
			children: block
		}),
		!known && !levelOf(city, "lab") && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [building("lab").name, "는 도시 화면에서 지을 수 있습니다."] }) })
	] });
}
// src/ui/Train.tsx
/** 수를 밀거나 직접 적어 고른다 */
function Amount({ label, pic, value, max, onChange }) {
	const set = (n) => onChange(Math.max(0, Math.min(max, Math.floor(n) || 0)));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "amount",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [pic, label] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "number",
					inputMode: "numeric",
					"aria-label": `${label} 수`,
					min: 0,
					max,
					value,
					disabled: !max,
					onFocus: (e) => e.target.select(),
					onChange: (e) => set(Number(e.target.value))
				}),
				"/",
				num(max)
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				type: "range",
				"aria-label": `${label} 밀어서 고르기`,
				min: 0,
				max,
				value,
				disabled: !max,
				onChange: (e) => set(Number(e.target.value))
			})
		]
	});
}
function Train({ state, city, game, buildingId }) {
	const units = CONTENT.units.filter((u) => u.buildingId === buildingId && meets(state, CONTENT, city, {
		type: "age",
		id: u.ageId
	}));
	const race = troopRace(state, city.ownerId);
	const [unitId, setUnitId] = import_react.useState(units.at(-1)?.id);
	const [wanted, setWanted] = import_react.useState(20);
	const unit = units.find((u) => u.id === unitId) ?? units[0];
	if (!unit) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "이 도시의 시대가 오르면 훈련할 수 있습니다." });
	const held = stock(state, city), max = Math.floor(Math.min(unit.population ? city.population / unit.population : 1e400, ...Object.entries(unit.cost).map(([id, n]) => (held[id] ?? 0) / n)));
	const count = Math.min(wanted, max), block = trainBlock(state, CONTENT, city, unit.id, count);
	const tasks = cityTasks(state, city.id, "train").filter((t) => laneOf(CONTENT, t) === `train:${buildingId}`);
	const time = (n) => duration(taskTime(state, CONTENT, city, "train", unit.time * n, buildingId));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "queue",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
				"훈련 ",
				tasks.length,
				"/",
				CONTENT.rules.trainQueue
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Tasks, {
				state,
				tasks,
				game
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pick",
				role: "group",
				"aria-label": "병종",
				children: units.map((u) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					"aria-pressed": u === unit,
					onClick: () => setUnitId(u.id),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Unit, {
						id: u.id,
						race
					}), unitName(CONTENT, race, u.id)]
				}, u.id))
			}),
			star(race, unit.id) > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "can",
				children: [
					"★ ",
					CONTENT.races.find((r) => r.id === race).name,
					"의 대표 병종: 공격과 체력 +",
					star(race, unit.id),
					"%"
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				unit.row === "front" ? "앞줄: 튼튼해서 뒷줄을 지킵니다." : "뒷줄: 공격이 강하지만 앞줄이 무너지면 약합니다.",
				" 공격 ",
				unit.attack,
				" · 체력 ",
				unit.hp,
				" · 방어 ",
				unit.defense,
				"% · 빠르기 ",
				unit.speed,
				" · 1명에 ",
				time(1)
			] }) }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Amount, {
				label: unitName(CONTENT, race, unit.id),
				value: count,
				max,
				onChange: setWanted
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
				className: "needs",
				children: [
					CONTENT.resources.filter((r) => unit.cost[r.id]).map((r) => {
						const n = unit.cost[r.id], ok = (held[r.id] ?? 0) >= n * Math.max(1, count);
						return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: ok ? "" : "short",
							children: [
								ok ? "✓" : "✗",
								" ",
								r.name,
								" ",
								num(n * count),
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
									"(1명에 ",
									n,
									", 보유 ",
									num(held[r.id] ?? 0),
									")"
								] })
							]
						}, r.id);
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
						"👥 인구 ",
						num(unit.population * count),
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							"(남은 인구 ",
							num(city.population),
							")"
						] })
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["⏱ ", count ? time(count) : "-"] })
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				className: "primary",
				disabled: !!block,
				onClick: () => game.command({
					type: "train",
					cityId: city.id,
					unitId: unit.id,
					count
				}),
				children: [num(count), "명 훈련하기"]
			}),
			block && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "short",
				role: "status",
				children: block
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				"지금 이 성의 병력은 ",
				num(headcount(city.troops)),
				"명입니다. ",
				building(buildingId).name,
				"의 레벨을 올리면 이곳의 훈련이 빨라집니다."
			] }) })
		]
	});
}
/** 부상병. 처음에는 가진 자원으로 치료할 수 있는 만큼 골라 둔다 */
function Hospital({ state, city, game }) {
	const [picked, setPicked] = import_react.useState(null);
	const tasks = cityTasks(state, city.id, "heal"), beds = cityStats(state, CONTENT, city).beds ?? 0, held = stock(state, city), units = CONTENT.units.filter((u) => city.wounded[u.id]);
	const all = healStep(CONTENT, city.wounded).cost, part = Math.min(1, ...Object.entries(all).map(([id, n]) => (held[id] ?? 0) / n));
	const troops = Object.fromEntries(units.map((u) => [u.id, Math.min(city.wounded[u.id], picked?.[u.id] ?? Math.floor(city.wounded[u.id] * part))]));
	const { cost, time } = healStep(CONTENT, troops), block = healBlock(state, CONTENT, city, troops), count = headcount(troops);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "queue",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
				"부상병 자리 ",
				num(beds - freeBeds(state, CONTENT, city)),
				"/",
				num(beds)
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Tasks, {
				state,
				tasks,
				game
			}),
			!units.length && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				tasks.length ? "기다리는 부상병이 없습니다." : "부상병이 없습니다.",
				" 싸움에서 쓰러진 병사의 ",
				CONTENT.rules.woundShare * 100,
				"%가 자리가 있는 만큼 이곳으로 옵니다."
			] }),
			units.map((u) => /* @__PURE__ */ import_jsx_runtime.jsx(Amount, {
				pic: /* @__PURE__ */ import_jsx_runtime.jsx(Unit, {
					id: u.id,
					race: troopRace(state, city.ownerId)
				}),
				label: unitName(CONTENT, troopRace(state, city.ownerId), u.id),
				value: troops[u.id],
				max: city.wounded[u.id],
				onChange: (n) => setPicked({
					...troops,
					[u.id]: n
				})
			}, u.id)),
			units.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
					className: "needs",
					children: [CONTENT.resources.filter((r) => cost[r.id]).map((r) => {
						const ok = (held[r.id] ?? 0) >= cost[r.id];
						return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: ok ? "" : "short",
							children: [
								ok ? "✓" : "✗",
								" ",
								r.name,
								" ",
								num(cost[r.id]),
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
									"(보유 ",
									num(held[r.id] ?? 0),
									")"
								] })
							]
						}, r.id);
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["⏱ ", count ? duration(taskTime(state, CONTENT, city, "heal", time, "hospital")) : "-"] })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					className: "primary",
					disabled: !!block,
					onClick: () => {
						if (game.command({
							type: "heal",
							cityId: city.id,
							troops
						}).ok) setPicked(null);
					},
					children: [num(count), "명 치료하기"]
				}),
				block && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "short",
					role: "status",
					children: block
				})
			] })
		]
	});
}
// src/ui/Market.tsx
function Market({ state, city, game }) {
	const [give, setGive] = import_react.useState("food"), [take, setTake] = import_react.useState("wood"), [wanted, setWanted] = import_react.useState(0), [message, setMessage] = import_react.useState("");
	const goods = marketGoods(state, CONTENT, city), held = stock(state, city), name = (id) => CONTENT.resources.find((r) => r.id === id).name;
	const max = held[give] ?? 0, amount = Math.min(wanted, max), gain = marketGain(state, CONTENT, give, take, amount), block = exchangeBlock(state, CONTENT, city, give, take, amount);
	const choose = (label, value, set) => /* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: [
		label,
		" ",
		/* @__PURE__ */ import_jsx_runtime.jsx("select", {
			value,
			onChange: (e) => {
				set(e.target.value);
				setMessage("");
			},
			children: goods.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
				value: r.id,
				children: [
					r.icon,
					" ",
					r.name,
					" ",
					num(held[r.id] ?? 0)
				]
			}, r.id))
		})
	] });
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "자원 바꾸기" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			duration(marketLeft(state, CONTENT)),
			" 뒤에 비율이 바뀝니다. 수수료 ",
			CONTENT.rules.marketFee,
			"%를 뺀 비율입니다."
		] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "trade",
			children: [
				choose("줄 자원", give, (id) => {
					if (id === take) setTake(give);
					setGive(id);
					setWanted(0);
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					"aria-hidden": "true",
					children: "→"
				}),
				choose("받을 자원", take, (id) => {
					if (id === give) {
						setGive(take);
						setWanted(0);
					}
					setTake(id);
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("table", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("th", { children: [name(give), " 100을 주면"] }), /* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "받는 양" })] }) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: goods.filter((r) => r.id !== give).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("th", { children: [
			r.icon,
			" ",
			r.name
		] }), /* @__PURE__ */ import_jsx_runtime.jsx("td", {
			className: r.id === take ? "ready" : "",
			children: num(marketRate(state, CONTENT, give, r.id))
		})] }, r.id)) })] }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Amount, {
			label: name(give),
			value: amount,
			max,
			onChange: (n) => {
				setWanted(n);
				setMessage("");
			}
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => {
				const r = game.command({
					type: "exchange",
					cityId: city.id,
					give,
					take,
					amount
				});
				setMessage(r.ok ? `${name(take)} ${num(marketGain(game.state, CONTENT, give, take, amount))}을(를) 받았습니다.` : r.reason);
				if (r.ok) setWanted(0);
			},
			children: [
				name(give),
				" ",
				num(amount),
				" → ",
				name(take),
				" ",
				num(gain)
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			role: "status",
			className: amount && block ? "short" : "",
			children: message || (amount ? block : "")
		})
	] });
}
// src/ui/scatter.ts
/** 조각마다 그리는 폭(px)과 어울리는 자리. 그림은 v-<종족>-<번호>.webp. hill: 마을 뒤쪽의 큰 지형, tall: 나무, mid: 연못이나 들판, low: 바위와 풀, mark: 종족을 나타내는 것 */
var PIECES = [
	{
		n: 1,
		w: 330,
		at: "hill"
	},
	{
		n: 2,
		w: 330,
		at: "hill"
	},
	{
		n: 3,
		w: 170,
		at: "tall"
	},
	{
		n: 4,
		w: 175,
		at: "mid"
	},
	{
		n: 5,
		w: 92,
		at: "low"
	},
	{
		n: 6,
		w: 150,
		at: "mark"
	}
];
/** 노멀 맵 조명: 높이(high)에서 칸마다 표면이 향하는 방향을 구해, (lx, ly) 쪽 위에서 오는 빛을 얼마나 받는지 잰다. 평평한 땅이 0이고 -1(그늘)에서 1(볕)까지다. 가장자리는 반대쪽과 이어진다.
rough: 칸마다의 거칠기(0 매끈함, 1 거침). 있으면 매끈한 곳에서 빛 쪽으로 기운 면이 더 반짝인다 */
function lit(high, w, h, lx, ly, steep, rough) {
	const out = new Float32Array(w * h), lz = Math.sqrt(1 - lx * lx - ly * ly), half = Math.hypot(lx, ly, lz + 1), hz = (lz + 1) / half;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const row = y * w, nx = (high[row + (x + w - 1) % w] - high[row + (x + 1) % w]) * steep, ny = (high[(y + h - 1) % h * w + x] - high[(y + 1) % h * w + x]) * steep;
		const long = Math.hypot(nx, ny, 1), r = rough?.[row + x] ?? 1, sharp = 4 + 60 * (1 - r) ** 2;
		const shine = r < 1 ? (1 - r) * (Math.max(0, (nx * lx + ny * ly + lz + 1) / long / half) ** sharp - hz ** sharp) : 0;
		out[row + x] = Math.max(-1, Math.min(1, ((nx * lx + ny * ly + lz) / long - lz) / (1 - lz) + shine));
	}
	return out;
}
/** 절차적 노이즈로 만든 땅의 굴곡을 왼쪽 위에서 비춘 명암. w x h칸이고 -1(그늘)에서 1(볕)까지다. 화면이 세로로 절반 눕혀져 있어 세로로 두 배 촘촘하다. 같은 도시는 늘 같은 땅이다 */
function relief(seed, w, h) {
	let s = 11;
	for (const c of seed) s = Math.imul(s, 31) + c.charCodeAt(0) | 0;
	const at = (x, y, o) => {
		let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(o + s, 0x4bf19f61);
		n = Math.imul(n ^ n >>> 13, 0x41c64e6d);
		return ((n ^ n >>> 16) >>> 0) / 4294967296;
	};
	const ease = (t) => t * t * (3 - 2 * t), high = new Float32Array(w * h);
	for (let o = 0, wave = 56, part = 1; o < 4; o++, wave /= 2, part *= .5) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const u = x / wave, v = y * 2 / wave, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j);
		high[y * w + x] += part * ((at(i, j, o) * (1 - a) + at(i + 1, j, o) * a) * (1 - b) + (at(i, j + 1, o) * (1 - a) + at(i + 1, j + 1, o) * a) * b);
	}
	const out = lit(high, w, h, -.55, -.55, 9), far = 7;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		let sum = 0;
		for (const [dx, dy] of [
			[far, 0],
			[-7, 0],
			[0, 3],
			[0, -3]
		]) sum += high[Math.max(0, Math.min(h - 1, y + dy)) * w + Math.max(0, Math.min(w - 1, x + dx))];
		out[y * w + x] = Math.max(-1, out[y * w + x] - Math.max(0, sum / 4 - high[y * w + x]) * 2.5);
	}
	return out;
}
var CORNER = 2.3;
/** 조각을 세울 자리(마을 한 변이 side인 좌표). W, H: 거리 1의 화면 크기. 마을을 덮지 않고 서로 겹치지 않는다. 같은 도시는 늘 같은 모습이다. tall: 조각마다 폭에 대한 높이 */
function scatter(seed, side, halfW, halfH, W, H, tall, rooms) {
	let s = 7;
	for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 0x7fffffff;
	const rnd = () => (s = s * 48271 % 0x7fffffff) / 0x7fffffff, out = [];
	const put = (n, x, y, w, room = 0) => {
		const r = w / W * .42, px = (x - y) * W / 2, py = (x + y - side) * H / 2;
		const inside = x > -r && y > -r && x < side + r && y < side + r && Math.min(x, side - x) + Math.min(y, side - y) > CORNER - r;
		if (inside && (n !== 5 && n !== 3 || rooms.boxes.some(([bx, by, bw, bh]) => Math.abs(px - bx) < (w + bw) / 2 + 4 && py + w * .17 > by - bh && py + w * .17 - w * tall(n) < by + 6) || rooms.roads.some(([ax, ay, bx, by]) => {
			const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
			return Math.hypot(x - ax - t * dx, y - ay - t * dy) < r + .7;
		}))) return;
		if (Math.abs(px) > halfW + w / 2 || py < -halfH - 40 || py > halfH + w) return;
		const inner = Math.max(0, Math.abs(px) - w / 2), edge = Math.min((side * W / 2 - inner) / 2, (side - CORNER) * H / 2);
		if (!inside && edge > 0 && py > 0 && py + r * H / 2 - w * tall(n) < edge - 10) return;
		if (out.some((o) => Math.hypot(o.x - x, o.y - y) < (r + o.w / W * .42) * .95 + room)) return;
		out.push({
			n,
			x,
			y,
			w,
			flip: (n === 3 || n === 5) && rnd() < .5
		});
	};
	const any = (at) => {
		const l = PIECES.filter((p) => p.at === at);
		return l[Math.floor(rnd() * l.length)];
	};
	put(1, -1.7, side * .3 - 1.2, 330);
	put(2, side * .3 - .6, -2.1, 330);
	put(6, side + 1.5, side * .55, 150);
	put(6, side * .1, side + 1.5, 150);
	put(4, side + 1.1, side + 1.3, 175);
	const reach = (halfW / (W / 2) + halfH / (H / 2)) / 2 + 2;
	for (let i = 0; i < 1400; i++) {
		const x = side / 2 + (rnd() * 2 - 1) * reach, y = side / 2 + (rnd() * 2 - 1) * reach;
		const gap = Math.max(-x, -y, x - side, y - side), back = x + y < side * .7, roll = rnd();
		const p = any(gap < .9 ? "low" : back && gap > 1.6 && roll < .45 ? "hill" : roll < .62 ? "tall" : roll < .7 ? "mid" : roll < .72 ? "mark" : "low");
		put(p.n, x, y, p.w * (.8 + rnd() * .35), back ? 0 : rnd() * .9);
	}
	for (let i = 0; i < 700; i++) {
		const n = rnd() < .4 ? 3 : 5;
		put(n, rnd() * side, rnd() * side, (n === 3 ? 120 : 70) * (.8 + rnd() * .35), .5 + rnd());
	}
	return out.sort((a, b) => a.x + a.y - b.x - b.y);
}
// src/ui/Scenery.tsx
/** 멀리 있는 것을 덮는 옅은 안개의 색 */
var HAZE = {
	human: "190,214,226",
	elf: "178,212,190",
	darkelf: "74,58,104",
	dwarf: "196,208,220",
	orc: "222,176,140",
	beast: "236,206,150",
	dragon: "170,150,150",
	angel: "244,238,214",
	demon: "110,34,22",
	undead: "132,148,142"
};
/** 밟아 다져진 길과 마당의 색 */
var ROAD = {
	human: "214,190,150",
	elf: "206,206,150",
	darkelf: "150,122,196",
	dwarf: "196,196,200",
	orc: "176,96,62",
	beast: "232,204,140",
	dragon: "150,74,58",
	angel: "255,250,236",
	demon: "168,58,34",
	undead: "156,168,156"
};
/** 종족마다의 하늘: [높은 하늘, 햇빛]. 하늘 사진(HDRI) 대신 색으로 둘러싼 빛을 낸다. 볕은 햇빛색을, 그늘은 하늘색을 받고, 지평선은 안개색(HAZE)이다 */
var SKY = {
	human: [[
		74,
		128,
		190
	], [
		255,
		240,
		205
	]],
	elf: [[
		70,
		140,
		150
	], [
		244,
		250,
		200
	]],
	darkelf: [[
		26,
		16,
		58
	], [
		196,
		160,
		255
	]],
	dwarf: [[
		96,
		122,
		156
	], [
		255,
		236,
		210
	]],
	orc: [[
		150,
		74,
		52
	], [
		255,
		206,
		160
	]],
	beast: [[
		104,
		148,
		190
	], [
		255,
		228,
		170
	]],
	dragon: [[
		58,
		40,
		52
	], [
		255,
		176,
		130
	]],
	angel: [[
		92,
		150,
		220
	], [
		255,
		250,
		225
	]],
	demon: [[
		44,
		10,
		14
	], [
		255,
		140,
		90
	]],
	undead: [[
		52,
		66,
		66
	], [
		214,
		232,
		214
	]]
};
/** 땅의 거칠기. 대리석, 젖은 늪, 화산암과 수정 동굴은 매끈하고 흙과 풀은 거칠다 */
var ROUGH = {
	human: .9,
	elf: .8,
	darkelf: .5,
	dwarf: .65,
	orc: .95,
	beast: .95,
	dragon: .5,
	angel: .4,
	demon: .55,
	undead: .5
};
var cache = /* @__PURE__ */ new Map();
var load$1 = (src) => {
	let p = cache.get(src);
	if (!p) {
		p = new Promise((done) => {
			const i = new Image();
			i.onload = () => done(i);
			i.onerror = () => {
				cache.delete(src);
				done(null);
			};
			i.src = src;
		});
		cache.set(src, p);
	}
	return p;
};
var W$1 = 96, H$1 = 48, side = 20;
/** 건물이 화면에서 차지하는 자리 [가운데, 바닥, 폭, 높이]와 길. 마을 안의 바위와 풀은 여기를 비켜 선다 */
var rooms = (plan) => ({
	boxes: Object.entries(plan.spots).flatMap(([id, l]) => l.map((p) => {
		const s = building(id).size;
		return [
			(p.x - p.y) * W$1 / 4,
			(p.x + p.y + 2 * s - 40) * H$1 / 4,
			s * W$1 / 2,
			s * W$1 / 2
		];
	})),
	roads: plan.roads.map((r) => r.map((n) => n / 2))
});
/** 이어 붙여 빛을 입힌 땅. 계산이 무거워 마지막 종족의 것을 남겨 두고 다시 쓴다 */
var last = null;
function soilOf(race, ground) {
	if (last?.race === race) return last.m;
	const n = ground.naturalWidth, m = document.createElement("canvas");
	m.width = m.height = n * 2;
	const q = m.getContext("2d");
	for (const [x, y] of [
		[1, 1],
		[-1, 1],
		[1, -1],
		[-1, -1]
	]) {
		q.setTransform(x, 0, 0, y, x < 0 ? n * 2 : 0, y < 0 ? n * 2 : 0);
		q.drawImage(ground, 0, 0);
	}
	const skin = q.getImageData(0, 0, n * 2, n * 2), d = skin.data, high = new Float32Array(n * n * 4), rough = new Float32Array(n * n * 4), base = ROUGH[race] ?? .9;
	for (let i = 0; i < high.length; i++) high[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765;
	for (let i = 0; i < high.length; i++) {
		const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], top = Math.max(r, g, b);
		rough[i] = Math.min(1, base * (.7 + (top ? (top - Math.min(r, g, b)) / top : 1)));
	}
	lit(high, n * 2, n * 2, -.7, 0, 5, rough).forEach((s, i) => {
		const f = 1 + s * .22;
		for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k] * f;
	});
	q.putImageData(skin, 0, 0);
	last = {
		race,
		m
	};
	return m;
}
/** width, height: 확대하기 전의 풍경 전체의 크기(px) */
var Scenery = import_react.memo(function Scenery({ race, seed, plan, width, height, zoom }) {
	const ref = import_react.useRef(null);
	const k = Math.min(zoom * Math.min(devicePixelRatio, 2), Math.sqrt(9e6 / (width * height)));
	import_react.useEffect(() => {
		let gone = false;
		Promise.all([load$1(`vg-${race}.jpg`), ...PIECES.map((p) => load$1(`v-${race}-${p.n}.webp`))]).then(([ground, ...art]) => {
			const c = ref.current;
			if (gone || !c) return;
			c.width = Math.round(width * k);
			c.height = Math.round(height * k);
			const g = c.getContext("2d");
			g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2);
			const l = -width / 2, t = -height / 2;
			if (ground) {
				const n = ground.naturalWidth, m = soilOf(race, ground);
				const p = g.createPattern(m, "repeat"), a = 192 / n;
				p.setTransform(new DOMMatrix([
					a,
					a * H$1 / W$1,
					-a,
					a * H$1 / W$1,
					0,
					0
				]));
				g.fillStyle = p;
				g.fillRect(l, t, width, height);
			}
			const [sky, sun] = SKY[race] ?? SKY.human, shade = sky.map((n) => n * .16);
			const rw = Math.ceil(width / 8), rh = Math.ceil(height / 8), soil = document.createElement("canvas");
			soil.width = rw;
			soil.height = rh;
			const sg = soil.getContext("2d"), px = sg.createImageData(rw, rh);
			relief(seed, rw, rh).forEach((n, i) => px.data.set(n > 0 ? [...sun, n * 90] : [...shade, -n * 105], i * 4));
			sg.putImageData(px, 0, 0);
			g.imageSmoothingQuality = "high";
			g.drawImage(soil, l, t, width, height);
			const road = ROAD[race] ?? ROAD.human;
			for (const [x, y, rx, ry] of plan.yards) {
				g.save();
				g.translate((x - y) * W$1 / 4, (x + y - 40) * H$1 / 4);
				g.scale(1, ry / rx);
				const d = g.createRadialGradient(0, 0, rx * .35, 0, 0, rx);
				d.addColorStop(0, `rgba(${road},.3)`);
				d.addColorStop(1, `rgba(${road},0)`);
				g.fillStyle = d;
				g.beginPath();
				g.arc(0, 0, rx, 0, 7);
				g.fill();
				g.restore();
			}
			g.save();
			g.transform(W$1 / 4, H$1 / 4, -24, H$1 / 4, 0, -side * H$1 / 2);
			g.lineCap = g.lineJoin = "round";
			g.strokeStyle = `rgba(${road},.1)`;
			for (const thick of [
				3,
				2.6,
				2.2,
				1.8,
				1.4
			]) for (const wide of [1, .6]) {
				g.lineWidth = thick * wide;
				g.beginPath();
				for (const [x1, y1, x2, y2, w] of plan.roads) if (w === wide) {
					g.moveTo(x1, y1);
					g.lineTo(x2, y2);
				}
				g.stroke();
			}
			g.restore();
			const leafy = (i, flip) => {
				const c = document.createElement("canvas"), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, q = c.getContext("2d"), x = flip ? w * .75 : w * .25;
				q.drawImage(i, 0, 0);
				q.globalCompositeOperation = "source-atop";
				const d = q.createRadialGradient(x, h * .15, 0, x, h * .15, Math.max(w, h) * .75);
				d.addColorStop(0, `rgba(${sun},.34)`);
				d.addColorStop(1, `rgba(${sun},0)`);
				q.fillStyle = d;
				q.fillRect(0, 0, w, h);
				return c;
			};
			const tree = art[2], trees = tree && [leafy(tree, false), leafy(tree, true)];
			const ratio = (n) => {
				const i = art[n - 1];
				return i ? i.naturalHeight / i.naturalWidth : 1;
			};
			for (const o of scatter(seed, side, width / 2, height / 2, W$1, H$1, ratio, rooms(plan))) {
				const i = art[o.n - 1];
				if (!i) continue;
				const x = (o.x - o.y) * W$1 / 2, y = (o.x + o.y - side) * H$1 / 2, h = o.w * ratio(o.n), base = y + o.w * .17;
				g.save();
				g.translate(x + o.w * .14, y + o.w * .05);
				g.scale(1, .42);
				const d = g.createRadialGradient(0, 0, o.w * .2, 0, 0, o.w * .58);
				d.addColorStop(0, "rgba(10,14,10,.55)");
				d.addColorStop(.45, "rgba(10,14,10,.26)");
				d.addColorStop(.75, "rgba(10,14,10,.08)");
				d.addColorStop(1, "rgba(10,14,10,0)");
				g.fillStyle = d;
				g.beginPath();
				g.arc(0, 0, o.w * .58, 0, 7);
				g.fill();
				g.restore();
				g.save();
				g.translate(x, base - h);
				if (o.flip) g.scale(-1, 1);
				g.drawImage(o.n === 3 && trees ? trees[o.flip ? 1 : 0] : i, -o.w / 2, 0, o.w, h);
				g.restore();
			}
			const haze = HAZE[race] ?? HAZE.human, fog = g.createLinearGradient(0, t, 0, t + height * .42);
			fog.addColorStop(0, `rgba(${haze},.72)`);
			fog.addColorStop(1, `rgba(${haze},0)`);
			g.fillStyle = fog;
			g.fillRect(l, t, width, height);
			const top = Math.max(120, height / 2 - side * H$1 / 2 - 90), air = g.createLinearGradient(0, t, 0, t + top);
			air.addColorStop(0, `rgb(${sky})`);
			air.addColorStop(.55, `rgba(${haze},.95)`);
			air.addColorStop(1, `rgba(${haze},0)`);
			g.fillStyle = air;
			g.fillRect(l, t, width, top);
			const ch = Math.ceil(top / 8), cloud = document.createElement("canvas");
			cloud.width = rw;
			cloud.height = ch;
			const cg = cloud.getContext("2d"), cp = cg.createImageData(rw, ch);
			relief(`${seed}sky`, rw, ch).forEach((n, i) => cp.data.set([...sun, Math.max(0, n) * 170 * (1 - i / rw / ch)], i * 4));
			cg.putImageData(cp, 0, 0);
			g.drawImage(cloud, l, t, width, top);
		});
		return () => {
			gone = true;
		};
	}, [
		race,
		seed,
		plan,
		width,
		height,
		k
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
		ref,
		"aria-hidden": "true"
	});
});
/** 공기에 떠다니는 것: [색, 크기(px), 가로로 흐르는 거리, 세로로 흐르는 거리(vh)]. 사람 꽃가루, 엘프 반딧불, 다크엘프 포자, 드워프 눈, 오크와 야수 흙먼지, 용과 악마 불티, 천사 빛 가루, 언데드 재 */
var MOTES = {
	human: [
		"255,246,200",
		4,
		16,
		-8
	],
	elf: [
		"214,255,140",
		6,
		8,
		-14
	],
	darkelf: [
		"190,140,255",
		6,
		5,
		-20
	],
	dwarf: [
		"255,255,255",
		5,
		12,
		36
	],
	orc: [
		"236,176,120",
		5,
		34,
		-4
	],
	beast: [
		"250,220,150",
		4,
		30,
		6
	],
	dragon: [
		"255,140,60",
		5,
		10,
		-36
	],
	angel: [
		"255,244,190",
		6,
		4,
		16
	],
	demon: [
		"255,96,40",
		5,
		8,
		-40
	],
	undead: [
		"196,206,196",
		4,
		14,
		22
	]
};
/** 화면에 덮는 공기: 땅과 건물의 색조를 묶는 색보정, 왼쪽 위에서 드는 빛줄기, 떠다니는 입자. 투명도와 위치만 움직여 아이폰에서도 가볍다 */
var Air = import_react.memo(function Air({ race }) {
	const [color, size, dx, dy] = MOTES[race] ?? MOTES.human, [sky, sun] = SKY[race] ?? SKY.human;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "air",
		"aria-hidden": "true",
		style: {
			"--sun": sun.join(),
			"--shade": sky.map((n) => Math.round(n * .35)).join(),
			"--mote": color,
			"--dx": `${dx}vw`,
			"--dy": `${dy}vh`
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "tone" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "rays" }),
			Array.from({ length: 18 }, (_, i) => {
				const far = .5 + i * 37 % 10 / 10;
				return /* @__PURE__ */ import_jsx_runtime.jsx("i", { style: {
					left: `${i * 61 % 100}%`,
					top: `${i * 47 % 100}%`,
					width: size * far,
					height: size * far,
					animationDuration: `${9 + i * 5 % 8}s`,
					animationDelay: `${-i * 1.7}s`
				} }, i);
			})
		]
	});
});
// src/ui/Village.tsx
var W = 48, H = 24;
/** 도시마다 마을의 좌우가 다르다 */
var mirrored = (id) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 1;
/** focus: 방금 지은 건물의 이름. 그 자리를 화면 가운데로 옮긴다 */
function Village({ state, city, game, focus }) {
	const [open, setOpen] = import_react.useState(null);
	const [zoom, setZoom] = import_react.useState(.8);
	const box = import_react.useRef(null), race = state.factions[city.ownerId].raceId, age = cityAge(state, CONTENT, city).id, tasks = cityTasks(state, city.id, "build");
	const [view, setView] = import_react.useState({
		w: 0,
		h: 0
	});
	const width = Math.ceil(Math.max(2340, view.w / zoom)), height = Math.ceil(Math.max(1600, view.h / zoom));
	import_react.useEffect(() => {
		const b = box.current, o = new ResizeObserver(() => setView({
			w: b.clientWidth,
			h: b.clientHeight
		}));
		o.observe(b);
		return () => o.disconnect();
	}, []);
	const plan = layout(race, mirrored(city.id), (id) => building(id).size), spot = (id, plot) => plan.spots[id][plot];
	const left = (x, y) => (x - y) * W / 2, top = (x, y) => (x + y - 40) * H / 2;
	import_react.useEffect(() => {
		const b = box.current, one = focus ? city.buildings[focus] : void 0, def = building(one?.defId ?? "town"), p = spot(def.id, one?.plot ?? 0), s = def.size / 2;
		b.scrollLeft = b.scrollWidth / 2 + left(p.x + s, p.y + s) * zoom - b.clientWidth / 2;
		b.scrollTop = b.scrollHeight / 2 + top(p.x + s, p.y + s) * zoom - b.clientHeight / 2;
	}, [
		zoom,
		view,
		city.id,
		race,
		focus
	]);
	/** (x, y)에서 시작하는 바닥의 꼭짓점. up만큼 위로 솟은 모양도 만든다 */
	const floor = (x, y, size, up = 0) => {
		const cx = left(x, y), t = top(x, y), w = W / 2 * size, h = H * size;
		return up ? `${cx - w},${t + h / 2} ${cx - w * .6},${t - up} ${cx + w * .6},${t - up} ${cx + w},${t + h / 2} ${cx},${t + h}` : `${cx},${t} ${cx + w},${t + h / 2} ${cx},${t + h} ${cx - w},${t + h / 2}`;
	};
	const press = (label, act) => ({
		role: "button",
		tabIndex: 0,
		"aria-label": label,
		onClick: act,
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				act();
			}
		}
	});
	const picture = (id, s, x, y, className = "") => {
		const w = W * s * .95, h = w * 1.2;
		return /* @__PURE__ */ import_jsx_runtime.jsx("image", {
			className: `art ${className}`,
			href: art(id, race, age),
			x: left(x, y) - w / 2,
			y: top(x, y) + H * s - h - 2,
			width: w,
			height: h,
			preserveAspectRatio: "xMidYMax meet"
		});
	};
	const spots = CONTENT.buildings.flatMap((def) => {
		const free = openPlots(CONTENT, city, def.id), block = free.length ? buildBlock(state, CONTENT, city, def.id) : null;
		const ready = def.levels[0].requires.every((r) => meets(state, CONTENT, city, r));
		const next = def.plots.findIndex((p, i) => p.town > levelOf(city, "town") && !Object.values(city.buildings).some((b) => b.defId === def.id && b.plot === i));
		return def.plots.flatMap((p, plot) => {
			const [id, b] = Object.entries(city.buildings).find(([, b]) => b.defId === def.id && b.plot === plot) ?? [];
			const look = b ? "built" : plot === next || free.includes(plot) && !ready ? "shut" : free.includes(plot) ? block ? "poor" : "can" : null;
			return look ? [{
				key: `${def.id}${plot}`,
				def,
				plot,
				id,
				b,
				look,
				...spot(def.id, plot)
			}] : [];
		});
	}).sort((a, b) => a.x + a.y + a.def.size - (b.x + b.y + b.def.size));
	const touch = (def, plot, id) => {
		if (!id) return setOpen({
			defId: def.id,
			plot
		});
		if (def.id === "shop" && city.buildings[id].level) game.command({
			type: "browse",
			cityId: city.id
		});
		setOpen({ at: id });
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "village",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Air, { race }),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "ground",
					ref: box,
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "around",
						style: {
							width: width * zoom,
							height: height * zoom
						},
						children: [view.w > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Scenery, {
							race,
							seed: city.id,
							plan,
							width,
							height,
							zoom
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
							viewBox: `${-width / 2} ${-height / 2} ${width} ${height}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("defs", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("radialGradient", {
									id: "shade",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
											offset: ".3",
											stopOpacity: ".6"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
											offset: ".6",
											stopOpacity: ".36"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
											offset: ".82",
											stopOpacity: ".12"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
											offset: "1",
											stopOpacity: "0"
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("radialGradient", {
									id: "touch",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: ".72",
										stopOpacity: ".7"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "1",
										stopOpacity: "0"
									})]
								})] }),
								(ROUGH[race] ?? 1) < .6 && spots.map(({ key, def, b, x, y }) => {
									const line = top(x, y) + H * def.size - 5;
									return b && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("g", {
										opacity: .3 - ROUGH[race] * .3,
										transform: `matrix(1 0 0 -.55 0 ${line * 1.55})`,
										children: picture(b.defId, def.size, x, y)
									}, key);
								}),
								spots.map(({ key, def, plot, id, b, look, x, y }) => {
									const s = def.size, cx = left(x, y), cy = top(x, y) + H * s / 2;
									return /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
										b ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("ellipse", {
											className: "shadow",
											fill: "url(#shade)",
											cx: cx + 10 * s,
											cy: cy + 4 * s,
											rx: W * s * .68,
											ry: H * s * .56
										}), /* @__PURE__ */ import_jsx_runtime.jsx("ellipse", {
											className: "shadow",
											fill: "url(#touch)",
											cx,
											cy: cy + H * s * .24,
											rx: W * s * .54,
											ry: H * s * .34
										})] }) : /* @__PURE__ */ import_jsx_runtime.jsx("ellipse", {
											className: `plot ${look}`,
											cx,
											cy,
											rx: W * s * .42,
											ry: H * s * .42
										}),
										b ? picture(b.level ? b.defId : "build", s, x, y) : picture(def.id, s, x, y, "unbuilt"),
										/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
											className: "hit",
											points: floor(x, y, s, 11 * s),
											...press(b ? `${def.name} 레벨 ${b.level}` : `${def.name} ${look === "can" ? "짓기" : look === "shut" ? "조건 부족" : "아직 지을 수 없음"}`, () => touch(def, plot, id))
										})
									] }, key);
								}),
								spots.map(({ key, def, id, b, look, x, y }) => {
									const task = tasks.find((t) => t.at === id), cx = left(x, y), base = top(x, y) + H * def.size;
									if (b) return /* @__PURE__ */ import_jsx_runtime.jsx("text", {
										x: cx,
										y: base - 2,
										className: "label",
										children: task ? task.finishAt === null ? "대기" : duration(task.finishAt - state.tick) : `${upgradeBlock(state, CONTENT, city, id) ? "" : "▲ "}${b.level}`
									}, key);
									return /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
										className: `sign ${look}`,
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx,
												cy: base - H * def.size / 2 - 6,
												r: 15
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("text", {
												x: cx,
												y: base - H * def.size / 2,
												className: "label",
												children: look === "shut" ? "🔒" : "+"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("text", {
												x: cx,
												y: base + 2,
												className: "label name",
												children: def.name
											})
										]
									}, key);
								})
							]
						})]
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "tools",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						"aria-label": "작게 보기",
						disabled: zoom <= .5,
						onClick: () => setZoom((z) => Math.round((z - .2) * 10) / 10),
						children: "−"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						"aria-label": "크게 보기",
						disabled: zoom >= 1.5,
						onClick: () => setZoom((z) => Math.round((z + .2) * 10) / 10),
						children: "+"
					})]
				})
			]
		}),
		open && "defId" in open && (() => {
			const def = building(open.defId), town = def.plots[open.plot].town, shut = town > levelOf(city, "town") && `중앙성 레벨 ${town}에 이 자리가 열립니다`;
			return /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
				title: def.name,
				onClose: () => setOpen(null),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Building, {
					def,
					level: 0,
					block: shut || buildBlock(state, CONTENT, city, def.id),
					state,
					city,
					game,
					cmd: {
						type: "build",
						cityId: city.id,
						buildingId: def.id,
						plot: open.plot
					},
					onDone: () => setOpen(null)
				})
			}, def.id);
		})(),
		open && "at" in open && city.buildings[open.at] && (() => {
			const b = city.buildings[open.at], def = building(b.defId);
			return /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
				title: def.name,
				onClose: () => setOpen(null),
				children: [
					def.id === "tavern" && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Tavern, {
						state,
						city,
						game
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "선술집 키우기" })] }),
					def.id === "market" && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Market, {
						state,
						city,
						game
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "시장 키우기" })] }),
					b.level > 0 && CONTENT.units.some((u) => u.buildingId === def.id) && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Train, {
						state,
						city,
						game,
						buildingId: def.id
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [def.name, " 키우기"] })] }),
					def.id === "shop" && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Shop, {
						state,
						city,
						game
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "상점 키우기" })] }),
					def.id === "hospital" && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Hospital, {
						state,
						city,
						game
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "병원 키우기" })] }),
					def.id === "smithy" && b.level > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smithy, {
						state,
						city,
						game
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "대장간 키우기" })] }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Building, {
						def,
						level: b.level,
						block: upgradeBlock(state, CONTENT, city, open.at),
						state,
						city,
						game,
						cmd: {
							type: "upgrade",
							cityId: city.id,
							at: open.at
						},
						onDone: () => setOpen(null)
					})
				]
			});
		})()
	] });
}
/** 건물 하나의 효과와 다음 레벨. cmd: 짓거나 올리는 명령 */
function Building({ def, level, block, state, city, game, cmd, onDone }) {
	const [error, setError] = import_react.useState("");
	const now = def.levels[level - 1], next = def.levels[level];
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: def.about }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("table", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "효과" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: level ? `Lv.${level}` : "지금" }),
			next && /* @__PURE__ */ import_jsx_runtime.jsxs("th", { children: ["Lv.", level + 1] })
		] }) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: (next ?? now).effects.map((e) => {
			const before = now?.effects.find((x) => x.stat === e.stat)?.value ?? 0;
			return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: statName(e.stat) }),
				/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: statValue(e.stat, before) }),
				next && /* @__PURE__ */ import_jsx_runtime.jsx("td", {
					className: e.value > before ? "ready" : "",
					children: statValue(e.stat, e.value)
				})
			] }, e.stat);
		}) })] }),
		next && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Needs, {
			state,
			city,
			step: next,
			kind: "build"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => {
				const r = game.command(cmd);
				if (r.ok) onDone?.();
				else setError(r.reason);
			},
			children: level ? `Lv.${level + 1}로 올리기` : "짓기"
		})] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error || block
		})
	] });
}
// src/ui/City.tsx
var TABS = [
	[
		"money",
		"💰",
		"재정"
	],
	[
		"build",
		"🔨",
		"건설"
	],
	[
		"heroes",
		"🛡️",
		"영웅"
	],
	[
		"troops",
		"⚔️",
		"병력"
	],
	[
		"study",
		"📜",
		"연구"
	]
];
function City({ state, city, game }) {
	const [tab, setTab] = import_react.useState(null);
	const [focus, setFocus] = import_react.useState(null);
	const page = (title, low, children) => /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: `page${low ? " low" : ""}`,
		"aria-label": title,
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "title",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: title }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				"aria-label": `${title} 닫기`,
				onClick: () => setTab(null),
				children: "✕"
			})]
		}), children]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx(Village, {
			state,
			city,
			game,
			focus
		}),
		tab === "money" && page("재정", true, /* @__PURE__ */ import_jsx_runtime.jsx(Money, {
			state,
			city
		})),
		tab === "build" && page("건설", true, /* @__PURE__ */ import_jsx_runtime.jsx(Build, {
			state,
			city,
			game,
			onBuilt: () => {
				setTab(null);
				setFocus(Object.keys(city.buildings).at(-1));
			}
		})),
		tab === "heroes" && page("영웅", false, /* @__PURE__ */ import_jsx_runtime.jsx(Roster, {
			state,
			city,
			game
		})),
		tab === "troops" && page("병력", false, /* @__PURE__ */ import_jsx_runtime.jsx(Army, {
			state,
			city,
			game
		})),
		tab === "study" && page("연구", false, /* @__PURE__ */ import_jsx_runtime.jsx(Progress, {
			state,
			city,
			game
		})),
		/* @__PURE__ */ import_jsx_runtime.jsx("nav", { children: TABS.map(([id, icon, name]) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			"aria-current": tab === id,
			onClick: () => setTab(tab === id ? null : id),
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					"aria-hidden": "true",
					children: icon
				}),
				name,
				id === "study" && canAdvance(state, city) && /* @__PURE__ */ import_jsx_runtime.jsx("i", { "aria-label": "시대 발전 가능" })
			]
		}, id)) })
	] });
}
/** 자원마다 창고 최대량, 가진 양, 시간당 수급량. 막대의 전체 길이가 최대량이다 */
function Money({ state, city }) {
	const stats = cityStats(state, CONTENT, city), cap = stats.store ?? 0, all = stock(state, city), many = Object.values(state.cities).filter((c) => c.ownerId === city.ownerId).length > 1;
	const cost = upkeep(state, CONTENT, city), people = city.population, room = stats.popCap ?? 0;
	const fields = (id) => citySites(state, city.id).filter((x) => siteKind(state, CONTENT, x.id).resourceId === id);
	const row = (id, icon, name, have, max, rate, note = "") => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
			icon,
			" ",
			name
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(have) }), max !== null && /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [" / ", num(max)] })] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "ready",
			children: rate
		}),
		max !== null ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `bar${have >= max ? " full" : ""}`,
			role: "img",
			"aria-label": `최대량의 ${Math.floor(have / Math.max(1, max) * 100)}%`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("i", { style: { width: `${Math.min(100, have / Math.max(1, max) * 100)}%` } }), /* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [Math.floor(have / Math.max(1, max) * 100), "%"] })]
		}) : /* @__PURE__ */ import_jsx_runtime.jsx("small", {
			className: "wide",
			children: "보관 한도 없음"
		}),
		note && /* @__PURE__ */ import_jsx_runtime.jsx("small", {
			className: "wide",
			children: note
		})
	] }, id);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
		className: "money",
		children: [CONTENT.resources.filter((r) => meets(state, CONTENT, city, {
			type: "age",
			id: r.ageId
		}) || (all[r.id] ?? 0) > 0).map((r) => row(r.id, r.icon, r.name, city.resources[r.id] ?? 0, r.unlimited ? null : cap, r.id === "ore" ? `약 ${(stats["find:ore"] ?? 0).toFixed(1)}/시간` : `+${num(stats[`produce:${r.id}`] ?? 0)}/시간`, [
			many && `모든 성을 합쳐 ${num(all[r.id] ?? 0)}`,
			fields(r.id).length > 0 && `월드맵의 ${siteKind(state, CONTENT, fields(r.id)[0].id).name} ${fields(r.id).length}곳에서 캐는 양 포함`,
			r.id === "gold" && cost > 0 && `유지비로 생산 -${cost}%(성이 많고 첫 성에서 멀수록 늘고, 가진 금화는 줄지 않음)`
		].filter(Boolean).join(" · "))), row("people", "👥", "인구", people, room, `+${num(people >= room ? 0 : stats.popGrow ?? 0)}/시간`)]
	});
}
/** 지을 수 있는 건물. 회색: 레벨이나 시대 같은 조건이 부족함, 붉은색: 자원만 부족함, 제 색: 지을 수 있음 */
function Build({ state, city, game, onBuilt }) {
	const [open, setOpen] = import_react.useState(null);
	const race = state.factions[city.ownerId].raceId, tasks = cityTasks(state, city.id, "build"), full = tasks.length >= city.slots.build, held = stock(state, city);
	const list = CONTENT.buildings.filter((d) => d.plots.length > 1 || !Object.values(city.buildings).some((b) => b.defId === d.id));
	const look = (d) => !buildBlock(state, CONTENT, city, d.id) ? "can" : full || !openPlots(CONTENT, city, d.id).length || d.levels[0].requires.some((r) => !meets(state, CONTENT, city, r)) ? "no" : "poor";
	const def = CONTENT.buildings.find((b) => b.id === open);
	const cmd = (id) => ({
		type: "build",
		cityId: city.id,
		buildingId: id,
		plot: openPlots(CONTENT, city, id)[0] ?? 0
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "queue",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Slots, {
				state,
				city,
				game,
				kind: "build",
				used: tasks.length
			}), /* @__PURE__ */ import_jsx_runtime.jsx(Tasks, {
				state,
				tasks,
				game
			})]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "shelf",
			children: list.map((d) => {
				const s = look(d), cost = d.levels[0].cost;
				return /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					className: s,
					onClick: () => s === "can" && game.command(cmd(d.id)).ok ? onBuilt() : setOpen(d.id),
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: art(d.id, race, cityAge(state, CONTENT, city).id) }),
						/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: d.name }),
						/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: CONTENT.resources.filter((r) => cost[r.id]).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: (held[r.id] ?? 0) < cost[r.id] ? "short" : "",
							children: [r.icon, short(cost[r.id])]
						}, r.id)) }),
						/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: s === "can" ? "지을 수 있음" : s === "poor" ? "자원 부족" : full ? "건설 칸이 참" : openPlots(CONTENT, city, d.id).length ? "조건 부족" : "빈자리 없음" })
					]
				}) }, d.id);
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "누르면 마을의 정해진 자리에 바로 짓습니다. 마을에서 빈자리를 눌러 지어도 됩니다. 석재와 더 많은 목재는 월드맵의 광산과 숲을 차지해 얻습니다." }) }),
		def && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: def.name,
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Building, {
				def,
				level: 0,
				block: buildBlock(state, CONTENT, city, def.id),
				state,
				city,
				game,
				cmd: cmd(def.id),
				onDone: onBuilt
			})
		}, def.id)
	] });
}
/** 이 성의 병력과, 훈련소마다의 훈련 */
function Army({ state, city, game }) {
	const ready = CONTENT.buildings.filter((b) => CONTENT.units.some((u) => u.buildingId === b.id)).filter((b) => levelOf(city, b.id));
	const out = Object.values(state.armies).filter((a) => a.ownerId === city.ownerId && a.homeId === city.id);
	const [camp, setCamp] = import_react.useState(ready[0]?.id), now = ready.find((b) => b.id === camp) ?? ready[0];
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx(Wall, {
			state,
			id: city.id
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "성의 병력" }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Troops, {
			troops: city.troops,
			race: troopRace(state, city.ownerId)
		}),
		out.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
			state.heroes[a.heroId].name,
			"의 부대 ",
			/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: a.camped ? "들판에서 대기 중" : a.toId === a.homeId ? "돌아오는 중" : "파견 중" })
		] }), /* @__PURE__ */ import_jsx_runtime.jsx(Troops, {
			troops: a.troops,
			race: troopRace(state, city.ownerId)
		})] }, a.id)),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "병원" }),
		levelOf(city, "hospital") ? /* @__PURE__ */ import_jsx_runtime.jsx(Hospital, {
			state,
			city,
			game
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"건설 탭에서 병원을 지으면 쓰러진 병사의 ",
			CONTENT.rules.woundShare * 100,
			"%를 살려 치료할 수 있습니다."
		] }),
		ready.length > 1 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "pick",
			role: "group",
			"aria-label": "훈련소",
			children: ready.map((b) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				"aria-pressed": b === now,
				onClick: () => setCamp(b.id),
				children: b.name
			}, b.id))
		}),
		now ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: now.name }), /* @__PURE__ */ import_jsx_runtime.jsx(Train, {
			state,
			city,
			game,
			buildingId: now.id
		}, now.id)] }) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "건설 탭에서 보병 훈련소를 지으면 병력을 훈련할 수 있습니다." })
	] });
}
// src/ui/Diplomacy.tsx
var R = CONTENT.rules;
var raceOf = (def) => CONTENT.races.find((r) => r.id === def.raceId);
var WHY = {
	trade: "무역",
	plea: "부탁을 들어줌",
	late: "맡은 부탁을 못 해냄",
	refuse: "부탁을 거절함",
	attack: "성을 공격함",
	jilt: "동맹 제안이 거절됨",
	break: "동맹을 깸",
	captive: "포로를 돌려주지 않음",
	fade: "시간이 지나 식음",
	vassal: "속국이 됨",
	event: "돌발 사건에서 도움"
};
/** 다른 성: 친해져 동맹을 맺거나 공격한다 */
function Realm({ state, def, game, onGo }) {
	const [message, setMessage] = import_react.useState("");
	const [name, setName] = import_react.useState(placeName(state, CONTENT, def.id));
	const race = raceOf(def), r = realmState(state, def.id), wait = r.giftAt - state.tick, { lords } = state.world, lord = lords[def.id], held = Object.keys(lords).filter((id) => lords[id] === def.id), friends = bloc(state, def.id);
	const home = Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), block = proposeBlock(state, CONTENT, def.id);
	const [give, setGive] = import_react.useState("food"), [take, setTake] = import_react.useState("gold");
	const goods = tradeGoods(state, CONTENT, home, def), tradable = CONTENT.resources.filter((x) => goods[x.id]), stuck = tradeBlock(state, CONTENT, home, def, give, take);
	const choose = (label, value, set) => /* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: [
		label,
		" ",
		/* @__PURE__ */ import_jsx_runtime.jsx("select", {
			value,
			onChange: (e) => set(e.target.value),
			children: tradable.map((x) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
				value: x.id,
				children: [
					x.icon,
					" ",
					x.name,
					" ",
					num(goods[x.id])
				]
			}, x.id))
		})
	] });
	const { shield } = siege(state, CONTENT, def.id);
	const run = (cmd, done) => {
		const x = game.command(cmd);
		setMessage(x.ok ? done() : x.reason);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "realm",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: castleArt(state, def.id) }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: race.name }),
				" Lv.",
				realmLevel(state, def),
				" · ",
				ageName(realmAge(CONTENT, realmLevel(state, def))),
				r.vassal ? /* @__PURE__ */ import_jsx_runtime.jsx("b", {
					className: "can",
					children: " 내 속국"
				}) : r.ally && /* @__PURE__ */ import_jsx_runtime.jsxs("b", {
					className: "can",
					children: [" ", state.league ? `${state.league.name} 연합` : "동맹"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					race.about,
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					effectText(race.effects),
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					sunText(race.id)
				] })
			] })]
		}),
		lord && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [placeName(state, CONTENT, lord), "에 점령되어 있습니다."] }),
		held.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["차지한 성: ", held.map((id) => placeName(state, CONTENT, id)).join(", ")] }),
		friends.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			friends.length + 1 >= R.leagueMin ? "연합" : "동맹",
			": ",
			friends.map((id) => placeName(state, CONTENT, id)).join(", ")
		] }),
		!seen(state, CONTENT, def.id) ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "수비군: 정찰해야 알 수 있습니다." }), /* @__PURE__ */ import_jsx_runtime.jsx(Scout, {
			state,
			def,
			game
		})] }) : /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			state.scouts[def.id] && !friendly(state, def.id) && /* @__PURE__ */ import_jsx_runtime.jsxs("small", {
				className: "can",
				children: [
					"🔭 정찰병이 ",
					duration(state.scouts[def.id].until - state.tick),
					" 더 지켜봅니다.",
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {})
				]
			}),
			"수비군: 영웅 ",
			realmHeroes(realmLevel(state, def)),
			"명, 병력 ",
			troopText(realmTroops(state, CONTENT, def), def.raceId),
			r.hurt && r.hurt.until > state.tick && /* @__PURE__ */ import_jsx_runtime.jsxs("small", {
				className: "ready",
				children: [
					" · 지난 싸움으로 줄었습니다. ",
					duration(r.hurt.until - state.tick),
					" 뒤까지 조금씩 회복합니다."
				]
			})
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Wall, {
			state,
			id: def.id
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "외교" }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "amount",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "친밀도" }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [r.favor, "/100"] }),
				/* @__PURE__ */ import_jsx_runtime.jsx("progress", {
					max: 100,
					value: r.favor,
					"aria-label": "친밀도"
				})
			]
		}),
		r.why.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "why",
			"aria-label": "친밀도가 바뀐 까닭",
			children: r.why.map((x, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: WHY[x.kind] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("b", {
					className: x.by > 0 ? "ready" : "short",
					children: [x.by > 0 ? "+" : "", x.by]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [duration(state.tick - x.tick), " 전"] })
			] }, i))
		}),
		r.vassal && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"한 시간마다 ",
			/* @__PURE__ */ import_jsx_runtime.jsx("b", {
				className: "ready",
				children: amountText(tribute(state, CONTENT, [def.id]))
			}),
			" 바칩니다."
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "trade",
			children: [
				choose("줄 자원", give, (id) => {
					if (id === take) setTake(give);
					setGive(id);
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					"aria-hidden": "true",
					children: "⇄"
				}),
				choose("받을 자원", take, (id) => {
					if (id === give) setGive(take);
					setTake(id);
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			disabled: !!stuck,
			onClick: () => run({
				type: "trade",
				cityId: home.id,
				realmId: def.id,
				give,
				take
			}, () => `무역했습니다. 지금 친밀도는 ${game.state.realms[def.id].favor}입니다.`),
			children: [
				"무역하기 (친밀도 +",
				R.tradeFavor,
				")",
				wait > 0 ? ` · ${duration(wait)} 뒤` : stuck ? ` · ${stuck}` : ""
			]
		}),
		r.vassal ? /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
			label: "독립시키기",
			text: "더는 자원을 바치거나 병력을 보태지 않습니다. 친밀도는 그대로입니다. 독립시킬까요?",
			yes: "독립시키기",
			no: "그만두기",
			onYes: () => run({
				type: "breakPact",
				realmId: def.id
			}, () => "독립시켰습니다.")
		}) : r.ally ? /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
			label: "동맹 깨기",
			text: "친밀도가 0이 됩니다. 동맹을 깰까요?",
			yes: "깨기",
			no: "그만두기",
			onYes: () => run({
				type: "breakPact",
				realmId: def.id
			}, () => "동맹을 깼습니다.")
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => run({
				type: "propose",
				realmId: def.id
			}, () => game.state.realms[def.id].ally ? "제안을 받아들였습니다. 이제 동맹입니다." : `제안을 거절했습니다. 친밀도가 ${R.refuseFavor} 내려갔습니다.`),
			children: ["동맹 제안하기 · ", block ?? `받아들일 확률 ${r.favor}%`]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			role: "status",
			children: message
		}),
		!r.vassal && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"무역은 값이 같은 자원을 서로 바꾸는 것이라 손해가 없습니다. 동맹끼리는 공격할 수 없습니다. 친밀도가 ",
			R.offerFavor,
			"이 되면 상대가 먼저 제안하기도 합니다. 제안을 거절하면 친밀도가 ",
			R.refuseFavor,
			" 내려갑니다. 동맹의 친밀도는 ",
			duration(R.fadeSeconds),
			"마다 1씩 식고, ",
			R.breakFavor,
			"보다 낮으면 상대가 동맹을 깰 수 있습니다."
		] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "공격" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"이길 때마다 내구도가 ",
			R.wallHit,
			" 깎이고 자원의 ",
			R.raidLoss,
			"%를 빼앗습니다. 내구도가 0이 되면 함락됩니다. 내구도는 한 시간에 ",
			R.wallHeal,
			"씩 회복합니다. 성을 친 부대는 바로 돌아오고, 빼앗은 자원은 그 부대가 닿을 때 성에 들어갑니다."
		] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			disabled: friendly(state, def.id) || shield > 0,
			onClick: onGo,
			children: r.vassal ? "속국은 공격할 수 없습니다" : r.ally ? "동맹은 공격할 수 없습니다" : shield ? "보호막이 있습니다" : "이곳으로 출정"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: (e) => {
				e.preventDefault();
				run({
					type: "nameRealm",
					realmId: def.id,
					name
				}, () => "이름을 바꿨습니다.");
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("label", {
					htmlFor: "realm-name",
					children: "성 이름"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					id: "realm-name",
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", { children: "바꾸기" })
			]
		})
	] });
}
/** 정찰병을 보내는 단추. 이미 보냈으면 남은 시간 */
function Scout({ state, def, game }) {
	const { cost, time } = scoutStep(state, CONTENT, def), block = scoutBlock(state, CONTENT, def), sent = state.scouts[def.id];
	if (sent) return /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: ["🔭 ", sent.at > state.tick ? `정찰병이 ${duration(sent.at - state.tick)} 뒤에 닿습니다` : "정찰병이 지켜보고 있습니다"] });
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		disabled: !!block,
		onClick: () => {
			game.command({
				type: "scout",
				realmId: def.id
			});
		},
		children: [
			"🔭 정찰 · 금화 ",
			num(cost.gold),
			" · ",
			duration(time)
		]
	}), block && /* @__PURE__ */ import_jsx_runtime.jsx("small", {
		className: "short",
		children: block
	})] });
}
/** 연합 창설과 연합장이 받는 몫 */
function League({ state, game }) {
	const { league } = state, mine = Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId), block = leagueBlock(state, CONTENT);
	const [editing, setEditing] = import_react.useState(false);
	const [name, setName] = import_react.useState(league?.name ?? "");
	const [cityId, setCityId] = import_react.useState(league?.cityId ?? mine[0].id);
	const [error, setError] = import_react.useState("");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "queue",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("h2", { children: [
				league ? `${league.name} 연합` : "동맹과 연합",
				" ",
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"동맹 ",
					allied(state).length,
					"/",
					R.allyMax,
					"곳"
				] })
			] }),
			league ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"연합장: ",
				state.cities[league.cityId].name,
				" · 연합한 성 ",
				allied(state).length,
				"곳"
			] }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["한 시간마다 받는 몫: ", /* @__PURE__ */ import_jsx_runtime.jsx("b", {
				className: "ready",
				children: amountText(leagueIncome(state, CONTENT))
			})] })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"동맹이 ",
				R.leagueMin,
				"곳 이상이면 연합을 창설할 수 있습니다. 연합장이 된 성은 연합한 성들이 버는 자원의 ",
				R.leagueShare,
				"%를 한 시간마다 더 받습니다."
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				league && "동맹을 맺은 성은 모두 연합에 들어옵니다. ",
				"몫은 내 성들의 창고를 모두 합친 한도까지만 받고, 금화는 한도가 없습니다. 연합의 센 성 ",
				R.leagueAidMax,
				"곳은 보스를 사냥할 때 병력을 보태 줍니다."
			] }) }),
			vassals(state).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"속국 ",
				vassals(state).length,
				"곳이 한 시간마다 바치는 자원: ",
				/* @__PURE__ */ import_jsx_runtime.jsx("b", {
					className: "ready",
					children: amountText(tribute(state, CONTENT))
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				"성을 함락하면 직접 다스리는 대신 속국으로 삼을 수 있습니다. 속국은 버는 자원의 ",
				R.vassalShare,
				"%를 바치고, 센 속국 ",
				R.vassalAidMax,
				"곳은 연합공격 때 병력을 보탭니다."
			] }) }),
			!editing ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: league || block ? "" : "primary",
				disabled: !!block,
				onClick: () => setEditing(true),
				children: league ? "이름과 연합장 바꾸기" : `연합 창설하기${block ? ` · ${block}` : ""}`
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					const r = game.command({
						type: "league",
						cityId,
						name
					});
					setError(r.ok ? "" : r.reason);
					if (r.ok) setEditing(false);
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						htmlFor: "league-name",
						children: "연합 이름"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						id: "league-name",
						value: name,
						onChange: (e) => setName(e.target.value)
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						htmlFor: "league-city",
						children: "연합장이 될 성"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("select", {
						id: "league-city",
						value: cityId,
						onChange: (e) => setCityId(e.target.value),
						children: mine.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: c.id,
							children: c.name
						}, c.id))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						children: league ? "바꾸기" : "창설하기"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "short",
						role: "status",
						children: error
					})
				]
			})
		]
	});
}
/** 상대가 먼저 건넨 말. 어느 화면에서든 창으로 뜬다. 닫으면 다음에 앱을 열 때 다시 묻는다 */
function Word({ state, game }) {
	const [later, setLater] = import_react.useState([]);
	const [error, setError] = import_react.useState("");
	const id = allWords(state).find((id) => !later.includes(id));
	if (!id) return /* @__PURE__ */ import_jsx_runtime.jsx(Pleading, {
		state,
		game
	});
	const def = realm(state, CONTENT, id), r = state.realms[id], name = placeName(state, CONTENT, id), offer = r.word === "offer";
	const answer = (accept) => {
		const x = game.command({
			type: "answer",
			realmId: id,
			accept
		});
		setError(x.ok ? "" : x.reason);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
		title: offer ? "동맹 제안" : "동맹이 깨졌습니다",
		onClose: () => {
			setError("");
			if (offer) setLater((l) => [...l, id]);
			else answer(true);
		},
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "realm",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: castleArt(state, def.id) }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: name }),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					raceOf(def).name,
					" · Lv.",
					realmLevel(state, def),
					" · 친밀도 ",
					r.favor
				] })
			] })]
		}), offer ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				name,
				"에서 동맹을 맺자고 합니다. 거절하면 친밀도가 ",
				R.refuseFavor,
				" 내려갑니다."
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "row2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "primary",
					onClick: () => answer(true),
					children: "승인하기"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "danger",
					onClick: () => answer(false),
					children: "거절하기"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "short",
				role: "status",
				children: error
			})
		] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [name, "과(와) 친밀도가 낮아져 상대가 동맹을 깼습니다. 다시 친해지면 동맹을 맺을 수 있습니다."] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			onClick: () => answer(true),
			children: "확인"
		})] })]
	}, id + r.word);
}
/** 다른 성이 먼저 보낸 요청과 그 결과. 포로를 돌려 달라는 말은 사로잡은 영웅 창에 함께 나온다 */
function Pleading({ state, game }) {
	const [later, setLater] = import_react.useState([]);
	const [error, setError] = import_react.useState("");
	const p = Object.values(state.pleas).find((p) => p.kind !== "ransom" && p.state !== "taken" && !later.includes(p.id)), def = p && realm(state, CONTENT, p.realmId);
	if (!p || !def) return /* @__PURE__ */ import_jsx_runtime.jsx(Happening, {
		state,
		game
	});
	const asked = p.state === "asked", answer = (accept) => {
		const x = game.command({
			type: "plea",
			pleaId: p.id,
			accept
		});
		setError(x.ok ? "" : x.reason);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
		title: asked ? PLEA[p.kind].title : p.state === "done" ? "부탁을 들어주었습니다" : "부탁을 들어주지 못했습니다",
		onClose: () => {
			setError("");
			if (asked) setLater((l) => [...l, p.id]);
			else answer(true);
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "realm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: castleArt(state, def.id) }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: placeName(state, CONTENT, p.realmId) }),
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						raceOf(def).name,
						" · Lv.",
						realmLevel(state, def),
						" · 친밀도 ",
						realmState(state, p.realmId).favor
					] })
				] })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"“",
				asked ? pleaText(state, p) : p.state === "done" ? "고맙습니다. 이 은혜는 잊지 않겠습니다." : "끝내 소식이 없으시더군요. 실망했습니다.",
				"”"
			] }),
			asked ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"들어주면 친밀도 +",
					R.pleaFavor[p.kind],
					", 거절하면 -",
					R.pleaRefuse,
					".",
					(p.kind === "hunt" || p.kind === "avenge") && ` 맡고 ${duration(R.pleaSeconds[p.kind])} 안에 해내지 못하면 -${R.pleaFail}.`,
					p.kind === "avenge" && " 공격한 성과의 친밀도는 0이 됩니다.",
					" 답을 ",
					duration(p.until - state.tick),
					" 동안 기다립니다."
				] }) }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "row2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						onClick: () => answer(true),
						children: PLEA[p.kind].yes
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "danger",
						onClick: () => answer(false),
						children: "거절하기"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "short",
					role: "status",
					children: error
				})
			] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["친밀도 ", p.state === "done" ? `+${R.pleaFavor[p.kind]}` : `-${R.pleaFail}`] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => answer(true),
				children: "확인"
			})] })
		]
	}, p.id + p.state);
}
var PLEA = {
	trade: {
		title: "무역 요청",
		yes: "바꾸기"
	},
	hunt: {
		title: "사냥 부탁",
		yes: "맡기"
	},
	avenge: {
		title: "도움 요청",
		yes: "맡기"
	},
	ransom: {
		title: "포로 반환 요청",
		yes: "돌려보내기"
	}
};
function pleaText(state, p) {
	const goods = p.kind === "trade" ? tradeGoods(state, CONTENT, Object.values(state.cities).find((c) => c.ownerId === state.playerFactionId), realm(state, CONTENT, p.realmId)) : {}, thing = (id) => `${CONTENT.resources.find((r) => r.id === id).name} ${num(goods[id] ?? 0)}`;
	return p.kind === "trade" ? `${thing(p.take)}만큼 드릴 테니, ${thing(p.targetId)}만큼 보내 주십시오.` : p.kind === "hunt" ? `가까운 곳에 ${placeName(state, CONTENT, p.targetId)} Lv.${monster(state, CONTENT, p.targetId).level} 무리가 나타나 백성들이 떨고 있습니다. 잡아 주십시오.` : p.kind === "avenge" ? josa(`우리를 위협하는 ${placeName(state, CONTENT, p.targetId)}을(를) 한 번 이겨 혼내 주십시오.`) : "붙잡힌 우리 영웅을 돌려보내 주십시오.";
}
var allWords = (state) => Object.keys(state.realms).filter((id) => state.realms[id].word && realm(state, CONTENT, id));
// src/ui/Scene.tsx
/** 종족의 키(m): 남, 여 */
var TALL = {
	human: [1.8, 1.7],
	elf: [1.88, 1.76],
	darkelf: [1.82, 1.74],
	dwarf: [1.4, 1.32],
	orc: [2.15, 1.98],
	beast: [2.05, 1.8],
	dragon: [2.2, 2],
	angel: [1.95, 1.84],
	demon: [2.05, 1.88],
	undead: [1.88, 1.76]
};
/** 몬스터가 서 있을 때의 높이(m) */
var BIG = {
	slime: 1.3,
	wolf: 1.4,
	boar: 1.5,
	goblin: 1.3,
	spider: 1.9,
	skeleton: 1.8,
	troll: 3.2,
	golem: 3.8,
	salamander: 1.6,
	minotaur: 3,
	boss1: 2.2,
	boss2: 3.2,
	boss3: 4.2,
	boss4: 5,
	boss5: 3.2,
	boss6: 5.2,
	boss7: 2.8,
	boss8: 6.5,
	boss9: 7.5,
	boss10: 9
};
/** 동작 그림: 칸의 크기와, 서 있는 몸이 칸에서 차지하는 높이. 칸의 순서는 hero: 자세 달리기 달리기 치켜듦 내려침 외침 맞음 무릎, beast: 자세 공격 쓰러짐 */
var HERO = {
	w: 540,
	h: 440,
	cols: 4
}, BEAST = {
	w: 560,
	h: 420,
	cols: 3
};
var HEAD = {
	"human-m": .84,
	"human-f": .87,
	"orc-m": .935,
	"orc-f": .957,
	"elf-m": .89,
	"elf-f": .83,
	"darkelf-m": .85,
	"darkelf-f": .9,
	"dwarf-m": .98,
	"dwarf-f": .89,
	"beast-m": .91,
	"beast-f": .855,
	"dragon-m": .76,
	"dragon-f": .985,
	"angel-m": .936,
	"angel-f": .9,
	"demon-m": .92,
	"demon-f": .98,
	"undead-m": .93,
	"undead-f": .93
};
var ARROW = "#e9d9b0", SHOT = {
	bow: ARROW,
	crossbow: ARROW,
	mage: "#7fc4ff",
	warlock: "#c57bff"
};
var LAST = 7.2, CLASH = 1.9, FINISH = 5.6;
var load = (src) => new Promise((done) => {
	const i = new Image();
	i.onload = () => done(i);
	i.onerror = () => done(i);
	i.src = src;
});
var ease = (p) => {
	p = Math.max(0, Math.min(1, p));
	return p * p * (3 - 2 * p);
};
/** 이 전투에 나오는 영웅과 몬스터. 병사는 그리지 않는다 */
async function cast(state, r) {
	const prey = monster(state, CONTENT, Object.keys(r.enemy)[0] ?? ""), list = [];
	const add = (src, a) => {
		const seed = list.length * .37;
		list.push(load(src).then((img) => ({
			...a,
			img,
			seed
		})));
	};
	const hero = (h, side, i, n, falls) => {
		const key = `${h.raceId}-${h.sex}`, tall = TALL[h.raceId]?.[h.sex === "m" ? 0 : 1] ?? 1.8;
		add(`a-${key}.webp`, {
			cell: HERO,
			kind: "hero",
			side,
			x: (n > 1 ? .9 + i % 4 * .6 + (i > 3 ? .3 : 0) : .85) + (prey?.boss ? (BIG[prey.art.slice(2)] ?? 2) * .2 : 0),
			depth: n > 1 ? i * .37 % 1 * .6 : .1,
			size: 1 / (HEAD[key] ?? .86),
			tall,
			falls,
			shot: SHOT[h.classId] ?? null,
			name: h.name
		});
	};
	const guard = (raceId) => ({
		name: "",
		raceId,
		sex: "m",
		classId: "sword",
		level: 1
	}), ours = r.heroes.length ? r.heroes : [guard(state.factions[r.ownerId].raceId)];
	ours.forEach((h, i) => hero(h, 0, i, ours.length, r.won ? 1e400 : 5.949999999999999 + i * .08));
	if (prey) {
		const n = Math.min(5, prey.count), key = prey.art.slice(2);
		for (let i = 0; i < n; i++) add(`a-${prey.art}.webp`, {
			cell: BEAST,
			kind: "beast",
			side: 1,
			x: prey.boss ? .5 + (BIG[key] ?? 2) * .2 : .9 + i % 3 * .7,
			depth: n > 1 ? .1 + i * .43 % 1 * .8 : .2,
			size: 1.15,
			tall: BIG[key] ?? 2,
			falls: r.won ? prey.count > 1 && i ? CLASH + i * .8 : 5.949999999999999 : 1e400,
			shot: null,
			name: i ? "" : prey.name
		});
	} else hero(r.rival ?? guard("human"), 1, 0, 1, r.won ? 5.949999999999999 : 1e400);
	return Promise.all(list);
}
/** 전장의 배경: 성은 그 종족의 성문 앞, 나머지는 그곳의 땅 */
function backdrop(state, r) {
	const city = state.cities[r.placeId], other = realm(state, CONTENT, r.placeId);
	const race = r.rival && !r.defend && r.title === r.rival.name ? null : r.defend ? state.factions[city?.ownerId ?? ""]?.raceId : r.rival?.raceId ?? other?.raceId;
	return race ? `bg-siege-${race}.jpg` : `bg-${landAt(state, r.placeId)}.jpg`;
}
function Scene({ state, r, onClose }) {
	const box = import_react.useRef(null);
	import_react.useEffect(() => {
		const d = box.current;
		if (!d.open) d.showModal();
	}, []);
	const canvas = import_react.useRef(null), clock = import_react.useRef({
		from: 0,
		skip: false
	});
	const [over, setOver] = import_react.useState(false);
	const [now] = import_react.useState(() => state);
	const prey = monster(now, CONTENT, Object.keys(r.enemy)[0] ?? "");
	import_react.useEffect(() => {
		let alive = true, frame = 0;
		const c = canvas.current, g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		clock.current = {
			from: 0,
			skip: still
		};
		Promise.all([load(backdrop(now, r)), cast(now, r)]).then(([ground, actors]) => {
			if (!alive) return;
			const draw = (at) => {
				if (!alive) return;
				const k = clock.current;
				k.from ||= at;
				const t = k.skip ? LAST : Math.min(LAST, (at - k.from) / 1e3);
				const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight;
				if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
					c.width = Math.round(W * dpr);
					c.height = Math.round(H * dpr);
				}
				g.setTransform(dpr, 0, 0, dpr, 0, 0);
				paint(g, W, H, t, ground, actors, r, isNight(now, CONTENT, r.tick));
				if (t < LAST) frame = requestAnimationFrame(draw);
				else setOver(true);
			};
			frame = requestAnimationFrame(draw);
		});
		return () => {
			alive = false;
			cancelAnimationFrame(frame);
		};
	}, [now, r]);
	const names = [r.heroes.length > 1 ? r.heroName : r.heroes[0] ? `${r.heroes[0].name} Lv.${r.heroes[0].level}` : "수비군", prey ? `${prey.name} Lv.${prey.level}` : r.rival ? `${r.rival.name} Lv.${r.rival.level}` : "수비군"];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("dialog", {
		ref: box,
		className: "scene",
		"aria-label": `${r.title} 전투 장면`,
		onClose,
		onClick: () => {
			clock.current.skip = true;
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("canvas", { ref: canvas }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "scene-names",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: names[0] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [r.title, r.defend ? " 방어" : ""] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: names[1] })
				]
			}),
			!over ? /* @__PURE__ */ import_jsx_runtime.jsx("small", {
				className: "scene-skip",
				children: "누르면 건너뜁니다"
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "scene-end",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: r.won ? "ready" : "short",
						children: r.won ? r.defend ? "성을 지켰습니다" : r.wall?.left === 0 ? "성을 함락했습니다" : "승리" : r.defend ? r.wall?.left === 0 ? "성이 함락됐습니다" : "성이 약탈당했습니다" : "패배"
					}),
					r.won && !r.defend && Object.keys(r.loot).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [amountText(r.loot), r.items.length > 0 && ` · 장비 ${r.items.length}개`] }),
					r.wall && r.wall.left > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
						"🧱 성의 내구도 ",
						num(r.wall.left),
						"/",
						num(r.wall.max)
					] }),
					!r.won && r.defend && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["빼앗긴 자원: ", amountText(r.loot)] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						"우리 병력 ",
						num(headcount(r.sent)),
						" → ",
						num(headcount(r.left)),
						r.xp > 0 && ` · 경험치 +${num(r.xp)}`,
						r.levels > 0 && ` · 레벨 ${r.levels} 상승`
					] }) }),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "primary",
						autoFocus: true,
						onClick: onClose,
						children: "확인"
					})
				]
			})
		]
	});
}
function paint(g, W, H, t, ground, actors, r, night) {
	const heroes = actors.filter((a) => a.kind === "hero" && a.side === 0), foes = actors.filter((a) => a.side === 1), most = Math.max(...actors.map((a) => a.tall));
	const metre = Math.min(H * .34 / 1.9, W * .5 / 1.4, H * .6 / most, W * .85 / most, W * .5 / (Math.max(0, ...heroes.map((a) => a.x)) + .55));
	const near = 1 + Math.min(1.2, .18 + (H * .3 / (metre * 1.8) - 1) * .6) * (1 - ease((t - .3) / 1.1));
	const beat = t < CLASH ? -1 : Math.min(Math.floor(5.967741935483871), Math.floor((t - CLASH) / .62)), within = t < CLASH ? 0 : t >= FINISH ? Math.min(1, (t - FINISH) / .75) : (t - CLASH) % .62 / .62;
	const last = t >= FINISH, turn = last ? r.won ? 0 : 1 : beat % 2 === 0 ? 0 : 1;
	const struck = beat >= 0 && within > .45 && within < .8, shake = struck && t < 6.35 ? (last ? 9 : 4) * (.8 - within) / .35 : 0;
	const floor = (depth) => H * (.73 - depth * .18), shrink = (depth) => 1 - depth * .42;
	g.save();
	g.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
	g.translate(W * .28, H * .62);
	g.scale(near, near);
	g.translate(-W * .28, -H * .62);
	if (ground.naturalWidth) {
		const s = Math.max(W / ground.naturalWidth, H / ground.naturalHeight) * 1.06;
		g.drawImage(ground, (W - ground.naturalWidth * s) / 2, (H - ground.naturalHeight * s) / 2, ground.naturalWidth * s, ground.naturalHeight * s);
	} else {
		g.fillStyle = "#3b4634";
		g.fillRect(-W, -H, W * 3, H * 3);
	}
	if (night) {
		g.fillStyle = "rgba(8,14,52,.55)";
		g.fillRect(-W, -H, W * 3, H * 3);
	}
	const shots = [];
	/** 이 순간 화면의 자리 */
	const place = (a) => {
		const u = metre * shrink(a.depth), edge = W * .5 - a.x * u * .95, enter = ease((t - a.seed * .15) / 1.25), out = Math.max(W * .75, a.tall * u);
		let x = edge - (1 - enter) * out;
		if (a.falls > t) {
			if (turn === a.side && beat >= 0 && !a.shot) x += Math.sin(Math.min(1, within / .9) * Math.PI) * u * (a.kind === "beast" ? .25 + a.tall * .08 : .55);
			if (turn !== a.side && struck) x -= u * .22 * (.8 - within) / .35;
		}
		return {
			x: a.side ? W - x : x,
			y: floor(a.depth),
			u,
			moving: enter < .98
		};
	};
	const pose = (a, moving) => {
		const fell = t >= a.falls;
		if (a.kind !== "hero") return fell ? 2 : beat >= 0 && turn === a.side && within > .3 && within < .85 ? 1 : 0;
		if (fell) return t < a.falls + .25 ? 6 : 7;
		if (moving) return 1 + Math.floor(t * 7 + a.seed) % 2;
		if (t < CLASH) return t > 1.35 ? 5 : 0;
		if (last && within >= 1) return 5;
		if (turn === a.side) return within < .38 ? 3 : within < .85 ? 4 : 0;
		return struck ? 6 : 0;
	};
	for (const a of actors.toSorted((p, q) => q.depth - p.depth)) {
		const { x, y, u, moving } = place(a), p = pose(a, moving), h = a.tall * u * a.size, w = h * a.cell.w / a.cell.h;
		g.save();
		g.translate(x, y);
		g.fillStyle = "#0006";
		g.beginPath();
		g.ellipse(0, -h * .01, h * (a.kind === "beast" ? .42 : .26), h * .04, 0, 0, 7);
		g.fill();
		if (a.side && a.kind !== "beast") g.scale(-1, 1);
		const bounce = moving ? Math.abs(Math.sin(t * 11 + a.seed * 5)) * h * .02 : 0, breath = p === 0 ? 1 + Math.sin(t * 3.2 + a.seed * 9) * .008 : 1;
		g.scale(1, breath);
		if (a.img.naturalWidth) g.drawImage(a.img, p % a.cell.cols * a.cell.w, Math.floor(p / a.cell.cols) * a.cell.h, a.cell.w, a.cell.h, -w / 2, -h - bounce, w, h);
		g.restore();
		if (a.shot && a.falls > t && t >= CLASH && turn === a.side) {
			const f = (within - .2) / .3, to = a.side ? W * .24 : W * .76;
			if (f > 0 && f < 1) shots.push(() => {
				const sx = x + (to - x) * f, sy = y - h * .62 - Math.sin(f * Math.PI) * 4, glow = a.shot !== ARROW;
				g.save();
				g.translate(sx, sy);
				g.rotate(Math.atan2(-Math.cos(f * Math.PI) * 8, to - x));
				if (glow) {
					g.globalCompositeOperation = "lighter";
					const r = u * .28, q = g.createRadialGradient(0, 0, 0, 0, 0, r);
					q.addColorStop(0, "#fff");
					q.addColorStop(.35, a.shot);
					q.addColorStop(1, "#0000");
					g.fillStyle = q;
					g.fillRect(-r, -r, r * 2, r * 2);
				} else {
					g.strokeStyle = a.shot;
					g.lineWidth = Math.max(1.5, u * .018);
					g.beginPath();
					g.moveTo(-u * .3, 0);
					g.lineTo(u * .12, 0);
					g.stroke();
				}
				g.restore();
			});
		}
	}
	for (const s of shots) s();
	if (struck) {
		const hit = turn ? heroes[beat % Math.max(1, heroes.length)] ?? actors.find((a) => a.side === 0) : foes[0] ?? actors.find((a) => a.side === 1), by = turn ? foes[0] : heroes[beat % Math.max(1, heroes.length)];
		if (hit) {
			const { x, y, u } = place(hit), f = (within - .45) / .35, cy = y - Math.min(hit.tall, (by?.tall ?? 1.8) * 1.1) * u * .6, size = u * Math.max(1, Math.min(3, (by?.tall ?? 1.8) * .45)) * (last ? 1.5 : 1), dir = turn ? 1 : -1, cx = x + dir * u * .3;
			g.save();
			g.globalCompositeOperation = "lighter";
			const q = g.createRadialGradient(cx, cy, 0, cx, cy, size * .8);
			q.addColorStop(0, `rgba(255,240,200,${1 - f})`);
			q.addColorStop(.3, `rgba(255,150,50,${.6 * (1 - f)})`);
			q.addColorStop(1, "rgba(0,0,0,0)");
			g.fillStyle = q;
			g.fillRect(cx - size, cy - size, size * 2, size * 2);
			if (!by?.shot) {
				g.strokeStyle = `rgba(255,250,230,${.9 * (1 - f)})`;
				g.lineCap = "round";
				for (let i = 0; i < 3; i++) {
					g.lineWidth = size * .07 * (1 - f) * (1 - i * .25);
					g.beginPath();
					g.ellipse(cx + dir * size * .8, cy, size * (.75 + i * .09), size * .95, 0, dir > 0 ? Math.PI * .75 : -Math.PI * .25, dir > 0 ? Math.PI * (.75 + .5 * Math.min(1, f * 2.5)) : Math.PI * (-.25 + .5 * Math.min(1, f * 2.5)));
					g.stroke();
				}
			}
			for (let i = 0; i < 14; i++) {
				const an = i * 2.4 + beat, d = size * (.2 + f * (.5 + i * .618 % 1 * .8));
				g.fillStyle = `rgba(255,${170 + i * 5},90,${1 - f})`;
				g.fillRect(cx + Math.cos(an) * d, cy + Math.sin(an) * d + f * f * size * .4, 2.5, 2.5);
			}
			g.restore();
		}
	}
	g.restore();
	const step = Math.max(0, Math.min(1, (t - CLASH) / 4.1)) * r.rounds.length, i = Math.floor(step), full = [headcount(r.sent), headcount(r.enemy)];
	const at = (n, s) => n <= 0 ? full[s] : r.rounds[Math.min(n, r.rounds.length) - 1]?.[s] ?? full[s];
	const many = full[1] > 5, gone = (s) => {
		const v = at(i, s) + (at(i + 1, s) - at(i, s)) * (step - i);
		return full[s] ? v / full[s] : 0;
	};
	const bar = [gone(0), many ? gone(1) : 1 - (1 - (r.won ? 0 : r.health / 100)) * step / Math.max(1, r.rounds.length)], top = Math.max(16, H * .075) + 40, width = W * .42;
	bar.forEach((v, s) => {
		const x = s ? W - 14 - width : 14;
		g.fillStyle = "#000a";
		g.fillRect(x - 2, top - 2, width + 4, 14);
		g.fillStyle = s ? "#d2503c" : "#6fbf5a";
		const w = width * Math.max(0, Math.min(1, v));
		g.fillRect(s ? x + width - w : x, top, w, 10);
	});
}
// src/ui/War.tsx
function War({ state, game, busy, cityId, fresh, onRead, onEnter, onScene }) {
	const [open, setOpen] = import_react.useState(null);
	const [target, setTarget] = import_react.useState(null);
	const [report, setReport] = import_react.useState(null);
	const [heroId, setHeroId] = import_react.useState(null);
	const [picked, setPicked] = import_react.useState(null);
	const [sheet, setSheet] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const me = state.playerFactionId;
	const spot = (id) => position(state, CONTENT, id);
	const [focus, setFocus] = import_react.useState(() => ({
		...spot(cityId),
		n: 0
	}));
	const look = (p) => setFocus((f) => ({
		...p,
		n: f.n + 1
	}));
	const armies = Object.values(state.armies).filter((a) => a.ownerId === me);
	const scouts = Object.entries(state.scouts);
	const tasks = Object.values(state.pleas).filter((p) => p.state === "taken");
	const reports = state.reports.filter((r) => r.ownerId === me);
	const city = open ? state.cities[open] : void 0, site = open && state.sites[open] && !siteGone(state.sites[open]) ? state.sites[open] : void 0, other = open ? realm(state, CONTENT, open) : void 0, prey = open ? monster(state, CONTENT, open) : void 0, foe = open ? state.foes[open] : void 0;
	const hero = heroId ? state.heroes[heroId] : void 0, castle = picked && state.cities[picked]?.ownerId === me ? state.cities[picked] : void 0;
	const exists = (id) => !!(state.cities[id] || state.sites[id] && !siteGone(state.sites[id]) || state.foes[id] || monster(state, CONTENT, id) || realm(state, CONTENT, id));
	const enemy = picked && picked !== "hero" && ownerOf(state, picked) !== me && exists(picked) ? picked : null, stop = enemy && attackBlock(state, enemy);
	const attack = (id, together = false) => {
		pick(null);
		setTarget({
			id,
			together
		});
	};
	const done = () => {
		setTarget(null);
		setOpen(null);
	};
	const pick = (id) => {
		setError("");
		setPicked(id);
	};
	const close = () => {
		setSheet(null);
		setOpen(null);
	};
	const blocked = hero && recallBlock(state, hero.id);
	const bubble = castle ? {
		at: spot(castle.id),
		content: /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				"🧱 ",
				siege(state, CONTENT, castle.id).left,
				"/",
				siege(state, CONTENT, castle.id).max,
				siege(state, CONTENT, castle.id).shield > 0 && ` · 🛡️ ${duration(siege(state, CONTENT, castle.id).shield)}`
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: () => onEnter(castle.id),
				children: "🚪 들어가기"
			}),
			Object.values(state.heroes).some((h) => h.ownerId === me && h.cityId !== null && h.cityId !== castle.id) && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => attack(castle.id),
				children: "병력 보내기"
			})
		] })
	} : picked === "hero" && hero ? {
		at: heroSpot(state, hero),
		content: /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: () => {
					pick(null);
					setSheet("hero");
				},
				children: "상태 보기"
			}),
			hero.cityId === null && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				disabled: !!blocked,
				onClick: () => {
					const r = game.command({
						type: "recall",
						heroId: hero.id
					});
					if (r.ok) pick(null);
					else setError(r.reason);
				},
				children: blocked ? "돌아오는 중" : "회군하기"
			}),
			campOf(state, hero.id) && /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "다른 곳을 누르면 이어서 보낼 수 있습니다" }),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("small", {
				className: "short",
				role: "status",
				children: error
			})
		] })
	} : enemy ? {
		at: spot(enemy),
		content: /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: placeName(state, CONTENT, enemy) }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pick",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "primary",
					disabled: !!stop,
					onClick: () => attack(enemy),
					children: "공격"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "primary",
					disabled: !!stop,
					onClick: () => attack(enemy, true),
					children: "연합공격"
				})]
			}),
			stop && /* @__PURE__ */ import_jsx_runtime.jsx("small", {
				className: "short",
				children: stop
			}),
			!seen(state, CONTENT, enemy) && /* @__PURE__ */ import_jsx_runtime.jsx(Scout, {
				state,
				def: realm(state, CONTENT, enemy),
				game
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => {
					pick(null);
					setOpen(enemy);
				},
				children: "정보 보기"
			})
		] })
	} : null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx(World, {
			state,
			busy,
			focus,
			heroId,
			bubble,
			onClear: () => pick(null),
			onOpen: (id) => {
				if (state.sites[id] && ownerOf(state, id) === me) {
					pick(null);
					setOpen(id);
				} else {
					pick(picked === id ? null : id);
					look(spot(id));
				}
			},
			onHero: (h, near) => {
				setHeroId(h.id);
				pick("hero");
				if (!near) look(heroSpot(state, h));
			},
			tools: /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-label": "내 성으로",
					onClick: () => {
						pick(null);
						look(spot(cityId));
					},
					children: "🏰"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-label": "찾아가기",
					onClick: () => setSheet("find"),
					children: "🔍"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-label": `행군과 전투 기록${fresh ? ", 새 소식 있음" : ""}`,
					className: fresh ? "fresh" : "",
					onClick: () => {
						onRead();
						setSheet("news");
					},
					children: "📜"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-label": "동맹과 연합",
					onClick: () => setSheet("league"),
					children: "🤝"
				})
			] })
		}),
		sheet === "news" && /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
			title: "소식",
			onClose: close,
			children: [
				tasks.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "queue",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "맡은 부탁" }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: tasks.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [placeName(state, CONTENT, p.realmId), /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						pleaText(state, p),
						" · ",
						duration(p.until - state.tick),
						" 남음"
					] })] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => {
							close();
							pick(p.targetId);
							look(spot(p.targetId));
						},
						children: "찾아가기"
					})] }, p.id)) })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "queue",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "행군" }),
						!armies.length && !scouts.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "지도의 성, 숲, 광산, 몬스터를 눌러 출정하세요. 앱을 꺼 두어도 행군과 전투는 그대로 진행됩니다." }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("ul", { children: [scouts.map(([id, x]) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							"🔭 정찰병 → ",
							placeName(state, CONTENT, id),
							/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: x.at > state.tick ? `${duration(x.at - state.tick)} 남음` : `도착. ${duration(x.until - state.tick)} 더 지켜봄` })
						] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => {
								close();
								setOpen(id);
							},
							children: "보기"
						})] }, id)), armies.map((a) => {
							if (a.camped) return /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								state.heroes[a.heroId].name,
								" · 들판에서 대기 중",
								/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: troopText(a.troops, troopRace(state, a.ownerId)) })
							] }) }, a.id);
							const total = a.arriveAt - a.departAt, left = Math.max(0, a.arriveAt - state.tick);
							return /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								state.heroes[a.heroId].name,
								" → ",
								placeName(state, CONTENT, a.toId),
								/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
									troopText(a.troops, troopRace(state, a.ownerId)),
									" · ",
									left ? `${duration(left)} 남음` : "도착",
									a.fightAt > a.arriveAt && ` · 연합이 모이는 ${duration(a.fightAt - state.tick)} 뒤에 공격`,
									headcount(a.loot) > 0 && ` · 약탈품: ${amountText(a.loot)}`
								] })
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("progress", {
								max: total,
								value: Math.max(0, total - left),
								"aria-label": "행군 진행"
							})] }, a.id);
						})] })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "queue",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "전투 기록" }),
						!reports.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "아직 전투가 없습니다." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: reports.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("b", {
								className: r.won ? "ready" : "short",
								children: r.won ? "승리" : "패배"
							}),
							" ",
							r.title,
							r.defend && " 방어",
							/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
								duration(state.tick - r.tick),
								" 전 · ",
								r.heroName && `${r.heroName} 경험치 +${num(r.xp)}`,
								r.levels > 0 && ` · 레벨 ${r.levels} 상승`,
								r.items.length > 0 && ` · 장비 ${r.items.length}개`
							] })
						] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => {
								close();
								setReport(r);
							},
							children: "보기"
						})] }, r.id)) })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "queue",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "세계 소식" }),
						!state.world.news.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "아직 소식이 없습니다." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: state.world.news.map((n, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							n.kind === "take" ? "⚔️" : n.kind === "raid" ? "🔥" : n.kind === "pact" ? "🤝" : "🏹",
							" ",
							placeName(state, CONTENT, n.a),
							n.kind === "pact" ? " · " : " → ",
							placeName(state, CONTENT, n.b),
							n.kind === "take" ? " 점령" : n.kind === "raid" ? " 약탈" : n.kind === "pact" ? " 동맹" : " 사냥",
							/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [duration(state.tick - n.tick), " 전"] })
						] }) }, i)) }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							"한국시간 밤 ",
							CONTENT.rules.restFrom - 12,
							"시부터 아침 ",
							CONTENT.rules.restTo,
							"시까지는 다른 성들이 공격, 동맹, 사냥을 하지 않습니다."
						] }) })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Annals, { state })
			]
		}),
		sheet === "league" && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: "동맹과 연합",
			onClose: close,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(League, {
				state,
				game
			})
		}),
		sheet === "find" && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: "찾아가기",
			onClose: close,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Find, {
				state,
				onGo: (id) => {
					close();
					pick(null);
					look(spot(id));
				}
			})
		}),
		sheet === "hero" && hero && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: hero.name,
			onClose: close,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(HeroDetail, {
				state,
				hero,
				game
			}, hero.id)
		}),
		site && !target && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: placeName(state, CONTENT, site.id),
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Site, {
				state,
				site,
				onGo: () => attack(site.id)
			})
		}),
		city && !target && /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
			title: city.name,
			onClose: () => setOpen(null),
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["수비군: ", troopText(city.troops, troopRace(state, city.ownerId))] }),
				/* @__PURE__ */ import_jsx_runtime.jsx(Wall, {
					state,
					id: city.id
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: "primary",
					disabled: siege(state, CONTENT, city.id).shield > 0,
					onClick: () => attack(city.id),
					children: "이곳으로 출정"
				})
			]
		}),
		other && !target && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: placeName(state, CONTENT, other.id),
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Realm, {
				state,
				def: other,
				game,
				onGo: () => attack(other.id)
			}, other.id)
		}),
		prey && !target && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: prey.name,
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Monster, {
				state,
				m: prey,
				onGo: () => attack(prey.id)
			})
		}),
		foe && !target && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
			title: foe.name,
			onClose: () => setOpen(null),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Foe, {
				state,
				foe,
				onGo: () => attack(foe.id)
			})
		}),
		target && exists(target.id) && /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
			title: `${ownerOf(state, target.id) === me ? "이동" : "출정"}: ${placeName(state, CONTENT, target.id)}`,
			onClose: done,
			children: [ownerOf(state, target.id) !== me && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pick",
				role: "group",
				"aria-label": "공격 방법",
				children: [false, true].map((x) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-pressed": target.together === x,
					onClick: () => setTarget({
						...target,
						together: x
					}),
					children: x ? "연합공격" : "공격"
				}, String(x)))
			}), target.together ? /* @__PURE__ */ import_jsx_runtime.jsx(Rally, {
				state,
				game,
				toId: target.id,
				first: heroId,
				onDone: done
			}) : /* @__PURE__ */ import_jsx_runtime.jsx(Send, {
				state,
				game,
				toId: target.id,
				first: heroId,
				onDone: done
			})]
		}),
		report && /* @__PURE__ */ import_jsx_runtime.jsxs(Sheet, {
			title: `${report.title} 전투`,
			onClose: () => setReport(null),
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: () => {
					setReport(null);
					onScene(report);
				},
				children: "전투 장면 보기"
			}), /* @__PURE__ */ import_jsx_runtime.jsx(Battle, {
				state,
				r: report
			})]
		})
	] });
}
/** 누구를 보내도 지금은 공격할 수 없는 이유 */
function attackBlock(state, id) {
	const prey = monster(state, CONTENT, id), foe = state.foes[id];
	if (prey) return respawnIn(state, id) ? `${duration(respawnIn(state, id))} 뒤에 다시 나타납니다` : null;
	if (state.sites[id]) return null;
	if (foe?.goneAt != null) return "이미 들판을 떠났습니다";
	if (friendly(state, foe?.realmId ?? id)) return realmState(state, foe?.realmId ?? id).vassal ? "내 속국입니다" : "동맹입니다";
	const { shield } = foe ? { shield: 0 } : siege(state, CONTENT, id);
	return shield ? `🛡️ 보호막 ${duration(shield)}` : null;
}
function Monster({ state, m, onGo }) {
	const left = respawnIn(state, m.id);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "realm",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: `${m.art}.webp` }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				m.boss > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", {
						className: "boss-title",
						children: CONTENT.bossTitles[m.boss - 1]
					}),
					" ",
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						m.boss,
						"/",
						CONTENT.bossTitles.length,
						"단계"
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {})
				] }),
				"Lv.",
				m.level,
				m.count > 1 && ` · ${m.count}마리`,
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					"공격 ",
					num(m.attack * m.count),
					" · 체력 ",
					num(m.hp * m.count)
				] })
			] })]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"전리품: 금화 약 ",
			num(m.gold),
			", 장비 ",
			m.drops,
			"개, 자재 ",
			m.boss > 0 && "두 가지 ",
			"약 ",
			num(m.spoils),
			m.boss > 0 && "씩",
			m.relic > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("b", {
				className: "g6 grade",
				children: [
					" · 유물 ",
					m.relic,
					"%"
				]
			})
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"경험치 ",
			num(m.xp),
			m.boss > 0 && " (함께 간 영웅마다)",
			" · 쓰러뜨리면 ",
			duration(m.respawn),
			" 뒤에 다시 나타납니다."
		] }),
		m.boss > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			"여러 성의 영웅들이 함께 사냥할 수 있습니다",
			m.minHeroes > 1 && `. 영웅 ${m.minHeroes}명이 모여야 도전할 수 있고, 연합한 성은 돕지 못합니다`,
			". 지면 보스는 체력을 모두 회복합니다."
		] }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			className: "primary",
			disabled: left > 0,
			onClick: onGo,
			children: left > 0 ? `${duration(left)} 뒤에 다시 나타납니다` : "사냥하러 가기"
		})
	] });
}
/** 들판을 지나는 다른 성의 영웅 */
function Foe({ state, foe, onGo }) {
	const def = foeHome(state, CONTENT, foe), left = foe.arriveAt - state.tick, raid = state.cities[foe.toId]?.ownerId === state.playerFactionId, ally = friendly(state, foe.realmId), gain = bounty(state, CONTENT, foe);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "realm",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: `h-${def.raceId}-${foe.sex}.webp` }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				CONTENT.races.find((r) => r.id === def.raceId).name,
				" ",
				CONTENT.classes.find((c) => c.id === foe.classId).name,
				" Lv.",
				foe.level,
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					placeName(state, CONTENT, def.id),
					"의 부대 · ",
					troopText(foe.troops, def.raceId)
				] })
			] })]
		}),
		foe.goneAt !== null ? /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "들판을 떠났습니다." }) : raid ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "short",
			children: [
				josa(`${state.cities[foe.toId].name}을(를)`),
				" 공격하러 오고 있습니다. ",
				duration(left),
				" 뒤에 도착합니다. 막지 못하면 그 성의 자원 ",
				CONTENT.rules.raidLoss,
				"%를 빼앗기고 내구도가 ",
				CONTENT.rules.wallHit,
				" 깎입니다."
			]
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			josa(`${placeName(state, CONTENT, foe.toId)}(으)로`),
			" 가고 있습니다. ",
			duration(left),
			" 뒤에 도착하면 들판에서 사라집니다."
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"이기면: 금화 약 ",
			num(gain.gold),
			", 장비 ",
			gain.drops,
			"개, 자재 약 ",
			num(gain.spoils),
			", 경험치 ",
			num(gain.xp),
			". 그 성의 수비군도 줄어들어 ",
			duration(CONTENT.rules.realmHeal),
			"에 걸쳐 회복합니다."
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			className: "primary",
			disabled: ally || foe.goneAt !== null,
			onClick: onGo,
			children: ally ? "우리 편의 부대입니다" : "들판에서 막아서기"
		})
	] });
}
/** 넓은 지도에서 갈 곳을 고른다. 처음 시작한 곳이 아니라 내 첫 성에서 가까운 순서다 */
function Find({ state, onGo }) {
	const mine = Object.values(state.cities).filter((c) => c.ownerId === state.playerFactionId), home = position(state, CONTENT, mine[0].id);
	const far = (id) => {
		const p = position(state, CONTENT, id);
		return Math.hypot(p.x - home.x, p.y - home.y);
	};
	const foes = Object.values(state.foes).filter((f) => f.goneAt === null), { monsters, realms } = scenario(state, CONTENT), near = (list, n) => list.map((x) => [far(x.id), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
	const row = (id, src, name, about) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		onClick: () => onGo(id),
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: name }), /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: about })] })]
	}) }, id);
	const beast = (m) => row(m.id, `${m.art}.webp`, m.name, `${m.boss ? `${CONTENT.bossTitles[m.boss - 1]} · ` : ""}Lv.${m.level} · ${respawnIn(state, m.id) ? `${duration(respawnIn(state, m.id))} 뒤에 나타남` : `거리 ${Math.round(far(m.id))}`}`);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "내 성" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: mine.map((c) => row(c.id, castleArt(state, c.id), c.name, `병력 ${num(headcount(c.troops))}명`))
		}),
		allied(state).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "동맹" }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: allied(state).map((id) => {
				const r = realm(state, CONTENT, id);
				return row(id, castleArt(state, id), placeName(state, CONTENT, id), `친밀도 ${state.realms[id].favor} · Lv.${realmLevel(state, r)}`);
			})
		})] }),
		vassals(state).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "속국" }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: vassals(state).map((id) => {
				const r = realm(state, CONTENT, id);
				return row(id, castleArt(state, id), placeName(state, CONTENT, id), `Lv.${realmLevel(state, r)}`);
			})
		})] }),
		foes.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "들판의 다른 영웅" }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: foes.map((f) => row(f.id, `h-${foeHome(state, CONTENT, f).raceId}-${f.sex}.webp`, `${f.name} Lv.${f.level}`, `${placeName(state, CONTENT, f.realmId)}의 부대 ${num(headcount(f.troops))}명${state.cities[f.toId]?.ownerId === state.playerFactionId ? ` · ${duration(f.arriveAt - state.tick)} 뒤 ${state.cities[f.toId].name} 공격` : ""}`))
		})] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "보스(단계마다 가장 가까운 곳)" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: CONTENT.bossTitles.map((_, i) => near(monsters.filter((m) => m.boss === i + 1), 1)[0]).map((m) => m && beast(m))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "가까운 숲과 광산" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: near(Object.values(state.sites).filter((x) => !siteGone(x)), 8).map((x) => row(x.id, art(siteKind(state, CONTENT, x.id).id, "", ""), placeName(state, CONTENT, x.id), `Lv.${x.level} · 매장량 ${num(siteLeft(state, CONTENT, x))} · ${x.cityId ? "내 것" : `거리 ${Math.round(far(x.id))}`}`))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "가까운 몬스터" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: near(monsters.filter((m) => !m.boss), 8).map(beast)
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "가까운 성" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices",
			children: near(realms.filter((r) => !state.cities[r.id]), 8).map((r) => row(r.id, castleArt(state, r.id), placeName(state, CONTENT, r.id), `${CONTENT.races.find((x) => x.id === r.raceId).name} · Lv.${realmLevel(state, r)}`))
		})
	] });
}
/** 숲이나 광산 한 곳: 레벨, 매장량, 분당 생산과 지키는 몬스터 */
function Site({ state, site, onGo }) {
	const kind = siteKind(state, CONTENT, site.id), { perMinute, reserve } = kind.levels[site.level - 1], resource = CONTENT.resources.find((r) => r.id === kind.resourceId), left = siteLeft(state, CONTENT, site);
	const city = site.cityId ? state.cities[site.cityId] : null, prey = preyAt(state, CONTENT, site.id);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "realm",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: art(kind.id, "", "") }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
					kind.name,
					" Lv.",
					site.level
				] }),
				city && /* @__PURE__ */ import_jsx_runtime.jsx("b", {
					className: "can",
					children: " 내 것"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				"매장량 ",
				num(left),
				left < reserve && ` / ${num(reserve)}`,
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				resource.icon,
				" ",
				resource.name,
				" 1분에 ",
				num(perMinute),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: city ? `${duration(site.until - state.tick)} 뒤에 모두 캡니다` : `모두 캐는 데 ${duration(siteSeconds(kind, site.level, site.left))}` })
			] })]
		}),
		city && /* @__PURE__ */ import_jsx_runtime.jsx("progress", {
			max: reserve,
			value: left,
			"aria-label": "남은 매장량"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
			city ? `${city.name}이 받습니다. 창고가 가득 차도 매장량은 줄어듭니다.` : "차지하면 출정한 성이 저절로 캡니다.",
			" 모두 캐면 사라지고, 얼마 뒤 월드맵의 다른 곳에 새로 생깁니다.",
			kind.find && ` ${CONTENT.resources.find((r) => r.id === kind.find.resourceId).name}도 한 시간에 ${kind.find.base + kind.find.perLevel * (site.level - 1)}개쯤 나옵니다.`
		] }) }),
		!city && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "지키는 몬스터" }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "realm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: `${prey.art}.webp` }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: prey.name }),
					" Lv.",
					prey.level,
					prey.count > 1 && ` · ${prey.count}마리`,
					/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
						"공격 ",
						num(prey.attack * prey.count),
						" · 체력 ",
						num(prey.hp * prey.count)
					] })
				] })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: "primary",
				onClick: onGo,
				children: "차지하러 가기"
			})
		] })
	] });
}
/** 한도 안에서 새 시대의 병종부터 앞줄과 뒷줄을 고르게 담는다 */
function fill(have, cap) {
	const t = Object.fromEntries(CONTENT.units.map((u) => [u.id, 0]));
	let left = cap;
	for (const age of CONTENT.ages.toSorted((a, b) => b.order - a.order)) for (let more = true; left > 0 && more;) {
		more = false;
		for (const u of CONTENT.units) if (u.ageId === age.id && left > 0 && t[u.id] < (have[u.id] ?? 0)) {
			t[u.id]++;
			left--;
			more = true;
		}
	}
	return t;
}
/** 승산. 정찰하지 않은 성이면 모른다 */
var Verdict = ({ chance }) => chance === null ? /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "알 수 없음" }) : /* @__PURE__ */ import_jsx_runtime.jsx("b", {
	className: chance >= .8 ? "ready" : chance < .3 ? "short" : "",
	children: chance >= .8 ? "유리" : chance < .3 ? "위험" : "접전"
});
/** 도착할 때의 낮밤과 그때 더 강한 쪽 */
function Sky({ state, m }) {
	const at = state.tick + Math.max(...m.map((m) => marchTime(state, CONTENT, m))), to = m[0].toId, foe = state.foes[to], owner = ownerOf(state, to);
	const theirs = (foe ? foeHome(state, CONTENT, foe) : realm(state, CONTENT, to))?.raceId ?? (owner ? state.factions[owner].raceId : ""), power = (raceId) => raceId ? sunPower(state, CONTENT, raceId, at) : 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
		" · 도착하면 ",
		isNight(state, CONTENT, at) ? "🌙 밤" : "☀️ 낮",
		[["우리", state.factions[state.playerFactionId].raceId], ["상대", theirs]].map(([who, id]) => power(id) > 0 && ` · ${who} 공격·방어 +${power(id)}%`)
	] });
}
/** 이겼을 때 잃을 병력 */
var Toll = ({ state, m }) => !seen(state, CONTENT, [m].flat()[0].toId) ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
	className: "short",
	children: "🔭 아직 정찰하지 않아 상대의 병력과 승산을 알 수 없습니다."
}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
	"이기면 병력의 약 ",
	Math.round(lossRate(state, CONTENT, m) * 100),
	"%를 잃고, 지면 영웅만 돌아옵니다."
] }) });
function Versus({ state, m }) {
	const [ours, theirs] = powers(state, CONTENT, m), known = seen(state, CONTENT, [m].flat()[0].toId);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("table", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "전투력" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "영웅" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "병력" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "합계" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "상대" })
	] }) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: [["attack", "공격"], ["defense", "방어"]].map(([k, name]) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: name }),
		/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: num(ours.hero[k]) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: num(ours[k] - ours.hero[k]) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: num(ours[k]) }) }),
		/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: known ? num(theirs[k]) : "?" })
	] }, k)) })] });
}
/** 함께 공격할 영웅을 고른다. 들판의 영웅은 이끌던 부대 그대로 가고, 성의 영웅은 데려갈 병력도 고른다 */
function Rally({ state, game, toId, first, onDone }) {
	const [ids, setIds] = import_react.useState(first ? [first] : []);
	const [picks, setPicks] = import_react.useState({});
	const [error, setError] = import_react.useState("");
	const boss = preyAt(state, CONTENT, toId), least = Math.max(2, boss?.minHeroes ?? 0);
	const heroes = Object.values(state.heroes).filter((h) => h.ownerId === state.playerFactionId && (h.cityId !== null || campOf(state, h.id))).sort((a, b) => Number(b.id === first) - Number(a.id === first) || b.level - a.level || b.grade - a.grade);
	const chosen = heroes.filter((h) => ids.includes(h.id)), left = {}, room = {};
	const marches = chosen.map((h) => {
		const camp = campOf(state, h.id);
		if (camp) return {
			type: "march",
			fromCityId: camp.homeId,
			toId,
			heroId: h.id,
			troops: camp.troops
		};
		const have = left[h.cityId] ??= { ...state.cities[h.cityId].troops }, mine = picks[h.id], max = room[h.id] = { ...have };
		const troops = mine ? Object.fromEntries(Object.entries(mine).map(([id, n]) => [id, Math.min(n, max[id] ?? 0)])) : fill(have, troopCap(state, CONTENT, h));
		for (const [id, n] of Object.entries(troops)) have[id] = (have[id] ?? 0) - n;
		return {
			type: "march",
			fromCityId: h.cityId,
			toId,
			heroId: h.id,
			troops
		};
	});
	const block = marches.length < least ? `함께 갈 영웅을 ${least}명 이상 골라 주세요` : rallyBlock(state, CONTENT, state.playerFactionId, marches);
	const max = CONTENT.rules.rallyMax, toggle = (h) => {
		setError("");
		setIds((x) => x.includes(h.id) ? x.filter((id) => id !== h.id) : [...x, h.id]);
	};
	const aid = boss?.boss && boss.minHeroes < 2 && state.league ? Math.min(CONTENT.rules.leagueAidMax, allied(state).length) : 0, help = state.foes[toId] || (boss?.minHeroes ?? 0) > 1 ? 0 : Math.min(CONTENT.rules.vassalAidMax, vassals(state).length);
	if (heroes.length < 2) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "연합공격에는 성이나 들판에서 쉬고 있는 영웅이 두 명 이상 필요합니다." });
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"함께 갈 영웅을 고르세요(",
			chosen.length,
			"/",
			max,
			"명). 저마다 바로 떠나 목표 앞에서 기다리고, 가장 늦는 영웅이 도착하면 함께 공격합니다."
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			onClick: () => setIds(heroes.slice(0, max).map((h) => h.id)),
			children: "모두 고르기"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "choices rally",
			children: heroes.map((h) => {
				const m = marches.find((m) => m.heroId === h.id), on = !!m, cap = troopCap(state, CONTENT, h), have = room[h.id];
				return /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					className: `g${h.grade}`,
					"aria-pressed": on,
					disabled: !on && chosen.length >= max,
					onClick: () => toggle(h),
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: face(h),
							alt: ""
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
							h.name,
							" Lv.",
							h.level
						] }), /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
							h.cityId === null ? "들판에서 대기 중" : state.cities[h.cityId].name,
							" · ",
							m ? `병력 ${num(headcount(m.troops))}/` : h.cityId === null ? `병력 ${num(headcount(campOf(state, h.id).troops))}/` : "한도 ",
							num(cap),
							"명",
							m && headcount(m.troops) > 0 && ` · ⏱ ${duration(marchTime(state, CONTENT, m))}`
						] })] }),
						/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: on ? "✓" : "" })
					]
				}), m && have && CONTENT.units.filter((u) => have[u.id]).map((u) => /* @__PURE__ */ import_jsx_runtime.jsx(Amount, {
					pic: /* @__PURE__ */ import_jsx_runtime.jsx(Unit, {
						id: u.id,
						race: troopRace(state, state.playerFactionId)
					}),
					label: unitName(CONTENT, troopRace(state, state.playerFactionId), u.id),
					value: m.troops[u.id] ?? 0,
					max: have[u.id],
					onChange: (n) => setPicks((p) => ({
						...p,
						[h.id]: {
							...m.troops,
							[u.id]: n
						}
					}))
				}, u.id))] }, h.id);
			})
		}),
		!block && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
				"⏱ ",
				duration(Math.max(...marches.map((m) => marchTime(state, CONTENT, m)))),
				" 뒤 공격 · 예상 ",
				/* @__PURE__ */ import_jsx_runtime.jsx(Verdict, { chance: seen(state, CONTENT, toId) ? winChance(state, CONTENT, marches) : null }),
				/* @__PURE__ */ import_jsx_runtime.jsx(Sky, {
					state,
					m: marches
				}),
				aid > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					" · 연합한 성 ",
					aid,
					"곳이 병력을 보탭니다"
				] }),
				help > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
					" · 속국 ",
					help,
					"곳이 병력을 보탭니다"
				] })
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Versus, {
				state,
				m: marches
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Toll, {
				state,
				m: marches
			})
		] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => {
				const r = game.command({
					type: "rally",
					marches
				});
				if (r.ok) onDone();
				else setError(r.reason);
			},
			children: "연합공격 떠나기"
		}),
		(error || block) && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error || block
		})
	] });
}
function Send({ state, game, toId, first, onDone }) {
	const heroes = Object.values(state.heroes).filter((h) => h.ownerId === state.playerFactionId && (campOf(state, h.id)?.homeId ?? h.cityId ?? toId) !== toId);
	const [heroId, setHeroId] = import_react.useState(first ?? "");
	const [picked, setPicked] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const hero = heroes.find((h) => h.id === heroId) ?? heroes[0];
	if (!hero) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "보낼 수 있는 영웅이 없습니다. 출정에는 영웅 한 명이 필요합니다." });
	const camp = campOf(state, hero.id), from = state.cities[camp?.homeId ?? hero.cityId], cap = troopCap(state, CONTENT, hero);
	const troops = camp ? camp.troops : picked ?? fill(from.troops, cap);
	const m = {
		type: "march",
		fromCityId: from.id,
		toId,
		heroId: hero.id,
		troops
	};
	const block = marchBlock(state, CONTENT, state.playerFactionId, m);
	const mine = ownerOf(state, toId) === state.playerFactionId;
	const fighting = !block && !mine;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "heroes",
			children: heroes.map((h) => /* @__PURE__ */ import_jsx_runtime.jsx(Hero, {
				state,
				hero: h,
				children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					"aria-pressed": h === hero,
					onClick: () => {
						setHeroId(h.id);
						setPicked(null);
					},
					children: h === hero ? "선택됨" : "선택"
				})
			}, h.id))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			camp ? "들판의 부대가 모두 함께 움직입니다" : `${from.name}에서 출발`,
			" · 병력 ",
			num(headcount(troops)),
			"/",
			num(cap),
			"명"
		] }),
		!camp && CONTENT.units.filter((u) => from.troops[u.id]).map((u) => /* @__PURE__ */ import_jsx_runtime.jsx(Amount, {
			pic: /* @__PURE__ */ import_jsx_runtime.jsx(Unit, {
				id: u.id,
				race: troopRace(state, state.playerFactionId)
			}),
			label: unitName(CONTENT, troopRace(state, state.playerFactionId), u.id),
			value: troops[u.id] ?? 0,
			max: from.troops[u.id] ?? 0,
			onChange: (n) => {
				setHeroId(hero.id);
				setPicked({
					...troops,
					[u.id]: n
				});
			}
		}, u.id)),
		!block && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"⏱ ",
			duration(marchTime(state, CONTENT, m)),
			fighting && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				" · 예상 ",
				/* @__PURE__ */ import_jsx_runtime.jsx(Verdict, { chance: seen(state, CONTENT, toId) ? winChance(state, CONTENT, m) : null }),
				/* @__PURE__ */ import_jsx_runtime.jsx(Sky, {
					state,
					m: [m]
				})
			] })
		] }),
		fighting && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Versus, {
			state,
			m
		}), /* @__PURE__ */ import_jsx_runtime.jsx(Toll, {
			state,
			m
		})] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			className: "primary",
			disabled: !!block,
			onClick: () => {
				const r = game.command(m);
				if (r.ok) onDone();
				else setError(r.reason);
			},
			children: mine ? "병력 옮기기" : "공격하러 가기"
		}),
		(error || block) && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "status",
			children: error || block
		})
	] });
}
function Battle({ state, r }) {
	const field = !r.defend && !!r.rival && r.title === r.rival.name, fell = r.wall?.left === 0, prey = monster(state, CONTENT, Object.keys(r.enemy)[0] ?? "");
	const enemy = (t) => prey ? t[prey.id] ? `${prey.name}${prey.count > 1 ? ` ${t[prey.id]}마리` : ""}` : "없음" : troopText(t, r.rival?.raceId ?? realm(state, CONTENT, r.placeId)?.raceId ?? "human");
	const rounds = [[headcount(r.sent), headcount(r.enemy)], ...r.rounds];
	const most = Math.max(1, ...rounds[0]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: /* @__PURE__ */ import_jsx_runtime.jsx("b", {
			className: r.won ? "ready" : "short",
			children: r.defend ? r.won ? "성을 지켜 냈습니다." : fell ? "성이 함락됐습니다. 영웅들은 다른 성으로 물러났습니다." : "성을 지키지 못해 자원을 빼앗겼습니다." : r.won ? field ? "들판의 싸움에서 이겼습니다. 부대는 들판에서 기다립니다." : state.sites[r.placeId] ? "승리. 이곳을 차지해 캐기 시작했습니다. 부대는 들판에서 기다립니다." : prey ? "사냥에 성공했습니다. 부대는 들판에서 기다립니다." : fell ? "성을 함락했습니다. 부대는 돌아가고 성은 비어 있습니다. 보호막이 있는 동안 병력을 보내세요." : r.wall ? "승리. 약탈한 자원을 들고 돌아옵니다. 성에 도착하면 창고에 들어갑니다." : "승리. 부대는 들판에서 기다립니다." : "패배. 병력을 모두 잃고 영웅만 돌아옵니다."
		}) }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("table", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "병력" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "싸우기 전" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "남은 병력" })
		] }) }), /* @__PURE__ */ import_jsx_runtime.jsxs("tbody", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "우리" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: troopText(r.sent, troopRace(state, r.ownerId)) }),
			/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: troopText(r.left, troopRace(state, r.ownerId)) })
		] }), /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("th", { children: "상대" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: enemy(r.enemy) }),
			/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: enemy(r.enemyLeft) })
		] })] })] }),
		/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
			className: "rounds",
			"aria-label": "라운드마다 남은 병력. 왼쪽이 우리, 오른쪽이 상대",
			children: rounds.map(([a, d], i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: a }),
				/* @__PURE__ */ import_jsx_runtime.jsx("i", { style: { width: `${a / most * 100}%` } }),
				/* @__PURE__ */ import_jsx_runtime.jsx("i", { style: { width: `${d / most * 100}%` } }),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: d })
			] }, i))
		}),
		r.wounded > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "can",
			children: [
				"🏥 쓰러진 병사 가운데 ",
				num(r.wounded),
				"명이 부상병으로 살아남아 병원으로 갔습니다."
			]
		}),
		!r.won && !r.defend && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"상대에게 남은 체력: ",
			r.health,
			"%"
		] }),
		(prey || field) && r.won && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["전리품: ", amountText(r.loot)] }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "items",
			children: r.items.map((x) => /* @__PURE__ */ import_jsx_runtime.jsx(ItemCard, { item: x }, x.id))
		})] }),
		r.defend && !r.won && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["빼앗긴 자원: ", amountText(r.loot)] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			r.heroName || "지키는 영웅이 없었습니다.",
			r.heroName && ` 경험치 +${num(r.xp)}`,
			r.levels > 0 && `, 레벨 ${r.levels} 상승. 이끌 수 있는 병력이 늘었습니다.`
		] }),
		r.wall && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			"🧱 ",
			r.defend ? "우리" : "상대",
			" 성의 내구도: ",
			num(r.wall.left),
			"/",
			num(r.wall.max)
		] }),
		r.won && r.wall && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			fell ? "넘겨받은" : "약탈한",
			" 자원: ",
			amountText(r.loot)
		] })
	] });
}
// src/ui/App.tsx
function App({ game }) {
	import_react.useSyncExternalStore(game.subscribe, game.version);
	const [cityId, setCityId] = import_react.useState("");
	const [menu, setMenu] = import_react.useState(false);
	const [tavern, setTavern] = import_react.useState(false);
	const [inside, setInside] = import_react.useState(false);
	const [seen, setSeen] = import_react.useState(() => game.state?.reports[0]?.id);
	const [scene, setScene] = import_react.useState(null);
	const [played, setPlayed] = import_react.useState(() => game.state?.reports[0]?.id);
	const s = game.state;
	import_react.useState(() => {
		if (s) noteLevels(s);
	});
	if (!s) return game.error ? /* @__PURE__ */ import_jsx_runtime.jsx(Broken, { game }) : /* @__PURE__ */ import_jsx_runtime.jsxs("main", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", { children: "어느 종족으로 시작할까요?" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "종족마다 잘하는 것이 다릅니다. 시작한 뒤에는 바꿀 수 없습니다." }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Races, { onPick: (id) => game.restart(id) })
	] });
	const mine = Object.values(s.cities).filter((c) => c.ownerId === s.playerFactionId);
	const last = s.reports[0]?.id;
	if (played !== last) {
		setPlayed(last);
		if (last && s.tick - s.reports[0].tick < 5 && !scene) setScene(s.reports[0]);
	}
	const city = mine.find((c) => c.id === cityId) ?? mine[0];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "game",
		children: [
			inside ? /* @__PURE__ */ import_jsx_runtime.jsx(City, {
				state: s,
				city,
				game
			}, city.id) : /* @__PURE__ */ import_jsx_runtime.jsx(War, {
				state: s,
				game,
				busy: !!scene,
				cityId: city.id,
				fresh: seen !== last,
				onRead: () => setSeen(last),
				onEnter: (id) => {
					setCityId(id);
					setInside(true);
				},
				onScene: setScene
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Resources, {
					state: s,
					city
				}),
				inside && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "title",
					children: [
						mine.length > 1 ? /* @__PURE__ */ import_jsx_runtime.jsx("select", {
							"aria-label": "도시 선택",
							value: city.id,
							onChange: (e) => setCityId(e.target.value),
							children: mine.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: c.id,
								children: c.name
							}, c.id))
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("h1", { children: city.name }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: ageName(cityAge(s, CONTENT, city).id) }),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setInside(false),
							children: "🗺️ 나가기"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setMenu(true),
							children: "메뉴"
						})
					]
				}),
				game.saveFailed && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "alert",
					role: "alert",
					children: ["저장하지 못했습니다. 아이폰의 저장 공간을 확인해 주세요. ", /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: game.save,
						children: "다시 저장"
					})]
				}),
				s.freeHire && city.tavern && !tavern && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "alert",
					role: "status",
					children: [
						"🍺 선술집에 영웅 ",
						city.tavern.offers.length,
						"명이 찾아왔습니다. 첫 영웅은 무료입니다. ",
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setTavern(true),
							children: "영웅 고르기"
						})
					]
				}),
				game.notice && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "alert",
					role: "status",
					children: [
						game.notice,
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: game.dismiss,
							children: "확인"
						})
					]
				})
			] }),
			scene ? /* @__PURE__ */ import_jsx_runtime.jsx(Scene, {
				state: s,
				r: scene,
				onClose: () => setScene(null)
			}, scene.id) : /* @__PURE__ */ import_jsx_runtime.jsx(Word, {
				state: s,
				game
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Prisoners, {
				state: s,
				game,
				busy: !!scene
			}),
			tavern && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
				title: "선술집",
				onClose: () => setTavern(false),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Tavern, {
					state: s,
					city,
					game
				})
			}),
			menu && /* @__PURE__ */ import_jsx_runtime.jsx(Sheet, {
				title: "메뉴",
				onClose: () => setMenu(false),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Menu, {
					game,
					city,
					onDone: () => setMenu(false)
				})
			})
		]
	});
}
/** 가진 자원. 모든 성의 것을 더한 값이다. 자세한 것은 재정 탭에 있다 */
function Resources({ state, city }) {
	const all = stock(state, city);
	return /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
		className: "resources",
		"aria-label": "가진 자원",
		children: CONTENT.resources.filter((r) => meets(state, CONTENT, city, {
			type: "age",
			id: r.ageId
		}) || (all[r.id] ?? 0) > 0).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
			"aria-label": `${r.name} ${short(all[r.id] ?? 0)}`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": "true",
				children: r.icon
			}), /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: short(all[r.id] ?? 0) })]
		}, r.id))
	});
}
/** 종족 목록. 누르면 고른 것을 알려 준다 */
function Races({ onPick }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
		className: "choices",
		children: CONTENT.races.map((r) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			onClick: () => onPick(r.id),
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pic, { src: art("town", r.id, CONTENT.ages[0].id) }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: r.name }),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: r.about }),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", {
					className: "ready",
					children: effectText(r.effects)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: sunText(r.id) })
			] })]
		}) }, r.id))
	});
}
function Menu({ game, city, onDone }) {
	const [name, setName] = import_react.useState(city.name);
	const [message, setMessage] = import_react.useState("");
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: (e) => {
				e.preventDefault();
				const r = game.command({
					type: "renameCity",
					cityId: city.id,
					name
				});
				setMessage(r.ok ? "이름을 바꿨습니다." : r.reason);
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("label", {
					htmlFor: "city-name",
					children: "도시 이름"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					id: "city-name",
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", { children: "바꾸기" })
			]
		}),
		game.state && !vassalBlock(game.state, CONTENT, city) && /* @__PURE__ */ import_jsx_runtime.jsx(Confirm, {
			label: "이 성을 속국으로 돌리기",
			text: `${city.name}의 건물과 주민을 돌려주고 속국으로 삼습니다. 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮깁니다. 되돌리려면 독립시킨 뒤 다시 함락해야 합니다. 속국으로 돌릴까요?`,
			yes: "속국으로 돌리기",
			no: "그만두기",
			onYes: () => {
				const r = game.command({
					type: "vassal",
					cityId: city.id,
					accept: true
				});
				if (r.ok) onDone();
				else setMessage(r.reason);
			}
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "종족" }),
		CONTENT.races.filter((r) => r.id === game.state?.factions[game.state.playerFactionId]?.raceId).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
			r.icon,
			" ",
			r.name,
			/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
				effectText(r.effects),
				/* @__PURE__ */ import_jsx_runtime.jsx("br", {}),
				sunText(r.id)
			] })
		] }, r.id)),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "저장 백업" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "저장은 이 기기 안에만 있습니다. 앱을 지우거나 폰을 바꾸기 전에 파일로 내보내 두세요." }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			onClick: async () => setMessage(await share(game.exportSave())),
			children: "백업 내보내기"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(Import, {
			game,
			onDone
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "새 게임" }),
		/* @__PURE__ */ import_jsx_runtime.jsx(NewGame, {
			game,
			label: "처음부터 다시 시작",
			onDone
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			role: "status",
			children: message
		})
	] });
}
/** 아이폰에서는 공유 창으로 '파일에 저장'하고, 공유할 수 없는 곳에서는 내려받는다 */
async function share(text) {
	const d = /* @__PURE__ */ new Date();
	const day = [
		d.getFullYear(),
		d.getMonth() + 1,
		d.getDate()
	].map((n) => String(n).padStart(2, "0")).join("-");
	const file = new File([text], `civ-backup-${day}.txt`, { type: "text/plain" });
	if (navigator.canShare?.({ files: [file] })) try {
		await navigator.share({ files: [file] });
		return "백업을 내보냈습니다.";
	} catch (e) {
		return e.name === "AbortError" ? "내보내기를 취소했습니다." : "내보내지 못했습니다. 다시 시도해 주세요.";
	}
	const a = document.createElement("a");
	a.href = URL.createObjectURL(file);
	a.download = file.name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
	return "백업 파일을 내려받았습니다.";
}
function Import({ game, onDone }) {
	const [text, setText] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
			className: "button",
			children: ["백업 불러오기", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
				type: "file",
				onChange: async (e) => {
					const file = e.target.files?.[0];
					e.target.value = "";
					setText(null);
					setError("");
					if (file) try {
						setText(await file.text());
					} catch {
						setError("파일을 읽지 못했습니다.");
					}
				}
			})]
		}),
		text !== null && /* @__PURE__ */ import_jsx_runtime.jsx(Ask, {
			text: "지금 진행을 백업의 내용으로 바꿉니다. 불러올까요?",
			yes: "불러오기",
			no: "그만두기",
			onNo: () => setText(null),
			onYes: () => {
				const r = game.importSave(text);
				setText(null);
				if (r.ok) onDone?.();
				else setError(r.reason);
			}
		}),
		error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "short",
			role: "alert",
			children: error
		})
	] });
}
function NewGame({ game, label, onDone }) {
	const [failed, setFailed] = import_react.useState(false);
	const [choosing, setChoosing] = import_react.useState(false);
	const [race, setRace] = import_react.useState(null);
	const picked = CONTENT.races.find((r) => r.id === race);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [picked ? /* @__PURE__ */ import_jsx_runtime.jsx(Ask, {
		text: `지금까지의 진행이 사라집니다. ${picked.name}(으)로 새로 시작할까요?`,
		yes: "새로 시작",
		no: "그만두기",
		onNo: () => {
			setRace(null);
			setChoosing(false);
		},
		onYes: () => {
			if (game.restart(picked.id)) onDone?.();
			else {
				setRace(null);
				setFailed(true);
			}
		}
	}) : choosing ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "새로 시작할 종족을 고르세요. 아직 지금 진행은 그대로입니다." }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Races, { onPick: setRace }),
		/* @__PURE__ */ import_jsx_runtime.jsx("button", {
			onClick: () => setChoosing(false),
			children: "그만두기"
		})
	] }) : /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		onClick: () => setChoosing(true),
		children: label
	}), failed && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "short",
		role: "alert",
		children: "기존 저장을 따로 보관하지 못해 시작하지 않았습니다. 저장 공간을 확인해 주세요."
	})] });
}
function Broken({ game }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", { children: "저장을 열지 못했습니다" }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: game.error }),
		/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "기존 저장은 지우지 않았습니다. 게임을 완전히 닫았다가 다시 열어 보세요. 백업이 있으면 불러올 수 있습니다." }),
		/* @__PURE__ */ import_jsx_runtime.jsx(Import, { game }),
		/* @__PURE__ */ import_jsx_runtime.jsx(NewGame, {
			game,
			label: "새 게임으로 시작"
		})
	] });
}
// src/ui/main.tsx
var problems = checkContent(CONTENT);
if (problems.length) throw new Error(problems.join("\n"));
var game = createGame(CONTENT, {
	getItem: (k) => localStorage.getItem(k),
	setItem: (k, v) => localStorage.setItem(k, v),
	removeItem: (k) => localStorage.removeItem(k)
}, () => Date.now(), () => crypto.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0], true);
var loop = () => {
	if (!document.hidden) game.frame();
	requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
document.addEventListener("visibilitychange", () => {
	if (document.hidden) game.save();
});
addEventListener("pagehide", game.save);
navigator.serviceWorker?.register("./sw.js").catch((e) => console.error("오프라인 준비 실패", e));
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(import_react.StrictMode, { children: /* @__PURE__ */ import_jsx_runtime.jsx(App, { game }) }));
