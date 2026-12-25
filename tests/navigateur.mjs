// Outils communs aux tests qui ouvrent le site dans un vrai navigateur.
// Le site doit être construit avant (npm run build). Rien ne part vers Formspree : les tests répondent à sa place.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import net from 'node:net'
import { chromium } from 'playwright-core'

export const FORMSPREE = 'https://formspree.io/**'

function portLibre() {
  return new Promise((ok, non) => {
    const s = net.createServer().once('error', non)
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)) })
  })
}

// Démarre le site construit et un navigateur. CHROME donne le chemin d'un navigateur ; sinon, Google Chrome (GitHub l'a déjà).
export async function demarrer() {
  if (!existsSync('.next/BUILD_ID')) throw new Error('Le site n\'est pas construit : lance d\'abord « npm run build ».')
  const port = await portLibre()
  const adresse = `http://127.0.0.1:${port}`
  const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore' })
  for (let i = 0; ; i++) {
    if (await fetch(adresse).then(r => r.ok, () => false)) break
    if (i > 100 || site.exitCode !== null) { site.kill(); throw new Error('Le site ne démarre pas (next start).') }
    await new Promise(ok => setTimeout(ok, 100))
  }
  const navigateur = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' })
  return { adresse, navigateur, arreter: async () => { await navigateur.close(); site.kill() } }
}
