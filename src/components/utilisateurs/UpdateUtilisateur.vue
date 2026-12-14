<template>
    <main>
        <h1 class="mb-4">Modifier un utilisateur</h1>

        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" class="col-md-6">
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
                <label class="form-label">Nouveau mot de passe (laisser vide pour ne pas changer)</label>
                <input v-model="mdp" type="password" class="form-control">
            </div>
            <div class="mb-3">
                <label class="form-label">Téléphone</label>
                <input v-model="telephone" type="text" class="form-control">
            </div>

            <!-- Seul l'admin peut changer le role -->
            <div v-if="estAdmin" class="mb-3">
                <label class="form-label">Rôle</label>
                <select v-model="roleId" class="form-select">
                    <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.titre }}</option>
                </select>
            </div>

            <div class="mb-3">
                <label class="form-label">Photo</label>
                <div v-if="photoActuelle" class="mb-2">
                    <img :src="urlServeur + photoActuelle" alt="photo" width="80" height="80"
                        class="rounded-circle object-fit-cover">
                </div>
                <input @change="choisirPhoto" type="file" accept="image/*" class="form-control">
            </div>

            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.back()" class="btn btn-secondary">Annuler</button>
        </form>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useUsers from '../../services/UserServices'
import useRoles from '../../services/RoleServices'

const { getUserById, updateUser } = useUsers()
const { getAllRoles } = useRoles()
const router = useRouter()
const route = useRoute()

const nom = ref('')
const prenom = ref('')
const email = ref('')
const mdp = ref('')
const telephone = ref('')
const roleId = ref(null)
const photo = ref(null)
const photoActuelle = ref('')
const roles = ref([])
const erreur = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Verifier si l'utilisateur connecte est admin
const connecte = JSON.parse(localStorage.getItem('user'))
const estAdmin = connecte?.Role?.titre === 'admin'

onBeforeMount(() => {
    //Preremplir le formulaire
    getUserById(route.params.id)
        .then((data) => {
            nom.value = data.nom
            prenom.value = data.prenom
            email.value = data.email
            telephone.value = data.telephone || ''
            roleId.value = data.roleId
            photoActuelle.value = data.photo
        })
        .catch((err) => {
            erreur.value = err.response?.data?.message || "Erreur de lecture de l'utilisateur"
        })

    //La liste des roles (admin seulement)
    if (estAdmin) {
        getAllRoles().then((data) => {
            roles.value = data
        })
    }
})

//Garder le fichier choisi
function choisirPhoto(event) {
    photo.value = event.target.files[0]
}

function modifier() {
    erreur.value = ''

    //FormData pour envoyer les champs et la photo ensemble
    const formData = new FormData()
    formData.append('nom', nom.value)
    formData.append('prenom', prenom.value)
    formData.append('email', email.value)
    if (mdp.value) formData.append('mdp', mdp.value)
    if (telephone.value) formData.append('telephone', telephone.value)
    if (estAdmin && roleId.value) formData.append('roleId', roleId.value)
    if (photo.value) formData.append('photo', photo.value)

    updateUser(route.params.id, formData)
        .then(() => {
            router.push(`/utilisateurs/${route.params.id}/details`)
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de la modification"
        })
}
</script>
