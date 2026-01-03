<template>
  <div class="problem-nav-container">
    <div class="nav-bar-wrapper">
      <div id="header">
        <div class="glass-nav">
          <div class="logo" @click="handleRoute('/')"><span>NEXUSCODE</span></div>

          <div class="problem-controls">
            <Tooltip content="Previous Problem" placement="bottom">
              <button class="control-btn" @click="goPrevious">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            </Tooltip>
            <Tooltip content="Shuffle" placement="bottom">
              <button v-if="!isContestMode" class="control-btn shuffle" @click="goRandom">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
                  <path d="m18 2 4 4-4 4" />
                  <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
                  <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
                  <path d="m18 14 4 4-4 4" />
                </svg>
              </button>
            </Tooltip>
            <Tooltip content="Next Problem" placement="bottom">
              <button class="control-btn" @click="goNext">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </Tooltip>
          </div>

          <div class="user-section">
            <template v-if="isAuthenticated">
              <NotificationBell v-if="!isContestMode" />
              <div v-if="!isContestMode" class="streak-badge" title="Current Streak">
                🔥 {{ streak }}
              </div>
              <div class="user-dropdown" @click="handleRoute('/user-home')">
                <Avatar :src="profile.avatar" icon="person" size="small" class="nav-avatar"></Avatar>
                <span class="username">{{ user.username }}</span>
              </div>
            </template>
            <template v-else>
              <div class="auth-buttons">
                <Button type="primary" class="login-btn" @click="handleBtnClick('login')">{{ $t('m.Login') }}</Button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <Modal v-model="modalVisible" :width="400">
      <div slot="header" class="modal-title">{{ $t('m.Welcome_to') }} {{ website.website_name_shortcut }}</div>
      <component :is="modalStatus.mode" v-if="modalVisible"></component>
      <div slot="footer" style="display: none"></div>
    </Modal>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '@oj/api'
import login from '@oj/views/user/Login'
import register from '@oj/views/user/Register'
import NotificationBell from './NotificationBell.vue'

