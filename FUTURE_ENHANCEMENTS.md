# PropView — Future Enhancements

## Admin-Managed Content Pages

### Buying Guide (`/tools/buying-guide`)
- Currently uses static mock data in `mockBuyingGuide` (mockData.js)
- **Future**: Admin should be able to create, edit, reorder, and delete guide sections via a CMS-like admin panel
- Sections should support rich text (headings, lists, links, images)
- Consider a WYSIWYG editor for admin content management
- Database table: `buying_guide_sections` (id, heading, content, order, created_at, updated_at)

### Buying Articles (`/tools/articles` and `/tools/articles/:id`)
- Currently uses static mock data in `mockArticles` (mockData.js)
- **Future**: Full article management system where admin can:
  - Create, edit, publish, and unpublish articles
  - Upload article images (currently placeholder)
  - Assign categories and tags
  - Set featured/sponsored articles
  - Schedule publication dates
- Article detail page should support rich HTML content, embedded images, and related article recommendations
- Database tables: `articles` (id, title, slug, summary, content, author, category, tags, image_url, published, publish_date, read_time, created_at, updated_at)
- Consider adding a newsletter subscription system (email collection shown in UI but not functional)

### Financing Page (`/tools/financing`)
- Currently uses static mock data in `mockFinancingArticles` (mockData.js)
- **Future**: Admin should be able to manage financing articles/guides similar to the Buying Guide
- Could integrate with bank API data for real-time interest rates
- Database table: `financing_articles` (id, title, summary, content, category, date, created_at, updated_at)

## Backend Infrastructure (SQL Database)

### Database Schema (Planned)
- `users` — Authentication, roles (admin, agent, buyer)
- `agents` — Agent profiles, REN numbers, agency info
- `properties` — Full property listings with all fields from current mock data
- `property_images` — Image storage references (S3/CDN URLs)
- `saved_searches` — Buyer saved search criteria
- `shortlists` — Buyer shortlisted properties
- `enquiries` — Contact/enquiry logs between buyers and agents
- `articles`, `buying_guide_sections`, `financing_articles` — Admin-managed content

### API Endpoints (Planned)
- REST API with Node.js/Express or Python/FastAPI
- JWT authentication
- Image upload to S3/cloud storage
- Search with full-text indexing

## Map Integration
- Property detail page has a map placeholder
- **Future**: Integrate Google Maps or Mapbox for:
  - Property location pin
  - Nearby places of interest with real distance/time data
  - Street view
  - Area boundary overlays

## Other Enhancements
- Real image uploads replacing storage directory approach
- Email notification system for enquiries
- Agent dashboard with analytics
- Property comparison tool
- Price history charts with real data
- SEO optimization for property pages
