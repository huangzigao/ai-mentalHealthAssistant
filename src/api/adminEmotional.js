import service from "@/utils/request";

export const GetEmotionalList = (params) => {
  return service.get("/emotion-diary/admin/page", { params });
};

export const DeleteEmotionalList = (id) => {
  return service.delete(`/emotion-diary/admin/${id}`);
};
