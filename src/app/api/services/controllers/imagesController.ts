import { NextResponse } from "next/server";
import { ServiceImageRepository } from "../repositories/serviceImage.repository";
import { uploadToDigitalOceanSpaces } from "@/lib/storage/doSpaces";
import mongoose from "mongoose";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function matchesImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === "image/gif") {
    return buf.subarray(0, 4).toString("ascii") === "GIF8";
  }
  if (mimeType === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function handleUploadImage(req: Request): Promise<NextResponse> {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const serviceId = formData.get("serviceId") as string | null;
    const type = (formData.get("type") as string | null) || "service";
    const isPrivate = formData.get("isPrivate") === "true";
    const clientId = formData.get("clientId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const mimeType = (file.type || "").toLowerCase().trim();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP, AVIF, and GIF images are allowed." },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image size must be between 1 byte and 10 MB." },
        { status: 400 },
      );
    }

    // Convert file content to Buffer and verify file signature
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);
    if (fileBuffer.length > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Image exceeds 10 MB limit." }, { status: 400 });
    }
    if (!matchesImageMagicBytes(fileBuffer, mimeType)) {
      return NextResponse.json(
        { error: "Uploaded file contents do not match the declared image format." },
        { status: 400 },
      );
    }

    // Upload to DigitalOcean Spaces
    const { url, key } = await uploadToDigitalOceanSpaces(
      fileBuffer,
      file.name,
      mimeType,
      type === "profile" ? "profiles" : "services"
    );

    // Profile photo early-exit (returns URL directly)
    if (type === "profile") {
      return NextResponse.json({ url }, { status: 201 });
    }

    if (!serviceId || !mongoose.Types.ObjectId.isValid(serviceId)) {
      return NextResponse.json({ error: "A valid Service ID is required." }, { status: 400 });
    }

    // Save to database
    const serviceImage = await ServiceImageRepository.createImage({
      serviceId,
      clientId: clientId || undefined,
      ipfsHash: key, // Stores object key
      url,
      type: type as "service" | "pre" | "post",
      isPrivate,
      filename: file.name,
      mimeType,
      size: fileBuffer.length,
    });

    return NextResponse.json({ serviceImage }, { status: 201 });
  } catch (err: any) {
    console.error("[ImagesController Upload Error]:", err.message);
    return NextResponse.json(
      { error: err.message || "Failed to upload image." },
      { status: 500 }
    );
  }
}

export async function handleDeleteImage(req: Request): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "A valid Image ID is required." }, { status: 400 });
    }

    const deletedImage = await ServiceImageRepository.deleteImage(id);
    return NextResponse.json({
      deletedImage,
      message: "Image unpinned and deleted successfully.",
    });
  } catch (err: any) {
    console.error("[ImagesController Delete Error]:", err.message);
    const status = err.message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: err.message || "Failed to delete image." }, { status });
  }
}
