<?php

namespace Tests\Feature;

use App\Models\Card;
use App\Models\CardUser;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Concerns\FinanceScenario;
use Tests\TestCase;

class CardUsedLimitTest extends TestCase
{
    use FinanceScenario, RefreshDatabase;

    public function test_limite_usado_soma_so_as_parcelas_em_aberto_do_credito(): void
    {
        $this->seedFinanceScenario();

        // mercadoX3: faltam 2 de 100,00; farmacia: 90,00. Ficam de fora o cinema
        // (pago), o streaming (recorrente), a padaria (débito) e a feira (sem cartão).
        $this->actingAs($this->user)->get('/cartoes')->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Cartoes')
                ->has('bankAccounts', 1)
                ->where('bankAccounts.0.used_limit', fn ($value) => (float) $value === 290.0));
    }

    public function test_pagina_devolve_todos_os_cartoes(): void
    {
        $user = User::factory()->create();
        foreach (range(1, 12) as $i) {
            CardUser::create(['user_id' => $user->id, 'card_id' => Card::create(['name' => "Cartão {$i}"])->id]);
        }

        $this->actingAs($user)->get('/cartoes')->assertInertia(fn (Assert $page) => $page->has('bankAccounts', 12));
    }
}
