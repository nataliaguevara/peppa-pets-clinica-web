<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\Sale;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless($request->user()->role === UserRole::Admin, 403);

        $today = now()->startOfDay();
        $monthStart = now()->startOfMonth();
        $sales = Sale::query()->where('created_at', '>=', $monthStart)->where('payment_status', 'paid')->whereNull('voided_at')->with('items')->latest()->get();
        $daily = collect(range(13, 0))->map(function (int $daysAgo) use ($today, $sales): array {
            $date = $today->copy()->subDays($daysAgo);
            $daySales = $sales->filter(fn (Sale $sale) => $sale->created_at->isSameDay($date));

            return [
                'date' => $date->format('Y-m-d'),
                'label' => $date->translatedFormat('D d'),
                'total' => round((float) $daySales->sum('total'), 2),
                'count' => $daySales->count(),
            ];
        })->values();

        return Inertia::render('reports/index', [
            'summary' => [
                'salesToday' => round((float) $sales->filter(fn (Sale $sale) => $sale->created_at->isSameDay($today))->sum('total'), 2),
                'salesMonth' => round((float) $sales->sum('total'), 2),
                'transactionsToday' => $sales->filter(fn (Sale $sale) => $sale->created_at->isSameDay($today))->count(),
                'lowStockCount' => Product::query()->where('active', true)->whereColumn('stock_quantity', '<=', 'minimum_stock')->count(),
            ],
            'dailySales' => $daily,
            'lowStock' => Product::query()->where('active', true)->whereColumn('stock_quantity', '<=', 'minimum_stock')->orderBy('stock_quantity')->limit(12)->get(['id', 'name', 'stock_quantity', 'minimum_stock']),
            'recentMovements' => InventoryMovement::query()->with('product:id,name')->latest()->limit(10)->get(['id', 'product_id', 'type', 'quantity', 'notes', 'created_at']),
        ]);
    }
}
