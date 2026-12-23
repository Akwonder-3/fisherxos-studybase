import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  name: string;
  email: string;
  institution: string;
  faculty: string;
  department: string;
  level: string;
  semester: string;
  avatarUrl?: string;
}

export interface StudyBaseState {
  theme: 'dark' | 'light';
  cellularSync: boolean;
  wifiSync: boolean;
  userProfile: UserProfile;
  aiQuotaUsed: number;
  aiQuotaMax: number;
  lastQuotaResetDate: string;
}

interface StudyBaseContextType extends StudyBaseState {
  setTheme: (theme: 'dark' | 'light') => void;
  setCellularSync: (sync: boolean) => void;
  setWifiSync: (sync: boolean) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  incrementAiQuota: () => boolean;
  exportBackupJson: () => void;
  importBackupJson: (jsonString: string) => boolean;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Kwame Mensah',
  email: 'kwame.mensah@st.ug.edu.gh',
  institution: 'University of Ghana (UG)',
  faculty: 'Health & Nursing',
  department: 'General Nursing',
  level: 'Level 300',
  semester: 'Semester 1',
};

const StudyBaseContext = createContext<StudyBaseContextType | undefined>(undefined);

export const StudyBaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('studybase_v1_theme') as 'dark' | 'light') || 'dark';
  });

  const [cellularSync, setCellularSyncState] = useState<boolean>(() => {
    return localStorage.getItem('studybase_v1_cellular') === 'true';
  });

  const [wifiSync, setWifiSyncState] = useState<boolean>(() => {
    return localStorage.getItem('studybase_v1_wifi') !== 'false';
  });

  const [userProfile, setUserProfileState] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('studybase_v1_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch { return DEFAULT_PROFILE; }
    }
    return DEFAULT_PROFILE;
  });

  const [aiQuotaUsed, setAiQuotaUsed] = useState<number>(() => {
    const saved = localStorage.getItem('studybase_v1_ai_quota_used');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [lastQuotaResetDate, setLastQuotaResetDate] = useState<string>(() => {
    return localStorage.getItem('studybase_v1_quota_reset_date') || new Date().toDateString();
  });

  const AI_QUOTA_LIMIT = 50;

  useEffect(() => {
    const checkMidnightReset = () => {
      const now = new Date();
      const currentGmtDate = now.toUTCString().slice(0, 16);
      const savedDate = localStorage.getItem('studybase_v1_gmt_date');

      if (savedDate !== currentGmtDate) {
        setAiQuotaUsed(0);
        localStorage.setItem('studybase_v1_ai_quota_used', '0');
        localStorage.setItem('studybase_v1_gmt_date', currentGmtDate);
        setLastQuotaResetDate(now.toDateString());
      }
    };

    checkMidnightReset();
    const interval = setInterval(checkMidnightReset, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('studybase_v1_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('studybase_v1_cellular', String(cellularSync));
  }, [cellularSync]);

  useEffect(() => {
    localStorage.setItem('studybase_v1_wifi', String(wifiSync));
  }, [wifiSync]);

  useEffect(() => {
    localStorage.setItem('studybase_v1_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  const setTheme = (newTheme: 'dark' | 'light') => setThemeState(newTheme);
  const setCellularSync = (val: boolean) => setCellularSyncState(val);
  const setWifiSync = (val: boolean) => setWifiSyncState(val);

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUserProfileState(prev => ({ ...prev, ...patch }));
  };

  const incrementAiQuota = (): boolean => {
    if (aiQuotaUsed >= AI_QUOTA_LIMIT) return false;
    const nextVal = aiQuotaUsed + 1;
    setAiQuotaUsed(nextVal);
    localStorage.setItem('studybase_v1_ai_quota_used', String(nextVal));
    return true;
  };

  const exportBackupJson = () => {
    const backupData = {
      theme,
      cellularSync,
      wifiSync,
      userProfile,
      aiQuotaUsed,
      lastQuotaResetDate,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `studybase_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importBackupJson = (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.userProfile) {
        setUserProfileState(data.userProfile);
        if (data.theme) setThemeState(data.theme);
        if (typeof data.cellularSync === 'boolean') setCellularSyncState(data.cellularSync);
        if (typeof data.wifiSync === 'boolean') setWifiSyncState(data.wifiSync);
        if (typeof data.aiQuotaUsed === 'number') {
          setAiQuotaUsed(data.aiQuotaUsed);
          localStorage.setItem('studybase_v1_ai_quota_used', String(data.aiQuotaUsed));
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Invalid JSON backup", err);
      return false;
    }
  };

  return (
    <StudyBaseContext.Provider
      value={{
        theme,
        cellularSync,
        wifiSync,
        userProfile,
        aiQuotaUsed,
        aiQuotaMax: AI_QUOTA_LIMIT,
        lastQuotaResetDate,
        setTheme,
        setCellularSync,
        setWifiSync,
        updateUserProfile,
        incrementAiQuota,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </StudyBaseContext.Provider>
  );
};

export const useStudyBase = () => {
  const context = useContext(StudyBaseContext);
  if (!context) {
    throw new Error('useStudyBase must be used within a StudyBaseProvider');
  }
  return context;
};
