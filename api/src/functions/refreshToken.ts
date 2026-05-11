import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { InitiateAuthCommand } from '@aws-sdk/client-cognito-identity-provider';

import { response } from "../utils/response";
import { getErrorMessage } from '../utils/getErrorMessage';
import { bodyParser } from '../utils/bodyParser';
import { cognitoClient } from '../clients/cognitoClient';
import { getSecretHash } from '../utils/getSecretHash';

export async function handler(event: APIGatewayProxyEventV2) {
  try {
    const { refreshToken, username } = bodyParser(event.body);

    const command = new InitiateAuthCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      AuthFlow: 'REFRESH_TOKEN_AUTH',
      AuthParameters: {
        USERNAME: username,
        REFRESH_TOKEN: refreshToken,
        SECRET_HASH: getSecretHash(username),
      },
    });

    const { AuthenticationResult } = await cognitoClient.send(command);

    if (!AuthenticationResult) {
      return response(401, { error: 'Invalid credentiais.' });
    }

    return response(200, { accessToken: AuthenticationResult.AccessToken });
  } catch (error) {
    const defaultError = getErrorMessage(error);
    return response(defaultError.statusCode, { error: defaultError.error });
  }
}