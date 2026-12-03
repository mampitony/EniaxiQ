"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { BFT_COLORS } from "@/themes/theme";
import BrandMark from "@/components/common/BrandMark";
import useSiteSettings from "@/hooks/useSiteSettings";
import { CTA_DEVIS_LABEL, NAV_LINKS, ROUTES } from "@/lib/constants";

function Logo() {
  const { general } = useSiteSettings();

  return (
    <Stack
      component={Link}
      href={ROUTES.accueil}
      direction="row"
      alignItems="center"
      spacing={1.25}
      aria-label={`${general.nomEntreprise} – Retour à l'accueil`}
      sx={{ flexShrink: 0 }}
    >
      <BrandMark />
      <Box sx={{ lineHeight: 1.1, minWidth: 0 }}>
        <Typography
          noWrap
          sx={{
            color: "#fff",
            fontWeight: 800,
            fontSize: "1.1rem",
            lineHeight: 1.1,
            maxWidth: { xs: 170, sm: 300 },
          }}
        >
          {general.nomEntreprise}
        </Typography>
        {general.sousTitre && (
          <Typography
            noWrap
            sx={{
              color: "rgba(255, 255, 255, 0.65)",
              fontSize: "0.65rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              display: { xs: "none", sm: "block" },
              maxWidth: 300,
            }}
          >
            {general.sousTitre}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

export default function Navbar() {
  const { general } = useSiteSettings();
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  // Vrai dès que la page défile : on ajoute alors une ombre pour détacher la barre du contenu.
  const defile = useScrollTrigger({ disableHysteresis: true, threshold: 8 });

  // Un lien avec ancre (#) n'est jamais marqué actif ; les autres le sont selon l'URL courante.
  const estActif = (href) => !href.includes("#") && pathname === href;

  const fermer = () => setOuvert(false);

  return (
    <AppBar
      component="header"
      position="sticky"
      sx={{
        // Astuce anti-découpe : on remonte la barre de 1 px et on compense par un padding.
        // Cela supprime l'interstice (arrondi de pixels) par lequel le contenu défilant
        // pouvait apparaître ou rogner le haut de la barre collée.
        top: "-1px",
        pt: "1px",
        zIndex: (theme) => theme.zIndex.appBar,
        overflow: "visible",
        bgcolor: BFT_COLORS.navy,
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: defile ? "0 6px 24px rgba(3, 14, 41, 0.35)" : "none",
        transition: "box-shadow 0.25s ease",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 76 }, gap: 2 }}>
          <Logo />

          <Box sx={{ flexGrow: 1 }} />

          {/* Navigation desktop */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{ display: { xs: "none", md: "flex" } }}
          >
            {NAV_LINKS.map((lien) => (
              <Button
                key={lien.label}
                component={Link}
                href={lien.href}
                sx={{
                  color: estActif(lien.href) ? BFT_COLORS.gold : "rgba(255, 255, 255, 0.88)",
                  fontWeight: 500,
                  px: 1.75,
                  "&:hover": { color: BFT_COLORS.gold, bgcolor: "rgba(255, 255, 255, 0.06)" },
                }}
              >
                {lien.label}
              </Button>
            ))}

            <Button
              component={Link}
              href={ROUTES.contact}
              variant="contained"
              color="secondary"
              sx={{ ml: 1.5, fontWeight: 700 }}
            >
              {CTA_DEVIS_LABEL}
            </Button>
          </Stack>

          {/* Bouton menu mobile */}
          <IconButton
            onClick={() => setOuvert(true)}
            aria-label="Ouvrir le menu"
            sx={{ display: { xs: "inline-flex", md: "none" }, color: "#fff" }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* Tiroir mobile */}
      <Drawer
        anchor="right"
        open={ouvert}
        onClose={fermer}
        ModalProps={{ disableScrollLock: true }}
        slotProps={{
          paper: {
            sx: {
              width: 300,
              bgcolor: BFT_COLORS.navy,
              color: "#fff",
              backgroundImage: "none",
            },
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
          <Typography noWrap sx={{ fontWeight: 700, maxWidth: 220 }}>
            {general.nomEntreprise}
          </Typography>
          <IconButton onClick={fermer} aria-label="Fermer le menu" sx={{ color: "#fff" }}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.12)" }} />

        <List sx={{ px: 1, py: 1.5 }}>
          {NAV_LINKS.map((lien) => (
            <ListItemButton
              key={lien.label}
              component={Link}
              href={lien.href}
              onClick={fermer}
              sx={{ borderRadius: 2 }}
            >
              <ListItemText
                primary={lien.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontWeight: 600,
                      color: estActif(lien.href) ? BFT_COLORS.gold : "#fff",
                    },
                  },
                }}
              />
            </ListItemButton>
          ))}
        </List>

        <Box sx={{ p: 2, mt: "auto" }}>
          <Button
            component={Link}
            href={ROUTES.contact}
            onClick={fermer}
            variant="contained"
            color="secondary"
            fullWidth
            size="large"
            sx={{ fontWeight: 700 }}
          >
            {CTA_DEVIS_LABEL}
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
}
