<template>
    <main>
        <h1 class="mb-4">Modifier un type</h1>

        <!-- Page reservee a l'admin -->
        <div v-if="!auth.estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="nom" type="text" class="form-control" :class="{ 'is-invalid': erreurs.nom }">
                <div class="invalid-feedback">{{ erreurs.nom }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (10 caractères minimum)</label>
                <textarea v-model="description" class="form-control" rows="3" :class="{ 'is-invalid': erreurs.description }"></textarea>
                <div class="invalid-feedback">{{ erreurs.description }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Image (jpg/png/webp/gif, 5 Mo max)</label>
                <div v-if="imageActuelle" class="mb-2">
                    <img :src="urlServeur + imageActuelle" alt="image" width="120" height="80" class="rounded object-fit-cover">
                </div>
                <input @change="choisirImage" type="file" accept="image/*" class="form-control" :class="{ 'is-invalid': erreurs.image }">
                <div class="invalid-feedback">{{ erreurs.image }}</div>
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
import { useAuthStore } from '../../stores/auth'
import { verifierImage, erreursApi, messageApi } from '../../utils/validations'

const { getTypeById, updateType } = useTypes()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const nom = ref('')
const description = ref('')
const image = ref(null)
const imageActuelle = ref('')
const erreur = ref('')
const erreurs = ref({})

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Preremplir le formulaire
onMounted(() => {
    if (!auth.estAdmin) return

    getTypeById(route.params.id)
        .then((data) => {
            nom.value = data.nom
            description.value = data.description || ''
            imageActuelle.value = data.image
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur de lecture du type")
        })
})

//Garder le fichier choisi
function choisirImage(event) {
    image.value = event.target.files[0]
}

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!nom.value.trim()) e.nom = "Le nom est requis"
    if (description.value && description.value.length < 10) e.description = "Il faut au moins 10 caractères"
    if (image.value && verifierImage(image.value)) e.image = verifierImage(image.value)
    erreurs.value = e
    return Object.keys(e).length === 0
}

function modifier() {
    erreur.value = ''
    if (!valider()) return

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
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la modification")
        })
}
</script>
