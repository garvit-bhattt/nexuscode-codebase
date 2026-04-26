// all routes here.
import {
  About,
  ACMRank,
  ApplyResetPassword,
  FAQ,
  Login,
  Logout,
  NotFound,
  OIRank,
  Problem,
  ProblemList,
  Register,
  ResetPassword,
  SubmissionDetails,
  SubmissionList,
  UserHome,
  NexusCode
} from '../views'
import * as Contest from '@oj/views/contest'
import * as Setting from '@oj/views/setting'

const ContestProblem = () => import(/* webpackChunkName: 'problem-contest' */ '@oj/views/problem/ContestProblem.vue')

export default [
  {
    path: '/',
    redirect: '/problem'
  },
  {
    name: 'discussion-list',
    path: '/discussions',
    meta: { title: 'Discussions' },
    component: () =>
      import(
        /* webpackChunkName: 'discussion' */ '@oj/views/discussion/DiscussionThreadList.vue'
      )
  },
  {
    name: 'discussion-detail',
    path: '/discussion/:id',
    meta: { title: 'Discussion' },
    component: () =>
      import(
        /* webpackChunkName: 'discussion' */ '@oj/views/discussion/DiscussionThreadDetail.vue'
      )
  },
  {
    name: 'logout',
    path: '/logout',
    meta: { title: 'Logout' },
    component: Logout
  },
  {
    name: 'login',
    path: '/login',
    meta: { title: 'Login' },
    component: Login
  },
  {
    name: 'register',
    path: '/register',
    meta: { title: 'Register' },
    component: Register
  },
  {
    name: 'apply-reset-password',
    path: '/apply-reset-password',
    meta: { title: 'Apply Reset Password' },
    component: ApplyResetPassword
  },
  {
    name: 'reset-password',
    path: '/reset-password/:token',
    meta: { title: 'Reset Password' },
    component: ResetPassword
  },
  {
    name: "login",
    path: "/login",
    meta: { title: "Login" },
    component: Login,
  },
  {
    name: "register",
    path: "/register",
    meta: { title: "Register" },
    component: Register,
  },
  {
    name: "discussion-list",
    path: "/discussions",
    meta: { title: "Discussions" },
    component: () =>
      import(
        /* webpackChunkName: 'discussion' */ "@oj/views/discussion/DiscussionThreadList.vue"
      ),
  },
  {
    name: 'discussion-detail',
    path: '/discussion/:id',
    meta: { title: 'Discussion' },
    component: () =>
      import(
        /* webpackChunkName: 'discussion' */ '@oj/views/discussion/DiscussionThreadDetail.vue'
      )
  },
  {
    name: 'problem-list',
    path: '/problem',
    meta: { title: 'Problem List' },
    component: ProblemList
  },
  {
    name: 'problem-details',
    path: '/problem/:problemID',
    meta: { title: 'Problem Details' },
    component: Problem
  },
  {
    name: 'nexuscode',
    path: '/nexuscode/:problemID',
    meta: { title: 'NexusCode Editor', requiresAuth: true },
    component: NexusCode
  },
  {
    name: 'submission-list',
    path: '/status',
    meta: { title: 'Submission List' },
    component: SubmissionList
  },
  {
    name: 'submission-details',
    path: '/status/:id/',
    meta: { title: 'Submission Details' },
    component: SubmissionDetails
  },
  {
    name: 'contest-list',
    path: '/contest',
    meta: { title: 'Contest List' },
    component: Contest.ContestList
  },
  {
    name: 'contest-details',
    path: '/contest/:contestID/',
    component: Contest.ContestDetails,
    meta: { title: 'Contest Details' },
    children: [
      {
        name: 'contest-lobby',
        path: 'lobby',
        component: Contest.ContestLobby
      },
      {
        name: 'contest-rank',
        path: 'rank',
        component: Contest.ContestRank
      },
      {
        name: 'contest-problem-details',
        path: 'lobby/:problemID',
        component: ContestProblem,
        meta: { title: 'Contest Problem Details' }
      }
    ]
  },
  {
    name: 'acm-rank',
    path: '/acm-rank',
    meta: { title: 'ACM Rankings' },
    component: ACMRank
  },
  {
    name: 'oi-rank',
    path: '/oi-rank',
    meta: { title: 'OI Rankings' },
    component: OIRank
  },
  {
    name: 'user-home',
    path: '/dashboard',
    component: UserHome,
    meta: { requiresAuth: true, title: 'User Home' }
  },
  {
    path: '/setting',
    component: Setting.Settings,
    children: [
      {
        name: 'default-setting',
        path: '',
        meta: { requiresAuth: true, title: 'Default Settings' },
        component: Setting.ProfileSetting
      },
      {
        name: 'profile-setting',
        path: 'profile',
        meta: { requiresAuth: true, title: 'Profile Settings' },
        component: Setting.ProfileSetting
      },
      {
        name: 'account-setting',
        path: 'account',
        meta: { requiresAuth: true, title: 'Account Settings' },
        component: Setting.AccountSetting
      },
      {
        name: 'security-setting',
        path: 'security',
        meta: { requiresAuth: true, title: 'Security Settings' },
        component: Setting.SecuritySetting
      },
      {
        name: 'appearance-setting',
        path: 'appearance',
        meta: { requiresAuth: true, title: 'Appearance Settings' },
        component: Setting.AppearanceSetting
      }
    ]
  },
  {
    path: '/about',
    name: 'about',
    meta: { title: 'About' },
    component: About
  },
  {
    path: '/faq',
    name: 'faq',
    meta: { title: 'FAQ' },
    component: FAQ
  },
  {
    path: '*',
    meta: { title: '404' },
    component: NotFound
  }
];
