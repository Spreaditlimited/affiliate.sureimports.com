import test from 'node:test';
import assert from 'node:assert/strict';
import { referralLink, normalizeProducts, filterProducts, productCaption } from '../lib/shop-resources.ts';
const row = { pidProduct:'STORE123', productName:'Galaxy S22 256GB', productCategory:'phone', productPrice:437000, productStatus:null, productCondition:'Pre-owned', productBrand:'Samsung', productImage:'https://res.cloudinary.com/example/image/upload/a.webp' };
test('product links keep the destination and encode referral codes without adding parameters', () => {
  const url = new URL(referralLink('ABC&evil=1', 'STORE123'));
  assert.equal(url.origin, 'https://www.sureimports.com');
  assert.equal(url.pathname, '/shop/STORE123');
  assert.equal(url.searchParams.get('ref'), 'abc&evil=1');
  assert.deepEqual([...url.searchParams.keys()], ['ref']);
  assert.equal(new URL(referralLink('ABC')).pathname, '/shop');
});
test('catalogue eligibility matches retail gadgets and excludes hidden/unavailable/unpriced/accessory listings', () => {
  const rows = [row, {...row, pidProduct:'STORE2', productCategory:' Watches '}, ...['draft','paused','unavailable'].map((productStatus,i) => ({...row,pidProduct:`NO${i}`,productStatus})), {...row,pidProduct:'hidden',productVisibility:false}, {...row,pidProduct:'accessory',productCategory:'accessory'}, {...row,pidProduct:'zero',productPrice:0}, {...row,pidProduct:'bad',productPrice:'not a price'}, {...row,pidProduct:'tablet',productCategory:'tablets'}, row];
  const products=normalizeProducts(rows);
  assert.deepEqual(products.map(x=>x.id), ['STORE123','STORE2','tablet']);
  assert.equal(products[1].category,'watch');
  assert.equal('supplierCost' in products[0],false);
});
test('catalogue handles missing images, private image sources and invalid data', () => {
  assert.equal(normalizeProducts([{...row,productImage:'javascript:alert(1)'}])[0].image,null);
  assert.equal(normalizeProducts([{...row,productImage:'https://unknown.example/pixel'}])[0].image,null);
  assert.deepEqual(normalizeProducts([null,{}, {...row,pidProduct:'../../admin'}]),[]);
  assert.throws(()=>normalizeProducts({}), /unavailable/);
});
test('search combines words, category and brand without extra requests', () => {
  const products=normalizeProducts([row,{...row,pidProduct:'STORE2',productName:'Apple Watch Series 9',productBrand:'Apple',productCategory:'watch'}]);
  assert.equal(filterProducts(products,'s22 256','phone','Samsung').length,1);
  assert.equal(filterProducts(products,'s22','watch','all').length,0);
  assert.equal(filterProducts(products,'','all','Apple').length,1);
});
test('starter captions include exact product price, China sourcing and disclosure, without unverified extras', () => {
  const caption=productCaption(normalizeProducts([row])[0],'ABC');
  assert.match(caption,/₦437,000/); assert.match(caption,/Shipped from China to Nigeria/);
  assert.match(caption,/\/shop\/STORE123\?ref=abc/); assert.match(caption,/I may earn a commission/);
  assert.doesNotMatch(caption,/original screen|warranty|complimentary/i);
});

test('admin condition enums are shown as customer language', () => {
  assert.equal(normalizeProducts([{...row,productCondition:'PRE_OWNED'}])[0].condition,'Pre-owned');
  assert.equal(normalizeProducts([{...row,productCondition:'BRAND_NEW'}])[0].condition,'Brand new');
});
