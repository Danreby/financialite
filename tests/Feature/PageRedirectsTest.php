<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PageRedirectsTest extends TestCase
{
    use RefreshDatabase;

    public function test_fatura_tem_endereco_proprio_e_o_antigo_redireciona_com_os_filtros(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/fatura')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Fatura'));

        $this->actingAs($user)->get('/transacoes?category_id=3')
            ->assertStatus(301)
            ->assertRedirect('/fatura?category_id=3');
    }

    public function test_transacoes_continua_respondendo_json(): void
    {
        $this->actingAs(User::factory()->create())->getJson('/transacoes')->assertOk()->assertJsonStructure(['data']);
    }

    public function test_cartoes_tem_endereco_proprio_e_o_antigo_redireciona(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/cartoes')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Cartoes'));
        $this->actingAs($user)->get('/accounts')->assertStatus(301)->assertRedirect('/cartoes');
    }
}
