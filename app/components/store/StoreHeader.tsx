"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, Search, ShoppingCart, User } from "lucide-react";

export type StoreHeaderCategory = {
  id: string;
  name: string;
  slug: string;
};

export default function StoreHeader({
  categories,
  initialSearch,
}: {
  categories: StoreHeaderCategory[];
  initialSearch?: string;
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearch ?? "");

  const searchHref = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return "/products";
    const params = new URLSearchParams({ search: q });
    return `/products?${params.toString()}`;
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-white/80 backdrop-blur border-b border-slate-200/70">
        <div className="container-max py-3 flex items-center gap-4">
          <Link href="/" className="font-extrabold tracking-tight text-lg">
            <span className="text-blue-600">Flipkart</span>
            <span className="text-slate-900">.lite</span>
          </Link>

          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products, brands and more"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") window.location.assign(searchHref);
                }}
                className="w-full h-11 rounded-xl bg-slate-100 border border-slate-200 px-4 pr-11 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              />
              <Link
                href={searchHref}
                className="absolute right-2.5 top-2.5 w-6 h-6 grid place-items-center text-slate-700 hover:text-blue-600"
                aria-label="Search"
              >
                <Search size={18} />
              </Link>
            </div>
          </div>

          {/* Actions */}
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="h-10 px-3 rounded-xl inline-flex items-center gap-2 hover:bg-slate-100 text-sm font-medium"
            >
              <User size={18} />
              <span className="hidden sm:inline">Account</span>
            </Link>

            <Link
              href="/wishlist"
              className="h-10 px-3 rounded-xl inline-flex items-center gap-2 hover:bg-slate-100 text-sm font-medium"
            >
              <Heart size={18} />
              <span className="hidden sm:inline">Wishlist</span>
            </Link>

            <Link
              href="/cart"
              className="h-10 px-3 rounded-xl inline-flex items-center gap-2 hover:bg-slate-100 text-sm font-medium"
            >
              <ShoppingCart size={18} />
              <span className="hidden sm:inline">Cart</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Category strip */}
      <div className="bg-white border-b border-slate-200/70">
        <div className="container-max">
          <div className="flex items-center gap-5 py-2.5 overflow-x-auto text-sm">
            {categories.slice(0, 12).map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="whitespace-nowrap text-slate-700 hover:text-blue-600 font-medium"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
