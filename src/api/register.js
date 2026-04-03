import service from "../utils/request";

export const UserRegister = (data) => {
  return service.post("/user/add", data);
};
