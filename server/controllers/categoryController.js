import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import Category from '../models/Category.js'
import MenuItem from '../models/MenuItem.js'
import { sendSuccess } from '../utils/response.js'

export const getCategories = asyncHandler(async (req, res) => {
  const filter = {}
  if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
    filter.isActive = true
  }
  const categories = await Category.find(filter).sort({ name: 1 })
  sendSuccess(res, { message: 'Categories fetched', data: categories })
})

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, image, isActive } = req.body
  const exists = await Category.findOne({ name: { $regex: `^${name}$`, $options: 'i' } })
  if (exists) throw new ApiError(409, 'Category already exists')

  const category = await Category.create({ name, description, icon, image, isActive })
  sendSuccess(res, { statusCode: 201, message: 'Category created', data: category })
})

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
  if (!category) throw new ApiError(404, 'Category not found')

  const { name, description, icon, image, isActive } = req.body
  if (name !== undefined) category.name = name
  if (description !== undefined) category.description = description
  if (icon !== undefined) category.icon = icon
  if (image !== undefined) category.image = image
  if (isActive !== undefined) category.isActive = isActive
  // refresh slug when name changes
  if (name !== undefined) {
    category.slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }

  await category.save()
  sendSuccess(res, { message: 'Category updated', data: category })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
  if (!category) throw new ApiError(404, 'Category not found')

  const linkedItems = await MenuItem.countDocuments({ category: category._id })
  if (linkedItems > 0) {
    throw new ApiError(400, 'Cannot delete category that has menu items. Reassign or delete those items first.')
  }

  await category.deleteOne()
  sendSuccess(res, { message: 'Category deleted', data: null })
})
