import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { NotFoundMessage } from "@/components/layout/not-found-message";
import { MotionProvider } from "@/components/motion-provider";
import { t } from "@/content";

export const metadata: Metadata = { title: t.notFound.metaTitle };

/** 404 для любых несуществующих адресов. */
export default function NotFound() {
  return (
    <MotionProvider>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">
          <NotFoundMessage />
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
