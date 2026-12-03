import {
  collection,
  doc,
  getDocsFromServer,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/lib/constants";

export const SEED_SERVICES = [
  {
    id: "support-informatique",
    ordre: 1,
    numero: "01",
    titre: "SUPPORT INFORMATIQUE & INFOGÉRANCE",
    icone: "headset",
    sousTitre: "Assistance aux utilisateurs et exploitation IT",
    objectif: "",
    valeurEntreprise: "Réduire les interruptions de service, améliorer la productivité et offrir un point de contact informatique fiable.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Assistance à distance et sur site.",
          "Prise en charge des incidents et demandes utilisateurs.",
          "Installation, configuration et dépannage des postes.",
          "Maintenance préventive et corrective.",
          "Administration des comptes et accès utilisateurs.",
          "Gestion des tickets, suivi des interventions et reporting."
        ]
      }
    ]
  },
  {
    id: "microsoft-365",
    ordre: 2,
    numero: "02",
    titre: "SOLUTIONS CLOUD & MICROSOFT 365",
    icone: "microsoft",
    sousTitre: "Services cloud et outils collaboratifs",
    objectif: "",
    valeurEntreprise: "Faciliter la collaboration, moderniser les outils de travail et mieux protéger les accès aux services cloud.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Déploiement et administration Microsoft 365.",
          "Gestion d'Exchange Online et des messageries professionnelles.",
          "Configuration de Teams, SharePoint et OneDrive.",
          "Gestion des utilisateurs, groupes et licences.",
          "Gestion des identités et des accès (Microsoft Entra ID).",
          "Accompagnement aux migrations de messagerie et de données."
        ]
      }
    ]
  },
  {
    id: "infrastructure-reseaux",
    ordre: 3,
    numero: "03",
    titre: "INFRASTRUCTURE IT & RÉSEAUX",
    icone: "server",
    sousTitre: "Administration des systèmes et connectivité",
    objectif: "",
    valeurEntreprise: "Disposer d'une infrastructure stable, disponible et adaptée aux besoins opérationnels.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Gestion et maintenance des serveurs informatiques.",
          "Conception, mise en place et administration des infrastructures réseau.",
          "Gestion et sécurisation des systèmes Windows et Linux.",
          "Surveillance et optimisation des infrastructures informatiques."
        ]
      }
    ]
  },
  {
    id: "securisation",
    ordre: 4,
    numero: "04",
    titre: "CYBERSÉCURITÉ & PROTECTION DES SYSTÈMES",
    icone: "shield",
    sousTitre: "Sécurisation des postes, identités et infrastructures",
    objectif: "",
    valeurEntreprise: "Réduire l'exposition aux menaces, renforcer les protections et améliorer les pratiques de sécurité.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Évaluation des configurations de sécurité et identification des faiblesses courantes.",
          "Durcissement des systèmes Windows et Linux.",
          "Sécurisation des comptes et environnements Active Directory / Entra ID.",
          "Déploiement et configuration de solutions de protection des terminaux.",
          "Suivi des vulnérabilités et recommandations de remédiation."
        ]
      }
    ]
  },
  {
    id: "parc-informatique",
    ordre: 5,
    numero: "05",
    titre: "GESTION DU PARC INFORMATIQUE & TERMINAUX",
    icone: "devices",
    sousTitre: "Suivi et maîtrise des équipements IT",
    objectif: "",
    valeurEntreprise: "Améliorer la visibilité sur les actifs informatiques, standardiser les configurations et mieux maîtriser les coûts.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Inventaire des équipements et logiciels.",
          "Préparation, installation et configuration des postes.",
          "Gestion du cycle de vie des équipements.",
          "Déploiement et suivi des mises à jour.",
          "Gestion centralisée des appareils avec des outils adaptés, dont Microsoft Intune.",
          "Suivi de l'état, de la conformité et de l'affectation du matériel."
        ]
      }
    ]
  },
  {
    id: "sauvegarde-continuite",
    ordre: 6,
    numero: "06",
    titre: "SAUVEGARDE, RESTAURATION & CONTINUITÉ IT",
    icone: "backup",
    sousTitre: "Protection et récupération des données",
    objectif: "",
    valeurEntreprise: "Limiter les risques de perte de données et faciliter la reprise des activités après un incident.",
    actif: true,
    categories: [
      {
        sous_titre: "",
        prestations: [
          "Mise en place et configuration de solutions de sauvegarde.",
          "Sauvegarde des serveurs, postes et données professionnelles.",
          "Gestion des sauvegardes locales et externalisées selon les besoins.",
          "Surveillance des tâches et alertes de sauvegarde.",
          "Tests périodiques de restauration.",
          "Restauration de fichiers, dossiers et données.",
          "Documentation des procédures de sauvegarde et de récupération."
        ]
      }
    ]
  }
];

export async function importerServicesDansFirestore({ ecraser = false, remplacer = false } = {}) {
  const catalogue = collection(db, COLLECTIONS.SERVICES);
  const existants = await getDocsFromServer(catalogue);
  const parId = new Map(existants.docs.map((document) => [document.id, document]));
  const idsOfficiels = new Set(SEED_SERVICES.map(({ id }) => id));
  const aSupprimer = remplacer ? existants.docs.filter(({ id }) => !idsOfficiels.has(id)) : [];
  const aImporter = SEED_SERVICES.filter(({ id }) => remplacer || ecraser || !parId.has(id));

  if (aSupprimer.length + aImporter.length > 500) {
    throw new Error("Le catalogue est trop volumineux pour être remplacé en une seule opération.");
  }

  const lot = writeBatch(db);
  for (const document of aSupprimer) lot.delete(document.ref);
  for (const { id, ...donnees } of aImporter) {
    lot.set(doc(catalogue, id), {
      ...donnees,
      createdAt: parId.get(id)?.data().createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  if (aImporter.length || aSupprimer.length) await lot.commit();
  return { ajoutes: aImporter.length, ignores: SEED_SERVICES.length - aImporter.length };
}
