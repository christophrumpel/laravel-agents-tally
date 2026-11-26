import { Head } from "@inertiajs/react";
import { Check } from "lucide-react";
import { Panel } from "@/components/page-header";

export default function Connected({ platform }: { platform: string }) {
    return (
        <>
            <Head title={`${platform} connected`} />

            <div className="flex min-h-svh items-center justify-center px-6">
                <Panel className="flex max-w-md flex-col items-center gap-4 px-10 py-12 text-center">
                    <span className="inline-flex size-14 items-center justify-center rounded-full bg-[#d4f36b]/12 text-[#d4f36b]">
                        <Check className="size-7" strokeWidth={2.25} />
                    </span>
                    <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">
                        {platform} is connected
                    </h1>
                    <p className="text-muted-foreground">
                        Tally now knows who you are in {platform}. Head back: Tally
                        just sent you a message there.
                    </p>
                </Panel>
            </div>
        </>
    );
}
