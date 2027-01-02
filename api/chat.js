const MAX_QUESTION = 500;
const MAX_HISTORY = 8;
const MAX_BODY = 20000;

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function clip(value, max) {
  const text = typeof value === "string" ? value.trim() : "";
  return text.slice(0, max);
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) return JSON.parse(req.body);
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(Object.assign(new Error("invalid json"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function cleanHistory(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((message) => message && (message.role === "user" || message.role === "assistant"))
    .map((message) => ({
      role: message.role,
      content: clip(message.content, message.role === "user" ? MAX_QUESTION : 2000)
    }))
    .filter((message) => message.content)
    .slice(-MAX_HISTORY);
}

async function loadPortfolio() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !key) return null;

  const headers = { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" };
  const [profileRes, itemsRes] = await Promise.all([
    fetch(`${url}/rest/v1/profile?id=eq.1&select=data`, { headers }),
    fetch(`${url}/rest/v1/items?select=type,title,description,link,position&order=position.asc`, { headers })
  ]);
  if (!profileRes.ok || !itemsRes.ok) {
    throw new Error("The portfolio database could not be read.");
  }
  const profileRows = await profileRes.json();
  const items = await itemsRes.json();
  return {
    profile: profileRows[0]?.data || {},
    items: Array.isArray(items) ? items : []
  };
}

function portfolioFacts(portfolio) {
  const profile = portfolio?.profile || {};
  const kept = {
    name: profile.name || "Muhammad Haris",
    role: profile.role || "",
    headline: [profile.headline_bold, profile.headline].filter(Boolean).join(" "),
    about: profile.about || "",
    skills: profile.skills || "",
    email: profile.email || "mharis.rmp@gmail.com",
    linkedin: profile.linkedin || "https://www.linkedin.com/in/muhammad-h-9b989b454/",
    github: profile.github || "https://github.com/kgfdidnot",
    location: profile.location || "Faisalabad"
  };
  const items = (portfolio?.items || []).slice(0, 50).map((item) => ({
    type: clip(item.type, 40),
    title: clip(item.title, 160),
    description: clip(item.description, 1000),
    link: clip(item.link, 300)
  }));
  return JSON.stringify({ profile: kept, items }).slice(0, 12000);
}

function replyText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content.map((part) => (typeof part === "string" ? part : part?.text || "")).join("").trim();
  }
  return "";
}

// Some free models leak their reasoning into the visible text or wrap it in
// <think> tags. Strip that so visitors only see the actual answer.
function cleanReply(content) {
  return replyText(content)
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<thinking>[\s\S]*?<\/thinking>/gi, "")
    .replace(/^[\s\S]*?<\/think>/i, "")
    .trim();
}

function failureReason(data) {
  const message = data?.error?.message || "";
  const raw = data?.error?.metadata?.raw;
  const extra = typeof raw === "string" ? raw : "";
  return [message, extra].filter(Boolean).join(" ").replace(/\s+/g, " ").slice(0, 220);
}

// Last-resort answer built from the same portfolio data. It runs only when
// OpenRouter fails (rate limit, timeout, empty reply) so the visitor still gets
// a useful reply instead of an error bubble.
function localReply(portfolio, history) {
  const profile = portfolio?.profile || {};
  const items = Array.isArray(portfolio?.items) ? portfolio.items : [];
  const latest = [...history].reverse().find((message) => message.role === "user");
  const q = clip(latest?.content, 500).toLowerCase();
  const name = clip(profile.name, 80) || "Muhammad Haris";
  const email = clip(profile.email, 120) || "mharis.rmp@gmail.com";
  const linkedin = clip(profile.linkedin, 300);
  const github = clip(profile.github, 300);
  const byType = (type) => items.filter((item) => item && item.type === type).slice(0, 6);
  const projects = byType("project");
  const experience = byType("experience");
  const certificates = byType("certificate");

  const contactLines = () => [
    `You can reach ${name} by email at ${email}.`,
    linkedin ? `- LinkedIn: ${linkedin}` : "",
    github ? `- GitHub: ${github}` : ""
  ].filter(Boolean).join("\n");

  const listLines = (list) => list.map((item) => {
    const title = clip(item.title, 120);
    const description = clip(item.description, 240);
    const link = clip(item.link, 300);
    return `- ${title}${description ? " — " + description : ""}${link ? "\n  " + link : ""}`;
  }).join("\n");

  if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q)) {
    return `Hi! I'm ${name}'s portfolio assistant. Ask me about the projects, experience, skills or how to get in touch.`;
  }
  if (/contact|email|mail|reach|talk|get in touch|linkedin|github|hire/.test(q)) {
    if (/hire/.test(q) && projects.length) {
      return `${name}${clip(profile.role, 120) ? " — " + clip(profile.role, 120) : ""}\nProjects:\n${listLines(projects)}\n\n${contactLines()}`;
    }
    return contactLines();
  }
  if (/certificat|award|badge/.test(q)) {
    if (!certificates.length) {
      return "There are no certificates listed yet — they are coming soon. In the meantime, the live projects on this page are the best place to see the work.";
    }
    return `Certificates:\n${listLines(certificates)}`;
  }
  if (/project|work|built|build|app|game|kanban|studymate|explorer|portfolio/.test(q)) {
    if (!projects.length) return "No projects are listed yet. Please use the contact form to ask.";
    return `${name} has built these projects:\n${listLines(projects)}`;
  }
  if (/experience|job|intern|background|currently|beginner/.test(q)) {
    if (!experience.length) return "No experience entries are listed yet.";
    return `Experience:\n${listLines(experience)}`;
  }
  if (/skill|tech|stack|tool|language|know/.test(q)) {
    const skills = clip(profile.skills, 400);
    return skills ? `Skills: ${skills}` : `Skills are not listed yet. ${contactLines()}`;
  }
  if (/stud|college|education|i\.c\.s|school|degree|learn/.test(q)) {
    const about = clip(profile.about, 500);
    return about || `Education details are not listed yet. ${contactLines()}`;
  }
  if (/where|location|city|live|based|from/.test(q)) {
    const where = clip(profile.location, 80);
    return where ? `${name} is based in ${where}.` : `Location is not listed. ${contactLines()}`;
  }
  if (/about|who|intro|yourself|introduce|summary/.test(q)) {
    const lines = [`${name}${clip(profile.role, 160) ? " — " + clip(profile.role, 160) : ""}`];
    const about = clip(profile.about, 500);
    const skills = clip(profile.skills, 400);
    if (about) lines.push(about);
    if (skills) lines.push(`Skills: ${skills}`);
    return lines.join("\n");
  }
  return `I'm not sure about that one. Please use the contact form on this page or email ${email} directly.`;
}

