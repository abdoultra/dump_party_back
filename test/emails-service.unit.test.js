import { beforeEach, describe, expect, it, vi } from "vitest";

const mockEnv = {
  EMAIL_TRANSPORT: "LOG",
};

const mockEmailDelivery = {
  create: vi.fn(),
  find: vi.fn(),
  countDocuments: vi.fn(),
};

const mockDeliverEmail = vi.fn();

vi.mock("../src/config/env.js", () => ({
  env: mockEnv,
}));

vi.mock("../src/modules/emails/email-delivery.model.js", () => ({
  EMAIL_STATUSES: {
    PENDING: "PENDING",
    LOGGED: "LOGGED",
    SENT: "SENT",
    FAILED: "FAILED",
  },
  EmailDelivery: mockEmailDelivery,
}));

vi.mock("../src/modules/emails/email.transport.js", () => ({
  deliverEmail: mockDeliverEmail,
}));

const { sendEmailSafely, listEmailDeliveries } = await import(
  "../src/modules/emails/emails.service.js"
);

describe("emails.service", () => {
  beforeEach(() => {
    mockEnv.EMAIL_TRANSPORT = "LOG";
    mockEmailDelivery.create.mockReset();
    mockEmailDelivery.find.mockReset();
    mockEmailDelivery.countDocuments.mockReset();
    mockDeliverEmail.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("cree une trace de livraison avant l'envoi", async () => {
    const delivery = createDelivery();
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockResolvedValue({ messageId: "log-1" });

    await sendEmailSafely(createEmailInput());

    expect(mockEmailDelivery.create).toHaveBeenCalledWith({
      type: "PASSWORD_RESET",
      recipient: "naomi@example.com",
      subject: "Reset password",
      transport: "LOG",
      resourceType: "USER",
      resourceId: "user-1",
    });
  });

  it("appelle le transport avec le destinataire final", async () => {
    const delivery = createDelivery();
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockResolvedValue({ messageId: "log-2" });

    await sendEmailSafely(createEmailInput());

    expect(mockDeliverEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "naomi@example.com",
        subject: "Reset password",
      }),
    );
  });

  it("marque une livraison LOG comme journalisee", async () => {
    const delivery = createDelivery();
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockResolvedValue({ messageId: "log-3" });

    const result = await sendEmailSafely(createEmailInput());

    expect(result).toBe(delivery);
    expect(delivery.status).toBe("LOGGED");
    expect(delivery.providerMessageId).toBe("log-3");
    expect(delivery.sentAt).toBeInstanceOf(Date);
    expect(delivery.save).toHaveBeenCalledOnce();
  });

  it("marque une livraison SMTP comme envoyee", async () => {
    mockEnv.EMAIL_TRANSPORT = "SMTP";
    const delivery = createDelivery();
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockResolvedValue({ messageId: "smtp-1" });

    await sendEmailSafely(createEmailInput());

    expect(delivery.status).toBe("SENT");
  });

  it("retourne null si la creation de la trace echoue", async () => {
    mockEmailDelivery.create.mockRejectedValue(new Error("database down"));

    const result = await sendEmailSafely(createEmailInput());

    expect(result).toBeNull();
    expect(mockDeliverEmail).not.toHaveBeenCalled();
  });

  it("marque la trace en echec si le transport echoue", async () => {
    const delivery = createDelivery();
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockRejectedValue(new Error("SMTP refused"));

    const result = await sendEmailSafely(createEmailInput());

    expect(result).toBeNull();
    expect(delivery.status).toBe("FAILED");
    expect(delivery.errorMessage).toBe("SMTP refused");
    expect(delivery.failedAt).toBeInstanceOf(Date);
    expect(delivery.save).toHaveBeenCalledOnce();
  });

  it("ignore l'echec de sauvegarde apres une erreur d'envoi", async () => {
    const delivery = createDelivery({
      save: vi
        .fn()
        .mockRejectedValueOnce(new Error("save failed")),
    });
    mockEmailDelivery.create.mockResolvedValue(delivery);
    mockDeliverEmail.mockRejectedValue(new Error("SMTP refused"));

    await expect(sendEmailSafely(createEmailInput())).resolves.toBeNull();
  });

  it("liste les livraisons sans filtre", async () => {
    const query = createQuery(["email-1"]);
    mockEmailDelivery.find.mockReturnValue(query);
    mockEmailDelivery.countDocuments.mockResolvedValue(1);

    const result = await listEmailDeliveries({ page: 1, limit: 10 });

    expect(mockEmailDelivery.find).toHaveBeenCalledWith({});
    expect(mockEmailDelivery.countDocuments).toHaveBeenCalledWith({});
    expect(result.items).toEqual(["email-1"]);
    expect(result.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      pages: 1,
    });
  });

  it("applique les filtres status et type", async () => {
    const query = createQuery([]);
    mockEmailDelivery.find.mockReturnValue(query);
    mockEmailDelivery.countDocuments.mockResolvedValue(0);

    await listEmailDeliveries({
      status: "FAILED",
      type: "PASSWORD_RESET",
      page: 2,
      limit: 5,
    });

    expect(mockEmailDelivery.find).toHaveBeenCalledWith({
      status: "FAILED",
      type: "PASSWORD_RESET",
    });
  });

  it("echappe les caracteres speciaux de la recherche", async () => {
    const query = createQuery([]);
    mockEmailDelivery.find.mockReturnValue(query);
    mockEmailDelivery.countDocuments.mockResolvedValue(0);

    await listEmailDeliveries({
      search: "naomi+test@example.com",
      page: 1,
      limit: 10,
    });

    const filter = mockEmailDelivery.find.mock.calls[0][0];
    expect(filter.$or).toHaveLength(2);
    expect(filter.$or[0].recipient).toBeInstanceOf(RegExp);
    expect(filter.$or[0].recipient.source).toBe(
      "naomi\\+test@example\\.com",
    );
  });
});

function createEmailInput() {
  return {
    recipient: "naomi@example.com",
    resourceType: "USER",
    resourceId: "user-1",
    template: {
      type: "PASSWORD_RESET",
      subject: "Reset password",
      text: "Reset your password",
      html: "<p>Reset your password</p>",
    },
  };
}

function createDelivery(overrides = {}) {
  return {
    status: "PENDING",
    save: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function createQuery(items) {
  return {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(items),
  };
}
