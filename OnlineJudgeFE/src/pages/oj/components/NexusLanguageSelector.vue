<template>
    <div class="language-selector">
        <Select :value="value" @on-change="handleChange" class="nexus-select">
            <Option v-for="lang in languages" :key="lang" :value="lang" :label="lang" class="nexus-option">
                <Icon :type="getIcon(lang)" class="lang-icon" />
                <span class="lang-text">{{ lang }}</span>
            </Option>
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
        },
        getIcon(lang) {
            const iconMap = {
                'C++': 'logo-codepen',
                'C': 'ios-code',
                'Java': 'logo-java',
                'Python3': 'logo-python',
                'Python2': 'logo-python',
                'JavaScript': 'logo-javascript',
                'Go': 'ios-code-working',
                'Ruby': 'ios-code'
            }
            return iconMap[lang] || 'ios-code'
        }
    }
}
</script>

<style scoped lang="less">
@import '../../../styles/theme.less';

.language-selector {
    width: 140px;

    /deep/ .ivu-select-selection {
        background: rgba(255, 255, 255, 0.05) !important;
        backdrop-filter: blur(10px);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1) !important;
        color: #fff;
        border-radius: 100px !important;
        height: 36px !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);

        &:hover {
            background: rgba(255, 255, 255, 0.08) !important;
            border-color: @nexus-primary !important;
            transform: translateY(-1px);
        }

        .ivu-select-placeholder,
        .ivu-select-selected-value {
            line-height: 34px !important;
            color: rgba(255, 255, 255, 0.9) !important;
            font-weight: 600;
            padding-left: 16px;
        }

        .ivu-select-arrow {
            right: 12px;
            color: rgba(255, 255, 255, 0.5);
        }
    }

    /deep/ .ivu-select-dropdown {
        background: rgba(13, 17, 23, 0.8) !important;
        backdrop-filter: blur(20px) saturate(180%);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 16px !important;
        margin-top: 8px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        padding: 6px;

        .ivu-select-item {
            color: rgba(255, 255, 255, 0.5);
            font-weight: 500;
            padding: 10px 16px;
            border-radius: 10px;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            gap: 10px;

            .lang-icon {
                font-size: 18px;
                opacity: 0.8;
            }

            .lang-text {
                font-size: 13px;
            }

            &:hover {
                background: rgba(74, 222, 128, 0.1) !important;
                color: @nexus-primary !important;

                .lang-icon {
                    opacity: 1;
                }
            }

            &.ivu-select-item-focus,
            &.ivu-select-item-selected {
                background: rgba(74, 222, 128, 0.15) !important;
                color: @nexus-primary !important;

                .lang-icon {
                    opacity: 1;
                }
            }
        }
    }
}
</style>
