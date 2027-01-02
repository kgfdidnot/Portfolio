# Muhammad Haris — portfolio

A one-page portfolio with an owner panel and a chatbot. The public site is plain HTML, CSS, and JavaScript. Supabase stores the profile, projects, experience, certificates, contact messages, and images. The chatbot runs as a Vercel function and calls OpenRouter.

## What visitors can do

- Read the profile, works, experience, and certificates, with motion and scroll animations throughout.
- Send a message from the contact form. It is stored in the Supabase `messages` table for the owner.
- Ask the chatbot about the portfolio. It only answers from the saved portfolio data. If it does not know, it points to the contact form.
- Use the whole site with a keyboard and on a phone. Heavy motion turns off automatically when the visitor prefers reduced motion.

Only the owner account `mharis.rmp@gmail.com` can sign in at `admin.html` and create, edit, or delete content, upload images, and read messages. Visitors cannot do those things. Supabase Row Level Security enforces that, not just the page.

## Files

| File | Purpose |
|---|---|
| `index.html` | Public site markup |
| `site.js` | Public site logic: live Supabase content, contact form, chat, animations |
| `admin.html` | Owner panel |
| `style.css` | Shared styles for the public site and owner panel |
| `config.js` | Public Supabase URL and anon key |
| `photo.jpg` | Hero portrait (fallback when no profile photo is uploaded) |
| `api/chat.js` | Chatbot endpoint |
| `vercel.json` | Vercel setting: allows `/api/chat` up to 60 seconds |
| `dev.js` | Dependency-free local server for the site and chat endpoint |
| `setup.sql` | Tables, access policies, image bucket, starter content |
| `.env.example` | Names of the server secrets |

## 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor, paste `setup.sql`, and run it.
3. Go to **Authentication → Users → Add user**.
   - Email: `mharis.rmp@gmail.com`
   - Choose a password you will remember.
   - Turn on **Auto Confirm User**.
4. Go to **Authentication → Sign In / Providers → Email** and turn off **Allow new users to sign up**.
5. In **Project Settings → API**, copy the project URL and the `anon` `public` key.

Put those two public values in `config.js`:

```js
window.PORTFOLIO_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-ANON-KEY"
};
```

The anon key is safe to publish. Do not put the service role key in `config.js`, in the browser, or in Git.

## 2. Chat secrets

Copy `.env.example` to `.env` for local development. On Vercel, add the same variables in the project settings.

| Name | Value |
|---|---|
| `OPENROUTER_API_KEY` | Your OpenRouter key |
| `OPENROUTER_MODEL` | `z-ai/glm-5.3:free` |

The chat function calls that model first. If that model is unavailable, rate-limited, or returns an empty answer, the function tries `openrouter/free` once. The fallback gets extra token room because some free reasoning models spend part of the budget before writing their visible answer. If every model call fails, the endpoint still replies with a short answer built from the saved portfolio facts (projects, about, skills, contact and so on) and points unknown questions to the contact form. Set a different `OPENROUTER_MODEL` if you want another first choice.

The server also needs these public Supabase values to load current portfolio data:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Same project URL as in `config.js` |
| `SUPABASE_ANON_KEY` | Same anon public key as in `config.js` |

Set a credit limit on the OpenRouter key so a busy chatbot cannot spend without a cap. The key stays on the server. The browser only calls `/api/chat`.

Until `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set, the chatbot answers from the starter facts in `api/chat.js`. After they are set, the chatbot reads the live database. Edits in the owner panel then show up in answers.

## 3. Run it locally

```bash
node --check site.js
node --check api/chat.js
node dev.js
```

Open `http://localhost:3000` after starting the server. `node dev.js` reads `.env`, serves the pages, and runs the chat function. It uses only Node's built-in modules, so no package install is needed. Opening `index.html` as a file will show the page, but the chatbot needs the dev server.

## 4. Deploy

1. Import the folder in Vercel. Framework preset: Other. No build command.
2. Add the four environment variables above.
3. Deploy. `vercel.json` gives `/api/chat` up to 60 seconds, so the fallback model has time to answer.
4. Open the site, then open `/admin.html` and sign in with the owner account.

Changing a project, certificate, experience entry, or the profile in the owner panel updates the public page. Deleting asks you to confirm first.

## How the public page gets its content

`index.html` loads `config.js` and then `site.js`. The page first paints the known portfolio facts so it is never blank, then reads the live `profile` and `items` rows from Supabase and re-renders. If Supabase cannot be reached, the fallback facts stay on screen. The contact form inserts into `messages`; the owner reads and deletes those in the admin panel's Messages tab.

Projects without an uploaded image get bespoke CSS artwork chosen by title (a kanban board, a study app, or a puzzle game), with a generic orbit design for other titles. Adding an image in the admin panel replaces that artwork.

## Check the permissions

After deploy, try this while logged out:

- The public page loads.
- A contact message can be sent, and it appears in the owner inbox.
- Calling the Supabase REST API for `messages` with only the anon key returns no rows.
- Creating a project while logged out fails.

Then sign in as `mharis.rmp@gmail.com` and add, edit, and delete one of each content type. Confirm the public page changes.
