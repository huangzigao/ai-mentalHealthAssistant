<template>
  <div>
    <PageHead title="知识文章" style="margin-bottom: 20px">
      <template #buttons>
        <el-button type="primary" @click="handleCreateOrEdit">新增</el-button>
      </template>
    </PageHead>
    <TableSearch :formItem="formItem" @search="handleSearch" />
    <el-table
      :data="knowledgeList"
      style="width: 100%; margin-top: 25px; margin-bottom: 25px"
    >
      <el-table-column prop="title" label="文章标题" width="200">
        <template #default="scope">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ scope.row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="categoryName" label="分类" width="180">
        <template #default="scope">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ scope.row.categoryName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="authorName" label="作者" />
      <el-table-column prop="readCount" label="阅读量"></el-table-column>
      <el-table-column prop="createdAt" label="发布时间"></el-table-column>
      <el-table-column label="操作" width="300">
        <template #default="scope">
          <el-button type="primary" @click="handleCreateOrEdit(scope.row)" text
            >编辑</el-button
          >
          <el-button
            v-if="scope.row.status === 1"
            type="warning"
            text
            @click="handleOffline(scope.row)"
            >下线</el-button
          >
          <el-button
            v-if="scope.row.status === 2 || scope.row.status === 0"
            type="success"
            text
            @click="handlePublish(scope.row)"
            >发布</el-button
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
    />

    <article-dialog
      ref="articleDialogRef"
      :categories="categoryOptions"
      @success="handleSearch"
    />
  </div>
</template>

<script setup>
import PageHead from "@/components/PageHead.vue";
import TableSearch from "@/components/TableSearch.vue";
import Article from "@/components/ArticleDialog.vue";
import {
  GetCatageryList,
  GetKnowledgeList,
  UpDateArticleStatus,
  DeleteArticle,
} from "@/api/adminKnowledge";

onMounted(() => {
  getCategoryList();
  handleSearch();
});

const formItem = [
  {
    comp: "input",
    label: "文章标题",
    prop: "title",
    placeholder: "请输入文章标题",
  },
  {
    comp: "select",
    label: "分类",
    prop: "categoryId",
    placeholder: "请选择分类",
  },
  {
    comp: "select",
    label: "状态",
    prop: "status",
    placeholder: "请选择状态",
    options: [
      { value: "0", label: "草稿" },
      { value: "1", label: "已发布" },
      { value: "2", label: "已下线" },
    ],
  },
];

//分页数据
const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.pageSize = val;
  handleSearch();
};
const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  handleSearch();
};

//获取分类数据
const categoryMap = reactive({});
const categoryOptions = ref([]);
const getCategoryList = async () => {
  const res = await GetCatageryList();
  categoryOptions.value = res.map((item) => {
    categoryMap[item.id] = item.categoryName;
    return {
      value: item.id,
      label: item.categoryName,
    };
  });
  formItem[1].options = categoryOptions.value;
};

//获取知识列表,搜索
const knowledgeList = ref([]);
const handleSearch = async (formData) => {
  const params = {
    ...formData,
    ...pagination,
  };
  const res = await GetKnowledgeList(params);
  knowledgeList.value = res.records;
  pagination.total = res.total;
};

//新增,编辑文章
const articleDialogRef = ref(null);
const handleCreateOrEdit = (row) => {
  articleDialogRef.value.handleOpen(row);
};
//下线
const handleOffline = (row) => {
  UpDateArticleStatus(row.id, 2).then(() => {
    ElMessage.success("下线成功");
    handleSearch();
  });
};
//发布
const handlePublish = (row) => {
  UpDateArticleStatus(row.id, 1).then(() => {
    ElMessage.success("发布成功");
    handleSearch();
  });
};
//删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`此操作将删除该文章${row.title}`, "确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    DeleteArticle(row.id).then(() => {
      ElMessage.success("删除成功");
      handleSearch();
    });
  });
};
</script>

<style lang="scss" scoped>
</style>