# ggdtype

The portfolio of Guillermo González Delgado, product designer and type designer.

Live site: https://www.ggdtype.design/en/

## How it is built

The site is made with Astro and ships as static pages of semantic HTML. The CSS is written by hand, with custom properties and design tokens for colour, type, spacing and motion. There is no CSS framework or UI library, and the JavaScript is vanilla.

It is bilingual. Spanish lives at `/` and English at `/en/`. Each page knows its translation from a single route map, which also feeds the hreflang tags and the sitemap.

The fonts are self-hosted and cut down to the characters the site can use. The home loads 55 KB of fonts instead of 199 KB.

Why: a portfolio is mostly reading. Plain HTML and CSS load fast, are easy to audit and keep every design decision visible in the code.

## What I took care of

**Accessibility.** The site can be used from the keyboard, with a visible focus ring. Panels close with Escape and return focus to where it was. Animations stop under `prefers-reduced-motion`. Text contrast is checked against WCAG AA.

**Performance.** Both home pages score 100 in all four Lighthouse categories on mobile. Behind that: the home's HTML went from 218 KB to 18 KB, and the reports case, which used to download 25.9 MB of artefacts, now weighs 0.8 MB in total with every artefact loaded, without losing quality.

**Case artefacts.** The interactive pieces in the case studies, such as the profile configurator and the Pronto design system viewer, are rebuilt in HTML, CSS and vanilla JavaScript instead of being shown as screenshots.

## How it was made

I designed the site and directed the build. The code was written with Claude Code working as the development agent: I set the goals, reviewed every change and decided what shipped.

## Run it locally

With Node installed:

```
npm install
npm run dev
```

Then open http://localhost:4321/.

## Rights

The code is public so it can be read and referenced. The content of the case studies (texts, artefacts, the report and the Panorama / The Key Talent screenshots) belongs to its owners and is not licensed for reuse.
