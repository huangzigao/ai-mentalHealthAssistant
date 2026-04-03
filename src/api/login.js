import service from "../utils/request";

export const UserLogin = (data) => {
  return service.post("/user/login", data);
};
