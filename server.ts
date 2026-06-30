/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { loggerMiddleware } from "./server/middleware/logger.js";
import v1Router from "./server/routes/v1.js";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || "3000", 10);
  const HOST = "0.0.0.0";

  // Request body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // HTTP Request logger
  app.use(loggerMiddleware);

  // Mount API routers
  app.use("/api/v1", v1Router);

  // Development vs Production serving flow
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Configuring Vite Middleware in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Serving compiled static assets in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));

    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`=================================================`);
    console.log(`  Community Hero - Hyperlocal Problem Solver`);
    console.log(`  Server is now running on http://${HOST}:${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`=================================================`);
  });
}

startServer().catch((error) => {
  console.error("Critical Failure: Unable to bootstrap Community Hero Server", error);
  process.exit(1);
});
