'use client';
import Link from 'next/link';import {authClient} from '@/lib/auth-client';
export default function Navbar(){const {data}=authClient.useSession();return <header className="topnav"><Link className="wordmark" href="/">◉ waki-ai</Link><nav><Link href="/#features">Features</Link><Link href="/pricing">Plans</Link>{data?<><Link href="/dashboard">Workspace</Link><button onClick={async()=>{await authClient.signOut();location.href='/'}}>Sign out</button></>:<><Link href="/login">Log in</Link><Link className="mint" href="/registration">Start trial</Link></>}</nav></header>}
