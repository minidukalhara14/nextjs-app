import mongoose, { Schema, Model, models } from "mongoose";

export interface IProduct {
  productId: string;
  name: string;
  altName?: string[];
  price: number;
  labelledPrice: number;
  description?: string;
  images: string[];
  brand?: string;
  model?: string;
  category: string;
  isAvailable: boolean;
  stock: number;
}

const productSchema = new Schema<IProduct>({
  productId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  altName: {
    type: [String],
    required: false,
    default: [],
  },
  price: {
    type: Number,
    required: true,
  },
  labelledPrice: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: false,
  },
  images: {
    type: [String],
    required: true,
    default: [
      "/images/default-Product-01.png",
      "/images/default-Product-02.png",
    ],
  },
  brand: {
    type: String,
    required: false,
  },
  model: {
    type: String,
    required: false,
  },
  category: {
    type: String,
    required: true,
  },
  isAvailable: {
    type: Boolean,
    required: true,
    default: true,
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
});

const Product: Model<IProduct> =
  models.Product || mongoose.model<IProduct>("Product", productSchema);
  
export default Product;