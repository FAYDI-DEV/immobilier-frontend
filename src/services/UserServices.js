import http from "./http"

//Services pour les routes de l'API liees aux utilisateurs

const useUsers = () => {

    //Connexion : envoie l'email et le mot de passe, recoit le token
    const login = async (email, mdp) => {
        try {
            const result = await http.post('/login', { email, mdp })
            return result.data.data
        } catch (err) {
            console.log("erreur de connexion", err)
            throw err
        }
    }

    //Lire les utilisateurs d'une page (renvoie { data, pagination })
    const getAllUsers = async (page) => {
        try {
            const result = await http.get(`/utilisateurs?page=${page}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture des utilisateurs", err)
            throw err
        }
    }

    //Lire un utilisateur
    const getUserById = async (id) => {
        try {
            const result = await http.get(`/utilisateurs/${id}`)
            return result.data.data
        } catch (err) {
            console.log("erreur de lecture de l'utilisateur", err)
            throw err
        }
    }

    //Inscription (formData contient les champs et la photo)
    const addUser = async (formData) => {
        try {
            const result = await http.post('/utilisateurs', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data.data
        } catch (err) {
            console.log("erreur d'inscription", err)
            throw err
        }
    }

    //Modifier un utilisateur (formData contient les champs et la photo)
    const updateUser = async (id, formData) => {
        try {
            const result = await http.put(`/utilisateurs/${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            return result.data
        } catch (err) {
            console.log("erreur de modification de l'utilisateur", err)
            throw err
        }
    }

    //Supprimer un utilisateur
    const deleteUser = async (id) => {
        try {
            const result = await http.delete(`/utilisateurs/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de l'utilisateur", err)
            throw err
        }
    }

    return {
        login,
        getAllUsers,
        getUserById,
        addUser,
        updateUser,
        deleteUser
    }
}

export default useUsers
