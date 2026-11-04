import { ChatAttachmentPolicy } from './types';
/**
 * Get why the policy rejects a file the browser can judge, or null where it allows it or only the server can tell.
 */
export declare function rejectionOf(file: File, attached: number, policy: ChatAttachmentPolicy): string | null;
/**
 * Get the media types the policy allows, as a file input's `accept` attribute lists them.
 */
export declare function acceptedTypes(policy: ChatAttachmentPolicy | null): string;
