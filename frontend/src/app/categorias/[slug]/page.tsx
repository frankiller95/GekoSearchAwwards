import { Suspense } from "react";
import { CategoryVoting } from "@/components/CategoryVoting";
import { SiteHeader } from "@/components/SiteHeader";
import { categoryEmoji } from "@/lib/api";

// Las categorías son fijas: se generan como páginas estáticas en el build.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(categoryEmoji).map((slug) => ({ slug }));
}

export default function CategoryPage({ params }: PageProps<"/categorias/[slug]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12">
        <Suspense fallback={<div className="py-24 text-center text-white/50">Cargando nominados…</div>}>
          <CategoryVoting params={params} />
        </Suspense>
      </main>
    </>
  );
}
