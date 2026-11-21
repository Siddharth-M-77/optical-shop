import slugify from '../../utils/slugify.js';

/**
 * Mongoose plugin that auto-generates a unique slug from a source field.
 *
 * - If `slug` is empty it is generated from `source` (e.g. name/title).
 * - If `slug` is provided it is normalized with slugify.
 * - Uniqueness is guaranteed by appending -2, -3, ... when needed.
 *
 * Works with document.save() (all controllers update via save, never findOneAndUpdate).
 */
export default function slugPlugin(schema, { source = 'name', field = 'slug' } = {}) {
  if (!schema.path(field)) {
    schema.add({ [field]: { type: String, lowercase: true, trim: true } });
  }
  schema.index({ [field]: 1 }, { unique: true });

  schema.pre('validate', async function generateSlug() {
    const current = this.get(field);
    const sourceValue = this.get(source);

    if (!current && sourceValue) this.set(field, slugify(sourceValue));
    else if (current && this.isModified(field)) this.set(field, slugify(current));

    if (!this.isNew && !this.isModified(field)) return;

    const base = this.get(field) || slugify(sourceValue) || String(this._id);
    const Model = this.constructor;
    let candidate = base;
    let counter = 2;
    // eslint-disable-next-line no-await-in-loop
    while (await Model.exists({ [field]: candidate, _id: { $ne: this._id } })) {
      candidate = `${base}-${counter}`;
      counter += 1;
    }
    this.set(field, candidate);
  });
}
