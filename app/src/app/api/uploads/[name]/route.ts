import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth";
import { uploadsDir } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  if (!(await getApiUser())) return new Response("Non autorisé", { status: 401 });
  const { name } = await params;
  const safe = path.basename(name);
  const file = path.join(uploadsDir, safe);
  if (!fs.existsSync(file)) return new Response("Introuvable", { status: 404 });
  const extension = path.extname(safe).toLowerCase();
  const type =
    extension === ".png" ? "image/png" : extension === ".webp" ? "image/webp" : "image/jpeg";
  return new NextResponse(fs.readFileSync(file), {
    headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" },
  });
}
