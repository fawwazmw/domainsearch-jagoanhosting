<?php

use App\Http\Controllers\Api\DomainConfigController;
use App\Http\Controllers\Api\DomainWhoisController;
use Illuminate\Support\Facades\Route;

// GET /api/domain/config
Route::get('/domain/config', [DomainConfigController::class, 'index']);
// POST /api/domain/whois
Route::post('/domain/whois', [DomainWhoisController::class, 'store']);
