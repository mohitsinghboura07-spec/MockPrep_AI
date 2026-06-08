import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import interviewRouter from "./server/routes/interview";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up CORS as requested
  app.use(cors({ origin: "*" }));

  // Middleware for incoming JSON and bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "MockPrep AI Server running smoothly" });
  });

  // Mount AI generated mock interview routes
  app.use("/api", interviewRouter);

  // Serve static assets in production, otherwise boot Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving build production assets from: " + distPath);
  }

  // Global Error Handler for any unrouted or unhandled exceptions
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Global Server Error Captured:", err);
    res.status(500).json({
      error: "An unexpected server error occurred.",
      details: err.message || String(err),
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully engaged and running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical failure during mock server initialization:", err);
});
