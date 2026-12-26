// Image de partage par défaut (accueil, blog, mentions légales), à l'adresse /og-image.png,
// créée à la construction du site avec le même dessin que les autres : lib/image-partage.jsx.
import { imagePartage } from '../../lib/image-partage'

export const dynamic = 'force-static'

export function GET() {
  return imagePartage({
    titre: 'Consultant & Développeur VBA Excel Senior',
    sous: 'Outils métier sur mesure, automatisation, algorithmes de contrôle. En régie, en région PACA et à distance.',
    etiquette: 'Missions longues en régie',
  })
}
