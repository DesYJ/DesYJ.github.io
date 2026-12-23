import { getCollection, getEntry } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export type RoleEntry = CollectionEntry<'roles'>;
export type ProjectEntry = CollectionEntry<'projects'>;
export type NoteEntry = CollectionEntry<'notes'>;
export type PageEntry = CollectionEntry<'pages'>;
export type PageSection = PageEntry['data']['sections'][number];
export type SiteSettings = CollectionEntry<'site'>['data'];

const byOrder = (a: ProjectEntry, b: ProjectEntry) =>
  a.data.order - b.data.order || b.data.year - a.data.year;

export function refId(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id: unknown }).id;
    if (typeof id === 'string') return id.split('/').pop() ?? id;
  }
  return '';
}

export function projectRoleIds(project: ProjectEntry): string[] {
  return project.data.roles.map(refId).filter(Boolean);
}

export function projectSlug(project: ProjectEntry): string {
  return project.id.split('/')[0] ?? project.id;
}

export function noteSlug(note: NoteEntry): string {
  return note.id.split('/')[0] ?? note.id;
}

export function projectPath(project: ProjectEntry): string {
  return `/work/${projectSlug(project)}/`;
}

export function rolePath(role: RoleEntry): string {
  return `/roles/${role.id}/`;
}

export function notePath(note: NoteEntry): string {
  return `/notes/${noteSlug(note)}/`;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const site = await getEntry('site', 'site');
  if (!site) throw new Error('Missing site settings: src/content/site/site.json');
  return site.data;
}

export async function getPublishedRoles(): Promise<RoleEntry[]> {
  const roles = await getCollection('roles', ({ data }) => data.status === 'published');
  return roles.sort((a, b) => a.data.order - b.data.order);
}

export async function getPublishedProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects', ({ data }) => data.status === 'published');
  return projects.sort(byOrder);
}

export async function getPublishedNotes(): Promise<NoteEntry[]> {
  const notes = await getCollection('notes', ({ data }) => data.status === 'published');
  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function orderProjectsForRole(role: RoleEntry, projects: ProjectEntry[]): ProjectEntry[] {
  const bySlug = new Map(projects.map((project) => [projectSlug(project), project]));
  const ordered = role.data.projectOrder
    .map((ref) => bySlug.get(refId(ref)))
    .filter((project): project is ProjectEntry => Boolean(project));
  const used = new Set(ordered.map(projectSlug));
  const rest = projects.filter((project) => !used.has(projectSlug(project))).sort(byOrder);
  return [...ordered, ...rest];
}

export async function getRoleProjects(role: RoleEntry): Promise<ProjectEntry[]> {
  const projects = await getPublishedProjects();
  const linked = projects.filter((project) => projectRoleIds(project).includes(role.id));
  return orderProjectsForRole(role, linked);
}

export type RoleCard = {
  role: RoleEntry;
  count: number;
  cover?: ImageMetadata;
};

export async function getRoleCards(): Promise<RoleCard[]> {
  const [roles, projects] = await Promise.all([getPublishedRoles(), getPublishedProjects()]);
  return roles.map((role) => {
    const linked = projects.filter((project) => projectRoleIds(project).includes(role.id));
    const ordered = orderProjectsForRole(role, linked);
    return {
      role,
      count: linked.length,
      cover: ordered[0]?.data.cover,
    };
  });
}

export async function getProjectMap(): Promise<Map<string, ProjectEntry>> {
  const projects = await getPublishedProjects();
  return new Map(projects.map((project) => [projectSlug(project), project]));
}

export async function getRoleMap(): Promise<Map<string, RoleEntry>> {
  const roles = await getPublishedRoles();
  return new Map(roles.map((role) => [role.id, role]));
}

export async function getPage(name: string): Promise<PageEntry> {
  const page = await getEntry('pages', name);
  if (!page) throw new Error(`Missing page: src/content/pages/${name}.json`);
  return page;
}

export async function getFeaturedNotes(count: number): Promise<NoteEntry[]> {
  const notes = await getPublishedNotes();
  return notes.filter((note) => !note.data.legacy).slice(0, count);
}
