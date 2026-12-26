import fs from 'fs'
import path from 'path'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

function parseFrontmatter(brut) {
  // fins de ligne Windows et marque invisible de début de fichier : un article retouché à la main se lit pareil
  const content = brut.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = content.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/m)
  if (!match) return { data: {}, body: content }
  
  const data = {}
  match[1].split('\n').forEach(line => {
    const [key, ...val] = line.split(': ')
    if (key && val.length) {
      data[key.trim()] = val.join(': ').trim().replace(/^"|"$/g, '')
    }
  })
  return { data, body: match[2] }
}

export function getAllArticles() {
  if (!fs.existsSync(BLOG_DIR)) return []
  
  return fs.readdirSync(BLOG_DIR)
    .filter(f => f.endsWith('.md'))
    .map(filename => {
      const content = fs.readFileSync(path.join(BLOG_DIR, filename), 'utf8')
      const { data, body } = parseFrontmatter(content)
      return { ...data, body, filename }
    })
    // un article sans titre, date ou adresse est laissé de côté : il ne bloque pas la mise en ligne du reste
    .filter(a => {
      const complet = a.title && a.slug && !Number.isNaN(Date.parse(a.date))
      if (!complet) console.warn(`Article ignoré, en-tête incomplet : content/blog/${a.filename}`)
      return complet
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function getArticleBySlug(slug) {
  if (!fs.existsSync(BLOG_DIR)) return null

  const files = fs.readdirSync(BLOG_DIR).filter(f => f.endsWith('.md'))

  for (const file of files) {
    const content = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
    const { data, body } = parseFrontmatter(content)
    if (data.slug === slug) return { ...data, body }
  }

  return null
}
