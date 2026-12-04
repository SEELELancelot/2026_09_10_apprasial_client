const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const expected = fs.readFileSync(path.join(root, ".nvmrc"), "utf8").trim();
const runtime = process.platform === "win32"
    ? path.join(root, ".tools", `node-v${expected}-win-${process.arch}`, "node.exe")
    : "";
const node = runtime && fs.existsSync(runtime) ? runtime : process.execPath;
if (node === process.execPath && Number(process.versions.node.split(".")[0]) !== 22) {
    console.error("This project requires Node.js 22. Run .\\use-node.ps1 first on Windows.");
    process.exit(1);
}
const cli = require.resolve("@umijs/max/bin/max.js");
const child = spawn(node, [cli, ...process.argv.slice(2)], { cwd: root, env: process.env, stdio: "inherit" });
child.on("error", (error) => { console.error(error.message); process.exitCode = 1; });
child.on("exit", (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); });
