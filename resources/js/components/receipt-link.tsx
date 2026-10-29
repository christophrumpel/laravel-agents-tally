import { Paperclip } from 'lucide-react';

export function ReceiptLink({ href }: { href: string | null }) {
    if (!href) {
        return null;
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            title="View receipt"
            aria-label="View receipt"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/6 hover:text-[#d4f36b]"
        >
            <Paperclip className="size-3.5" />
        </a>
    );
}
