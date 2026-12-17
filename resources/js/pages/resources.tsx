import { Head, Link } from '@inertiajs/react';
import { Archive, BookOpen, BriefcaseBusiness, FileText, LibraryBig } from 'lucide-react';

const resources = [
    { title: 'Reading guidelines', description: 'How to manage lending policies, renewals, and member notices.', icon: FileText, tone: 'blue' },
    { title: 'Catalog standards', description: 'Best practices for classification, labeling, and catalog updates.', icon: BookOpen, tone: 'green' },
    { title: 'Staff handbook', description: 'Operational guidance for processing checkouts and handling holds.', icon: BriefcaseBusiness, tone: 'violet' },
    { title: 'Archival rules', description: 'Procedures for preserving rare collections and digital inventories.', icon: Archive, tone: 'amber' },
];

export default function ResourcesPage() {
    return (
        <>
            <Head title="Resources" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7">
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Support</p>
                        <h1 className="text-3xl font-semibold tracking-tight">Library resources</h1>
                        <p className="mt-2 text-sm text-slate-500">Quick access to operational guidance, archive policies, and staff documents.</p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {resources.map((item) => (
                            <div key={item.title} className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                                <div className={`mb-4 flex size-12 items-center justify-center rounded-full ${toneSet(item.tone)}`}>
                                    <item.icon className="size-5" />
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">{item.title}</h2>
                                <p className="mt-3 text-sm leading-6 text-slate-500">{item.description}</p>
                                <Link href="/resources" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                                    Open resource <ArrowRightIcon />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

function toneSet(tone: string) {
    const map: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600',
        green: 'bg-emerald-100 text-emerald-600',
        violet: 'bg-violet-100 text-violet-600',
        amber: 'bg-amber-100 text-amber-600',
    };
    return map[tone] ?? 'bg-slate-100 text-slate-600';
}

function ArrowRightIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
            <path d="M4 10h10m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

ResourcesPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Resources', href: '/resources' },
    ],
};
