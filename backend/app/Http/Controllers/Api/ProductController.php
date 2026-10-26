<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{

    public function index(Request $request)
        {
            $validated = $request->validate([
                'search' => ['nullable', 'string', 'max:100'],
                'category_id' => ['nullable', 'integer', 'min:1'],
                'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            ]);

            $perPage = (int) ($validated['per_page'] ?? 10);

            $products = Product::with('category')
                ->when(!empty($validated['search']), function ($query) use ($validated) {
                    $search = $validated['search'];

                    $query->where(function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%");
                    });
                })
                ->when(!empty($validated['category_id']), function ($query) use ($validated) {
                    $query->where('category_id', $validated['category_id']);
                })
                ->latest()
                ->paginate($perPage)
                ->withQueryString();

            return response()->json($products);
        }

    public function store(Request $request)
        {
            $validated = $request->validate([
                'category_id' => ['required', 'integer', 'exists:categories,id'],
                'code' => ['required', 'string', 'max:50', 'unique:products,code'],
                'name' => ['required', 'string', 'max:150'],
                'unit' => ['required', 'string', 'max:30'],
                'purchase_price' => ['required', 'numeric', 'min:0'],
                'selling_price' => ['required', 'numeric', 'min:0'],
                'stock' => ['sometimes', 'integer', 'min:0'],
                'minimum_stock' => ['sometimes', 'integer', 'min:0'],
                'description' => ['nullable', 'string'],
                'is_active' => ['sometimes', 'boolean'],
            ]);

            $product = Product::create($validated);

            return response()->json([
                'message' => 'Produk berhasil ditambahkan.',
                'data' => $product->load('category'),
            ], 201);
        }

        public function show(Product $product)
        {
            return response()->json(
                $product->load('category')
            );
        }

        public function update(Request $request, Product $product)
        {
            $validated = $request->validate([
                'category_id' => ['required', 'integer', 'exists:categories,id'],
                'code' => [
                    'required',
                    'string',
                    'max:50',
                    Rule::unique('products', 'code')->ignore($product->id),
                ],
                'name' => ['required', 'string', 'max:150'],
                'unit' => ['required', 'string', 'max:30'],
                'purchase_price' => ['required', 'numeric', 'min:0'],
                'selling_price' => ['required', 'numeric', 'min:0'],
                'stock' => ['sometimes', 'integer', 'min:0'],
                'minimum_stock' => ['sometimes', 'integer', 'min:0'],
                'description' => ['nullable', 'string'],
                'is_active' => ['sometimes', 'boolean'],
            ]);

            $product->update($validated);

            return response()->json([
                'message' => 'Produk berhasil diperbarui.',
                'data' => $product->load('category'),
            ]);
        }

    public function destroy(Product $product)
        {
            $product->delete();

            return response()->json([
                'message' => 'Produk berhasil dihapus.',
            ]);
        }
}