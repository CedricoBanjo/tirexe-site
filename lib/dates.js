// Date lisible en français : « 16 novembre 2026 », « 1er décembre 2026 »
export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ')
}
