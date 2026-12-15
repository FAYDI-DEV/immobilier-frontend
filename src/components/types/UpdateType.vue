<template>
    <main>
        <h1 class="mb-4">Modifier un type</h1>

        <!-- Page reservee a l'admin -->
        <div v-if="!estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="nom" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (10 caractères minimum)</label>
                <textarea v-model="description" class="form-control" rows="3"></textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Image</label>
                <div v-if="imageActuelle" class="mb-2">
                    <img :src="urlServeur + imageActuelle" alt="image" width="120" height="80" class="rounded object-fit-cover">
                </div>
                <input @change="choisirImage" type="file" accept="image/*" class="form-control">
            </div>
            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.push('/types')" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useTypes from '../../services/TypeServices'

const { getTypeById, updateType } = useTypes()
const router = useRouter()
const route = useRoute()

const nom = ref('')
const description = ref('')
const image = ref(null)
const imageActuelle = ref('')
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Verifier si l'utilisateur connecte est admin
const connecte = JSON.parse(localStorage.getItem('user'))
const estAdmin = connecte?.Role?.titre === 'admin'

//Preremplir le formulaire
onMounted(() => {
    if (!estAdmin) return

    getTypeById(route.params.id)
        .then((data) => {
            nom.value = data.nom
            description.value = data.description || ''
            imageActuelle.value = data.image
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture du type"
        })
})

//Garder le fichier choisi
function choisirImage(event) {
    image.value = event.target.files[0]
}

function modifier() {
    erreur.value = ''

    //FormData pour envoyer les champs et l'image ensemble
    const formData = new FormData()
    formData.append('nom', nom.value)
    if (description.value) formData.append('description', description.value)
    if (image.value) formData.append('image', image.value)

    updateType(route.params.id, formData)
        .then(() => {
            router.push(`/types/${route.params.id}/details`)
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de la modification"
        })
}
</script>
