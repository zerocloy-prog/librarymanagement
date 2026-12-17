import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Search, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Member = {
    id: number;
    name: string;
    email: string;
    member_id: string | null;
    borrow_limit: number;
    membership_status: string;
    joined_at: string | null;
    role: string;
};

type Props = {
    members: Member[];
    can: {
        create: boolean;
        edit: boolean;
        delete: boolean;
    };
};

const emptyForm = {
    name: '',
    email: '',
    borrow_limit: '3',
    role: 'member',
    membership_status: 'active',
};

export default function MembersPage({ members, can }: Props) {
    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState<Member | null>(null);
    const form = useForm(emptyForm);

    const visibleMembers = members.filter((member) => {
        const haystack = `${member.name} ${member.email} ${member.member_id} ${member.role}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = { onSuccess: () => { setEditing(null); form.reset(); form.clearErrors(); } };

        if (editing) {
            form.put(`/members/${editing.id}`, options);
            return;
        }

        form.post('/members', options);
    };

    const startEditing = (member: Member) => {
        setEditing(member);
        form.setData({
            name: member.name,
            email: member.email,
            borrow_limit: String(member.borrow_limit),
            role: member.role,
            membership_status: member.membership_status,
        });
    };

    return (
        <>
            <Head title="Members" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Membership</p>
                            <h1 className="text-3xl font-semibold tracking-tight">Member management</h1>
                            <p className="mt-2 text-sm text-slate-500">Manage library members, borrowing limits, and digital membership IDs.</p>
                        </div>
                        {can.create && (
                            <Button onClick={() => { setEditing(null); form.reset(); form.clearErrors(); }} className="w-fit bg-blue-600 text-white hover:bg-blue-700">
                                <UserPlus className="size-4" /> Add member
                            </Button>
                        )}
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        <MetricCard label="Total members" value={String(members.length)} detail="Registered library accounts" tone="blue" icon={Users} />
                        <MetricCard label="Avg. borrow limit" value={`${Math.round(members.reduce((sum, member) => sum + member.borrow_limit, 0) / Math.max(members.length, 1))}`} detail="Across active members" tone="violet" icon={ShieldCheck} />
                        <MetricCard label="Active" value={String(members.filter((member) => member.membership_status === 'active').length)} detail="Current membership status" tone="green" icon={Users} />
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="text-lg font-semibold">All members</h2>
                                    <p className="mt-1 text-sm text-slate-500">{visibleMembers.length} matching accounts</p>
                                </div>
                                <div className="relative w-full sm:w-64">
                                    <Search className="absolute top-2.5 left-3 size-4 text-slate-400" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search members..."
                                        className="h-10 w-full rounded-md border border-slate-200 bg-white pl-9 text-sm text-slate-700 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Member</th>
                                            <th className="px-6 py-3 font-medium">Membership</th>
                                            <th className="px-6 py-3 font-medium">Joined</th>
                                            {(can.edit || can.delete) && <th className="px-6 py-3 text-right font-medium">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {visibleMembers.length > 0 ? visibleMembers.map((member) => (
                                            <tr key={member.id}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">{member.name.charAt(0).toUpperCase()}</span>
                                                        <div>
                                                            <p className="font-medium text-slate-800">{member.name}</p>
                                                            <p className="text-xs text-slate-500">{member.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ${roleTone(member.role)}`}>{member.role}</span>
                                                        <p className="text-xs text-slate-500">Membership ID: {member.member_id ?? 'Not assigned'}</p>
                                                        <p className="text-xs text-slate-500">Borrowing limit: {member.borrow_limit} {member.borrow_limit === 1 ? 'book' : 'books'}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-slate-500">{member.joined_at ?? '—'}</td>
                                                {(can.edit || can.delete) && (
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-end gap-1">
                                                            {can.edit && (
                                                                <Button variant="ghost" size="icon" title={`Edit ${member.name}`} onClick={() => startEditing(member)}>
                                                                    <Pencil className="size-4 text-slate-600" />
                                                                </Button>
                                                            )}
                                                            {can.delete && (
                                                                <Button variant="ghost" size="icon" title={`Archive ${member.name}`} onClick={() => router.delete(`/members/${member.id}`)} className="text-amber-600">
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={can.edit || can.delete ? 4 : 3} className="px-6 py-12 text-center text-sm text-slate-500">
                                                    {query ? `No members match "${query}".` : 'No members registered yet. Register a member to get started.'}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {can.create && (
                            <aside className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                                <h2 className="text-lg font-semibold">{editing ? 'Update member' : 'Register member'}</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {editing
                                        ? 'Update the member profile and borrowing limit.'
                                        : 'A digital membership ID is generated automatically. The default borrowing limit is 3 books.'}
                                </p>
                                <form onSubmit={submit} className="mt-5 space-y-4">
                                    <div>
                                        <label htmlFor="member-name" className="mb-1 block text-sm font-medium text-slate-700">Name</label>
                                        <input id="member-name" required autoComplete="name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm" />
                                        {form.errors.name && <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="member-email" className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                                        <input id="member-email" type="email" required autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm" />
                                        {form.errors.email && <p className="mt-1 text-xs text-red-600">{form.errors.email}</p>}
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="member-borrow-limit" className="mb-1 block text-sm font-medium text-slate-700">Borrow limit</label>
                                            <input id="member-borrow-limit" type="number" min="1" max="12" required value={form.data.borrow_limit} onChange={(event) => form.setData('borrow_limit', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm" />
                                            {form.errors.borrow_limit && <p className="mt-1 text-xs text-red-600">{form.errors.borrow_limit}</p>}
                                            <p className="mt-1 text-xs text-slate-500">How many books this member may have checked out at once (1–12).</p>
                                        </div>
                                        <div>
                                            <label htmlFor="member-role" className="mb-1 block text-sm font-medium text-slate-700">Role</label>
                                            <select id="member-role" value={form.data.role} onChange={(event) => form.setData('role', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                                <option value="member">Member</option>
                                                <option value="student">Student</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label htmlFor="member-status" className="mb-1 block text-sm font-medium text-slate-700">Membership status</label>
                                        <select id="member-status" value={form.data.membership_status} onChange={(event) => form.setData('membership_status', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                            <option value="active">Active</option>
                                            <option value="suspended">Suspended</option>
                                            <option value="expired">Expired</option>
                                        </select>
                                        {form.errors.membership_status && <p className="mt-1 text-xs text-red-600">{form.errors.membership_status}</p>}
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <Button type="submit" disabled={form.processing} className="bg-blue-600 text-white hover:bg-blue-700">
                                            {form.processing ? 'Saving...' : editing ? 'Save changes' : 'Register member'}
                                        </Button>
                                        {editing && (
                                            <Button type="button" variant="outline" onClick={() => { setEditing(null); form.reset(); form.clearErrors(); }}>
                                                Cancel
                                            </Button>
                                        )}
                                    </div>
                                </form>
                            </aside>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function MetricCard({ label, value, detail, tone, icon: Icon }: { label: string; value: string; detail: string; tone: string; icon: typeof Users }) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        violet: 'bg-violet-100 text-violet-600 ring-violet-200',
        green: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="mt-3 text-4xl font-semibold tracking-tight">{value}</p>
                </div>
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${tones[tone]}`}>
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function roleTone(role: string) {
    if (role === 'admin') return 'bg-violet-50 text-violet-700 ring-violet-200';
    if (role === 'student') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    return 'bg-blue-50 text-blue-700 ring-blue-200';
}

MembersPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Members', href: '/members' },
    ],
};
