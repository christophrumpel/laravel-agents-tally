import { AgUiInterrupt, AgUiMessage, ChatMessage, ChatSource, ChatToolCall, PendingApproval, ToolCallResultEvent } from './types';
import { ChatUpload } from './upload';
/**
 * The messages of a turn this browser is rendering itself.
 */
export type LiveTurn = {
    messages: ChatMessage[];
    uploads: ChatUpload[];
};
/**
 * Where the transcript reads the server's own account of the thread from.
 */
export type TranscriptConfig = {
    source: () => ChatSource;
    history?: () => ChatMessage[] | undefined;
};
/**
 * What this browser knows about a call the server has already answered.
 */
type ResolvedCall = Pick<ChatToolCall, 'result' | 'state' | 'error'>;
/**
 * The payload's transcript as last rendered, kept so its messages hold their identity between reads.
 */
type RenderedSource = {
    messages: ChatSource['messages'];
    interrupts: ChatSource['interrupts'];
    rendered: ChatMessage[];
};
/**
 * The transcript a chat renders, being the server's own with this browser's turns folded in.
 */
export declare class Transcript {
    protected config: TranscriptConfig;
    protected turns: LiveTurn[];
    protected snapshot: ChatMessage[] | null;
    protected answered: Set<string>;
    protected overrides: Map<string, PendingApproval[]>;
    protected resolved: Map<string, ResolvedCall>;
    protected continuations: WeakMap<ChatMessage, ChatMessage>;
    protected renderedSource: RenderedSource | null;
    protected keys: Map<string, string>;
    constructor(config: TranscriptConfig);
    /**
     * Open a turn for this browser to render.
     */
    openTurn(uploads?: ChatUpload[]): LiveTurn;
    /**
     * Drop a turn, whatever it rendered.
     */
    discardTurn(turn: LiveTurn): void;
    /**
     * Release the previews a turn made, once its prompt is no longer what renders them.
     */
    releaseTurn(turn: LiveTurn): void;
    /**
     * Release the previews of the turns whose prompt the stored transcript now renders, unless they are still in flight.
     */
    protected releaseStored(storedIds: Set<string>, inFlight: LiveTurn[]): void;
    /**
     * Drop a turn that ended with nothing on screen.
     */
    discardIfEmpty(turn: LiveTurn): void;
    /**
     * Move a turn behind every other, as a turn waiting on the one after it is.
     */
    moveToEnd(turn: LiveTurn): void;
    /**
     * Drop the answers a stopped or failed run left on screen, which a retry replaces rather than repeats.
     */
    discardStoppedAnswers(): void;
    /**
     * Get the transcript, as the server last described it.
     */
    stored(history?: ChatMessage[] | undefined): ChatMessage[];
    /**
     * Render the payload's transcript, reusing the last rendering while the payload has not moved.
     */
    protected renderSource(): ChatMessage[];
    /**
     * Keep each answer on the rendering of its paused message that a re-rendered payload still carries paused, as one an
     * older page merged into does.
     */
    protected carryContinuations(previous: ChatMessage[], rendered: ChatMessage[]): void;
    /**
     * Get the transcript, with the turns this browser streamed folded in.
     */
    messages(history?: ChatMessage[], streaming?: ChatMessage[], inFlight?: LiveTurn[]): ChatMessage[];
    /**
     * Give a message this browser rendered the id of the row the run stored it as, keeping the key it was rendered under.
     */
    adoptStoredId(message: ChatMessage, id: string): void;
    /**
     * Render a paused message the server updated in place with the answer that resumed it, until the transcript carries
     * the updated copy.
     */
    continueStored(answer: ChatMessage): void;
    /**
     * Determine if the transcript or a turn this browser is rendering carries a message under one of the ids.
     */
    carries(ids: string[]): boolean;
    /**
     * Determine if a message outside the given turn carries the tool call, as a paused one being resumed does.
     */
    carriesToolCall(toolCallId: string, except: LiveTurn): boolean;
    /**
     * Get the transcript and the messages of every turn this browser is rendering, but the one left out.
     */
    protected everyMessage(except?: LiveTurn): ChatMessage[];
    /**
     * Replace the transcript with the server's own, keeping only the turns still in flight.
     */
    adoptSnapshot(messages: AgUiMessage[] | undefined, keep: LiveTurn[]): void;
    /**
     * Determine if a snapshot has replaced the transcript the page was rendered with.
     */
    hasSnapshot(): boolean;
    /**
     * Fold the interrupts that close a snapshot into it.
     */
    closeSnapshot(interrupts: AgUiInterrupt[]): void;
    /**
     * Record that the approvals a message was waiting on have been answered.
     */
    markAnswered(messageId: string): void;
    /**
     * Forget that the approvals a message was waiting on have been answered, leaving a result the stream reports later
     * free to answer them still.
     */
    unmarkAnswered(messageId: string): void;
    /**
     * Put the approvals the server still has pending back on the message.
     */
    restoreApprovals(messageId: string, approvals: PendingApproval[]): void;
    /**
     * Record how a replayed call turned out, which answers the approval the message carrying it was waiting on.
     */
    recordResolvedCall(event: ToolCallResultEvent): void;
    /**
     * Forget everything this browser was holding for the thread.
     */
    forget(): void;
    /**
     * Apply what this browser knows to a message, followed by the answer that resumed it where one did.
     */
    protected renderContinued(message: ChatMessage, copy: ChatMessage): ChatMessage;
    /**
     * Get an answer joined with the answers that resumed it in turn.
     */
    protected continued(answer: ChatMessage): ChatMessage;
    /**
     * Render a message under the key it was first rendered with.
     */
    protected withKey(message: ChatMessage): ChatMessage;
    /**
     * Apply what this browser knows to a message the transcript carries.
     */
    protected render(message: ChatMessage): ChatMessage;
    /**
     * Apply what this browser knows about a message's approvals.
     */
    protected withApprovals(message: ChatMessage): ChatMessage;
    /**
     * Fold the results of replayed calls into the message that announced them.
     */
    protected withResolvedCalls(message: ChatMessage): ChatMessage;
}
/**
 * Get the newest message that is waiting on an approval.
 */
export declare function pausedMessage(messages: ChatMessage[]): ChatMessage | null;
export {};
