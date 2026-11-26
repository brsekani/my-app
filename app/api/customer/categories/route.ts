import { backendFetch } from "@/lib/backend-api";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        { message: "Category name is required." },
        { status: 422 },
      );
    }

    const backendResponse = await backendFetch("/customer/v1/categories", {
      method: "POST",
      authenticated: true,
      body: JSON.stringify({ name }),
    });

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Create category error:", error);

    return NextResponse.json(
      { message: "Failed to create category." },
      { status: 500 },
    );
  }
}

export async function GET(_request: NextRequest) {
  try {
    const backendResponse = await backendFetch("/customer/v1/categories", {
      method: "GET",
      authenticated: true,
    });

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Fetch categories error:", error);

    return NextResponse.json(
      { message: "Failed to fetch categories." },
      { status: 500 },
    );
  }
}
