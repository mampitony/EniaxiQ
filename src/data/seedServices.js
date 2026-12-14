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
    titre_en: "IT SUPPORT & MANAGED SERVICES",
    icone: "headset",
    sousTitre: "Assistance aux utilisateurs et exploitation IT",
    sousTitre_en: "User support and IT operations",
    objectif: "",
    objectif_en: "Support businesses in managing, evolving and securing their IT environment.",
    valeurEntreprise: "Réduire les interruptions de service, améliorer la productivité et offrir un point de contact informatique fiable.",
    valeurEntreprise_en: "Reduce service interruptions, improve productivity and provide a reliable IT point of contact.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Remote and on-site assistance.",
          "Handling of incidents and user requests.",
          "Workstation installation, configuration and troubleshooting.",
          "Preventive and corrective maintenance.",
          "User account and access administration.",
          "Ticket management, intervention tracking and reporting."
        ]
      }
    ]
  },
  {
    id: "microsoft-365",
    ordre: 2,
    numero: "02",
    titre: "SOLUTIONS CLOUD & MICROSOFT 365",
    titre_en: "CLOUD SOLUTIONS & MICROSOFT 365",
    icone: "microsoft",
    sousTitre: "Services cloud et outils collaboratifs",
    sousTitre_en: "Cloud services and collaborative tools",
    objectif: "",
    objectif_en: "Modernise collaboration tools and better protect access to cloud services.",
    valeurEntreprise: "Faciliter la collaboration, moderniser les outils de travail et mieux protéger les accès aux services cloud.",
    valeurEntreprise_en: "Make collaboration easier, modernise work tools and better protect access to cloud services.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Microsoft 365 deployment and administration.",
          "Management of Exchange Online and business mailboxes.",
          "Configuration of Teams, SharePoint and OneDrive.",
          "Management of users, groups and licences.",
          "Identity and access management (Microsoft Entra ID).",
          "Support for email and data migrations."
        ]
      }
    ]
  },
  {
    id: "infrastructure-reseaux",
    ordre: 3,
    numero: "03",
    titre: "INFRASTRUCTURE IT & RÉSEAUX",
    titre_en: "IT INFRASTRUCTURE & NETWORKS",
    icone: "server",
    sousTitre: "Administration des systèmes et connectivité",
    sousTitre_en: "Systems administration and connectivity",
    objectif: "",
    objectif_en: "Ensure a stable, available IT infrastructure suited to operational needs.",
    valeurEntreprise: "Disposer d'une infrastructure stable, disponible et adaptée aux besoins opérationnels.",
    valeurEntreprise_en: "Benefit from a stable, available infrastructure suited to operational needs.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Management and maintenance of computer servers.",
          "Design, deployment and administration of network infrastructures.",
          "Management and security of Windows and Linux systems.",
          "Monitoring and optimisation of IT infrastructures."
        ]
      }
    ]
  },
  {
    id: "securisation",
    ordre: 4,
    numero: "04",
    titre: "CYBERSÉCURITÉ & PROTECTION DES SYSTÈMES",
    titre_en: "CYBERSECURITY & SYSTEM PROTECTION",
    icone: "shield",
    sousTitre: "Sécurisation des postes, identités et infrastructures",
    sousTitre_en: "Securing workstations, identities and infrastructure",
    objectif: "",
    objectif_en: "Reduce exposure to threats and strengthen the security of systems and identities.",
    valeurEntreprise: "Réduire l'exposition aux menaces, renforcer les protections et améliorer les pratiques de sécurité.",
    valeurEntreprise_en: "Reduce exposure to threats, strengthen protections and improve security practices.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Security configuration assessment and identification of common weaknesses.",
          "Hardening of Windows and Linux systems.",
          "Securing accounts and Active Directory / Entra ID environments.",
          "Deployment and configuration of endpoint protection solutions.",
          "Vulnerability monitoring and remediation recommendations."
        ]
      }
    ]
  },
  {
    id: "parc-informatique",
    ordre: 5,
    numero: "05",
    titre: "GESTION DU PARC INFORMATIQUE & TERMINAUX",
    titre_en: "IT ASSET & ENDPOINT MANAGEMENT",
    icone: "devices",
    sousTitre: "Suivi et maîtrise des équipements IT",
    sousTitre_en: "Tracking and control of IT equipment",
    objectif: "",
    objectif_en: "Improve visibility of IT assets, standardise configurations and control costs.",
    valeurEntreprise: "Améliorer la visibilité sur les actifs informatiques, standardiser les configurations et mieux maîtriser les coûts.",
    valeurEntreprise_en: "Improve visibility of IT assets, standardise configurations and better control costs.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Inventory of equipment and software.",
          "Preparation, installation and configuration of workstations.",
          "Equipment lifecycle management.",
          "Deployment and monitoring of updates.",
          "Centralised device management with suitable tools, including Microsoft Intune.",
          "Tracking of hardware status, compliance and assignment."
        ]
      }
    ]
  },
  {
    id: "sauvegarde-continuite",
    ordre: 6,
    numero: "06",
    titre: "SAUVEGARDE, RESTAURATION & CONTINUITÉ IT",
    titre_en: "BACKUP, RESTORE & IT CONTINUITY",
    icone: "backup",
    sousTitre: "Protection et récupération des données",
    sousTitre_en: "Data protection and recovery",
    objectif: "",
    objectif_en: "Protect business data and enable rapid recovery after an incident.",
    valeurEntreprise: "Limiter les risques de perte de données et faciliter la reprise des activités après un incident.",
    valeurEntreprise_en: "Limit the risk of data loss and facilitate business recovery after an incident.",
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
    ],
    categories_en: [
      {
        sous_titre: "",
        prestations: [
          "Deployment and configuration of backup solutions.",
          "Backup of servers, workstations and business data.",
          "Management of local and off-site backups according to needs.",
          "Monitoring of backup tasks and alerts.",
          "Periodic restore tests.",
          "Restoration of files, folders and data.",
          "Documentation of backup and recovery procedures."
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
