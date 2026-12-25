// La surveillance du site et les tickets d'alerte, avec un faux site et un faux GitHub.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { dernierArticle } from '../scripts/verifier-site.mjs'

// Lance une commande et rend son code et ce qu'elle a écrit
function lancer(commande, arguments_, env) {
  return new Promise(ok => {
    const enfant = spawn(commande, arguments_, { env: { ...process.env, ...env } })
    let texte = ''
    enfant.stdout.on('data', d => { texte += d }); enfant.stderr.on('data', d => { texte += d })
    enfant.on('exit', code => ok({ code, texte }))
  })
}

async function verifierArticle(repondre) {
  let appels = 0
  const serveur = http.createServer((_, sortie) => repondre(sortie, ++appels))
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok))
  const rapport = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'site-')), 'rapport.txt')
  const env = { SITE: `http://127.0.0.1:${serveur.address().port}`, PAUSE_MS: '5', RAPPORT: rapport, GITHUB_STEP_SUMMARY: '', NO_PROXY: '127.0.0.1' }
  const { code } = await lancer(process.execPath, ['scripts/verifier-site.mjs', '--article', 'nouveau'], env)
  serveur.close()
  return { code, appels, rapport: fs.existsSync(rapport) ? fs.readFileSync(rapport, 'utf8') : '' }
}

test('attend que l\'article publié soit en ligne', async () => {
  const r = await verifierArticle((sortie, n) => sortie.writeHead(n < 4 ? 404 : 200).end())
  assert.deepEqual(r, { code: 0, appels: 4, rapport: '' })
})

test('alerte si l\'article n\'arrive jamais en ligne', async () => {
  const r = await verifierArticle(sortie => sortie.writeHead(404).end())
  assert.equal(r.code, 1)
  assert.match(r.rapport, /n'apparaît pas sur le site .*réponse 404/)
})

test('ne crie pas à la panne quand Vercel bloque les robots', async () => {
  const r = await verifierArticle(sortie => sortie.writeHead(403, { 'x-vercel-mitigated': 'challenge' }).end())
  assert.deepEqual(r, { code: 0, appels: 1, rapport: '' })
})

test('remarque un robot du blog arrêté depuis plus de 10 jours', () => {
  const fichiers = ['2026-12-15-b.md', '2026-12-21-a.md', '.gitkeep']
  assert.ok(!dernierArticle(fichiers, new Date('2026-12-30T12:00:00Z')).problemes)
  assert.equal(dernierArticle(fichiers, new Date('2027-01-02T12:00:00Z')).problemes.length, 1)
})

// Faux « gh » : note ses appels et rend les tickets donnés
async function alerte(arguments_, tickets, dernierMessage = '') {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-'))
  fs.writeFileSync(path.join(dossier, 'tickets.json'), JSON.stringify(tickets))
  fs.writeFileSync(path.join(dossier, 'dernier'), dernierMessage)
  fs.writeFileSync(path.join(dossier, 'message.txt'), 'Un problème\n')
  fs.writeFileSync(path.join(dossier, 'gh'), `#!/usr/bin/env bash
case "$1 $2" in "issue list") cat "${dossier}/tickets.json";; "issue view") cat "${dossier}/dernier";; *) echo "$1 $2 $3" >> "${dossier}/appels";; esac
`, { mode: 0o755 })
  const { code, texte } = await lancer('bash', ['scripts/alerte.sh', ...arguments_.map(a => a === 'MESSAGE' ? path.join(dossier, 'message.txt') : a)], { PATH: `${dossier}:${process.env.PATH}`, GITHUB_REPOSITORY: 'Proprio/depot' })
  assert.equal(code, 0, texte)
  return fs.existsSync(path.join(dossier, 'appels')) ? fs.readFileSync(path.join(dossier, 'appels'), 'utf8').trim().split('\n') : []
}

test('un ticket par problème : ouvert une fois, complété si le message change, puis fermé', async () => {
  const ouvert = [{ number: 7, title: 'Panne' }], voisin = [{ number: 8, title: 'Panne du robot' }]
  assert.deepEqual(await alerte(['ouvrir', 'Panne', 'MESSAGE'], []), ['issue create --repo'])
  assert.deepEqual(await alerte(['ouvrir', 'Panne', 'MESSAGE'], voisin), ['issue create --repo'])
  assert.deepEqual(await alerte(['ouvrir', 'Panne', 'MESSAGE'], ouvert, 'Un problème\r\n'), [])
  assert.deepEqual(await alerte(['ouvrir', 'Panne', 'MESSAGE'], ouvert, 'Autre problème'), ['issue comment 7'])
  assert.deepEqual(await alerte(['fermer', 'Panne', 'Réglé'], ouvert), ['issue close 7'])
  assert.deepEqual(await alerte(['fermer', 'Panne', 'Réglé'], voisin), [])
})
