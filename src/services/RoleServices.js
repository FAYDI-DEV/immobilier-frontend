import http from './http'

//Services pour les routes de l'API liees aux roles

const useRoles = () => {

    //Lire tous les roles
    const getAllRoles = async () => {
        try {
            const result = await http.get('/roles')
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture des roles", err)
            throw err
        }
    }

    //Lire un role
    const getRoleById = async (id) => {
        try {
            const result = await http.get(`/roles/${id}`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture du role", err)
            throw err
        }
    }

    //Ajouter un role
    const addRole = async (role) => {
        try {
            const result = await http.post('/roles', role)
            return result.data.data
        } catch (err) {
            console.log("erreur d'ajout du role", err)
            throw err
        }
    }

    //Modifier un role
    const updateRole = async (id, role) => {
        try {
            const result = await http.put(`/roles/${id}`, role)
            return result.data
        } catch (err) {
            console.log("erreur de modification du role", err)
            throw err
        }
    }

    //Supprimer un role
    const deleteRole = async (id) => {
        try {
            const result = await http.delete(`/roles/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression du role", err)
            throw err
        }
    }

    //Les utilisateurs d'un role
    const getRoleUtilisateurs = async (id) => {
        try {
            const result = await http.get(`/roles/${id}/utilisateurs`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture des utilisateurs du role", err)
            throw err
        }
    }

    return {
        getAllRoles,
        getRoleById,
        addRole,
        updateRole,
        deleteRole,
        getRoleUtilisateurs
    }
}

export default useRoles