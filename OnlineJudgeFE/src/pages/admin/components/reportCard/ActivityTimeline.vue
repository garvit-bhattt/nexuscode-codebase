<template>
  <el-timeline>
    <el-timeline-item v-for="event in timeline" :key="event.date + event.type" :timestamp="event.date">
      <span>{{ event.icon }} {{ event.title }} - {{ event.description }}</span>
    </el-timeline-item>
    <div v-if="timeline.length === 0" style="text-align: center; padding: 40px; color: #909399">
      No timeline events yet
    </div>
  </el-timeline>
</template>

<script>
export default {
  name: 'ActivityTimeline',
  props: { timeline: { type: Array, required: true } }
}
</script>
