import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import HomeView from '../views/HomeView.vue'
import ExploreView from '../views/ExploreView.vue'
import ProfileView from '../views/ProfileView.vue'
import AddSkillView from '../views/AddSkillView.vue'
import RequestsView from '../views/RequestsView.vue'
import NotificationsView from '../views/NotificationsView.vue'
import ConversationView from '../views/ConversationView.vue'
import AdminView from '../views/AdminView.vue'
import AuthView from '../views/AuthView.vue'
import ChatbotView from '../views/ChatbotView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/explore',
    name: 'explore',
    component: ExploreView,
  },
  {
    path: '/profile/:id',
    name: 'profile',
    component: ProfileView,
  },
  {
    path: '/auth',
    name: 'auth',
    component: AuthView,
  },
  {
    path: '/chatbot',
    name: 'chatbot',
    component: ChatbotView,
    meta: { requiresAuth: true },
  },
  {
    path: '/add-skill',
    name: 'add-skill',
    component: AddSkillView,
    meta: { requiresAuth: true },
  },
  {
    path: '/requests',
    name: 'requests',
    component: RequestsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/notifications',
    name: 'notifications',
    component: NotificationsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/conversation/:requestId',
    name: 'conversation',
    component: ConversationView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAdmin && !authStore.isAdmin()) {
    next({ name: 'home' })
  } else if (to.meta.requiresAuth && !authStore.isAuthenticated()) {
    next({ name: 'auth' })
  } else {
    next()
  }
})

export default router
