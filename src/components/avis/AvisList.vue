<template>
    <main>
        <h1 class="mb-3">
            Avis
            <span v-if="noteMoyenne" class="text-warning fs-4">(moyenne : {{ noteMoyenne }} / 5)</span>
        </h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <p v-if="avis.length === 0">Aucun avis.</p>
        <div v-else class="table-responsive">
            <table class="table table-striped align-middle">
                <thead>
                    <tr>
                        <th scope="col">Propriété</th>
                        <th scope="col">Auteur</th>
                        <th scope="col">Note</th>
                        <th scope="col">Commentaire</th>
                        <th scope="col">Date</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="a in avis" :key="a.id">
                        <td>
                            <RouterLink :to="`/proprietes/${a.Propriete?.id}/details`">{{ a.Propriete?.titre }}</RouterLink>
                        </td>
                        <td>{{ a.auteur?.prenom }} {{ a.auteur?.nom }}</td>
                        <td class="text-warning">{{ '★'.repeat(a.note) }}{{ '☆'.repeat(5 - a.note) }}</td>
                        <td>{{ a.commentaire }}</td>
                        <td>{{ new Date(a.createdAt).toLocaleDateString('fr-CA') }}</td>
                        <td>
                            <button v-if="a.utilisateurId === auth.user?.id" @click="router.push(`/avis/${a.id}/edit`)"
                                class="btn btn-primary btn-sm me-1">Modifier</button>
                            <button v-if="a.utilisateurId === auth.user?.id || auth.estAdmin" @click="removeAvis(a.id)"
                                class="btn btn-danger btn-sm">Supprimer</button>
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
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import useAvis from '../../services/AvisServices'
import { useAuthStore } from '../../stores/auth'

const { getAllAvis, deleteAvis } = useAvis()
const router = useRouter()
const route = useRoute()

const avis = ref([])
const noteMoyenne = ref(null)
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

//Lire une page d'avis (filtre ?proprieteId= dans l'adresse)
function chargerPage(numero) {
    getAllAvis(numero, route.query.proprieteId)
        .then((result) => {
            avis.value = result.data
            noteMoyenne.value = result.noteMoyenne
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch(() => {
            erreur.value = "Erreur de lecture des avis"
        })
}

onMounted(() => {
    chargerPage(1)
})

function removeAvis(id) {
    if (confirm("Voulez-vous vraiment supprimer cet avis ?")) {
        deleteAvis(id)
            .then(() => {
                chargerPage(page.value)
            })
            .catch((err) => {
                erreur.value = err.response?.data?.message || "Erreur lors de la suppression"
            })
    }
}
</script>
