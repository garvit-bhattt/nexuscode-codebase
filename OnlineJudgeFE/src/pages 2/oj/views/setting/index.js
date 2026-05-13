const Settings = () => import(/* webpackChunkName: "setting" */ './Settings.vue')
const ProfileSetting = () => import(/* webpackChunkName: "setting" */ './children/ProfileSetting.vue')
const SecuritySetting = () => import(/* webpackChunkName: "setting" */ './children/SecuritySetting.vue')
const AccountSetting = () => import(/* webpackChunkName: "setting" */ './children/AccountSetting.vue')
const AppearanceSetting = () => import(/* webpackChunkName: "setting" */ './children/AppearanceSetting.vue')

export {Settings, ProfileSetting, SecuritySetting, AccountSetting, AppearanceSetting}
