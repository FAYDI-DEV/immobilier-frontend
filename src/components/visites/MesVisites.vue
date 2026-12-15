<template>
    <main>
        <h1 class="mb-3">Mes visites</h1>

        <!-- Page reservee au client -->
        <div v-if="!auth.estClient" class="alert alert-danger">Accès refusé : cette page est réservée aux clients.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <p v-if="visites.length === 0">Vous n'avez demandé aucune visite.</p>
        <div v-else class="table-responsive">
            <table class="table table-striped align-middle">
                <thead>
                    <tr>
                        <th scope="col">Propriété</th>
                        <th scope="col">Date</th>
                        <th scope="col">Message</th>
                        <th scope="col">Statut</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="v in visites" :key="v.id">
                        <td>
                            <RouterLink :to="`/proprietes/${v.Propriete?.id}/details`">{{ v.Propriete?.titre }}</RouterLink>
                            <br><small>{{ v.Propriete?.adresse }}, {{ v.Propriete?.ville }}</small>
                        </td>
                        <td>{{ new Date(v.dateVisite).toLocaleString('fr-CA') }}</td>
                        <td>{{ v.message }}</td>
                        <td><span class="badge bg-secondary">{{ v.statut }}</span></td>
                        <td>
                            <button @click="removeVisite(v.id)" class="btn btn-danger btn-sm">Supprimer</button>
                        </td>
                    </tr>
                </tbody>
            </table>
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
import { RouterLink } from 'vue-router'
import useVisites from '../../services/VisiteServices'
import { useAuthStore } from '../../stores/auth'

const { getMesVisites, deleteVisite } = useVisites()

const visites = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

//Lire une page de mes visites
function chargerPage(numero) {
    getMesVisites(numero)
        .then((result) => {
            visites.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture de vos visites"
        })
}

onMounted(() => {
    //Pas d'appel a l'API si le role n'est pas bon
    if (!auth.estClient) return

    chargerPage(1)
})

function removeVisite(id) {
    if (confirm("Voulez-vous vraiment supprimer cette demande de visite ?")) {
        deleteVisite(id)
            .then(() => {
                chargerPage(page.value)
            })
            .catch((err) => {
                erreur.value = err.response?.data?.message || "Erreur lors de la suppression"
            })
    }
}
</script>
