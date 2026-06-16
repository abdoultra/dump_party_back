import { randomInt } from "node:crypto";

export function createInvoiceNumber(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const time = String(date.getTime()).slice(-8);
  const random = String(randomInt(0, 10000)).padStart(4, "0");
  return `DP-${year}${month}${day}-${time}${random}`;
}

