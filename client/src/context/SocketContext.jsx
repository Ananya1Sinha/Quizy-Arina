import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();
  const serverUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;

  useEffect(() => {
    // Only establish socket connection if user is logged in
    if (user && user._id) {
      console.log('Establishing socket connection to', serverUrl);
      const newSocket = io(serverUrl, {
        withCredentials: true,
        autoConnect: true
      });

      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Socket connected successfully:', newSocket.id);
      });

      newSocket.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
      });

      return () => {
        console.log('Disconnecting socket...');
        newSocket.disconnect();
      };
    } else {
      // Disconnect socket if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  // Helper actions to simplify emitting events from screens
  const joinRoom = (teamCode, userInfo) => {
    if (socket) {
      socket.emit('join_room', {
        teamCode,
        userId: userInfo._id,
        name: userInfo.name,
        avatar: userInfo.avatar
      });
    }
  };

  const leaveRoom = (teamCode, userId) => {
    if (socket) {
      socket.emit('leave_room', { teamCode, userId });
    }
  };

  const startGame = (teamCode, category) => {
    if (socket) {
      socket.emit('start_game', { teamCode, category });
    }
  };

  const submitAnswer = (teamCode, userId, answer, timeLeft) => {
    if (socket) {
      socket.emit('submit_answer', { teamCode, userId, answer, timeLeft });
    }
  };

  return (
    <SocketContext.Provider value={{ socket, joinRoom, leaveRoom, startGame, submitAnswer }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
