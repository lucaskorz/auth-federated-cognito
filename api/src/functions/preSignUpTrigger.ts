import type { PreSignUpTriggerEvent } from 'aws-lambda';
import { getUserByEmail } from '../cognito/getUserByEmail';
import { createUser } from '../cognito/createUser';
import { linkProvider } from '../cognito/linkProvider';

export async function handler(event: PreSignUpTriggerEvent) {
  event.response.autoConfirmUser = true;
  event.response.autoVerifyEmail = true;

  if (event.triggerSource !== 'PreSignUp_ExternalProvider') {
    return event;
  }

  const { userPoolId, userName } = event;
  const { email, given_name, family_name } = event.request.userAttributes;

  if (!email || !given_name || !family_name) {
    return event;
  }

  let user = await getUserByEmail({ email, userPoolId });

  if (!user) {
    user = await createUser({
      email,
      firstName: given_name,
      lastName: family_name,
      userPoolId,
    });
  }

  const nativeUserId = user.Attributes?.find(({ Name }) => Name === 'sub')?.Value;

  if (!nativeUserId) {
    throw new Error('Cannot link External Provider to the native account.');
  }

  const [providerName, providerUserId] = userName.split('_');

  if (!providerName || !providerUserId) {
    return event;
  }

  await linkProvider({
    userPoolId,
    nativeUserId,
    providerName,
    providerUserId
  });

  return event;
}