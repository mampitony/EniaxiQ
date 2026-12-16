// Génération du devis PDF côté client (compatible `output: "export"`).
// Utilise jsPDF en import dynamique pour ne pas alourdir le bundle initial.

const MARGE = 16;
const LARGEUR = 210 - MARGE * 2;
const MAX_Y = 285;

const NAVY = [3, 14, 41];
const BLEU = [29, 99, 220];
const OR = [245, 184, 0];
const GRIS = [100, 116, 139];
const LIGNE = [226, 232, 240];

const COORDONNEES = {
  site: "https://bft-tech.pages.dev",
  email: "btf.tecch@gmail.com",
  telephone: "+261 34 33 863 55",
};

const TAUX_TVA = 0.2; // TVA Madagascar 20 %

export const LIBELLES_DEVIS = {
  fr: {
    titre: "DEVIS",
    sousTitre: "Brothers of Future Tech — Services IT, Cloud & Cybersécurité",
    numero: "N° de devis",
    date: "Date d'émission",
    validite: "Validité",
    factureA: "Facturé à",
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
    sousTitre: "Brothers of Future Tech — IT Services, Cloud & Cybersecurity",
    numero: "Quote no.",
    date: "Issue date",
    validite: "Validity",
    factureA: "Billed to",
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
    return { designation: String(ligne.designation ?? "").trim() || "—", quantite, prix, total: quantite * prix };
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

  // ---------- En-tête ----------
  const logo = await chargerLogo();
  let xTexte = MARGE + 20;
  if (logo) {
    try {
      doc.addImage(logo, "PNG", MARGE, 12, 16, 16);
    } catch {
      xTexte = MARGE;
    }
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...NAVY);
  doc.text("BROTHERS OF FUTURE TECH", xTexte, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS);
  doc.text(L.sousTitre, xTexte, 24);
  doc.text(COORDONNEES.site, xTexte, 29);
  doc.text(COORDONNEES.email, xTexte, 33.5);
  doc.text(COORDONNEES.telephone, xTexte, 38);

  // Titre du document à droite
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...BLEU);
  doc.text(L.titre, 210 - MARGE, 16, { align: "right" });
  doc.setDrawColor(...OR);
  doc.setLineWidth(1.4);
  doc.line(150, 19, 210 - MARGE, 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  const metaX = 138;
  doc.text(`${L.numero} : ${devis.numero}`, metaX, 25);
  doc.text(`${L.date} : ${formaterDate(devis.date, langue)}`, metaX, 30);
  doc.text(`${L.validite} : ${devis.validiteJours} ${langue === "en" ? "days" : "jours"}`, metaX, 35);

  let y = 46;
  doc.setDrawColor(...LIGNE);
  doc.setLineWidth(0.3);
  doc.line(MARGE, y, 210 - MARGE, y);
  y += 5;

  // ---------- Client + service demandé ----------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS);
  doc.text(L.factureA.toUpperCase(), MARGE, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text(devis.client?.nom || "—", MARGE, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  if (devis.client?.entreprise) { doc.text(devis.client.entreprise, MARGE, y); y += 4.5; }
  if (devis.client?.email) { doc.text(devis.client.email, MARGE, y); y += 4.5; }
  if (devis.client?.telephone) { doc.text(devis.client.telephone, MARGE, y); y += 4.5; }

  if (devis.serviceTitre) {
    const sx = 120;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text(L.serviceDemande.toUpperCase(), sx, 53);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...NAVY);
    const serviceLignes = sautsDeLigne(doc, devis.serviceTitre, 210 - MARGE - sx);
    doc.text(serviceLignes, sx, 58);
  }
  y = Math.max(y, 60) + 2;

  // ---------- Tableau des lignes ----------
  const colX = [MARGE, MARGE + 92, MARGE + 112, MARGE + 142, 210 - MARGE];
  const hauteurs = lignes.map((l) =>
    Math.max(7, sautsDeLigne(doc, l.designation, colX[1] - colX[0] - 4).length * 4.4 + 3)
  );
  const hauteurLignes = hauteurs.reduce((a, b) => a + b, 0);
  y = nouvellePageSiBesoin(doc, 10 + hauteurLignes + 26, y);

  // En-tête du tableau
  doc.setFillColor(...NAVY);
  doc.rect(MARGE, y, LARGEUR, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(L.designation, colX[0] + 2, y + 4.8);
  doc.text(L.quantite, colX[1] + 2, y + 4.8);
  doc.text(L.prixUnitaire, colX[2] + 2, y + 4.8);
  doc.text(L.totalCol, colX[3] + 2, y + 4.8);
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  lignes.forEach((ligne, i) => {
    const h = hauteurs[i];
    y = nouvellePageSiBesoin(doc, h + 16, y);
    const texte = sautsDeLigne(doc, ligne.designation, colX[1] - colX[0] - 4);
    doc.text(texte, colX[0] + 2, y + 5);
    doc.text(String(ligne.quantite), colX[1] + 2, y + 5);
    doc.text(fmt(ligne.prix), colX[2] + 2, y + 5);
    doc.text(fmt(ligne.total), colX[3] + 2, y + 5);
    doc.setDrawColor(...LIGNE);
    doc.setLineWidth(0.2);
    doc.line(MARGE, y + h, 210 - MARGE, y + h);
    y += h;
  });

  // ---------- Totaux ----------
  y += 2;
  const totaux = [
    [L.totalHt, fmt(totalHt)],
    [libelleTva, fmt(tva)],
    [L.totalTtc, fmt(totalTtc)],
  ];
  doc.setFontSize(9);
  totaux.forEach(([label, valeur], i) => {
    const estTotal = i === totaux.length - 1;
    if (estTotal) {
      doc.setDrawColor(...OR);
      doc.setLineWidth(0.6);
      doc.line(140, y - 1, 210 - MARGE, y - 1);
    }
    doc.setFont("helvetica", estTotal ? "bold" : "normal");
    doc.setFontSize(estTotal ? 11 : 9);
    doc.setTextColor(...NAVY);
    doc.text(label, 138, y + 4);
    doc.text(valeur, 210 - MARGE, y + 4, { align: "right" });
    y += estTotal ? 6 : 5;
  });

  // ---------- Message ----------
  const messageTexte = String(devis.message ?? "").trim();
  if (messageTexte) {
    const lignesMessage = sautsDeLigne(doc, messageTexte, LARGEUR - 8);
    const hMessage = 10 + lignesMessage.length * 4.4;
    y = nouvellePageSiBesoin(doc, hMessage + 6, y);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(...LIGNE);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGE, y, LARGEUR, hMessage, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...GRIS);
    doc.text(L.message.toUpperCase(), MARGE + 4, y + 7);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(lignesMessage, MARGE + 4, y + 13);
    y += hMessage + 4;
  }

  // ---------- SLA + conditions ----------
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
  for (const bloc of blocs) {
    const hauteursItems = bloc.items.map((item) => sautsDeLigne(doc, `• ${item}`, LARGEUR - 8).length * 4.2 + 1.5);
    const hBloc = 8 + hauteursItems.reduce((a, b) => a + b, 0) + 3;
    y = nouvellePageSiBesoin(doc, hBloc + 4, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...NAVY);
    doc.text(bloc.titre, MARGE, y + 4);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    bloc.items.forEach((item, i) => {
      const lignesItem = sautsDeLigne(doc, `• ${item}`, LARGEUR - 8);
      doc.text(lignesItem, MARGE + 2, y + 3);
      y += hauteursItems[i];
    });
    y += 4;
  }

  // ---------- Signature ----------
  y = nouvellePageSiBesoin(doc, 40, y);
  const xSig = 110;
  doc.setDrawColor(...LIGNE);
  doc.setLineWidth(0.3);
  doc.rect(xSig, y, 210 - MARGE - xSig, 34);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(L.signatureTitre, xSig + 4, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS);
  doc.text(L.signatureClient, xSig + 4, y + 20);
  doc.text(L.signatureDate, xSig + 4, y + 28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text(L.pourBft, xSig + 4, y + 34);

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
