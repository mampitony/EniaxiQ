import {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, getDocs,
  orderBy, query, serverTimestamp, updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/lib/constants";
import { SEED_SERVICES } from "@/data/seedServices";

// Traductions anglaises des services officiels, indexées par id : elles servent
// de valeurs par défaut quand un document Firestore existant n'a pas encore de
// champs `*_en` (service créé avant l'ajout du bilinguisme).
const SEED_PAR_ID = new Map(SEED_SERVICES.map((service) => [service.id, service]));

// Recherche insensible à la casse et aux accents (« CYBERSÉCURITÉ » = « cybersecurite »).
const normaliserPourRecherche = (texte) =>
  String(texte ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Mots-clés du titre/sous-titre français → service seed de référence.
// Le premier motif trouvé gagne : ainsi n'importe quel document Firestore
// (quel que soit son id) reçoit la bonne traduction anglaise par défaut.
const REGLES_TRADUCTION = [
  { seed: "securisation", motifs: ["cybersecurite", "securisation", "protection des systemes"] },
  { seed: "parc-informatique", motifs: ["parc informatique", "parc", "terminaux"] },
  { seed: "sauvegarde-continuite", motifs: ["sauvegarde", "continuite"] },
  { seed: "support-informatique", motifs: ["support", "infogerance"] },
  { seed: "microsoft-365", motifs: ["microsoft", "cloud"] },
  { seed: "infrastructure-reseaux", motifs: ["infrastructure", "reseaux"] },
];

function seedPourService(service) {
  const parId = SEED_PAR_ID.get(service?.id);
  if (parId) return parId;

  // Le titre seul d'abord : un sous-titre peut mentionner un autre domaine
  // (ex. « infrastructure & réseaux » citant la cybersécurité) sans que le
  // service soit celui du seed correspondant.
  const titre = normaliserPourRecherche(service?.titre);
  const complet = normaliserPourRecherche(`${service?.titre ?? ""} ${service?.sousTitre ?? ""}`);
  for (const texte of [titre, complet]) {
    for (const regle of REGLES_TRADUCTION) {
      if (regle.motifs.some((motif) => texte.includes(motif))) {
        return SEED_PAR_ID.get(regle.seed) ?? null;
      }
    }
  }
  return null;
}

const CHAMPS_TRADUISIBLES = ["titre", "sousTitre", "objectif", "valeurEntreprise", "tarifIndicatif"];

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

function avecTraductionsParDefaut(service) {
  const seed = seedPourService(service);
  if (!service || !seed) return service;

  const resultat = { ...service };
  for (const champ of CHAMPS_TRADUISIBLES) {
    const anglais = String(resultat[`${champ}_en`] ?? "").trim();
    const defaut = String(seed[`${champ}_en`] ?? "").trim();
    if (!anglais && defaut) resultat[`${champ}_en`] = seed[`${champ}_en`];
  }
  if (!categoriesOntDuContenu(resultat.categories_en) && categoriesOntDuContenu(seed.categories_en)) {
    resultat.categories_en = seed.categories_en;
  }
  return resultat;
}

// Convertit un document Firestore en objet simple.
// Les Timestamps deviennent des nombres (millisecondes) : ils restent ainsi
// sérialisables si on les passe un jour d'un composant serveur à un composant client.
function normaliserService(docSnap) {
  const { createdAt, updatedAt, ...donnees } = docSnap.data();
  return {
    ...donnees,
    id: docSnap.id,
    createdAt: createdAt?.toMillis?.() ?? null,
    updatedAt: updatedAt?.toMillis?.() ?? null,
  };
}

/**
 * Récupère les services triés par `ordre`.
 * Par défaut, seuls les services actifs sont renvoyés (partie publique).
 * Le filtre `actif` se fait côté client pour éviter de créer un index composite Firestore.
 */
export async function getServices({ inclureInactifs = false } = {}) {
  const snapshot = await getDocs(
    query(collection(db, COLLECTIONS.SERVICES), orderBy("ordre"))
  );
  const liste = snapshot.docs.map((docSnap) => avecTraductionsParDefaut(normaliserService(docSnap)));
  // Déduplique les services dont le titre français est identique (doublons
  // éventuels en base) : on conserve le premier selon l'ordre d'affichage.
  const vus = new Set();
  const dedoublonnes = liste.filter((service) => {
    const cle = normaliserPourRecherche(service.titre);
    if (cle && vus.has(cle)) return false;
    if (cle) vus.add(cle);
    return true;
  });
  return inclureInactifs ? dedoublonnes : dedoublonnes.filter((s) => s.actif !== false);
}

/** Récupère un service par son identifiant, ou null s'il n'existe pas. */
export async function getServiceById(id) {
  if (!id) return null;
  const docSnap = await getDoc(doc(db, COLLECTIONS.SERVICES, id));
  return docSnap.exists() ? avecTraductionsParDefaut(normaliserService(docSnap)) : null;
}

// Reprend les deux formats historiques que le catalogue public sait afficher.
export function categoriesPourEdition(service) {
  const groupes = service.sousCategories?.length
    ? service.sousCategories
    : service.categories ?? [];
  const categories = groupes.map((categorie) => ({
    sous_titre: categorie.titre ?? categorie.sous_titre ?? "",
    prestations: [...(categorie.prestations ?? [])],
  }));

  if (service.prestations?.length) {
    categories.unshift({ sous_titre: "", prestations: [...service.prestations] });
  }

  return categories;
}

const nettoyerCategories = (categories = []) =>
  (Array.isArray(categories) ? categories : [])
    .map(({ sous_titre, prestations }) => ({
      sous_titre: String(sous_titre ?? "").trim(),
      prestations: (Array.isArray(prestations) ? prestations : [])
        .map((texte) => String(texte ?? "").trim())
        .filter(Boolean),
    }))
    // Une catégorie sans titre ni prestation est ignorée : une `categories_en`
    // vide signifie « pas de traduction », le site affiche alors le français.
    .filter(({ sous_titre, prestations }) => sous_titre || prestations.length);

export function preparerService(service) {
  const ordre = Number(service.ordre);
  const numero = String(service.numero ?? "").trim().replace(/^proposition\s+/i, "");
  const titre = service.titre.trim();
  const objectif = service.objectif.trim();

  if (!String(service.ordre ?? "").trim() || !Number.isSafeInteger(ordre) || ordre < 0) {
    throw new Error("L’ordre doit être un nombre entier positif ou nul.");
  }
  if (!numero || !titre) {
    throw new Error("Renseigne le numéro et le titre.");
  }

  const texte = (valeur) => String(valeur ?? "").trim();

  return {
    ordre,
    numero,
    titre,
    titre_en: texte(service.titre_en),
    objectif,
    objectif_en: texte(service.objectif_en),
    sousTitre: texte(service.sousTitre),
    sousTitre_en: texte(service.sousTitre_en),
    valeurEntreprise: texte(service.valeurEntreprise),
    valeurEntreprise_en: texte(service.valeurEntreprise_en),
    tarifIndicatif: texte(service.tarifIndicatif),
    tarifIndicatif_en: texte(service.tarifIndicatif_en),
    icone: service.icone,
    categories: nettoyerCategories(service.categories),
    categories_en: nettoyerCategories(service.categories_en),
  };
}

export async function createService(service) {
  const reference = await addDoc(collection(db, COLLECTIONS.SERVICES), {
    ...preparerService(service),
    actif: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return reference.id;
}

export async function updateService(id, service) {
  await updateDoc(doc(db, COLLECTIONS.SERVICES, id), {
    ...preparerService(service),
    // Les anciens champs ont priorité dans le catalogue. Retirer ces champs
    // dans la même écriture permet d’afficher immédiatement les catégories éditées.
    prestations: deleteField(),
    sousCategories: deleteField(),
    prestations_en: deleteField(),
    sousCategories_en: deleteField(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteService(id) {
  await deleteDoc(doc(db, COLLECTIONS.SERVICES, id));
}
