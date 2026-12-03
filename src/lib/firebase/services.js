import {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, getDocs,
  orderBy, query, serverTimestamp, updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/lib/constants";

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
  const liste = snapshot.docs.map(normaliserService);
  return inclureInactifs ? liste : liste.filter((s) => s.actif !== false);
}

/** Récupère un service par son identifiant, ou null s'il n'existe pas. */
export async function getServiceById(id) {
  if (!id) return null;
  const docSnap = await getDoc(doc(db, COLLECTIONS.SERVICES, id));
  return docSnap.exists() ? normaliserService(docSnap) : null;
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

  return {
    ordre,
    numero,
    titre,
    objectif,
    sousTitre: (service.sousTitre ?? "").trim(),
    valeurEntreprise: (service.valeurEntreprise ?? "").trim(),
    icone: service.icone,
    categories: service.categories.map(({ sous_titre, prestations }) => ({
      sous_titre: sous_titre.trim(),
      prestations: prestations.map((texte) => texte.trim()).filter(Boolean),
    })),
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
    updatedAt: serverTimestamp(),
  });
}

export async function deleteService(id) {
  await deleteDoc(doc(db, COLLECTIONS.SERVICES, id));
}
