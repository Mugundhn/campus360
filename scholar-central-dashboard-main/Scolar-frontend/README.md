# 🎓 Scholar Central - School Management System

A comprehensive, full-stack school management system built with React, TypeScript, and Node.js. Scholar Central provides a modern, role-based platform for managing all aspects of school operations including student management, attendance tracking, grade management, and more.

![Scholar Central](https://img.shields.io/badge/Scholar-Central-blue?style=for-the-badge&logo=graduation-cap)
![React](https://img.shields.io/badge/React-18.2.0-blue?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat&logo=node.js)
![SQLite](https://img.shields.io/badge/SQLite-3-blue?style=flat&logo=sqlite)

## 🌟 Features

### 🔐 **Authentication & Security**
- JWT-based authentication system
- Role-based access control (Admin, Teacher, Student, Parent)
- Secure password hashing with bcrypt
- Protected routes and middleware

### 👥 **User Management**
- Multi-role user system
- User profile management
- Role-based permissions
- Account activation/deactivation

### 🎓 **Student Management**
- Complete student profiles
- Class assignments
- Roll number management
- Emergency contact information

### 👨‍🏫 **Teacher Management**
- Teacher profiles and qualifications
- Subject assignments
- Class assignments
- Experience tracking

### 🏫 **Class Management**
- Class creation and configuration
- Student enrollment
- Capacity management
- Academic year tracking

### 📅 **Attendance System**
- Daily attendance tracking
- Multiple status options (Present, Absent, Late, Half Day)
- Teacher-based attendance marking
- Attendance reports

### 📊 **Grade Management**
- Subject-based grading
- Multiple exam types
- Grade tracking and updates
- Academic performance monitoring

### 📢 **Notice Board**
- School announcements
- Priority-based notices
- Target audience filtering
- Expiration management

### 🎨 **Modern UI/UX**
- Responsive design for all devices
- Beautiful, intuitive interface
- Dark/light theme support
- Accessible components

## 🛠️ Tech Stack

### **Frontend**
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Beautiful, accessible components
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Axios** - HTTP client for API calls

### **Backend**
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Sequelize** - Object-relational mapping
- **SQLite** - Lightweight database
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### **Development Tools**
- **Vite** - Fast build tool
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Development server

## 🚀 Quick Start

### **Prerequisites**
- Node.js 18+ 
- npm or yarn
- Git

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd scholar-central-dashboard-main
```

### **2. Install Frontend Dependencies**
```bash
npm install
```

### **3. Install Backend Dependencies**
```bash
cd scholar-backend
npm install
```

### **4. Environment Setup**
```bash
# Copy environment file
cp env.example .env

# Edit .env with your configuration
# The default values should work for development
```

### **5. Start the Backend**
```bash
# From the scholar-backend directory
npm start
# or
node start-server.js
```

The backend will start at `http://localhost:5000`

### **6. Start the Frontend**
```bash
# From the root directory
npm run dev
```

The frontend will start at `http://localhost:5173`

### **7. Access the Application**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Default Admin**: admin@example.com / admin123

## 📁 Project Structure

```
scholar-central-dashboard-main/
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   │   ├── auth/                # Authentication components
│   │   ├── ui/                  # Base UI components
│   │   └── ...                  # Other component categories
│   ├── pages/                   # Page components
│   │   ├── admin/               # Admin pages
│   │   ├── teacher/             # Teacher pages
│   │   ├── student/             # Student pages
│   │   └── parent/              # Parent pages
│   ├── services/                # API services
│   ├── hooks/                   # Custom React hooks
│   └── lib/                     # Utility functions
├── scholar-backend/              # Backend API
│   ├── src/
│   │   ├── config/              # Database & JWT configuration
│   │   ├── controllers/         # Business logic
│   │   ├── middleware/          # Authentication & authorization
│   │   ├── models/              # Database models
│   │   └── routes/              # API endpoints
│   ├── database/                # SQLite database files
│   └── server.js                # Main server file
└── README.md                    # This file
```

## 🔑 Default Accounts

### **Admin Account**
- **Email**: admin@example.com
- **Password**: admin123
- **Role**: Full system access

## 📚 API Documentation

### **Base URL**: `http://localhost:5000`

### **Authentication Endpoints**
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### **User Management**
- `GET /api/users` - List all users (Admin only)
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### **Student Management**
- `GET /api/students` - List all students
- `POST /api/students` - Create student (Admin only)
- `GET /api/students/:id` - Get student details
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student (Admin only)

### **Teacher Management**
- `GET /api/teachers` - List all teachers
- `POST /api/teachers` - Create teacher (Admin only)
- `PUT /api/teachers/:id` - Update teacher
- `DELETE /api/teachers/:id` - Delete teacher (Admin only)

### **Class Management**
- `GET /api/classes` - List all classes
- `POST /api/classes` - Create class (Admin only)
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class (Admin only)

### **Attendance Management**
- `POST /api/attendance` - Mark attendance (Teacher)
- `GET /api/attendance/student/:id` - Get student attendance
- `GET /api/attendance/class/:id` - Get class attendance

### **Grade Management**
- `POST /api/grades` - Assign grade (Teacher)
- `GET /api/grades/student/:id` - Get student grades
- `PUT /api/grades/:id` - Update grade (Teacher)

### **Notice Management**
- `POST /api/notices` - Post notice (Admin/Teacher)
- `GET /api/notices` - Get all notices

## 🔒 Role-Based Access Control

### **Admin Role**
- Full system access
- User management
- System configuration
- All CRUD operations

### **Teacher Role**
- Manage assigned classes
- Mark attendance
- Assign and update grades
- Post notices for classes
- View student information

### **Student Role**
- View personal information
- Check attendance records
- View grades and results
- Access relevant notices

### **Parent Role**
- View child's information
- Check attendance and grades
- Access relevant notices
- Communication features

## 🎨 UI Components

The system uses a comprehensive set of UI components built with Shadcn/ui:

- **Layout Components**: Cards, Navigation, Sidebars
- **Form Components**: Inputs, Buttons, Selects, Checkboxes
- **Data Display**: Tables, Charts, Progress bars
- **Feedback**: Toasts, Alerts, Modals
- **Navigation**: Breadcrumbs, Tabs, Pagination

## 🚀 Development

### **Frontend Development**
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### **Backend Development**
```bash
# Start development server
npm run dev

# Start production server
npm start

# Initialize database
node start.js
```

### **Database Management**
```bash
# The SQLite database is automatically created
# Database file: scholar-backend/database/scholar_central.db

# To reset the database:
rm scholar-backend/database/scholar_central.db
node scholar-backend/start.js
```

## 🧪 Testing

### **API Testing**
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### **Frontend Testing**
```bash
# Run tests (if configured)
npm test

# Run tests in watch mode
npm run test:watch
```

## 📦 Deployment

### **Frontend Deployment**
```bash
# Build the application
npm run build

# Deploy the dist/ folder to your hosting service
# (Netlify, Vercel, AWS S3, etc.)
```

### **Backend Deployment**
```bash
# Set NODE_ENV=production
# Update database configuration for production
# Use PM2 or similar process manager
pm2 start server.js --name "scholar-central-backend"
```

## 🔧 Configuration

### **Environment Variables**

#### **Frontend (.env)**
```env
REACT_APP_API_URL=http://localhost:5000
```

#### **Backend (.env)**
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
```

### **Database Configuration**
The system uses SQLite by default for development. For production, you can modify the database configuration in `scholar-backend/src/config/database.js`.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### **Development Guidelines**
- Follow TypeScript best practices
- Use meaningful commit messages
- Add proper error handling
- Include input validation
- Write clean, readable code
- Add comments for complex logic

## 🐛 Troubleshooting

### **Common Issues**

#### **Backend won't start**
- Check if port 5000 is available
- Verify all dependencies are installed
- Check database file permissions

#### **Frontend can't connect to backend**
- Ensure backend is running on port 5000
- Check CORS configuration
- Verify API_BASE_URL in frontend

#### **Database errors**
- Delete and recreate database file
- Check model associations
- Verify foreign key constraints

#### **Authentication issues**
- Clear localStorage
- Check JWT token expiration
- Verify backend JWT_SECRET

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Shadcn/ui** - Beautiful UI components
- **Tailwind CSS** - Utility-first CSS framework
- **React Team** - Amazing frontend framework
- **Node.js Community** - Robust backend runtime

## 📞 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

## 🚀 Future Enhancements

- [ ] Real-time notifications (WebSocket)
- [ ] File upload system
- [ ] Advanced reporting and analytics
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Advanced search and filtering
- [ ] Bulk operations
- [ ] Email notifications
- [ ] SMS integration
- [ ] Advanced role permissions

---

**🎓 Scholar Central** - Empowering Education Through Technology

*Built with ❤️ for better school management*
