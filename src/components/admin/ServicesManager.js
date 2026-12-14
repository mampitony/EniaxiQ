"use client";

import { useState } from "react";
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, IconButton, MenuItem, Paper, Stack, Tab, Tabs, TextField, Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { importerServicesDansFirestore } from "@/data/seedServices";
import DynamicIcon from "@/components/common/DynamicIcon";
import useServices from "@/hooks/useServices";
import {
  categoriesPourEdition, createService, deleteService, preparerService, updateService,
} from "@/lib/firebase/services";

const ICONES = {
  headset: "Support et infogérance",
  microsoft: "Microsoft 365",
  server: "Serveurs et réseaux",
  shield: "Cybersécurité",
  devices: "Parc et terminaux",
  backup: "Sauvegarde",
  SupportAgent: "Assistance informatique",
  Cloud: "Cloud",
  Security: "Cybersécurité",
  Verified: "Certification",
  Groups: "Équipe",
  Tune: "Personnalisation",
  Shield: "Protection",
  Handshake: "Partenariat",
  Bolt: "Réactivité",
  Speed: "Performance",
  Settings: "Paramètres",
};

const nouvelleLigne = (texte = "") => ({ cle: crypto.randomUUID(), texte });
const nouvelleCategorie = ({ sous_titre = "", prestations = [""] } = {}) => ({
  cle: crypto.randomUUID(),
  sous_titre,
  prestations: prestations.map(nouvelleLigne),
});

// Catégories anglaises existantes d'un service (nouveau format `categories_en`,
// puis anciens champs `sousCategories_en` / `prestations_en`).
function categoriesEnSource(service) {
  if (!service) return null;
  if (service.categories_en?.length) return { categories: service.categories_en };
  if (service.sousCategories_en?.length) return { categories: service.sousCategories_en };
  if (service.prestations_en?.length) return { prestations: service.prestations_en };
  return null;
}

