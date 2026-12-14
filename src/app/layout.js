import "./globals.css";
import ThemeRegistry from "@/themes/ThemeRegistry";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";

export const metadata = {
  title: {
    default: "Brothers of Future Tech (BFT) | Services IT, Microsoft 365 & Cybersécurité",
    template: "%s | Brothers of Future Tech (BFT)",
  },
  description:
    "Brothers of Future Tech accompagne les entreprises dans la gestion, l’évolution et la sécurisation de leur environnement informatique.",
  icons: { icon: "/icon.png" },
};

// Layout racine : uniquement <html>, thème et session.
// Navbar / Footer sont dans app/(site)/layout.js (site public),
// ce qui laisse /admin libre d'avoir sa propre interface.
export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <ThemeRegistry>
          <AuthProvider>
            <LanguageProvider>{children}</LanguageProvider>
          </AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
