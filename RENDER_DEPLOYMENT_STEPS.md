# 🚀 Render.com Deployment Steps

## ✅ **Code is Ready!** 
All code has been committed and pushed to GitHub. The `render.yaml` configuration is ready for automatic deployment.

## 📋 **Deployment Steps**

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with your GitHub account
3. Connect your GitHub account

### Step 2: Deploy from Repository
1. **Click "New +" button** in Render dashboard
2. **Select "Blueprint"** (this will use our render.yaml)
3. **Connect Repository**: `https://github.com/YarramallaAjay/superjoin-sematic-search`
4. **Give it a name**: `superjoin-backend-services`
5. **Click "Apply"**

### Step 3: Set Environment Variables
After the services are created, you need to add the secret environment variables manually:

#### For superjoin-backend service:
1. **Click on "superjoin-backend"** service in dashboard
2. **Go to "Environment"** tab
3. **Add these environment variables** (I'll provide you the actual values separately):
   - `MONGO_DB_URL` = [Your MongoDB Atlas connection string]
   - `MONGODB_URI` = [Same as MONGO_DB_URL]
   - `GOOGLE_API_KEY` = [Your Google/Gemini API key]
   - `HUGGINGFACE_API_KEY` = [Your HuggingFace API token]
   - `DEEPSEEK_API_KEY` = [Your DeepSeek API key]
   - `SUPABASE_URL` = [Your Supabase project URL]
   - `SUPABASE_SERVICE_ROLE_KEY` = [Your Supabase service role key]

#### For superjoin-file-worker service:
1. **Click on "superjoin-file-worker"** service in dashboard
2. **Go to "Environment"** tab  
3. **Add the same environment variables** as above

### Step 4: Redeploy Services
After adding environment variables:
1. **Click "Manual Deploy"** on both services
2. **Wait for deployment to complete**

### Step 5: Monitor Deployment
Render will automatically create:
- ✅ **superjoin-backend** (API server on port 3001)
- ✅ **superjoin-redis** (Job queue)
- ✅ **superjoin-file-worker** (Background processor)

### Step 4: Wait for Services to Start
- Backend will be available at: `https://superjoin-backend.onrender.com`
- Worker will process files in the background
- Redis will handle the job queue

## 🔍 **Verify Deployment**

### Test Backend Health
```bash
curl https://superjoin-backend.onrender.com/health
# Should return: {"status":"OK","message":"Backend server is running"}
```

### Test Job API
```bash
curl https://superjoin-backend.onrender.com/api/jobs
# Should return job queue status
```

## 🎯 **Update Frontend**

### Step 5: Update Vercel Environment
In your Vercel dashboard, update the environment variable:
```
NEXT_PUBLIC_API_URL=https://superjoin-backend.onrender.com
```

### Step 6: Redeploy Frontend
```bash
cd apps/ui
vercel --prod
```

## 💰 **Expected Costs**
- **Backend**: $7/month (Starter plan)
- **Worker**: $7/month (Starter plan)  
- **Redis**: $7/month (Starter plan)
- **Total**: ~$21/month

## 🔧 **If Issues Occur**

### Check Logs
1. Go to Render dashboard
2. Click on each service
3. View "Logs" tab for any errors

### Common Issues
1. **MongoDB Connection**: Ensure Atlas allows connections from anywhere (0.0.0.0/0)
2. **Supabase Keys**: Verify the service role key has correct permissions
3. **Dependencies**: Check build logs for npm install errors

## 🎉 **Success Indicators**
- ✅ Backend responds to `/health`
- ✅ Worker shows in logs: "🔄 File processing worker started"
- ✅ Redis connects successfully
- ✅ Frontend can reach backend API
- ✅ Large file uploads work without timeout

## 📞 **Need Help?**
If you encounter any issues:
1. **Check service logs** in Render dashboard
2. **Verify environment variables** are set correctly
3. **Test individual endpoints** before testing the full workflow

The deployment should take about 5-10 minutes. Once complete, you'll have a fully scalable backend that eliminates all Vercel timeout issues! 🚀