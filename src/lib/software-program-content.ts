export type ArchitectureCard = { badge: string; tag: string; title: string; description: string };
export type ModuleCard = { title: string; subtitle: string; description: string };
export type Outcome = { title: string; desc: string };
export type RelatedSolution = { label: string; href: string };

function rows(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return typeof value === "string" ? value.split("\n") : [];
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function parseArchitectureCards(value: unknown): ArchitectureCard[] {
  return rows(value).map((row) => {
    if (typeof row === "string") {
      const parts = row.split("|");
      if (parts.length >= 3) {
        const [badge, title, ...description] = parts;
        return { badge: text(badge), tag: "", title: text(title), description: text(description.join("|")) };
      }
      const [title, description] = parts;
      return { badge: "", tag: "", title: text(title), description: text(description) };
    }
    const card = row as Partial<ArchitectureCard> | null;
    return { badge: text(card?.badge), tag: text(card?.tag), title: text(card?.title), description: text(card?.description) };
  }).filter((card) => card.title);
}

export function parseModuleCards(value: unknown): ModuleCard[] {
  return rows(value).map((row) => {
    const [title, ...descriptionParts] = typeof row === "string" ? row.split("|") : [];
    const card = typeof row === "string"
      ? { title, description: descriptionParts.join("|") }
      : row as Partial<ModuleCard> | null;
    const description = text(card?.description);
    if (typeof card?.subtitle === "string") {
      return { title: text(card.title), subtitle: text(card.subtitle), description };
    }
    const lines = description.split(/\r?\n|\s+•\s+/).map(text).filter(Boolean);
    return lines.length > 1
      ? { title: text(card?.title), subtitle: lines[0], description: lines.slice(1).join("\n") }
      : { title: text(card?.title), subtitle: "", description };
  }).filter((card) => card.title);
}

export function parseOutcomes(value: unknown): Outcome[] {
  return rows(value).map((row) => {
    if (typeof row === "string") {
      const [title, ...description] = row.split("|");
      return { title: text(title), desc: text(description.join("|")) };
    }
    const item = row as Partial<Outcome> | null;
    return { title: text(item?.title), desc: text(item?.desc) };
  }).filter((item) => item.title);
}

export function parseRelatedSolutions(value: unknown): RelatedSolution[] {
  const items = typeof value === "string" ? value.split(/,|\r?\n/) : rows(value);
  return items.map((item) => {
    if (typeof item === "string") return { label: text(item), href: "" };
    const link = item as Partial<RelatedSolution> | null;
    return { label: text(link?.label), href: text(link?.href) };
  }).filter((item) => item.label);
}

export function safeRelatedSolutionHref(value: string): string {
  const href = value.trim();
  if (/^\/(?![/\\])/.test(href) && !/[\\\s]/.test(href)) return href;
  if (!/^https?:\/\//i.test(href)) return "";
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}
