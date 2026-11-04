import { CsrfHeaders, JsonEventStreamReader } from './streamReader';
/**
 * Thrown for a stream request the server refused, carrying the status and the body it answered with.
 */
export declare class StreamResponseError extends Error {
    readonly status: number;
    readonly body: string;
    constructor(status: number, body: string);
}
/**
 * Determine if the error is a response the server refused.
 */
export declare function isStreamResponseError(error: unknown): error is StreamResponseError;
/**
 * Send a request and read the server-sent events it answers with, handing each one over parsed as JSON.
 */
export declare const readJsonEvents: JsonEventStreamReader;
/**
 * Build a request to the chat routes, signed and sent with the session cookie.
 */
export declare function requestInit({ method, accept, body, signal, headers, credentials, csrfToken, csrf, }: {
    method: 'GET' | 'POST';
    accept: string;
    body?: Record<string, unknown> | FormData;
    signal?: AbortSignal;
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    csrfToken?: string;
    csrf?: CsrfHeaders;
}): RequestInit;
/**
 * Get the headers a request is signed with: the token given, the page's csrf-token meta tag, or Laravel's XSRF-TOKEN cookie.
 */
export declare function csrfHeaders({ csrfToken }?: {
    csrfToken?: string;
}): Record<string, string>;
