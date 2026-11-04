import { ChatSession, ChatStreamFrame } from './types';
/**
 * The thread a browser is following, and how far through its stream it has read.
 */
export declare class SessionTracker {
    protected onChange: (session: ChatSession | null) => void;
    protected session: ChatSession | null;
    constructor(threadId: string | null, offset: number | null | undefined, onChange: (session: ChatSession | null) => void);
    /**
     * Get the thread being followed, or null where this browser is following none.
     */
    current(): ChatSession | null;
    /**
     * Start following the thread from the offset, unless this browser is reading it already.
     */
    begin(threadId: string, offset: number): ChatSession;
    /**
     * Move the offset to the frame's position, where the frame is past it.
     */
    advance(frame: ChatStreamFrame | undefined): void;
    /**
     * Move the offset to the snapshot's position, even back past where the session was.
     */
    restartAt(frame: ChatStreamFrame | undefined): void;
    /**
     * Move the offset to where a read of the stream caught up to.
     */
    catchUp(offset: number): void;
    /**
     * Forget the thread this browser was following.
     */
    clear(): void;
    /**
     * Move the session to the offset, replacing rather than mutating it so a snapshot of the state keeps its own.
     */
    protected moveTo(session: ChatSession, offset: number): void;
}
/**
 * Get the frame's position in the stream it was read from, or null where it has none.
 */
export declare function frameSequence(frame: ChatStreamFrame | undefined): number | null;
/**
 * Read an offset that may have arrived as a number or a string.
 */
export declare function numericOffset(value: unknown): number | null;
