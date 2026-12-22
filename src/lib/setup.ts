export const modes = [
	{ id: 'prod', label: 'Local Production (HTTPS)' },
	{ id: 'dev', label: 'Dev Playground' }
] as const;

export type Mode = (typeof modes)[number]['id'];

export const prerequisites = [
	{
		name: 'Docker & Compose',
		detail: 'Runs PostgreSQL (127.0.0.1:5433) and Mailpit (SMTP :1025, UI :8025).'
	},
	{ name: 'Go', detail: 'Use Go 1.26.10 or later, as required by vynno-api/go.mod.' },
	{ name: 'Node.js & npm', detail: 'Use the Node version in vynno/.nvmrc or a compatible release.' },
	{
		name: 'Caddy',
		detail: 'Only Local Production needs Caddy for HTTPS on ports 80 and 443.',
		productionOnly: true
	}
];

// Each block after cloning starts and ends in the parent of the two repositories.
function templates(repo: string, ...files: string[]) {
	const copies = files.map((file) => `  test -e ${file} || test -L ${file} || cp ${file}.example ${file}`);
	return `(cd ${repo} && {\n${copies.join('\n')}\n})`;
}

const apiEnv = templates('vynno-api', '.env');
const uiEnv = ['.env', '.env.development'];

export const setup = {
	clone: `mkdir -p vynno-workspace && cd vynno-workspace &&
git clone https://github.com/EmilM32/vynno-api.git &&
git clone https://github.com/EmilM32/vynno.git`,
	env: {
		prod: [apiEnv, templates('vynno', ...uiEnv, '.env.production')].join('\n'),
		dev: [apiEnv, templates('vynno', ...uiEnv)].join('\n')
	},
	build: `(cd vynno-api && ./scripts/build)
(cd vynno && npm install && ./scripts/build)`,
	startApi: '(cd vynno-api && ./scripts/start --detach)',
	startUi: '(cd vynno && ./scripts/start --detach)',
	trust: '(cd vynno && ./scripts/trust-caddy)',
	stop: `(cd vynno && ./scripts/stop)
(cd vynno-api && ./scripts/stop)`,
	seed: '(cd vynno-api && ./scripts/seed)',
	devApi: '(cd vynno-api && ./scripts/dev)',
	devUi: '(cd vynno && npm install && npm run dev)',
	stopDev: '(cd vynno-api && ./scripts/stop --dev)'
} as const;
