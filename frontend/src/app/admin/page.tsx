import type { Metadata } from "next";
import { AdminPanel } from "@/components/AdminPanel";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Administración · Geko Share Awards",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-16">
        <h1 className="mb-10 text-center font-display text-4xl">Panel de resultados</h1>
        <AdminPanel />
      </main>
    </>
  );
}
