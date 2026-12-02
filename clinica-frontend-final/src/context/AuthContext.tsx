import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode
} from "react";

interface User {
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: AuthProviderProps) => {

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem("email");

    if (savedEmail) {
      setUser({
        email: savedEmail,
      });
    }
  }, []);

  const login = (email: string): void => {
    localStorage.setItem("email", email);

    setUser({ email });
  };

  const logout = (): void => {
    localStorage.removeItem("email");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth deve ser usado dentro de AuthProvider"
    );
  }

  return context;
};