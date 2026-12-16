import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { LOGO_TAILLE_MAX_CARACTERES } from "@/lib/imageLogo";
import { AVANTAGES, COLLECTIONS, CTA_DEVIS_LABEL, GENERAL_DEFAUT, PARAMETRES_DOCS, VALEURS } from "@/lib/constants";

// Longueur maximale de chaque champ (utilisée par le formulaire admin et à l'enregistrement).
export const LIMITES_GENERAL = {
  nomEntreprise: 100,
  sigle: 4, // tient dans la pastille jaune de 42 px
  sousTitre: 80,
  logoUrl: LOGO_TAILLE_MAX_CARACTERES, // une image importée est stockée en Data URL (≈ 300 Ko max)
  slogan: 200,
  telephone: 30,
  whatsapp: 30,
  email: 150,
  adresse: 250,
  texteFooter: 200,
  // Versions anglaises facultatives des champs traduisibles.
  sousTitre_en: 80,
  slogan_en: 200,
  texteFooter_en: 200,
};

// Champs qui reviennent à leur valeur par défaut s'ils sont vides.
// Les autres (sousTitre, logoUrl, adresse, texteFooter) peuvent être vidés volontairement.
const CHAMPS_OBLIGATOIRES = ["nomEntreprise", "sigle", "slogan", "telephone", "whatsapp", "email"];
const CLES_GENERAL = Object.keys(GENERAL_DEFAUT);

const chiffres = (texte) => String(texte ?? "").replace(/\D/g, "");

