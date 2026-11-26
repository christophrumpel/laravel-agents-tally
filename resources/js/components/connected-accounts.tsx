import { Form } from '@inertiajs/react';
import ConnectedAccountController from '@/actions/App/Http/Controllers/Settings/ConnectedAccountController';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

export type ConnectedAccount = { id: number; connection: string };

export default function ConnectedAccounts({
    accounts,
}: {
    accounts: ConnectedAccount[];
}) {
    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Connected accounts"
                description="Chat apps where Tally knows it's you"
            />
            {accounts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No chat apps connected yet. Message Tally in Slack to
                    connect.
                </p>
            ) : (
                <ul className="divide-y rounded-lg border">
                    {accounts.map((account) => (
                        <li
                            key={account.id}
                            className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                            <span className="font-medium capitalize">
                                {account.connection}
                            </span>
                            <Form
                                {...ConnectedAccountController.destroy.form(
                                    account.id,
                                )}
                                options={{ preserveScroll: true }}
                            >
                                {({ processing }) => (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={processing}
                                    >
                                        Disconnect
                                    </Button>
                                )}
                            </Form>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
