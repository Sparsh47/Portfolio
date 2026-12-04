# Sparsh Shandilya’s portfolio

The `v2` branch is an interactive full-stack developer portfolio built with Next.js and TypeScript. The [design prompt](./DESIGN_PROMPT.md) describes its visual direction. The original website is preserved on `v1`.

## Run locally

Use Node.js 22. From the repository root, run `npm ci` and `npm run dev`, then visit http://localhost:3000. Run `npm run lint` to lint the source and `npm run build` to produce a production build. Use `npm start` to serve that build.

## Update the portfolio

Edit the introduction in `src/app/page.tsx`. The components in `src/components/atlas` contain the terrain, navigation, project case studies, career history, and testimonials. Fonts, artwork, and portfolio content are served locally. Contact links open the visitor’s mail client and the email address can also be copied.
