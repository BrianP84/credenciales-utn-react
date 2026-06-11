import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentStudent, setCurrentStudent] = useState(null);
  const [currentProfesor, setCurrentProfesor] = useState(null);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  const logoutAll = () => {
    setCurrentStudent(null);
    setCurrentProfesor(null);
    setCurrentAdmin(null);
  };

  return (
    <AuthContext.Provider value={{
      currentStudent, setCurrentStudent,
      currentProfesor, setCurrentProfesor,
      currentAdmin, setCurrentAdmin,
      logoutAll
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}