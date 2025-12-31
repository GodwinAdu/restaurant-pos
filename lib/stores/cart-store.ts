import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MenuItem {
    _id: string; name: string; price: number; category: string; image: string;
    description: string; isAvailable: boolean; preparationTime: number; rating: number;
    variations?: { name: string; price: number; isAvailable: boolean; }[];
    station: string;
}

interface CartItem extends MenuItem { 
    quantity: number; 
    selectedVariation?: { name: string; price: number; isAvailable: boolean; };
    finalPrice: number;
}

interface Customer {
    id: string; name: string; phone?: string; email?: string; address?: string;
    visits: number; totalSpent: number; lastVisit: Date; loyalty: number;
}

interface CartStore {
    cart: CartItem[];
    customer: Customer | null;
    currentTable: number | null;
    orderNotes: string;
    orderType: 'dine-in' | 'takeaway' | 'delivery';
    
    // Actions
    addToCart: (item: MenuItem, variation?: { name: string; price: number; isAvailable: boolean; }) => void;
    updateQuantity: (id: string, variationName: string | undefined, quantity: number) => void;
    removeFromCart: (id: string, variationName: string | undefined) => void;
    clearCart: () => void;
    setCustomer: (customer: Customer | null) => void;
    setCurrentTable: (table: number | null) => void;
    setOrderNotes: (notes: string) => void;
    setOrderType: (type: 'dine-in' | 'takeaway' | 'delivery') => void;
    
    // Computed values
    getCartTotal: () => number;
    getCartItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            cart: [],
            customer: null,
            currentTable: null,
            orderNotes: '',
            orderType: 'dine-in',
            
            addToCart: (item, variation) => {
                const finalPrice = variation ? variation.price : item.price;
                
                set((state) => {
                    const existing = state.cart.find(cartItem => 
                        cartItem._id === item._id && 
                        cartItem.selectedVariation?.name === variation?.name
                    );
                    
                    if (existing) {
                        return {
                            cart: state.cart.map(cartItem => 
                                cartItem._id === item._id && cartItem.selectedVariation?.name === variation?.name
                                    ? { ...cartItem, quantity: cartItem.quantity + 1 }
                                    : cartItem
                            )
                        };
                    }
                    
                    return {
                        cart: [...state.cart, { 
                            ...item, 
                            quantity: 1, 
                            selectedVariation: variation,
                            finalPrice
                        }]
                    };
                });
            },
            
            updateQuantity: (id, variationName, quantity) => {
                if (quantity <= 0) {
                    get().removeFromCart(id, variationName);
                    return;
                }
                
                set((state) => ({
                    cart: state.cart.map(item => 
                        item._id === id && item.selectedVariation?.name === variationName
                            ? { ...item, quantity }
                            : item
                    )
                }));
            },
            
            removeFromCart: (id, variationName) => {
                set((state) => ({
                    cart: state.cart.filter(item => 
                        !(item._id === id && item.selectedVariation?.name === variationName)
                    )
                }));
            },
            
            clearCart: () => {
                set({ 
                    cart: [], 
                    customer: null, 
                    currentTable: null, 
                    orderNotes: '',
                    orderType: 'dine-in'
                });
            },
            
            setCustomer: (customer) => set({ customer }),
            setCurrentTable: (table) => set({ currentTable: table }),
            setOrderNotes: (notes) => set({ orderNotes: notes }),
            setOrderType: (type) => set({ orderType: type }),
            
            getCartTotal: () => {
                const { cart } = get();
                return cart.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0);
            },
            
            getCartItemCount: () => {
                const { cart } = get();
                return cart.reduce((sum, item) => sum + item.quantity, 0);
            }
        }),
        {
            name: 'pos-cart-storage',
            partialize: (state) => ({
                cart: state.cart,
                customer: state.customer,
                currentTable: state.currentTable,
                orderNotes: state.orderNotes,
                orderType: state.orderType
            })
        }
    )
);