// app/profile/page.tsx
"use client";

import { getSupabaseClient } from "@/lib/supabaseClient";
import { useSupabaseUser } from "@/lib/useSupabaseClient";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, loading } = useSupabaseUser();
  const router = useRouter();
  const supabase = getSupabaseClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth/signin");
  };

  if (loading) return <div className="p-6">Loading…</div>;

  if (!user) {
    return (
      <div className="p-6">
        <p>You are not signed in.</p>
        <button onClick={() => router.push("/auth/signin")} className="mt-3 px-3 py-1.5 rounded border">
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Profile</h1>
      <div className="space-y-2 text-sm">
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>ID:</strong> <code className="text-xs">{user.id}</code></p>
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={handleSignOut} className="px-4 py-2 bg-red-600 text-white rounded">Sign out</button>
      </div>
    </div>
  );
}