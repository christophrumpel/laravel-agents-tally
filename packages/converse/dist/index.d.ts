/**
 * The transports built against one stream reader.
 */
declare type AdapterConnections = {
    resumableConnection: ResumableConnectionFactory;
    /**
     * The transport a payload's chat runs on: a JSON send that claims a run, and a follow of the thread's stream.
     */
    connectionFor: (source: () => ChatSource, options?: ConnectionOptions) => ChatConnection;
};

/**
 * One piece of a message, being either its text or a file it carried.
 */
export declare type AgUiContentPart = {
    type: string;
    text?: string | null;
    source?: {
        type: 'url' | 'data';
        value: string;
        mimeType?: string | null;
    } | null;
    metadata?: {
        filename?: string | null;
    } | null;
};

export declare type AgUiEvent = RunStartedEvent | RunFinishedEvent | RunErrorEvent | RunCancelledEvent | StepEvent | TextMessageStartEvent | TextMessageContentEvent | TextMessageEndEvent | ReasoningBoundaryEvent | ReasoningMessageStartEvent | ReasoningMessageContentEvent | ReasoningMessageEndEvent | ToolCallStartEvent | ToolCallArgsEvent | ToolCallEndEvent | ToolCallResultEvent | MessagesSnapshotEvent | CustomEvent_2;

export declare type AgUiInterrupt = {
    id: string;
    reason: string;
    message?: string | null;
    toolCallId?: string | null;
    responseSchema?: Record<string, unknown>;
    metadata?: {
        kind?: string;
        toolName?: string;
        input?: Record<string, unknown>;
    };
};

/**
 * AG-UI's own message shape, which is not the one this package renders.
 */
export declare type AgUiMessage = {
    id: string;
    role: 'user' | 'assistant' | 'system' | 'developer' | 'tool';
    content?: string | AgUiContentPart[] | null;
    name?: string | null;
    toolCallId?: string | null;
    toolCalls?: AgUiToolCall[];
    error?: string;
    metadata?: {
        denied?: boolean;
    };
    createdAt?: string | null;
    parts?: AgUiStoredPart[];
    usage?: AgUiUsage;
};

/**
 * One piece of a stored answer, a tool call naming the entry in `toolCalls` it renders and a custom part
 * the `CUSTOM` event it streamed as.
 */
export declare type AgUiStoredPart = {
    type: 'text';
    text: string;
} | {
    type: 'reasoning';
    text: string;
} | {
    type: 'tool';
    toolCallId: string;
} | {
    type: 'custom';
    name: string;
    value: Record<string, unknown>;
};

export declare type AgUiToolCall = {
    id: string;
    type?: string;
    function: {
        name: string;
        arguments: string;
    };
};

export declare type AgUiUsage = {
    provider?: string | null;
    model?: string | null;
    inputTokens?: number | null;
    outputTokens?: number | null;
    totalTokens?: number | null;
    reasoningTokens?: number | null;
    cachedInputTokens?: number | null;
};

export declare type ApprovalDecision = {
    action: 'approve';
} | {
    action: 'reject';
};

/**
 * The same capabilities as questions the markup can ask.
 */
export declare type ChatAbilities = {
    approve: boolean;
    stream: boolean;
    retry: boolean;
};

/**
 * A turn the server accepted: the run answering it, and the stream position its events begin after.
 */
export declare type ChatAcceptedTurn = ChatRunRef & {
    offset: number;
};

/**
 * Following a thread's stream from an offset, which carries on until the signal is aborted.
 */
export declare type ChatAttachRequest = {
    threadId: string;
    offset: number;
    signal: AbortSignal;
    onEvent: (event: AgUiEvent, frame?: ChatStreamFrame) => void;
    onUpToDate?: (position: ChatStreamPosition) => void;
};

/**
 * What the server supports, where an unsupported capability is absent rather than `false`.
 */
export declare type ChatCapabilities = {
    streaming?: boolean;
    approvals?: boolean;
    retry?: boolean;
    [capability: string]: boolean | undefined;
};

export declare type ChatCitation = {
    title: string | null;
    url: string;
};

/**
 * The input area's state and rules.
 */
export declare type ChatComposer = {
    getDraft: () => string;
    setDraft: (value: string) => void;
    submit: (message?: string) => void;
    clear: () => void;
    reset: () => void;
    subscribe: (listener: () => void) => () => void;
};

/**
 * The store the composer sends to, and what it does once a turn is on its way.
 */
export declare type ChatComposerConfig = {
    chat: ChatStore;
    beginTurn?: () => void;
};

/**
 * A transport, with an optional `attach` for the ones that can follow a thread, which one that resolves with an
 * accepted turn needs, and `cancel` for the ones that can stop a run on the server rather than only on the wire.
 */
