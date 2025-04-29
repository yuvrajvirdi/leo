import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-black text-white/60 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="container px-5 py-10 mx-auto flex md:items-center lg:items-start md:flex-row md:flex-nowrap flex-wrap flex-col">
          <div className="w-64 flex-shrink-0 md:mx-0 mx-auto text-center md:text-left">
            <Link href="/" className="flex title-font font-medium items-center md:justify-start justify-center text-white">
              <span className="text-xl font-bold">
                aireadable
              </span>
            </Link>
            <p className="mt-2 text-sm text-white/40">
              Make your website readable by AI. Copyright © 2024 - All rights reserved
            </p>
          </div>
          <div className="flex-grow flex flex-wrap md:pl-20 -mb-10 md:mt-0 mt-10 md:text-left text-center">
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <h2 className="title-font font-medium text-white tracking-widest text-sm mb-3">PRODUCT</h2>
              <nav className="list-none mb-10 space-y-2">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="#docs" className="hover:text-white transition-colors">Documentation</Link></li>
              </nav>
            </div>
            
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <h2 className="title-font font-medium text-white tracking-widest text-sm mb-3">RESOURCES</h2>
              <nav className="list-none mb-10 space-y-2">
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/guides" className="hover:text-white transition-colors">Guides</Link></li>
                <li><a href="mailto:support@aireadable.com" className="hover:text-white transition-colors">Contact</a></li>
              </nav>
            </div>
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <h2 className="title-font font-medium text-white tracking-widest text-sm mb-3">COMMUNITY</h2>
              <nav className="list-none mb-10 space-y-2">
                <li><a href="https://github.com/aireadable" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a></li>
                <li><a href="https://twitter.com/aireadable" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Twitter</a></li>
                <li><a href="https://discord.gg/aireadable" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</a></li>
              </nav>
            </div>
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <h2 className="title-font font-medium text-white tracking-widest text-sm mb-3">LEGAL</h2>
              <nav className="list-none mb-10 space-y-2">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
