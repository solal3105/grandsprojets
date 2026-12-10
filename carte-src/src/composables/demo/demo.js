/* L'écran de génération, de la commune tapée à la carte publiée : il écoute
 * le récit du serveur (lib/demo/flux.js) et le rend en trois zones. En haut
 * le bandeau (les cinq étapes, l'action en cours, la commune), au centre la
 * scène (lib/demo/scene.js), en bas l'établi (le plateau, la main de cartes,
 * les compteurs). Chaque événement du serveur a ici son geste, et un seul. */
import { reactive, ref, shallowRef } from 'vue'
import { couleurSure } from '@catalogue'
import { lireContour, situerMairie } from '@/lib/demo/communes.js'
import { creerGeneration } from '@/lib/demo/flux.js'
import { AVANCEMENT, ETAPE_DE, ORIGINE_ILLUSTRATION } from '@/lib/demo/recit.js'
import { CLE_STAND, KIOSQUE } from '@/lib/demo/stand.js'
import { cleDe, useMain } from './main.js'
import { usePlateau } from './plateau.js'
import { planDuRejeu } from '@/lib/demo/rejeu.js'
import { pluriel } from '@admin/nombres.js'
import { deLaCommune } from '@admin/texte.js'

// La nature d'une source lue, pour la couleur de son arc
const NATURE = { page: 'mairie', logo: 'mairie', pdf: 'document', article: 'presse', annonce: 'presse', boamp: 'marche' }
const ICONE = { page: 'mairie', pdf: 'document', article: 'presse', annonce: 'presse', boamp: 'marche' }

