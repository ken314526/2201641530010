const axios = require("axios");

const API_URL = process.env.LOG_API_LINK;

const allowedStacks = ["backend", "frontend"];
const allowedLevels = ["debug", "info", "warn", "error", "fatal"];

const backendPackages = ["cache","controller","cron_job","db","domain","handler","repository","route","service",];
const frontendPackages = ["api", "component", "hook", "page", "state", "style"];
const sharedPackages = ["auth", "config", "middleware", "utils"];

function isValidPackage(stack, pkg) {
  if (stack === "backend") {
    return backendPackages.includes(pkg) || sharedPackages.includes(pkg);
  }
  if (stack === "frontend") {
    return frontendPackages.includes(pkg) || sharedPackages.includes(pkg);
  }
  return false;
}

async function LOG(stack, level, packageName, message) {
  stack = stack.toLowerCase();
  level = level.toLowerCase();
  packageName = packageName.toLowerCase();

  if (!allowedStacks.includes(stack)) {
    console.error(`[Log Middleware] Invalid stack: ${stack}`);
    return;
  }
  if (!allowedLevels.includes(level)) {
    console.error(`[Log Middleware] Invalid level: ${level}`);
    return;
  }
  if (!isValidPackage(stack, packageName)) {
    console.error(
      `[Log Middleware] Invalid package: ${packageName} for stack: ${stack}`
    );
    return;
  }

  const payload = { stack, level, package: packageName, message };

  try {
    const response = await axios.post(API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.LOG_API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error(
        "[Log Middleware] Failed to send log:",
        error.response.status,
        error.response.data
      );
    } else {
      console.error("[Log Middleware] Failed to send log:", error.message);
    }
  }
}

module.exports = { LOG };
