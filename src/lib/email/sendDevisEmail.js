import emailjs from "@emailjs/browser";
import { genererPdfDataUri } from "@/lib/devisPdf";

// Identifiants EmailJS (surchargeables via variables d'environnement NEXT_PUBLIC_*).
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_znaj1zv";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_c0g4gxj";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "Zt1KB1_QyC60C9YHh";

// Google Apps Script (Web App) : envoi gratuit avec vraies pièces jointes PDF.
// Utilisé en direct depuis le navigateur quand /api/send-devis est absent
// (localhost, next dev) — mode "no-cors" obligatoire vers script.google.com.
const APPS_SCRIPT_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_EMAIL_URL ||
  "https://script.google.com/macros/s/AKfycbyJu1SzGu5fbeLfyTzb6dGCWRWRxUoU3kKFy8F4sj6IsDlcBD4FTNrlSCEAlmkjQ-zssw/exec";

/**
 * Enveloppe HTML aux couleurs BFT (bleu nuit #0f172a + doré #f5b800) autour du
 * contenu HTML fourni par l'appelant. Utilisée pour les emails envoyés via
 * l'API Resend (/api/send-devis) qui accepte du vrai HTML.
 */
export function envelopperHtmlBft(contenuHtml, { en = false } = {}) {
  const titre = en ? "Brothers of Future Tech" : "Brothers of Future Tech";
  const sousTitre = en ? "Your document" : "Votre document";
  return `<!DOCTYPE html>
<html lang="${en ? "en" : "fr"}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:620px;margin:0 auto;padding:24px 12px;">
    <div style="background:#0f172a;border-radius:12px 12px 0 0;padding:22px 28px;border-bottom:3px solid #f5b800;">
      <div style="color:#f5b800;font-size:12px;letter-spacing:2px;font-weight:bold;">${titre}</div>
      <div style="color:#ffffff;font-size:20px;font-weight:bold;margin-top:6px;">${sousTitre}</div>
    </div>
    <div style="background:#ffffff;padding:28px;border:1px solid #e2e8f0;border-top:none;color:#1e293b;font-size:14px;line-height:1.6;">
      ${contenuHtml}
    </div>
    <div style="background:#0f172a;color:#94a3b8;font-size:12px;line-height:1.7;padding:18px 28px;border-radius:0 0 12px 12px;text-align:center;">
      <span style="color:#f5b800;font-weight:bold;">${titre}</span><br/>
      ${en ? "WhatsApp" : "WhatsApp"} : +261 34 33 863 55 · ${en ? "Email" : "Email"} : btf.tecch@gmail.com<br/>
      Antananarivo, Madagascar
    </div>
  </div>
</body>
</html>`;
}

function base64Pur(dataUri) {
  const brut = String(dataUri || "");
  return brut.includes(",") ? brut.split(",").pop() : brut;
}

/**
 * Envoie un email BFT avec le devis officiel joint en PDF.
 *
 * Stratégie : POST /api/send-devis (Cloudflare Pages Function → Resend,
 * vraies pièces jointes) ; si l'endpoint est injoignable (404 en dev local,
 * erreur réseau, 5xx), repli automatique sur EmailJS en texte brut.
 *
 * @param {object} options
 * @param {string} options.toEmail   Destinataire.
 * @param {string} options.toName    Nom affiché du destinataire.
 * @param {string} options.subject   Objet de l'email.
 * @param {string} options.text      Version texte brut (récapitulatif).
 * @param {string} [options.html]    Version HTML (enveloppée si nécessaire).
 * @param {object} [options.devis]   Objet devis passé à genererPdfDataUri()
 *                                   pour générer la pièce jointe PDF.
 * @param {string} [options.pdfFilename] Nom du fichier joint (défaut Devis_<numero>.pdf).
 * @returns {Promise<{canal: "resend"|"emailjs", ...}>}
 */
export async function envoyerEmailDevis({ toEmail, toName, subject, text, html, devis, pdfFilename }) {
  // 1. PDF officiel (si un devis est fourni).
  let pdfBase64 = null;
  let nomPdf = pdfFilename || null;
  if (devis) {
    try {
      pdfBase64 = base64Pur(await genererPdfDataUri(devis));
      nomPdf = pdfFilename || `Devis_${devis.numero || "BFT"}.pdf`;
    } catch (erreur) {
      console.warn("[sendDevisEmail] PDF indisponible, email envoyé sans pièce jointe.", erreur);
    }
  }

  // 2. Tentative via Cloudflare Pages Function → Resend.
  try {
    const reponse = await fetch("/api/send-devis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to_email: toEmail,
        to_name: toName || "",
        subject,
        html: html || "",
        text: text || "",
        pdf_filename: nomPdf,
        pdf_base64: pdfBase64,
      }),
    });
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    const data = await reponse.json().catch(() => ({}));
    if (data?.success === false) throw new Error(data.error || "send-devis refusé");
    return { canal: "resend", ...data };
  } catch (erreur) {
    console.warn("[sendDevisEmail] /api/send-devis indisponible.", erreur);
  }

  // 3. Repli direct Google Apps Script (localhost / next dev, sans Cloudflare).
  //    Content-Type "text/plain" + mode "no-cors" : la requête part cross-origin
  //    sans préflight ; Apps Script lit e.postData.contents comme du JSON.
  //    La réponse est opaque (type "opaque") : la résolution du fetch = succès.
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        to_email: toEmail,
        to_name: toName || "",
        subject,
        html: html || "",
        text: text || "",
        pdf_filename: nomPdf || "devis.pdf",
        pdf_base64: pdfBase64,
      }),
    });
    return { canal: "apps-script" };
  } catch (erreur) {
    console.warn("[sendDevisEmail] Apps Script injoignable, repli EmailJS.", erreur);
  }

  // 4. Dernier repli : EmailJS en texte brut (pas de pièce jointe possible).
  const resultat = await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    {
      to_email: toEmail,
      to_name: toName || "",
      subject,
      message: text || html || "",
    },
    { publicKey: EMAILJS_PUBLIC_KEY }
  );
  return { canal: "emailjs", ...resultat };
}
