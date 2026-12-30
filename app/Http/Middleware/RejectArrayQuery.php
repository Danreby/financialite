<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Nenhum filtro do app é uma lista. Recusar `?search[]=x` aqui evita que um array
 * chegue a consultas que esperam texto ou número e termine em erro 500.
 */
class RejectArrayQuery
{
    public function handle(Request $request, Closure $next): Response
    {
        foreach ($request->query() as $value) {
            abort_if(is_array($value), 422, 'Parâmetro inválido no endereço.');
        }

        return $next($request);
    }
}
