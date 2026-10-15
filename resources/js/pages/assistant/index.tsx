import { Head, InfiniteScroll, router } from '@inertiajs/react';
import {
    Chat,
    promptAttribute,
    renderStreamingMarkdown,
} from '@laravel/converse-react';
import type {
    ChatMessage,
    ChatPayload,
    ChatToolPart,
    PendingApproval,
} from '@laravel/converse-react';
import {
    ArrowUp,
    Check,
    ChevronRight,
    CircleAlert,
    Hourglass,
    Lightbulb,
    Loader2,
    Plus,
    Sparkles,
    Square,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { index } from '@/routes/assistant';

type Props = {
    chat: ChatPayload;
    suggestions: string[];
};

export default function Assistant({ chat, suggestions }: Props) {
    const [showPrompts, setShowPrompts] = useState(true);
    // Bumped on "New chat" so the chat remounts with a clean transcript.
    const [session, setSession] = useState(0);

    const startNewChat = (cancel: () => Promise<void>, streaming: boolean) => {
        const begin = () =>
            router.post(
                '/assistant/new',
                {},
                {
                    reset: ['chat.messages'],
                    preserveScroll: false,
                    onSuccess: () => setSession((value) => value + 1),
                },
            );

        if (streaming) {
            void cancel().finally(begin);
        } else {
            begin();
        }
    };

    return (
        <>
            <Head title="Ask Tally" />

            <Chat key={`${chat.threadId ?? 'new'}-${session}`} chat={chat} onFinish={() => router.reload({ only: ['pendingCount', 'suggestions'] })}>
                {({
                    messages,
                    streaming,
                    error,
                    can,
                    approve,
                    reject,
                    cancel,
                    clearError,
                    composer,
                    isAwaitingContent,
                    infiniteScrollProps,
                }) => (
                    <div className="flex h-svh min-h-0 flex-col">
                        <header className="flex items-center justify-between gap-4 border-b px-6 py-5 lg:px-12">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#d4f36b]/12 text-[#d4f36b]">
                                    <Sparkles className="size-[18px]" strokeWidth={1.75} />
                                </span>
                                <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">Ask Tally</h1>
                            </div>
                            <div className="flex items-center gap-2">
                            {messages.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowPrompts(!showPrompts)}
                                    aria-pressed={showPrompts}
                                    className={cn(
                                        'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
                                        showPrompts
                                            ? 'border-[#d4f36b]/40 bg-[#d4f36b]/10 text-foreground'
                                            : 'border-white/10 text-[#c4c5cc] hover:border-white/20 hover:text-foreground',
                                    )}
                                >
                                    <Lightbulb className="size-4" />
                                    Prompts
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => startNewChat(cancel, streaming)}
                                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground"
                            >
                                <Plus className="size-4" />
                                New chat
                            </button>
                            </div>
                        </header>

                        <div className="flex min-h-0 flex-1">
                        <div className="flex min-w-0 flex-1 flex-col">

                        <div ref={composer.container} className="min-h-0 flex-1 overflow-y-auto">
                            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-7 px-6 py-8">
                                {messages.length === 0 && (
                                    <EmptyState suggestions={suggestions} onPick={(text) => composer.submit(text)} />
                                )}

                                <div>
                                    <InfiniteScroll {...infiniteScrollProps!} className="flex flex-col gap-7">
                                        {messages.map((message) =>
                                            message.role === 'user' ? (
                                                <div key={message.id} className="flex justify-end">
                                                    <div
                                                        {...{ [promptAttribute]: '' }}
                                                        className="max-w-[80%] rounded-[20px] rounded-br-md bg-[#2c2d34] px-5 py-3 text-[15px] whitespace-pre-wrap"
                                                    >
                                                        {message.content}
                                                    </div>
                                                </div>
                                            ) : (
                                                <AssistantMessage
                                                    key={message.id}
                                                    message={message}
                                                    thinking={isAwaitingContent(message)}
                                                    canApprove={can.approve}
                                                    disabled={streaming}
                                                    onApprove={approve}
                                                    onReject={reject}
                                                />
                                            ),
                                        )}
                                    </InfiniteScroll>
                                </div>

                                <div style={composer.spacerStyle} />
                            </div>
                        </div>

                        <div className="mx-auto w-full max-w-3xl px-6 pb-6">
                            {error && (
                                <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#ff8a7a]/10 px-4 py-3 text-sm text-[#ff8a7a]">
                                    <CircleAlert className="size-4 shrink-0" />
                                    <span className="flex-1">{error}</span>
                                    <button type="button" onClick={clearError} aria-label="Dismiss">
                                        <X className="size-4" />
                                    </button>
                                </div>
                            )}

                            {showPrompts && messages.length > 0 && (
                                <div className="mb-3 flex gap-2 overflow-x-auto pb-1 xl:hidden">
                                    {suggestions.map((suggestion) => (
                                        <button
                                            key={suggestion}
                                            type="button"
                                            disabled={streaming}
                                            onClick={() => composer.submit(suggestion)}
                                            className="min-h-9 shrink-0 rounded-full border border-white/9 bg-card px-3.5 text-sm whitespace-nowrap text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground disabled:opacity-40"
                                        >
                                            {suggestion}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <form
                                className="flex items-end gap-3 rounded-[24px] border border-white/10 bg-card p-2.5 pl-5 transition-colors focus-within:border-white/20"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    composer.submit();
                                }}
                            >
                                <textarea
                                    value={composer.draft}
                                    onChange={(event) => composer.setDraft(event.target.value)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' && !event.shiftKey) {
                                            event.preventDefault();
                                            composer.submit();
                                        }
                                    }}
                                    rows={1}
                                    placeholder="Ask about expenses…"
                                    aria-label="Message"
                                    className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted-foreground"
                                />
                                {streaming ? (
                                    <button
                                        type="button"
                                        onClick={() => cancel()}
                                        aria-label="Stop"
                                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
                                    >
                                        <Square className="size-4 fill-current" />
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        aria-label="Send"
                                        disabled={!composer.draft.trim()}
                                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d4f36b] text-[#1b1c21] transition disabled:opacity-40"
                                    >
                                        <ArrowUp className="size-5" strokeWidth={2.25} />
                                    </button>
                                )}
                            </form>
                        </div>
                        </div>

                        {showPrompts && messages.length > 0 && (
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
                                        onClick={() => composer.submit(suggestion)}
                                        className="group flex items-center gap-3 rounded-2xl border border-white/7 bg-card px-4 py-3.5 text-left text-sm text-[#c4c5cc] transition-colors hover:border-white/20 hover:text-foreground disabled:opacity-40"
                                    >
                                        <span className="flex-1">{suggestion}</span>
                                        <ArrowUp className="size-4 shrink-0 rotate-45 text-muted-foreground transition-colors group-hover:text-[#d4f36b]" />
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

function EmptyState({ suggestions, onPick }: { suggestions: string[]; onPick: (text: string) => void }) {
    return (
        <div className="my-auto flex flex-col items-center gap-7 py-10 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#d4f36b]/12 text-[#d4f36b]">
                <Sparkles className="size-7" strokeWidth={1.75} />
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em]">How can I help?</h2>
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

function AssistantMessage({
    message,
    thinking,
    canApprove,
    disabled,
    onApprove,
    onReject,
}: {
    message: ChatMessage;
    thinking: boolean;
    canApprove: boolean;
    disabled: boolean;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}) {
    return (
        <div className="flex flex-col gap-3">
            {thinking && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Thinking…
                </div>
            )}

            {message.parts.map((part, index) => {
                if (part.type === 'text' && part.text) {
                    return (
                        <div
                            key={index}
                            className="prose-chat text-[15px] leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: renderStreamingMarkdown(part.text) }}
                        />
                    );
                }

                if (part.type === 'dynamic-tool') {
                    return <ToolCall key={index} part={part} />;
                }

                return null;
            })}

            {canApprove &&
                message.approvals.map((approval) => (
                    <ApprovalCard
                        key={approval.id}
                        approval={approval}
                        disabled={disabled}
                        onApprove={() => onApprove(approval.id)}
                        onReject={() => onReject(approval.id)}
                    />
                ))}

            {message.error && <p className="text-sm text-[#ff8a7a]">{message.error}</p>}
        </div>
    );
}

const toolLabels: Record<string, string> = {
    ListExpenses: 'Looked up expenses',
    ListEmployees: 'Looked up the team',
    ApproveExpense: 'Approve expense',
    RejectExpense: 'Reject expense',
    SubmitExpense: 'Submitted an expense',
    ListMyExpenses: 'Looked up your expenses',
};

function toolLabel(name: string): string {
    const key = name.replace(/(^|_)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

    return toolLabels[key] ?? toolLabels[name] ?? name.replace(/_/g, ' ');
}

function ToolCall({ part }: { part: ChatToolPart }) {
    const [open, setOpen] = useState(false);

    const icon = {
        running: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
        complete: <Check className="size-4 text-[#d4f36b]" strokeWidth={2.25} />,
        error: <X className="size-4 text-[#ff8a7a]" strokeWidth={2.25} />,
        denied: <X className="size-4 text-[#ff8a7a]" strokeWidth={2.25} />,
        awaiting_approval: <Hourglass className="size-4 text-[#f5b748]" />,
        approval_responded: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
    }[part.state];

    return (
        <div className="flex flex-col gap-2">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="inline-flex w-fit items-center gap-2.5 rounded-full py-1 pr-2 text-sm text-[#a3a4ad] transition-colors hover:text-foreground"
            >
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/6">{icon}</span>
                {part.state === 'complete' ? toolLabel(part.toolName).replace(/^Approve /, 'Approved ').replace(/^Reject /, 'Rejected ') : toolLabel(part.toolName)}
                <code className="rounded-md bg-white/6 px-1.5 py-0.5 font-mono text-xs">{part.toolName}</code>
                <ChevronRight className={cn('size-4 transition-transform', open && 'rotate-90')} />
            </button>

            {open && (
                <div className="ml-3 flex flex-col gap-2 border-l border-white/8 pl-5">
                    <pre className="overflow-x-auto rounded-2xl border bg-card p-4 font-mono text-xs leading-relaxed text-[#c4c5cc]">
                        {JSON.stringify(part.input, null, 2)}
                    </pre>
                    {part.output && (
                        <pre className="max-h-72 overflow-auto rounded-2xl border bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#c4c5cc]">
                            {part.output}
                        </pre>
                    )}
                    {part.errorText && <p className="text-xs text-[#ff8a7a]">{part.errorText}</p>}
                </div>
            )}
        </div>
    );
}

function ApprovalCard({
    approval,
    disabled,
    onApprove,
    onReject,
}: {
    approval: PendingApproval;
    disabled: boolean;
    onApprove: () => void;
    onReject: () => void;
}) {
    const rejecting = /reject/i.test(approval.tool);

    return (
        <div className="flex flex-wrap items-center gap-4 rounded-[22px] border border-[#f5b748]/25 bg-[#f5b748]/[0.06] p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-[14px] bg-[#f5b748]/12 text-[#f5b748]">
                <Hourglass className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium">{rejecting ? 'Reject this expense?' : 'Approve this expense?'}</span>
                <span className="truncate text-sm text-muted-foreground">{approval.reason ?? toolLabel(approval.tool)}</span>
            </div>
            <div className="flex gap-2">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onReject}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/12 px-4 text-sm font-medium transition hover:bg-white/5 disabled:opacity-50"
                >
                    <X className="size-4" />
                    Cancel
                </button>
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onApprove}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d4f36b] px-5 text-sm font-semibold text-[#1b1c21] transition hover:brightness-110 disabled:opacity-50"
                >
                    <Check className="size-4" strokeWidth={2.25} />
                    Confirm
                </button>
            </div>
        </div>
    );
}

Assistant.layout = {
    breadcrumbs: [{ title: 'Ask Tally', href: index() }],
};
