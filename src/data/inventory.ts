export const DISEASE_CATEGORIES = [
  'Hypertension',
  'Type 2 Diabetes',
  'Chronic Asthma',
  'Anticoagulant Therapy',
  'Seasonal Allergy',
] as const

export type DiseaseCategory = (typeof DISEASE_CATEGORIES)[number]

export interface MedStock {
  name: string
  stock: number
  maxStock: number
  unit: string
  description: string
}

export interface ProviderMeta {
  licenseNumber: string
  name: string
  specialty: string
  location: string
}

export const PROVIDERS: ProviderMeta[] = [
  { licenseNumber: 'MK-PHM-001', name: 'Pharmacy Zdravje',      specialty: 'General Pharmacy',      location: 'Skopje Centre' },
  { licenseNumber: 'MK-HOS-002', name: 'City Hospital Skopje',  specialty: 'General Medicine',       location: 'Skopje — Aerodrom' },
  { licenseNumber: 'MK-PHM-003', name: 'Pharmacy Remedika',     specialty: 'Specialized Pharmacy',   location: 'Skopje — Čair' },
  { licenseNumber: 'MK-HC-004',  name: 'Health Center Tetovo',  specialty: 'Primary Care',           location: 'Tetovo' },
]

export const PROVIDER_INVENTORY: Record<string, Record<string, MedStock[]>> = {
  'MK-PHM-001': {
    'Hypertension': [
      { name: 'Lisinopril 10mg',  stock: 340, maxStock: 500,  unit: 'tabs',  description: 'ACE inhibitor — first-line treatment for hypertension' },
      { name: 'Amlodipine 5mg',   stock: 48,  maxStock: 400,  unit: 'tabs',  description: 'Calcium channel blocker for blood pressure control' },
      { name: 'Losartan 50mg',    stock: 180, maxStock: 300,  unit: 'tabs',  description: 'ARB blocker — used when ACE inhibitors cause side effects' },
    ],
    'Type 2 Diabetes': [
      { name: 'Metformin 1000mg',   stock: 250, maxStock: 1000, unit: 'tabs',  description: 'First-line oral medication for type 2 diabetes' },
      { name: 'Insulin Glargine',   stock: 8,   maxStock: 80,   unit: 'vials', description: 'Long-acting basal insulin for blood glucose control' },
    ],
    'Chronic Asthma': [
      { name: 'Salbutamol inhaler', stock: 67, maxStock: 100, unit: 'pcs', description: 'Short-acting bronchodilator for acute asthma relief' },
      { name: 'Budesonide 200mcg',  stock: 35, maxStock: 80,  unit: 'pcs', description: 'Inhaled corticosteroid for inflammation control' },
    ],
    'Anticoagulant Therapy': [
      { name: 'Warfarin 5mg',       stock: 120, maxStock: 200, unit: 'tabs', description: 'Vitamin K antagonist for stroke and clot prevention' },
      { name: 'Rivaroxaban 20mg',   stock: 15,  maxStock: 100, unit: 'tabs', description: 'Direct factor Xa inhibitor — no INR monitoring needed' },
    ],
    'Seasonal Allergy': [
      { name: 'Cetirizine 10mg',       stock: 430, maxStock: 500, unit: 'tabs', description: 'Non-drowsy antihistamine for allergy symptom relief' },
      { name: 'Loratadine 10mg',       stock: 320, maxStock: 500, unit: 'tabs', description: 'Long-acting antihistamine for hay fever and rhinitis' },
      { name: 'Fluticasone spray',     stock: 22,  maxStock: 80,  unit: 'pcs',  description: 'Nasal corticosteroid spray for persistent allergic rhinitis' },
    ],
  },
  'MK-HOS-002': {
    'Hypertension': [
      { name: 'Lisinopril 10mg',  stock: 890, maxStock: 1000, unit: 'tabs',  description: 'ACE inhibitor — first-line treatment for hypertension' },
      { name: 'Amlodipine 5mg',   stock: 540, maxStock: 600,  unit: 'tabs',  description: 'Calcium channel blocker for blood pressure control' },
      { name: 'Losartan 50mg',    stock: 210, maxStock: 500,  unit: 'tabs',  description: 'ARB blocker — used when ACE inhibitors cause side effects' },
    ],
    'Type 2 Diabetes': [
      { name: 'Metformin 1000mg',    stock: 1200, maxStock: 2000, unit: 'tabs',  description: 'First-line oral medication for type 2 diabetes' },
      { name: 'Insulin Glargine',    stock: 45,   maxStock: 200,  unit: 'vials', description: 'Long-acting basal insulin for blood glucose control' },
      { name: 'Empagliflozin 10mg',  stock: 120,  maxStock: 300,  unit: 'tabs',  description: 'SGLT-2 inhibitor — also reduces cardiovascular risk' },
    ],
    'Chronic Asthma': [
      { name: 'Salbutamol inhaler', stock: 145, maxStock: 200, unit: 'pcs',  description: 'Short-acting bronchodilator for acute asthma relief' },
      { name: 'Budesonide 200mcg',  stock: 89,  maxStock: 150, unit: 'pcs',  description: 'Inhaled corticosteroid for inflammation control' },
      { name: 'Montelukast 10mg',   stock: 200, maxStock: 300, unit: 'tabs', description: 'Leukotriene receptor antagonist for long-term asthma control' },
    ],
    'Anticoagulant Therapy': [
      { name: 'Warfarin 5mg',     stock: 450, maxStock: 500, unit: 'tabs', description: 'Vitamin K antagonist for stroke and clot prevention' },
      { name: 'Rivaroxaban 20mg', stock: 95,  maxStock: 200, unit: 'tabs', description: 'Direct factor Xa inhibitor — no INR monitoring needed' },
      { name: 'Apixaban 5mg',     stock: 110, maxStock: 200, unit: 'tabs', description: 'Factor Xa inhibitor with lower bleeding risk profile' },
    ],
    'Seasonal Allergy': [
      { name: 'Cetirizine 10mg',   stock: 700, maxStock: 1000, unit: 'tabs', description: 'Non-drowsy antihistamine for allergy symptom relief' },
      { name: 'Loratadine 10mg',   stock: 85,  maxStock: 500,  unit: 'tabs', description: 'Long-acting antihistamine for hay fever and rhinitis' },
    ],
  },
  'MK-PHM-003': {
    'Hypertension': [
      { name: 'Amlodipine 5mg', stock: 120, maxStock: 300, unit: 'tabs', description: 'Calcium channel blocker for blood pressure control' },
      { name: 'Losartan 50mg',  stock: 290, maxStock: 400, unit: 'tabs', description: 'ARB blocker — used when ACE inhibitors cause side effects' },
    ],
    'Type 2 Diabetes': [
      { name: 'Metformin 1000mg', stock: 560, maxStock: 800, unit: 'tabs',  description: 'First-line oral medication for type 2 diabetes' },
      { name: 'Insulin Glargine', stock: 3,   maxStock: 60,  unit: 'vials', description: 'Long-acting basal insulin for blood glucose control' },
    ],
    'Chronic Asthma': [
      { name: 'Salbutamol inhaler', stock: 28, maxStock: 80,  unit: 'pcs',  description: 'Short-acting bronchodilator for acute asthma relief' },
      { name: 'Montelukast 10mg',   stock: 95, maxStock: 200, unit: 'tabs', description: 'Leukotriene receptor antagonist for long-term asthma control' },
    ],
    'Anticoagulant Therapy': [
      { name: 'Warfarin 5mg',  stock: 75, maxStock: 150, unit: 'tabs', description: 'Vitamin K antagonist for stroke and clot prevention' },
      { name: 'Apixaban 5mg',  stock: 60, maxStock: 100, unit: 'tabs', description: 'Factor Xa inhibitor with lower bleeding risk profile' },
    ],
    'Seasonal Allergy': [
      { name: 'Cetirizine 10mg',   stock: 210, maxStock: 400, unit: 'tabs', description: 'Non-drowsy antihistamine for allergy symptom relief' },
      { name: 'Fluticasone spray', stock: 14,  maxStock: 60,  unit: 'pcs',  description: 'Nasal corticosteroid spray for persistent allergic rhinitis' },
    ],
  },
  'MK-HC-004': {
    'Hypertension': [
      { name: 'Lisinopril 10mg', stock: 210, maxStock: 400, unit: 'tabs', description: 'ACE inhibitor — first-line treatment for hypertension' },
      { name: 'Amlodipine 5mg',  stock: 95,  maxStock: 200, unit: 'tabs', description: 'Calcium channel blocker for blood pressure control' },
    ],
    'Type 2 Diabetes': [
      { name: 'Metformin 1000mg', stock: 780, maxStock: 1000, unit: 'tabs',  description: 'First-line oral medication for type 2 diabetes' },
      { name: 'Insulin Glargine', stock: 22,  maxStock: 100,  unit: 'vials', description: 'Long-acting basal insulin for blood glucose control' },
    ],
    'Chronic Asthma': [
      { name: 'Salbutamol inhaler', stock: 12, maxStock: 80,  unit: 'pcs', description: 'Short-acting bronchodilator for acute asthma relief' },
      { name: 'Budesonide 200mcg',  stock: 45, maxStock: 100, unit: 'pcs', description: 'Inhaled corticosteroid for inflammation control' },
    ],
    'Anticoagulant Therapy': [
      { name: 'Warfarin 5mg',     stock: 6,  maxStock: 100, unit: 'tabs', description: 'Vitamin K antagonist for stroke and clot prevention' },
      { name: 'Rivaroxaban 20mg', stock: 48, maxStock: 150, unit: 'tabs', description: 'Direct factor Xa inhibitor — no INR monitoring needed' },
    ],
    'Seasonal Allergy': [
      { name: 'Cetirizine 10mg',   stock: 330, maxStock: 400, unit: 'tabs', description: 'Non-drowsy antihistamine for allergy symptom relief' },
      { name: 'Loratadine 10mg',   stock: 185, maxStock: 300, unit: 'tabs', description: 'Long-acting antihistamine for hay fever and rhinitis' },
      { name: 'Fluticasone spray', stock: 40,  maxStock: 60,  unit: 'pcs',  description: 'Nasal corticosteroid spray for persistent allergic rhinitis' },
    ],
  },
}

export function stockLevel(stock: number, max: number): 'ok' | 'low' | 'critical' {
  const pct = stock / max
  if (pct >= 0.5) return 'ok'
  if (pct >= 0.15) return 'low'
  return 'critical'
}
