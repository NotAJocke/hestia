// Open Food Facts helpers, pure so they can be tested outside the browser.

export type Product = { name: string; brand: string | null };

export function isBarcode(value: string): boolean {
	return /^\d{8,14}$/.test(value);
}

export function toProduct(
	raw: { product_name?: string; generic_name?: string; brands?: string } | undefined
): Product | null {
	const name = (raw?.product_name || raw?.generic_name || '').trim();
	if (!name) return null;
	const brand = (raw?.brands || '').split(',')[0].trim();
	return { name, brand: brand || null };
}
