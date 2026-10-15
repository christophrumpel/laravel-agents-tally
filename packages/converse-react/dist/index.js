import { createChat as w, transportFor as D, createChatComposer as P, createTranscriptScroll as x, isAwaitingContent as F } from "@laravel/converse";
import { ChatRequestError as Q, ChatStreamStalledError as U, ChatThreadBusyError as V, isAwaitingContent as W, promptAttribute as X, renderStreamingMarkdown as Y, resumableConnection as ee } from "@laravel/converse";
import { useId as j, useRef as g, useState as S, useSyncExternalStore as C, useInsertionEffect as E, useEffect as b, useMemo as d, useLayoutEffect as R, useCallback as k, useImperativeHandle as z } from "react";
const B = typeof window > "u" ? b : R;
function L(n, c = {}) {
  const u = `chat-${M(j())}`, e = { source: y(n), options: c }, a = g(e), p = g(null), s = () => p.current ?? a.current, [t] = S(
    () => w({
      source: () => s().source,
      connection: D(
        () => s().source,
        () => s().options
      ),
      history: () => y(s().options.history),
      queue: () => s().options.queue,
      scope: u,
      onEvent: (i) => s().options.onEvent?.(i),
      onFinish: (i) => s().options.onFinish?.(i),
      onError: (i) => s().options.onError?.(i),
      onSessionChange: (i) => s().options.onSessionChange?.(i)
    })
  ), f = () => {
    p.current = e;
    try {
      return t.getState();
    } finally {
      p.current = null;
    }
  }, o = C(t.subscribe, f, f);
  return E(() => {
    a.current = e;
  }), B(() => {
    t.syncSource();
  }, [t, e.source.threadId ?? null]), b(() => t.mount(), [t]), d(
    () => ({
      messages: o.messages,
      threadId: o.threadId,
      session: o.session,
      streaming: o.streaming,
      status: o.status,
      error: o.error,
      errorCode: o.errorCode,
      validationErrors: o.validationErrors,
      pendingApprovals: o.pendingApprovals,
      queued: o.queued,
      can: o.can,
      infiniteScrollProps: o.infiniteScrollProps,
      store: t,
      send: t.send,
      respond: t.respond,
      approve: t.approve,
      reject: t.reject,
      retry: t.retry,
      attach: t.attach,
      sync: t.sync,
      cancel: t.cancel,
      clearError: t.clearError,
      reset: t.reset
    }),
    [o, t]
  );
}
function y(n) {
  return typeof n == "function" ? n() : n;
}
function M(n) {
  return n.replace(/[^A-Za-z0-9_-]/g, "") || "react";
}
function $(n, { beginTurn: c } = {}) {
  const u = g({ beginTurn: c });
  E(() => {
    u.current = { beginTurn: c };
  });
  const e = d(
    () => P({
      chat: n,
      beginTurn: () => u.current.beginTurn?.()
    }),
    [n]
  ), a = C(e.subscribe, e.getDraft, e.getDraft);
  return d(
    () => ({
      draft: a,
      setDraft: e.setDraft,
      submit: e.submit,
      clear: e.clear,
      reset: e.reset,
      composer: e
    }),
    [e, a]
  );
}
function H({ offset: n } = {}) {
  const [c, u] = S(0), e = d(
    () => x({
      offset: n,
      onReserve: u
    }),
    [n]
  ), a = k(
    (p) => (e.attach(p), () => e.attach(null)),
    [e]
  );
  return d(
    () => ({
      container: a,
      spacerStyle: {
        height: `${c}px`,
        flex: "none"
      },
      beginTurn: () => e.beginTurn(N)
    }),
    [a, e, c]
  );
}
function N() {
  return new Promise((n) => {
    if (typeof requestAnimationFrame == "function") {
      requestAnimationFrame(() => n());
      return;
    }
    setTimeout(n, 0);
  });
}
const O = () => {
};
function G({
  chat: n,
  queue: c,
  history: u,
  connection: e,
  headers: a,
  csrfToken: p,
  credentials: s,
  onEvent: t,
  onFinish: f,
  onError: o,
  hasPrevious: i = !1,
  loadPrevious: v = O,
  anchorPrompts: A = !0,
  children: q,
  ref: I
}) {
  const r = L(() => n, {
    queue: c,
    history: u,
    connection: e,
    headers: a,
    csrfToken: p,
    credentials: s,
    onEvent: t,
    onFinish: f,
    onError: o
  }), m = H(), l = $(r.store, {
    beginTurn: A ? () => {
      m.beginTurn();
    } : void 0
  }), T = d(
    () => ({
      draft: l.draft,
      setDraft: l.setDraft,
      spacerStyle: m.spacerStyle,
      container: m.container,
      submit: l.submit,
      clear: l.clear
    }),
    [l, m]
  ), h = {
    messages: r.messages,
    threadId: r.threadId,
    session: r.session,
    streaming: r.streaming,
    status: r.status,
    error: r.error,
    errorCode: r.errorCode,
    validationErrors: r.validationErrors,
    pendingApprovals: r.pendingApprovals,
    queued: r.queued,
    can: r.can,
    infiniteScrollProps: r.infiniteScrollProps,
    hasPrevious: i,
    loadPrevious: v,
    send: r.send,
    respond: r.respond,
    approve: r.approve,
    reject: r.reject,
    retry: r.retry,
    attach: r.attach,
    sync: r.sync,
    cancel: r.cancel,
    clearError: r.clearError,
    composer: T,
    reset: l.reset,
    isAwaitingContent: F
  };
  return z(I, () => h), q(h);
}
export {
  G as Chat,
  Q as ChatRequestError,
  U as ChatStreamStalledError,
  V as ChatThreadBusyError,
  W as isAwaitingContent,
  X as promptAttribute,
  Y as renderStreamingMarkdown,
  ee as resumableConnection,
  L as useChat,
  $ as useChatComposer,
  H as useTranscriptScroll
};
