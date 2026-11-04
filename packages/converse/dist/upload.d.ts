import { ChatConnection, ChatFilePart, ChatMessagePart } from './types';
/**
 * Fetches a file the transcript links to, ready to be read.
 */
type FileFetcher = NonNullable<ChatConnection['fetchFile']>;
/**
 * A file part with a URL to fetch or preview it from.
 */
type StoredFilePart = ChatFilePart & {
    url: string;
};
/**
 * A file a turn sends, and the part its message renders it as.
 */
export type ChatUpload = {
    part: StoredFilePart;
    file: (signal: AbortSignal) => Promise<File>;
};
/**
 * Get the uploads for the files a message is sent with.
 */
export declare function createUploads(files: readonly File[]): ChatUpload[];
/**
 * Release the previews this browser made for files it sent.
 */
export declare function releaseUploads(uploads: ChatUpload[]): void;
/**
 * Get the uploads a rendered message carried, so a turn rebuilt from the transcript sends its files again.
 */
export declare function uploadsFromParts(parts: ChatMessagePart[], fetcher?: FileFetcher): ChatUpload[];
export {};
