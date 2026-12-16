// Constantes globales du site BFT : coordonnées, navigation, valeurs,
// noms de collections Firestore, rôles et statuts.

export const COMPANY = {
  nom: "EniaxiQ",
  nomComplet: "EniaxiQ",
  slogan: "Penser l’innovation, construire le futur ensemble.",
  telephone: "+261 32 12 312 71",
  telephoneLien: "tel:+261321231271",
  whatsappLien: "https://wa.me/261321231271",
  email: "contact@bft-tech.com",
  emailLien: "mailto:contact@bft-tech.com",
};

// Valeurs de secours de la collection `parametres_site`, document `general`.
// Elles s'affichent tant que le document n'existe pas (ou n'est pas encore chargé) dans Firestore.
//  - nomEntreprise, sigle, slogan, telephone, whatsapp, email : obligatoires (retour à ces valeurs si vides)
//  - sousTitre, logoUrl, adresse, texteFooter : facultatifs (vide = non affiché)
export const GENERAL_DEFAUT = Object.freeze({
  nomEntreprise: COMPANY.nomComplet,
  sigle: "EQ",
  sousTitre: "",
  logoUrl: "",
  slogan: COMPANY.slogan,
  telephone: COMPANY.telephone,
  whatsapp: COMPANY.telephone,
  email: COMPANY.email,
  adresse: "",
  texteFooter: "Tous droits réservés.",
  // Versions anglaises (facultatives) : vides = le site affiche le français.
  sousTitre_en: "",
  slogan_en: "Thinking innovation, building the future together.",
  texteFooter_en: "All rights reserved.",
});

export const ROUTES = {
  accueil: "/",
  services: "/services",
  avantages: "/avantages",
  contact: "/contact",
  login: "/login",
  espaceClient: "/espace-client",
  admin: "/admin",
};

export const NAV_LINKS = [
  { cle: "accueil", label: "Accueil", href: ROUTES.accueil },
  { cle: "services", label: "Nos Services", href: ROUTES.services },
  { cle: "avantages", label: "Avantages", href: ROUTES.avantages },
  { cle: "contact", label: "Contact", href: ROUTES.contact },
];

export const CTA_DEVIS_LABEL = "Demander un devis";

export const VALEURS = ["Réactivité", "Sécurité", "Performance", "Accompagnement"];

export const AVANTAGES = [
  {
    id: 1,
    titre: "1. Comprendre",
    titre_en: "1. Understand",
    description: "Identifier vos besoins, votre environnement et vos priorités.",
    description_en: "Identify your needs, your environment and your priorities.",
    icone: "Tune",
  },
  {
    id: 2,
    titre: "2. Intervenir",
    titre_en: "2. Act",
    description: "Mettre en œuvre les actions convenues et assurer le suivi.",
    description_en: "Implement the agreed actions and provide follow-up.",
    icone: "Groups",
  },
  {
    id: 3,
    titre: "3. Sécuriser",
    titre_en: "3. Secure",
    description: "Appliquer les mesures adaptées à vos systèmes et à vos usages.",
    description_en: "Apply measures suited to your systems and usage.",
    icone: "Shield",
  },
  {
    id: 4,
    titre: "4. Suivre",
    titre_en: "4. Monitor",
    description: "Documenter les interventions et communiquer sur les résultats.",
    description_en: "Document interventions and report on results.",
    icone: "Verified",
  },
];

// Noms des collections Firestore
export const COLLECTIONS = {
  SERVICES: "services",
  DEVIS: "demandes_devis",
  TICKETS: "tickets_support",
  UTILISATEURS: "utilisateurs",
  PARAMETRES: "parametres_site",
};

// Documents de la collection `parametres_site`
export const PARAMETRES_DOCS = {
  GENERAL: "general",
  ACCUEIL: "accueil",
  AVANTAGES: "avantages",
  MODALITES: "modalites",
  TARIFS: "tarifs",
};

export const ROLES = {
  ADMIN: "admin",
  CLIENT: "client",
};

// Statuts proposés (ajustables)
export const STATUTS_DEVIS = {
  NOUVEAU: "nouveau",
  EN_COURS: "en_cours",
  TRAITE: "traite",
};

export const STATUTS_TICKET = {
  OUVERT: "ouvert",
  EN_COURS: "en_cours",
  RESOLU: "resolu",
  FERME: "ferme",
};
