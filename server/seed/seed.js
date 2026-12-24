import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import User from '../models/User.js'
import Category from '../models/Category.js'
import MenuItem from '../models/MenuItem.js'
import Order from '../models/Order.js'

dotenv.config()

const categoriesSeed = [
  { name: 'Burgers', icon: 'bi-hamburger', description: 'Juicy, stacked, and grilled to perfection.' },
  { name: 'Pizza', icon: 'bi-disc', description: 'Hand-tossed pizzas with fresh toppings.' },
  { name: 'Chicken', icon: 'bi-fire', description: 'Crispy, spicy, and finger-licking good.' },
  { name: 'Desserts', icon: 'bi-cake2', description: 'Sweet treats to finish your meal.' },
  { name: 'Drinks', icon: 'bi-cup-straw', description: 'Refreshing drinks and cool beverages.' },
]

const menuSeed = [
  {
    name: 'Classic Beef Burger',
    category: 'Burgers',
    price: 12.99,
    rating: 4.8,
    reviewsCount: 124,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80&auto=format&fit=crop',
    description: 'Grilled beef patty with cheddar, lettuce, tomato, and our signature sauce.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'Double Cheese Burger',
    category: 'Burgers',
    price: 14.99,
    rating: 4.7,
    reviewsCount: 98,
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&q=80&auto=format&fit=crop',
    description: 'Two juicy patties, double cheddar, pickles, and caramelized onions.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'Crispy Chicken Burger',
    category: 'Burgers',
    price: 11.99,
    rating: 4.6,
    reviewsCount: 86,
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&q=80&auto=format&fit=crop',
    description: 'Golden fried chicken, fresh slaw, and spicy mayo on a toasted bun.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Margherita Pizza',
    category: 'Pizza',
    price: 13.49,
    rating: 4.7,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=800&q=80&auto=format&fit=crop',
    description: 'Classic tomato sauce, fresh mozzarella, basil, and extra virgin olive oil.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'Pepperoni Pizza',
    category: 'Pizza',
    price: 15.49,
    rating: 4.9,
    reviewsCount: 210,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80&auto=format&fit=crop',
    description: 'Loaded with pepperoni, mozzarella, and rich tomato sauce on a crisp crust.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'BBQ Chicken Pizza',
    category: 'Pizza',
    price: 16.49,
    rating: 4.6,
    reviewsCount: 77,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80&auto=format&fit=crop',
    description: 'Smoky BBQ sauce, grilled chicken, red onions, and melted cheese.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Hot Wings (8 pcs)',
    category: 'Chicken',
    price: 10.99,
    rating: 4.5,
    reviewsCount: 65,
    image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=800&q=80&auto=format&fit=crop',
    description: 'Crispy wings tossed in our spicy house sauce, served with dip.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'Chicken Tenders',
    category: 'Chicken',
    price: 9.99,
    rating: 4.4,
    reviewsCount: 54,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80&auto=format&fit=crop',
    description: 'Tender chicken strips, golden fried and served with honey mustard.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Grilled Chicken Wrap',
    category: 'Chicken',
    price: 11.49,
    rating: 4.6,
    reviewsCount: 71,
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80&auto=format&fit=crop',
    description: 'Grilled chicken, fresh veggies, and garlic sauce wrapped in a soft tortilla.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Chocolate Lava Cake',
    category: 'Desserts',
    price: 7.99,
    rating: 4.9,
    reviewsCount: 156,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80&auto=format&fit=crop',
    description: 'Warm chocolate cake with a gooey molten center and vanilla drizzle.',
    isPopular: true,
    isAvailable: true,
  },
  {
    name: 'Strawberry Cheesecake',
    category: 'Desserts',
    price: 8.49,
    rating: 4.8,
    reviewsCount: 112,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&q=80&auto=format&fit=crop',
    description: 'Creamy cheesecake topped with fresh strawberry sauce.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Fresh Lemonade',
    category: 'Drinks',
    price: 4.49,
    rating: 4.7,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=800&q=80&auto=format&fit=crop',
    description: 'Freshly squeezed lemons with a hint of mint, served chilled.',
    isPopular: false,
    isAvailable: true,
  },
  {
    name: 'Iced Caramel Coffee',
    category: 'Drinks',
    price: 5.49,
    rating: 4.6,
    reviewsCount: 63,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80&auto=format&fit=crop',
    description: 'Smooth iced coffee blended with caramel and creamy milk.',
    isPopular: false,
    isAvailable: true,
  },
]

