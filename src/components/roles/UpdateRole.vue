<template>
    <main>
        <h1 class="mb-4">Modifier un rôle</h1>

        <!-- Page reservee a l'admin -->
        <div v-if="!auth.estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" :class="{ 'is-invalid': erreurs.titre }">
                <div class="invalid-feedback">{{ erreurs.titre }}</div>
            </div>
            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.push('/roles')" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useRoles from '../../services/RoleServices'
import { useAuthStore } from '../../stores/auth'
import { erreursApi, messageApi } from '../../utils/validations'

const { getRoleById, updateRole } = useRoles()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const titre = ref('')
const erreur = ref('')
const erreurs = ref({})

//Preremplir le formulaire avec le role actuel
onBeforeMount(() => {
    if (!auth.estAdmin) return

    getRoleById(route.params.id)
        .then((data) => {
            titre.value = data.titre
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur de lecture du rôle")
        })
})

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!titre.value.trim()) e.titre = "Le titre du rôle est requis"
    else if (titre.value.trim().length > 30) e.titre = "30 caractères maximum"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function modifier() {
    erreur.value = ''
    if (!valider()) return

    updateRole(route.params.id, { titre: titre.value })
        .then(() => {
            router.push('/roles')
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la modification")
        })
}
</script>
