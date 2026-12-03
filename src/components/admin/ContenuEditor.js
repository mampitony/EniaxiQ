"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAccueil, useAvantages } from "@/hooks/useSiteSettings";
import {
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
  const [brouillon, setBrouillon] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState(null);

  const { accueil, avantages } = brouillon ?? {
    accueil: accueilSite.donnees,
    avantages: avantagesSite.donnees,
  };
  const erreurLecture = accueilSite.error || avantagesSite.error;
  const chargement = accueilSite.loading || avantagesSite.loading;

  function modifier(section, cle, valeur) {
    setMessage(null);
    setBrouillon((precedent) => {
      const courant = precedent ?? { accueil, avantages };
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
      { id: globalThis.crypto.randomUUID(), titre: "", icone: "Verified" },
    ]);
  }

  async function soumettre(event) {
    event.preventDefault();
    if (enCours || chargement || erreurLecture || !brouillon) return;

    const champsRequis = [
      accueil.titre, accueil.boutonDevis, accueil.boutonServices, avantages.titre,
      ...avantages.liste.map(({ titre }) => titre),
    ];

    if (champsRequis.some((valeur) => !valeur.trim())) {
      setMessage({ severity: "error", texte: "Renseigne les champs obligatoires." });
      return;
    }

    setEnCours(true);
    setMessage(null);
    try {
      await enregistrerContenu(accueil, avantages);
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
                    value={accueil[cle]}
                    required={["titre", "boutonDevis", "boutonServices"].includes(cle)}
                    multiline={cle === "sousTitre"}
                    onChange={(valeur) => modifier("accueil", cle, valeur)}
                  />
                ))}
                {Object.entries({ valeurs: "Valeur", pointsForts: "Point fort" }).map(([cle, label]) => (
                  <Stack key={cle} spacing={2} direction={{ xs: "column", sm: "row" }}>
                    {accueil[cle].map((valeur, index) => (
                      <ChampTexte
                        key={index}
                        label={`${label} ${index + 1}`}
                        value={valeur}
                        required={false}
                        onChange={(texte) => modifier("accueil", cle,
                          accueil[cle].map((item, i) => i === index ? texte : item)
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
                    value={avantages[cle]}
                    required={cle === "titre"}
                    multiline={cle === "description"}
                    onChange={(valeur) => modifier("avantages", cle, valeur)}
                  />
                ))}

                {avantages.liste.map((avantage, index) => (
                  <Stack
                    key={avantage.id}
                    spacing={1.5}
                    direction={{ xs: "column", md: "row" }}
                    alignItems={{ md: "center" }}
                  >
                    <ChampTexte
                      label={`Avantage ${index + 1}`}
                      value={avantage.titre}
                      onChange={(valeur) => modifierAvantage(index, "titre", valeur)}
                    />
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
    </Stack>
  );
}
