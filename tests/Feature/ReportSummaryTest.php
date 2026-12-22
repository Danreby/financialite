<?php

namespace Tests\Feature;

use App\Models\CardUser;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Concerns\FinanceScenario;
use Tests\TestCase;

/**
 * Números da tela Relatórios sobre o FinanceScenario (hoje 15/11/2026). Devem
 * bater com os de ServerExportTest: 11 linhas, 940,00 de despesas, 15.300,00
 * de receitas; out 420, nov 390, dez 130.
 */
class ReportSummaryTest extends TestCase
{
    use FinanceScenario;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedFinanceScenario();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_totais_batem_com_a_planilha(): void
    {
        $data = $this->actingAs($this->user)->getJson('/reports/data')->assertOk()->json();

        $this->assertSame('2026-11', $data['current_month']);
        $this->assertSame(['2026'], $data['years']);
        $this->assertEquals(940, $data['totals']['expenses']);
        $this->assertEquals(15300, $data['totals']['income']);
        $this->assertEquals(14360, $data['totals']['net']);
        $this->assertEquals(93.9, $data['totals']['savings_rate']);
        $this->assertSame(11, $data['totals']['count']);
        $this->assertSame('2026-10', $data['totals']['top_month']['key']);
        $this->assertEquals(
            ['2026-10' => 420, '2026-11' => 390, '2026-12' => 130],
            array_column($data['months'], 'total', 'key'),
        );
        $this->assertSame('Mercado', $data['categories'][0]['name']);
        $this->assertSame('#00aa00', $data['categories'][0]['color']);
        $this->assertEquals(940, array_sum(array_column($data['cards'], 'total')));
        $this->assertCount(8, $data['top']);
        $this->assertCount(1, $data['one_time_incomes']);
    }

    public function test_filtro_de_cartao_tira_a_receita_da_conta(): void
    {
        $this->actingAs($this->user)->getJson('/reports/data?bank_user_id='.$this->card->id)
            ->assertOk()
            ->assertJsonPath('totals.net', null)
            ->assertJsonPath('totals.income', null);
    }

    public function test_ano_e_busca_filtram_e_o_seletor_de_anos_continua_completo(): void
    {
        $this->actingAs($this->user)->getJson('/reports/data?year=2025')
            ->assertOk()
            ->assertJsonPath('totals.count', 0)
            ->assertJsonPath('totals.top_month', null)
            ->assertJsonPath('years', ['2026']);

        $this->actingAs($this->user)->getJson('/reports/data?search=mercadox3')
            ->assertOk()
            ->assertJsonPath('totals.count', 3);
    }

    public function test_mes_traz_os_ids_que_a_edicao_precisa(): void
    {
        $rows = $this->actingAs($this->user)->getJson('/reports/mes?month=2026-10')->assertOk()->json('transactions');

        $this->assertEqualsCanonicalizing(['MercadoX3', 'Cinema', 'Padaria'], array_column($rows, 'title'));
        $cinema = collect($rows)->firstWhere('title', 'Cinema');
        $this->assertSame($this->card->id, $cinema['bank_user_id']);
        $this->assertSame($this->lazer->id, $cinema['category_id']);
        $this->assertSame('paid', $cinema['payment_status']);
        $this->assertEquals(120, $cinema['value']);
    }

    public function test_cartao_de_outra_pessoa_da_404(): void
    {
        $other = CardUser::create(['card_id' => $this->card->card_id, 'user_id' => User::factory()->create()->id]);

        $this->actingAs($this->user)->getJson('/reports/data?bank_user_id='.$other->id)->assertNotFound();
        $this->actingAs($this->user)->getJson('/reports/mes?month=2026-10&bank_user_id='.$other->id)->assertNotFound();
    }
}
