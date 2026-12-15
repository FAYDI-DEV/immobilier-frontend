<template>
    <main>
        <h1 class="mb-4">Modifier mon avis</h1>

        <!-- Page reservee aux utilisateurs connectes -->
        <div v-if="!connecte" class="alert alert-danger">Accès refusé : connectez-vous pour modifier un avis.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Note</label>
                <select v-model="note" class="form-select">
                    <option v-for="n in 5" :key="n" :value="n">{{ n }} / 5</option>
                </select>
            </div>
            <div class="mb-3">
                <label class="form-label">Commentaire (5 à 500 caractères)</label>
                <textarea v-model="commentaire" class="form-control" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.back()" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useAvis from '../../services/AvisServices'

const { getAvisById, updateAvis } = useAvis()
const router = useRouter()
const route = useRoute()

const note = ref(5)
const commentaire = ref('')
const proprieteId = ref(null)
const erreur = ref('')

//Utilisateur connecte (null si personne)
const connecte = JSON.parse(localStorage.getItem('user'))

//Preremplir le formulaire
onMounted(() => {
    if (!connecte) return

    getAvisById(route.params.id)
        .then((data) => {
            note.value = data.note
            commentaire.value = data.commentaire || ''
            proprieteId.value = data.proprieteId
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture de l'avis"
        })
})

function modifier() {
    erreur.value = ''
    const avis = { note: note.value }
    if (commentaire.value) avis.commentaire = commentaire.value

    updateAvis(route.params.id, avis)
        .then(() => {
            router.push(`/proprietes/${proprieteId.value}/details`)
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API (ex. pas l'auteur)
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de la modification"
        })
}
</script>
