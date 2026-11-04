import { AgUiEvent, ChatStreamEnd, ChatStreamFrame } from './types';
/**
 * What a frame of a JSON event stream carries: an AG-UI event, or the sentinel a read of a thread's stream ends on.
 */
export type JsonStreamEvent = AgUiEvent | ChatStreamEnd;
/**
 * The request a JSON event stream is read with.
 */
export type JsonEventStreamRequest = {
    url: string;
    method?: 'GET' | 'POST';
    body?: Record<string, unknown>;
    signal: AbortSignal;
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    csrfToken?: string;
    csrf?: CsrfHeaders;
    /**
     * How long, in milliseconds, a resumable read waits for the next frame. Defaults to the follow window the stream
     * route advertises plus five seconds, or 45 seconds where it advertises none.
     */
    readIdleTimeout?: number;
    onEvent: (event: JsonStreamEvent, frame: ChatStreamFrame) => void;
    onResponse?: (response: Response) => void;
    onParseError?: (error: Error, data: string) => void;
};
/**
 * A reader that sends a request and hands over each server-sent event parsed as JSON.
 */
export type JsonEventStreamReader = (request: JsonEventStreamRequest) => Promise<unknown>;
/**
 * Builds the headers a request is signed with.
 */
export type CsrfHeaders = (options?: {
    csrfToken?: string;
}) => Record<string, string>;
/**
 * The options every connection in this package accepts.
 */
export type ConnectionOptions = {
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    csrfToken?: string;
};
/**
 * Build the reader a thread's stream is followed with, giving up on a read that goes quiet.
 */
export declare function resumableReaderFor(read: JsonEventStreamReader): JsonEventStreamReader;