// Image importée depuis l'ordinateur puis convertie par `convertirImageEnDataUrl`.
const REGEX_LOGO_DATA_URL = /^data:image\/(?:png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

/**
 * Valeur acceptée pour le logo :
 *  - une image importée (Data URL base64 PNG/JPEG/WEBP/SVG, 300 Ko maximum) ;
 *  - ou une ancienne adresse https://… / un chemin du dossier `public` (ex. /logo.png).
 * Une valeur vide est valide (= pas de logo, le sigle est utilisé).
 */
export function estUrlLogoValide(url) {
  const valeur = String(url ?? "").trim();
  if (valeur === "") return true;
  if (valeur.startsWith("data:")) {
    return valeur.length <= LOGO_TAILLE_MAX_CARACTERES && REGEX_LOGO_DATA_URL.test(valeur);
  }
  return /^(https:\/\/\S+|\/(?!\/)\S*)$/.test(valeur);
}

/**
 * Complète un document Firestore (éventuellement vide ou partiel) avec les valeurs par défaut.
 * Toujours renvoie un objet complet : { nomEntreprise, sigle, sousTitre, logoUrl, slogan,
 * telephone, whatsapp, email, adresse, texteFooter }.
 */
export function fusionnerGeneral(donnees) {
  const resultat = { ...GENERAL_DEFAUT };
  for (const cle of CLES_GENERAL) {
    const valeur = donnees?.[cle];
    if (typeof valeur !== "string") continue;
    const propre = valeur.trim();
    if (propre || !CHAMPS_OBLIGATOIRES.includes(cle)) resultat[cle] = propre;
  }
  // Document modifié à la main dans la console Firebase : on ignore une adresse de logo douteuse.
  if (!estUrlLogoValide(resultat.logoUrl)) resultat.logoUrl = "";
  return resultat;
}

/**
 * Calcule les liens cliquables à partir des informations saisies :
 * l'administrateur ne saisit que le numéro et l'email, jamais les liens eux-mêmes.
 *  - telephoneLien : tel:+261321231271
 *  - whatsappLien  : https://wa.me/261321231271 (format international, sans « + » ni « 00 »)
 *  - emailLien     : mailto:contact@bft-tech.com
 *  - adresseLien   : recherche Google Maps (vide si aucune adresse)
 */
export function construireLiens(general) {
  const telephone = String(general?.telephone ?? "").trim();
  const numeroTelephone = (telephone.startsWith("+") ? "+" : "") + chiffres(telephone);
  const numeroWhatsapp = chiffres(general?.whatsapp).replace(/^00/, "");
  const adresse = String(general?.adresse ?? "").trim();

  return {
    telephoneLien: `tel:${numeroTelephone}`,
    whatsappLien: `https://wa.me/${numeroWhatsapp}`,
    emailLien: `mailto:${String(general?.email ?? "").trim().replace(/^mailto:/i, "")}`,
    adresseLien: adresse
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`
      : "",
  };
}

const refGeneral = () => doc(db, COLLECTIONS.PARAMETRES, PARAMETRES_DOCS.GENERAL);

/** Lit `parametres_site/general`. Si le document n'existe pas encore, renvoie les valeurs par défaut. */
export async function getGeneral() {
  const docSnap = await getDoc(refGeneral());
  return fusionnerGeneral(docSnap.exists() ? docSnap.data() : {});
}

/**
 * Enregistre `parametres_site/general` (création du document au premier enregistrement).
 * `merge: true` conserve d'éventuels autres champs du document.
 * @returns {Promise<object>} les informations générales telles qu'enregistrées
 */
export async function enregistrerGeneral(valeurs) {
  const donnees = {};
  for (const cle of CLES_GENERAL) {
    donnees[cle] = String(valeurs?.[cle] ?? "")
      .trim()
      .slice(0, LIMITES_GENERAL[cle]);
  }
  donnees.email = donnees.email.toLowerCase();
  if (!estUrlLogoValide(donnees.logoUrl)) donnees.logoUrl = "";

  await setDoc(refGeneral(), { ...donnees, updatedAt: serverTimestamp() }, { merge: true });
  return fusionnerGeneral(donnees);
}

export const ACCUEIL_DEFAUT = {
  badge: "Support & Infogérance · Cloud & Microsoft 365 · Cybersécurité",
  badge_en: "IT Support & Managed Services · Cloud & Microsoft 365 · Cybersecurity",
  titre: "Des solutions IT fiables pour une",
  titre_en: "Reliable IT solutions for a",
  motCle: "entreprise plus performante.",
  motCle_en: "more efficient business.",
  sousTitre:
    "EniaxiQ accompagne les entreprises dans la gestion, l'évolution et la sécurisation de leur environnement informatique. De l'assistance aux utilisateurs à l'administration des infrastructures, nous proposons des services adaptés aux besoins opérationnels des organisations.",
  sousTitre_en:
    "BFT supports businesses in managing, evolving and securing their IT environment. From user support to infrastructure administration, we offer services tailored to the operational needs of organisations.",
  servicesTitre: "Une gestion IT complète pour votre entreprise",
  servicesTitre_en: "Complete IT management for your business",
  servicesSousTitre:
    "Support informatique, administration Microsoft 365 et sécurisation de votre environnement : des solutions concrètes pour faire avancer votre activité en toute sérénité.",
  servicesSousTitre_en:
    "IT support, Microsoft 365 administration and security for your environment: concrete solutions to move your business forward with peace of mind.",
  boutonDevis: CTA_DEVIS_LABEL,
  boutonDevis_en: "Request a quote",
  boutonServices: "Découvrir nos services",
  boutonServices_en: "Discover our services",
  titreEngagements: "Nos engagements",
  titreEngagements_en: "Our commitments",
  valeurs: VALEURS,
  valeurs_en: ["Responsiveness", "Security", "Performance", "Support"],
  pointsForts: ["Support & Infogérance", "Cybersécurité"],
  pointsForts_en: ["IT Support & Managed Services", "Cybersecurity"],
};

export const AVANTAGES_DEFAUT = {
  surtitre: "Notre approche",
  surtitre_en: "Our approach",
  titre: "Un service adapté à votre",
  titre_en: "A service tailored to your",
  motCle: "organisation",
  motCle_en: "organisation",
  finTitre: "",
  finTitre_en: "",
  description:
    "Chaque entreprise a des besoins, des contraintes et un environnement informatique qui lui sont propres. EniaxiQ privilégie une approche progressive, avec un périmètre de service défini et un suivi transparent.",
  description_en:
    "Every business has its own needs, constraints and IT environment. BFT favours a progressive approach, with a clearly defined scope of service and transparent follow-up.",
  liste: AVANTAGES,
};

export const MODALITES_DEFAUT = {
  ctaSurTitre: "Contact",
  ctaSurTitre_en: "Contact",
  ctaTitre: "Une offre vous intéresse ? Demandez votre devis.",
  ctaTitre_en: "Interested in an offer? Request your quote.",
  ctaSousTitre:
    "Choisissez l'offre qui vous convient et décrivez votre besoin : nous revenons vers vous rapidement avec une proposition adaptée.",
  ctaSousTitre_en:
    "Choose the offer that suits you and describe your needs: we will get back to you quickly with a tailored proposal.",
  titre: "Modalités d’accompagnement flexibles",
  titre_en: "Flexible support options",
  mention: "Les prestations sont définies selon le contexte technique, le périmètre convenu et les ressources nécessaires à chaque intervention.",
  mention_en: "Services are defined according to the technical context, the agreed scope and the resources required for each intervention.",
  cartes: [
    {
      titre: "Assistance ponctuelle",
      titre_en: "One-off assistance",
      description: "Pour un dépannage, une configuration ou un besoin technique précis.",
      description_en: "For troubleshooting, configuration or a specific technical need.",
    },
    {
      titre: "Contrat de maintenance",
      titre_en: "Maintenance contract",
      description: "Pour planifier les opérations de maintenance et bénéficier d'un suivi régulier.",
      description_en: "To plan maintenance operations and benefit from regular follow-up.",
    },
    {
      titre: "Infogérance",
      titre_en: "Managed services",
      description: "Pour confier à EniaxiQ un périmètre défini de la gestion informatique de votre entreprise.",
      description_en: "To entrust BFT with a defined scope of your company's IT management.",
    },
  ],
};

// Paramètres de tarification (document `parametres_site/tarifs`).
// Formule officielle : CR = (CU + CI + CF) * KT * KS, puis PrixClientHT = CR * (1 + marge/100).
//   CU = coût utilisateurs (progressif par tranche)
//   CI = coût infrastructure (équipements réseau + serveurs)
//   CF = frais fixes (supervision, gestion, ITSM, reporting, gouvernance)
//   KT = coefficient technique, KS = coefficient de couverture
export const TARIFS_DEFAUT = {
  tranchesUsers: [
    { max: 20, prix: 25 },
    { max: 50, prix: 22 },
    { max: 100, prix: 19 },
    { max: 200, prix: 16 },
    { max: null, prix: 13 },
  ],
  prixEquipementReseau: 40,
  prixServeur: 60,
  fraisFixes: 150,
  coeffKT: { standard: 1.0, technique: 1.15, avance: 1.35, expert: 1.55 },
  coeffKS: { "part-time": 0.65, "full-time": 1.0, extended: 1.35, "24-7": 2.5 },
  // Poids relatifs de répartition du total HT entre les services cochés
  // (le service 04 Cybersécurité pèse plus lourd que le 01 Assistance).
  poidsServices: { "01": 1.0, "02": 1.3, "03": 1.7, "04": 2.0, "05": 1.1, "06": 1.4 },
  margeDefaut: 35,
};

export const CONTACT_PAGE_DOC = "contactPage";

export const DEFAULT_SETTINGS = {
  tarifsConfig: TARIFS_DEFAUT,
  contactPage: {
    autresMoyensTitre: "Autres moyens de nous contacter",
    autresMoyensTitre_en: "Other ways to reach us",
    autresMoyensSousTitre: "Vous préférez un échange direct ? Voici les différents moyens de joindre notre équipe.",
    autresMoyensSousTitre_en: "Prefer a direct exchange? Here are the different ways to reach our team.",
    whatsappTitre: "Discuter sur WhatsApp",
    whatsappTitre_en: "Chat on WhatsApp",
    whatsappDescription: "Échangez directement avec notre équipe.",
    whatsappDescription_en: "Chat directly with our team.",
    emailTitre: "Envoyer un email à notre équipe",
    emailTitre_en: "Send an email to our team",
    emailDescription: "Envoyez-nous les détails de votre projet par email.",
    emailDescription_en: "Send us the details of your project by email.",
    appelTitre: "Appel direct & Temps de réponse",
    appelTitre_en: "Direct call & Response time",
    appelDescription: "Nous répondons sous 24 heures ouvrées.",
    appelDescription_en: "We reply within 24 business hours.",
    // Slogan de confiance + offre d'essai gratuit (affichés accueil, contact, PDF).
    sloganConfiance:
      "Notre priorité n'est pas votre budget, mais votre satisfaction : jugez-nous sur nos résultats.",
    sloganConfiance_en:
      "Your satisfaction comes before billing — judge us by our results.",
    badgeEssaiGratuit:
      "1 semaine d'essai gratuit sans engagement (nouveaux clients & tous les 2 mois d'engagement)",
    badgeEssaiGratuit_en:
      "1-week free trial with no commitment (new clients & every 2 months of commitment)",
    whatsappMessagePredefini:
      "Bonjour Brothers of Future Tech (BFT), je viens de visiter votre site web et j'aimerais échanger avec vous concernant vos services informatiques (infogérance, support IT ou Microsoft 365).",
    whatsappMessagePredefini_en:
      "Hello Brothers of Future Tech (BFT), I just visited your website and would like to discuss your IT services (managed services, IT support, or Microsoft 365).",
  },
};

export const ICONES_AVANTAGES = ["Verified", "Groups", "Tune", "Shield", "Handshake"];
export const MAX_AVANTAGES = 30;
export const MAX_TEXTE_CONTENU = 600;

const nettoyerTexte = (texte, defaut = "") =>
  typeof texte === "string" ? texte.trim().slice(0, MAX_TEXTE_CONTENU) : defaut;

function normaliserListeTextes(donnees, cle, defautTableau) {
  const brut = Array.isArray(donnees?.[cle]) ? donnees[cle] : defautTableau;
  // Champ `*_en` absent du document → la case prend la traduction par défaut,
  // jamais une chaîne vide (le site reste affichable en anglais immédiatement).
  return defautTableau.map((valeur, index) => nettoyerTexte(brut[index], valeur));
}

function normaliserContenu(donnees, defaut) {
  if (defaut === TARIFS_DEFAUT) return normaliserTarifs(donnees);

  const textes = Object.fromEntries(
    Object.entries(defaut)
      .filter(([, valeur]) => typeof valeur === "string")
      .map(([cle, valeur]) => [cle, nettoyerTexte(donnees?.[cle], valeur)])
  );

  if (defaut === ACCUEIL_DEFAUT) {
    return {
      ...textes,
      valeurs: normaliserListeTextes(donnees, "valeurs", defaut.valeurs),
      valeurs_en: normaliserListeTextes(donnees, "valeurs_en", defaut.valeurs_en),
      pointsForts: normaliserListeTextes(donnees, "pointsForts", defaut.pointsForts),
      pointsForts_en: normaliserListeTextes(donnees, "pointsForts_en", defaut.pointsForts_en),
    };
  }

  if (defaut === MODALITES_DEFAUT) {
    const cartes = Array.isArray(donnees?.cartes) ? donnees.cartes : defaut.cartes;
    return {
      ...textes,
      cartes: defaut.cartes.map((carte, index) => ({
        titre: nettoyerTexte(cartes[index]?.titre, carte.titre),
        titre_en: nettoyerTexte(cartes[index]?.titre_en, carte.titre_en ?? ""),
        description: nettoyerTexte(cartes[index]?.description, carte.description),
        description_en: nettoyerTexte(cartes[index]?.description_en, carte.description_en ?? ""),
      })),
    };
  }

  if (defaut === DEFAULT_SETTINGS.contactPage) return textes;

  const liste = Array.isArray(donnees?.liste) ? donnees.liste : defaut.liste;
  return {
    ...textes,
    liste: liste
      .slice(0, MAX_AVANTAGES)
      .map((avantage, index) => {
        const texte = typeof avantage === "string" ? avantage : avantage?.titre;
        const descriptionExiste = typeof avantage?.description === "string";
        // Les anciennes étapes regroupaient le titre et la description autour d’un tiret long.
        const ancienFormat = !descriptionExiste && typeof texte === "string"
          ? texte.match(/^(.+?) — ([\s\S]+)$/)
          : null;

        return {
          id: avantage?.id ?? `ancien-${index}`,
          titre: nettoyerTexte(ancienFormat?.[1] ?? texte),
          titre_en: nettoyerTexte(avantage?.titre_en, defaut.liste[index]?.titre_en),
          description: nettoyerTexte(ancienFormat?.[2] ?? avantage?.description),
          description_en: nettoyerTexte(avantage?.description_en, defaut.liste[index]?.description_en),
          icone: ICONES_AVANTAGES.includes(avantage?.icone) ? avantage.icone : "Verified",
        };
      })
      .filter(({ titre }) => titre),
  };
}

const refContenu = (id) => doc(db, COLLECTIONS.PARAMETRES, id);

export function observerContenu(id, defaut, publier, signalerErreur) {
  return onSnapshot(
    refContenu(id),
    { includeMetadataChanges: true },
    (snapshot) => publier(normaliserContenu(snapshot.data(), defaut), snapshot.metadata.fromCache),
    signalerErreur
  );
}

export async function enregistrerContenu(accueil, avantages, modalites, contactPage) {
  const lot = writeBatch(db);
  const documents = [
    [PARAMETRES_DOCS.ACCUEIL, accueil, ACCUEIL_DEFAUT],
    [PARAMETRES_DOCS.AVANTAGES, avantages, AVANTAGES_DEFAUT],
    [PARAMETRES_DOCS.MODALITES, modalites, MODALITES_DEFAUT],
    [CONTACT_PAGE_DOC, contactPage, DEFAULT_SETTINGS.contactPage],
  ];

  for (const [id, donnees, defaut] of documents) {
    if (donnees === undefined) continue;
    lot.set(
      refContenu(id),
      { ...normaliserContenu(donnees, defaut), updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  await lot.commit();
}

const nombreTarif = (valeur, defaut) => {
  const n = Number(valeur);
  return Number.isFinite(n) && n >= 0 ? n : defaut;
};

/**
 * Fusionne le document `parametres_site/tarifs` avec TARIFS_DEFAUT :
 * tout champ absent ou invalide retombe sur la valeur par défaut.
 */
export function normaliserTarifs(donnees) {
  const source = donnees && typeof donnees === "object" ? donnees : {};
  const coef = (sourceCoef, defautCoef) =>
    Object.fromEntries(
      Object.keys(defautCoef).map((cle) => [cle, nombreTarif(sourceCoef?.[cle], defautCoef[cle])])
    );

  const tranchesBrutes =
    Array.isArray(source.tranchesUsers) && source.tranchesUsers.length
      ? source.tranchesUsers
      : TARIFS_DEFAUT.tranchesUsers;

  return {
    tranchesUsers: tranchesBrutes.slice(0, 15).map((tranche) => ({
      // `max: null` = dernière tranche illimitée ; les autres bornes sont des nombres.
      max:
        tranche?.max === null || tranche?.max === "" || tranche?.max === undefined
          ? null
          : Math.max(0, Number(tranche.max) || 0),
      prix: nombreTarif(tranche?.prix, 0),
    })),
    prixEquipementReseau: nombreTarif(source.prixEquipementReseau, TARIFS_DEFAUT.prixEquipementReseau),
    prixServeur: nombreTarif(source.prixServeur, TARIFS_DEFAUT.prixServeur),
    fraisFixes: nombreTarif(source.fraisFixes, TARIFS_DEFAUT.fraisFixes),
    coeffKT: coef(source.coeffKT, TARIFS_DEFAUT.coeffKT),
    coeffKS: coef(source.coeffKS, TARIFS_DEFAUT.coeffKS),
    // Poids de répartition : plancher 0.01 pour éviter les divisions par zéro.
    poidsServices: Object.fromEntries(
      Object.keys(TARIFS_DEFAUT.poidsServices).map((cle) => [
        cle,
        Math.max(0.01, nombreTarif(source.poidsServices?.[cle], TARIFS_DEFAUT.poidsServices[cle])),
      ])
    ),
    margeDefaut: nombreTarif(source.margeDefaut, TARIFS_DEFAUT.margeDefaut),
  };
}

const refTarifs = () => doc(db, COLLECTIONS.PARAMETRES, PARAMETRES_DOCS.TARIFS);

export async function getTarifs() {
  const docSnap = await getDoc(refTarifs());
  return normaliserTarifs(docSnap.exists() ? docSnap.data() : {});
}

export async function enregistrerTarifs(valeurs) {
  const normalise = normaliserTarifs(valeurs);
  await setDoc(refTarifs(), { ...normalise, updatedAt: serverTimestamp() }, { merge: true });
  return normalise;
}
