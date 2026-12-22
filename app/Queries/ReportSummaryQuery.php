<?php

namespace App\Queries;

use App\Models\Income;
use App\Queries\Export\DetailedReportTotals;
use App\Queries\Export\ExportFilters;
use App\Queries\Export\ExportRowsQuery;
use App\Services\IncomeService;
use App\Support\Money;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Números da tela Relatórios. Usa as mesmas linhas e os mesmos totais do
 * relatório em planilha, então a tela e o arquivo baixado sempre batem.
 *
 * Receita só entra na conta sem filtro de cartão, categoria ou busca: ela não
 * pertence a nenhum deles, e "receitas − gastos do cartão X" não é uma sobra.
 */
class ReportSummaryQuery
{
    private const TOP_LIMIT = 8;

    public function __construct(private ExportRowsQuery $rows, private IncomeService $incomes) {}

    /**
     * @return array<string, mixed>
     */
    public function get(int $userId, ExportFilters $filters): array
    {
        $entries = $this->oneTimeIncomes($userId);
        $totals = new DetailedReportTotals(
            Money::fromDecimal($this->incomes->totalMonthlyIncome($userId)),
            $entries->groupBy('month_key')
                ->map(fn (Collection $group) => (int) $group->sum(fn (array $e) => Money::fromDecimal($e['amount'])))
                ->all(),
        );

        // Os anos do seletor não dependem do ano escolhido.
        $years = [];
        $meta = [];
        $withoutYear = new ExportFilters($filters->bankUserId, $filters->categoryId, null, $filters->search);
        foreach ($this->rows->rows($userId, $withoutYear, newestFirst: true) as $row) {
            $year = substr((string) ($row['invoice_month'] ?? ''), 0, 4);
            if ($year !== '') {
                $years[$year] = true;
            }
            if ($filters->matchesRow($row)) {
                $totals->add($row);
                $meta[$row['category']['name'] ?? ''] ??= $row['category'];
            }
        }
        krsort($years);

        $months = $totals->months();
        $hasIncome = $filters->bankUserId === null && $filters->categoryId === null && $filters->search === null;
        $monthCount = count($months);
        $income = $hasIncome ? $totals->totalIncome() : null;
        $topMonth = $months === [] ? null : DetailedReportTotals::sortedByTotal($totals->byMonth)[0];

        return [
            'current_month' => Carbon::today()->format('Y-m'),
            'years' => array_map('strval', array_keys($years)),
            'totals' => [
                'income' => $this->money($income),
                'expenses' => $this->money($totals->totalExpenses),
                'net' => $this->money($hasIncome ? $totals->netBalance() : null),
                'savings_rate' => $income ? round($totals->netBalance() / $income * 100, 1) : null,
                'credit' => $this->money($totals->totalCredit),
                'debit' => $this->money($totals->totalDebit),
                'paid' => $this->money($totals->paidCredit + $totals->paidDebit),
                'pending' => $this->money($totals->pendingCredit + $totals->pendingDebit),
                'overdue' => $this->money($totals->overdueAmount),
                'overdue_count' => $totals->overdueCount,
                'count' => $totals->count,
                'average' => $this->money($totals->count > 0 ? intdiv($totals->totalExpenses, $totals->count) : 0),
                'monthly_average' => $this->money($monthCount > 0 ? intdiv($totals->totalExpenses, $monthCount) : 0),
                'top_month' => $topMonth ? ['key' => $topMonth['key'], 'label' => $topMonth['label'], 'total' => $this->money($topMonth['total'])] : null,
            ],
            'months' => array_map($this->decimals(...), $months),
            'categories' => array_map(fn (array $group) => $this->decimals($group) + [
                'icon' => $meta[$group['name']]['icon'] ?? null,
                'color' => $meta[$group['name']]['color'] ?? null,
            ], DetailedReportTotals::sortedByTotal($totals->byCategory)),
            'cards' => array_map($this->decimals(...), DetailedReportTotals::sortedByTotal($totals->byCard)),
            'top' => array_map(
                fn (array $item) => $this->transaction($item['row']),
                array_slice($totals->top(), 0, self::TOP_LIMIT),
            ),
            'one_time_incomes' => $entries
                ->filter(fn (array $e) => $filters->year === null || str_starts_with($e['month_key'], $filters->year))
                ->values(),
        ];
    }

    /**
     * Lançamentos de um mês de fatura, com os filtros da tela.
     *
     * @return list<array<string, mixed>>
     */
    public function month(int $userId, string $monthKey, ExportFilters $filters): array
    {
        // O ano é um prefixo do mês, então "2026-11" filtra um mês só.
        $monthFilters = new ExportFilters($filters->bankUserId, $filters->categoryId, $monthKey, $filters->search);

        return array_map(
            $this->transaction(...),
            iterator_to_array($this->rows->rows($userId, $monthFilters, newestFirst: true), false),
        );
    }

    /**
     * Linha no formato que a tela e o modal de detalhes usam. Leva os ids de
     * cartão e categoria: sem eles, salvar uma edição pelo modal os apagaria.
     *
     * @param  array<string, mixed>  $row
     * @return array<string, mixed>
     */
    private function transaction(array $row): array
    {
        return [
            'key' => $row['id'].'-'.($row['invoice_month'] ?? ''),
            'transacao_id' => $row['id'],
            'bank_user_id' => $row['bank_user']['id'],
            'bank_name' => $row['bank_user']['bank']['name'],
            'category_id' => $row['category']['id'],
            'category_name' => $row['category']['name'],
            'category_icon' => $row['category']['icon'],
            'category_color' => $row['category']['color'],
            'value' => $this->money(DetailedReportTotals::value($row)),
            'payment_status' => DetailedReportTotals::paymentStatus($row),
        ] + $row;
    }

    /**
     * Entradas avulsas ativas, da mais recente para a mais antiga.
     *
     * @return Collection<int, array{id: int, title: string, description: string|null, amount: float, type: string, type_label: string, received_at: string|null, month_key: string}>
     */
    private function oneTimeIncomes(int $userId): Collection
    {
        return Income::forUser($userId)
            ->where('is_recurring', false)
            ->where('is_active', true)
            ->whereNotNull('received_at')
            ->orderByDesc('received_at')
            ->get()
            ->toBase()
            ->map(fn (Income $income) => [
                'id' => $income->id,
                'title' => $income->title,
                'description' => $income->description,
                'amount' => (float) $income->amount,
                'type' => $income->type,
                'type_label' => $income->type_label,
                'received_at' => $income->received_at?->toDateString(),
                'month_key' => (string) $income->received_at?->format('Y-m'),
            ]);
    }

    /**
     * Totais de um grupo em reais. Em categorias e cartões, paid e pending são
     * quantidades; em meses, são valores.
     *
     * @param  array<string, mixed>  $group
     * @return array<string, mixed>
     */
    private function decimals(array $group): array
    {
        $isMonth = isset($group['key']);
        $keys = $isMonth ? ['total', 'credit', 'debit', 'paid', 'pending'] : ['total', 'credit', 'debit'];
        foreach ($keys as $key) {
            $group[$key] = $this->money($group[$key]);
        }

        return $group;
    }

    private function money(?int $cents): ?float
    {
        return $cents === null ? null : $cents / 100;
    }
}
