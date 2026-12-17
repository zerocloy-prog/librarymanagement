import { FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';

type Permission = { id: number; name: string; guard_name: string; roles_count: number; users_count: number };
type Props = { permissions: Permission[] };

export default function PermissionsIndex({ permissions }: Props) {
    const form = useForm({ name: '' });
    const submit = (event: FormEvent) => { event.preventDefault(); form.post('/permissions', { onSuccess: () => form.reset() }); };
    return <><Head title="Permissions" /><div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10"><div className="mx-auto max-w-7xl"><div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Access control</p><h1 className="text-3xl font-semibold tracking-tight">Permissions</h1><p className="mt-2 text-sm text-slate-500">Create the individual capabilities that roles can receive.</p></div><div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm"><div className="border-b border-slate-100 p-6"><h2 className="text-lg font-semibold">Permission library</h2><p className="mt-1 text-sm text-slate-500">{permissions.length} capabilities configured</p></div><div className="divide-y divide-slate-100">{permissions.map((permission) => <div key={permission.id} className="flex items-center justify-between gap-4 p-5"><div className="flex items-center gap-4"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><KeyRound className="size-5" /></span><div><p className="font-medium">{permission.name}</p><p className="mt-1 text-xs text-slate-500">{permission.roles_count} roles · {permission.users_count} direct users</p></div></div><Button variant="ghost" size="icon" title={`Delete ${permission.name}`} onClick={() => window.confirm(`Delete ${permission.name}?`) && router.delete(`/permissions/${permission.id}`)}><Trash2 /></Button></div>)}</div></section><section className="h-fit rounded-2xl bg-[#0b2d68] p-6 text-white shadow-sm"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">New capability</p><h2 className="mt-2 text-xl font-semibold">Add permission</h2></div><form onSubmit={submit} className="space-y-5"><label className="block text-sm"><span className="mb-2 block text-blue-100">Permission name</span><Input value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} placeholder="e.g. approve announcements" className="border-white/20 bg-white/10 text-white placeholder:text-blue-200/60" />{form.errors.name && <span className="mt-1 block text-xs text-red-200">{form.errors.name}</span>}</label><Button type="submit" disabled={form.processing} className="w-full bg-amber-400 text-[#092657] hover:bg-amber-300"><Plus /> Create permission</Button></form></section></div></div></div></>;
}

PermissionsIndex.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Permissions', href: '/permissions' }] };
