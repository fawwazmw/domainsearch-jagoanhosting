<?php

use App\Http\Controllers\DomainController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DomainController::class, 'index'])->name('domain.search');
Route::get('/domain', [DomainController::class, 'index'])->name('domain.index');
