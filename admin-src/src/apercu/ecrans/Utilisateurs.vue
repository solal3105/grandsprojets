<script setup>
import UtilisateursEcran from '@console/ecrans/UtilisateursEcran.vue'
import { comptes } from '../donnees.js'

// L'écran réel de la console, alimenté ici par des comptes fictifs.
const liste = comptes.map((c) => ({ ...c }))
const contexte = {
  store: { city: 'ville-exemple' },
  api: {
    getUsers: async () => liste.map((c) => ({ ...c })),
    inviteUser: async (email, role) => ({ email, role, statut: 'invite' }),
    updateUserRole: async () => {},
    getBranding: async () => ({ brand_name: 'Ville exemple' }),
  },
  toast: () => {},
  confirm: async () => false,
  formatDate: (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
}
</script>

<template>
  <UtilisateursEcran :contexte="contexte" />
</template>
