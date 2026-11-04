import { ApprovalDecision } from './types';
import { ChatUpload } from './upload';
/**
 * A turn either says something or answers a pause, never both.
 */
export type TurnFields = {
    message: string;
    messageId: string;
    files: ChatUpload[];
} | {
    decisions: Record<string, ApprovalDecision>;
};
/**
 * What one turn is encoded against, beyond the turn itself.
 */
export type TurnContext = {
    threadId: string | null;
};
/**
 * Encode one turn as the body the send route reads, whose files travel beside it.
 */
export declare function runAgentInput(fields: TurnFields, { threadId }: TurnContext): Record<string, unknown>;
/**
 * Get the uploads a turn sends.
 */
export declare function turnUploads(fields: TurnFields): ChatUpload[];
