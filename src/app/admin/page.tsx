"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

interface ProductItem {
  _id: string;
  productId: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  isAvailable: boolean;
}

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const res = await axios.get("/api/products");
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.products || [];
        setProducts(list);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const totalProducts = products.length;
  const availableProducts = products.filter((p) => p.isAvailable).length;
  const lowStockProducts = products.filter((p) => p.stock <= 5).length;

  return (
    <div className="p-6 flex flex-col gap-6 text-secondary">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border-subtle rounded-2xl p-5 bg-surface shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-sm text-text-muted mt-1">
            Monitor your store performance, products, and customer activity
          </p>
        </div>

        <Link
          href="/admin/products/add"
          className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-surface font-medium text-sm transition-colors shadow-sm text-center"
        >
          + Add New Product
        </Link>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border-subtle bg-primary/50">
          <p className="text-sm text-text-muted font-medium">Total Products</p>
          <p className="text-3xl font-bold mt-2">
            {isLoading ? "..." : totalProducts}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-border-subtle bg-primary/50">
          <p className="text-sm text-text-muted font-medium">Active Listings</p>
          <p className="text-3xl font-bold mt-2 text-success">
            {isLoading ? "..." : availableProducts}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-border-subtle bg-primary/50">
          <p className="text-sm text-text-muted font-medium">Low Stock (≤ 5)</p>
          <p className="text-3xl font-bold mt-2 text-warning">
            {isLoading ? "..." : lowStockProducts}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-border-subtle bg-primary/50">
          <p className="text-sm text-text-muted font-medium">Total Orders</p>
          <p className="text-3xl font-bold mt-2">0</p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/orders"
          className="p-5 rounded-2xl border border-border-subtle hover:border-accent transition-all bg-surface shadow-sm flex items-center justify-between"
        >
          <div>
            <h2 className="text-lg font-semibold">Manage Orders</h2>
            <p className="text-sm text-text-muted mt-1">
              View, track, and update customer order statuses
            </p>
          </div>
          <span className="text-accent font-semibold text-lg">→</span>
        </Link>

        <Link
          href="/admin/products"
          className="p-5 rounded-2xl border border-border-subtle hover:border-accent transition-all bg-surface shadow-sm flex items-center justify-between"
        >
          <div>
            <h2 className="text-lg font-semibold">Manage Products</h2>
            <p className="text-sm text-text-muted mt-1">
              Edit pricing, stock levels, and product availability
            </p>
          </div>
          <span className="text-accent font-semibold text-lg">→</span>
        </Link>

        <Link
          href="/admin/users"
          className="p-5 rounded-2xl border border-border-subtle hover:border-accent transition-all bg-surface shadow-sm flex items-center justify-between"
        >
          <div>
            <h2 className="text-lg font-semibold">Manage Users</h2>
            <p className="text-sm text-text-muted mt-1">
              Inspect registered customers and admin roles
            </p>
          </div>
          <span className="text-accent font-semibold text-lg">→</span>
        </Link>

        <Link
          href="/admin/reviews"
          className="p-5 rounded-2xl border border-border-subtle hover:border-accent transition-all bg-surface shadow-sm flex items-center justify-between"
        >
          <div>
            <h2 className="text-lg font-semibold">Customer Reviews</h2>
            <p className="text-sm text-text-muted mt-1">
              Moderate and respond to product feedback
            </p>
          </div>
          <span className="text-accent font-semibold text-lg">→</span>
        </Link>
      </div>

      {/* Recent Products Preview */}
      <div className="border border-border-subtle rounded-2xl p-5 bg-surface shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Products</h2>
          <Link
            href="/admin/products"
            className="text-sm font-medium text-accent hover:underline"
          >
            View All
          </Link>
        </div>

        {isLoading ? (
          <div className="py-10 flex justify-center">
            <div className="w-8 h-8 border-4 border-border-subtle border-t-accent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <p className="text-sm text-text-muted py-6 text-center">
            No products found yet. Click &ldquo;+ Add New Product&rdquo; to create one.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="py-3 px-2 font-medium">ID</th>
                  <th className="py-3 px-2 font-medium">Name</th>
                  <th className="py-3 px-2 font-medium">Category</th>
                  <th className="py-3 px-2 font-medium">Price</th>
                  <th className="py-3 px-2 font-medium">Stock</th>
                  <th className="py-3 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 5).map((product) => (
                  <tr
                    key={product._id || product.productId}
                    className="border-b border-border-subtle/60 hover:bg-primary/40 transition-colors"
                  >
                    <td className="py-3 px-2 font-mono text-xs">
                      {product.productId}
                    </td>
                    <td className="py-3 px-2 font-medium">{product.name}</td>
                    <td className="py-3 px-2 text-text-muted">
                      {product.category || "-"}
                    </td>
                    <td className="py-3 px-2 font-medium">
                      Rs. {Number(product.price).toLocaleString()}
                    </td>
                    <td className="py-3 px-2">{product.stock}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          product.isAvailable
                            ? "bg-success/15 text-success"
                            : "bg-danger/15 text-danger"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}