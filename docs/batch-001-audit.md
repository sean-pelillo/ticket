# Batch 001 audit and validation

## Repository and deployment

The starting commit was `c7fd6ee`. Root `index.html` is the authoritative V0.1 prototype, retained unchanged. Wrangler names the Worker `ticket`, serves `./public`, enables workers.dev and disables preview URLs. The build copies only the prototype to `public/`; this deliberately does not convert the UI or imply that prototype integrations are real.

An anonymous request to the specified production hostname returned a 302 to a Cloudflare Access login on 2026-12-31. This verifies that request is gated, not that every route, policy, alternate hostname, or authenticated delivery is correct. Access configuration, runtime bindings and actual deployment automation cannot be inspected without Cloudflare account access. The existing GitHub credential was invalid and a push returned an account-suspended response. That response does not establish the status of the requested `sean-pelillo` account, which is not authenticated locally. Secret presence, Actions execution and remote publication were not verified.

## Local workflow

Use Node 22 or newer and `npm ci`. `npm run dev` serves the prototype locally. `npm run check` runs lint, formatting, type checking, build and baseline tests. `npx wrangler deploy --dry-run` checks the deployment bundle without publishing. `npm run check:access` checks the configured public hostname anonymously. CI runs baseline checks and a dry run. Deployment remains in the existing Cloudflare Git integration; this change does not add a second deployment path or modify Access.

Copy `.env.example` to a private local file if needed, then export the values into the shell before `npm run check:integrations`; Node does not automatically load that file. Missing values are skipped locally. `node scripts/check-integrations.mjs --strict` fails on missing values and is used by the manually dispatched GitHub Actions integration workflow. It makes read-only Supabase Auth settings and Resend domain-list requests without logging secrets or response bodies. A successful response checks credentials and endpoint reachability only; it does not prove database isolation, email delivery, verified domains, runtime bindings or application integration. The Supabase check expects a standard hosted `*.supabase.co` URL. Never put secrets in `VITE_` variables or static assets.

## Outstanding external verification

1. Restore GitHub authentication and push the commit; run CI and the manually dispatched integration workflow against the intended repository secrets.
2. With Cloudflare account access, confirm the Git build command `npm ci && npm run build`, deployment directory/configuration, runtime bindings, Access policies and alternate hostnames, then verify authenticated delivery and rollout. Do not disable Access.
3. Verify Supabase database and RLS in Batch 002 and actual Resend delivery in Batch 009; Groq credentials are not needed for Batch 001.

The Batch 001 acceptance criterion for a fully verified private deployment remains open until account-level and authenticated checks succeed.

## Local results (2026-12-31)

- `npm run check`: passed lint, formatting, type checking, prototype build and two baseline tests.
- `npx wrangler deploy --dry-run`: passed and found one static asset; no runtime bindings were present in local configuration. This is not a live deployment or account-level binding check.
- `npm run check:access`: passed for the anonymous production root request.
- `npm run check:integrations`: both checks skipped because credentials were absent locally.
- `npm audit`: zero reported vulnerabilities after overriding Wrangler's vulnerable transitive `ws` dependency to a patched version.
