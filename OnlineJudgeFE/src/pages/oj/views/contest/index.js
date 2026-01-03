const ContestList = () =>
  import(/* webpackChunkName: "contest" */ "./ContestList.vue");
const ContestDetails = () =>
  import(/* webpackChunkName: "contest" */ "./ContestDetail.vue");
const ContestLobby = () =>
  import(/* webpackChunkName: "contest" */ "./children/ContestLobby.vue");
const ContestProblemList = () =>
  import(/* webpackChunkName: "contest" */ "./children/ContestProblemList.vue");
const ContestRank = () =>
  import(/* webpackChunkName: "contest" */ "./children/ContestRank.vue");
const ACMContestHelper = () =>
  import(/* webpackChunkName: "contest" */ "./children/ACMHelper.vue");

export {
  ContestDetails,
  ContestList,
  ContestLobby,
  ContestProblemList,
  ContestRank,
  ACMContestHelper,
};
