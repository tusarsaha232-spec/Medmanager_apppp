# MedTrack Pro - Complete Medical Stock Management System

A comprehensive full-stack medical stock tracking prototype featuring four interconnected portals: Manufacturer, Purchaser, Customer, and Intelligence. Built with HTML, CSS, JavaScript, Node.js, Express, and MySQL.

## 🌟 Features

### 🏭 Manufacturer Portal
- **Production Management**: Add and track medicine production with batch information
- **Distribution System**: Manage medicine distribution to purchasers with tracking
- **Raw Material Alerts**: Monitor inventory levels and get low stock alerts
- **Order Tracking**: Track all incoming orders and their status
- **Admin Dashboard**: Comprehensive analytics and user management
- **QR Code Generation**: Auto-generate QR codes for each medicine

### 🛒 Purchaser Portal
- **Authentication System**: Secure signup/login with role-based access
- **Stock Management**: Add medicines with description and more information fields
- **Expiry Tracking**: Monitor medicines expiring within 14 days
- **Low Stock Alerts**: Automatic alerts for medicines with stock < 10
- **SMS Alert System**: Simulated SMS notifications for critical alerts
- **Admin Panel**: User management, audit logs, and system controls
- **Business Analytics**: Colorful graphs showing stock trends and sales data

### 👤 Customer Portal
- **Medicine Search**: Find medicines across all registered shops
- **Real-time Availability**: Check stock levels and prices
- **Shop Comparison**: Compare prices, discounts, and distances
- **Booking System**: Book medicines for pickup
- **Search History**: Track previous searches
- **QR Code Scanner**: Scan medicine QR codes for detailed information

### 🧠 Intelligence Portal
- **Emergency SOS**: One-click emergency alert with GPS location
- **Health Records Locker**: Secure document storage for medical records
- **AI Health Assistant**: Chatbot for basic medical guidance
- **Real-time Tracking**: Live delivery and ambulance tracking
- **Emergency Contacts**: Quick access to hospitals and pharmacies
- **Location Services**: GPS integration for emergency services

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v14 or higher)
- **MySQL** (v8.0 or higher)
- **Git**
- **VS Code** (recommended)

### Step-by-Step Installation

#### 1. Install Required Software

**Install Node.js:**
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the LTS version
3. Run the installer and follow the setup wizard
4. Verify installation: Open Command Prompt and type `node --version`

