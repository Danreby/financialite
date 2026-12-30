<?php

namespace Tests\Feature;

use App\Actions\Budget\GetOrCreateCurrentBudget;
use App\Models\Anexo;
use App\Models\Bank;
use App\Models\BankLedgerEntry;
use App\Models\BankUser;
use App\Models\User;
use App\Services\BankLedgerService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Routing\Route as RegisteredRoute;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Concerns\FinanceScenario;
use Tests\TestCase;

/**
 * Abre toda rota GET registrada, com dados e com a conta vazia. A lista sai do
 * próprio roteador: rota nova entra sozinha no teste.
 */
class ReadRoutesTest extends TestCase
{
    use FinanceScenario;
    use RefreshDatabase;

    /** Rotas do framework ou que só existem fora da sessão, com teste próprio. */
    private const SKIP = ['_ui', 'storage/{path}', 'verify-email/{id}/{hash}'];

    private const GUEST_ONLY = ['login', 'register', 'forgot-password', 'reset-password/{token}'];

    private const QUERY = [
        'transacoes/top-spending-by-period' => '?month_from=2026-10&month_to=2026-11',
        'api/v1/transacoes/top-spending' => '?month_from=2026-10&month_to=2026-11',
        'reports/mes' => '?month=2026-11',
    ];

    private const REDIRECTS = ['/', 'verify-email', 'accounts', 'categorias', 'cartoes', 'contas', 'profile', 'transacoes'];

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    /** @return list<string> */
    private function getUris(): array
    {
        return collect(Route::getRoutes()->getRoutes())
            ->filter(fn (RegisteredRoute $route) => in_array('GET', $route->methods(), true))
            ->map(fn (RegisteredRoute $route) => $route->uri())
            ->reject(fn (string $uri) => in_array($uri, self::SKIP, true))
            ->unique()->values()->all();
    }

    /**
     * @param  array<string, int>  $ids  parâmetro da rota => id
     * @return array<string, int> rotas que não responderam o esperado
     */
    private function failures(User $user, array $ids): array
    {
        $failures = [];

        foreach ($this->getUris() as $uri) {
            $path = $this->fillParameters($uri, $ids);
            if ($path === null) {
                continue;
            }

            $this->app['auth']->forgetGuards();
            if (! in_array($uri, self::GUEST_ONLY, true)) {
                $this->actingAs($user, str_starts_with($uri, 'api/') ? 'sanctum' : 'web');
            }

            $response = $this->get('/'.ltrim($path, '/').(self::QUERY[$uri] ?? ''));
            $status = $response->baseResponse->getStatusCode();
            $limit = in_array($uri, self::REDIRECTS, true) ? 400 : 300;

            if ($status >= $limit) {
                $failures[$uri] = $status;
            }
        }

        return $failures;
    }

    /** @param  array<string, int>  $ids */
    private function fillParameters(string $uri, array $ids): ?string
    {
        $missing = false;
        $path = preg_replace_callback('/\{(\w+)\??\}/', function (array $match) use ($uri, $ids, &$missing) {
            $value = $ids[$uri] ?? $ids[$match[1]] ?? null;
            $missing = $missing || $value === null;

            return (string) $value;
        }, $uri);

        return $missing ? null : $path;
    }

    public function test_every_get_route_answers_with_data(): void
    {
        Storage::fake('local');
        $this->seedFinanceScenario();
        app(GetOrCreateCurrentBudget::class)->handle($this->user);
        $account = BankUser::create(['bank_id' => Bank::create(['name' => 'Banco Teste'])->id, 'user_id' => $this->user->id, 'balance' => 0]);
        app(BankLedgerService::class)->record($account, BankLedgerEntry::TYPE_ACCOUNT_OPENING, '100.00');
        $this->actingAs($this->user)->post('/anexos', [
            'file' => UploadedFile::fake()->image('nota.jpg'),
            'transacao_id' => $this->tx['farmacia']->id,
        ])->assertSuccessful();

        $transacao = $this->tx['farmacia']->id;
        $anexo = Anexo::firstOrFail()->id;
        $ids = [
            'token' => 1,
            'transacaoId' => $transacao,
            'transacoes/{id}' => $transacao,
            'api/v1/transacoes/{id}' => $transacao,
            'anexos/{id}' => $anexo,
            'anexos/{id}/download' => $anexo,
            'anexos/{id}/preview' => $anexo,
            'bankUser' => $account->id,
            'api/v1/bank-accounts/{id}' => $account->id,
            'api/v1/bank-accounts/{id}/ledger' => $account->id,
            'card_resource' => $this->card->card_id,
            'card_user' => $this->card->id,
        ];

        foreach ($this->getUris() as $uri) {
            $this->assertNotNull($this->fillParameters($uri, $ids), "Informe em \$ids o parâmetro da rota {$uri}.");
        }
        $this->assertSame([], $this->failures($this->user, $ids));
    }

    public function test_every_get_route_answers_for_an_empty_account(): void
    {
        $this->assertSame([], $this->failures(User::factory()->create(), ['token' => 1]));
    }

    public function test_malformed_query_never_breaks_a_get_route(): void
    {
        $this->actingAs(User::factory()->create());

        foreach (array_diff($this->getUris(), self::GUEST_ONLY) as $uri) {
            if (str_contains($uri, '{')) {
                continue;
            }

            $status = $this->getJson('/'.$uri.'?search[]=a&bank_user_id[]=1')->getStatusCode();
            $this->assertLessThan(500, $status, $uri);
            $status = $this->getJson('/'.$uri.'?page=abc')->getStatusCode();
            $this->assertLessThan(500, $status, $uri);
        }

        $this->getJson('/transactions?search[]=a')->assertStatus(422);
        $this->getJson('/api/v1/dashboard?category_id[]=1')->assertStatus(422);
    }
}
