<?php

namespace Tests\Feature;

use App\Models\Bill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Concerns\FinanceScenario;
use Tests\TestCase;

class ProjectionTest extends TestCase
{
    use FinanceScenario, RefreshDatabase;

    public function test_soma_parcelas_recorrentes_contas_e_debito_do_mes(): void
    {
        $this->seedFinanceScenario();

        $data = $this->actingAs($this->user)->getJson('/projecao/data?meses=3')->assertOk()->json();

        $this->assertSame(['2026-11', '2026-12', '2027-01'], array_column($data['months'], 'month'));
        // Novembro: mercado 100 + farmácia 90 + feira 30; streaming 50; débito 80 + 40; aluguel 1500.
        $this->assertEquals(['installments' => 220, 'recurring' => 50, 'debit' => 120, 'bills' => 1500], $data['months'][0]['totals']);
        $this->assertEquals(1890, $data['months'][0]['total']);
        $this->assertSame(1, $data['months'][0]['variable_bills']);
        // Dezembro: últimas parcelas do mercado e da feira. O débito não se repete.
        $this->assertEquals(['installments' => 130, 'recurring' => 50, 'debit' => 0, 'bills' => 1500], $data['months'][1]['totals']);
        $this->assertEquals(['installments' => 0, 'recurring' => 50, 'debit' => 0, 'bills' => 1500], $data['months'][2]['totals']);
        $this->assertEquals(
            ['installments' => ['count' => 3, 'remaining' => 350], 'recurring' => ['count' => 1, 'monthly' => 50], 'bills' => ['count' => 2, 'monthly' => 1500, 'variable' => 1]],
            $data['summary'],
        );
    }

    public function test_conta_anual_so_cai_no_mes_dela_e_respeita_o_fim(): void
    {
        $this->travelTo('2026-11-15 10:00:00');
        $user = User::factory()->create();
        $bill = fn (array $data) => Bill::create($data + ['user_id' => $user->id, 'due_day' => 5, 'status' => 'active']);
        $bill(['title' => 'IPTU', 'amount' => '900.00', 'recurrence_type' => 'yearly', 'start_date' => '2025-01-05']);
        $bill(['title' => 'Curso', 'amount' => '200.00', 'recurrence_type' => 'monthly', 'start_date' => '2026-01-05', 'end_date' => '2026-12-05']);

        $months = $this->actingAs($user)->getJson('/projecao/data?meses=3')->json('months');

        $this->assertEquals([200, 200, 900], array_column($months, 'total'));
    }

    public function test_limita_o_numero_de_meses_e_exige_login(): void
    {
        $this->getJson('/projecao/data')->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $this->getJson('/projecao/data?meses=25')->assertUnprocessable();
        $this->getJson('/projecao/data')->assertOk()->assertJsonCount(12, 'months');
    }
}
