import { exchangeCode } from "@/services/exchangeCode";
import { Loader2Icon } from "lucide-react";
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");

  const isRunning = useRef(false);

  useEffect(() => {
    if (!code) {
      navigate("/auth/sign-in", { replace: true });
      return;
    }

    if (isRunning.current) {
      return;
    }

    async function run() {
      isRunning.current = true;

      try {
        const { accessToken, refreshToken } = await exchangeCode(code!);

        localStorage.setItem("@cog:access", accessToken);
        localStorage.setItem("@cog:refresh", refreshToken);

        navigate("/");
      } catch {
        toast.error("Erro ao fazer o login com o Google.");
        navigate("auth/sign-in");
      }
    }

    run();
  }, [code]);

  return (
    <div className="min-h-screen w-full grid place-items-center">
      <Loader2Icon className="animate-spin" />
    </div>
  );
}
