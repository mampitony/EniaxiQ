"use client";

import { useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, Link, MenuItem, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { STATUTS_DEVIS } from "@/lib/constants";
import {
  deleteDevis, getAllDevis, LIBELLES_STATUTS_DEVIS, updateDevisStatut,
} from "@/lib/firebase/devis";
import DevisGeneratorModal from "@/components/admin/DevisGeneratorModal";

const STATUTS = Object.entries(LIBELLES_STATUTS_DEVIS);

const LIBELLES_COUVERTURE = {
  "part-time": "Part-time 4h/j",
  "full-time": "Full-time 8h/j",
  extended: "Extended 12h/j",
  "24-7": "24h/24 7j/7",
};

const LIBELLES_MODALITE = {
  assistance: "Assistance ponctuelle",
  maintenance: "Contrat de maintenance",
  infogerance: "Infogérance",
  ingenieur: "Ingénieur dédié",
};

const LIBELLES_COMPLEXITE = {
  N1: "Niveau 1 (N1)",
  N2: "Niveau 2 (N2)",
  N3: "Niveau 3 (N3)",
  n1: "Niveau 1 (N1)",
  n2: "Niveau 2 (N2)",
  n3: "Niveau 3 (N3)",
  // Anciennes valeurs stockées avant les niveaux N1–N3.
  standard: "Niveau 1 (N1)",
  technique: "Niveau 2 (N2)",
  avance: "Niveau 2 (N2)",
  expert: "Niveau 3 (N3)",
};

const LIBELLES_ENVIRONNEMENT = {
  cloud: "Cloud",
  "sur-site": "Sur site (on-premise)",
  hybride: "Hybride",
};

const LIBELLES_DELAI = {
  urgent: "Urgent — sous 48 h",
  semaine: "Sous 1 semaine",
  planifie: "Planifié / à définir",
};

const LIBELLES_NIVEAU = {
  n1: "Niveau 1 (N1)",
  n2: "Niveau 2 (N2)",
  n3: "Niveau 3 (N3)",
  // Anciennes valeurs stockées avant l'introduction des N1–N3.
  standard: "Niveau 1 (N1)",
  technique: "Niveau 2 (N2)",
  avance: "Niveau 2 (N2)",
  expert: "Niveau 3 (N3)",
};

function resumeDimensionnement(demande) {
  const parties = [];
  if (demande.nbUsers != null) parties.push(`${demande.nbUsers} utilisateur(s)/poste(s)`);
  if (demande.nbReseau) parties.push(`${demande.nbReseau} équipement(s) réseau`);
  if (demande.nbServeurs) parties.push(`${demande.nbServeurs} serveur(s)/stockage`);
  if (demande.couverture) parties.push(LIBELLES_COUVERTURE[demande.couverture] ?? demande.couverture);
  return parties.join(" · ");
}

function resumeEstimation(demande) {
  const montant = Number(demande.estimationHT);
  return Number.isFinite(montant) && montant > 0
    ? `Estimation client : ${FORMAT_ESTD_ADMIN.format(montant)} € HT`
    : "";
}

function resumeQualification(demande) {
  return [
    demande.modalite && `Modalité : ${LIBELLES_MODALITE[demande.modalite] ?? demande.modalite}`,
    demande.complexite && `Complexité : ${LIBELLES_COMPLEXITE[demande.complexite] ?? demande.complexite}`,
    demande.environnement && `Environnement : ${LIBELLES_ENVIRONNEMENT[demande.environnement] ?? demande.environnement}`,
    demande.delai && `Délai : ${LIBELLES_DELAI[demande.delai] ?? demande.delai}`,
  ].filter(Boolean).join(" · ");
}
const FORMAT_ESTD_ADMIN = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Indian/Antananarivo",
});

function lienWhatsapp(telephone) {
  const texte = String(telephone ?? "").trim();
  if (!/^\+?[\d\s().-]+$/.test(texte)) return null;

  let numero = texte.replace(/\D/g, "");
  if (!texte.startsWith("+")) {
    if (numero.startsWith("00")) numero = numero.slice(2);
    else if (/^0\d{9}$/.test(numero)) numero = "261" + numero.slice(1);
    else if (!/^261\d{9}$/.test(numero)) return null;
  }
  return /^[1-9]\d{6,14}$/.test(numero) ? `https://wa.me/${numero}` : null;
}

function messageErreur(erreur, message) {
  return erreur?.code === "permission-denied"
    ? "Les règles Firestore refusent cette opération."
    : message;
}

