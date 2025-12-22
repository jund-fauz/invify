'use client'

import { Navbar } from '@/components/LPNavbar'
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import {
	Sidebar,
	SidebarContent,
	SidebarInset,
	SidebarProvider,
} from '@/components/ui/sidebar'
import { CircleCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function Home() {
	return (
		<SidebarProvider defaultOpen={false}>
			<Sidebar side='right'>
				<SidebarContent className='px-2'>
					<Accordion type='single' collapsible>
						<AccordionItem value='item-1'>
							<AccordionTrigger>Resources</AccordionTrigger>
							<AccordionContent>
								<p>Blog</p>
								<p>Invoice Generator</p>
								<p>Invoice Templates</p>
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value='item-2'>
							<AccordionTrigger>Features</AccordionTrigger>
							<AccordionContent>
								<p>Invoices</p>
								<p>Invify App</p>
								<p>Payments</p>
								<p>Reports</p>
								<p>Recurring Billing</p>
								<p>Time Tracking</p>
							</AccordionContent>
						</AccordionItem>
					</Accordion>
					<h1 className='hidden md:block'>Pricing</h1>
					<Button variant='outline' className='hover:cursor-pointer' asChild>
						<Link href='/login'>Login</Link>
					</Button>
					<Button className='hover:cursor-pointer bg-(--secondary-color) text-slate-900 hover:bg-[#c7fdfd]'>
						Try it Free
					</Button>
				</SidebarContent>
			</Sidebar>
			<SidebarInset className='bg-gradient-to-r from-emerald-500 to-teal-500 sm:pb-8'>
				<Navbar />
				<div className='flex flex-col items-center py-16 px-8 gap-4 bg-white relative'>
					<h1 className='text-4xl sm:text-6xl text-center max-w-2xl'>
						Powerful Invoicing Platform for Your Business
					</h1>
					<p className='text-center max-w-xl'>
						Our user-friendly invoicing platform designed to revolutionize the
						way you handle your invoicing tasks with our intuitive interface and
						powerful features.
					</p>
					<Button className='bg-(--primary-color) hover:bg-[#5c7ea5]'>
						Create Invoice
					</Button>
					<Image
						className='xl:absolute xl:left-10 mt-10 xl:mt-0'
						src='/receipt.svg'
						alt='Receipt'
						width={250}
						height={250}
					/>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-2 bg-(--secondary-color) px-8 py-12 w-full'>
						<div className='flex flex-col gap-6 flex-1'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Create Invoices In Seconds
							</h1>
							<p className='max-w-90 text-gray-600'>
								Try our platform today and experience the convenience and
								efficiency of creating invoices in seconds with customizable
								templates.
							</p>
							<Button className='bg-(--primary-color) hover:bg-[#5c7ea5] w-fit'>
								Create Invoice
							</Button>
						</div>
						<div className='flex justify-center w-full flex-1'>
							<Image
								src='/document.svg'
								alt='Document'
								width={225}
								height={225}
							/>
						</div>
					</div>
					<div className='flex mt-8 justify-between flex-wrap gap-1'>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p>Create one or more invoice templates</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p>Insert your logo and set payment terms</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Add a standard message or insert more fields
							</p>
						</div>
					</div>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-2 bg-(--secondary-color) px-8 py-12 w-full'>
						<div className='flex justify-center w-full flex-1'>
							<Image src='/growth.svg' alt='Growth' width={225} height={225} />
						</div>
						<div className='flex flex-col gap-6 flex-1'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Analyze to Grow Your Business
							</h1>
							<p className='max-w-90 text-gray-600'>
								Ensure every incident becomes a learning opportunity. Invify
								automatically captures your incident activity and include a
								guide.
							</p>
						</div>
					</div>
					<div className='flex mt-8 justify-between flex-wrap gap-1'>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Enjoy track stages and milestone of your deals
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								One-click calling, call script and voicemail automation
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Close more deals with single page contact management.
							</p>
						</div>
					</div>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 lg:grid-cols-2 w-full gap-3'>
						<div className='flex flex-col gap-6 flex-1 bg-(--secondary-color) px-8 py-12'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Create Customizable Invoices
							</h1>
							<p className='max-w-90 text-gray-600'>
								Design your invoices to match your brand color style and making
								you look like the professional you are.
							</p>
							<div className='flex justify-center w-full flex-1'>
								<Image
									src='/customizable.svg'
									alt='Customizable'
									width={225}
									height={225}
								/>
							</div>
						</div>
						<div className='flex flex-col gap-6 flex-1 bg-(--secondary-color) px-8 py-12'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Real-Time Invoice Status Tracking
							</h1>
							<p className='max-w-90 text-gray-600'>
								Keep track of your invoices statuses in real-time so you can
								manage your finances more effectively.
							</p>
							<div className='flex justify-center w-full flex-1'>
								<Image
									src='/progress.svg'
									alt='Progress'
									width={225}
									height={225}
								/>
							</div>
						</div>
					</div>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-2 bg-(--secondary-color) px-8 py-12 w-full'>
						<div className='flex justify-center w-full flex-1'>
							<Image src='/submit.svg' alt='Submit' width={225} height={225} />
						</div>
						<div className='flex flex-col gap-6 flex-1'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Submit Invoice Requests
							</h1>
							<p className='max-w-90 text-gray-600'>
								Experience the speed and efficiency of submitting invoice
								requests in seconds with our user-friendly platform.
							</p>
						</div>
					</div>
					<div className='flex mt-8 justify-between flex-wrap gap-1'>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-65'>
								Makes it easy to access and track your payment statuses.
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Enhance professionalism and build trust with your clients.
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Remind and make sure your clients never miss a deadline.
							</p>
						</div>
					</div>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-2 bg-(--secondary-color) px-8 py-12 w-full'>
						<div className='flex flex-col gap-6 flex-1'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Never Miss an Invoice with Helpful Reminders
							</h1>
							<p className='max-w-90 text-gray-600'>
								Get notified when clients view your invoices. Set up automatic
								reminders to stop chasing unpaid invoices.
							</p>
						</div>
						<div className='flex justify-center w-full flex-1'>
							<Image
								src='/reminder.svg'
								alt='Reminder'
								width={225}
								height={225}
							/>
						</div>
					</div>
					<div className='flex mt-8 justify-between flex-wrap gap-1'>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-65'>
								Choose how often you want reminders emailed
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Remind customers before or after the payment due date
							</p>
						</div>
						<div className='flex gap-3'>
							<CircleCheck fill='#769FCD' color='white' />
							<p className='max-w-60'>
								Implementing a fair and transparent late fee policy.
							</p>
						</div>
					</div>
				</div>
				<div className='sm:m-16 bg-white p-12 shadow-2xl'>
					<div className='grid grid-cols-1 md:grid-cols-2 bg-(--secondary-color) px-8 py-12 w-full gap-8 md:gap-32'>
						<div className='flex justify-center w-full flex-1'>
							<Image
								src='/add_notes.svg'
								alt='Start'
								width={225}
								height={225}
							/>
						</div>
						<div className='flex flex-col gap-6 flex-1 justify-center'>
							<h1 className='text-3xl sm:text-5xl max-w-100 font-medium'>
								Get Started with Invify
							</h1>
							<p className='max-w-90 text-gray-600'>
								Join the 500,000+ small businesses using Invify to run their
								business their way.
							</p>
							<Button className='bg-(--primary-color) hover:bg-[#5c7ea5] w-fit'>
								Try it Free
							</Button>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	)
}
