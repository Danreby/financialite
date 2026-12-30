<?php

use App\Http\Middleware\ActionRateLimiter;
use App\Http\Middleware\CacheApiResponse;
use App\Http\Middleware\DetectSuspiciousActivity;
use App\Http\Middleware\EnsureEmailIsVerified;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\LogSecurityEvents;
use App\Http\Middleware\RejectArrayQuery;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // DetectSuspiciousActivity only logs (block_requests is off by default).
        // Input is never rewritten: SQL injection is handled by query bindings
        // and XSS by output escaping.
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            SecurityHeaders::class,
            DetectSuspiciousActivity::class,
            LogSecurityEvents::class,
            RejectArrayQuery::class,
        ]);

        $middleware->api(append: [
            SecurityHeaders::class,
            DetectSuspiciousActivity::class,
            LogSecurityEvents::class,
            RejectArrayQuery::class,
        ]);

        $middleware->alias([
            'action.limit' => ActionRateLimiter::class,
            'verified' => EnsureEmailIsVerified::class,
            'cache.api' => CacheApiResponse::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Return JSON errors for all API requests so the mobile app can display them
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->expectsJson() && ! $request->is('api/*')) {
                return null;
            }

            // Let Laravel handle ValidationException natively (returns 422 with field errors)
            if ($e instanceof ValidationException) {
                return null;
            }

            // Let Laravel handle AuthenticationException natively (returns 401)
            if ($e instanceof AuthenticationException) {
                return null;
            }

            // Determine proper HTTP status code
            if ($e instanceof HttpExceptionInterface) {
                $status = $e->getStatusCode();
            } elseif (property_exists($e, 'status')) {
                $status = $e->status;
            } else {
                $status = 500;
            }

            $isDebug = config('app.debug', false);

            // For 5xx, never leak the real exception message/class unless
            // debug mode is on: it can expose internals (SQL, file paths,
            // stack details) to API clients.
            $body = [
                'message' => $status >= 500
                    ? 'Erro interno do servidor. Contate o suporte.'
                    : $e->getMessage(),
            ];

            if ($status < 500 || $isDebug) {
                $body['error'] = class_basename($e).': '.$e->getMessage();
            } else {
                $body['error'] = 'internal_server_error';
            }

            if ($isDebug) {
                $body['exception'] = get_class($e);
                $body['file'] = $e->getFile();
                $body['line'] = $e->getLine();
            }

            return response()->json($body, $status ?: 500);
        });
    })->create();
