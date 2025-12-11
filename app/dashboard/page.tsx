'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import {
	Dialog,
	DialogContent,
	DialogTitle,
	DialogDescription,
	DialogHeader,
	DialogFooter,
} from '@/components/ui/dialog'
import { useActionState, useEffect, useState } from 'react'
import { Label } from '@/components/ui/label'
import Form from 'next/form'
import { createOrganization } from './action'
import { redirect } from 'next/navigation'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSideBar } from '@/components/AppSideBar'
import { MainNavbar } from '@/components/MainNavbar'

export default function Dashboard() {
	const [open, setOpen] = useState(false)
	const [formState, formAction] = useActionState(createOrganization, {
		data: null,
		error: null,
	})
	const [organizationName, setOrganizationName] = useState('')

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

	useEffect(() => {
		if (formState.data) {
			setOpen(false)
			setOrganizationName(formState.data[0].name)
		}
	}, [formState])

	return (
		<SidebarProvider>
			<AppSideBar organizationName={organizationName} />
			<main>
				<MainNavbar title='Dashboard' />
				<Dialog open={open} onOpenChange={setOpen}>
					<DialogContent
						className='sm:max-w-[425px] [&>button:last-child]:hidden'
						onInteractOutside={(e) => e.preventDefault()}
					>
						<DialogHeader>
							<DialogTitle>Create Organization</DialogTitle>
							<DialogDescription>
								Create your own organization
							</DialogDescription>
						</DialogHeader>
						<Form action={formAction} className='space-y-4'>
							<div className='grid gap-4'>
								<div className='grid gap-3'>
									<Label htmlFor='name'>Organization Name</Label>
									<Input
										id='name'
										name='name'
										placeholder='Organization Name'
									/>
								</div>
							</div>
							<DialogFooter>
								<Button type='submit' className='hover:cursor-pointer'>
									Submit
								</Button>
							</DialogFooter>
						</Form>
					</DialogContent>
				</Dialog>
			</main>
		</SidebarProvider>
	)
}
