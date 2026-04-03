<template>
  <div class="navbar">
    <div class="left-box">
      <el-button type="primary" @click="handleCollapse">
        <el-icon><Expand /></el-icon>
      </el-button>
      <h3>{{ title }}</h3>
    </div>
    <div
      class="right-box"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <el-dropdown>
        <div class="userinfo">
          <el-avatar
            src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
          />
          <p>admin</p>
          <el-icon class="el-icon--right">
            <arrow-up v-if="arrowsControl" />
            <arrow-down v-else />
          </el-icon>
        </div>

        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { useAdminStore } from "@/stores/admin";
import { useRouterStore } from "@/stores/routerStore";
import { useRouter } from "vue-router";

//控制标题
const title = computed(() => {
  const routerStore = useRouterStore();
  return routerStore.currentRoute.meta.title;
});

//控制菜单折叠
const handleCollapse = () => {
  const adminStore = useAdminStore();
  adminStore.toggleCollapse();
};

//控制用户头像箭头
const arrowsControl = ref(false);
const handleMouseEnter = () => {
  arrowsControl.value = true;
};
const handleMouseLeave = () => {
  arrowsControl.value = false;
};

//退出登录
const router = useRouter();
const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userInfo");
  router.push("/auth/login");
};
</script>

<style lang="scss" scoped>
.navbar {
  height: 70px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px;
  background-color: white;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .left-box {
    display: flex;
    align-items: center;
    h3 {
      margin-left: 20px;
      font-size: 25px;
      font-weight: bold;
      color: #1f2937;
    }
  }

  .right-box {
    .userinfo {
      display: flex;
      align-items: center;
      p {
        font-size: 20px;
        font-weight: bold;
        color: #1f2937;
        margin: 0 10px;
      }
    }
  }
}
</style>