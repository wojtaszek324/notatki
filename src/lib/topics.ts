import { getCollection, type CollectionEntry } from 'astro:content';

export type Topic = CollectionEntry<'przedmioty'>;

/** "plyny/01-wlasnosci" -> { przedmiot: "plyny", slug: "01-wlasnosci" } */
export function splitId(id: string) {
  const [przedmiot, ...rest] = id.split('/');
  return { przedmiot, slug: rest.join('/') };
}

// Loader glob skraca "plyny/index.mdx" do id "plyny", więc pusty slug = strona wstępu.
export const isIndex = (t: Topic) => {
  const { slug } = splitId(t.id);
  return slug === '' || slug === 'index';
};

/** Tematy przedmiotu (bez strony wstępu), posortowane po `kolejnosc`. */
export async function topicsOf(przedmiot: string): Promise<Topic[]> {
  const all = await getCollection('przedmioty', (t) => t.data.przedmiot === przedmiot);
  return all.filter((t) => !isIndex(t)).sort((a, b) => a.data.kolejnosc - b.data.kolejnosc);
}

export async function introOf(przedmiot: string): Promise<Topic | undefined> {
  const all = await getCollection('przedmioty', (t) => t.data.przedmiot === przedmiot);
  return all.find(isIndex);
}
