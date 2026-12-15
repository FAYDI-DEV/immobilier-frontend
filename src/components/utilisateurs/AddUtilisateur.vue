<template>
    <main>
        <h1 class="mb-4">Inscription</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="inscrire" novalidate class="col-12 col-md-8 col-lg-6">
            <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="nom" type="text" class="form-control" :class="{ 'is-invalid': erreurs.nom }">
                <div class="invalid-feedback">{{ erreurs.nom }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Prénom</label>
                <input v-model="prenom" type="text" class="form-control" :class="{ 'is-invalid': erreurs.prenom }">
                <div class="invalid-feedback">{{ erreurs.prenom }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Email</label>
                <input v-model="email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }">
                <div class="invalid-feedback">{{ erreurs.email }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Mot de passe (8 caractères minimum)</label>
                <input v-model="mdp" type="password" class="form-control" :class="{ 'is-invalid': erreurs.mdp }">
                <div class="invalid-feedback">{{ erreurs.mdp }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Téléphone (optionnel)</label>
                <input v-model="telephone" type="text" class="form-control" :class="{ 'is-invalid': erreurs.telephone }">
                <div class="invalid-feedback">{{ erreurs.telephone }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Photo (optionnelle, jpg/png/webp/gif, 5 Mo max)</label>
                <input @change="choisirPhoto" type="file" accept="image/*" class="form-control" :class="{ 'is-invalid': erreurs.photo }">
                <div class="invalid-feedback">{{ erreurs.photo }}</div>
            </div>
            <button type="submit" class="btn btn-success me-2">S'inscrire</button>
            <button type="button" @click="router.push('/')" class="btn btn-secondary">Annuler</button>
        </form>
    </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import useUsers from '../../services/UserServices'
import { useAuthStore } from '../../stores/auth'
import { estEmailValide, estTelephoneValide, verifierImage, erreursApi, messageApi } from '../../utils/validations'

const { addUser } = useUsers()
const router = useRouter()
const auth = useAuthStore()

const nom = ref('')
const prenom = ref('')
const email = ref('')
const mdp = ref('')
const telephone = ref('')
const photo = ref(null)
const erreur = ref('')
const erreurs = ref({})

//Garder le fichier choisi
function choisirPhoto(event) {
    photo.value = event.target.files[0]
}

//Verifier les champs avant d'appeler l'API
function valider() {
    const e = {}
    if (!nom.value.trim()) e.nom = "Le nom est requis"
    if (!prenom.value.trim()) e.prenom = "Le prénom est requis"
    if (!estEmailValide(email.value)) e.email = "Email invalide"
    if (mdp.value.length < 8) e.mdp = "Le mot de passe doit avoir au moins 8 caractères"
    if (telephone.value && !estTelephoneValide(telephone.value)) e.telephone = "Numéro de téléphone invalide"
    if (photo.value && verifierImage(photo.value)) e.photo = verifierImage(photo.value)
    erreurs.value = e
    return Object.keys(e).length === 0
}

function inscrire() {
    erreur.value = ''
    if (!valider()) return

    //FormData pour envoyer les champs et la photo ensemble
    const formData = new FormData()
    formData.append('nom', nom.value)
    formData.append('prenom', prenom.value)
    formData.append('email', email.value)
    formData.append('mdp', mdp.value)
    if (telephone.value) formData.append('telephone', telephone.value)
    if (photo.value) formData.append('photo', photo.value)

    addUser(formData)
        .then(() => {
            //Si un admin ajoute un utilisateur, on retourne a la liste
            if (auth.estAdmin) router.push('/utilisateurs')
            else router.push('/connexion?inscrit=1')
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de l'inscription")
        })
}
</script>
