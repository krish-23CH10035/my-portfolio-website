# Krish Sahu portfolio

A Next.js and TypeScript portfolio with a scroll-driven 3D project corridor, a skills constellation, and a downloadable résumé.

[Live portfolio](https://krish-sahu.iitkgp-7635.chatgpt.site/)

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run typecheck` and `npm run build` to verify changes.

## Make changes

| To change | Edit |
| --- | --- |
| Profile links, projects, experience and skills | `app/content.ts` |
| Positioning, contact section and page order | `components/portfolio.tsx` |
| Project galleries and walkthrough | `components/gallery-scene.tsx`, `components/project-corridor.tsx` and `components/walkthrough.tsx` |
| Colors and typography | `app/globals.css` and the component stylesheets |
| Portrait and résumé | `public/portrait.jpg` and `public/resume.pdf` |
| Page title, share preview and canonical site URL | `app/layout.tsx` |

Set `NEXT_PUBLIC_CONTACT_EMAIL` in `.env.local` to override the contact email. For a hosted résumé, remove the local PDF and set `NEXT_PUBLIC_RESUME_URL`.

The production build exports a standalone static site to `out/`. To deploy it to a static host, serve that directory at the domain root.
