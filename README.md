# ShopMate Commerce

ShopMate is a Next.js e-commerce demo with a searchable catalog, saved items, a cart, simulated checkout, a staff dashboard, and customer support powered by ChatterMate.ai when available.

## Run locally

Use Node.js 20.9 or later and npm. From the project folder, run:

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On Windows, you can use `npm.cmd` in place of `npm` if PowerShell blocks the npm script.

### Try the demo

- **Customer** — Select **Log in**, create an account using fictional information, then place a demo order to see it in **My account → Orders**.
- **Staff** — Use the same **Log in** form with email `staff@shopmate.demo` and password `shopmate-demo`. This opens the staff dashboard at `/admin`.
- **Sample purchases** — In the staff dashboard, select **Overview → Load 20 demo customers**. Each fictional customer has a simulated purchase that you can open from **Customers** or find under **Orders**.

Accounts, orders, and inventory are stored in the browser. Demo payments and fulfillment are simulated.

## Configure AI support

Copy [`.env.example`](.env.example) to `.env.local` and set the following values:

```dotenv
CHATTERMATE_API_KEY=your_key_here
CHATTERMATE_MODEL=cm/api-flash
```

Keep the key in `.env.local` or your deployment’s secret settings. `CHATTERMATE_MODEL` is optional and defaults to `cm/api-flash`. Restart the dev server after changing the file, then open **AI support** at the bottom right of the storefront.

ChatterMate test keys return sample replies. Live replies require an enabled live key and an available model. The chat can answer basic store questions locally when ChatterMate is unavailable. [ChatterMate.ai API docs](https://chattermate.ai/docs/api)

## Deploy to Vercel

1. Push the latest commit to your Git repository. In Vercel, choose **Add New → Project** and import the repository.
2. Use the **Next.js** framework preset and the repository root. Keep the default build settings.
3. To enable AI support, add `CHATTERMATE_API_KEY` as a **Secret** for the **Production** environment. Set `CHATTERMATE_MODEL` only if you need a different model.
4. Select **Deploy**. If you add or update a secret after deployment, redeploy to apply it.

The deployed storefront is at `/`, and the staff dashboard is at `/admin`. Use this deployment for fictional demo data. [Vercel Git deployment](https://vercel.com/docs/git) · [Vercel environment variables](https://vercel.com/docs/environment-variables)

## Project checks

```sh
npm run typecheck
npm run build
```
