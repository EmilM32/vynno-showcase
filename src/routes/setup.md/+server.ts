import { modes, prerequisites, setup } from '$lib/setup';

function shell(commands: string) {
	return ['```sh', commands, '```'].join('\n');
}

const guide = `# Run Vynno locally

Use a terminal on the user's machine. A remote sandbox cannot set up their localhost.
Follow only the requested mode below. If the user only shared this link, ask which mode they want.

- **${modes[0].label}** runs the daily app at https://vynno.localhost with database vynno.
- **${modes[1].label}** runs Vite and a separate API with database vynno_dev.

## Before changing anything

1. Check the OS, workspace, installed tools, running services and port owners. Use Git, Bash and curl. After cloning, compare these requirements with the checked-out repositories. Confirm Docker is running and Docker Compose is available.
2. Ask before installing system software, using sudo, changing certificate trust or stopping an existing service. Let the user enter passwords locally. Never request or print credentials, tokens, confirmation codes or .env contents.
3. Reuse matching checkouts and healthy services. Inspect local scripts and configuration before running them. Preserve local changes and existing .env files. Confirm the database and service addresses are local and match the requested mode. If they conflict, stop and explain.
4. Never reset a database, delete volumes or kill unrelated processes. Leave existing data intact unless the user explicitly approves the optional playground seed below.

${prerequisites.map(({ name, detail }) => '- **' + name + '** — ' + detail).join('\n')}

## Prepare the workspace

For a fresh install, run the following in a user-writable directory. If the workspace exists, verify the remotes and clone only missing repositories. Read the repositories' setup notes. Run all subsequent blocks from the directory containing both repositories, one step at a time. Stop on failure.

${shell(setup.clone)}

## ${modes[0].label}

Check ports 27182 (API), 27180 (Node), 80 and 443 (Caddy). Copy missing templates and build both apps. Skip the build for an already running stack.

${shell(setup.env.prod)}

${shell(setup.build)}

Start the API and check http://127.0.0.1:27182/healthz and http://127.0.0.1:27182/readyz before starting the UI.

${shell(setup.startApi)}

The next command starts Node and Caddy and can invoke sudo. Explain why and get approval first.

${shell(setup.startUi)}

If the browser does not trust local HTTPS on macOS, explain that the following command adds Caddy's local CA to the system trust store. Only after separate approval, run it once after the first start and ask the user to restart the browser. On other platforms check the local trust procedure with the user.

${shell(setup.trust)}

Verify https://vynno.localhost with normal certificate validation. For a fresh install, direct the user to Register and the local Mailpit inbox at http://127.0.0.1:8025.

Give the following shutdown commands to the user. Do not execute them during setup. To restart, repeat the two start commands in order. The optional ./vynno wrapper, if already installed, also supports start, status and stop.

${shell(setup.stop)}

## ${modes[1].label}

Check ports 8081 (API) and 5173 (Vite). Copy missing templates.

${shell(setup.env.dev)}

Skip demo data by default. If requested, warn that \`${setup.seed}\` **erases existing playground data** and ask for explicit confirmation. Verify DEV_DATABASE_URL targets the local vynno_dev database and the playground API is stopped before seeding. Never pass --yes or share the printed passwords.

Use separate persistent terminals. Start the API first and check http://127.0.0.1:8081/healthz and http://127.0.0.1:8081/readyz.

${shell(setup.devApi)}

Start Vite and verify the actual local URL printed by Vite (normally http://localhost:5173).

${shell(setup.devUi)}

For handover only, Ctrl+C stops each foreground process. If needed, \`${setup.stopDev}\` stops the playground API after verifying process ownership. To restart, repeat the two terminal commands.

## Verify and hand over

Require HTTP 200 from both API checks and a working UI after following redirects. Check the sign-in page and ensure the UI points to the chosen API. On failure, check Docker Compose, ports, configuration and relevant logs without exposing secrets. Report the failed step and any manual action needed. Do not claim success without verification.

Leave the app running. Give the user the URL, selected mode, checks performed, and exact stop and restart commands for that mode.
`;

export function GET() {
	return new Response(guide, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
}
