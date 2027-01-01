# React preview

Run `npm ci` and `npm run dev` from the repository root. The root page uses React. The unmodified Stitch reference is at `/prototypes/v0.2.html` during development and stays outside the production bundle.

The app has one React root. The workspace hook owns the in-memory session. The model supplies sample projects, batch rules, filters and simulated responses. Page, dialog, board and assistant components consume the same workspace through React context. Each project's ticket array is shared with the active view. State updates clone the sample graph to preserve that relationship.

## Verification

Run `npm run check` for lint, formatting, TypeScript, build and Node tests. Run `npm run check:ui` with Google Chrome installed for browser checks against a temporary local production preview.

The browser suite compares both versions in the same Chrome session at 320, 375, 414, 768, 1024 and 1440 pixels wide. Desktop comparisons also cover Backlog, Projects and ticket details. A pixel counts as different when any RGB channel differs by more than 10. A difference of 1% or more fails the check. The suite also checks console errors, overflow, navigation, setup, account creation, ticket and batch changes, project switching, simulated agents and chat.

These checks use sample data. Refreshing resets edits. See the [launch checklist](../docs/mvp-launch.md) for persistent storage, authentication, provider branding and integration work.
