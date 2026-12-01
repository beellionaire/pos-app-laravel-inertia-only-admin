<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\StoreSettingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    return $request->user()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::resource('products', ProductController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('categories', CategoryController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('transaction', PosController::class);

    Route::get('/store-settings', [StoreSettingController::class, 'index'])
        ->name('store-settings.index');
    Route::post('/store-settings/profile', [StoreSettingController::class, 'updateProfile'])
        ->name('store-settings.profile.update');
    Route::post('/store-settings/operations', [StoreSettingController::class, 'updateOperations'])
        ->name('store-settings.operations.update');
    Route::post('/settings/currency', [StoreSettingController::class, 'updateCurrency'])
        ->name('settings.currency.update');

    Route::get('/transactions', [PosController::class, 'index'])->name('pos.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('/receipt/{sale}', [CheckoutController::class, 'receipt'])->name('receipt');

    Route::get('/sales', [SaleController::class, 'index'])->name('sales.index');
    Route::patch('/sales/{sale}/void', [SaleController::class, 'void'])->name('sales.void');

    Route::get('/store-settings/receipt-templates', [StoreSettingController::class, 'receiptTemplates'])
        ->name('store-settings.receipt-templates');
    Route::post('/store-settings/receipt-templates', [StoreSettingController::class, 'updateReceiptTemplate'])
        ->name('store-settings.receipt-templates.update');

    Route::post('/checkout/qris/{sale}/confirm', [CheckoutController::class, 'confirmQris'])
        ->name('checkout.qris.confirm');
    Route::post('/checkout/qris/{sale}/cancel', [CheckoutController::class, 'cancelQris'])
        ->name('checkout.qris.cancel');
});

require __DIR__.'/settings.php';