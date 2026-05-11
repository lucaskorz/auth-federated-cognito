import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { SignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';
import { env } from '../config/env';
import { getSecretHash } from '../utils/getSecretHash';
import { response } from '../utils/response';
import { getErrorMessage } from '../utils/getErrorMessage';

const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional(),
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

    const { email, firstName, password, lastName } = data;

    const signUpCommand = new SignUpCommand({
      ClientId: env.COGNITO_CLIENT_ID,
      SecretHash: getSecretHash(email),
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: 'given_name', Value: firstName },
        { Name: 'family_name', Value: lastName },
      ],
    });

    const { UserSub } = await cognitoClient.send(signUpCommand);

    return response(201, { id: UserSub });
  } catch (err) {
    const defaultError = getErrorMessage(err);
    return response(defaultError.statusCode, { error: defaultError.error });
  }
}