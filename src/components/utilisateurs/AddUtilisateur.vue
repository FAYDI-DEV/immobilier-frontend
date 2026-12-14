<template>
    <main>
        <h1 class="mb-4">Inscription</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="inscrire" class="col-md-6">
            <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="nom" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Prénom</label>
                <input v-model="prenom" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Email</label>
                <input v-model="email" type="email" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Mot de passe (8 caractères minimum)</label>
                <input v-model="mdp" type="password" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Téléphone (optionnel)</label>
                <input v-model="telephone" type="text" class="form-control">
            </div>
            <div class="mb-3">
                <label class="form-label">Photo (optionnelle)</label>
                <input @change="choisirPhoto" type="file" accept="image/*" class="form-control">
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

const { addUser } = useUsers()
const router = useRouter()

const nom = ref('')
const prenom = ref('')
const email = ref('')
const mdp = ref('')
const telephone = ref('')
const photo = ref(null)
const erreur = ref('')

//Garder le fichier choisi
function choisirPhoto(event) {
    photo.value = event.target.files[0]
}

function inscrire() {
    erreur.value = ''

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
            const user = JSON.parse(localStorage.getItem('user'))
            if (user?.Role?.titre === 'admin') router.push('/utilisateurs')
            else router.push('/connexion?inscrit=1')
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de l'inscription"
        })
}
</script>
