export type OrderStatus = 'Pending' | 'In Progress' | 'Completed' | 'Delivered';

export interface Measurement {
  id: string;
  customerId: string;
  type: 'Shirt' | 'Pant' | 'Panjabi' | 'Other';
  data: Record<string, string>;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: {
    type: string;
    quantity: number;
    measurementId?: string;
    price: number;
  }[];
  totalAmount: number;
  paidAmount: number;
  status: OrderStatus;
  orderDate: string;
  deliveryDate: string;
  notes?: string;
}
