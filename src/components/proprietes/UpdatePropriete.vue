<template>
    <main>
        <h1 class="mb-4">Modifier une propriété</h1>

        <!-- Page reservee a l'agent et a l'admin -->
        <div v-if="!peutModifier" class="alert alert-danger">Accès refusé : cette page est réservée aux agents et à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" novalidate class="col-12 col-lg-8">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" :class="{ 'is-invalid': erreurs.titre }">
                <div class="invalid-feedback">{{ erreurs.titre }}</div>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (20 caractères minimum)</label>
                <textarea v-model="description" class="form-control" rows="3" :class="{ 'is-invalid': erreurs.description }"></textarea>
                <div class="invalid-feedback">{{ erreurs.description }}</div>
            </div>
            <div class="row">
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Prix ($)</label>
                    <input v-model="prix" type="number" min="1" step="0.01" class="form-control" :class="{ 'is-invalid': erreurs.prix }">
                    <div class="invalid-feedback">{{ erreurs.prix }}</div>
                </div>
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Superficie (pi², optionnelle)</label>
                    <input v-model="superficie" type="number" min="1" class="form-control" :class="{ 'is-invalid': erreurs.superficie }">
                    <div class="invalid-feedback">{{ erreurs.superficie }}</div>
                </div>
            </div>
            <div class="row">
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Adresse</label>
                    <input v-model="adresse" type="text" class="form-control" :class="{ 'is-invalid': erreurs.adresse }">
                    <div class="invalid-feedback">{{ erreurs.adresse }}</div>
                </div>
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Ville</label>
                    <input v-model="ville" type="text" class="form-control" :class="{ 'is-invalid': erreurs.ville }">
                    <div class="invalid-feedback">{{ erreurs.ville }}</div>
                </div>
            </div>
            <div class="row">
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Chambres</label>
                    <input v-model="chambres" type="number" min="0" class="form-control" :class="{ 'is-invalid': erreurs.chambres }">
                    <div class="invalid-feedback">{{ erreurs.chambres }}</div>
                </div>
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Salles de bain</label>
                    <input v-model="sallesBain" type="number" min="0" class="form-control" :class="{ 'is-invalid': erreurs.sallesBain }">
                    <div class="invalid-feedback">{{ erreurs.sallesBain }}</div>
                </div>
            </div>
            <div class="row">
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Statut</label>
                    <select v-model="statut" class="form-select" :class="{ 'is-invalid': erreurs.statut }">
                        <option value="a vendre">À vendre</option>
                        <option value="a louer">À louer</option>
                        <option value="vendue">Vendue</option>
                        <option value="louee">Louée</option>
                    </select>
                    <div class="invalid-feedback">{{ erreurs.statut }}</div>
                </div>
                <div class="col-12 col-md-6 mb-3">
                    <label class="form-label">Type</label>
                    <select v-model="typeId" class="form-select" :class="{ 'is-invalid': erreurs.typeId }">
                        <option value="">-- Choisir un type --</option>
                        <option v-for="type in types" :key="type.id" :value="type.id">{{ type.nom }}</option>
                    </select>
                    <div class="invalid-feedback">{{ erreurs.typeId }}</div>
                </div>
            </div>
            <p class="text-muted">Pour gérer les photos, utilisez la page de détails de la propriété.</p>
            <button type="submit" class="btn btn-primary me-2">Enregistrer</button>
            <button type="button" @click="router.push(`/proprietes/${route.params.id}/details`)" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import useTypes from '../../services/TypeServices'
import { useAuthStore } from '../../stores/auth'
import { erreursApi, messageApi } from '../../utils/validations'

const { getProprieteById, updatePropriete } = useProprietes()
const { getAllTypes } = useTypes()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const titre = ref('')
const description = ref('')
const prix = ref('')
const adresse = ref('')
const ville = ref('')
const superficie = ref('')
const chambres = ref('')
const sallesBain = ref('')
const statut = ref('a vendre')
const typeId = ref('')
const types = ref([])
const erreur = ref('')
const erreurs = ref({})

//Seuls l'agent et l'admin peuvent modifier (l'API verifie que c'est son annonce)
const peutModifier = computed(() => auth.estAgent || auth.estAdmin)

onMounted(() => {
    if (!peutModifier.value) return

    //Preremplir le formulaire
    getProprieteById(route.params.id)
        .then((data) => {
            titre.value = data.titre
            description.value = data.description || ''
            prix.value = data.prix
            adresse.value = data.adresse
            ville.value = data.ville
            superficie.value = data.superficie ?? ''
            chambres.value = data.chambres ?? ''
            sallesBain.value = data.sallesBain ?? ''
            statut.value = data.statut
            typeId.value = data.typeId
        })
        .catch((err) => {
            erreur.value = messageApi(err, "Erreur de lecture de la propriété")
        })

    //Remplir la liste des types
    getAllTypes(1, 100).then((result) => {
        types.value = result.data
    })
})

//Verifier les champs avant d'appeler l'API (memes regles que l'API)
function valider() {
    const e = {}
    if (!titre.value.trim()) e.titre = "Le titre est requis"
    if (description.value && description.value.length < 20) e.description = "Il faut au moins 20 caractères"
    if (prix.value === '' || Number(prix.value) <= 0) e.prix = "Le prix doit être un nombre positif"
    if (!adresse.value.trim()) e.adresse = "L'adresse est requise"
    if (!ville.value.trim()) e.ville = "La ville est requise"
    if (superficie.value !== '' && (!Number.isInteger(Number(superficie.value)) || Number(superficie.value) <= 0))
        e.superficie = "La superficie doit être un entier positif"
    if (chambres.value !== '' && (!Number.isInteger(Number(chambres.value)) || Number(chambres.value) < 0))
        e.chambres = "Nombre de chambres invalide"
    if (sallesBain.value !== '' && (!Number.isInteger(Number(sallesBain.value)) || Number(sallesBain.value) < 0))
        e.sallesBain = "Nombre de salles de bain invalide"
    if (!typeId.value) e.typeId = "Choisissez un type"
    erreurs.value = e
    return Object.keys(e).length === 0
}

function modifier() {
    erreur.value = ''
    if (!valider()) return

    //Ici pas de photo : on envoie un objet JSON
    const propriete = {
        titre: titre.value,
        prix: prix.value,
        adresse: adresse.value,
        ville: ville.value,
        statut: statut.value,
        typeId: typeId.value
    }
    //Champs optionnels : envoyes seulement s'ils sont remplis
    if (description.value) propriete.description = description.value
    if (superficie.value !== '') propriete.superficie = superficie.value
    if (chambres.value !== '') propriete.chambres = chambres.value
    if (sallesBain.value !== '') propriete.sallesBain = sallesBain.value

    updatePropriete(route.params.id, propriete)
        .then(() => {
            router.push(`/proprietes/${route.params.id}/details`)
        })
        .catch((err) => {
            //Afficher les erreurs renvoyees par l'API
            erreurs.value = erreursApi(err)
            erreur.value = messageApi(err, "Erreur lors de la modification")
        })
}
</script>
