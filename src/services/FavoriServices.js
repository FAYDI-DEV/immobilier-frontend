import http from './http'

//Services pour les routes de l'API liees aux favoris

const useFavoris = () => {

    //Mes favoris, renvoie { data, pagination }
    const getMesFavoris = async (page) => {
        try {
            const result = await http.get(`/favoris?page=${page}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des favoris", err)
            throw err
        }
    }

    //Ajouter une propriete aux favoris
    const addFavori = async (proprieteId) => {
        try {
            const result = await http.post('/favoris', { proprieteId })
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout aux favoris", err)
            throw err
        }
    }

    //Retirer une propriete des favoris (id de la PROPRIETE)
    const deleteFavori = async (proprieteId) => {
        try {
            const result = await http.delete(`/favoris/${proprieteId}`)
            return result.data
        } catch (err) {
            console.log("erreur de retrait des favoris", err)
            throw err
        }
    }

    return {
        getMesFavoris,
        addFavori,
        deleteFavori
    }
}

export default useFavoris
