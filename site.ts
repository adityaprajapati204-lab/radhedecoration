import { useQuery } from "@tanstack/react-query";
import { apiGet } from "./api";

export interface Slide {
  kicker: string;
  title: string;
  image: string;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface TitledText {
  title: string;
  text: string;
}

export interface Review {
  name: string;
  event: string;
  text: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Contact {
  owner: string;
  phone_display: string;
  phone: string;
  whatsapp: string;
  instagram_url: string;
  instagram_handle: string;
  location: string;
  kicker: string;
  title: string;
  text: string;
}

export interface SiteContent {
  hero_slides: Slide[];
  stats: Stat[];
  about: {
    kicker: string;
    title: string;
    text: string;
    owner_label: string;
    owner_name: string;
    image: string;
    bullets: string[];
  };
  services: { kicker: string; title: string; subtitle: string };
  gallery: { kicker: string; title: string; subtitle: string; images: string[] };
  why: { kicker: string; title: string; subtitle: string; image: string; items: TitledText[] };
  steps: { kicker: string; title: string; subtitle: string; items: TitledText[] };
  reviews: { kicker: string; title: string; subtitle: string; items: Review[] };
  faq: { kicker: string; title: string; subtitle: string; items: Faq[] };
  contact: Contact;
  footer: { tagline: string; text: string };
}

export interface Photo {
  id: string;
  category_id: string;
  url: string;
  caption: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_url: string;
  photo_count: number;
  order: number;
}

export interface CategoryDetail extends Category {
  photos: Photo[];
}

export interface Inquiry {
  id: string;
  event_type: string;
  city: string;
  guest_count: number;
  event_date: string;
  customer_name: string;
  phone: string;
  note: string;
  status: "new" | "contacted";
  user_id?: string | null;
  created_at: string;
}

export const FALLBACK_CONTACT: Contact = {
  owner: "Dhaval Prajapati",
  phone_display: "+91 99986 90883",
  phone: "+919998690883",
  whatsapp: "919998690883",
  instagram_url: "https://www.instagram.com/radhe_decoration_007?jplx=MWRzaGFwb3YyYWJ4aQ==",
  instagram_handle: "@radhe_decoration_007",
  location: "Gujarat, India",
  kicker: "Let's get started",
  title: "Speak to our event planner today",
  text: "Share a few details and Dhaval Prajapati will personally get back to you with ideas and pricing.",
};

export function useSite() {
  return useQuery({
    queryKey: ["site"],
    queryFn: () => apiGet<SiteContent>("/site"),
    staleTime: 60_000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories"),
    staleTime: 30_000,
  });
}
