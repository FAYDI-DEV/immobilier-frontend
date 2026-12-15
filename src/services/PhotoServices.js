import http from './http'

//Services pour les routes de l'API liees aux photos

const usePhotos = () => {

    //Les photos d'une propriete
    const getProprietePhotos = async (proprieteId) => {
        try {
            const result = await http.get(`/proprietes/${proprieteId}/photos`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture des photos", err)
            throw err
        }
    }

    //Ajouter une photo (formData contient image, legende et proprieteId)
    const addPhoto = async (formData) => {
        try {
            const result = await http.post('/photos', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout de la photo", err)
            throw err
        }
    }

    //Modifier la legende d'une photo
    const updatePhoto = async (id, legende) => {
        try {
            const result = await http.put(`/photos/${id}`, { legende })
            return result.data.data
        } catch (err) {
            console.log("erreur de modification de la photo", err)
            throw err
        }
    }

    //Supprimer une photo
    const deletePhoto = async (id) => {
        try {
            const result = await http.delete(`/photos/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la photo", err)
            throw err
        }
    }

    return {
        getProprietePhotos,
        addPhoto,
        updatePhoto,
        deletePhoto
    }
}

export default usePhotos
