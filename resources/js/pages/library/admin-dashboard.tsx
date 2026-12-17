import { Head, Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, ShieldCheck, Users, WalletCards } from 'lucide-react';

type Props = {
    stats: {
        members: number;
        books: number;
        borrowed: number;
        overdue: number;
    };
    quickActions: string[];
};

export default function AdminDashboard({ stats, quickActions }: Props) {
    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border border-white bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Administrator</p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Library admin dashboard</h1>
                        </div>
                        <div className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                            Full access
                        </div>
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard label="Members" value={stats.members} detail="Registered library users" icon={Users} tone="blue" />
                        <StatCard label="Books" value={stats.books} detail="Titles in catalog" icon={BookOpen} tone="violet" />
                        <StatCard label="Borrowed" value={stats.borrowed} detail="Current active loans" icon={WalletCards} tone="green" />
                        <StatCard label="Overdue" value={stats.overdue} detail="Need follow-up" icon={ShieldCheck} tone="amber" />
                    </div>

                    <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold">Quick access actions</h2>
                                <p className="mt-1 text-sm text-slate-500">Most common admin tasks for the library.</p>
                            </div>
                            <Link href="/library/librarian" className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600">
                                Librarian view <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-5 grid gap-3 md:grid-cols-3">
                            {quickActions.map((action) => (
                                <div key={action} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-700">
                                    {action}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

function StatCard({ label, value, detail, icon: Icon, tone }: { label: string; value: number; detail: string; icon: typeof Users; tone: string }) {
    const classes: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        violet: 'bg-violet-100 text-violet-600 ring-violet-200',
        green: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
        amber: 'bg-amber-100 text-amber-600 ring-amber-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="mt-3 text-4xl font-semibold tracking-tight">{value}</p>
                </div>
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${classes[tone]}`}>
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}
