import { Form, Head, InfiniteScroll, router } from '@inertiajs/react';
import { Chat, type ChatPayload } from '@laravel/converse-react';
import { ArrowUpRight, Lightbulb, Plus, Sparkles } from 'lucide-react';
import { ChatComposer } from '../components/converse/chat-composer';
import { ChatMessage } from '../components/converse/chat-message';

type Props = {
    chat: ChatPayload;
    suggestions?: string[];
};

// suggestions is empty until routes/web.php passes it.
export default function ChatPage({ chat, suggestions = [] }: Props) {
    return (
        <>
            <Head title="Ask Tally" />

            <Chat
                chat={chat}
                // Tally's tools change expenses, so the review badge and the
                // suggestions are refreshed after every answer.
                onFinish={() =>
                    router.reload({ only: ['pendingCount', 'suggestions'] })
                }
            >
                {({
                    messages,
                    queued,
                    streaming,
                    error,
                    can,
                    approve,
                    reject,
                    decisions,
                    cancel,
                    retry,
                    clearError,
                    composer,
                    infiniteScrollProps,
                    waitingSeconds,
                    errorCode,
                }) => (
                    <div className="flex h-svh flex-col">
                        <header className="flex shrink-0 items-center justify-between gap-4 border-b px-6 py-5 lg:px-10">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#d4f36b]/12 text-[#d4f36b]">
                                    <Sparkles
                                        className="size-[18px]"
                                        strokeWidth={1.75}
                                    />
                                </span>
                                <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                                    Ask Tally
                                </h1>
                            </div>

                            {messages.length > 0 && (
                                <Form
                                    action="/chat/new"
                                    method="post"
                                    options={{
                                        only: ['chat'],
                                        reset: ['chat.messages'],
                                    }}
                                >
                                    <button
                                        type="submit"
                                        disabled={streaming}
                                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground disabled:opacity-40"
                                    >
                                        <Plus className="size-4" />
                                        New chat
                                    </button>
                                </Form>
                            )}
                        </header>

                        <div className="flex min-h-0 flex-1">
                            <div className="flex min-w-0 flex-1 flex-col">
                                <div
                                    ref={composer.container}
                                    role="log"
                                    className="min-h-0 flex-1 scroll-pt-8 overflow-y-auto [scrollbar-gutter:stable_both-edges]"
                                >
                                    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-7 px-6 py-8">
                                        {messages.length === 0 && (
                                            <EmptyState
                                                suggestions={suggestions}
                                                onPick={(text) =>
                                                    composer.submit(text)
                                                }
                                            />
                                        )}

                                        <div>
                                            <InfiniteScroll
                                                {...infiniteScrollProps!}
                                                className="flex flex-col gap-7"
                                            >
                                                {messages.map(
                                                    (message, index) => (
                                                        <ChatMessage
                                                            key={message.key}
                                                            message={message}
                                                            isQueued={queued.some(
                                                                ({ id }) =>
                                                                    id ===
                                                                    message.id,
                                                            )}
                                                            canApprove={
                                                                can.approve
                                                            }
                                                            decisions={
                                                                decisions
                                                            }
                                                            streaming={
                                                                streaming
                                                            }
                                                            canRetry={
                                                                can.retry &&
                                                                waitingSeconds ===
                                                                    null &&
                                                                index ===
                                                                    messages.length -
                                                                        1
                                                            }
                                                            onApprove={approve}
                                                            onReject={reject}
                                                            onRetry={() =>
                                                                retry()
                                                            }
                                                        />
                                                    ),
                                                )}
                                            </InfiniteScroll>
                                        </div>

                                        <div style={composer.spacerStyle} />
                                    </div>
                                </div>

                                <footer className="mx-auto w-full max-w-3xl shrink-0 px-6 pb-6">
                                    {error &&
                                        errorCode !== 'rate_limited' &&
                                        !messages[messages.length - 1]
                                            ?.error && (
                                            <div
                                                role="alert"
                                                className="mb-3 flex items-center gap-3 rounded-2xl bg-[#ff8a7a]/10 px-4 py-3 text-sm text-[#ff8a7a]"
                                            >
                                                <span className="flex-1">
                                                    {error}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="font-medium underline underline-offset-2"
                                                    onClick={() => clearError()}
                                                >
                                                    Dismiss
                                                </button>
                                            </div>
                                        )}

                                    {waitingSeconds !== null && (
                                        <p className="mb-3 px-1 text-sm text-muted-foreground tabular-nums">
                                            Too many messages. Sending again in{' '}
                                            {waitingSeconds}s.
                                        </p>
                                    )}

                                    <ChatComposer
                                        composer={composer}
                                        streaming={streaming}
                                        onCancel={() => cancel()}
                                    />
                                </footer>
                            </div>

                            {messages.length > 0 && suggestions.length > 0 && (
                                <aside className="hidden w-80 shrink-0 flex-col gap-3 overflow-y-auto border-l px-5 py-8 xl:flex">
                                    <span className="flex items-center gap-2 px-1 font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
                                        <Lightbulb className="size-3.5" />
                                        Try asking
                                    </span>
                                    {suggestions.map((suggestion) => (
                                        <button
                                            key={suggestion}
                                            type="button"
                                            disabled={streaming}
                                            onClick={() =>
                                                composer.submit(suggestion)
                                            }
                                            className="group flex items-center gap-3 rounded-2xl border border-white/7 bg-card px-4 py-3.5 text-left text-sm text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground disabled:opacity-40"
                                        >
                                            <span className="flex-1">
                                                {suggestion}
                                            </span>
                                            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-[#d4f36b]" />
                                        </button>
                                    ))}
                                </aside>
                            )}
                        </div>
                    </div>
                )}
            </Chat>
        </>
    );
}

function EmptyState({
    suggestions,
    onPick,
}: {
    suggestions: string[];
    onPick: (text: string) => void;
}) {
    return (
        <div className="my-auto flex flex-col items-center gap-7 py-10 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#d4f36b]/12 text-[#d4f36b]">
                <Sparkles className="size-7" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-2">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em]">
                    How can I help?
                </h2>
                <p className="text-muted-foreground">
                    Ask about expenses, review them, or drop in a receipt.
                </p>
            </div>
            <div className="flex max-w-xl flex-wrap justify-center gap-2">
                {suggestions.map((suggestion) => (
                    <button
                        key={suggestion}
                        type="button"
                        onClick={() => onPick(suggestion)}
                        className="min-h-11 rounded-full border border-white/9 bg-card px-4 text-sm text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground"
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        </div>
    );
}
