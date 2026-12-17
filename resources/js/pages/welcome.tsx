import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, BookOpen, CheckCircle2, MoreVertical, Search, ShieldCheck, UsersRound } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { dashboard, login } from '@/routes';
import { register } from '@/routes';

const people = [
    { initials: 'EG', name: 'Eric Gonato', email: 'eric@example.com', role: 'User', tone: 'blue' },
    { initials: 'HS', name: 'Hazel Sabando', email: 'hazel@example.com', role: 'Manager', tone: 'amber' },
    { initials: 'AU', name: 'Admin User', email: 'admin@example.com', role: 'Admin', tone: 'violet' },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Library Management System" />
            <div className="min-h-svh overflow-hidden bg-[radial-gradient(circle_at_18%_18%,#123b2a_0%,transparent_32%),radial-gradient(circle_at_85%_72%,#0b3d2c_0%,transparent_28%),linear-gradient(125deg,#030706_0%,#07130f_48%,#020504_100%)] text-[#e8fff3]">
                <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
                    <Link href={auth.user ? dashboard() : '/'} className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full border-4 border-[#b8ffd1] bg-[#16a05d] text-white shadow-[0_3px_16px_rgba(22,160,93,0.45)]"><AppLogoIcon className="size-6 fill-current" /></span>
                        <span><span className="block text-sm font-bold leading-none text-[#e8fff3] sm:text-base">Library Management System</span><span className="mt-1 block text-[10px] tracking-wide text-[#9bcbb0] sm:text-xs">Catalog · Members · Loans</span></span>
                    </Link>
                    <nav className="flex items-center gap-2 text-sm font-medium sm:gap-6"><a href="#home" className="hidden border-b-2 border-[#43f58d] pb-1 text-[#7dffae] sm:block">Home</a><a href="#about" className="hidden text-[#9bcbb0] hover:text-[#7dffae] sm:block">About</a>{auth.user ? <Link href={dashboard()} className="rounded-xl border border-[#2bcf78] px-4 py-2 text-[#9dffbd] transition hover:bg-[#123b2a]">Dashboard</Link> : <><Link href={login()} className="rounded-xl border border-[#2bcf78] px-4 py-2 text-[#9dffbd] transition hover:bg-[#123b2a]">Login</Link><Link href={register()} className="rounded-xl bg-[#16a05d] px-4 py-2 text-white shadow-[0_5px_18px_rgba(22,160,93,0.35)] transition hover:bg-[#20c875]">Register</Link></>}</nav>
                </header>
                <main id="home" className="relative mx-auto grid min-h-[calc(100svh-88px)] w-full max-w-7xl items-center gap-10 px-5 pb-12 pt-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-10 lg:pb-16 lg:pt-0">
                    <div className="pointer-events-none absolute -right-20 top-2 hidden text-right text-xl italic leading-8 text-[#62e998]/80 lg:block">Track Every Title<br />With Confidence</div>
                    <div className="relative order-2 lg:order-1">
                        <div className="relative mx-auto max-w-[650px] rotate-[-1.2deg] rounded-2xl border border-[#285c43] bg-[#0b1711] p-3 shadow-[0_24px_55px_rgba(0,0,0,0.55),0_0_30px_rgba(22,160,93,0.12)] sm:p-5">
                            <div className="flex min-h-[280px] overflow-hidden rounded-xl border border-slate-100 bg-white sm:min-h-[360px]">
                                <aside className="w-[26%] bg-[#0c2d69] p-3 text-white sm:p-5"><div className="mb-9 flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white text-blue-700"><AppLogoIcon className="size-5 fill-current" /></span><span className="hidden text-[10px] font-semibold sm:block">Library</span></div><div className="space-y-3 text-[9px] sm:text-xs"><div className="rounded-lg bg-blue-600 px-2 py-2 font-semibold">Dashboard</div><div className="px-2">Catalog</div><div className="px-2">Members</div><div className="px-2">Loans</div><div className="px-2">Reports</div></div></aside>
                                <div className="flex-1 p-4 sm:p-7"><div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold sm:text-lg">Library overview</h3><div className="flex items-center gap-1 rounded-md border border-slate-100 px-2 py-1 text-[8px] text-slate-400 sm:px-3 sm:text-[10px]"><Search className="size-3" /> Search catalog...</div></div><div className="overflow-hidden rounded-lg border border-slate-100"><div className="grid grid-cols-[1.7fr_0.8fr_0.8fr_0.2fr] bg-[#f3f7fd] px-3 py-2 text-[8px] text-slate-500 sm:px-4 sm:text-[10px]"><span>Title</span><span>Category</span><span>Status</span><span /></div>{people.map((person) => <div key={person.email} className="grid grid-cols-[1.7fr_0.8fr_0.8fr_0.2fr] items-center border-t border-slate-100 px-3 py-3 text-[8px] sm:px-4 sm:py-4 sm:text-[10px]"><div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-blue-100 text-[8px] font-semibold text-blue-700 sm:size-8 sm:text-[10px]">{person.initials}</span><span><span className="block font-semibold text-slate-700">{person.name}</span><span className="hidden text-slate-400 sm:block">{person.email}</span></span></div><span className={`w-fit rounded-full px-2 py-1 ${person.tone === 'amber' ? 'bg-amber-50 text-amber-600' : person.tone === 'violet' ? 'bg-violet-50 text-violet-600' : 'bg-blue-50 text-blue-600'}`}>{person.role}</span><span className="w-fit rounded-full bg-emerald-50 px-2 py-1 text-emerald-600">Available</span><MoreVertical className="size-3 text-slate-400" /></div>)}</div><div className="mt-4 grid grid-cols-4 gap-2 sm:mt-5 sm:gap-3"><MiniCard title="Books" value="124" /><MiniCard title="Members" value="8" /><MiniCard title="Loans" value="24" /><div className="flex items-center justify-center rounded-lg bg-blue-50 p-2 text-center text-[8px] font-semibold text-blue-800 sm:text-[10px]"><BookOpen className="mr-1 size-3" /> Catalog</div></div></div>
                            </div>
                        </div>
                    </div>
                    <div id="about" className="relative order-1 max-w-xl lg:order-2 lg:pt-8"><p className="mb-5 text-xs font-bold uppercase tracking-[0.32em] text-[#54f08e]">Organized circulation, simplified</p><h1 className="text-6xl font-semibold leading-[0.9] tracking-[-0.05em] text-[#e8fff3] sm:text-8xl">Library<br />Management<br />System</h1><div className="mt-7 h-1.5 w-14 bg-[#43f58d] shadow-[0_0_14px_rgba(67,245,141,0.75)]" /><p className="mt-7 max-w-md text-lg leading-8 text-[#a7cdb5] sm:text-xl">Manage your collection, memberships, and borrowing activity from one simple, secure workspace.</p><div className="mt-8 flex flex-wrap gap-3">{auth.user ? <Link href={dashboard()} className="inline-flex items-center gap-3 rounded-xl bg-[#16a05d] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(22,160,93,0.35)] hover:bg-[#20c875]">Open dashboard <ArrowRight className="size-4" /></Link> : <><Link href={register()} className="inline-flex items-center gap-3 rounded-xl bg-[#16a05d] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(22,160,93,0.35)] hover:bg-[#20c875]">Get started <ArrowRight className="size-4" /></Link><Link href={login()} className="inline-flex items-center gap-3 rounded-xl border border-[#3a7656] bg-[#0c1711] px-6 py-3 text-sm font-semibold text-[#d9ffe7] hover:border-[#54f08e] hover:text-[#7dffae]"><ShieldCheck className="size-4 text-[#54f08e]" /> Sign in</Link></>}</div></div>
                    <div className="absolute bottom-3 right-8 hidden text-right text-[10px] uppercase tracking-[0.35em] text-[#699a7b] lg:block">Books today.<br />Knowledge tomorrow.</div>
                </main>
            </div>
        </>
    );
}

function MiniCard({ title, value }: { title: string; value: string }) { return <div className="rounded-lg border border-slate-100 bg-white p-2 shadow-sm sm:p-3"><p className="text-[8px] text-slate-500 sm:text-[10px]">{title}</p><p className="mt-1 text-sm font-bold text-[#0a326f] sm:text-lg">{value}</p><p className="text-[7px] text-emerald-500 sm:text-[9px]">+12 this month</p></div>; }
