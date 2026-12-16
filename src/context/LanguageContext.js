"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Clé localStorage mémorisant la langue choisie par le visiteur.
export const CLE_LANGUE = "bft_lang";
export const LANGUES = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
];

// Dictionnaire des textes fixes de l'interface (Navbar, Footer, formulaires, CTA…).
// Les contenus dynamiques (Firestore) passent par `pickLang`, pas par ce dictionnaire.
const DICTIONNAIRE = {
  fr: {
    // Navigation
    "nav.accueil": "Accueil",
    "nav.services": "Nos Services",
    "nav.avantages": "Avantages",
    "nav.contact": "Contact",
    "nav.ariaAccueil": "Retour à l'accueil",
    "nav.ouvrirMenu": "Ouvrir le menu",
    "nav.fermerMenu": "Fermer le menu",

    // Appels à l'action
    ctaDevis: "Demander un devis",
    voirDetail: "Voir le détail",
    valeurEntreprise: "Valeur pour l’entreprise",
    voirTousServices: "Voir tous nos services",
    devisPour: "Demander un devis pour",

    // Catalogue / pages
    nosServices: "Nos services",
    servicesPageIntro:
      "Support informatique, administration Microsoft 365 et sécurisation de votre environnement : découvrez le détail de chacune de nos propositions.",
    proposition: "Proposition",
    catalogueBientot: "Le catalogue sera bientôt disponible.",
    reessayer: "Réessayer",

    // Page Contact
    devisTitre: "Demander un devis",
    devisSousTitre:
      "Gratuit et sans engagement — Réponse sous 24h",
    adresse: "Adresse",

    // Footer
    "footer.navigation": "Navigation",
    "footer.contact": "Contact",
    footerDroits: "Tous droits réservés.",

    // Valeurs affichées en badges (Footer / Hero par défaut)
    valeurs: ["Réactivité", "Sécurité", "Performance", "Accompagnement"],

    // Bannière CTA (valeurs par défaut)
    ctaSurTitre: "Contact",
    ctaTitre: "Un projet, une question ?",
    ctaMotCle: "Parlons-en.",
    ctaDescription:
      "Décrivez-nous votre besoin : nous revenons vers vous rapidement avec une proposition adaptée à votre entreprise.",

    // Formulaire de devis
    "form.nomComplet": "Nom complet",
    "form.entreprise": "Entreprise",
    "form.emailPro": "Email professionnel",
    "form.telephone": "Téléphone / WhatsApp",
    "form.offreConcernee": "Offre concernée",
    "form.autreBesoin": "Autre besoin / Je ne sais pas encore",
    "form.votreBesoin": "Votre besoin",
    "form.chargementOffres": "Chargement des offres…",
    "form.envoyerDemande": "Envoyer ma demande",
    "form.envoiEnCours": "Envoi en cours…",
    "form.succes":
      "Merci ! Votre demande a bien été envoyée. Nous vous recontactons très rapidement.",
    "form.erreurGenerique":
      "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
    "form.erreurPermission":
      "L'envoi est momentanément indisponible. Contactez-nous par WhatsApp ({whatsapp}) ou par email ({email}).",
    "form.erreurNom": "Veuillez indiquer votre nom.",
    "form.erreurEmail": "Adresse email invalide.",
    "form.erreurTelephone": "Numéro de téléphone invalide.",
    "form.erreurMessage":
      "Décrivez votre besoin en quelques mots (10 caractères minimum).",
    "form.nbUsers": "Nombre d'utilisateurs / postes",
    "form.nbReseau": "Équipements réseau (routeurs, switches, Wi-Fi)",
    "form.nbServeurs": "Serveurs & stockage",
    "form.couverture": "Couverture souhaitée",
    "form.couverturePartTime": "Part-time — 4h/j ouvrés",
    "form.couvertureFullTime": "Full-time — 8h/j ouvrés",
    "form.couvertureExtended": "Extended — 12h/j ouvrés",
    "form.couverture24_7": "24h/24 — 7j/7",
    "form.servicesSelectionnes": "Services souhaités (un ou plusieurs)",
    "form.prestations": "Prestations",
    "form.toutCocher": "Tout cocher",
    "form.toutDecocher": "Tout décocher",
    "form.nonRenseigne": "— Non renseigné —",
    "form.modalite": "Modalité d'accompagnement",
    "form.modaliteAssistance": "Assistance ponctuelle",
    "form.modaliteMaintenance": "Contrat de maintenance",
    "form.modaliteInfogerance": "Infogérance",
    "form.modaliteIngenieur": "Ingénieur dédié",
    "form.complexite": "Complexité du besoin",
    "form.niveauStandard": "Standard",
    "form.niveauTechnique": "Technique",
    "form.niveauAvance": "Avancé",
    "form.niveauExpert": "Expert",
    "form.environnement": "Environnement",
    "form.envCloud": "Cloud",
    "form.envSurSite": "Sur site (on-premise)",
    "form.envHybride": "Hybride",
    "form.delai": "Délai souhaité",
    "form.delaiUrgent": "Urgent — sous 48 h",
    "form.delaiSemaine": "Sous 1 semaine",
    "form.delaiPlanifie": "Planifié / à définir",

    // Divers
    "topbar.whatsapp": "Nous écrire sur WhatsApp",
    "topbar.email": "Envoyer un email à",
  },
  en: {
    "nav.accueil": "Home",
    "nav.services": "Our Services",
    "nav.avantages": "Advantages",
    "nav.contact": "Contact",
    "nav.ariaAccueil": "Back to home",
    "nav.ouvrirMenu": "Open menu",
    "nav.fermerMenu": "Close menu",

    ctaDevis: "Request a quote",
    voirDetail: "View details",
    valeurEntreprise: "Business value",
    voirTousServices: "View all our services",
    devisPour: "Request a quote for",

    nosServices: "Our services",
    servicesPageIntro:
      "IT support, Microsoft 365 administration and securing your environment: discover the details of each of our offerings.",
    proposition: "Offering",
    catalogueBientot: "The catalogue will be available soon.",
    reessayer: "Retry",

    devisTitre: "Request a quote",
    devisSousTitre:
      "Free and no obligation — Reply within 24h",
    adresse: "Address",

    "footer.navigation": "Navigation",
    "footer.contact": "Contact",
    footerDroits: "All rights reserved.",

    valeurs: ["Responsiveness", "Security", "Performance", "Support"],

    ctaSurTitre: "Contact",
    ctaTitre: "A project, a question?",
    ctaMotCle: "Let's talk.",
    ctaDescription:
      "Tell us about your needs: we will get back to you quickly with a proposal tailored to your business.",

    "form.nomComplet": "Full name",
    "form.entreprise": "Company",
    "form.emailPro": "Work email",
    "form.telephone": "Phone / WhatsApp",
    "form.offreConcernee": "Service of interest",
    "form.autreBesoin": "Other need / Not sure yet",
    "form.votreBesoin": "Your needs",
    "form.chargementOffres": "Loading services…",
    "form.envoyerDemande": "Send my request",
    "form.envoiEnCours": "Sending…",
    "form.succes":
      "Thank you! Your request has been sent. We will get back to you very soon.",
    "form.erreurGenerique":
      "An error occurred while sending. Please try again.",
    "form.erreurPermission":
      "Sending is temporarily unavailable. Contact us on WhatsApp ({whatsapp}) or by email ({email}).",
    "form.erreurNom": "Please enter your name.",
    "form.erreurEmail": "Invalid email address.",
    "form.erreurTelephone": "Invalid phone number.",
    "form.erreurMessage":
      "Describe your needs in a few words (10 characters minimum).",
    "form.nbUsers": "Number of users / workstations",
    "form.nbReseau": "Network equipment (routers, switches, Wi-Fi)",
    "form.nbServeurs": "Servers & storage",
    "form.couverture": "Desired coverage",
    "form.couverturePartTime": "Part-time — 4h/day business days",
    "form.couvertureFullTime": "Full-time — 8h/day business days",
    "form.couvertureExtended": "Extended — 12h/day business days",
    "form.couverture24_7": "24/7 — 7 days a week",
    "form.servicesSelectionnes": "Desired services (one or more)",
    "form.prestations": "Service items",
    "form.toutCocher": "Check all",
    "form.toutDecocher": "Uncheck all",
    "form.nonRenseigne": "— Not specified —",
    "form.modalite": "Engagement type",
    "form.modaliteAssistance": "One-off assistance",
    "form.modaliteMaintenance": "Maintenance contract",
    "form.modaliteInfogerance": "Managed services",
    "form.modaliteIngenieur": "Dedicated engineer",
    "form.complexite": "Needs complexity",
    "form.niveauStandard": "Standard",
    "form.niveauTechnique": "Technical",
    "form.niveauAvance": "Advanced",
    "form.niveauExpert": "Expert",
    "form.environnement": "Environment",
    "form.envCloud": "Cloud",
    "form.envSurSite": "On-premise",
    "form.envHybride": "Hybrid",
    "form.delai": "Desired timeframe",
    "form.delaiUrgent": "Urgent — within 48h",
    "form.delaiSemaine": "Within 1 week",
    "form.delaiPlanifie": "Scheduled / to be defined",

    "topbar.whatsapp": "Message us on WhatsApp",
    "topbar.email": "Send an email to",
  },
};

