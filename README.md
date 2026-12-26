# VESTA website

Marketing site for VESTA, AI smart glasses for women's safety, by Vesta Technologies Private Limited.

## Stack

React 19, Vite 6, Tailwind CSS 4, Motion. Fonts are self-hosted (Instrument Serif, Manrope).
All copy lives in `src/data/content.ts`.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000 (Express + Vite, includes a dev /api/contact)
npm run lint       # type check
```

## Deploy (Hostinger)

```bash
npm run build
```

Upload the contents of `dist/` to `public_html`. `dist/.htaccess` routes `/api/contact` to
`api-contact.php`, which sends form messages with PHP `mail()`. Recipients are set at the top of that file.

## Images

`scripts/build_media.py` rebuilds the optimised images in `public/media` from the main VESTA project folder.
