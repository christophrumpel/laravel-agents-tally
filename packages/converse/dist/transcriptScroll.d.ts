/**
 * The attribute that marks the prompt to anchor on.
 */
export declare const promptAttribute = "data-prompt";
/**
 * The offset to anchor at, and the callback that renders the spacer.
 */
export type TranscriptScrollOptions = {
    offset?: number | null | (() => number | null | undefined);
    onReserve: (height: number) => void;
};
/**
 * What an adapter may ask of the transcript's scroll position.
 */
export type TranscriptScrollController = {
    attach: (element: HTMLElement | null) => void;
    beginTurn: (afterRender: () => Promise<void>) => Promise<void>;
};
/**
 * What the transcript is doing with the scroll position.
 */
type ScrollMode = {
    kind: 'idle';
} | {
    kind: 'bottom';
} | {
    kind: 'anchored';
    anchor: number;
    offset: number;
    held: number | null;
};
/**
 * Anchors the newest prompt near the top of the transcript and holds it there.
 */
export declare class TranscriptScroll implements TranscriptScrollController {
    /**
     * The offset given in place of the element's `scroll-padding-top`.
     */
    protected offset: TranscriptScrollOptions['offset'];
    /**
     * The callback that renders the spacer.
     */
    protected onReserve: (height: number) => void;
    /**
     * The height the spacer was last given.
     */
    protected spacer: number;
    /**
     * What the transcript is doing with the scroll position.
     */
    protected mode: ScrollMode;
    /**
     * The in-flight scroll animation, if any.
     */
    protected animation: number | null;
    /**
     * The observer that watches the transcript for arriving content.
     */
    protected growth: MutationObserver | null;
    /**
     * The element being scrolled.
     */
    protected watched: HTMLElement | null;
    /**
     * Create a new transcript scroll controller.
     */
    constructor({ offset, onReserve }: TranscriptScrollOptions);
    /**
     * Watch an element, or stop watching the one this controller has.
     */
    attach(element: HTMLElement | null): void;
    /**
     * Anchor the newest prompt and glide to it.
     */
    beginTurn(afterRender: () => Promise<void>): Promise<void>;
    /**
     * Get the room to leave above the prompt: the given offset, the element's `scroll-padding-top`, or the default.
     */
    protected resolveOffset(element: HTMLElement): number;
    /**
     * Get the prompt of the newest turn.
     */
    protected newestPrompt(element: HTMLElement): HTMLElement | undefined;
    /**
     * Size the spacer to the room the anchored prompt still needs.
     */
    protected reserve(element: HTMLElement): void;
    /**
     * Give the spacer a height.
     */
    protected reserveSpacer(height: number): void;
    /**
     * Get the height of the transcript without the spacer.
     */
    protected content(element: HTMLElement): number;
    /**
     * Keep the held position as the spacer is retrimmed.
     */
    protected keepHeld(element: HTMLElement, held: number | null): void;
    /**
     * Animate to a position, then hold it.
     */
    protected glideTo(element: HTMLElement, top: number): void;
    /**
     * Hold the position the glide arrived at.
     */
    protected hold(top: number): void;
    /**
     * Cancel the in-flight scroll animation.
     */
    protected cancel(): void;
    /**
     * Measure the transcript again once media inside it has loaded.
     */
    protected remeasure: () => void;
    /**
     * Stop writing the scroll position once the reader takes over.
     */
    protected release: () => void;
}
/**
 * Create a new transcript scroll controller.
 */
export declare function createTranscriptScroll(options: TranscriptScrollOptions): TranscriptScrollController;
export {};
