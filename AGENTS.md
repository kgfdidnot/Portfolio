# AGENTS.md: Personal Portfolio Website

## Goal
A professional, attractive portfolio that impresses clients and stakeholders. Visitors view the owner's work and contact them. Only the owner manages content.

## Owner details
- Name: Muhammad Haris
- Role: Vibe engineering with AI
- Education: I.C.S 2nd year (current), Students Inn College, Faisalabad
- Projects: ORISIS Kanban (https://vibe-engineering-with-ai-kanban-pro-three.vercel.app/), StudyMate AI (https://study-mate-eta-lac.vercel.app/), Little World Explorers puzzle game (https://gaming-app-jade.vercel.app/)
- Experience: beginner, currently learning
- Certificates: none yet (show "Coming soon")
- Photo: `photo.jpg` (black and white portrait)
- Email: mharis.rmp@gmail.com
- LinkedIn: https://www.linkedin.com/in/muhammad-h-9b989b454/
- GitHub: https://github.com/kgfdidnot

Show the email, LinkedIn and GitHub links in the Contact section and footer. Use this email as the owner account in `setup.sql`.

## Users and permissions
| Action | Visitor | Owner |
|---|---|---|
| View profile, projects, experience, certificates | Yes | Yes |
| Send a contact message | Yes | Yes |
| Use the chatbot | Yes | Yes |
| Create, edit, delete content | No | Yes |
| Read messages | No | Yes |

## Features
- Hero: name, role, headline, photo, "Hire me" and "Let's talk" buttons.
- Sections: Works, About (with skills), Experience, Certificates, Contact.
- Admin panel (`/admin.html`): owner login; CRUD for projects, certificates and experience; image upload; profile editing; message inbox. Deleting asks for confirmation.
- Certificates: title, description, image, verification link, display order.
- Chatbot: answers questions about the owner through OpenRouter, using only portfolio data. If the answer is unknown, it points to the contact form.

## Design
- Original layout; the first reference image is inspiration only.
- Colors: background `#191a1c`, text `#f4f4f2`, accent `#f0683f`.
- Fonts: Bricolage Grotesque (headings), Manrope (body).
- Hero: name and intro on the left, photo in an arched frame on the right; photo stacks on top on mobile.
- Projects as a clean list. No overlapping elements, no placeholder images.

## Tech stack
- Frontend: plain HTML, CSS and JavaScript, no build step.
- Database, login and image storage: Supabase.
- Chat backend: Vercel serverless function (`api/chat.js`).
- AI: OpenRouter, model set by `OPENROUTER_MODEL` (default `z-ai/glm-5.3:free`). If that model is rate-limited, `api/chat.js` tries `openrouter/free` once.

## Project structure
```
index.html     public site
admin.html     owner panel
style.css      shared styles
config.js      Supabase URL and anon key (public values)
photo.jpg      hero portrait
api/chat.js    chatbot endpoint
dev.js         dependency-free local server for the pages and chat endpoint
setup.sql      tables, access policies, storage bucket
.env.example   server environment variable names
README.md      setup and deployment
```

## Data model
- `profile`: single row, JSON `data`.
- `items`: `type` (project, certificate, experience), `title`, `description`, `image_url`, `link`, `position`.
- `messages`: `name`, `email`, `message`, `created_at`.

## Security rules (must follow)
- Enforce owner-only writes with Supabase Row Level Security, never only in the UI.
- Keep public sign-up disabled.
- Never put `OPENROUTER_API_KEY` or a Supabase service role key in frontend code or Git.
- Escape all database content before rendering; allow only http(s) links.
- Limit chat message length and history; set a credit limit on the OpenRouter key.

## Commands
- Syntax check: `node --check api/chat.js`
- Local run with the chat API: `node dev.js`
- Optional Vercel environment run: `vercel dev`

## Definition of done
- A logged-out visitor cannot create, edit or delete anything, and cannot read messages.
- The owner can add, edit and delete each content type, and changes appear on the public site.
- The contact form saves a message the owner can read.
- The chatbot answers from portfolio data and fails with a clear message.
- The layout works on phone and desktop.

## Agent instructions
- Keep code simple; add no framework or dependency without asking the owner.
- Do not invent the owner's projects, experience or certificates.
- Update this file and `README.md` when the structure or setup changes.
