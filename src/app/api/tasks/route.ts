import { NextRequest, NextResponse } from "next/server";
import { Task, CreateTaskInput } from "@/types/task";

// Temporary in-memory data (Database එකක් සම්බන්ධ කරන තෙක්)
const tasks: Task[] = [
  { id: 1, title: "Learn Next.js App Router", completed: true },
  { id: 2, title: "Test API with Postman", completed: false },
];

// GET: http://localhost:3000/api/tasks
export async function GET() {
  return NextResponse.json(
    {
      success: true,
      count: tasks.length,
      data: tasks,
    },
    { status: 200 }
  );
}

// POST: http://localhost:3000/api/tasks
export async function POST(request: NextRequest) {
  try {
    const body: CreateTaskInput = await request.json();

    if (!body.title || body.title.trim() === "") {
      return NextResponse.json(
        { success: false, message: "Title is required" },
        { status: 400 }
      );
    }

    const newTask: Task = {
      id: tasks.length + 1,
      title: body.title.trim(),
      completed: false,
    };

    tasks.push(newTask);

    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully",
        data: newTask,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 }
    );
  }
}