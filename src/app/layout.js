import "./globals.css";
import ThemeRegistry from "@/themes/ThemeRegistry";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: {
    default: "EniaxiQ | Services IT, Microsoft 365 & Cybersécurité",
    template: "%s | EniaxiQ",
  },
  description:
    "EniaxiQ accompagne les entreprises dans la gestion, l’évolution et la sécurisation de leur environnement informatique.",
};

// Layout racine : uniquement <html>, thème et session.
// Navbar / Footer sont dans app/(site)/layout.js (site public),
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
