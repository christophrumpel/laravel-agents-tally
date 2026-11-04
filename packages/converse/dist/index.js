// src/message.ts
function e(e) {
	return e.metadata === void 0 ? "complete" : e.metadata.denied === !0 ? "denied" : "error";
}
function t(e) {
	return e.metadata?.denied === !0 ? "denied" : e.error === void 0 ? "complete" : "error";
}
function n(e, t) {
	return h(m(r(e)), t ?? []);
}
function r(e) {
	return e === void 0 ? [] : Array.isArray(e) ? e : i(e.data).reverse();
}
function i(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter((e) => !t.has(e.id) && (t.add(e.id), !0));
}
function a(e) {
	return e.status === "streaming" && e.parts.length === 0;
}
function o(e) {
	let t = e.parts.at(-1);
	return e.status === "streaming" ? t === void 0 || (t.type === "dynamic-tool" || t.type === "provider-tool") && t.state !== "running" : !1;
}
function s(e) {
	return e.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(/[\s_-]+/).filter((e) => e !== "").map((e) => e.charAt(0).toUpperCase() + e.slice(1)).join(" ");
}
function c(e) {
	return e.reduce((e, t) => {
		let n = e.at(-1);
		if (n === void 0 || !l(n.part, t)) return [...e, {
			part: t,
			parts: [t]
		}];
		let r = [...n.parts, t];
		return [...e.slice(0, -1), {
			part: r.findLast(f) ?? t,
			parts: r
		}];
	}, []);
}
function l(e, t) {
	return !u(e) || !u(t) ? !1 : e.type === t.type && e.toolName === t.toolName && d(e) && d(t);
}
function u(e) {
	return e.type === "dynamic-tool" || e.type === "provider-tool";
}
function d(e) {
	return e.state === "running" || e.state === "complete";
}
function f(e) {
	return u(e) && e.state === "running";
}
function p(e, t, n = []) {
	return {
		...T(e, "user"),
		content: t,
		status: "complete",
		parts: [...n, ...t === "" ? [] : [{
			type: "text",
			text: t
		}]]
	};
}
function m(e) {
	let t = [];
	for (let n of e ?? []) n.role === "user" ? t.push({
		...p(n.id, C(n.content), de(n)),
		createdAt: n.createdAt ?? null
	}) : n.role === "tool" ? te(t, n) : n.role === "assistant" && t.push(y(n));
	return t;
}
function h(e, t) {
	if (t.length === 0) return e;
	let n = [...e];
	for (let e of g(t)) {
		let t = e.toolCallId, r = v(n, t);
		if (r === -1) continue;
		let i = n[r], a = i.toolCalls.find((e) => e.id === t);
		n[r] = b({
			...i,
			approvals: [...i.approvals, _(e, a)],
			status: "awaiting_approval"
		}, (e) => e.id === t ? {
			...e,
			state: "awaiting_approval"
		} : e);
	}
	return n;
}
function g(e) {
	return e.filter((e) => typeof e.toolCallId == "string");
}
function _(e, t) {
	return {
		id: e.toolCallId,
		tool: t?.name || (e.metadata?.toolName ?? ""),
		arguments: t?.arguments ?? e.metadata?.input ?? {},
		reason: e.message ?? null
	};
}
function v(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (e[n].toolCalls.some((e) => e.id === t)) return n;
	return -1;
}
function y(e) {
	let t = C(e.content), n = (e.toolCalls ?? []).map((e) => ({
		id: e.id,
		name: e.function.name,
		arguments: w(e.function.arguments),
		result: null,
		state: "error",
		error: null
	})), r = e.parts ?? [], i = {
		...T(e.id, "assistant"),
		content: t,
		status: "complete",
		createdAt: e.createdAt ?? null,
		toolCalls: n,
		usage: e.usage === void 0 ? null : ue(e.usage),
		provider: e.usage?.provider ?? null,
		model: e.usage?.model ?? null
	};
	if (r.length === 0) return {
		...i,
		parts: [...t === "" ? [] : [{
			type: "text",
			text: t
		}], ...n.map(D)]
	};
	let a = r.flatMap((e) => e.type === "reasoning" ? [e.text] : []), o = ee(r, n);
	return {
		...i,
		reasoning: a.join("\n\n"),
		citations: S(o),
		parts: o
	};
}
function ee(e, t) {
	let n = /* @__PURE__ */ new Set();
	return [...re(e.reduce((e, r) => {
		if (r.type === "custom" && r.name === "provider-tool") return ne(e, r.value);
		if (r.type === "custom") return [...e, ce(r)];
		if (r.type !== "tool") return [...e, {
			type: r.type,
			text: r.text
		}];
		let i = t.find((e) => e.id === r.toolCallId);
		return i === void 0 ? e : (n.add(i.id), [...e, D(i)]);
	}, [])), ...t.filter((e) => !n.has(e.id)).map(D)];
}
function te(e, n) {
	let r = n.toolCallId ?? "";
	for (let i = e.length - 1; i >= 0; i--) if (e[i].toolCalls.some((e) => e.id === r)) {
		e[i] = b(e[i], (e) => e.id === r ? {
			...e,
			result: C(n.content),
			state: t(n),
			error: n.error ?? null
		} : e);
		return;
	}
}
function b(e, t) {
	return {
		...e,
		toolCalls: e.toolCalls.map(t),
		parts: e.parts.map((e) => e.type === "dynamic-tool" ? D(t(O(e))) : e)
	};
}
var x = class {
	constructor(e) {
		this.step = 0, this.textSegments = /* @__PURE__ */ new Map(), this.reasoningSegments = /* @__PURE__ */ new Map(), this.partIndexes = {
			text: /* @__PURE__ */ new Map(),
			reasoning: /* @__PURE__ */ new Map()
		}, this.toolCallIndexes = /* @__PURE__ */ new Map(), this.toolCallArguments = /* @__PURE__ */ new Map(), this.message = T(e, "assistant");
	}
	apply(e) {
		switch (e.type) {
			case "RUN_ERROR":
				this.message.status = "error", this.message.error = e.message, this.settleRunningCalls();
				break;
			case "STEP_STARTED":
				this.step += 1;
				break;
			case "TEXT_MESSAGE_START":
				this.startSegment("text", e.messageId);
				break;
			case "TEXT_MESSAGE_CONTENT":
				this.appendSegment("text", e.messageId, e.delta);
				break;
			case "REASONING_MESSAGE_START":
				this.startSegment("reasoning", e.messageId);
				break;
			case "REASONING_MESSAGE_CONTENT":
				this.appendSegment("reasoning", e.messageId, e.delta);
				break;
			case "TEXT_MESSAGE_END":
				this.closeSegment("text", e.messageId);
				break;
			case "REASONING_MESSAGE_END":
				this.closeSegment("reasoning", e.messageId);
				break;
			case "TOOL_CALL_START":
				this.recordToolCall({
					id: e.toolCallId,
					name: e.toolCallName,
					arguments: {},
					result: null,
					state: "running",
					error: null
				});
				break;
			case "TOOL_CALL_ARGS":
				this.toolCallArguments.set(e.toolCallId, (this.toolCallArguments.get(e.toolCallId) ?? "") + e.delta);
				break;
			case "TOOL_CALL_END":
				this.updateToolCall(e.toolCallId, (t) => {
					t.arguments = w(this.toolCallArguments.get(e.toolCallId));
				});
				break;
			case "TOOL_CALL_RESULT":
				this.applyToolCallResult(e);
				break;
			case "RUN_FINISHED":
				this.applyRunFinished(e);
				break;
			case "RUN_CANCELLED":
				this.message.status === "streaming" && (this.message.status = "cancelled"), this.settleRunningCalls();
				break;
			case "CUSTOM": this.applyCustom(e);
		}
		return this;
	}
	startsAnotherMessage(e) {
		if (e.type !== "TEXT_MESSAGE_START" || this.step > 0 || this.textSegments.has(e.messageId)) return !1;
		let t = [...this.textSegments.values()];
		return t.some((e) => e.text !== "") && t.every((e) => e.closed);
	}
	settleRunningCalls() {
		for (let e of this.message.toolCalls) e.state === "running" && this.updateToolCall(e.id, (e) => {
			e.state = "error";
		});
		this.message.parts = re(this.message.parts);
	}
	applyToolCallResult(t) {
		this.updateToolCall(t.toolCallId, (n) => {
			n.result = t.content, n.error = t.metadata?.error ?? null, n.state = e(t);
		}, () => ({
			id: t.toolCallId,
			name: "",
			arguments: {},
			result: null,
			state: "running",
			error: null
		}));
	}
	applyRunFinished(e) {
		for (let t of e.usage ?? []) this.message.usage = me(this.message.usage, ue(t)), this.message.provider = t.provider ?? this.message.provider, this.message.model = t.model ?? this.message.model;
		let t = g(e.outcome?.interrupts ?? []);
		if (t.length === 0) this.message.status === "streaming" && (this.message.status = "complete");
		else {
			this.message.approvals = t.map((e) => _(e, this.toolCallFor(e.toolCallId))), this.message.status = "awaiting_approval";
			for (let e of this.message.approvals) this.updateToolCall(e.id, (e) => {
				e.state = "awaiting_approval";
			});
		}
	}
	applyCustom(e) {
		if (e.name === "provider-tool") {
			this.message.parts = ne(this.message.parts, e.value);
			return;
		}
		let t = ce(e);
		t.type === "source-url" ? (this.message.parts = [...this.message.parts, t], this.message.citations = S(this.message.parts)) : this.recordDataPart(t);
	}
	segmentsFor(e) {
		return e === "text" ? this.textSegments : this.reasoningSegments;
	}
	startSegment(e, t) {
		let n = this.segmentsFor(e), r = n.get(t);
		if (r !== void 0) return r;
		let i = {
			step: this.step,
			text: "",
			closed: !1
		};
		return n.set(t, i), i;
	}
	closeSegment(e, t) {
		let n = this.segmentsFor(e).get(t);
		n !== void 0 && (n.closed = !0);
	}
	openSegment(e, t) {
		let n = this.segmentsFor(e), r = n.get(t);
		if (r === void 0 || !r.closed) return this.startSegment(e, t);
		let i = {
			step: r.step,
			text: "",
			closed: !1
		};
		return n.set(t, i), i;
	}
	appendSegment(e, t, n) {
		let r = this.segmentsFor(e), i = this.openSegment(e, t), a = i.text === "" && n !== "", o = this.hasPartForStep(e, i.step);
		i.text += n, a && !o && (this.partIndexes[e].set(i.step, this.message.parts.length), this.message.parts = [...this.message.parts, {
			type: e,
			text: ""
		}]), e === "text" ? this.message.content = E(r) : this.message.reasoning = E(r), this.updatePartForStep(e, i.step, pe(r, i.step));
	}
	hasPartForStep(e, t) {
		return this.partIndexes[e].has(t);
	}
	updatePartForStep(e, t, n) {
		let r = this.partIndexes[e].get(t);
		if (r === void 0 || this.message.parts[r]?.type !== e) return;
		let i = [...this.message.parts];
		i[r] = {
			type: e,
			text: n
		}, this.message.parts = i;
	}
	recordToolCall(e) {
		this.toolCallIndexes.has(e.id) || (this.toolCallIndexes.set(e.id, this.message.parts.length), this.message.parts = [...this.message.parts, D(e)], this.deriveToolCalls());
	}
	updateToolCall(e, t, n) {
		!this.toolCallIndexes.has(e) && n !== void 0 && this.recordToolCall(n());
		let r = this.toolCallIndexes.get(e);
		if (r === void 0) return;
		let i = [...this.message.parts], a = O(i[r]);
		t(a), i[r] = D(a), this.message.parts = i, this.deriveToolCalls();
	}
	toolCallFor(e) {
		return this.message.toolCalls.find((t) => t.id === e);
	}
	deriveToolCalls() {
		this.message.toolCalls = this.message.parts.filter((e) => e.type === "dynamic-tool").map(O);
	}
	recordDataPart(e) {
		let t = e.id === null ? -1 : this.message.parts.findIndex((t) => t.type === e.type && t.id === e.id);
		if (t === -1) {
			this.message.parts = [...this.message.parts, e];
			return;
		}
		let n = [...this.message.parts];
		n[t] = e, this.message.parts = n;
	}
};
function ne(e, t) {
	let n = e.find((e) => e.type === "provider-tool" && e.id === t.itemId);
	return n === void 0 ? [...e, ie(t)] : e.map((e) => e === n ? ie(t, n) : e);
}
function re(e) {
	return e.map((e) => e.type === "provider-tool" && e.state === "running" ? {
		...e,
		state: "error"
	} : e);
}
function ie(e, t) {
	return {
		type: "provider-tool",
		id: e.itemId,
		provider: e.provider,
		toolName: t?.toolName ?? ae(e),
		state: oe(e),
		data: e.data
	};
}
function ae(e) {
	return typeof e.data.name == "string" ? e.data.name : e.type.replace(/_call$/, "");
}
function oe(e) {
	return se(e) ? "error" : e.status === "result_received" || e.status === "completed" && e.type !== "server_tool_use" ? "complete" : "running";
}
function se(e) {
	if (e.data.status === "failed") return !0;
	let t = e.data.content;
	return typeof t?.type == "string" && t.type.endsWith("_error");
}
function ce(e) {
	return e.name === "citation" ? {
		type: "source-url",
		sourceId: String(e.value.url ?? ""),
		url: String(e.value.url ?? ""),
		title: e.value.title ?? null
	} : {
		type: `data-${e.name}`,
		id: typeof e.value.id == "string" ? e.value.id : null,
		data: e.value
	};
}
function S(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) r.type !== "source-url" || t.has(r.url) || (t.add(r.url), n.push({
		title: r.title,
		url: r.url,
		host: le(r.url)
	}));
	return n;
}
function le(e) {
	try {
		return new URL(e).hostname.replace(/^www\./, "");
	} catch {
		return e;
	}
}
function ue(e) {
	return {
		inputTokens: e.inputTokens ?? null,
		outputTokens: e.outputTokens ?? null,
		totalTokens: e.totalTokens ?? null
	};
}
function C(e) {
	return typeof e == "string" ? e : Array.isArray(e) ? e.filter((e) => e.type === "text").map((e) => e.text ?? "").join("") : "";
}
function de(e) {
	if (!Array.isArray(e.content)) return [];
	let t = [];
	for (let n of e.content) {
		let e = n.source;
		n.type !== "text" && e != null && t.push({
			type: "file",
			filename: n.metadata?.filename ?? "",
			mediaType: e.mimeType ?? null,
			url: e.type === "url" ? e.value : fe(e)
		});
	}
	return t;
}
function fe(e) {
	return e.mimeType ? `data:${e.mimeType};base64,${e.value}` : null;
}
function w(e) {
	if (e === void 0 || e.trim() === "") return {};
	try {
		let t = JSON.parse(e);
		return typeof t == "object" && t ? t : {};
	} catch {
		return {};
	}
}
function T(e, t) {
	return {
		id: e,
		key: e,
		role: t,
		content: "",
		reasoning: "",
		status: t === "user" ? "complete" : "streaming",
		toolCalls: [],
		approvals: [],
		citations: [],
		usage: null,
		error: null,
		provider: null,
		model: null,
		createdAt: null,
		parts: []
	};
}
function pe(e, t) {
	return [...e.values()].filter((e) => e.step === t).map((e) => e.text).join("");
}
function E(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.values()) t.set(n.step, (t.get(n.step) ?? "") + n.text);
	return [...t.values()].filter((e) => e.trim() !== "").join("\n\n");
}
function D(e) {
	return {
		type: "dynamic-tool",
		toolName: e.name,
		toolCallId: e.id,
		state: e.state,
		input: e.arguments,
		output: e.result,
		errorText: e.error
	};
}
function O(e) {
	return {
		id: e.toolCallId,
		name: e.toolName,
		arguments: e.input,
		result: e.output,
		state: e.state,
		error: e.errorText
	};
}
function me(e, t) {
	return e ? {
		inputTokens: (e.inputTokens ?? 0) + (t.inputTokens ?? 0),
		outputTokens: (e.outputTokens ?? 0) + (t.outputTokens ?? 0),
		totalTokens: (e.totalTokens ?? 0) + (t.totalTokens ?? 0)
	} : t;
}
// src/errors.ts
var k = class extends Error {
	constructor(e, t, n = {}, r = [], i = "", a = null, o = null) {
		super(e), this.status = t, this.errors = n, this.approvals = r, this.body = i, this.code = a, this.retryAfter = o, this.name = "ChatRequestError";
	}
	get isApprovalMismatch() {
		return this.code === "approval_mismatch";
	}
}, A = class extends Error {
	constructor(e, t, n) {
		super("The chat thread is already answering another turn."), this.threadId = e, this.runId = t, this.offset = n, this.name = "ChatThreadBusyError";
	}
}, j = class extends Error {
	constructor(e, t = null) {
		super("The chat stream stopped responding."), this.attempts = e, this.reason = t, this.name = "ChatStreamStalledError";
	}
}, M = class extends Error {
	constructor(e) {
		super(`The chat stream sent nothing for ${e}ms.`), this.timeout = e, this.name = "SseStreamIdleError";
	}
};
function N(e) {
	let t = `The chat endpoint failed with status ${e.status}.`, n = Number(e.retryAfter), r = e.retryAfter && Number.isFinite(n) && n > 0 ? n : null;
	try {
		let n = JSON.parse(e.body);
		return new k(n.message || t, e.status, n.errors ?? {}, n.approvals ?? [], e.body, typeof n.code == "string" ? n.code : null, typeof n.retryAfter == "number" ? n.retryAfter : r);
	} catch {
		return new k(t, e.status, {}, [], e.body, null, r);
	}
}
// src/eventStream.ts
var he = class extends Error {
	constructor(e, t) {
		super(t || `The stream request failed with status ${e}.`), this.status = e, this.body = t, this.name = "StreamResponseError";
	}
};
function ge(e) {
	return e instanceof he;
}
var _e = async ({ url: e, method: t = "POST", body: n, signal: r, headers: i, credentials: a, csrfToken: o, csrf: s, onEvent: c, onResponse: l, onParseError: u }) => {
	let d = await fetch(e, P({
		method: t,
		accept: "text/event-stream",
		body: t === "GET" ? void 0 : n ?? {},
		signal: r,
		headers: i,
		credentials: a,
		csrfToken: o,
		csrf: s
	}));
	if (!d.ok) throw new he(d.status, await d.text());
	if (!d.body) throw Error("The stream response has no body to read.");
	let f = d.headers.get("Content-Type") ?? "";
	if (!f.includes("text/event-stream")) throw Error(`Expected a text/event-stream response, received "${f}".`);
	l?.(d), await ve(d.body, (e) => {
		if (r.aborted) return !1;
		let t;
		try {
			t = JSON.parse(e.data);
		} catch (t) {
			return u?.(t, e.data), !0;
		}
		return c(t, e), !0;
	}), r.throwIfAborted();
};
function P({ method: e, accept: t, body: n, signal: r, headers: i, credentials: a, csrfToken: o, csrf: s = I }) {
	let c = {
		method: e,
		signal: r,
		credentials: a ?? "same-origin",
		headers: {
			...n === void 0 || F(n) ? {} : { "Content-Type": "application/json" },
			Accept: t,
			...s({ csrfToken: o }),
			...i
		}
	};
	return n !== void 0 && (c.body = F(n) ? n : JSON.stringify(n)), c;
}
function F(e) {
	return typeof FormData < "u" && e instanceof FormData;
}
function I({ csrfToken: e } = {}) {
	if (e) return { "X-CSRF-TOKEN": e };
	if (typeof document > "u") return {};
	let t = document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content");
	if (t) return { "X-CSRF-TOKEN": t };
	let n = document.cookie.split(";").map((e) => e.trim()).find((e) => e.startsWith("XSRF-TOKEN="));
	return n ? { "X-XSRF-TOKEN": decodeURIComponent(n.slice(11)) } : {};
}
async function ve(e, t) {
	let n = e.getReader(), r = new TextDecoder(), i = "", a = "", o = null;
	try {
		for (;;) {
			let { done: e, value: s } = await n.read();
			if (e) return;
			i += a + r.decode(s, { stream: !0 }), a = "", i.endsWith("\r") && (i = i.slice(0, -1), a = "\r"), i = i.replace(/\r\n?/g, "\n");
			let c = i.indexOf("\n\n");
			for (; c !== -1;) {
				let e = ye(i.slice(0, c));
				if (i = i.slice(c + 2), o = e.id ?? o, e.data !== null && !t({
					event: e.event,
					id: o,
					data: e.data
				})) {
					n.cancel().catch(() => void 0);
					return;
				}
				c = i.indexOf("\n\n");
			}
		}
	} catch (e) {
		throw n.cancel(e).catch(() => void 0), e;
	} finally {
		n.releaseLock();
	}
}
function ye(e) {
	let t = [], n = null, r;
	for (let i of e.split("\n")) {
		if (i === "" || i.startsWith(":")) continue;
		let e = i.indexOf(":"), a = e === -1 ? i : i.slice(0, e), o = e === -1 ? "" : i.slice(e + 1).replace(/^ /, "");
		a === "data" ? t.push(o) : a === "event" ? n = o : a === "id" && !o.includes("\0") && (r = o);
	}
	return {
		event: n,
		id: r,
		data: t.length === 0 ? null : t.join("\n")
	};
}
// src/session.ts
var be = class {
	constructor(e, t, n) {
		this.onChange = n, this.session = e === null || typeof t != "number" ? null : {
			threadId: e,
			offset: t
		};
	}
	current() {
		return this.session;
	}
	begin(e, t) {
		return this.session?.threadId === e || (this.session = {
			threadId: e,
			offset: t
		}, this.onChange(this.session)), this.session;
	}
	advance(e) {
		let t = L(e);
		t !== null && this.catchUp(t);
	}
	restartAt(e) {
		let t = L(e);
		this.session !== null && t !== null && this.moveTo(this.session, t);
	}
	catchUp(e) {
		this.session === null || e <= this.session.offset || this.moveTo(this.session, e);
	}
	clear() {
		this.session !== null && (this.session = null, this.onChange(null));
	}
	moveTo(e, t) {
		this.session = {
			threadId: e.threadId,
			offset: t
		}, this.onChange(this.session);
	}
};
function L(e) {
	return R(e?.id);
}
function R(e) {
	let t = typeof e == "string" && e !== "" ? Number(e) : e;
	return typeof t != "number" || !Number.isInteger(t) ? null : t;
}
// src/resumableConnection.ts
var xe = 5, Se = 250, Ce = ":thread", we = "/stream";
function Te(e, t = {}) {
	let n = () => typeof e == "function" ? e() : e;
	return {
		...t,
		url: () => n().endpoint,
		streamUrl: (e) => De(n(), e)
	};
}
function Ee({ url: e, streamUrl: t, read: n, csrf: r, isResponseFailure: i = ge, onOffset: a, headers: o, credentials: s, csrfToken: c, idleAttempts: l = xe, readIdleTimeout: u }) {
	let d = 0, f = () => ({
		headers: typeof o == "function" ? o() : o,
		credentials: typeof s == "function" ? s() : s,
		csrfToken: typeof c == "function" ? c() : c
	}), p = (e) => i(e), m = async (e, i, o) => {
		let s = null, c = null, l = !1, d = !1, m = null, h = null, g = (t, n, r) => {
			d = !0, o.onEvent(t, n), i.offset = r, l = !0, a?.({
				threadId: e,
				offset: r
			}), d = !1;
		};
		try {
			await n({
				url: Ie(t(e), i.offset, i.bounded),
				method: "GET",
				signal: o.signal,
				...f(),
				csrf: r,
				readIdleTimeout: u,
				onEvent: (e, t) => {
					if (Ne(e, t)) {
						s = Pe(e), c = Fe(e);
						return;
					}
					let n = L(t);
					if (n === null) throw Error("A resumable chat stream frame is missing its SSE id.");
					e.type !== "MESSAGES_SNAPSHOT" && n <= i.offset && n !== h || (h = e.type === "MESSAGES_SNAPSHOT" ? n : null, g(e, t, n));
				}
			});
		} catch (e) {
			if (o.signal.aborted || d) throw e;
			if (!Le(e, p)) throw p(e) ? N(e) : e;
			m = e;
		}
		return s === null ? {
			kind: "incomplete",
			progressed: l,
			failure: m
		} : {
			kind: "caught-up",
			position: s,
			poll: c
		};
	}, h = async (e, t, n) => {
		let r = {
			offset: t,
			bounded: !0
		}, i = 0, o = 0;
		for (;;) {
			n.signal.throwIfAborted();
			let t = d, s = await m(e, r, n);
			if (s.kind === "incomplete") {
				if (o = s.progressed ? 0 : o + 1, o > l) throw new j(o, s.failure);
				await Re(s.progressed ? 0 : i, n.signal), i = s.progressed ? 1 : i + 1;
			} else {
				if (o = 0, i = 0, s.position.offset > r.offset && (r.offset = s.position.offset, a?.({
					threadId: e,
					offset: r.offset
				})), n.onUpToDate?.({
					offset: r.offset,
					live: s.position.live
				}), !s.position.live && d === t) return;
				s.poll === null ? (r.bounded || await V(Math.floor(Math.random() * Se), n.signal), r.bounded = !1) : await V(s.poll, n.signal);
			}
		}
	}, g = async (t) => {
		try {
			return await Ae({
				url: typeof e == "function" ? e() : e,
				body: t.body,
				files: t.files,
				signal: t.signal,
				...f(),
				csrf: r
			});
		} catch (e) {
			throw ke(e) ?? e;
		} finally {
			d += 1;
		}
	};
	return g.cancel = async ({ threadId: e, runId: n }) => {
		let i = await fetch(Oe(t(e), n), P({
			method: "POST",
			accept: "application/json",
			...f(),
			csrf: r
		}));
		if (!i.ok) throw N({
			status: i.status,
			body: await i.text()
		});
	}, g.fetchFile = (e) => fetch(e.url, P({
		method: "GET",
		accept: "*/*",
		signal: e.signal,
		...f(),
		csrf: r
	})), g.attach = (e) => h(e.threadId, e.offset, e), g;
}
function De(e, t) {
	let n = e.streamEndpoint;
	if (typeof n != "string" || n === "") throw Error("The chat payload does not carry a stream endpoint to resume from.");
	return n.replace(Ce, encodeURIComponent(t));
}
function Oe(e, t) {
	return B(e, (e) => {
		if (!e.pathname.endsWith(we)) throw Error("The chat stream route is not one a cancel route can be derived from.");
		e.pathname = `${e.pathname.slice(0, -7)}/runs/${encodeURIComponent(t)}/cancel`, e.search = "";
	});
}
function ke(e) {
	if (!(e instanceof k) || e.status !== 409) return null;
	let t;
	try {
		t = JSON.parse(e.body);
	} catch {
		return null;
	}
	if (!H(t) || typeof t.threadId != "string" || typeof t.runId != "string") return null;
	let n = R(t.offset);
	return n === null ? null : new A(t.threadId, t.runId, n);
}
async function Ae({ url: e, body: t, files: n, signal: r, headers: i, credentials: a, csrfToken: o, csrf: s }) {
	let c = await fetch(e, P({
		method: "POST",
		accept: "application/json",
		body: n.length > 0 ? je(t, n) : t,
		signal: r,
		headers: i,
		credentials: a,
		csrfToken: o,
		csrf: s
	}));
	if (!c.ok) throw N({
		status: c.status,
		body: await c.text(),
		retryAfter: c.headers.get("Retry-After")
	});
	return Me(await c.json());
}
function je(e, t) {
	let n = new FormData();
	z(n, e);
	for (let e of t) n.append("files[]", e, e.name || "file");
	return n;
}
function z(e, t, n = "") {
	if (t != null) {
		if (typeof t == "boolean") e.append(n, t ? "1" : "0");
		else if (typeof t != "object") e.append(n, String(t));
		else for (let [r, i] of Object.entries(t)) z(e, i, n === "" ? r : `${n}[${r}]`);
	}
}
function Me(e) {
	if (!H(e) || typeof e.threadId != "string" || typeof e.runId != "string") throw Error("The chat endpoint did not return an accepted turn.");
	let t = R(e.offset);
	if (t === null) throw Error("The chat endpoint returned an accepted turn without an offset.");
	return {
		threadId: e.threadId,
		runId: e.runId,
		offset: t
	};
}
function Ne(e, t) {
	return t.event === "converse-stream-end";
}
function Pe(e) {
	let t = e, n = H(t) ? R(t.offset) : null;
	if (!H(t) || t.reason !== "up-to-date" || n === null || typeof t.live != "boolean") throw Error("The chat stream sent an invalid converse-stream-end sentinel.");
	return {
		offset: n,
		live: t.live
	};
}
function Fe(e) {
	let t = e.poll;
	return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : null;
}
function Ie(e, t, n) {
	return B(e, (e) => {
		e.searchParams.set("offset", String(t)), e.searchParams.set("follow", n ? "0" : "1");
	});
}
function B(e, t) {
	let n = /^[a-z][a-z0-9+.-]*:/i.test(e), r = new URL(e, "http://localhost");
	return t(r), n ? r.toString() : `${r.pathname}${r.search}${r.hash}`;
}
function Le(e, t) {
	return e instanceof TypeError || e instanceof M ? !0 : t(e) ? e.status === 408 || e.status === 425 || e.status === 429 || e.status >= 500 : !1;
}
async function Re(e, t) {
	let n = Math.min(8e3, 250 * 2 ** e);
	await V(Math.min(8e3, n + Math.floor(Math.random() * n * .25)), t);
}
function V(e, t) {
	return new Promise((n, r) => {
		t.throwIfAborted();
		let i = () => {
			clearTimeout(a), r(t.reason);
		}, a = setTimeout(() => {
			t.removeEventListener("abort", i), n();
		}, e);
		t.addEventListener("abort", i, { once: !0 });
	});
}
function H(e) {
	return typeof e == "object" && !!e;
}
// src/streamReader.ts
var ze = 5e3, U = 45e3, Be = "X-Converse-Follow-Window-Milliseconds";
function Ve(e) {
	return async ({ url: t, method: n, body: r, signal: i, headers: a, credentials: o, csrfToken: s, csrf: c, readIdleTimeout: l, onEvent: u, onResponse: d, onParseError: f }) => {
		let p = new AbortController(), m = l ?? U, h, g, _ = () => {
			clearTimeout(h), h = setTimeout(() => {
				g?.(new M(m)), p.abort();
			}, m);
		}, v = () => p.abort(i.reason);
		i.aborted ? v() : i.addEventListener("abort", v, { once: !0 });
		let y = new Promise((e, t) => {
			g = t;
		});
		return _(), Promise.race([e({
			url: t,
			method: n,
			body: r,
			signal: p.signal,
			headers: a,
			credentials: o,
			csrfToken: s,
			csrf: c,
			onParseError: f,
			onResponse: (e) => {
				m = l ?? He(e.headers), _(), d?.(e);
			},
			onEvent: (e, t) => {
				_(), u(e, t);
			}
		}), y]).catch((e) => {
			throw p.abort(e), e;
		}).finally(() => {
			clearTimeout(h), i.removeEventListener("abort", v);
		});
	};
}
function He(e) {
	let t = Number(e.get(Be));
	return Number.isFinite(t) && t > 0 ? t + ze : U;
}
// src/connection.ts
function Ue(e) {
	let t = Ve(e.read), n = (n, r = {}) => Ee({
		...Te(n, r),
		read: t,
		csrf: e.csrf,
		isResponseFailure: e.isResponseFailure
	});
	return {
		resumableConnection: n,
		connectionFor: (e, t = {}) => n(e, t)
	};
}
var W = Ue({
	read: _e,
	csrf: I,
	isResponseFailure: ge
}), G = W.resumableConnection, We = W.connectionFor;
function Ge(e, t) {
	K(t());
	let n = G(e, {
		headers: () => t().headers,
		credentials: () => t().credentials,
		csrfToken: () => t().csrfToken
	}), r = () => {
		let e = t();
		return K(e), e.connection ?? n;
	}, i = (e) => r()(e);
	return Object.defineProperty(i, "attach", { get: () => {
		let e = r().attach;
		return e === void 0 ? void 0 : (t) => e(t);
	} }), Object.defineProperty(i, "cancel", { get: () => {
		let e = r().cancel;
		return e === void 0 ? void 0 : (t) => e(t);
	} }), Object.defineProperty(i, "fetchFile", { get: () => {
		let e = r().fetchFile;
		return e === void 0 ? void 0 : (t) => e(t);
	} }), i;
}
function K(e) {
	if (e.connection === void 0) return;
	let t = [
		"headers",
		"credentials",
		"csrfToken"
	].filter((t) => e[t] !== void 0);
	if (t.length > 0) throw Error(`A chat given its own [connection] never reads [${t.join(", ")}]. Pass them to the connection instead.`);
}
// src/runAgentInput.ts
function Ke(e, { threadId: t }) {
	return {
		...qe(e),
		threadId: t
	};
}
function qe(e) {
	return "decisions" in e ? {
		messages: [],
		resume: Je(e.decisions)
	} : { messages: [{
		id: e.messageId,
		role: "user",
		content: e.message
	}] };
}
function Je(e) {
	return Object.entries(e).map(([e, t]) => ({
		interruptId: e,
		status: "resolved",
		payload: { approved: t.action === "approve" }
	}));
}
function q(e) {
	return "files" in e ? e.files : [];
}
// src/upload.ts
function Ye(e) {
	return e.map((e) => ({
		part: {
			type: "file",
			filename: e.name,
			mediaType: e.type || null,
			url: URL.createObjectURL(e)
		},
		file: () => Promise.resolve(e)
	}));
}
function Xe(e) {
	for (let t of e) URL.revokeObjectURL(t.part.url);
}
function Ze(e, t = $e) {
	return e.filter(Qe).map((e) => ({
		part: e,
		file: et(e, t)
	}));
}
function Qe(e) {
	return e.type === "file" && e.url !== null;
}
function $e({ url: e, signal: t }) {
	return fetch(e, {
		credentials: "same-origin",
		signal: t
	});
}
function et(e, t) {
	let n = null;
	return (r) => (n === null && (n = tt(e, t, r), n.catch(() => {
		n = null;
	})), n);
}
async function tt(e, t, n) {
	let r = await t({
		url: e.url,
		signal: n
	});
	if (!r.ok) throw Error(`The chat could not fetch "${e.filename}" again.`);
	let i = await r.blob();
	return new File([i], e.filename, { type: e.mediaType ?? i.type });
}
// src/transcript.ts
var nt = class {
	constructor(e) {
		this.config = e, this.turns = [], this.snapshot = null, this.answered = /* @__PURE__ */ new Set(), this.overrides = /* @__PURE__ */ new Map(), this.resolved = /* @__PURE__ */ new Map(), this.continuations = /* @__PURE__ */ new WeakMap(), this.renderedSource = null, this.keys = /* @__PURE__ */ new Map();
	}
	openTurn(e = []) {
		let t = {
			messages: [],
			uploads: e
		};
		return this.turns = [...this.turns, t], t;
	}
	discardTurn(e) {
		this.turns = this.turns.filter((t) => t !== e), this.releaseTurn(e);
	}
	releaseTurn(e) {
		Xe(e.uploads), e.uploads = [];
	}
	releaseStored(e, t) {
		for (let n of this.turns) {
			let r = n.messages.find((e) => e.role === "user");
			r !== void 0 && e.has(r.id) && !t.includes(n) && this.releaseTurn(n);
		}
	}
	discardIfEmpty(e) {
		e.messages.length === 0 && this.discardTurn(e);
	}
	moveToEnd(e) {
		this.turns = [...this.turns.filter((t) => t !== e), e];
	}
	discardStoppedAnswers() {
		for (let e of this.turns) e.messages = e.messages.filter((e) => e.role !== "assistant" || e.status !== "cancelled" && e.status !== "error");
	}
	stored(e = this.config.history?.()) {
		let t = e ?? this.renderSource();
		return this.snapshot === null ? t : [...it(t, this.snapshot), ...this.snapshot];
	}
	renderSource() {
		let { messages: e, interrupts: t } = this.config.source(), r = this.renderedSource;
		return r !== null && r.messages === e && r.interrupts === t ? r.rendered : (this.renderedSource = {
			messages: e,
			interrupts: t,
			rendered: n(e, t)
		}, r !== null && this.carryContinuations(r.rendered, this.renderedSource.rendered), this.renderedSource.rendered);
	}
	carryContinuations(e, t) {
		let n = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = this.continuations.get(t);
			e !== void 0 && n.set(t.id, e);
		}
		for (let e of t) {
			let t = n.get(e.id);
			t !== void 0 && e.status === "awaiting_approval" && this.continuations.set(e, t);
		}
	}
	messages(e, t = [], n = []) {
		let r = this.stored(e), i = new Set(r.map((e) => e.id));
		this.releaseStored(i, n);
		let a = this.turns.filter((e) => !e.messages.some((e) => i.has(e.id))).flatMap((e) => e.messages), o = new Set([...r, ...a].map((e) => this.continuations.get(e)));
		return [...r, ...a.filter((e) => !o.has(e))].map((e) => this.withKey(this.renderContinued(e, t.includes(e) ? { ...e } : e)));
	}
	adoptStoredId(e, t) {
		let n = this.everyMessage().find((n) => n !== e && n.id === t);
		e.id = t, this.keys.set(t, this.keys.get(t) ?? n?.key ?? e.key);
	}
	continueStored(e) {
		let t = this.everyMessage().find((t) => t !== e && t.id === e.id && t.status === "awaiting_approval");
		for (let n = t && this.continuations.get(t); n !== void 0 && n !== e; n = this.continuations.get(n)) t = n;
		t !== void 0 && (this.continuations.set(t, e), this.answered.delete(e.id));
	}
	carries(e) {
		return this.everyMessage().some((t) => e.includes(t.id));
	}
	carriesToolCall(e, t) {
		return this.everyMessage(t).some((t) => t.toolCalls.some((t) => t.id === e));
	}
	everyMessage(e) {
		let t = this.turns.filter((t) => t !== e);
		return [...this.stored(), ...t.flatMap((e) => e.messages)];
	}
	adoptSnapshot(e, t) {
		this.snapshot = m(e), this.answered.clear(), this.overrides.clear(), this.resolved.clear(), this.continuations = /* @__PURE__ */ new WeakMap();
		let n = new Set(t);
		for (let e of this.turns.filter((e) => !n.has(e))) this.releaseTurn(e);
		this.turns = this.turns.filter((e) => n.has(e));
	}
	hasSnapshot() {
		return this.snapshot !== null;
	}
	closeSnapshot(e) {
		this.snapshot !== null && (this.snapshot = h(this.snapshot, e));
	}
	markAnswered(e) {
		this.answered.add(e), this.overrides.delete(e);
	}
	unmarkAnswered(e) {
		this.answered.delete(e);
	}
	restoreApprovals(e, t) {
		this.answered.delete(e), this.overrides.set(e, t);
	}
	recordResolvedCall(t) {
		this.resolved.set(t.toolCallId, {
			result: t.content,
			error: t.metadata?.error ?? null,
			state: e(t)
		});
		let n = this.everyMessage().find((e) => e.toolCalls.some((e) => e.id === t.toolCallId));
		n !== void 0 && !this.overrides.has(n.id) && this.answered.add(n.id);
	}
	forget() {
		for (let e of this.turns) this.releaseTurn(e);
		this.turns = [], this.snapshot = null, this.answered.clear(), this.overrides.clear(), this.resolved.clear(), this.continuations = /* @__PURE__ */ new WeakMap(), this.keys.clear();
	}
	renderContinued(e, t) {
		let n = this.continuations.get(e), r = this.render(t);
		return n === void 0 ? r : J(r, this.continued(n));
	}
	continued(e) {
		let t = this.continuations.get(e);
		return t === void 0 ? this.render(e) : J(this.render(e), this.continued(t));
	}
	withKey(e) {
		let t = this.keys.get(e.id);
		return t === void 0 || t === e.key ? e : {
			...e,
			key: t
		};
	}
	render(e) {
		return this.withResolvedCalls(this.withApprovals(e));
	}
	withApprovals(e) {
		let t = this.overrides.get(e.id);
		return t === void 0 ? e.approvals.length === 0 || !this.answered.has(e.id) ? e : b({
			...e,
			approvals: [],
			status: "approval_responded"
		}, (e) => e.state === "awaiting_approval" ? {
			...e,
			state: "approval_responded"
		} : e) : {
			...e,
			approvals: t,
			status: "awaiting_approval"
		};
	}
	withResolvedCalls(e) {
		return this.resolved.size === 0 || !e.toolCalls.some((e) => this.resolved.has(e.id)) ? e : b(e, (e) => {
			let t = this.resolved.get(e.id);
			return t === void 0 ? e : {
				...e,
				...t
			};
		});
	}
};
function J(e, t) {
	return {
		...t,
		content: rt(e.content, t.content),
		reasoning: rt(e.reasoning, t.reasoning),
		toolCalls: [...e.toolCalls, ...t.toolCalls],
		citations: [...e.citations, ...t.citations],
		createdAt: e.createdAt ?? t.createdAt,
		parts: [...e.parts, ...t.parts]
	};
}
function rt(e, t) {
	return [e, t].filter((e) => e.trim() !== "").join("\n\n");
}
function it(e, t) {
	let n = new Set(t.map((e) => e.id)), r = e.findIndex((e) => n.has(e.id));
	return r === -1 ? [] : e.slice(0, r);
}
function Y(e) {
	for (let t = e.length - 1; t >= 0; t--) if (e[t].status === "awaiting_approval") return e[t];
	return null;
}
// src/chat.ts
var at = [
	"RUN_FINISHED",
	"RUN_ERROR",
	"RUN_CANCELLED"
], ot = [
	"TEXT_MESSAGE_CONTENT",
	"REASONING_MESSAGE_CONTENT",
	"TOOL_CALL_ARGS"
];
function st(e) {
	return ot.includes(e.type);
}
var ct = 250, lt = class {
	constructor(e) {
		this.config = e, this.listeners = /* @__PURE__ */ new Set(), this.status = "ready", this.error = null, this.errorCode = null, this.validationErrors = {}, this.rateLimitWait = null, this.revision = 0, this.active = null, this.observed = null, this.follower = null, this.lastSettledRunId = null, this.mounted = !1, this.notifying = !1, this.snapshot = null, this.snapshotKey = [], this.decisions = {}, this.pending = [], this.lastRun = null, this.sequence = 0, this.storeId = Math.random().toString(36).slice(2, 10), this.cancelling = null, this.transcript = new nt(e), this.serverThreadId = e.source().threadId ?? null, this.session = new be(this.serverThreadId, e.source().offset, (t) => {
			this.revision += 1, e.onSessionChange?.(t);
		});
		let t = this.session.current();
		this.threadId = t?.threadId ?? this.serverThreadId, this.status = t === null ? "ready" : "resuming", this.getState = this.getState.bind(this), this.subscribe = this.subscribe.bind(this), this.syncSource = this.syncSource.bind(this), this.mount = this.mount.bind(this), this.send = this.send.bind(this), this.respond = this.respond.bind(this), this.approve = this.approve.bind(this), this.reject = this.reject.bind(this), this.retry = this.retry.bind(this), this.attach = this.attach.bind(this), this.sync = this.sync.bind(this), this.cancel = this.cancel.bind(this), this.detach = this.detach.bind(this), this.clearError = this.clearError.bind(this);
	}
	getState() {
		let e = this.config.source(), t = this.config.history?.(), n = [
			this.revision,
			e.threadId,
			e.messages,
			e.interrupts,
			e.transcriptPath,
			e.capabilities,
			e.attachments,
			t
		];
		if (this.snapshot !== null && n.every((e, t) => Object.is(e, this.snapshotKey[t]))) return this.snapshot;
		let r = this.messages(t), i = e.transcriptPath ?? null, a = this.status === "resuming" ? [] : Y(r)?.approvals ?? [];
		return this.snapshotKey = n, this.snapshot = {
			messages: r,
			threadId: this.threadId,
			session: this.session.current(),
			status: this.status,
			streaming: this.isStreaming(),
			busy: this.isBusy(),
			error: this.error,
			errorCode: this.errorCode,
			validationErrors: this.validationErrors,
			waitingUntil: this.rateLimitWait?.until ?? null,
			waitingSeconds: this.waitingSeconds(),
			pendingApprovals: a,
			decisions: this.decisionsFor(a),
			queued: this.pending.flatMap(({ fields: e }) => "message" in e ? [{
				id: e.messageId,
				content: e.message,
				files: e.files.map((e) => e.part)
			}] : []),
			can: this.abilities(r),
			infiniteScrollProps: i === null ? null : {
				data: i,
				reverse: !0,
				buffer: ct,
				preserveUrl: !0
			},
			attachments: e.attachments ?? null
		}, this.snapshot;
	}
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	syncSource() {
		let e = this.config.source().threadId ?? null;
		e !== this.serverThreadId && (this.serverThreadId = e, e !== this.threadId && (this.detach(), this.forgetLocalState(), this.threadId = e, this.notify(), this.mounted && this.attach()));
	}
	mount() {
		return typeof window < "u" && (this.mounted = !0, this.attach()), () => {
			this.mounted = !1, this.detach();
		};
	}
	async send(e, { files: t = [] } = {}) {
		let n = e.trim();
		if (n === "" && t.length === 0) return !1;
		let r = Ye(t), i = this.localId("user"), a = this.transcript.openTurn(r);
		a.messages = [p(i, n, r.map((e) => e.part))];
		let o = {
			message: n,
			messageId: i,
			files: r
		};
		if (!this.isBusy() && this.pending.length === 0 && this.rateLimitWait === null) return this.notify(), this.run(o, a);
		if (!this.isBusy()) return this.pending = [...this.pending, {
			turn: a,
			fields: o,
			options: {}
		}], this.rateLimitWait === null ? this.clearError() : this.notify(), !0;
		let s = this.queueBehavior();
		return s === "drop" ? (this.transcript.discardTurn(a), this.notify(), !1) : (this.pending = [...this.pending, {
			turn: a,
			fields: o,
			options: {}
		}], this.notify(), s === "interrupt" && await this.cancel(), !0);
	}
	async respond(e) {
		if (this.isBusy() || Object.keys(e).length === 0) return;
		let t = Y(this.messages());
		this.decisions = {};
		let n = t?.approvals ?? [];
		t !== null && this.transcript.markAnswered(t.id), await this.run({ decisions: e }, this.transcript.openTurn(), {
			respondingTo: t?.id,
			resolving: n.map((e) => e.id)
		});
	}
	approve(e) {
		return this.decide(e, { action: "approve" });
	}
	reject(e) {
		return this.decide(e, { action: "reject" });
	}
	decide(e, t) {
		let n = Y(this.messages())?.approvals ?? [];
		return this.isBusy() || !n.some(({ id: t }) => t === e) ? this.respond({ [e]: t }) : (this.decisions = {
			...this.decisionsFor(n),
			[e]: t
		}, n.some(({ id: e }) => this.decisions[e] === void 0) ? (this.notify(), Promise.resolve()) : this.respond(this.decisions));
	}
	decisionsFor(e) {
		return Object.fromEntries(e.flatMap(({ id: e }) => this.decisions[e] === void 0 ? [] : [[e, this.decisions[e]]]));
	}
	async retry() {
		if (this.isBusy()) return;
		let e = this.retryableRun();
		if (e !== null) {
			e.turn.messages = e.turn.messages.filter((e) => e.role !== "assistant"), await this.run(e.fields, e.turn, e.options);
			return;
		}
		let t = this.pending.length === 0 ? dt(this.messages()) : null;
		t !== null && (this.transcript.discardStoppedAnswers(), await this.run({
			message: t.content,
			messageId: t.id,
			files: Ze(t.parts, this.config.connection.fetchFile)
		}, this.transcript.openTurn()));
	}
	attach() {
		if (this.active !== null && !this.active.controller.signal.aborted) return Promise.resolve();
		let e = this.config.source();
		typeof e.threadId == "string" && typeof e.offset == "number" && this.session.begin(e.threadId, e.offset);
		let t = this.session.current(), n = this.config.connection.attach;
		return n === void 0 || t === null ? (this.settleResuming(), Promise.resolve()) : (this.follower?.threadId !== t.threadId && this.status === "ready" && this.active === null && (this.status = "resuming", this.notify()), this.follow(n, t));
	}
	sync() {
		let e = this.session.current(), t = this.config.connection.attach;
		return t === void 0 || e === null ? Promise.resolve() : this.follower === null ? this.active === null ? this.follow(t, e) : Promise.resolve() : this.follower.caughtUp;
	}
	async cancel() {
		let e = this.active, t = this.config.connection.cancel;
		if (e === null) {
			let e = this.observed?.run ?? null;
			t !== void 0 && e !== null && await this.requestCancel(t, e);
			return;
		}
		let n = e.state;
		if (t === void 0 || n.kind === "preparing") {
			e.controller.abort();
			return;
		}
		let r = await this.acceptedRun(n);
		r !== null && this.isLive(e) && await this.requestCancel(t, r);
	}
	detach() {
		this.active?.controller.abort(), this.stopFollowing();
	}
	clearError() {
		this.clearErrors(), this.status === "error" && (this.status = "ready", this.drain()), this.notify();
	}
	async run(e, t, n = {}) {
		let r = {
			render: this.renderRun(t, n.resolving),
			controller: new AbortController(),
			state: q(e).length > 0 ? { kind: "preparing" } : {
				kind: "submitting",
				waiting: []
			}
		};
		this.clearErrors(), this.status = "submitted", this.active = r, this.lastRun = {
			fields: e,
			turn: t,
			options: n
		}, t.messages = [...t.messages, r.render.answer.message], this.notify();
		try {
			await this.transport(e, r), await this.finishRun(r);
		} catch (t) {
			if (t instanceof A && this.isLive(r)) return this.rejoin(t, e, r, n);
			if (t instanceof k && t.retryAfter !== null && this.isLive(r)) return this.waitToResend(t, t.retryAfter, e, r, n);
			this.handleFailure(t, r, n.respondingTo);
		} finally {
			this.releaseWaiting(r), this.isLive(r) && (this.active = null), this.pending.some((e) => e.turn === t) || this.transcript.discardIfEmpty(t), this.releaseHeld();
		}
		return !0;
	}
	rejoin(e, t, n, r) {
		let i = this.config.connection.attach;
		if (i === void 0) return this.answerAgain(r.respondingTo), this.handleFailure(e, n), !0;
		let a = this.queueBehavior(), o = a === "drop" ? null : this.waitingTurn(t, n);
		this.lastRun = null, o === null ? (n.render.turn.messages = [], this.answerAgain(r.respondingTo)) : this.pending = [{
			turn: o,
			fields: t,
			options: r
		}, ...this.pending];
		let s = this.session.begin(e.threadId, e.offset);
		this.threadId = e.threadId;
		let c = this.lastSettledRunId === e.runId, l = c ? null : this.observed ?? this.observe();
		l !== null && l.run === null && (l.run = {
			threadId: e.threadId,
			runId: e.runId
		}), o !== null && this.transcript.moveToEnd(o), this.status = c ? "ready" : "streaming", this.notify(), this.follow(i, s);
		let u = this.config.connection.cancel;
		return o !== null && a === "interrupt" && u !== void 0 && this.requestCancel(u, e), c && queueMicrotask(() => void this.drain()), o !== null;
	}
	waitToResend(e, t, n, r, i) {
		return this.pending = [{
			turn: this.waitingTurn(n, r),
			fields: n,
			options: i
		}, ...this.pending], this.lastRun = null, this.waitFor(t), this.error = e.message, this.errorCode = e.code, this.validationErrors = {}, this.status = "ready", this.notify(), this.config.onError?.(e), !0;
	}
	waitingTurn(e, t) {
		let n = t.render.turn;
		return "message" in e ? (n.messages = n.messages.filter((e) => e !== t.render.answer.message), n) : (n.messages = [], this.transcript.openTurn());
	}
	answerAgain(e) {
		e !== void 0 && this.transcript.unmarkAnswered(e);
	}
	async finishRun(e) {
		this.isLive(e) && this.status !== "error" && (this.status = "ready", this.notify(), e.render.turn.messages.includes(e.render.answer.message) && this.config.onFinish?.(e.render.answer.message), await this.drain());
	}
	async resolveFiles(e, t) {
		let n = await Promise.all(q(e).map((e) => e.file(t.controller.signal)));
		return t.controller.signal.throwIfAborted(), t.state = {
			kind: "submitting",
			waiting: []
		}, n;
	}
	async transport(e, t) {
		let n = t.state.kind === "preparing" ? await this.resolveFiles(e, t) : [], r = await this.config.connection({
			signal: t.controller.signal,
			body: Ke(e, { threadId: this.threadId }),
			files: n,
			onEvent: (e, n) => {
				this.isFresh(n, t.render) && this.handleEvent(e, t);
			}
		});
		if (r === void 0) return;
		let i = this.config.connection.attach;
		if (i === void 0) throw Error("The chat connection accepted the turn, but has no attach to read its answer with.");
		let a = this.session.begin(r.threadId, r.offset), o = this.recordAccepted(r, t);
		this.follow(i, a), this.releaseHeld(), await o;
	}
	recordAccepted(e, t) {
		let n = t.controller.signal, r = new Promise((r, i) => {
			let a = (e) => e === void 0 ? r() : i(e);
			this.moveRun(t, {
				kind: "accepted",
				run: {
					threadId: e.threadId,
					runId: e.runId
				},
				offset: e.offset,
				settle: a
			}), n.aborted ? a(n.reason) : n.addEventListener("abort", () => a(n.reason), { once: !0 });
		});
		return this.threadId = e.threadId, this.notify(), r;
	}
	follow(e, t) {
		let n = t.threadId, r = this.follower;
		if (r?.threadId === n && r.reading) return r.caughtUp;
		let i = r?.threadId === n;
		i || this.stopFollowing();
		let a = null, o = {
			threadId: n,
			controller: new AbortController(),
			caughtUp: new Promise((e) => a = e),
			markCaughtUp: () => a?.(),
			reading: !0,
			backlog: i ? r.backlog.filter((e) => e.kind !== "end") : []
		};
		return this.follower = o, this.threadId = n, e({
			threadId: n,
			offset: t.offset,
			signal: o.controller.signal,
			onEvent: (e, t) => this.handleFollowedEvent(e, o, t),
			onUpToDate: (e) => this.handleUpToDate(e, o)
		}).then(() => this.endFollowing(o, null), (e) => this.endFollowing(o, e)), o.caughtUp;
	}
	stopFollowing() {
		let e = this.follower;
		e !== null && (this.follower = null, e.controller.abort(), e.markCaughtUp(), this.dropObserved());
	}
	endFollowing(e, t) {
		this.follower === e && (e.reading = !1, e.markCaughtUp(), this.deliver(e, {
			kind: "end",
			thrown: t
		}));
	}
	finishFollowing(e) {
		this.follower = null, e === null ? (this.settleActive(), this.settleShown()) : this.failFollowing(e);
	}
	failFollowing(e) {
		let t = e instanceof Error ? e : /* @__PURE__ */ Error("The chat stream failed.");
		this.active === null ? (this.observed?.render.answer.apply({
			type: "RUN_ERROR",
			message: t.message
		}), this.observed = null, this.fail(t, t instanceof k ? t.code : null)) : this.settleActive(t);
	}
	handleFollowedEvent(e, t, n) {
		this.follower === t && (e.type === "MESSAGES_SNAPSHOT" ? this.session.restartAt(n) : this.session.advance(n), this.deliver(t, {
			kind: "event",
			event: e,
			frame: n
		}));
	}
	handleUpToDate(e, t) {
		this.follower === t && (this.session.catchUp(e.offset), t.markCaughtUp(), this.deliver(t, {
			kind: "position",
			position: e
		}));
	}
	deliver(e, t) {
		e.backlog = [...e.backlog, t], this.releaseHeld();
	}
	releaseHeld() {
		let e = this.follower;
		if (e !== null) for (; this.follower === e && !this.isHolding() && e.backlog.length > 0;) {
			let [t, ...n] = e.backlog;
			e.backlog = n, this.applyDelivery(t);
		}
	}
	isHolding() {
		return this.active !== null && this.active.state.kind !== "accepted";
	}
	applyDelivery(e) {
		switch (e.kind) {
			case "event":
				this.routeEvent(e.event, e.frame);
				return;
			case "position":
				this.applyPosition(e.position);
				return;
			case "end": this.finishFollowing(e.thrown);
		}
	}
	routeEvent(e, t) {
		let n = this.active?.state, r = L(t);
		if (this.active !== null && n?.kind === "accepted" && (r === null || r > n.offset)) {
			this.handleEvent(e, this.active), at.includes(e.type) && (this.moveRun(this.active, {
				kind: "settled",
				run: n.run
			}), n.settle());
			return;
		}
		let i = this.observed ?? this.observe();
		this.handleEvent(e, i), at.includes(e.type) && this.settleObserved(i);
	}
	applyPosition(e) {
		e.live ? (this.active === null && this.observed === null && this.observe(), (this.status === "resuming" || this.status === "ready" && this.active === null) && (this.status = "streaming", this.notify())) : this.settleShown();
	}
	settleShown() {
		this.observed === null ? this.settleResuming() : this.settleObserved(this.observed);
	}
	observe() {
		let e = {
			render: this.renderRun(this.transcript.openTurn()),
			run: null
		};
		this.observed = e;
		for (let e of [this.active?.render.turn, ...this.pending.map((e) => e.turn)]) e !== void 0 && this.transcript.moveToEnd(e);
		return e;
	}
	settleObserved(e) {
		if (this.observed !== e) return;
		let t = e.render;
		this.observed = null, this.lastSettledRunId = e.run?.runId ?? null, this.transcript.discardIfEmpty(t.turn), this.active !== null || this.status === "error" ? this.notify() : (this.status = "ready", this.notify(), t.turn.messages.includes(t.answer.message) && this.config.onFinish?.(t.answer.message), this.drain());
	}
	dropObserved() {
		let e = this.observed;
		e !== null && (this.observed = null, this.transcript.discardIfEmpty(e.render.turn), this.active === null && this.isBusy() && (this.status = "ready"), this.notify());
	}
	renderRun(e, t = []) {
		return {
			turn: e,
			answer: new x(this.localId("assistant")),
			resolving: new Set(t),
			snapshot: !1,
			prompts: /* @__PURE__ */ new Map(),
			storedReplies: /* @__PURE__ */ new Set(),
			lastSequence: -1
		};
	}
	handleEvent(e, t) {
		let n = t.render;
		(this.status === "submitted" || this.status === "resuming" || this.status === "ready" && t === this.observed) && (this.status = "streaming"), e.type === "MESSAGES_SNAPSHOT" ? this.applySnapshot(e, n) : this.handlePromptFrame(e, n) || this.isStoredReply(e, n) || e.type === "RUN_FINISHED" && (this.adoptStoredIds(e.messageId, e.userMessageId, n), this.finishSnapshot(e, n)) || (e.type === "RUN_STARTED" ? (this.threadId = e.threadId, this.recordRun({
			threadId: e.threadId,
			runId: e.runId
		}, t), this.notify()) : e.type === "RUN_ERROR" ? this.recordRunError(e, t) : (n.answer.startsAnotherMessage(e) && this.startAnotherAnswer(n), this.resolvesPausedCall(e, t) ? this.recordResolvedCall(e) : (n.answer.apply(e), this.revealAnswer(n)), this.config.onEvent?.(e), st(e) ? this.notifyStreamed() : (this.notify(), e.type === "TOOL_CALL_RESULT" && this.reportToolResult(e.toolCallId))));
	}
	recordRunError(e, t) {
		t.render.answer.apply(e), this.revealAnswer(t.render), this.config.onEvent?.(e), (this.isLive(t) || t === this.observed && this.active === null) && this.fail(Error(e.message), e.code ?? null);
	}
	applySnapshot(e, t) {
		t.snapshot = !0;
		let n = [
			t.turn,
			this.active?.render.turn,
			...this.pending.map((e) => e.turn)
		];
		this.transcript.adoptSnapshot(e.messages, n.filter((e) => e !== void 0)), this.transcript.releaseTurn(t.turn), t.turn.messages = [], t.prompts.clear(), t.storedReplies.clear(), t.answer = new x(this.localId("assistant")), this.notify();
	}
	finishSnapshot(e, t) {
		return !t.snapshot || !this.transcript.hasSnapshot() || pt(t.answer.message) ? !1 : (this.transcript.closeSnapshot(e.outcome?.interrupts ?? []), this.config.onEvent?.(e), this.notify(), !0);
	}
	handlePromptFrame(e, t) {
		return e.type === "TEXT_MESSAGE_START" && e.role === "user" ? (this.recordPrompt(e, t), this.notify(), !0) : e.type !== "TEXT_MESSAGE_CONTENT" && e.type !== "TEXT_MESSAGE_END" || !t.prompts.has(e.messageId) ? !1 : (e.type === "TEXT_MESSAGE_CONTENT" && (this.appendPrompt(e.messageId, e.delta, t), this.notifyStreamed()), !0);
	}
	isStoredReply(e, t) {
		return e.type !== "TEXT_MESSAGE_START" && e.type !== "TEXT_MESSAGE_CONTENT" && e.type !== "TEXT_MESSAGE_END" ? !1 : (e.type === "TEXT_MESSAGE_START" && this.transcript.stored().some((t) => t.id === e.messageId) && t.storedReplies.add(e.messageId), t.storedReplies.has(e.messageId));
	}
	recordPrompt(e, t) {
		if (t.prompts.has(e.messageId)) return;
		let n = e.clientMessageId === void 0 ? [e.messageId] : [e.messageId, e.clientMessageId], r = this.transcript.carries(n) ? null : p(e.messageId, "");
		t.prompts.set(e.messageId, r), r !== null && (t.turn.messages = [...t.turn.messages, r]);
	}
	appendPrompt(e, t, n) {
		let r = n.prompts.get(e) ?? null;
		if (r === null) return;
		let i = p(e, r.content + t);
		n.prompts.set(e, i), n.turn.messages = n.turn.messages.map((e) => e === r ? i : e);
	}
	startAnotherAnswer(e) {
		e.answer.message.status = "complete", e.answer = new x(this.localId("assistant"));
	}
	revealAnswer(e) {
		!e.turn.messages.includes(e.answer.message) && pt(e.answer.message) && (e.turn.messages = [...e.turn.messages, e.answer.message]);
	}
	settleResuming() {
		this.status === "resuming" && (this.status = "ready", this.notify(), this.drain());
	}
	isFresh(e, t) {
		let n = L(e);
		return n === null ? !0 : n <= t.lastSequence ? !1 : (t.lastSequence = n, !0);
	}
	recordRun(e, t) {
		"state" in t ? t.state.kind === "submitting" && this.moveRun(t, {
			kind: "inline",
			run: e
		}) : t.run = e;
	}
	moveRun(e, t) {
		let n = e.state;
		if (e.state = t, n.kind === "submitting") for (let e of n.waiting) e(t.run);
	}
	settleActive(e) {
		this.active?.state.kind === "accepted" && this.active.state.settle(e);
	}
	acceptedRun(e) {
		return e.kind === "submitting" ? new Promise((t) => {
			e.waiting = [...e.waiting, t];
		}) : Promise.resolve(e.run);
	}
	releaseWaiting(e) {
		let t = e.state;
		if (t.kind !== "submitting") return;
		let n = t.waiting;
		t.waiting = [];
		for (let e of n) e(null);
	}
	requestCancel(e, t) {
		if (this.cancelling?.runId === t.runId) return this.cancelling.request;
		let n = e({
			threadId: t.threadId,
			runId: t.runId
		}).catch((e) => this.handleCancelFailure(e)).finally(() => {
			this.cancelling?.runId === t.runId && (this.cancelling = null);
		});
		return this.cancelling = {
			runId: t.runId,
			request: n
		}, n;
	}
	handleCancelFailure(e) {
		let t = e instanceof Error ? e : /* @__PURE__ */ Error("The chat run could not be stopped.");
		this.error = t.message, this.errorCode = null, this.notify(), this.config.onError?.(t);
	}
	adoptStoredIds(e, t, n) {
		if (typeof e == "string" && (this.transcript.adoptStoredId(n.answer.message, e), this.transcript.continueStored(n.answer.message)), typeof t != "string") return;
		let r = n.turn.messages.find((e) => e.role === "user");
		r !== void 0 && this.transcript.adoptStoredId(r, t);
	}
	resolvesPausedCall(e, t) {
		switch (e.type) {
			case "TOOL_CALL_START":
			case "TOOL_CALL_ARGS":
			case "TOOL_CALL_END":
			case "TOOL_CALL_RESULT": return t.render.resolving.has(e.toolCallId) || t === this.observed && this.transcript.carriesToolCall(e.toolCallId, t.render.turn);
			default: return !1;
		}
	}
	recordResolvedCall(e) {
		e.type === "TOOL_CALL_RESULT" && this.transcript.recordResolvedCall(e);
	}
	reportToolResult(e) {
		let t = this.messages(this.config.history?.()).flatMap((e) => e.parts).find((t) => t.type === "dynamic-tool" && t.toolCallId === e);
		t !== void 0 && this.config.onToolResult?.(t);
	}
	messages(e) {
		let t = [this.active?.render.answer.message, this.observed?.render.answer.message], n = [this.active?.render.turn, ...this.pending.map((e) => e.turn)];
		return this.transcript.messages(e, t.filter((e) => e !== void 0), n.filter((e) => e !== void 0));
	}
	retryableRun() {
		return this.lastRun === null || this.lastRun.turn.messages.some((e) => e.role === "assistant" && !ft(e)) ? null : this.lastRun;
	}
	abilities(e) {
		let t = this.config.source().capabilities ?? {}, n = this.status === "resuming";
		return {
			approve: !n && t.approvals === !0,
			stream: !n && t.streaming !== !1,
			retry: t.retry === !0 && !this.isBusy() && (this.retryableRun() !== null || this.pending.length === 0 && dt(e) !== null)
		};
	}
	async drain() {
		if (this.status === "error" || this.isBusy() || this.rateLimitWait !== null || this.pending.length === 0) return;
		let [e, ...t] = this.pending;
		this.pending = t, await this.run(e.fields, e.turn, e.options);
	}
	queueBehavior() {
		return (typeof this.config.queue == "function" ? this.config.queue() : this.config.queue) ?? "queue";
	}
	handleFailure(e, t, n) {
		let r = t.render.answer.message, i = this.isLive(t);
		if (e instanceof DOMException && e.name === "AbortError") {
			let e = r.content !== "";
			if (r.status = e ? "complete" : "error", e || (r.error = "Canceled."), !i) return;
			this.status = "ready", this.notify(), this.drain();
			return;
		}
		let a = e instanceof Error ? e : /* @__PURE__ */ Error("The chat request failed.");
		r.status = "error", r.error = a.message, i && (a instanceof k ? this.failRequest(a, n) : this.fail(a, null));
	}
	failRequest(e, t) {
		e.isApprovalMismatch && this.settleMismatch(e.approvals, t), this.fail(e, e.code, e.errors);
	}
	waitFor(e) {
		this.stopWaiting(), this.rateLimitWait = {
			until: Date.now() + e * 1e3,
			timer: setTimeout(() => {
				this.stopWaiting(), this.notify(), this.drain();
			}, e * 1e3),
			ticker: setInterval(() => this.notify(), 1e3)
		};
	}
	stopWaiting() {
		this.rateLimitWait !== null && (clearTimeout(this.rateLimitWait.timer), clearInterval(this.rateLimitWait.ticker), this.rateLimitWait = null);
	}
	waitingSeconds() {
		return this.rateLimitWait === null ? null : Math.max(0, Math.ceil((this.rateLimitWait.until - Date.now()) / 1e3));
	}
	settleMismatch(e, t) {
		this.lastRun = null, e.length > 0 ? this.restoreApprovals(t, e) : queueMicrotask(() => void this.sync());
	}
	fail(e, t, n = {}) {
		this.error = e.message, this.errorCode = t, this.validationErrors = n, this.status = "error", this.notify(), this.config.onError?.(e);
	}
	clearErrors() {
		this.error = null, this.errorCode = null, this.validationErrors = {};
	}
	isLive(e) {
		return this.active === e;
	}
	restoreApprovals(e, t) {
		e !== void 0 && this.transcript.restoreApprovals(e, t);
	}
	isStreaming() {
		return this.status === "submitted" || this.status === "streaming";
	}
	isBusy() {
		return this.isStreaming() || this.status === "resuming";
	}
	forgetLocalState() {
		this.transcript.forget(), this.pending = [], this.lastRun = null, this.observed = null, this.lastSettledRunId = null, this.clearErrors(), this.status = "ready", this.session.clear();
	}
	localId(e) {
		return this.sequence += 1, `${this.config.scope ?? "chat"}-${this.storeId}-${e}-${this.sequence}`;
	}
	notify() {
		this.revision += 1, this.notifying = !1;
		for (let e of this.listeners) e();
	}
	notifyStreamed() {
		this.revision += 1, !this.notifying && (this.notifying = !0, queueMicrotask(() => {
			if (this.notifying) {
				this.notifying = !1;
				for (let e of this.listeners) e();
			}
		}));
	}
};
function ut(e) {
	return new lt(e);
}
function dt(e) {
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t];
		if (n.role === "user") return n;
		if (!ft(n)) return null;
	}
	return null;
}
function ft(e) {
	return e.status === "cancelled" || e.status === "error";
}
function pt(e) {
	return e.parts.length > 0 || e.content !== "" || e.approvals.length > 0 || e.toolCalls.length > 0 || e.error !== null || e.status === "cancelled";
}
// src/attachmentPolicy.ts
function mt(e, t, n) {
	return t >= n.maxFiles ? `The turn may carry at most ${n.maxFiles} ${n.maxFiles === 1 ? "attachment" : "attachments"}.` : e.size > n.maxBytes ? `The attachment may not be larger than ${vt(n.maxBytes)}.` : e.type === "" || gt(e.type) || n.mimeTypes.some((t) => _t(t, e.type)) ? null : "The attachment type is not allowed.";
}
function ht(e) {
	return e === null ? "" : e.mimeTypes.join(",");
}
function gt(e) {
	return e.startsWith("text/") || /[/+](json|xml)$/i.test(e);
}
function _t(e, t) {
	let n = e.split("*").map((e) => e.replace(/[.+?^${}()|[\]\\/]/g, "\\$&")).join(".*");
	return RegExp(`^${n}$`, "i").test(t.split(";")[0].trim());
}
function vt(e) {
	let t = [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	], n = e, r = 0;
	for (; n / 1024 > .9 && r < t.length - 1;) n /= 1024, r += 1;
	return `${Math.round(n)} ${t[r]}`;
}
// src/composer.ts
var yt = class {
	constructor(e) {
		this.config = e, this.listeners = /* @__PURE__ */ new Set(), this.draft = {
			text: "",
			files: []
		}, this.rejected = [], this.getDraft = this.getDraft.bind(this), this.setDraft = this.setDraft.bind(this), this.getFiles = this.getFiles.bind(this), this.getRejectedFiles = this.getRejectedFiles.bind(this), this.getAccept = this.getAccept.bind(this), this.addFiles = this.addFiles.bind(this), this.removeFile = this.removeFile.bind(this), this.submit = this.submit.bind(this), this.clear = this.clear.bind(this), this.subscribe = this.subscribe.bind(this);
	}
	getDraft() {
		return this.draft.text;
	}
	setDraft(e) {
		this.update({ text: e });
	}
	getFiles() {
		return this.draft.files;
	}
	getRejectedFiles() {
		return this.rejected;
	}
	getAccept() {
		return ht(this.config.chat.getState().attachments);
	}
	addFiles(e) {
		let t = this.config.chat.getState().attachments, n = [...this.draft.files], r = [];
		for (let i of Array.from(e)) {
			if (n.includes(i)) continue;
			let e = t === null ? null : mt(i, n.length, t);
			e === null ? n.push(i) : r.push({
				file: i,
				reason: e
			});
		}
		this.update({ files: n }, r);
	}
	removeFile(e) {
		this.update({ files: this.draft.files.filter((t) => t !== e) });
	}
	submit(e, t = {}) {
		let n = this.outgoing(e, t.files ?? []);
		if (n.text.trim() === "" && n.files.length === 0) return;
		let r = e === void 0 ? this.draft : null;
		r !== null && this.clear();
		let { busy: i, waitingUntil: a } = this.config.chat.getState(), o = i || a !== null;
		this.deliver(n, r), o || this.config.beginTurn?.();
	}
	async deliver(e, t) {
		!await this.config.chat.send(e.text, { files: e.files }) && t !== null && this.restore(t);
	}
	outgoing(e, t) {
		return e === void 0 ? {
			text: this.draft.text,
			files: bt([...this.draft.files, ...t])
		} : {
			text: e,
			files: t
		};
	}
	restore(e) {
		this.update({
			text: this.draft.text === "" ? e.text : this.draft.text,
			files: bt([...e.files, ...this.draft.files])
		});
	}
	clear() {
		this.update({
			text: "",
			files: []
		}, []);
	}
	update(e, t = this.rejected) {
		let n = e.text ?? this.draft.text, r = e.files ?? this.draft.files, i = !xt(r, this.draft.files), a = !St(t, this.rejected);
		(n !== this.draft.text || i || a) && (this.draft = {
			text: n,
			files: i ? r : this.draft.files
		}, this.rejected = a ? t : this.rejected, this.notify());
	}
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	notify() {
		for (let e of this.listeners) e();
	}
};
function bt(e) {
	return e.filter((t, n) => e.indexOf(t) === n);
}
function xt(e, t) {
	return e.length === t.length && e.every((e, n) => e === t[n]);
}
function St(e, t) {
	return e.length === t.length && e.every((e, n) => e.file === t[n].file && e.reason === t[n].reason);
}
function Ct(e) {
	return new yt(e);
}
// src/markdown.ts
var wt = /^(https?:|mailto:)/i, X = "", Tt = /\uE000(\d+)\uE000/g, Z = "", Et = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/, Dt = /^[\s|:-]*$/;
function Ot(e) {
	let t = Ft(e).split("\n"), n = [], r = [], i = null, a = !1, o = null, s = [], c = null, l = () => {
		r.length > 0 && (n.push(`<p>${$(r.join(" "))}</p>`), r = []);
	}, u = () => {
		i &&= (n.push(`</${i}>`), null);
	}, d = () => {
		a &&= (n.push("</blockquote>"), !1);
	}, f = () => {
		c &&= (n.push(Pt(c)), null);
	}, p = () => {
		l(), u(), d(), f();
	};
	for (let e = 0; e < t.length; e++) {
		let d = t[e], m = /^(```+|~~~+)\s*([^`~\s]*)$/.exec(d.trim());
		if (o !== null && m !== null && m[1].startsWith(o[0])) {
			n.push(`<pre><code>${s.join("\n")}</code></pre>`), o = null, s = [];
			continue;
		}
		if (o !== null) {
			s.push(d);
			continue;
		}
		if (m) {
			p(), o = m[1];
			continue;
		}
		if (c && kt(d)) {
			(e < t.length - 1 || !/^[\s|]*$/.test(d)) && c.rows.push(Q(d));
			continue;
		}
		if (f(), d.trim() === "") {
			p();
			continue;
		}
		let h = /^(#{1,6})\s+(\S.*|)$/.exec(d);
		if (h) {
			p();
			let e = h[1].length;
			n.push(`<h${e}>${$(h[2])}</h${e}>`);
			continue;
		}
		if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(d)) {
			p(), n.push("<hr>");
			continue;
		}
		let g = /^\s*&gt;\s?(.*)$/.exec(d);
		if (g) {
			l(), u(), a ||= (n.push("<blockquote>"), !0), n.push(`<p>${$(g[1])}</p>`);
			continue;
		}
		let _ = /^\s*([-*+]|\d+[.)])\s+(\S.*|)$/.exec(d);
		if (_) {
			l();
			let e = /^\d/.test(_[1]) ? "ol" : "ul";
			i !== e && (u(), n.push(`<${e}>`), i = e), n.push(`<li>${$(_[2])}</li>`);
			continue;
		}
		let v = kt(d) ? At(d, t[e + 1]) : null;
		if (v) p(), c = {
			alignments: v,
			header: Q(d),
			rows: []
		}, e += 1;
		else {
			if (Mt(t, e)) {
				p();
				let e = Q(d);
				e.some((e) => e !== "") && (c = {
					alignments: e.map(() => null),
					header: e,
					rows: []
				});
				break;
			}
			if (i && n[n.length - 1]?.startsWith("<li>")) {
				let e = n.pop();
				n.push(`${e.slice(0, -5)} ${$(d.trim())}</li>`);
			} else u(), r.push(d.trim());
		}
	}
	return o !== null && n.push(`<pre><code>${s.join("\n")}</code></pre>`), p(), n.join("");
}
function kt(e) {
	return Nt(e).includes("|");
}
function At(e, t) {
	if (t === void 0 || !t.includes("|") || !Et.test(t.trim())) return null;
	let n = Q(t);
	return n.length === Q(e).length ? n.map(jt) : null;
}
function jt(e) {
	return e.startsWith(":") && e.endsWith(":") ? "center" : e.endsWith(":") ? "right" : e.startsWith(":") ? "left" : null;
}
function Mt(e, t) {
	let n = e.slice(t + 1);
	return e[t].trim().startsWith("|") && n.length <= 1 && n.every((e) => Dt.test(e));
}
function Q(e) {
	return Nt(e).trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((e) => e.trim().replaceAll(Z, "|"));
}
function Nt(e) {
	return e.replaceAll(Z, "").replace(/\\\|/g, Z).replace(/`[^`]+`/g, (e) => e.replaceAll("|", Z));
}
function Pt(e) {
	let t = (t, n) => e.alignments.map((e, r) => `<${n}${e ? ` align="${e}"` : ""}>${$(t[r] ?? "")}</${n}>`).join(""), n = e.rows.map((e) => `<tr>${t(e, "td")}</tr>`).join("");
	return `<table><thead><tr>${t(e.header, "th")}</tr></thead>${n === "" ? "" : `<tbody>${n}</tbody>`}</table>`;
}
function $(e) {
	let t = [], n = (e) => (t.push(e), `${X}${t.length - 1}${X}`), r = e.replaceAll(X, "");
	return r = r.replace(/`([^`]+)`/g, (e, t) => n(`<code>${t}</code>`)), r = r.replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (e, t, r) => wt.test(r.replace(/&amp;/g, "&")) ? n(`<a href="${r}" target="_blank" rel="noopener noreferrer">`) + t + n("</a>") : e), r = r.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, (e, t, n) => `<strong>${n}</strong>`), r = r.replace(/(?<![\w*])\*(?=\S)([^*]*?\S)\*(?![\w*])/g, (e, t) => `<em>${t}</em>`), r = r.replace(/(?<![\w_])_(?=\S)([^_]*?\S)_(?![\w_])/g, (e, t) => `<em>${t}</em>`), r = r.replace(/~~(?=\S)([\s\S]*?\S)~~/g, (e, t) => `<del>${t}</del>`), r.replace(Tt, (e, n) => t[Number(n)]);
}
function Ft(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
// src/transcriptScroll.ts
var It = "data-prompt", Lt = [
	"wheel",
	"touchmove",
	"mousedown",
	"keydown"
], Rt = ["load", "loadedmetadata"], zt = 320, Bt = 24;
function Vt(e) {
	let t = getComputedStyle(e).scrollPaddingTop;
	return t === "" || t === "auto" ? null : /^-?[\d.]+px$/.test(t) ? parseFloat(t) : Ht(t, e.clientHeight);
}
function Ht(e, t) {
	let n = document.createElement("div"), r = document.createElement("div");
	n.style.cssText = `all: initial; display: block; position: absolute; visibility: hidden; top: 0; left: 0; width: 0; height: ${t}px`, r.style.cssText = "all: initial; display: block", r.style.height = e, n.append(r), document.body.append(n);
	let i = r.getBoundingClientRect().height;
	return n.remove(), i;
}
function Ut(e, t) {
	return t.getBoundingClientRect().top - e.getBoundingClientRect().top + e.scrollTop;
}
var Wt = class {
	constructor({ offset: e, onReserve: t }) {
		this.spacer = 0, this.mode = { kind: "idle" }, this.animation = null, this.growth = null, this.watched = null, this.remeasure = () => {
			this.reserve(this.watched);
		}, this.release = () => {
			this.mode = this.mode.kind === "anchored" ? {
				...this.mode,
				held: null
			} : { kind: "idle" }, this.cancel();
		}, this.offset = e, this.onReserve = t, this.attach = this.attach.bind(this), this.beginTurn = this.beginTurn.bind(this);
	}
	attach(e) {
		if (this.watched !== e) {
			this.cancel(), this.growth?.disconnect(), this.growth = null;
			for (let e of Lt) this.watched?.removeEventListener(e, this.release);
			for (let e of Rt) this.watched?.removeEventListener(e, this.remeasure, { capture: !0 });
			if (this.watched = e, this.mode = e ? { kind: "bottom" } : { kind: "idle" }, this.reserveSpacer(0), e) {
				for (let t of Lt) e.addEventListener(t, this.release, { passive: !0 });
				for (let t of Rt) e.addEventListener(t, this.remeasure, { capture: !0 });
				this.growth = new MutationObserver(() => this.reserve(e)), this.growth.observe(e, {
					childList: !0,
					subtree: !0,
					characterData: !0
				}), e.scrollTop = e.scrollHeight - e.clientHeight;
			}
		}
	}
	async beginTurn(e) {
		let t = this.watched;
		if (!t || (await e(), this.watched !== t)) return;
		let n = this.newestPrompt(t);
		if (!n) return;
		let r = Ut(t, n), i = this.resolveOffset(t);
		this.mode = {
			kind: "anchored",
			anchor: r,
			offset: i,
			held: null
		}, this.reserveSpacer(t.clientHeight), await e(), this.watched === t && this.mode.kind === "anchored" && (this.reserve(t), this.glideTo(t, r - i));
	}
	resolveOffset(e) {
		let t = typeof this.offset == "function" ? this.offset() : this.offset;
		return Math.max(0, t ?? Vt(e) ?? Bt);
	}
	newestPrompt(e) {
		let t = e.querySelectorAll(`[${It}]`);
		return t[t.length - 1];
	}
	reserve(e) {
		let t = this.mode;
		if (t.kind === "bottom") {
			e.scrollTop = e.scrollHeight - e.clientHeight;
			return;
		}
		if (t.kind !== "anchored") return;
		let n = this.content(e), r = n <= e.clientHeight ? 0 : e.clientHeight - (n - t.anchor) - t.offset;
		this.reserveSpacer(Math.max(0, r)), this.keepHeld(e, t.held);
	}
	reserveSpacer(e) {
		this.spacer = e, this.onReserve(e);
	}
	content(e) {
		return e.scrollHeight - this.spacer;
	}
	keepHeld(e, t) {
		if (t === null) return;
		let n = Math.min(t, e.scrollHeight - e.clientHeight);
		Math.abs(e.scrollTop - n) > 1 && (e.scrollTop = n);
	}
	glideTo(e, t) {
		this.cancel();
		let n = e.scrollTop, r = t - n;
		if (Math.abs(r) < 2) {
			this.hold(t);
			return;
		}
		let i = performance.now(), a = (o) => {
			let s = Math.min(1, (o - i) / zt);
			e.scrollTop = n + r * (1 - (1 - s) ** 3), s < 1 ? this.animation = requestAnimationFrame(a) : (this.animation = null, this.hold(t));
		};
		this.animation = requestAnimationFrame(a);
	}
	hold(e) {
		this.mode = {
			...this.mode,
			held: e
		};
	}
	cancel() {
		this.animation !== null && (cancelAnimationFrame(this.animation), this.animation = null);
	}
};
function Gt(e) {
	return new Wt(e);
}
export { k as ChatRequestError, j as ChatStreamStalledError, A as ChatThreadBusyError, We as connectionFor, ut as createChat, Ct as createChatComposer, Gt as createTranscriptScroll, c as foldToolCalls, a as isAwaitingContent, o as isAwaitingNextPart, It as promptAttribute, Ot as renderStreamingMarkdown, G as resumableConnection, s as toolTitle, Ge as transportFor };
