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
import BrandMark from "@/components/common/BrandMark";
import useSiteSettings from "@/hooks/useSiteSettings";
import { LANGUES, nettoyerMarque, useLanguage } from "@/context/LanguageContext";
import { NAV_LINKS, ROUTES } from "@/lib/constants";
import { BFT_COLORS } from "@/themes/theme";

function Logo() {
  const { general } = useSiteSettings();
  const { pickLang, t } = useLanguage();

  return (
    <Stack
      component={Link}
      href={ROUTES.accueil}
      direction="row"
      alignItems="center"
      spacing={1.25}
      aria-label={`${nettoyerMarque(general.nomEntreprise)} – ${t("nav.ariaAccueil")}`}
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
          {nettoyerMarque(general.nomEntreprise)}
        </Typography>
        {pickLang(general, "sousTitre") && (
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
            {pickLang(general, "sousTitre")}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

// Sélecteur de langue FR | EN : un clic suffit, sans rechargement de page.
function SelecteurLangue() {
  const { lang, setLang } = useLanguage();

  return (
    <Stack
      direction="row"
      role="group"
      aria-label="Langue / Language"
      sx={{
        border: "1px solid rgba(255, 255, 255, 0.25)",
        borderRadius: 999,
        p: "2px",
        flexShrink: 0,
      }}
    >
      {LANGUES.map(({ code, label }) => (
        <Box
          component="button"
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          sx={{
            border: 0,
            cursor: "pointer",
            px: 1.1,
            py: 0.3,
            borderRadius: 999,
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.04em",
            lineHeight: 1.6,
            bgcolor: lang === code ? BFT_COLORS.gold : "transparent",
            color: lang === code ? BFT_COLORS.navy : "rgba(255, 255, 255, 0.85)",
            transition: "background-color .15s ease, color .15s ease",
            "&:hover": { color: lang === code ? BFT_COLORS.navy : "#fff" },
            "&:focus-visible": { outline: `2px solid ${BFT_COLORS.gold}`, outlineOffset: 1 },
          }}
        >
          {label}
        </Box>
      ))}
    </Stack>
  );
}

export default function Navbar() {
  const { general } = useSiteSettings();
  const { t } = useLanguage();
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
        top: 0,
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
                {t(`nav.${lien.cle}`)}
              </Button>
            ))}

            <Box sx={{ ml: 1, display: "flex", alignItems: "center" }}>
              <SelecteurLangue />
            </Box>

            <Button
              component={Link}
              href={ROUTES.contact}
              variant="contained"
              color="secondary"
              sx={{ ml: 1.5, fontWeight: 700 }}
            >
              {t("ctaDevis")}
            </Button>
          </Stack>

          {/* Bouton menu mobile */}
          <IconButton
            onClick={() => setOuvert(true)}
            aria-label={t("nav.ouvrirMenu")}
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
            {nettoyerMarque(general.nomEntreprise)}
          </Typography>
          <IconButton onClick={fermer} aria-label={t("nav.fermerMenu")} sx={{ color: "#fff" }}>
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
                primary={t(`nav.${lien.cle}`)}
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
          <SelecteurLangue />
          <Button
            component={Link}
            href={ROUTES.contact}
            onClick={fermer}
            variant="contained"
            color="secondary"
            fullWidth
            size="large"
            sx={{ fontWeight: 700, mt: 2 }}
          >
            {t("ctaDevis")}
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
}
