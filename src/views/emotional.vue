<template>
  <div>
    <PageHeade title="情绪日志" style="margin-bottom: 20px"></PageHeade>
    <TableSearth :formItem="formItem" @search="handleSearch" />
    <el-table :data="tableData" ref="tableRef">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="会话Id" width="80">
        <template #default="scope">
          <el-avatar>{{ scope.row.userNickname }}</el-avatar>
        </template>
      </el-table-column>
      <el-table-column prop="updatedAt" label="记录日期" width="200" />
      <el-table-column label="情绪评分">
        <template #default="scope">
          <el-rate v-model="scope.row.moodScore" :max="10" disabled />
        </template>
      </el-table-column>
      <el-table-column label="生活指标" width="100">
        <template #default="scope">
          <div>{{ scope.row.sleepQuality }}/5</div>
          <div>{{ scope.row.stressLevel }}/5</div>
        </template>
      </el-table-column>
      <el-table-column prop="emotionTriggers" label="情绪触发因素" />
      <el-table-column prop="diaryContent" label="日记内容" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button type="primary" text @click="handleDetail(scope.row)"
            >详情</el-button
          >
          <el-button type="danger" text @click="handleDelete(scope.row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="pagination.currentPage"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      :page-sizes="[5, 10, 20, 100]"
      background
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      style="margin-top: 20px"
    />
  </div>
</template>

<script setup>
import { GetEmotionalList, DeleteEmotionalList } from "@/api/adminEmotional";
import PageHeade from "@/components/PageHead.vue";
import TableSearth from "@/components/TableSearch.vue";
import { onMounted } from "vue";

onMounted(() => {
  handleSearch();
});

const formItem = [
  {
    comp: "input",
    label: "用户ID",
    prop: "userId",
    placeholder: "请输入用户ID",
  },
  {
    comp: "select",
    label: "情绪评分",
    prop: "moodScreRange",
    placeholder: "请选择评分范围",
    options: [
      {
        label: "低分（1-3）",
        value: "1-3",
      },
      {
        label: "中分（4-6）",
        value: "4-6",
      },
      {
        label: "高分（7-10）",
        value: "7-10",
      },
    ],
  },
];

const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.size = val;
  handleSearch();
};

const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  handleSearch();
};

const tableData = ref([]);
const tableRef = ref(null);

const handleSearch = async (formData) => {
  const params = {
    ...formData,
    ...pagination,
  };
  const res = await GetEmotionalList(params);
  tableData.value = res.records;
  pagination.total = res.total;
};

const handleDelete = (row) => {
  DeleteEmotionalList(row.id).then(() => {
    ElMessage.success("删除成功");
    handleSearch();
  });
};
</script>

<style lang="scss" scoped>
</style>