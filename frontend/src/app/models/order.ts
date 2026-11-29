export type OrderStatus = 'new' | 'confirmed' | 'fulfilled' | 'cancelled';

export interface OrderItem {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  notes: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'חדשה',
  confirmed: 'אושרה',
  fulfilled: 'סופקה',
  cancelled: 'בוטלה',
};
