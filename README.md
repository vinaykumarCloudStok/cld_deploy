# CloudStok — Cloud Estimate Generator

Internal presales tool for generating AWS and Azure cost estimates, instance recommendations, and reference architectures.

---

## Quick Start (Local Development)

```bash
# Install dependencies
npm install

# Start dev server (hot-reload on http://localhost:3000)
npm run dev
```

---

## Deployment Options

### Option A: Static Hosting (S3 + CloudFront / Azure Blob + CDN)

This is a static React app — no backend needed. Best for internal tools.

```bash
# Build production bundle
npm run build

# Output is in ./dist — upload to any static host
```

**AWS S3 + CloudFront:**
```bash
# Create S3 bucket
aws s3 mb s3://cloudstok-estimator --region us-east-1

# Enable static website hosting
aws s3 website s3://cloudstok-estimator \
  --index-document index.html \
  --error-document index.html

# Upload build
aws s3 sync dist/ s3://cloudstok-estimator --delete

# (Optional) Create CloudFront distribution pointing to the S3 bucket
# for HTTPS and caching — see AWS docs for full setup
```

**Azure Blob Storage + CDN:**
```bash
# Create storage account + enable static website
az storage account create \
  --name cloudstokestimator \
  --resource-group your-rg \
  --sku Standard_LRS

az storage blob service-properties update \
  --account-name cloudstokestimator \
  --static-website \
  --index-document index.html \
  --404-document index.html

# Upload build
az storage blob upload-batch \
  --account-name cloudstokestimator \
  --source dist \
  --destination '$web' \
  --overwrite
```

---

### Option B: Docker Container

```bash
# Build the image
docker build -t cloudstok-estimator .

# Run locally
docker run -p 80:80 cloudstok-estimator

# Access at http://localhost
```

**Deploy to AWS ECS / Azure Container Instances:**

```bash
# Tag and push to ECR (AWS)
aws ecr create-repository --repository-name cloudstok-estimator
docker tag cloudstok-estimator:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/cloudstok-estimator:latest
aws ecr get-login-password | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/cloudstok-estimator:latest

# Or push to ACR (Azure)
az acr create --name cloudstokacr --resource-group your-rg --sku Basic
az acr login --name cloudstokacr
docker tag cloudstok-estimator cloudstokacr.azurecr.io/cloudstok-estimator:latest
docker push cloudstokacr.azurecr.io/cloudstok-estimator:latest
```

---

### Option C: Node.js Server (PM2)

For VMs or EC2/Azure VMs without Docker:

```bash
# Install dependencies and build
npm install
npm run build

# Install serve globally
npm install -g serve

# Serve the built app
serve -s dist -l 3000

# Or use PM2 for process management
npm install -g pm2
pm2 start "serve -s dist -l 3000" --name cloudstok-estimator
pm2 save
pm2 startup  # auto-start on reboot
```

---

### Option D: Vercel / Netlify (Quickest)

**Vercel:**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

---

## Project Structure

```
cloudstok-deploy/
├── public/              # Static assets
├── src/
│   ├── main.jsx         # React entry point
│   └── App.jsx          # Main application (all logic lives here)
├── index.html           # HTML template
├── package.json
├── vite.config.js       # Build configuration
├── Dockerfile           # Container deployment
├── nginx.conf           # Nginx config for Docker
└── README.md
```

---

## Customization Guide

### Update Instance Pricing

Instance pricing data is in `src/App.jsx` in the `AWS_INSTANCES` and `AZURE_INSTANCES` objects. Prices are **per-hour, on-demand** rates. Update periodically from:

- AWS: https://aws.amazon.com/ec2/pricing/on-demand/
- Azure: https://azure.microsoft.com/en-us/pricing/details/virtual-machines/linux/

### Add New Instance Types

Add entries to the appropriate category (general/compute/memory) in the instance catalogs:

```javascript
{ name: "m7i.xlarge", vcpu: 4, ram: 16, burst: false, price_linux: 0.2016, price_windows: 0.3936 }
```

### Add New Supporting Services

Add entries to the `SUPPORTING_SERVICES` object:

```javascript
aws: {
  // ... existing services
  secrets: { label: "AWS Secrets Manager", price: 4 },
}
```

### Add New Database Engines

Add entries to the `DB_MAPPING` object and update the SelectField options in the render.

---

## Environment Variables (Optional)

If you want to add authentication or analytics, create a `.env` file:

```env
VITE_APP_TITLE=CloudStok Estimator
VITE_GA_ID=G-XXXXXXXXXX
```

Access in code: `import.meta.env.VITE_APP_TITLE`

---

## Security Notes

- This is a **client-side only** application — no server, no API keys, no sensitive data
- All pricing data is bundled in the JavaScript — no external API calls
- Safe to deploy behind your company's SSO/VPN or expose publicly
- For internal-only access, restrict via:
  - AWS: CloudFront + WAF with IP whitelist
  - Azure: App Gateway with IP restriction
  - Or deploy within your VPN

---

## Support

Built by CloudStok Engineering. For issues or feature requests, reach out to the presales engineering team.
