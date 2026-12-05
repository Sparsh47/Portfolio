/** Public, read-only content from the same duplicate database used by v1. */
const documentsUrl =
  "https://firestore.googleapis.com/v1/projects/portfolio-website-copy/databases/(default)/documents";

export type Project = {
  id: string;
  title: string;
  description: string;
  type: string;
  images: string[];
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
};

export type Role = {
  id: string;
  role: string;
  company: string;
  date: string;
  description: string;
};

export type Service = { id: string; title: string; description: string };
export type Testimonial = {
  id: string;
  name: string;
  position: string;
  content: string;
  avatarText: string;
  badge: string;
  featured: boolean;
};

type Section = "projects" | "roles" | "services" | "testimonials";
export type PortfolioData = {
  projects: Project[];
  roles: Role[];
  services: Service[];
  testimonials: Testimonial[];
  unavailable: Section[];
};

// Firestore REST encodes each field with an explicit value type.
type Value = {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  mapValue?: { fields?: Record<string, Value> };
  arrayValue?: { values?: Value[] };
};
type Document = { name: string; fields?: Record<string, Value> };
type Collection = "projects" | "work-ex" | "services" | "testimonials";

function text(value?: Value) {
  return value?.stringValue?.trim() ?? "";
}

function idOf(doc: Document) {
  return doc.name.slice(doc.name.lastIndexOf("/") + 1);
}

function safeUrl(value?: Value, allowLocal = false) {
  const raw = text(value);
  if (!raw || /[\\\s]/.test(raw)) return "";
  if (allowLocal && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const url = new URL(raw);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Older documents can contain empty or incomplete links.
  }
  return "";
}

function project(doc: Document): Project {
  const fields = doc.fields ?? {};
  const links = fields.links?.mapValue?.fields;
  const skills = fields.skills?.arrayValue?.values ?? [];
  const images = [safeUrl(fields.image1, true), safeUrl(fields.image2, true)];
  const technologies = skills.map(skill => text(skill.mapValue?.fields?.text) || text(skill));
  return {
    id: idOf(doc),
    title: text(fields.title),
    description: text(fields.desc) || text(fields.description),
    type: text(fields.type),
    images: Array.from(new Set(images.filter(Boolean))),
    technologies: Array.from(new Set(technologies.filter(Boolean))),
    githubUrl: safeUrl(links?.githubUrl),
    liveUrl: safeUrl(links?.liveUrl),
  };
}

function role(doc: Document): Role {
  const fields = doc.fields ?? {};
  return {
    id: idOf(doc),
    role: text(fields.role),
    company: text(fields.company),
    date: text(fields.date) || fields.date?.timestampValue || "",
    description: text(fields.desc) || text(fields.description),
  };
}

function service(doc: Document): Service {
  const fields = doc.fields ?? {};
  return {
    id: idOf(doc),
    title: text(fields.title),
    description: text(fields.desc) || text(fields.description),
  };
}

function testimonial(doc: Document): Testimonial {
  const fields = doc.fields ?? {};
  return {
    id: idOf(doc),
    name: text(fields.name),
    position: text(fields.position),
    content: text(fields.content),
    avatarText: text(fields.avatarText),
    badge: text(fields.badge),
    featured: fields.featured?.booleanValue === true,
  };
}

function rank(doc: Document) {
  const value = doc.fields?.rank;
  return Number(value?.integerValue ?? value?.doubleValue ?? value?.stringValue ?? 0);
}

async function list(collection: Collection, signal?: AbortSignal) {
  const url = new URL(documentsUrl + "/" + collection);
  url.searchParams.set("pageSize", "100");
  const documents: Document[] = [];
  let token: string | undefined;
  do {
    if (token) url.searchParams.set("pageToken", token);
    const response = await fetch(url.toString(), { signal, credentials: "omit", cache: "no-store" });
    if (!response.ok) throw new Error(`Firestore could not load ${collection} (HTTP ${response.status})`);
    const page: { documents?: Document[]; nextPageToken?: string } = await response.json();
    documents.push(...(page.documents ?? []));
    token = page.nextPageToken;
  } while (token);
  return documents;
}

export async function getPortfolioData(
  signal?: AbortSignal,
  onCollectionSettled?: (completed: number) => void,
  { includeServices = true }: { includeServices?: boolean } = {},
): Promise<PortfolioData> {
  let completed = 0;
  const unavailable: Section[] = [];
  async function read(section: Section, collection: Collection) {
    try {
      // Each collection has its own deadline, so a stalled read preserves the other results.
      const timeout = AbortSignal.timeout(12000);
      return await list(collection, signal ? AbortSignal.any([signal, timeout]) : timeout);
    } catch (error) {
      if (signal?.aborted) throw error;
      unavailable.push(section);
      return [];
    } finally {
      if (!signal?.aborted) onCollectionSettled?.(++completed);
    }
  }
  const [projects, roles, services, testimonials] = await Promise.all([
    read("projects", "projects"), read("roles", "work-ex"),
    includeServices ? read("services", "services") : [], read("testimonials", "testimonials"),
  ]);
  return {
    projects: projects.map(project),
    roles: roles.sort((a, b) => rank(b) - rank(a)).map(role),
    services: services.sort((a, b) => rank(a) - rank(b)).map(service),
    testimonials: testimonials.map(testimonial),
    unavailable,
  };
}
