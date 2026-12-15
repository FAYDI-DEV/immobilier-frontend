import http from './http'

//Services pour les routes de l'API liees aux visites

const useVisites = () => {

    //Toutes les visites (agent ou admin), renvoie { data, pagination }
    const getAllVisites = async (page) => {
        try {
            const result = await http.get(`/visites?page=${page}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des visites", err)
            throw err
        }
    }

    //Les visites du client connecte, renvoie { data, pagination }
    const getMesVisites = async (page) => {
        try {
            const result = await http.get(`/visites/mes-visites?page=${page}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de mes visites", err)
            throw err
        }
    }

    //Demander une visite
    const addVisite = async (visite) => {
        try {
            const result = await http.post('/visites', visite)
            return result.data.data
        } catch (err) {
            console.log("erreur de demande de visite", err)
            throw err
        }
    }

    //Changer le statut d'une visite
    const updateStatutVisite = async (id, statut) => {
        try {
            const result = await http.put(`/visites/${id}/statut`, { statut })
            return result.data.data
        } catch (err) {
            console.log("erreur de changement de statut", err)
            throw err
        }
    }

    //Supprimer une visite
    const deleteVisite = async (id) => {
        try {
            const result = await http.delete(`/visites/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la visite", err)
            throw err
        }
    }

    return {
        getAllVisites,
        getMesVisites,
        addVisite,
        updateStatutVisite,
        deleteVisite
    }
}

export default useVisites
