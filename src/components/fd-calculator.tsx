"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  HelpCircle,
  IndianRupee,
  Calendar,
  Percent,
  TrendingUp,
  Landmark,
  Loader2,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getContextualHelp } from "@/ai/flows/contextual-help-flow";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .min(1000, "Minimum investment is ₹1,000.")
    .max(10000000, "Maximum investment is ₹1,00,00,000."),
  rate: z.coerce
    .number({ invalid_type_error: "Please enter a valid rate." })
    .min(1, "Interest rate must be at least 1%.")
    .max(25, "Interest rate cannot exceed 25%."),
  years: z.coerce.number().min(1, "Minimum period is 1 year.").max(40),
  compoundingFrequency: z.enum(["1", "2", "4", "12"]),
});

type FormValues = z.infer<typeof formSchema>;

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function FdCalculator() {
  const { toast } = useToast();
  const [results, setResults] = React.useState({
    maturityAmount: 0,
    interestEarned: 0,
    principal: 100000,
  });
  const [helpContent, setHelpContent] = React.useState<string | null>(null);
  const [isHelpLoading, setIsHelpLoading] = React.useState(false);
  const [activeHelpField, setActiveHelpField] = React.useState<string | null>(
    null
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      rate: 6.5,
      years: 5,
      compoundingFrequency: "4", // Quarterly
    },
  });

  const watchedValues = form.watch();

  React.useEffect(() => {
    const calculateMaturity = (values: FormValues) => {
      const { principal, rate, years, compoundingFrequency } = values;
      const n = parseInt(compoundingFrequency, 10);
      const r = rate / 100;

      const maturityAmount = principal * Math.pow(1 + r / n, n * years);
      const interestEarned = maturityAmount - principal;

      setResults({ maturityAmount, interestEarned, principal });
    };

    const subscription = form.watch((values, { name, type }) => {
      const parsed = formSchema.safeParse(values);
      if (parsed.success) {
        calculateMaturity(parsed.data);
      }
    });

    // Initial calculation
    const initialValues = form.getValues();
    const parsed = formSchema.safeParse(initialValues);
    if(parsed.success){
        calculateMaturity(parsed.data);
    }


    return () => subscription.unsubscribe();
  }, [form]);

  const handleHelp = async (field: string, fieldLabel: string) => {
    setActiveHelpField(field);
    setIsHelpLoading(true);
    setHelpContent(null);
    try {
      const response = await getContextualHelp({ field: fieldLabel });
      setHelpContent(response.helpText);
    } catch (error) {
      console.error("Failed to get contextual help:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load help content. Please try again.",
      });
      // Close popover on error
      setActiveHelpField(null);
    } finally {
      setIsHelpLoading(false);
    }
  };

  const chartData = [
    {
      name: "Amount Breakdown",
      principal: results.principal,
      interest: results.interestEarned,
    },
  ];

  const chartConfig = {
    principal: {
      label: "Principal",
      color: "hsl(var(--chart-2))",
    },
    interest: {
      label: "Interest Earned",
      color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig;


  return (
    <div className="grid md:grid-cols-5 gap-8">
      <Card className="md:col-span-3 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">Investment Details</CardTitle>
          <CardDescription>
            Enter your deposit information below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-6">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>FD Amount</FormLabel>
                      <HelpPopover
                        field="principal"
                        fieldLabel="FD Amount"
                        onHelp={handleHelp}
                        activeHelpField={activeHelpField}
                        isLoading={isHelpLoading}
                        content={helpContent}
                      />
                    </div>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g., 100000"
                          className="pl-9"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="years"
                render={({ field }) => (
                  <FormItem>
                     <div className="flex items-center gap-2">
                        <FormLabel>FD Period (Years)</FormLabel>
                        <HelpPopover
                          field="years"
                          fieldLabel="FD Period"
                          onHelp={handleHelp}
                          activeHelpField={activeHelpField}
                          isLoading={isHelpLoading}
                          content={helpContent}
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <FormControl>
                            <Slider
                            min={1}
                            max={40}
                            step={1}
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                            />
                        </FormControl>
                        <span className="font-semibold w-12 text-center text-primary">
                            {field.value}
                        </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid sm:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="rate"
                    render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center gap-2">
                            <FormLabel>Interest Rate</FormLabel>
                            <HelpPopover
                                field="rate"
                                fieldLabel="Interest"
                                onHelp={handleHelp}
                                activeHelpField={activeHelpField}
                                isLoading={isHelpLoading}
                                content={helpContent}
                            />
                        </div>
                        <div className="relative">
                            <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 6.5" className="pl-9" {...field} />
                            </FormControl>
                        </div>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="compoundingFrequency"
                    render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center gap-2">
                            <FormLabel>Compounding</FormLabel>
                             <HelpPopover
                                field="compoundingFrequency"
                                fieldLabel="Compounding Frequency"
                                onHelp={handleHelp}
                                activeHelpField={activeHelpField}
                                isLoading={isHelpLoading}
                                content={helpContent}
                            />
                        </div>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="12">Monthly</SelectItem>
                                <SelectItem value="4">Quarterly</SelectItem>
                                <SelectItem value="2">Half-Yearly</SelectItem>
                                <SelectItem value="1">Annually</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card className="md:col-span-2 shadow-lg bg-primary/5 dark:bg-card">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <TrendingUp />
            Your Results
          </CardTitle>
          <CardDescription>
            Based on your inputs, here's your estimated return.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-around text-center">
            <div>
              <p className="text-sm text-muted-foreground">Maturity Amount</p>
              <p className="text-3xl font-bold text-primary">
                {currencyFormatter.format(results.maturityAmount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Interest Earned</p>
              <p className="text-3xl font-bold text-accent-foreground">
                {currencyFormatter.format(results.interestEarned)}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold text-sm flex items-center gap-2"><PieChartIcon className="w-4 h-4 text-muted-foreground" />Amount Breakdown</h4>
             <ChartContainer config={chartConfig} className="w-full h-[120px]">
                <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ left: -4, right: 10 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" hide />
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--background))' }}
                        content={<ChartTooltipContent
                            formatter={(value) => currencyFormatter.format(value as number)}
                            indicator="dot"
                        />}
                    />
                    <Legend contentStyle={{ fontSize: '0.8rem' }} />
                    <Bar dataKey="principal" stackId="a" fill="var(--color-principal)" radius={[4, 0, 0, 4]} />
                    <Bar dataKey="interest" stackId="a" fill="var(--color-interest)" radius={[0, 4, 4, 0]} />
                </BarChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type HelpPopoverProps = {
  field: string;
  fieldLabel: string;
  onHelp: (field: string, fieldLabel: string) => void;
  activeHelpField: string | null;
  isLoading: boolean;
  content: string | null;
};

function HelpPopover({
  field,
  fieldLabel,
  onHelp,
  activeHelpField,
  isLoading,
  content,
}: HelpPopoverProps) {
  const isOpen = activeHelpField === field;

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        if (open) {
          onHelp(field, fieldLabel);
        } else {
          // This allows parent to handle closing
          onHelp("", ""); 
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5 rounded-full"
          aria-label={`Help for ${fieldLabel}`}
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" side="top" align="start">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <div className="grid gap-4">
            <h4 className="font-medium leading-none">{fieldLabel}</h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {content}
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
