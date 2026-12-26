<?php

namespace App\Http\Controllers;

use App\Enums\InventoryMovementType;
use App\Enums\UserRole;
use App\Models\InventoryMovement;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $isAdmin = $request->user()->role === UserRole::Admin;

        return Inertia::render('products/index', [
            'products' => Product::query()
                ->when(! $isAdmin, fn ($query) => $query->where('active', true))
                ->orderBy('category')->orderBy('name')->get(),
            'canManage' => $isAdmin,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'sku' => ['nullable', 'string', 'max:80', Rule::unique('products', 'sku')],
            'category' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'stock_quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
            'minimum_stock' => ['required', 'integer', 'min:0', 'max:1000000'],
        ]);

        DB::transaction(function () use ($data, $request): void {
            $product = Product::create([...$data, 'active' => true]);

            if ($product->stock_quantity > 0) {
                InventoryMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => InventoryMovementType::Restock,
                    'quantity' => $product->stock_quantity,
                    'notes' => 'Stock inicial',
                ]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Producto agregado al catálogo.']);

        return to_route('products.index');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'sku' => ['nullable', 'string', 'max:80', Rule::unique('products', 'sku')->ignore($product->id)],
            'category' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'minimum_stock' => ['required', 'integer', 'min:0', 'max:1000000'],
            'active' => ['required', 'boolean'],
        ]);

        $product->update($data);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Producto actualizado.']);

        return to_route('products.index');
    }

    public function adjustStock(Request $request, Product $product): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);

        $data = $request->validate([
            'quantity_change' => ['required', 'integer', 'between:-1000000,1000000', 'not_in:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($data, $product, $request): void {
            $lockedProduct = Product::query()->lockForUpdate()->findOrFail($product->id);
            $newStock = $lockedProduct->stock_quantity + $data['quantity_change'];

            if ($newStock < 0) {
                abort(422, 'El ajuste no puede dejar el inventario en negativo.');
            }

            $lockedProduct->update(['stock_quantity' => $newStock]);
            InventoryMovement::create([
                'product_id' => $lockedProduct->id,
                'user_id' => $request->user()->id,
                'type' => $data['quantity_change'] > 0 ? InventoryMovementType::Restock : InventoryMovementType::Adjustment,
                'quantity' => $data['quantity_change'],
                'notes' => $data['notes'] ?? null,
            ]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Inventario actualizado.']);

        return to_route('products.index');
    }
}
