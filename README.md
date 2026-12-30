# Daykey (temporary name)

Digital store for gaming tools sold as timed keys. Next.js 16, TypeScript, Tailwind, three.js.

- `npm run dev` starts the site, `npm run build` checks it
- `npm run art` re-renders the product images from the 3D scenes
- Store name: `lib/site.ts`
- Products and USD prices: `lib/products.ts`
- BDT prices (sent only to visitors in Bangladesh): `lib/prices.server.ts`
- 3D scenes: `lib/dioramas.ts`

Demo data only. Search engines are blocked in `app/layout.tsx` until launch.
