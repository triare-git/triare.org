# Triare web and phone app

React + Vite, wrapped with Capacitor for Android and iOS (native projects come in phase 3).

```bash
npm install
npm run dev      # http://localhost:5173, reads VITE_TRIARE_API_URL
npm run lint && npm test && npm run build
```

## UI

- `src/components/ui`: shadcn/ui components (Base UI, nova style) that the AI Elements patterns are built on: Trace, Code Block, Message, Bubble, Collapsible, Button and Spinner. The code is ours; edit it in place. Add more with `npx shadcn@latest add <name>` (see `components.json`).
- `src/components/triare`: Triare's screens. Review is the desktop view, with the agent's work, the Wings merge gate and the preview. Next is the phone view, with one thing that needs you. Timeline is the project's life as a ruler.
- `src/sample/project.ts`: the made-up sample project the screens show until the API serves real projects. The header says so.
- `src/index.css`: the Triare tokens (pine-tinted grays, pine, bone, brass for signals only), dark mode from the device setting, and the motion keyframes. Motion stays under 300 ms, eases out, and answers something you did; reduced motion skips it.
