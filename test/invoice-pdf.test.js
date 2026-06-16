import { describe, expect, it } from "vitest";
import { generateInvoicePdf } from "../src/modules/invoices/invoice-pdf.js";

describe("invoice PDF generation", () => {
  it("generates a valid PDF buffer", async () => {
    const pdf = await generateInvoicePdf(createInvoiceFixture());

    expect(Buffer.isBuffer(pdf)).toBe(true);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(2000);
    expect(pdf.toString("latin1")).toContain("%%EOF");
    expect(
      (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length,
    ).toBe(1);
  });

  it("supports invoices with enough lines to require several pages", async () => {
    const invoice = createInvoiceFixture();
    invoice.lines = Array.from({ length: 30 }, (_, index) => ({
      ...invoice.lines[0],
      activityName: `Activite numero ${index + 1}`,
      totalAmount: 100 + index,
    }));

    const pdf = await generateInvoicePdf(invoice);
    const content = pdf.toString("latin1");
    const pageCount = (content.match(/\/Type\s*\/Page\b/g) ?? []).length;

    expect(pageCount).toBeGreaterThan(1);
    expect(content).toContain("%%EOF");
  });
});

function createInvoiceFixture() {
  return {
    invoiceNumber: "DP-20260614-TEST",
    issuedAt: new Date("2026-06-14T10:00:00.000Z"),
    currency: "EUR",
    client: {
      firstName: "Naomi",
      lastName: "Martin",
      email: "naomi@example.com",
    },
    event: {
      title: "Soiree Dump Party",
    },
    payment: {
      paymentMethod: "CARD",
      paymentMethodLabel: "Visa se terminant par 4242",
      status: "SUCCEEDED",
      paidAt: new Date("2026-06-14T10:00:00.000Z"),
    },
    billingAddress: {
      street: "1 rue de Paris",
      postalCode: "75001",
      city: "Paris",
      country: "France",
    },
    lines: [
      {
        activityName: "Volley Ball",
        providerName: "Volley Massy",
        scheduledAt: new Date("2026-06-20T16:30:00.000Z"),
        quantity: 1,
        unitPrice: 100,
        totalAmount: 100,
      },
    ],
    subtotal: 100,
    taxAmount: 20,
    discountPercent: 10,
    discountAmount: 10,
    totalAmount: 110,
  };
}
