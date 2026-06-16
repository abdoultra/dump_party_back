import PDFDocument from "pdfkit";

const COLORS = Object.freeze({
  prune: "#612D53",
  champagne: "#E3CCA4",
  soft: "#F5F6F8",
  text: "#202020",
  muted: "#6B6B6B",
  line: "#D9D9D9",
  white: "#FFFFFF",
});

export function generateInvoicePdf(invoice) {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({
      size: "A4",
      margins: { top: 46, right: 46, bottom: 54, left: 46 },
      info: {
        Title: `Facture ${invoice.invoiceNumber}`,
        Author: "Dump Party",
        Subject: "Facture de reservation Dump Party",
      },
    });
    const chunks = [];

    document.on("data", (chunk) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);

    drawHeader(document, invoice);
    drawParties(document, invoice);
    drawEvent(document, invoice);
    drawLines(document, invoice);
    drawTotals(document, invoice);
    drawPayment(document, invoice);
    drawFooter(document, invoice);
    document.end();
  });
}

function drawHeader(document, invoice) {
  document
    .roundedRect(46, 46, 503, 82, 14)
    .fill(COLORS.prune);

  document
    .fillColor(COLORS.champagne)
    .font("Helvetica-Bold")
    .fontSize(24)
    .text("DUMP PARTY", 66, 67);

  document
    .fillColor(COLORS.white)
    .font("Helvetica")
    .fontSize(9)
    .text("Tourner la page, un moment a la fois.", 67, 98);

  document
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .fontSize(16)
    .text("FACTURE", 388, 66, { width: 140, align: "right" });

  document
    .font("Helvetica")
    .fontSize(9)
    .text(invoice.invoiceNumber, 388, 94, {
      width: 140,
      align: "right",
    });
}

function drawParties(document, invoice) {
  const top = 154;
  drawLabel(document, "EMETTEUR", 46, top);
  drawLabel(document, "FACTURE A", 306, top);

  document
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("Dump Party", 46, top + 22);
  document
    .font("Helvetica")
    .fontSize(9)
    .text("Plateforme de reservation d'experiences", 46, top + 40)
    .text("dumpparty@gmail.com", 46, top + 55);

  const client = invoice.client;
  const address = invoice.billingAddress;
  document
    .font("Helvetica-Bold")
    .fontSize(11)
    .text(`${client.firstName} ${client.lastName}`, 306, top + 22);
  document
    .font("Helvetica")
    .fontSize(9)
    .text(client.email, 306, top + 40)
    .text(address.street, 306, top + 55)
    .text(`${address.postalCode} ${address.city}`, 306, top + 70)
    .text(address.country, 306, top + 85);
}

function drawEvent(document, invoice) {
  const top = 278;
  document
    .roundedRect(46, top, 503, 58, 8)
    .fill(COLORS.soft);
  document
    .fillColor(COLORS.muted)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("EVENEMENT", 60, top + 12)
    .text("DATE D'EMISSION", 350, top + 12);
  document
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(invoice.event.title, 60, top + 29, { width: 265 })
    .text(formatDate(invoice.issuedAt), 350, top + 29, {
      width: 180,
    });
}

function drawLines(document, invoice) {
  let y = 365;
  drawTableHeader(document, y);
  y += 28;

  for (const line of invoice.lines) {
    const rowHeight = 50;
    y = ensureSpace(document, y, rowHeight + 145);

    document
      .fillColor(COLORS.text)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(line.activityName, 56, y + 8, { width: 205 });
    document
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(8)
      .text(line.providerName, 56, y + 24, { width: 205 })
      .text(formatDateTime(line.scheduledAt), 270, y + 9, {
        width: 86,
      });
    document
      .fillColor(COLORS.text)
      .fontSize(9)
      .text(String(line.quantity), 364, y + 9, {
        width: 42,
        align: "center",
      })
      .text(formatMoney(line.unitPrice, invoice.currency), 411, y + 9, {
        width: 61,
        align: "right",
      })
      .font("Helvetica-Bold")
      .text(formatMoney(line.totalAmount, invoice.currency), 477, y + 9, {
        width: 62,
        align: "right",
      });

    document
      .moveTo(46, y + rowHeight)
      .lineTo(549, y + rowHeight)
      .strokeColor(COLORS.line)
      .lineWidth(0.6)
      .stroke();
    y += rowHeight;
  }

  document.y = y + 18;
}

