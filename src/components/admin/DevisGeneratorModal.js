"use client";

import { useMemo, useState } from "react";
import {
  Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import EmailIcon from "@mui/icons-material/Email";
import emailjs from "@emailjs/browser";
import { genererPdfDevis, LIBELLES_DEVIS } from "@/lib/devisPdf";
import { updateDevisStatut } from "@/lib/firebase/devis";
import { STATUTS_DEVIS } from "@/lib/constants";

const TAUX_TVA = 0.2;

// Identifiants EmailJS (surchargeables via variables d'environnement NEXT_PUBLIC_*).
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_znaj1zv";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_c0g4gxj";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "Zt1KB1_QyC60C9YHh";

const TRADUCTIONS = {
  fr: {
    titre: "Nouveau devis",
    titreExistant: "Devis pour la demande",
    fermer: "Fermer",
    langue: "Langue du devis",
    devise: "Devise",
    numero: "N° de devis",
    validite: "Validité",
    jours: "jours",
    client: "Client",
    nom: "Nom *",
    entreprise: "Entreprise",
    email: "Email",
    telephone: "Téléphone",
    serviceDemande: "Service demandé",
    lignes: "Lignes de prestations",
    designation: "Désignation",
    quantite: "Qté",
    prixUnitaire: "Prix unit. HT",
    totalLigne: "Total",
    ajouterLigne: "Ajouter une ligne",
    packs: "Packs types",
    totalHt: "Total HT",
    tva: "TVA 20 %",
    totalTtc: "Total TTC",
    message: "Message d'accompagnement au client",
    messagePlaceholder: "Ex. Bonjour, suite à notre échange, voici notre proposition chiffrée...",
    packsTypes: {
      infogerance: "Infogérance Utilisateur & M365",
      supervision: "Supervision Équipements",
      miseEnPlace: "Mise en place & Audit",
      ingenieur: "Ingénieur dédié",
    },
    telechargerPdf: "Télécharger le PDF",
    envoyerEmail: "Envoyer le devis par Email",
    envoyerEmailTraite: "Envoyer le devis par Email & Marquer comme Traité",
    envoi: "Envoi en cours…",
    pdfOk: "PDF téléchargé.",
    emailOk: "Devis envoyé par email avec succès à {email}",
    emailErreur: "L'envoi de l'email a échoué ({detail}). Réessaie ou utilise « Télécharger le PDF ».",
    erreur: "Une erreur est survenue. Réessaie.",
  },
  en: {
    titre: "New quote",
    titreExistant: "Quote for request",
    fermer: "Close",
    langue: "Quote language",
    devise: "Currency",
    numero: "Quote no.",
    validite: "Validity",
    jours: "days",
    client: "Client",
    nom: "Name *",
    entreprise: "Company",
    email: "Email",
    telephone: "Phone",
    serviceDemande: "Requested service",
    lignes: "Service lines",
    designation: "Description",
    quantite: "Qty",
    prixUnitaire: "Unit price excl. tax",
    totalLigne: "Total",
    ajouterLigne: "Add a line",
    packs: "Standard packs",
    totalHt: "Total excl. tax",
    tva: "VAT 20%",
    totalTtc: "Total incl. tax",
    message: "Cover message to client",
    messagePlaceholder: "E.g. Hello, following our discussion, here is our priced proposal...",
    packsTypes: {
      infogerance: "User Managed Services & M365",
      supervision: "Equipment Monitoring",
      miseEnPlace: "Implementation & Audit",
      ingenieur: "Dedicated Engineer",
    },
    telechargerPdf: "Download PDF",
    envoyerEmail: "Send quote by Email",
    envoyerEmailTraite: "Send Quote by Email & Mark as Done",
    envoi: "Sending…",
    pdfOk: "PDF downloaded.",
    emailOk: "Quote emailed successfully to {email}",
    emailErreur: "Email sending failed ({detail}). Try again or use “Download PDF”.",
    erreur: "Something went wrong. Please try again.",
  },
};

function genererNumero() {
  const annee = new Date().getFullYear();
  const suffixe = String(Math.floor(Math.random() * 900) + 100);
  return `BFT-${annee}-${suffixe}`;
}

function ligneVide(designation = "") {
  return { designation, quantite: 1, prixUnitaire: 0 };
}

// Packs types pré-remplis (prix indicatifs modifiables dans le formulaire).
const PACKS = {
  infogerance: {
    fr: { designation: "Infogérance Utilisateur & Microsoft 365 — par utilisateur / mois", quantite: 5, prixUnitaire: 45 },
    en: { designation: "User Managed Services & Microsoft 365 — per user / month", quantite: 5, prixUnitaire: 45 },
  },
  supervision: {
    fr: { designation: "Supervision & monitoring des équipements — forfait mensuel", quantite: 1, prixUnitaire: 199 },
    en: { designation: "Equipment monitoring & supervision — monthly package", quantite: 1, prixUnitaire: 199 },
  },
  miseEnPlace: {
    fr: { designation: "Mise en place & audit de l'infrastructure IT — forfait", quantite: 1, prixUnitaire: 990 },
    en: { designation: "IT infrastructure implementation & audit — package", quantite: 1, prixUnitaire: 990 },
  },
  ingenieur: {
    fr: { designation: "Ingénieur IT dédié — temps partagé mensuel", quantite: 1, prixUnitaire: 3500 },
    en: { designation: "Dedicated IT engineer — monthly shared time", quantite: 1, prixUnitaire: 3500 },
  },
};

function formaterMontant(montant, devise, langue) {
  return new Intl.NumberFormat(langue === "en" ? "en-US" : "fr-FR", {
    style: "currency",
    currency: devise,
    maximumFractionDigits: 2,
  }).format(montant);
}

// Récapitulatif en texte brut injecté dans le template EmailJS (`{{message}}`).
// Pas de HTML : EmailJS échappe les balises. La signature et les coordonnées
// sont déjà dans le pied de page du template.
function construireMessageEmail(devis, lignes, totaux) {
  const langue = devis.langue === "en" ? "en" : "fr";
  const L = LIBELLES_DEVIS[langue];
  const fmt = (m) => formaterMontant(m, devis.devise, langue);
  const separateur = "────────────────────────────────────────";

  const blocClient = [
    devis.client.entreprise ? `${L.entreprise} : ${devis.client.entreprise}` : "",
    devis.client.email || "",
    devis.client.telephone || "",
  ].filter(Boolean).join("\n");

  const lignesTexte = lignes.map((l) =>
    `• ${l.designation}\n  ${l.quantite} × ${fmt(l.prixUnitaire)} = ${fmt(l.quantite * l.prixUnitaire)}`
  ).join("\n");

  const intro = langue === "en"
    ? `Hello ${devis.client.nom || ""},\n\nPlease find our official quote ${devis.numero} for ${devis.client.entreprise || devis.client.nom || ""}. It is valid for ${devis.validiteJours} days.`
    : `Bonjour ${devis.client.nom || ""},\n\nVeuillez trouver notre devis officiel ${devis.numero} pour ${devis.client.entreprise || devis.client.nom || ""}. Il est valable ${devis.validiteJours} jours.`;

  return [
    intro,
    "",
    blocClient,
    devis.serviceTitre ? `${L.serviceDemande} : ${devis.serviceTitre}` : "",
    "",
    separateur,
    L.designation.toUpperCase(),
    separateur,
    lignesTexte,
    "",
    `${L.totalHt.padEnd(20, " ")} ${fmt(totaux.totalHt)}`,
    `${L.tva.padEnd(20, " ")} ${fmt(totaux.tva)}`,
    `${L.totalTtc.padEnd(20, " ")} ${fmt(totaux.totalTtc)}`,
    "",
    devis.message ? `${L.message} :\n${devis.message}` : "",
    devis.message ? "" : "",
    separateur,
    L.slaTitre.toUpperCase(),
    separateur,
    ...L.sla.map((s) => `• ${s}`),
    "",
    separateur,
    L.conditionsTitre.toUpperCase(),
    separateur,
    ...L.conditions.map((c) => `• ${c}`),
    "",
    langue === "en"
      ? "The detailed quote is attached as a PDF."
      : "Le devis détaillé est joint en PDF.",
  ].filter((ligne, i, arr) => ligne !== "" || arr[i - 1] !== "").join("\n");
}

export default function DevisGeneratorModal({ open, onClose, demande = null, onTraite }) {
  const [langue, setLangue] = useState("fr");
  const [devise, setDevise] = useState("EUR");
  const [numero, setNumero] = useState(genererNumero);
  const [validiteJours, setValiditeJours] = useState(30);
  const [client, setClient] = useState(() => ({
    nom: demande?.nom ?? "",
    entreprise: demande?.entreprise ?? "",
    email: demande?.email ?? "",
    telephone: demande?.telephone ?? "",
  }));
  const [serviceTitre, setServiceTitre] = useState(demande?.serviceTitre ?? "");
  const [lignes, setLignes] = useState(() => [ligneVide(demande?.serviceTitre ?? "")]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(null);
  const [messageEtat, setMessageEtat] = useState(null);

  const L = TRADUCTIONS[langue];

  const lignesNormalisees = useMemo(
    () => lignes.map((l) => ({
      designation: String(l.designation ?? "").trim(),
      quantite: Math.max(0, Number(l.quantite) || 0),
      prixUnitaire: Math.max(0, Number(l.prixUnitaire) || 0),
    })),
    [lignes]
  );

  const totaux = useMemo(() => {
    const totalHt = lignesNormalisees.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);
    const tva = totalHt * TAUX_TVA;
    return { totalHt, tva, totalTtc: totalHt + tva };
  }, [lignesNormalisees]);

  const lignesPdf = lignesNormalisees
    .filter((l) => l.designation || l.quantite || l.prixUnitaire)
    .map((l) => ({ ...l, total: l.quantite * l.prixUnitaire }));

  function majLigne(index, champ, valeur) {
    setLignes((precedentes) => precedentes.map((l, i) => (i === index ? { ...l, [champ]: valeur } : l)));
  }

  function ajouterLigne(ligne = ligneVide()) {
    setLignes((precedentes) => [...precedentes, ligne]);
  }

  function supprimerLigne(index) {
    setLignes((precedentes) => (precedentes.length > 1 ? precedentes.filter((_, i) => i !== index) : precedentes));
  }

  function insererPack(cle) {
    const pack = PACKS[cle][langue];
    setLignes((precedentes) => [...precedentes, { ...pack }]);
  }

  function devisComplet() {
    return {
      langue,
      devise,
      numero: numero.trim() || genererNumero(),
      date: new Date(),
      validiteJours,
      client,
      serviceTitre: serviceTitre.trim(),
      lignes: lignesPdf,
      message: message.trim(),
    };
  }

  async function telechargerPdf() {
    if (busy) return;
    setBusy("pdf");
    setMessageEtat(null);
    try {
      await genererPdfDevis(devisComplet());
      setMessageEtat({ severity: "success", texte: L.pdfOk });
    } catch {
      setMessageEtat({ severity: "error", texte: L.erreur });
    } finally {
      setBusy(null);
    }
  }

  async function envoyerDevis() {
    if (busy) return;
    setBusy("email");
    setMessageEtat(null);
    try {
      const devis = devisComplet();

      // 1. Téléchargement automatique du PDF pour archivage / envoi rapide.
      await genererPdfDevis(devis, `Devis_${devis.numero.replace(/[^\w-]+/g, "_")}.pdf`);

      // 2. Envoi réel via EmailJS (template HTML avec {{to_email}}, {{to_name}}, {{subject}}, {{message}}).
      const sujet = devis.langue === "en"
        ? `Quote Brothers of Future Tech — No. ${devis.numero}`
        : `Devis Brothers of Future Tech — N° ${devis.numero}`;
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_email: devis.client.email,
        to_name: devis.client.nom,
        subject: sujet,
        message: construireMessageEmail(devis, lignesPdf, totaux),
      }, { publicKey: EMAILJS_PUBLIC_KEY });

      // 3. Passage de la demande en « Devis envoyé » si elle existe en base.
      if (demande?.id) {
        await updateDevisStatut(demande.id, STATUTS_DEVIS.TRAITE);
        onTraite?.(demande.id);
      }
      setMessageEtat({
        severity: "success",
        texte: L.emailOk.replace("{email}", devis.client.email),
      });
    } catch (erreur) {
      const detail = erreur?.text || erreur?.message || "erreur inconnue";
      setMessageEtat({ severity: "error", texte: L.emailErreur.replace("{detail}", detail) });
    } finally {
      setBusy(null);
    }
  }

  const fmt = (m) => formaterMontant(m, devise, langue);

  return (
    <Dialog open={open} onClose={() => { if (!busy) onClose(); }} fullWidth maxWidth="md"
      aria-labelledby="titre-devis-generator">
      <DialogTitle id="titre-devis-generator">
        {demande ? L.titreExistant : L.titre}
        {demande?.nom ? ` — ${demande.nom}` : ""}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5} sx={{ pt: 2 }}>
          {messageEtat && <Alert severity={messageEtat.severity}>{messageEtat.texte}</Alert>}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField select size="small" label={L.langue} value={langue}
              onChange={(e) => setLangue(e.target.value)} sx={{ minWidth: 160 }}>
              <MenuItem value="fr">Français</MenuItem>
              <MenuItem value="en">English</MenuItem>
            </TextField>
            <TextField select size="small" label={L.devise} value={devise}
              onChange={(e) => setDevise(e.target.value)} sx={{ minWidth: 120 }}>
              <MenuItem value="EUR">EUR €</MenuItem>
              <MenuItem value="USD">USD $</MenuItem>
            </TextField>
            <TextField size="small" label={L.numero} value={numero}
              onChange={(e) => setNumero(e.target.value)} sx={{ minWidth: 170 }} />
            <TextField select size="small" label={L.validite} value={validiteJours}
              onChange={(e) => setValiditeJours(Number(e.target.value))} sx={{ minWidth: 130 }}>
              {[15, 30, 45, 60, 90].map((j) => (
                <MenuItem key={j} value={j}>{j} {L.jours}</MenuItem>
              ))}
            </TextField>
          </Stack>

          <Divider textAlign="left"><Typography variant="overline" color="text.secondary">{L.client}</Typography></Divider>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" required label={L.nom} value={client.nom}
              onChange={(e) => setClient((c) => ({ ...c, nom: e.target.value }))} sx={{ flex: 1 }} />
            <TextField size="small" label={L.entreprise} value={client.entreprise}
              onChange={(e) => setClient((c) => ({ ...c, entreprise: e.target.value }))} sx={{ flex: 1 }} />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" type="email" label={L.email} value={client.email}
              onChange={(e) => setClient((c) => ({ ...c, email: e.target.value }))} sx={{ flex: 1 }} />
            <TextField size="small" label={L.telephone} value={client.telephone}
              onChange={(e) => setClient((c) => ({ ...c, telephone: e.target.value }))} sx={{ flex: 1 }} />
          </Stack>
          {serviceTitre && (
            <TextField size="small" label={L.serviceDemande} value={serviceTitre}
              onChange={(e) => setServiceTitre(e.target.value)} />
          )}

          <Divider textAlign="left"><Typography variant="overline" color="text.secondary">{L.lignes}</Typography></Divider>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Typography variant="body2" color="text.secondary" sx={{ alignSelf: "center" }}>{L.packs} :</Typography>
            {Object.keys(PACKS).map((cle) => (
              <Chip key={cle} size="small" label={L.packsTypes[cle]} clickable
                onClick={() => insererPack(cle)} />
            ))}
          </Stack>

          <Stack spacing={1}>
            {lignes.map((ligne, index) => (
              <Stack key={index} direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
                <TextField size="small" label={L.designation} value={ligne.designation}
                  onChange={(e) => majLigne(index, "designation", e.target.value)}
                  sx={{ flex: 1 }} />
                <TextField size="small" type="number" label={L.quantite} value={ligne.quantite}
                  onChange={(e) => majLigne(index, "quantite", e.target.value)}
                  inputProps={{ min: 0, step: 1 }} sx={{ width: { xs: "100%", sm: 90 } }} />
                <TextField size="small" type="number" label={L.prixUnitaire} value={ligne.prixUnitaire}
                  onChange={(e) => majLigne(index, "prixUnitaire", e.target.value)}
                  inputProps={{ min: 0, step: 0.01 }} sx={{ width: { xs: "100%", sm: 140 } }} />
                <Typography variant="body2" sx={{ width: { xs: "auto", sm: 110 }, textAlign: "right", whiteSpace: "nowrap" }}>
                  {fmt((Number(ligne.quantite) || 0) * (Number(ligne.prixUnitaire) || 0))}
                </Typography>
                <Tooltip title={L.fermer}>
                  <IconButton size="small" aria-label={`Supprimer la ligne ${index + 1}`}
                    onClick={() => supprimerLigne(index)} disabled={lignes.length <= 1}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => ajouterLigne()}
              sx={{ alignSelf: "flex-start" }}>
              {L.ajouterLigne}
            </Button>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between">
            <TextField size="small" label={L.message} value={message} multiline minRows={2} fullWidth
              placeholder={L.messagePlaceholder}
              onChange={(e) => setMessage(e.target.value)} />
            <Stack spacing={0.5} sx={{ minWidth: 200, justifyContent: "center" }}>
              <Typography variant="body2" color="text.secondary">{L.totalHt} : <strong>{fmt(totaux.totalHt)}</strong></Typography>
              <Typography variant="body2" color="text.secondary">{L.tva} : <strong>{fmt(totaux.tva)}</strong></Typography>
              <Typography variant="h6">{L.totalTtc} : {fmt(totaux.totalTtc)}</Typography>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: "wrap", gap: 1 }}>
        <Button onClick={onClose} disabled={Boolean(busy)}>{L.fermer}</Button>
        <Button variant="outlined" startIcon={<PictureAsPdfIcon />} onClick={telechargerPdf}
          disabled={Boolean(busy) || !client.nom.trim() || lignesPdf.length === 0}>
          {L.telechargerPdf}
        </Button>
        <Button variant="contained" startIcon={<EmailIcon />} onClick={envoyerDevis}
          disabled={Boolean(busy) || !client.email.trim() || lignesPdf.length === 0}>
          {busy === "email" ? L.envoi : (demande?.id ? L.envoyerEmailTraite : L.envoyerEmail)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
