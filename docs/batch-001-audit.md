# Batch 001 audit and validation

## Repository and deployment

The starting commit was `c7fd6ee`. Root `index.html` is the authoritative V0.1 prototype, retained unchanged. Wrangler names the Worker `ticket`, serves `./public`, enables workers.dev and disables preview URLs. The build copies only the prototype to `public/`; this deliberately does not convert the UI or imply that prototype integrations are real.

An anonymous request to the specified production hostname returned a 302 to a Cloudflare Access login on 2026-12-31. This verifies that request is gated, not that every route, policy, alternate hostname, or authenticated delivery is correct. Access configuration, runtime bindings and actual deployment automation cannot be inspected without Cloudflare account access. The GitHub CLI was subsequently authenticated as `sean-pelillo`, and the Batch 001 baseline was pushed. All three named repository secrets exist. Cloudflare CLI was subsequently authenticated as `sean@pelillo.org`.

## Local workflow

Use Node 22 or newer and `npm ci`. `npm run dev` serves the prototype locally. `npm run check` runs lint, formatting, type checking, build and baseline tests. `npx wrangler deploy --dry-run` checks the deployment bundle without publishing. `npm run check:access` checks the configured public hostname anonymously. CI runs baseline checks and a dry run. Deployment remains in the existing Cloudflare Git integration; this change does not add a second deployment path or modify Access.

Copy `.env.example` to a private local file if needed, then export the values into the shell before `npm run check:integrations`; Node does not automatically load that file. Missing values are skipped locally. `node scripts/check-integrations.mjs --strict` fails on missing values and is used by the manually dispatched GitHub Actions integration workflow. It makes read-only Supabase Auth settings and Resend domain-list requests without logging secrets or response bodies. A successful response checks credentials and endpoint reachability only; it does not prove database isolation, email delivery, verified domains, runtime bindings or application integration. The Supabase check expects a standard hosted `*.supabase.co` URL. Never put secrets in `VITE_` variables or static assets.

## Outstanding external verification

1. The Supabase and Resend read-only credential checks now pass. Verify actual email delivery in Batch 009.
2. With Cloudflare account access, confirm the Git build command `npm ci && npm run build`, deployment directory/configuration, runtime bindings, Access policies and alternate hostnames, then verify authenticated delivery and rollout. Do not disable Access.
3. Verify Supabase database and RLS in Batch 002 and actual Resend delivery in Batch 009; Groq credentials are not needed for Batch 001.

The Batch 001 acceptance criterion for a fully verified private deployment remains open until account-level and authenticated checks succeed.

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
- Authenticated delivery, complete Access policy coverage, alternate hostnames and Git build configuration remain unverified. No Access settings were changed.

## Owner-supplied deployment and security evidence (2026-12-31)

- The Worker security screen shows an Access policy for all traffic allowing Cloudflare account members, a 24-hour session, and disabled preview URLs. An owner screenshot shows the prototype loaded at the workers.dev hostname. This confirms page delivery in that browser, but does not independently demonstrate a fresh sign-in or all interactions. The owner reports no custom domains or routes configured.
- The static-only Worker settings say bindings cannot be added in its current form; backend runtime bindings must be addressed when Worker code is introduced.
- An earlier build log for version `c8363561-a5a3-4c1b-869c-7463e1a675e0` shows Cloudflare generated a configuration serving the repository root, uploaded non-application files, and enabled preview URLs by default. This is historical evidence, not evidence of the current version's contents. Current repository configuration limits assets to `public/` and disables preview URLs; the security screenshot confirms previews are currently disabled. The latest build log must still be checked to verify the deployed asset list and build command.
- Earlier build settings showed a direct copy command rather than `npm ci && npm run build`. The owner was asked to update it; completion and the resulting build have not yet been verified.
