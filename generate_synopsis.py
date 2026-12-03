import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml

doc = docx.Document()

# Page Margins (1 inch all around)
for section in doc.sections:
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)

# Color Palette
NAVY = RGBColor(30, 58, 138)       # #1E3A8A
BLUE = RGBColor(37, 99, 235)       # #2563EB
CHARCOAL = RGBColor(30, 41, 59)    # #1E293B
WHITE = RGBColor(255, 255, 255)

def add_title(text, subtitle=None):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    run.font.name = 'Calibri'
    run.font.size = Pt(24)
    run.font.color.rgb = NAVY
    run.bold = True
    
    if subtitle:
        p2 = doc.add_paragraph()
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p2.paragraph_format.space_after = Pt(16)
        run2 = p2.add_run(subtitle)
        run2.font.name = 'Calibri'
        run2.font.size = Pt(13)
        run2.font.color.rgb = BLUE
        run2.bold = True

def add_h1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Calibri'
    run.font.size = Pt(14)
    run.font.color.rgb = NAVY
    run.bold = True
    
    pPr = p._p.get_or_add_pPr()
    pBdr = parse_xml(r'<w:pBdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:bottom w:val="single" w:sz="12" w:space="4" w:color="2563EB"/></w:pBdr>')
    pPr.append(pBdr)

def add_h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Calibri'
    run.font.size = Pt(12)
    run.font.color.rgb = BLUE
    run.bold = True

def add_p(text, bold_prefix=None, space_after=5):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        r1 = p.add_run(bold_prefix)
        r1.font.name = 'Calibri'
        r1.font.size = Pt(11)
        r1.font.color.rgb = CHARCOAL
        r1.bold = True
    r2 = p.add_run(text)
    r2.font.name = 'Calibri'
    r2.font.size = Pt(11)
    r2.font.color.rgb = CHARCOAL
    return p

def add_bullet(text, bold_prefix=None):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        r1 = p.add_run(bold_prefix)
        r1.font.name = 'Calibri'
        r1.font.size = Pt(11)
        r1.font.color.rgb = CHARCOAL
        r1.bold = True
    r2 = p.add_run(text)
    r2.font.name = 'Calibri'
    r2.font.size = Pt(11)
    r2.font.color.rgb = CHARCOAL
    return p

