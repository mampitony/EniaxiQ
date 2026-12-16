"use client";

import { useMemo, useState } from "react";
import {
  Alert, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControlLabel, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import EmailIcon from "@mui/icons-material/Email";
import emailjs from "@emailjs/browser";
import { genererPdfDevis, LIBELLES_DEVIS } from "@/lib/devisPdf";
import { updateDevisStatut } from "@/lib/firebase/devis";
import { useTarifs } from "@/hooks/useSiteSettings";
import useServices from "@/hooks/useServices";
import { STATUTS_DEVIS } from "@/lib/constants";

const TAUX_TVA = 0.2;

// Identifiants EmailJS (surchargeables via variables d'environnement NEXT_PUBLIC_*).
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_znaj1zv";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_c0g4gxj";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "Zt1KB1_QyC60C9YHh";

const TRADUCTIONS = {
  fr: {
    titre: "Nouveau devis",
    titreExistant: "Devis pour la demande",
    fermer: "Fermer",
    langue: "Langue du devis",
    devise: "Devise",
    numero: "N° de devis",
    validite: "Validité",
    jours: "jours",
    client: "Client",
    nom: "Nom *",
    entreprise: "Entreprise",
    email: "Email",
    telephone: "Téléphone",
    serviceDemande: "Service demandé",
    lignes: "Lignes de prestations",
    designation: "Désignation",
    quantite: "Qté",
    prixUnitaire: "Prix unit. HT",
    totalLigne: "Total",
    ajouterLigne: "Ajouter une ligne",
    packs: "Packs types",
    totalHt: "Total HT",
    tva: "TVA 20 %",
    tva0: "TVA 0 %",
    tvaOption: "Appliquer la TVA 20 % (Madagascar)",
    totalTtc: "Total TTC",
    message: "Message d'accompagnement au client",
    messagePlaceholder: "Ex. Bonjour, suite à notre échange, voici notre proposition chiffrée...",
    packsTypes: {
      infogerance: "Infogérance Utilisateur & M365",
      supervision: "Supervision Équipements",
      miseEnPlace: "Mise en place & Audit",
      ingenieur: "Ingénieur dédié",
    },
    calculTitre: "Calculateur de tarif — CR → Prix client",
    nbUsers: "Utilisateurs / postes",
    nbReseau: "Équipements réseau",
    nbServeurs: "Serveurs / stockage",
    couverture: "Couverture (KS)",
    niveauTechnique: "Niveau technique (KT)",
    marge: "Marge (%)",
    margeDefaut: "marge par défaut",
    cu: "CU utilisateurs",
    ci: "CI infrastructure",
    cf: "CF frais fixes",
    cr: "CR coût de revient",
    prixClient: "Prix client HT",
    injecter: "Injecter dans les lignes",
    injecte: "Ligne de prestation injectée dans le devis.",
    couvPartTime: "Part-time 4h/j",
    couvFullTime: "Full-time 8h/j",
    couvExtended: "Extended 12h/j",
    couv247: "24h/24 7j/7",
    ktStandard: "Standard",
    ktTechnique: "Technique",
    ktAvance: "Avancé",
    ktExpert: "Expert",
    prestationsCochees: "Prestations cochées par le client",
    servicesDemandes: "Services demandés par le client",
    niveau: "Niveau",
    estimationClient: "Estimation indicative communiquée au client",
    modalites: {
      assistance: "Assistance ponctuelle",
      maintenance: "Contrat de maintenance",
      infogerance: "Infogérance",
      ingenieur: "Ingénieur dédié",
    },
    envs: { cloud: "Cloud", "sur-site": "Sur site", hybride: "Hybride" },
    delais: {
      urgent: "Urgent — sous 48 h",
      semaine: "Sous 1 semaine",
      planifie: "Planifié / à définir",
    },
    telechargerPdf: "Télécharger le PDF",
    envoyerEmail: "Envoyer le devis par Email",
    envoyerEmailTraite: "Envoyer le devis par Email & Marquer comme Traité",
    envoi: "Envoi en cours…",
    pdfOk: "PDF téléchargé.",
    emailOk: "Devis envoyé par email avec succès à {email}",
    emailErreur: "L'envoi de l'email a échoué ({detail}). Réessaie ou utilise « Télécharger le PDF ».",
    erreur: "Une erreur est survenue. Réessaie.",
  },
  en: {
    titre: "New quote",
    titreExistant: "Quote for request",
    fermer: "Close",
    langue: "Quote language",
    devise: "Currency",
    numero: "Quote no.",
    validite: "Validity",
    jours: "days",
    client: "Client",
    nom: "Name *",
    entreprise: "Company",
    email: "Email",
    telephone: "Phone",
    serviceDemande: "Requested service",
    lignes: "Service lines",
    designation: "Description",
    quantite: "Qty",
    prixUnitaire: "Unit price excl. tax",
    totalLigne: "Total",
    ajouterLigne: "Add a line",
    packs: "Standard packs",
    totalHt: "Total excl. tax",
    tva: "VAT 20%",
    tva0: "VAT 0%",
    tvaOption: "Apply 20% VAT (Madagascar)",
    totalTtc: "Total incl. tax",
    message: "Cover message to client",
    messagePlaceholder: "E.g. Hello, following our discussion, here is our priced proposal...",
    packsTypes: {
      infogerance: "User Managed Services & M365",
      supervision: "Equipment Monitoring",
      miseEnPlace: "Implementation & Audit",
      ingenieur: "Dedicated Engineer",
    },
    calculTitre: "Rate calculator — CR → Client price",
    nbUsers: "Users / workstations",
    nbReseau: "Network equipment",
    nbServeurs: "Servers / storage",
    couverture: "Coverage (KS)",
    niveauTechnique: "Technical level (KT)",
    marge: "Margin (%)",
    margeDefaut: "default margin",
    cu: "CU users",
    ci: "CI infrastructure",
    cf: "CF fixed fees",
    cr: "CR cost price",
    prixClient: "Client price excl. tax",
    injecter: "Insert into lines",
    injecte: "Service line added to the quote.",
    couvPartTime: "Part-time 4h/day",
    couvFullTime: "Full-time 8h/day",
    couvExtended: "Extended 12h/day",
    couv247: "24/7",
    ktStandard: "Standard",
    ktTechnique: "Technical",
    ktAvance: "Advanced",
    ktExpert: "Expert",
    prestationsCochees: "Service items checked by the client",
    servicesDemandes: "Services requested by the client",
    niveau: "Level",
    estimationClient: "Indicative estimate shown to the client",
    modalites: {
      assistance: "One-off assistance",
      maintenance: "Maintenance contract",
      infogerance: "Managed services",
      ingenieur: "Dedicated engineer",
    },
    envs: { cloud: "Cloud", "sur-site": "On-premise", hybride: "Hybrid" },
    delais: {
      urgent: "Urgent — within 48h",
      semaine: "Within 1 week",
      planifie: "Scheduled / to be defined",
    },
    telechargerPdf: "Download PDF",
    envoyerEmail: "Send quote by Email",
    envoyerEmailTraite: "Send Quote by Email & Mark as Done",
    envoi: "Sending…",
    pdfOk: "PDF downloaded.",
    emailOk: "Quote emailed successfully to {email}",
    emailErreur: "Email sending failed ({detail}). Try again or use “Download PDF”.",
    erreur: "Something went wrong. Please try again.",
  },
};

function genererNumero() {
  const annee = new Date().getFullYear();
  const suffixe = String(Math.floor(Math.random() * 900) + 100);
  return `BFT-${annee}-${suffixe}`;
}

// KT déduit automatiquement : niveau d'intervention le plus élevé choisi par
// le client sur ses services (repli sur le numéro de service pour les
// anciennes demandes sans `niveau`).
const RANG_KT = { standard: 0, technique: 1, avance: 2, expert: 3 };
const KT_PAR_RANG = ["standard", "technique", "avance", "expert"];
const RANG_KT_PAR_NUMERO = { "01": 0, "02": 1, "05": 1, "03": 2, "06": 2, "04": 3 };

// Niveau client → coefficient KT. N2 couvre « technique/avance » : on retient
// « technique » (1.15) — passez à "avance" si vous préférez 1.35 pour le N2.
const KT_PAR_NIVEAU = {
  n1: "standard",
  n2: "technique",
  n3: "expert",
  // Anciennes valeurs stockées avant l'introduction des N1–N3.
  standard: "standard",
  technique: "technique",
  avance: "avance",
  expert: "expert",
};

// Niveau global du client (`complexite` = "N1"/"N2"/"N3") → coefficient KT.
// Accepte aussi les anciennes valeurs stockées (standard/technique/avance/expert).
const KT_PAR_COMPLEXITE = {
  n1: "standard", N1: "standard",
  n2: "technique", N2: "technique",
  n3: "expert", N3: "expert",
  standard: "standard", technique: "technique", avance: "avance", expert: "expert",
};

// Affichage court du niveau (aussi pour les anciennes valeurs).
const NIVEAU_AFFICHAGE = {
  n1: "N1", n2: "N2", n3: "N3",
  N1: "N1", N2: "N2", N3: "N3",
  standard: "N1", technique: "N2", avance: "N2", expert: "N3",
};

function normaliserNumero(numero) {
  const chiffres = String(numero ?? "").match(/\d+/)?.[0] ?? "";
  return chiffres ? chiffres.padStart(2, "0") : "";
}

function ligneVide(designation = "") {
  return { designation, quantite: 1, prixUnitaire: 0 };
}

// Packs types pré-remplis (prix indicatifs modifiables dans le formulaire).
const PACKS = {
  infogerance: {
    fr: { designation: "Infogérance Utilisateur & Microsoft 365 — par utilisateur / mois", quantite: 5, prixUnitaire: 45 },
    en: { designation: "User Managed Services & Microsoft 365 — per user / month", quantite: 5, prixUnitaire: 45 },
  },
  supervision: {
    fr: { designation: "Supervision & monitoring des équipements — forfait mensuel", quantite: 1, prixUnitaire: 199 },
    en: { designation: "Equipment monitoring & supervision — monthly package", quantite: 1, prixUnitaire: 199 },
  },
  miseEnPlace: {
    fr: { designation: "Mise en place & audit de l'infrastructure IT — forfait", quantite: 1, prixUnitaire: 990 },
    en: { designation: "IT infrastructure implementation & audit — package", quantite: 1, prixUnitaire: 990 },
  },
  ingenieur: {
    fr: { designation: "Ingénieur IT dédié — temps partagé mensuel", quantite: 1, prixUnitaire: 3500 },
    en: { designation: "Dedicated IT engineer — monthly shared time", quantite: 1, prixUnitaire: 3500 },
  },
};

function formaterMontant(montant, devise, langue) {
  return new Intl.NumberFormat(langue === "en" ? "en-US" : "fr-FR", {
    style: "currency",
    currency: devise,
    maximumFractionDigits: 2,
  }).format(montant);
}

// Récapitulatif en texte brut injecté dans le template EmailJS (`{{message}}`).
// Pas de HTML : EmailJS échappe les balises. La signature et les coordonnées
// sont déjà dans le pied de page du template.
function construireMessageEmail(devis, lignes, totaux) {
  const langue = devis.langue === "en" ? "en" : "fr";
  const L = LIBELLES_DEVIS[langue];
  const fmt = (m) => formaterMontant(m, devis.devise, langue);
  const separateur = "────────────────────────────────────────";

  const blocClient = [
    devis.client.entreprise ? `${L.entreprise} : ${devis.client.entreprise}` : "",
    devis.client.email || "",
    devis.client.telephone || "",
  ].filter(Boolean).join("\n");

  const lignesTexte = lignes.map((l) =>
    `• ${l.designation}\n  ${l.quantite} × ${fmt(l.prixUnitaire)} = ${fmt(l.quantite * l.prixUnitaire)}`
  ).join("\n");

  const libelleTva = devis.tauxTva === 0
    ? (langue === "en" ? "VAT 0%" : "TVA 0 %")
    : L.tva;

  const intro = langue === "en"
    ? `Hello ${devis.client.nom || ""},\n\nPlease find our official quote ${devis.numero} for ${devis.client.entreprise || devis.client.nom || ""}. It is valid for ${devis.validiteJours} days.`
    : `Bonjour ${devis.client.nom || ""},\n\nVeuillez trouver notre devis officiel ${devis.numero} pour ${devis.client.entreprise || devis.client.nom || ""}. Il est valable ${devis.validiteJours} jours.`;

  return [
    intro,
    "",
    blocClient,
    devis.serviceTitre ? `${L.serviceDemande} : ${devis.serviceTitre}` : "",
    "",
    separateur,
    L.designation.toUpperCase(),
    separateur,
    lignesTexte,
    "",
    `${L.totalHt.padEnd(20, " ")} ${fmt(totaux.totalHt)}`,
    `${libelleTva.padEnd(20, " ")} ${fmt(totaux.tva)}`,
    `${L.totalTtc.padEnd(20, " ")} ${fmt(totaux.totalTtc)}`,
    "",
    devis.message ? `${L.message} :\n${devis.message}` : "",
    devis.message ? "" : "",
    separateur,
    L.slaTitre.toUpperCase(),
    separateur,
    ...L.sla.map((s) => `• ${s}`),
    "",
    separateur,
    L.conditionsTitre.toUpperCase(),
    separateur,
    ...L.conditions.map((c) => `• ${c}`),
    "",
    langue === "en"
      ? "The detailed quote is attached as a PDF."
      : "Le devis détaillé est joint en PDF.",
  ].filter((ligne, i, arr) => ligne !== "" || arr[i - 1] !== "").join("\n");
}

export default function DevisGeneratorModal({ open, onClose, demande = null, onTraite }) {
  const [langue, setLangue] = useState("fr");
  const [devise, setDevise] = useState("EUR");
  const [numero, setNumero] = useState(genererNumero);
  const [validiteJours, setValiditeJours] = useState(30);
  const [client, setClient] = useState(() => ({
    nom: demande?.nom ?? "",
    entreprise: demande?.entreprise ?? "",
    email: demande?.email ?? "",
    telephone: demande?.telephone ?? "",
  }));
  const [serviceTitre, setServiceTitre] = useState(demande?.serviceTitre ?? "");
  const [lignes, setLignes] = useState(() => [ligneVide(demande?.serviceTitre ?? "")]);
  const [message, setMessage] = useState("");
  // Facturation internationale hors taxes par défaut ; la TVA 20 % (Madagascar)
  // ne s'applique que si elle est explicitement demandée.
  const [appliquerTva, setAppliquerTva] = useState(false);
  // Clé de la demande déjà pré-remplie automatiquement (une seule fois).
  const [cleAutoFaite, setCleAutoFaite] = useState("");
  const [busy, setBusy] = useState(null);
  const [messageEtat, setMessageEtat] = useState(null);

  // Catalogue services : permet de retrouver le `numero` (01–06) de chaque
  // service coché par le client pour déduire le KT automatiquement.
  const { services: catalogueServices } = useServices();

  // Services cochés par le client, résolus contre le catalogue (numéro 01–06
  // pour l'affichage et le niveau d'intervention choisi).
  const servicesDemande = useMemo(() => {
    const selection = Array.isArray(demande?.servicesSelectionnes) ? demande.servicesSelectionnes : [];
    return selection
      .map((item) => {
        const id = String(item?.id ?? "").trim();
        const titre = String(item?.titre ?? "").trim();
        const service = catalogueServices.find((s) => s.id === id)
          ?? catalogueServices.find((s) => String(s.titre ?? "").trim() === titre);
        const niveau = String(item?.niveau ?? "").trim().toLowerCase();
        return {
          id,
          titre,
          numero: normaliserNumero(service?.numero ?? item?.numero),
          niveau,
        };
      })
      .filter((s) => s.titre || s.id);
  }, [demande, catalogueServices]);

  // KT le plus élevé parmi les niveaux choisis ("" si aucun ne correspond).
  const ktAuto = useMemo(() => {
    let meilleur = -1;
    for (const s of servicesDemande) {
      // Niveau explicite prioritaire, sinon déduction historique par numéro.
      const ktCandidat = KT_PAR_NIVEAU[s.niveau];
      const rang = ktCandidat != null
        ? RANG_KT[ktCandidat]
        : (RANG_KT_PAR_NUMERO[s.numero] ?? -1);
      if (rang > meilleur) meilleur = rang;
    }
    return meilleur >= 0 ? KT_PAR_RANG[meilleur] : "";
  }, [servicesDemande]);

  // Calculateur de tarif : pré-rempli depuis la demande client quand elle existe.
  const { donnees: tarifs } = useTarifs();
  const [calcul, setCalcul] = useState(() => ({
    nbUsers: Math.max(0, Math.floor(Number(demande?.nbUsers) || 10)),
    nbReseau: Math.max(0, Math.floor(Number(demande?.nbReseau) || 0)),
    nbServeurs: Math.max(0, Math.floor(Number(demande?.nbServeurs) || 0)),
    couverture: demande?.couverture ?? "full-time",
    // Niveau global choisi par le client (complexite = N1/N2/N3) prioritaire ;
    // sinon "" = déduction auto depuis les services cochés.
    kt: KT_PAR_COMPLEXITE[String(demande?.complexite ?? "").trim()] ?? "",
    marge: "", // vide = marge par défaut des tarifs Firestore
  }));

  const L = TRADUCTIONS[langue];

  // KT effectif : choix manuel > complexité de la demande > déduction auto > standard.
  const ktEffectif = calcul.kt || ktAuto || "standard";

  const lignesNormalisees = useMemo(
    () => lignes.map((l) => ({
      designation: String(l.designation ?? "").trim(),
      quantite: Math.max(0, Number(l.quantite) || 0),
      prixUnitaire: Math.max(0, Number(l.prixUnitaire) || 0),
    })),
    [lignes]
  );

  const tauxTva = appliquerTva ? TAUX_TVA : 0;

  const totaux = useMemo(() => {
    const totalHt = lignesNormalisees.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);
    const tva = totalHt * tauxTva;
    return { totalHt, tva, totalTtc: totalHt + tva };
  }, [lignesNormalisees, tauxTva]);

  // CR = (CU + CI + CF) * KT * KS ; PrixClientHT = CR * (1 + marge/100).
  // CR et la marge restent internes : seul le prix client part dans le devis.
  const resultats = useMemo(() => {
    const nbUsers = Math.max(0, Math.floor(Number(calcul.nbUsers) || 0));
    const nbReseau = Math.max(0, Math.floor(Number(calcul.nbReseau) || 0));
    const nbServeurs = Math.max(0, Math.floor(Number(calcul.nbServeurs) || 0));

    // CU progressif : chaque tranche ne paie que les utilisateurs qu'elle couvre.
    let cu = 0;
    let debut = 0;
    for (const tranche of tarifs?.tranchesUsers ?? []) {
      const fin = tranche.max ?? Infinity;
      const quantite = Math.max(0, Math.min(nbUsers, fin) - debut);
      if (quantite <= 0) break;
      cu += quantite * (Number(tranche.prix) || 0);
      debut = fin;
      if (fin === Infinity) break;
    }

    const ci =
      nbReseau * (Number(tarifs?.prixEquipementReseau) || 0) +
      nbServeurs * (Number(tarifs?.prixServeur) || 0);
    const cf = Number(tarifs?.fraisFixes) || 0;
    const kt = Number(tarifs?.coeffKT?.[ktEffectif]) || 1;
    const ks = Number(tarifs?.coeffKS?.[calcul.couverture]) || 1;
    const cr = (cu + ci + cf) * kt * ks;
    const marge =
      calcul.marge === "" || calcul.marge == null
        ? Number(tarifs?.margeDefaut) || 0
        : Number(calcul.marge) || 0;
    const prixClient = cr * (1 + marge / 100);

    return { nbUsers, nbReseau, nbServeurs, cu, ci, cf, kt, ks, cr, marge, prixClient };
  }, [calcul, tarifs, ktEffectif]);

  function majCalcul(champ, valeur) {
    setCalcul((precedent) => ({ ...precedent, [champ]: valeur }));
  }

  const COUVERTURES = [
    { valeur: "part-time", fr: "Part-time 4h/j", en: "Part-time 4h/day" },
    { valeur: "full-time", fr: "Full-time 8h/j", en: "Full-time 8h/day" },
    { valeur: "extended", fr: "Extended 12h/j", en: "Extended 12h/day" },
    { valeur: "24-7", fr: "24h/24 7j/7", en: "24/7" },
  ];
  const NIVEAUX_KT = [
    { valeur: "standard", fr: "Standard", en: "Standard" },
    { valeur: "technique", fr: "Technique", en: "Technical" },
    { valeur: "avance", fr: "Avancé", en: "Advanced" },
    { valeur: "expert", fr: "Expert", en: "Expert" },
  ];

  // Affichage court du niveau choisi (N1 / N2 / N3, ou valeur brute en secours).
  const libelleNiveau = (niveau) =>
    niveau ? (NIVEAU_AFFICHAGE[niveau.toLowerCase()] ?? niveau) : "";

  // Désignation d'une ligne : "01 — Titre service" (le niveau global est
  // déjà affiché dans l'encadré « Services demandés », pas sur chaque ligne).
  function designationPourService(cible) {
    return [cible.numero, cible.titre || cible.id].filter(Boolean).join(" — ");
  }

  function injecterLignes() {
    const cibles = servicesDemande.filter((s) => s.titre || s.id);

    // Aucun service coché : repli sur l'ancienne ligne générique.
    if (!cibles.length) {
      const couverture = COUVERTURES.find((c) => c.valeur === calcul.couverture);
      const libelleCouverture = couverture ? (langue === "en" ? couverture.en : couverture.fr) : calcul.couverture;
      const details = [
        `${resultats.nbUsers} ${langue === "en" ? "user(s)/workstation(s)" : "utilisateur(s)/poste(s)"}`,
        resultats.nbReseau ? `${resultats.nbReseau} ${langue === "en" ? "network equipment" : "équipement(s) réseau"}` : "",
        resultats.nbServeurs ? `${resultats.nbServeurs} ${langue === "en" ? "server(s)/storage" : "serveur(s)/stockage"}` : "",
      ].filter(Boolean).join(", ");
      const designation = langue === "en"
        ? `Managed services — ${details} — ${libelleCouverture}`
        : `Infogérance — ${details} — ${libelleCouverture}`;
      ajouterLigne({
        designation,
        quantite: 1,
        prixUnitaire: Math.round(resultats.prixClient * 100) / 100,
      });
      setMessageEtat({ severity: "info", texte: L.injecte ?? "" });
      return;
    }

    // Répartition exacte du PrixClientHT sur les services cochés :
    // parts égales en centimes, le reste va sur la dernière ligne.
    const totalCentimes = Math.round(resultats.prixClient * 100);
    const partCentimes = Math.floor(totalCentimes / cibles.length);
    let cumul = 0;
    const nouvellesLignes = cibles.map((cible, index) => {
      const centimes = index === cibles.length - 1
        ? totalCentimes - cumul
        : partCentimes;
      cumul += centimes;
      return {
        designation: designationPourService(cible),
        quantite: 1,
        prixUnitaire: centimes / 100,
      };
    });

    setLignes((precedentes) => [...precedentes, ...nouvellesLignes]);
    setMessageEtat({ severity: "info", texte: L.injecte ?? "" });
  }

  // Pré-remplissage automatique à l'ouverture sur une demande client : les
  // lignes de prestations reçoivent les vrais montants HT (estimationHT si
  // disponible, sinon le prix client recalculé), répartis sur les services
  // cochés — plus jamais de devis à 0,00 €. Ajustement d'état au rendu
  // (pattern React officiel), une seule fois par demande.
  const cleAutoRemplissage = open && demande?.id ? String(demande.id) : "";
  if (
    cleAutoRemplissage &&
    cleAutoFaite !== cleAutoRemplissage &&
    tarifs &&
    lignes.every((l) => !(Number(l.prixUnitaire) > 0))
  ) {
    setCleAutoFaite(cleAutoRemplissage);
    const montant = Number(demande?.estimationHT) > 0
      ? Number(demande.estimationHT)
      : resultats.prixClient;
    const cibles = servicesDemande.filter((s) => s.titre || s.id);

    if (montant > 0 && !cibles.length) {
      const couverture = COUVERTURES.find((c) => c.valeur === calcul.couverture);
      const libelleCouverture = couverture ? (langue === "en" ? couverture.en : couverture.fr) : calcul.couverture;
      const details = [
        `${resultats.nbUsers} ${langue === "en" ? "user(s)/workstation(s)" : "utilisateur(s)/poste(s)"}`,
        resultats.nbReseau ? `${resultats.nbReseau} ${langue === "en" ? "network equipment" : "équipement(s) réseau"}` : "",
        resultats.nbServeurs ? `${resultats.nbServeurs} ${langue === "en" ? "server(s)/storage" : "serveur(s)/stockage"}` : "",
      ].filter(Boolean).join(", ");
      setLignes([{
        designation: langue === "en"
          ? `Managed services — ${details} — ${libelleCouverture}`
          : `Infogérance — ${details} — ${libelleCouverture}`,
        quantite: 1,
        prixUnitaire: Math.round(montant * 100) / 100,
      }]);
    } else if (montant > 0) {
      const totalCentimes = Math.round(montant * 100);
      const partCentimes = Math.floor(totalCentimes / cibles.length);
      let cumul = 0;
      setLignes(cibles.map((cible, index) => {
        const centimes = index === cibles.length - 1 ? totalCentimes - cumul : partCentimes;
        cumul += centimes;
        return {
          designation: designationPourService(cible),
          quantite: 1,
          prixUnitaire: centimes / 100,
        };
      }));
    }
  }

  const lignesPdf = lignesNormalisees
    .filter((l) => l.designation || l.quantite || l.prixUnitaire)
    .map((l) => ({ ...l, total: l.quantite * l.prixUnitaire }));

  function majLigne(index, champ, valeur) {
    setLignes((precedentes) => precedentes.map((l, i) => (i === index ? { ...l, [champ]: valeur } : l)));
  }

  function ajouterLigne(ligne = ligneVide()) {
    setLignes((precedentes) => [...precedentes, ligne]);
  }

  function supprimerLigne(index) {
    setLignes((precedentes) => (precedentes.length > 1 ? precedentes.filter((_, i) => i !== index) : precedentes));
  }

  function insererPack(cle) {
    const pack = PACKS[cle][langue];
    setLignes((precedentes) => [...precedentes, { ...pack }]);
  }

  function devisComplet() {
    return {
      langue,
      devise,
      numero: numero.trim() || genererNumero(),
      date: new Date(),
      validiteJours,
      client,
      serviceTitre: serviceTitre.trim(),
      lignes: lignesPdf,
      message: message.trim(),
      tauxTva,
    };
  }

  async function telechargerPdf() {
    if (busy) return;
    setBusy("pdf");
    setMessageEtat(null);
    try {
      await genererPdfDevis(devisComplet());
      setMessageEtat({ severity: "success", texte: L.pdfOk });
    } catch {
      setMessageEtat({ severity: "error", texte: L.erreur });
    } finally {
      setBusy(null);
    }
  }

  async function envoyerDevis() {
    if (busy) return;
    setBusy("email");
    setMessageEtat(null);
    try {
      const devis = devisComplet();

      // 1. Téléchargement automatique du PDF pour archivage / envoi rapide.
      await genererPdfDevis(devis, `Devis_${devis.numero.replace(/[^\w-]+/g, "_")}.pdf`);

      // 2. Envoi réel via EmailJS (template HTML avec {{to_email}}, {{to_name}}, {{subject}}, {{message}}).
      const sujet = devis.langue === "en"
        ? `Quote Brothers of Future Tech — No. ${devis.numero}`
        : `Devis Brothers of Future Tech — N° ${devis.numero}`;
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_email: devis.client.email,
        to_name: devis.client.nom,
        subject: sujet,
        message: construireMessageEmail(devis, lignesPdf, totaux),
      }, { publicKey: EMAILJS_PUBLIC_KEY });

      // 3. Passage de la demande en « Devis envoyé » si elle existe en base.
      if (demande?.id) {
        await updateDevisStatut(demande.id, STATUTS_DEVIS.TRAITE);
        onTraite?.(demande.id);
      }
      setMessageEtat({
        severity: "success",
        texte: L.emailOk.replace("{email}", devis.client.email),
      });
    } catch (erreur) {
      const detail = erreur?.text || erreur?.message || "erreur inconnue";
      setMessageEtat({ severity: "error", texte: L.emailErreur.replace("{detail}", detail) });
    } finally {
      setBusy(null);
    }
  }

  const fmt = (m) => formaterMontant(m, devise, langue);

  return (
    <Dialog open={open} onClose={() => { if (!busy) onClose(); }} fullWidth maxWidth="md"
      aria-labelledby="titre-devis-generator">
      <DialogTitle id="titre-devis-generator">
        {demande ? L.titreExistant : L.titre}
        {demande?.nom ? ` — ${demande.nom}` : ""}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5} sx={{ pt: 2 }}>
          {messageEtat && <Alert severity={messageEtat.severity}>{messageEtat.texte}</Alert>}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField select size="small" label={L.langue} value={langue}
              onChange={(e) => setLangue(e.target.value)} sx={{ minWidth: 160 }}>
              <MenuItem value="fr">Français</MenuItem>
              <MenuItem value="en">English</MenuItem>
            </TextField>
            <TextField select size="small" label={L.devise} value={devise}
              onChange={(e) => setDevise(e.target.value)} sx={{ minWidth: 120 }}>
              <MenuItem value="EUR">EUR €</MenuItem>
              <MenuItem value="USD">USD $</MenuItem>
            </TextField>
            <TextField size="small" label={L.numero} value={numero}
              onChange={(e) => setNumero(e.target.value)} sx={{ minWidth: 170 }} />
            <TextField select size="small" label={L.validite} value={validiteJours}
              onChange={(e) => setValiditeJours(Number(e.target.value))} sx={{ minWidth: 130 }}>
              {[15, 30, 45, 60, 90].map((j) => (
                <MenuItem key={j} value={j}>{j} {L.jours}</MenuItem>
              ))}
            </TextField>
          </Stack>

          <Divider textAlign="left"><Typography variant="overline" color="text.secondary">{L.client}</Typography></Divider>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" required label={L.nom} value={client.nom}
              onChange={(e) => setClient((c) => ({ ...c, nom: e.target.value }))} sx={{ flex: 1 }} />
            <TextField size="small" label={L.entreprise} value={client.entreprise}
              onChange={(e) => setClient((c) => ({ ...c, entreprise: e.target.value }))} sx={{ flex: 1 }} />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" type="email" label={L.email} value={client.email}
              onChange={(e) => setClient((c) => ({ ...c, email: e.target.value }))} sx={{ flex: 1 }} />
            <TextField size="small" label={L.telephone} value={client.telephone}
              onChange={(e) => setClient((c) => ({ ...c, telephone: e.target.value }))} sx={{ flex: 1 }} />
          </Stack>
          {serviceTitre && (
            <TextField size="small" label={L.serviceDemande} value={serviceTitre}
              onChange={(e) => setServiceTitre(e.target.value)} />
          )}

          {servicesDemande.length > 0 && (
            <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                {L.servicesDemandes}
                {libelleNiveau(demande?.complexite) && ` — ${L.niveau} : ${libelleNiveau(demande.complexite)}`} :
              </Typography>
              <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5, maxHeight: 140, overflow: "auto" }}>
                {servicesDemande.map((service, index) => (
                  <li key={index}>
                    <Typography variant="body2">
                      {[service.numero, service.titre || service.id].filter(Boolean).join(" — ")}
                      {service.niveau && (
                        <Typography component="span" variant="body2" color="text.secondary">
                          {` — ${L.niveau} : ${libelleNiveau(service.niveau)}`}
                        </Typography>
                      )}
                    </Typography>
                  </li>
                ))}
              </Box>
            </Box>
          )}

          {Number(demande?.estimationHT) > 0 && (
            <Alert severity="info" sx={{ py: 0.5 }}>
              <Typography variant="body2">
                {L.estimationClient} : <strong>{fmt(Number(demande.estimationHT))} HT</strong>
              </Typography>
            </Alert>
          )}

          <Divider textAlign="left"><Typography variant="overline" color="text.secondary">{L.lignes}</Typography></Divider>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Typography variant="body2" color="text.secondary" sx={{ alignSelf: "center" }}>{L.packs} :</Typography>
            {Object.keys(PACKS).map((cle) => (
              <Chip key={cle} size="small" label={L.packsTypes[cle]} clickable
                onClick={() => insererPack(cle)} />
            ))}
          </Stack>

          <Stack spacing={1}>
            {lignes.map((ligne, index) => (
              <Stack key={index} direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
                <TextField size="small" label={L.designation} value={ligne.designation}
                  onChange={(e) => majLigne(index, "designation", e.target.value)}
                  sx={{ flex: 1 }} />
                <TextField size="small" type="number" label={L.quantite} value={ligne.quantite}
                  onChange={(e) => majLigne(index, "quantite", e.target.value)}
                  inputProps={{ min: 0, step: 1 }} sx={{ width: { xs: "100%", sm: 90 } }} />
                <TextField size="small" type="number" label={L.prixUnitaire} value={ligne.prixUnitaire}
                  onChange={(e) => majLigne(index, "prixUnitaire", e.target.value)}
                  inputProps={{ min: 0, step: 0.01 }} sx={{ width: { xs: "100%", sm: 140 } }} />
                <Typography variant="body2" sx={{ width: { xs: "auto", sm: 110 }, textAlign: "right", whiteSpace: "nowrap" }}>
                  {fmt((Number(ligne.quantite) || 0) * (Number(ligne.prixUnitaire) || 0))}
                </Typography>
                <Tooltip title={L.fermer}>
                  <IconButton size="small" aria-label={`Supprimer la ligne ${index + 1}`}
                    onClick={() => supprimerLigne(index)} disabled={lignes.length <= 1}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => ajouterLigne()}
              sx={{ alignSelf: "flex-start" }}>
              {L.ajouterLigne}
            </Button>
          </Stack>

          <Divider textAlign="left"><Typography variant="overline" color="text.secondary">{L.calculTitre}</Typography></Divider>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField size="small" type="number" label={L.nbUsers} value={calcul.nbUsers}
              onChange={(e) => majCalcul("nbUsers", e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: 1 }} />
            <TextField size="small" type="number" label={L.nbReseau} value={calcul.nbReseau}
              onChange={(e) => majCalcul("nbReseau", e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: 1 }} />
            <TextField size="small" type="number" label={L.nbServeurs} value={calcul.nbServeurs}
              onChange={(e) => majCalcul("nbServeurs", e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: 1 }} />
            <TextField select size="small" label={L.couverture} value={calcul.couverture}
              onChange={(e) => majCalcul("couverture", e.target.value)} sx={{ flex: 1 }}>
              {COUVERTURES.map((c) => (
                <MenuItem key={c.valeur} value={c.valeur}>{langue === "en" ? c.en : c.fr}</MenuItem>
              ))}
            </TextField>
            <TextField select size="small" label={L.niveauTechnique} value={ktEffectif}
              onChange={(e) => majCalcul("kt", e.target.value)} sx={{ flex: 1 }}>
              {NIVEAUX_KT.map((n) => (
                <MenuItem key={n.valeur} value={n.valeur}>{langue === "en" ? n.en : n.fr}</MenuItem>
              ))}
            </TextField>
            <TextField size="small" type="number" label={L.marge}
              value={calcul.marge === "" ? "" : calcul.marge}
              placeholder={String(tarifs?.margeDefaut ?? "")}
              onChange={(e) => majCalcul("marge", e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 0.1 } }} sx={{ width: { xs: "100%", sm: 120 } }} />
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Typography variant="body2" color="text.secondary">{L.cu} : <strong>{fmt(resultats.cu)}</strong></Typography>
              <Typography variant="body2" color="text.secondary">{L.ci} : <strong>{fmt(resultats.ci)}</strong></Typography>
              <Typography variant="body2" color="text.secondary">{L.cf} : <strong>{fmt(resultats.cf)}</strong></Typography>
              <Typography variant="body2" color="text.secondary">{L.cr} : <strong>{fmt(resultats.cr)}</strong></Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="subtitle1" fontWeight={700}>
                {L.prixClient} : {fmt(resultats.prixClient)}
              </Typography>
              <Button size="small" variant="outlined" onClick={injecterLignes}>
                {L.injecter}
              </Button>
            </Stack>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between">
            <TextField size="small" label={L.message} value={message} multiline minRows={2} fullWidth
              placeholder={L.messagePlaceholder}
              onChange={(e) => setMessage(e.target.value)} />
            <Stack spacing={0.5} sx={{ minWidth: 200, justifyContent: "center" }}>
              <Typography variant="body2" color="text.secondary">{L.totalHt} : <strong>{fmt(totaux.totalHt)}</strong></Typography>
              <Typography variant="body2" color="text.secondary">{appliquerTva ? L.tva : L.tva0} : <strong>{fmt(totaux.tva)}</strong></Typography>
              <Typography variant="h6">{L.totalTtc} : {fmt(totaux.totalTtc)}</Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={appliquerTva}
                    onChange={(e) => setAppliquerTva(e.target.checked)}
                  />
                }
                label={L.tvaOption}
                sx={{ mt: 0.5, "& .MuiTypography-root": { fontSize: "0.8rem" } }}
              />
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: "wrap", gap: 1 }}>
        <Button onClick={onClose} disabled={Boolean(busy)}>{L.fermer}</Button>
        <Button variant="outlined" startIcon={<PictureAsPdfIcon />} onClick={telechargerPdf}
          disabled={Boolean(busy) || !client.nom.trim() || lignesPdf.length === 0}>
          {L.telechargerPdf}
        </Button>
        <Button variant="contained" startIcon={<EmailIcon />} onClick={envoyerDevis}
          disabled={Boolean(busy) || !client.email.trim() || lignesPdf.length === 0}>
          {busy === "email" ? L.envoi : (demande?.id ? L.envoyerEmailTraite : L.envoyerEmail)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
