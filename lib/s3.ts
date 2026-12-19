import crypto from "crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim() &&
      process.env.AWS_BUCKET_NAME?.trim()
  );
}

function getS3Client(): S3Client {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.trim() || undefined;
  const region = process.env.AWS_REGION?.trim() || "auto";
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim() || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim() || "";

  return new S3Client({
    region,
    endpoint,
    forcePathStyle: Boolean(endpoint),
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

function buildPublicObjectUrl(key: string): string {
  const customPublicBase = process.env.AWS_PUBLIC_URL?.trim();
  if (customPublicBase) {
    return `${customPublicBase.replace(/\/+$/, "")}/${key}`;
  }

  const bucket = process.env.AWS_BUCKET_NAME?.trim() || "";
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.trim();
  const region = process.env.AWS_REGION?.trim() || "us-east-1";

  if (endpoint) {
    const cleanEndpoint = endpoint.replace(/\/+$/, "");
    return `${cleanEndpoint}/${bucket}/${key}`;
  }

  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

export async function uploadImageToS3(file: File): Promise<{ url: string; key: string }> {
  if (!isS3Configured()) {
    throw new Error(
      "Konfigurasi S3 belum lengkap. Pastikan AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, dan AWS_BUCKET_NAME terisi di .env.local."
    );
  }

  const ext = ALLOWED_MIME_TYPES[file.type.toLowerCase()];
  if (!ext) {
    throw new Error("Format gambar tidak didukung. Gunakan JPG, PNG, WEBP, atau AVIF.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran file terlalu besar. Maksimal 10 MB.");
  }

  const bucket = process.env.AWS_BUCKET_NAME!.trim();
  const key = `cattle/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const body = Buffer.from(arrayBuffer);

  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: file.type,
    })
  );

  return {
    key,
    url: buildPublicObjectUrl(key),
  };
}
