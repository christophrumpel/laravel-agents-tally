import {
    renderStreamingMarkdown,
    toolTitle,
    type ChatMessagePart,
    type ChatToolCallState,
} from '@laravel/converse-react';
import {
    Check,
    ChevronRight,
    FileText,
    Hourglass,
    Loader2,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';

// What Tally's tools did, in words: "Looked up expenses" reads better than "List Expenses".
const toolLabels: Record<string, [running: string, done: string]> = {
    ListExpenses: ['Looking up expenses', 'Looked up expenses'],
    ListMyExpenses: ['Looking up your expenses', 'Looked up your expenses'],
    ListEmployees: ['Looking up the team', 'Looked up the team'],
    SubmitExpense: ['Submitting an expense', 'Submitted an expense'],
    ApproveExpense: ['Approve expense', 'Approved an expense'],
    RejectExpense: ['Reject expense', 'Rejected an expense'],
};

function toolLabel(name: string, state: ChatToolCallState): string {
    const key = name.replace(/(^|_)(\w)/g, (_, __, letter: string) =>
        letter.toUpperCase(),
    );
    const label = toolLabels[key];

    if (!label) {
        return toolTitle(name);
    }

    return state === 'complete' ? label[1] : label[0];
}

const toolIcons: Record<ChatToolCallState, ReactNode> = {
    running: (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
    ),
    awaiting_approval: <Hourglass className="size-3.5 text-[#f5b748]" />,
    approval_responded: (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
    ),
    complete: <Check className="size-3.5 text-[#d4f36b]" strokeWidth={2.5} />,
    error: <X className="size-3.5 text-[#ff8a7a]" strokeWidth={2.5} />,
    denied: <X className="size-3.5 text-[#ff8a7a]" strokeWidth={2.5} />,
};

const toolNotes: Partial<Record<ChatToolCallState, string>> = {
    error: 'failed',
    denied: 'cancelled',
};

type MessagePartProps = {
    part: ChatMessagePart;
    calls: ChatMessagePart[];
    streaming: boolean;
};

export function MessagePart({ part, calls, streaming }: MessagePartProps) {
    if (part.type === 'text' && part.text) {
        return (
            <div
                className="prose-chat text-[15px] leading-relaxed"
                dangerouslySetInnerHTML={{
                    __html: renderStreamingMarkdown(part.text),
                }}
            />
        );
    }

    if (part.type === 'reasoning' && part.text) {
        return (
            <details open={streaming} className="text-sm text-muted-foreground">
                <summary className="w-fit cursor-pointer list-none hover:text-foreground [&::-webkit-details-marker]:hidden">
                    {streaming ? 'Thinking…' : 'Thought process'}
                </summary>
                <div
                    className="prose-chat mt-2 border-l border-white/8 pl-4"
                    dangerouslySetInnerHTML={{
                        __html: renderStreamingMarkdown(part.text),
                    }}
                />
            </details>
        );
    }

    if (part.type === 'dynamic-tool' || part.type === 'provider-tool') {
        const summary = (
            <>
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/6">
                    {toolIcons[part.state]}
                </span>
                {toolLabel(part.toolName, part.state)}
                {calls.length > 1 && (
                    <span className="text-muted-foreground">
                        ×{calls.length}
                    </span>
                )}
                {toolNotes[part.state] && (
                    <span className="text-muted-foreground">
                        {toolNotes[part.state]}
                    </span>
                )}
            </>
        );

        if (part.type === 'provider-tool') {
            return (
                <div className="inline-flex w-fit items-center gap-2.5 text-sm text-[#a3a4ad]">
                    {summary}
                </div>
            );
        }

        return (
            <details className="group max-w-full">
                <summary className="inline-flex w-fit cursor-pointer list-none items-center gap-2.5 rounded-full py-1 pr-2 text-sm text-[#a3a4ad] transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                    {summary}
                    <code className="rounded-md bg-white/6 px-1.5 py-0.5 font-mono text-xs">
                        {part.toolName}
                    </code>
                    <ChevronRight className="size-4 transition-transform group-open:rotate-90" />
                </summary>
                <div className="mt-2 ml-3 flex flex-col gap-2 border-l border-white/8 pl-5">
                    {calls.map(
                        (call, index) =>
                            call.type === 'dynamic-tool' && (
                                <div
                                    key={index}
                                    className="flex flex-col gap-2"
                                >
                                    <pre className="overflow-x-auto rounded-2xl border bg-card p-4 font-mono text-xs leading-relaxed text-[#c4c5cc]">
                                        {JSON.stringify(call.input, null, 2)}
                                    </pre>
                                    {call.errorText && (
                                        <p className="text-xs text-[#ff8a7a]">
                                            {call.errorText}
                                        </p>
                                    )}
                                    {!call.errorText &&
                                        call.output !== null && (
                                            <pre className="max-h-72 overflow-auto rounded-2xl border bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#c4c5cc]">
                                                {call.output}
                                            </pre>
                                        )}
                                </div>
                            ),
                    )}
                </div>
            </details>
        );
    }

    if (part.type === 'file' && part.url) {
        return part.mediaType?.startsWith('image/') ? (
            <a href={part.url} target="_blank" rel="noreferrer">
                <img
                    src={part.url}
                    alt={part.filename}
                    className="max-h-56 max-w-64 rounded-[20px] rounded-br-md border border-white/10 object-cover"
                />
            </a>
        ) : (
            <a
                href={part.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-2xl border border-white/10 bg-card px-4 py-2.5 text-sm text-[#c4c5cc]"
            >
                <FileText className="size-4 text-[#d4f36b]" />
                {part.filename}
            </a>
        );
    }

    return null;
}
