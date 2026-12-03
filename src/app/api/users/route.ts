import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

// GET: http://localhost:3000/api/users
export async function GET() {
  try {
    await connectDB();

    // password field එක response එකෙන් hide කරලා users list එක ගන්නවා
    const users = await User.find().select("-password");

    return NextResponse.json(
      {
        success: true,
        count: users.length,
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch users";

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// POST: http://localhost:3000/api/users
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.email || !body.firstName || !body.lastName || !body.password) {
      return NextResponse.json(
        {
          success: false,
          message: "email, firstName, lastName, and password are required",
        },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "User with this email already exists" },
        { status: 409 }
      );
    }

    const createdUser = await User.create({
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      password: body.password,
      isAdmin: typeof body.isAdmin === "boolean" ? body.isAdmin : false,
      isblocked: typeof body.isblocked === "boolean" ? body.isblocked : false,
      isEmailVerified:
        typeof body.isEmailVerified === "boolean"
          ? body.isEmailVerified
          : false,
      image: body.image || "/images/defaultProfile.png",
    });

    // Response එකේදී password එක නොයවා safe object එකක් යවනවා
    const safeUser = createdUser.toObject();
    const { password: _password, ...userWithoutPassword } = safeUser;

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: userWithoutPassword,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create user";

    return NextResponse.json(
      { success: false, message },
      { status: 400 }
    );
  }
}