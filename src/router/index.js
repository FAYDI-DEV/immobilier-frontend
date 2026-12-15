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
import TypeList from '@/components/types/TypeList.vue'
import TypeDetails from '@/components/types/TypeDetails.vue'
import AddType from '@/components/types/AddType.vue'
import UpdateType from '@/components/types/UpdateType.vue'
import ProprieteList from '@/components/proprietes/ProprieteList.vue'
import ProprieteDetails from '@/components/proprietes/ProprieteDetails.vue'
import AddPropriete from '@/components/proprietes/AddPropriete.vue'
import UpdatePropriete from '@/components/proprietes/UpdatePropriete.vue'
import VisiteList from '@/components/visites/VisiteList.vue'
import MesVisites from '@/components/visites/MesVisites.vue'
import FavoriList from '@/components/favoris/FavoriList.vue'
import AvisList from '@/components/avis/AvisList.vue'
import AddAvis from '@/components/avis/AddAvis.vue'
import UpdateAvis from '@/components/avis/UpdateAvis.vue'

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
    {
      path: '/types',
      name: 'type-list',
      component: TypeList,
    },
    {
      path: '/types/ajouter',
      name: 'type-add',
      component: AddType,
    },
    {
      path: '/types/:id/details',
      name: 'type-details',
      component: TypeDetails,
    },
    {
      path: '/types/:id/edit',
      name: 'type-update',
      component: UpdateType,
    },
    {
      path: '/proprietes',
      name: 'propriete-list',
      component: ProprieteList,
    },
    {
      path: '/proprietes/ajouter',
      name: 'propriete-add',
      component: AddPropriete,
    },
    {
      path: '/proprietes/:id/details',
      name: 'propriete-details',
      component: ProprieteDetails,
    },
    {
      path: '/proprietes/:id/edit',
      name: 'propriete-update',
      component: UpdatePropriete,
    },
    {
      path: '/visites',
      name: 'visite-list',
      component: VisiteList,
    },
    {
      path: '/mes-visites',
      name: 'mes-visites',
      component: MesVisites,
    },
    {
      path: '/favoris',
      name: 'favori-list',
      component: FavoriList,
    },
    {
      path: '/avis',
      name: 'avis-list',
      component: AvisList,
    },
    {
      path: '/proprietes/:id/avis/ajouter',
      name: 'avis-add',
      component: AddAvis,
    },
    {
      path: '/avis/:id/edit',
      name: 'avis-update',
      component: UpdateAvis,
    },
  ],
})

export default router
