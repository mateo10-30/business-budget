# Business Budget Tracker - PWA Setup Guide

## 📱 What You're Getting

A Progressive Web App (PWA) that:
- ✅ Works offline
- ✅ Installs like a native app on your phone
- ✅ Saves all your data locally (persists forever)
- ✅ Lets you attach invoice files to transactions
- ✅ Works on iPhone, Android, and desktop

## 📦 Files Included

1. **business-budget.jsx** - Main app with invoice support & localStorage
2. **index.html** - HTML wrapper with PWA setup
3. **manifest.json** - App metadata for installation
4. **service-worker.js** - Enables offline functionality
5. **create-icons.html** - Tool to generate app icons

## 🚀 How to Deploy & Install

### Option 1: Deploy to Netlify (Easiest - FREE)

1. **Create accounts:**
   - Go to https://netlify.com and sign up (free)
   - Or use GitHub Pages, Vercel, or any static hosting

2. **Upload files:**
   - Drag and drop all files into Netlify's deploy area
   - OR connect your GitHub repository

3. **Get your URL:**
   - Netlify will give you a URL like `https://your-app.netlify.app`

4. **Generate icons:**
   - Open `create-icons.html` in a browser
   - Download both icons (icon-192.png and icon-512.png)
   - Upload them to your Netlify site

5. **Install on phone:**
   - **iPhone:** Open in Safari → Share → "Add to Home Screen"
   - **Android:** Open in Chrome → Menu → "Install App" or "Add to Home Screen"

### Option 2: Deploy to Vercel

1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in the folder with your files
3. Follow the prompts
4. Get your URL and install on phone as above

### Option 3: GitHub Pages

1. Create a GitHub repository
2. Upload all files
3. Go to Settings → Pages → Enable GitHub Pages
4. Visit your URL: `https://username.github.io/repo-name`
5. Install on phone as above

### Option 4: Local Testing

1. Install a local server:
   ```bash
   npm install -g http-server
   ```

2. Run in your folder:
   ```bash
   http-server -p 8080
   ```

3. Open http://localhost:8080 on your phone (same WiFi)
4. Install as described above

## 💾 Data Storage

**Where is my data stored?**
- All data is saved in your browser's localStorage
- Invoice files are stored as base64 in localStorage
- Data persists forever unless you clear browser data
- **Important:** Data is device-specific (not synced between devices)

**Storage limits:**
- localStorage: ~5-10MB per domain
- Good for hundreds of transactions with small invoice files
- If you hit limits, consider storing only invoice filenames and keeping files elsewhere

**Backup your data:**
The app stores everything in localStorage under these keys:
- `transactions` - All your transactions with invoices
- `allocations` - Your fund allocations
- `customGoals` - Your custom savings goals

To backup: Open browser console and run:
```javascript
console.log(localStorage.getItem('transactions'));
// Copy and save the output
```

## 📎 Invoice Files

**Supported formats:**
- Images: JPG, PNG, GIF, WebP
- PDFs: Yes
- File size limit: 5MB per file

**How it works:**
1. When adding a transaction, click "Choose File"
2. Select your invoice/receipt
3. File is converted to base64 and stored with the transaction
4. Click the 📎 icon on any transaction to download the invoice

**Important notes:**
- Files are stored IN the app (no external storage needed)
- Files count toward your localStorage limit
- Keep file sizes reasonable (compress large PDFs/images)
- Works offline once installed

## 🔄 Updating the App

If you make changes to the code:
1. Update the version in `service-worker.js` (change `budget-tracker-v1` to `v2`, etc.)
2. Re-upload to your hosting service
3. Force refresh on your phone (pull down or clear cache)
4. The service worker will update automatically

## 🐛 Troubleshooting

**App won't install:**
- Make sure you're using HTTPS (required for PWAs)
- Try Safari on iPhone, Chrome on Android
- Check that manifest.json is accessible

**Data not saving:**
- Check browser console for errors
- Make sure localStorage isn't disabled
- Try clearing cache and reinstalling

**Invoices not working:**
- Check file size (must be under 5MB)
- Make sure you're using supported file types
- Check browser console for errors

**Running out of storage:**
- Compress invoice files before uploading
- Delete old transactions you don't need
- Consider archiving old data elsewhere

## 🎨 Customization

**Change app colors:**
Edit in `manifest.json`:
```json
"background_color": "#f8fafc",
"theme_color": "#3b82f6"
```

**Change app name:**
Edit in `manifest.json`:
```json
"name": "Your Business Name Budget",
"short_name": "Budget"
```

## 📱 Installation Screenshots

After deploying, users should:

1. **Open in browser** (Safari/Chrome)
2. **Look for install prompt** or use share menu
3. **Add to Home Screen**
4. **Launch from home screen** - opens in fullscreen!

## ✨ Features

- 📊 Overall, Monthly, Quarterly, Yearly views
- 💰 Track income & expenses
- 🎯 Set dollar amount goals for savings
- 📎 Attach invoices to transactions
- 📱 Works offline
- 💾 Data persists forever
- 🔒 All data stays on your device

## 🆘 Need Help?

If you run into issues:
1. Check browser console (F12) for errors
2. Make sure you're on HTTPS
3. Try a different browser
4. Clear cache and try again

Enjoy your budget tracker! 🎉
