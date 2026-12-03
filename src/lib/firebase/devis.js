import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, STATUTS_DEVIS } from "@/lib/constants";

const nettoyer = (valeur, max) => String(valeur ?? "").trim().slice(0, max);

/**
 * Enregistre une demande de devis dans la collection `demandes_devis`.
 *
 * @param {object} demande
 * @param {string} demande.nom
 * @param {string} [demande.entreprise]
 * @param {string} demande.email
 * @param {string} [demande.telephone]
 * @param {string} [demande.serviceId]     id du service choisi (ou vide)
 * @param {string} [demande.serviceTitre]  titre du service au moment de la demande
 * @param {string} demande.message
 * @returns {Promise<string>} l'identifiant du document créé
 */
export async function creerDemandeDevis({
  nom,
  entreprise,
  email,
  telephone,
  serviceId,
  serviceTitre,
  message,
}) {
  const docRef = await addDoc(collection(db, COLLECTIONS.DEVIS), {
    nom: nettoyer(nom, 100),
    entreprise: nettoyer(entreprise, 150),
    email: nettoyer(email, 150).toLowerCase(),
    telephone: nettoyer(telephone, 30),
    serviceId: serviceId ? nettoyer(serviceId, 100) : null,
    // Le titre est copié dans la demande : l'admin le voit même si l'offre est modifiée plus tard.
    serviceTitre: serviceTitre ? nettoyer(serviceTitre, 250) : null,
    message: nettoyer(message, 2000),
    statut: STATUTS_DEVIS.NOUVEAU,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export const LIBELLES_STATUTS_DEVIS = {
  [STATUTS_DEVIS.NOUVEAU]: "Nouveau",
  [STATUTS_DEVIS.EN_COURS]: "Contacté",
  [STATUTS_DEVIS.TRAITE]: "Devis envoyé",
  archive: "Archivé",
};

const refDevis = (id) => doc(db, COLLECTIONS.DEVIS, id);

export async function getAllDevis() {
  const snapshot = await getDocs(collection(db, COLLECTIONS.DEVIS));
  return snapshot.docs
    .map((document) => {
      const { createdAt, ...donnees } = document.data();
      return {
        ...donnees,
        id: document.id,
        statut: donnees.statut ?? STATUTS_DEVIS.NOUVEAU,
        createdAt: createdAt?.toMillis?.() ?? null,
      };
    })
    // Les demandes sans date restent visibles en fin de liste.
    .sort((a, b) => (b.createdAt ?? -Infinity) - (a.createdAt ?? -Infinity) || a.id.localeCompare(b.id));
}

export async function updateDevisStatut(id, statut) {
  if (!Object.hasOwn(LIBELLES_STATUTS_DEVIS, statut)) {
    throw new Error("Statut de devis invalide.");
  }

  await updateDoc(refDevis(id), { statut, updatedAt: serverTimestamp() });
}

export async function deleteDevis(id) {
  await deleteDoc(refDevis(id));
}
