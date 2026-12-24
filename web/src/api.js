const API_BASE = import.meta.env.VITE_API_BASE || '/backend_2'

async function postForm(endpoint, fields = {}) {
  const form = new FormData()
  Object.entries(fields).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      form.append(k, v)
    }
  })
  const res = await fetch(`${API_BASE}/${endpoint}`, {
    method: 'POST',
    body: form
  })
  return res.json()
}

export function productImageUrl(filename) {
  if (!filename) return ''
  return `${API_BASE}/image/${encodeURIComponent(filename)}`
}

export async function loginUser(email, password) {
  return postForm('login.php', { email, password })
}

export async function signupUser({ full_name, email, phone_number, gender, password }) {
  const chatid = `user${Date.now()}`
  return postForm('signup.php', {
    full_name,
    email,
    phone_number,
    gender,
    password,
    chatid
  })
}

export async function fetchProducts(type = '') {
  return postForm('getproduct.php', type && type !== 'All' ? { type } : {})
}

export async function fetchMyAds(useremail) {
  return postForm('get_items.php', { useremail })
}

export async function addProduct({
  name,
  location,
  price,
  description,
  brandname,
  type,
  useremail,
  imageFile
}) {
  const form = new FormData()
  form.append('name', name)
  form.append('location', location)
  form.append('price', price)
  form.append('description', description)
  form.append('brandname', brandname)
  form.append('type', type)
  form.append('useremail', useremail)
  form.append('image', imageFile)

  const res = await fetch(`${API_BASE}/addproduct.php`, {
    method: 'POST',
    body: form
  })
  return res.json()
}

export async function deleteProduct(id) {
  return postForm('deleteproduct.php', { id })
}

export async function deleteAccount(email) {
  return postForm('delete_account.php', { email })
}

export async function getChatId(email) {
  const res = await fetch(`${API_BASE}/getchat.php?email=${encodeURIComponent(email)}`)
  return res.json()
}

export async function getProfileByEmail(email) {
  const form = new FormData()
  form.append('email', email)
  const res = await fetch(`${API_BASE}/get_profile.php`, { method: 'POST', body: form })
  const text = await res.text()
  if (text.includes('|')) {
    const [full_name, resolvedEmail] = text.split('|')
    return { full_name: full_name.trim(), email: resolvedEmail.trim() }
  }
  return null
}

export async function fetchReviews(email) {
  const query = email ? `?email=${encodeURIComponent(email)}` : ''
  const res = await fetch(`${API_BASE}/get_reviews.php${query}`)
  return res.json()
}

export async function submitReview({ user_id, email, reviewer_email, rating, feedback }) {
  return postForm('add_review.php', {
    user_id: user_id || '',
    email,
    reviewer_email: reviewer_email || '',
    rating: String(rating),
    feedback
  })
}
