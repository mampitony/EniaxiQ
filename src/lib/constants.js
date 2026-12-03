// Constantes globales du site BFT : coordonnées, navigation, valeurs,
// noms de collections Firestore, rôles et statuts.

export const COMPANY = {
  nom: "BFT",
  nomComplet: "BFT – Brothers of Future Tech",
  slogan: "Ensemble, construisons la technologie de demain.",
  telephone: "+261 32 16 312 71",
  telephoneLien: "tel:+261321631271",
  whatsappLien: "https://wa.me/261321631271",
  email: "contact@bft-tech.com",
  emailLien: "mailto:contact@bft-tech.com",
};

// Valeurs de secours de la collection `parametres_site`, document `general`.
// Elles s'affichent tant que le document n'existe pas (ou n'est pas encore chargé) dans Firestore.
//  - nomEntreprise, sigle, slogan, telephone, whatsapp, email : obligatoires (retour à ces valeurs si vides)
//  - sousTitre, logoUrl, adresse, texteFooter : facultatifs (vide = non affiché)
export const GENERAL_DEFAUT = Object.freeze({
  nomEntreprise: COMPANY.nomComplet,
  sigle: "BFT",
  sousTitre: "Brothers of Future Tech",
  logoUrl: "",
  slogan: COMPANY.slogan,
  telephone: COMPANY.telephone,
  whatsapp: COMPANY.telephone,
  email: COMPANY.email,
  adresse: "",
  texteFooter: "Tous droits réservés.",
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
  { label: "Accueil", href: ROUTES.accueil },
  { label: "Nos Services", href: ROUTES.services },
  { label: "Avantages", href: ROUTES.avantages },
  { label: "Contact", href: ROUTES.contact },
];

export const CTA_DEVIS_LABEL = "Demander un devis";

export const VALEURS = ["Réactivité", "Sécurité", "Performance", "Accompagnement"];

// Section "Pourquoi choisir BFT ?"
// `icone` = clé qui sera associée à une icône @mui/icons-material dans le composant.
export const AVANTAGES = [
  { id: 1, titre: "Expertise certifiée Microsoft", icone: "Verified" },
  { id: 2, titre: "Équipe qualifiée et réactive", icone: "Groups" },
  { id: 3, titre: "Solutions sur mesure", icone: "Tune" },
  { id: 4, titre: "Sécurité garantie", icone: "Shield" },
  {
    id: 5,
    titre: "Continuité d'activité & Accompagnement durable",
    icone: "Handshake",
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
