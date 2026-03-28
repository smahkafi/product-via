import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import {
  readProducts,
  writeProducts,
  nextId,
  ensureUploadDir,
  getUploadDir,
} from "@/lib/products-store";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  extFromMime,
} from "@/lib/product-image";

export async function GET() {
  const products = readProducts();
  const body = products.map((p) => ({
    id: p.id,
    name: p.name,
    url: `/uploads/${p.imageFilename}`,
  }));
  return NextResponse.json(body);
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.formData();
    const name = (data.get("name") as string | null)?.trim() ?? "";
    const file = data.get("file") as File | null;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!file || file.size === 0) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "File is too large. Maximum 500KB allowed." },
        { status: 400 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Invalid image type" }, { status: 400 });
    }

    ensureUploadDir();
    const imageFilename = `${randomUUID()}${extFromMime(file.type)}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(getUploadDir(), imageFilename), buffer);

    const products = readProducts();
    products.push({
      id: nextId(products),
      name,
      imageFilename,
    });
    writeProducts(products);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
