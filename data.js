// ============================================================
// TESDAConnect — Seed / Mock Data
// ============================================================

const SEED_TRAINEES = [
  { id:'T-2024-001', firstName:'Juan',      middleName:'A.',       lastName:'Dela Cruz',   dob:'2000-03-12', gender:'Male',   civil:'Single',  contact:'09171234567', email:'juan@email.com',      address:'Brgy. Tangkalan, Mamburao',  barangay:'Tangkalan', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0001', batch:'Batch 1', course:'Electrical Installation and Maintenance NC II', startDate:'2024-01-15', endDate:'2024-04-15', trainer:'Instructor Reyes', status:'Verified',    docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:true,  tesdaForm:true  }, createdAt:'2025-01-15', updatedAt:'2025-02-01' },
  { id:'T-2024-002', firstName:'Maria',     middleName:'C.',       lastName:'Santos',      dob:'2001-07-22', gender:'Female', civil:'Single',  contact:'09281234567', email:'maria@email.com',     address:'Brgy. Tangkalan, Mamburao',  barangay:'Tangkalan', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0002', batch:'Batch 1', course:'Cookery NC II',                              startDate:'2024-01-15', endDate:'2024-04-15', trainer:'Instructor Santos', status:'Incomplete', docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:false, photo:false, tesdaForm:true  }, createdAt:'2025-01-15', updatedAt:'2025-01-16' },
  { id:'T-2024-003', firstName:'Pedro',     middleName:'B.',       lastName:'Reyes',       dob:'1999-11-05', gender:'Male',   civil:'Single',  contact:'09391234567', email:'pedro@email.com',     address:'Brgy. Caguray, Mamburao',    barangay:'Caguray',   municipality:'Mamburao', province:'Occidental Mindoro', tesda:'',                batch:'Batch 2', course:'Welding NC II',                              startDate:'2024-02-01', endDate:'2024-05-01', trainer:'Instructor Reyes', status:'Draft',      docs:{ birthCert:true,  validId:false, barangayClearance:false, medical:false, photo:true,  tesdaForm:false }, createdAt:'2025-01-20', updatedAt:'2025-01-20' },
  { id:'T-2024-004', firstName:'Ana',       middleName:'L.',       lastName:'Villanueva',  dob:'2002-04-18', gender:'Female', civil:'Single',  contact:'09451234567', email:'ana@email.com',       address:'Brgy. San Roque, Mamburao',  barangay:'San Roque', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0004', batch:'Batch 2', course:'Housekeeping NC II',                          startDate:'2024-02-01', endDate:'2024-05-01', trainer:'Instructor Santos', status:'Verified',    docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:true,  tesdaForm:true  }, createdAt:'2025-01-20', updatedAt:'2025-02-05' },
  { id:'T-2024-005', firstName:'Carlo',     middleName:'M.',       lastName:'Manalo',      dob:'2000-09-30', gender:'Male',   civil:'Single',  contact:'09561234567', email:'carlo@email.com',     address:'Brgy. Sto. Niño, Mamburao',  barangay:'Sto. Niño', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0005', batch:'Batch 3', course:'Plumbing NC II',                              startDate:'2024-03-01', endDate:'2024-06-01', trainer:'Instructor Reyes', status:'Submitted',  docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:true,  tesdaForm:false }, createdAt:'2025-02-01', updatedAt:'2025-02-10' },
  { id:'T-2024-006', firstName:'Rosa',      middleName:'P.',       lastName:'Fernandez',   dob:'2001-01-14', gender:'Female', civil:'Single',  contact:'09671234567', email:'rosa@email.com',      address:'Brgy. Tangkalan, Mamburao',  barangay:'Tangkalan', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0006', batch:'Batch 3', course:'Electrical Installation and Maintenance NC II', startDate:'2024-03-01', endDate:'2024-06-01', trainer:'Instructor Santos', status:'Verified',    docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:true,  tesdaForm:true  }, createdAt:'2025-02-01', updatedAt:'2025-02-15' },
  { id:'T-2024-007', firstName:'Miguel',    middleName:'T.',       lastName:'Torres',      dob:'2003-06-25', gender:'Male',   civil:'Single',  contact:'09781234567', email:'miguel@email.com',    address:'Brgy. Caguray, Mamburao',    barangay:'Caguray',   municipality:'Mamburao', province:'Occidental Mindoro', tesda:'',                batch:'Batch 4', course:'Cookery NC II',                              startDate:'2024-04-01', endDate:'2024-07-01', trainer:'Instructor Reyes', status:'Draft',      docs:{ birthCert:false, validId:false, barangayClearance:true,  medical:false, photo:false, tesdaForm:false }, createdAt:'2025-02-15', updatedAt:'2025-02-15' },
  { id:'T-2024-008', firstName:'Liza',      middleName:'R.',       lastName:'Ramos',       dob:'2000-12-08', gender:'Female', civil:'Single',  contact:'09891234567', email:'liza@email.com',      address:'Brgy. San Roque, Mamburao',  barangay:'San Roque', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0008', batch:'Batch 4', course:'Welding NC II',                              startDate:'2024-04-01', endDate:'2024-07-01', trainer:'Instructor Santos', status:'Incomplete', docs:{ birthCert:true,  validId:true,  barangayClearance:false, medical:false, photo:true,  tesdaForm:true  }, createdAt:'2025-02-15', updatedAt:'2025-03-01' },
  { id:'T-2024-009', firstName:'Eduardo',   middleName:'V.',       lastName:'Cruz',        dob:'1998-08-17', gender:'Male',   civil:'Married', contact:'09901234567', email:'eduardo@email.com',   address:'Brgy. Sto. Niño, Mamburao',  barangay:'Sto. Niño', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0009', batch:'Batch 5', course:'Housekeeping NC II',                          startDate:'2024-05-01', endDate:'2024-08-01', trainer:'Instructor Reyes', status:'Verified',    docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:true,  tesdaForm:true  }, createdAt:'2025-03-01', updatedAt:'2025-03-10' },
  { id:'T-2024-010', firstName:'Josephine', middleName:'B.',       lastName:'Bautista',    dob:'2002-02-28', gender:'Female', civil:'Single',  contact:'09011234567', email:'josephine@email.com', address:'Brgy. Tangkalan, Mamburao',  barangay:'Tangkalan', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0010', batch:'Batch 5', course:'Plumbing NC II',                              startDate:'2024-05-01', endDate:'2024-08-01', trainer:'Instructor Santos', status:'Submitted',  docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:true,  photo:false, tesdaForm:false }, createdAt:'2025-03-01', updatedAt:'2025-03-15' },
  { id:'T-2024-011', firstName:'Arnaldo',   middleName:'S.',       lastName:'Garcia',      dob:'2001-05-10', gender:'Male',   civil:'Single',  contact:'09121234567', email:'arnaldo@email.com',   address:'Brgy. Caguray, Mamburao',    barangay:'Caguray',   municipality:'Mamburao', province:'Occidental Mindoro', tesda:'TESDA-2024-0011', batch:'Batch 6', course:'Electrical Installation and Maintenance NC II', startDate:'2024-06-01', endDate:'2024-09-01', trainer:'Instructor Reyes', status:'Verified',    docs:{ birthCert:true,  validId:true,  barangayClearance:true,  medical:false, photo:true,  tesdaForm:true  }, createdAt:'2025-03-15', updatedAt:'2025-04-01' },
  { id:'T-2024-012', firstName:'Corazon',   middleName:'D.',       lastName:'Lim',         dob:'2000-10-03', gender:'Female', civil:'Single',  contact:'09231234567', email:'corazon@email.com',   address:'Brgy. San Roque, Mamburao',  barangay:'San Roque', municipality:'Mamburao', province:'Occidental Mindoro', tesda:'',                batch:'Batch 6', course:'Cookery NC II',                              startDate:'2024-06-01', endDate:'2024-09-01', trainer:'Instructor Santos', status:'Draft',      docs:{ birthCert:false, validId:true,  barangayClearance:false, medical:false, photo:false, tesdaForm:false }, createdAt:'2025-03-15', updatedAt:'2025-03-15' }
];

const SEED_INSTRUCTORS = [
  { id:'I-001', firstName:'Roberto', lastName:'Reyes',   qualification:'Electrical Technology', assignedCourses:['Electrical Installation and Maintenance NC II', 'Plumbing NC II'], status:'Active', contact:'09171111111', email:'reyes@bsti.edu' },
  { id:'I-002', firstName:'Carla',   lastName:'Santos',  qualification:'Food Technology',        assignedCourses:['Cookery NC II', 'Housekeeping NC II'],                            status:'Active', contact:'09282222222', email:'santos@bsti.edu' },
  { id:'I-003', firstName:'Renato',  lastName:'Marcos',  qualification:'Mechanical Technology',  assignedCourses:['Welding NC II'],                                                  status:'Active', contact:'09393333333', email:'marcos@bsti.edu' }
];

const SEED_ANNOUNCEMENTS = [
  { id:'A-001', title:'Batch 4 Orientation Rescheduled', category:'Schedule', message:'Batch 4 orientation has been moved to January 25, 2025 at 8:00 AM. All trainees must be present. Please bring a valid ID and your TESDA registration form. Tardiness will not be excused. Contact the office for any concerns.', audience:['Batch 4'], priority:'Urgent',  postedBy:'Administrator', postedAt:'2025-01-20T09:00:00', edited:false },
  { id:'A-002', title:'Batch 3 Final Assessment Schedule', category:'Schedule', message:'The final competency assessment for all Batch 3 trainees is scheduled on February 5–7, 2025. Please review your modules and prepare all required materials. Attendance is mandatory for all enrolled trainees.', audience:['Batch 3'], priority:'Normal', postedBy:'Focal Person', postedAt:'2025-01-18T14:30:00', edited:false },
  { id:'A-003', title:'Submission of Incomplete Documents', category:'Deadline', message:'All trainees with incomplete documents must submit the required documents by January 31, 2025. Failure to comply may result in disqualification from the TESDA competency assessment. Please coordinate with the Registrar\'s office immediately.', audience:['All Trainees'], priority:'Urgent',  postedBy:'Registrar', postedAt:'2025-01-17T11:00:00', edited:false },
  { id:'A-004', title:'TESDA Scholarship Renewal', category:'General', message:'Scholars who are eligible for TESDA scholarship renewal for the next enrollment period should coordinate with the Focal Person at the earliest convenience. Required documents for renewal include updated school records and a letter of intent.', audience:['All Trainees', 'All Staff'], priority:'Normal', postedBy:'Administrator', postedAt:'2025-01-15T08:00:00', edited:false },
  { id:'A-005', title:'Batch 5 Training Schedule Released', category:'Schedule', message:'Batch 5 training officially starts on February 10, 2025. The full training schedule is now available at the Registrar\'s office. Trainees are advised to secure their copy and note all important dates including assessments and deadlines.', audience:['Batch 5'], priority:'Normal', postedBy:'Focal Person', postedAt:'2025-01-14T16:00:00', edited:false }
];

const SEED_SCHEDULES = [
  { id:'S-001', title:'Batch 3 Final Assessment',    batch:'Batch 3', date:'2025-02-05', time:'08:00', duration:'3 days', venue:'Training Hall A', trainer:'Instructor Reyes',   type:'Assessment',   status:'Published', notes:'Bring all required tools and PPE.' },
  { id:'S-002', title:'Batch 4 Orientation',         batch:'Batch 4', date:'2025-01-25', time:'08:00', duration:'1 day',  venue:'Main Hall',       trainer:'Administrator',       type:'Orientation',  status:'Updated',   notes:'Updated from original Jan 20 schedule.' },
  { id:'S-003', title:'Batch 5 Day 1 Training',      batch:'Batch 5', date:'2025-02-10', time:'07:30', duration:'1 day',  venue:'Workshop Area',   trainer:'Instructor Santos',   type:'Training',     status:'Published', notes:'First day of formal training. Attendance strictly required.' },
  { id:'S-004', title:'Batch 6 Enrollment',          batch:'Batch 6', date:'2025-03-01', time:'09:00', duration:'1 day',  venue:'Office',          trainer:'Registrar',           type:'Intake',       status:'Draft',     notes:'Pre-enrollment screening and registration.' },
  { id:'S-005', title:'Batch 2 Graduation Ceremony', batch:'Batch 2', date:'2025-01-30', time:'14:00', duration:'3 hrs', venue:'Covered Court',   trainer:'Director',            type:'Event',        status:'Published', notes:'Formal graduation. Business attire required.' },
  { id:'S-006', title:'Batch 1 Alumni Assembly',     batch:'Batch 1', date:'2025-02-15', time:'09:00', duration:'2 hrs', venue:'Main Hall',       trainer:'Instructor Reyes',   type:'Event',        status:'Published', notes:'Annual alumni assembly and program evaluation.' },
  { id:'S-007', title:'Batch 3 Module 2 Training',   batch:'Batch 3', date:'2025-01-28', time:'07:30', duration:'5 days', venue:'Workshop Area',   trainer:'Instructor Santos',   type:'Training',     status:'Published', notes:'Module 2: Advanced techniques.' },
  { id:'S-008', title:'Batch 4 Module 1 Training',   batch:'Batch 4', date:'2025-02-01', time:'07:30', duration:'5 days', venue:'Training Hall B', trainer:'Instructor Marcos',   type:'Training',     status:'Published', notes:'Module 1 kick-off for Batch 4.' }
];

const SEED_ACTIVITY = [
  { icon:'👤', text:'New trainee record added — Juan Dela Cruz',         time:'2 mins ago' },
  { icon:'📢', text:'Announcement posted — Schedule for Batch 4',        time:'1 hour ago' },
  { icon:'⚠️', text:'Document incomplete flagged — Maria Santos',         time:'3 hours ago' },
  { icon:'📊', text:'Report summary generated for Batch 3',              time:'Yesterday' },
  { icon:'📅', text:'Schedule updated — Batch 5 orientation',            time:'Yesterday' },
  { icon:'✅', text:'Trainee verified — Eduardo Cruz (T-2024-009)',       time:'2 days ago' },
  { icon:'📋', text:'New intake form submitted — Josephine Bautista',     time:'2 days ago' }
];

const SEED_NOTIFICATIONS = [
  { id:'N-001', icon:'📋', text:'New trainee intake submitted',       detail:'Josephine Bautista — T-2024-010', time:'5 min ago',   read:false },
  { id:'N-002', icon:'⚠️', text:'3 trainees have incomplete records', detail:'Maria Santos, Pedro Reyes, +1 more', time:'1 hour ago', read:false },
  { id:'N-003', icon:'📅', text:'Batch 4 schedule updated',           detail:'Orientation moved to Jan 25, 2025', time:'2 hours ago', read:false }
];

// ── Batch summary for Report Readiness ─────────────────────
const BATCH_SUMMARY = [
  { batch:'Batch 1', total:25, complete:24, incomplete:1,  pct:96, status:'Ready' },
  { batch:'Batch 2', total:25, complete:21, incomplete:4,  pct:84, status:'Ready' },
  { batch:'Batch 3', total:25, complete:18, incomplete:7,  pct:72, status:'Attention' },
  { batch:'Batch 4', total:25, complete:15, incomplete:10, pct:60, status:'Incomplete' },
  { batch:'Batch 5', total:25, complete:20, incomplete:5,  pct:80, status:'Ready' },
  { batch:'Batch 6', total:23, complete:16, incomplete:7,  pct:70, status:'Attention' }
];

// ── Courses list ────────────────────────────────────────────
const COURSES = [
  'Electrical Installation and Maintenance NC II',
  'Cookery NC II',
  'Welding NC II',
  'Housekeeping NC II',
  'Plumbing NC II',
  'Shielded Metal Arc Welding NC I',
  'Bread and Pastry Production NC II',
  'Computer Systems Servicing NC II'
];

// ── LocalStorage helpers ────────────────────────────────────
const DB = {
  _load(key, seed) {
    const raw = localStorage.getItem('tesdaconnect_' + key);
    if (raw) return JSON.parse(raw);
    localStorage.setItem('tesdaconnect_' + key, JSON.stringify(seed));
    return seed;
  },
  _save(key, data) {
    localStorage.setItem('tesdaconnect_' + key, JSON.stringify(data));
  },

  get trainees()      { return this._load('trainees',      SEED_TRAINEES);      },
  get instructors()   { return this._load('instructors',   SEED_INSTRUCTORS);   },
  get announcements() { return this._load('announcements', SEED_ANNOUNCEMENTS); },
  get schedules()     { return this._load('schedules',     SEED_SCHEDULES);     },
  get notifications() { return this._load('notifications', SEED_NOTIFICATIONS); },

  saveTrainees(d)      { this._save('trainees',      d); },
  saveAnnouncements(d) { this._save('announcements', d); },
  saveSchedules(d)     { this._save('schedules',     d); },
  saveNotifications(d) { this._save('notifications', d); },

  resetAll() {
    ['trainees','instructors','announcements','schedules','notifications']
      .forEach(k => localStorage.removeItem('tesdaconnect_' + k));
  }
};
