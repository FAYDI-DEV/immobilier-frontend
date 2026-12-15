<template>
    <main>
        <h1 class="mb-3">Demandes de visite</h1>

        <!-- Page reservee a l'agent et a l'admin -->
        <div v-if="!peutVoir" class="alert alert-danger">Accès refusé : cette page est réservée aux agents et à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <p v-if="visites.length === 0">Aucune demande de visite.</p>
        <table v-else class="table table-striped align-middle">
            <thead>
                <tr>
                    <th scope="col">Propriété</th>
                    <th scope="col">Client</th>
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
                    </td>
                    <td>{{ v.client?.prenom }} {{ v.client?.nom }}<br><small>{{ v.client?.email }}</small></td>
                    <td>{{ new Date(v.dateVisite).toLocaleString('fr-CA') }}</td>
                    <td>{{ v.message }}</td>
                    <td><span class="badge bg-secondary">{{ v.statut }}</span></td>
                    <td>
                        <button @click="changerStatut(v, 'confirmee')" class="btn btn-success btn-sm me-1">Confirmer</button>
                        <button @click="changerStatut(v, 'annulee')" class="btn btn-warning btn-sm me-1">Annuler</button>
                        <button @click="changerStatut(v, 'en attente')" class="btn btn-outline-secondary btn-sm me-1">En attente</button>
                        <button v-if="estAdmin" @click="removeVisite(v.id)" class="btn btn-danger btn-sm">Supprimer</button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- Pagination -->
        <div class="d-flex justify-content-center align-items-center gap-3">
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

const { getAllVisites, updateStatutVisite, deleteVisite } = useVisites()

const visites = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Verifier le role de l'utilisateur connecte
const connecte = JSON.parse(localStorage.getItem('user'))
const peutVoir = ['agent', 'admin'].includes(connecte?.Role?.titre)
const estAdmin = connecte?.Role?.titre === 'admin'

//Lire une page de visites
function chargerPage(numero) {
    getAllVisites(numero)
        .then((result) => {
            visites.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture des visites"
        })
}

onMounted(() => {
    //Pas d'appel a l'API si le role n'est pas bon
    if (!peutVoir) return

    chargerPage(1)
})

function changerStatut(visite, statut) {
    erreur.value = ''
    updateStatutVisite(visite.id, statut)
        .then(() => {
            visite.statut = statut
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur lors du changement de statut"
        })
}

function removeVisite(id) {
    if (confirm("Voulez-vous vraiment supprimer cette visite ?")) {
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
