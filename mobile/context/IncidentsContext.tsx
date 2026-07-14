import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type IncidentCategory =
  | "road"
  | "utilities"
  | "tree"
  | "fire"
  | "crime"
  | "flood"
  | "animals"
  | "garbage"
  | "other";

export type IncidentStatus =
  | "accepted"
  | "in_progress"
  | "resolved"
  | "cancelled";

export interface Incident {
  id: string;
  userId: string;
  userPhone: string;
  userName: string;
  category: IncidentCategory;
  title: string;
  description: string;
  district: string;
  address: string;
  location: { latitude: number; longitude: number } | null;
  photos: string[];
  status: IncidentStatus;
  createdAt: string;
  updatedAt: string;
}

interface IncidentsContextType {
  incidents: Incident[];
  addIncident: (
    data: Omit<Incident, "id" | "status" | "createdAt" | "updatedAt">
  ) => Promise<Incident>;
  updateStatus: (id: string, status: IncidentStatus) => Promise<void>;
  getById: (id: string) => Incident | undefined;
  refreshIncidents: () => Promise<void>;
}

const IncidentsContext = createContext<IncidentsContextType | undefined>(undefined);
const STORAGE_KEY = "@incidents_v1";

const DEMO_INCIDENTS: Incident[] = [
  {
    id: "demo1",
    userId: "demo",
    userPhone: "+7 (912) 345-67-89",
    userName: "Иван Петров",
    category: "road",
    title: "Яма на дороге",
    description: "Большая яма на перекрёстке ул. Ленина и ул. Мира, глубиной около 20 см. Опасно для автомобилей.",
    district: "Артёмовский",
    address: "ул. Ленина, 45",
    location: { latitude: 57.342, longitude: 61.876 },
    photos: [],
    status: "in_progress",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "demo2",
    userId: "demo",
    userPhone: "+7 (922) 111-22-33",
    userName: "Мария Сидорова",
    category: "garbage",
    title: "Несанкционированная свалка",
    description: "В районе старого завода накопилась большая несанкционированная свалка. Прошу принять меры.",
    district: "Артёмовский",
    address: "ул. Заводская, 12",
    location: { latitude: 57.339, longitude: 61.882 },
    photos: [],
    status: "accepted",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "demo3",
    userId: "demo",
    userPhone: "+7 (912) 999-88-77",
    userName: "Алексей Кузнецов",
    category: "tree",
    title: "Упавшее дерево",
    description: "После вчерашнего ветра упало дерево на тротуаре, мешает проходу.",
    district: "Артёмовский",
    address: "пр. Победы, 23",
    location: { latitude: 57.345, longitude: 61.869 },
    photos: [],
    status: "resolved",
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

export function IncidentsProvider({ children }: { children: React.ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const load = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setIncidents(JSON.parse(stored));
      } else {
        setIncidents(DEMO_INCIDENTS);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_INCIDENTS));
      }
    } catch {
      setIncidents(DEMO_INCIDENTS);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(async (data: Incident[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setIncidents(data);
  }, []);

  const addIncident = useCallback(
    async (data: Omit<Incident, "id" | "status" | "createdAt" | "updatedAt">): Promise<Incident> => {
      const newIncident: Incident = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        status: "accepted",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [newIncident, ...incidents];
      await save(updated);
      return newIncident;
    },
    [incidents, save]
  );

  const updateStatus = useCallback(
    async (id: string, status: IncidentStatus) => {
      const updated = incidents.map((inc) =>
        inc.id === id ? { ...inc, status, updatedAt: new Date().toISOString() } : inc
      );
      await save(updated);
    },
    [incidents, save]
  );

  const getById = useCallback(
    (id: string) => incidents.find((inc) => inc.id === id),
    [incidents]
  );

  const refreshIncidents = useCallback(async () => {
    await load();
  }, [load]);

  return (
    <IncidentsContext.Provider value={{ incidents, addIncident, updateStatus, getById, refreshIncidents }}>
      {children}
    </IncidentsContext.Provider>
  );
}

export function useIncidents() {
  const ctx = useContext(IncidentsContext);
  if (!ctx) throw new Error("useIncidents must be used within IncidentsProvider");
  return ctx;
}
