# File Uploader

A Google Drive-like file management application built with Node.js, Express, and PostgreSQL. Upload, organize, and share files with secure folder-based organization and cloud storage integration.

## 🚀 Features

### User Authentication

- **Secure Registration & Login** - Password hashing with built-in authentication
- **Session Management** - Persistent sessions stored in PostgreSQL using Prisma
- **Protected Routes** - Role-based access control for user content

### File Management

- **Cloud Storage Integration** - Files stored securely on Cloudinary
- **Multi-file Upload** - Upload multiple files simultaneously
- **File Operations**:
  - Upload files to folders or root directory
  - Download files with original filenames preserved
  - Rename files with live updates
  - Delete files (removes from both database and cloud storage)
  - Move files between folders

### Folder Organization

- **Hierarchical Folder Structure** - Create nested folders for organized storage
- **Folder Operations**:
  - Create new folders with custom names
  - Rename folders
  - Delete folders (with automatic file cleanup)
  - Navigate through folder hierarchy with breadcrumb navigation
- **Smart File Display** - View folder contents with file metadata (size, upload date)

### Sharing & Collaboration

- **Shareable Links** - Generate secure, time-limited share links for folders
- **Anonymous Access** - Share links work without requiring recipient login
- **Link Expiration** - Automatically expire share links after set duration (default: 7 days)
- **UUID-based Tokens** - Cryptographically secure share URLs

## 🛠️ Tech Stack

**Backend:**

- Node.js & Express.js
- PostgreSQL database
- Prisma ORM
- Passport.js (Local Strategy)
- Express Session with Prisma Store

**Frontend:**

- EJS templating engine
- Vanilla JavaScript
- CSS3 with responsive design

**File Storage:**

- Cloudinary cloud storage
- Multer to store files in memory and retrieving relevant file data

**Validation:**

- Express Validator

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- Cloudinary account (free tier available)

## ⚙️ Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/JamiePham001/file_uploader.git
   cd file_uploader
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:

   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/file_uploader"
   SESSION_SECRET="your-secret-key-here"
   CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
   CLOUDINARY_API_KEY="your-cloudinary-api-key"
   CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
   ```

4. **Run database migrations**

   ```bash
   npx prisma migrate dev
   ```

5. **Generate Prisma Client**

   ```bash
   npx prisma generate
   ```

6. **Start the application**

   ```bash
   node app.js
   # or with auto-restart
   node app.js --watch
   ```

7. **Access the application**

   Open your browser and navigate to `http://localhost:3000`

## 📁 Project Structure

```
file_uploader/
├── controllers/
│   ├── index.js        # Main app controllers
│   ├── folder.js       # Folder-specific operations
│   └── upload.js       # File upload handling
├── models/
│   ├── prisma.js       # Prisma client instance
│   └── queries.js      # Database queries
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── migrations/     # Database migrations
├── public/
│   ├── htmlScripts.js  # Client-side JavaScript
│   ├── shareScripts.js # Share page scripts
│   ├── scripts.js      # Utility functions
│   └── styles.css      # Application styles
├── routes/
│   ├── index.js        # Main routes
│   ├── folders.js      # Folder routes
│   └── multer.js       # Upload routes
├── views/
│   ├── index.ejs       # Home/root directory view
│   ├── folderContents.ejs  # Folder view
│   ├── folderShare.ejs # Shared folder view
│   ├── fileInfo.ejs    # File details view
│   ├── login.ejs       # Login page
│   ├── register.ejs    # Registration page
│   └── partials/       # Reusable view components
├── app.js              # Application entry point
└── package.json        # Dependencies
```

## 🗄️ Database Schema

**User** - Stores user accounts

- `id`, `username`, `passwordHash`, `createdAt`

**folder** - Hierarchical folder structure

- `id`, `name`, `parentId`, `ownerId`, `createdAt`

**file** - File metadata and cloud references

- `id`, `name`, `uid`, `folderId`, `ownerId`, `size`, `cloudData`, `createdAt`

**ShareLink** - Time-limited share tokens

- `id` (UUID), `folderId`, `createdBy`, `expiresAt`, `createdAt`

**Session** - User session data

- `id`, `sid`, `data`, `expiresAt`

## 🔐 Security Features

- Password hashing with secure algorithms
- Session-based authentication
- CSRF protection through session validation
- Ownership verification for all file/folder operations
- SQL injection prevention via Prisma ORM
- Secure file storage on Cloudinary

## 🌐 API Routes

### Authentication

- `GET /register` - Registration page
- `POST /register` - Create new account
- `GET /login` - Login page
- `POST /login` - Authenticate user
- `GET /logout` - End session

### Files

- `GET /:fileId` - View file details
- `POST /file/rename/:id` - Rename file
- `POST /file/delete/:id` - Delete file
- `GET /file/download/:id` - Download file
- `POST /file/move/:id` - Move file to folder

### Folders

- `GET /folder/:id` - View folder contents
- `POST /folder/create` - Create new folder
- `POST /folder/rename/:id` - Rename folder
- `POST /folder/delete/:id` - Delete folder
- `GET /folder/:id/share` - Generate share link (returns JSON)

### Sharing

- `GET /share/:token` - Access shared folder (public, no auth required)

### Upload

- `POST /upload` - Upload files (supports multiple files)

## 📝 Usage Examples

### Creating a Folder

1. Click the "New" button
2. Select "Create Folder"
3. Enter folder name
4. Folder appears in current directory

### Uploading Files

1. Click "New" → "Upload Files"
2. Select one or multiple files
3. Files are uploaded to current folder
4. page refreshes on completion

### Sharing a Folder

1. Click the three-dot menu on any folder
2. Select "Share"
3. Share link is generated with 7-day expiration
4. Copy and send the link to anyone
5. Recipients can view contents without logging in

## 👤 Author

Built as part of The Odin Project curriculum

## 🔗 Links

- Repository: [https://github.com/JamiePham001/file_uploader](https://github.com/JamiePham001/file_uploader)
- Issues: [https://github.com/JamiePham001/file_uploader/issues](https://github.com/JamiePham001/file_uploader/issues)

install command list:
npm init -y
npm install express express-session pg passport passport-local ejs express-validator
npm install prisma @types/node @types/pg --save-dev
npm install @prisma/client @prisma/adapter-pg pg dotenv
npm install multer
npx prisma init

npx prisma generate
