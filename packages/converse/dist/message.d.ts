import { AgUiEvent, AgUiInterrupt, AgUiMessage, ChatFilePart, ChatMessage, ChatMessagePart, ChatPartGroup, ChatToolCall, ChatTranscript, ChatToolCallState, ChatDataPart, CustomEvent, RunFinishedEvent, ToolCallResultEvent } from './types';
/**
 * One run of text or reasoning, and the step of the run it belongs to.
 */
type Segment = {
    step: number;
    text: string;
    closed: boolean;
};
/**
 * The two kinds of text a run streams.
 */
type SegmentKind = 'text' | 'reasoning';
/**
 * Get the state a tool call's result leaves it in.
 */
export declare function toolCallStateFrom(event: ToolCallResultEvent): ChatToolCallState;
/**
 * Render the server's transcript, with the approvals its last run paused on.
 */
export declare function transcriptFrom(transcript: ChatTranscript | undefined, interrupts: AgUiInterrupt[] | undefined): ChatMessage[];
/**
 * A turn that has started but has nothing to show yet.
 */
export declare function isAwaitingContent(message: ChatMessage): boolean;
/**
 * A turn that is waiting on its next part, before its first part arrives or after a tool call returned.
 */
export declare function isAwaitingNextPart(message: ChatMessage): boolean;
/**
 * Get a readable title for a tool's name, the way `Str::headline` writes it, though keeping an acronym whole.
 */
export declare function toolTitle(name: string): string;
/**
 * Fold the consecutive calls of the same tool, running or done, so a tool called again reads as one badge.
 */
export declare function foldToolCalls(parts: ChatMessagePart[]): ChatPartGroup[];
/**
 * Create the message for a turn this browser is sending.
 */
export declare function createUserMessage(id: string, content: string, files?: ChatFilePart[]): ChatMessage;
/**
 * Render `MESSAGES_SNAPSHOT` as a transcript.
 */
export declare function messagesFromSnapshot(messages: AgUiMessage[] | undefined): ChatMessage[];
/**
 * Fold a settled run's open approvals into the transcript it was served with.
 */
export declare function applySnapshotApprovals(messages: ChatMessage[], interrupts: AgUiInterrupt[]): ChatMessage[];
/**
 * Apply a change to a tool call in the parts and in the list derived from them.
 */
export declare function patchToolCalls(message: ChatMessage, patch: (call: ChatToolCall) => ChatToolCall): ChatMessage;
/**
 * Folds an AG-UI stream into one assistant message, mutating it in place.
 */
export declare class StreamedMessage {
    /**
     * The message the stream is being folded into.
     */
    message: ChatMessage;
    /**
     * The run's current step, as `STEP_STARTED` reports it.
     */
    protected step: number;
    /**
     * The text segments, by message id.
     */
    protected textSegments: Map<string, Segment>;
    /**
     * The reasoning segments, by message id.
     */
    protected reasoningSegments: Map<string, Segment>;
    /**
     * Where each step's part sits in `parts`, per kind.
     */
    protected partIndexes: Record<SegmentKind, Map<number, number>>;
    /**
     * Where each tool call's part sits in `parts`.
     */
    protected toolCallIndexes: Map<string, number>;
    /**
     * The `TOOL_CALL_ARGS` deltas, accumulated until the call closes.
     */
    protected toolCallArguments: Map<string, string>;
    /**
     * Create a new streamed message.
     */
    constructor(id: string);
    /**
     * Apply an event to the message.
     */
    apply(event: AgUiEvent): this;
    /**
     * Determine if the event opens another message, which a handler run, having no steps, does each time it sends.
     */
    startsAnotherMessage(event: AgUiEvent): boolean;
    /**
     * Fail the calls a stopped run never answered, which would otherwise read as running forever.
     */
    protected settleRunningCalls(): void;
    /**
     * Resolve the call a result belongs to.
     */
    protected applyToolCallResult(event: ToolCallResultEvent): void;
    /**
     * Apply the usage, the model and any approvals the finished run carries.
     */
    protected applyRunFinished(event: RunFinishedEvent): void;
    /**
     * Apply an extension event, which is a citation, a step of a provider's tool, or a data part.
     */
    protected applyCustom(event: CustomEvent): void;
    /**
     * Get the segments of a kind.
     */
    protected segmentsFor(kind: SegmentKind): Map<string, Segment>;
    /**
     * Open the segment a message id names, leaving the part to wait for the first delta, since a model that
     * thinks in private sends a start and never a delta.
     */
    protected startSegment(kind: SegmentKind, id: string): Segment;
    /**
     * Mark a segment finished.
     */
    protected closeSegment(kind: SegmentKind, id: string): void;
    /**
     * Get the segment a delta belongs to, replacing one that has already closed.
     */
    protected openSegment(kind: SegmentKind, id: string): Segment;
    /**
     * Add a delta to its segment, and to the part the step renders.
     */
    protected appendSegment(kind: SegmentKind, id: string, delta: string): void;
    /**
     * Determine if a step has opened a part of this kind.
     */
    protected hasPartForStep(kind: SegmentKind, step: number): boolean;
    /**
     * Rewrite a step's part, addressed by step rather than by position.
     */
    protected updatePartForStep(kind: SegmentKind, step: number, text: string): void;
    /**
     * Append a tool call as a part, which is the only place it is held.
     */
    protected recordToolCall(call: ChatToolCall): void;
    /**
     * Apply a change to a tool call, announcing one this stream never saw.
     */
    protected updateToolCall(toolCallId: string, update: (call: ChatToolCall) => void, announce?: () => ChatToolCall): void;
    /**
     * Get a tool call by its id.
     */
    protected toolCallFor(toolCallId: string): ChatToolCall | undefined;
    /**
     * Derive the tool calls from the parts that hold them.
     */
    protected deriveToolCalls(): void;
    /**
     * Record a data part, replacing the one that shares its id.
     */
    protected recordDataPart(part: ChatDataPart): void;
}
export {};