// Ancien nom de marque encore présent dans d'anciens documents Firestore :
// il est remplacé par « BFT » à l'affichage (les données ne sont pas modifiées).
export function nettoyerMarque(texte) {
  return typeof texte === "string" ? texte.replaceAll("EniaxiQ", "BFT") : texte;
}

function nettoyerDeep(valeur) {
  if (typeof valeur === "string") return nettoyerMarque(valeur);
  if (Array.isArray(valeur)) return valeur.map(nettoyerDeep);
  if (valeur && typeof valeur === "object") {
    return Object.fromEntries(Object.entries(valeur).map(([cle, item]) => [cle, nettoyerDeep(item)]));
  }
  return valeur;
}

function resoudreCle(dictionnaire, cle) {
  // Clé plate (« nav.accueil ») ou chemin imbriqué (« form » → « nomComplet »).
  if (dictionnaire?.[cle] !== undefined) return dictionnaire[cle];
  return cle.split(".").reduce((noeud, partie) => noeud?.[partie], dictionnaire);
}

const LanguageContext = createContext(null);

/**
 * Contexte de langue du site (FR / EN).
 *  - lang     : "fr" ou "en", persisté dans localStorage ("bft_lang")
 *  - setLang  : change la langue sans recharger la page
 *  - t(cle)   : traduit un texte fixe de l'interface (voir DICTIONNAIRE)
 *  - pickLang : lit `objet[champ + "_en"]` quand lang === "en",
 *               avec repli sur `objet[champ]` (jamais vide)
 */
