"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import SendIcon from "@mui/icons-material/Send";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import useServices from "@/hooks/useServices";
import { creerDemandeDevis as ajouterDevis } from "@/lib/firebase/devis";
import { envoyerEmailDevis, envelopperHtmlBft } from "@/lib/email/sendDevisEmail";
import { BFT_COLORS } from "@/themes/theme";
import useSiteSettings, { useContactPage, useTarifs, useWhatsAppLien } from "@/hooks/useSiteSettings";
import { serviceEnLangue, useLanguage } from "@/context/LanguageContext";

const VALEURS_INITIALES = {
  nom: "",
  entreprise: "",
  email: "",
  telephone: "",
  message: "",
  nbUsers: "0",
  nbReseau: "0",
  nbServeurs: "0",
  couverture: "full-time",
  siteWeb: "", // champ piège anti-spam (doit rester vide)
};

const OPTIONS_COUVERTURE = [
  { valeur: "part-time", cle: "form.couverturePartTime" },
  { valeur: "full-time", cle: "form.couvertureFullTime" },
  { valeur: "extended", cle: "form.couvertureExtended" },
  { valeur: "24-7", cle: "form.couverture24_7" },
];

// Les 3 niveaux techniques d'intervention, proposés par service coché.
const NIVEAUX_INTERVENTION = [
  { valeur: "n1", fr: "Niveau 1 (N1)", en: "Level 1 (N1)" },
  { valeur: "n2", fr: "Niveau 2 (N2)", en: "Level 2 (N2)" },
  { valeur: "n3", fr: "Niveau 3 (N3)", en: "Level 3 (N3)" },
];

// Niveaux d'intervention autorisés selon le service :
//  - 01 Assistance & 05 Gestion du parc → N1, N2, N3 (défaut N1)
//  - 02 Cloud/M365, 03 Infrastructure, 04 Cybersécurité, 06 Sauvegarde → N2, N3 (défaut N2)
function getNiveauxAutorises(service) {
  const numero = String(service?.numero ?? "").replace(/\D/g, "").padStart(2, "0");
  if (["02", "03", "04", "06"].includes(numero)) return ["n2", "n3"];
  if (["01", "05"].includes(numero)) return ["n1", "n2", "n3"];
  // Repli sur le titre (insensible à la casse et aux accents) si le numéro manque.
  const titre = String(service?.titre ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  if (/cloud|m365|microsoft|infrastructure|reseau|cyber|securite|sauvegarde|backup|continuite/.test(titre)) {
    return ["n2", "n3"];
  }
  return ["n1", "n2", "n3"];
}



// Libellés propres au sélecteur compact + modale (le reste passe par t()).
const LIBELLES_MODAL = {
  fr: {
    panneauBesoins: "Vos besoins techniques",
    niveauGlobal: "Niveau d'intervention global souhaité",
    coordonnees: "Vos coordonnées & entreprise",
    whatsapp: "Envoyer aussi sur WhatsApp",
  },
  en: {
    panneauBesoins: "Your technical needs",
    niveauGlobal: "Desired overall intervention level",
    coordonnees: "Your contact & company details",
    whatsapp: "Also send via WhatsApp",
  },
};

/**
 * Normalise le titre d'un service venant de Firestore (parfois en MAJUSCULES
 * avec préfixe "01 —") : retire le numéro, met en casse de phrase et
 * rétablit les acronymes (IT, Microsoft 365, Cloud).
 */
function formatServiceLabel(rawTitle) {
  const sansNumero = String(rawTitle ?? "").replace(/^\d+\s*[·•\-–.:]?\s*/g, "");
  const phrase = sansNumero.toLowerCase();
  const capitee = phrase.charAt(0).toUpperCase() + phrase.slice(1);
  return capitee
    .replace(/\bit\b/g, "IT")
    .replace(/\bmicrosoft 365\b/g, "Microsoft 365")
    .replace(/\bcloud\b/g, "Cloud");
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function envoyerNotificationAdmin(demande) {
  // API Web3Forms : https://docs.web3forms.com/getting-started/api-reference
  const reponse = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    keepalive: true,
    body: JSON.stringify({
      access_key: "11ade6a3-b371-4add-9f2b-8c4b7b772416",
      subject: `Nouvelle demande de devis BFT - ${demande.nom}`,
      Nom: demande.nom,
      Entreprise: demande.entreprise,
      email: demande.email,
      "Téléphone": demande.telephone,
      "Service choisi": demande.serviceTitre || "Non précisé",
      "Utilisateurs / postes": demande.nbUsers,
      "Équipements réseau": demande.nbReseau,
      "Serveurs & stockage": demande.nbServeurs,
      "Couverture": demande.couverture,
      "Niveau d'intervention": demande.complexite || "—",
      "Services choisis": (demande.servicesSelectionnes ?? [])
        .map((s) => s.titre).filter(Boolean).join(", ") || "—",
      message: demande.message,
    }),
  });

  if (!reponse.ok || (await reponse.json()).success !== true) {
    throw new Error("Envoi Web3Forms refusé.");
  }
}

