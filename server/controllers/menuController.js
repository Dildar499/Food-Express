import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import Category from '../models/Category.js'
import MenuItem from '../models/MenuItem.js'
import { sendSuccess } from '../utils/response.js'

const getImagePath = (req) => {
  if (req.file) return `/uploads/${req.file.filename}`
  if (req.body.image) return req.body.image
  return ''
}

export const getMenuItems = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    sort = 'featured',
    page = 1,
    limit = 50,
    available,
  } = req.query

  const filter = {}

  // Public users only see available items by default
  const isOwner = req.user && (req.user.role === 'owner' || req.user.role === 'admin')
  if (!isOwner) {
    filter.isAvailable = true
  } else if (available === 'true') {
    filter.isAvailable = true
  } else if (available === 'false') {
    filter.isAvailable = false
  }

  if (search) {
    const q = String(search).trim()
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ]
  }

  if (category) {
    // Accept category id or name/slug
    const cat = await Category.findOne({
      $or: [{ _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }, { slug: category.toLowerCase() }, { name: { $regex: `^${category}$`, $options: 'i' } }],
    }).catch(() => null)
    if (cat) {
      filter.category = cat._id
    } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
      filter.category = category
    } else {
      // No matching category => no results
      filter.category = null
    }
  }

  let sortOption = { createdAt: -1 }
  if (sort === 'price-low') sortOption = { price: 1 }
  if (sort === 'price-high') sortOption = { price: -1 }
  if (sort === 'rating') sortOption = { rating: -1 }
  if (sort === 'name') sortOption = { name: 1 }
  if (sort === 'featured') sortOption = { isPopular: -1, createdAt: -1 }

  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
  const skip = (pageNum - 1) * limitNum

  const [items, total] = await Promise.all([
    MenuItem.find(filter).populate('category', 'name slug icon').sort(sortOption).skip(skip).limit(limitNum),
    MenuItem.countDocuments(filter),
  ])

  sendSuccess(res, {
    message: 'Menu items fetched',
    data: items,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  })
})

export const getMenuItemById = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id).populate('category', 'name slug icon')
  if (!item) throw new ApiError(404, 'Menu item not found')
  sendSuccess(res, { message: 'Menu item fetched', data: item })
})

export const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, price, category, rating, reviewsCount, isAvailable, isPopular } = req.body

  const categoryDoc = await Category.findById(category)
  if (!categoryDoc) throw new ApiError(400, 'Invalid category')

  const item = await MenuItem.create({
    name,
    description,
    price,
    category,
    image: getImagePath(req),
    rating: rating !== undefined ? rating : 4.5,
    reviewsCount: reviewsCount !== undefined ? reviewsCount : 0,
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    isPopular: isPopular !== undefined ? isPopular : false,
  })

  const populated = await item.populate('category', 'name slug icon')
  sendSuccess(res, { statusCode: 201, message: 'Menu item created', data: populated })
})

export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id)
  if (!item) throw new ApiError(404, 'Menu item not found')

  const { name, description, price, category, rating, reviewsCount, isAvailable, isPopular } = req.body

  if (category !== undefined) {
    const categoryDoc = await Category.findById(category)
    if (!categoryDoc) throw new ApiError(400, 'Invalid category')
    item.category = category
  }

  if (name !== undefined) item.name = name
  if (description !== undefined) item.description = description
  if (price !== undefined) item.price = price
  if (rating !== undefined) item.rating = rating
  if (reviewsCount !== undefined) item.reviewsCount = reviewsCount
  if (isAvailable !== undefined) item.isAvailable = isAvailable
  if (isPopular !== undefined) item.isPopular = isPopular

  const nextImage = getImagePath(req)
  if (nextImage) item.image = nextImage

  await item.save()
  const populated = await item.populate('category', 'name slug icon')
  sendSuccess(res, { message: 'Menu item updated', data: populated })
})

export const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id)
  if (!item) throw new ApiError(404, 'Menu item not found')
  await item.deleteOne()
  sendSuccess(res, { message: 'Menu item deleted', data: null })
})