export default {
  components: {
    login,
    register,
    NotificationBell
  },
  data() {
    return {
      problemList: [],
      loadingProblems: false,
      streak: 0
    }
  },
  mounted() {
    this.getProfile()
    localStorage.setItem('theme', 'dark')
    this.fetchProblemList()
    if (this.isAuthenticated) {
      this.calculateStreak()
    }
  },
  methods: {
    ...mapActions(['getProfile', 'changeModalStatus']),
    calculateStreak() {
      api.getSubmissionList(0, 500, { myself: 1, result: 0 }).then(res => {
        const submissions = res.data.data.results
        if (!submissions || submissions.length === 0) {
          this.streak = 0
          return
        }

        // Get unique days based on local browser time (consistent with ProblemList.vue)
        const uniqueDays = new Set()
        submissions.forEach(sub => {
          const date = new Date(sub.create_time)
          const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
          uniqueDays.add(dayKey)
        })

        const daysArray = Array.from(uniqueDays).map(key => {
          const parts = key.split('-')
          return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]))
        }).sort((a, b) => b - a)

        // Calculate streak from today backwards
        let streak = 0
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        for (let i = 0; i < daysArray.length; i++) {
          const checkDate = new Date(today)
          checkDate.setDate(checkDate.getDate() - i)
          checkDate.setHours(0, 0, 0, 0)

          const hasActivityOnDay = daysArray.some(d => {
            d.setHours(0, 0, 0, 0)
            return d.getTime() === checkDate.getTime()
          })

          if (hasActivityOnDay) {
            streak++
          } else if (i > 0) {
            // Break streak if we miss a day (but allow today to be empty)
            break
          }
        }
        this.streak = streak
      })
    },
    handleRoute(route) {
      if (route && route.indexOf('admin') < 0) {
        this.$router.push(route)
      } else {
        window.open('/admin/')
      }
    },
    handleBtnClick(mode) {
      this.changeModalStatus({
        visible: true,
        mode: mode
      })
    },
    fetchProblemList() {
      this.loadingProblems = true
      if (this.isContestMode) {
        api.getContestProblemList(this.contestID).then(res => {
          this.loadingProblems = false
          this.problemList = res.data.data.map(p => p._id)
        }).catch(() => {
          this.loadingProblems = false
        })
      } else {
        api.getProblemList(0, 5000, {}).then(res => {
          this.loadingProblems = false
          this.problemList = res.data.data.results.map(p => p._id)
        }).catch(() => {
          this.loadingProblems = false
        })
      }
    },
    goPrevious() {
      if (this.problemList.length === 0) return
      const currentId = this.$route.params.problemID
      const currentIndex = this.problemList.indexOf(currentId)
      if (currentIndex > 0) {
        const prevId = this.problemList[currentIndex - 1]
        if (this.isContestMode) {
          this.$router.push({ name: 'contest-problem-details', params: { contestID: this.contestID, problemID: prevId } })
        } else {
          this.$router.push({ name: 'problem-details', params: { problemID: prevId } })
        }
      } else {
        this.$Message.info('This is the first problem.')
      }
    },
    goNext() {
      if (this.problemList.length === 0) return
      const currentId = this.$route.params.problemID
      const currentIndex = this.problemList.indexOf(currentId)
      if (currentIndex !== -1 && currentIndex < this.problemList.length - 1) {
        const nextId = this.problemList[currentIndex + 1]
        if (this.isContestMode) {
          this.$router.push({ name: 'contest-problem-details', params: { contestID: this.contestID, problemID: nextId } })
        } else {
          this.$router.push({ name: 'problem-details', params: { problemID: nextId } })
        }
      } else {
        this.$Message.info('This is the last problem.')
      }
    },
    goRandom() {
      api.pickone().then(res => {
        const randomId = res.data.data
        if (randomId) {
          this.$router.push({ name: 'problem-details', params: { problemID: randomId } })
        }
      })
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'profile']),
    modalVisible: {
      get() {
        return this.modalStatus.visible
      },
      set(value) {
        this.changeModalStatus({ visible: value })
      }
    },
    isContestMode() {
      return !!this.$route.params.contestID
    },
    contestID() {
      return this.$route.params.contestID
    }
  },
  watch: {
    isAuthenticated(val) {
      if (val) {
        this.calculateStreak()
      }
    }
  }
}
</script>

<style lang="less" scoped>
#header {
  display: contents;

  .glass-nav {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    width: calc(100% - 32px);
    background: rgba(2, 4, 8, 0.8);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 100px;
    padding: 8px 32px;
    transition: all 0.3s ease;
    display: flex !important;
    align-items: center;
    justify-content: space-between;
    height: 70px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }

  .logo {
    display: flex;
    align-items: center;
    cursor: pointer;
    font-family: 'Playfair Display', serif;
    font-size: 24px;
    font-weight: 700;
    color: white;

    span {
      text-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
    }
  }

  .problem-controls {
    display: flex;
    align-items: center;
    gap: 8px;

    .control-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #94a3b8;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        transform: translateY(-1px);
      }

      svg {
        transition: transform 0.2s;
      }

      &.shuffle:hover svg {
        transform: rotate(180deg);
      }
    }
  }

  .user-section {
    display: flex;
    align-items: center;
    gap: 12px;

    .streak-badge {
      display: flex;
      align-items: center;
      font-size: 14px;
      font-weight: 600;
      color: #ff9500;
      background: rgba(255, 149, 0, 0.1);
      padding: 4px 10px;
      border-radius: 12px;
      cursor: help;
      transition: all 0.2s;

      &:hover {
        transform: scale(1.05);
        background: rgba(255, 149, 0, 0.2);
      }
    }

    .user-dropdown {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 12px;
      border-radius: 20px;
      transition: all 0.2s;

      &:hover {
        background: rgba(255, 255, 255, 0.05);
      }

      .nav-avatar {
        background-color: #2d8cf0;
      }

      .username {
        font-size: 14px;
        font-weight: 600;
        color: white;
      }
    }

    .auth-buttons {
      .login-btn {
        border-radius: 20px;
        padding: 6px 18px;
      }
    }
  }
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
}
</style>
