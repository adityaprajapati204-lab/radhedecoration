import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { toast } from "sonner";
import { CheckCircle2, ChevronDown, FolderOpen, Phone, MessageCircle, Star } from "lucide-react";
import { apiPost } from "@/lib/api";
import { FALLBACK_CONTACT, useCategories, useSite, type Inquiry } from "@/lib/site";
import { FloatingSocials, Footer, LOGO_URL, Navbar } from "@/components/site/SiteChrome";

export default function Home() {
  const { data: site } = useSite();
  const { data: categories = [] } = useCategories();
  const { user } = useUser();
  const contact = site?.contact ?? FALLBACK_CONTACT;

  const [showSplash, setShowSplash] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1100);
    return () => clearTimeout(t);
  }, []);

  const slides = site?.hero_slides ?? [
    {
      kicker: "Where Every Mandap Tells a Unique Story",
      title: "Best Mandap & Chhab Decoration",
      image: "https://images.pexels.com/photos/34079355/pexels-photo-34079355.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1100&w=1600",
    },
  ];
  const [slideIdx, setSlideIdx] = useState(0);
  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [slides.length]);

  const activeSlide = slides[slideIdx % slides.length];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({
    event_type: "Haldi Decoration",
    city: "",
    guest_count: 100,
    event_date: "",
    customer_name: "",
    phone: "",
    note: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user?.fullName && !form.customer_name) {
      setForm((f) => ({ ...f, customer_name: user.fullName || "" }));
    }
  }, [user?.fullName, form.customer_name]);

  const enquiryMutation = useMutation({
    mutationFn: () => apiPost<Inquiry>("/inquiries", { ...form, guest_count: Number(form.guest_count) || 1 }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Enquiry sent! We will contact you soon.");
      setForm((f) => ({ ...f, city: "", event_date: "", note: "" }));
    },
    onError: (err: Error) => toast.error(err.message || "Could not send enquiry"),
  });

  return (
    <div id="top" className="min-h-screen bg-stone-50 text-stone-900">
      <AnimatePresence>
        {showSplash && (
          <motion.div
            data-testid="brand-reveal-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-stone-950"
          >
            <motion.img
              src={LOGO_URL}
              alt="Radhe Decoration"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="h-28 w-28 rounded-full object-cover ring-4 ring-amber-400/70"
            />
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-4 font-serif text-2xl font-bold tracking-wide text-amber-300"
            >
              Radhe Decoration
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar />

      <section className="relative h-[76vh] min-h-[520px] overflow-hidden bg-stone-900">
        {activeSlide && (
          <img
            src={activeSlide.image}
            alt={activeSlide.title}
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-all duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-16 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300 sm:text-sm">
            {activeSlide?.kicker}
          </p>
          <h1
            data-testid="hero-heading"
            className="mt-2 max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-6xl"
          >
            {activeSlide?.title || "Best Mandap & Chhab Decoration"}
          </h1>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#contact" className="rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400">
              Book Your Event
            </a>
            <a href="#services" className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
              Explore Decorations
            </a>
          </div>
          {slides.length > 1 && (
            <div className="mt-6 flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all ${i === slideIdx % slides.length ? "w-8 bg-amber-400" : "w-3 bg-white/40"}`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section data-testid="app-stats-strip" className="border-b border-amber-200/70 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          {(site?.stats ?? [
            { value: 2500, suffix: "+", label: "Events Delivered" },
            { value: 14, suffix: "+", label: "Decoration Categories" },
            { value: 50, suffix: "+", label: "Décor & Event Services" },
            { value: 100, suffix: "%", label: "Complete Event Planning" },
          ]).map((s, idx) => (
            <div key={idx} className="text-center">
              <div className="font-serif text-3xl font-bold text-amber-700 sm:text-4xl">
                {s.value.toLocaleString()}{s.suffix}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-stone-600">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {site?.about && (
        <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <img src={site.about.image} alt={site.about.title} className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{site.about.kicker}</p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">{site.about.title}</h2>
              <p className="mt-4 leading-relaxed text-stone-600">{site.about.text}</p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {site.about.bullets.map((b, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-stone-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-600" /> {b}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-sm">
                <span className="text-stone-500">{site.about.owner_label}:</span>{" "}
                <strong className="text-stone-900">{site.about.owner_name}</strong>
              </div>
            </div>
          </div>
        </section>
      )}

      <section id="services" data-testid="services-section" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{site?.services?.kicker || "What We Do"}</p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">{site?.services?.title || "Décor for every celebration"}</h2>
            <p className="mt-2 text-stone-600">{site?.services?.subtitle || "Tap any folder to see photos of our decoration work."}</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                data-testid={`category-card-${cat.slug}`}
                className="group overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
                  {cat.cover_url ? (
                    <img src={cat.cover_url} alt={cat.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-stone-400">
                      <FolderOpen className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute right-3 top-3 rounded-full bg-stone-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                    {cat.photo_count} photos
                  </span>
                </div>
                <div className="p-4">
                  <h3 data-testid={`category-name-${cat.slug}`} className="font-serif text-lg font-bold text-stone-900">{cat.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {site?.gallery?.images?.length ? (
        <section id="gallery" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-bold text-stone-900">{site.gallery.title}</h2>
            <p className="mt-2 text-stone-600">{site.gallery.subtitle}</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {site.gallery.images.map((img, i) => (
              <img key={i} src={img} alt={`Gallery ${i + 1}`} className="aspect-[4/3] w-full rounded-xl object-cover" />
            ))}
          </div>
        </section>
      ) : null}

      {site?.reviews?.items?.length ? (
        <section id="reviews" className="bg-amber-50/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{site.reviews.kicker}</p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900">{site.reviews.title}</h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {site.reviews.items.map((r, i) => (
                <div key={i} className="rounded-2xl border border-amber-200/70 bg-white p-6 shadow-sm">
                  <div className="flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-700">“{r.text}”</p>
                  <div className="mt-4 text-sm font-semibold text-stone-900">{r.name}</div>
                  <div className="text-xs text-stone-500">{r.event}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {site?.faq?.items?.length ? (
        <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{site.faq.kicker}</p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900">{site.faq.title}</h2>
            <p className="mt-2 text-sm text-stone-600">{site.faq.subtitle}</p>
          </div>
          <div className="mt-10 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
            {site.faq.items.map((item, idx) => (
              <div key={idx} className="p-5">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between text-left text-sm font-semibold text-stone-900"
                >
                  {item.q}
                  <ChevronDown className={`h-4 w-4 transition ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.a}</p>}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section id="contact" className="bg-white py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{contact.kicker}</p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900">{contact.title}</h2>
            <p className="mt-3 text-stone-600">{contact.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100">
                <Phone className="h-4 w-4" /> {contact.phone_display}
              </a>
              <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                <MessageCircle className="h-4 w-4" /> WhatsApp Now
              </a>
            </div>
          </div>

          <form
            data-testid="booking-form"
            onSubmit={(e) => {
              e.preventDefault();
              enquiryMutation.mutate();
            }}
            className="space-y-4 rounded-2xl border border-stone-200 bg-stone-50 p-6"
          >
            {submitted && (
              <div className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                Thank you! Your enquiry has been sent
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <input required data-testid="booking-name" placeholder="Your Name" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
              <input required data-testid="booking-phone" placeholder="Phone / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required placeholder="Event Type" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
              <input required data-testid="booking-city" placeholder="City / Venue" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required type="date" data-testid="booking-date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
              <input required type="number" min={1} placeholder="Guest Count" value={form.guest_count} onChange={(e) => setForm({ ...form, guest_count: Number(e.target.value) })} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
            </div>
            <textarea rows={3} placeholder="Any specific design, theme or budget note..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500" />
            <button type="submit" data-testid="booking-submit-button" disabled={enquiryMutation.isPending} className="w-full rounded-full bg-amber-600 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60">
              {enquiryMutation.isPending ? "Sending..." : "Send Enquiry"}
            </button>
          </form>
        </div>
      </section>

      <Footer />
      <FloatingSocials />
    </div>
  );
}
