<template>
    <div class="language-selector">
        <Select :value="value" @on-change="handleChange" class="nexus-select">
            <Option v-for="lang in languages" :key="lang" :value="lang">{{ lang }}</Option>
        </Select>
    </div>
</template>

<script>
export default {
    name: 'NexusLanguageSelector',
    props: {
        value: {
            type: String,
            required: true
        },
        languages: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        handleChange(val) {
            this.$emit('on-change', val)
        }
    }
}
</script>

<style scoped lang="less">
.language-selector {
    width: 120px;

    /deep/ .ivu-select-selection {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(0, 255, 204, 0.2);
        color: #fff;
        border-radius: 20px;
        height: 32px;

        .ivu-select-placeholder,
        .ivu-select-selected-value {
            line-height: 30px;
            color: #fff;
        }
    }

    /deep/ .ivu-select-dropdown {
        background: #0a0f19;
        border: 1px solid rgba(0, 255, 204, 0.2);

        .ivu-select-item {
            color: #94a3b8;

            &:hover {
                background: rgba(0, 255, 204, 0.1);
                color: #00ffcc;
            }

            &.ivu-select-item-selected {
                background: rgba(0, 255, 204, 0.2);
                color: #00ffcc;
            }
        }
    }
}
</style>
