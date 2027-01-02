const fs = require("fs");
for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}
const key = process.env.OPENROUTER_API_KEY;
const model = process.env.OPENROUTER_MODEL;

(async () => {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      max_tokens: 200,
      messages: [
        { role: "user", content: "Reply with the single word ok." }
      ]
    })
  });
  const text = await response.text();
  const safe = text.replaceAll(key, "[redacted]");
  console.log("HTTP", response.status);
  console.log(safe.slice(0, 1500));
})();
