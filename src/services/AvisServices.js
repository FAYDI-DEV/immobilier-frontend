import http from './http'

//Services pour les routes de l'API liees aux avis

const useAvis = () => {

    //Lire les avis d'une page, filtre optionnel par propriete
    //Renvoie { data, pagination, noteMoyenne }
    const getAllAvis = async (page, proprieteId) => {
        try {
            let url = `/avis?page=${page}`
            if (proprieteId) url += `&proprieteId=${proprieteId}`
            const result = await http.get(url)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des avis", err)
            throw err
        }
    }

    //Lire un avis
    const getAvisById = async (id) => {
        try {
            const result = await http.get(`/avis/${id}`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture de l'avis", err)
            throw err
        }
    }

    //Ajouter un avis
    const addAvis = async (avis) => {
        try {
            const result = await http.post('/avis', avis)
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout de l'avis", err)
            throw err
        }
    }

    //Modifier un avis
    const updateAvis = async (id, avis) => {
        try {
            const result = await http.put(`/avis/${id}`, avis)
            return result.data
        } catch (err) {
            console.log("erreur de modification de l'avis", err)
            throw err
        }
    }

    //Supprimer un avis
    const deleteAvis = async (id) => {
        try {
            const result = await http.delete(`/avis/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de l'avis", err)
            throw err
        }
    }

    return {
        getAllAvis,
        getAvisById,
        addAvis,
        updateAvis,
        deleteAvis
    }
}

export default useAvis
