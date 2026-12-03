import { createTheme, responsiveFontSizes } from "@mui/material/styles";

export const BFT_COLORS = {
  navy: "#030e29", // Bleu nuit profond : header, hero, footer
  blue: "#1d63dc", // Bleu électrique : éléments interactifs
  gold: "#f5b800", // Jaune / or : CTA et mots-clés
  light: "#f8fafc", // Fond des sections de lecture
};

// Effet glassmorphism léger pour les sections sombres.
// Usage : <Box sx={glassSx}> ... </Box>
export const glassSx = {
  background: "rgba(255, 255, 255, 0.06)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  border: "1px solid rgba(255, 255, 255, 0.12)",
  borderRadius: 4,
};

// Ombre douce pour les cartes des sections claires.
export const softShadow = "0 4px 24px rgba(3, 14, 41, 0.08)";

export function createBftTheme(fontFamily = "Roboto, Helvetica, Arial, sans-serif") {
  const theme = createTheme({
    palette: {
      mode: "light",
      primary: {
        main: BFT_COLORS.blue,
        light: "#4f86e6",
        dark: "#1650b3",
        contrastText: "#ffffff",
      },
      secondary: {
        main: BFT_COLORS.gold,
        light: "#ffd04d",
        dark: "#c99500",
        contrastText: BFT_COLORS.navy,
      },
      background: {
        default: BFT_COLORS.light,
        paper: "#ffffff",
      },
      text: {
        primary: "#0f172a",
        secondary: "#475569",
      },
      // Couleurs de marque accessibles via theme.palette.bft
      bft: BFT_COLORS,
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily,
      h1: { fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.02em" },
      h2: { fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em" },
      h3: { fontWeight: 700, lineHeight: 1.25 },
      h4: { fontWeight: 700, lineHeight: 1.3 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10, padding: "10px 22px" },
          sizeLarge: { padding: "12px 28px", fontSize: "1rem" },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: 16, boxShadow: softShadow },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { borderRadius: 10 } },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: "none" } },
      },
    },
  });

  return responsiveFontSizes(theme);
}

const theme = createBftTheme();

export default theme;