async function askModel(model, history, facts, signal, maxTokens) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://muhammad-haris.portfolio",
      "X-Title": "Muhammad Haris Portfolio"
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      reasoning: { effort: "low", exclude: true },
      messages: [
        {
          role: "system",
          content: [
            "You answer questions about Muhammad Haris on his portfolio website.",
            "Use only the portfolio JSON below. Do not invent projects, jobs, certificates, skills, or contact details.",
            "If the JSON does not contain the answer, say you do not know and ask the visitor to use the contact form.",
            "Keep the reply short and friendly.",
            "Use plain text only: short lines, simple dashes for lists, no Markdown, no asterisks for bold, and no headings.",
            "Portfolio JSON:",
            facts
          ].join("\n")
        },
        ...history
      ]
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    const error = new Error(failureReason(data) || "The assistant could not answer.");
    error.status = response.status;
    throw error;
  }
  const choice = data.choices?.[0];
  const reply = cleanReply(choice?.message?.content ?? choice?.text);
  if (!reply) {
    const error = new Error("The assistant returned an empty reply.");
    error.code = "EMPTY_REPLY";
    error.finishReason = choice?.finish_reason || "";
    throw error;
  }
  return reply;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Send a question with POST." });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return send(res, 500, { error: "The chatbot is not configured yet. Please use the contact form." });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (error) {
    const status = error.status || 400;
    return send(res, status, { error: "That question could not be read. Please try a shorter message." });
  }

  const history = cleanHistory(body.messages);
  const latest = history.filter((message) => message.role === "user").pop();
  if (!latest) {
    return send(res, 400, { error: "Type a question first." });
  }

  let portfolio;
  let facts;
  try {
    portfolio = (await loadPortfolio()) || FALLBACK;
    facts = portfolioFacts(portfolio);
  } catch (error) {
    return send(res, 502, { error: "The portfolio data could not be loaded. Please use the contact form." });
  }

  const preferred = process.env.OPENROUTER_MODEL || "z-ai/glm-5.3:free";
  // The fallback router can pick a reasoning model. Those models spend part of
  // max_tokens on hidden reasoning, so the fallback needs extra room or the
  // visible reply comes back empty.
  const attempts = preferred === "openrouter/free"
    ? [{ model: preferred, maxTokens: 1400, timeout: 25000 }]
    : [
        { model: preferred, maxTokens: 1000, timeout: 20000 },
        { model: "openrouter/free", maxTokens: 1400, timeout: 25000 }
      ];

  for (const attempt of attempts) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), attempt.timeout);
    try {
      const reply = await askModel(attempt.model, history, facts, controller.signal, attempt.maxTokens);
      return send(res, 200, { reply });
    } catch (error) {
      const timedOut = error.name === "AbortError";
      console.error(
        `chat attempt failed (${attempt.model}):`,
        timedOut ? "timed out" : `${error.message || "unknown error"}${error.finishReason ? ` (finish: ${error.finishReason})` : ""}`
      );
    } finally {
      clearTimeout(timer);
    }
  }

  // Every model failed. Answer from the portfolio facts instead of returning
  // an error bubble to the visitor.
  return send(res, 200, { reply: localReply(portfolio, history) });
};

const FALLBACK = {
  profile: {
    name: "Muhammad Haris",
    role: "Vibe engineering with AI",
    headline_bold: "Building",
    headline: "with AI, learning every day",
    about: "I am a 2nd year I.C.S student at Students Inn College, Faisalabad. I build projects with AI and I am currently a beginner, learning as I go.",
    skills: "Vibe engineering with AI",
    email: "mharis.rmp@gmail.com",
    linkedin: "https://www.linkedin.com/in/muhammad-h-9b989b454/",
    github: "https://github.com/kgfdidnot",
    location: "Faisalabad"
  },
  items: [
    {
      type: "project",
      title: "ORISIS Kanban",
      description: "A team board with sticky notes and swimlanes.",
      link: "https://vibe-engineering-with-ai-kanban-pro-three.vercel.app/"
    },
    {
      type: "project",
      title: "StudyMate AI",
      description: "Subjects, tasks, notes and an AI tutor for students.",
      link: "https://study-mate-eta-lac.vercel.app/"
    },
    {
      type: "project",
      title: "Little World Explorers",
      description: "A small puzzle game.",
      link: "https://gaming-app-jade.vercel.app/"
    },
    {
      type: "experience",
      title: "Beginner, currently learning",
      description: "I.C.S 2nd year, Students Inn College, Faisalabad."
    }
  ]
};
