-- Campus360 / Scholar Central database schema
-- Mirrors the Sequelize models in src/models (SQLite dialect; MySQL notes inline).
-- Column names match the model `field` mappings (camelCase where the model has no mapping).

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- users
CREATE TABLE users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(100) NOT NULL CHECK (length(name) >= 2),
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,                       -- bcrypt hash
    role        TEXT NOT NULL DEFAULT 'Student'
                CHECK (role IN ('Admin','Teacher','Student','Parent')),
    isActive    BOOLEAN NOT NULL DEFAULT 1,
    lastLogin   DATETIME,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------- teachers
CREATE TABLE teachers (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    userId         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name           VARCHAR(100) NOT NULL,
    employeeId     VARCHAR(20)  NOT NULL UNIQUE,
    subject        VARCHAR(50)  NOT NULL,
    qualification  VARCHAR(100),
    experience     INTEGER NOT NULL DEFAULT 0 CHECK (experience >= 0),   -- years
    phone          VARCHAR(15),
    address        TEXT,
    joiningDate    DATE NOT NULL DEFAULT CURRENT_DATE,
    isActive       BOOLEAN NOT NULL DEFAULT 1,
    createdAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_teachers_user ON teachers(userId);

-- -------------------------------------------------------------- classes
CREATE TABLE classes (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    teacherId     INTEGER REFERENCES teachers(id) ON DELETE SET NULL,   -- class teacher
    name          VARCHAR(20) NOT NULL UNIQUE,
    grade         INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 12),
    section       VARCHAR(5)  NOT NULL,
    capacity      INTEGER NOT NULL DEFAULT 40 CHECK (capacity BETWEEN 1 AND 100),
    academicYear  VARCHAR(9)  NOT NULL DEFAULT '2024-2025',
    isActive      BOOLEAN NOT NULL DEFAULT 1,
    createdAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_classes_teacher ON classes(teacherId);

-- ------------------------------------------------------------- students
CREATE TABLE students (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    userId            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    classId           INTEGER REFERENCES classes(id) ON DELETE SET NULL,
    name              VARCHAR(100) NOT NULL,
    rollNumber        VARCHAR(20)  NOT NULL UNIQUE,
    class             VARCHAR(10)  NOT NULL,        -- denormalised label (model: className)
    section           VARCHAR(5)   NOT NULL,
    dateOfBirth       DATE NOT NULL,
    gender            TEXT NOT NULL CHECK (gender IN ('Male','Female','Other')),
    address           TEXT,
    phone             VARCHAR(15),
    emergencyContact  VARCHAR(15),
    isActive          BOOLEAN NOT NULL DEFAULT 1,
    createdAt         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_students_user  ON students(userId);
CREATE INDEX        idx_students_class ON students(classId);

-- ----------------------------------------------------------- attendance
CREATE TABLE attendance (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id  INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    date        DATE NOT NULL,
    status      TEXT NOT NULL DEFAULT 'Present'
                CHECK (status IN ('Present','Absent','Late','Half Day')),
    remarks     TEXT,
    marked_by   INTEGER NOT NULL REFERENCES users(id),
    marked_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, date)
);
CREATE INDEX idx_attendance_date ON attendance(date);

-- --------------------------------------------------------------- grades
CREATE TABLE grades (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id     INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    teacher_id     INTEGER NOT NULL REFERENCES teachers(id),
    subject        VARCHAR(50) NOT NULL,
    marks          DECIMAL(5,2) NOT NULL CHECK (marks BETWEEN 0 AND 100),
    max_marks      DECIMAL(5,2) NOT NULL DEFAULT 100 CHECK (max_marks >= 1),
    exam_type      TEXT NOT NULL
                   CHECK (exam_type IN ('Mid Term','Final Term','Unit Test','Assignment','Project')),
    exam_date      DATE NOT NULL,
    remarks        TEXT,
    academic_year  VARCHAR(9) NOT NULL DEFAULT '2024-2025',
    semester       TEXT CHECK (semester IN ('First','Second','Third','Fourth')),
    createdAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, subject, exam_type, exam_date)
);
CREATE INDEX idx_grades_teacher ON grades(teacher_id);

-- -------------------------------------------------------------- notices
CREATE TABLE notices (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    createdBy       INTEGER NOT NULL REFERENCES users(id),
    title           VARCHAR(200) NOT NULL CHECK (length(title) >= 5),
    description     TEXT NOT NULL,
    priority        TEXT NOT NULL DEFAULT 'Medium'
                    CHECK (priority IN ('Low','Medium','High','Urgent')),
    targetAudience  TEXT NOT NULL DEFAULT 'All'
                    CHECK (targetAudience IN ('All','Students','Teachers','Parents','Admin')),
    isPublished     BOOLEAN NOT NULL DEFAULT 0,
    publishedAt     DATETIME,
    expiresAt       DATETIME,
    attachments     TEXT,                                    -- JSON array of file paths/URLs
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_notices_published ON notices(isPublished, publishedAt);

-- ------------------------------------------- proposed addition (no model yet)
-- The 'Parent' role exists but nothing links a parent user to their children.
CREATE TABLE parent_students (
    parentUserId  INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    studentId     INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    relationship  VARCHAR(20),                               -- Mother, Father, Guardian...
    PRIMARY KEY (parentUserId, studentId)
);

-- MySQL: replace AUTOINCREMENT with AUTO_INCREMENT, drop PRAGMA, use ENUM(...)
-- in place of TEXT + CHECK, and DATETIME ... ON UPDATE CURRENT_TIMESTAMP for updatedAt.