export function LanguageProvider({ children }) {
  // "fr" au premier rendu (identique au HTML serveur), puis lecture du choix mémorisé.
  const [lang, setLangState] = useState("fr");

  useEffect(() => {
    const sauvegarde = window.localStorage.getItem(CLE_LANGUE);
    if (sauvegarde !== "fr" && sauvegarde !== "en") return;
    // Différé d'une image : évite un setState synchrone dans l'effet
    // (règle react-hooks/set-state-in-effect) et un flash de rendu.
    const frame = requestAnimationFrame(() => setLangState(sauvegarde));
    return () => cancelAnimationFrame(frame);
  }, []);

  const setLang = useCallback((nouvelleLangue) => {
    setLangState(nouvelleLangue);
    try {
      window.localStorage.setItem(CLE_LANGUE, nouvelleLangue);
    } catch {
      // localStorage indisponible (navigation privée…) : la langue reste valide pour la session.
    }
  }, []);

  // Garde l'attribut <html lang> et le titre de l'onglet synchronisés.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === "en"
        ? "Brothers of Future Tech — IT Services, Cloud & Cybersecurity"
        : "Brothers of Future Tech — Services IT, Cloud & Cybersécurité";
  }, [lang]);

  const pickLang = useCallback(
    (objet, champ) => {
      if (objet == null) return objet;
      const valeurFr = objet[champ];
      if (lang !== "en") return valeurFr;

      const anglaise = objet[`${champ}_en`];
      if (Array.isArray(anglaise)) {
        if (!anglaise.length) return nettoyerDeep(valeurFr);
        const fr = Array.isArray(valeurFr) ? valeurFr : [];
        const remplie = anglaise.some((item) => String(item ?? "").trim());
        if (!remplie) return nettoyerDeep(valeurFr);
        // Repli par élément : une case anglaise vide reprend le texte français.
        return nettoyerDeep(
          anglaise.map((item, index) =>
            String(item ?? "").trim() ? item : (fr[index] ?? item)
          )
        );
      }
      const resultat =
        typeof anglaise === "string" && anglaise.trim() ? anglaise : valeurFr;
      return nettoyerDeep(resultat);
    },
    [lang]
  );

  const t = useCallback(
    (cle, parametres) => {
      let texte = resoudreCle(DICTIONNAIRE[lang] ?? DICTIONNAIRE.fr, cle);
      if (texte === undefined) texte = resoudreCle(DICTIONNAIRE.fr, cle);
      if (typeof texte === "string" && parametres) {
        for (const [cleParam, valeur] of Object.entries(parametres)) {
          texte = texte.replaceAll(`{${cleParam}}`, valeur);
        }
      }
      return texte;
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, pickLang, t }),
    [lang, setLang, pickLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const contexte = useContext(LanguageContext);
  if (!contexte) {
    throw new Error("useLanguage() doit être utilisé dans un <LanguageProvider>.");
  }
  return contexte;
}

