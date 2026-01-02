<template>
    <div class="nexus-language-selector" v-click-outside="closeDropdown">
        <button class="selector-trigger" @click.stop="toggleDropdown" :class="{ 'is-open': isOpen }">
            <div class="current-info">
                <div class="lang-icon" v-html="getIcon(value)"></div>
                <span class="lang-text">{{ value }}</span>
            </div>
            <Icon type="ios-arrow-down" class="arrow-icon"></Icon>
        </button>

        <transition name="nexus-pro-slide">
            <div v-if="isOpen" class="selector-dropdown ide-pro-list nexus-glass-panel">
                <div class="dropdown-header">
                    <Icon type="md-code" class="header-icon"></Icon>
                    <span>Select Language</span>
                </div>
                <div class="list-scroll nexus-scrollbar">
                    <div v-for="lang in languages" :key="lang" class="list-item"
                        :class="{ 'is-active': lang === value }" @click="selectLanguage(lang)">
                        <div class="item-icon" v-html="getIcon(lang)"></div>
                        <span class="item-text">{{ lang }}</span>
                        <div class="selection-accent" v-if="lang === value"></div>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script>
export default {
    name: 'NexusLanguageSelector',
    props: {
        value: {
            type: String,
            default: 'C++'
        },
        languages: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            isOpen: false,
            icons: {
                'C++': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="#004482"/><path d="M11 12H7V13H11V17H12V13H16V12H12V8H11V12Z" fill="white"/></svg>`,
                'C': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="#A8B9CC"/><path d="M14 8.5C13.4 8.2 12.7 8 12 8C10.1 8 8.5 9.4 8.1 11.2C8 11.7 8 12.3 8.1 12.8C8.5 14.6 10.1 16 12 16C12.7 16 13.4 15.8 14 15.5V17.5C13.4 17.8 12.7 18 12 18C8.7 18 6 15.3 6 12C6 8.7 8.7 6 12 6C12.7 6 13.4 6.2 14 6.5V8.5Z" fill="white"/></svg>`,
                'Python3': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.7 2 8 3 8 4.7V6H12V7H6.5C4.7 7 3 8.3 3 10.5C3 12.7 4.5 14 6 14H7V12C7 9.8 8.8 8 11 8H16V6.5C16 4.7 15 2 12 2ZM9.5 3.5C10.1 3.5 10.5 3.9 10.5 4.5C10.5 5.1 10.1 5.5 9.5 5.5C8.9 5.5 8.5 5.1 8.5 4.5C8.5 3.9 8.9 3.5 9.5 3.5Z" fill="#3776ab"/><path d="M12 22C15.3 22 16 21 16 19.3V18H12V17H17.5C19.3 17 21 15.7 21 13.5C21 11.3 19.5 10 18 10H17V12C17 14.2 15.2 16 13 16H8V17.5C8 19.3 9 22 12 22ZM14.5 20.5C13.9 20.5 13.5 20.1 13.5 19.5C13.5 18.9 13.9 18.5 14.5 18.5C15.1 18.5 15.5 18.9 15.5 19.5C15.5 20.1 15.1 20.5 14.5 20.5Z" fill="#ffd343"/></svg>`,
                'Python2': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.7 2 8 3 8 4.7V6H12V7H6.5C4.7 7 3 8.3 3 10.5C3 12.7 4.5 14 6 14H7V12C7 9.8 8.8 8 11 8H16V6.5C16 4.7 15 2 12 2ZM9.5 3.5C10.1 3.5 10.5 3.9 10.5 4.5C10.5 5.1 10.1 5.5 9.5 5.5C8.9 5.5 8.5 5.1 8.5 4.5C8.5 3.9 8.9 3.5 9.5 3.5Z" fill="#3776ab"/><path d="M12 22C15.3 22 16 21 16 19.3V18H12V17H17.5C19.3 17 21 15.7 21 13.5C21 11.3 19.5 10 18 10H17V12C17 14.2 15.2 16 13 16H8V17.5C8 19.3 9 22 12 22ZM14.5 20.5C13.9 20.5 13.5 20.1 13.5 19.5C13.5 18.9 13.9 18.5 14.5 18.5C15.1 18.5 15.5 18.9 15.5 19.5C15.5 20.1 15.1 20.5 14.5 20.5Z" fill="#ffd343"/></svg>`,
                'Java': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C10.5 2 10.1 4.5 11.5 5.5C11.5 5.5 12.5 6 12.5 7.5C12.5 9 10.5 10 10.5 12C10.5 14 12.5 15.5 12.5 15.5C14.5 15.5 15.5 14 15.5 13.5C15.5 13.5 16 12.5 14 11.5C12 10.5 12.5 10 13.5 9.5C14.5 9 14.5 7.5 13.5 6.5C12.5 5.5 11 4 11 3C11 2 12.5 2 12 2Z" fill="#E76F00"/><path d="M18 17C18 17 21 17 21 19C21 21 18 22 12 22C6 22 3 21 3 19C3 17 6 17 6 17H18Z" fill="#5382A1"/></svg>`,
                'Golang': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2ZM17.1 16.5H15.6V14.1C15.6 13.1 14.7 12.2 13.8 12.2H10.2C9.3 12.2 8.4 13.1 8.4 14.1V16.5H6.9V9.6H8.4V11.2C8.4 11.2 9.3 10.5 10.2 10.5H13.8C14.7 10.5 15.6 11.2 15.6 11.2V9.6H17.1V16.5Z" fill="#00ADD8"/></svg>`,
                'JavaScript': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" fill="#F7DF1E"/><path d="M16.5 11.5H15.5V16C15.5 16.5 15.1 17 14.5 17C13.9 17 13.5 16.5 13.5 16V13.5H12.5V16C12.5 17 13.5 18 14.5 18C15.5 18 16.5 17 16.5 16V11.5ZM21.5 13.5H18.5V11.5H21.5V10.5H17.5V18H21.5V17H18.5V14.5H21.5V13.5Z" fill="black"/></svg>`,
                'C#': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="#178600"/><path d="M9 10V11H12V12H9V13H12V14H9V15H8V14H6V13H8V12H6V11H8V10H9ZM14 10V15H13V10H14ZM16 10V15H15V10H16Z" fill="white"/></svg>`,
            },
            defaultIcon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="2"/></svg>`
        }
    },
    directives: {
        'click-outside': {
            bind: function (el, binding, vnode) {
                el.clickOutsideEvent = function (event) {
                    if (!(el == event.target || el.contains(event.target))) {
                        vnode.context[binding.expression](event);
                    }
                };
                document.body.addEventListener('click', el.clickOutsideEvent);
            },
            unbind: function (el) {
                document.body.removeEventListener('click', el.clickOutsideEvent);
            }
        }
    },
    methods: {
        getIcon(lang) {
            return this.icons[lang] || this.defaultIcon;
        },
        toggleDropdown() {
            this.isOpen = !this.isOpen;
        },
        closeDropdown() {
            this.isOpen = false;
        },
        selectLanguage(lang) {
            if (lang !== this.value) {
                this.$emit('on-change', lang);
            }
            this.isOpen = false;
        }
    }
}
</script>

