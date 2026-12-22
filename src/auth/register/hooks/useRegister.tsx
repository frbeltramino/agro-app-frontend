import emailjs from '@emailjs/browser';

interface RegisterProps {
  email: string;
  passcode: string;
  name: string;
  roles?: string[];
  status?: boolean;
}

export const useRegister = () => {

  const sendEmail = async ({ email, passcode, name }: RegisterProps) => {

    const translationsOTP = {
      es: {
        otpTitle: "Código de verificación",
        noReply: "Este es un mensaje automático. Por favor, no respondas a este correo.",
        hello: "¡Hola",
        titleOTP: "Tu nuevo código de verificación",
        thankYou: "Gracias por usar nuestra aplicación."
      }
    };

    const { otpTitle, noReply, hello, titleOTP, thankYou } = translationsOTP.es;

    try {
      await emailjs.send(
        import.meta.env.VITE_SERVICE_ID,
        import.meta.env.VITE_TEMPLATE_ID,
        {
          OTP: passcode,
          email,
          nombreCliente: name,
          otpTitle,
          noReply,
          hello,
          titleOTP,
          thankYou
        },
        { publicKey: import.meta.env.VITE_PUBLIC_KEY }
      );
    } catch (error) {
      console.error(error);
    }
  };

  return { sendEmail };
};