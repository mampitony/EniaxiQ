import AdminGuard from "@/components/admin/AdminGuard";

// Zone privée : jamais indexée par les moteurs de recherche.
export const metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

// Protège /admin et toutes les routes /admin/* :
// chargement → formulaire de connexion → interface d'administration.
export default function AdminLayout({ children }) {
  return <AdminGuard>{children}</AdminGuard>;
}