<style lang="less" scoped>
.nexus-language-selector {
    position: relative;
    width: auto;
    min-width: 140px;
    user-select: none;
}

.selector-trigger {
    width: 100%;
    height: 38px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    color: #94a3b8;
    backdrop-filter: blur(8px);

    &:hover {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.2);
        color: #fff;
        box-shadow: 0 0 15px rgba(59, 130, 246, 0.2);
    }

    &.is-open {
        border-color: #3b82f6;
        background: rgba(59, 130, 246, 0.1);
        color: #fff;
    }

    .current-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .lang-icon {
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .lang-text {
            font-size: 13px;
            font-weight: 700;
        }
    }

    .arrow-icon {
        font-size: 16px;
        transition: transform 0.3s;
    }

    &.is-open .arrow-icon {
        transform: rotate(180deg);
    }
}

.selector-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    width: 200px;
    /* Slimmer for list */
    z-index: 1000;
    background: rgba(15, 23, 42, 0.98);
    backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
    padding: 8px;
    overflow: hidden;
    transform-origin: top left;
}

.dropdown-header {
    padding: 8px 12px;
    font-size: 11px;
    font-weight: 800;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    margin-bottom: 4px;

    .header-icon {
        font-size: 14px;
        color: #3b82f6;
    }
}

.list-scroll {
    max-height: 280px;
    overflow-y: auto;
    padding-right: 4px;
}

.list-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    color: #94a3b8;

    &:hover {
        background: rgba(255, 255, 255, 0.05);
        color: #fff;
        padding-left: 16px;
    }

    &.is-active {
        background: rgba(59, 130, 246, 0.1);
        color: #60a5fa;

        .item-icon {
            filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.5));
        }
    }

    .item-icon {
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s;
    }

    &:hover .item-icon {
        transform: scale(1.1);
    }

    .item-text {
        font-size: 13px;
        font-weight: 600;
    }

    .selection-accent {
        position: absolute;
        left: 0;
        top: 25%;
        height: 50%;
        width: 3px;
        background: #3b82f6;
        border-radius: 0 4px 4px 0;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
    }
}

/* Animations */
.nexus-pro-slide-enter-active,
.nexus-pro-slide-leave-active {
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.nexus-pro-slide-enter,
.nexus-pro-slide-leave-to {
    opacity: 0;
    transform: translateY(-10px) scale(0.98);
}

.nexus-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.nexus-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
}
</style>
