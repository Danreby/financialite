<?php

namespace App\Http\Controllers;

use App\Models\CardUser;
use App\Models\Category;
use App\Queries\ProjectionQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjecaoController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
    }

    public function index(Request $request): Response
    {
        $userId = $request->user()->id;

        return Inertia::render('Projecao', [
            'cards' => CardUser::with('card')
                ->forUser($userId)
                ->get()
                ->map(fn ($cu) => ['id' => $cu->id, 'name' => $cu->card?->name ?? ('Cartão #'.$cu->id)]),
            'categories' => Category::forUser($userId)->orderBy('name')->get(['id', 'name', 'type']),
        ]);
    }

    public function data(Request $request, ProjectionQuery $projection): JsonResponse
    {
        $data = $request->validate(['meses' => ['nullable', 'integer', 'between:1,24']]);

        return $this->success($projection->get($request->user()->id, (int) ($data['meses'] ?? 12)));
    }
}
