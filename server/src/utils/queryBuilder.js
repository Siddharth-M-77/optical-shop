import { escapeRegex } from './helpers.js';

const SORT_FIELD = /^-?[a-zA-Z_][a-zA-Z0-9_.]*$/;

/** Parses "price,-createdAt" into a Mongo sort object. Invalid tokens are ignored. */
export const parseSort = (sortParam, defaultSort = '-createdAt', allowedFields = null) => {
  const tokens = String(sortParam || defaultSort)
    .split(',')
    .map((t) => t.trim())
    .filter((t) => SORT_FIELD.test(t));

  const sort = {};
  for (const token of tokens) {
    const field = token.replace(/^-/, '');
    if (allowedFields && !allowedFields.includes(field)) continue;
    sort[field] = token.startsWith('-') ? -1 : 1;
  }
  if (!Object.keys(sort).length) return parseSort(defaultSort, '-createdAt');
  // Stable pagination: always tie-break on _id
  if (!sort._id) sort._id = sort[Object.keys(sort)[0]];
  return sort;
};

/**
 * Builds filter, sort and pagination from req.query for list endpoints.
 *
 * Supported query params:
 *  - page, limit
 *  - search            (case-insensitive regex across `searchFields`)
 *  - sort              ("field" asc, "-field" desc, comma separated)
 *  - <filterField>     (exact match; comma-separated values become $in)
 *  - <booleanFilter>   ("true" / "false")
 *  - from, to          (createdAt range, YYYY-MM-DD)
 *
 * `baseFilter` is applied LAST so callers can enforce constraints
 * (e.g. public endpoints always force isActive=true).
 */
export const buildListQuery = (
  query = {},
  {
    searchFields = [],
    filterFields = [],
    booleanFilters = [],
    defaultSort = '-createdAt',
    sortFields = null,
    baseFilter = {},
    defaultLimit = 12,
    maxLimit = 100,
    dateField = 'createdAt',
  } = {}
) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  const filter = {};

  const search = typeof query.search === 'string' ? query.search.trim() : '';
  if (search && searchFields.length) {
    const rx = new RegExp(escapeRegex(search.slice(0, 100)), 'i');
    filter.$or = searchFields.map((field) => ({ [field]: rx }));
  }

  for (const field of filterFields) {
    const raw = query[field];
    if (raw === undefined || raw === null || raw === '') continue;
    const values = String(raw)
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    if (!values.length) continue;
    filter[field] = values.length > 1 ? { $in: values } : values[0];
  }

  for (const field of booleanFilters) {
    if (query[field] === 'true') filter[field] = true;
    else if (query[field] === 'false') filter[field] = false;
  }

  const range = {};
  if (query.from && /^\d{4}-\d{2}-\d{2}$/.test(query.from)) range.$gte = new Date(`${query.from}T00:00:00.000Z`);
  if (query.to && /^\d{4}-\d{2}-\d{2}$/.test(query.to)) range.$lte = new Date(`${query.to}T23:59:59.999Z`);
  if (Object.keys(range).length) filter[dateField] = range;

  Object.assign(filter, baseFilter);

  return {
    filter,
    sort: parseSort(query.sort, defaultSort, sortFields),
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

/** Builds the pagination block returned with list responses. */
export const buildPagination = ({ page, limit, total }) => {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
};
