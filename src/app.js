import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import { errorHandler } from "./common/middleware/error-handler.js";
import { notFoundHandler } from "./common/middleware/not-found.js";
import { env } from "./config/env.js";
import { apiRouter } from "./routes/index.js";

function getAllowedOrigins() {
  if (env.CORS_ORIGIN === "*") {
    return "*";
  }

  return env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
}

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);
  app.use(helmet());
  app.use(cors({ origin: getAllowedOrigins() }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(
    "/uploads",
    express.static(path.resolve(env.UPLOAD_DIR), {
      immutable: true,
      maxAge: "30d",
      fallthrough: true,
      setHeaders(response) {
        response.setHeader(
          "Cross-Origin-Resource-Policy",
          "cross-origin",
        );
      },
    }),
  );

  if (env.NODE_ENV !== "test") {
    app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
  }

  app.use("/api", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
