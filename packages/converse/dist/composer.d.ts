import { ChatStore } from './chat';
import { ChatRejectedFile, ChatSendOptions } from './types';
/**
 * The store the composer sends to, and what it does once a turn is on its way.
 */
export type ChatComposerConfig = {
    chat: ChatStore;
    beginTurn?: () => void;
};
/**
 * The input area's state and rules.
 */
export type ChatComposer = {
    getDraft: () => string;
    setDraft: (value: string) => void;
    getFiles: () => readonly File[];
    getRejectedFiles: () => readonly ChatRejectedFile[];
    getAccept: () => string;
    addFiles: (files: Iterable<File> | ArrayLike<File>) => void;
    removeFile: (file: File) => void;
    submit: (message?: string, options?: ChatSendOptions) => void;
    clear: () => void;
    subscribe: (listener: () => void) => () => void;
};
/**
 * What the reader has typed, and the files it carries.
 */
type Draft = {
    text: string;
    files: readonly File[];
};
/**
 * The input area's state and rules, with no framework and no DOM.
 */
export declare class Composer implements ChatComposer {
    protected config: ChatComposerConfig;
    /**
     * The listeners to notify when the draft changes.
     */
    protected listeners: Set<() => void>;
    /**
     * The draft, replaced as a whole so a change to its text and files notifies once.
     */
    protected draft: Draft;
    /**
     * The files the last attach rejected, kept apart from the draft since they are never sent.
     */
    protected rejected: readonly ChatRejectedFile[];
    /**
     * Create a new composer.
     */
    constructor(config: ChatComposerConfig);
    /**
     * Get the current draft.
     */
    getDraft(): string;
    /**
     * Set the draft.
     */
    setDraft(value: string): void;
    /**
     * Get the files the draft carries, the same list until they change, so a reader can compare them by reference.
     */
    getFiles(): readonly File[];
    /**
     * Get the files the last attach rejected, each with the reason the upload policy gave.
     */
    getRejectedFiles(): readonly ChatRejectedFile[];
    /**
     * Get the media types a file input may offer, as its `accept` attribute lists them.
     */
    getAccept(): string;
    /**
     * Attach files to the draft, skipping any it already carries and rejecting any the upload policy does not allow.
     */
    addFiles(files: Iterable<File> | ArrayLike<File>): void;
    /**
     * Take a file off the draft.
     */
    removeFile(file: File): void;
    /**
     * Send the draft and its files, or the given message, handing a draft the store did not keep back to the reader.
     */
    submit(message?: string, options?: ChatSendOptions): void;
    /**
     * Send a submit, handing a typed draft the store did not keep back to the reader.
     */
    protected deliver(sending: Draft, drafted: Draft | null): Promise<void>;
    /**
     * Get what a submit sends: the given message with the given files, or the draft with them added.
     */
    protected outgoing(message: string | undefined, files: readonly File[]): Draft;
    /**
     * Put a sent draft the store did not keep back, without replacing a new one or dropping files attached since.
     */
    protected restore(sent: Draft): void;
    /**
     * Empty the draft, its files, and the rejected files.
     */
    clear(): void;
    /**
     * Replace the draft and the rejected files, notifying the listeners once and only when either changed.
     */
    protected update(next: Partial<Draft>, rejected?: readonly ChatRejectedFile[]): void;
    /**
     * Listen for changes to the draft or its files.
     */
    subscribe(listener: () => void): () => void;
    /**
     * Notify the listeners.
     */
    protected notify(): void;
}
/**
 * Create a new composer.
 */
export declare function createChatComposer(config: ChatComposerConfig): ChatComposer;
export {};
