import { AdminLinkProviderForUserCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognitoClient } from '../clients/cognitoClient';

interface ILinkProviderParams {
  userPoolId: string;
  nativeUserId: string;
  providerName: string;
  providerUserId: string;
}

export async function linkProvider({
  userPoolId,
  nativeUserId,
  providerName,
  providerUserId,
}: ILinkProviderParams) {
  const linkProviderCommand = new AdminLinkProviderForUserCommand({
    UserPoolId: userPoolId,
    DestinationUser: {
      ProviderName: 'Cognito',
      ProviderAttributeValue: nativeUserId,
    },
    SourceUser: {
      ProviderName: providerName,
      ProviderAttributeValue: providerUserId,
      ProviderAttributeName: 'Cognito_Subject',
    },
  });

  await cognitoClient.send(linkProviderCommand);
}