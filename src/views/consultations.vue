<template>
  <div>
    <page-head title="咨询记录"></page-head>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="id" label="会话Id" width="200">
        <template #default="scope">
          <el-avatar>{{ scope.row.userNickname }}</el-avatar>
        </template>
      </el-table-column>
      <el-table-column label="情绪日志">
        <template #default="scope">
          <div class="session-title">{{ scope.row.sessionTitle }}</div>
          <div class="session-preview">{{ scope.row.lastMessageContent }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="messageCount" label="消息数" width="100" />
      <el-table-column prop="lastMessageTime" label="时间" width="200" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button type="primary" text @click="handleDetail(scope.row)"
            >详情</el-button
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

    <consultations-detail-dialog ref="consultationsDetailDialogRef" />
  </div>
</template>

<script setup>
import PageHead from "@/components/PageHead.vue";
import ConsultationsDetailDialog from "@/components/ConsultationsDetailDialog.vue";
import { GetConsultationList } from "@/api/adminConsultations";

onMounted(() => {
  getConsultationList();
});

const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.pageSize = val;
  getConsultationList();
};
const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  getConsultationList();
};

const tableData = ref([]);
const getConsultationList = async () => {
  const res = await GetConsultationList(pagination);
  tableData.value = res.records;
  pagination.total = res.total;
};

const handleDetail = (row) => {
  consultationsDetailDialogRef.value.openDialog(row);
};

const consultationsDetailDialogRef = ref(null);
</script>

<style lang="scss" scoped>
</style>