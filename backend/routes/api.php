<?php

use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\PurchaseController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StoreSettingController;
use App\Http\Controllers\Api\UserManagementController;

// Endpoint publik
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Endpoint lupa dan reset password
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Endpoint yang membutuhkan autentikasi
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'profile']);
    Route::post('/user/profile', [AuthController::class, 'updateProfile']);
    Route::delete('/user/profile-photo', [AuthController::class, 'deleteProfilePhoto']);
    Route::post('/user/change-password', [AuthController::class, 'changePassword']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::middleware('role:admin,kasir,pengelola_stok')->group(function () {
    Route::get('products', [ProductController::class, 'index']);});

    // Admin dan Pengelola Stok
    Route::middleware('role:admin,pengelola_stok')->group(function () {

        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('products', ProductController::class)->except(['index']);
        Route::apiResource('suppliers', SupplierController::class);

        Route::get('stock-movements', [StockMovementController::class, 'index']);
        Route::post('stock-movements', [StockMovementController::class, 'store']);
        Route::get('dashboard/stock-summary', [StockMovementController::class, 'summary']);

        Route::get('/purchases', [PurchaseController::class, 'index']);
        Route::post('/purchases', [PurchaseController::class, 'store']);
    });

    // Admin dan Kasir
    Route::middleware('role:admin,kasir')->group(function () {

        Route::get('/sales', [SaleController::class, 'index']);
        Route::post('/sales', [SaleController::class, 'store']);
    });

    // Khusus Admin
    Route::middleware('role:admin')->group(function () {

        Route::get('/users', [UserManagementController::class, 'index']);
        Route::post('/users', [UserManagementController::class, 'store']);
        Route::put('/users/{user}', [UserManagementController::class, 'update']);
        Route::patch('/users/{user}/status', [UserManagementController::class, 'updateStatus']);

        Route::get('/store-settings', [StoreSettingController::class, 'show']);
        Route::post('/store-settings', [StoreSettingController::class, 'update']);

        Route::get('/reports/summary', [ReportController::class, 'summary']);
        Route::get('/reports/sales', [ReportController::class, 'sales']);
        Route::get('/reports/purchases', [ReportController::class, 'purchases']);
    });
});