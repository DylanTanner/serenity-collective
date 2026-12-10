# SERENITY™ Collective (`serenitycollective.shop`)

Luxury quiet-luxury editorial website for **Serenity by Gayathri Dias** (*Elegance in Every Look.*) and **Serenity by Maleesha** (*Romantic Minimalism — The Linen & Silk Edit*).

Built with Vite + React + TypeScript and handcrafted quiet-luxury CSS design tokens (`#F7F3ED` Warm Alabaster, `#DFCBB2` Champagne Sand, `#B5945B` Antique Gold, `#2E2924` Deep Espresso).

## Private Atelier Ordering (No Online Checkout)
All pieces are presented with **Contact Us to Place an Order** flows:
- Direct **WhatsApp Concierge** (`+94 77 744 5554`) pre-filled with the selected piece, collection, size, and custom tailoring notes
- **Boutique Telephone** (`+94 77 744 5554` / `+94 11 440 4333`) & **Email Concierge** (`salongayathri@yahoo.com`)
- **Saved Atelier Looklist** allowing clients to bookmark multiple pieces and inquire in a single message
- **Madiwela Flagship Boutique:** No. 269, Thalawathugoda Road, Madiwela, Kotte, Sri Lanka

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Free Deployment Alternatives to Vercel

### Option 1 (Recommended): Cloudflare Pages — Unlimited Bandwidth & Free SSL
1. Push this repository to GitHub (see below).
2. Log into [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select this repository with:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Under **Custom domains**, add `serenitycollective.shop` and `www.serenitycollective.shop` and follow the DNS records shown in Namecheap's **Advanced DNS** panel.

Or deploy straight from your terminal via Wrangler (`wrangler.toml` is already configured):
```bash
npx wrangler login
npm run build
npx wrangler pages deploy dist --project-name serenity-collective
```

### Option 2: GitHub Pages — 100% Free Directly from GitHub (Workflow Included)
1. Push this repo to GitHub (`main` branch).
2. In your GitHub repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy-pages.yml` automatically builds and publishes `dist/` on every push, and `public/CNAME` is pre-configured for `serenitycollective.shop`.
4. In Namecheap **Advanced DNS**, add the 4 GitHub Pages `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) for `@` and a `CNAME` for `www` pointing to `<your-github-username>.github.io`.

### Option 3: Netlify — 100 GB/mo Free (`netlify.toml` Included)
Connect the GitHub repo at [app.netlify.com](https://app.netlify.com) or run:
```bash
npx netlify-cli login
npx netlify-cli deploy --prod --dir=dist
```
