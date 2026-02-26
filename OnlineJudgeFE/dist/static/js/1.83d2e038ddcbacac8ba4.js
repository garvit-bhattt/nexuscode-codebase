webpackJsonp([1],{

/***/ "f0sc":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "s44H":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/helpers/extends.js
var helpers_extends = __webpack_require__("Dd8w");
var extends_default = /*#__PURE__*/__webpack_require__.n(helpers_extends);

// EXTERNAL MODULE: delegated ../node_modules/vuex/dist/vuex.esm.js from dll-reference vendor_b64803bb9c9d73e1de74_dll
var vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll = __webpack_require__("NYxO");

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/setting/Settings.vue

//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//




/* harmony default export */ var Settings = ({
  name: 'Settings',
  data: function data() {
    return {
      username: ''
    };
  },
  mounted: function mounted() {
    this.init();
  },

  methods: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapActions"])(['changeDomTitle']), {
    init: function init() {
      this.username = this.$store.getters.user.username;
      this.changeDomTitle({ title: 'Settings' });
    },
    goRoute: function goRoute(route) {
      this.$router.push(route);
    },
    isRoute: function isRoute(name) {
      return this.$route.name === name;
    },
    handleLogout: function handleLogout() {
      var _this = this;

      api["a" /* default */].logout().then(function () {
        _this.$success('Logged out successfully');
        _this.$router.push('/');
        location.reload();
      });
    },
    getGithubUsername: function getGithubUsername(url) {
      if (!url) return '';
      var cleanUrl = url.endsWith('/') ? url.slice(0, -1) : url;
      return cleanUrl.split('/').pop();
    },
    goToAdmin: function goToAdmin() {
      window.open('/admin/');
    }
  }),
  computed: extends_default()({}, Object(vuex_esmfrom_dll_reference_vendor_b64803bb9c9d73e1de74_dll["mapGetters"])(['user', 'profile', 'isAdminRole']), {
    level: function level() {
      if (!this.profile.xp) return 1;
      return Math.floor(Math.sqrt(this.profile.xp / 10)) + 1;
    },
    nextLevelXp: function nextLevelXp() {
      return 10 * Math.pow(this.level, 2);
    },
    xpPercent: function xpPercent() {
      if (!this.profile.xp) return 0;
      var currentLevelStart = 10 * Math.pow(this.level - 1, 2);
      var nextLevelStart = 10 * Math.pow(this.level, 2);
      var progress = (this.profile.xp - currentLevelStart) / (nextLevelStart - currentLevelStart) * 100;
      return Math.min(Math.max(progress, 0), 100);
    }
  })
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-50fb97ed","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/setting/Settings.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"dashboard-container"},[_c('div',{staticClass:"secondary-navbar"},[_c('div',{staticClass:"nav-content"},[_c('div',{class:['nav-item', { active: _vm.isRoute('user-home') }],on:{"click":function($event){return _vm.goRoute('/dashboard')}}},[_c('Icon',{attrs:{"type":"ios-book-outline"}}),_vm._v(" Overview\n      ")],1),_vm._v(" "),_c('div',{class:['nav-item', { active: _vm.isRoute('profile-setting') || _vm.isRoute('default-setting') }],on:{"click":function($event){return _vm.goRoute('/setting/profile')}}},[_c('Icon',{attrs:{"type":"ios-person-outline"}}),_vm._v(" Profile\n      ")],1),_vm._v(" "),_c('div',{class:['nav-item', { active: _vm.isRoute('account-setting') }],on:{"click":function($event){return _vm.goRoute('/setting/account')}}},[_c('Icon',{attrs:{"type":"ios-gear-outline"}}),_vm._v(" Account\n      ")],1),_vm._v(" "),_c('div',{class:['nav-item', { active: _vm.isRoute('security-setting') }],on:{"click":function($event){return _vm.goRoute('/setting/security')}}},[_c('Icon',{attrs:{"type":"ios-locked-outline"}}),_vm._v(" Security\n      ")],1),_vm._v(" "),(_vm.isAdminRole)?_c('div',{staticClass:"nav-item",on:{"click":_vm.goToAdmin}},[_c('Icon',{attrs:{"type":"ios-settings-strong"}}),_vm._v(" Admin Panel\n      ")],1):_vm._e(),_vm._v(" "),_c('div',{staticClass:"nav-item logout",on:{"click":_vm.handleLogout}},[_c('Icon',{attrs:{"type":"log-out"}}),_vm._v(" Logout\n      ")],1)])]),_vm._v(" "),_c('div',{staticClass:"dashboard-grid"},[_c('div',{staticClass:"col-left"},[_c('div',{staticClass:"profile-sidebar"},[_c('div',{staticClass:"avatar-section"},[_c('img',{staticClass:"avatar",attrs:{"src":_vm.profile.avatar}}),_vm._v(" "),(_vm.profile.mood)?_c('div',{staticClass:"status-badge"},[_c('Icon',{attrs:{"type":"happy-outline"}})],1):_vm._e()]),_vm._v(" "),_c('div',{staticClass:"profile-names"},[_c('h1',{staticClass:"fullname"},[_vm._v(_vm._s(_vm.profile.user ? _vm.profile.user.username : ''))]),_vm._v(" "),_c('h2',{staticClass:"username"},[_vm._v(_vm._s(_vm.profile.user ? _vm.profile.user.username : ''))])]),_vm._v(" "),(_vm.profile.mood)?_c('div',{staticClass:"profile-bio"},[_vm._v("\n          "+_vm._s(_vm.profile.mood)+"\n        ")]):_vm._e(),_vm._v(" "),_c('div',{staticClass:"profile-meta"},[(_vm.profile.school)?_c('div',{staticClass:"meta-item"},[_c('Icon',{staticClass:"meta-icon",attrs:{"type":"ios-people-outline"}}),_vm._v(" "),_c('span',[_vm._v(_vm._s(_vm.profile.school))])],1):_vm._e(),_vm._v(" "),_c('div',{staticClass:"meta-item"},[_c('Icon',{staticClass:"meta-icon",attrs:{"type":"ios-location-outline"}}),_vm._v(" "),_c('span',[_vm._v("India")])],1),_vm._v(" "),(_vm.profile.user && _vm.profile.user.email)?_c('div',{staticClass:"meta-item"},[_c('Icon',{staticClass:"meta-icon",attrs:{"type":"ios-email-outline"}}),_vm._v(" "),_c('a',{attrs:{"href":'mailto:' + _vm.profile.user.email}},[_vm._v(_vm._s(_vm.profile.user.email))])],1):_vm._e(),_vm._v(" "),(_vm.profile.blog)?_c('div',{staticClass:"meta-item"},[_c('Icon',{staticClass:"meta-icon",attrs:{"type":"link"}}),_vm._v(" "),_c('a',{attrs:{"href":_vm.profile.blog,"target":"_blank"}},[_vm._v(_vm._s(_vm.profile.blog))])],1):_vm._e(),_vm._v(" "),(_vm.profile.github)?_c('div',{staticClass:"meta-item"},[_c('Icon',{staticClass:"meta-icon",attrs:{"type":"social-github"}}),_vm._v(" "),_c('a',{attrs:{"href":_vm.profile.github,"target":"_blank"}},[_vm._v(_vm._s(_vm.getGithubUsername(_vm.profile.github)))])],1):_vm._e()]),_vm._v(" "),_c('div',{staticClass:"gamification-stats"},[_c('div',{staticClass:"level-info"},[_c('span',{staticClass:"level-label"},[_vm._v("Level "+_vm._s(_vm.level))]),_vm._v(" "),_c('Progress',{staticClass:"xp-progress",attrs:{"percent":_vm.xpPercent,"status":"active","stroke-width":6,"hide-info":""}}),_vm._v(" "),_c('span',{staticClass:"xp-text"},[_vm._v(_vm._s(_vm.profile.xp)+" / "+_vm._s(_vm.nextLevelXp)+" XP")])],1)])])]),_vm._v(" "),_c('div',{staticClass:"col-content"},[_c('transition',{attrs:{"name":"fadeInUp","mode":"out-in"}},[_c('router-view')],1)],1)])])}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var setting_Settings = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/setting/Settings.vue
function injectStyle (ssrContext) {
  __webpack_require__("f0sc")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-50fb97ed"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  Settings,
  setting_Settings,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_setting_Settings = __webpack_exports__["default"] = (Component.exports);


/***/ })

});