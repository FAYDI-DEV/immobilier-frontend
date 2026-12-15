<template>
    <main>
        <h1 class="mb-3">Mes favoris</h1>

        <!-- Page reservee aux utilisateurs connectes -->
        <div v-if="!auth.estConnecte" class="alert alert-danger">Accès refusé : connectez-vous pour voir vos favoris.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <p v-if="favoris.length === 0">Vous n'avez aucun favori.</p>

        <!-- Une carte par favori -->
        <div class="row g-3 mb-4">
            <div v-for="f in favoris" :key="f.id" class="col-12 col-md-6 col-lg-4">
                <div class="card h-100">
                    <img v-if="f.Propriete?.Photos?.length" :src="urlServeur + f.Propriete.Photos[0].url" alt="photo"
                        class="card-img-top img-fluid object-fit-cover" style="height: 200px">
                    <div class="card-body">
                        <h2 class="card-title h5">{{ f.Propriete?.titre }}</h2>
                        <p class="card-text mb-1">{{ f.Propriete?.ville }}</p>
                        <p class="card-text fw-bold">{{ Number(f.Propriete?.prix).toLocaleString('fr-CA') }} $</p>
                    </div>
                    <div class="card-footer bg-white">
                        <button @click="router.push(`/proprietes/${f.proprieteId}/details`)" class="btn btn-primary btn-sm me-1">Voir</button>
                        <button @click="retirer(f.proprieteId)" class="btn btn-danger btn-sm">Retirer</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Pagination -->
        <div class="d-flex flex-wrap justify-content-center align-items-center gap-3">
            <button @click="chargerPage(page - 1)" :disabled="page <= 1" class="btn btn-outline-secondary">Précédent</button>
            <span>Page {{ page }} / {{ totalPages }}</span>
            <button @click="chargerPage(page + 1)" :disabled="page >= totalPages" class="btn btn-outline-secondary">Suivant</button>
        </div>
        </template>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useFavoris from '../../services/FavoriServices'
import { useAuthStore } from '../../stores/auth'

const { getMesFavoris, deleteFavori } = useFavoris()
const router = useRouter()

const favoris = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

//Lire une page de favoris
function chargerPage(numero) {
    getMesFavoris(numero)
        .then((result) => {
            favoris.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture des favoris"
        })
}

onMounted(() => {
    //Pas d'appel a l'API si personne n'est connecte
    if (!auth.estConnecte) return

    chargerPage(1)
})

//Retirer avec l'id de la PROPRIETE
function retirer(proprieteId) {
    deleteFavori(proprieteId)
        .then(() => {
            chargerPage(page.value)
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur lors du retrait"
        })
}
</script>
