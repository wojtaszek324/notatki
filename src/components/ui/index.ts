// Komponenty dostępne w każdym pliku .mdx bez importu.
import Formula from './Formula.astro';
import Concept from './Concept.astro';
import Callout from './Callout.astro';

export const mdxComponents = { Formula, Concept, Callout };
export { Formula, Concept, Callout };
