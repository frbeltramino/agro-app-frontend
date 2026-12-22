import { agroApi } from "@/api/agroApi";

export type OtpPurpose = "register" | "password_reset";

interface CreateAndSendOtpPayload {
  email: string;
  purpose: OtpPurpose;
}

export const createAndSendOtpAction = async (data: CreateAndSendOtpPayload) => {
  return agroApi.post(`/email/send-otp`, data);
};