"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import SectionTitle from "@/components/common/SectionTitle";
import DynamicIcon from "@/components/common/DynamicIcon";
import { useAvantages } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";

export default function WhyBft({ afficherTitre = true }) {
  const { donnees: avantages } = useAvantages();
  const { pickLang } = useLanguage();

  return (
    <Box component="section" aria-labelledby="avantages-titre" sx={{ color: "#0f172a", width: "100%" }}>
      <Container
        maxWidth="xl"
        disableGutters={!afficherTitre}
        sx={afficherTitre ? undefined : {
          px: { xs: 2, md: 6 },
          py: { xs: 6, md: 9 },
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 3fr)" },
          alignItems: "center",
          gap: { xs: 4, md: 5 },
        }}
      >
        {afficherTitre ? (
          <Box sx={{
            "& > div": { mb: 1.8 },
            "& > div > div, & > div > p": { mt: 1.5 },
            "& > div > h2": { color: "#0f172a", fontWeight: 800, fontSize: { xs: "1.75rem", md: "2.2rem" }, mb: 1 },
            "& > div > p": { color: "#334155" },
          }}>
            <SectionTitle
              id="avantages-titre"
              titre={
                <>
                  {pickLang(avantages, "titre")}{" "}
                  <span style={{ color: "#1d63dc" }}>{pickLang(avantages, "motCle")}</span>
                  {pickLang(avantages, "finTitre") && <>{" "}{pickLang(avantages, "finTitre")}</>}
                </>
              }
              description={pickLang(avantages, "description")}
            />
          </Box>
        ) : (
          <Box sx={{ overflowWrap: "anywhere" }}>
            <Typography id="avantages-titre" component="h1" sx={{
              fontSize: { xs: "2.1rem", md: "2.85rem" },
              fontWeight: 800,
              lineHeight: 1.15,
              mb: 2,
            }}>
              {pickLang(avantages, "titre")}{" "}
              <Box component="span" sx={{ display: "block", color: "#1d63dc" }}>
                {pickLang(avantages, "motCle")}
              </Box>
              {pickLang(avantages, "finTitre") && <>{" "}{pickLang(avantages, "finTitre")}</>}
            </Typography>
            <Box aria-hidden="true" sx={{ width: 56, height: 4, bgcolor: "#f5b800", borderRadius: 99, mb: 3 }} />
            {pickLang(avantages, "description") && (
              <Typography sx={{ color: "#0f172a", fontSize: "1.02rem", lineHeight: 1.65 }}>
                {pickLang(avantages, "description")}
              </Typography>
            )}
          </Box>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: afficherTitre ? "repeat(4, 1fr)" : "repeat(2, minmax(0, 1fr))",
            },
            gap: 2.5,
            alignItems: "stretch",
          }}
        >
          {avantages.liste.map((avantage) => (
            <Box
              key={avantage.id}
              sx={{
                bgcolor: afficherTitre ? "rgba(255, 255, 255, 0.82)" : "rgba(255, 255, 255, 0.85)",
                backdropFilter: "blur(10px)",
                border: afficherTitre ? "1px solid rgba(255, 255, 255, 0.9)" : "1.5px solid #93c5fd",
                borderRadius: 4,
                boxShadow: afficherTitre ? undefined : "0 8px 24px rgba(15, 23, 42, 0.04)",
                p: afficherTitre ? 2 : 3.5,
                minWidth: 0,
                overflowWrap: "anywhere",
                transition: "transform 0.25s, border-color 0.25s",
                "@media (hover: hover) and (pointer: fine)": {
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: "#60a5fa",
                  },
                },
              }}
            >
              <Box
                sx={{
                  width: afficherTitre ? 40 : 48,
                  height: afficherTitre ? 40 : 48,
                  borderRadius: afficherTitre ? "50%" : "10px",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: afficherTitre ? "#fef3c7" : "#fde68a",
                  color: "#0f172a",
                  mb: afficherTitre ? 1.2 : 0,
                }}
              >
                <DynamicIcon name={avantage.icone} />
              </Box>
              <Typography variant="h6" component={afficherTitre ? "h3" : "h2"} sx={{ fontWeight: afficherTitre ? 700 : 800, lineHeight: 1.35, ...(!afficherTitre && { fontSize: "1.2rem", mt: 2, mb: 1 }) }}>
                {pickLang(avantage, "titre")}
              </Typography>
              {pickLang(avantage, "description") && (
                <Typography sx={{ mt: afficherTitre ? 1 : 0, color: afficherTitre ? "#334155" : "#1e293b", fontSize: afficherTitre ? undefined : "0.95rem", whiteSpace: "pre-wrap" }}>
                  {pickLang(avantage, "description")}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
