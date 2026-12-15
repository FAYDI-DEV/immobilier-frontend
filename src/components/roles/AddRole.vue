<template>
    <main>
        <h1 class="mb-4">Ajouter un rôle</h1>

        <!-- Page reservee a l'admin -->
        <div v-if="!auth.estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" :class="{ 'is-invalid': erreurs.titre }">
                <div class="invalid-feedback">{{ erreurs.titre }}</div>
            </div>
            <button type="submit" class="btn btn-success me-2">Ajouter</button>
            <button type="button" @click="router.push('/roles')" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import useRoles from '../../services/RoleServices'
import { useAuthStore } from '../../stores/auth'
import { erreursApi, messageApi } from '../../utils/validations'

const { addRole } = useRoles()
const router = useRouter()
const auth = useAuthStore()

const titre = ref('')
const erreur = ref('')
const erreurs = ref({})

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!titre.value.trim()) e.titre = "Le titre du rôle est requis"
    else if (titre.value.trim().length > 30) e.titre = "30 caractères maximum"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function ajouter() {
    erreur.value = ''
    if (!valider()) return

    addRole({ titre: titre.value })
        .then(() => {
            router.push('/roles')
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de l'ajout")
        })
}
</script>
