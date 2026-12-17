import { Head, Link } from '@inertiajs/react';
import { ArrowRight, BookOpenCheck, Clock3, ShieldCheck, Star } from 'lucide-react';

type Props = {
    stats: {
        issuedToday: number;
        returnsDue: number;
        holds: number;
        reserved: number;
    };
    tasks: string[];
};

export default function LibrarianDashboard({ stats, tasks }: Props) {
    return (
        <>
            <Head title="Librarian Dashboard" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border border-white bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Librarian</p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Circulation dashboard</h1>
                        </div>
                        <div className="rounded-full bg-violet-50 px-3 py-1 text-sm font-medium text-violet-700">
                            Operational access
                        </div>
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard label="Issued today" value={stats.issuedToday} detail="New loan transactions" icon={BookOpenCheck} tone="blue" />
                        <StatCard label="Returns due" value={stats.returnsDue} detail="Items requiring review" icon={Clock3} tone="amber" />
                        <StatCard label="Holds" value={stats.holds} detail="Pending reservations" icon={ShieldCheck} tone="violet" />
                        <StatCard label="Reserved" value={stats.reserved} detail="Booked for members" icon={Star} tone="green" />
                    </div>

                    <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold">Today's priorities</h2>
                                <p className="mt-1 text-sm text-slate-500">Core workflow tasks for staff circulation support.</p>
                            </div>
                            <Link href="/library/member" className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600">
                                Member view <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-5 space-y-3">
                            {tasks.map((task) => (
                                <div key={task} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                                    <span>{task}</span>
                                    <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-slate-500">Ready</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

function StatCard({ label, value, detail, icon: Icon, tone }: { label: string; value: number; detail: string; icon: typeof BookOpenCheck; tone: string }) {
    const classes: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        amber: 'bg-amber-100 text-amber-600 ring-amber-200',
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
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${classes[tone]}`}>
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}
