import { StreamResponseFailure } from './errors';
import { ResumableConnectionOptions } from './resumableConnection';
import { ConnectionOptions, CsrfHeaders, JsonEventStreamReader } from './streamReader';
import { ChatConnection, ChatSource } from './types';
/**
 * The stream reader connections are built against.
 */
export type StreamAdapter = {
    read: JsonEventStreamReader;
    csrf: CsrfHeaders;
    isResponseFailure: (error: unknown) => error is StreamResponseFailure;
};
/**
 * Builds the resumable transport from the payload the server rendered.
 */
export type ResumableConnectionFactory = (source: ChatSource | (() => ChatSource), options?: ResumableConnectionOptions) => ChatConnection;
/**
 * The transports built against one stream reader.
 */
export type AdapterConnections = {
    resumableConnection: ResumableConnectionFactory;
    /**
     * The transport a payload's chat runs on: a JSON send that claims a run, and a follow of the thread's stream.
     */
    connectionFor: (source: () => ChatSource, options?: ConnectionOptions) => ChatConnection;
};
/**
 * Build the transports against a stream reader.
 */
export declare function connectionsFor(adapter: StreamAdapter): AdapterConnections;
/**
 * Build the resumable transport, which follows a thread's stream from where it left off.
 */
export declare const resumableConnection: ResumableConnectionFactory;
/**
 * Build the transport a payload's chat runs on, which follows the thread from the payload's offset.
 */
export declare const connectionFor: AdapterConnections['connectionFor'];
/**
 * The transport a chat is given, or the options the default one is built from.
 */
export type TransportOptions = ConnectionOptions & {
    connection?: ChatConnection;
};
/**
 * Build the transport a chat runs on, reading its options afresh for every request so a changed one takes effect on the next turn.
 */
export declare function transportFor(source: () => ChatSource, options: () => TransportOptions): ChatConnection;
/**
 * Refuse a transport handed options it will never read.
 */
export declare function assertTransportOptions(options: {
    connection?: unknown;
    headers?: unknown;
    credentials?: unknown;
    csrfToken?: unknown;
}): void;
