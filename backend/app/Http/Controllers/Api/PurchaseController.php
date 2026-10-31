<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PurchaseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 10);
        $perPage = max(1, min($perPage, 100));

        $purchases = Purchase::query()
            ->with(['supplier', 'items'])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->input('search');

                $query->where(function ($subQuery) use ($search) {
                    $subQuery->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('supplier', function ($supplierQuery) use ($search) {
                            $supplierQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('id')
            ->paginate($perPage);

        return response()->json($purchases);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'supplier_id' => [
                'required',
                'integer',
                'exists:suppliers,id',
            ],
            'purchase_date' => [
                'nullable',
                'date',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
            'items.*.price' => [
                'required',
                'numeric',
                'min:0',
            ],
            'notes' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ]);

        $purchase = DB::transaction(function () use ($validated) {
            $supplier = Supplier::query()
                ->whereKey($validated['supplier_id'])
                ->lockForUpdate()
                ->first();

            if (! $supplier || ! $supplier->is_active) {
                throw ValidationException::withMessages([
                    'supplier_id' => [
                        'Supplier tidak ditemukan atau sedang tidak aktif.',
                    ],
                ]);
            }

            $items = collect($validated['items'])
                ->sortBy('product_id')
                ->values();

            $products = Product::query()
                ->whereIn('id', $items->pluck('product_id')->all())
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $preparedItems = [];
            $totalAmount = 0;

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                if (! $product) {
                    throw ValidationException::withMessages([
                        'items' => [
                            'Produk tidak ditemukan.',
                        ],
                    ]);
                }

                if (! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => [
                            "Produk {$product->name} sedang tidak aktif.",
                        ],
                    ]);
                }

                $quantity = (int) $item['quantity'];
                $price = round((float) $item['price'], 2);
                $subtotal = round($price * $quantity, 2);

                $preparedItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'price' => $price,
                    'subtotal' => $subtotal,
                ];

                $totalAmount = round($totalAmount + $subtotal, 2);
            }

            $purchase = Purchase::create([
                'invoice_number' => $this->generateInvoiceNumber(),
                'supplier_id' => $supplier->id,
                'purchase_date' => $validated['purchase_date'] ?? now(),
                'total_amount' => $totalAmount,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($preparedItems as $item) {
                $product = $item['product'];
                $quantity = $item['quantity'];

                $stockBefore = (int) $product->stock;
                $stockAfter = $stockBefore + $quantity;

                $product->stock = $stockAfter;
                $product->purchase_price = $item['price'];
                $product->save();

                $purchase->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_code' => $product->code,
                    'quantity' => $quantity,
                    'price' => $item['price'],
                    'subtotal' => $item['subtotal'],
                ]);

                StockMovement::create([
                    'product_id' => $product->id,
                    'supplier_id' => $supplier->id,
                    'movement_type' => 'in',
                    'quantity' => $quantity,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'reason' => 'Pembelian ' . $purchase->invoice_number,
                    'notes' => 'Penambahan stok otomatis dari transaksi pembelian.',
                ]);
            }

            return $purchase->load(['supplier', 'items']);
        }, 3);

        return response()->json([
            'message' => 'Transaksi pembelian berhasil disimpan.',
            'data' => $purchase,
        ], 201);
    }

    private function generateInvoiceNumber(): string
    {
        do {
            $invoiceNumber = 'PUR-'
                . now()->format('YmdHis')
                . '-'
                . strtoupper(bin2hex(random_bytes(3)));
        } while (
            Purchase::where('invoice_number', $invoiceNumber)->exists()
        );

        return $invoiceNumber;
    }
}