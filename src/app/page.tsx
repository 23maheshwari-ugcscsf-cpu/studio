import { FdCalculator } from '@/components/fd-calculator';
import { Calculator } from 'lucide-react';

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col items-center justify-center space-y-2 mb-8">
        <div className="flex items-center gap-3">
          <Calculator className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-bold font-headline text-center text-primary">
            Fixed Deposit Forecaster
          </h1>
        </div>
        <p className="text-center text-muted-foreground max-w-2xl">
          Enter your investment details to calculate the future value of your fixed deposit and see your earnings grow.
        </p>
      </div>
      <FdCalculator />
    </main>
  );
}
