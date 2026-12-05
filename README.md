# Sparsh Shandilya’s portfolio

The `v2` branch is an interactive full-stack developer portfolio built with Next.js and TypeScript. The [design prompt](./DESIGN_PROMPT.md) describes its visual direction. The original website is preserved on `v1`.

## Run locally

Use Node.js 22. From the repository root, run `npm ci` and `npm run dev`, then visit http://localhost:3000. Run `npm test` for the data, Pip, and counter tests, `npm run lint` for linting, and `npm run build` for a production build. Use `npm start` to serve that build.

## Update the portfolio

The public portfolio uses the default Firestore database in `portfolio-website-copy`, the project selected by `v1`. The homepage reads `projects`, `work-ex`, and `testimonials`. Pip can also answer questions about published `services`. The browser and server need read access to the public collections at `firestore.googleapis.com`. Each project has a shareable `/projects/<document-id>` page using its document’s description, screenshots, technology stack, and links.

The introduction and contact links live in the app shell. About displays the 3D avatar in `public/sparsh-avatar.webp`. The Signal Trail game runs locally in the browser.

## Connect Pip to Groq

Set `GROQ_API_KEY` as a **server-side deployment secret** and restart or redeploy. For local development, use the ignored `.env.local` file. In Codex Cloud, bind the key to `api.groq.com` in environment settings and allow that host and `firestore.googleapis.com`. On a managed machine that requires an outbound proxy, start Node 22.23.5 with `NODE_USE_ENV_PROXY=1` so server-side fetches use the configured proxy.

`POST /api/pip` builds an index from the owner’s published identity, contact links, and Firestore records. Exact lookups and Pip’s introduction run locally. For other supported questions, the server sends Groq the question, the previous topic if relevant, and a bounded selection of public facts. Groq selects record IDs. The server validates those IDs and constructs the visitor’s reply from the corresponding records. Unknown questions receive a scope-limited reply. Conversations are kept in memory in the visitor’s tab.

## Persist the visitor count

The footer counts distinct browser profiles starting when tracking is enabled. A new device or cleared browser storage can count again. Reloads and navigation reuse the same anonymous identifier. The server stores a hash for deduplication. The count has no historical seed.

For a deployment with multiple instances, use a server-side Google workload identity with Application Default Credentials for the `portfolio-website-copy` database. A deployment secret named `VISITOR_FIRESTORE_SERVICE_ACCOUNT` containing a valid Google service-account JSON object is also supported. The identity needs Firestore entity get, create, and update permissions. The API atomically increments `portfolioMetrics/visitors` and creates a receipt in its `receipts` subcollection. Keep these paths private in the client security rules. The browser only calls the same-origin `/api/visitors` endpoint.

For one self-hosted instance, set `VISITOR_COUNTER_DIRECTORY` to an absolute directory on persistent storage. All server processes serving that site must share the directory. Each distinct receipt is created atomically. A storage failure displays an unavailable state.
