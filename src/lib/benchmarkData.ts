/**
 * Vancouver spending benchmark, built from Statistics Canada's Survey of
 * Household Spending (SHS) and the Consumer Price Index.
 *
 * HOW THIS IS PUT TOGETHER, AND WHAT IT CANNOT DO
 *
 * There is no current StatCan table of average household spending for the
 * Vancouver CMA. The SHS publishes spending for Canada, regions and provinces
 * (11-10-0222-01), and publishes its profile cuts — income quintile, household
 * type, tenure, size of area, age — in separate tables, mostly at the Canada
 * level. (Table 11-10-0230-01 does carry Vancouver, but it is the archived
 * Market Basket Measure: poverty thresholds ending 2016, not average spending.)
 *
 * So a Vancouver figure has to be constructed, and this does it explicitly:
 *   British Columbia 2023 baseline
 *     x profile factors (quintile from BC; type/tenure/age from Canada)
 *     x optional metro uplift (population centres of 1,000,000+, Canada)
 *     x Vancouver/BC CPI inflation from 2023 to 2026-11
 *
 * Every step is a published number, but the combination is an ESTIMATE, not a
 * lookup. Two caveats worth repeating to anyone reading the output:
 *   - The metro uplift is measured against all of Canada, and BC's baseline
 *     already leans urban (Metro Vancouver is over half the province), so
 *     applying it in full overstates. It is therefore opt-in, not baked in.
 *   - Factors multiply independently. A household that is both in the top
 *     quintile and a couple with children gets both factors, which overstates
 *     where the two overlap. Treat the result as a band, not a point.
 *
 * Reference year 2023 (latest SHS); CPI carried to 2026-11.
 * Tables: base 11-10-0222-01, quintile 11-10-0223-01,
 * household type 11-10-0224-01, tenure 11-10-0225-01,
 * area size 11-10-0226-01, age 11-10-0227-01, CPI 18-10-0004-01.
 */

/** SHS summary category a line borrows its profile factors from. */
export type FactorGroup =
  | 'Total current consumption'
  | 'Food expenditures'
  | 'Shelter'
  | 'Transportation'
  | 'Household operations'
  | 'Clothing and accessories'
  | 'Health care'
  | 'Recreation'
  | 'Personal care'

export type FactorSet = Partial<Record<FactorGroup, number>>

export interface BenchmarkLine {
  key: string
  label: string
  group: FactorGroup
  /** Average $/household/year, British Columbia, 2023. */
  bcAnnual2023: number
  /** Multiplier carrying 2023 dollars to 2026-11. */
  cpiToNow: number
  /** The SHS lines summed to make this figure — provenance, not used at runtime. */
  shsLines: string[]
}

export const BENCHMARK_LINES: BenchmarkLine[] = [
  { key: 'housing', label: 'Rent / mortgage', group: 'Shelter', bcAnnual2023: 23583, cpiToNow: 1.105,
    shsLines: ['Owned living quarters', 'Rented living quarters'] },
  { key: 'utilities', label: 'Utilities', group: 'Shelter', bcAnnual2023: 2444, cpiToNow: 1.061,
    shsLines: ['Water, fuel and electricity for principal accommodation'] },
  { key: 'groceries', label: 'Groceries', group: 'Food expenditures', bcAnnual2023: 8530, cpiToNow: 1.1106,
    shsLines: ['Food purchased from stores'] },
  { key: 'dining', label: 'Dining out', group: 'Food expenditures', bcAnnual2023: 3630, cpiToNow: 1.1089,
    shsLines: ['Food purchased from restaurants'] },
  { key: 'transport', label: 'Transport', group: 'Transportation', bcAnnual2023: 12566, cpiToNow: 1.0582,
    shsLines: ['Transportation'] },
  { key: 'comms', label: 'Phone & internet', group: 'Household operations', bcAnnual2023: 3547, cpiToNow: 1.0351,
    shsLines: ['Communications'] },
  { key: 'household', label: 'Household & furnishings', group: 'Household operations', bcAnnual2023: 3375, cpiToNow: 1.0351,
    shsLines: ['Household furnishings and equipment'] },
  { key: 'clothing', label: 'Clothing', group: 'Clothing and accessories', bcAnnual2023: 2558, cpiToNow: 1.0069,
    shsLines: ['Clothing and accessories'] },
  { key: 'health', label: 'Health care', group: 'Health care', bcAnnual2023: 3119, cpiToNow: 1.097,
    shsLines: ['Health care'] },
  { key: 'personal', label: 'Personal care', group: 'Personal care', bcAnnual2023: 1966, cpiToNow: 1.097,
    shsLines: ['Personal care'] },
  { key: 'recreation', label: 'Recreation', group: 'Recreation', bcAnnual2023: 5977, cpiToNow: 1.0051,
    shsLines: ['Recreation'] },
  { key: 'travel', label: 'Travel & accommodation', group: 'Recreation', bcAnnual2023: 1069, cpiToNow: 1.0051,
    shsLines: ['Accommodation away from home'] },
  { key: 'education', label: 'Education', group: 'Recreation', bcAnnual2023: 2130, cpiToNow: 1.0051,
    shsLines: ['Education'] },
  { key: 'gifts', label: 'Gifts & donations', group: 'Household operations', bcAnnual2023: 1892, cpiToNow: 1.0738,
    shsLines: ['Gifts of money, support payments and charitable contributions'] },
]

