# 🚀 GitHub Codespaces Deployment - 100% FREE

Deploy your entire Superjoin Semantic Search stack in GitHub Codespaces completely free!

## 💰 **Cost: $0 - Completely FREE**

- **120 hours/month FREE** (4 hours per day)
- **15 GB storage FREE**
- **2-core machine** with sufficient RAM
- **Full Docker support**
- **External URL access**

## 🎯 **What You Get**

✅ **Complete Stack**: Frontend + Backend + Worker + Redis + MongoDB  
✅ **Cloud Environment**: No local setup needed  
✅ **External URLs**: Share your app with others  
✅ **Persistent Storage**: Your code and data persist  
✅ **Docker Support**: Full containerization  
✅ **Port Forwarding**: All services accessible  

---

## 🚀 **Quick Setup (2 Minutes)**

### **Step 1: Create Codespace**
1. Go to your GitHub repo: https://github.com/YarramallaAjay/superjoin-sematic-search
2. Click **"Code"** → **"Codespaces"** → **"Create codespace on main"**
3. Wait for environment to load (2-3 minutes)

### **Step 2: Setup Environment**
```bash
# Create environment file
cp .env.docker .env

# Update with your actual values
nano .env
```

### **Step 3: Start Everything**
```bash
# Start the complete stack
docker-compose up --build
```

### **Step 4: Access Your App**
- Codespaces will automatically forward ports
- Click on **"Ports"** tab in terminal
- Frontend: Port 3000 → Click "Open in Browser"
- Backend: Port 3001 → Click "Open in Browser"

---

## 🔧 **Detailed Setup**

### **Environment Configuration**

Create `.env` file with your keys:
```env
# MongoDB (use MongoDB Atlas free tier)
MONGO_DB_URL=mongodb+srv://ajay_db_owner:Mongo_SpaaS@cluster0.eedbshd.mongodb.net/SpaaS
MONGODB_URI=mongodb+srv://ajay_db_owner:Mongo_SpaaS@cluster0.eedbshd.mongodb.net/SpaaS

# Supabase
SUPABASE_URL=https://nlzrbiizpgplukaauvgx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SUPABASE_URL=https://nlzrbiizpgplukaauvgx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# AI APIs
GOOGLE_API_KEY=AIzaSyBcAwm2APnl4vWQw6ro8LiXtPbnCJsUmkI
HUGGINGFACE_API_KEY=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
DEEPSEEK_API_KEY=sk-306a2c692bca4cd4b5921b41a4a1d961

# Local services (automatic in Codespaces)
REDIS_HOST=redis
REDIS_PORT=6379
NODE_ENV=development
BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### **Docker Compose Services**

Your existing `docker-compose.yml` will run:
- **Frontend**: Port 3000 (Next.js)
- **Backend**: Port 3001 (Express API)  
- **Worker**: Background processing
- **Redis**: Port 6379 (Job queue)
- **MongoDB**: Use external MongoDB Atlas

### **Port Access**

Codespaces automatically forwards:
- **3000** → Frontend (public URL)
- **3001** → Backend API (public URL)
- **6379** → Redis (internal)

---

## 🌐 **External Access**

### **Share Your App**
1. Go to **"Ports"** tab
2. Right-click port 3000
3. Select **"Port Visibility: Public"**
4. Share the generated URL!

### **API Testing**
- Backend health: `https://[codespace-url]-3001.app.github.dev/health`
- API endpoints: `https://[codespace-url]-3001.app.github.dev/api/*`

---

## ⏱️ **Usage Management**

### **Free Tier: 120 Hours/Month**
- **Daily usage**: ~4 hours
- **Perfect for development**: More than enough!
- **Auto-stop**: Codespace stops after 30 minutes of inactivity

### **Best Practices**
- **Stop when not using**: Saves your hours
- **Use sleep mode**: Automatic after 30 min idle
- **Monitor usage**: Check in GitHub settings

### **Extending Usage**
- **GitHub Pro**: 180 hours/month ($4/month)
- **Multiple accounts**: Create additional GitHub accounts
- **Team collaboration**: Others can create their own codespaces

---

## 🧪 **Testing Your Deployment**

### **1. Verify Services**
```bash
# Check all services are running
docker-compose ps

# Check logs
docker-compose logs
```

### **2. Test Frontend**
- Upload a test Excel file
- Verify file processing works
- Check search functionality

### **3. Test Backend**
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test API
curl http://localhost:3001/api/status
```

---

## 🔧 **Troubleshooting**

### **Service Won't Start**
```bash
# Rebuild containers
docker-compose down
docker-compose up --build

# Check specific service logs
docker-compose logs frontend
docker-compose logs backend
```

### **Port Not Accessible**
1. Check **"Ports"** tab in terminal
2. Ensure port is forwarded
3. Set visibility to **"Public"** if sharing

### **Environment Variables**
```bash
# Verify environment loading
docker-compose config
```

### **Storage Issues**
- Codespaces: 15GB limit
- Clean Docker: `docker system prune -a`
- Remove unused images: `docker image prune`

---

## 🎯 **Production Considerations**

### **Development/Demo Perfect**
✅ **120 hours/month** is perfect for development  
✅ **External URLs** great for demos  
✅ **Full stack** runs seamlessly  
✅ **Persistent storage** keeps your work  

### **For Production**
- Use Codespaces for **development**
- Deploy to **Render/Vercel** for **production**
- **MongoDB Atlas** works from anywhere

---

## 🚀 **Quick Start Commands**

```bash
# 1. Create environment
cp .env.docker .env

# 2. Edit with your keys
nano .env

# 3. Start everything
docker-compose up --build

# 4. Open ports 3000 and 3001 in browser
# Click "Ports" tab → "Open in Browser"
```

## ✅ **Success!**

You now have your **entire Superjoin Semantic Search** running in the cloud **completely FREE** for **120 hours/month**!

**Perfect for:**
- ✅ Development  
- ✅ Testing  
- ✅ Demos  
- ✅ Learning  
- ✅ Prototyping  

**Total Cost: $0** 🎉