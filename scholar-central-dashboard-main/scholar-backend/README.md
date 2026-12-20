# 🚀 Scholar Central Backend API

A robust, scalable backend API for the Scholar Central School Management System built with Node.js, Express, and Sequelize ORM.

## 🌟 Features

- **🔐 JWT Authentication** - Secure token-based authentication
- **🛡️ Role-Based Access Control** - Granular permissions for different user roles
- **📊 SQLite Database** - Lightweight, file-based database for development
- **🔄 RESTful API** - Clean, standardized API endpoints
- **📝 Input Validation** - Comprehensive request validation
- **🛠️ Error Handling** - Centralized error management
- **🔒 Security** - CORS, Helmet, and other security middleware
- **📈 Logging** - Request logging and monitoring

## 🛠️ Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Sequelize** - Object-relational mapping
- **SQLite** - Lightweight database
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security middleware
- **morgan** - HTTP request logger
- **cors** - Cross-origin resource sharing

## 🚀 Quick Start

### **Prerequisites**
- Node.js 18+
- npm or yarn

### **1. Install Dependencies**
   ```bash
   npm install
   ```

### **2. Environment Setup**
   ```bash
# Copy environment file
cp .env.example .env

   # Edit .env with your configuration
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=24h
   ```

### **3. Start the Server**
   ```bash
# Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start

# Initialize database only
node start.js
```

### **4. Verify Installation**
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## 📁 Project Structure

```
scholar-backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # Database configuration
│   │   └── jwt.js        # JWT configuration
│   ├── controllers/      # Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── studentController.js
│   │   ├── teacherController.js
│   │   ├── classController.js
│   │   ├── attendanceController.js
│   │   ├── gradeController.js
│   │   └── noticeController.js
│   ├── middleware/       # Custom middleware
│   │   └── auth.js       # Authentication & authorization
│   ├── models/           # Database models
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Teacher.js
│   │   ├── Class.js
│   │   ├── Attendance.js
│   │   ├── Grade.js
│   │   ├── Notice.js
│   │   └── index.js      # Model associations
│   ├── routes/           # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── teacherRoutes.js
│   │   ├── classRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── gradeRoutes.js
│   │   └── noticeRoutes.js
│   └── app.js            # Express application setup
├── database/             # SQLite database files
├── .env                  # Environment variables
├── package.json          # Dependencies and scripts
├── server.js             # Server entry point
└── start.js              # Database initialization
```

## 🔑 Default Admin Account

- **Email**: admin@example.com
- **Password**: admin123
- **Role**: Admin (Full system access)

## 📚 API Endpoints

### **Base URL**: `http://localhost:5000`

### **Health Check**
- `GET /health` - Server health status

### **Authentication**
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### **User Management** (Admin only)
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### **Student Management**
- `GET /api/students` - List all students
- `POST /api/students` - Create student (Admin only)
- `GET /api/students/:id` - Get student details
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student (Admin only)

### **Teacher Management**
- `GET /api/teachers` - List all teachers
- `POST /api/teachers` - Create teacher (Admin only)
- `GET /api/teachers/:id` - Get teacher details
- `PUT /api/teachers/:id` - Update teacher
- `DELETE /api/teachers/:id` - Delete teacher (Admin only)

### **Class Management**
- `GET /api/classes` - List all classes
- `POST /api/classes` - Create class (Admin only)
- `GET /api/classes/:id` - Get class details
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
- User management (CRUD)
- System configuration
- All operations on all entities

### **Teacher Role**
- Manage assigned classes
- Mark attendance for assigned classes
- Assign and update grades for assigned students
- Post notices for assigned classes
- View student information for assigned classes

### **Student Role**
- View personal information
- Check own attendance records
- View own grades and results
- Access relevant notices

### **Parent Role**
- View child's information
- Check child's attendance and grades
- Access relevant notices
- Communication features

## 🗄️ Database Models

### **User Model**
```javascript
{
  id: number,
  name: string,
  email: string (unique),
  password: string (hashed),
  role: 'Admin' | 'Teacher' | 'Student' | 'Parent',
  isActive: boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### **Student Model**
```javascript
{
  id: number,
  userId: number (foreign key),
  classId: number (foreign key),
  name: string,
  rollNumber: string,
  class: string,
  section: string,
  dateOfBirth: Date,
  gender: 'Male' | 'Female' | 'Other',
  address: string,
  phone: string,
  emergencyContact: string,
  isActive: boolean
}
```

### **Teacher Model**
```javascript
{
  id: number,
  userId: number (foreign key),
  name: string,
  employeeId: string,
  subject: string,
  qualification: string,
  experience: number,
  phone: string,
  address: string,
  joiningDate: Date,
  isActive: boolean
}
```

### **Class Model**
```javascript
{
  id: number,
  teacherId: number (foreign key),
  name: string,
  grade: number,
  section: string,
  capacity: number,
  academicYear: string,
  isActive: boolean
}
```

### **Attendance Model**
```javascript
{
  id: number,
  studentId: number (foreign key),
  date: Date,
  status: 'Present' | 'Absent' | 'Late' | 'Half Day',
  remarks: string,
  markedBy: number (foreign key),
  markedAt: Date
}
```

### **Grade Model**
```javascript
{
  id: number,
  studentId: number (foreign key),
  teacherId: number (foreign key),
  subject: string,
  marks: number,
  maxMarks: number,
  examType: 'Mid Term' | 'Final Term' | 'Unit Test' | 'Assignment' | 'Project',
  examDate: Date,
  remarks: string,
  academicYear: string,
  semester: 'First' | 'Second' | 'Third' | 'Fourth'
}
```

### **Notice Model**
```javascript
{
  id: number,
  createdBy: number (foreign key),
  title: string,
  description: string,
  priority: 'Low' | 'Medium' | 'High' | 'Urgent',
  targetAudience: 'All' | 'Students' | 'Teachers' | 'Parents' | 'Admin',
  isPublished: boolean,
  publishedAt: Date,
  expiresAt: Date,
  attachments: string
}
```

## 🔐 Authentication & Authorization

### **JWT Token Structure**
```javascript
{
  "id": "user_id",
  "email": "user_email",
  "role": "user_role",
  "iat": "issued_at",
  "exp": "expiration_time"
}
```

### **Middleware Usage**
```javascript
// Protect route with authentication
app.get('/protected', authenticateToken, (req, res) => {
  // Route logic
});

