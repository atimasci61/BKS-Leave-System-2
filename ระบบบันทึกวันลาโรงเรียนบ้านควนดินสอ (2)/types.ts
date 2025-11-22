export enum LeaveType {
  SICK = 'การลาป่วย',
  MATERNITY = 'การลาคลอดบุตร',
  PATERNITY_ASSISTANCE = 'การลาไปช่วยเหลือภริยาที่คลอดบุตร',
  PERSONAL = 'การลากิจส่วนตัว',
  VACATION = 'การลาพักผ่อน',
  ORDINATION_HAJJ = 'การลาอุปสมบทหรือการลาไปประกอบพิธีฮัจย์',
  MILITARY_SERVICE = 'การลาเข้ารับการตรวจเลือกหรือเข้ารับการเตรียมพล',
  STUDY_TRAINING = 'การลาไปศึกษา ฝึกอบรม ปฏิบัติการวิจัย หรือดูงาน',
  INTERNATIONAL_ORGANIZATION = 'การลาไปปฏิบัติงานในองค์กรระหว่างประเทศ',
  SPOUSE_FOLLOW = 'การลาติดตามคู่สมรส',
  REHABILITATION = 'การลาไปฟื้นฟูสมรรถภาพด้านอาชีพ',
}

export enum LeaveStatus {
  PENDING = 'รออนุมัติ',
  APPROVED = 'อนุมัติ',
  REJECTED = 'ไม่อนุมัติ',
}

export interface Personnel {
  id: number;
  name: string;
  position: string;
  phone?: string;
}

export interface LeaveRequest {
  id: number;
  personnel: Personnel;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}