import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

// GET /api/products - Fetch all products
export async function GET() {
  try {
    await connectDB();

    const products = await Product.find().sort({ _id: -1 });

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        data: products,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch products";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// POST /api/products - Create a new product
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const newProduct = await Product.create({
      productId: body.productId,
      name: body.name,
      altName: body.altName,
      price: body.price,
      labelledPrice: body.labelledPrice,
      description: body.description,
      images: body.images,
      brand: body.brand,
      model: body.model,
      category: body.category,
      isAvailable: body.isAvailable,
      stock: body.stock,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        data: newProduct,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    // Duplicate unique field (e.g., productId)
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "Product with this productId already exists" },
        { status: 409 }
      );
    }

    // Mongoose schema validation error
    if (
      typeof error === "object" &&
      error !== null &&
      "name" in error &&
      (error as { name?: string }).name === "ValidationError"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            error instanceof Error ? error.message : "Validation failed",
        },
        { status: 400 }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}