"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Phone, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartUi } from "@/lib/cart/ui-store";
import { repeatOrder, uploadPaymentProof } from "@/lib/orders/client";
import { siteConfig } from "@/lib/site-config";
import { toTelHref } from "@/lib/utils";
import { t } from "@/content";

export function OrderActions({ orderId }: { orderId: string }) {
  const openCart = useCartUi((s) => s.open);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const [note, setNote] = useState<string | null>(null);

  const repeat = async () => {
    setState("loading");
    const result = await repeatOrder(orderId);
    if (!result || result.added === 0) {
      setState("failed");
      setNote(t.order.repeatFailed);
      return;
    }
    setState("idle");
    setNote(t.order.repeatDone(result.skipped));
    openCart();
  };

  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild variant="secondary" size="lg">
          <a href={toTelHref(siteConfig.phone)}>
            <Phone aria-hidden />
            {t.order.call}
          </a>
        </Button>
        <Button size="lg" onClick={repeat} disabled={state === "loading"}>
          {state === "loading" ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
          {state === "loading" ? t.order.repeating : t.order.repeat}
        </Button>
      </div>
      {note && (
        <p role="status" className="text-center text-sm text-muted-foreground">
          {note}
        </p>
      )}
    </div>
  );
}

/** Догрузить скриншот перевода, если при оформлении его не прикрепили. */
export function ProofUpload({ orderId, attached }: { orderId: string; attached: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "uploading" | "failed">("idle");

  if (attached) {
    return (
      <p className="flex items-center gap-2 font-semibold text-success-ink">
        <CheckCircle2 className="size-5" aria-hidden />
        {t.order.proofAttached}
      </p>
    );
  }

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setState("failed");
      return;
    }
    setState("uploading");
    const ok = await uploadPaymentProof(orderId, file);
    setState(ok ? "idle" : "failed");
    if (ok) router.refresh();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <label className="inline-flex min-h-tap cursor-pointer items-center gap-2 rounded-xl bg-muted px-4 font-semibold hover:bg-border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary">
        {state === "uploading" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
        {state === "uploading" ? t.order.proofUploading : t.order.proofAttach}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={onChange}
          disabled={state === "uploading"}
        />
      </label>
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive-ink">
          {t.order.proofFailed}
        </p>
      )}
    </div>
  );
}
