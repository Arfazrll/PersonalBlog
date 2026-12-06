import Link from 'next/link';

export default function BlogPage() {
    return (
        <main className="relative min-h-screen bg-background px-6 py-40 text-foreground">
            <div className="mx-auto max-w-6xl">
                <p className="mb-8 text-sm uppercase tracking-[0.3em] text-muted-foreground">Journal</p>
                <h1 className="max-w-4xl text-6xl font-black tracking-tight md:text-8xl">Writing is coming soon.</h1>
                <p className="mt-10 max-w-xl text-lg text-muted-foreground">In the meantime, explore the AI systems and software projects I have built.</p>
                <Link href="/projects" className="mt-12 inline-block rounded-full bg-foreground px-8 py-4 font-semibold text-background transition-transform hover:scale-105">View my projects</Link>
            </div>
        </main>
    );
}
