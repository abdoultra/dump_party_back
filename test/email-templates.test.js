import { describe, expect, it } from "vitest";
import {
  buildContactReceivedEmail,
  buildEmailVerificationEmail,
  buildNewsletterWelcomeEmail,
  buildPasswordResetEmail,
} from "../src/modules/emails/email.templates.js";

describe("transactional email templates", () => {
  it("builds a password reset link with an encoded token", () => {
    const email = buildPasswordResetEmail({
      firstName: "Naomi",
      token: "token with reserved characters & value",
    });

    expect(email.subject).toContain("mot de passe");
    expect(email.text).toContain(
      "token+with+reserved+characters+%26+value",
    );
    expect(email.html).toContain("expire dans 15 minutes");
  });

  it("escapes user-controlled contact values in HTML", () => {
    const email = buildContactReceivedEmail({
      firstName: "<script>alert(1)</script>",
      subject: "Question <importante>",
    });

    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).toContain("Question &lt;importante&gt;");
  });

  it("includes the newsletter unsubscribe token in its web link", () => {
    const email = buildNewsletterWelcomeEmail({
      unsubscribeToken: "abc123",
    });

    expect(email.text).toContain(
      "/newsletter/unsubscribe?token=abc123",
    );
  });

  it("builds an email verification link valid for the web client", () => {
    const email = buildEmailVerificationEmail({
      firstName: "Naomi",
      token: "verification-token",
    });

    expect(email.text).toContain(
      "/verify-email?token=verification-token",
    );
    expect(email.html).toContain("expire dans 24 heures");
  });
});
