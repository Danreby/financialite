<?php

use App\Http\Controllers\BankController;
use App\Http\Controllers\BillController;
use App\Http\Controllers\CardController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjecaoController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TransacaoController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [DashboardController::class, 'home']);

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/dashboard/data', [DashboardController::class, 'data'])
        ->middleware('cache.api:15')
        ->name('dashboard.data');

    Route::get('/transaction-form/options', [DashboardController::class, 'formOptions'])
        ->middleware('throttle:60,1')
        ->name('transaction-form.options');

    Route::get('/reports/data', [ReportController::class, 'data'])
        ->middleware('cache.api:15')
        ->name('reports.data');
    Route::get('/reports/mes', [ReportController::class, 'month'])
        ->name('reports.month');

    // Planilhas geradas no servidor (OpenSpout, em blocos).
    Route::middleware('throttle:10,1')->group(function () {
        Route::get('/reports/exportar/detalhado', [ExportController::class, 'detailed'])
            ->name('reports.export.detailed');
        Route::get('/transacoes/exportar/planilha', [ExportController::class, 'transactions'])
            ->name('transacoes.export.xlsx');
        Route::get('/faturas/exportar/pendentes', [ExportController::class, 'pendingInvoices'])
            ->name('faturas.export.pending');
    });

    Route::get('/fatura', [TransacaoController::class, 'index'])->name('fatura.index');

    Route::get('/cartoes', [CardController::class, 'accounts'])->name('accounts.index');
    // Endereço antigo, que pode estar nos favoritos de alguém.
    Route::permanentRedirect('/accounts', '/cartoes');
    Route::get('/categorias', [CategoryController::class, 'page'])->name('categorias.index');
    Route::get('/parcelamentos', [TransacaoController::class, 'installments'])->name('parcelamentos.index');
    Route::get('/transactions', [TransacaoController::class, 'transactionsList'])->name('transactions.index');
    Route::get('/contas', [BillController::class, 'page'])->name('contas.index');
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/projecao', [ProjecaoController::class, 'index'])->name('projecao.index');
    Route::get('/projecao/data', [ProjecaoController::class, 'data'])->name('projecao.data');
    Route::get('/bancos', [BankController::class, 'page'])->name('bancos.index');
    Route::get('/about', [SettingsController::class, 'about'])->name('about');
    Route::get('/settings', [SettingsController::class, 'index'])->name('settings');
    Route::patch('/settings/theme', [SettingsController::class, 'updateTheme'])->name('settings.theme');
    Route::delete('/settings/sessions', [SettingsController::class, 'endOtherSessions'])->name('settings.sessions.destroy');

    Route::get('/cards/list', [CardController::class, 'list'])
        ->middleware('cache.api:30')
        ->name('cards.list');
    Route::post('/cards/attach', [CardController::class, 'attachToUser'])->name('cards.attach');
    Route::patch('/cards/user/{cardUser}/due-day', [CardController::class, 'updateDueDay'])
        ->name('cards.update-due-day');
    Route::delete('/cards/{card}', [CardController::class, 'destroy'])->name('cards.destroy');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead'])
        ->name('notifications.mark-as-read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])
        ->name('notifications.mark-all-as-read');
    Route::delete('/notifications', [NotificationController::class, 'clearAll'])
        ->name('notifications.clear-all');
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount'])
        ->middleware('cache.api:10')
        ->name('notifications.unread-count');
});

// Vitrine interna do kit de componentes (resources/js/Components/ui).
// Existe só no ambiente local; em qualquer outro responde 404, logado ou não.
Route::get('/_ui', function () {
    abort_unless(app()->environment('local'), 404);

    if (! auth()->check()) {
        return redirect()->guest(route('login'));
    }

    return Inertia::render('Dev/UiKit');
})->name('dev.ui');

require __DIR__.'/transacoes.php';
require __DIR__.'/Income.php';
require __DIR__.'/Anexo.php';
require __DIR__.'/SavingsGoal.php';
require __DIR__.'/Bill.php';
require __DIR__.'/Budget.php';
require __DIR__.'/Bank.php';
require __DIR__.'/ResumoMensal.php';
require __DIR__.'/auth.php';
