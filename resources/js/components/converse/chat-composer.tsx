import type { ChatComposerBindings } from '@laravel/converse-react';
import { ArrowUp, FileText, Paperclip, Square, X } from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type ClipboardEvent,
    type KeyboardEvent,
} from 'react';
import { cn } from '@/lib/utils';

type ChatComposerProps = {
    composer: ChatComposerBindings;
    streaming: boolean;
    onCancel: () => void;
};

export function ChatComposer({
    composer,
    streaming,
    onCancel,
}: ChatComposerProps) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const [dragging, setDragging] = useState(false);

    function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>): void {
        if (
            event.key !== 'Enter' ||
            event.shiftKey ||
            event.nativeEvent.isComposing
        ) {
            return;
        }

        event.preventDefault();
        composer.submit();
    }

    function attachPicked(event: ChangeEvent<HTMLInputElement>): void {
        composer.addFiles(Array.from(event.target.files ?? []));

        event.target.value = '';
        textarea.current?.focus();
    }

    function attachPasted(event: ClipboardEvent<HTMLTextAreaElement>): void {
        const { files } = event.clipboardData;

        // A copied file also carries its name as text.
        if (files.length > 0) {
            event.preventDefault();
            composer.addFiles(files);
        }
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                composer.submit();
            }}
            // Receipts can be dropped anywhere on the composer.
            onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                composer.addFiles(event.dataTransfer.files);
                textarea.current?.focus();
            }}
        >
            {composer.rejectedFiles.length > 0 && (
                <ul className="mb-3 flex flex-col gap-1 px-1 text-sm text-[#ff8a7a]">
                    {composer.rejectedFiles.map(({ file, reason }, index) => (
                        <li key={`${file.name}-${index}`}>
                            {file.name}: {reason}
                        </li>
                    ))}
                </ul>
            )}

            <div
                className={cn(
                    'flex flex-col gap-2 rounded-[24px] border border-white/10 bg-card p-2.5 transition-colors focus-within:border-white/20',
                    dragging && 'border-[#d4f36b]/50 bg-[#d4f36b]/[0.04]',
                )}
            >
                {composer.files.length > 0 && (
                    <ul className="flex flex-wrap gap-2 px-1 pt-1">
                        {composer.files.map((file, index) => (
                            <PendingFile
                                key={`${file.name}-${index}`}
                                file={file}
                                onRemove={() => composer.removeFile(file)}
                            />
                        ))}
                    </ul>
                )}

                <div className="flex items-end gap-2">
                    <label
                        title="Attach a receipt"
                        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/6 hover:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#d4f36b]/50"
                    >
                        <Paperclip className="size-[18px]" />
                        <span className="sr-only">Attach a receipt</span>
                        <input
                            type="file"
                            multiple
                            accept={composer.accept}
                            className="sr-only"
                            onChange={attachPicked}
                        />
                    </label>

                    <textarea
                        ref={textarea}
                        value={composer.draft}
                        onChange={(event) =>
                            composer.setDraft(event.target.value)
                        }
                        onKeyDown={submitOnEnter}
                        onPaste={attachPasted}
                        rows={1}
                        aria-label="Message"
                        placeholder="Ask about expenses or attach a receipt…"
                        className="[field-sizing:content] max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted-foreground"
                    />

                    {streaming ? (
                        <button
                            type="button"
                            aria-label="Stop"
                            onClick={onCancel}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
                        >
                            <Square className="size-4 fill-current" />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            aria-label="Send"
                            disabled={
                                !composer.draft.trim() &&
                                composer.files.length === 0
                            }
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d4f36b] text-[#1b1c21] transition disabled:opacity-40"
                        >
                            <ArrowUp className="size-5" strokeWidth={2.25} />
                        </button>
                    )}
                </div>
            </div>
        </form>
    );
}

function PendingFile({ file, onRemove }: { file: File; onRemove: () => void }) {
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!file.type.startsWith('image/')) {
            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return (
        <li className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] py-1.5 pr-2 pl-1.5 text-sm">
            {preview ? (
                <img
                    src={preview}
                    alt=""
                    className="size-9 rounded-xl object-cover"
                />
            ) : (
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/6 text-[#d4f36b]">
                    <FileText className="size-4" />
                </span>
            )}
            <span className="max-w-40 truncate text-[#c4c5cc]">
                {file.name}
            </span>
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${file.name}`}
                className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-white/8 hover:text-foreground"
            >
                <X className="size-3.5" />
            </button>
        </li>
    );
}
