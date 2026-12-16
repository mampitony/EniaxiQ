// Génération du devis PDF côté client (compatible `output: "export"`).
// Utilise jsPDF en import dynamique pour ne pas alourdir le bundle initial.

const MARGE = 16;
const LARGEUR = 210 - MARGE * 2;
const MAX_Y = 285;

// Palette officielle Brothers of Future Tech.
const NAVY = [2, 8, 23];        // #020817 bleu nuit
const NAVY_2 = [15, 23, 42];    // #0f172a
const BLEU = [29, 99, 220];     // #1d63dc bleu royal
const BLEU_CLAIR = [147, 197, 253]; // #93c5fd
const OR = [245, 184, 0];       // #f5b800 or doré
const OR_FONCE = [180, 83, 9];  // #b45309
const GRIS = [100, 116, 139];   // #64748b gris ardoise
const GRIS_CLAIR = [203, 213, 225]; // #cbd5e1 — labels du bloc méta sur fond navy
const FOND = [248, 250, 252];   // #f8fafc
const LIGNE = [226, 232, 240];  // #e2e8f0

const COORDONNEES = {
  site: "https://bft-tech.pages.dev",
  email: "btf.tecch@gmail.com",
  telephone: "+261 34 33 863 55",
};

const TAUX_TVA = 0.2; // TVA Madagascar 20 %

export const LIBELLES_DEVIS = {
  fr: {
    titre: "DEVIS",
    badgeDevis: "DEVIS OFFICIEL",
    sousTitre: "Brothers of Future Tech — Services IT, Cloud & Cybersécurité",
    numero: "N° de devis",
    date: "Date d'émission",
    validite: "Validité",
    factureA: "Facturé à",
    perimetre: "Périmètre & service demandé",
    entreprise: "Entreprise",
    email: "Email",
    telephone: "Téléphone",
    serviceDemande: "Service demandé",
    designation: "Désignation",
    quantite: "Qté",
    prixUnitaire: "Prix unit. HT",
    totalCol: "Total HT",
    totalHt: "Total HT",
    tva: "TVA 20 %",
    totalTtc: "Total TTC",
    message: "Message d'accompagnement",
    slaTitre: "Engagements de service (SLA)",
    sla: [
      "Incident critique : prise en charge sous 30 minutes",
      "Demande prioritaire : réponse sous 2 heures",
      "Demande standard : réponse sous 4 heures",
      "Support et maintenance selon l'offre souscrite",
    ],
    conditionsTitre: "Conditions commerciales",
    conditions: [
      "Devis valable 30 jours à compter de sa date d'émission.",
      "Montants exprimés hors taxes ; TVA de 20 % appliquée à Madagascar.",
      "Acompte de 50 % à la commande, solde à la livraison ou à la fin de mois.",
      "Paiement par virement bancaire, Mobile Money ou chèque.",
      "Les prestations démarrent après validation écrite du devis.",
    ],
    signatureTitre: "Bon pour accord",
    signatureClient: "Signature & cachet du client",
    signatureDate: "Fait à ____________________, le ______________",
    pourBft: "Pour Brothers of Future Tech",
    piedPage: "Brothers of Future Tech — IT Services, Cloud & Cybersecurity",
  },
  en: {
    titre: "QUOTE",
    badgeDevis: "OFFICIAL QUOTE",
    sousTitre: "Brothers of Future Tech — IT Services, Cloud & Cybersecurity",
    numero: "Quote no.",
    date: "Issue date",
    validite: "Validity",
    factureA: "Billed to",
    perimetre: "Scope & requested service",
    entreprise: "Company",
    email: "Email",
    telephone: "Phone",
    serviceDemande: "Requested service",
    designation: "Description",
    quantite: "Qty",
    prixUnitaire: "Unit price excl. tax",
    totalCol: "Total excl. tax",
    totalHt: "Total excl. tax",
    tva: "VAT 20%",
    totalTtc: "Total incl. tax",
    message: "Cover message",
    slaTitre: "Service Level Agreements (SLA)",
    sla: [
      "Critical incident: response within 30 minutes",
      "High-priority request: response within 2 hours",
      "Standard request: response within 4 hours",
      "Support & maintenance as per subscribed plan",
    ],
    conditionsTitre: "Commercial terms",
    conditions: [
      "Quote valid for 30 days from its issue date.",
      "Amounts exclude tax; 20% VAT applies in Madagascar.",
      "50% deposit on order, balance on delivery or month-end.",
      "Payment by bank transfer, Mobile Money or cheque.",
      "Services start after written acceptance of this quote.",
    ],
    signatureTitre: "Accepted and agreed",
    signatureClient: "Client signature & stamp",
    signatureDate: "Done at ____________________, on ______________",
    pourBft: "For Brothers of Future Tech",
    piedPage: "Brothers of Future Tech — IT Services, Cloud & Cybersecurity",
  },
};

