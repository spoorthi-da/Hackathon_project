import axios from "axios";
type Provider = 'github' | 'jira' | 'documents';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const mockEvidenceService = {
  async search(query: string, provider: Provider): Promise<any> {
    await delay(600);
    if (provider === 'github') {
      const res =  await axios.post("http://localhost:5000/github-prs", {
        repoOwner: "302divya",
        repoName: "evidence-hackathon",
      })
      const aiquery = 'query - ' + query + ' and pr data - ' +  JSON.stringify(res.data.rows)
      const response = await axios.post("http://localhost:5000/aiquery", { question: aiquery });
      return {
        provider,
        summary: response.data,
        rows: res.data
      };
    }
    if (provider === 'jira') {
      return {
        provider,
        summary: `Queried JIRA for: ${query}`,
        rows: [
          { key: 'AUD-102', summary: 'DB access for Jane', workflow: 'TODO → Approved → Done', approver: 'sec-lead', date: '2025-09-09' },
          { key: 'AUD-101', summary: 'Prod change window', workflow: 'TODO → In Review → Approved → Done', approver: 'change-mgr', date: '2025-09-05' },
          { key: 'AUD-103', summary: 'API key rotation', workflow: 'TODO → In Review → Approved → Done', approver: 'security-team', date: '2025-09-08' },
          { key: 'AUD-104', summary: 'Server maintenance', workflow: 'TODO → Approved → Done', approver: 'ops-manager', date: '2025-09-06' },
          { key: 'AUD-105', summary: 'User permission audit', workflow: 'TODO → In Review → Approved → Done', approver: 'admin-team', date: '2025-09-04' }
        ]
      };
    }
    // documents
    return {
      provider,
      summary: `Searched local documents for: ${query}`,
      rows: [
        { asset: 'Laptop', id: 'L-1001', assignedTo: 'Jane', status: 'Active', department: 'Engineering', location: 'Office A' },
        { asset: 'Laptop', id: 'L-1002', assignedTo: 'Bob', status: 'Active', department: 'Marketing', location: 'Office B' },
        { asset: 'Desktop', id: 'D-2001', assignedTo: 'Alice', status: 'Active', department: 'Finance', location: 'Office C' },
        { asset: 'Monitor', id: 'M-3001', assignedTo: 'Charlie', status: 'Active', department: 'Design', location: 'Office A' },
        { asset: 'Phone', id: 'P-4001', assignedTo: 'David', status: 'Inactive', department: 'Sales', location: 'Remote' }
      ],
      total: 5
    };
  },

  toCsvRows(result: any): string[] {
    if (!Array.isArray(result?.rows) || result.rows.length === 0) {
      return ['empty'];
    }
    const headers = Object.keys(result.rows[0]);
    const headerLine = headers.join(',');
    const lines = result.rows.map((row: any) => headers.map(h => escapeCsv(String(row[h] ?? ''))).join(','));
    return [headerLine, ...lines];
  },

  async ingestDocuments(files: File[]): Promise<any> {
    // In real app: parse CSV/XLS/PDF on backend or via web workers.
    await delay(400);
    return {
      files: files.map(f => ({ name: f.name, size: f.size })),
      indexedAt: new Date().toISOString()
    };
  }
};

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}


