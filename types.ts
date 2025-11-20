export enum FlowStep {
  IDLE = 'IDLE',
  USER_INPUT = 'USER_INPUT',
  UI_PROCESSING = 'UI_PROCESSING',
  AGENT_PROCESSING = 'AGENT_PROCESSING',
  MODEL_THINKING = 'MODEL_THINKING',
  TOOL_DECISION = 'TOOL_DECISION',
  FUNCTION_EXECUTION = 'FUNCTION_EXECUTION',
  API_CALL = 'API_CALL',
  RESULT_PROCESSING = 'RESULT_PROCESSING',
  FINAL_RESPONSE = 'FINAL_RESPONSE'
}

export interface LogEntry {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  details?: any;
  type: 'info' | 'request' | 'response' | 'error' | 'function';
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface Place {
  name: string;
  rating: number;
  location: string;
}
