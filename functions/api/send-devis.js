/**
 * Cloudflare Pages Function — POST /api/send-devis
 *
 * Relais d'envoi d'emails transactionnels pour le site BFT :
 *  1. Google Apps Script (gratuit, vraies pièces jointes PDF) — prioritaire.
 *  2. Repli Resend si APPS_SCRIPT échoue et RESEND_API_KEY est configurée.
 *
 * Variables d'environnement (Cloudflare Pages / .dev.vars) :
 *  - GOOGLE_SCRIPT_EMAIL_URL : URL /exec du Web App Apps Script.
 *  - RESEND_API_KEY          : clé API Resend (repli).
 *
 * Corps JSON attendu :
 *   { to_email, to_name, subject, html, text, pdf_filename, pdf_base64 }
 */

const APPS_SCRIPT_DEFAUT =
  "https://script.google.com/macros/s/AKfycbyJu1SzGu5fbeLfyTzb6dGCWRWRxUoU3kKFy8F4sj6IsDlcBD4FTNrlSCEAlmkjQ-zssw/exec";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function reponseJson(corps, statut = 200) {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return reponseJson({ success: false, error: "Corps JSON invalide." }, 400);
  }

  const { to_email, to_name, subject, html, text, pdf_filename, pdf_base64 } = payload || {};
  if (!to_email || !subject) {
    return reponseJson({ success: false, error: "to_email et subject sont requis." }, 400);
  }

  // Resend attend le base64 pur (sans le préfixe data:...;base64,).
  const base64 = pdf_base64
    ? (String(pdf_base64).includes(",") ? String(pdf_base64).split(",").pop() : String(pdf_base64))
    : null;

  const corpsAppsScript = JSON.stringify({
    to_email,
    to_name: to_name || "",
    subject,
    html: html || "",
    text: text || "",
    pdf_filename: pdf_filename || "devis.pdf",
    pdf_base64: base64,
  });

  // ---------- 1. Google Apps Script (prioritaire : gratuit + PDF joint) ----------
  const appsScriptUrl = env.GOOGLE_SCRIPT_EMAIL_URL || APPS_SCRIPT_DEFAUT;
  try {
    const reponse = await fetch(appsScriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: corpsAppsScript,
      redirect: "follow",
    });
    // Apps Script répond 200 (page HTML de confirmation) après redirection.
    if (reponse.ok) {
      return reponseJson({ success: true, canal: "apps-script" });
    }
    console.warn("[send-devis] Apps Script HTTP", reponse.status);
  } catch (erreur) {
    console.warn("[send-devis] Apps Script injoignable :", erreur);
  }

  // ---------- 2. Repli Resend ----------
  const apiKey = env.RESEND_API_KEY;
  if (apiKey) {
    const email = {
      from: "Brothers of Future Tech <onboarding@resend.dev>",
      reply_to: "btf.tecch@gmail.com",
      to: [to_email],
      subject,
      ...(html ? { html } : {}),
      ...(text ? { text } : {}),
    };
    if (base64) {
      email.attachments = [{ filename: pdf_filename || "devis.pdf", content: base64 }];
    }
    try {
      const reponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(email),
      });
      const data = await reponse.json().catch(() => ({}));
      if (!reponse.ok) {
        const detail = data?.message || data?.name || data?.error || `HTTP ${reponse.status}`;
        return reponseJson({ success: false, error: detail }, reponse.status);
      }
      return reponseJson({ success: true, id: data?.id, canal: "resend" });
    } catch (erreur) {
      return reponseJson({ success: false, error: String(erreur?.message || erreur) }, 502);
    }
  }

  return reponseJson(
    { success: false, error: "Apps Script et Resend indisponibles." },
    502
  );
}
