import service from "@/utils/request";

export const GetConsultationList = (params) => {
  return service.get("/psychological-chat/sessions", { params });
};

export const GetConsultationDetail = (sessionId) => {
  return service.get(`/psychological-chat/sessions/${sessionId}/messages`);
};
