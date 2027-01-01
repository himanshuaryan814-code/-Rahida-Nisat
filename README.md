# Rahida Nisat — Creative Portfolio

Six responsive pages built with Next.js App Router, React and TypeScript. Films are local MP4 files. The static pages run independently of email delivery.

## Run locally

Use Node.js 22 or newer. From the directory containing package.json:

    npm ci
    npm run dev

Open http://localhost:3000. Run npm run build for the production export in out/ and npm run typecheck for TypeScript checks.

## GitHub and Vercel

Extract the archive, commit its contents at your GitHub repository root and import that repository into Vercel. Keep the included vercel.json, which sets the build command and static output directory and leaves api/contact.mjs available as a Vercel Node function. Set NEXT_PUBLIC_SITE_URL to your full production origin for canonical URLs, sitemap and absolute social sharing links. Rebuild after any configuration change. Open each route directly to verify your deployment. The exported out/ directory can also be hosted on a static server that supports directory indexes. The API requires a function-capable host.

## Edit content and assets

| Change | Location |
| --- | --- |
| Replace original videos | public/videos/video-01.mp4 through video-05.mp4 |
| Replace corresponding covers | public/posters/video-01.webp through video-05.webp |
| Film names, categories, descriptions, durations, paths and display order | src/data/projects.ts |
| Official logo and favicon | Replace public/logo/rahida-logo.svg |
| Profile and about portraits | Add public/images/rahida-profile.webp and rahida-about.webp. The matching page uses the portrait after a rebuild. |
| Sharing artwork | public/images/social-preview.jpg |
| Name, role, statistics, services, budgets, FAQs, agency credit | src/data/site.ts |
| WhatsApp | Set site.whatsapp to international digits including country code, without spaces or +. |
| Email and social links | Set site.email and add {label,url} items to site.socials. Blank entries are omitted. |
| Editorial text and visual breakdowns | src/components/Editorial.tsx |

The first project is the hero film. All five clips are 720 × 1280 and are included unaltered. Filenames in original order are 434e…, 70b…, 877…, a63…, f5ae…. The sixth upload named From Klickpin.com… is outside the five-film selection. Film titles are descriptive editorial labels. Models in the films represent their projects. Personal sections use a custom R monogram until authentic portraits are supplied. The build refreshes the media inventory on each run.

## Enquiry delivery

Copy .env.example to .env.local for development, or add the values to your Vercel project settings. Set CONTACT_TO to the verified recipient address, CONTACT_FROM to a sender on your verified Resend domain, and RESEND_API_KEY to the private provider key. Set NEXT_PUBLIC_CONTACT_DELIVERY=enabled and redeploy. The key and addresses stay in the server function. Use Vercel's local development server to test the function, or verify the deployed Vercel URL with a test message.

The endpoint validates the payload, rejects honeypot entries and limits attempts per IP per running function instance (4 per 10 minutes). Provider acceptance is required before showing success. To enforce a deployment-wide rate limit, configure a shared limiter or host-level rule. When delivery is disabled, the form opens the configured email or WhatsApp draft. With neither configured it downloads a text brief for the visitor and clearly identifies this mode.

## Owner inputs for launch

Confirm the five selected films, editorial titles and service scope. Supply the contact destination, verified sender, provider key and production domain. Official brand artwork, portraits, social profiles and documented case results can be added when available. No testimonial, client attribution or performance metric was invented.
