# AI-Powered Evidence-on-Demand Bot

> **Hackathon Project**: A comprehensive AI-driven assistant that instantly fetches and formats audit evidence from multiple data sources using natural language queries.

## 🎯 Problem Statement

During audits, compliance checks, or incident investigations, engineering and operations teams often spend hours searching for proper proof across various systems (Slack, Bitbucket, Jira, cloud provider APIs, and internal databases). This evidence is scattered, hard to locate, and requires manual collection.

## ✨ Solution

An AI-powered assistant that:
- **Accepts natural language queries** from auditors via an intuitive UI
- **Fetches evidence from APIs** (GitHub, Jira) and internal data sources
- **Processes documents** (CSV, XLSX, PDF) without APIs
- **Formats results** in auditor-friendly formats (tables, downloadable files)
- **Provides instant responses** with comprehensive export options

## 🚀 Quick Start

### Option 1: Automated Setup
```bash
# Make the script executable and run
chmod +x start.sh
./start.sh
```

### Option 2: Manual Setup
```bash
# Install dependencies
npm install
cd src/services && npm install && cd ../..

# Start backend server
cd src/services && npm start &

# Start frontend
npm start
```

Visit [http://localhost:3000](http://localhost:3000) to access the application.

## 🔧 Configuration

1. **Create environment file** (`src/services/.env`):
```env
GITHUB_TOKEN=your_github_personal_access_token_here
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your_jira_api_token_here
PORT=5000
```

2. **Get GitHub Token**: Settings → Developer settings → Personal access tokens
3. **Get Jira Token**: Jira → Settings → Security → API tokens

## 📋 Features

### ✅ GitHub Integration
- **PRs without approval**: Find merged PRs lacking proper review
- **Reviewer activity**: Track PRs by specific team members
- **Waiting PRs**: Identify bottlenecks (>24 hours)
- **Recent activity**: Last 7 days with approvers

### ✅ Jira Integration
- **Workflow violations**: Tickets skipping approval states
- **Blocked tickets**: Items waiting for manager approval
- **Access requests**: Track approval workflows

### ✅ Document Processing
- **Multi-format support**: CSV, XLSX, PDF parsing
- **Asset tracking**: Query equipment inventory
- **Smart filtering**: Natural language document queries

### ✅ AI-Powered Processing
- **Natural language**: Plain English query understanding
- **Smart routing**: Automatic data source selection
- **Template system**: Pre-built common audit scenarios

### ✅ Export & Reporting
- **Multiple formats**: CSV, JSON, XLSX export
- **Audit-ready**: Structured compliance data
- **Real-time**: Instant processing with loading states

## 🎮 Usage Examples

### GitHub Queries
```
"How many PRs were merged without approval?"
"Show me all PRs reviewed by Alice and whether she approved or requested changes"
"List PRs that have been waiting for review for more than 24 hours"
"Which PRs were merged in the last 7 days and who approved them?"
```

### Jira Queries
```
"How many tickets were closed without moving through 'Approved' state?"
"Which tickets are currently blocked waiting for manager approval?"
"Who approved access requests in the last sprint?"
```

### Document Queries
```
"How many laptops are currently active and who owns them?"
"Show me all assets assigned to the Engineering department"
"List all inactive equipment in storage"
```

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **Modern React** with hooks and TypeScript
- **Tailwind CSS** for responsive design
- **Lucide React** for consistent icons
- **React Hot Toast** for user feedback
- **Axios** for API communication

### Backend (Node.js + Express)
- **Express.js** server with CORS support
- **GitHub API** integration with rate limiting
- **Jira API** integration with authentication
- **Document parsing** (CSV, XLSX) with multer
- **AI query processing** with natural language understanding

### Key Components
- **Evidence.tsx**: Main interface with query templates
- **server.js**: Backend API with all integrations
- **mockEvidenceService.ts**: Fallback service for demo data

## 📊 Sample Data

The application includes sample asset data in `public/asset_register.csv` for testing document parsing functionality.

## 🔒 Security Features

- **Token authentication** for all API integrations
- **CORS protection** with proper headers
- **File upload validation** with type checking
- **Error handling** with detailed logging
- **Rate limiting** to prevent API abuse

## 📚 Documentation

- **[Setup Guide](SETUP.md)**: Detailed installation and configuration
- **[Demo Script](DEMO.md)**: Complete demonstration flow
- **API Documentation**: Available in server.js comments

## 🎯 Hackathon Requirements Met

### ✅ Mandatory Requirements
1. **Natural Language Query Handling** - Intuitive UI with query templates
2. **Evidence Retrieval from APIs** - GitHub and Jira integrations
3. **Evidence Retrieval Without APIs** - Document parsing system
4. **Response Formatting & Delivery** - Multiple export formats

### ✅ Bonus Features
- **AI-powered query rewriting** - Smart query processing
- **Multi-source aggregation** - Unified interface across systems
- **Template system** - Pre-built common audit scenarios
- **Real-time processing** - Instant results with loading states

### ✅ Stretch Goals
- **Comprehensive export** - CSV, JSON, XLSX support
- **Professional UI** - Modern, auditor-friendly interface
- **Error handling** - Robust error management
- **Security best practices** - Token auth, CORS, validation

## 🚀 Getting Started for Hackathon

1. **Clone the repository**
2. **Run `./start.sh`** for automated setup
3. **Configure API tokens** in `.env` file
4. **Try the demo queries** using the template system
5. **Upload sample documents** to test document parsing
6. **Export results** in various formats

## 🤝 Contributing

This is a hackathon project designed to demonstrate AI-powered evidence retrieval for audit and compliance purposes. The codebase is structured for easy extension and modification.

## 📄 License

MIT License - Feel free to use and modify for your audit and compliance needs.

---

**Built for Hackathon**: AI-Powered Evidence-on-Demand Bot
**Technologies**: React, TypeScript, Node.js, Express, GitHub API, Jira API, Tailwind CSS
**Focus**: Audit readiness, compliance, evidence gathering automation