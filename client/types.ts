export interface Car {
  id: number;
  name: string;
  model: string;
  color: string;
  year: number;
  number: string;
  price: number;
  owner_name: string;
  owner_phone: string;
  created_at: string;
  updated_at: string;
}

export interface CarCreate {
  name: string;
  model: string;
  color: string;
  year: number;
  number: string;
  price: number;
  owner_name: string;
  owner_phone: string;
}

export type MessageType = 'system' | 'status' | 'error' | 'response' | 'user';

export interface ChatMessage {
  type: MessageType;
  content?: string;
  summary?: string;
  query?: string;
  data?: Car[];
  timestamp: number;
}

export interface WebSocketResponse {
  type: MessageType;
  content?: string;
  summary?: string;
  query?: string;
  data?: Car[];
}