export declare type ChatConnection = ((request: ChatConnectionRequest) => Promise<ChatAcceptedTurn | void>) & {
    attach?: (request: ChatAttachRequest) => Promise<void>;
    cancel?: (request: ChatRunRef) => Promise<void>;
};

/**
 * Sending a turn. A transport that streams the answer itself hands it to `onEvent` and resolves once the turn
 * is over; one whose answer arrives on the thread's stream resolves with the turn the server accepted.
 */
export declare type ChatConnectionRequest = {
    body: Record<string, unknown>;
    signal: AbortSignal;
    onEvent: (event: AgUiEvent, frame?: ChatStreamFrame) => void;
};

/**
 * An extension part, where writing the same `id` again replaces it rather than appending.
 */
export declare type ChatDataPart = {
    type: `data-${string}`;
    id: string | null;
    data: Record<string, unknown>;
};

export declare type ChatFilePart = {
    type: 'file';
    filename: string;
    mediaType: string | null;
    url: string | null;
};

export declare type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    reasoning: string;
    status: ChatMessageStatus;
    toolCalls: ChatToolCall[];
    approvals: PendingApproval[];
    citations: ChatCitation[];
    usage: ChatUsage | null;
    error: string | null;
    provider: string | null;
    model: string | null;
    createdAt: string | null;
    parts: ChatMessagePart[];
};

/**
 * One piece of a rendered message, discriminated by Vercel's `UIMessagePart` names.
 */
export declare type ChatMessagePart = ChatTextPart | ChatReasoningPart | ChatToolPart | ChatSourcePart | ChatFilePart | ChatDataPart;

export declare type ChatMessageStatus = 'streaming' | 'complete' | 'cancelled' | 'awaiting_approval' | 'approval_responded' | 'error';

/**
 * Everything the server puts in the page for a chat to mount on.
 */
export declare type ChatPayload = {
    threadId: string | null;
    offset?: number | null;
    endpoint: string;
    streamEndpoint?: string | null;
    messages: ChatTranscript;
    interrupts?: AgUiInterrupt[];
    transcriptPath: string | null;
    capabilities: ChatCapabilities;
};

/**
 * What becomes of a message sent while the thread is answering, where `interrupt` stops that run first.
 */
export declare type ChatQueue = 'queue' | 'drop' | 'interrupt';

/**
 * A message waiting for the run on the wire, whose id is the user message it rendered as.
 */
export declare type ChatQueuedMessage = {
    id: string;
    content: string;
};

export declare type ChatReasoningPart = {
    type: 'reasoning';
    text: string;
};

/**
 * Thrown for a response that never became a stream.
 */
export declare class ChatRequestError extends Error {
    readonly status: number;
    readonly errors: Record<string, string[]>;
    readonly approvals: PendingApproval[];
    readonly body: string;
    readonly code: string | null;
    constructor(message: string, status: number, errors?: Record<string, string[]>, approvals?: PendingApproval[], body?: string, code?: string | null);
    /**
     * Determine if the response refused a resume the thread had moved past.
     */
    get isApprovalMismatch(): boolean;
}

/**
 * A run on a thread, which is what a cancel names.
 */
export declare type ChatRunRef = {
    threadId: string;
    runId: string;
};

/**
 * How far through the thread's stream this browser has read.
 */
export declare type ChatSession = {
    threadId: string;
    offset: number;
};

/**
 * What a chat mounts on, of which a bare `{ endpoint }` is the smallest valid payload.
 */
export declare type ChatSource = Pick<ChatPayload, 'endpoint'> & Partial<Omit<ChatPayload, 'endpoint'>>;

export declare type ChatSourcePart = {
    type: 'source-url';
    sourceId: string;
    url: string;
    title: string | null;
};

/**
 * The state a chat renders from.
 */
export declare type ChatState = {
    messages: ChatMessage[];
    threadId: string | null;
    session: ChatSession | null;
    status: ChatStatus;
    streaming: boolean;
    busy: boolean;
    error: string | null;
    errorCode: string | null;
    validationErrors: Record<string, string[]>;
    pendingApprovals: PendingApproval[];
    queued: ChatQueuedMessage[];
    can: ChatAbilities;
    infiniteScrollProps: InfiniteScrollProps | null;
};

/**
 * Where a turn is, with `submitted` in flight and `resuming` replaying a durable tail.
 */
export declare type ChatStatus = 'ready' | 'submitted' | 'streaming' | 'resuming' | 'error';

/**
 * The chat store, as a framework adapter consumes it.
 */
