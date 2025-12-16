# 🚗 AutoNexus - Data Insights Application

A full-stack web application for managing and analyzing car dealership data with an AI-powered chat interface. The application allows users to create, search, and interact with car inventory data through a modern, responsive UI.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [Usage Examples](#usage-examples)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 🔍 Overview

AutoNexus is a data insights platform designed for car dealerships. It provides:

- **AI-Powered Chat Interface**: Ask natural language questions about your car inventory using Google Gemini AI
- **Car Management**: Create and manage car listings with detailed specifications
- **Advanced Search**: Filter and search through car inventory with multiple criteria
- **Real-time Communication**: WebSocket-based chat for instant AI responses
- **Modern UI**: Responsive design with dark/light mode support

---

## 🏗️ Architecture

The application follows a client-server architecture:

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │  HTTP   │                 │         │                 │
│   React Client  │◄───────►│  FastAPI Server │◄───────►│   PostgreSQL    │
│   (Vite + TS)   │   WS    │   (Python)      │         │   Database      │
│                 │         │                 │         │                 │
└─────────────────┘         └────────┬────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │   Google Gemini │
                            │       API       │
                            └─────────────────┘
```

### How Components Interact:

1. **Frontend → Backend (REST API)**: The React client communicates with FastAPI endpoints for CRUD operations on car data
2. **Frontend → Backend (WebSocket)**: Real-time chat messages are sent via WebSocket connection to `/ws/chat`
3. **Backend → Database**: SQLAlchemy ORM with async support handles all database operations
4. **Backend → Gemini AI**: User queries are processed by Google Gemini to generate intelligent responses about car data

---

## 🛠️ Tech Stack

### Backend

| Technology | Purpose |
|------------|---------|
| **FastAPI** | Modern, fast web framework for building APIs |
| **SQLAlchemy 2.0** | Async ORM for database operations |
| **asyncpg** | Async PostgreSQL driver |
| **Pydantic** | Data validation and serialization |
| **Uvicorn** | ASGI server for running the application |
| **Google Gemini (google-genai)** | AI-powered natural language processing |
| **python-dotenv** | Environment variable management |
| **WebSockets** | Real-time bidirectional communication |

### Frontend

| Technology | Purpose |
|------------|---------|
| **React 19** | UI library for building user interfaces |
| **TypeScript** | Type-safe JavaScript |
| **Vite** | Fast build tool and dev server |
| **Tailwind CSS** | Utility-first CSS framework |
| **Lucide React** | Beautiful icon library |
| **React Markdown** | Render AI responses with markdown support |

### Database

| Technology | Purpose |
|------------|---------|
| **PostgreSQL** | Reliable relational database |

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.11+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 14+** - [Download PostgreSQL](https://www.postgresql.org/download/)
- **Git** - [Download Git](https://git-scm.com/downloads)

---

### Backend Setup

#### Windows (PowerShell)

```powershell
# 1. Navigate to the server directory
cd server

# 2. Create a virtual environment
python -m venv .venv

# 3. Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# 4. Install dependencies
pip install -r reqs.txt

# 5. Set up environment variables (see Environment Variables section)
copy .env.example .env
# Edit .env with your actual values

# 6. Start the server
python -m uvicorn app.main:app --reload
```

#### macOS / Linux (Bash)

```bash
# 1. Navigate to the server directory
cd server

# 2. Create a virtual environment
python3 -m venv .venv

# 3. Activate the virtual environment
source .venv/bin/activate

# 4. Install dependencies
pip install -r reqs.txt

# 5. Set up environment variables (see Environment Variables section)
cp .env.example .env
# Edit .env with your actual values

# 6. Start the server
python -m uvicorn app.main:app --reload
```

The backend server will start at `http://localhost:8000`

---

### Frontend Setup

#### All Platforms (Windows / macOS / Linux)

```bash
# 1. Navigate to the client directory
cd client

# 2. Install dependencies
npm install

# 3. Set up environment variables (see Environment Variables section)
# Windows:
copy .env.example .env
# macOS/Linux:
cp .env.example .env

# 4. Start the development server
npm run dev
```

The frontend will start at `http://localhost:3000`

---

## 🔐 Environment Variables

### Backend (`server/.env`)

Create a `.env` file in the `server` directory by copying the example file:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Then edit the `.env` file with your actual values:

```env
# Database Configuration
DB_USER=postgres           # Your PostgreSQL username
DB_PASS=your_password      # Your PostgreSQL password
DB_HOST=localhost          # Database host (localhost for local development)
DB_PORT=5432              # PostgreSQL port (default: 5432)
DB_NAME=data_insights     # Name of your database

# API Keys
GEMINI_API_KEY=your_gemini_api_key    # Get from https://aistudio.google.com/
```

> **Note**: You need to create the database `data_insights` in PostgreSQL before running the server. The tables will be created automatically on startup.

### Frontend (`client/.env`)

Create a `.env` file in the `client` directory by copying the example file:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Then edit the `.env` file with your actual values:

```env
VITE_API_BASE_URL=http://localhost:8000    # Backend API URL
VITE_WS_URL=ws://localhost:8000/ws/chat    # WebSocket URL for chat
```

---

## 📸 Usage Examples


### 1. Home Screen / Chat Interface
![Chat Interface](./media/usage_screens/main_page.png)

Description: The main chat interface where users can ask questions about the car inventory using natural language.

### 2. Creating a New Car
![Create Car Form](./media/usage_screens/create_car.png)

Description: Form to add a new car to the inventory with all specifications.

### 3. Searching Cars
![Search Interface](media/usage_screens/search_cars.png)

Description: Advanced search functionality to filter cars by various criteria.

### 4. AI Response Example
![AI Response1](./media/usage_screens/ai_response1.png)

![AI Response2](./media/usage_screens/ai_response2.png)

Description: Example of the AI assistant responding to a user query about car statistics.


---

## 📚 API Documentation

Once the backend server is running, you can access the interactive API documentation:

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/car/` | Get all cars |
| `POST` | `/car/` | Create a new car |
| `GET` | `/car/{id}` | Get car by ID |
| `WS` | `/ws/chat` | WebSocket endpoint for AI chat |

---

## 📁 Project Structure

```
data_insights_app/
├── client/                     # Frontend React Application
│   ├── components/             # React components
│   │   ├── CarForm.tsx        # Car creation form
│   │   ├── CarSearch.tsx      # Car search interface
│   │   ├── ChatInterface.tsx  # AI chat interface
│   │   └── ResultsVisualization.tsx
│   ├── services/
│   │   └── api.ts             # API client functions
│   ├── App.tsx                # Main application component
│   ├── index.tsx              # Application entry point
│   ├── types.ts               # TypeScript type definitions
│   ├── vite.config.ts         # Vite configuration
│   └── package.json           # Node.js dependencies
│
├── server/                     # Backend FastAPI Application
│   ├── app/
│   │   ├── chat/              # WebSocket chat functionality
│   │   │   └── websocket.py   # WebSocket endpoint
│   │   ├── db/                # Database configuration
│   │   │   ├── base.py        # Database initialization
│   │   │   ├── db.py          # Engine configuration
│   │   │   └── get_db.py      # Dependency injection
│   │   ├── endpoints/         # API route handlers
│   │   │   └── car.py         # Car CRUD endpoints
│   │   ├── functions/         # Business logic
│   │   │   └── car.py         # Car-related functions
│   │   ├── gemini_llm/        # AI integration
│   │   │   ├── generation.py  # AI response generation
│   │   │   ├── system_prompts.py
│   │   │   └── util.py
│   │   ├── models/            # SQLAlchemy models
│   │   │   └── car.py         # Car model
│   │   ├── schemas/           # Pydantic schemas
│   │   │   └── car.py         # Car validation schemas
│   │   ├── seed/              # Database seeding
│   │   │   └── create_car.py  # Seed data generator
│   │   ├── config.py          # Application configuration
│   │   └── main.py            # FastAPI application entry
│   ├── .env.example           # Environment variables template
│   └── reqs.txt               # Python dependencies
│
└── README.md                  # This file
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Batirniyaz Muratbaev** - *Initial work*

---

## 🙏 Acknowledgments

- [FastAPI](https://fastapi.tiangolo.com/) for the amazing Python framework
- [React](https://react.dev/) for the frontend library
- [Google Gemini](https://ai.google.dev/) for AI capabilities
- [Tailwind CSS](https://tailwindcss.com/) for the styling framework

