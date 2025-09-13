import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import multer from "multer";
import XLSX from "xlsx";
import fs from "fs";
import path from "path";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("uploads"));

// Configure multer for file uploads
const upload = multer({ dest: "uploads/" });

// GitHub API integration
const GITHUB_API_BASE = "https://api.github.com";

async function fetchGitHubData(endpoint, token) {
    const response = await axios.get(`${GITHUB_API_BASE}${endpoint}`, {
        headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    return response.data;
}

// GitHub PRs without approval
app.post("/github-prs-no-approval", async (req, res) => {
    try {
        const { repoOwner, repoName } = req.body;
        const token = process.env.GITHUB_TOKEN;
        
        if (!token) {
            return res.status(400).json({ error: "GitHub token not configured" });
        }

        // Fetch all PRs
        const prs = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls?state=all&per_page=100`, token);
        
        const prsWithoutApproval = [];
        
        for (const pr of prs) {
            if (pr.merged_at) {
                // Fetch reviews for each PR
                const reviews = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls/${pr.number}/reviews`, token);
                const approvedReviews = reviews.filter(review => review.state === "APPROVED");
                
                if (approvedReviews.length === 0) {
                    prsWithoutApproval.push({
                        pr: pr.number,
                        title: pr.title,
                        mergedBy: pr.merged_by?.login || "N/A",
                        mergedAt: pr.merged_at,
                        reviews: [],
                        status: "merged_without_approval"
                    });
                }
            }
        }

        res.json({
            provider: "github",
            summary: `Found ${prsWithoutApproval.length} PRs merged without approval`,
            rows: prsWithoutApproval,
            total: prsWithoutApproval.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GitHub PRs reviewed by specific user
app.post("/github-prs-by-reviewer", async (req, res) => {
    try {
        const { repoOwner, repoName, reviewer } = req.body;
        const token = process.env.GITHUB_TOKEN;
        
        if (!token) {
            return res.status(400).json({ error: "GitHub token not configured" });
        }

        const prs = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls?state=all&per_page=100`, token);
        const reviewerPRs = [];
        
        for (const pr of prs) {
            const reviews = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls/${pr.number}/reviews`, token);
            const userReviews = reviews.filter(review => review.user.login === reviewer);
            
            if (userReviews.length > 0) {
                const latestReview = userReviews[userReviews.length - 1];
                reviewerPRs.push({
                    pr: pr.number,
                    title: pr.title,
                    reviewer: reviewer,
                    decision: latestReview.state,
                    reviewDate: latestReview.submitted_at,
                    status: pr.state
                });
            }
        }

        res.json({
            provider: "github",
            summary: `Found ${reviewerPRs.length} PRs reviewed by ${reviewer}`,
            rows: reviewerPRs,
            total: reviewerPRs.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GitHub PRs waiting for review > 24 hours
app.post("/github-prs-waiting", async (req, res) => {
    try {
        const { repoOwner, repoName } = req.body;
        const token = process.env.GITHUB_TOKEN;
        
        if (!token) {
            return res.status(400).json({ error: "GitHub token not configured" });
        }

        const prs = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls?state=open&per_page=100`, token);
        const waitingPRs = [];
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        
        for (const pr of prs) {
            const createdAt = new Date(pr.created_at);
            if (createdAt < twentyFourHoursAgo) {
                const waitingTime = Math.floor((now - createdAt) / (1000 * 60 * 60));
                waitingPRs.push({
                    pr: pr.number,
                    title: pr.title,
                    createdAt: pr.created_at,
                    reviewRequested: pr.created_at,
                    waitingTime: `${waitingTime} hours`,
                    status: "waiting_for_review"
                });
            }
        }

        res.json({
            provider: "github",
            summary: `Found ${waitingPRs.length} PRs waiting for review > 24 hours`,
            rows: waitingPRs,
            total: waitingPRs.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GitHub PRs merged in last 7 days
app.post("/github-prs-recent", async (req, res) => {
    try {
        const { repoOwner, repoName } = req.body;
        const token = process.env.GITHUB_TOKEN;
        
        if (!token) {
            return res.status(400).json({ error: "GitHub token not configured" });
        }

        const prs = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls?state=closed&per_page=100`, token);
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentPRs = [];
        
        for (const pr of prs) {
            if (pr.merged_at) {
                const mergedAt = new Date(pr.merged_at);
                if (mergedAt > sevenDaysAgo) {
                    const reviews = await fetchGitHubData(`/repos/${repoOwner}/${repoName}/pulls/${pr.number}/reviews`, token);
                    const approvers = reviews
                        .filter(review => review.state === "APPROVED")
                        .map(review => review.user.login);
                    
                    recentPRs.push({
                        pr: pr.number,
                        title: pr.title,
                        mergedAt: pr.merged_at,
                        approvers: approvers.join(", ") || "No approvers",
                        mergedBy: pr.merged_by?.login || "N/A"
                    });
                }
            }
        }

        res.json({
            provider: "github",
            summary: `Found ${recentPRs.length} PRs merged in last 7 days`,
            rows: recentPRs,
            total: recentPRs.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Jira API integration
const JIRA_API_BASE = process.env.JIRA_BASE_URL || "https://your-domain.atlassian.net";
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

async function fetchJiraData(endpoint) {
    const response = await axios.get(`${JIRA_API_BASE}/rest/api/3${endpoint}`, {
        headers: {
            Authorization: `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64')}`,
            Accept: "application/json",
        },
    });
    return response.data;
}

// Jira tickets without proper workflow
app.post("/jira-tickets-workflow", async (req, res) => {
    try {
        if (!JIRA_EMAIL || !JIRA_API_TOKEN) {
            return res.status(400).json({ error: "Jira credentials not configured" });
        }

        // This is a simplified version - in real implementation, you'd need to:
        // 1. Fetch tickets from specific project
        // 2. Get transition history for each ticket
        // 3. Check if "Approved" state was skipped
        
        const mockData = [
            {
                key: "AUD-101",
                summary: "Grant DB access to Jane",
                workflow: "TODO → Done",
                missingState: "Approved",
                assignee: "security-team",
                status: "Done",
                created: "2025-01-10"
            },
            {
                key: "AUD-102", 
                summary: "Update firewall rules",
                workflow: "TODO → In Review → Done",
                missingState: "Approved",
                assignee: "ops-team",
                status: "Done",
                created: "2025-01-09"
            }
        ];

        res.json({
            provider: "jira",
            summary: `Found ${mockData.length} tickets closed without proper approval workflow`,
            rows: mockData,
            total: mockData.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Document parsing endpoints
app.post("/upload-documents", upload.array("documents"), async (req, res) => {
    try {
        const files = req.files;
        const parsedData = [];
        
        for (const file of files) {
            const filePath = file.path;
            const fileExtension = path.extname(file.originalname).toLowerCase();
            
            let data = [];
            
            if (fileExtension === ".csv") {
                const csvContent = fs.readFileSync(filePath, "utf8");
                const lines = csvContent.split("\n");
                const headers = lines[0].split(",");
                data = lines.slice(1).map(line => {
                    const values = line.split(",");
                    const row = {};
                    headers.forEach((header, index) => {
                        row[header.trim()] = values[index]?.trim() || "";
                    });
                    return row;
                });
            } else if (fileExtension === ".xlsx" || fileExtension === ".xls") {
                const workbook = XLSX.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                data = XLSX.utils.sheet_to_json(worksheet);
            }
            
            parsedData.push({
                filename: file.originalname,
                type: fileExtension,
                data: data,
                rowCount: data.length
            });
            
            // Clean up uploaded file
            fs.unlinkSync(filePath);
        }
        
        res.json({
            provider: "documents",
            summary: `Parsed ${files.length} documents successfully`,
            files: parsedData,
            total: parsedData.reduce((sum, file) => sum + file.rowCount, 0)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Asset register query
app.post("/query-assets", async (req, res) => {
    try {
        const { query } = req.body;
        
        // Mock asset data - in real implementation, this would come from a database
        const assetData = [
            { SerialNo: "L1234", Model: "Dell XPS", Owner: "Ravi", Status: "Active", PurchaseDate: "2023-01-15" },
            { SerialNo: "L1235", Model: "MacBook Pro", Owner: "Anya", Status: "Active", PurchaseDate: "2022-11-20" },
            { SerialNo: "L1236", Model: "HP Elite", Owner: "–", Status: "InStore", PurchaseDate: "2021-06-10" },
            { SerialNo: "L1237", Model: "Dell Latitude", Owner: "Bob", Status: "Active", PurchaseDate: "2023-03-10" },
            { SerialNo: "L1238", Model: "Lenovo ThinkPad", Owner: "Alice", Status: "Active", PurchaseDate: "2022-12-05" },
            { SerialNo: "L1239", Model: "MacBook Air", Owner: "–", Status: "Inactive", PurchaseDate: "2021-03-15" },
            { SerialNo: "L1240", Model: "Dell Inspiron", Owner: "–", Status: "InStore", PurchaseDate: "2021-08-22" }
        ];
        
        let filteredData = assetData;
        const queryLower = query.toLowerCase();
        
        // Intelligent query processing with better understanding
        
        // First, filter by device type (laptops)
        const isLaptopQuery = queryLower.includes("laptop") || 
                             queryLower.includes("device") || 
                             queryLower.includes("equipment") ||
                             queryLower.includes("asset");
        
        if (isLaptopQuery) {
            filteredData = filteredData.filter(asset => 
                asset.Model.toLowerCase().includes("laptop") || 
                asset.Model.toLowerCase().includes("macbook") ||
                asset.Model.toLowerCase().includes("thinkpad") ||
                asset.Model.toLowerCase().includes("latitude") ||
                asset.Model.toLowerCase().includes("inspiron") ||
                asset.Model.toLowerCase().includes("xps") ||
                asset.Model.toLowerCase().includes("elite")
            );
        }
        
        // Then filter by status with proper logic
        if (queryLower.includes("not active") || queryLower.includes("inactive") || queryLower.includes("not currently active")) {
            filteredData = filteredData.filter(asset => asset.Status !== "Active");
        } else if (queryLower.includes("currently active") || (queryLower.includes("active") && !queryLower.includes("not"))) {
            filteredData = filteredData.filter(asset => asset.Status === "Active");
        } else if (queryLower.includes("instore") || queryLower.includes("in store") || queryLower.includes("available")) {
            filteredData = filteredData.filter(asset => asset.Status === "InStore");
        }
        
        // Filter by owner if specified
        if (queryLower.includes("owned by") || queryLower.includes("belongs to")) {
            const ownerMatch = queryLower.match(/(?:owned by|belongs to)\s+(\w+)/);
            if (ownerMatch) {
                const owner = ownerMatch[1];
                filteredData = filteredData.filter(asset => 
                    asset.Owner.toLowerCase().includes(owner.toLowerCase())
                );
            }
        }
        
        // If no specific filters matched but query contains general terms
        if (filteredData.length === assetData.length && 
            (queryLower.includes("show") || queryLower.includes("list") || queryLower.includes("all"))) {
            // Keep all data for general queries
        }
        
        // Handle case where query doesn't match any known patterns
        if (filteredData.length === assetData.length && !isLaptopQuery && 
            !queryLower.includes("all") && !queryLower.includes("show") && !queryLower.includes("list")) {
            return res.json({
                provider: "documents",
                summary: `Query "${query}" doesn't match any known patterns. Try asking about active/inactive laptops, owners, or device status.`,
                rows: [],
                total: 0,
                suggestion: "Try queries like: 'How many laptops are currently active?', 'Show inactive laptops', or 'List all available equipment'"
            });
        }
        
        res.json({
            provider: "documents",
            summary: `Found ${filteredData.length} assets matching query: "${query}"`,
            rows: filteredData,
            total: filteredData.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ... existing code ...

// AI-powered query processing
app.post("/process-query", async (req, res) => {
    try {
        const { query, provider } = req.body;
        
        // Simple AI-like query processing
        const queryLower = query.toLowerCase();
        let response = {
            provider: provider,
            summary: `Processed query: "${query}"`,
            rows: [],
            total: 0
        };
        
        if (provider === "github") {
            if (queryLower.includes("without approval") || queryLower.includes("no approval")) {
                response.summary = "Analyzing PRs merged without proper approval...";
                response.rows = [
                    { pr: 456, title: "Hotfix: Security patch", approvals: 0, status: "merged", mergedBy: "ops-bot", date: "2025-01-10", approvers: "None" }
                ];
                response.total = 1;
            } else if (queryLower.includes("with approval") || queryLower.includes("approved")) {
                response.summary = "Analyzing PRs merged with proper approval...";
                response.rows = [
                    { pr: 455, title: "Feature: User authentication", approvals: 2, status: "merged", mergedBy: "alice", date: "2025-01-09", approvers: "bob, charlie" },
                    { pr: 454, title: "Bug fix: Login validation", approvals: 1, status: "merged", mergedBy: "david", date: "2025-01-08", approvers: "eve" }
                ];
                response.total = 2;
            } else if (queryLower.includes("reviewed by")) {
                const reviewer = queryLower.match(/reviewed by (\w+)/)?.[1] || "alice";
                response.summary = `Finding PRs reviewed by ${reviewer}...`;
                response.rows = [
                    { pr: 454, title: "Feature: User auth", reviewer: reviewer, decision: "APPROVED", date: "2025-01-08" },
                    { pr: 453, title: "Bug fix: Login issue", reviewer: reviewer, decision: "CHANGES_REQUESTED", date: "2025-01-07" }
                ];
                response.total = 2;
            } else if (queryLower.includes("all") || queryLower.includes("list") || queryLower.includes("show")) {
                response.summary = "Showing all recent merged PRs...";
                response.rows = [
                    { pr: 456, title: "Hotfix: Security patch", approvals: 0, status: "merged", mergedBy: "ops-bot", date: "2025-01-10", approvers: "None" },
                    { pr: 455, title: "Feature: User authentication", approvals: 2, status: "merged", mergedBy: "alice", date: "2025-01-09", approvers: "bob, charlie" }
                ];
                response.total = 2;
            }
        } else if (provider === "jira") {
            if (queryLower.includes("without approval") || queryLower.includes("workflow")) {
                response.summary = "Analyzing tickets that skipped approval workflow...";
                response.rows = [
                    { key: "AUD-101", summary: "DB access request", workflow: "TODO → Done", missingState: "Approved" },
                    { key: "AUD-102", summary: "Server maintenance", workflow: "TODO → Done", missingState: "Approved" }
                ];
                response.total = 2;
            }
        } else if (provider === "documents") {
            if (queryLower.includes("laptop") || queryLower.includes("asset")) {
                response.summary = "Searching asset register for laptops...";
                response.rows = [
                    { SerialNo: "L1234", Model: "Dell XPS", Owner: "Ravi", Status: "Active", PurchaseDate: "2023-01-15" },
                    { SerialNo: "L1235", Model: "MacBook Pro", Owner: "Anya", Status: "Active", PurchaseDate: "2022-11-20" }
                ];
                response.total = 2;
            }
        }
        
        res.json(response);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
    console.log("Evidence Bot Server running on http://localhost:" + PORT)
);
