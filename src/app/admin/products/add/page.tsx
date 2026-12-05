"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/navigation";
import uploadMedia from "@/utils/mediaUpload";

interface ProductPayload {
  productId: string;
  name: string;
  altNames: string[];
  price: number;
  labelledPrice: number;
  description: string;
  images: string[];
  brand: string;
  model: string;
  category: string;
  isAvailable: boolean;
  stock: number;
}

export default function AdminAddProductPage() {
  const [productId, setProductId] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [altNames, setAltNames] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [labelledPrice, setLabelledPrice] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [images, setImages] = useState<File[]>([]);
  const [brand, setBrand] = useState<string>("");
  const [model, setModel] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [stock, setStock] = useState<string>("0");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const router = useRouter();

  async function handleSave() {
    try {
      setIsSaving(true);
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("You must be logged in to perform this action.");
        router.push("/login");
        return;
      }

      const mediaUploadPromises: Promise<string>[] = images.map((file) =>
        uploadMedia(file)
      );
      const urls = await Promise.all(mediaUploadPromises);

      const altNamesArray = altNames
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const productData: ProductPayload = {
        productId,
        name,
        altNames: altNamesArray,
        price: Number(price),
        labelledPrice: Number(labelledPrice),
        description,
        images: urls,
        brand,
        model,
        category,
        isAvailable,
        stock: Number(stock),
      };

      await axios.post("/api/products", productData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Product added successfully!");
      router.push("/admin/products");
    } catch (error: unknown) {
      setIsSaving(false);
      console.error("Error adding product:", error);

      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          "Failed to add product. Please try again.";
        toast.error(message);
      } else {
        toast.error("Failed to add product. Please try again.");
      }
    }
  }

  function handleClear() {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="font-medium text-secondary">
          Are you sure you want to clear the form?
        </p>

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 rounded-lg bg-surface-muted text-secondary hover:bg-border-subtle transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              setProductId("");
              setName("");
              setAltNames("");
              setPrice("");
              setLabelledPrice("");
              setDescription("");
              setImages([]);
              setBrand("");
              setModel("");
              setCategory("");
              setIsAvailable(true);
              setStock("0");

              toast.dismiss(t.id);
              toast.success("Form cleared!");
            }}
            className="px-3 py-1 rounded-lg bg-danger text-surface hover:opacity-90 transition-opacity cursor-pointer"
          >
            Yes, Clear
          </button>
        </div>
      </div>
    ));
  }

  const inputClass =
    "border border-border-subtle bg-primary/50 text-secondary rounded-xl px-3.5 py-2.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition";

  return (
    <div className="p-6 flex flex-col gap-6 text-secondary">
      {/* Top Action Header Card */}
      <div className="bg-surface border border-border-subtle rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>
          <p className="text-sm text-text-muted mt-1">
            Create a new product listing with pricing, stock, and media
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2.5 rounded-xl text-sm font-medium border border-border-subtle bg-primary text-secondary hover:bg-primary-hover transition-colors cursor-pointer"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-accent hover:bg-accent-hover text-surface disabled:opacity-60 transition-colors shadow-sm cursor-pointer"
          >
            {isSaving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </div>

      {/* Product Form Card */}
      <div className="bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Product ID
            </label>
            <input
              type="text"
              placeholder="e.g. PRD-001"
              className={inputClass}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Product Name
            </label>
            <input
              type="text"
              placeholder="Enter product name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="md:col-span-4">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Alternative Names (comma separated)
            </label>
            <input
              type="text"
              placeholder="e.g. Gaming Laptop, Ultrabook"
              className={inputClass}
              value={altNames}
              onChange={(e) => setAltNames(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Selling Price
            </label>
            <input
              type="number"
              placeholder="0.00"
              className={inputClass}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Labelled Price
            </label>
            <input
              type="number"
              placeholder="0.00"
              className={inputClass}
              value={labelledPrice}
              onChange={(e) => setLabelledPrice(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose Category</option>
              <option value="Laptop">Laptop</option>
              <option value="Mobile">Mobile</option>
              <option value="Headphones">Headphones</option>
              <option value="Camera">Camera</option>
              <option value="Others">Others</option>
              <option value="Graphic Card">Graphic Card</option>
              <option value="Processor">Processor</option>
              <option value="SSD">SSD</option>
              <option value="Monitor">Monitor</option>
              <option value="Printer">Printer</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Images
            </label>
            <input
              type="file"
              multiple
              className={`${inputClass} file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-accent-soft file:text-accent hover:file:bg-accent/20`}
              onChange={(e) =>
                setImages(e.target.files ? Array.from(e.target.files) : [])
              }
            />
            {images.length > 0 && (
              <p className="text-xs text-text-muted mt-1.5">
                {images.length} file(s) selected
              </p>
            )}
          </div>

          <div className="md:col-span-4">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Write detailed product specifications and notes..."
              className={inputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Brand
            </label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className={inputClass}
            >
              <option value="">Select Brand</option>
              <option value="Apple">Apple</option>
              <option value="Samsung">Samsung</option>
              <option value="Sony">Sony</option>
              <option value="Dell">Dell</option>
              <option value="HP">HP</option>
              <option value="Lenovo">Lenovo</option>
              <option value="Asus">Asus</option>
              <option value="Acer">Acer</option>
              <option value="Nvidia">Nvidia</option>
              <option value="AMD">AMD</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Model
            </label>
            <input
              type="text"
              placeholder="e.g. ProBook 450"
              className={inputClass}
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Stock
            </label>
            <input
              type="number"
              className={inputClass}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block mb-2 text-sm font-semibold text-secondary">
              Availability
            </label>
            <select
              value={String(isAvailable)}
              onChange={(e) => setIsAvailable(e.target.value === "true")}
              className={inputClass}
            >
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}