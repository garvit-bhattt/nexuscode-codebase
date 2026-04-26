const ContestList = () =>
  import(/* webpackChunkName: "contest" */ "./ContestList.vue");
const ContestDetails = () =>
  import(/* webpackChunkName: "contest" */ "./ContestDetail.vue");
const ContestLobby = () =>
  import(
    /* webpack webpackChunkName: "contest" */ "./children/ContestLobby.vue"
  );
const ContestRank = () =>
  import(/* webpackChunkName: "contest" */ "./children/ContestRank.vue");

export { ContestDetails, ContestList, ContestLobby, ContestRank };
