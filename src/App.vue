<script setup>
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'

const router = useRouter()
const auth = useAuthStore()

//Menu ouvert ou ferme sur telephone (bouton hamburger)
const menuOuvert = ref(false)

function seDeconnecter() {
  auth.logout()
  router.push('/connexion')
}
</script>

<template>
  <header>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <RouterLink class="navbar-brand" to="/">Immobilier</RouterLink>

      <!-- Bouton hamburger (petits ecrans) -->
      <button class="navbar-toggler" type="button" @click="menuOuvert = !menuOuvert" aria-label="Menu">
        <span class="navbar-toggler-icon"></span>
      </button>

      <!-- On referme le menu apres un clic -->
      <div class="collapse navbar-collapse" :class="{ show: menuOuvert }" @click="menuOuvert = false">
        <div class="navbar-nav me-auto">
          <RouterLink class="nav-link" to="/">Accueil</RouterLink>
          <RouterLink class="nav-link" to="/proprietes">Propriétés</RouterLink>
          <RouterLink class="nav-link" to="/types">Types</RouterLink>
          <!-- Client -->
          <template v-if="auth.estClient">
            <RouterLink class="nav-link" to="/favoris">Mes favoris</RouterLink>
            <RouterLink class="nav-link" to="/mes-visites">Mes visites</RouterLink>
          </template>
          <!-- Agent et admin -->
          <RouterLink v-if="auth.estAgent || auth.estAdmin" class="nav-link" to="/visites">Visites</RouterLink>
          <!-- Admin -->
          <template v-if="auth.estAdmin">
            <RouterLink class="nav-link" to="/roles">Rôles</RouterLink>
            <RouterLink class="nav-link" to="/utilisateurs">Utilisateurs</RouterLink>
          </template>
        </div>
        <div class="navbar-nav">
          <template v-if="!auth.estConnecte">
            <RouterLink class="nav-link" to="/inscription">Inscription</RouterLink>
            <RouterLink class="nav-link" to="/connexion">Connexion</RouterLink>
          </template>
          <template v-else>
            <span class="navbar-text me-3">Bonjour {{ auth.user.prenom }}</span>
            <button class="btn btn-outline-light btn-sm" @click="seDeconnecter">Déconnexion</button>
          </template>
        </div>
      </div>
    </nav>
  </header>

  <main class="container mt-4 mb-5">
    <RouterView />
  </main>
</template>

<style scoped>
.router-link-exact-active {
  color: white;
  font-weight: bold;
}
</style>
