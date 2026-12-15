<template>
    <main>
        <h1 class="mb-4">Donner un avis</h1>

        <!-- Page reservee au client -->
        <div v-if="!auth.estClient" class="alert alert-danger">Accès refusé : cette page est réservée aux clients.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Note</label>
                <select v-model="note" class="form-select" :class="{ 'is-invalid': erreurs.note }">
                    <option v-for="n in 5" :key="n" :value="n">{{ n }} / 5</option>
                </select>
                <div class="invalid-feedback">{{ erreurs.note }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Commentaire (5 à 500 caractères, optionnel)</label>
                <textarea v-model="commentaire" class="form-control" rows="3" :class="{ 'is-invalid': erreurs.commentaire }"></textarea>
                <div class="invalid-feedback">{{ erreurs.commentaire }}</div>
            </div>
            <button type="submit" class="btn btn-success me-2">Envoyer</button>
            <button type="button" @click="retour" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useAvis from '../../services/AvisServices'
import { useAuthStore } from '../../stores/auth'
import { erreursApi, messageApi } from '../../utils/validations'

const { addAvis } = useAvis()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const note = ref(5)
const commentaire = ref('')
const erreur = ref('')
const erreurs = ref({})

//Revenir a la page de la propriete
function retour() {
    router.push(`/proprietes/${route.params.id}/details`)
}

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!Number.isInteger(note.value) || note.value < 1 || note.value > 5) e.note = "La note doit être entre 1 et 5"
    const texte = commentaire.value.trim()
    if (texte && (texte.length < 5 || texte.length > 500)) e.commentaire = "Le commentaire doit avoir entre 5 et 500 caractères"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function ajouter() {
    erreur.value = ''
    if (!valider()) return

    const avis = { proprieteId: route.params.id, note: note.value }
    if (commentaire.value.trim()) avis.commentaire = commentaire.value

    addAvis(avis)
        .then(() => {
            retour()
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de l'ajout de l'avis")
        })
}
</script>
