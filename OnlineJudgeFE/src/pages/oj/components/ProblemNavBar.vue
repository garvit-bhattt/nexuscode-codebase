<template>
  <div id="header">
    <div class="problem-menu">
      <div class="logo"><span>NEXUSCODE</span></div>

      <div class="problem-controls">
        <Tooltip content="Previous Problem" placement="bottom">
          <Button type="text" shape="circle" icon="chevron-left" @click="goPrevious"></Button>
        </Tooltip>
        <Tooltip content="Random Problem" placement="bottom">
          <Button type="text" shape="circle" icon="shuffle" @click="goRandom"></Button>
        </Tooltip>
        <Tooltip content="Next Problem" placement="bottom">
          <Button type="text" shape="circle" icon="chevron-right" @click="goNext"></Button>
        </Tooltip>
      </div>

      <div class="user-section">
        <Button type="ghost" class="theme-toggle-btn" shape="circle" @click="toggleTheme"
          :icon="isDarkMode ? 'ios-sunny' : 'ios-moon'" :title="isDarkMode ? 'Light Mode' : 'Dark Mode'">
        </Button>
        <template v-if="isAuthenticated">
          <div class="streak-badge" title="Current Streak">
            🔥 {{ streak }}
          </div>
          <div class="user-dropdown" @click="handleRoute('/user-home')">
            <Avatar :src="profile.avatar" icon="person" size="small" class="nav-avatar"></Avatar>
            <span class="username">{{ user.username }}</span>
          </div>
        </template>
        <template v-else>
          <Button type="ghost" shape="circle" @click="handleBtnClick('login')">{{ $t('m.Login') }}</Button>
        </template>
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

export default {
  components: {
    login,
    register
  },
  data() {
    return {
      isDarkMode: false,
      problemList: [], // Stores problem IDs for navigation
      loadingProblems: false,
      streak: 0
    }
  },
  mounted() {
    this.getProfile()
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      this.isDarkMode = true
    }
    // Fetch problem list for navigation context
    this.fetchProblemList()
    // Calculate Streak
    if (this.isAuthenticated) {
      this.calculateStreak()
    }
  },
  methods: {
    ...mapActions(['getProfile', 'changeModalStatus']),
    calculateStreak() {
      // Fetch recent accepted submissions to calculate streak
      api.getSubmissionList(0, 500, { myself: 1, result: 0 }).then(res => {
        const submissions = res.data.data.results
        if (!submissions || submissions.length === 0) {
          this.streak = 0
          return
        }

        // Extract unique dates (YYYY-MM-DD)
        const dates = new Set()
        submissions.forEach(s => {
          const d = new Date(s.create_time)
          const dateStr = d.toISOString().split('T')[0]
          dates.add(dateStr)
        })

        const sortedDates = Array.from(dates).sort().reverse() // Newest first
        if (sortedDates.length === 0) return

        const today = new Date().toISOString().split('T')[0]
        const dRequest = new Date()
        dRequest.setDate(dRequest.getDate() - 1)
        const yesterday = dRequest.toISOString().split('T')[0]

        let streak = 0
        let currentCheck = today

        // If most recent is not today/yesterday, streak is broken
        const mostRecent = sortedDates[0]
        if (mostRecent !== today && mostRecent !== yesterday) {
          // Try setting currentCheck to mostRecent ONLY if it matches specific logic?
          // No, if user didn't solve today or yesterday, streak is 0.
          this.streak = 0
          return
        }

        // Align start point
        if (mostRecent === yesterday) {
          currentCheck = yesterday
        }

        for (let i = 0; i < sortedDates.length; i++) {
          const date = sortedDates[i]
          if (date === currentCheck) {
            streak++
            const d = new Date(currentCheck)
            d.setDate(d.getDate() - 1)
            currentCheck = d.toISOString().split('T')[0]
          } else {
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
    toggleTheme() {
      this.isDarkMode = !this.isDarkMode
      if (this.isDarkMode) {
        document.documentElement.classList.add('dark-mode')
        document.body.classList.add('dark-mode')
        localStorage.setItem('theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark-mode')
        document.body.classList.remove('dark-mode')
        localStorage.setItem('theme', 'light')
      }
    },
    fetchProblemList() {
      this.loadingProblems = true
      // Fetch a large batch to cover most recent problems or standard set
      // Assuming typical OJ size, 1000 might be enough for typical contest/practice context
      // If we are in a contest, we should fetch contest problems instead, but for now assuming global
      api.getProblemList(0, 5000, {}).then(res => {
        this.loadingProblems = false
        this.problemList = res.data.data.results.map(p => p._id) // Store only IDs
      }).catch(() => {
        this.loadingProblems = false
      })
    },
    goPrevious() {
      if (this.problemList.length === 0) return
      const currentId = this.$route.params.problemID
      const currentIndex = this.problemList.indexOf(currentId)

      if (currentIndex > 0) {
        const prevId = this.problemList[currentIndex - 1]
        this.$router.push({ name: 'problem-details', params: { problemID: prevId } })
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
        this.$router.push({ name: 'problem-details', params: { problemID: nextId } })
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

  .problem-menu {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    width: calc(100% - 32px);
    background: var(--nexus-surface);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-radius: var(--nexus-radius-full);
    padding: 8px 24px;
    transition: var(--nexus-transition);
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 60px;
    box-shadow: var(--nexus-shadow-sm);
  }

  .logo {
    display: flex;
    align-items: center;
    margin-right: 20px;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: var(--nexus-primary);

    span {
      background: linear-gradient(135deg, var(--nexus-primary) 0%, var(--nexus-secondary) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  }

  .problem-controls {
    display: flex;
    align-items: center;
    gap: 16px;

    button {
      font-size: 20px;
      color: var(--nexus-text-secondary);
      transition: all 0.2s ease;

      &:hover {
        color: var(--nexus-primary);
        background: rgba(var(--nexus-primary-rgb), 0.1);
        transform: scale(1.1);
      }
    }
  }

  .user-section {
    display: flex;
    align-items: center;
    gap: 12px;

    .theme-toggle-btn {
      color: var(--nexus-text-secondary);
      margin-right: 8px;

      &:hover {
        color: var(--nexus-accent);
        transform: rotate(360deg);
      }
    }

    .streak-badge {
      display: flex;
      align-items: center;
      font-size: 14px;
      font-weight: 600;
      color: #ff9500;
      background: rgba(255, 149, 0, 0.1);
      padding: 4px 10px;
      border-radius: 12px;
      margin-right: 12px;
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
        background: var(--nexus-hover);
      }

      .nav-avatar {
        background-color: var(--nexus-primary);
      }

      .username {
        font-size: 14px;
        font-weight: 600;
        color: var(--nexus-text-primary);
      }
    }
  }
}


.modal-title {
  font-size: 18px;
  font-weight: 700;
}
</style>
