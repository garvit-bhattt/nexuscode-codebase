import "babel-polyfill";
import Vue from "vue";
import Panel from "@oj/components/Panel.vue";
import VerticalMenu from "@oj/components/verticalMenu/verticalMenu.vue";
import VerticalMenuItem from "@oj/components/verticalMenu/verticalMenu-item.vue";
import ECharts from "vue-echarts/components/ECharts.vue";
import VueClipboard from "vue-clipboard2";
import VueAnalytics from "vue-analytics";
import iView from "iview";
import "iview/dist/styles/iview.css";
import "echarts/lib/chart/bar";
import "echarts/lib/chart/line";
import "echarts/lib/chart/pie";
import "echarts/lib/chart/heatmap";
import "echarts/lib/component/title";
import "echarts/lib/component/grid";
import "echarts/lib/component/dataZoom";
import "echarts/lib/component/legend";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/toolbox";
import "echarts/lib/component/markPoint";
import "echarts/lib/component/calendar";
import "echarts/lib/component/visualMap";

import App from "./App.vue";
import router from "./router";
import store from "@/store";
import i18n from "@/i18n";
import { GOOGLE_ANALYTICS_ID } from "@/utils/constants";
import "@/styles/index.less";
import highlight from "@/plugins/highlight";
import katex from "@/plugins/katex";
import filters from "@/utils/filters.js";
import NexusNotification from "@/plugins/nexusNotification";

// Monaco Editor Environment Configuration (v0.20.0)
window.MonacoEnvironment = {
  getWorkerUrl: function (workerId, label) {
    const version = "0.20.0";
    const baseUrl = `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/${version}/min/vs`;

    if (label === "json") {
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
        importScripts('${baseUrl}/language/json/jsonWorker.js');`)}`;
    }
    if (label === "css") {
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
        importScripts('${baseUrl}/language/css/cssWorker.js');`)}`;
    }
    if (label === "html") {
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
        importScripts('${baseUrl}/language/html/htmlWorker.js');`)}`;
    }
    if (label === "typescript" || label === "javascript") {
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
        importScripts('${baseUrl}/language/typescript/tsWorker.js');`)}`;
    }
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
      importScripts('${baseUrl}/base/worker/workerMain.js');`)}`;
  },
};

// register global utility filters.
Object.keys(filters).forEach((key) => {
  Vue.filter(key, filters[key]);
});

Vue.config.productionTip = false;
Vue.use(iView, {
  i18n: (key, value) => i18n.t(key, value),
});

Vue.use(VueClipboard);
Vue.use(highlight);
Vue.use(katex);
Vue.use(NexusNotification);
Vue.use(VueAnalytics, {
  id: GOOGLE_ANALYTICS_ID,
  router,
});

Vue.component("ECharts", ECharts);
Vue.component(VerticalMenu.name, VerticalMenu);
Vue.component(VerticalMenuItem.name, VerticalMenuItem);
Vue.component(Panel.name, Panel);

new Vue(Vue.util.extend({ router, store, i18n }, App)).$mount("#app");
