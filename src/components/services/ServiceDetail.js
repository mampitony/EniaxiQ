"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Divider from "@mui/material/Divider";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DynamicIcon from "@/components/common/DynamicIcon";
import { BFT_COLORS, softShadow } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";

/**
 * Accepte les deux schémas possibles d'un document Firestore :
 *  - { prestations: [...], sousCategories: [{ titre, prestations }] }
 *  - { categories: [{ sous_titre, prestations }] }
 * et renvoie toujours { prestations, sousCategories: [{ titre, prestations }] }.
 * Une catégorie sans titre est ajoutée à la liste simple des prestations.
 */
function normaliserService(service) {
  const brutes =
    service.sousCategories?.length > 0 ? service.sousCategories : service.categories ?? [];

  const prestations = [...(service.prestations ?? [])];
  const sousCategories = [];

  brutes.forEach((cat) => {
    const titre = cat.titre ?? cat.sous_titre ?? "";
    const liste = cat.prestations ?? [];
    if (titre.trim()) sousCategories.push({ titre, prestations: liste });
    else prestations.push(...liste);
  });

  return { prestations, sousCategories };
}

function ListePrestations({ prestations }) {
  return (
    <Stack component="ul" spacing={1.75} sx={{ listStyle: "none", p: 0, m: 0 }}>
      {prestations.map((prestation, i) => (
        <Stack
          component="li"
          key={`${i}-${prestation}`}
          direction="row"
          spacing={1.5}
          alignItems="flex-start"
        >
          <CheckCircleIcon
            sx={{ fontSize: 22, mt: "1px", color: "primary.main", flexShrink: 0 }}
          />
          <Typography>{prestation}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

/**
 * Affiche une proposition complète du catalogue.
 *  - service         : document Firestore (numero, titre, objectif, prestations ou categories/sousCategories…)
 *  - index           : position dans la liste (alterne fond gris clair / blanc)
 */
export default function ServiceDetail({ service, index = 0 }) {
  const fondSection = index % 2 === 0 ? BFT_COLORS.light : "#ffffff";
  const fondCarte = index % 2 === 0 ? "#ffffff" : BFT_COLORS.light;

  const { prestations, sousCategories } = normaliserService(service);

  const carteSx = {
    p: { xs: 3, md: 4 },
    borderRadius: 4,
    bgcolor: fondCarte,
    border: "1px solid #e2e8f0",
    boxShadow: softShadow,
  };

  return (
    <Box
      component="section"
      id={service.id}
      aria-labelledby={`${service.id}-titre`}
      sx={{ bgcolor: fondSection, py: { xs: 7, md: 10 } }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
            gap: { xs: 4, md: 7 },
            alignItems: "start",
          }}
        >
          {/* Colonne gauche : présentation (reste visible en défilant sur ordinateur) */}
          <Box sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 3,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "rgba(29, 99, 220, 0.1)",
                  color: "primary.main",
                }}
              >
                <DynamicIcon name={service.icone} />
              </Box>
              <Typography
                variant="overline"
                sx={{ color: "primary.main", fontWeight: 700, letterSpacing: "0.12em" }}
              >
                Proposition {service.numero}
              </Typography>
            </Stack>

            <Typography
              id={`${service.id}-titre`}
              variant="h2"
              component="h2"
              sx={{ fontSize: { xs: "1.6rem", md: "2rem" } }}
            >
              {service.titre}
            </Typography>
            {service.sousTitre && (
              <Typography color="text.secondary" sx={{ mt: 1 }}>{service.sousTitre}</Typography>
            )}

            <Box
              sx={{ width: 56, height: 4, borderRadius: 2, bgcolor: BFT_COLORS.gold, my: 2.5 }}
            />

            {service.objectif && <>
            <Typography
              variant="overline"
              sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: "0.1em" }}
            >
              Objectif
            </Typography>
            <Typography sx={{ color: "text.secondary", mb: 3.5 }}>{service.objectif}</Typography>
            </>}

            <Button
              variant="contained"
              color="secondary"
              size="large"
              endIcon={<ArrowForwardIcon />}
              component={Link}
              href={`${ROUTES.contact}?service=${service.id}`}
              sx={{ fontWeight: 700, width: { xs: "100%", sm: "auto" } }}
            >
              Demander un devis pour cette offre
            </Button>
          </Box>

          {/* Colonne droite : prestations détaillées */}
          <Box>
            <Typography variant="h5" component="h3" sx={{ mb: 3 }}>
              Prestations proposées
            </Typography>

            <Stack spacing={3}>
              {prestations.length > 0 && (
                <Paper elevation={0} sx={carteSx}>
                  <ListePrestations prestations={prestations} />
                </Paper>
              )}

              {sousCategories.map((categorie, i) => (
                <Paper key={`${i}-${categorie.titre}`} elevation={0} sx={carteSx}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                        bgcolor: BFT_COLORS.gold,
                        color: BFT_COLORS.navy,
                        fontWeight: 800,
                      }}
                    >
                      {i + 1}
                    </Box>
                    <Typography variant="h6" component="h4">
                      {categorie.titre}
                    </Typography>
                  </Stack>
                  <Divider sx={{ mb: 2.5 }} />
                  <ListePrestations prestations={categorie.prestations ?? []} />
                </Paper>
              ))}
              {service.valeurEntreprise && (
                <Paper elevation={0} sx={{ ...carteSx, borderLeft: `4px solid ${BFT_COLORS.gold}` }}>
                  <Typography component="h4" variant="h6" gutterBottom>Valeur pour l’entreprise</Typography>
                  <Typography>{service.valeurEntreprise}</Typography>
                </Paper>
              )}
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
