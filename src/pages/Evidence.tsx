import React, { useMemo, useState, useCallback } from 'react';
import { mockEvidenceService } from '../services/mockEvidenceService';
import axios from 'axios';
import { Search, Download, Upload, FileText, Github, Database, AlertCircle, CheckCircle, Clock, Ticket } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

type Provider = 'github' | 'jira' | 'documents';

interface QueryTemplate {
  id: string;
  title: string;
  query: string;
  provider: Provider;
  description: string;
}

const queryTemplates: QueryTemplate[] = [
  {
    id: 'github-no-approval',
    title: 'PRs without approval',
    query: 'How many PRs were merged without approval?',
    provider: 'github',
    description: 'Find PRs that were merged without proper review approval'
  },
  {
    id: 'github-reviewer',
    title: 'PRs by reviewer',
    query: 'Show me all PRs reviewed by Alice and whether she approved or requested changes',
    provider: 'github',
    description: 'Track review activity by specific team members'
  },
  {
    id: 'github-waiting',
    title: 'PRs waiting for review',
    query: 'List PRs that have been waiting for review for more than 24 hours',
    provider: 'github',
    description: 'Identify bottlenecks in the review process'
  },
  {
    id: 'github-recent',
    title: 'Recent PRs',
    query: 'Which PRs were merged in the last 7 days and who approved them?',
    provider: 'github',
    description: 'Get recent activity summary with approvers'
  },
  {
    id: 'jira-workflow',
    title: 'Jira workflow violations',
    query: 'How many tickets were closed without moving through "Approved" state?',
    provider: 'jira',
    description: 'Check compliance with approval workflows'
  },
  {
    id: 'jira-blocked',
    title: 'Blocked tickets',
    query: 'Which tickets are currently blocked waiting for manager approval?',
    provider: 'jira',
    description: 'Identify tickets stuck in approval queue'
  },
  {
    id: 'assets-laptops',
    title: 'Asset inventory',
    query: 'How many laptops are currently active and who owns them?',
    provider: 'documents',
    description: 'Query asset register for equipment tracking'
  }
];

