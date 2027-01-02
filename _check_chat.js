const fs = require("fs");
for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}
const handler = require("./api/chat.js");

function run(body) {
  return new Promise((resolve) => {
    const req = {
      method: "POST",
      body,
      on() {}
    };
    const res = {
      statusCode: 0,
      headers: {},
      setHeader(name, value) { this.headers[name] = value; },
      end(payload) { resolve({ status: this.statusCode, body: JSON.parse(payload) }); }
    };
    Promise.resolve(handler(req, res)).catch((error) => resolve({ status: 0, body: { error: error.message } }));
  });
}

(async () => {
  const ok = await run({ messages: [{ role: "user", content: "What projects has Haris built?" }] });
  const reply = ok.body.reply || "";
  console.log("STATUS", ok.status);
  console.log("ERROR", String(ok.body.error || "").replaceAll(process.env.OPENROUTER_API_KEY || "no-key", "[redacted]"));
  console.log("HAS_REPLY", Boolean(reply));
  console.log("MENTIONS_PROJECT", /kanban|studymate|explorer/i.test(reply));
  console.log("REPLY_START", reply.slice(0, 240).replace(/\s+/g, " "));
  const bad = await run({ messages: [{ role: "user", content: "x".repeat(800) }] });
  console.log("LONG_STATUS", bad.status);
  const empty = await run({ messages: [] });
  console.log("EMPTY_STATUS", empty.status);
  const secret = JSON.stringify(ok).includes(process.env.OPENROUTER_API_KEY);
  console.log("LEAKS_KEY", secret);
})();
