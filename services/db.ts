import { 
  Patient, Visit, Disease, TreatmentMethod, Acupoint, Protocol, Gender 
} from '../types';

const STORAGE_KEYS = {
  PATIENTS: 'clinic_tcm_patients',
  VISITS: 'clinic_tcm_visits',
  DISEASES: 'clinic_tcm_diseases',
  METHODS: 'clinic_tcm_methods',
  ACUPOINTS: 'clinic_tcm_acupoints',
  PROTOCOLS: 'clinic_tcm_protocols',
  INIT: 'clinic_tcm_initialized_v2',
};

// Seed Data Generators
const generateId = () => Math.random().toString(36).substr(2, 9);
const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
};

const SEED_PATIENTS: Patient[] = Array.from({ length: 15 }).map((_, i) => ({
  id: generateId(),
  patient_code: `BN${String(i + 1).padStart(3, '0')}`,
  full_name: ['Nguyễn Văn An', 'Trần Thị Bích', 'Lê Văn Cường', 'Phạm Thị Dung', 'Hoàng Văn Em', 'Đỗ Thị Gấm', 'Vũ Văn Hùng', 'Ngô Thị Lan', 'Bùi Văn Minh', 'Đặng Thị Ngọc', 'Hồ Văn Phúc', 'Dương Thị Quỳnh', 'Lý Văn Sâm', 'Mai Thị Tuyết', 'Cao Văn Vinh'][i],
  gender: i % 2 === 0 ? Gender.MALE : Gender.FEMALE,
  birth_year: 1960 + Math.floor(Math.random() * 40),
  phone: `09${Math.floor(Math.random() * 100000000)}`,
  address: `Hà Nội, Quận ${['Ba Đình', 'Hoàn Kiếm', 'Đống Đa', 'Cầu Giấy'][Math.floor(Math.random() * 4)]}`,
  created_at: new Date().toISOString(),
  is_deleted: false,
  diagnosis_text: 'Cần theo dõi'
}));

const SEED_DISEASES: Disease[] = [
  { id: generateId(), disease_code: 'D01', disease_name: 'Đau lưng (Yêu thống)', common_symptoms: 'Đau vùng thắt lưng, hạn chế vận động', description: 'Do phong hàn thấp hoặc thận hư' },
  { id: generateId(), disease_code: 'D02', disease_name: 'Đau vai gáy (Lạc chẩm)', common_symptoms: 'Cứng cổ, đau lan xuống vai', description: 'Do lạnh hoặc sai tư thế' },
  { id: generateId(), disease_code: 'D03', disease_name: 'Mất ngủ (Thất miên)', common_symptoms: 'Khó vào giấc, ngủ hay mơ', description: 'Do tâm tỳ lưỡng hư hoặc can khí uất' },
  { id: generateId(), disease_code: 'D04', disease_name: 'Đau đầu (Đầu thống)', common_symptoms: 'Đau nửa đầu hoặc cả đầu', description: 'Do ngoại cảm hoặc nội thương' },
  { id: generateId(), disease_code: 'D05', disease_name: 'Viêm mũi dị ứng', common_symptoms: 'Hắt hơi, sổ mũi khi lạnh', description: 'Do phế khí hư' },
];

const SEED_METHODS: TreatmentMethod[] = [
  { id: generateId(), method_code: 'M01', method_name: 'Châm cứu', description: 'Dùng kim châm vào huyệt' },
  { id: generateId(), method_code: 'M02', method_name: 'Xoa bóp bấm huyệt', description: 'Dùng tay tác động lên huyệt và cơ' },
  { id: generateId(), method_code: 'M03', method_name: 'Cấy chỉ', description: 'Đưa chỉ catgut vào huyệt' },
  { id: generateId(), method_code: 'M04', method_name: 'Thủy châm', description: 'Tiêm thuốc vào huyệt' },
  { id: generateId(), method_code: 'M05', method_name: 'Thuốc thang', description: 'Sắc uống hàng ngày' },
];