let logoCache = null;

async function chargerLogo() {
  if (logoCache !== null) return logoCache;
  try {
    const reponse = await fetch("/icon.png");
    if (!reponse.ok) throw new Error("logo introuvable");
    const blob = await reponse.blob();
    logoCache = await new Promise((resoudre, rejeter) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resoudre(lecteur.result);
      lecteur.onerror = rejeter;
      lecteur.readAsDataURL(blob);
    });
  } catch {
    logoCache = false;
  }
  return logoCache;
}

function formaterMontant(montant, devise, langue) {
  // Intl fr-FR injecte des espaces insécables (\u00A0 / \u202F) que jsPDF
  // affiche mal ("5/290,00 €") : on les remplace par une espace normale.
  return new Intl.NumberFormat(langue === "en" ? "en-US" : "fr-FR", {
    style: "currency",
    currency: devise,
    maximumFractionDigits: 2,
  }).format(montant).replace(/[\u00A0\u202F]/g, " ");
}

function formaterDate(date, langue) {
  return new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function sautsDeLigne(doc, texte, largeur) {
  return doc.splitTextToSize(String(texte ?? "").trim() || "—", largeur);
}

/**
 * Nettoie un libellé de service venant de la base (souvent en MAJUSCULES et
 * préfixé d'un numéro "01 —") : casse de phrase + acronymes IT, et découpe
 * les services joints par " + " en segments séparés par " • ".
 * Borné à ~160 caractères pour tenir dans la carte périmètre.
 */
function formaterLibelleDevis(brut) {
  const nettoyer = (segment) => {
    let t = String(segment ?? "")
      .replace(/^\d+\s*[·•\-–.:]?\s*/g, "")
      .trim()
      .toLowerCase();
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return t
      .replace(/\bit\b/g, "IT")
      .replace(/\bmicrosoft 365\b/g, "Microsoft 365")
      .replace(/\bcloud\b/g, "Cloud");
  };
  const segments = String(brut ?? "")
    .split(/\s+\+\s+/)
    .map(nettoyer)
    .filter(Boolean);
  const joint = segments.length > 1 ? segments.join(" • ") : nettoyer(brut);
  return joint.length > 160 ? `${joint.slice(0, 157).trimEnd()}…` : joint;
}

function nouvellePageSiBesoin(doc, hauteurRequise, y) {
  if (y + hauteurRequise > MAX_Y) {
    doc.addPage();
    return MARGE;
  }
  return y;
}

function dessinerPiedPage(doc, langue, numeroPage) {
  doc.setFontSize(7.5);
  doc.setTextColor(GRIS[0], GRIS[1], GRIS[2]);
  doc.text(COORDONNEES.site, MARGE, 292);
  doc.text(`${LIBELLES_DEVIS[langue].piedPage} — ${numeroPage}`, 210 - MARGE, 292, { align: "right" });
}

/**
 * Génère et télécharge le PDF du devis.
 * @param {object} devis
 * @param {"fr"|"en"} devis.langue
 * @param {"EUR"|"USD"} devis.devise
 * @param {string} devis.numero
 * @param {Date} devis.date
 * @param {number} devis.validiteJours
 * @param {object} devis.client { nom, entreprise, email, telephone }
 * @param {string} [devis.serviceTitre]
 * @param {Array<{designation:string, quantite:number, prixUnitaire:number}>} devis.lignes
 * @param {string} [devis.message]
 * @param {number} [devis.tauxTva] 0 = facturation HT internationale (défaut : 20 %)
 * @param {string} [devis.sloganConfiance] slogan affiché en italique au-dessus de la signature
 */
export async function construireDocDevis(devis) {
  const { jsPDF } = await import("jspdf");
  const langue = devis.langue === "en" ? "en" : "fr";
  const L = LIBELLES_DEVIS[langue];
  const devise = devis.devise === "USD" ? "USD" : "EUR";
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const lignes = (devis.lignes ?? []).map((ligne) => {
    const quantite = Math.max(0, Number(ligne.quantite) || 0);
    const prix = Math.max(0, Number(ligne.prixUnitaire) || 0);
    return { designation: formaterLibelleDevis(ligne.designation) || "—", quantite, prix, total: quantite * prix };
  });
  const totalHt = lignes.reduce((somme, l) => somme + l.total, 0);
  // TVA paramétrable : 0 = facturation internationale hors taxes ;
  // absent = 20 % (Madagascar) pour compatibilité avec les anciens appels.
  const tauxTva = devis?.tauxTva === 0 ? 0 : TAUX_TVA;
  const tva = totalHt * tauxTva;
  const totalTtc = totalHt + tva;
  const libelleTva = tauxTva === 0
    ? (langue === "en" ? "VAT 0%" : "TVA 0 %")
    : L.tva;
  const fmt = (m) => formaterMontant(m, devise, langue);

  // ================= EN-TÊTE : bandeau bleu nuit pleine largeur =================
  const HAUTEUR_ENTETE = 42;
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, 210, HAUTEUR_ENTETE, "F");
  // Liseré doré de 2 mm en bas du bandeau.
  doc.setFillColor(...OR);
  doc.rect(0, HAUTEUR_ENTETE, 210, 2, "F");

  const logo = await chargerLogo();
  let xTexte = MARGE + 17;
  if (logo) {
    try {
      doc.addImage(logo, "PNG", MARGE, 9, 14, 14);
    } catch {
      xTexte = MARGE;
    }
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text("BROTHERS OF FUTURE TECH", xTexte, 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...BLEU_CLAIR);
  doc.text(L.sousTitre, xTexte, 20.5);
  doc.setFontSize(7.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${COORDONNEES.site}  •  ${COORDONNEES.email}  •  ${COORDONNEES.telephone}`,
    xTexte, 26
  );

  // Badge doré "DEVIS OFFICIEL" / "OFFICIAL QUOTE".
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  const badgeTexte = L.badgeDevis;
  const badgeL = doc.getTextWidth(badgeTexte) + 9;
  const badgeX = 210 - MARGE - badgeL;
  doc.setFillColor(...OR);
  doc.roundedRect(badgeX, 7, badgeL, 6, 2, 2, "F");
  doc.setTextColor(...NAVY);
  doc.text(badgeTexte, badgeX + badgeL / 2, 11.2, { align: "center" });

  // Bloc méta blanc/translucide : n°, date, validité.
  const metaX = 118;
  const metaW = 210 - MARGE - metaX;
  const metaY = 16;
  const metaH = 23;
  doc.setFillColor(...NAVY_2);
  doc.setDrawColor(...OR);
  doc.setLineWidth(0.3);
  doc.roundedRect(metaX, metaY, metaW, metaH, 2, 2, "FD");
  const metas = [
    [L.numero, String(devis.numero)],
    [L.date, formaterDate(devis.date, langue)],
    [L.validite, `${devis.validiteJours} ${langue === "en" ? "days" : "jours"}`],
  ];
  metas.forEach(([label, valeur], i) => {
    const yy = metaY + 6.5 + i * 5.6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...GRIS_CLAIR);
    doc.text(label, metaX + 3.5, yy);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.text(String(valeur), metaX + metaW - 3.5, yy, { align: "right" });
  });

  let y = HAUTEUR_ENTETE + 7;

  // ================= CARTES CLIENT & PÉRIMÈTRE (2 colonnes, hauteur dynamique) =================
  const carteW = (LARGEUR - 6) / 2;
  const contenuW = carteW - 10;

  // Carte gauche : client.
  const lignesClient = [
    { texte: devis.client?.nom || "—", gras: true, taille: 10.5 },
    ...(devis.client?.entreprise ? [{ texte: devis.client.entreprise, gras: false, taille: 8.5 }] : []),
    ...(devis.client?.email ? [{ texte: devis.client.email, gras: false, taille: 8 }] : []),
    ...(devis.client?.telephone ? [{ texte: devis.client.telephone, gras: false, taille: 8 }] : []),
  ];
  const hClient = 11 + lignesClient.reduce((s, l) => s + (l.gras ? 5.4 : 4.4), 0) + 3;

  // Carte droite : résumé technique du besoin (3 lignes max), libellés
  // nettoyés (fini le pavé "SERVICES + SERVICES" en majuscules).
  const perimetreBrut = String(
    devis.perimetre || devis.serviceTitre ||
    (lignes.length ? `${lignes.length} prestation${lignes.length > 1 ? "s" : ""}` : "—")
  ).trim();
  const perimetreSource = formaterLibelleDevis(perimetreBrut) || "—";
  const lignesPerimetre = sautsDeLigne(doc, perimetreSource, contenuW).slice(0, 3);
  const hPerimetre = 11 + lignesPerimetre.length * 4.4 + 3;

  const hCartes = Math.max(hClient, hPerimetre, 24);

  function dessinerCarte(x, titre, contenu) {
    doc.setFillColor(...FOND);
    doc.setDrawColor(...LIGNE);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, carteW, hCartes, 2.5, 2.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...GRIS);
    doc.text(titre, x + 5, y + 7);
    let yy = y + 13;
    contenu(yy);
  }

  // Contenu carte client.
  dessinerCarte(MARGE, L.factureA.toUpperCase(), () => {
    let yy = y + 13;
    lignesClient.forEach((l) => {
      const wrapped = sautsDeLigne(doc, l.texte, contenuW);
      doc.setFont("helvetica", l.gras ? "bold" : "normal");
      doc.setFontSize(l.taille);
      doc.setTextColor(...NAVY);
      doc.text(wrapped, MARGE + 5, yy + 2.5);
      yy += l.gras ? 5.6 : 4.6;
    });
  });

  // Contenu carte périmètre.
  dessinerCarte(MARGE + carteW + 6, L.perimetre.toUpperCase(), () => {
    let yy = y + 13;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    lignesPerimetre.forEach((ligneTexte) => {
      doc.text(ligneTexte, MARGE + carteW + 6 + 5, yy + 2.5);
      yy += 4.6;
    });
    if (sautsDeLigne(doc, perimetreSource, contenuW).length > 3) {
      doc.setTextColor(...GRIS);
      doc.text("…", MARGE + carteW + 6 + 5, yy + 2);
    }
  });

  y += hCartes + 7;

  // ================= TABLEAU DES PRESTATIONS =================
  const colX = [MARGE, MARGE + 92, MARGE + 112, MARGE + 142, 210 - MARGE];
  const hauteurs = lignes.map((l) =>
    Math.max(8, sautsDeLigne(doc, l.designation, colX[1] - colX[0] - 4).length * 4.3 + 3)
  );
  const hauteurLignes = hauteurs.reduce((a, b) => a + b, 0);
  y = nouvellePageSiBesoin(doc, 10 + hauteurLignes + 34, y);

  // En-tête du tableau : bleu nuit, texte blanc.
  doc.setFillColor(...NAVY);
  doc.rect(MARGE, y, LARGEUR, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(L.designation, colX[0] + 2.5, y + 5.4);
  doc.text(L.quantite, colX[1] + 2, y + 5.4);
  doc.text(L.prixUnitaire, colX[2] + 2, y + 5.4);
  doc.text(L.totalCol, colX[3] + 2, y + 5.4);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  lignes.forEach((ligne, i) => {
    const h = hauteurs[i];
    y = nouvellePageSiBesoin(doc, h + 14, y);
    // Ligne alternée très douce.
    if (i % 2 === 1) {
      doc.setFillColor(...FOND);
      doc.rect(MARGE, y, LARGEUR, h, "F");
    }
    const texte = sautsDeLigne(doc, ligne.designation, colX[1] - colX[0] - 4);
    doc.setTextColor(...NAVY);
    doc.text(texte, colX[0] + 2.5, y + 5);
    doc.text(String(ligne.quantite), colX[1] + 2, y + 5);
    doc.text(fmt(ligne.prix), colX[2] + 2, y + 5);
    doc.text(fmt(ligne.total), colX[3] + 2, y + 5);
    doc.setDrawColor(...LIGNE);
    doc.setLineWidth(0.15);
    doc.line(MARGE, y + h, 210 - MARGE, y + h);
    y += h;
  });

  y += 5;

  // ================= BLOC TOTAUX (encadré 85 mm aligné à droite) =================
  const totW = 85;
  const totX = 210 - MARGE - totW;
  const hTtc = 9;
  const hBlocTotaux = 6 + 6.5 + hTtc + 3;
  y = nouvellePageSiBesoin(doc, hBlocTotaux + 4, y);

  doc.setDrawColor(...LIGNE);
  doc.setLineWidth(0.3);
  doc.roundedRect(totX, y, totW, hBlocTotaux, 2, 2, "S");

  // Total HT
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  doc.text(L.totalHt, totX + 4, y + 5.6);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...NAVY);
  doc.text(fmt(totalHt), totX + totW - 4, y + 5.6, { align: "right" });

  // TVA — séparée par un trait fin.
  const yTva = y + 6;
  doc.setDrawColor(...LIGNE);
  doc.setLineWidth(0.2);
  doc.line(totX + 3, yTva, totX + totW - 3, yTva);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  doc.text(libelleTva, totX + 4, yTva + 5.2);
  doc.setTextColor(...NAVY);
  doc.text(fmt(tva), totX + totW - 4, yTva + 5.2, { align: "right" });

  // Bandeau final bleu nuit : Total TTC blanc/doré gras.
  const yTtc = y + 12.5;
  doc.setFillColor(...NAVY);
  doc.rect(totX + 0.6, yTtc, totW - 1.2, hTtc, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`${L.totalTtc} :`, totX + totW / 2 - 12, yTtc + 6, { align: "left" });
  doc.setTextColor(...OR);
  doc.text(fmt(totalTtc), totX + totW / 2 + 14, yTtc + 6, { align: "left" });

  y += hBlocTotaux + 7;

  // ================= MESSAGE D'ACCOMPAGNEMENT (optionnel) =================
  const messageTexte = String(devis.message ?? "").trim();
  if (messageTexte) {
    const lignesMessage = sautsDeLigne(doc, messageTexte, LARGEUR - 8);
    const hMessage = 8 + lignesMessage.length * 4.2;
    y = nouvellePageSiBesoin(doc, hMessage + 4, y);
    doc.setFillColor(...FOND);
    doc.setDrawColor(...LIGNE);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGE, y, LARGEUR, hMessage, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text(L.message.toUpperCase(), MARGE + 4, y + 5.4);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...NAVY);
    doc.text(lignesMessage, MARGE + 4, y + 10.5);
    y += hMessage + 5;
  }

  // ================= SLA + CONDITIONS CÔTE À CÔTE (48 % / 48 %) =================
  const conditions = tauxTva === 0
    ? L.conditions.map((c, i) => (i === 1
        ? (langue === "en"
            ? "International B2B service — Billing excl. tax (HT)."
            : "Prestation B2B internationale — Facturation Hors Taxes (HT).")
        : c))
    : L.conditions;

  const blocs = [
    { titre: L.slaTitre, items: L.sla },
    { titre: L.conditionsTitre, items: conditions },
  ];
  const colInterne = carteW - 8;
  const colonnes = blocs.map((bloc) => {
    const items = bloc.items.map((item) => {
      const texte = `• ${item}`;
      return { texte, lignes: sautsDeLigne(doc, texte, colInterne) };
    });
    const hItems = items.reduce((s, it) => s + it.lignes.length * 3.9 + 1.2, 0);
    return { ...bloc, items, h: 9 + hItems };
  });
  const hColonnes = Math.max(...colonnes.map((c) => c.h));
  y = nouvellePageSiBesoin(doc, hColonnes + 8, y);

  colonnes.forEach((col, idx) => {
    const cx = MARGE + idx * (carteW + 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...NAVY);
    doc.text(col.titre, cx, y + 5);
    doc.setDrawColor(...OR);
    doc.setLineWidth(0.5);
    doc.line(cx, y + 7.5, cx + carteW, y + 7.5);
    let yy = y + 13;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    col.items.forEach((it) => {
      doc.text(it.lignes, cx, yy + 2);
      yy += it.lignes.length * 3.9 + 1.2;
    });
  });

  y += hColonnes + 8;

  // ================= SIGNATURE « BON POUR ACCORD » =================
  const hSignature = 34;
  const sigW = 82;
  const sigX = 210 - MARGE - sigW;

  // Slogan de confiance : italique discret, aligné au-dessus du cadre.
  const sloganTexte = String(devis.sloganConfiance ?? "").trim();
  if (sloganTexte) {
    const lignesSlogan = sautsDeLigne(doc, `« ${sloganTexte} »`, sigW);
    const hSlogan = 4 + lignesSlogan.length * 3.8;
    y = nouvellePageSiBesoin(doc, hSlogan + hSignature + 6, y);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text(lignesSlogan, sigX + sigW, y + 3.5, { align: "right" });
    y += hSlogan;
  }

  y = nouvellePageSiBesoin(doc, hSignature + 6, y);
  doc.setFillColor(...FOND);
  doc.setDrawColor(...LIGNE);
  doc.setLineWidth(0.4);
  doc.roundedRect(sigX, y, sigW, hSignature, 2.5, 2.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(L.signatureTitre, sigX + 5, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS);
  doc.text(L.signatureClient, sigX + 5, y + 19);
  doc.text(L.signatureDate, sigX + 5, y + 26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text(L.pourBft, sigX + 5, y + 32);

  // Pied de page sur toutes les pages
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    dessinerPiedPage(doc, langue, `${i}/${pages}`);
  }

  return doc;
}

/**
 * Génère et télécharge le PDF du devis.
 */
export async function genererPdfDevis(devis, nomFichier) {
  const doc = await construireDocDevis(devis);
  doc.save(nomFichier || `${devis.numero}.pdf`);
}

/**
 * Génère le PDF du devis et retourne son data URI (pour pièce jointe email).
 */
export async function genererPdfDataUri(devis) {
  const doc = await construireDocDevis(devis);
  return doc.output("datauristring");
}
