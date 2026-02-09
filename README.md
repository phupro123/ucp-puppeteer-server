# UCP Puppeteer Server

Extract course URLs from university websites using Puppeteer headless browser.

## 🚀 Deploy to Render.com (FREE)

### Step 1: Create GitHub Repository

1. Create a new repository on GitHub (e.g., `ucp-puppeteer-server`)
2. Upload these files:
   - `package.json`
   - `server.js`
   - `render.yaml`

### Step 2: Deploy to Render

1. Go to [render.com](https://render.com) and sign up (FREE)
2. Click **New** → **Web Service**
3. Connect your GitHub account
4. Select your `ucp-puppeteer-server` repository
5. Render will auto-detect settings from `render.yaml`
6. Click **Create Web Service**

### Step 3: Wait for Deployment

- First deploy takes ~5-10 minutes (installing Chrome)
- You'll get a URL like: `https://ucp-puppeteer-server.onrender.com`

### Step 4: Test the Server

```bash
# Health check
curl https://your-app.onrender.com/health

# Extract URLs
curl -X POST https://your-app.onrender.com/extract \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.university.edu.au/courses"}'
```

### Step 5: Add to WordPress Plugin

1. Go to WordPress → Courses → AI Settings
2. Enter your Render URL in **Puppeteer Server URL**
3. Save settings

---

## 🔒 Security (Optional)

Add a secret key to protect your server:

1. In Render dashboard → Your service → Environment
2. Set `UCP_SECRET` to a random string
3. In WordPress settings, add the same secret

---

## 📝 API Reference

### GET /
Returns server info and available endpoints.

### GET /health
Health check endpoint.

### POST /extract
Extract course URLs from a page.

**Request:**
```json
{
  "url": "https://www.university.edu.au/courses",
  "secret": "your-secret-key" // optional
}
```

**Response:**
```json
{
  "success": true,
  "urls": ["https://...", "https://..."],
  "total": 125,
  "source": "https://www.university.edu.au/courses",
  "title": "Page Title",
  "timestamp": "2026-02-09T10:00:00.000Z"
}
```

---

## ⚠️ Render FREE Tier Limits

- **Sleep after 15 minutes** of inactivity
- **Cold start**: ~30 seconds when waking up
- **750 hours/month** free

For occasional use (few times per week), this is more than enough!

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Run server
npm start

# Server runs at http://localhost:3001
```

---

## 📋 Troubleshooting

### "Chrome not found" error
Run: `npx puppeteer browsers install chrome`

### Timeout errors
Some sites have heavy JavaScript. Try increasing timeout in `server.js`.

### Blocked by Cloudflare
Some sites may still block. Use Console Script as fallback.
