import { useState, useEffect } from 'react';
import { roomAPI } from '../../api/services';
import {
  DoorOpen,
  Plus,
  Search,
  Filter,
  Users,
  Building,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Edit2,
  Trash2,
  Eye,
  X,
  LayoutGrid,
  List,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const AVAILABLE_AMENITIES = [
  'Wi-Fi',
  'Attached Bathroom',
  'AC',
  'Balcony',
  'Study Table',
  'Cupboard',
  'Ceiling Fan',
  'Geyser',
  'Power Backup',
];

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filters
  const [search, setSearch] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [roomDetails, setRoomDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Delete dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Form state
  const initialFormData = {
    roomNumber: '',
    block: 'A',
    floor: 1,
    roomType: 'Double',
    capacity: 2,
    feePerSemester: 25000,
    status: 'Available',
    amenities: ['Wi-Fi', 'Study Table', 'Cupboard'],
  };
  const [formData, setFormData] = useState(initialFormData);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch rooms
  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedBlock) params.block = selectedBlock;
      if (selectedType) params.roomType = selectedType;
      if (selectedStatus) params.status = selectedStatus;

      const { data } = await roomAPI.getAll(params);
      setRooms(data.data || []);
      setStats(data.stats || null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [search, selectedBlock, selectedType, selectedStatus]);

  // Open Details Modal
  const handleOpenDetails = async (room) => {
    setSelectedRoom(room);
    setIsDetailsModalOpen(true);
    setDetailsLoading(true);
    try {
      const { data } = await roomAPI.getById(room._id);
      setRoomDetails(data.data);
    } catch (error) {
      toast.error('Failed to load room occupants');
    } finally {
      setDetailsLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (room) => {
    setSelectedRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      block: room.block,
      floor: room.floor,
      roomType: room.roomType,
      capacity: room.capacity,
      feePerSemester: room.feePerSemester,
      status: room.status,
      amenities: room.amenities || [],
    });
    setIsEditModalOpen(true);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setIsAddModalOpen(true);
  };

  // Handle Form Input Change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === 'roomType') {
      const capacityMap = { Single: 1, Double: 2, Triple: 3, Quad: 4 };
      setFormData({
        ...formData,
        roomType: value,
        capacity: capacityMap[value] || 2,
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Toggle Amenity Checkbox
  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  // Submit Add Room
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      await roomAPI.create(formData);
      toast.success(`Room ${formData.roomNumber} created successfully!`);
      setIsAddModalOpen(false);
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create room');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Submit Edit Room
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      await roomAPI.update(selectedRoom._id, formData);
      toast.success(`Room ${formData.roomNumber} updated successfully!`);
      setIsEditModalOpen(false);
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update room');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete Room
  const handleDeleteConfirm = async () => {
    if (!roomToDelete) return;
    setDeleteLoading(true);
    try {
      await roomAPI.delete(roomToDelete._id);
      toast.success(`Room ${roomToDelete.roomNumber} deleted successfully`);
      setIsDeleteDialogOpen(false);
      setRoomToDelete(null);
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete room');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <span className="badge badge-success">Available</span>;
      case 'Occupied':
        return <span className="badge badge-danger">Occupied</span>;
      case 'Maintenance':
        return <span className="badge badge-warning">Maintenance</span>;
      default:
        return <span className="badge badge-neutral">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Room Management</h1>
          <p className="text-sm text-navy-500 mt-1">
            Manage hostel inventory, blocks, floor plans, and capacity
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Rooms</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.totalRooms}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">Across all blocks</p>
          </div>
          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Available</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.availableRooms}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">Ready for check-in</p>
          </div>
          <div className="card p-4 border-l-4 border-l-red-500">
            <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Occupied</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.occupiedRooms}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">At max capacity</p>
          </div>
          <div className="card p-4 border-l-4 border-l-amber-500">
            <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Maintenance</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.maintenanceRooms}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">Unavailable</p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Beds</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.totalCapacity}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">Total capacity</p>
          </div>
          <div className="card p-4 border-l-4 border-l-primary-600">
            <p className="text-xs font-medium text-primary-600 uppercase tracking-wider">Occupancy Rate</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">
              {stats.totalCapacity > 0
                ? `${Math.round((stats.currentOccupancy / stats.totalCapacity) * 100)}%`
                : '0%'}
            </p>
            <p className="text-[11px] text-navy-400 mt-0.5">{stats.currentOccupancy}/{stats.totalCapacity} beds filled</p>
          </div>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="card p-4 space-y-4">
        {/* Block Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-navy-100">
          <span className="text-xs font-semibold text-navy-400 uppercase tracking-wider mr-2">Block:</span>
          {['', 'A', 'B', 'C', 'D'].map((b) => (
            <button
              key={b || 'all'}
              onClick={() => setSelectedBlock(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedBlock === b
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
              }`}
            >
              {b ? `Block ${b}` : 'All Blocks'}
            </button>
          ))}
        </div>

        {/* Filter controls row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5 w-full">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by room number..."
                className="input pl-9 text-xs"
              />
            </div>

            {/* Room Type */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="input w-auto text-xs py-2"
            >
              <option value="">All Types</option>
              <option value="Single">Single Room</option>
              <option value="Double">Double Room</option>
              <option value="Triple">Triple Room</option>
              <option value="Quad">Quad Room</option>
            </select>

            {/* Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="input w-auto text-xs py-2"
            >
              <option value="">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-navy-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary-600' : 'text-navy-500'}`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded ${viewMode === 'table' ? 'bg-white shadow-sm text-primary-600' : 'text-navy-500'}`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={DoorOpen}
            title="No Rooms Found"
            description="No rooms match your filter criteria. Try adjusting your filters or create a new room."
            action={
              <button onClick={handleOpenAdd} className="btn-primary btn-sm">
                <Plus className="w-4 h-4" />
                Add First Room
              </button>
            }
          />
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rooms.map((room) => {
            const isFull = room.currentOccupancy >= room.capacity;
            return (
              <div
                key={room._id}
                className="card-hover p-5 flex flex-col justify-between transition-all"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-navy-900 tracking-tight">
                          {room.roomNumber}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-navy-100 text-navy-600 font-semibold">
                          Block {room.block}
                        </span>
                      </div>
                      <p className="text-xs text-navy-500 mt-0.5">Floor {room.floor} • {room.roomType}</p>
                    </div>
                    {getStatusBadge(room.status)}
                  </div>

                  {/* Bed Occupancy Tracker */}
                  <div className="bg-navy-50 rounded-lg p-3 my-3 border border-navy-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-navy-500 font-medium">Bed Occupancy</span>
                      <span className="font-bold text-navy-800">
                        {room.currentOccupancy} / {room.capacity} Beds
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-navy-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull
                            ? 'bg-red-500'
                            : room.currentOccupancy > 0
                            ? 'bg-primary-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{
                          width: `${(room.currentOccupancy / room.capacity) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Bed Dots */}
                    <div className="flex items-center gap-1.5 mt-2.5">
                      {Array.from({ length: room.capacity }).map((_, idx) => {
                        const isTaken = idx < room.currentOccupancy;
                        return (
                          <div
                            key={idx}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                              isTaken
                                ? 'bg-primary-100 text-primary-700 font-semibold'
                                : 'bg-white border border-navy-200 text-navy-500'
                            }`}
                          >
                            <span>Bed {idx + 1}:</span>
                            <span>{isTaken ? 'Taken' : 'Free'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between text-xs py-1 border-t border-navy-100">
                    <span className="text-navy-500">Semester Fee:</span>
                    <span className="font-semibold text-navy-900">
                      ₹{room.feePerSemester.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Amenities */}
                  {room.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {room.amenities.slice(0, 3).map((amenity) => (
                        <span
                          key={amenity}
                          className="text-[10px] bg-navy-100 text-navy-600 px-2 py-0.5 rounded font-medium"
                        >
                          {amenity}
                        </span>
                      ))}
                      {room.amenities.length > 3 && (
                        <span className="text-[10px] text-navy-400 self-center">
                          +{room.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-navy-100">
                  <button
                    onClick={() => handleOpenDetails(room)}
                    className="btn-secondary btn-sm flex-1 text-xs"
                    title="View room occupants and details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Occupants</span>
                  </button>

                  <button
                    onClick={() => handleOpenEdit(room)}
                    className="p-1.5 rounded-lg text-navy-600 hover:bg-navy-100 hover:text-navy-900 transition-colors"
                    title="Edit room"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setRoomToDelete(room);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                    title="Delete room"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="table-container bg-white">
          <table className="table">
            <thead>
              <tr>
                <th>Room No.</th>
                <th>Block & Floor</th>
                <th>Type</th>
                <th>Occupancy</th>
                <th>Fee / Sem</th>
                <th>Status</th>
                <th>Amenities</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room._id}>
                  <td className="font-bold text-navy-900">{room.roomNumber}</td>
                  <td>Block {room.block}, Floor {room.floor}</td>
                  <td>{room.roomType}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-navy-800">
                        {room.currentOccupancy} / {room.capacity}
                      </span>
                      <div className="w-16 bg-navy-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${(room.currentOccupancy / room.capacity) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="font-medium text-navy-900">
                    ₹{room.feePerSemester.toLocaleString('en-IN')}
                  </td>
                  <td>{getStatusBadge(room.status)}</td>
                  <td>
                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                      {room.amenities?.slice(0, 2).map((a) => (
                        <span key={a} className="badge badge-neutral text-[10px]">
                          {a}
                        </span>
                      ))}
                      {room.amenities?.length > 2 && (
                        <span className="text-[10px] text-navy-400">+{room.amenities.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpenDetails(room)}
                        className="btn-ghost btn-sm text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => handleOpenEdit(room)}
                        className="p-1.5 text-navy-600 hover:bg-navy-100 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setRoomToDelete(room);
                          setIsDeleteDialogOpen(true);
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ==================== ADD ROOM MODAL ==================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">Add New Room</h3>
                  <p className="text-xs text-navy-500">Configure room attributes and capacity</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Room Number *</label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleFormChange}
                    placeholder="e.g. A-105"
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Block *</label>
                  <select
                    name="block"
                    value={formData.block}
                    onChange={handleFormChange}
                    className="input"
                    required
                  >
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                    <option value="D">Block D</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Floor *</label>
                  <input
                    type="number"
                    name="floor"
                    min="0"
                    max="10"
                    value={formData.floor}
                    onChange={handleFormChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Room Type *</label>
                  <select
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleFormChange}
                    className="input"
                    required
                  >
                    <option value="Single">Single (1 Bed)</option>
                    <option value="Double">Double (2 Beds)</option>
                    <option value="Triple">Triple (3 Beds)</option>
                    <option value="Quad">Quad (4 Beds)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    readOnly
                    className="input bg-navy-50 text-navy-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Fee Per Semester (₹) *</label>
                  <input
                    type="number"
                    name="feePerSemester"
                    min="0"
                    step="500"
                    value={formData.feePerSemester}
                    onChange={handleFormChange}
                    placeholder="25000"
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Initial Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="input"
                  >
                    <option value="Available">Available</option>
                    <option value="Maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Amenities checkboxes */}
              <div>
                <label className="label mb-2">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AVAILABLE_AMENITIES.map((amenity) => (
                    <label
                      key={amenity}
                      className="flex items-center gap-2 p-2 rounded-lg border border-navy-200 text-xs text-navy-700 hover:bg-navy-50 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="rounded text-primary-600 focus:ring-primary-500"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="btn-primary"
                >
                  {formSubmitting ? 'Creating...' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== EDIT ROOM MODAL ==================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Edit Room {selectedRoom?.roomNumber}</h3>
                <p className="text-xs text-navy-500">Update room details and fees</p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Room Number *</label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleFormChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Block *</label>
                  <select
                    name="block"
                    value={formData.block}
                    onChange={handleFormChange}
                    className="input"
                    required
                  >
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                    <option value="D">Block D</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Floor *</label>
                  <input
                    type="number"
                    name="floor"
                    min="0"
                    max="10"
                    value={formData.floor}
                    onChange={handleFormChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    min={selectedRoom?.currentOccupancy || 1}
                    max="4"
                    value={formData.capacity}
                    onChange={handleFormChange}
                    className="input"
                    required
                  />
                  {selectedRoom?.currentOccupancy > 0 && (
                    <p className="text-[10px] text-amber-600 mt-1">
                      Min {selectedRoom.currentOccupancy} (currently occupied)
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="input"
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Fee Per Semester (₹) *</label>
                <input
                  type="number"
                  name="feePerSemester"
                  min="0"
                  step="500"
                  value={formData.feePerSemester}
                  onChange={handleFormChange}
                  className="input"
                  required
                />
              </div>

              {/* Amenities */}
              <div>
                <label className="label mb-2">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AVAILABLE_AMENITIES.map((amenity) => (
                    <label
                      key={amenity}
                      className="flex items-center gap-2 p-2 rounded-lg border border-navy-200 text-xs text-navy-700 hover:bg-navy-50 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="rounded text-primary-600 focus:ring-primary-500"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="btn-primary"
                >
                  {formSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ROOM OCCUPANTS MODAL ==================== */}
      {isDetailsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-navy-900">Room {selectedRoom?.roomNumber}</h3>
                  {getStatusBadge(selectedRoom?.status)}
                </div>
                <p className="text-xs text-navy-500 mt-0.5">
                  Block {selectedRoom?.block} • Floor {selectedRoom?.floor} • {selectedRoom?.roomType} Room
                </p>
              </div>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-12 flex justify-center">
                <Loader />
              </div>
            ) : (
              <div className="space-y-4 mt-4">
                {/* Capacity Summary */}
                <div className="p-3 bg-navy-50 rounded-xl flex items-center justify-between border border-navy-100">
                  <div className="flex items-center gap-2 text-xs text-navy-700">
                    <Users className="w-4 h-4 text-primary-600" />
                    <span>Occupancy: <strong>{roomDetails?.currentOccupancy || 0} / {roomDetails?.capacity} Beds</strong></span>
                  </div>
                  <span className="text-xs text-navy-600 font-medium">
                    Fee: ₹{roomDetails?.feePerSemester?.toLocaleString('en-IN')}/sem
                  </span>
                </div>

                {/* Occupants List */}
                <h4 className="text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Current Occupants ({roomDetails?.occupants?.length || 0})
                </h4>

                {!roomDetails?.occupants || roomDetails.occupants.length === 0 ? (
                  <div className="p-6 text-center bg-navy-50 rounded-xl border border-dashed border-navy-200">
                    <p className="text-sm text-navy-500">No students currently allocated to this room.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {roomDetails.occupants.map((occ) => (
                      <div
                        key={occ.allocationId}
                        className="p-3.5 rounded-xl border border-navy-200 bg-white flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-xs">
                            B{occ.bedNumber}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-navy-900">{occ.student?.name}</p>
                            <p className="text-xs text-navy-500">
                              {occ.student?.enrollmentNo ? `${occ.student.enrollmentNo} • ` : ''}
                              {occ.student?.department || 'Student'}
                            </p>
                            <p className="text-[11px] text-navy-400 mt-0.5">
                              📞 {occ.student?.phone || 'No phone'}
                            </p>
                          </div>
                        </div>

                        <span className="badge badge-success text-[10px]">Active</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Amenities */}
                {roomDetails?.amenities?.length > 0 && (
                  <div className="pt-2">
                    <h4 className="text-xs font-bold text-navy-500 uppercase tracking-wider mb-2">
                      Included Amenities
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {roomDetails.amenities.map((a) => (
                        <span key={a} className="badge badge-neutral text-xs">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== DELETE CONFIRM DIALOG ==================== */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setRoomToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title={`Delete Room ${roomToDelete?.roomNumber}?`}
        message={
          roomToDelete?.currentOccupancy > 0
            ? `WARNING: Room ${roomToDelete.roomNumber} currently has ${roomToDelete.currentOccupancy} active occupant(s). You must vacate all occupants before deleting this room.`
            : `Are you sure you want to permanently delete Room ${roomToDelete?.roomNumber}? This action cannot be undone.`
        }
        confirmText="Delete Room"
        variant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default Rooms;