const SEED_ACUPOINTS: Acupoint[] = [
  { id: generateId(), acupoint_code: 'H01', acupoint_name: 'Hợp Cốc', meridian: 'Đại Trường', body_region: 'Tay', indications: 'Đau đầu, đau răng, liệt mặt' },
  { id: generateId(), acupoint_code: 'H02', acupoint_name: 'Túc Tam Lý', meridian: 'Vị', body_region: 'Chân', indications: 'Đau dạ dày, nôn mửa, bổ hư' },
  { id: generateId(), acupoint_code: 'H03', acupoint_name: 'Thận Du', meridian: 'Bàng Quang', body_region: 'Lưng', indications: 'Đau lưng, ù tai, di tinh' },
  { id: generateId(), acupoint_code: 'H04', acupoint_name: 'Nội Quan', meridian: 'Tâm Bào', body_region: 'Tay', indications: 'Đau ngực, mất ngủ, nôn' },
  { id: generateId(), acupoint_code: 'H05', acupoint_name: 'Tam Âm Giao', meridian: 'Tỳ', body_region: 'Chân', indications: 'Rối loạn kinh nguyệt, mất ngủ' },
  { id: generateId(), acupoint_code: 'H06', acupoint_name: 'Phong Trì', meridian: 'Đởm', body_region: 'Cổ gáy', indications: 'Đau vai gáy, cảm mạo' },
];

// Protocol depends on Acupoint IDs, so we generate them dynamically in init
let SEED_PROTOCOLS: Protocol[] = [];
let SEED_VISITS: Visit[] = [];

