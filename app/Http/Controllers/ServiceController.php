<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);

        return Inertia::render('services/index', ['services' => Service::query()->orderBy('name')->get()]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:services,name'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:10', 'max:600'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
        ]);
        Service::create([...$data, 'active' => true]);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Servicio agregado.']);

        return to_route('services.index');
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('services', 'name')->ignore($service->id)],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:10', 'max:600'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'active' => ['required', 'boolean'],
        ]);
        $service->update($data);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Servicio actualizado.']);

        return to_route('services.index');
    }
}
