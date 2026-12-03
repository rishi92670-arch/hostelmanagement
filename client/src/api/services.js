import api from './axios';

// ==================== AUTH ====================
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ==================== ROOMS ====================
export const roomAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// ==================== ALLOCATIONS ====================
export const allocationAPI = {
  getAll: (params) => api.get('/allocations', { params }),
  create: (data) => api.post('/allocations', data),
  vacate: (id) => api.put(`/allocations/${id}/vacate`),
  transfer: (id, data) => api.put(`/allocations/${id}/transfer`, data),
  getMyRoom: () => api.get('/allocations/my-room'),
};

// ==================== STUDENTS ====================
export const studentAPI = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  resetPassword: (id, data) => api.put(`/students/${id}/reset-password`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// ==================== FEES ====================
export const feeAPI = {
  getAll: (params) => api.get('/fees', { params }),
  create: (data) => api.post('/fees', data),
  recordPayment: (id, data) => api.put(`/fees/${id}/record-payment`, data),
  getMyFees: () => api.get('/fees/my-fees'),
};

// ==================== COMPLAINTS ====================
export const complaintAPI = {
  getAll: (params) => api.get('/complaints', { params }),
  create: (data) => api.post('/complaints', data),
  updateStatus: (id, data) => api.put(`/complaints/${id}/status`, data),
};

// ==================== NOTICES ====================
export const noticeAPI = {
  getAll: (params) => api.get('/notices', { params }),
  create: (data) => api.post('/notices', data),
  delete: (id) => api.delete(`/notices/${id}`),
};

// ==================== ANALYTICS ====================
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

// ==================== ATTENDANCE ====================
export const attendanceAPI = {
  getDaily: (params) => api.get('/attendance', { params }),
  mark: (data) => api.post('/attendance', data),
  markQuickPresent: (data) => api.post('/attendance/quick-present', data),
  getMyAttendance: () => api.get('/attendance/my-attendance'),
  getStudentHistory: (id) => api.get(`/attendance/student/${id}`),
};

