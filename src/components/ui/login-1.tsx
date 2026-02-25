"use client";

import * as React from "react";
import { useState } from "react";
import Image from "next/image";
import { Lock, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import type { UserId } from "@/types";

interface AppInputProps {
  label?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id?: string;
  autoComplete?: string;
  "aria-label"?: string;
}

const AppInput = React.forwardRef<HTMLInputElement, AppInputProps & React.InputHTMLAttributes<HTMLInputElement>>(
  (props, ref) => {
    const { label, placeholder, icon, type = "text", ...rest } = props;
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    const handleMouseMove = (e: React.MouseEvent) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    return (
      <div className="w-full min-w-[200px] relative">
        {label && (
          <label className="block mb-2 text-sm text-[var(--color-text-primary)]" htmlFor={rest.id}>
            {label}
          </label>
        )}
        <div className="relative w-full">
          <input
            ref={ref}
            type={type}
            className="peer relative z-10 border-2 border-[var(--color-border)] h-13 w-full rounded-md bg-[var(--color-surface)] px-4 py-3 text-[var(--color-text-primary)] font-thin outline-none drop-shadow-sm transition-all duration-200 ease-in-out focus:bg-[var(--color-bg)] placeholder:font-medium placeholder-[var(--color-text-secondary)]"
            placeholder={placeholder}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            {...rest}
          />
          {isHovering && (
            <>
              <div
                className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-md overflow-hidden"
                style={{
                  background: `radial-gradient(30px circle at ${mousePosition.x}px 0px, var(--color-text-primary) 0%, transparent 70%)`,
                }}
              />
              <div
                className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-md overflow-hidden"
                style={{
                  background: `radial-gradient(30px circle at ${mousePosition.x}px 2px, var(--color-text-primary) 0%, transparent 70%)`,
                }}
              />
            </>
          )}
          {icon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-[var(--color-text-secondary)]">
              {icon}
            </div>
          )}
        </div>
      </div>
    );
  }
);

AppInput.displayName = "AppInput";

const LOGIN_IMAGE =
  "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80";

export default function LoginPage() {
  const router = useRouter();
  const { login, setMasterPassword, isReady } = useAuth();
  const [userId, setUserId] = useState<UserId>("A");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const leftSection = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - leftSection.left,
      y: e.clientY - leftSection.top,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!password.trim()) {
      setError("Mot de passe requis.");
      return;
    }
    setMasterPassword(password);
    const ok = login(userId, password);
    if (ok) {
      router.push("/dashboard");
    } else {
      setError("Identifiant ou mot de passe incorrect.");
    }
  };

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-text-primary)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[var(--color-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row justify-between min-h-[560px] lg:min-h-[600px] rounded-2xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-surface)] shadow-xl">
        <div
          className="w-full lg:w-1/2 px-6 lg:px-12 flex flex-col justify-center relative overflow-hidden min-h-[400px] lg:min-h-full"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <div
            className={`absolute pointer-events-none w-[500px] h-[500px] bg-gradient-to-r from-purple-300/30 via-blue-300/30 to-pink-300/30 rounded-full blur-3xl transition-opacity duration-200 ${
              isHovering ? "opacity-100" : "opacity-0"
            }`}
            style={{
              transform: `translate(${mousePosition.x - 250}px, ${mousePosition.y - 250}px)`,
              transition: "transform 0.1s ease-out",
            }}
          />
          <div className="form-container sign-in-container relative z-10 py-10 md:py-12">
            <form className="text-center grid gap-4 h-full" onSubmit={handleSubmit}>
              <div className="grid gap-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-serif font-extrabold text-[var(--color-heading)]">
                  L&apos;Écrin
                </h1>
                <p className="text-sm text-[var(--color-text-secondary)]">Espace privé à deux</p>
              </div>

              <div className="grid gap-4 items-center text-left">
                <label className="block text-sm font-medium text-[var(--color-text-primary)]">
                  Qui se connecte ?
                </label>
                <div className="flex gap-3">
                  {(["A", "B"] as const).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setUserId(id)}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 py-2.5 transition ${
                        userId === id
                          ? "border-[var(--color-text-primary)] bg-[var(--color-muted-surface)] text-[var(--color-heading)]"
                          : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-secondary)]"
                      }`}
                    >
                      <User className="h-4 w-4" />
                      {id === "A" ? "Elle" : "Lui"}
                    </button>
                  ))}
                </div>

                <AppInput
                  label="Mot de passe"
                  placeholder="••••••••"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  id="password"
                  autoComplete="current-password"
                  aria-label="Mot de passe"
                  icon={<Lock className="h-5 w-5" />}
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 text-left" role="alert">
                  {error}
                </p>
              )}

              <div className="flex gap-4 justify-center items-center pt-2">
                <button
                  type="submit"
                  className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-border)] px-6 py-2.5 text-sm font-medium text-white transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg hover:shadow-[var(--color-text-primary)]/20 cursor-pointer"
                >
                  <span className="relative z-10">Entrer</span>
                  <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                    <div className="relative h-full w-8 bg-white/20" />
                  </div>
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="hidden lg:block lg:w-1/2 relative h-[280px] lg:h-auto lg:min-h-[600px] overflow-hidden">
          <Image
            src={LOGIN_IMAGE}
            width={800}
            height={1000}
            priority
            alt="Espace privé à deux"
            className="w-full h-full object-cover transition-transform duration-300 opacity-40"
          />
        </div>
      </div>
    </div>
  );
}
