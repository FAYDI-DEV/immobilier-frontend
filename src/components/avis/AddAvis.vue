<template>
    <main>
        <h1 class="mb-4">Donner un avis</h1>

        <!-- Page reservee au client -->
        <div v-if="!estClient" class="alert alert-danger">Accès refusé : cette page est réservée aux clients.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Note</label>
                <select v-model="note" class="form-select">
                    <option v-for="n in 5" :key="n" :value="n">{{ n }} / 5</option>
                </select>
            </div>
            <div class="mb-3">
                <label class="form-label">Commentaire (5 à 500 caractères, optionnel)</label>
                <textarea v-model="commentaire" class="form-control" rows="3"></textarea>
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

const { addAvis } = useAvis()
const router = useRouter()
const route = useRoute()

const note = ref(5)
const commentaire = ref('')
const erreur = ref('')

//Verifier si l'utilisateur connecte est client
const connecte = JSON.parse(localStorage.getItem('user'))
const estClient = connecte?.Role?.titre === 'client'

//Revenir a la page de la propriete
function retour() {
    router.push(`/proprietes/${route.params.id}/details`)
}

function ajouter() {
    erreur.value = ''
    const avis = { proprieteId: route.params.id, note: note.value }
    if (commentaire.value) avis.commentaire = commentaire.value

    addAvis(avis)
        .then(() => {
            retour()
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de l'ajout de l'avis"
        })
}
</script>
