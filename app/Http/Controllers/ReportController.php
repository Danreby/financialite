<?php

namespace App\Http\Controllers;

use App\Http\Requests\ExportRequest;
use App\Models\CardUser;
use App\Models\Category;
use App\Models\Transacao;
use App\Queries\Export\ExportFilters;
use App\Queries\ReportSummaryQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ReportController extends Controller
{
    public function __construct(private ReportSummaryQuery $summary)
    {
        $this->middleware('auth');
    }

    public function index(Request $request): InertiaResponse
    {
        $user = $request->user();

        $bankAccounts = CardUser::with('card')
            ->forUser($user->id)
            ->get()
            ->map(fn (CardUser $cardUser) => [
                'id' => $cardUser->id,
                'name' => $cardUser->card->name ?? ('Cartão #'.$cardUser->id),
            ]);

        return Inertia::render('Relatorio', [
            'bankAccounts' => $bankAccounts,
            'categories' => Category::forUser($user->id)->orderBy('name')->get(['id', 'name', 'icon', 'color']),
        ]);
    }

    public function data(ExportRequest $request): JsonResponse
    {
        return $this->success($this->summary->get($request->user()->id, $this->filters($request)));
    }

    public function month(ExportRequest $request): JsonResponse
    {
        $month = $request->validate(['month' => ['required', 'date_format:Y-m']])['month'];

        return $this->success([
            'transactions' => $this->summary->month($request->user()->id, $month, $this->filters($request)),
        ]);
    }

    /** Um cartão de outro usuário dá 404, como nas exportações. */
    private function filters(ExportRequest $request): ExportFilters
    {
        $this->authorize('viewAny', Transacao::class);

        $filters = ExportFilters::fromArray($request->validated());

        if ($filters->bankUserId !== null) {
            CardUser::forUser($request->user()->id)->findOrFail($filters->bankUserId);
        }

        return $filters;
    }
}