export const QUINTILE_BC: Record<string, FactorSet> = {
  'q1': {'Total current consumption': 0.573, 'Food expenditures': 0.572, 'Shelter': 0.597, 'Transportation': 0.56, 'Household operations': 0.538, 'Clothing and accessories': 0.634, 'Health care': 0.687, 'Recreation': 0.513, 'Personal care': 0.717},
  'q2': {'Total current consumption': 0.709, 'Food expenditures': 0.716, 'Shelter': 0.721, 'Transportation': 0.749, 'Household operations': 0.757, 'Clothing and accessories': 0.706, 'Health care': 0.855, 'Recreation': 0.473, 'Personal care': 0.619},
  'q3': {'Total current consumption': 0.948, 'Food expenditures': 1.044, 'Shelter': 0.922, 'Transportation': 0.826, 'Household operations': 0.961, 'Clothing and accessories': 1.06, 'Health care': 1.04, 'Recreation': 0.986, 'Personal care': 1.042},
  'q4': {'Total current consumption': 1.175, 'Food expenditures': 1.208, 'Shelter': 1.116, 'Transportation': 1.157, 'Household operations': 1.198, 'Clothing and accessories': 1.033, 'Health care': 1.179, 'Recreation': 1.494, 'Personal care': 1.36},
  'q5': {'Total current consumption': 1.592, 'Food expenditures': 1.457, 'Shelter': 1.64, 'Transportation': 1.704, 'Household operations': 1.542, 'Clothing and accessories': 1.566, 'Health care': 1.237, 'Recreation': 1.53, 'Personal care': 1.262},
}

export const HOUSEHOLD_TYPE: Record<string, FactorSet> = {
  'one': {'Total current consumption': 0.579, 'Food expenditures': 0.544, 'Shelter': 0.662, 'Transportation': 0.489, 'Household operations': 0.615, 'Clothing and accessories': 0.497, 'Health care': 0.624, 'Recreation': 0.515, 'Personal care': 0.563},
  'coupleNoKids': {'Total current consumption': 0.998, 'Food expenditures': 0.972, 'Shelter': 0.95, 'Transportation': 1.056, 'Household operations': 0.955, 'Clothing and accessories': 0.903, 'Health care': 1.17, 'Recreation': 1.205, 'Personal care': 1.01},
  'coupleKids': {'Total current consumption': 1.433, 'Food expenditures': 1.468, 'Shelter': 1.367, 'Transportation': 1.521, 'Household operations': 1.439, 'Clothing and accessories': 1.561, 'Health care': 1.234, 'Recreation': 1.461, 'Personal care': 1.445},
  'coupleOther': {'Total current consumption': 1.537, 'Food expenditures': 1.557, 'Shelter': 1.594, 'Transportation': 1.606, 'Household operations': 1.354, 'Clothing and accessories': 1.659, 'Health care': 1.424, 'Recreation': 1.272, 'Personal care': 1.361},
  'loneParent': {'Total current consumption': 0.958, 'Food expenditures': 0.922, 'Shelter': 0.937, 'Transportation': 0.876, 'Household operations': 1.04, 'Clothing and accessories': 1.086, 'Health care': 1.059, 'Recreation': 0.849, 'Personal care': 1.113},
  'otherHh': {'Total current consumption': 1.012, 'Food expenditures': 1.134, 'Shelter': 1.025, 'Transportation': 0.938, 'Household operations': 1.045, 'Clothing and accessories': 1.064, 'Health care': 0.878, 'Recreation': 0.774, 'Personal care': 0.983},
}

