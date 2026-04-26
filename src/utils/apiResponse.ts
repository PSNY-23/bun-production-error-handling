export const apiResponse = <T>(data: T, message = "success") => {
  return {
    success: true,
    message,
    data,
  };
};

export const apiError = (
  code: string,
  message: string,
  details?: unknown,
  path?: string,
) => {
  return {
    success: false,
    error: {
      code,
      message,
      details,
      path,
    },
  };
};


// {
//   "success": true,
//   "message": "success",
//   "data": {}
// }

// {
//   "success": false,
//   "error": {
//     "code": "NOT_FOUND",
//     "message": "User not found"
//   }
// }