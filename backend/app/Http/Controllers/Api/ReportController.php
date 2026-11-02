<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\Purchase;
use App\Models\SaleItem;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    /**
     * Menampilkan ringkasan laporan berdasarkan periode.
     */
    public function summary(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
        ]);

        $dateFrom = $validated['date_from'] ?? null;
        $dateTo = $validated['date_to'] ?? null;

        $salesQuery = Sale::query()
            ->when($dateFrom, fn ($query) =>
                $query->whereDate('sale_date', '>=', $dateFrom)
            )
            ->when($dateTo, fn ($query) =>
                $query->whereDate('sale_date', '<=', $dateTo)
            );

        $purchasesQuery = Purchase::query()
            ->when($dateFrom, fn ($query) =>
                $query->whereDate('purchase_date', '>=', $dateFrom)
            )
            ->when($dateTo, fn ($query) =>
                $query->whereDate('purchase_date', '<=', $dateTo)
            );

        $stockQuery = StockMovement::query()
            ->when($dateFrom, fn ($query) =>
                $query->whereDate('created_at', '>=', $dateFrom)
            )
            ->when($dateTo, fn ($query) =>
                $query->whereDate('created_at', '<=', $dateTo)
            );

        $salesTotal = (float) (clone $salesQuery)
            ->sum('total_amount');

        $purchasesTotal = (float) (clone $purchasesQuery)
            ->sum('total_amount');

        $totalTransactions = (clone $salesQuery)->count();

        $totalPurchaseTransactions = (clone $purchasesQuery)->count();

        $stockIn = (int) (clone $stockQuery)
            ->where('movement_type', 'in')
            ->sum('quantity');

        $stockOut = (int) (clone $stockQuery)
            ->where('movement_type', 'out')
            ->sum('quantity');

        $profitQuery = SaleItem::query()
            ->where('cost_price', '>', 0)
            ->whereHas('sale', function ($query) use ($dateFrom, $dateTo) {
                $query
                    ->when($dateFrom, fn ($q) =>
                        $q->whereDate('sale_date', '>=', $dateFrom)
                    )
                    ->when($dateTo, fn ($q) =>
                        $q->whereDate('sale_date', '<=', $dateTo)
                    );
            });

        $grossProfit = (float) (clone $profitQuery)
            ->selectRaw('SUM(subtotal - (cost_price * quantity)) as total')
            ->value('total');

        $validProfitItems = (clone $profitQuery)->count();

        $unavailableProfitItems = SaleItem::query()
            ->where('cost_price', '<=', 0)
            ->whereHas('sale', function ($query) use ($dateFrom, $dateTo) {
                $query
                    ->when($dateFrom, fn ($q) =>
                        $q->whereDate('sale_date', '>=', $dateFrom)
                    )
                    ->when($dateTo, fn ($q) =>
                        $q->whereDate('sale_date', '<=', $dateTo)
                    );
            })
            ->count();

        return response()->json([
            'period' => [
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'summary' => [
                'total_sales' => round($salesTotal, 2),
                'total_purchases' => round($purchasesTotal, 2),
                'gross_profit' => round($grossProfit, 2),
                'total_sales_transactions' => $totalTransactions,
                'total_purchase_transactions' => $totalPurchaseTransactions,
                'total_stock_in' => $stockIn,
                'total_stock_out' => $stockOut,
                'valid_profit_items' => $validProfitItems,
                'unavailable_profit_items' => $unavailableProfitItems,
            ],
        ]);
    }

    /**
     * Menampilkan detail laporan penjualan.
     */
    public function sales(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $dateFrom = $validated['date_from'] ?? null;
        $dateTo = $validated['date_to'] ?? null;
        $search = $validated['search'] ?? null;
        $perPage = $validated['per_page'] ?? 10;

        $sales = Sale::query()
            ->with('items')
            ->when($dateFrom, fn ($query) =>
                $query->whereDate('sale_date', '>=', $dateFrom)
            )
            ->when($dateTo, fn ($query) =>
                $query->whereDate('sale_date', '<=', $dateTo)
            )
            ->when($search, fn ($query) =>
                $query->where('invoice_number', 'like', "%{$search}%")
            )
            ->latest('sale_date')
            ->paginate($perPage);

        $sales->getCollection()->transform(function ($sale) {
            $validItems = $sale->items->filter(
                fn ($item) => (float) $item->cost_price > 0
            );

            $sale->gross_profit = round(
                $validItems->sum(
                    fn ($item) =>
                        (float) $item->subtotal
                        - ((float) $item->cost_price * (int) $item->quantity)
                ),
                2
            );

            $sale->valid_profit_items = $validItems->count();

            $sale->unavailable_profit_items = $sale->items->count()
                - $validItems->count();

            return $sale;
        });

        return response()->json($sales);
    }

    public function purchases(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = $validated['per_page'] ?? 10;

        $query = Purchase::query()
            ->with(['supplier', 'items'])
            ->when(
                $validated['date_from'] ?? null,
                fn ($q, $date) => $q->whereDate('purchase_date', '>=', $date)
            )
            ->when(
                $validated['date_to'] ?? null,
                fn ($q, $date) => $q->whereDate('purchase_date', '<=', $date)
            )
            ->when(
                $validated['search'] ?? null,
                function ($q, $search) {
                    $q->where(function ($subQuery) use ($search) {
                        $subQuery->where('invoice_number', 'like', "%{$search}%")
                            ->orWhereHas('supplier', function ($supplierQuery) use ($search) {
                                $supplierQuery->where('name', 'like', "%{$search}%");
                            });
                    });
                }
            )
            ->latest('purchase_date');

        $purchases = $query->paginate($perPage);

        return response()->json($purchases);
    }

}