import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface User {
  id: string;
  phone: string;
  name: string;
  createdAt: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  loginWithPhone: (phone: string, name: string) => Promise<void>;
  loginAsAdmin: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "@auth_user";
const ADMIN_PASSWORD = "admin2024";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setUser(JSON.parse(stored));
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const loginWithPhone = useCallback(async (phone: string, name: string) => {
    const newUser: User = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      phone,
      name,
      createdAt: new Date().toISOString(),
      isAdmin: false,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
  }, []);

  const loginAsAdmin = useCallback(async (password: string): Promise<boolean> => {
    if (password !== ADMIN_PASSWORD) return false;
    const adminUser: User = {
      id: "admin",
      phone: "+7 (000) 000-00-00",
      name: "Администратор",
      createdAt: new Date().toISOString(),
      isAdmin: true,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
    setUser(adminUser);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateName = useCallback(async (name: string) => {
    if (!user) return;
    const updated = { ...user, name };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, loginWithPhone, loginAsAdmin, logout, updateName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
