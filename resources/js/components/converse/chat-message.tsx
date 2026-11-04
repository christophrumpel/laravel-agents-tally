import {
    foldToolCalls,
    isAwaitingNextPart,
    promptAttribute,
    type ApprovalDecision,
    type ChatMessage as Message,
} from '@laravel/converse-react';
import { Loader2 } from 'lucide-react';
import { ApprovalCard } from './approval-card';
import { MessagePart } from './message-part';

type ChatMessageProps = {
    message: Message;
    isQueued: boolean;
    canApprove: boolean;
    decisions: Record<string, ApprovalDecision>;
    streaming: boolean;
    canRetry: boolean;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    onRetry: () => void;
};

export function ChatMessage({
    message,
    isQueued,
    canApprove,
    decisions,
    streaming,
    canRetry,
    onApprove,
    onReject,
    onRetry,
}: ChatMessageProps) {
    if (message.role === 'user') {
        return (
            <article className="flex justify-end">
                <div
                    {...{ [promptAttribute]: '' }}
                    className="flex max-w-[80%] flex-col items-end gap-2"
                >
                    <div
                        className={`flex flex-col items-end gap-2 ${isQueued ? 'opacity-60' : ''}`}
                    >
                        {message.parts.map((part, index) =>
                            part.type === 'text' ? (
                                <div
                                    key={index}
                                    className="rounded-[20px] rounded-br-md bg-[#2c2d34] px-5 py-3 text-[15px] break-words whitespace-pre-wrap"
                                >
                                    {part.text}
                                </div>
                            ) : (
                                <MessagePart
                                    key={index}
                                    part={part}
                                    calls={[part]}
                                    streaming={false}
                                />
                            ),
                        )}
                    </div>
                    {isQueued && (
                        <span className="px-1 text-xs text-muted-foreground">
                            Queued
                        </span>
                    )}
                    {canRetry && (
                        <button
                            type="button"
                            className="px-1 text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
                            onClick={onRetry}
                        >
                            Retry
                        </button>
                    )}
                </div>
            </article>
        );
    }

    const groups = foldToolCalls(message.parts);

    return (
        <article className="flex min-w-0 flex-col gap-3">
            {groups.map((group, index) => (
                <MessagePart
                    key={index}
                    part={group.part}
                    calls={group.parts}
                    streaming={
                        message.status === 'streaming' &&
                        index === groups.length - 1
                    }
                />
            ))}

            {isAwaitingNextPart(message) && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Thinking…
                </p>
            )}

            {canApprove &&
                message.approvals.map((approval) => (
                    <ApprovalCard
                        key={approval.id}
                        approval={approval}
                        decision={decisions[approval.id]}
                        disabled={streaming}
                        onApprove={() => onApprove(approval.id)}
                        onReject={() => onReject(approval.id)}
                    />
                ))}

            {(message.error || message.status === 'cancelled' || canRetry) && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    {message.error ? (
                        <span className="text-[#ff8a7a]">{message.error}</span>
                    ) : (
                        message.status === 'cancelled' && <span>Stopped</span>
                    )}
                    {canRetry && (
                        <button
                            type="button"
                            className="font-medium underline underline-offset-2 hover:text-foreground"
                            onClick={onRetry}
                        >
                            Retry
                        </button>
                    )}
                </div>
            )}
        </article>
    );
}
