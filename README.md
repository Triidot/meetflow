# MeetFlow Deployment & Hosting Guide

This guide details how to host a video meeting inside MeetFlow as a user, and how to deploy/host the complete MeetFlow SaaS application to production platforms (Render, Railway, VPS, Docker).

---

## 1. 🎥 How to Host a Video Meeting (User Guide)

1. Open your browser and navigate to **`http://localhost:5000`**.
2. Click **Sign In** and log in using the host demo credentials:
   - **Email**: `host@meetflow.com`
   - **Password**: `Password123!`
3. On your Dashboard, click **New Instant Meeting** (or click **Schedule Meeting** to configure a future date/time and password).
4. In the **Pre-Join Lobby**:
   - Check your camera preview and microphone volume.
   - Adjust your display name.
   - Click **Join Meeting Now**.
5. Inside the **Meeting Room**:
   - Click **Copy Link** or share the Meeting ID (e.g. `meet-8a2b-9c4d-1e3f`) with participants.
   - Use host controls at the bottom to admit waiting participants, mute noisy mics, share your screen, send chat messages, or end the meeting for all.

---

## 2. 🚀 How to Host the MeetFlow SaaS Platform (Deployment)

> [!IMPORTANT]
> **WebRTC Security Note**: Modern web browsers require **HTTPS** for camera (`getUserMedia`) and screen sharing permissions (`getDisplayMedia`) when accessing external domains (except `localhost`). Ensure your production server has SSL enabled (e.g., via Let's Encrypt / Cloudflare).

### Option A: Free/Paid PaaS Cloud Hosting (Render / Railway)

1. Push your MeetFlow project repository to GitHub.
2. Log in to [Render.com](https://render.com) or [Railway.app](https://railway.app).
3. Create a **New Web Service**:
   - **Environment**: Node.js
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run server`
   - **Port**: `5000`
4. Set Environment Variables:
   - `AUTH_SECRET`: Generate a random 64-character secret string
   - `PUBLIC_APP_URL`: Your deployed HTTPS domain (e.g. `https://meetflow.onrender.com`)

---

### Option B: Self-Hosting on a VPS (DigitalOcean / AWS EC2 / Ubuntu)

1. **Install Node.js & PM2**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx
   sudo npm install -g pm2
   ```

2. **Clone & Build MeetFlow**:
   ```bash
   git clone https://github.com/your-username/meetflow.git
   cd meetflow
   npm install
   npm run build
   ```

3. **Start Node Server with PM2 Process Manager**:
   ```bash
   pm2 start server/index.js --name meetflow
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx Reverse Proxy & Free Let's Encrypt SSL**:
   ```nginx
   server {
       server_name meetflow.yourdomain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header Host $host;
       }
   }
   ```
   Install SSL certificate:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d meetflow.yourdomain.com
   ```

---

### Option C: Docker Container Hosting

Run with Docker Compose:
```bash
docker-compose up -d --build
```
The app will automatically compile and run containerized on port `5000`.
