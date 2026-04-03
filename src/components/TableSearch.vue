<template>
  <el-form :model="formData" ref="formRef">
    <el-row :gutter="24">
      <template v-for="item in formItemAttrs" :key="item.prop">
        <el-col v-bind="item.col">
          <el-form-item :prop="item.prop" :label="item.label">
            <component
              v-model="formData[item.prop]"
              :is="isComp(item.comp)"
              :placeholder="item.placeholder"
            >
              <template v-if="item.comp === 'select'" #default>
                <el-option label="全部" value="" />
                <el-option
                  v-for="option in item.options"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </template>
            </component>
          </el-form-item>
        </el-col>
      </template>
    </el-row>
    <el-row>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset(formRef)">重置</el-button>
      </el-form-item>
    </el-row>
  </el-form>
</template>

<script setup>
const props = defineProps({
  formItem: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["search", "reset"]);

const formRef = ref();

const formItemAttrs = computed(() => {
  const { formItem } = props;
  formItem.forEach((item) => {
    item.col = { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 };
  });
  return formItem;
});

const isComp = (comp) => {
  return {
    input: ElInput,
    select: ElSelect,
  }[comp];
};

const formData = reactive({});

const handleSearch = () => {
  emit("search", formData);
};
const handleReset = (formEl) => {
  if (!formEl) {
    return;
  }
  formEl.resetFields();
  emit("search", formData);
};
</script>

<style lang="scss" scoped>
</style>
