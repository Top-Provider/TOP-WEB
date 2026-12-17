/**
 * Data model for the "standard" software detail page (header → intro → capabilities → highlights → tech stack → CTA).
 * Everything here is plain JSON (icons are referenced by name), so it can later be stored in the database and edited from /admin.
 * Optional fields are simply hidden when empty, which lets pages differ in detail without needing separate components.
 */
export interface StandardDetailConfig {
  header: {
    breadcrumb: string;
    badges: { text: string; tone: "primary" | "muted" }[];
    title: string;
    subtitle?: string;
  };
  intro?: {
    badge: string;
    title: string;
    /** Plain text; wrap words in **double asterisks** to make them bold. */
    body: string;
    quickFacts?: { icon: string; title: string; desc: string }[];
    image?: { src: string; alt: string };
  };
  capabilities?: {
    badge: string;
    title: string;
    subtitle?: string;
    items: { step?: string; icon: string; title: string; desc: string }[];
    tagList?: { title: string; badge?: string; tags: string[]; suffix?: string };
  };
  highlights?: {
    badge: string;
    title: string;
    subtitle?: string;
    items: { icon: string; title: string; bullets: string[] }[];
  };
  tech?: {
    badge: string;
    title: string;
    subtitle?: string;
    groups: { icon: string; title: string; items: string[] }[];
  };
  cta?: { secondaryText: string; secondaryHref: string };
}
