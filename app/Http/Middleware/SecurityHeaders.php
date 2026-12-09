<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    protected ?string $nonce = null;

    public function handle(Request $request, Closure $next): Response
    {
        $this->nonce = $this->generateNonce();

        view()->share('cspNonce', $this->nonce);
        Vite::useCspNonce($this->nonce);

        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');

        if (! $request->is('anexos/*/preview')) {
            $response->headers->set('X-Frame-Options', 'DENY');
        } else {
            $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        }

        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
        // same-origin-allow-popups, não same-origin: o login com Google abre um
        // popup que devolve a credencial para esta janela. Com same-origin o
        // navegador corta essa ligação e o popup fica em branco.
        $response->headers->set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
        $response->headers->set('Cross-Origin-Resource-Policy', 'same-origin');
        $response->headers->set('X-Permitted-Cross-Domain-Policies', 'none');
        $response->headers->set('X-DNS-Prefetch-Control', 'off');

        if ($this->cspEnabled()) {
            $this->applyContentSecurityPolicy($response, $request->is('anexos/*/preview'));
        }

        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        }

        return $response;
    }

    protected function cspEnabled(): bool
    {
        $enabled = config('security.csp.enabled');

        return $enabled === null ? app()->isProduction() : (bool) $enabled;
    }

    protected function applyContentSecurityPolicy(Response $response, bool $allowSelfFraming = false): void
    {
        $cspHeader = $this->buildCspHeader($allowSelfFraming);

        if (empty($cspHeader)) {
            return;
        }

        $headerName = config('security.csp.report_only', false)
            ? 'Content-Security-Policy-Report-Only'
            : 'Content-Security-Policy';

        $response->headers->set($headerName, $cspHeader);
    }

    protected function buildCspHeader(bool $allowSelfFraming = false): string
    {
        $directives = config('security.csp.directives', []);

        if (empty($directives)) {
            return $this->getDefaultCspHeader();
        }

        $parts = [];

        foreach ($directives as $directive => $values) {
            if (empty($values)) {
                continue;
            }

            if ($directive === 'frame-ancestors' && $allowSelfFraming) {
                $values = ["'self'"];
            }

            $values = array_map(function ($value) {
                if ($value === "'nonce'") {
                    return "'nonce-{$this->nonce}'";
                }

                return $value;
            }, $values);

            $parts[] = $directive.' '.implode(' ', $values);
        }

        $reportUri = config('security.csp.report_uri');
        if ($reportUri) {
            $parts[] = "report-uri {$reportUri}";
        }

        return implode('; ', $parts);
    }

    protected function getDefaultCspHeader(): string
    {
        return implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'nonce-{$this->nonce}'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
        ]);
    }

    protected function generateNonce(): string
    {
        return base64_encode(random_bytes(16));
    }

    public function getNonce(): ?string
    {
        return $this->nonce;
    }
}