export declare type ChatStore = {
    getState: () => ChatState;
    subscribe: (listener: () => void) => () => void;
    syncSource: () => void;
    mount: () => () => void;
    send: (message: string) => Promise<boolean>;
    respond: (decisions: Record<string, ApprovalDecision>) => Promise<void>;
    approve: (toolCallId: string) => Promise<void>;
    reject: (toolCallId: string) => Promise<void>;
    retry: () => Promise<void>;
    attach: () => Promise<void>;
    sync: () => Promise<void>;
    cancel: () => Promise<void>;
    detach: () => void;
    clearError: () => void;
    reset: () => void;
};

/**
 * The configuration a chat store is created with.
 */
export declare type ChatStoreConfig = {
    source: () => ChatSource;
    connection: ChatConnection;
    history?: () => ChatMessage[] | undefined;
    queue?: ChatQueue | (() => ChatQueue | undefined);
    scope?: string;
    onEvent?: (event: AgUiEvent) => void;
    onFinish?: (message: ChatMessage) => void;
    onError?: (error: Error) => void;
    onSessionChange?: (session: ChatSession | null) => void;
};

/**
 * The sentinel a read of the thread's stream ends on, sent as a `converse-stream-end` event.
 */
export declare type ChatStreamEnd = {
    reason: 'up-to-date';
    offset: number | string;
    live: boolean;
};

export declare type ChatStreamFrame = {
    event: string | null;
    id: string | null;
    data: string;
};

/**
 * Where a read of the thread's stream caught up to, and whether a run on the thread is still queued or running.
 */
export declare type ChatStreamPosition = {
    offset: number;
    live: boolean;
};

/**
 * Thrown when a read has been reconnecting with nothing to show for it.
 */
export declare class ChatStreamStalledError extends Error {
    readonly attempts: number;
    readonly reason: unknown;
    constructor(attempts: number, reason?: unknown);
}

export declare type ChatTextPart = {
    type: 'text';
    text: string;
};

/**
 * Thrown for a turn the server refused because another run holds the thread, naming that run and the stream
 * position its events begin after.
 */
export declare class ChatThreadBusyError extends Error {
    readonly threadId: string;
    readonly runId: string;
    readonly offset: number;
    constructor(threadId: string, runId: string, offset: number);
}

export declare type ChatToolCall = {
    id: string;
    name: string;
    arguments: Record<string, unknown>;
    result: string | null;
    state: ChatToolCallState;
    error: string | null;
};

/**
 * The state of a tool call, where `approval_responded` is the gap between the click and the outcome.
 */
export declare type ChatToolCallState = 'running' | 'complete' | 'error' | 'denied' | 'awaiting_approval' | 'approval_responded';

export declare type ChatToolPart = {
    type: 'dynamic-tool';
    toolName: string;
    toolCallId: string;
    state: ChatToolCallState;
    input: Record<string, unknown>;
    output: string | null;
    errorText: string | null;
};

/**
 * The server's transcript in AG-UI's shape, either as an array or in Inertia's `ScrollProp` wrapper, ordered newest first.
 */
export declare type ChatTranscript = AgUiMessage[] | {
    data: AgUiMessage[];
};

export declare type ChatUsage = {
    inputTokens?: number | null;
    outputTokens?: number | null;
    totalTokens?: number | null;
};

/**
 * Build the transport a payload's chat runs on, which follows the thread from the payload's offset.
 */
export declare const connectionFor: AdapterConnections['connectionFor'];

/**
 * The options every connection in this package accepts.
 */
export declare type ConnectionOptions = {
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    csrfToken?: string;
};

/**
 * Create a new chat store.
 */
export declare function createChat(config: ChatStoreConfig): ChatStore;

/**
 * Create a new composer.
 */
export declare function createChatComposer(config: ChatComposerConfig): ChatComposer;

/**
 * Create a new transcript scroll controller.
 */
export declare function createTranscriptScroll(options: TranscriptScrollOptions): TranscriptScrollController;

declare type CustomEvent_2 = {
    type: 'CUSTOM';
    name: string;
    value: Record<string, unknown>;
};
export { CustomEvent_2 as CustomEvent }

export declare type InfiniteScrollProps = {
    data: string;
    reverse: true;
    buffer: number;
    preserveUrl: true;
};

/**
 * A turn that has started but has nothing to show yet.
 */
export declare function isAwaitingContent(message: ChatMessage): boolean;

/**
 * The server's own transcript of the thread, which replaces what is rendered rather than folding into it.
 */
export declare type MessagesSnapshotEvent = {
    type: 'MESSAGES_SNAPSHOT';
    messages: AgUiMessage[];
};

export declare type PendingApproval = {
    id: string;
    tool: string;
    arguments: Record<string, unknown>;
    reason?: string | null;
};

