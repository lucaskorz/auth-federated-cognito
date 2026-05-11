import { AdminCreateUserCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';

interface ICreateUserParams {
  userPoolId: string;
  email: string;
  firstName: string;
  lastName: string;
}

export async function createUser({ userPoolId, email, firstName, lastName }: ICreateUserParams) {
  const createUserCommand = new AdminCreateUserCommand({
    UserPoolId: userPoolId,
    Username: email,
    MessageAction: 'SUPPRESS',
    UserAttributes: [
      { Name: 'given_name', Value: firstName },
      { Name: 'family_name', Value: lastName },
      { Name: 'email', Value: email },
      { Name: 'email_verified', Value: 'true' },
    ],
  });

  const { User } = await cognitoClient.send(createUserCommand);

  if (!User) {
    throw new Error('Failed while trying to create the native user.');
  }

  return User;
}