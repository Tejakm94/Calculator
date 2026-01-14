# 3D Calculator Application

A modern 3D calculator with animated geometric shapes using Three.js.

## Features
- 3D animated background with floating geometric shapes
- Glassmorphism UI design
- Responsive layout
- Keyboard support
- Basic arithmetic operations (+, -, ×, ÷, %)

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open browser: `http://localhost:3000`

## Deploy to AWS EC2

### Step 1: Launch EC2 Instance
1. Go to AWS Console → EC2
2. Click "Launch Instance"
3. Choose **Amazon Linux 2023** or **Ubuntu 22.04**
4. Instance type: **t2.micro** (free tier eligible)
5. Configure Security Group:
   - Add rule: **HTTP** (Port 80)
   - Add rule: **Custom TCP** (Port 3000)
   - Add rule: **SSH** (Port 22)
6. Create/select key pair and launch

### Step 2: Connect to EC2
```bash
ssh -i your-key.pem ec2-user@your-ec2-public-ip
```

### Step 3: Install Node.js
```bash
# Update system
sudo yum update -y  # For Amazon Linux
# OR
sudo apt update && sudo apt upgrade -y  # For Ubuntu

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -  # Amazon Linux
# OR
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -  # Ubuntu

sudo yum install -y nodejs  # Amazon Linux
# OR
sudo apt install -y nodejs  # Ubuntu
```

### Step 4: Deploy Application
```bash
# Create app directory
mkdir ~/calculator-app
cd ~/calculator-app

# Upload files (from your local machine)
scp -i your-key.pem -r * ec2-user@your-ec2-public-ip:~/calculator-app/

# Back on EC2, install dependencies
npm install

# Start application
npm start
```

### Step 5: Run as Background Service (Optional)
```bash
# Install PM2
sudo npm install -g pm2

# Start app with PM2
pm2 start server.js --name "3d-calculator"

# Auto-start on reboot
pm2 startup
pm2 save
```

### Step 6: Configure Nginx (Optional - for port 80)
```bash
# Install Nginx
sudo yum install -y nginx  # Amazon Linux
# OR
sudo apt install -y nginx  # Ubuntu

# Configure Nginx
sudo nano /etc/nginx/conf.d/calculator.conf
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-ec2-public-ip;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Access Your Application
- Direct: `http://your-ec2-public-ip:3000`
- With Nginx: `http://your-ec2-public-ip`

## Keyboard Shortcuts
- **Numbers (0-9)**: Input numbers
- **Operators (+, -, *, /, %)**: Perform operations
- **Enter**: Calculate result
- **Escape**: Clear display
- **Backspace**: Delete last character

## Technologies Used
- HTML5
- CSS3 (Glassmorphism design)
- JavaScript
- Three.js (3D graphics)
- Node.js
- Express.js
