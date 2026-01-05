<template>
    <div class="contest-rank">
        <Card>
            <div slot="title">Contest Rankings (Coming Soon)</div>
            <div style="text-align: center; padding: 50px;">
                <h2>Leaderboard is being rebuilt.</h2>
                <Button @click="$router.go(-1)">Go Back</Button>
            </div>
        </Card>
    </div>
</template>

<script>
export default {
    name: "ContestRank",
};
</script>