**Install MySQL:**
1. Go to [mysql.com/downloads](https://dev.mysql.com/downloads/mysql/)
2. Download MySQL Community Server
3. Run the installer and set up root password
4. Remember your root password for later use
5. Verify installation: Open Command Prompt and type `mysql --version`

**Install Git:**
1. Go to [git-scm.com](https://git-scm.com/)
2. Download and install Git
3. Verify installation: Open Command Prompt and type `git --version`

**Install VS Code:**
1. Go to [code.visualstudio.com](https://code.visualstudio.com/)
2. Download and install VS Code
3. Install recommended extensions: Live Server, MySQL

#### 2. Set Up the Project

**Clone or Download the Project:**
```bash
# If you have the project files, skip this step
# Otherwise, create a new folder for your project
mkdir medtrack-pro
cd medtrack-pro
```

**Copy all the project files into your project folder**

#### 3. Install Dependencies

**Open VS Code:**
1. Open VS Code
2. File → Open Folder → Select your project folder
3. Open Terminal in VS Code: Terminal → New Terminal

**Install Node.js packages:**
```bash
npm install
```

This will install all required packages including:
- express
- mysql2
- bcryptjs
- cors
- ejs
- qrcode
- dotenv

#### 4. Set Up MySQL Database

**Create Database:**
1. Open MySQL Command Line Client or MySQL Workbench
2. Enter your root password
3. Run the following commands:

```sql
CREATE DATABASE medical_prototype;
USE medical_prototype;
```

**Import Database Schema:**
1. In VS Code, open the `database.sql` file
2. Copy all the content
3. Paste and run it in MySQL Command Line Client or MySQL Workbench

This will create all necessary tables and insert sample data.

#### 5. Configure Environment Variables

**Create .env file:**
1. In VS Code, create a new file called `.env` in the root folder
2. Add the following content:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=medical_prototype
PORT=3000
```

Replace `your_mysql_password_here` with your actual MySQL root password.

#### 6. Run the Application

**Start the server:**
```bash
npm start
```

You should see:
```
Server running on http://localhost:3000
Connected to MySQL database
Admin credentials: username=StartUp, password=16
```

**Open in Browser:**
1. Open your web browser
2. Go to `http://localhost:3000`
3. You should see the MedTrack Pro landing page with four panels

## 🔧 Usage Instructions

### Default Login Credentials

**Admin Access (All Panels):**
- Username: `StartUp`
- Password: `16`

**Purchaser Panel:**
- Create new account via signup
- Or use admin credentials above

**Intelligence Panel:**
- Create new account via signup
- Or use admin credentials above

### Testing the System

1. **Start with Landing Page**: Click on any of the four panels
2. **Manufacturer Portal**: Add medicines and track production
3. **Purchaser Portal**: Manage inventory and track expiry dates
4. **Customer Portal**: Search for medicines across shops
5. **Intelligence Portal**: Test emergency features and health records

## 📁 Project Structure

```
medtrack-pro/
├── frontend/                 # Frontend files
│   ├── index.html           # Landing page
│   ├── manufacturer.html    # Manufacturer portal
│   ├── purchaser.html       # Purchaser portal
│   ├── customer.html        # Customer portal
│   ├── intelligence.html    # Intelligence portal
│   ├── styles/              # CSS files
│   │   ├── main.css
│   │   ├── manufacturer.css
│   │   ├── purchaser.css
│   │   ├── customer.css
│   │   └── intelligence.css
│   └── js/                  # JavaScript files
│       ├── main.js
│       ├── manufacturer.js
│       ├── purchaser.js
│       ├── customer.js
│       └── intelligence.js
├── views/                   # EJS templates
│   └── medicine-details.ejs
├── server.js               # Main server file
├── database.sql           # Database schema
├── package.json           # Dependencies
├── .env                   # Environment variables
└── README.md             # This file
```

## 🌐 GitHub Hosting Instructions

### Step 1: Create GitHub Repository

1. **Go to GitHub.com** and sign in to your account
2. **Click "New"** to create a new repository
3. **Repository name**: `medtrack-pro` (or your preferred name)
4. **Description**: "Complete Medical Stock Management System"
5. **Make it Public** so others can view it
6. **Don't initialize** with README (we already have one)
7. **Click "Create repository"**

### Step 2: Upload Your Code to GitHub

**Open Terminal in VS Code** and run these commands:

```bash
# Initialize Git in your project folder
git init

# Add all files to Git
git add .

# Make your first commit
git commit -m "Initial commit - MedTrack Pro prototype"

# Add GitHub as remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/medtrack-pro.git

# Push to GitHub
git push -u origin main
```

If you get an error about 'main' branch, try:
```bash
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages (Optional)

1. **Go to your repository** on GitHub
2. **Click "Settings"** tab
3. **Scroll to "Pages"** section in the left sidebar
4. **Under "Source"**, select "Deploy from a branch"
5. **Choose "main"** branch and "/ (root)" folder
6. **Click "Save"**

**Note**: GitHub Pages only hosts static files. For the full-stack version with database, you'll need to deploy to services like Heroku, Railway, or Vercel.

### Step 4: Share Your Project

**Your repository URL will be:**
```
https://github.com/YOUR_USERNAME/medtrack-pro
```

**If you enabled GitHub Pages, your live site will be:**
```
https://YOUR_USERNAME.github.io/medtrack-pro
```

### Step 5: Make Repository Public

1. **Go to your repository** on GitHub
2. **Click "Settings"** tab
3. **Scroll to bottom** to "Danger Zone"
4. **Click "Change repository visibility"**
5. **Select "Make public"**
6. **Type repository name** to confirm
7. **Click "I understand, change repository visibility"**

## 🔧 Development Commands

```bash
# Start development server
npm start

# Start with auto-restart (if you have nodemon)
npm run dev

# Install new packages
npm install package-name

# Update packages
npm update
```

## 🎨 Customization

### Changing Colors
Edit the CSS custom properties in `frontend/styles/main.css`:
```css
:root {
  --primary-color: #4f46e5;
  --secondary-color: #10b981;
  --accent-color: #f59e0b;
}
```

### Adding New Features
1. **Frontend**: Add HTML structure and JavaScript functionality
2. **Backend**: Add new routes in `server.js`
3. **Database**: Add new tables or columns in `database.sql`

### Database Configuration
Update `.env` file with your database credentials:
```env
DB_HOST=your_host
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
```

## 🔒 Security Features

- **Role-based Access Control**: Admin, Manager, Employee roles
- **Session Management**: Auto-logout after 15 minutes of inactivity
- **Password Hashing**: Secure password storage with bcrypt
- **Input Validation**: Server-side validation for all forms
- **Audit Trail**: Complete logging of all user actions
- **SQL Injection Protection**: Parameterized queries

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop computers** (1200px+)
- **Tablets** (768px - 1024px)
- **Mobile phones** (320px - 768px)

## 🚀 Advanced Features

### QR Code System
- **Auto-generation** for each medicine
- **Type-specific icons** in QR codes (tablet, capsule, etc.)
- **Color-coded borders** (green=safe, yellow=low stock, red=expired)
- **Smart links** with medicine details and stock info

### AI Health Assistant
- **Symptom checker** with basic medical guidance
- **Medicine information** and interaction warnings
- **Emergency detection** and automatic SOS triggering

### Real-time Tracking
- **GPS integration** for emergency services
- **Live delivery tracking** with ETA updates
- **Interactive maps** for shop locations

### Business Analytics
- **Stock trend graphs** with colorful visualizations
- **Sales analytics** by medicine type
- **Expiry predictions** and alerts
- **Keyboard shortcuts** for stock management

## 🐛 Troubleshooting

### Common Issues

**1. Database Connection Failed**
- Check MySQL is running
- Verify credentials in `.env` file
- Ensure database exists

**2. Port Already in Use**
- Change PORT in `.env` file
- Kill existing processes: `npx kill-port 3000`

**3. Node Modules Missing**
- Run `npm install` again
- Delete `node_modules` folder and run `npm install`

**4. Git Push Failed**
- Check repository URL is correct
- Ensure you have push permissions
- Try: `git remote -v` to verify remote URL

### Reset Application Data
To reset all data and start fresh:
```sql
DROP DATABASE medical_prototype;
CREATE DATABASE medical_prototype;
-- Then run database.sql again
```

## 📞 Support

For questions or issues:
1. Check this README file
2. Review the code comments in JavaScript files
3. Test in different browsers
4. Check browser developer tools for errors

## 🔄 Updates and Versions

### Current Version: 2.0.0
- **Full-stack implementation** with Node.js and MySQL
- **Four complete portals** (Manufacturer, Purchaser, Customer, Intelligence)
- **Advanced QR code system** with type-specific designs
- **AI health assistant** with emergency features
- **Real-time tracking** and GPS integration
- **Comprehensive business analytics**

### Planned Features
- **Real SMS integration** (Twilio)
- **Google Maps integration** for shop locations
- **Email notifications** for alerts
- **Mobile app** (React Native)
- **Advanced AI features** with machine learning

## 📄 License

This is a prototype/demo application for educational and demonstration purposes. Feel free to use and modify as needed.

## 🎉 Conclusion

MedTrack Pro is a comprehensive medical stock management system that demonstrates modern full-stack web development with advanced features like QR codes, AI assistance, emergency services, and real-time tracking. The application is production-ready for demonstration purposes and can be easily extended with additional features.

**Key Highlights:**
- ✅ **Complete full-stack architecture**
- ✅ **Four interconnected portals**
- ✅ **Advanced security features**
- ✅ **Real-time data synchronization**
- ✅ **Mobile-responsive design**
- ✅ **Professional UI/UX**
- ✅ **Easy GitHub deployment**

Happy coding! 🚀

---

**Need Help?** 
- 📧 Email: support@medtrackpro.com
- 🌐 Website: https://medtrackpro.com
- 📱 Phone: +1-555-MEDTRACK