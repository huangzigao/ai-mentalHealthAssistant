<template>
  <div class="frontend-layout">
    <div class="navbar-container">
      <div class="brand-section">
        <img
          class="brand-logo"
          src="@/assets/images/机器人.png"
          alt="品牌logo"
          style="width: 50px; height: 50px"
        />
        <h1 class="brand-name">心理健康I助手</h1>
      </div>
      <div class="nav-section">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/front-consultation" class="nav-link" v-if="isLogIn"
          >AI咨询</router-link
        >
        <router-link to="/front-emotion" class="nav-link" v-if="isLogIn"
          >情绪日记</router-link
        >
        <router-link to="/front-knowledge" class="nav-link">知识库</router-link>
        <router-link to="/auth/login" class="nav-link" v-if="!isLogIn"
          >登录</router-link
        >
        <router-link to="/auth/register" class="nav-link" v-if="!isLogIn"
          >注册</router-link
        >
        <el-button class="logout-button" @click="handleLogout" v-if="isLogIn"
          >退出登录</el-button
        >
      </div>
    </div>
    <div class="main-content">
      <router-view />
    </div>
    <div class="footer-container">
      <div class="footer-bottom">@ 2026 心理健康AI助手,保留所有权利</div>
    </div>
  </div>
</template>


<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

onMounted(() => {
  isLogIn.value = localStorage.getItem("token") != null;
});

const isLogIn = ref(false);

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userInfo");
  isLogIn.value = false;
  router.push("/");
};
</script>

<style lang="scss" scoped>
.frontend-layout {
  background-color: #fff;
  .navbar-container {
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .brand-section {
      display: flex;
      align-items: center;
      .brand-name {
        margin-left: 10px;
        font-size: 24px;
        font-weight: 600;
        color: #333;
      }
    }
    .nav-section {
      display: flex;
      align-items: center;
      gap: 40px;
      .nav-link {
        color: #4b5563;
        font-size: 16px;
        font-weight: 500;
        &:hover {
          color: #4a90e2;
        }
      }
    }
  }

  .footer-container {
    background: #1f2937;
    color: white;
    padding: 15px 0;
    margin-top: auto;
    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 10px;
      text-align: center;
    }
  }
}
</style>