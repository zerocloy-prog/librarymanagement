import { FormEvent, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';

type User = {
    id: number;
    name: string;
    email: string;
    roles: string[];
    member_id: string | null;
    borrow_limit: number | null;
    created_at: string | null;
    can_edit: boolean;
};
type DeletedUser = {
    id: number;
    name: string;
    email: string;
    deleted_at: string | null;
};
type Props = {
    users: {
        data: User[];
        current_page: number;
        last_page: number;
        total: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    deletedUsers: DeletedUser[];
    roles: string[];
    can: {
        create: boolean;
        edit: boolean;
        delete: boolean;
        self_edit: boolean;
    };
};
const emptyForm = { name: '', email: '', password: '', roles: [] as string[], borrow_limit: '3' };

const isLibraryMember = (roles: string[]) => roles.some((role) => ['member', 'student'].includes(role));

export default function UsersIndex({ users, deletedUsers, roles, can }: Props) {
    const [editing, setEditing] = useState<User | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [query, setQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const form = useForm(emptyForm);
    const visibleUsers = users.data.filter((user) => {
        const matchesQuery = `${user.name} ${user.email}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesRole =
            roleFilter === 'all' || user.roles.includes(roleFilter);

        return matchesQuery && matchesRole;
    });
    const startEditing = (user?: User) => {
        setEditing(user ?? null);
        setShowForm(true);
        form.setData(
            user
                ? {
                      name: user.name,
                      email: user.email,
                      password: '',
                      roles: user.roles,
                      borrow_limit: String(user.borrow_limit ?? 3),
                  }
                : emptyForm,
        );
    };
    const cancelEditing = () => {
        setEditing(null);
        setShowForm(false);
        form.reset();
        form.clearErrors();
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { onSuccess: cancelEditing };
        editing
            ? form.put(`/users/${editing.id}`, options)
            : form.post('/users', options);
    };

    return (
        <>
            <Head title="User Management" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
                                Accounts & access
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                User Management
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Manage accounts and roles. Member and student accounts share their membership details with the Members page.
                            </p>
                        </div>
                        {can.create && (
                            <Button
                                onClick={() => startEditing()}
                                className="w-fit bg-blue-600 text-white hover:bg-blue-700"
                            >
                                <Plus /> Add member
                            </Button>
                        )}
                    </div>
                    <div className="mb-5 grid gap-4 sm:grid-cols-3">
                        <Summary
                            label="Total members"
                            value={users.total}
                            tone="blue"
                        />
                        <Summary
                            label="Active accounts"
                            value={users.total}
                            tone="green"
                        />
                        <Summary
                            label="Available roles"
                            value={roles.length}
                            tone="violet"
                        />
                    </div>
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="text-lg font-semibold">
                                        All users
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {visibleUsers.length} matching accounts
                                    </p>
                                </div>
                                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                                    <div className="relative w-full sm:w-64">
                                        <Search className="absolute top-2.5 left-3 size-4 text-slate-400" />
                                        <Input
                                            value={query}
                                            onChange={(event) =>
                                                setQuery(event.target.value)
                                            }
                                            placeholder="Search users..."
                                            className="pl-9"
                                        />
                                    </div>
                                    <select
                                        value={roleFilter}
                                        onChange={(event) =>
                                            setRoleFilter(event.target.value)
                                        }
                                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                    >
                                        <option value="all">All roles</option>
                                        {roles.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">
                                                User
                                            </th>
                                            <th className="px-6 py-3 font-medium">
                                                Roles
                                            </th>
                                            <th className="px-6 py-3 font-medium">
                                                Joined
                                            </th>
                                            {(can.edit ||
                                                can.delete ||
                                                can.self_edit) && (
                                                <th className="px-6 py-3 text-right font-medium">
                                                    Actions
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {visibleUsers.map((user) => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                                                            {user.name
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </span>
                                                        <div>
                                                            <p className="font-medium">
                                                                {user.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {user.roles.map(
                                                            (role) => (
                                                                <span
                                                                    key={role}
                                                                    className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-600"
                                                                >
                                                                    {role}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                    {isLibraryMember(user.roles) && (
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            Membership ID: {user.member_id ?? 'Not assigned'} · Borrowing limit: {user.borrow_limit ?? 3} books
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-slate-500">
                                                    {user.created_at ?? '-'}
                                                </td>
                                                {(can.edit ||
                                                    can.delete ||
                                                    can.self_edit) && (
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-end gap-1">
                                                            {user.can_edit && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title={`Edit ${user.name}`}
                                                                    onClick={() =>
                                                                        startEditing(
                                                                            user,
                                                                        )
                                                                    }
                                                                >
                                                                    <Pencil />
                                                                </Button>
                                                            )}
                                                            {can.delete && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title={`Delete ${user.name}`}
                                                                    onClick={() =>
                                                                        window.confirm(
                                                                            `Delete ${user.name}?`,
                                                                        ) &&
                                                                        router.delete(
                                                                            `/users/${user.id}`,
                                                                        )
                                                                    }
                                                                    className="text-red-500"
                                                                >
                                                                    <Trash2 />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-100 p-4 text-sm text-slate-500">
                                <span>
                                    Page {users.current_page} of{' '}
                                    {users.last_page}
                                </span>
                                <div className="flex gap-2">
                                    {users.prev_page_url && (
                                        <Link href={users.prev_page_url}>
                                            <Button variant="outline">
                                                Previous
                                            </Button>
                                        </Link>
                                    )}
                                    {users.next_page_url && (
                                        <Link href={users.next_page_url}>
                                            <Button variant="outline">
                                                Next
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </section>
                        {can.delete && deletedUsers.length > 0 && (
                            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                                <div className="mb-4">
                                    <p className="text-xs font-bold tracking-[0.22em] text-amber-700 uppercase">
                                        Recovery
                                    </p>
                                    <h2 className="mt-2 text-xl font-semibold text-[#092657]">
                                        Deleted users
                                    </h2>
                                </div>
                                <div className="space-y-2">
                                    {deletedUsers.map((user) => (
                                        <div
                                            key={user.id}
                                            className="flex min-w-0 flex-col gap-3 rounded-lg bg-white p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-medium text-[#092657]">
                                                    {user.name}
                                                </p>
                                                <p className="break-all text-xs text-slate-500">
                                                    {user.email} · deleted{' '}
                                                    {user.deleted_at ?? '-'}
                                                </p>
                                            </div>
                                            <div className="grid w-full gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-full"
                                                    onClick={() =>
                                                        router.patch(
                                                            `/users/${user.id}/restore`,
                                                        )
                                                    }
                                                >
                                                    <RotateCcw /> Restore
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                    onClick={() =>
                                                        window.confirm(
                                                            `Permanently delete ${user.name}? This cannot be undone, and associated loan and reservation history will also be deleted.`,
                                                        ) &&
                                                        router.delete(
                                                            `/users/${user.id}/permanent`,
                                                        )
                                                    }
                                                >
                                                    <Trash2 /> Delete permanently
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                        {can.create && showForm && (
                            <section className="rounded-2xl bg-[#123979] p-6 text-white">
                                <div className="mb-6 flex items-start justify-between">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.22em] text-blue-200 uppercase">
                                            {editing
                                                ? 'Edit account'
                                                : 'New account'}
                                        </p>
                                        <h2 className="mt-2 text-xl font-semibold">
                                            {editing
                                                ? 'Update a user'
                                                : 'Add a user'}
                                        </h2>
                                    </div>
                                    {editing && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={cancelEditing}
                                            className="text-white"
                                        >
                                            <X />
                                        </Button>
                                    )}
                                </div>
                                <form onSubmit={submit} className="space-y-4">
                                    <Field
                                        label="Full name"
                                        error={form.errors.name}
                                    >
                                        <Input
                                            value={form.data.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            className="border-blue-300/30 bg-blue-100/10 text-white"
                                        />
                                    </Field>
                                    <Field
                                        label="Email address"
                                        error={form.errors.email}
                                    >
                                        <Input
                                            type="email"
                                            value={form.data.email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'email',
                                                    event.target.value,
                                                )
                                            }
                                            className="border-blue-300/30 bg-blue-100/10 text-white"
                                        />
                                    </Field>
                                    <Field
                                        label={
                                            editing
                                                ? 'Password (optional)'
                                                : 'Password'
                                        }
                                        error={form.errors.password}
                                    >
                                        <Input
                                            type="password"
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData(
                                                    'password',
                                                    event.target.value,
                                                )
                                            }
                                            className="border-blue-300/30 bg-blue-100/10 text-white"
                                        />
                                    </Field>
                                    <fieldset>
                                        <legend className="mb-2 text-sm text-blue-100">
                                            Assign roles
                                        </legend>
                                        {roles.map((role) => (
                                            <label
                                                key={role}
                                                className="mb-2 flex items-center gap-2 rounded-lg bg-blue-100/10 px-3 py-2 text-sm"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.data.roles.includes(
                                                        role,
                                                    )}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'roles',
                                                            event.target.checked
                                                                ? [
                                                                      ...form
                                                                          .data
                                                                          .roles,
                                                                      role,
                                                                  ]
                                                                : form.data.roles.filter(
                                                                      (item) =>
                                                                          item !==
                                                                          role,
                                                                  ),
                                                        )
                                                    }
                                                />
                                                {role}
                                            </label>
                                        ))}
                                    </fieldset>
                                    {isLibraryMember(form.data.roles) && (
                                        <Field label="Borrowing limit (books)" error={form.errors.borrow_limit}>
                                            <Input
                                                type="number"
                                                min="1"
                                                max="12"
                                                required
                                                value={form.data.borrow_limit}
                                                onChange={(event) => form.setData('borrow_limit', event.target.value)}
                                                className="border-blue-300/30 bg-blue-100/10 text-white"
                                            />
                                            <span className="mt-1 block text-xs text-blue-100">
                                                A membership ID is generated automatically. The default limit is 3 books.
                                            </span>
                                        </Field>
                                    )}
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                        className="mt-2 w-full bg-amber-400 text-[#092657] hover:bg-amber-300"
                                    >
                                        {editing
                                            ? 'Save changes'
                                            : 'Create account'}
                                    </Button>
                                </form>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function Summary({
    label,
    value,
    tone,
}: {
    label: string;
    value: number;
    tone: string;
}) {
    const colors: Record<string, string> = {
        blue: 'border-blue-500',
        green: 'border-emerald-500',
        violet: 'border-violet-500',
    };
    return (
        <div
            className={`rounded-2xl border-l-4 ${colors[tone]} bg-white p-5 shadow-sm`}
        >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
        </div>
    );
}
function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <label className="block text-sm">
            <span className="mb-1.5 block text-blue-100">{label}</span>
            {children}
            {error && (
                <span className="mt-1 block text-xs text-red-200">{error}</span>
            )}
        </label>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Users', href: '/users' },
    ],
};
