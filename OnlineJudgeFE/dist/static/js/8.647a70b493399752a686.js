webpackJsonp([8],{

/***/ "aIvz":
/***/ (function(module, exports) {

// removed by extract-text-webpack-plugin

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


/***/ })

});