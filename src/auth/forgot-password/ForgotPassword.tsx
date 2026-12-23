import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomLogo } from "@/components/custom/CustomLogo";
import { PasswordInput } from "@/components/custom/CustomPasswordInput";
import { useOtp } from "@/admin/hooks/useOtp";
import { useOtpVerify } from "@/admin/hooks/useOtpVerify";
import { resetPasswordWithOtpAction } from "@/auth/actions/resetPasswordWithOtp.action";

type RecoveryStep = "email" | "otp" | "password";

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState<RecoveryStep>("email");
  const [isResetting, setIsResetting] = useState(false);
  const { createAndSendOtp } = useOtp();
  const { mutateAsync: verifyOtp, isPending: isVerifying } = useOtpVerify();
  const isSending = createAndSendOtp.isPending;

  const handleSendOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      toast.error("Ingresa un email válido");
      return;
    }

    try {
      await createAndSendOtp.mutateAsync({ email: normalizedEmail, purpose: "password_reset" });
      setEmail(normalizedEmail);
      setStep("otp");
      toast.success("Si el email es válido, recibirás un código");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || error.response?.data?.message || "No se pudo solicitar el código");
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Ingresa el código de 6 dígitos");
      return;
    }

    try {
      await verifyOtp({ email, otp, purpose: "password_reset" });
      setStep("password");
    } catch {
      // El hook muestra el error recibido del servidor.
    }
  };

  const handleResetPassword = async () => {
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    setIsResetting(true);
    try {
      const message = await resetPasswordWithOtpAction(email, password);
      toast.success(message);
      navigate("/auth/login", { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.message || "No se pudo actualizar la contraseña");
    } finally {
      setIsResetting(false);
    }
  };

  const isBusy = isSending || isVerifying || isResetting;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border border-white/10 bg-[#171318] text-white">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <CustomLogo />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl text-white">
              {step === "password" ? "Crear contraseña nueva" : "Recuperar contraseña"}
            </CardTitle>
            <CardDescription className="text-white/70">
              {step === "email" && "Ingresa el email asociado a tu cuenta para recibir un código."}
              {step === "otp" && `Ingresa el código enviado a ${email}.`}
              {step === "password" && "Verificamos el código. Ahora define tu nueva contraseña."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === "email" && (
            <div className="space-y-2">
              <Label htmlFor="recovery-email">Email</Label>
              <Input
                id="recovery-email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                value={email}
                disabled={isBusy}
                onChange={(event) => setEmail(event.target.value)}
                className="border-gray-300 bg-white text-black placeholder:text-gray-400"
              />
            </div>
          )}

          {step === "otp" && (
            <div className="space-y-2">
              <Label htmlFor="recovery-otp">Código OTP</Label>
              <Input
                id="recovery-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="Código de 6 dígitos"
                value={otp}
                disabled={isBusy}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                className="border-gray-600 bg-[#1f1b2e] text-white placeholder:text-gray-400 focus-visible:ring-white focus:border-[#d92727]"
              />
            </div>
          )}

          {step === "password" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recovery-password">Nueva contraseña</Label>
                <PasswordInput
                  id="recovery-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="border-gray-600 bg-[#1f1b2e] text-white placeholder:text-gray-400 focus:ring-white focus:border-[#d92727]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recovery-confirm-password">Confirmar contraseña</Label>
                <PasswordInput
                  id="recovery-confirm-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="border-gray-600 bg-[#1f1b2e] text-white placeholder:text-gray-400 focus:ring-white focus:border-[#d92727]"
                />
              </div>
            </div>
          )}

          {step === "email" && (
            <Button type="button" onClick={handleSendOtp} disabled={isBusy} className="w-full bg-[#d92727] text-white">
              {isSending ? "Enviando…" : "Enviar código OTP"}
            </Button>
          )}
          {step === "otp" && (
            <div className="space-y-3">
              <Button type="button" onClick={handleVerifyOtp} disabled={isBusy} className="w-full bg-[#d92727] text-white">
                {isVerifying ? "Verificando…" : "Verificar código"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("email")}
                disabled={isBusy}
                className="w-full border-white/30 bg-white text-black hover:bg-gray-100 hover:text-black"
              >
                Cambiar email
              </Button>
            </div>
          )}
          {step === "password" && (
            <Button type="button" onClick={handleResetPassword} disabled={isResetting} className="w-full bg-[#d92727] text-white">
              {isResetting ? "Actualizando…" : "Actualizar contraseña"}
            </Button>
          )}

          <div className="text-center text-sm">
            <Link
              to="/auth/login"
              className="text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a5a]"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
