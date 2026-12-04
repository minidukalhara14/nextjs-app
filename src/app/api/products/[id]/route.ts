import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { verifyAuthToken } from "@/lib/jwt";

// GET: http://localhost:3000/api/products/[id]
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;

    // පළමුව productId එකෙන් සොයනවා; නැත්නම් valid MongoDB ObjectId (_id) එකක්ද බලනවා
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ productId: id }, { _id: id }] }
      : { productId: id };

    const product = await Product.findOne(query);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product Not Found",
        },
        { status: 404 }
      );
    }

    // Available නම් ඕනෑම කෙනෙකුට return කරනවා
    if (product.isAvailable) {
      return NextResponse.json(
        {
          success: true,
          data: product,
        },
        { status: 200 }
      );
    }

    // isAvailable: false නම් Admin කෙනෙක්ද කියලා token එකෙන් check කරනවා
    let isAdminUser = false;
    const authHeader = req.headers.get("authorization");

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = verifyAuthToken(token);
      if (decoded && decoded.isAdmin) {
        isAdminUser = true;
      }
    }

    if (isAdminUser) {
      return NextResponse.json(
        {
          success: true,
          data: product,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Access Denied. Admins Only.",
      },
      { status: 403 }
    );
  } catch (error) {
    console.log(error);
    const message =
      error instanceof Error ? error.message : "Error while fetching product";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}