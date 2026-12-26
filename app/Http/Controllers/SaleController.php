<?php

namespace App\Http\Controllers;

use App\Enums\InventoryMovementType;
use App\Enums\UserRole;
use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\Sale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SaleController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->hasRole(UserRole::Admin, UserRole::Staff), 403);

        return Inertia::render('sales/index', [
            'products' => Product::query()->where('active', true)->where('stock_quantity', '>', 0)->orderBy('name')->get(['id', 'name', 'price', 'stock_quantity']),
            'sales' => Sale::query()->with(['seller:id,name', 'items:id,sale_id,product_name,quantity,unit_price,line_total'])->latest()->limit(30)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate([
            'document_type' => ['required', Rule::in(['boleta', 'factura'])],
            'customer_name' => ['nullable', 'string', 'max:160', 'required_if:document_type,factura'],
            'customer_document_type' => ['nullable', 'string', Rule::in(['DNI', 'RUC', 'CE', 'otro']), 'required_if:document_type,factura'],
            'customer_document_number' => ['nullable', 'string', 'max:32', 'required_if:document_type,factura'],
            'payment_status' => ['required', Rule::in(['paid', 'pending'])],
            'payment_method' => ['nullable', 'string', Rule::in(['cash', 'card', 'transfer', 'yape_plin', 'other']), 'required_if:payment_status,paid'],
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.product_id' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')->where('active', true)],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $sale = DB::transaction(function () use ($data, $request): Sale {
            $sale = Sale::create([
                'user_id' => $request->user()->id,
                'document_type' => $data['document_type'],
                'customer_name' => $data['customer_name'] ?? null,
                'customer_document_type' => $data['customer_document_type'] ?? null,
                'customer_document_number' => $data['customer_document_number'] ?? null,
                'payment_method' => $data['payment_method'] ?? null,
                'payment_status' => $data['payment_status'],
                'total' => 0,
                'notes' => $data['notes'] ?? null,
            ]);
            $prefix = $data['document_type'] === 'factura' ? 'F001' : 'B001';
            $sale->update(['document_number' => sprintf('%s-%06d', $prefix, $sale->id)]);
            $totalCents = 0;

            foreach ($data['items'] as $item) {
                $product = Product::query()->lockForUpdate()->findOrFail($item['product_id']);
                $quantity = (int) $item['quantity'];

                if (! $product->active || $product->stock_quantity < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Stock insuficiente para {$product->name}.",
                    ]);
                }

                $unitPriceCents = (int) round((float) $product->price * 100);
                $lineTotalCents = $unitPriceCents * $quantity;
                $totalCents += $lineTotalCents;
                $product->decrement('stock_quantity', $quantity);

                $sale->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'quantity' => $quantity,
                    'unit_price' => self::formatMoney($unitPriceCents),
                    'line_total' => self::formatMoney($lineTotalCents),
                ]);

                InventoryMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'sale_id' => $sale->id,
                    'type' => InventoryMovementType::Sale,
                    'quantity' => -$quantity,
                ]);
            }

            $sale->update(['total' => self::formatMoney($totalCents)]);

            return $sale;
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Venta registrada e inventario actualizado.']);

        return to_route('sales.index');
    }

    public function void(Request $request, Sale $sale): RedirectResponse
    {
        abort_unless($request->user()->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate(['reason' => ['required', 'string', 'max:500']]);

        DB::transaction(function () use ($sale, $request, $data): void {
            $lockedSale = Sale::query()->lockForUpdate()->findOrFail($sale->id);

            if ($lockedSale->voided_at !== null) {
                throw ValidationException::withMessages(['sale' => 'Esta venta ya fue anulada.']);
            }

            foreach ($lockedSale->items as $item) {
                $product = Product::query()->lockForUpdate()->findOrFail($item->product_id);
                $product->increment('stock_quantity', $item->quantity);

                InventoryMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'sale_id' => $lockedSale->id,
                    'type' => InventoryMovementType::Adjustment,
                    'quantity' => $item->quantity,
                    'notes' => 'Reversa por anulación de '.$lockedSale->document_number,
                ]);
            }

            $lockedSale->update(['voided_at' => now(), 'void_reason' => $data['reason']]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Venta anulada y stock devuelto al inventario.']);

        return to_route('sales.index');
    }

    private static function formatMoney(int $cents): string
    {
        return intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);
    }
}
