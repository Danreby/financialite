<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Services\Auth\GoogleTokenVerifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Entrada, sessão e perfil: caminhos de sucesso da API do app e da web. */
class AccountApiTest extends TestCase
{
    use RefreshDatabase;

    /** A API não guarda sessão: cada chamada vale só pelo token. */
    private function newRequest(): void
    {
        $this->flushSession();
        $this->app['auth']->forgetGuards();
    }

    public function test_api_register_login_refresh_and_logout(): void
    {
        Notification::fake();
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Pessoa Teste',
            'email' => 'pessoa@example.com',
            'password' => 'Senha-Teste-9482',
            'password_confirmation' => 'Senha-Teste-9482',
        ])->assertCreated()->assertJsonStructure(['user' => ['id', 'email'], 'token']);
        $this->assertNotEmpty($register->json('token'));

        $token = $this->postJson('/api/v1/auth/login', ['email' => 'pessoa@example.com', 'password' => 'Senha-Teste-9482'])
            ->assertOk()->json('token');

        $this->newRequest();
        $renewed = $this->withToken($token)->postJson('/api/v1/auth/refresh-token')->assertOk()->json('token');

        $this->newRequest();
        $this->withToken($token)->getJson('/api/v1/auth/user')->assertUnauthorized();

        $this->newRequest();
        $this->withToken($renewed)->getJson('/api/v1/auth/user')->assertOk()->assertJsonPath('email', 'pessoa@example.com');
        $this->withToken($renewed)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_api_profile_update_can_clear_the_phone(): void
    {
        $user = User::factory()->create(['phone' => '(11) 90000-0000']);
        $this->actingAs($user, 'sanctum');

        $this->patchJson('/api/v1/profile', ['name' => 'Nome Novo', 'email' => $user->email])
            ->assertOk()->assertJsonPath('phone', '(11) 90000-0000');

        $this->patchJson('/api/v1/profile', ['name' => 'Nome Novo', 'email' => $user->email, 'phone' => null])
            ->assertOk()->assertJsonPath('name', 'Nome Novo')->assertJsonPath('phone', null);
    }

    public function test_api_theme_and_password(): void
    {
        $user = User::factory()->create(['password' => Hash::make('Senha-Teste-9482')]);
        $this->actingAs($user, 'sanctum');

        $this->patchJson('/api/v1/profile/theme', ['theme' => 'forest'])->assertOk()->assertJsonPath('theme', 'forest');
        $this->patchJson('/api/v1/profile/password', [
            'current_password' => 'Senha-Teste-9482',
            'password' => 'Outra-Senha-7731',
            'password_confirmation' => 'Outra-Senha-7731',
        ])->assertOk();

        $this->assertTrue(Hash::check('Outra-Senha-7731', $user->refresh()->password));
    }

    public function test_web_sets_the_first_password_and_unlinks_google(): void
    {
        $user = User::factory()->create(['password' => null, 'google_id' => 'google-1']);
        $this->actingAs($user);

        $this->deleteJson(route('google.unlink'))->assertStatus(422);
        $this->post(route('password.set'), ['password' => 'Senha-Teste-9482', 'password_confirmation' => 'Senha-Teste-9482'])
            ->assertSessionHasNoErrors()->assertRedirect();
        $this->deleteJson(route('google.unlink'))->assertOk()->assertJsonPath('google_linked', false);

        $this->assertNull($user->refresh()->google_id);
    }

    public function test_web_links_google(): void
    {
        $user = User::factory()->create();
        $this->mock(GoogleTokenVerifier::class, fn ($mock) => $mock->shouldReceive('verify')
            ->andReturn(['sub' => 'google-2', 'email' => $user->email, 'nonce' => 'nonce-ok']));

        $this->actingAs($user)->withSession(['google_nonce' => 'nonce-ok'])
            ->postJson(route('google.link'), ['credential' => 'x'])
            ->assertOk()->assertJsonPath('google_linked', true);

        $this->assertSame('google-2', $user->refresh()->google_id);
    }

    public function test_web_resends_the_verification_email(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->post(route('verification.send'))->assertSessionHas('status', 'verification-link-sent');

        Notification::assertSentTo($user, VerifyEmailNotification::class);
    }
}
