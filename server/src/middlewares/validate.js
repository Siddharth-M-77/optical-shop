/**
 * Validates and coerces req.body / req.query / req.params with Zod schemas.
 * Unknown body keys are stripped, so clients can never set protected fields.
 *
 * Usage: router.post('/', validate({ body: createProductSchema }), handler)
 */
export const validate =
  ({ body, query, params } = {}) =>
  async (req, _res, next) => {
    try {
      if (params) req.params = await params.parseAsync(req.params);
      if (query) req.validatedQuery = await query.parseAsync(req.query);
      if (body) req.body = await body.parseAsync(req.body ?? {});
      next();
    } catch (err) {
      next(err);
    }
  };

export default validate;
