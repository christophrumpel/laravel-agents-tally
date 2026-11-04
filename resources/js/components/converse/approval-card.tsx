import {
    toolTitle,
    type ApprovalDecision,
    type PendingApproval,
} from '@laravel/converse-react';
import { Check, Hourglass, X } from 'lucide-react';

type ApprovalCardProps = {
    approval: PendingApproval;
    decision?: ApprovalDecision;
    disabled: boolean;
    onApprove: () => void;
    onReject: () => void;
};

export function ApprovalCard({
    approval,
    decision,
    disabled,
    onApprove,
    onReject,
}: ApprovalCardProps) {
    const rejecting = /reject/i.test(approval.tool);

    return (
        <div className="flex flex-wrap items-center gap-4 rounded-[22px] border border-[#f5b748]/25 bg-[#f5b748]/[0.06] p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-[14px] bg-[#f5b748]/12 text-[#f5b748]">
                <Hourglass className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium">
                    {rejecting
                        ? 'Reject this expense?'
                        : 'Approve this expense?'}
                </span>
                <span className="text-sm text-muted-foreground">
                    {approval.reason ?? toolTitle(approval.tool)}
                </span>
            </div>

            {decision ? (
                <p className="text-sm text-muted-foreground">
                    {decision.action === 'approve' ? 'Confirmed' : 'Cancelled'}.
                    Waiting for the other answers.
                </p>
            ) : (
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
            )}
        </div>
    );
}
