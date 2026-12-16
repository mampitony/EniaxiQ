/**
 * Cloudflare Pages Function — POST /api/send-devis
 *
 * Envoie un email transactionnel via l'API Resend (vraies pièces jointes PDF,
 * contrairement à EmailJS). Exige la variable RESEND_API_KEY configurée dans
 * Cloudflare Pages (Settings → Environment variables) ou dans .dev.vars en local.
 *
 * Corps JSON attendu :
 *   { to_email, to_name, subject, html, text, pdf_filename, pdf_base64 }
 */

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

  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    return reponseJson({ success: false, error: "RESEND_API_KEY non configurée." }, 500);
  }

  const email = {
    from: "Brothers of Future Tech <onboarding@resend.dev>",
    reply_to: "btf.tecch@gmail.com",
    to: [to_email],
    subject,
    ...(html ? { html } : {}),
    ...(text ? { text } : {}),
  };

  // Resend attend le base64 pur (sans le préfixe data:...;base64,).
  if (pdf_base64) {
    const base64 = String(pdf_base64).includes(",")
      ? String(pdf_base64).split(",").pop()
      : String(pdf_base64);
    email.attachments = [
      { filename: pdf_filename || "devis.pdf", content: base64 },
    ];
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
    return reponseJson({ success: true, id: data?.id });
  } catch (erreur) {
    return reponseJson({ success: false, error: String(erreur?.message || erreur) }, 502);
  }
}
