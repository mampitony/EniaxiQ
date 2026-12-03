"use client";

import Box from "@mui/material/Box";
import useSiteSettings from "@/hooks/useSiteSettings";
import { BFT_COLORS } from "@/themes/theme";

/** Affiche le logo ou, à défaut, le sigle dans une pastille jaune. */
export default function BrandMark({ taille, sigle, logoUrl }) {
  const { general } = useSiteSettings();
  const sigleAffiche = sigle ?? general.sigle;
  const logoAffiche = (logoUrl ?? general.logoUrl).trim();

  const taillePastille = taille ?? 42;

  if (logoAffiche) {
    return (
      <Box
        component="img"
        src={logoAffiche}
        alt=""
        sx={{
          display: "block",
          height: taille ?? 46,
          width: taille ?? 46,
          border: "none",
          borderRadius: "50%",
          p: 0,
          m: 0,
          bgcolor: "transparent",
          objectFit: "cover",
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: taillePastille,
        height: taillePastille,
        borderRadius: "50%",
        border: "1px solid currentColor",
        boxSizing: "border-box",
        flexShrink: 0,
        bgcolor: BFT_COLORS.gold,
        color: BFT_COLORS.navy,
        display: "grid",
        placeItems: "center",
        fontWeight: 800,
        letterSpacing: "-0.02em",
        // 4 lettres dans la pastille : police un peu plus petite
        fontSize: `${(sigleAffiche.length > 3 ? 0.78 : 0.95) * (taillePastille / 42)}rem`,
      }}
    >
      {sigleAffiche}
    </Box>
  );
}
