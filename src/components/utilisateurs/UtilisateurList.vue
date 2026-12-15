<template>
    <main>
        <!-- Page reservee a l'admin -->
        <div v-if="!auth.estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h1>Liste des utilisateurs</h1>
            <button @click="router.push('/inscription')" class="btn btn-success">Ajouter un utilisateur</button>
        </div>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div class="table-responsive">
            <table class="table table-striped align-middle">
                <thead>
                    <tr>
                        <th scope="col">Photo</th>
                        <th scope="col">Nom</th>
                        <th scope="col">Prénom</th>
                        <th scope="col">Email</th>
                        <th scope="col">Rôle</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="user in utilisateurs" :key="user.id">
                        <td>
                            <img v-if="user.photo" :src="urlServeur + user.photo" alt="photo" width="50" height="50"
                                class="rounded-circle object-fit-cover">
                            <span v-else>-</span>
                        </td>
                        <td>{{ user.nom }}</td>
                        <td>{{ user.prenom }}</td>
                        <td>{{ user.email }}</td>
                        <td>{{ user.Role?.titre }}</td>
                        <td>
                            <button @click="goToDetails(user.id)" class="btn btn-info btn-sm me-1">Voir</button>
                            <button @click="goToUpdate(user.id)" class="btn btn-primary btn-sm me-1">Modifier</button>
                            <button @click="removeUser(user.id)" class="btn btn-danger btn-sm">Supprimer</button>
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
import { ref, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import useUsers from '../../services/UserServices'
import { useAuthStore } from '../../stores/auth'

const { getAllUsers, deleteUser } = useUsers()
const router = useRouter()

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

const utilisateurs = ref([])
const page = ref(1)
const totalPages = ref(1)
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Lire une page d'utilisateurs
function chargerPage(numero) {
    getAllUsers(numero)
        .then((result) => {
            utilisateurs.value = result.data
            page.value = result.pagination.page
            totalPages.value = result.pagination.totalPages || 1
        })
        .catch(() => {
            erreur.value = "Accès refusé : connectez-vous avec un compte admin."
        })
}

onBeforeMount(() => {
    //Pas d'appel a l'API si ce n'est pas un admin
    if (!auth.estAdmin) return

    chargerPage(1)
})

function goToDetails(id) {
    router.push(`/utilisateurs/${id}/details`)
}

function goToUpdate(id) {
    router.push(`/utilisateurs/${id}/edit`)
}

function removeUser(id) {
    if (confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
        deleteUser(id)
            .then(() => {
                //Recharger la page courante
                chargerPage(page.value)
            })
            .catch((err) => {
                erreur.value = err.response?.data?.message || "Erreur lors de la suppression"
            })
    }
}
</script>
