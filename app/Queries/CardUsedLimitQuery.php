<?php

namespace App\Queries;

use App\Enums\TransacaoParcelaStatus;
use App\Enums\TransacaoType;
use App\Models\Transacao;

/**
 * Quanto do limite de cada cartão está comprometido: a soma das parcelas ainda
 * não pagas das compras no crédito. Recorrentes ficam de fora, porque não têm
 * parcelas gravadas e não têm fim. Só lê.
 *
 * Usada por CardController::accounts.
 */
class CardUsedLimitQuery
{
    /** @return array<int, float> id do vínculo (card_user) => valor em aberto */
    public function get(int $userId): array
    {
        $open = fn ($query) => $query->where('status', '!=', TransacaoParcelaStatus::Paid->value);

        return Transacao::query()
            ->forUser($userId)
            ->where('type', TransacaoType::Credit->value)
            ->where('is_recurring', false)
            ->whereNotNull('bank_user_id')
            ->whereHas('parcelas', $open)
            ->withSum(['parcelas as open_amount' => $open], 'amount')
            ->get(['id', 'bank_user_id'])
            ->groupBy('bank_user_id')
            ->map(fn ($rows) => round((float) $rows->sum('open_amount'), 2))
            ->all();
    }
}
