import { ref } from 'vue'

/* Le store de l'administration (admin/store.js) est un simple objet à
 * abonnés : Vue ne voit pas quand l'espace ou le compte change. Son reflet,
 * lui, se relit tout seul : chaque lecture faite dans un composant (gabarit,
 * computed, watch) dépend d'un compteur que le store fait avancer à chaque
 * changement qu'il annonce. Aucun composant n'a donc à s'abonner lui-même, ni
 * à penser à rebrancher une valeur. Les méthodes (setCity, subscribe) passent
 * telles quelles. */
export function refleterStore(store) {
  const changements = ref(0)
  const desabonner = store.subscribe(() => { changements.value++ })
  const reflet = new Proxy(store, {
    get(cible, cle) {
      // Lu pour la dépendance : la valeur suit le store, pas le compteur
      void changements.value
      const valeur = Reflect.get(cible, cle)
      return typeof valeur === 'function' ? valeur.bind(cible) : valeur
    },
  })
  return { reflet, arreter: desabonner }
}
