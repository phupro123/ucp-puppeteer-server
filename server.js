/**
 * UCP Puppeteer Server
 * Extract course URLs from university websites
 * 
 * Deploy to Render.com (FREE)
 */

const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ 
        status: 'ok', 
        service: 'UCP Puppeteer Server',
        version: '1.0.0',
        endpoints: {
            extract: 'POST /extract - Extract course URLs from a page',
            health: 'GET /health - Health check'
        }
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Main extraction endpoint
app.post('/extract', async (req, res) => {
    const { url, secret } = req.body;
    
    // Optional: Add secret key validation
    const SERVER_SECRET = process.env.UCP_SECRET || '';
    if (SERVER_SECRET && secret !== SERVER_SECRET) {
        return res.status(401).json({ success: false, error: 'Invalid secret key' });
    }
    
    if (!url) {
        return res.status(400).json({ success: false, error: 'URL is required' });
    }
    
    console.log(`[${new Date().toISOString()}] Extracting URLs from: ${url}`);
    
    let browser = null;
    
    try {
        // Launch browser with Render-compatible settings
        browser = await puppeteer.launch({
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--disable-gpu',
                '--window-size=1920x1080',
            ],
        });
        
        const page = await browser.newPage();
        
        // Set user agent to avoid detection
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        
        // Set viewport
        await page.setViewport({ width: 1920, height: 1080 });
        
        // Navigate to URL
        await page.goto(url, { 
            waitUntil: 'networkidle2', 
            timeout: 45000 
        });
        
        // Wait a bit for dynamic content
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Scroll to load lazy content
        await autoScroll(page);
        
        // Extract URLs
        const urls = await page.evaluate(() => {
            const allUrls = new Set();
            
            // Get all links
            const links = document.querySelectorAll('a[href]');
            links.forEach(link => {
                const href = link.href;
                if (href && href.startsWith('http')) {
                    // Check if it's a course URL
                    if (href.match(/(course|program|bachelor|master|diploma|graduate|degree|study|undergraduate|postgraduate|phd)/i)) {
                        // Skip unwanted URLs
                        if (!href.match(/(login|signin|search\?|filter=|sort=|contact|apply-now|javascript:|mailto:|tel:|#$|\?page=)/i)) {
                            // Clean URL
                            const cleanUrl = href.split('?')[0].split('#')[0].replace(/\/$/, '');
                            allUrls.add(cleanUrl);
                        }
                    }
                }
            });
            
            // Also check for encoded URLs (common in tracking links)
            const html = document.documentElement.innerHTML;
            const encodedMatches = html.matchAll(/url=(https?%3A%2F%2F[^&"'\s<>]+)/gi);
            for (const match of encodedMatches) {
                try {
                    const decoded = decodeURIComponent(match[1]);
                    if (decoded.match(/(course|program|bachelor|master|diploma|graduate|degree)/i)) {
                        const cleanUrl = decoded.split('?')[0].split('#')[0].replace(/\/$/, '');
                        allUrls.add(cleanUrl);
                    }
                } catch (e) {}
            }
            
            return Array.from(allUrls);
        });
        
        // Get page title for reference
        const pageTitle = await page.title();
        
        await browser.close();
        browser = null;
        
        console.log(`[${new Date().toISOString()}] Found ${urls.length} URLs from: ${url}`);
        
        res.json({
            success: true,
            urls: urls,
            total: urls.length,
            source: url,
            title: pageTitle,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error(`[${new Date().toISOString()}] Error:`, error.message);
        
        if (browser) {
            await browser.close();
        }
        
        res.status(500).json({
            success: false,
            error: error.message,
            source: url
        });
    }
});

// Auto scroll function to load lazy content
async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 500;
            const maxScrolls = 10;
            let scrollCount = 0;
            
            const timer = setInterval(() => {
                window.scrollBy(0, distance);
                totalHeight += distance;
                scrollCount++;
                
                if (scrollCount >= maxScrolls || totalHeight >= document.body.scrollHeight) {
                    clearInterval(timer);
                    window.scrollTo(0, 0); // Scroll back to top
                    resolve();
                }
            }, 200);
        });
    });
}

// Start server
app.listen(PORT, () => {
    console.log(`🚀 UCP Puppeteer Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
    console.log(`📍 Extract endpoint: POST http://localhost:${PORT}/extract`);
});