// Service Class
class DBService {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.INIT)) {
      // Initialize seed data
      localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(SEED_PATIENTS));
      localStorage.setItem(STORAGE_KEYS.DISEASES, JSON.stringify(SEED_DISEASES));
      localStorage.setItem(STORAGE_KEYS.METHODS, JSON.stringify(SEED_METHODS));
      localStorage.setItem(STORAGE_KEYS.ACUPOINTS, JSON.stringify(SEED_ACUPOINTS));

      // Create Protocols
      const points = SEED_ACUPOINTS;
      const protocols: Protocol[] = [
        {
          id: generateId(),
          protocol_code: 'P01',
          protocol_name: 'Phác đồ Đau lưng cấp',
          description: 'Điều trị đau lưng do lạnh',
          acupoints: [
            { acupoint_id: points[2].id, order_no: 1, technique_note: 'Châm tả' }, // Than Du
            { acupoint_id: points[1].id, order_no: 2, technique_note: 'Châm bình' }, // Tuc Tam Ly
          ]
        },
        {
          id: generateId(),
          protocol_code: 'P02',
          protocol_name: 'Phác đồ Mất ngủ',
          description: 'An thần định chí',
          acupoints: [
             { acupoint_id: points[3].id, order_no: 1, technique_note: 'Bổ' }, // Noi Quan
             { acupoint_id: points[4].id, order_no: 2, technique_note: 'Bổ' }, // Tam Am Giao
          ]
        }
      ];
      localStorage.setItem(STORAGE_KEYS.PROTOCOLS, JSON.stringify(protocols));

      // Create Visits
      const visits: Visit[] = [];
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      for (let i = 0; i < 40; i++) {
        const patient = SEED_PATIENTS[Math.floor(Math.random() * SEED_PATIENTS.length)];
        const disease = SEED_DISEASES[Math.floor(Math.random() * SEED_DISEASES.length)];
        const method = SEED_METHODS[Math.floor(Math.random() * SEED_METHODS.length)];
        
        visits.push({
          id: generateId(),
          visit_code: `V${String(i + 1).padStart(4, '0')}`,
          patient_id: patient.id,
          visit_date: randomDate(thirtyDaysAgo, now),
          symptoms: disease.common_symptoms || 'Đau nhẹ',
          diagnosis_text: disease.disease_name,
          disease_id: disease.id,
          treatment_method_id: method.id,
          notes: 'Bệnh nhân đáp ứng tốt',
          created_at: new Date().toISOString()
        });
      }
      // Ensure some visits are today
      visits.push({
         id: generateId(), visit_code: 'V9999', patient_id: SEED_PATIENTS[0].id, 
         visit_date: new Date().toISOString(), symptoms: 'Đau cấp', diagnosis_text: 'Đau lưng',
         disease_id: SEED_DISEASES[0].id, treatment_method_id: SEED_METHODS[0].id, created_at: new Date().toISOString()
      });

      localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(visits));
      localStorage.setItem(STORAGE_KEYS.INIT, 'true');
    }
  }

  // Generic Helpers
  private get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Patients
  getPatients() { return this.get<Patient>(STORAGE_KEYS.PATIENTS).filter(p => !p.is_deleted); }
  savePatient(data: Patient) {
    const list = this.get<Patient>(STORAGE_KEYS.PATIENTS);
    const idx = list.findIndex(i => i.id === data.id);
    if (idx >= 0) list[idx] = data;
    else list.push({ ...data, id: generateId(), created_at: new Date().toISOString() });
    this.set(STORAGE_KEYS.PATIENTS, list);
  }
  deletePatient(id: string) {
    const list = this.get<Patient>(STORAGE_KEYS.PATIENTS);
    const idx = list.findIndex(i => i.id === id);
    if (idx >= 0) {
      list[idx].is_deleted = true;
      this.set(STORAGE_KEYS.PATIENTS, list);
    }
  }

  // Visits
  getVisits() { return this.get<Visit>(STORAGE_KEYS.VISITS); }
  saveVisit(data: Visit) {
    const list = this.get<Visit>(STORAGE_KEYS.VISITS);
    const idx = list.findIndex(i => i.id === data.id);
    if (idx >= 0) list[idx] = data;
    else list.push({ ...data, id: generateId(), created_at: new Date().toISOString() });
    this.set(STORAGE_KEYS.VISITS, list);
  }
  deleteVisit(id: string) {
    const list = this.get<Visit>(STORAGE_KEYS.VISITS).filter(v => v.id !== id);
    this.set(STORAGE_KEYS.VISITS, list);
  }

  // Catalogs
  getDiseases() { return this.get<Disease>(STORAGE_KEYS.DISEASES); }
  saveDisease(data: Disease) {
     const list = this.get<Disease>(STORAGE_KEYS.DISEASES);
     const idx = list.findIndex(i => i.id === data.id);
     if (idx >= 0) list[idx] = data;
     else list.push({ ...data, id: generateId() });
     this.set(STORAGE_KEYS.DISEASES, list);
  }
  deleteDisease(id: string) { this.set(STORAGE_KEYS.DISEASES, this.get<Disease>(STORAGE_KEYS.DISEASES).filter(i => i.id !== id)); }

  getMethods() { return this.get<TreatmentMethod>(STORAGE_KEYS.METHODS); }
  saveMethod(data: TreatmentMethod) {
    const list = this.get<TreatmentMethod>(STORAGE_KEYS.METHODS);
    const idx = list.findIndex(i => i.id === data.id);
    if (idx >= 0) list[idx] = data;
    else list.push({ ...data, id: generateId() });
    this.set(STORAGE_KEYS.METHODS, list);
  }
  deleteMethod(id: string) { this.set(STORAGE_KEYS.METHODS, this.get<TreatmentMethod>(STORAGE_KEYS.METHODS).filter(i => i.id !== id)); }

  getAcupoints() { return this.get<Acupoint>(STORAGE_KEYS.ACUPOINTS); }
  saveAcupoint(data: Acupoint) {
    const list = this.get<Acupoint>(STORAGE_KEYS.ACUPOINTS);
    const idx = list.findIndex(i => i.id === data.id);
    if (idx >= 0) list[idx] = data;
    else list.push({ ...data, id: generateId() });
    this.set(STORAGE_KEYS.ACUPOINTS, list);
  }
  deleteAcupoint(id: string) { this.set(STORAGE_KEYS.ACUPOINTS, this.get<Acupoint>(STORAGE_KEYS.ACUPOINTS).filter(i => i.id !== id)); }

  getProtocols() { return this.get<Protocol>(STORAGE_KEYS.PROTOCOLS); }
  saveProtocol(data: Protocol) {
    const list = this.get<Protocol>(STORAGE_KEYS.PROTOCOLS);
    const idx = list.findIndex(i => i.id === data.id);
    if (idx >= 0) list[idx] = data;
    else list.push({ ...data, id: generateId() });
    this.set(STORAGE_KEYS.PROTOCOLS, list);
  }
  deleteProtocol(id: string) { this.set(STORAGE_KEYS.PROTOCOLS, this.get<Protocol>(STORAGE_KEYS.PROTOCOLS).filter(i => i.id !== id)); }
  
  // Bulk Import
  importData(type: 'patients' | 'diseases' | 'acupoints' | 'methods', data: any[]) {
    // Basic implementation that appends new data
    // In real app, we would validate uniqueness of codes
    const map = {
      patients: STORAGE_KEYS.PATIENTS,
      diseases: STORAGE_KEYS.DISEASES,
      acupoints: STORAGE_KEYS.ACUPOINTS,
      methods: STORAGE_KEYS.METHODS
    };
    
    const key = map[type];
    const current = this.get<any>(key);
    const newData = data.map(d => ({ ...d, id: generateId(), created_at: new Date().toISOString() }));
    this.set(key, [...current, ...newData]);
  }
}

export const db = new DBService();
