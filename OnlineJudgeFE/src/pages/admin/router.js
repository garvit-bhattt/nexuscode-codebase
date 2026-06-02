import Vue from 'vue'
import VueRouter from 'vue-router'
// 引入 view 组件
import {
  Announcement,
  Home,
  JudgeServer,
  Login,
  User,
  PruneTestCase,
  NoidManagement,
  Dashboard,
  ProblemImportOrExport,
  IntegrityCenter,
  ContestAnalysis,
  ContestDetail,
  LiveContestMonitor,
  ProctorLogs,
  AdminIDEWorkspace,
  Conf,
  OrganizationList,
  BatchList,
  BatchDetail,
  VivaAdmin,
  VivaDashboard,
  VivaCreate,
  VivaMentors,
} from "./views";
import Contest from './views/contest/Contest.vue'
import ContestList from './views/contest/ContestList.vue'
import ProblemTypePicker from './views/problem/ProblemTypePicker.vue'
import Problem from './views/problem/Problem.vue'
import ProblemList from './views/problem/ProblemList.vue'

Vue.use(VueRouter);

export default new VueRouter({
  mode: "history",
  base: "/admin/",
  scrollBehavior: () => ({ y: 0 }),
  routes: [
    {
      path: "/login",
      name: "login",
      component: Login,
    },
    {
      path: "/",
      component: Home,
      children: [
        {
          path: "",
          name: "dashboard",
          component: Dashboard,
        },
        {
          path: "/announcement",
          name: "announcement",
          component: Announcement,
        },
        {
          path: "/user",
          name: "user",
          component: User,
        },
        {
          path: "/conf",
          name: "conf",
          component: Conf,
        },
        {
          path: "/judge-server",
          name: "judge-server",
          component: JudgeServer,
        },
        {
          path: "/prune-test-case",
          name: "prune-test-case",
          component: PruneTestCase,
        },
        {
          path: "/noid-management",
          name: "noid-management",
          component: NoidManagement,
        },
        {
          path: "/problems",
          name: "problem-list",
          component: ProblemList,
        },
        {
          path: "/problem/create",
          name: "create-problem",
          component: ProblemTypePicker,
        },
        {
          path: "/problem/create-editor",
          name: "create-problem-editor",
          component: Problem,
        },
        {
          path: "/problem/edit/:problemId",
          name: "edit-problem",
          component: Problem,
        },
        {
          path: "/problem/:problemId/ide",
          name: "problem-ide",
          component: AdminIDEWorkspace,
        },
        {
          path: "/contest/:contestId/problem/:problemId/ide",
          name: "contest-problem-ide",
          component: AdminIDEWorkspace,
        },
        {
          path: "/problem/batch_ops",
          name: "problem_batch_ops",
          component: ProblemImportOrExport,
        },
        {
          path: "/contest/create",
          name: "create-contest",
          component: Contest,
        },
        {
          path: "/contest",
          name: "contest-list",
          component: ContestList,
        },
        {
          path: "/contest/:contestId/edit",
          name: "edit-contest",
          component: Contest,
        },
        {
          path: "/contest/:contestId/announcement",
          name: "contest-announcement",
          component: Announcement,
        },
        {
          path: "/contest/:contestId/problems",
          name: "contest-problem-list",
          component: ProblemList,
        },
        {
          path: "/contest/:contestId/problem/create",
          name: "create-contest-problem",
          component: ProblemTypePicker,
        },
        {
          path: "/contest/:contestId/problem/create-editor",
          name: "create-contest-problem-editor",
          component: Problem,
        },
        {
          path: "/contest/:contestId/problem/:problemId/edit",
          name: "edit-contest-problem",
          component: Problem,
        },
        {
          path: "/analytics/integrity",
          name: "integrity",
          component: IntegrityCenter,
        },
        {
          path: "/analytics/contest-analysis",
          name: "contest-analysis",
          component: ContestAnalysis,
        },
        {
          path: "/analytics/contest-detail/:contestId",
          name: "contest-detail",
          component: ContestDetail,
        },
        {
          path: "/analytics/live-contest/:contestId",
          name: "live-contest-monitor",
          component: LiveContestMonitor,
        },

        {
          path: "/contest/:contestId/proctor-logs",
          name: "proctor-logs",
          component: ProctorLogs,
        },
        {
          path: "/organizations",
          name: "organization-list",
          component: OrganizationList,
        },
        {
          path: "/batches",
          name: "batch-list",
          component: BatchList,
        },
        {
          path: "/batches/:batchId",
          name: "batch-detail",
          component: BatchDetail,
        },
        {
          path: "/viva",
          name: "viva-dashboard",
          component: VivaDashboard,
        },
        {
          path: "/viva/create",
          name: "viva-create",
          component: VivaCreate,
        },
        {
          path: "/viva/mentors",
          name: "viva-mentors",
          component: VivaMentors,
        },
      ],
    },
    {
      path: "*",
      redirect: "/login",
    },
  ],
});
