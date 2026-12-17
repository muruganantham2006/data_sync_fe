// Finds a picture for a product from its name (and brand). Uses free public sources, no API key needed.
async function fromWikipedia(query) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: query,
    gsrlimit: '5', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '400',
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
  if (!res.ok) return null;
  const pages = Object.values((await res.json()).query?.pages || {}).sort((a, b) => a.index - b.index);
  return pages.find((p) => p.thumbnail)?.thumbnail.source || null;
}

async function fromOpenverse(query) {
  const res = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=3&mature=false`);
  if (!res.ok) return null;
  const hit = (await res.json()).results?.[0];
  return hit?.thumbnail || hit?.url || null;
}

/** Tries "brand + name" first, then just the name, on each source. Returns an image URL or null. */
export async function findProductImage(name, brand = '') {
  const queries = [...new Set([`${brand} ${name}`.trim(), name.trim()])];
  for (const query of queries) {
    for (const source of [fromWikipedia, fromOpenverse]) {
      try {
        const url = await source(query);
        if (url) return url;
      } catch {
        // source not reachable, try the next one
      }
    }
  }
  return null;
}
