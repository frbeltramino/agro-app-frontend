import { agroApi } from "@/api/agroApi";
import type { OtpPurpose } from "./create-send-otp.action";

export const verifyOtpAction = async (email: string, otp: string, purpose: OtpPurpose) => {
  return agroApi.post(`/otp/verify-otp`, {
    email,
    otp,
    purpose,
  });
};