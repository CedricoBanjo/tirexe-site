// Les thèmes du blog : chaque article et chaque futur sujet du robot tombe dans un thème par les mots de son adresse.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { getAllArticles } from '../lib/blog.js'
import { SERVICES } from '../lib/services.js'
import { THEMES, themeDeLAdresse, themeDeLArticle, articlesParTheme } from '../lib/themes.js'

const { PROCHAINS_SUJETS, slugify } = createRequire(import.meta.url)('../scripts/generate-article.js')

test('chaque article du blog apparaît dans un thème, une seule fois', () => {
  const ranges = articlesParTheme().flatMap(t => t.articles.map(a => a.slug))
  assert.deepEqual(ranges.toSorted(), getAllArticles().map(a => a.slug).toSorted())
})

test('chaque sujet du robot a un thème reconnu dans son adresse', () => {
  assert.deepEqual(PROCHAINS_SUJETS.map(([, , requete]) => requete).filter(r => !themeDeLAdresse(slugify(r))), [])
})

test('une adresse sans mot connu reçoit quand même un thème', () => {
  assert.ok(themeDeLArticle({ slug: 'sujet-inattendu', service: 'controle-donnees-excel-vba' }))
  assert.ok(themeDeLArticle({ slug: 'sujet-inattendu' }))
})

test('chaque thème renvoie vers des services qui existent', () => {
  const connus = new Set(SERVICES.map(s => s.slug))
  assert.deepEqual(THEMES.flatMap(t => t.services).filter(s => !connus.has(s)), [])
})
