import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { io } from 'socket.io-client';
import NewChatModal from '../components/NewChatModal';
import GroupInfoSidebar from '../components/GroupInfoSidebar';

function Chat() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState({});
  const messagesEndRef = useRef(null);

  // Modal States
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);

  // 1. Authentication Check & Setup
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');
    
    if (!storedUser || !token) {
      navigate('/login');
      return;
    }
    
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    fetchRooms();

    const newSocket = io({ autoConnect: true });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('user_connected', parsedUser.id);
    });

    return () => newSocket.close();
  }, [navigate]);

  const fetchRooms = () => {
    axios.get('/rooms')
      .then(res => setRooms(res.data.rooms || res.data))
      .catch(err => console.error("Failed to fetch rooms", err));
  };

  // 2. Handle Socket Events
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      setMessages(prev => [...prev, message]);
      if (user && message.sender !== user.id) {
        socket.emit("message_delivered", { messageId: message._id, userId: user.id });
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    
    socket.on('user_status_change', ({ userId, isOnline }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: isOnline }));
    });

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_status_change');
    };
  }, [socket, user]);

  // 3. Handle Room Selection
  const joinRoom = async (room) => {
    setCurrentRoom(room);
    setIsGroupInfoOpen(false); // Close sidebar on switch
    if(socket) socket.emit('join_room', room._id);

    try {
      const res = await axios.get(`/messages/${room._id}`);
      setMessages(res.data.messages || res.data);
    } catch (error) {
      console.error("Failed to fetch messages", error);
    }
  };

  // 4. Send Message
  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentRoom || !socket) return;

    socket.emit('send_message', {
      senderId: user.id,
      roomId: currentRoom._id,
      messageContent: newMessage
    });

    setNewMessage('');
    socket.emit('stop_typing', { roomId: currentRoom._id, senderId: user.id });
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleChatCreated = (newRoom) => {
    setRooms(prev => [newRoom, ...prev]);
    joinRoom(newRoom);
  };

  const handleRoomUpdated = (updatedRoom) => {
    setCurrentRoom(updatedRoom);
    setRooms(prev => prev.map(r => r._id === updatedRoom._id ? updatedRoom : r));
  };

  if (!user) return null;

  return (
    <div className="flex h-screen bg-[#e5ddd5]">
      {/* Modals */}
      <NewChatModal 
        isOpen={isNewChatModalOpen} 
        onClose={() => setIsNewChatModalOpen(false)} 
        onChatCreated={handleChatCreated}
      />

      <div className="absolute top-0 left-0 w-full h-32 bg-[#00a884] -z-10"></div>
      
      <div className="flex w-full max-w-[1600px] h-[calc(100vh-40px)] mx-auto mt-5 bg-white shadow-lg rounded-sm overflow-hidden relative">
        
        {/* Sidebar (Left) */}
        <div className="w-[30%] min-w-[300px] flex flex-col border-r border-gray-200 bg-white">
          <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center font-bold text-gray-600">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h2 className="ml-4 font-semibold text-gray-700">{user.name}</h2>
            </div>
            <div className="flex space-x-3">
              <button onClick={() => setIsNewChatModalOpen(true)} className="text-gray-500 hover:text-gray-800" title="New Chat">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
              </button>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-700" title="Logout">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                <p>You have no active rooms yet.</p>
                <button onClick={() => setIsNewChatModalOpen(true)} className="mt-4 text-[#00a884] font-bold hover:underline">Start a Chat</button>
              </div>
            ) : (
              rooms.map(room => (
                <div 
                  key={room._id} 
                  onClick={() => joinRoom(room)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 flex items-center ${currentRoom?._id === room._id ? 'bg-gray-100' : ''}`}
                >
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"></div>
                  <div className="ml-4 w-full">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-gray-800 truncate">{room.name}</h3>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{room.isPrivate ? "Private" : "Group"}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Window (Right) */}
        <div className="flex-1 flex flex-col bg-[#efeae2] relative">
          {!currentRoom ? (
             <div className="flex-1 flex items-center justify-center border-b-[6px] border-[#00a884]">
               <div className="text-center">
                 <h2 className="text-2xl font-light text-gray-600 mb-2">WhatsApp Clone</h2>
                 <p className="text-gray-500">Select a chat from the sidebar to start messaging.</p>
                 <button onClick={() => setIsNewChatModalOpen(true)} className="mt-6 bg-[#00a884] text-white px-6 py-2 rounded-full font-semibold shadow hover:bg-[#008f6f]">Start New Chat</button>
               </div>
             </div>
          ) : (
            <>
              {/* Header */}
              <div 
                className="h-16 bg-[#f0f2f5] flex items-center px-4 border-b border-gray-200 cursor-pointer hover:bg-gray-100"
                onClick={() => setIsGroupInfoOpen(!isGroupInfoOpen)}
              >
                <div className="w-10 h-10 rounded-full bg-gray-300"></div>
                <div className="ml-4">
                  <h2 className="font-semibold text-gray-800">{currentRoom.name}</h2>
                  <p className="text-xs text-gray-500">Click here for {currentRoom.isPrivate ? 'contact' : 'group'} info</p>
                </div>
              </div>
              
              {/* Messages Area */}
              <div className="flex-1 p-6 overflow-y-auto relative flex flex-col space-y-2">
                 {messages.map((msg, index) => {
                   const isMe = msg.sender === user.id || msg.sender?._id === user.id;
                   return (
                     <div key={index} className={`max-w-[75%] rounded-lg p-2 shadow-sm ${isMe ? 'bg-[#d9fdd3] self-end' : 'bg-white self-start'}`}>
                       {!isMe && <p className="text-xs text-blue-500 font-semibold mb-1">{msg.sender?.name || 'User'}</p>}
                       <p className="text-gray-800">{msg.message}</p>
                       <span className="text-[10px] text-gray-400 float-right mt-1 ml-2">
                         {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                       </span>
                     </div>
                   )
                 })}
                 <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="h-16 bg-[#f0f2f5] flex items-center px-4">
                <form onSubmit={sendMessage} className="w-full flex items-center">
                  <input 
                    type="text" 
                    placeholder="Type a message" 
                    className="flex-1 h-10 px-4 rounded-lg outline-none text-gray-700 shadow-sm"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      socket.emit('typing', { roomId: currentRoom._id, senderId: user.id });
                    }}
                  />
                  <button type="submit" className="ml-4 bg-[#00a884] text-white px-4 py-2 rounded-lg font-semibold shadow-sm hover:bg-[#008f6f]">
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        {/* Group Info Sidebar */}
        {isGroupInfoOpen && (
          <GroupInfoSidebar 
            isOpen={isGroupInfoOpen}
            onClose={() => setIsGroupInfoOpen(false)}
            room={currentRoom}
            currentUser={user}
            onRoomUpdated={handleRoomUpdated}
          />
        )}

      </div>
    </div>
  );
}

export default Chat;
