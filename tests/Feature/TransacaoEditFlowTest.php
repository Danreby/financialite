<?php

namespace Tests\Feature;

use App\Models\Card;
use App\Models\CardUser;
use App\Models\Fatura;
use App\Models\Transacao;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Edição como as telas fazem: lê o item que a página recebeu, muda um campo e
 * devolve o formulário inteiro no PUT.
 */
class TransacaoEditFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private CardUser $card;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow('2026-09-20 21:30:00');
        $this->user = User::factory()->create();
        $this->card = CardUser::create([
            'card_id' => Card::create(['name' => 'Cartão Azul'])->id,
            'user_id' => $this->user->id,
            'closing_day' => 5,
            'due_day' => 12,
        ]);
        $this->actingAs($this->user);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function purchase(array $data = []): Transacao
    {
        $id = $this->postJson('/transacoes', $data + [
            'title' => 'Notebook',
            'amount' => '300.00',
            'type' => 'credit',
            'total_installments' => 3,
            'bank_user_id' => $this->card->id,
        ])->assertCreated()->json('id');

        return Transacao::findOrFail($id);
    }

    private function payMonth(string $month): void
    {
        $this->postJson('/transacoes/pay-month', ['month' => $month, 'bank_user_id' => $this->card->id])->assertOk();
    }

    /** @return array<string, mixed> item da compra no mês, como a tela Fatura recebe */
    private function invoiceItem(string $month): array
    {
        $groups = $this->get('/fatura')->assertOk()->viewData('page')['props']['monthlyGroups'];

        return collect($groups)->firstWhere('month_key', $month)['items'][0];
    }

    /** Mesmo corpo que FaturaDetailModal envia. */
    private function saveFromInvoice(array $item, array $changes = []): TestResponse
    {
        $status = $item['transacao_status'] ?? $item['status'];

        return $this->putJson('/transacoes/'.$item['transacao_id'], $changes + [
            'title' => $item['title'],
            'description' => $item['description'],
            'amount' => $item['amount'],
            'type' => $item['type'],
            'bank_user_id' => $item['bank_user_id'],
            'category_id' => $item['category_id'],
            'total_installments' => $item['total_installments'],
            'is_recurring' => $item['is_recurring'] ? 1 : 0,
            'status' => $status,
            'paid_date' => $status === 'paid' ? substr((string) ($item['transacao_paid_date'] ?? $item['paid_date']), 0, 10) : null,
        ]);
    }

    /** @return list<string> */
    private function statuses(Transacao $transacao): array
    {
        return $transacao->parcelas()->get()->map(fn ($p) => $p->status->value)->all();
    }

    #[DataProvider('installments')]
    public function test_pending_purchase_can_be_edited_from_the_invoice(int $installments): void
    {
        $transacao = $this->purchase(['total_installments' => $installments]);

        $this->saveFromInvoice($this->invoiceItem('2026-10'), ['title' => 'Notebook novo'])->assertOk();

        $transacao->refresh();
        $this->assertSame('Notebook novo', $transacao->title);
        $this->assertSame('unpaid', $transacao->status->value);
    }

    /** @return array<string, array{int}> */
    public static function installments(): array
    {
        return ['à vista' => [1], 'parcelada' => [3]];
    }

    public function test_recurring_purchase_can_be_edited_from_the_invoice(): void
    {
        $transacao = $this->purchase(['total_installments' => 1, 'is_recurring' => true]);

        $this->saveFromInvoice($this->invoiceItem('2026-11'), ['amount' => 45.5])->assertOk();

        $this->assertSame('45.50', $transacao->refresh()->amount);
        $this->assertTrue($transacao->is_recurring);
    }

    public function test_editing_from_a_paid_installment_does_not_pay_the_whole_purchase(): void
    {
        $transacao = $this->purchase();
        $this->payMonth('2026-10');

        $this->saveFromInvoice($this->invoiceItem('2026-10'), ['title' => 'Notebook novo'])->assertOk();

        $this->assertSame('unpaid', $transacao->refresh()->status->value);
        $this->assertSame(['paid', 'pending', 'pending'], $this->statuses($transacao));
    }

    public function test_marking_as_paid_settles_every_installment(): void
    {
        $transacao = $this->purchase();

        $this->putJson('/transacoes/'.$transacao->id, ['status' => 'paid', 'paid_date' => '2026-09-18'])->assertOk();

        $this->assertSame(['paid', 'paid', 'paid'], $this->statuses($transacao));
        $this->assertSame('2026-09-18', $transacao->parcelas()->first()->paid_date->toDateString());
        $this->assertSame(3, $transacao->refresh()->current_installment);
    }

    public function test_status_alone_keeps_the_payment_date_consistent(): void
    {
        $transacao = $this->purchase(['total_installments' => 1]);

        $this->putJson('/transacoes/'.$transacao->id, ['status' => 'paid'])->assertOk();
        $this->assertSame('2026-09-20', $transacao->refresh()->paid_date->toDateString());

        $this->putJson('/transacoes/'.$transacao->id, ['status' => 'unpaid'])->assertOk();
        $this->assertNull($transacao->refresh()->paid_date);
        $this->assertSame(['pending'], $this->statuses($transacao));
    }

    public function test_lowering_the_amount_keeps_the_paid_installment(): void
    {
        $transacao = $this->purchase();
        $this->payMonth('2026-10');

        $this->putJson('/transacoes/'.$transacao->id, ['amount' => '270.00'])->assertOk();

        $this->assertSame(['paid', 'pending', 'pending'], $this->statuses($transacao));
        $this->assertSame(1, $transacao->refresh()->current_installment);
    }

    public function test_raising_the_amount_charges_only_the_difference_of_a_paid_installment(): void
    {
        $transacao = $this->purchase();
        $this->payMonth('2026-10');

        $this->putJson('/transacoes/'.$transacao->id, ['amount' => '330.00'])->assertOk();
        $this->payMonth('2026-10');

        $this->assertSame('110.00', Fatura::where('month_key', '2026-10')->value('total_paid'));
        $this->assertSame(['paid', 'pending', 'pending'], $this->statuses($transacao));
    }

    public function test_reopening_with_a_new_amount_reverts_what_was_paid(): void
    {
        $transacao = $this->purchase(['total_installments' => 1, 'amount' => '100.00']);
        $this->purchase(['title' => 'Mouse', 'total_installments' => 1, 'amount' => '50.00']);
        $this->payMonth('2026-10');

        $this->putJson('/transacoes/'.$transacao->id, ['amount' => '140.00', 'status' => 'unpaid', 'paid_date' => null])->assertOk();

        $this->assertSame('50.00', Fatura::where('month_key', '2026-10')->value('total_paid'));
        $this->assertSame(['pending'], $this->statuses($transacao));
    }

    public function test_turning_recurrence_off_builds_the_installment(): void
    {
        $transacao = $this->purchase(['total_installments' => 1, 'is_recurring' => true]);

        $this->putJson('/transacoes/'.$transacao->id, ['is_recurring' => false])->assertOk();

        $this->assertSame(['pending'], $this->statuses($transacao));
    }

    public function test_switching_to_debit_drops_installments(): void
    {
        $transacao = $this->purchase();

        $this->putJson('/transacoes/'.$transacao->id, ['type' => 'debit'])->assertOk();

        $this->assertSame(1, $transacao->refresh()->total_installments);
        $this->assertCount(1, $this->statuses($transacao));
    }

    public function test_null_in_required_columns_means_no_change(): void
    {
        $transacao = $this->purchase();

        $this->putJson('/transacoes/'.$transacao->id, ['title' => 'Outro', 'status' => null, 'total_installments' => null])->assertOk();

        $this->assertSame(3, $transacao->refresh()->total_installments);
        $this->assertSame('unpaid', $transacao->status->value);
    }

    public function test_title_with_the_wrong_type_is_a_validation_error(): void
    {
        foreach (['/transacoes', '/incomes'] as $url) {
            $this->postJson($url, ['title' => ['x'], 'amount' => 10, 'type' => 'credit'])
                ->assertStatus(422)->assertJsonValidationErrors('title');
        }
    }
}
