import { asyncHandler } from "../../common/utils/async-handler.js";
import { generateInvoicePdf } from "./invoice-pdf.js";
import {
  getOwnInvoice,
  listOwnInvoices,
} from "./invoices.service.js";

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listOwnInvoices(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const getMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      invoice: await getOwnInvoice(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

export const downloadMine = asyncHandler(async (request, response) => {
  const invoice = await getOwnInvoice(
    request.auth.userId,
    request.validated.params.id,
  );
  const filename = `${invoice.invoiceNumber}.pdf`;
  const pdf = await generateInvoicePdf(invoice);

  response.setHeader("Content-Type", "application/pdf");
  response.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}"`,
  );
  response.setHeader("Content-Length", pdf.length);
  response.status(200).send(pdf);
});
