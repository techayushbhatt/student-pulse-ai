# StudentPulse AI — Deployment & Configuration Guide

StudentPulse AI is engineered for multi-environment deployment using standard cloud hosting providers:

- **Frontend:** Vercel / Netlify / Render Static Site
- **Backend API:** Render Web Service / Railway / AWS EC2 / DigitalOcean
- **Database:** MongoDB Atlas
- **AI Microservice:** Render Python Service / Railway / AWS Lambda

---

## 1. MongoDB Atlas Configuration

1. Create a free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write privileges.
3. In Network Access, whitelist IP `0.0.0.0/0` (or your backend provider IP).
4. Copy the connection string:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/studentpulse_ai?retryWrites=true&w=majority
   ```
*(Note: If `MONGODB_URI` is left blank, the backend automatically uses an embedded in-memory MongoDB instance for local demo purposes.)*

---

## 2. Backend Deployment (e.g. Render / Railway)

1. Root Directory: `server`
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Environment Variables:
   - `PORT=5000`
   - `NODE_ENV=production`
   - `MONGODB_URI=your_mongodb_atlas_connection_string`
   - `JWT_SECRET=your_secure_random_string`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://your-frontend-domain.vercel.app`
   - `GEMINI_API_KEY=your_optional_gemini_key`

---

## 3. Python AI Microservice Deployment (Optional)

1. Root Directory: `ai_service`
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `python app.py`
4. Set port via environment: `PORT=5001`

---

## 4. Frontend Deployment (e.g. Vercel / Netlify)

1. Root Directory: `client`
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Environment Variables:
   - `VITE_API_BASE_URL=https://your-backend-service.onrender.com/api`
5. Configure SPA redirect (for React Router on Netlify or Vercel):
   - In `client/public/_redirects`:
     ```
     /*    /index.html   200
     ```
