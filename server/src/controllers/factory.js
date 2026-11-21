import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';
import { createAutoRedirect, onContentChange } from '../services/content.service.js';

/**
 * Generates standard CRUD handlers for a Mongoose model.
 *
 * @param {import('mongoose').Model} Model
 * @param {object} config
 * @param {string} config.resource          Cache/revalidation tag, e.g. "products"
 * @param {string[]} [config.searchFields]  Fields matched by ?search=
 * @param {string[]} [config.filterFields]  Exact-match filters from the query string
 * @param {string[]} [config.booleanFilters]
 * @param {string} [config.defaultSort]
 * @param {string|object} [config.populate] Populate spec for admin reads
 * @param {string|object} [config.publicPopulate]
 * @param {object|Function} [config.publicFilter] Constraint for public reads (object or () => object)
 * @param {string} [config.publicSelect]    Projection for public list
 * @param {string} [config.toggleField]     Boolean field flipped by PATCH /:id/toggle
 * @param {string} [config.slugField]       Field used for revalidation tags
 * @param {Function} [config.pathFor]       async (doc) => public URL; enables auto 301 on URL change
 * @param {Function} [config.beforeSave]    async (doc, req, { isNew }) => void
 * @param {Function} [config.afterSave]     async (doc, req, { isNew, oldSlug }) => void
 * @param {Function} [config.beforeDelete]  async (docs, req) => void
 */
export const createCrudController = (Model, config) => {
  const {
    resource,
    searchFields = ['name'],
    filterFields = [],
    booleanFilters = ['isActive'],
    defaultSort = '-createdAt',
    populate = null,
    publicPopulate = populate,
    publicFilter = { isActive: true },
    publicSelect = '',
    toggleField = 'isActive',
    slugField = 'slug',
    pathFor = null,
    beforeSave = null,
    afterSave = null,
    beforeDelete = null,
  } = config;

  const resolvePublicFilter = () => (typeof publicFilter === 'function' ? publicFilter() : publicFilter);
  const slugsOf = (docs) => docs.map((d) => d?.[slugField]).filter(Boolean);

  const runList = async (req, res, scope) => {
    const isPublic = scope === 'public';
    const { filter, sort, page, limit, skip } = buildListQuery(req.query, {
      searchFields,
      filterFields,
      booleanFilters: isPublic ? [] : booleanFilters,
      defaultSort,
      baseFilter: isPublic ? resolvePublicFilter() : {},
      defaultLimit: isPublic ? 12 : 20,
    });

    let query = Model.find(filter).sort(sort).skip(skip).limit(limit);
    if (isPublic && publicSelect) query = query.select(publicSelect);
    const pop = isPublic ? publicPopulate : populate;
    if (pop) query = query.populate(pop);

    const [items, total] = await Promise.all([query.lean(), Model.countDocuments(filter)]);
    return ApiResponse.ok(res, { items, pagination: buildPagination({ page, limit, total }) });
  };

  /** GET (admin) — list everything, with filters */
  const list = asyncHandler((req, res) => runList(req, res, 'admin'));

  /** GET (public) — list only published/active items */
  const publicList = asyncHandler((req, res) => runList(req, res, 'public'));

  /** GET (admin) /:id */
  const getById = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const doc = await query.lean();
    if (!doc) throw ApiError.notFound();
    return ApiResponse.ok(res, doc);
  });

  /** GET (public) /slug/:slug */
  const getBySlug = asyncHandler(async (req, res) => {
    let query = Model.findOne({ [slugField]: req.params.slug, ...resolvePublicFilter() });
    if (publicPopulate) query = query.populate(publicPopulate);
    const doc = await query.lean();
    if (!doc) throw ApiError.notFound();
    return ApiResponse.ok(res, doc);
  });

  /** POST (admin) */
  const create = asyncHandler(async (req, res) => {
    const doc = new Model(req.body);
    if (beforeSave) await beforeSave(doc, req, { isNew: true });
    await doc.save();
    if (afterSave) await afterSave(doc, req, { isNew: true, oldSlug: null });
    onContentChange(resource, slugsOf([doc]));
    return ApiResponse.created(res, doc);
  });

  /** PATCH (admin) /:id — uses save() so hooks (slug, price, readingTime) always run */
  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();

    const oldSlug = doc[slugField];
    const oldPath = pathFor ? await pathFor(doc) : null;

    doc.set(req.body);
    if (beforeSave) await beforeSave(doc, req, { isNew: false });
    await doc.save();

    if (pathFor) {
      const newPath = await pathFor(doc);
      if (oldPath && newPath && oldPath !== newPath) await createAutoRedirect(oldPath, newPath);
    }
    if (afterSave) await afterSave(doc, req, { isNew: false, oldSlug });
    onContentChange(resource, [...new Set([oldSlug, doc[slugField]])].filter(Boolean));
    return ApiResponse.ok(res, doc, 'Updated successfully');
  });

  /** PATCH (admin) /:id/toggle — flips isActive (or configured field) */
  const toggle = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();
    doc.set(toggleField, !doc.get(toggleField));
    await doc.save();
    onContentChange(resource, slugsOf([doc]));
    return ApiResponse.ok(res, doc, `${doc.get(toggleField) ? 'Enabled' : 'Disabled'} successfully`);
  });

  /** DELETE (admin) /:id */
  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();
    if (beforeDelete) await beforeDelete([doc], req);
    await doc.deleteOne();
    onContentChange(resource, slugsOf([doc]));
    return ApiResponse.ok(res, { id: doc._id }, 'Deleted successfully');
  });

  /** POST (admin) /bulk-delete { ids: [] } */
  const bulkRemove = asyncHandler(async (req, res) => {
    const docs = await Model.find({ _id: { $in: req.body.ids } });
    if (!docs.length) throw ApiError.notFound('No matching items found');
    if (beforeDelete) await beforeDelete(docs, req);
    const result = await Model.deleteMany({ _id: { $in: docs.map((d) => d._id) } });
    onContentChange(resource, slugsOf(docs));
    return ApiResponse.ok(res, { deletedCount: result.deletedCount }, `${result.deletedCount} item(s) deleted`);
  });

  return { list, publicList, getById, getBySlug, create, update, toggle, remove, bulkRemove };
};

export default createCrudController;
