export interface Student {
  id: string;
  tutor_id: string;
  name: string;
  whatsapp_number: string;
  monthly_fee_inr: number;
  due_day: number;
  created_at: string;
  updated_at: string;
}

export interface FeeRecord {
  id: string;
  tutor_id: string;
  student_id: string;
  billing_month: string;
  amount_inr: number;
  due_date: string;
  status: 'unpaid' | 'paid';
  paid_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeeRecordWithStudent extends FeeRecord {
  student: Pick<Student, 'id' | 'name' | 'whatsapp_number' | 'due_day'>;
}
