<?php

namespace App\Http\Controllers;

use App\Http\Requests\DeleteAccountRequest;
use App\Http\Requests\ProfileUpdateRequest;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;

class ProfileController extends Controller
{
    public function __construct(
        private NotificationService $notifications
    ) {
        $this->middleware('auth');
    }

    /** O perfil virou uma seção de Configurações; o endereço antigo continua valendo. */
    public function edit(): RedirectResponse
    {
        return $this->toProfileSection();
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse|JsonResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        $this->notifications->info($request->user(), 'Perfil atualizado', 'Suas informações de perfil foram atualizadas.');

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Perfil atualizado com sucesso!']);
        }

        return $this->toProfileSection();
    }

    public function destroy(DeleteAccountRequest $request): RedirectResponse
    {
        $user = $request->user();

        $user->tokens()->delete();

        Auth::logout();

        $this->notifications->warning($user, 'Conta excluída', 'Sua conta foi removida do Financialite.');

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }

    private function toProfileSection(): RedirectResponse
    {
        return Redirect::to(route('settings').'#perfil');
    }
}
