# Wildberries API MCP Server

A comprehensive Model Context Protocol (MCP) server that provides access to all Wildberries APIs through AI assistants like Cursor. This server exposes 41 tools covering Analytics, Advertising, Finances, and Communications APIs.

## 🚀 Features

- **41 MCP Tools** covering all major Wildberries APIs
- **Analytics & Advertising** - Campaign stats, keyword analytics, search reports
- **Sales Funnel** - Product analytics, conversion tracking
- **Stock Management** - Inventory reports and warehouse data
- **Financial Tools** - Revenue reports, commission tracking, document management
- **Communications** - Feedback management, customer questions, supplier valuations
- **CSV Reports** - Generate and download detailed reports
- **Environment-based authentication** - Secure API key management

## 📋 Prerequisites

- Node.js 14+ 
- Wildberries seller account with API access
- MCP-compatible client (Cursor, Claude Desktop, etc.)

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd wildberries-api-mcp-server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Get your Wildberries API token:**
   - Go to [seller.wildberries.ru](https://seller.wildberries.ru/)
   - Login to your seller account
   - Navigate to Settings → API
   - Create a new token with Analytics, Advertising, and Finances permissions

## ⚙️ Configuration

### For Cursor

1. **Update `.mcp.json` with your API token:**
   ```json
   {
     "mcpServers": {
       "wildberries-api": {
         "command": "node",
         "args": ["mcp-server.js"],
         "cwd": "/path/to/wildberries-api-mcp-server",
         "env": {
           "WB_API_KEY": "your_actual_token_here"
         }
       }
     }
   }
   ```

2. **Place `.mcp.json` in your Cursor configuration directory:**
   - **macOS**: `~/Library/Application Support/Cursor/User/globalStorage/`
   - **Windows**: `%APPDATA%\Cursor\User\globalStorage\`
   - **Linux**: `~/.config/Cursor/User/globalStorage/`

3. **Restart Cursor** to load the MCP server

### For Other MCP Clients

Add to your MCP client configuration:

```yaml
# Example for Claude Desktop
mcpServers:
  wildberries-api:
    command: node
    args: ["/path/to/wildberries-api-mcp-server/mcp-server.js"]
    env:
      WB_API_KEY: "your_token_here"
```

## 🎯 Usage

Once configured, you can use natural language to interact with Wildberries APIs:

### Analytics & Advertising
- "Get campaign statistics for campaign ID 8960367"
- "Show me keyword performance for the last month"
- "Get search query report for September 2024"

### Sales & Products
- "Show me product analytics for products 123, 456"
- "Get conversion funnel data for last week"
- "Analyze stock levels for warehouse 123"

### Financial Data
- "Show me financial report for last month"
- "Get commission breakdown for Q3 2024"
- "Download financial documents for September"

### Communications
- "Get unanswered feedbacks count"
- "Show me recent customer questions"
- "Answer feedback ID 12345 with message 'Thank you for your feedback'"

## 🔧 Available Tools

### Analytics & Advertising (5 tools)
- `adv_fullstats` - Campaign statistics
- `adv_auto_stat_words` - Auto campaign stats by phrase clusters
- `adv_stat_words` - Campaign stats by keywords
- `adv_stats_keywords` - Keywords stats for Automatic campaigns
- `adv_media_stats` - Media campaign statistics

### Sales Funnel (3 tools)
- `nm_report_detail` - Product card statistics for a period
- `nm_report_detail_history` - Product card statistics by days
- `nm_report_grouped_history` - Grouped product card statistics

### Search & Analytics (5 tools)
- `search_report` - Search report main data
- `search_table_groups` - Search report table - groups
- `search_table_details` - Search report table - details
- `search_product_texts` - Search texts by product
- `search_product_orders` - Orders/positions by product search texts

### Stock Management (4 tools)
- `stocks_groups` - Stocks report - groups
- `stocks_products` - Stocks report - products
- `stocks_sizes` - Stocks report - sizes
- `stocks_offices` - Stocks report - warehouses

### CSV Reports (4 tools)
- `nm_report_downloads_create` - Create CSV report
- `nm_report_downloads_list` - Get CSV reports list
- `nm_report_downloads_retry` - Regenerate CSV report
- `nm_report_download_file` - Get CSV report zip file (base64)

### Financial Tools (7 tools)
- `finances_report_detail` - Get detailed financial report by period
- `finances_total_commission` - Get total commission by period
- `finances_document_categories` - Get document categories
- `finances_document_list` - Get documents list
- `finances_download_document` - Download single document
- `finances_download_documents` - Download multiple documents
- `finances_weekly_report` - Generate weekly report

### Communications Tools (14 tools)
- `comm_feedback_by_id` - Get feedback by ID
- `comm_feedbacks_list` - Get feedbacks list with filters
- `comm_feedbacks_archive` - Get archived feedbacks
- `comm_feedbacks_count` - Get feedbacks count by period
- `comm_new_feedbacks_questions` - Get new unread feedbacks and questions
- `comm_question_by_id` - Get question by ID
- `comm_questions_list` - Get questions list with filters
- `comm_questions_count` - Get questions count by period
- `comm_supplier_valuations` - Get supplier valuations and complaint reasons
- `comm_unanswered_feedback_count` - Get unanswered feedbacks count
- `comm_unanswered_questions_count` - Get unanswered questions count
- `comm_patch_question` - Update question (mark as read/answer)
- `comm_post_feedback_answer` - Answer to feedback

## 🔒 Security

- **API keys** are stored in environment variables
- **Never commit** your `.mcp.json` with real tokens to version control
- **Use different tokens** for development and production
- **Rotate tokens** regularly for security

## 🐛 Troubleshooting

### Common Issues

1. **"API key is required" error:**
   - Check that `WB_API_KEY` is set in your `.mcp.json`
   - Verify your token is valid and not expired

2. **"Authentication failed" error:**
   - Your API token may be expired
   - Generate a new token from your Wildberries seller dashboard

3. **"Rate limit exceeded" error:**
   - Wait a few minutes before making more requests
   - Wildberries has API rate limits

4. **MCP server not loading:**
   - Ensure Node.js 14+ is installed
   - Check that all dependencies are installed: `npm install`
   - Verify the path in `.mcp.json` is correct

### Debug Mode

Test the MCP server directly:
```bash
# Test server functionality
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}' | node mcp-server.js
```

## 📚 API Documentation

For detailed API documentation, refer to:
- [Wildberries Analytics API](https://seller-analytics-api.wildberries.ru/)
- [Wildberries Advertising API](https://advert-api.wildberries.ru/)
- [Wildberries Finances API](https://suppliers-api.wildberries.ru/)
- [Wildberries Communications API](https://feedbacks-api.wildberries.ru/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Issues**: Create an issue in the repository
- **Documentation**: Check the API documentation links above
- **Wildberries Support**: Contact Wildberries seller support for API-related questions

---

**Happy analyzing with Wildberries! 🛍️📊**
