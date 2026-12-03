"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import useSiteSettings from "@/hooks/useSiteSettings";
import { BFT_COLORS } from "@/themes/theme";

/**
 * Pastille de marque (carré arrondi) affichée dans la Navbar, le Footer et le menu admin :
 *  - le logo (image) si une adresse est renseignée dans /admin ;
 *  - sinon le sigle (ex. « BFT ») dans la pastille jaune ;
 *  - le sigle aussi si l'image ne peut pas être chargée.
 *
 * Props facultatives :
 *  - taille  : côté de la pastille en px (42 par défaut)
 *  - sigle, logoUrl : valeurs à afficher à la place de celles enregistrées
 *                     (sert à l'aperçu du formulaire admin avant enregistrement)
 */
export default function BrandMark({ taille = 42, sigle, logoUrl }) {
  const { general } = useSiteSettings();
  const sigleAffiche = sigle ?? general.sigle;
  const logoAffiche = (logoUrl ?? general.logoUrl).trim();

  // Mémorise l'adresse en échec : une nouvelle adresse retente automatiquement le chargement.
  const [logoEnEchec, setLogoEnEchec] = useState("");

  const base = {
    width: taille,
    height: taille,
    borderRadius: 2.5,
    flexShrink: 0,
  };

  if (logoAffiche && logoEnEchec !== logoAffiche) {
    return (
      <Box
        component="img"
        src={logoAffiche}
        alt=""
        onError={() => setLogoEnEchec(logoAffiche)}
        sx={{ ...base, objectFit: "contain", bgcolor: "#fff", p: 0.5, boxSizing: "border-box" }}
      />
    );
  }

  return (
    <Box
      aria-hidden="true"
      sx={{
        ...base,
        bgcolor: BFT_COLORS.gold,
        color: BFT_COLORS.navy,
        display: "grid",
        placeItems: "center",
        fontWeight: 800,
        letterSpacing: "-0.02em",
        // 4 lettres dans la pastille : police un peu plus petite
        fontSize: `${(sigleAffiche.length > 3 ? 0.78 : 0.95) * (taille / 42)}rem`,
      }}
    >
      {sigleAffiche}
    </Box>
  );
}
