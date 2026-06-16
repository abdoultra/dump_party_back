import { z } from "zod";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { User, USER_ROLES } from "../modules/users/user.model.js";

const inputSchema = z.object({
  ADMIN_EMAIL: z.email().transform((email) => email.toLowerCase()),
  ADMIN_PASSWORD: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
  ADMIN_FIRST_NAME: z.string().trim().min(1).max(100).default("Admin"),
  ADMIN_LAST_NAME: z.string().trim().min(1).max(100).default("Dump Party"),
});

async function run() {
  const input = inputSchema.parse(process.env);
  await connectDatabase(env.MONGODB_URI);

  let user = await User.findOne({ email: input.ADMIN_EMAIL }).select(
    "+tokenVersion +emailVerificationTokenHash +emailVerificationExpiresAt",
  );

  if (user) {
    user.role = USER_ROLES.ADMIN;
    user.isActive = true;
    user.password = input.ADMIN_PASSWORD;
    user.passwordChangedAt = new Date();
    user.tokenVersion += 1;
    user.emailVerificationPending = false;
    user.emailVerifiedAt ??= new Date();
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpiresAt = undefined;
    await user.save();
    console.log(`Existing account promoted to ADMIN: ${user.email}`);
    return;
  }

  user = await User.create({
    firstName: input.ADMIN_FIRST_NAME,
    lastName: input.ADMIN_LAST_NAME,
    email: input.ADMIN_EMAIL,
    password: input.ADMIN_PASSWORD,
    role: USER_ROLES.ADMIN,
    emailVerifiedAt: new Date(),
    emailVerificationPending: false,
  });
  console.log(`ADMIN account created: ${user.email}`);
}

run()
  .catch((error) => {
    console.error("Unable to create the administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
