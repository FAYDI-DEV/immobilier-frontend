<template>
    <main>
        <h1 class="mb-4">Détails du type</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <div v-if="type" class="card col-12 col-md-8 col-lg-6 mb-4">
            <img v-if="type.image" :src="urlServeur + type.image" alt="image" class="card-img-top img-fluid object-fit-cover"
                style="height: 220px">
            <div class="card-body">
                <h2 class="card-title h4">{{ type.nom }}</h2>
                <p class="card-text">{{ type.description }}</p>
            </div>
        </div>

        <h2 class="h4">Propriétés de ce type</h2>
        <p v-if="proprietes.length === 0">Aucune propriété pour ce type.</p>
        <div v-else class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th scope="col">Titre</th>
                        <th scope="col">Ville</th>
                        <th scope="col">Prix</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="p in proprietes" :key="p.id">
                        <td>{{ p.titre }}</td>
                        <td>{{ p.ville }}</td>
                        <td>{{ Number(p.prix).toLocaleString('fr-CA') }} $</td>
                        <td>
                            <button @click="router.push(`/proprietes/${p.id}/details`)" class="btn btn-info btn-sm">Voir</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <button v-if="auth.estAdmin" @click="router.push(`/types/${route.params.id}/edit`)" class="btn btn-primary me-2">Modifier</button>
        <button @click="router.push('/types')" class="btn btn-secondary">Retour</button>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useTypes from '../../services/TypeServices'
import { useAuthStore } from '../../stores/auth'

const { getTypeById, getTypeProprietes } = useTypes()
const router = useRouter()
const route = useRoute()

const type = ref(null)
const proprietes = ref([])
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Utilisateur connecte (store Pinia)
const auth = useAuthStore()

onMounted(() => {
    //Lire le type
    getTypeById(route.params.id)
        .then((data) => {
            type.value = data
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture du type"
        })

    //Lire les proprietes du type
    getTypeProprietes(route.params.id)
        .then((data) => {
            proprietes.value = data
        })
        .catch(() => { })
})
</script>
