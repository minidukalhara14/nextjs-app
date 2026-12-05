"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  RefreshCw,
  ImageOff,
} from "lucide-react";

export interface ProductItem {
  _id?: string;
  productId: string;
  name: string;
  altNames?: string[];
  price: number;
  labelledPrice?: number;
  description?: string;
  images?: string[];
  brand?: string;
  model?: string;
  category?: string;
  isAvailable?: boolean;
  stock?: number;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchProducts() {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get("/api/products", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.products || res.data?.data || [];

      setProducts(list);
    } catch (error: unknown) {
      console.error("Error fetching products:", error);
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Failed to load products."
        );
      } else {
        toast.error("Failed to load products.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function handleDelete(product: ProductItem) {
    const targetId = product._id || product.productId;

    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="font-medium text-secondary text-sm">
          Delete <span className="font-semibold">{product.name}</span>?
        </p>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 rounded-lg bg-surface-muted text-secondary text-xs font-medium hover:bg-border-subtle transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setDeletingId(targetId);
                const token = localStorage.getItem("token");

                await axios.delete(`/api/products/${targetId}`, {
                  headers: token
                    ? { Authorization: `Bearer ${token}` }
                    : undefined,
                });

                setProducts((prev) =>
                  prev.filter((item) => (item._id || item.productId) !== targetId)
                );
                toast.success("Product deleted successfully!");
              } catch (error: unknown) {
                console.error("Error deleting product:", error);
                if (axios.isAxiosError(error)) {
                  toast.error(
                    error.response?.data?.message ||
                      "Failed to delete product."
                  );
                } else {
                  toast.error("Failed to delete product.");
                }
              } finally {
                setDeletingId(null);
              }
            }}
            className="px-3 py-1 rounded-lg bg-danger text-surface text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    ));
  }

  const filteredProducts = products.filter((item) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name?.toLowerCase().includes(q) ||
      item.productId?.toLowerCase().includes(q) ||
      item.brand?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 flex flex-col gap-6 text-secondary">
      {/* Header Card */}
      <div className="bg-surface border border-border-subtle rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-text-muted mt-1">
            Manage store catalog, pricing, stock levels, and product listings
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchProducts}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-border-subtle bg-primary text-secondary hover:bg-primary-hover transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          <Link
            href="/admin/products/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-accent hover:bg-accent-hover text-surface transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Search & Table Card */}
      <div className="bg-surface border border-border-subtle rounded-2xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, ID, brand, category..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-subtle bg-primary/50 text-sm text-secondary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition"
            />
          </div>

          <div className="text-xs font-medium text-text-muted">
            Showing <span className="text-secondary font-semibold">{filteredProducts.length}</span> of{" "}
            <span className="text-secondary font-semibold">{products.length}</span> products
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-text-muted">
            <RefreshCw className="w-6 h-6 animate-spin text-accent" />
            <p className="text-sm">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-accent-soft text-accent flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-secondary">
                No products found
              </h3>
              <p className="text-sm text-text-muted mt-1">
                {searchTerm
                  ? "Try clearing or changing your search keyword."
                  : "Get started by adding your first product to the store."}
              </p>
            </div>
            {!searchTerm && (
              <Link
                href="/admin/products/add"
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-accent hover:bg-accent-hover text-surface transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-primary/40 text-xs uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4 font-semibold">Product</th>
                  <th className="py-3.5 px-4 font-semibold">ID</th>
                  <th className="py-3.5 px-4 font-semibold">Category & Brand</th>
                  <th className="py-3.5 px-4 font-semibold">Price</th>
                  <th className="py-3.5 px-4 font-semibold">Stock</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border-subtle text-sm">
                {filteredProducts.map((product) => {
                  const rowKey = product._id || product.productId;
                  const firstImage = product.images?.[0];
                  const isAvailable = product.isAvailable ?? true;

                  return (
                    <tr
                      key={rowKey}
                      className="hover:bg-primary/35 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {firstImage ? (
                            <img
                              src={firstImage}
                              alt={product.name}
                              className="w-11 h-11 rounded-xl object-cover border border-border-subtle shrink-0 bg-primary"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl border border-border-subtle bg-primary flex items-center justify-center text-text-muted shrink-0">
                              <ImageOff className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-secondary truncate max-w-[220px]">
                              {product.name}
                            </p>
                            {product.model && (
                              <p className="text-xs text-text-muted truncate max-w-[220px]">
                                {product.model}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs text-text-muted">
                        {product.productId}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-secondary">
                          {product.category || "—"}
                        </p>
                        <p className="text-xs text-text-muted">
                          {product.brand || "—"}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-secondary">
                          {Number(product.price).toLocaleString()}
                        </p>
                        {product.labelledPrice ? (
                          <p className="text-xs text-text-muted line-through">
                            {Number(product.labelledPrice).toLocaleString()}
                          </p>
                        ) : null}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-secondary">
                        {product.stock ?? 0}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            isAvailable
                              ? "bg-success/15 text-success"
                              : "bg-danger/15 text-danger"
                          }`}
                        >
                          {isAvailable ? "Available" : "Not Available"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/admin/products/edit/${rowKey}`)
                            }
                            title="Edit Product"
                            className="p-2 rounded-lg border border-border-subtle bg-primary text-secondary hover:bg-primary-hover transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === rowKey}
                            onClick={() => handleDelete(product)}
                            title="Delete Product"
                            className="p-2 rounded-lg border border-border-subtle bg-primary text-danger hover:bg-danger/10 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}