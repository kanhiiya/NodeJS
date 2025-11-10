export const formatValidationError = (error: any) => {
  return error.issues?.map((issue: any) => ({
    field: issue.path.join('.'),
    message: issue.message,
  })) || [];
};
