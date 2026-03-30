// Nexus Notification Plugin
import Vue from "vue";
import NexusNotification from "@/components/NexusNotification.vue";

const NotificationConstructor = Vue.extend(NexusNotification);

let instance = null;

function getNotificationInstance() {
  if (!instance) {
    instance = new NotificationConstructor();
    instance.$mount();
    document.body.appendChild(instance.$el);
  }
  return instance;
}

const NexusNotify = {
  success(message, duration = 5000) {
    getNotificationInstance().addNotification("success", message, duration);
  },
  error(message, duration = 5000) {
    getNotificationInstance().addNotification("error", message, duration);
  },
  warning(message, duration = 5000) {
    getNotificationInstance().addNotification("warning", message, duration);
  },
  info(message, duration = 5000) {
    getNotificationInstance().addNotification("info", message, duration);
  },
  loading(message, duration = 5000) {
    getNotificationInstance().addNotification("loading", message, duration);
  },
};

export default {
  install(Vue) {
    Vue.prototype.$nexusNotify = NexusNotify;
    // Override the old methods to use new notifications
    Vue.prototype.$success = (s) => NexusNotify.success(s);
    Vue.prototype.$error = (s) => NexusNotify.error(s);
    Vue.prototype.$info = (s) => NexusNotify.info(s);

    // Also override Vue.prototype.$Message to use our system for basic calls
    // Note: This is an object, but we only really care about .success, .error, etc.
    const originalMessage = Vue.prototype.$Message;
    Vue.prototype.$Message = {
      ...originalMessage,
      success: (s) => NexusNotify.success(s),
      error: (s) => NexusNotify.error(s),
      info: (s) => NexusNotify.info(s),
      warning: (s) => NexusNotify.warning(s),
      loading: (s) => NexusNotify.loading(s),
    };
  },
};