function FormulaireService({ service, ordre, occupe, onAnnuler, onEnregistrer }) {
  const [langueEdition, setLangueEdition] = useState("fr");
  const suffixe = langueEdition === "en" ? "_en" : "";
  const sourceEn = categoriesEnSource(service);
  const [formulaire, setFormulaire] = useState(() => ({
    ordre: service?.ordre ?? ordre,
    numero: String(service?.numero ?? String(ordre).padStart(2, "0")),
    titre: service?.titre ?? "",
    titre_en: service?.titre_en ?? "",
    objectif: service?.objectif ?? "",
    objectif_en: service?.objectif_en ?? "",
    sousTitre: service?.sousTitre ?? "",
    sousTitre_en: service?.sousTitre_en ?? "",
    valeurEntreprise: service?.valeurEntreprise ?? "",
    valeurEntreprise_en: service?.valeurEntreprise_en ?? "",
    tarifIndicatif: service?.tarifIndicatif ?? "",
    tarifIndicatif_en: service?.tarifIndicatif_en ?? "",
    icone: service?.icone || "SupportAgent",
    categories: service ? categoriesPourEdition(service).map(nouvelleCategorie) : [nouvelleCategorie()],
    categories_en: sourceEn ? categoriesPourEdition(sourceEn).map(nouvelleCategorie) : [nouvelleCategorie()],
  }));

  const cleCategories = langueEdition === "en" ? "categories_en" : "categories";

  function modifier(champ, valeur) {
    setFormulaire((actuel) => ({ ...actuel, [champ]: valeur }));
  }

  function modifierCategorie(cle, changements) {
    modifier(cleCategories, formulaire[cleCategories].map((categorie) =>
      categorie.cle === cle ? { ...categorie, ...changements } : categorie
    ));
  }

  const categoriesActives = formulaire[cleCategories];

  function soumettre(event) {
    event.preventDefault();
    const versCategories = (liste) => liste.map(({ sous_titre, prestations }) => ({
      sous_titre,
      prestations: prestations.map(({ texte }) => texte),
    }));
    onEnregistrer({
      ...formulaire,
      categories: versCategories(formulaire.categories),
      categories_en: versCategories(formulaire.categories_en),
    });
  }

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <form onSubmit={soumettre}>
        <Stack component="fieldset" disabled={occupe} spacing={2} sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
          <Typography component="h2" variant="h6">
            {service ? `Modifier la proposition ${service.numero}` : "Nouvelle proposition"}
          </Typography>
          <Tabs
            value={langueEdition}
            onChange={(_event, valeur) => setLangueEdition(valeur)}
            aria-label="Langue de la proposition"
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
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Ordre d’affichage"
              type="number"
              required
              fullWidth
              value={formulaire.ordre}
              onChange={(e) => modifier("ordre", e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
            />
            <TextField
              label="Numéro"
              required
              fullWidth
              placeholder="01"
              value={formulaire.numero}
              onChange={(e) => modifier("numero", e.target.value)}
            />
          </Stack>
          <TextField
            label={langueEdition === "en" ? "Titre (EN)" : "Titre"}
            required={langueEdition === "fr"}
            value={formulaire["titre" + suffixe] ?? ""}
            onChange={(e) => modifier("titre" + suffixe, e.target.value)}
          />
          <TextField label={langueEdition === "en" ? "Sous-titre (EN)" : "Sous-titre"} value={formulaire["sousTitre" + suffixe] ?? ""} onChange={(e) => modifier("sousTitre" + suffixe, e.target.value)} />
          <TextField label={langueEdition === "en" ? "Valeur pour l’entreprise (EN)" : "Valeur pour l’entreprise"} multiline minRows={2}
            value={formulaire["valeurEntreprise" + suffixe] ?? ""} onChange={(e) => modifier("valeurEntreprise" + suffixe, e.target.value)} />
          <TextField label={langueEdition === "en" ? "Tarif indicatif (EN)" : "Tarif indicatif"} value={formulaire["tarifIndicatif" + suffixe] ?? ""} onChange={(e) => modifier("tarifIndicatif" + suffixe, e.target.value)} />
          <TextField label={langueEdition === "en" ? "Objectif (EN)" : "Objectif"} multiline minRows={3} value={formulaire["objectif" + suffixe] ?? ""} onChange={(e) => modifier("objectif" + suffixe, e.target.value)} />
          <TextField select label="Icône" value={formulaire.icone} onChange={(e) => modifier("icone", e.target.value)}>
            {!Object.hasOwn(ICONES, formulaire.icone) && (
              <MenuItem value={formulaire.icone}>{formulaire.icone}</MenuItem>
            )}
            {Object.entries(ICONES).map(([nom, libelle]) => (
              <MenuItem key={nom} value={nom}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <DynamicIcon name={nom} />
                  <span>{libelle}</span>
                </Stack>
              </MenuItem>
            ))}
          </TextField>

          <Typography component="h3" variant="subtitle1" fontWeight={700}>
            {langueEdition === "en" ? "Catégories et prestations (EN)" : "Catégories et prestations"}
          </Typography>
          {categoriesActives.map((categorie, index) => (
            <Paper key={categorie.cle} variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography component="h4" fontWeight={600}>Catégorie {index + 1}</Typography>
                  <IconButton
                    type="button"
                    color="error"
                    aria-label={`Supprimer la catégorie ${index + 1}`}
                    onClick={() => modifier(cleCategories, categoriesActives.filter(({ cle }) => cle !== categorie.cle))}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Stack>
                <TextField
                  label="Sous-titre"
                  helperText="Laisse ce champ vide pour une liste simple."
                  value={categorie.sous_titre}
                  onChange={(e) => modifierCategorie(categorie.cle, { sous_titre: e.target.value })}
                />
                {categorie.prestations.map((ligne, position) => (
                  <Stack key={ligne.cle} direction="row" spacing={1} alignItems="center">
                    <TextField
                      fullWidth
                      multiline
                      label={`Prestation ${position + 1}`}
                      value={ligne.texte}
                      onChange={(e) => modifierCategorie(categorie.cle, {
                        prestations: categorie.prestations.map((item) =>
                          item.cle === ligne.cle ? { ...item, texte: e.target.value } : item
                        ),
                      })}
                    />
                    <IconButton
                      type="button"
                      color="error"
                      aria-label={`Supprimer la prestation ${position + 1} de la catégorie ${index + 1}`}
                      onClick={() => modifierCategorie(categorie.cle, {
                        prestations: categorie.prestations.filter(({ cle }) => cle !== ligne.cle),
                      })}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Stack>
                ))}
                <Button type="button" sx={{ alignSelf: "flex-start" }} onClick={() =>
                  modifierCategorie(categorie.cle, { prestations: [...categorie.prestations, nouvelleLigne()] })
                }>
                  Ajouter une prestation
                </Button>
              </Stack>
            </Paper>
          ))}
          <Button type="button" variant="outlined" sx={{ alignSelf: "flex-start" }} onClick={() =>
            modifier(cleCategories, [...categoriesActives, nouvelleCategorie()])
          }>
            Ajouter une catégorie
          </Button>
          <Stack direction="row" spacing={2}>
            <Button type="submit" variant="contained" disabled={occupe}>Enregistrer</Button>
            <Button type="button" onClick={onAnnuler} disabled={occupe}>Annuler</Button>
          </Stack>
        </Stack>
      </form>
    </Paper>
  );
}

export default function ServicesManager() {
  const { services, loading, error, recharger } = useServices({ inclureInactifs: true });
  const [edition, setEdition] = useState(null);
  const [suppression, setSuppression] = useState(null);
  const [importOuvert, setImportOuvert] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState(null);

  const ordreSuivant = Math.max(0, ...services.map(({ ordre }) => Number(ordre) || 0)) + 1;

  function ouvrirEdition(service) {
    setMessage(null);
    setEdition({ service });
  }

  async function executer(action, confirmation) {
    if (occupe) return;
    setOccupe(true);
    setMessage(null);
    try {
      await action();
      setEdition(null);
      setSuppression(null);
      setImportOuvert(false);
      setMessage({ severity: "success", texte: confirmation });
      recharger();
    } catch (erreur) {
      setImportOuvert(false);
      setMessage({
        severity: "error",
        texte: erreur?.code === "permission-denied"
          ? "Les règles Firestore refusent cette opération."
          : erreur?.code === "not-found"
            ? "Cette proposition a déjà été supprimée."
            : "Cette opération a échoué. Réessaie.",
      });
      setSuppression(null);
    } finally {
      setOccupe(false);
    }
  }

  function enregistrer(valeurs) {
    try {
      preparerService(valeurs);
    } catch (erreur) {
      setMessage({ severity: "error", texte: erreur.message });
      return;
    }
    const service = edition.service;
    executer(
      () => service ? updateService(service.id, valeurs) : createService(valeurs),
      service ? "La proposition a été mise à jour." : "La proposition a été ajoutée."
    );
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 950, mx: "auto" }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between">
        <Typography component="h1" variant="h4">Catalogue Services</Typography>
        <Button variant="contained" disabled={loading || Boolean(error || edition) || occupe} onClick={() => ouvrirEdition(null)}>
          Ajouter une proposition
        </Button>
      </Stack>
      <Button size="small" sx={{ alignSelf: "flex-start" }}
        disabled={loading || Boolean(error || edition) || occupe}
        onClick={() => setImportOuvert(true)}>
        Importer le catalogue officiel EniaxiQ (6 services)
      </Button>
      {message && <Alert severity={message.severity}>{message.texte}</Alert>}
      {loading && <CircularProgress size={24} aria-label="Chargement des propositions" />}
      {error && <Alert severity="error" action={<Button onClick={recharger}>Réessayer</Button>}>{error}</Alert>}
      {!loading && !error && services.length === 0 && <Typography>Aucune proposition pour le moment.</Typography>}
      {edition && (
        <FormulaireService
          service={edition.service}
          ordre={ordreSuivant}
          occupe={occupe}
          onAnnuler={() => { setEdition(null); setMessage(null); }}
          onEnregistrer={enregistrer}
        />
      )}
      {!loading && !error && services.map((service) => (
        <Paper key={service.id} variant="outlined" sx={{ p: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
            <DynamicIcon name={service.icone} color="primary" />
            <Stack sx={{ flex: 1, minWidth: 0 }}>
              <Typography color="text.secondary" variant="body2">
                Proposition {service.numero} · Ordre {service.ordre}
                {service.actif === false && " · Inactive"}
              </Typography>
              <Typography fontWeight={700}>{service.titre}</Typography>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button disabled={Boolean(edition) || occupe} onClick={() => ouvrirEdition(service)}>Modifier</Button>
              <Button color="error" disabled={Boolean(edition) || occupe} onClick={() => setSuppression(service)}>Supprimer</Button>
            </Stack>
          </Stack>
        </Paper>
      ))}
      <Dialog open={importOuvert} onClose={() => { if (!occupe) setImportOuvert(false); }}
        aria-labelledby="titre-import-services">
        <DialogTitle id="titre-import-services">Remplacer le catalogue actuel ?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Les six services officiels remplaceront le catalogue actuel. Les autres services seront supprimés
            et les modifications apportées aux services réimportés seront écrasées.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button autoFocus disabled={occupe} onClick={() => setImportOuvert(false)}>Annuler</Button>
          <Button color="error" disabled={occupe} onClick={() => executer(
            () => importerServicesDansFirestore({ ecraser: true, remplacer: true }),
            "Les six services officiels EniaxiQ ont été importés."
          )}>Remplacer le catalogue</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={Boolean(suppression)} onClose={() => { if (!occupe) setSuppression(null); }} aria-labelledby="suppression-service">
        <DialogTitle id="suppression-service">Supprimer cette proposition ?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            « {suppression?.titre} » sera supprimée du catalogue.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setSuppression(null)} disabled={occupe}>Annuler</Button>
          <Button
            color="error"
            disabled={occupe}
            onClick={() => executer(() => deleteService(suppression.id), "La proposition a été supprimée.")}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
