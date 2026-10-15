function st(n) {
  return n.metadata === void 0 ? "complete" : n.metadata.denied === !0 ? "denied" : "error";
}
function bt(n) {
  return n.metadata?.denied === !0 ? "denied" : n.error === void 0 ? "complete" : "error";
}
function It(n, t) {
  return rt(nt(Ct(n)), t ?? []);
}
function Ct(n) {
  return n === void 0 ? [] : Array.isArray(n) ? n : At(n.data ?? []).reverse();
}
function At(n) {
  const t = /* @__PURE__ */ new Set();
  return n.filter((e) => t.has(e.id) ? !1 : (t.add(e.id), !0));
}
function Me(n) {
  return n.status === "streaming" && n.parts.length === 0;
}
function x(n, t, e = []) {
  return {
    ...j(n, "user"),
    content: t,
    status: "complete",
    parts: [...e, ...t === "" ? [] : [{ type: "text", text: t }]]
  };
}
function nt(n) {
  const t = [];
  for (const e of n ?? []) {
    if (e.role === "user") {
      t.push({
        ...x(e.id, G(e.content), Ft(e)),
        createdAt: e.createdAt ?? null
      });
      continue;
    }
    if (e.role === "tool") {
      Ot(t, e);
      continue;
    }
    e.role === "assistant" && t.push(_t(e));
  }
  return t;
}
function rt(n, t) {
  if (t.length === 0)
    return n;
  const e = [...n];
  for (const s of it(t)) {
    const r = s.toolCallId, i = Rt(e, r);
    if (i === -1)
      continue;
    const a = e[i], o = a.toolCalls.find((l) => l.id === r);
    e[i] = N(
      {
        ...a,
        approvals: [...a.approvals, ot(s, o)],
        status: "awaiting_approval"
      },
      (l) => l.id === r ? { ...l, state: "awaiting_approval" } : l
    );
  }
  return e;
}
function it(n) {
  return n.filter((t) => typeof t.toolCallId == "string");
}
function ot(n, t) {
  return {
    id: n.toolCallId,
    tool: t?.name || (n.metadata?.toolName ?? ""),
    arguments: t?.arguments ?? n.metadata?.input ?? {},
    reason: n.message ?? null
  };
}
function Rt(n, t) {
  for (let e = n.length - 1; e >= 0; e--)
    if (n[e].toolCalls.some((s) => s.id === t))
      return e;
  return -1;
}
function _t(n) {
  const t = G(n.content), e = (n.toolCalls ?? []).map((o) => ({
    id: o.id,
    name: o.function.name,
    arguments: ut(o.function.arguments),
    result: null,
    // A stored call only lacks its result when the run stopped short of it, unless `applySnapshotApprovals` flips it.
    state: "error",
    error: null
  })), s = n.parts ?? [], r = {
    ...j(n.id, "assistant"),
    content: t,
    status: "complete",
    createdAt: n.createdAt ?? null,
    toolCalls: e,
    usage: n.usage === void 0 ? null : ht(n.usage),
    provider: n.usage?.provider ?? null,
    model: n.usage?.model ?? null
  };
  if (s.length === 0)
    return {
      ...r,
      parts: [...t === "" ? [] : [{ type: "text", text: t }], ...e.map(_)]
    };
  const i = s.flatMap((o) => o.type === "reasoning" ? [o.text] : []), a = kt(s, e);
  return {
    ...r,
    reasoning: i.join(`

`),
    citations: lt(a),
    parts: a
  };
}
function kt(n, t) {
  const e = /* @__PURE__ */ new Set();
  return [...n.flatMap((r) => {
    if (r.type === "custom")
      return [at(r)];
    if (r.type !== "tool")
      return [{ type: r.type, text: r.text }];
    const i = t.find((a) => a.id === r.toolCallId);
    return i === void 0 ? [] : (e.add(i.id), [_(i)]);
  }), ...t.filter((r) => !e.has(r.id)).map(_)];
}
function Ot(n, t) {
  const e = t.toolCallId ?? "";
  for (let s = n.length - 1; s >= 0; s--)
    if (n[s].toolCalls.some((r) => r.id === e)) {
      n[s] = N(
        n[s],
        (r) => r.id === e ? {
          ...r,
          result: G(t.content),
          state: bt(t),
          error: t.error ?? null
        } : r
      );
      return;
    }
}
function N(n, t) {
  return {
    ...n,
    toolCalls: n.toolCalls.map(t),
    parts: n.parts.map((e) => e.type === "dynamic-tool" ? _(t(q(e))) : e)
  };
}
class D {
  /**
   * Create a new streamed message.
   */
  constructor(t) {
    this.step = 0, this.textSegments = /* @__PURE__ */ new Map(), this.reasoningSegments = /* @__PURE__ */ new Map(), this.partIndexes = {
      text: /* @__PURE__ */ new Map(),
      reasoning: /* @__PURE__ */ new Map()
    }, this.toolCallIndexes = /* @__PURE__ */ new Map(), this.toolCallArguments = /* @__PURE__ */ new Map(), this.message = j(t, "assistant");
  }
  /**
   * Apply an event to the message.
   */
  apply(t) {
    switch (t.type) {
      case "RUN_ERROR":
        this.message.status = "error", this.message.error = t.message, this.settleRunningCalls();
        break;
      case "STEP_STARTED":
        this.step += 1;
        break;
      case "TEXT_MESSAGE_START":
        this.startSegment("text", t.messageId);
        break;
      case "TEXT_MESSAGE_CONTENT":
        this.appendSegment("text", t.messageId, t.delta);
        break;
      case "REASONING_MESSAGE_START":
        this.startSegment("reasoning", t.messageId);
        break;
      case "REASONING_MESSAGE_CONTENT":
        this.appendSegment("reasoning", t.messageId, t.delta);
        break;
      case "TEXT_MESSAGE_END":
        this.closeSegment("text", t.messageId);
        break;
      case "REASONING_MESSAGE_END":
        this.closeSegment("reasoning", t.messageId);
        break;
      case "TOOL_CALL_START":
        this.recordToolCall({
          id: t.toolCallId,
          name: t.toolCallName,
          arguments: {},
          result: null,
          state: "running",
          error: null
        });
        break;
      // Accumulated rather than parsed per frame, since partial JSON does not parse.
      case "TOOL_CALL_ARGS":
        this.toolCallArguments.set(t.toolCallId, (this.toolCallArguments.get(t.toolCallId) ?? "") + t.delta);
        break;
      case "TOOL_CALL_END":
        this.updateToolCall(t.toolCallId, (e) => {
          e.arguments = ut(this.toolCallArguments.get(t.toolCallId));
        });
        break;
      case "TOOL_CALL_RESULT":
        this.applyToolCallResult(t);
        break;
      case "RUN_FINISHED":
        this.applyRunFinished(t);
        break;
      // A run that already reported an error keeps it: being stopped does not change what went wrong.
      case "RUN_CANCELLED":
        this.message.status === "streaming" && (this.message.status = "cancelled"), this.settleRunningCalls();
        break;
      case "CUSTOM":
        this.applyCustom(t);
        break;
    }
    return this;
  }
  /**
   * Determine if the event opens another message, which a handler run, having no steps, does each time it sends.
   */
  startsAnotherMessage(t) {
    if (t.type !== "TEXT_MESSAGE_START" || this.step > 0 || this.textSegments.has(t.messageId))
      return !1;
    const e = [...this.textSegments.values()];
    return e.some((s) => s.text !== "") && e.every((s) => s.closed);
  }
  /**
   * Fail the calls a stopped run never answered, which would otherwise read as running forever.
   */
  settleRunningCalls() {
    for (const t of this.message.toolCalls)
      t.state === "running" && this.updateToolCall(t.id, (e) => {
        e.state = "error";
      });
  }
  /**
   * Resolve the call a result belongs to.
   */
  applyToolCallResult(t) {
    this.updateToolCall(
      t.toolCallId,
      (e) => {
        e.result = t.content, e.error = t.metadata?.error ?? null, e.state = st(t);
      },
      () => ({
        id: t.toolCallId,
        name: "",
        arguments: {},
        result: null,
        state: "running",
        error: null
      })
    );
  }
  /**
   * Apply the usage, the model and any approvals the finished run carries.
   */
  applyRunFinished(t) {
    for (const s of t.usage ?? [])
      this.message.usage = Lt(this.message.usage, ht(s)), this.message.provider = s.provider ?? this.message.provider, this.message.model = s.model ?? this.message.model;
    const e = it(t.outcome?.interrupts ?? []);
    if (e.length === 0) {
      this.message.status === "streaming" && (this.message.status = "complete");
      return;
    }
    this.message.approvals = e.map(
      (s) => ot(s, this.toolCallFor(s.toolCallId))
    ), this.message.status = "awaiting_approval";
    for (const s of this.message.approvals)
      this.updateToolCall(s.id, (r) => {
        r.state = "awaiting_approval";
      });
  }
  /**
   * Apply an extension event, which is a citation or a data part.
   */
  applyCustom(t) {
    const e = at(t);
    if (e.type !== "source-url") {
      this.recordDataPart(e);
      return;
    }
    this.message.parts = [...this.message.parts, e], this.message.citations = lt(this.message.parts);
  }
  /**
   * Get the segments of a kind.
   */
  segmentsFor(t) {
    return t === "text" ? this.textSegments : this.reasoningSegments;
  }
  /**
   * Open the segment a message id names, leaving the part to wait for the first delta, since a model that
   * thinks in private sends a start and never a delta.
   */
  startSegment(t, e) {
    const s = this.segmentsFor(t), r = s.get(e);
    if (r !== void 0)
      return r;
    const i = { step: this.step, text: "", closed: !1 };
    return s.set(e, i), i;
  }
  /**
   * Mark a segment finished.
   */
  closeSegment(t, e) {
    const s = this.segmentsFor(t).get(e);
    s !== void 0 && (s.closed = !0);
  }
  /**
   * Get the segment a delta belongs to, replacing one that has already closed.
   */
  openSegment(t, e) {
    const s = this.segmentsFor(t), r = s.get(e);
    if (r === void 0 || !r.closed)
      return this.startSegment(t, e);
    const i = {
      step: r.step,
      text: "",
      closed: !1
    };
    return s.set(e, i), i;
  }
  /**
   * Add a delta to its segment, and to the part the step renders.
   */
  appendSegment(t, e, s) {
    const r = this.segmentsFor(t), i = this.openSegment(t, e), a = i.text === "" && s !== "", o = this.hasPartForStep(t, i.step);
    i.text += s, a && !o && (this.partIndexes[t].set(i.step, this.message.parts.length), this.message.parts = [...this.message.parts, { type: t, text: "" }]), t === "text" ? this.message.content = B(r) : this.message.reasoning = B(r), this.updatePartForStep(t, i.step, xt(r, i.step));
  }
  /**
   * Determine if a step has opened a part of this kind.
   */
  hasPartForStep(t, e) {
    return this.partIndexes[t].has(e);
  }
  /**
   * Rewrite a step's part, addressed by step rather than by position.
   */
  updatePartForStep(t, e, s) {
    const r = this.partIndexes[t].get(e);
    if (r === void 0 || this.message.parts[r]?.type !== t)
      return;
    const i = [...this.message.parts];
    i[r] = { type: t, text: s }, this.message.parts = i;
  }
  /**
   * Append a tool call as a part, which is the only place it is held.
   */
  recordToolCall(t) {
    this.toolCallIndexes.has(t.id) || (this.toolCallIndexes.set(t.id, this.message.parts.length), this.message.parts = [...this.message.parts, _(t)], this.deriveToolCalls());
  }
  /**
   * Apply a change to a tool call, announcing one this stream never saw.
   */
  updateToolCall(t, e, s) {
    !this.toolCallIndexes.has(t) && s !== void 0 && this.recordToolCall(s());
    const r = this.toolCallIndexes.get(t);
    if (r === void 0)
      return;
    const i = [...this.message.parts], a = i[r];
    if (a?.type !== "dynamic-tool")
      return;
    const o = q(a);
    e(o), i[r] = _(o), this.message.parts = i, this.deriveToolCalls();
  }
  /**
   * Get a tool call by its id.
   */
  toolCallFor(t) {
    return this.message.toolCalls.find((e) => e.id === t);
  }
  /**
   * Derive the tool calls from the parts that hold them.
   */
  deriveToolCalls() {
    this.message.toolCalls = this.message.parts.filter((t) => t.type === "dynamic-tool").map(q);
  }
  /**
   * Record a data part, replacing the one that shares its id.
   */
  recordDataPart(t) {
    const e = t.id === null ? -1 : this.message.parts.findIndex((r) => r.type === t.type && r.id === t.id);
    if (e === -1) {
      this.message.parts = [...this.message.parts, t];
      return;
    }
    const s = [...this.message.parts];
    s[e] = t, this.message.parts = s;
  }
}
function at(n) {
  return n.name !== "citation" ? {
    type: `data-${n.name}`,
    id: typeof n.value.id == "string" ? n.value.id : null,
    data: n.value
  } : {
    type: "source-url",
    sourceId: String(n.value.url ?? ""),
    url: String(n.value.url ?? ""),
    title: n.value.title ?? null
  };
}
function lt(n) {
  const t = /* @__PURE__ */ new Set(), e = [];
  for (const s of n)
    s.type !== "source-url" || t.has(s.url) || (t.add(s.url), e.push({ title: s.title, url: s.url }));
  return e;
}
function ht(n) {
  return {
    inputTokens: n.inputTokens ?? null,
    outputTokens: n.outputTokens ?? null,
    totalTokens: n.totalTokens ?? null
  };
}
function G(n) {
  return typeof n == "string" ? n : Array.isArray(n) ? n.filter((t) => t.type === "text").map((t) => t.text ?? "").join("") : "";
}
function Ft(n) {
  if (!Array.isArray(n.content))
    return [];
  const t = [];
  for (const e of n.content) {
    const s = e.source;
    e.type === "text" || s === null || s === void 0 || t.push({
      type: "file",
      filename: e.metadata?.filename ?? "",
      mediaType: s.mimeType ?? null,
      url: s.type === "url" ? s.value : Mt(s)
    });
  }
  return t;
}
function Mt(n) {
  return n.mimeType ? `data:${n.mimeType};base64,${n.value}` : null;
}
function ut(n) {
  if (n === void 0 || n.trim() === "")
    return {};
  try {
    const t = JSON.parse(n);
    return t !== null && typeof t == "object" ? t : {};
  } catch {
    return {};
  }
}
function j(n, t) {
  return {
    id: n,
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
function xt(n, t) {
  return [...n.values()].filter((e) => e.step === t).map((e) => e.text).join("");
}
function B(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.values())
    t.set(e.step, (t.get(e.step) ?? "") + e.text);
  return [...t.values()].filter((e) => e.trim() !== "").join(`

`);
}
function _(n) {
  return {
    type: "dynamic-tool",
    toolName: n.name,
    toolCallId: n.id,
    state: n.state,
    input: n.arguments,
    output: n.result,
    errorText: n.error
  };
}
function q(n) {
  return {
    id: n.toolCallId,
    name: n.toolName,
    arguments: n.input,
    result: n.output,
    state: n.state,
    error: n.errorText
  };
}
function Lt(n, t) {
  return t ? n ? {
    inputTokens: (n.inputTokens ?? 0) + (t.inputTokens ?? 0),
    outputTokens: (n.outputTokens ?? 0) + (t.outputTokens ?? 0),
    totalTokens: (n.totalTokens ?? 0) + (t.totalTokens ?? 0)
  } : t : n;
}
class F extends Error {
  constructor(t, e, s = {}, r = [], i = "", a = null) {
    super(t), this.status = e, this.errors = s, this.approvals = r, this.body = i, this.code = a, this.name = "ChatRequestError";
  }
  /**
   * Determine if the response refused a resume the thread had moved past.
   */
  get isApprovalMismatch() {
    return this.code === "approval_mismatch";
  }
}
class ct extends Error {
  constructor(t, e, s) {
    super("The chat thread is already answering another turn."), this.threadId = t, this.runId = e, this.offset = s, this.name = "ChatThreadBusyError";
  }
}
class Nt extends Error {
  constructor(t, e = null) {
    super("The chat stream stopped responding."), this.attempts = t, this.reason = e, this.name = "ChatStreamStalledError";
  }
}
class dt extends Error {
  constructor(t) {
    super(`The chat stream sent nothing for ${t}ms.`), this.timeout = t, this.name = "SseStreamIdleError";
  }
}
function H(n) {
  const t = `The chat endpoint failed with status ${n.status}.`;
  try {
    const e = JSON.parse(n.body);
    return new F(
      e.message || t,
      n.status,
      e.errors ?? {},
      e.approvals ?? [],
      n.body,
      typeof e.code == "string" ? e.code : null
    );
  } catch {
    return new F(t, n.status, {}, [], n.body);
  }
}
class ft extends Error {
  constructor(t, e) {
    super(e || `The stream request failed with status ${t}.`), this.status = t, this.body = e, this.name = "StreamResponseError";
  }
}
function pt(n) {
  return n instanceof ft;
}
const Pt = async ({
  url: n,
  method: t = "POST",
  body: e,
  signal: s,
  headers: r,
  credentials: i,
  csrfToken: a,
  csrf: o,
  onEvent: l,
  onResponse: h,
  onParseError: g
}) => {
  const f = await fetch(
    n,
    W({
      method: t,
      accept: "text/event-stream",
      body: t === "GET" ? void 0 : e ?? {},
      signal: s,
      headers: r,
      credentials: i,
      csrfToken: a,
      csrf: o
    })
  );
  if (!f.ok)
    throw new ft(f.status, await f.text());
  if (!f.body)
    throw new Error("The stream response has no body to read.");
  const C = f.headers.get("Content-Type") ?? "";
  if (!C.includes("text/event-stream"))
    throw new Error(`Expected a text/event-stream response, received "${C}".`);
  h?.(f), await $t(f.body, (T) => {
    if (s.aborted)
      return !1;
    let y;
    try {
      y = JSON.parse(T.data);
    } catch (w) {
      return g?.(w, T.data), !0;
    }
    return l(y, T), !0;
  }), s.throwIfAborted();
};
function W({
  method: n,
  accept: t,
  body: e,
  signal: s,
  headers: r,
  credentials: i,
  csrfToken: a,
  csrf: o = gt
}) {
  const l = {
    method: n,
    signal: s,
    credentials: i ?? "same-origin",
    headers: {
      ...e === void 0 ? {} : { "Content-Type": "application/json" },
      Accept: t,
      ...o({ csrfToken: a }),
      ...r
    }
  };
  return e !== void 0 && (l.body = JSON.stringify(e)), l;
}
function gt({ csrfToken: n } = {}) {
  if (n)
    return { "X-CSRF-TOKEN": n };
  if (typeof document > "u")
    return {};
  const t = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
  if (t)
    return { "X-CSRF-TOKEN": t };
  const e = document.cookie.split(";").map((s) => s.trim()).find((s) => s.startsWith("XSRF-TOKEN="));
  return e ? { "X-XSRF-TOKEN": decodeURIComponent(e.slice(11)) } : {};
}
async function $t(n, t) {
  const e = n.getReader(), s = new TextDecoder();
  let r = "", i = "", a = null;
  try {
    for (; ; ) {
      const { done: o, value: l } = await e.read();
      if (o)
        return;
      r += i + s.decode(l, { stream: !0 }), i = "", r.endsWith("\r") && (r = r.slice(0, -1), i = "\r"), r = r.replace(/\r\n?/g, `
`);
      let h = r.indexOf(`

`);
      for (; h !== -1; ) {
        const g = Dt(r.slice(0, h));
        if (r = r.slice(h + 2), a = g.id ?? a, g.data !== null && !t({ event: g.event, id: a, data: g.data })) {
          e.cancel().catch(() => {
          });
          return;
        }
        h = r.indexOf(`

`);
      }
    }
  } catch (o) {
    throw e.cancel(o).catch(() => {
    }), o;
  } finally {
    e.releaseLock();
  }
}
function Dt(n) {
  const t = [];
  let e = null, s;
  for (const r of n.split(`
`)) {
    if (r === "" || r.startsWith(":"))
      continue;
    const i = r.indexOf(":"), a = i === -1 ? r : r.slice(0, i), o = i === -1 ? "" : r.slice(i + 1).replace(/^ /, "");
    a === "data" ? t.push(o) : a === "event" ? e = o : a === "id" && !o.includes("\0") && (s = o);
  }
  return { event: e, id: s, data: t.length === 0 ? null : t.join(`
`) };
}
class Ut {
  constructor(t, e, s) {
    this.onChange = s, this.session = t === null || typeof e != "number" ? null : { threadId: t, offset: e };
  }
  /**
   * Get the thread being followed, or null where this browser is following none.
   */
  current() {
    return this.session;
  }
  /**
   * Start following the thread from the offset, unless this browser is reading it already.
   */
  begin(t, e) {
    return this.session?.threadId === t ? this.session : (this.session = { threadId: t, offset: e }, this.onChange(this.session), this.session);
  }
  /**
   * Move the offset to the frame's position, where the frame is past it.
   */
  advance(t) {
    const e = M(t);
    e !== null && this.catchUp(e);
  }
  /**
   * Move the offset to the snapshot's position, even back past where the session was.
   */
  restartAt(t) {
    const e = M(t);
    this.session === null || e === null || this.moveTo(this.session, e);
  }
  /**
   * Move the offset to where a read of the stream caught up to.
   */
  catchUp(t) {
    this.session === null || t <= this.session.offset || this.moveTo(this.session, t);
  }
  /**
   * Forget the thread this browser was following.
   */
  clear() {
    this.session !== null && (this.session = null, this.onChange(null));
  }
  /**
   * Move the session to the offset, replacing rather than mutating it so a snapshot of the state keeps its own.
   */
  moveTo(t, e) {
    this.session = { threadId: t.threadId, offset: e }, this.onChange(this.session);
  }
}
function M(n) {
  return $(n?.id);
}
function $(n) {
  const t = typeof n == "string" && n !== "" ? Number(n) : n;
  return typeof t != "number" || !Number.isInteger(t) ? null : t;
}
const qt = 5, Ht = 250, Gt = ":thread", X = "/stream";
function jt(n, t = {}) {
  const e = () => typeof n == "function" ? n() : n;
  return {
    ...t,
    url: () => e().endpoint,
    streamUrl: (s) => Bt(e(), s)
  };
}
function Wt({
  url: n,
  streamUrl: t,
  read: e,
  csrf: s,
  isResponseFailure: r = pt,
  onOffset: i,
  headers: a,
  credentials: o,
  csrfToken: l,
  idleAttempts: h = qt,
  readIdleTimeout: g
}) {
  let f = 0;
  const C = () => ({
    headers: typeof a == "function" ? a() : a,
    credentials: typeof o == "function" ? o() : o,
    csrfToken: typeof l == "function" ? l() : l
  }), T = (u) => r(u), y = async (u, v, p) => {
    let d = null, S = !1, I = !1, m = null, E = null;
    const Et = (b, k, A) => {
      I = !0, p.onEvent(b, k), v.offset = A, S = !0, i?.({ threadId: u, offset: A }), I = !1;
    };
    try {
      await e({
        url: Yt(t(u), v.offset, v.bounded),
        method: "GET",
        signal: p.signal,
        ...C(),
        csrf: s,
        readIdleTimeout: g,
        onEvent: (b, k) => {
          if (Qt(b, k)) {
            d = Vt(b);
            return;
          }
          const A = M(k);
          if (A === null)
            throw new Error("A resumable chat stream frame is missing its SSE id.");
          !(b.type === "MESSAGES_SNAPSHOT") && A <= v.offset && A !== E || (E = b.type === "MESSAGES_SNAPSHOT" ? A : null, Et(b, k, A));
        }
      });
    } catch (b) {
      if (p.signal.aborted || I)
        throw b;
      if (!Zt(b, T))
        throw T(b) ? H(b) : b;
      m = b;
    }
    return d !== null ? { kind: "caught-up", position: d } : { kind: "incomplete", progressed: S, failure: m };
  }, w = async (u, v, p) => {
    const d = { offset: v, bounded: !0 };
    let S = 0, I = 0;
    for (; ; ) {
      p.signal.throwIfAborted();
      const m = f, E = await y(u, d, p);
      if (E.kind === "incomplete") {
        if (I = E.progressed ? 0 : I + 1, I > h)
          throw new Nt(I, E.failure);
        await te(E.progressed ? 0 : S, p.signal), S = E.progressed ? 1 : S + 1;
        continue;
      }
      if (I = 0, S = 0, E.position.offset > d.offset && (d.offset = E.position.offset, i?.({ threadId: u, offset: d.offset })), p.onUpToDate?.({ offset: d.offset, live: E.position.live }), !E.position.live && f === m)
        return;
      d.bounded || await yt(Math.floor(Math.random() * Ht), p.signal), d.bounded = !1;
    }
  }, c = async (u) => {
    try {
      return await Jt({
        url: typeof n == "function" ? n() : n,
        body: u.body,
        signal: u.signal,
        ...C(),
        csrf: s
      });
    } catch (v) {
      throw Kt(v) ?? v;
    } finally {
      f += 1;
    }
  };
  return c.cancel = async ({ threadId: u, runId: v }) => {
    const p = await fetch(
      Xt(t(u), v),
      W({ method: "POST", accept: "application/json", ...C(), csrf: s })
    );
    if (!p.ok)
      throw H({ status: p.status, body: await p.text() });
  }, c.attach = (u) => w(u.threadId, u.offset, u), c;
}
function Bt(n, t) {
  const e = n.streamEndpoint;
  if (typeof e != "string" || e === "")
    throw new Error("The chat payload does not carry a stream endpoint to resume from.");
  return e.replace(Gt, encodeURIComponent(t));
}
function Xt(n, t) {
  return mt(n, (e) => {
    if (!e.pathname.endsWith(X))
      throw new Error("The chat stream route is not one a cancel route can be derived from.");
    e.pathname = `${e.pathname.slice(0, -X.length)}/runs/${encodeURIComponent(t)}/cancel`, e.search = "";
  });
}
function Kt(n) {
  if (!(n instanceof F) || n.status !== 409)
    return null;
  let t;
  try {
    t = JSON.parse(n.body);
  } catch {
    return null;
  }
  if (!P(t) || typeof t.threadId != "string" || typeof t.runId != "string")
    return null;
  const e = $(t.offset);
  return e === null ? null : new ct(t.threadId, t.runId, e);
}
async function Jt({
  url: n,
  body: t,
  signal: e,
  headers: s,
  credentials: r,
  csrfToken: i,
  csrf: a
}) {
  const o = await fetch(
    n,
    W({ method: "POST", accept: "application/json", body: t, signal: e, headers: s, credentials: r, csrfToken: i, csrf: a })
  );
  if (!o.ok)
    throw H({ status: o.status, body: await o.text() });
  return zt(await o.json());
}
function zt(n) {
  if (!P(n) || typeof n.threadId != "string" || typeof n.runId != "string")
    throw new Error("The chat endpoint did not return an accepted turn.");
  const t = $(n.offset);
  if (t === null)
    throw new Error("The chat endpoint returned an accepted turn without an offset.");
  return { threadId: n.threadId, runId: n.runId, offset: t };
}
function Qt(n, t) {
  return t.event === "converse-stream-end";
}
function Vt(n) {
  const t = n, e = P(t) ? $(t.offset) : null;
  if (!P(t) || t.reason !== "up-to-date" || e === null || typeof t.live != "boolean")
    throw new Error("The chat stream sent an invalid converse-stream-end sentinel.");
  return { offset: e, live: t.live };
}
function Yt(n, t, e) {
  return mt(n, (s) => {
    s.searchParams.set("offset", String(t)), s.searchParams.set("follow", e ? "0" : "1");
  });
}
function mt(n, t) {
  const e = /^[a-z][a-z0-9+.-]*:/i.test(n), s = new URL(n, "http://localhost");
  return t(s), e ? s.toString() : `${s.pathname}${s.search}${s.hash}`;
}
function Zt(n, t) {
  return n instanceof TypeError || n instanceof dt ? !0 : t(n) ? n.status === 408 || n.status === 425 || n.status === 429 || n.status >= 500 : !1;
}
async function te(n, t) {
  const e = Math.min(8e3, 250 * 2 ** n), s = Math.min(8e3, e + Math.floor(Math.random() * e * 0.25));
  await yt(s, t);
}
function yt(n, t) {
  return new Promise((e, s) => {
    t.throwIfAborted();
    const r = () => {
      clearTimeout(i), s(t.reason);
    }, i = setTimeout(() => {
      t.removeEventListener("abort", r), e();
    }, n);
    t.addEventListener("abort", r, { once: !0 });
  });
}
function P(n) {
  return n !== null && typeof n == "object";
}
const ee = 5e3, vt = 45e3, se = "X-Converse-Follow-Window-Milliseconds";
function ne(n) {
  return async ({
    url: t,
    method: e,
    body: s,
    signal: r,
    headers: i,
    credentials: a,
    csrfToken: o,
    csrf: l,
    readIdleTimeout: h,
    onEvent: g,
    onResponse: f,
    onParseError: C
  }) => {
    const T = new AbortController();
    let y = h ?? vt, w, c;
    const u = () => {
      clearTimeout(w), w = setTimeout(() => {
        c?.(new dt(y)), T.abort();
      }, y);
    }, v = () => T.abort(r.reason);
    r.aborted ? v() : r.addEventListener("abort", v, { once: !0 });
    const p = new Promise((d, S) => {
      c = S;
    });
    return u(), Promise.race([
      n({
        url: t,
        method: e,
        body: s,
        signal: T.signal,
        headers: i,
        credentials: a,
        csrfToken: o,
        csrf: l,
        onParseError: C,
        onResponse: (d) => {
          y = h ?? re(d.headers), u(), f?.(d);
        },
        onEvent: (d, S) => {
          u(), g(d, S);
        }
      }),
      p
    ]).catch((d) => {
      throw T.abort(d), d;
    }).finally(() => {
      clearTimeout(w), r.removeEventListener("abort", v);
    });
  };
}
function re(n) {
  const t = Number(n.get(se));
  return Number.isFinite(t) && t > 0 ? t + ee : vt;
}
function ie(n) {
  const t = ne(n.read), e = (s, r = {}) => Wt({
    ...jt(s, r),
    read: t,
    csrf: n.csrf,
    isResponseFailure: n.isResponseFailure
  });
  return {
    resumableConnection: e,
    connectionFor: (s, r = {}) => e(s, r)
  };
}
const wt = ie({
  read: Pt,
  csrf: gt,
  isResponseFailure: pt
}), oe = wt.resumableConnection, xe = wt.connectionFor;
function Le(n, t) {
  K(t());
  const e = oe(n, {
    headers: () => t().headers,
    credentials: () => t().credentials,
    csrfToken: () => t().csrfToken
  }), s = () => {
    const i = t();
    return K(i), i.connection ?? e;
  }, r = (i) => s()(i);
  return Object.defineProperty(r, "attach", {
    get: () => {
      const i = s().attach;
      return i === void 0 ? void 0 : (a) => i(a);
    }
  }), Object.defineProperty(r, "cancel", {
    get: () => {
      const i = s().cancel;
      return i === void 0 ? void 0 : (a) => i(a);
    }
  }), r;
}
function K(n) {
  if (n.connection === void 0)
    return;
  const t = ["headers", "credentials", "csrfToken"].filter((e) => n[e] !== void 0);
  if (t.length > 0)
    throw new Error(
      `A chat given its own [connection] never reads [${t.join(", ")}]. Pass them to the connection instead.`
    );
}
function ae(n, { threadId: t }) {
  return { ...le(n), threadId: t };
}
function le(n) {
  return "decisions" in n ? { messages: [], resume: he(n.decisions) } : { messages: [{ id: n.messageId, role: "user", content: n.message }] };
}
function he(n) {
  return Object.entries(n).map(([t, e]) => ({
    interruptId: t,
    status: "resolved",
    payload: { approved: e.action === "approve" }
  }));
}
class ue {
  constructor(t) {
    this.config = t, this.turns = [], this.snapshot = null, this.answered = /* @__PURE__ */ new Set(), this.overrides = /* @__PURE__ */ new Map(), this.resolved = /* @__PURE__ */ new Map(), this.continuations = /* @__PURE__ */ new WeakMap(), this.dropped = !1, this.renderedSource = null;
  }
  /**
   * Open a turn for this browser to render.
   */
  openTurn() {
    const t = { messages: [] };
    return this.turns = [...this.turns, t], t;
  }
  /**
   * Drop a turn, whatever it rendered.
   */
  discardTurn(t) {
    this.turns = this.turns.filter((e) => e !== t);
  }
  /**
   * Drop a turn that ended with nothing on screen.
   */
  discardIfEmpty(t) {
    t.messages.length === 0 && this.discardTurn(t);
  }
  /**
   * Move a turn behind every other, as a turn waiting on the one after it is.
   */
  moveToEnd(t) {
    this.turns = [...this.turns.filter((e) => e !== t), t];
  }
  /**
   * Drop the answers a stopped or failed run left on screen, which a retry replaces rather than repeats.
   */
  discardStoppedAnswers() {
    for (const t of this.turns)
      t.messages = t.messages.filter(
        (e) => e.role !== "assistant" || e.status !== "cancelled" && e.status !== "error"
      );
  }
  /**
   * Get the transcript, as the server last described it.
   */
  stored(t = this.config.history?.()) {
    if (this.dropped)
      return [];
    const e = t ?? this.renderSource();
    return this.snapshot === null ? e : [...ce(e, this.snapshot), ...this.snapshot];
  }
  /**
   * Render the payload's transcript, reusing the last rendering while the payload has not moved.
   */
  renderSource() {
    const { messages: t, interrupts: e } = this.config.source(), s = this.renderedSource;
    return s !== null && s.messages === t && s.interrupts === e ? s.rendered : (this.renderedSource = { messages: t, interrupts: e, rendered: It(t, e) }, s !== null && this.carryContinuations(s.rendered, this.renderedSource.rendered), this.renderedSource.rendered);
  }
  /**
   * Keep each answer on the rendering of its paused message that a re-rendered payload still carries paused, as one an
   * older page merged into does.
   */
  carryContinuations(t, e) {
    const s = /* @__PURE__ */ new Map();
    for (const r of t) {
      const i = this.continuations.get(r);
      i !== void 0 && s.set(r.id, i);
    }
    for (const r of e) {
      const i = s.get(r.id);
      i !== void 0 && r.status === "awaiting_approval" && this.continuations.set(r, i);
    }
  }
  /**
   * Get the transcript, with the turns this browser streamed folded in.
   */
  messages(t, e = []) {
    const s = this.stored(t), r = new Set(s.map((o) => o.id)), i = this.turns.filter((o) => !o.messages.some((l) => r.has(l.id))).flatMap((o) => o.messages), a = new Set([...s, ...i].map((o) => this.continuations.get(o)));
    return [...s, ...i.filter((o) => !a.has(o))].map(
      (o) => this.renderContinued(o, e.includes(o) ? { ...o } : o)
    );
  }
  /**
   * Render a paused message the server updated in place with the answer that resumed it, until the transcript carries
   * the updated copy.
   */
  continueStored(t) {
    let e = this.everyMessage().find(
      (s) => s !== t && s.id === t.id && s.status === "awaiting_approval"
    );
    for (let s = e && this.continuations.get(e); s !== void 0 && s !== t; s = this.continuations.get(s))
      e = s;
    e !== void 0 && (this.continuations.set(e, t), this.answered.delete(t.id));
  }
  /**
   * Determine if the transcript or a turn this browser is rendering carries a message under one of the ids.
   */
  carries(t) {
    return this.everyMessage().some((e) => t.includes(e.id));
  }
  /**
   * Determine if a message outside the given turn carries the tool call, as a paused one being resumed does.
   */
  carriesToolCall(t, e) {
    return this.everyMessage(e).some((s) => s.toolCalls.some((r) => r.id === t));
  }
  /**
   * Get the transcript and the messages of every turn this browser is rendering, but the one left out.
   */
  everyMessage(t) {
    const e = this.turns.filter((s) => s !== t);
    return [...this.stored(), ...e.flatMap((s) => s.messages)];
  }
  /**
   * Replace the transcript with the server's own, keeping only the turns still in flight.
   */
  adoptSnapshot(t, e) {
    this.snapshot = nt(t), this.answered.clear(), this.overrides.clear(), this.resolved.clear(), this.continuations = /* @__PURE__ */ new WeakMap();
    const s = new Set(e);
    this.turns = this.turns.filter((r) => s.has(r));
  }
  /**
   * Determine if a snapshot has replaced the transcript the page was rendered with.
   */
  hasSnapshot() {
    return this.snapshot !== null;
  }
  /**
   * Fold the interrupts that close a snapshot into it.
   */
  closeSnapshot(t) {
    this.snapshot !== null && (this.snapshot = rt(this.snapshot, t));
  }
  /**
   * Record that the approvals a message was waiting on have been answered.
   */
  markAnswered(t) {
    this.answered.add(t), this.overrides.delete(t);
  }
  /**
   * Forget that the approvals a message was waiting on have been answered, leaving a result the stream reports later
   * free to answer them still.
   */
  unmarkAnswered(t) {
    this.answered.delete(t);
  }
  /**
   * Put the approvals the server still has pending back on the message.
   */
  restoreApprovals(t, e) {
    this.answered.delete(t), this.overrides.set(t, e);
  }
  /**
   * Record how a replayed call turned out, which answers the approval the message carrying it was waiting on.
   */
  recordResolvedCall(t) {
    this.resolved.set(t.toolCallId, {
      result: t.content,
      error: t.metadata?.error ?? null,
      state: st(t)
    });
    const e = this.everyMessage().find((s) => s.toolCalls.some((r) => r.id === t.toolCallId));
    e !== void 0 && !this.overrides.has(e.id) && this.answered.add(e.id);
  }
  /**
   * Stop rendering the server's account of the thread.
   */
  dropHistory() {
    this.dropped = !0;
  }
  /**
   * Render the server's account of the thread again.
   */
  keepHistory() {
    this.dropped = !1;
  }
  /**
   * Forget everything this browser was holding for the thread.
   */
  forget() {
    this.turns = [], this.snapshot = null, this.answered.clear(), this.overrides.clear(), this.resolved.clear(), this.continuations = /* @__PURE__ */ new WeakMap();
  }
  /**
   * Apply what this browser knows to a message, followed by the answer that resumed it where one did.
   */
  renderContinued(t, e) {
    const s = this.continuations.get(t), r = this.render(e);
    return s === void 0 ? r : J(r, this.continued(s));
  }
  /**
   * Get an answer joined with the answers that resumed it in turn.
   */
  continued(t) {
    const e = this.continuations.get(t);
    return e === void 0 ? this.render(t) : J(this.render(t), this.continued(e));
  }
  /**
   * Apply what this browser knows to a message the transcript carries.
   */
  render(t) {
    return this.withResolvedCalls(this.withApprovals(t));
  }
  /**
   * Apply what this browser knows about a message's approvals.
   */
  withApprovals(t) {
    const e = this.overrides.get(t.id);
    return e !== void 0 ? {
      ...t,
      approvals: e,
      status: e.length === 0 ? "complete" : "awaiting_approval"
    } : t.approvals.length === 0 || !this.answered.has(t.id) ? t : N(
      { ...t, approvals: [], status: "approval_responded" },
      (s) => s.state === "awaiting_approval" ? { ...s, state: "approval_responded" } : s
    );
  }
  /**
   * Fold the results of replayed calls into the message that announced them.
   */
  withResolvedCalls(t) {
    return this.resolved.size === 0 || !t.toolCalls.some((e) => this.resolved.has(e.id)) ? t : N(t, (e) => {
      const s = this.resolved.get(e.id);
      return s === void 0 ? e : { ...e, ...s };
    });
  }
}
function J(n, t) {
  return {
    ...t,
    content: z(n.content, t.content),
    reasoning: z(n.reasoning, t.reasoning),
    toolCalls: [...n.toolCalls, ...t.toolCalls],
    citations: [...n.citations, ...t.citations],
    createdAt: n.createdAt ?? t.createdAt,
    parts: [...n.parts, ...t.parts]
  };
}
function z(n, t) {
  return [n, t].filter((e) => e.trim() !== "").join(`

`);
}
function ce(n, t) {
  const e = new Set(t.map((r) => r.id)), s = n.findIndex((r) => e.has(r.id));
  return s === -1 ? [] : n.slice(0, s);
}
function Q(n) {
  for (let t = n.length - 1; t >= 0; t--)
    if (n[t].status === "awaiting_approval")
      return n[t];
  return null;
}
const V = ["RUN_FINISHED", "RUN_ERROR", "RUN_CANCELLED"], de = ["TEXT_MESSAGE_CONTENT", "REASONING_MESSAGE_CONTENT", "TOOL_CALL_ARGS"];
function fe(n) {
  return de.includes(n.type);
}
const pe = 250;
class ge {
  /**
   * Create a new chat store.
   */
  constructor(t) {
    this.config = t, this.listeners = /* @__PURE__ */ new Set(), this.status = "ready", this.error = null, this.errorCode = null, this.validationErrors = {}, this.revision = 0, this.active = null, this.observed = null, this.follower = null, this.lastSettledRunId = null, this.mounted = !1, this.notifying = !1, this.snapshot = null, this.snapshotKey = [], this.pending = [], this.lastRun = null, this.sequence = 0, this.storeId = Math.random().toString(36).slice(2, 10), this.cancelling = null, this.transcript = new ue(t), this.serverThreadId = t.source().threadId ?? null, this.session = new Ut(this.serverThreadId, t.source().offset, (s) => {
      this.revision += 1, t.onSessionChange?.(s);
    });
    const e = this.session.current();
    this.threadId = e?.threadId ?? this.serverThreadId, this.status = e === null ? "ready" : "resuming", this.getState = this.getState.bind(this), this.subscribe = this.subscribe.bind(this), this.syncSource = this.syncSource.bind(this), this.mount = this.mount.bind(this), this.send = this.send.bind(this), this.respond = this.respond.bind(this), this.approve = this.approve.bind(this), this.reject = this.reject.bind(this), this.retry = this.retry.bind(this), this.attach = this.attach.bind(this), this.sync = this.sync.bind(this), this.cancel = this.cancel.bind(this), this.detach = this.detach.bind(this), this.clearError = this.clearError.bind(this), this.reset = this.reset.bind(this);
  }
  /**
   * Get the current state, reusing the last snapshot while nothing it was built from has moved.
   */
  getState() {
    const t = this.config.source(), e = this.config.history?.(), s = [
      this.revision,
      t.threadId,
      t.messages,
      t.interrupts,
      t.transcriptPath,
      t.capabilities,
      e
    ];
    if (this.snapshot !== null && s.every((a, o) => Object.is(a, this.snapshotKey[o])))
      return this.snapshot;
    const r = this.messages(e), i = t.transcriptPath ?? null;
    return this.snapshotKey = s, this.snapshot = {
      messages: r,
      threadId: this.threadId,
      session: this.session.current(),
      status: this.status,
      streaming: this.isStreaming(),
      busy: this.isBusy(),
      error: this.error,
      errorCode: this.errorCode,
      validationErrors: this.validationErrors,
      pendingApprovals: this.status === "resuming" ? [] : Q(r)?.approvals ?? [],
      queued: this.pending.flatMap(
        ({ fields: a }) => "message" in a ? [{ id: a.messageId, content: a.message }] : []
      ),
      can: this.abilities(r),
      infiniteScrollProps: i === null ? null : { data: i, reverse: !0, buffer: pe, preserveUrl: !0 }
    }, this.snapshot;
  }
  /**
   * Register a listener for state changes.
   */
  subscribe(t) {
    return this.listeners.add(t), () => {
      this.listeners.delete(t);
    };
  }
  /**
   * Drop the local state when the payload names a different thread, following the new one where it can.
   */
  syncSource() {
    const t = this.config.source().threadId ?? null;
    t !== this.serverThreadId && (this.serverThreadId = t, t !== this.threadId && (this.detach(), this.forgetLocalState(), this.transcript.keepHistory(), this.threadId = t, this.notify(), this.mounted && this.attach()));
  }
  /**
   * Follow the thread the page named, and get the teardown that stops reading it.
   */
  mount() {
    return typeof window < "u" && (this.mounted = !0, this.attach()), () => {
      this.mounted = !1, this.detach();
    };
  }
  /**
   * Send a message, and determine if the store kept it, which a busy thread under `drop` does not.
   */
  async send(t) {
    const e = t.trim();
    if (e === "")
      return !1;
    const s = this.localId("user"), r = this.transcript.openTurn();
    r.messages = [x(s, e)];
    const i = { message: e, messageId: s };
    if (!this.isBusy() && this.pending.length === 0)
      return this.notify(), this.run(i, r);
    if (!this.isBusy())
      return this.pending = [...this.pending, { turn: r, fields: i, options: {} }], this.clearError(), !0;
    const a = this.queueBehavior();
    return a === "drop" ? (this.transcript.discardTurn(r), this.notify(), !1) : (this.pending = [...this.pending, { turn: r, fields: i, options: {} }], this.notify(), a === "interrupt" && await this.cancel(), !0);
  }
  /**
   * Answer the approvals the paused turn is waiting on.
   */
  async respond(t) {
    if (this.isBusy() || Object.keys(t).length === 0)
      return;
    const e = Q(this.messages()), s = e?.approvals ?? [];
    e !== null && this.transcript.markAnswered(e.id), await this.run({ decisions: t }, this.transcript.openTurn(), {
      respondingTo: e?.id,
      resolving: s.map((r) => r.id)
    });
  }
  /**
   * Approve a paused tool call.
   */
  approve(t) {
    return this.respond({ [t]: { action: "approve" } });
  }
  /**
   * Reject a paused tool call.
   */
  reject(t) {
    return this.respond({ [t]: { action: "reject" } });
  }
  /**
   * Replay the turn that never came back with an answer.
   */
  async retry() {
    if (this.isBusy())
      return;
    const t = this.retryableRun();
    if (t !== null) {
      t.turn.messages = t.turn.messages.filter((s) => s.role !== "assistant"), await this.run(t.fields, t.turn, t.options);
      return;
    }
    const e = Y(this.messages());
    e !== null && (this.transcript.discardStoppedAnswers(), await this.run({ message: e.content, messageId: e.id }, this.transcript.openTurn()));
  }
  /**
   * Follow the thread's stream, and wait until the read has caught up with it.
   */
  attach() {
    if (this.active !== null && !this.active.controller.signal.aborted)
      return Promise.resolve();
    const t = this.config.source();
    typeof t.threadId == "string" && typeof t.offset == "number" && this.session.begin(t.threadId, t.offset);
    const e = this.session.current(), s = this.config.connection.attach;
    return s === void 0 || e === null ? (this.settleResuming(), Promise.resolve()) : (this.follower?.threadId !== e.threadId && this.status === "ready" && this.active === null && (this.status = "resuming", this.notify()), this.follow(s, e));
  }
  /**
   * Catch up on the thread from where this browser read to, following it for as long as a run on it is live.
   */
  sync() {
    const t = this.session.current(), e = this.config.connection.attach;
    return e === void 0 || t === null ? Promise.resolve() : this.follower !== null ? this.follower.caughtUp : this.active !== null ? Promise.resolve() : this.follow(e, t);
  }
  /**
   * Stop the run, on the server as well as on the wire.
   */
  async cancel() {
    const t = this.active, e = this.config.connection.cancel;
    if (t === null) {
      const r = this.observed?.run ?? null;
      e !== void 0 && r !== null && await this.requestCancel(e, r);
      return;
    }
    if (e === void 0) {
      t.controller.abort();
      return;
    }
    const s = await this.acceptedRun(t);
    s === null || !this.isLive(t) || await this.requestCancel(e, s);
  }
  /**
   * Stop reading the thread and the turn on the wire, leaving the server to finish the run.
   */
  detach() {
    this.active?.controller.abort(), this.stopFollowing();
  }
  /**
   * Clear the error the last run reported.
   */
  clearError() {
    this.clearErrors(), this.status === "error" && (this.status = "ready", this.drain()), this.notify();
  }
  /**
   * Drop the thread, along with everything rendered from it.
   */
  reset() {
    this.detach(), this.forgetLocalState(), this.transcript.dropHistory(), this.threadId = null, this.notify();
  }
  /**
   * Open a run for the turn, and determine if the store kept the turn.
   */
  async run(t, e, s = {}) {
    const r = {
      render: this.renderRun(e, s.resolving),
      controller: new AbortController(),
      state: { kind: "submitting", waiting: [] }
    };
    this.clearErrors(), this.status = "submitted", this.active = r, this.lastRun = { fields: t, turn: e, options: s }, e.messages = [...e.messages, r.render.answer.message], this.notify();
    try {
      await this.transport(t, r), await this.finishRun(r);
    } catch (i) {
      if (i instanceof ct && this.isLive(r))
        return this.rejoin(i, t, r, s);
      this.handleFailure(i, r, s.respondingTo);
    } finally {
      this.releaseWaiting(r), this.isLive(r) && (this.active = null), this.transcript.discardIfEmpty(e), this.releaseHeld();
    }
    return !0;
  }
  /**
   * Wait for the run that holds the thread instead, keeping the undelivered turn the way `queue` says a busy thread does.
   */
  rejoin(t, e, s, r) {
    const i = this.config.connection.attach;
    if (i === void 0)
      return this.answerAgain(r.respondingTo), this.handleFailure(t, s), !0;
    const a = this.queueBehavior(), o = a === "drop" ? null : this.waitingTurn(e, s);
    this.lastRun = null, o === null ? (s.render.turn.messages = [], this.answerAgain(r.respondingTo)) : this.pending = [{ turn: o, fields: e, options: r }, ...this.pending];
    const l = this.session.begin(t.threadId, t.offset);
    this.threadId = t.threadId;
    const h = this.lastSettledRunId === t.runId, g = h ? null : this.observed ?? this.observe();
    g !== null && g.run === null && (g.run = { threadId: t.threadId, runId: t.runId }), o !== null && this.transcript.moveToEnd(o), this.status = h ? "ready" : "streaming", this.notify(), this.follow(i, l);
    const f = this.config.connection.cancel;
    return o !== null && a === "interrupt" && f !== void 0 && this.requestCancel(f, t), h && queueMicrotask(() => {
      this.drain();
    }), o !== null;
  }
  /**
   * Get the turn a refused send waits in, with the answer it never got taken off it.
   */
  waitingTurn(t, e) {
    const s = e.render.turn;
    return "message" in t ? (s.messages = s.messages.filter((r) => r !== e.render.answer.message), s) : (s.messages = [], this.transcript.openTurn());
  }
  /**
   * Show the approvals a reply that never reached the server was answering again, so they can be answered again.
   */
  answerAgain(t) {
    t !== void 0 && this.transcript.unmarkAnswered(t);
  }
  /**
   * Report a run that ended cleanly, then send the next queued turn.
   */
  async finishRun(t) {
    !this.isLive(t) || this.status === "error" || (this.status = "ready", this.notify(), t.render.turn.messages.includes(t.render.answer.message) && this.config.onFinish?.(t.render.answer.message), await this.drain());
  }
  /**
   * Send the turn, and wait for its run to settle on the thread's stream where the transport did not stream it.
   */
  async transport(t, e) {
    const s = await this.config.connection({
      signal: e.controller.signal,
      body: ae(t, { threadId: this.threadId }),
      onEvent: (o, l) => {
        this.isFresh(l, e.render) && this.handleEvent(o, e);
      }
    });
    if (s === void 0)
      return;
    const r = this.config.connection.attach;
    if (r === void 0)
      throw new Error("The chat connection accepted the turn, but has no attach to read its answer with.");
    const i = this.session.begin(s.threadId, s.offset), a = this.recordAccepted(s, e);
    this.follow(r, i), this.releaseHeld(), await a;
  }
  /**
   * Record the run the server accepted the turn as, and get the wait for it to settle on the thread's stream or be
   * abandoned.
   */
  recordAccepted(t, e) {
    const s = e.controller.signal, r = new Promise((i, a) => {
      const o = (l) => l === void 0 ? i() : a(l);
      if (this.moveRun(e, {
        kind: "accepted",
        run: { threadId: t.threadId, runId: t.runId },
        offset: t.offset,
        settle: o
      }), s.aborted) {
        o(s.reason);
        return;
      }
      s.addEventListener("abort", () => o(s.reason), { once: !0 });
    });
    return this.threadId = t.threadId, this.notify(), r;
  }
  /**
   * Follow the thread's stream, unless it is being followed already, and wait until the read has caught up.
   */
  follow(t, e) {
    const s = e.threadId, r = this.follower;
    if (r?.threadId === s && r.reading)
      return r.caughtUp;
    const i = r?.threadId === s;
    i || this.stopFollowing();
    let a = null;
    const o = {
      threadId: s,
      controller: new AbortController(),
      caughtUp: new Promise((l) => a = l),
      markCaughtUp: () => a?.(),
      reading: !0,
      backlog: i ? r.backlog.filter((l) => l.kind !== "end") : []
    };
    return this.follower = o, this.threadId = s, t({
      threadId: s,
      offset: e.offset,
      signal: o.controller.signal,
      onEvent: (l, h) => this.handleFollowedEvent(l, o, h),
      onUpToDate: (l) => this.handleUpToDate(l, o)
    }).then(
      () => this.endFollowing(o, null),
      (l) => this.endFollowing(o, l)
    ), o.caughtUp;
  }
  /**
   * Stop reading the thread's stream, leaving whatever run it was showing where it got to.
   */
  stopFollowing() {
    const t = this.follower;
    t !== null && (this.follower = null, t.controller.abort(), t.markCaughtUp(), this.dropObserved());
  }
  /**
   * Handle the follow ending on its own, which a failure does and a transport with no stream to keep open may.
   */
  endFollowing(t, e) {
    this.follower === t && (t.reading = !1, t.markCaughtUp(), this.deliver(t, { kind: "end", thrown: e }));
  }
  /**
   * Let go of a follow that ended, once everything it delivered before its end has been applied.
   */
  finishFollowing(t) {
    if (this.follower = null, t !== null) {
      this.failFollowing(t);
      return;
    }
    this.settleActive(), this.settleShown();
  }
  /**
   * Fail whatever was waiting on the thread's stream, reporting it to the store where no turn of this browser's was.
   */
  failFollowing(t) {
    const e = t instanceof Error ? t : new Error("The chat stream failed.");
    if (this.active !== null) {
      this.settleActive(e);
      return;
    }
    this.observed?.render.answer.apply({ type: "RUN_ERROR", message: e.message }), this.observed = null, this.fail(e, e instanceof F ? e.code : null);
  }
  /**
   * Apply an event from the thread's stream to the run it belongs to, which the transport hands over once each.
   */
  handleFollowedEvent(t, e, s) {
    this.follower === e && (t.type === "MESSAGES_SNAPSHOT" ? this.session.restartAt(s) : this.session.advance(s), this.deliver(e, { kind: "event", event: t, frame: s }));
  }
  /**
   * Move the session to where the read caught up, settling a run the server says is no longer live.
   */
  handleUpToDate(t, e) {
    this.follower === e && (this.session.catchUp(t.offset), e.markCaughtUp(), this.deliver(e, { kind: "position", position: t }));
  }
  /**
   * Apply what the follower delivered, behind whatever it delivered before that is still held.
   */
  deliver(t, e) {
    t.backlog = [...t.backlog, e], this.releaseHeld();
  }
  /**
   * Apply what the current follower holds, for as long as it is current and it is clear which run each event belongs to.
   */
  releaseHeld() {
    const t = this.follower;
    if (t !== null)
      for (; this.follower === t && !this.isHolding() && t.backlog.length > 0; ) {
        const [e, ...s] = t.backlog;
        t.backlog = s, this.applyDelivery(e);
      }
  }
  /**
   * Determine if the thread's stream must wait, as it does while a send not yet accepted cannot tell its own run's
   * events from another's, and while a run that ended on it has yet to unwind.
   */
  isHolding() {
    return this.active !== null && this.active.state.kind !== "accepted";
  }
  /**
   * Apply one thing a read of the thread's stream delivered.
   */
  applyDelivery(t) {
    switch (t.kind) {
      case "event":
        this.routeEvent(t.event, t.frame);
        return;
      case "position":
        this.applyPosition(t.position);
        return;
      case "end":
        this.finishFollowing(t.thrown);
    }
  }
  /**
   * Apply an event to the run it belongs to: this browser's own past where its events begin, any other otherwise.
   */
  routeEvent(t, e) {
    const s = this.active?.state, r = M(e);
    if (this.active !== null && s?.kind === "accepted" && (r === null || r > s.offset)) {
      this.handleEvent(t, this.active), V.includes(t.type) && (this.moveRun(this.active, { kind: "settled", run: s.run }), s.settle());
      return;
    }
    const i = this.observed ?? this.observe();
    this.handleEvent(t, i), V.includes(t.type) && this.settleObserved(i);
  }
  /**
   * Apply where a read caught up to: a live run is waited for, and none being live settles the one on screen.
   */
  applyPosition(t) {
    if (!t.live) {
      this.settleShown();
      return;
    }
    this.active === null && this.observed === null && this.observe(), (this.status === "resuming" || this.status === "ready" && this.active === null) && (this.status = "streaming", this.notify());
  }
  /**
   * Settle the run the thread's stream is showing, or let go of resuming where it shows none.
   */
  settleShown() {
    if (this.observed !== null) {
      this.settleObserved(this.observed);
      return;
    }
    this.settleResuming();
  }
  /**
   * Start rendering a run this browser did not send.
   */
  observe() {
    const t = { render: this.renderRun(this.transcript.openTurn()), run: null };
    this.observed = t;
    for (const e of [this.active?.render.turn, ...this.pending.map((s) => s.turn)])
      e !== void 0 && this.transcript.moveToEnd(e);
    return t;
  }
  /**
   * Let go of a run this browser did not send once it has settled, then send whatever was waiting for it.
   */
  settleObserved(t) {
    if (this.observed !== t)
      return;
    const e = t.render;
    if (this.observed = null, this.lastSettledRunId = t.run?.runId ?? null, this.transcript.discardIfEmpty(e.turn), this.active !== null || this.status === "error") {
      this.notify();
      return;
    }
    this.status = "ready", this.notify(), e.turn.messages.includes(e.answer.message) && this.config.onFinish?.(e.answer.message), this.drain();
  }
  /**
   * Forget the run this browser did not send, as one that stops reading the thread does.
   */
  dropObserved() {
    const t = this.observed;
    t !== null && (this.observed = null, this.transcript.discardIfEmpty(t.render.turn), this.active === null && this.isBusy() && (this.status = "ready"), this.notify());
  }
  /**
   * Create the state a run is rendered with.
   */
  renderRun(t, e = []) {
    return {
      turn: t,
      answer: new D(this.localId("assistant")),
      resolving: new Set(e),
      snapshot: !1,
      prompts: /* @__PURE__ */ new Map(),
      storedReplies: /* @__PURE__ */ new Set(),
      lastSequence: -1
    };
  }
  /**
   * Apply one event from the run to what is on screen.
   */
  handleEvent(t, e) {
    const s = e.render;
    if ((this.status === "submitted" || this.status === "resuming" || this.status === "ready" && e === this.observed) && (this.status = "streaming"), t.type === "MESSAGES_SNAPSHOT") {
      this.applySnapshot(t, s);
      return;
    }
    if (!(this.handlePromptFrame(t, s) || this.isStoredReply(t, s)) && !(t.type === "RUN_FINISHED" && (this.adoptStoredIds(t.messageId, t.userMessageId, s), this.finishSnapshot(t, s)))) {
      if (t.type === "RUN_STARTED") {
        this.threadId = t.threadId, this.recordRun({ threadId: t.threadId, runId: t.runId }, e), this.notify();
        return;
      }
      if (t.type === "RUN_ERROR") {
        this.recordRunError(t, e);
        return;
      }
      if (s.answer.startsAnotherMessage(t) && this.startAnotherAnswer(s), this.resolvesPausedCall(t, e) ? this.recordResolvedCall(t) : (s.answer.apply(t), this.revealAnswer(s)), this.config.onEvent?.(t), fe(t)) {
        this.notifyStreamed();
        return;
      }
      this.notify();
    }
  }
  /**
   * Fail the answer the way a refused request does, so the queue stops behind it.
   */
  recordRunError(t, e) {
    e.render.answer.apply(t), this.revealAnswer(e.render), this.config.onEvent?.(t), !(!this.isLive(e) && (e !== this.observed || this.active !== null)) && this.fail(new Error(t.message), t.code ?? null);
  }
  /**
   * Replace what is rendered with the server's own transcript of the thread.
   */
  applySnapshot(t, e) {
    e.snapshot = !0;
    const s = [e.turn, this.active?.render.turn, ...this.pending.map((r) => r.turn)];
    this.transcript.adoptSnapshot(
      t.messages,
      s.filter((r) => r !== void 0)
    ), e.turn.messages = [], e.prompts.clear(), e.storedReplies.clear(), e.answer = new D(this.localId("assistant")), this.notify();
  }
  /**
   * Fold the outcome that closes a snapshot into the stored message that announced the call.
   */
  finishSnapshot(t, e) {
    return !e.snapshot || !this.transcript.hasSnapshot() || Z(e.answer.message) ? !1 : (this.transcript.closeSnapshot(t.outcome?.interrupts ?? []), this.config.onEvent?.(t), this.notify(), !0);
  }
  /**
   * Render the prompt frames the stream carries, keeping them out of the answer.
   */
  handlePromptFrame(t, e) {
    return t.type === "TEXT_MESSAGE_START" && t.role === "user" ? (this.recordPrompt(t, e), this.notify(), !0) : t.type !== "TEXT_MESSAGE_CONTENT" && t.type !== "TEXT_MESSAGE_END" || !e.prompts.has(t.messageId) ? !1 : (t.type === "TEXT_MESSAGE_CONTENT" && (this.appendPrompt(t.messageId, t.delta, e), this.notifyStreamed()), !0);
  }
  /**
   * Determine if the frame replays a reply the transcript already carries, as a handler stores each send as it goes.
   */
  isStoredReply(t, e) {
    return t.type !== "TEXT_MESSAGE_START" && t.type !== "TEXT_MESSAGE_CONTENT" && t.type !== "TEXT_MESSAGE_END" ? !1 : (t.type === "TEXT_MESSAGE_START" && this.transcript.stored().some((s) => s.id === t.messageId) && e.storedReplies.add(t.messageId), e.storedReplies.has(t.messageId));
  }
  /**
   * Record a prompt the stream named, rendering it where neither the transcript nor this browser's own turn has it.
   */
  recordPrompt(t, e) {
    if (e.prompts.has(t.messageId))
      return;
    const s = t.clientMessageId === void 0 ? [t.messageId] : [t.messageId, t.clientMessageId], r = this.transcript.carries(s) ? null : x(t.messageId, "");
    e.prompts.set(t.messageId, r), r !== null && (e.turn.messages = [...e.turn.messages, r]);
  }
  /**
   * Append a delta to a prompt this run is rendering.
   */
  appendPrompt(t, e, s) {
    const r = s.prompts.get(t) ?? null;
    if (r === null)
      return;
    const i = x(t, r.content + e);
    s.prompts.set(t, i), s.turn.messages = s.turn.messages.map((a) => a === r ? i : a);
  }
  /**
   * Close the answer on the wire and follow the next one, as a handler sending again stored another message.
   */
  startAnotherAnswer(t) {
    t.answer.message.status = "complete", t.answer = new D(this.localId("assistant"));
  }
  /**
   * Add the answer to its turn once it has something to show.
   */
  revealAnswer(t) {
    t.turn.messages.includes(t.answer.message) || !Z(t.answer.message) || (t.turn.messages = [...t.turn.messages, t.answer.message]);
  }
  /**
   * Let go of the resuming status once there is nothing to catch up on, sending whatever was typed meanwhile.
   */
  settleResuming() {
    this.status === "resuming" && (this.status = "ready", this.notify(), this.drain());
  }
  /**
   * Determine if a frame of a turn the transport streamed itself is newer than the last one applied.
   */
  isFresh(t, e) {
    const s = M(t);
    return s === null ? !0 : s <= e.lastSequence ? !1 : (e.lastSequence = s, !0);
  }
  /**
   * Record the run the turn is answered by, which is what a cancel names.
   */
  recordRun(t, e) {
    if (!("state" in e)) {
      e.run = t;
      return;
    }
    e.state.kind === "submitting" && this.moveRun(e, { kind: "inline", run: t });
  }
  /**
   * Move this browser's own turn on, handing its run to every cancel that waited to learn it.
   */
  moveRun(t, e) {
    const s = t.state;
    if (t.state = e, s.kind === "submitting")
      for (const r of s.waiting)
        r(e.run);
  }
  /**
   * Settle this browser's own turn where it waits on the thread's stream, with the failure that ended it where one did.
   */
  settleActive(t) {
    this.active?.state.kind === "accepted" && this.active.state.settle(t);
  }
  /**
   * Get the run the turn is answered by, waiting for the send to be accepted where it has not been.
   */
  acceptedRun(t) {
    const e = t.state;
    return e.kind !== "submitting" ? Promise.resolve(e.run) : new Promise((s) => {
      e.waiting = [...e.waiting, s];
    });
  }
  /**
   * Let go of every cancel waiting on a send that ended without naming its run.
   */
  releaseWaiting(t) {
    const e = t.state;
    if (e.kind !== "submitting")
      return;
    const s = e.waiting;
    e.waiting = [];
    for (const r of s)
      r(null);
  }
  /**
   * Ask the server to stop the run, sharing one request between concurrent cancels of the same run.
   */
  requestCancel(t, e) {
    if (this.cancelling?.runId === e.runId)
      return this.cancelling.request;
    const s = t({ threadId: e.threadId, runId: e.runId }).catch((r) => this.handleCancelFailure(r)).finally(() => {
      this.cancelling?.runId === e.runId && (this.cancelling = null);
    });
    return this.cancelling = { runId: e.runId, request: s }, s;
  }
  /**
   * Report a cancel the server never accepted, leaving the read attached to a run that is still answering.
   */
  handleCancelFailure(t) {
    const e = t instanceof Error ? t : new Error("The chat run could not be stopped.");
    this.error = e.message, this.errorCode = null, this.notify(), this.config.onError?.(e);
  }
  /**
   * Adopt the rows the run persisted, retiring this live turn.
   */
  adoptStoredIds(t, e, s) {
    if (typeof t == "string" && (s.answer.message.id = t, this.transcript.continueStored(s.answer.message)), typeof e != "string")
      return;
    const r = s.turn.messages.find((i) => i.role === "user");
    r !== void 0 && (r.id = e);
  }
  /**
   * Determine if the event belongs to a call a resumed run is replaying, which another tab knows by the call
   * already being on screen.
   */
  resolvesPausedCall(t, e) {
    switch (t.type) {
      case "TOOL_CALL_START":
      case "TOOL_CALL_ARGS":
      case "TOOL_CALL_END":
      case "TOOL_CALL_RESULT":
        return e.render.resolving.has(t.toolCallId) || e === this.observed && this.transcript.carriesToolCall(t.toolCallId, e.render.turn);
      default:
        return !1;
    }
  }
  /**
   * Record how a replayed call turned out.
   */
  recordResolvedCall(t) {
    t.type === "TOOL_CALL_RESULT" && this.transcript.recordResolvedCall(t);
  }
  /**
   * Get the transcript, with the turns this browser streamed folded in.
   */
  messages(t) {
    const e = [this.active?.render.answer.message, this.observed?.render.answer.message];
    return this.transcript.messages(
      t,
      e.filter((s) => s !== void 0)
    );
  }
  /**
   * Get the run a retry replays, or null where the last one this browser sent came back answered.
   */
  retryableRun() {
    return this.lastRun === null || this.lastRun.turn.messages.some((e) => e.role === "assistant" && !St(e)) ? null : this.lastRun;
  }
  /**
   * Get what the page may do with the thread right now.
   */
  abilities(t) {
    const e = this.config.source().capabilities ?? {}, s = this.status === "resuming";
    return {
      approve: !s && e.approvals === !0,
      stream: !s && e.streaming !== !1,
      retry: e.retry === !0 && !this.isBusy() && (this.retryableRun() !== null || Y(t) !== null)
    };
  }
  /**
   * Send the next queued turn, unless the run before it failed.
   */
  async drain() {
    if (this.status === "error" || this.pending.length === 0)
      return;
    const [t, ...e] = this.pending;
    this.pending = e, await this.run(t.fields, t.turn, t.options);
  }
  /**
   * Get the behavior for a message sent while a run is on the wire.
   */
  queueBehavior() {
    return (typeof this.config.queue == "function" ? this.config.queue() : this.config.queue) ?? "queue";
  }
  /**
   * Record a failed run, reporting it to the store only while the run still speaks for it.
   */
  handleFailure(t, e, s) {
    const r = e.render.answer.message, i = this.isLive(e);
    if (t instanceof DOMException && t.name === "AbortError") {
      const o = r.content !== "";
      if (r.status = o ? "complete" : "error", o || (r.error = "Canceled."), !i)
        return;
      this.status = "ready", this.notify(), this.drain();
      return;
    }
    const a = t instanceof Error ? t : new Error("The chat request failed.");
    if (r.status = "error", r.error = a.message, !!i) {
      if (a instanceof F) {
        this.failRequest(a, s);
        return;
      }
      this.fail(a, null);
    }
  }
  /**
   * Report a refused request, with what it said about the fields and the approvals it was answering.
   */
  failRequest(t, e) {
    t.isApprovalMismatch && this.settleMismatch(t.approvals, e), this.fail(t, t.code, t.errors);
  }
  /**
   * Put back the approvals the server still has pending, or read how the thread moved past them where it has none.
   */
  settleMismatch(t, e) {
    if (this.lastRun = null, t.length > 0) {
      this.restoreApprovals(e, t);
      return;
    }
    queueMicrotask(() => {
      this.sync();
    });
  }
  /**
   * Report a failure to the store, replacing whatever errors it was showing.
   */
  fail(t, e, s = {}) {
    this.error = t.message, this.errorCode = e, this.validationErrors = s, this.status = "error", this.notify(), this.config.onError?.(t);
  }
  /**
   * Clear whatever errors the store was showing.
   */
  clearErrors() {
    this.error = null, this.errorCode = null, this.validationErrors = {};
  }
  /**
   * Determine if the run is this browser's turn on the wire.
   */
  isLive(t) {
    return this.active === t;
  }
  /**
   * Put the approvals the server still has pending back on the message.
   */
  restoreApprovals(t, e) {
    t !== void 0 && this.transcript.restoreApprovals(t, e);
  }
  /**
   * Determine if a turn is being sent or answered.
   */
  isStreaming() {
    return this.status === "submitted" || this.status === "streaming";
  }
  /**
   * Determine if the store is streaming or catching up.
   */
  isBusy() {
    return this.isStreaming() || this.status === "resuming";
  }
  /**
   * Forget everything this browser was holding for the thread.
   */
  forgetLocalState() {
    this.transcript.forget(), this.pending = [], this.lastRun = null, this.observed = null, this.lastSettledRunId = null, this.clearErrors(), this.status = "ready", this.session.clear();
  }
  /**
   * Mint an id for something this browser is rendering.
   */
  localId(t) {
    return this.sequence += 1, `${this.config.scope ?? "chat"}-${this.storeId}-${t}-${this.sequence}`;
  }
  /**
   * Announce a state change to every listener.
   */
  notify() {
    this.revision += 1, this.notifying = !1;
    for (const t of this.listeners)
      t();
  }
  /**
   * Announce a token once per turn of the event loop, since deltas outrun a frame.
   */
  notifyStreamed() {
    this.revision += 1, !this.notifying && (this.notifying = !0, queueMicrotask(() => {
      if (this.notifying) {
        this.notifying = !1;
        for (const t of this.listeners)
          t();
      }
    }));
  }
}
function Ne(n) {
  return new ge(n);
}
function Y(n) {
  for (let t = n.length - 1; t >= 0; t--) {
    const e = n[t];
    if (e.role === "user")
      return e;
    if (!St(e))
      return null;
  }
  return null;
}
function St(n) {
  return n.status === "cancelled" || n.status === "error";
}
function Z(n) {
  return n.parts.length > 0 || n.content !== "" || n.approvals.length > 0 || n.toolCalls.length > 0 || n.error !== null || n.status === "cancelled";
}
class me {
  /**
   * Create a new composer.
   */
  constructor(t) {
    this.config = t, this.listeners = /* @__PURE__ */ new Set(), this.draft = "", this.getDraft = this.getDraft.bind(this), this.setDraft = this.setDraft.bind(this), this.submit = this.submit.bind(this), this.clear = this.clear.bind(this), this.reset = this.reset.bind(this), this.subscribe = this.subscribe.bind(this);
  }
  /**
   * Get the current draft.
   */
  getDraft() {
    return this.draft;
  }
  /**
   * Set the draft, notifying the listeners when it changed.
   */
  setDraft(t) {
    t !== this.draft && (this.draft = t, this.notify());
  }
  /**
   * Send the draft, or the given message, handing a draft the store did not keep back to the reader.
   */
  submit(t) {
    const e = t === void 0, s = e ? this.draft : t;
    if (s.trim() === "")
      return;
    e && this.clear();
    const r = this.config.chat.getState().busy;
    this.config.chat.send(s).then((i) => this.restoreDraft(i, e, s)), r || this.config.beginTurn?.();
  }
  /**
   * Put a sent draft the store did not keep back, unless the reader has started a new one.
   */
  restoreDraft(t, e, s) {
    !t && e && this.draft === "" && this.setDraft(s);
  }
  /**
   * Empty the draft.
   */
  clear() {
    this.setDraft("");
  }
  /**
   * Empty the draft and the thread it was being written to.
   */
  reset() {
    this.config.chat.reset(), this.clear();
  }
  /**
   * Listen for changes to the draft.
   */
  subscribe(t) {
    return this.listeners.add(t), () => {
      this.listeners.delete(t);
    };
  }
  /**
   * Notify the listeners.
   */
  notify() {
    for (const t of this.listeners)
      t();
  }
}
function Pe(n) {
  return new me(n);
}
const ye = /^(https?:|mailto:)/i, U = "", ve = /\uE000(\d+)\uE000/g, L = "", we = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/, Se = /^[\s|:-]*$/;
function $e(n) {
  const e = Ce(n).split(`
`), s = [];
  let r = [], i = null, a = !1, o = null, l = [], h = null;
  const g = () => {
    r.length > 0 && (s.push(`<p>${R(r.join(" "))}</p>`), r = []);
  }, f = () => {
    i && (s.push(`</${i}>`), i = null);
  }, C = () => {
    a && (s.push("</blockquote>"), a = !1);
  }, T = () => {
    h && (s.push(Ie(h)), h = null);
  }, y = () => {
    g(), f(), C(), T();
  };
  for (let w = 0; w < e.length; w++) {
    const c = e[w], u = /^(```+|~~~+)\s*([^`~\s]*)$/.exec(c.trim());
    if (o !== null && u !== null && u[1].startsWith(o[0])) {
      s.push(`<pre><code>${l.join(`
`)}</code></pre>`), o = null, l = [];
      continue;
    }
    if (o !== null) {
      l.push(c);
      continue;
    }
    if (u) {
      y(), o = u[1];
      continue;
    }
    if (h && tt(c)) {
      (w < e.length - 1 || !/^[\s|]*$/.test(c)) && h.rows.push(O(c));
      continue;
    }
    if (T(), c.trim() === "") {
      y();
      continue;
    }
    const p = /^(#{1,6})\s+(\S.*|)$/.exec(c);
    if (p) {
      y();
      const m = p[1].length;
      s.push(`<h${m}>${R(p[2])}</h${m}>`);
      continue;
    }
    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(c)) {
      y(), s.push("<hr>");
      continue;
    }
    const d = /^\s*&gt;\s?(.*)$/.exec(c);
    if (d) {
      g(), f(), a || (s.push("<blockquote>"), a = !0), s.push(`<p>${R(d[1])}</p>`);
      continue;
    }
    const S = /^\s*([-*+]|\d+[.)])\s+(\S.*|)$/.exec(c);
    if (S) {
      g();
      const m = /^\d/.test(S[1]) ? "ol" : "ul";
      i !== m && (f(), s.push(`<${m}>`), i = m), s.push(`<li>${R(S[2])}</li>`);
      continue;
    }
    const I = tt(c) ? Te(c, e[w + 1]) : null;
    if (I) {
      y(), h = { alignments: I, header: O(c), rows: [] }, w += 1;
      continue;
    }
    if (be(e, w)) {
      y();
      const m = O(c);
      m.some((E) => E !== "") && (h = { alignments: m.map(() => null), header: m, rows: [] });
      break;
    }
    if (i && s[s.length - 1]?.startsWith("<li>")) {
      const m = s.pop();
      s.push(`${m.slice(0, -5)} ${R(c.trim())}</li>`);
      continue;
    }
    f(), r.push(c.trim());
  }
  return o !== null && s.push(`<pre><code>${l.join(`
`)}</code></pre>`), y(), s.join("");
}
function tt(n) {
  return Tt(n).includes("|");
}
function Te(n, t) {
  if (t === void 0 || !t.includes("|") || !we.test(t.trim()))
    return null;
  const e = O(t);
  return e.length === O(n).length ? e.map(Ee) : null;
}
function Ee(n) {
  return n.startsWith(":") && n.endsWith(":") ? "center" : n.endsWith(":") ? "right" : n.startsWith(":") ? "left" : null;
}
function be(n, t) {
  const e = n.slice(t + 1);
  return n[t].trim().startsWith("|") && e.length <= 1 && e.every((s) => Se.test(s));
}
function O(n) {
  return Tt(n).trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((t) => t.trim().replaceAll(L, "|"));
}
function Tt(n) {
  return n.replaceAll(L, "").replace(/\\\|/g, L).replace(/`[^`]+`/g, (t) => t.replaceAll("|", L));
}
function Ie(n) {
  const t = (s, r) => n.alignments.map((i, a) => {
    const o = i ? ` align="${i}"` : "";
    return `<${r}${o}>${R(s[a] ?? "")}</${r}>`;
  }).join(""), e = n.rows.map((s) => `<tr>${t(s, "td")}</tr>`).join("");
  return `<table><thead><tr>${t(n.header, "th")}</tr></thead>${e === "" ? "" : `<tbody>${e}</tbody>`}</table>`;
}
function R(n) {
  const t = [], e = (r) => (t.push(r), `${U}${t.length - 1}${U}`);
  let s = n.replaceAll(U, "");
  return s = s.replace(/`([^`]+)`/g, (r, i) => e(`<code>${i}</code>`)), s = s.replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (r, i, a) => ye.test(a.replace(/&amp;/g, "&")) ? e(`<a href="${a}" target="_blank" rel="noopener noreferrer">`) + i + e("</a>") : r), s = s.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, (r, i, a) => `<strong>${a}</strong>`), s = s.replace(new RegExp("(?<![\\w*])\\*(?=\\S)([^*]*?\\S)\\*(?![\\w*])", "g"), (r, i) => `<em>${i}</em>`), s = s.replace(new RegExp("(?<![\\w_])_(?=\\S)([^_]*?\\S)_(?![\\w_])", "g"), (r, i) => `<em>${i}</em>`), s = s.replace(/~~(?=\S)([\s\S]*?\S)~~/g, (r, i) => `<del>${i}</del>`), s.replace(ve, (r, i) => t[Number(i)]);
}
function Ce(n) {
  return n.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
const Ae = "data-prompt", et = ["wheel", "touchmove", "mousedown", "keydown"], Re = 320, _e = 24;
function ke(n, t) {
  return t.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop;
}
class Oe {
  /**
   * Create a new transcript scroll controller.
   */
  constructor({ offset: t = _e, onReserve: e }) {
    this.spacer = 0, this.mode = { kind: "idle" }, this.animation = null, this.growth = null, this.watched = null, this.release = () => {
      this.mode = this.mode.kind === "anchored" ? { ...this.mode, held: null } : { kind: "idle" }, this.cancel();
    }, this.offset = t, this.onReserve = e, this.attach = this.attach.bind(this), this.beginTurn = this.beginTurn.bind(this);
  }
  /**
   * Watch an element, or stop watching the one this controller has.
   */
  attach(t) {
    if (this.watched !== t) {
      this.cancel(), this.growth?.disconnect(), this.growth = null;
      for (const e of et)
        this.watched?.removeEventListener(e, this.release);
      if (this.watched = t, this.mode = t ? { kind: "bottom" } : { kind: "idle" }, this.reserveSpacer(0), !!t) {
        for (const e of et)
          t.addEventListener(e, this.release, { passive: !0 });
        this.growth = new MutationObserver(() => this.reserve(t)), this.growth.observe(t, {
          childList: !0,
          subtree: !0,
          characterData: !0
        }), t.scrollTop = t.scrollHeight - t.clientHeight;
      }
    }
  }
  /**
   * Anchor the newest prompt and glide to it.
   */
  async beginTurn(t) {
    const e = this.watched;
    if (!e || (await t(), this.watched !== e))
      return;
    const s = this.newestPrompt(e);
    if (!s)
      return;
    const r = ke(e, s);
    this.mode = { kind: "anchored", anchor: r, held: null }, this.reserveSpacer(e.clientHeight), await t(), this.watched === e && (this.reserve(e), this.glideTo(e, r - this.offset));
  }
  /**
   * Get the prompt of the newest turn.
   */
  newestPrompt(t) {
    const e = t.querySelectorAll(`[${Ae}]`);
    return e[e.length - 1];
  }
  /**
   * Size the spacer to the room the anchored prompt still needs.
   */
  reserve(t) {
    const e = this.mode;
    if (e.kind === "bottom") {
      t.scrollTop = t.scrollHeight - t.clientHeight;
      return;
    }
    if (e.kind !== "anchored")
      return;
    const s = this.content(t), r = s <= t.clientHeight ? 0 : t.clientHeight - (s - e.anchor) - this.offset;
    this.reserveSpacer(Math.max(0, r)), this.keepHeld(t, e.held);
  }
  /**
   * Give the spacer a height.
   */
  reserveSpacer(t) {
    this.spacer = t, this.onReserve(t);
  }
  /**
   * Get the height of the transcript without the spacer.
   */
  content(t) {
    return t.scrollHeight - this.spacer;
  }
  /**
   * Keep the held position as the spacer is retrimmed.
   */
  keepHeld(t, e) {
    if (e === null)
      return;
    const s = Math.min(e, t.scrollHeight - t.clientHeight);
    Math.abs(t.scrollTop - s) > 1 && (t.scrollTop = s);
  }
  /**
   * Animate to a position, then hold it.
   */
  glideTo(t, e) {
    this.cancel();
    const s = t.scrollTop, r = e - s;
    if (Math.abs(r) < 2) {
      this.hold(e);
      return;
    }
    const i = performance.now(), a = (o) => {
      const l = Math.min(1, (o - i) / Re);
      if (t.scrollTop = s + r * (1 - (1 - l) ** 3), l < 1) {
        this.animation = requestAnimationFrame(a);
        return;
      }
      this.animation = null, this.hold(e);
    };
    this.animation = requestAnimationFrame(a);
  }
  /**
   * Hold the position the glide arrived at.
   */
  hold(t) {
    this.mode.kind === "anchored" && (this.mode = { ...this.mode, held: t });
  }
  /**
   * Cancel the in-flight scroll animation.
   */
  cancel() {
    this.animation !== null && (cancelAnimationFrame(this.animation), this.animation = null);
  }
}
function De(n) {
  return new Oe(n);
}
export {
  F as ChatRequestError,
  Nt as ChatStreamStalledError,
  ct as ChatThreadBusyError,
  xe as connectionFor,
  Ne as createChat,
  Pe as createChatComposer,
  De as createTranscriptScroll,
  Me as isAwaitingContent,
  Ae as promptAttribute,
  $e as renderStreamingMarkdown,
  oe as resumableConnection,
  Le as transportFor
};
