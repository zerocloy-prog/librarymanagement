import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-svh bg-[radial-gradient(circle_at_18%_18%,#123b2a_0%,transparent_32%),radial-gradient(circle_at_85%_72%,#0b3d2c_0%,transparent_28%),linear-gradient(125deg,#030706_0%,#07130f_48%,#020504_100%)] text-[#e8fff3]">
            <div className="mx-auto flex min-h-svh max-w-[1440px] items-center justify-center p-5 sm:p-8 lg:p-12">
                <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[#285c43] bg-[#0b1711] shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_30px_rgba(22,160,93,0.12)] lg:min-h-[690px] lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="relative hidden overflow-hidden bg-[#071b12] p-10 text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
                        <div className="absolute -right-28 -top-28 size-80 rounded-full border-[42px] border-[#43f58d]/15" />
                        <div className="absolute -bottom-36 -left-20 size-96 rounded-full bg-[#16a05d]/15" />
                        <Link href={home()} className="relative z-10 flex items-center gap-3 text-lg font-semibold">
                            <span className="flex size-12 items-center justify-center rounded-full bg-[#b8ffd1] text-[#0b2d68] shadow-[0_0_18px_rgba(67,245,141,0.35)]">
                                <AppLogoIcon className="size-8 fill-current" />
                            </span>
                            <span>Library Management System</span>
                        </Link>
                        <div className="relative z-10 max-w-md">
                            <p className="mb-5 text-xs font-bold uppercase tracking-[0.28em] text-[#54f08e]">Organized circulation, simplified</p>
                            <h2 className="text-5xl font-semibold leading-[0.98] tracking-tight xl:text-7xl">Books.<br />Members.<br /><span className="text-[#54f08e]">Loans.</span></h2>
                            <p className="mt-8 max-w-sm text-base leading-7 text-[#a7cdb5]">A simple and secure workspace for managing titles, memberships, and lending activity.</p>
                        </div>
                        <p className="relative z-10 text-xs uppercase tracking-[0.24em] text-[#8fd9aa]">Keep the collection moving.</p>
                    </div>
                    <div className="flex items-center justify-center bg-[#0d1511] p-7 sm:p-12 lg:p-16">
                        <div className="w-full max-w-md">
                            <Link href={home()} className="mb-10 flex items-center gap-3 font-semibold lg:hidden">
                                <span className="flex size-10 items-center justify-center rounded-full bg-[#16a05d] text-white"><AppLogoIcon className="size-7 fill-current" /></span>
                                <span>Library Management System</span>
                            </Link>
                            <div className="mb-8 space-y-2">
                                <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                                <p className="text-sm leading-6 text-[#a7cdb5]">{description}</p>
                            </div>
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
