import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { uploadImageToS3 } from "@/lib/s3";

export async function POST(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar wajib dipilih." },
        { status: 400 }
      );
    }

    const result = await uploadImageToS3(file);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal mengunggah gambar ke S3.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
