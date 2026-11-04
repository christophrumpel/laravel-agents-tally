import { StreamResponseFailure } from './errors';
import { ConnectionOptions, CsrfHeaders, JsonEventStreamReader } from './streamReader';
import { ChatConnection, ChatSession, ChatSource } from './types';
/**
 * The configuration a resumable connection is created with.
 */
export type ResumableConnectionConfig = ResumableConnectionOptions & {
    url: string | (() => string);
    streamUrl: (threadId: string) => string;
    read: JsonEventStreamReader;
    csrf: CsrfHeaders;
    /**
     * How the reader reports a response the server refused, which defaults to this package's own reader.
     */
    isResponseFailure?: (error: unknown) => error is StreamResponseFailure;
};
/**
 * The options a resumable connection takes beside its payload.
 */
export type ResumableConnectionOptions = {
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
 * Build the configuration for a resumable connection from the payload the server rendered.
 */
export declare function resumableConnectionConfig(source: ChatSource | (() => ChatSource), options?: ResumableConnectionOptions): Omit<ResumableConnectionConfig, 'read' | 'csrf' | 'isResponseFailure'>;
/**
 * Create a connection that sends turns and follows a thread's durable stream, reconnecting where it is cut off.
 */
export declare function createResumableConnection({ url, streamUrl, read, csrf, isResponseFailure, onOffset, headers, credentials, csrfToken, idleAttempts, readIdleTimeout, }: ResumableConnectionConfig): ChatConnection;
