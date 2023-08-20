<template>
  <el-menu
      :default-active="a"
      class="el-menu-demo"
      mode="horizontal"
      background-color="#545c64"
      text-color="#fff"
      active-text-color="#ffd04b"
  >
    <el-menu-item index="1">
      <router-link to="/ddl_parse">代码生成</router-link>
    </el-menu-item>
    <el-menu-item index="2">
      <router-link to="/gen_view">视图生成</router-link>
    </el-menu-item>
  </el-menu>

  <router-view v-slot="{ Component, route }">
    <transition name="slide-fade">
      <component :is="Component" :key="route" />
    </transition>
  </router-view>

</template>

<script lang="ts" setup>

</script>