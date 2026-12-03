import AdminDashboard from "@/components/admin/AdminDashboard";

// /admin est protégé par AdminGuard (client) : tant que l'utilisateur n'est pas connecté,
// ce segment n'est volontairement pas rendu. Next.js ne peut donc pas le valider pour la
// navigation instantanée, et cette validation n'a aucun intérêt ici (zone privée, noindex).
// `instant` exige un Server Component : le contenu client est dans AdminDashboard.

export default function AdminPage() {
  return <AdminDashboard />;
}