export function useDemo({ mesure }) {
  const ecran = ref('accueil') // accueil | generation | fin
  const scene = shallowRef(null)
  const plateau = usePlateau()
  const main = useMain()

  const etat = reactive({
    commune: null,
    // Le point où la plongée se pose, lu dans l'annuaire juste après le choix de la commune
    mairie: null,
    etape: -1,
    avancement: 0,
    libelle: '',
    detail: '',
    etapeFaite: false,
    logo: '',
    couleur: '',
    avertissement: '',
    // Le projet que montre la caméra : pendant la visite (la machine travaille encore), puis au survol final
    visite: null,
    survol: null,
    rejeu: false,
    compteurs: { sources: 0, reperes: 0, places: 0, illustres: 0 },
    // L'issue : { carte: true, ... } pour une carte publiée, { motif, message } sinon
    fin: null,
  })

  let debut = 0
  let lancements = 0
  let phares = []
  let articles = 0
  let rejeuEnAttente = null
  // Les gestes programmés de la fin : le rejeu d'une carte déjà prête, la remontée après la visite
  const minuteurs = []
  let finDuRejeu = null

  const generation = creerGeneration({
    cleStand: CLE_STAND,
    surMessage: recevoir,
    surFin: terminer,
    surEchec: (motif, message, { phase, reprises }) => {
      mesure('demo_generation_failed', {
        municipality: etat.commune?.nom || null,
        municipality_insee: etat.commune?.code || null,
        phase: phase || null,
        reason: motif,
        resume_attempts: reprises,
      })
      scene.value?.arreterVisite()
      scene.value?.sonar(false)
      scene.value?.finirAttente()
      etat.visite = null
      etat.etape = 99
      etat.avancement = 100
      etat.fin = { motif, message }
      ecran.value = 'fin'
    },
    surReprise: (n, max) => plateau.activite('reprise', 'Reconnexion…', `reprise automatique (${n}/${max})`),
    surAttente: () => plateau.activite('reprise', 'La génération continue', 'reprise là où elle en est'),
  })

  /* ─── Le récit du serveur ─── */

  function avancer(id, faite) {
    const etape = ETAPE_DE[id]
    if (etape != null && etape > etat.etape) etat.etape = etape
    const pct = AVANCEMENT[id]
    if (pct) etat.avancement = Math.max(etat.avancement, faite ? pct : pct - 5)
  }

  function recevoir(msg) {
    const s = scene.value
    switch (msg.type) {
      case 'step': {
        avancer(msg.id, msg.status !== 'start')
        etat.libelle = msg.label || etat.libelle
        etat.detail = msg.detail || ''
        etat.etapeFaite = msg.status !== 'start'
        if (msg.status !== 'start') break
        // Une nouvelle étape : ce qui attendait au plateau parle d'un temps révolu
        plateau.oublierAttente()
        if (msg.id === 'mairie') s?.sonar(true)
        // Les projets vont se poser : fin de l'attente, la caméra remonte au-dessus de la commune
        if (msg.id === 'geo') { s?.sonar(false); s?.finirAttente() }
        if (msg.id === 'media') {
          // La localisation est finie : ce qui reste dans la main n'a pas d'emplacement fiable
          main.jeterLeReste()
          // La machine cherche les illustrations puis rédige : la caméra visite les projets
          s?.visiter({ surProjet: (p) => { etat.visite = p } })
        }
        break
      }
      case 'finding': return trouver(msg)
      case 'ai-item':
        if (msg.phase === 'ai1') {
          main.ajouter(msg.title, msg.domain)
          etat.compteurs.reperes++
          if (msg.quote) plateau.preuve(msg.quote, msg.domain)
          else plateau.activite('analyse', msg.title, 'projet repéré')
        } else {
          plateau.activite('verification', msg.title, 'projet retenu')
        }
        break
      case 'projects': {
        const titres = (msg.items || []).map((p) => p.title)
        main.garderSeulement(titres)
        etat.compteurs.reperes = titres.length
        plateau.activite('verification', pluriel(titres.length, 'projet vérifié', 'projets vérifiés'), 'doublons fondus, contrôle des sources passé')
        break
      }
      case 'geo-item': return localiser(msg)
      case 'media-item': {
        const origine = msg.source === 'aerien' ? 'aerien' : 'photo'
        plateau.activite('photo', msg.title, ORIGINE_ILLUSTRATION[origine])
        etat.compteurs.illustres++
        if (Number.isFinite(msg.lat) && msg.coverSrc) s?.poserPhoto(msg.lat, msg.lng, msg.coverSrc)
        break
      }
      case 'cover-item': plateau.activite('photo', msg.title, 'illustration installée'); break
      case 'article-item':
        articles++
        plateau.activite('redaction', msg.title, `article ${articles} sur ${etat.compteurs.places || '?'} rédigé`)
        break
      case 'create-item': plateau.activite('espace', msg.label); break
      case 'notice': etat.avertissement = msg.message || ''; break
      case 'replay': rejeuEnAttente = msg; break
    }
  }

  function trouver(f) {
    const s = scene.value
    s?.source(NATURE[f.kind])
    if (f.kind === 'logo') {
      const couleur = couleurSure(f.color)
      if (couleur) { etat.couleur = couleur; s?.changerAccent(couleur) }
      if (f.iconUrl) etat.logo = f.iconUrl
      plateau.activite('mairie', f.title, couleur ? 'identité et couleurs de la commune' : 'site officiel', f.iconUrl)
      return
    }
    etat.compteurs.sources++
    const texte = (f.kind === 'article' || f.kind === 'annonce') ? (f.text || f.title) : f.title
    const meta = f.kind === 'pdf' ? 'document officiel' : [f.domain, f.date].filter(Boolean).join(' · ')
    plateau.activite(ICONE[f.kind] || 'document', texte, meta)
  }

  function localiser(g) {
    const s = scene.value
    etat.compteurs.places++
    plateau.activite('localisation', g.title, g.label || g.method)
    envolerVers(g.title, g)
    if (!s || !Number.isFinite(g.lat)) return
    s.poserProjet({ lat: g.lat, lng: g.lng, geometry: g.geometry, title: g.title })
    phares.push({ lat: g.lat, lng: g.lng, title: g.title, geometry: g.geometry, surface: g.geometry ? 2 : 1 })
    // Un arc par source qui atteste le projet : ils convergent sur sa punaise
    ;(g.sources || []).forEach((nature, i) => setTimeout(() => scene.value?.source(nature, { lat: g.lat, lng: g.lng }), i * 220))
  }

  // La carte du projet quitte la main et vole jusqu'à son emplacement
  function envolerVers(titre, point) {
    const el = document.querySelector(`[data-carte="${CSS.escape(cleDe(titre))}"]`)
    const de = el?.getBoundingClientRect()
    const vers = scene.value?.positionEcran(point)
    main.envoler(titre, de?.width ? de : null, vers)
  }

  /* ─── Lancer ─── */

  /* La commune vient d'être choisie : l'annuaire de la mairie est interrogé
   * tout de suite, pendant que le nom tapé part en poussière */
  const retenir = (commune) => { situerMairie(commune) }

  /* La caméra plonge quand la scène et la mairie sont là toutes les deux,
   * dans l'ordre où elles arrivent. Une carte déjà prête qui se rejoue a pris
   * la caméra entre-temps : elle la garde. */
  function plonger() {
    if (!etat.mairie || etat.rejeu) return
    scene.value?.plonger({ ...etat.mairie, population: etat.commune?.population || 0 })
  }

  function lancer(commune, { regen = false } = {}) {
    annulerRejeu()
    generation.arreter()
    plateau.vider()
    main.vider()
    scene.value?.vider()
    Object.assign(etat, {
      commune, mairie: null, etape: -1, avancement: 2, libelle: 'Préparation…', detail: '', etapeFaite: false,
      logo: '', couleur: '', avertissement: '', visite: null, survol: null, rejeu: false, fin: null,
      compteurs: { sources: 0, reperes: 0, places: 0, illustres: 0 },
    })
    debut = Date.now()
    phares = []
    articles = 0
    rejeuEnAttente = null
    mesure('demo_generation_started', {
      municipality: commune.nom,
      municipality_insee: commune.code,
      population: commune.population || null,
      regen,
    })
    plateau.annoncer('espace', `Recensement ${deLaCommune(commune.nom).join('')} en cours…`)
    ecran.value = 'generation'
    const n = ++lancements
    situerMairie(commune).then((mairie) => {
      if (n !== lancements) return
      etat.mairie = mairie
      plonger()
    })
    lireContour(commune.code).then((g) => g && n === lancements && scene.value?.dessinerContour(g))
    generation.lancer(commune, { regen })
  }

  /* ─── La fin ─── */

  function terminer(fin) {
    const secondes = Math.round((Date.now() - debut) / 1000)
    mesure('demo_generation_completed', {
      municipality: fin.communeNom || etat.commune?.nom || null,
      municipality_insee: fin.communeInsee || etat.commune?.code || null,
      projects_count: fin.projectsCount ?? null,
      duration_seconds: secondes,
      existing: Boolean(fin.existing),
      replayed: Boolean(fin.existing && rejeuEnAttente?.items?.length),
    })
    window.OPAnalytics?.setCity?.(fin.ville)
    etat.fin = { carte: true, ...fin, secondes }
    // L'image de la carte que montrera le message se prépare pendant la lecture de l'écran de fin
    if (fin.ville) fetch(`/api/demo-apercu/${encodeURIComponent(fin.ville)}.jpg`).catch(() => {})
    const montrerFin = () => {
      etat.survol = null
      etat.etape = 99
      etat.avancement = 100
      ecran.value = 'fin'
    }
    const s = scene.value
    const rejeu = fin.existing ? rejeuEnAttente : null
    rejeuEnAttente = null
    if (rejeu?.items?.length) { rejouer(rejeu, fin.communeNom || etat.commune?.nom || '', montrerFin); return }
    etat.etape = 99
    etat.avancement = 100
    // La visite a déjà montré les projets dans la rue : la caméra remonte, puis la fin
    const visite = s?.etapesVues >= 2
    s?.arreterVisite()
    etat.visite = null
    const plusParlants = phares.slice().sort((a, b) => b.surface - a.surface).slice(0, 3)
    if (s && plusParlants.length && !fin.existing && !visite) {
      s.survol(plusParlants, { surProjet: (p) => { etat.survol = p }, surFin: montrerFin })
    } else if (s && visite) {
      s.ensemble()
      minuteurs.push(setTimeout(montrerFin, 2400))
    } else {
      s?.ensemble()
      montrerFin()
    }
  }

  /* ─── Le rejeu d'une carte déjà prête ───
   * Une commune déjà générée se reconstruit sous les yeux du visiteur avec
   * les gestes de la génération. Seul ce qui est vrai est rejoué : les fiches
   * publiées, leur emplacement, leur image, le logo et la couleur. */
  function rejouer(rejeu, nom, suite) {
    const plan = planDuRejeu(rejeu.items, { avecScene: Boolean(scene.value) })
    if (!plan) { suite(); return }
    const s = scene.value
    // La carte existe déjà : pas d'attente, la lumière revient à celle du thème
    s?.finirAttente({ camera: false })
    finDuRejeu = suite
    etat.rejeu = true
    etat.etape = 0
    etat.avancement = 4
    const couleur = couleurSure(rejeu.color)
    if (couleur) { etat.couleur = couleur; s?.changerAccent(couleur) }
    if (rejeu.logo) etat.logo = rejeu.logo
    const n = plan.items.length
    etat.libelle = 'Carte déjà prête'
    etat.detail = `${pluriel(n, 'projet', 'projets')} à replacer sur la carte`
    plateau.activite('mairie', `La carte ${deLaCommune(nom).join('')} existe déjà`, 'reconstruction sous vos yeux', rejeu.logo)
    const a = (ms, fn) => minuteurs.push(setTimeout(fn, Math.max(0, Math.round(ms))))

    a(plan.cadrage, () => s?.cadrer(plan.items, plan.dureeCadrage))
    a(plan.intro, () => { etat.etape = 2; etat.avancement = 20; etat.libelle = 'Localisation des projets'; etat.detail = `0 sur ${n}` })
    plan.items.forEach((p, i) => {
      a(plan.chute(i), () => main.poser(p.title))
      a(plan.chute(i) + plan.sejour, () => {
        etat.avancement = 20 + Math.round(((i + 1) / n) * 65)
        etat.detail = `${i + 1} sur ${n}`
        etat.compteurs.places = i + 1
        plateau.activite('localisation', p.title, 'projet replacé sur la carte')
        envolerVers(p.title, p)
        s?.poserProjet({ lat: p.lat, lng: p.lng, geometry: p.geometry, title: p.title, recadrer: false, etiquetteMs: plan.dense ? 2200 : 4000 })
      })
      if (p.cover) a(plan.chute(i) + plan.sejour + 700, () => { etat.compteurs.illustres++; s?.poserPhoto(p.lat, p.lng, p.cover, { reduite: plan.dense }) })
    })
    a(plan.finDefile, () => { etat.etape = 3; etat.libelle = 'Illustrations'; etat.detail = `${plan.items.filter((p) => p.cover).length} sur ${n}` })
    a(plan.debutSurvol, () => {
      etat.etape = 4
      etat.avancement = 92
      etat.libelle = `La carte ${deLaCommune(nom).join('')}`
      etat.detail = 'Survol des projets'
      if (s) s.survol(plan.phares, { surProjet: (p) => { etat.survol = p }, surFin: () => finirRejeu(false), ...plan.rythme })
      else finirRejeu(false)
    })
  }

  function annulerRejeu() {
    minuteurs.forEach(clearTimeout)
    minuteurs.length = 0
    finDuRejeu = null
    etat.rejeu = false
    scene.value?.arreterSurvol()
  }

  // Fin du rejeu, allé à son terme ou passé par le visiteur
  function finirRejeu(passe) {
    const suite = finDuRejeu
    if (!suite) return
    annulerRejeu()
    if (passe) { main.vider(); scene.value?.ensemble() }
    suite()
  }

  /* ─── Retour à l'accueil ─── */

  function remettre() {
    lancements++
    annulerRejeu()
    generation.arreter()
    plateau.vider()
    main.vider()
    phares = []
    Object.assign(etat, { commune: null, mairie: null, etape: -1, avancement: 0, logo: '', couleur: '', avertissement: '', visite: null, survol: null, fin: null })
    scene.value?.remettre()
    ecran.value = 'accueil'
  }

  return {
    ecran, etat, scene, plateau, main,
    retenir,
    lancer,
    plonger,
    remettre,
    passerRejeu: () => { etat.survol = null; finirRejeu(true) },
    kiosque: KIOSQUE,
  }
}
