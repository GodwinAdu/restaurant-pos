import { Button } from "@/components/ui/button";
import { Check, Star } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
    const plans = [
        {
            name: "Pay-As-You-Go",
            price: "₵150",
            period: "/branch/month",
            description: "Perfect for any size restaurant",
            features: [
                "₵150 per branch per month",
                "Complete POS system",
                "Kitchen display system",
                "Table management",
                "Menu management",
                "Staff management",
                "Order tracking",
                "Advanced analytics",
                "Inventory tracking",
                "Email & chat support"
            ],
            popular: true
        },
        {
            name: "Enterprise",
            price: "Custom",
            period: "pricing",
            description: "For large restaurant chains",
            features: [
                "Volume discounts available",
                "Custom integrations",
                "White-label options",
                "24/7 phone support",
                "Dedicated account manager",
                "Custom training",
                "API access",
                "Advanced reporting",
                "Multi-location management",
                "Priority feature requests"
            ],
            popular: false
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="bg-white/80 backdrop-blur-md border-b border-white/20">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <Link href="/" className="text-2xl font-bold text-gray-900">
                            RestaurantPOS
                        </Link>
                        <div className="flex items-center space-x-4">
                            <Link href="/sign-in">
                                <Button variant="outline">Sign In</Button>
                            </Link>
                            <Link href="/sign-up">
                                <Button>Get Started</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Simple, Transparent Pricing
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Choose the perfect plan for your restaurant. All plans include a 14-day free trial.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            className={`relative bg-white/70 backdrop-blur-sm rounded-2xl p-8 border shadow-lg ${
                                plan.popular 
                                    ? 'border-blue-200 ring-2 ring-blue-100' 
                                    : 'border-white/20'
                            }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center">
                                        <Star className="w-4 h-4 mr-1" />
                                        Most Popular
                                    </div>
                                </div>
                            )}
                            
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                                <p className="text-gray-600 mb-4">{plan.description}</p>
                                <div className="flex items-baseline justify-center">
                                    <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                                    <span className="text-gray-600 ml-1">{plan.period}</span>
                                </div>
                            </div>

                            <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, featureIndex) => (
                                    <li key={featureIndex} className="flex items-center">
                                        <Check className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                                        <span className="text-gray-700">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link href="/sign-up">
                                <Button 
                                    className={`w-full ${
                                        plan.popular 
                                            ? 'bg-blue-600 hover:bg-blue-700' 
                                            : ''
                                    }`}
                                    variant={plan.popular ? 'default' : 'outline'}
                                >
                                    Start Free Trial
                                </Button>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}