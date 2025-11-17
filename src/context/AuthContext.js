import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addUser, getUserByEmail, updateUserFriends } from '../services/database';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load users from AsyncStorage on app start
  useEffect(() => {
    loadUsersFromStorage();
  }, []);
// Add email validation
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Add password validation
const validatePassword = (password) => {
  return password.length >= 6;
};

  const loadUsersFromStorage = async () => {
    try {
      const storedUsers = await AsyncStorage.getItem('users');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      }
    } catch (error) {
      console.error('Error loading users from storage:', error);
    }
  };

  const register = async (email, password, name) => {
    setLoading(true);
    try {
      const newUser = {
        id: Date.now().toString(),
        email,
        password,
        name,
        friends: []
      };

      // Try Firebase first
      try {
        const firebaseUser = await addUser(newUser);
        console.log('User registered in Firebase:', firebaseUser);
      } catch (firebaseError) {
        console.log('Firebase registration failed, using local storage:', firebaseError);
      }

      // Always save to local storage
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      await AsyncStorage.setItem('users', JSON.stringify(updatedUsers));
      setUser(newUser);
      return newUser;

    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      // Try Firebase first
      try {
        const firebaseUser = await getUserByEmail(email);
        if (firebaseUser && firebaseUser.password === password) {
          setUser(firebaseUser);
          console.log('User logged in via Firebase');
          return firebaseUser;
        }
      } catch (firebaseError) {
        console.log('Firebase login failed, trying local storage:', firebaseError);
      }

      // Fallback to local storage
      const storedUsers = await AsyncStorage.getItem('users');
      const usersList = storedUsers ? JSON.parse(storedUsers) : [];
      
      const foundUser = usersList.find(u => u.email === email && u.password === password);
      if (foundUser) {
        setUser(foundUser);
        setUsers(usersList);
        return foundUser;
      }
      return null;

    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const addFriend = async (friendEmail) => {
    try {
      // Try Firebase first
      if (user && user.id) {
        try {
          const updatedFriends = [...user.friends, friendEmail];
          await updateUserFriends(user.id, updatedFriends);
          console.log('Friend added to Firebase');
        } catch (firebaseError) {
          console.log('Firebase friend add failed, using local storage:', firebaseError);
        }
      }

      // Always update local storage
      const updatedUsers = users.map(u => {
        if (u.id === user.id && !u.friends.includes(friendEmail)) {
          return { ...u, friends: [...u.friends, friendEmail] };
        }
        return u;
      });
      
      setUsers(updatedUsers);
      setUser(updatedUsers.find(u => u.id === user.id));
      await AsyncStorage.setItem('users', JSON.stringify(updatedUsers));

    } catch (error) {
      console.error('Error adding friend:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      register, 
      login, 
      logout, 
      addFriend, 
      users,
      loading
validateEmail,
validatePassword 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
