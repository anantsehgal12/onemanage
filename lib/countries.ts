// Plain data + helpers: safe to import from both server and client code.

export type Country = { code: string; name: string; currency: string }

/** cookie that stores the visitor's manual region choice */
export const REGION_COOKIE = "region"

const RAW: [code: string, name: string, currency: string][] = [
  ["IN", "India", "INR"], ["US", "United States", "USD"], ["GB", "United Kingdom", "GBP"],
  ["CA", "Canada", "CAD"], ["AU", "Australia", "AUD"], ["NZ", "New Zealand", "NZD"],
  ["SG", "Singapore", "SGD"], ["AE", "United Arab Emirates", "AED"], ["SA", "Saudi Arabia", "SAR"],
  ["QA", "Qatar", "QAR"], ["JP", "Japan", "JPY"], ["CN", "China", "CNY"],
  ["KR", "South Korea", "KRW"], ["HK", "Hong Kong", "HKD"], ["ID", "Indonesia", "IDR"],
  ["MY", "Malaysia", "MYR"], ["TH", "Thailand", "THB"], ["PH", "Philippines", "PHP"],
  ["VN", "Vietnam", "VND"], ["PK", "Pakistan", "PKR"], ["BD", "Bangladesh", "BDT"],
  ["LK", "Sri Lanka", "LKR"], ["NP", "Nepal", "NPR"], ["ZA", "South Africa", "ZAR"],
  ["NG", "Nigeria", "NGN"], ["KE", "Kenya", "KES"], ["EG", "Egypt", "EGP"],
  ["BR", "Brazil", "BRL"], ["MX", "Mexico", "MXN"], ["AR", "Argentina", "ARS"],
  ["CL", "Chile", "CLP"], ["CO", "Colombia", "COP"], ["CH", "Switzerland", "CHF"],
  ["SE", "Sweden", "SEK"], ["NO", "Norway", "NOK"], ["DK", "Denmark", "DKK"],
  ["PL", "Poland", "PLN"], ["CZ", "Czechia", "CZK"], ["TR", "Türkiye", "TRY"],
  ["IL", "Israel", "ILS"],
  // eurozone
  ["DE", "Germany", "EUR"], ["FR", "France", "EUR"], ["ES", "Spain", "EUR"],
  ["IT", "Italy", "EUR"], ["NL", "Netherlands", "EUR"], ["BE", "Belgium", "EUR"],
  ["AT", "Austria", "EUR"], ["IE", "Ireland", "EUR"], ["PT", "Portugal", "EUR"],
  ["FI", "Finland", "EUR"], ["GR", "Greece", "EUR"], ["LU", "Luxembourg", "EUR"],
  ["SK", "Slovakia", "EUR"], ["SI", "Slovenia", "EUR"], ["EE", "Estonia", "EUR"],
  ["LV", "Latvia", "EUR"], ["LT", "Lithuania", "EUR"], ["MT", "Malta", "EUR"],
  ["CY", "Cyprus", "EUR"], ["HR", "Croatia", "EUR"],
]

export const COUNTRIES: Country[] = RAW.map(([code, name, currency]) => ({
  code,
  name,
  currency,
})).sort((a, b) => a.name.localeCompare(b.name))

export const currencyFor = (code: string) =>
  COUNTRIES.find((c) => c.code === code)?.currency ?? "USD"

export function nameFor(code: string) {
  const hit = COUNTRIES.find((c) => c.code === code)
  if (hit) return hit.name
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}
