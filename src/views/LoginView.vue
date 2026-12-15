<template>
  <div class="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-5">
      <h1 class="mb-4">Connexion</h1>

      <div v-if="route.query.inscrit === '1'" class="alert alert-success">Votre compte a été créé. Vous pouvez maintenant vous connecter.</div>

      <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

      <form @submit.prevent="seConnecter" novalidate>
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input v-model="email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }">
          <div class="invalid-feedback">{{ erreurs.email }}</div>
        </div>
        <div class="mb-3">
          <label class="form-label">Mot de passe</label>
          <input v-model="mdp" type="password" class="form-control" :class="{ 'is-invalid': erreurs.mdp }">
          <div class="invalid-feedback">{{ erreurs.mdp }}</div>
        </div>
        <button type="submit" class="btn btn-primary w-100">Se connecter</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { estEmailValide, erreursApi, messageApi } from '../utils/validations'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const mdp = ref('')
const erreur = ref('')
const erreurs = ref({})

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!estEmailValide(email.value)) e.email = "Email invalide"
    if (!mdp.value) e.mdp = "Le mot de passe est requis"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function seConnecter() {
    erreur.value = ''
    if (!valider()) return

    //Le store garde le token et l'utilisateur
    auth.login(email.value, mdp.value)
        .then(() => {
            router.push('/')
        })
        .catch((err) => {
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Email ou mot de passe incorrect")
        })
}
</script>
