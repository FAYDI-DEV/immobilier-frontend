<template>
  <div class="row justify-content-center">
    <div class="col-md-5">
      <h1 class="mb-4">Connexion</h1>

      <div v-if="route.query.inscrit === '1'" class="alert alert-success">Votre compte a été créé. Vous pouvez maintenant vous connecter.</div>

      <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

      <form @submit.prevent="seConnecter">
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input v-model="email" type="email" class="form-control" required>
        </div>
        <div class="mb-3">
          <label class="form-label">Mot de passe</label>
          <input v-model="mdp" type="password" class="form-control" required>
        </div>
        <button type="submit" class="btn btn-primary w-100">Se connecter</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useUsers from '../services/UserServices'

const { login } = useUsers()
const router = useRouter()
const route = useRoute()

const email = ref('')
const mdp = ref('')
const erreur = ref('')

function seConnecter() {
    erreur.value = ''
    login(email.value, mdp.value)
        .then((data) => {
            //On garde le token et l'utilisateur dans le navigateur
            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))
            router.push('/')
        })
        .catch(() => {
            erreur.value = "Email ou mot de passe incorrect"
        })
}
</script>