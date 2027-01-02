const fs = require("fs");
const vm = require("vm");

for (const file of ["index.html", "admin.html"]) {
  const html = fs.readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (!scripts.length) throw new Error(file + " has no inline script");
  scripts.forEach((match, index) => {
    try {
      new vm.Script(match[1], { filename: file + "#" + index });
    } catch (error) {
      console.error(file, error.message);
      process.exitCode = 1;
    }
  });
  console.log(file, "scripts", scripts.length);
}
