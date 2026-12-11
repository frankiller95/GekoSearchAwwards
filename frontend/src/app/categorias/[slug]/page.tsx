import { Suspense } from "react";
import { CategoryVoting } from "@/components/CategoryVoting";

export default function CategoryPage({ params }: PageProps<"/categorias/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12">
      <Suspense fallback={<div className="py-24 text-center text-white/50">Cargando nominados…</div>}>
        <CategoryVoting params={params} />
      </Suspense>
    </main>
  );
}
