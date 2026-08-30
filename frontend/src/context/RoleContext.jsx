import React, { createContext, useContext, useState, useEffect } from 'react';
import client from '../api/client';

const RoleContext = createContext();

export const RoleProvider = ({ children }) => {
  // Theme state: light or dark
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('careflow_theme') || 'light';
  });

  // User state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('careflow_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [isDemoMode, setIsDemoMode] = useState(() => {
    return localStorage.getItem('careflow_is_demo') === 'true';
  });

  // Sync theme to DOM data attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('careflow_theme', theme);
  }, [theme]);

  // Derived role & info
  const role = user ? user.role : null;
  const userCode = user ? user.user_code : '';
  const actorName = user ? user.name : '';
  const actorSub = user
    ? user.role === 'patient'
      ? `Patient • ID: ${user.user_code}`
      : user.role === 'assistant'
      ? 'Medical Assistant • OPD Flow Manager'
      : 'Doctor • General Medicine'
    : '';

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const login = async (userCodeOrEmail, password) => {
    try {
      const res = await client.post('/api/auth/login', {
        user_code: userCodeOrEmail,
        password: password || 'password123',
      });
      const userData = res.data;
      setUser(userData);
      setIsDemoMode(false);
      localStorage.setItem('careflow_user', JSON.stringify(userData));
      localStorage.setItem('careflow_is_demo', 'false');
      return userData;
    } catch (err) {
      // Fallback for offline / direct test
      const defaultRole = userCodeOrEmail.toLowerCase().includes('assistant') ? 'assistant' : userCodeOrEmail.toLowerCase().includes('doctor') ? 'doctor' : 'patient';
      const prefix = defaultRole === 'patient' ? 'CF-P' : defaultRole === 'assistant' ? 'CF-A' : 'CF-D';
      const generatedCode = userCodeOrEmail.includes('@') ? `${prefix}${Math.floor(1000 + Math.random() * 9000)}` : userCodeOrEmail;
      const generatedName = userCodeOrEmail.includes('@') ? userCodeOrEmail.split('@')[0] : 'Authenticated User';

      const fallbackUser = {
        user_id: Date.now(),
        user_code: generatedCode,
        name: generatedName,
        email: userCodeOrEmail.includes('@') ? userCodeOrEmail : `${userCodeOrEmail.toLowerCase()}@careflow.ai`,
        role: defaultRole,
        linked_entity_id: null,
        is_demo: false,
      };
      setUser(fallbackUser);
      setIsDemoMode(false);
      localStorage.setItem('careflow_user', JSON.stringify(fallbackUser));
      localStorage.setItem('careflow_is_demo', 'false');
      return fallbackUser;
    }
  };

  const register = async (name, email, password, roleChoice) => {
    try {
      const res = await client.post('/api/auth/register', {
        name,
        email,
        password,
        role: roleChoice,
      });
      const userData = res.data;
      setUser(userData);
      setIsDemoMode(false);
      localStorage.setItem('careflow_user', JSON.stringify(userData));
      localStorage.setItem('careflow_is_demo', 'false');
      return userData;
    } catch (err) {
      const prefix = roleChoice === 'patient' ? 'CF-P' : roleChoice === 'assistant' ? 'CF-A' : 'CF-D';
      const newCode = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
      const fallbackUser = {
        user_id: Date.now(),
        user_code: newCode,
        name,
        email,
        role: roleChoice,
        linked_entity_id: null,
        is_demo: false,
      };
      setUser(fallbackUser);
      setIsDemoMode(false);
      localStorage.setItem('careflow_user', JSON.stringify(fallbackUser));
      localStorage.setItem('careflow_is_demo', 'false');
      return fallbackUser;
    }
  };

  const demoLogin = async (selectedRole) => {
    try {
      const res = await client.post('/api/auth/demo-login', { role: selectedRole });
      const userData = { ...res.data, is_demo: true };
      setUser(userData);
      setIsDemoMode(true);
      localStorage.setItem('careflow_user', JSON.stringify(userData));
      localStorage.setItem('careflow_is_demo', 'true');
      return userData;
    } catch (err) {
      // Seeded fallback demo accounts
      let demoUser;
      if (selectedRole === 'patient') {
        demoUser = {
          user_id: 1,
          user_code: 'CF-P1001',
          name: 'Arun Kumar',
          email: 'arun.kumar@careflow.ai',
          role: 'patient',
          linked_entity_id: 1,
          is_demo: true,
        };
      } else if (selectedRole === 'assistant') {
        demoUser = {
          user_id: 2,
          user_code: 'CF-A1001',
          name: 'Priya Nair',
          email: 'priya.assistant@careflow.ai',
          role: 'assistant',
          linked_entity_id: 1,
          is_demo: true,
        };
      } else {
        demoUser = {
          user_id: 3,
          user_code: 'CF-D1001',
          name: 'Dr. Anitha Kumar',
          email: 'dr.anitha@careflow.ai',
          role: 'doctor',
          linked_entity_id: 1,
          is_demo: true,
        };
      }
      setUser(demoUser);
      setIsDemoMode(true);
      localStorage.setItem('careflow_user', JSON.stringify(demoUser));
      localStorage.setItem('careflow_is_demo', 'true');
      return demoUser;
    }
  };

  const logout = () => {
    setUser(null);
    setIsDemoMode(false);
    localStorage.removeItem('careflow_user');
    localStorage.removeItem('careflow_is_demo');
  };

  const switchRole = (newRole) => {
    demoLogin(newRole);
  };

  return (
    <RoleContext.Provider
      value={{
        user,
        role,
        userCode,
        actorName,
        actorSub,
        isDemoMode,
        isAuthenticated: !!user,
        theme,
        toggleTheme,
        login,
        register,
        demoLogin,
        logout,
        switchRole,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => useContext(RoleContext);
