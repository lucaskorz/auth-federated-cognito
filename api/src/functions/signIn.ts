import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { InitiateAuthCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';
import { env } from '../config/env';
import { response } from '../utils/response';
import { getSecretHash } from '../utils/getSecretHash';
import { getErrorMessage } from '../utils/getErrorMessage';

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export async function handler(event: APIGatewayProxyEventV2) {
  try {
    const parsedBody = JSON.parse(event.body ?? '{}');
    const { success, data, error } = schema.safeParse(parsedBody);

    if (!success) {
      return response(400, { errors: error.issues });
    }

    const { email, password } = data;

    const initiateAuthCommand = new InitiateAuthCommand({
      ClientId: env.COGNITO_CLIENT_ID,
      AuthFlow: 'USER_PASSWORD_AUTH',
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
        SECRET_HASH: getSecretHash(email),
      },
    });

    const { AuthenticationResult } = await cognitoClient.send(initiateAuthCommand);

    if (!AuthenticationResult) {
      return response(401, { error: 'Invalid credentials.' });
    }

    return response(200, {
      accessToken: AuthenticationResult.AccessToken,
      refreshToken: AuthenticationResult.RefreshToken,
    });
  } catch (error) {
    const defaultError = getErrorMessage(error);
    return response(defaultError.statusCode, { error: defaultError.error });
  }
}