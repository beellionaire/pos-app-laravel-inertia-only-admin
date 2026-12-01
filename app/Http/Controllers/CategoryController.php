<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        // Pastikan path 'categories/index' sesuai dengan folder di resources/js/pages/
        return Inertia::render('categories/index', [
            'categories' => Category::withCount('products')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        Category::create($request->validated());

        return to_route('categories.index');
    }

    public function update(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        $category->update($request->validated());

        return to_route('categories.index');
    }

    public function destroy(Category $category): RedirectResponse
    {
        // Cegah penghapusan jika kategori masih dipakai oleh produk
        if ($category->products()->exists()) {
            return back()->withErrors([
                'category' => 'Category cannot be deleted because it still has associated products.',
            ]);
        }

        $category->delete();

        return to_route('categories.index');
    }
}