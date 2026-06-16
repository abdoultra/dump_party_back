import "dotenv/config";
import { z } from "zod";

const optionalEnvironmentString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/dump_party"),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  CORS_ORIGIN: z.string().min(1).default("*"),
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  API_PUBLIC_URL: z.url().default("http://localhost:3000"),
  MEDIA_STORAGE: z.enum(["LOCAL", "CLOUDINARY"]).default("LOCAL"),
  UPLOAD_DIR: z.string().min(1).default("uploads"),
  CLOUDINARY_CLOUD_NAME: optionalEnvironmentString,
  CLOUDINARY_API_KEY: optionalEnvironmentString,
  CLOUDINARY_API_SECRET: optionalEnvironmentString,
  WEB_APP_URL: z.url().default("http://localhost:5173"),
  EMAIL_TRANSPORT: z.enum(["LOG", "SMTP"]).default("LOG"),
  EMAIL_FROM: z
    .string()
    .min(3)
    .default("Dump Party <no-reply@dumpparty.local>"),
  SMTP_HOST: optionalEnvironmentString,
  SMTP_PORT: z.coerce.number().int().positive().max(65535).default(587),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  SMTP_USER: optionalEnvironmentString,
  SMTP_PASS: optionalEnvironmentString,
}).superRefine((environment, context) => {
  if (environment.MEDIA_STORAGE === "CLOUDINARY") {
    for (const field of [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ]) {
      if (!environment[field]) {
        context.addIssue({
          code: "custom",
          path: [field],
          message: `${field} is required with Cloudinary media storage`,
        });
      }
    }
  }

  if (environment.EMAIL_TRANSPORT !== "SMTP") return;

  for (const field of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"]) {
    if (!environment[field]) {
      context.addIssue({
        code: "custom",
        path: [field],
        message: `${field} is required with SMTP email transport`,
      });
    }
  }
});

const environmentInput = {
  ...process.env,
  JWT_SECRET:
    process.env.JWT_SECRET ??
    (process.env.NODE_ENV === "production"
      ? undefined
      : "development-secret-change-me-123456789"),
};

const parsedEnv = envSchema.safeParse(environmentInput);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:", parsedEnv.error.flatten().fieldErrors);
  throw new Error("Invalid environment configuration");
}

export const env = Object.freeze(parsedEnv.data);
