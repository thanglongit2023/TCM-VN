export enum Gender {
  MALE = 'Nam',
  FEMALE = 'Nữ',
  OTHER = 'Khác',
}

export interface Patient {
  id: string;
  patient_code: string;
  full_name: string;
  gender: Gender;
  birth_year: number;
  phone: string;
  address: string;
  symptoms?: string;
  medical_history?: string;
  paraclinical?: string;
  diagnosis_text?: string;
  created_at: string; // ISO date
  is_deleted?: boolean;
}

export interface Visit {
  id: string;
  visit_code: string;
  patient_id: string;
  visit_date: string; // ISO date
  symptoms: string;
  diagnosis_text: string;
  disease_id?: string;
  treatment_method_id?: string;
  protocol_id?: string;
  notes?: string;
  created_at: string;
}

export interface Disease {
  id: string;
  disease_code: string;
  disease_name: string;
  description?: string;
  common_symptoms?: string;
  notes?: string;
}

export interface TreatmentMethod {
  id: string;
  method_code: string;
  method_name: string;
  description?: string;
  indications?: string;
  contraindications?: string;
  notes?: string;
}

export interface Acupoint {
  id: string;
  acupoint_code: string;
  acupoint_name: string;
  meridian?: string; // Kinh lạc
  body_region?: string; // Vùng cơ thể
  location_desc?: string;
  indications?: string;
  contraindications?: string;
  notes?: string;
}

export interface ProtocolAcupoint {
  acupoint_id: string;
  order_no: number;
  technique_note?: string; // Thủ thuật (bổ/tả/cứu)
}

export interface Protocol {
  id: string;
  protocol_code: string;
  protocol_name: string;
  description?: string;
  indications?: string;
  notes?: string;
  acupoints: ProtocolAcupoint[];
}

// Helper types for charts
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}
