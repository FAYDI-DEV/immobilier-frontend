import http from './http'

//Services pour les routes de l'API liees aux types de propriete

const useTypes = () => {

    //Lire les types d'une page (renvoie { data, pagination })
    const getAllTypes = async (page, limit = 10) => {
        try {
            const result = await http.get(`/types?page=${page}&limit=${limit}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des types", err)
            throw err
        }
    }

    //Lire un type
    const getTypeById = async (id) => {
        try {
            const result = await http.get(`/types/${id}`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture du type", err)
            throw err
        }
    }

    //Les proprietes d'un type
    const getTypeProprietes = async (id) => {
        try {
            const result = await http.get(`/types/${id}/proprietes`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture des proprietes du type", err)
            throw err
        }
    }

    //Ajouter un type (formData contient les champs et l'image)
    const addType = async (formData) => {
        try {
            const result = await http.post('/types', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout du type", err)
            throw err
        }
    }

    //Modifier un type (formData contient les champs et l'image)
    const updateType = async (id, formData) => {
        try {
            const result = await http.put(`/types/${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data
        } catch (err) {
            console.log("erreur de modification du type", err)
            throw err
        }
    }

    //Supprimer un type
    const deleteType = async (id) => {
        try {
            const result = await http.delete(`/types/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression du type", err)
            throw err
        }
    }

    return {
        getAllTypes,
        getTypeById,
        getTypeProprietes,
        addType,
        updateType,
        deleteType
    }
}

export default useTypes
