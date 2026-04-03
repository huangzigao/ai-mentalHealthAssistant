import service from "@/utils/request";

export const UploadFile = (file, businessInfo) => {
  const formdata = new FormData();
  formdata.append("file", file);
  formdata.append("businessType", "ARTICLE");
  formdata.append("businessId", businessInfo.businessId);
  formdata.append("businessField", "cover");
  return service.post("/file/upload", formdata, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
