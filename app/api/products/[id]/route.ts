import { NextRequest, NextResponse } from "next/server";
import { writeFile, unlink } from "fs/promises";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import {
  readProducts,
  writeProducts,
  ensureUploadDir,
  getUploadDir,
} from "@/lib/products-store";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  extFromMime,
} from "@/lib/product-image";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, context: Ctx) {
  try {
    const { id: idParam } = await context.params;
    const id = Number(idParam);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const products = readProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const data = await req.formData();
    const name = (data.get("name") as string | null)?.trim() ?? "";
    const file = data.get("file") as File | null;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const current = products[idx];
    let imageFilename = current.imageFilename;

    if (file && file.size > 0) {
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
      const newName = `${randomUUID()}${extFromMime(file.type)}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(getUploadDir(), newName), buffer);

      const oldPath = path.join(getUploadDir(), current.imageFilename);
      if (fs.existsSync(oldPath)) {
        await unlink(oldPath);
      }
      imageFilename = newName;
    }

    products[idx] = { id: current.id, name, imageFilename };
    writeProducts(products);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: Ctx) {
  try {
    const { id: idParam } = await context.params;
    const id = Number(idParam);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const products = readProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const [removed] = products.splice(idx, 1);
    writeProducts(products);

    const filePath = path.join(getUploadDir(), removed.imageFilename);
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
