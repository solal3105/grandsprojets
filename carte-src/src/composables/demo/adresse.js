/* L'adresse demandée à la fin. Pour une carte publiée, elle est le PÉAGE :
 * l'accès et le QR code restent couverts tant qu'une adresse valide n'est
 * pas envoyée (proposée à côté d'un gros bouton, personne ne la donnait).
 * Sans carte à ouvrir, elle est demandée sans être exigée.
 *
 * Celui qui tient le stand a une porte de service : le code `vazy` tapé dans
 * le champ ouvre la carte sans rien enregistrer ni mesurer. Il n'est comparé
 * qu'en entier, pour qu'une vraie adresse contenant le mot parte bien.
 *
 * La page des cartes s'en sert aussi pour emporter une carte déjà construite :
 * elle donne son propre événement et ce qu'on dit d'un champ vide. */
import { reactive } from 'vue'

const PORTE_DE_SERVICE = 'vazy'
const ADRESSE = /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i

export function useAdresse({
  mesure,
  evenement = 'demo_lead_submitted',
  vide = 'Votre adresse e-mail est nécessaire pour ouvrir la carte.',
}) {
  const etat = reactive({ valeur: '', erreur: '', envoi: false, merci: '', ouverte: false })

  function remettre() {
    Object.assign(etat, { valeur: '', erreur: '', envoi: false, merci: '', ouverte: false })
  }

  /**
   * Envoie l'adresse ; rend `true` quand la suite peut se découvrir.
   * @param {object} fin - l'issue de la génération (ville, communeNom, projectsCount)
   */
  async function envoyer(fin, commune) {
    const adresse = etat.valeur.trim()
    if (adresse.toLowerCase() === PORTE_DE_SERVICE) {
      Object.assign(etat, { erreur: '', merci: '', ouverte: true })
      return true
    }
    if (!ADRESSE.test(adresse)) {
      etat.erreur = adresse ? 'Cette adresse ne semble pas valide. Vérifiez-la, puis réessayez.' : vide
      return false
    }
    etat.erreur = ''
    etat.envoi = true
    try {
      const r = await fetch('/api/demo-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adresse,
          ville: fin?.ville || '',
          communeNom: fin?.communeNom || commune?.nom || '',
          communeInsee: fin?.communeInsee || commune?.code || '',
          // Zéro projet documenté est une information pour la relance, pas une absence de mesure
          projectsCount: fin?.projectsCount ?? (fin?.motif === 'sans-projet' ? 0 : null),
          kiosk: mesure.kiosque,
        }),
      })
      const donnees = r.ok ? await r.json().catch(() => null) : null
      if (!donnees?.ok) throw new Error(String(r.status))
      // Le remerciement dit ce qui s'est réellement passé : jamais un lien promis qui ne part pas
      const envoye = donnees.mailed === true
      mesure(evenement, { municipality: fin?.communeNom || commune?.nom || null, mailed: envoye })
      Object.assign(etat, {
        envoi: false,
        ouverte: true,
        merci: envoye ? 'Merci, le lien part sur votre adresse.' : 'Merci, votre adresse est bien enregistrée.',
      })
      return true
    } catch {
      console.warn('[demo] enregistrement de l\'adresse impossible')
      Object.assign(etat, { envoi: false, erreur: 'Nous n’avons pas pu enregistrer votre adresse. Vérifiez votre connexion, puis réessayez.' })
      return false
    }
  }

  return { etat, envoyer, remettre }
}
