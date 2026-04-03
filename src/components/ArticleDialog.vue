<template>
  <el-dialog v-model="dialogVisible" title="文章详情" @close="handleClose">
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="文章标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入文章标题"
          maxlength="50"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select
          v-model="formData.categoryId"
          placeholder="请选择文章分类"
          style="width: 100%"
        >
          <el-option
            v-for="category in props.categories"
            :key="category.value"
            :label="category.label"
            :value="category.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="文章摘要" prop="summary">
        <el-input
          type="textarea"
          v-model="formData.summary"
          placeholder="请输入文章摘要(可选)"
          maxlength="1000"
          show-word-limit
          :rows="4"
        />
      </el-form-item>
      <el-form-item label="标签" prop="tags">
        <el-select
          v-model="formData.tags"
          placeholder="请输入文章标签"
          multiple
          filterable
          allow-create
          style="width: 100%"
        >
          <el-option
            v-for="tag in commonTags"
            :key="tag"
            :label="tag"
            :value="tag"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="封面图片" prop="coverImage">
        <div class="cover-upload">
          <el-upload
            class="avatar-uploader"
            action="#"
            :before-upload="handleBeforeUpload"
            :http-request="handleUploadRequest"
            :show-file-list="false"
            accept="image/*"
          >
            <div class="cover-placeholder" v-if="!imgUrl">
              <p>点击上传封面</p>
            </div>
            <img class="cover-img" :src="imgUrl" alt="" v-else />
          </el-upload>
          <div v-if="imgUrl">
            <el-button type="danger" @click="handleRemoveImg"
              >删除图片</el-button
            >
          </div>
        </div>
      </el-form-item>
      <el-form-item label="文章内容" prop="content">
        <RichTextEditor
          placeholder="请输入文本"
          min-height="400px"
          v-model="formData.content"
          :maxCharCount="5000"
          @change="handleContentChange"
          @created="handleEditorCreated"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button @click="handleCreateOrEdit()" :loading="submitLoading">{{
        formData.id ? "编辑文章" : "创建文章"
      }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import {
  CreateKnowledge,
  GetKnowledgeDetail,
  UpdateArticle,
} from "@/api/adminKnowledge";
import { UploadFile } from "@/api/utils";
import { fileBaseUrl } from "@/config";
import RichTextEditor from "@/components/RichTextEditor.vue";

const props = defineProps({
  categories: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["success"]);

//对话框控制
const dialogVisible = ref(false);

const handleOpen = (info) => {
  if (info.id) {
    formData.id = info.id;
    GetKnowledgeDetail(info.id).then((res) => {
      formData.title = res.title;
      formData.categoryId = res.categoryId;
      formData.summary = res.summary;

      formData.tags = res.tags.split(",");
      formData.coverImage = res.coverImage;
      imgUrl.value = fileBaseUrl + formData.coverImage;
      formData.content = res.content;
    });
  }
  dialogVisible.value = true;
};

const handleClose = () => {
  formData.id = "";
  formRef.value.resetFields();
  dialogVisible.value = false;
};

//表单
const formRef = ref();
const formData = reactive({
  title: "",
  content: "",
  coverImage: "",
  categoryId: 1,
  summary: "",
  tags: "",
  id: "",
});
const rules = reactive({
  title: [{ required: true, message: "请输入文章标题", trigger: "blur" }],
  categoryId: [{ required: true, message: "请选择文章分类", trigger: "blur" }],
  content: [{ required: true, message: "请输入文章内容", trigger: "blur" }],
});

//表单标签选项
const commonTags = [
  "情绪管理",
  "焦虑",
  "抑郁",
  "压力",
  "睡眠",
  "冥想",
  "正念",
  "放松",
  "心理健康",
  "自我成长",
  "人际关系",
  "工作压力",
  "学习方法",
  "生活技巧",
];

//上传图片
const imgUrl = ref("");
const handleBeforeUpload = (file) => {
  const isImage = file.type.startsWith("image/");
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isImage) {
    ElMessage.error("上传文件必须是图片格式!");
    return false;
  }
  if (!isLt2M) {
    ElMessage.error("上传文件大小不能超过 2MB!");
    return false;
  }
  return true;
};
const handleUploadRequest = async ({ file }) => {
  const businessId = crypto.randomUUID();
  const res = await UploadFile(file, {
    businessId,
  });
  imgUrl.value = fileBaseUrl + res.filePath;
  formData.coverImage = res.filePath;
};
const handleRemoveImg = () => {
  imgUrl.value = "";
  formData.coverImage = "";
};

//表单富文本编辑内容
const handleContentChange = (data) => {
  formData.content = data.html;
};
const editorInstance = ref("");
const handleEditorCreated = (editor) => {
  editorInstance.value = editor;
  if (formData.content && editor) {
    nextTick(() => {
      editor.setHtml(formData.content);
    });
  }
};

//提交
const submitLoading = ref(false);
const handleCreateOrEdit = async () => {
  formRef.value.validate((valid, fields) => {
    if (valid) {
      submitLoading.value = true;
      const body = {
        ...formData,
      };
      if (body.tags.length > 1) {
        body.tags = formData.tags.join(",");
      } else {
        body.tags = formData.tags.toString();
      }

      if (formData.id) {
        UpdateArticle(formData.id, body)
          .then(() => {
            ElMessage.success("编辑成功");
            submitLoading.value = false;
            emit("success");
            handleClose();
          })
          .catch(() => {
            submitLoading.value = false;
          });
      } else {
        CreateKnowledge(body)
          .then(() => {
            ElMessage.success("创建成功");
            submitLoading.value = false;
            emit("success");
            handleClose();
          })
          .catch(() => {
            submitLoading.value = false;
          });
      }
    }
  });
};

defineExpose({
  handleOpen,
});
</script>

<style lang="scss" scoped>
.cover-placeholder {
  width: 200px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8b949e;
  background-color: #f6f8fa;
}

.cover-img {
  width: 200px;
  height: 120px;
  display: block;
}
</style>