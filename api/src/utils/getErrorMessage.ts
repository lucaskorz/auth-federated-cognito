interface IReturnError {
  error: string;
  statusCode: number;
}

export function getErrorMessage(error: unknown): IReturnError {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    if (typeof error.message === 'string') {
      return {
        error: error.message,
        statusCode: 400,
      }
    }
  }

  return {
    error: 'Internal Server Error',
    statusCode: 500,
  }
}