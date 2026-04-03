<template>
  <div class="common-layout">
    <el-container class="backend-layout">
      <el-container class="main-container">
        <Sidebar />
        <el-container>
          <el-header  class="header"> 
            <Navbar />
          </el-header>
          <el-main class="main">
            <router-view class="content-container" />
          </el-main>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import Navbar from "./Navbar.vue";
import Sidebar from "./Sidebar.vue";
</script>

<style lang="scss" scoped>
.backend-layout {
  height: 100vh;
  .main-container {
    height: 100%;
  }
}

.content-container {
  margin-top: 20px;
  padding: 20px;
  min-height: calc(100% - 20px);
  background-color: #fff;
}
</style>