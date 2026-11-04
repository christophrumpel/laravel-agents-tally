import { ChatRequestError, ChatThreadBusyError } from './errors';
import { StreamedMessage } from './message';
import { TurnFields } from './runAgentInput';
import { SessionTracker } from './session';
import { Transcript, LiveTurn } from './transcript';
import { AgUiEvent, ApprovalDecision, ChatAbilities, ChatAcceptedTurn, ChatAttachmentPolicy, ChatConnection, ChatMessage, ChatQueue, ChatQueuedMessage, ChatRunRef, ChatSendOptions, ChatSource, ChatSession, ChatStatus, ChatStreamFrame, ChatStreamPosition, ChatToolPart, InfiniteScrollProps, MessagesSnapshotEvent, PendingApproval, RunErrorEvent, RunFinishedEvent, TextMessageStartEvent } from './types';
/**
 * The state a chat renders from.
 */
export type ChatState = {
    messages: ChatMessage[];
    threadId: string | null;
    session: ChatSession | null;
    status: ChatStatus;
    streaming: boolean;
    busy: boolean;
    error: string | null;
    errorCode: string | null;
    validationErrors: Record<string, string[]>;
    waitingUntil: number | null;
    waitingSeconds: number | null;
    pendingApprovals: PendingApproval[];
    decisions: Record<string, ApprovalDecision>;
    queued: ChatQueuedMessage[];
    can: ChatAbilities;
    infiniteScrollProps: InfiniteScrollProps | null;
    attachments: ChatAttachmentPolicy | null;
};
/**
 * The configuration a chat store is created with.
 */
export type ChatStoreConfig = {
    source: () => ChatSource;
    connection: ChatConnection;
    history?: () => ChatMessage[] | undefined;
    queue?: ChatQueue | (() => ChatQueue | undefined);
    scope?: string;
    onEvent?: (event: AgUiEvent) => void;
    onFinish?: (message: ChatMessage) => void;
    onToolResult?: (part: ChatToolPart) => void;
    onError?: (error: Error) => void;
    onSessionChange?: (session: ChatSession | null) => void;
};
/**
 * The chat store, as a framework adapter consumes it.
 */
export type ChatStore = {
    getState: () => ChatState;
    subscribe: (listener: () => void) => () => void;
    syncSource: () => void;
    mount: () => () => void;
    send: (message: string, options?: ChatSendOptions) => Promise<boolean>;
    respond: (decisions: Record<string, ApprovalDecision>) => Promise<void>;
    approve: (toolCallId: string) => Promise<void>;
    reject: (toolCallId: string) => Promise<void>;
    retry: () => Promise<void>;
    attach: () => Promise<void>;
    sync: () => Promise<void>;
    cancel: () => Promise<void>;
    detach: () => void;
    clearError: () => void;
};
/**
 * The options one run is started with.
 */
type RunOptions = {
    respondingTo?: string;
    resolving?: string[];
};
/**
 * A turn waiting for the run on the wire to finish, being a message or the reply to a pause.
 */
type QueuedTurn = {
    turn: LiveTurn;
    fields: TurnFields;
    options: RunOptions;
};
/**
 * The run a retry replays.
 */
type Run = {
    fields: TurnFields;
    turn: LiveTurn;
    options: RunOptions;
};
/**
 * What a run puts on screen, whichever browser sent it.
 */
type RunRender = {
    turn: LiveTurn;
    answer: StreamedMessage;
    resolving: Set<string>;
    snapshot: boolean;
    prompts: Map<string, ChatMessage | null>;
    storedReplies: Set<string>;
    lastSequence: number;
};
/**
 * Where this browser's own turn is: resolving the files it sends, sent and not yet answered for, streamed by the
 * transport itself, accepted by the server to be read off the thread's stream, or ended there and not yet unwound.
 */
