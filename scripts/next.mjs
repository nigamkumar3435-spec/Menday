/**
 * Small cross-platform launcher for the Next.js CLI.
 *
 * Some managed Windows computers block the native SWC compiler file. When the
 * WebAssembly compiler package is installed, this launcher points Next.js at
 * it so `dev` and `build` still work with Webpack. On machines where the native
 * compiler loads normally, this setting is harmless.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const wasmDir = path.join(root, "node_modules", "@next", "swc-wasm-nodejs");

if (process.platform === "win32" && existsSync(wasmDir)) {
  process.env.NEXT_TEST_WASM_DIR = wasmDir;
}

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const args = [nextBin, ...process.argv.slice(2)];

const child = spawn(process.execPath, args, {
  cwd: root,
  env: process.env,
  stdio: "inherit",
});

child.on("error", (error) => {
  console.error("Could not start Next.js:", error);
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
