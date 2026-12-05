"use client";

import type { JSX } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { PRODUCTS } from "@/data/products";

const FEATURED = PRODUCTS.filter((p) => p.featured).slice(0, 4);

/** Four featured products, reusing the store's ProductCard. */
export function FeaturedGear(): JSX.Element {
  return (
    <section className="overflow-x-clip border-t border-line bg-carbon/50 py-24 md:py-36" aria-labelledby="gear-title">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-volt">Pro shop</p>
            <h2 id="gear-title" className="mt-3 text-h2 font-bold uppercase">
              Gear the floor runs on
            </h2>
          </div>
          <Link href="/store" className="label inline-flex items-center gap-2 text-mute transition-colors hover:text-volt">
            Full catalog <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
          {FEATURED.map((product, i) => (
            <Reveal as="li" key={product.id} delay={i * 0.06}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
