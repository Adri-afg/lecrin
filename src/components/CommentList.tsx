"use client";

import type { CommentEntry } from "@/types";
import { formatDate } from "@/lib/utils";

interface CommentListProps {
  comments: CommentEntry[];
  authorNames: Record<string, string>;
}

export function CommentList({ comments, authorNames }: CommentListProps) {
  if (comments.length === 0) return null;

  return (
    <ul className="mt-3 space-y-2 border-t border-ecrin-purple-800/50 pt-3">
      {comments.map((c) => (
        <li
          key={c.id}
          className="rounded-lg bg-ecrin-purple-900/40 px-3 py-2 text-sm"
        >
          <span className="font-medium text-ecrin-gold-400">
            {authorNames[c.authorId] ?? c.authorId}
          </span>
          <span className="text-ecrin-purple-500"> · </span>
          <span className="text-ecrin-purple-400">{formatDate(c.createdAt)}</span>
          <p className="mt-1 text-ecrin-purple-300">{c.content}</p>
        </li>
      ))}
    </ul>
  );
}
