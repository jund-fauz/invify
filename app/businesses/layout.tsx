// app/businesses/layout.tsx
'use client'

import React from 'react'
import { Sidebar } from '@/components/Sidebar'
import {
	SidebarProvider,
	SidebarInset,
	SidebarTrigger,
} from '@/components/ui/sidebar'

export default function BusinessesLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<SidebarProvider>
			<div className='flex w-full min-h-screen'>
				<Sidebar />
				<SidebarInset>
					<header className='flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border md:hidden bg-(--secondary-color)'>
						<SidebarTrigger className='ml-1' />
					</header>
					<main className='flex-1 w-full bg-(--secondary-color)'>
						<div className='mx-auto w-full'>{children}</div>
					</main>
				</SidebarInset>
			</div>
		</SidebarProvider>
	)
}
