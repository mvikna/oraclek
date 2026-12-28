import { NextRequest, NextResponse } from "next/server";
import { isPublicDemo, logout } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await logout();
  const target = new URL(isPublicDemo() ? "/" : "/login", request.url);
  return NextResponse.redirect(target);
}
