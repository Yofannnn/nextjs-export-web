import "server-only";
import { envReader } from "@/lib/env-reader";
import { sendMail } from "@/lib/mailer";
import { RfqFields } from "../schema";

export type RfqNotification = {
  reference: string;
  productName: string;
  locale: string;
  data: RfqFields;
};

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

function buildText({ reference, productName, locale, data }: RfqNotification): string {
  return [
    `New RFQ ${reference}`,
    "",
    `Product:        ${productName}`,
    `Volume:         ${data.volume || "-"}`,
    `Incoterm:       ${data.incoterm}`,
    `Destination:    ${data.country}`,
    `Order type:     ${data.frequency}`,
    `Payment terms:  ${data.paymentTerms}`,
    "",
    `Name:           ${data.fullName}`,
    `Company:        ${data.company}`,
    `Email:          ${data.email}`,
    `Phone/WhatsApp: ${data.phone}`,
    `Site language:  ${locale}`,
    "",
    "Notes / requirements:",
    data.message || "-",
    "",
    "Reply to this email to answer the buyer directly.",
  ].join("\n");
}

export async function sendRfqNotification(notification: RfqNotification): Promise<void> {
  await sendMail({
    to: envReader.array("RFQ_TO_EMAIL", []),
    replyTo: notification.data.email,
    subject: oneLine(`[RFQ] ${notification.reference} · ${notification.productName} · ${notification.data.company}`),
    text: buildText(notification),
  });
}
