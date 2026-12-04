# Sparsh Shandilya’s portfolio

The `v2` branch is an interactive full-stack developer portfolio built with Next.js and TypeScript. The [design prompt](./DESIGN_PROMPT.md) describes its visual direction. The original website is preserved on `v1`.

## Run locally

Use Node.js 22. From the repository root, run `npm ci` and `npm run dev`, then visit http://localhost:3000. Run `npm run lint` to lint the source and `npm run build` to produce a production build. Use `npm start` to serve that build.

## Update the portfolio

The browser reads the default Firestore database in `portfolio-website-copy`, the Firebase project selected by `v1`. Edit the `projects`, `work-ex`, `services`, and `testimonials` collections there. The browser needs read access to those public collections at `firestore.googleapis.com` and access to the hosts in project image URLs. No database writes or service-account credentials are needed. A failed collection shows a retry state.

Each project has a shareable `/projects/<document-id>` page. Its description, image frames, technology notes, and links use the fields from its document. The introduction and owner contact links live in the app shell. The generated guide artwork is `public/pip-field-guide.webp`.
