import { Router } from 'express';
import validate from '../middlewares/validate.js';
import { bulkIdsSchema, idParam } from '../validators/common.js';

/**
 * Builds a standard admin CRUD router from controller handlers:
 *
 *   GET    /              list (search, filter, sort, pagination)
 *   POST   /              create
 *   POST   /bulk-delete   delete many { ids: [] }
 *   GET    /:id           read one
 *   PATCH  /:id           update
 *   PATCH  /:id/toggle    flip active/featured flag
 *   DELETE /:id           delete
 *
 * `extend(router)` can register extra routes before the /:id routes.
 */
export const crudRouter = (ctrl, { createSchema, updateSchema, extend } = {}) => {
  const router = Router();
  router.get('/', ctrl.list);
  router.post('/', validate({ body: createSchema }), ctrl.create);
  router.post('/bulk-delete', validate({ body: bulkIdsSchema }), ctrl.bulkRemove);
  if (extend) extend(router);
  router.get('/:id', validate({ params: idParam }), ctrl.getById);
  router.patch('/:id', validate({ params: idParam, body: updateSchema }), ctrl.update);
  if (ctrl.toggle) router.patch('/:id/toggle', validate({ params: idParam }), ctrl.toggle);
  router.delete('/:id', validate({ params: idParam }), ctrl.remove);
  return router;
};

export default crudRouter;
