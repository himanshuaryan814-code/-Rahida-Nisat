# Rahida Nisat portfolio

## Upload and deploy

1. Extract the ZIP. Open the extracted folder and select its contents, including api, public, scripts, src and all files beside them.
2. Drag the selection into GitHub's Upload files page in an empty repository. Commit the changes. Check that package.json, package-lock.json and vercel.json appear at the repository root.
3. Import that repository in Vercel. Keep the root at ./ and use the Other preset. The included vercel.json sets npm ci, npm run build and the out directory. Use Node.js 22 or 24.
4. Open the deployment URL and check the film player and the enquiry form. Set NEXT_PUBLIC_SITE_URL to your full https URL for a custom domain, then redeploy.

## Local development

Run `npm ci` followed by `npm run dev` from the project root. Open http://localhost:3000. Run `npm run build` for a static production export and `npm run typecheck` to check types. The build recreates out/ and .next/. Keep generated folders and node_modules out of uploads.

## Editing content

- Edit the site name, services, contact details and social links in src/data/site.ts. Use international digits for WhatsApp.
- The five original MP4s are in public/videos. Their matching WebP covers are in public/posters. Edit film titles, categories and durations in src/data/projects.ts. Film 01 is featured.
- Edit portrait details in src/data/models.ts and gallery files in public/images/models.
- The logo is public/images/rahida-nisat-logo.webp. Keep the filename when replacing it. The icons and social preview are in public/images.
- Optional profile images are public/images/rahida-profile.webp and public/images/rahida-about.webp. The existing design uses the logo as a fallback.
- Rebuild after changing assets. The build regenerates src/data/media.json.

## Enquiries

The supplied settings let visitors download a brief. To open an email or WhatsApp draft, fill in site.email or site.whatsapp in src/data/site.ts and rebuild.

To enable direct email delivery, set RESEND_API_KEY, CONTACT_FROM (a verified Resend sender), CONTACT_TO (recipient) and NEXT_PUBLIC_CONTACT_DELIVERY=enabled in Vercel. Redeploy and send a test enquiry. Keep private values out of GitHub. The endpoint in api/contact.mjs requires a function-capable host. A local static file server only serves the exported pages.
