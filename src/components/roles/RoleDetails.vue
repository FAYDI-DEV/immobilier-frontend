<template>
    <main>
        <h1 class="mb-4">Détails du rôle</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div v-if="role" class="card mb-4 col-12 col-md-8 col-lg-6">
            <div class="card-body">
                <p class="card-text"><strong>Id :</strong> {{ role.id }}</p>
                <p class="card-text"><strong>Titre :</strong> {{ role.titre }}</p>
            </div>
        </div>

        <h2 class="h4">Utilisateurs de ce rôle</h2>
        <p v-if="utilisateurs.length === 0">Aucun utilisateur pour ce rôle.</p>
        <div v-else class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th scope="col">Id</th>
                        <th scope="col">Nom</th>
                        <th scope="col">Prénom</th>
                        <th scope="col">Email</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="user in utilisateurs" :key="user.id">
                        <td>{{ user.id }}</td>
                        <td>{{ user.nom }}</td>
                        <td>{{ user.prenom }}</td>
                        <td>{{ user.email }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <button @click="router.push(`/roles/${route.params.id}/edit`)" class="btn btn-primary me-2">Modifier</button>
        <button @click="router.push('/roles')" class="btn btn-secondary">Retour</button>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useRoles from '../../services/RoleServices'

const { getRoleById, getRoleUtilisateurs } = useRoles()
const router = useRouter()
const route = useRoute()

const role = ref(null)
const utilisateurs = ref([])
const erreur = ref('')

onBeforeMount(() => {
    //Lire le role
    getRoleById(route.params.id)
        .then((data) => {
            role.value = data
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture du rôle"
        })

    //Lire les utilisateurs du role
    getRoleUtilisateurs(route.params.id)
        .then((data) => {
            utilisateurs.value = data
        })
        .catch(() => { })
})
</script>
