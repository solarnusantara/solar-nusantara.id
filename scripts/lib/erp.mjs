/**
 * One authenticated call to ERPSonus, shared by takedown.mjs (removals) and audit-routine.mjs (weekly report).
 * Publishing no longer depends on ERPSonus: there is no human review step, so an unreachable ERP never holds an article back.
 *
 * Configuration (env, never the repo): SEO_REVIEW_TOKEN, and SEO_REVIEW_URL to override the host.
 * The names date from the review step they were first made for; they are kept so a server's env file needs no change.
 */
export const REVIEW_URL = process.env.SEO_REVIEW_URL || 'https://app.sonus.id/api/seo/review-decisions';
export const TAKEDOWN_URL = new URL('takedowns', REVIEW_URL).href;
const TIMEOUT_MS = 20_000;

/** One authenticated call to ERPSonus; anything but a 2xx throws. */
export async function callErp(url, init = {}) {
	const token = process.env.SEO_REVIEW_TOKEN;
	if (!token) throw new Error('SEO_REVIEW_TOKEN is not set');
	const res = await fetch(url, {
		...init,
		headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	if (!res.ok) throw new Error(`ERPSonus ${new URL(url).pathname}: HTTP ${res.status}`);
	return res.json();
}
