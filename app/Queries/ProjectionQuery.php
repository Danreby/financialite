<?php

namespace App\Queries;

use App\Enums\TransacaoType;
use App\Models\Bill;
use App\Models\Transacao;
use App\Services\FaturaBillingService;
use App\Support\Money;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Quanto já está comprometido em cada um dos próximos meses: parcelas e
 * recorrentes do cartão (pelo mês da fatura), contas a pagar e, só no mês
 * atual, o débito já gasto. Só lê.
 *
 * As simulações ("e se eu comprar X em 10x?") são hipóteses do navegador e
 * não passam por aqui. Usada por ProjecaoController::data.
 */
class ProjectionQuery
{
    public function __construct(private FaturaBillingService $billing) {}

    /** @return array{months: list<array<string, mixed>>, summary: array<string, array<string, int|float>>} */
    public function get(int $userId, int $months): array
    {
        $start = Carbon::now()->startOfMonth();
        $purchases = $this->creditPurchases($userId, $start);
        $bills = Bill::forUser($userId)->active()->orderBy('due_day')->get();
        $debit = Money::fromDecimal((string) Transacao::query()
            ->forUser($userId)
            ->where('type', TransacaoType::Debit->value)
            ->whereBetween('created_at', [$start, $start->copy()->endOfMonth()])
            ->sum('amount'));

        $rows = [];
        for ($i = 0; $i < $months; $i++) {
            $rows[] = $this->month($start->copy()->addMonthsNoOverflow($i), $purchases, $bills, $i === 0 ? $debit : 0);
        }

        return ['months' => $rows, 'summary' => $this->summary($start, $purchases, $bills)];
    }

    /** @return Collection<int, array{model: Transacao, first: Carbon, installments: int, recurring: bool}> */
    private function creditPurchases(int $userId, Carbon $start): Collection
    {
        return Transacao::with(['bankUser', 'parcelas'])
            ->forUser($userId)
            ->where('type', TransacaoType::Credit->value)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Transacao $tx) => [
                'model' => $tx,
                'first' => Carbon::parse($this->billing->resolveBillingMonthKey($tx).'-01'),
                'installments' => max((int) $tx->total_installments, 1),
                'recurring' => (bool) $tx->is_recurring,
            ])
            ->reject(fn (array $p) => ! $p['recurring'] && $p['first']->copy()->addMonthsNoOverflow($p['installments'] - 1)->lt($start))
            ->values()
            ->toBase();
    }

    /**
     * Valor em centavos da compra na fatura do mês, ou 0 se ela não cai nele.
     *
     * @param  array{model: Transacao, first: Carbon, installments: int, recurring: bool}  $purchase
     */
    private function purchaseCents(array $purchase, Carbon $month): int
    {
        $number = $this->monthsBetween($purchase['first'], $month) + 1;
        if ($number < 1 || (! $purchase['recurring'] && $number > $purchase['installments'])) {
            return 0;
        }

        return $purchase['model']->getInstallmentAmountCents($purchase['recurring'] ? null : $number);
    }

    private function billFallsIn(Bill $bill, Carbon $month): bool
    {
        $key = $month->format('Y-m');
        if ($bill->start_date && $key < $bill->start_date->format('Y-m')) {
            return false;
        }
        if ($bill->end_date && $key > $bill->end_date->format('Y-m')) {
            return false;
        }

        return match ($bill->recurrence_type) {
            'monthly' => true,
            'yearly' => $bill->start_date?->month === $month->month,
            'none' => $bill->start_date?->format('Y-m') === $key,
            default => false,
        };
    }

    /**
     * @param  Collection<int, array{model: Transacao, first: Carbon, installments: int, recurring: bool}>  $purchases
     * @param  Collection<int, Bill>  $bills
     * @return array<string, mixed>
     */
    private function month(Carbon $month, Collection $purchases, Collection $bills, int $debit): array
    {
        $totals = ['installments' => 0, 'recurring' => 0, 'debit' => $debit, 'bills' => 0];
        $items = [];
        $variable = 0;

        foreach ($purchases as $purchase) {
            $cents = $this->purchaseCents($purchase, $month);
            if ($cents <= 0) {
                continue;
            }
            $kind = $purchase['recurring'] ? 'recurring' : 'installments';
            $totals[$kind] += $cents;
            $items[] = ['kind' => $kind, 'id' => $purchase['model']->id, 'title' => $purchase['model']->title, 'amount' => $cents / 100];
        }

        foreach ($bills as $bill) {
            if (! $this->billFallsIn($bill, $month)) {
                continue;
            }
            $cents = $bill->amount === null ? null : Money::fromDecimal((string) $bill->amount);
            $totals['bills'] += $cents ?? 0;
            $variable += $cents === null ? 1 : 0;
            $items[] = ['kind' => 'bills', 'id' => $bill->id, 'title' => $bill->title, 'amount' => $cents === null ? null : $cents / 100];
        }

        return [
            'month' => $month->format('Y-m'),
            'total' => array_sum($totals) / 100,
            'totals' => array_map(fn (int $cents) => $cents / 100, $totals),
            'variable_bills' => $variable,
            'items' => $items,
        ];
    }

    /**
     * @param  Collection<int, array{model: Transacao, first: Carbon, installments: int, recurring: bool}>  $purchases
     * @param  Collection<int, Bill>  $bills
     * @return array<string, array<string, int|float>>
     */
    private function summary(Carbon $start, Collection $purchases, Collection $bills): array
    {
        [$recurring, $installments] = $purchases->partition(fn (array $p) => $p['recurring']);

        $remaining = 0;
        foreach ($installments as $purchase) {
            $from = max(1, $this->monthsBetween($purchase['first'], $start) + 1);
            for ($n = $from; $n <= $purchase['installments']; $n++) {
                $remaining += $purchase['model']->getInstallmentAmountCents($n);
            }
        }

        $monthly = $bills->where('recurrence_type', 'monthly')->whereNotNull('amount');

        return [
            'installments' => ['count' => $installments->count(), 'remaining' => $remaining / 100],
            'recurring' => [
                'count' => $recurring->count(),
                'monthly' => $recurring->sum(fn (array $p) => $p['model']->getInstallmentAmountCents()) / 100,
            ],
            'bills' => [
                'count' => $bills->count(),
                'monthly' => $monthly->sum(fn (Bill $bill) => Money::fromDecimal((string) $bill->amount)) / 100,
                'variable' => $bills->whereNull('amount')->count(),
            ],
        ];
    }

    private function monthsBetween(Carbon $from, Carbon $to): int
    {
        return ($to->year - $from->year) * 12 + ($to->month - $from->month);
    }
}