const seed = async () => {
  try {
    await connectDB()

    console.log('Seeding FoodExpress database...')

    // Upsert owner
    const ownerEmail = (process.env.OWNER_EMAIL || 'webtech754@gmail.com').toLowerCase()
    const ownerPassword = process.env.OWNER_PASSWORD || 'Dildar@123'
    const ownerName = process.env.OWNER_NAME || 'Alex Morgan'
    const ownerPhone = process.env.OWNER_PHONE || '+923266504035'

    let owner = await User.findOne({ email: ownerEmail }).select('+password')
    if (owner) {
      owner.name = ownerName
      owner.phone = ownerPhone
      owner.role = 'owner'
      owner.password = ownerPassword // will be hashed by pre-save
      await owner.save()
      console.log(`Updated owner: ${ownerEmail}`)
    } else {
      owner = await User.create({
        name: ownerName,
        email: ownerEmail,
        phone: ownerPhone,
        password: ownerPassword,
        role: 'owner',
      })
      console.log(`Created owner: ${ownerEmail}`)
    }

    // Upsert categories
    const categoryDocs = {}
    for (const cat of categoriesSeed) {
      const slug = cat.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      const doc = await Category.findOneAndUpdate(
        { slug },
        { ...cat, slug, isActive: true },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true },
      )
      categoryDocs[cat.name] = doc
    }
    console.log(`Seeded ${Object.keys(categoryDocs).length} categories`)

    // Upsert menu items (match by name)
    let createdCount = 0
    let updatedCount = 0
    for (const item of menuSeed) {
      const categoryDoc = categoryDocs[item.category]
      if (!categoryDoc) continue
      const payload = {
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        category: categoryDoc._id,
        rating: item.rating,
        reviewsCount: item.reviewsCount,
        isAvailable: item.isAvailable,
        isPopular: item.isPopular,
      }
      const existing = await MenuItem.findOne({ name: item.name })
      if (existing) {
        Object.assign(existing, payload)
        await existing.save()
        updatedCount += 1
      } else {
        await MenuItem.create(payload)
        createdCount += 1
      }
    }
    console.log(`Menu items: ${createdCount} created, ${updatedCount} updated`)

    // Optional: seed a couple of demo orders if none exist (keeps dashboard lively)
    const orderCount = await Order.countDocuments()
    if (orderCount === 0) {
      const burger = await MenuItem.findOne({ name: 'Classic Beef Burger' })
      const pizza = await MenuItem.findOne({ name: 'Pepperoni Pizza' })
      const lemonade = await MenuItem.findOne({ name: 'Fresh Lemonade' })
      const lava = await MenuItem.findOne({ name: 'Chocolate Lava Cake' })
      const wings = await MenuItem.findOne({ name: 'Hot Wings (8 pcs)' })

      const demoOrders = [
        {
          orderNumber: 'FE-1001',
          customer: { name: 'Sarah Johnson', email: 'sarah.johnson@example.com', phone: '+1 (555) 210-3344', address: '24 Green Street, New York, NY 10001' },
          items: [
            { menuItem: burger._id, name: burger.name, price: burger.price, quantity: 2, image: burger.image },
            { menuItem: lemonade._id, name: lemonade.name, price: lemonade.price, quantity: 2, image: lemonade.image },
          ],
          paymentMethod: 'Card',
          status: 'Delivered',
          note: 'Please leave at the door.',
        },
        {
          orderNumber: 'FE-1002',
          customer: { name: 'Michael Chen', email: 'michael.chen@example.com', phone: '+1 (555) 882-1190', address: '88 Lakeview Ave, Brooklyn, NY 11201' },
          items: [
            { menuItem: pizza._id, name: pizza.name, price: pizza.price, quantity: 1, image: pizza.image },
            { menuItem: wings._id, name: wings.name, price: wings.price, quantity: 1, image: wings.image },
          ],
          paymentMethod: 'Cash on Delivery',
          status: 'On the way',
          note: '',
        },
        {
          orderNumber: 'FE-1003',
          customer: { name: 'Amina Khan', email: 'amina.khan@example.com', phone: '+1 (555) 441-7782', address: '12 Park Road, Jersey City, NJ 07302' },
          items: [
            { menuItem: lava._id, name: lava.name, price: lava.price, quantity: 2, image: lava.image },
          ],
          paymentMethod: 'Card',
          status: 'Pending',
          note: 'Extra chocolate sauce, please.',
        },
      ].map((o) => {
        const subtotal = Math.round(o.items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100
        const deliveryFee = 3.99
        const tax = Math.round(subtotal * 0.08 * 100) / 100
        const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100
        return { ...o, subtotal, deliveryFee, tax, total }
      })

      await Order.insertMany(demoOrders)
      console.log(`Seeded ${demoOrders.length} demo orders`)
    } else {
      console.log(`Orders already exist (${orderCount}), skipping demo orders`)
    }

    console.log('\nSeed complete.')
    console.log('-----------------------------------')
    console.log('Owner login credentials:')
    console.log(`Email:    ${ownerEmail}`)
    console.log(`Password: ${ownerPassword}`)
    console.log('-----------------------------------')

    await mongoose.connection.close()
    process.exit(0)
  } catch (error) {
    console.error('Seed failed:', error)
    await mongoose.connection.close().catch(() => {})
    process.exit(1)
  }
}

seed()
