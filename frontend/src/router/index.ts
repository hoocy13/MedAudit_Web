import { createRouter, createWebHistory } from 'vue-router'
import AuditDashboard from '../views/AuditDashboard.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'AuditDashboard',
      component: AuditDashboard,
    },
  ],
})

export default router
