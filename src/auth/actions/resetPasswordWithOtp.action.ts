import { agroApi } from "@/api/agroApi";

export const resetPasswordWithOtpAction = async (email: string, newPassword: string) => {
  const { data } = await agroApi.post<{ message: string }>("/auth/reset-password", {
    email,
    newPassword,
  });

  return data.message;
};
