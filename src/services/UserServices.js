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

    return {
        login
    }
}

export default useUsers