type LocalRunState = {
    kind: 'preparing';
} | {
    kind: 'submitting';
    waiting: ((run: ChatRunRef | null) => void)[];
} | {
    kind: 'inline';
    run: ChatRunRef;
} | {
    kind: 'accepted';
    run: ChatRunRef;
    offset: number;
    settle: (failure?: unknown) => void;
} | {
    kind: 'settled';
    run: ChatRunRef;
};
/**
 * This browser's own turn.
 */
type LocalRun = {
    render: RunRender;
    controller: AbortController;
    state: LocalRunState;
};
/**
 * A run the thread's stream is showing that this browser did not send, named once the stream or a refusal says which.
 */
type ObservedRun = {
    render: RunRender;
    run: ChatRunRef | null;
};
/**
 * What a read of the thread's stream delivered: an event, where it caught up to, or its own end.
 */
type Delivery = {
    kind: 'event';
    event: AgUiEvent;
    frame?: ChatStreamFrame;
} | {
    kind: 'position';
    position: ChatStreamPosition;
} | {
    kind: 'end';
    thrown: unknown;
};
/**
 * The current read of the thread's stream, until it is aborted or its end, whether caught up with nothing live or
 * failed, has been applied.
 */
type Follower = {
    threadId: string;
    controller: AbortController;
    caughtUp: Promise<void>;
    markCaughtUp: () => void;
    reading: boolean;
    backlog: Delivery[];
};
/**
 * The chat state machine, with no framework in it.
 */
