export interface CustomerData {
  id: string;
  age: number;
  usage: number; // GB per month
  complaints: number;
  planType: 'Basic' | 'Premium' | 'Enterprise';
  contractLength: number; // months
  monthlyCharges: number;
  churn: boolean;
}

export const MOCK_CUSTOMERS: CustomerData[] = [
  { id: '1', age: 24, usage: 15, complaints: 3, planType: 'Basic', contractLength: 1, monthlyCharges: 45, churn: true },
  { id: '2', age: 45, usage: 120, complaints: 0, planType: 'Premium', contractLength: 12, monthlyCharges: 85, churn: false },
  { id: '3', age: 32, usage: 45, complaints: 1, planType: 'Basic', contractLength: 6, monthlyCharges: 50, churn: false },
  { id: '4', age: 19, usage: 5, complaints: 5, planType: 'Basic', contractLength: 1, monthlyCharges: 40, churn: true },
  { id: '5', age: 55, usage: 200, complaints: 0, planType: 'Enterprise', contractLength: 24, monthlyCharges: 120, churn: false },
  { id: '6', age: 28, usage: 30, complaints: 2, planType: 'Basic', contractLength: 1, monthlyCharges: 45, churn: true },
  { id: '7', age: 40, usage: 80, complaints: 1, planType: 'Premium', contractLength: 12, monthlyCharges: 75, churn: false },
  { id: '8', age: 35, usage: 10, complaints: 4, planType: 'Basic', contractLength: 3, monthlyCharges: 45, churn: true },
  { id: '9', age: 50, usage: 150, complaints: 0, planType: 'Enterprise', contractLength: 24, monthlyCharges: 110, churn: false },
  { id: '10', age: 22, usage: 25, complaints: 2, planType: 'Basic', contractLength: 1, monthlyCharges: 40, churn: true },
  // Add more to make charts look better
  ...Array.from({ length: 40 }).map((_, i) => {
    const isChurn = Math.random() > 0.7;
    return {
      id: `gen-${i}`,
      age: Math.floor(Math.random() * 50) + 18,
      usage: Math.floor(Math.random() * 200),
      complaints: isChurn ? Math.floor(Math.random() * 5) + 2 : Math.floor(Math.random() * 2),
      planType: ['Basic', 'Premium', 'Enterprise'][Math.floor(Math.random() * 3)] as any,
      contractLength: [1, 6, 12, 24][Math.floor(Math.random() * 4)],
      monthlyCharges: Math.floor(Math.random() * 100) + 30,
      churn: isChurn
    };
  })
];
