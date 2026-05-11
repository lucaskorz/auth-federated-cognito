import { LoginForm } from "@/components/login-form";
import { getOAuthCallbackUrl } from "@/lib/utils";

export function SignIn() {
  function handleGoogleSignIn() {
    const authorizationUrl = import.meta.env.VITE_OAUTH_AUTHORIZATION_URL!;
    const clientId = import.meta.env.VITE_OAUTH_CLIENT_ID!;

    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: getOAuthCallbackUrl(),
      identity_provider: "Google",
    });

    window.location.href = `${authorizationUrl}?${params}`;
  }

  return (
    <div className="w-full flex items-center justify-center h-screen">
      <LoginForm className="w-1/4" onGoogleSignIn={handleGoogleSignIn} />
    </div>
  );
}
