# Image Generator

A full-stack web application that generates beautiful images from text descriptions. Built with React, Node.js, Express, MySQL, and Docker.

**NO API KEY NEEDED!** Uses Lorem Picsum for beautiful random photos. 100% FREE and unlimited!

## Features

- **Image Generation**: Generate beautiful images - NO API KEY NEEDED!
- **User Authentication**: Secure JWT-based authentication system
- **Image Gallery**: Public gallery to explore community creations
- **Personal Collection**: Save and manage your generated images
- **Real-time Updates**: WebSocket integration for live generation progress
- **Responsive Design**: Beautiful UI with Google Material Design colors
- **Dockerized**: Complete containerization for easy deployment
- **CI/CD Pipeline**: Automated deployment with GitHub Actions
- **100% FREE**: No API limits, no costs, unlimited usage!

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- Axios
- Socket.io Client
- Lucide React (icons)

### Backend
- Node.js
- Express.js
- MySQL
- Socket.io
- JWT Authentication
- Bcrypt for password hashing
- Multer for file uploads

### DevOps
- Docker & Docker Compose
- GitHub Actions CI/CD
- AWS EC2 Deployment
- Nginx (reverse proxy)

## Prerequisites

Before running this project, make sure you have:

- Node.js (v18 or higher) - Optional, only if running without Docker
- Docker & Docker Compose - **Recommended!**
- MySQL (if running locally without Docker)

**That's it! No API keys needed!** 🎉

## Project Structure

```
ai-image-generator/
├── backend/                 # Node.js/Express backend
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middlewares/    # Auth middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions (AI service)
│   │   └── server.js       # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # Auth context
│   │   ├── services/       # API & Socket services
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── database/               # Database schema
│   └── init.sql
├── .github/
│   └── workflows/
│       └── deploy.yml      # CI/CD pipeline
├── docker-compose.yml
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-image-generator.git
cd ai-image-generator
```

### 2. Environment Setup

Create `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` (already configured with defaults):

```env
# Database
DB_PASSWORD=root_password
DB_NAME=ai_image_generator

# JWT Secret
JWT_SECRET=12345

# NO API KEY NEEDED! 🎉
```

Create `.env` file in the `frontend` directory:

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Run with Docker (Recommended)

```bash
# Build and start all services
docker-compose up -d

# Check container status
docker-compose ps

# View logs
docker-compose logs -f
```

Access the application:
- Frontend: http://localhost
- Backend API: http://localhost:5000
- Database: localhost:3306

### 4. Run Locally (Without Docker)

#### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Start the server
npm run dev
```

#### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

#### Database Setup

1. Install MySQL
2. Create database: `ai_image_generator`
3. Run the SQL script: `database/init.sql`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Images
- `POST /api/images/generate` - Generate new image
- `GET /api/images/my-images` - Get user's images
- `GET /api/images/gallery` - Get public gallery
- `GET /api/images/:id` - Get single image
- `DELETE /api/images/:id` - Delete image
- `POST /api/images/:id/favorite` - Toggle favorite
- `GET /api/images/favorites` - Get user favorites
- `GET /api/images/search?q=query` - Search images

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `DELETE /api/users/account` - Delete account

## Deployment to AWS EC2

### 1. Prepare EC2 Instance

```bash
# SSH into your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group
sudo usermod -aG docker ubuntu

# Install Git
sudo apt install git -y

# Clone repository
cd /home/ubuntu
git clone https://github.com/yourusername/ai-image-generator.git
cd ai-image-generator

# Create .env file
nano .env
# Add your environment variables
```

### 2. Configure Security Groups

Open these ports in your EC2 Security Group:
- Port 80 (HTTP)
- Port 443 (HTTPS - optional)
- Port 22 (SSH)

### 3. Setup GitHub Secrets

Add these secrets to your GitHub repository:

- `DOCKER_USERNAME` - Your Docker Hub username
- `DOCKER_PASSWORD` - Your Docker Hub password
- `EC2_HOST` - Your EC2 public IP
- `EC2_USERNAME` - EC2 username (usually `ubuntu`)
- `EC2_SSH_KEY` - Your private SSH key

### 4. Deploy

```bash
# Manual deployment
docker-compose up -d

# Or push to main branch for automatic deployment via GitHub Actions
git push origin main
```

## CI/CD Pipeline

The GitHub Actions workflow automatically:

1. Runs tests on backend and frontend
2. Builds Docker images
3. Pushes images to Docker Hub
4. SSH into EC2 instance
5. Pulls latest code and images
6. Restarts containers

## Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=5000
DB_HOST=mysql
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ai_image_generator
JWT_SECRET=your_jwt_secret
HUGGINGFACE_API_KEY=your_api_key
FRONTEND_URL=http://localhost
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Development

### Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### Run Development Servers

```bash
# Backend (with nodemon)
cd backend && npm run dev

# Frontend (with Vite HMR)
cd frontend && npm run dev
```

### Build for Production

```bash
# Backend (no build needed)

# Frontend
cd frontend && npm run build
```

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend build test
cd frontend && npm run build
```

## Database Schema

### Users Table
```sql
- id (INT, PRIMARY KEY)
- username (VARCHAR)
- email (VARCHAR, UNIQUE)
- password_hash (VARCHAR)
- created_at (TIMESTAMP)
```

### Images Table
```sql
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- prompt (TEXT)
- negative_prompt (TEXT)
- image_url (VARCHAR)
- model_used (VARCHAR)
- size (VARCHAR)
- seed (INT)
- created_at (TIMESTAMP)
```

### Favorites Table
```sql
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- image_id (INT, FOREIGN KEY)
- created_at (TIMESTAMP)
```

## Troubleshooting

### Common Issues

**1. Port already in use**
```bash
# Stop running containers
docker-compose down

# Kill process on port
sudo kill -9 $(sudo lsof -t -i:5000)
```

**2. Database connection fails**
```bash
# Check MySQL container
docker-compose logs mysql

# Restart MySQL
docker-compose restart mysql
```

**3. Images not generating**
- Check your Hugging Face API key
- Verify the model is available
- Check backend logs: `docker-compose logs backend`

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Author

Your Name - [Your GitHub](https://github.com/yourusername)

## Acknowledgments

- Hugging Face for providing the AI API
- Google Material Design for color palette
- React and Node.js communities

---

**Happy Creating! 🎨✨**
