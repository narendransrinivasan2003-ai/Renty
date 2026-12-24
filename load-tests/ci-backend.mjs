import http from 'node:http'

const PORT = Number(process.env.CI_BACKEND_PORT || 8080)

const users = new Map([
  ['naren123@gmail.com', { id: 1, full_name: 'Naren', email: 'naren123@gmail.com', phone_number: '9876543210', gender: 'Male', password: 'Password123!' }]
])

const products = [
  {
    id: 1,
    name: 'Mahindra Thar 4x4',
    location: 'Chennai',
    price: '2500',
    description: 'Clean SUV ready for weekend trips',
    brandname: 'Mahindra',
    type: 'Car',
    image: 'sample_car.jpg',
    status: 'available',
    useremail: 'naren123@gmail.com'
  }
]

const reviews = [
  {
    id: 1,
    user_id: 1,
    email: 'naren123@gmail.com',
    author: 'Naren',
    gender: 'Male',
    rating: 5,
    feedback: 'Smooth pickup and great condition!',
    created_at: new Date().toISOString()
  }
]

function parseMultipartOrForm(raw, contentType) {
  const fields = {}
  if (contentType.includes('multipart/form-data')) {
    const match = contentType.match(/boundary=(.+)$/)
    if (match) {
      const boundary = match[1].replace(/^"|"$/g, '')
      const parts = raw.split(`--${boundary}`)
      for (const part of parts) {
        const nameMatch = part.match(/name="([^"]+)"/)
        if (!nameMatch) continue
        const idx = part.indexOf('\r\n\r\n')
        if (idx === -1) continue
        const val = part.slice(idx + 4).replace(/\r\n$/, '')
        fields[nameMatch[1]] = val
      }
    }
  } else {
    const params = new URLSearchParams(raw)
    for (const [k, v] of params.entries()) fields[k] = v
  }
  return fields
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  const url = new URL(req.url, `http://localhost:${PORT}`)
  const chunks = []
  req.on('data', (c) => chunks.push(c))
  req.on('end', () => {
    const raw = Buffer.concat(chunks).toString('utf8')
    const body = parseMultipartOrForm(raw, req.headers['content-type'] || '')

    res.setHeader('Content-Type', 'application/json')

    if (url.pathname.endsWith('/signup.php')) {
      const email = (body.email || '').trim()
      if (!email || !body.password) {
        res.end(JSON.stringify({ status: false, message: 'All fields are required' }))
        return
      }
      const user = {
        id: users.size + 1,
        full_name: body.full_name || 'User',
        email,
        phone_number: body.phone_number || '',
        gender: body.gender || 'Male',
        password: body.password
      }
      users.set(email, user)
      res.end(JSON.stringify({ status: true, message: 'Account created successfully' }))
      return
    }

    if (url.pathname.endsWith('/login.php')) {
      const email = (body.email || '').trim()
      const user = users.get(email)
      if (!user || user.password !== body.password) {
        res.end(JSON.stringify({ status: false, message: 'Invalid credentials' }))
        return
      }
      res.end(JSON.stringify({ status: true, user }))
      return
    }

    if (url.pathname.endsWith('/getproduct.php')) {
      res.end(JSON.stringify({ success: true, data: products }))
      return
    }

    if (url.pathname.endsWith('/get_items.php')) {
      const email = (body.email || '').trim()
      const data = email ? products.filter((p) => p.useremail === email) : products
      res.end(JSON.stringify({ status: true, data }))
      return
    }

    if (url.pathname.endsWith('/get_reviews.php')) {
      const email = (url.searchParams.get('email') || '').trim()
      const list = email ? reviews.filter((r) => r.email === email) : reviews
      const avg = list.length ? +(list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1) : 0
      res.end(JSON.stringify({ status: true, count: list.length, average_rating: avg, reviews: list }))
      return
    }

    if (url.pathname.endsWith('/add_review.php')) {
      const email = (body.email || '').trim()
      const rating = Number(body.rating || 5)
      const feedback = (body.feedback || '').trim()
      const reviewer = users.get((body.reviewer_email || '').trim())
      reviews.unshift({
        id: reviews.length + 1,
        user_id: reviewer?.id || 1,
        email,
        author: reviewer?.full_name || 'Renty User',
        gender: reviewer?.gender || 'Male',
        rating,
        feedback,
        created_at: new Date().toISOString()
      })
      res.end(JSON.stringify({ status: true, message: 'Review submitted successfully' }))
      return
    }

    if (url.pathname.endsWith('/get_profile.php')) {
      res.setHeader('Content-Type', 'text/plain')
      const u = users.get((body.email || '').trim())
      res.end(u ? `${u.full_name}|${u.email}` : 'USER_NOT_FOUND')
      return
    }

    res.writeHead(404)
    res.end(JSON.stringify({ status: false, message: 'Not found' }))
  })
})

server.listen(PORT, () => {
  console.log(`CI test backend listening on http://localhost:${PORT}`)
})
