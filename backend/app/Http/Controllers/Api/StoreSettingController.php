<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StoreSettingController extends Controller
{
    public function show()
    {
        $setting = StoreSetting::first();

        if (!$setting) {
            $setting = StoreSetting::create([
                'store_name' => 'Nama Toko',
            ]);
        }

        return response()->json($setting);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:2000'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $setting = StoreSetting::first();

        if (!$setting) {
            $setting = new StoreSetting();
        }

        unset($validated['logo']);

        if ($request->hasFile('logo')) {
            $oldLogo = $setting->logo;

            $logoPath = $request->file('logo')
                ->store('store-logos', 'public');

            $validated['logo'] = $logoPath;

            if ($oldLogo) {
                Storage::disk('public')->delete($oldLogo);
            }
        }

        $setting->fill($validated);
        $setting->save();

        return response()->json([
            'message' => 'Informasi toko berhasil diperbarui.',
            'data' => $setting->fresh(),
        ]);
    }

}