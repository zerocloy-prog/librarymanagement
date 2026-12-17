import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    BookOpenCheck,
    Clock3,
    LibraryBig,
    ShieldCheck,
    UserPlus,
    UsersRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: string | null;
};

type Props = {
    stats: { books: number; members: number; checkedOut: number; overdue: number };
    recentUsers?: User[];
};

const roleTone: Record<string, string> = {
    admin: 'bg-violet-50 text-violet-700 ring-violet-200',
    teacher: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    staff: 'bg-blue-50 text-blue-700 ring-blue-200',
    student: 'bg-amber-50 text-amber-700 ring-amber-200',
    member: 'bg-amber-50 text-amber-700 ring-amber-200',
    user: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const quickActions = [
    {
        href: '/catalog',
        icon: BookOpen,
        title: 'Add new title',
        detail: 'Register a new book or resource',
        tone: 'blue',
    },
    {
        href: '/loans',
        icon: BookOpenCheck,
        title: 'Manage loans',
        detail: 'Review circulation and returns',
        tone: 'violet',
    },
    {
        href: '/reservations',
        icon: Clock3,
        title: 'Review requests',
        detail: 'Approve or cancel borrowing requests',
        tone: 'green',
    },
] as const;

export default function Dashboard({ stats, recentUsers = [] }: Props) {
    const members = recentUsers.length ? recentUsers : [];

    return (
        <>
            <Head title="Dashboard" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <p className="mb-5 text-sm text-slate-500">
                        Track your collection, manage borrowing, and keep the library running smoothly.
                    </p>

                    <section className="mb-5 flex flex-col justify-between gap-5 rounded-2xl border border-white bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                Welcome back!
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Here&apos;s what&apos;s happening across your library today.
                            </p>
                        </div>
                        <div className="border-l border-slate-100 pl-5 text-left sm:text-right">
                            <p className="text-sm font-semibold">
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    month: 'long',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Keep every shelf and member in sync.
                            </p>
                        </div>
                    </section>

                    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard label="Total books" value={stats?.books ?? 0} detail="Titles currently in the catalog" icon={BookOpen} tone="blue" />
                        <StatCard label="Active members" value={stats?.members ?? 0} detail="Patrons with current access" icon={ShieldCheck} tone="violet" />
                        <StatCard label="Checked out" value={stats?.checkedOut ?? 0} detail="Books currently on loan" icon={BookOpenCheck} tone="green" />
                        <StatCard label="Overdue items" value={stats?.overdue ?? 0} detail="Items needing follow-up" icon={Clock3} tone="amber" />
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 p-6">
                                <div>
                                    <h2 className="text-lg font-semibold">Recent members</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Latest patrons and borrower activity.
                                    </p>
                                </div>
                                <Button asChild variant="outline" className="border-blue-200 text-blue-600">
                                    <Link href="/members">
                                        View all <ArrowRight />
                                    </Link>
                                </Button>
                            </div>

                            {members.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3 font-medium">Name</th>
                                                <th className="px-6 py-3 font-medium">Role</th>
                                                <th className="px-6 py-3 font-medium">Joined</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {members.map((user) => (
                                                <tr key={user.id}>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                                                                {user.name.charAt(0).toUpperCase()}
                                                            </span>
                                                            <span>
                                                                <span className="block font-medium text-slate-800">
                                                                    {user.name}
                                                                </span>
                                                                <span className="block text-xs text-slate-500">
                                                                    {user.email}
                                                                </span>
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ${roleTone[user.role] ?? roleTone.user}`}
                                                        >
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-500">{user.created_at}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="px-6 py-10 text-center text-sm text-slate-500">
                                    No recent patrons yet. New member activity will appear here.
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold">Quick actions</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Common tasks to keep your library running smoothly.
                            </p>

                            <div className="mt-5 space-y-3">
                                {quickActions.map(({ href, icon: Icon, title, detail, tone }) => (
                                    <Action key={title} href={href} icon={Icon} title={title} detail={detail} tone={tone} />
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

function StatCard({
    label,
    value,
    detail,
    icon: Icon,
    tone,
}: {
    label: string;
    value: number;
    detail: string;
    icon: typeof UsersRound;
    tone: string;
}) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        violet: 'bg-violet-100 text-violet-600 ring-violet-200',
        green: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
        amber: 'bg-amber-100 text-amber-600 ring-amber-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="mt-2 text-4xl font-semibold tracking-tight">{value}</p>
                </div>
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${tones[tone]}`}>
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function Action({
    href,
    icon: Icon,
    title,
    detail,
    tone,
}: {
    href: string;
    icon: typeof UserPlus | typeof BookOpen | typeof Clock3 | typeof LibraryBig;
    title: string;
    detail: string;
    tone: string;
}) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-600',
        violet: 'bg-violet-600',
        green: 'bg-emerald-500',
    };

    return (
        <Link
            href={href}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-[#f8fbff] p-3 transition hover:border-blue-200 hover:bg-blue-50"
        >
            <span className={`flex size-10 items-center justify-center rounded-full text-white ${tones[tone]}`}>
                <Icon className="size-5" />
            </span>
            <span className="flex-1">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-slate-500">{detail}</span>
            </span>
            <ArrowRight className="size-4 text-blue-500" />
        </Link>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
