"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <h1 className="font-serif text-2xl font-bold text-ecrin-gold-400">Page introuvable</h1>
      <p className="mt-2 text-ecrin-purple-500">Cette page n’existe pas ou a été déplacée.</p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-ecrin-gold-500 px-6 py-3 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
