import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChefHat, Utensils, Users, BarChart3, Clock, Shield, Zap, Globe } from "lucide-react";

// Custom animations
const floatingAnimation = {
  animation: 'float 6s ease-in-out infinite'
};

const rotatingAnimation = {
  animation: 'rotate 20s linear infinite'
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">RestaurantPOS</span>
                <div className="text-xs text-orange-600">Professional Management</div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/pricing">
                <Button variant="ghost">Pricing</Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-orange-600 hover:bg-orange-700">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Complete Restaurant
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                  {" "}Management System
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                Streamline your restaurant operations with our comprehensive POS system. 
                Manage orders, tables, kitchen operations, and analytics all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
                <Link href="/sign-up">
                  <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-lg px-8 py-3 shadow-lg hover:shadow-xl transition-all">
                    Start Free Trial
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="text-lg px-8 py-3 hover:bg-orange-50 transition-all">
                  Watch Demo
                </Button>
              </div>
              <div className="flex items-center justify-center lg:justify-start space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>30-day free trial</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>No credit card required</span>
                </div>
              </div>
            </div>

            {/* Right 3D Animation */}
            <div className="relative h-96 lg:h-[500px]">
              {/* Floating Plate */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Main Plate */}
                  <div className="w-64 h-64 lg:w-80 lg:h-80 relative" style={floatingAnimation}>
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full shadow-2xl transform rotate-3" style={rotatingAnimation}></div>
                    <div className="absolute inset-2 bg-gradient-to-br from-white to-gray-50 rounded-full shadow-inner"></div>
                    
                    {/* Food Items */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      {/* Burger */}
                      <div className="absolute top-8 left-12 text-8xl transform hover:scale-125 transition-all duration-300 cursor-pointer drop-shadow-2xl" style={{animation: 'foodFloat 4s ease-in-out infinite', animationDelay: '0s'}}>
                        🍔
                      </div>
                      
                      {/* Pizza */}
                      <div className="absolute top-16 right-8 text-7xl transform hover:scale-125 hover:rotate-12 transition-all duration-300 cursor-pointer drop-shadow-2xl" style={{animation: 'wiggle 2s ease-in-out infinite', animationDelay: '0.5s'}}>
                        🍕
                      </div>
                      
                      {/* Salad */}
                      <div className="absolute bottom-12 left-8 text-7xl transform hover:scale-125 transition-all duration-300 cursor-pointer drop-shadow-2xl" style={{animation: 'foodFloat 4s ease-in-out infinite', animationDelay: '1s'}}>
                        🥗
                      </div>
                      
                      {/* Pasta */}
                      <div className="absolute bottom-8 right-12 text-6xl transform hover:scale-125 hover:rotate-12 transition-all duration-300 cursor-pointer drop-shadow-2xl" style={{animation: 'wiggle 2s ease-in-out infinite', animationDelay: '1.5s'}}>
                        🍝
                      </div>
                      
                      {/* Steak */}
                      <div className="text-7xl transform hover:scale-125 transition-all duration-300 cursor-pointer animate-pulse drop-shadow-2xl">
                        🥩
                      </div>
                    </div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute -top-8 -right-8 w-6 h-6 bg-orange-400 rounded-full animate-ping"></div>
                  <div className="absolute -bottom-4 -left-4 w-4 h-4 bg-red-400 rounded-full animate-bounce"></div>
                  <div className="absolute top-1/2 -right-12 w-8 h-8 bg-yellow-400 rounded-full animate-pulse opacity-60"></div>
                </div>
              </div>
              
              {/* Background Decorations */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-200 to-red-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-yellow-200 to-orange-200 rounded-full blur-2xl opacity-40 animate-bounce"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Run Your Restaurant
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From order management to detailed analytics, our platform provides all the tools 
              you need to operate efficiently and profitably.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-6">
                <Utensils className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Point of Sale</h3>
              <p className="text-gray-600 mb-4">
                Intuitive POS system with fast order processing, payment handling, and receipt printing.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Quick order entry</li>
                <li>• Multiple payment methods</li>
                <li>• Split bills & discounts</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6">
                <ChefHat className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Kitchen Display</h3>
              <p className="text-gray-600 mb-4">
                Real-time order management for kitchen staff with preparation time tracking.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Live order updates</li>
                <li>• Preparation timers</li>
                <li>• Order prioritization</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Table Management</h3>
              <p className="text-gray-600 mb-4">
                Efficient table booking, seating management, and customer service coordination.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Visual table layout</li>
                <li>• Reservation system</li>
                <li>• QR code ordering</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-6">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Analytics & Reports</h3>
              <p className="text-gray-600 mb-4">
                Comprehensive reporting with sales analytics, performance metrics, and insights.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Sales reports</li>
                <li>• Performance analytics</li>
                <li>• Inventory tracking</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Staff Management</h3>
              <p className="text-gray-600 mb-4">
                Manage staff schedules, roles, permissions, and performance tracking.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Role-based access</li>
                <li>• Schedule management</li>
                <li>• Performance tracking</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-white/20">
              <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-6">
                <Globe className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Multi-Branch Support</h3>
              <p className="text-gray-600 mb-4">
                Manage multiple restaurant locations from a single dashboard with centralized control.
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Centralized management</li>
                <li>• Branch-specific settings</li>
                <li>• Consolidated reporting</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Restaurant?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of restaurants already using RestaurantPOS to streamline operations and increase profits.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-lg px-8 py-3">
                Start Your Free Trial
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3">
              Contact Sales
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            30-day free trial • No credit card required • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <ChefHat className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold">RestaurantPOS</span>
              </div>
              <p className="text-gray-400 text-sm">
                Professional restaurant management system for modern businesses.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#" className="hover:text-white">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link href="#" className="hover:text-white">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#" className="hover:text-white">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white">Contact</Link></li>
                <li><Link href="#" className="hover:text-white">Training</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#" className="hover:text-white">About</Link></li>
                <li><Link href="#" className="hover:text-white">Privacy</Link></li>
                <li><Link href="#" className="hover:text-white">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 RestaurantPOS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}