import { NextResponse } from "next/server";
import { isUuid } from "@/lib/menu";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/server";

const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

type Params = { params: Promise<{ id: string }> };

/** Скриншот перевода по QR → приватный бакет payment-proofs, путь — в orders.payment_proof_url. */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  if (!rateLimit(`proof:${clientIp(request.headers)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  // Проверяем Blob, а не File: глобального File нет в Node 18 (File наследует Blob).
  if (!(file instanceof Blob)) return NextResponse.json({ ok: false, error: "no_file" }, { status: 400 });
  const ext = EXTENSIONS[file.type];
  if (!ext) return NextResponse.json({ ok: false, error: "bad_type" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ ok: false, error: "too_big" }, { status: 400 });

  const supabase = createServiceClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id, payment_method, status")
    .eq("id", id)
    .maybeSingle();
  if (!order || order.payment_method !== "qr" || order.status === "cancelled") {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const path = `${id}/${Date.now()}.${ext}`;
  const upload = await supabase.storage.from("payment-proofs").upload(path, file, { contentType: file.type });
  if (upload.error) {
    console.error(upload.error);
    return NextResponse.json({ ok: false, error: "upload_failed" }, { status: 500 });
  }
  const update = await supabase.from("orders").update({ payment_proof_url: path }).eq("id", id);
  if (update.error) {
    console.error(update.error);
    return NextResponse.json({ ok: false, error: "upload_failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
