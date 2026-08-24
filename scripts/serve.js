#!/usr/bin/env node

/**
 * Mugamoodi — Fast Local Network Server with QR Code
 * By Iravora Void
 *
 * Run: npm run serve
 * Builds the app once (production), then starts a fast server.
 * Prints a QR code so anyone on the same Wi-Fi can scan and play instantly.
 */

const { execSync, spawn } = require("child_process");
const os = require("os");
const net = require("net");
const fs = require("fs");
const path = require("path");

// ─── Colours ─────────────────────────────────────────────────────────────────
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
  white: "\x1b[37m",
  bgMagenta: "\x1b[45m",
};

// ─── Get local network IP ─────────────────────────────────────────────────────
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "127.0.0.1";
}

// ─── Check if port is free ────────────────────────────────────────────────────
function isPortFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => { server.close(); resolve(true); });
    server.listen(port);
  });
}

async function findFreePort(start = 3000) {
  for (let p = start; p < start + 20; p++) {
    if (await isPortFree(p)) return p;
  }
  return start;
}

// ─── QR Code printer ─────────────────────────────────────────────────────────
function printQR(url) {
  try {
    const qrcode = require("qrcode-terminal");
    qrcode.generate(url, { small: true }, (qr) => {
      qr.split("\n").forEach((line) => console.log("   " + line));
    });
  } catch {
    console.log(`\n   ${c.cyan}${c.bold}${url}${c.reset}\n`);
  }
}

// ─── Build the app ────────────────────────────────────────────────────────────
function buildApp() {
  console.log(`\n  ${c.yellow}${c.bold}⚙️  Building app for production (one-time)...${c.reset}`);
  console.log(`  ${c.dim}This takes ~30-60 seconds. Next runs will skip this.${c.reset}\n`);

  try {
    execSync("npm run build", {
      stdio: "inherit",
      shell: true,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    });
    console.log(`\n  ${c.green}${c.bold}✅  Build complete!${c.reset}\n`);
  } catch (err) {
    console.error(`\n  ${c.red}${c.bold}❌  Build failed.${c.reset}`);
    console.error(`  ${c.dim}Check the errors above and fix them, then try again.${c.reset}\n`);
    process.exit(1);
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.clear();

  // Banner
  console.log(`\n${c.magenta}${c.bold}  ╔════════════════════════════════════════╗${c.reset}`);
  console.log(`${c.magenta}${c.bold}  ║       🎭  M U G A M O O D I  🎭       ║${c.reset}`);
  console.log(`${c.magenta}${c.bold}  ║         by  I r a v o r a  V o i d    ║${c.reset}`);
  console.log(`${c.magenta}${c.bold}  ╚════════════════════════════════════════╝${c.reset}\n`);

  // ── Build check ─────────────────────────────────────────────────────────────
  const buildDir = path.join(__dirname, "..", ".next");
  const buildManifest = path.join(buildDir, "BUILD_ID");
  const needsBuild = !fs.existsSync(buildManifest);

  if (needsBuild) {
    buildApp();
  } else {
    console.log(`  ${c.green}✓ Production build found — skipping rebuild.${c.reset}`);
    console.log(`  ${c.dim}Tip: Delete the .next folder to force a fresh build.${c.reset}\n`);
  }

  // ── Find port & IP ──────────────────────────────────────────────────────────
  const localIP = getLocalIP();
  const port = await findFreePort(3000);
  const url = `http://${localIP}:${port}`;

  // ── QR Code ─────────────────────────────────────────────────────────────────
  console.log(`  ${c.yellow}${c.bold}📱  Scan to play on your phone:${c.reset}\n`);
  printQR(url);

  console.log(`\n  ${c.green}${c.bold}Links:${c.reset}`);
  console.log(`  ${c.white}🌐  Web (this PC):${c.reset}  ${c.cyan}http://localhost:${port}${c.reset}`);
  console.log(`  ${c.white}📱  Mobile / LAN:${c.reset}   ${c.cyan}${c.bold}${url}${c.reset}`);
  console.log(`\n  ${c.dim}Everyone on the same Wi-Fi can use the mobile link.${c.reset}`);
  console.log(`  ${c.dim}The app is a PWA — phone users can install it too!${c.reset}\n`);
  console.log(`  ${c.yellow}Press Ctrl+C to stop.${c.reset}\n`);
  console.log(`${"─".repeat(50)}\n`);

  // ── Start Next.js production server ─────────────────────────────────────────
  const isWin = process.platform === "win32";
  const nextBin = isWin
    ? ".\\node_modules\\.bin\\next.cmd"
    : "./node_modules/.bin/next";

  const child = spawn(nextBin, ["start", "--hostname", "0.0.0.0", "--port", String(port)], {
    stdio: "inherit",
    shell: isWin,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });

  child.on("error", (err) => {
    console.error(`\n  ${c.red}Failed to start server:${c.reset}`, err.message);
    process.exit(1);
  });

  child.on("close", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`\n  ${c.red}Server exited with code ${code}${c.reset}\n`);
    }
  });

  const shutdown = () => {
    console.log(`\n\n  ${c.magenta}👋  Mugamoodi server stopped. See you!${c.reset}\n`);
    child.kill("SIGTERM");
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Serve script error:", err);
  process.exit(1);
});
