export type RepoPulse = {
	version: string;
	frontendUpdated: string;
	apiUpdated: string;
	adrCount: { frontend: number; api: number; total: number };
	live: boolean;
};

const FALLBACK_PULSE: RepoPulse = {
	version: 'v1.6.1',
	frontendUpdated: '2026-11',
	apiUpdated: '2026-11',
	adrCount: { frontend: 11, api: 7, total: 18 },
	live: false
};

async function fetchJson<T>(url: string): Promise<T | null> {
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 2500);
		const headers: Record<string, string> = {
			Accept: 'application/vnd.github+json',
			'User-Agent': 'vynno-showcase'
		};
		const token = process.env.GITHUB_TOKEN;
		if (token) headers.Authorization = `Bearer ${token}`;

		const res = await fetch(url, { headers, signal: controller.signal });
		clearTimeout(timer);
		if (!res.ok) return null;
		return (await res.json()) as T;
	} catch {
		return null;
	}
}

function formatMonth(iso?: string): string | null {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	return d.toISOString().slice(0, 7);
}

export async function getProjectPulse(): Promise<RepoPulse> {
	const [feRepo, apiRepo, feRelease] = await Promise.all([
		fetchJson<{ pushed_at?: string }>('https://api.github.com/repos/EmilM32/vynno'),
		fetchJson<{ pushed_at?: string }>('https://api.github.com/repos/EmilM32/vynno-api'),
		fetchJson<{ tag_name?: string }>('https://api.github.com/repos/EmilM32/vynno/releases/latest')
	]);

	if (!feRepo && !apiRepo && !feRelease) {
		return FALLBACK_PULSE;
	}

	return {
		version: feRelease?.tag_name || FALLBACK_PULSE.version,
		frontendUpdated: formatMonth(feRepo?.pushed_at) || FALLBACK_PULSE.frontendUpdated,
		apiUpdated: formatMonth(apiRepo?.pushed_at) || FALLBACK_PULSE.apiUpdated,
		adrCount: FALLBACK_PULSE.adrCount,
		live: true
	};
}
