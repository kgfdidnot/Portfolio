# AGENTS.md: Muhammad Haris Portfolio

## Current state (source of truth)
`index.html` is the approved design: one self-contained static file (inline CSS, JS and photo). Keep its look and animations unless the owner asks for a change.

## Owner (do not invent anything beyond this)
- Muhammad Haris, Faisalabad. Role: Vibe engineering with AI. Beginner, currently learning.
- I.C.S 2nd year, Students Inn College, Faisalabad.
- Email: mharis.rmp@gmail.com
- LinkedIn: https://www.linkedin.com/in/muhammad-h-9b989b454/
- GitHub: https://github.com/kgfdidnot
- Live site: https://portfolio-rho-sage-89.vercel.app/
- Projects:
  - ORISIS Kanban: https://vibe-engineering-with-ai-kanban-pro-three.vercel.app/
  - StudyMate AI: https://study-mate-eta-lac.vercel.app/
  - Little World Explorers: https://gaming-app-jade.vercel.app/
- Certificates: none yet (section stays hidden).

## What works now
- Sticky menu, scroll progress bar, animated name, slide-in sections, project cards with hover, arched photo.
- Contact form opens the visitor's email app.
- Chat box gives fixed keyword answers (not real AI).
- Data lives in the `DATA` object inside `index.html`.

Note: the file contains leftover preview code (the mock `db` object and an `unused` handler). Clean it up without changing behavior.

## Next features (build only when the owner asks)
1. Owner-only admin page with login and add, edit, delete for projects, certificates and experience (suggested: Supabase).
2. Enforce owner-only writes with Row Level Security; disable public sign-up.
3. Save contact messages so only the owner can read them.
4. Real AI chatbot through OpenRouter in a server function (`api/chat.js`). The API key stays in a Vercel environment variable, never in frontend code or Git.

## Rules
- Colors: `#191a1c` background, `#f4f4f2` text, `#f0683f` accent. Fonts: Bricolage Grotesque, Manrope.
- Plain HTML, CSS and JavaScript; ask before adding a framework or dependency.
- Keep it responsive, keyboard accessible, and respect reduced motion.
- Deploy: push to GitHub, Vercel redeploys if connected.

## Done means
Works on phone and desktop, no console errors, all links open, nothing overlaps.
