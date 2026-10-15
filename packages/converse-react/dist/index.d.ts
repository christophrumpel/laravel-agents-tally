import { AgUiEvent } from '@laravel/converse';
import { ApprovalDecision } from '@laravel/converse';
import { ChatAbilities } from '@laravel/converse';
import { ChatComposer } from '@laravel/converse';
import { ChatConnection } from '@laravel/converse';
import { ChatMessage } from '@laravel/converse';
import { ChatQueue } from '@laravel/converse';
import { ChatQueuedMessage } from '@laravel/converse';
import { ChatRequestError } from '@laravel/converse';
import { ChatSession } from '@laravel/converse';
import { ChatSource } from '@laravel/converse';
import { ChatStatus } from '@laravel/converse';
import { ChatStore } from '@laravel/converse';
import { ChatStreamStalledError } from '@laravel/converse';
import { ChatThreadBusyError } from '@laravel/converse';
import { CSSProperties } from 'react';
import { InfiniteScrollProps } from '@laravel/converse';
import { isAwaitingContent } from '@laravel/converse';
import { PendingApproval } from '@laravel/converse';
import { promptAttribute } from '@laravel/converse';
import { ReactNode } from 'react';
import { Ref } from 'react';
import { RefCallback } from 'react';
import { renderStreamingMarkdown } from '@laravel/converse';
import { resumableConnection } from '@laravel/converse';

/**
 * Render a chat for a chat payload. A ref receives the same values as the render prop.
 */
export declare function Chat({ chat, queue, history, connection, headers, csrfToken, credentials, onEvent, onFinish, onError, hasPrevious, loadPrevious, anchorPrompts, children, ref, }: ChatProps): ReactNode;

/**
 * The input area's bindings.
 */
export declare type ChatComposerBindings = {
    draft: string;
    setDraft: (value: string) => void;
    /**
     * Attach to the scrollable element: `<div ref={composer.container}>`.
     */
    container: RefCallback<HTMLElement>;
    /**
     * Render on an empty element placed last inside the container.
     */
    spacerStyle: CSSProperties;
    submit: (message?: string) => void;
    clear: () => void;
};

export declare type ChatProps = {
    chat: ChatSource;
    /**
     * What to do with a message typed while an answer is streaming, read afresh each time one is.
     */
    queue?: UseChatOptions['queue'];
    /**
     * The transcript, when it does not come from the payload.
     */
    history?: ChatMessage[];
    /**
     * Replaces the transport, while the endpoint still comes from the payload.
     */
    connection?: ChatConnection;
    headers?: Record<string, string>;
    /**
     * Overrides the CSRF token discovery.
     */
    csrfToken?: string;
    credentials?: RequestCredentials;
    onEvent?: (event: AgUiEvent) => void;
    onFinish?: (message: ChatMessage) => void;
    onError?: (error: Error) => void;
    /**
     * Determine if there is an older page of messages to load.
     */
    hasPrevious?: boolean;
    /**
     * Load the previous page of messages.
     */
    loadPrevious?: () => void;
    /**
     * Anchor each new prompt near the top of the transcript, on by default.
     */
    anchorPrompts?: boolean;
    children: (props: ChatRenderProps) => ReactNode;
    /**
     * Receives the same values as the render prop, for code outside it.
     */
    ref?: Ref<ChatRef>;
};

/**
 * The properties of the `<Chat>` component.
 */
/**
 * What a ref on `<Chat>` receives: the same values as the render prop.
 */
export declare type ChatRef = ChatRenderProps;

/**
 * The properties the render function of `<Chat>` receives.
 */
export declare type ChatRenderProps = Omit<UseChatReturn, 'store'> & {
    hasPrevious: boolean;
    loadPrevious: () => void;
    composer: ChatComposerBindings;
    /**
     * Determine if a message is waiting on its first content.
     */
    isAwaitingContent: (message: ChatMessage) => boolean;
};

export { ChatRequestError }

/**
 * The chat payload, or a function returning the current one.
 */
declare type ChatSourceInput = ValueOrGetter<ChatSource>;

export { ChatStreamStalledError }

export { ChatThreadBusyError }

export { isAwaitingContent }

export { promptAttribute }

export { renderStreamingMarkdown }

export { resumableConnection }

/**
 * The bindings a `useTranscriptScroll` call holds.
 */
export declare type TranscriptScroll = {
    /**
     * Attach to the scrollable element: `<div ref={container}>`.
     */
    container: RefCallback<HTMLElement>;
    /**
     * Render on an empty element placed last inside the container.
     */
    spacerStyle: CSSProperties;
    /**
     * Call right after sending.
     */
    beginTurn: () => Promise<void>;
};

/**
 * Hold the thread for a chat payload.
 */
export declare function useChat(source: ChatSourceInput, options?: UseChatOptions): UseChatReturn;

/**
 * The draft a `useChatComposer` call holds.
 */
export declare type UseChatComposer = Pick<ChatComposer, 'submit' | 'clear' | 'reset'> & {
    draft: string;
    setDraft: (value: string) => void;
    composer: ChatComposer;
};

/**
 * Hold the input area's draft for a chat store.
 */
export declare function useChatComposer(chat: ChatStore, { beginTurn }?: UseChatComposerOptions): UseChatComposer;

/**
 * The options a composer may be created with.
 */
export declare type UseChatComposerOptions = {
    beginTurn?: () => void;
};

/**
 * The options a chat may be created with.
 */
export declare type UseChatOptions = {
    connection?: ChatConnection;
    /**
     * The transcript, when it does not come from the payload.
     */
    history?: ValueOrGetter<ChatMessage[] | undefined>;
    /**
     * What to do with a message typed while an answer is streaming, read afresh each time one is.
     */
    queue?: ChatQueue;
    /**
     * Extra headers to send with every request.
     */
    headers?: Record<string, string>;
    /**
     * Overrides the CSRF token discovery.
     */
    csrfToken?: string;
    credentials?: RequestCredentials;
    onEvent?: (event: AgUiEvent) => void;
    onFinish?: (message: ChatMessage) => void;
    onError?: (error: Error) => void;
    /**
     * Called with the thread and how far through its stream this browser has read, each time that moves.
     */
    onSessionChange?: (session: ChatSession | null) => void;
};

/**
 * The thread a `useChat` call holds.
 */
export declare type UseChatReturn = {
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
    pendingApprovals: PendingApproval[];
    queued: ChatQueuedMessage[];
    can: ChatAbilities;
    infiniteScrollProps: InfiniteScrollProps | null;
    send: (message: string) => Promise<boolean>;
    respond: (decisions: Record<string, ApprovalDecision>) => Promise<void>;
    approve: (toolCallId: string) => Promise<void>;
    reject: (toolCallId: string) => Promise<void>;
    retry: () => Promise<void>;
    attach: () => Promise<void>;
    sync: () => Promise<void>;
    cancel: () => Promise<void>;
    clearError: () => void;
    reset: () => void;
    /**
     * The framework-free store underneath, for anything this does not surface.
     */
    store: ChatStore;
};

/**
 * Anchor the newest prompt near the top of the transcript and hold it there.
 */
export declare function useTranscriptScroll({ offset }?: {
    offset?: number;
}): TranscriptScroll;

/**
 * A value, or a function returning the current one.
 */
export declare type ValueOrGetter<T> = T | (() => T);


export * from "@laravel/converse";

export { }
