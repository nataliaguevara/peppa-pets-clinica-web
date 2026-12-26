<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class RoleAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware(['web', 'auth', 'role:admin'])
            ->get('/__role-protected', fn () => response('ok'));
    }

    public function test_clients_cannot_access_admin_routes(): void
    {
        $this->actingAs(User::factory()->create(['role' => UserRole::Client]))
            ->get('/__role-protected')
            ->assertForbidden();
    }

    public function test_administrators_can_access_admin_routes(): void
    {
        $this->actingAs(User::factory()->create(['role' => UserRole::Admin]))
            ->get('/__role-protected')
            ->assertOk();
    }
}
