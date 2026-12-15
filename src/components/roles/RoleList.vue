<template>
    <main>
        <!-- Page reservee a l'admin -->
        <div v-if="!auth.estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h1>Liste des rôles</h1>
            <button @click="router.push('/roles/ajouter')" class="btn btn-success">Ajouter un rôle</button>
        </div>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th scope="col">Id</th>
                        <th scope="col">Titre</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="role in roles" :key="role.id">
                        <td>{{ role.id }}</td>
                        <td>{{ role.titre }}</td>
                        <td>
                            <button @click="goToDetails(role.id)" class="btn btn-info btn-sm me-1">Voir</button>
                            <button @click="goToUpdate(role.id)" class="btn btn-primary btn-sm me-1">Modifier</button>
                            <button @click="removeRole(role.id)" class="btn btn-danger btn-sm">Supprimer</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        </template>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import useRoles from '../../services/RoleServices'
import { useAuthStore } from '../../stores/auth'

const { getAllRoles, deleteRole } = useRoles()
const roles = ref([])
const erreur = ref('')
const router = useRouter()

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

onBeforeMount(() => {
    //Pas d'appel a l'API si ce n'est pas un admin
    if (!auth.estAdmin) return

    getAllRoles()
        .then((data) => {
            roles.value = data
        })
        .catch(() => {
            erreur.value = "Accès refusé : connectez-vous avec un compte admin."
        })
})

function goToDetails(id) {
    router.push(`/roles/${id}/details`)
}

function goToUpdate(id) {
    router.push(`/roles/${id}/edit`)
}

function removeRole(id) {
    if (confirm("Voulez-vous vraiment supprimer ce rôle ?")) {
        deleteRole(id).then(() => {
            roles.value = roles.value.filter(role => role.id !== id)
        })
    }
}
</script>