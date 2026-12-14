import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import RoleList from '@/components/roles/RoleList.vue'
import AddRole from '@/components/roles/AddRole.vue'
import RoleDetails from '@/components/roles/RoleDetails.vue'
import UpdateRole from '@/components/roles/UpdateRole.vue'
import UtilisateurList from '@/components/utilisateurs/UtilisateurList.vue'
import UtilisateurDetails from '@/components/utilisateurs/UtilisateurDetails.vue'
import AddUtilisateur from '@/components/utilisateurs/AddUtilisateur.vue'
import UpdateUtilisateur from '@/components/utilisateurs/UpdateUtilisateur.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/connexion',
      name: 'connexion',
      component: LoginView,
    },
    {
      path: '/roles',
      name: 'role-list',
      component: RoleList,
    },
    {
      path: '/roles/ajouter',
      name: 'role-add',
      component: AddRole,
    },
    {
      path: '/roles/:id/details',
      name: 'role-details',
      component: RoleDetails,
    },
    {
      path: '/roles/:id/edit',
      name: 'role-update',
      component: UpdateRole,
    },
    {
      path: '/utilisateurs',
      name: 'utilisateur-list',
      component: UtilisateurList,
    },
    {
      path: '/utilisateurs/:id/details',
      name: 'utilisateur-details',
      component: UtilisateurDetails,
    },
    {
      path: '/inscription',
      name: 'inscription',
      component: AddUtilisateur,
    },
    {
      path: '/utilisateurs/:id/edit',
      name: 'utilisateur-update',
      component: UpdateUtilisateur,
    },
  ],
})

export default router
