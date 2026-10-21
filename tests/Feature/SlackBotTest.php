<?php

namespace Tests\Feature;

use App\Ai\Agents\TallyAgent;
use App\Models\ConnectedAccount;
use App\Models\User;
use DateTimeImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\URL;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;
use Laravel\Converse\User as PlatformUser;
use Tests\TestCase;

class SlackBotTest extends TestCase
{
    use RefreshDatabase;

    public function test_unknown_members_are_asked_to_connect_their_account()
    {
        $converse = Converse::fake();
        TallyAgent::fake()->preventStrayPrompts();

        Converse::incoming('tally', $this->slackMessage('U123'));

        $converse->assertSent(fn ($content) => $content instanceof Card
            && $content->title() === 'Connect your Tally account');
        $converse->assertSentCount(1);
    }

    public function test_connected_members_talk_to_tally()
    {
        $converse = Converse::fake();
        $christoph = User::factory()->create(['name' => 'Christoph Rumpel']);
        $christoph->connectedAccounts()->create(['connection' => 'slack', 'platform_user_id' => 'U123']);
        TallyAgent::fake(['Hi Christoph!']);

        Converse::incoming('tally', $this->slackMessage('U123'));

        $converse->assertSent('Hi Christoph!');
    }

    public function test_the_signed_link_connects_the_account_to_the_signed_in_user()
    {
        $converse = Converse::fake();
        $christoph = User::factory()->admin()->create(['name' => 'Christoph Rumpel']);
        $url = URL::temporarySignedRoute('accounts.connect', now()->addMinutes(30), ['connection' => 'slack', 'id' => 'U123']);

        $this->get($url)->assertRedirect(route('login'));

        $this->actingAs($christoph)->get($url)->assertOk();
        $this->actingAs($christoph)->get(route('accounts.connect', ['connection' => 'slack', 'id' => 'U999']))->assertForbidden();

        $this->assertTrue(ConnectedAccount::sole()->user->is($christoph));
        $this->assertSame('U123', ConnectedAccount::sole()->platform_user_id);
        $converse->assertSent("You're connected, Christoph! Ask me what is waiting for your review, or send me a receipt.");
    }

    public function test_members_can_disconnect_slack_in_their_settings()
    {
        $christoph = User::factory()->create();
        $account = $christoph->connectedAccounts()->create(['connection' => 'slack', 'platform_user_id' => 'U123']);

        $this->actingAs($christoph)->get(route('profile.edit'))
            ->assertInertia(fn ($page) => $page->where('connectedAccounts.0.connection', 'slack'));

        $this->actingAs(User::factory()->create())->delete(route('connected-accounts.destroy', $account))->assertForbidden();
        $this->actingAs($christoph)->delete(route('connected-accounts.destroy', $account))->assertRedirect(route('profile.edit'));

        $this->assertModelMissing($account);
    }

    public function test_a_slack_direct_message_gets_an_answer_in_the_thread()
    {
        config([
            'converse.connections.slack.bot_token' => 'xoxb-test',
            'converse.connections.slack.webhook_secret' => 'secret',
        ]);

        User::factory()->create()->connectedAccounts()->create(['connection' => 'slack', 'platform_user_id' => 'U123']);
        TallyAgent::fake(['Hi Christoph!']);
        Http::fake(['slack.com/api/*' => Http::response(['ok' => true, 'ts' => '1700000000.000300', 'channel' => 'D123'])]);

        $payload = json_encode([
            'type' => 'event_callback',
            'event_id' => 'Ev0001',
            'team_id' => 'T123',
            'authorizations' => [['user_id' => 'UBOT']],
            'event' => [
                'type' => 'message',
                'channel_type' => 'im',
                'user' => 'U123',
                'text' => 'Hi Tally',
                'ts' => '1700000000.000200',
                'channel' => 'D123',
                'event_ts' => '1700000000.000200',
            ],
        ]);
        $timestamp = time();

        $this->call('POST', '/converse/tally/slack', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_SLACK_REQUEST_TIMESTAMP' => (string) $timestamp,
            'HTTP_X_SLACK_SIGNATURE' => 'v0='.hash_hmac('sha256', "v0:{$timestamp}:{$payload}", 'secret'),
        ], content: $payload)->assertSuccessful();

        Http::assertSent(fn ($request) => str_contains($request->url(), 'chat.postMessage')
            && str_contains(json_encode($request->data()), 'Hi Christoph!'));
    }

    protected function slackMessage(string $slackUserId): Message
    {
        return Message::make(
            new Thread('slack', 'D1', 'T1'),
            'Hi Tally',
            new PlatformUser($slackUserId),
            new DateTimeImmutable,
        )->withDirectMessage();
    }
}
