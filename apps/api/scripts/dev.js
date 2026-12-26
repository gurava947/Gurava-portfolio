// The API half of `npm run dev`. The site runs beside it and sends /api here (apps/web/vite.config.js).
import "../env.js";

const frontendPort = Number(process.env.FRONTEND_PORT || 3000);
const backendPort = Number(process.env.API_PORT || 3001);
if (![frontendPort, backendPort].every((port) => Number.isInteger(port) && port > 0 && port <= 65535) || frontendPort === backendPort) {
  throw new Error("FRONTEND_PORT and API_PORT must be different valid TCP ports.");
}

process.env.HOST = "127.0.0.1";
process.env.PORT = String(backendPort);
await import("../server.js");
