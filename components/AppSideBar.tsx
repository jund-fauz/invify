import { Separator } from './ui/separator'
import {
	Box,
	ChevronsUpDown,
	Home,
	LogOut,
	Plus,
	ScrollText,
	Users,
} from 'lucide-react'
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from './ui/sidebar'
import Link from 'next/link'
import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuItem,
} from './ui/dropdown-menu'
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { redirect } from 'next/navigation'

export function AppSideBar({
	organizationName,
}: {
	organizationName: string
}) {
	const [user, setUser] = useState<any>(null)

	useEffect(() => {
		const fetchData = async () => {
			const { data, error } = await supabase.auth.getUser()
			setUser(data)
		}
		fetchData()
	}, [])

	return (
		<Sidebar>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<SidebarMenuButton
									size='lg'
									className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:cursor-pointer'
								>
									<div className='grid flex-1 text-left text-sm leading-tight'>
										<span className='truncate font-medium'>
											{organizationName}
										</span>
									</div>
									<ChevronsUpDown className='ml-auto' />
								</SidebarMenuButton>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
								align='start'
								side='bottom'
								sideOffset={4}
							>
								<DropdownMenuLabel className='text-muted-foreground text-xs'>
									Signed in as
								</DropdownMenuLabel>
								<p className='text-center'>
									{user !== null && user.user.email}
								</p>
								<DropdownMenuSeparator />
								<DropdownMenuLabel className='text-muted-foreground text-xs'>
									Company
								</DropdownMenuLabel>
								<DropdownMenuItem className='gap-2 p-2'>
									{organizationName}
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() =>
										supabase.auth.signOut().then(() => redirect('/login'))
									}
								>
									<LogOut /> Logout
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<Separator />
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton asChild>
									<Link href='/dashboard'>
										<Home />
										<span>Dashboard</span>
									</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href='/clients'>
										<Users />
										<span>Clients</span>
									</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href='/products'>
										<Box />
										<span>Products</span>
									</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href='/invoices'>
										<ScrollText />
										<span>Invoices</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter />
		</Sidebar>
	)
}
