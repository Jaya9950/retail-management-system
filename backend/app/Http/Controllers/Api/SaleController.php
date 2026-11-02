<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Sale;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Throwable;

class SaleController extends Controller
{
    /**
     * Menampilkan riwayat transaksi penjualan.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 10);
        $perPage = max(1, min($perPage, 100));

        $sales = Sale::query()
            ->with('items')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->input('search');

                $query->where('invoice_number', 'like', "%{$search}%");
            })
            ->latest('id')
            ->paginate($perPage);

        return response()->json($sales);
    }

    /**
     * Menyimpan transaksi penjualan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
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
            'paid_amount' => [
                'required',
                'numeric',
                'min:0',
            ],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $sale = DB::transaction(function () use ($validated) {
            $items = collect($validated['items'])
                ->sortBy('product_id')
                ->values();

            $products = Product::query()
                ->whereIn(
                    'id',
                    $items->pluck('product_id')->all()
                )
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
                $stockBefore = (int) $product->stock;

                if ($stockBefore < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => [
                            "Stok {$product->name} tidak mencukupi. "
                            . "Stok tersedia: {$stockBefore}.",
                        ],
                    ]);
                }

                $price = (float) $product->selling_price;
                $subtotal = round($price * $quantity, 2);

               $preparedItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'price' => $price,
                    'cost_price' => (float) $product->purchase_price,
                    'subtotal' => $subtotal,
                ];

                $totalAmount = round(
                    $totalAmount + $subtotal,
                    2
                );
            }

            $paidAmount = round(
                (float) $validated['paid_amount'],
                2
            );

            if ($paidAmount < $totalAmount) {
                throw ValidationException::withMessages([
                    'paid_amount' => [
                        'Pembayaran kurang dari total belanja.',
                    ],
                ]);
            }

            $sale = Sale::create([
                'invoice_number' => $this->generateInvoiceNumber(),
                'sale_date' => now(),
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'change_amount' => round(
                    $paidAmount - $totalAmount,
                    2
                ),
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($preparedItems as $item) {
                $product = $item['product'];
                $quantity = $item['quantity'];
                $stockBefore = (int) $product->stock;
                $stockAfter = $stockBefore - $quantity;

                $product->stock = $stockAfter;
                $product->save();

                $sale->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_code' => $product->code,
                    'quantity' => $quantity,
                    'price' => $item['price'],
                    'cost_price' => $item['cost_price'],
                    'subtotal' => $item['subtotal'],
                ]);

                // Catat perubahan stok agar riwayat stok tetap konsisten.
                    StockMovement::create([
                        'product_id' => $product->id,
                        'supplier_id' => null,
                        'movement_type' => 'out',
                        'quantity' => $quantity,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'reason' => 'Penjualan ' . $sale->invoice_number,
                        'notes' => 'Pengurangan stok otomatis dari transaksi kasir.',
                    ]);
            }

            return $sale->load('items');
        }, 3);

        return response()->json([
            'message' => 'Transaksi penjualan berhasil disimpan.',
            'data' => $sale,
        ], 201);
    }

    /**
     * Membuat nomor invoice unik.
     */
    private function generateInvoiceNumber(): string
    {
        do {
            $invoiceNumber = 'INV-'
                . now()->format('YmdHis')
                . '-'
                . strtoupper(bin2hex(random_bytes(3)));
        } while (
            Sale::where('invoice_number', $invoiceNumber)->exists()
        );

        return $invoiceNumber;
    }
}