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
    emailLien: `mailto:${String(general?.email ?? "").trim()}`,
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
  titre: "Des solutions IT fiables pour une",
  motCle: "entreprise plus performante.",
  sousTitre:
    "EniaxiQ accompagne les entreprises dans la gestion, l'évolution et la sécurisation de leur environnement informatique. De l'assistance aux utilisateurs à l'administration des infrastructures, nous proposons des services adaptés aux besoins opérationnels des organisations.",
  servicesTitre: "Une gestion IT complète pour votre entreprise",
  servicesSousTitre:
    "Support informatique, administration Microsoft 365 et sécurisation de votre environnement : des solutions concrètes pour faire avancer votre activité en toute sérénité.",
  boutonDevis: CTA_DEVIS_LABEL,
  boutonServices: "Découvrir nos services",
  titreEngagements: "Nos engagements",
  valeurs: VALEURS,
  pointsForts: ["Support & Infogérance", "Cybersécurité"],
};

export const AVANTAGES_DEFAUT = {
  surtitre: "Notre approche",
  titre: "Un service adapté à votre",
  motCle: "organisation",
  finTitre: "",
  description:
    "Chaque entreprise a des besoins, des contraintes et un environnement informatique qui lui sont propres. EniaxiQ privilégie une approche progressive, avec un périmètre de service défini et un suivi transparent.",
  liste: AVANTAGES,
};

export const MODALITES_DEFAUT = {
  ctaSurTitre: "Contact",
  ctaTitre: "Une offre vous intéresse ? Demandez votre devis.",
  ctaSousTitre:
    "Choisissez l'offre qui vous convient et décrivez votre besoin : nous revenons vers vous rapidement avec une proposition adaptée.",
  titre: "Modalités d’accompagnement flexibles",
  mention: "Les prestations sont définies selon le contexte technique, le périmètre convenu et les ressources nécessaires à chaque intervention.",
  cartes: [
    { titre: "Assistance ponctuelle", description: "Pour un dépannage, une configuration ou un besoin technique précis." },
    { titre: "Contrat de maintenance", description: "Pour planifier les opérations de maintenance et bénéficier d'un suivi régulier." },
    { titre: "Infogérance", description: "Pour confier à EniaxiQ un périmètre défini de la gestion informatique de votre entreprise." },
  ],
};

export const CONTACT_PAGE_DOC = "contactPage";

export const DEFAULT_SETTINGS = {
  contactPage: {
    autresMoyensTitre: "Autres moyens de nous contacter",
    autresMoyensSousTitre: "Vous préférez un échange direct ? Voici les différents moyens de joindre notre équipe.",
    whatsappTitre: "Discuter sur WhatsApp",
    whatsappDescription: "Échangez directement avec notre équipe.",
    emailTitre: "Envoyer un email à notre équipe",
    emailDescription: "Envoyez-nous les détails de votre projet par email.",
    appelTitre: "Appel direct & Temps de réponse",
    appelDescription: "Nous répondons sous 24 heures ouvrées.",
  },
};

export const ICONES_AVANTAGES = ["Verified", "Groups", "Tune", "Shield", "Handshake"];
export const MAX_AVANTAGES = 30;
export const MAX_TEXTE_CONTENU = 600;

const nettoyerTexte = (texte, defaut = "") =>
  typeof texte === "string" ? texte.trim().slice(0, MAX_TEXTE_CONTENU) : defaut;

function normaliserContenu(donnees, defaut) {
  const textes = Object.fromEntries(
    Object.entries(defaut)
      .filter(([, valeur]) => typeof valeur === "string")
      .map(([cle, valeur]) => [cle, nettoyerTexte(donnees?.[cle], valeur)])
  );

  if (defaut === ACCUEIL_DEFAUT) {
    const valeurs = Array.isArray(donnees?.valeurs) ? donnees.valeurs : [];
    const pointsForts = Array.isArray(donnees?.pointsForts) ? donnees.pointsForts : [];
    return {
      ...textes,
      valeurs: defaut.valeurs.map((valeur, i) => nettoyerTexte(valeurs[i], valeur)),
      pointsForts: defaut.pointsForts.map((valeur, i) =>
        nettoyerTexte(pointsForts[i], valeur)
      ),
    };
  }

  if (defaut === MODALITES_DEFAUT) {
    return {
      ...textes,
      cartes: defaut.cartes.map((carte, index) => ({
        titre: nettoyerTexte(donnees?.cartes?.[index]?.titre, carte.titre),
        description: nettoyerTexte(donnees?.cartes?.[index]?.description, carte.description),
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
          description: nettoyerTexte(ancienFormat?.[2] ?? avantage?.description),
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
