import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

const Login = () => import('@/pages/Login')
const MentorsViva = () => import('@/pages/mentor/VivaDashboard')
const CreateSession = () => import('@/pages/mentor/VivaSessionForm')
const VivaResults = () => import('@/pages/mentor/VivaResults')
const StudentLobby = () => import('@/pages/student/VivaLobby')
const AIVivaSession = () => import('@/pages/student/AIVivaSession')
const StudentResult = () => import('@/pages/student/VivaResult')

const router = new Router({
  mode: 'history',
  routes: [
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { title: 'Sign In' }
    },
    {
      path: '/',
      redirect: '/viva/student'
    },
    {
      path: '/viva',
      name: 'viva-dashboard',
      component: MentorsViva,
      meta: { title: 'Viva Dashboard', requiresAuth: true }
    },
    {
      path: '/viva/create',
      name: 'viva-create',
      component: CreateSession,
      meta: { title: 'Create Viva Session', requiresAuth: true }
    },
    {
      path: '/viva/edit/:id',
      name: 'viva-edit',
      component: CreateSession,
      meta: { title: 'Edit Viva Session', requiresAuth: true }
    },
    {
      path: '/viva/results/:sessionId',
      name: 'viva-results',
      component: VivaResults,
      meta: { title: 'Viva Results', requiresAuth: true }
    },
    {
      path: '/viva/student',
      name: 'viva-student-lobby',
      component: StudentLobby,
      meta: { title: 'Viva Sessions', requiresAuth: true }
    },
    {
      path: '/viva/student/session/:sessionId',
      name: 'viva-student-session',
      component: AIVivaSession,
      meta: { title: 'AI Viva', requiresAuth: true }
    },
    {
      path: '/viva/student/result/:participantId',
      name: 'viva-student-result',
      component: StudentResult,
      meta: { title: 'Viva Result', requiresAuth: true }
    }
  ]
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'AI Viva'
  next()
})

export default router
