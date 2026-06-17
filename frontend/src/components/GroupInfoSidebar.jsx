import React, { useState, useEffect } from 'react';
import axios from '../api/axios';

function GroupInfoSidebar({ isOpen, onClose, room, currentUser, onRoomUpdated }) {
  const [users, setUsers] = useState([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedUserToAdd, setSelectedUserToAdd] = useState('');
  const [error, setError] = useState('');

  // Fetch all users to populate the "Add Member" dropdown
  useEffect(() => {
    if (isOpen && showAddMember) {
      axios.get('/auth/users')
        .then(res => setUsers(res.data.users))
        .catch(err => console.error("Failed to fetch users", err));
    }
  }, [isOpen, showAddMember]);

  if (!isOpen || !room) return null;

  // Check permissions
  const isAdmin = room.admins && room.admins.some(adminId => adminId === currentUser.id);
  const isPrivate = room.isPrivate;

  // Handle Actions
  const handleAddMember = async () => {
    if (!selectedUserToAdd) return;
    setError('');
    try {
      const res = await axios.post('/rooms/add-member', { roomId: room._id, memberId: selectedUserToAdd });
      onRoomUpdated(res.data.room);
      setShowAddMember(false);
      setSelectedUserToAdd('');
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const res = await axios.post('/rooms/remove-member', { roomId: room._id, memberId });
      onRoomUpdated(res.data.room);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove member");
    }
  };

  const handleMakeAdmin = async (memberId) => {
    try {
      const res = await axios.post('/rooms/make-admin', { roomId: room._id, memberId });
      onRoomUpdated(res.data.room);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to make admin");
    }
  };

  // Filter out users who are already in the room
  const availableUsersToAdd = users.filter(u => !room.members.some(m => (m._id || m) === u._id));

  return (
    <div className="w-[30%] min-w-[300px] border-l border-gray-200 bg-[#f0f2f5] flex flex-col h-full animate-slide-in-right">
      {/* Header */}
      <div className="h-16 bg-white flex items-center px-4 border-b border-gray-200">
        <button onClick={onClose} className="mr-4 text-gray-500 hover:text-gray-800 font-bold">&times;</button>
        <h2 className="font-semibold text-gray-800">Contact Info</h2>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gray-300 mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800">{room.name}</h2>
          <p className="text-sm text-gray-500">{isPrivate ? 'Private Chat' : `Group · ${room.members.length} members`}</p>
        </div>

        {/* Group Actions (Only for groups) */}
        {!isPrivate && (
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="text-sm font-semibold text-[#00a884] mb-3">Members</h3>
            
            {isAdmin && (
              <div className="mb-4">
                {!showAddMember ? (
                  <button 
                    onClick={() => setShowAddMember(true)}
                    className="flex items-center text-sm font-medium text-gray-700 hover:text-[#00a884]"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#00a884] text-white flex justify-center items-center mr-3 font-bold">+</div>
                    Add member
                  </button>
                ) : (
                  <div className="flex flex-col space-y-2">
                    <select 
                      className="p-2 border border-gray-300 rounded text-sm outline-none focus:border-[#00a884]"
                      value={selectedUserToAdd}
                      onChange={(e) => setSelectedUserToAdd(e.target.value)}
                    >
                      <option value="">Select user...</option>
                      {availableUsersToAdd.map(u => (
                        <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                    {error && <p className="text-xs text-red-500">{error}</p>}
                    <div className="flex space-x-2">
                      <button onClick={handleAddMember} className="bg-[#00a884] text-white text-xs px-3 py-1 rounded">Add</button>
                      <button onClick={() => setShowAddMember(false)} className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 mt-4">
              {room.members.map(member => {
                const isMemberAdmin = room.admins.includes(member._id);
                const isMe = member._id === currentUser.id;
                
                return (
                  <div key={member._id} className="flex items-center justify-between group">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-gray-200 mr-3"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{isMe ? 'You' : member.name}</p>
                        {isMemberAdmin && <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded border border-green-200">Admin</span>}
                      </div>
                    </div>
                    
                    {/* Admin Actions Dropdown (Simulated with simple buttons for now) */}
                    {isAdmin && !isMe && (
                      <div className="hidden group-hover:flex space-x-2">
                        {!isMemberAdmin && (
                          <button onClick={() => handleMakeAdmin(member._id)} className="text-[10px] text-blue-500 hover:underline">Make Admin</button>
                        )}
                        <button onClick={() => handleRemoveMember(member._id)} className="text-[10px] text-red-500 hover:underline">Remove</button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GroupInfoSidebar;
