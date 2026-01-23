<template>
  <div class="problem">

    <Panel :title="title">
      <el-form ref="form" :model="problem" :rules="rules" label-position="top" label-width="70px">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item prop="_id" :label="$t('m.Display_ID')"
                          :required="this.routeName === 'create-contest-problem' || this.routeName === 'edit-contest-problem'">
              <el-input :placeholder="$t('m.Display_ID')" v-model="problem._id"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item prop="title" :label="$t('m.Title')" required>
              <el-input :placeholder="$t('m.Title')" v-model="problem.title"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="description" :label="$t('m.Description')" required>
              <TiptapEditor v-model="problem.description"></TiptapEditor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="input_description" :label="$t('m.Input_Description')" required>
              <TiptapEditor v-model="problem.input_description"></TiptapEditor>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item prop="output_description" :label="$t('m.Output_Description')" required>
              <TiptapEditor v-model="problem.output_description"></TiptapEditor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="$t('m.Time_Limit') + ' (ms)' " required>
              <el-input type="Number" :placeholder="$t('m.Time_Limit')" v-model="problem.time_limit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Memory_limit') + ' (MB)' " required>
              <el-input type="Number" :placeholder="$t('m.Memory_limit')" v-model="problem.memory_limit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Difficulty')">
              <el-select class="difficulty-select" size="small" :placeholder="$t('m.Difficulty')" v-model="problem.difficulty">
                <el-option :label="$t('m.Low')" value="Low"></el-option>
                <el-option :label="$t('m.Mid')" value="Mid"></el-option>
                <el-option :label="$t('m.High')" value="High"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="4">
            <el-form-item :label="$t('m.Visible')">
              <el-switch
                v-model="problem.visible"
                active-text=""
                inactive-text="">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item :label="$t('m.ShareSubmission')">
              <el-switch
                v-model="problem.share_submission"
                active-text=""
                inactive-text="">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Tag')" :error="error.tags">
              <span class="tags">
                <el-tag
                  v-for="tag in problem.tags"
                  :closable="true"
                  :close-transition="false"
                  :key="tag"
                  type="success"
                  @close="closeTag(tag)"
                >{{tag}}</el-tag>
              </span>
              <el-autocomplete
                v-if="inputVisible"
                size="mini"
                class="input-new-tag"
                popper-class="problem-tag-poper"
                v-model="tagInput"
                :trigger-on-focus="false"
                @keyup.enter.native="addTag"
                @select="addTag"
                :fetch-suggestions="querySearch">
              </el-autocomplete>
              <el-button class="button-new-tag" v-else size="small" @click="inputVisible = true">+ {{$t('m.New_Tag')}}</el-button>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('m.Languages')" :error="error.languages" required>
              <el-select v-model="problem.languages" multiple filterable :placeholder="$t('m.Select_Languages')" style="width: 100%">
                <el-option
                  v-for="lang in allLanguage.languages"
                  :key="lang.name"
                  :label="lang.name"
                  :value="lang.name">
                  <span style="float: left">{{ lang.name }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ lang.description }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <div>
          <el-form-item v-for="(sample, index) in problem.samples" :key="'sample'+index">
            <Accordion :title="'Sample' + (index + 1)">
              <el-button type="warning" size="small" icon="el-icon-delete" slot="header" @click="deleteSample(index)">
                Delete
              </el-button>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item :label="$t('m.Input_Samples')" required>
                    <el-input
                      :rows="5"
                      type="textarea"
                      :placeholder="$t('m.Input_Samples')"
                      v-model="sample.input">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('m.Output_Samples')" required>
                    <el-input
                      :rows="5"
                      type="textarea"
                      :placeholder="$t('m.Output_Samples')"
                      v-model="sample.output">
                    </el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </Accordion>
          </el-form-item>
        </div>
        <div class="add-sample-btn">
          <button type="button" class="add-samples" @click="addSample()"><i class="el-icon-plus"></i>{{$t('m.Add_Sample')}}
          </button>
        </div>
        <el-form-item style="margin-top: 20px" :label="$t('m.Hint')">
          <TiptapEditor v-model="problem.hint" placeholder="Enter hint here..."></TiptapEditor>
        </el-form-item>
        <el-form-item :label="$t('m.Editorial')">
          <TiptapEditor v-model="problem.editorial" placeholder="Enter editorial here..."></TiptapEditor>
        </el-form-item>
        <el-form-item :label="$t('m.Code_Template')">
          <el-row>
            <el-col :span="24">
              <el-select v-model="selectedTemplateLanguage" filterable :placeholder="$t('m.Select_Template_Language')" style="width: 100%; margin-bottom: 10px;">
                <el-option
                  v-for="(v, k) in template"
                  :key="k"
                  :label="k"
                  :value="k">
                </el-option>
              </el-select>
            </el-col>
            <el-col :span="24" v-if="selectedTemplateLanguage && template[selectedTemplateLanguage]">
              <el-form-item>
                <el-checkbox v-model="template[selectedTemplateLanguage].checked">{{ selectedTemplateLanguage }} Enabled</el-checkbox>
                <div v-if="template[selectedTemplateLanguage].checked" style="margin-top: 10px;">
                  <code-mirror v-model="template[selectedTemplateLanguage].code" :mode="template[selectedTemplateLanguage].mode"></code-mirror>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item :label="$t('m.Special_Judge')" :error="error.spj">
          <el-col :span="24">
            <el-checkbox v-model="problem.spj" @click.native.prevent="switchSpj()">{{$t('m.Use_Special_Judge')}}</el-checkbox>
          </el-col>
        </el-form-item>
        <el-form-item v-if="problem.spj">
          <Accordion :title="$t('m.Special_Judge_Code')">
            <template slot="header">
              <span>{{$t('m.SPJ_language')}}</span>
              <el-select v-model="problem.spj_language" filterable :placeholder="$t('m.Select_SPJ_Language')" style="width: 200px; margin-right: 15px;">
                <el-option
                  v-for="lang in allLanguage.spj_languages"
                  :key="lang.name"
                  :label="lang.name"
                  :value="lang.name">
                  <span style="float: left">{{ lang.name }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ lang.description }}</span>
                </el-option>
              </el-select>
              <el-button type="primary" size="small" icon="el-icon-fa-random" @click="compileSPJ"
                         :loading="loadingCompile">
                {{$t('m.Compile')}}
              </el-button>
            </template>
            <code-mirror v-model="problem.spj_code" :mode="spjMode"></code-mirror>
          </Accordion>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="4">
            <el-form-item :label="$t('m.Type')">
              <el-radio-group v-model="problem.rule_type" :disabled="disableRuleType">
                <el-radio label="ACM">ACM</el-radio>
                <el-radio label="OI">OI</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('m.TestCase')" :error="error.testcase">
              <el-radio-group v-model="testCaseMode" size="small" style="margin-bottom: 10px;">
                <el-radio-button label="native">Native Worksheet</el-radio-button>
                <el-radio-button label="zip">Zip Upload</el-radio-button>
              </el-radio-group>

              <div v-if="testCaseMode === 'zip'">
                <el-upload
                  action="/api/admin/test_case"
                  name="file"
                  :data="{spj: problem.spj}"
                  :show-file-list="true"
                  :on-success="uploadSucceeded"
                  :on-error="uploadFailed">
                  <el-button size="small" type="primary" icon="el-icon-fa-upload">Choose File</el-button>
                </el-upload>
              </div>
              <div v-else>
                <el-button size="small" type="success" icon="el-icon-plus" @click="addTestCase">Add Test Case</el-button>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item :label="$t('m.IOMode')">
              <el-radio-group v-model="problem.io_mode.io_mode">
                <el-radio label="Standard IO">Standard IO</el-radio>
                <el-radio label="File IO">File IO</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="4" v-if="problem.io_mode.io_mode == 'File IO'">
            <el-form-item :label="$t('m.InputFileName')" required>
              <el-input type="text" v-model="problem.io_mode.input"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4" v-if="problem.io_mode.io_mode == 'File IO'">
            <el-form-item :label="$t('m.OutputFileName')" required>
              <el-input type="text" v-model="problem.io_mode.output"></el-input>
            </el-form-item>
          </el-col>

          <!-- Native Workspace Editor -->
          <el-col :span="24" v-if="testCaseMode === 'native'">
            <div v-for="(tc, index) in testCaseList" :key="'tc'+index" class="test-case-card">
              <Accordion :title="'Test Case #' + (index + 1)">
                <el-button type="danger" size="mini" icon="el-icon-delete" slot="header" @click="deleteTestCase(index)">
                  Delete
                </el-button>
                <el-row :gutter="20">
                  <el-col :span="11">
                    <el-form-item label="Input" required>
                      <el-input type="textarea" :rows="4" v-model="tc.input" placeholder="Paste input here..."></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="11">
                    <el-form-item label="Expected Output" required>
                      <el-input type="textarea" :rows="4" v-model="tc.output" placeholder="Paste output here..."></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="2">
                    <el-form-item label="Score" v-if="problem.rule_type === 'OI'">
                      <el-input v-model="tc.score" placeholder="0"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </Accordion>
            </div>
          </el-col>

          <el-col :span="24" v-if="testCaseMode === 'zip'">
            <el-table
              :data="problem.test_case_score"
              style="width: 100%">
              <el-table-column
                prop="input_name"
                :label="$t('m.Input')">
              </el-table-column>
              <el-table-column
                prop="output_name"
                :label="$t('m.Output')">
              </el-table-column>
              <el-table-column
                prop="score"
                :label="$t('m.Score')">
                <template slot-scope="scope">
                  <el-input
                    size="small"
                    :placeholder="$t('m.Score')"
                    v-model="scope.row.score"
                    :disabled="problem.rule_type !== 'OI'">
                  </el-input>
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>

        <el-form-item :label="$t('m.Source')">
          <el-input :placeholder="$t('m.Source')" v-model="problem.source"></el-input>
        </el-form-item>
        <save @click.native="submit()">Save</save>
      </el-form>
    </Panel>
  </div>
