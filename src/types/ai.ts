export interface AiPlanRequest {
  mode: 'assistant' | 'tomorrow-blueprint' | 'breakdown' | 'weekly-plan';
  prompt?: string;
  targetDate?: string;
  context: {
    displayName?: string;
    dailyTaskTarget?: number;
    weekStartDay?: string;
    tasks: Array<{
      id: string;
      title: string;
      due_date: string | null;
      start_time: string | null;
      end_time: string | null;
      estimated_minutes: number | null;
      priority: string;
      status: string;
      category: string | null;
    }>;
    events: Array<{
      id: string;
      title: string;
      event_date: string;
      start_time: string | null;
      end_time: string | null;
      is_deadline: boolean;
    }>;
    habits?: Array<{ title: string; target_per_week: number }>;
  };
}

export interface AiSuggestedChange {
  id: string;
  action: 'reschedule' | 'create_task' | 'break_down' | 'postpone' | 'prioritize';
  taskId?: string;
  title: string;
  reason: string;
  suggestedDate?: string;
  suggestedStartTime?: string;
  suggestedEndTime?: string;
  estimatedMinutes?: number;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  subtasks?: string[];
  selected?: boolean;
}

export interface AiPlanResponse {
  summary: string;
  workloadAssessment: {
    status: 'balanced' | 'light' | 'overloaded';
    totalMinutesPlanned: number;
    conflicts: string[];
    highlights: string[];
  };
  suggestions: AiSuggestedChange[];
  provider: 'gemini' | 'openai';
}
