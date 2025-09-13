# AI-Powered Evidence-on-Demand Bot

## Overview
This is a comprehensive AI-powered evidence retrieval system designed for audit and compliance purposes. It integrates with GitHub, Jira, and document sources to provide instant evidence gathering through natural language queries.

## Features

### ✅ GitHub Integration
- **PRs without approval**: Find PRs merged without proper review approval
- **Reviewer activity**: Track PRs reviewed by specific team members
- **Waiting PRs**: Identify PRs waiting for review > 24 hours
- **Recent activity**: Get PRs merged in last 7 days with approvers

### ✅ Jira Integration
- **Workflow violations**: Find tickets closed without proper approval workflow
- **Blocked tickets**: Identify tickets waiting for manager approval
- **Access requests**: Track approval workflows for access requests

### ✅ Document Processing
- **CSV/XLSX parsing**: Upload and query asset registers, invoices, etc.
- **Asset tracking**: Query laptop inventory and assignments
- **Multi-format support**: Handle various document types

### ✅ AI-Powered Query Processing
- **Natural language**: Accept queries in plain English
- **Smart routing**: Automatically route queries to appropriate data sources
- **Template system**: Pre-built query templates for common audit scenarios

### ✅ Export & Reporting
- **Multiple formats**: Export to CSV, JSON, and XLSX
- **Audit-ready**: Structured data perfect for compliance reporting
- **Real-time processing**: Instant results with loading states

## Setup Instructions

### 1. Install Dependencies
```bash
# Frontend dependencies
npm install

# Backend dependencies
cd src/services
npm install
```

### 2. Environment Configuration
Create a `.env` file in the `src/services` directory:

```env
# GitHub API Configuration
GITHUB_TOKEN=your_github_personal_access_token_here

# Jira API Configuration
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your_jira_api_token_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 3. GitHub Setup
1. Go to GitHub Settings > Developer settings > Personal access tokens
2. Generate a new token with `repo` scope
3. Add the token to your `.env` file

### 4. Jira Setup (Optional)
1. Go to Jira > Settings > Security > API tokens
2. Create a new API token
3. Add your Jira domain, email, and token to `.env`

### 5. Run the Application
```bash
# Terminal 1: Start backend server
cd src/services
npm start

# Terminal 2: Start frontend
npm start
```

The application will be available at `http://localhost:3000`

## Usage Examples

### GitHub Queries
- "How many PRs were merged without approval?"
- "Show me all PRs reviewed by Alice and whether she approved or requested changes"
- "List PRs that have been waiting for review for more than 24 hours"
- "Which PRs were merged in the last 7 days and who approved them?"

### Jira Queries
- "How many tickets were closed without moving through 'Approved' state?"
- "Which tickets are currently blocked waiting for manager approval?"
- "Who approved access requests in the last sprint?"

### Document Queries
- "How many laptops are currently active and who owns them?"
- "Show me all assets assigned to the Engineering department"
- "List all inactive equipment in storage"

## Sample Data

The application includes sample asset data in `public/asset_register.csv` for testing document parsing functionality.

## Architecture

### Frontend (React + TypeScript)
- Modern React with hooks and TypeScript
- Tailwind CSS for styling
- Lucide React for icons
- React Hot Toast for notifications
- Axios for API calls

### Backend (Node.js + Express)
- Express.js server with CORS support
- GitHub API integration
- Jira API integration
- Document parsing (CSV, XLSX)
- Multer for file uploads

### Key Components
- **Evidence.tsx**: Main interface with query templates
- **server.js**: Backend API with all integrations
- **mockEvidenceService.ts**: Fallback service for demo data

## Security Features
- API token authentication
- CORS protection
- File upload validation
- Error handling and logging

## Troubleshooting

### Common Issues
1. **GitHub API errors**: Check your token permissions
2. **Jira connection issues**: Verify your domain and credentials
3. **File upload failures**: Ensure files are CSV/XLSX format
4. **CORS errors**: Make sure backend is running on port 5000

### Debug Mode
Set `NODE_ENV=development` in your `.env` file for detailed error messages.

## Contributing

This is a hackathon project designed to demonstrate AI-powered evidence retrieval for audit and compliance purposes. The codebase is structured for easy extension and modification.

## License

MIT License - Feel free to use and modify for your audit and compliance needs.
