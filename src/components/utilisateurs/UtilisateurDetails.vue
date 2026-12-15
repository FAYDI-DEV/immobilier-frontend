<template>
    <main>
        <h1 class="mb-4">Détails de l'utilisateur</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div v-if="user" class="card col-12 col-md-8 col-lg-6 mb-3">
            <div class="card-body">
                <img v-if="user.photo" :src="urlServeur + user.photo" alt="photo" width="120" height="120"
                    class="rounded-circle img-fluid object-fit-cover mb-3">
                <p class="card-text"><strong>Nom :</strong> {{ user.nom }}</p>
                <p class="card-text"><strong>Prénom :</strong> {{ user.prenom }}</p>
                <p class="card-text"><strong>Email :</strong> {{ user.email }}</p>
                <p class="card-text"><strong>Téléphone :</strong> {{ user.telephone || '-' }}</p>
                <p class="card-text"><strong>Rôle :</strong> {{ user.Role?.titre }}</p>
            </div>
        </div>

        <button @click="router.push(`/utilisateurs/${route.params.id}/edit`)" class="btn btn-primary me-2">Modifier</button>
        <button @click="router.back()" class="btn btn-secondary">Retour</button>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useUsers from '../../services/UserServices'

const { getUserById } = useUsers()
const router = useRouter()
const route = useRoute()

const user = ref(null)
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

onBeforeMount(() => {
    getUserById(route.params.id)
        .then((data) => {
            user.value = data
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture de l'utilisateur"
        })
})
</script>
