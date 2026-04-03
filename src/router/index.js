import { createRouter, createWebHistory } from "vue-router";
import BackendLayout from "../components/BackendLayout.vue";
import FrontendLayout from "../components/FrontendLayout.vue";
import AuthLayout from "../components/AuthLayout.vue";

const backendRoutes = [
  {
    path: "/back",
    redirect: "/back/dashboard",
    component: BackendLayout,
    children: [
      {
        path: "dashboard",
        name: "dashboard",
        component: () => import("../views/dashboard.vue"),
        meta: {
          title: "数据分析",
          icon: "PieChart",
        },
      },
      {
        path: "knowledge",
        name: "knowledge",
        component: () => import("../views/knowledge.vue"),
        meta: {
          title: "知识文章",
          icon: "ChatLineSquare",
        },
      },
      {
        path: "consultations",
        name: "consultations",
        component: () => import("../views/consultations.vue"),
        meta: {
          title: "咨询管理",
          icon: "Message",
        },
      },
      {
        path: "emotional",
        name: "emotional",
        component: () => import("../views/emotional.vue"),
        meta: {
          title: "情感分析",
          icon: "User",
        },
      },
    ],
  },
  {
    path: "/auth",
    component: AuthLayout,
    children: [
      {
        path: "login",
        name: "login",
        component: () => import("../views/login.vue"),
        meta: {
          title: "登录",
        },
      },
      {
        path: "register",
        name: "register",
        component: () => import("../views/register.vue"),
        meta: {
          title: "注册",
        },
      },
    ],
  },
];

const frontendRoutes = [
  {
    path: "/",
    component: FrontendLayout,
    children: [
      {
        path: "",
        name: "home",
        component: () => import("../views/home.vue"),
        meta: {
          title: "首页",
        },
      },
      {
        path: "/front-consultation",
        name: "front-consultation",
        component: () => import("../views/front-consultation.vue"),
        meta: {
          title: "AI咨询",
        },
      },
      {
        path: "/front-emotion",
        name: "front-emotion",
        component: () => import("../views/front-emotion.vue"),
        meta: {
          title: "情绪日记",
        },
      },
      {
        path: "/front-knowledge",
        name: "front-knowledge",
        component: () => import("../views/front-knowledge.vue"),
        meta: {
          title: "知识库",
        },
      },
    ],
  },
];

const routes = [...frontendRoutes, ...backendRoutes];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  if (token) {
    if (userInfo.userType == 2) {
      if (to.path.startsWith("/back")) {
        next();
      } else {
        next({ path: "/back/dashboard" });
      }
    } else if (userInfo.userType == 1) {
      if (to.path.startsWith("/back") || to.path.startsWith("/auth")) {
        next({ path: "/" });
      } else {
        next();
      }
    }
  } else {
    if (to.path.startsWith("/back")) {
      next({ path: "/auth/login" });
    } else {
      next();
    }
  }
});

export default router;
