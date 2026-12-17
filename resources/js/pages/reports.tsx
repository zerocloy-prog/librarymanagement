import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, BarChart3, BookOpen, Clock3 } from 'lucide-react';

const reportCards = [
    { label: 'Borrowing rate', value: '84%', detail: '+8% from last month', tone: 'blue' },
    { label: 'Member retention', value: '91%', detail: '+3% from last cycle', tone: 'green' },
    { label: 'Late returns', value: '7%', detail: 'Stable and under target', tone: 'amber' },
];

const activity = [
    { title: 'new memberships', count: 18, color: 'bg-blue-500' },
    { title: 'book checkouts', count: 57, color: 'bg-emerald-500' },
    { title: 'returns processed', count: 42, color: 'bg-violet-500' },
];

export default function ReportsPage() {
    return (
        <>
            <Head title="Reports" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Insights</p>
                            <h1 className="text-3xl font-semibold tracking-tight">Library reports</h1>
                            <p className="mt-2 text-sm text-slate-500">Monitor circulation, member engagement, and key operational trends.</p>
                        </div>
                        <Link href="/reports" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
                            <BarChart3 className="size-4" /> Export report
                        </Link>
                    </div>

                    <div className="mb-6 grid gap-4 md:grid-cols-3">
                        {reportCards.map((card) => (
                            <div key={card.label} className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-slate-600">{card.label}</p>
                                    <span className={`flex size-10 items-center justify-center rounded-full ${toneMap(card.tone)}`}>
                                        <ArrowUpRight className="size-4" />
                                    </span>
                                </div>
                                <p className="mt-4 text-4xl font-semibold tracking-tight">{card.value}</p>
                                <p className="mt-4 text-xs text-slate-500">{card.detail}</p>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
                        <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold">Monthly trends</h2>
                            <p className="mt-1 text-sm text-slate-500">Collection activity across the last six months.</p>
                            <div className="mt-7 flex h-56 items-end gap-3">
                                {[35, 48, 42, 67, 73, 81].map((value, index) => (
                                    <div key={value} className="flex flex-1 flex-col items-center gap-3">
                                        <span className="text-xs text-slate-500">{value}%</span>
                                        <div className="w-full rounded-t-xl bg-gradient-to-t from-blue-500 to-blue-300" style={{ height: `${value}%` }} />
                                        <span className="text-[11px] text-slate-500">M{index + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold">Activity mix</h2>
                            <div className="mt-6 space-y-4">
                                {activity.map((item) => (
                                    <div key={item.title}>
                                        <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                                            <span className="capitalize">{item.title}</span>
                                            <span className="font-semibold text-slate-800">{item.count}</span>
                                        </div>
                                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                            <div className={`${item.color} h-full rounded-full`} style={{ width: `${Math.min(item.count, 100)}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

function toneMap(tone: string) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600',
        green: 'bg-emerald-100 text-emerald-600',
        amber: 'bg-amber-100 text-amber-600',
    };
    return tones[tone] ?? tones.blue;
}

ReportsPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Reports', href: '/reports' },
    ],
};
