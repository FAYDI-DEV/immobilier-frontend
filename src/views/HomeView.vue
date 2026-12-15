<template>
  <div>
    <div class="text-center mb-4">
      <h1>Bienvenue sur Immobilier</h1>
      <p class="lead">Trouvez votre maison, votre condo ou votre appartement.</p>
    </div>

    <h2 class="h4 mb-3">Dernières propriétés</h2>

    <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

    <!-- Une carte par propriete -->
    <div class="row g-3 mb-4">
      <div v-for="p in proprietes" :key="p.id" class="col-12 col-md-6 col-lg-4">
        <div class="card h-100">
          <img v-if="p.Photos?.length" :src="urlServeur + p.Photos[0].url" alt="photo"
            class="card-img-top img-fluid object-fit-cover" style="height: 200px">
          <div class="card-body">
            <h3 class="card-title h5">{{ p.titre }}</h3>
            <p class="card-text mb-1">{{ p.ville }}</p>
            <p class="card-text fw-bold">{{ Number(p.prix).toLocaleString('fr-CA') }} $</p>
          </div>
          <div class="card-footer bg-white">
            <RouterLink :to="`/proprietes/${p.id}/details`" class="btn btn-primary btn-sm">Voir les détails</RouterLink>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center">
      <RouterLink to="/proprietes" class="btn btn-outline-primary">Voir toutes les propriétés</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import useProprietes from '../services/ProprieteServices'

const { getAllProprietes } = useProprietes()

const proprietes = ref([])
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Les 6 dernieres proprietes (l'API les trie de la plus recente a la plus ancienne)
onMounted(() => {
  getAllProprietes(1, 6)
    .then((result) => {
      proprietes.value = result.data
    })
    .catch(() => {
      erreur.value = "Erreur de lecture des propriétés"
    })
})
</script>
