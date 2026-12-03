import "./globals.css";
import ThemeRegistry from "@/themes/ThemeRegistry";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: {
    default: "BFT – Brothers of Future Tech | Services IT, Microsoft 365 & Cybersécurité",
    template: "%s | BFT",
  },
  description:
    "BFT accompagne les entreprises en services IT, administration Microsoft Cloud (365) et cybersécurité. Ensemble, construisons la technologie de demain.",
};

// Layout racine : uniquement <html>, thème et session.
// TopBar / Navbar / Footer sont dans app/(site)/layout.js (site public),
// ce qui laisse /admin libre d'avoir sa propre interface.
export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <ThemeRegistry>
          <AuthProvider>{children}</AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
