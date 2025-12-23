export const CURRENCIES = {
  XOF: { code: 'XOF', symbol: 'FCFA', rate: 615, name: 'West African CFA', flag: '🇸🇳' },
  USD: { code: 'USD', symbol: '$', rate: 1, name: 'US Dollar', flag: '🇺🇸' },
  NGN: { code: 'NGN', symbol: '₦', rate: 1650, name: 'Nigerian Naira', flag: '🇳🇬' },
  KES: { code: 'KES', symbol: 'KSh', rate: 130, name: 'Kenyan Shilling', flag: '🇰🇪' },
  ZAR: { code: 'ZAR', symbol: 'R', rate: 18.5, name: 'South African Rand', flag: '🇿🇦' },
  GHS: { code: 'GHS', symbol: '₵', rate: 15.8, name: 'Ghanaian Cedi', flag: '🇬🇭' },
  EGP: { code: 'EGP', symbol: 'E£', rate: 48.5, name: 'Egyptian Pound', flag: '🇪🇬' },
  RWF: { code: 'RWF', symbol: 'FRw', rate: 1350, name: 'Rwandan Franc', flag: '🇷🇼' },
};

export type CurrencyCode = keyof typeof CURRENCIES;

export const formatPrice = (amountInUSD: number, currency: CurrencyCode): string => {
  const { rate } = CURRENCIES[currency];
  const converted = amountInUSD * rate;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(converted);
};

export const convertPrice = (amountInUSD: number, currency: CurrencyCode): number => {
  return amountInUSD * CURRENCIES[currency].rate;
}

export const convertToUSD = (amountInLocal: number, currency: CurrencyCode): number => {
  return amountInLocal / CURRENCIES[currency].rate;
}

// Simulating geolocation based currency detection
export const detectUserCurrency = (): CurrencyCode => {
  // In a real app, this would use IP geolocation
  // Defaulting to XOF (Senegal) as per requirement
  return 'XOF';
};