const COUVERTURE_LIBELLES = {
  fr: { "part-time": "Part-time 4h/j", "full-time": "Full-time 8h/j", extended: "Extended 12h/j", "24-7": "24h/24 7j/7" },
  en: { "part-time": "Part-time", "full-time": "Full-time", extended: "Extended", "24-7": "24/7" },
};

function genererNumeroDevis() {
  const annee = new Date().getFullYear();
  const suffixe = String(Math.floor(Math.random() * 900) + 100);
  return `BFT-${annee}-${suffixe}`;
}

// Numéro de service normalisé ("1" → "01") pour retrouver son poids.
function numeroService(service) {
  const chiffres = String(service?.numero ?? "").match(/\d+/)?.[0] ?? "";
  return chiffres ? chiffres.padStart(2, "0") : "";
}

/**
 * Répartit un total en centimes entre des cibles proportionnellement à leur
 * poids (`poidsServices` de `parametres_site/tarifs`, défaut 1.0). Les parts
 * non finales sont arrondies à l'inférieur et le reste va sur la dernière
 * ligne : la somme est strictement égale au total.
 */
function repartirCentimes(totalCentimes, cibles, poidsServices) {
  const poids = cibles.map((c) => {
    const p = Number(poidsServices?.[numeroService(c)]);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const somme = poids.reduce((a, b) => a + b, 0) || cibles.length;
  let cumul = 0;
  return cibles.map((cible, index) => {
    const centimes = index === cibles.length - 1
      ? totalCentimes - cumul
      : Math.floor((totalCentimes * poids[index]) / somme);
    cumul += centimes;
    return centimes;
  });
}

/**
 * Envoie au client le récapitulatif de sa demande dès la soumission du
 * formulaire (en arrière-plan, sans bloquer l'UX), avec le devis officiel
 * joint en PDF quand l'estimation est complète. Passe par /api/send-devis
 * (Resend, Cloudflare Pages) avec repli automatique sur EmailJS en local.
 */
async function envoyerRecapEmailClient(demande, langue, totalEstime, { poidsServices = null, services = null, sloganConfiance = "" } = {}) {
  const en = langue === "en";
  const fmt = (n) => Number(n || 0).toLocaleString(en ? "en-US" : "fr-FR", { maximumFractionDigits: 0 });
  const couvertureTxt = COUVERTURE_LIBELLES[en ? "en" : "fr"][demande.couverture] ?? demande.couverture;
  const servicesTxt = (demande.servicesSelectionnes ?? [])
    .map((s) => formatServiceLabel(s.titre)).filter(Boolean).join(", ") || "—";

  // Devis minimal pour la pièce jointe PDF : une ligne par service, montant
  // réparti selon les poids configurés dans parametres_site/tarifs.
  let devis = null;
  if (totalEstime > 0) {
    // Objets complets (avec numero) si disponibles, sinon les données Firestore.
    const bruts = Array.isArray(services) && services.length
      ? services
      : (demande.servicesSelectionnes ?? []);
    const paires = bruts
      .map((s) => ({ service: s, titre: formatServiceLabel(s.titre) }))
      .filter((p) => p.titre);
    const cibles = paires.length
      ? paires
      : [{ service: {}, titre: en ? "Quote request" : "Demande de devis" }];
    const totalCentimes = Math.round(totalEstime * 100);
    const parts = repartirCentimes(totalCentimes, cibles.map((p) => p.service), poidsServices);
    devis = {
      langue: en ? "en" : "fr",
      devise: "EUR",
      numero: genererNumeroDevis(),
      date: new Date(),
      validiteJours: 30,
      client: {
        nom: demande.nom,
        entreprise: demande.entreprise,
        email: demande.email,
        telephone: demande.telephone,
      },
      serviceTitre: demande.serviceTitre || "",
      sloganConfiance,
      lignes: cibles.map((p, index) => ({
        designation: p.titre,
        quantite: 1,
        prixUnitaire: parts[index] / 100,
      })),
      message: "",
      tauxTva: 0,
    };
  }

  const sujet = en
    ? "Quote request received — Brothers of Future Tech"
    : "Demande de devis reçue — Brothers of Future Tech";

  const texte = [
    en ? `Hello ${demande.nom},` : `Bonjour ${demande.nom},`,
    "",
    en
      ? "We confirm receipt of your quote request at Brothers of Future Tech (BFT)."
      : "Nous confirmons la bonne réception de votre demande de devis chez Brothers of Future Tech (BFT).",
    "",
    en ? "YOUR REQUEST" : "VOTRE DEMANDE",
    `• ${en ? "Services" : "Services"} : ${servicesTxt}`,
    `• ${en ? "Level" : "Niveau"} : ${demande.complexite || "—"} · ${en ? "Users" : "Postes"} : ${demande.nbUsers || 0} · ${en ? "Network" : "Réseau"} : ${demande.nbReseau || 0} · ${en ? "Servers" : "Serveurs"} : ${demande.nbServeurs || 0} · ${en ? "Coverage" : "Couverture"} : ${couvertureTxt}`,
    "",
    ...(totalEstime > 0
      ? [
          `${en ? "Indicative budget estimate" : "Estimation budgétaire indicative"} : ${fmt(totalEstime)} € HT${en ? " / month" : " / mois"}`,
          devis
            ? (en
                ? "Our official quote is attached to this email as a PDF — please review it at your convenience."
                : "Notre devis officiel vous est joint à cet email au format PDF — nous vous invitons à le consulter.")
            : "",
        ]
      : []),
    "",
    en
      ? "Our technical team will validate your environment and send you the official detailed quote within 24 business hours. WhatsApp : +261 34 33 863 55"
      : "Notre équipe technique va valider votre environnement et vous transmettre le devis officiel détaillé sous 24h ouvrées. WhatsApp : +261 34 33 863 55",
    "",
    "Brothers of Future Tech",
  ].filter((ligne, i, arr) => ligne !== "" || arr[i - 1] !== "").join("\n");

  // Version HTML avec les couleurs BFT (bleu nuit / doré).
  const lignesHtml = [
    `<p>${en ? `Hello ${demande.nom},` : `Bonjour ${demande.nom},`}</p>`,
    `<p>${en
      ? "We confirm receipt of your quote request at <strong>Brothers of Future Tech (BFT)</strong>."
      : "Nous confirmons la bonne réception de votre demande de devis chez <strong>Brothers of Future Tech (BFT)</strong>."}</p>`,
    `<h3 style="color:#0f172a;margin:18px 0 8px;">${en ? "YOUR REQUEST" : "VOTRE DEMANDE"}</h3>`,
    `<ul style="margin:0;padding-left:20px;">`,
    `<li><strong>${en ? "Services" : "Services"}</strong> : ${servicesTxt}</li>`,
    `<li><strong>${en ? "Level" : "Niveau"}</strong> : ${demande.complexite || "—"} · <strong>${en ? "Users" : "Postes"}</strong> : ${demande.nbUsers || 0} · <strong>${en ? "Network" : "Réseau"}</strong> : ${demande.nbReseau || 0} · <strong>${en ? "Servers" : "Serveurs"}</strong> : ${demande.nbServeurs || 0} · <strong>${en ? "Coverage" : "Couverture"}</strong> : ${couvertureTxt}</li>`,
    `</ul>`,
    ...(totalEstime > 0
      ? [
          `<div style="margin:16px 0;padding:14px 18px;background:#fffbeb;border:1px solid #f5b800;border-radius:8px;">`,
          `<strong>${en ? "Indicative budget estimate" : "Estimation budgétaire indicative"} :</strong> `,
          `<span style="font-size:18px;color:#b45309;font-weight:bold;">${fmt(totalEstime)} € HT${en ? " / month" : " / mois"}</span>`,
          devis
            ? `<div style="margin-top:8px;color:#92400e;">${en
                ? "Our official quote is attached to this email as a PDF — please review it at your convenience."
                : "Notre devis officiel vous est joint à cet email au format PDF — nous vous invitons à le consulter."}</div>`
            : "",
          `</div>`,
        ]
      : []),
    `<p>${en
      ? "Our technical team will validate your environment and send you the official detailed quote within 24 business hours. WhatsApp : <strong>+261 34 33 863 55</strong>"
      : "Notre équipe technique va valider votre environnement et vous transmettre le devis officiel détaillé sous 24h ouvrées. WhatsApp : <strong>+261 34 33 863 55</strong>"}</p>`,
    `<p style="color:#64748b;">Brothers of Future Tech</p>`,
  ].join("\n");

  return envoyerEmailDevis({
    toEmail: demande.email,
    toName: demande.nom,
    subject: sujet,
    text: texte,
    html: envelopperHtmlBft(lignesHtml, { en }),
    devis,
  });
}

function valider(valeurs, t) {
  const erreurs = {};
  if (valeurs.nom.trim().length < 2) erreurs.nom = t("form.erreurNom");
  if (!REGEX_EMAIL.test(valeurs.email.trim())) erreurs.email = t("form.erreurEmail");
  if (valeurs.telephone.trim() && valeurs.telephone.replace(/\D/g, "").length < 6) {
    erreurs.telephone = t("form.erreurTelephone");
  }
  if (valeurs.message.trim().length < 10) {
    erreurs.message = t("form.erreurMessage");
  }
  return erreurs;
}

// Style des champs sur fond sombre (sections bleu nuit).
const champsSombresSx = {
  "& .MuiOutlinedInput-root": {
    color: "#fff",
    bgcolor: "rgba(255, 255, 255, 0.06)",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.25)" },
    "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.5)" },
    "&.Mui-focused fieldset": { borderColor: BFT_COLORS.gold },
  },
  "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
  "& .MuiInputLabel-root.Mui-focused": { color: BFT_COLORS.gold },
  "& .MuiSvgIcon-root": { color: "rgba(255, 255, 255, 0.7)" },
  "& .MuiFormHelperText-root.Mui-error": { color: "#ff9d9d" },
  "& .MuiOutlinedInput-root.Mui-error fieldset": { borderColor: "#ff9d9d" },
};

