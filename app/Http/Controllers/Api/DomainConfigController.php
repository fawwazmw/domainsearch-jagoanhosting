<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class DomainConfigController extends Controller
{
    public function index(): JsonResponse
    {
        $path = storage_path('app/domain/config.json');

        if (!file_exists($path)) {
            return response()->json([
                'success' => false,
                'code' => 404,
                'message' => 'Config file not found',
            ], 404);
        }

        $content = json_decode(file_get_contents($path), true);

        return response()->json($content);
    }
}
