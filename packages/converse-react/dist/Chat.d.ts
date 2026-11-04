import { ReactNode } from 'react';
import { ChatProps } from './types';
/**
 * Render a chat for a chat payload. A ref receives the same values as the render prop.
 */
export declare function Chat({ chat, queue, history, connection, headers, csrfToken, credentials, onEvent, onFinish, onToolResult, onError, hasPrevious, loadPrevious, anchorPrompts, anchorOffset, children, ref, }: ChatProps): ReactNode;
