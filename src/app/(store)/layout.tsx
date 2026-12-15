import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getCartItemCount } from "@/lib/cart";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, cartCount] = await Promise.all([getCurrentUser(), getCartItemCount()]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user ? { name: user.name, role: user.role } : null} cartCount={cartCount} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
