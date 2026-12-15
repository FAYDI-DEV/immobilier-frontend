<template>
    <main>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>
        <div v-if="succes" class="alert alert-success">{{ succes }}</div>

        <template v-if="propriete">
            <h1 class="mb-1">{{ propriete.titre }}</h1>
            <p class="text-muted">{{ propriete.adresse }}, {{ propriete.ville }}</p>

            <!-- Photos de la propriete -->
            <p v-if="photos.length === 0">Aucune photo.</p>
            <div class="row g-2 mb-4">
                <div v-for="photo in photos" :key="photo.id" class="col-6 col-md-4 col-lg-3">
                    <div class="card h-100">
                        <img :src="urlServeur + photo.url" alt="photo" class="card-img-top img-fluid object-fit-cover" style="height: 160px">
                        <div class="card-body p-2">
                            <!-- Modification de la legende -->
                            <form v-if="photoEnEdition === photo.id" @submit.prevent="enregistrerLegende(photo)" novalidate>
                                <input v-model="nouvelleLegende" type="text" class="form-control form-control-sm mb-1"
                                    :class="{ 'is-invalid': erreurs.nouvelleLegende }">
                                <div class="invalid-feedback">{{ erreurs.nouvelleLegende }}</div>
                                <button type="submit" class="btn btn-success btn-sm me-1">OK</button>
                                <button type="button" @click="photoEnEdition = null" class="btn btn-secondary btn-sm">Annuler</button>
                            </form>
                            <template v-else>
                                <p class="card-text small mb-1">{{ photo.legende }}</p>
                                <template v-if="peutModifier">
                                    <button @click="editerLegende(photo)" class="btn btn-primary btn-sm me-1 mb-1">Légende</button>
                                    <button @click="removePhoto(photo.id)" class="btn btn-danger btn-sm mb-1">Supprimer</button>
                                </template>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Ajouter une photo (agent de l'annonce ou admin) -->
            <form v-if="peutModifier" @submit.prevent="ajouterPhoto" novalidate class="row g-2 align-items-start mb-4">
                <div class="col-12 col-md-4">
                    <label class="form-label">Nouvelle photo (jpg/png/webp/gif, 5 Mo max)</label>
                    <input @change="choisirPhoto" type="file" accept="image/*" class="form-control" :class="{ 'is-invalid': erreurs.image }">
                    <div class="invalid-feedback">{{ erreurs.image }}</div>
                </div>
                <div class="col-12 col-md-4">
                    <label class="form-label">Légende (optionnelle)</label>
                    <input v-model="legende" type="text" class="form-control" :class="{ 'is-invalid': erreurs.legende }">
                    <div class="invalid-feedback">{{ erreurs.legende }}</div>
                </div>
                <div class="col-12 col-md-4 align-self-end">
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
            <div class="d-flex flex-wrap gap-2 mb-4">
                <template v-if="peutModifier">
                    <button @click="router.push(`/proprietes/${propriete.id}/edit`)" class="btn btn-primary">Modifier</button>
                    <button @click="removePropriete" class="btn btn-danger">Supprimer</button>
                </template>
                <button v-if="auth.estClient" @click="ajouterFavori" class="btn btn-warning">Ajouter aux favoris</button>
                <button @click="router.push('/proprietes')" class="btn btn-secondary">Retour</button>
            </div>

            <!-- Demander une visite (client) -->
            <div v-if="auth.estClient" class="card mb-4">
                <div class="card-body">
                    <h2 class="h5">Demander une visite</h2>
                    <form @submit.prevent="demanderVisite" novalidate>
                        <div class="mb-3">
                            <label class="form-label">Date et heure</label>
                            <input v-model="dateVisite" type="datetime-local" class="form-control" :class="{ 'is-invalid': erreurs.dateVisite }">
                            <div class="invalid-feedback">{{ erreurs.dateVisite }}</div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Message (optionnel, 500 caractères max)</label>
                            <textarea v-model="messageVisite" class="form-control" rows="2" :class="{ 'is-invalid': erreurs.message }"></textarea>
                            <div class="invalid-feedback">{{ erreurs.message }}</div>
                        </div>
                        <button type="submit" class="btn btn-success">Envoyer la demande</button>
                    </form>
                </div>
            </div>

            <!-- Avis -->
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h2 class="h4 mb-0">
                    Avis
                    <span v-if="noteMoyenne" class="text-warning">{{ noteMoyenne }} / 5</span>
                </h2>
                <div>
                    <button v-if="auth.estClient" @click="router.push(`/proprietes/${propriete.id}/avis/ajouter`)"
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
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import usePhotos from '../../services/PhotoServices'
import useVisites from '../../services/VisiteServices'
import useFavoris from '../../services/FavoriServices'
import useAvis from '../../services/AvisServices'
import { useAuthStore } from '../../stores/auth'
import { verifierImage, erreursApi, messageApi } from '../../utils/validations'

const { getProprieteById, deletePropriete } = useProprietes()
const { getProprietePhotos, addPhoto, updatePhoto, deletePhoto } = usePhotos()
const { addVisite } = useVisites()
const { addFavori } = useFavoris()
const { getAllAvis } = useAvis()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const propriete = ref(null)
const photos = ref([])
const avis = ref([])
const noteMoyenne = ref(null)
const erreur = ref('')
const succes = ref('')
const erreurs = ref({})

//Champs des petits formulaires
const photo = ref(null)
const legende = ref('')
const photoEnEdition = ref(null)
const nouvelleLegende = ref('')
const dateVisite = ref('')
const messageVisite = ref('')

//Adresse du serveur sans "/api" pour afficher les images
const urlServeur = import.meta.env.VITE_APP_API_URL.replace('/api', '')

//L'admin, ou l'agent qui a publie l'annonce
const peutModifier = computed(() =>
    auth.estAdmin || (auth.estAgent && propriete.value?.agentId === auth.user.id)
)

//Vider les messages avant une action
function viderMessages() {
    erreur.value = ''
    succes.value = ''
    erreurs.value = {}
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
            erreur.value = messageApi(err, "Erreur de lecture de la propriété")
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
                erreur.value = messageApi(err, "Erreur lors de la suppression")
            })
    }
}

