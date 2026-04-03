<template>
  <div>
    <div class="container">
      <div class="title">
        <div class="title-text">
          <h2>创建您的用户</h2>
          <p>请填写注册信息</p>
        </div>
      </div>
      <div class="form-container">
        <el-form :model="formData" ref="formRef" :rules="formRules">
          <el-form-item
            label="用户名或邮箱"
            prop="username"
            label-position="top"
          >
            <el-input
              v-model="formData.username"
              placeholder="请输入用户名或邮箱"
            />
          </el-form-item>
          <el-form-item label="邮箱" prop="email" label-position="top">
            <el-input v-model="formData.email" placeholder="请输入邮箱" />
          </el-form-item>
          <el-form-item label="昵称" prop="nickname" label-position="top">
            <el-input
              v-model="formData.nickname"
              placeholder="请输入昵称(可选)"
            />
          </el-form-item>
          <el-form-item label="手机号" prop="phone" label-position="top">
            <el-input
              v-model="formData.phone"
              placeholder="请输入手机号(可选)"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password" label-position="top">
            <el-input v-model="formData.password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item
            label="确认密码"
            prop="confirmPassword"
            label-position="top"
          >
            <el-input
              v-model="formData.confirmPassword"
              placeholder="请再次输入密码"
            />
          </el-form-item>
          <el-button
            class="btn"
            size="large"
            type="primary"
            @click="handleRegister"
            >创建用户</el-button
          >
          <div class="footer">
            <p>
              已有账户?
              <router-link to="/auth/login">去登录</router-link>
            </p>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { UserRegister } from "@/api/register";
import { useRouter } from "vue-router";

const router = useRouter();

const formRef = ref(null);
const formData = reactive({
  username: "",
  email: "",
  nickname: "",
  phone: "",
  password: "",
  confirmPassword: "",
  gender: 0,
  userType: 1,
});
const formRules = reactive({
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  email: [{ required: true, message: "请输入邮箱", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  confirmPassword: [
    { required: true, message: "请输入确认密码", trigger: "blur" },
  ],
});

const handleRegister = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      UserRegister(formData).then((res) => {
        ElMessage.success("注册成功,请前往登录");
        router.push("/auth/login");
      });
    }
  });
};
</script>

<style lang="scss" scoped>
.container {
  width: 384px;
  .flex-box {
    display: flex;
    align-items: center;
  }
  .title {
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
    margin-top: 30px;
    .btn {
      margin-top: 40px;
      width: 100%;
    }
    .footer {
      padding: 30px;
      text-align: center;
    }
  }
}
</style>