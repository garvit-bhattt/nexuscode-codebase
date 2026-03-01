webpackJsonp([4],{

/***/ "AoXV":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "G3TW":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// EXTERNAL MODULE: ./src/utils/utils.js
var utils = __webpack_require__("oAV5");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/components/Highlight.vue
//
//
//
//

/* harmony default export */ var Highlight = ({
  name: 'highlight',
  data: function data() {
    return {
      styleObject: {
        'border-left': '2px solid green'
      }
    };
  },

  props: {
    language: {
      type: String
    },
    code: {
      required: true,
      type: String
    },
    borderColor: {
      type: String,
      default: 'green'
    }
  },
  watch: {
    'borderColor': function borderColor(newVal, oldVal) {
      this.styleObject['border-left'] = '2.5px solid ' + newVal;
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-42d1f142","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/components/Highlight.vue
var Highlight_render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('pre',{directives:[{name:"highlight",rawName:"v-highlight",value:(_vm.code),expression:"code"}]},[_c('code',{class:_vm.language,style:(_vm.styleObject)})])}
var staticRenderFns = []
var esExports = { render: Highlight_render, staticRenderFns: staticRenderFns }
/* harmony default export */ var components_Highlight = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/components/Highlight.vue
function injectStyle (ssrContext) {
  __webpack_require__("dJ2g")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-42d1f142"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  Highlight,
  components_Highlight,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var oj_components_Highlight = (Component.exports);

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/submission/SubmissionDetails.vue
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//






/* harmony default export */ var SubmissionDetails = ({
  name: 'submissionDetails',
  components: {
    Highlight: oj_components_Highlight
  },
  data: function data() {
    var _this = this;

    return {
      columns: [{
        title: this.$i18n.t('m.ID'),
        align: 'center',
        type: 'index'
      }, {
        title: this.$i18n.t('m.Status'),
        align: 'center',
        render: function render(h, params) {
          return h('Tag', {
            props: {
              color: constants["e" /* JUDGE_STATUS */][params.row.result].color
            }
          }, _this.$i18n.t('m.' + constants["e" /* JUDGE_STATUS */][params.row.result].name.replace(/ /g, '_')));
        }
      }, {
        title: this.$i18n.t('m.Memory'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils["a" /* default */].submissionMemoryFormat(params.row.memory));
        }
      }, {
        title: this.$i18n.t('m.Time'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils["a" /* default */].submissionTimeFormat(params.row.cpu_time));
        }
      }],
      submission: {
        result: '0',
        code: '',
        info: {
          data: []
        },
        statistic_info: {
          time_cost: '',
          memory_cost: ''
        }
      },
      isConcat: false,
      loading: false,
      websocket: null
    };
  },
  mounted: function mounted() {
    this.getSubmission();
    this.handleWebSocket();
  },
  beforeDestroy: function beforeDestroy() {
    if (this.websocket) {
      this.websocket.close();
    }
  },

  methods: {
    getSubmission: function getSubmission() {
      var _this2 = this;

      this.loading = true;
      api["a" /* default */].getSubmission(this.$route.params.id).then(function (res) {
        _this2.loading = false;
        var data = res.data.data;
        if (data.info && data.info.data && !_this2.isConcat) {
          // score exist means the submission is OI problem submission
          if (data.info.data[0].score !== undefined) {
            _this2.isConcat = true;
            var scoreColumn = {
              title: _this2.$i18n.t('m.Score'),
              align: 'center',
              key: 'score'
            };
            _this2.columns.push(scoreColumn);
            _this2.loadingTable = false;
          }
          if (_this2.isAdminRole) {
            _this2.isConcat = true;
            var adminColumn = [{
              title: _this2.$i18n.t('m.Real_Time'),
              align: 'center',
              render: function render(h, params) {
                return h('span', utils["a" /* default */].submissionTimeFormat(params.row.real_time));
              }
            }, {
              title: _this2.$i18n.t('m.Signal'),
              align: 'center',
              key: 'signal'
            }];
            _this2.columns = _this2.columns.concat(adminColumn);
          }
        }
        _this2.submission = data;
      }, function () {
        _this2.loading = false;
      });
    },
    shareSubmission: function shareSubmission(shared) {
      var _this3 = this;

      var data = { id: this.submission.id, shared: shared };
      api["a" /* default */].updateSubmission(data).then(function (res) {
        _this3.getSubmission();
        _this3.$success(_this3.$i18n.t('m.Succeeded'));
      }, function () {});
    },
    handleWebSocket: function handleWebSocket() {
      var _this4 = this;

      var id = this.$route.params.id;
      var protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      var url = protocol + '//' + window.location.host + '/ws/submission/' + id + '/';

      this.websocket = new WebSocket(url);

      this.websocket.onmessage = function (e) {
        var data = JSON.parse(e.data);
        var message = data.message;
        if (message.id === _this4.submission.id) {
          _this4.submission.result = message.result;
          _this4.submission.statistic_info = message.statistic_info;
          _this4.submission.info = message.info;
        }
      };
    }
  },
  computed: {
    status: function status() {
      return {
        type: constants["e" /* JUDGE_STATUS */][this.submission.result].type,
        statusName: constants["e" /* JUDGE_STATUS */][this.submission.result].name,
        color: constants["e" /* JUDGE_STATUS */][this.submission.result].color
      };
    },
    isCE: function isCE() {
      return this.submission.result === -2;
    },
    isAdminRole: function isAdminRole() {
      return this.$store.getters.isAdminRole;
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-7a5be786","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/submission/SubmissionDetails.vue
var SubmissionDetails_render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('Row',{attrs:{"type":"flex","justify":"space-around"}},[_c('Col',{attrs:{"span":20,"id":"status"}},[_c('Alert',{attrs:{"type":_vm.status.type,"showIcon":""}},[_c('span',{staticClass:"title"},[_vm._v(_vm._s(_vm.$t('m.' + _vm.status.statusName.replace(/ /g, "_"))))]),_vm._v(" "),_c('div',{staticClass:"content",attrs:{"slot":"desc"},slot:"desc"},[(_vm.isCE)?[_c('pre',[_vm._v(_vm._s(_vm.submission.statistic_info.err_info))])]:[_c('span',[_vm._v(_vm._s(_vm.$t('m.Time'))+": "+_vm._s(_vm._f("submissionTime")((_vm.submission.algorithm_time !== undefined ? _vm.submission.algorithm_time : _vm.submission.statistic_info.time_cost))))]),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.$t('m.Memory'))+": "+_vm._s(_vm._f("submissionMemory")(_vm.submission.statistic_info.memory_cost)))]),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.$t('m.Lang'))+": "+_vm._s(_vm.submission.language))]),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.$t('m.Author'))+": "+_vm._s(_vm.submission.username))])]],2)])],1),_vm._v(" "),(_vm.submission.info && !_vm.isCE)?_c('Col',{attrs:{"span":20}},[_c('Table',{attrs:{"stripe":"","loading":_vm.loading,"disabled-hover":true,"columns":_vm.columns,"data":_vm.submission.info.data}})],1):_vm._e(),_vm._v(" "),_c('Col',{attrs:{"span":20}},[_c('Highlight',{attrs:{"code":_vm.submission.code,"language":_vm.submission.language,"border-color":_vm.status.color}})],1),_vm._v(" "),(_vm.submission.can_unshare)?_c('Col',{attrs:{"span":20}},[_c('div',{attrs:{"id":"share-btn"}},[(_vm.submission.shared)?_c('Button',{attrs:{"type":"warning","size":"large"},on:{"click":function($event){return _vm.shareSubmission(false)}}},[_vm._v("\n      "+_vm._s(_vm.$t('m.UnShare'))+"\n    ")]):_c('Button',{attrs:{"type":"primary","size":"large"},on:{"click":function($event){return _vm.shareSubmission(true)}}},[_vm._v("\n      "+_vm._s(_vm.$t('m.Share'))+"\n    ")])],1)]):_vm._e()],1)}
var SubmissionDetails_staticRenderFns = []
var SubmissionDetails_esExports = { render: SubmissionDetails_render, staticRenderFns: SubmissionDetails_staticRenderFns }
/* harmony default export */ var submission_SubmissionDetails = (SubmissionDetails_esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/submission/SubmissionDetails.vue
function SubmissionDetails_injectStyle (ssrContext) {
  __webpack_require__("Q3jP")
}
var SubmissionDetails_normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var SubmissionDetails___vue_template_functional__ = false
/* styles */
var SubmissionDetails___vue_styles__ = SubmissionDetails_injectStyle
/* scopeId */
var SubmissionDetails___vue_scopeId__ = "data-v-7a5be786"
/* moduleIdentifier (server only) */
var SubmissionDetails___vue_module_identifier__ = null
var SubmissionDetails_Component = SubmissionDetails_normalizeComponent(
  SubmissionDetails,
  submission_SubmissionDetails,
  SubmissionDetails___vue_template_functional__,
  SubmissionDetails___vue_styles__,
  SubmissionDetails___vue_scopeId__,
  SubmissionDetails___vue_module_identifier__
)

/* harmony default export */ var views_submission_SubmissionDetails = __webpack_exports__["default"] = (SubmissionDetails_Component.exports);


/***/ }),

