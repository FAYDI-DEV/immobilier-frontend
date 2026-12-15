 <script setup>
import { ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const user = ref(null)

//Relire l'utilisateur connecte a chaque changement de page
function lireUtilisateur() {
  const data = localStorage.getItem('user')
  user.value = data ? JSON.parse(data) : null
}
watch(() => route.fullPath, lireUtilisateur, { immediate: true })

function seDeconnecter() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  user.value = null
  router.push('/connexion')
}
</script>

 <template>
  <header>
    <nav class="navbar navbar-expand navbar-dark bg-dark px-3">
      <RouterLink class="navbar-brand" to="/">Immobilier</RouterLink>
      <div class="navbar-nav me-auto">
        <RouterLink class="nav-link" to="/">Accueil</RouterLink>
        <RouterLink class="nav-link" to="/proprietes">Propriétés</RouterLink>
        <RouterLink class="nav-link" to="/types">Types</RouterLink>
        <!-- Client -->
        <template v-if="user?.Role?.titre === 'client'">
          <RouterLink class="nav-link" to="/favoris">Mes favoris</RouterLink>
          <RouterLink class="nav-link" to="/mes-visites">Mes visites</RouterLink>
        </template>
        <!-- Agent et admin -->
        <RouterLink v-if="user?.Role?.titre === 'agent' || user?.Role?.titre === 'admin'" class="nav-link" to="/visites">Visites</RouterLink>
        <!-- Admin -->
        <RouterLink v-if="user?.Role?.titre === 'admin'" class="nav-link" to="/roles">Rôles</RouterLink>
        <RouterLink v-if="user?.Role?.titre === 'admin'" class="nav-link" to="/utilisateurs">Utilisateurs</RouterLink>
      </div>
      <div class="navbar-nav">
        <RouterLink v-if="!user" class="nav-link" to="/inscription">Inscription</RouterLink>
        <RouterLink v-if="!user" class="nav-link" to="/connexion">Connexion</RouterLink>
        <template v-else>
          <span class="navbar-text me-3">Bonjour {{ user.prenom }}</span>
          <button class="btn btn-outline-light btn-sm" @click="seDeconnecter">Déconnexion</button>
        </template>
      </div>
    </nav>
  </header>

  <main class="container mt-4">
    <RouterView />
  </main>
</template>


<style scoped>
.router-link-exact-active {
  color: white;
  font-weight: bold;
}
</style>