</template>

<script>
  import TiptapEditor from '../../components/TiptapEditor'
  import Accordion from '../../components/Accordion'
  import CodeMirror from '../../components/CodeMirror'
  import api from '../../api'

  export default {
    name: 'Problem',
    components: {
      TiptapEditor,
      Accordion,
      CodeMirror
    },
    data () {
      return {
        rules: {
          _id: {required: true, message: 'Display ID is required', trigger: 'blur'},
          title: {required: true, message: 'Title is required', trigger: 'blur'},
          input_description: {required: true, message: 'Input Description is required', trigger: 'blur'},
          output_description: {required: true, message: 'Output Description is required', trigger: 'blur'}
        },
        loadingCompile: false,
        mode: '',
        contest: {},
        problem: {
          languages: [],
          io_mode: {'io_mode': 'Standard IO', 'input': 'input.txt', 'output': 'output.txt'}
        },
        reProblem: {
          languages: [],
          io_mode: {'io_mode': 'Standard IO', 'input': 'input.txt', 'output': 'output.txt'}
        },
        testCaseUploaded: false,
        allLanguage: {},
        inputVisible: false,
        tagInput: '',
        template: {},
        title: '',
        spjMode: '',
        disableRuleType: false,
        routeName: '',
        selectedTemplateLanguage: '',
        testCaseMode: 'native',
        testCaseList: [],
        error: {
          tags: '',
          spj: '',
          languages: '',
          testCase: ''
        }
      }
    },
    mounted () {
      this.routeName = this.$route.name
      if (this.routeName === 'edit-problem' || this.routeName === 'edit-contest-problem') {
        this.mode = 'edit'
      } else {
        this.mode = 'add'
      }
      api.getLanguages().then(res => {
        this.problem = this.reProblem = {
          _id: '',
          title: '',
          description: '',
          input_description: '',
          output_description: '',
          time_limit: 1000,
          memory_limit: 256,
          difficulty: 'Low',
          visible: true,
          share_submission: false,
          tags: [],
          languages: [],
          template: {},
          samples: [{input: '', output: ''}],
          spj: false,
          spj_language: '',
          spj_code: '',
          spj_compile_ok: false,
          test_case_id: '',
          test_case_score: [],
          rule_type: 'ACM',
          hint: '',
          editorial: '',
          source: '',
          io_mode: {'io_mode': 'Standard IO', 'input': 'input.txt', 'output': 'output.txt'}
        }
        let contestID = this.$route.params.contestId
        if (contestID) {
          this.problem.contest_id = this.reProblem.contest_id = contestID
          this.disableRuleType = true
          api.getContest(contestID).then(res => {
            this.problem.rule_type = this.reProblem.rule_type = res.data.data.rule_type
            this.contest = res.data.data
          })
        }

        this.problem.spj_language = 'C'

        let allLanguage = res.data.data
        this.allLanguage = allLanguage

        // get problem after getting languages list to avoid find undefined value in `watch problem.languages`
        if (this.mode === 'edit') {
          this.title = this.$i18n.t('m.Edit_Problem')
          let funcName = {'edit-problem': 'getProblem', 'edit-contest-problem': 'getContestProblem'}[this.routeName]
          api[funcName](this.$route.params.problemId).then(problemRes => {
            let data = problemRes.data.data
            if (!data.spj_code) {
              data.spj_code = ''
            }
            data.spj_language = data.spj_language || 'C'
            this.problem = data
            this.testCaseUploaded = true
            this.getTestCaseDetail()
          })
        } else {
          this.title = this.$i18n.t('m.Add_Problem')
          for (let item of allLanguage.languages) {
            this.problem.languages.push(item.name)
          }
        }
      })
    },
    watch: {
      '$route' () {
        this.$refs.form.resetFields()
        this.problem = this.reProblem
      },
      'problem.languages' (newVal) {
        let data = {}
        // use deep copy to avoid infinite loop
        let languages = JSON.parse(JSON.stringify(newVal)).sort()
        for (let item of languages) {
          if (this.template[item] === undefined) {
            let langConfig = this.allLanguage.languages.find(lang => {
              return lang.name === item
            })
            if (this.problem.template[item] === undefined) {
              data[item] = {checked: false, code: langConfig.config.template, mode: langConfig.content_type}
            } else {
              data[item] = {checked: true, code: this.problem.template[item], mode: langConfig.content_type}
            }
          } else {
            data[item] = this.template[item]
          }
        }
        this.template = data
      },
      'problem.spj_language' (newVal) {
        this.spjMode = this.allLanguage.spj_languages.find(item => {
          return item.name === this.problem.spj_language
        }).content_type
      }
    },
    methods: {
      switchSpj () {
        if (this.testCaseUploaded) {
          this.$confirm('If you change problem judge method, you need to re-upload test cases', 'Warning', {
            confirmButtonText: 'Yes',
            cancelButtonText: 'Cancel',
            type: 'warning'
          }).then(() => {
            this.problem.spj = !this.problem.spj
            this.resetTestCase()
          }).catch(() => {
          })
        } else {
          this.problem.spj = !this.problem.spj
        }
      },
      querySearch (queryString, cb) {
        api.getProblemTagList({ keyword: queryString }).then(res => {
          let tagList = []
          for (let tag of res.data.data) {
            tagList.push({value: tag.name})
          }
          cb(tagList)
        }).catch(() => {
        })
      },
      resetTestCase () {
        this.testCaseUploaded = false
        this.problem.test_case_score = []
        this.problem.test_case_id = ''
      },
      addTag () {
        let inputValue = this.tagInput
        if (inputValue) {
          this.problem.tags.push(inputValue)
        }
        this.inputVisible = false
        this.tagInput = ''
      },
      closeTag (tag) {
        this.problem.tags.splice(this.problem.tags.indexOf(tag), 1)
      },
      addSample () {
        this.problem.samples.push({input: '', output: ''})
      },
      deleteSample (index) {
        this.problem.samples.splice(index, 1)
      },
      addTestCase () {
        this.testCaseList.push({input: '', output: '', score: 0})
      },
      deleteTestCase (index) {
        this.testCaseList.splice(index, 1)
      },
      getTestCaseDetail () {
        api.getTestCaseDetail(this.problem.id).then(res => {
          this.testCaseList = res.data.data
          this.testCaseMode = this.testCaseList.length > 0 ? 'native' : 'zip'
        })
      },
      uploadSucceeded (response) {
        if (response.error) {
          this.$error(response.data)
          return
        }
        let fileList = response.data.info
        for (let file of fileList) {
          file.score = (100 / fileList.length).toFixed(0)
          if (!file.output_name && this.problem.spj) {
            file.output_name = '-'
          }
        }
        this.problem.test_case_score = fileList
        this.testCaseUploaded = true
        this.problem.test_case_id = response.data.id
      },
      uploadFailed () {
        this.$error('Upload failed')
      },
      compileSPJ () {
        let data = {
          id: this.problem.id,
          spj_code: this.problem.spj_code,
          spj_language: this.problem.spj_language
        }
        this.loadingCompile = true
        api.compileSPJ(data).then(res => {
          this.loadingCompile = false
          this.problem.spj_compile_ok = true
          this.error.spj = ''
        }, err => {
          this.loadingCompile = false
          this.problem.spj_compile_ok = false
          const h = this.$createElement
          this.$msgbox({
            title: 'Compile Error',
            type: 'error',
            message: h('pre', err.data.data),
            showCancelButton: false,
            closeOnClickModal: false,
            customClass: 'dialog-compile-error'
          })
        })
      },
      submit () {
        if (!this.problem.samples.length) {
          this.$error('Sample is required')
          return
        }
        for (let sample of this.problem.samples) {
          if (!sample.input || !sample.output) {
            this.$error('Sample input and output is required')
            return
          }
        }
        // Tags are now optional
        // if (!this.problem.tags.length) {
        //   this.error.tags = 'Please add at least one tag'
        //   this.$error(this.error.tags)
        //   return
        // }
        if (this.problem.spj) {
          if (!this.problem.spj_code) {
            this.error.spj = 'Spj code is required'
            this.$error(this.error.spj)
          } else if (!this.problem.spj_compile_ok) {
            this.error.spj = 'SPJ code has not been successfully compiled'
          }
          if (this.error.spj) {
            this.$error(this.error.spj)
            return
          }
        }
        if (!this.problem.languages.length) {
          this.error.languages = 'Please choose at least one language for problem'
          this.$error(this.error.languages)
          return
        }
        if (this.testCaseMode === 'zip' && !this.testCaseUploaded) {
          this.error.testCase = 'Test case is not uploaded yet'
          this.$error(this.error.testCase)
          return
        }
        if (this.testCaseMode === 'native' && this.testCaseList.length === 0) {
          this.$error('Native test cases cannot be empty')
          return
        }

        const submitData = () => {
          let funcName = ''
          if (this.problem.id) {
            funcName = (this.routeName === 'create-contest-problem' || this.routeName === 'edit-contest-problem') ? 'editContestProblem' : 'editProblem'
          } else {
            funcName = {
              'create-problem': 'createProblem',
              'edit-problem': 'editProblem',
              'create-contest-problem': 'createContestProblem',
              'edit-contest-problem': 'editContestProblem'
            }[this.routeName]
          }
          // edit contest problem 时, contest_id会被后来的请求覆盖掉
          if (funcName === 'editContestProblem' || (this.problem.id && (this.routeName === 'create-contest-problem' || this.routeName === 'edit-contest-problem'))) {
            this.problem.contest_id = this.contest.id
          }
          api[funcName](this.problem).then(res => {
            if (this.routeName === 'create-contest-problem' || this.routeName === 'edit-contest-problem') {
              this.$router.push({name: 'contest-problem-list', params: {contestId: this.$route.params.contestId}})
            } else {
              this.$router.push({name: 'problem-list'})
            }
          }).catch(() => {
          })
        }

        if (this.testCaseMode === 'native') {
          // If editing, we have problem.id. If creating, we need to create problem FIRST to get ID, or we use temp test_case_id.
          // The current backend createProblem expects a test_case_id.
          // So let's use a temp test_case_id if creating new.

          let problemId = this.problem.id
          if (!problemId) {
            // Case: Creating new problem.
            // We need to save the test cases but we don't have a problem ID.
            // My backend TestCaseDetailAPI.post currently requires a problem_id to update the model.
            // Let's modify the backend a bit or change flow.
            // Actually, we can just save it with a placeholder and then update.
            // BEST: Modify backend to allow post without problem_id if it's a new upload.
            // For now, let's assume we create problem with empty test_case_id, then upload.
            // BUT backend validation might fail.
            // Let's check Problem model: test_case_id is CharField(32).

            // Temporary fix: create problem with a random test_case_id string first, then update.
            // Correct fix: Save problem first with empty/temp test_case_id, then save test cases.

            this.problem.test_case_id = 'temp_' + Math.random().toString(36).substring(7)
            api[this.mode === 'edit' ? 'editProblem' : 'createProblem'](this.problem).then(res => {
              this.problem.id = res.data.data.id
              api.saveTestCaseDetail({
                problem_id: this.problem.id,
                test_cases: this.testCaseList,
                spj: this.problem.spj
              }).then(tcRes => {
                this.problem.test_case_id = tcRes.data.data.id
                this.problem.test_case_score = tcRes.data.data.test_case_score
                submitData()
              })
            })
          } else {
            api.saveTestCaseDetail({
              problem_id: this.problem.id,
              test_cases: this.testCaseList,
              spj: this.problem.spj
            }).then(res => {
              this.problem.test_case_id = res.data.data.id
              this.problem.test_case_score = res.data.data.test_case_score
              submitData()
            })
          }
        } else {
          submitData()
        }
      }
    }
  }
</script>

<style lang="less" scoped>
  .problem {
    .difficulty-select {
      width: 120px;
    }
    .spj-radio {
      margin-left: 10px;
      &:last-child {
        margin-right: 20px;
      }
    }
    .input-new-tag {
      width: 78px;
    }
    .button-new-tag {
      height: 24px;
      line-height: 22px;
      padding-top: 0;
      padding-bottom: 0;
    }
    .tags {
      .el-tag {
        margin-right: 10px;
      }
    }
    .accordion {
      margin-bottom: 10px;
    }
    .add-samples {
      width: 100%;
      background-color: #fff;
      border: 1px dashed #aaa;
      outline: none;
      cursor: pointer;
      color: #666;
      height: 35px;
      font-size: 14px;
      &:hover {
        background-color: #f9fafc;
      }
      i {
        margin-right: 10px;
      }
    }
    .add-sample-btn {
      margin-bottom: 10px;
    }

  }
</style>

<style>
  .problem-tag-poper {
    width: 200px !important;
  }
  .dialog-compile-error {
    width: auto;
    max-width: 80%;
    overflow-x: scroll;
  }
</style>

