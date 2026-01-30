export interface Child {
  id: string;
  name: string;
  birthDate: string;
  guardianName: string;
  phone: string;
  address: string;
  community: string;
  healthNotes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  date: string;
  type: 'alimentacao' | 'material' | 'evento' | 'transporte' | 'outros';
  amount: number;
  description: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  type: 'reuniao' | 'visita' | 'campanha' | 'acao_social' | 'outro';
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'coordinator' | 'leader';
}

export type ExpenseType = Expense['type'];
export type EventType = Event['type'];
export type UserRole = User['role'];
