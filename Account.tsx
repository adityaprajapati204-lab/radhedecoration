import { Link } from "react-router-dom";
import { useAuth, RedirectToSignIn } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Inquiry } from "@/lib/site";
import { Footer, Navbar } from "@/components/site/SiteChrome";

export default function AccountPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ["my-inquiries"],
    queryFn: async () => {
      const token = await getToken();
      return apiGet<Inquiry[]>("/my/inquiries", token);
    },
    enabled: !!isSignedIn,
  });

  if (isLoaded && !isSignedIn) return <RedirectToSignIn />;

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="font-serif text-3xl font-bold text-stone-900">My Enquiries</h1>
        {isLoading ? (
          <p className="mt-6 text-stone-500">Loading...</p>
        ) : inquiries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-stone-600">You haven't submitted any enquiries yet.</p>
            <Link to="/#contact" className="mt-4 inline-block rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white">
              Send an Enquiry
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {inquiries.map((inq) => (
              <div key={inq.id} className="rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-stone-900">{inq.event_type}</h2>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">{inq.status}</span>
                </div>
                <p className="mt-1 text-sm text-stone-600">
                  {inq.city} · {inq.event_date} · {inq.guest_count} guests
                </p>
                {inq.note && <p className="mt-2 text-sm text-stone-500">{inq.note}</p>}
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
