import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'calculator',
      component: () => import('../views/CalculatorView.vue'),
    },
  ],
})

export default router
