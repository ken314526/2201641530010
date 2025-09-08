const axios = require("axios");

const API_URL = process.env.LOG_API_KEY;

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

async function Log(stack, level, packageName, message) {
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
  const ACCESS_TOKEN = process.env.ACCESS_TOKEN;

  try {
    const response = await axios.post(API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ACCESS_TOKEN}`,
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

async function middlewareHandler(req, res, next) {
  try {
    const url = req.originalUrl || req.url;
    const method = req.method;
    const ip = req.ip || req.connection.remoteAddress || "unknown";
    const userAgent = req.get("User-Agent") || "unknown";
    const timestamp = new Date().toISOString();

    const data = `URL: ${url}, Method: ${method}, IP: ${ip}, User-Agent: ${userAgent}, Timestamp: ${timestamp}, Additional Info: Processing request for ${method} ${url}`;
    const truncatedData = data.substring(0, 45);

    
    await Log("backend", "info", "handler", `Handler started processing ${method} ${url}`);
    await Log("backend", "debug", "service", truncatedData);

    next();
  } catch (error) {
    if (error instanceof Error) {
      await Log("backend", "fatal", "handler", `Handler error: ${error.message}`);
    } else {
      await Log("backend", "fatal", "handler", "Handler error: Unknown error");
    }
    next(error);
  }
}

module.exports = { middlewareHandler };
