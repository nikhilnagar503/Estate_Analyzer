/**
 * Function Parameter Validators
 * 
 * Uses Zod to validate all parameters for the 6 agent tools.
 * Ensures data integrity before tool execution.
 */

import { z } from 'zod';

// ==================== 1. search_properties Validator ====================

export const SearchPropertiesSchema = z.object({
  location: z.string().min(2, 'Location must be at least 2 characters').max(100),
  minPrice: z.number().min(0).max(100000000).optional(),
  maxPrice: z.number().min(0).max(100000000).optional(),
  minBeds: z.number().int().min(0).max(20).optional(),
  maxBeds: z.number().int().min(0).max(20).optional(),
  minBaths: z.number().min(0).max(20).optional(),
  maxBaths: z.number().min(0).max(20).optional(),
  propertyType: z.enum(['house', 'condo', 'townhouse', 'land', 'any']).optional(),
  limit: z.number().int().min(1).max(100).optional().default(10),
}).refine(
  (data) => {
    // Ensure minPrice <= maxPrice if both provided
    if (data.minPrice !== undefined && data.maxPrice !== undefined) {
      return data.minPrice <= data.maxPrice;
    }
    return true;
  },
  { message: 'minPrice must be less than or equal to maxPrice' }
).refine(
  (data) => {
    // Ensure minBeds <= maxBeds if both provided
    if (data.minBeds !== undefined && data.maxBeds !== undefined) {
      return data.minBeds <= data.maxBeds;
    }
    return true;
  },
  { message: 'minBeds must be less than or equal to maxBeds' }
);

export type SearchPropertiesParams = z.infer<typeof SearchPropertiesSchema>;

// ==================== 2. analyze_property_photos Validator ====================

const URLSchema = z.string().url('Must be a valid URL').refine(
  (url) => {
    // Check if URL points to an image
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const lowerUrl = url.toLowerCase();
    return imageExtensions.some(ext => lowerUrl.includes(ext)) || lowerUrl.includes('image');
  },
  { message: 'URL must point to an image file' }
);

export const AnalyzePropertyPhotosSchema = z.object({
  photoUrls: z.array(URLSchema)
    .min(1, 'At least 1 photo required')
    .max(10, 'Maximum 10 photos allowed'),
  propertyAddress: z.string().max(200).optional(),
  analysisType: z.enum(['quick', 'detailed']).optional().default('quick'),
});

export type AnalyzePropertyPhotosParams = z.infer<typeof AnalyzePropertyPhotosSchema>;

// ==================== 3. fetch_market_data Validator ====================

export const FetchMarketDataSchema = z.object({
  address: z.string().min(5, 'Address must be at least 5 characters').max(200),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radius: z.number().min(0.1).max(50).optional().default(1), // In miles
  includeSchools: z.boolean().optional().default(true),
  includeCrime: z.boolean().optional().default(true),
  includePOI: z.boolean().optional().default(true),
});

export type FetchMarketDataParams = z.infer<typeof FetchMarketDataSchema>;

// ==================== 4. calculate_investment_score Validator ====================

export const CalculateInvestmentScoreSchema = z.object({
  propertyPrice: z.number().min(1000, 'Price must be at least $1,000').max(100000000),
  marketValue: z.number().min(1000, 'Market value must be at least $1,000').max(100000000),
  conditionScore: z.number().min(1).max(100, 'Condition score must be 1-100'),
  marketTrend: z.enum(['appreciating', 'stable', 'declining']).optional(),
  rentalIncome: z.number().min(0).max(100000).optional(),
  propertyType: z.string().max(50).optional(),
  location: z.string().max(100).optional(),
}).refine(
  (data) => {
    // Warn if price is significantly higher than market value (>50% over)
    const priceRatio = data.propertyPrice / data.marketValue;
    return priceRatio <= 2.0; // Allow up to 2x, but flag as unusual
  },
  { message: 'Property price seems unusually high compared to market value (>200%)' }
);

export type CalculateInvestmentScoreParams = z.infer<typeof CalculateInvestmentScoreSchema>;

// ==================== 5. compare_properties Validator ====================

const PropertySchema = z.object({
  id: z.string().min(1),
  address: z.string().min(5).max(200),
  price: z.number().min(0),
  investmentScore: z.number().min(1).max(100),
  conditionScore: z.number().min(1).max(100),
  beds: z.number().int().min(0).max(20),
  baths: z.number().min(0).max(20),
  sqft: z.number().int().min(100).max(50000),
});

export const ComparePropertiesSchema = z.object({
  properties: z.array(PropertySchema)
    .min(2, 'At least 2 properties required for comparison')
    .max(20, 'Maximum 20 properties for comparison'),
  topN: z.number().int().min(1).max(10).optional().default(3),
  comparisonFocus: z.enum(['investment', 'value', 'condition', 'location']).optional().default('investment'),
});

export type ComparePropertiesParams = z.infer<typeof ComparePropertiesSchema>;
export type PropertyData = z.infer<typeof PropertySchema>;

// ==================== 6. generate_report Validator ====================

export const GenerateReportSchema = z.object({
  propertyAddress: z.string().min(5, 'Address required').max(200),
  analysisData: z.object({}).passthrough(), // Complex object, validated elsewhere
  reportFormat: z.enum(['investor', 'buyer', 'seller']).optional().default('investor'),
  includePhotos: z.boolean().optional().default(true),
  includeCharts: z.boolean().optional().default(true),
});

export type GenerateReportParams = z.infer<typeof GenerateReportSchema>;

// ==================== Helper Functions ====================

/**
 * Validate any tool parameters using the appropriate schema
 */
export function validateToolParams<T>(
  toolName: string,
  params: unknown
): { success: true; data: T } | { success: false; error: string } {
  try {
    let schema: z.ZodSchema<any>;

    switch (toolName) {
      case 'search_properties':
        schema = SearchPropertiesSchema;
        break;
      case 'analyze_property_photos':
        schema = AnalyzePropertyPhotosSchema;
        break;
      case 'fetch_market_data':
        schema = FetchMarketDataSchema;
        break;
      case 'calculate_investment_score':
        schema = CalculateInvestmentScoreSchema;
        break;
      case 'compare_properties':
        schema = ComparePropertiesSchema;
        break;
      case 'generate_report':
        schema = GenerateReportSchema;
        break;
      default:
        return {
          success: false,
          error: `Unknown tool: ${toolName}`,
        };
    }

    const result = schema.safeParse(params);

    if (result.success) {
      return { success: true, data: result.data as T };
    } else {
      const errorMessages = result.error.issues
        .map((err) => `${err.path.join('.')}: ${err.message}`)
        .join('; ');
      return {
        success: false,
        error: `Validation failed: ${errorMessages}`,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: `Unexpected validation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Type guard to check if validation succeeded
 */
export function isValidationSuccess<T>(
  result: { success: true; data: T } | { success: false; error: string }
): result is { success: true; data: T } {
  return result.success === true;
}
