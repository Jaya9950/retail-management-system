<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StockMovementController extends Controller
{
    /**
     * Menampilkan riwayat pergerakan stok.
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'movement_type' => ['nullable', Rule::in(['in', 'out'])],
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = StockMovement::with(['product', 'supplier'])
            ->latest();

        if (!empty($validated['search'])) {
            $search = $validated['search'];

            $query->where(function ($q) use ($search) {
                $q->where('reason', 'like', "%{$search}%")
                    ->orWhereHas('product', function ($productQuery) use ($search) {
                        $productQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('code', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($validated['movement_type'])) {
            $query->where('movement_type', $validated['movement_type']);
        }

        if (!empty($validated['date_from'])) {
            $query->whereDate('created_at', '>=', $validated['date_from']);
        }

        if (!empty($validated['date_to'])) {
            $query->whereDate('created_at', '<=', $validated['date_to']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 10)
        );
    }

    /**
     * Mencatat stok masuk atau stok keluar.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => [
                'required',
                'integer',
                'exists:products,id',
            ],
            'supplier_id' => [
                'nullable',
                'integer',
                'exists:suppliers,id',
            ],
            'movement_type' => [
                'required',
                Rule::in(['in', 'out']),
            ],
            'quantity' => [
                'required',
                'integer',
                'min:1',
                'max:4294967295',
            ],
            'reason' => [
                'required',
                'string',
                'max:150',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        $movement = DB::transaction(function () use ($validated) {
            $product = Product::whereKey($validated['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $stockBefore = (int) $product->stock;
            $quantity = (int) $validated['quantity'];

            if (
                $validated['movement_type'] === 'out'
                && $quantity > $stockBefore
            ) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        "Stok tidak mencukupi. Stok tersedia: {$stockBefore}.",
                    ],
                ]);
            }

            $stockAfter = $validated['movement_type'] === 'in'
                ? $stockBefore + $quantity
                : $stockBefore - $quantity;

            $product->stock = $stockAfter;
            $product->save();

            return StockMovement::create([
                'product_id' => $product->id,
                'supplier_id' => $validated['supplier_id'] ?? null,
                'movement_type' => $validated['movement_type'],
                'quantity' => $quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'reason' => $validated['reason'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'message' => $validated['movement_type'] === 'in'
                ? 'Stok masuk berhasil dicatat.'
                : 'Stok keluar berhasil dicatat.',
            'data' => $movement->load(['product', 'supplier']),
        ], 201);
    }

     /**
     * Menampilkan ringkasan pergerakan stok untuk dashboard.
     */
    public function summary() {
        $summary = StockMovement::query()
            ->selectRaw("
                COALESCE(SUM(CASE WHEN movement_type = 'in' THEN quantity ELSE 0 END), 0) AS total_stock_in,
                COALESCE(SUM(CASE WHEN movement_type = 'out' THEN quantity ELSE 0 END), 0) AS total_stock_out,
                COUNT(*) AS total_transactions
            ")
            ->first();

        $recentMovements = StockMovement::with(['product', 'supplier'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'total_stock_in' => (int) $summary->total_stock_in,
            'total_stock_out' => (int) $summary->total_stock_out,
            'total_transactions' => (int) $summary->total_transactions,
            'recent_movements' => $recentMovements,
        ]);
    }
}