<template>
    <main>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>
        <div v-if="succes" class="alert alert-success">{{ succes }}</div>

        <template v-if="propriete">
            <h1 class="mb-1">{{ propriete.titre }}</h1>
            <p class="text-muted">{{ propriete.adresse }}, {{ propriete.ville }}</p>

            <!-- Photos de la propriete -->
            <div class="row g-2 mb-4">
                <p v-if="photos.length === 0">Aucune photo.</p>
                <div v-for="photo in photos" :key="photo.id" class="col-md-3">
                    <div class="card h-100">
                        <img :src="urlServeur + photo.url" alt="photo" class="card-img-top object-fit-cover" style="height: 160px">
                        <div class="card-body p-2">
                            <p class="card-text small mb-1">{{ photo.legende }}</p>
                            <button v-if="peutModifier()" @click="removePhoto(photo.id)" class="btn btn-danger btn-sm">Supprimer</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Ajouter une photo (agent de l'annonce ou admin) -->
            <form v-if="peutModifier()" @submit.prevent="ajouterPhoto" class="row g-2 align-items-end mb-4">
                <div class="col-md-4">
                    <label class="form-label">Nouvelle photo</label>
                    <input @change="choisirPhoto" type="file" accept="image/*" class="form-control" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label">Légende (optionnelle)</label>
                    <input v-model="legende" type="text" class="form-control">
                </div>
                <div class="col-md-4">
                    <button type="submit" class="btn btn-success">Ajouter la photo</button>
                </div>
            </form>

            <!-- Informations -->
            <div class="card mb-4">
                <div class="card-body">
                    <p class="fs-4 fw-bold">{{ Number(propriete.prix).toLocaleString('fr-CA') }} $</p>
                    <p><span class="badge bg-info text-dark">{{ propriete.statut }}</span></p>
                    <p><strong>Type :</strong> {{ propriete.TypePropriete?.nom }}</p>
                    <p><strong>Superficie :</strong> {{ propriete.superficie || '-' }} pi²</p>
                    <p><strong>Chambres :</strong> {{ propriete.chambres }} &nbsp; <strong>Salles de bain :</strong> {{ propriete.sallesBain }}</p>
                    <p><strong>Description :</strong> {{ propriete.description || '-' }}</p>
                    <p class="mb-0"><strong>Agent :</strong> {{ propriete.agent?.prenom }} {{ propriete.agent?.nom }}
                        ({{ propriete.agent?.email }}<span v-if="propriete.agent?.telephone">, {{ propriete.agent.telephone }}</span>)</p>
                </div>
            </div>

            <!-- Boutons -->
            <div class="mb-4">
                <template v-if="peutModifier()">
                    <button @click="router.push(`/proprietes/${propriete.id}/edit`)" class="btn btn-primary me-2">Modifier</button>
                    <button @click="removePropriete" class="btn btn-danger me-2">Supprimer</button>
                </template>
                <button v-if="estClient" @click="ajouterFavori" class="btn btn-warning me-2">Ajouter aux favoris</button>
                <button @click="router.push('/proprietes')" class="btn btn-secondary">Retour</button>
            </div>

            <!-- Demander une visite (client) -->
            <div v-if="estClient" class="card mb-4">
                <div class="card-body">
                    <h2 class="h5">Demander une visite</h2>
                    <form @submit.prevent="demanderVisite">
                        <div class="mb-3">
                            <label class="form-label">Date et heure</label>
                            <input v-model="dateVisite" type="datetime-local" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Message (optionnel)</label>
                            <textarea v-model="messageVisite" class="form-control" rows="2"></textarea>
                        </div>
                        <button type="submit" class="btn btn-success">Envoyer la demande</button>
                    </form>
                </div>
            </div>

            <!-- Avis -->
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h2 class="h4 mb-0">
                    Avis
                    <span v-if="noteMoyenne" class="text-warning">{{ noteMoyenne }} / 5</span>
                </h2>
                <div>
                    <button v-if="estClient" @click="router.push(`/proprietes/${propriete.id}/avis/ajouter`)"
                        class="btn btn-success btn-sm me-2">Donner un avis</button>
                    <button @click="router.push(`/avis?proprieteId=${propriete.id}`)" class="btn btn-outline-secondary btn-sm">Tous les avis</button>
                </div>
            </div>
            <p v-if="avis.length === 0">Aucun avis pour cette propriété.</p>
            <div v-for="a in avis" :key="a.id" class="card mb-2">
                <div class="card-body py-2">
                    <strong>{{ a.auteur?.prenom }} {{ a.auteur?.nom }}</strong>
                    <span class="text-warning ms-2">{{ '★'.repeat(a.note) }}{{ '☆'.repeat(5 - a.note) }}</span>
                    <p class="mb-0">{{ a.commentaire }}</p>
                </div>
            </div>
        </template>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import usePhotos from '../../services/PhotoServices'
import useVisites from '../../services/VisiteServices'
import useFavoris from '../../services/FavoriServices'
import useAvis from '../../services/AvisServices'

const { getProprieteById, deletePropriete } = useProprietes()
const { getProprietePhotos, addPhoto, deletePhoto } = usePhotos()
const { addVisite } = useVisites()
const { addFavori } = useFavoris()
const { getAllAvis } = useAvis()
const router = useRouter()
const route = useRoute()

const propriete = ref(null)
const photos = ref([])
const avis = ref([])
const noteMoyenne = ref(null)
const erreur = ref('')
const succes = ref('')

//Champs des petits formulaires
const photo = ref(null)
const legende = ref('')
const dateVisite = ref('')
const messageVisite = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//Utilisateur connecte et son role
const connecte = JSON.parse(localStorage.getItem('user'))
const role = connecte?.Role?.titre
const estClient = role === 'client'

//L'admin, ou l'agent qui a publie l'annonce
function peutModifier() {
    return role === 'admin' || (role === 'agent' && propriete.value?.agentId === connecte.id)
}

//Message d'erreur renvoye par l'API
function messageErreur(err, defaut) {
    return err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || defaut
}

function chargerPhotos() {
    getProprietePhotos(route.params.id).then((data) => {
        photos.value = data
    })
}

function chargerAvis() {
    getAllAvis(1, route.params.id).then((result) => {
        avis.value = result.data
        noteMoyenne.value = result.noteMoyenne
    })
}

onMounted(() => {
    getProprieteById(route.params.id)
        .then((data) => {
            propriete.value = data
        })
        .catch((err) => {
            erreur.value = messageErreur(err, "Erreur de lecture de la propriété")
        })
    chargerPhotos()
    chargerAvis()
})

function removePropriete() {
    if (confirm("Voulez-vous vraiment supprimer cette propriété ?")) {
        deletePropriete(route.params.id)
            .then(() => {
                router.push('/proprietes')
            })
            .catch((err) => {
                erreur.value = messageErreur(err, "Erreur lors de la suppression")
            })
    }
}

//Photos
function choisirPhoto(event) {
    photo.value = event.target.files[0]
}

function ajouterPhoto(event) {
    erreur.value = ''
    succes.value = ''
    const formData = new FormData()
    formData.append('image', photo.value)
    formData.append('proprieteId', route.params.id)
    if (legende.value) formData.append('legende', legende.value)

    addPhoto(formData)
        .then(() => {
            succes.value = "Photo ajoutée"
            legende.value = ''
            photo.value = null
            event.target.reset() //vider le formulaire
            chargerPhotos()
        })
        .catch((err) => {
            erreur.value = messageErreur(err, "Erreur lors de l'ajout de la photo")
        })
}

function removePhoto(id) {
    if (confirm("Voulez-vous vraiment supprimer cette photo ?")) {
        deletePhoto(id)
            .then(() => {
                chargerPhotos()
            })
            .catch((err) => {
                erreur.value = messageErreur(err, "Erreur lors de la suppression de la photo")
            })
    }
}

//Visite
function demanderVisite() {
    erreur.value = ''
    succes.value = ''
    const visite = { proprieteId: propriete.value.id, dateVisite: dateVisite.value }
    if (messageVisite.value) visite.message = messageVisite.value

    addVisite(visite)
        .then(() => {
            succes.value = "Votre demande de visite a été envoyée."
            dateVisite.value = ''
            messageVisite.value = ''
        })
        .catch((err) => {
            erreur.value = messageErreur(err, "Erreur lors de la demande de visite")
        })
}

//Favoris
function ajouterFavori() {
    erreur.value = ''
    succes.value = ''
    addFavori(propriete.value.id)
        .then(() => {
            succes.value = "Propriété ajoutée à vos favoris."
        })
        .catch((err) => {
            erreur.value = messageErreur(err, "Erreur lors de l'ajout aux favoris")
        })
}
</script>
