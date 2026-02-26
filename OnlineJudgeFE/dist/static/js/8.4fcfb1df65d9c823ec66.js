webpackJsonp([8],{

/***/ "M6BS":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "cayR":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/extends.js
var helpers_extends = __webpack_require__("Dd8w");
var extends_default = /*#__PURE__*/__webpack_require__.n(helpers_extends);

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: delegated ../node_modules/vuex/dist/vuex.esm.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("NYxO");

// EXTERNAL MODULE: delegated ../node_modules/moment/moment.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("PJh5");
var momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default = /*#__PURE__*/__webpack_require__.n(momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll);

// EXTERNAL MODULE: ./src/store/index.js + 6 modules
var store = __webpack_require__("IcnI");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/contest/children/ContestLobby.vue

//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//







/* harmony default export */ var ContestLobby = ({
  name: "ContestLobby",
  data: function data() {
    return {
      contestID: '',
      problems: [],
      userRank: {},
      rankTimer: null,
      isSubmitting: false,
      loadingOverview: false,
      rankError: null,
      isRefreshingRank: false,
      CONTEST_STATUS: constants["a" /* CONTEST_STATUS */]
    };
  },

  computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapState"])({
    contest: function contest(state) {
      return state.contest.contest;
    },
    now: function now(state) {
      return state.contest.now;
    },
    userOverview: function userOverview(state) {
      return state.contest.userOverview;
    }
  }), Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(['isAuthenticated', 'contestStatus']), {
    isACM: function isACM() {
      return this.contest && this.contest.rule_type === "ACM";
    },
    contestStatusInfo: function contestStatusInfo() {
      return constants["b" /* CONTEST_STATUS_REVERSE */][this.contestStatus] || { name: 'Unknown', color: 'gray' };
    },
    solvedCount: function solvedCount() {
      return this.userOverview && this.userOverview.ac_number || 0;
    },
    solvedPercentage: function solvedPercentage() {
      if (!this.problems.length) return 0;
      return this.solvedCount / this.problems.length * 100;
    },
    attemptedCount: function attemptedCount() {
      // Count problems where user has made at least one attempt
      return this.problems.filter(function (p) {
        return p.my_status !== null && p.my_status !== undefined && p.my_status !== -10;
      }).length;
    },
    totalParticipants: function totalParticipants() {
      return this.userRank && this.userRank.total || 0;
    },
    acCount: function acCount() {
      if (!this.userOverview || !this.userOverview.problem_stats) return 0;
      return this.userOverview.problem_stats.filter(function (ps) {
        return ps.best_result === 0;
      }).length;
    },
    isFinished: function isFinished() {
      // Priority 1: Check if userOverview is already finished
      if (this.userOverview && this.userOverview.finished_at) return true;
      // Priority 2: If we are not authenticated or loading, we can't assume finished
      return false;
    },
    totalPossibleScore: function totalPossibleScore() {
      if (!this.problems || this.problems.length === 0) return 0;
      return this.problems.reduce(function (prev, curr) {
        return prev + (curr.total_score || 100);
      }, 0);
    },
    countdown: function countdown() {
      if (!this.contest || !this.now) return '00:00:00';

      var targetTime = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(this.contest.end_time);
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].NOT_START) {
        targetTime = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(this.contest.start_time);
      }

      var duration = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default.a.duration(targetTime.diff(this.now));
      if (duration.asSeconds() <= 0) {
        // This block is for when the countdown reaches zero or less.
        // The original instruction snippet seems to be a misplaced part of a contestStatus getter.
        // We will keep the existing logic for auto-submission and returning 'Ended'.
        if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY) {
          this.autoSubmitContest();
        }
        return 'Ended';
      }

      var hours = Math.floor(duration.asHours());
      var mins = duration.minutes();
      var secs = duration.seconds();
      return hours.toString().padStart(2, '0') + ":" + mins.toString().padStart(2, '0') + ":" + secs.toString().padStart(2, '0');
    }
  }),
  mounted: function mounted() {
    this.contestID = this.$route.params.contestID;
    this.init();
    this.startRankPolling();
    window.addEventListener('focus', this.init);
    window.addEventListener('beforeunload', this.handleBeforeUnload);

    // Prime the page for beforeunload by capturing any interaction
    var prime = function prime() {};
    window.addEventListener('click', prime, { once: true });
    window.addEventListener('keydown', prime, { once: true });
  },
  activated: function activated() {
    // Refresh data when component is kept-alive and re-activated
    this.contestID = this.$route.params.contestID;
    this.init();
    window.addEventListener('beforeunload', this.handleBeforeUnload);
  },
  beforeRouteLeave: function beforeRouteLeave(to, from, next) {
    var _this = this;

    // Only warn if navigation is NOT to an internal contest page
    var internalRoutes = ['contest-problem-details', 'contest-rank'];
    if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY && !this.isFinished && !internalRoutes.includes(to.name)) {
      this.$Modal.confirm({
        title: 'Exit Contest?',
        content: '<p><strong>Warning:</strong> The contest is still active. If you leave now, your attempt will be <strong>automatically submitted and flagged</strong> for admin review. You will not be able to re-enter.</p>',
        okText: 'Stay',
        cancelText: 'Leave Anyway',
        onOk: function onOk() {
          // User clicked Stay - cancel navigation
          next(false);
        },
        onCancel: function onCancel() {
          // User clicked Leave Anyway - auto-submit with flag
          _this.submitContest(true, true, 'User chose to leave contest lobby');
          _this.$warning('Contest submitted and flagged for review.');
          next();
        }
      });
    } else {
      next();
    }
  },
  deactivated: function deactivated() {
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  },
  beforeDestroy: function beforeDestroy() {
    this.stopRankPolling();
    window.removeEventListener('focus', this.init);
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  },

  methods: {
    init: function init() {
      // Ensure contestID is available
      this.contestID = this.$route.params.contestID;
      if (!this.contestID) return;

      this.getProblems();
      if (this.isAuthenticated) {
        this.getOverview();
        this.getRank();
      }
    },
    getProblems: function getProblems() {
      var _this2 = this;

      api["a" /* default */].getContestProblemList(this.contestID).then(function (res) {
        _this2.problems = res.data.data;
      }).catch(function () {});
    },
    getOverview: function getOverview() {
      var _this3 = this;

      this.loadingOverview = true;
      this.$store.dispatch('getContestUserOverview', this.contestID).then(function () {
        _this3.loadingOverview = false;
      }).catch(function () {
        _this3.loadingOverview = false;
      });
    },
    getRank: function getRank() {
      var _this4 = this;

      if (!this.isAuthenticated) {
        return;
      }

      this.rankError = null;

      api["a" /* default */].getContestRank({
        contest_id: this.contestID,
        offset: 0,
        limit: 1,
        rule: (this.contest.rule_type || "ACM").toLowerCase()
      }).then(function (res) {
        var user = _this4.$store.getters.user;

        if (user && user.username) {
          api["a" /* default */].getContestRank({
            contest_id: _this4.contestID,
            search: user.username,
            rule: (_this4.contest.rule_type || "ACM").toLowerCase()
          }).then(function (rankRes) {
            if (rankRes.data.data.results && rankRes.data.data.results.length > 0) {
              _this4.userRank = rankRes.data.data.results[0];
              _this4.userRank.total = res.data.data.total;
            } else {
              // User not found in rankings yet
              _this4.userRank = {
                rank: null,
                total: res.data.data.total,
                user: user
              };
            }
            _this4.isRefreshingRank = false;
          }).catch(function () {
            _this4.rankError = 'Failed to load rank';
            _this4.isRefreshingRank = false;
          });
        } else {
          _this4.isRefreshingRank = false;
        }
      }).catch(function () {
        _this4.rankError = 'Failed to load rankings';
        _this4.isRefreshingRank = false;
      });
    },
    refreshRank: function refreshRank() {
      this.isRefreshingRank = true;
      this.getRank();
    },
    handleBeforeUnload: function handleBeforeUnload(e) {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY && !this.isFinished) {
        var message = 'Contest is in progress. Are you sure you want to leave without submitting? You may be locked out.';
        e.returnValue = message;
        return message;
      }
    },
    confirmSubmitContest: function confirmSubmitContest() {
      var _this5 = this;

      this.$Modal.confirm({
        title: 'Submit Contest',
        content: '<p>Are you sure you want to finalize your contest submission? Once submitted, you will <strong>not be able to make any further changes</strong> or re-enter the contest until it ends.</p>',
        okText: 'Confirm Submission',
        cancelText: 'Cancel',
        onOk: function onOk() {
          _this5.submitContest();
        }
      });
    },
    autoSubmitContest: function autoSubmitContest() {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY && !this.isFinished && !this.isSubmitting) {
        this.submitContest(true);
      }
    },
    submitContest: function submitContest() {
      var isAuto = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;

      var _this6 = this;

      var flagged = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
      var flaggedReason = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : null;

      if (!this.userOverview || !this.userOverview.id) {
        this.$error('Active contest session not found');
        return;
      }

      this.isSubmitting = true;
      var payload = flagged ? { flagged: true, flagged_reason: flaggedReason } : {};
      api["a" /* default */].contestStop(this.userOverview.id, payload).then(function (res) {
        _this6.isSubmitting = false;
        _this6.userOverview.finished_at = res.data.data.finished_at;
        if (!isAuto) {
          _this6.$success('Contest submitted successfully');
        } else if (!flagged) {
          _this6.$Notice.warning({
            title: 'Contest Ended',
            desc: 'Your contest has been automatically submitted as the time has run out.'
          });
        }
        _this6.init(); // Refresh everything
      }).catch(function (err) {
        _this6.isSubmitting = false;
        console.error('Submit contest error:', err);
        _this6.$error('Failed to submit contest. Please try again.');
      });
    },
    startRankPolling: function startRankPolling() {
      var _this7 = this;

      // Clear existing timer if any
      if (this.rankTimer) {
        clearInterval(this.rankTimer);
      }

      // Poll every 30 seconds
      this.rankTimer = setInterval(function () {
        _this7.getRank();
      }, 30000);
    },
    stopRankPolling: function stopRankPolling() {
      if (this.rankTimer) {
        clearInterval(this.rankTimer);
        this.rankTimer = null;
      }
    },
    exitPracticeMode: function exitPracticeMode() {
      this.$store.commit(store["b" /* types */].CONTEST_RESET_LOCK, { contestID: this.contestID });
      this.$Message.success("Exiting practice mode...");
      this.$router.push({ name: "contest-list" });
    },
    goContestList: function goContestList() {
      this.$store.commit(store["b" /* types */].CONTEST_RESET_LOCK, { contestID: this.contestID });
      this.$router.push({ name: "contest-list" });
    },
    goProblem: function goProblem(problemID) {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].ENDED) {
        localStorage.setItem("practice_mode_" + this.contestID, 'true');
      }
      this.$router.push({
        name: "contest-problem-details",
        params: {
          contestID: this.contestID,
          problemID: problemID
        }
      });
    },
    getACRate: function getACRate(problem) {
      if (!problem.submission_number) return "0.0";
      return (problem.accepted_number / problem.submission_number * 100).toFixed(1);
    },
    getDifficulty: function getDifficulty(problem) {
      if (problem.difficulty) return problem.difficulty;
      var id = parseInt(problem._id);
      if (id % 3 === 0) return "Hard";
      if (id % 2 === 0) return "Medium";
      return "Easy";
    },
    getDifficultyClass: function getDifficultyClass(problem) {
      var diff = this.getDifficulty(problem).toLowerCase();
      return "diff-" + diff;
    },
    getRankPercentile: function getRankPercentile() {
      if (this.userRank && this.userRank.rank && this.userRank.total) {
        var p = this.userRank.rank / this.userRank.total * 100;
        return (100 - p).toFixed(1);
      }
      return 0;
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-1327c278","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/contest/children/ContestLobby.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"contest-lobby-premium"},[(_vm.contest && _vm.contestStatus)?_c('div',{staticClass:"lobby-header-compact"},[_c('div',{staticClass:"header-left"},[_c('h1',{staticClass:"contest-title"},[_vm._v(_vm._s(_vm.contest.title))]),_vm._v(" "),_c('div',{staticClass:"contest-sub-meta"},[_c('span',{staticClass:"meta-tag"},[_vm._v(_vm._s(_vm.contest.contest_type)+" Rule")]),_vm._v(" "),_c('span',{staticClass:"status-indicator",class:_vm.contestStatusInfo.color},[_c('span',{staticClass:"pulse-dot"}),_vm._v("\n          "+_vm._s(_vm.contestStatusInfo.name)+"\n        ")])])]),_vm._v(" "),_c('div',{staticClass:"header-right"},[_c('div',{staticClass:"timer-card"},[_c('span',{staticClass:"timer-label"},[_vm._v("TIME REMAINING")]),_vm._v(" "),_c('span',{staticClass:"timer-value"},[_vm._v(_vm._s(_vm.countdown))])])])]):_vm._e(),_vm._v(" "),_c('div',{staticClass:"lobby-content-wrapper"},[_c('div',{staticClass:"table-section"},[_c('table',{staticClass:"problems-table"},[_vm._m(0),_vm._v(" "),_c('tbody',_vm._l((_vm.problems),function(problem){return _c('tr',{key:problem.id,staticClass:"problem-row",on:{"click":function($event){return _vm.goProblem(problem._id)}}},[_c('td',{staticClass:"col-status"},[_c('div',{staticClass:"status-indicator-cell"},[(problem.my_status === 0)?_c('div',{staticClass:"status-icon success"},[_c('svg',{attrs:{"width":"18","height":"18","viewBox":"0 0 24 24","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","stroke-linejoin":"round"}},[_c('polyline',{attrs:{"points":"20 6 9 17 4 12"}})])]):(problem.my_status !== null && problem.my_status !== undefined && problem.my_status !== -10)?_c('div',{staticClass:"status-icon error"},[_c('svg',{attrs:{"width":"18","height":"18","viewBox":"0 0 24 24","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","stroke-linejoin":"round"}},[_c('line',{attrs:{"x1":"18","y1":"6","x2":"6","y2":"18"}}),_vm._v(" "),_c('line',{attrs:{"x1":"6","y1":"6","x2":"18","y2":"18"}})])]):_c('div',{staticClass:"status-icon unvisited"},[_c('svg',{attrs:{"width":"16","height":"16","viewBox":"0 0 24 24","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","stroke-linejoin":"round"}},[_c('circle',{attrs:{"cx":"12","cy":"12","r":"10"}}),_vm._v(" "),_c('path',{attrs:{"d":"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}}),_vm._v(" "),_c('line',{attrs:{"x1":"12","y1":"17","x2":"12.01","y2":"17"}})])])])]),_vm._v(" "),_c('td',{staticClass:"col-problem"},[_c('div',{staticClass:"problem-name-cell"},[_c('span',{staticClass:"problem-title"},[_vm._v(_vm._s(problem.title))])])]),_vm._v(" "),_c('td',{staticClass:"col-difficulty"},[_c('span',{staticClass:"difficulty-badge",class:_vm.getDifficultyClass(problem)},[_vm._v("\n                "+_vm._s(_vm.getDifficulty(problem))+"\n              ")])]),_vm._v(" "),_c('td',{staticClass:"col-score"},[(!_vm.isACM)?_c('span',{staticClass:"score-value"},[_vm._v(_vm._s(problem.my_score || 0)+" / "+_vm._s(problem.total_score || 100))]):_c('span',{staticClass:"score-value"},[_vm._v("-")])])])}),0)]),_vm._v(" "),(_vm.problems.length === 0)?_c('div',{staticClass:"empty-state"},[_c('Icon',{attrs:{"type":"md-folder-open","size":"48"}}),_vm._v(" "),_c('p',[_vm._v("Scanning for challenges...")])],1):_vm._e()]),_vm._v(" "),_c('div',{staticClass:"stats-sidebar"},[_c('div',{staticClass:"stat-card rank-card"},[_c('div',{staticClass:"rank-header"},[_c('span',{staticClass:"stat-label"},[_vm._v("RANK")]),_vm._v(" "),_c('button',{staticClass:"refresh-btn",class:{ 'spinning': _vm.isRefreshingRank },attrs:{"disabled":_vm.isRefreshingRank,"title":"Refresh rank"},on:{"click":_vm.refreshRank}},[_c('Icon',{attrs:{"type":"ios-refresh","size":18}})],1)]),_vm._v(" "),(_vm.rankError)?_c('div',{staticClass:"rank-error"},[_c('Icon',{attrs:{"type":"ios-warning"}}),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.rankError))])],1):(_vm.userRank && _vm.userRank.rank !== null && _vm.userRank.rank !== undefined)?_c('div',[_c('div',{staticClass:"stat-value-large"},[_c('span',{staticClass:"hash"},[_vm._v("#")]),_vm._v(_vm._s(_vm.userRank.rank)+"\n          ")]),_vm._v(" "),_c('div',{staticClass:"stat-subtitle"},[(_vm.userRank.total)?_c('span',[_vm._v("out of "+_vm._s(_vm.userRank.total)+" participants")]):_c('span',[_vm._v("Participant")])])]):_c('div',{staticClass:"unranked-state"},[_c('div',{staticClass:"stat-value-large"},[_vm._v("--")]),_vm._v(" "),_c('div',{staticClass:"stat-subtitle"},[_vm._v("Not ranked yet")]),_vm._v(" "),_c('div',{staticClass:"hint-text"},[_vm._v("Solve problems to get ranked")])])]),_vm._v(" "),_c('div',{staticClass:"stat-card score-card"},[_c('span',{staticClass:"stat-label"},[_vm._v("TOTAL SCORE")]),_vm._v(" "),_c('div',{staticClass:"stat-value-large"},[_vm._v("\n          "+_vm._s((_vm.userOverview && _vm.userOverview.total_score) || 0)+"\n        ")]),_vm._v(" "),_c('div',{staticClass:"stat-subtitle"},[_vm._v("\n          USER SCORE / "+_vm._s(_vm.totalPossibleScore)+"\n        ")])]),_vm._v(" "),_c('div',{staticClass:"stat-card attempts-card"},[_c('span',{staticClass:"stat-label"},[_vm._v("TOTAL PROBLEMS ATTEMPTED")]),_vm._v(" "),_c('div',{staticClass:"stat-value-large"},[_vm._v("\n          "+_vm._s(_vm.attemptedCount)+"\n        ")]),_vm._v(" "),_c('div',{staticClass:"stat-subtitle"},[_vm._v("\n          USER ATTEMPTS / "+_vm._s(_vm.problems.length || 0)+"\n        ")])]),_vm._v(" "),(!_vm.isFinished && _vm.contestStatus === _vm.CONTEST_STATUS.UNDERWAY)?_c('button',{staticClass:"submit-contest-btn",attrs:{"disabled":_vm.isSubmitting},on:{"click":_vm.confirmSubmitContest}},[(_vm.isSubmitting)?_c('Icon',{staticClass:"spinning",attrs:{"type":"ios-loading","size":"18"}}):_c('Icon',{attrs:{"type":"md-send","size":"18"}}),_vm._v("\n        "+_vm._s(_vm.isSubmitting ? 'SUBMITTING...' : 'SUBMIT CONTEST')+"\n      ")],1):_vm._e(),_vm._v(" "),(_vm.contestStatus === _vm.CONTEST_STATUS.ENDED)?_c('button',{staticClass:"submit-contest-btn exit-practice-btn",on:{"click":_vm.exitPracticeMode}},[_c('Icon',{attrs:{"type":"md-exit","size":"18"}}),_vm._v("\n        EXIT PRACTICE MODE\n      ")],1):_vm._e()])]),_vm._v(" "),(_vm.isFinished || (_vm.isAuthenticated && _vm.loadingOverview))?_c('div',{staticClass:"finished-state-overlay"},[(_vm.loadingOverview)?_c('div',{staticClass:"loading-spinner-content"},[_c('Icon',{staticClass:"spinning",attrs:{"type":"ios-loading","size":48}}),_vm._v(" "),_c('p',[_vm._v("Loading your final results...")])],1):_c('div',{staticClass:"finished-content"},[_c('div',{staticClass:"check-circle pulse"},[_c('svg',{attrs:{"width":"48","height":"48","viewBox":"0 0 24 24","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","stroke-linejoin":"round"}},[_c('polyline',{attrs:{"points":"20 6 9 17 4 12"}})])]),_vm._v(" "),_c('p',[_vm._v("Your performance has been recorded. Final and updated standings will be shown after the contest concludes in\n        the leaderboard.")]),_vm._v(" "),_c('div',{staticClass:"finished-stats"},[_c('div',{staticClass:"f-stat"},[_c('span',{staticClass:"f-label"},[_vm._v("SCORE")]),_vm._v(" "),_c('span',{staticClass:"f-value"},[_vm._v(_vm._s((_vm.userOverview && _vm.userOverview.total_score) || 0))])]),_vm._v(" "),_c('div',{staticClass:"f-stat"},[_c('span',{staticClass:"f-label"},[_vm._v("SOLVED")]),_vm._v(" "),_c('span',{staticClass:"f-value"},[_vm._v(_vm._s(_vm.acCount)+" / "+_vm._s(_vm.problems.length))])])]),_vm._v(" "),_c('p',{staticClass:"practice-hint"},[_vm._v("Practice mode will be available after the contest window closes.")]),_vm._v(" "),_c('div',{staticClass:"exit-actions",staticStyle:{"margin-top":"20px","display":"flex","justify-content":"center"}},[_c('button',{staticClass:"submit-contest-btn",staticStyle:{"background":"#f5a623","max-width":"250px"},on:{"click":_vm.goContestList}},[_c('Icon',{attrs:{"type":"ios-list-box","size":"18"}}),_vm._v("\n          RETURN TO CONTESTS\n        ")],1)])])]):_vm._e()])}
var staticRenderFns = [function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('thead',[_c('tr',[_c('th',{staticClass:"col-status"},[_vm._v("STATUS")]),_vm._v(" "),_c('th',{staticClass:"col-problem"},[_vm._v("PROBLEM NAME")]),_vm._v(" "),_c('th',{staticClass:"col-difficulty"},[_vm._v("E/M/H")]),_vm._v(" "),_c('th',{staticClass:"col-score"},[_vm._v("SCORE")])])])}]
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var children_ContestLobby = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/contest/children/ContestLobby.vue
function injectStyle (ssrContext) {
  __webpack_require__("M6BS")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-1327c278"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ContestLobby,
  children_ContestLobby,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var contest_children_ContestLobby = __webpack_exports__["default"] = (Component.exports);


/***/ })

});