import { ContactMessage } from "./contact-message.model.js";
import { buildContactReceivedEmail } from "../emails/email.templates.js";
import { sendEmailSafely } from "../emails/emails.service.js";

export async function createContactMessage(input, requestMetadata) {
  const data = { ...input };
  delete data.privacyAccepted;
  delete data.website;

  const contactMessage = await ContactMessage.create({
    ...data,
    ...requestMetadata,
  });

  await sendEmailSafely({
    recipient: contactMessage.email,
    template: buildContactReceivedEmail({
      firstName: contactMessage.firstName,
      subject: contactMessage.subject,
    }),
    resourceType: "CONTACT_MESSAGE",
    resourceId: contactMessage._id,
  });

  return contactMessage;
}
