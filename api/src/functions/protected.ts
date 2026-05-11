import { response } from '../utils/response';

export async function handler() {
  return response(200, {
    message: 'Congratulations! You are viewing a protected resource!',
  });
}