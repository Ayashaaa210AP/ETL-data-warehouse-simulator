
export interface Review {
  productName: string;
  rating: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  summary: string;
}
