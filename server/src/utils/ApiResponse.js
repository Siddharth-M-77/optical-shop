/**
 * Consistent JSON response helper: { success, message, data }
 */
export default class ApiResponse {
  static send(res, statusCode, message, data = null) {
    return res.status(statusCode).json({ success: statusCode < 400, message, data });
  }

  static ok(res, data = null, message = 'OK') {
    return ApiResponse.send(res, 200, message, data);
  }

  static created(res, data = null, message = 'Created successfully') {
    return ApiResponse.send(res, 201, message, data);
  }
}
