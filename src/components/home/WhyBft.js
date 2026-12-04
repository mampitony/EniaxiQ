"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import SectionTitle from "@/components/common/SectionTitle";
import DynamicIcon from "@/components/common/DynamicIcon";
import { BFT_COLORS, glassSx } from "@/themes/theme";
import PageHeader from "@/components/common/PageHeader";
import { useAvantages } from "@/hooks/useSiteSettings";

export default function WhyBft({ afficherTitre = true }) {
  const { donnees: avantages } = useAvantages();

  const cartes = (
    <Box
      component="section"
      {...(afficherTitre
        ? { "aria-labelledby": "avantages-titre" }
        : { "aria-labelledby": "page-titre" })}
      sx={{
        color: afficherTitre ? "#0f172a" : "#fff",
        ...(afficherTitre
          ? {
              py: { xs: 5, md: 6 },
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }
          : { pt: { xs: 1, md: 2 }, pb: { xs: 8, md: 11 } }),
        background: afficherTitre ? "transparent" : `
          radial-gradient(circle at 10% 95%, rgba(245, 184, 0, 0.1), transparent 40%),
          ${BFT_COLORS.navy}
        `,
      }}
    >
      <Container maxWidth={afficherTitre ? "xl" : "lg"}>
        {afficherTitre && (
          <Box sx={{
            "& > div": { mb: { xs: 3, md: 4 } },
            "& > div > div, & > div > p": { mt: 1.5 },
            "& > div > h2": { color: "#0f172a", fontWeight: 800 },
            "& > div > p": { color: "#334155" },
          }}>
            <SectionTitle
              id="avantages-titre"
              titre={
                <>
                  {avantages.titre}{" "}
                  <span style={{ color: "#1d63dc" }}>{avantages.motCle}</span>
                  {avantages.finTitre && <>{" "}{avantages.finTitre}</>}
                </>
              }
              description={avantages.description}
            />
          </Box>
        )}

        <Box
          sx={afficherTitre ? {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            gap: 2.5,
            alignItems: "stretch",
          } : {
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 3,
          }}
        >
          {avantages.liste.map((avantage) => (
            <Box
              key={avantage.id}
              sx={{
                ...(afficherTitre ? {
                  bgcolor: "rgba(255, 255, 255, 0.72)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid #dbeafe",
                  borderRadius: 4,
                } : glassSx),
                p: afficherTitre ? { xs: 2.5, md: 3 } : 3.5,
                minWidth: 0,
                overflowWrap: "anywhere",
                width: afficherTitre ? "auto" : {
                  xs: "100%",
                  sm: "calc(50% - 12px)",
                  md: "calc(33.333% - 16px)",
                },
                transition: "transform 0.25s, border-color 0.25s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  borderColor: "rgba(245, 184, 0, 0.5)",
                },
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: afficherTitre ? "50%" : 3,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: afficherTitre ? "#fef3c7" : "rgba(245, 184, 0, 0.15)",
                  color: afficherTitre ? "#0f172a" : BFT_COLORS.gold,
                  mb: afficherTitre ? 1.5 : 2.5,
                }}
              >
                <DynamicIcon name={avantage.icone} />
              </Box>
              <Typography variant="h6" component="h3" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                {avantage.titre}
              </Typography>
              {avantage.description && (
                <Typography sx={{ mt: 1, color: afficherTitre ? "#334155" : "rgba(255, 255, 255, 0.82)", whiteSpace: "pre-wrap" }}>
                  {avantage.description}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );

  if (afficherTitre) return cartes;

  return (
    <>
      <PageHeader
        surtitre={avantages.surtitre}
        titre={avantages.titre}
        motCle={[avantages.motCle, avantages.finTitre].filter(Boolean).join(" ")}
        description={avantages.description}
      />
      {cartes}
    </>
  );
}
