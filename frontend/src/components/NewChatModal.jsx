import React, { useState, useEffect } from 'react';
import axios from '../api/axios';

function NewChatModal({ isOpen, onClose, onChatCreated }) {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Fetch users when modal opens
      axios.get('/auth/users')
        .then(res => setUsers(res.data.users))
        .catch(err => console.error("Failed to fetch users", err));
    } else {
      // Reset state when closed
      setSelectedUsers([]);
      setGroupName('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleUserSelection = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) {
      setError("Please select at least one user.");
      return;
    }
    if (selectedUsers.length > 1 && !groupName.trim()) {
      setError("Group name is required for multiple users.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await axios.post('/rooms/create', {
        members: selectedUsers,
        groupName: groupName
      });
      onChatCreated(res.data.room);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create chat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-[#00a884] text-white rounded-t-lg">
          <h2 className="text-lg font-semibold">New Chat</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200 font-bold">&times;</button>
        </div>

        {/* Body */}
        <div className="p-4 flex-1 overflow-y-auto">
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          
          {selectedUsers.length > 1 && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
              <input 
                type="text" 
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name"
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
              />
            </div>
          )}

          <h3 className="text-sm font-semibold text-gray-500 mb-2">Select Contacts</h3>
          {users.length === 0 ? (
            <p className="text-sm text-gray-500">No other users found on the platform.</p>
          ) : (
            <div className="space-y-2">
              {users.map(user => (
                <label key={user._id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={selectedUsers.includes(user._id)}
                    onChange={() => toggleUserSelection(user._id)}
                    className="w-4 h-4 text-[#00a884] rounded border-gray-300 focus:ring-[#00a884]"
                  />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-800">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded mr-2">
            Cancel
          </button>
          <button 
            onClick={handleCreate} 
            disabled={loading}
            className="px-4 py-2 bg-[#00a884] text-white rounded hover:bg-[#008f6f] disabled:opacity-50"
          >
            {loading ? 'Creating...' : (selectedUsers.length > 1 ? 'Create Group' : 'Start Chat')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewChatModal;