/** Champs de texte d'un service pouvant exister en version anglaise. */
const CHAMPS_SERVICE_TRADUISIBLES = [
  "titre",
  "sousTitre",
  "objectif",
  "valeurEntreprise",
  "tarifIndicatif",
];

function categoriesOntDuContenu(categories) {
  return (
    Array.isArray(categories) &&
    categories.some(
      (categorie) =>
        String(categorie?.sous_titre ?? categorie?.titre ?? "").trim() ||
        (categorie?.prestations ?? []).some((prestation) => String(prestation ?? "").trim())
    )
  );
}

/**
 * Renvoie une copie du service dont les champs textuels sont remplacés par leur
 * version anglaise (`*_en`, `categories_en`…) quand `lang === "en"`.
 * Toute version anglaise vide ou absente retombe sur le texte français.
 */
export function serviceEnLangue(service, lang) {
  if (!service) return service;
  if (lang !== "en") return nettoyerDeep(service);

  const copie = { ...service };
  for (const champ of CHAMPS_SERVICE_TRADUISIBLES) {
    const anglais = service[`${champ}_en`];
    if (typeof anglais === "string" && anglais.trim()) copie[champ] = anglais;
  }

  // Les prestations anglaises vivent dans `categories_en` (structure identique à
  // `categories`). Les anciens champs `prestations_en` / `sousCategories_en` sont
  // aussi acceptés en repli.
  if (categoriesOntDuContenu(service.categories_en)) {
    copie.categories = service.categories_en;
    copie.prestations = undefined;
    copie.sousCategories = undefined;
  } else if (Array.isArray(service.prestations_en) && service.prestations_en.length) {
    copie.prestations = service.prestations_en;
    copie.categories = undefined;
    copie.sousCategories = undefined;
  } else if (categoriesOntDuContenu(service.sousCategories_en)) {
    copie.sousCategories = service.sousCategories_en;
    copie.categories = undefined;
    copie.prestations = undefined;
  }

  return nettoyerDeep(copie);
}
