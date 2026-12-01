import { CartDrawer } from "@/components/cart/cart-drawer";
import { FloatingCartButton } from "@/components/cart/cart-buttons";
import { CartHydrator } from "@/components/cart/cart-hydrator";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MotionProvider } from "@/components/motion-provider";

export default function ShopLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <MotionProvider>
      <CartHydrator />
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      {modal}
      <FloatingCartButton />
      <CartDrawer />
    </MotionProvider>
  );
}
