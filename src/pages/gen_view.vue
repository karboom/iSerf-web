<template>
  <el-input v-model="store.base_table" placeholder="Please input" />
  <el-upload
      v-model:file-list="store.ddl_file"
      class="upload-demo"
      :data="{master_table: store.base_table}"
      :on-success="(response)=>{console.log(response.ddl);store.get_result(response.ddl)}"
      name="ddl"
      action="http://127.0.0.1:12601/user/gen_view"
      multiple
  >
    <el-button @click="" type="primary">上传SQL文件</el-button>
  </el-upload>


  <CodeBlock
      :code="store.result"
      label="结果"
      lang="html"
      highlightjs="true"
      theme="idea"
  />
</template>

<script lang="ts" setup>
import {use_gen_view_store} from "@/stores/gen_view";

const store = use_gen_view_store();

type CodeFile = {
  name: string,
  content: string,
}

const defaultProps = {
  children: 'children',
  label: 'label',
}
</script>