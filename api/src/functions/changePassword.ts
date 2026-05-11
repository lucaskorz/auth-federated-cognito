import {
  AdminSetUserPasswordCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';
import { response } from '../utils/response';
import { env } from '../config/env';
import z from 'zod';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

const schema = z.object({
  email: z.email().min(1),
  newPassword: z.string().min(1),
})

export async function handler(event: APIGatewayProxyEventV2) {
  const parsedBody = JSON.parse(event.body ?? '{}');
  const { success, data, error } = schema.safeParse(parsedBody);

  if (!success) {
    return response(400, { errors: error.issues });
  }

  const { email, newPassword } = data;

  const command = new AdminSetUserPasswordCommand({
    UserPoolId: env.COGNITO_USER_POOL_ID,
    Username: email,
    Password: newPassword,
    Permanent: true,
  })

  await cognitoClient.send(command);

  return response(200);
}