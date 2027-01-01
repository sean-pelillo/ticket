# ticketConfig desktop design

Make the next ticket, its status and its available actions easy to find. Keep the first row of work visible as soon as the workspace opens.

## Scope and source of truth

Batch 007a covers desktop viewports from 1024 CSS pixels. The shared component styles live in [prototype.css](frontend/src/prototype.css). [desktop.css](frontend/src/desktop.css) loads after them and defines desktop tokens, states and layout. Use those tokens in new components, including [GitHub](frontend/src/github.css). Keep narrow layouts independent. The original Stitch prototype remains a historical reference.

Use Oil UI for structure and visual hierarchy, Atlassian for color roles and typography hierarchy, and Apple for motion. The product uses Helvetica exclusively on desktop. Do not load other typefaces. Helvetica must be installed on the client for exact rendering.

## Type, color and spacing

| Role                                            | Desktop treatment                                       |
| ----------------------------------------------- | ------------------------------------------------------- |
| Page title                                      | 24px bold, compact line height                          |
| Dialog title and wordmark                       | 20px bold, regular weight for Config                    |
| Ticket and section titles                       | 16px bold, 1.3 line height                              |
| Body, navigation, actions and fields            | 14px, 1.5 line height for prose                         |
| Ticket IDs, counts, dates and supporting labels | 12px, tabular digits for comparable values              |
| Primary text / body                             | `--text-primary` #101214 / `--text-body` #292A2E        |
| Secondary text                                  | `--text-muted` #505B6C / `--text-subtle` #5C687C        |
| Canvas / surface                                | `--bg-canvas` #F7F8F9 / `--bg-surface` white            |
| Divider                                         | `--border-default` #DFE1E6                              |
| Action / hover                                  | `--accent-primary` #0C66E4 / `--accent-hover` #0055CC   |
| Selected surface                                | `--accent-soft` #E9F2FF or `--header-bg-active` #CFE1FD |

Use 4px increments. Allow 8px between related controls, 12–16px inside groups, and 20–24px between sections. Choose 4px corners for controls, 6px for tickets and 8px for panels. Keep resting surfaces flat. Reserve elevation for draggable tickets, menus and overlays.

## Component decisions

- Keep navigation in one 56px white bar. Mark the current page with an underline and aria-current. Keep the primary action in the page header. Search, filtering and progress belong on the toolbar.
- Use four aligned status columns on desktop. When a contextual pane leaves less than 720px for the board, allow two columns. Use the status name alongside any color cue. Put the ticket number and type above the title, then a two-line description and compact activity metadata. The entire title stays readable.
- Use aligned rows and subtle separators for projects, batches, agents and activity. Keep row actions secondary. Do not put a card inside a card to separate ordinary content.
- Reserve the right edge for an expanded setup guide. Collapse it to recover space. Keep the assistant secondary, label simulated responses and keep inputs reachable when panels open.
- Give forms persistent labels, explicit required markers, nearby errors and a single primary submit action. Keep dialog headers and footers visible while the body scrolls. Provide a visible close action and Escape where dismissal is allowed.
- In GitHub setup show the selected repository, branch, folder and example path together. Keep access management secondary. Show the target and incoming and outgoing files before applying sync. Explain conflicts in text.
- Use 36px standard controls and 30px compact row actions. Show keyboard focus with a 2px blue outline. Pair status color with words. Maintain 4.5:1 contrast for ordinary text.

## Motion

Respond immediately on press. Use 150ms for color, 180ms for menus and disclosure, 220ms for dialogs and 240ms for a dropped ticket to settle. Animate opacity and small transforms. Let a subsequent action interrupt a transition. Avoid decorative loops, overshoot on menus and delayed input. Honor reduced motion and keep state changes legible without movement.

## Before shipping

Run `npm run check` and `npm run check:ui`. Review real browser captures at 1024, 1280, 1440, 1728 and 1920px. Check long repository names, empty projects, completed batches, the expanded guide, a ticket with blockers, authentication errors and a sync preview. Verify keyboard access, focus, short-window scrolling and reduced motion. Preserve narrow-screen regression coverage. Use fixture data for shared screenshots.
