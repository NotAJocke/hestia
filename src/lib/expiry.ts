// Relative-expiry labels for the pantry list.
// ponytail: noon-anchored diff dodges DST edges; Intl upgrade if locales matter

export function daysUntil(iso: string | null, now: Date = new Date()): number | null {
	if (!iso) return null;
	const atNoon = (d: Date) => new Date(d).setHours(12, 0, 0, 0);
	return Math.round((atNoon(new Date(iso + 'T12:00:00')) - atNoon(now)) / 86400000);
}

export function expiryLabel(iso: string | null, now: Date = new Date()): string {
	const d = daysUntil(iso, now);
	if (d === null) return 'No date';
	if (d < 0) return d === -1 ? 'Expired yesterday' : `Expired ${-d} days ago`;
	if (d === 0) return 'Today';
	if (d === 1) return 'Tomorrow';
	if (d < 7) return `In ${d} days`;
	if (d < 14) return 'Next week';
	if (d < 30) return `In ${Math.round(d / 7)} weeks`;
	const months = Math.round(d / 30);
	return `In ${months} month${months === 1 ? '' : 's'}`;
}
