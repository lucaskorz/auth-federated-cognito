import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { env } from '../config/env';
import { response } from '../utils/response';

const schema = z.object({
  code: z.string().min(1),
  redirect_uri: z.string().min(1),
});

export async function handler(event: APIGatewayProxyEventV2) {
  const { success, data, error } = schema.safeParse(event.queryStringParameters);

  if (!success) {
    return response(400, { errors: error.issues });
  }

  const { code, redirect_uri } = data;

  const authorizationToken = Buffer.from(
    `${env.COGNITO_CLIENT_ID}:${env.COGNITO_CLIENT_SECRET}`
  ).toString('base64');

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    redirect_uri,
    code,
  });

  const resp = await fetch(`${env.COGNITO_POOL_DOMAIN}/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${authorizationToken}`,
    },
    body: body.toString(),
  });

  if (!resp.ok) {
    return response(401, { error: 'Error while exchanging code.' });
  }

  const { access_token, refresh_token } = await resp.json();

  return response(200, {
    accessToken: access_token,
    refreshToken: refresh_token,
  });
}