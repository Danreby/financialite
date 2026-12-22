<?php

namespace Tests\Feature;

use App\Models\Income;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExtratoIncomeTest extends TestCase
{
    use RefreshDatabase;

    public function test_one_time_income_counts_only_in_the_period_it_was_received(): void
    {
        $user = User::factory()->create();
        $this->income($user, 'Salário', 5000, recurring: true);
        $this->income($user, 'Venda antiga', 800, receivedAt: '2026-08-10');
        $this->income($user, 'Venda do mês', 300, receivedAt: '2026-12-31');

        $this->actingAs($user)
            ->getJson(route('extrato.data', ['start_date' => '2026-12-01', 'end_date' => '2026-12-31']))
            ->assertOk()
            ->assertJsonPath('summary.total_income', 5300)
            ->assertJsonPath('summary.balance', 5300)
            ->assertJsonCount(2, 'incomes');

        $this->actingAs($user)
            ->getJson(route('extrato.data', ['start_date' => '2026-08-01', 'end_date' => '2026-08-31']))
            ->assertJsonPath('summary.total_income', 5800);
    }

    private function income(User $user, string $title, float $amount, bool $recurring = false, ?string $receivedAt = null): void
    {
        (new Income)->forceFill([
            'user_id' => $user->id,
            'title' => $title,
            'amount' => $amount,
            'type' => $recurring ? 'salary' : 'pix',
            'payment_day_type' => 'fixed',
            'payment_day_value' => 5,
            'is_active' => true,
            'is_recurring' => $recurring,
            'received_at' => $receivedAt,
        ])->save();
    }
}