/**
 * The attribute that marks the prompt to anchor on.
 */
export declare const promptAttribute = "data-prompt";

export declare type ReasoningBoundaryEvent = {
    type: 'REASONING_START' | 'REASONING_END';
    messageId: string;
};

export declare type ReasoningMessageContentEvent = {
    type: 'REASONING_MESSAGE_CONTENT';
    messageId: string;
    delta: string;
};

export declare type ReasoningMessageEndEvent = {
    type: 'REASONING_MESSAGE_END';
    messageId: string;
};

export declare type ReasoningMessageStartEvent = {
    type: 'REASONING_MESSAGE_START';
    messageId: string;
    role: string;
};

/**
 * Render markdown that is still arriving, escaped first and emitting fixed tags.
 */
export declare function renderStreamingMarkdown(markdown: string): string;

/**
 * Build the resumable transport, which follows a thread's stream from where it left off.
 */
export declare const resumableConnection: ResumableConnectionFactory;

/**
 * Builds the resumable transport from the payload the server rendered.
 */
declare type ResumableConnectionFactory = (source: ChatSource | (() => ChatSource), options?: ResumableConnectionOptions) => ChatConnection;

/**
 * The options a resumable connection takes beside its payload.
 */
export declare type ResumableConnectionOptions = {
    [Option in keyof ConnectionOptions]?: ConnectionOptions[Option] | (() => ConnectionOptions[Option]);
} & {
    onOffset?: (session: ChatSession) => void;
    /**
     * How many reads in a row may fail before the connection stops following the thread.
     */
    idleAttempts?: number;
    /**
     * How long, in milliseconds, a read waits for the next frame. Defaults to the follow window the stream route
     * advertises plus five seconds, or 45 seconds where it advertises none.
     */
    readIdleTimeout?: number;
};

/**
 * The frame a stopped run ends on, which is what tells a resuming reader it was not merely cut off.
 */
export declare type RunCancelledEvent = {
    type: 'RUN_CANCELLED';
    threadId: string;
    runId: string;
};

export declare type RunErrorEvent = {
    type: 'RUN_ERROR';
    message: string;
    code?: string | null;
};

export declare type RunFinishedEvent = {
    type: 'RUN_FINISHED';
    threadId: string;
    runId: string;
    messageId?: string;
    userMessageId?: string;
    usage?: AgUiUsage[];
    metadata?: {
        finishReason?: string;
    };
    outcome?: {
        type: 'interrupt';
        interrupts: AgUiInterrupt[];
    };
};

export declare type RunStartedEvent = {
    type: 'RUN_STARTED';
    threadId: string;
    runId: string;
};

export declare type StepEvent = {
    type: 'STEP_STARTED' | 'STEP_FINISHED';
    stepName: string;
};

export declare type TextMessageContentEvent = {
    type: 'TEXT_MESSAGE_CONTENT';
    messageId: string;
    delta: string;
};

export declare type TextMessageEndEvent = {
    type: 'TEXT_MESSAGE_END';
    messageId: string;
};

export declare type TextMessageStartEvent = {
    type: 'TEXT_MESSAGE_START';
    messageId: string;
    role: string;
    clientMessageId?: string;
};

export declare type ToolCallArgsEvent = {
    type: 'TOOL_CALL_ARGS';
    toolCallId: string;
    delta: string;
};

export declare type ToolCallEndEvent = {
    type: 'TOOL_CALL_END';
    toolCallId: string;
};

export declare type ToolCallResultEvent = {
    type: 'TOOL_CALL_RESULT';
    messageId: string;
    toolCallId: string;
    content: string;
    role?: string;
    metadata?: {
        error?: string;
        denied?: boolean;
    };
};

export declare type ToolCallStartEvent = {
    type: 'TOOL_CALL_START';
    toolCallId: string;
    toolCallName: string;
    parentMessageId?: string | null;
};

/**
 * What an adapter may ask of the transcript's scroll position.
 */
export declare type TranscriptScrollController = {
    attach: (element: HTMLElement | null) => void;
    beginTurn: (afterRender: () => Promise<void>) => Promise<void>;
};

/**
 * The offset to anchor at, and the callback that renders the spacer.
 */
export declare type TranscriptScrollOptions = {
    offset?: number;
    onReserve: (height: number) => void;
};

/**
 * Build the transport a chat runs on, reading its options afresh for every request so a changed one takes effect on the next turn.
 */
export declare function transportFor(source: () => ChatSource, options: () => TransportOptions): ChatConnection;

/**
 * The transport a chat is given, or the options the default one is built from.
 */
export declare type TransportOptions = ConnectionOptions & {
    connection?: ChatConnection;
};

export { }
