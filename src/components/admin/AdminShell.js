"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import MenuIcon from "@mui/icons-material/Menu";
import ContactPhoneOutlinedIcon from "@mui/icons-material/ContactPhoneOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import HomeRepairServiceOutlinedIcon from "@mui/icons-material/HomeRepairServiceOutlined";
import RequestQuoteOutlinedIcon from "@mui/icons-material/RequestQuoteOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LogoutIcon from "@mui/icons-material/Logout";
import BrandMark from "@/components/common/BrandMark";
import useAuth from "@/hooks/useAuth";
import useSiteSettings from "@/hooks/useSiteSettings";
import { BFT_COLORS } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";

const LARGEUR_MENU = 264;

// `bientot: true` : entrée affichée mais désactivée tant que la page n'existe pas.
// Il suffira de retirer ce drapeau quand le module sera codé.
const MENU_ADMIN = [
  {
    label: "Infos & Contacts",
    href: ROUTES.admin,
    icone: <ContactPhoneOutlinedIcon />,
    exact: true,
  },
  {
    label: "Page d'Accueil & Avantages",
    href: `${ROUTES.admin}/contenu`,
    icone: <HomeOutlinedIcon />,
  },
  {
    label: "Catalogue Services",
    href: `${ROUTES.admin}/services`,
    icone: <HomeRepairServiceOutlinedIcon />,
  },
  {
    label: "Demandes de Devis",
    href: `${ROUTES.admin}/devis`,
    icone: <RequestQuoteOutlinedIcon />,
  },
];

function ContenuMenu({ onNavigate }) {
  const pathname = usePathname();
  const { user, deconnecter } = useAuth();
  const { general } = useSiteSettings();
  const [deconnexion, setDeconnexion] = useState(false);

  const estActif = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const seDeconnecter = async () => {
    setDeconnexion(true);
    try {
      await deconnecter();
      // AdminGuard réaffiche automatiquement le formulaire de connexion.
    } catch {
      setDeconnexion(false);
    }
  };

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", color: "#fff" }}>
      {/* Marque */}
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 2.5 }}>
        <BrandMark />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 800, lineHeight: 1.1 }}>
            {general.nomEntreprise}
          </Typography>
          <Typography
            sx={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: BFT_COLORS.gold }}
          >
            ADMINISTRATION
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)" }} />

      {/* Navigation */}
      <List component="nav" aria-label="Menu d'administration" sx={{ p: 1.5, flexGrow: 1 }}>
        {MENU_ADMIN.map((item) => {
          const actif = !item.bientot && estActif(item);
          return (
            <ListItemButton
              key={item.label}
              {...(item.bientot
                ? { disabled: true }
                : { component: Link, href: item.href, onClick: onNavigate })}
              selected={actif}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: "rgba(255, 255, 255, 0.85)",
                "&.Mui-selected": {
                  bgcolor: "rgba(245, 184, 0, 0.15)",
                  color: BFT_COLORS.gold,
                },
                "&.Mui-selected:hover": { bgcolor: "rgba(245, 184, 0, 0.22)" },
                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.08)" },
                "&.Mui-disabled": { opacity: 0.55 },
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icone}</ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontWeight: 600, fontSize: "0.95rem" } } }}
              />
              {item.bientot && (
                <Chip
                  label="Bientôt"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    color: "rgba(255, 255, 255, 0.8)",
                    bgcolor: "rgba(255, 255, 255, 0.1)",
                  }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)" }} />

      {/* Session */}
      <Box sx={{ p: 2 }}>
        <Typography
          noWrap
          title={user?.email}
          sx={{ fontSize: "0.85rem", color: "rgba(255, 255, 255, 0.7)", mb: 1.5 }}
        >
          {user?.email}
        </Typography>

        <Stack spacing={1}>
          <Button
            component={Link}
            href={ROUTES.accueil}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<OpenInNewIcon />}
            sx={{ color: "rgba(255, 255, 255, 0.8)", justifyContent: "flex-start" }}
          >
            Voir le site
          </Button>
          <Button
            onClick={seDeconnecter}
            disabled={deconnexion}
            variant="outlined"
            startIcon={<LogoutIcon />}
            sx={{
              color: BFT_COLORS.gold,
              borderColor: "rgba(245, 184, 0, 0.5)",
              "&:hover": { borderColor: BFT_COLORS.gold, bgcolor: "rgba(245, 184, 0, 0.1)" },
            }}
          >
            {deconnexion ? "Déconnexion…" : "Se déconnecter"}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

const papierMenuSx = {
  width: LARGEUR_MENU,
  boxSizing: "border-box",
  bgcolor: BFT_COLORS.navy,
  borderRight: "none",
};

export default function AdminShell({ children }) {
  const { general } = useSiteSettings();
  const [menuMobile, setMenuMobile] = useState(false);
  const fermerMenu = () => setMenuMobile(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: BFT_COLORS.light }}>
      {/* Menu latéral : tiroir sur mobile, fixe sur ordinateur */}
      <Box component="aside" sx={{ width: { md: LARGEUR_MENU }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={menuMobile}
          onClose={fermerMenu}
          ModalProps={{ keepMounted: true, disableScrollLock: true }}
          sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": papierMenuSx }}
        >
          <ContenuMenu onNavigate={fermerMenu} />
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": papierMenuSx }}
        >
          <ContenuMenu />
        </Drawer>
      </Box>

      {/* Contenu */}
      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          sx={{ display: { md: "none" }, bgcolor: BFT_COLORS.navy }}
        >
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setMenuMobile(true)}
              aria-label="Ouvrir le menu"
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography noWrap sx={{ fontWeight: 700 }}>
              Administration {general.nomEntreprise}
            </Typography>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
