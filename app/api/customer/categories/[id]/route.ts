import { backendFetch } from "@/lib/backend-api";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!id || id.includes("/")) {
      return NextResponse.json(
        { message: "Invalid category ID." },
        { status: 400 },
      );
    }

    const backendResponse = await backendFetch(
      `/customer/v1/categories/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        authenticated: true,
      },
    );

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return NextResponse.json(
      { message: "Failed to delete category." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        { message: "Category name is required." },
        { status: 422 },
      );
    }

    if (name.length > 255) {
      return NextResponse.json(
        { message: "Category name must not exceed 255 characters." },
        { status: 422 },
      );
    }

    const backendResponse = await backendFetch(
      `/customer/v1/categories/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        authenticated: true,
        body: JSON.stringify({ name }),
      },
    );

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Update category error:", error);

    return NextResponse.json(
      { message: "Failed to update category." },
      { status: 500 },
    );
  }
}
