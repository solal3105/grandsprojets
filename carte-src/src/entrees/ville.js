import { createApp } from 'vue'
// Les icônes des catégories sont des données de l'espace, en Font Awesome
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'
import PageVille from '@/pages/PageVille.vue'
import PageVilles from '@/pages/PageVilles.vue'
import '@/style.css'

// /ville/ : toutes les villes ; /ville/{ville} : les projets d'une ville
const [, , segment = ''] = window.location.pathname.split('/')
let ville = ''
try { ville = decodeURIComponent(segment).toLowerCase() } catch { ville = segment }

if (ville) createApp(PageVille, { ville }).mount('#app')
else createApp(PageVilles).mount('#app')

// Le contenu pré-rendu par ville-hub a servi les robots et les navigateurs
// sans JavaScript : l'application le remplace
document.getElementById('vh-ssr')?.remove()
