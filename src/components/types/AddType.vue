<template>
    <main>
        <h1 class="mb-4">Ajouter un type</h1>

        <!-- Page reservee a l'admin -->
        <div v-if="!estAdmin" class="alert alert-danger">Accès refusé : cette page est réservée à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="nom" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (10 caractères minimum, optionnelle)</label>
                <textarea v-model="description" class="form-control" rows="3"></textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Image (optionnelle)</label>
                <input @change="choisirImage" type="file" accept="image/*" class="form-control">
            </div>
            <button type="submit" class="btn btn-success me-2">Ajouter</button>
            <button type="button" @click="router.push('/types')" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import useTypes from '../../services/TypeServices'

const { addType } = useTypes()
const router = useRouter()

const nom = ref('')
const description = ref('')
const image = ref(null)
const erreur = ref('')

//Verifier si l'utilisateur connecte est admin
const connecte = JSON.parse(localStorage.getItem('user'))
const estAdmin = connecte?.Role?.titre === 'admin'

//Garder le fichier choisi
function choisirImage(event) {
    image.value = event.target.files[0]
}

function ajouter() {
    erreur.value = ''

    //FormData pour envoyer les champs et l'image ensemble
    const formData = new FormData()
    formData.append('nom', nom.value)
    if (description.value) formData.append('description', description.value)
    if (image.value) formData.append('image', image.value)

    addType(formData)
        .then(() => {
            router.push('/types')
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de l'ajout"
        })
}
</script>
