<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class DomainController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Domain/Search');
    }
}
