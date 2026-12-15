<template>
    <main>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h1>Propriétés</h1>
            <button v-if="peutAjouter" @click="router.push('/proprietes/ajouter')" class="btn btn-success">Ajouter une propriété</button>
        </div>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <p v-if="proprietes.length === 0 && !erreur">Aucune propriété pour le moment.</p>

        <!-- Une carte par propriete -->
        <div class="row g-3 mb-4">
            <div v-for="p in proprietes" :key="p.id" class="col-12 col-md-6 col-lg-4">
                <div class="card h-100">
                    <img v-if="p.Photos?.length" :src="urlServeur + p.Photos[0].url" alt="photo"
                        class="card-img-top img-fluid object-fit-cover" style="height: 200px">
                    <div v-else class="bg-secondary-subtle d-flex align-items-center justify-content-center" style="height: 200px">
                        Pas de photo
                    </div>
                    <div class="card-body">
                        <h2 class="card-title h5">{{ p.titre }}</h2>
                        <p class="card-text mb-1">{{ p.ville }}</p>
                        <p class="card-text fw-bold">{{ Number(p.prix).toLocaleString('fr-CA') }} $</p>
                        <span class="badge bg-info text-dark">{{ p.statut }}</span>
                    </div>
                    <div class="card-footer bg-white">
                        <button @click="router.push(`/proprietes/${p.id}/details`)" class="btn btn-primary btn-sm">Voir les détails</button>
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
    </main>
</template>

<script setup>
// Liste des proprietes - partie de Aimed
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import { useAuthStore } from '../../stores/auth'

const { getAllProprietes } = useProprietes()
const router = useRouter()

const proprietes = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()
const peutAjouter = computed(() => auth.estAgent || auth.estAdmin)

//Lire une page de proprietes
function chargerPage(numero) {
    getAllProprietes(numero)
        .then((result) => {
            proprietes.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch(() => {
            erreur.value = "Erreur de lecture des propriétés"
        })
}

onMounted(() => {
    chargerPage(1)
})
</script>