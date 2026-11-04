import { CSSProperties, RefCallback } from 'react';
/**
 * The bindings a `useTranscriptScroll` call holds.
 */
export type TranscriptScroll = {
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
 * Anchor the newest prompt near the top of the transcript and hold it there.
 */
export declare function useTranscriptScroll({ offset }?: {
    offset?: number | null;
}): TranscriptScroll;
