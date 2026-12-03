import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { verifyAuthToken } from "@/lib/jwt";
import { authenticateRequest, requireAdmin } from "@/lib/auth";

// GET: http://localhost:3000/api/products
// Admin token එකක් එක්ක ආවොත් all products, නැත්නම් isAvailable: true products විතරයි
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    let isAdminUser = false;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = verifyAuthToken(token);
      if (decoded && decoded.isAdmin) {
        isAdminUser = true;
      }
    }

    const filter = isAdminUser ? {} : { isAvailable: true };
    const products = await Product.find(filter);

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        data: products,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch products";

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// POST: http://localhost:3000/api/products (Admin Only)
export async function POST(req: NextRequest) {
  try {
    // 1. Authentication check (Valid JWT token තියෙනවද?)
    const auth = authenticateRequest(req);
    if ("error" in auth) {
      return auth.error;
    }

    // 2. Authorization check (Admin කෙනෙක්ද?)
    const adminError = requireAdmin(auth.user);
    if (adminError) {
      return adminError;
    }

    await connectDB();
    const body = await req.json();

    if (
      !body.productId ||
      !body.name ||
      body.price === undefined ||
      body.labelledPrice === undefined ||
      !body.category
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "productId, name, price, labelledPrice, and category are required",
        },
        { status: 400 }
      );
    }

    const existingProduct = await Product.findOne({
      productId: body.productId,
    });
    if (existingProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product with this productId already exists",
        },
        { status: 409 }
      );
    }

    const createdProduct = await Product.create({
      productId: body.productId,
      name: body.name,
      altName: Array.isArray(body.altName) ? body.altName : [],
      price: body.price,
      labelledPrice: body.labelledPrice,
      description: body.description || "No description provided",
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/default-Product-01.png", "/images/default-Product-02.png"],
      brand: body.brand || "Generic",
      model: body.model || "Standard Model",
      category: body.category,
      isAvailable:
        typeof body.isAvailable === "boolean" ? body.isAvailable : true,
      stock: typeof body.stock === "number" ? body.stock : 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        data: createdProduct,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create product";

    return NextResponse.json(
      { success: false, message },
      { status: 400 }
    );
  }
}