// Reads every JSON file the CMS writes into /content/collections.
// Add or delete a product in the admin panel and it appears here automatically.

const modules = import.meta.glob('../../content/collections/*.json', { eager: true });

// Rotating card shapes so the home grid stays visually varied.
const ASPECTS = [
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[4/5]',
];

function fileSlug(path) {
  return path.split('/').pop().replace(/\.json$/, '');
}

export const products = Object.entries(modules)
  .map(([path, mod]) => {
    const data = mod.default ?? mod;
    return {
      ...data,
      id: data.id || fileSlug(path),
      order: typeof data.order === 'number' ? data.order : 99,
      title: data.title || 'Untitled',
      blurb: data.blurb || '',
      description: data.description || data.blurb || '',
      image: data.image || '',
      alt: data.alt || data.title || 'Product image',
      sku: data.sku || '',
    };
  })
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
  .map((p, i) => ({ ...p, aspect: p.aspect || ASPECTS[i % ASPECTS.length] }));

export const featuredProducts = products.slice(0, 6);

export default products;
