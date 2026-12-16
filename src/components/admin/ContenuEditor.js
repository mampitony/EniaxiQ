"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAccueil, useAvantages, useContactPage, useModalites } from "@/hooks/useSiteSettings";
import TarifsEditor from "@/components/admin/TarifsEditor";
import {
  ACCUEIL_DEFAUT,
  AVANTAGES_DEFAUT,
  enregistrerContenu,
  ICONES_AVANTAGES,
  MAX_AVANTAGES,
  MAX_TEXTE_CONTENU,
} from "@/lib/firebase/settings";

const CHAMPS_ACCUEIL = {
  badge: "Badge",
  titre: "Titre",
  motCle: "Fin du titre en doré",
  sousTitre: "Sous-titre",
  servicesTitre: "Titre de la section Services",
  servicesSousTitre: "Sous-titre de la section Services",
  boutonDevis: "Libellé du bouton de devis",
  boutonServices: "Libellé du bouton des services",
  titreEngagements: "Titre de la carte des engagements",
};

const CHAMPS_AVANTAGES = {
  surtitre: "Sur-titre",
  titre: "Titre",
  motCle: "Mot en doré",
  finTitre: "Fin du titre",
  description: "Description",
};

const LIBELLES_ICONES = {
  Verified: "Certification",
  Groups: "Équipe",
  Tune: "Personnalisation",
  Shield: "Sécurité",
  Handshake: "Accompagnement",
};

function ChampTexte({ label, value, onChange, multiline = false, required = true }) {
  return (
    <TextField
      required={required}
      fullWidth
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      multiline={multiline}
      minRows={multiline ? 2 : undefined}
      slotProps={{ htmlInput: { maxLength: MAX_TEXTE_CONTENU } }}
    />
  );
}

