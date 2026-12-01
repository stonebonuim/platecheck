import { NextRequest, NextResponse } from "next/server";
import {
  parsePagination,
  validateCreateUser,
  ValidationError,
} from "@/lib/validation";
import { createUser, listUsers } from "@/services/user.service";

export const runtime = "nodejs"; // nodig voor better-sqlite3
export const dynamic = "force-dynamic";

function errorResponse(error: unknown) {
  if (error instanceof ValidationError) {
    return NextResponse.json(
      {
        statusCode: 400,
        error: "Bad Request",
        message: error.message,
        details: error.details,
        timestamp: new Date().toISOString(),
      },
      { status: 400 },
    );
  }

  console.error("Onverwachte fout in /api/v1/users:", error);

  return NextResponse.json(
    {
      statusCode: 500,
      error: "Internal Server Error",
      message:
        "Er is een onverwachte fout opgetreden op de server. Probeer het later opnieuw.",
      details: null,
      timestamp: new Date().toISOString(),
    },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  try {
    const { limit, offset } = parsePagination(request.nextUrl.searchParams);
    const users = await listUsers(limit, offset);
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Ongeldige JSON in request body.");
    }

    const data = validateCreateUser(body);
    const user = await createUser(data);

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
