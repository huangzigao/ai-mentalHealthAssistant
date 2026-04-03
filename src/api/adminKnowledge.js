import service from "@/utils/request";

export const GetCatageryList = () => {
  return service.get("/knowledge/category/tree");
};

export const GetKnowledgeList = (params) => {
  return service.get("/knowledge/article/page", { params });
};

export const CreateKnowledge = (data) => {
  return service.post("/knowledge/article", data);
};

export const GetKnowledgeDetail = (id) => {
  return service.get(`/knowledge/article/${id}`);
};

export const UpdateArticle = (id, data) => {
  return service.put(`/knowledge/article/${id}`, data);
};

export const UpDateArticleStatus = (id, status) => {
  return service.put(`/knowledge/article/${id}/status`, { status });
};

export const DeleteArticle = (id) => {
  return service.delete(`/knowledge/article/${id}`);
};
