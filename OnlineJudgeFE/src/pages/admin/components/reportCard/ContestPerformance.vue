<template>
  <div>
    <p>Contest Performance Component - To be implemented with charts and tables</p>
    <p>Total Contests: {{ data.total_contests }}</p>
  </div>
</template>

<script>
export default {
  name: 'ContestPerformance',
  props: { data: { type: Object, required: true } }
}
</script>
