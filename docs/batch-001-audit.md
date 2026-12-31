# Batch 001 audit and validation

## Repository and deployment

The starting commit was `c7fd6ee`. Root `index.html` is the authoritative V0.1 prototype, retained unchanged. Wrangler names the Worker `ticket`, serves `./public`, enables workers.dev and disables preview URLs. The build copies only the prototype to `public/`; this deliberately does not convert the UI or imply that prototype integrations are real.

An anonymous request to the specified production hostname returned a 302 to a Cloudflare Access login on 2026-12-31. This verifies that request is gated, not that every route, policy, alternate hostname, or authenticated delivery is correct. Subsequent owner-supplied dashboard evidence and build logs provide the deployment verification described below. The GitHub CLI was subsequently authenticated as `sean-pelillo`, and the Batch 001 baseline was pushed. All three named repository secrets exist. Cloudflare CLI was subsequently authenticated as `sean@pelillo.org`.

## Local workflow

Use Node 22 or newer and `npm ci`. `npm run dev` serves the prototype locally. `npm run check` runs lint, formatting, type checking, build and baseline tests. `npx wrangler deploy --dry-run` checks the deployment bundle without publishing. `npm run check:access` checks the configured public hostname anonymously. CI runs baseline checks and a dry run. Deployment remains in the existing Cloudflare Git integration; this change does not add a second deployment path or modify Access.

Copy `.env.example` to a private local file if needed, then export the values into the shell before `npm run check:integrations`; Node does not automatically load that file. Missing values are skipped locally. `node scripts/check-integrations.mjs --strict` fails on missing values and is used by the manually dispatched GitHub Actions integration workflow. It makes read-only Supabase Auth settings and Resend domain-list requests without logging secrets or response bodies. A successful response checks credentials and endpoint reachability only; it does not prove database isolation, email delivery, verified domains, runtime bindings or application integration. The Supabase check expects a standard hosted `*.supabase.co` URL. Never put secrets in `VITE_` variables or static assets.

## Outstanding work in later batches

Verify Supabase database authorization and RLS in Batch 002, configure runtime bindings when backend code is introduced, and verify actual Resend delivery in Batch 009. Groq credentials are not needed for Batch 001. Keep Access enabled.

Batch 001 acceptance is complete based on the local and CI checks, read-only integration checks, anonymous Access redirect, owner-confirmed authenticated delivery, dashboard policy evidence and successful one-asset Cloudflare deployment.

## Local results (2026-12-31)

- `npm run check`: passed lint, formatting, type checking, prototype build and two baseline tests.
- `npx wrangler deploy --dry-run`: passed and found one static asset; no runtime bindings were present in local configuration. This is not a live deployment or account-level binding check.
- `npm run check:access`: passed for the anonymous production root request.
- `npm run check:integrations`: both checks skipped because credentials were absent locally.
- `npm audit`: zero reported vulnerabilities after overriding Wrangler's vulnerable transitive `ws` dependency to a patched version.

## GitHub verification (2026-12-31)

- The baseline was pushed as `sean-pelillo`; GitHub Actions CI passed for commit `e845539`.
- The manually dispatched integration workflow verified the Supabase Auth settings request, but the Resend domains request returned HTTP 401. The workflow failed before its Access step. A separate local anonymous Access check passed.
- The three expected repository secret names exist; their values were not exposed. Successful Supabase Auth access does not verify database permissions or isolation.
- At that time Cloudflare CLI authentication had expired; the later verification below supersedes that observation.

## Follow-up verification (2026-12-31)

- Wrangler authenticated as `sean@pelillo.org` in the intended Cloudflare account. Deployment history shows subsequent Worker deployments after GitHub pushes, though source metadata does not establish the build settings or prove which commit was deployed. The current Worker has no runtime secrets; the current static prototype does not use them. Runtime bindings for later application integrations still need configuration and verification.
- The rerun of the GitHub Actions integration workflow passed both read-only Supabase Auth and Resend API requests, and the anonymous Access redirect check. This does not verify database authorization or transactional email delivery.
- At that time authenticated delivery, policy coverage, alternate hostnames and Git build settings remained unverified; owner evidence below supersedes this status. No Access settings were changed.

## Owner-supplied deployment and security evidence (2026-12-31)

- The Worker security screen shows an Access policy for all traffic allowing Cloudflare account members, a 24-hour session, and disabled preview URLs. The owner confirmed signing in through Cloudflare Access and provided a screenshot of the prototype loaded at the workers.dev hostname. This does not independently verify all interactions. The owner reports no custom domains or routes configured.
- The static-only Worker settings say bindings cannot be added in its current form; backend runtime bindings must be addressed when Worker code is introduced.
- An earlier build log for version `c8363561-a5a3-4c1b-869c-7463e1a675e0` shows Cloudflare generated a configuration serving the repository root, uploaded non-application files, and enabled preview URLs by default. This is historical evidence, not evidence of the current version's contents. Current repository configuration limits assets to `public/` and disables preview URLs; the security screenshot confirms previews are currently disabled. The later build log below verifies the deployed asset directory and count.
- Earlier build settings showed a direct copy command rather than `npm ci && npm run build`. The owner confirmed changing the build command, and the later build log below verifies it.

## Final deployment verification (2026-12-31)

The owner supplied the subsequent Cloudflare build log. It ran `npm ci && npm run build`, built the unchanged prototype into `public/`, and Wrangler read one file from `/opt/buildhome/repo/public`. Deployment succeeded as version `8be8f9c4-3006-48d8-9627-b9610ee28895`; no updated asset upload was needed. The owner confirmed signing in through Access. This verifies the current prototype deployment, not application integrations or every prototype interaction.
