import { defineStore } from "pinia";
import { useRouter } from "vue-router";

export const useRouterStore = defineStore("router", () => {
  const currentRoute = useRouter().currentRoute;
  return { currentRoute };
});
