webpackJsonp([2,7],{

/***/ "04VD":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/core-js/object/assign.js
var object_assign = __webpack_require__("woOf");
var assign_default = /*#__PURE__*/__webpack_require__.n(object_assign);

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/extends.js
var helpers_extends = __webpack_require__("Dd8w");
var extends_default = /*#__PURE__*/__webpack_require__.n(helpers_extends);

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: delegated ../node_modules/vuex/dist/vuex.esm.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("NYxO");

// EXTERNAL MODULE: ./src/utils/utils.js
var utils = __webpack_require__("oAV5");

// EXTERNAL MODULE: ./src/pages/oj/components/Pagination.vue + 2 modules
var Pagination = __webpack_require__("26Oo");

// EXTERNAL MODULE: ./src/utils/time.js
var time = __webpack_require__("2hfY");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/contest/ContestList.vue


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








/* harmony default export */ var ContestList = ({
  name: 'ContestList',
  components: {
    Pagination: Pagination["a" /* default */],
    TrophyIcon: function TrophyIcon() {
      return new Promise(function(resolve) { resolve(); }).then(__webpack_require__.bind(null, "mcg9"));
    }
  },
  data: function data() {
    return {
      activeTab: 'all',
      page: 1,
      limit: 70,
      total: 0,
      query: {
        status: '',
        keyword: '',
        rule_type: ''
      },
      contests: [],
      userAttempts: [], // Contest IDs user has participated in
      countdownTimers: {}
    };
  },

  computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(['isAuthenticated', 'user']), {

    // Featured = Running (0) + Upcoming (1), max 4
    featuredContests: function featuredContests() {
      return this.contests.filter(function (c) {
        return c.status == 0 || c.status == 1;
      }).sort(function (a, b) {
        return a.status - b.status;
      }) // Running first
      .slice(0, 4);
    },


    // Display based on active tab
    displayedContests: function displayedContests() {
      var _this = this;

      var list = this.contests;

      // If "My Contests" tab, filter to participated only
      if (this.activeTab === 'my') {
        list = list.filter(function (c) {
          return _this.isParticipated(c.id);
        });
      }

      // For All tab, show past contests (exclude featured which are shown above)
      if (this.activeTab === 'all') {
        list = list.filter(function (c) {
          return c.status == -1;
        });
      }

      return list;
    }
  }),
  beforeRouteEnter: function beforeRouteEnter(to, from, next) {
    api["a" /* default */].getContestList(0, 50).then(function (res) {
      next(function (vm) {
        vm.contests = res.data.data.results;
        vm.total = res.data.data.total;
        vm.loadUserAttempts();
      });
    }, function () {
      return next();
    });
  },
  mounted: function mounted() {
    this.startCountdownUpdater();
  },
  beforeDestroy: function beforeDestroy() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  },

  methods: {
    init: function init() {
      var route = this.$route.query;
      this.query.status = route.status || '';
      this.query.rule_type = route.rule_type || '';
      this.query.keyword = route.keyword || '';
      this.page = parseInt(route.page) || 1;
      this.limit = parseInt(route.limit) || 70;
      this.getContestList();
    },
    getContestList: function getContestList() {
      var _this2 = this;

      var offset = (this.page - 1) * this.limit;
      api["a" /* default */].getContestList(offset, this.limit, this.query).then(function (res) {
        _this2.contests = res.data.data.results;
        _this2.total = res.data.data.total;
        _this2.$store.dispatch('changeDomTitle', {
          title: 'Contests',
          description: 'Compete in high-stakes coding contests on NexusCode. Solve algorithm challenges, track your ranking in real-time, and join the elite ranks of top programmers.'
        });
      });
    },
    handleNextPage: function handleNextPage() {
      this.page++;
      this.changeRoute();
    },
    loadUserAttempts: function loadUserAttempts() {
      var _this3 = this;

      if (!this.isAuthenticated) return;
      api["a" /* default */].getContestUserAttempts().then(function (res) {
        // Extract contest IDs from attempts
        if (res.data.data) {
          _this3.userAttempts = res.data.data.map(function (a) {
            return a.contest_id || a.contest;
          });
        }
      }).catch(function () {});
    },
    isParticipated: function isParticipated(contestId) {
      return this.userAttempts.includes(contestId);
    },
    changeRoute: function changeRoute() {
      var query = assign_default()({}, this.query);
      query.page = this.page;
      query.limit = this.limit;
      this.$router.push({
        name: 'contest-list',
        query: utils["a" /* default */].filterEmptyValue(query)
      });
    },
    onRuleChange: function onRuleChange(rule) {
      this.query.rule_type = rule;
      this.page = 1;
      this.changeRoute();
    },
    goContest: function goContest(contest) {
      if (contest.contest_type !== constants["c" /* CONTEST_TYPE */].PUBLIC && !this.isAuthenticated) {
        this.$error(this.$i18n.t('m.Please_login_first'));
        this.$store.dispatch('changeModalStatus', { visible: true });
      } else {
        this.$router.push({
          name: 'contest-details',
          params: { contestID: contest.id }
        });
      }
    },
    getDuration: function getDuration(start, end) {
      return time["a" /* default */].duration(start, end);
    },
    getStatusLabel: function getStatusLabel(status) {
      var labels = { 0: 'Running', 1: 'Upcoming', '-1': 'Ended' };
      return labels[String(status)] || 'Unknown';
    },
    getStatusClass: function getStatusClass(status) {
      var classes = { 0: 'running', 1: 'upcoming', '-1': 'ended' };
      return classes[String(status)] || '';
    },
    formatContestTime: function formatContestTime(dateStr) {
      var d = new Date(dateStr);
      var options = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
      return d.toLocaleDateString('en-US', options);
    },
    getCountdown: function getCountdown(dateStr) {
      var now = new Date();
      var target = new Date(dateStr);
      var diff = target - now;

      if (diff <= 0) return 'Starting...';

      var days = Math.floor(diff / (1000 * 60 * 60 * 24));
      var hours = Math.floor(diff % (1000 * 60 * 60 * 24) / (1000 * 60 * 60));
      var mins = Math.floor(diff % (1000 * 60 * 60) / (1000 * 60));

      if (days > 0) return 'Starts in ' + days + 'd ' + hours + 'h';
      if (hours > 0) return 'Starts in ' + hours + 'h ' + mins + 'm';
      return 'Starts in ' + mins + 'm';
    },
    startCountdownUpdater: function startCountdownUpdater() {
      var _this4 = this;

      this.countdownInterval = setInterval(function () {
        _this4.$forceUpdate();
      }, 60000); // Update every minute
    },
    addToCalendar: function addToCalendar(contest) {
      // Create Google Calendar URL
      var title = encodeURIComponent(contest.title);
      var start = new Date(contest.start_time).toISOString().replace(/-|:|\.\d+/g, '');
      var end = new Date(contest.end_time).toISOString().replace(/-|:|\.\d+/g, '');
      var url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + title + '&dates=' + start + '/' + end;
      window.open(url, '_blank');
    }
  },
  watch: {
    $route: function $route() {
      this.init();
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-5950dc1f","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/contest/ContestList.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"contest-page"},[_c('div',{staticClass:"hero-section"},[_c('div',{staticClass:"hero-trophy"},[_c('TrophyIcon',{attrs:{"size":140,"glow":""}})],1),_vm._v(" "),_vm._m(0),_vm._v(" "),_c('p',{staticClass:"hero-subtitle"},[_vm._v("Compete biweekly. Improve your skills. See your ranking!")])]),_vm._v(" "),(_vm.featuredContests.length > 0)?_c('div',{staticClass:"featured-section"},[_c('div',{staticClass:"featured-grid"},_vm._l((_vm.featuredContests),function(contest,index){return _c('div',{key:'featured-' + contest.id,staticClass:"featured-card",class:{ 'running': contest.status == 0, 'upcoming': contest.status == 1 },on:{"click":function($event){return _vm.goContest(contest)}}},[_c('div',{staticClass:"card-pattern",class:'pattern-' + (index % 3)}),_vm._v(" "),_c('div',{staticClass:"card-content"},[_c('div',{staticClass:"card-status"},[(contest.status == 0)?_c('span',{staticClass:"live-badge"},[_c('span',{staticClass:"live-dot"}),_vm._v(" LIVE\n            ")]):_c('span',{staticClass:"countdown-badge"},[_c('Icon',{attrs:{"type":"ios-time-outline"}}),_vm._v(" "+_vm._s(_vm.getCountdown(contest.start_time))+"\n            ")],1)]),_vm._v(" "),_c('h3',{staticClass:"card-title"},[_vm._v(_vm._s(contest.title))]),_vm._v(" "),_c('p',{staticClass:"card-time"},[_vm._v("\n            "+_vm._s(_vm.formatContestTime(contest.start_time))+"\n          ")]),_vm._v(" "),_c('div',{staticClass:"card-tags"},[_c('span',{staticClass:"tag rule-tag"},[_vm._v(_vm._s(contest.rule_type))]),_vm._v(" "),(_vm.isParticipated(contest.id))?_c('span',{staticClass:"tag participated-tag"},[_c('Icon',{attrs:{"type":"ios-checkmark-circle"}}),_vm._v(" Joined\n            ")],1):_vm._e()])]),_vm._v(" "),_c('div',{staticClass:"calendar-icon",on:{"click":function($event){$event.stopPropagation();return _vm.addToCalendar(contest)}}},[_c('Icon',{attrs:{"type":"ios-calendar-outline"}})],1)])}),0)]):_vm._e(),_vm._v(" "),_c('div',{staticClass:"tabs-section"},[_c('div',{staticClass:"tabs-header"},[_c('div',{staticClass:"tabs-nav"},[_c('button',{staticClass:"tab-btn",class:{ active: _vm.activeTab === 'all' },on:{"click":function($event){_vm.activeTab = 'all'}}},[_vm._v("\n          All Contests\n        ")]),_vm._v(" "),(_vm.isAuthenticated)?_c('button',{staticClass:"tab-btn",class:{ active: _vm.activeTab === 'my' },on:{"click":function($event){_vm.activeTab = 'my'}}},[_vm._v("\n          My Contests\n        ")]):_vm._e()]),_vm._v(" "),_c('div',{staticClass:"filter-group"},[_c('Dropdown',{staticClass:"filter-dropdown",attrs:{"trigger":"click"},on:{"on-click":_vm.onRuleChange}},[_c('button',{staticClass:"filter-btn"},[_vm._v("\n            "+_vm._s(_vm.query.rule_type || 'Rule')+"\n            "),_c('Icon',{attrs:{"type":"ios-arrow-down"}})],1),_vm._v(" "),_c('Dropdown-menu',{attrs:{"slot":"list"},slot:"list"},[_c('Dropdown-item',{attrs:{"name":""}},[_vm._v("All")]),_vm._v(" "),_c('Dropdown-item',{attrs:{"name":"OI"}},[_vm._v("OI")]),_vm._v(" "),_c('Dropdown-item',{attrs:{"name":"ACM"}},[_vm._v("ACM")])],1)],1),_vm._v(" "),_c('Input',{staticClass:"search-box",attrs:{"icon":"ios-search","placeholder":"Search..."},on:{"on-enter":_vm.changeRoute},model:{value:(_vm.query.keyword),callback:function ($$v) {_vm.$set(_vm.query, "keyword", $$v)},expression:"query.keyword"}})],1)]),_vm._v(" "),_c('div',{staticClass:"contests-list"},[(_vm.displayedContests.length === 0)?_c('div',{staticClass:"empty-state"},[_c('TrophyIcon',{staticStyle:{"opacity":"0.3","margin-bottom":"16px"},attrs:{"size":80}}),_vm._v(" "),_c('p',[_vm._v("No contests found")])],1):_vm._e(),_vm._v(" "),_vm._l((_vm.displayedContests),function(contest){return _c('div',{key:contest.id,staticClass:"contest-item",class:{ 'participated': _vm.isParticipated(contest.id) },on:{"click":function($event){return _vm.goContest(contest)}}},[_c('div',{staticClass:"status-bar",class:_vm.getStatusClass(contest.status)}),_vm._v(" "),_c('div',{staticClass:"contest-icon"},[_c('div',{staticClass:"icon-wrapper",class:_vm.getStatusClass(contest.status)},[_c('TrophyIcon',{attrs:{"size":36}})],1)]),_vm._v(" "),_c('div',{staticClass:"contest-details"},[_c('div',{staticClass:"contest-main"},[_c('h4',{staticClass:"contest-name"},[_vm._v("\n              "+_vm._s(contest.title)+"\n              "),(contest.contest_type !== 'Public')?_c('Icon',{staticClass:"lock-icon",attrs:{"type":"ios-lock"}}):_vm._e()],1),_vm._v(" "),_c('div',{staticClass:"contest-meta"},[_c('span',{staticClass:"meta-item"},[_c('Icon',{attrs:{"type":"ios-calendar-outline"}}),_vm._v("\n                "+_vm._s(_vm._f("localtime")(contest.start_time,"MMM DD, YYYY"))+"\n              ")],1),_vm._v(" "),_c('span',{staticClass:"meta-item"},[_c('Icon',{attrs:{"type":"ios-time-outline"}}),_vm._v("\n                "+_vm._s(_vm.getDuration(contest.start_time, contest.end_time))+"\n              ")],1)])]),_vm._v(" "),_c('div',{staticClass:"contest-actions"},[_c('span',{staticClass:"tag",class:contest.rule_type.toLowerCase()},[_vm._v(_vm._s(contest.rule_type))]),_vm._v(" "),_c('span',{staticClass:"status-tag",class:_vm.getStatusClass(contest.status)},[_vm._v("\n              "+_vm._s(_vm.getStatusLabel(contest.status))+"\n            ")]),_vm._v(" "),(_vm.isParticipated(contest.id))?_c('span',{staticClass:"participated-badge"},[_c('Icon',{attrs:{"type":"ios-checkmark-circle"}}),_vm._v(" Participated\n            ")],1):_vm._e(),_vm._v(" "),(contest.status == -1)?_c('button',{staticClass:"practice-btn-small",on:{"click":function($event){$event.stopPropagation();return _vm.goContest(contest)}}},[_c('Icon',{attrs:{"type":"ios-play"}}),_vm._v(" Practice\n            ")],1):_vm._e()])])])})],2),_vm._v(" "),(_vm.total > _vm.limit)?_c('div',{staticClass:"pagination-wrapper"},[_c('Button',{staticClass:"next-page-btn",attrs:{"type":"primary","disabled":(_vm.page * _vm.limit) >= _vm.total},on:{"click":_vm.handleNextPage}},[_vm._v("\n        Next Page "),_c('Icon',{attrs:{"type":"chevron-right"}})],1)],1):_vm._e()])])}
var staticRenderFns = [function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('h1',{staticClass:"hero-title"},[_c('span',{staticClass:"gradient-text"},[_vm._v("NexusCode")]),_vm._v(" Contests\n    ")])}]
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var contest_ContestList = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/contest/ContestList.vue
function injectStyle (ssrContext) {
  __webpack_require__("0M/n")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-5950dc1f"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ContestList,
  contest_ContestList,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_contest_ContestList = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "0M/n":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "4dQa":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/defineProperty.js
var defineProperty = __webpack_require__("bOdI");
var defineProperty_default = /*#__PURE__*/__webpack_require__.n(defineProperty);

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/extends.js
var helpers_extends = __webpack_require__("Dd8w");
var extends_default = /*#__PURE__*/__webpack_require__.n(helpers_extends);

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/slicedToArray.js
var slicedToArray = __webpack_require__("d7EF");
var slicedToArray_default = /*#__PURE__*/__webpack_require__.n(slicedToArray);

// EXTERNAL MODULE: ./node_modules/babel-runtime/core-js/promise.js
var promise = __webpack_require__("//Fk");
var promise_default = /*#__PURE__*/__webpack_require__.n(promise);

// EXTERNAL MODULE: delegated ../node_modules/moment/moment.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("PJh5");
var momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default = /*#__PURE__*/__webpack_require__.n(momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll);

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: delegated ../node_modules/vuex/dist/vuex.esm.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("NYxO");

// EXTERNAL MODULE: ./src/store/index.js + 6 modules
var store = __webpack_require__("IcnI");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// EXTERNAL MODULE: ./src/utils/time.js
var time = __webpack_require__("2hfY");

// EXTERNAL MODULE: ./src/pages/oj/components/TrophyIcon.vue + 2 modules
var TrophyIcon = __webpack_require__("mcg9");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/contest/ContestDetail.vue





var _name$components$data;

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









/* harmony default export */ var ContestDetail = (_name$components$data = {
  name: 'ContestDetail',
  components: {
    TrophyIcon: TrophyIcon["default"]
  },
  data: function data() {
    return {
      CONTEST_STATUS: constants["a" /* CONTEST_STATUS */],
      route_name: '',
      btnLoading: false,
      contestID: '',
      contestPassword: ''
    };
  },
  mounted: function mounted() {
    var _this = this;

    this.contestID = this.$route.params.contestID;
    this.route_name = this.$route.name;

    // Fetch both contest and problems in parallel
    promise_default.a.all([this.$store.dispatch('getContest'), this.$store.dispatch('getContestProblems')]).then(function (_ref) {
      var _ref2 = slicedToArray_default()(_ref, 1),
          contestRes = _ref2[0];

      var data = contestRes.data.data;
      _this.changeDomTitle({
        title: data.title,
        description: 'Join \'' + data.title + '\' on NexusCode. Rule Type: ' + data.rule_type + '. Compete against other developers and prove your coding prowess in this high-performance environment.'
      });
      var endTime = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(data.end_time);
      if (endTime.isAfter(momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(data.now))) {
        _this.timer = setInterval(function () {
          _this.$store.commit(store["b" /* types */].NOW_ADD_1S);
        }, 1000);
      }
    });
  },

  watch: {
    '$route': function $route(newRoute) {
      // Reload problems when route changes (e.g., navigating between contests)
      if (newRoute.params.contestID !== this.contestID) {
        this.contestID = newRoute.params.contestID;
        this.$store.dispatch('getContestProblems');
      }
    },

    // Watch for authentication changes - refetch problems when user logs in
    isAuthenticated: function isAuthenticated(newVal, oldVal) {
      if (newVal && !oldVal) {
        // User just logged in, refetch contest problems
        this.$store.dispatch('getContestProblems');
      }
    }
  },
  beforeDestroy: function beforeDestroy() {
    clearInterval(this.timer);
    this.$store.commit(store["b" /* types */].CLEAR_CONTEST);
  },

  methods: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapActions"])(['changeDomTitle']), {
    formatTime: function formatTime(timeStr) {
      return time["a" /* default */].utcToLocal(timeStr);
    },
    enterContest: function enterContest() {
      var _this2 = this;

      // Start contest attempt and navigate to lobby
      api["a" /* default */].contestStart(this.contestID).then(function (res) {
        var attempt = res.data.data;
        _this2.$store.commit(store["b" /* types */].CONTEST_SET_STARTED, {
          started: true,
          contestID: _this2.contestID,
          attempt: attempt
        });
        _this2.$Message.success('Entering contest...');
        _this2.$router.push({
          name: 'contest-lobby',
          params: { contestID: _this2.contestID }
        });
      }).catch(function () {
        _this2.$Message.error('Failed to enter contest');
      });
    },
    checkPassword: function checkPassword() {
      var _this3 = this;

      if (this.contestPassword === '') {
        this.$error("Password can't be empty");
        return;
      }
      this.btnLoading = true;
      api["a" /* default */].checkContestPassword(this.contestID, this.contestPassword).then(function (res) {
        _this3.$success('Access granted!');
        _this3.$store.commit(store["b" /* types */].CONTEST_ACCESS, { access: true });
        _this3.btnLoading = false;
      }, function (res) {
        _this3.btnLoading = false;
      });
    },
    goToProblems: function goToProblems() {
      var _this4 = this;

      api["a" /* default */].contestStart(this.contestID).then(function (res) {
        var attempt = res.data.data;
        _this4.$store.commit(store["b" /* types */].CONTEST_SET_STARTED, {
          started: true,
          contestID: _this4.contestID,
          attempt: attempt
        });
        // Set practice mode flag for ended contests
        localStorage.setItem('practice_mode_' + _this4.contestID, 'true');

        _this4.$Message.success('Entering practice mode...');
        _this4.$router.push({
          name: 'contest-lobby',
          params: { contestID: _this4.contestID }
        });
      }).catch(function () {
        _this4.$Message.error('Failed to start practice mode');
      });
    },
    goToRankings: function goToRankings() {
      this.$router.push({
        name: 'contest-rank',
        params: { contestID: this.contestID }
      });
    }
  }),
  computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapState"])({
    contest: function contest(state) {
      return state.contest.contest;
    },
    contestProblems: function contestProblems(state) {
      return state.contest.contestProblems;
    },
    now: function now(state) {
      return state.contest.now;
    },
    userOverview: function userOverview(state) {
      return state.contest.userOverview;
    }
  }), Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(['contestStatus', 'countdown', 'passwordFormVisible', 'isAuthenticated']), {
    contestStarted: function contestStarted() {
      return this.$store.state.contest.started;
    },
    isContestEnded: function isContestEnded() {
      return this.contestStatus === constants["a" /* CONTEST_STATUS */].ENDED;
    },
    statusColor: function statusColor() {
      if (this.contestStatus) {
        return constants["b" /* CONTEST_STATUS_REVERSE */][this.contestStatus].color;
      }
      return 'default';
    },
    statusText: function statusText() {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].ENDED) return 'Ended';
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY) return 'Ongoing';
      return 'Not Started';
    },
    statusIcon: function statusIcon() {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].ENDED) return 'ios-checkmark-circle';
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY) return 'ios-pulse';
      return 'ios-time';
    },
    contestGradient: function contestGradient() {
      // NexusCode flame-themed gradients
      var gradients = [{ colors: ['#ff6b35', '#f7931e', '#ff4500'], shadow: 'rgba(255, 107, 53, 0.4)' }, // Orange flame
      { colors: ['#ff4757', '#ff6348', '#ff7f50'], shadow: 'rgba(255, 71, 87, 0.4)' }, // Red flame
      { colors: ['#ffa502', '#ff6348', '#ff4757'], shadow: 'rgba(255, 165, 2, 0.4)' }, // Yellow-red
      { colors: ['#ff6b6b', '#ee5a6f', '#c44569'], shadow: 'rgba(255, 107, 107, 0.4)' }, // Pink flame
      { colors: ['#ff9ff3', '#feca57', '#ff6b6b'], shadow: 'rgba(255, 159, 243, 0.4)' }, // Sunset
      { colors: ['#fd79a8', '#fdcb6e', '#ff7675'], shadow: 'rgba(253, 121, 168, 0.4)' }, // Warm pink
      { colors: ['#e17055', '#d63031', '#ff7675'], shadow: 'rgba(225, 112, 85, 0.4)' }, // Terracotta
      { colors: ['#fab1a0', '#ff7675', '#fd79a8'], shadow: 'rgba(250, 177, 160, 0.4)' // Coral
      }];

      // Use contest ID to consistently pick the same gradient for each contest
      var index = this.contestID ? parseInt(this.contestID) % gradients.length : 0;
      var gradient = gradients[index];

      return {
        background: 'linear-gradient(135deg, ' + gradient.colors[0] + ' 0%, ' + gradient.colors[1] + ' 50%, ' + gradient.colors[2] + ' 100%)',
        shadow: '0 10px 40px ' + gradient.shadow
      };
    },
    statusClass: function statusClass() {
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].ENDED) return 'status-ended';
      if (this.contestStatus === constants["a" /* CONTEST_STATUS */].UNDERWAY) return 'status-ongoing';
      return 'status-not-started';
    }
  })
}, defineProperty_default()(_name$components$data, 'watch', {
  $route: function $route(newVal) {
    this.route_name = newVal.name;
    this.contestID = newVal.params.contestID;
    this.changeDomTitle({ title: this.contest.title });
  }
}), defineProperty_default()(_name$components$data, 'beforeRouteLeave', function beforeRouteLeave(to, from, next) {
  // Determine if we are leaving the contest area entirely
  // Parent prefix 'contest-' covers most internal routes, but check specifically for hierarchy
  var internalRoutes = ['contest-details', 'contest-lobby', 'contest-rank', 'contest-problem-details'];
  var isLeavingContestArea = !to.name || !internalRoutes.includes(to.name);

  // Automation logic: Mirror "EXIT PRACTICE MODE" if the session is logically over
  var isPracticeMode = this.isContestEnded;
  var isSubmitted = this.userOverview && this.userOverview.finished_at;

  if (isLeavingContestArea && (isPracticeMode || isSubmitted)) {
    this.$store.commit(store["b" /* types */].CONTEST_RESET_LOCK, { contestID: this.contestID });
  }
  next();
}), _name$components$data);
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-f8b61b40","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/contest/ContestDetail.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"contest-container"},[_c('div',{staticClass:"contest-main"},[_c('transition',{attrs:{"name":"fade","mode":"out-in"}},[_c('router-view')],1),_vm._v(" "),(_vm.route_name === 'contest-details')?_c('div',{staticClass:"contest-overview"},[_c('div',{staticClass:"contest-hero",style:({ background: _vm.contestGradient.background, boxShadow: _vm.contestGradient.shadow })},[_c('div',{staticClass:"contest-header"},[_c('h1',{staticClass:"contest-title"},[_vm._v(_vm._s(_vm.contest.title))]),_vm._v(" "),_c('div',{staticClass:"contest-meta"},[_c('div',{staticClass:"status-badge",class:_vm.statusClass},[_c('Icon',{attrs:{"type":_vm.statusIcon}}),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.statusText))])],1),_vm._v(" "),_c('div',{staticClass:"countdown-badge"},[_c('Icon',{attrs:{"type":"ios-time-outline"}}),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.countdown))])],1)])]),_vm._v(" "),_c('div',{staticClass:"info-cards"},[_c('div',{staticClass:"info-card"},[_c('Icon',{staticClass:"card-icon",attrs:{"type":"ios-calendar-outline"}}),_vm._v(" "),_c('div',{staticClass:"card-content"},[_c('div',{staticClass:"card-label"},[_vm._v("Start Time")]),_vm._v(" "),_c('div',{staticClass:"card-value"},[_vm._v(_vm._s(_vm.formatTime(_vm.contest.start_time)))])])],1),_vm._v(" "),_c('div',{staticClass:"info-card"},[_c('Icon',{staticClass:"card-icon",attrs:{"type":"ios-calendar-outline"}}),_vm._v(" "),_c('div',{staticClass:"card-content"},[_c('div',{staticClass:"card-label"},[_vm._v("End Time")]),_vm._v(" "),_c('div',{staticClass:"card-value"},[_vm._v(_vm._s(_vm.formatTime(_vm.contest.end_time)))])])],1),_vm._v(" "),_c('div',{staticClass:"info-card"},[_c('Icon',{staticClass:"card-icon",attrs:{"type":"ios-trophy-outline"}}),_vm._v(" "),_c('div',{staticClass:"card-content"},[_c('div',{staticClass:"card-label"},[_vm._v("Rule Type")]),_vm._v(" "),_c('div',{staticClass:"card-value"},[_vm._v(_vm._s(_vm.contest.rule_type))])])],1),_vm._v(" "),_c('div',{staticClass:"info-card"},[_c('Icon',{staticClass:"card-icon",attrs:{"type":"ios-person-outline"}}),_vm._v(" "),_c('div',{staticClass:"card-content"},[_c('div',{staticClass:"card-label"},[_vm._v("Creator")]),_vm._v(" "),_c('div',{staticClass:"card-value"},[_vm._v(_vm._s(_vm.contest.created_by && _vm.contest.created_by.username))])])],1)])]),_vm._v(" "),_c('div',{staticClass:"split-screen-container"},[_c('div',{staticClass:"split-left-panel"},[_c('div',{staticClass:"split-description-card"},[_c('div',{staticClass:"split-description-header"},[_c('div',{staticClass:"split-desc-icon"},[_c('svg',{attrs:{"viewBox":"0 0 48 48","fill":"none","xmlns":"http://www.w3.org/2000/svg","width":"56","height":"56"}},[_c('defs',[_c('linearGradient',{attrs:{"id":"desc-grad","x1":"0%","y1":"0%","x2":"100%","y2":"100%"}},[_c('stop',{attrs:{"offset":"0%","stop-color":"#FF6B35"}}),_vm._v(" "),_c('stop',{attrs:{"offset":"50%","stop-color":"#F7931E"}}),_vm._v(" "),_c('stop',{attrs:{"offset":"100%","stop-color":"#FFA500"}})],1)],1),_vm._v(" "),_c('rect',{attrs:{"x":"10","y":"6","width":"28","height":"36","rx":"3","fill":"url(#desc-grad)"}}),_vm._v(" "),_c('rect',{attrs:{"x":"14","y":"14","width":"20","height":"2","rx":"1","fill":"white","opacity":"0.9"}}),_vm._v(" "),_c('rect',{attrs:{"x":"14","y":"20","width":"16","height":"2","rx":"1","fill":"white","opacity":"0.9"}}),_vm._v(" "),_c('rect',{attrs:{"x":"14","y":"26","width":"18","height":"2","rx":"1","fill":"white","opacity":"0.9"}}),_vm._v(" "),_c('rect',{attrs:{"x":"14","y":"32","width":"14","height":"2","rx":"1","fill":"white","opacity":"0.9"}}),_vm._v(" "),_c('path',{attrs:{"d":"M6 14 L7 16 L9 17 L7 18 L6 20 L5 18 L3 17 L5 16 Z","fill":"url(#desc-grad)"}}),_vm._v(" "),_c('path',{attrs:{"d":"M40 22 L41 24 L43 25 L41 26 L40 28 L39 26 L37 25 L39 24 Z","fill":"url(#desc-grad)"}}),_vm._v(" "),_c('path',{attrs:{"d":"M42 10 L42.5 11 L44 11.5 L42.5 12 L42 13 L41.5 12 L40 11.5 L41.5 11 Z","fill":"url(#desc-grad)"}})])]),_vm._v(" "),_c('h2',[_vm._v("About This Contest")])]),_vm._v(" "),_c('div',{staticClass:"markdown-body split-description-content",domProps:{"innerHTML":_vm._s(_vm.contest.description)}})])]),_vm._v(" "),_c('div',{staticClass:"split-right-panel"},[_c('div',{staticClass:"split-panel-content"},[_c('div',{staticClass:"split-info-card"},[_c('div',{staticClass:"split-card-icon"},[_c('TrophyIcon',{attrs:{"size":80,"glow":true}})],1),_vm._v(" "),_c('h2',{staticClass:"split-contest-title"},[_vm._v(_vm._s(_vm.contest.title))]),_vm._v(" "),_c('div',{staticClass:"split-contest-meta"},[_c('span',{staticClass:"split-meta-item"},[_c('Icon',{attrs:{"type":"ios-calendar"}}),_vm._v("\n                  "+_vm._s(_vm._f("localtime")(_vm.contest.start_time,'MMM DD, YYYY • HH:mm'))+"\n                ")],1)])]),_vm._v(" "),_c('div',{staticClass:"split-stats-section"},[_c('h3',{staticClass:"split-section-title"},[_c('Icon',{attrs:{"type":"ios-analytics"}}),_vm._v("\n                Statistics\n              ")],1),_vm._v(" "),_c('div',{staticClass:"split-stats-grid"},[_c('div',{staticClass:"split-stat-card"},[_c('div',{staticClass:"split-stat-icon"},[_c('svg',{attrs:{"viewBox":"0 0 24 24","fill":"none","xmlns":"http://www.w3.org/2000/svg","width":"24","height":"24"}},[_c('rect',{attrs:{"x":"4","y":"4","width":"16","height":"16","rx":"2","stroke":"currentColor","stroke-width":"2","fill":"none"}}),_vm._v(" "),_c('line',{attrs:{"x1":"8","y1":"9","x2":"16","y2":"9","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round"}}),_vm._v(" "),_c('line',{attrs:{"x1":"8","y1":"13","x2":"14","y2":"13","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round"}}),_vm._v(" "),_c('line',{attrs:{"x1":"8","y1":"17","x2":"12","y2":"17","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round"}})])]),_vm._v(" "),_c('div',{staticClass:"split-stat-content"},[_c('div',{staticClass:"split-stat-value"},[_vm._v(_vm._s(_vm.contestProblems.length))]),_vm._v(" "),_c('div',{staticClass:"split-stat-label"},[_vm._v("Problems")])])]),_vm._v(" "),_c('div',{staticClass:"split-stat-card"},[_c('div',{staticClass:"split-stat-icon"},[_c('svg',{attrs:{"viewBox":"0 0 24 24","fill":"none","xmlns":"http://www.w3.org/2000/svg","width":"24","height":"24"}},[_c('path',{attrs:{"d":"M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z","stroke":"currentColor","stroke-width":"2","fill":"none","stroke-linejoin":"round"}})])]),_vm._v(" "),_c('div',{staticClass:"split-stat-content"},[_c('div',{staticClass:"split-stat-value"},[_vm._v(_vm._s(_vm.contest.rule_type))]),_vm._v(" "),_c('div',{staticClass:"split-stat-label"},[_vm._v("Mode")])])])])]),_vm._v(" "),_c('div',{staticClass:"split-actions-section"},[_c('h3',{staticClass:"split-section-title"},[_c('Icon',{attrs:{"type":"ios-rocket"}}),_vm._v("\n                Quick Actions\n              ")],1),_vm._v(" "),(_vm.passwordFormVisible && !_vm.contestStarted)?_c('div',{staticClass:"split-password-box"},[_c('Icon',{staticClass:"split-lock-icon",attrs:{"type":"ios-lock"}}),_vm._v(" "),_c('p',{staticClass:"split-password-text"},[_vm._v("Password Required")]),_vm._v(" "),_c('Input',{staticClass:"split-password-input",attrs:{"type":"password","placeholder":"Enter password","size":"large"},on:{"on-enter":_vm.checkPassword},model:{value:(_vm.contestPassword),callback:function ($$v) {_vm.contestPassword=$$v},expression:"contestPassword"}}),_vm._v(" "),_c('Button',{staticClass:"split-action-btn split-primary-btn",attrs:{"type":"primary","size":"large","loading":_vm.btnLoading,"block":""},on:{"click":_vm.checkPassword}},[_c('Icon',{attrs:{"type":"ios-unlock"}}),_vm._v(" Unlock Contest\n                ")],1)],1):_c('div',{staticClass:"split-action-buttons"},[(!_vm.isContestEnded)?_c('Button',{staticClass:"split-action-btn split-primary-btn",attrs:{"type":"primary","size":"large","disabled":_vm.contestStatus === _vm.CONTEST_STATUS.NOT_START,"block":""},on:{"click":_vm.enterContest}},[_c('Icon',{attrs:{"type":"ios-rocket"}}),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.contestStatus === _vm.CONTEST_STATUS.NOT_START ? 'Contest Not Started' : 'Enter Contest'))])],1):_vm._e(),_vm._v(" "),(_vm.isContestEnded)?_c('Button',{staticClass:"split-action-btn split-secondary-btn",attrs:{"type":"default","size":"large","block":""},on:{"click":_vm.goToProblems}},[_c('Icon',{attrs:{"type":"ios-list-box"}}),_vm._v(" "),_c('span',[_vm._v("Enter Practice Mode")]),_vm._v(" "),_c('span',{staticClass:"split-btn-badge"},[_vm._v(_vm._s(_vm.contestProblems.length))])],1):_vm._e(),_vm._v(" "),_c('Button',{staticClass:"split-action-btn split-secondary-btn",attrs:{"type":"default","size":"large","block":""},on:{"click":_vm.goToRankings}},[_c('Icon',{attrs:{"type":"ios-podium"}}),_vm._v(" "),_c('span',[_vm._v("View Rankings")])],1)],1)])])])])]):_vm._e()],1)])}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var contest_ContestDetail = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/contest/ContestDetail.vue
function injectStyle (ssrContext) {
  __webpack_require__("D4WY")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-f8b61b40"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ContestDetail,
  contest_ContestDetail,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_contest_ContestDetail = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "5PlU":
/***/ (function(module, exports, __webpack_require__) {

var classof = __webpack_require__("RY/4");
var ITERATOR = __webpack_require__("dSzd")('iterator');
var Iterators = __webpack_require__("/bQp");
module.exports = __webpack_require__("FeBl").isIterable = function (it) {
  var O = Object(it);
  return O[ITERATOR] !== undefined
    || '@@iterator' in O
    // eslint-disable-next-line no-prototype-builtins
    || Iterators.hasOwnProperty(classof(O));
};


/***/ }),

/***/ "D4WY":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "Xd32":
/***/ (function(module, exports, __webpack_require__) {

__webpack_require__("+tPU");
__webpack_require__("zQR9");
module.exports = __webpack_require__("5PlU");


/***/ }),

/***/ "aIvz":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "d7EF":
/***/ (function(module, exports, __webpack_require__) {

"use strict";


exports.__esModule = true;

var _isIterable2 = __webpack_require__("us/S");

var _isIterable3 = _interopRequireDefault(_isIterable2);

var _getIterator2 = __webpack_require__("BO1k");

var _getIterator3 = _interopRequireDefault(_getIterator2);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

exports.default = function () {
  function sliceIterator(arr, i) {
    var _arr = [];
    var _n = true;
    var _d = false;
    var _e = undefined;

    try {
      for (var _i = (0, _getIterator3.default)(arr), _s; !(_n = (_s = _i.next()).done); _n = true) {
        _arr.push(_s.value);

        if (i && _arr.length === i) break;
      }
    } catch (err) {
      _d = true;
      _e = err;
    } finally {
      try {
        if (!_n && _i["return"]) _i["return"]();
      } finally {
        if (_d) throw _e;
      }
    }

    return _arr;
  }

  return function (arr, i) {
    if (Array.isArray(arr)) {
      return arr;
    } else if ((0, _isIterable3.default)(Object(arr))) {
      return sliceIterator(arr, i);
    } else {
      throw new TypeError("Invalid attempt to destructure non-iterable instance");
    }
  };
}();

/***/ }),

/***/ "mcg9":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/components/TrophyIcon.vue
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

/* harmony default export */ var TrophyIcon = ({
    name: 'TrophyIcon',
    props: {
        size: {
            type: [Number, String],
            default: 48
        },
        glow: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        wrapperStyle: function wrapperStyle() {
            return {
                width: typeof this.size === 'number' ? this.size + 'px' : this.size,
                height: typeof this.size === 'number' ? this.size + 'px' : this.size,
                filter: this.glow ? 'drop-shadow(0 0 15px rgba(74, 222, 128, 0.4))' : 'none'
            };
        }
    }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-182ecc06","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/components/TrophyIcon.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"trophy-icon-wrapper",style:(_vm.wrapperStyle)},[_c('svg',{staticClass:"trophy-svg",attrs:{"viewBox":"0 0 100 100","fill":"none","xmlns":"http://www.w3.org/2000/svg"}},[_c('defs',[_c('linearGradient',{attrs:{"id":"trophy-grad","x1":"0%","y1":"0%","x2":"100%","y2":"100%"}},[_c('stop',{attrs:{"offset":"0%","stop-color":"#4ADE80"}}),_vm._v(" "),_c('stop',{attrs:{"offset":"50%","stop-color":"#2DD4BF"}}),_vm._v(" "),_c('stop',{attrs:{"offset":"100%","stop-color":"#10B981"}})],1),_vm._v(" "),_c('filter',{attrs:{"id":"trophy-glow","x":"-20%","y":"-20%","width":"140%","height":"140%"}},[_c('feGaussianBlur',{attrs:{"stdDeviation":"3","result":"blur"}}),_vm._v(" "),_c('feComposite',{attrs:{"in":"SourceGraphic","in2":"blur","operator":"over"}})],1)],1),_vm._v(" "),_c('path',{attrs:{"d":"M25 35 H18 C13 35 13 55 18 55 H25","stroke":"url(#trophy-grad)","stroke-width":"5","stroke-linecap":"round","fill":"none"}}),_vm._v(" "),_c('path',{attrs:{"d":"M75 35 H82 C87 35 87 55 82 55 H75","stroke":"url(#trophy-grad)","stroke-width":"5","stroke-linecap":"round","fill":"none"}}),_vm._v(" "),_c('path',{attrs:{"d":"M35 85 L30 92 H70 L65 85 Z","fill":"url(#trophy-grad)"}}),_vm._v(" "),_c('rect',{attrs:{"x":"46","y":"75","width":"8","height":"10","fill":"url(#trophy-grad)"}}),_vm._v(" "),_c('path',{attrs:{"d":"M35 75 H65 L60 70 H40 Z","fill":"url(#trophy-grad)"}}),_vm._v(" "),_c('path',{attrs:{"d":"M25 25 C25 25 25 68 50 68 C75 68 75 25 75 25 H25Z","fill":"url(#trophy-grad)"}}),_vm._v(" "),_c('path',{attrs:{"d":"M30 30 C30 30 30 55 50 55","stroke":"white","stroke-opacity":"0.2","stroke-width":"2","stroke-linecap":"round","fill":"none"}}),_vm._v(" "),_c('text',{staticClass:"n-text",attrs:{"x":"50","y":"52","font-family":"'Inter', 'Segoe UI', Arial, sans-serif","font-size":"28","font-weight":"900","fill":"#0D1117","text-anchor":"middle"}},[_vm._v("N")])])])}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var components_TrophyIcon = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/components/TrophyIcon.vue
