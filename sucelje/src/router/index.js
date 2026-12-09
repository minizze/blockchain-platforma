import { createRouter, createWebHistory } from 'vue-router'
import ClanView from '../views/ClanView.vue'
import RecepcijaView from '../views/RecepcijaView.vue'
import VlasnikView from '../views/VlasnikView.vue'

// Tri stranice po ulogama: clan, recepcija (vlasnik ili administrator) i vlasnik.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'clan', component: ClanView },
    { path: '/recepcija', name: 'recepcija', component: RecepcijaView },
    { path: '/vlasnik', name: 'vlasnik', component: VlasnikView },
  ],
})

export default router
