import type {
  Assignment,
  AttendanceRecord,
  Classroom,
  EduManageState,
  MonthlyMetric,
  NotificationItem,
  ParentContact,
  ParentFeedbackThread,
  Student,
  StudentStatus,
  Subject,
  SubjectGrade,
  Submission,
  Teacher,
  TeacherRemark,
} from '../types/edumanage';
import { computeWeightedAverage, getAcademicRank } from '../utils/format';

// Deterministic PRNG so seed data is consistent and reproducible
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const LAST_NAMES = [
  'Nguyễn',
  'Trần',
  'Lê',
  'Phạm',
  'Hoàng',
  'Huỳnh',
  'Phan',
  'Vũ',
  'Võ',
  'Đặng',
  'Bùi',
  'Đỗ',
  'Hồ',
  'Ngô',
  'Dương',
];

const MIDDLE_MALE = ['Minh', 'Quốc', 'Gia', 'Đức', 'Thanh', 'Hoàng', 'Anh', 'Tuấn', 'Quang', 'Hữu'];
const FIRST_MALE = ['An', 'Bảo', 'Cường', 'Dũng', 'Huy', 'Khang', 'Khôi', 'Long', 'Nam', 'Phúc', 'Quân', 'Tùng', 'Vinh'];

const MIDDLE_FEMALE = ['Ngọc', 'Thị', 'Phương', 'Minh', 'Khánh', 'Thanh', 'Gia', 'Bảo', 'Thảo', 'Hà'];
const FIRST_FEMALE = ['Anh', 'Chi', 'Hà', 'Hân', 'Linh', 'Mai', 'My', 'Ngân', 'Nhi', 'Quỳnh', 'Thảo', 'Trang', 'Vy'];

const DISTRICTS = [
  'Quận Cầu Giấy, Hà Nội',
  'Quận Ba Đình, Hà Nội',
  'Quận Đống Đa, Hà Nội',
  'Quận Hai Bà Trưng, Hà Nội',
  'Quận Thanh Xuân, Hà Nội',
  'Quận Tây Hồ, Hà Nội',
  'Quận Hoàn Kiếm, Hà Nội',
  'Quận Nam Từ Liêm, Hà Nội',
];

const OCCUPATIONS = [
  'Kỹ sư phần mềm',
  'Kế toán trưởng',
  'Bác sĩ',
  'Kinh doanh tự do',
  'Kiến trúc sư',
  'Giảng viên',
  'Chuyên viên ngân hàng',
  'Quản lý nhân sự',
];

