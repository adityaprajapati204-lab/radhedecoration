import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { CategoryDetail } from "@/lib/site";
import { FloatingSocials, Footer, Navbar } from "@/components/site/SiteChrome";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  const { data: cat, isLoading, error } = useQuery({
    queryKey: ["category", slug],
    queryFn: () => apiGet<CategoryDetail>(`/categories/${slug}`),
    enabled: !!slug,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewerIdx === null || !cat?.photos.length) return;
      if (e.key === "Escape") setViewerIdx(null);
      if (e.key === "ArrowRight") setViewerIdx((i) => ((i ?? 0) + 1) % cat.photos.length);
      if (e.key === "ArrowLeft") setViewerIdx((i) => ((i ?? 0) - 1 + cat.photos.length) % cat.photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewerIdx, cat?.photos.length]);

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/#services" data-testid="category-back-link" className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 hover:text-amber-800">
          <ArrowLeft className="h-4 w-4" /> Back to all decoration folders
        </Link>

        {isLoading && <p className="mt-8 text-stone-500">Loading folder...</p>}
        {error && <p className="mt-8 text-red-600">Folder not found.</p>}

        {cat && (
          <>
            <div className="mt-6">
              <h1 data-testid="category-title" className="font-serif text-4xl font-bold text-stone-900">{cat.name}</h1>
              <p className="mt-2 max-w-2xl text-stone-600">{cat.description}</p>
            </div>

            {cat.photos.length === 0 ? (
              <div className="mt-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                {cat.cover_url && <img src={cat.cover_url} alt={cat.name} className="max-h-96 w-full object-cover" />}
                <p className="p-8 text-center text-stone-500">More photos coming soon. Contact us on WhatsApp for recent designs!</p>
              </div>
            ) : (
              <div className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
                {cat.photos.map((photo, idx) => (
                  <button key={photo.id} onClick={() => setViewerIdx(idx)} className="block w-full overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-md">
                    <img src={photo.url} alt={photo.caption || cat.name} className="w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {viewerIdx !== null && cat?.photos[viewerIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button onClick={() => setViewerIdx(null)} className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <X className="h-6 w-6" />
          </button>
          <button onClick={() => setViewerIdx((viewerIdx - 1 + cat.photos.length) % cat.photos.length)} className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronLeft className="h-7 w-7" />
          </button>
          <img src={cat.photos[viewerIdx].url} alt={cat.photos[viewerIdx].caption || cat.name} className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain" />
          <button onClick={() => setViewerIdx((viewerIdx + 1) % cat.photos.length)} className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronRight className="h-7 w-7" />
          </button>
        </div>
      )}

      <Footer />
      <FloatingSocials />
    </div>
  );
}
