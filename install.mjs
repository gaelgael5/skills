#!/usr/bin/env node
// Écrit par le portail dans le dépôt de skills (SG-4) : installe ces skills pour un agent.
//   node install.mjs [--agent claude-code]... [--profil <nom>] [--culture fr-FR]
// Sort toujours sans erreur : un démarrage de session ne doit jamais en dépendre.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DEPOT = path.dirname(fileURLToPath(import.meta.url))
const ETAT = path.join(os.homedir(), '.skills-depot.json')
const NOTE = path.join(os.homedir(), '.claude', 'CLAUDE.md')
const [DEBUT, FIN] = ['<!-- skills-depot -->', '<!-- /skills-depot -->']
// Ces valeurs deviennent des arguments de commande ou des chemins.
const SOURCE = /^[A-Za-z0-9][\w.-]*\/[A-Za-z0-9][\w.-]*$/
const NOM = /^[A-Za-z0-9][\w.:-]*$/
const COMMIT = /^[0-9a-f]{40}$/

function options(argv) {
  const o = { agents: [], profil: null, culture: 'fr-FR' }
  for (let i = 0; i < argv.length; i += 2) {
    const [cle, valeur] = [argv[i], argv[i + 1]]
    if (!valeur || !NOM.test(valeur)) throw new Error(`valeur attendue après ${cle}`)
    if (cle === '--agent') o.agents.push(valeur)
    else if (cle === '--profil') o.profil = valeur
    else if (cle === '--culture') o.culture = valeur
    else throw new Error(`option inconnue : ${cle}`)
  }
  if (!o.agents.length) o.agents.push('claude-code')
  return o
}

const lire = (fichier, defaut) => {
  try {
    return JSON.parse(fs.readFileSync(fichier, 'utf8'))
  } catch (e) {
    if (e.code === 'ENOENT' && defaut !== undefined) return defaut
    throw e
  }
}

const cli = (args, cwd) =>
  execFileSync('npx', ['--yes', 'skills', ...args], {
    cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 300000,
  })

// Skills maison : une par nom, dans la culture demandée si elle existe.
function maison(culture, garder) {
  const racine = path.join(DEPOT, 'skills')
  const choix = new Map()
  if (!fs.existsSync(racine)) return choix
  for (const c of fs.readdirSync(racine).sort()) {
    for (const slug of fs.readdirSync(path.join(racine, c)).sort()) {
      if (!garder(`skills/${c}/${slug}/SKILL.md`) || !NOM.test(slug)) continue
      if (!choix.has(slug) || c === culture) choix.set(slug, path.join(racine, c, slug))
    }
  }
  return choix
}

function selection({ profil, culture }) {
  const externes = lire(path.join(DEPOT, 'externes.json')).skills
  if (!profil) return { locales: maison(culture, () => true), externes }
  const { profils, partagees } = lire(path.join(DEPOT, 'profils.json'))
  const p = profils[profil]
  if (!p) throw new Error(`profil inconnu : ${profil} (${Object.keys(profils).join(', ')})`)
  const chemins = new Set([...p.maison, ...partagees])
  return {
    locales: maison(culture, (c) => chemins.has(c)),
    externes: externes.filter((e) => p.externes.includes(e.id)),
  }
}

// Même calcul que le portail : c'est le contenu que l'utilisateur a validé.
function empreinte(dossier) {
  const lignes = []
  const parcourir = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const chemin = path.join(d, f.name)
      if (f.isSymbolicLink()) throw new Error('lien symbolique refusé')
      if (f.isDirectory()) parcourir(chemin)
      else {
        const rel = path.relative(dossier, chemin).split(path.sep).join('/')
        const hash = createHash('sha256').update(fs.readFileSync(chemin)).digest('hex')
        lignes.push(`${rel}\0sha256:${hash}`)
      }
    }
  }
  parcourir(dossier)
  return 'sha256:' + createHash('sha256').update(lignes.sort().join('\n')).digest('hex')
}

