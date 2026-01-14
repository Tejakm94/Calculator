# Route 53 Domain Setup Guide

## Connect Your EC2 Instance to a Custom Domain

### Prerequisites
- EC2 instance running with your calculator app
- A domain name (purchased from Route 53, GoDaddy, Namecheap, etc.)
- EC2 public IP address

---

## Option 1: Domain Purchased from Route 53

### Step 1: Create Hosted Zone (Auto-created if domain bought on Route 53)
1. Go to **Route 53** → **Hosted zones**
2. If not exists, click **Create hosted zone**
3. Enter your domain name (e.g., `example.com`)
4. Click **Create hosted zone**

### Step 2: Create A Record
1. Click on your hosted zone
2. Click **Create record**
3. Configure:
   - **Record name**: Leave blank for root domain OR enter `calculator` for subdomain
   - **Record type**: A
   - **Value**: Your EC2 public IP (e.g., `54.123.45.67`)
   - **TTL**: 300
   - **Routing policy**: Simple routing
4. Click **Create records**

### Step 3: Access Your Application
- Root domain: `http://example.com`
- Subdomain: `http://calculator.example.com`

---

## Option 2: Domain Purchased from External Registrar (GoDaddy, Namecheap, etc.)

### Step 1: Create Hosted Zone in Route 53
1. Go to **Route 53** → **Hosted zones**
2. Click **Create hosted zone**
3. Enter your domain name (e.g., `example.com`)
4. Click **Create hosted zone**
5. **Note the 4 nameservers** (e.g., ns-123.awsdns-12.com)

### Step 2: Update Nameservers at Your Registrar
**For GoDaddy:**
1. Login to GoDaddy
2. Go to **My Products** → **Domains**
3. Click on your domain → **Manage DNS**
4. Scroll to **Nameservers** → Click **Change**
5. Select **Custom** nameservers
6. Enter all 4 Route 53 nameservers
7. Save (propagation takes 24-48 hours)

**For Namecheap:**
1. Login to Namecheap
2. Go to **Domain List** → Click **Manage**
3. Find **Nameservers** section
4. Select **Custom DNS**
5. Enter all 4 Route 53 nameservers
6. Save

### Step 3: Create A Record in Route 53
1. Go back to Route 53 → Your hosted zone
2. Click **Create record**
3. Configure:
   - **Record name**: Leave blank (root) or enter subdomain
   - **Record type**: A
   - **Value**: Your EC2 public IP
   - **TTL**: 300
4. Click **Create records**

---

## Add SSL Certificate (HTTPS) - Recommended

### Option A: Using Certbot (Free SSL)

**On your EC2 instance:**

```bash
# Install Certbot
sudo yum install -y certbot python3-certbot-nginx  # Amazon Linux
# OR
sudo apt install -y certbot python3-certbot-nginx  # Ubuntu

# Get SSL certificate
sudo certbot --nginx -d example.com -d www.example.com

# Auto-renewal (certbot sets this up automatically)
sudo certbot renew --dry-run
```

### Option B: Using AWS Certificate Manager (ACM) + Load Balancer

1. **Request Certificate in ACM:**
   - Go to **ACM** → **Request certificate**
   - Enter domain: `example.com` and `*.example.com`
   - Validation: DNS validation
   - Add CNAME records to Route 53 (auto-suggested)

2. **Create Application Load Balancer:**
   - Go to **EC2** → **Load Balancers** → **Create**
   - Type: Application Load Balancer
   - Add HTTPS listener (port 443)
   - Select your ACM certificate
   - Target: Your EC2 instance (port 3000)

3. **Update Route 53 A Record:**
   - Change from EC2 IP to Load Balancer DNS
   - Record type: A - Alias
   - Route traffic to: Application Load Balancer

---

## Update Nginx Configuration for Domain

**Edit Nginx config on EC2:**

```bash
sudo nano /etc/nginx/conf.d/calculator.conf
```

**Replace with:**

```nginx
server {
    listen 80;
    server_name example.com www.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Restart Nginx:**

```bash
sudo systemctl restart nginx
```

---

## Common DNS Record Types

| Record Type | Purpose | Example |
|-------------|---------|---------|
| **A** | Points domain to IPv4 | `example.com` → `54.123.45.67` |
| **AAAA** | Points domain to IPv6 | `example.com` → IPv6 address |
| **CNAME** | Alias to another domain | `www.example.com` → `example.com` |
| **ALIAS** | AWS-specific, like CNAME for root | Root domain → Load Balancer |

---

## Verification Steps

1. **Check DNS propagation:**
   ```bash
   nslookup example.com
   # OR
   dig example.com
   ```

2. **Test in browser:**
   - `http://example.com`
   - `http://www.example.com`

3. **Check SSL (if configured):**
   - `https://example.com`

---

## Troubleshooting

**Domain not resolving:**
- Wait 24-48 hours for DNS propagation
- Verify nameservers are correct
- Check A record points to correct IP

**Connection refused:**
- Verify EC2 security group allows port 80/443
- Check if Nginx is running: `sudo systemctl status nginx`
- Verify app is running: `pm2 status`

**SSL not working:**
- Ensure port 443 is open in security group
- Check certificate status in ACM
- Verify Nginx SSL configuration

---

## Quick Setup Summary

```bash
# 1. Note your EC2 public IP
curl http://checkip.amazonaws.com

# 2. In Route 53: Create A record → Point to EC2 IP

# 3. Update Nginx with your domain name

# 4. Get SSL certificate
sudo certbot --nginx -d yourdomain.com

# 5. Access: https://yourdomain.com
```

---

## Cost Estimate

- **Route 53 Hosted Zone**: $0.50/month
- **DNS Queries**: $0.40 per million queries
- **SSL Certificate (Certbot)**: Free
- **ACM Certificate**: Free (if using with AWS services)
- **Application Load Balancer**: ~$16/month (optional)

---

## Need Help?

- Route 53 Documentation: https://docs.aws.amazon.com/route53/
- Certbot Documentation: https://certbot.eff.org/
- DNS Checker: https://dnschecker.org/
