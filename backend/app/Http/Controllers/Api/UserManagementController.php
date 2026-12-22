<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    public function index()
    {
        $users = User::query()
            ->select(
                'id',
                'name',
                'email',
                'role',
                'is_active',
                'created_at'
            )
            ->latest()
            ->get();

        return response()->json($users);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => [
                'required',
                Rule::in(['admin', 'kasir', 'pengelola_stok']),
            ],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $validated['role'],
            'is_active' => true,
        ]);

        return response()->json([
            'message' => 'Pengguna berhasil ditambahkan.',
            'user' => $user->only([
                'id',
                'name',
                'email',
                'role',
                'is_active',
                'created_at',
            ]),
        ], 201);
    }
        public function update(Request $request, User $user)
        {
            // Admin tidak boleh mengubah akun sendiri melalui fitur ini.
            if ($request->user()->id === $user->id) {
                return response()->json([
                    'message' => 'Anda tidak dapat mengubah akun sendiri melalui fitur ini.',
                ], 403);
            }

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'email' => [
                    'required',
                    'email',
                    'max:255',
                    Rule::unique('users', 'email')->ignore($user->id),
                ],
                'role' => [
                    'required',
                    Rule::in(['admin', 'kasir', 'pengelola_stok']),
                ],
            ]);

            $user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'role' => $validated['role'],
            ]);

            return response()->json([
                'message' => 'Data pengguna berhasil diperbarui.',
                'user' => $user->only([
                    'id',
                    'name',
                    'email',
                    'role',
                    'is_active',
                    'created_at',
                ]),
            ]);
        }

        public function updateStatus(Request $request, User $user)
        {
            // Admin tidak boleh menonaktifkan akun sendiri.
            if ($request->user()->id === $user->id) {
                return response()->json([
                    'message' => 'Anda tidak dapat mengubah status akun sendiri.',
                ], 403);
            }

            $validated = $request->validate([
                'is_active' => ['required', 'boolean'],
            ]);

            $user->update([
                'is_active' => $validated['is_active'],
            ]);

            // Cabut semua token jika akun dinonaktifkan.
            if (! $user->is_active) {
                $user->tokens()->delete();
            }

            return response()->json([
                'message' => $user->is_active
                    ? 'Akun pengguna berhasil diaktifkan.'
                    : 'Akun pengguna berhasil dinonaktifkan.',
                'user' => $user->only([
                    'id',
                    'name',
                    'email',
                    'role',
                    'is_active',
                    'created_at',
                ]),
            ]);
        }

}