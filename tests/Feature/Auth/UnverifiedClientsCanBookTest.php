<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UnverifiedClientsCanBookTest extends TestCase
{
    use RefreshDatabase;

    public function test_unverified_clients_can_access_the_appointment_flow(): void
    {
        $client = User::factory()->unverified()->create(['role' => UserRole::Client]);

        $this->actingAs($client)
            ->get('/appointments')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('appointments/index')
                ->where('canManage', false));
    }
}
