"use client";

import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTarifs } from "@/hooks/useSiteSettings";
import { enregistrerTarifs, TARIFS_DEFAUT } from "@/lib/firebase/settings";

const LABELS_KT = { standard: "Standard", technique: "Technique", avance: "Avancé", expert: "Expert" };
const LABELS_KS = {
  "part-time": "Part-time — 4h/j ouvrés",
  "full-time": "Full-time — 8h/j ouvrés",
  extended: "Extended — 12h/j ouvrés",
  "24-7": "24h/24 — 7j/7",
};

// Poids relatifs de répartition du total HT entre les services cochés.
const LABELS_POIDS = {
  "01": "01 — Assistance informatique",
  "02": "02 — Cloud & Microsoft 365",
  "03": "03 — Infrastructure IT & réseaux",
  "04": "04 — Cybersécurité",
  "05": "05 — Gestion du parc IT",
  "06": "06 — Sauvegarde & continuité",
};

function nombreDepuisChamp(valeur) {
  if (valeur === "") return "";
  const n = Number(valeur);
  return Number.isFinite(n) ? n : valeur;
}

export default function TarifsEditor() {
  const tarifsSite = useTarifs();
  const [brouillon, setBrouillon] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState(null);

  const courant = brouillon ?? tarifsSite.donnees;

  function modifierCle(cle, valeur) {
    setMessage(null);
    setBrouillon({ ...courant, [cle]: valeur });
  }

  function modifierCoefficient(groupe, cle, valeur) {
    setMessage(null);
    setBrouillon({ ...courant, [groupe]: { ...courant[groupe], [cle]: nombreDepuisChamp(valeur) } });
  }

  function modifierTranche(index, champ, valeur) {
    setMessage(null);
    setBrouillon({
      ...courant,
      tranchesUsers: courant.tranchesUsers.map((tranche, i) =>
        i === index
          ? { ...tranche, [champ]: champ === "max" ? (valeur === "" ? null : nombreDepuisChamp(valeur)) : nombreDepuisChamp(valeur) }
          : tranche
      ),
    });
  }

  function ajouterTranche() {
    const dernier = courant.tranchesUsers[courant.tranchesUsers.length - 1];
    setBrouillon({
      ...courant,
      tranchesUsers: [
        ...courant.tranchesUsers.slice(0, -1),
        { max: dernier?.max ?? 50, prix: dernier?.prix ?? 20 },
        { max: null, prix: dernier?.prix ?? 15 },
      ],
    });
  }

  function supprimerTranche(index) {
    if (courant.tranchesUsers.length <= 1) return;
    setBrouillon({
      ...courant,
      tranchesUsers: courant.tranchesUsers.filter((_, i) => i !== index),
    });
  }

  async function soumettre(event) {
    event.preventDefault();
    if (enCours) return;
    setEnCours(true);
    setMessage(null);
    try {
      await enregistrerTarifs(courant);
      setBrouillon(null);
      setMessage({ severity: "success", texte: "Les paramètres de tarification ont été enregistrés." });
    } catch (erreur) {
      setMessage({
        severity: "error",
        texte: erreur?.code === "permission-denied"
          ? "Les règles Firestore refusent cet enregistrement."
          : "Impossible d’enregistrer les tarifs. Tes modifications sont toujours dans le formulaire.",
      });
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Paper component="section" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack component="form" onSubmit={soumettre} spacing={2.5}>
        <Box>
          <Typography component="h2" variant="h6">Configuration des Tarifs & Frais Fixes</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Formule : CR = (CU + CI + CF) × KT × KS — le prix client HT ajoute la marge.
            CU = utilisateurs progressif, CI = infrastructure, CF = frais fixes.
          </Typography>
        </Box>
        {message && <Alert severity={message.severity}>{message.texte}</Alert>}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField size="small" type="number" label="Frais fixes mensuels (CF) — €"
            value={courant.fraisFixes ?? ""}
            onChange={(e) => modifierCle("fraisFixes", nombreDepuisChamp(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
          <TextField size="small" type="number" label="Prix équipement réseau — €/unité"
            value={courant.prixEquipementReseau ?? ""}
            onChange={(e) => modifierCle("prixEquipementReseau", nombreDepuisChamp(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
          <TextField size="small" type="number" label="Prix serveur / stockage — €/unité"
            value={courant.prixServeur ?? ""}
            onChange={(e) => modifierCle("prixServeur", nombreDepuisChamp(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
          <TextField size="small" type="number" label="Marge client par défaut (%)"
            value={courant.margeDefaut ?? ""}
            onChange={(e) => modifierCle("margeDefaut", nombreDepuisChamp(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 0.1 } }} sx={{ flex: 1 }} />
        </Stack>

        <Divider textAlign="left"><Typography variant="overline" color="text.secondary">Coût utilisateurs (CU) — tranches progressives</Typography></Divider>
        <Stack spacing={1}>
          {courant.tranchesUsers.map((tranche, index) => (
            <Stack key={index} direction="row" spacing={1} alignItems="center">
              <TextField size="small" type="number" label={index === courant.tranchesUsers.length - 1 ? "Au-delà de (vide = illimité)" : "Jusqu'à (utilisateurs)"}
                value={tranche.max ?? ""}
                onChange={(e) => modifierTranche(index, "max", e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: 1 }} />
              <TextField size="small" type="number" label="Prix unitaire — €"
                value={tranche.prix ?? ""}
                onChange={(e) => modifierTranche(index, "prix", e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
              <Tooltip title="Supprimer la tranche">
                <span>
                  <IconButton size="small" aria-label={`Supprimer la tranche ${index + 1}`}
                    onClick={() => supprimerTranche(index)} disabled={courant.tranchesUsers.length <= 1}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          ))}
          <Button size="small" startIcon={<AddIcon />} onClick={ajouterTranche} sx={{ alignSelf: "flex-start" }}>
            Ajouter une tranche
          </Button>
        </Stack>

        <Divider textAlign="left"><Typography variant="overline" color="text.secondary">Coefficient technique (KT)</Typography></Divider>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          {Object.keys(TARIFS_DEFAUT.coeffKT).map((cle) => (
            <TextField key={cle} size="small" type="number" label={LABELS_KT[cle] ?? cle}
              value={courant.coeffKT?.[cle] ?? ""}
              onChange={(e) => modifierCoefficient("coeffKT", cle, e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
          ))}
        </Stack>

        <Divider textAlign="left"><Typography variant="overline" color="text.secondary">Coefficient de couverture (KS)</Typography></Divider>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          {Object.keys(TARIFS_DEFAUT.coeffKS).map((cle) => (
            <TextField key={cle} size="small" type="number" label={LABELS_KS[cle] ?? cle}
              value={courant.coeffKS?.[cle] ?? ""}
              onChange={(e) => modifierCoefficient("coeffKS", cle, e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: 1 }} />
          ))}
        </Stack>

        <Divider textAlign="left"><Typography variant="overline" color="text.secondary">Poids de répartition par service (coefficient relatif)</Typography></Divider>
        <Typography variant="caption" color="text.secondary">
          Quand plusieurs services sont cochés, le total HT est réparti entre les lignes du devis
          proportionnellement à ces poids (ex. le service 04 pèse 2× le service 01).
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
          {Object.keys(TARIFS_DEFAUT.poidsServices).map((cle) => (
            <TextField key={cle} size="small" type="number"
              label={LABELS_POIDS[cle] ?? cle}
              value={courant.poidsServices?.[cle] ?? TARIFS_DEFAUT.poidsServices[cle]}
              onChange={(e) => modifierCoefficient("poidsServices", cle, e.target.value)}
              slotProps={{ htmlInput: { min: 0.1, step: 0.1 } }} sx={{ flex: "1 1 30%" }} />
          ))}
        </Stack>

        <Stack direction="row" spacing={2}>
          <Button type="submit" variant="contained" disabled={enCours}>
            {enCours ? "Enregistrement…" : "Enregistrer les tarifs"}
          </Button>
          <Button type="button" disabled={enCours} onClick={() => { setBrouillon(null); setMessage(null); }}>
            Annuler
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
