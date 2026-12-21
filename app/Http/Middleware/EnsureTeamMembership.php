<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTeamMembership
{
    public function handle(Request $request, Closure $next): Response
    {
        $team = $request->route('team');

        if ($team && $request->user() && method_exists($request->user(), 'belongsToTeam')) {
            if (! $request->user()->belongsToTeam($team)) {
                abort(403);
            }
        }

        return $next($request);
    }
}