export default function ContenuEditor() {
  const accueilSite = useAccueil();
  const avantagesSite = useAvantages();
  const modalitesSite = useModalites();
  const contactPageSite = useContactPage();
  const [brouillon, setBrouillon] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState(null);
  // Langue éditée : "fr" → champs simples, "en" → champs `*_en` / `*_en` des listes.
  const [langueEdition, setLangueEdition] = useState("fr");
  const suffixe = langueEdition === "en" ? "_en" : "";
  const enAnglais = langueEdition === "en";

  const { accueil, avantages, modalites, contactPage } = brouillon ?? {
    accueil: accueilSite.donnees,
    avantages: avantagesSite.donnees,
    modalites: modalitesSite.donnees,
    contactPage: contactPageSite.donnees,
  };
  const erreurLecture = accueilSite.error || avantagesSite.error || modalitesSite.error || contactPageSite.error;
  const chargement = accueilSite.loading || avantagesSite.loading || modalitesSite.loading || contactPageSite.loading;

  function modifier(section, cle, valeur) {
    setMessage(null);
    setBrouillon((precedent) => {
      const courant = precedent ?? { accueil, avantages, modalites, contactPage };
      return { ...courant, [section]: { ...courant[section], [cle]: valeur } };
    });
  }

  function modifierAvantage(index, cle, valeur) {
    modifier("avantages", "liste", avantages.liste.map((item, i) =>
      i === index ? { ...item, [cle]: valeur } : item
    ));
  }

  function ajouterAvantage() {
    modifier("avantages", "liste", [
      ...avantages.liste,
      { id: globalThis.crypto.randomUUID(), titre: "", titre_en: "", description: "", description_en: "", icone: "Verified" },
    ]);
  }

  async function soumettre(event) {
    event.preventDefault();
    if (enCours || chargement || erreurLecture || !brouillon) return;

    const champsRequis = [
      accueil.titre, accueil.boutonDevis, accueil.boutonServices, avantages.titre,
      accueil.servicesTitre,
      ...avantages.liste.map(({ titre }) => titre),
      modalites.titre, modalites.mention, modalites.ctaTitre,
      ...modalites.cartes.flatMap(({ titre, description }) => [titre, description]),
    ];

    if (champsRequis.some((valeur) => !valeur.trim())) {
      setMessage({ severity: "error", texte: "Renseigne les champs obligatoires." });
      return;
    }

    setEnCours(true);
    setMessage(null);
    try {
      await enregistrerContenu(accueil, avantages, modalites, contactPage);
      setBrouillon(null);
      setMessage({ severity: "success", texte: "Le contenu du site a été enregistré." });
    } catch (erreur) {
      setMessage({
        severity: "error",
        texte: erreur.code === "permission-denied"
          ? "Les règles Firestore refusent cet enregistrement."
          : "Impossible d’enregistrer le contenu. Tes modifications sont toujours dans le formulaire.",
      });
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 900, mx: "auto" }}>
      <Typography component="h1" variant="h4">Page d’accueil et avantages</Typography>
      {erreurLecture && <Alert severity="error">{erreurLecture}</Alert>}
      {chargement && !erreurLecture && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={22} />
          <Typography>Chargement du contenu depuis Firestore…</Typography>
        </Stack>
      )}
      {message && <Alert severity={message.severity}>{message.texte}</Alert>}
      {!chargement && !erreurLecture && (
        <Stack component="form" onSubmit={soumettre} spacing={3}>
          <Button type="button" variant="outlined" disabled={enCours} sx={{ alignSelf: "flex-start" }}
            onClick={() => {
              setMessage(null);
              setBrouillon({
                accueil: {
                  ...ACCUEIL_DEFAUT,
                  boutonDevis: accueil.boutonDevis,
                  boutonServices: accueil.boutonServices,
                  servicesTitre: accueil.servicesTitre,
                  servicesSousTitre: accueil.servicesSousTitre,
                },
                avantages: AVANTAGES_DEFAUT,
                modalites,
                contactPage,
              });
            }}>
            Charger les textes EniaxiQ pour l’accueil et l’approche
          </Button>
          <Tabs
            value={langueEdition}
            onChange={(_event, valeur) => setLangueEdition(valeur)}
            aria-label="Langue du contenu édité"
            sx={{
              minHeight: 40,
              borderBottom: 1,
              borderColor: "divider",
              "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontWeight: 600 },
            }}
          >
            <Tab value="fr" label="Français (FR)" />
            <Tab value="en" label="Anglais (EN)" />
          </Tabs>
          <Stack
            component="fieldset"
            disabled={enCours}
            spacing={3}
            sx={{ p: 0, m: 0, minWidth: 0, border: 0 }}
          >
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h6">Page d’accueil</Typography>
                {Object.entries(CHAMPS_ACCUEIL).map(([cle, label]) => (
                  <ChampTexte
                    key={cle}
                    label={label}
                    value={accueil[cle + suffixe] ?? ""}
                    required={!enAnglais && ["titre", "servicesTitre", "boutonDevis", "boutonServices"].includes(cle)}
                    multiline={cle === "sousTitre" || cle === "servicesSousTitre"}
                    onChange={(valeur) => modifier("accueil", cle + suffixe, valeur)}
                  />
                ))}
                {Object.entries({ valeurs: "Valeur", pointsForts: "Point fort" }).map(([cle, label]) => (
                  <Stack key={cle} spacing={2} direction={{ xs: "column", sm: "row" }}>
                    {(accueil[cle + suffixe] ?? []).map((valeur, index) => (
                      <ChampTexte
                        key={index}
                        label={`${label} ${index + 1}`}
                        value={valeur}
                        required={false}
                        onChange={(texte) => modifier("accueil", cle + suffixe,
                          (accueil[cle + suffixe] ?? []).map((item, i) => i === index ? texte : item)
                        )}
                      />
                    ))}
                  </Stack>
                ))}
              </Stack>
            </Paper>

            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h6">Avantages</Typography>
                {Object.entries(CHAMPS_AVANTAGES).map(([cle, label]) => (
                  <ChampTexte
                    key={cle}
                    label={label}
                    value={avantages[cle + suffixe] ?? ""}
                    required={!enAnglais && cle === "titre"}
                    multiline={cle === "description"}
                    onChange={(valeur) => modifier("avantages", cle + suffixe, valeur)}
                  />
                ))}

                {avantages.liste.map((avantage, index) => (
                  <Stack key={avantage.id} spacing={1.5} component={Paper} variant="outlined" sx={{ p: 2 }}>
                    <Typography component="h3" fontWeight={600}>Avantage {index + 1}</Typography>
                    <ChampTexte
                      label="Titre"
                      value={avantage["titre" + suffixe] ?? ""}
                      onChange={(valeur) => modifierAvantage(index, "titre" + suffixe, valeur)}
                    />
                    <ChampTexte
                      label="Description"
                      value={avantage["description" + suffixe] ?? ""}
                      onChange={(valeur) => modifierAvantage(index, "description" + suffixe, valeur)}
                      multiline
                      required={false}
                    />
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                      <TextField
                        select
                        label={`Icône de l’avantage ${index + 1}`}
                        value={avantage.icone}
                        onChange={(event) => modifierAvantage(index, "icone", event.target.value)}
                        sx={{ minWidth: 190 }}
                      >
                        {ICONES_AVANTAGES.map((icone) => (
                          <MenuItem key={icone} value={icone}>{LIBELLES_ICONES[icone]}</MenuItem>
                        ))}
                      </TextField>
                      <Button
                        type="button"
                        color="error"
                        aria-label={`Supprimer l’avantage ${index + 1}`}
                        onClick={() => modifier("avantages", "liste",
                          avantages.liste.filter((_, i) => i !== index)
                        )}
                      >
                        Supprimer
                      </Button>
                    </Stack>
                  </Stack>
                ))}
                <Button
                  type="button"
                  variant="outlined"
                  disabled={avantages.liste.length >= MAX_AVANTAGES}
                  onClick={ajouterAvantage}
                  sx={{ alignSelf: "flex-start" }}
                >
                  Ajouter un avantage
                </Button>
              </Stack>
            </Paper>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h6">Page Nos Services — Modalités &amp; Appel à l’action</Typography>
                <ChampTexte label="Titre du bloc" value={modalites["titre" + suffixe] ?? ""}
                  onChange={(texte) => modifier("modalites", "titre" + suffixe, texte)} />
                {modalites.cartes.map((carte, index) => (
                  <Stack key={index} spacing={2}>
                    {Object.entries({ titre: "Titre", description: "Description" }).map(([cle, label]) => (
                      <ChampTexte key={cle} label={`${label} de la carte ${index + 1}`}
                        value={carte[cle + suffixe] ?? ""} multiline={cle === "description"}
                        onChange={(texte) => modifier("modalites", "cartes",
                          modalites.cartes.map((item, i) => i === index ? { ...item, [cle + suffixe]: texte } : item)
                        )} />
                    ))}
                  </Stack>
                ))}
                <ChampTexte label="Mention sous les cartes" value={modalites["mention" + suffixe] ?? ""} multiline
                  onChange={(texte) => modifier("modalites", "mention" + suffixe, texte)} />
                <ChampTexte label="Sur-titre du bloc devis" value={modalites["ctaSurTitre" + suffixe] ?? ""} required={false}
                  onChange={(texte) => modifier("modalites", "ctaSurTitre" + suffixe, texte)} />
                <ChampTexte label="Titre du bloc devis" value={modalites["ctaTitre" + suffixe] ?? ""}
                  onChange={(texte) => modifier("modalites", "ctaTitre" + suffixe, texte)} />
                <ChampTexte label="Sous-titre du bloc devis" value={modalites["ctaSousTitre" + suffixe] ?? ""} multiline required={false}
                  onChange={(texte) => modifier("modalites", "ctaSousTitre" + suffixe, texte)} />
              </Stack>
            </Paper>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h6">Page Contact — Autres moyens de nous contacter</Typography>
                <ChampTexte label="Titre de la colonne" value={contactPage["autresMoyensTitre" + suffixe] ?? ""} required={false}
                  onChange={(texte) => modifier("contactPage", "autresMoyensTitre" + suffixe, texte)} />
                <ChampTexte label="Sous-titre de la colonne" value={contactPage["autresMoyensSousTitre" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "autresMoyensSousTitre" + suffixe, texte)} />
                <ChampTexte label="Titre WhatsApp" value={contactPage["whatsappTitre" + suffixe] ?? ""} required={false}
                  onChange={(texte) => modifier("contactPage", "whatsappTitre" + suffixe, texte)} />
                <ChampTexte label="Description WhatsApp" value={contactPage["whatsappDescription" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "whatsappDescription" + suffixe, texte)} />
                <ChampTexte label="Message pré-rempli WhatsApp" value={contactPage["whatsappMessagePredefini" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "whatsappMessagePredefini" + suffixe, texte)} />
                <ChampTexte label="Titre email" value={contactPage["emailTitre" + suffixe] ?? ""} required={false}
                  onChange={(texte) => modifier("contactPage", "emailTitre" + suffixe, texte)} />
                <ChampTexte label="Description email" value={contactPage["emailDescription" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "emailDescription" + suffixe, texte)} />
                <ChampTexte label="Titre téléphone" value={contactPage["appelTitre" + suffixe] ?? ""} required={false}
                  onChange={(texte) => modifier("contactPage", "appelTitre" + suffixe, texte)} />
                <ChampTexte label="Description téléphone" value={contactPage["appelDescription" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "appelDescription" + suffixe, texte)} />
              </Stack>
            </Paper>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h6">Slogan de Confiance &amp; Offre d’Essai</Typography>
                <ChampTexte label="Slogan de confiance" value={contactPage["sloganConfiance" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "sloganConfiance" + suffixe, texte)} />
                <ChampTexte label="Badge offre d’essai gratuit" value={contactPage["badgeEssaiGratuit" + suffixe] ?? ""} required={false} multiline
                  onChange={(texte) => modifier("contactPage", "badgeEssaiGratuit" + suffixe, texte)} />
              </Stack>
            </Paper>
            <Stack direction="row" spacing={2}>
              <Button type="submit" variant="contained" disabled={!brouillon || enCours}>
                {enCours ? "Enregistrement…" : "Enregistrer"}
              </Button>
              <Button type="button" disabled={!brouillon || enCours} onClick={() => {
                setBrouillon(null);
                setMessage(null);
              }}>
                Annuler
              </Button>
            </Stack>
          </Stack>
        </Stack>
      )}
      <TarifsEditor />
    </Stack>
  );
}
