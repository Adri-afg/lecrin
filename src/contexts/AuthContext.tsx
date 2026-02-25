"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  initEncryptionKey,
  clearEncryptionKey,
  getRoomId,
  verifyPassword,
  verifyPasswordLegacy,
  hashPassword,
  generatePasswordSalt,
} from "@/lib/crypto";
import { getUsers, setUsers } from "@/lib/store";
import type { UserId, User } from "@/types";

interface AuthState {
  currentUser: User | null;
  currentUserId: UserId | null;
  roomId: string | null;
  isReady: boolean;
  login: (userId: UserId, password: string) => boolean;
  logout: () => void;
  setMasterPassword: (password: string) => void;
}

const AuthContext = createContext<AuthState | null>(null);

const DEFAULT_USERS: Omit<User, "passwordSalt" | "passwordHash">[] = [
  { id: "A", name: "Elle", role: "sadique" },
  { id: "B", name: "Lui", role: "switch" },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserId, setCurrentUserId] = useState<UserId | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let users = getUsers();
    if (users.length === 0) {
      const saltA = generatePasswordSalt();
      const saltB = generatePasswordSalt();
      users = [
        { ...DEFAULT_USERS[0], passwordSalt: saltA, passwordHash: hashPassword("elle", saltA) },
        { ...DEFAULT_USERS[1], passwordSalt: saltB, passwordHash: hashPassword("lui", saltB) },
      ];
      setUsers(users);
    }
    setIsReady(true);
  }, []);

  const setMasterPassword = useCallback((password: string) => {
    initEncryptionKey(password);
  }, []);

  const login = useCallback((userId: UserId, password: string): boolean => {
    const users = getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return false;

    const valid = user.passwordSalt
      ? verifyPassword(password, user.passwordSalt, user.passwordHash)
      : verifyPasswordLegacy(password, user.passwordHash);

    if (!valid) return false;

    initEncryptionKey(password);
    setRoomId(getRoomId(password));
    setCurrentUser(user);
    setCurrentUserId(userId);

    // Migration : ancien compte sans sel → enregistrer nouveau hash avec sel
    if (!user.passwordSalt) {
      const newSalt = generatePasswordSalt();
      const newHash = hashPassword(password, newSalt);
      const updated = users.map((u) =>
        u.id === userId ? { ...u, passwordSalt: newSalt, passwordHash: newHash } : u
      );
      setUsers(updated);
    }

    return true;
  }, []);

  const logout = useCallback(() => {
    clearEncryptionKey();
    setRoomId(null);
    setCurrentUser(null);
    setCurrentUserId(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentUserId,
        roomId,
        isReady,
        login,
        logout,
        setMasterPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
