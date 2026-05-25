import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'calculator',
      component: () => import('../views/CalculatorView.vue'),
    },
    {
      path: '/scm',
      name: 'scm',
      component: () => import('../views/ScmView.vue'),
    },
    {
      path: '/fitting',
      name: 'fitting',
      component: () => import('../views/ScmFittingView.vue'),
    },
  ],
})

export default router
