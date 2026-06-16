import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("GET /api/health", () => {
  it("returns the API health status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        service: "dump-party-backend",
        status: "ok",
      },
    });
    expect(response.body.data.timestamp).toEqual(expect.any(String));
  });
});

describe("unknown route", () => {
  it("returns the standard 404 response", async () => {
    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        message: "Route not found: GET /api/does-not-exist",
      },
    });
  });
});

describe("authentication contracts", () => {
  it("rejects an invalid registration payload before database access", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "invalid",
      password: "short",
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        message: "Validation failed",
      },
    });
    expect(response.body.error.details).toEqual(expect.any(Array));
  });

  it("protects the current-user endpoint", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        message: "Authentication required",
      },
    });
  });

  it("forbids a client-only token from provider routes", async () => {
    const response = await request(app)
      .get("/api/providers/me")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("validates email verification payloads", async () => {
    const response = await request(app)
      .post("/api/auth/verify-email")
      .send({ token: "short" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("validates verification resend emails", async () => {
    const response = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: "invalid" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });
});

describe("catalog contracts", () => {
  it("validates provider identifiers", async () => {
    const response = await request(app).get("/api/providers/not-an-id");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("validates activity price ranges", async () => {
    const response = await request(app).get(
      "/api/activities?minPrice=not-a-number",
    );

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("protects activity creation", async () => {
    const response = await request(app).post("/api/activities").send({
      name: "Volley Ball",
      description: "Activite de groupe",
      price: 40,
      category: "Sport",
      city: "Massy",
    });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });
});

describe("media contracts", () => {
  it("protects image uploads", async () => {
    const response = await request(app)
      .post("/api/media/images")
      .field("purpose", "PROFILE");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("protects image deletion", async () => {
    const response = await request(app).delete(
      "/api/media/images/507f1f77bcf86cd799439011",
    );

    expect(response.status).toBe(401);
  });
});

describe("planning contracts", () => {
  it("protects event creation", async () => {
    const response = await request(app).post("/api/events").send({});

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("protects booking creation", async () => {
    const response = await request(app).post("/api/bookings").send({});

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("validates pack identifiers", async () => {
    const response = await request(app).get("/api/packs/not-an-id");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("protects pack administration", async () => {
    const response = await request(app).post("/api/packs").send({});

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });
});

describe("financial contracts", () => {
  it("protects payment creation", async () => {
    const response = await request(app).post("/api/payments").send({});

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("protects invoice listing", async () => {
    const response = await request(app).get("/api/invoices");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("validates invoice identifiers after authentication middleware", async () => {
    const response = await request(app)
      .get("/api/invoices/not-an-id")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("protects PDF invoice downloads", async () => {
    const response = await request(app).get(
      "/api/invoices/507f1f77bcf86cd799439011/download",
    );

    expect(response.status).toBe(401);
  });

  it("protects refund requests", async () => {
    const response = await request(app).post("/api/refunds").send({});

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("protects refund administration", async () => {
    const response = await request(app).get("/api/admin/refunds");

    expect(response.status).toBe(401);
  });
});

describe("landing page contracts", () => {
  it("validates public FAQ filters before database access", async () => {
    const response = await request(app).get("/api/faqs?search=x");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("validates public blog slugs before database access", async () => {
    const response = await request(app).get("/api/blog/Invalid_Slug");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("protects FAQ content administration", async () => {
    const listResponse = await request(app).get("/api/faqs/admin");
    const createResponse = await request(app).post("/api/faqs").send({});

    expect(listResponse.status).toBe(401);
    expect(createResponse.status).toBe(401);
  });

  it("protects blog content administration", async () => {
    const listResponse = await request(app).get("/api/blog/admin");
    const createResponse = await request(app).post("/api/blog").send({});

    expect(listResponse.status).toBe(401);
    expect(createResponse.status).toBe(401);
  });

  it("requires explicit newsletter consent", async () => {
    const response = await request(app)
      .post("/api/newsletter/subscriptions")
      .send({ email: "visitor@example.com", consent: false });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("silently accepts a newsletter honeypot submission", async () => {
    const response = await request(app)
      .post("/api/newsletter/subscriptions")
      .send({
        email: "bot@example.com",
        consent: true,
        website: "https://spam.example.com",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.message).toBe(
      "Newsletter subscription registered",
    );
  });

  it("requires privacy consent for contact messages", async () => {
    const response = await request(app)
      .post("/api/contact/messages")
      .send({
        firstName: "Naomi",
        email: "naomi@example.com",
        subject: "Question sur un pack",
        message: "Je souhaite obtenir davantage de renseignements.",
        privacyAccepted: false,
      });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("silently accepts a contact honeypot submission", async () => {
    const response = await request(app)
      .post("/api/contact/messages")
      .send({
        firstName: "Robot",
        email: "bot@example.com",
        subject: "Automated message",
        message: "This automated message should not be stored.",
        privacyAccepted: true,
        website: "https://spam.example.com",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.message).toBe("Contact message registered");
  });

  it("protects landing administration routes", async () => {
    const newsletterResponse = await request(app).get(
      "/api/admin/newsletter-subscriptions",
    );
    const contactResponse = await request(app).get(
      "/api/admin/contact-messages",
    );
    const emailResponse = await request(app).get("/api/admin/emails");

    expect(newsletterResponse.status).toBe(401);
    expect(contactResponse.status).toBe(401);
    expect(emailResponse.status).toBe(401);
  });
});

describe("security, review and administration contracts", () => {
  it("validates password reset payloads", async () => {
    const response = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "short", newPassword: "weak" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
  });

  it("protects review creation", async () => {
    const response = await request(app).post("/api/reviews").send({});

    expect(response.status).toBe(401);
  });

  it("protects the provider dashboard", async () => {
    const response = await request(app).get("/api/provider-dashboard");

    expect(response.status).toBe(401);
  });

  it("protects the administration", async () => {
    const response = await request(app).get("/api/admin/overview");

    expect(response.status).toBe(401);
  });

  it("protects the notification inbox", async () => {
    const response = await request(app).get("/api/notifications");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("protects the unread notification counter", async () => {
    const response = await request(app).get(
      "/api/notifications/unread-count",
    );

    expect(response.status).toBe(401);
  });

  it("protects notification updates", async () => {
    const response = await request(app).patch(
      "/api/notifications/read-all",
    );

    expect(response.status).toBe(401);
  });
});

describe("rate limiting contracts", () => {
  it("limits repeated invalid login attempts", async () => {
    let response;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      response = await request(app)
        .post("/api/auth/login")
        .send({ email: "invalid", password: "" });
    }

    expect(response.status).toBe(429);
    expect(response.body.error.message).toBe(
      "Too many login attempts, please try again later",
    );
    expect(response.headers["ratelimit-policy"]).toBeDefined();
  });
});
