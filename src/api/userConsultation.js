import service from "@/utils/request";

export const CreateNewChat = (data) => {
  return service.post("/psychological-chat/session/start", data);
};

export const GetChatList = (param) => {
  return service.get("/psychological-chat/sessions", { param });
};

export const GetChatSession = (sessionId) => {
  return service.get(`/psychological-chat/sessions/${sessionId}/messages`);
};
