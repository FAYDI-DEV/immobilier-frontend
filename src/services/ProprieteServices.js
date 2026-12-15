import http from './http'

//Services pour les routes de l'API liees aux proprietes

const useProprietes = () => {

    //Lire les proprietes d'une page (renvoie { data, pagination })
    const getAllProprietes = async (page, limit = 9) => {
        try {
            const result = await http.get(`/proprietes?page=${page}&limit=${limit}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des proprietes", err)
            throw err
        }
    }

    //Lire une propriete
    const getProprieteById = async (id) => {
        try {
            const result = await http.get(`/proprietes/${id}`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture de la propriete", err)
            throw err
        }
    }

    //Ajouter une propriete (formData contient les champs et les photos)
    const addPropriete = async (formData) => {
        try {
            const result = await http.post('/proprietes', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout de la propriete", err)
            throw err
        }
    }

    //Modifier une propriete (JSON, sans photos)
    const updatePropriete = async (id, propriete) => {
        try {
            const result = await http.put(`/proprietes/${id}`, propriete)
            return result.data
        } catch (err) {
            console.log("erreur de modification de la propriete", err)
            throw err
        }
    }

    //Supprimer une propriete
    const deletePropriete = async (id) => {
        try {
            const result = await http.delete(`/proprietes/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la propriete", err)
            throw err
        }
    }

    return {
        getAllProprietes,
        getProprieteById,
        addPropriete,
        updatePropriete,
        deletePropriete
    }
}

export default useProprietes
