# Corrections appliquées (état du projet avant Module 1)

1. Doublons de routes supprimés (identiques à ceux de `src/app/(site)/`) :
   `src/app/page.js`, `src/app/services/page.js`, `src/app/avantages/page.js`, `src/app/contact/page.js`.
2. `src/app/page.module.css` supprimé (reste du modèle Next.js, non utilisé).
3. `ServicesPreview.js` : clés React uniques pour les lignes de l'aperçu (évite un avertissement
   si deux prestations ont le même texte) et prise en charge du schéma `categories/sous_titre`
   déjà géré par `ServiceDetail.js`.

Aucun autre fichier n'a été modifié : site public, authentification et /admin sont inchangés.
Non inclus dans l'archive (à conserver dans votre dossier) : package.json, jsconfig.json (alias `@/`), next.config.js, node_modules.
