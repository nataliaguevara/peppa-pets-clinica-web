<?php

namespace Tests\Feature;

use App\Enums\InventoryMovementType;
use App\Enums\UserRole;
use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\Sale;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommerceFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_product_with_initial_stock_movement(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        $this->actingAs($admin)->post('/products', [
            'name' => 'Alimento para gato',
            'sku' => 'CAT-01',
            'price' => '12.50',
            'stock_quantity' => 8,
            'minimum_stock' => 2,
        ])->assertRedirect('/products');

        $product = Product::query()->where('sku', 'CAT-01')->firstOrFail();
        $this->assertSame(8, $product->stock_quantity);
        $this->assertDatabaseHas('inventory_movements', [
            'product_id' => $product->id,
            'user_id' => $admin->id,
            'type' => InventoryMovementType::Restock->value,
            'quantity' => 8,
        ]);
    }

    public function test_sale_reduces_stock_and_records_receipt_and_movement(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $product = Product::create([
            'name' => 'Arena sanitaria',
            'price' => '12.50',
            'stock_quantity' => 5,
            'minimum_stock' => 1,
            'active' => true,
        ]);

        $this->actingAs($staff)->post('/sales', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertRedirect('/sales');

        $product->refresh();
        $this->assertSame(3, $product->stock_quantity);
        $sale = Sale::query()->with('items')->firstOrFail();
        $this->assertSame('25.00', $sale->total);
        $this->assertSame('25.00', $sale->items->first()->line_total);
        $this->assertDatabaseHas('inventory_movements', [
            'product_id' => $product->id,
            'sale_id' => $sale->id,
            'type' => InventoryMovementType::Sale->value,
            'quantity' => -2,
        ]);
    }

    public function test_insufficient_stock_rolls_back_sale_and_inventory(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $product = Product::create([
            'name' => 'Collar',
            'price' => '20.00',
            'stock_quantity' => 1,
            'minimum_stock' => 1,
            'active' => true,
        ]);

        $this->actingAs($staff)->post('/sales', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertSessionHasErrors('items');

        $this->assertSame(1, $product->fresh()->stock_quantity);
        $this->assertSame(0, Sale::query()->count());
        $this->assertSame(0, InventoryMovement::query()->count());
    }

    public function test_clients_cannot_create_sales_or_manage_products(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);

        $this->actingAs($client)->get('/sales')->assertForbidden();
        $this->actingAs($client)->post('/products', [
            'name' => 'Producto no autorizado',
            'price' => '1.00',
            'stock_quantity' => 10,
            'minimum_stock' => 0,
        ])->assertForbidden();
    }

    public function test_admin_can_create_staff_accounts_and_clients_cannot(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        $this->actingAs($admin)->post('/team', [
            'name' => 'Dra. Veterinaria',
            'email' => 'veterinaria@example.com',
            'password' => 'temporary-password-123',
            'password_confirmation' => 'temporary-password-123',
        ])->assertRedirect('/team');

        $this->assertDatabaseHas('users', [
            'email' => 'veterinaria@example.com',
            'role' => UserRole::Staff->value,
        ]);

        $client = User::factory()->create(['role' => UserRole::Client]);
        $this->actingAs($client)->post('/team', [
            'name' => 'Otra cuenta',
            'email' => 'otra@example.com',
            'password' => 'temporary-password-123',
            'password_confirmation' => 'temporary-password-123',
        ])->assertForbidden();
    }

    public function test_admin_can_update_service_configuration_and_clients_cannot(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $service = Service::create([
            'name' => 'Consulta',
            'duration_minutes' => 30,
            'price' => '0.00',
            'active' => true,
        ]);

        $this->actingAs($admin)->patch("/services/{$service->id}", [
            'name' => 'Consulta general',
            'description' => 'Atención general.',
            'duration_minutes' => 40,
            'price' => '35.00',
            'active' => true,
        ])->assertRedirect('/services');

        $this->assertDatabaseHas('services', [
            'id' => $service->id,
            'name' => 'Consulta general',
            'duration_minutes' => 40,
            'price' => '35.00',
        ]);

        $client = User::factory()->create(['role' => UserRole::Client]);
        $this->actingAs($client)->patch("/services/{$service->id}", [
            'name' => 'Cambio no autorizado',
        ])->assertForbidden();
    }
}
