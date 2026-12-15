<template>
    <main>
        <h1 class="mb-4">Modifier mon avis</h1>

        <!-- Page reservee aux utilisateurs connectes -->
        <div v-if="!auth.estConnecte" class="alert alert-danger">Accès refusé : connectez-vous pour modifier un avis.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Note</label>
                <select v-model="note" class="form-select" :class="{ 'is-invalid': erreurs.note }">
                    <option v-for="n in 5" :key="n" :value="n">{{ n }} / 5</option>
                </select>
                <div class="invalid-feedback">{{ erreurs.note }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Commentaire (5 à 500 caractères)</label>
                <textarea v-model="commentaire" class="form-control" rows="3" :class="{ 'is-invalid': erreurs.commentaire }"></textarea>
                <div class="invalid-feedback">{{ erreurs.commentaire }}</div>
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
import { useAuthStore } from '../../stores/auth'
import { erreursApi, messageApi } from '../../utils/validations'

const { getAvisById, updateAvis } = useAvis()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const note = ref(5)
const commentaire = ref('')
const proprieteId = ref(null)
const erreur = ref('')
const erreurs = ref({})

//Preremplir le formulaire
onMounted(() => {
    if (!auth.estConnecte) return

    getAvisById(route.params.id)
        .then((data) => {
            note.value = data.note
            commentaire.value = data.commentaire || ''
            proprieteId.value = data.proprieteId
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur de lecture de l'avis")
        })
})

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!Number.isInteger(note.value) || note.value < 1 || note.value > 5) e.note = "La note doit être entre 1 et 5"
    const texte = commentaire.value.trim()
    if (texte && (texte.length < 5 || texte.length > 500)) e.commentaire = "Le commentaire doit avoir entre 5 et 500 caractères"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function modifier() {
    erreur.value = ''
    if (!valider()) return

    const avis = { note: note.value }
    if (commentaire.value.trim()) avis.commentaire = commentaire.value

    updateAvis(route.params.id, avis)
        .then(() => {
            router.push(`/proprietes/${proprieteId.value}/details`)
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API (ex. pas l'auteur)
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la modification")
        })
}
</script>
