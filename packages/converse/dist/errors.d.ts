import { PendingApproval } from './types';
/**
 * A failed response, as a `StreamResponseError` reports it.
 */
export type StreamResponseFailure = {
    status: number;
    body: string;
    retryAfter?: string | null;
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
    readonly retryAfter: number | null;
    constructor(message: string, status: number, errors?: Record<string, string[]>, approvals?: PendingApproval[], body?: string, code?: string | null, retryAfter?: number | null);
    /**
     * Determine if the response refused a resume the thread had moved past.
     */
    get isApprovalMismatch(): boolean;
}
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
/**
 * Thrown when a read has been reconnecting with nothing to show for it.
 */
export declare class ChatStreamStalledError extends Error {
    readonly attempts: number;
    readonly reason: unknown;
    constructor(attempts: number, reason?: unknown);
}
/**
 * Thrown for a stream that opened and then stopped sending bytes.
 */
export declare class SseStreamIdleError extends Error {
    readonly timeout: number;
    constructor(timeout: number);
}
/**
 * Build the error a failed request is reported to the store as.
 */
export declare function toRequestError(error: StreamResponseFailure): ChatRequestError;