function injectStyle (ssrContext) {
  __webpack_require__("aIvz")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-182ecc06"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  TrophyIcon,
  components_TrophyIcon,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var oj_components_TrophyIcon = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "us/S":
/***/ (function(module, exports, __webpack_require__) {

module.exports = { "default": __webpack_require__("Xd32"), __esModule: true };

/***/ }),

/***/ "vi5v":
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

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/contest/children/ContestRank.vue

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






/* harmony default export */ var ContestRank = ({
    name: "ContestRank",
    data: function data() {
        return {
            contestID: "",
            total: 0,
            page: 1,
            query: {
                offset: 0,
                limit: 30,
                search: ""
            },
            dataRank: [],
            problems: [],
            myRank: null
        };
    },

    computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapState"])({
        contest: function contest(state) {
            return state.contest.contest;
        }
    }), Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(["isAuthenticated", "user"]), {
        isACM: function isACM() {
            return this.contest && this.contest.rule_type === "ACM";
        },
        contestStatusInfo: function contestStatusInfo() {
            return this.$store.getters.contestStatus;
        },
        countdown: function countdown() {
            if (!this.contest || !this.now) return '00:00:00';

            var targetTime = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(this.contest.end_time);
            if (this.contestStatusInfo === constants["a" /* CONTEST_STATUS */].NOT_START) {
                targetTime = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default()(this.contest.start_time);
            }

            var duration = momentfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll_default.a.duration(targetTime.diff(this.now));
            if (duration.asSeconds() <= 0) {
                return 'Ended';
            }

            var hours = Math.floor(duration.asHours());
            var mins = duration.minutes();
            var secs = duration.seconds();
            return hours.toString().padStart(2, '0') + ":" + mins.toString().padStart(2, '0') + ":" + secs.toString().padStart(2, '0');
        },
        now: function now() {
            return this.$store.state.contest.now;
        }
    }),
    mounted: function mounted() {
        this.contestID = this.$route.params.contestID;
        this.init();
    },

    methods: {
        init: function init() {
            this.getProblems();
            this.getRankData();
        },
        getProblems: function getProblems() {
            var _this = this;

            api["a" /* default */].getContestProblemList(this.contestID).then(function (res) {
                _this.problems = res.data.data;
            });
        },
        getRankData: function getRankData() {
            var _this2 = this;

            var rule = this.isACM ? "acm" : "oi";
            var params = {
                contest_id: this.contestID,
                offset: this.query.offset,
                limit: this.query.limit,
                search: this.query.search,
                rule: rule
            };
            api["a" /* default */].getContestRank(params).then(function (res) {
                _this2.dataRank = res.data.data.results;
                _this2.total = res.data.data.total;

                // Find my rank
                if (_this2.isAuthenticated && _this2.user) {
                    var me = _this2.dataRank.find(function (r) {
                        return r.user.username === _this2.user.username;
                    });
                    if (me) {
                        // This only works if I'm on the current page.
                        // To be really accurate, the backend should return 'my_rank'.
                    }
                }
            });
        },
        handleSearch: function handleSearch() {
            this.page = 1;
            this.query.offset = 0;
            this.getRankData();
        },
        onPageChange: function onPageChange(page) {
            this.query.offset = (page - 1) * this.query.limit;
            this.getRankData();
        },
        isMe: function isMe(username) {
            return this.user && this.user.username === username;
        },
        getRankClass: function getRankClass(rank) {
            if (rank === 1) return 'gold';
            if (rank === 2) return 'silver';
            if (rank === 3) return 'bronze';
            return '';
        },
        getSubmissionClass: function getSubmissionClass(row, problem) {
            var info = row.submission_info[problem.id];
            if (!info) return 'not-attempted';
            if (this.isACM) {
                return info.is_ac ? 'ac' : 'wa';
            } else {
                if (info.score === 100) return 'ac';
                if (info.score > 0) return 'partial';
                return 'wa';
            }
        }
    }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-4abd9a0a","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/contest/children/ContestRank.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"contest-rank-premium"},[_c('div',{staticClass:"rank-header-glass"},[_c('div',{staticClass:"header-left"},[_c('Tooltip',{attrs:{"content":"Back to Lobby"}},[_c('button',{staticClass:"rank-icon-back-btn",on:{"click":function($event){return _vm.$router.push({ name: 'contest-lobby', params: { contestID: _vm.contestID } })}}},[_c('svg',{attrs:{"width":"20","height":"20","viewBox":"0 0 24 24","fill":"none","xmlns":"http://www.w3.org/2000/svg"}},[_c('path',{attrs:{"d":"M20 12H4M4 12L10 18M4 12L10 6","stroke":"currentColor","stroke-width":"2.5","stroke-linecap":"round","stroke-linejoin":"round"}})])])]),_vm._v(" "),_c('h1',{staticClass:"rank-title"},[_vm._v("Leaderboard")])],1),_vm._v(" "),_c('div',{staticClass:"header-right"},[_c('div',{staticClass:"stat-pill"},[_c('span',{staticClass:"label"},[_vm._v("Participants")]),_vm._v(" "),_c('span',{staticClass:"value"},[_vm._v(_vm._s(_vm.total))])]),_vm._v(" "),(_vm.isAuthenticated && _vm.myRank)?_c('div',{staticClass:"stat-pill"},[_c('span',{staticClass:"label"},[_vm._v("Your Rank")]),_vm._v(" "),_c('span',{staticClass:"value highlight"},[_vm._v("#"+_vm._s(_vm.myRank))])]):_vm._e(),_vm._v(" "),_c('div',{staticClass:"rank-timer-pill",class:{ 'warning': _vm.contestStatusInfo === 1 }},[_c('span',{staticClass:"label"},[_vm._v("Time Remaining")]),_vm._v(" "),_c('div',{staticClass:"timer-wrap"},[_c('Icon',{attrs:{"type":"ios-time-outline"}}),_vm._v(" "),_c('span',{staticClass:"value"},[_vm._v(_vm._s(_vm.countdown))])],1)])])]),_vm._v(" "),_c('div',{staticClass:"rank-table-container glass-panel"},[_c('div',{staticClass:"table-controls"},[_c('Input',{staticClass:"search-input",attrs:{"placeholder":"Search handles...","icon":"ios-search"},on:{"on-enter":_vm.handleSearch},model:{value:(_vm.query.search),callback:function ($$v) {_vm.$set(_vm.query, "search", $$v)},expression:"query.search"}}),_vm._v(" "),_c('div',{staticClass:"pagination-top"},[_c('Page',{attrs:{"total":_vm.total,"page-size":_vm.query.limit,"simple":"","size":"small"},on:{"on-change":_vm.onPageChange}})],1)],1),_vm._v(" "),_c('div',{staticClass:"nexus-table-wrap"},[_c('table',{staticClass:"nexus-table"},[_c('thead',[_c('tr',[_c('th',{staticClass:"rank-col"},[_vm._v("Rank")]),_vm._v(" "),_c('th',{staticClass:"user-col"},[_vm._v("Competitor")]),_vm._v(" "),_c('th',{staticClass:"score-col"},[_vm._v(_vm._s(_vm.isACM ? 'AC / Penalty' : 'Total Score'))]),_vm._v(" "),_vm._l((_vm.problems),function(p){return _c('th',{key:p.id,staticClass:"prob-col"},[_c('Tooltip',{attrs:{"content":p._id + ': ' + p.title}},[_vm._v("\n                                "+_vm._s(p._id)+"\n                            ")])],1)})],2)]),_vm._v(" "),_c('tbody',_vm._l((_vm.dataRank),function(row,index){return _c('tr',{key:row.id,class:{ 'is-me': _vm.isMe(row.user.username) }},[_c('td',{staticClass:"rank-col"},[_c('div',{staticClass:"rank-badge",class:_vm.getRankClass(index + _vm.query.offset + 1)},[_vm._v("\n                                "+_vm._s(index + _vm.query.offset + 1)+"\n                            ")])]),_vm._v(" "),_c('td',{staticClass:"user-col"},[_c('div',{staticClass:"user-info"},[_c('Avatar',{attrs:{"src":row.user.avatar,"size":"small"}}),_vm._v(" "),_c('span',{staticClass:"username"},[_vm._v(_vm._s(row.user.username))])],1)]),_vm._v(" "),_c('td',{staticClass:"score-col"},[(_vm.isACM)?_c('div',{staticClass:"acm-score"},[_c('span',{staticClass:"ac-count"},[_vm._v(_vm._s(row.accepted_number))]),_vm._v(" "),_c('span',{staticClass:"penalty"},[_vm._v(_vm._s(_vm._f("secondFormat")(row.total_time)))])]):_c('div',{staticClass:"oi-score"},[_vm._v("\n                                "+_vm._s(row.total_score)+"\n                            ")])]),_vm._v(" "),_vm._l((_vm.problems),function(p){return _c('td',{key:p.id,staticClass:"prob-col"},[_c('div',{staticClass:"submission-cell",class:_vm.getSubmissionClass(row, p)},[(_vm.isACM)?[(row.submission_info[p.id])?_c('div',{staticClass:"acm-info"},[(row.submission_info[p.id].is_ac)?_c('span',{staticClass:"time"},[_vm._v("\n                                            "+_vm._s(_vm._f("secondFormat")(row.submission_info[p.id].ac_time))+"\n                                        ")]):_vm._e(),_vm._v(" "),(row.submission_info[p.id].error_number > 0)?_c('span',{staticClass:"errors"},[_vm._v("\n                                            (-"+_vm._s(row.submission_info[p.id].error_number)+")\n                                        ")]):_vm._e()]):_vm._e()]:[(row.submission_info[p.id])?_c('span',[_vm._v(_vm._s(row.submission_info[p.id].score))]):_vm._e()]],2)])})],2)}),0)])]),_vm._v(" "),_c('div',{staticClass:"rank-footer"},[_c('Page',{attrs:{"total":_vm.total,"page-size":_vm.query.limit,"current":_vm.page,"show-elevator":"","show-total":""},on:{"update:current":function($event){_vm.page=$event},"on-change":_vm.onPageChange}})],1)])])}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var children_ContestRank = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/contest/children/ContestRank.vue
function injectStyle (ssrContext) {
  __webpack_require__("woYn")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-4abd9a0a"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ContestRank,
  children_ContestRank,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var contest_children_ContestRank = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "woYn":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ })

});