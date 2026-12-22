<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class UserSessionsTest extends TestCase
{
    use RefreshDatabase;

    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

    protected function setUp(): void
    {
        parent::setUp();
        config(['session.driver' => 'database']);
    }

    private function addSession(User $user, string $id, int $minutesAgo = 1): void
    {
        DB::table('sessions')->insert([
            'id' => $id,
            'user_id' => $user->id,
            'ip_address' => '10.0.0.1',
            'user_agent' => self::CHROME,
            'payload' => '',
            'last_activity' => now()->subMinutes($minutesAgo)->getTimestamp(),
        ]);
    }

    public function test_settings_lists_only_the_users_live_sessions(): void
    {
        $user = User::factory()->create();
        $this->addSession($user, 'outro-aparelho');
        $this->addSession($user, 'vencida', (int) config('session.lifetime') + 5);
        $this->addSession(User::factory()->create(), 'de-outra-pessoa');

        $this->actingAs($user)->get(route('settings'))->assertInertia(
            fn (AssertableInertia $page) => $page
                ->component('Config')
                ->has('sessions', 1)
                ->where('sessions.0.device', 'Chrome no Windows')
                ->where('sessions.0.current', false)
        );
    }

    public function test_ending_other_sessions_keeps_other_users_and_revokes_tokens(): void
    {
        $user = User::factory()->create(['remember_token' => 'antigo']);
        $other = User::factory()->create();
        $user->createToken('app');
        $other->createToken('app');
        $this->addSession($user, 'outro-aparelho');
        $this->addSession($other, 'de-outra-pessoa');

        $this->actingAs($user)->deleteJson(route('settings.sessions.destroy'))->assertOk();

        $this->assertDatabaseMissing('sessions', ['id' => 'outro-aparelho']);
        $this->assertDatabaseHas('sessions', ['id' => 'de-outra-pessoa']);
        $this->assertSame(0, $user->tokens()->count());
        $this->assertSame(1, $other->tokens()->count());
        $this->assertNotSame('antigo', $user->fresh()->remember_token);
        $this->assertAuthenticatedAs($user);
    }

    public function test_guests_cannot_end_sessions(): void
    {
        $this->deleteJson(route('settings.sessions.destroy'))->assertUnauthorized();
    }
}