function drawTableHeader(document, y) {
  document.rect(46, y, 503, 28).fill(COLORS.prune);
  document
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("PRESTATION", 56, y + 10, { width: 205 })
    .text("DATE", 270, y + 10, { width: 86 })
    .text("QTE", 364, y + 10, { width: 42, align: "center" })
    .text("PRIX", 411, y + 10, { width: 61, align: "right" })
    .text("TOTAL", 477, y + 10, { width: 62, align: "right" });
}

function drawTotals(document, invoice) {
  const top = ensureSpace(document, document.y, 145);
  const labelX = 342;
  const valueX = 444;

  drawTotalRow(
    document,
    "Sous-total",
    formatMoney(invoice.subtotal, invoice.currency),
    labelX,
    valueX,
    top,
  );
  drawTotalRow(
    document,
    "Taxe",
    formatMoney(invoice.taxAmount, invoice.currency),
    labelX,
    valueX,
    top + 20,
  );
  drawTotalRow(
    document,
    `Remise (${invoice.discountPercent} %)`,
    `-${formatMoney(invoice.discountAmount, invoice.currency)}`,
    labelX,
    valueX,
    top + 40,
  );

  document
    .roundedRect(332, top + 67, 217, 42, 8)
    .fill(COLORS.champagne);
  document
    .fillColor(COLORS.prune)
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("TOTAL", 347, top + 83)
    .fontSize(13)
    .text(formatMoney(invoice.totalAmount, invoice.currency), 432, top + 81, {
      width: 100,
      align: "right",
    });

  document.y = top + 128;
}

function drawPayment(document, invoice) {
  document.y = ensureSpace(document, document.y, 90);
  const payment = invoice.payment;
  const top = document.y;
  drawLabel(document, "PAIEMENT", 46, top);

  const method =
    payment.paymentMethodLabel || payment.paymentMethod || "Non renseigne";
  document
    .fillColor(COLORS.text)
    .font("Helvetica")
    .fontSize(9)
    .text(`Methode : ${method}`, 46, top + 22)
    .text(`Statut : ${translatePaymentStatus(payment.status)}`, 46, top + 38)
    .text(`Paye le : ${formatDateTime(payment.paidAt)}`, 46, top + 54);
}

function drawFooter(document, invoice) {
  const footerY =
    document.page.height - document.page.margins.bottom - 14;
  document
    .moveTo(46, footerY - 14)
    .lineTo(549, footerY - 14)
    .strokeColor(COLORS.line)
    .lineWidth(0.6)
    .stroke();
  document
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(7.5)
    .text(
      `Facture ${invoice.invoiceNumber} - Document genere par Dump Party`,
      46,
      footerY,
      { width: 503, align: "center", lineBreak: false },
    );
}

function drawLabel(document, text, x, y) {
  document
    .fillColor(COLORS.prune)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text(text, x, y);
}

function drawTotalRow(document, label, value, labelX, valueX, y) {
  document
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(9)
    .text(label, labelX, y, { width: 96 })
    .fillColor(COLORS.text)
    .text(value, valueX, y, { width: 95, align: "right" });
}

function ensureSpace(document, y, requiredHeight) {
  const availableBottom = document.page.height - 70;
  if (y + requiredHeight <= availableBottom) return y;
  document.addPage();
  drawTableHeader(document, 56);
  return 96;
}

function formatMoney(value, currency) {
  return `${Number(value).toFixed(2)} ${currency}`;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}

function formatDateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}

function translatePaymentStatus(status) {
  return (
    {
      SUCCEEDED: "Paye",
      REFUNDED: "Rembourse",
      PENDING: "En attente",
      FAILED: "Echoue",
    }[status] ?? status
  );
}