/***/ "Q3jP":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "dJ2g":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "tEBz":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/extends.js
var helpers_extends = __webpack_require__("Dd8w");
var extends_default = /*#__PURE__*/__webpack_require__.n(helpers_extends);

// EXTERNAL MODULE: ./node_modules/babel-runtime/core-js/get-iterator.js
var get_iterator = __webpack_require__("BO1k");
var get_iterator_default = /*#__PURE__*/__webpack_require__.n(get_iterator);

// EXTERNAL MODULE: ./node_modules/babel-runtime/core-js/object/assign.js
var object_assign = __webpack_require__("woOf");
var assign_default = /*#__PURE__*/__webpack_require__.n(object_assign);

// EXTERNAL MODULE: delegated ../node_modules/vuex/dist/vuex.esm.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("NYxO");

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// EXTERNAL MODULE: ./src/utils/utils.js
var utils = __webpack_require__("oAV5");

// EXTERNAL MODULE: ./src/utils/time.js
var utils_time = __webpack_require__("2hfY");

// EXTERNAL MODULE: ./src/pages/oj/components/Pagination.vue + 2 modules
var Pagination = __webpack_require__("26Oo");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/submission/SubmissionList.vue



//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//








/* harmony default export */ var SubmissionList = ({
  name: 'submissionList',
  components: {
    Pagination: Pagination["a" /* default */]
  },
  data: function data() {
    var _this = this;

    return {
      formFilter: {
        myself: false,
        result: '',
        username: ''
      },
      columns: [{
        title: this.$i18n.t('m.When'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils_time["a" /* default */].utcToLocal(params.row.create_time));
        }
      }, {
        title: this.$i18n.t('m.ID'),
        align: 'center',
        render: function render(h, params) {
          if (params.row.show_link) {
            return h('span', {
              style: {
                color: '#57a3f3',
                cursor: 'pointer'
              },
              on: {
                click: function click() {
                  // Prevent viewing submission details during active contest lock
                  if (_this.$store.state.contest && _this.$store.state.contest.started) {
                    _this.$Message.warning('Viewing submission details is disabled during contest');
                    return;
                  }
                  _this.$router.push('/status/' + params.row.id);
                }
              }
            }, params.row.id.slice(0, 12));
          } else {
            return h('span', params.row.id.slice(0, 12));
          }
        }
      }, {
        title: this.$i18n.t('m.Status'),
        align: 'center',
        render: function render(h, params) {
          return h('Tag', {
            props: {
              color: constants["e" /* JUDGE_STATUS */][params.row.result].color
            }
          }, _this.$i18n.t('m.' + constants["e" /* JUDGE_STATUS */][params.row.result].name.replace(/ /g, '_')));
        }
      }, {
        title: this.$i18n.t('m.Problem'),
        align: 'center',
        render: function render(h, params) {
          return h('span', {
            style: {
              color: '#57a3f3',
              cursor: 'pointer'
            },
            on: {
              click: function click() {
                if (_this.contestID) {
                  _this.$router.push({
                    name: 'contest-problem-details',
                    params: { problemID: params.row.problem, contestID: _this.contestID }
                  });
                } else {
                  _this.$router.push({ name: 'problem-details', params: { problemID: params.row.problem } });
                }
              }
            }
          }, params.row.problem_title || params.row.problem);
        }
      }, {
        title: this.$i18n.t('m.Time'),
        align: 'center',
        render: function render(h, params) {
          // Use algorithm_time (pure execution) if available, fallback to time_cost
          var time = params.row.algorithm_time !== undefined ? params.row.algorithm_time : params.row.statistic_info && params.row.statistic_info.time_cost;
          return h('span', time !== undefined ? utils["a" /* default */].submissionTimeFormat(time) : '--');
        }
      }, {
        title: this.$i18n.t('m.Memory'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils["a" /* default */].submissionMemoryFormat(params.row.statistic_info.memory_cost));
        }
      }, {
        title: this.$i18n.t('m.Language'),
        align: 'center',
        key: 'language'
      }, {
        title: this.$i18n.t('m.Author'),
        align: 'center',
        render: function render(h, params) {
          return h('a', {
            style: {
              'display': 'inline-block',
              'max-width': '150px'
            },
            on: {
              click: function click() {
                _this.$router.push({
                  name: 'user-home',
                  query: { username: params.row.username }
                });
              }
            }
          }, params.row.username);
        }
      }],
      loadingTable: false,
      submissions: [],
      total: 30,
      limit: 70,
      page: 1,
      contestID: '',
      problemID: '',
      routeName: '',
      JUDGE_STATUS: '',
      rejudge_column: false,
      pendingRequeueLoading: false
    };
  },
  mounted: function mounted() {
    this.init();
    this.JUDGE_STATUS = assign_default()({}, constants["e" /* JUDGE_STATUS */]);
    // 去除submitting的状态 和 两个
    delete this.JUDGE_STATUS['9'];
    delete this.JUDGE_STATUS['2'];
  },

  methods: {
    init: function init() {
      this.contestID = this.$route.params.contestID;
      var query = this.$route.query;
      this.problemID = query.problemID;
      this.formFilter.myself = query.myself === '1';
      this.formFilter.result = query.result || '';
      this.formFilter.username = query.username || '';
      this.page = parseInt(query.page) || 1;
      if (this.page < 1) {
        this.page = 1;
      }
      this.routeName = this.$route.name;
      this.getSubmissions();
    },
    buildQuery: function buildQuery() {
      return {
        myself: this.formFilter.myself === true ? '1' : '0',
        result: this.formFilter.result,
        username: this.formFilter.username,
        page: this.page
      };
    },
    getSubmissions: function getSubmissions() {
      var _this2 = this;

      var params = this.buildQuery();
      params.contest_id = this.contestID;
      params.problem_id = this.problemID;
      var offset = (this.page - 1) * this.limit;
      var func = this.contestID ? 'getContestSubmissionList' : 'getSubmissionList';
      this.loadingTable = true;
      api["a" /* default */][func](offset, this.limit, params).then(function (res) {
        var data = res.data.data;
        var _iteratorNormalCompletion = true;
        var _didIteratorError = false;
        var _iteratorError = undefined;

        try {
          for (var _iterator = get_iterator_default()(data.results), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
            var v = _step.value;

            v.loading = false;
          }
        } catch (err) {
          _didIteratorError = true;
          _iteratorError = err;
        } finally {
          try {
            if (!_iteratorNormalCompletion && _iterator.return) {
              _iterator.return();
            }
          } finally {
            if (_didIteratorError) {
              throw _iteratorError;
            }
          }
        }

        _this2.adjustRejudgeColumn();
        _this2.loadingTable = false;
        _this2.submissions = data.results;
        _this2.total = data.total;
      }).catch(function () {
        _this2.loadingTable = false;
      });
    },

    // 改变route， 通过监听route变化请求数据，这样可以产生route history， 用户返回时就会保存之前的状态
    changeRoute: function changeRoute() {
      var query = utils["a" /* default */].filterEmptyValue(this.buildQuery());
      query.contestID = this.contestID;
      query.problemID = this.problemID;
      var routeName = query.contestID ? 'contest-submission-list' : 'submission-list';
      this.$router.push({
        name: routeName,
        query: utils["a" /* default */].filterEmptyValue(query)
      });
    },
    goRoute: function goRoute(route) {
      this.$router.push(route);
    },
    adjustRejudgeColumn: function adjustRejudgeColumn() {
      var _this3 = this;

      if (!this.rejudgeColumnVisible || this.rejudge_column) {
        return;
      }
      var judgeColumn = {
        title: this.$i18n.t('m.Option'),
        fixed: 'right',
        align: 'center',
        width: 90,
        render: function render(h, params) {
          return h('Button', {
            props: {
              type: 'primary',
              size: 'small',
              loading: params.row.loading
            },
            on: {
              click: function click() {
                _this3.handleRejudge(params.row.id, params.index);
              }
            }
          }, _this3.$i18n.t('m.Rejudge'));
        }
      };
      this.columns.push(judgeColumn);
      this.rejudge_column = true;
    },
    handleResultChange: function handleResultChange(status) {
      this.page = 1;
      this.formFilter.result = status;
      this.changeRoute();
    },
    handleQueryChange: function handleQueryChange() {
      this.page = 1;
      this.changeRoute();
    },
    handleRejudge: function handleRejudge(id, index) {
      var _this4 = this;

      this.submissions[index].loading = true;
      api["a" /* default */].submissionRejudge(id).then(function (res) {
        _this4.submissions[index].loading = false;
        _this4.$success('Succeeded');
        _this4.getSubmissions();
      }, function () {
        _this4.submissions[index].loading = false;
      });
    },
    handleNextPage: function handleNextPage() {
      this.page++;
      this.changeRoute();
    },
    handleRequeuePending: function handleRequeuePending() {
      var _this5 = this;

      this.$Modal.confirm({
        title: 'Requeue Pending Submissions',
        content: 'Queue stale pending submissions (older than 2 minutes) for re-judging?',
        onOk: function onOk() {
          _this5.pendingRequeueLoading = true;
          api["a" /* default */].requeuePendingSubmissions({
            limit: 2000,
            min_age_minutes: 2
          }).then(function (res) {
            var queued = res.data && res.data.data ? res.data.data.queued : 0;
            _this5.$success('Queued ' + queued + ' pending submissions');
            _this5.getSubmissions();
          }).finally(function () {
            _this5.pendingRequeueLoading = false;
          });
        }
      });
    }
  },
  computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(['isAuthenticated', 'user']), {
    title: function title() {
      if (!this.contestID) {
        return this.$i18n.t('m.Status');
      } else if (this.problemID) {
        return this.$i18n.t('m.Problem_Submissions');
      } else {
        return this.$i18n.t('m.Submissions');
      }
    },
    status: function status() {
      return this.formFilter.result === '' ? this.$i18n.t('m.Status') : this.$i18n.t('m.' + constants["e" /* JUDGE_STATUS */][this.formFilter.result].name.replace(/ /g, '_'));
    },
    rejudgeColumnVisible: function rejudgeColumnVisible() {
      return !this.contestID && this.user.admin_type === constants["i" /* USER_TYPE */].SUPER_ADMIN;
    },
    pendingRequeueVisible: function pendingRequeueVisible() {
      return !this.contestID && this.user.admin_type === constants["i" /* USER_TYPE */].SUPER_ADMIN;
    }
  }),
  watch: {
    '$route': function $route(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.init();
      }
    },
    'rejudgeColumnVisible': function rejudgeColumnVisible() {
      this.adjustRejudgeColumn();
    },
    'isAuthenticated': function isAuthenticated() {
      this.init();
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-6df0d957","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/submission/SubmissionList.vue
var SubmissionList_render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"flex-container"},[_c('div',{attrs:{"id":"main"}},[_c('Panel',{attrs:{"shadow":""}},[_c('div',{attrs:{"slot":"title"},slot:"title"},[_vm._v(_vm._s(_vm.title))]),_vm._v(" "),_c('div',{attrs:{"slot":"extra"},slot:"extra"},[_c('ul',{staticClass:"filter"},[_c('li',[_c('Dropdown',{on:{"on-click":_vm.handleResultChange}},[_c('span',[_vm._v(_vm._s(_vm.status)+"\n                "),_c('Icon',{attrs:{"type":"arrow-down-b"}})],1),_vm._v(" "),_c('Dropdown-menu',{attrs:{"slot":"list"},slot:"list"},[_c('Dropdown-item',{attrs:{"name":""}},[_vm._v(_vm._s(_vm.$t('m.All')))]),_vm._v(" "),_vm._l((Object.keys(_vm.JUDGE_STATUS)),function(status){return _c('Dropdown-item',{key:status,attrs:{"name":status}},[_vm._v("\n                  "+_vm._s(_vm.$t('m.' + _vm.JUDGE_STATUS[status].name.replace(/ /g, "_")))+"\n                ")])})],2)],1)],1),_vm._v(" "),_c('li',[_c('i-switch',{attrs:{"size":"large"},on:{"on-change":_vm.handleQueryChange},model:{value:(_vm.formFilter.myself),callback:function ($$v) {_vm.$set(_vm.formFilter, "myself", $$v)},expression:"formFilter.myself"}},[_c('span',{attrs:{"slot":"open"},slot:"open"},[_vm._v(_vm._s(_vm.$t('m.Mine')))]),_vm._v(" "),_c('span',{attrs:{"slot":"close"},slot:"close"},[_vm._v(_vm._s(_vm.$t('m.All')))])])],1),_vm._v(" "),_c('li',[_c('Input',{attrs:{"placeholder":_vm.$t('m.Search_Author')},on:{"on-enter":_vm.handleQueryChange},model:{value:(_vm.formFilter.username),callback:function ($$v) {_vm.$set(_vm.formFilter, "username", $$v)},expression:"formFilter.username"}})],1),_vm._v(" "),_c('li',[_c('Button',{attrs:{"type":"info","icon":"refresh"},on:{"click":_vm.getSubmissions}},[_vm._v(_vm._s(_vm.$t('m.Refresh')))])],1),_vm._v(" "),(_vm.pendingRequeueVisible)?_c('li',[_c('Button',{attrs:{"type":"warning","icon":"ios-loop-strong","loading":_vm.pendingRequeueLoading},on:{"click":_vm.handleRequeuePending}},[_vm._v("\n              Requeue Pending\n            ")])],1):_vm._e()])]),_vm._v(" "),_c('Table',{attrs:{"stripe":"","disabled-hover":true,"columns":_vm.columns,"data":_vm.submissions,"loading":_vm.loadingTable}}),_vm._v(" "),(_vm.total > _vm.limit)?_c('div',{staticClass:"pagination-wrapper"},[_c('Button',{staticClass:"next-page-btn",attrs:{"type":"primary","disabled":(_vm.page * _vm.limit) >= _vm.total},on:{"click":_vm.handleNextPage}},[_vm._v("\n          Next Page "),_c('Icon',{attrs:{"type":"chevron-right"}})],1)],1):_vm._e()],1)],1)])}
var staticRenderFns = []
var esExports = { render: SubmissionList_render, staticRenderFns: staticRenderFns }
/* harmony default export */ var submission_SubmissionList = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/submission/SubmissionList.vue
function injectStyle (ssrContext) {
  __webpack_require__("AoXV")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-6df0d957"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  SubmissionList,
  submission_SubmissionList,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_submission_SubmissionList = __webpack_exports__["default"] = (Component.exports);


/***/ })

});