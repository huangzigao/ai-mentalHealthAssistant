<template>
  <div class="container">
    <div class="title">
      <div class="back-home" @click="router.push('/')">
        <el-icon><Back /></el-icon>
        <p>返回首页</p>
      </div>
      <div class="title-text">
        <h2>登陆您的账户</h2>
        <p>输入您的登录信息</p>
      </div>
    </div>
    <div class="form-container">
      <el-form
        ref="loginFormRef"
        :model="loginFormData"
        :rules="loginFormRules"
        label-position="top"
      >
        <el-form-item
          label="用户名或邮箱"
          prop="username"
          aria-placeholder="请输入用户名"
        >
          <el-input v-model="loginFormData.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginFormData.password"
            size="large"
            type="password"
            show-password
            aria-placeholder="请输入密码"
          />
        </el-form-item>
        <el-button
          class="btn"
          size="large"
          type="primary"
          @click="handleLogin(loginFormRef)"
          >登录</el-button
        >
        <div class="footer">
          <p>
            还没有账户? <router-link to="/auth/register">去注册</router-link>
          </p>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { UserLogin } from "../api/login";
import { useRouter } from "vue-router";

const router = useRouter();

const loginFormRef = ref();
const loginFormData = reactive({
  username: "",
  password: "",
});
const loginFormRules = reactive({
  username: [
    { required: true, message: "请输入用户名或邮箱", trigger: "blur" },
  ],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
});
const handleLogin = async (formEl) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      UserLogin(loginFormData).then((res) => {
        if (!res.token) {
          console.log("登陆失败");
          return;
        }
        localStorage.setItem("token", res.token);
        localStorage.setItem("userInfo", JSON.stringify(res.userInfo));
        if (res.userInfo.userType == "2") {
          router.push("/back/dashboard");
        } else {
          router.push("/");
        }
        ElMessage.success("登录成功");
      });
    } else {
      ElMessage.error("请检查输入信息");
    }
  });
};
</script>

<style lang="scss" scoped>
.container {
  width: 384px;
  .title {
    .back-home {
      display: flex;
      align-items: center;
      margin-bottom: 60px;
    }
    .title-text {
      text-align: center;
      h2 {
        font-size: 36px;
        margin-bottom: 10px;
      }
      p {
        font-size: 18px;
        color: #6b7280;
      }
    }
  }

  .form-container {
    .btn {
      width: 100%;
      margin-top: 40px;
    }
    .footer {
      padding: 30px;
      text-align: center;
    }
  }
}
</style>