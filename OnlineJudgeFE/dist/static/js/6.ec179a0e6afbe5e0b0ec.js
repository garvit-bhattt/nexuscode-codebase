webpackJsonp([6],{

/***/ "JM4b":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "e+r2":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "iKNO":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: ./src/pages/oj/components/Pagination.vue + 2 modules
var Pagination = __webpack_require__("26Oo");

// EXTERNAL MODULE: ./src/utils/utils.js
var utils = __webpack_require__("oAV5");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/rank/ACMRank.vue
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//






/* harmony default export */ var ACMRank = ({
  name: 'acm-rank',
  components: {
    Pagination: Pagination["a" /* default */]
  },
  data: function data() {
    var _this = this;

    return {
      page: 1,
      limit: 70,
      total: 0,
      loadingTable: false,
      dataRank: [],
      columns: [{
        align: 'center',
        width: 60,
        render: function render(h, params) {
          return h('span', {}, params.index + (_this.page - 1) * _this.limit + 1);
        }
      }, {
        title: this.$i18n.t('m.User_User'),
        align: 'center',
        render: function render(h, params) {
          return h('a', {
            style: {
              'display': 'inline-block',
              'max-width': '200px'
            },
            on: {
              click: function click() {
                _this.$router.push({
                  name: 'user-home',
                  query: { username: params.row.user.username }
                });
              }
            }
          }, params.row.user.username);
        }
      }, {
        title: this.$i18n.t('m.mood'),
        align: 'center',
        key: 'mood'
      }, {
        title: this.$i18n.t('m.AC'),
        align: 'center',
        key: 'accepted_number'
      }, {
        title: this.$i18n.t('m.Total'),
        align: 'center',
        key: 'submission_number'
      }, {
        title: this.$i18n.t('m.Rating'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils["a" /* default */].getACRate(params.row.accepted_number, params.row.submission_number));
        }
      }],
      options: {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: [this.$i18n.t('m.AC'), this.$i18n.t('m.Total')]
        },
        grid: {
          x: '3%',
          x2: '3%'
        },
        toolbox: {
          show: true,
          feature: {
            dataView: { show: true, readOnly: true },
            magicType: { show: true, type: ['line', 'bar', 'stack'] },
            saveAsImage: { show: true }
          },
          right: '10%'
        },
        calculable: true,
        xAxis: [{
          type: 'category',
          data: ['root'],
          axisLabel: {
            interval: 0,
            showMinLabel: true,
            showMaxLabel: true,
            align: 'center',
            formatter: function formatter(value, index) {
              return utils["a" /* default */].breakLongWords(value, 10);
            }
          }
        }],
        yAxis: [{
          type: 'value'
        }],
        series: [{
          name: this.$i18n.t('m.AC'),
          type: 'bar',
          data: [0],
          markPoint: {
            data: [{ type: 'max', name: 'max' }]
          }
        }, {
          name: this.$i18n.t('m.Total'),
          type: 'bar',
          data: [0],
          markPoint: {
            data: [{ type: 'max', name: 'max' }]
          }
        }]
      }
    };
  },
  mounted: function mounted() {
    this.getRankData(1);
  },

  methods: {
    getRankData: function getRankData(page) {
      var _this2 = this;

      var offset = (page - 1) * this.limit;
      var bar = this.$refs.chart;
      bar.showLoading({ maskColor: 'rgba(250, 250, 250, 0.8)' });
      this.loadingTable = true;
      api["a" /* default */].getUserRank(offset, this.limit, constants["g" /* RULE_TYPE */].ACM).then(function (res) {
        _this2.loadingTable = false;
        if (page === 1) {
          _this2.changeCharts(res.data.data.results.slice(0, 10));
        }
        _this2.total = res.data.data.total;
        _this2.dataRank = res.data.data.results;
        bar.hideLoading();
      }).catch(function () {
        _this2.loadingTable = false;
        bar.hideLoading();
      });
    },
    handleNextPage: function handleNextPage() {
      this.page++;
      this.getRankData(this.page);
    },
    changeCharts: function changeCharts(rankData) {
      var usernames = [],
          acData = [],
          totalData = [];

      rankData.forEach(function (ele) {
        usernames.push(ele.user.username);
        acData.push(ele.accepted_number);
        totalData.push(ele.submission_number);
      });
      this.options.xAxis[0].data = usernames;
      this.options.series[0].data = acData;
      this.options.series[1].data = totalData;
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-08ff6efe","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/rank/ACMRank.vue
var ACMRank_render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('Row',{attrs:{"type":"flex","justify":"space-around"}},[_c('Col',{attrs:{"span":22}},[_c('Panel',{attrs:{"padding":10}},[_c('div',{attrs:{"slot":"title"},slot:"title"},[_vm._v(_vm._s(_vm.$t('m.ACM_Ranklist')))]),_vm._v(" "),_c('div',{staticClass:"echarts"},[_c('ECharts',{ref:"chart",attrs:{"options":_vm.options,"auto-resize":""}})],1)]),_vm._v(" "),_c('Table',{attrs:{"data":_vm.dataRank,"columns":_vm.columns,"loading":_vm.loadingTable,"size":"large"}}),_vm._v(" "),(_vm.total > _vm.limit)?_c('div',{staticClass:"pagination-wrapper"},[_c('Button',{staticClass:"next-page-btn",attrs:{"type":"primary","disabled":(_vm.page * _vm.limit) >= _vm.total},on:{"click":_vm.handleNextPage}},[_vm._v("\n      Next Page "),_c('Icon',{attrs:{"type":"chevron-right"}})],1)],1):_vm._e()],1)],1)}
var staticRenderFns = []
var esExports = { render: ACMRank_render, staticRenderFns: staticRenderFns }
/* harmony default export */ var rank_ACMRank = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/rank/ACMRank.vue
function injectStyle (ssrContext) {
  __webpack_require__("JM4b")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-08ff6efe"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ACMRank,
  rank_ACMRank,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_rank_ACMRank = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "sW7o":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: ./src/pages/oj/components/Pagination.vue + 2 modules
var Pagination = __webpack_require__("26Oo");

// EXTERNAL MODULE: ./src/utils/utils.js
var utils = __webpack_require__("oAV5");

// EXTERNAL MODULE: ./src/utils/constants.js
var constants = __webpack_require__("FN8c");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/rank/OIRank.vue
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//






/* harmony default export */ var OIRank = ({
  name: 'acm-rank',
  components: {
    Pagination: Pagination["a" /* default */]
  },
  data: function data() {
    var _this = this;

    return {
      page: 1,
      limit: 70,
      total: 0,
      dataRank: [],
      columns: [{
        align: 'center',
        width: 60,
        render: function render(h, params) {
          return h('span', {}, params.index + (_this.page - 1) * _this.limit + 1);
        }
      }, {
        title: this.$i18n.t('m.User_User'),
        align: 'center',
        render: function render(h, params) {
          return h('a', {
            style: {
              'display': 'inline-block',
              'max-width': '200px'
            },
            on: {
              click: function click() {
                _this.$router.push({
                  name: 'user-home',
                  query: { username: params.row.user.username }
                });
              }
            }
          }, params.row.user.username);
        }
      }, {
        title: this.$i18n.t('m.mood'),
        align: 'center',
        key: 'mood'
      }, {
        title: this.$i18n.t('m.Score'),
        align: 'center',
        key: 'total_score'
      }, {
        title: this.$i18n.t('m.AC'),
        align: 'center',
        key: 'accepted_number'
      }, {
        title: this.$i18n.t('m.Total'),
        align: 'center',
        key: 'submission_number'
      }, {
        title: this.$i18n.t('m.Rating'),
        align: 'center',
        render: function render(h, params) {
          return h('span', utils["a" /* default */].getACRate(params.row.accepted_number, params.row.submission_number));
        }
      }],
      options: {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: [this.$i18n.t('m.Score')]
        },
        grid: {
          x: '3%',
          x2: '3%'
        },
        toolbox: {
          show: true,
          feature: {
            dataView: { show: true, readOnly: true },
            magicType: { show: true, type: ['line', 'bar'] },
            saveAsImage: { show: true }
          },
          right: '10%'
        },
        calculable: true,
        xAxis: [{
          type: 'category',
          data: ['root'],
          boundaryGap: true,
          axisLabel: {
            interval: 0,
            showMinLabel: true,
            showMaxLabel: true,
            align: 'center',
            formatter: function formatter(value, index) {
              return utils["a" /* default */].breakLongWords(value, 14);
            }
          },
          axisTick: {
            alignWithLabel: true
          }
        }],
        yAxis: [{
          type: 'value'
        }],
        series: [{
          name: this.$i18n.t('m.Score'),
          type: 'bar',
          data: [0],
          barMaxWidth: '80',
          markPoint: {
            data: [{ type: 'max', name: 'max' }]
          }
        }]
      }
    };
  },
  mounted: function mounted() {
    this.getRankData(1);
  },

  methods: {
    getRankData: function getRankData(page) {
      var _this2 = this;

      var offset = (page - 1) * this.limit;
      var bar = this.$refs.chart;
      bar.showLoading({ maskColor: 'rgba(250, 250, 250, 0.8)' });
      api["a" /* default */].getUserRank(offset, this.limit, constants["g" /* RULE_TYPE */].OI).then(function (res) {
        if (page === 1) {
          _this2.changeCharts(res.data.data.results.slice(0, 10));
        }
        _this2.total = res.data.data.total;
        _this2.dataRank = res.data.data.results;
        bar.hideLoading();
      });
    },
    handleNextPage: function handleNextPage() {
      this.page++;
      this.getRankData(this.page);
    },
    changeCharts: function changeCharts(rankData) {
      var usernames = [],
          scores = [];

      rankData.forEach(function (ele) {
        usernames.push(ele.user.username);
        scores.push(ele.total_score);
      });
      this.options.xAxis[0].data = usernames;
      this.options.series[0].data = scores;
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-3ae288ea","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/rank/OIRank.vue
var OIRank_render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('Row',{attrs:{"type":"flex","justify":"space-around"}},[_c('Col',{attrs:{"span":22}},[_c('Panel',{attrs:{"padding":10}},[_c('div',{attrs:{"slot":"title"},slot:"title"},[_vm._v(_vm._s(_vm.$t('m.OI_Ranklist')))]),_vm._v(" "),_c('div',{staticClass:"echarts"},[_c('ECharts',{ref:"chart",attrs:{"options":_vm.options,"auto-resize":""}})],1)]),_vm._v(" "),_c('Table',{attrs:{"data":_vm.dataRank,"columns":_vm.columns,"size":"large"}}),_vm._v(" "),(_vm.total > _vm.limit)?_c('div',{staticClass:"pagination-wrapper"},[_c('Button',{staticClass:"next-page-btn",attrs:{"type":"primary","disabled":(_vm.page * _vm.limit) >= _vm.total},on:{"click":_vm.handleNextPage}},[_vm._v("\n      Next Page "),_c('Icon',{attrs:{"type":"chevron-right"}})],1)],1):_vm._e()],1)],1)}
var staticRenderFns = []
var esExports = { render: OIRank_render, staticRenderFns: staticRenderFns }
/* harmony default export */ var rank_OIRank = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/rank/OIRank.vue
function injectStyle (ssrContext) {
  __webpack_require__("e+r2")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-3ae288ea"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  OIRank,
  rank_OIRank,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_rank_OIRank = __webpack_exports__["default"] = (Component.exports);


/***/ })

});