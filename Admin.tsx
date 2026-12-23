import { useState } from "react";
import { useAuth, SignIn } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Upload, Plus, FolderOpen, MessageSquare, Users } from "lucide-react";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import type { Category, Inquiry } from "@/lib/site";
import { Footer, Navbar } from "@/components/site/SiteChrome";

interface UserRow {
  user_id: string;
  email: string;
  role: string;
}

export default function AdminPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"folders" | "enquiries" | "admins">("folders");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const { data: me, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: async () => apiGet<{ user_id: string; email: string; role: string }>("/me", await getToken()),
    enabled: !!isSignedIn,
  });

  const isAdmin = me?.role === "admin";

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories"),
    enabled: isAdmin,
  });

  const { data: inquiries = [] } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => apiGet<Inquiry[]>("/inquiries", await getToken()),
    enabled: isAdmin && tab === "enquiries",
  });

  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => apiGet<{ roles: string[]; users: UserRow[] }>("/users", await getToken()),
    enabled: isAdmin && tab === "admins",
  });

  const createFolder = useMutation({
    mutationFn: async () => apiPost("/admin/categories", { name: newName, description: newDesc }, await getToken()),
    onSuccess: () => {
      setNewName("");
      setNewDesc("");
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Folder created");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteFolder = useMutation({
    mutationFn: async (id: string) => apiDelete(`/admin/categories/${id}`, await getToken()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Folder deleted");
    },
  });

  const uploadPhoto = async (catId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      await apiPost(`/admin/categories/${catId}/photos`, fd, await getToken());
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Photo uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const changeRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) =>
      apiPatch(`/users/${userId}/role`, { role }, await getToken()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Role updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isLoaded) return <div className="p-10 text-center">Loading...</div>;

  if (!isSignedIn) {
    return (
      <div data-testid="admin-signin-page" className="flex min-h-screen flex-col items-center justify-center bg-stone-50 p-4">
        <h1 className="mb-6 font-serif text-2xl font-bold text-stone-900">Admin Sign In</h1>
        <SignIn routing="hash" />
      </div>
    );
  }

  if (meError || (me && !isAdmin)) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Navbar />
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <h1 className="font-serif text-2xl font-bold text-stone-900">Admin access required</h1>
          <p className="mt-2 text-sm text-stone-600">Signed in as {me?.email || "member"}.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Admin Panel</h1>
        <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
          <button onClick={() => setTab("folders")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === "folders" ? "bg-amber-600 text-white" : "bg-white text-stone-700 border border-stone-200"}`}>
            <FolderOpen className="h-4 w-4" /> Decoration Folders
          </button>
          <button onClick={() => setTab("enquiries")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === "enquiries" ? "bg-amber-600 text-white" : "bg-white text-stone-700 border border-stone-200"}`}>
            <MessageSquare className="h-4 w-4" /> Enquiries
          </button>
          <button onClick={() => setTab("admins")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === "admins" ? "bg-amber-600 text-white" : "bg-white text-stone-700 border border-stone-200"}`}>
            <Users className="h-4 w-4" /> Admins
          </button>
        </div>

        {tab === "folders" && (
          <div className="mt-6 space-y-6">
            <form onSubmit={(e) => { e.preventDefault(); createFolder.mutate(); }} className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-3">
              <input required placeholder="New folder name" value={newName} onChange={(e) => setNewName(e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-sm" />
              <input placeholder="Short description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
                <Plus className="h-4 w-4" /> Create Folder
              </button>
            </form>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <div key={cat.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-stone-900">{cat.name}</h3>
                      <p className="text-xs text-stone-500">{cat.photo_count} photos</p>
                    </div>
                    <button onClick={() => deleteFolder.mutate(cat.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" title="Delete folder">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400 bg-amber-50/50 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50">
                    <Upload className="h-3.5 w-3.5" /> Upload Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadPhoto(cat.id, file); }} />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "enquiries" && (
          <div className="mt-6 space-y-4">
            {inquiries.map((inq) => (
              <div key={inq.id} className="rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-stone-900">{inq.customer_name} — {inq.event_type}</h3>
                    <p className="text-sm text-stone-600">{inq.city} · {inq.event_date} · {inq.guest_count} guests</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={`tel:${inq.phone}`} className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold">Call {inq.phone}</a>
                    <a href={`https://wa.me/${inq.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">WhatsApp</a>
                  </div>
                </div>
                {inq.note && <p className="mt-2 text-sm text-stone-500">{inq.note}</p>}
              </div>
            ))}
          </div>
        )}

        {tab === "admins" && (
          <div className="mt-6 space-y-3">
            {usersData?.users.map((u) => (
              <div key={u.user_id} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3">
                <span className="text-sm text-stone-800">{u.email || u.user_id}</span>
                <select value={u.role} onChange={(e) => changeRole.mutate({ userId: u.user_id, role: e.target.value })} className="rounded-lg border border-stone-300 px-2 py-1 text-xs">
                  {usersData.roles.map((r) => (<option key={r} value={r}>{r}</option>))}
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
