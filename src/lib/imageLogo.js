// Conversion d'une image choisie par l'administrateur en Data URL (Base64) légère,
// directement stockable dans le champ `logoUrl` de Firestore (pas besoin de Firebase Storage).
// Tout se passe dans le navigateur : <canvas> HTML5 pour le redimensionnement.

export const LOGO_DIMENSION_MAX = 250; // côté maximal en pixels
export const LOGO_TAILLE_MAX_CARACTERES = 300 * 1024; // longueur maximale de la Data URL (≈ 300 Ko)

const TAILLE_FICHIER_MAX = 10 * 1024 * 1024; // fichier d'origine : 10 Mo maximum avant réduction

const TYPES_PAR_EXTENSION = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
};
const TYPES_ACCEPTES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

/** Valeur de l'attribut `accept` du champ fichier. */
export const LOGO_ACCEPT = `${TYPES_ACCEPTES.join(",")},.png,.jpg,.jpeg,.webp,.svg`;

function typeDuFichier(fichier) {
  if (fichier.type) return TYPES_ACCEPTES.includes(fichier.type) ? fichier.type : null;
  // Certains navigateurs ne renseignent pas le type (ex. SVG sous Windows) : on regarde l'extension.
  const extension = fichier.name?.split(".").pop()?.toLowerCase();
  return TYPES_PAR_EXTENSION[extension] ?? null;
}

function lireEnDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(String(lecteur.result));
    lecteur.onerror = () => reject(new Error("Impossible de lire ce fichier."));
    lecteur.readAsDataURL(blob);
  });
}

function chargerImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Impossible de lire cette image (fichier abîmé ou format non reconnu)."));
    image.src = url;
  });
}

function dessiner(image, largeur, hauteur, fondBlanc) {
  const canvas = document.createElement("canvas");
  canvas.width = largeur;
  canvas.height = hauteur;
  const contexte = canvas.getContext("2d");
  if (!contexte) throw new Error("Ce navigateur ne permet pas de redimensionner l'image.");
  if (fondBlanc) {
    // Le JPEG n'a pas de transparence : on évite un fond noir.
    contexte.fillStyle = "#ffffff";
    contexte.fillRect(0, 0, largeur, hauteur);
  }
  contexte.imageSmoothingQuality = "high";
  contexte.drawImage(image, 0, 0, largeur, hauteur);
  return canvas;
}

// Formats essayés dans l'ordre jusqu'à passer sous la limite de poids.
function formatsEssayes(typeSource) {
  const png = { type: "image/png" };
  const webp = (qualite) => ({ type: "image/webp", qualite });
  const jpeg = (qualite) => ({ type: "image/jpeg", qualite, fondBlanc: true });
  return typeSource === "image/jpeg"
    ? [jpeg(0.9), jpeg(0.75), png, webp(0.8)]
    : [png, webp(0.85), webp(0.7), jpeg(0.8)];
}

const enKo = (dataUrl) => Math.max(1, Math.round(dataUrl.length / 1024));

// Dernier recours pour un SVG que le navigateur ne sait pas dessiner dans un canvas.
async function conserverSvgTelQuel(blob) {
  const dataUrl = await lireEnDataUrl(blob);
  if (dataUrl.length > LOGO_TAILLE_MAX_CARACTERES) {
    throw new Error("Ce SVG est trop lourd (300 Ko maximum). Choisissez une version plus simple.");
  }
  return { dataUrl, tailleKo: enKo(dataUrl), largeur: null, hauteur: null };
}

/**
 * Convertit une image (PNG, JPG, WEBP ou SVG) en Data URL :
 * redimensionnée à 250 × 250 px maximum (proportions conservées) et sous 300 Ko.
 *
 * @param {File} fichier
 * @returns {Promise<{ dataUrl: string, tailleKo: number, largeur: number|null, hauteur: number|null }>}
 * @throws {Error} message en français, affichable tel quel à l'administrateur
 */
export async function convertirImageEnDataUrl(fichier) {
  const type = typeDuFichier(fichier);
  if (!type) {
    throw new Error("Format non pris en charge. Choisissez une image PNG, JPG, WEBP ou SVG.");
  }
  if (fichier.size > TAILLE_FICHIER_MAX) {
    throw new Error("Ce fichier est trop volumineux (10 Mo maximum).");
  }

  // Un type absent empêcherait le navigateur d'afficher un SVG : on le fixe explicitement.
  const blob = fichier.type === type ? fichier : new Blob([fichier], { type });
  const estSvg = type === "image/svg+xml";

  const urlObjet = URL.createObjectURL(blob);
  let image;
  try {
    image = await chargerImage(urlObjet);
  } finally {
    URL.revokeObjectURL(urlObjet);
  }

  const largeurSource = image.naturalWidth;
  const hauteurSource = image.naturalHeight;

  if (!largeurSource || !hauteurSource) {
    // SVG sans dimensions propres (certains navigateurs ne peuvent pas le dessiner).
    if (estSvg) return conserverSvgTelQuel(blob);
    throw new Error("Impossible de lire cette image (dimensions introuvables).");
  }

  try {
    for (const dimensionMax of [LOGO_DIMENSION_MAX, 160, 100]) {
      const echelle = dimensionMax / Math.max(largeurSource, hauteurSource);
      // Une image raster n'est jamais agrandie ; un SVG (vectoriel) peut l'être sans perte.
      const facteur = estSvg ? echelle : Math.min(1, echelle);
      const largeur = Math.max(1, Math.round(largeurSource * facteur));
      const hauteur = Math.max(1, Math.round(hauteurSource * facteur));

      for (const format of formatsEssayes(type)) {
        const canvas = dessiner(image, largeur, hauteur, format.fondBlanc);
        const dataUrl = canvas.toDataURL(format.type, format.qualite);
        // Un navigateur qui ne gère pas ce format renvoie du PNG : on passe au suivant.
        if (!dataUrl.startsWith(`data:${format.type}`)) continue;
        if (dataUrl.length <= LOGO_TAILLE_MAX_CARACTERES) {
          return { dataUrl, tailleKo: enKo(dataUrl), largeur, hauteur };
        }
      }
    }
  } catch (erreur) {
    if (estSvg) return conserverSvgTelQuel(blob);
    throw erreur;
  }

  throw new Error(
    "Impossible de réduire cette image sous 300 Ko. Choisissez une image plus simple ou plus petite."
  );
}
