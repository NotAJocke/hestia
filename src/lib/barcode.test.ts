import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBarcode, toProduct } from './barcode.ts';

test('isBarcode', () => {
	assert.equal(isBarcode('737628064502'), true);
	assert.equal(isBarcode('0737628064502'), true);
	assert.equal(isBarcode('1234567'), false);
	assert.equal(isBarcode('not-a-barcode'), false);
});

test('toProduct', () => {
	assert.deepEqual(toProduct({ product_name: 'Oat milk', brands: 'Oatly, Other' }), {
		name: 'Oat milk',
		brand: 'Oatly'
	});
	assert.deepEqual(toProduct({ generic_name: 'Milk', brands: '  ' }), {
		name: 'Milk',
		brand: null
	});
	assert.equal(toProduct({ brands: 'Only a brand' }), null);
	assert.equal(toProduct(undefined), null);
});
