import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const userDir = path.join(rootDir, "Frontend", "User");
const adminDir = path.join(rootDir, "Frontend", "Admin");
const outDir = path.join(rootDir, "dist");

console.log("Building User frontend...");
execSync("npm run build", { cwd: userDir, stdio: "inherit" });

console.log("Building Admin frontend...");
execSync("npm run build", { cwd: adminDir, stdio: "inherit" });

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

console.log("Copying User dist to /dist...");
fs.cpSync(path.join(userDir, "dist"), outDir, { recursive: true });

console.log("Copying Admin dist to /dist/admin...");
fs.cpSync(path.join(adminDir, "dist"), path.join(outDir, "admin"), { recursive: true });

console.log("Monorepo build complete.");
