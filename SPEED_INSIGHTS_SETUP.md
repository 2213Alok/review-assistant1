# Vercel Speed Insights Setup Guide

This document describes how Vercel Speed Insights has been configured for this project.

## What is Speed Insights?

Vercel Speed Insights automatically captures and reports Web Vitals metrics from real user visits to your deployed application. It tracks:
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- First Input Delay (FID)
- Cumulative Layout Shift (CLS)
- Time to First Byte (TTFB)
- Interaction to Next Paint (INP)

## Installation

The `@vercel/speed-insights` package has been installed:

```bash
npm install @vercel/speed-insights
```

**Note:** For this vanilla JavaScript/HTML project, the npm package installation is optional. The HTML script tag approach is used instead.

## Configuration

### For HTML Files

Add these two script tags to the `<head>` section of every HTML file you want to track:

```html
<!-- Vercel Speed Insights -->
<script>
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
</script>
<script defer src="/_vercel/speed-insights/script.js"></script>
```

### Files to Update

Based on the project structure described in README.md, add the Speed Insights scripts to:

1. **public/create.html** - Business owner setup page
2. **public/r.html** - Customer review page
3. **public/login.html** - Login page (if it exists)
4. Any other HTML pages in the public directory

### Example Implementation

See `public/speed-insights-example.html` for a complete working example.

## How It Works

1. The first script initializes a global `window.si` function that queues tracking calls
2. The second script loads the actual Speed Insights tracking code from Vercel's infrastructure
3. When deployed to Vercel, the `/_vercel/speed-insights/script.js` route is automatically available
4. No additional configuration or environment variables are needed

## Viewing Metrics

After deployment to Vercel:

1. Go to your project dashboard on Vercel
2. Navigate to the "Speed Insights" tab
3. View real-time performance metrics from actual user visits

## Important Notes

- Speed Insights only works on Vercel deployments (not in local development)
- Metrics are collected from real user interactions
- No sensitive user data is collected - only performance timing data
- The script loads asynchronously with `defer`, so it won't block page rendering

## Verification

To verify Speed Insights is working after deployment:

1. Deploy your project to Vercel
2. Visit your deployed site
3. Open browser DevTools → Network tab
4. Look for requests to `/_vercel/speed-insights/`
5. Check the Vercel dashboard for incoming metrics (may take a few minutes)

## Documentation

For more information, see the official documentation:
- [Speed Insights Quickstart](https://vercel.com/docs/speed-insights/quickstart)
- [Speed Insights Package Documentation](https://vercel.com/docs/speed-insights/package)
