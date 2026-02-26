webpackJsonp([5],{

/***/ "04zp":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./node_modules/babel-runtime/core-js/object/assign.js
var object_assign = __webpack_require__("woOf");
var assign_default = /*#__PURE__*/__webpack_require__.n(object_assign);

// EXTERNAL MODULE: ./src/pages/oj/components/mixins/index.js + 2 modules
var mixins = __webpack_require__("y2MC");

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/user/ResetPassword.vue

//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//




/* harmony default export */ var ResetPassword = ({
  name: 'reset-password',
  mixins: [mixins["a" /* FormMixin */]],
  data: function data() {
    var _this = this;

    var CheckPassword = function CheckPassword(rule, value, callback) {
      if (_this.formResetPassword.passwdCheck !== '') {
        // 对第二个密码框再次验证
        _this.$refs.formResetPassword.validateField('passwordAgain');
      }
      callback();
    };

    var CheckAgainPassword = function CheckAgainPassword(rule, value, callback) {
      if (value !== _this.formResetPassword.password) {
        callback(new Error(_this.$i18n.t('m.password_does_not_match')));
      }
      callback();
    };
    return {
      btnLoading: false,
      captchaSrc: '',
      resetSuccess: false,
      formResetPassword: {
        captcha: '',
        password: '',
        passwordAgain: '',
        token: ''
      },
      ruleResetPassword: {
        password: [{ required: true, trigger: 'blur', min: 6, max: 20 }, { validator: CheckPassword, trigger: 'blur' }],
        passwordAgain: [{ required: true, validator: CheckAgainPassword, trigger: 'change' }],
        captcha: [{ required: true, trigger: 'blur', min: 1, max: 10 }]
      }
    };
  },
  mounted: function mounted() {
    this.formResetPassword.token = this.$route.params.token;
    this.getCaptchaSrc();
  },

  methods: {
    resetPassword: function resetPassword() {
      var _this2 = this;

      this.validateForm('formResetPassword').then(function (valid) {
        _this2.btnLoading = true;
        var data = assign_default()({}, _this2.formResetPassword);
        delete data.passwordAgain;
        api["a" /* default */].resetPassword(data).then(function (res) {
          _this2.btnLoading = false;
          _this2.resetSuccess = true;
        }, function (_) {
          _this2.btnLoading = false;
          _this2.formResetPassword.captcha = '';
          _this2.getCaptchaSrc();
        });
      });
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-1c26c340","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/user/ResetPassword.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('Panel',{staticClass:"container",attrs:{"padding":30}},[_c('div',{staticClass:"center",attrs:{"slot":"title"},slot:"title"},[_vm._v(_vm._s(_vm.$t('m.Reset_Password')))]),_vm._v(" "),(!_vm.resetSuccess)?[_c('Form',{ref:"formResetPassword",attrs:{"model":_vm.formResetPassword,"rules":_vm.ruleResetPassword}},[_c('Form-item',{attrs:{"prop":"password"}},[_c('Input',{attrs:{"type":"password","placeholder":_vm.$t('m.RPassword'),"size":"large"},model:{value:(_vm.formResetPassword.password),callback:function ($$v) {_vm.$set(_vm.formResetPassword, "password", $$v)},expression:"formResetPassword.password"}},[_c('Icon',{attrs:{"slot":"prepend","type":"ios-locked-outline"},slot:"prepend"})],1)],1),_vm._v(" "),_c('Form-item',{attrs:{"prop":"passwordAgain"}},[_c('Input',{attrs:{"type":"password","placeholder":_vm.$t('m.RPassword_Again'),"size":"large"},model:{value:(_vm.formResetPassword.passwordAgain),callback:function ($$v) {_vm.$set(_vm.formResetPassword, "passwordAgain", $$v)},expression:"formResetPassword.passwordAgain"}},[_c('Icon',{attrs:{"slot":"prepend","type":"ios-locked-outline"},slot:"prepend"})],1)],1),_vm._v(" "),_c('Form-item',{staticStyle:{"margin-bottom":"10px"},attrs:{"prop":"captcha"}},[_c('div',{attrs:{"id":"captcha"}},[_c('div',{attrs:{"id":"captchaCode"}},[_c('Input',{attrs:{"placeholder":_vm.$t('m.RCaptcha'),"size":"large"},model:{value:(_vm.formResetPassword.captcha),callback:function ($$v) {_vm.$set(_vm.formResetPassword, "captcha", $$v)},expression:"formResetPassword.captcha"}},[_c('Icon',{attrs:{"slot":"prepend","type":"ios-lightbulb-outline"},slot:"prepend"})],1)],1),_vm._v(" "),_c('div',{attrs:{"id":"captchaImg"}},[_c('Tooltip',{attrs:{"content":"Click to refresh","placement":"top"}},[_c('img',{attrs:{"src":_vm.captchaSrc},on:{"click":_vm.getCaptchaSrc}})])],1)])])],1),_vm._v(" "),_c('Button',{staticClass:"btn",attrs:{"type":"primary","long":"","loading":_vm.btnLoading},on:{"click":_vm.resetPassword}},[_vm._v(_vm._s(_vm.$t('m.Reset_Password'))+"\n  ")])]:[_c('Alert',{attrs:{"type":"success"}},[_vm._v(_vm._s(_vm.$t('m.Your_password_has_been_reset')))])]],2)}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var user_ResetPassword = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/user/ResetPassword.vue
function injectStyle (ssrContext) {
  __webpack_require__("xImk")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-1c26c340"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ResetPassword,
  user_ResetPassword,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_user_ResetPassword = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "DQgc":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ }),

/***/ "WaBM":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
Object.defineProperty(__webpack_exports__, "__esModule", { value: true });

// EXTERNAL MODULE: ./src/pages/oj/api.js
var api = __webpack_require__("8Q2T");

// EXTERNAL MODULE: ./src/pages/oj/components/mixins/index.js + 2 modules
var mixins = __webpack_require__("y2MC");

// CONCATENATED MODULE: ./node_modules/babel-loader/lib!./node_modules/vue-loader/lib/selector.js?type=script&index=0!./src/pages/oj/views/user/ApplyResetPassword.vue
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//




/* harmony default export */ var ApplyResetPassword = ({
  mixins: [mixins["a" /* FormMixin */]],
  data: function data() {
    var _this = this;

    var CheckEmailExist = function CheckEmailExist(rule, value, callback) {
      if (value !== '') {
        api["a" /* default */].checkUsernameOrEmail(undefined, value).then(function (res) {
          if (res.data.data.email === false) {
            callback(new Error(_this.$i18n.t('m.The_email_doesnt_exist')));
          } else {
            callback();
          }
        }, function (_) {
          return callback();
        });
      } else {
        callback();
      }
    };
    return {
      captchaSrc: '',
      successApply: false,
      btnLoading: false,
      formResetPassword: {
        email: '',
        captcha: ''
      },
      ruleResetPassword: {
        email: [{ required: true, type: 'email', trigger: 'blur' }, { validator: CheckEmailExist, trigger: 'blur' }],
        captcha: [{ required: true, trigger: 'blur', min: 1, max: 10 }]
      }
    };
  },
  mounted: function mounted() {
    this.getCaptchaSrc();
  },

  methods: {
    sendEmail: function sendEmail() {
      var _this2 = this;

      this.validateForm('formResetPassword').then(function () {
        _this2.btnLoading = true;
        api["a" /* default */].applyResetPassword(_this2.formResetPassword).then(function (res) {
          // 伪加载
          setTimeout(function () {
            _this2.btnLoading = false;
            _this2.successApply = true;
          }, 2000);
        }, function (_) {
          _this2.btnLoading = false;
          _this2.formResetPassword.captcha = '';
          _this2.getCaptchaSrc();
        });
      });
    }
  }
});
// CONCATENATED MODULE: ./node_modules/vue-loader/lib/template-compiler?{"id":"data-v-1234b21d","hasScoped":true,"transformToRequire":{"video":"src","source":"src","img":"src","image":"xlink:href"},"buble":{"transforms":{}}}!./node_modules/vue-loader/lib/selector.js?type=template&index=0!./src/pages/oj/views/user/ApplyResetPassword.vue
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('Panel',{staticClass:"container",attrs:{"padding":30}},[_c('div',{staticClass:"center",attrs:{"slot":"title"},slot:"title"},[_vm._v(_vm._s(_vm.$t('m.Reset_Password')))]),_vm._v(" "),(!_vm.successApply)?[_c('Form',{ref:"formResetPassword",attrs:{"rules":_vm.ruleResetPassword,"model":_vm.formResetPassword}},[_c('Form-item',{attrs:{"prop":"email"}},[_c('Input',{attrs:{"placeholder":_vm.$t('m.ApplyEmail'),"size":"large"},model:{value:(_vm.formResetPassword.email),callback:function ($$v) {_vm.$set(_vm.formResetPassword, "email", $$v)},expression:"formResetPassword.email"}},[_c('Icon',{attrs:{"slot":"prepend","type":"ios-email-outline"},slot:"prepend"})],1)],1),_vm._v(" "),_c('Form-item',{staticStyle:{"margin-bottom":"10px"},attrs:{"prop":"captcha"}},[_c('div',{staticClass:"oj-captcha"},[_c('div',{staticClass:"oj-captcha-code"},[_c('Input',{attrs:{"placeholder":_vm.$t('m.RCaptcha'),"size":"large"},model:{value:(_vm.formResetPassword.captcha),callback:function ($$v) {_vm.$set(_vm.formResetPassword, "captcha", $$v)},expression:"formResetPassword.captcha"}},[_c('Icon',{attrs:{"slot":"prepend","type":"ios-lightbulb-outline"},slot:"prepend"})],1)],1),_vm._v(" "),_c('div',{staticClass:"oj-captcha-img"},[_c('Tooltip',{attrs:{"content":"Click to refresh","placement":"top"}},[_c('img',{attrs:{"src":_vm.captchaSrc},on:{"click":_vm.getCaptchaSrc}})])],1)])])],1),_vm._v(" "),_c('Button',{staticClass:"btn",attrs:{"type":"primary","long":"","loading":_vm.btnLoading},on:{"click":_vm.sendEmail}},[_vm._v(_vm._s(_vm.$t('m.Send_Password_Reset_Email'))+"\n    ")])]:[_c('Alert',{attrs:{"type":"success","show-icon":""}},[_vm._v("\n      "+_vm._s(_vm.$t('Success'))+"\n      "),_c('span',{attrs:{"slot":"desc"},slot:"desc"},[_vm._v(" "+_vm._s(_vm.$t('Password_reset_mail_sent')))])])]],2)}
var staticRenderFns = []
var esExports = { render: render, staticRenderFns: staticRenderFns }
/* harmony default export */ var user_ApplyResetPassword = (esExports);
// CONCATENATED MODULE: ./src/pages/oj/views/user/ApplyResetPassword.vue
function injectStyle (ssrContext) {
  __webpack_require__("DQgc")
}
var normalizeComponent = __webpack_require__("VU/8")
/* script */


/* template */

/* template functional */
var __vue_template_functional__ = false
/* styles */
var __vue_styles__ = injectStyle
/* scopeId */
var __vue_scopeId__ = "data-v-1234b21d"
/* moduleIdentifier (server only) */
var __vue_module_identifier__ = null
var Component = normalizeComponent(
  ApplyResetPassword,
  user_ApplyResetPassword,
  __vue_template_functional__,
  __vue_styles__,
  __vue_scopeId__,
  __vue_module_identifier__
)

/* harmony default export */ var views_user_ApplyResetPassword = __webpack_exports__["default"] = (Component.exports);


/***/ }),

/***/ "xImk":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

/***/ })

});