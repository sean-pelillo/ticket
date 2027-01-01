# React preview

Run `npm run dev` from the repository root. Compare / with /prototypes/v0.2.html. Vite builds the React entry into public. The Stitch reference stays outside the production bundle.

main.tsx mounts the page and dialog components. grids.tsx renders ticket and project data. controller.js retains the prototype's in-memory state, event bindings and dynamic forms during migration. It initializes once after the shell mounts. Keep its DOM targets stable until their handlers move into React.

See the [launch checklist](../docs/mvp-launch.md) for pending integration and setup work.
