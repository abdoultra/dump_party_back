import { env } from "../../config/env.js";
import { EMAIL_TYPES } from "./email-delivery.model.js";

export function buildPasswordResetEmail({ firstName, token }) {
  const resetUrl = buildWebUrl("/reset-password", { token });
  return {
    type: EMAIL_TYPES.PASSWORD_RESET,
    subject: "Reinitialisation de votre mot de passe Dump Party",
    text: [
      `Bonjour ${firstName},`,
      "",
      "Vous avez demande la reinitialisation de votre mot de passe.",
      `Utilisez ce lien dans les 15 prochaines minutes : ${resetUrl}`,
      "",
      "Si vous n'etes pas a l'origine de cette demande, ignorez cet email.",
    ].join("\n"),
    html: layout(
      "Reinitialisation du mot de passe",
      `<p>Bonjour ${escapeHtml(firstName)},</p>
       <p>Vous avez demande la reinitialisation de votre mot de passe.</p>
       ${button("Choisir un nouveau mot de passe", resetUrl)}
       <p>Ce lien expire dans 15 minutes.</p>
       <p>Si vous n'etes pas a l'origine de cette demande, ignorez cet email.</p>`,
    ),
  };
}

export function buildEmailVerificationEmail({ firstName, token }) {
  const verificationUrl = buildWebUrl("/verify-email", { token });
  return {
    type: EMAIL_TYPES.EMAIL_VERIFICATION,
    subject: "Verifiez votre adresse email Dump Party",
    text: [
      `Bonjour ${firstName},`,
      "",
      "Confirmez votre adresse email pour activer votre compte Dump Party.",
      `Utilisez ce lien dans les 24 prochaines heures : ${verificationUrl}`,
    ].join("\n"),
    html: layout(
      "Verification de votre adresse email",
      `<p>Bonjour ${escapeHtml(firstName)},</p>
       <p>Confirmez votre adresse email pour activer votre compte Dump Party.</p>
       ${button("Verifier mon adresse email", verificationUrl)}
       <p>Ce lien expire dans 24 heures.</p>`,
    ),
  };
}

export function buildContactReceivedEmail({ firstName, subject }) {
  return {
    type: EMAIL_TYPES.CONTACT_RECEIVED,
    subject: "Nous avons bien recu votre message",
    text: [
      `Bonjour ${firstName},`,
      "",
      `Votre message concernant "${subject}" a bien ete recu.`,
      "L'equipe Dump Party vous repondra prochainement.",
    ].join("\n"),
    html: layout(
      "Message bien recu",
      `<p>Bonjour ${escapeHtml(firstName)},</p>
       <p>Votre message concernant <strong>${escapeHtml(subject)}</strong> a bien ete recu.</p>
       <p>L'equipe Dump Party vous repondra prochainement.</p>`,
    ),
  };
}

export function buildNewsletterWelcomeEmail({ unsubscribeToken }) {
  const unsubscribeUrl = buildWebUrl("/newsletter/unsubscribe", {
    token: unsubscribeToken,
  });
  return {
    type: EMAIL_TYPES.NEWSLETTER_WELCOME,
    subject: "Bienvenue dans la newsletter Dump Party",
    text: [
      "Bienvenue dans la newsletter Dump Party.",
      "",
      "Vous recevrez nos actualites, conseils et nouvelles prestations.",
      `Se desabonner : ${unsubscribeUrl}`,
    ].join("\n"),
    html: layout(
      "Bienvenue chez Dump Party",
      `<p>Vous recevrez nos actualites, conseils et nouvelles prestations.</p>
       <p><a href="${escapeHtml(unsubscribeUrl)}">Se desabonner</a></p>`,
    ),
  };
}

function buildWebUrl(path, parameters) {
  const url = new URL(path, env.WEB_APP_URL);
  for (const [name, value] of Object.entries(parameters)) {
    url.searchParams.set(name, value);
  }
  return url.toString();
}

function layout(title, content) {
  return `<!doctype html>
<html lang="fr">
  <body style="margin:0;background:#F5F6F8;font-family:Arial,sans-serif;color:#222">
    <div style="max-width:620px;margin:0 auto;padding:32px 20px">
      <div style="background:#612D53;color:#fff;padding:24px;border-radius:16px 16px 0 0">
        <strong style="font-size:22px">Dump Party</strong>
      </div>
      <div style="background:#fff;padding:28px;border-radius:0 0 16px 16px">
        <h1 style="font-size:24px;color:#612D53">${escapeHtml(title)}</h1>
        ${content}
      </div>
    </div>
  </body>
</html>`;
}

function button(label, url) {
  return `<p style="margin:28px 0">
    <a href="${escapeHtml(url)}" style="background:#612D53;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">
      ${escapeHtml(label)}
    </a>
  </p>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
