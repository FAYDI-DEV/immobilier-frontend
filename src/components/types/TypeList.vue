<template>
    <main>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h1>Types de propriété</h1>
            <button v-if="auth.estAdmin" @click="router.push('/types/ajouter')" class="btn btn-success">Ajouter un type</button>
        </div>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div class="table-responsive">
            <table class="table table-striped align-middle">
                <thead>
                    <tr>
                        <th scope="col">Image</th>
                        <th scope="col">Nom</th>
                        <th scope="col">Description</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="type in types" :key="type.id">
                        <td>
                            <img v-if="type.image" :src="urlServeur + type.image" alt="image" width="80" height="60"
                                class="rounded object-fit-cover">
                            <span v-else>-</span>
                        </td>
                        <td>{{ type.nom }}</td>
                        <td>{{ type.description }}</td>
                        <td>
                            <button @click="router.push(`/types/${type.id}/details`)" class="btn btn-info btn-sm me-1">Voir</button>
                            <template v-if="auth.estAdmin">
                                <button @click="router.push(`/types/${type.id}/edit`)" class="btn btn-primary btn-sm me-1">Modifier</button>
                                <button @click="removeType(type.id)" class="btn btn-danger btn-sm">Supprimer</button>
                            </template>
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
// Page des types de propriete - partie de Aimed
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useTypes from '../../services/TypeServices'
import { useAuthStore } from '../../stores/auth'

const { getAllTypes, deleteType } = useTypes()
const router = useRouter()

const types = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

//Lire une page de types
function chargerPage(numero) {
    getAllTypes(numero)
        .then((result) => {
            types.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch(() => {
            erreur.value = "Erreur de lecture des types"
        })
}

onMounted(() => {
    chargerPage(1)
})

function removeType(id) {
    if (confirm("Voulez-vous vraiment supprimer ce type ?")) {
        deleteType(id)
            .then(() => {
                chargerPage(page.value)
            })
            .catch((err) => {
                erreur.value = err.response?.data?.message || "Erreur lors de la suppression"
            })
    }
}
</script>