const Evidence: React.FC = () => {
  const [query, setQuery] = useState('Why was PR #456 merged without approval?');
  const [provider, setProvider] = useState<Provider>('github');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [repoOwner, setRepoOwner] = useState('302divya');
  const [repoName, setRepoName] = useState('evidence-hackathon');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const canSearch = useMemo(() => query.trim().length > 0, [query]);

  const processQuery = useCallback(async (queryText: string, providerType: Provider) => {
    const queryLower = queryText.toLowerCase();
    
    // GitHub queries
    if (providerType === 'github') {
      if (queryLower.includes('without approval') || queryLower.includes('no approval')) {
        return axios.post("http://localhost:5001/github-prs-no-approval", {
          repoOwner,
          repoName
        });
      } else if (queryLower.includes('reviewed by')) {
        const reviewer = queryLower.match(/reviewed by (\w+)/)?.[1] || 'alice';
        return axios.post("http://localhost:5001/github-prs-by-reviewer", {
          repoOwner,
          repoName,
          reviewer
        });
      } else if (queryLower.includes('waiting') && queryLower.includes('24 hours')) {
        return axios.post("http://localhost:5001/github-prs-waiting", {
          repoOwner,
          repoName
        });
      } else if (queryLower.includes('last 7 days') || queryLower.includes('recent')) {
        return axios.post("http://localhost:5001/github-prs-recent", {
          repoOwner,
          repoName
        });
      }
    }
    
    // Jira queries
    if (providerType === 'jira') {
      if (queryLower.includes('without') && queryLower.includes('approved')) {
        return axios.post("http://localhost:5001/jira-tickets-workflow", {});
      }
    }
    
    // Document queries - always use the improved endpoint
    if (providerType === 'documents') {
      return axios.post("http://localhost:5001/query-assets", {
        query: queryText
      });
    }
    
    // Fallback for unrecognized queries
    throw new Error(`Query "${queryText}" is not recognized for ${providerType}. Please try a different query or check the examples.`);
  }, [repoOwner, repoName]);

  const onSearch = async () => {
    if (!canSearch) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const response = await processQuery(query, provider);
      setResult(response.data);
      toast.success('Evidence retrieved successfully!');
    } catch (e: any) {
      const errorMessage = e?.response?.data?.error || e?.message || 'Something went wrong';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onTemplateSelect = (template: QueryTemplate) => {
    setQuery(template.query);
    setProvider(template.provider);
    setSelectedTemplate(template.id);
  };

  const onExport = (format: 'csv' | 'json' | 'xlsx') => {
    if (!result) return;
    const fileName = `evidence-${Date.now()}.${format}`;
    let blob: Blob;
    
    if (format === 'json') {
      blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    } else if (format === 'csv') {
      const rows: string[] = mockEvidenceService.toCsvRows(result);
      blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    } else if (format === 'xlsx') {
      // For XLSX export, we'll use a simple approach
      const csvData = mockEvidenceService.toCsvRows(result);
      blob = new Blob([csvData.join('\n')], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    } else {
      // Fallback for any other format
      blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    }
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const onUploadDocs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('documents', file);
      });
      
      const response = await axios.post("http://localhost:5001/upload-documents", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setResult(response.data);
      toast.success('Documents uploaded and parsed successfully!');
    } catch (e: any) {
      const errorMessage = e?.response?.data?.error || e?.message || 'Failed to upload documents';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      e.target.value = '';
    }
  };

  const getProviderIcon = (provider: Provider) => {
    switch (provider) {
      case 'github': return <Github className="w-4 h-4" />;
      case 'jira': return <Ticket className="w-4 h-4" />;
      case 'documents': return <Database className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'merged':
      case 'approved':
      case 'done':
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'waiting':
      case 'pending':
      case 'waiting_for_review':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'changes_requested':
      case 'blocked':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="main-section">
      <Toaster position="top-right" />
      <div className="container">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-white">
            Intelligent Evidence Search Platform
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            Instantly search and analyze audit evidence from GitHub, Jira, and documents using intelligent query processing. 
            Perfect for compliance checks and incident investigations.
          </p>
        </div>

        {/* Smart Search Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-4">
                <Search className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Smart Evidence Search</h2>
                <p className="text-purple-100">Natural language processing for intelligent data retrieval</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Github className="w-5 h-5 mr-2" />
                  <span className="font-semibold">GitHub Analysis</span>
                </div>
                <p className="text-sm text-purple-100">Pull requests, reviews, and merge patterns</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Ticket className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Jira Workflows</span>
                </div>
                <p className="text-sm text-purple-100">Ticket compliance and approval tracking</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Database className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Document Analysis</span>
                </div>
                <p className="text-sm text-purple-100">CSV, Excel, and PDF intelligent search</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Query Interface */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <label htmlFor="provider" className="block text-sm font-bold text-gray-800 mb-3">
                🔍 Data Source
              </label>
              <div className="relative">
                <select
                  id="provider"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 font-medium bg-white"
                  value={provider}
                  onChange={e => setProvider(e.target.value as Provider)}
                >
                  <option value="github" className="text-gray-800">GitHub (Pull Requests)</option>
                  <option value="jira" className="text-gray-800">Jira (Tickets & Workflows)</option>
                  <option value="documents" className="text-gray-800">Documents (CSV/XLSX/PDF)</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                  {getProviderIcon(provider)}
                </div>
              </div>
            </div>

            {/* Add helpful query examples for documents */}
            {provider === 'documents' && (
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-sm font-bold text-gray-800 mb-2">📝 Query Examples:</h4>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>• "How many laptops are currently active?"</div>
                  <div>• "Show laptops that are not active"</div>
                  <div>• "List all equipment in store"</div>
                  <div>• "Which devices are owned by Alice?"</div>
                </div>
              </div>
            )}

            {provider === 'github' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">👤 Repository Owner</label>
                  <input
                    type="text"
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 font-medium bg-white"
                    value={repoOwner}
                    onChange={e => setRepoOwner(e.target.value)}
                    placeholder="username or org"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">📁 Repository Name</label>
                  <input
                    type="text"
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 font-medium bg-white"
                    value={repoName}
                    onChange={e => setRepoName(e.target.value)}
                    placeholder="repository-name"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-8">
            <label htmlFor="query" className="block text-sm font-bold text-gray-800 mb-3">
              💬 Natural Language Query
            </label>
            <textarea
              id="query"
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 h-28 resize-none text-gray-800 font-medium bg-white"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="e.g., Why was PR #456 merged without approval? Show me all laptops assigned to active users..."
            />
          </div>

          <div className="flex flex-wrap gap-4 mt-8">
            <button
              className="flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
              onClick={onSearch}
              disabled={!canSearch || isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  🔍 Processing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-3" />
                  🚀 Search Evidence
                </>
              )}
            </button>

            <label className="flex items-center px-8 py-4 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 rounded-xl hover:from-gray-200 hover:to-gray-300 cursor-pointer transition-all duration-200 shadow-lg hover:shadow-xl font-semibold">
              <Upload className="w-5 h-5 mr-3" />
              📁 Upload Documents
              <input
                type="file"
                multiple
                accept=".csv,.xlsx,.xls,.pdf"
                onChange={onUploadDocs}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8 shadow-lg">
            <div className="flex items-center">
              <AlertCircle className="w-6 h-6 text-red-500 mr-3" />
              <span className="text-red-800 font-bold text-lg">⚠️ Error:</span>
            </div>
            <p className="text-red-700 mt-2 font-medium">{error}</p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {getProviderIcon(result.provider)}
                  <h3 className="text-xl font-bold text-gray-800 ml-3">
                    📊 {result.summary || 'Evidence Results'}
                  </h3>
                  {result.total && (
                    <span className="ml-3 px-4 py-2 bg-purple-100 text-purple-800 text-sm rounded-full font-semibold">
                      {result.total} items found
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    className="flex items-center px-4 py-2 text-sm bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                    onClick={() => onExport('csv')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    📄 CSV
                  </button>
                  <button
                    className="flex items-center px-4 py-2 text-sm bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                    onClick={() => onExport('json')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    📋 JSON
                  </button>
                  <button
                    className="flex items-center px-4 py-2 text-sm bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                    onClick={() => onExport('xlsx')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    📊 XLSX
                  </button>
                </div>
              </div>
            </div>

            <div className="p-8">
              {Array.isArray(result?.rows) && result.rows.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-purple-50 to-blue-50">
                      <tr>
                        {Object.keys(result.rows[0] || {}).map((key) => (
                          <th
                            key={key}
                            className="px-6 py-4 text-left text-sm font-bold text-gray-800 uppercase tracking-wider"
                          >
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {result.rows.map((row: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors duration-200">
                          {Object.keys(result.rows[0] || {}).map((key) => (
                            <td key={key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                              <div className="flex items-center">
                                {key.toLowerCase().includes('status') && getStatusIcon(row[key])}
                                <span className={key.toLowerCase().includes('status') ? 'ml-2' : ''}>
                                  {String(row[key] || 'N/A')}
                                </span>
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : result?.files ? (
                <div className="space-y-6">
                  {result.files.map((file: any, idx: number) => (
                    <div key={idx} className="border-2 border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-gray-800 text-lg">📄 {file.filename}</h4>
                        <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full font-semibold">
                          {file.rowCount} rows
                        </span>
                      </div>
                      {file.data && file.data.length > 0 && (
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-sm">
                            <thead>
                              <tr className="border-b-2 border-gray-200">
                                {Object.keys(file.data[0]).map((key) => (
                                  <th key={key} className="text-left py-3 pr-4 font-bold text-gray-800">
                                    {key}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {file.data.slice(0, 5).map((row: any, rowIdx: number) => (
                                <tr key={rowIdx} className="border-b border-gray-100 hover:bg-gray-50">
                                  {Object.keys(file.data[0]).map((key) => (
                                    <td key={key} className="py-3 pr-4 text-gray-800 font-medium">
                                      {String(row[key] || '')}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {file.data.length > 5 && (
                            <p className="text-sm text-gray-600 mt-3 font-medium">
                              ... and {file.data.length - 5} more rows
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-4">📋 Raw Data</h4>
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 bg-white p-4 rounded-lg border border-gray-200 font-mono">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Evidence;


