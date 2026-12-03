const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-navy-100 flex items-center justify-center mb-4">
        <span className="text-2xl">🚧</span>
      </div>
      <h1 className="text-xl font-bold text-navy-900 mb-2">{title}</h1>
      <p className="text-sm text-navy-500 text-center max-w-md">
        {description || 'This module will be implemented in an upcoming phase.'}
      </p>
    </div>
  );
};

// Admin placeholder pages
export const AdminStudents = () => <PlaceholderPage title="Student Management" description="View, search, and manage all registered students. Coming in Phase 3." />;
export const AdminRooms = () => <PlaceholderPage title="Room Management" description="Add, edit, and manage hostel rooms. Coming in Phase 3." />;
export const AdminAllocations = () => <PlaceholderPage title="Room Allocations" description="Allocate students to rooms and manage transfers. Coming in Phase 3." />;
export const AdminFees = () => <PlaceholderPage title="Fee Management" description="Generate fee invoices and record payments. Coming in Phase 4." />;
export const AdminComplaints = () => <PlaceholderPage title="Complaint Management" description="Review and resolve student complaints. Coming in Phase 5." />;
export const AdminNotices = () => <PlaceholderPage title="Notice Board" description="Publish and manage hostel notices. Coming in Phase 5." />;
export const AdminAnalytics = () => <PlaceholderPage title="Reports & Analytics" description="View occupancy, fee, and complaint analytics. Coming in Phase 6." />;

// Student placeholder pages
export const StudentMyRoom = () => <PlaceholderPage title="My Room" description="View your room details, bed, and roommates. Coming in Phase 3." />;
export const StudentFees = () => <PlaceholderPage title="Fee History" description="View your fee invoices and payment history. Coming in Phase 4." />;
export const StudentComplaints = () => <PlaceholderPage title="My Complaints" description="File new complaints and track existing ones. Coming in Phase 5." />;
export const StudentNotices = () => <PlaceholderPage title="Notice Board" description="View hostel announcements and notices. Coming in Phase 5." />;
export const StudentProfile = () => <PlaceholderPage title="My Profile" description="View and edit your profile and change password. Coming in Phase 5." />;
