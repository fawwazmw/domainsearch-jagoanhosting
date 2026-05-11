<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class DomainWhoisController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'domain' => ['required', 'string', 'max:255'],
        ]);

        $url = config('services.whois.url');
        $token = config('services.whois.token');

        if (!$url || !$token) {
            return response()->json([
                'success' => false,
                'message' => 'WHOIS service is not configured',
            ]);
        }

        $response = Http::acceptJson()
            ->withHeaders(['X-WHOIS-AUTH' => $token])
            ->timeout(15)
            ->post($url, ['domain' => $validated['domain']]);

        if (!$response->ok()) {
            return response()->json([
                'success' => false,
                'message' => 'WHOIS upstream request failed',
                'upstream_status' => $response->status(),
            ]);
        }

        return response()->json($response->json());
    }
}
