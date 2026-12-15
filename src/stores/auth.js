import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import useUsers from '../services/UserServices'

//Store de l'utilisateur connecte (partage par toutes les pages)
export const useAuthStore = defineStore('auth', () => {

    //State : lu depuis localStorage au depart
    const user = ref(JSON.parse(localStorage.getItem('user')))
    const token = ref(localStorage.getItem('token'))

    //Getters
    const estConnecte = computed(() => !!token.value && !!user.value)
    const role = computed(() => user.value?.Role?.titre || '')
    const estAdmin = computed(() => role.value === 'admin')
    const estAgent = computed(() => role.value === 'agent')
    const estClient = computed(() => role.value === 'client')

    //Actions
    //Connexion : appelle l'API puis garde le token et l'utilisateur
    async function login(email, mdp) {
        const { login: loginApi } = useUsers()
        const data = await loginApi(email, mdp)
        token.value = data.token
        user.value = data.user
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
    }

    //Mettre a jour l'utilisateur (ex. apres modification de son profil)
    function majUser(data) {
        user.value = data
        localStorage.setItem('user', JSON.stringify(data))
    }

    //Deconnexion : on vide tout
    function logout() {
        token.value = null
        user.value = null
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }

    return { user, token, estConnecte, role, estAdmin, estAgent, estClient, login, majUser, logout }
})
