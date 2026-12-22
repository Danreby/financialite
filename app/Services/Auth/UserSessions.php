<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Aparelhos em que a conta está aberta. No navegador, as sessões ficam na
 * tabela `sessions` (SESSION_DRIVER=database, como em produção); com outro
 * driver não há como listá-las. O aplicativo usa tokens do Sanctum.
 */
class UserSessions
{
    /** Pedaço do user agent → nome. A ordem importa: Edge e Opera também dizem "Chrome". */
    private const BROWSERS = ['Edg' => 'Edge', 'OPR/' => 'Opera', 'Firefox/' => 'Firefox', 'Chrome/' => 'Chrome', 'CriOS/' => 'Chrome', 'Safari/' => 'Safari'];

    private const SYSTEMS = ['Android' => 'Android', 'iPhone' => 'iPhone', 'iPad' => 'iPad', 'Windows' => 'Windows', 'Mac OS X' => 'Mac', 'Linux' => 'Linux'];

    /**
     * @return list<array{device: string, ip: string|null, last_active: string, current: bool}>
     */
    public function listFor(User $user, string $currentId): array
    {
        if (! $this->stored()) {
            return [];
        }

        $rows = DB::table('sessions')
            ->where('user_id', $user->id)
            ->where('last_activity', '>=', now()->subMinutes((int) config('session.lifetime'))->getTimestamp())
            ->orderByDesc('last_activity')
            ->get(['id', 'ip_address', 'user_agent', 'last_activity']);

        $sessions = [];
        foreach ($rows as $row) {
            $sessions[] = [
                'device' => $this->device((string) $row->user_agent),
                'ip' => $row->ip_address,
                'last_active' => Carbon::createFromTimestamp((int) $row->last_activity)->toIso8601String(),
                'current' => $row->id === $currentId,
            ];
        }

        return $sessions;
    }

    public function endOthers(User $user, Request $request): void
    {
        $guard = Auth::guard('web');
        $remembered = $request->cookies->has($guard->getRecallerName());

        // Trocar o token derruba o "Lembrar-me" dos outros aparelhos.
        $user->forceFill(['remember_token' => Str::random(60)])->save();
        if ($remembered) {
            // Este aparelho continua lembrado, com o token novo.
            $guard->login($user, true);
        }

        $user->tokens()->delete();

        if ($this->stored()) {
            DB::table('sessions')
                ->where('user_id', $user->id)
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }
    }

    private function stored(): bool
    {
        return config('session.driver') === 'database';
    }

    private function device(string $userAgent): string
    {
        $parts = array_filter([$this->match(self::BROWSERS, $userAgent), $this->match(self::SYSTEMS, $userAgent)]);

        return $parts === [] ? 'Aparelho desconhecido' : implode(' no ', $parts);
    }

    /** @param  array<string, string>  $names */
    private function match(array $names, string $userAgent): ?string
    {
        foreach ($names as $needle => $name) {
            if (str_contains($userAgent, $needle)) {
                return $name;
            }
        }

        return null;
    }
}
