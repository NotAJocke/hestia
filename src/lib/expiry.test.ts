import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysUntil, expiryLabel } from './expiry.ts';

const now = new Date('2026-10-15T09:00:00');

test('daysUntil', () => {
	assert.equal(daysUntil(null, now), null);
	assert.equal(daysUntil('2026-10-15', now), 0);
	assert.equal(daysUntil('2026-10-16', now), 1);
	assert.equal(daysUntil('2026-10-14', now), -1);
});

test('expiryLabel', () => {
	assert.equal(expiryLabel(null, now), 'No date');
	assert.equal(expiryLabel('2026-10-14', now), 'Expired yesterday');
	assert.equal(expiryLabel('2026-10-12', now), 'Expired 3 days ago');
	assert.equal(expiryLabel('2026-10-15', now), 'Today');
	assert.equal(expiryLabel('2026-10-16', now), 'Tomorrow');
	assert.equal(expiryLabel('2026-10-18', now), 'In 3 days');
	assert.equal(expiryLabel('2026-10-23', now), 'Next week');
	assert.equal(expiryLabel('2026-10-30', now), 'In 2 weeks');
	assert.equal(expiryLabel('2026-11-20', now), 'In 1 month');
	assert.equal(expiryLabel('2026-12-20', now), 'In 2 months');
});
