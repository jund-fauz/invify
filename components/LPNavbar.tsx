import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuItem,
} from './ui/dropdown-menu'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from './ui/button'
import { useState } from 'react'
import Link from 'next/link'
import { SidebarTrigger } from './ui/sidebar'

export function Navbar() {
	const [resourceOpen, setResourceOpen] = useState(false)
	const [featuresOpen, setFeaturesOpen] = useState(false)

	return (
		<div className='flex justify-between py-2 px-3 items-center'>
			<div className='flex items-center gap-4 text-white'>
				<div className='flex items-center'>
					<img src='/logo.png' alt='Logo' className='w-10' />
					<h1>Invify</h1>
				</div>
				<DropdownMenu open={resourceOpen} onOpenChange={setResourceOpen}>
					<DropdownMenuTrigger asChild className='hidden md:flex'>
						<div
							onMouseEnter={() => setResourceOpen(true)}
							onMouseOut={() => setResourceOpen(false)}
							className='hover:cursor-pointer flex gap-1'
						>
							<h1>Resources</h1>
							{resourceOpen ? <ChevronUp /> : <ChevronDown />}
						</div>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						onMouseEnter={() => setResourceOpen(true)}
						onMouseLeave={() => setResourceOpen(false)}
					>
						<DropdownMenuItem>Blog</DropdownMenuItem>
						<DropdownMenuItem>Invoice Generator</DropdownMenuItem>
						<DropdownMenuItem>Invoice Templates</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				<DropdownMenu open={featuresOpen} onOpenChange={setFeaturesOpen}>
					<DropdownMenuTrigger asChild className='hidden md:flex'>
						<div
							onMouseEnter={() => setFeaturesOpen(true)}
							onMouseOut={() => setFeaturesOpen(false)}
							className='hover:cursor-pointer flex gap-1'
						>
							<h1>Features</h1>
							{featuresOpen ? <ChevronUp /> : <ChevronDown />}
						</div>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						onMouseEnter={() => setFeaturesOpen(true)}
						onMouseLeave={() => setFeaturesOpen(false)}
					>
						<DropdownMenuItem>Invoices</DropdownMenuItem>
						<DropdownMenuItem>Invify App</DropdownMenuItem>
						<DropdownMenuItem>Payments</DropdownMenuItem>
						<DropdownMenuItem>Reports</DropdownMenuItem>
						<DropdownMenuItem>Recurring Billing</DropdownMenuItem>
						<DropdownMenuItem>Time Tracking</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				<h1 className='hidden md:block'>Pricing</h1>
			</div>
			<div className='gap-3 md:flex hidden'>
				<Link href='/login'>
					<Button variant='outline' className='hover:cursor-pointer'>
						Login
					</Button>
				</Link>
				<Button className='hover:cursor-pointer bg-(--secondary-color) text-slate-900 hover:bg-[#c7fdfd]'>
					Try it Free
				</Button>
			</div>
			<SidebarTrigger className='md:hidden' />
		</div>
	)
}
