// src/components/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSupabaseUser } from '@/lib/useSupabaseClient'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { useBusinessContext } from '@/context/BusinessContext'
import { Button } from './ui/button'
import {
	LogOut,
	FileText,
	Package,
	Users,
	Building2,
	LayoutDashboard,
	Settings,
} from 'lucide-react'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from './ui/select'
import {
	Sidebar as ShadcnSidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarSeparator,
	useSidebar,
} from './ui/sidebar'

export function Sidebar() {
	const pathname = usePathname()
	const router = useRouter()
	const { user } = useSupabaseUser()
	const supabase = getSupabaseClient()
	const { businesses, currentBusiness, setCurrentBusinessId } =
		useBusinessContext()

	const isActive = (p: string) => pathname?.startsWith(p)

	const handleSignOut = async () => {
		await supabase.auth.signOut()
		router.push('/login')
	}

	const navItems = [
		{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/customers', label: 'Customers', icon: Users },
		{ href: '/businesses', label: 'Businesses', icon: Building2 },
		{ href: '/products', label: 'Products', icon: Package },
	]

	return (
		<ShadcnSidebar collapsible='icon'>
			{/* Header - Logo & Branding */}
			<SidebarHeader className='pb-4'>
				<div className='flex items-center gap-2 mb-2'>
					<div className='w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center shrink-0'>
						<FileText className='w-5 h-5 text-white' />
					</div>
					<div className='flex flex-col min-w-0'>
						<h2 className='text-lg font-bold text-sidebar-foreground truncate'>
							Invify
						</h2>
						<p className='text-xs text-sidebar-foreground/60 truncate'>
							Invoicing simplified
						</p>
					</div>
				</div>
			</SidebarHeader>

			{/* Main Content */}
			<SidebarContent className='flex flex-col gap-4 overflow-x-hidden'>
				{/* Business Selector */}
				<div className='px-2'>
					<label className='text-xs font-semibold text-sidebar-foreground/70 mb-2 block uppercase tracking-wider'>
						Select Business
					</label>
					<Select
						value={currentBusiness?.id ?? ''}
						onValueChange={(value) => setCurrentBusinessId(value)}
					>
						<SelectTrigger className='h-8'>
							<SelectValue placeholder='Choose business...' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectLabel>Choose business...</SelectLabel>
								{businesses.map((b) => (
									<SelectItem key={b.id} value={b.id}>
										{b.name}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>

				<SidebarSeparator />

				{/* Navigation Menu */}
				<SidebarMenu>
					{navItems.map(({ href, label, icon: Icon }) => (
						<SidebarMenuItem key={href}>
							<SidebarMenuButton
								asChild
								isActive={isActive(href)}
								tooltip={label}
							>
								<Link href={href}>
									<Icon className='w-4 h-4' />
									<span>{label}</span>
								</Link>
							</SidebarMenuButton>
						</SidebarMenuItem>
					))}
				</SidebarMenu>

				<SidebarSeparator />

				{/* Create Invoice Button */}
				<Link href='/invoices/new' className='px-2'>
					<Button className='w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold hover:opacity-90 h-8'>
						+ New Invoice
					</Button>
				</Link>
			</SidebarContent>

			{/* Footer - User Section */}
			<SidebarFooter className='flex flex-col gap-3'>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							isActive={isActive('/profile')}
							tooltip='Profile'
						>
							<Link href='/profile'>
								<Settings className='w-4 h-4' />
								<span>Profile</span>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>

				<div className='px-2 py-2 rounded-lg bg-sidebar-accent/50 text-xs'>
					<p className='text-sidebar-foreground/60 mb-1'>Signed in as</p>
					<p className='font-mono text-sidebar-foreground truncate'>
						{user?.email ?? '—'}
					</p>
				</div>

				<button
					onClick={handleSignOut}
					className='flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all w-full hover:cursor-pointer'
				>
					<LogOut className='w-4 h-4' />
					Sign out
				</button>
			</SidebarFooter>
		</ShadcnSidebar>
	)
}
