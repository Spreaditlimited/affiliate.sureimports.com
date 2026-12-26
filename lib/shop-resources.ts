export type ResourceProduct = {
  id: string;
  name: string;
  brand: string;
  category: 'phone' | 'laptop' | 'watch' | 'tablet';
  price: number;
  image: string | null;
  condition: string;
};
const categories: Record<string, ResourceProduct['category']> = {
  phone: 'phone', phones: 'phone', laptop: 'laptop', laptops: 'laptop',
  watch: 'watch', watches: 'watch', tablet: 'tablet', tablets: 'tablet',
};
export function referralLink(code: string, productId?: string) {
  const url = new URL(productId ? `/shop/${encodeURIComponent(productId)}` : '/shop', 'https://www.sureimports.com');
  url.searchParams.set('ref', code.trim().toLowerCase());
  return url.toString();
}
export function productPrice(price: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(price);
}
export function normalizeProducts(rows: unknown): ResourceProduct[] {
  if (!Array.isArray(rows)) throw new Error('Shop catalogue is unavailable.');
  const seen = new Set<string>();
  return rows.flatMap((row): ResourceProduct[] => {
    if (!row || typeof row !== 'object') return [];
    const category = categories[String(row.productCategory || '').trim().toLowerCase()];
    const id = typeof row.pidProduct === 'string' ? row.pidProduct.trim() : '';
    const name = typeof row.productName === 'string' ? row.productName.replace(/\s+/g, ' ').trim() : '';
    const price = Number(row.productPrice);
    const status = String(row.productStatus || '').trim().toLowerCase();
    if (!category || !/^[a-zA-Z0-9_-]+$/.test(id) || !name || !Number.isFinite(price) || price <= 0 || !['', 'available'].includes(status) || row.productVisibility === false || seen.has(id)) return [];
    seen.add(id);
    let image: string | null = null;
    try {
      const url = new URL(row.productImage);
      if (url.protocol === 'https:' && url.hostname === 'res.cloudinary.com') image = url.href;
    } catch { /* A missing image must not hide a product. */ }
    const rawCondition = String(row.productCondition || '').trim();
    const conditionKey = rawCondition.toLowerCase().replace(/[ _-]+/g, '');
    const condition = ['preowned', 'refurbished', 'used'].includes(conditionKey) ? 'Pre-owned' : ['brandnew', 'new'].includes(conditionKey) ? 'Brand new' : rawCondition.replaceAll('_', ' ');
    return [{ id, name, category, price, image, condition, brand: String(row.productBrand || '').trim() }];
  });
}
export function filterProducts(products: ResourceProduct[], query: string, category: string, brand: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter(product => (category === 'all' || product.category === category) && (brand === 'all' || product.brand === brand) && terms.every(term => `${product.name} ${product.brand} ${product.condition}`.toLowerCase().includes(term)));
}
export function productCaption(product: ResourceProduct, code: string) {
  return `${product.name}\n${product.condition ? `${product.condition} · ` : ''}${productPrice(product.price)} at Sure Imports.\n\nShipped from China to Nigeria. Check the product page for the latest price, specifications and delivery details.\n\n${referralLink(code, product.id)}\n\nI may earn a commission if you buy through my link.`;
}
