import { ChatStore, ApprovalDecision, ChatAbilities, ChatMessage, ChatQueuedMessage, ChatSendOptions, ChatSession, ChatSource, ChatStatus, InfiniteScrollProps, PendingApproval } from '@laravel/converse';
import { UseChatOptions, ValueOrGetter } from '../types';
/**
 * The chat payload, or a function returning the current one.
 */
type ChatSourceInput = ValueOrGetter<ChatSource>;
/**
 * The thread a `useChat` call holds.
 */
export type UseChatReturn = {
    messages: ChatMessage[];
    threadId: string | null;
    /**
     * The thread this browser is following, and how far through its stream it has read.
     */
    session: ChatSession | null;
    streaming: boolean;
    status: ChatStatus;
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
    send: (message: string, options?: ChatSendOptions) => Promise<boolean>;
    respond: (decisions: Record<string, ApprovalDecision>) => Promise<void>;
    approve: (toolCallId: string) => Promise<void>;
    reject: (toolCallId: string) => Promise<void>;
    retry: () => Promise<void>;
    attach: () => Promise<void>;
    sync: () => Promise<void>;
    cancel: () => Promise<void>;
    clearError: () => void;
    /**
     * The framework-free store underneath, for anything this does not surface.
     */
    store: ChatStore;
};
/**
 * Hold the thread for a chat payload.
 */
export declare function useChat(source: ChatSourceInput, options?: UseChatOptions): UseChatReturn;
export {};
