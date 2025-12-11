'use client'

import { AppSideBar } from '@/components/AppSideBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { supabase } from '@/lib/supabase'
import {
	Dialog,
	DialogContent,
	DialogTitle,
	DialogDescription,
	DialogHeader,
	DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Form, Home } from 'lucide-react'
import { redirect } from 'next/navigation'
import { useState, useEffect } from 'react'
import { MainNavbar } from '@/components/MainNavbar'
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb'

export default function Clients() {
	const [organizationName, setOrganizationName] = useState('')
	const [open, setOpen] = useState(false)

	useEffect(() => {
		const fetchData = async () => {
			const { data: userData, error: userError } = await supabase.auth.getUser()
			if (userError || !userData?.user?.id) redirect('/login')
			const { data } = await supabase
				.from('organization')
				.select('name')
				.eq('user_id', userData.user.id)
			if (data?.length === 0) setOpen(true)
			else setOrganizationName(data?.[0].name)
		}

		fetchData()
	}, [])

	return (
		<SidebarProvider>
			<AppSideBar organizationName={organizationName} />
			<main className='px-2'>
				<MainNavbar title='Clients' />
				<Breadcrumb className='ms-1'>
					<BreadcrumbList>
						<BreadcrumbItem className='hidden md:block'>
							<BreadcrumbLink href='/dashboard'>
								<Home />
							</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem className='hidden md:block'>
							<BreadcrumbPage>
								Clients
							</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</main>
		</SidebarProvider>
	)
}
