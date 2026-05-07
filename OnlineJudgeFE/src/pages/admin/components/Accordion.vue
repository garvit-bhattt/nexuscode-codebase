<template>
  <div class="accordion">
    <header>
      <h2>{{title}}</h2>
      <div class="header_right">
        <slot name="header"></slot>
      </div>
    </header>
    <div class="body" v-show="isOpen">
      <slot></slot>
    </div>
    <footer @click="isOpen = !isOpen"><i :class="{'rotate': !isOpen}" class="el-icon-caret-top"></i></footer>
  </div>
</template>

<script>
  export default{
    name: 'Accordion',
    props: {
      title: {
        type: String,
        required: true
      }
    },
    data () {
      return {
        isOpen: true
      }
    }
  }
</script>

<style lang="less" scoped>
.accordion{
  border: var(--nexus-border-width) solid #eaeefb;
  header{
    position: relative;
    h2{
      font-size: 14px;
      margin: 0 0 0 10px;
      line-height: 50px;
    }
    .header_right{
      right: 5px;
      top: 5px;
      position: absolute;
    }
  }
  .body{
    background-color: #f9fafc;
    border-top: var(--nexus-border-width) solid #eaeefb;
    clear: noidh;
    overflow: hidden;
    padding: 15px 10px;
  }
  footer{
    border-top: var(--nexus-border-width) solid #eaeefb;
    height: 36px;
    box-sizing: border-box;
    background-color: #fff;
    border-bottom-left-radius: 4px;
    border-bottom-right-radius: 4px;
    text-align: center;
    margin-top: -1px;
    color: #d3dce6;
    cursor: pointer;
    transition: .2s;
    &:hover{
      background-color: #f9fafc;
    }
    .rotate{
      transform: rotate(180deg);
    }
  }
}
</style>
