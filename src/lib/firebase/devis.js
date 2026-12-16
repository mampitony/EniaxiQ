import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, STATUTS_DEVIS } from "@/lib/constants";

const nettoyer = (valeur, max) => String(valeur ?? "").trim().slice(0, max);

const COUVERTURES_VALIDES = new Set(["part-time", "full-time", "extended", "24-7"]);
const MODALITES_VALIDES = new Set(["assistance", "maintenance", "infogerance", "ingenieur"]);
const NIVEAUX_VALIDES = new Set(["n1", "n2", "n3"]);
const COMPLEXITES_VALIDES = new Set(["N1", "N2", "N3"]);
const ENVIRONNEMENTS_VALIDES = new Set(["cloud", "sur-site", "hybride"]);
const DELAIS_VALIDS = new Set(["urgent", "semaine", "planifie"]);

const dans = (valeur, autorises) => (autorises.has(valeur) ? valeur : "");

const entierPositif = (valeur, defaut, max) => {
  const n = Math.floor(Number(valeur));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : defaut;
};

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
 * @param {number} [demande.nbUsers]       nombre d'utilisateurs / postes (défaut 10)
 * @param {number} [demande.nbReseau]      équipements réseau (défaut 0)
 * @param {number} [demande.nbServeurs]    serveurs & stockage (défaut 0)
 * @param {number} [demande.estimationHT]  estimation indicative HT calculée côté client
 * @param {string} [demande.couverture]    "part-time" | "full-time" | "extended" | "24-7"
 * @param {string} [demande.modalite]      "assistance" | "maintenance" | "infogerance" | "ingenieur"
 * @param {string} [demande.complexite]    niveau global : "N1" | "N2" | "N3"
 * @param {string} [demande.environnement] "cloud" | "sur-site" | "hybride"
 * @param {string} [demande.delai]         "urgent" | "semaine" | "planifie"
 * @param {Array<{id:string,titre:string,niveau:string}>} [demande.servicesSelectionnes]
 *        services cochés, chacun avec son niveau d'intervention
 *        ("n1" | "n2" | "n3")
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
  nbUsers,
  nbReseau,
  nbServeurs,
  estimationHT,
  couverture,
  modalite,
  complexite,
  environnement,
  delai,
  servicesSelectionnes,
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
    nbUsers: entierPositif(nbUsers, 10, 100000),
    nbReseau: entierPositif(nbReseau, 0, 10000),
    nbServeurs: entierPositif(nbServeurs, 0, 10000),
    estimationHT: entierPositif(estimationHT, 0, 10000000),
    couverture: COUVERTURES_VALIDES.has(couverture) ? couverture : "full-time",
    modalite: dans(modalite, MODALITES_VALIDES),
    complexite: COMPLEXITES_VALIDES.has(String(complexite ?? "").trim().toUpperCase())
      ? String(complexite).trim().toUpperCase()
      : "",
    environnement: dans(environnement, ENVIRONNEMENTS_VALIDES),
    delai: dans(delai, DELAIS_VALIDS),
    servicesSelectionnes: (Array.isArray(servicesSelectionnes) ? servicesSelectionnes : [])
      .slice(0, 20)
      .map((item) => ({
        id: nettoyer(item?.id ?? item, 100),
        titre: nettoyer(item?.titre ?? "", 250),
        niveau: NIVEAUX_VALIDES.has(item?.niveau) ? item.niveau : "n1",
      }))
      .filter((item) => item.id || item.titre),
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
