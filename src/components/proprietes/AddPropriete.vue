<template>
    <main>
        <h1 class="mb-4">Ajouter une propriété</h1>

        <!-- Page reservee a l'agent et a l'admin -->
        <div v-if="!peutAjouter" class="alert alert-danger">Accès refusé : cette page est réservée aux agents et à l'administrateur.</div>

        <template v-else>
        <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

        <form @submit.prevent="ajouter" class="col-md-8">
            <div class="mb-3">
                <label class="form-label">Titre</label>
                <input v-model="titre" type="text" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Description (20 caractères minimum, optionnelle)</label>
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
            <div class="mb-3">
                <label class="form-label">Photos (10 maximum)</label>
                <input @change="choisirPhotos" type="file" accept="image/*" multiple class="form-control">
            </div>
            <button type="submit" class="btn btn-success me-2">Ajouter</button>
            <button type="button" @click="router.push('/proprietes')" class="btn btn-secondary">Annuler</button>
        </form>
        </template>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useProprietes from '../../services/ProprieteServices'
import useTypes from '../../services/TypeServices'

const { addPropriete } = useProprietes()
const { getAllTypes } = useTypes()
const router = useRouter()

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
const photos = ref([])
const types = ref([])
const erreur = ref('')

//Seuls l'agent et l'admin peuvent ajouter une propriete
const connecte = JSON.parse(localStorage.getItem('user'))
const peutAjouter = ['agent', 'admin'].includes(connecte?.Role?.titre)

//Remplir la liste des types
onMounted(() => {
    if (!peutAjouter) return

    getAllTypes(1, 100).then((result) => {
        types.value = result.data
    })
})

//Garder les fichiers choisis
function choisirPhotos(event) {
    photos.value = event.target.files
}

function ajouter() {
    erreur.value = ''
    if (photos.value.length > 10) {
        erreur.value = "Vous pouvez envoyer 10 photos maximum"
        return
    }

    //FormData pour envoyer les champs et les photos ensemble
    const formData = new FormData()
    formData.append('titre', titre.value)
    formData.append('prix', prix.value)
    formData.append('adresse', adresse.value)
    formData.append('ville', ville.value)
    formData.append('statut', statut.value)
    formData.append('typeId', typeId.value)
    //Champs optionnels : envoyes seulement s'ils sont remplis
    if (description.value) formData.append('description', description.value)
    if (superficie.value !== '') formData.append('superficie', superficie.value)
    if (chambres.value !== '') formData.append('chambres', chambres.value)
    if (sallesBain.value !== '') formData.append('sallesBain', sallesBain.value)
    for (const photo of photos.value) {
        formData.append('photos', photo)
    }

    addPropriete(formData)
        .then((data) => {
            router.push(`/proprietes/${data.id}/details`)
        })
        .catch((err) => {
            //Afficher le message de validation renvoye par l'API
            erreur.value = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || "Erreur lors de l'ajout"
        })
}
</script>
