import { ListUsersCommand, type UserType } from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';

interface IGetUserByEmailParams {
  userPoolId: string;
  email: string;
}

export async function getUserByEmail({ email, userPoolId }: IGetUserByEmailParams) {
  let paginationToken: string | undefined;
  let user: UserType | undefined;

  do {
    const listCommand = new ListUsersCommand({
      UserPoolId: userPoolId,
      AttributesToGet: ['sub'],
      Filter: `email = "${email}"`,
      Limit: 1,
      PaginationToken: paginationToken,
    });

    const {
      PaginationToken: nextPaginationToken,
      Users = [],
    } = await cognitoClient.send(listCommand);

    [user] = Users;
    paginationToken = nextPaginationToken;

    if (user) {
      break;
    }
  } while (paginationToken);

  return user as UserType | undefined;
}