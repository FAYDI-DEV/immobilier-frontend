<template>
    <main>
        <h1 class="mb-4">Modifier un rôle</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.push('/roles')" class="btn btn-secondary">Annuler</button>
        </form>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useRoles from '../../services/RoleServices'

const { getRoleById, updateRole } = useRoles()
const router = useRouter()
const route = useRoute()

const titre = ref('')
const erreur = ref('')

//Preremplir le formulaire avec le role actuel
onBeforeMount(() => {
    getRoleById(route.params.id)
        .then((data) => {
            titre.value = data.titre
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture du rôle"
        })
})

function modifier() {
    erreur.value = ''
    updateRole(route.params.id, { titre: titre.value })
        .then(() => {
            router.push('/roles')
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de la modification"
        })
}
</script>