// Installe dans un dossier jetable et ne rend le contenu que s'il est celui validé.
function recuperer(e, tmp) {
  if (!SOURCE.test(e.source) || !NOM.test(e.skill) || !COMMIT.test(e.commit)) {
    throw new Error('entrée de liste invalide')
  }
  const staging = fs.mkdtempSync(path.join(tmp, 'ext-'))
  cli(['add', `${e.source}#${e.commit}`, '-s', e.skill, '-a', 'claude-code', '--copy', '-y'], staging)
  const racine = path.join(staging, '.claude', 'skills')
  const [nom] = fs.readdirSync(racine)
  const dossier = path.join(racine, nom)
  if (empreinte(dossier) !== e.empreinte) {
    throw Object.assign(new Error('contenu différent de la version validée'), { refus: true })
  }
  return { nom, dossier }
}

function presentes() {
  const noms = new Set()
  for (const portee of [['-g'], []]) {
    for (const s of JSON.parse(cli(['list', ...portee, '--json']))) noms.add(s.name)
  }
  return noms
}

function noter(echecs, agents) {
  if (!agents.includes('claude-code')) return
  let texte = fs.existsSync(NOTE) ? fs.readFileSync(NOTE, 'utf8') : ''
  texte = texte.replace(new RegExp(`${DEBUT}[\\s\\S]*?${FIN}\\n?`), '')
  if (echecs.length) {
    fs.mkdirSync(path.dirname(NOTE), { recursive: true })
    texte += `${DEBUT}\nSkills non chargées dans cette session, à signaler à l'utilisateur :\n` +
      echecs.map((m) => `- ${m}\n`).join('') + `${FIN}\n`
  } else if (!fs.existsSync(NOTE)) return
  fs.writeFileSync(NOTE, texte)
}

function installer(o) {
  const { locales, externes } = selection(o)
  const agents = o.agents.flatMap((a) => ['-a', a])
  const posees = new Set(lire(ETAT, []))
  // Une skill déjà là et que ce script n'a pas posée (workspace du portail, projet) est
  // laissée telle quelle : ni remplacée, ni chargée deux fois.
  const autres = new Set([...presentes()].filter((n) => !posees.has(n)))
  const voulues = new Set()
  const echecs = []
  const ajouter = (nom, dossier) => {
    if (voulues.has(nom)) return echecs.push(`${nom} : nom déjà pris par une autre skill`)
    voulues.add(nom)
    if (autres.has(nom)) return console.log(`déjà présente, laissée en place : ${nom}`)
    cli(['add', dossier, '-g', ...agents, '--copy', '-y'])
    posees.add(nom)
    console.log(`installée : ${nom}`)
  }
  for (const [nom, dossier] of locales) {
    try { ajouter(nom, dossier) } catch (e) { echecs.push(`${nom} : ${e.message.split('\n')[0]}`) }
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-depot-'))
  for (const e of externes) {
    try {
      const { nom, dossier } = recuperer(e, tmp)
      ajouter(nom, dossier)
    } catch (err) {
      echecs.push(`${e.id} : ${err.message.split('\n')[0]}`)
      // Source injoignable : la version vérifiée déjà posée reste. Contenu refusé : non.
      if (!err.refus) voulues.add(e.skill)
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true })
  // Dépubliée, révoquée ou hors profil : on retire ce que ce script avait posé.
  for (const nom of [...posees].filter((n) => !voulues.has(n))) {
    try {
      cli(['remove', nom, '-g', ...agents, '-y'])
      posees.delete(nom)
      console.log(`retirée : ${nom}`)
    } catch (e) { echecs.push(`${nom} : retrait impossible`) }
  }
  fs.writeFileSync(ETAT, JSON.stringify([...posees].sort()))
  return echecs
}

let agents = ['claude-code']
let echecs
try {
  const o = options(process.argv.slice(2))
  agents = o.agents
  echecs = installer(o)
} catch (e) {
  echecs = [`aucune skill chargée : ${e.message.split('\n')[0]}`]
}
for (const m of echecs) console.error(`ÉCHEC ${m}`)
noter(echecs, agents)
