<template>
  <el-aside :width="isCollapse ? '64px' : '264px'">
    <el-menu
      default-active="2"
      class="menu-style"
      :collapse="isCollapse"
      :collapse-transition="false"
      @open="handleOpen"
      @close="handleClose"
    >
      <div class="brand">
        <img src="@/assets/images/机器人.png" alt="" />
        <div v-if="!isCollapse">
          <h1 class="brand-title">心理健康助手</h1>
          <p class="brand-subtitle">管理后台</p>
        </div>
      </div>
      <el-menu-item
        v-for="item in pathLists"
        :key="item.path"
        :index="item.path"
        @click="router.push(item.path)"
      >
        <el-icon><component :is="item.meta.icon" /></el-icon>
        <span>{{ item.meta.title }}</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useAdminStore } from "@/stores/admin";
import { computed } from "vue";

const router = useRouter();
const backRoute = router.options.routes.find((r) => r.path === "/back");
const pathLists = backRoute?.children ?? [];

const isCollapse = computed(() => {
  const adminStore = useAdminStore();
  return adminStore.isCollapse;
});

console.log("111111111111111111");

const handleOpen = () => {};

const handleClose = () => {};
</script>

<style lang="scss" scoped>
.menu-style {
  height: 100%;
  .brand {
    display: flex;
    align-items: center;
    padding: 10px;
    border-bottom: #ccc 1px solid;
    img {
      width: 50px;
      height: 50px;
      margin-right: 10px;
    }
    .brand-title {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 5px;
    }
    .brand-subtitle {
      font-size: 12px;
      color: #888;
      margin: 0;
    }
  }
}
</style>