function slugifyAscii(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

function roundHalf(value: number): number {
  const clamped = Math.max(3.5, Math.min(10, value));
  return Math.round(clamped * 2) / 2;
}

export function generateSeedState(): EduManageState {
  const rand = createRng(20260412);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  // 1. 8 Subjects
  const subjects: Subject[] = [
    { id: 'sub-math', code: 'TOAN10', name: 'Toán học', credits: 4, department: 'Tổ Tự nhiên', leadTeacherId: 'tea-1' },
    { id: 'sub-lit', code: 'VAN10', name: 'Ngữ văn', credits: 4, department: 'Tổ Xã hội', leadTeacherId: 'tea-2' },
    { id: 'sub-eng', code: 'ANH10', name: 'Tiếng Anh', credits: 3, department: 'Tổ Ngoại ngữ', leadTeacherId: 'tea-3' },
    { id: 'sub-phy', code: 'LY10', name: 'Vật lý', credits: 2, department: 'Tổ Tự nhiên', leadTeacherId: 'tea-4' },
    { id: 'sub-chem', code: 'HOA10', name: 'Hóa học', credits: 2, department: 'Tổ Tự nhiên', leadTeacherId: 'tea-5' },
    { id: 'sub-bio', code: 'SINH10', name: 'Sinh học', credits: 2, department: 'Tổ Tự nhiên', leadTeacherId: 'tea-6' },
    { id: 'sub-his', code: 'SU10', name: 'Lịch sử', credits: 2, department: 'Tổ Xã hội', leadTeacherId: 'tea-7' },
    { id: 'sub-it', code: 'TIN10', name: 'Tin học', credits: 2, department: 'Tổ Công nghệ', leadTeacherId: 'tea-8' },
  ];

  // 2. 5 Classrooms (10A1–10A5)
  const classrooms: Classroom[] = [
    { id: 'cls-10a1', name: '10A1', gradeLevel: 10, homeroomTeacherId: 'tea-1', roomNumber: 'P.201', academicYear: '2025-2026' },
    { id: 'cls-10a2', name: '10A2', gradeLevel: 10, homeroomTeacherId: 'tea-2', roomNumber: 'P.202', academicYear: '2025-2026' },
    { id: 'cls-10a3', name: '10A3', gradeLevel: 10, homeroomTeacherId: 'tea-3', roomNumber: 'P.203', academicYear: '2025-2026' },
    { id: 'cls-10a4', name: '10A4', gradeLevel: 10, homeroomTeacherId: 'tea-4', roomNumber: 'P.204', academicYear: '2025-2026' },
    { id: 'cls-10a5', name: '10A5', gradeLevel: 10, homeroomTeacherId: 'tea-5', roomNumber: 'P.205', academicYear: '2025-2026' },
  ];

  // 3. 10 Teachers
  const teacherSeeds: Array<{
    id: string;
    code: string;
    fullName: string;
    subjectIds: string[];
    homeroomClassId?: string;
    assignedClassIds: string[];
    experienceYears: number;
  }> = [
    {
      id: 'tea-1',
      code: 'GV001',
      fullName: 'Cô Nguyễn Thị Minh Hương',
      subjectIds: ['sub-math'],
      homeroomClassId: 'cls-10a1',
      assignedClassIds: ['cls-10a1', 'cls-10a2', 'cls-10a3'],
      experienceYears: 11,
    },
    {
      id: 'tea-2',
      code: 'GV002',
      fullName: 'Thầy Trần Quốc Khánh',
      subjectIds: ['sub-lit'],
      homeroomClassId: 'cls-10a2',
      assignedClassIds: ['cls-10a1', 'cls-10a2', 'cls-10a4'],
      experienceYears: 9,
    },
    {
      id: 'tea-3',
      code: 'GV003',
      fullName: 'Cô Phạm Thanh Thảo',
      subjectIds: ['sub-eng'],
      homeroomClassId: 'cls-10a3',
      assignedClassIds: ['cls-10a2', 'cls-10a3', 'cls-10a5'],
      experienceYears: 7,
    },
    {
      id: 'tea-4',
      code: 'GV004',
      fullName: 'Thầy Lê Hoàng Nam',
      subjectIds: ['sub-phy'],
      homeroomClassId: 'cls-10a4',
      assignedClassIds: ['cls-10a1', 'cls-10a4', 'cls-10a5'],
      experienceYears: 12,
    },
    {
      id: 'tea-5',
      code: 'GV005',
      fullName: 'Cô Vũ Ngọc Lan',
      subjectIds: ['sub-chem'],
      homeroomClassId: 'cls-10a5',
      assignedClassIds: ['cls-10a3', 'cls-10a4', 'cls-10a5'],
      experienceYears: 8,
    },
    {
      id: 'tea-6',
      code: 'GV006',
      fullName: 'Cô Đặng Thu Hà',
      subjectIds: ['sub-bio'],
      assignedClassIds: ['cls-10a1', 'cls-10a2', 'cls-10a3', 'cls-10a4', 'cls-10a5'],
      experienceYears: 6,
    },
    {
      id: 'tea-7',
      code: 'GV007',
      fullName: 'Thầy Bùi Đức Anh',
      subjectIds: ['sub-his'],
      assignedClassIds: ['cls-10a1', 'cls-10a2', 'cls-10a3', 'cls-10a4', 'cls-10a5'],
      experienceYears: 10,
    },
    {
      id: 'tea-8',
      code: 'GV008',
      fullName: 'Thầy Hoàng Gia Huy',
      subjectIds: ['sub-it'],
      assignedClassIds: ['cls-10a1', 'cls-10a2', 'cls-10a3', 'cls-10a4', 'cls-10a5'],
      experienceYears: 5,
    },
    {
      id: 'tea-9',
      code: 'GV009',
      fullName: 'Cô Ngô Phương Linh',
      subjectIds: ['sub-math', 'sub-it'],
      assignedClassIds: ['cls-10a4', 'cls-10a5'],
      experienceYears: 4,
    },
    {
      id: 'tea-10',
      code: 'GV010',
      fullName: 'Thầy Đỗ Tuấn Kiệt',
      subjectIds: ['sub-lit', 'sub-eng'],
      assignedClassIds: ['cls-10a1', 'cls-10a3', 'cls-10a5'],
      experienceYears: 7,
    },
  ];

  const teachers: Teacher[] = teacherSeeds.map((t, idx) => ({
    ...t,
    email: `${slugifyAscii(t.fullName.replace(/^(Cô|Thầy)\s+/, ''))}@edumanage.example`,
    phone: `0900-100-${String(idx + 11).padStart(3, '0')}`,
  }));

  // 4. 100 Students + 100 Linked Parents (20 students per class)
  const students: Student[] = [];
  const parents: ParentContact[] = [];
  const classBaseGpa = [8.2, 7.6, 7.3, 7.0, 6.8];

  const attendanceDates = [
    '2026-03-16',
    '2026-03-18',
    '2026-03-20',
    '2026-03-23',
    '2026-03-25',
    '2026-03-27',
    '2026-03-30',
    '2026-04-01',
    '2026-04-03',
    '2026-04-06',
    '2026-04-08',
    '2026-04-10',
  ];

  for (let i = 0; i < 100; i++) {
    const classIdx = Math.floor(i / 20);
    const classroom = classrooms[classIdx];
    const studentId = `stu-${String(i + 1).padStart(3, '0')}`;
    const parentId = `par-${String(i + 1).padStart(3, '0')}`;
    const code = `HS${1001 + i}`;

    const isFemale = i % 2 === 1;
    const lastName = LAST_NAMES[(i * 7 + classIdx * 3) % LAST_NAMES.length];
    const middle = isFemale ? pick(MIDDLE_FEMALE) : pick(MIDDLE_MALE);
    const first = isFemale ? pick(FIRST_FEMALE) : pick(FIRST_MALE);
    const fullName = `${lastName} ${middle} ${first}`;

    const month = String((i % 12) + 1).padStart(2, '0');
    const day = String(((i * 3) % 27) + 1).padStart(2, '0');
    const dateOfBirth = `2010-${month}-${day}`;

    // Student baseline ability around class average
    const studentOffset = (rand() - 0.45) * 2.6;
    const baseline = Math.max(4.6, Math.min(9.5, classBaseGpa[classIdx] + studentOffset));

    const grades: SubjectGrade[] = subjects.map((subject, sIdx) => {
      const subjectDelta = (rand() - 0.5) * 1.4;
      const oral = roundHalf(baseline + subjectDelta + (rand() - 0.5) * 0.8);
      const quiz15 = roundHalf(baseline + subjectDelta + (rand() - 0.5) * 0.8);
      const midterm = roundHalf(baseline + subjectDelta + (rand() - 0.5) * 0.7);
      const finalScore = roundHalf(baseline + subjectDelta + (rand() - 0.5) * 0.7);
      const average = computeWeightedAverage(oral, quiz15, midterm, finalScore);

      const history =
        i < 15 && sIdx === 0
          ? [
              {
                id: `aud-${studentId}-${subject.id}`,
                editedAt: '2026-04-02T14:25:00+07:00',
                editedBy: teachers[classIdx].fullName,
                field: 'midterm' as const,
                oldValue: Math.max(4, roundHalf(midterm - 0.5)),
                newValue: midterm,
                reason: 'Cập nhật lại sau khi phúc khảo bài kiểm tra giữa kỳ.',
              },
            ]
          : [];

      return {
        subjectId: subject.id,
        oral,
        quiz15,
        midterm,
        final: finalScore,
        average,
        semester: 'HK2',
        history,
      };
    });

    const gpa =
      Math.round((grades.reduce((acc, g) => acc + g.average, 0) / grades.length) * 10) / 10;
    const academicRank = getAcademicRank(gpa);

    // Attendance records
    const attendance: AttendanceRecord[] = attendanceDates.map((d, dIdx) => {
      const r = rand();
      let status: AttendanceRecord['status'] = 'PRESENT';
      let note: string | undefined;
      if (r > 0.96) {
        status = 'UNEXCUSED';
        note = 'Vắng không phép tiết 1-2';
      } else if (r > 0.92) {
        status = 'EXCUSED';
        note = 'Phụ huynh xin phép nghỉ ốm';
      } else if (r > 0.88) {
        status = 'LATE';
        note = 'Đi muộn 10 phút';
      }
      return {
        id: `att-${studentId}-${dIdx}`,
        date: d,
        status,
        note,
      };
    });

    const presentOrLate = attendance.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendanceRate = Math.round((presentOrLate / attendance.length) * 100);

    let status: StudentStatus = 'ACTIVE';
    if (gpa < 5.6 || attendanceRate < 84) {
      status = 'WARNING';
    } else if (i === 47 || i === 89) {
      status = 'LEAVE';
    }

    // Parent record
    const parentGenderFemale = i % 3 !== 0;
    const parentName = `${lastName} ${parentGenderFemale ? pick(MIDDLE_FEMALE) : pick(MIDDLE_MALE)} ${
      parentGenderFemale ? pick(FIRST_FEMALE) : pick(FIRST_MALE)
    }`;
    parents.push({
      id: parentId,
      fullName: parentName,
      relationship: parentGenderFemale ? 'Mẹ' : 'Bố',
      phone: `0900-200-${String(100 + i)}`,
      email: `ph.${slugifyAscii(fullName)}.${i + 1}@edumanage.example`,
      occupation: pick(OCCUPATIONS),
      studentId,
    });

    const homeroomTeacher = teachers[classIdx];
    const remarks: TeacherRemark[] = [
      {
        id: `rem-${studentId}-1`,
        createdAt: '2026-04-04T15:30:00+07:00',
        teacherId: homeroomTeacher.id,
        teacherName: homeroomTeacher.fullName,
        subjectName: subjects[classIdx].name,
        category: gpa >= 8 ? 'Khen ngợi' : gpa < 6 ? 'Cần hỗ trợ' : 'Học tập',
        content:
          gpa >= 8
            ? 'Hoàn thành bài tập đúng hạn, trình bày mạch lạc và tích cực phát biểu xây dựng bài.'
            : gpa < 6
            ? 'Cần ôn lại kiến thức nền chương gần nhất và hoàn thiện đầy đủ bài tập luyện tập ở nhà.'
            : 'Thái độ học tập nghiêm túc, tiến bộ đều qua các bài kiểm tra định kỳ.',
      },
    ];

    students.push({
      id: studentId,
      code,
      fullName,
      gender: isFemale ? 'Nữ' : 'Nam',
      dateOfBirth,
      classId: classroom.id,
      status,
      email: `${slugifyAscii(fullName)}.${1001 + i}@student.edumanage.example`,
      address: pick(DISTRICTS),
      parentId,
      gpa,
      academicRank,
      attendanceRate,
      grades,
      attendance,
      remarks,
    });
  }

  // 5. Assignments (10 realistic assignments across classes & subjects)
  const assignments: Assignment[] = [
    {
      id: 'asg-1',
      title: 'Bài tập Chương 4: Bất phương trình bậc hai một ẩn',
      subjectId: 'sub-math',
      classId: 'cls-10a1',
      teacherId: 'tea-1',
      dueDate: '2026-04-14T23:59:00+07:00',
      createdAt: '2026-04-01T08:00:00+07:00',
      status: 'GRADING',
      prompt:
        'Giải 3 bài toán biện luận dấu tam thức bậc hai và ứng dụng tìm miền giá trị tham số m để bất phương trình nghiệm đúng với mọi x thuộc R. Trình bày rõ điều kiện, lập bảng xét dấu và kết luận.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Thiết lập điều kiện & công thức đúng', maxPoints: 3, description: 'Nêu đúng hệ số a, delta và điều kiện tương ứng.' },
        { id: 'r2', label: 'Biến đổi đại số & lập bảng xét dấu', maxPoints: 4, description: 'Tính toán chính xác, không nhầm dấu.' },
        { id: 'r3', label: 'Trình bày mạch lạc & kết luận đầy đủ', maxPoints: 3, description: 'Kết luận đúng tập giá trị tham số m.' },
      ],
    },
    {
      id: 'asg-2',
      title: 'Nghị luận xã hội: Thói quen tự học trong kỷ nguyên số',
      subjectId: 'sub-lit',
      classId: 'cls-10a2',
      teacherId: 'tea-2',
      dueDate: '2026-04-15T21:00:00+07:00',
      createdAt: '2026-04-02T09:00:00+07:00',
      status: 'GRADING',
      prompt:
        'Viết bài văn nghị luận khoảng 500 chữ trình bày suy nghĩ về vai trò của kỷ luật tự học đối với học sinh THPT khi tiếp cận công cụ AI. Bài viết cần có luận điểm rõ ràng, dẫn chứng thực tế và phản biện.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Bố cục & hệ thống luận điểm', maxPoints: 3.5, description: 'Đủ mở-thân-kết, luận điểm rõ ràng.' },
        { id: 'r2', label: 'Lập luận & dẫn chứng thuyết phục', maxPoints: 4, description: 'Dẫn chứng phù hợp thực tế học đường.' },
        { id: 'r3', label: 'Diễn đạt, chính tả & sáng tạo', maxPoints: 2.5, description: 'Câu văn mạch lạc, không lỗi chính tả.' },
      ],
    },
    {
      id: 'asg-3',
      title: 'Unit 8 Writing: Describe an Eco-friendly School Initiative',
      subjectId: 'sub-eng',
      classId: 'cls-10a3',
      teacherId: 'tea-3',
      dueDate: '2026-04-16T22:00:00+07:00',
      createdAt: '2026-04-03T10:00:00+07:00',
      status: 'OPEN',
      prompt:
        'Write a 180-word paragraph proposing one practical green initiative for your school. Include the objective, implementation steps, and expected measurable impact.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Task Achievement & Structure', maxPoints: 3.5, description: 'Addresses all 3 required points within word limit.' },
        { id: 'r2', label: 'Grammar & Vocabulary Range', maxPoints: 4, description: 'Accurate tenses, topic-specific vocabulary.' },
        { id: 'r3', label: 'Coherence & Cohesion', maxPoints: 2.5, description: 'Smooth transitions and clear topic sentence.' },
      ],
    },
    {
      id: 'asg-4',
      title: 'Thực hành Vật lý: Bảo toàn động lượng và va chạm mềm',
      subjectId: 'sub-phy',
      classId: 'cls-10a4',
      teacherId: 'tea-4',
      dueDate: '2026-04-10T20:00:00+07:00',
      createdAt: '2026-03-28T08:00:00+07:00',
      status: 'OVERDUE',
      prompt:
        'Phân tích số liệu thí nghiệm va chạm giữa hai xe trượt trên đệm khí, tính độ biến thiên động lượng và giải thích nguyên nhân sai số thực nghiệm.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Xử lý bảng số liệu & đơn vị', maxPoints: 4, description: 'Đổi đơn vị chuẩn SI, tính đúng vận tốc.' },
        { id: 'r2', label: 'Áp dụng định luật bảo toàn', maxPoints: 3.5, description: 'So sánh động lượng trước và sau va chạm.' },
        { id: 'r3', label: 'Đánh giá sai số thực nghiệm', maxPoints: 2.5, description: 'Chỉ rõ nguyên nhân ma sát và đo đạc.' },
      ],
    },
    {
      id: 'asg-5',
      title: 'Bài tập Cân bằng phản ứng oxi hóa - khử (Phương pháp thăng bằng electron)',
      subjectId: 'sub-chem',
      classId: 'cls-10a5',
      teacherId: 'tea-5',
      dueDate: '2026-04-08T21:00:00+07:00',
      createdAt: '2026-03-25T08:30:00+07:00',
      status: 'COMPLETED',
      prompt:
        'Xác định chất khử, chất oxi hóa và cân bằng 6 phương trình phản ứng oxi hóa - khử bằng phương pháp thăng bằng electron.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Xác định số oxi hóa đúng', maxPoints: 3, description: 'Ghi đúng số oxi hóa các nguyên tố thay đổi.' },
        { id: 'r2', label: 'Viết quá trình nhường-nhận electron', maxPoints: 4, description: 'Nhân hệ số tối giản chính xác.' },
        { id: 'r3', label: 'Cân bằng hoàn chỉnh phương trình', maxPoints: 3, description: 'Đủ hệ số các chất môi trường và nước.' },
      ],
    },
    {
      id: 'asg-6',
      title: 'Lập trình Python: Xây dựng hàm thống kê điểm kiểm tra lớp học',
      subjectId: 'sub-it',
      classId: 'cls-10a1',
      teacherId: 'tea-8',
      dueDate: '2026-04-18T23:59:00+07:00',
      createdAt: '2026-04-05T14:00:00+07:00',
      status: 'OPEN',
      prompt:
        'Viết chương trình Python đọc danh sách điểm của lớp, tính điểm trung bình, tìm điểm cao nhất/thấp nhất và đếm số học sinh đạt từ 8.0 trở lên.',
      maxScore: 10,
      rubric: [
        { id: 'r1', label: 'Thuật toán chạy đúng test case', maxPoints: 5, description: 'Xử lý đúng cả danh sách rỗng và số thập phân.' },
        { id: 'r2', label: 'Tổ chức hàm sạch sẽ', maxPoints: 3, description: 'Tách hàm rõ ràng, đặt tên biến có nghĩa.' },
        { id: 'r3', label: 'Ghi chú & trình bày kết quả', maxPoints: 2, description: 'In kết quả định dạng 2 chữ số thập phân.' },
      ],
    },
  ];

  // 6. Submissions for AI Grading Assistant + Student/Teacher workflow
  const sampleAnswers: Record<string, string[]> = {
    'asg-1': [
      'Bài 1: Xét tam thức f(x) = x^2 - 2(m-1)x + m + 5 > 0 với mọi x thuộc R.\nVì hệ số a = 1 > 0, điều kiện cần và đủ là biệt thức thu gọn delta\' < 0.\nTa có delta\' = (m - 1)^2 - (m + 5) = m^2 - 3m - 4 < 0.\nGiải bất phương trình bậc hai theo m ta thu được hai nghiệm m = -1 và m = 4.\nLập bảng xét dấu: trong khoảng (-1; 4) tam thức mang dấu âm.\nKết luận: -1 < m < 4 thì bất phương trình nghiệm đúng với mọi x thuộc R.',
      'Bài 1: Để x^2 - 2(m-1)x + m + 5 > 0 với mọi x thì delta < 0.\nTính delta\' = (m-1)^2 - m - 5 = m^2 - 3m - 4 < 0.\nSuy ra -1 < m < 4. Bài 2 em đã xét thiếu trường hợp a = 0 khi tham số m đứng trước x^2 nên kết quả mới dừng ở m > 2.',
      'Bài 1: Em tính được delta\' = m^2 - 2m + 1 - m - 5 = m^2 - 3m - 4.\nNghiệm là m = -1 và m = 4. Em chọn m < -1 hoặc m > 4 do nhầm dấu của hệ số a trong bảng xét dấu.',
    ],
    'asg-2': [
      'Trong bối cảnh công nghệ số và trí tuệ nhân tạo phát triển mạnh mẽ, khả năng tự học không còn là kỹ năng phụ trợ mà trở thành năng lực cốt lõi của học sinh THPT. Tự học giúp người học chủ động đặt câu hỏi, chọn lọc thông tin và kiểm chứng tri thức thay vì phụ thuộc thụ động vào đáp án có sẵn.\nThực tế tại nhiều lớp học cho thấy những bạn duy trì thói quen lập kế hoạch ôn tập hằng tuần và tự tổng hợp sơ đồ tư duy có kết quả ổn định hơn hẳn. Ngược lại, nếu lạm dụng công cụ AI để chép bài mà bỏ qua bước tự suy luận, người học sẽ đánh mất tư duy phản biện.\nVì vậy, mỗi học sinh cần xem công nghệ là trợ lý gợi mở, đồng thời giữ kỷ luật tự học mỗi ngày để làm chủ tương lai.',
      'Tự học là thói quen rất quan trọng đối với học sinh hiện nay. Khi có internet và AI, chúng ta có thể tra cứu tài liệu nhanh hơn rất nhiều. Tuy nhiên nếu chỉ sao chép thì sẽ không hiểu bản chất bài học. Em nghĩ học sinh nên tự làm bài trước rồi mới kiểm tra lại để tiến bộ hơn.',
    ],
    'asg-3': [
      'Our school can launch a "Zero Single-Use Plastic Friday" initiative to reduce campus waste. First, the student council will place clearly labeled recycling stations in every hallway and remind classes during morning briefings. Second, the canteen will offer a small discount for students who bring reusable water bottles and lunch boxes. Within one semester, this simple routine can cut plastic bottle waste by at least 40 percent while building lasting environmental awareness across all grade levels.',
    ],
  };

  const submissions: Submission[] = [];
  let subCounter = 1;

  assignments.forEach((asg) => {
    const classStudents = students.filter((s) => s.classId === asg.classId).slice(0, 8);
    classStudents.forEach((stu, idx) => {
      const id = `subm-${subCounter++}`;
      const answerPool = sampleAnswers[asg.id] ?? sampleAnswers['asg-1'];
      const content = answerPool[idx % answerPool.length];

      let status: Submission['status'] = 'PENDING_GRADE';
      let finalScore: number | undefined;
      let teacherFeedback: string | undefined;
      let teacherVerified = false;
      let gradedBy: string | undefined;
      let gradedAt: string | undefined;

      if (asg.status === 'COMPLETED' || idx >= 5) {
        status = 'GRADED';
        finalScore = roundHalf(7.0 + (idx % 4) * 0.7);
        teacherFeedback = 'Bài làm đúng hướng, trình bày rõ ràng. Chú ý kiểm tra lại bước kết luận để đạt điểm tối đa.';
        teacherVerified = true;
        gradedBy = teachers.find((t) => t.id === asg.teacherId)?.fullName;
        gradedAt = '2026-04-09T16:15:00+07:00';
      } else if (idx === 4 && asg.status === 'OVERDUE') {
        status = 'NOT_SUBMITTED';
      } else if (idx === 3) {
        status = 'LATE';
      }

      submissions.push({
        id,
        assignmentId: asg.id,
        studentId: stu.id,
        submittedAt: status === 'NOT_SUBMITTED' ? undefined : `2026-04-${String(10 + (idx % 3)).padStart(2, '0')}T19:${String(10 + idx * 5).padStart(2, '0')}:00+07:00`,
        status,
        content: status === 'NOT_SUBMITTED' ? '' : content,
        attachments:
          status === 'NOT_SUBMITTED'
            ? []
            : [{ name: `${stu.code}_${asg.id}_bailam.pdf`, sizeKb: 240 + idx * 35 }],
        finalScore,
        teacherFeedback,
        gradedBy,
        gradedAt,
        teacherVerified,
      });
    });
  });

  // 7. 20 Notifications
  const notificationSeeds: Array<{
    title: string;
    content: string;
    priority: NotificationItem['priority'];
    source: NotificationItem['source'];
    targetType: NotificationItem['targetType'];
    targetLabel: string;
    targetClassId?: string;
    isRead: boolean;
    daysAgo: number;
  }> = [
    {
      title: 'Lịch kiểm tra đánh giá giữa Học kỳ II khối 10',
      content: 'Nhà trường thông báo lịch kiểm tra tập trung giữa Học kỳ II diễn ra từ ngày 20/04 đến 24/04/2026. Học sinh có mặt trước 15 phút và mang đầy đủ dụng cụ học tập.',
      priority: 'URGENT',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường (100 học sinh)',
      isRead: false,
      daysAgo: 0,
    },
    {
      title: 'Mời họp phụ huynh giữa học kỳ II lớp 10A1',
      content: 'Kính mời Quý phụ huynh lớp 10A1 tham dự buổi trao đổi tình hình học tập và rèn luyện vào 08:30 Chủ nhật ngày 19/04/2026 tại phòng P.201.',
      priority: 'IMPORTANT',
      source: 'TEACHER',
      targetType: 'PARENTS_CLASS',
      targetLabel: 'Phụ huynh lớp 10A1',
      targetClassId: 'cls-10a1',
      isRead: false,
      daysAgo: 0,
    },
    {
      title: 'Nhắc hạn nộp bài tập Chương 4 Toán học',
      content: 'Các em học sinh lớp 10A1 lưu ý hoàn thiện và nộp bài tập Bất phương trình bậc hai trước 23:59 ngày 14/04/2026 trên hệ thống EduManage.',
      priority: 'IMPORTANT',
      source: 'TEACHER',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A1',
      targetClassId: 'cls-10a1',
      isRead: false,
      daysAgo: 1,
    },
    {
      title: 'Cập nhật thời khóa biểu tuần 31 (áp dụng từ Thứ Hai)',
      content: 'Điều chỉnh tiết Thực hành Vật lý của lớp 10A4 chuyển sang sáng Thứ Tư (tiết 3-4) tại phòng thí nghiệm tầng 3.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A4',
      targetClassId: 'cls-10a4',
      isRead: false,
      daysAgo: 1,
    },
    {
      title: 'Công bố danh sách học sinh tham gia đội tuyển Tin học trẻ',
      content: 'Chúc mừng 12 học sinh khối 10 đã vượt qua vòng sơ loại. Lịch bồi dưỡng bắt đầu từ 15:00 Thứ Ba hàng tuần.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: false,
      daysAgo: 2,
    },
    {
      title: 'Thông báo nộp minh chứng nghỉ học có phép đúng quy định',
      content: 'Phụ huynh vui lòng gửi phản hồi xin phép nghỉ học trước 07:15 sáng trong ngày trên mục Phản hồi phụ huynh để giáo viên chủ nhiệm cập nhật chuyên cần.',
      priority: 'IMPORTANT',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: false,
      daysAgo: 2,
    },
    {
      title: 'Kế hoạch ngoại khóa STEM & Hướng nghiệp tháng 4',
      content: 'Học sinh khối 10 sẽ tham gia ngày hội trải nghiệm STEM vào sáng Thứ Bảy 25/04/2026 tại sân trường.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 3,
    },
    {
      title: 'Gợi ý đề cương ôn tập Ngữ văn giữa HK2 lớp 10A2',
      content: 'Thầy đã đăng bộ đề cương và tiêu chí chấm bài nghị luận xã hội. Các em đọc kỹ rubric trước khi nộp bài.',
      priority: 'NORMAL',
      source: 'TEACHER',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A2',
      targetClassId: 'cls-10a2',
      isRead: true,
      daysAgo: 3,
    },
    {
      title: 'Rà soát thông tin liên hệ phụ huynh năm học 2025-2026',
      content: 'Đề nghị phụ huynh kiểm tra lại số điện thoại và email trong hồ sơ học sinh để đảm bảo nhận thông báo nội bộ kịp thời.',
      priority: 'IMPORTANT',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 4,
    },
    {
      title: 'Kết quả chấm bài thực hành Hóa học lớp 10A5',
      content: 'Cô đã hoàn tất xác nhận điểm bài tập cân bằng phản ứng oxi hóa - khử. Học sinh xem chi tiết nhận xét trong mục Bảng điểm.',
      priority: 'NORMAL',
      source: 'TEACHER',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A5',
      targetClassId: 'cls-10a5',
      isRead: true,
      daysAgo: 4,
    },
    {
      title: 'Thông báo lịch tiêm phòng & khám sức khỏe định kỳ',
      content: 'Phòng Y tế tổ chức khám sức khỏe định kỳ cho khối 10 trong hai ngày 27-28/04/2026 theo khung giờ từng lớp.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 5,
    },
    {
      title: 'Nhắc nhở hoàn thiện bài Writing Unit 8 lớp 10A3',
      content: 'Hiện còn 6 bạn chưa nộp bài viết tiếng Anh Unit 8. Hạn cuối vào 22:00 ngày 16/04/2026.',
      priority: 'IMPORTANT',
      source: 'TEACHER',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A3',
      targetClassId: 'cls-10a3',
      isRead: true,
      daysAgo: 5,
    },
    {
      title: 'Hướng dẫn đăng ký câu lạc bộ học thuật học kỳ hè',
      content: 'Học sinh đăng ký tối đa 2 câu lạc bộ (Robotics, Tranh biện, Tiếng Anh học thuật, Mỹ thuật) trước ngày 30/04.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 6,
    },
    {
      title: 'Tổng kết phong trào thi đua tháng 3 khối 10',
      content: 'Lớp 10A1 dẫn đầu tỷ lệ chuyên cần (97.5%) và hoàn thành bài tập đúng hạn. Tuyên dương tập thể lớp 10A1 và 10A2.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 7,
    },
    {
      title: 'Lịch phụ đạo miễn phí môn Toán & Vật lý cuối tuần',
      content: 'Dành cho học sinh cần củng cố kiến thức nền trước kỳ thi giữa kỳ. Thời gian: 08:30 Thứ Bảy tại P.201.',
      priority: 'IMPORTANT',
      source: 'TEACHER',
      targetType: 'CLASS',
      targetLabel: 'Lớp 10A4',
      targetClassId: 'cls-10a4',
      isRead: true,
      daysAgo: 8,
    },
    {
      title: 'Quy định sử dụng phòng máy tính Tin học',
      content: 'Học sinh giữ vệ sinh khu vực thực hành, lưu bài tập đúng thư mục cá nhân và tắt máy trước khi rời phòng.',
      priority: 'NORMAL',
      source: 'TEACHER',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 9,
    },
    {
      title: 'Thông báo nghỉ lễ Giỗ Tổ Hùng Vương',
      content: 'Toàn trường nghỉ học 01 ngày theo quy định của Nhà nước. Các lớp học bình thường trở lại vào ngày hôm sau.',
      priority: 'URGENT',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 10,
    },
    {
      title: 'Cập nhật thư viện số bài giảng ôn tập Lịch sử 10',
      content: 'Tổ Xã hội đã bổ sung sơ đồ mốc sự kiện và bộ câu hỏi trắc nghiệm ôn tập chương 5.',
      priority: 'NORMAL',
      source: 'TEACHER',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 11,
    },
    {
      title: 'Trao đổi tiến độ học tập giữa tháng 3 lớp 10A2',
      content: 'Giáo viên chủ nhiệm đã cập nhật nhận xét định kỳ trong hồ sơ từng học sinh. Kính mong phụ huynh theo dõi và phản hồi.',
      priority: 'NORMAL',
      source: 'TEACHER',
      targetType: 'PARENTS_CLASS',
      targetLabel: 'Phụ huynh lớp 10A2',
      targetClassId: 'cls-10a2',
      isRead: true,
      daysAgo: 12,
    },
    {
      title: 'Triển khai hệ thống EduManage theo dõi học tập minh bạch',
      content: 'Nhà trường chính thức đưa vào vận hành hệ thống EduManage giúp đồng bộ điểm số, bài tập và phản hồi phụ huynh trên một nền tảng thống nhất.',
      priority: 'NORMAL',
      source: 'SCHOOL',
      targetType: 'ALL_SCHOOL',
      targetLabel: 'Toàn trường',
      isRead: true,
      daysAgo: 14,
    },
  ];

  const notifications: NotificationItem[] = notificationSeeds.map((n, idx) => {
    const created = new Date(Date.UTC(2026, 3, 12 - n.daysAgo, 8 + (idx % 6), 15));
    const totalRecipients = n.targetType === 'ALL_SCHOOL' ? 100 : 20;
    const readCount = Math.min(totalRecipients, Math.round(totalRecipients * (0.62 + (idx % 5) * 0.08)));
    return {
      id: `noti-${idx + 1}`,
      title: n.title,
      content: n.content,
      priority: n.priority,
      source: n.source,
      senderName: n.source === 'SCHOOL' ? 'Ban Giám hiệu' : teachers[idx % 5].fullName,
      senderRole: n.source === 'SCHOOL' ? 'ADMIN' : 'TEACHER',
      targetType: n.targetType,
      targetLabel: n.targetLabel,
      targetClassId: n.targetClassId,
      createdAt: created.toISOString(),
      isRead: n.isRead,
      stats: {
        totalRecipients,
        deliveredInternal: totalRecipients,
        readCount,
        unreadCount: totalRecipients - readCount,
      },
    };
  });

  // 8. 12 Two-way Parent Feedback Threads
  const feedbackThreads: ParentFeedbackThread[] = students.slice(0, 12).map((stu, idx) => {
    const parent = parents.find((p) => p.id === stu.parentId)!;
    const teacher = teachers[idx % 5];
    const isResolved = idx >= 5;
    const subjectsList = [
      'Trao đổi về điểm kiểm tra giữa kỳ môn Toán',
      'Xin phép cho con nghỉ học sáng Thứ Sáu khám răng',
      'Hỏi về lịch phụ đạo cuối tuần cho con',
      'Cảm ơn cô đã nhận xét chi tiết bài tập tuần qua',
      'Đề xuất phối hợp nhắc con hoàn thành bài tập đúng hạn',
      'Xác nhận đã xem thông báo lịch thi giữa HK2',
    ];

    return {
      id: `fb-${idx + 1}`,
      studentId: stu.id,
      parentId: parent.id,
      teacherId: teacher.id,
      subject: subjectsList[idx % subjectsList.length],
      status: isResolved ? 'RESOLVED' : 'OPEN',
      updatedAt: `2026-04-${String(12 - (idx % 5)).padStart(2, '0')}T10:${String(15 + idx * 3).padStart(2, '0')}:00+07:00`,
      messages: [
        {
          id: `msg-${idx}-1`,
          senderRole: 'PARENT',
          senderName: `${parent.relationship} ${parent.fullName}`,
          content:
            idx % 2 === 0
              ? `Chào thầy/cô, gia đình đã xem cập nhật học tập của cháu ${stu.fullName}. Nhờ thầy/cô cho biết cháu cần ôn tập thêm phần kiến thức nào trước kỳ kiểm tra sắp tới ạ.`
              : `Chào thầy/cô chủ nhiệm, gia đình xin phép báo trước về tình hình học tập ở nhà của cháu ${stu.fullName} tuần này và mong phối hợp nhắc cháu nộp bài đúng hạn.`,
          sentAt: `2026-04-${String(11 - (idx % 4)).padStart(2, '0')}T19:30:00+07:00`,
        },
        ...(isResolved
          ? [
              {
                id: `msg-${idx}-2`,
                senderRole: 'TEACHER' as const,
                senderName: teacher.fullName,
                content: `Cảm ơn phụ huynh đã chủ động trao đổi. Cháu ${stu.fullName} nắm cơ bản khá tốt, chỉ cần rèn thêm bài tập vận dụng chương 4 và nộp bài trước 21h để cô góp ý kịp thời.`,
                sentAt: `2026-04-${String(12 - (idx % 4)).padStart(2, '0')}T08:45:00+07:00`,
              },
            ]
          : []),
      ],
    };
  });

  // 9. Monthly Metrics (8 months)
  const monthlyMetrics: MonthlyMetric[] = [
    { month: 'T9', avgGpa: 7.1, attendanceRate: 95.2, assignmentCompletionRate: 84 },
    { month: 'T10', avgGpa: 7.2, attendanceRate: 94.8, assignmentCompletionRate: 86 },
    { month: 'T11', avgGpa: 7.3, attendanceRate: 95.6, assignmentCompletionRate: 88 },
    { month: 'T12', avgGpa: 7.4, attendanceRate: 94.1, assignmentCompletionRate: 87 },
    { month: 'T1', avgGpa: 7.5, attendanceRate: 95.9, assignmentCompletionRate: 89 },
    { month: 'T2', avgGpa: 7.4, attendanceRate: 96.3, assignmentCompletionRate: 91 },
    { month: 'T3', avgGpa: 7.6, attendanceRate: 96.8, assignmentCompletionRate: 92 },
    { month: 'T4', avgGpa: 7.7, attendanceRate: 97.1, assignmentCompletionRate: 94 },
  ];

  return {
    schemaVersion: 1,
    academicYear: '2025-2026',
    semester: 'HK2',
    currentRole: 'ADMIN',
    activeTeacherId: teachers[0].id,
    activeStudentId: students[0].id,
    activeParentId: parents[0].id,
    subjects,
    classrooms,
    teachers,
    parents,
    students,
    assignments,
    submissions,
    notifications,
    feedbackThreads,
    monthlyMetrics,
  };
}
