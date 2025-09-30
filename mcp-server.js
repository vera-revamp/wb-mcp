#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';

// Wildberries API configuration
const API_URLS = {
  ADVERT: 'https://advert-api.wildberries.ru',
  ADVERT_MEDIA: 'https://advert-media-api.wildberries.ru',
  ANALYTICS: 'https://seller-analytics-api.wildberries.ru',
  FINANCES: 'https://suppliers-api.wildberries.ru',
  COMMUNICATIONS: 'https://feedbacks-api.wildberries.ru'
};

class WildberriesMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'wildberries-api-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  setupErrorHandling() {
    this.server.onerror = (error) => {
      console.error('[MCP Error]', error);
    };

    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  setupToolHandlers() {
    // Define MCP tools for each HTTP endpoint available in the HTTP server
    /**
     * Each tool spec defines:
     * - name: tool name to expose over MCP
     * - description: brief description
     * - base: one of API_URLS keys to prefix path
     * - path: endpoint path (can include :downloadId)
     * - method: 'GET' | 'POST'
     * - input: 'payload' for body/params or special fields
     * - binary: whether response is binary (we will return base64 text)
     */
    this.endpointTools = [
      { name: 'adv_fullstats', description: 'Campaign statistics', base: 'ADVERT', path: '/adv/v2/fullstats', method: 'POST' },
      { name: 'adv_auto_stat_words', description: 'Auto campaign stats by phrase clusters', base: 'ADVERT', path: '/adv/v2/auto/stat-words', method: 'GET' },
      { name: 'adv_stat_words', description: 'Campaign stats by keywords', base: 'ADVERT', path: '/adv/v1/stat/words', method: 'GET' },
      { name: 'adv_stats_keywords', description: 'Keywords stats for Automatic campaigns', base: 'ADVERT', path: '/adv/v0/stats/keywords', method: 'GET' },
      { name: 'adv_media_stats', description: 'Media campaign statistics', base: 'ADVERT_MEDIA', path: '/adv/v1/stats', method: 'POST' },
      { name: 'nm_report_detail', description: 'Product card statistics for a period', base: 'ANALYTICS', path: '/api/v2/nm-report/detail', method: 'POST' },
      { name: 'nm_report_detail_history', description: 'Product card statistics by days', base: 'ANALYTICS', path: '/api/v2/nm-report/detail/history', method: 'POST' },
      { name: 'nm_report_grouped_history', description: 'Grouped product card statistics', base: 'ANALYTICS', path: '/api/v2/nm-report/grouped/history', method: 'POST' },
      { name: 'search_report', description: 'Search report main data', base: 'ANALYTICS', path: '/api/v2/search-report/report', method: 'POST' },
      { name: 'search_table_groups', description: 'Search report table - groups', base: 'ANALYTICS', path: '/api/v2/search-report/table/groups', method: 'POST' },
      { name: 'search_table_details', description: 'Search report table - details', base: 'ANALYTICS', path: '/api/v2/search-report/table/details', method: 'POST' },
      { name: 'search_product_texts', description: 'Search texts by product', base: 'ANALYTICS', path: '/api/v2/search-report/product/search-texts', method: 'POST' },
      { name: 'search_product_orders', description: 'Orders/positions by product search texts', base: 'ANALYTICS', path: '/api/v2/search-report/product/orders', method: 'POST' },
      { name: 'stocks_groups', description: 'Stocks report - groups', base: 'ANALYTICS', path: '/api/v2/stocks-report/products/groups', method: 'POST' },
      { name: 'stocks_products', description: 'Stocks report - products', base: 'ANALYTICS', path: '/api/v2/stocks-report/products/products', method: 'POST' },
      { name: 'stocks_sizes', description: 'Stocks report - sizes', base: 'ANALYTICS', path: '/api/v2/stocks-report/products/sizes', method: 'POST' },
      { name: 'stocks_offices', description: 'Stocks report - warehouses', base: 'ANALYTICS', path: '/api/v2/stocks-report/offices', method: 'POST' },
      { name: 'nm_report_downloads_create', description: 'Create CSV report', base: 'ANALYTICS', path: '/api/v2/nm-report/downloads', method: 'POST' },
      { name: 'nm_report_downloads_list', description: 'Get CSV reports list', base: 'ANALYTICS', path: '/api/v2/nm-report/downloads', method: 'GET' },
      { name: 'nm_report_downloads_retry', description: 'Regenerate CSV report', base: 'ANALYTICS', path: '/api/v2/nm-report/downloads/retry', method: 'POST' },
      { name: 'nm_report_download_file', description: 'Get CSV report zip file (base64)', base: 'ANALYTICS', path: '/api/v2/nm-report/downloads/file/:downloadId', method: 'GET', binary: true },
      // FINANCES API TOOLS
      { name: 'finances_report_detail', description: 'Get detailed financial report by period', base: 'FINANCES', path: '/api/v1/supplier/reportDetailByPeriod', method: 'POST' },
      { name: 'finances_total_commission', description: 'Get total commission by period', base: 'FINANCES', path: '/api/v1/supplier/totalCommissionByPeriod', method: 'POST' },
      { name: 'finances_document_categories', description: 'Get document categories', base: 'FINANCES', path: '/api/v1/supplier/documentCategories', method: 'GET' },
      { name: 'finances_document_list', description: 'Get documents list', base: 'FINANCES', path: '/api/v1/supplier/documents', method: 'POST' },
      { name: 'finances_download_document', description: 'Download single document', base: 'FINANCES', path: '/api/v1/supplier/documents/:documentId', method: 'GET', binary: true },
      { name: 'finances_download_documents', description: 'Download multiple documents', base: 'FINANCES', path: '/api/v1/supplier/documents/download', method: 'POST', binary: true },
      { name: 'finances_weekly_report', description: 'Generate weekly report', base: 'FINANCES', path: '/api/v1/supplier/weeklyReport', method: 'POST' },
      // COMMUNICATIONS API TOOLS
      { name: 'comm_feedback_by_id', description: 'Get feedback by ID', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/:feedbackId', method: 'GET' },
      { name: 'comm_feedbacks_list', description: 'Get feedbacks list with filters', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks', method: 'GET' },
      { name: 'comm_feedbacks_archive', description: 'Get archived feedbacks', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/archive', method: 'GET' },
      { name: 'comm_feedbacks_count', description: 'Get feedbacks count by period', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/count', method: 'GET' },
      { name: 'comm_new_feedbacks_questions', description: 'Get new unread feedbacks and questions', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/new', method: 'GET' },
      { name: 'comm_question_by_id', description: 'Get question by ID', base: 'COMMUNICATIONS', path: '/api/v1/questions/:questionId', method: 'GET' },
      { name: 'comm_questions_list', description: 'Get questions list with filters', base: 'COMMUNICATIONS', path: '/api/v1/questions', method: 'GET' },
      { name: 'comm_questions_count', description: 'Get questions count by period', base: 'COMMUNICATIONS', path: '/api/v1/questions/count', method: 'GET' },
      { name: 'comm_supplier_valuations', description: 'Get supplier valuations and complaint reasons', base: 'COMMUNICATIONS', path: '/api/v1/supplier/valuations', method: 'GET' },
      { name: 'comm_unanswered_feedback_count', description: 'Get unanswered feedbacks count', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/unanswered/count', method: 'GET' },
      { name: 'comm_unanswered_questions_count', description: 'Get unanswered questions count', base: 'COMMUNICATIONS', path: '/api/v1/questions/unanswered/count', method: 'GET' },
      { name: 'comm_patch_question', description: 'Update question (mark as read/answer)', base: 'COMMUNICATIONS', path: '/api/v1/questions/:questionId', method: 'PATCH' },
      { name: 'comm_post_feedback_answer', description: 'Answer to feedback', base: 'COMMUNICATIONS', path: '/api/v1/feedbacks/:feedbackId/answer', method: 'POST' }
    ];

    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools = this.endpointTools.map((t) => {
        const properties = {
          apiKey: { type: 'string', description: 'Wildberries API key (optional, defaults to env WB_API_KEY)' }
        };

        // Handle path parameters
        if (t.path.includes(':downloadId')) {
          properties.downloadId = { type: 'string', description: 'Download ID for report file' };
        }
        if (t.path.includes(':feedbackId')) {
          properties.feedbackId = { type: 'string', description: 'Feedback ID' };
        }
        if (t.path.includes(':questionId')) {
          properties.questionId = { type: 'string', description: 'Question ID' };
        }
        if (t.path.includes(':documentId')) {
          properties.documentId = { type: 'string', description: 'Document ID' };
        }

        // Handle request parameters based on method
        if (t.method === 'GET') {
          properties.query = { type: 'object', description: 'Query parameters', additionalProperties: true };
        } else {
          properties.payload = { type: 'object', description: 'Request body', additionalProperties: true };
        }

        return {
          name: t.name,
          description: t.description,
          inputSchema: {
            type: 'object',
            properties,
            required: []
          }
        };
      });

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      const spec = this.endpointTools.find((t) => t.name === name);
      if (!spec) {
        return {
          content: [{ type: 'text', text: `Error: Unknown tool ${name}` }],
          isError: true
        };
      }

      try {
        const apiKey = this.resolveApiKey(args);
        const url = this.buildUrl(spec, args);
        const headers = { Authorization: apiKey };
        if (spec.binary) {
          const data = await this.callWbApi(url, spec.method, spec.method === 'GET' ? (args?.query || undefined) : (args?.payload || undefined), headers, { responseType: 'arraybuffer' });
          const base64 = Buffer.from(data).toString('base64');
          return {
            content: [
              { type: 'text', text: base64 }
            ],
            meta: { filename: args?.downloadId ? `report-${args.downloadId}.zip` : 'report.zip', encoding: 'base64', contentType: 'application/zip' }
          };
        }

        const data = await this.callWbApi(
          url,
          spec.method,
          spec.method === 'GET' ? (args?.query || undefined) : (args?.payload || undefined),
          headers
        );

        return {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
        };
      } catch (error) {
        return {
          content: [{ type: 'text', text: `Error: ${error.message}` }],
          isError: true
        };
      }
    });
  }

  resolveApiKey(args) {
    const key = (args && args.apiKey) || process.env.WB_API_KEY;
    if (!key) {
      throw new Error('Missing API key: provide apiKey argument or set WB_API_KEY env');
    }
    return key;
  }

  buildUrl(spec, args) {
    let path = spec.path;
    
    // Replace all path parameters
    if (path.includes(':downloadId')) {
      if (!args || !args.downloadId) {
        throw new Error('downloadId is required');
      }
      path = path.replace(':downloadId', encodeURIComponent(args.downloadId));
    }
    if (path.includes(':feedbackId')) {
      if (!args || !args.feedbackId) {
        throw new Error('feedbackId is required');
      }
      path = path.replace(':feedbackId', encodeURIComponent(args.feedbackId));
    }
    if (path.includes(':questionId')) {
      if (!args || !args.questionId) {
        throw new Error('questionId is required');
      }
      path = path.replace(':questionId', encodeURIComponent(args.questionId));
    }
    if (path.includes(':documentId')) {
      if (!args || !args.documentId) {
        throw new Error('documentId is required');
      }
      path = path.replace(':documentId', encodeURIComponent(args.documentId));
    }
    
    return `${API_URLS[spec.base]}${path}`;
  }

  async callWbApi(url, method, data, headers, options = {}) {
    try {
      const response = await axios(Object.assign({
        method: method,
        url: url,
        data: method !== 'GET' ? data : undefined,
        params: method === 'GET' ? data : undefined,
        headers: headers,
        validateStatus: () => true
      }, options));

      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      }

      if (response.status === 401) {
        throw new Error('Authentication failed. Please check your API key.');
      }

      if (response.status >= 400) {
        throw new Error(`Error from Wildberries API: ${response.statusText}`);
      }

      // If binary response, return raw data buffer
      return options.responseType === 'arraybuffer' ? response.data : response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`API Error: ${error.response.status} - ${error.response.statusText}`);
      }
      throw error;
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Wildberries MCP server running on stdio');
  }
}

const server = new WildberriesMCPServer();
server.run().catch(console.error);
