<template>
    <main>
        <h1 class="mb-4">Modifier un utilisateur</h1>

        <!-- Page reservee aux utilisateurs connectes -->
        <div v-if="!auth.estConnecte" class="alert alert-danger">Accès refusé : connectez-vous pour modifier un profil.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" novalidate class="col-12 col-md-8 col-lg-6">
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
                <label class="form-label">Nouveau mot de passe (laisser vide pour ne pas changer)</label>
                <input v-model="mdp" type="password" class="form-control" :class="{ 'is-invalid': erreurs.mdp }">
                <div class="invalid-feedback">{{ erreurs.mdp }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Téléphone</label>
                <input v-model="telephone" type="text" class="form-control" :class="{ 'is-invalid': erreurs.telephone }">
                <div class="invalid-feedback">{{ erreurs.telephone }}</div>
            </div>

            <!-- Seul l'admin peut changer le role -->
            <div v-if="auth.estAdmin" class="mb-3">
                <label class="form-label">Rôle</label>
                <select v-model="roleId" class="form-select" :class="{ 'is-invalid': erreurs.roleId }">
                    <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.titre }}</option>
                </select>
                <div class="invalid-feedback">{{ erreurs.roleId }}</div>
            </div>

            <div class="mb-3">
                <label class="form-label">Photo (jpg/png/webp/gif, 5 Mo max)</label>
                <div v-if="photoActuelle" class="mb-2">
                    <img :src="urlServeur + photoActuelle" alt="photo" width="80" height="80"
                        class="rounded-circle object-fit-cover">
                </div>
                <input @change="choisirPhoto" type="file" accept="image/*" class="form-control" :class="{ 'is-invalid': erreurs.photo }">
                <div class="invalid-feedback">{{ erreurs.photo }}</div>
            </div>

            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.back()" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useUsers from '../../services/UserServices'
import useRoles from '../../services/RoleServices'
import { useAuthStore } from '../../stores/auth'
import { estEmailValide, estTelephoneValide, verifierImage, erreursApi, messageApi } from '../../utils/validations'

const { getUserById, updateUser } = useUsers()
const { getAllRoles } = useRoles()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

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
const erreurs = ref({})

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

onBeforeMount(() => {
    if (!auth.estConnecte) return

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
            erreur.value = messageApi(err, "Erreur de lecture de l'utilisateur")
        })

    //La liste des roles (admin seulement)
    if (auth.estAdmin) {
        getAllRoles().then((data) => {
            roles.value = data
        })
    }
})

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
    if (mdp.value && mdp.value.length < 8) e.mdp = "Le mot de passe doit avoir au moins 8 caractères"
    if (telephone.value && !estTelephoneValide(telephone.value)) e.telephone = "Numéro de téléphone invalide"
    if (photo.value && verifierImage(photo.value)) e.photo = verifierImage(photo.value)
    erreurs.value = e
    return Object.keys(e).length === 0
}

function modifier() {
    erreur.value = ''
    if (!valider()) return

    //FormData pour envoyer les champs et la photo ensemble
    const formData = new FormData()
    formData.append('nom', nom.value)
    formData.append('prenom', prenom.value)
    formData.append('email', email.value)
    if (mdp.value) formData.append('mdp', mdp.value)
    if (telephone.value) formData.append('telephone', telephone.value)
    if (auth.estAdmin && roleId.value) formData.append('roleId', roleId.value)
    if (photo.value) formData.append('photo', photo.value)

    updateUser(route.params.id, formData)
        .then(() => {
            //Si on modifie son propre profil, on met a jour le store (menu)
            if (auth.user.id === Number(route.params.id)) {
                getUserById(route.params.id).then((data) => auth.majUser(data))
            }
            router.push(`/utilisateurs/${route.params.id}/details`)
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la modification")
        })
}
</script>
