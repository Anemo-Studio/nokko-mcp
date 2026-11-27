#!/usr/bin/env node
// nokko-mcp launcher for npx. Downloads the notarized macOS binary for this
// package version once, checks its SHA-256 against the value published in
// package.json, caches it, and runs it with stdin/stdout passed straight through.
//
// stdout belongs to the MCP protocol: this script never writes to it. Anything for
// people goes to stderr, which MCP clients show in their logs.
//
// No dependencies: node's own https, crypto and child_process, and macOS's ditto.
"use strict";

const { spawn, execFileSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const https = require("https");
const os = require("os");
const path = require("path");

const pkg = require("../package.json");
const log = (message) => process.stderr.write(`[nokko-mcp] ${message}\n`);

function fail(message) {
  log(message);
  process.exit(1);
}

if (process.platform !== "darwin") {
  fail("nokko-mcp runs on macOS only, beside the nokko app.");
}

const version = pkg.version;
const cacheDir = path.join(os.homedir(), "Library", "Caches", "nokko-mcp", version);
const binary = path.join(cacheDir, "nokko-mcp");
const url =
  process.env.NOKKO_MCP_DOWNLOAD_URL ||
  pkg.nokko.downloadURL.replace(/\{version\}/g, version);
const expectedSha = (process.env.NOKKO_MCP_SHA256 || pkg.nokko.sha256 || "").toLowerCase();

function download(from, redirects = 5) {
  if (from.startsWith("file://")) return Promise.resolve(fs.readFileSync(new URL(from)));
  return new Promise((resolve, reject) => {
    https
      .get(from, { headers: { "User-Agent": "nokko-mcp-launcher" } }, (response) => {
        const { statusCode, headers } = response;
        if (statusCode >= 300 && statusCode < 400 && headers.location && redirects > 0) {
          response.resume();
          resolve(download(new URL(headers.location, from).toString(), redirects - 1));
          return;
        }
        if (statusCode !== 200) {
          response.resume();
          reject(new Error(`download failed: HTTP ${statusCode} for ${from}`));
          return;
        }
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => resolve(Buffer.concat(chunks)));
        response.on("error", reject);
      })
      .on("error", reject);
  });
}

async function ensureBinary() {
  if (process.env.NOKKO_MCP_BINARY) return process.env.NOKKO_MCP_BINARY;
  if (fs.existsSync(binary)) return binary;
  if (!/^[0-9a-f]{64}$/.test(expectedSha)) {
    fail("this package carries no checksum for its binary; refusing to download.");
  }
  log(`downloading nokko-mcp ${version}…`);
  const zip = await download(url);
  const actual = crypto.createHash("sha256").update(zip).digest("hex");
  if (actual !== expectedSha) {
    fail(`checksum mismatch for ${url}: expected ${expectedSha}, got ${actual}. Nothing was installed.`);
  }
  // Unpack beside the final location, then rename into place, so a half-written
  // binary is never left where the next run would trust it.
  fs.mkdirSync(path.dirname(cacheDir), { recursive: true });
  const staging = fs.mkdtempSync(path.join(path.dirname(cacheDir), `.${version}-`));
  const zipPath = path.join(staging, "nokko-mcp.zip");
  fs.writeFileSync(zipPath, zip);
  execFileSync("/usr/bin/ditto", ["-x", "-k", zipPath, staging]);
  const unpacked = path.join(staging, "nokko-mcp");
  if (!fs.existsSync(unpacked)) fail("the download did not contain nokko-mcp.");
  fs.chmodSync(unpacked, 0o755);
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.renameSync(unpacked, binary);
  fs.rmSync(staging, { recursive: true, force: true });
  log(`installed in ${cacheDir}`);
  return binary;
}

ensureBinary()
  .then((executable) => {
    const child = spawn(executable, process.argv.slice(2), { stdio: "inherit" });
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
      process.on(signal, () => child.kill(signal));
    }
    child.on("exit", (code, signal) => {
      if (signal) process.kill(process.pid, signal);
      else process.exit(code ?? 1);
    });
    child.on("error", (error) => fail(`could not start ${executable}: ${error.message}`));
  })
  .catch((error) => fail(error.message));