function Coordonnees({ demande }) {
  const whatsapp = lienWhatsapp(demande.telephone);
  const email = String(demande.email ?? "").trim();
  return (
    <Stack spacing={0.5} sx={{ overflowWrap: "anywhere" }}>
      {email && <Link href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}>{email}</Link>}
      {whatsapp ? (
        <Link href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Contacter ${demande.nom} sur WhatsApp`}>
          {demande.telephone}
        </Link>
      ) : demande.telephone && <Typography variant="body2">{demande.telephone}</Typography>}
      {!email && !demande.telephone && "—"}
    </Stack>
  );
}

export default function DevisManager() {
  const [demandes, setDemandes] = useState([]);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [erreurLecture, setErreurLecture] = useState(null);
  const [filtre, setFiltre] = useState("");
  const [detail, setDetail] = useState(null);
  const [suppression, setSuppression] = useState(null);
  const [devisModal, setDevisModal] = useState(null); // null = fermé, {} = nouveau, demande = pré-rempli
  const [operation, setOperation] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let annule = false;
    getAllDevis()
      .then((liste) => { if (!annule) setDemandes(liste); })
      .catch((erreur) => {
        if (!annule) setErreurLecture(messageErreur(erreur, "Impossible de charger les demandes de devis."));
      })
      .finally(() => { if (!annule) setLoading(false); });
    return () => { annule = true; };
  }, [version]);

  function recharger() {
    setLoading(true);
    setErreurLecture(null);
    setMessage(null);
    setVersion((precedente) => precedente + 1);
  }

  async function executer(action, miseAJour, confirmation) {
    if (operation) return;
    setOperation(true);
    setMessage(null);

    try {
      await action();
      setDemandes(miseAJour);
      setSuppression(null);
      setMessage({ severity: "success", texte: confirmation });
    } catch (erreur) {
      setSuppression(null);
      setMessage({ severity: "error", texte: messageErreur(erreur, "L’opération a échoué. Réessaie.") });
    } finally {
      setOperation(false);
    }
  }

  function changerStatut(id, statut) {
    return executer(
      () => updateDevisStatut(id, statut),
      (liste) => liste.map((demande) => demande.id === id ? { ...demande, statut } : demande),
      "Statut mis à jour."
    );
  }

  function marquerDevisTraite(id) {
    setDemandes((liste) => liste.map((demande) =>
      demande.id === id ? { ...demande, statut: STATUTS_DEVIS.TRAITE } : demande
    ));
    setMessage({ severity: "success", texte: "Demande marquée comme « Devis envoyé »." });
  }

  function confirmerSuppression() {
    const { id } = suppression;
    return executer(
      () => deleteDevis(id),
      (liste) => liste.filter((demande) => demande.id !== id),
      "Demande supprimée."
    );
  }

  const visibles = filtre ? demandes.filter(({ statut }) => statut === filtre) : demandes;
  const nouveaux = demandes.filter(({ statut }) => statut === STATUTS_DEVIS.NOUVEAU).length;
  const traites = demandes.filter(({ statut }) =>
    statut === STATUTS_DEVIS.EN_COURS || statut === STATUTS_DEVIS.TRAITE
  ).length;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography component="h1" variant="h4">Demandes de devis</Typography>
        <Button variant="contained" onClick={() => setDevisModal({})}>+ Nouveau devis</Button>
      </Stack>
      {message && <Alert severity={message.severity}>{message.texte}</Alert>}
      {loading && <CircularProgress size={24} aria-label="Chargement des demandes" />}
      {erreurLecture && (
        <Alert severity="error" action={<Button onClick={recharger}>Réessayer</Button>}>
          {erreurLecture}
        </Alert>
      )}

      {!loading && !erreurLecture && (
        <>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            {[
              ["Total", demandes.length],
              ["Nouveaux", nouveaux],
              ["En cours / Traités", traites],
            ].map(([label, nombre]) => (
              <Paper key={label} variant="outlined" sx={{ flex: 1, p: 2 }}>
                <Typography color="text.secondary">{label}</Typography>
                <Typography variant="h5" fontWeight={700}>{nombre}</Typography>
              </Paper>
            ))}
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField select size="small" label="Filtrer par statut" value={filtre}
              onChange={(e) => setFiltre(e.target.value)} sx={{ minWidth: 200 }}>
              <MenuItem value="">Tous les statuts</MenuItem>
              {STATUTS.map(([valeur, libelle]) => <MenuItem key={valeur} value={valeur}>{libelle}</MenuItem>)}
            </TextField>
            <Button onClick={recharger} disabled={Boolean(operation)}>Actualiser</Button>
          </Stack>

          {visibles.length === 0 ? (
            <Typography>{filtre ? "Aucune demande pour ce statut." : "Aucune demande reçue."}</Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table aria-label="Demandes de devis reçues" sx={{ minWidth: 820 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Nom / Entreprise</TableCell>
                    <TableCell>Coordonnées</TableCell>
                    <TableCell>Service souhaité</TableCell>
                    <TableCell>Date d’envoi</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibles.map((demande) => (
                    <TableRow key={demande.id}>
                      <TableCell sx={{ overflowWrap: "anywhere", maxWidth: 220 }}>
                        <Typography fontWeight={600}>{demande.nom || "—"}</Typography>
                        <Typography variant="body2" color="text.secondary">{demande.entreprise || "—"}</Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 230 }}><Coordonnees demande={demande} /></TableCell>
                      <TableCell>
                        {demande.serviceTitre || demande.serviceId || "Non précisé"}
                        {Array.isArray(demande.servicesSelectionnes) && demande.servicesSelectionnes.length > 1 && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {demande.servicesSelectionnes.length} services cochés
                          </Typography>
                        )}
                        {resumeDimensionnement(demande) && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {resumeDimensionnement(demande)}
                          </Typography>
                        )}
                        {resumeEstimation(demande) && (
                          <Typography variant="caption" sx={{ display: "block", color: "primary.main", fontWeight: 600 }}>
                            {resumeEstimation(demande)}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{demande.createdAt === null ? "—" : FORMAT_DATE.format(demande.createdAt)}</TableCell>
                      <TableCell>
                        <TextField
                          select size="small" value={demande.statut} disabled={Boolean(operation)}
                          onChange={(e) => changerStatut(demande.id, e.target.value)}
                          slotProps={{ select: { inputProps: { "aria-label": `Statut de la demande de ${demande.nom}` } } }}
                          sx={{ minWidth: 145 }}
                        >
                          {!Object.hasOwn(LIBELLES_STATUTS_DEVIS, demande.statut) && (
                            <MenuItem value={demande.statut} disabled>Statut inconnu</MenuItem>
                          )}
                          {STATUTS.map(([valeur, libelle]) => <MenuItem key={valeur} value={valeur}>{libelle}</MenuItem>)}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5} alignItems="flex-start">
                          <Button size="small" variant="outlined" onClick={() => setDevisModal(demande)}>
                            Générer un devis
                          </Button>
                          <Button size="small" onClick={() => setDetail(demande)}>Voir le message</Button>
                          <Button size="small" color="error" disabled={Boolean(operation)} onClick={() => setSuppression(demande)}>
                            Supprimer
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} fullWidth maxWidth="sm" aria-labelledby="titre-message">
        <DialogTitle id="titre-message">Message de {detail?.nom || "la demande"}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {detail && (
              <Stack spacing={0.5}>
                <Typography variant="subtitle2">Services demandés et niveaux d&apos;intervention</Typography>
                {Array.isArray(detail.servicesSelectionnes) && detail.servicesSelectionnes.length > 0 ? (
                  <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                    {detail.servicesSelectionnes.map((service, index) => (
                      <li key={index}>
                        <Typography variant="body2">
                          {service.titre || service.id}
                          {service.niveau && (
                            <Typography component="span" variant="body2" color="text.secondary">
                              {" — Niveau : "}{LIBELLES_NIVEAU[service.niveau] ?? service.niveau}
                            </Typography>
                          )}
                        </Typography>
                      </li>
                    ))}
                  </Box>
                ) : Array.isArray(detail.prestationsSelectionnees) && detail.prestationsSelectionnees.length > 0 ? (
                  // Anciennes demandes : liste des prestations cochées.
                  <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                    {detail.prestationsSelectionnees.map((prestation, index) => (
                      <li key={index}><Typography variant="body2">{prestation}</Typography></li>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2">{detail.serviceTitre || "—"}</Typography>
                )}
              </Stack>
            )}
            {detail && resumeQualification(detail) && (
              <Typography variant="body2" color="text.secondary">
                {resumeQualification(detail)}
              </Typography>
            )}
            <DialogContentText sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {detail?.message || "Aucun message."}
            </DialogContentText>
          </Stack>
        </DialogContent>
        <DialogActions><Button onClick={() => setDetail(null)}>Fermer</Button></DialogActions>
      </Dialog>

      {devisModal !== null && (
        <DevisGeneratorModal
          open
          onClose={() => setDevisModal(null)}
          demande={devisModal.id ? devisModal : null}
          onTraite={marquerDevisTraite}
        />
      )}

      <Dialog open={Boolean(suppression)} onClose={() => { if (!operation) setSuppression(null); }} aria-labelledby="titre-suppression">
        <DialogTitle id="titre-suppression">Supprimer cette demande ?</DialogTitle>
        <DialogContent>
          <DialogContentText>La demande de {suppression?.nom || "devis"} sera supprimée définitivement.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button autoFocus disabled={Boolean(operation)} onClick={() => setSuppression(null)}>Annuler</Button>
          <Button color="error" disabled={Boolean(operation)} onClick={confirmerSuppression}>Supprimer</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
