# AI-Powered Evidence Bot - Demo Script

## Demo Overview
This demo showcases the AI-Powered Evidence-on-Demand Bot for audit and compliance purposes. The bot can fetch evidence from GitHub, Jira, and documents using natural language queries.

## Demo Flow (5-7 minutes)

### 1. Introduction (30 seconds)
- **Problem**: Auditors spend hours searching for evidence across multiple systems
- **Solution**: AI-powered bot that understands natural language and fetches evidence instantly
- **Value**: Reduces evidence gathering time from hours to minutes

### 2. GitHub Integration Demo (2 minutes)

#### Scenario: "Why was PR #456 merged without approval?"
1. **Select GitHub** as data source
2. **Enter repository details** (owner: 302divya, repo: evidence-hackathon)
3. **Use template**: "PRs without approval" or type custom query
4. **Show results**: Table with PR details, approval status, merged by, etc.
5. **Export**: Demonstrate CSV/JSON/XLSX export functionality

#### Additional GitHub Queries:
- "Show me all PRs reviewed by Alice and whether she approved or requested changes"
- "List PRs that have been waiting for review for more than 24 hours"
- "Which PRs were merged in the last 7 days and who approved them?"

### 3. Jira Integration Demo (1.5 minutes)

#### Scenario: "How many tickets were closed without proper approval workflow?"
1. **Select Jira** as data source
2. **Use template**: "Jira workflow violations"
3. **Show results**: Tickets that skipped approval states
4. **Highlight**: Workflow compliance issues for auditors

#### Additional Jira Queries:
- "Which tickets are currently blocked waiting for manager approval?"
- "Who approved access requests in the last sprint?"

### 4. Document Processing Demo (1.5 minutes)

#### Scenario: "How many laptops are currently active and who owns them?"
1. **Select Documents** as data source
2. **Upload asset_register.csv** (pre-loaded sample data)
3. **Use template**: "Asset inventory" or custom query
4. **Show results**: Filtered laptop data with owners and status
5. **Export**: Demonstrate multi-format export

#### Additional Document Queries:
- "Show me all assets assigned to the Engineering department"
- "List all inactive equipment in storage"

### 5. AI-Powered Query Processing (1 minute)

#### Natural Language Examples:
- "Find all security-related changes that bypassed review"
- "Show me equipment assigned to remote workers"
- "List all access requests approved by security team"

**Key Point**: The bot understands context and routes queries intelligently.

### 6. Export & Reporting (30 seconds)

#### Demonstrate:
- **CSV Export**: For spreadsheet analysis
- **JSON Export**: For API integration
- **XLSX Export**: For professional reports
- **Real-time processing**: Instant results with loading states

## Technical Highlights

### Architecture
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express with API integrations
- **AI Processing**: Natural language query understanding
- **Security**: Token-based authentication, CORS protection

### Key Features
- **Multi-source integration**: GitHub, Jira, Documents
- **Natural language processing**: Plain English queries
- **Template system**: Pre-built common audit scenarios
- **Export flexibility**: Multiple formats for different needs
- **Real-time processing**: Instant results with proper loading states

### Compliance Benefits
- **Audit readiness**: Structured evidence in auditor-friendly format
- **Time savings**: From hours to minutes for evidence gathering
- **Completeness**: Comprehensive coverage across all systems
- **Traceability**: Full audit trail of queries and results

## Demo Data Setup

### GitHub Repository
- Fork/clone OWASP Juice Shop
- Create sample PRs with mixed approval scenarios
- Add reviewers and create review history

### Jira Project
- Create "Compliance Audit" project
- Set up workflow: To Do → In Review → Approved → In QA → Done
- Create sample tickets with various workflow paths

### Sample Documents
- Asset register with laptop inventory
- Invoice data for equipment purchases
- Access request logs

## Q&A Preparation

### Common Questions
1. **"How does it handle different data sources?"**
   - Unified query interface with intelligent routing
   - Each source has optimized API integration

2. **"What about data security?"**
   - Token-based authentication
   - No data storage, real-time queries only
   - CORS protection and input validation

3. **"Can it handle complex queries?"**
   - AI-powered query processing
   - Template system for common scenarios
   - Extensible architecture for new query types

4. **"How does it scale?"**
   - API rate limiting protection
   - Efficient data processing
   - Modular design for easy extension

## Success Metrics
- **Query processing time**: < 5 seconds average
- **Accuracy**: 95%+ for template queries
- **Export formats**: 3 formats (CSV, JSON, XLSX)
- **Data sources**: 3 integrated (GitHub, Jira, Documents)
- **User experience**: Intuitive interface with clear feedback

## Next Steps
- Slack integration for command-line access
- Advanced AI query rewriting
- Multi-source aggregation reports
- Custom audit report templates
- Real-time monitoring dashboard