export declare class ChatEngine implements ChatStore {
    protected config: ChatStoreConfig;
    protected listeners: Set<() => void>;
    protected status: ChatStatus;
    protected error: string | null;
    protected errorCode: string | null;
    protected validationErrors: Record<string, string[]>;
    protected rateLimitWait: {
        until: number;
        timer: ReturnType<typeof setTimeout>;
        ticker: ReturnType<typeof setInterval>;
    } | null;
    protected revision: number;
    protected active: LocalRun | null;
    protected observed: ObservedRun | null;
    protected follower: Follower | null;
    protected lastSettledRunId: string | null;
    protected mounted: boolean;
    protected notifying: boolean;
    protected snapshot: ChatState | null;
    protected snapshotKey: unknown[];
    protected decisions: Record<string, ApprovalDecision>;
    protected serverThreadId: string | null;
    protected session: SessionTracker;
    protected threadId: string | null;
    protected transcript: Transcript;
    protected pending: QueuedTurn[];
    protected lastRun: Run | null;
    protected sequence: number;
    protected storeId: string;
    protected cancelling: {
        runId: string;
        request: Promise<void>;
    } | null;
    /**
     * Create a new chat store.
     */
    constructor(config: ChatStoreConfig);
    /**
     * Get the current state, reusing the last snapshot while nothing it was built from has moved.
     */
    getState(): ChatState;
    /**
     * Register a listener for state changes.
     */
    subscribe(listener: () => void): () => void;
    /**
     * Drop the local state when the payload names a different thread, following the new one where it can.
     */
    syncSource(): void;
    /**
     * Follow the thread the page named, and get the teardown that stops reading it.
     */
    mount(): () => void;
    /**
     * Send a message, and determine if the store kept it, which a busy thread under `drop` does not.
     */
    send(message: string, { files }?: ChatSendOptions): Promise<boolean>;
    /**
     * Answer the approvals the paused turn is waiting on.
     */
    respond(decisions: Record<string, ApprovalDecision>): Promise<void>;
    /**
     * Approve a paused tool call, resuming once every pending approval has an answer.
     */
    approve(toolCallId: string): Promise<void>;
    /**
     * Reject a paused tool call, resuming once every pending approval has an answer.
     */
    reject(toolCallId: string): Promise<void>;
    /**
     * Hold the answer to one paused tool call, then respond with all of them once none is left unanswered.
     */
    protected decide(toolCallId: string, decision: ApprovalDecision): Promise<void>;
    /**
     * Get the held answers that still belong to a pending approval.
     */
    protected decisionsFor(approvals: PendingApproval[]): Record<string, ApprovalDecision>;
    /**
     * Replay the turn that never came back with an answer.
     */
    retry(): Promise<void>;
    /**
     * Follow the thread's stream, and wait until the read has caught up with it.
     */
    attach(): Promise<void>;
    /**
     * Catch up on the thread from where this browser read to, following it for as long as a run on it is live.
     */
    sync(): Promise<void>;
    /**
     * Stop the run, on the server as well as on the wire.
     */
    cancel(): Promise<void>;
    /**
     * Stop reading the thread and the turn on the wire, leaving the server to finish the run.
     */
    detach(): void;
    /**
     * Clear the error the last run reported.
     */
    clearError(): void;
    /**
     * Open a run for the turn, and determine if the store kept the turn.
     */
    protected run(input: TurnFields, turn: LiveTurn, options?: RunOptions): Promise<boolean>;
    /**
     * Wait for the run that holds the thread instead, keeping the undelivered turn the way `queue` says a busy thread does.
     */
    protected rejoin(busy: ChatThreadBusyError, fields: TurnFields, active: LocalRun, options: RunOptions): boolean;
    /**
     * Put a rate limited turn back at the front of the queue, to send once the wait the server named has passed.
     */
    protected waitToResend(limited: ChatRequestError, seconds: number, fields: TurnFields, active: LocalRun, options: RunOptions): boolean;
    /**
     * Get the turn a refused send waits in, with the answer it never got taken off it.
     */
    protected waitingTurn(fields: TurnFields, active: LocalRun): LiveTurn;
    /**
     * Show the approvals a reply that never reached the server was answering again, so they can be answered again.
     */
    protected answerAgain(messageId: string | undefined): void;
    /**
     * Report a run that ended cleanly, then send the next queued turn.
     */
    protected finishRun(active: LocalRun): Promise<void>;
    /**
     * Resolve the files a turn sends, fetching the ones it rebuilt from the transcript while the run can still be stopped.
     */
    protected resolveFiles(input: TurnFields, active: LocalRun): Promise<File[]>;
    /**
     * Send the turn, and wait for its run to settle on the thread's stream where the transport did not stream it.
     */
    protected transport(input: TurnFields, active: LocalRun): Promise<void>;
    /**
     * Record the run the server accepted the turn as, and get the wait for it to settle on the thread's stream or be
     * abandoned.
     */
    protected recordAccepted(accepted: ChatAcceptedTurn, active: LocalRun): Promise<void>;
    /**
     * Follow the thread's stream, unless it is being followed already, and wait until the read has caught up.
     */
    protected follow(attach: NonNullable<ChatConnection['attach']>, session: ChatSession): Promise<void>;
    /**
     * Stop reading the thread's stream, leaving whatever run it was showing where it got to.
     */
    protected stopFollowing(): void;
    /**
     * Handle the follow ending on its own, which a failure does and a transport with no stream to keep open may.
     */
    protected endFollowing(follower: Follower, thrown: unknown): void;
    /**
     * Let go of a follow that ended, once everything it delivered before its end has been applied.
     */
    protected finishFollowing(thrown: unknown): void;
    /**
     * Fail whatever was waiting on the thread's stream, reporting it to the store where no turn of this browser's was.
     */
    protected failFollowing(thrown: unknown): void;
    /**
     * Apply an event from the thread's stream to the run it belongs to, which the transport hands over once each.
     */
    protected handleFollowedEvent(event: AgUiEvent, follower: Follower, frame?: ChatStreamFrame): void;
    /**
     * Move the session to where the read caught up, settling a run the server says is no longer live.
     */
    protected handleUpToDate(position: ChatStreamPosition, follower: Follower): void;
    /**
     * Apply what the follower delivered, behind whatever it delivered before that is still held.
     */
    protected deliver(follower: Follower, delivery: Delivery): void;
    /**
     * Apply what the current follower holds, for as long as it is current and it is clear which run each event belongs to.
     */
    protected releaseHeld(): void;
    /**
     * Determine if the thread's stream must wait, as it does while a send not yet accepted cannot tell its own run's
     * events from another's, and while a run that ended on it has yet to unwind.
     */
    protected isHolding(): boolean;
    /**
     * Apply one thing a read of the thread's stream delivered.
     */
    protected applyDelivery(delivery: Delivery): void;
    /**
     * Apply an event to the run it belongs to: this browser's own past where its events begin, any other otherwise.
     */
    protected routeEvent(event: AgUiEvent, frame?: ChatStreamFrame): void;
    /**
     * Apply where a read caught up to: a live run is waited for, and none being live settles the one on screen.
     */
    protected applyPosition(position: ChatStreamPosition): void;
    /**
     * Settle the run the thread's stream is showing, or let go of resuming where it shows none.
     */
    protected settleShown(): void;
    /**
     * Start rendering a run this browser did not send.
     */
    protected observe(): ObservedRun;
    /**
     * Let go of a run this browser did not send once it has settled, then send whatever was waiting for it.
     */
    protected settleObserved(observed: ObservedRun): void;
    /**
     * Forget the run this browser did not send, as one that stops reading the thread does.
     */
    protected dropObserved(): void;
    /**
     * Create the state a run is rendered with.
     */
    protected renderRun(turn: LiveTurn, resolving?: string[]): RunRender;
    /**
     * Apply one event from the run to what is on screen.
     */
    protected handleEvent(event: AgUiEvent, owner: LocalRun | ObservedRun): void;
    /**
     * Fail the answer the way a refused request does, so the queue stops behind it.
     */
    protected recordRunError(event: RunErrorEvent, owner: LocalRun | ObservedRun): void;
    /**
     * Replace what is rendered with the server's own transcript of the thread.
     */
    protected applySnapshot(event: MessagesSnapshotEvent, render: RunRender): void;
    /**
     * Fold the outcome that closes a snapshot into the stored message that announced the call.
     */
    protected finishSnapshot(event: RunFinishedEvent, render: RunRender): boolean;
    /**
     * Render the prompt frames the stream carries, keeping them out of the answer.
     */
    protected handlePromptFrame(event: AgUiEvent, render: RunRender): boolean;
    /**
     * Determine if the frame replays a reply the transcript already carries, as a handler stores each send as it goes.
     */
    protected isStoredReply(event: AgUiEvent, render: RunRender): boolean;
    /**
     * Record a prompt the stream named, rendering it where neither the transcript nor this browser's own turn has it.
     */
    protected recordPrompt(event: TextMessageStartEvent, render: RunRender): void;
    /**
     * Append a delta to a prompt this run is rendering.
     */
    protected appendPrompt(messageId: string, delta: string, render: RunRender): void;
    /**
     * Close the answer on the wire and follow the next one, as a handler sending again stored another message.
     */
    protected startAnotherAnswer(render: RunRender): void;
    /**
     * Add the answer to its turn once it has something to show.
     */
    protected revealAnswer(render: RunRender): void;
    /**
     * Let go of the resuming status once there is nothing to catch up on, sending whatever was typed meanwhile.
     */
    protected settleResuming(): void;
    /**
     * Determine if a frame of a turn the transport streamed itself is newer than the last one applied.
     */
    protected isFresh(frame: ChatStreamFrame | undefined, render: RunRender): boolean;
    /**
     * Record the run the turn is answered by, which is what a cancel names.
     */
    protected recordRun(run: ChatRunRef, owner: LocalRun | ObservedRun): void;
    /**
     * Move this browser's own turn on, handing its run to every cancel that waited to learn it.
     */
    protected moveRun(active: LocalRun, state: Exclude<LocalRunState, {
        kind: 'preparing' | 'submitting';
    }>): void;
    /**
     * Settle this browser's own turn where it waits on the thread's stream, with the failure that ended it where one did.
     */
    protected settleActive(failure?: unknown): void;
    /**
     * Get the run the turn is answered by, waiting for the send to be accepted where it has not been.
     */
    protected acceptedRun(state: Exclude<LocalRunState, {
        kind: 'preparing';
    }>): Promise<ChatRunRef | null>;
    /**
     * Let go of every cancel waiting on a send that ended without naming its run.
     */
    protected releaseWaiting(active: LocalRun): void;
    /**
     * Ask the server to stop the run, sharing one request between concurrent cancels of the same run.
     */
    protected requestCancel(cancel: NonNullable<ChatConnection['cancel']>, run: ChatRunRef): Promise<void>;
    /**
     * Report a cancel the server never accepted, leaving the read attached to a run that is still answering.
     */
    protected handleCancelFailure(thrown: unknown): void;
    /**
     * Adopt the rows the run persisted, retiring this live turn.
     */
    protected adoptStoredIds(messageId: string | undefined, userMessageId: string | undefined, render: RunRender): void;
    /**
     * Determine if the event belongs to a call a resumed run is replaying, which another tab knows by the call
     * already being on screen.
     */
    protected resolvesPausedCall(event: AgUiEvent, owner: LocalRun | ObservedRun): boolean;
    /**
     * Record how a replayed call turned out.
     */
    protected recordResolvedCall(event: AgUiEvent): void;
    /**
     * Hand the page the tool call a result just settled.
     */
    protected reportToolResult(toolCallId: string): void;
    /**
     * Get the transcript, with the turns this browser streamed folded in.
     */
    protected messages(history?: ChatMessage[]): ChatMessage[];
    /**
     * Get the run a retry replays, or null where the last one this browser sent came back answered.
     */
    protected retryableRun(): Run | null;
    /**
     * Get what the page may do with the thread right now.
     */
    protected abilities(messages: ChatMessage[]): ChatAbilities;
    /**
     * Send the next queued turn, unless the run before it failed, a run is on the wire, or a rate limit holds it.
     */
    protected drain(): Promise<void>;
    /**
     * Get the behavior for a message sent while a run is on the wire.
     */
    protected queueBehavior(): ChatQueue;
    /**
     * Record a failed run, reporting it to the store only while the run still speaks for it.
     */
    protected handleFailure(thrown: unknown, active: LocalRun, respondingTo?: string): void;
    /**
     * Report a refused request, with what it said about the fields and the approvals it was answering.
     */
    protected failRequest(failure: ChatRequestError, respondingTo?: string): void;
    /**
     * Hold the queued turns for the seconds a rate limited send said to wait, then send the next one.
     */
    protected waitFor(seconds: number): void;
    /**
     * Stop waiting out a rate limit, along with its countdown.
     */
    protected stopWaiting(): void;
    /**
     * Get the seconds left in a rate limit's wait.
     */
    protected waitingSeconds(): number | null;
    /**
     * Put back the approvals the server still has pending, or read how the thread moved past them where it has none.
     */
    protected settleMismatch(approvals: PendingApproval[], respondingTo?: string): void;
    /**
     * Report a failure to the store, replacing whatever errors it was showing.
     */
    protected fail(failure: Error, code: string | null, validationErrors?: Record<string, string[]>): void;
    /**
     * Clear whatever errors the store was showing.
     */
    protected clearErrors(): void;
    /**
     * Determine if the run is this browser's turn on the wire.
     */
    protected isLive(run: LocalRun | ObservedRun): boolean;
    /**
     * Put the approvals the server still has pending back on the message.
     */
    protected restoreApprovals(messageId: string | undefined, approvals: PendingApproval[]): void;
    /**
     * Determine if a turn is being sent or answered.
     */
    protected isStreaming(): boolean;
    /**
     * Determine if the store is streaming or catching up.
     */
    protected isBusy(): boolean;
    /**
     * Forget everything this browser was holding for the thread.
     */
    protected forgetLocalState(): void;
    /**
     * Mint an id for something this browser is rendering.
     */
    protected localId(prefix: string): string;
    /**
     * Announce a state change to every listener.
     */
    protected notify(): void;
    /**
     * Announce a token once per turn of the event loop, since deltas outrun a frame.
     */
    protected notifyStreamed(): void;
}
/**
 * Create a new chat store.
 */
export declare function createChat(config: ChatStoreConfig): ChatStore;
export {};
