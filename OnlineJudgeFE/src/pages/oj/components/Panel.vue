<template>
  <Card :padding="padding" :shadow="shadow" :dis-hover="disHover" :bordered="bordered">
    <div slot="title" class="panel-title">
      <slot name="title"></slot>
    </div>
    <div slot="extra" class="panel-extra">
      <slot name="extra"></slot>
    </div>
    <div class="panel-body">
      <slot></slot>
    </div>
  </Card>
</template>

<script>
  export default {
    name: 'Panel',
    props: {
      shadow: {
        required: false,
        type: Boolean,
        default: false
      },
      padding: {
        required: false,
        type: Number,
        default: 0
      },
      disHover: {
        required: false,
        type: Boolean,
        default: false
      },
      bordered: {
        required: false,
        type: Boolean,
        default: true
      }
    }
  }
</script>

<style lang="less">
  @import (reference) '../../../styles/common.less';

  // Globally modernize all Panels with Nexus Glass
  .ivu-card {
    background: var(--pro-bg-card) !important;
    backdrop-filter: blur(var(--nexus-blur)) !important;
    -webkit-backdrop-filter: blur(var(--nexus-blur)) !important;
    border: var(--nexus-border-width) solid var(--pro-border) !important;
    border-radius: 20px !important;
    color: var(--nexus-text-primary) !important;
    
    .ivu-card-head {
      border-bottom: var(--nexus-border-width) solid var(--pro-border);
      padding: 14px 16px;
      p {
        color: #fff !important;
        font-weight: 700;
        font-family: 'Inter', sans-serif;
      }
    }
    
    .ivu-card-body {
      padding: 16px;
    }
  }

  .panel-title {
    .section-title;
    padding: 5px 15px;
  }

  .panel-extra {
    line-height: 40px;
    .ivu-input-icon {
      line-height: 40px;
    }
    ul.filter {
      > li {
        display: inline-block;
        padding: 0 10px;
      }
    }
  }
  .panel-body {
    word-break: break-all;
    word-wrap: break-word;
  }
</style>
