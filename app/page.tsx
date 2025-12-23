"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import StoreHeader from "@/app/components/store/StoreHeader";
import StoreFooter from "@/app/components/store/StoreFooter";

type Product = {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  ratings: number;
  reviewCount: number;
};

type Category = {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
};

type Banner = {
  id: string;
  title: string;
  subtitle?: string | null;
  image: string;
  link?: string | null;
};

/* eslint-disable react-hooks/set-state-in-effect */

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, cRes, bRes] = await Promise.all([
          fetch("/api/products?limit=12&featured=true"),
          fetch("/api/categories"),
          fetch("/api/banners"),
        ]);

        const p = await pRes.json().catch(() => ({}));
        const c = await cRes.json().catch(() => ({}));
        const b = await bRes.json().catch(() => ({}));

        setProducts(p.products || []);
        setCategories(c.categories || []);
        setBanners(b.banners || []);
      } catch {
        // keep page usable even if API fails
      }
    };

    load();
  }, []);

  const hero = useMemo(() => banners[0], [banners]);

  const calculateDiscount = (price: number, comparePrice?: number) => {
    if (!comparePrice) return 0;
    return Math.round(((comparePrice - price) / comparePrice) * 100);
  };

  return (
    <div className="min-h-screen">
      <StoreHeader
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
      />

      {/* Banner/Hero */}
      <section className="container-max py-6">
        <div>
          {hero ? (
            <Link
              href={hero.link || "/products"}
              className="block card card-hover overflow-hidden"
            >
              <div className="relative w-full h-[220px] md:h-[340px] bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hero.image}
                  alt={hero.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-end">
                  <h1 className="text-2xl md:text-4xl font-bold text-white">
                    {hero.title}
                  </h1>
                  {hero.subtitle ? (
                    <p className="text-white/95 mt-2 text-sm md:text-lg">
                      {hero.subtitle}
                    </p>
                  ) : null}
                </div>
              </div>
            </Link>
          ) : (
            <div className="card overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-10 text-white">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Welcome to Flipkart Clone
              </h1>
                <p className="text-white/90 mb-6">Shop electronics, fashion and more.</p>
                <Link
                href="/products"
                className="inline-block bg-white text-blue-600 px-8 py-3 rounded-md font-semibold hover:bg-gray-100 transition"
              >
                Shop Now
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="container-max mb-5">
        <div className="card p-6 md:p-8">
          <h2 className="text-xl md:text-2xl font-bold mb-5">Shop by Category</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="card card-hover p-3 text-center group"
              >
                <div className="w-full aspect-square bg-slate-100 rounded-lg mb-3 overflow-hidden">
                  {category.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition"
                    />
                  ) : null}
                </div>
                <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-600">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-max mb-8">
        <div className="card p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold">Best Deals</h2>
            <Link href="/products" className="text-blue-600 font-medium hover:underline">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 md:gap-5">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="card card-hover p-4 group"
              >
                <div className="aspect-square bg-slate-100 rounded-lg mb-3 overflow-hidden">
                  {product.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition"
                    />
                  ) : null}
                </div>
                <h3 className="font-semibold text-sm mb-2 line-clamp-2 group-hover:text-blue-600">
                  {product.name}
                </h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-green-600 font-semibold">
                    ₹{product.price.toLocaleString()}
                  </span>
                  {product.comparePrice ? (
                    <>
                      <span className="text-slate-400 line-through text-sm">
                        ₹{product.comparePrice.toLocaleString()}
                      </span>
                      <span className="text-green-600 text-sm font-medium">
                        {calculateDiscount(product.price, product.comparePrice)}% off
                      </span>
                    </>
                  ) : null}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <div className="bg-green-600 text-white px-2 py-0.5 rounded flex items-center gap-1">
                    <span>{product.ratings}</span>
                    <span>★</span>
                  </div>
                  <span className="text-slate-700">({product.reviewCount})</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <StoreFooter />
    </div>
  );
}
