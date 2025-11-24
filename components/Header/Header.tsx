import React, { useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useSession, signIn, signOut } from 'next-auth/react';

function Header() {
    const router = useRouter();
    const { data: session } = useSession();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    return (
        <header className="w-full shadow-sm">
            <div className="mx-auto flex h-16 max-w-screen-xl items-center gap-8 px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center">
                    <div className="flex items-center justify-center">
                        <Image className="mr-2" src="/question.png" alt={""}
                            width={32}
                            height={32}
                        />
                        <motion.span 
                            className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            AI Interview Question Generator
                        </motion.span>
                    </div>
                </Link>

                <div className="flex flex-1 items-center justify-end md:justify-between">
                    <nav aria-label="Global" className="hidden md:block">
                        <ul className="flex items-center gap-6 text-sm">
                            <li>
                                <Link
                                    className={`transition hover:text-blue-600 ${
                                        router.pathname === '/' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                    }`}
                                    href="/"
                                >
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    className={`transition hover:text-blue-600 ${
                                        router.pathname === '/generator' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                    }`}
                                    href="/generator"
                                >
                                    Generator
                                </Link>
                            </li>
                            <li>
                                <Link
                                    className={`transition hover:text-blue-600 ${
                                        router.pathname === '/quiz' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                    }`}
                                    href="/quiz"
                                >
                                    Quiz Mode
                                </Link>
                            </li>
                            {session && (
                                <li>
                                    <Link
                                        className={`transition hover:text-blue-600 ${
                                            router.pathname === '/analytics' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                        }`}
                                        href="/analytics"
                                    >
                                        My Analytics
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="sm:flex sm:gap-4">
                            {session ? (
                                <div className="flex items-center gap-4">
                                    <span className="hidden md:inline text-sm text-gray-500">
                                        Hi, {session.user?.name?.split(' ')[0] || 'User'}
                                    </span>
                                    <button
                                        onClick={() => signOut()}
                                        className="block rounded-md bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-200"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => signIn('google')}
                                    className="block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                                >
                                    Sign In
                                </button>
                            )}
                            <Link
                                className="hidden md:block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                                href="/generator"
                            >
                                Get Started
                            </Link>
                        </div>

                        <button 
                            className="block rounded bg-gray-100 p-2.5 text-gray-600 transition hover:text-gray-600/75 md:hidden"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            <span className="sr-only">Toggle menu</span>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Mobile menu */}
            {mobileMenuOpen && (
                <motion.div 
                    className="md:hidden bg-white shadow-lg absolute z-50 w-full"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <ul className="flex flex-col p-4 space-y-3">
                        <li>
                            <Link
                                className={`block py-2 ${
                                    router.pathname === '/' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                }`}
                                href="/"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`block py-2 ${
                                    router.pathname === '/generator' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                }`}
                                href="/generator"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Generator
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`block py-2 ${
                                    router.pathname === '/quiz' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                }`}
                                href="/quiz"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Quiz Mode
                            </Link>
                        </li>
                        {session && (
                            <li>
                                <Link
                                    className={`block py-2 ${
                                        router.pathname === '/analytics' ? 'text-blue-600 font-bold' : 'text-gray-500'
                                    }`}
                                    href="/analytics"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    My Analytics
                                </Link>
                            </li>
                        )}
                    </ul>
                </motion.div>
            )}
        </header>
    );
}

export default Header