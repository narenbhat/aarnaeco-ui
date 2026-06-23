# Coolify Frontend Deployment Guide (`b2b-frontend`)

This guide explains how to deploy the React/Vite frontend (`b2b-frontend`) using **Coolify** on your VPS.

---

## 1. Prerequisites
1. **Backend Deployed**: Ensure `B2B-back` is already deployed, running, and accessible at a public URL (e.g., `https://api.yourdomain.com`).
2. **DNS Record Set**: Point a subdomain DNS `A` record (e.g., `app.yourdomain.com`) to your VPS public IP address.
3. **Repository Connected**: Ensure Coolify has access to your Git repository: `https://github.com/narenbhat/aarnaeco-ui.git`.

---

## 2. Step-by-Step Deployment Steps

### **Step 1: Create a New Resource**
1. Open your Coolify Dashboard.
2. Select your **Project** and **Environment** (e.g., `production`).
3. Click **+ New Resource** -> Select **Application** -> Select **Private Repository**.
4. Choose the `b2b-frontend` repository (`aarnaeco-ui`) and select the branch `main`.

### **Step 2: Configure General Settings**
1. **Build Pack**: Change it from `Nixpacks` to **`Dockerfile`**.
   * *Note: The repository already contains a custom `Dockerfile` that compiles the assets and serves them securely via Nginx.*
2. **Domains**: In the Domains field, enter your public FQDN, including the protocol (e.g., `https://app.yourdomain.com`). Coolify will automatically configure Caddy/Nginx reverse proxy routing and provision Let's Encrypt SSL certificates.
3. **Ports Exposes**: Ensure the exposed port is set to **`80`** (the default for the custom Nginx server inside the Dockerfile).

### **Step 3: Define Environment Variables (CRITICAL)**
Because Vite compiles and bundles env variables into static assets *during compile-time* rather than reading them at runtime, you must configure this correctly in the Coolify panel.

1. Navigate to the **Environment Variables** tab of the application.
2. Click **Add Variable** and fill in the details:
   * **Key**: `VITE_API_BASE_URL`
   * **Value**: `https://api.yourdomain.com/api/v1` *(Replace with your actual deployed B2B-back API endpoint URL, ensuring it ends with `/api/v1`)*
3. **CRITICAL CHECK**: Ensure the **Build-time variable** checkbox is **TICKED** (this tells Coolify to expose the variable during the `npm run build` phase of the Docker build instead of as a container runtime variable).
4. Click **Save**.

### **Step 4: Deploy**
1. Scroll back to the top of the Coolify settings page.
2. Click **Deploy**.
3. View the deployment logs. Coolify will compile your React files using Vite, pack them into an Nginx container, and deploy it.

---

## 3. Post-Deployment Checklist

1. **Verify Home Screen**: Visit `https://app.yourdomain.com` in your browser. The login screen should load successfully.
2. **Verify API Connection**: Open the browser Developer Tools (F12) and check the network tab:
   * Attempt to sign in using the default credentials:
     * **Email**: `superadmin@b2b-backend.com`
     * **Password**: `SuperPassword@2026`
   * Ensure that request headers do not get blocked by any Content Security Policy (CSP) errors. We have configured the Nginx server in `nginx.conf` to explicitly allow secure `https:` connect endpoints.
3. **Check SSL**: Ensure a padlock is visible in the address bar indicating active SSL protection.