/**
 * Formulaire de demande de devis réutilisable.
 *
 * Props :
 *  - serviceId : id du service à présélectionner (ex. "securisation")
 *  - declencheur : nombre à incrémenter pour re-présélectionner la même offre
 *  - variant   : "light" (fond clair, par défaut) ou "dark" (fond bleu nuit)
 *  - onSuccess : callback appelé après un envoi réussi
 */
export default function QuoteForm({
  compact = false,
  serviceId = "",
  declencheur = 0,
  variant = "light",
  onSuccess,
}) {
  const sombre = variant === "dark";
  const { services, loading: chargementServices } = useServices();
  const { general } = useSiteSettings();
  const { donnees: tarifs } = useTarifs();
  const { donnees: contactPage } = useContactPage();
  const whatsappHref = useWhatsAppLien();
  const { lang, t } = useLanguage();

  const [valeurs, setValeurs] = useState(VALEURS_INITIALES);
  const [erreurs, setErreurs] = useState({});
  // Services cochés (ids) ; niveaux globaux cochés ("N1"/"N2"/"N3", cumulatif).
  const [servicesCoches, setServicesCoches] = useState(() => (serviceId ? [serviceId] : []));
  const [niveauxCoches, setNiveauxCoches] = useState([]);


  // Si l'offre demandée change (ou si le bouton d'une offre est cliqué à nouveau),
  // on repart sur la prop `serviceId`.
  const cleDemande = `${serviceId}|${declencheur}`;
  const [cleVue, setCleVue] = useState(cleDemande);
  if (cleVue !== cleDemande) {
    setCleVue(cleDemande);
    setServicesCoches(serviceId ? [serviceId] : []);
    setNiveauxCoches([]);
  }
  const [statut, setStatut] = useState("repos"); // repos | envoi | succes | erreur
  const [messageErreur, setMessageErreur] = useState("");

  const envoiEnCours = statut === "envoi";

  const servicesSelectionnes = services.filter((s) => servicesCoches.includes(s.id));
  const premierService = servicesSelectionnes[0] ?? null;
  const M = LIBELLES_MODAL[lang] ?? LIBELLES_MODAL.fr;

  // Niveaux cochés : tous libres (N1/N2/N3 cumulables, le plus élevé retenu).
  // La suggestion automatique N2 est gérée dans `basculerService`.
  const niveauxEffectifs = niveauxCoches;

  // Valeur envoyée à Firestore : le niveau le plus élevé coché (N3 > N2 > N1).
  const RANG_NIVEAU = { N1: 1, N2: 2, N3: 3 };
  const complexiteEnvoyee = niveauxEffectifs.length
    ? niveauxEffectifs.reduce((max, n) => (RANG_NIVEAU[n] > RANG_NIVEAU[max] ? n : max))
    : "";

  // ── Estimation budgétaire indicative (temps réel, tarifs Firestore) ──
  // CR = (CU + CI + CF) * KT * KS ; TotalEstimeHT = CR * (1 + marge/100).
  // Seul le prix client final est affiché — jamais le CR ni la marge.
  const estimation = (() => {
    const nbUsers = Math.max(0, Math.floor(Number(valeurs.nbUsers) || 0));
    const nbReseau = Math.max(0, Math.floor(Number(valeurs.nbReseau) || 0));
    const nbServeurs = Math.max(0, Math.floor(Number(valeurs.nbServeurs) || 0));

    // Estimation complète uniquement si : ≥1 service, un niveau N1/N2/N3,
    // une couverture et au moins un volume renseigné (> 0).
    const complet =
      servicesSelectionnes.length > 0 &&
      complexiteEnvoyee !== "" &&
      valeurs.couverture !== "" &&
      (nbUsers > 0 || nbReseau > 0 || nbServeurs > 0);
    if (!complet) {
      return { nbUsers, nbReseau, nbServeurs, total: 0, complet: false };
    }

    // CU progressif par tranche d'utilisateurs.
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

    // KT depuis le niveau global : N2 monte à "avance" si un service
    // infrastructure/cybersécurité/sauvegarde (03/04/06) est coché.
    const numeros = new Set(
      servicesSelectionnes.map((s) =>
        String(s.numero ?? "").replace(/\D/g, "").padStart(2, "0")
      )
    );
    const cleKt =
      complexiteEnvoyee === "N3" ? "expert"
      : complexiteEnvoyee === "N2"
        ? (["03", "04", "06"].some((n) => numeros.has(n)) ? "avance" : "technique")
        : "standard";
    const kt = Number(tarifs?.coeffKT?.[cleKt]) || 1;
    const ks = Number(tarifs?.coeffKS?.[valeurs.couverture]) || 1;
    const marge = Number(tarifs?.margeDefaut ?? 35) || 35;
    const total = Math.round((cu + ci + cf) * kt * ks * (1 + marge / 100));

    return { nbUsers, nbReseau, nbServeurs, total, complet: true };
  })();
  const FORMAT_ESTD = new Intl.NumberFormat(lang === "en" ? "en-US" : "fr-FR", {
    maximumFractionDigits: 0,
  });

  const gererChangement = (champ) => (e) => {
    setValeurs((v) => ({ ...v, [champ]: e.target.value }));
    if (erreurs[champ]) setErreurs((er) => ({ ...er, [champ]: undefined }));
    if (statut === "succes" || statut === "erreur") setStatut("repos");
  };

  // Coche/décoche un service. Service avancé (02/03/04/06) → suggestion
  // automatique de N2 si aucun niveau ≥ N2 n'est encore coché ; l'utilisateur
  // reste libre de cocher/décocher N1, N2 et N3 à tout moment.
  function basculerService(service) {
    const coche = servicesCoches.includes(service.id);
    setServicesCoches((precedents) =>
      coche ? precedents.filter((id) => id !== service.id) : [...precedents, service.id]
    );
    if (!coche && getNiveauxAutorises(service)[0] === "n2") {
      setNiveauxCoches((precedents) =>
        precedents.includes("N2") || precedents.includes("N3")
          ? precedents
          : [...precedents, "N2"]
      );
    }
  }

  // Coche/décoche un niveau global (cumulatif : le plus élevé est retenu).
  function basculerNiveau(niveau) {
    if (envoiEnCours) return;
    setNiveauxCoches((precedents) =>
      precedents.includes(niveau)
        ? precedents.filter((n) => n !== niveau)
        : [...precedents, niveau]
    );
  }

  const reinitialiser = () => {
    setValeurs(VALEURS_INITIALES);
    setErreurs({});
    setServicesCoches(serviceId ? [serviceId] : []);
    setNiveauxCoches([]);
  };

  async function gererEnvoi(e) {
    e.preventDefault();
    if (envoiEnCours) return;

    const nouvellesErreurs = valider(valeurs, t);
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    // Champ piège rempli = robot : on simule un succès sans rien enregistrer.
    if (valeurs.siteWeb) {
      setStatut("succes");
      reinitialiser();
      return;
    }

    setStatut("envoi");
    setMessageErreur("");

    const demande = {
      nom: valeurs.nom.trim().slice(0, 100),
      entreprise: valeurs.entreprise.trim().slice(0, 150),
      email: valeurs.email.trim().toLowerCase().slice(0, 150),
      telephone: valeurs.telephone.trim().slice(0, 30),
      serviceId: premierService?.id ?? "",
      // Titres canoniques (français) joints : l'admin voit tous les services choisis.
      serviceTitre: servicesSelectionnes.map((s) => s.titre?.trim()).filter(Boolean).join(" + ").slice(0, 250),
      // Niveau global = niveau le plus élevé coché (jamais N1 sur demande avancée).
      complexite: complexiteEnvoyee,
      // Services cochés (sans niveau individuel : le niveau est global).
      servicesSelectionnes: servicesSelectionnes.map((s) => ({
        id: String(s.id ?? "").slice(0, 100),
        titre: String(s.titre ?? "").trim().slice(0, 250),
      })),
      message: valeurs.message.trim().slice(0, 2000),
      nbUsers: valeurs.nbUsers,
      nbReseau: valeurs.nbReseau,
      nbServeurs: valeurs.nbServeurs,
      couverture: valeurs.couverture,
      // Estimation indicative calculée côté client (prix client HT, marge incluse).
      estimationHT: estimation.total,
    };

    try {
      await ajouterDevis(demande);
    } catch (err) {
      console.error("[QuoteForm]", err);
      setMessageErreur(
        err?.code === "permission-denied"
          ? t("form.erreurPermission", { whatsapp: general.whatsapp, email: general.email })
          : t("form.erreurGenerique")
      );
      setStatut("erreur");
      return;
    }

    void envoyerNotificationAdmin(demande).catch(() => {
      console.warn("[QuoteForm] Devis enregistré dans Firestore. Notification email indisponible.");
    });
    // Récapitulatif client par EmailJS (arrière-plan, ne bloque pas l'UX).
    void envoyerRecapEmailClient(demande, lang, estimation.total, {
      poidsServices: tarifs?.poidsServices,
      services: servicesSelectionnes,
      sloganConfiance,
    }).catch(() => {
      console.warn("[QuoteForm] Récap client par email indisponible.");
    });
    setStatut("succes");
    reinitialiser();
    onSuccess?.();
  }

  const sxChamp = sombre ? champsSombresSx : undefined;

  // Slogan de confiance + badge essai gratuit (configurables dans /admin/contenu).
  const sloganConfiance = contactPage?.[lang === "en" ? "sloganConfiance_en" : "sloganConfiance"] ?? "";
  const badgeEssaiGratuit = contactPage?.[lang === "en" ? "badgeEssaiGratuit_en" : "badgeEssaiGratuit"] ?? "";

  return (
    <Box component="form" onSubmit={gererEnvoi} noValidate>
      {(sloganConfiance || badgeEssaiGratuit) && (
        <Box
          sx={{
            mb: compact ? 0.75 : 1,
            px: 1.5,
            py: 1,
            borderLeft: "3px solid #f5b800",
            bgcolor: "#fffbeb",
            borderRadius: "4px",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          {sloganConfiance && (
            <Typography sx={{ fontStyle: "italic", fontSize: "0.8rem", color: "#78350f", flex: 1, minWidth: 200 }}>
              « {sloganConfiance} »
            </Typography>
          )}
          {badgeEssaiGratuit && (
            <Box
              component="span"
              sx={{
                fontSize: "0.68rem",
                fontWeight: 700,
                color: "#92400e",
                border: "1px solid #f5b800",
                bgcolor: "#fff",
                borderRadius: "999px",
                px: 1.25,
                py: 0.4,
                whiteSpace: "normal",
                lineHeight: 1.4,
              }}
            >
              {badgeEssaiGratuit}
              {lang === "en"
                ? " — on IT support & fleet supervision services"
                : " — sur les services d'assistance et de supervision de parc"}
            </Box>
          )}
        </Box>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr" },
          gap: compact ? 1 : 1.5,
        }}
      >
        {/* ===== PANNEAU GAUCHE : besoins techniques ===== */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 1.25, md: 1.5 },
            borderRadius: "6px",
            borderColor: sombre ? "rgba(255,255,255,0.15)" : "#cbd5e1",
            bgcolor: sombre ? "rgba(255,255,255,0.04)" : "#fafcff",
            boxShadow: "0 12px 32px rgba(2, 8, 23, 0.09), 0 2px 8px rgba(2, 8, 23, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: compact ? 1 : 1.25,
            height: "100%",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: sombre ? "rgba(255,255,255,0.6)" : "#64748b",
            }}
          >
            {M.panneauBesoins}
          </Typography>

          {/* Services : grille compacte 3×2 de cases à cocher */}
          {chargementServices ? (
            <Typography variant="caption" color="text.secondary">
              {t("form.chargementOffres")}
            </Typography>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                gap: 0.75,
              }}
            >
              {services.map((service) => {
                const coche = servicesCoches.includes(service.id);
                return (
                  <Paper
                    key={service.id}
                    component="button"
                    type="button"
                    onClick={() => basculerService(service)}
                    aria-pressed={coche}
                    sx={{
                      p: 0.75,
                      borderRadius: 0,
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                      border: `1px solid ${coche ? "#1d63dc" : (sombre ? "rgba(255,255,255,0.2)" : "#e2e8f0")}`,
                      bgcolor: coche
                        ? "rgba(29, 99, 220, 0.10)"
                        : (sombre ? "rgba(255,255,255,0.06)" : "#ffffff"),
                      transition: "border-color .15s ease, background-color .15s ease",
                      "&:hover": { borderColor: coche ? "#1d63dc" : "#93c5fd" },
                    }}
                  >
                    <Stack direction="row" alignItems="flex-start" spacing={0.5}>
                      <Checkbox
                        size="small"
                        checked={coche}
                        tabIndex={-1}
                        disableRipple
                        sx={{ p: 0, mt: "-3px" }}
                      />
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        sx={{
                          fontSize: "0.75rem",
                          lineHeight: 1.25,
                          color: sombre ? "#fff" : "#0f172a",
                        }}
                      >
                        {formatServiceLabel(serviceEnLangue(service, lang).titre)}
                      </Typography>
                    </Stack>
                  </Paper>
                );
              })}
            </Box>
          )}

          {/* Niveau d'intervention global */}
          <Box>
            <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 600, ...(sombre ? { color: "#fff" } : {}) }}>
              {M.niveauGlobal}
            </Typography>
            <Box sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 0.75,
            }}>
              {NIVEAUX_INTERVENTION.map((n) => {
                const valeur = n.valeur.toUpperCase();
                const coche = niveauxEffectifs.includes(valeur);
                return (
                  <Paper
                    key={n.valeur}
                    component="button"
                    type="button"
                    onClick={() => basculerNiveau(valeur)}
                    aria-pressed={coche}
                    sx={{
                      p: 1,
                      borderRadius: 0,
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                      border: `1.5px solid ${coche ? "#1d63dc" : (sombre ? "rgba(255,255,255,0.2)" : "#e2e8f0")}`,
                      bgcolor: coche
                        ? "rgba(29, 99, 220, 0.12)"
                        : (sombre ? "rgba(255,255,255,0.06)" : "#ffffff"),
                      transition: "border-color .15s ease, background-color .15s ease",
                      "&:hover": { borderColor: coche ? "#1d63dc" : "#93c5fd" },
                    }}
                  >
                    <Stack direction="row" alignItems="flex-start" spacing={1}>
                      <Checkbox
                        size="small"
                        checked={coche}
                        tabIndex={-1}
                        disableRipple
                        sx={{ p: 0, mt: "-2px" }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ color: sombre ? "#fff" : "#0f172a" }}>
                          {lang === "en" ? n.en : n.fr}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                );
              })}
            </Box>
          </Box>

          {/* Dimensionnement : grille 2×2 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              alignItems: "start",
              mt: 1.5,
            }}
          >
            <TextField
              size={compact ? "small" : undefined}
              type="number"
              label={t("form.nbUsers")}
              value={valeurs.nbUsers}
              onChange={gererChangement("nbUsers")}
              slotProps={{ htmlInput: { min: 0, max: 100000 } }}
              sx={sxChamp}
            />
            <TextField
              size={compact ? "small" : undefined}
              type="number"
              label={t("form.nbReseau")}
              value={valeurs.nbReseau}
              onChange={gererChangement("nbReseau")}
              slotProps={{ htmlInput: { min: 0, max: 10000 } }}
              sx={sxChamp}
            />
            <TextField
              size={compact ? "small" : undefined}
              type="number"
              label={t("form.nbServeurs")}
              value={valeurs.nbServeurs}
              onChange={gererChangement("nbServeurs")}
              slotProps={{ htmlInput: { min: 0, max: 10000 } }}
              sx={sxChamp}
            />
            <TextField
              size={compact ? "small" : undefined}
              select
              label={t("form.couverture")}
              value={valeurs.couverture}
              onChange={gererChangement("couverture")}
              sx={sxChamp}
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              {OPTIONS_COUVERTURE.map(({ valeur, cle }) => (
                <MenuItem key={valeur} value={valeur}>{t(cle)}</MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Votre besoin */}
          <TextField
            size={compact ? "small" : undefined}
            label={t("form.votreBesoin")}
            placeholder={lang === "en"
              ? "E.g., specific migration, business software, or extra details..."
              : "Ex. : migration spécifique, logiciel métier ou détail complémentaire..."}
            value={valeurs.message}
            onChange={gererChangement("message")}
            error={Boolean(erreurs.message)}
            helperText={erreurs.message}
            required
            multiline
            rows={compact ? 2 : 3}
            sx={sxChamp}
            slotProps={{ htmlInput: { maxLength: 2000 } }}
          />
        </Paper>

        {/* ===== PANNEAU DROIT : coordonnées & estimation ===== */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 1.25, md: 1.5 },
            borderRadius: "6px",
            borderColor: sombre ? "rgba(255,255,255,0.15)" : "#cbd5e1",
            bgcolor: sombre ? "rgba(255,255,255,0.04)" : "#fafcff",
            boxShadow: "0 12px 32px rgba(2, 8, 23, 0.09), 0 2px 8px rgba(2, 8, 23, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: compact ? 1 : 1.25,
            height: "100%",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: sombre ? "rgba(255,255,255,0.6)" : "#64748b",
            }}
          >
            {M.coordonnees}
          </Typography>

          {/* Coordonnées : grille 2×2 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              alignItems: "start",
            }}
          >
            <TextField
              size={compact ? "small" : undefined}
              label={t("form.nomComplet")}
              value={valeurs.nom}
              onChange={gererChangement("nom")}
              error={Boolean(erreurs.nom)}
              helperText={erreurs.nom}
              required
              autoComplete="name"
              sx={sxChamp}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextField
              size={compact ? "small" : undefined}
              label={t("form.entreprise")}
              value={valeurs.entreprise}
              onChange={gererChangement("entreprise")}
              autoComplete="organization"
              sx={sxChamp}
              slotProps={{ htmlInput: { maxLength: 150 } }}
            />
            <TextField
              size={compact ? "small" : undefined}
              label={t("form.emailPro")}
              type="email"
              value={valeurs.email}
              onChange={gererChangement("email")}
              error={Boolean(erreurs.email)}
              helperText={erreurs.email}
              required
              autoComplete="email"
              sx={sxChamp}
              slotProps={{ htmlInput: { maxLength: 150 } }}
            />
            <TextField
              size={compact ? "small" : undefined}
              label={t("form.telephone")}
              type="tel"
              value={valeurs.telephone}
              onChange={gererChangement("telephone")}
              error={Boolean(erreurs.telephone)}
              helperText={erreurs.telephone}
              autoComplete="tel"
              sx={sxChamp}
              slotProps={{ htmlInput: { maxLength: 30 } }}
            />
          </Box>

          {/* Estimation budgétaire indicative — prix client HT uniquement (jamais le CR ni la marge) */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: 0,
              borderColor: BFT_COLORS.gold,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: sombre
                ? "linear-gradient(135deg, rgba(212,175,55,0.10), rgba(29,99,220,0.10))"
                : "linear-gradient(135deg, rgba(212,175,55,0.08), rgba(29,99,220,0.06))",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BFT_COLORS.gold, mb: 0.25 }}>
              {lang === "en" ? "Indicative budget estimate" : "Estimation budgétaire indicative"}
            </Typography>
            <Typography
              variant={compact ? "h5" : "h4"}
              sx={{ fontWeight: 800, color: sombre ? "#fff" : "#0f172a", lineHeight: 1.1 }}
            >
              {FORMAT_ESTD.format(estimation.total)} € HT{lang === "en" ? " / month" : " / mois"}
            </Typography>
            <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary" }}>
              {!estimation.complet
                ? (lang === "en"
                    ? "Complete the services, level, and volume (users, network, servers) to see your estimate."
                    : "Complétez les services, le niveau et le volume (postes, réseau, serveurs) pour voir votre estimation.")
                : [
                    servicesSelectionnes.map((s) => formatServiceLabel(serviceEnLangue(s, lang).titre)).join(" + "),
                    `${estimation.nbUsers} ${lang === "en" ? "user(s)" : "utilisateur(s)"}`,
                    estimation.nbReseau ? `${estimation.nbReseau} ${lang === "en" ? "network" : "réseau"}` : "",
                    estimation.nbServeurs ? `${estimation.nbServeurs} ${lang === "en" ? "server(s)" : "serveur(s)"}` : "",
                    lang === "en"
                      ? { "part-time": "Part-time", "full-time": "Full-time", extended: "Extended", "24-7": "24/7" }[valeurs.couverture]
                      : { "part-time": "Part-time 4h/j", "full-time": "Full-time 8h/j", extended: "Extended 12h/j", "24-7": "24h/24 7j/7" }[valeurs.couverture],
                    complexiteEnvoyee ? `${lang === "en" ? "Level" : "Niveau"} ${complexiteEnvoyee}` : "",
                  ].filter(Boolean).join(" · ")}
            </Typography>
            <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary" }}>
              {lang === "en"
                ? "Indicative amount excl. tax — You will receive your official detailed quote within 24 business hours."
                : "Montant indicatif hors taxes — Vous recevrez votre devis officiel détaillé sous 24h ouvrées."}
            </Typography>
          </Paper>

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            size="large"
            fullWidth
            disabled={envoiEnCours}
            startIcon={
              envoiEnCours ? <CircularProgress size={20} color="inherit" /> : <SendIcon />
            }
            sx={{ fontWeight: 700, borderRadius: 0, mt: "auto" }}
          >
            {envoiEnCours ? t("form.envoiEnCours") : t("form.envoyerDemande")}
          </Button>
        </Paper>
      </Box>

      {/* Champ piège anti-spam : invisible pour les humains */}
      <input
        type="text"
        name="siteWeb"
        value={valeurs.siteWeb}
        onChange={gererChangement("siteWeb")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />

      {statut === "succes" && (
        <Alert
          severity="success"
          variant={sombre ? "filled" : "standard"}
          sx={{ mt: 2 }}
          action={whatsappHref ? (
            <Button
              color="success"
              size="small"
              startIcon={<WhatsAppIcon />}
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
            >
              {M.whatsapp}
            </Button>
          ) : undefined}
        >
          {t("form.succes")}
        </Alert>
      )}
      {statut === "erreur" && (
        <Alert severity="error" variant={sombre ? "filled" : "standard"} sx={{ mt: 2 }}>
          {messageErreur}
        </Alert>
      )}

    </Box>
  );
}