def style_table(table, header_bg='1E3A8A', alt_bg='F8FAFC'):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(table.rows):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(parse_xml(r'<w:cantSplit xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))
        if i == 0:
            trPr.append(parse_xml(r'<w:tblHeader xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))
            for cell in row.cells:
                shading = parse_xml(f'<w:shd xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:fill="{header_bg}"/>')
                cell._tc.get_or_add_tcPr().append(shading)
                for p in cell.paragraphs:
                    p.paragraph_format.space_before = Pt(4)
                    p.paragraph_format.space_after = Pt(4)
                    for r in p.runs:
                        r.font.name = 'Calibri'
                        r.font.size = Pt(10)
                        r.font.color.rgb = WHITE
                        r.bold = True
        else:
            bg = alt_bg if i % 2 == 1 else 'FFFFFF'
            for cell in row.cells:
                shading = parse_xml(f'<w:shd xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:fill="{bg}"/>')
                cell._tc.get_or_add_tcPr().append(shading)
                for p in cell.paragraphs:
                    p.paragraph_format.space_before = Pt(3)
                    p.paragraph_format.space_after = Pt(3)
                    for r in p.runs:
                        r.font.name = 'Calibri'
                        r.font.size = Pt(9.5)
                        r.font.color.rgb = CHARCOAL

# ==================== COVER / METADATA HEADER ====================
add_title('PROJECT SYNOPSIS', 'HOSTELHUB: AUTOMATED HOSTEL MANAGEMENT SYSTEM')

# Project Meta Box Table
meta_tbl = doc.add_table(rows=5, cols=2)
meta_tbl.autofit = False
meta_tbl.columns[0].width = Inches(2.2)
meta_tbl.columns[1].width = Inches(4.3)

meta_data = [
    ('Project Title:', 'HostelHub – Full-Stack Web-Based Hostel Management System'),
    ('Domain / Area:', 'Web Application Development, Cloud Computing, Database Systems'),
    ('Technology Stack:', 'MERN Stack (MongoDB, Express.js, React 19, Node.js) with Tailwind CSS & JWT'),
    ('Submitted By:', '[Student Name / Roll Number / Batch / Branch]'),
    ('Project Guide / Supervisor:', '[Guide Name / Designation / Department]')
]

for row_idx, (k, v) in enumerate(meta_data):
    cell_k = meta_tbl.cell(row_idx, 0)
    cell_v = meta_tbl.cell(row_idx, 1)
    
    pk = cell_k.paragraphs[0]
    rk = pk.add_run(k)
    rk.font.name = 'Calibri'
    rk.font.size = Pt(10)
    rk.font.color.rgb = NAVY
    rk.bold = True
    pk.paragraph_format.space_after = Pt(3)
    
    pv = cell_v.paragraphs[0]
    rv = pv.add_run(v)
    rv.font.name = 'Calibri'
    rv.font.size = Pt(10)
    rv.font.color.rgb = CHARCOAL
    pv.paragraph_format.space_after = Pt(3)

style_table(meta_tbl, header_bg='1E3A8A', alt_bg='F1F5F9')

doc.add_paragraph().paragraph_format.space_after = Pt(8)

# ==================== SECTION 1 ====================
add_h1('1. INTRODUCTION')
add_p('HostelHub is a contemporary, full-stack, cloud-enabled web platform engineered to modernize, streamline, and centralize the operational workflow of academic hostel facilities. Residential campus environments house hundreds or thousands of students across diverse residential blocks, floors, and room types. Traditionally, these facilities rely on manual paperwork, physical registers, and disjointed communication channels.')
add_p('HostelHub bridges this operational divide through an automated, dual-portal architecture separating Administrative / Warden governance from Student self-service. Built on the modern MERN (MongoDB, Express.js, React 19, Node.js) technology stack, HostelHub delivers real-time visibility over room vacancies, automated bed-level allocations, semester fee ledger auditing, digital grievance redressal, roll-call attendance logging, and targeted campus announcements.')

# ==================== SECTION 2 ====================
add_h1('2. PROBLEM STATEMENT')
add_p('Conventional hostel administration suffers from significant structural deficiencies, leading to administrative bottlenecks and student frustration:')
add_bullet(' Manual record registers often result in accidental double-booking of beds, conflicting room allocations, and inaccurate occupancy tracking.', 'Chaotic Room Allocation:')
add_bullet(' Paper fee receipts and manual logbooks make tracking semester fee arrears, partial payments, and overdue balances slow, error-prone, and difficult to audit.', 'Inefficient Fee Tracking:')
add_bullet(' Physical complaint submission registers lead to neglected maintenance requests, zero accountability, lack of status tracking, and delayed resolution times.', 'Lack of Grievance Redressal:')
add_bullet(' Daily student attendance monitoring via manual sign-in books is susceptible to proxy entries, time-consuming roll calls, and poor statistical tracking.', 'Cumbersome Attendance Logging:')
add_bullet(' Notice board bulletins taped to physical walls often go unnoticed, fail to reach target student groups, and lack time-sensitive priority highlighting.', 'Fragmented Communication:')

# ==================== SECTION 3 ====================
add_h1('3. OBJECTIVES OF THE PROJECT')
add_p('The primary objectives of the HostelHub system include:')
add_bullet('To engineer an end-to-end cloud-native system replacing manual ledgers with a secure, centralized database.')
add_bullet('To implement dynamic room inventory control categorized by Block (A, B, C), Floor, and Room Type (Single, Double, Triple, Quad) with bed-level precision.')
add_bullet('To enforce Role-Based Access Control (RBAC) separating administrative governance from student self-service.')
add_bullet('To provide an automated fee management system capable of tracking Partial, Full, Pending, and Overdue semester fee statuses with receipt tracking.')
add_bullet('To deliver a digital grievance redressal desk allowing students to lodge maintenance requests (Wi-Fi, Plumbing, Electrical, Carpentry) and track real-time resolution stages.')
add_bullet('To implement a streamlined attendance portal enabling one-click bulk attendance and student attendance history analysis.')
add_bullet('To provide an analytical warden dashboard utilizing interactive data visualization (Recharts) for occupancy, finance, and grievance metrics.')

# ==================== SECTION 4 ====================
add_h1('4. EXISTING SYSTEM VS. PROPOSED SYSTEM')

comp_tbl = doc.add_table(rows=7, cols=3)
comp_tbl.autofit = False
comp_tbl.columns[0].width = Inches(1.8)
comp_tbl.columns[1].width = Inches(2.3)
comp_tbl.columns[2].width = Inches(2.4)

comp_headers = ['Parameter', 'Existing Manual System', 'Proposed HostelHub Platform']
for c_idx, h in enumerate(comp_headers):
    comp_tbl.cell(0, c_idx).paragraphs[0].text = h

comp_rows = [
    ('Room Allocation', 'Manual entry books; frequent double bookings; difficult room transfers.', 'Real-time bed-level assignment; automatic vacancy validation; one-click transfers.'),
    ('Fee Management', 'Physical receipt books; manual ledger reconciliation; high risk of errors.', 'Automated semester fee tracking; status filters (Paid/Partial/Pending); audit logs.'),
    ('Complaints Desk', 'Paper register at reception; lost complaints; no tracking of repair status.', 'Categorized digital ticketing (Wi-Fi, Plumbing, etc.); live status & admin remarks.'),
    ('Student Attendance', 'Pen-and-paper roll call; proxy attendance; tedious monthly calculations.', 'Digital roll call; 1-click batch Present marking; automated attendance percentage.'),
    ('Notice Distribution', 'Paper sheets on notice boards; poor visibility; no audience targeting.', 'Digital notice board; sticky pins for urgent notices; audience filters (All/Students).'),
    ('Security & Access', 'Unrestricted paper logs; high risk of data tampering or loss.', 'JWT token-based stateless authentication; bcrypt encryption; role-based routes.')
]

for r_idx, (p1, p2, p3) in enumerate(comp_rows, start=1):
    comp_tbl.cell(r_idx, 0).paragraphs[0].text = p1
    comp_tbl.cell(r_idx, 1).paragraphs[0].text = p2
    comp_tbl.cell(r_idx, 2).paragraphs[0].text = p3

style_table(comp_tbl)

doc.add_paragraph().paragraph_format.space_after = Pt(8)

# ==================== SECTION 5 ====================
add_h1('5. SYSTEM ARCHITECTURE & DESIGN')
add_p('HostelHub adheres to the modern 3-Tier Model-View-Controller (MVC) architectural pattern:')
add_bullet(' Client layer built with React 19, Vite 6, and Tailwind CSS. Employs React Context API for global authentication state management and Axios interceptors for automated JWT Bearer token injection.', '1. Presentation Layer (Frontend):')
add_bullet(' Node.js and Express 5 RESTful API routing requests to specialized controllers (auth, room, allocation, student, fee, complaint, notice, attendance, analytics). Employs modular middleware for auth validation, role checks, and error handling.', '2. Application / Business Logic Layer (Backend):')
add_bullet(' MongoDB Atlas cloud-hosted replica set utilizing Mongoose 9 ODM for schema definition, validation, indexing, and relational object referencing (ObjectId population).', '3. Data Layer (Database):')

# ==================== SECTION 6 ====================
add_h1('6. HARDWARE & SOFTWARE REQUIREMENTS')

add_h2('A. Hardware Specifications')
add_bullet('Intel Core i3 / AMD Ryzen 3 or higher', 'Processor: ')
add_bullet('4 GB minimum (8 GB recommended)', 'Memory (RAM): ')
add_bullet('500 MB for source code and local dependencies', 'Storage Disk Space: ')
add_bullet('Standard high-speed internet connection for MongoDB Atlas access', 'Network: ')

add_h2('B. Software & Framework Specifications')
add_bullet('Windows 10/11, macOS, or Linux', 'Operating System: ')
add_bullet('React 19, Vite 6, Tailwind CSS 3, Lucide React, Recharts 2, React Router 7', 'Frontend Technologies: ')
add_bullet('Node.js (v18+ / v20+), Express.js 5.3', 'Backend Technologies: ')
add_bullet('MongoDB Atlas (Cloud Cluster / Replica Set) with Mongoose ODM 9.1', 'Database System: ')
add_bullet('JSON Web Tokens (jsonwebtoken), bcryptjs (salt rounds = 10)', 'Authentication & Security: ')
add_bullet('Visual Studio Code, Postman API Client, Chrome / Edge DevTools', 'Development & Testing Tools: ')

# ==================== SECTION 7 ====================
add_h1('7. FUNCTIONAL MODULE DESCRIPTIONS')

modules = [
    ('Authentication & Authorization Module', 'Provides secure JWT-based sign-in and registration. Validates email formats and password lengths, hashes passwords using bcrypt, and issues bearer tokens that define user access levels (Admin vs. Student).'),
    ('Smart Room & Bed Allocation Module', 'Enables wardens to configure rooms across blocks (A, B, C) and floors with distinct capacities (Single, Double, Triple, Quad) and amenities. Allocates students to specific beds, preventing over-allocation and enabling effortless transfers or vacating.'),
    ('Student Registry & Management Module', 'Central repository storing academic details, enrollment IDs, department, gender, contact numbers, and emergency guardian information. Supports search, filtering, profile updates, and credential resets.'),
    ('Fee Management & Receipt Auditing Module', 'Automates billing cycles per semester. Calculates outstanding balances dynamically when partial payments are received. Records transaction IDs, payment methods (UPI, NetBanking, Cash), and generates digital receipts.'),
    ('Digital Grievance & Ticketing Module', 'Enables students to lodge complaints under categories like Wi-Fi, Plumbing, Electrical, and Carpentry with priority flags (Low, Medium, High). Administrators update status stages (Pending -> In Progress -> Resolved) with action remarks.'),
    ('Daily Attendance Monitoring Module', 'Facilitates daily hostel roll calls. Wardens can toggle Present, Absent, Late, or Leave with batch-present shortcuts. Students can view personal attendance summaries and compliance percentages.'),
    ('Broadcast Notice Board Module', 'Replaces paper flyers with digital announcements. Supports category tags (Maintenance, Rules, Events), audience targeting (All, Students, Staff), and sticky pinning for urgent safety alerts.'),
    ('Analytics & Reporting Dashboard', 'Translates complex operational data into visual Recharts diagrams showcasing block occupancy distributions, fee recovery ratios, and complaint turnaround metrics.')
]

for title, desc in modules:
    add_bullet(f' {desc}', f'{title}:')

# ==================== SECTION 8 ====================
add_h1('8. DATABASE ENTITY DESIGN')
add_p('The MongoDB database is organized into structured, highly-indexed collections:')

db_tbl = doc.add_table(rows=8, cols=3)
db_tbl.autofit = False
db_tbl.columns[0].width = Inches(1.5)
db_tbl.columns[1].width = Inches(2.2)
db_tbl.columns[2].width = Inches(2.8)

db_headers = ['Collection / Model', 'Key Attributes', 'Primary Purpose']
for c_idx, h in enumerate(db_headers):
    db_tbl.cell(0, c_idx).paragraphs[0].text = h

db_rows = [
    ('User', 'name, email, password, role, phone, enrollmentNo, department, guardianName, isActive', 'Stores user profiles, roles (admin/student), and contact information.'),
    ('Room', 'roomNumber, block, floor, roomType, capacity, currentOccupancy, feePerSemester, status', 'Tracks room inventory, occupancy counts, maintenance status, and amenities.'),
    ('Allocation', 'student (Ref), room (Ref), bedNumber, academicYear, startDate, status, remarks', 'Maps students to specific rooms and beds with active/vacated status.'),
    ('Fee', 'student (Ref), allocation (Ref), amount, paidAmount, balance, paymentStatus, receiptNumber', 'Maintains semester fee ledgers, payment modes, and invoice records.'),
    ('Complaint', 'student (Ref), room (Ref), title, category, priority, status, adminRemarks, resolvedDate', 'Logs student maintenance tickets, priority queues, and resolution progress.'),
    ('Notice', 'postedBy (Ref), title, content, category, priority, targetAudience, isPinned', 'Stores broadcast notices, urgent pinned circulars, and target audiences.'),
    ('Attendance', 'student (Ref), markedBy (Ref), date, status (Present/Absent/Late/Leave), remarks', 'Tracks daily student hostel attendance records and roll call dates.')
]

for r_idx, (p1, p2, p3) in enumerate(db_rows, start=1):
    db_tbl.cell(r_idx, 0).paragraphs[0].text = p1
    db_tbl.cell(r_idx, 1).paragraphs[0].text = p2
    db_tbl.cell(r_idx, 2).paragraphs[0].text = p3

style_table(db_tbl)

doc.add_paragraph().paragraph_format.space_after = Pt(8)

# ==================== SECTION 9 ====================
add_h1('9. FEASIBILITY ANALYSIS')
add_bullet(' Built using battle-tested, open-source technologies (Node.js, Express, React, MongoDB). Standard cloud deployment and browser accessibility ensure universal compatibility across Windows, Mac, iOS, and Android.', 'Technical Feasibility:')
add_bullet(' Zero software licensing overhead. Hosted on free/scalable cloud tiers (MongoDB Atlas, Vercel/Render). Minimal maintenance expense compared to legacy on-premise proprietary solutions.', 'Economic Feasibility:')
add_bullet(' Extremely intuitive UI designed with Tailwind CSS and responsive tables. Requires minimal onboarding training for hostel wardens, clerks, or students.', 'Operational Feasibility:')

# ==================== SECTION 10 ====================
add_h1('10. TESTING & VERIFICATION METHODOLOGY')
add_p('To ensure reliability and security, HostelHub underwent systematic testing:')
add_bullet(' Validating Mongoose schema validations, password hashing algorithms, and JWT token issuance and expiration times.', 'Unit Testing:')
add_bullet(' Verifying all REST API endpoints using Postman and cURL across positive and negative scenarios (e.g., unauthorized requests, duplicate emails, invalid bed allocations).', 'API Integration Testing:')
add_bullet(' Conducting end-to-end simulations of student registration, room assignment, fee generation, payment recording, complaint filing, and notice pinning.', 'System & User Flow Testing:')

# ==================== SECTION 11 ====================
add_h1('11. FUTURE ENHANCEMENTS')
add_p('Planned iterations for subsequent releases of HostelHub include:')
add_bullet('Integration with campus turnstile RFID card readers and fingerprint/facial scanners for automated gate attendance logging.')
add_bullet('Automated SMS and WhatsApp notification gateway integration for immediate parent alerts regarding curfew infractions and overdue fee reminders.')
add_bullet('Direct online payment gateway integration (Razorpay / Stripe) enabling instant UPI, credit card, and net-banking transactions.')
add_bullet('Hostel Mess Management module for daily meal tracking, menu planning, and dietary preference logs.')
add_bullet('Dedicated cross-platform mobile application developed with React Native for push notifications and offline access.')

# ==================== SECTION 12 ====================
add_h1('12. CONCLUSION')
add_p('HostelHub provides a complete, modern, and highly scalable software solution for educational hostel administration. By consolidating scattered administrative tasks into a unified web platform, HostelHub drastically reduces administrative overhead, eliminates paperwork errors, enforces financial transparency, and significantly accelerates student grievance redressal. The system stands as an exemplary demonstration of modern full-stack web engineering applied to real-world educational infrastructure.')

# Save to docx
output_path = r'd:\hostel managment system\HostelHub_Project_Synopsis.docx'
doc.save(output_path)
print(f'SUCCESS: Saved to {output_path}')
