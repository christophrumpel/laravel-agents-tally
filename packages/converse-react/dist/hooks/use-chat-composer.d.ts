import { ChatComposer, ChatRejectedFile, ChatStore } from '@laravel/converse';
/**
 * The options a composer may be created with.
 */
export type UseChatComposerOptions = {
    beginTurn?: () => void;
};
/**
 * The draft a `useChatComposer` call holds.
 */
export type UseChatComposer = Pick<ChatComposer, 'submit' | 'clear' | 'addFiles' | 'removeFile'> & {
    draft: string;
    setDraft: (value: string) => void;
    files: readonly File[];
    rejectedFiles: readonly ChatRejectedFile[];
    accept: string;
    composer: ChatComposer;
};
/**
 * Hold the input area's draft for a chat store.
 */
export declare function useChatComposer(chat: ChatStore, { beginTurn }?: UseChatComposerOptions): UseChatComposer;
