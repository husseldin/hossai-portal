# HossAI Portal

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Python](https://img.shields.io/badge/Python-3.8+-blue)](https://python.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docs.docker.com/compose/)

The HossAI Portal is a modern web application providing a unified interface for managing HossAI services, monitoring system health, and interacting with AI agents.

## 🏗️ Architecture

- **Frontend**: Next.js 15 with TypeScript, Tailwind CSS, and Radix UI components
- **Backend**: Python Flask API with Poetry dependency management
- **Database**: PostgreSQL for persistent data storage
- **Cache**: Redis for session management and caching
- **Containerization**: Docker Compose for easy deployment

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Ports 3000, 8000, 5432, and 6379 available

### Start the Portal
```bash
git clone https://github.com/YOUR_USERNAME/hossai-portal.git
cd hossai-portal
./scripts/start.sh
```

### Access the Portal
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### Stop the Portal
```bash
./scripts/stop.sh
```

### Health Check
```bash
./scripts/health-check.sh
```

## 📁 Project Structure

```
hossai-portal/
├── backend/           # Flask API server
│   ├── src/           # Source code
│   ├── routes/        # API route definitions
│   ├── services/      # Business logic
│   ├── config/        # Configuration files
│   └── Dockerfile     # Backend container
├── frontend/          # Next.js application
│   ├── app/           # Next.js app directory
│   ├── components/    # React components
│   ├── src/           # Source code
│   └── Dockerfile     # Frontend container
├── docker/            # Docker configuration
│   ├── docker-compose.yml
│   └── env.example
├── scripts/           # Management scripts
│   ├── start.sh
│   ├── stop.sh
│   └── health-check.sh
└── docs/              # Documentation
```

## 🔧 Configuration

Copy the environment template and customize:
```bash
cp docker/env.example docker/.env
```

Edit `docker/.env` to configure:
- Database credentials
- API endpoints
- Feature flags
- External service URLs

## 🧪 Development

### Backend Development
```bash
cd backend
poetry install
poetry run python src/main.py
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

## 📊 Features

- **Dashboard**: System overview and metrics
- **Service Management**: Start/stop/configure services
- **Agent Interface**: Interact with AI agents
- **Monitoring**: Real-time system health monitoring
- **Configuration**: Manage system settings and preferences

## 🔗 Integration

The portal integrates with:
- **HossAI Infrastructure**: Core services and databases
- **HossAI Agent Framework**: AI agent management
- **External APIs**: Third-party service integrations

## 📝 API Endpoints

- `GET /health` - Service health check
- `GET /api/services` - List available services
- `POST /api/services/{id}/start` - Start a service
- `POST /api/services/{id}/stop` - Stop a service
- `GET /api/metrics` - System metrics
- `POST /api/agents/execute` - Execute agent tasks

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000, 8000, 5432, 6379 are available
2. **Database connection**: Check PostgreSQL container is running
3. **Frontend not loading**: Verify backend API is accessible
4. **Build failures**: Check Docker logs for detailed error messages

### Logs
```bash
# View all service logs
docker compose -f docker/docker-compose.yml logs

# View specific service logs
docker compose -f docker/docker-compose.yml logs backend
docker compose -f docker/docker-compose.yml logs frontend
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For issues and questions:
1. Check the health check script output
2. Review Docker container logs
3. Verify environment configuration
4. Check network connectivity between services
5. Open an issue on GitHub for bugs or feature requests

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.