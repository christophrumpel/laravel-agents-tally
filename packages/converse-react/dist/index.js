import { ChatRequestError as e, ChatStreamStalledError as t, ChatThreadBusyError as n, createChat as r, createChatComposer as i, createTranscriptScroll as a, foldToolCalls as o, isAwaitingContent as s, isAwaitingContent as c, isAwaitingNextPart as l, isAwaitingNextPart as u, promptAttribute as d, renderStreamingMarkdown as f, resumableConnection as p, toolTitle as m, transportFor as h } from "@laravel/converse";
import { useCallback as g, useEffect as _, useId as v, useImperativeHandle as y, useInsertionEffect as b, useLayoutEffect as x, useMemo as S, useRef as C, useState as w, useSyncExternalStore as T } from "react";
// src/hooks/use-chat.ts
var E = typeof window > "u" ? _ : x;
function D(e, t = {}) {
	let n = `chat-${k(v())}`, i = {
		source: O(e),
		options: t
	}, a = C(i), o = C(null), s = () => o.current ?? a.current, [c] = w(() => r({
		source: () => s().source,
		connection: h(() => s().source, () => s().options),
		history: () => O(s().options.history),
		queue: () => s().options.queue,
		scope: n,
		onEvent: (e) => s().options.onEvent?.(e),
		onFinish: (e) => s().options.onFinish?.(e),
		onToolResult: (e) => s().options.onToolResult?.(e),
		onError: (e) => s().options.onError?.(e),
		onSessionChange: (e) => s().options.onSessionChange?.(e)
	})), l = () => {
		o.current = i;
		try {
			return c.getState();
		} finally {
			o.current = null;
		}
	}, u = T(c.subscribe, l, l);
	return b(() => {
		a.current = i;
	}), E(() => {
		c.syncSource();
	}, [c, i.source.threadId ?? null]), _(() => c.mount(), [c]), S(() => ({
		messages: u.messages,
		threadId: u.threadId,
		session: u.session,
		streaming: u.streaming,
		status: u.status,
		error: u.error,
		errorCode: u.errorCode,
		validationErrors: u.validationErrors,
		waitingUntil: u.waitingUntil,
		waitingSeconds: u.waitingSeconds,
		pendingApprovals: u.pendingApprovals,
		decisions: u.decisions,
		queued: u.queued,
		can: u.can,
		infiniteScrollProps: u.infiniteScrollProps,
		store: c,
		send: c.send,
		respond: c.respond,
		approve: c.approve,
		reject: c.reject,
		retry: c.retry,
		attach: c.attach,
		sync: c.sync,
		cancel: c.cancel,
		clearError: c.clearError
	}), [u, c]);
}
function O(e) {
	return typeof e == "function" ? e() : e;
}
function k(e) {
	return e.replace(/[^A-Za-z0-9_-]/g, "");
}
// src/hooks/use-chat-composer.ts
function A(e, { beginTurn: t } = {}) {
	let n = C({ beginTurn: t });
	b(() => {
		n.current = { beginTurn: t };
	});
	let r = S(() => i({
		chat: e,
		beginTurn: () => n.current.beginTurn?.()
	}), [e]), a = T(r.subscribe, r.getDraft, r.getDraft), o = T(r.subscribe, r.getFiles, r.getFiles), s = T(r.subscribe, r.getRejectedFiles, r.getRejectedFiles), c = r.getAccept();
	return S(() => ({
		draft: a,
		setDraft: r.setDraft,
		files: o,
		rejectedFiles: s,
		accept: c,
		addFiles: r.addFiles,
		removeFile: r.removeFile,
		submit: r.submit,
		clear: r.clear,
		composer: r
	}), [
		r,
		a,
		o,
		s,
		c
	]);
}
// src/hooks/use-transcript-scroll.ts
function j({ offset: e } = {}) {
	let [t, n] = w(0), r = C(e);
	b(() => {
		r.current = e;
	});
	let [i] = w(() => a({
		offset: () => r.current,
		onReserve: n
	})), o = g((e) => (i.attach(e), () => i.attach(null)), [i]);
	return S(() => ({
		container: o,
		spacerStyle: {
			height: `${t}px`,
			flex: "none"
		},
		beginTurn: () => i.beginTurn(M)
	}), [
		o,
		i,
		t
	]);
}
function M() {
	return new Promise((e) => {
		typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => e()) : setTimeout(e, 0);
	});
}
// src/Chat.ts
var N = () => {};
function P({ chat: e, queue: t, history: n, connection: r, headers: i, csrfToken: a, credentials: o, onEvent: s, onFinish: l, onToolResult: d, onError: f, hasPrevious: p = !1, loadPrevious: m = N, anchorPrompts: h = !0, anchorOffset: g, children: _, ref: v }) {
	let b = D(() => e, {
		queue: t,
		history: n,
		connection: r,
		headers: i,
		csrfToken: a,
		credentials: o,
		onEvent: s,
		onFinish: l,
		onToolResult: d,
		onError: f
	}), x = j({ offset: g }), C = A(b.store, { beginTurn: h ? () => {
		x.beginTurn();
	} : void 0 }), w = S(() => ({
		draft: C.draft,
		setDraft: C.setDraft,
		files: C.files,
		rejectedFiles: C.rejectedFiles,
		accept: C.accept,
		addFiles: C.addFiles,
		removeFile: C.removeFile,
		spacerStyle: x.spacerStyle,
		container: x.container,
		submit: C.submit,
		clear: C.clear
	}), [C, x]), T = {
		messages: b.messages,
		threadId: b.threadId,
		session: b.session,
		streaming: b.streaming,
		status: b.status,
		error: b.error,
		errorCode: b.errorCode,
		validationErrors: b.validationErrors,
		waitingUntil: b.waitingUntil,
		waitingSeconds: b.waitingSeconds,
		pendingApprovals: b.pendingApprovals,
		decisions: b.decisions,
		queued: b.queued,
		can: b.can,
		infiniteScrollProps: b.infiniteScrollProps,
		hasPrevious: p,
		loadPrevious: m,
		send: b.send,
		respond: b.respond,
		approve: b.approve,
		reject: b.reject,
		retry: b.retry,
		attach: b.attach,
		sync: b.sync,
		cancel: b.cancel,
		clearError: b.clearError,
		composer: w,
		isAwaitingContent: c,
		isAwaitingNextPart: u
	};
	return y(v, () => T), _(T);
}
export { P as Chat, e as ChatRequestError, t as ChatStreamStalledError, n as ChatThreadBusyError, o as foldToolCalls, s as isAwaitingContent, l as isAwaitingNextPart, d as promptAttribute, f as renderStreamingMarkdown, p as resumableConnection, m as toolTitle, D as useChat, A as useChatComposer, j as useTranscriptScroll };
