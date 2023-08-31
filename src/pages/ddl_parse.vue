<template>
  <el-input
      v-model="store.ddl_text"
      :rows="5"
      type="textarea"
      placeholder="在此输入SQL语句"
  />

  <el-upload
      v-model:file-list="store.ddl_file"
      class="upload-demo"
      :on-change="(file)=>store.read_ddl_text(file)"
      :on-success="(response)=>store.list_folder(response.path)"
      name="ddl"
      action="http://127.0.0.1:12601/user/parse_ddl"
      multiple
      :show-file-list="false"
      :auto-upload="false"
  >
    <el-button @click="" type="primary">选择SQL文件</el-button>
  </el-upload>
  <el-button @click="()=>store.parse_ddl_text()" type="primary">解析SQL</el-button>

  <el-tree class="folder-tree" :data="store.folder_tree" :props="defaultProps" @node-click="(data)=>store.focus_file(data.path)" />

  <CodeBlock
      :code="store.current_file.content"
      :label="store.current_file.path"
      :lang="store.current_file.lang"
      highlightjs="true"
      theme="idea"
  />
</template>

<script lang="ts" setup>
import {use_ddl_parse_store} from "@/stores/ddl_parse";

const store = use_ddl_parse_store();

interface Tree {
  label: string
  children?: Tree[]
}


const defaultProps = {
  children: 'children',
  label: 'label',
}
</script>