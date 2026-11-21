import { Testimonial } from '../models/index.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Testimonial, {
  resource: 'testimonials',
  searchFields: ['customerName', 'review', 'location'],
  filterFields: ['rating'],
  defaultSort: 'order,-createdAt',
  slugField: '_id',
});

export const { list, publicList, getById, create, update, toggle, remove, bulkRemove } = crud;