//Photos : ajout
function choisirPhoto(event) {
    photo.value = event.target.files[0]
}

function ajouterPhoto(event) {
    viderMessages()

    //Validation avant l'envoi
    const e = {}
    if (!photo.value) e.image = "Choisissez une image"
    else if (verifierImage(photo.value)) e.image = verifierImage(photo.value)
    if (legende.value.length > 150) e.legende = "150 caractères maximum"
    erreurs.value = e
    if (Object.keys(e).length > 0) return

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
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de l'ajout de la photo")
        })
}

//Photos : modification de la legende
function editerLegende(p) {
    viderMessages()
    photoEnEdition.value = p.id
    nouvelleLegende.value = p.legende || ''
}

function enregistrerLegende(p) {
    viderMessages()
    if (nouvelleLegende.value.length > 150) {
        erreurs.value = { nouvelleLegende: "150 caractères maximum" }
        return
    }

    updatePhoto(p.id, nouvelleLegende.value)
        .then(() => {
            p.legende = nouvelleLegende.value
            photoEnEdition.value = null
            succes.value = "Légende modifiée"
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur lors de la modification de la légende")
        })
}

//Photos : suppression
function removePhoto(id) {
    if (confirm("Voulez-vous vraiment supprimer cette photo ?")) {
        deletePhoto(id)
            .then(() => {
                chargerPhotos()
            })
            .catch((err) => {
                erreur.value = messageApi(err, "Erreur lors de la suppression de la photo")
            })
    }
}

//Visite
function demanderVisite() {
    viderMessages()

    //Validation avant l'envoi
    const e = {}
    if (!dateVisite.value) e.dateVisite = "La date est requise"
    else if (new Date(dateVisite.value) <= new Date()) e.dateVisite = "La date de visite doit être dans le futur"
    if (messageVisite.value.length > 500) e.message = "500 caractères maximum"
    erreurs.value = e
    if (Object.keys(e).length > 0) return

    const visite = { proprieteId: propriete.value.id, dateVisite: dateVisite.value }
    if (messageVisite.value) visite.message = messageVisite.value

    addVisite(visite)
        .then(() => {
            succes.value = "Votre demande de visite a été envoyée."
            dateVisite.value = ''
            messageVisite.value = ''
        })
        .catch((err) => {
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la demande de visite")
        })
}

//Favoris
function ajouterFavori() {
    viderMessages()
    addFavori(propriete.value.id)
        .then(() => {
            succes.value = "Propriété ajoutée à vos favoris."
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur lors de l'ajout aux favoris")
        })
}
</script>
