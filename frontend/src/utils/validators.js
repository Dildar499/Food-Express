export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

export function isPhone(value) {
  return /^[0-9+()\-\s]{7,20}$/.test(String(value || '').trim())
}

export function required(value) {
  return String(value ?? '').trim().length > 0
}

export function minLength(value, min) {
  return String(value ?? '').trim().length >= min
}

export function validateCheckout(values) {
  const errors = {}
  if (!required(values.fullName)) errors.fullName = 'Full name is required.'
  if (!required(values.email)) errors.email = 'Email is required.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!required(values.phone)) errors.phone = 'Phone number is required.'
  else if (!isPhone(values.phone)) errors.phone = 'Enter a valid phone number.'
  if (!required(values.address)) errors.address = 'Delivery address is required.'
  else if (!minLength(values.address, 10)) errors.address = 'Please enter a complete address.'
  if (!required(values.city)) errors.city = 'City is required.'
  if (!required(values.paymentMethod)) errors.paymentMethod = 'Select a payment method.'
  return errors
}

export function validateContact(values) {
  const errors = {}
  if (!required(values.name)) errors.name = 'Name is required.'
  if (!required(values.email)) errors.email = 'Email is required.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!required(values.subject)) errors.subject = 'Subject is required.'
  if (!required(values.message)) errors.message = 'Message is required.'
  else if (!minLength(values.message, 10)) errors.message = 'Message should be at least 10 characters.'
  return errors
}

export function validateLogin(values) {
  const errors = {}
  if (!required(values.email)) errors.email = 'Email is required.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!required(values.password)) errors.password = 'Password is required.'
  return errors
}

export function validateMenuItem(values) {
  const errors = {}
  if (!required(values.name)) errors.name = 'Item name is required.'
  if (!required(values.category)) errors.category = 'Category is required.'
  if (!required(values.price)) errors.price = 'Price is required.'
  else if (Number.isNaN(Number(values.price)) || Number(values.price) <= 0) errors.price = 'Price must be greater than 0.'
  if (!required(values.description)) errors.description = 'Description is required.'
  if (!required(values.image)) errors.image = 'Image URL is required.'
  return errors
}

export function validateCategory(values) {
  const errors = {}
  if (!required(values.name)) errors.name = 'Category name is required.'
  if (!required(values.description)) errors.description = 'Description is required.'
  return errors
}

export function validateSettings(values) {
  const errors = {}
  if (!required(values.restaurantName)) errors.restaurantName = 'Restaurant name is required.'
  if (!required(values.email)) errors.email = 'Email is required.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!required(values.phone)) errors.phone = 'Phone is required.'
  if (!required(values.address)) errors.address = 'Address is required.'
  if (!required(values.ownerName)) errors.ownerName = 'Owner name is required.'
  return errors
}
