import { error, json } from '@sveltejs/kit';
import { isBarcode, toProduct } from '$lib/barcode';
import type { RequestHandler } from './$types';

const FIELDS = 'product_name,generic_name,brands';

export const GET: RequestHandler = async ({ params, fetch, setHeaders }) => {
	if (!isBarcode(params.barcode)) error(400, 'Not a barcode');

	const res = await fetch(
		// all: OFF redirects non-food barcodes to its beauty/pet/products sibling sites
		`https://world.openfoodfacts.org/api/v3/product/${params.barcode}?product_type=all&fields=${FIELDS}`,
		{
			headers: { 'User-Agent': 'Hestia/0.1 (personal pantry)' },
			signal: AbortSignal.timeout(8000)
		}
	).catch(() => error(502, 'Open Food Facts is not answering'));
	if (res.status === 404) error(404, 'Product not found');
	if (!res.ok) error(502, 'Open Food Facts is not answering');

	const body = await res.json().catch(() => error(502, 'Open Food Facts is not answering'));
	const product = toProduct(body.product);
	if (!product) error(404, 'Product not found');

	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json(product);
};
