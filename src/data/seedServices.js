import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/lib/constants";

/**
 * Schéma d'un service dans la collection `services` (id du document = `id` ci-dessous) :
 *  - numero        : "01", "02", "03"
 *  - ordre         : nombre, sert au tri d'affichage
 *  - titre, objectif
 *  - icone         : clé d'icône MUI associée côté interface
 *  - prestations   : liste simple (propositions 01 et 02)
 *  - sousCategories: [{ titre, prestations: [] }] (proposition 03)
 *  - actif         : true/false (permet de masquer une offre sans la supprimer)
 */
export const SEED_SERVICES = [
  {
    id: "support-informatique",
    numero: "01",
    ordre: 1,
    icone: "SupportAgent",
    actif: true,
    titre: "Externalisation du support informatique",
    objectif:
      "Accompagner les entreprises dans la gestion quotidienne de leur environnement informatique afin de garantir la continuité de leurs activités et la productivité des collaborateurs.",
    prestations: [
      "Assistance technique à distance pour les collaborateurs.",
      "Diagnostic et résolution des incidents systèmes, réseaux et applicatifs (Windows, Outlook, Teams et Microsoft 365).",
      "Gestion des comptes utilisateurs, des habilitations et des accès.",
      "Diagnostic et résolution des dysfonctionnements réseau et matériels.",
      "Gestion, suivi et traitement des demandes d'assistance et des incidents IT.",
    ],
    sousCategories: [],
  },
  {
    id: "microsoft-365",
    numero: "02",
    ordre: 2,
    icone: "Cloud",
    actif: true,
    titre: "Gestion et optimisation de votre environnement Microsoft 365",
    objectif:
      "Accompagner les entreprises dans l'administration, la gestion et l'optimisation de leur environnement Microsoft Cloud afin de faciliter la collaboration et d'améliorer la gestion des ressources numériques.",
    prestations: [
      "Administration des utilisateurs, groupes et licences Microsoft 365.",
      "Gestion des boîtes aux lettres, des alias et des autorisations Exchange Online.",
      "Configuration et administration des services Exchange Online.",
      "Gestion des sites, bibliothèques et espaces de collaboration SharePoint Online.",
      "Administration des accès, des rôles et des permissions.",
      "Assistance technique et résolution des incidents liés aux services Microsoft 365.",
    ],
    sousCategories: [],
  },
  {
    id: "securisation",
    numero: "03",
    ordre: 3,
    icone: "Security",
    actif: true,
    titre: "Sécurisation des postes de travail, des identités et de la messagerie",
    objectif:
      "Renforcer la sécurité de votre environnement Microsoft en protégeant les identités, les équipements et les communications professionnelles contre les menaces informatiques.",
    prestations: [],
    sousCategories: [
      {
        titre: "Protection des postes de travail et des équipements",
        prestations: [
          "Déploiement et configuration de Microsoft Intune.",
          "Mise en conformité et gestion de la sécurité des terminaux.",
          "Configuration du chiffrement BitLocker et des politiques de sécurité.",
          "Déploiement des règles de protection avec Microsoft Defender for Endpoint.",
        ],
      },
      {
        titre: "Sécurisation des identités et des accès",
        prestations: [
          "Mise en place de l'authentification multifacteur (MFA).",
          "Configuration des politiques Conditional Access.",
          "Gestion des rôles et privilèges administratifs (RBAC).",
          "Renforcement de la sécurité des comptes et des accès utilisateurs.",
        ],
      },
      {
        titre: "Protection de la messagerie et contre les menaces",
        prestations: [
          "Configuration des politiques anti-spam et anti-phishing.",
          "Mise en place des mécanismes de protection contre l'usurpation d'identité (spoofing et impersonation).",
          "Configuration et optimisation de Microsoft Defender for Office 365.",
          "Analyse des menaces liées aux emails et gestion des messages en quarantaine.",
          "Évaluation et amélioration de la sécurité d'Exchange Online.",
        ],
      },
    ],
  },
];

/**
 * Importe les 3 propositions dans la collection `services`.
 *
 * - Sûre à relancer : un service déjà présent (même id) est ignoré, donc vos
 *   modifications faites depuis /admin ne sont pas écrasées.
 * - Passez { ecraser: true } pour forcer la réécriture des 3 documents.
 *
 * @returns {Promise<{ ajoutes: number, ignores: number }>}
 */
export async function importerServicesDansFirestore({ ecraser = false } = {}) {
  const existants = await getDocs(collection(db, COLLECTIONS.SERVICES));
  const idsExistants = new Set(existants.docs.map((d) => d.id));

  const batch = writeBatch(db);
  let ajoutes = 0;
  let ignores = 0;

  for (const { id, ...donnees } of SEED_SERVICES) {
    if (idsExistants.has(id) && !ecraser) {
      ignores += 1;
      continue;
    }
    batch.set(doc(db, COLLECTIONS.SERVICES, id), {
      ...donnees,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    ajoutes += 1;
  }

  if (ajoutes > 0) {
    await batch.commit();
  }

  return { ajoutes, ignores };
}
