import { getOAuthCallbackUrl } from "@/lib/utils";
import { httpClient } from "./httpClient";

interface IExchangeResponse {
  accessToken: string
  refreshToken: string
}

export async function exchangeCode(code: string) {
  const { data } = await httpClient.post<IExchangeResponse>('/auth/exchange', null, {
    params: {
      code,
      redirect_uri: getOAuthCallbackUrl()
    }
  });

  return data;
}