export const TENURE: Record<string, FactorSet> = {
  'owner': {'Total current consumption': 1.121, 'Food expenditures': 1.081, 'Shelter': 1.126, 'Transportation': 1.132, 'Household operations': 1.103, 'Clothing and accessories': 1.051, 'Health care': 1.128, 'Recreation': 1.182, 'Personal care': 1.086},
  'ownerMortgage': {'Total current consumption': 1.359, 'Food expenditures': 1.222, 'Shelter': 1.567, 'Transportation': 1.29, 'Household operations': 1.237, 'Clothing and accessories': 1.322, 'Health care': 1.108, 'Recreation': 1.291, 'Personal care': 1.305},
  'ownerOutright': {'Total current consumption': 0.814, 'Food expenditures': 0.906, 'Shelter': 0.557, 'Transportation': 0.93, 'Household operations': 0.93, 'Clothing and accessories': 0.701, 'Health care': 1.153, 'Recreation': 1.041, 'Personal care': 0.807},
  'renter': {'Total current consumption': 0.758, 'Food expenditures': 0.837, 'Shelter': 0.746, 'Transportation': 0.735, 'Household operations': 0.793, 'Clothing and accessories': 0.897, 'Health care': 0.744, 'Recreation': 0.635, 'Personal care': 0.828},
}

export const AREA_SIZE: Record<string, FactorSet> = {
  'metro1m': {'Total current consumption': 1.095, 'Food expenditures': 1.087, 'Shelter': 1.161, 'Transportation': 1.029, 'Household operations': 1.024, 'Clothing and accessories': 1.172, 'Health care': 1.049, 'Recreation': 0.995, 'Personal care': 1.084},
  'city500k': {'Total current consumption': 0.982, 'Food expenditures': 0.947, 'Shelter': 0.997, 'Transportation': 0.987, 'Household operations': 1.009, 'Clothing and accessories': 0.909, 'Health care': 0.975, 'Recreation': 1.018, 'Personal care': 0.874},
  'city250k': {'Total current consumption': 1.008, 'Food expenditures': 1.051, 'Shelter': 0.991, 'Transportation': 1.049, 'Household operations': 1.056, 'Clothing and accessories': 0.909, 'Health care': 0.925, 'Recreation': 1.026, 'Personal care': 0.965},
  'city100k': {'Total current consumption': 0.922, 'Food expenditures': 0.922, 'Shelter': 0.855, 'Transportation': 1.064, 'Household operations': 0.985, 'Clothing and accessories': 0.892, 'Health care': 0.946, 'Recreation': 0.868, 'Personal care': 0.955},
  'town30k': {'Total current consumption': 0.929, 'Food expenditures': 1.007, 'Shelter': 0.843, 'Transportation': 0.902, 'Household operations': 0.988, 'Clothing and accessories': 0.834, 'Health care': 0.957, 'Recreation': 1.209, 'Personal care': 0.879},
  'townSmall': {'Total current consumption': 0.863, 'Food expenditures': 0.896, 'Shelter': 0.789, 'Transportation': 0.865, 'Household operations': 0.946, 'Clothing and accessories': 0.791, 'Health care': 0.979, 'Recreation': 1.035, 'Personal care': 1.022},
  'rural': {'Total current consumption': 0.819, 'Food expenditures': 0.777, 'Shelter': 0.691, 'Transportation': 0.978, 'Household operations': 0.891, 'Clothing and accessories': 0.768, 'Health care': 0.946, 'Recreation': 0.931, 'Personal care': 0.865},
}

export const AGE_BAND: Record<string, FactorSet> = {
  'under30': {'Total current consumption': 0.897, 'Food expenditures': 0.821, 'Shelter': 0.965, 'Transportation': 0.911, 'Household operations': 0.85, 'Clothing and accessories': 1.108, 'Health care': 0.636, 'Recreation': 0.797, 'Personal care': 0.968},
  'age30s': {'Total current consumption': 1.119, 'Food expenditures': 1.032, 'Shelter': 1.243, 'Transportation': 1.044, 'Household operations': 1.144, 'Clothing and accessories': 1.277, 'Health care': 0.834, 'Recreation': 1.124, 'Personal care': 1.174},
  'age40to54': {'Total current consumption': 1.274, 'Food expenditures': 1.284, 'Shelter': 1.277, 'Transportation': 1.28, 'Household operations': 1.216, 'Clothing and accessories': 1.405, 'Health care': 1.156, 'Recreation': 1.223, 'Personal care': 1.321},
  'age55to64': {'Total current consumption': 1.01, 'Food expenditures': 1.046, 'Shelter': 0.939, 'Transportation': 1.07, 'Household operations': 0.988, 'Clothing and accessories': 0.841, 'Health care': 1.087, 'Recreation': 1.061, 'Personal care': 0.946},
  'age65plus': {'Total current consumption': 0.689, 'Food expenditures': 0.736, 'Shelter': 0.633, 'Transportation': 0.685, 'Household operations': 0.756, 'Clothing and accessories': 0.517, 'Health care': 1.008, 'Recreation': 0.724, 'Personal care': 0.636},
}

