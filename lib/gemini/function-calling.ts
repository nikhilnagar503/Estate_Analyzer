/**
 * Gemini Function Calling Declarations
 * 
 * These are the autonomous tools the Estate Analyzer agent can invoke
 * to complete multi-step real estate analysis tasks.
 * 
 * Strategic Focus: Marathon Agent
 * - Agent plans and executes complex, multi-step property analysis
 * - Uses Gemini Vision for photo understanding
 * - Chains multiple tool calls for comprehensive evaluation
 * - Self-corrects based on results
 */

export const toolDefinitions = [
  {
    name: 'search_properties',
    description: 'Search for properties by location, bedrooms, bathrooms, price range, and other criteria. Returns a list of matching properties with photos, addresses, prices, and basic details.',
    inputSchema: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'City, state, or zip code (e.g., "Austin, TX" or "78701")',
        },
        minPrice: {
          type: 'number',
          description: 'Minimum price in USD',
        },
        maxPrice: {
          type: 'number',
          description: 'Maximum price in USD',
        },
        minBeds: {
          type: 'number',
          description: 'Minimum number of bedrooms',
        },
        maxBeds: {
          type: 'number',
          description: 'Maximum number of bedrooms',
        },
        minBaths: {
          type: 'number',
          description: 'Minimum number of bathrooms',
        },
        maxBaths: {
          type: 'number',
          description: 'Maximum number of bathrooms',
        },
        propertyType: {
          type: 'string',
          enum: ['house', 'condo', 'townhouse', 'land', 'any'],
          description: 'Type of property to search for',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 10)',
        },
      },
      required: ['location'],
    },
  },
  {
    name: 'analyze_property_photos',
    description: 'Analyze property photos using Gemini Vision API. Extracts condition assessment, identifies red flags, estimates repair needs, and evaluates structural/cosmetic condition.',
    inputSchema: {
      type: 'object',
      properties: {
        photoUrls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of photo URLs to analyze (max 10 photos)',
        },
        propertyAddress: {
          type: 'string',
          description: 'Property address for context',
        },
        analysisType: {
          type: 'string',
          enum: ['quick', 'detailed'],
          description: 'Quick = overall condition, Detailed = room-by-room analysis',
        },
      },
      required: ['photoUrls'],
    },
  },
  {
    name: 'fetch_market_data',
    description: 'Fetch comprehensive market data including comparable properties, market trends, school ratings, crime statistics, and neighborhood insights for a given location.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'Property address or location',
        },
        latitude: {
          type: 'number',
          description: 'Latitude coordinate (optional)',
        },
        longitude: {
          type: 'number',
          description: 'Longitude coordinate (optional)',
        },
        radius: {
          type: 'number',
          description: 'Search radius in miles for comparables (default: 1 mile)',
        },
        includeSchools: {
          type: 'boolean',
          description: 'Include nearby school ratings (default: true)',
        },
        includeCrime: {
          type: 'boolean',
          description: 'Include crime statistics (default: true)',
        },
        includePOI: {
          type: 'boolean',
          description: 'Include points of interest like parks, restaurants (default: true)',
        },
      },
      required: ['address'],
    },
  },
  {
    name: 'calculate_investment_score',
    description: 'Calculate a comprehensive investment score (1-100) for a property based on multiple factors: market value alignment (40%), condition (30%), appreciation potential (20%), and risk factors (10%).',
    inputSchema: {
      type: 'object',
      properties: {
        propertyPrice: {
          type: 'number',
          description: 'Listed price in USD',
        },
        marketValue: {
          type: 'number',
          description: 'Estimated market value in USD',
        },
        conditionScore: {
          type: 'number',
          description: 'Property condition score (1-100)',
        },
        marketTrend: {
          type: 'string',
          enum: ['appreciating', 'stable', 'declining'],
          description: 'Market trend direction',
        },
        rentalIncome: {
          type: 'number',
          description: 'Estimated monthly rental income (optional)',
        },
        propertyType: {
          type: 'string',
          description: 'Type of property (house, condo, etc.)',
        },
        location: {
          type: 'string',
          description: 'Property location',
        },
      },
      required: ['propertyPrice', 'marketValue', 'conditionScore'],
    },
  },
  {
    name: 'compare_properties',
    description: 'Compare multiple properties side-by-side. Ranks properties by investment score, generates comparison summaries, and identifies top recommendations.',
    inputSchema: {
      type: 'object',
      properties: {
        properties: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              address: { type: 'string' },
              price: { type: 'number' },
              investmentScore: { type: 'number' },
              conditionScore: { type: 'number' },
              beds: { type: 'number' },
              baths: { type: 'number' },
              sqft: { type: 'number' },
            },
          },
          description: 'Array of properties to compare',
        },
        topN: {
          type: 'number',
          description: 'Number of top recommendations to return (default: 3)',
        },
        comparisonFocus: {
          type: 'string',
          enum: ['investment', 'value', 'condition', 'location'],
          description: 'What aspect to focus comparison on',
        },
      },
      required: ['properties'],
    },
  },
  {
    name: 'generate_report',
    description: 'Generate a comprehensive, professional PDF report with property analysis, photos, market data, investment scores, and recommendations.',
    inputSchema: {
      type: 'object',
      properties: {
        propertyAddress: {
          type: 'string',
          description: 'Property address',
        },
        analysisData: {
          type: 'object',
          description: 'Complete analysis data (photos, scores, market data, etc.)',
        },
        reportFormat: {
          type: 'string',
          enum: ['investor', 'buyer', 'seller'],
          description: 'Target audience for the report',
        },
        includePhotos: {
          type: 'boolean',
          description: 'Include property photos in report (default: true)',
        },
        includeCharts: {
          type: 'boolean',
          description: 'Include market trend charts (default: true)',
        },
      },
      required: ['propertyAddress', 'analysisData'],
    },
  },
];

/**
 * Usage in Gemini API call:
 * 
 * const response = await geminiFlash.generateContent({
 *   contents: [{ role: 'user', parts: [{ text: userMessage }] }],
 *   tools: [{ functionDeclarations: toolDefinitions }],
 * });
 */
