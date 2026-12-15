<template>
    <main>
        <h1 class="mb-4">Modifier une propriété</h1>

        <!-- Page reservee a l'agent et a l'admin -->
        <div v-if="!peutModifier" class="alert alert-danger">Accès refusé : cette page est réservée aux agents et à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="modifier" class="col-md-8">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (20 caractères minimum)</label>
                <textarea v-model="description" class="form-control" rows="3"></textarea>
            </div>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label">Prix ($)</label>
                    <input v-model="prix" type="number" min="1" step="0.01" class="form-control" required>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label">Superficie (pi²)</label>
                    <input v-model="superficie" type="number" min="1" class="form-control">
                </div>
            </div>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label">Adresse</label>
                    <input v-model="adresse" type="text" class="form-control" required>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label">Ville</label>
                    <input v-model="ville" type="text" class="form-control" required>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label">Chambres</label>
                    <input v-model="chambres" type="number" min="0" class="form-control">
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label">Salles de bain</label>
                    <input v-model="sallesBain" type="number" min="0" class="form-control">
                </div>
            </div>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label">Statut</label>
                    <select v-model="statut" class="form-select">
                        <option value="a vendre">À vendre</option>
                        <option value="a louer">À louer</option>
                        <option value="vendue">Vendue</option>
                        <option value="louee">Louée</option>
                    </select>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label">Type</label>
                    <select v-model="typeId" class="form-select" required>
                        <option v-for="type in types" :key="type.id" :value="type.id">{{ type.nom }}</option>
                    </select>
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
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import useTypes from '../../services/TypeServices'

const { getProprieteById, updatePropriete } = useProprietes()
const { getAllTypes } = useTypes()
const router = useRouter()
const route = useRoute()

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

//Seuls l'agent et l'admin peuvent modifier (l'API verifie que c'est son annonce)
const connecte = JSON.parse(localStorage.getItem('user'))
const peutModifier = ['agent', 'admin'].includes(connecte?.Role?.titre)

onMounted(() => {
    if (!peutModifier) return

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
            erreur.value = err.response?.data?.message || "Erreur de lecture de la propriété"
        })

    //Remplir la liste des types
    getAllTypes(1, 100).then((result) => {
        types.value = result.data
    })
})

function modifier() {
    erreur.value = ''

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
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de la modification"
        })
}
</script>
