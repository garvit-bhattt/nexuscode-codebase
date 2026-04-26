<template>
  <Panel title="Select Problem Type">
    <el-row :gutter="20" class="card-row">
      <el-col :span="8">
        <el-card shadow="hover" class="type-card" @click.native="selectType('DSA')">
          <div class="card-content">
            <i class="el-icon-cpu"></i>
            <h3>DSA / Algorithm</h3>
            <p>Standard algorithmic problems with traditional test cases (e.g., C++, Java, Python).</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="type-card" @click.native="selectType('SQL')">
          <div class="card-content">
            <i class="el-icon-data-analysis"></i>
            <h3>Database / SQL</h3>
            <p>Database queries and data manipulation questions.</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="type-card" @click.native="selectType('Project')">
          <div class="card-content">
            <i class="el-icon-monitor"></i>
            <h3>Node.js</h3>
            <p>Multi-file Node.js applications running in WebContainers.</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </Panel>
</template>

<script>
import Panel from '../../components/Panel.vue'

export default {
  name: 'ProblemTypePicker',
  components: {
    Panel
  },
  methods: {
    selectType(type) {
      if (this.$route.name === 'create-contest-problem') {
        this.$router.push({ name: 'create-contest-problem-editor', params: { contestId: this.$route.params.contestId }, query: { type } });
      } else {
        this.$router.push({ name: 'create-problem-editor', query: { type } });
      }
    }
  }
}
</script>

<style scoped>
.card-row {
  margin-top: 30px;
  margin-bottom: 30px;
}
.type-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  height: 250px;
}
.type-card:hover {
  transform: translateY(-5px);
  border-color: #409EFF;
}
.card-content i {
  font-size: 60px;
  color: #409EFF;
  margin-top: 20px;
  margin-bottom: 20px;
}
.card-content h3 {
  font-size: 18px;
  margin-bottom: 10px;
}
.card-content p {
  color: #666;
  font-size: 14px;
  padding: 0 10px;
}
</style>
