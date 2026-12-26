import 'server-only';
import { normalizeProducts } from './shop-resources';

/** Public catalogue only: one shared cache across affiliates, never user-specific credentials. */
export async function getResourceCatalogue() {
  try {
    const rows: unknown[] = [];
    // Follow pagination so newly added products are not silently omitted.
    for (let page = 1; page <= 20; page++) {
      const response = await fetch(`https://www.sureimports.com/api/shop/products?limit=250&sortBy=name-asc&page=${page}`, {
        next: { revalidate: 300 }, signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) throw new Error(`Shop returned ${response.status}`);
      const body = await response.json();
      if (body.statusx !== 'SUCCESS' || !Array.isArray(body.data?.products) || typeof body.data?.pagination?.hasNextPage !== 'boolean') throw new Error('Invalid shop catalogue response');
      rows.push(...body.data.products);
      if (!body.data.pagination.hasNextPage) return { products: normalizeProducts(rows), available: true };
    }
    throw new Error('Shop pagination limit reached');
  } catch {
    // Keep referral links, guides and brand downloads usable during a shop outage.
    return { products: [], available: false };
  }
}
