/**
 * Single place for post date formatting (German long form, e.g. "5. März 2026").
 * Used by the blog index and the post detail pages so both stay in sync.
 */
export function formatPostDate(date: Date): string {
	return date.toLocaleDateString('de-DE', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	});
}