// Protect route with role requirement
app.get('/admin-only', authenticateToken, isAdmin, (req, res) => {
  // Admin only logic
});

// Protect route with permission requirement
app.get('/student-data', authenticateToken, canAccessStudent, (req, res) => {
  // Student data access logic
});
```

## 🛡️ Security Features

### **Password Security**
- bcryptjs hashing with salt rounds
- Minimum password requirements
- Secure password comparison

### **JWT Security**
- Configurable expiration time
- Secure secret key
- Token validation middleware

### **API Security**
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- Rate limiting (configurable)

### **Database Security**
- SQL injection prevention via Sequelize
- Parameterized queries
- Input validation before database operations

## 🔧 Configuration

### **Environment Variables**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_NAME=scholar_central.db
DB_PATH=./database/

# JWT Configuration
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=24h

# Default Admin Account
DEFAULT_ADMIN_EMAIL=admin@example.com
DEFAULT_ADMIN_PASSWORD=admin123
DEFAULT_ADMIN_NAME=System Administrator
```

### **Database Configuration**
```javascript
// src/config/database.js
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database/scholar_central.db'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
});
```

## 🚀 Development

### **Available Scripts**
```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Initialize database
node start.js

# Test database connection
node -e "require('./src/config/database').testConnection()"
```

### **Database Management**
```bash
# Reset database
rm database/scholar_central.db
node start.js

# View database schema
sqlite3 database/scholar_central.db ".schema"

# Interactive database shell
sqlite3 database/scholar_central.db
```

### **Logging**
- Development: Detailed console logging
- Production: Minimal logging for performance
- Request logging with Morgan middleware
- Error logging with stack traces

## 🧪 Testing

### **API Testing with curl**
```bash
# Health check
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Get users (with auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/users

# Create student
curl -X POST http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","role":"Student"}'
```

### **Database Testing**
```bash
# Test connection
node -e "require('./src/config/database').testConnection()"

# View tables
sqlite3 database/scholar_central.db ".tables"

# View data
sqlite3 database/scholar_central.db "SELECT * FROM users;"
```

## 📦 Deployment

### **Production Setup**
```bash
# Set environment
export NODE_ENV=production

# Install production dependencies
npm install --production

# Start server
npm start

# Use PM2 for process management
pm2 start server.js --name "scholar-central-backend"
```

### **Environment Variables for Production**
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your_production_secret_key
JWT_EXPIRES_IN=24h
```

### **Database for Production**
- Consider using PostgreSQL or MySQL for production
- Update database configuration in `src/config/database.js`
- Set up proper database backups
- Configure connection pooling

## 🐛 Troubleshooting

### **Common Issues**

#### **Server won't start**
```bash
# Check if port is in use
netstat -an | grep :5000

# Check Node.js version
node --version

# Check dependencies
npm list
```

#### **Database connection failed**
```bash
# Check database file permissions
ls -la database/

# Test database connection
node -e "require('./src/config/database').testConnection()"

# Recreate database
rm database/scholar_central.db
node start.js
```

#### **JWT errors**
```bash
# Check JWT secret in .env
cat .env | grep JWT_SECRET

# Verify token format
# Token should be: Bearer <token>
```

#### **CORS issues**
- Check CORS configuration in `src/app.js`
- Verify frontend origin
- Check browser console for CORS errors

### **Debug Mode**
```bash
# Enable debug logging
DEBUG=* npm run dev

# Enable Sequelize logging
NODE_ENV=development npm run dev
```

## 📈 Performance

### **Optimization Tips**
- Use database indexes for frequently queried fields
- Implement pagination for large datasets
- Use database transactions for complex operations
- Implement caching for static data
- Monitor database query performance

### **Monitoring**
- Request/response logging
- Database query logging
- Error tracking
- Performance metrics

## 🔄 API Versioning

The API currently uses version 1. Future versions can be implemented by:
- Adding version prefix to routes (`/api/v2/...`)
- Maintaining backward compatibility
- Documenting breaking changes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Follow coding standards
4. Add tests for new features
5. Submit a pull request

### **Coding Standards**
- Use async/await with try/catch
- Follow RESTful API conventions
- Add proper error handling
- Include input validation
- Write meaningful comments
- Use consistent naming conventions

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

- Check the main project README
- Review inline code comments
- Open an issue on GitHub
- Check the troubleshooting section

---

**🚀 Scholar Central Backend** - Powering the future of school management
