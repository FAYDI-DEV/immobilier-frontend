<template>
    <main>
        <h1 class="mb-4">Ajouter un rôle</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-success me-2">Ajouter</button>
            <button type="button" @click="router.push('/roles')" class="btn btn-secondary">Annuler</button>
        </form>
    </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import useRoles from '../../services/RoleServices'

const { addRole } = useRoles()
const router = useRouter()

const titre = ref('')
const erreur = ref('')

function ajouter() {
    erreur.value = ''
    addRole({ titre: titre.value })
        .then(() => {
            router.push('/roles')
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de l'ajout"
        })
}
</script>