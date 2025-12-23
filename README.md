# 📅 Appointment Booking System
# Youtube Link of Working of the Demo - https://youtu.be/9w705obYCD0.

A full-stack appointment booking application with admin panel and user portal.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (v4.4+)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/appointment-booking-system.git
cd appointment-booking-system
```

2. **Install dependencies**
```bash
cd odoo/backend
npm install
```

3. **Create `.env` file** in `odoo/backend/` directory:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/appointment-booking
JWT_SECRET=your_secret_key_change_this
CORS_ORIGIN=http://localhost:5500,http://127.0.0.1:5500
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

4. **Start MongoDB**
```bash
mongod
```

5. **Start backend server**
```bash
npm run dev
```

6. **Start frontend** (choose one):
   - VS Code: Right-click HTML file → "Open with Live Server"
   - Python: `cd odoo && python -m http.server 5500`
   - Node: `npx http-server odoo -p 5500`

### Access the Application

- **Admin Signup:** http://localhost:5500/admin/pages/signup.html
- **Admin Login:** http://localhost:5500/admin/pages/login.html
- **User Portal:** http://localhost:5500/user/pages/index.html

## 📖 Usage

### Admin
1. Create account at `/admin/pages/signup.html`
2. Login and create services
3. Publish services to make them visible to users
4. Manage bookings from the admin panel

### User
1. Browse services at `/user/pages/index.html`
2. Select a service and book an appointment
3. Complete payment (if required)
4. Manage bookings at `/user/pages/my-bookings.html`

## 📁 Project Structure

```
odoo/
├── admin/          # Admin panel (HTML, CSS, JS)
├── user/           # User portal (HTML, CSS, JS)
└── backend/        # Node.js backend
    ├── controllers/
    ├── models/
    ├── routes/
    └── server.js
```

## 🔧 Troubleshooting

**MongoDB connection error:**
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`

**CORS error:**
- Add your frontend URL to `CORS_ORIGIN` in `.env`
- Restart backend server

**Port already in use:**
- Change `PORT` in `.env` or kill existing process

## 📧 Support

For issues, create a GitHub issue or contact:kumar.cse24@cmrit.ac.in
---

harsh-adarsh-awanish
