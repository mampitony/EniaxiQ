"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ACCUEIL_DEFAUT,
  CONTACT_PAGE_DOC,
  DEFAULT_SETTINGS,
  AVANTAGES_DEFAUT,
  MODALITES_DEFAUT,
  TARIFS_DEFAUT,
  construireLiens,
  enregistrerGeneral,
  getGeneral,
  observerContenu,
} from "@/lib/firebase/settings";
import { GENERAL_DEFAUT, PARAMETRES_DOCS } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Informations générales du site (collection `parametres_site`, document `general`).
 *
 * const { general, liens, loading, error, enregistrer, recharger } = useSiteSettings();
 *  - general     : { nomEntreprise, slogan, telephone, whatsapp, email, adresse, texteFooter }
 *                  (valeurs de constants.js tant que Firestore n'a pas répondu ou en cas d'erreur)
 *  - liens       : { telephoneLien, whatsappLien, emailLien, adresseLien } calculés à partir de `general`
 *  - loading     : true pendant la première lecture
 *  - error       : message lisible, ou null
 *  - enregistrer : (valeurs) => Promise — écrit dans Firestore puis met à jour TOUS les composants
 *  - recharger   : relance la lecture
 *
 * Les données sont conservées dans un petit magasin partagé au niveau du module :
 * TopBar, Footer, ContactSection… appellent tous ce hook mais Firestore n'est lu qu'une seule fois,
 * et un enregistrement depuis /admin met immédiatement à jour tous les composants affichés.
 */

const ETAT_INITIAL = { general: GENERAL_DEFAUT, loading: true, error: null };

let etat = ETAT_INITIAL;
let lectureEnCours = null;
let aDemarre = false;
const ecouteurs = new Set();

function publier(suite) {
  etat = { ...etat, ...suite };
  ecouteurs.forEach((ecouteur) => ecouteur());
}

function sAbonner(ecouteur) {
  ecouteurs.add(ecouteur);
  return () => ecouteurs.delete(ecouteur);
}

const lireEtat = () => etat;
// Rendu serveur : toujours les valeurs par défaut (aucune lecture Firestore côté serveur).
const lireEtatServeur = () => ETAT_INITIAL;

function charger() {
  if (lectureEnCours) return lectureEnCours;

  if (!etat.loading || etat.error) publier({ loading: true, error: null });

  lectureEnCours = getGeneral()
    .then((general) => publier({ general, loading: false, error: null }))
    .catch((e) => {
      console.error("[useSiteSettings]", e);
      publier({
        loading: false,
        error:
          e?.code === "permission-denied"
            ? "Accès refusé aux paramètres du site (règles Firestore)."
            : "Impossible de charger les paramètres du site pour le moment.",
      });
    })
    .finally(() => {
      lectureEnCours = null;
    });

  return lectureEnCours;
}

// Une seule lecture automatique par chargement de page (pas de boucle en cas d'erreur :
// c'est `recharger` qui permet de réessayer).
function demarrer() {
  if (aDemarre) return;
  aDemarre = true;
  charger();
}

export default function useSiteSettings() {
  const { general, loading, error } = useSyncExternalStore(sAbonner, lireEtat, lireEtatServeur);

  useEffect(() => {
    demarrer();
  }, []);

  const liens = useMemo(() => construireLiens(general), [general]);

  const enregistrer = useCallback(async (valeurs) => {
    const enregistre = await enregistrerGeneral(valeurs);
    publier({ general: enregistre, loading: false, error: null });
    return enregistre;
  }, []);

  const recharger = useCallback(() => {
    charger();
  }, []);

  return { general, liens, loading, error, enregistrer, recharger };
}

function useDocumentContenu(id, defaut) {
  const [etat, setEtat] = useState({ donnees: defaut, loading: true, error: null });

  useEffect(() => observerContenu(
    id,
    defaut,
    (donnees, depuisCache) => setEtat({ donnees, loading: depuisCache, error: null }),
    (erreur) => setEtat((precedent) => ({
      ...precedent,
      loading: false,
      error: erreur.code === "permission-denied"
        ? "Accès refusé au contenu par les règles Firestore."
        : "Impossible de charger le contenu du site.",
    }))
  ), [id, defaut]);

  return etat;
}

export function useAccueil() {
  return useDocumentContenu(PARAMETRES_DOCS.ACCUEIL, ACCUEIL_DEFAUT);
}

export function useAvantages() {
  return useDocumentContenu(PARAMETRES_DOCS.AVANTAGES, AVANTAGES_DEFAUT);
}

export function useModalites() {
  return useDocumentContenu(PARAMETRES_DOCS.MODALITES, MODALITES_DEFAUT);
}

export function useContactPage() {
  return useDocumentContenu(CONTACT_PAGE_DOC, DEFAULT_SETTINGS.contactPage);
}

/**
 * Paramètres de tarification (document `parametres_site/tarifs`) :
 * tranches utilisateurs, prix infrastructure, frais fixes, coefficients KT/KS, marge.
 */
export function useTarifs() {
  return useDocumentContenu(PARAMETRES_DOCS.TARIFS, TARIFS_DEFAUT);
}

/**
 * Lien WhatsApp complet : `https://wa.me/<numero>?text=<message pré-rempli>`.
 * Le message vient de `contactPage.whatsappMessagePredefini` (ou `*_en` selon la
 * langue active) et se modifie depuis /admin/contenu — aucun texte en dur ici.
 */
export function useWhatsAppLien() {
  const { general } = useSiteSettings();
  const { donnees: contactPage } = useContactPage();
  const { pickLang } = useLanguage();

  return useMemo(() => {
    const numero = String(general?.whatsapp ?? "")
      .replace(/\D/g, "")
      .replace(/^00/, "");
    if (!numero) return "";
    const message = String(pickLang(contactPage, "whatsappMessagePredefini") ?? "").trim();
    return `https://wa.me/${numero}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
  }, [general?.whatsapp, contactPage, pickLang]);
}
